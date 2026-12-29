// 0.29.0: a página em partes: o navegador guarda o que não mudou e só baixa o que é novo
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { subir } from './_servidor.js';
const PAG = (arte, jogo) => `<!DOCTYPE html><style>x{}</style><style data-p="estilo">b{color:red}</style><!--folha--><b>oi</b><script>1</script><script data-p="cenario">${arte}</script>\n<script data-p="jogo">${jogo}</script>`;
const espera = ms => new Promise(ok => setTimeout(ok, ms));

test('a página sai nova sempre, e cada parte sai com o nome do próprio conteúdo, para ficar guardada', async () => {
  let h = PAG('var A="$& ação"'.repeat(200), 'var J=1'); const S = await subir({ html: () => h }); try {
    const r = await fetch(S.base + '/'), t = await r.text(), src = [...t.matchAll(/(?:src|href)="(\/j\/[^"]+)"/g)].map(m => m[1]); assert.equal(r.headers.get('cache-control'), 'no-store'); assert.equal(src.length, 3); assert.ok(!t.includes('var J=1')); assert.ok(t.includes('<script>1</script>') && t.includes('x{}'), 'o que não é marcado fica na página');
    const v = await S.api('/api/versao'); assert.equal(v.sha256, createHash('sha256').update(t).digest('hex')); assert.equal(v.tamanho, Buffer.byteLength(t));
    await espera(60); const c = src.find(x => x.includes('cenario')), p = await fetch(S.base + c, { headers: { 'Accept-Encoding': 'br' } }); assert.match(p.headers.get('cache-control'), /immutable/); assert.equal(p.headers.get('content-encoding'), 'br'); assert.match(p.headers.get('content-type'), /javascript/); assert.equal(await p.text(), 'var A="$& ação"'.repeat(200));
    const cru = await fetch(S.base + c, { headers: { 'Accept-Encoding': 'identity' } }); assert.equal(cru.headers.get('content-encoding'), null); assert.equal(await cru.text(), 'var A="$& ação"'.repeat(200));
    h = PAG('var A="$& ação"'.repeat(200), 'var J=2'); const t2 = await (await fetch(S.base + '/')).text(), src2 = [...t2.matchAll(/(?:src|href)="(\/j\/[^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(src2.map((x, i) => x === src[i]), [true, true, false], 'versão nova: só o jogo muda de nome'); assert.equal(await (await fetch(S.base + src[2])).text(), 'var J=1', 'quem estava no meio do download ainda termina'); assert.equal(await (await fetch(S.base + src2[2])).text(), 'var J=2');
    for (const x of ['/j/', '/j/nada.js', '/j/..%2f..%2fpackage.json', '/j/jogo.js']) assert.equal((await fetch(S.base + x)).status, 404, x);
  } finally { await S.fim(); }
});
test('o jogo montado: a casca é pequena, tem as seis partes de código e a abertura vem antes delas', { skip: !existsSync('dist/Lumorya.html') }, async () => {
  const h = readFileSync('dist/Lumorya.html', 'utf8'); assert.equal((h.match(/<script data-p="[a-z]+">/g) || []).length, 6); assert.equal((h.match(/<style data-p=/g) || []).length, 1); assert.ok(h.indexOf('id="abre"') < h.indexOf('<!--folha-->') && h.indexOf('<!--folha-->') < h.indexOf('id="app"'));
  const S = await subir({ html: () => h }); try { const t = await (await fetch(S.base + '/')).text(); assert.ok(t.length < 60000, String(t.length)); assert.equal((t.match(/<script defer src="\/j\//g) || []).length, 6); assert.ok(!t.includes('data-p=')); } finally { await S.fim(); }
});
