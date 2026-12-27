// Feixes de luz (0.8.0): um cone com miolo claro, beira macia, faixas de névoa e poeira que anda dentro dele, para parecer luz no ar.
// O cone é desenhado uma vez numa tela pequena; depois só gira e estica.
import { FEIXE_DO_FAROL as F } from '../../content/luz.js';
import { hash2 } from '../../engine/mundo.js';
const W = 192, H = 96, CONES = new Map(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const ruido = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, k = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), h = (i, j) => hash2(X + i, Y + j, s); return (h(0, 0) * (1 - k) + h(1, 0) * k) * (1 - q) + (h(0, 1) * (1 - k) + h(1, 1) * k) * q; };
// boca: a largura do começo do cone, de 0 a 1 · fase: a névoa de cada quadro
export function cone(cor, boca = 0.05, fase = 0) {
  const k = [cor, boca, fase].join(); let cv = CONES.get(k); if (cv) return cv;
  cv = Object.assign(document.createElement('canvas'), { width: W, height: H }); const c = cv.getContext('2d'), im = c.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x + 0.5) / W, v = (y + 0.5 - H / 2) / (H / 2), meia = boca + (0.94 - boca) * u, q = Math.abs(v) / meia; if (q >= 1) continue;
    const beira = (1 - q * q) ** 1.6, miolo = Math.exp(-q * q * 9) * 0.55, some = (1 - u) ** 1.25 * Math.min(1, u * 14), nevoa = 0.68 + 0.42 * ruido(u * 7 - fase * 1.5, v / meia * 2.2 + 9, 41) + 0.16 * ruido(u * 19 + fase * 3, v / meia * 5 + 3, 57);
    const a = lim((beira * 0.62 + miolo) * some * nevoa, 0, 1), i = (y * W + x) * 4, claro = lim(miolo * (1 - u), 0, 1); for (let n = 0; n < 3; n++) im.data[i + n] = cor[n] + (255 - cor[n]) * claro; im.data[i + 3] = a * 255;
  }
  c.putImageData(im, 0, 0); CONES.set(k, cv); return cv;
}
const FASES = 3;
// o feixe saindo de (x, y): ang em radianos, longe e largo em pixels. A névoa passa de um desenho para o outro sem salto.
export function feixe(c, x, y, ang, longe, largo, cor, forca, tempo, { boca = 0.05, achata = 1, poeira = 10, calmo = false, semente = 0 } = {}) {
  if (forca <= 0.02) return; const t = calmo ? 0 : tempo * 0.35, k = t % 1, n = Math.floor(t);
  c.save(); c.globalCompositeOperation = 'screen'; c.imageSmoothingEnabled = true; c.translate(x, y); if (achata !== 1) c.scale(1, achata); c.rotate(ang);
  for (const [i, a] of [[n % FASES, 1 - k], [(n + 1) % FASES, k]]) { if (a < 0.02) continue; c.globalAlpha = Math.min(1, forca * a); c.drawImage(cone(cor, boca, i), 0, -largo / 2, longe, largo); }
  c.fillStyle = `rgb(${cor.map(v => Math.round(v + (255 - v) * 0.6))})`;
  for (let i = 0; i < poeira; i++) { const v = hash2(i, semente, 7), p = (hash2(i, semente, 3) + (calmo ? 0 : tempo * (0.03 + v * 0.05))) % 1, d = (hash2(i, semente, 5) - 0.5) * largo * 0.8 * p + (calmo ? 0 : Math.sin(tempo * 0.8 + i * 2) * 1.5); c.globalAlpha = forca * 0.75 * Math.sin(p * Math.PI) * (0.4 + 0.6 * v); c.fillRect(p * longe, d, v > 0.6 ? 1.5 : 1, v > 0.6 ? 1.5 : 1); }
  c.restore();
}
// o farol: duas faixas opostas que giram à noite; para quem olha de cima a volta é uma elipse
export function feixeDoFarol(c, casas, noite, tempo, leve, calmo) {
  if (noite <= 0.05) return; for (const q of casas) { if (q.tipo !== 'farol') continue; const [lx, ly] = q.d.clarao, x = q.x + lx, y = q.y + ly, a = calmo ? 0.5 : tempo / F.volta * Math.PI * 2;
    for (const [m, f] of [[0, 1], [Math.PI, 0.8]]) feixe(c, x, y, a + m, F.longe, F.largo, F.cor, F.forca * noite * f, tempo, { boca: 0.1, achata: F.achata, poeira: leve ? 0 : 14, calmo, semente: m ? 5 : 1 }); }
}
