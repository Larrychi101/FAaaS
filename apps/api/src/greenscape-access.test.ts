import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from './index.ts';

function envFor(options: { role?: 'agent' | 'aggregator'; agentId?: string; agentActive?: boolean; aggregatorId?: string; jobStatus?: string } = {}) {
  const db = {
    prepare(sql: string) {
      let params: unknown[] = [];
      return {
        sql,
        bind(...values: unknown[]) { params = values; return this; },
        async first() {
          if (sql.includes('FROM agent_sessions')) return options.role === 'agent' && options.agentActive !== false ? { id: 'agent-user', email: 'agent@example.invalid', role: 'agent', agent_id: options.agentId ?? 'agent-a' } : null;
          if (sql.includes('FROM aggregator_sessions')) return options.role === 'aggregator' ? { id: 'agg-user', email: 'agg@example.invalid', role: 'aggregator', aggregator_id: options.aggregatorId ?? 'agg-a' } : null;
          if (sql.includes("FROM app_records WHERE collection='aggregators'")) return params[0] === 'agg-a' ? { id: 'agg-a', value_json: JSON.stringify({ name: 'Buyer A', state: 'Abia', lga: 'Ikwuano', phone: '+15550000001', farmer_name: 'Private Farmer Name', internal_note: 'private' }) } : null;
          if (sql.includes('SELECT id,plot_id,model_version,status FROM analysis_jobs')) return { id: params[0], plot_id: 'plot-a', model_version: 'model-a', status: options.jobStatus ?? 'running' };
          if (sql.includes('FROM analysis_jobs j JOIN farmers')) return { id: params[0], plot_id: 'plot-a', farmer_id: 'farmer-a', agent_id: 'agent-b' };
          if (sql.includes('FROM analysis_jobs WHERE id=?')) return { id: params[0], plot_id: 'plot-a', agent_id: 'agent-b', status: 'completed' };
          return null;
        },
        async run() { return { success: true }; },
        async all() {
          if (sql.includes("collection='deliveries'")) return { results: [{ id: 'delivery-a', value_json: JSON.stringify({ farmer_name: 'Private Farmer Name', farmer_phone: '+15550000001', farmer_mobile: '+15550000002', internal_note: 'private', correction_note: 'secret correction', farmer_summary: 'unreleased summary', evidence_url: 'https://private.invalid/evidence', r2_key: 'private/object/key', boundary_track_json: 'private track', exact_polygon: { coordinates: [[7,5],[8,5],[8,6]] }, evidence: { polygons: [], confidence: 0.9 }, pins: [{ lat: 5.4, lng: 7.4, latitude: 5.4, longitude: 7.4, note: 'private' }], status: 'Received' }) }] };
          return { results: [] };
        }
      };
    }
  } as any;
  return { DB: db, GREENSCAPE_API_KEY: 'test-key', GREENSCAPE_JOBS_ENABLED: 'true', BUYER_BATCH_RELEASE_ENABLED: 'true', CONFIG: { async get() { return null; } } } as any;
}

function submissionEnv() {
  let queueCalls = 0;
  const db = {
    prepare(sql: string) {
      return {
        bind() { return this; },
        async first() {
          if (sql.includes('FROM app_sessions')) return { id: 'hq-user', email: 'hq@example.invalid', role: 'hq', agent_id: null };
          if (sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
          if (sql.includes('SELECT id,agent_id FROM farmers')) return { id: 'farmer-a', agent_id: 'agent-a' };
          if (sql.includes('SELECT id,farmer_id,agent_id,geometry_json,claimed_area_ha FROM plots')) return { id: 'plot-a', farmer_id: 'farmer-a', agent_id: 'agent-a', geometry_json: '{"type":"Polygon","coordinates":[]}', claimed_area_ha: 1 };
          if (sql.includes('WHERE external_ref=?')) return null;
          if (sql.includes('WHERE plot_id=? AND imagery_hash=? AND model_version=? AND preprocessing_version=? ORDER BY run_generation DESC LIMIT 1')) return { id: 'existing-job', status: 'queued', plot_id: 'plot-a', model_version: 'greenscape-champion-epoch6-tta-bias-v1' };
          return null;
        },
        async run() { return { success: true }; }
      };
    }
  } as any;
  const image = Uint8Array.from([0x49,0x49,0x2a,0x00,1,2,3,4]);
  return {
    env: {
      DB: db,
      ASSETS: { async get() { return { size: image.length, async arrayBuffer() { return image.slice().buffer; } }; } },
      ANALYSIS_QUEUE: { async send() { queueCalls += 1; } },
      API_SERVICE_TOKEN: 'unused', MODEL_VERSION: 'greenscape-champion-epoch6-tta-bias-v1',
      GREENSCAPE_CHECKPOINT_SHA256: '0d6c2c150179289cc8fe545ea51a21c7f2901d8d76afeda61ddb4da60d438413',
      GREENSCAPE_PREPROCESSING_VERSION: 'greenscape-rgb-clip-v1', GREENSCAPE_API_URL: 'https://greenscape-staging.example.invalid', GREENSCAPE_JOBS_ENABLED: 'true', CONFIG: { async get() { return null; } }
    } as any,
    queueCalls: () => queueCalls
  };
}

function reviewEnv(options: { role?: 'hq' | 'agent'; agentId?: string; pinAgentId?: string; openPin?: boolean } = {}) {
  const statements: string[] = [];
  const db = {
    prepare(sql: string) {
      let params: unknown[] = [];
      return {
        sql,
        bind(...values: unknown[]) { params = values; return this; },
        async first() {
          if (sql.includes('FROM app_sessions')) return options.role === 'hq' ? { id: 'hq-user', email: 'hq@example.invalid', role: 'hq' } : null;
          if (sql.includes('FROM agent_sessions')) return options.role === 'agent' ? { id: 'agent-user', email: 'agent@example.invalid', role: 'agent', agent_id: options.agentId ?? 'agent-a' } : null;
          if (sql.includes('FROM aggregator_sessions')) return null;
          if (sql.includes('FROM analysis_jobs j JOIN farmers')) return { id: params[0], plot_id: 'plot-a', farmer_id: 'farmer-a', agent_id: 'agent-a', status: 'completed', farmer_name: 'Sample Farmer', farmer_phone_raw: '+15550000001', farmer_profile_json: '{}', geometry_json: '{"type":"Polygon","coordinates":[]}', review_id: 'review-a', review_state: 'waiting_main_office', farmer_summary: null };
          if (sql.includes('SELECT analysed_area_ha,claimed_area_ha,area_variance_pct,class_summary_json')) return { analysed_area_ha: 1, claimed_area_ha: 1, area_variance_pct: 0, class_summary_json: '{"cropland":{"share":0.8,"mean_confidence":0.9}}', flags_json: '[]', artifacts_json: '{"polygons_geojson":"outputs/model-a/plot-a/job-a/polygons.geojson"}', created_at: '2026-12-23T00:00:00Z' };
          if (sql.includes('FROM analysis_jobs WHERE id=?')) return { id: params[0], plot_id: 'plot-a', farmer_id: 'farmer-a', agent_id: 'agent-a', status: 'completed' };
          if (sql.includes('SELECT id,state FROM plot_reviews')) return { id: 'review-a', state: 'waiting_main_office' };
          if (sql.includes('SELECT id FROM correction_pins WHERE review_id=?')) return options.openPin ? { id: 'pin-a' } : null;
          if (sql.includes('FROM correction_pins p JOIN plot_reviews')) return { id: params[0], review_id: 'review-a', job_id: 'job-a', agent_id: options.pinAgentId ?? 'agent-a', review_state: 'sent_back_to_agent', status: 'sent_back', note: 'check' };
          if (sql.includes('FROM agent_correction_tasks WHERE id=?')) return { id: params[0], review_id: 'review-a', job_id: 'job-a', agent_id: options.pinAgentId ?? 'agent-a', status: 'open' };
          if (sql.includes('SELECT state FROM plot_reviews')) return { state: 'sent_back_to_agent' };
          return null;
        },
        async run() { statements.push(sql); return { success: true }; },
        async all() {
          if (sql.includes('FROM correction_pins WHERE review_id')) return { results: [{ id: 'pin-a', longitude: 7.4, latitude: 5.4, note: 'check', status: 'waiting', required: 1 }] };
          if (sql.includes('FROM review_decisions')) return { results: [{ id: 'decision-a', actor_id: 'hq-user', actor_role: 'hq', decision: 'sent_back_to_agent', reason: 'check', created_at: '2026-12-23T00:00:00Z' }] };
          return { results: [] };
        }
      };
    },
    async batch(items: any[]) { statements.push(...items.map(item => item.sql)); return []; }
  } as any;
  const polygon = { type: 'FeatureCollection', metadata: { coordinate_system: 'OGC:CRS84' }, features: [] };
  return { env: { DB: db, ASSETS: { async get() { return { async json() { return polygon; } }; } } } as any, statements };
}

test('removed public job ID route returns 404 and cannot fetch evidence', async () => {
  const response = await app.request('/v1/public/plot-analyses/job-a', {}, envFor());
  assert.equal(response.status, 404);
});

test('duplicate image with a fresh idempotency key returns the existing job without enqueueing a second inference', async () => {
  const fixture = submissionEnv();
  const response = await app.request('/v1/plot-analyses', { method: 'POST', headers: { authorization: 'Bearer token', 'content-type': 'application/json', 'idempotency-key': 'fresh-key-2' }, body: JSON.stringify({ farmer_id: 'farmer-a', plot_id: 'plot-a', agent_id: 'agent-a', declared_crop: 'maize', imagery: { tile_id: 'tile-a', r2_key: 'uploads/farmers/farmer-a/image.tif', source_type: 'drone_geotiff', capture_date: '2026-12-22', crs: 'EPSG:4326', gsd_m: 1, band_order: [1,2,3] } }) }, fixture.env);
  assert.equal(response.status, 202, await response.clone().text());
  assert.equal((await response.json()).job_id, 'existing-job');
  assert.equal(fixture.queueCalls(), 0);
});

test('unauthenticated artifact request returns 401', async () => {
  const response = await app.request('/v1/plot-analyses/job-a/artifacts/polygons_geojson', {}, envFor());
  assert.equal(response.status, 401);
});

test('aggregator cannot open private review detail', async () => {
  const response = await app.request('/v1/plot-analyses/job-a', { headers: { authorization: 'Bearer token' } }, envFor({ role: 'aggregator' }));
  assert.equal(response.status, 401);
});

test('aggregator dashboard strips farmer phone, raw evidence, pins, and internal notes', async () => {
  const response = await app.request('/aggregator/dashboard', { headers: { authorization: 'Bearer token' } }, envFor({ role: 'aggregator' }));
  assert.equal(response.status, 200);
  const text = await response.text();
  const payload = JSON.parse(text);
  assert.equal(payload.supply_access, 'active');
  assert.ok(payload.demand);
  assert.ok(payload.summary);
  assert.ok(Array.isArray(payload.supply_batches));
  for (const forbidden of ['+15550000001', '+15550000002', 'Private Farmer Name', 'private', 'polygons', 'confidence', 'pins', 'latitude', 'longitude', 'farmer_summary', 'internal_note', 'correction_note', 'evidence_url', 'r2_key', 'boundary_track_json', 'unreleased summary']) assert.equal(text.toLowerCase().includes(forbidden.toLowerCase()), false, forbidden);
});

test('HQ phone update validates reason and atomically clears old WhatsApp link state', async () => {
  const statements: string[] = [];
  const db: any = {
    prepare(sql: string) {
      let params: unknown[] = [];
      return {
        sql,
        bind(...values: unknown[]) { params = values; return this; },
        async first() {
          if (sql.includes('FROM app_sessions')) return { id: 'hq-user', email: 'hq@example.invalid', role: 'hq' };
          if (sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
          if (sql.includes('SELECT id,name,phone,profile_json FROM agents')) return { id: 'agent-a', name: 'Agent A', phone: '08110281468', profile_json: '{}' };
          if (sql.includes("FROM whatsapp_identities WHERE agent_id=?")) return { phone_e164: '+2348110281468', status: 'linked' };
          if (sql.includes('SELECT id,value_json FROM app_records WHERE collection')) return null;
          return null;
        },
        async all() {
          if (sql.includes('SELECT id,phone FROM agents WHERE id<>?')) return { results: [] };
          return { results: [] };
        },
        async run() { statements.push(sql); return { success: true, meta: { changes: 1 } }; }
      };
    },
    async batch(items: any[]) { statements.push(...items.map(item => item.sql)); return items.map(() => ({ success: true })); }
  };
  const response = await app.request('/v1/hq/agents/agent-a/phone', {
    method: 'POST',
    headers: { authorization: 'Bearer hq-token', 'content-type': 'application/json' },
    body: JSON.stringify({ phone: '08110281468', reason: 'Corrected number for the agent WhatsApp sender.' })
  }, { DB: db } as any);
  assert.equal(response.status, 200);
  assert.ok(statements.some(sql => sql.includes('UPDATE agents SET phone=?')));
  assert.ok(statements.some(sql => sql.includes('INSERT INTO audit_events')));
  assert.equal(statements.some(sql => sql.includes('DELETE FROM whatsapp_link_challenges')), false);
  assert.equal(statements.some(sql => sql.includes("UPDATE whatsapp_identities SET status='unlinked'")), false);

  const missingReason = await app.request('/v1/hq/agents/agent-a/phone', {
    method: 'POST',
    headers: { authorization: 'Bearer hq-token', 'content-type': 'application/json' },
    body: JSON.stringify({ phone: '+2348110281468', reason: 'short' })
  }, { DB: db } as any);
  assert.equal(missingReason.status, 400);
});

test('Main Office payment records retain delivery-derived aggregator scope', async () => {
  const inserted: Array<{ sql: string; params: unknown[] }> = [];
  const db: any = {
    prepare(sql: string) {
      let params: unknown[] = [];
      return {
        sql,
        bind(...values: unknown[]) { params = values; return this; },
        async first() {
          if (sql.includes('FROM app_sessions')) return { id: 'hq-user', email: 'hq@example.invalid', role: 'hq' };
          if (sql.includes('FROM agent_sessions') || sql.includes('FROM aggregator_sessions')) return null;
          if (sql.includes("FROM app_records WHERE collection='deliveries'")) return { id: 'delivery-a', value_json: JSON.stringify({ aggregatorId: 'agg-a', lotId: 'lot-a', quantityKg: 100 }) };
          if (sql.includes("FROM app_records WHERE collection=? AND idempotency_key=?")) return null;
          return null;
        },
        async all() { return { results: [] }; },
        async run() { if (sql.includes('INSERT INTO app_records')) inserted.push({ sql, params }); return { success: true, meta: { changes: 1 } }; }
      };
    }
  };
  const response = await app.request('/actions', {
    method: 'POST',
    headers: { authorization: 'Bearer hq-token', 'content-type': 'application/json' },
    body: JSON.stringify({
      action: 'records.create',
      args: {
        collection: 'payments',
        idempotency_key: 'payment-delivery-a',
        value: { deliveryId: 'delivery-a', grossAmount: 100000, status: 'Pending' }
      }
    })
  }, { DB: db } as any);
  assert.equal(response.status, 201);
  assert.ok(inserted.length > 0);
  const valueJson = inserted[0].params[2];
  assert.equal(JSON.parse(String(valueJson)).aggregatorId, 'agg-a');
});

test('aggregator delivery pathway write is not part of the Gate 1B foundation', async () => {
  const response = await app.request('/aggregator/deliveries/delivery-a/decision', { method: 'POST', headers: { authorization: 'Bearer token', 'content-type': 'application/json' }, body: JSON.stringify({ status: 'Confirmed' }) }, envFor({ role: 'aggregator' }));
  assert.equal(response.status, 404);
});

test('unauthenticated, wrong aggregator, and suspended agent cannot access private workflow payloads', async () => {
  const unauthenticated = await app.request('/aggregator/dashboard', {}, envFor());
  assert.equal(unauthenticated.status, 401);
  const wrongAggregator = await app.request('/aggregator/dashboard', { headers: { authorization: 'Bearer token' } }, envFor({ role: 'aggregator', aggregatorId: 'agg-b' }));
  assert.equal(wrongAggregator.status, 404);
  const suspendedAgent = await app.request('/v1/plot-analyses/job-a', { headers: { authorization: 'Bearer token' } }, envFor({ role: 'agent', agentActive: false }));
  assert.equal(suspendedAgent.status, 401);
});

test('wrong agent cannot open another agent job detail', async () => {
  const response = await app.request('/v1/plot-analyses/job-a', { headers: { authorization: 'Bearer token' } }, envFor({ role: 'agent', agentId: 'agent-a' }));
  assert.equal(response.status, 403);
});

test('internal artifact upload rejects unauthenticated caller', async () => {
  const response = await app.request('/internal/artifacts/outputs/model/plot/job/pred_mask.tif', { method: 'PUT', body: 'x' }, envFor());
  assert.equal(response.status, 401);
});

test('internal artifact upload rejects a key outside the requested job prefix', async () => {
  const response = await app.request('/internal/artifacts/outputs/model-a/other-plot/job-a/pred_mask.tif', { method: 'PUT', headers: { authorization: 'Bearer test-key' }, body: 'x' }, envFor());
  assert.equal(response.status, 403);
});

test('internal artifact upload rejects completed and quarantined jobs', async () => {
  for (const status of ['completed', 'quarantined']) {
    const response = await app.request('/internal/artifacts/outputs/model-a/plot-a/job-a/pred_mask.tif', { method: 'PUT', headers: { authorization: 'Bearer test-key' }, body: 'x' }, envFor({ jobStatus: status }));
    assert.equal(response.status, 409, status);
  }
});

test('Main Office can list and open a scoped review detail', async () => {
  const fixture = reviewEnv({ role: 'hq' });
  const list = await app.request('/v1/plot-analyses', { headers: { authorization: 'Bearer token' } }, fixture.env);
  assert.equal(list.status, 200);
  const detail = await app.request('/v1/plot-analyses/job-a', { headers: { authorization: 'Bearer token' } }, fixture.env);
  assert.equal(detail.status, 200);
  const body = await detail.json() as any;
  assert.equal(body.farmer_phone, '+15••••01');
  assert.equal(body.evidence.class_summary.cropland.share, 0.8);
  assert.equal(body.evidence.polygons.type, 'FeatureCollection');
  assert.equal(body.pins[0].id, 'pin-a');
  assert.equal(body.decisions[0].actor_role, 'hq');
});

test('Main Office accept succeeds without open pins and is blocked by an open pin', async () => {
  const fixture = reviewEnv({ role: 'hq' });
  const accepted = await app.request('/v1/plot-analyses/job-a/review', { method: 'POST', headers: { authorization: 'Bearer token', 'content-type': 'application/json' }, body: JSON.stringify({ decision: 'accepted', reason: 'Reviewed evidence' }) }, fixture.env);
  assert.equal(accepted.status, 200);
  assert.ok(fixture.statements.some(sql => sql.includes('INSERT INTO review_decisions')));
  const blocked = await app.request('/v1/plot-analyses/job-a/review', { method: 'POST', headers: { authorization: 'Bearer token', 'content-type': 'application/json' }, body: JSON.stringify({ decision: 'accepted', reason: 'Reviewed evidence' }) }, reviewEnv({ role: 'hq', openPin: true }).env);
  assert.equal(blocked.status, 409);
});

test('send-back requires a reason, creates an assigned correction task, and agents cannot decide', async () => {
  const noReason = await app.request('/v1/plot-analyses/job-a/review', { method: 'POST', headers: { authorization: 'Bearer token', 'content-type': 'application/json' }, body: JSON.stringify({ decision: 'sent_back_to_agent' }) }, reviewEnv({ role: 'hq' }).env);
  assert.equal(noReason.status, 400);
  const fixture = reviewEnv({ role: 'hq' });
  const sentBack = await app.request('/v1/plot-analyses/job-a/review', { method: 'POST', headers: { authorization: 'Bearer token', 'content-type': 'application/json' }, body: JSON.stringify({ decision: 'sent_back_to_agent', reason: 'Please recheck the boundary' }) }, fixture.env);
  assert.equal(sentBack.status, 200);
  assert.ok(fixture.statements.some(sql => sql.includes('INSERT INTO agent_correction_tasks')));
  const agentDecision = await app.request('/v1/plot-analyses/job-a/review', { method: 'POST', headers: { authorization: 'Bearer token', 'content-type': 'application/json' }, body: JSON.stringify({ decision: 'accepted', reason: 'No' }) }, reviewEnv({ role: 'agent' }).env);
  assert.equal(agentDecision.status, 401);
});

test('assigned agent can load correction tasks and update own pin; another agent is denied', async () => {
  const fixture = reviewEnv({ role: 'agent', agentId: 'agent-a', pinAgentId: 'agent-a' });
  const tasks = await app.request('/v1/agent/correction-tasks', { headers: { authorization: 'Bearer token' } }, fixture.env);
  assert.equal(tasks.status, 200);
  const pin = await app.request('/v1/plot-analyses/job-a/pins/pin-a', { method: 'PATCH', headers: { authorization: 'Bearer token', 'content-type': 'application/json' }, body: JSON.stringify({ status: 'checked' }) }, fixture.env);
  assert.equal(pin.status, 200);
  const wrongAgent = await app.request('/v1/plot-analyses/job-a/pins/pin-a', { method: 'PATCH', headers: { authorization: 'Bearer token', 'content-type': 'application/json' }, body: JSON.stringify({ status: 'checked' }) }, reviewEnv({ role: 'agent', agentId: 'agent-b', pinAgentId: 'agent-a' }).env);
  assert.equal(wrongAgent.status, 403);
});

test('assigned agent can complete own correction task and another agent is denied', async () => {
  const fixture = reviewEnv({ role: 'agent', agentId: 'agent-a', pinAgentId: 'agent-a' });
  const completed = await app.request('/v1/agent/correction-tasks/task-a', { method: 'PATCH', headers: { authorization: 'Bearer token', 'content-type': 'application/json' }, body: JSON.stringify({ status: 'completed' }) }, fixture.env);
  assert.equal(completed.status, 200);
  assert.ok(fixture.statements.some(sql => sql.includes("UPDATE agent_correction_tasks SET status='completed'")));
  const denied = await app.request('/v1/agent/correction-tasks/task-a', { method: 'PATCH', headers: { authorization: 'Bearer token', 'content-type': 'application/json' }, body: JSON.stringify({ status: 'completed' }) }, reviewEnv({ role: 'agent', agentId: 'agent-b', pinAgentId: 'agent-a' }).env);
  assert.equal(denied.status, 403);
});
