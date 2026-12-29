// A pintura da entrada sai do servidor em 4K, e nada além dela sai por essa rota.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { servirImagem, IMAGENS } from '../server/imagens.js';

const lado = b => { assert.equal(b.toString('latin1', 8, 12), 'WEBP'); return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
test('as pinturas da entrada têm 4K e chegam com guarda no aparelho; outro caminho dá 404', async () => {
  const s = http.createServer((q, r) => { if (!servirImagem(q, r, q.url.split('?')[0], {})) { r.writeHead(500); r.end(); } }); await new Promise(ok => s.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${s.address().port}`;
  try {
    for (const n of IMAGENS.filter(n => n.endsWith('.webp'))) {   // os ícones (0.30.0) têm o próprio teste em v0300
      const r = await fetch(`${base}/imagens/${n}?1`), b = Buffer.from(await r.arrayBuffer()); assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'image/webp'); assert.ok(b.length < 900 * 1024, n);
      const [w, h] = lado(b); assert.ok(Math.max(w, h) >= 3840 && Math.min(w, h) >= 2160, `${n} ${w}x${h}`);
      assert.equal((await fetch(`${base}/imagens/${n}`, { headers: { 'If-None-Match': r.headers.get('etag') } })).status, 304);
    }
    for (const n of ['', 'x.webp', '..%2fpackage.json', '%2e%2e/package.json']) assert.notEqual((await fetch(`${base}/imagens/${n}`)).status, 200, n);
  } finally { s.close(); }
  assert.match(fs.readFileSync('client/tema.css', 'utf8'), /orientation:landscape[^}]*entrada-pc\.webp/);
});
