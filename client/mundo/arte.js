// Os desenhos do cenário (1.25): abre os pontos de cenario-dados.js e devolve telas prontas, com o movimento que cada uma pede.
// Toda tela daqui tem dois pontos por pixel do mundo e traz lw e lh, a largura e a altura em pixels do mundo. Quem desenha usa larg, alto e pinta.
import { infla } from '../sprites/infla.js';
import { CENARIO, PONTOS } from './cenario-dados.js';

export const larg = s => s.lw || s.width, alto = s => s.lh || s.height;
export const pinta = (c, s, x, y) => c.drawImage(s, x, y, larg(s), alto(s));
let ONDE = null;
function pontosDe(nome) {
  if (!ONDE) {
    ONDE = {}; let n = 0; for (const k in CENARIO) { ONDE[k] = n; n += CENARIO[k][0] * CENARIO[k][1]; }
    const b = atob(PONTOS), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); ONDE._ = infla(u, n);
  }
  const [w, h, cores] = CENARIO[nome], pal = []; for (let i = 0; i < cores.length; i += 6) pal.push([0, 2, 4].map(k => parseInt(cores.substr(i + k, 2), 16)));
  return { w, h, pal, z: ONDE._.subarray(ONDE[nome], ONDE[nome] + w * h) };
}
export const temArte = nome => nome in CENARIO;
// dobra o desenho arredondando os degraus (a mesma conta de tools/repaginada/cenario.py)
function dobra({ w, h, pal, z }) {
  const o = new Uint8Array(w * h * 4), em = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : z[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = z[y * w + x], a = em(x, y - 1), b = em(x + 1, y), d = em(x, y + 1), e = em(x - 1, y), i = (y * 4 * w) + x * 2, f = (p, q, r, s) => p === q && p !== r && q !== s ? p : c;
    o[i] = f(a, e, d, b); o[i + 1] = f(a, b, d, e); o[i + w * 2] = f(d, e, a, b); o[i + w * 2 + 1] = f(d, b, a, e);
  }
  return { w: w * 2, h: h * 2, pal, z: o };
}
function tela({ w, h, pal, z }, cor = null) {
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), im = new ImageData(w, h), d = im.data;
  for (let i = 0; i < z.length; i++) if (z[i]) { const p = cor ? cor(pal[z[i] - 1], i % w, Math.floor(i / w)) : pal[z[i] - 1]; d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255; }
  cv.getContext('2d', { willReadFrequently: true }).putImageData(im, 0, 0); cv.lw = w / 2;   // muitas peças são lidas de volta (relevo, recortes): fora da placa de vídeo a leitura é na hora
  cv.lh = h / 2; return cv;
}
// ---------- movimento ----------
const ehLava = ([r, g, b]) => r > 150 && r - b > 95 && r - g > 30, ehAgua = ([r, g, b]) => b > 110 && b - r > 38 && g > 60, claro = (p, k) => p.map((v, i) => Math.max(0, Math.min(255, Math.round(v + k * [1, 0.9, 0.5][i]))));
// lava que escorre e água que cai: faixas de luz descem pelo desenho, só nos pontos de lava ou de água
export function correndo(D, qual, n = 6) {
  const serve = qual === 'lava' ? ehLava : ehAgua;
  return Array.from({ length: n }, (_, q) => tela(D, (p, x, y) => { if (!serve(p)) return p; const f = Math.sin((y / 9 + Math.sin(x * 0.55) * 0.6 - q / n) * Math.PI * 2); return f > 0.45 ? claro(p, 34) : f < -0.6 ? claro(p, -22) : p; }));
}
// o vento: a parte de cima pende um pouco para cada lado, o pé fica no lugar. Quadros: esquerda, parado, direita
export function aoVento(D, forca) {
  const cv = tela(D); return [-1, 0, 1].map(k => {
    if (!k) return cv; const o = Object.assign(document.createElement('canvas'), { width: D.w, height: D.h, lw: D.w / 2, lh: D.h / 2 }), c = o.getContext('2d');
    for (let y = 0; y < D.h; y++) c.drawImage(cv, 0, y, D.w, 1, Math.round(k * forca * (1 - y / D.h) ** 1.4), y, D.w, 1);
    return o;
  });
}
const GUARDA = new Map();
// grande: o desenho ocupa um pixel do mundo por ponto (casas e marcos); troca: { de: [r,g,b] → função } muda a cor antes de pintar
export function dados(nome, grande = false) { const D = pontosDe(nome); return grande ? dobra(D) : D; }
export function arte(nome, { grande = false, corre = null, vento = 0 } = {}) {
  const k = [nome, grande, corre, vento].join(); let q = GUARDA.get(k); if (q) return q;
  const D = dados(nome, grande); q = corre ? correndo(D, corre) : vento ? aoVento(D, vento) : [tela(D)]; GUARDA.set(k, q); return q;
}
export const telaDe = tela;
// ---------- peças para montar desenhos novos com os que já existem ----------
// uma tela vazia de w × h pontos (metade disso em pixels do mundo), já pintada por fn
export function quadro(w, h, fn) { const cv = Object.assign(document.createElement('canvas'), { width: w, height: h, lw: w / 2, lh: h / 2 }), c = cv.getContext('2d'); c.imageSmoothingEnabled = false; fn(c); return cv; }
export const quadros = (n, w, h, fn) => Array.from({ length: n }, (_, k) => quadro(w, h, c => fn(c, k)));
export const espelha = s => quadro(s.width, s.height, c => { c.translate(s.width, 0); c.scale(-1, 1); c.drawImage(s, 0, 0); });
export const luzDe = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
export const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
// troca a cor de parte do desenho e guarda o claro e o escuro dela; serve(p, x, y) diz quais pontos mudam
export function tinta(nome, cor, serve, ref = 128) { const alvo = hex(cor); return tela(dados(nome), (p, x, y) => serve(p, x, y) ? alvo.map(v => Math.max(0, Math.min(255, Math.round(v * (0.18 + 0.82 * luzDe(p) / ref))))) : p); }
// fogo vivo: labaredas de w × h pontos, n quadros que se repetem
export function chamas(w, h, n = 8) {
  return quadros(n, w, h, (c, q) => {
    const f = q / n * Math.PI * 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = (h - y - 0.5) / h, meio = w / 2 + Math.sin(v * 5 - f) * w * 0.13 * v, lar = w / 2 * Math.min(1, v * 3 + 0.55) * (1 - v) ** 0.62, d = 1 - Math.abs(x + 0.5 - meio) / (lar || 1);
      const k = d * 1.15 - v * 0.5 + Math.sin(x * 1.25 + y * 0.7 + f) * 0.13 + Math.sin(x * 0.6 - y * 0.9 + f * 2) * 0.09; if (d < 0 || k < 0.02) continue;
      c.fillStyle = k > 0.72 ? '#fff3b0' : k > 0.46 ? '#ffd24a' : k > 0.2 ? '#ff9a2e' : '#e2502a'; c.fillRect(x, y, 1, 1);
    }
  });
}
// gira um desenho em volta de (cx, cy) dentro de uma tela já aberta
export function giraEm(c, s, x, y, cx, cy, ang) { c.save(); c.translate(x, y); c.rotate(ang); c.drawImage(s, -cx, -cy); c.restore(); }
