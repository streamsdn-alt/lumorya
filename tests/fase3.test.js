// Fase 3 da grande atualização: base para vários mapas, casas com salas, balcões e portas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarMundo, gerarSala, ehSolido, CHAO } from '../engine/mundo.js';
import { Sessao } from '../engine/sessao.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { criarRng } from '../engine/rng.js';
import { criar } from '../engine/criatura.js';
import { MAPAS, MAPA_INICIAL, REGIOES } from '../content/regioes.js';
import { SALAS, SALA, MOVEIS } from '../content/interiores.js';
import { ESTRUTURAS, INICIO } from '../content/vila.js';
import { MIGRA, VERSAO } from '../client/gravacao.js';

const alcance = (m, sx, sy) => { const v = new Uint8Array(m.w * m.h), fila = [[sx, sy]]; v[sy * m.w + sx] = 1; for (let i = 0; i < fila.length; i++) { const [x, y] = fila[i]; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const nx = x + a, ny = y + b; if (!ehSolido(m, nx, ny) && !v[ny * m.w + nx]) { v[ny * m.w + nx] = 1; fila.push([nx, ny]); } } } return (x, y) => v[y * m.w + x] === 1; };
const nova = (semente = 1, j = novoJogador()) => new Sessao(j, criarRng(semente), { agora: () => 1.8e12 });

test('gravação local: a versão 2 (antes das casas) migra mantendo a posição na ilha', () => {
  assert.ok(VERSAO >= 3);
  const j = novoJogador(); delete j.mapa; delete j.sala; j.caixotas = 55; j.time.push(criar('lelumo', 4));
  let d = { v: 2, quando: 1, jogador: JSON.parse(JSON.stringify(j)), eu: { x: 1400, y: 1380, visual: { roupa: '#123456' } }, tempoJogo: 99 };
  while (d.v < VERSAO) d = MIGRA[d.v](d);
  assert.equal(d.v, VERSAO); assert.equal(d.jogador.mapa, 'ilha1'); assert.equal(d.jogador.sala, null); assert.equal(d.jogador.caixotas, 55); assert.equal(d.jogador.time[0].sp, 'lelumo');
  assert.deepEqual(d.eu, { x: 1400, y: 1380, visual: { roupa: '#123456' } }); assert.equal(d.tempoJogo, 99);
  let v1 = { v: 1, jogador: { time: [], armazem: [], caixotas: 3, itens: {}, pagas: [], bestiario: {}, vistos: {} }, eu: { x: 1, y: 2 } }; while (v1.v < VERSAO) v1 = MIGRA[v1.v](v1);
  assert.equal(v1.v, VERSAO); assert.equal(v1.jogador.caixotas, 3); assert.equal(v1.jogador.mapa, 'ilha1');
});
