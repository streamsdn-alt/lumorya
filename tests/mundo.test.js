import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarMundo, ehSolido } from '../engine/mundo.js';
import { REGIOES, MAPAS } from '../content/regioes.js';
import { DESAFIADORES, TRANCAS, regiaoAberta } from '../content/desafios.js';
import { ESPECIES, tiposDe, ilhaDe } from '../content/especies.js';
import { NIVEL_MAX } from '../content/regras.js';

const ILHAS = Object.keys(MAPAS), daIlha = k => REGIOES.map((R, i) => [R, i]).filter(([R]) => R.mapa === k);
test('mundo: as duas ilhas saem iguais a cada geração, cada uma com as suas nove regiões', () => {
  assert.deepEqual(ILHAS, ['ilha1', 'ilha2']); assert.equal(daIlha('ilha1').length, 9); assert.equal(daIlha('ilha2').length, 9);
  for (const k of ILHAS) {
    const a = gerarMundo(k), b = gerarMundo(k);
    assert.deepEqual(a.chao, b.chao); assert.deepEqual(a.obj, b.obj);
    const n = new Array(REGIOES.length).fill(0); for (const r of a.reg) if (r !== 255) n[r]++;
    REGIOES.forEach((R, i) => { if (R.mapa === k) assert.ok(n[i] > 200, `${R.nome} tem só ${n[i]} tiles`); else assert.equal(n[i], 0, `${R.nome} não é desta ilha`); });
  }
});
test('mundo: dá para andar da cidade até o centro de todas as regiões da ilha', () => {
  for (const k of ILHAS) {
    const m = gerarMundo(k), sx = Math.floor(m.inicio.x), sy = Math.floor(m.inicio.y), visto = new Uint8Array(m.w * m.h), fila = [[sx, sy]]; visto[sy * m.w + sx] = 1;
    while (fila.length) { const [x, y] = fila.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, i = ny * m.w + nx; if (!ehSolido(m, nx, ny) && !visto[i]) { visto[i] = 1; fila.push([nx, ny]); } } }
    for (const [R, r] of daIlha(k)) {   // basta chegar perto do centro (o centro do Lago é água)
      let ok = false; for (let y = R.centro[1] - 9; y <= R.centro[1] + 9; y++) for (let x = R.centro[0] - 9; x <= R.centro[0] + 9; x++) if (m.reg[y * m.w + x] === r && visto[y * m.w + x]) ok = true;
      assert.ok(ok, 'sem caminho até ' + R.nome);
    }
  }
});
// alcança por terra, respeitando as regiões trancadas para quem venceu `vencidos`
function alcance(m, vencidos) {
  const jog = { vencidos }, sx = Math.floor(m.inicio.x), sy = Math.floor(m.inicio.y), visto = new Uint8Array(m.w * m.h), fila = [[sx, sy]]; visto[sy * m.w + sx] = 1;
  while (fila.length) { const [x, y] = fila.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, i = ny * m.w + nx; if (ehSolido(m, nx, ny) || visto[i]) continue; const R = REGIOES[m.reg[i]]; if (R && !regiaoAberta(jog, R.id)) continue; visto[i] = 1; fila.push([nx, ny]); } }
  return visto;
}
const pertoDe = (m, v, n) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (v[(Math.floor(n.y) + dy) * m.w + Math.floor(n.x) + dx]) return true; return false; };
const idx = id => REGIOES.findIndex(r => r.id === id), tem = (m, v, id) => { let n = 0; m.reg.forEach((r, i) => { if (r === idx(id) && v[i]) n++; }); return n; };
test('mestres: progressão destrava a Ilha do Farol na ordem Zuleica → Bento → Yara → Heitor', () => {
  const m = gerarMundo('ilha1'), npc = id => m.npcs.find(n => n.id === id);
  for (const d of DESAFIADORES.filter(d => (d.mapa || 'ilha1') === 'ilha1')) { assert.ok(npc(d.id), d.id); assert.ok(!ehSolido(m, Math.floor(npc(d.id).x), Math.floor(npc(d.id).y)), d.id + ' em tile sólido'); }
  let v = alcance(m, {});
  assert.ok(pertoDe(m, v, npc('taiany')), 'Zuleica fora de alcance no começo');
  for (const r of ['campo', 'bosque', 'lago']) assert.ok(tem(m, v, r) > 300, r);
  for (const r of Object.keys(TRANCAS).filter(r => REGIOES[idx(r)].mapa === 'ilha1')) assert.equal(tem(m, v, r), 0, r + ' devia estar trancada');
  v = alcance(m, { taiany: 1 }); assert.ok(tem(m, v, 'pedreira') > 300); assert.ok(pertoDe(m, v, npc('guilherme'))); assert.equal(tem(m, v, 'vulcao') + tem(m, v, 'pico') + tem(m, v, 'arena'), 0);
  v = alcance(m, { taiany: 1, guilherme: 1 }); assert.ok(tem(m, v, 'vulcao') > 300 && tem(m, v, 'pico') > 300); assert.ok(pertoDe(m, v, npc('vitoria'))); assert.equal(tem(m, v, 'ruinas') + tem(m, v, 'arena'), 0);
  v = alcance(m, { taiany: 1, guilherme: 1, vitoria: 1 }); assert.ok(tem(m, v, 'ruinas') > 100 && tem(m, v, 'arena') > 100); assert.ok(pertoDe(m, v, npc('joao')));
});
test('mestres: a Ilha do Vitral destrava na ordem Damião → Neusa → Ícaro → Selene, e cada um espera num lugar que já se alcança', () => {
  const m = gerarMundo('ilha2'), npc = id => m.npcs.find(n => n.id === id), ordem = DESAFIADORES.filter(d => d.mapa === 'ilha2');
  assert.deepEqual(ordem.map(d => d.id), ['ravi', 'marina', 'otto', 'helena', 'guilherme_arca']);
  const vencidos = {}; let antes = 0;
  for (const d of ordem) {
    const v = alcance(m, vencidos); assert.ok(npc(d.id), d.id); assert.ok(!ehSolido(m, Math.floor(npc(d.id).x), Math.floor(npc(d.id).y)), d.id + ' em tile sólido'); assert.ok(pertoDe(m, v, npc(d.id)), d.id + ' fora de alcance na hora dele');
    assert.ok(d.libera.length >= 1 || d.campeao, d.id); for (const r of d.libera) { assert.equal(REGIOES[idx(r)].mapa, 'ilha2', r); assert.equal(tem(m, v, r), 0, r + ' devia estar trancada antes de vencer ' + d.id); }
    vencidos[d.id] = 1; const depois = alcance(m, vencidos); for (const r of d.libera) assert.ok(tem(m, depois, r) > 100, r + ' abre depois de vencer ' + d.id);
    const total = depois.reduce((a, x) => a + x, 0); assert.ok(d.libera.length ? total > antes : total === antes, d.id); antes = total;
  }
  for (const [R] of daIlha('ilha2')) assert.ok(tem(m, alcance(m, vencidos), R.id) > 100, R.nome + ' fica fora de alcance mesmo com os quatro vencidos');
});
test('mestres: times válidos, do tipo e do nível anunciados, com criaturas que o jogador já pode ter visto, e revanche diferente', () => {
  assert.deepEqual(DESAFIADORES.map(d => d.id), ['taiany', 'guilherme', 'vitoria', 'joao', 'ravi', 'marina', 'otto', 'helena', 'guilherme_arca']);
  let ultimo = 0, ilhaAntes = 1;
  for (const d of DESAFIADORES) {
    const ilha = d.mapa === 'ilha2' ? 2 : 1, teto = NIVEL_MAX; if (ilha !== ilhaAntes) { ultimo = 0; ilhaAntes = ilha; }   // o Vitral recomeça do nível 1
    for (const t of [d.time, d.revanche]) for (const [sp, lv, est] of t) { assert.ok(ESPECIES[sp], sp); assert.ok(lv >= 1 && lv <= teto && est >= 0 && est <= 2, `${d.id}: ${sp} nv ${lv}`); assert.ok(ilhaDe(sp) <= ilha, `${d.id}: ${sp} é de uma ilha que o jogador ainda não viu`); assert.notEqual(ESPECIES[sp].raridade, 'lendario', sp); }
    assert.equal(Math.max(...d.time.map(t => t[1])), d.nivel, d.id); assert.ok(d.nivel > ultimo || d.id === 'joao' || d.nivel >= ultimo, d.id); ultimo = d.nivel;
    for (const [sp] of d.time) assert.ok(tiposDe(sp).some(t => d.tipos.includes(t)) || d.campeao, `${d.id}: ${sp} não é de nenhum dos tipos anunciados (${d.tipos})`);
    assert.ok(d.time.filter(([sp]) => tiposDe(sp).includes(d.el)).length >= 2, d.id + ': pelo menos dois do tipo principal'); for (const t of d.tipos) assert.ok(d.time.some(([sp]) => tiposDe(sp).includes(t)), `${d.id}: anuncia ${t} e não leva nenhum`);
    assert.notDeepEqual(d.time.map(t => t[0]), d.revanche.map(t => t[0]));
    assert.ok(d.time.length <= 6 && d.revanche.length <= 6);
    // 1.16: ninguém leva uma criatura numa forma que ele ainda não poderia ter (a segunda a partir do 12, a terceira a partir do 24), nem atrasado demais (no 25 já é a segunda, no 30 a terceira)
    for (const [sp, lv, est] of [...d.time, ...d.revanche]) { const min = [0, 12, 24]; assert.ok(lv >= min[est], `${d.id}: ${sp} na forma ${est + 1} no nível ${lv}`); assert.ok(est >= (lv >= 30 ? 2 : lv >= 24 ? 1 : 0), `${d.id}: ${sp} ainda na forma ${est + 1} no nível ${lv}`); }
    assert.equal(d.time.length, [3, 4, 5, 6, 6][DESAFIADORES.filter(x => (x.mapa === 'ilha2' ? 2 : 1) === ilha).indexOf(d)], d.id + ': os times crescem de 3 a 6 em cada ilha');
  }
  assert.equal(DESAFIADORES[3].nivel, 30); assert.equal(DESAFIADORES[7].nivel, NIVEL_MAX);
});
