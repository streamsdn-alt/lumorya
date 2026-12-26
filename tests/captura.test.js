import test from 'node:test';
import assert from 'node:assert/strict';
import { criarRng } from '../engine/rng.js';
import { criar, atributos } from '../engine/criatura.js';
import { chanceCaptura, sorteiaShiny } from '../engine/captura.js';
import { sortearRecompensa, distribuirXp, pagar } from '../engine/recompensas.js';

test('captura: vida baixa, condição, nível e pilha aumentam a chance', () => {
  const m = criar('lumis', 5); m.b = { status: null };
  const cheia = chanceCaptura(m, 5, 'comum'); m.hp = Math.round(atributos(m).hp * 0.1);
  const fraca = chanceCaptura(m, 5, 'comum'); assert.ok(fraca > cheia + 0.4);
  m.b.status = { id: 'sono', turnos: 2 }; const dormindo = chanceCaptura(m, 5, 'comum'); assert.ok(dormindo > fraca);
  m.b.status = null; assert.ok(chanceCaptura(m, 12, 'comum') > fraca); assert.ok(chanceCaptura(m, 2, 'comum') < fraca);
  m.hp = atributos(m).hp;
  assert.ok(Math.abs(chanceCaptura(m, 5, 'arcana') / cheia - 1.5) < 1e-9); assert.ok(Math.abs(chanceCaptura(m, 5, 'soberana') / cheia - 2.5) < 1e-9);
  assert.ok(chanceCaptura(m, 5, 'soberana') <= 0.97);
});
test('shiny sai perto de 1 em 100', () => {
  const rng = criarRng(7); let n = 0; for (let i = 0; i < 200000; i++) if (sorteiaShiny(rng)) n++;
  assert.ok(n > 1800 && n < 2200, 'shiny: ' + n);
});
test('drops seguem a tabela', () => {
  const rng = criarRng(3), N = 100000, c = {}; for (let i = 0; i < N; i++) { const r = sortearRecompensa(rng, 5); for (const k in r.itens) c[k.split('_')[0] === 'pedra' ? 'pedra' : k] = (c[k.split('_')[0] === 'pedra' ? 'pedra' : k] || 0) + 1; }
  const perto = (v, p) => assert.ok(Math.abs(v / N - p) < p * 0.15 + 0.001, `${v / N} x ${p}`);
  perto(c.caixa_comum, 0.2); perto(c.caixa_arcana, 0.08); perto(c.pedra, 0.012); perto(c.caixa_soberana, 0.01); perto(c.pergaminho_supremo, 0.005); perto(c.pergaminho_elemental, 0.02);
  perto(c.pergaminho_ofensivo + c.pergaminho_defensivo + c.pergaminho_vital, 0.05);
});
test('XP: 100% para quem lutou, 25% para a reserva (1.16; era 40%), nada para desmaiado', () => {
  const a = criar('lumis', 5, { id: 'a' }), b = criar('lumis', 5, { id: 'b' }), c = criar('lumis', 5, { id: 'c' }); c.hp = 0;
  distribuirXp([a, b, c], new Set(['a']), 50); assert.equal(a.xp, 50); assert.equal(b.xp, 13); assert.equal(c.xp, 0);
});
test('recompensa não paga duas vezes a mesma batalha', () => {
  const j = { caixotas: 0, itens: {}, pagas: [] }, r = { caixotas: 30, itens: { caixa_comum: 1 } };
  assert.equal(pagar(j, 'b1', r), true); assert.equal(pagar(j, 'b1', r), false); assert.equal(j.caixotas, 30); assert.equal(j.itens.caixa_comum, 1);
});
