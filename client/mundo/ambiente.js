// O movimento solto do cenário (1.25): fumaça e fagulhas do vulcão, bolhas da lava, brilho dos cristais, folha que cai.
// Tudo sai da hora e do lugar: não guarda nada entre um quadro e outro. x, y = o meio do pé do desenho; w, h = o tamanho em pixels do mundo.
import { hash2 } from '../../engine/mundo.js';
const p = (c, cor, x, y, w = 1, h = w) => { c.fillStyle = cor; c.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h); };
function sobe(c, x, y, larg, alto, n, dura, cores, t, s, tam = 1) { for (let k = 0; k < n; k++) { const f = (t / dura + k / n + hash2(k, s, 3)) % 1, a = hash2(k, Math.floor(t / dura + k / n) + s, 9) - 0.5; p(c, cores[Math.min(cores.length - 1, Math.floor(f * cores.length))], x + a * larg + Math.sin(f * 7 + k) * 1.5, y - f * alto, f < 0.6 ? tam : tam / 2); } }
function nuvem(c, x, y, t, n, raio, alto) { for (let k = 0; k < n; k++) { const f = (t * 0.16 + k / n) % 1, r = raio * (0.45 + f), a = 0.42 * Math.sin(Math.min(1, f * 3) * 1.57) * (1 - f), X = x + Math.sin(f * 4 + k * 2) * raio * 0.5 + f * raio * 1.6, Y = y - f * alto; c.fillStyle = `rgba(70,58,72,${a.toFixed(3)})`; for (const [i, j] of [[1, 0.62], [0.62, 1], [0.86, 0.86]]) c.fillRect(Math.round(X - r * i), Math.round(Y - r * j), Math.round(r * i * 2), Math.round(r * j * 2)); } }
const estrela = (c, x, y, f) => { const r = f < 0.5 ? 1.5 : 0.5; p(c, '#ffffff', x - r, y, r * 2 + 0.5, 0.5); p(c, '#ffffff', x, y - r, 0.5, r * 2 + 0.5); };
const GEMAS = [[62, 61, '255,70,90'], [74, 38, '255,150,50'], [94, 22, '255,214,70'], [120, 17, '70,230,120'], [145, 22, '80,240,220'], [165, 38, '90,150,255'], [177, 61, '200,120,255']];   // onde cada gema fica no arco do altar, em pontos do desenho
const fundo = (c, y, t) => { if (c.fundura) c.fundura(y, t); };   // no 2.5D, cada luz fica na profundidade da parte que ela acende (as contas de client/tres/grandes.js)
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
  // a fonte: jorro no alto, dois véus de água e anéis na bacia
  fonte: (c, x, y, w, h, t, s) => {
    const e = h / 78, g = (cor, X, Y, a, b) => p(c, cor, x + X * e, y - h + Y * e, a, b);
    for (let k = 0; k < 14; k++) { const f = (t * 0.9 + k / 14) % 1, l = k % 2 ? 1 : -1, r = 5 + (k * 5 % 7); g(f < 0.3 ? '#ffffff' : '#bfe6fb', l * f * r, 1 - Math.sin(f * 3.14) * 10 + f * 20, 1.5 * Math.max(0.7, e), 2 * Math.max(0.6, e)); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI, f = (t * 1.6 + k * 0.37) % 1; g('rgba(214,240,255,.85)', Math.cos(a) * 14, 30 + Math.sin(a) * 4 + f * 11, 1, 2 * e); g('rgba(214,240,255,.75)', Math.cos(a) * 18, 47 + Math.sin(a) * 5 + f * 9, 1, 2 * e); }
    for (let k = 0; k < 3; k++) { const f = (t * 0.45 + k / 3) % 1, r = 19 + f * 9; c.fillStyle = `rgba(235,248,255,${(0.55 * (1 - f)).toFixed(2)})`; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI; c.fillRect(x + Math.cos(a) * r * e, y - h + (44 + Math.sin(a) * r * 0.52) * e, 1.5, 0.5); } }
  },
  // 0.25.0: o Altar. As sete gemas acendem uma depois da outra, da rubra à violeta, e a luz da bacia sobe por dentro do arco
  sete_luzes: (c, x, y, w, h, t, s) => {
    const X = q => x - w / 2 + q / 2, Y = q => y - h + q / 2, modo = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; fundo(c, y, -2.6);
    GEMAS.forEach(([gx, gy, cor], k) => { const f = (t * 0.22 - k / 7 * 0.7 + 8) % 1, a = f < 0.3 ? Math.sin(f / 0.3 * Math.PI) : 0, r = 5 + a * 8, g = c.createRadialGradient(X(gx), Y(gy), 0, X(gx), Y(gy), r); g.addColorStop(0, `rgba(${cor},${(0.16 + a * 0.8).toFixed(2)})`); g.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = g; c.fillRect(X(gx) - r, Y(gy) - r, r * 2, r * 2); });
    fundo(c, y, -2.3); const b = 0.3 + 0.1 * Math.sin(t * 1.3), g = c.createRadialGradient(X(120), Y(121), 0, X(120), Y(121), 13); g.addColorStop(0, `rgba(214,232,255,${b.toFixed(2)})`); g.addColorStop(1, 'rgba(214,232,255,0)'); c.fillStyle = g; c.fillRect(X(120) - 13, Y(121) - 13, 26, 26); c.globalCompositeOperation = modo;
    for (let k = 0; k < 9; k++) { const f = (t * 0.13 + k / 9) % 1, cor = GEMAS[k % 7][2]; p(c, k % 3 ? `rgba(255,255,255,${(Math.sin(f * 3.14) * 0.9).toFixed(2)})` : `rgba(${cor},${Math.sin(f * 3.14).toFixed(2)})`, X(120) + Math.sin(f * 5 + k * 2.4) * (5 + f * 13), Y(118) - f * 40, f < 0.5 ? 1 : 0.5); }
    fundo(c, y, -2.55); for (let k = 0; k < 7; k++) { const f = (t * 0.22 - k / 7 * 0.7 + 8) % 1; if (f > 0.1 && f < 0.2) estrela(c, X(GEMAS[k][0]), Y(GEMAS[k][1]), Math.abs((f - 0.15) / 0.05)); }
  },
  // o Trono Partido: os cristais respiram do lado esquerdo e um pó roxo sobe do buraco onde ficava a gema
  trono: (c, x, y, w, h, t, s) => {
    const X = q => x - w / 2 + q / 2, Y = q => y - h + q / 2, modo = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter';
    for (const [gx, gy, r, n, q] of [[27, 95, 9, 0, -0.75], [39, 62, 6, 1.7, -1.1], [13, 117, 5, 3.1, -0.4], [31, 118, 5, 4.4, -0.4]]) { fundo(c, y, q); const a = 0.2 + 0.18 * Math.sin(t * 1.1 + n), g = c.createRadialGradient(X(gx), Y(gy), 0, X(gx), Y(gy), r); g.addColorStop(0, `rgba(190,110,255,${a.toFixed(2)})`); g.addColorStop(1, 'rgba(150,70,240,0)'); c.fillStyle = g; c.fillRect(X(gx) - r, Y(gy) - r, r * 2, r * 2); } c.globalCompositeOperation = modo; fundo(c, y, -1.1);
    for (let k = 0; k < 6; k++) { const f = (t * 0.09 + k / 6) % 1; p(c, `rgba(200,150,255,${(Math.sin(f * 3.14) * 0.7).toFixed(2)})`, X(75) + Math.sin(f * 6 + k * 2) * 5, Y(38) - f * 26, f < 0.5 ? 1 : 0.5); }
  },
  // o gigante que dorme: vaga-lumes passeiam entre as costelas e às vezes uma pétala cai das flores do dorso
  sono_do_gigante: (c, x, y, w, h, t, s) => {
    const X = q => x - w / 2 + q / 2, Y = q => y - h + q / 2;
    fundo(c, y, -1.4); for (let k = 0; k < 8; k++) { const a = t * (0.22 + k * 0.02) + k * 2.3, gx = 175 + Math.sin(a) * 52 + Math.sin(a * 2.3) * 9, gy = 82 + Math.cos(a * 1.4 + k) * 30, f = 0.5 + 0.5 * Math.sin(t * 2.4 + k * 1.9); if (f < 0.15) continue; c.fillStyle = `rgba(206,255,170,${(f * 0.3).toFixed(2)})`; c.fillRect(X(gx) - 1, Y(gy) - 1, 3, 3); p(c, `rgba(240,255,206,${f.toFixed(2)})`, X(gx), Y(gy), 1); }
    for (let k = 0; k < 3; k++) { const f = (t * 0.11 + k / 3) % 1; if (f < 0.7) p(c, '#b48cf0', X([150, 192, 207][k]) + Math.sin(f * 12 + k) * 4 + f * 6, Y(22) + f / 0.7 * 62, 1.5, 1); }
  },
  neve_alta: (c, x, y, w, h, t, s) => { for (let k = 0; k < 6; k++) { const f = (t * 0.12 + k / 6) % 1; c.fillStyle = `rgba(255,255,255,${(0.7 * Math.sin(f * 3.14)).toFixed(2)})`; c.fillRect(x - w * 0.1 + f * w * 0.5, y - h * (0.95 - f * 0.12) + Math.sin(f * 9 + k) * 4 + k * 3, 2.5, 0.5); } },
  brilhos: (c, x, y, w, h, t, s) => { for (let k = 0; k < 3; k++) AMBIENTE.brilho(c, x, y, w, h, t + k * 0.6, s + k * 7); },
  folhagem: (c, x, y, w, h, t, s) => { for (let k = 0; k < 4; k++) AMBIENTE.folhas(c, x, y, w, h, t + k * 1.3, 5 * (s + k * 3)); },
  esporos: (c, x, y, w, h, t, s) => sobe(c, x, y - h * 0.35, w * 1.1, 40, 7, 6, ['#ffe9a8', '#ffd27a', '#ffb870'], t, s, 1),
};
