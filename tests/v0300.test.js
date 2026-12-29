// 0.30.0: o ícone na tela do celular e o modo foto
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs'; import { subir } from './_servidor.js';
import { CARTAO, IMAGENS } from '../server/imagens.js';

test('o cartão do jogo sai pela rota dele, pede tela cheia e todos os ícones existem no tamanho que diz', async () => {
  const S = await subir({ html: () => readFileSync('client/index.html', 'utf8') }); try {
    const r = await fetch(S.base + '/lumorya.webmanifest'), m = await r.json(); assert.match(r.headers.get('content-type'), /application\/manifest\+json/); assert.equal(m.display, 'fullscreen'); assert.equal(m.start_url, '/'); assert.deepEqual(m, JSON.parse(JSON.stringify(CARTAO)));
    assert.ok(m.icons.some(i => i.purpose === 'maskable'));
    for (const i of m.icons) { const q = await fetch(S.base + i.src), b = Buffer.from(await q.arrayBuffer()); assert.equal(q.headers.get('content-type'), 'image/png'); assert.equal(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, i.sizes, i.src); }
    const t = await (await fetch(S.base + '/')).text(); for (const [, u] of t.matchAll(/href="(\/imagens\/[^"]+)"/g)) assert.equal((await fetch(S.base + u)).status, 200, u); assert.match(t, /rel="manifest" href="\/lumorya\.webmanifest"/);
    assert.equal((await fetch(S.base + '/imagens/entrada-pc.webp')).headers.get('content-type'), 'image/webp'); for (const n of ['../package.json', 'icone-999.png']) assert.equal((await fetch(S.base + '/imagens/' + encodeURIComponent(n))).status, 404);
  } finally { await S.fim(); }
  assert.deepEqual(readdirSync('imagens').filter(n => !IMAGENS.includes(n)), [], 'nada na pasta sem uso');
});
test('nada fica guardado para abrir depois: sem service worker, a página vem sempre do servidor', () => {
  const lista = readdirSync('client', { recursive: true }).filter(f => /\.(js|html)$/.test(f)); for (const f of lista) assert.ok(!/serviceWorker\s*\.\s*register/.test(readFileSync('client/' + f, 'utf8')), String(f));
});
test('o modo foto não fala com o servidor', () => { for (const f of ['client/foto.js', 'client/imagem.js']) assert.ok(!/pedir\(|pede\(|fetch\(|\.send\(|chamar\(/.test(readFileSync(f, 'utf8')), f); });
