import test from 'node:test';
import assert from 'node:assert/strict';
import { criarRng } from '../engine/rng.js';
import { criar, atributos } from '../engine/criatura.js';
import { chanceCaptura, sorteiaShiny } from '../engine/captura.js';
import { sortearRecompensa, distribuirXp, pagar } from '../engine/recompensas.js';

test('XP: 100% para quem lutou, 25% para a reserva (1.16; era 40%), nada para desmaiado', () => {
  const a = criar('mulbi', 5, { id: 'a' }), b = criar('mulbi', 5, { id: 'b' }), c = criar('mulbi', 5, { id: 'c' }); c.hp = 0;
  distribuirXp([a, b, c], new Set(['a']), 50); assert.equal(a.xp, 50); assert.equal(b.xp, 13); assert.equal(c.xp, 0);
});
test('recompensa não paga duas vezes a mesma batalha', () => {
  const j = { caixotas: 0, itens: {}, pagas: [] }, r = { caixotas: 30, itens: { caixa_comum: 1 } };
  assert.equal(pagar(j, 'b1', r), true); assert.equal(pagar(j, 'b1', r), false); assert.equal(j.caixotas, 30); assert.equal(j.itens.caixa_comum, 1);
});
