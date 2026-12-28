// Brilho dos pontos de luz (0.8.0). Cada desenho aceso tem um halo pronto, feito uma vez só a partir dos pontos mais vivos dele.
// O halo é somado por cima da cena já pronta: o desenho em si não é borrado, por isso o pixel continua nítido.
import { BRILHO, ACESOS, PARTE_DA_CRIATURA, LUZ_VIVA, HALO_LARGO, CENARIO_ACESO } from '../../content/luz.js';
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
  g.putImageData(im, 0, 0); const soma = c.map(a => a.reduce((s, v) => s + v, 0)), M = Math.max(...soma) || 1; cv.cor = soma.map(v => Math.round(255 * v / M)); return cv;   // cor: a da luz, para o halo largo e o rastro na água
}
let feito = -99;   // só um halo novo a cada quadro, para não engasgar ao chegar num lugar novo
const halo = (chave, faz) => { let h = HALOS.get(chave); if (h === undefined) { const t = performance.now(); if (t - feito < 12) return null; feito = t; h = faz(); HALOS.set(chave, h); if (HALOS.size > 260) HALOS.delete(HALOS.keys().next().value); } return h; };

// ---------- o que está aceso neste quadro ----------
// y: a profundidade (o pé), para um halo não atravessar uma casa que está na frente
export const LUZ = { fontes: [], lista: [], copas: [], baixas: [], coleta: false };
export function comecarLuz() { LUZ.fontes.length = LUZ.lista.length = LUZ.copas.length = LUZ.baixas.length = 0; LUZ.coleta = true; }
export function acesoNoChao(nome, x, y, w, h, s) { if (!LUZ.coleta) return; const A = ACESOS[nome]; if (A) LUZ.lista.push({ nome, A, x, y, s }); (h > 28 ? LUZ.copas : LUZ.baixas).push({ x, y, w, h }); }   // copas: o que é alto e pode tapar um halo
export function criaturaAcesa(m, x, y, v, espelho, s) { if (LUZ.coleta) LUZ.lista.push({ m, v, espelho, x, y, s }); }

const haloDaCriatura = (m, v) => halo(`c:${m.sp}:${m.est}:${m.shiny ? 1 : 0}:${v}`, () => fazHalo(spriteCriatura(m.sp, m.est, m.shiny, 0, null, v), 1, PARTE_DA_CRIATURA, null, true));
// 0.12.0: só os pontos de luz de um quadro, para desenhar de novo na cor cheia depois do escuro. O corte vem do quadro parado, para não piscar ao andar.
const CORTES = new Map(), PONTOS = new WeakMap();
export function pontosDeLuz(m, v, s) {
  if (PONTOS.has(s)) return PONTOS.get(s); const chave = `${m.sp}:${m.est}:${m.shiny ? 1 : 0}:${v}`, le = q => { const p = pontos(q), n = new Float32Array(q.width * q.height); for (let i = 0; i < n.length; i++) if (p[i * 4 + 3] >= 128) n[i] = claro(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]); return n; };
  if (!CORTES.has(chave)) CORTES.set(chave, corteDaLuz(le(spriteCriatura(m.sp, m.est, m.shiny, 0, null, v)).filter(x => x > 0)));
  const n = le(s), corte = CORTES.get(chave), cv = recorte(s, pontos(s), n, corte); PONTOS.set(s, cv); return cv;
}
// só os pontos com nota de corte para cima. Os dados já lidos são reaproveitados: ler de novo da tela nova a tiraria da placa de vídeo
function recorte(s, p, n, corte) {
  const cv = Object.assign(document.createElement('canvas'), { width: s.width, height: s.height }), c = cv.getContext('2d'), im = c.createImageData(s.width, s.height);
  for (let i = 0; i < n.length; i++) if (n[i] >= corte) for (let q = 0; q < 4; q++) im.data[i * 4 + q] = p[i * 4 + q]; c.putImageData(im, 0, 0); return cv;
}
// 0.16.0: a luz de quem está atrás não passa por cima de quem está na frente: recorta a silhueta da pessoa (cabeça e corpo)
function semGente(c, q, gente, alcance) {
  for (const p of gente) if (p.y > q.y && p.y - 30 < q.y + alcance && Math.abs(p.x - q.x) < alcance + 9) for (const corpo of [() => { c.moveTo(p.x + 8, p.y - 19); c.ellipse(p.x, p.y - 19, 8, 9, 0, 0, 7); }, () => c.rect(p.x - 7, p.y - 11, 14, 12)]) { c.beginPath(); c.rect(q.x - 90, q.y - 110, 180, 200); corpo(); c.clip('evenodd'); }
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
// 0.15.0: o mesmo para o que é aceso no cenário (cristais, brasas, cogumelos, runas): os pontos acesos voltam à cor cheia, sem passar por cima de quem está na frente
const PECAS = new WeakMap(); let pecaFeita = -99;   // uma peça nova a cada 80 ms: ler os pontos de um desenho é caro, e sem pressa ninguém nota
function pontosDaPeca(s, parte) {
  if (PECAS.has(s)) return PECAS.get(s); const agora = performance.now(); if (agora - pecaFeita < 80) return null; pecaFeita = agora;
  const p = pontos(s), n = new Float32Array(s.width * s.height), l = []; for (let i = 0; i < n.length; i++) if (p[i * 4 + 3] >= 128) l.push(n[i] = vivo(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]));
  const corte = Math.max(0.42, l.sort((a, b) => b - a)[Math.min(l.length - 1, Math.floor(l.length * parte))] ?? 9), cv = recorte(s, p, n, corte); PECAS.set(s, cv); return cv;
}
// 2.5D: os pontos acesos de uma peça, sem esperar, e a cor do clarão de uma criatura (m, v) ou de um desenho do cenário (nome, s)
export function pontosAcesos(s, parte) { const p = pontos(s), n = new Float32Array(s.width * s.height), l = []; for (let i = 0; i < n.length; i++) if (p[i * 4 + 3] >= 128) l.push(n[i] = vivo(p[i * 4], p[i * 4 + 1], p[i * 4 + 2])); return recorte(s, p, n, Math.max(0.42, l.sort((a, b) => b - a)[Math.min(l.length - 1, Math.floor(l.length * parte))] ?? 9)); }
export function corDoHalo(m, v) { const h = typeof m === 'string' ? ACESOS[m] && halo('a:' + m, () => fazHalo(v, 2, ACESOS[m].parte)) : haloDaCriatura(m, v); return h ? h.cor : null; }
function acenderPeca(c, q, forca, gente) {
  const h = pontosDaPeca(q.s, q.A.parte); if (!h) return; const L = larg(q.s), A = alto(q.s), x = Math.round(q.x - L / 2), y = q.y - A, frente = gente.filter(p => p.y >= q.y && p.y - 30 < q.y && Math.abs(p.x - q.x) < L / 2 + 10);
  if (!frente.length) { c.globalAlpha = forca; c.drawImage(h, x, y, L, A); return; }
  c.save(); for (const p of frente) { c.beginPath(); c.rect(x - 4, y - 4, L + 8, A + 8); c.rect(p.x - 8, p.y - 28, 16, 29); c.clip('evenodd'); }
  c.globalAlpha = forca; c.imageSmoothingEnabled = false; c.drawImage(h, x, y, L, A); c.restore();
}
// o segundo halo, largo e suave, uma imagem por cor
const LARGOS = new Map();
function largo(cor, r) {
  const q = cor.map(v => Math.round(v / 24) * 24), k = q + '|' + r; let s = LARGOS.get(k); if (s) return s; s = Object.assign(document.createElement('canvas'), { width: r * 2, height: r * 2 }); const g = s.getContext('2d'), d = g.createRadialGradient(r, r, 0, r, r, r);
  for (const [p, a] of [[0, 0.5], [0.25, 0.3], [0.6, 0.1], [1, 0]]) d.addColorStop(p, `rgba(${q.map(v => Math.min(255, v))},${a})`); g.fillStyle = d; g.fillRect(0, 0, r * 2, r * 2); LARGOS.set(k, s); return s;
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
  for (const q of casas) { const A = ACESOS[q.tipo], J = q.d.janelas; if (!A && !(J && J.length && noite > 0.05)) continue; const s = q.d.q[0], dens = s.lw ? s.width / s.lw : 1; const h = halo('e:' + q.tipo + (q.fora || ''), () => fazHalo(s, dens, A ? A.parte : 0.6, A ? null : J)); if (h && noite > 0.05) LUZ.fontes.push({ x: q.x + q.w / 2, y: q.pe, cor: h.cor, w: Math.min(14, q.w * 0.3), f: 1 }); poe(h, q.x - PAD, q.y - PAD, A ? A.forca || 1 : noite, q.x); }
  for (const q of LUZ.lista) if (q.nome && !tapado(q.x, q.y)) { const s = arte(q.nome)[0], h = halo('a:' + q.nome, () => fazHalo(s, 2, q.A.parte)); if (h && noite > 0.05) { LUZ.fontes.push({ x: q.x, y: q.y, cor: h.cor, w: Math.min(16, larg(s) * 0.45), f: q.A.forca || 1 }); if (!leve && !q.A.curto) { const g = largo(h.cor, HALO_LARGO.cenario); c.globalAlpha = noite * HALO_LARGO.forca * (q.A.forca || 1); c.drawImage(g, Math.round(q.x - g.width / 2), Math.round(q.y - alto(s) * 0.4 - g.height / 2)); } } poe(h, Math.round(q.x - larg(s) / 2 - PAD), Math.round(q.y - alto(s) - PAD), q.A.forca || 1, q.x * 0.3); }
  if (noite > 0.05 && !leve) for (const q of LUZ.lista) if (q.m && q.x > -30 && q.x < vw + 30 && q.y > -10 && q.y < vh + 40 && !tapado(q.x, q.y)) { const h = haloDaCriatura(q.m, q.v); if (!h) continue; const g = largo(h.cor, HALO_LARGO.criatura); c.save(); semGente(c, q, gente, HALO_LARGO.criatura); c.globalAlpha = noite * HALO_LARGO.forcaCriatura; c.drawImage(g, Math.round(q.x - g.width / 2), Math.round(q.y - 10 - g.height / 2)); c.restore(); LUZ.fontes.push({ x: q.x, y: q.y, cor: h.cor, w: 7, f: 0.9 }); }
  c.restore();
  if (noite > 0.05 && !leve) { const frente = [...gente, ...LUZ.lista.filter(p => p.m)]; c.save(); c.imageSmoothingEnabled = false; for (const q of LUZ.lista) if (q.nome && !q.A.curto && q.s && q.x > -40 && q.x < vw + 40 && q.y > -10 && q.y < vh + 60 && !tapado(q.x, q.y)) acenderPeca(c, q, Math.min(1, noite * CENARIO_ACESO), frente); c.restore(); }
  if (noite > 0.05) for (const q of LUZ.lista) if (q.m && q.s && q.s.width === TAM && q.x > -30 && q.x < vw + 30 && q.y > -10 && q.y < vh + 40 && !tapado(q.x, q.y)) acenderPontos(c, q, Math.min(1, noite * LUZ_VIVA.pontos), gente);
  if (!leve) for (const q of LUZ.lista) if (q.m && q.x > -30 && q.x < vw + 30 && q.y > -10 && q.y < vh + 40 && !tapado(q.x, q.y)) { c.save(); semGente(c, q, gente, 22); haloVivo(c, q.m, q.x, q.y, 0.5, q.v, q.espelho, base * BRILHO.criatura); c.restore(); }
}
