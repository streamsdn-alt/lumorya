// 0.22.0: conversa segura. O filtro, os nomes públicos, a denúncia com as últimas falas e a página de regras.
import test from 'node:test'; import assert from 'node:assert/strict'; 
import { suavizar, nomeLimpo, DENUNCIA } from '../content/palavras.js'; import { abrirBanco } from '../server/db.js'; import { criarServidor } from '../server/servidor.js'; import { subir } from './_servidor.js'; import { criarRng } from '../engine/rng.js';
test('filtro: cobre palavrão disfarçado, telefone, e-mail e site, e deixa a conversa normal em paz', () => {
  for (const t of ['que m3rda', 'p u t a', 'meu zap 11 98765-4321', 'fala em ana@casa.com', 'entra em www.x.com', 'site joga.com.br']) assert.match(suavizar(t), /•••/, t);
  for (const t of ['vamos trocar um Quibo?', 'o computador fundou', 'disputa de reputação', 'custa 1200000 de ouro', 'foi fogo e fofo', 'Nadia#1234', 'cubo, culpa e cuidado', 'escudo e acudir', 'puxa vida', 'terremoto']) assert.equal(suavizar(t), t);
  for (const n of ['Admin', 'puta_x', 'Moderador 2']) assert.equal(nomeLimpo(n), false, n); for (const n of ['Lumi', 'Ana Clara', 'Cubo', 'Dudu', 'Escudo']) assert.equal(nomeLimpo(n), true, n);
});
test('denúncia: leva as falas como foram escritas, tem limite, e não aceita motivo inventado', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'), id = b.conta.id; const f = await b.c.pede('chat.dizer', { texto: 'sua merda' }); assert.ok(f.ok, f.motivo); assert.equal(f.fala.texto, 'sua •••'); assert.equal((await a.c.aviso('chat')).fala.texto, 'sua •••');
    const d = (x, motivo) => a.c.pede('denunciar', { id: x, motivo }).then(r => r.ok); assert.equal(await d(id, 'inventado'), false); assert.equal(await d(a.conta.id, 'ofensa'), false); assert.equal(await d(id, 'ofensa'), true); assert.equal(await d(id, 'ofensa'), false, 'a mesma, no mesmo dia, não');
    const l = S.db.um('SELECT * FROM denuncias'); assert.equal(l.contra, id); assert.equal(JSON.parse(l.provas)[0].t, 'sua merda'); assert.ok(DENUNCIA.porDia > 2);
  } finally { await S.fim(); }
});
test('a página de regras abre sem conta', async () => {
  const s = criarServidor({ db: abrirBanco(), rng: criarRng(1) }); await new Promise(ok => s.http.listen(0, '127.0.0.1', ok));
  const r = await fetch(`http://127.0.0.1:${s.http.address().port}/regras`), t = await r.text(); assert.equal(r.status, 200); assert.match(t, /Regras e privacidade/); assert.doesNotMatch(t, /<script/); s.http.closeAllConnections?.(); await new Promise(ok => s.http.close(ok));
});
