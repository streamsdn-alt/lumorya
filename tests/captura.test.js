import test from 'node:test';
import assert from 'node:assert/strict';
import { criarRng } from '../engine/rng.js';
import { criar, atributos } from '../engine/criatura.js';
import { chanceCaptura, sorteiaShiny } from '../engine/captura.js';
import { chanceDaCaca } from '../engine/caca.js';
import { sortearRecompensa, distribuirXp, pagar } from '../engine/recompensas.js';

test('XP: 100% para quem lutou, 25% para a reserva (1.16; era 40%), nada para desmaiado', () => {
  const a = criar('mulbi', 5, { id: 'a' }), b = criar('mulbi', 5, { id: 'b' }), c = criar('mulbi', 5, { id: 'c' }); c.hp = 0;
  distribuirXp([a, b, c], new Set(['a']), 50); assert.equal(a.xp, 50); assert.equal(b.xp, 13); assert.equal(c.xp, 0);
});
test('recompensa não paga duas vezes a mesma batalha', () => {
  const j = { caixotas: 0, itens: {}, pagas: [] }, r = { caixotas: 30, itens: { caixa_comum: 1 } };
  assert.equal(pagar(j, 'b1', r), true); assert.equal(pagar(j, 'b1', r), false); assert.equal(j.caixotas, 30); assert.equal(j.itens.caixa_comum, 1);
});
test('vida no fim: um bônus até 5% e outro, maior, até 1% (ou com 1 ponto de vida); a caça de chefe não ganha', () => {
  const c = criar('gludo', 60, { est: 2 }), max = atributos(c).hp, em = hp => chanceCaptura({ ...c, hp }, 'comum', 0), base = em(Math.floor(max * 0.2)); assert.ok(max >= 200, max);
  const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
  perto(em(Math.floor(max * 0.05) + 1), base); perto(em(Math.floor(max * 0.05)), base * 1.25); perto(em(Math.floor(max * 0.01) + 1), base * 1.25); perto(em(Math.floor(max * 0.01)), base * 1.5); perto(em(1), base * 1.5);
  const f = criar('mulbi', 1), mf = atributos(f).hp; assert.ok(mf < 100); perto(chanceCaptura({ ...f, hp: 1 }, 'comum', 0), chanceCaptura({ ...f, hp: Math.floor(mf * 0.2) }, 'comum', 0) * 1.5);
  perto(chanceDaCaca({ sp: 'gludo', lv: 60, est: 2 }, 'comum', 0), base);
});
