import { spawnSync } from 'node:child_process';
import { randomBytes, randomUUID, pbkdf2Sync } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const email = (process.argv[2] ?? '').trim().toLowerCase();
const agentRef = (process.argv[3] ?? '').trim();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !agentRef) {
  console.error('Usage: node scripts/create-agent-user.mjs <agent-email> <agent-id-or-code>');
  process.exit(2);
}
const secret = prompt => new Promise((resolve, reject) => {
  const input = process.stdin, output = process.stdout, wasRaw = input.isRaw;
  output.write(prompt); if (input.isTTY) input.setRawMode(true); input.resume();
  let value = '';
  const onData = chunk => {
    const char = chunk.toString('utf8');
    if (char === '\u0003') { cleanup(); reject(new Error('Cancelled')); }
    else if (char === '\r' || char === '\n') { cleanup(); output.write('\n'); resolve(value); }
    else if (char === '\u007f' || char === '\b') value = value.slice(0, -1);
    else if (char >= ' ' && char <= '~') value += char;
  };
  const cleanup = () => { input.off('data', onData); if (input.isTTY) input.setRawMode(wasRaw ?? false); };
  input.on('data', onData);
});
const quote = value => `'${value.replaceAll("'", "''")}'`;
let dir;
try {
  const apiDir = join(fileURLToPath(new URL('.', import.meta.url)), '..');
  const wranglerCli = join(apiDir, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
  const lookupSql = `SELECT id FROM agents WHERE id=${quote(agentRef)} OR unique_agent_id=${quote(agentRef)} LIMIT 1;`;
  const lookup = spawnSync(process.execPath, [wranglerCli, 'd1', 'execute', 'faaas-prod', '--remote', '--json', '--command', lookupSql], { cwd: apiDir, encoding: 'utf8' });
  if (lookup.error || lookup.status !== 0) throw new Error('Could not verify the Agent ID in production D1. Check your Cloudflare connection and try again.');
  let rows = [];
  try {
    const output = JSON.parse(lookup.stdout);
    rows = Array.isArray(output) ? output.flatMap(result => result.results ?? []) : (output.results ?? []);
  } catch { throw new Error('Could not read the Agent ID lookup result from Wrangler.'); }
  if (!rows[0]?.id) throw new Error(`No agent record matches "${agentRef}". Add or approve the agent first, then copy the Agent ID shown on that record and run this command again.`);

  const password = await secret('New agent password (min 14 characters): ');
  const confirm = await secret('Confirm password: ');
  if (password.length < 14 || password !== confirm) throw new Error('Passwords must match and contain at least 14 characters.');
  const salt = randomBytes(16), hash = pbkdf2Sync(password, salt, 100000, 32, 'sha256');
  const userId = randomUUID();
  const sql = `INSERT INTO agent_auth_users(id,email,agent_id,password_salt,password_hash,active) VALUES(${quote(userId)},${quote(email)},${quote(rows[0].id)},${quote(salt.toString('base64url'))},${quote(hash.toString('base64url'))},1) ON CONFLICT(email) DO UPDATE SET agent_id=excluded.agent_id,password_salt=excluded.password_salt,password_hash=excluded.password_hash,active=1,updated_at=CURRENT_TIMESTAMP;`;
  dir = mkdtempSync(join(tmpdir(), 'faaas-agent-'));
  const file = join(dir, 'create-agent.sql');
  writeFileSync(file, sql, { mode: 0o600 });
  const result = spawnSync(process.execPath, [wranglerCli, 'd1', 'execute', 'faaas-prod', '--remote', '--file', file], { cwd: apiDir, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exitCode = result.status ?? 1;
  else console.log(`Agent account provisioned for ${email} and ${agentRef}.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Unable to provision agent account.');
  process.exitCode = 1;
} finally { if (dir) rmSync(dir, { recursive: true, force: true }); }
