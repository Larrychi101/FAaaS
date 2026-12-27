import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from './index.ts';

function facEnv(options: { role?: 'fac' | 'agent'; facId?: string; facRole?: string; cohortId?: string } = {}) {
  const bound: unknown[][] = [];
  const statements: Array<{ sql: string; params: unknown[] }> = [];
  const db = {
    prepare(sql: string) {
      let params: unknown[] = [];
      return {
        bind(...values: unknown[]) { params = values; bound.push(values); return this; },
        async first() {
          if (sql.includes('FROM app_sessions') || sql.includes('FROM aggregator_sessions')) return null;
          if (sql.includes('FROM agent_sessions')) return options.role === 'agent' ? { id: 'agent-user', email: 'agent@example.invalid', role: 'agent', agent_id: 'agent-a' } : null;
          if (sql.includes('FROM fac_sessions')) return options.role === 'fac' ? { id: 'fac-user', email: 'fac@example.invalid', role: options.facRole ?? 'fac_admin', fac_id: options.facId ?? 'fac-a' } : null;
          if (sql.includes("FROM fac_organizations WHERE id=? AND status='approved'")) return params[0] === (options.facId ?? 'fac-a') ? { id: params[0], company_name: 'FAC A', legal_name: 'FAC A Ltd', status: 'approved', boa_accreditation_status: 'not_recorded', reported_boa_accreditation_status: 'not_provided', coverage_json: '["Abia"]' } : null;
          if (sql.includes('FROM fac_cohorts WHERE id=? AND fac_id=?')) return params[1] === (options.facId ?? 'fac-a') && params[0] === options.cohortId ? { id: params[0], fac_id: params[1], status: 'active' } : null;
          return null;
        },
        async all() { return { results: [] }; },
        async run() { statements.push({ sql, params: [...params] }); return { success: true }; }
      };
    }
  } as any;
  return { DB: db, bound, statements, FAC_OPERATIONS_ENABLED: 'true', BOA_PAYMENTS_ENABLED: 'true', PERFORMANCE_REVIEW_ENABLED: 'true', CONFIG: { async get() { return null; } } as any };
}

test('FAC dashboard requires an active FAC session and does not expose another organization id parameter', async () => {
  const denied = await app.request('/fac/dashboard', { headers: { authorization: 'Bearer session-token' } }, facEnv({ role: 'agent' }) as any);
  assert.equal(denied.status, 401);
  const fixture = facEnv({ role: 'fac', facId: 'fac-a' });
  const response = await app.request('/fac/dashboard?fac_id=fac-b', { headers: { authorization: 'Bearer session-token' } }, fixture as any);
  assert.equal(response.status, 200);
  const body = await response.json() as any;
  assert.equal(body.organization.id, 'fac-a');
  assert.equal(body.organization.company_name, 'FAC A');
  assert.equal(fixture.bound.some(values => values.includes('fac-b')), false);
});

test('FAC user cannot present farmers into another FAC cohort', async () => {
  const fixture = facEnv({ role: 'fac', facId: 'fac-a', facRole: 'fac_admin', cohortId: 'cohort-a' });
  const response = await app.request('/fac/cohorts/cohort-b/farmers', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json' }, body: JSON.stringify({ profile: { name: 'Example', phone: '+2348012345678', community: 'A', crop: 'Rice' }, proposed_hectares: 1, presentation_source: 'fac' }) }, fixture as any);
  assert.equal(response.status, 404);
});

test('FAC viewer cannot create farmer pipeline entries', async () => {
  const fixture = facEnv({ role: 'fac', facId: 'fac-a', facRole: 'viewer' });
  const response = await app.request('/fac/cohorts/cohort-a/farmers', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json' }, body: '{}' }, fixture as any);
  assert.equal(response.status, 403);
});

test('public FAC application remains closed when its feature flag is off', async () => {
  const fixture = facEnv(); fixture.FAC_OPERATIONS_ENABLED = undefined;
  const response = await app.request('/v1/fac-applications', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }, fixture as any);
  assert.equal(response.status, 503);
});

test('public FAC application persists requested contacts and keeps applicant BOA claims unverified', async () => {
  const fixture = facEnv();
  const response = await app.request('/v1/fac-applications', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      company_name: 'Synthetic FAC',
      legal_name: 'Synthetic FAC Limited',
      registration_number: 'SYNTHETIC-001',
      coverage: ['Abia'],
      authorized_users: [{ name: 'Test Contact', email: 'contact@example.invalid', role: 'fac_admin' }],
      boa_accreditation_status: 'recognized'
    })
  }, fixture as any);
  assert.equal(response.status, 201);
  const insert = fixture.statements.find(statement => statement.sql.includes('INSERT INTO fac_organizations'));
  assert.ok(insert);
  assert.match(insert.sql, /authorized_users_json/);
  assert.match(insert.sql, /reported_boa_accreditation_status/);
  assert.doesNotMatch(insert.sql, /,\s*boa_accreditation_status\s*,/);
  assert.deepEqual(JSON.parse(String(insert.params[9])), [{ name: 'Test Contact', email: 'contact@example.invalid', role: 'fac_admin' }]);
  assert.equal(insert.params[12], 'recognized');
});

test('public FAC application rejects malformed requested contacts without creating an organization', async () => {
  const fixture = facEnv();
  const response = await app.request('/v1/fac-applications', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      company_name: 'Synthetic FAC',
      legal_name: 'Synthetic FAC Limited',
      registration_number: 'SYNTHETIC-001',
      coverage: ['Abia'],
      authorized_users: [{ name: 'Test Contact', email: 'invalid-email', role: 'fac_admin' }]
    })
  }, fixture as any);
  assert.equal(response.status, 400);
  assert.equal(fixture.statements.some(statement => statement.sql.includes('INSERT INTO fac_organizations')), false);
});

test('FAC operations flag pauses Main Office FAC endpoints', async () => {
  const fixture = facEnv();
  fixture.FAC_OPERATIONS_ENABLED = undefined;
  const queries: string[] = [];
  const prepare = fixture.DB.prepare;
  fixture.DB.prepare = (sql: string) => { queries.push(sql); return prepare(sql); };
  const response = await app.request('/v1/hq/fac-organizations', {}, fixture as any);
  assert.equal(response.status, 503);
  assert.deepEqual(queries, []);
});

test('payment records stay paused when the dedicated payment flag is off', async () => {
  const fixture = facEnv({ role: 'fac', facId: 'fac-a' }); fixture.BOA_PAYMENTS_ENABLED = undefined;
  const response = await app.request('/fac/payments', { headers: { authorization: 'Bearer session-token' } }, fixture as any);
  assert.equal(response.status, 503);
  assert.equal((await response.json() as any).error, 'boa_payments_paused');
});

test('payment report export stays paused when the dedicated payment flag is off', async () => {
  const fixture = facEnv({ role: 'fac', facId: 'fac-a', facRole: 'finance_officer' });
  fixture.BOA_PAYMENTS_ENABLED = undefined;
  const response = await app.request('/fac/reports/payments.csv', { headers: { authorization: 'Bearer session-token' } }, fixture as any);
  assert.equal(response.status, 503);
  assert.equal((await response.json() as any).error, 'boa_payments_paused');
});

test('performance reviews stay paused when the dedicated review flag is off', async () => {
  const fixture = facEnv({ role: 'fac', facId: 'fac-a' }); fixture.PERFORMANCE_REVIEW_ENABLED = undefined;
  const response = await app.request('/fac/performance', { headers: { authorization: 'Bearer session-token' } }, fixture as any);
  assert.equal(response.status, 503);
  assert.equal((await response.json() as any).error, 'performance_reviews_paused');
});

test('FAC viewer cannot read payment readiness or financial totals', async () => {
  const fixture = facEnv({ role: 'fac', facId: 'fac-a', facRole: 'viewer' });
  const queries: string[] = [];
  const prepare = fixture.DB.prepare;
  fixture.DB.prepare = (sql: string) => { queries.push(sql); return prepare(sql); };
  const response = await app.request('/fac/payments', { headers: { authorization: 'Bearer session-token' } }, fixture as any);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    summary: [],
    readiness: [],
    payments: [],
    settlements: [],
    gmp_payment_clocks: [],
    finance_details_restricted: true
  });
  assert.equal(queries.some(sql => sql.includes('FROM fac_payments') || sql.includes('FROM fac_farmer_payment_readiness')), false);
});

test('FAC viewer cannot read performance reviews', async () => {
  const fixture = facEnv({ role: 'fac', facId: 'fac-a', facRole: 'viewer' });
  const queries: string[] = [];
  const prepare = fixture.DB.prepare;
  fixture.DB.prepare = (sql: string) => { queries.push(sql); return prepare(sql); };
  const response = await app.request('/fac/performance', { headers: { authorization: 'Bearer session-token' } }, fixture as any);
  assert.equal(response.status, 403);
  assert.equal(queries.some(sql => sql.includes('FROM fac_performance_reviews')), false);
});

test('Phase 2 inventory is FAC scoped and storekeeper role can access it', async () => {
  const fac = facEnv({ role: 'fac', facId: 'fac-a', facRole: 'storekeeper' });
  const response = await app.request('/fac/inventory', { headers: { authorization: 'Bearer session-token' } }, fac as any);
  assert.equal(response.status, 200);
  assert.equal(fac.bound.some(values => values.includes('fac-a')), true);
  assert.equal(fac.bound.some(values => values.includes('fac-b')), false);
  const viewer = facEnv({ role: 'fac', facId: 'fac-a', facRole: 'viewer' });
  const denied = await app.request('/fac/inventory/items', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json' }, body: JSON.stringify({ item_name: 'Seed', unit: 'bags', store_location: 'Store' }) }, viewer as any);
  assert.equal(denied.status, 403);
});

test('FAC inventory dispatch rejects quantity beyond approved farmer allocation', async () => {
  let eventInserted = false;
  const db = { prepare(sql: string) { let params: unknown[] = []; return { bind(...values: unknown[]) { params = values; return this; }, async first() {
    if (sql.includes('FROM app_sessions') || sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
    if (sql.includes('FROM fac_sessions')) return { id: 'fac-user', email: 'fac@example.invalid', role: 'storekeeper', fac_id: 'fac-a' };
    if (sql.includes('FROM fac_inventory_items WHERE id=?')) return { id: params[0], fac_id: 'fac-a', cohort_id: 'cohort-a', item_name: 'Seed', unit: 'bags' };
    if (sql.includes('JOIN fac_allocation_inputs l ON l.allocation_id=a.id AND l.item_id=?')) return { id: 'allocation-a' };
    if (sql.includes('FROM fac_inventory_events WHERE fac_id=? AND idempotency_key=?')) return null;
    if (sql.includes('SUM(l.approved_quantity)')) return { approved_quantity: 3 };
    if (sql.includes('SUM(quantity_delta)')) return { quantity: 10 };
    if (sql.includes('SUM(quantity)') && sql.includes("event_type='dispatch'")) return { quantity: 0 };
    if (sql.startsWith('INSERT INTO fac_inventory_events')) { eventInserted = true; return { id: params[0] }; }
    return null;
  }, async run() { return { success: true }; }, async all() { return { results: [] }; } }; } } as any;
  const response = await app.request('/fac/inventory/items/item-a/events', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json', 'idempotency-key': 'dispatch-attempt-001' }, body: JSON.stringify({ event_type: 'dispatch', quantity: 4, destination_type: 'farmer', destination_ref: 'Farmer A', pipeline_id: 'pipeline-a' }) }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 422);
  assert.equal(eventInserted, false);
});

test('FAC farmer acknowledgement must identify the farmer who received the selected dispatch', async () => {
  let inserted = false;
  const db = { prepare(sql: string) { let params: unknown[] = []; return { bind(...values: unknown[]) { params = values; return this; }, async first() {
    if (sql.includes('FROM app_sessions') || sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
    if (sql.includes('FROM fac_sessions')) return { id: 'fac-user', email: 'fac@example.invalid', role: 'storekeeper', fac_id: 'fac-a' };
    if (sql.includes('FROM fac_inventory_items WHERE id=?')) return { id: params[0], fac_id: 'fac-a', cohort_id: 'cohort-a', item_name: 'Seed', unit: 'bags' };
    if (sql.includes('FROM fac_inventory_events WHERE fac_id=? AND idempotency_key=?')) return null;
    if (sql.includes("event_type='dispatch'")) return { id: 'dispatch-a', quantity: 4, pipeline_id: 'pipeline-a' };
    if (sql.startsWith('INSERT INTO fac_inventory_events')) { inserted = true; return { id: params[0] }; }
    return null;
  }, async run() { return { success: true }; }, async all() { return { results: [] }; } }; } } as any;
  const response = await app.request('/fac/inventory/items/item-a/events', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json', 'idempotency-key': 'ack-attempt-0001' }, body: JSON.stringify({ event_type: 'acknowledgement', quantity: 1, pipeline_id: 'pipeline-b', dispatch_event_id: 'dispatch-a', acknowledgement_method: 'signature', acknowledgement_reference: 'signed receipt 42' }) }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 409);
  assert.equal(inserted, false);
});

test('FAC harvest booking rejects a farmer who is not approved and verified', async () => {
  let inserted = false;
  const db = { prepare(sql: string) { let params: unknown[] = []; return { bind(...values: unknown[]) { params = values; return this; }, async first() {
    if (sql.includes('FROM app_sessions') || sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
    if (sql.includes('FROM fac_sessions')) return { id: 'fac-user', email: 'fac@example.invalid', role: 'aggregation_officer', fac_id: 'fac-a' };
    if (sql.includes('FROM fac_harvest_bookings WHERE fac_id=? AND idempotency_key=?')) return null;
    if (sql.includes('FROM fac_farmer_pipeline p JOIN fac_cohorts')) return { id: params[0], fac_id: 'fac-a', cohort_id: 'cohort-a', status: 'screening', consent_status: 'pending', verification_status: 'not_started', cohort_status: 'active', aggregation_centres_json: '["Centre A"]' };
    if (sql.startsWith('INSERT INTO fac_harvest_bookings')) { inserted = true; return { id: params[0] }; }
    return null;
  }, async run() { return { success: true }; }, async all() { return { results: [] }; } }; } } as any;
  const response = await app.request('/fac/harvest/bookings', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json', 'idempotency-key': 'harvest-booking-001' }, body: JSON.stringify({ pipeline_id: 'pipeline-a', aggregation_centre: 'Centre A', scheduled_for: '2026-12-30T10:00' }) }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 409);
  assert.equal(inserted, false);
});

test('FAC GMP offer is rejected until Main Office records eligible cohort terms', async () => {
  let inserted = false;
  const db = { prepare(sql: string) { let params: unknown[] = []; return { bind(...values: unknown[]) { params = values; return this; }, async first() {
    if (sql.includes('FROM app_sessions') || sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
    if (sql.includes('FROM fac_sessions')) return { id: 'fac-user', email: 'fac@example.invalid', role: 'finance_officer', fac_id: 'fac-a' };
    if (sql.includes('FROM fac_warehouse_receipts r JOIN fac_cohorts')) return { id: 'receipt-a', cohort_id: 'cohort-a', accepted_quantity_kg: 100, eligible_sale_routes_json: '["gmp"]', gmp_eligible: 0, gmp_floor_price: null };
    if (sql.includes('FROM fac_sales WHERE receipt_id=?')) return null;
    if (sql.startsWith('INSERT INTO fac_sale_offers')) { inserted = true; return { id: params[0] }; }
    return null;
  }, async run() { return { success: true }; }, async all() { return { results: [] }; } }; } } as any;
  const response = await app.request('/fac/receipts/receipt-a/offers', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json' }, body: JSON.stringify({ route_type: 'gmp', buyer_name: 'BOA GMP', price_per_kg: 500 }) }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 422);
  assert.equal(inserted, false);
});

test('FAC may quote GMP only at or above the recorded floor using Main Office route labels', async () => {
  let inserted = false;
  const db = { prepare(sql: string) { let params: unknown[] = []; return { bind(...values: unknown[]) { params = values; return this; }, async first() {
    if (sql.includes('FROM app_sessions') || sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
    if (sql.includes('FROM fac_sessions')) return { id: 'fac-user', email: 'fac@example.invalid', role: 'finance_officer', fac_id: 'fac-a' };
    if (sql.includes('FROM fac_warehouse_receipts r JOIN fac_cohorts')) return { id: 'receipt-a', cohort_id: 'cohort-a', accepted_quantity_kg: 100, eligible_sale_routes_json: '["BOA Guaranteed Minimum Price"]', gmp_eligible: 1, gmp_floor_price: 475 };
    if (sql.includes('FROM fac_sales WHERE receipt_id=?')) return null;
    if (sql.startsWith('INSERT INTO fac_sale_offers')) { inserted = true; return { id: params[0] }; }
    return null;
  }, async run() { if (sql.startsWith('INSERT INTO fac_sale_offers')) inserted = true; return { success: true }; }, async all() { return { results: [] }; } }; } } as any;
  const response = await app.request('/fac/receipts/receipt-a/offers', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json' }, body: JSON.stringify({ route_type: 'gmp', buyer_name: 'BOA GMP', price_per_kg: 500 }) }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 201);
  assert.equal(inserted, true);
});

test('FAC cannot route a warehouse receipt to a second buyer', async () => {
  const db = { prepare(sql: string) { let params: unknown[] = []; return { bind(...values: unknown[]) { params = values; return this; }, async first() {
    if (sql.includes('FROM app_sessions') || sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
    if (sql.includes('FROM fac_sessions')) return { id: 'fac-user', email: 'fac@example.invalid', role: 'finance_officer', fac_id: 'fac-a' };
    if (sql.includes('FROM fac_warehouse_receipts r WHERE r.id=?')) return { id: 'receipt-a', fac_id: 'fac-a', cohort_id: 'cohort-a', accepted_quantity_kg: 100 };
    if (sql.includes('FROM fac_sales WHERE receipt_id=?')) return { id: 'sale-existing' };
    return null;
  }, async run() { return { success: true }; }, async all() { return { results: [] }; } }; } } as any;
  const response = await app.request('/fac/receipts/receipt-a/sale', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json' }, body: JSON.stringify({ offer_id: 'offer-other-buyer', selection_authority: 'fac_management', selection_reason: 'Higher expected net proceeds after comparison.' }) }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { sale_id: 'sale-existing', status: 'already_routed' });
});

test('FAC payment cannot be marked paid without bank/provider reference or evidence', async () => {
  let updated = false;
  const db = { prepare(sql: string) { let params: unknown[] = []; return { bind(...values: unknown[]) { params = values; return this; }, async first() {
    if (sql.includes('FROM app_sessions') || sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
    if (sql.includes('FROM fac_sessions')) return { id: 'fac-user', email: 'fac@example.invalid', role: 'finance_officer', fac_id: 'fac-a' };
    if (sql.includes('FROM fac_payments WHERE id=? AND fac_id=?')) return { id: params[0], status: 'submitted', amount_minor: 50000, paid_amount_minor: null, provider_reference: null, bank_reference: null, evidence_reference: null, reconciliation_status: 'unreconciled' };
    return null;
  }, async run() { updated = true; return { success: true }; }, async all() { return { results: [] }; } }; } } as any;
  const response = await app.request('/fac/payments/payment-a/status', { method: 'PATCH', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json' }, body: JSON.stringify({ status: 'paid' }) }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', BOA_PAYMENTS_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 422);
  assert.equal(updated, false);
});

test('FAC settlement estimate rejects deductions above selected sale proceeds', async () => {
  let written = false;
  const db = { prepare(sql: string) { let params: unknown[] = []; return { bind(...values: unknown[]) { params = values; return this; }, async first() {
    if (sql.includes('FROM app_sessions') || sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
    if (sql.includes('FROM fac_sessions')) return { id: 'fac-user', email: 'fac@example.invalid', role: 'finance_officer', fac_id: 'fac-a' };
    if (sql.includes('FROM fac_warehouse_receipts r JOIN fac_sales')) return { id: 'receipt-a', cohort_id: 'cohort-a', pipeline_id: 'pipeline-a', sale_id: 'sale-a', expected_gross_proceeds: 1000, settlement_route: 'fac', repayment_obligation: 500 };
    if (sql.includes('FROM fac_settlement_estimates WHERE receipt_id=?')) return null;
    return null;
  }, async run() { written = true; return { success: true }; }, async all() { return { results: [] }; } }; } } as any;
  const response = await app.request('/fac/receipts/receipt-a/settlement-estimate', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json' }, body: JSON.stringify({ deductions: [{ type: 'other', amount: 1200, reason: 'Deductions exceed receipt proceeds.', authority: 'programme terms' }] }) }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', BOA_PAYMENTS_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 422);
  assert.equal(written, false);
});

test('FAC cannot create a payment directly as paid without going through evidence review', async () => {
  let written = false;
  const db = { prepare(sql: string) { return { bind() { return this; }, async first() {
    if (sql.includes('FROM app_sessions') || sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
    if (sql.includes('FROM fac_sessions')) return { id: 'fac-user', email: 'fac@example.invalid', role: 'finance_officer', fac_id: 'fac-a' };
    return null;
  }, async run() { written = true; return { success: true }; }, async all() { return { results: [] }; } }; } } as any;
  const response = await app.request('/fac/payments', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json', 'idempotency-key': 'payment-test-0001' }, body: JSON.stringify({ payment_reference: 'PAY-1', payment_type: 'farmer_net_payout', payer: 'FAC', payee: 'Farmer', amount: 100, purpose: 'Season payout', status: 'paid' }) }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', BOA_PAYMENTS_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 422);
  assert.equal(written, false);
});

test('FAC CSV reconciliation rejects an imported amount that differs from its expected payment', async () => {
  let batchCalled = false;
  const db = { prepare(sql: string) { let params: unknown[] = []; return { bind(...values: unknown[]) { params = values; return this; }, async first() {
    if (sql.includes('FROM app_sessions') || sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
    if (sql.includes('FROM fac_sessions')) return { id: 'fac-user', email: 'fac@example.invalid', role: 'finance_officer', fac_id: 'fac-a' };
    if (sql.includes('FROM fac_payments WHERE fac_id=? AND payment_reference=?')) return { id: 'payment-a', cohort_id: 'cohort-a', pipeline_id: 'pipeline-a', receipt_id: 'receipt-a', payment_type: 'farmer_net_payout', payer: 'FAC', payee: 'Farmer A', amount_minor: 10000, status: 'expected' };
    return null;
  }, async run() { return { success: true }; }, async all() { return { results: [] }; }, async batch() { batchCalled = true; return []; } }; } } as any;
  const response = await app.request('/fac/payments/import', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json' }, body: JSON.stringify({ rows: [{ payment_reference: 'PAY-1', payment_type: 'farmer_net_payout', payer: 'FAC', payee: 'Farmer A', amount: 150, purpose: 'Farmer net payout', status: 'reconciled', reconciliation_status: 'matched', bank_reference: 'BANK-7', receipt_id: 'receipt-a', pipeline_id: 'pipeline-a', cohort_id: 'cohort-a' }] }) }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', BOA_PAYMENTS_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 409);
  assert.equal(batchCalled, false);
});

test('FAC review requires a support action for a support-needed farmer rating', async () => {
  let written = false;
  const db = { prepare(sql: string) { let params: unknown[] = []; return { bind(...values: unknown[]) { params = values; return this; }, async first() {
    if (sql.includes('FROM app_sessions') || sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
    if (sql.includes('FROM fac_sessions')) return { id: 'fac-user', email: 'fac@example.invalid', role: 'operations_manager', fac_id: 'fac-a' };
    if (sql.includes('FROM fac_cohorts WHERE id=? AND fac_id=?')) return { id: params[0], status: 'active' };
    if (sql.includes('FROM fac_farmer_pipeline WHERE id=? AND fac_id=?')) return { id: params[0], cohort_id: 'cohort-a' };
    return null;
  }, async run() { written = true; return { success: true }; }, async all() { return { results: [] }; } }; } } as any;
  const response = await app.request('/fac/performance-reviews', { method: 'POST', headers: { authorization: 'Bearer session-token', 'content-type': 'application/json' }, body: JSON.stringify({ subject_type: 'farmer', cohort_id: 'cohort-a', pipeline_id: 'pipeline-a', period_label: '2026 wet season', rating: 'support_needed', recommendation: 'none', reviewer_notes: 'Review completed from field evidence.', ratings: [{ dimension: 'crop_progress', reason: 'Crop needs urgent agronomy support.' }] }) }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', PERFORMANCE_REVIEW_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 422);
  assert.equal(written, false);
});

test('Main Office AFAN report exposes aggregated pipeline counts without farmer records', async () => {
  const db = { prepare(sql: string) { return { bind() { return this; }, async first() { if (sql.includes('FROM app_sessions')) return { id: 'hq-user', email: 'hq@example.invalid', role: 'hq' }; return null; }, async all() { return { results: [{ chapter: 'Abia Chapter', lga: 'Ikwuano', community: 'Example', farmers_presented: 3, farmers_harvested: 1 }] }; }, async run() { return { success: true }; } }; } } as any;
  const response = await app.request('/v1/hq/fac-reports/afan', { headers: { authorization: 'Bearer session-token' } }, { DB: db, FAC_OPERATIONS_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any);
  assert.equal(response.status, 200);
  const body = await response.json() as any;
  assert.equal(body.contains_farmer_level_records, false);
  assert.equal(body.rows[0].farmers_presented, 3);
  assert.equal('phone' in body.rows[0], false);
  assert.equal('name' in body.rows[0], false);
});
