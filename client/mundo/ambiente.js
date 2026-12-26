// O movimento solto do cenário (1.25): fumaça e fagulhas do vulcão, bolhas da lava, brilho dos cristais, folha que cai, borrifo da cachoeira.
// Tudo sai da hora e do lugar: não guarda nada entre um quadro e outro. x, y = o meio do pé do desenho; w, h = o tamanho em pixels do mundo.
import { hash2 } from '../../engine/mundo.js';
const p = (c, cor, x, y, w = 1, h = w) => { c.fillStyle = cor; c.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h); };
function sobe(c, x, y, larg, alto, n, dura, cores, t, s, tam = 1) { for (let k = 0; k < n; k++) { const f = (t / dura + k / n + hash2(k, s, 3)) % 1, a = hash2(k, Math.floor(t / dura + k / n) + s, 9) - 0.5; p(c, cores[Math.min(cores.length - 1, Math.floor(f * cores.length))], x + a * larg + Math.sin(f * 7 + k) * 1.5, y - f * alto, f < 0.6 ? tam : tam / 2); } }
function nuvem(c, x, y, t, n, raio, alto) { for (let k = 0; k < n; k++) { const f = (t * 0.16 + k / n) % 1, r = raio * (0.45 + f), a = 0.42 * Math.sin(Math.min(1, f * 3) * 1.57) * (1 - f), X = x + Math.sin(f * 4 + k * 2) * raio * 0.5 + f * raio * 1.6, Y = y - f * alto; c.fillStyle = `rgba(70,58,72,${a.toFixed(3)})`; for (const [i, j] of [[1, 0.62], [0.62, 1], [0.86, 0.86]]) c.fillRect(Math.round(X - r * i), Math.round(Y - r * j), Math.round(r * i * 2), Math.round(r * j * 2)); } }
const estrela = (c, x, y, f) => { const r = f < 0.5 ? 1.5 : 0.5; p(c, '#ffffff', x - r, y, r * 2 + 0.5, 0.5); p(c, '#ffffff', x, y - r, 0.5, r * 2 + 0.5); };
const FOGO = ['#fff0a0', '#ffc23c', '#ff7a24', '#a83a24'];
export const AMBIENTE = {
  fagulhas: (c, x, y, w, h, t, s) => sobe(c, x, y - h * 0.5, w * 0.6, 16, 2, 2.4, FOGO, t, s),
  cratera: (c, x, y, w, h, t, s) => { nuvem(c, x, y - h + 2, t + s, 3, 3, 18); sobe(c, x, y - h + 4, w * 0.3, 14, 3, 1.6, FOGO, t, s); },
  bolhas: (c, x, y, w, h, t, s) => { for (let k = 0; k < 2; k++) { const u = t * 0.7 + k * 0.5 + s * 0.13, f = u % 1, a = hash2(k, Math.floor(u), s) - 0.5, X = x + a * w * 0.5, Y = y - h * 0.52 + (hash2(k, Math.floor(u), s + 1) - 0.5) * h * 0.25; if (f < 0.55) { p(c, '#ffd35a', X - 1, Y - 1, 1 + f * 2, 1 + f * 1.5); p(c, '#fff3b8', X - 0.5, Y - 1, 0.5); } else if (f < 0.68) { p(c, '#ffb03c', X - 2.5, Y - 1.5, 1, 0.5); p(c, '#ffb03c', X + 1.5, Y - 1.5, 1, 0.5); } } },
  brilho: (c, x, y, w, h, t, s) => { const u = t * 0.55 + s * 0.371, f = u % 1; if (f < 0.22) estrela(c, x + (hash2(Math.floor(u), s, 5) - 0.5) * w * 0.55, y - h * (0.3 + 0.55 * hash2(Math.floor(u), s, 6)), Math.abs(f / 0.11 - 1)); },
  folhas: (c, x, y, w, h, t, s) => { if (s % 5) return; const u = t / 5 + (s % 97) / 97, f = u % 1; if (f < 0.62) { const q = f / 0.62; p(c, s % 2 ? '#a8d45c' : '#7fb84a', x + (hash2(Math.floor(u), s, 5) - 0.5) * w * 0.7 + Math.sin(q * 9) * 4, y - h * 0.55 * (1 - q), 1.5, 1); } },
  vagalume: (c, x, y, w, h, t, s) => { const a = 0.35 + 0.3 * Math.sin(t * 2.2 + s); c.fillStyle = `rgba(255,214,120,${a.toFixed(2)})`; c.fillRect(x - 2, y - h * 0.62, 4, 3); },
  vulcao: (c, x, y, w, h, t, s) => { const e = h / 158; nuvem(c, x + 2 * e, y - h + 14 * e, t, 5, 12 * e, 62 * e); sobe(c, x + 2 * e, y - h + 22 * e, w * 0.26, 34 * e, 7, 2, FOGO, t, s, 1); },
  lago_lava: (c, x, y, w, h, t, s) => { for (let k = 0; k < 4; k++) AMBIENTE.bolhas(c, x, y - h * 0.06, w, h, t + k * 0.37, s + k * 11); sobe(c, x, y - h * 0.45, w * 0.6, 26, 5, 2.6, FOGO, t, s, 1); },
  cachoeira: (c, x, y, w, h, t, s) => { for (let k = 0; k < 10; k++) { const f = (t * 1.1 + k / 10) % 1, a = hash2(k, Math.floor(t * 1.1 + k / 10), s) - 0.5; c.fillStyle = `rgba(238,250,255,${(0.75 * (1 - f)).toFixed(2)})`; c.fillRect(x + a * w * 0.34 + a * f * 14, y - h * 0.31 - Math.sin(f * 3.14) * 9, 1.5, 1); } },
  // a fonte: jorro no alto, dois véus de água e anéis na bacia
  fonte: (c, x, y, w, h, t, s) => {
    const e = h / 78, g = (cor, X, Y, a, b) => p(c, cor, x + X * e, y - h + Y * e, a, b);
    for (let k = 0; k < 14; k++) { const f = (t * 0.9 + k / 14) % 1, l = k % 2 ? 1 : -1, r = 5 + (k * 5 % 7); g(f < 0.3 ? '#ffffff' : '#bfe6fb', l * f * r, 1 - Math.sin(f * 3.14) * 10 + f * 20, 1.5 * Math.max(0.7, e), 2 * Math.max(0.6, e)); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI, f = (t * 1.6 + k * 0.37) % 1; g('rgba(214,240,255,.85)', Math.cos(a) * 14, 30 + Math.sin(a) * 4 + f * 11, 1, 2 * e); g('rgba(214,240,255,.75)', Math.cos(a) * 18, 47 + Math.sin(a) * 5 + f * 9, 1, 2 * e); }
    for (let k = 0; k < 3; k++) { const f = (t * 0.45 + k / 3) % 1, r = 19 + f * 9; c.fillStyle = `rgba(235,248,255,${(0.55 * (1 - f)).toFixed(2)})`; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI; c.fillRect(x + Math.cos(a) * r * e, y - h + (44 + Math.sin(a) * r * 0.52) * e, 1.5, 0.5); } }
  },
  neve_alta: (c, x, y, w, h, t, s) => { for (let k = 0; k < 6; k++) { const f = (t * 0.12 + k / 6) % 1; c.fillStyle = `rgba(255,255,255,${(0.7 * Math.sin(f * 3.14)).toFixed(2)})`; c.fillRect(x - w * 0.1 + f * w * 0.5, y - h * (0.95 - f * 0.12) + Math.sin(f * 9 + k) * 4 + k * 3, 2.5, 0.5); } },
  brilhos: (c, x, y, w, h, t, s) => { for (let k = 0; k < 3; k++) AMBIENTE.brilho(c, x, y, w, h, t + k * 0.6, s + k * 7); },
  folhagem: (c, x, y, w, h, t, s) => { for (let k = 0; k < 4; k++) AMBIENTE.folhas(c, x, y, w, h, t + k * 1.3, 5 * (s + k * 3)); },
  esporos: (c, x, y, w, h, t, s) => sobe(c, x, y - h * 0.35, w * 1.1, 40, 7, 6, ['#ffe9a8', '#ffd27a', '#ffb870'], t, s, 1),
};
