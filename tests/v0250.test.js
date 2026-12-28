// 0.25.0: as peças grandes do Altar e da Fenda, a guardiã e o vigia
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { gerarMundo, ehSolido, regiaoEm } from '../engine/mundo.js'; import { MORADORES, falaDe, ondeEsta } from '../content/moradores.js'; import { CENARIO } from '../client/mundo/cenario-dados.js'; import { novoJogador } from '../engine/jogador.js'; import { RAID } from '../content/astros.js';
const M = { altar: gerarMundo('altar'), fenda: gerarMundo('fenda') };
// quem anda do início do mapa chega até perto do ponto?
const alcance = m => { const v = new Uint8Array(m.w * m.h), f = [[Math.floor(m.inicio.x), Math.floor(m.inicio.y)]]; v[f[0][1] * m.w + f[0][0]] = 1; for (let i = 0; i < f.length; i++) for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const x = f[i][0] + a, y = f[i][1] + b; if (!ehSolido(m, x, y) && !v[y * m.w + x]) { v[y * m.w + x] = 1; f.push([x, y]); } } return (x, y) => !!v[Math.floor(y) * m.w + Math.floor(x)]; };
test('cada peça grande está uma vez só no seu mapa, e as pequenas de antes saíram', () => {
  for (const [mapa, tipo] of [['altar', 'altar_celeste'], ['fenda', 'trono_partido'], ['fenda', 'esqueleto']]) { assert.equal(M[mapa].estruturas.filter(e => e.tipo === tipo).length, 1, tipo); assert.ok(CENARIO[tipo], tipo); }
  assert.ok(!M.altar.estruturas.some(e => e.tipo === 'altar')); assert.ok(!M.fenda.estruturas.some(e => ['trono', 'costelas'].includes(e.tipo)));
});
test('nada tampa a frente das peças, e dá para chegar a pé até elas e ao ponto do celestial', () => {
  for (const [mapa, tipo] of [['altar', 'altar_celeste'], ['fenda', 'trono_partido'], ['fenda', 'esqueleto']]) { const m = M[mapa], e = m.estruturas.find(q => q.tipo === tipo), vai = alcance(m); for (let x = e.x; x < e.x + e.w; x++) { assert.ok(!m.obj[(e.y + e.h) * m.w + x], tipo); assert.ok(vai(x, e.y + e.h), tipo + ' ' + x); } }
  assert.ok(alcance(M.altar)(...RAID.lugar));
});
test('a guardiã e o vigia: no posto a qualquer hora, em chão livre, com os oito desenhos, os dois rostos e fala para todos', () => {
  for (const [id, mapa] of [['benedita', 'altar'], ['amaro', 'fenda']]) {
    const q = MORADORES.find(p => p.id === id), m = M[mapa]; assert.equal(q.mapa, mapa);
    for (const h of [0, 5, 12, 18, 23.9]) { const r = ondeEsta(q, h); assert.ok(r); assert.ok(!ehSolido(m, Math.floor(r.em[0]), Math.floor(r.em[1] - 0.01))); assert.ok(alcance(m)(r.em[0], r.em[1] + 1)); }
    for (let k = 0; k < 8; k++) assert.deepEqual(CENARIO[q.visual.figura + k].slice(0, 2), [84, 84]); for (const k of [0, 1]) assert.deepEqual(CENARIO[`${q.visual.figura}_rosto${k}`].slice(0, 2), [64, 64]);
    const novo = novoJogador(), forte = { ...novoJogador(), time: [{ sp: 'quibo' }], vencidos: { heitor: 1 } }; for (const j of [novo, { ...novo, time: [{ sp: 'quibo' }] }, forte]) for (const h of [3, 12]) for (let v = 0; v < 4; v++) assert.ok(falaDe(q, j, h, v).txt.length < 110);
  }
});
