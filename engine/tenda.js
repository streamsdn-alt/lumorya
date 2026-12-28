// Onde cabe uma loja de rua. A mesma conta vale na tela (para avisar antes) e no servidor (que decide).
import { TENDA, VAGAS } from '../content/tenda.js';
import { ehSolido, regiaoEm } from './mundo.js';
import { MAPAS } from '../content/regioes.js';
import { CIDADES } from '../content/cidade.js';
export const lugarDaTenda = (x, y) => { const tx = Math.floor(x / 16), ty = Math.floor((y - 2) / 16); return { tx, ty, x: tx * 16 + 8, y: ty * 16 + 10 }; };
// a vaga em que a pessoa está (ou null), e a mais perto que está livre. outras: lojas abertas, [{ x, y }] em pontos do mapa
const meioDa = ([tx, ty]) => ({ tx, ty, x: tx * 16 + 8, y: ty * 16 + 10 }), livre = (v, outras) => !outras.some(o => Math.hypot(o.x - v.x, o.y - v.y) < 24);
export const vagasDe = (id, outras = []) => (VAGAS[id] || []).map(meioDa).map(v => ({ ...v, livre: livre(v, outras) }));
export const vagaEm = (id, x, y, outras) => vagasDe(id, outras).find(v => Math.hypot(v.x - x, v.y - y) < TENDA.chega) || null;
export const vagaPerto = (id, x, y, outras) => vagasDe(id, outras).filter(v => v.livre).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] || null;
// A regra que escolheu as vagas (os testes conferem uma por uma). outras: [{ x, y }] em pontos do mapa. Devolve null se cabe, ou o motivo.
export function naoCabeTenda(m, x, y, outras = []) {
  if (!m || m.sala || !MAPAS[m.id]) return 'A loja abre na rua da cidade.';
  const { tx, ty } = lugarDaTenda(x, y), F = TENDA.folga, cx = tx + 0.5, cy = ty + 0.6, d = (a, b) => Math.hypot(a - cx, b - cy);
  for (let j = 0; j < 2; j++) for (let i = -1; i < 2; i++) { const r = regiaoEm(m, tx + i, ty + j); if (!r || r.id !== MAPAS[m.id].cidade) return 'A loja abre dentro da cidade.'; if (ehSolido(m, tx + i, ty + j)) return 'Aqui não cabe a barraca. Procure um lugar mais aberto.'; }
  if (m.portas.some(p => d(p.x, p.y) < F.porta)) return 'Muito perto de uma porta. Dê uns passos para o lado.';
  if (m.npcs.some(n => d(n.x, n.y) < F.gente)) return 'Muito perto de um morador. Dê uns passos para o lado.';
  const W = (CIDADES[m.id] || {}).muralha; if (W) { const [a, b] = W.c, [p, q] = W.r; if ([[a, b - q], [a, b + q], [a - p, b], [a + p, b]].some(([u, v]) => d(u, v) < F.portao)) return 'No portão, não: por aqui passa todo mundo.'; }
  if (outras.some(o => Math.hypot(o.x - tx * 16 - 8, o.y - ty * 16 - 10) < F.outra * 16)) return 'Já tem uma loja aqui do lado. Dê uns passos.';
  return null;
}
