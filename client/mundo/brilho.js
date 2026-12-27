// Brilho dos pontos de luz (0.8.0). Cada desenho aceso tem um halo pronto, feito uma vez só a partir dos pontos mais vivos dele.
// O halo é somado por cima da cena já pronta: o desenho em si não é borrado, por isso o pixel continua nítido.
import { BRILHO, ACESOS, PARTE_DA_CRIATURA, LUZ_VIVA } from '../../content/luz.js';
import { TAM, PES, spriteCriatura } from '../sprites/criaturas.js';
import { arte, larg, alto } from './arte.js';

const PAD = BRILHO.longe * 2 + 2, HALOS = new Map(); let leitor = null;
// lê os pontos numa tela à parte: ler direto do desenho faria o navegador tirá-lo da placa de vídeo
function pontos(s) {
  leitor ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const cv = leitor.canvas; if (cv.width < s.width) cv.width = s.width; if (cv.height < s.height) cv.height = s.height;
  leitor.clearRect(0, 0, cv.width, cv.height); leitor.drawImage(s, 0, 0); return leitor.getImageData(0, 0, s.width, s.height).data;
}
const vivo = (r, g, b) => { const M = Math.max(r, g, b), m = Math.min(r, g, b); return M < 130 ? 0 : M / 255 * (0.45 + 0.55 * (M - m) / (M || 1)) + (m > 225 ? 0.3 : 0); };
const claro = (r, g, b) => (r * 0.3 + g * 0.59 + b * 0.11) / 255 * 0.8 + Math.max(r, g, b) / 255 * 0.2;   // nas criaturas a luz é o que há de mais claro no corpo, não o mais colorido
const corteDaLuz = notas => { const n = [...notas].sort((a, b) => b - a); const topo = n[Math.floor(n.length * 0.01)]; return n.length ? Math.min(topo * LUZ_VIVA.cheia, Math.max(0.42, topo * LUZ_VIVA.queda, n[Math.min(n.length - 1, Math.floor(n.length * PARTE_DA_CRIATURA))])) : 9; };
function borra(a, w, h, r) {   // média corrida, duas vezes em cada direção
  const o = new Float32Array(a.length), n = 2 * r + 1;
  for (let v = 0; v < 2; v++) {
    for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x < w; x++) { if (x + r < w) s += a[y * w + x + r]; if (x - r - 1 >= 0) s -= a[y * w + x - r - 1]; if (x >= 0) o[y * w + x] = s / n; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h; y++) { if (y + r < h) s += o[(y + r) * w + x]; if (y - r - 1 >= 0) s -= o[(y - r - 1) * w + x]; if (y >= 0) a[y * w + x] = s / n; } }
  }
  return a;
}
// s: o desenho · d: pontos dele por pixel do mundo · parte: quanto dele é aceso · caixas: só dentro destes retângulos [x, y, w, h], em pixels do mundo
function fazHalo(s, d, parte, caixas, viva) {
  const p = pontos(s), W = s.width, H = s.height, nota = new Float32Array(W * H), todas = [];
  for (let i = 0; i < nota.length; i++) { if (p[i * 4 + 3] < 128) continue; if (caixas) { const x = (i % W) / d, y = Math.floor(i / W) / d; if (!caixas.some(q => x >= q[0] && y >= q[1] && x < q[0] + q[2] && y < q[1] + q[3])) continue; } const v = (viva ? claro : vivo)(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]); nota[i] = v; todas.push(v); }
  const corte = viva ? corteDaLuz(todas) : Math.max(0.42, [...todas].sort((a, b) => b - a)[Math.min(todas.length - 1, Math.floor(todas.length * parte))] ?? 9);
  const w = Math.ceil(W / d) + PAD * 2, h = Math.ceil(H / d) + PAD * 2, c = [0, 1, 2].map(() => new Float32Array(w * h)); let n = 0;
  for (let i = 0; i < nota.length; i++) if (nota[i] >= corte) { const k = (Math.floor(Math.floor(i / W) / d) + PAD) * w + Math.floor((i % W) / d) + PAD; for (let q = 0; q < 3; q++) c[q][k] += p[i * 4 + q] / (d * d); n++; }
  if (!n) return null;
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = cv.getContext('2d'), im = g.createImageData(w, h), perto = c.map(a => borra(a.slice(), w, h, BRILHO.perto)), longe = c.map(a => borra(a.slice(), w, h, Math.round(BRILHO.longe / 1.6)));
  for (let i = 0; i < w * h; i++) { const v = [0, 1, 2].map(q => perto[q][i] * 0.5 + longe[q][i] * 1.5), M = Math.max(...v); if (M < 1.5) continue; const a = Math.min(200, M); for (let q = 0; q < 3; q++) im.data[i * 4 + q] = v[q] / M * 255; im.data[i * 4 + 3] = a; }
  g.putImageData(im, 0, 0); return cv;
}
let feito = -99;   // só um halo novo a cada quadro, para não engasgar ao chegar num lugar novo
const halo = (chave, faz) => { let h = HALOS.get(chave); if (h === undefined) { const t = performance.now(); if (t - feito < 12) return null; feito = t; h = faz(); HALOS.set(chave, h); if (HALOS.size > 260) HALOS.delete(HALOS.keys().next().value); } return h; };

// ---------- o que está aceso neste quadro ----------
// y: a profundidade (o pé), para um halo não atravessar uma casa que está na frente
export const LUZ = { lista: [], copas: [], baixas: [], coleta: false };
export function comecarLuz() { LUZ.lista.length = LUZ.copas.length = LUZ.baixas.length = 0; LUZ.coleta = true; }
export function acesoNoChao(nome, x, y, w, h) { if (!LUZ.coleta) return; const A = ACESOS[nome]; if (A) LUZ.lista.push({ nome, A, x, y }); (h > 28 ? LUZ.copas : LUZ.baixas).push({ x, y, w, h }); }   // copas: o que é alto e pode tapar um halo
export function criaturaAcesa(m, x, y, v, espelho, s) { if (LUZ.coleta) LUZ.lista.push({ m, v, espelho, x, y, s }); }

const haloDaCriatura = (m, v) => halo(`c:${m.sp}:${m.est}:${m.shiny ? 1 : 0}:${v}`, () => fazHalo(spriteCriatura(m.sp, m.est, m.shiny, 0, null, v), 1, PARTE_DA_CRIATURA, null, true));
// 0.12.0: só os pontos de luz de um quadro, para desenhar de novo na cor cheia depois do escuro. O corte vem do quadro parado, para não piscar ao andar.
const CORTES = new Map(), PONTOS = new WeakMap();
function pontosDeLuz(m, v, s) {
  if (PONTOS.has(s)) return PONTOS.get(s); const chave = `${m.sp}:${m.est}:${m.shiny ? 1 : 0}:${v}`, le = q => { const p = pontos(q), n = new Float32Array(q.width * q.height); for (let i = 0; i < n.length; i++) if (p[i * 4 + 3] >= 128) n[i] = claro(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]); return n; };
  if (!CORTES.has(chave)) CORTES.set(chave, corteDaLuz(le(spriteCriatura(m.sp, m.est, m.shiny, 0, null, v)).filter(x => x > 0)));
  const n = le(s), corte = CORTES.get(chave), cv = Object.assign(document.createElement('canvas'), { width: s.width, height: s.height }), c = cv.getContext('2d'); c.drawImage(s, 0, 0); const im = c.getImageData(0, 0, s.width, s.height);
  for (let i = 0; i < n.length; i++) if (n[i] < corte) im.data[i * 4 + 3] = 0; c.putImageData(im, 0, 0); PONTOS.set(s, cv); return cv;
}
// gente e copas que estão na frente da criatura: ali a luz não passa por cima
function acenderPontos(c, q, forca, gente) {
  const h = pontosDeLuz(q.m, q.v, q.s), n = TAM * 0.5, f = gente.filter(p => p.y > q.y && p.y - 30 < q.y && Math.abs(p.x - q.x) < n / 2 + 9);
  const recorta = faz => { c.beginPath(); c.rect(q.x - 60, q.y - 90, 120, 120); faz(); c.clip('evenodd'); };
  c.save(); for (const p of f) recorta(() => c.rect(p.x - 8, p.y - 28, 16, 29));
  for (const p of LUZ.copas) if (p.y > q.y && p.y - p.h < q.y && Math.abs(p.x - q.x) < n / 2 + p.w / 2) recorta(() => { const cy = p.y - p.h * 0.6; c.moveTo(p.x + p.w * 0.48, cy); c.ellipse(p.x, cy, p.w * 0.48, p.h * 0.4, 0, 0, 7); });
  for (const p of LUZ.baixas) if (p.y > q.y && p.y - p.h < q.y && Math.abs(p.x - q.x) < n / 2 + p.w / 2) recorta(() => c.rect(p.x - p.w * 0.42, p.y - p.h * 0.85, p.w * 0.84, p.h * 0.85));
  c.globalAlpha = forca; c.imageSmoothingEnabled = false; c.translate(q.x, q.y); if (q.espelho) c.scale(-1, 1); c.drawImage(h, -n / 2, -n + PES * 0.5, n, n); c.restore();
}
// desenha o halo de uma criatura com os pés em (x, y); escala como em desenharCriatura
export function haloVivo(c, m, x, y, escala, v, espelho, forca) {
  const h = forca > 0.03 && haloDaCriatura(m, v); if (!h) return; const n = TAM * escala, e = PAD * escala;
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = Math.min(1, forca); c.imageSmoothingEnabled = true; c.translate(Math.round(x), Math.round(y)); if (espelho) c.scale(-1, 1); c.drawImage(h, -n / 2 - e, -n + PES * escala - e, h.width * escala, h.height * escala); c.restore();
}
// casas: [{ x, y, w, h, pe, d, tipo }] as construções da tela (coordenadas da tela); leve: aparelho lento, só o que é fixo
export function brilhar(c, vw, vh, noite, tempo, casas, leve, calmo, gente = []) {
  LUZ.coleta = false; const base = BRILHO.dia + (BRILHO.noite - BRILHO.dia) * noite;
  const tapado = (x, y) => casas.some(q => q.sombra && y < q.pe - 3 && x > q.x + 5 && x < q.x + q.w - 5 && y - 8 > q.y) || LUZ.copas.some(q => y < q.y - 3 && Math.abs(x - q.x) < q.w * 0.42 && y - 9 > q.y - q.h);
  c.save(); c.globalCompositeOperation = 'screen'; c.imageSmoothingEnabled = true;
  const poe = (h, x, y, f, k) => { if (!h || x > vw || y > vh || x + h.width < 0 || y + h.height < 0) return; c.globalAlpha = Math.min(1, base * f * (calmo ? 1 : 0.92 + 0.08 * Math.sin(tempo * 2.3 + k))); c.drawImage(h, x, y); };
  for (const q of casas) { const A = ACESOS[q.tipo], J = q.d.janelas; if (!A && !(J && J.length && noite > 0.05)) continue; const s = q.d.q[0], dens = s.lw ? s.width / s.lw : 1; poe(halo('e:' + q.tipo + (q.fora || ''), () => fazHalo(s, dens, A ? A.parte : 0.6, A ? null : J)), q.x - PAD, q.y - PAD, A ? A.forca || 1 : noite, q.x); }
  for (const q of LUZ.lista) if (q.nome && !tapado(q.x, q.y)) { const s = arte(q.nome)[0]; poe(halo('a:' + q.nome, () => fazHalo(s, 2, q.A.parte)), Math.round(q.x - larg(s) / 2 - PAD), Math.round(q.y - alto(s) - PAD), q.A.forca || 1, q.x * 0.3); }
  c.restore();
  if (noite > 0.05) for (const q of LUZ.lista) if (q.m && q.s && q.s.width === TAM && q.x > -30 && q.x < vw + 30 && q.y > -10 && q.y < vh + 40 && !tapado(q.x, q.y)) acenderPontos(c, q, Math.min(1, noite * LUZ_VIVA.pontos), gente);
  if (!leve) for (const q of LUZ.lista) if (q.m && q.x > -30 && q.x < vw + 30 && q.y > -10 && q.y < vh + 40 && !tapado(q.x, q.y)) haloVivo(c, q.m, q.x, q.y, 0.5, q.v, q.espelho, base * BRILHO.criatura);
}
