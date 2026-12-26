import test from 'node:test';
import assert from 'node:assert/strict';
import { criarRng } from '../engine/rng.js';
import { criar, ganharXp, atributos, podeUsarPedra, evoluir, forma, tipos, nivelDeEvoluir, nivelDaPedra } from '../engine/criatura.js';
import { ESPECIES } from '../content/especies.js';
import { criarBatalha, resolverTurno, multElemento, ativo, acaoIA, substituir } from '../engine/combate.js';
import { XP, ELEMENTOS, NIVEL_MAX, EVOLUCAO } from '../content/regras.js';

const subirAte = (m, lv) => { const ev = []; while (m.lv < lv) ev.push(...ganharXp(m, XP.paraSubir(m.lv))); return ev; };

test('tipos (1.16): cada um dos 10 vence dois (150%), perde de quem o vence (75%) e o resto é neutro; contra híbrido vale a média', () => {
  assert.equal(Object.keys(ELEMENTOS).length, 10);
  for (const [k, e] of Object.entries(ELEMENTOS)) { assert.equal(e.vence.length, 2, k); for (const v of e.vence) { assert.ok(ELEMENTOS[v], v); assert.equal(multElemento(k, v), 1.5, k + ' > ' + v); assert.equal(multElemento(v, k), 0.75, v + ' < ' + k); assert.ok(!ELEMENTOS[v].vence.includes(k), 'ninguém vence quem o vence'); } }
  for (const k of Object.keys(ELEMENTOS)) assert.equal(Object.values(ELEMENTOS).filter(e => e.vence.includes(k)).length, 2, k + ': cada tipo perde de exatamente dois');
  assert.equal(multElemento('fogo', 'planta'), 1.5); assert.equal(multElemento('agua', 'fogo'), 1.5); assert.equal(multElemento('planta', 'fogo'), 0.75); assert.equal(multElemento('fogo', 'raio'), 1); assert.equal(multElemento(null, 'vento'), 1);
  // híbridos: o golpe que venceria um dos tipos pega só um pouco mais forte; vencer um e perder do outro quase empata
  assert.equal(multElemento('fogo', ['planta']), 1.5); assert.equal(multElemento('fogo', ['planta', 'vento']), 1.25); assert.equal(multElemento('fogo', ['planta', 'agua']), 1.125); assert.equal(multElemento('fogo', ['planta', 'gelo']), 1.5); assert.equal(multElemento('raio', ['fogo', 'pedra']), 1);
  assert.deepEqual(tipos(criar('abelim', 5)), ['vento', 'planta']); assert.deepEqual(tipos(criar('lumis', 5)), ['fogo']);
  const hibridos = Object.values(ESPECIES).filter(e => e.el2); assert.ok(hibridos.length >= 20); for (const e of hibridos) { assert.ok(ELEMENTOS[e.el2], e.el2); assert.notEqual(e.el, e.el2); }
});
test('evolução por sorte (1.16): cada criatura tem o nível dele; a primeira vem entre o 13 e o 24 e a segunda entre o 25 e o 30', () => {
  assert.deepEqual(EVOLUCAO.faixas, [[13, 24], [25, 30]]); assert.deepEqual(EVOLUCAO.pedra, [12, 24]); assert.equal(NIVEL_MAX, 30);
  const vistos = [new Set(), new Set()];
  for (let k = 0; k < 400; k++) {
    const m = criar(k % 2 ? 'lumis' : 'soquim', 1, { id: 'teste' + k }), n1 = nivelDeEvoluir(m); assert.ok(n1 >= 13 && n1 <= 24, 'primeira: ' + n1); vistos[0].add(n1);
    assert.equal(nivelDeEvoluir(m), n1, 'o nível de sorte de uma criatura não muda');
    subirAte(m, n1 - 1); assert.equal(m.est, 0); subirAte(m, n1); assert.equal(m.est, 1);
    const n2 = nivelDeEvoluir(m); assert.ok(n2 >= 25 && n2 <= 30, 'segunda: ' + n2); vistos[1].add(n2);
    subirAte(m, n2 - 1); assert.equal(m.est, 1); subirAte(m, n2); assert.equal(m.est, 2); assert.equal(nivelDeEvoluir(m), Infinity);
  }
  assert.equal(vistos[0].size, 12, 'todos os níveis do 13 ao 24 saem no sorteio'); assert.equal(vistos[1].size, 6, 'todos os níveis do 25 ao 30 saem no sorteio');
  // no fim de cada faixa a evolução é garantida, no Farol e no Vitral
  for (const sp of ['lumis', 'soquim']) for (let k = 0; k < 40; k++) { const m = criar(sp, 1, { id: sp + k }); subirAte(m, 24); assert.equal(m.est, 1, sp); subirAte(m, 30); assert.equal(m.est, 2, sp); }
  const m = criar('lumis', 1); subirAte(m, 30); assert.equal(forma(m).nome, 'Quibarun'); assert.deepEqual(m.aprendidas, ['brasa', 'labareda', 'escudo_de_brasas', 'erupcao']);
  // quem já tinha evoluído pela regra antiga continua evoluído: nada volta atrás
  const velho = criar('brotto', 12, { est: 1 }); ganharXp(velho, 1); assert.equal(velho.est, 1); const velho2 = criar('brotto', 22, { est: 2 }); ganharXp(velho2, 5000); assert.equal(velho2.est, 2);
});
test('capturado na primeira forma evolui ao chegar ao nível de sorte dele; quem já passou desse nível evolui na primeira experiência', () => {
  const m = criar('lumis', 7, { id: 'cap7' }), n = nivelDeEvoluir(m); subirAte(m, n - 1); assert.equal(m.est, 0); subirAte(m, n); assert.equal(m.est, 1);
  const atrasado = criar('lumis', 30, { id: 'velho30' }); assert.equal(atrasado.est, 0); ganharXp(atrasado, 1); assert.equal(atrasado.est, 1); ganharXp(atrasado, 1); assert.equal(atrasado.est, 2);
});
test('nível máximo 30: a experiência para de contar e quem chega lá já está na forma final', () => {
  assert.equal(NIVEL_MAX, 30);
  const m = criar('lumis', 26, { shiny: true }); subirAte(m, 30); assert.equal(m.est, 2); assert.equal(m.shiny, true);
  ganharXp(m, 99999); assert.equal(m.lv, 30); assert.equal(m.xp, 0); assert.equal(m.est, 2);
});
test('pedra: evolui na hora quem já entrou na faixa (níveis 12 e 24), só da mesma família, nas duas ilhas', () => {
  const m = criar('lumis', 11, { id: 'pedra1' }); assert.equal(podeUsarPedra(m, 'fogo'), false);
  m.lv = 12; assert.equal(podeUsarPedra(m, 'agua'), false); assert.equal(podeUsarPedra(m, 'fogo'), true); assert.equal(nivelDaPedra(m), 12);
  evoluir(m); assert.equal(m.est, 1); assert.equal(podeUsarPedra(m, 'fogo'), false); assert.equal(nivelDaPedra(m), 24);
  m.lv = 23; assert.equal(podeUsarPedra(m, 'fogo'), false); m.lv = 24; assert.equal(podeUsarPedra(m, 'fogo'), true); evoluir(m); assert.equal(m.est, 2); assert.equal(podeUsarPedra(m, 'fogo'), false);
  const a = criar('soquim', 11); assert.equal(podeUsarPedra(a, 'terra'), false); a.lv = 12; assert.equal(podeUsarPedra(a, 'terra'), true);
});
test('batalha: termina, respeita energia e não deixa vida negativa', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rng = criarRng(seed), a = [criar('lumis', 8), criar('lumis', 6)], b = [criar('lumis', 7)], s = criarBatalha('selvagem', a, b);
    let n = 0;
    while (!s.fim && n++ < 200) {
      for (const l of s.pendente.slice()) substituir(s, l, s.lados[l].time.findIndex(m => m.hp > 0));
      const ev = resolverTurno(s, [acaoIA(s, 0, rng, 1), acaoIA(s, 1, rng, 0)], rng);
      for (const l of [0, 1]) { const m = ativo(s, l); assert.ok(m.hp >= 0 && m.hp <= atributos(m).hp); assert.ok(m.b.en >= 0 && m.b.en <= 10); }
      assert.ok(ev.length > 0);
    }
    assert.ok(s.fim, 'batalha sem fim na semente ' + seed);
  }
});
test('mesma semente, mesma batalha (o servidor pode conferir)', () => {
  const roda = () => { const rng = criarRng(42), s = criarBatalha('selvagem', [criar('lumis', 9, { id: 'a' })], [criar('lumis', 9, { id: 'b' })]); const log = []; while (!s.fim) log.push(resolverTurno(s, [acaoIA(s, 0, rng, 1), acaoIA(s, 1, rng, 1)], rng)); return JSON.stringify(log); };
  assert.equal(roda(), roda());
});
