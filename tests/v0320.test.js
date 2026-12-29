// 0.32.0: quem volta depois de cada Fagulha, as plantas da região e o mirante
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Sessao } from '../engine/sessao.js'; import { novoJogador, normalizar } from '../engine/jogador.js'; import { criarRng } from '../engine/rng.js'; import { criar } from '../engine/criatura.js';
import { VOLTAS, VOLTA, jaVoltou } from '../content/voltas.js'; import { LEMBRANCAS } from '../content/lembrancas.js'; import { MORADORES, falaDe } from '../content/moradores.js'; import { gerarMundo, regiaoEm } from '../engine/mundo.js'; import { pontosDeExploracao } from '../engine/exploracao.js'; import { obstaculosDe } from '../engine/caminhos.js';
import { ESPECIES } from '../content/especies.js'; import { LUZES } from '../content/dados.js'; import { SALAS } from '../content/interiores.js'; import { CENARIO } from '../client/mundo/cenario-dados.js'; import { subir } from './_servidor.js';
const abre = (v, fagulha = true) => { const j = novoJogador(); j.time.push(criar('quibo', 5)); j.mapa = v.mapa; j.sala = null; if (fagulha) j.fagulhas[v.luz] = 1; const S = new Sessao(j, criarRng(3), { agora: () => 1.8e12 }); S.regiao = v.regiao; S.passo = { x: v.x * 16, y: v.y * 16 + 30, k: v.mapa + '|', t: 0 }; return S; };
test('uma volta para cada Fagulha, com gente e criatura só dela, textos curtos e desenho dos dois jeitos', () => {
  assert.deepEqual(VOLTAS.map(v => v.luz).sort(), Object.keys(LUZES).sort()); const nomes = [...MORADORES, ...VOLTAS.map(v => v.gente)].map(p => p.nome); assert.equal(new Set(nomes).size, nomes.length); assert.equal(new Set(VOLTAS.map(v => v.bicho)).size, 7);
  for (const v of VOLTAS) { assert.equal(ESPECIES[v.bicho].el, v.luz); for (const p of [v.peca, v.peca + '1', v.planta]) assert.ok(CENARIO[p], p); assert.deepEqual(CENARIO[v.peca].slice(0, 2), CENARIO[v.peca + '1'].slice(0, 2)); for (const t of [...v.antes, v.conta, ...v.chega.map(q => q.txt), ...v.gente.falas.flatMap(f => f.txt)]) assert.ok(t.length <= 110, t); assert.ok(!v.gente.falas.at(-1).se); }
});
test('o lugar fica na região certa, com a frente livre, sem mudar os sorteios do mapa', () => {
  for (const id of ['ilha1', 'ilha2']) { const a = gerarMundo(id), b = gerarMundo(id, { lembrancas: false }), w = a.w; assert.deepEqual(pontosDeExploracao(a), pontosDeExploracao(b)); assert.deepEqual(obstaculosDe(a), obstaculosDe(b));
    const vis = new Uint8Array(w * a.h), fila = [Math.floor(a.inicio.y) * w + Math.floor(a.inicio.x)]; vis[fila[0]] = 1; while (fila.length) { const i = fila.pop(); for (const d of [1, -1, w, -w]) if (!vis[i + d] && !a.solido[i + d] && i + d >= 0) { vis[i + d] = 1; fila.push(i + d); } }
    for (const v of VOLTAS.filter(q => q.mapa === id)) { assert.equal(regiaoEm(a, Math.floor(v.x), v.y).id, v.regiao, v.luz); const [gx, gy] = v.gente.rotina[0].em, g = Math.floor(gy) * w + Math.floor(gx); assert.ok(!a.solido[g], v.luz + ' lugar da pessoa'); assert.ok(a.solido[(v.y - 1) * w + Math.floor(v.x)], v.luz + ' sólida');
      for (let x = Math.floor(v.x) - 1; x <= v.x + 1; x++) assert.ok(!a.solido[(v.y + 1) * w + x], v.luz + ' frente livre'); assert.ok(vis[g] || v.mapa === 'ilha2', v.luz + ' dá para chegar'); for (const L of LEMBRANCAS) if (L.mapa === id) for (const p of L.pecas) assert.ok(Math.hypot(p.x - v.x, p.y - v.y) > 6, v.luz + ' longe da lembrança ' + L.id); for (const p of [...a.pontos, ...a.achados, ...a.ninhos]) assert.ok(Math.hypot(p.x - v.x, p.y - v.y) > 2.5, v.luz); } }
});
test('só volta depois da Fagulha, de perto, uma vez, e sem dar nada', () => {
  for (const v of VOLTAS) { assert.equal(abre(v, false).verVolta(v.luz).ok, false); const S = abre(v), antes = JSON.stringify({ ...S.j, voltas: 0 }); assert.deepEqual(S.verVolta(v.luz), { ok: true, nova: true }); assert.equal(JSON.stringify({ ...S.j, voltas: 0 }), antes, 'nada além do registro'); assert.equal(S.verVolta(v.luz).nova, false); assert.ok(jaVoltou(S.j, v.luz)); const L = abre(v); L.passo.x += 400; assert.equal(L.verVolta(v.luz).ok, false, 'longe'); }
  const S = abre(VOLTA.dourada); for (const x of ['constructor', '__proto__', null, 'farol', '']) assert.equal(S.verVolta(x).ok, false); S.j.sala = 'laboratorio'; assert.equal(S.verVolta('dourada').ok, false);
});
test('conta antiga abre, e a conta nova passa pela versão anterior sem perder nada', () => {
  const velha = JSON.parse(JSON.stringify(novoJogador())); delete velha.voltas; velha.fagulhas = { dourada: 5 }; velha.ouro = 77; const n = normalizar(velha); assert.deepEqual([n.voltas, n.ouro, n.fagulhas.dourada], [{}, 77, 5]); assert.deepEqual(normalizar({ ...velha, voltas: [] }).voltas, {}); assert.deepEqual(normalizar({ ...velha, voltas: { dourada: 9 } }).voltas, { dourada: 9 });
});
test('os moradores da cidade contam a novidade e depois falam de quem voltou', () => {
  for (const v of VOLTAS) { const q = MORADORES.filter(p => p.falas.some(f => f.se && f.se.esperam === v.luz)); assert.equal(q.length, 1, v.luz); const j = novoJogador(); j.time.push(criar('quibo', 5)); const fala = () => falaDe(q[0], j, 12).txt, a = fala(); j.fagulhas[v.luz] = 1; const b = fala(); j.voltas[v.luz] = 1; const c = fala(); assert.equal(new Set([a, b, c]).size, 3, v.luz); assert.ok(c.includes(v.gente.nome), c); }
});
test('o mirante abre pela escada do Farol e tem as sete regiões e os sete vidros', () => {
  const s = SALAS.laboratorio; assert.ok(s.moveis.some(m => m[0] === 'escada_farol')); assert.ok(s.usos.some(u => u.acao === 'mirante')); for (const p of ['mi_arco', 'mi_vidros', 'mi_ilha1', 'mi_ilha1_r', 'mi_ilha2', 'mi_ilha2_r', 'escada_farol']) assert.ok(CENARIO[p], p);
  const t = fs.readFileSync('client/mirante.js', 'utf8'); assert.ok(!/J\.pedir|fagulhas\[[^\]]+\]\s*=[^=]/.test(t), 'só mostra'); for (const f of ['mirante', 'mundo/voltas']) assert.ok(!/Math\.random/.test(fs.readFileSync(`client/${f}.js`, 'utf8')));
});
test('no servidor: o reencontro fica guardado e não vale dentro de batalha nem de longe', async () => {
  const S = await subir(); try { const a = await S.conta('ana'), s = S.s.hub.sessao(a.conta.id), v = VOLTA.dourada; s.j.time.push(criar('quibo', 5)); assert.equal((await a.c.jogo('verVolta', 'dourada')).ok, false); s.j.fagulhas.dourada = 1; s.j.sala = null; s.j.mapa = 'ilha1'; s.passo = { x: v.x * 16, y: v.y * 16 + 30, k: 'ilha1|', t: 0 }; const r = await a.c.jogo('verVolta', 'dourada'); assert.deepEqual([r.ok, r.nova], [true, true]); assert.ok(s.j.voltas.dourada); await a.c.fecha(); } finally { await S.fim(); }
});
test('0.32.1: o aviso grande fica no vão à esquerda dos botões, acima do personagem; enfeites que se tampavam mudaram sem mexer nos sorteios', () => {
  const css = fs.readFileSync('client/estilo.css', 'utf8'), r = [...css.matchAll(/#app\.vertical #faixa\{([^}]*)\}/g)].at(-1)[1]; assert.ok(+/top:calc\((\d+)px/.exec(r)[1] <= 190 && /right:112px/.test(r), r);
  const m = gerarMundo('ilha2'), P = m.estruturas.filter(e => /^poste/.test(e.tipo)); for (const c of m.estruturas.filter(e => e.tipo === 'poda_cone' && e.y === 212)) assert.ok(P.every(p => Math.abs(p.x - c.x) > 1 || Math.abs(p.y - c.y) > 3), 'arbusto atrás do poste');
});
