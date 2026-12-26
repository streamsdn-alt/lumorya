// Habilidades de exploração (1.13): onde ficam os pontos do mapa e quem do time consegue usá-los. Regras puras.
// Os pontos saem do mapa já gerado e NÃO mexem nele: nenhum tile, baú, porta ou morador muda de lugar. São marcas no chão, sem colisão.
import { lugares } from './vivo.js';
import { hash2, CHAO } from './mundo.js';
import { REGIOES, REGIAO } from '../content/regioes.js';
import { INICIO } from '../content/vila.js';
import { ESPECIES } from '../content/especies.js';
import { GOLPES_DE_RAIO } from '../content/habilidades.js';
import { familiaDe } from '../content/regras.js';
import { HAB_EXPLORACAO, PONTOS_DE_EXPLORACAO } from '../content/exploracao.js';

const V4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], CACHE = new WeakMap();
// distância a pé (em tiles) de um tile a todos os outros
function distancias(m, sx, sy) {
  const d = new Int32Array(m.w * m.h).fill(-1), fila = [[sx, sy]]; d[sy * m.w + sx] = 0;
  for (let i = 0; i < fila.length; i++) { const [x, y] = fila[i]; for (const [a, b] of V4) { const nx = x + a, ny = y + b; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h) continue; const k = ny * m.w + nx; if (d[k] >= 0 || m.solido[k]) continue; d[k] = d[y * m.w + x] + 1; fila.push([nx, ny]); } }
  return d;
}
// Travessia: duas margens da MESMA região, alcançáveis a pé, com 2 a 5 tiles de água em linha reta entre elas e uma boa volta por terra.
// Assim a Correnteza é um atalho, nunca um jeito de entrar em região fechada.
function travessia(m, P, k, usados, doInicio) {
  const { w, h } = m, r = REGIOES.findIndex(q => q.id === P.regiao), AG = CHAO.indexOf('agua'), cands = [];
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) {
    const i = y * w + x; if (doInicio[i] < 0 || m.reg[i] !== r || m.trilha[i]) continue;
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      let n = 1; while (n <= 6 && m.chao[(y + dy * n) * w + x + dx * n] === AG) n++;
      const bx = x + dx * n, by = y + dy * n, bi = by * w + bx; if (n - 1 < 2 || n - 1 > 5 || bx >= w - 3 || by >= h - 3) continue;
      if (doInicio[bi] < 0 || m.reg[bi] !== r || m.trilha[bi]) continue;
      cands.push([x, y, bx, by, hash2(x, y, 9300 + k)]);
    }
  }
  cands.sort((a, b) => b[4] - a[4]);
  for (const [x, y, bx, by] of cands.slice(0, 40)) {
    if (usados.some(([ux, uy]) => Math.hypot(ux - x, uy - y) < 5 || Math.hypot(ux - bx, uy - by) < 5)) continue;
    if (distancias(m, x, y)[by * w + bx] < 30) continue;   // por terra tem de ser uma volta de verdade
    usados.push([x, y], [bx, by]); return { ...P, x: x + 0.5, y: y + 0.5, para: [bx + 0.5, by + 0.5] };
  }
  return null;
}
const clareira = (m, x, y) => { for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || m.solido[ny * m.w + nx] || m.trilha[ny * m.w + nx]) return false; } return true; };
// Todos os pontos de um mapa: [{ id, hab, tipo, regiao, x, y, premio?, achou?, para? }] (x, y em tiles, no meio do tile)
export function pontosDeExploracao(m) {
  let L = CACHE.get(m); if (L) return L; L = [];
  if (!m || m.sala || !m.pontos) { return []; }
  const livres = lugares(m), usados = [...m.pontos.map(p => [p.x, p.y]), ...(m.reservados || [])].map(p => p.map(Math.floor)), ini = m.inicio || INICIO, doInicio = distancias(m, Math.floor(ini.x), Math.floor(ini.y));
  PONTOS_DE_EXPLORACAO.forEach((P, k) => {
    if (P.pontas && REGIAO[P.regiao].mapa !== m.id) return; if (P.tipo === 'travessia') { const t = P.pontas ? { ...P, x: P.pontas[0][0], y: P.pontas[0][1], para: P.pontas[1] } : travessia(m, P, k, usados, doInicio); if (t) L.push(t); return; }
    let melhor = null, nota = -1;   // prefere uma clareira (nada sólido em volta nem logo abaixo), para o ponto não ficar escondido atrás de uma árvore
    for (const [x, y] of livres[P.regiao] || []) { if (usados.some(([ux, uy]) => Math.hypot(ux - x, uy - y) < 7)) continue; const v = hash2(x, y, 9100 + k) + (clareira(m, x, y) ? 1 : 0); if (v > nota) { nota = v; melhor = [x, y]; } }
    if (!melhor) return; usados.push(melhor); L.push({ ...P, x: melhor[0] + 0.5, y: melhor[1] + 0.5 });
  });
  CACHE.set(m, L); return L;
}
// a criatura sabe usar esta habilidade? (precisa estar acordada)
export function sabeExplorar(c, hab) {
  const H = HAB_EXPLORACAO[hab]; if (!H || !c || c.hp <= 0 || !ESPECIES[c.sp]) return false;
  const el = ESPECIES[c.sp].el; if (H.raio) return el === 'raio' || (familiaDe(el) === H.el && (c.aprendidas || []).some(h => GOLPES_DE_RAIO.includes(h)));   // Faísca: quem é de Raio, ou quem sabe um golpe de raio
  return familiaDe(el) === H.el;
}
// quem do time faz: o líder, se souber; senão o primeiro que souber
export const quemExplora = (time, hab) => (time || []).find(c => sabeExplorar(c, hab)) || null;
// as habilidades que uma criatura tem (para a ficha)
export const habilidadesDe = c => Object.keys(HAB_EXPLORACAO).filter(h => sabeExplorar({ ...c, hp: 1 }, h));
