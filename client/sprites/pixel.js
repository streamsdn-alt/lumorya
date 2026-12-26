// Rasterizador de pixel art. Cada sprite é pintado numa grade pequena com "tintas" (letras da paleta);
// depois a grade ganha sombra, luz de borda e contorno, e vira imagem. Prismático = mesma grade, outra paleta.
export const E = (cx, cy, rx, ry) => (x, y) => { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; return dx * dx + dy * dy <= 1; };
export const R = (x0, y0, w, h) => (x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h;
export const P = pts => (x, y) => {   // polígono: ponto dentro, pelo centro do pixel
  let dentro = false; const px = x + .5, py = y + .5;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
};
export const L = (x0, y0, x1, y1, esp = 1) => (x, y) => {   // linha com espessura
  const px = x + .5, py = y + .5, dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - x0 - t * dx, py - y0 - t * dy) <= esp / 2;
};

export class Grade {
  constructor(w = 64, h = 64) { this.w = w; this.h = h; this.tinta = new Array(w * h).fill(null); this.tom = new Int8Array(w * h); }
  // pinta uma forma com uma tinta
  f(forma, tinta) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (forma(x, y)) { const i = y * this.w + x; this.tinta[i] = tinta; this.tom[i] = 0; } return this; }
  // clareia (+) ou escurece (-) o que já está pintado dentro da forma; so = limitar a uma tinta
  // Com `suave` ligado (criaturas), a beira de uma sombra pintada à mão sai pontilhada, para não virar mancha dura.
  t(forma, d, so) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x; if (!this.tinta[i] || so && this.tinta[i] !== so || !forma(x, y)) continue;
      if (this.suave && d < 0 && (x + y) % 2 && !(forma(x - 1, y) && forma(x + 1, y) && forma(x, y - 1) && forma(x, y + 1))) continue;
      this.tom[i] += d;
    }
    return this;
  }
  // apaga o que estiver dentro da forma (furos)
  x(forma) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (forma(x, y)) this.tinta[y * this.w + x] = null; return this; }
  em(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.tinta[y * this.w + x] : null; }
}

// ---------- cor ----------
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
function hsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; }
function rgb([h, s, l]) { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h / 60 % 2 - 1)), m = l - c / 2; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [r, g, b].map(v => Math.round((v + m) * 255)); }
const rumo = (h, alvo, q) => { const d = ((alvo - h + 540) % 360) - 180; return (h + Math.sign(d) * Math.min(Math.abs(d), q) + 360) % 360; };
// rampa de 5 tons a partir de uma cor: sombras puxam para o roxo, luzes para o amarelo (truque clássico de pixel art)
// suave = sombra média mais próxima da cor base (usada nas criaturas: sombra suave, sem degrau duro)
export function rampa(cor, suave) {
  const [h, s, l] = hsl(hex(cor));
  return [
    rgb([rumo(h, 265, 26), Math.min(1, s * 1.05), l * .42]), rgb([rumo(h, 265, suave ? 9 : 14), Math.min(1, s * 1.04), l * (suave ? .81 : .7)]), rgb([h, s, l]),
    rgb([rumo(h, 52, 10), s, l + (1 - l) * .3]), rgb([rumo(h, 52, 16), s * .9, l + (1 - l) * .6]),
  ];
}

// Transforma a grade em pixels RGBA. paleta: { letra: '#cor' } ou { letra: { cor, liso: true } } (liso = sem sombra automática)
export function pintar(g, paleta) {
  const { w, h } = g, out = new Uint8ClampedArray(w * h * 4), ramp = {}, liso = {};
  for (const k in paleta) { const p = paleta[k]; ramp[k] = rampa(p.cor || p, g.suave); liso[k] = !!p.liso; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, k = g.tinta[i]; let c;
    if (k) {
      let tom = g.tom[i];
      if (!liso[k]) {   // luz vem de cima à esquerda
        if (!g.em(x + 1, y + 1) || !g.em(x, y + 2) || !g.em(x + 2, y)) tom -= 1;
        else if (!g.em(x - 1, y - 1) || !g.em(x, y - 2)) tom += 1;
      }
      c = ramp[k][Math.max(0, Math.min(4, tom + 2))];
    } else {   // contorno: pixel vazio encostado no sprite, tingido pela tinta vizinha
      const v = g.em(x, y - 1) || g.em(x - 1, y) || g.em(x + 1, y) || g.em(x, y + 1);
      if (!v) continue; c = ramp[v][0].map(n => Math.round(n * .62));
    }
    out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = 255;
  }
  return out;
}
