// 0.31.0: segredos da lanterna
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Sessao } from '../engine/sessao.js'; import { novoJogador, normalizar } from '../engine/jogador.js'; import { criarRng } from '../engine/rng.js'; import { criar } from '../engine/criatura.js';
import { LEMBRANCAS, LEMBRANCA, LEMBRANCA_REGRA, vidrosDe, aDois } from '../content/lembrancas.js'; import { gerarMundo, regiaoEm } from '../engine/mundo.js'; import { pontosDeExploracao } from '../engine/exploracao.js'; import { obstaculosDe } from '../engine/caminhos.js';
import { REGIOES } from '../content/regioes.js'; import { ESPECIES } from '../content/especies.js'; import { MORADORES, falaDe } from '../content/moradores.js'; import { CENARIO } from '../client/mundo/cenario-dados.js'; import { subir } from './_servidor.js';
const SP = { rubra: 'quibo', ambar: 'mulbi', dourada: 'lelumo', verdante: 'nubru', boreal: 'fliku', anil: 'plibo', violeta: 'ezuvi' };
const ir = (S, L, p = L.pecas[0]) => { S.j.mapa = L.mapa; S.j.sala = null; S.regiao = L.regiao; S.passo = { x: p.x * 16, y: p.y * 16 + 20, k: L.mapa + '|', t: 0 }; };
const abre = (L, luz) => { const j = novoJogador(); j.time.push(criar(SP[luz], 5)); const S = new Sessao(j, criarRng(3), { agora: () => 1.8e12 }); ir(S, L); return S; };
test('lembranças: uma em cada região com criaturas, mais duas a dois; textos curtos e desenho dos dois jeitos', () => {
  const sos = LEMBRANCAS.filter(L => !aDois(L)), regs = Object.keys(REGIOES).filter(r => (REGIOES[r].selvagens || REGIOES[r].criaturas || []).length || sos.some(L => L.regiao === r)); assert.equal(sos.length, 9); assert.equal(LEMBRANCAS.length, 11); assert.equal(new Set(sos.map(L => L.regiao)).size, 9); for (const r of regs) assert.ok(sos.some(L => L.regiao === r) || !(REGIOES[r].selvagens || REGIOES[r].criaturas || []).length, r);
  for (const L of LEMBRANCAS) { for (const t of L.texto) assert.ok(t.length <= 110, t); for (const v of vidrosDe(L)) assert.equal(ESPECIES[SP[v.luz]].el, v.luz); for (const p of L.pecas) { assert.ok(CENARIO[p.peca], p.peca); assert.ok(CENARIO[p.peca + '1'], p.peca + '1'); assert.deepEqual(CENARIO[p.peca].slice(0, 2), CENARIO[p.peca + '1'].slice(0, 2), 'as duas metades no mesmo lugar'); } }
});
test('as peças não mudam nenhum sorteio do mapa, estão na região certa e dá para chegar até elas a pé', () => {
  for (const id of ['ilha1', 'ilha2', 'fenda']) { const a = gerarMundo(id), b = gerarMundo(id, { lembrancas: false }); assert.deepEqual(pontosDeExploracao(a), pontosDeExploracao(b)); assert.deepEqual(obstaculosDe(a), obstaculosDe(b));
    const w = a.w, vis = new Uint8Array(w * a.h), fila = [Math.floor(a.inicio.y) * w + Math.floor(a.inicio.x)]; vis[fila[0]] = 1; while (fila.length) { const i = fila.pop(); for (const d of [1, -1, w, -w]) if (!vis[i + d] && !b.solido[i + d] && i + d >= 0 && i + d < vis.length) { vis[i + d] = 1; fila.push(i + d); } }
    for (const L of LEMBRANCAS) if (L.mapa === id) for (const p of L.pecas) { assert.equal(regiaoEm(a, Math.floor(p.x), p.y).id, L.regiao); const i = p.y * w + Math.floor(p.x); assert.ok(!a.solido[i], L.id + ' frente livre'); assert.ok(a.solido[i - w], L.id + ' a base não deixa passar'); assert.ok(vis[i] || id !== 'ilha1' && [...vis].filter(Boolean).length < 5000, L.id + ' alcançável'); } }
});
test('luz certa acorda, luz errada só pisca, nada é gasto e nada é ganho', () => {
  for (const L of LEMBRANCAS.filter(q => !aDois(q))) { const luz = vidrosDe(L)[0].luz, S = abre(L, luz), antes = JSON.stringify({ ...S.j, lembrancas: 0 }), r = S.apontarLuz(L.id, luz); assert.deepEqual([r.ok, r.completa, r.nova], [true, true, true], L.id); assert.equal(JSON.stringify({ ...S.j, lembrancas: 0 }), antes, 'só a lembrança muda'); assert.equal(S.apontarLuz(L.id, luz).nova, false); }
  const S = abre(LEMBRANCA.campo, 'anil'); assert.deepEqual([S.apontarLuz('campo', 'anil').certo, Object.keys(S.j.lembrancas).length], [false, 0]); assert.equal(S.apontarLuz('campo', 'dourada').ok, false, 'sem essa luz no time'); S.j.time[0].hp = 0; assert.equal(S.apontarLuz('campo', 'anil').ok, false, 'criatura cansada não acende');
  const T = abre(LEMBRANCA.campo, 'dourada'); for (const x of ['constructor', '__proto__', null, {}, 'lago']) assert.equal(T.apontarLuz(x, 'dourada').ok, false); T.passo.x += 200; assert.equal(T.apontarLuz('campo', 'dourada').ok, false, 'longe'); ir(T, LEMBRANCA.campo); T.j.sala = 'casa'; assert.equal(T.apontarLuz('campo', 'dourada').ok, false, 'dentro de uma sala');
});
test('sozinho não se completa o segredo a dois; conta antiga abre', () => {
  const S = abre(LEMBRANCA.vitral, 'ambar'); S.j.time.push(criar('plibo', 5)); assert.equal(S.apontarLuz('vitral', 'ambar').completa, false); assert.equal(S.apontarLuz('vitral', 'anil').completa, false); assert.equal(S.apontarLuz('vitral', 'ambar').completa, false); assert.deepEqual(S.j.lembrancas, {});
  const velha = JSON.parse(JSON.stringify(novoJogador())); delete velha.lembrancas; assert.deepEqual(normalizar(velha).lembrancas, {}); assert.deepEqual(normalizar({ ...velha, lembrancas: [] }).lembrancas, {}); assert.deepEqual(normalizar({ ...velha, lembrancas: { campo: 3 } }).lembrancas, { campo: 3 });
  const A = MORADORES.find(p => p.id === 'amaro'), v = { noite: false }, com = novoJogador(); com.time.push(criar('quibo', 5)); const f = JSON.stringify(falaDe(A, com, v)); com.lembrancas.fenda = 1; assert.notEqual(JSON.stringify(falaDe(A, com, v)), f, 'o Seu Amaro fala do Miúdo');
});
test('a dois no servidor: um cai no meio, volta, e os dois guardam a mesma lembrança', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('bia'), sa = S.s.hub.sessao(a.conta.id), prep = (c, sp, i, L = LEMBRANCA.vigilia) => { const s = S.s.hub.sessao(c.conta.id); if (!s.j.time.length) s.j.time.push(criar(sp, 5)); ir(s, L, L.pecas[i]); }; prep(a, 'lelumo', 0); prep(b, 'quibo', 1);
    assert.equal((await b.c.jogo('apontarLuz', 'vigilia', 'dourada')).ok, false); let r = await a.c.jogo('apontarLuz', 'vigilia', 'dourada'); assert.deepEqual([r.certo, r.completa], [true, false]); assert.equal((await b.c.aviso('luz')).luz, 'dourada');
    await a.c.fecha(); assert.equal((await b.c.aviso('luz')).apaga, true, 'a luz de quem caiu apaga'); r = await b.c.jogo('apontarLuz', 'vigilia', 'rubra'); assert.equal(r.completa, false, 'quem caiu não vale');
    a.c = await S.ligar(a.token); prep(a, 'lelumo', 0); r = await a.c.jogo('apontarLuz', 'vigilia', 'dourada'); assert.deepEqual([r.completa, r.nova], [true, true]); const m = await b.c.aviso('luz'); assert.equal(m.completa ?? (await b.c.aviso('luz')).completa, true);
    for (const c of [a, b]) assert.ok(S.s.hub.sessao(c.conta.id).j.lembrancas.vigilia, 'as duas guardam'); assert.ok(sa);
    // a espera acaba sozinha; e quem saiu de perto também não conta
    for (const c of [a, b]) S.s.hub.sessao(c.conta.id).j.lembrancas = {}; await a.c.jogo('apontarLuz', 'vigilia', 'dourada'); S.avanca(LEMBRANCA_REGRA.dura * 1000 + 1); assert.equal((await b.c.jogo('apontarLuz', 'vigilia', 'rubra')).completa, false);
    S.s.hub.sessao(b.conta.id).passo.x += 900; assert.equal((await a.c.jogo('apontarLuz', 'vigilia', 'dourada')).completa, false); await a.c.fecha(); await b.c.fecha();
  } finally { await S.fim(); }
});
test('a tela não decide nada: o texto do segredo só aparece depois de achado', () => { const t = fs.readFileSync('client/mundo/lembrancas.js', 'utf8'); assert.ok(!/lembrancas\[[^\]]+\]\s*(\?\?|\|\|)?=/.test(t)); assert.ok(/J\.pedir\('apontarLuz'/.test(t)); });
test('lista ou objeto disfarçado de nome não passa em nenhum pedido (o ouro virava "nada" e tudo ficava de graça)', async () => {
  const { METODOS } = await import('../engine/sessao.js'), { eventosAgora } = await import('../engine/vivo.js'); const j = novoJogador(); j.time.push(criar('quibo', 5)); j.caixotas = 5000; const S = new Sessao(j, criarRng(3), { agora: () => t }); let t = 1.8e12, ev; for (let k = 0; k < 4000 && !ev; k++, t += 6e4) ev = eventosAgora(S.m, t, S.idMundo()).find(e => e.tipo === 'mercador'); assert.ok(ev); t -= 6e4; S.regiao = ev.regiao;
  for (const x of [['__proto__'], [0], '__proto__', 'length', {}]) { assert.equal(S.comprarDoMercador(x).ok, false); assert.equal(S.chamar('comprarDoMercador', [x]).ok, false); assert.equal(S.j.caixotas, 5000); }
  for (const m of METODOS.filter(q => !['turno', 'ajustarPerfil', 'equipar', 'tocarSinos', 'soltarNoCercado', 'mandarExpedicao'].includes(q))) { assert.equal(S.chamar(m, [['__proto__']]).ok, false, m); assert.equal(S.chamar(m, 'abc').ok, false, m); } assert.equal(S.j.caixotas, 5000);
});
