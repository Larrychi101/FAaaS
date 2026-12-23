import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Queue, D1Database, R2Bucket } from '@cloudflare/workers-types';
import { GREENSCAPE } from '@faaas/shared';
import { plotBounds, validateInferenceEvidence, validatePolygonCollection } from './greenscape-review.ts';

type Env = { Bindings: { DB: D1Database; ASSETS: R2Bucket; ANALYSIS_QUEUE: Queue; WHATSAPP_QUEUE: Queue; ZOHO_QUEUE: Queue; CONFIG: KVNamespace; MODEL_VERSION: string; GREENSCAPE_CHECKPOINT_SHA256: string; GREENSCAPE_PREPROCESSING_VERSION: string; GREENSCAPE_API_URL: string; ENVIRONMENT?: string; NIPOST_POSTCODE_LOOKUP_URL?: string; NIPOST_API_KEY?: string; WHATSAPP_API_VERSION: string; ZOHO_ACCOUNTS_URL: string; ZOHO_API_DOMAIN: string; ZOHO_BIGIN_MODULE: string; ZOHO_FIELD_MAP_JSON: string; WHATSAPP_TEMPLATE_NAME: string; R2_BUCKET: string; R2_ENDPOINT_URL?: string; R2_ACCESS_KEY_ID?: string; R2_SECRET_ACCESS_KEY?: string; GREENSCAPE_API_KEY?: string; HF_SPACE_TOKEN?: string; API_SERVICE_TOKEN?: string; WHATSAPP_VERIFY_TOKEN?: string; WHATSAPP_APP_SECRET?: string; WHATSAPP_TOKEN?: string; WHATSAPP_PHONE_NUMBER_ID?: string; ZOHO_CLIENT_ID?: string; ZOHO_CLIENT_SECRET?: string; ZOHO_REFRESH_TOKEN?: string } };
const app = new Hono<Env>();
app.use('*', cors({ origin: '*', allowHeaders: ['Authorization', 'Content-Type', 'Idempotency-Key', 'X-Hub-Signature-256'], allowMethods: ['GET', 'POST', 'PATCH', 'OPTIONS'] }));
const id = () => crypto.randomUUID();
const json = (v: unknown, status = 200) => Response.json(v, { status });
const MAX_ANALYSIS_IMAGE_BYTES = 64 * 1024 * 1024;
const maskPhone = (value: unknown) => typeof value === 'string' && value.length > 5 ? `${value.slice(0,3)}••••${value.slice(-2)}` : null;
function stripAggregatorPrivateFields(value: any): any {
  if (Array.isArray(value)) return value.map(stripAggregatorPrivateFields);
  if (!value || typeof value !== 'object') return value;
  const blocked = new Set(['phone','farmerphone','farmersummary','internalnote','internalnotes','note','notes','evidence','rawevidence','artifacts','polygons','polygonartifact','classsummary','pins','confidence']);
  return Object.fromEntries(Object.entries(value).filter(([key]) => !blocked.has(key.replace(/[_-]/g, '').toLowerCase())).map(([key, item]) => [key, stripAggregatorPrivateFields(item)]));
}
const validImagerySources = new Set(['whatsapp_photo', 'drone_geotiff', 'satellite_tile', 'manual_upload']);
const hex = (bytes: Uint8Array) => Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
const digestBytes = async (bytes: Uint8Array) => { const copy = Uint8Array.from(bytes); return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', copy.buffer as ArrayBuffer))); };
function validTiff(bytes: Uint8Array) {
  return bytes.length >= 4 && ((bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2a && bytes[3] === 0x00) || (bytes[0] === 0x4d && bytes[1] === 0x4d && bytes[2] === 0x00 && bytes[3] === 0x2a) || (bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2b && bytes[3] === 0x00) || (bytes[0] === 0x4d && bytes[1] === 0x4d && bytes[2] === 0x00 && bytes[3] === 0x2b));
}
function canReadJob(user: any, job: any) {
  return user?.role === 'hq' || (user?.role === 'agent' && Boolean(user.agent_id) && user.agent_id === job.agent_id);
}
async function recordDeniedEvidenceRead(db: D1Database, user: any, jobId: string, path: string) {
  await writeAudit(db, user, 'evidence.access_denied', 'analysis_job', jobId, { path });
}
async function writeAudit(db: D1Database, user: any, action: string, entityType: string, entityId: string, summary: Record<string, unknown> = {}) {
  await db.prepare('INSERT INTO audit_events(id,actor_id,actor_email,action,entity_type,entity_id,summary_json) VALUES(?,?,?,?,?,?,?)')
    .bind(id(), String(user?.id ?? 'unknown'), String(user?.email ?? 'unknown'), action, entityType, entityId, JSON.stringify(summary)).run();
}
const nigerianStates = new Set(['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara']);
const allowedCollections = new Set(['agents','farmers','tasks','broadcasts','replies','harvests','verifications','farmlands','satellite_checks','deliveries','payments','complaints','next_season','visits','programs','agreements','opportunities','waitlist','gis_checks','settings','aggregators']);
const toB64Url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
const fromB64Url = (value: string) => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4)), c => c.charCodeAt(0));
const sha256 = async (value: string) => toB64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));
async function verifyPassword(password: string, salt: string, expected: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  // Cloudflare Workers Web Crypto caps PBKDF2 at 100,000 iterations.
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromB64Url(salt), iterations: 100000 }, key, 256);
  const actual = toB64Url(new Uint8Array(bits));
  let diff = actual.length ^ expected.length;
  for (let i = 0; i < Math.max(actual.length, expected.length); i++) diff |= (actual.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  return diff === 0;
}
async function sessionUser(c: any) {
  const header = c.req.header('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token || token.length > 128) return null;
  const tokenHash = await sha256(token), now = new Date().toISOString();
  const hq = await c.env.DB.prepare('SELECT u.id,u.email,u.role,NULL AS agent_id FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1').bind(tokenHash, now).first();
  if (hq) return hq;
  const agent = await c.env.DB.prepare('SELECT u.id,u.email,\'agent\' AS role,u.agent_id FROM agent_sessions s JOIN agent_auth_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1').bind(tokenHash, now).first();
  if (agent) return agent;
  const aggregator = await c.env.DB.prepare('SELECT u.id,u.email,\'aggregator\' AS role,u.aggregator_id FROM aggregator_sessions s JOIN aggregator_auth_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1').bind(tokenHash, now).first();
  return aggregator;
}

app.get('/health', c => json({ ok: true, service: 'faaas-api', model_version: c.env.MODEL_VERSION }));

app.get('/v1/hq/operations', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  const [sync, webhooks, audit] = await Promise.all([
    c.env.DB.prepare('SELECT id,target,entity_type,entity_id,status,error,created_at,updated_at FROM sync_events ORDER BY created_at DESC LIMIT 100').all<any>(),
    c.env.DB.prepare('SELECT id,source,external_id,processed_at,created_at FROM webhook_events ORDER BY created_at DESC LIMIT 50').all<any>(),
    c.env.DB.prepare('SELECT id,actor_email,action,entity_type,entity_id,summary_json,created_at FROM audit_events ORDER BY created_at DESC LIMIT 100').all<any>()
  ]);
  return c.json({ sync_events: sync.results, webhook_events: webhooks.results, audit_events: audit.results.map((row: any) => ({ ...row, summary: JSON.parse(row.summary_json || '{}') })) });
});

app.post('/auth/login', async c => {
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!email || email.length > 254 || !password || password.length > 1024) return c.json({ error: 'invalid_credentials' }, 401);
  const attemptKey = await sha256(`${email}|${c.req.header('cf-connecting-ip') ?? 'unknown'}`);
  const attempts = await c.env.DB.prepare('SELECT attempts,locked_until,updated_at FROM app_login_attempts WHERE attempt_key=?').bind(attemptKey).first<any>();
  if (attempts?.locked_until && attempts.locked_until > new Date().toISOString()) return c.json({ error: 'too_many_attempts' }, 429);
  const hqUser = await c.env.DB.prepare('SELECT id,email,role,password_salt,password_hash,NULL AS agent_id FROM app_users WHERE email=? AND active=1').bind(email).first<any>();
  const agentUser = hqUser ? null : await c.env.DB.prepare("SELECT id,email,'agent' AS role,password_salt,password_hash,agent_id FROM agent_auth_users WHERE email=? AND active=1").bind(email).first<any>();
  const aggregatorUser = hqUser || agentUser ? null : await c.env.DB.prepare("SELECT id,email,'aggregator' AS role,password_salt,password_hash,aggregator_id FROM aggregator_auth_users WHERE email=? AND active=1").bind(email).first<any>();
  const user = hqUser ?? agentUser ?? aggregatorUser;
  const valid = await verifyPassword(password, user?.password_salt ?? 'AAAAAAAAAAAAAAAAAAAAAA', user?.password_hash ?? 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
  if (!user || !valid) {
    const recentAttempts = attempts?.updated_at && Date.now() - Date.parse(attempts.updated_at) < 60 * 60 * 1000 ? Number(attempts.attempts ?? 0) : 0;
    const count = recentAttempts + 1;
    const lockedUntil = count >= 5 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null;
    await c.env.DB.prepare('INSERT INTO app_login_attempts(attempt_key,attempts,locked_until) VALUES(?,?,?) ON CONFLICT(attempt_key) DO UPDATE SET attempts=excluded.attempts,locked_until=excluded.locked_until,updated_at=CURRENT_TIMESTAMP').bind(attemptKey,count,lockedUntil).run();
    return c.json({ error: lockedUntil ? 'too_many_attempts' : 'invalid_credentials' }, lockedUntil ? 429 : 401);
  }
  await c.env.DB.prepare('DELETE FROM app_login_attempts WHERE attempt_key=?').bind(attemptKey).run();
  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = toB64Url(tokenBytes), expires = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
  const tokenHash = await sha256(token);
  if (user.role === 'agent') await c.env.DB.prepare('INSERT INTO agent_sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(tokenHash, user.id, expires).run();
  else if (user.role === 'aggregator') await c.env.DB.prepare('INSERT INTO aggregator_sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(tokenHash, user.id, expires).run();
  else await c.env.DB.prepare('INSERT INTO app_sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(tokenHash, user.id, expires).run();
  return c.json({ token, expires_at: expires, user: { id: user.id, email: user.email, role: user.role, agent_id: user.agent_id ?? null, aggregator_id: user.aggregator_id ?? null } });
});
app.get('/auth/me', async c => {
  const user = await sessionUser(c);
  return user ? c.json({ user }) : c.json({ error: 'unauthorized' }, 401);
});
app.post('/auth/logout', async c => {
  const header = c.req.header('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (token) {
    const tokenHash = await sha256(token);
    await c.env.DB.batch([
      c.env.DB.prepare('DELETE FROM app_sessions WHERE token_hash=?').bind(tokenHash),
      c.env.DB.prepare('DELETE FROM agent_sessions WHERE token_hash=?').bind(tokenHash),
      c.env.DB.prepare('DELETE FROM aggregator_sessions WHERE token_hash=?').bind(tokenHash)
    ]);
  }
  return c.json({ ok: true });
});

app.post('/v1/aggregators/:aggregator_id/credentials', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 14 || password.length > 1024) return c.json({ error: 'invalid_credentials', message: 'Enter a valid email and a password with at least 14 characters.' }, 400);
  const aggregator = await c.env.DB.prepare("SELECT id,value_json FROM app_records WHERE collection='aggregators' AND id=?").bind(c.req.param('aggregator_id')).first<any>();
  if (!aggregator) return c.json({ error: 'aggregator_not_found' }, 404);
  const hqAccount = await c.env.DB.prepare('SELECT id FROM app_users WHERE email=?').bind(email).first<any>();
  const agentAccount = await c.env.DB.prepare('SELECT id FROM agent_auth_users WHERE email=?').bind(email).first<any>();
  if (hqAccount || agentAccount) return c.json({ error: 'email_in_use', message: 'That email is already assigned to another FAaaS account.' }, 409);
  const existing = await c.env.DB.prepare('SELECT id,aggregator_id FROM aggregator_auth_users WHERE email=?').bind(email).first<any>();
  if (existing && existing.aggregator_id !== aggregator.id) return c.json({ error: 'email_in_use', message: 'That email is already assigned to a different aggregator.' }, 409);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const hash = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256));
  const accountId = existing?.id ?? id();
  await c.env.DB.batch([
    c.env.DB.prepare(`INSERT INTO aggregator_auth_users(id,email,aggregator_id,password_salt,password_hash,active) VALUES(?,?,?,?,?,1)
      ON CONFLICT(email) DO UPDATE SET password_salt=excluded.password_salt,password_hash=excluded.password_hash,active=1,updated_at=CURRENT_TIMESTAMP`).bind(accountId,email,aggregator.id,toB64Url(salt),toB64Url(hash)),
    c.env.DB.prepare('DELETE FROM aggregator_sessions WHERE user_id=?').bind(accountId),
    c.env.DB.prepare("UPDATE app_records SET value_json=json_set(value_json,'$.loginEmail',?),updated_at=CURRENT_TIMESTAMP WHERE collection='aggregators' AND id=?").bind(email,aggregator.id)
  ]);
  await writeAudit(c.env.DB, user, existing ? 'credentials.reset' : 'credentials.created', 'aggregator', aggregator.id, { email });
  return c.json({ aggregator_id: aggregator.id, email, status: existing ? 'credentials_reset' : 'credentials_created' }, existing ? 200 : 201);
});

app.get('/aggregator/dashboard', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'aggregator' || !user.aggregator_id) return c.json({ error: 'unauthorized' }, 401);
  const aggregator = await c.env.DB.prepare("SELECT id,value_json FROM app_records WHERE collection='aggregators' AND id=?").bind(user.aggregator_id).first<any>();
  if (!aggregator) return c.json({ error: 'aggregator_not_found' }, 404);
  const rows = await c.env.DB.prepare("SELECT id,value_json,created_at FROM app_records WHERE collection='deliveries' AND json_extract(value_json,'$.aggregatorId')=? ORDER BY created_at DESC LIMIT 500").bind(user.aggregator_id).all<any>();
  const paymentRows = await c.env.DB.prepare("SELECT id,value_json FROM app_records WHERE collection='payments' ORDER BY created_at DESC LIMIT 1000").all<any>();
  const payments = paymentRows.results.map((row: any) => ({ id: row.id, ...JSON.parse(row.value_json) }));
  const deliveries = rows.results.map((row: any) => {
    const value = JSON.parse(row.value_json);
    const payment = payments.find((item: any) => item.deliveryId === row.id);
    return stripAggregatorPrivateFields({ id: row.id, ...value, payment: payment ? { status: payment.status, grossAmount: payment.grossAmount, farmerShare: payment.farmerShare, faaasCommission: payment.faaasCommission, paidAt: payment.paidAt } : null });
  });
  return c.json({ aggregator: { id: aggregator.id, ...JSON.parse(aggregator.value_json) }, summary: { deliveries: deliveries.length, received_kg: deliveries.filter((item: any) => ['Received','Confirmed'].includes(item.status)).reduce((sum: number,item: any) => sum + Number(item.quantityKg || 0),0), payment_pending: deliveries.filter((item: any) => item.payment?.status !== 'Paid').length }, deliveries });
});

app.post('/aggregator/deliveries/:delivery_id/decision', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'aggregator' || !user.aggregator_id) return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  if (!['Confirmed','Issue flagged'].includes(body?.status)) return c.json({ error: 'invalid_status' }, 400);
  const row = await c.env.DB.prepare("SELECT id,value_json FROM app_records WHERE collection='deliveries' AND id=?").bind(c.req.param('delivery_id')).first<any>();
  if (!row) return c.json({ error: 'not_found' }, 404);
  const value = JSON.parse(row.value_json);
  if (value.aggregatorId !== user.aggregator_id) return c.json({ error: 'delivery_out_of_scope' }, 403);
  if (value.status !== 'Received' && value.status !== 'Confirmed' && value.status !== 'Issue flagged') return c.json({ error: 'delivery_not_reviewable' }, 409);
  const detail = typeof body.detail === 'string' ? body.detail.trim().slice(0,500) : '';
  const updated = { ...value, status: body.status, aggregatorDecision: body.status, aggregatorDecisionAt: new Date().toISOString(), aggregatorNote: detail };
  await c.env.DB.prepare("UPDATE app_records SET value_json=?,updated_at=CURRENT_TIMESTAMP WHERE collection='deliveries' AND id=?").bind(JSON.stringify(updated),row.id).run();
  return c.json({ id: row.id, status: body.status });
});

app.get('/agent/dashboard', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  const agent = await c.env.DB.prepare('SELECT id,name,unique_agent_id,phone,community,lga,state FROM agents WHERE id=?').bind(user.agent_id).first<any>();
  if (!agent) return c.json({ error: 'agent_not_found' }, 404);
  const [farmers, plots, tasks, correctionTasks, applications] = await Promise.all([
    c.env.DB.prepare(`SELECT f.id,f.name,f.phone,f.community,f.lga,f.state,f.profile_json,COUNT(p.id) AS plot_count
      FROM farmers f LEFT JOIN plots p ON p.farmer_id=f.id AND p.agent_id=?
      WHERE f.agent_id=? GROUP BY f.id ORDER BY f.name LIMIT 500`).bind(user.agent_id,user.agent_id).all<any>(),
    c.env.DB.prepare(`SELECT p.id,p.farmer_id,f.name AS farmer_name,p.declared_crop,p.claimed_area_ha,p.community,p.profile_json,
      (SELECT j.id FROM analysis_jobs j WHERE j.plot_id=p.id ORDER BY j.created_at DESC LIMIT 1) AS latest_job_id,
      (SELECT j.status FROM analysis_jobs j WHERE j.plot_id=p.id ORDER BY j.created_at DESC LIMIT 1) AS latest_job_status,
      (SELECT r.state FROM plot_reviews r JOIN analysis_jobs j ON j.id=r.job_id WHERE j.plot_id=p.id ORDER BY j.created_at DESC LIMIT 1) AS latest_review_state,
      (SELECT e.flags_json FROM plot_evidence e JOIN analysis_jobs j ON j.id=e.job_id WHERE j.plot_id=p.id ORDER BY e.created_at DESC LIMIT 1) AS latest_flags_json
      FROM plots p JOIN farmers f ON f.id=p.farmer_id WHERE p.agent_id=? ORDER BY p.updated_at DESC LIMIT 500`).bind(user.agent_id).all<any>(),
    c.env.DB.prepare(`SELECT id,value_json FROM app_records WHERE collection='tasks'
      AND (json_extract(value_json,'$.agentId')=? OR json_extract(value_json,'$.agentName')=? OR json_extract(value_json,'$.assignedAgent')=?)
      ORDER BY created_at DESC LIMIT 100`).bind(agent.unique_agent_id,agent.name,agent.name).all<any>(),
    c.env.DB.prepare(`SELECT t.id,t.job_id,t.plot_id,t.farmer_id,t.title,t.reason,t.status,t.created_at,t.updated_at,f.name AS farmer_name,p.declared_crop,p.community,
      (SELECT COUNT(*) FROM correction_pins cp WHERE cp.review_id=t.review_id AND cp.required=1 AND cp.status IN ('waiting','sent_back','checking')) AS open_pins
      FROM agent_correction_tasks t JOIN farmers f ON f.id=t.farmer_id JOIN plots p ON p.id=t.plot_id WHERE t.agent_id=? AND t.status IN ('open','in_progress') ORDER BY t.updated_at DESC LIMIT 200`).bind(user.agent_id).all<any>(),
    c.env.DB.prepare(`SELECT id,status,profile_json,postcode,postcode_result_json,created_at FROM farmer_applications WHERE agent_id=? ORDER BY created_at DESC LIMIT 200`).bind(user.agent_id).all<any>()
  ]);
  const farmerRecords = farmers.results.map((row: any) => ({ id: row.id, name: row.name, phone: maskPhone(row.phone), community: row.community, lga: row.lga, state: row.state, plot_count: Number(row.plot_count) }));
  const plotRecords = plots.results.map((row: any) => ({ id: row.id, farmer_id: row.farmer_id, farmer_name: row.farmer_name, crop: row.declared_crop, claimed_area_ha: row.claimed_area_ha, community: row.community, profile: row.profile_json ? JSON.parse(row.profile_json) : {}, latest_job_id: row.latest_job_id, latest_job_status: row.latest_job_status, latest_review_state: row.latest_review_state, review_flags: row.latest_flags_json ? JSON.parse(row.latest_flags_json) : [] }));
  const taskRecords = tasks.results.map((row: any) => ({ id: row.id, ...JSON.parse(row.value_json) }));
  const farmerApplications = applications.results.map((row: any) => ({ id: row.id, status: row.status, profile: JSON.parse(row.profile_json), postcode: row.postcode, postcode_result: row.postcode_result_json ? JSON.parse(row.postcode_result_json) : null, created_at: row.created_at }));
  return c.json({ agent, summary: { farmers: farmerRecords.length, plots: plotRecords.length, tasks: taskRecords.length + correctionTasks.results.length, applications: farmerApplications.filter((row: any) => row.status === 'pending').length, claimed_area_ha: plotRecords.reduce((sum: number, plot: any) => sum + Number(plot.claimed_area_ha || 0), 0) }, farmers: farmerRecords, plots: plotRecords, tasks: taskRecords, correction_tasks: correctionTasks.results, farmer_applications: farmerApplications });
});

app.post('/v1/farmer-applications', async c => {
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const raw = body?.profile ?? {};
  const clean = (value: unknown, max = 180) => typeof value === 'string' ? value.trim().slice(0,max) : '';
  const profile = {
    name: clean(raw.name,120), phone: clean(raw.phone,32), state: clean(raw.state,80), lga: clean(raw.lga,100),
    ward: clean(raw.ward,120), clan: clean(raw.clan,120), autonomousCommunity: clean(raw.autonomousCommunity,120), village: clean(raw.village,120),
    crop: clean(raw.crop,80), otherCrop: clean(raw.otherCrop,80), claimedAreaHa: Number(raw.claimedAreaHa), landAccess: clean(raw.landAccess,80),
    languages: Array.isArray(raw.languages) ? [...new Set(raw.languages.filter((value:unknown)=>['English','Hausa','Igbo','Yoruba','Nigerian Pidgin','Fulfulde','Kanuri','Tiv','Ijaw','Ibibio','Other'].includes(String(value))))].slice(0,11) : [], consent: raw.consent === true
  };
  const agentCode = clean(body?.agent_code,40).toUpperCase();
  const postcode = clean(body?.postcode,32).replace(/\s+/g,' ').toUpperCase();
  const postcodeResult = body?.postcode_result && typeof body.postcode_result === 'object' ? JSON.stringify(body.postcode_result).slice(0,12000) : null;
  if (!profile.name || !/^\+?[0-9 ()-]{7,24}$/.test(profile.phone) || !profile.state || profile.state.length>80 || !profile.lga || !profile.village || !['Rice','Cassava','Other'].includes(profile.crop) || (profile.crop === 'Other' && !profile.otherCrop) || !Number.isFinite(profile.claimedAreaHa) || profile.claimedAreaHa <= 0 || profile.claimedAreaHa > 10000 || !profile.landAccess || !profile.languages.length || !profile.consent) return c.json({ error: 'invalid_farmer_application' },400);
  const agent = agentCode ? await c.env.DB.prepare('SELECT id FROM agents WHERE upper(unique_agent_id)=?').bind(agentCode).first<any>() : null;
  if (agentCode && !agent) return c.json({ error: 'agent_not_found', message: 'That Agent ID was not found. Check it with your agent or leave it blank for HQ assignment.' },422);
  const ip = c.req.header('cf-connecting-ip') ?? 'unknown';
  const limiterKey = await sha256(`farmer-application|${ip}`);
  const count = await c.env.DB.prepare(`INSERT INTO agent_application_rate_limits(key,count,window_started_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN datetime(window_started_at,'+1 hour')<=datetime('now') THEN 1 ELSE count+1 END,window_started_at=CASE WHEN datetime(window_started_at,'+1 hour')<=datetime('now') THEN excluded.window_started_at ELSE window_started_at END RETURNING count`).bind(limiterKey,new Date().toISOString()).first<any>();
  if (Number(count?.count ?? 0)>10) return c.json({ error: 'too_many_applications' },429);
  const duplicate = await c.env.DB.prepare(`SELECT id,agent_id FROM farmer_applications WHERE status='pending' AND json_extract(profile_json,'$.phone')=? LIMIT 1`).bind(profile.phone).first<any>();
  if (duplicate) return c.json({ application_id: duplicate.id,status:duplicate.agent_id?'pending_agent_review':'pending_hq_assignment',agent_id:duplicate.agent_id??null },202);
  const applicationId=id(), now=new Date().toISOString();
  await c.env.DB.prepare('INSERT INTO farmer_applications(id,status,agent_id,profile_json,postcode,postcode_result_json,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)').bind(applicationId,'pending',agent?.id ?? null,JSON.stringify(profile),postcode || null,postcodeResult,now,now).run();
  return c.json({ application_id: applicationId,status:agent?'pending_agent_review':'pending_hq_assignment',agent_id:agent?.id ?? null },202);
});

app.get('/v1/farmer-applications', async c => {
  const user=await sessionUser(c);
  if(!user||user.role!=='hq') return c.json({error:'unauthorized'},401);
  const status=c.req.query('status')||'pending';
  if(!['pending','verified','rejected','all'].includes(status)) return c.json({error:'invalid_status'},400);
  const rows=status==='all'
    ? await c.env.DB.prepare(`SELECT a.id,a.status,a.profile_json,a.postcode,a.postcode_result_json,a.created_at,g.name AS agent_name,g.unique_agent_id AS agent_code,f.id AS farmer_id FROM farmer_applications a LEFT JOIN agents g ON g.id=a.agent_id LEFT JOIN farmers f ON f.app_ref=a.id ORDER BY a.created_at DESC LIMIT 500`).all<any>()
    : await c.env.DB.prepare(`SELECT a.id,a.status,a.profile_json,a.postcode,a.postcode_result_json,a.created_at,g.name AS agent_name,g.unique_agent_id AS agent_code,f.id AS farmer_id FROM farmer_applications a LEFT JOIN agents g ON g.id=a.agent_id LEFT JOIN farmers f ON f.app_ref=a.id WHERE a.status=? ORDER BY a.created_at DESC LIMIT 500`).bind(status).all<any>();
  return c.json({applications:rows.results.map((row:any)=>({...row,farmer_id:row.farmer_id??null,profile:JSON.parse(row.profile_json),postcode_result:row.postcode_result_json?JSON.parse(row.postcode_result_json):null}))});
});

app.post('/v1/farmer-applications/:application_id/review', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  if (!['approve','reject'].includes(body?.decision)) return c.json({ error: 'invalid_decision' }, 400);
  if (body.decision === 'approve' && !['contact_reviewed','consent_confirmed','location_recorded'].every(key => body.checks?.[key] === true)) return c.json({ error: 'review_checklist_incomplete', message: 'Confirm contact details, submitted consent, and the recorded farm location before approval.' }, 422);
  const application = await c.env.DB.prepare('SELECT id,status,agent_id,profile_json FROM farmer_applications WHERE id=?').bind(c.req.param('application_id')).first<any>();
  if (!application) return c.json({ error: 'not_found' }, 404);
  if (application.status !== 'pending') return c.json({ error: 'application_already_reviewed' }, 409);
  const now = new Date().toISOString();
  if (body.decision === 'reject') {
    await c.env.DB.prepare("UPDATE farmer_applications SET status='rejected',reviewed_by=?,reviewed_at=?,updated_at=? WHERE id=? AND status='pending'").bind(user.id, now, now, application.id).run();
    await writeAudit(c.env.DB, user, 'application.rejected', 'farmer_application', application.id);
    return c.json({ application_id: application.id, status: 'rejected' });
  }
  let agentId = typeof body.agent_id === 'string' && body.agent_id ? body.agent_id : application.agent_id;
  if (agentId) {
    const agent = await c.env.DB.prepare('SELECT id,unique_agent_id,name FROM agents WHERE id=? OR unique_agent_id=? LIMIT 1').bind(agentId, agentId).first<any>();
    if (!agent) return c.json({ error: 'agent_not_found' }, 422);
    agentId = agent.id;
  }
  const profile = JSON.parse(application.profile_json);
  if (!agentId && body.agent_id) return c.json({ error: 'agent_not_found' }, 422);
  const agent = agentId ? await c.env.DB.prepare('SELECT unique_agent_id,name FROM agents WHERE id=?').bind(agentId).first<any>() : null;
  const farmerId = id();
  const farmerProfile = { ...profile, ...(agent ? { agentId: agent.unique_agent_id, agentName: agent.name } : {}), status: 'Active', applicationId: application.id };
  await c.env.DB.batch([
    c.env.DB.prepare('INSERT INTO farmers(id,agent_id,name,phone,community,lga,state,profile_json,app_ref,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(farmerId, agentId, profile.name, profile.phone, profile.village, profile.lga, profile.state, JSON.stringify(farmerProfile), application.id, now),
    c.env.DB.prepare("UPDATE farmer_applications SET status='verified',agent_id=?,reviewed_by=?,reviewed_at=?,updated_at=? WHERE id=? AND status='pending'").bind(agentId, user.id, now, now, application.id)
  ]);
  await writeAudit(c.env.DB, user, 'application.approved', 'farmer_application', application.id, { farmer_id: farmerId, agent_id: agentId, checks: body.checks });
  return c.json({ application_id: application.id, farmer_id: farmerId, status: 'verified', agent_id: agentId });
});

app.get('/v1/postcodes/lookup', async c => {
  const code=(c.req.query('code') ?? '').trim();
  if (!code || code.length>32) return c.json({ error:'invalid_postcode' },400);
  if (!c.env.NIPOST_POSTCODE_LOOKUP_URL || !c.env.NIPOST_API_KEY) return c.json({ error:'postcode_lookup_not_configured',message:'NIPOST developer API access and lookup endpoint are not configured yet. You can still submit the postcode for agent verification.' },503);
  try {
    const target=new URL(c.env.NIPOST_POSTCODE_LOOKUP_URL); target.searchParams.set('code',code);
    const upstream=await fetch(target,{headers:{authorization:`Bearer ${c.env.NIPOST_API_KEY}`,accept:'application/json'},signal:AbortSignal.timeout(8000)});
    const payload=await upstream.json().catch(()=>null);
    if (!upstream.ok) return c.json({error:'postcode_lookup_failed',message:'NIPOST postcode lookup did not accept this request.'},502);
    return c.json({ok:true,source:'NIPOST',postcode:code,result:payload});
  } catch { return c.json({error:'postcode_lookup_unavailable',message:'NIPOST postcode lookup is temporarily unavailable.'},502); }
});

app.post('/v1/waitlist', async c => {
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const clean = (value: unknown, max = 120) => typeof value === 'string' ? value.trim().slice(0, max) : '';
  const profile = {
    name: clean(body?.name), phone: clean(body?.phone, 32), state: clean(body?.state, 80), lga: clean(body?.lga, 100),
    clan: clean(body?.clan, 120), community: clean(body?.community, 120), ward: clean(body?.ward, 120), village: clean(body?.village, 120),
    source: 'landing', status: 'waitlisted'
  };
  if (!profile.name || !/^\+?[0-9 ()-]{7,24}$/.test(profile.phone) || !profile.state || !profile.lga) return c.json({ error: 'invalid_waitlist_entry', message: 'Enter your name, a valid phone number, state, and LGA.' }, 400);
  const ip = c.req.header('cf-connecting-ip') ?? 'unknown';
  const limiterKey = await sha256(`landing-waitlist|${ip}`);
  const count = await c.env.DB.prepare(`INSERT INTO agent_application_rate_limits(key,count,window_started_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN datetime(window_started_at,'+1 hour')<=datetime('now') THEN 1 ELSE count+1 END,window_started_at=CASE WHEN datetime(window_started_at,'+1 hour')<=datetime('now') THEN excluded.window_started_at ELSE window_started_at END RETURNING count`).bind(limiterKey,new Date().toISOString()).first<any>();
  if (Number(count?.count ?? 0) > 5) return c.json({ error: 'too_many_requests', message: 'Please try again later.' }, 429);
  const existing = await c.env.DB.prepare("SELECT id FROM app_records WHERE collection='waitlist' AND json_extract(value_json,'$.phone')=? AND json_extract(value_json,'$.state')=? AND json_extract(value_json,'$.lga')=? ORDER BY created_at DESC LIMIT 1").bind(profile.phone,profile.state,profile.lga).first<any>();
  if (existing) return c.json({ reference: existing.id, status: 'already_waitlisted' }, 200);
  const reference = id();
  await c.env.DB.prepare("INSERT INTO app_records(collection,id,value_json) VALUES('waitlist',?,?)").bind(reference,JSON.stringify(profile)).run();
  return c.json({ reference, status: 'waitlisted' }, 201);
});

app.post('/v1/agent-applications', async c => {
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const input = body?.profile ?? {}, pin = typeof body?.pin === 'string' ? body.pin : '';
  const text = (value: unknown, max = 180) => typeof value === 'string' ? value.trim().slice(0, max) : '';
  const profile = {
    name: text(input.name, 120), phone: text(input.phone, 32), state: text(input.state, 80), lga: text(input.lga, 80),
    ward: text(input.ward, 120), clan: text(input.clan, 120), autonomousCommunity: text(input.autonomousCommunity, 120), village: text(input.village, 120),
    community: text(input.village || input.community, 120), livesHere: text(input.livesHere, 8), hasPhone: text(input.hasPhone, 8), canWalk: text(input.canWalk, 8),
    languages: Array.isArray(input.languages) ? [...new Set(input.languages.filter((value: unknown) => ['Igbo','English','Pidgin'].includes(String(value))))] : [],
    idType: text(input.idType, 80), idNumber: text(input.idNumber, 120), guarantorName: text(input.guarantorName, 120), guarantorPhone: text(input.guarantorPhone, 32),
    agreementMethod: text(input.agreementMethod, 24), joinedAt: new Date().toISOString()
  };
  if (!profile.name || !/^\+?[0-9 ()-]{7,24}$/.test(profile.phone) || !nigerianStates.has(profile.state) || !profile.lga || !profile.village || !profile.idType || !profile.idNumber ||
      !['Yes','No'].includes(profile.livesHere) || !['Yes','No'].includes(profile.hasPhone) || !['Yes','No'].includes(profile.canWalk) || !profile.languages.length ||
      !profile.guarantorName || !profile.guarantorPhone || !['Written','Thumbprint','Verbal'].includes(profile.agreementMethod) || body?.agreement_accepted !== true || !/^\d{4}$/.test(pin)) return c.json({ error: 'invalid_agent_application' }, 400);
  if (!c.env.API_SERVICE_TOKEN) return c.json({ error: 'application_service_not_configured' }, 503);
  const ip = c.req.header('cf-connecting-ip') ?? 'unknown';
  const rateKey = await sha256(`${c.env.API_SERVICE_TOKEN}|agent-application|${ip}`);
  const now = new Date().toISOString();
  const rate = await c.env.DB.prepare(`INSERT INTO agent_application_rate_limits(key,count,window_started_at) VALUES(?,1,?)
    ON CONFLICT(key) DO UPDATE SET count=CASE WHEN datetime(agent_application_rate_limits.window_started_at,'+1 hour')<=datetime('now') THEN 1 ELSE agent_application_rate_limits.count+1 END,
    window_started_at=CASE WHEN datetime(agent_application_rate_limits.window_started_at,'+1 hour')<=datetime('now') THEN excluded.window_started_at ELSE agent_application_rate_limits.window_started_at END
    RETURNING count`).bind(rateKey,now).first<any>();
  if (Number(rate?.count ?? 0) > 5) return c.json({ error: 'too_many_applications' }, 429);
  const duplicate = await c.env.DB.prepare(`SELECT id FROM agent_applications WHERE status='pending' AND json_extract(profile_json,'$.phone')=? LIMIT 1`).bind(profile.phone).first<any>();
  if (duplicate) return c.json({ application_id: duplicate.id, status: 'pending_review' }, 202);
  const pinSalt = toB64Url(crypto.getRandomValues(new Uint8Array(16)));
  const hmacKey = await crypto.subtle.importKey('raw',new TextEncoder().encode(c.env.API_SERVICE_TOKEN),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const pinHash = toB64Url(new Uint8Array(await crypto.subtle.sign('HMAC',hmacKey,new TextEncoder().encode(`${pinSalt}:${pin}`))));
  const applicationId = id();
  await c.env.DB.prepare('INSERT INTO agent_applications(id,status,profile_json,pin_salt,pin_hash,created_at,updated_at) VALUES(?,?,?,?,?,?,?)').bind(applicationId,'pending',JSON.stringify(profile),pinSalt,pinHash,now,now).run();
  return c.json({ application_id: applicationId, status: 'pending_review' }, 202);
});

app.get('/v1/agent-applications', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  const status = c.req.query('status') || 'pending';
  if (!['pending','approved','rejected','all'].includes(status)) return c.json({ error: 'invalid_status' }, 400);
  const rows = status === 'all'
    ? await c.env.DB.prepare('SELECT id,status,profile_json,agent_id,reviewed_at,created_at FROM agent_applications ORDER BY created_at DESC LIMIT 200').all<any>()
    : await c.env.DB.prepare('SELECT id,status,profile_json,agent_id,reviewed_at,created_at FROM agent_applications WHERE status=? ORDER BY created_at DESC LIMIT 200').bind(status).all<any>();
  return c.json({ applications: rows.results.map((row: any) => ({ ...row, profile: JSON.parse(row.profile_json), profile_json: undefined })) });
});

app.post('/v1/agent-applications/:application_id/review', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  if (!['approve','reject'].includes(body?.decision)) return c.json({ error: 'invalid_decision' }, 400);
  if (body.decision === 'approve' && !['contact_reviewed','coverage_reviewed','agreement_confirmed'].every(key => body.checks?.[key] === true)) return c.json({ error: 'review_checklist_incomplete', message: 'Confirm contact details, proposed work area and languages, and the applicant agreement before approval.' }, 422);
  const application = await c.env.DB.prepare('SELECT id,status,profile_json FROM agent_applications WHERE id=?').bind(c.req.param('application_id')).first<any>();
  if (!application) return c.json({ error: 'not_found' }, 404);
  if (application.status !== 'pending') return c.json({ error: 'application_already_reviewed' }, 409);
  const now = new Date().toISOString();
  if (body.decision === 'reject') {
    await c.env.DB.prepare("UPDATE agent_applications SET status='rejected',reviewed_by=?,reviewed_at=?,updated_at=? WHERE id=? AND status='pending'").bind(user.id,now,now,application.id).run();
    await writeAudit(c.env.DB, user, 'application.rejected', 'agent_application', application.id);
    return c.json({ application_id: application.id, status: 'rejected' });
  }
  const profile = JSON.parse(application.profile_json);
  const used = await c.env.DB.prepare('SELECT unique_agent_id FROM agents WHERE unique_agent_id IS NOT NULL').all<any>();
  const codes = new Set(used.results.map((row: any) => String(row.unique_agent_id).toUpperCase()));
  let agentCode = '';
  const lgaPrefix = String(profile.lga || profile.state || 'NG').replace(/[^a-z0-9]/gi, '').slice(0,2).toUpperCase() || 'NG';
  for (let number = 1; number < 1000; number++) { const candidate = `FA-AG-${lgaPrefix}-${String(number).padStart(3,'0')}`; if (!codes.has(candidate)) { agentCode = candidate; break; } }
  if (!agentCode) return c.json({ error: 'agent_id_capacity_reached' }, 409);
  const agentId = id(), agentProfile = { ...profile, agentId, status: 'New Agent', applicationId: application.id };
  const community = profile.village || profile.community;
  const workArea = [profile.village,profile.autonomousCommunity,profile.ward,profile.lga,profile.state].filter(Boolean).join(', ');
  const taskBase = { assignedAgent: profile.name, agentName: profile.name, agentId: agentCode, ward: profile.ward, clan: profile.clan, village: profile.village, autonomousCommunity: profile.autonomousCommunity, state: profile.state, lga: profile.lga, community, forAgent: profile.name, isAuto: true, done: false, group: 'Today' };
  const tasks = [
    { title: `Introduce FAaaS to local community contacts in ${profile.village}`, detail: `Introduce FAaaS to trusted community leaders and farmer groups around ${workArea}.`, time: 'Tomorrow' },
    { title: `Verify and onboard farmers around ${profile.village}`, detail: `Meet local farmers, explain FAaaS and complete farmer onboarding in ${profile.languages.join(', ')}.`, time: 'This week' },
    { title: `Confirm farmer contacts around ${profile.village}`, detail: `Confirm farmer names, phone numbers and preferred languages in ${workArea}.`, time: 'This week' },
    profile.canWalk === 'No'
      ? { title: `Phone-first introductions in ${profile.village}`, detail: `Call local farmers in ${profile.languages.join(', ')} and introduce FAaaS.`, time: 'This week' }
      : { title: `Field visit around ${profile.village}`, detail: `Meet local farmers around ${workArea}, walk one farm boundary with consent, and record the farmer's land access details.`, time: 'This week' }  ].map(task => ({ ...taskBase, ...task }));
  const statements = [c.env.DB.prepare('INSERT INTO agents(id,name,phone,community,lga,state,unique_agent_id,profile_json,app_ref,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(agentId,profile.name,profile.phone,community,profile.lga,profile.state,agentCode,JSON.stringify(agentProfile),application.id,now)];
  for (const task of tasks) statements.push(c.env.DB.prepare('INSERT INTO app_records(collection,id,value_json,idempotency_key,created_at,updated_at) VALUES(?,?,?,?,?,?)').bind('tasks',id(),JSON.stringify(task),`agent-onboard-${application.id}-${tasks.indexOf(task)+1}`,now,now));
  statements.push(c.env.DB.prepare("UPDATE agent_applications SET status='approved',agent_id=?,reviewed_by=?,reviewed_at=?,updated_at=? WHERE id=? AND status='pending'").bind(agentId,user.id,now,now,application.id));
  await c.env.DB.batch(statements);
  await writeAudit(c.env.DB, user, 'application.approved', 'agent_application', application.id, { agent_id: agentId, agent_code: agentCode, starter_tasks: tasks.length, checks: body.checks });
  return c.json({ application_id: application.id, status: 'approved', agent_id: agentId, agent_code: agentCode, starter_tasks: tasks });
});

app.post('/v1/agents/:agent_ref/credentials', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 14 || password.length > 1024) return c.json({ error: 'invalid_credentials', message: 'Enter a valid email and a password with at least 14 characters.' }, 400);
  const agent = await c.env.DB.prepare('SELECT id FROM agents WHERE id=? OR unique_agent_id=? LIMIT 1').bind(c.req.param('agent_ref'), c.req.param('agent_ref')).first<any>();
  if (!agent) return c.json({ error: 'agent_not_found' }, 404);
  const hqAccount = await c.env.DB.prepare('SELECT id FROM app_users WHERE email=?').bind(email).first<any>();
  if (hqAccount) return c.json({ error: 'email_in_use', message: 'That email is already assigned to an HQ account.' }, 409);
  const existing = await c.env.DB.prepare('SELECT id,agent_id FROM agent_auth_users WHERE email=?').bind(email).first<any>();
  if (existing && existing.agent_id !== agent.id) return c.json({ error: 'email_in_use', message: 'That email is already assigned to a different agent.' }, 409);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const hash = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256));
  const saltText = toB64Url(salt), hashText = toB64Url(hash), accountId = existing?.id ?? id();
  await c.env.DB.batch([
    c.env.DB.prepare(`INSERT INTO agent_auth_users(id,email,agent_id,password_salt,password_hash,active) VALUES(?,?,?,?,?,1)
      ON CONFLICT(email) DO UPDATE SET password_salt=excluded.password_salt,password_hash=excluded.password_hash,active=1,updated_at=CURRENT_TIMESTAMP`).bind(accountId, email, agent.id, saltText, hashText),
    c.env.DB.prepare('DELETE FROM agent_sessions WHERE user_id=?').bind(accountId)
  ]);
  await writeAudit(c.env.DB, user, existing ? 'credentials.reset' : 'credentials.created', 'agent', agent.id, { email });
  return c.json({ agent_id: agent.id, email, status: existing ? 'credentials_reset' : 'credentials_created' }, existing ? 200 : 201);
});

app.get('/v1/lots', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  const rows = await c.env.DB.prepare(`SELECT l.id,l.farmer_id,l.plot_id,l.crop,l.season,l.quantity_kg,l.status,l.evidence_job_id,l.created_at,l.updated_at,
    f.name AS farmer_name,p.community,p.claimed_area_ha,j.status AS evidence_status,g.name AS agent_name
    FROM lots l JOIN farmers f ON f.id=l.farmer_id JOIN plots p ON p.id=l.plot_id LEFT JOIN analysis_jobs j ON j.id=l.evidence_job_id LEFT JOIN agents g ON g.id=p.agent_id
    ORDER BY l.updated_at DESC LIMIT 500`).all<any>();
  return c.json({ lots: rows.results });
});

app.post('/v1/lots', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const farmerId = typeof body?.farmer_id === 'string' ? body.farmer_id : '';
  const plotId = typeof body?.plot_id === 'string' ? body.plot_id : '';
  const crop = typeof body?.crop === 'string' ? body.crop.trim().slice(0,80) : '';
  const season = typeof body?.season === 'string' ? body.season.trim().slice(0,80) : '';
  const quantity = body?.quantity_kg === '' || body?.quantity_kg == null ? null : Number(body.quantity_kg);
  if (!farmerId || !plotId || !crop || !season || (quantity !== null && (!Number.isFinite(quantity) || quantity <= 0))) return c.json({ error: 'invalid_lot' }, 400);
  const plot = await c.env.DB.prepare('SELECT farmer_id,declared_crop FROM plots WHERE id=?').bind(plotId).first<any>();
  if (!plot || plot.farmer_id !== farmerId) return c.json({ error: 'plot_farmer_mismatch' }, 422);
  const recordId = id();
  await c.env.DB.prepare("INSERT INTO lots(id,farmer_id,plot_id,crop,season,quantity_kg,status,evidence_job_id) VALUES(?,?,?,?,?,?,'planned',(SELECT id FROM analysis_jobs WHERE plot_id=? AND status='completed' ORDER BY completed_at DESC LIMIT 1))").bind(recordId, farmerId, plotId, crop, season, quantity, plotId).run();
  await writeAudit(c.env.DB, user, 'lot.created', 'lot', recordId, { plot_id: plotId, crop, season });
  return c.json({ id: recordId, status: 'planned' }, 201);
});

app.patch('/v1/lots/:lot_id', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  if (!['planned','harvest_ready','collected','delivered','paid','cancelled'].includes(body?.status)) return c.json({ error: 'invalid_status' }, 400);
  const lot = await c.env.DB.prepare('SELECT id,status FROM lots WHERE id=?').bind(c.req.param('lot_id')).first<any>();
  if (!lot) return c.json({ error: 'not_found' }, 404);
  const transitions: Record<string, string[]> = { planned: ['harvest_ready','cancelled'], harvest_ready: ['collected','cancelled'], collected: ['delivered','cancelled'], delivered: ['paid'], paid: [], cancelled: [] };
  if (body.status !== lot.status && !transitions[lot.status]?.includes(body.status)) return c.json({ error: 'invalid_transition', message: `Lot cannot move from ${lot.status} to ${body.status}.` }, 409);
  const quantity = body.quantity_kg == null || body.quantity_kg === '' ? null : Number(body.quantity_kg);
  if (quantity !== null && (!Number.isFinite(quantity) || quantity <= 0)) return c.json({ error: 'invalid_quantity' }, 400);
  await c.env.DB.prepare('UPDATE lots SET status=?,quantity_kg=COALESCE(?,quantity_kg),updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(body.status, quantity, lot.id).run();
  await writeAudit(c.env.DB, user, 'lot.status_changed', 'lot', lot.id, { from: lot.status, to: body.status, quantity_kg: quantity });
  return c.json({ id: lot.id, status: body.status });
});

app.post('/actions', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const { action, args } = body ?? {};
  const collection = typeof args?.collection === 'string' ? args.collection : '';
  if (!allowedCollections.has(collection)) return c.json({ error: 'invalid_collection' }, 400);
  if (action === 'records.list') {
    if (collection === 'agents' || collection === 'farmers') {
      const table = collection;
      const rows = await c.env.DB.prepare(`SELECT id,profile_json FROM ${table} ORDER BY created_at,id LIMIT 500`).all<any>();
      return c.json({ data: { records: rows.results.map((r: any) => ({ id: r.id, value: JSON.parse(r.profile_json) })) } });
    }
    if (collection === 'farmlands') {
      const rows = await c.env.DB.prepare('SELECT id,profile_json FROM plots ORDER BY created_at,id LIMIT 500').all<any>();
      return c.json({ data: { records: rows.results.map((r: any) => ({ id: r.id, value: JSON.parse(r.profile_json) })) } });
    }
    const rows = await c.env.DB.prepare('SELECT id,value_json FROM app_records WHERE collection=? ORDER BY created_at,id LIMIT 500').bind(collection).all<any>();
    return c.json({ data: { records: rows.results.map((r: any) => ({ id: r.id, value: JSON.parse(r.value_json) })) } });
  }
  if (action === 'records.create') {
    if (!args?.value || typeof args.value !== 'object' || Array.isArray(args.value)) return c.json({ error: 'invalid_record' }, 400);
    const valueJson = JSON.stringify(args.value), key = typeof args.idempotency_key === 'string' ? args.idempotency_key.slice(0, 200) : null;
    if (['agents','farmers','farmlands'].includes(collection)) {
      const table = collection === 'farmlands' ? 'plots' : collection;
      if (key) {
        const prior = await c.env.DB.prepare(`SELECT id,profile_json FROM ${table} WHERE app_ref=?`).bind(key).first<any>();
        if (prior) return prior.profile_json === valueJson ? c.json({ data: { id: prior.id } }) : c.json({ error: 'idempotency_key_reused_with_different_request' }, 409);
      }
      const recordId = id();
      if (!(await syncCoreRecord(c.env.DB, collection, recordId, args.value, key))) return c.json({ error: 'invalid_core_record_or_missing_farmer' }, 422);
      await writeAudit(c.env.DB, user, 'record.created', collection, recordId, { fields: Object.keys(args.value) });
      return c.json({ data: { id: recordId } }, 201);
    }
    if (key) {
      const prior = await c.env.DB.prepare('SELECT id,value_json FROM app_records WHERE collection=? AND idempotency_key=?').bind(collection, key).first<any>();
      if (prior) return prior.value_json === valueJson ? c.json({ data: { id: prior.id } }) : c.json({ error: 'idempotency_key_reused_with_different_request' }, 409);
    }
    const recordId = id();
    await c.env.DB.prepare('INSERT INTO app_records(collection,id,value_json,idempotency_key) VALUES(?,?,?,?)').bind(collection, recordId, valueJson, key).run();
    await writeAudit(c.env.DB, user, 'record.created', collection, recordId, { fields: Object.keys(args.value) });
    return c.json({ data: { id: recordId } }, 201);
  }
  if (action === 'records.replace') {
    if (typeof args?.id !== 'string' || !args.value || typeof args.value !== 'object' || Array.isArray(args.value)) return c.json({ error: 'invalid_record' }, 400);
    if (['agents','farmers','farmlands'].includes(collection)) {
      const table = collection === 'farmlands' ? 'plots' : collection;
      const existing = await c.env.DB.prepare(`SELECT id,app_ref FROM ${table} WHERE id=?`).bind(args.id).first<any>();
      if (!existing) return c.json({ error: 'not_found' }, 404);
      if (!(await syncCoreRecord(c.env.DB, collection, args.id, args.value, existing.app_ref))) return c.json({ error: 'invalid_core_record_or_missing_farmer' }, 422);
      await writeAudit(c.env.DB, user, 'record.updated', collection, args.id, { fields: Object.keys(args.value) });
      return c.json({ data: { id: args.id } });
    }
    const result = await c.env.DB.prepare('UPDATE app_records SET value_json=?,updated_at=CURRENT_TIMESTAMP WHERE collection=? AND id=?').bind(JSON.stringify(args.value), collection, args.id).run();
    if (!result.meta.changes) return c.json({ error: 'not_found' }, 404);
    await writeAudit(c.env.DB, user, 'record.updated', collection, args.id, { fields: Object.keys(args.value) });
    return c.json({ data: { id: args.id } });
  }
  return c.json({ error: 'unsupported_action' }, 400);
});

app.post('/v1/uploads/presign', async c => {
  const user = await sessionUser(c);
  if (!user || (user.role !== 'hq' && user.role !== 'agent')) return c.json({ error: 'unauthorized' }, 401);
  const env = c.env;
  if (!env.R2_ACCESS_KEY_ID || !env.R2_SECRET_ACCESS_KEY || !env.R2_ENDPOINT_URL) return c.json({ error: 'r2_presign_not_configured', message: 'Set R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_ENDPOINT_URL Worker secrets.' }, 503);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const farmerId = typeof body?.farmer_id === 'string' ? body.farmer_id : '';
  const filename = typeof body?.filename === 'string' ? body.filename : '';
  const declaredSize = Number(body?.size_bytes);
  if (!farmerId || !/\.tiff?$/i.test(filename) || filename.length > 180 || !Number.isSafeInteger(declaredSize) || declaredSize < 8 || declaredSize > MAX_ANALYSIS_IMAGE_BYTES) return c.json({ error: 'invalid_upload', message: 'Choose a GeoTIFF no larger than 64 MiB.' }, 400);
  const farmer = await env.DB.prepare('SELECT id,agent_id FROM farmers WHERE id=?').bind(farmerId).first<any>();
  if (!farmer) return c.json({ error: 'farmer_not_found' }, 404);
  if (user.role === 'agent' && farmer.agent_id !== user.agent_id) return c.json({ error: 'farmer_out_of_scope' }, 403);
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const key = `uploads/farmers/${farmerId}/${id()}_${safeName}`;
  const endpoint = new URL(env.R2_ENDPOINT_URL);
  if (endpoint.protocol !== 'https:') return c.json({ error: 'invalid_r2_endpoint' }, 503);
  const region = 'auto', service = 's3', now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, ''), date = amzDate.slice(0, 8);
  const encode = (part: string) => encodeURIComponent(part).replace(/[!'()*]/g, ch => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`);
  const canonicalUri = `/${env.R2_BUCKET}/${key.split('/').map(encode).join('/')}`;
  const scope = `${date}/${region}/${service}/aws4_request`;
  const query = { 'X-Amz-Algorithm':'AWS4-HMAC-SHA256','X-Amz-Credential':`${env.R2_ACCESS_KEY_ID}/${scope}`,'X-Amz-Date':amzDate,'X-Amz-Expires':'3600','X-Amz-SignedHeaders':'host' };
  const canonicalQuery = Object.entries(query).sort(([a],[b]) => a.localeCompare(b)).map(([k,v]) => `${encode(k)}=${encode(v)}`).join('&');
  const canonicalRequest = `PUT\n${canonicalUri}\n${canonicalQuery}\nhost:${endpoint.host}\n\nhost\nUNSIGNED-PAYLOAD`;
  const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonicalRequest))), b => b.toString(16).padStart(2,'0')).join('');
  const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${scope}\n${digest}`;
  const hmac = async (keyBytes: Uint8Array, value: string) => {
    const rawKey = new Uint8Array(keyBytes).buffer as ArrayBuffer;
    const message = new TextEncoder().encode(value).buffer as ArrayBuffer;
    const cryptoKey = await crypto.subtle.importKey('raw', rawKey, { name:'HMAC', hash:'SHA-256' }, false, ['sign']);
    return new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, message));
  };
  let signingKey = await hmac(new TextEncoder().encode(`AWS4${env.R2_SECRET_ACCESS_KEY}`), date);
  signingKey = await hmac(signingKey, region); signingKey = await hmac(signingKey, service); signingKey = await hmac(signingKey, 'aws4_request');
  const signature = Array.from(await hmac(signingKey, stringToSign), b => b.toString(16).padStart(2,'0')).join('');
  return c.json({ key, upload_url: `${endpoint.origin}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`, expires_in: 3600 });
});

async function syncCoreRecord(db: D1Database, collection: string, recordId: string, value: any, appRef: string | null = null) {
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  const phone = typeof value.phone === 'string' ? value.phone.trim() : null;
  const community = value.community || value.village || null;
  const lga = value.lga || null;
  const state = value.state || null;
  const profile = JSON.stringify(value);
  if (collection === 'agents' && name) {
    const code = value.agentId || value.unique_agent_id || null;
    await db.prepare(`INSERT INTO agents(id,name,phone,community,lga,state,unique_agent_id,profile_json,app_ref,updated_at) VALUES(?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name,phone=excluded.phone,community=excluded.community,lga=excluded.lga,state=excluded.state,unique_agent_id=excluded.unique_agent_id,profile_json=excluded.profile_json,app_ref=excluded.app_ref,updated_at=CURRENT_TIMESTAMP`).bind(recordId,name,phone,community,lga,state,code,profile,appRef).run();
    return true;
  } else if (collection === 'farmers' && name) {
    const agentRef = value.agentId || value.assignedAgent || value.agentName || null;
    const agent = agentRef ? await db.prepare('SELECT id FROM agents WHERE id=? OR unique_agent_id=? OR name=? LIMIT 1').bind(agentRef,agentRef,agentRef).first<any>() : null;
    await db.prepare(`INSERT INTO farmers(id,agent_id,name,phone,community,lga,state,profile_json,app_ref,updated_at) VALUES(?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET agent_id=excluded.agent_id,name=excluded.name,phone=excluded.phone,community=excluded.community,lga=excluded.lga,state=excluded.state,profile_json=excluded.profile_json,app_ref=excluded.app_ref,updated_at=CURRENT_TIMESTAMP`).bind(recordId,agent?.id ?? null,name,phone,community,lga,state,profile,appRef).run();
    return true;
  } else if (collection === 'farmlands' && typeof value.farmer === 'string' && Array.isArray(value.points) && value.points.length >= 3) {
    const farmer = await db.prepare('SELECT id,agent_id,community,lga,state FROM farmers WHERE id=? OR name=? COLLATE NOCASE LIMIT 1').bind(value.farmerId || '',value.farmer).first<any>();
    const coordinates = value.points.map((point: any) => [Number(point.lng), Number(point.lat)]);
    if (coordinates.every((point: number[]) => point.every(Number.isFinite))) {
      const first = coordinates[0], last = coordinates[coordinates.length - 1];
      if (first[0] !== last[0] || first[1] !== last[1]) coordinates.push(first);
      const geometry = JSON.stringify({ type: 'Polygon', coordinates: [coordinates] });
      const area = Number(value.claimedHa || value.areaHa || 0);
      if (farmer && area > 0) {
        await db.prepare(`INSERT INTO plots(id,farmer_id,agent_id,declared_crop,claimed_area_ha,geometry_json,community,lga,state,profile_json,app_ref,updated_at)
          VALUES(?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
          ON CONFLICT(id) DO UPDATE SET farmer_id=excluded.farmer_id,agent_id=excluded.agent_id,declared_crop=excluded.declared_crop,claimed_area_ha=excluded.claimed_area_ha,geometry_json=excluded.geometry_json,community=excluded.community,lga=excluded.lga,state=excluded.state,profile_json=excluded.profile_json,app_ref=excluded.app_ref,updated_at=CURRENT_TIMESTAMP`).bind(recordId,farmer.id,farmer.agent_id,value.crop || 'unspecified',area,geometry,value.community || farmer.community,value.lga || farmer.lga,value.state || farmer.state,profile,appRef).run();
        return true;
      }
    }
  }
  return false;
}

app.put('/internal/artifacts/*', async c => {
  if (!c.env.GREENSCAPE_API_KEY || c.req.header('authorization') !== `Bearer ${c.env.GREENSCAPE_API_KEY}`) return c.json({ error: 'unauthorized' }, 401);
  const key = decodeURIComponent(c.req.path.slice('/internal/artifacts/'.length));
  if (!key || key.startsWith('/') || key.split('/').some(part => !part || part === '.' || part === '..')) return c.json({ error: 'invalid_artifact_key' }, 400);
  const match = key.match(/^outputs\/([^/]+)\/([^/]+)\/([^/]+)\/.+$/);
  if (!match) return c.json({ error: 'artifact_job_prefix_required' }, 400);
  const job = await c.env.DB.prepare('SELECT id,plot_id,model_version,status FROM analysis_jobs WHERE id=?').bind(match[3]).first<any>();
  if (!job || job.plot_id !== match[2] || job.model_version !== match[1]) return c.json({ error: 'artifact_job_prefix_mismatch' }, 403);
  if (job.status !== 'running') return c.json({ error: 'artifact_job_not_writable' }, 409);
  const stored = await c.env.ASSETS.put(key, c.req.raw.body as any, { httpMetadata: { contentType: c.req.header('content-type') ?? 'application/octet-stream' } });
  return c.json({ ok: true, key, size: stored.size });
});

app.post('/v1/plot-analyses', async c => {
  const token = c.req.header('authorization');
  const user = await sessionUser(c);
  if ((!c.env.API_SERVICE_TOKEN || token !== `Bearer ${c.env.API_SERVICE_TOKEN}`) && (!user || (user.role !== 'hq' && user.role !== 'agent'))) return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const input = body ?? {};
  const { farmer_id, plot_id, agent_id, declared_crop, imagery } = input;
  if (![farmer_id, plot_id, agent_id, declared_crop].every(v => typeof v === 'string' && v.trim()) || !imagery?.tile_id || typeof imagery?.r2_key !== 'string' || !imagery.r2_key) return c.json({ error: 'invalid_request' }, 400);
  const requestedSourceType = imagery.source_type ?? (imagery.source === 'field_upload' ? 'manual_upload' : imagery.source);
  if (!validImagerySources.has(requestedSourceType) || typeof imagery.capture_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(imagery.capture_date) || !Number.isFinite(Date.parse(`${imagery.capture_date}T00:00:00Z`)) || typeof imagery.crs !== 'string' || !imagery.crs.trim() || imagery.crs.length > 80 || !Number.isFinite(imagery.gsd_m) || imagery.gsd_m <= 0 || !Array.isArray(imagery.band_order) || imagery.band_order.join(',') !== '1,2,3') return c.json({ error: 'imagery_metadata_invalid', message: 'Capture date, CRS, GSD, RGB band order, and supported imagery source are required.' }, 400);
  const forceNew = input.force_new === true;
  const forceReason = typeof input.force_reason === 'string' ? input.force_reason.trim().slice(0, 500) : '';
  if (forceNew && (user?.role !== 'hq' || !forceReason)) return c.json({ error: 'force_new_requires_hq_reason' }, 403);
  const preprocessingVersion = c.env.GREENSCAPE_PREPROCESSING_VERSION;
  if (!preprocessingVersion || !c.env.MODEL_VERSION || !c.env.GREENSCAPE_CHECKPOINT_SHA256 || !c.env.GREENSCAPE_API_URL || c.env.GREENSCAPE_API_URL.includes('REQUIRES_')) return c.json({ error: 'analysis_not_configured' }, 503);
  const key = c.req.header('idempotency-key');
  if (forceNew && !key) return c.json({ error: 'force_new_idempotency_key_required' }, 400);
  const [farmer, plot] = await Promise.all([
    c.env.DB.prepare('SELECT id,agent_id FROM farmers WHERE id=?').bind(farmer_id).first<any>(),
    c.env.DB.prepare('SELECT id,farmer_id,agent_id,geometry_json,claimed_area_ha FROM plots WHERE id=?').bind(plot_id).first<any>()
  ]);
  if (!farmer || !plot || plot.farmer_id !== farmer_id || plot.agent_id !== agent_id || (farmer.agent_id && farmer.agent_id !== agent_id)) return c.json({ error: 'farmer_plot_agent_scope_mismatch' }, 422);
  if (user?.role === 'agent' && user.agent_id !== agent_id) { await writeAudit(c.env.DB,user,'analysis.access_denied','plot',plot_id,{}); return c.json({ error: 'plot_out_of_scope' }, 403); }
  const object = await c.env.ASSETS.get(imagery.r2_key);
  if (!object) return c.json({ error: 'imagery_not_found' }, 404);
  if (object.size > MAX_ANALYSIS_IMAGE_BYTES) return c.json({ error: 'imagery_too_large' }, 413);
  const imageBytes = new Uint8Array(await object.arrayBuffer());
  if (!validTiff(imageBytes)) return c.json({ error: 'invalid_geotiff' }, 415);
  const imageryHash = await digestBytes(imageBytes);
  const sourceType = requestedSourceType;
  const allowedKeyPrefixes = [`uploads/farmers/${farmer_id}/`, `imagery/plots/${plot_id}/`, `proof/${farmer_id}/`];
  if (!allowedKeyPrefixes.some(prefix => imagery.r2_key.startsWith(prefix)) || imagery.r2_key.split('/').some((part: string) => part === '..' || part === '.')) return c.json({ error: 'imagery_reference_out_of_scope' }, 403);
  const plotGeometry = JSON.parse(plot.geometry_json);
  const requestBody = { ...input, plot_geometry: plotGeometry, plot_geometry_crs: 'EPSG:4326', claimed_area_ha: plot.claimed_area_ha, imagery: { ...imagery, source_type: sourceType, sha256: imageryHash }, model_version: c.env.MODEL_VERSION, preprocessing_version: preprocessingVersion };
  const request = JSON.stringify(requestBody);
  if (key) {
    const prior = await c.env.DB.prepare('SELECT id,status,plot_id,request_json FROM analysis_jobs WHERE external_ref=?').bind(key).first<any>();
    if (prior) return prior.request_json === request ? c.json({ job_id: prior.id, status: prior.status, plot_id: prior.plot_id, model_version: c.env.MODEL_VERSION }, 202) : c.json({ error: 'idempotency_key_reused_with_different_request' }, 409);
  }
  if (!forceNew) {
    const existing = await c.env.DB.prepare(`SELECT id,status,plot_id,model_version FROM analysis_jobs WHERE plot_id=? AND imagery_hash=? AND model_version=? AND preprocessing_version=? ORDER BY run_generation DESC LIMIT 1`).bind(plot_id,imageryHash,c.env.MODEL_VERSION,preprocessingVersion).first<any>();
    if (existing) return c.json({ job_id: existing.id, status: existing.status, plot_id: existing.plot_id, model_version: existing.model_version, reused: true }, 202);
  }
  const previous = forceNew ? await c.env.DB.prepare(`SELECT id,run_generation FROM analysis_jobs WHERE plot_id=? AND imagery_hash=? AND model_version=? AND preprocessing_version=? ORDER BY run_generation DESC LIMIT 1`).bind(plot_id,imageryHash,c.env.MODEL_VERSION,preprocessingVersion).first<any>() : null;
  const runGeneration = previous ? Number(previous.run_generation) + 1 : 0;
  let imageryAsset = await c.env.DB.prepare('SELECT id FROM imagery_assets WHERE r2_key=?').bind(imagery.r2_key).first<any>();
  if (!imageryAsset) {
    const assetId = id();
    await c.env.DB.prepare('INSERT INTO imagery_assets(id,tile_id,r2_key,source,capture_date,crs,gsd_m,checksum,imagery_hash,submitted_by_user_id) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(assetId,imagery.tile_id,imagery.r2_key,sourceType,imagery.capture_date ?? null,imagery.crs ?? null,imagery.gsd_m ?? null,imageryHash,imageryHash,user?.id ?? null).run();
    imageryAsset = { id: assetId };
  } else {
    await c.env.DB.prepare('UPDATE imagery_assets SET imagery_hash=?,checksum=? WHERE id=?').bind(imageryHash,imageryHash,imageryAsset.id).run();
  }
  const jobId = id(), now = new Date().toISOString();
  try {
    await c.env.DB.prepare(`INSERT INTO analysis_jobs(id,external_ref,farmer_id,plot_id,agent_id,imagery_asset_id,status,model_version,request_json,imagery_hash,preprocessing_version,run_generation,supersedes_job_id,force_reason,created_at,updated_at)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(jobId,key ?? null,farmer_id,plot_id,agent_id,imageryAsset.id,'queued',c.env.MODEL_VERSION,request,imageryHash,preprocessingVersion,runGeneration,previous?.id ?? null,forceNew ? forceReason : null,now,now).run();
  } catch (error) {
    const raced = await c.env.DB.prepare(`SELECT id,status,plot_id,model_version,request_json FROM analysis_jobs WHERE plot_id=? AND imagery_hash=? AND model_version=? AND preprocessing_version=? AND run_generation=?`).bind(plot_id,imageryHash,c.env.MODEL_VERSION,preprocessingVersion,runGeneration).first<any>();
    if (raced) return raced.request_json === request ? c.json({ job_id: raced.id, status: raced.status, plot_id: raced.plot_id, model_version: raced.model_version, reused: true }, 202) : c.json({ error: 'deterministic_identity_conflict' }, 409);
    if (key) { const prior = await c.env.DB.prepare('SELECT id,status,plot_id,request_json FROM analysis_jobs WHERE external_ref=?').bind(key).first<any>(); if (prior) return prior.request_json === request ? c.json({ job_id: prior.id, status: prior.status, plot_id: prior.plot_id, model_version: c.env.MODEL_VERSION }, 202) : c.json({ error: 'idempotency_key_reused_with_different_request' }, 409); }
    throw error;
  }
  await c.env.ANALYSIS_QUEUE.send({ job_id: jobId });
  if (forceNew) await writeAudit(c.env.DB,user,'analysis.force_new','analysis_job',jobId,{ supersedes_job_id: previous?.id ?? null, reason: forceReason });
  return c.json({ job_id: jobId, status: 'queued', plot_id, model_version: c.env.MODEL_VERSION, reused: false }, 202);
});

app.get('/v1/plot-analyses/:job_id', async c => {
  const user = await sessionUser(c);
  if (!user || (user.role !== 'hq' && user.role !== 'agent')) { await recordDeniedEvidenceRead(c.env.DB,user,c.req.param('job_id'),'job_status'); return c.json({ error: 'unauthorized' }, 401); }
  const job = await c.env.DB.prepare(`SELECT j.id,j.plot_id,j.farmer_id,j.agent_id,j.status,j.model_version,j.preprocessing_version,j.imagery_hash,j.quarantine_reason,j.error,j.created_at,j.updated_at,j.completed_at,
    f.name AS farmer_name,f.phone AS farmer_phone_raw,f.community AS farmer_community,f.profile_json AS farmer_profile_json,
    p.declared_crop,p.claimed_area_ha,p.geometry_json,p.community,p.lga,p.state,
    a.name AS agent_name,a.unique_agent_id,
    r.id AS review_id,r.state AS review_state,r.farmer_summary
    FROM analysis_jobs j JOIN farmers f ON f.id=j.farmer_id JOIN plots p ON p.id=j.plot_id LEFT JOIN agents a ON a.id=j.agent_id LEFT JOIN plot_reviews r ON r.job_id=j.id WHERE j.id=?`).bind(c.req.param('job_id')).first<any>();
  if (!job) return c.json({ error: 'not_found' }, 404);
  if (!canReadJob(user,job)) { await recordDeniedEvidenceRead(c.env.DB,user,job.id,'job_status'); return c.json({ error: 'job_out_of_scope' }, 403); }
  const evidence = await c.env.DB.prepare('SELECT analysed_area_ha,claimed_area_ha,area_variance_pct,class_summary_json,flags_json,artifacts_json,created_at FROM plot_evidence WHERE job_id=?').bind(job.id).first<any>();
  const pins = job.review_id ? await c.env.DB.prepare('SELECT id,longitude,latitude,note,status,required,agent_id,created_at,updated_at FROM correction_pins WHERE review_id=? ORDER BY created_at').bind(job.review_id).all<any>() : { results: [] };
  const decisions = job.review_id ? await c.env.DB.prepare('SELECT id,actor_id,actor_role,decision,reason,created_at FROM review_decisions WHERE review_id=? ORDER BY created_at').bind(job.review_id).all<any>() : { results: [] };
  let polygon = null;
  if (evidence && job.status === 'completed') {
    const stored = JSON.parse(evidence.artifacts_json || '{}');
    const key = stored.polygons_geojson;
    if (typeof key === 'string') { const object = await c.env.ASSETS.get(key); if (object) { try { polygon = await object.json(); } catch { polygon = null; } } }
  }
  const { farmer_phone_raw, farmer_profile_json, geometry_json, ...publicJob } = job;
  const farmerProfile = farmer_profile_json ? JSON.parse(farmer_profile_json) : {};
  return json({ ...publicJob, farmer_phone: maskPhone(farmer_phone_raw),
    farmer_profile: { clan: farmerProfile.clan ?? null, ward: farmerProfile.ward ?? null, village: farmerProfile.village ?? job.farmer_community ?? null, autonomousCommunity: farmerProfile.autonomousCommunity ?? null }, plot_geometry: JSON.parse(geometry_json),
    evidence: evidence && job.status === 'completed' ? { analysed_area_ha: evidence.analysed_area_ha, claimed_area_ha: evidence.claimed_area_ha, area_variance_pct: evidence.area_variance_pct, class_summary: JSON.parse(evidence.class_summary_json), flags: JSON.parse(evidence.flags_json), artifacts: JSON.parse(evidence.artifacts_json), polygons: polygon, created_at: evidence.created_at } : null,
    pins: pins.results, decisions: decisions.results });
});

app.get('/v1/plot-analyses/:job_id/farmer-contact', async c => {
  const user = await sessionUser(c);
  if (!user || (user.role !== 'hq' && user.role !== 'agent')) return c.json({ error: 'unauthorized' }, 401);
  const job = await c.env.DB.prepare('SELECT id,agent_id,farmer_id FROM analysis_jobs WHERE id=?').bind(c.req.param('job_id')).first<any>();
  if (!job) return c.json({ error: 'not_found' }, 404);
  if (!canReadJob(user,job)) { await recordDeniedEvidenceRead(c.env.DB,user,job.id,'farmer_contact'); return c.json({ error: 'job_out_of_scope' }, 403); }
  const farmer = await c.env.DB.prepare('SELECT phone FROM farmers WHERE id=?').bind(job.farmer_id).first<any>();
  await writeAudit(c.env.DB,user,'farmer.phone_revealed','farmer',job.farmer_id,{ job_id: job.id });
  return c.json({ phone: farmer?.phone ?? null });
});

app.post('/v1/plot-analyses/:job_id/retry', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0,500) : '';
  if (!reason) return c.json({ error: 'retry_reason_required' }, 400);
  const job = await c.env.DB.prepare('SELECT status,request_json FROM analysis_jobs WHERE id=?').bind(c.req.param('job_id')).first<any>();
  if (!job) return c.json({ error: 'not_found' }, 404);
  if (job.status !== 'quarantined') return c.json({ error: 'job_not_quarantined' }, 409);
  const original = JSON.parse(job.request_json);
  const retryPayload = { farmer_id: original.farmer_id, plot_id: original.plot_id, agent_id: original.agent_id, declared_crop: original.declared_crop, imagery: original.imagery, force_new: true, force_reason: reason };
  const response = await app.request('/v1/plot-analyses', { method: 'POST', headers: { authorization: c.req.header('authorization') ?? '', 'content-type': 'application/json', 'idempotency-key': `quarantine-retry-${c.req.param('job_id')}-${crypto.randomUUID()}` }, body: JSON.stringify(retryPayload) }, c.env);
  const result = await response.json().catch(() => ({})) as any;
  if (!response.ok) return c.newResponse(JSON.stringify(result), response.status as any, { 'content-type': 'application/json' });
  await writeAudit(c.env.DB,user,'analysis.quarantine_retry','analysis_job',c.req.param('job_id'),{ retry_job_id: result.job_id, reason });
  return c.json({ ...result, retried_job_id: result.job_id, supersedes_job_id: c.req.param('job_id') }, 202);
});

app.get('/v1/plot-analyses/:job_id/artifacts/:name', async c => {
  const user = await sessionUser(c);
  if (!user || (user.role !== 'hq' && user.role !== 'agent')) { await recordDeniedEvidenceRead(c.env.DB,user,c.req.param('job_id'),'artifact'); return c.json({ error: 'unauthorized' }, 401); }
  const name = c.req.param('name');
  if (!['pred_mask','confidence','polygons_geojson','evidence_json'].includes(name)) return c.json({ error: 'invalid_artifact' }, 400);
  const job = await c.env.DB.prepare('SELECT id,agent_id,status FROM analysis_jobs WHERE id=?').bind(c.req.param('job_id')).first<any>();
  if (!job) return c.json({ error: 'not_found' }, 404);
  if (!canReadJob(user,job)) { await recordDeniedEvidenceRead(c.env.DB,user,job.id,'artifact'); return c.json({ error: 'job_out_of_scope' }, 403); }
  if (job.status !== 'completed') return c.json({ error: job.status === 'quarantined' ? 'evidence_quarantined' : 'evidence_not_ready' }, 409);
  const evidence = await c.env.DB.prepare('SELECT artifacts_json FROM plot_evidence WHERE job_id=?').bind(job.id).first<any>();
  if (!evidence) return c.json({ error: 'evidence_not_ready' }, 409);
  const artifacts = JSON.parse(evidence.artifacts_json);
  const key = artifacts?.[name];
  if (typeof key !== 'string' || !key || key.startsWith('/') || key.split('/').some((part: string) => !part || part === '.' || part === '..')) return c.json({ error: 'artifact_not_found' }, 404);
  const object = await c.env.ASSETS.get(key);
  if (!object) return c.json({ error: 'artifact_not_found' }, 404);
  const fileName = key.split('/').at(-1) || `${name}.bin`;
  return new Response(object.body as any, { headers: { 'content-type': object.httpMetadata?.contentType || 'application/octet-stream', 'content-disposition': `attachment; filename="${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}"`, 'cache-control': 'private, no-store' } });
});

app.get('/v1/plot-analyses', async c => {
  const user = await sessionUser(c);
  if (!user || (user.role !== 'hq' && user.role !== 'agent')) return c.json({ error: 'unauthorized' }, 401);
  const filters = ["( ? = 'hq' OR j.agent_id = ? )"];
  const values: any[] = [user.role, user.agent_id ?? null];
  const where = (field: string, value: string | null, expression: string) => { if (value) { filters.push(`${expression} = ?`); values.push(value); } };
  where('status',c.req.query('status') ?? null,'j.status');
  where('review_state',c.req.query('review_state') ?? null,"COALESCE(r.state,'not_ready')");
  where('clan',c.req.query('clan') ?? null,"json_extract(f.profile_json,'$.clan')");
  where('lga',c.req.query('lga') ?? null,'p.lga');
  where('agent_id',c.req.query('agent_id') ?? null,'j.agent_id');
  where('crop',c.req.query('crop') ?? null,'p.declared_crop');
  const from = c.req.query('from'); const to = c.req.query('to');
  if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) { filters.push('date(j.created_at) >= date(?)'); values.push(from); }
  if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) { filters.push('date(j.created_at) <= date(?)'); values.push(to); }
  const rows = await c.env.DB.prepare(`SELECT j.id,j.plot_id,j.farmer_id,j.agent_id,j.status,j.model_version,j.preprocessing_version,j.imagery_hash,j.quarantine_reason,j.error,j.created_at,j.updated_at,j.completed_at,
      f.name AS farmer_name,f.phone AS farmer_phone,p.declared_crop,p.claimed_area_ha,p.community,p.lga,json_extract(f.profile_json,'$.clan') AS clan,a.name AS agent_name,a.unique_agent_id,
      i.source AS imagery_source,i.capture_date,e.analysed_area_ha,e.area_variance_pct,e.class_summary_json,e.flags_json,e.artifacts_json,r.state AS review_state
    FROM analysis_jobs j JOIN farmers f ON f.id=j.farmer_id JOIN plots p ON p.id=j.plot_id LEFT JOIN agents a ON a.id=j.agent_id LEFT JOIN imagery_assets i ON i.id=j.imagery_asset_id LEFT JOIN plot_evidence e ON e.job_id=j.id LEFT JOIN plot_reviews r ON r.job_id=j.id
    WHERE ${filters.join(' AND ')} ORDER BY j.created_at DESC LIMIT 500`).bind(...values).all<any>();
  return c.json({ analyses: rows.results.map((row: any) => ({ ...row, farmer_phone: maskPhone(row.farmer_phone), evidence: Boolean(row.class_summary_json) && row.status === 'completed', class_summary: row.class_summary_json && row.status === 'completed' ? JSON.parse(row.class_summary_json) : null, flags: row.flags_json && row.status === 'completed' ? JSON.parse(row.flags_json) : [], artifacts: row.artifacts_json && row.status === 'completed' ? JSON.parse(row.artifacts_json) : null })) });
});

app.post('/v1/plot-analyses/:job_id/review', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const decision = body?.decision;
  const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0,500) : '';
  if (!['accepted','sent_back_to_agent'].includes(decision) || !reason) return c.json({ error: 'decision_and_reason_required' }, 400);
  const jobId = c.req.param('job_id');
  const job = await c.env.DB.prepare('SELECT id,plot_id,farmer_id,agent_id,status FROM analysis_jobs WHERE id=?').bind(jobId).first<any>();
  if (!job) return c.json({ error: 'not_found' }, 404);
  if (job.status !== 'completed') return c.json({ error: job.status === 'quarantined' ? 'quarantined_evidence_cannot_be_decided' : 'evidence_not_ready' }, 409);
  const review = await c.env.DB.prepare('SELECT id,state FROM plot_reviews WHERE job_id=?').bind(jobId).first<any>();
  if (!review) return c.json({ error: 'review_not_ready' }, 409);
  if (review.state === 'accepted' || review.state === 'closed') return c.json({ error: 'review_already_closed' }, 409);
  if (decision === 'accepted') {
    const openPin = await c.env.DB.prepare("SELECT id FROM correction_pins WHERE review_id=? AND required=1 AND status IN ('waiting','sent_back','checking') LIMIT 1").bind(review.id).first<any>();
    if (openPin) return c.json({ error: 'open_correction_pins' }, 409);
  }
  const state = decision;
  const decisionId = id();
  const statements = [
    c.env.DB.prepare('UPDATE plot_reviews SET state=?,farmer_summary=?,updated_at=CURRENT_TIMESTAMP,version=version+1 WHERE id=?').bind(state, typeof body.farmer_summary === 'string' ? body.farmer_summary.trim().slice(0,500) || null : null, review.id),
    c.env.DB.prepare('INSERT INTO review_decisions(id,review_id,job_id,actor_id,actor_role,decision,reason) VALUES(?,?,?,?,?,?,?)').bind(decisionId,review.id,jobId,user.id,user.role,decision,reason)
  ];
  if (decision === 'sent_back_to_agent') {
    statements.push(c.env.DB.prepare("UPDATE correction_pins SET status='sent_back',updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE review_id=? AND required=1 AND status='waiting'").bind(user.id,review.id));
    if (job.agent_id) statements.push(c.env.DB.prepare(`INSERT INTO agent_correction_tasks(id,review_id,job_id,plot_id,farmer_id,agent_id,title,reason,status) VALUES(?,?,?,?,?,?,? ,?,'open')
      ON CONFLICT(review_id) DO UPDATE SET title=excluded.title,reason=excluded.reason,status='open',updated_at=CURRENT_TIMESTAMP`).bind(id(),review.id,jobId,job.plot_id,job.farmer_id,job.agent_id,'Check the farm picture again',reason));
  }
  await c.env.DB.batch(statements);
  await writeAudit(c.env.DB, user, `farm_picture_check.${decision}`, 'plot_review', review.id, { job_id: jobId, reason, farmer_summary_present: Boolean(body.farmer_summary) });
  return c.json({ job_id: jobId, review_state: state, decision_id: decisionId });
});

app.post('/v1/plot-analyses/:job_id/pins', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const longitude = Number(body?.longitude), latitude = Number(body?.latitude), note = typeof body?.note === 'string' ? body.note.trim().slice(0,500) : '';
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180 || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) return c.json({ error: 'invalid_pin_coordinates' }, 400);
  const job = await c.env.DB.prepare(`SELECT j.id,j.plot_id,j.farmer_id,j.agent_id,j.status,r.id AS review_id,r.state AS review_state FROM analysis_jobs j LEFT JOIN plot_reviews r ON r.job_id=j.id WHERE j.id=?`).bind(c.req.param('job_id')).first<any>();
  if (!job) return c.json({ error: 'not_found' }, 404);
  if (job.status !== 'completed' || !job.review_id) return c.json({ error: 'evidence_not_ready' }, 409);
  if (job.review_state === 'accepted' || job.review_state === 'closed') return c.json({ error: 'review_already_closed' }, 409);
  const pinId = id();
  await c.env.DB.prepare("INSERT INTO correction_pins(id,review_id,job_id,plot_id,farmer_id,agent_id,longitude,latitude,note,status,created_by,updated_by) VALUES(?,?,?,?,?,?,?,?,?,'waiting',?,?)").bind(pinId,job.review_id,job.id,job.plot_id,job.farmer_id,job.agent_id,longitude,latitude,note,user.id,user.id).run();
  await writeAudit(c.env.DB,user,'correction_pin.created','correction_pin',pinId,{ job_id: job.id, plot_id: job.plot_id, reason: note });
  return c.json({ id: pinId, status: 'waiting', longitude, latitude, note }, 201);
});

app.patch('/v1/plot-analyses/:job_id/pins/:pin_id', async c => {
  const user = await sessionUser(c);
  if (!user || (user.role !== 'hq' && user.role !== 'agent')) return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const pin = await c.env.DB.prepare('SELECT p.*,r.state AS review_state FROM correction_pins p JOIN plot_reviews r ON r.id=p.review_id WHERE p.id=? AND p.job_id=?').bind(c.req.param('pin_id'),c.req.param('job_id')).first<any>();
  if (!pin) return c.json({ error: 'not_found' }, 404);
  if (user.role === 'agent' && user.agent_id !== pin.agent_id) { await writeAudit(c.env.DB,user,'evidence.access_denied','correction_pin',pin.id,{ action: 'update' }); return c.json({ error: 'pin_out_of_scope' }, 403); }
  if (user.role === 'agent' && pin.review_state !== 'sent_back_to_agent') return c.json({ error: 'correction_task_not_open' }, 409);
  if (pin.review_state === 'accepted' || pin.review_state === 'closed') return c.json({ error: 'review_already_closed' }, 409);
  const allowed = user.role === 'hq' ? ['waiting','sent_back','resolved','dismissed'] : ['checking','checked'];
  if (!allowed.includes(body?.status)) return c.json({ error: 'invalid_pin_status' }, 400);
  const note = typeof body.note === 'string' ? body.note.trim().slice(0,500) : pin.note;
  await c.env.DB.prepare('UPDATE correction_pins SET status=?,note=?,updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(body.status,note,user.id,pin.id).run();
  if (user.role === 'agent') {
    const open = await c.env.DB.prepare("SELECT id FROM correction_pins WHERE review_id=? AND required=1 AND id!=? AND status IN ('waiting','sent_back','checking') LIMIT 1").bind(pin.review_id,pin.id).first<any>();
    if (!open && ['checked','resolved','dismissed'].includes(body.status)) {
      await c.env.DB.prepare("UPDATE plot_reviews SET state='waiting_main_office',updated_at=CURRENT_TIMESTAMP,version=version+1 WHERE id=? AND state='sent_back_to_agent'").bind(pin.review_id).run();
      await c.env.DB.prepare("UPDATE agent_correction_tasks SET status='completed',updated_at=CURRENT_TIMESTAMP WHERE review_id=? AND agent_id=? AND status!='cancelled'").bind(pin.review_id,user.agent_id).run();
    } else if (['checking','checked'].includes(body.status)) {
      await c.env.DB.prepare("UPDATE agent_correction_tasks SET status='in_progress',updated_at=CURRENT_TIMESTAMP WHERE review_id=? AND agent_id=? AND status='open'").bind(pin.review_id,user.agent_id).run();
    }
  }
  await writeAudit(c.env.DB,user,`correction_pin.${body.status}`,'correction_pin',pin.id,{ job_id: pin.job_id, note_present: Boolean(note) });
  return c.json({ id: pin.id, status: body.status, note, review_state: user.role === 'agent' ? (await c.env.DB.prepare('SELECT state FROM plot_reviews WHERE id=?').bind(pin.review_id).first<any>())?.state : pin.review_state });
});

app.get('/v1/agent/correction-tasks', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  const rows = await c.env.DB.prepare(`SELECT t.id,t.job_id,t.plot_id,t.farmer_id,t.title,t.reason,t.status,t.created_at,t.updated_at,f.name AS farmer_name,p.declared_crop,p.community
    FROM agent_correction_tasks t JOIN farmers f ON f.id=t.farmer_id JOIN plots p ON p.id=t.plot_id WHERE t.agent_id=? ORDER BY t.updated_at DESC LIMIT 200`).bind(user.agent_id).all<any>();
  return c.json({ tasks: rows.results });
});

app.patch('/v1/agent/correction-tasks/:task_id', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  if (!['in_progress','completed'].includes(body?.status)) return c.json({ error: 'invalid_task_status' }, 400);
  const task = await c.env.DB.prepare('SELECT * FROM agent_correction_tasks WHERE id=?').bind(c.req.param('task_id')).first<any>();
  if (!task) return c.json({ error: 'not_found' }, 404);
  if (task.agent_id !== user.agent_id) { await writeAudit(c.env.DB,user,'evidence.access_denied','agent_correction_task',task.id,{ action: 'update' }); return c.json({ error: 'task_out_of_scope' }, 403); }
  if (task.status === 'cancelled' || task.status === 'completed') return c.json({ error: 'task_already_closed' }, 409);
  const review = await c.env.DB.prepare('SELECT state FROM plot_reviews WHERE id=?').bind(task.review_id).first<any>();
  if (review?.state !== 'sent_back_to_agent') return c.json({ error: 'correction_task_not_open' }, 409);
  if (body.status === 'completed') {
    const openPin = await c.env.DB.prepare("SELECT id FROM correction_pins WHERE review_id=? AND required=1 AND status IN ('waiting','sent_back','checking') LIMIT 1").bind(task.review_id).first<any>();
    if (openPin) return c.json({ error: 'open_correction_pins' }, 409);
    await c.env.DB.batch([
      c.env.DB.prepare("UPDATE agent_correction_tasks SET status='completed',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(task.id),
      c.env.DB.prepare("UPDATE plot_reviews SET state='waiting_main_office',updated_at=CURRENT_TIMESTAMP,version=version+1 WHERE id=? AND state='sent_back_to_agent'").bind(task.review_id)
    ]);
  } else await c.env.DB.prepare("UPDATE agent_correction_tasks SET status='in_progress',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(task.id).run();
  await writeAudit(c.env.DB,user,`agent_correction_task.${body.status}`,'agent_correction_task',task.id,{ job_id: task.job_id, farmer_id: task.farmer_id });
  return c.json({ id: task.id, status: body.status, review_state: body.status === 'completed' ? 'waiting_main_office' : 'sent_back_to_agent' });
});

app.get('/webhooks/whatsapp', c => {
  const q = c.req.query();
  if (q['hub.mode'] === 'subscribe' && q['hub.verify_token'] && q['hub.verify_token'] === c.env.WHATSAPP_VERIFY_TOKEN) return c.text(q['hub.challenge'] ?? '');
  return c.text('forbidden', 403);
});
app.post('/webhooks/whatsapp', async c => {
  if (!c.env.WHATSAPP_APP_SECRET) return c.json({ error: 'webhook_unconfigured' }, 503);
  const signature = c.req.header('x-hub-signature-256') ?? '';
  const raw = await c.req.text();
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(c.env.WHATSAPP_APP_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const digest = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(raw)));
  const expected = `sha256=${Array.from(digest, b => b.toString(16).padStart(2, '0')).join('')}`;
  let signatureDiff = signature.length ^ expected.length;
  for (let i = 0; i < Math.max(signature.length, expected.length); i++) signatureDiff |= (signature.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  if (signatureDiff !== 0) return c.json({ error: 'invalid_signature' }, 401);
  const payload = (() => { try { return JSON.parse(raw); } catch { return null; } })();
  if (!payload) return c.json({ error: 'invalid_json' }, 400);
  const ext = payload.entry?.[0]?.id ? `${payload.entry[0].id}:${payload.entry[0].changes?.[0]?.value?.messages?.[0]?.id ?? id()}` : id();
  await c.env.DB.prepare('INSERT OR IGNORE INTO webhook_events(id,source,external_id,payload_json) VALUES(?,?,?,?)').bind(id(), 'whatsapp', ext, JSON.stringify(payload)).run();
  return c.text('ok', 200);
});

app.get('/v1/plots/:plot_id/evidence', async c => {
  const token = c.req.header('authorization');
  const user = await sessionUser(c);
  if ((!c.env.API_SERVICE_TOKEN || token !== `Bearer ${c.env.API_SERVICE_TOKEN}`) && (!user || user.role !== 'hq')) return c.json({ error: 'unauthorized' }, 401);
  const rows = await c.env.DB.prepare("SELECT e.job_id,e.analysed_area_ha,e.claimed_area_ha,e.area_variance_pct,e.class_summary_json,e.flags_json,e.artifacts_json,e.created_at FROM plot_evidence e JOIN analysis_jobs j ON j.id=e.job_id WHERE e.plot_id=? AND j.status='completed' ORDER BY e.created_at DESC").bind(c.req.param('plot_id')).all<any>();
  return json(rows.results.map((r: any) => ({ ...r, class_summary: JSON.parse(r.class_summary_json), flags: JSON.parse(r.flags_json), artifacts: JSON.parse(r.artifacts_json) })));
});

async function consumeAnalysis(message: any, env: Env['Bindings']) {
  const jobId = message.body.job_id;
  const job = await env.DB.prepare('SELECT * FROM analysis_jobs WHERE id=?').bind(jobId).first<any>();
  if (!job || ['completed','quarantined'].includes(job.status)) return;
  await env.DB.prepare("UPDATE analysis_jobs SET status='running',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(jobId).run();
  try {
    if (!env.GREENSCAPE_API_KEY || !env.GREENSCAPE_API_URL || env.GREENSCAPE_API_URL.includes('REQUIRES_') || env.MODEL_VERSION !== GREENSCAPE.modelVersion || env.GREENSCAPE_CHECKPOINT_SHA256 !== GREENSCAPE.checkpointSha256 || !env.GREENSCAPE_PREPROCESSING_VERSION) throw new Error('GreenScape staging inference configuration is incomplete');
    const inferenceRequest = { ...JSON.parse(job.request_json), job_id: jobId, plot_id: job.plot_id, farmer_id: job.farmer_id, model_version: job.model_version, preprocessing_version: job.preprocessing_version, imagery: { ...JSON.parse(job.request_json).imagery, sha256: job.imagery_hash } };
    const headers: Record<string, string> = { authorization: `Bearer ${env.HF_SPACE_TOKEN ?? env.GREENSCAPE_API_KEY}`, 'x-greenscape-api-key': env.GREENSCAPE_API_KEY };
    let requestBody: any;
    if (inferenceRequest.imagery?.r2_key) {
      const imageryObject = await env.ASSETS.get(inferenceRequest.imagery.r2_key);
      if (!imageryObject) throw new Error('Imagery object not found in R2');
      if (imageryObject.size > MAX_ANALYSIS_IMAGE_BYTES) throw new Error('imagery_too_large');
      const imageBytes = new Uint8Array(await imageryObject.arrayBuffer());
      if (!validTiff(imageBytes)) throw new Error('invalid_geotiff');
      const actualHash = await digestBytes(imageBytes);
      if (actualHash !== job.imagery_hash) throw new Error('imagery_hash_mismatch');
      const metadataBytes = new TextEncoder().encode(JSON.stringify(inferenceRequest));
      let binary = '';
      for (let offset = 0; offset < metadataBytes.length; offset += 0x8000) binary += String.fromCharCode(...metadataBytes.subarray(offset, offset + 0x8000));
      headers['x-faaas-metadata'] = btoa(binary);
      headers['content-type'] = 'application/octet-stream';
      requestBody = imageBytes;
    } else {
      headers['content-type'] = 'application/json';
      requestBody = JSON.stringify(inferenceRequest);
    }
    const res = await fetch(`${env.GREENSCAPE_API_URL}/v1/plot-analyses`, { method: 'POST', headers, body: requestBody });
    const result: any = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(result.message ?? result.detail?.message ?? result.detail?.error_code ?? `GreenScape returned HTTP ${res.status}`);
    const rawResponseKey = `greenscape/responses/${job.plot_id}/${jobId}/response.json`;
    await env.ASSETS.put(rawResponseKey, JSON.stringify(result), { httpMetadata: { contentType: 'application/json' } });
    const expected = { jobId, plotId: job.plot_id, farmerId: job.farmer_id, imageryHash: job.imagery_hash, modelVersion: job.model_version, preprocessingVersion: job.preprocessing_version, checkpointHash: env.GREENSCAPE_CHECKPOINT_SHA256 };
    let quarantineReason = validateInferenceEvidence(result, expected);
    const ev = result?.evidence;
    const artifacts = ev?.artifacts ?? {};
    const expectedArtifactPrefix = `outputs/${job.model_version}/${job.plot_id}/${jobId}/`;
    if (!quarantineReason && (!String(artifacts.polygons_geojson).startsWith(expectedArtifactPrefix) || !String(artifacts.pred_mask).startsWith(expectedArtifactPrefix) || !String(artifacts.confidence).startsWith(expectedArtifactPrefix))) quarantineReason = 'artifact_scope_invalid';
    let polygon: any = null;
    if (!quarantineReason) {
      const polygonObject = await env.ASSETS.get(artifacts.polygons_geojson);
      if (!polygonObject || polygonObject.size > 24 * 1024 * 1024) quarantineReason = 'polygon_artifact_unavailable';
      else {
        try { polygon = await polygonObject.json(); } catch { quarantineReason = 'geometry_json_invalid'; }
      }
    }
    if (!quarantineReason) quarantineReason = validatePolygonCollection(polygon, plotBounds(JSON.parse(job.request_json).plot_geometry), ev.claimed_area_ha);
    if (quarantineReason) {
      await env.DB.prepare("UPDATE analysis_jobs SET status='quarantined',quarantine_reason=?,raw_response_key=?,error=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(quarantineReason,rawResponseKey,jobId).run();
      await writeAudit(env.DB,null,'greenscape.result_quarantined','analysis_job',jobId,{ reason_code: quarantineReason, raw_response_key: rawResponseKey });
      return;
    }
    const evidenceKey = `evidence/${job.plot_id}/${jobId}/evidence.json`;
    await env.ASSETS.put(evidenceKey, JSON.stringify(ev), { httpMetadata: { contentType: 'application/json' } });
    const storedArtifacts = { ...artifacts, evidence_json: evidenceKey };
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO plot_evidence(id,job_id,plot_id,farmer_id,analysed_area_ha,claimed_area_ha,area_variance_pct,class_summary_json,flags_json,artifacts_json,checkpoint_sha256,imagery_hash,polygons_key)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(id(),jobId,job.plot_id,job.farmer_id,ev.analysed_area_ha,ev.claimed_area_ha,ev.area_variance_pct,JSON.stringify(ev.class_summary),JSON.stringify(ev.flags),JSON.stringify(storedArtifacts),result.checkpoint_sha256,job.imagery_hash,artifacts.polygons_geojson),
      env.DB.prepare("UPDATE analysis_jobs SET status='completed',updated_at=CURRENT_TIMESTAMP,completed_at=CURRENT_TIMESTAMP,error=NULL,raw_response_key=? WHERE id=?").bind(rawResponseKey,jobId),
      env.DB.prepare("INSERT INTO plot_reviews(id,job_id,plot_id,farmer_id,agent_id,state) VALUES(?,?,?,?,?,'waiting_main_office') ON CONFLICT(job_id) DO UPDATE SET state='waiting_main_office',updated_at=CURRENT_TIMESTAMP,version=version+1").bind(id(),jobId,job.plot_id,job.farmer_id,job.agent_id)
    ]);
    if (Array.isArray(ev.flags) && ev.flags.length) await writeSync(env, 'review', 'plot_evidence', jobId, 'pending', 'Evidence flags require agent or HQ review');
    const farmer = await env.DB.prepare('SELECT a.phone FROM farmers f LEFT JOIN agents a ON a.id=f.agent_id WHERE f.id=?').bind(job.farmer_id).first<any>();
    try {
      if (farmer?.phone && env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID && env.WHATSAPP_TEMPLATE_NAME) await env.WHATSAPP_QUEUE.send({ job_id: jobId, phone: farmer.phone });
      else if (farmer?.phone) await writeSync(env, 'whatsapp', 'analysis_job', jobId, 'disabled', 'WhatsApp token, phone number ID, or approved template is not configured');
      if (env.ZOHO_CLIENT_ID && env.ZOHO_CLIENT_SECRET && env.ZOHO_REFRESH_TOKEN && env.ZOHO_BIGIN_MODULE && env.ZOHO_FIELD_MAP_JSON !== '{}') await env.ZOHO_QUEUE.send({ job_id: jobId });
      else await writeSync(env, 'zoho_bigin', 'analysis_job', jobId, 'disabled', 'Zoho credentials, module, or field mapping is not configured');
    } catch {
      // A delivery/configuration problem must not turn successful model evidence into a failed analysis.
      await writeSync(env, 'integrations', 'analysis_job', jobId, 'failed', 'Integration enqueue failed');
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message.slice(0, 500) : 'Inference failed';
    await env.DB.prepare("UPDATE analysis_jobs SET status='failed',error=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(msg, jobId).run();
    throw e;
  }
}

async function writeSync(env: Env['Bindings'], target: string, entityType: string, entityId: string, status: string, error: string | null) {
  await env.DB.prepare('INSERT INTO sync_events(id,target,entity_type,entity_id,status,payload_json,error) VALUES(?,?,?,?,?,?,?)').bind(id(), target, entityType, entityId, status, '{}', error).run();
}

async function consumeWhatsApp(message: any, env: Env['Bindings']) {
  const { job_id: jobId, phone } = message.body;
  const endpoint = `https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const res = await fetch(endpoint, { method: 'POST', headers: { authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to: phone, type: 'template', template: { name: env.WHATSAPP_TEMPLATE_NAME, language: { code: 'en_US' } } }) });
  if (!res.ok) throw new Error(`WhatsApp Cloud API returned HTTP ${res.status}`);
  await writeSync(env, 'whatsapp', 'analysis_job', jobId, 'completed', null);
}

async function consumeZoho(message: any, env: Env['Bindings']) {
  const { job_id: jobId } = message.body;
  const job = await env.DB.prepare('SELECT j.*, f.zoho_id FROM analysis_jobs j JOIN farmers f ON f.id=j.farmer_id WHERE j.id=?').bind(jobId).first<any>();
  if (!job?.zoho_id) { await writeSync(env, 'zoho_bigin', 'analysis_job', jobId, 'disabled', 'Farmer has no linked Zoho Bigin record ID'); return; }
  const evidence = await env.DB.prepare('SELECT analysed_area_ha,flags_json FROM plot_evidence WHERE job_id=?').bind(jobId).first<any>();
  const tokenResponse = await fetch(`${env.ZOHO_ACCOUNTS_URL}/oauth/v2/token`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ refresh_token: env.ZOHO_REFRESH_TOKEN ?? '', client_id: env.ZOHO_CLIENT_ID ?? '', client_secret: env.ZOHO_CLIENT_SECRET ?? '', grant_type: 'refresh_token' }) });
  const tokenData: any = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || !tokenData.access_token) throw new Error('Zoho OAuth token refresh failed');
  const values: Record<string, unknown> = { job_id: jobId, plot_id: job.plot_id, status: job.status, model_version: job.model_version, analysed_area_ha: evidence?.analysed_area_ha ?? null, review_flags: evidence?.flags_json ?? '[]' };
  let fieldMap: Record<string, string>;
  try { fieldMap = JSON.parse(env.ZOHO_FIELD_MAP_JSON); } catch { throw new Error('Invalid ZOHO_FIELD_MAP_JSON'); }
  const record: Record<string, unknown> = {};
  for (const [remoteField, localField] of Object.entries(fieldMap)) if (localField in values) record[remoteField] = values[localField];
  if (!Object.keys(record).length) throw new Error('Zoho field mapping has no supported analysis fields');
  const response = await fetch(`${env.ZOHO_API_DOMAIN}/bigin/v2/${encodeURIComponent(env.ZOHO_BIGIN_MODULE)}/${encodeURIComponent(job.zoho_id)}`, { method: 'PUT', headers: { authorization: `Zoho-oauthtoken ${tokenData.access_token}`, 'content-type': 'application/json' }, body: JSON.stringify({ data: [record] }) });
  if (!response.ok) throw new Error(`Zoho Bigin API returned HTTP ${response.status}`);
  await writeSync(env, 'zoho_bigin', 'analysis_job', jobId, 'completed', null);
}

app.get('/', c => c.text('FAaaS API'));
export { app };
export default { fetch: app.fetch, async queue(batch: MessageBatch<any>, env: Env['Bindings']) { for (const msg of batch.messages) { try { if (batch.queue === 'greenscape-analysis') await consumeAnalysis(msg, env); else if (batch.queue === 'faaas-whatsapp-outbound') await consumeWhatsApp(msg, env); else if (batch.queue === 'faaas-zoho-sync') await consumeZoho(msg, env); msg.ack(); } catch { msg.retry(); } } } };
