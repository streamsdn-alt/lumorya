import test from 'node:test'; import assert from 'node:assert/strict';
import { novoJogador, normalizar, diaReal } from '../engine/jogador.js';
import { Sessao } from '../engine/sessao.js';
import { criar } from '../engine/criatura.js';
import { criarRng } from '../engine/rng.js';
import { gerarRua, fachadaDe, noTerreno, naMinhaRua, premioDaExpedicao } from '../engine/rua.js';
import { semanaAtual, daSemanaN } from '../engine/semana.js';
import { semanaDe, MOBILIA } from '../content/casa.js';
import { festaDe, domingoDePascoa, FESTAS } from '../content/festas.js';
import { RUA, JARDIM, EXPEDICAO, CORREIO } from '../content/rua.js';
import { ITENS } from '../content/itens.js';
import { SALAS } from '../content/interiores.js';

const H = 3600000, em = (a, m, d, h = 12) => Date.UTC(a, m - 1, d, h + 3);
function nova(t = { v: em(2026, 3, 10) }, j = novoJogador()) { const s = new Sessao(j, criarRng(5), { agora: () => t.v, tempo: () => 5400 }); if (!j.time.length) s.chamar('escolherInicial', ['lumis']); s.chamar('entrarRegiao', ['vila']); return s; }
const naRua = s => { assert.ok(s.chamar('entrarSala', ['rua']).ok); return s; };

test('conta antiga: ganha rua, expedição e semana sem perder nada, e abrir duas vezes dá o mesmo', () => {
  const j = novoJogador(); j.time.push(criar('lumis', 9)); j.armazem.push(criar('brotto', 4)); j.casa.itens[0].x += 0; j.caixotas = 777;
  const velha = JSON.parse(JSON.stringify(j)); for (const k of ['expedicao', 'semana', 'recordes', 'festas']) delete velha[k]; delete velha.casa.fora;
  const n = normalizar(JSON.parse(JSON.stringify(velha))); assert.equal(n.caixotas, 777); assert.deepEqual(n.casa.itens, velha.casa.itens); assert.equal(n.time[0].id, velha.time[0].id); assert.equal(n.casa.fora.jardim.length, 6); assert.equal(n.expedicao, null); assert.deepEqual(n.festas, {});
  assert.deepEqual(normalizar(JSON.parse(JSON.stringify(n))), JSON.parse(JSON.stringify(n)));
});
test('portas: da Cidade para a rua, da rua para casa, e a volta pelo mesmo caminho', () => {
  const s = naRua(nova()); assert.equal(s.j.sala, 'rua'); s.chamar('entrarSala', ['casa']); assert.equal(s.chamar('sairSala', []).sala, 'rua'); assert.equal(s.chamar('sairSala', []).sala, null);
  s.chamar('entrarSala', ['casa']); assert.equal(s.chamar('sairSala', [true]).sala, null, 'viajar tira direto para a Cidade'); assert.equal(SALAS.rua.mapa, 'ilha1');
});
test('fachada: pintar e enfeitar custam uma vez, só na rua ou em casa, e recusam pedido torto', () => {
  const s = nova(); s.j.caixotas = 1000; assert.equal(s.chamar('pintarFora', [1, 1]).ok, false, 'na praça não'); naRua(s);
  assert.ok(s.chamar('pintarFora', [2, 3]).ok); assert.equal(s.j.caixotas, 900); assert.equal(s.chamar('pintarFora', [2, 3]).ok, false, 'mesma cor não cobra'); for (const a of [[99, 0], [0, -1], ['1', 0], [0.5, 0], []]) assert.equal(s.chamar('pintarFora', a).ok, false); assert.equal(s.j.caixotas, 900);
  assert.equal(s.chamar('porEnfeite', [0, 'gnomo']).ok, false, 'sem comprar não'); assert.ok(s.chamar('comprarEnfeite', ['gnomo']).ok); assert.equal(s.j.caixotas, 900 - JARDIM.gnomo[1]); assert.equal(s.chamar('comprarEnfeite', ['gnomo']).ok, false);
  assert.ok(s.chamar('porEnfeite', [0, 'gnomo']).ok); assert.ok(s.chamar('porEnfeite', [5, 'gnomo']).ok); assert.deepEqual(s.j.casa.fora.jardim, ['gnomo', null, null, null, null, 'gnomo']); assert.ok(s.chamar('porEnfeite', [0, null]).ok); assert.equal(s.j.casa.fora.jardim[0], null);
  for (const a of [[6, 'gnomo'], [-1, null], [0, 'constructor'], ['0', 'gnomo']]) assert.equal(s.chamar('porEnfeite', a).ok, false); assert.equal(s.chamar('comprarEnfeite', ['constructor']).ok, false);
  const m = s.j.time[0]; assert.ok(s.chamar('soltarNoCercado', [[m.id, m.id, 'nada']]).ok); assert.deepEqual(s.j.casa.fora.cercado, [m.id]); assert.equal(s.j.time.length, 1); assert.deepEqual(fachadaDe(s.j).bichos, [{ sp: m.sp, est: m.est, shiny: !!m.shiny }]);
});
test('expedição: ninguém some, o prêmio só vem na hora e uma vez', () => {
  const t = { v: em(2026, 3, 10) }, s = naRua(nova(t)); for (const l of [5, 10, 15, 20]) s.j.armazem.push(criar('brotto', l)); const ids = s.j.armazem.map(m => m.id), total = () => s.j.time.length + s.j.armazem.length + (s.j.expedicao ? s.j.expedicao.time.length : 0), c0 = s.j.caixotas;
  for (const a of [[[], 1], [ids, 1], [[ids[0]], 2], [[s.j.time[0].id], 1], [['x'], 1], [null, 1]]) assert.equal(s.chamar('mandarExpedicao', a).ok, false); assert.equal(total(), 5);
  assert.ok(s.chamar('mandarExpedicao', [ids.slice(0, 3), 4]).ok); assert.equal(total(), 5); assert.equal(s.j.armazem.length, 1); assert.equal(s.chamar('mandarExpedicao', [[ids[3]], 1]).ok, false, 'uma por vez');
  s.j = normalizar(JSON.parse(JSON.stringify(s.j))); assert.equal(total(), 5, 'gravar e abrir no meio não perde ninguém');
  t.v += 4 * H - 1; assert.equal(s.chamar('receberExpedicao', []).ok, false); t.v += 1; const r = s.chamar('receberExpedicao', []); assert.ok(r.ok); assert.equal(r.moedas, Math.round(4 * (EXPEDICAO.moedas + 10 * EXPEDICAO.porNivel))); assert.equal(s.j.caixotas, c0 + r.moedas); assert.deepEqual(s.j.armazem.map(m => m.id).sort(), ids.slice().sort()); assert.equal(s.chamar('receberExpedicao', []).ok, false, 'não paga duas vezes');
  s.chamar('mandarExpedicao', [[ids[0]], 8]); const c1 = s.j.caixotas, cedo = s.chamar('receberExpedicao', [true]); assert.ok(cedo.ok && cedo.cedo); assert.equal(s.j.caixotas, c1); assert.equal(total(), 5);
  for (let k = 0; k < 200; k++) { const p = premioDaExpedicao({ time: [criar('brotto', 30)], h: 8 }, criarRng(k)); for (const i in p.itens) assert.ok(ITENS[i], i); assert.ok(Object.values(p.itens).reduce((a, b) => a + b, 0) <= 3); }
});
test('mapa da rua: dá para chegar em cada porta, correio e placa, com qualquer número de amigos', () => {
  const f = { ...fachadaDe(novoJogador()), jardim: ['roseira', 'gnomo', 'laguinho', 'lanterna', 'estatua_pata', 'bebedouro'] };
  for (const n of [1, 2, 3, 7, RUA.max]) for (const on of [true, false]) {
    const m = gerarRua(Array.from({ length: n }, (_, k) => ({ id: k + 1, nome: 'P' + k, eu: !k, online: true, fora: f })), on), v = new Set(['5,24']), q = [[5, 24]];
    while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = X + ',' + Y; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || v.has(k) || m.solido[Y * m.w + X]) continue; v.add(k); q.push([X, Y]); } }
    for (const u of m.usos) assert.ok(v.has(u.x + ',' + u.y), `${u.id} com ${n}`); assert.ok(v.has('5,13') && v.has('5,25')); assert.equal(m.usos.filter(u => u.acao === 'bater').length, n - 1); assert.equal(m.portas.length, 1, 'só a minha porta abre direto');
  }
  const a = { casas: [{ id: 1 }, { id: 2 }, { id: 3 }], w: 33 }, b = { casas: [{ id: 3 }, { id: 1 }], w: 33 }, [d, x] = noTerreno(a, 2 * 176 + 40); assert.deepEqual([d, x], [3, 40]); assert.equal(naMinhaRua(b, d, x), 40); assert.equal(naMinhaRua(b, 2, 10), null, 'casa que não está na minha rua');
});
test('semana: conta espécie nova e prismático, vira na segunda e guarda a passada', () => {
  const t = { v: em(2026, 3, 11) }, s = nova(t); assert.equal(s.j.semana.especies, 1, 'o inicial'); s.anotarCaptura(criar('brotto', 3, { shiny: true })); s.anotarCaptura(criar('brotto', 3)); const n = semanaDe(diaReal(t.v)); assert.deepEqual([s.j.semana.n, s.j.semana.especies, s.j.semana.shiny], [n, 2, 1]);
  assert.equal(new Date((Math.floor(diaReal(em(2026, 3, 16)))) * 864e5).getUTCDay(), 1); assert.equal(semanaDe(diaReal(em(2026, 3, 16))), semanaDe(diaReal(em(2026, 3, 15))) + 1, 'vira na segunda');
  t.v = em(2026, 3, 17); assert.equal(daSemanaN(s.j, n + 1), null); semanaAtual(s.j, diaReal(t.v)); assert.deepEqual([s.j.semana.especies, s.j.semana.antes.especies, daSemanaN(s.j, n).shiny], [0, 2, 1]);
});
test('festas: as datas certas, um presente por dia e a peça uma vez só', () => {
  for (const [a, m, d] of [[2024, 3, 31], [2025, 4, 20], [2026, 4, 5], [2027, 3, 28], [2028, 4, 16], [2038, 4, 25]]) assert.equal(domingoDePascoa(a), Date.UTC(a, m - 1, d) / 864e5, String(a));
  const f = (...x) => festaDe(em(...x)); assert.deepEqual([f(2026, 3, 28), f(2026, 3, 29), f(2026, 4, 6), f(2026, 4, 7)], [null, 'pascoa', 'pascoa', null]); assert.deepEqual([f(2026, 6, 9), f(2026, 6, 10), f(2026, 7, 5), f(2026, 7, 6)], [null, 'junina', 'junina', null]); assert.deepEqual([f(2026, 10, 19), f(2026, 10, 20), f(2026, 11, 2), f(2026, 11, 3), f(2026, 12, 25), f(2027, 1, 7)], [null, 'halloween', 'halloween', null, 'natal', null]);
  const t = { v: em(2026, 6, 20) }, s = nova(t), r = s.chamar('presenteDaFesta', []); assert.ok(r.ok); assert.equal(s.j.casa.guardados.fogueirinha, 1); assert.equal(s.chamar('presenteDaFesta', []).ok, false); t.v += 24 * H; assert.ok(s.chamar('presenteDaFesta', []).ok); assert.equal(s.j.casa.guardados.fogueirinha, 1); t.v = em(2026, 8, 1); assert.equal(s.chamar('presenteDaFesta', []).ok, false); assert.equal(s.chamar('venderMovel', ['fogueirinha']).ok, false);
  for (const F of Object.values(FESTAS)) { assert.ok(MOBILIA[F.peca]); for (const p of F.presentes) for (const k in p) assert.ok(ITENS[k]); } for (const p of CORREIO.presentes) for (const k in p) assert.ok(ITENS[k]);
});
