// 0.18.0: manchas largas de tom no chão e na água, névoa e sombra de nuvem, todas com FastNoise Lite (client/vendor). Só desenho.
// O chão é calculado em pedaços de 256 pixels do mundo, guardados; a névoa e as nuvens são uma imagem que se emenda e desliza. Por quadro são poucas cópias de imagem.
import FastNoiseLite from '../vendor/fastnoise-lite.js';
import { TERRENO as TR, LISOS, SUAVES, SUAVE, NEVOA as NV, NUVENS as NU } from '../../content/natureza.js';
import { CHAO } from '../../engine/mundo.js';
const T = 16, P = 2, LADO = 256, N = LADO / P, GUARDA = 40, F = FastNoiseLite, tela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export function gerador(semente, freq, oitavas = 3) { const n = new F(semente); n.SetNoiseType(F.NoiseType.OpenSimplex2); n.SetFrequency(freq); n.SetFractalType(F.FractalType.FBm); n.SetFractalOctaves(oitavas); return n; }
// as contas são feitas aos poucos, linha a linha, para o jogo não engasgar ao chegar num lugar novo: no máximo FATIA milissegundos por quadro
const FATIA = 2, fila = []; function trabalhar() { const ate = performance.now() + FATIA; while (fila.length && performance.now() < ate) { const q = fila[0]; if (q.faz.next().done) { q.pronto = true; fila.shift(); } } }
let base = null, torce = null; const liga = () => { if (!base) { base = gerador(TR.semente, TR.freq); torce = gerador(TR.semente + 1, TR.freq * 1.7, 2); } };
// tom do chão num ponto do mapa: -2 (bem escuro) a 2 (bem claro); quase sempre 0. As beiras são tortas porque o ponto lido é empurrado por outro ruído.
const bruto = (x, y) => { liga(); const a = torce.GetNoise(x, y) * TR.torce, b = torce.GetNoise(x + 900, y - 400) * TR.torce; return base.GetNoise(x + a, y + b); };
const nivel = v => { const k = Math.abs(v); return k < TR.corte ? 0 : Math.sign(v) * (k < TR.forte ? 1 : 2); };
export const tom = (x, y) => nivel(bruto(x, y));
const PESO = new Map([...LISOS.map(k => [k, 0]), ...SUAVES.map(k => [k, SUAVE])]), pesoDe = n => PESO.get(n) ?? (n.startsWith('trilha_') ? SUAVE : 1);
const molhado = n => n === 'agua' || n === 'mar', pedacos = new Map();
function assina(m, cx, cy) { let s = 7; const q = LADO / T; for (let y = cy * q; y < (cy + 1) * q; y++) for (let x = cx * q; x < (cx + 1) * q; x++) if (x < m.w && y < m.h) s = (s * 31 + m.chao[y * m.w + x]) | 0; return s; }
function pedaco(m, cx, cy, agora) {
  const k = cx + ',' + cy; let g = pedacos.get(m); if (!g) { pedacos.clear(); pedacos.set(m, g = new Map()); }   // só o mapa em que se está
  let e = g.get(k); if (e && agora - e.visto < 3 && agora >= e.visto) return e; const s = assina(m, cx, cy); if (e && e.s === s) { e.visto = agora; g.delete(k); g.set(k, e); return e; }   // a maré muda o chão: confere de tempos em tempos
  if (e && !e.pronto) { const i = fila.indexOf(e); if (i >= 0) fila.splice(i, 1); }
  const cv = tela(N, N), novo = { cv, s, visto: agora, a: e ? e.a : 0, pronto: false }; novo.faz = pintaPedaco(m, cx, cy, cv); fila.push(novo); g.set(k, novo); if (g.size > GUARDA) g.delete(g.keys().next().value); return novo;
}
const G = 8, NG = LADO / G + 1, cores = t => { const l = q => [...q[0].split(',').map(Number), q[1] * 255]; return [l(t.escuro), l(t.claro)]; }, COR = [cores(TR.chao), cores(TR.agua)];
function* pintaPedaco(m, cx, cy, cv) {   // o ruído é lido de 8 em 8 pixels e interpolado; o peso (chão liso ou não), por tile
  const c = cv.getContext('2d'), im = c.createImageData(N, N), D = im.data, g = new Float32Array(NG * NG), q = LADO / T, W = q + 2, pesos = new Float32Array(W * W), agua = new Uint8Array(W * W);
  for (let y = 0; y < NG; y++) { for (let x = 0; x < NG; x++) g[y * NG + x] = bruto(cx * LADO + x * G, cy * LADO + y * G); if (y % 4 === 3) yield; }
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const n = CHAO[m.chao[Math.max(0, Math.min(m.h - 1, cy * q + y - 1)) * m.w + Math.max(0, Math.min(m.w - 1, cx * q + x - 1))]]; pesos[y * W + x] = pesoDe(n); agua[y * W + x] = molhado(n) ? 1 : 0; }
  for (let y = 0; y < N; y++) {
    if (y % 16 === 0) yield; const py = y * P, gy = py / G, Y = Math.floor(gy), b = gy - Y, ty = py / T + 0.5, TY = Math.floor(ty), tb = ty - TY, la = (Math.floor(py / T) + 1) * W + 1;
    for (let x = 0; x < N; x++) {
      const px = x * P, gx = px / G, X = Math.floor(gx), a = gx - X, i = Y * NG + X, v = nivel((g[i] * (1 - a) + g[i + 1] * a) * (1 - b) + (g[i + NG] * (1 - a) + g[i + NG + 1] * a) * b); if (!v) continue;
      const tx = px / T + 0.5, TX = Math.floor(tx), ta = tx - TX, k = TY * W + TX, p = (pesos[k] * (1 - ta) + pesos[k + 1] * ta) * (1 - tb) + (pesos[k + W] * (1 - ta) + pesos[k + W + 1] * ta) * tb; if (p <= 0) continue;
      const C = COR[agua[la + Math.floor(px / T)]][v > 0 ? 1 : 0], o = (y * N + x) * 4; D[o] = C[0]; D[o + 1] = C[1]; D[o + 2] = C[2]; D[o + 3] = C[3] * p * (v === 2 || v === -2 ? 1 : 0.55);
    }
  }
  c.putImageData(im, 0, 0);
}
// 2.5D: a mancha de um pedaço de 256 pixels, feita aos poucos por quem pede (client/tres/chao.js); devolve a imagem no fim
export function* manchas(m, cx, cy) { const cv = tela(N, N); yield* pintaPedaco(m, cx, cy, cv); return cv; }
export function terreno(c, m, cam, vw, vh, tempo) {
  trabalhar();
  const x0 = Math.max(0, Math.floor(cam.x / LADO)), y0 = Math.max(0, Math.floor(cam.y / LADO)), x1 = Math.min(Math.ceil(m.w * T / LADO) - 1, Math.floor((cam.x + vw) / LADO)), y1 = Math.min(Math.ceil(m.h * T / LADO) - 1, Math.floor((cam.y + vh) / LADO));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const e = pedaco(m, x, y, tempo); if (!e.pronto) continue; if (e.nasceu == null || e.nasceu > tempo) e.nasceu = tempo - e.a / 1.6; e.a = Math.min(1, (tempo - e.nasceu) * 1.6); c.globalAlpha = e.a; c.drawImage(e.cv, x * LADO - Math.round(cam.x), y * LADO - Math.round(cam.y), LADO, LADO); }
  c.globalAlpha = 1;
}
// uma imagem de ruído que se emenda dos quatro lados: cada ponto mistura a leitura dele com a do lado oposto. valor(v) devolve a transparência, de 0 a 1
export function* emendar(semente, freq, lado, valor, passo = P) {
  const n = gerador(semente, freq), L = lado / passo, o = new Float32Array(L * L), suave = t => t * t * (3 - 2 * t);
  for (let y = 0; y < L; y++) { if (y % 2 === 0) yield; for (let x = 0; x < L; x++) { const X = x * passo, Y = y * passo, a = suave(x / L), b = suave(y / L), g = (p, q) => n.GetNoise(p, q), v = (g(X, Y) * (1 - a) + g(X - lado, Y) * a) * (1 - b) + (g(X, Y - lado) * (1 - a) + g(X - lado, Y - lado) * a) * b; o[y * L + x] = valor(v / Math.sqrt((a * a + (1 - a) * (1 - a)) * (b * b + (1 - b) * (1 - b)))); } }
  return { L, o };
}
export function emendado(...a) { const g = emendar(...a); for (;;) { const r = g.next(); if (r.done) return r.value; } }
const imagens = new Map();
// devolve a imagem quando ela estiver pronta; até lá, null
function imagem(k, cor, R) { let e = imagens.get(k); if (!e) { e = { pronto: false }; e.faz = pintaImagem(e, cor, R()); fila.unshift(e); imagens.set(k, e); } return e.pronto ? e.cv : null; }
function* pintaImagem(e, cor, faz) { const { L, o } = yield* faz, [r, g, b] = cor.split(',').map(Number), cv = tela(L, L), c = cv.getContext('2d'), im = c.createImageData(L, L); for (let i = 0; i < o.length; i++) { im.data[i * 4] = r; im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = o[i] * 255; } c.putImageData(im, 0, 0); e.cv = cv; }
const volta = (v, n) => ((v % n) + n) % n;
function ladrilha(c, cv, lado, x, y, vw, vh) { for (let b = Math.round(volta(y, lado)) - lado; b < vh; b += lado) for (let a = Math.round(volta(x, lado)) - lado; a < vw; a += lado) if (a + lado > 0 && b + lado > 0) c.drawImage(cv, a, b, lado, lado); }
const degraus = (v, n) => Math.round(Math.max(0, Math.min(1, v)) * n) / n;   // poucos tons, como o resto do desenho
export function nevoa(c, vw, vh, cam, tempo, cor, f, leve) {
  c.save(); c.globalAlpha = 1; c.fillStyle = `rgba(${cor},${(NV.veu * f).toFixed(3)})`; c.fillRect(0, 0, vw, vh); const cv = imagem('nevoa' + cor, cor, () => emendar(NV.semente, NV.freq, NV.lado, v => degraus((v + 0.12) * 1.5, 6)));
  if (cv) for (const q of leve ? NV.camadas.slice(0, 1) : NV.camadas) { c.globalAlpha = q.forca * f; ladrilha(c, cv, NV.lado, tempo * q.vx - cam.x * q.prof, tempo * q.vy - cam.y * q.prof, vw, vh); }
  c.restore();
}
let vista = 0, antes = 0;   // entra e sai devagar: na cidade o chão fica limpo
export function nuvens(c, vw, vh, cam, tempo, alvo) {
  const dt = Math.max(0, Math.min(1, tempo - antes)); antes = tempo; vista += Math.max(-dt / 3, Math.min(dt / 3, Math.max(0, alvo) - vista)); const f = vista;
  if (f <= 0.02) return; const cv = imagem('nuvens', NU.cor, () => emendar(NU.semente, NU.freq, NU.lado, v => degraus((v - NU.corte) * 7, 3), 4)); if (!cv) return;
  c.save(); c.globalAlpha = NU.forca * f; ladrilha(c, cv, NU.lado, tempo * NU.vx - cam.x, tempo * NU.vy - cam.y, vw, vh); c.restore();
}
