import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { sha256 } from '../client/sha256.js';
test('sha256 do cliente confere com o do Node (integridade da atualização)', () => {
  for (const n of [0, 1, 55, 56, 63, 64, 65, 1000, 70000]) { const b = randomBytes(n); assert.equal(sha256(new Uint8Array(b)), createHash('sha256').update(b).digest('hex'), String(n)); }
});
