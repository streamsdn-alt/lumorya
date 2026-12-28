// Os volumes do cenário: casas, torres, árvores, pedras e muros. A frente é sempre a arte do jogo; laterais, fundos, topos e espessuras são modelados aqui,
// com textura própria tirada da paleta da peça, para nenhum lado ficar esticado ou furado.
import { THREE, nova, tex, veste } from './base.js';
import { CAMERA } from '../../content/cena.js';
const U = 32, E = CAMERA.emPe, S = Math.sin(CAMERA.inclina), C = Math.cos(CAMERA.inclina);          // U: pontos do desenho por tile
export const noite = [];                                                                              // materiais com janela ou lâmpada: acendem com a hora
export const corta = (s, x, y, w, h) => { const c = nova(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); c.getContext('2d').drawImage(s, x, y, w, h, 0, 0, c.width, c.height); return c; };
export const mat = (cv, o = {}, v = {}) => veste(new THREE.MeshLambertMaterial({ map: cv.isTexture ? cv : tex(cv), alphaTest: 0.5, side: THREE.DoubleSide, ...o }), { pe: true, ...v });
const dados = s => s.getContext('2d').getImageData(0, 0, s.width, s.height).data;
export function painel(p, mt, uv = [[0, 1], [1, 1], [1, 0], [0, 0]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv.flat(), 2)); g.setIndex([0, 3, 1, 1, 3, 2]); g.computeVertexNormals(); return new THREE.Mesh(g, mt); }

// ---------- paletas e texturas feitas ----------
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), css = c => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v))))})`, mais = (c, k) => c.map(v => v * k), VIO = [52, 34, 74];
const sombra = (c, k) => c.map((v, i) => v + (VIO[i] - v) * k);                                       // a sombra da casa é sempre violeta, nunca cinza
const sorte = (x, y, s = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 2246822519); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const TEXTURAS = {
  tabuas(w, h, cor) { const c = nova(w, h), g = c.getContext('2d'), b = hex(cor); for (let x = 0, i = 0; x < w; x += 9, i++) { g.fillStyle = css(mais(b, 0.92 + sorte(i, 1) * 0.16)); g.fillRect(x, 0, 9, h); g.fillStyle = css(sombra(b, 0.42)); g.fillRect(x, 0, 1, h); g.fillStyle = css(mais(b, 1.13)); g.fillRect(x + 1, 0, 1, h); for (let k = 0; k < h / 22; k++) { g.fillStyle = css(sombra(b, 0.2)); g.fillRect(x + 3 + Math.floor(sorte(i, k, 3) * 4), Math.floor(sorte(i, k, 5) * h), 1, 4 + Math.floor(sorte(i, k, 6) * 7)); } } return c; },
  reboco(w, h, cor, viga) { const c = nova(w, h), g = c.getContext('2d'), b = hex(cor), v = hex(viga); g.fillStyle = cor; g.fillRect(0, 0, w, h); for (let k = 0; k < w * h / 110; k++) { g.fillStyle = css(sorte(k, 2) > 0.5 ? mais(b, 1.05) : sombra(b, 0.09)); g.fillRect(Math.floor(sorte(k, 3) * w), Math.floor(sorte(k, 4) * h), 2 + Math.floor(sorte(k, 5) * 4), 1); } const V = (x, y, a, d) => { g.fillStyle = css(sombra(v, 0.35)); g.fillRect(x, y, a, d); g.fillStyle = viga; g.fillRect(x + 1, y + 1, a - 2, d - 2); g.fillStyle = css(mais(v, 1.2)); g.fillRect(x + 1, y + 1, a > d ? a - 2 : 1, a > d ? 1 : d - 2); }; V(0, 0, 7, h); V(w - 7, 0, 7, h); V(Math.floor(w / 2) - 3, 0, 6, h); V(0, 0, w, 6); V(0, Math.floor(h * 0.62), w, 6); return c; },
  pedras(w, h, cor) { const c = nova(w, h), g = c.getContext('2d'), b = hex(cor); g.fillStyle = css(sombra(b, 0.5)); g.fillRect(0, 0, w, h); for (let y = 0, l = 0; y < h; y += 8, l++) for (let x = -(l % 2) * 7, i = 0; x < w; i++) { const a = 10 + Math.floor(sorte(i, l, 9) * 7), k = 0.86 + sorte(i, l, 4) * 0.26; g.fillStyle = css(mais(b, k)); g.fillRect(x + 1, y + 1, a - 1, 6); g.fillStyle = css(mais(b, k * 1.14)); g.fillRect(x + 1, y + 1, a - 2, 1); g.fillStyle = css(sombra(mais(b, k), 0.25)); g.fillRect(x + 1, y + 6, a - 1, 1); x += a; } return c; },
  telhas(w, h, cor) { const c = nova(w, h), g = c.getContext('2d'), b = hex(cor); for (let y = 0, l = 0; y < h; y += 9, l++) for (let x = -(l % 2) * 6, i = 0; x < w; x += 12, i++) { const k = 0.9 + sorte(i, l, 2) * 0.2; g.fillStyle = css(mais(b, k)); g.fillRect(x, y, 12, 9); g.fillStyle = css(mais(b, k * 1.16)); g.fillRect(x + 1, y + 1, 10, 1); g.fillStyle = css(sombra(b, 0.45)); g.fillRect(x, y + 8, 12, 1); g.fillRect(x + 11, y, 1, 9); } return c; },
};
const FEITAS = new Map(); export function feita(tipo, w, h, ...cores) { const k = [tipo, w, h, ...cores].join(); let m = FEITAS.get(k); if (!m) { const cv = TEXTURAS[tipo](w, h, ...cores); m = mat(cv); FEITAS.set(k, m); } return m; }
export function bloco(w, h, d, mt, topo) { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return new THREE.Mesh(g, topo ? [mt, mt, topo, topo, mt, mt] : mt); }

export const sombras = o => { o.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); return o; };

// ---------- relevo ----------
// As artes das torres, árvores, pedras e casas de esquina já trazem o topo e os lados desenhados. Aqui a superfície delas ganha profundidade na direção da câmera:
// de frente o desenho fica igual, ponto por ponto; o sol, a sombra e o movimento da câmera mostram o volume. Nada é esticado para trás do contorno.
// quina: [x da esquina, quanto recua à esquerda, à direita] em partes da largura · deita: altura da borda, em pontos, de uma peça baixa e redonda que se vê de cima · fundo: quanto o volume recua, em tiles · t: a profundidade de cada ponto, dada por quem chama
export function relevo(s, dens = U, o = {}) {
  const W = s.width, H = s.height, d = dados(s), p = Math.max(2, Math.round(Math.max(W, H) / (o.malha || 34))), nx = Math.ceil(W / p), ny = Math.ceil(H / p), D = new Float32Array((W + 2) * (H + 2)), L = W + 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 128) D[(y + 1) * L + x + 1] = 1e4;
  for (let y = 1; y <= H; y++) for (let x = 1; x <= W; x++) { const i = y * L + x; D[i] = Math.min(D[i], D[i - 1] + 1, D[i - L] + 1, D[i - L - 1] + 1.41, D[i - L + 1] + 1.41); }
  for (let y = H; y >= 1; y--) for (let x = W; x >= 1; x--) { const i = y * L + x; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + L] + 1, D[i + L + 1] + 1.41, D[i + L - 1] + 1.41); }
  let mx = 1; for (const v of D) if (v > mx) mx = v; const R = Math.min(mx, o.raio || 1e4), B = o.fundo ?? Math.min(1.5, R / dens * 0.95), pos = [], uv = [], no = [], idx = [], n = nx + 1, ix = new Int32Array(n * (ny + 1)).fill(-1), T = new Float32Array(n * (ny + 1));
  const em = (x, y) => D[Math.max(0, Math.min(H + 1, y + 1)) * L + Math.max(0, Math.min(W + 1, x + 1))];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x = Math.min(W, i * p), y = Math.min(H, j * p), Y = (H - y) / dens * E; let t;
    if (o.t) t = o.t(x, y); else if (o.deita != null) t = -Math.max(0, Y - o.deita / dens * E) / S; else if (o.quina) { const [q, a, b] = o.quina, k = x / W - q; t = k < 0 ? k / q * a : -k / (1 - q) * b; } else { const u = Math.min(1, em(x, y) / R); t = B * (Math.sqrt(1 - (1 - u) * (1 - u)) - 1); }
    T[j * n + i] = o.t ? t : Math.max(t, -Y * (o.deita != null ? 1 : 0.85) / S);
  }
  if (!o.t && o.deita == null && !o.quina) { const q = T.slice(); for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const k = j * n + i; T[k] = Math.max((q[k] * 2 + q[k - 1] + q[k + 1] + q[k - n] + q[k + n]) / 6, -(H - Math.min(H, j * p)) / dens * E * 0.85 / S); } }
  // 0.24.0: a peça assenta no chão. Onde o contorno de baixo sobe (os lados de uma pedra, a perna de trás de um arco), a coluna recua na direção da câmera até tocar o chão: de frente o desenho é o mesmo, e nada fica no ar
  if (!o.t && o.deita == null && !o.quina && !o.solto) {
    const pe = baseDe(s), S2 = Array.from({ length: n }, (_, i) => pe[Math.min(W - 1, i * p)] / dens * E); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * n + i, Y = (H - Math.min(H, j * p)) / dens * E; T[k] = Math.max(T[k] - S2[i] / S, -Y / S); }
  }
  const v = (i, j) => { const k = j * n + i; if (ix[k] < 0) { ix[k] = pos.length / 3; const x = Math.min(W, i * p), y = Math.min(H, j * p), t = T[k]; pos.push((x - W / 2) / dens, Math.max(o.t ? -9 : 0.02, (H - y) / dens * E + t * S), t * C); uv.push(x / W, 1 - y / H); } return ix[k]; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let tem = false; for (let y = j * p; y < Math.min(H, j * p + p) && !tem; y++) for (let x = i * p; x < Math.min(W, i * p + p); x++) if (d[(y * W + x) * 4 + 3] > 128) { tem = true; break; } if (tem) { const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), e = v(i + 1, j + 1); idx.push(a, c, b, b, c, e); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal, f = o.luz ?? 0.6; for (let i = 0; i < N.count; i++) { const a = N.getX(i) * f, b = N.getY(i) * f + 0.5, c = N.getZ(i) * f + 0.4, m = Math.hypot(a, b, c); N.setXYZ(i, a / m, b / m, c / m); } return g;
}
// quanto o contorno de baixo sobe em cada coluna, em pontos. Só conta o que está perto do chão: copa, arco e beiral herdam a altura do pé mais próximo
const BASES = new WeakMap();
export function baseDe(s) {
  let r = BASES.get(s); if (r) return r; const W = s.width, H = s.height, d = dados(s), lim = Math.min(H * 0.34, 30), v = new Float32Array(W).fill(-1); for (let x = 0; x < W; x++) for (let y = H - 1; y >= 0; y--) if (d[(y * W + x) * 4 + 3] > 128) { if (H - 1 - y <= lim) v[x] = H - 1 - y; break; }
  r = new Float32Array(W); let tem = false; for (const q of v) if (q >= 0) tem = true; if (tem) for (let x = 0; x < W; x++) { let a = x, b = x; while (a >= 0 && v[a] < 0) a--; while (b < W && v[b] < 0) b++; r[x] = a < 0 ? v[b] : b >= W ? v[a] : a === b ? v[x] : v[a] + (v[b] - v[a]) * (x - a) / (b - a); }
  const q = r.slice(); for (let x = 0; x < W; x++) { let t = 0, c = 0; for (let k = -3; k <= 3; k++) if (x + k >= 0 && x + k < W) { t += q[x + k]; c++; } r[x] = Math.min(q[x] + 1, t / c); } BASES.set(s, r); return r;
}
// onde a peça encosta no chão: [meio, meia largura, quanto o apoio recua], em tiles. Um arco tem dois apoios; uma pedra, um só
const APOIOS = new WeakMap();
export function apoiosDe(s, dens) {
  let r = APOIOS.get(s); if (r) return r; const W = s.width, H = s.height, d = dados(s), lim = Math.min(H * 0.3, 26); r = []; let a = -1, soma = 0;
  for (let x = 0; x <= W; x++) { let y = H; if (x < W) { y = H - 1; while (y >= 0 && d[(y * W + x) * 4 + 3] <= 128) y--; } const toca = x < W && H - 1 - y <= lim; if (toca) { if (a < 0) { a = x; soma = 0; } soma += H - 1 - y; } else if (a >= 0) { const n = x - a; if (n >= Math.max(3, W * 0.05)) r.push([((a + x) / 2 - W / 2) / dens, n / 2 / dens, soma / n / dens * E / S * C]); a = -1; } }
  APOIOS.set(s, r); return r;
}
// uma folha de desenho em pé, para capim e flor
export function folha(s, dens = U) { const g = new THREE.PlaneGeometry(s.width / dens, s.height / dens * E); g.translate(0, s.height / dens * E / 2, 0); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.78, 0.62); return g; }
