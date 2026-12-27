// Onde ficam os portais e os obstáculos, e quem do time leva o lumeiro pela água e pelo ar (1.20). Regras puras.
// Os portais vêm da planta (m.portais); os obstáculos do caminho saem do mapa já gerado, sem mexer nele. As tocas (2.0) vêm da planta também.
import { hash2, OBJ, SOLIDO_OBJ, partidas } from './mundo.js';
import { pontosDeExploracao } from './exploracao.js';
import { REGIOES } from '../content/regioes.js';
import { ESPECIES } from '../content/especies.js';
import { MORADORES } from '../content/moradores.js';
import { NATAL } from '../content/natal.js';
import { MONTARIA, OBSTACULO } from '../content/caminhos.js';

const CACHE = new WeakMap(), V4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function calcular(m) {
  const { w, h } = m, id = (x, y) => y * w + x, anda = new Uint8Array(w * h), fila = partidas(m); for (const p of fila) anda[id(...p)] = 1;
  for (let i = 0; i < fila.length; i++) for (const [a, b] of V4) { const x = fila[i][0] + a, y = fila[i][1] + b; if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1 || anda[id(x, y)] || m.solido[id(x, y)]) continue; anda[id(x, y)] = 1; fila.push([x, y]); }
  const A = NATAL.arvore[m.id], usados = [...m.pontos.map(p => [p.x, p.y, 4]), ...m.reservados.map(p => [...p, 3.5]), ...pontosDeExploracao(m).flatMap(p => [[p.x, p.y, 4], ...(p.para ? [[...p.para, 4]] : [])]), ...m.npcs.map(n => [n.x, n.y, 4]), ...m.portas.map(p => [p.x, p.y, 3]), ...m.usos.map(u => [u.x, u.y, 3]), ...MORADORES.filter(p => (p.mapa || 'ilha1') === m.id).flatMap(p => p.rotina.map(r => [...r.em, r.anda + 2.2]))];
  const telhado = (x, y) => m.estruturas.some(e => x > e.x - 2 && x < e.x + e.w + 2 && y > e.y - 4 && y < e.y + e.h + 2);   // nada escondido atrás de uma casa
  const livre = (x, y) => !telhado(x, y) && !usados.some(([a, b, r]) => Math.hypot(a - x, b - y) < r) && !(A && x > A.x - 2 && x < A.x + A.w + 2 && y > A.y - 2 && y < A.y + A.h + 2);
  const portais = m.portais, obstaculos = [], regioes = REGIOES.filter(r => r.mapa === m.id);
  // os obstáculos: uma árvore ou pedra que hoje fecha a passagem entre dois lados livres, perto do caminho
  for (const r of regioes) {
    if (!r.niveis || r.niveis[0] === r.niveis[1]) continue; const k = REGIOES.indexOf(r);
    for (const tipo of Object.keys(OBSTACULO.tipos)) {
      const c = [];
      for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) {
        const i = id(x, y); if (m.reg[i] !== k || !m.solido[i] || !SOLIDO_OBJ.has(OBJ[m.obj[i]]) || OBJ[m.obj[i]] === 'barreira' || !anda[i + w] || !((anda[i - 1] && anda[i + 1]) || anda[i - w]) || !livre(x + 0.5, y + 0.5)) continue;
        let d = 9; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const nx = x + a, ny = y + b; if (nx >= 0 && ny >= 0 && nx < w && ny < h && m.trilha[id(nx, ny)] === 1) d = Math.min(d, Math.hypot(a, b)); }
        c.push([d < 9 ? hash2(x, y, tipo.length * 77) : 2 + hash2(x, y, 5), x, y]);
      }
      c.sort((a, b) => a[0] - b[0]); let n = 0;
      for (const [, x, y] of c) { if (n >= OBSTACULO.porTipo) break; if (!livre(x + 0.5, y + 0.5)) continue; n++; obstaculos.push({ id: `${tipo}_${r.id}_${n}`, obstaculo: true, tipo, hab: OBSTACULO.tipos[tipo], regiao: r.id, tx: x, ty: y, tiles: [[x, y]], x: x + 0.5, y: y + 0.95 }); usados.push([x + 0.5, y + 0.5, 6]); }
    }
  }
  for (const t of m.tocas) { const L = t.tiles, X = L.reduce((a, q) => a + q[0], 0) / L.length, Y = Math.max(...L.map(q => q[1])); obstaculos.push({ id: t.id, obstaculo: true, toca: true, tipo: t.tipo, hab: OBSTACULO.tipos[t.tipo], regiao: t.regiao, tx: Math.round(X), ty: Y, tiles: L, x: X + 0.5, y: Y + 0.95 }); }
  return { portais, obstaculos };
}
function de(m) { if (!m || m.sala || !m.pontos) return { portais: [], obstaculos: [] }; let r = CACHE.get(m); if (!r) CACHE.set(m, r = calcular(m)); return r; }
export const portaisDe = m => de(m).portais;
export const obstaculosDe = m => de(m).obstaculos;
// a criatura leva o lumeiro deste jeito? (precisa estar acordado)
export const sabeLevar = (c, modo) => { const M = MONTARIA[modo], E = c && ESPECIES[c.sp]; return !!(M && E && E.montaria === M.jeito && (c.est >= 1 || E.formas.length === 1)); };   // a partir da segunda fase
export const leva = (c, modo) => sabeLevar(c, modo) && c.hp > 0;
export const quemLeva = (time, modo) => (time || []).find(c => leva(c, modo)) || null;
