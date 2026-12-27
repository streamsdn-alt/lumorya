// 0.8.5: toda porteira da planta existe no jogo (duas faltavam, e a estrada bloqueava sem mostrar nada), e as pedras que tapam as falsas passagens só ficam onde o mapa já bloqueia.
// A conferência na arte de verdade é `node tools/vaos.mjs`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarMundo } from '../engine/mundo.js';
import { VAOS } from '../client/mundo/vaos-dados.js';
import { PORTEIRAS } from '../content/lugares.js';
import { PLANTA as P1 } from '../content/mapas/ilha1.js';
import { PLANTA as P2 } from '../content/mapas/ilha2.js';
import { Sessao } from '../engine/sessao.js';
import { novoJogador } from '../engine/jogador.js';
import { criarRng } from '../engine/rng.js';

for (const [id, P] of [['ilha1', P1], ['ilha2', P2]]) test('falsas passagens: ' + id, () => {
  assert.deepEqual(PORTEIRAS[id].map(q => q.n).sort(), P.passagens.filter(p => p.tipo === 'depois').map(p => p.n).sort());
  const m = gerarMundo(id), abre = new Set([...m.porteiras, ...m.tocas].flatMap(q => q.tiles.map(String))); for (const q of m.porteiras) assert.ok(q.tiles.length && Number.isFinite(q.x), q.id);
  for (const [x, y] of VAOS[id]) { assert.equal(m.solido[y * m.w + x], 1, `${x},${y}`); assert.ok(!abre.has(String([x, y])), 'tapa um caminho que se abre: ' + [x, y]); }
});
test('a porteira do Penhasco só abre pelo lado da floresta, e fica aberta', () => {
  const j = novoJogador(); j.vencidos.guilherme = 1; const s = new Sessao(j, criarRng(1)), q = s.m.porteiras.find(p => p.id === 'trilha_penhasco');
  s.entrarRegiao('campo'); s.andar(q.x * 16, q.y * 16 + 10); assert.equal(s.abrirAtalho(q.id).ok, false); assert.equal(s.entrarRegiao('bosque').ok, true); assert.equal(s.abrirAtalho(q.id).ok, true); assert.ok(j.atalhos.trilha_penhasco);
});
