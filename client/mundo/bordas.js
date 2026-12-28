// Contorno suave entre dois chãos (1.20): margens arredondadas com espuma, caminhos e praias sem escadinha.
// Cada tile da beira vira um desenho próprio: em cada pixel, a presença de cada chão é a média dos quatro centros de tile em volta (muda aos poucos), mais um tremido fino.
// Ganha o chão de prioridade maior que somar mais da metade. Onde ganha a água o pixel fica vazio, e a água animada aparece por baixo.
import { CHAO, hash2 } from '../../engine/mundo.js';
const T = 16, DURO = new Set(['ponte', 'deque', 'esteira']), molhado = n => n === 'agua' || n === 'mar' || n === 'lava' || n === 'luz', TAU = Math.PI * 2 / T;
export const EM_3D = { liga: false };   // no 2.5D a água tem um plano próprio: a beira não pinta mar por cima
const PAGINA = 64, MAPAS = new WeakMap(), CELULAS = new Map(); let paginas = [], n = 0, FONTE = null;
function fonte(tiles, nome, v) {   // os pixels de um tile liso do atlas
  FONTE ||= new Map(); const k = nome + v; let d = FONTE.get(k); if (!d) FONTE.set(k, d = tiles.cv.getContext('2d', { willReadFrequently: true }).getImageData(v * T, tiles.pos[nome] * T, T, T).data); return d;
}
const tremido = (x, y) => Math.sin((x + 2 * y) * TAU) * 0.05 + Math.sin((3 * x - y) * TAU) * 0.035 + (hash2(x & 15, y & 15, 71) - 0.5) * 0.07;
function pinta(tiles, viz, v) {   // viz: os nomes dos 9 tiles em volta (linha por linha), já sem os duros
  const nomes = [...new Set(viz)].sort((a, b) => tiles.prioridade(b) - tiles.prioridade(a)), temAgua = nomes.some(molhado), quadros = temAgua ? 3 : 1, i0 = n; n += quadros;
  const terra = nomes.filter(k => !molhado(k)), agua = nomes.filter(molhado);
  const soma = (x, y) => {   // quanto há de cada chão neste ponto
    const s = {}, gx = (x + .5) / T + .5, gy = (y + .5) / T + .5, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
    for (const [a, b, p] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) { const k = viz[Math.min(2, iy + b) * 3 + Math.min(2, ix + a)]; s[k] = (s[k] || 0) + p; }
    return s;
  };
  const vence = (x, y) => { const s = soma(x, y), r = tremido(x, y); let a = 0; for (const k of nomes) { a += s[k] || 0; if (a + r * (molhado(k) ? 0 : 1) > 0.5) return k; } return nomes[nomes.length - 1]; };
  const G = []; for (let y = -4; y <= T; y++) for (let x = -1; x <= T; x++) G[(y + 4) * 18 + x + 1] = vence(x, y); const em = (x, y) => G[(y + 4) * 18 + x + 1];
  for (let q = 0; q < quadros; q++) {
    const im = new ImageData(T, T), d = im.data;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const k = em(x, y), i = (y * T + x) * 4;
      if (molhado(k)) {
        const s = soma(x, y); let t = 0; for (const z of terra) t += s[z] || 0; const longe = (0.5 - t - tremido(x, y)) * T, sombra = !molhado(em(x, y - 1)) || !molhado(em(x, y - 2)) || !molhado(em(x, y - 3));
        const e1 = Math.abs(longe - (2.6 + q * 1.1)) < 0.62, e2 = Math.abs(longe - (5.6 + q * 0.8)) < 0.4 && hash2(x >> 1, y >> 1, 5) > 0.45;
        if (k === 'lava') { if (longe < 1.3 && !sombra) d.set([92, 22, 18, 235], i); else if (e1 || longe < 2.4 && !sombra) d.set([255, 214, 104, 235 - q * 40], i); else if (sombra) d.set([64, 8, 14, 150], i); else if (e2) d.set([255, 232, 150, 120], i); }
        else if (k === 'luz') { if (longe < 1.2 && !sombra) d.set([84, 52, 150, 235], i); else if (e1 || longe < 2.4 && !sombra) d.set([255, 246, 255, 240 - q * 45], i); else if (sombra) d.set([58, 30, 120, 150], i); else if (e2) d.set([255, 250, 214, 150], i); }
        else if (e1) d.set([244, 252, 255, 205 - q * 45], i); else if (sombra) d.set([8, 30, 80, 74], i); else if (e2) d.set([244, 252, 255, 85], i); else if (!EM_3D.liga && k === 'mar' && agua.length > 1) { const f = fonte(tiles, k, v); d.set([f[i], f[i + 1], f[i + 2], 255], i); }
      } else {
        const f = fonte(tiles, k, v), beira = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const z = em(x + a, y + b); return z !== k && tiles.prioridade(z) < tiles.prioridade(k); }), m = beira ? 0.72 : 1;
        d.set([f[i] * m, f[i + 1] * m, f[i + 2] * (beira ? 0.78 : 1), 255], i);
      }
    }
    const c = i0 + q, p = Math.floor(c / (PAGINA * 32)); paginas[p] ||= Object.assign(document.createElement('canvas'), { width: PAGINA * T, height: 32 * T }); paginas[p].getContext('2d').putImageData(im, (c % PAGINA) * T, (Math.floor(c / PAGINA) % 32) * T);
  }
  return { i0, quadros, base: agua.length ? agua[agua.length - 1] : null };
}
export const esquecerBordas = m => MAPAS.delete(m);   // a maré mudou o chão: as beiras são refeitas
// o desenho da beira neste tile: null se ele é igual a todos os vizinhos
export function bordaDe(m, tiles, x, y) {
  let q = MAPAS.get(m); if (!q) MAPAS.set(m, q = new Array(m.w * m.h)); const i = y * m.w + x; let b = q[i]; if (b !== undefined) return b;
  const eu = CHAO[m.chao[i]], viz = []; let igual = true;
  if (!DURO.has(eu)) for (let b2 = -1; b2 <= 1; b2++) for (let a = -1; a <= 1; a++) { const nx = x + a, ny = y + b2; let k = nx < 0 || ny < 0 || nx >= m.w || ny >= m.h ? eu : CHAO[m.chao[ny * m.w + nx]]; if (DURO.has(k)) k = eu; if (k !== eu) igual = false; viz.push(k); }
  if (igual) return q[i] = null;
  const v = Math.floor(hash2(x, y, 3) * 2), k = viz.join() + v; b = CELULAS.get(k); if (!b) CELULAS.set(k, b = pinta(tiles, viz, v)); return q[i] = b;
}
// prepara as beiras que estão quase entrando na tela, só um pouco por quadro: andar nunca engasga
export function adiantar(m, tiles, x0, y0, x1, y1) {
  const t0 = performance.now(), q = MAPAS.get(m), M = 5; if (!q) return;
  for (let y = Math.max(0, y0 - M); y <= Math.min(m.h - 1, y1 + M); y++) for (let x = Math.max(0, x0 - M); x <= Math.min(m.w - 1, x1 + M); x++) if (q[y * m.w + x] === undefined && bordaDe(m, tiles, x, y) && performance.now() - t0 > 2) return;
}
export function desenharBorda(c, b, quadro, px, py) { const i = b.i0 + (b.quadros > 1 ? quadro : 0); c.drawImage(paginas[Math.floor(i / (PAGINA * 32))], (i % PAGINA) * T, (Math.floor(i / PAGINA) % 32) * T, T, T, px, py, T, T); }
