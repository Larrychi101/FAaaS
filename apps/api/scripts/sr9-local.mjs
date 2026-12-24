import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const wrangler = path.join(root, 'apps', 'api', 'node_modules', 'wrangler', 'bin', 'wrangler.js');
const state = await mkdtemp(path.join(os.tmpdir(), 'faaas-phase0-'));
const persist = path.join(state, 'persist');
const port = 18000 + (process.pid % 10000);
let logs = '';
const migration = spawnSync(process.execPath, [wrangler, 'd1', 'migrations', 'apply', 'faaas-phase0-local', '--local', '--config', 'wrangler.phase0.dev.jsonc', '--persist-to', persist, '--force'], { cwd: path.join(root, 'apps', 'api'), encoding: 'utf8', env: { ...process.env, XDG_CONFIG_HOME: path.join(state, 'xdg'), WRANGLER_SEND_METRICS: 'false' } });
if (migration.status !== 0) throw new Error(`local D1 migration failed:\n${migration.stdout}\n${migration.stderr}`);
const proc = spawn(process.execPath, [wrangler, 'dev', '--config', 'wrangler.phase0.dev.jsonc', '--local', '--port', String(port), '--persist-to', path.join(state, 'persist')], {
  cwd: path.join(root, 'apps', 'api'), env: { ...process.env, XDG_CONFIG_HOME: path.join(state, 'xdg'), WRANGLER_SEND_METRICS: 'false' }, stdio: ['ignore', 'pipe', 'pipe']
});
proc.stdout.setEncoding('utf8'); proc.stderr.setEncoding('utf8');
proc.stdout.on('data', chunk => { logs += chunk; }); proc.stderr.on('data', chunk => { logs += chunk; });
const base = `http://127.0.0.1:${port}`;
async function waitReady() {
  for (let i = 0; i < 80; i++) {
    if (proc.exitCode !== null) throw new Error(`wrangler exited early:\n${logs}`);
    try { const res = await fetch(`${base}/health`); if (res.ok) return; } catch { /* server is starting */ }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  throw new Error(`wrangler did not become ready:\n${logs}`);
}
async function waitForOtp(challengeId) {
  for (let i = 0; i < 30; i++) {
    const line = logs.split(/\r?\n/).find(row => row.includes('"event":"dev_otp"') && row.includes(challengeId));
    const match = line?.match(/"code":"(\d{6})"/); if (match) return match[1];
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error(`local OTP was not logged for ${challengeId}`);
}
try {
  await waitReady();
  const health = await fetch(`${base}/health`).then(res => res.json());
  assert.equal(health.ok, true);
  const unauthenticated = await fetch(`${base}/v1/locations`);
  assert.equal(unauthenticated.status, 401);
  assert.equal(unauthenticated.headers.get('content-type')?.includes('application/problem+json'), true);
  const expiredToken = await fetch(`${base}/v1/dev/expired-token`, { method: 'POST' }).then(res => res.json());
  assert.equal((await fetch(`${base}/v1/locations`, { headers: { authorization: `Bearer ${expiredToken.access_token}` } })).status, 401);

  const seedResponse = await fetch(`${base}/v1/dev/otp-fixture`, { method: 'POST' });
  const seed = await seedResponse.json();
  assert.equal(seed.synthetic, true, `fixture status ${seedResponse.status}: ${JSON.stringify(seed)}\n${logs}`);
  const request = await fetch(`${base}/v1/auth/otp/request`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone_e164: seed.phone_e164 }) }).then(res => res.json());
  const code = await waitForOtp(request.challenge_id);
  for (let attempt = 1; attempt <= 5; attempt++) {
    const response = await fetch(`${base}/v1/auth/otp/verify`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ challenge_id: request.challenge_id, code: '999999' }) });
    assert.equal(response.status, attempt === 5 ? 429 : 401, `OTP attempt ${attempt}`);
  }
  assert.equal((await fetch(`${base}/v1/auth/otp/verify`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ challenge_id: request.challenge_id, code }) })).status, 429);

  const request2 = await fetch(`${base}/v1/auth/otp/request`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone_e164: seed.phone_e164 }) }).then(res => res.json());
  const code2 = await waitForOtp(request2.challenge_id);
  const loginResponse = await fetch(`${base}/v1/auth/otp/verify`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ challenge_id: request2.challenge_id, code: code2 }) });
  assert.equal(loginResponse.status, 200);
  const tokens = await loginResponse.json();
  assert.equal((await fetch(`${base}/v1/me`, { headers: { authorization: `Bearer ${tokens.access_token}` } })).status, 200);
  const rotationResponse = await fetch(`${base}/v1/auth/refresh`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ refresh_token: tokens.refresh_token }) });
  assert.equal(rotationResponse.status, 200);
  const rotated = await rotationResponse.json();
  assert.notEqual(rotated.refresh_token, tokens.refresh_token);
  assert.equal((await fetch(`${base}/v1/auth/refresh`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ refresh_token: tokens.refresh_token }) })).status, 401);

  const tx = await fetch(`${base}/v1/dev/transaction-probe`, { method: 'POST' }).then(res => res.json());
  assert.deepEqual(tx, { ok: true, rolled_back: true, persisted_rows: 0 });
  console.log('SR-9 local API: 7 checks passed (unauthenticated, expired access, OTP lockout, OTP login, refresh rotation/reuse rejection, RFC 9457 errors, atomic D1 audit/outbox rollback). Agent/aggregator/gov data-route checks are policy-layer tests because those Phase 1+ routes are not in this Phase 0 Worker.');
} finally {
  if (proc.exitCode === null) {
    const exited = new Promise(resolve => proc.once('exit', resolve));
    proc.kill();
    await exited;
  }
  await rm(state, { recursive: true, force: true });
}
