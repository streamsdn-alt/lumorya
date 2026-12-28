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
  const depois = P.passagens.filter(p => p.tipo === 'depois').map(p => p.n).sort(); assert.deepEqual(PORTEIRAS[id].map(q => q.n).sort(), id === 'ilha1' ? depois : []);   // 0.24.0: em Vitral as pontes ficam sempre abertas
  const m = gerarMundo(id), abre = new Set([...m.porteiras, ...m.tocas].flatMap(q => q.tiles.map(String))); for (const q of m.porteiras) assert.ok(q.tiles.length && Number.isFinite(q.x), q.id);
  for (const [x, y] of VAOS[id]) { assert.equal(m.solido[y * m.w + x], 1, `${x},${y}`); assert.ok(!abre.has(String([x, y])), 'tapa um caminho que se abre: ' + [x, y]); }
});
test('0.24.0: as quatro saídas de Vitral passam na largura da rua inteira, sem nada no caminho', () => {
  const m = gerarMundo('ilha2'), livre = (x, y) => !m.solido[y * m.w + x];
  for (let x = 77; x <= 151; x++) if (x < 98 || x > 126) for (let y = 193; y <= 199; y++) assert.ok(livre(x, y), `${x},${y}`);
  for (const [a, b] of [[166, 175], [213, 226]]) for (let y = a; y <= b; y++) for (let x = 109; x <= 114; x++) assert.ok(livre(x, y), `${x},${y}`);
});
test('a porteira do Penhasco só abre pelo lado da floresta, e fica aberta', () => {
  const j = novoJogador(); j.vencidos.guilherme = 1; const s = new Sessao(j, criarRng(1)), q = s.m.porteiras.find(p => p.id === 'trilha_penhasco');
  s.entrarRegiao('campo'); s.andar(q.x * 16, q.y * 16 + 10); assert.equal(s.abrirAtalho(q.id).ok, false); assert.equal(s.entrarRegiao('bosque').ok, true); assert.equal(s.abrirAtalho(q.id).ok, true); assert.ok(j.atalhos.trilha_penhasco);
});
