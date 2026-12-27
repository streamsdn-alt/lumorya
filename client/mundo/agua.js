// A luz na água (0.15.0): o que está aceso perto da margem deixa um rastro colorido que ondula, e a superfície cintila no entardecer e à noite.
// Só desenho, somado por cima da cena pronta. Os valores ficam em content/luz.js (AGUA).
import { AGUA } from '../../content/luz.js';
import { CHAO, hash2 } from '../../engine/mundo.js';
const T = 16, molhado = (m, x, y) => { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return false; const n = CHAO[m.chao[y * m.w + x]]; return n === 'agua' || n === 'mar'; };
// em que linha do mapa começa a água logo abaixo de uma luz (ou -1): só vale até AGUA.alcance tiles
export function aguaAbaixo(m, tx, ty) { for (let k = 0; k <= AGUA.alcance; k++) if (molhado(m, tx, ty + k)) return ty + k; return -1; }
// fontes: [{ x, y, cor: [r, g, b], w, f }] em coordenadas da tela (o pé da luz)
export function luzesNaAgua(c, m, cam, noite, tempo, fontes, calmo) {
  if (noite <= 0.05 || !fontes.length) return; const ox = Math.round(cam.x), oy = Math.round(cam.y), t = calmo ? 0 : tempo; let n = 0;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const q of fontes) {
    const wx = q.x + ox, ty = aguaAbaixo(m, Math.floor(wx / T), Math.floor((q.y + oy - 1) / T)); if (ty < 0) continue; if (++n > AGUA.max) break;
    const y0 = ty * T + 4, longe = 1 - (ty * T - (q.y + oy)) / (AGUA.alcance * T + T), L = Math.round(AGUA.comprido * (0.6 + 0.4 * longe)); c.fillStyle = `rgb(${q.cor})`;
    for (let k = 0; k < L; k += 2) {
      const p = k / L, larg = Math.max(1, Math.round(q.w * (0.35 + 0.65 * Math.abs(Math.sin(k * 0.55 - t * 2.1 + wx * 0.2))) * (1 - p * 0.45))), x = Math.round(wx + Math.sin(k * 0.4 + t * 1.7 + wx) * (1 + p * 2) - larg / 2), y = y0 + k;
      if (!molhado(m, Math.floor(x / T), Math.floor(y / T)) || !molhado(m, Math.floor((x + larg - 1) / T), Math.floor(y / T))) continue;
      c.globalAlpha = Math.min(1, AGUA.forca * noite * (q.f || 1) * longe * (1 - p) * (k % 4 ? 0.6 : 1)); c.fillRect(x - ox, y - oy, larg, 2);
    }
  }
  c.restore();
}
// riscos curtos que acendem e somem: dourados no entardecer, prateados à noite
export function cintilar(c, m, cam, vw, vh, noite, tarde, tempo, calmo) {
  const k = Math.max(noite, tarde); if (k <= 0.05 || calmo) return; const ox = Math.round(cam.x), oy = Math.round(cam.y), cor = noite >= tarde ? AGUA.luar : AGUA.poente;
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgb(${cor})`;
  for (let y = Math.floor(oy / T); y <= (oy + vh) / T; y++) for (let x = Math.floor(ox / T); x <= (ox + vw) / T; x++) {
    const r = hash2(x, y, 211); if (r > AGUA.quantos || !molhado(m, x, y) || !molhado(m, x, y - 1)) continue;
    const v = Math.sin(tempo * (0.9 + r * 6) + r * 400); if (v < 0.35) continue; const w = 2 + Math.round((v - 0.35) * 6);
    c.globalAlpha = AGUA.brilho * k * (v - 0.35) / 0.65; c.fillRect(x * T - ox + 8 + Math.round(hash2(x, y, 212) * 6 - 3) - (w >> 1), y * T - oy + Math.round(hash2(x, y, 213) * 13) + 1, w, 1);
  }
  c.restore();
}
