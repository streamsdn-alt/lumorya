// Moradores na rua da Cidade: seguem a rotina de content/moradores.js. Só enfeite e conversa: nada aqui muda o progresso,
// e eles não aparecem para os outros jogadores (cada navegador anima os seus).
import { MORADORES, ondeEsta } from '../../content/moradores.js';
import { ehSolido } from '../../engine/mundo.js';
import { VOLTAS } from '../../content/voltas.js';
import { deGorro } from './natal.js';
import { desenharFigura, luzDaFigura } from '../sprites/figuras.js';
import { folhaPessoa, desenharPessoa, quadroAndando, quadroParado } from '../sprites/pessoas.js';

const T = 16, meio = (x, y) => [x * T + 8, y * T + 11];
class Morador {
  constructor(def, i) { Object.assign(this, { def, id: def.id, nome: def.nome, papel: def.papel || 'morador', visual: def.visual, px: 0, py: 0, dir: 0, dist: 0, rota: [], espera: 0, fora: true, ponto: null, fase: i * 1.3, vez: 0, anda: false }); }
  get x() { return this.px / T; }   // em tiles, como os outros moradores do mapa
  get y() { return this.py / T; }
}
export const criarMoradores = (mapa = 'ilha1') => [...MORADORES, ...VOLTAS.map(v => v.gente)].filter(d => (d.mapa || 'ilha1') === mapa).map((d, i) => new Morador(d, i));   // cada ilha tem a sua gente (1.16)

// caminho pelos tiles livres (busca em largura numa janela em volta de quem anda)
function rotaAte(m, [sx, sy], [ax, ay], R = 26) {
  if (ehSolido(m, ax, ay)) return null;
  const lado = R * 2 + 1, ant = new Int32Array(lado * lado).fill(-1), k = (x, y) => (y - sy + R) * lado + x - sx + R, fila = [[sx, sy]]; ant[k(sx, sy)] = -2;
  for (let i = 0; i < fila.length; i++) {
    const [x, y] = fila[i];
    if (x === ax && y === ay) { const out = []; for (let c = k(x, y); ant[c] !== -2; c = ant[c]) out.unshift(meio(c % lado + sx - R, Math.floor(c / lado) + sy - R)); return out; }
    for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const nx = x + a, ny = y + b; if (Math.abs(nx - sx) > R || Math.abs(ny - sy) > R || ant[k(nx, ny)] !== -1 || ehSolido(m, nx, ny)) continue; ant[k(nx, ny)] = k(x, y); fila.push([nx, ny]); }
  }
  return null;
}
const tile = q => [Math.floor(q.px / T), Math.floor((q.py - 2) / T)];
const virar = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);

// m = mapa da ilha; hora = 0 a 24; eu = lumeiro (em pixels); falando = com quem o jogador conversa agora
export function atualizarMoradores(lista, m, dt, hora, eu, falando, posto = null, voltou = () => true) {   // voltou(luz): 0.32.0, quem só mora na região depois da Fagulha
  for (const q of lista) {
    const r = q.def.volta && !voltou(q.def.volta) ? null : posto && posto[q.id] || ondeEsta(q.def, hora); q.anda = false;   // posto (1.21): quem precisa estar num lugar agora, a qualquer hora
    if (!r) { q.fora = true; q.ponto = null; continue; }
    if (q.fora) { q.fora = false; q.ponto = r; [q.px, q.py] = [r.em[0] * T, r.em[1] * T]; q.rota = []; q.espera = 1 + Math.random() * 3; }
    else if (q.ponto !== r) { q.ponto = r; q.rota = rotaAte(m, tile(q), r.em.map(Math.floor)) || []; if (!q.rota.length) [q.px, q.py] = [r.em[0] * T, r.em[1] * T]; }
    const dx = eu.x - q.px, dy = eu.y - q.py;
    q.perto = Math.hypot(dx, dy); q.conversa = falando === q; if (q.visual.figura) { q.lado = [dx, dy]; continue; }   // 0.25.0: a guardiã e o vigia não saem do posto
    if (falando === q || q.perto < 24) { q.dir = virar(dx, dy); continue; }   // para e olha para quem chega perto ou conversa
    if (!q.rota.length) {
      if (r.anda && (q.espera -= dt) <= 0) {
        q.espera = q.def.vel > 40 ? 0.3 + Math.random() * 1.4 : 2 + Math.random() * 5;
        const a = [Math.floor(r.em[0] + (Math.random() * 2 - 1) * r.anda), Math.floor(r.em[1] + (Math.random() * 2 - 1) * r.anda)];
        q.rota = rotaAte(m, tile(q), a, r.anda * 2 + 3) || [];
      }
      continue;
    }
    const [tx, ty] = q.rota[0], ex = tx - q.px, ey = ty - q.py, e = Math.hypot(ex, ey), v = q.def.vel * dt;
    if (e <= v) { q.px = tx; q.py = ty; q.dist += e; q.rota.shift(); } else { q.px += ex / e * v; q.py += ey / e * v; q.dist += v; q.dir = virar(ex, ey); }
    q.anda = true;
  }
}
// Balão em cima de quem tem missão: "!" (tem um pedido) ou "?" (está esperando a entrega). Desenhado em pixels, sem fonte.
const SINAL = { '…': ['0000000', '0000000', '0000000', '1101011', '1101011', '0000000'], '!': ['11', '11', '11', '11', '00', '11'], '?': ['0110', '1001', '0001', '0010', '0000', '0010'] };
export function balao(c, x, y, sinal, tempo) {
  const g = SINAL[sinal]; if (!g) return; const w = g[0].length + 4, bx = Math.round(x - w / 2), by = Math.round(y - 54 - Math.abs(Math.sin(tempo * 3)) * 2);
  c.fillStyle = '#2a1c33'; c.fillRect(bx - 1, by, w + 2, 10); c.fillRect(bx, by - 1, w, 12); c.fillRect(bx + (w >> 1) - 1, by + 11, 2, 2);
  c.fillStyle = sinal === '?' ? '#bff2b0' : '#fff4dc'; c.fillRect(bx, by, w, 10);
  c.fillStyle = sinal === '?' ? '#1f7a3a' : '#d9641e'; g.forEach((l, j) => [...l].forEach((p, i) => { if (p === '1') c.fillRect(bx + 2 + i, by + 2 + j, 1, 1); }));
}
// sinal(q): '!' | '?' | null para cada morador (quem decide é a Sessao; aqui só se desenha)
export function entidadesDosMoradores(lista, tempo, sinal = null) {
  return lista.filter(q => !q.fora).map(q => ({ y: q.py, luz: q.visual.figura && luzDaFigura(q, tempo), desenha: (c, ox, oy) => {
    if (q.visual.figura) desenharFigura(c, q, q.px + ox, q.py + oy, tempo); else desenharPessoa(c, folhaPessoa(deGorro(q.visual)), q.px + ox, q.py + oy, q.dir, q.anda ? quadroAndando(q.dist) : quadroParado(tempo, q.fase));
    const s = sinal && sinal(q); if (s) balao(c, q.px + ox, q.py + oy, s, tempo + q.fase);
  } }));
}
