import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Queue, D1Database, R2Bucket } from '@cloudflare/workers-types';
import { GREENSCAPE } from '@faaas/shared';
import { plotBounds, validateInferenceEvidence, validatePolygonCollection } from './greenscape-review.ts';
import { defaultLocationLabel, polygonAgreementMetricsM2, polygonSource, walkedPolygon } from './field-workflow.ts';

type Env = { Bindings: { DB: D1Database; ASSETS: R2Bucket; ANALYSIS_QUEUE: Queue; WHATSAPP_QUEUE: Queue; ZOHO_QUEUE: Queue; CONFIG: KVNamespace; MODEL_VERSION: string; GREENSCAPE_CHECKPOINT_SHA256: string; GREENSCAPE_PREPROCESSING_VERSION: string; GREENSCAPE_API_URL: string; ENVIRONMENT?: string; WEB_ORIGIN?: string; PUBLIC_WEB_URL?: string; RESEND_API_KEY?: string; RESET_EMAIL_FROM?: string; NIPOST_POSTCODE_LOOKUP_URL?: string; NIPOST_API_KEY?: string; WHATSAPP_API_VERSION: string; ZOHO_ACCOUNTS_URL: string; ZOHO_API_DOMAIN: string; ZOHO_BIGIN_MODULE: string; ZOHO_FIELD_MAP_JSON: string; WHATSAPP_TEMPLATE_NAME: string; R2_BUCKET: string; R2_ENDPOINT_URL?: string; R2_ACCESS_KEY_ID?: string; R2_SECRET_ACCESS_KEY?: string; GREENSCAPE_API_KEY?: string; HF_SPACE_TOKEN?: string; API_SERVICE_TOKEN?: string; WHATSAPP_VERIFY_TOKEN?: string; WHATSAPP_APP_SECRET?: string; WHATSAPP_TOKEN?: string; WHATSAPP_ACCESS_TOKEN?: string; WHATSAPP_PHONE_NUMBER_ID?: string; WHATSAPP_PUBLIC_NUMBER?: string; PUBLIC_FARMER_APPLICATIONS_ENABLED?: string; PUBLIC_AGENT_APPLICATIONS_ENABLED?: string; WAITLIST_ENABLED?: string; AGENT_WHATSAPP_INTAKE_ENABLED?: string; EVIDENCE_SUBMISSION_ENABLED?: string; GREENSCAPE_JOBS_ENABLED?: string; BUYER_BATCH_RELEASE_ENABLED?: string; FAC_OPERATIONS_ENABLED?: string; BOA_PAYMENTS_ENABLED?: string; PERFORMANCE_REVIEW_ENABLED?: string; ZOHO_SYNC_ENABLED?: string; NOTIFICATIONS_ENABLED?: string; ZOHO_CLIENT_ID?: string; ZOHO_CLIENT_SECRET?: string; ZOHO_REFRESH_TOKEN?: string } };
const app = new Hono<Env>();
const allowedWebOrigins = new Set(['https://faaas-web.pages.dev', 'https://faaas-web-staging.pages.dev', 'http://localhost:4321', 'http://127.0.0.1:4321']);
app.use('*', cors({ origin: origin => allowedWebOrigins.has(origin) ? origin : '', credentials: true, allowHeaders: ['Authorization', 'Content-Type', 'Idempotency-Key', 'X-Hub-Signature-256', 'X-FAaaS-CSRF'], allowMethods: ['GET', 'POST', 'PATCH', 'OPTIONS'] }));
app.use('*', async (c, next) => {
  if (c.req.method === 'GET' || c.req.method === 'HEAD' || c.req.method === 'OPTIONS') return next();
  if ((c.req.header('authorization') ?? '').startsWith('Bearer ')) return next();
  const cookieHeader = c.req.header('cookie') ?? '';
  if (!cookieHeader.split(';').some(part => part.trim().startsWith('__Host-faaas_session='))) return next();
  const origin = c.req.header('origin') ?? '';
  if (!allowedWebOrigins.has(origin) || c.req.header('x-faaas-csrf') !== '1') return c.json({ error: 'csrf_validation_failed' }, 403);
  return next();
});
const id = () => crypto.randomUUID();
const json = (v: unknown, status = 200) => Response.json(v, { status });
function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (phone.trim().startsWith('+') && digits.length >= 8 && digits.length <= 15) return digits;
  if (digits.startsWith('234') && digits.length === 13) return digits;
  if (digits.startsWith('0') && digits.length === 11) return `234${digits.slice(1)}`;
  return '';
}
function canonicalPhone(phone: string) { const number = toWhatsAppNumber(phone); return number ? `+${number}` : ''; }
const MAX_ANALYSIS_IMAGE_BYTES = 64 * 1024 * 1024;
const maskPhone = (value: unknown) => typeof value === 'string' && value.length > 5 ? `${value.slice(0,3)}\u2022\u2022\u2022\u2022${value.slice(-2)}` : null;
function stripAggregatorPrivateFields(value: any): any {
  if (Array.isArray(value)) return value.map(stripAggregatorPrivateFields);
  if (!value || typeof value !== 'object') return value;
  const blocked = new Set(['phone','farmer','farmername','farmerphone','farmersummary','internalnote','internalnotes','note','notes','summary','evidence','rawevidence','artifacts','polygons','polygonartifact','geometry','coordinates','latitude','longitude','classsummary','pins','confidence','r2key','storagekey','objectkey']);
  return Object.fromEntries(Object.entries(value).filter(([key]) => {
    const normalized = key.replace(/[_-]/g, '').toLowerCase();
    return !blocked.has(normalized) && !normalized.includes('farmer') && !normalized.includes('phone') && !normalized.includes('mobile') && !normalized.includes('evidence') && !normalized.includes('artifact') && !normalized.includes('polygon') && !normalized.includes('boundary') && !normalized.includes('geometry') && !normalized.includes('coordinate') && !normalized.includes('correction') && !normalized.includes('latitude') && !normalized.includes('longitude') && normalized !== 'lat' && normalized !== 'lng' && !normalized.endsWith('name') && !normalized.endsWith('url') && !normalized.endsWith('key');
  }).map(([key, item]) => [key, stripAggregatorPrivateFields(item)]));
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
const featureNames = ['PUBLIC_FARMER_APPLICATIONS_ENABLED','PUBLIC_AGENT_APPLICATIONS_ENABLED','WAITLIST_ENABLED','AGENT_WHATSAPP_INTAKE_ENABLED','EVIDENCE_SUBMISSION_ENABLED','GREENSCAPE_JOBS_ENABLED','BUYER_BATCH_RELEASE_ENABLED','FAC_OPERATIONS_ENABLED','BOA_PAYMENTS_ENABLED','PERFORMANCE_REVIEW_ENABLED','ZOHO_SYNC_ENABLED','NOTIFICATIONS_ENABLED'] as const;
type FeatureName = typeof featureNames[number];
async function featureEnabled(env: Env['Bindings'], name: FeatureName): Promise<boolean> {
  try {
    const override = await env.CONFIG.get(`feature:${name}`);
    if (override === 'enabled') return true;
    if (override === 'disabled') return false;
  } catch { return false; }
  return (env as any)[name] === 'true';
}
app.use('*', async (c, next) => {
  if (c.req.path.startsWith('/v1/hq/fac-') && !(await featureEnabled(c.env, 'FAC_OPERATIONS_ENABLED'))) {
    return c.json({ error: 'fac_operations_paused' }, 503);
  }
  return next();
});
async function featureStates(env: Env['Bindings']) {
  return Object.fromEntries(await Promise.all(featureNames.map(async name => [name,await featureEnabled(env,name)])));
}
export async function sendWhatsAppText(env: Env['Bindings'], phoneE164: string, text: string) {
  const accessToken = env.WHATSAPP_ACCESS_TOKEN || env.WHATSAPP_TOKEN;
  if (!accessToken || !env.WHATSAPP_PHONE_NUMBER_ID) throw new Error('whatsapp_outbound_unconfigured');
  const response = await fetch(`https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: 'POST', headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to: phoneE164.replace('+',''), type: 'text', text: { preview_url: false, body: text.slice(0, 4000) } })
  });
  const result: any = await response.json().catch(() => ({}));
  if (!response.ok) {
    const providerError = result?.error;
    const providerCode = providerError?.code;
    const providerSubcode = providerError?.error_subcode;
    const safeCode = `whatsapp_send_failed_${response.status}${typeof providerCode === 'number' ? `_${providerCode}` : ''}${typeof providerSubcode === 'number' ? `_${providerSubcode}` : ''}`;
    const providerType = typeof providerError?.type === 'string' && /^[A-Za-z][A-Za-z0-9_.-]{0,79}$/.test(providerError.type)
      ? providerError.type
      : undefined;
    const fbtraceId = typeof providerError?.fbtrace_id === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(providerError.fbtrace_id)
      ? providerError.fbtrace_id
      : undefined;
    console.error('WhatsApp Cloud API outbound request failed', {
      status: response.status,
      code: typeof providerCode === 'number' ? providerCode : undefined,
      subcode: typeof providerSubcode === 'number' ? providerSubcode : undefined,
      type: providerType,
      fbtrace_id: fbtraceId
    });
    const identity = await env.DB.prepare("SELECT agent_id FROM whatsapp_identities WHERE phone_e164=? AND status='linked'").bind(phoneE164).first<any>().catch(() => null);
    await env.DB.prepare("INSERT INTO whatsapp_outbound_messages(id,provider_message_id,agent_id,phone_e164,purpose,status,error_code) VALUES(?,?,?,?,?,'failed',?)")
      .bind(id(), null, identity?.agent_id ?? null, phoneE164, 'agent_conversation', safeCode).run().catch(() => {});
    throw new Error(safeCode);
  }
  const providerId = result?.messages?.[0]?.id ?? null;
  const identity = await env.DB.prepare("SELECT agent_id FROM whatsapp_identities WHERE phone_e164=? AND status='linked'").bind(phoneE164).first<any>();
  await env.DB.prepare("INSERT INTO whatsapp_outbound_messages(id,provider_message_id,agent_id,phone_e164,purpose,status) VALUES(?,?,?,?,?,'sent')").bind(id(),providerId,identity?.agent_id ?? null,phoneE164,'agent_conversation').run();
  return providerId;
}
async function notifyAgentEvidenceDecision(env: Env['Bindings'], agentId: string, packageId: string, text: string) {
  if (!(await featureEnabled(env,'NOTIFICATIONS_ENABLED'))) {
    await writeSync(env,'whatsapp','evidence_package',packageId,'disabled','Notifications are paused by Main Office');
    return 'disabled';
  }
  const identity = await env.DB.prepare("SELECT phone_e164 FROM whatsapp_identities WHERE agent_id=? AND status='linked'").bind(agentId).first<any>();
  if (!identity) {
    await writeSync(env,'whatsapp','evidence_package',packageId,'disabled','Agent WhatsApp is not linked');
    return 'disabled';
  }
  const recent = await env.DB.prepare("SELECT received_at FROM whatsapp_messages WHERE agent_id=? AND status='processed' ORDER BY received_at DESC LIMIT 1").bind(agentId).first<any>();
  if (!recent || Date.now() - Date.parse(recent.received_at) > 24 * 60 * 60 * 1000) {
    await writeSync(env,'whatsapp','evidence_package',packageId,'pending','Approved outside-window review template is not configured');
    return 'template_required';
  }
  try {
    await sendWhatsAppText(env,identity.phone_e164,text);
    await writeSync(env,'whatsapp','evidence_package',packageId,'completed',null);
    return 'sent';
  } catch {
    await writeSync(env,'whatsapp','evidence_package',packageId,'failed','WhatsApp review notification delivery failed');
    return 'failed';
  }
}
function whatsappMessageText(message: any): string {
  if (message?.type === 'text') return String(message.text?.body ?? '').trim();
  if (message?.type === 'interactive') return String(message.interactive?.button_reply?.id ?? message.interactive?.list_reply?.id ?? message.interactive?.button_reply?.title ?? message.interactive?.list_reply?.title ?? '').trim();
  if (message?.type === 'button') return String(message.button?.text ?? message.button?.payload ?? '').trim();
  return '';
}
function whatsappTaskMatches(task: any, agent: any) {
  return task?.agentId === agent.unique_agent_id || task?.assignedAgent === agent.name || task?.agentName === agent.name;
}
async function loadWhatsAppTasks(db: D1Database, agent: any) {
  const rows = await db.prepare("SELECT id,value_json FROM app_records WHERE collection='tasks' ORDER BY created_at DESC LIMIT 500").all<any>();
  return (rows.results ?? []).flatMap((row: any) => {
    try {
      const value = JSON.parse(row.value_json);
      return whatsappTaskMatches(value, agent) && value.done !== true && value.status !== 'cancelled' ? [{ id: row.id, ...value }] : [];
    } catch { return []; }
  }).slice(0,10);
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
  const cookies = Object.fromEntries((c.req.header('cookie') ?? '').split(';').map((part: string) => { const index = part.indexOf('='); return index < 0 ? ['', ''] : [part.slice(0, index).trim(), part.slice(index + 1).trim()]; }));
  const token = header.startsWith('Bearer ') ? header.slice(7) : (cookies['__Host-faaas_session'] ?? '');
  if (!token || token.length > 128) return null;
  const tokenHash = await sha256(token), now = new Date().toISOString();
  const hq = await c.env.DB.prepare('SELECT u.id,u.email,u.role,NULL AS agent_id FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1').bind(tokenHash, now).first();
  if (hq) return hq;
  const agent = await c.env.DB.prepare('SELECT u.id,u.email,\'agent\' AS role,u.agent_id FROM agent_sessions s JOIN agent_auth_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1').bind(tokenHash, now).first();
  if (agent) return agent;
  const aggregator = await c.env.DB.prepare('SELECT u.id,u.email,\'aggregator\' AS role,u.aggregator_id FROM aggregator_sessions s JOIN aggregator_auth_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1').bind(tokenHash, now).first();
  if (aggregator) return aggregator;
  const fac = await c.env.DB.prepare('SELECT u.id,u.email,u.role,u.fac_id FROM fac_sessions s JOIN fac_auth_users u ON u.id=s.user_id JOIN fac_organizations o ON o.id=u.fac_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1 AND o.status=\'approved\'').bind(tokenHash, now).first();
  if (fac) return { ...(fac as any), role: 'fac', fac_role: (fac as any).role };
  return null;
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
  const facUser = hqUser || agentUser || aggregatorUser ? null : await c.env.DB.prepare("SELECT u.id,u.email,'fac' AS role,u.fac_id,u.role AS fac_role,u.password_salt,u.password_hash FROM fac_auth_users u JOIN fac_organizations o ON o.id=u.fac_id WHERE u.email=? COLLATE NOCASE AND u.active=1 AND o.status='approved'").bind(email).first<any>();
  const user = hqUser ?? agentUser ?? aggregatorUser ?? facUser;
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
  else if (user.role === 'fac') await c.env.DB.prepare('INSERT INTO fac_sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(tokenHash, user.id, expires).run();
  else await c.env.DB.prepare('INSERT INTO app_sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(tokenHash, user.id, expires).run();
  const cookieName = '__Host-faaas_session';
  const cookieSession = user.role === 'agent' || user.role === 'fac' || (body?.session_mode === 'cookie' && Boolean(cookieName));
  if (cookieSession) c.header('Set-Cookie', `${cookieName}=${token}; Path=/; Max-Age=28800; HttpOnly; Secure; SameSite=None`);
  const account = { id: user.id, email: user.email, role: user.role, agent_id: user.agent_id ?? null, aggregator_id: user.aggregator_id ?? null, fac_id: user.fac_id ?? null, fac_role: user.fac_role ?? null };
  return cookieSession ? c.json({ expires_at: expires, user: account }) : c.json({ token, expires_at: expires, user: account });
});
app.get('/auth/me', async c => {
  const user = await sessionUser(c);
  return user ? c.json({ user }) : c.json({ error: 'unauthorized' }, 401);
});
app.post('/auth/logout', async c => {
  const header = c.req.header('authorization') ?? '';
  const cookiePair = (c.req.header('cookie') ?? '').split(';').map((part: string) => part.trim()).find((part: string) => part.startsWith('__Host-faaas_session=')) ?? '';
  const cookieName = cookiePair ? cookiePair.slice(0, cookiePair.indexOf('=')) : '';
  const cookieToken = cookiePair ? cookiePair.slice(cookiePair.indexOf('=') + 1) : '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : cookieToken;
  if (token) {
    const tokenHash = await sha256(token);
    await c.env.DB.batch([
      c.env.DB.prepare('DELETE FROM app_sessions WHERE token_hash=?').bind(tokenHash),
      c.env.DB.prepare('DELETE FROM agent_sessions WHERE token_hash=?').bind(tokenHash),
      c.env.DB.prepare('DELETE FROM aggregator_sessions WHERE token_hash=?').bind(tokenHash),
      c.env.DB.prepare('DELETE FROM fac_sessions WHERE token_hash=?').bind(tokenHash),
    ]);
  }
  if (cookieName) c.header('Set-Cookie', '__Host-faaas_session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None');
  return c.json({ ok: true });
});

const agentResetMessage = 'If an active agent account matches that email, password reset instructions will be sent shortly.';
app.post('/auth/agent/password-reset/request', async c => {
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return c.json({ error: 'invalid_email', message: 'Enter the email address used for your agent account.' }, 400);
  if (!c.env.RESEND_API_KEY || !c.env.RESET_EMAIL_FROM || !c.env.PUBLIC_WEB_URL) return c.json({ error: 'password_reset_unavailable', message: 'Password reset email is temporarily unavailable. Contact FAaaS Main Office for help.' }, 503);
  const ip = c.req.header('cf-connecting-ip') ?? 'unknown';
  for (const key of [await sha256(`agent-reset-ip:${ip}`), await sha256(`agent-reset-email:${email}`)]) {
    const row = await c.env.DB.prepare(`INSERT INTO agent_password_reset_limits(limiter_key,request_count,window_started_at) VALUES(?,1,CURRENT_TIMESTAMP)
      ON CONFLICT(limiter_key) DO UPDATE SET request_count=CASE WHEN datetime(window_started_at,'+1 hour')<=datetime('now') THEN 1 ELSE request_count+1 END,
      window_started_at=CASE WHEN datetime(window_started_at,'+1 hour')<=datetime('now') THEN CURRENT_TIMESTAMP ELSE window_started_at END RETURNING request_count`).bind(key).first<any>();
    if (Number(row?.request_count ?? 0) > 5) return c.json({ error: 'too_many_requests', message: 'Too many reset requests. Wait an hour and try again.' }, 429);
  }
  const account = await c.env.DB.prepare('SELECT id,agent_id FROM agent_auth_users WHERE email=? COLLATE NOCASE AND active=1').bind(email).first<any>();
  if (!account) return c.json({ message: agentResetMessage }, 202);
  const raw = toB64Url(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256(raw), resetId = id(), expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM agent_password_resets WHERE user_id=? AND consumed_at IS NULL').bind(account.id),
    c.env.DB.prepare('INSERT INTO agent_password_resets(id,user_id,token_hash,expires_at) VALUES(?,?,?,?)').bind(resetId, account.id, tokenHash, expires)
  ]);
  const resetUrl = `${c.env.PUBLIC_WEB_URL.replace(/\/$/, '')}/agent/reset-password/?token=${encodeURIComponent(raw)}`;
  const textBody = `A password reset was requested for your FAaaS agent account. This link expires in 30 minutes: ${resetUrl}\n\nIf you did not request this, you can ignore this email.`;
  let emailSent = false;
  try {
    const emailResponse = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${c.env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: c.env.RESET_EMAIL_FROM, to: [email], subject: 'Reset your FAaaS agent password', text: textBody, html: `<p>A password reset was requested for your FAaaS agent account.</p><p><a href="${resetUrl}">Reset your password</a></p><p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>` }) });
    emailSent = emailResponse.ok;
  } catch { emailSent = false; }
  if (!emailSent) {
    await c.env.DB.prepare('DELETE FROM agent_password_resets WHERE id=?').bind(resetId).run();
    return c.json({ message: agentResetMessage }, 202);
  }
  return c.json({ message: agentResetMessage }, 202);
});

app.post('/auth/agent/password-reset/complete', async c => {
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const token = typeof body?.token === 'string' ? body.token : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (token.length < 40 || token.length > 128 || password.length < 14 || password.length > 1024) return c.json({ error: 'invalid_reset', message: 'Use a valid reset link and a password with at least 14 characters.' }, 400);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const hash = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256));
  const tokenHash = await sha256(token), saltText = toB64Url(salt), hashText = toB64Url(hash), now = new Date().toISOString();
  const result = await c.env.DB.batch([
    c.env.DB.prepare(`UPDATE agent_auth_users SET password_salt=?,password_hash=?,updated_at=CURRENT_TIMESTAMP
      WHERE id=(SELECT user_id FROM agent_password_resets WHERE token_hash=? AND consumed_at IS NULL AND expires_at>?) AND active=1`).bind(saltText, hashText, tokenHash, now),
    c.env.DB.prepare('DELETE FROM agent_sessions WHERE user_id=(SELECT user_id FROM agent_password_resets WHERE token_hash=?)').bind(tokenHash),
    c.env.DB.prepare('UPDATE agent_password_resets SET consumed_at=CURRENT_TIMESTAMP WHERE token_hash=? AND consumed_at IS NULL AND expires_at>?').bind(tokenHash, now)
  ]);
  if (!Number(result[0]?.meta?.changes ?? 0)) return c.json({ error: 'invalid_reset', message: 'This reset link is invalid, expired, or already used. Request a new one.' }, 400);
  const resetUser = await c.env.DB.prepare('SELECT u.id,u.email,u.agent_id FROM agent_auth_users u JOIN agent_password_resets r ON r.user_id=u.id WHERE r.token_hash=?').bind(tokenHash).first<any>();
  await writeAudit(c.env.DB, { id: resetUser.id, email: resetUser.email, role: 'agent', agent_id: resetUser.agent_id }, 'agent.password_reset', 'agent', resetUser.agent_id, {});
  c.header('Set-Cookie', '__Host-faaas_session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None');
  return c.json({ ok: true, message: 'Password updated. Sign in with your new password.' });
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

const facRoleNames = new Set(['fac_admin','operations_manager','field_supervisor','storekeeper','aggregation_officer','finance_officer','viewer']);
const facInventoryRoles = new Set(['fac_admin','operations_manager','storekeeper']);
const facFieldRoles = new Set(['fac_admin','operations_manager','field_supervisor']);
const facAggregationRoles = new Set(['fac_admin','operations_manager','field_supervisor','aggregation_officer']);
const facSalesRoles = new Set(['fac_admin','operations_manager','finance_officer']);
const facPerformanceReadRoles = new Set(['fac_admin','operations_manager','field_supervisor']);
const facOrgStatuses = new Set(['draft','submitted','under_review','approved','suspended','rejected']);
const facPipelineStatuses = new Set(['presented','screening','verified','submitted_to_boa','approved','rejected','waitlisted','withdrawn']);
const safeStringList = (value: unknown, maxItems = 30, maxLength = 160) => Array.isArray(value)
  ? value.filter((item): item is string => typeof item === 'string').map(item => item.trim().slice(0,maxLength)).filter(Boolean).slice(0,maxItems)
  : [];

app.post('/v1/fac-applications', async c => {
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({ error:'fac_operations_paused',message:'FAC onboarding is not open yet. Contact FAaaS Main Office.' },503);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error:'invalid_json' },400); }
  const companyName = typeof body?.company_name === 'string' ? body.company_name.trim().slice(0,160) : '';
  const legalName = typeof body?.legal_name === 'string' ? body.legal_name.trim().slice(0,180) : '';
  const registrationNumber = typeof body?.registration_number === 'string' ? body.registration_number.trim().slice(0,80) : '';
  const directors = safeStringList(body?.directors,20,120);
  const coverage = safeStringList(body?.coverage,100,180);
  const warehouses = safeStringList(body?.warehouse_points,30,180);
  const fieldTeam = Array.isArray(body?.field_team) ? body.field_team.filter((item:any) => item && typeof item === 'object').slice(0,100).map((item:any) => ({ name:typeof item.name==='string'?item.name.trim().slice(0,120):'', role:typeof item.role==='string'?item.role.trim().slice(0,80):'', agent_id:typeof item.agent_id==='string'?item.agent_id.trim().slice(0,80):null })) : [];
  const authorizedUsersInput = body?.authorized_users === undefined ? [] : body.authorized_users;
  if (!Array.isArray(authorizedUsersInput) || authorizedUsersInput.length > 10) return c.json({ error:'invalid_authorized_users',message:'Provide no more than 10 authorized contacts.' },400);
  const authorizedUsers = [];
  for (const person of authorizedUsersInput) {
    if (!person || typeof person !== 'object' || Array.isArray(person)) return c.json({ error:'invalid_authorized_users',message:'Each authorized contact must include a name, valid email, and supported FAC role.' },400);
    const name = typeof person.name==='string' ? person.name.trim().slice(0,120) : '';
    const email = typeof person.email==='string' ? person.email.trim().toLowerCase() : '';
    const role = typeof person.role==='string' ? person.role : '';
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254 || !facRoleNames.has(role)) return c.json({ error:'invalid_authorized_users',message:'Each authorized contact must include a name, valid email, and supported FAC role.' },400);
    authorizedUsers.push({ name,email,role });
  }
  const reportedBoaInput = body?.boa_accreditation_status ?? 'not_recorded';
  if (typeof reportedBoaInput!=='string' || !['not_recorded','pending','recognized','not_recognized','expired'].includes(reportedBoaInput)) return c.json({ error:'invalid_boa_accreditation_status' },400);
  const reportedBoaStatus = reportedBoaInput==='not_recorded' ? 'not_provided' : reportedBoaInput;
  const logistics = body?.logistics_capacity && typeof body.logistics_capacity==='object' && !Array.isArray(body.logistics_capacity) ? body.logistics_capacity : {};
  const bankInput = body?.bank_readiness && typeof body.bank_readiness==='object' && !Array.isArray(body.bank_readiness) ? body.bank_readiness : {};
  const bankReadiness = { account_ready:bankInput.account_ready===true, account_name_match:['matched','pending','issue','not_checked'].includes(bankInput.account_name_match)?bankInput.account_name_match:'not_checked', last_four:typeof bankInput.last_four==='string'&&/^\d{4}$/.test(bankInput.last_four)?bankInput.last_four:null };
  const docs = safeStringList(body?.supporting_documents,30,80).filter((item:string) => ['company_registration','director_id','warehouse','logistics','bank_readiness','boa_accreditation','other'].includes(item));
  if (!companyName || !legalName || !registrationNumber || !coverage.length) return c.json({ error:'invalid_fac_application',message:'Company name, legal name, registration number, and at least one coverage area are required.' },400);
  const ip = c.req.header('cf-connecting-ip') ?? 'unknown';
  const limiterKey = await sha256(`fac-application:${ip}`);
  const limit = await c.env.DB.prepare(`INSERT INTO agent_application_rate_limits(key,count,window_started_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN datetime(window_started_at,'+1 hour')<=datetime('now') THEN 1 ELSE count+1 END,window_started_at=CASE WHEN datetime(window_started_at,'+1 hour')<=datetime('now') THEN excluded.window_started_at ELSE window_started_at END RETURNING count`).bind(limiterKey,new Date().toISOString()).first<any>();
  if (Number(limit?.count ?? 0)>5) return c.json({ error:'too_many_requests',message:'Too many applications from this connection. Try again later.' },429);
  const organizationId = id(), now = new Date().toISOString();
  await c.env.DB.prepare(`INSERT INTO fac_organizations(id,company_name,legal_name,registration_number,directors_json,coverage_json,warehouse_points_json,logistics_capacity_json,field_team_json,authorized_users_json,bank_readiness_json,supporting_documents_json,reported_boa_accreditation_status,status,created_at,updated_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,'submitted',?,?)`).bind(organizationId,companyName,legalName,registrationNumber,JSON.stringify(directors),JSON.stringify(coverage),JSON.stringify(warehouses),JSON.stringify(logistics),JSON.stringify(fieldTeam),JSON.stringify(authorizedUsers),JSON.stringify(bankReadiness),JSON.stringify(docs),reportedBoaStatus,now,now).run();
  await writeAudit(c.env.DB,{id:'public-fac-application',email:'public-application'},'fac.application_submitted','fac_organization',organizationId,{ status:'submitted' });
  return c.json({ application_id:organizationId,status:'submitted',message:'Application received for Main Office review.' },201);
});

app.get('/v1/hq/fac-organizations', async c => {
  const user = await sessionUser(c);
  if (!user || user.role!=='hq') return c.json({ error:'unauthorized' },401);
  const rows = await c.env.DB.prepare(`SELECT id,company_name,legal_name,registration_number,directors_json,coverage_json,warehouse_points_json,logistics_capacity_json,field_team_json,authorized_users_json,bank_readiness_json,supporting_documents_json,boa_accreditation_status,reported_boa_accreditation_status,status,review_reason,created_at,updated_at,reviewed_by,reviewed_at FROM fac_organizations ORDER BY updated_at DESC LIMIT 500`).all<any>();
  return c.json({ organizations:(rows.results ?? []).map((row:any)=>({ ...row,directors:JSON.parse(row.directors_json||'[]'),coverage:JSON.parse(row.coverage_json||'[]'),warehouse_points:JSON.parse(row.warehouse_points_json||'[]'),logistics_capacity:JSON.parse(row.logistics_capacity_json||'{}'),field_team:JSON.parse(row.field_team_json||'[]'),authorized_users:JSON.parse(row.authorized_users_json||'[]'),bank_readiness:JSON.parse(row.bank_readiness_json||'{}'),supporting_documents:JSON.parse(row.supporting_documents_json||'[]') })) });
});

app.patch('/v1/hq/fac-organizations/:fac_id/status', async c => {
  const user = await sessionUser(c);
  if (!user || user.role!=='hq') return c.json({ error:'unauthorized' },401);
  let body:any; try { body=await c.req.json(); } catch { return c.json({ error:'invalid_json' },400); }
  const nextStatus = typeof body?.status==='string' ? body.status : '';
  const reason = typeof body?.reason==='string' ? body.reason.trim().slice(0,500) : '';
  if (!facOrgStatuses.has(nextStatus)) return c.json({ error:'invalid_status' },400);
  if (['rejected','suspended'].includes(nextStatus) && reason.length<10) return c.json({ error:'reason_required',message:'Add a reason of at least 10 characters.' },400);
  const org = await c.env.DB.prepare('SELECT id,status FROM fac_organizations WHERE id=?').bind(c.req.param('fac_id')).first<any>();
  if (!org) return c.json({ error:'fac_not_found' },404);
  const transitions:Record<string,string[]> = { draft:['submitted','rejected'],submitted:['under_review','rejected'],under_review:['approved','rejected','submitted'],approved:['suspended'],suspended:['approved','rejected'],rejected:['under_review'] };
  if (nextStatus!==org.status && !transitions[org.status]?.includes(nextStatus)) return c.json({ error:'invalid_transition',message:`FAC status cannot move from ${org.status} to ${nextStatus}.` },409);
  const now = new Date().toISOString();
  await c.env.DB.prepare('UPDATE fac_organizations SET status=?,review_reason=?,reviewed_by=?,reviewed_at=?,updated_at=? WHERE id=?').bind(nextStatus,reason||null,user.id,now,now,org.id).run();
  await writeAudit(c.env.DB,user,'fac.status_changed','fac_organization',org.id,{ from:org.status,to:nextStatus,reason:reason||null });
  return c.json({ fac_id:org.id,status:nextStatus });
});

app.post('/v1/hq/fac-organizations/:fac_id/credentials', async c => {
  const user = await sessionUser(c);
  if (!user || user.role!=='hq') return c.json({ error:'unauthorized' },401);
  let body:any; try { body=await c.req.json(); } catch { return c.json({ error:'invalid_json' },400); }
  const email = typeof body?.email==='string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password==='string' ? body.password : '';
  const role = typeof body?.role==='string' ? body.role : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||password.length<14||password.length>1024||!facRoleNames.has(role)) return c.json({ error:'invalid_credentials',message:'Enter a valid email, a password with at least 14 characters, and a supported FAC role.' },400);
  const org = await c.env.DB.prepare('SELECT id,status FROM fac_organizations WHERE id=?').bind(c.req.param('fac_id')).first<any>();
  if (!org) return c.json({ error:'fac_not_found' },404);
  if (org.status!=='approved') return c.json({ error:'fac_not_approved',message:'Only an approved FAC can receive portal credentials.' },409);
  const existing = await c.env.DB.prepare('SELECT id,fac_id FROM fac_auth_users WHERE email=? COLLATE NOCASE').bind(email).first<any>();
  if (existing && existing.fac_id!==org.id) return c.json({ error:'email_in_use' },409);
  const salt=crypto.getRandomValues(new Uint8Array(16));
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const hash=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:100000},key,256));
  const accountId=existing?.id??id();
  await c.env.DB.batch([
    c.env.DB.prepare(`INSERT INTO fac_auth_users(id,email,fac_id,role,password_salt,password_hash,active) VALUES(?,?,?,?,?,?,1) ON CONFLICT(email) DO UPDATE SET role=excluded.role,password_salt=excluded.password_salt,password_hash=excluded.password_hash,active=1,updated_at=CURRENT_TIMESTAMP`).bind(accountId,email,org.id,role,toB64Url(salt),toB64Url(hash)),
    c.env.DB.prepare('DELETE FROM fac_sessions WHERE user_id=?').bind(accountId)
  ]);
  await writeAudit(c.env.DB,user,existing?'fac.credentials_reset':'fac.credentials_created','fac_organization',org.id,{ email,role });
  return c.json({ fac_id:org.id,email,role,status:existing?'credentials_reset':'credentials_created' },existing?200:201);
});

app.get('/v1/hq/fac-cohorts', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='hq') return c.json({ error:'unauthorized' },401);
  const facId=c.req.query('fac_id');
  const rows=facId
    ? await c.env.DB.prepare('SELECT * FROM fac_cohorts WHERE fac_id=? ORDER BY updated_at DESC LIMIT 500').bind(facId).all<any>()
    : await c.env.DB.prepare('SELECT * FROM fac_cohorts ORDER BY updated_at DESC LIMIT 500').all<any>();
  return c.json({ cohorts:(rows.results??[]).map((row:any)=>({ ...row,communities:JSON.parse(row.communities_json||'[]'),input_package:JSON.parse(row.input_package_json||'{}'),approved_fees:JSON.parse(row.approved_fees_json||'[]'),eligible_sale_routes:JSON.parse(row.eligible_sale_routes_json||'[]'),aggregation_centres:JSON.parse(row.aggregation_centres_json||'[]') })) });
});

app.get('/v1/hq/fac-pipeline', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='hq') return c.json({error:'unauthorized'},401);
  const facId=c.req.query('fac_id');
  const rows=facId
    ? await c.env.DB.prepare('SELECT p.id,p.fac_id,p.cohort_id,p.farmer_id,p.profile_json,p.presentation_source,p.afan_chapter,p.presenting_officer,p.agent_id,p.proposed_hectares,p.agreement_status,p.consent_status,p.status,p.verification_status,p.duplicate_flags_json,p.boa_decision_reference,p.review_reason,p.created_at,c.programme_name,c.crop FROM fac_farmer_pipeline p JOIN fac_cohorts c ON c.id=p.cohort_id WHERE p.fac_id=? ORDER BY p.updated_at DESC LIMIT 500').bind(facId).all<any>()
    : await c.env.DB.prepare('SELECT p.id,p.fac_id,p.cohort_id,p.farmer_id,p.profile_json,p.presentation_source,p.afan_chapter,p.presenting_officer,p.agent_id,p.proposed_hectares,p.agreement_status,p.consent_status,p.status,p.verification_status,p.duplicate_flags_json,p.boa_decision_reference,p.review_reason,p.created_at,c.programme_name,c.crop FROM fac_farmer_pipeline p JOIN fac_cohorts c ON c.id=p.cohort_id ORDER BY p.updated_at DESC LIMIT 500').all<any>();
  return c.json({pipeline:(rows.results??[]).map((row:any)=>({...row,profile:JSON.parse(row.profile_json||'{}'),duplicate_flags:JSON.parse(row.duplicate_flags_json||'[]')}))});
});

app.get('/v1/hq/fac-allocations', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='hq') return c.json({error:'unauthorized'},401);
  const facId=c.req.query('fac_id');
  const rows=facId
    ? await c.env.DB.prepare('SELECT a.*,o.company_name,p.profile_json,c.programme_name,c.crop FROM fac_allocations a JOIN fac_organizations o ON o.id=a.fac_id JOIN fac_farmer_pipeline p ON p.id=a.pipeline_id JOIN fac_cohorts c ON c.id=a.cohort_id WHERE a.fac_id=? ORDER BY a.updated_at DESC LIMIT 500').bind(facId).all<any>()
    : await c.env.DB.prepare('SELECT a.*,o.company_name,p.profile_json,c.programme_name,c.crop FROM fac_allocations a JOIN fac_organizations o ON o.id=a.fac_id JOIN fac_farmer_pipeline p ON p.id=a.pipeline_id JOIN fac_cohorts c ON c.id=a.cohort_id ORDER BY a.updated_at DESC LIMIT 500').all<any>();
  const allocations=(rows.results??[]).map((row:any)=>({...row,farmer:JSON.parse(row.profile_json||'{}'),input_package:JSON.parse(row.input_package_json||'{}'),conditions:JSON.parse(row.conditions_json||'[]')}));
  const ids=allocations.map((row:any)=>row.id);
  const inputLines:any[]=[];
  for (let offset=0;offset<ids.length;offset+=80) { const chunk=ids.slice(offset,offset+80); const page=await c.env.DB.prepare(`SELECT l.id,l.allocation_id,l.item_id,l.approved_quantity,i.item_name,i.unit FROM fac_allocation_inputs l JOIN fac_inventory_items i ON i.id=l.item_id WHERE l.allocation_id IN (${chunk.map(()=>'?').join(',')})`).bind(...chunk).all<any>(); inputLines.push(...(page.results??[])); }
  const linesByAllocation=new Map<string,any[]>(); for (const line of inputLines) { const list=linesByAllocation.get(line.allocation_id)||[]; list.push(line); linesByAllocation.set(line.allocation_id,list); }
  return c.json({allocations:allocations.map((row:any)=>({...row,input_lines:linesByAllocation.get(row.id)||[]}))});
});

app.post('/v1/hq/fac-cohorts', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='hq') return c.json({ error:'unauthorized' },401);
  let body:any; try { body=await c.req.json(); } catch { return c.json({ error:'invalid_json' },400); }
  const facId=typeof body?.fac_id==='string'?body.fac_id:'';
  const programme=typeof body?.programme_name==='string'?body.programme_name.trim().slice(0,160):'';
  const season=typeof body?.season==='string'?body.season.trim().slice(0,80):'';
  const crop=typeof body?.crop==='string'?body.crop.trim().slice(0,80):'';
  const termsVersion=typeof body?.terms_version==='string'?body.terms_version.trim().slice(0,80):'';
  const farmers=Number(body?.farmer_target??0), hectares=Number(body?.hectare_target??0);
  const gmp=body?.gmp_eligible===true, floor=body?.gmp_floor_price==null||body.gmp_floor_price===''?null:Number(body.gmp_floor_price);
  const interest=body?.interest_rate==null||body.interest_rate===''?null:Number(body.interest_rate);
  if (!facId||!programme||!season||!crop||!termsVersion||!Number.isInteger(farmers)||farmers<0||!Number.isFinite(hectares)||hectares<0||(interest!==null&&(!Number.isFinite(interest)||interest<0))||(gmp&&(floor===null||!Number.isFinite(floor)||floor<=0))) return c.json({ error:'invalid_cohort',message:'Programme, season, crop, terms version, and valid farmer/hectare targets are required. A GMP price is required only when eligibility is confirmed.' },400);
  const org=await c.env.DB.prepare("SELECT id,status FROM fac_organizations WHERE id=? AND status='approved'").bind(facId).first<any>();
  if (!org) return c.json({ error:'approved_fac_required' },409);
  const cohortId=id();
  await c.env.DB.prepare(`INSERT INTO fac_cohorts(id,fac_id,programme_name,season,crop,communities_json,farmer_target,hectare_target,input_package_json,interest_rate,approved_fees_json,repayment_due_date,eligible_sale_routes_json,gmp_eligible,gmp_floor_price,aggregation_centres_json,settlement_route,terms_version,boa_approval_reference,status,created_by)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'draft',?)`).bind(cohortId,facId,programme,season,crop,JSON.stringify(safeStringList(body?.communities,100,180)),farmers,hectares,JSON.stringify(body?.input_package&&typeof body.input_package==='object'&&!Array.isArray(body.input_package)?body.input_package:{}),interest,JSON.stringify(Array.isArray(body?.approved_fees)?body.approved_fees:[]),typeof body?.repayment_due_date==='string'?body.repayment_due_date:null,JSON.stringify(safeStringList(body?.eligible_sale_routes,20,80)),gmp?1:0,gmp?floor:null,JSON.stringify(safeStringList(body?.aggregation_centres,30,180)),typeof body?.settlement_route==='string'?body.settlement_route.slice(0,80):null,termsVersion,typeof body?.boa_approval_reference==='string'?body.boa_approval_reference.slice(0,120):null,user.id).run();
  await writeAudit(c.env.DB,user,'fac.cohort_created','fac_cohort',cohortId,{ fac_id:facId,season,crop,terms_version:termsVersion,gmp_eligible:gmp });
  return c.json({ cohort_id:cohortId,status:'draft' },201);
});

app.patch('/v1/hq/fac-cohorts/:cohort_id/status', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='hq') return c.json({ error:'unauthorized' },401);
  let body:any; try { body=await c.req.json(); } catch { return c.json({ error:'invalid_json' },400); }
  if (!['draft','active','paused','closed'].includes(body?.status)) return c.json({ error:'invalid_status' },400);
  const cohort=await c.env.DB.prepare('SELECT id,fac_id,status FROM fac_cohorts WHERE id=?').bind(c.req.param('cohort_id')).first<any>();
  if (!cohort) return c.json({ error:'cohort_not_found' },404);
  if (cohort.status==='closed'&&body.status!=='closed') return c.json({ error:'cohort_closed' },409);
  if (body.status==='active') {
    const org=await c.env.DB.prepare("SELECT id FROM fac_organizations WHERE id=? AND status='approved'").bind(cohort.fac_id).first<any>();
    if (!org) return c.json({ error:'approved_fac_required' },409);
  }
  await c.env.DB.prepare('UPDATE fac_cohorts SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(body.status,cohort.id).run();
  await writeAudit(c.env.DB,user,'fac.cohort_status_changed','fac_cohort',cohort.id,{from:cohort.status,to:body.status});
  return c.json({cohort_id:cohort.id,status:body.status});
});

app.get('/fac/dashboard', async c => {
  const user=await sessionUser(c);
  if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused',message:'FAC operations access is paused by Main Office.'},503);
  const org=await c.env.DB.prepare("SELECT id,company_name,legal_name,status,boa_accreditation_status,coverage_json FROM fac_organizations WHERE id=? AND status='approved'").bind(user.fac_id).first<any>();
  if (!org) return c.json({error:'fac_not_approved'},403);
  const [cohortRows,pipelineRows,allocationRows,harvestSummary,forecastSummary]=await Promise.all([
    c.env.DB.prepare('SELECT id,programme_name,season,crop,communities_json,farmer_target,hectare_target,input_package_json,interest_rate,approved_fees_json,status,terms_version,gmp_eligible,gmp_floor_price,repayment_due_date,eligible_sale_routes_json,aggregation_centres_json,settlement_route FROM fac_cohorts WHERE fac_id=? ORDER BY updated_at DESC LIMIT 200').bind(user.fac_id).all<any>(),
    c.env.DB.prepare(`SELECT p.id,p.cohort_id,p.farmer_id,p.profile_json,p.presentation_source,p.afan_chapter,p.presenting_officer,p.agent_id,p.proposed_hectares,p.agreement_status,p.consent_status,p.status,p.verification_status,p.duplicate_flags_json,p.boa_decision_reference,p.created_at,p.updated_at,c.programme_name,c.crop,a.id AS allocation_id FROM fac_farmer_pipeline p JOIN fac_cohorts c ON c.id=p.cohort_id AND c.fac_id=p.fac_id LEFT JOIN fac_allocations a ON a.pipeline_id=p.id WHERE p.fac_id=? ORDER BY p.updated_at DESC LIMIT 500`).bind(user.fac_id).all<any>(),
    c.env.DB.prepare(`SELECT a.id,a.cohort_id,a.pipeline_id,a.approved_hectares,a.financing_value,a.repayment_obligation,a.repayment_due_date,a.boa_approval_reference,a.conditions_json,a.status,c.programme_name,c.crop FROM fac_allocations a JOIN fac_cohorts c ON c.id=a.cohort_id WHERE a.fac_id=? ORDER BY a.updated_at DESC LIMIT 500`).bind(user.fac_id).all<any>(),
    c.env.DB.prepare(`SELECT COUNT(*) AS receipt_count,COALESCE(SUM(r.accepted_quantity_kg),0) AS accepted_harvest_kg,COALESCE(SUM(r.rejected_quantity_kg),0) AS rejected_harvest_kg FROM fac_warehouse_receipts r WHERE r.fac_id=?`).bind(user.fac_id).first<any>(),
    c.env.DB.prepare(`SELECT COALESCE(SUM(o.expected_yield_min_kg),0) AS expected_harvest_min_kg,COALESCE(SUM(o.expected_yield_max_kg),0) AS expected_harvest_max_kg FROM fac_crop_observations o WHERE o.fac_id=? AND o.id=(SELECT latest.id FROM fac_crop_observations latest WHERE latest.fac_id=o.fac_id AND latest.pipeline_id=o.pipeline_id ORDER BY latest.created_at DESC,latest.id DESC LIMIT 1)`).bind(user.fac_id).first<any>()
  ]);
  const cohorts=(cohortRows.results??[]).map((row:any)=>({...row,communities:JSON.parse(row.communities_json||'[]')}));
  const pipeline=(pipelineRows.results??[]).map((row:any)=>({...row,profile:JSON.parse(row.profile_json||'{}'),duplicate_flags:JSON.parse(row.duplicate_flags_json||'[]')}));
  const allocations=allocationRows.results??[];
  const allocationIds=allocations.map((row:any)=>row.id); const inputRows:any[]=[];
  for (let offset=0;offset<allocationIds.length;offset+=80) { const chunk=allocationIds.slice(offset,offset+80); const page=await c.env.DB.prepare(`SELECT l.id,l.allocation_id,l.item_id,l.approved_quantity,i.item_name,i.unit FROM fac_allocation_inputs l JOIN fac_inventory_items i ON i.id=l.item_id WHERE l.fac_id=? AND l.allocation_id IN (${chunk.map(()=>'?').join(',')})`).bind(user.fac_id,...chunk).all<any>(); inputRows.push(...(page.results??[])); }
  const inputsByAllocation=new Map<string,any[]>(); for (const row of inputRows) { const list=inputsByAllocation.get(row.allocation_id)||[]; list.push(row); inputsByAllocation.set(row.allocation_id,list); }
  const approved=pipeline.filter((row:any)=>row.status==='approved').length;
  const verified=pipeline.filter((row:any)=>row.verification_status==='accepted').length;
  const declaredHectares=pipeline.reduce((sum:number,row:any)=>sum+Number(row.proposed_hectares||0),0);
  const allocatedHectares=allocations.filter((row:any)=>row.status==='approved').reduce((sum:number,row:any)=>sum+Number(row.approved_hectares||0),0);
  return c.json({ organization:{id:org.id,company_name:org.company_name,legal_name:org.legal_name,status:org.status,boa_accreditation_status:org.boa_accreditation_status,reported_boa_accreditation_status:org.reported_boa_accreditation_status,coverage:JSON.parse(org.coverage_json||'[]')},fac_role:user.fac_role,cohorts,pipeline,allocations:allocations.map((row:any)=>({...row,input_lines:inputsByAllocation.get(row.id)||[]})),summary:{farmers_presented:pipeline.length,farmers_verified:verified,farmers_approved:approved,declared_hectares:declaredHectares,allocated_hectares:allocatedHectares,harvest_receipts:Number(harvestSummary?.receipt_count||0),accepted_harvest_kg:Number(harvestSummary?.accepted_harvest_kg||0),rejected_harvest_kg:Number(harvestSummary?.rejected_harvest_kg||0),expected_harvest_min_kg:Number(forecastSummary?.expected_harvest_min_kg||0),expected_harvest_max_kg:Number(forecastSummary?.expected_harvest_max_kg||0)} });
});

app.post('/fac/cohorts/:cohort_id/farmers', async c => {
  const user=await sessionUser(c);
  if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!['fac_admin','operations_manager','field_supervisor'].includes(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const cohort=await c.env.DB.prepare("SELECT id,fac_id,status FROM fac_cohorts WHERE id=? AND fac_id=?").bind(c.req.param('cohort_id'),user.fac_id).first<any>();
  if (!cohort||cohort.status!=='active') return c.json({error:'active_cohort_not_found'},404);
  const profileInput=body?.profile&&typeof body.profile==='object'&&!Array.isArray(body.profile)?body.profile:{};
  const name=typeof profileInput.name==='string'?profileInput.name.trim().slice(0,120):'';
  const phone=typeof profileInput.phone==='string'?canonicalPhone(profileInput.phone):'';
  const community=typeof profileInput.community==='string'?profileInput.community.trim().slice(0,120):'';
  const crop=typeof profileInput.crop==='string'?profileInput.crop.trim().slice(0,80):'';
  const hectares=Number(body?.proposed_hectares);
  const source=typeof body?.presentation_source==='string'?body.presentation_source:'';
  const agreement=['verbal','written','pending'].includes(body?.agreement_status)?body.agreement_status:'pending';
  const consent=body?.consent_confirmed===true;
  const afanChapter=typeof body?.afan_chapter==='string'?body.afan_chapter.trim().slice(0,120):'';
  const presentingOfficer=typeof body?.presenting_officer==='string'?body.presenting_officer.trim().slice(0,120):'';
  if (!name||!phone||!community||!crop||!Number.isFinite(hectares)||hectares<=0||!['afan','agent','fac','main_office','import'].includes(source)||(source==='afan'&&(!afanChapter||!presentingOfficer))) return c.json({error:'invalid_farmer_presentation',message:'Name, valid phone, community, crop, proposed hectares, presentation source, and AFAN chapter/officer where applicable are required.'},400);
  const lga=typeof profileInput.lga==='string'?profileInput.lga.trim().slice(0,100):'';
  const duplicatePhone=await c.env.DB.prepare('SELECT id FROM farmers WHERE phone=? COLLATE NOCASE LIMIT 1').bind(phone).first<any>();
  const duplicateProfile=await c.env.DB.prepare('SELECT id FROM farmers WHERE lower(name)=lower(?) AND lower(community)=lower(?) LIMIT 1').bind(name,community).first<any>();
  const flags=[...(duplicatePhone?['phone_match']:[]),...(duplicateProfile?['name_community_match']:[])];
  const pipelineId=id();
  await c.env.DB.prepare(`INSERT INTO fac_farmer_pipeline(id,fac_id,cohort_id,profile_json,presentation_source,afan_chapter,presenting_officer,agent_id,proposed_hectares,agreement_status,consent_status,status,verification_status,duplicate_flags_json,created_by)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,'presented','not_started',?,?)`).bind(pipelineId,user.fac_id,cohort.id,JSON.stringify({name,phone,community,lga,crop}),source,source==='afan'?afanChapter:null,source==='afan'?presentingOfficer:null,typeof body?.agent_id==='string'?body.agent_id:null,hectares,agreement,consent?'confirmed':'pending',JSON.stringify(flags),user.id).run();
  await writeAudit(c.env.DB,user,'fac.farmer_presented','fac_farmer_pipeline',pipelineId,{fac_id:user.fac_id,cohort_id:cohort.id,source,duplicate_flags:flags});
  return c.json({pipeline_id:pipelineId,status:'presented',duplicate_review_required:flags.length>0},201);
});

app.get('/v1/hq/fac-inventory', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='hq') return c.json({error:'unauthorized'},401);
  const facId=c.req.query('fac_id');
  const rows=facId
    ? await c.env.DB.prepare(`SELECT i.id,i.fac_id,i.cohort_id,i.item_name,i.sku,i.unit,i.store_location,COALESCE(SUM(e.quantity_delta),0) AS quantity_balance FROM fac_inventory_items i LEFT JOIN fac_inventory_events e ON e.item_id=i.id AND e.fac_id=i.fac_id WHERE i.fac_id=? GROUP BY i.id ORDER BY i.updated_at DESC LIMIT 500`).bind(facId).all<any>()
    : await c.env.DB.prepare(`SELECT i.id,i.fac_id,i.cohort_id,i.item_name,i.sku,i.unit,i.store_location,COALESCE(SUM(e.quantity_delta),0) AS quantity_balance FROM fac_inventory_items i LEFT JOIN fac_inventory_events e ON e.item_id=i.id AND e.fac_id=i.fac_id GROUP BY i.id ORDER BY i.updated_at DESC LIMIT 1000`).all<any>();
  return c.json({items:rows.results??[]});
});

app.get('/fac/inventory', async c => {
  const user=await sessionUser(c);
  if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  const items=await c.env.DB.prepare(`SELECT i.id,i.cohort_id,i.item_name,i.sku,i.unit,i.store_location,i.created_at,
    COALESCE(SUM(e.quantity_delta),0) AS quantity_balance
    FROM fac_inventory_items i LEFT JOIN fac_inventory_events e ON e.item_id=i.id AND e.fac_id=i.fac_id
    WHERE i.fac_id=? GROUP BY i.id ORDER BY i.updated_at DESC LIMIT 500`).bind(user.fac_id).all<any>();
  const events=await c.env.DB.prepare(`SELECT e.id,e.item_id,e.cohort_id,e.pipeline_id,e.agent_id,e.event_type,e.quantity,e.quantity_delta,e.destination_type,e.destination_ref,e.dispatch_event_id,e.acknowledgement_method,e.acknowledgement_reference,e.supplier_reference,e.reason,e.created_at,i.item_name,i.unit FROM fac_inventory_events e JOIN fac_inventory_items i ON i.id=e.item_id WHERE e.fac_id=? ORDER BY e.created_at DESC LIMIT 300`).bind(user.fac_id).all<any>();
  const allocations=await c.env.DB.prepare(`SELECT a.id AS allocation_id,a.pipeline_id,a.cohort_id,l.item_id,l.approved_quantity,i.item_name,i.unit,p.profile_json FROM fac_allocations a JOIN fac_allocation_inputs l ON l.allocation_id=a.id AND l.fac_id=a.fac_id JOIN fac_inventory_items i ON i.id=l.item_id JOIN fac_farmer_pipeline p ON p.id=a.pipeline_id WHERE a.fac_id=? AND a.status='approved' AND a.cohort_id IN (SELECT id FROM fac_cohorts WHERE fac_id=? AND status='active') ORDER BY a.created_at DESC LIMIT 500`).bind(user.fac_id,user.fac_id).all<any>();
  return c.json({items:items.results??[],events:events.results??[],farmer_input_allocations:(allocations.results??[]).map((row:any)=>({ ...row,farmer:JSON.parse(row.profile_json||'{}') }))});
});

app.post('/fac/inventory/items', async c => {
  const user=await sessionUser(c);
  if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!facInventoryRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const name=typeof body?.item_name==='string'?body.item_name.trim().slice(0,160):'';
  const unit=typeof body?.unit==='string'?body.unit.trim().slice(0,40):'';
  const location=typeof body?.store_location==='string'?body.store_location.trim().slice(0,160):'';
  const sku=typeof body?.sku==='string'?body.sku.trim().slice(0,80):'';
  const cohortId=typeof body?.cohort_id==='string'?body.cohort_id:null;
  if (!name||!unit||!location) return c.json({error:'invalid_inventory_item',message:'Item, unit, and store location are required.'},400);
  if (cohortId&&!await c.env.DB.prepare('SELECT id FROM fac_cohorts WHERE id=? AND fac_id=?').bind(cohortId,user.fac_id).first<any>()) return c.json({error:'cohort_out_of_scope'},404);
  const itemId=id();
  await c.env.DB.prepare('INSERT INTO fac_inventory_items(id,fac_id,cohort_id,item_name,sku,unit,store_location,created_by) VALUES(?,?,?,?,?,?,?,?)').bind(itemId,user.fac_id,cohortId,name,sku||null,unit,location,user.id).run();
  await writeAudit(c.env.DB,user,'fac.inventory_item_created','fac_inventory_item',itemId,{fac_id:user.fac_id,cohort_id:cohortId,item_name:name,unit,store_location:location});
  return c.json({item_id:itemId},201);
});

app.post('/fac/inventory/items/:item_id/events', async c => {
  const user=await sessionUser(c);
  if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!facInventoryRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const itemId=c.req.param('item_id'), eventType=String(body?.event_type??''), quantity=Number(body?.quantity);
  const idempotencyKey=c.req.header('idempotency-key')?.trim()||'';
  if (!['received','dispatch','acknowledgement','loss','damage','return'].includes(eventType)||!Number.isFinite(quantity)||quantity<=0||quantity>1e9||idempotencyKey.length<8||idempotencyKey.length>120) return c.json({error:'invalid_inventory_event',message:'Choose a valid inventory event, quantity, and an Idempotency-Key of 8 to 120 characters.'},400);
  const item=await c.env.DB.prepare('SELECT id,fac_id,cohort_id,item_name,unit FROM fac_inventory_items WHERE id=? AND fac_id=?').bind(itemId,user.fac_id).first<any>();
  if (!item) return c.json({error:'inventory_item_not_found'},404);
  const prior=await c.env.DB.prepare('SELECT id,event_type,quantity FROM fac_inventory_events WHERE fac_id=? AND idempotency_key=?').bind(user.fac_id,idempotencyKey).first<any>();
  if (prior) return c.json({event_id:prior.id,status:'already_recorded',event_type:prior.event_type,quantity:prior.quantity},200);
  const pipelineId=typeof body?.pipeline_id==='string'?body.pipeline_id:null;
  const agentId=typeof body?.agent_id==='string'?body.agent_id:null;
  const destinationType=typeof body?.destination_type==='string'?body.destination_type:null;
  const destinationRef=typeof body?.destination_ref==='string'?body.destination_ref.trim().slice(0,160):null;
  const reason=typeof body?.reason==='string'?body.reason.trim().slice(0,500):'';
  const dispatchEventId=typeof body?.dispatch_event_id==='string'?body.dispatch_event_id:null;
  const acknowledgementMethod=typeof body?.acknowledgement_method==='string'?body.acknowledgement_method:null;
  const acknowledgementReference=typeof body?.acknowledgement_reference==='string'?body.acknowledgement_reference.trim().slice(0,160):null;
  const supplierReference=typeof body?.supplier_reference==='string'?body.supplier_reference.trim().slice(0,160):null;
  if (['loss','damage','return'].includes(eventType)&&reason.length<10) return c.json({error:'reason_required'},400);
  if (eventType==='dispatch'&&!['community','agent','farmer'].includes(String(destinationType))) return c.json({error:'dispatch_destination_required'},400);
  if (eventType==='dispatch'&&!destinationRef) return c.json({error:'dispatch_destination_required'},400);
  if (eventType==='dispatch'&&destinationType==='agent') {
    if (!agentId||!await c.env.DB.prepare(`SELECT id FROM agents WHERE id=? AND EXISTS(SELECT 1 FROM fac_farmer_pipeline p WHERE p.fac_id=? AND p.agent_id=agents.id)`).bind(agentId,user.fac_id).first<any>()) return c.json({error:'agent_out_of_scope'},404);
  }
  if (eventType==='dispatch'&&destinationType==='farmer') {
    if (!pipelineId) return c.json({error:'approved_farmer_allocation_required'},409);
    const allocation=await c.env.DB.prepare(`SELECT a.id FROM fac_allocations a JOIN fac_farmer_pipeline p ON p.id=a.pipeline_id AND p.fac_id=a.fac_id JOIN fac_cohorts c ON c.id=a.cohort_id AND c.fac_id=a.fac_id JOIN fac_allocation_inputs l ON l.allocation_id=a.id AND l.item_id=? WHERE p.id=? AND a.fac_id=? AND p.status='approved' AND p.consent_status='confirmed' AND a.status='approved' AND c.status='active'`).bind(itemId,pipelineId,user.fac_id).first<any>();
    if (!allocation) return c.json({error:'approved_farmer_input_allocation_required',message:'The farmer must have an active approved BOA allocation and an approved quantity for this item.'},409);
  }
  if (eventType==='acknowledgement') {
    if (!dispatchEventId||!pipelineId||!['otp','whatsapp','signature','thumbprint','witnessed_verbal'].includes(String(acknowledgementMethod))||!acknowledgementReference) return c.json({error:'acknowledgement_proof_required'},400);
    const dispatch=await c.env.DB.prepare("SELECT id,quantity,pipeline_id FROM fac_inventory_events WHERE id=? AND fac_id=? AND item_id=? AND event_type='dispatch'").bind(dispatchEventId,user.fac_id,itemId).first<any>();
    if (!dispatch) return c.json({error:'dispatch_not_found'},404);
    if (dispatch.pipeline_id&&dispatch.pipeline_id!==pipelineId) return c.json({error:'acknowledgement_farmer_mismatch'},409);
    const eligible=await c.env.DB.prepare(`SELECT p.id FROM fac_farmer_pipeline p JOIN fac_allocations a ON a.pipeline_id=p.id AND a.fac_id=p.fac_id JOIN fac_allocation_inputs l ON l.allocation_id=a.id AND l.item_id=? WHERE p.id=? AND p.fac_id=? AND p.status='approved' AND p.consent_status='confirmed' AND a.status='approved'`).bind(itemId,pipelineId,user.fac_id).first<any>();
    if (!eligible) return c.json({error:'approved_farmer_input_allocation_required'},409);
    const priorAcknowledged=await c.env.DB.prepare("SELECT COALESCE(SUM(quantity),0) AS quantity FROM fac_inventory_events WHERE dispatch_event_id=? AND event_type='acknowledgement'").bind(dispatchEventId).first<any>();
    if (Number(priorAcknowledged?.quantity??0)+quantity>Number(dispatch.quantity)) return c.json({error:'acknowledgement_exceeds_dispatch'},422);
  }
  const quantityDelta=eventType==='received'||eventType==='return'?quantity:eventType==='acknowledgement'?0:-quantity;
  let allocationInput:any=null;
  if (eventType==='dispatch'&&destinationType==='farmer') allocationInput=await c.env.DB.prepare(`SELECT l.approved_quantity,a.id AS allocation_id FROM fac_allocation_inputs l JOIN fac_allocations a ON a.id=l.allocation_id WHERE l.fac_id=? AND l.item_id=? AND a.pipeline_id=? AND a.status='approved'`).bind(user.fac_id,itemId,pipelineId).first<any>();
  else if (eventType==='dispatch') allocationInput=await c.env.DB.prepare(`SELECT COALESCE(SUM(l.approved_quantity),0) AS approved_quantity FROM fac_allocation_inputs l JOIN fac_allocations a ON a.id=l.allocation_id AND a.fac_id=l.fac_id JOIN fac_farmer_pipeline p ON p.id=a.pipeline_id AND p.fac_id=a.fac_id JOIN fac_cohorts c ON c.id=a.cohort_id AND c.fac_id=a.fac_id WHERE l.fac_id=? AND l.item_id=? AND a.status='approved' AND p.status='approved' AND p.consent_status='confirmed' AND c.status='active' AND (? IS NULL OR a.cohort_id=?)`).bind(user.fac_id,itemId,item.cohort_id,item.cohort_id).first<any>();
  if (eventType==='dispatch') {
    const balance=await c.env.DB.prepare('SELECT COALESCE(SUM(quantity_delta),0) AS quantity FROM fac_inventory_events WHERE fac_id=? AND item_id=?').bind(user.fac_id,itemId).first<any>();
    if (Number(balance?.quantity??0)<quantity) return c.json({error:'insufficient_stock',message:`Only ${Number(balance?.quantity??0)} ${item.unit} are currently available.`},409);
    const priorDispatch=destinationType==='farmer'
      ? await c.env.DB.prepare("SELECT COALESCE(SUM(quantity),0) AS quantity FROM fac_inventory_events WHERE fac_id=? AND item_id=? AND pipeline_id=? AND event_type='dispatch'").bind(user.fac_id,itemId,pipelineId).first<any>()
      : await c.env.DB.prepare("SELECT COALESCE(SUM(quantity),0) AS quantity FROM fac_inventory_events WHERE fac_id=? AND item_id=? AND event_type='dispatch'").bind(user.fac_id,itemId).first<any>();
    if (Number(priorDispatch?.quantity??0)+quantity>Number(allocationInput?.approved_quantity??0)) return c.json({error:'approved_input_quantity_exceeded',message:'This dispatch would exceed approved farmer input quantities.'},422);
  }
  const eventId=id();
  const inserted=await c.env.DB.prepare(`INSERT INTO fac_inventory_events(id,fac_id,item_id,cohort_id,pipeline_id,agent_id,event_type,quantity,quantity_delta,destination_type,destination_ref,dispatch_event_id,acknowledgement_method,acknowledgement_reference,supplier_reference,reason,idempotency_key,actor_id)
    SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE
    (SELECT COALESCE(SUM(quantity_delta),0) FROM fac_inventory_events WHERE fac_id=? AND item_id=?)+? >= 0
    AND (?!='dispatch' OR (SELECT COALESCE(SUM(quantity),0) FROM fac_inventory_events WHERE fac_id=? AND item_id=? AND event_type='dispatch')+?<=?)
    AND (?!='farmer' OR ?!='dispatch' OR (SELECT COALESCE(SUM(quantity),0) FROM fac_inventory_events WHERE fac_id=? AND item_id=? AND pipeline_id=? AND event_type='dispatch')+?<=?)
    AND (?!='acknowledgement' OR (SELECT COALESCE(SUM(quantity),0) FROM fac_inventory_events WHERE dispatch_event_id=? AND event_type='acknowledgement')+?<=(SELECT quantity FROM fac_inventory_events WHERE id=? AND fac_id=? AND item_id=? AND event_type='dispatch'))
    RETURNING id`).bind(eventId,user.fac_id,itemId,item.cohort_id,pipelineId,agentId,eventType,quantity,quantityDelta,destinationType,destinationRef,dispatchEventId,acknowledgementMethod,acknowledgementReference,supplierReference,reason||null,idempotencyKey,user.id,user.fac_id,itemId,quantityDelta,eventType,user.fac_id,itemId,quantity,Number(allocationInput?.approved_quantity??0),destinationType,eventType,user.fac_id,itemId,pipelineId,quantity,Number(allocationInput?.approved_quantity??0),eventType,dispatchEventId,quantity,dispatchEventId,user.fac_id,itemId).first<any>();
  if (!inserted) return c.json({error:eventType==='dispatch'&&destinationType==='farmer'?'approved_input_quantity_exceeded':'insufficient_stock_or_duplicate_event'},409);
  await c.env.DB.prepare('UPDATE fac_inventory_items SET updated_at=CURRENT_TIMESTAMP WHERE id=? AND fac_id=?').bind(itemId,user.fac_id).run();
  await writeAudit(c.env.DB,user,`fac.inventory.${eventType}`,'fac_inventory_item',itemId,{event_id:eventId,fac_id:user.fac_id,quantity,event_type:eventType,pipeline_id:pipelineId,destination_type:destinationType,reason:reason||null});
  return c.json({event_id:eventId,status:'recorded',quantity_delta:quantityDelta},201);
});

app.get('/fac/equipment', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  const rows=await c.env.DB.prepare('SELECT id,cohort_id,asset_name,category,serial_number,condition,status,custodian_type,custodian_ref,return_or_ownership_terms,created_at,updated_at FROM fac_equipment_assets WHERE fac_id=? ORDER BY updated_at DESC LIMIT 500').bind(user.fac_id).all<any>();
  return c.json({equipment:rows.results??[]});
});

app.post('/fac/equipment', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!facInventoryRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const name=typeof body?.asset_name==='string'?body.asset_name.trim().slice(0,160):'', category=typeof body?.category==='string'?body.category.trim().slice(0,80):'', serial=typeof body?.serial_number==='string'?body.serial_number.trim().slice(0,120):'', terms=typeof body?.return_or_ownership_terms==='string'?body.return_or_ownership_terms.trim().slice(0,500):'';
  const cohortId=typeof body?.cohort_id==='string'?body.cohort_id:null;
  if (!name||!category||!serial||terms.length<4) return c.json({error:'invalid_equipment',message:'Name, category, serial number, and ownership/return terms are required.'},400);
  if (cohortId&&!await c.env.DB.prepare('SELECT id FROM fac_cohorts WHERE id=? AND fac_id=?').bind(cohortId,user.fac_id).first<any>()) return c.json({error:'cohort_out_of_scope'},404);
  const assetId=id();
  await c.env.DB.prepare('INSERT INTO fac_equipment_assets(id,fac_id,cohort_id,asset_name,category,serial_number,return_or_ownership_terms,created_by) VALUES(?,?,?,?,?,?,?,?)').bind(assetId,user.fac_id,cohortId,name,category,serial,terms,user.id).run();
  await c.env.DB.prepare("INSERT INTO fac_equipment_events(id,asset_id,fac_id,actor_id,action,previous_json,next_json,reason) VALUES(?,?,?,?,'registered','{}',?,'Asset registered')").bind(id(),assetId,user.fac_id,user.id,JSON.stringify({status:'in_store',condition:'good',custodian_type:'fac'})).run();
  await writeAudit(c.env.DB,user,'fac.equipment.registered','fac_equipment_asset',assetId,{fac_id:user.fac_id,category,serial_number:serial});
  return c.json({asset_id:assetId},201);
});

app.patch('/fac/equipment/:asset_id', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!facInventoryRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const reason=typeof body?.reason==='string'?body.reason.trim().slice(0,500):'';
  if (reason.length<4) return c.json({error:'reason_required'},400);
  const asset=await c.env.DB.prepare('SELECT * FROM fac_equipment_assets WHERE id=? AND fac_id=?').bind(c.req.param('asset_id'),user.fac_id).first<any>();
  if (!asset) return c.json({error:'equipment_not_found'},404);
  const condition=['new','good','needs_repair','damaged','lost'].includes(body?.condition)?body.condition:asset.condition;
  const status=['in_store','assigned','returned','retired','lost'].includes(body?.status)?body.status:asset.status;
  const custodianType=['fac','agent','farmer'].includes(body?.custodian_type)?body.custodian_type:asset.custodian_type;
  const custodianRef=typeof body?.custodian_ref==='string'?body.custodian_ref.trim().slice(0,160):null;
  if (status==='assigned'&&custodianType!=='fac'&&!custodianRef) return c.json({error:'custodian_required'},400);
  if (custodianType==='farmer'&&custodianRef&&!await c.env.DB.prepare('SELECT id FROM fac_farmer_pipeline WHERE id=? AND fac_id=?').bind(custodianRef,user.fac_id).first<any>()) return c.json({error:'custodian_out_of_scope'},404);
  if (custodianType==='agent'&&custodianRef&&!await c.env.DB.prepare('SELECT id FROM agents WHERE id=? AND EXISTS(SELECT 1 FROM fac_farmer_pipeline p WHERE p.fac_id=? AND p.agent_id=agents.id)').bind(custodianRef,user.fac_id).first<any>()) return c.json({error:'custodian_out_of_scope'},404);
  const next={condition,status,custodian_type:custodianType,custodian_ref:custodianRef};
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE fac_equipment_assets SET condition=?,status=?,custodian_type=?,custodian_ref=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND fac_id=?').bind(condition,status,custodianType,custodianRef,asset.id,user.fac_id),
    c.env.DB.prepare('INSERT INTO fac_equipment_events(id,asset_id,fac_id,actor_id,action,previous_json,next_json,reason) VALUES(?,?,?,?,?,?,?,?)').bind(id(),asset.id,user.fac_id,user.id,'custody_or_condition_changed',JSON.stringify({condition:asset.condition,status:asset.status,custodian_type:asset.custodian_type,custodian_ref:asset.custodian_ref}),JSON.stringify(next),reason)
  ]);
  await writeAudit(c.env.DB,user,'fac.equipment.updated','fac_equipment_asset',asset.id,{fac_id:user.fac_id,...next,reason});
  return c.json({asset_id:asset.id,...next});
});

app.post('/fac/tasks', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!facFieldRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const pipelineId=typeof body?.pipeline_id==='string'?body.pipeline_id:'', type=typeof body?.task_type==='string'?body.task_type:'', due=typeof body?.due_date==='string'?body.due_date:'';
  const typeTitles:Record<string,string>={planting_check:'Planting confirmation',input_use_check:'Input-use check',germination_check:'Germination check',weeding_fertiliser_check:'Weeding and fertiliser timing',irrigation_check:'Irrigation check',pest_disease_report:'Pest or disease report',crop_progress:'Crop progress visit',pre_harvest:'Pre-harvest readiness',harvest_scheduling:'Harvest scheduling'};
  if (!typeTitles[type]||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(due)||!Number.isFinite(Date.parse(`${due}T00:00:00Z`))) return c.json({error:'invalid_field_task'},400);
  const pipeline=await c.env.DB.prepare(`SELECT p.id,p.fac_id,p.cohort_id,p.farmer_id,p.agent_id,p.profile_json,p.consent_status,p.status,p.verification_status,c.status AS cohort_status FROM fac_farmer_pipeline p JOIN fac_cohorts c ON c.id=p.cohort_id AND c.fac_id=p.fac_id WHERE p.id=? AND p.fac_id=?`).bind(pipelineId,user.fac_id).first<any>();
  if (!pipeline||pipeline.cohort_status!=='active'||!pipeline.agent_id||!pipeline.farmer_id) return c.json({error:'assigned_agent_and_farmer_required'},409);
  const plot=await c.env.DB.prepare('SELECT id,declared_crop,community FROM plots WHERE farmer_id=? AND agent_id=? ORDER BY updated_at DESC LIMIT 1').bind(pipeline.farmer_id,pipeline.agent_id).first<any>();
  if (!plot) return c.json({error:'assigned_plot_required'},409);
  const agent=await c.env.DB.prepare('SELECT a.name,a.unique_agent_id,a.community FROM agents a WHERE a.id=? AND EXISTS(SELECT 1 FROM agent_auth_users u WHERE u.agent_id=a.id AND u.active=1)').bind(pipeline.agent_id).first<any>();
  if (!agent) return c.json({error:'assigned_agent_not_found'},409);
  const taskId=id(),profile=JSON.parse(pipeline.profile_json||'{}');
  const task={title:typeTitles[type],detail:typeof body?.detail==='string'?body.detail.trim().slice(0,500):'',due_date:due,time:due,taskType:type,farmerId:pipeline.farmer_id,plotId:plot.id,agentId:agent.unique_agent_id,agentName:agent.name,assignedAgent:agent.name,community:plot.community||profile.community||agent.community||'',crop:plot.declared_crop,facId:user.fac_id,facCohortId:pipeline.cohort_id,facPipelineId:pipeline.id,done:false,status:'assigned'};
  await c.env.DB.prepare("INSERT INTO app_records(collection,id,value_json,idempotency_key) VALUES('tasks',?,?,?)").bind(taskId,JSON.stringify(task),`fac-field-task-${taskId}`).run();
  await writeAudit(c.env.DB,user,'fac.field_task_assigned','task',taskId,{fac_id:user.fac_id,cohort_id:pipeline.cohort_id,pipeline_id:pipeline.id,agent_id:pipeline.agent_id,task_type:type,due_date:due});
  return c.json({task_id:taskId,status:'assigned',task},201);
});

app.get('/fac/tasks', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  const rows=await c.env.DB.prepare("SELECT id,value_json FROM app_records WHERE collection='tasks' AND json_extract(value_json,'$.facId')=? ORDER BY updated_at DESC LIMIT 300").bind(user.fac_id).all<any>();
  return c.json({tasks:(rows.results??[]).flatMap((row:any)=>{try{return [{id:row.id,...JSON.parse(row.value_json)}]}catch{return []}})});
});

app.post('/fac/pipeline/:pipeline_id/observations', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!facFieldRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const pipeline=await c.env.DB.prepare('SELECT id,cohort_id,fac_id FROM fac_farmer_pipeline WHERE id=? AND fac_id=?').bind(c.req.param('pipeline_id'),user.fac_id).first<any>();
  if (!pipeline) return c.json({error:'pipeline_not_found'},404);
  const stage=typeof body?.crop_stage==='string'?body.crop_stage.trim().slice(0,100):'';
  const irrigation=['not_assessed','none','support_needed','urgent'].includes(body?.irrigation_need)?body.irrigation_need:'not_assessed';
  const min=body?.expected_yield_min_kg==null||body.expected_yield_min_kg===''?null:Number(body.expected_yield_min_kg),max=body?.expected_yield_max_kg==null||body.expected_yield_max_kg===''?null:Number(body.expected_yield_max_kg);
  const confidence=['low','medium','high'].includes(body?.confidence)?body.confidence:'low';
  if (!stage||(min!==null&&(!Number.isFinite(min)||min<0))||(max!==null&&(!Number.isFinite(max)||max<0))||(min!==null&&max!==null&&max<min)) return c.json({error:'invalid_crop_observation'},400);
  const obsId=id(),risk=typeof body?.risk_summary==='string'?body.risk_summary.trim().slice(0,500):'',next=typeof body?.next_action==='string'?body.next_action.trim().slice(0,500):'';
  await c.env.DB.prepare(`INSERT INTO fac_crop_observations(id,fac_id,cohort_id,pipeline_id,crop_stage,planted_on,water_source,irrigation_need,expected_yield_min_kg,expected_yield_max_kg,confidence,risk_summary,next_action,recorded_by) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(obsId,user.fac_id,pipeline.cohort_id,pipeline.id,stage,typeof body?.planted_on==='string'?body.planted_on:null,typeof body?.water_source==='string'?body.water_source.trim().slice(0,100):null,irrigation,min,max,confidence,risk,next,user.id).run();
  await writeAudit(c.env.DB,user,'fac.crop_observation_recorded','fac_crop_observation',obsId,{fac_id:user.fac_id,pipeline_id:pipeline.id,crop_stage:stage,confidence,irrigation_need:irrigation,forecast_range_recorded:min!==null||max!==null});
  return c.json({observation_id:obsId,status:'recorded',forecast_is_estimate:true},201);
});

app.get('/fac/observations', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  const rows=await c.env.DB.prepare(`SELECT o.id,o.cohort_id,o.pipeline_id,o.crop_stage,o.planted_on,o.water_source,o.irrigation_need,o.expected_yield_min_kg,o.expected_yield_max_kg,o.confidence,o.risk_summary,o.next_action,o.created_at,p.profile_json,p.consent_status FROM fac_crop_observations o JOIN fac_farmer_pipeline p ON p.id=o.pipeline_id AND p.fac_id=o.fac_id WHERE o.fac_id=? ORDER BY o.created_at DESC LIMIT 500`).bind(user.fac_id).all<any>();
  return c.json({observations:(rows.results??[]).map((row:any)=>{const profile=JSON.parse(row.profile_json||'{}');return {...row,farmer_label:row.consent_status==='confirmed'?profile.name:'Farmer details pending consent'};})});
});

app.patch('/v1/hq/fac-pipeline/:pipeline_id', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='hq') return c.json({error:'unauthorized'},401);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const pipeline=await c.env.DB.prepare('SELECT id,fac_id,cohort_id,farmer_id,status,verification_status,consent_status,proposed_hectares FROM fac_farmer_pipeline WHERE id=?').bind(c.req.param('pipeline_id')).first<any>();
  if (!pipeline) return c.json({error:'pipeline_not_found'},404);
  const nextStatus=typeof body?.status==='string'?body.status:pipeline.status;
  if (!facPipelineStatuses.has(nextStatus)) return c.json({error:'invalid_status'},400);
  const decisionRef=typeof body?.boa_decision_reference==='string'?body.boa_decision_reference.trim().slice(0,120):null;
  const transitions:Record<string,string[]>={presented:['screening','waitlisted','withdrawn'],screening:['verified','rejected','waitlisted','withdrawn'],verified:['submitted_to_boa','rejected','withdrawn'],submitted_to_boa:['approved','rejected','waitlisted'],approved:[],rejected:['screening'],waitlisted:['screening','withdrawn'],withdrawn:[]};
  if (nextStatus!==pipeline.status&&!transitions[pipeline.status]?.includes(nextStatus)) return c.json({error:'invalid_transition',message:`Farmer pipeline cannot move from ${pipeline.status} to ${nextStatus}.`},409);
  if (nextStatus==='approved'&&(!decisionRef||pipeline.status!=='submitted_to_boa')) return c.json({error:'boa_reference_required',message:'Record the external BOA approval reference after the farmer has been submitted to BOA.'},422);
  const linkFarmerId=typeof body?.farmer_id==='string'?body.farmer_id:null;
  if (linkFarmerId&&!await c.env.DB.prepare('SELECT id FROM farmers WHERE id=?').bind(linkFarmerId).first<any>()) return c.json({error:'farmer_not_found'},404);
  const reason=typeof body?.reason==='string'?body.reason.trim().slice(0,500):'';
  if (['rejected','withdrawn','waitlisted'].includes(nextStatus)&&reason.length<10) return c.json({error:'reason_required'},400);
  const targetFarmerId=linkFarmerId??pipeline.farmer_id;
  let verificationStatus=pipeline.verification_status;
  if (nextStatus==='verified') {
    const card=targetFarmerId?await c.env.DB.prepare('SELECT plot_id FROM farm_record_cards WHERE farmer_id=? LIMIT 1').bind(targetFarmerId).first<any>():null;
    if (!card) return c.json({error:'farm_verification_required',message:'Link a farmer record with an accepted Main Office Farm Record Card before marking verification complete.'},422);
    verificationStatus='accepted';
  }
  if (['submitted_to_boa','approved'].includes(nextStatus)&&pipeline.consent_status!=='confirmed') return c.json({error:'farmer_consent_required',message:'Confirmed farmer consent is required before sharing a record with BOA.'},422);
  await c.env.DB.prepare(`UPDATE fac_farmer_pipeline SET status=?,farmer_id=COALESCE(?,farmer_id),boa_decision_reference=COALESCE(?,boa_decision_reference),verification_status=?,review_reason=?,reviewed_by=?,reviewed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(nextStatus,linkFarmerId,decisionRef,verificationStatus,reason||null,user.id,pipeline.id).run();
  await writeAudit(c.env.DB,user,'fac.pipeline_status_changed','fac_farmer_pipeline',pipeline.id,{from:pipeline.status,to:nextStatus,reason:reason||null,boa_decision_reference:decisionRef});
  return c.json({pipeline_id:pipeline.id,status:nextStatus});
});

app.post('/v1/hq/fac-allocations', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='hq') return c.json({error:'unauthorized'},401);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const pipelineId=typeof body?.pipeline_id==='string'?body.pipeline_id:'';
  const approvedHa=Number(body?.approved_hectares), financing=Number(body?.financing_value??0), obligation=Number(body?.repayment_obligation??0);
  const reference=typeof body?.boa_approval_reference==='string'?body.boa_approval_reference.trim().slice(0,120):'';
  if (!pipelineId||!Number.isFinite(approvedHa)||approvedHa<=0||!Number.isFinite(financing)||financing<0||!Number.isFinite(obligation)||obligation<0||!reference) return c.json({error:'invalid_allocation',message:'A BOA approval reference and valid approved area, financing, and obligation values are required.'},400);
  const pipeline=await c.env.DB.prepare(`SELECT p.id,p.fac_id,p.cohort_id,p.status,p.proposed_hectares,p.boa_decision_reference,c.status AS cohort_status,o.status AS fac_status FROM fac_farmer_pipeline p JOIN fac_cohorts c ON c.id=p.cohort_id AND c.fac_id=p.fac_id JOIN fac_organizations o ON o.id=p.fac_id WHERE p.id=?`).bind(pipelineId).first<any>();
  if (!pipeline) return c.json({error:'pipeline_not_found'},404);
  if (pipeline.status!=='approved'||pipeline.fac_status!=='approved') return c.json({error:'approval_required',message:'The FAC and farmer must be approved before creating an allocation.'},409);
  if (pipeline.cohort_status==='closed'||approvedHa>Number(pipeline.proposed_hectares)) return c.json({error:'allocation_out_of_bounds',message:'Approved hectares cannot exceed the proposed area and the cohort must be open.'},422);
  if (pipeline.boa_decision_reference!==reference) return c.json({error:'boa_reference_mismatch',message:'Use the BOA reference recorded on the farmer approval.'},409);
  const allocationId=id();
  await c.env.DB.prepare(`INSERT INTO fac_allocations(id,fac_id,cohort_id,pipeline_id,approved_hectares,input_package_json,financing_value,repayment_obligation,repayment_due_date,boa_approval_reference,conditions_json,status,created_by,approved_by)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,'approved',?,?)`).bind(allocationId,pipeline.fac_id,pipeline.cohort_id,pipelineId,approvedHa,JSON.stringify(body?.input_package&&typeof body.input_package==='object'?body.input_package:{}),financing,obligation,typeof body?.repayment_due_date==='string'?body.repayment_due_date:null,reference,JSON.stringify(safeStringList(body?.conditions,50,240)),user.id,user.id).run();
  await writeAudit(c.env.DB,user,'fac.allocation_approved','fac_allocation',allocationId,{fac_id:pipeline.fac_id,cohort_id:pipeline.cohort_id,pipeline_id:pipelineId,approved_hectares:approvedHa,boa_approval_reference:reference});
  return c.json({allocation_id:allocationId,status:'approved'},201);
});

app.post('/v1/hq/fac-allocations/:allocation_id/input-lines', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='hq') return c.json({error:'unauthorized'},401);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const itemId=typeof body?.item_id==='string'?body.item_id:'';
  const quantity=Number(body?.approved_quantity);
  if (!itemId||!Number.isFinite(quantity)||quantity<=0) return c.json({error:'invalid_input_allocation'},400);
  const allocation=await c.env.DB.prepare("SELECT a.id,a.fac_id,a.pipeline_id,a.status,p.farmer_id,c.status AS cohort_status FROM fac_allocations a JOIN fac_farmer_pipeline p ON p.id=a.pipeline_id JOIN fac_cohorts c ON c.id=a.cohort_id WHERE a.id=?").bind(c.req.param('allocation_id')).first<any>();
  if (!allocation||allocation.status!=='approved'||allocation.cohort_status!=='active') return c.json({error:'active_approved_allocation_required'},409);
  const item=await c.env.DB.prepare('SELECT id FROM fac_inventory_items WHERE id=? AND fac_id=?').bind(itemId,allocation.fac_id).first<any>();
  if (!item) return c.json({error:'inventory_item_out_of_scope'},404);
  const dispatched=await c.env.DB.prepare("SELECT COALESCE(SUM(quantity),0) AS quantity FROM fac_inventory_events WHERE fac_id=? AND item_id=? AND pipeline_id=? AND event_type='dispatch'").bind(allocation.fac_id,itemId,allocation.pipeline_id).first<any>();
  if (quantity<Number(dispatched?.quantity??0)) return c.json({error:'approved_quantity_below_dispatched'},409);
  const lineId=id();
  await c.env.DB.prepare(`INSERT INTO fac_allocation_inputs(id,fac_id,allocation_id,item_id,approved_quantity,approved_by) VALUES(?,?,?,?,?,?)
    ON CONFLICT(allocation_id,item_id) DO UPDATE SET approved_quantity=excluded.approved_quantity,approved_by=excluded.approved_by,updated_at=CURRENT_TIMESTAMP`).bind(lineId,allocation.fac_id,allocation.id,itemId,quantity,user.id).run();
  await writeAudit(c.env.DB,user,'fac.allocation_input_approved','fac_allocation_input',lineId,{fac_id:allocation.fac_id,allocation_id:allocation.id,item_id:itemId,approved_quantity:quantity});
  return c.json({allocation_id:allocation.id,item_id:itemId,approved_quantity:quantity},201);
});

app.get('/fac/harvest', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  const [bookingRows,receiptRows]=await Promise.all([
    c.env.DB.prepare(`SELECT b.id,b.fac_id,b.cohort_id,b.pipeline_id,b.aggregation_centre,b.scheduled_for,b.farmer_lot_reference,b.status,b.created_at,c.programme_name,c.crop,p.profile_json,p.consent_status FROM fac_harvest_bookings b JOIN fac_cohorts c ON c.id=b.cohort_id AND c.fac_id=b.fac_id JOIN fac_farmer_pipeline p ON p.id=b.pipeline_id AND p.fac_id=b.fac_id WHERE b.fac_id=? ORDER BY b.scheduled_for DESC LIMIT 500`).bind(user.fac_id).all<any>(),
    c.env.DB.prepare(`SELECT r.id,r.cohort_id,r.pipeline_id,r.booking_id,r.receipt_number,r.farmer_lot_reference,r.gross_weight_kg,r.tare_weight_kg,r.net_weight_kg,r.moisture_percent,r.grade,r.accepted_quantity_kg,r.rejected_quantity_kg,r.rejection_reason,r.receiving_officer,r.farmer_acknowledgement_method,r.farmer_acknowledgement_reference,r.received_at,r.created_at,c.programme_name,c.crop,p.profile_json,p.consent_status FROM fac_warehouse_receipts r JOIN fac_cohorts c ON c.id=r.cohort_id AND c.fac_id=r.fac_id JOIN fac_farmer_pipeline p ON p.id=r.pipeline_id AND p.fac_id=r.fac_id WHERE r.fac_id=? ORDER BY r.received_at DESC LIMIT 500`).bind(user.fac_id).all<any>()
  ]);
  const bookings=(bookingRows.results??[]).map((row:any)=>{const profile=JSON.parse(row.profile_json||'{}');return {...row,farmer_label:row.consent_status==='confirmed'?profile.name:'Farmer details pending consent'};});
  const receipts=(receiptRows.results??[]).map((row:any)=>{const profile=JSON.parse(row.profile_json||'{}');return {...row,farmer_label:row.consent_status==='confirmed'?profile.name:'Farmer details pending consent'};});
  return c.json({bookings,receipts});
});

app.post('/fac/harvest/bookings', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!facAggregationRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const pipelineId=typeof body?.pipeline_id==='string'?body.pipeline_id:'', centre=typeof body?.aggregation_centre==='string'?body.aggregation_centre.trim().slice(0,180):'', scheduled=typeof body?.scheduled_for==='string'?body.scheduled_for:'';
  const key=c.req.header('idempotency-key')?.trim()||'';
  if (!pipelineId||!centre||!scheduled||!Number.isFinite(Date.parse(scheduled))||key.length<8||key.length>120) return c.json({error:'invalid_harvest_booking'},400);
  const prior=await c.env.DB.prepare('SELECT id,status FROM fac_harvest_bookings WHERE fac_id=? AND idempotency_key=?').bind(user.fac_id,key).first<any>();
  if (prior) return c.json({booking_id:prior.id,status:prior.status},200);
  const pipeline=await c.env.DB.prepare(`SELECT p.id,p.fac_id,p.cohort_id,p.status,p.consent_status,p.verification_status,c.status AS cohort_status,c.aggregation_centres_json FROM fac_farmer_pipeline p JOIN fac_cohorts c ON c.id=p.cohort_id AND c.fac_id=p.fac_id WHERE p.id=? AND p.fac_id=?`).bind(pipelineId,user.fac_id).first<any>();
  if (!pipeline||pipeline.status!=='approved'||pipeline.consent_status!=='confirmed'||pipeline.verification_status!=='accepted'||pipeline.cohort_status!=='active') return c.json({error:'approved_verified_farmer_required'},409);
  let centres:unknown;
  try { centres=JSON.parse(pipeline.aggregation_centres_json||'[]'); } catch { return c.json({error:'cohort_configuration_invalid'},500); }
  if (!Array.isArray(centres)) return c.json({error:'cohort_configuration_invalid'},500);
  if (!centres.some(value=>typeof value==='string'&&value.trim().toLowerCase()===centre.toLowerCase())) return c.json({error:'aggregation_centre_not_configured'},422);
  const bookingId=id();
  await c.env.DB.prepare(`INSERT INTO fac_harvest_bookings(id,fac_id,cohort_id,pipeline_id,aggregation_centre,scheduled_for,farmer_lot_reference,idempotency_key,created_by) VALUES(?,?,?,?,?,?,?,?,?)`).bind(bookingId,user.fac_id,pipeline.cohort_id,pipelineId,centre,new Date(scheduled).toISOString(),typeof body?.farmer_lot_reference==='string'?body.farmer_lot_reference.trim().slice(0,120)||null:null,key,user.id).run();
  await writeAudit(c.env.DB,user,'fac.harvest_booking_created','fac_harvest_booking',bookingId,{fac_id:user.fac_id,cohort_id:pipeline.cohort_id,pipeline_id:pipelineId,aggregation_centre:centre,scheduled_for:new Date(scheduled).toISOString()});
  return c.json({booking_id:bookingId,status:'scheduled'},201);
});

app.post('/fac/harvest/bookings/:booking_id/receipt', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!facAggregationRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const receiptNumber=typeof body?.receipt_number==='string'?body.receipt_number.trim().slice(0,100):'', gross=Number(body?.gross_weight_kg),tare=Number(body?.tare_weight_kg),net=gross-tare,accepted=Number(body?.accepted_quantity_kg),rejected=Number(body?.rejected_quantity_kg),moisture=body?.moisture_percent==null||body.moisture_percent===''?null:Number(body.moisture_percent);
  const grade=typeof body?.grade==='string'?body.grade.trim().slice(0,80):'',officer=typeof body?.receiving_officer==='string'?body.receiving_officer.trim().slice(0,120):'',rejectReason=typeof body?.rejection_reason==='string'?body.rejection_reason.trim().slice(0,400):'';
  if (!receiptNumber||!Number.isFinite(gross)||gross<=0||!Number.isFinite(tare)||tare<0||tare>=gross||!Number.isFinite(accepted)||accepted<0||!Number.isFinite(rejected)||rejected<0||accepted+rejected>net+0.01||(moisture!==null&&(!Number.isFinite(moisture)||moisture<0||moisture>100))||!grade||!officer||(rejected>0&&rejectReason.length<4)) return c.json({error:'invalid_warehouse_receipt'},400);
  const booking=await c.env.DB.prepare(`SELECT b.id,b.fac_id,b.cohort_id,b.pipeline_id,b.status,b.farmer_lot_reference,p.status AS farmer_status,p.consent_status,c.status AS cohort_status FROM fac_harvest_bookings b JOIN fac_farmer_pipeline p ON p.id=b.pipeline_id AND p.fac_id=b.fac_id JOIN fac_cohorts c ON c.id=b.cohort_id AND c.fac_id=b.fac_id WHERE b.id=? AND b.fac_id=?`).bind(c.req.param('booking_id'),user.fac_id).first<any>();
  if (!booking||booking.status!=='scheduled'||booking.farmer_status!=='approved'||booking.consent_status!=='confirmed'||booking.cohort_status!=='active') return c.json({error:'scheduled_booking_not_found'},409);
  const existing=await c.env.DB.prepare('SELECT id,receipt_number FROM fac_warehouse_receipts WHERE booking_id=? AND fac_id=?').bind(booking.id,user.fac_id).first<any>();
  if (existing) return c.json({receipt_id:existing.id,receipt_number:existing.receipt_number,status:'already_recorded'},200);
  const receiptId=id(),receivedAt=new Date().toISOString();
  try {
    await c.env.DB.batch([
      c.env.DB.prepare(`INSERT INTO fac_warehouse_receipts(id,fac_id,cohort_id,pipeline_id,booking_id,receipt_number,farmer_lot_reference,gross_weight_kg,tare_weight_kg,net_weight_kg,moisture_percent,grade,accepted_quantity_kg,rejected_quantity_kg,rejection_reason,receiving_officer,farmer_acknowledgement_method,farmer_acknowledgement_reference,received_at,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(receiptId,user.fac_id,booking.cohort_id,booking.pipeline_id,booking.id,receiptNumber,typeof body?.farmer_lot_reference==='string'?body.farmer_lot_reference.trim().slice(0,120)||null:booking.farmer_lot_reference,gross,tare,net,moisture,grade,accepted,rejected,rejectReason||null,officer,['otp','whatsapp','signature','thumbprint','witnessed_verbal'].includes(body?.farmer_acknowledgement_method)?body.farmer_acknowledgement_method:null,typeof body?.farmer_acknowledgement_reference==='string'?body.farmer_acknowledgement_reference.trim().slice(0,160)||null:null,receivedAt,user.id),
      c.env.DB.prepare("UPDATE fac_harvest_bookings SET status='received',updated_at=CURRENT_TIMESTAMP WHERE id=? AND fac_id=? AND status='scheduled'").bind(booking.id,user.fac_id)
    ]);
  } catch {
    const raced=await c.env.DB.prepare('SELECT id,receipt_number FROM fac_warehouse_receipts WHERE booking_id=? AND fac_id=?').bind(booking.id,user.fac_id).first<any>();
    if (raced) return c.json({receipt_id:raced.id,receipt_number:raced.receipt_number,status:'already_recorded'},200);
    return c.json({error:'receipt_number_conflict_or_write_failed'},409);
  }
  await writeAudit(c.env.DB,user,'fac.warehouse_receipt_recorded','fac_warehouse_receipt',receiptId,{fac_id:user.fac_id,cohort_id:booking.cohort_id,pipeline_id:booking.pipeline_id,receipt_number:receiptNumber,net_weight_kg:net,accepted_quantity_kg:accepted,rejected_quantity_kg:rejected});
  return c.json({receipt_id:receiptId,receipt_number:receiptNumber,status:'received',net_weight_kg:net},201);
});

app.get('/fac/sales', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  const [offerRows,saleRows]=await Promise.all([
    c.env.DB.prepare(`SELECT o.id,o.receipt_id,o.route_type,o.buyer_name,o.buyer_reference,o.price_per_kg,o.transport_cost,o.storage_cost,o.handling_cost,o.offer_reference,o.created_at,r.receipt_number,r.accepted_quantity_kg FROM fac_sale_offers o JOIN fac_warehouse_receipts r ON r.id=o.receipt_id AND r.fac_id=o.fac_id WHERE o.fac_id=? ORDER BY o.created_at DESC LIMIT 1000`).bind(user.fac_id).all<any>(),
    c.env.DB.prepare(`SELECT s.id,s.receipt_id,s.offer_id,s.route_type,s.buyer_name,s.buyer_reference,s.quantity_kg,s.price_per_kg,s.expected_gross_proceeds,s.estimated_costs,s.selection_authority,s.selection_reason,s.selected_at,r.receipt_number FROM fac_sales s JOIN fac_warehouse_receipts r ON r.id=s.receipt_id AND r.fac_id=s.fac_id WHERE s.fac_id=? ORDER BY s.selected_at DESC LIMIT 500`).bind(user.fac_id).all<any>()
  ]);
  return c.json({offers:offerRows.results??[],sales:saleRows.results??[]});
});

app.post('/fac/receipts/:receipt_id/offers', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!facSalesRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const type=typeof body?.route_type==='string'?body.route_type:'',buyer=typeof body?.buyer_name==='string'?body.buyer_name.trim().slice(0,160):'',price=Number(body?.price_per_kg),transport=Number(body?.transport_cost??0),storage=Number(body?.storage_cost??0),handling=Number(body?.handling_cost??0);
  if (!['gmp','contracted_offtaker','open_market','processor','other'].includes(type)||!buyer||!Number.isFinite(price)||price<=0||![transport,storage,handling].every(value=>Number.isFinite(value)&&value>=0)) return c.json({error:'invalid_sale_offer'},400);
  const receipt=await c.env.DB.prepare(`SELECT r.id,r.cohort_id,r.accepted_quantity_kg,c.eligible_sale_routes_json,c.gmp_eligible,c.gmp_floor_price FROM fac_warehouse_receipts r JOIN fac_cohorts c ON c.id=r.cohort_id AND c.fac_id=r.fac_id WHERE r.id=? AND r.fac_id=?`).bind(c.req.param('receipt_id'),user.fac_id).first<any>();
  if (!receipt||Number(receipt.accepted_quantity_kg)<=0) return c.json({error:'accepted_receipt_not_found'},404);
  if (await c.env.DB.prepare('SELECT id FROM fac_sales WHERE receipt_id=? AND fac_id=?').bind(receipt.id,user.fac_id).first<any>()) return c.json({error:'lot_already_routed'},409);
  let eligible:unknown;
  try { eligible=JSON.parse(receipt.eligible_sale_routes_json||'[]'); } catch { return c.json({error:'cohort_configuration_invalid'},500); }
  if (!Array.isArray(eligible)) return c.json({error:'cohort_configuration_invalid'},500);
  const norm=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]+/g,'');
  const canonical=(value:string)=>{const key=norm(value);if(key==='gmp'||key.includes('guaranteedminimumprice'))return 'gmp';if(key.includes('contract')&&key.includes('offtaker'))return 'contracted_offtaker';if(key.includes('openmarket'))return 'open_market';if(key.includes('processor'))return 'processor';if(key==='other'||key.includes('otherapprovedroute'))return 'other';return value;};
  if (eligible.length&&!eligible.some(value=>typeof value==='string'&&canonical(value)===type)) return c.json({error:'sale_route_not_eligible_for_cohort'},422);
  if (type==='gmp'&&(Number(receipt.gmp_eligible)!==1||!Number.isFinite(Number(receipt.gmp_floor_price))||price<Number(receipt.gmp_floor_price))) return c.json({error:'gmp_not_confirmed_or_floor_not_met'},422);
  const offerId=id();
  await c.env.DB.prepare('INSERT INTO fac_sale_offers(id,fac_id,receipt_id,route_type,buyer_name,buyer_reference,price_per_kg,transport_cost,storage_cost,handling_cost,offer_reference,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(offerId,user.fac_id,receipt.id,type,buyer,typeof body?.buyer_reference==='string'?body.buyer_reference.trim().slice(0,160)||null:null,price,transport,storage,handling,typeof body?.offer_reference==='string'?body.offer_reference.trim().slice(0,160)||null:null,user.id).run();
  await writeAudit(c.env.DB,user,'fac.sale_offer_recorded','fac_sale_offer',offerId,{fac_id:user.fac_id,receipt_id:receipt.id,route_type:type,buyer_name:buyer,price_per_kg:price,estimated_costs:transport+storage+handling});
  return c.json({offer_id:offerId,status:'quoted',expected_gross_proceeds:Number(receipt.accepted_quantity_kg)*price,estimated_costs:transport+storage+handling},201);
});

app.post('/fac/receipts/:receipt_id/sale', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!facSalesRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const offerId=typeof body?.offer_id==='string'?body.offer_id:'',authority=typeof body?.selection_authority==='string'?body.selection_authority:'',reason=typeof body?.selection_reason==='string'?body.selection_reason.trim().slice(0,500):'';
  if (!offerId||!['fac_management','farmer_choice','programme_terms'].includes(authority)||reason.length<10) return c.json({error:'selection_authority_and_reason_required'},400);
  const receipt=await c.env.DB.prepare(`SELECT r.id,r.fac_id,r.cohort_id,r.accepted_quantity_kg FROM fac_warehouse_receipts r WHERE r.id=? AND r.fac_id=?`).bind(c.req.param('receipt_id'),user.fac_id).first<any>();
  if (!receipt||Number(receipt.accepted_quantity_kg)<=0) return c.json({error:'accepted_receipt_not_found'},404);
  const prior=await c.env.DB.prepare('SELECT id FROM fac_sales WHERE receipt_id=? AND fac_id=?').bind(receipt.id,user.fac_id).first<any>();
  if (prior) return c.json({sale_id:prior.id,status:'already_routed'},200);
  const offer=await c.env.DB.prepare('SELECT id,route_type,buyer_name,buyer_reference,price_per_kg,transport_cost,storage_cost,handling_cost FROM fac_sale_offers WHERE id=? AND receipt_id=? AND fac_id=?').bind(offerId,receipt.id,user.fac_id).first<any>();
  if (!offer) return c.json({error:'offer_not_found_for_receipt'},404);
  const now=new Date().toISOString(),saleId=id(),quantity=Number(receipt.accepted_quantity_kg),gross=quantity*Number(offer.price_per_kg),costs=Number(offer.transport_cost)+Number(offer.storage_cost)+Number(offer.handling_cost);
  try {
    const inserted=await c.env.DB.prepare(`INSERT INTO fac_sales(id,fac_id,receipt_id,offer_id,route_type,buyer_name,buyer_reference,quantity_kg,price_per_kg,expected_gross_proceeds,estimated_costs,selection_authority,selection_reason,selected_by,selected_at)
      SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM fac_sales WHERE receipt_id=? AND fac_id=?) RETURNING id`).bind(saleId,user.fac_id,receipt.id,offer.id,offer.route_type,offer.buyer_name,offer.buyer_reference,quantity,offer.price_per_kg,gross,costs,authority,reason,user.id,now,receipt.id,user.fac_id).first<any>();
    if (!inserted) { const existing=await c.env.DB.prepare('SELECT id FROM fac_sales WHERE receipt_id=? AND fac_id=?').bind(receipt.id,user.fac_id).first<any>(); if (existing) return c.json({sale_id:existing.id,status:'already_routed'},200); return c.json({error:'sale_route_conflict'},409); }
  } catch { return c.json({error:'lot_already_routed'},409); }
  await writeAudit(c.env.DB,user,'fac.sale_route_selected','fac_sale',saleId,{fac_id:user.fac_id,receipt_id:receipt.id,offer_id:offer.id,route_type:offer.route_type,buyer_name:offer.buyer_name,quantity_kg:quantity,expected_gross_proceeds:gross,estimated_costs:costs,selection_authority:authority,selection_reason:reason});
  return c.json({sale_id:saleId,status:'routed',route_type:offer.route_type,quantity_kg:quantity,expected_gross_proceeds:gross,estimated_costs:costs},201);
});

app.get('/fac/payments', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!(await featureEnabled(c.env,'BOA_PAYMENTS_ENABLED'))) return c.json({error:'boa_payments_paused'},503);
  if (!facSalesRoles.has(String(user.fac_role))) return c.json({summary:[],readiness:[],payments:[],settlements:[],gmp_payment_clocks:[],finance_details_restricted:true});
  const summary=await c.env.DB.prepare(`SELECT status,COUNT(*) AS payment_count,COALESCE(SUM(amount_minor),0) AS amount_minor FROM fac_payments WHERE fac_id=? GROUP BY status`).bind(user.fac_id).all<any>();
  const readiness=await c.env.DB.prepare(`SELECT r.id,r.cohort_id,r.pipeline_id,r.account_status,r.account_name_matched,r.phone_confirmed,r.consent_confirmed,r.payment_details_verified,r.account_last_four,r.issue,r.updated_at,p.profile_json,p.consent_status,c.programme_name,c.crop FROM fac_farmer_payment_readiness r JOIN fac_farmer_pipeline p ON p.id=r.pipeline_id AND p.fac_id=r.fac_id JOIN fac_cohorts c ON c.id=r.cohort_id AND c.fac_id=r.fac_id WHERE r.fac_id=? ORDER BY r.updated_at DESC LIMIT 500`).bind(user.fac_id).all<any>();
  const safeReadiness=(readiness.results??[]).map((row:any)=>{const profile=JSON.parse(row.profile_json||'{}');return {...row,farmer_label:row.consent_status==='confirmed'?profile.name:'Farmer details pending consent'};});
  const [paymentRows,settlementRows,gmpRows]=await Promise.all([
    c.env.DB.prepare(`SELECT id,cohort_id,pipeline_id,receipt_id,payment_reference,payment_type,payer,payee,amount_minor,paid_amount_minor,currency,purpose,due_date,submitted_at,paid_at,provider_reference,bank_reference,evidence_reference,status,reconciliation_status,import_source,created_at,updated_at FROM fac_payments WHERE fac_id=? ORDER BY created_at DESC LIMIT 1000`).bind(user.fac_id).all<any>(),
    c.env.DB.prepare(`SELECT s.id,s.cohort_id,s.pipeline_id,s.receipt_id,s.sale_id,s.gross_proceeds_minor,s.deductions_json,s.total_deductions_minor,s.net_estimate_minor,s.settlement_route,s.created_at,s.updated_at,r.receipt_number FROM fac_settlement_estimates s JOIN fac_warehouse_receipts r ON r.id=s.receipt_id AND r.fac_id=s.fac_id WHERE s.fac_id=? ORDER BY s.updated_at DESC LIMIT 500`).bind(user.fac_id).all<any>(),
    c.env.DB.prepare(`SELECT r.id AS receipt_id,r.receipt_number,r.received_at,s.expected_gross_proceeds FROM fac_warehouse_receipts r JOIN fac_sales s ON s.receipt_id=r.id AND s.fac_id=r.fac_id AND s.route_type='gmp' WHERE r.fac_id=? ORDER BY r.received_at DESC LIMIT 500`).bind(user.fac_id).all<any>()
  ]);
  const now=Date.now();const gmpClocks=(gmpRows.results??[]).map((row:any)=>{const elapsed=Math.max(0,now-Date.parse(row.received_at));return {...row,elapsed_hours:Math.floor(elapsed/3600000),remaining_hours:Math.max(0,Math.ceil((48*3600000-elapsed)/3600000)),over_48_hours:elapsed>48*3600000,responsible_party:'BOA / programme settlement route'};});
  return c.json({summary:summary.results??[],readiness:safeReadiness,payments:paymentRows.results??[],settlements:(settlementRows.results??[]).map((row:any)=>({...row,deductions:JSON.parse(row.deductions_json||'[]')})),gmp_payment_clocks:gmpClocks,finance_details_restricted:false,adapter:{manual:true,csv_import:true,boa_api:'disabled_pending_official_documentation_and_credentials',outbound_payment_instructions:false}});
});

app.post('/fac/payment-readiness', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!(await featureEnabled(c.env,'BOA_PAYMENTS_ENABLED'))) return c.json({error:'boa_payments_paused'},503);
  if (!facSalesRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const pipelineId=typeof body?.pipeline_id==='string'?body.pipeline_id:'',accountStatus=['unknown','opened','confirmed'].includes(body?.account_status)?body.account_status:'unknown',nameMatched=body?.account_name_matched===true,phoneConfirmed=body?.phone_confirmed===true,verified=body?.payment_details_verified===true,last4=typeof body?.account_last_four==='string'?body.account_last_four.trim():null,issue=typeof body?.issue==='string'?body.issue.trim().slice(0,400):'';
  if (!pipelineId||(last4!==null&&!/^\d{4}$/.test(last4))||(verified&&(accountStatus!=='confirmed'||!nameMatched||!phoneConfirmed))) return c.json({error:'invalid_payment_readiness'},400);
  const pipeline=await c.env.DB.prepare('SELECT id,fac_id,cohort_id,consent_status FROM fac_farmer_pipeline WHERE id=? AND fac_id=?').bind(pipelineId,user.fac_id).first<any>();
  if (!pipeline) return c.json({error:'pipeline_not_found'},404);
  if (verified&&pipeline.consent_status!=='confirmed') return c.json({error:'farmer_consent_required'},409);
  const previous=await c.env.DB.prepare('SELECT account_status,account_name_matched,phone_confirmed,consent_confirmed,payment_details_verified,account_last_four,issue FROM fac_farmer_payment_readiness WHERE fac_id=? AND pipeline_id=?').bind(user.fac_id,pipelineId).first<any>();
  const readinessId=id();
  await c.env.DB.prepare(`INSERT INTO fac_farmer_payment_readiness(id,fac_id,cohort_id,pipeline_id,account_status,account_name_matched,phone_confirmed,consent_confirmed,payment_details_verified,account_last_four,issue,updated_by)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(fac_id,pipeline_id) DO UPDATE SET account_status=excluded.account_status,account_name_matched=excluded.account_name_matched,phone_confirmed=excluded.phone_confirmed,consent_confirmed=excluded.consent_confirmed,payment_details_verified=excluded.payment_details_verified,account_last_four=excluded.account_last_four,issue=excluded.issue,updated_by=excluded.updated_by,updated_at=CURRENT_TIMESTAMP`).bind(readinessId,user.fac_id,pipeline.cohort_id,pipelineId,accountStatus,nameMatched?1:0,phoneConfirmed?1:0,pipeline.consent_status==='confirmed'?1:0,verified?1:0,last4,issue||null,user.id).run();
  await writeAudit(c.env.DB,user,'fac.payment_readiness_updated','fac_farmer_payment_readiness',pipelineId,{fac_id:user.fac_id,pipeline_id:pipelineId,previous,next:{account_status:accountStatus,account_name_matched:nameMatched,phone_confirmed:phoneConfirmed,consent_confirmed:pipeline.consent_status==='confirmed',payment_details_verified:verified,account_last_four:last4,issue:issue||null}});
  return c.json({pipeline_id:pipelineId,payment_details_verified:verified,account_last_four:last4},previous?200:201);
});

app.post('/fac/payments', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!(await featureEnabled(c.env,'BOA_PAYMENTS_ENABLED'))) return c.json({error:'boa_payments_paused'},503);
  if (!facSalesRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const reference=typeof body?.payment_reference==='string'?body.payment_reference.trim().slice(0,100):'',type=typeof body?.payment_type==='string'?body.payment_type:'',payer=typeof body?.payer==='string'?body.payer.trim().slice(0,160):'',payee=typeof body?.payee==='string'?body.payee.trim().slice(0,160):'',purpose=typeof body?.purpose==='string'?body.purpose.trim().slice(0,300):'',amount=Number(body?.amount),status=typeof body?.status==='string'?body.status:'expected',key=c.req.header('idempotency-key')?.trim()||'';
  const paymentTypes=['boa_financing_to_fac','boa_payment_to_supplier','gmp_proceeds','offtaker_proceeds','boa_repayment','farmer_net_payout','fac_service_fee','refund','shortfall_payment','other_deduction'];
  if (!reference||!paymentTypes.includes(type)||!payer||!payee||!purpose||!Number.isFinite(amount)||amount<=0||amount>1e12||key.length<8||key.length>120) return c.json({error:'invalid_payment_record'},400);
  if (!['expected','submitted'].includes(status)) return c.json({error:'payment_status_must_be_advanced_with_evidence',message:'Create an expected or submitted payment first. Mark it paid only through the status action with a bank/provider reference or evidence.'},422);
  const prior=await c.env.DB.prepare('SELECT id,status FROM fac_payments WHERE fac_id=? AND idempotency_key=?').bind(user.fac_id,key).first<any>();
  if (prior) return c.json({payment_id:prior.id,status:prior.status},200);
  const pipelineId=typeof body?.pipeline_id==='string'?body.pipeline_id:null,receiptId=typeof body?.receipt_id==='string'?body.receipt_id:null;
  let cohortId=typeof body?.cohort_id==='string'?body.cohort_id:'';
  if (receiptId) { const receipt=await c.env.DB.prepare('SELECT cohort_id,pipeline_id FROM fac_warehouse_receipts WHERE id=? AND fac_id=?').bind(receiptId,user.fac_id).first<any>(); if (!receipt) return c.json({error:'receipt_out_of_scope'},404); cohortId=receipt.cohort_id; if (pipelineId&&pipelineId!==receipt.pipeline_id) return c.json({error:'payment_farmer_receipt_mismatch'},409); }
  else if (pipelineId) { const pipeline=await c.env.DB.prepare('SELECT cohort_id FROM fac_farmer_pipeline WHERE id=? AND fac_id=?').bind(pipelineId,user.fac_id).first<any>(); if (!pipeline) return c.json({error:'pipeline_out_of_scope'},404); if (cohortId&&cohortId!==pipeline.cohort_id) return c.json({error:'payment_cohort_mismatch'},409); cohortId=pipeline.cohort_id; }
  if (!cohortId||!await c.env.DB.prepare('SELECT id FROM fac_cohorts WHERE id=? AND fac_id=?').bind(cohortId,user.fac_id).first<any>()) return c.json({error:'cohort_out_of_scope'},404);
  const paymentId=id();
  try { await c.env.DB.prepare(`INSERT INTO fac_payments(id,fac_id,cohort_id,pipeline_id,receipt_id,payment_reference,payment_type,payer,payee,amount_minor,currency,purpose,due_date,submitted_at,status,reconciliation_status,import_source,idempotency_key,created_by)
    VALUES(?,?,?,?,?,?,?,?,?,?,'NGN',?,?,?,?, 'unreconciled',NULL,?,?)`).bind(paymentId,user.fac_id,cohortId,pipelineId,receiptId,reference,type,payer,payee,Math.round(amount*100),purpose,typeof body?.due_date==='string'?body.due_date:null,status==='submitted'?new Date().toISOString():null,status,key,user.id).run(); }
  catch { return c.json({error:'payment_reference_conflict'},409); }
  await writeAudit(c.env.DB,user,'fac.payment_record_created','fac_payment',paymentId,{fac_id:user.fac_id,cohort_id:cohortId,pipeline_id:pipelineId,receipt_id:receiptId,payment_reference:reference,payment_type:type,amount_minor:Math.round(amount*100),status});
  return c.json({payment_id:paymentId,status,amount_minor:Math.round(amount*100)},201);
});

app.post('/fac/payments/import', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!(await featureEnabled(c.env,'BOA_PAYMENTS_ENABLED'))) return c.json({error:'boa_payments_paused'},503);
  if (!facSalesRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  if (!Array.isArray(body?.rows)||body.rows.length<1||body.rows.length>100) return c.json({error:'payment_import_rows_required'},400);
  const paymentTypes=['boa_financing_to_fac','boa_payment_to_supplier','gmp_proceeds','offtaker_proceeds','boa_repayment','farmer_net_payout','fac_service_fee','refund','shortfall_payment','other_deduction'];
  const statements:any[]=[];
  for (const row of body.rows) {
    const reference=typeof row?.payment_reference==='string'?row.payment_reference.trim().slice(0,100):'',type=typeof row?.payment_type==='string'?row.payment_type:'',payer=typeof row?.payer==='string'?row.payer.trim().slice(0,160):'',payee=typeof row?.payee==='string'?row.payee.trim().slice(0,160):'',purpose=typeof row?.purpose==='string'?row.purpose.trim().slice(0,300):'',amount=Number(row?.amount);
    if (!reference||!paymentTypes.includes(type)||!payer||!payee||!purpose||!Number.isFinite(amount)||amount<=0||amount>1e12) return c.json({error:'invalid_payment_import_row',payment_reference:reference||null},400);
    const status=['expected','submitted','approved','paid','reconciled','partially_paid','failed','returned','disputed','overdue'].includes(row?.status)?row.status:'expected';
    const providerRef=typeof row?.provider_reference==='string'?row.provider_reference.trim().slice(0,160)||null:null,bankRef=typeof row?.bank_reference==='string'?row.bank_reference.trim().slice(0,160)||null:null,evidenceRef=typeof row?.evidence_reference==='string'?row.evidence_reference.trim().slice(0,240)||null:null;
    const amountMinor=Math.round(amount*100),paidAmount=status==='paid'||status==='reconciled'?amountMinor:status==='partially_paid'?Math.round(Number(row?.paid_amount)*100):null;
    if (['paid','reconciled','partially_paid'].includes(status)&&!providerRef&&!bankRef&&!evidenceRef) return c.json({error:'paid_import_requires_evidence_or_reference',payment_reference:reference},422);
    if (status==='partially_paid'&&(!Number.isSafeInteger(paidAmount)||Number(paidAmount)<=0||Number(paidAmount)>=amountMinor)) return c.json({error:'partial_paid_import_amount_invalid',payment_reference:reference},422);
    const reconciliation=status==='reconciled'&&row?.reconciliation_status==='matched'?'matched':'unreconciled';
    if (status==='reconciled'&&reconciliation!=='matched') return c.json({error:'reconciled_import_requires_match',payment_reference:reference},422);
    const existing=await c.env.DB.prepare('SELECT id,cohort_id,pipeline_id,receipt_id,payment_type,payer,payee,amount_minor,status FROM fac_payments WHERE fac_id=? AND payment_reference=?').bind(user.fac_id,reference).first<any>();
    if(existing){
      if(existing.payment_type!==type||existing.payer!==payer||existing.payee!==payee||Number(existing.amount_minor)!==amountMinor||typeof row?.cohort_id==='string'&&row.cohort_id!==existing.cohort_id||typeof row?.pipeline_id==='string'&&row.pipeline_id!==existing.pipeline_id||typeof row?.receipt_id==='string'&&row.receipt_id!==existing.receipt_id)return c.json({error:'payment_import_mismatch',payment_reference:reference,message:'Amount, payer, payee, cohort, farmer, receipt or payment type does not match the existing record.'},409);
      if(status==='expected')continue;
      statements.push(c.env.DB.prepare(`UPDATE fac_payments SET status=?,paid_amount_minor=?,provider_reference=COALESCE(?,provider_reference),bank_reference=COALESCE(?,bank_reference),evidence_reference=COALESCE(?,evidence_reference),paid_at=CASE WHEN ? IN ('paid','reconciled','partially_paid') THEN COALESCE(?,paid_at) ELSE paid_at END,reconciliation_status=?,import_source=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND fac_id=?`).bind(status,paidAmount,providerRef,bankRef,evidenceRef,status,typeof row?.paid_at==='string'?row.paid_at:null,reconciliation,typeof body.source==='string'?body.source.slice(0,80):'CSV import',existing.id,user.fac_id));
      continue;
    }
    if(status==='reconciled')return c.json({error:'payment_to_reconcile_not_found',payment_reference:reference},404);
    const pipelineId=typeof row?.pipeline_id==='string'?row.pipeline_id:null,receiptId=typeof row?.receipt_id==='string'?row.receipt_id:null;
    let cohortId=typeof row?.cohort_id==='string'?row.cohort_id:'';
    if (receiptId) { const receipt=await c.env.DB.prepare('SELECT cohort_id,pipeline_id FROM fac_warehouse_receipts WHERE id=? AND fac_id=?').bind(receiptId,user.fac_id).first<any>(); if (!receipt||pipelineId&&pipelineId!==receipt.pipeline_id) return c.json({error:'payment_import_scope_mismatch',payment_reference:reference},404); cohortId=receipt.cohort_id; }
    else if (pipelineId) { const pipeline=await c.env.DB.prepare('SELECT cohort_id FROM fac_farmer_pipeline WHERE id=? AND fac_id=?').bind(pipelineId,user.fac_id).first<any>(); if (!pipeline||cohortId&&cohortId!==pipeline.cohort_id) return c.json({error:'payment_import_scope_mismatch',payment_reference:reference},404); cohortId=pipeline.cohort_id; }
    if (!cohortId||!await c.env.DB.prepare('SELECT id FROM fac_cohorts WHERE id=? AND fac_id=?').bind(cohortId,user.fac_id).first<any>()) return c.json({error:'payment_import_cohort_out_of_scope',payment_reference:reference},404);
    const idempotency=`csv:${reference}`.slice(0,120);
    statements.push(c.env.DB.prepare(`INSERT INTO fac_payments(id,fac_id,cohort_id,pipeline_id,receipt_id,payment_reference,payment_type,payer,payee,amount_minor,paid_amount_minor,currency,purpose,due_date,paid_at,provider_reference,bank_reference,evidence_reference,status,reconciliation_status,import_source,idempotency_key,created_by)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(fac_id,payment_reference) DO NOTHING`).bind(id(),user.fac_id,cohortId,pipelineId,receiptId,reference,type,payer,payee,amountMinor,paidAmount,'NGN',purpose,typeof row?.due_date==='string'?row.due_date:null,typeof row?.paid_at==='string'?row.paid_at:null,providerRef,bankRef,evidenceRef,status,reconciliation,typeof body.source==='string'?body.source.slice(0,80):'CSV import',idempotency,user.id));
  }
  await c.env.DB.batch(statements);
  await writeAudit(c.env.DB,user,'fac.payments_csv_imported','fac_payment_import',id(),{fac_id:user.fac_id,row_count:statements.length,source:typeof body.source==='string'?body.source.slice(0,80):'CSV import'});
  return c.json({imported_rows:statements.length,status:'processed_idempotently'},201);
});

app.patch('/fac/payments/:payment_id/status', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!(await featureEnabled(c.env,'BOA_PAYMENTS_ENABLED'))) return c.json({error:'boa_payments_paused'},503);
  if (!facSalesRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  const payment=await c.env.DB.prepare('SELECT id,status,amount_minor,paid_amount_minor,provider_reference,bank_reference,evidence_reference,reconciliation_status FROM fac_payments WHERE id=? AND fac_id=?').bind(c.req.param('payment_id'),user.fac_id).first<any>();
  if (!payment) return c.json({error:'payment_not_found'},404);
  const status=typeof body?.status==='string'?body.status:'',allowed:Record<string,string[]>={expected:['submitted','failed','overdue','disputed'],submitted:['approved','paid','partially_paid','failed','returned','disputed','overdue'],approved:['paid','partially_paid','failed','returned','disputed'],partially_paid:['paid','failed','returned','disputed'],paid:['reconciled','disputed'],failed:['submitted','disputed'],returned:['submitted','disputed'],disputed:['submitted','approved','paid'],overdue:['submitted','approved','paid','disputed'],reconciled:[]};
  if (!allowed[payment.status]?.includes(status)) return c.json({error:'invalid_payment_transition'},409);
  const providerRef=typeof body?.provider_reference==='string'?body.provider_reference.trim().slice(0,160)||null:payment.provider_reference,bankRef=typeof body?.bank_reference==='string'?body.bank_reference.trim().slice(0,160)||null:payment.bank_reference,evidenceRef=typeof body?.evidence_reference==='string'?body.evidence_reference.trim().slice(0,240)||null:payment.evidence_reference;
  const paidAmount=status==='partially_paid'?Math.round(Number(body?.paid_amount)*100):status==='paid'||status==='reconciled'?Number(payment.amount_minor):status==='disputed'?payment.paid_amount_minor:null;
  if (status==='partially_paid'&&(!Number.isSafeInteger(paidAmount)||paidAmount<=0||paidAmount>=Number(payment.amount_minor))) return c.json({error:'partial_paid_amount_invalid'},400);
  if (['paid','partially_paid','reconciled'].includes(status)&&!providerRef&&!bankRef&&!evidenceRef) return c.json({error:'paid_status_requires_evidence_or_reference'},422);
  const reconciliation=status==='reconciled'?(body?.reconciliation_status==='matched'?'matched':null):payment.reconciliation_status;
  if (status==='reconciled'&&reconciliation!=='matched') return c.json({error:'reconciliation_match_required'},422);
  const now=new Date().toISOString();
  await c.env.DB.prepare(`UPDATE fac_payments SET status=?,paid_amount_minor=?,provider_reference=?,bank_reference=?,evidence_reference=?,paid_at=CASE WHEN ? IN ('paid','reconciled','partially_paid') THEN COALESCE(paid_at,?) ELSE paid_at END,reconciliation_status=?,approved_by=CASE WHEN ?='approved' THEN ? ELSE approved_by END,updated_at=CURRENT_TIMESTAMP WHERE id=? AND fac_id=?`).bind(status,paidAmount,providerRef,bankRef,evidenceRef,status,now,reconciliation||'unreconciled',status,user.id,payment.id,user.fac_id).run();
  await writeAudit(c.env.DB,user,'fac.payment_status_changed','fac_payment',payment.id,{fac_id:user.fac_id,from:payment.status,to:status,paid_amount_minor:paidAmount,provider_reference:providerRef,bank_reference:bankRef,evidence_reference:evidenceRef,reconciliation_status:reconciliation});
  return c.json({payment_id:payment.id,status,paid_amount_minor:paidAmount,reconciliation_status:reconciliation||'unreconciled'});
});

app.post('/fac/receipts/:receipt_id/settlement-estimate', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!(await featureEnabled(c.env,'BOA_PAYMENTS_ENABLED'))) return c.json({error:'boa_payments_paused'},503);
  if (!facSalesRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any; try { body=await c.req.json(); } catch { return c.json({error:'invalid_json'},400); }
  if (!Array.isArray(body?.deductions)||body.deductions.length>30) return c.json({error:'settlement_deductions_required'},400);
  const receipt=await c.env.DB.prepare(`SELECT r.id,r.cohort_id,r.pipeline_id,s.id AS sale_id,s.expected_gross_proceeds,c.settlement_route,a.repayment_obligation FROM fac_warehouse_receipts r JOIN fac_sales s ON s.receipt_id=r.id AND s.fac_id=r.fac_id JOIN fac_cohorts c ON c.id=r.cohort_id AND c.fac_id=r.fac_id LEFT JOIN fac_allocations a ON a.pipeline_id=r.pipeline_id AND a.fac_id=r.fac_id AND a.status='approved' WHERE r.id=? AND r.fac_id=?`).bind(c.req.param('receipt_id'),user.fac_id).first<any>();
  if (!receipt) return c.json({error:'selected_sale_route_required'},409);
  const names=new Set(['loan_principal','interest_and_approved_fees','insurance','transport','storage','fac_service_fee','other']);const seen=new Set<string>();const deductions:any[]=[];let total=0,loanTotal=0;
  for (const line of body.deductions) { const type=typeof line?.type==='string'?line.type:'',amount=Number(line?.amount),reason=typeof line?.reason==='string'?line.reason.trim().slice(0,300):'',authority=typeof line?.authority==='string'?line.authority.trim().slice(0,160):'';if(!names.has(type)||seen.has(type)||!Number.isFinite(amount)||amount<0||amount>1e12||(amount>0&&(reason.length<4||authority.length<3)))return c.json({error:'invalid_settlement_deduction',type:type||null},400);seen.add(type);const minor=Math.round(amount*100);total+=minor;if(type==='loan_principal'||type==='interest_and_approved_fees')loanTotal+=minor;deductions.push({type,amount_minor:minor,reason:reason||null,authority:authority||null}); }
  const gross=Math.round(Number(receipt.expected_gross_proceeds)*100),obligation=Math.round(Number(receipt.repayment_obligation||0)*100);
  if (total>gross) return c.json({error:'deductions_exceed_gross_proceeds'},422);
  if (loanTotal>obligation) return c.json({error:'repayment_deduction_exceeds_recorded_obligation'},422);
  const idValue=id(),net=gross-total,previous=await c.env.DB.prepare('SELECT gross_proceeds_minor,deductions_json,total_deductions_minor,net_estimate_minor FROM fac_settlement_estimates WHERE receipt_id=? AND fac_id=?').bind(receipt.id,user.fac_id).first<any>();
  await c.env.DB.prepare(`INSERT INTO fac_settlement_estimates(id,fac_id,cohort_id,pipeline_id,receipt_id,sale_id,gross_proceeds_minor,deductions_json,total_deductions_minor,net_estimate_minor,settlement_route,recorded_by)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(receipt_id) DO UPDATE SET gross_proceeds_minor=excluded.gross_proceeds_minor,deductions_json=excluded.deductions_json,total_deductions_minor=excluded.total_deductions_minor,net_estimate_minor=excluded.net_estimate_minor,settlement_route=excluded.settlement_route,recorded_by=excluded.recorded_by,updated_at=CURRENT_TIMESTAMP`).bind(idValue,user.fac_id,receipt.cohort_id,receipt.pipeline_id,receipt.id,receipt.sale_id,gross,JSON.stringify(deductions),total,net,receipt.settlement_route,user.id).run();
  await writeAudit(c.env.DB,user,'fac.settlement_estimate_recorded','fac_settlement_estimate',receipt.id,{fac_id:user.fac_id,sale_id:receipt.sale_id,previous,next:{gross_proceeds_minor:gross,deductions,total_deductions_minor:total,net_estimate_minor:net,settlement_route:receipt.settlement_route}});
  return c.json({receipt_id:receipt.id,gross_proceeds_minor:gross,total_deductions_minor:total,net_estimate_minor:net,settlement_route:receipt.settlement_route,estimate_only:true},previous?200:201);
});

app.get('/fac/performance', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!(await featureEnabled(c.env,'PERFORMANCE_REVIEW_ENABLED'))) return c.json({error:'performance_reviews_paused'},503);
  if (!facPerformanceReadRoles.has(String(user.fac_role))) return c.json({error:'forbidden'},403);
  const reviews=await c.env.DB.prepare(`SELECT r.id,r.cohort_id,r.subject_type,r.subject_key,r.pipeline_id,r.period_label,r.rating,r.ratings_json,r.what_went_well,r.what_failed,r.evidence_json,r.recommendation,r.reviewer_notes,r.version,r.previous_review_id,r.status,r.reviewed_at,p.profile_json,p.consent_status,c.programme_name,c.crop FROM fac_performance_reviews r JOIN fac_cohorts c ON c.id=r.cohort_id AND c.fac_id=r.fac_id LEFT JOIN fac_farmer_pipeline p ON p.id=r.pipeline_id AND p.fac_id=r.fac_id WHERE r.fac_id=? ORDER BY r.reviewed_at DESC LIMIT 500`).bind(user.fac_id).all<any>();
  const rows=reviews.results??[],ids=rows.map((row:any)=>row.id),actions:any[]=[];
  for(let offset=0;offset<ids.length;offset+=80){const chunk=ids.slice(offset,offset+80);const page=await c.env.DB.prepare(`SELECT id,review_id,action,owner_name,due_date,status,outcome,created_at,updated_at FROM fac_review_actions WHERE fac_id=? AND review_id IN (${chunk.map(()=>'?').join(',')}) ORDER BY due_date LIMIT 500`).bind(user.fac_id,...chunk).all<any>();actions.push(...(page.results??[]));}
  const byReview=new Map<string,any[]>();for(const action of actions){const list=byReview.get(action.review_id)||[];list.push(action);byReview.set(action.review_id,list);}
  return c.json({reviews:rows.map((row:any)=>{const profile=JSON.parse(row.profile_json||'{}');return {...row,farmer_label:row.consent_status==='confirmed'?profile.name:null,ratings:JSON.parse(row.ratings_json||'[]'),evidence:JSON.parse(row.evidence_json||'[]'),actions:byReview.get(row.id)||[]};})});
});

app.post('/fac/performance-reviews', async c => {
  const user=await sessionUser(c); if (!user||user.role!=='fac'||!user.fac_id) return c.json({error:'unauthorized'},401);
  if (!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))) return c.json({error:'fac_operations_paused'},503);
  if (!(await featureEnabled(c.env,'PERFORMANCE_REVIEW_ENABLED'))) return c.json({error:'performance_reviews_paused'},503);
  if (!['fac_admin','operations_manager'].includes(String(user.fac_role))) return c.json({error:'forbidden'},403);
  let body:any;try{body=await c.req.json();}catch{return c.json({error:'invalid_json'},400);}
  const type=typeof body?.subject_type==='string'?body.subject_type:'',cohortId=typeof body?.cohort_id==='string'?body.cohort_id:'',pipelineId=typeof body?.pipeline_id==='string'?body.pipeline_id:null,period=typeof body?.period_label==='string'?body.period_label.trim().slice(0,80):'',rating=typeof body?.rating==='string'?body.rating:'',recommendation=typeof body?.recommendation==='string'?body.recommendation:'',notes=typeof body?.reviewer_notes==='string'?body.reviewer_notes.trim().slice(0,1200):'';
  if (!['farmer','fac'].includes(type)||!cohortId||!period||!rating||notes.length<10) return c.json({error:'review_fields_required'},400);
  if (type==='farmer'&&!['excellent','good','watch','support_needed'].includes(rating)) return c.json({error:'invalid_farmer_rating'},400);
  if (type==='fac'&&!['strong','stable','watch','intervention_needed'].includes(rating)) return c.json({error:'invalid_fac_rating'},400);
  const recommendationNames=['increase_allocation','maintain_allocation','reduce_allocation','pause_pending_correction','escalate_to_boa','support_visit','agronomy_advice','irrigation_help','repayment_plan','correct_record','none'];
  if (!recommendationNames.includes(recommendation)) return c.json({error:'invalid_recommendation'},400);
  const cohort=await c.env.DB.prepare('SELECT id,status FROM fac_cohorts WHERE id=? AND fac_id=?').bind(cohortId,user.fac_id).first<any>();
  if (!cohort||cohort.status==='draft') return c.json({error:'cohort_not_reviewable'},404);
  let subjectKey=user.fac_id;
  if(type==='farmer') { if(!pipelineId)return c.json({error:'farmer_review_subject_required'},400);const pipeline=await c.env.DB.prepare('SELECT id,cohort_id FROM fac_farmer_pipeline WHERE id=? AND fac_id=?').bind(pipelineId,user.fac_id).first<any>();if(!pipeline||pipeline.cohort_id!==cohortId)return c.json({error:'farmer_out_of_scope'},404);subjectKey=pipelineId; }
  const dimensions=Array.isArray(body?.ratings)?body.ratings:[];
  if(dimensions.length<1||dimensions.length>40||dimensions.some((item:any)=>typeof item?.dimension!=='string'||!item.dimension.trim()||typeof item?.reason!=='string'||item.reason.trim().length<4))return c.json({error:'reasoned_review_dimensions_required'},400);
  const supportRatings=type==='farmer'?['watch','support_needed'].includes(rating):['watch','intervention_needed'].includes(rating);
  const supportRecs=['support_visit','agronomy_advice','irrigation_help','repayment_plan','correct_record'];
  if(supportRatings&&!supportRecs.includes(recommendation))return c.json({error:'support_action_required',message:'A watch or support rating needs a support or correction recommendation. It cannot automatically blacklist the farmer.'},422);
  const whatWentWell=typeof body?.what_went_well==='string'?body.what_went_well.trim().slice(0,1000):'',whatFailed=typeof body?.what_failed==='string'?body.what_failed.trim().slice(0,1000):'';
  const evidence=Array.isArray(body?.evidence_references)?body.evidence_references.filter((value:any)=>typeof value==='string').map((value:string)=>value.trim().slice(0,240)).filter(Boolean).slice(0,40):[];
  const action=body?.corrective_action&&typeof body.corrective_action==='object'?body.corrective_action:null;
  const actionText=action&&typeof action.action==='string'?action.action.trim().slice(0,500):'',owner=action&&typeof action.owner_name==='string'?action.owner_name.trim().slice(0,120):'',due=action&&typeof action.due_date==='string'?action.due_date:'';
  if(recommendation!=='none'&&(!actionText||!owner||!/^\d{4}-\d{2}-\d{2}$/.test(due)||!Number.isFinite(Date.parse(`${due}T00:00:00Z`))))return c.json({error:'corrective_action_owner_due_date_required'},400);
  const current=await c.env.DB.prepare(`SELECT id,version FROM fac_performance_reviews WHERE fac_id=? AND cohort_id=? AND subject_type=? AND subject_key=? AND period_label=? AND status='published' ORDER BY version DESC LIMIT 1`).bind(user.fac_id,cohortId,type,subjectKey,period).first<any>();
  const reviewId=id(),version=Number(current?.version||0)+1,now=new Date().toISOString();
  const statements:any[]=[];
  if(current)statements.push(c.env.DB.prepare("UPDATE fac_performance_reviews SET status='superseded' WHERE id=? AND fac_id=? AND status='published'").bind(current.id,user.fac_id));
  statements.push(c.env.DB.prepare(`INSERT INTO fac_performance_reviews(id,fac_id,cohort_id,subject_type,subject_key,pipeline_id,period_label,rating,ratings_json,what_went_well,what_failed,evidence_json,recommendation,reviewer_notes,version,previous_review_id,status,reviewed_by,reviewed_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'published',?,?)`).bind(reviewId,user.fac_id,cohortId,type,subjectKey,type==='farmer'?pipelineId:null,period,rating,JSON.stringify(dimensions.slice(0,40).map((item:any)=>({dimension:item.dimension.trim().slice(0,100),reason:item.reason.trim().slice(0,400),rating:typeof item.rating==='string'?item.rating.slice(0,40):null}))),whatWentWell,whatFailed,JSON.stringify(evidence),recommendation,notes,version,current?.id??null,user.id,now));
  if(recommendation!=='none')statements.push(c.env.DB.prepare(`INSERT INTO fac_review_actions(id,fac_id,review_id,action,owner_name,due_date,created_by) VALUES(?,?,?,?,?,?,?)`).bind(id(),user.fac_id,reviewId,actionText,owner,due,user.id));
  await c.env.DB.batch(statements);
  await writeAudit(c.env.DB,user,'fac.performance_review_published','fac_performance_review',reviewId,{fac_id:user.fac_id,cohort_id:cohortId,subject_type:type,subject_key:subjectKey,period_label:period,rating,recommendation,version,previous_review_id:current?.id??null,action:actionText||null,owner:owner||null,due_date:due||null});
  return c.json({review_id:reviewId,version,status:'published',corrective_action_created:recommendation!=='none'},201);
});

app.patch('/fac/review-actions/:action_id', async c => {
  const user=await sessionUser(c);if(!user||user.role!=='fac'||!user.fac_id)return c.json({error:'unauthorized'},401);
  if(!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED')))return c.json({error:'fac_operations_paused'},503);
  if(!(await featureEnabled(c.env,'PERFORMANCE_REVIEW_ENABLED')))return c.json({error:'performance_reviews_paused'},503);
  if(!['fac_admin','operations_manager','field_supervisor'].includes(String(user.fac_role)))return c.json({error:'forbidden'},403);
  let body:any;try{body=await c.req.json();}catch{return c.json({error:'invalid_json'},400);}
  const status=typeof body?.status==='string'?body.status:'',outcome=typeof body?.outcome==='string'?body.outcome.trim().slice(0,500):'';
  if(!['open','in_progress','completed','cancelled'].includes(status)||(status==='completed'&&outcome.length<5))return c.json({error:'invalid_action_update'},400);
  const action=await c.env.DB.prepare('SELECT id,review_id,status FROM fac_review_actions WHERE id=? AND fac_id=?').bind(c.req.param('action_id'),user.fac_id).first<any>();
  if(!action)return c.json({error:'action_not_found'},404);
  await c.env.DB.prepare('UPDATE fac_review_actions SET status=?,outcome=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND fac_id=?').bind(status,outcome||null,action.id,user.fac_id).run();
  await writeAudit(c.env.DB,user,'fac.review_action_updated','fac_review_action',action.id,{fac_id:user.fac_id,review_id:action.review_id,from:action.status,to:status,outcome:outcome||null});
  return c.json({action_id:action.id,status});
});

app.get('/fac/reports/:report', async c => {
  const user=await sessionUser(c);if(!user||user.role!=='fac'||!user.fac_id)return c.json({error:'unauthorized'},401);
  if(!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED')))return c.json({error:'fac_operations_paused'},503);
  const reportPath=c.req.param('report'),report=reportPath.endsWith('.csv')?reportPath.slice(0,-4):'',csv=(rows:any[][])=>rows.map(row=>row.map(value=>{const text=String(value??'');return /[",\r\n]/.test(text)?`"${text.replaceAll('"','""')}"`:text;}).join(',')).join('\r\n');
  if(report==='payments'&&!(await featureEnabled(c.env,'BOA_PAYMENTS_ENABLED')))return c.json({error:'boa_payments_paused'},503);
  if(report==='performance'&&!(await featureEnabled(c.env,'PERFORMANCE_REVIEW_ENABLED')))return c.json({error:'performance_reviews_paused'},503);
  let headers:string[],rows:any[];
  if(report==='farmer-pipeline'){
    if(!['fac_admin','operations_manager','field_supervisor'].includes(String(user.fac_role)))return c.json({error:'forbidden'},403);
    headers=['cohort','crop','farmer_name','phone','community','source','status','verification','consent','proposed_hectares'];
    const result=await c.env.DB.prepare(`SELECT c.programme_name,c.crop,p.profile_json,p.presentation_source,p.status,p.verification_status,p.consent_status,p.proposed_hectares FROM fac_farmer_pipeline p JOIN fac_cohorts c ON c.id=p.cohort_id AND c.fac_id=p.fac_id WHERE p.fac_id=? ORDER BY c.programme_name,p.created_at`).bind(user.fac_id).all<any>();
    rows=(result.results??[]).map((row:any)=>{const profile=JSON.parse(row.profile_json||'{}'),share=row.consent_status==='confirmed';return [row.programme_name,row.crop,share?profile.name:'',share?profile.phone:'',profile.community,row.presentation_source,row.status,row.verification_status,row.consent_status,row.proposed_hectares];});
  }else if(report==='harvest'){
    if(!facAggregationRoles.has(String(user.fac_role)))return c.json({error:'forbidden'},403);
    headers=['receipt_number','cohort','crop','farmer','received_at','gross_kg','tare_kg','net_kg','moisture_percent','grade','accepted_kg','rejected_kg','rejection_reason','sale_route','buyer','expected_gross_ngn'];
    const result=await c.env.DB.prepare(`SELECT r.receipt_number,c.programme_name,c.crop,p.profile_json,p.consent_status,r.received_at,r.gross_weight_kg,r.tare_weight_kg,r.net_weight_kg,r.moisture_percent,r.grade,r.accepted_quantity_kg,r.rejected_quantity_kg,r.rejection_reason,s.route_type,s.buyer_name,s.expected_gross_proceeds FROM fac_warehouse_receipts r JOIN fac_cohorts c ON c.id=r.cohort_id AND c.fac_id=r.fac_id JOIN fac_farmer_pipeline p ON p.id=r.pipeline_id AND p.fac_id=r.fac_id LEFT JOIN fac_sales s ON s.receipt_id=r.id AND s.fac_id=r.fac_id WHERE r.fac_id=? ORDER BY r.received_at`).bind(user.fac_id).all<any>();
    rows=(result.results??[]).map((row:any)=>[row.receipt_number,row.programme_name,row.crop,row.consent_status==='confirmed'?JSON.parse(row.profile_json||'{}').name:'',row.received_at,row.gross_weight_kg,row.tare_weight_kg,row.net_weight_kg,row.moisture_percent,row.grade,row.accepted_quantity_kg,row.rejected_quantity_kg,row.rejection_reason,row.route_type,row.buyer_name,row.expected_gross_proceeds]);
  }else if(report==='inventory'){
    if(!facInventoryRoles.has(String(user.fac_role)))return c.json({error:'forbidden'},403);
    headers=['item','unit','event','quantity','quantity_delta','destination_type','destination','farmer_pipeline_id','reason','recorded_at'];
    const result=await c.env.DB.prepare(`SELECT i.item_name,i.unit,e.event_type,e.quantity,e.quantity_delta,e.destination_type,e.destination_ref,e.pipeline_id,e.reason,e.created_at FROM fac_inventory_events e JOIN fac_inventory_items i ON i.id=e.item_id AND i.fac_id=e.fac_id WHERE e.fac_id=? ORDER BY e.created_at`).bind(user.fac_id).all<any>();rows=(result.results??[]).map((row:any)=>Object.values(row));
  }else if(report==='payments'){
    if(!facSalesRoles.has(String(user.fac_role)))return c.json({error:'forbidden'},403);
    headers=['cohort_id','payment_reference','payment_type','payer','payee','amount','paid_amount','purpose','due_date','status','reconciliation_status','provider_reference','bank_reference','evidence_reference','paid_at','receipt_id','pipeline_id'];
    const result=await c.env.DB.prepare(`SELECT cohort_id,payment_reference,payment_type,payer,payee,amount_minor,paid_amount_minor,purpose,due_date,status,reconciliation_status,provider_reference,bank_reference,evidence_reference,paid_at,receipt_id,pipeline_id FROM fac_payments WHERE fac_id=? ORDER BY created_at`).bind(user.fac_id).all<any>();rows=(result.results??[]).map((row:any)=>[row.cohort_id,row.payment_reference,row.payment_type,row.payer,row.payee,Number(row.amount_minor)/100,row.paid_amount_minor==null?'':Number(row.paid_amount_minor)/100,row.purpose,row.due_date,row.status,row.reconciliation_status,row.provider_reference,row.bank_reference,row.evidence_reference,row.paid_at,row.receipt_id,row.pipeline_id]);
  }else if(report==='performance'){
    if(!['fac_admin','operations_manager'].includes(String(user.fac_role)))return c.json({error:'forbidden'},403);
    headers=['cohort','subject_type','subject_key','period','rating','recommendation','what_went_well','what_failed','reviewer_notes','reviewed_at'];
    const result=await c.env.DB.prepare(`SELECT c.programme_name,r.subject_type,r.subject_key,r.period_label,r.rating,r.recommendation,r.what_went_well,r.what_failed,r.reviewer_notes,r.reviewed_at FROM fac_performance_reviews r JOIN fac_cohorts c ON c.id=r.cohort_id AND c.fac_id=r.fac_id WHERE r.fac_id=? AND r.status='published' ORDER BY r.reviewed_at`).bind(user.fac_id).all<any>();rows=(result.results??[]).map((row:any)=>Object.values(row));
  }else if(report==='afan'){
    if(!['fac_admin','operations_manager','field_supervisor'].includes(String(user.fac_role)))return c.json({error:'forbidden'},403);
    headers=['chapter','lga','community','farmers_presented','duplicates_flagged','verified','approved','submitted_to_boa','farmers_harvested','repayments_complete','rejected','waitlisted'];
    const result=await c.env.DB.prepare(`SELECT COALESCE(p.afan_chapter,'Not recorded') AS chapter,COALESCE(json_extract(p.profile_json,'$.lga'),'Not recorded') AS lga,COALESCE(json_extract(p.profile_json,'$.community'),'Not recorded') AS community,COUNT(*) AS farmers_presented,SUM(CASE WHEN json_array_length(p.duplicate_flags_json)>0 THEN 1 ELSE 0 END) AS duplicates_flagged,SUM(CASE WHEN p.verification_status='accepted' THEN 1 ELSE 0 END) AS verified,SUM(CASE WHEN p.status='approved' THEN 1 ELSE 0 END) AS approved,SUM(CASE WHEN p.status='submitted_to_boa' THEN 1 ELSE 0 END) AS submitted_to_boa,SUM(CASE WHEN EXISTS(SELECT 1 FROM fac_warehouse_receipts r WHERE r.fac_id=p.fac_id AND r.pipeline_id=p.id AND r.accepted_quantity_kg>0) THEN 1 ELSE 0 END) AS farmers_harvested,SUM(CASE WHEN EXISTS(SELECT 1 FROM fac_allocations a WHERE a.fac_id=p.fac_id AND a.pipeline_id=p.id AND a.status='approved') AND COALESCE((SELECT SUM(pay.amount_minor) FROM fac_payments pay WHERE pay.fac_id=p.fac_id AND pay.pipeline_id=p.id AND pay.payment_type='boa_repayment' AND pay.status IN ('paid','reconciled')),0)>=COALESCE((SELECT CAST(ROUND(a.repayment_obligation*100) AS INTEGER) FROM fac_allocations a WHERE a.fac_id=p.fac_id AND a.pipeline_id=p.id AND a.status='approved'),9223372036854775807) THEN 1 ELSE 0 END) AS repayments_complete,SUM(CASE WHEN p.status='rejected' THEN 1 ELSE 0 END) AS rejected,SUM(CASE WHEN p.status='waitlisted' THEN 1 ELSE 0 END) AS waitlisted FROM fac_farmer_pipeline p WHERE p.fac_id=? AND p.presentation_source='afan' GROUP BY chapter,lga,community ORDER BY chapter,lga,community`).bind(user.fac_id).all<any>();rows=(result.results??[]).map((row:any)=>Object.values(row));
  }else return c.json({error:'report_not_found'},404);
  await writeAudit(c.env.DB,user,'fac.report_exported','fac_report',report,{fac_id:user.fac_id,row_count:rows.length,report});
  c.header('Content-Type','text/csv; charset=utf-8');c.header('Content-Disposition',`attachment; filename="faaas-${report}.csv"`);c.header('Cache-Control','no-store');
  return c.text(csv([headers,...rows]));
});

app.get('/v1/hq/fac-reports/afan', async c => {
  const user=await sessionUser(c);if(!user||user.role!=='hq')return c.json({error:'unauthorized'},401);
  if(!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED')))return c.json({error:'fac_operations_paused'},503);
  const facId=c.req.query('fac_id');
  const sql=`SELECT p.fac_id,c.id AS cohort_id,c.programme_name,c.crop,COALESCE(p.afan_chapter,'Not recorded') AS chapter,COALESCE(json_extract(p.profile_json,'$.lga'),'Not recorded') AS lga,COALESCE(json_extract(p.profile_json,'$.community'),'Not recorded') AS community,COUNT(*) AS farmers_presented,SUM(CASE WHEN json_array_length(p.duplicate_flags_json)>0 THEN 1 ELSE 0 END) AS duplicates_flagged,SUM(CASE WHEN p.verification_status='accepted' THEN 1 ELSE 0 END) AS verified,SUM(CASE WHEN p.status='approved' THEN 1 ELSE 0 END) AS approved,SUM(CASE WHEN p.status='submitted_to_boa' THEN 1 ELSE 0 END) AS submitted_to_boa,SUM(CASE WHEN EXISTS(SELECT 1 FROM fac_warehouse_receipts r WHERE r.fac_id=p.fac_id AND r.pipeline_id=p.id AND r.accepted_quantity_kg>0) THEN 1 ELSE 0 END) AS farmers_harvested,SUM(CASE WHEN EXISTS(SELECT 1 FROM fac_allocations a WHERE a.fac_id=p.fac_id AND a.pipeline_id=p.id AND a.status='approved') AND COALESCE((SELECT SUM(pay.amount_minor) FROM fac_payments pay WHERE pay.fac_id=p.fac_id AND pay.pipeline_id=p.id AND pay.payment_type='boa_repayment' AND pay.status IN ('paid','reconciled')),0)>=COALESCE((SELECT CAST(ROUND(a.repayment_obligation*100) AS INTEGER) FROM fac_allocations a WHERE a.fac_id=p.fac_id AND a.pipeline_id=p.id AND a.status='approved'),9223372036854775807) THEN 1 ELSE 0 END) AS repayments_complete,SUM(CASE WHEN p.status='rejected' THEN 1 ELSE 0 END) AS rejected,SUM(CASE WHEN p.status='waitlisted' THEN 1 ELSE 0 END) AS waitlisted FROM fac_farmer_pipeline p JOIN fac_cohorts c ON c.id=p.cohort_id AND c.fac_id=p.fac_id WHERE p.presentation_source='afan'${facId?' AND p.fac_id=?':''} GROUP BY p.fac_id,c.id,chapter,lga,community ORDER BY p.fac_id,c.id,chapter,lga,community`;
  const rows=facId?await c.env.DB.prepare(sql).bind(facId).all<any>():await c.env.DB.prepare(sql).all<any>();
  return c.json({report:'aggregated_afan_pipeline_only',contains_farmer_level_records:false,rows:rows.results??[]});
});

app.get('/v1/hq/fac-performance-reviews', async c => {
  const user=await sessionUser(c);if(!user||user.role!=='hq')return c.json({error:'unauthorized'},401);
  if(!(await featureEnabled(c.env,'FAC_OPERATIONS_ENABLED'))||!(await featureEnabled(c.env,'PERFORMANCE_REVIEW_ENABLED')))return c.json({reviews:[],disabled:true});
  const facId=c.req.query('fac_id');
  const query=`SELECT r.id,r.fac_id,o.company_name,r.cohort_id,c.programme_name,c.crop,r.subject_type,r.subject_key,r.pipeline_id,r.period_label,r.rating,r.ratings_json,r.what_went_well,r.what_failed,r.evidence_json,r.recommendation,r.reviewer_notes,r.version,r.previous_review_id,r.status,r.reviewed_by,r.reviewed_at FROM fac_performance_reviews r JOIN fac_organizations o ON o.id=r.fac_id JOIN fac_cohorts c ON c.id=r.cohort_id AND c.fac_id=r.fac_id ${facId?'WHERE r.fac_id=? ':''}ORDER BY r.reviewed_at DESC LIMIT 1000`;
  const rows=facId?await c.env.DB.prepare(query).bind(facId).all<any>():await c.env.DB.prepare(query).all<any>();
  return c.json({reviews:(rows.results??[]).map((row:any)=>({...row,ratings:JSON.parse(row.ratings_json||'[]'),evidence:JSON.parse(row.evidence_json||'[]')}))});
});

app.get('/aggregator/dashboard', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'aggregator' || !user.aggregator_id) return c.json({ error: 'unauthorized' }, 401);
  if (!(await featureEnabled(c.env,'BUYER_BATCH_RELEASE_ENABLED'))) return c.json({ error: 'buyer_batch_release_paused', message: 'Bulk buyer supply access is paused by Main Office.' }, 503);
  const aggregator = await c.env.DB.prepare("SELECT id,value_json FROM app_records WHERE collection='aggregators' AND id=?").bind(user.aggregator_id).first<any>();
  if (!aggregator) return c.json({ error: 'aggregator_not_found' }, 404);
  const details = stripAggregatorPrivateFields(JSON.parse(aggregator.value_json));
  const deliveries = await c.env.DB.prepare(`SELECT id,value_json FROM app_records WHERE collection='deliveries'
    AND json_extract(value_json,'$.aggregatorId')=? ORDER BY created_at DESC LIMIT 500`).bind(aggregator.id).all<any>();
  const safeDeliveries = (deliveries.results ?? []).flatMap((row: any) => {
    try {
      const value = JSON.parse(row.value_json);
      const quantity = Number(value.quantityKg);
      if (!Number.isFinite(quantity) || quantity <= 0) return [];
      return [{ id: row.id, crop: String(value.crop ?? '').slice(0,80), quantity_kg: quantity,
        delivery_date: String(value.deliveryDate ?? '').slice(0,32), status: String(value.status ?? 'recorded').slice(0,32) }];
    } catch { return []; }
  });
  const deliveryIds = safeDeliveries.map((delivery: any) => delivery.id);
  const paymentRows: any[] = [];
  for (let offset = 0; offset < deliveryIds.length; offset += 80) {
    const chunk = deliveryIds.slice(offset, offset + 80);
    const page = await c.env.DB.prepare(`SELECT value_json FROM app_records WHERE collection='payments'
      AND json_extract(value_json,'$.deliveryId') IN (${chunk.map(() => '?').join(',')})
      AND (json_extract(value_json,'$.aggregatorId')=? OR json_extract(value_json,'$.aggregatorId') IS NULL)
      LIMIT 500`).bind(...chunk, aggregator.id).all<any>();
    paymentRows.push(...(page.results ?? []));
  }
  const paymentsByDelivery = new Map<string, any>();
  for (const row of paymentRows) {
    try { const payment = JSON.parse(row.value_json); if (typeof payment.deliveryId === 'string') paymentsByDelivery.set(payment.deliveryId, payment); } catch {}
  }
  const groups = new Map<string, any>();
  for (const delivery of safeDeliveries) {
    const key = `${delivery.crop}|${delivery.delivery_date}`;
    const group = groups.get(key) ?? { crop: delivery.crop || 'Crop not recorded', delivery_date: delivery.delivery_date || null, quantity_kg: 0, delivery_count: 0, paid_count: 0, pending_count: 0, recorded_gross_amount: 0, paid_gross_amount: 0 };
    const payment = paymentsByDelivery.get(delivery.id);
    const gross = Number(payment?.grossAmount);
    group.quantity_kg += delivery.quantity_kg;
    group.delivery_count += 1;
    if (payment && Number.isFinite(gross) && gross >= 0) {
      group.recorded_gross_amount += gross;
      if (payment.status === 'Paid') { group.paid_count += 1; group.paid_gross_amount += gross; }
      else group.pending_count += 1;
    }
    groups.set(key, group);
  }
  const supplyBatches = [...groups.values()].map((group: any) => ({
    ...group,
    payment_status: group.paid_count === group.delivery_count && group.delivery_count > 0 ? 'paid' : group.paid_count ? 'partially_paid' : group.pending_count ? 'pending' : 'not_recorded'
  }));
  return c.json({
    aggregator: { id: aggregator.id, name: details.name ?? null, state: details.state ?? null, lga: details.lga ?? null },
    demand: { crop: typeof details.crop === 'string' ? details.crop : null, target_kg: Number.isFinite(Number(details.demandKg)) ? Number(details.demandKg) : null, indicative_price_per_kg: Number.isFinite(Number(details.pricePerKg)) ? Number(details.pricePerKg) : null },
    summary: {
      delivered_kg: safeDeliveries.reduce((total: number, delivery: any) => total + delivery.quantity_kg, 0),
      delivery_count: safeDeliveries.length,
      recorded_gross_amount: supplyBatches.reduce((total: number, group: any) => total + group.recorded_gross_amount, 0),
      paid_gross_amount: supplyBatches.reduce((total: number, group: any) => total + group.paid_gross_amount, 0),
      pending_payment_count: supplyBatches.reduce((total: number, group: any) => total + group.pending_count, 0)
    },
    supply_batches: supplyBatches,
    supply_access: 'active'
  });
});

app.get('/agent/dashboard', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  const agent = await c.env.DB.prepare('SELECT id,name,unique_agent_id,phone,community,lga,state FROM agents WHERE id=?').bind(user.agent_id).first<any>();
  if (!agent) return c.json({ error: 'agent_not_found' }, 404);
  const [farmers, plots, tasks, correctionTasks, applications, whatsappIdentity] = await Promise.all([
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
    c.env.DB.prepare(`SELECT id,status,profile_json,postcode,postcode_result_json,created_at FROM farmer_applications WHERE agent_id=? ORDER BY created_at DESC LIMIT 200`).bind(user.agent_id).all<any>(),
    c.env.DB.prepare("SELECT phone_e164,status,linked_at FROM whatsapp_identities WHERE agent_id=?").bind(user.agent_id).first<any>()
  ]);
  const farmerRecords = farmers.results.map((row: any) => ({ id: row.id, name: row.name, phone: maskPhone(row.phone), community: row.community, lga: row.lga, state: row.state, plot_count: Number(row.plot_count) }));
  const plotRecords = plots.results.map((row: any) => ({ id: row.id, farmer_id: row.farmer_id, farmer_name: row.farmer_name, crop: row.declared_crop, claimed_area_ha: row.claimed_area_ha, community: row.community, profile: row.profile_json ? JSON.parse(row.profile_json) : {}, latest_job_id: row.latest_job_id, latest_job_status: row.latest_job_status, latest_review_state: row.latest_review_state, review_flags: row.latest_flags_json ? JSON.parse(row.latest_flags_json) : [] }));
  const taskRecords = tasks.results.map((row: any) => ({ id: row.id, ...JSON.parse(row.value_json) }));
  const farmerApplications = applications.results.map((row: any) => ({ id: row.id, status: row.status, profile: JSON.parse(row.profile_json), postcode: row.postcode, postcode_result: row.postcode_result_json ? JSON.parse(row.postcode_result_json) : null, created_at: row.created_at }));
  return c.json({ agent, whatsapp: { linked: whatsappIdentity?.status === 'linked', status: whatsappIdentity?.status ?? 'unlinked', phone: whatsappIdentity?.phone_e164 ? maskPhone(whatsappIdentity.phone_e164) : null, linked_at: whatsappIdentity?.linked_at ?? null }, summary: { farmers: farmerRecords.length, plots: plotRecords.length, tasks: taskRecords.length + correctionTasks.results.length, applications: farmerApplications.filter((row: any) => row.status === 'pending').length, claimed_area_ha: plotRecords.reduce((sum: number, plot: any) => sum + Number(plot.claimed_area_ha || 0), 0) }, farmers: farmerRecords, plots: plotRecords, tasks: taskRecords, correction_tasks: correctionTasks.results, farmer_applications: farmerApplications });
});

app.get('/v1/agent/whatsapp-link', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  const identity = await c.env.DB.prepare("SELECT phone_e164,status,linked_at FROM whatsapp_identities WHERE agent_id=?").bind(user.agent_id).first<any>();
  return c.json({ linked: identity?.status === 'linked', status: identity?.status ?? 'unlinked', phone: identity?.phone_e164 ? maskPhone(identity.phone_e164) : null, linked_at: identity?.linked_at ?? null });
});

app.post('/v1/agent/whatsapp-link', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  if (!(await featureEnabled(c.env,'AGENT_WHATSAPP_INTAKE_ENABLED'))) return c.json({ error: 'whatsapp_intake_paused', message: 'FAaaS WhatsApp intake is paused for maintenance. Main Office will tell you when to continue.' }, 503);
  const agent = await c.env.DB.prepare('SELECT id,phone FROM agents WHERE id=?').bind(user.agent_id).first<any>();
  const phone = canonicalPhone(String(agent?.phone ?? ''));
  const businessNumber = toWhatsAppNumber(String(c.env.WHATSAPP_PUBLIC_NUMBER ?? ''));
  if (!agent || !phone || !businessNumber) return c.json({ error: 'whatsapp_link_unavailable' }, 503);
  const previous = await c.env.DB.prepare("SELECT COUNT(*) AS count FROM whatsapp_link_challenges WHERE agent_id=? AND created_at>=datetime('now','-1 hour')").bind(user.agent_id).first<any>();
  if (Number(previous?.count ?? 0) >= 5) return c.json({ error: 'whatsapp_link_rate_limited' }, 429);
  const bytes = crypto.getRandomValues(new Uint8Array(9));
  const code = hex(bytes).toUpperCase();
  const expiresAt = new Date(Date.now() + 10 * 60_000).toISOString();
  await c.env.DB.prepare('INSERT INTO whatsapp_link_challenges(id,agent_id,code_hash,expires_at) VALUES(?,?,?,?)').bind(id(), user.agent_id, await sha256(code), expiresAt).run();
  const text = encodeURIComponent(`LINK AGENT ${code}`);
  return c.json({ expires_at: expiresAt, link: `https://wa.me/${businessNumber}?text=${text}` });
});

app.post('/v1/agent/visits', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  if (!(await featureEnabled(c.env,'EVIDENCE_SUBMISSION_ENABLED'))) return c.json({ error: 'evidence_intake_paused', message: 'FAaaS evidence intake is paused for maintenance. Your already saved photos are safe. Main Office will tell you when to continue.' }, 503);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const taskRef = typeof body?.task_ref === 'string' ? body.task_ref.trim() : '';
  const farmerId = typeof body?.farmer_id === 'string' ? body.farmer_id.trim() : '';
  const plotId = typeof body?.plot_id === 'string' ? body.plot_id.trim() : '';
  if (!taskRef || !farmerId || !plotId) return c.json({ error: 'task_farmer_plot_required' }, 400);
  const [agent, farmer, plot, task] = await Promise.all([
    c.env.DB.prepare('SELECT id,name,unique_agent_id FROM agents WHERE id=?').bind(user.agent_id).first<any>(),
    c.env.DB.prepare('SELECT id,agent_id,name,profile_json FROM farmers WHERE id=?').bind(farmerId).first<any>(),
    c.env.DB.prepare('SELECT id,farmer_id,agent_id FROM plots WHERE id=?').bind(plotId).first<any>(),
    c.env.DB.prepare("SELECT id,value_json FROM app_records WHERE collection='tasks' AND id=?").bind(taskRef).first<any>()
  ]);
  if (!agent || !farmer || !plot || plot.farmer_id !== farmerId || farmer.agent_id !== user.agent_id || plot.agent_id !== user.agent_id) return c.json({ error: 'field_scope_mismatch' }, 403);
  if (!task) return c.json({ error: 'task_not_found' }, 404);
  let taskValue: any;
  try { taskValue = JSON.parse(task.value_json); } catch { return c.json({ error: 'task_invalid' }, 409); }
  const assigned = taskValue.agentId === agent.unique_agent_id || taskValue.assignedAgent === agent.name || taskValue.agentName === agent.name;
  if (!assigned || taskValue.done === true || taskValue.status === 'cancelled') return c.json({ error: 'task_not_assigned_or_open' }, 403);
  const prior = await c.env.DB.prepare("SELECT id,state FROM field_visits WHERE agent_id=? AND task_ref=? AND state='in_progress' ORDER BY created_at DESC LIMIT 1").bind(user.agent_id, taskRef).first<any>();
  if (prior) {
    const priorPackage = await c.env.DB.prepare("SELECT id FROM evidence_packages WHERE visit_id=? AND status='draft' ORDER BY version DESC LIMIT 1").bind(prior.id).first<any>();
    const linked = await c.env.DB.prepare("SELECT id FROM whatsapp_identities WHERE agent_id=? AND status='linked'").bind(user.agent_id).first<any>();
    if (linked && priorPackage) await c.env.DB.prepare("UPDATE whatsapp_sessions SET visit_id=?,package_id=?,farmer_id=?,plot_id=?,task_ref=?,state='collecting_location',context_json='{}',expires_at=datetime('now','+6 hours'),updated_at=CURRENT_TIMESTAMP WHERE identity_id=?").bind(prior.id,priorPackage.id,farmerId,plotId,taskRef,linked.id).run();
    return c.json({ visit_id: prior.id, package_id: priorPackage?.id ?? null, status: 'resumed' }, 200);
  }
  const visitId = id(), packageId = id();
  await c.env.DB.batch([
    c.env.DB.prepare('INSERT INTO field_visits(id,agent_id,farmer_id,plot_id,task_ref) VALUES(?,?,?,?,?)').bind(visitId,user.agent_id,farmerId,plotId,taskRef),
    c.env.DB.prepare('INSERT INTO evidence_packages(id,visit_id,agent_id,farmer_id,plot_id,task_ref) VALUES(?,?,?,?,?,?)').bind(packageId,visitId,user.agent_id,farmerId,plotId,taskRef),
    c.env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'agent','visit_started','{}')").bind(id(),packageId,user.id)
  ]);
  const linked = await c.env.DB.prepare("SELECT id FROM whatsapp_identities WHERE agent_id=? AND status='linked'").bind(user.agent_id).first<any>();
  if (linked) {
    let farmerProfile: any = {}; try { farmerProfile = JSON.parse(farmer.profile_json || '{}'); } catch {}
    await c.env.DB.prepare("UPDATE whatsapp_sessions SET visit_id=?,package_id=?,farmer_id=?,plot_id=?,task_ref=?,state='collecting_location',context_json=?,expires_at=datetime('now','+6 hours'),updated_at=CURRENT_TIMESTAMP WHERE identity_id=?")
      .bind(visitId,packageId,farmerId,plotId,taskRef,JSON.stringify({ farmer_code: farmerProfile.farmer_code || farmerProfile.farmerId || 'Assigned farmer', task_title: taskValue.title || taskValue.type || 'Farm visit' }),linked.id).run();
  }
  return c.json({ visit_id: visitId, package_id: packageId, status: 'in_progress' }, 201);
});

app.post('/v1/agent/visits/:visit_id/location-pins', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  if (!(await featureEnabled(c.env,'EVIDENCE_SUBMISSION_ENABLED'))) return c.json({ error: 'evidence_intake_paused', message: 'FAaaS evidence intake is paused for maintenance. Your already saved photos are safe. Main Office will tell you when to continue.' }, 503);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const longitude = Number(body?.longitude), latitude = Number(body?.latitude);
  const requestedLabel = body?.label == null || body.label === '' ? null : String(body.label).toLowerCase();
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180 || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) return c.json({ error: 'location_invalid' }, 400);
  if (requestedLabel !== null && !['centre','boundary','issue'].includes(requestedLabel)) return c.json({ error: 'location_label_invalid' }, 400);
  const visit = await c.env.DB.prepare("SELECT id,agent_id,farmer_id,plot_id FROM field_visits WHERE id=? AND state='in_progress'").bind(c.req.param('visit_id')).first<any>();
  if (!visit) return c.json({ error: 'visit_not_found' }, 404);
  if (visit.agent_id !== user.agent_id) return c.json({ error: 'visit_out_of_scope' }, 403);
  const packageRow = await c.env.DB.prepare("SELECT id,model_job_id FROM evidence_packages WHERE visit_id=? AND status='draft' ORDER BY version DESC LIMIT 1").bind(visit.id).first<any>();
  if (!packageRow) return c.json({ error: 'draft_package_not_found' }, 409);
  const saved = await c.env.DB.prepare('SELECT COUNT(*) AS count FROM visit_location_pins WHERE visit_id=?').bind(visit.id).first<any>();
  const label = requestedLabel ?? defaultLocationLabel(Number(saved?.count ?? 0));
  const pinId = id();
  await c.env.DB.prepare('INSERT INTO visit_location_pins(id,visit_id,package_id,agent_id,farmer_id,plot_id,longitude,latitude,label,label_source,captured_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
    .bind(pinId,visit.id,packageRow.id,visit.agent_id,visit.farmer_id,visit.plot_id,longitude,latitude,label,requestedLabel ? 'agent' : 'default',new Date().toISOString()).run();
  await c.env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'agent','location_pin_saved',?)")
    .bind(id(),packageRow.id,user.id,JSON.stringify({ label, label_source: requestedLabel ? 'agent' : 'default' })).run();
  return c.json({ pin_id: pinId, saved: true, label, label_source: requestedLabel ? 'agent' : 'default' }, 201);
});

app.patch('/v1/field-visits/:visit_id/location-pins/:pin_id/label', async c => {
  const user = await sessionUser(c);
  if (!user || !['agent','hq'].includes(user.role)) return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const label = typeof body?.label === 'string' ? body.label.toLowerCase() : '';
  if (!['centre','boundary','issue'].includes(label)) return c.json({ error: 'location_label_invalid' }, 400);
  const pin = await c.env.DB.prepare(`SELECT p.id,p.package_id,p.agent_id,p.label,p.label_source,ep.status AS package_status,
      (SELECT id FROM evidence_packages WHERE visit_id=p.visit_id AND status='draft' ORDER BY version DESC LIMIT 1) AS active_package_id
    FROM visit_location_pins p JOIN evidence_packages ep ON ep.id=p.package_id WHERE p.id=? AND p.visit_id=?`).bind(c.req.param('pin_id'),c.req.param('visit_id')).first<any>();
  if (!pin) return c.json({ error: 'pin_not_found' }, 404);
  if (user.role === 'agent' && (pin.agent_id !== user.agent_id || pin.package_status !== 'draft' || pin.active_package_id !== pin.package_id)) return c.json({ error: 'pin_out_of_scope_or_immutable' }, 403);
  const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0,500) : '';
  if (user.role === 'hq' && reason.length < 10) return c.json({ error: 'main_office_correction_reason_required' }, 422);
  const source = user.role === 'hq' ? 'main_office' : 'agent';
  await c.env.DB.prepare('UPDATE visit_location_pins SET label=?,label_source=?,label_updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(label,source,user.id,pin.id).run();
  await c.env.DB.prepare('INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,?,?,?)')
    .bind(id(),pin.package_id,user.id,user.role,user.role === 'hq' ? 'location_label_corrected' : 'location_label_updated',JSON.stringify({ previous_label: pin.label, label, label_source: source, reason: user.role === 'hq' ? reason : null })).run();
  await writeAudit(c.env.DB,user,user.role === 'hq' ? 'field_location_pin.label_corrected' : 'field_location_pin.label_updated','field_location_pin',pin.id,{ previous_label: pin.label, label, reason: user.role === 'hq' ? reason : null, package_id: pin.package_id });
  return c.json({ pin_id: pin.id, label, label_source: source });
});

app.post('/v1/agent/visits/:visit_id/boundary-points', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  if (!(await featureEnabled(c.env,'EVIDENCE_SUBMISSION_ENABLED'))) return c.json({ error: 'evidence_intake_paused' }, 503);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const longitude = Number(body?.longitude), latitude = Number(body?.latitude);
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180 || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) return c.json({ error: 'location_invalid' }, 400);
  const visit = await c.env.DB.prepare("SELECT id,agent_id FROM field_visits WHERE id=? AND state='in_progress'").bind(c.req.param('visit_id')).first<any>();
  if (!visit) return c.json({ error: 'visit_not_found' }, 404);
  if (visit.agent_id !== user.agent_id) return c.json({ error: 'visit_out_of_scope' }, 403);
  const existing = await c.env.DB.prepare('SELECT id FROM field_boundary_points WHERE visit_id=? AND agent_id=? ORDER BY sequence DESC LIMIT 1').bind(visit.id,user.agent_id).first<any>();
  const latest = existing ? await c.env.DB.prepare('SELECT sequence FROM field_boundary_points WHERE id=?').bind(existing.id).first<any>() : null;
  const sequence = Number(latest?.sequence ?? 0) + 1;
  const pointId = id();
  await c.env.DB.prepare('INSERT INTO field_boundary_points(id,visit_id,agent_id,sequence,longitude,latitude,captured_at) VALUES(?,?,?,?,?,?,?)').bind(pointId,visit.id,user.agent_id,sequence,longitude,latitude,typeof body?.captured_at === 'string' && Number.isFinite(Date.parse(body.captured_at)) ? body.captured_at : new Date().toISOString()).run();
  return c.json({ saved: true, point_id: pointId, sequence }, 201);
});

app.put('/v1/agent/visits/:visit_id/boundary-track', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  if (!(await featureEnabled(c.env,'EVIDENCE_SUBMISSION_ENABLED'))) return c.json({ error: 'evidence_intake_paused' }, 503);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  let geometry = body?.track ?? body?.geometry;
  const visit = await c.env.DB.prepare("SELECT id,agent_id FROM field_visits WHERE id=? AND state='in_progress'").bind(c.req.param('visit_id')).first<any>();
  if (!visit) return c.json({ error: 'visit_not_found' }, 404);
  if (visit.agent_id !== user.agent_id) return c.json({ error: 'visit_out_of_scope' }, 403);
  const packageRow = await c.env.DB.prepare("SELECT id,model_job_id FROM evidence_packages WHERE visit_id=? AND status='draft' ORDER BY version DESC LIMIT 1").bind(visit.id).first<any>();
  if (!packageRow) return c.json({ error: 'draft_package_not_found' }, 409);
  if (!geometry) {
    const points = await c.env.DB.prepare('SELECT longitude,latitude FROM field_boundary_points WHERE visit_id=? AND agent_id=? ORDER BY sequence').bind(visit.id,user.agent_id).all<any>();
    geometry = { type: 'LineString', coordinates: (points.results ?? []).map((point: any) => [point.longitude,point.latitude]) };
  }
  const result = walkedPolygon(geometry);
  if (!result) return c.json({ error: 'boundary_track_invalid', message: 'Save at least three valid GPS points around the farm edge.' }, 422);
  const status = polygonSource(true,Boolean(packageRow.model_job_id),false);
  if (packageRow.model_job_id) await c.env.DB.prepare("UPDATE evidence_packages SET boundary_track_json=?,walked_area_ha=?,polygon_status=?,area_method='greenscape_model_with_walked_boundary_context',updated_at=CURRENT_TIMESTAMP WHERE id=?")
    .bind(JSON.stringify(geometry),result.areaHa,status,packageRow.id).run();
  else await c.env.DB.prepare("UPDATE evidence_packages SET boundary_track_json=?,walked_area_ha=?,polygon_geojson=?,area_estimate_ha=?,area_method='walked_boundary_track_geodesic_estimate',polygon_status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?")
    .bind(JSON.stringify(geometry),result.areaHa,result.geojson,result.areaHa,status,packageRow.id).run();
  await c.env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'agent','walked_boundary_saved',?)")
    .bind(id(),packageRow.id,user.id,JSON.stringify({ area_estimate_ha: result.areaHa, area_method: 'walked_boundary_track_geodesic_estimate', class_percentages: false })).run();
  return c.json({ saved: true, polygon_status: status, walked_area_ha: result.areaHa, ...(packageRow.model_job_id ? {} : { area_estimate_ha: result.areaHa, area_method: 'walked_boundary_track_geodesic_estimate' }), class_percentages: null });
});

app.post('/v1/agent/visits/:visit_id/submit', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  if (!(await featureEnabled(c.env,'EVIDENCE_SUBMISSION_ENABLED'))) return c.json({ error: 'evidence_intake_paused', message: 'FAaaS evidence intake is paused for maintenance. Your already saved photos are safe. Main Office will tell you when to continue.' }, 503);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const visit = await c.env.DB.prepare("SELECT id,agent_id,farmer_id,plot_id,task_ref FROM field_visits WHERE id=? AND state='in_progress'").bind(c.req.param('visit_id')).first<any>();
  if (!visit) return c.json({ error: 'visit_not_found' }, 404);
  if (visit.agent_id !== user.agent_id) return c.json({ error: 'visit_out_of_scope' }, 403);
  const pkg = await c.env.DB.prepare("SELECT * FROM evidence_packages WHERE visit_id=? AND status='draft' ORDER BY version DESC LIMIT 1").bind(visit.id).first<any>();
  if (!pkg) return c.json({ error: 'draft_package_not_found' }, 409);
  const [pins, files] = await Promise.all([
    c.env.DB.prepare('SELECT COUNT(*) AS count FROM visit_location_pins WHERE package_id=?').bind(pkg.id).first<any>(),
    c.env.DB.prepare("SELECT category,COUNT(*) AS count FROM evidence_files WHERE package_id=? AND status='stored' GROUP BY category").bind(pkg.id).all<any>()
  ]);
  const counts = Object.fromEntries((files.results ?? []).map((row: any) => [row.category,Number(row.count)]));
  const locationException = typeof body?.location_exception_reason === 'string' ? body.location_exception_reason.trim().slice(0,500) : '';
  const requestReviewReason = typeof body?.request_review_reason === 'string' ? body.request_review_reason.trim().slice(0,500) : '';
  const missing = [!Number(pins?.count ?? 0) && locationException.length < 10 ? 'location_or_exception' : '', !counts.wide ? 'wide_photo' : '', !counts.crop ? 'crop_photo' : '', !counts.boundary ? 'boundary_photo' : '', !String(pkg.note ?? '').trim() && !pkg.note_skipped ? 'note_or_skip' : ''].filter(Boolean);
  if (missing.length && requestReviewReason.length < 10) return c.json({ error: 'evidence_incomplete', missing, message: 'Add the missing item or choose Request review and explain what could not be collected.' }, 422);
  const hasTrack = Boolean(pkg.boundary_track_json);
  const source = polygonSource(hasTrack, false, false);
  const status = missing.length ? 'submitted' : 'submitted';
  const statements = [
    c.env.DB.prepare("UPDATE evidence_packages SET status=?,location_exception_reason=?,submission_exception=?,polygon_status=CASE WHEN polygon_status='not_measured' THEN ? ELSE polygon_status END,submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='draft'").bind(status,locationException || null,requestReviewReason || null,source,pkg.id),
    c.env.DB.prepare("UPDATE field_visits SET state='submitted',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=? AND state='in_progress'").bind(visit.id),
    c.env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'agent','package_submitted',?)").bind(id(),pkg.id,user.id,JSON.stringify({ missing, request_review: Boolean(missing.length), polygon_status: source }))
  ];
  await c.env.DB.batch(statements);
  return c.json({ package_id: pkg.id, status: 'submitted', polygon_status: source, missing, main_office_review: true }, 202);
});

app.post('/v1/agent/evidence-packages/:package_id/continue-correction', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'agent' || !user.agent_id) return c.json({ error: 'unauthorized' }, 401);
  if (!(await featureEnabled(c.env,'EVIDENCE_SUBMISSION_ENABLED'))) return c.json({ error: 'evidence_intake_paused' }, 503);
  const original = await c.env.DB.prepare("SELECT * FROM evidence_packages WHERE id=? AND status='sent_back'").bind(c.req.param('package_id')).first<any>();
  if (!original) return c.json({ error: 'correction_package_not_found' }, 404);
  if (original.agent_id !== user.agent_id) return c.json({ error: 'package_out_of_scope' }, 403);
  const version = Number(original.version) + 1, packageId = id();
  const pins = await c.env.DB.prepare('SELECT * FROM visit_location_pins WHERE package_id=? ORDER BY created_at').bind(original.id).all<any>();
  const files = await c.env.DB.prepare("SELECT * FROM evidence_files WHERE package_id=? AND status='stored' ORDER BY created_at").bind(original.id).all<any>();
  const statements: D1PreparedStatement[] = [
    c.env.DB.prepare(`INSERT INTO evidence_packages(id,visit_id,agent_id,farmer_id,plot_id,task_ref,version,supersedes_package_id,status,note,note_skipped,location_exception_reason,boundary_track_json,walked_area_ha,polygon_status,polygon_geojson,area_estimate_ha,area_method,class_percentages_json,model_job_id)
      VALUES(?,?,?,?,?,?,?,?,'draft',?,?,?,?,?,?,?,?,?,?,?)`).bind(packageId,original.visit_id,original.agent_id,original.farmer_id,original.plot_id,original.task_ref,version,original.id,original.note,original.note_skipped,original.location_exception_reason,original.boundary_track_json,original.walked_area_ha,original.polygon_status,original.polygon_geojson,original.area_estimate_ha,original.area_method,original.class_percentages_json,original.model_job_id),
    c.env.DB.prepare("UPDATE field_visits SET state='in_progress',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(original.visit_id),
    c.env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'agent','correction_version_started',?)").bind(id(),packageId,user.id,JSON.stringify({ supersedes_package_id: original.id, version }))
  ];
  for (const pin of pins.results ?? []) statements.push(c.env.DB.prepare('INSERT INTO visit_location_pins(id,visit_id,package_id,agent_id,farmer_id,plot_id,longitude,latitude,label,label_source,captured_at,label_updated_by) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(id(),pin.visit_id,packageId,pin.agent_id,pin.farmer_id,pin.plot_id,pin.longitude,pin.latitude,pin.label,pin.label_source,pin.captured_at,pin.label_updated_by));
  for (const file of files.results ?? []) statements.push(c.env.DB.prepare('INSERT INTO evidence_files(id,package_id,visit_id,agent_id,farmer_id,plot_id,category,storage_key,sha256,byte_size,content_type,source,wa_media_id,captured_at,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id(),packageId,file.visit_id,file.agent_id,file.farmer_id,file.plot_id,file.category,file.storage_key,file.sha256,file.byte_size,file.content_type,file.source,null,file.captured_at,file.status));
  statements.push(c.env.DB.prepare("UPDATE whatsapp_sessions SET package_id=?,state='correction_collecting_photos',expires_at=datetime('now','+6 hours'),updated_at=CURRENT_TIMESTAMP WHERE agent_id=? AND visit_id=?").bind(packageId,user.agent_id,original.visit_id));
  await c.env.DB.batch(statements);
  return c.json({ package_id: packageId, visit_id: original.visit_id, version, status: 'draft', inherited_files: files.results?.length ?? 0, inherited_pins: pins.results?.length ?? 0 }, 201);
});

app.post('/v1/hq/evidence-packages/:package_id/manual-estimate', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const areaHa = Number(body?.area_estimate_ha), method = typeof body?.area_method === 'string' ? body.area_method.trim().slice(0,120) : '';
  const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0,500) : '';
  if (!Number.isFinite(areaHa) || areaHa <= 0 || areaHa > 10000 || method.length < 3 || reason.length < 10) return c.json({ error: 'manual_estimate_invalid' }, 400);
  const pkg = await c.env.DB.prepare("SELECT id,status FROM evidence_packages WHERE id=? AND status IN ('submitted','in_review')").bind(c.req.param('package_id')).first<any>();
  if (!pkg) return c.json({ error: 'package_not_found' }, 404);
  await c.env.DB.prepare("UPDATE evidence_packages SET polygon_status='manual_estimate',area_estimate_ha=?,area_method=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(areaHa,method,pkg.id).run();
  await c.env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'hq','manual_estimate_recorded',?)").bind(id(),pkg.id,user.id,JSON.stringify({ area_estimate_ha: areaHa, area_method: method, reason })).run();
  await writeAudit(c.env.DB,user,'evidence.manual_estimate_recorded','evidence_package',pkg.id,{ area_estimate_ha: areaHa, area_method: method, reason });
  return c.json({ package_id: pkg.id, polygon_status: 'manual_estimate', area_estimate_ha: areaHa, area_method: method });
});

app.get('/v1/hq/evidence-packages', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  const rows = await c.env.DB.prepare(`SELECT ep.*,f.name AS farmer_name,f.community AS farmer_community,p.declared_crop,p.community AS plot_community,a.name AS agent_name,a.unique_agent_id
    FROM evidence_packages ep JOIN farmers f ON f.id=ep.farmer_id JOIN plots p ON p.id=ep.plot_id JOIN agents a ON a.id=ep.agent_id
    WHERE ep.status IN ('submitted','in_review','sent_back','accepted') ORDER BY ep.submitted_at DESC,ep.created_at DESC LIMIT 300`).all<any>();
  const packages = await Promise.all((rows.results ?? []).map(async (row: any) => {
    const [pins,files,events] = await Promise.all([
      c.env.DB.prepare('SELECT id,longitude,latitude,label,label_source,captured_at,created_at,updated_at FROM visit_location_pins WHERE package_id=? ORDER BY created_at').bind(row.id).all<any>(),
      c.env.DB.prepare('SELECT id,category,sha256,byte_size,content_type,captured_at,status,created_at FROM evidence_files WHERE package_id=? ORDER BY created_at').bind(row.id).all<any>(),
      c.env.DB.prepare('SELECT action,details_json,actor_role,created_at FROM evidence_package_events WHERE package_id=? ORDER BY created_at').bind(row.id).all<any>()
    ]);
    return { ...row, pins: pins.results, files: files.results, events: (events.results ?? []).map((event: any) => ({ ...event, details: JSON.parse(event.details_json || '{}'), details_json: undefined })) };
  }));
  return c.json({ packages });
});

app.get('/v1/hq/field-work-options', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  const [agents,farmers,plots] = await Promise.all([
    c.env.DB.prepare('SELECT a.id,a.name,a.unique_agent_id,a.community FROM agents a WHERE EXISTS(SELECT 1 FROM agent_auth_users u WHERE u.agent_id=a.id AND u.active=1) ORDER BY a.name LIMIT 500').all<any>(),
    c.env.DB.prepare('SELECT id,agent_id,name,community FROM farmers ORDER BY name LIMIT 1000').all<any>(),
    c.env.DB.prepare('SELECT id,farmer_id,agent_id,declared_crop,community FROM plots ORDER BY created_at DESC LIMIT 2000').all<any>()
  ]);
  return c.json({ agents: agents.results, farmers: farmers.results, plots: plots.results });
});

app.get('/v1/hq/feature-flags', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  return c.json({ flags: await featureStates(c.env) });
});

app.get('/v1/hq/whatsapp-quarantine', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  const rows = await c.env.DB.prepare(`SELECT m.id,m.wa_message_id,m.message_type,m.status,m.retry_count,m.error_code,m.received_at,m.agent_id,m.visit_id,m.package_id,a.name AS agent_name,a.unique_agent_id
    FROM whatsapp_messages m LEFT JOIN agents a ON a.id=m.agent_id WHERE m.status IN ('quarantined','failed') ORDER BY m.received_at DESC LIMIT 200`).all<any>();
  return c.json({ messages: rows.results });
});

app.post('/v1/hq/whatsapp-quarantine/:message_id/retry', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0,300) : '';
  if (reason.length < 10) return c.json({ error: 'retry_reason_required' }, 422);
  const message = await c.env.DB.prepare("SELECT id,wa_message_id,status,error_code FROM whatsapp_messages WHERE id=? AND status IN ('quarantined','failed')").bind(c.req.param('message_id')).first<any>();
  if (!message || message.error_code === 'discarded_by_hq') return c.json({ error: 'message_not_retryable' }, 404);
  await c.env.DB.prepare("UPDATE whatsapp_messages SET status='received',retry_count=0,error_code=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(message.id).run();
  await c.env.WHATSAPP_QUEUE.send({ type: 'whatsapp_inbound', message_id: message.wa_message_id });
  await writeAudit(c.env.DB,user,'whatsapp_message.retry_requested','whatsapp_message',message.id,{ reason });
  return c.json({ message_id: message.id, status: 'received' }, 202);
});

app.post('/v1/hq/whatsapp-quarantine/:message_id/discard', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0,300) : '';
  if (reason.length < 10) return c.json({ error: 'discard_reason_required' }, 422);
  const message = await c.env.DB.prepare("SELECT id FROM whatsapp_messages WHERE id=? AND status IN ('quarantined','failed')").bind(c.req.param('message_id')).first<any>();
  if (!message) return c.json({ error: 'message_not_found' }, 404);
  await c.env.DB.prepare("UPDATE whatsapp_messages SET status='quarantined',error_code='discarded_by_hq',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(message.id).run();
  await writeAudit(c.env.DB,user,'whatsapp_message.discarded','whatsapp_message',message.id,{ reason });
  return c.json({ message_id: message.id, status: 'discarded' });
});

app.patch('/v1/hq/feature-flags/:name', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  const name = c.req.param('name') as FeatureName;
  if (!featureNames.includes(name)) return c.json({ error: 'feature_flag_unknown' }, 404);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  if (typeof body?.enabled !== 'boolean') return c.json({ error: 'feature_flag_value_invalid' }, 400);
  try { await c.env.CONFIG.put(`feature:${name}`,body.enabled ? 'enabled' : 'disabled'); }
  catch { return c.json({ error: 'feature_flag_store_unavailable' }, 503); }
  await writeAudit(c.env.DB,user,'feature_flag.updated','feature_flag',name,{ enabled: body.enabled });
  return c.json({ name, enabled: body.enabled });
});

app.post('/v1/hq/field-tasks', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const agentId = String(body?.agent_id ?? ''), farmerId = String(body?.farmer_id ?? ''), plotId = String(body?.plot_id ?? ''), type = String(body?.task_type ?? ''), due = String(body?.due_date ?? '');
  const types = new Set(['onboard_farmer','farm_walk','planting_check','growth_check','correction','harvest_readiness','payment_explanation','support_follow_up']);
  if (!agentId || !farmerId || !plotId || !types.has(type) || !/^\d{4}-\d{2}-\d{2}$/.test(due) || !Number.isFinite(Date.parse(`${due}T00:00:00Z`))) return c.json({ error: 'field_task_invalid' }, 400);
  const [agent,farmer,plot] = await Promise.all([
    c.env.DB.prepare('SELECT a.id,a.name,a.unique_agent_id,a.community FROM agents a WHERE a.id=? AND EXISTS(SELECT 1 FROM agent_auth_users u WHERE u.agent_id=a.id AND u.active=1)').bind(agentId).first<any>(),
    c.env.DB.prepare('SELECT id,agent_id,name,community FROM farmers WHERE id=?').bind(farmerId).first<any>(),
    c.env.DB.prepare('SELECT id,farmer_id,agent_id,declared_crop,community FROM plots WHERE id=?').bind(plotId).first<any>()
  ]);
  if (!agent || !farmer || !plot || farmer.agent_id !== agent.id || plot.agent_id !== agent.id || plot.farmer_id !== farmer.id) return c.json({ error: 'field_task_scope_mismatch' }, 422);
  const taskId = id(), titleMap: Record<string,string> = { onboard_farmer: 'Farmer onboarding', farm_walk: 'Farm walk', planting_check: 'Planting check', growth_check: 'Growth check', correction: 'Correction visit', harvest_readiness: 'Harvest readiness', payment_explanation: 'Payment explanation', support_follow_up: 'Support follow-up' };
  const task = { title: titleMap[type], detail: typeof body.detail === 'string' ? body.detail.trim().slice(0,500) : '', due_date: due, time: due, taskType: type, farmerId, plotId, agentId: agent.unique_agent_id, agentName: agent.name, assignedAgent: agent.name, community: plot.community || farmer.community || agent.community || '', crop: plot.declared_crop, done: false, status: 'assigned' };
  await c.env.DB.prepare("INSERT INTO app_records(collection,id,value_json,idempotency_key) VALUES('tasks',?,?,?)").bind(taskId,JSON.stringify(task),`hq-field-task-${taskId}`).run();
  await writeAudit(c.env.DB,user,'field_task.assigned','task',taskId,{ agent_id: agent.id, farmer_id: farmer.id, plot_id: plot.id, task_type: type, due_date: due });
  return c.json({ task_id: taskId, status: 'assigned', task }, 201);
});

app.get('/v1/hq/evidence-packages/:package_id/files/:file_id', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  const file = await c.env.DB.prepare('SELECT storage_key,content_type FROM evidence_files WHERE id=? AND package_id=? AND status=\'stored\'').bind(c.req.param('file_id'),c.req.param('package_id')).first<any>();
  if (!file) return c.json({ error: 'evidence_file_not_found' }, 404);
  const object = await c.env.ASSETS.get(file.storage_key);
  if (!object) return c.json({ error: 'evidence_object_unavailable' }, 404);
  return new Response(object.body as unknown as BodyInit,{ headers: { 'content-type': file.content_type, 'cache-control': 'private, no-store', 'content-disposition': 'inline', 'x-content-type-options': 'nosniff' } });
});

app.post('/v1/hq/evidence-packages/:package_id/link-model-job', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const jobId = typeof body?.job_id === 'string' ? body.job_id : '';
  const [pkg,job] = await Promise.all([
    c.env.DB.prepare("SELECT id,farmer_id,plot_id,version,boundary_track_json,status FROM evidence_packages WHERE id=? AND status IN ('submitted','in_review')").bind(c.req.param('package_id')).first<any>(),
    c.env.DB.prepare("SELECT j.id,j.farmer_id,j.plot_id,j.status,j.request_json,e.analysed_area_ha,e.class_summary_json,e.artifacts_json FROM analysis_jobs j JOIN plot_evidence e ON e.job_id=j.id WHERE j.id=? AND j.status='completed'").bind(jobId).first<any>()
  ]);
  if (!pkg || !job) return c.json({ error: 'package_or_completed_model_job_not_found' }, 404);
  if (pkg.plot_id !== job.plot_id || pkg.farmer_id !== job.farmer_id) return c.json({ error: 'model_job_farmer_plot_mismatch' }, 422);
  if (!Number.isInteger(body?.package_version) || Number(body.package_version) !== Number(pkg.version)) return c.json({ error: 'package_version_mismatch', current_version: pkg.version }, 409);
  const artifacts = JSON.parse(job.artifacts_json || '{}');
  const polygonKey = artifacts.polygons_geojson;
  if (typeof polygonKey !== 'string') return c.json({ error: 'model_polygon_unavailable' }, 409);
  const polygonObject = await c.env.ASSETS.get(polygonKey);
  if (!polygonObject || polygonObject.size > 24 * 1024 * 1024) return c.json({ error: 'model_polygon_unavailable' }, 409);
  let polygon: any;
  try { polygon = await polygonObject.json(); } catch { return c.json({ error: 'model_polygon_invalid' }, 409); }
  let modelRequest: any;
  try { modelRequest = JSON.parse(job.request_json || '{}'); } catch { return c.json({ error: 'model_polygon_invalid' }, 409); }
  const geometryError = validatePolygonCollection(polygon,plotBounds(modelRequest.plot_geometry),Number(job.analysed_area_ha));
  if (geometryError) return c.json({ error: 'model_polygon_invalid', reason: geometryError }, 409);
  const classSummary = JSON.parse(job.class_summary_json || '{}');
  const percentages = Object.fromEntries(Object.entries(classSummary).map(([name,value]: [string,any]) => [name,Number((Number(value.share) * 100).toFixed(2))]));
  const combined = Boolean(pkg.boundary_track_json);
  let overlapArea: number | null = null, overlapRatio: number | null = null, warning: string | null = null;
  let agreement: ReturnType<typeof polygonAgreementMetricsM2> = null;
  if (combined) {
    const walked = walkedPolygon(pkg.boundary_track_json);
    if (!walked) return c.json({ error: 'walked_boundary_invalid' }, 409);
    agreement = polygonAgreementMetricsM2(polygon,walked.geojson);
    if (!agreement) return c.json({ error: 'polygon_overlap_uncomputable' }, 409);
    overlapArea = agreement.intersection_area_m2;
    // Keep overlap_ratio's original meaning: intersection / smaller area.
    // IoU has its own explicit agreement_metrics.intersection_over_union name.
    const smallerArea = Math.min(agreement.model_area_m2,agreement.walked_boundary_area_m2);
    overlapRatio = smallerArea > 0 ? Math.min(1,overlapArea/smallerArea) : 0;
    const threshold = 0.5;
    if (agreement.intersection_over_union < threshold || agreement.model_containment_ratio < threshold || agreement.walked_boundary_containment_ratio < threshold || agreement.area_ratio < threshold) warning = 'spatial_mismatch';
  }
  const status = combined && !warning ? polygonSource(true,true,false) : polygonSource(false,true,false);
  await c.env.DB.batch([
    c.env.DB.prepare("UPDATE evidence_packages SET model_job_id=?,polygon_status=?,polygon_geojson=?,area_estimate_ha=?,area_method=?,class_percentages_json=?,overlap_area_m2=?,overlap_ratio=?,spatial_warning=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=? AND status IN ('submitted','in_review')").bind(job.id,status,JSON.stringify(polygon),job.analysed_area_ha,warning?'greenscape_model_polygon_spatial_mismatch':combined?'greenscape_model_with_walked_boundary_context':'greenscape_model_polygon_reviewed',JSON.stringify(percentages),overlapArea,overlapRatio,warning,pkg.id,pkg.version),
    c.env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'hq','greenscape_result_linked',?)").bind(id(),pkg.id,user.id,JSON.stringify({ model_job_id: job.id, package_version: pkg.version, polygon_status: status, overlap_area_m2: overlapArea, overlap_ratio: overlapRatio, agreement_metrics: agreement, spatial_warning: warning }))
  ]);
  await writeAudit(c.env.DB,user,'evidence_package.model_result_linked','evidence_package',pkg.id,{ model_job_id: job.id, package_version: pkg.version, polygon_status: status, overlap_area_m2: overlapArea, overlap_ratio: overlapRatio, agreement_metrics: agreement, spatial_warning: warning });
  return c.json({ package_id: pkg.id, package_version: pkg.version, model_job_id: job.id, polygon_status: status, area_estimate_ha: job.analysed_area_ha, class_percentages: percentages, overlap_area_m2: overlapArea, overlap_ratio: overlapRatio, agreement_metrics: agreement, spatial_warning: warning },warning?422:200);
});

app.post('/v1/hq/evidence-packages/:package_id/review', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const decision = String(body?.decision ?? '');
  const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0,500) : '';
  const farmerSummary = typeof body?.farmer_summary === 'string' ? body.farmer_summary.trim().slice(0,500) : null;
  const nextType = String(body?.next_task_type ?? '');
  const due = typeof body?.next_task_due === 'string' ? body.next_task_due : '';
  if (!['accept','send_back'].includes(decision)) return c.json({ error: 'invalid_decision' }, 400);
  if (decision === 'send_back' && reason.length < 10) return c.json({ error: 'send_back_reason_required' }, 422);
  if (decision === 'accept' && (!['planting_check','growth_check','harvest_readiness','support_follow_up'].includes(nextType) || !/^\d{4}-\d{2}-\d{2}$/.test(due) || !Number.isFinite(Date.parse(`${due}T00:00:00Z`)))) return c.json({ error: 'next_task_required', message: 'Choose the next task type and due date before accepting this visit.' }, 422);
  const pkg = await c.env.DB.prepare("SELECT ep.*,a.name AS agent_name,a.unique_agent_id,p.declared_crop FROM evidence_packages ep JOIN agents a ON a.id=ep.agent_id JOIN plots p ON p.id=ep.plot_id WHERE ep.id=? AND ep.status IN ('submitted','in_review','accepted','sent_back')").bind(c.req.param('package_id')).first<any>();
  if (!pkg) return c.json({ error: 'package_not_found' }, 404);
  if (pkg.status === 'accepted' || pkg.status === 'sent_back') {
    const prior = await c.env.DB.prepare("SELECT id,status,task_id,result_code FROM evidence_decision_outbox WHERE package_id=? AND decision=?").bind(pkg.id,pkg.status).first<any>();
    const card = pkg.status === 'accepted' ? await c.env.DB.prepare('SELECT next_task_ref FROM farm_record_cards WHERE plot_id=? AND accepted_package_id=?').bind(pkg.plot_id,pkg.id).first<any>() : null;
    return c.json({ package_id: pkg.id, status: pkg.status, farm_record_card_updated: Boolean(card), next_task_ref: card?.next_task_ref ?? prior?.task_id ?? null, notification: prior?.result_code ?? prior?.status ?? 'not_queued', idempotent_replay: true });
  }
  if (decision === 'send_back') {
    const taskId = id();
    const correction = { title: `Correction needed: ${pkg.declared_crop} farm visit`, detail: reason, time: 'Needs correction', done: false, status: 'sent_back', taskType: 'correction', farmerId: pkg.farmer_id, plotId: pkg.plot_id, packageId: pkg.id, agentId: pkg.unique_agent_id, agentName: pkg.agent_name, assignedAgent: pkg.agent_name };
    await c.env.DB.batch([
      c.env.DB.prepare("UPDATE evidence_packages SET status='sent_back',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status IN ('submitted','in_review')").bind(pkg.id),
      c.env.DB.prepare("UPDATE field_visits SET state='sent_back',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(pkg.visit_id),
      c.env.DB.prepare('INSERT INTO app_records(collection,id,value_json,idempotency_key) VALUES(?,?,?,?) ON CONFLICT(idempotency_key) DO NOTHING').bind('tasks',taskId,JSON.stringify(correction),`evidence-correction-${pkg.id}-v${pkg.version}`),
      c.env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'hq','package_sent_back',?)").bind(id(),pkg.id,user.id,JSON.stringify({ reason, task_ref: taskId }))
    ]);
    await writeAudit(c.env.DB,user,'evidence_package.sent_back','evidence_package',pkg.id,{ reason, agent_id: pkg.agent_id, farmer_id: pkg.farmer_id });
    const notification = await notifyAgentEvidenceDecision(c.env,pkg.agent_id,pkg.id,`Correction needed for your farm visit. Main Office reason: ${reason}. Send MENU and choose Continue correction.`);
    return c.json({ package_id: pkg.id, status: 'sent_back', correction_task_ref: taskId, notification });
  }
  const titleByType: Record<string,string> = { planting_check: 'Planting check', growth_check: 'Growth check', harvest_readiness: 'Harvest readiness check', support_follow_up: 'Support follow-up' };
  const taskKey = `evidence-accepted-${pkg.id}-next-task`;
  const candidateTaskId = id();
  const nextTask = { title: titleByType[nextType], detail: `Main Office accepted evidence package ${pkg.id}. Follow up on the assigned plot.`, time: due, due_date: due, taskType: nextType, farmerId: pkg.farmer_id, plotId: pkg.plot_id, agentId: pkg.unique_agent_id, agentName: pkg.agent_name, assignedAgent: pkg.agent_name, done: false, status: 'assigned' };
  await c.env.DB.prepare('INSERT INTO app_records(collection,id,value_json,idempotency_key) VALUES(?,?,?,?) ON CONFLICT(idempotency_key) DO NOTHING').bind('tasks',candidateTaskId,JSON.stringify(nextTask),taskKey).run();
  const actualTask = await c.env.DB.prepare('SELECT id,value_json FROM app_records WHERE idempotency_key=?').bind(taskKey).first<any>();
  if (!actualTask) return c.json({ error: 'next_task_create_failed' }, 500);
  const nextTaskId = actualTask.id;
  const actualTaskValue = JSON.parse(actualTask.value_json);
  const areaMethod = pkg.area_method || (pkg.polygon_status === 'not_measured' ? 'not_measured' : pkg.polygon_status);
  const claimId = id();
  const notificationText = `Evidence accepted. Next task: ${actualTaskValue.title} due ${actualTaskValue.due_date}.`;
  const batchResult = await c.env.DB.batch([
    c.env.DB.prepare("INSERT INTO evidence_decision_outbox(id,package_id,decision,task_id,agent_id,message_text,status) VALUES(?,?,'accepted',?,?,?,'pending') ON CONFLICT(package_id,decision) DO NOTHING RETURNING id").bind(claimId,pkg.id,nextTaskId,pkg.agent_id,notificationText),
    c.env.DB.prepare("UPDATE evidence_packages SET status='accepted',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status IN ('submitted','in_review') AND EXISTS(SELECT 1 FROM evidence_decision_outbox WHERE id=? AND package_id=?)").bind(pkg.id,claimId,pkg.id),
    c.env.DB.prepare("UPDATE field_visits SET state='accepted',updated_at=CURRENT_TIMESTAMP WHERE id=? AND EXISTS(SELECT 1 FROM evidence_decision_outbox WHERE id=? AND package_id=?)").bind(pkg.visit_id,claimId,pkg.id),
    c.env.DB.prepare(`INSERT INTO farm_record_cards(plot_id,farmer_id,accepted_package_id,reviewed_area_ha_estimate,area_method,polygon_status,polygon_geojson,boundary_track_json,walked_area_ha,class_percentages_json,accepted_version,reviewed_by,reviewed_at,next_task_ref,overlap_area_m2,overlap_ratio,spatial_warning,updated_at)
      SELECT ?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP,?,?,?,?,CURRENT_TIMESTAMP WHERE EXISTS(SELECT 1 FROM evidence_decision_outbox WHERE id=? AND package_id=?) ON CONFLICT(plot_id) DO UPDATE SET farmer_id=excluded.farmer_id,accepted_package_id=excluded.accepted_package_id,reviewed_area_ha_estimate=excluded.reviewed_area_ha_estimate,area_method=excluded.area_method,polygon_status=excluded.polygon_status,polygon_geojson=excluded.polygon_geojson,boundary_track_json=excluded.boundary_track_json,walked_area_ha=excluded.walked_area_ha,class_percentages_json=excluded.class_percentages_json,accepted_version=excluded.accepted_version,reviewed_by=excluded.reviewed_by,reviewed_at=CURRENT_TIMESTAMP,next_task_ref=excluded.next_task_ref,overlap_area_m2=excluded.overlap_area_m2,overlap_ratio=excluded.overlap_ratio,spatial_warning=excluded.spatial_warning,updated_at=CURRENT_TIMESTAMP`)
      .bind(pkg.plot_id,pkg.farmer_id,pkg.id,pkg.area_estimate_ha,areaMethod,pkg.polygon_status,pkg.polygon_geojson,pkg.boundary_track_json,pkg.walked_area_ha,pkg.class_percentages_json,pkg.version,user.id,nextTaskId,pkg.overlap_area_m2,pkg.overlap_ratio,pkg.spatial_warning,claimId,pkg.id),
    c.env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) SELECT ?,?,?,'hq','package_accepted',? WHERE EXISTS(SELECT 1 FROM evidence_decision_outbox WHERE id=? AND package_id=?)").bind(id(),pkg.id,user.id,JSON.stringify({ next_task_ref: nextTaskId, next_task_type: actualTaskValue.taskType, next_task_due: actualTaskValue.due_date, farmer_summary_present: Boolean(farmerSummary) }),claimId,pkg.id)
  ]);
  const claimResult: any = batchResult[0];
  const claimed = Boolean(claimResult?.results?.length || Number(claimResult?.meta?.changes ?? 0) > 0);
  if (!claimed) {
    const card = await c.env.DB.prepare('SELECT next_task_ref FROM farm_record_cards WHERE plot_id=? AND accepted_package_id=?').bind(pkg.plot_id,pkg.id).first<any>();
    let prior: any = null;
    for (let attempt=0;attempt<12;attempt++) {
      prior = await c.env.DB.prepare("SELECT status,result_code FROM evidence_decision_outbox WHERE package_id=? AND decision='accepted'").bind(pkg.id).first<any>();
      if (prior?.status !== 'pending' || prior?.result_code) break;
      await new Promise(resolve=>setTimeout(resolve,25));
    }
    return c.json({ package_id: pkg.id, status: 'accepted', farm_record_card_updated: Boolean(card), next_task_ref: card?.next_task_ref ?? nextTaskId, notification: prior?.result_code ?? prior?.status ?? 'pending', idempotent_replay: true });
  }
  await writeAudit(c.env.DB,user,'evidence_package.accepted','evidence_package',pkg.id,{ next_task_type: nextType, next_task_due: due, farmer_summary_present: Boolean(farmerSummary) });
  let notification = 'queued';
  try {
    await c.env.WHATSAPP_QUEUE.send({ type: 'evidence_decision', outbox_id: claimId });
    await c.env.DB.prepare("UPDATE evidence_decision_outbox SET status='queued',result_code='queued',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(claimId).run();
  } catch {
    notification = 'failed';
    await c.env.DB.prepare("UPDATE evidence_decision_outbox SET status='failed',result_code='failed',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(claimId).run();
    await writeSync(c.env,'whatsapp','evidence_package',pkg.id,'failed','Review notification queue enqueue failed');
  }
  return c.json({ package_id: pkg.id, status: 'accepted', farm_record_card_updated: true, next_task_ref: nextTaskId, farmer_summary: farmerSummary, notification });
});

app.post('/v1/farmer-applications', async c => {
  const caller = await sessionUser(c);
  if (caller?.role !== 'agent' && !(await featureEnabled(c.env,'PUBLIC_FARMER_APPLICATIONS_ENABLED'))) return c.json({ error: 'farmer_applications_paused', message: 'Farmer applications are temporarily paused. Please check back with FAaaS Main Office.' }, 503);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const raw = body?.profile ?? {};
  const clean = (value: unknown, max = 180) => typeof value === 'string' ? value.trim().slice(0,max) : '';
  const profile = {
    name: clean(raw.name,120), phone: clean(raw.phone,32), state: clean(raw.state,80), lga: clean(raw.lga,100),
    ward: clean(raw.ward,120), clan: clean(raw.clan,120), autonomousCommunity: clean(raw.autonomousCommunity,120), village: clean(raw.village,120),
    crop: clean(raw.crop,80), otherCrop: clean(raw.otherCrop,80), claimedAreaHa: Number(raw.claimedAreaHa),
    adds: clean(raw.adds,80), agreementLanguage: clean(raw.agreementLanguage,40), agreementMethod: clean(raw.agreementMethod,40),
    languages: Array.isArray(raw.languages) ? [...new Set(raw.languages.filter((value:unknown)=>['English','Hausa','Igbo','Yoruba','Nigerian Pidgin','Fulfulde','Kanuri','Tiv','Ijaw','Ibibio','Other'].includes(String(value))))].slice(0,11) : [], consent: raw.consent === true
  };
  const agentCode = clean(body?.agent_code,40).toUpperCase();
  const postcode = clean(body?.postcode,32).replace(/\s+/g,' ').toUpperCase();
  const postcodeResult = body?.postcode_result && typeof body.postcode_result === 'object' ? JSON.stringify(body.postcode_result).slice(0,12000) : null;
  if (!profile.name || !/^\+?[0-9 ()-]{7,24}$/.test(profile.phone) || !profile.state || profile.state.length>80 || !profile.lga || !profile.village || !['Rice','Cassava','Rice and Cassava','Other'].includes(profile.crop) || (profile.crop === 'Other' && !profile.otherCrop) || !Number.isFinite(profile.claimedAreaHa) || profile.claimedAreaHa <= 0 || profile.claimedAreaHa > 10000 || !['Igbo','English','Nigerian Pidgin','Hausa','Yoruba','Other'].includes(profile.agreementLanguage) || !['read','agent_read','heard'].includes(profile.agreementMethod) || !profile.consent) return c.json({ error: 'invalid_farmer_application' },400);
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
  if (!(await featureEnabled(c.env,'WAITLIST_ENABLED'))) return c.json({ error: 'waitlist_paused', message: 'The waitlist is temporarily paused. Please check back with FAaaS Main Office.' }, 503);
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
  if (!(await featureEnabled(c.env,'PUBLIC_AGENT_APPLICATIONS_ENABLED'))) return c.json({ error: 'agent_applications_paused', message: 'Agent applications are temporarily paused. Please check back with FAaaS Main Office.' }, 503);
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
  profile.phone = canonicalPhone(profile.phone);
  if (!profile.name || !profile.phone || !nigerianStates.has(profile.state) || !profile.lga || !profile.village || !profile.idType || !profile.idNumber ||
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

app.post('/v1/hq/agents/:agent_id/phone', async c => {
  const user = await sessionUser(c);
  if (!user || user.role !== 'hq') return c.json({ error: 'unauthorized' }, 401);
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'invalid_json' }, 400); }
  const agentId = c.req.param('agent_id');
  const phone = typeof body?.phone === 'string' ? canonicalPhone(body.phone) : '';
  const reason = typeof body?.reason === 'string' ? body.reason.trim() : '';
  if (!phone) return c.json({ error: 'invalid_phone', message: 'Enter a valid phone number with its country code.' }, 400);
  if (reason.length < 10 || reason.length > 500) return c.json({ error: 'reason_required', message: 'Add a short reason of 10 to 500 characters for the audit record.' }, 400);
  const agent = await c.env.DB.prepare('SELECT id,name,phone,profile_json FROM agents WHERE id=?').bind(agentId).first<any>();
  if (!agent) return c.json({ error: 'agent_not_found' }, 404);
  const allAgents = await c.env.DB.prepare('SELECT id,phone FROM agents WHERE id<>?').bind(agentId).all<any>();
  if ((allAgents.results ?? []).some((row: any) => canonicalPhone(String(row.phone ?? '')) === phone)) {
    return c.json({ error: 'phone_in_use', message: 'That phone number is already assigned to another agent.' }, 409);
  }
  let profile: Record<string, unknown>;
  try {
    profile = JSON.parse(agent.profile_json || '{}');
    if (!profile || typeof profile !== 'object' || Array.isArray(profile)) throw new Error('invalid_profile');
  } catch { return c.json({ error: 'agent_profile_invalid', message: 'The agent profile could not be updated safely.' }, 409); }
  const previousPhone = canonicalPhone(String(agent.phone ?? '')) || null;
  const phoneChanged = previousPhone !== phone;
  const identity = await c.env.DB.prepare("SELECT phone_e164,status FROM whatsapp_identities WHERE agent_id=?").bind(agentId).first<any>();
  const whatsappUnlinked = Boolean(identity?.status === 'linked' && identity.phone_e164 !== phone);
  profile.phone = phone;
  const now = new Date().toISOString();
  const auditId = id();
  const auditSummary = {
    previous_phone: maskPhone(previousPhone),
    new_phone: maskPhone(phone),
    reason,
    whatsapp_unlinked: whatsappUnlinked
  };
  const statements = [
    c.env.DB.prepare('UPDATE agents SET phone=?,profile_json=?,updated_at=? WHERE id=?').bind(phone,JSON.stringify(profile),now,agentId),
    c.env.DB.prepare('INSERT INTO audit_events(id,actor_id,actor_email,action,entity_type,entity_id,summary_json) VALUES(?,?,?,?,?,?,?)')
      .bind(auditId,String(user.id ?? 'unknown'),String(user.email ?? 'unknown'),'agent.phone_updated','agent',agentId,JSON.stringify(auditSummary))
  ];
  if (phoneChanged) statements.push(c.env.DB.prepare('DELETE FROM whatsapp_link_challenges WHERE agent_id=? AND consumed_at IS NULL').bind(agentId));
  if (whatsappUnlinked) statements.push(c.env.DB.prepare("UPDATE whatsapp_identities SET status='unlinked',unlinked_at=?,updated_at=CURRENT_TIMESTAMP WHERE agent_id=? AND status='linked'").bind(now,agentId));
  await c.env.DB.batch(statements);
  return c.json({ agent_id: agentId, phone, whatsapp_unlinked: whatsappUnlinked });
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
    if (collection === 'agents') {
      const phone = typeof args.value.phone === 'string' ? canonicalPhone(args.value.phone) : '';
      if (!phone) return c.json({ error: 'invalid_agent_phone', message: 'Enter the agent phone in international format, for example +2348012345678.' }, 400);
      args.value = { ...args.value, phone };
    }
    if (collection === 'deliveries') {
      const aggregatorId = typeof args.value.aggregatorId === 'string' ? args.value.aggregatorId.trim() : '';
      const lotId = typeof args.value.lotId === 'string' ? args.value.lotId.trim() : '';
      const quantityKg = Number(args.value.quantityKg);
      if (!aggregatorId || !lotId || !Number.isFinite(quantityKg) || quantityKg <= 0) {
        return c.json({ error: 'invalid_delivery', message: 'A delivery requires an aggregator, lot, and positive quantity.' }, 400);
      }
      const aggregator = await c.env.DB.prepare("SELECT id FROM app_records WHERE collection='aggregators' AND id=?").bind(aggregatorId).first<any>();
      if (!aggregator) return c.json({ error: 'aggregator_not_found' }, 404);
      args.value = { ...args.value, aggregatorId: aggregator.id };
    }
    if (collection === 'payments') {
      const deliveryId = typeof args.value.deliveryId === 'string' ? args.value.deliveryId.trim() : '';
      const grossAmount = Number(args.value.grossAmount);
      if (!deliveryId || !Number.isFinite(grossAmount) || grossAmount <= 0) {
        return c.json({ error: 'invalid_payment', message: 'A payment requires a delivery and positive gross amount.' }, 400);
      }
      const delivery = await c.env.DB.prepare("SELECT id,value_json FROM app_records WHERE collection='deliveries' AND id=?").bind(deliveryId).first<any>();
      if (!delivery) return c.json({ error: 'delivery_not_found' }, 404);
      let deliveryValue: any;
      try { deliveryValue = JSON.parse(delivery.value_json); } catch { return c.json({ error: 'invalid_delivery_record' }, 409); }
      const aggregatorId = typeof deliveryValue.aggregatorId === 'string' ? deliveryValue.aggregatorId : '';
      if (!aggregatorId) return c.json({ error: 'delivery_scope_missing', message: 'The delivery has no aggregator scope.' }, 409);
      args.value = { ...args.value, aggregatorId };
    }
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
  if (!(await featureEnabled(c.env,'GREENSCAPE_JOBS_ENABLED'))) return c.json({ error: 'greenscape_jobs_paused', message: 'Farm evidence can still be submitted for manual Main Office review while GreenScape jobs are paused.' }, 503);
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
  const entries = Array.isArray(payload.entry) ? payload.entry : [];
  for (const entry of entries) for (const change of (Array.isArray(entry.changes) ? entry.changes : [])) {
    const value = change?.value ?? {};
    const messages = Array.isArray(value.messages) ? value.messages : [];
    const statuses = Array.isArray(value.statuses) ? value.statuses : [];
    const eventIds = [...messages.map((item: any) => item.id).filter(Boolean),...statuses.map((item: any) => item.id).filter(Boolean)];
    const eventRef = `${String(entry.id ?? 'meta')}:${eventIds.join(',') || id()}`;
    await c.env.DB.prepare('INSERT OR IGNORE INTO webhook_events(id,source,external_id,payload_json) VALUES(?,?,?,?)').bind(id(),'whatsapp',eventRef,JSON.stringify({ business_account: entry.id ?? null, message_ids: messages.map((item: any) => item.id), status_ids: statuses.map((item: any) => item.id) })).run();
    for (const status of statuses) {
      if (typeof status.id !== 'string' || !['sent','delivered','read','failed'].includes(String(status.status))) continue;
      await c.env.DB.prepare('UPDATE whatsapp_outbound_messages SET status=?,error_code=?,updated_at=CURRENT_TIMESTAMP WHERE provider_message_id=?')
        .bind(status.status,status.errors?.[0]?.code ? String(status.errors[0].code) : null,status.id).run();
    }
    for (const item of messages) {
      if (typeof item.id !== 'string' || !item.id) continue;
      const phone = canonicalPhone(String(item.from ?? '')) || null;
      const inserted = await c.env.DB.prepare("INSERT OR IGNORE INTO whatsapp_messages(id,wa_message_id,phone_e164,message_type,payload_json,received_at) VALUES(?,?,?,?,?,?)")
        .bind(id(),item.id,phone,String(item.type ?? 'unknown'),JSON.stringify(item),item.timestamp ? new Date(Number(item.timestamp) * 1000).toISOString() : new Date().toISOString()).run();
      if (Number(inserted.meta?.changes ?? 0) > 0) await c.env.WHATSAPP_QUEUE.send({ type: 'whatsapp_inbound', message_id: item.id });
      else {
        const stored = await c.env.DB.prepare('SELECT status FROM whatsapp_messages WHERE wa_message_id=?').bind(item.id).first<any>();
        if (stored && ['received','failed'].includes(stored.status)) await c.env.WHATSAPP_QUEUE.send({ type: 'whatsapp_inbound', message_id: item.id });
      }
    }
  }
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
  if (!(await featureEnabled(env,'GREENSCAPE_JOBS_ENABLED'))) {
    await env.DB.prepare("UPDATE analysis_jobs SET status='quarantined',quarantine_reason='greenscape_paused_by_main_office',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(jobId).run();
    return;
  }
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
      if (farmer?.phone && (env.WHATSAPP_ACCESS_TOKEN || env.WHATSAPP_TOKEN) && env.WHATSAPP_PHONE_NUMBER_ID && env.WHATSAPP_TEMPLATE_NAME && await featureEnabled(env,'NOTIFICATIONS_ENABLED')) await env.WHATSAPP_QUEUE.send({ job_id: jobId, phone: farmer.phone });
      else if (farmer?.phone) await writeSync(env, 'whatsapp', 'analysis_job', jobId, 'disabled', 'WhatsApp credentials, approved template, or notification flag is not enabled');
      if (env.ZOHO_CLIENT_ID && env.ZOHO_CLIENT_SECRET && env.ZOHO_REFRESH_TOKEN && env.ZOHO_BIGIN_MODULE && env.ZOHO_FIELD_MAP_JSON !== '{}' && await featureEnabled(env,'ZOHO_SYNC_ENABLED')) await env.ZOHO_QUEUE.send({ job_id: jobId });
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

export async function consumeInboundWhatsApp(messageId: string, env: Env['Bindings']) {
  const claimed = await env.DB.prepare("UPDATE whatsapp_messages SET status='processing',updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=? AND status IN ('received','failed') RETURNING id").bind(messageId).first<any>();
  if (!claimed) return;
  const row = await env.DB.prepare('SELECT * FROM whatsapp_messages WHERE wa_message_id=?').bind(messageId).first<any>();
  if (!row) return;
  const payload = JSON.parse(row.payload_json || '{}');
  const phone = String(row.phone_e164 ?? '');
  const rawText = whatsappMessageText(payload);
  let normalizedText = rawText.trim().toUpperCase();
  const pauseMessage = 'FAaaS evidence intake is paused for maintenance. Your already saved photos are safe. Main Office will tell you when to continue.';

  if (/^LINK\s+AGENT\s+[A-F0-9]{18}$/i.test(rawText)) {
    const code = rawText.trim().split(/\s+/).at(-1)!.toUpperCase();
    const challenge = await env.DB.prepare("SELECT c.id,c.agent_id,c.expires_at,c.consumed_at,a.phone,a.name,a.unique_agent_id,a.profile_json FROM whatsapp_link_challenges c JOIN agents a ON a.id=c.agent_id WHERE c.code_hash=?").bind(await sha256(code)).first<any>();
    if (!challenge || challenge.consumed_at || Date.parse(challenge.expires_at) <= Date.now() || canonicalPhone(String(challenge.phone ?? '')) !== phone || !(await featureEnabled(env,'AGENT_WHATSAPP_INTAKE_ENABLED'))) {
      await sendWhatsAppText(env,phone,'This link code is invalid or expired. Sign in to the FAaaS agent dashboard to create a new code.');
      await env.DB.prepare("UPDATE whatsapp_messages SET status='processed',processed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(messageId).run();
      return;
    }
    const active = await env.DB.prepare('SELECT active FROM agent_auth_users WHERE agent_id=? ORDER BY created_at DESC LIMIT 1').bind(challenge.agent_id).first<any>();
    if (!active || Number(active.active) !== 1) {
      await sendWhatsAppText(env,phone,'Agent access is not active. Contact FAaaS Main Office.');
      await env.DB.prepare("UPDATE whatsapp_messages SET status='processed',processed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(messageId).run();
      return;
    }
    const existing = await env.DB.prepare('SELECT id,agent_id,phone_e164,status FROM whatsapp_identities WHERE phone_e164=? OR agent_id=?').bind(phone,challenge.agent_id).all<any>();
    if ((existing.results ?? []).some((item: any) => item.phone_e164 !== phone || item.agent_id !== challenge.agent_id)) {
      await sendWhatsAppText(env,phone,'This WhatsApp number is already linked or this agent has another linked number. Contact Main Office to change a link.');
      await env.DB.prepare("UPDATE whatsapp_messages SET status='processed',processed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(messageId).run();
      return;
    }
    const identityId = existing.results?.[0]?.id ?? id();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO whatsapp_identities(id,agent_id,phone_e164,status) VALUES(?,?,?,'linked') ON CONFLICT(agent_id) DO UPDATE SET phone_e164=excluded.phone_e164,status='linked',linked_at=CURRENT_TIMESTAMP,unlinked_at=NULL,updated_at=CURRENT_TIMESTAMP").bind(identityId,challenge.agent_id,phone),
      env.DB.prepare('UPDATE whatsapp_link_challenges SET consumed_at=CURRENT_TIMESTAMP WHERE id=? AND consumed_at IS NULL').bind(challenge.id),
      env.DB.prepare("INSERT INTO whatsapp_sessions(id,agent_id,identity_id,state,expires_at) VALUES(?,?,?,'idle',datetime('now','+6 hours')) ON CONFLICT(identity_id) DO UPDATE SET state='idle',task_ref=NULL,farmer_id=NULL,plot_id=NULL,visit_id=NULL,package_id=NULL,context_json='{}',expires_at=datetime('now','+6 hours'),updated_at=CURRENT_TIMESTAMP").bind(id(),challenge.agent_id,identityId)
    ]);
    await sendWhatsAppText(env,phone,'WhatsApp linked. Send MENU to see your assigned tasks.');
    await env.DB.prepare("UPDATE whatsapp_messages SET agent_id=?,status='processed',processed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(challenge.agent_id,messageId).run();
    return;
  }

  const identity = await env.DB.prepare("SELECT w.id,w.agent_id,w.status,a.name,a.unique_agent_id,a.profile_json,u.active FROM whatsapp_identities w JOIN agents a ON a.id=w.agent_id LEFT JOIN agent_auth_users u ON u.agent_id=w.agent_id WHERE w.phone_e164=? ORDER BY u.created_at DESC LIMIT 1").bind(phone).first<any>();
  if (!identity || identity.status !== 'linked' || Number(identity.active) !== 1) {
    await sendWhatsAppText(env,phone,'This number is not linked to an active FAaaS agent. Sign in to the agent dashboard and choose Link WhatsApp.');
    await env.DB.prepare("UPDATE whatsapp_messages SET status='processed',processed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(messageId).run();
    return;
  }
  await env.DB.prepare("UPDATE whatsapp_messages SET agent_id=?,status='processing',updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(identity.agent_id,messageId).run();
  if (!(await featureEnabled(env,'AGENT_WHATSAPP_INTAKE_ENABLED')) || !(await featureEnabled(env,'EVIDENCE_SUBMISSION_ENABLED'))) {
    await sendWhatsAppText(env,phone,pauseMessage);
    await env.DB.prepare("UPDATE whatsapp_messages SET status='processed',processed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(messageId).run();
    return;
  }
  const session = await env.DB.prepare('SELECT * FROM whatsapp_sessions WHERE identity_id=?').bind(identity.id).first<any>();
  if (!session || Date.parse(session.expires_at) <= Date.now()) {
    if (session) await env.DB.prepare("UPDATE whatsapp_sessions SET state='idle',task_ref=NULL,farmer_id=NULL,plot_id=NULL,visit_id=NULL,package_id=NULL,context_json='{}',expires_at=datetime('now','+6 hours'),updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(session.id).run();
  }
  const activeSession = session && Date.parse(session.expires_at) > Date.now() ? session : session ? { ...session, state: 'idle', context_json: '{}' } : null;
  if (activeSession?.visit_id) await env.DB.prepare('UPDATE whatsapp_messages SET visit_id=?,package_id=?,agent_id=? WHERE wa_message_id=?').bind(activeSession.visit_id,activeSession.package_id,identity.agent_id,messageId).run();
  const updateSession = async (values: Record<string, unknown>) => {
    if (!activeSession) return;
    const state = String(values.state ?? activeSession.state);
    const taskRef = values.task_ref === undefined ? activeSession.task_ref : values.task_ref;
    const farmerId = values.farmer_id === undefined ? activeSession.farmer_id : values.farmer_id;
    const plotId = values.plot_id === undefined ? activeSession.plot_id : values.plot_id;
    const visitId = values.visit_id === undefined ? activeSession.visit_id : values.visit_id;
    const packageId = values.package_id === undefined ? activeSession.package_id : values.package_id;
    const context = values.context_json === undefined ? JSON.parse(activeSession.context_json || '{}') : values.context_json;
    await env.DB.prepare('UPDATE whatsapp_sessions SET state=?,task_ref=?,farmer_id=?,plot_id=?,visit_id=?,package_id=?,context_json=?,expires_at=datetime(\'now\',\'+6 hours\'),updated_at=CURRENT_TIMESTAMP WHERE id=?')
      .bind(state,taskRef,farmerId,plotId,visitId,packageId,JSON.stringify(context),activeSession.id).run();
    Object.assign(activeSession,{ state,task_ref:taskRef,farmer_id:farmerId,plot_id:plotId,visit_id:visitId,package_id:packageId,context_json:JSON.stringify(context) });
  };
  const sessionContext = activeSession ? JSON.parse(activeSession.context_json || '{}') : {};
  if (sessionContext.cancel_pending && !['CANCEL','CONFIRM CANCEL','KEEP'].includes(normalizedText)) {
    delete sessionContext.cancel_pending;
    await updateSession({ context_json: sessionContext });
  }

  // One-shot location labels are cleared by every non-location message unless
  // that message is the immediate numeric post-pin quick-label.
  if (activeSession?.visit_id && activeSession?.package_id && payload.type !== 'location') {
    const context = JSON.parse(activeSession.context_json || '{}');
    let changed = false;
    if (context.pending_location_label) { delete context.pending_location_label; changed = true; }
    const quickPinId = context.post_pin_label_pin_id;
    if (quickPinId) {
      delete context.post_pin_label_pin_id;
      changed = true;
      if (payload.type === 'text' && /^[123]$/.test(normalizedText)) {
        const label = ({ '1': 'centre', '2': 'boundary', '3': 'issue' } as Record<string,string>)[normalizedText];
        const pin = await env.DB.prepare("SELECT id FROM visit_location_pins WHERE id=? AND package_id=? AND agent_id=? AND EXISTS (SELECT 1 FROM evidence_packages WHERE id=? AND status='draft')")
          .bind(quickPinId,activeSession.package_id,identity.agent_id,activeSession.package_id).first<any>();
        if (pin) {
          await env.DB.prepare("UPDATE visit_location_pins SET label=?,label_source='agent',label_updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND package_id=?")
            .bind(label,identity.agent_id,pin.id,activeSession.package_id).run();
          await env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'agent','location_label_updated',?)")
            .bind(id(),activeSession.package_id,identity.agent_id,JSON.stringify({ label, quick_label: true })).run();
          await sendWhatsAppText(env,phone,`Location label updated to ${label.toUpperCase()}.`);
        }
        await updateSession({ context_json: context });
        await env.DB.prepare("UPDATE whatsapp_messages SET status='processed',processed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(messageId).run();
        return;
      }
    }
    if (changed) await updateSession({ context_json: context });
  }

  if (payload.type === 'location' && activeSession?.visit_id && activeSession.package_id) {
    const longitude = Number(payload.location?.longitude), latitude = Number(payload.location?.latitude);
    if (Number.isFinite(longitude) && longitude >= -180 && longitude <= 180 && Number.isFinite(latitude) && latitude >= -90 && latitude <= 90) {
      const count = await env.DB.prepare('SELECT COUNT(*) AS count FROM visit_location_pins WHERE visit_id=?').bind(activeSession.visit_id).first<any>();
      const context = JSON.parse(activeSession.context_json || '{}');
      const label = context.pending_location_label ?? defaultLocationLabel(Number(count?.count ?? 0));
      const pinId = id();
      await env.DB.prepare('INSERT INTO visit_location_pins(id,visit_id,package_id,agent_id,farmer_id,plot_id,longitude,latitude,label,label_source,captured_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
        .bind(pinId,activeSession.visit_id,activeSession.package_id,identity.agent_id,activeSession.farmer_id,activeSession.plot_id,longitude,latitude,label,context.pending_location_label ? 'agent' : 'default',payload.timestamp ? new Date(Number(payload.timestamp) * 1000).toISOString() : new Date().toISOString()).run();
      context.pending_location_label = null;
      context.post_pin_label_pin_id = pinId;
      await updateSession({ context_json: context, state: 'collecting_photos' });
      await sendWhatsAppText(env,phone,`Location saved immediately. Current label: ${String(label).toUpperCase()}. Reply 1 for CENTRE, 2 for BOUNDARY, or 3 for ISSUE now. You can also continue with a photo, note, or DONE; those will be processed normally.`);
    } else await sendWhatsAppText(env,phone,'That location could not be read. Please share the WhatsApp location pin again.');
    await env.DB.prepare("UPDATE whatsapp_messages SET status='processed',processed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(messageId).run();
    return;
  }

  const labelMatch = rawText.match(/^LABEL\s+(LAST|\d+)\s+(CENTRE|BOUNDARY|ISSUE)$/i);
  if (labelMatch && activeSession?.visit_id) {
    const pins = await env.DB.prepare('SELECT id FROM visit_location_pins WHERE package_id=? ORDER BY created_at DESC').bind(activeSession.package_id).all<any>();
    const index = labelMatch[1].toUpperCase() === 'LAST' ? 0 : Number(labelMatch[1]) - 1;
    const pin = pins.results?.[index];
    if (pin) {
      const label = labelMatch[2].toLowerCase();
      await env.DB.prepare("UPDATE visit_location_pins SET label=?,label_source='agent',label_updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND package_id=? AND EXISTS (SELECT 1 FROM evidence_packages WHERE id=? AND status='draft')").bind(label,identity.agent_id,pin.id,activeSession.package_id,activeSession.package_id).run();
      await sendWhatsAppText(env,phone,`Location label updated to ${label.toUpperCase()}.`);
    } else await sendWhatsAppText(env,phone,'I could not find that location pin. Send LABEL LAST CENTRE, BOUNDARY, or ISSUE.');
    await env.DB.prepare("UPDATE whatsapp_messages SET status='processed',processed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(messageId).run();
    return;
  }

  if (activeSession?.visit_id && normalizedText === '5') normalizedText = 'DONE';
  if (activeSession?.visit_id && ['CANCEL','CONFIRM CANCEL'].includes(normalizedText)) {
    await sendWhatsAppText(env,phone,'Your open farm visit is preserved. It cannot be cancelled from here; send MENU to see visit actions or DONE to review it.');
  } else if (normalizedText === 'CANCEL') {
    if (!activeSession || activeSession.state === 'idle') {
      await sendWhatsAppText(env,phone,'There is no active selection to cancel. Send MENU to see your options.');
    } else {
      sessionContext.cancel_pending = true;
      await updateSession({ context_json: sessionContext });
      await sendWhatsAppText(env,phone,'Confirm clearing the current selection? This does not delete saved evidence. Reply CONFIRM CANCEL to clear it, or KEEP to continue.');
    }
  } else if (normalizedText === 'CONFIRM CANCEL') {
    if (!activeSession || !sessionContext.cancel_pending) {
      await sendWhatsAppText(env,phone,'There is no cancellation waiting for confirmation. Send CANCEL first if you want to clear a selection.');
    } else {
      await updateSession({ state: 'idle', task_ref: null, farmer_id: null, plot_id: null, visit_id: null, package_id: null, context_json: {} });
      await sendWhatsAppText(env,phone,'Selection cleared. Saved evidence and submitted records were not deleted. Send MENU to continue.');
    }
  } else if (normalizedText === 'KEEP') {
    if (activeSession && sessionContext.cancel_pending) {
      delete sessionContext.cancel_pending;
      await updateSession({ context_json: sessionContext });
      await sendWhatsAppText(env,phone,'Selection kept. Send MENU to view options or continue where you left off.');
    } else await sendWhatsAppText(env,phone,'There is no cancellation waiting for confirmation.');
  } else if (activeSession?.visit_id && ['MENU','HI','START','BACK'].includes(normalizedText)) {
    await sendWhatsAppText(env,phone,'You have an open farm visit:\n1. Continue\n2. Add photo\n3. Add location pin\n4. Add note\n5. Review visit (same as DONE)\n6. Help\nImmediately after a location pin, 1/2/3 labels it CENTRE/BOUNDARY/ISSUE; send MENU to close that prompt before choosing another action. You can also send photos, pins, and notes directly.');
  } else if (activeSession?.visit_id && ['HELP','6'].includes(normalizedText)) {
    await sendWhatsAppText(env,phone,'Visit help: send a photo, share a location pin, or send a short note. Send DONE to review your visit, then SEND to submit. Immediately after a location pin, 1/2/3 labels it CENTRE/BOUNDARY/ISSUE. Your open visit is preserved.');
  } else if (/^(CENTRE|CENTER|BOUNDARY|ISSUE)$/.test(normalizedText) && activeSession?.visit_id) {
    const context = JSON.parse(activeSession.context_json || '{}');
    context.pending_location_label = normalizedText === 'CENTER' ? 'centre' : normalizedText.toLowerCase();
    await updateSession({ context_json: context, state: 'collecting_location' });
    await sendWhatsAppText(env,phone,`Next location label set to ${normalizedText}. Share the location pin now.`);
  } else if (activeSession?.visit_id && ['1','2','3','4'].includes(normalizedText)) {
    const prompts: Record<string,string> = {
      '1': 'Continue your open visit by sending a photo, sharing a location pin, or sending a short note. Send DONE when ready to review.',
      '2': 'Send a photo now to add it to your open visit. You can also share a location pin or send a note.',
      '3': 'Share a WhatsApp location pin now to add it to your open visit. Immediately after a pin, 1/2/3 labels it CENTRE/BOUNDARY/ISSUE.',
      '4': 'Send a short text now to add it as a note to your open visit.'
    };
    await sendWhatsAppText(env,phone,prompts[normalizedText]);
  } else if (activeSession?.visit_id && /^\d+$/.test(normalizedText)) {
    await sendWhatsAppText(env,phone,'Main-menu numbers are unavailable during an open visit. Send MENU for visit actions, or send a photo, location pin, or note directly.');
  } else if (activeSession?.state === 'choosing_task' && ['MENU','BACK'].includes(normalizedText)) {
    await updateSession({ state: 'idle', task_ref: null, farmer_id: null, plot_id: null, context_json: {} });
    await sendWhatsAppText(env,phone,'FAaaS Agent Menu\n1. My tasks today\n2. My farmers\n3. Start farm visit\n4. Continue correction\n5. Upload photo proof\n6. Help');
  } else if (activeSession && !activeSession.visit_id && activeSession.state !== 'idle' && ['MENU','BACK'].includes(normalizedText)) {
    await updateSession({ state: 'idle', task_ref: null, farmer_id: null, plot_id: null, visit_id: null, package_id: null, context_json: {} });
    await sendWhatsAppText(env,phone,'FAaaS Agent Menu\n1. My tasks today\n2. My farmers\n3. Start farm visit\n4. Continue correction\n5. Upload photo proof\n6. Help');
  } else if (['MENU','HI','START','BACK'].includes(normalizedText)) {
    await sendWhatsAppText(env,phone,'FAaaS Agent Menu\n1. My tasks today\n2. My farmers\n3. Start farm visit\n4. Continue correction\n5. Upload photo proof\n6. Help');
  } else if (normalizedText === 'HELP' || (normalizedText === '6' && activeSession?.state !== 'choosing_task')) {
    await sendWhatsAppText(env,phone,'Help:\n1 lists assigned tasks; 2 lists farmers; 3 starts a farm visit; 4 lists corrections; 5 explains how to upload photo proof; 6 shows help.\nTo upload photo proof, first start a visit with 3 and choose an assigned task. Send MENU to return to options. During an open visit, use MENU for visit-specific instructions. Use CANCEL then CONFIRM CANCEL to clear an unsubmitted selection.');
  } else if (activeSession?.state !== 'choosing_task' && (normalizedText === '1' || normalizedText === '3')) {
    const tasks = await loadWhatsAppTasks(env.DB,identity);
    const visitTasks = tasks.filter((task: any) => (task.farmer_id || task.farmerId) && (task.plot_id || task.plotId));
    if (!visitTasks.length) await sendWhatsAppText(env,phone,'No assigned task is linked to a farmer and plot yet. Main Office must assign the field task before evidence can be collected.');
    else {
      const lines = await Promise.all(visitTasks.map(async (task: any, index: number) => {
        const farmerId = task.farmer_id || task.farmerId, plotId = task.plot_id || task.plotId;
        const farmer = await env.DB.prepare('SELECT name,community,profile_json FROM farmers WHERE id=? AND agent_id=?').bind(farmerId,identity.agent_id).first<any>();
        const plot = await env.DB.prepare('SELECT declared_crop,community FROM plots WHERE id=? AND farmer_id=? AND agent_id=?').bind(plotId,farmerId,identity.agent_id).first<any>();
        if (!farmer || !plot) return `${index + 1}. Assigned task · farmer/plot unavailable`;
        let profile: any = {}; try { profile = JSON.parse(farmer.profile_json || '{}'); } catch {}
        return `${index + 1}. ${profile.farmer_code || profile.farmerId || 'Assigned farmer'}, ${plot.community || farmer.community || 'Community not recorded'}, ${plot.declared_crop}, ${task.title || task.type || 'Field visit'}, ${task.time || 'Due date not set'}`;
      }));
      if (normalizedText === '1') {
        await sendWhatsAppText(env,phone,`My tasks today:\n${lines.join('\n')}\n\nSend 3 to start a farm visit.`);
      } else {
        await updateSession({ state: 'choosing_task', context_json: { task_refs: visitTasks.map((task: any) => task.id) } });
        await sendWhatsAppText(env,phone,`Choose a task to start a farm visit (up to 10):\n${lines.join('\n')}\n\nReply with a task number, MENU to go back, or HELP for help.`);
      }
    }
  } else if (activeSession?.state !== 'choosing_task' && normalizedText === '2') {
    const rows = await env.DB.prepare('SELECT id,name,community,profile_json FROM farmers WHERE agent_id=? ORDER BY name LIMIT 10').bind(identity.agent_id).all<any>();
    const lines = (rows.results ?? []).map((farmer: any, index: number) => { let profile: any = {}; try { profile = JSON.parse(farmer.profile_json || '{}'); } catch {} return `${index + 1}. ${profile.farmer_code || profile.farmerId || farmer.name}, ${farmer.community || 'Community not recorded'}`; });
    await sendWhatsAppText(env,phone,lines.length ? `My farmers:\n${lines.join('\n')}` : 'No farmers are assigned to your account yet.');
  } else if (activeSession?.state !== 'choosing_task' && normalizedText === '4') {
    const rows = await env.DB.prepare("SELECT id,farmer_id,plot_id,task_ref,version,submission_exception FROM evidence_packages WHERE agent_id=? AND status='sent_back' ORDER BY updated_at DESC LIMIT 10").bind(identity.agent_id).all<any>();
    if (!rows.results?.length) await sendWhatsAppText(env,phone,'There are no correction packages waiting. Send MENU to view your tasks.');
    else {
      const context = { correction_package_ids: (rows.results ?? []).map((item: any) => item.id) };
      await updateSession({ state: 'choosing_task', context_json: context });
      const lines = await Promise.all(rows.results.map(async (item: any,index: number) => {
        const [farmer,plot] = await Promise.all([env.DB.prepare('SELECT name,community,profile_json FROM farmers WHERE id=? AND agent_id=?').bind(item.farmer_id,identity.agent_id).first<any>(),env.DB.prepare('SELECT declared_crop,community FROM plots WHERE id=? AND farmer_id=? AND agent_id=?').bind(item.plot_id,item.farmer_id,identity.agent_id).first<any>()]);
        let profile: any = {}; try { profile = JSON.parse(farmer?.profile_json || '{}'); } catch {}
        return `${index + 1}. ${profile.farmer_code || profile.farmerId || 'Assigned farmer'}, ${plot?.community || farmer?.community || 'Community not recorded'}, ${plot?.declared_crop || 'Crop not recorded'} — correction needed`;
      }));
      await sendWhatsAppText(env,phone,`Corrections to continue:\n${lines.join('\n')}\n\nReply with a number, MENU to go back, or HELP for help.`);
    }
  } else if (activeSession?.state !== 'choosing_task' && !activeSession?.visit_id && normalizedText === '5') {
    await sendWhatsAppText(env,phone,'To upload photo proof, first start a farm visit: send 3, choose an assigned task, and confirm it. Once the visit starts, send a photo directly.');
  } else if (activeSession?.state === 'choosing_task' && /^\d+$/.test(normalizedText)) {
    const context = JSON.parse(activeSession.context_json || '{}');
    if (Array.isArray(context.correction_package_ids)) {
      const originalId = context.correction_package_ids[Number(normalizedText) - 1];
      const original = originalId ? await env.DB.prepare("SELECT * FROM evidence_packages WHERE id=? AND agent_id=? AND status='sent_back'").bind(originalId,identity.agent_id).first<any>() : null;
      if (!original) await sendWhatsAppText(env,phone,'That correction number is not available. Send MENU and choose Continue correction again.');
      else {
        const version = Number(original.version) + 1, packageId = id();
        const [pins,files] = await Promise.all([env.DB.prepare('SELECT * FROM visit_location_pins WHERE package_id=? ORDER BY created_at').bind(original.id).all<any>(),env.DB.prepare("SELECT * FROM evidence_files WHERE package_id=? AND status='stored' ORDER BY created_at").bind(original.id).all<any>()]);
        const statements: D1PreparedStatement[] = [
          env.DB.prepare(`INSERT INTO evidence_packages(id,visit_id,agent_id,farmer_id,plot_id,task_ref,version,supersedes_package_id,status,note,note_skipped,location_exception_reason,boundary_track_json,walked_area_ha,polygon_status,polygon_geojson,area_estimate_ha,area_method,class_percentages_json,model_job_id)
            VALUES(?,?,?,?,?,?,?,?,'draft',?,?,?,?,?,?,?,?,?,?,?)`).bind(packageId,original.visit_id,original.agent_id,original.farmer_id,original.plot_id,original.task_ref,version,original.id,original.note,original.note_skipped,original.location_exception_reason,original.boundary_track_json,original.walked_area_ha,original.polygon_status,original.polygon_geojson,original.area_estimate_ha,original.area_method,original.class_percentages_json,original.model_job_id),
          env.DB.prepare("UPDATE field_visits SET state='in_progress',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(original.visit_id),
          env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'agent','correction_version_started_whatsapp',?)").bind(id(),packageId,identity.agent_id,JSON.stringify({ supersedes_package_id: original.id, version }))
        ];
        for (const pin of pins.results ?? []) statements.push(env.DB.prepare('INSERT INTO visit_location_pins(id,visit_id,package_id,agent_id,farmer_id,plot_id,longitude,latitude,label,label_source,captured_at,label_updated_by) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(id(),pin.visit_id,packageId,pin.agent_id,pin.farmer_id,pin.plot_id,pin.longitude,pin.latitude,pin.label,pin.label_source,pin.captured_at,pin.label_updated_by));
        for (const file of files.results ?? []) statements.push(env.DB.prepare('INSERT INTO evidence_files(id,package_id,visit_id,agent_id,farmer_id,plot_id,category,storage_key,sha256,byte_size,content_type,source,wa_media_id,captured_at,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id(),packageId,file.visit_id,file.agent_id,file.farmer_id,file.plot_id,file.category,file.storage_key,file.sha256,file.byte_size,file.content_type,file.source,null,file.captured_at,file.status));
        statements.push(env.DB.prepare("UPDATE whatsapp_sessions SET package_id=?,state='correction_collecting_photos',expires_at=datetime('now','+6 hours'),updated_at=CURRENT_TIMESTAMP WHERE agent_id=? AND visit_id=?").bind(packageId,identity.agent_id,original.visit_id));
        await env.DB.batch(statements);
        await updateSession({ state: 'correction_collecting_photos', visit_id: original.visit_id, package_id: packageId, farmer_id: original.farmer_id, plot_id: original.plot_id, task_ref: original.task_ref, context_json: { correction_of: original.id, farmer_code: 'Assigned farmer' } });
        await sendWhatsAppText(env,phone,`Correction started for package ${original.id.slice(0,12)}. Existing photos and location pins were carried forward. Add the requested correction, then send DONE and SEND.`);
      }
    } else {
    const taskRef = context.task_refs?.[Number(normalizedText) - 1];
    const taskRow = taskRef ? await env.DB.prepare("SELECT value_json FROM app_records WHERE collection='tasks' AND id=?").bind(taskRef).first<any>() : null;
    if (!taskRow) await sendWhatsAppText(env,phone,'That task number is not available. Send MENU and choose again.');
    else {
      const task = JSON.parse(taskRow.value_json), farmerId = task.farmer_id || task.farmerId, plotId = task.plot_id || task.plotId;
      const [farmer,plot] = await Promise.all([env.DB.prepare('SELECT id,name,community,profile_json FROM farmers WHERE id=? AND agent_id=?').bind(farmerId,identity.agent_id).first<any>(),env.DB.prepare('SELECT id,declared_crop,community FROM plots WHERE id=? AND farmer_id=? AND agent_id=?').bind(plotId,farmerId,identity.agent_id).first<any>()]);
      if (!farmer || !plot) await sendWhatsAppText(env,phone,'That task no longer has an active farmer and plot assignment. Contact Main Office.');
      else {
        let profile: any = {}; try { profile = JSON.parse(farmer.profile_json || '{}'); } catch {}
        const farmerCode = profile.farmer_code || profile.farmerId || 'Assigned farmer';
        await updateSession({ state: 'confirming_farmer_plot', task_ref: taskRef, farmer_id: farmer.id, plot_id: plot.id, context_json: { ...context, farmer_code: farmerCode, task_title: task.title || task.type || 'Farm visit' } });
        await sendWhatsAppText(env,phone,`You selected:\nFarmer: ${farmerCode}\nCommunity: ${plot.community || farmer.community || 'Community not recorded'}\nCrop: ${plot.declared_crop}\nTask: ${task.title || task.type || 'Farm visit'}\n\nReply YES to start or NO to choose another task.`);
      }
    }
    }
  } else if (activeSession?.state === 'confirming_farmer_plot' && normalizedText === 'YES') {
    const visitId = id(), packageId = id();
    await env.DB.batch([
      env.DB.prepare('INSERT INTO field_visits(id,agent_id,farmer_id,plot_id,task_ref) VALUES(?,?,?,?,?)').bind(visitId,identity.agent_id,activeSession.farmer_id,activeSession.plot_id,activeSession.task_ref),
      env.DB.prepare('INSERT INTO evidence_packages(id,visit_id,agent_id,farmer_id,plot_id,task_ref) VALUES(?,?,?,?,?,?)').bind(packageId,visitId,identity.agent_id,activeSession.farmer_id,activeSession.plot_id,activeSession.task_ref),
      env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'agent','visit_started_whatsapp','{}')").bind(id(),packageId,identity.agent_id)
    ]);
    await updateSession({ state: 'collecting_location', visit_id: visitId, package_id: packageId, context_json: {} });
    await sendWhatsAppText(env,phone,`Farm walk started for ${JSON.parse(activeSession.context_json || '{}').farmer_code}.\n\n1. Walk the farm edge with the farmer where safe.\n2. Share a location pin. First pin defaults to CENTRE; later pins default to BOUNDARY. You can send CENTRE, BOUNDARY, or ISSUE immediately before a pin.\n3. Send WIDE, CROP, and BOUNDARY photos. Send WATER or ISSUE if relevant.\n4. Add a short note.\n5. Send DONE to review, then SEND.`);
  } else if (activeSession?.state === 'confirming_farmer_plot' && normalizedText === 'NO') {
    await updateSession({ state: 'choosing_task', farmer_id: null, plot_id: null, task_ref: null });
    await sendWhatsAppText(env,phone,'No problem. Reply with another task number.');
  } else if (activeSession?.visit_id && normalizedText === 'DONE') {
    const pkg = await env.DB.prepare('SELECT id,note,note_skipped,polygon_status FROM evidence_packages WHERE id=?').bind(activeSession.package_id).first<any>();
    const pins = await env.DB.prepare('SELECT COUNT(*) AS count FROM visit_location_pins WHERE package_id=?').bind(activeSession.package_id).first<any>();
    const rows = await env.DB.prepare("SELECT category,COUNT(*) AS count FROM evidence_files WHERE package_id=? AND status='stored' GROUP BY category").bind(activeSession.package_id).all<any>();
    const counts = Object.fromEntries((rows.results ?? []).map((item: any) => [item.category,Number(item.count)]));
    await updateSession({ state: 'reviewing_submission' });
    await sendWhatsAppText(env,phone,`Check before sending:\nLocation: ${Number(pins?.count ?? 0) ? 'received' : 'missing'}\nWIDE: ${counts.wide ?? 0}\nCROP: ${counts.crop ?? 0}\nBOUNDARY: ${counts.boundary ?? 0}\nNote: ${pkg?.note?.trim() || pkg?.note_skipped ? 'received/skipped' : 'missing'}\nPolygon: ${pkg?.polygon_status || 'not_measured'}\n\nReply SEND to submit, ADD to continue, or REQUEST REVIEW followed by a reason.`);
  } else if (activeSession?.visit_id && normalizedText === 'ADD') {
    await updateSession({ state: 'collecting_location' });
    await sendWhatsAppText(env,phone,'Continue sending location pins, categorized photos, or a short field note. Send DONE when ready to review.');
  } else if (activeSession?.visit_id && normalizedText.startsWith('REQUEST REVIEW ')) {
    const reason = rawText.slice('REQUEST REVIEW '.length).trim().slice(0,500);
    if (reason.length < 10) await sendWhatsAppText(env,phone,'Please add a short reason after REQUEST REVIEW.');
    else {
      await env.DB.prepare('UPDATE evidence_packages SET submission_exception=? WHERE id=?').bind(reason,activeSession.package_id).run();
      await sendWhatsAppText(env,phone,'Your reason is saved. Send DONE to review the package, then SEND.');
    }
  } else if (activeSession?.visit_id && normalizedText === 'SEND' && activeSession.state === 'reviewing_submission') {
    const pkg = await env.DB.prepare('SELECT * FROM evidence_packages WHERE id=?').bind(activeSession.package_id).first<any>();
    const [pins,files] = await Promise.all([env.DB.prepare('SELECT COUNT(*) AS count FROM visit_location_pins WHERE package_id=?').bind(pkg.id).first<any>(),env.DB.prepare("SELECT category,COUNT(*) AS count FROM evidence_files WHERE package_id=? AND status='stored' GROUP BY category").bind(pkg.id).all<any>()]);
    const counts = Object.fromEntries((files.results ?? []).map((item: any) => [item.category,Number(item.count)]));
    const missing = [!Number(pins?.count ?? 0) && String(pkg.location_exception_reason ?? '').length < 10 ? 'location_or_exception' : '',!counts.wide ? 'wide_photo' : '',!counts.crop ? 'crop_photo' : '',!counts.boundary ? 'boundary_photo' : '',!String(pkg.note ?? '').trim() && !pkg.note_skipped ? 'note_or_skip' : ''].filter(Boolean);
    if (missing.length && String(pkg.submission_exception ?? '').length < 10) await sendWhatsAppText(env,phone,`I cannot submit yet. Missing: ${missing.join(', ')}. Add the item or send REQUEST REVIEW followed by a reason, then DONE and SEND.`);
    else {
      const poly = polygonSource(Boolean(pkg.boundary_track_json),false,false);
      await env.DB.batch([
        env.DB.prepare("UPDATE evidence_packages SET status='submitted',polygon_status=CASE WHEN polygon_status='not_measured' THEN ? ELSE polygon_status END,submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='draft'").bind(poly,pkg.id),
        env.DB.prepare("UPDATE field_visits SET state='submitted',submitted_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=? AND state='in_progress'").bind(activeSession.visit_id),
        env.DB.prepare("INSERT INTO evidence_package_events(id,package_id,actor_id,actor_role,action,details_json) VALUES(?,?,?,'agent','package_submitted_whatsapp',?)").bind(id(),pkg.id,identity.agent_id,JSON.stringify({ missing,request_review:Boolean(missing.length),polygon_status:poly }))
      ]);
      await updateSession({ state: 'submitted', task_ref: null, farmer_id: null, plot_id: null, visit_id: null, package_id: null, context_json: {} });
      await sendWhatsAppText(env,phone,`Evidence submitted for ${JSON.parse(activeSession.context_json || '{}').farmer_code || 'your selected farmer'}. Reference: ${pkg.id.slice(0,12)}. Main Office will review it and message you if a correction is needed.`);
    }
  } else if (payload.type === 'image' && activeSession?.visit_id && activeSession.package_id) {
    const mediaId = String(payload.image?.id ?? ''), token = env.WHATSAPP_ACCESS_TOKEN || env.WHATSAPP_TOKEN;
    if (!mediaId || !token) throw new Error('whatsapp_media_unconfigured');
    const metadataResponse = await fetch(`https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${mediaId}`,{ headers: { authorization: `Bearer ${token}` } });
    const metadata: any = await metadataResponse.json().catch(() => ({}));
    if (!metadataResponse.ok || typeof metadata.url !== 'string') throw new Error('whatsapp_media_metadata_failed');
    const mime = String(metadata.mime_type ?? '').toLowerCase();
    if (!['image/jpeg','image/png','image/webp'].includes(mime) || Number(metadata.file_size) > 15 * 1024 * 1024) {
      await env.DB.prepare("UPDATE whatsapp_messages SET status='quarantined',error_code='image_type_or_size_invalid',processed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(messageId).run();
      await sendWhatsAppText(env,phone,'This image type or size cannot be saved. Send a JPEG, PNG, or WebP image under 15 MB.');
      return;
    }
    const mediaResponse = await fetch(metadata.url,{ headers: { authorization: `Bearer ${token}` } });
    if (!mediaResponse.ok) throw new Error('whatsapp_media_download_failed');
    const bytes = new Uint8Array(await mediaResponse.arrayBuffer());
    if (!bytes.length || bytes.length > 15 * 1024 * 1024) throw new Error('whatsapp_media_size_invalid');
    const actualType = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff ? 'image/jpeg' : bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 ? 'image/png' : bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && String.fromCharCode(...bytes.slice(8,12)) === 'WEBP' ? 'image/webp' : '';
    if (!actualType || actualType !== mime) throw new Error('whatsapp_media_content_type_mismatch');
    const digest = await digestBytes(bytes);
    const duplicate = await env.DB.prepare('SELECT id FROM evidence_files WHERE package_id=? AND sha256=?').bind(activeSession.package_id,digest).first<any>();
    if (duplicate) await sendWhatsAppText(env,phone,'This photo is already saved in the current evidence package.');
    else {
      const caption = String(payload.image?.caption ?? '').trim().toLowerCase().split('=')[0].trim();
      const category = ['wide','crop','boundary','water','issue','harvest','agreement'].find(item => caption === item || caption.startsWith(`${item} `)) || 'uncategorized';
      const ext = actualType === 'image/jpeg' ? 'jpg' : actualType === 'image/png' ? 'png' : 'webp';
      const fileId = id(), storageKey = `evidence/${new Date().getUTCFullYear()}/${activeSession.farmer_id}/${activeSession.plot_id}/${activeSession.package_id}/${fileId}.${ext}`;
      await env.ASSETS.put(storageKey,Uint8Array.from(bytes),{ httpMetadata: { contentType: actualType } });
      try {
        await env.DB.prepare('INSERT INTO evidence_files(id,package_id,visit_id,agent_id,farmer_id,plot_id,category,storage_key,sha256,byte_size,content_type,source,wa_media_id,wa_message_id,captured_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
          .bind(fileId,activeSession.package_id,activeSession.visit_id,identity.agent_id,activeSession.farmer_id,activeSession.plot_id,category,storageKey,digest,bytes.length,actualType,'whatsapp',mediaId,messageId,payload.timestamp ? new Date(Number(payload.timestamp) * 1000).toISOString() : null).run();
      } catch (error) { await env.ASSETS.delete(storageKey).catch(() => {}); throw error; }
      await sendWhatsAppText(env,phone,`Photo saved for ${JSON.parse(activeSession.context_json || '{}').farmer_code || 'the selected farmer'}. Category: ${category.toUpperCase()}. Send more photos or DONE.`);
    }
  } else if ((payload.type === 'image' || payload.type === 'location') && (!activeSession?.visit_id || !activeSession?.package_id)) {
    await sendWhatsAppText(env,phone,'Choose and confirm an assigned farmer, plot, and task before sending a location or photo. Send MENU, choose My tasks today, then select a task.');
  } else if (activeSession?.visit_id && rawText && !['DONE','SEND','ADD'].includes(normalizedText) && !/^(CENTRE|CENTER|BOUNDARY|ISSUE)$/.test(normalizedText)) {
    const context = JSON.parse(activeSession.context_json || '{}');
    if (normalizedText === 'SKIP') await env.DB.prepare('UPDATE evidence_packages SET note_skipped=1,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(activeSession.package_id).run();
    else await env.DB.prepare("UPDATE evidence_packages SET note=CASE WHEN note='' THEN ? ELSE note || char(10) || ? END,note_skipped=0,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(rawText.slice(0,1000),rawText.slice(0,1000),activeSession.package_id).run();
    await updateSession({ state: 'collecting_notes', context_json: context });
    await sendWhatsAppText(env,phone,'Field note saved. Send more details, DONE to review, or SKIP if no note is available.');
  } else {
    await sendWhatsAppText(env,phone,'I did not recognise that step. Send MENU for your options, or HELP for instructions.');
  }
  await env.DB.prepare("UPDATE whatsapp_messages SET status='processed',processed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=?").bind(messageId).run();
}

async function consumeWhatsApp(message: any, env: Env['Bindings']) {
  if (message.body?.type !== 'whatsapp_inbound' && !(await featureEnabled(env,'NOTIFICATIONS_ENABLED'))) {
    const jobId = typeof message.body?.job_id === 'string' ? message.body.job_id : null;
    if (jobId) await writeSync(env,'whatsapp','analysis_job',jobId,'disabled','Notifications are paused by Main Office');
    if (message.body?.type === 'evidence_decision' && typeof message.body?.outbox_id === 'string') {
      await env.DB.prepare("UPDATE evidence_decision_outbox SET status='disabled',result_code='disabled',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='queued'").bind(message.body.outbox_id).run();
    }
    return;
  }
  if (message.body?.type === 'whatsapp_inbound') {
    await consumeInboundWhatsApp(String(message.body.message_id),env);
    return;
  }
  if (message.body?.type === 'evidence_decision' && typeof message.body?.outbox_id === 'string') {
    const row = await env.DB.prepare("SELECT id,package_id,agent_id,message_text FROM evidence_decision_outbox WHERE id=? AND status='queued'").bind(message.body.outbox_id).first<any>();
    if (!row) return;
    const outcome = await notifyAgentEvidenceDecision(env,row.agent_id,row.package_id,row.message_text);
    await env.DB.prepare('UPDATE evidence_decision_outbox SET status=?,result_code=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status=\'queued\'')
      .bind(outcome === 'sent' ? 'sent' : outcome === 'disabled' ? 'disabled' : outcome === 'template_required' ? 'pending' : 'failed',outcome,row.id).run();
    return;
  }
  const { job_id: jobId, phone } = message.body;
  const endpoint = `https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const res = await fetch(endpoint, { method: 'POST', headers: { authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN || env.WHATSAPP_TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to: phone, type: 'template', template: { name: env.WHATSAPP_TEMPLATE_NAME, language: { code: 'en_US' } } }) });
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

export type QueueConsumer = 'analysis' | 'whatsapp' | 'zoho';

export function queueConsumerFor(queueName: string): QueueConsumer | null {
  if (queueName === 'greenscape-analysis' || queueName === 'faaas-review-staging-analysis') return 'analysis';
  if (queueName === 'faaas-whatsapp-outbound' || queueName === 'faaas-review-staging-whatsapp') return 'whatsapp';
  if (queueName === 'faaas-zoho-sync' || queueName === 'faaas-review-staging-zoho') return 'zoho';
  return null;
}

export default {
  fetch: app.fetch,
  async queue(batch: MessageBatch<any>, env: Env['Bindings']) {
    for (const msg of batch.messages) {
      try {
        const consumer = queueConsumerFor(batch.queue);
        if (consumer === 'analysis') await consumeAnalysis(msg, env);
        else if (consumer === 'whatsapp') await consumeWhatsApp(msg, env);
        else if (consumer === 'zoho') await consumeZoho(msg, env);
        else throw new Error(`unknown_queue:${batch.queue}`);
        msg.ack();
      } catch (error) {
        const consumer = queueConsumerFor(batch.queue);
        if (consumer === 'whatsapp' && msg.body?.type === 'whatsapp_inbound') {
          const terminal = msg.attempts >= 3;
          const errorCode = error instanceof Error
            ? (error.message.match(/^[a-zA-Z0-9_.:-]{1,80}$/)?.[0] ?? 'processing_failed')
            : 'processing_failed';
          await env.DB.prepare("UPDATE whatsapp_messages SET status=?,retry_count=retry_count+1,error_code=?,updated_at=CURRENT_TIMESTAMP WHERE wa_message_id=? AND status='processing'")
            .bind(terminal ? 'quarantined' : 'failed', errorCode, msg.body.message_id).run().catch(() => {});
          if (terminal) msg.ack();
          else msg.retry();
        } else {
          msg.retry();
        }
      }
    }
  }
};
