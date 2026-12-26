// Luz e sombra conforme a hora (1.20). De manhã o sol vem da esquerda e a sombra estica para a direita; ao meio-dia ela encurta; à tarde vai para a esquerda.
// h: hora do jogo de 0 a 1 (0,5 = meio-dia). Só desenho.
import { escuridao } from '../../engine/jogador.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
// dx: para onde e quanto a sombra estica (−1 a 1) · forca: o quanto ela aparece
export function sol(h) { const t = lim((h - 0.27) / 0.46, 0, 1), noite = escuridao(h); return { dx: noite > 0.6 ? 0.25 : Math.round((1 - 2 * t) * 12) / 12, forca: noite > 0.6 ? 0.1 : 0.22 - noite * 0.1 }; }
// a cor do ar: dourado ao amanhecer, laranja ao entardecer, nada no meio do dia
export function corDoAr(h) { const m = lim(1 - Math.abs(h - 0.31) / 0.08, 0, 1), f = lim(1 - Math.abs(h - 0.71) / 0.07, 0, 1); return m > 0 ? `rgba(255,196,120,${(m * 0.14).toFixed(3)})` : f > 0 ? `rgba(255,124,66,${(f * 0.16).toFixed(3)})` : null; }
// a sombra de uma árvore ou pedra: uma elipse macia deitada para o lado do sol. Uma imagem por largura e direção.
const SOMBRAS = new Map();
export function sombraDe(larg, dx) {
  const k = larg + '|' + dx; let s = SOMBRAS.get(k); if (s) return s;
  const est = Math.round(Math.abs(dx) * larg * 0.55), w = larg + est + 4, h = Math.max(6, Math.round(larg * 0.42)), cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), c = cv.getContext('2d'); c.fillStyle = '#180e30';
  for (let y = 0; y < h; y++) { const q = Math.sqrt(Math.max(0, 1 - ((y + .5 - h / 2) / (h / 2)) ** 2)), l = Math.round(w * q); c.fillRect(Math.round((w - l) / 2), y, l, 1); }
  SOMBRAS.set(k, s = { cv, ox: dx >= 0 ? -Math.round(larg / 2) : -Math.round(larg / 2) - est, h }); return s;
}
// clarões redondos (lampiões, janelas, portais): uma imagem por cor e raio, somada por cima do escuro
const CLAROES = new Map();
export function clarao(cor, r) { const k = cor + r; let s = CLAROES.get(k); if (!s) { s = Object.assign(document.createElement('canvas'), { width: r * 2, height: r * 2 }); const c = s.getContext('2d'); const g = c.createRadialGradient(r, r, 0, r, r, r); for (const [p, a] of [[0, 0.42], [0.3, 0.24], [0.65, 0.08], [1, 0]]) g.addColorStop(p, `rgba(${cor},${a})`); c.setTransform(1, 0, 0, 0.8, 0, r * 0.2); c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2); CLAROES.set(k, s); } return s; }
export function acender(c, lista, cam, forca) { if (forca <= 0.05) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, forca); for (const [x, y, r, cor] of lista) { const X = Math.round(x - cam.x - r), Y = Math.round(y - cam.y - r); if (X < -r * 2 || Y < -r * 2 || X > c.canvas.width || Y > c.canvas.height) continue; c.drawImage(clarao(cor, r), X, Y); } c.restore(); }
