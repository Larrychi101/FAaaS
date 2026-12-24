import test from 'node:test';
import assert from 'node:assert/strict';
import { assertIfMatch } from './foundation.ts';

test('If-Match accepts the current entity version only', () => {
  assert.equal(assertIfMatch('"4"', 4), 'ok');
  assert.equal(assertIfMatch('"3"', 4), 'mismatch');
  assert.equal(assertIfMatch(undefined, 4), 'missing');
  assert.equal(assertIfMatch('*', 4), 'mismatch');
});

test('refresh and OTP policy limits are encoded in Phase 0 config and schema', async () => {
  const fs = await import('node:fs/promises');
  const config = await fs.readFile(new URL('../wrangler.phase0.dev.jsonc', import.meta.url), 'utf8');
  const schema = await fs.readFile(new URL('../migrations/phase0/0001_foundation.sql', import.meta.url), 'utf8');
  assert.match(config, /ACCESS_TOKEN_TTL_SECONDS": "900"/);
  assert.match(schema, /max_attempts INTEGER NOT NULL DEFAULT 5/);
  assert.match(schema, /CREATE TABLE auth_sessions/);
});
