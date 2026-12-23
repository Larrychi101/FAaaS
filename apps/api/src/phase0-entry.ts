import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { authorize, PROBLEM_CODES, type Principal, type Role } from '@faaas/shared';

type Env = { Bindings: { DB: D1Database; ENVIRONMENT: string; AUTH_SIGNING_KEY?: string; DEV_ONLY_AUTH_SIGNING_KEY?: string; ACCESS_TOKEN_TTL_SECONDS?: string; REFRESH_TOKEN_TTL_SECONDS?: string; OTP_PROVIDER?: string }; Variables: { requestId: string } };
const app = new Hono<Env>();
app.use('*', cors({ origin: [], allowHeaders: ['Authorization', 'Content-Type', 'Idempotency-Key', 'If-Match'], allowMethods: ['GET', 'POST', 'PATCH', 'OPTIONS'] }));
const enc = new TextEncoder();
const nowIso = () => new Date().toISOString();
const ulid = () => { const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; let time = BigInt(Date.now()); const output = Array<string>(26); for (let i = 9; i >= 0; i--) { output[i] = alphabet[Number(time & 31n)]; time >>= 5n; } const random = crypto.getRandomValues(new Uint8Array(10)); let entropy = 0n; for (const byte of random) entropy = (entropy << 8n) | BigInt(byte); for (let i = 25; i >= 10; i--) { output[i] = alphabet[Number(entropy & 31n)]; entropy >>= 5n; } return output.join(''); };
const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
const unb64url = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - text.length % 4) % 4)), ch => ch.charCodeAt(0));
const digest = async (text: string) => b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(text))));
function requestId(c: any) { return c.get('requestId') as string; }
function problem(c: any, status: number, code: string, title: string, detail?: string) { const body = { type: `https://faaas.invalid/problems/${code}`, title, status, ...(detail ? { detail } : {}), instance: c.req.path, code, request_id: requestId(c) }; return c.newResponse(JSON.stringify(body), status, { 'content-type': 'application/problem+json', 'cache-control': 'no-store', 'x-request-id': requestId(c) }); }
app.use('*', async (c, next) => { c.set('requestId', c.req.header('x-request-id')?.slice(0, 100) || ulid()); await next(); c.header('x-request-id', requestId(c)); });
app.use('/v1/auth/*', async (c, next) => {
  if (c.req.method !== 'POST') return next();
  const ip = c.req.header('cf-connecting-ip') || 'local'; const key = await digest(`auth:${ip}`); const stamp = nowIso();
  const current = await c.env.DB.prepare('SELECT attempts,window_started_at FROM auth_rate_limits WHERE key=?').bind(key).first<any>();
  const inWindow = current && Date.now() - Date.parse(current.window_started_at) < 15 * 60_000;
  if (inWindow && Number(current.attempts) >= 120) return problem(c, 429, PROBLEM_CODES.rateLimited, 'Too many authentication requests');
  await c.env.DB.prepare(`INSERT INTO auth_rate_limits(key,attempts,window_started_at,updated_at) VALUES(?,1,?,?)
    ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN auth_rate_limits.window_started_at<=? THEN 1 ELSE auth_rate_limits.attempts+1 END,
    window_started_at=CASE WHEN auth_rate_limits.window_started_at<=? THEN excluded.window_started_at ELSE auth_rate_limits.window_started_at END,updated_at=excluded.updated_at`)
    .bind(key, stamp, stamp, new Date(Date.now() - 15 * 60_000).toISOString(), new Date(Date.now() - 15 * 60_000).toISOString()).run();
  return next();
});
app.onError((error, c) => { console.error(JSON.stringify({ level: 'error', request_id: requestId(c), code: PROBLEM_CODES.internal, message: error.message.slice(0, 200) })); return problem(c, 500, PROBLEM_CODES.internal, 'Internal server error'); });

function signingKey(env: Env['Bindings']) { const secret = env.AUTH_SIGNING_KEY || (env.ENVIRONMENT === 'dev' ? env.DEV_ONLY_AUTH_SIGNING_KEY : undefined); if (!secret) throw new Error('AUTH_SIGNING_KEY is not configured'); return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']); }
async function signAccess(env: Env['Bindings'], claims: Record<string, unknown>) { const header = b64url(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))); const payload = b64url(enc.encode(JSON.stringify(claims))); const content = `${header}.${payload}`; const signature = await crypto.subtle.sign('HMAC', await signingKey(env), enc.encode(content)); return `${content}.${b64url(new Uint8Array(signature))}`; }
async function verifyAccess(env: Env['Bindings'], token: string): Promise<Principal | null> {
  try {
    const [head, payload, sig, extra] = token.split('.'); if (!head || !payload || !sig || extra) return null;
    const header = JSON.parse(new TextDecoder().decode(unb64url(head)));
    if (header.alg !== 'HS256' || header.typ !== 'JWT') return null;
    const claims = JSON.parse(new TextDecoder().decode(unb64url(payload)));
    if (claims.exp <= Math.floor(Date.now() / 1000) || !claims.sub || !claims.sid) return null;
    const good = await crypto.subtle.verify('HMAC', await signingKey(env), unb64url(sig), enc.encode(`${head}.${payload}`)); if (!good) return null;
    const session = await env.DB.prepare('SELECT s.id,s.user_id,s.expires_at,s.revoked_at,u.role,u.status,u.token_version FROM auth_sessions s JOIN users u ON u.id=s.user_id WHERE s.id=?').bind(claims.sid).first<any>();
    if (!session || session.revoked_at || session.expires_at <= nowIso() || session.user_id !== claims.sub || session.token_version !== claims.ver) return null;
    const scope = session.role === 'agent' ? await env.DB.prepare('SELECT id FROM agents WHERE user_id=?').bind(session.user_id).first<any>() : null;
    const communities = scope ? await env.DB.prepare('SELECT community_id FROM agent_communities WHERE agent_id=?').bind(scope.id).all<any>() : { results: [] };
    const assignments = session.role === 'aggregator' ? await env.DB.prepare('SELECT aggregator_id FROM aggregator_assignments WHERE user_id=?').bind(session.user_id).all<any>() : { results: [] };
    return { id: session.user_id, role: session.role as Role, ...(scope ? { agentId: scope.id, communities: communities.results.map((row: any) => row.community_id) } : {}), ...(assignments.results[0] ? { assignedAggregatorId: assignments.results[0].aggregator_id } : {}) };
  } catch { return null; }
}
async function bearer(c: any): Promise<Principal | null> { const header = c.req.header('authorization') || ''; if (!header.startsWith('Bearer ')) return null; return verifyAccess(c.env, header.slice(7)); }

app.get('/health', c => c.json({ ok: true, service: 'faaas-api', phase: 0, environment: c.env.ENVIRONMENT }, 200, { 'cache-control': 'no-store' }));
app.get('/v1/me', async c => { const user = await bearer(c); return user ? c.json({ user }) : problem(c, 401, PROBLEM_CODES.unauthorized, 'Authentication required'); });

// Agent OTP provider seam. The local provider logs codes only under local Wrangler dev; remote environments fail closed.
app.post('/v1/auth/otp/request', async c => {
  const body = await c.req.json().catch(() => null) as any; const phone = typeof body?.phone_e164 === 'string' ? body.phone_e164 : '';
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) return problem(c, 400, PROBLEM_CODES.badRequest, 'Invalid phone number', 'Use E.164 format.');
  if (c.env.ENVIRONMENT !== 'dev') return problem(c, 503, 'auth.otp_provider_unconfigured', 'OTP delivery is not configured');
  const recent = await c.env.DB.prepare('SELECT COUNT(*) AS count FROM otp_challenges WHERE phone_e164=? AND created_at>?').bind(phone, new Date(Date.now() - 15 * 60_000).toISOString()).first<any>();
  if (Number(recent?.count || 0) >= 5) return problem(c, 429, PROBLEM_CODES.rateLimited, 'Too many OTP requests');
  const user = await c.env.DB.prepare("SELECT id FROM users WHERE phone_e164=? AND role='agent' AND status='active'").bind(phone).first<any>();
  if (!user) return c.json({ accepted: true }, 202, { 'cache-control': 'no-store' });
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0'); const id = ulid(), expiry = new Date(Date.now() + 5 * 60_000).toISOString();
  await c.env.DB.prepare('INSERT INTO otp_challenges(id,user_id,phone_e164,code_hash,expires_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?)').bind(id, user.id, phone, await digest(`${id}:${code}`), expiry, nowIso(), nowIso()).run();
  if (c.env.ENVIRONMENT === 'dev') console.info(JSON.stringify({ event: 'dev_otp', challenge_id: id, code }));
  return c.json({ accepted: true, challenge_id: id, expires_at: expiry }, 202, { 'cache-control': 'no-store' });
});
app.post('/v1/auth/otp/verify', async c => {
  const body = await c.req.json().catch(() => null) as any;
  if (typeof body?.challenge_id !== 'string' || !/^\d{6}$/.test(body?.code || '')) return problem(c, 400, PROBLEM_CODES.badRequest, 'Invalid challenge');
  const challenge = await c.env.DB.prepare('SELECT * FROM otp_challenges WHERE id=?').bind(body.challenge_id).first<any>();
  if (!challenge || challenge.consumed_at || challenge.expires_at <= nowIso()) return problem(c, 401, PROBLEM_CODES.unauthorized, 'Challenge expired or invalid');
  if (challenge.locked_until && challenge.locked_until > nowIso()) return problem(c, 429, PROBLEM_CODES.rateLimited, 'OTP attempts locked');
  if (await digest(`${challenge.id}:${body.code}`) !== challenge.code_hash) {
    const attempts = Number(challenge.attempts) + 1;
    await c.env.DB.prepare('UPDATE otp_challenges SET attempts=?,locked_until=CASE WHEN ?>=max_attempts THEN ? ELSE locked_until END,updated_at=?,version=version+1 WHERE id=?').bind(attempts, attempts, new Date(Date.now() + 15 * 60_000).toISOString(), nowIso(), challenge.id).run();
    return problem(c, attempts >= challenge.max_attempts ? 429 : 401, attempts >= challenge.max_attempts ? PROBLEM_CODES.rateLimited : PROBLEM_CODES.unauthorized, 'Invalid OTP');
  }
  const user = await c.env.DB.prepare('SELECT id,role,token_version,status FROM users WHERE id=?').bind(challenge.user_id).first<any>();
  if (!user || user.status !== 'active') return problem(c, 401, PROBLEM_CODES.unauthorized, 'Account unavailable');
  const sessionId = ulid(), refresh = b64url(crypto.getRandomValues(new Uint8Array(32))), refreshHash = await digest(refresh);
  const refreshTtl = Number(c.env.REFRESH_TOKEN_TTL_SECONDS || 2_592_000), accessTtl = Math.min(900, Number(c.env.ACCESS_TOKEN_TTL_SECONDS || 900)); const expires = new Date(Date.now() + refreshTtl * 1000).toISOString();
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE otp_challenges SET consumed_at=?,updated_at=?,version=version+1 WHERE id=? AND consumed_at IS NULL').bind(nowIso(),nowIso(),challenge.id),
    c.env.DB.prepare('INSERT INTO auth_sessions(id,user_id,otp_challenge_id,refresh_token_hash,expires_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?)').bind(sessionId,user.id,challenge.id,refreshHash,expires,nowIso(),nowIso())
  ]);
  const access = await signAccess(c.env, { sub: user.id, sid: sessionId, ver: user.token_version, iat: Math.floor(Date.now()/1000), exp: Math.floor(Date.now()/1000)+accessTtl });
  return c.json({ access_token: access, refresh_token: refresh, token_type: 'Bearer', expires_in: accessTtl }, 200, { 'cache-control': 'no-store' });
});
app.post('/v1/auth/refresh', async c => {
  const body = await c.req.json().catch(() => null) as any;
  if (typeof body?.refresh_token !== 'string' || body.refresh_token.length < 32) return problem(c, 401, PROBLEM_CODES.unauthorized, 'Invalid refresh token');
  const session = await c.env.DB.prepare('SELECT s.id,s.user_id,s.expires_at,u.role,u.status,u.token_version FROM auth_sessions s JOIN users u ON u.id=s.user_id WHERE s.refresh_token_hash=? AND s.revoked_at IS NULL').bind(await digest(body.refresh_token)).first<any>();
  if (!session || session.expires_at <= nowIso() || session.status !== 'active') return problem(c, 401, PROBLEM_CODES.unauthorized, 'Invalid refresh token');
  const nextId = ulid(), nextRefresh = b64url(crypto.getRandomValues(new Uint8Array(32))), nextHash = await digest(nextRefresh); const expires = new Date(Date.now() + Number(c.env.REFRESH_TOKEN_TTL_SECONDS || 2_592_000) * 1000).toISOString();
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE auth_sessions SET revoked_at=?,updated_at=?,version=version+1 WHERE id=? AND revoked_at IS NULL').bind(nowIso(),nowIso(),session.id),
    c.env.DB.prepare('INSERT INTO auth_sessions(id,user_id,refresh_token_hash,expires_at,rotated_from,created_at,updated_at) VALUES(?,?,?,?,?,?,?)').bind(nextId,session.user_id,nextHash,expires,session.id,nowIso(),nowIso())
  ]);
  const ttl = Math.min(900, Number(c.env.ACCESS_TOKEN_TTL_SECONDS || 900)); const access = await signAccess(c.env, { sub: session.user_id, sid: nextId, ver: session.token_version, iat: Math.floor(Date.now()/1000), exp: Math.floor(Date.now()/1000)+ttl });
  return c.json({ access_token: access, refresh_token: nextRefresh, token_type: 'Bearer', expires_in: ttl }, 200, { 'cache-control': 'no-store' });
});
app.post('/v1/auth/logout', async c => {
  const user = await bearer(c); if (!user) return problem(c, 401, PROBLEM_CODES.unauthorized, 'Authentication required');
  const token = c.req.header('authorization')!.slice(7), parts = token.split('.'); const claims = JSON.parse(new TextDecoder().decode(unb64url(parts[1])));
  await c.env.DB.prepare('UPDATE auth_sessions SET revoked_at=?,updated_at=?,version=version+1 WHERE id=? AND user_id=?').bind(nowIso(),nowIso(),claims.sid,user.id).run(); return c.body(null, 204, { 'cache-control': 'no-store' });
});

app.get('/v1/locations', async c => {
  const principal = await bearer(c); if (!principal) return problem(c, 401, PROBLEM_CODES.unauthorized, 'Authentication required');
  if (!authorize(principal, 'list')) return problem(c, 403, PROBLEM_CODES.forbidden, 'Access denied');
  const limit = Math.min(100, Math.max(1, Number(c.req.query('limit') || 50))), cursor = c.req.query('cursor') || '';
  const rows = await c.env.DB.prepare('SELECT id,parent_id,level,canonical_name,canonical_code,verification_status FROM locations WHERE id>? ORDER BY id LIMIT ?').bind(cursor, limit + 1).all<any>();
  const more = rows.results.length > limit, items = rows.results.slice(0, limit); return c.json({ data: items, next_cursor: more ? items.at(-1)?.id ?? null : null }, 200, { 'cache-control': 'private, no-store' });
});

app.post('/v1/dev/otp-fixture', async c => {
  if (c.env.ENVIRONMENT !== 'dev') return problem(c, 404, PROBLEM_CODES.notFound, 'Route not found');
  const userId = ulid(), agentId = ulid(), stamp = nowIso(), phone = '+15550000001';
  await c.env.DB.batch([
    c.env.DB.prepare("INSERT OR IGNORE INTO users(id,role,phone_e164,status,created_at,updated_at) VALUES(?,'agent',?,'active',?,?)").bind(userId,phone,stamp,stamp),
    c.env.DB.prepare("INSERT OR IGNORE INTO agents(id,user_id,unique_agent_id,created_at,updated_at) SELECT ?,id,'SYNTHETIC-AGENT-LOCAL',?,? FROM users WHERE phone_e164=?").bind(agentId,stamp,stamp,phone)
  ]);
  const user = await c.env.DB.prepare('SELECT id FROM users WHERE phone_e164=?').bind(phone).first<any>();
  return c.json({ synthetic: true, user_id: user.id, phone_e164: phone }, 201, { 'cache-control': 'no-store' });
});
app.post('/v1/dev/expired-token', async c => {
  if (c.env.ENVIRONMENT !== 'dev') return problem(c, 404, PROBLEM_CODES.notFound, 'Route not found');
  return c.json({ access_token: await signAccess(c.env, { sub: ulid(), sid: ulid(), ver: 1, iat: 1, exp: 1 }) }, 200, { 'cache-control': 'no-store' });
});

app.post('/v1/dev/transaction-probe', async c => {
  if (c.env.ENVIRONMENT !== 'dev') return problem(c, 404, PROBLEM_CODES.notFound, 'Route not found');
  const locationId = ulid(), auditId = ulid(), outboxId = ulid(), stamp = nowIso();
  const before = await Promise.all([
    c.env.DB.prepare('SELECT COUNT(*) AS count FROM locations WHERE id=?').bind(locationId).first<any>(),
    c.env.DB.prepare('SELECT COUNT(*) AS count FROM audit_events WHERE id=?').bind(auditId).first<any>(),
    c.env.DB.prepare('SELECT COUNT(*) AS count FROM outbox WHERE id=?').bind(outboxId).first<any>()
  ]);
  try {
    await c.env.DB.batch([
      c.env.DB.prepare("INSERT INTO locations(id,parent_id,level,canonical_name,canonical_code,verification_status,source_name,created_at,updated_at) VALUES(?,NULL,'state','TRANSACTION PROBE',?,'unverified','test',?,?)").bind(locationId, `PROBE-${locationId}`, stamp, stamp),
      c.env.DB.prepare('INSERT INTO audit_events(id,action,entity_type,entity_id,request_id,created_at) VALUES(?,?,?,?,?,?)').bind(auditId,'test.mutation','location',locationId,requestId(c),stamp),
      c.env.DB.prepare('INSERT INTO outbox(id,event_type,entity_type,entity_id,payload_ref,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)').bind(outboxId,'test.mutation','location',locationId,'d1:transaction-probe','invalid',stamp,stamp)
    ]);
    return c.json({ ok: false, rolled_back: false }, 500);
  } catch {
    const after = await Promise.all([
      c.env.DB.prepare('SELECT COUNT(*) AS count FROM locations WHERE id=?').bind(locationId).first<any>(),
      c.env.DB.prepare('SELECT COUNT(*) AS count FROM audit_events WHERE id=?').bind(auditId).first<any>(),
      c.env.DB.prepare('SELECT COUNT(*) AS count FROM outbox WHERE id=?').bind(outboxId).first<any>()
    ]);
    const rolledBack = after.every((row: any) => Number(row.count) === 0) && before.every((row: any) => Number(row.count) === 0);
    return c.json({ ok: rolledBack, rolled_back: rolledBack, persisted_rows: after.reduce((sum: number, row: any) => sum + Number(row.count), 0) }, rolledBack ? 200 : 500, { 'cache-control': 'no-store' });
  }
});
app.notFound(c => problem(c, 404, PROBLEM_CODES.notFound, 'Route not found'));
export default { fetch: app.fetch };
