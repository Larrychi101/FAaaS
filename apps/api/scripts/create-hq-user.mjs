import { spawnSync } from 'node:child_process';
import { randomBytes, randomUUID, pbkdf2Sync } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';

const email = (process.argv[2] ?? '').trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Usage: node scripts/create-hq-user.mjs <hq-email>');
  process.exit(2);
}

function secret(prompt) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    const output = process.stdout;
    const wasRaw = input.isRaw;
    output.write(prompt);
    if (input.isTTY) input.setRawMode(true);
    input.resume();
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
}

try {
  const password = await secret('New HQ password (min 14 characters): ');
  const confirm = await secret('Confirm password: ');
  if (password.length < 14 || password !== confirm) throw new Error('Passwords must match and contain at least 14 characters.');
  const salt = randomBytes(16);
  const hash = pbkdf2Sync(password, salt, 100000, 32, 'sha256');
  const sqlText = value => `'${value.replaceAll("'", "''")}'`;
  const sql = `INSERT INTO app_users(id,email,role,password_salt,password_hash,active) VALUES(${sqlText(randomUUID())},${sqlText(email)},'hq',${sqlText(salt.toString('base64url'))},${sqlText(hash.toString('base64url'))},1) ON CONFLICT(email) DO UPDATE SET role='hq',password_salt=excluded.password_salt,password_hash=excluded.password_hash,active=1,updated_at=CURRENT_TIMESTAMP;`;
  const dir = mkdtempSync(join(tmpdir(), 'faaas-user-'));
  const file = join(dir, 'create-user.sql');
  try {
    writeFileSync(file, sql, { mode: 0o600 });
    const apiDir = join(fileURLToPath(new URL('.', import.meta.url)), '..');
    const wranglerCli = join(apiDir, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
    const result = spawnSync(process.execPath, [wranglerCli, 'd1', 'execute', 'faaas-prod', '--remote', '--file', file], { cwd: apiDir, stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exitCode = result.status ?? 1;
    else console.log(`HQ account provisioned for ${email}.`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Unable to provision HQ account.');
  process.exitCode = 1;
}
