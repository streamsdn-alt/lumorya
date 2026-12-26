// Os barcos e as turbinas de vento (1.25: desenhos de cenario-dados.js; o balanço, a espuma e o giro das pás são feitos aqui).
import { Grade, pintar } from '../sprites/pixel.js';
import { arte, dados, telaDe, quadro, quadros, giraEm, luzDe } from './arte.js';

const liso = cor => ({ cor, liso: true });
export function tela(g, pal) { const cv = Object.assign(document.createElement('canvas'), { width: g.w, height: g.h }); cv.getContext('2d').putImageData(new ImageData(pintar(g, pal), g.w, g.h), 0, 0); return cv; }

export const PAL = { q: '#b3a897', z: '#8a6a4a', n: '#e9d3a4', p: '#f1e4c8', m: '#7a5236', d: '#a8743f', j: '#9fd8f0', r: '#b9aea0', a: '#9aa3ad', v: '#4fa052', y: liso('#ffc93c'), k: liso('#2a1c33'), w: liso('#fff4dc'), c: liso('#e23d2f'), o: liso('#ff8a3d') };
// o barco sobe e desce com a marola, com espuma em volta do casco; o encalhado só tem a espuma
function naAgua(s, balanca) {
  const W = s.width, H = s.height + 6; return quadros(12, W, H, (c, k) => {
    const f = k / 12 * Math.PI * 2, d = balanca ? Math.round(Math.sin(f) * 1.5) * 2 : 0; c.drawImage(s, 0, 4 + d); c.clearRect(0, H - 4, W, 4);
    for (let i = 0; i < 9; i++) { const n = 10 + (i * 7) % 12, x = Math.round(W * 0.06 + i * W * 0.095 + Math.sin(f + i) * 3); c.fillStyle = i % 2 ? 'rgba(234,246,255,.95)' : 'rgba(178,224,250,.9)'; c.fillRect(x, H - 6 + (i % 3) * 2, n, 2); }
  });
}
// a turbina do Vale: a torre desenhada e três pás que giram
function turbina() {
  const torre = arte('turbina_poste')[0], W = 96, pe = torre.height, H = pe + 40, cx = W / 2, cy = H - pe + 5;
  const pa = quadro(12, 46, c => { for (let y = 0; y < 46; y++) { const w = y < 5 ? 3 + y : 8 - Math.round((y - 5) * 0.14); c.fillStyle = '#4a4260'; c.fillRect(2, y, w + 1, 1); if (y > 0 && y < 45) { c.fillStyle = '#ffffff'; c.fillRect(3, y, Math.max(1, w - 1), 1); c.fillStyle = '#cfdbe8'; c.fillRect(3 + Math.max(0, w - 3), y, 2, 1); } } });
  return quadros(12, W, H, (c, k) => { c.drawImage(torre, Math.round(cx - torre.width / 2), H - pe); for (let i = 0; i < 3; i++) giraEm(c, pa, cx, cy, 5, -2, (k / 12 + i) * Math.PI * 2 / 3); c.fillStyle = '#4a4260'; c.fillRect(cx - 5, cy - 5, 10, 10); c.fillStyle = '#e8eef5'; c.fillRect(cx - 4, cy - 4, 8, 8); c.fillStyle = '#ffc93c'; c.fillRect(cx - 2, cy - 2, 4, 4); });
}
export function criarConstrucoes() {
  const musgo = telaDe(dados('barco', true), p => { const l = luzDe(p); return [p[0] * 0.55 + l * 0.2, p[1] * 0.6 + l * 0.35, p[2] * 0.6 + l * 0.3].map(Math.round); });   // os naufrágios da baía: a mesma madeira, com limo
  return { barco: { q: naAgua(arte('barco', { grande: true })[0], false) }, barco_bom: { q: naAgua(arte('gaivota', { grande: true })[0], true) }, barco_obra: { q: naAgua(arte('gaivota_obras', { grande: true })[0], false) }, naufragio: { q: naAgua(musgo, false) }, turbina: { q: turbina() } };
}
