// Mostra um resumo da ilha gerada: alcance por região, pontos fora do alcance e tempos. Uso: node tools/confere-mapa.mjs
import { gerarMundo, CHAO, partidas } from '../engine/mundo.js';
import { obstaculosDe } from '../engine/caminhos.js';
import { pontosDeExploracao } from '../engine/exploracao.js';
import { lugares } from '../engine/vivo.js';
import { REGIOES } from '../content/regioes.js';
import { MORADORES } from '../content/moradores.js';
for (const id of ['ilha1', 'ilha2']) {
  const t0 = performance.now(), m = gerarMundo(id), t1 = performance.now(), { w, h } = m, v = new Uint8Array(w * h), f = partidas(m); for (const [x, y] of f) v[y * w + x] = 1;
  for (let i = 0; i < f.length; i++) for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const x = f[i][0] + a, y = f[i][1] + b, k = y * w + x; if (v[k] || m.solido[k]) continue; v[k] = 1; f.push([x, y]); }
  const L = lugares(m), falta = L2 => L2.filter(p => { const x = Math.floor(p.x), y = Math.floor(p.y); return ![[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => v[(y + b) * w + x + a]); }).map(p => p.id || p.nome);
  console.log(`== ${id}: ${(t1 - t0).toFixed(0)} ms, ${f.length} tiles a pé, ${m.estruturas.length} estruturas`);
  REGIOES.filter(r => r.mapa === id).forEach(r => { const k = REGIOES.indexOf(r); let a = 0, n = 0; for (let i = 0; i < w * h; i++) if (m.reg[i] === k) { n++; a += v[i]; } console.log(' ', r.id.padEnd(11), 'tiles', n, 'a pé', a, 'soltos', (L[r.id] || []).length, 'portal', m.pontos.filter(p => p.tipo === 'prisma').map(p => ({ ...p, id: p.regiao || (p.def || {}).regiao })).filter(p => p.id === r.id).map(p => [p.x, p.y]).join()); });
  console.log('  baús', m.pontos.filter(p => p.tipo === 'bau').length, 'fora do alcance a pé:', falta(m.pontos).join(' '), '| npcs', falta(m.npcs).join(' '), '| portais', falta(m.clareiras).join(' '), '| ninhos', m.ninhos.length, falta(m.ninhos).join(' '), '| achados', m.achados.length, falta(m.achados).join(' '), '| portas', falta(m.portas).join(' '), '| usos', falta(m.usos).join(' '));
  console.log('  desafiantes', m.npcs.filter(p => p.papel === 'desafio').map(p => `${p.id} ${p.x},${p.y} ${REGIOES[m.reg[Math.floor(p.y) * w + Math.floor(p.x)]]?.id}`).join(' · ')); console.log('  túneis', JSON.stringify(m.tuneis.map(t => t.pontas)), 'porteiras', m.porteiras.map(p => [p.id, p.x, p.y, p.larg]).join(' '), 'tocas', m.tocas.map(t => t.regiao + t.tiles.length).join(' '));
  const O = obstaculosDe(m); console.log('  obstáculos', O.length, O.map(o => o.id).join(' ')); console.log('  exploração', pontosDeExploracao(m).map(p => p.id).join(' '));
  const ruins = MORADORES.filter(p => (p.mapa || 'ilha1') === id).flatMap(p => p.rotina.filter(r => m.solido[Math.floor(r.em[1] - 0.01) * w + Math.floor(r.em[0])]).map(r => p.id + ' ' + r.em)); console.log('  moradores em cima de algo:', ruins.join(' · ') || 'nenhum');
}
