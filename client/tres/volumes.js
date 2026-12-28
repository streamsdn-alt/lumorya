// Os volumes do cenário: casas, torres, árvores, pedras e muros. A frente é sempre a arte do jogo; laterais, fundos, topos e espessuras são modelados aqui,
// com textura própria tirada da paleta da peça, para nenhum lado ficar esticado ou furado.
import { THREE, nova, tex, veste } from './base.js';
import { CAMERA } from '../../content/cena.js';
const U = 32, E = CAMERA.emPe, S = Math.sin(CAMERA.inclina), C = Math.cos(CAMERA.inclina);          // U: pontos do desenho por tile
export const noite = [];                                                                              // materiais com janela ou lâmpada: acendem com a hora
export const corta = (s, x, y, w, h) => { const c = nova(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); c.getContext('2d').drawImage(s, x, y, w, h, 0, 0, c.width, c.height); return c; };
export const mat = (cv, o = {}, v = {}) => veste(new THREE.MeshLambertMaterial({ map: cv.isTexture ? cv : tex(cv), alphaTest: 0.5, side: THREE.DoubleSide, ...o }), { pe: true, ...v });
const dados = s => s.getContext('2d').getImageData(0, 0, s.width, s.height).data;
// preenche o vazio de cada linha com a cor vizinha (sem o contorno escuro), para a pele do volume nunca furar
export function cheio(s, beira = 3) {
  const W = s.width, H = s.height, c = nova(W, H), g = c.getContext('2d'); g.drawImage(s, 0, 0); const im = g.getImageData(0, 0, W, H), d = im.data; let ul = null;
  for (let y = 0; y < H; y++) { let a = -1, b = -1; for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 128) { if (a < 0) a = x; b = x; } if (a < 0) { if (ul) d.set(ul, y * W * 4); continue; } const p = Math.min(b, a + beira), q = Math.max(a, b - beira); for (let x = 0; x < W; x++) if (x < p || x > q || d[(y * W + x) * 4 + 3] < 128) { const k = (y * W + (x < p ? p : x > q ? q : p)) * 4, i = (y * W + x) * 4; d[i] = d[k]; d[i + 1] = d[k + 1]; d[i + 2] = d[k + 2]; d[i + 3] = 255; } ul = d.slice(y * W * 4, (y + 1) * W * 4); }
  g.putImageData(im, 0, 0); return c;
}
export function acesa(s, janelas, dx = 0, dy = 0, w = s.width, h = s.height, dens = 2) { const c = nova(w, h), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (const [x, y, a, b] of janelas) { g.globalCompositeOperation = 'source-over'; g.drawImage(s, x * dens, y * dens, a * dens, b * dens, x * dens - dx, y * dens - dy, a * dens, b * dens); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(210,140,50,.5)'; g.fillRect(x * dens - dx, y * dens - dy, a * dens, b * dens); } return tex(c); }
const comLuz = (cv, mapa, v) => { const m = mat(cv, { emissiveMap: mapa, emissive: '#ffffff', emissiveIntensity: 0 }, v); noite.push(m); return m; };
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

// ---------- casas ----------
// medidas lidas dos desenhos, em pontos. lado: [textura, cor, viga]
export const CASAS3 = {
  loja: { beira: 70, toldo: 105, corpo: [10, 168], lado: ['reboco', '#ecdcb8', '#7a4a2c'], telha: '#4fae5a', jan: [[13, 56, 11, 18], [66, 56, 11, 18]] },
  mercado: { beira: 82, corpo: [11, 180], lado: ['reboco', '#8a2b4a', '#7a4a2c'], telha: '#6a3f98', jan: [[15, 54, 14, 18], [66, 54, 14, 18]] },
  oficina: { beira: 90, corpo: [12, 161], empena: [86, 3, 0, 173], lado: ['reboco', '#c0902e', '#6b4426'], chamine: [18, 46], telha: '#c9713a', jan: [[12, 47, 16, 14], [58, 47, 16, 14]] },
  atelie: { beira: 110, corpo: [22, 157], lado: ['reboco', '#f3e2cc', '#9a78b4'], teto: [17, 36, 26, 70], telha: '#dc7c9c', frente: [90, 42, 50, 129], jan: [[15, 65, 8, 13], [65, 65, 8, 13], [39, 34, 11, 14]] },
  moveis: { beira: 111, corpo: [22, 157], lado: ['tabuas', '#b87a48'], teto: [17, 37, 26, 70], telha: '#4c7a4e', frente: [88, 38, 46, 130], jan: [[65, 64, 8, 14], [40, 34, 9, 13]] },
};
// as casas da Rua: a casinha tem a empena na frente; a casona, o telhado deitado com uma frente alta no meio
Object.assign(CASAS3, {
  casinha: { beira: 88, corpo: [18, 124], empena: [70, 30, 12, 130], lado: ['tabuas', '#d8b48a'], telha: '#5b7fc0', jan: [[17, 48, 8, 8], [46, 48, 8, 8]] },
  casona: { beira: 84, corpo: [16, 164], lado: ['tabuas', '#d8b48a'], telha: '#5b7fc0', jan: [[19, 48, 10, 8], [62, 48, 10, 8]] },
});
const FUNDO = 3.1;
export function casa(tipo, d) {
  const q = CASAS3[tipo], s = d.q[0], W = s.width, H = s.height, g = new THREE.Group(), v = p => p / U * E, X = x => (x - d.eixo * 2) / U, Hp = v(H - q.beira), F = FUNDO, a = X(q.corpo[0]), b = X(q.corpo[1]), larg = b - a, [tl, ...cs] = q.lado;
  const pL = feita(tl, 96, 72, ...cs), pT = feita('telhas', 96, 72, q.telha), pP = feita('pedras', 128, 16, '#a79c92'), parede = comLuz(corta(s, 0, q.beira, W, H - q.beira), acesa(s, q.jan, 0, q.beira, W, H - q.beira));
  g.add(painel([[X(0), Hp, 0.03], [X(W), Hp, 0.03], [X(W), 0, 0.03], [X(0), 0, 0.03]], parede)); const corpo = bloco(larg, Hp, F, pL); corpo.position.set((a + b) / 2, 0, -F / 2); g.add(corpo);
  const base = bloco(larg + 0.24, 0.2, F + 0.24, pP); base.position.set((a + b) / 2, 0, -F / 2 - 0.02); g.add(base);   // o alicerce de pedra: a casa pertence ao lugar
  const meio = -F / 2, sobra = 0.34, alt = v(q.teto ? 64 : q.beira * 0.8), top = Hp + alt;
  if (q.empena) {
    const [ax, ay, ex, dx] = q.empena, alto = v(H - ay), fr = nova(W, q.beira), c = fr.getContext('2d'); c.beginPath(); c.moveTo(ax, ay - 4); c.lineTo(dx + 4, q.beira); c.lineTo(ex - 4, q.beira); c.closePath(); c.clip(); c.drawImage(s, 0, 0);
    const mf = mat(fr); for (const z of [0.05, -F - 0.02]) g.add(painel([[X(0), v(H), z], [X(W), v(H), z], [X(W), Hp, z], [X(0), Hp, z]], mf));
    for (const x of [ex, dx]) for (const dy of [0, -0.12]) g.add(painel([[X(ax), alto + 0.08 + dy, -F - 0.24], [X(ax), alto + 0.08 + dy, 0.2], [X(x) + (x === ex ? -0.08 : 0.08), Hp - 0.02 + dy, 0.2], [X(x) + (x === ex ? -0.08 : 0.08), Hp - 0.02 + dy, -F - 0.24]], dy ? feita('tabuas', 64, 32, '#7a4a2c') : pT, [[0, 1], [2, 1], [2, 0], [0, 0]]));
    if (q.chamine) { const [c1, c2] = q.chamine, cm = bloco((c2 - c1) / U, 1.9, 0.75, feita('pedras', 40, 56, '#8d97a8')), tampa = bloco((c2 - c1) / U + 0.16, 0.16, 0.92, feita('pedras', 48, 16, '#6e7890')); cm.position.set(X((c1 + c2) / 2), Hp + 0.2, -1.5); tampa.position.set(X((c1 + c2) / 2), Hp + 2.05, -1.5); g.add(cm, tampa); }
  } else {
    const t = q.teto, pele = mat(t ? corta(s, ...t) : cheio(corta(s, 0, 0, W, q.beira))), x0 = X(t ? 10 : 0), x1 = X(t ? 166 : W), rep = t ? 156 / t[2] : 1; if (t) pele.map.wrapS = THREE.RepeatWrapping; const uv = t ? [[0, 1], [rep, 1], [rep, 0], [0, 0]] : [[0.015, 0.985], [0.985, 0.985], [0.985, 0.01], [0.015, 0.01]];
    g.add(painel([[x0, top, meio], [x1, top, meio], [x1, Hp - 0.1, sobra], [x0, Hp - 0.1, sobra]], pele, uv)); g.add(painel([[x1, top, meio], [x0, top, meio], [x0, Hp - 0.1, -F - sobra], [x1, Hp - 0.1, -F - sobra]], pT, [[0, 1], [2, 1], [2, 0], [0, 0]]));
    const cume = bloco(x1 - x0 + 0.06, 0.16, 0.24, feita('tabuas', 96, 16, '#7a4a2c')); cume.position.set((x0 + x1) / 2, top - 0.08, meio); g.add(cume);
    for (const x of [a, b]) { const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([x, top - 0.08, meio, x, Hp, 0, x, Hp, -F], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0.5, 1, 1, 0, 0, 0], 2)); tri.computeVertexNormals(); g.add(new THREE.Mesh(tri, feita('tabuas', 72, 48, cs[1] || cs[0]))); }
    if (q.toldo) { const y1 = v(H - q.toldo) + 0.12; g.add(painel([[X(0), Hp + 0.02, 0.3], [X(W), Hp + 0.02, 0.3], [X(W), y1, 1.05], [X(0), y1, 1.05]], mat(corta(s, 0, q.beira, W, q.toldo - q.beira)))); for (const x of [X(6), X(W - 6)]) { const p = bloco(0.09, y1, 0.09, feita('tabuas', 9, 48, '#7a4a2c')); p.position.set(x, 0, 0.98); g.add(p); } }
    if (q.frente) {
      const [ax, ay, e1, e2] = q.frente, z = 0.42, al = v(H - ay), fr = nova(W, H), c = fr.getContext('2d'); c.beginPath(); c.moveTo(ax, ay - 8); c.lineTo(e2 + 3, q.beira); c.lineTo(e2, H); c.lineTo(e1, H); c.lineTo(e1 - 3, q.beira); c.closePath(); c.clip(); c.drawImage(s, 0, 0);
      g.add(painel([[X(0), v(H), z], [X(W), v(H), z], [X(W), 0, z], [X(0), 0, z]], comLuz(fr, acesa(s, q.jan)))); for (const x of [e1, e2]) { const k = x === e1 ? -0.12 : 0.12; g.add(painel([[X(x), Hp, 0], [X(x), Hp, z], [X(x), 0, z], [X(x), 0, 0]], pL, [[0, 1], [0.15, 1], [0.15, 0], [0, 0]])); g.add(painel([[X(ax), al + 0.1, meio], [X(ax), al + 0.1, z + 0.14], [X(x) + k, Hp - 0.08, z + 0.14], [X(x) + k, Hp - 0.08, meio]], pele, [[0, 1], [1.4, 1], [1.4, 0], [0, 0]])); }
    }
  }
  g.userData = { larg: (b - a) / 2, fundo: F / 2, meio: (a + b) / 2 }; return sombras(g);
}
export const sombras = o => { o.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); return o; };

// ---------- volumes redondos: o contorno gira em torno do eixo e a arte é projetada na direção da câmera ----------
export function redondo(s, o = {}) {
  const W = s.width, H = s.height, d = dados(s), eixo = o.eixo ?? W / 2, U2 = o.dens || U, r = [], base = o.base ?? 0.12;
  for (let y = 0; y < H; y++) { let a = -1, b = -1; for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 128) { if (a < 0) a = x; b = x; } r.push(a < 0 ? 0 : (b - a + 1) / 2); }
  if (base) { const mx = Math.max(...r.slice(Math.floor(H * (1 - base * 1.6)), H)); for (let y = Math.floor(H * (1 - base)); y < H; y++) r[y] = Math.max(r[y], mx); }
  const passo = o.passo || 4, anel = o.anel || 16, lin = []; for (let y = 0; y < H; y += passo) lin.push(y); lin.push(H - 1); const pos = [], uv = [], idx = []; let mi = 1e9, ma = -1e9;
  lin.forEach((y, i) => { const z0 = r.slice(Math.max(0, y - 2), y + 3), raio = (i ? z0.reduce((p, q) => p + q, 0) / z0.length : 0) / U2; for (let k = 0; k <= anel; k++) { const a = k / anel * Math.PI * 2, n = o.folha && y < H * o.folha ? 1 + 0.07 * Math.sin(a * 3 + y * 0.11) + 0.05 * Math.sin(a * 5 - y * 0.17) : 1, x = Math.sin(a) * raio * n, z = Math.cos(a) * raio * n * (o.chato || 1), Y = (H - 1 - y) / U2 * E, t = o.frontal ? Y : Y * C - z * S; pos.push(x, Y, z); if (t < mi) mi = t; if (t > ma) ma = t; } });
  for (let i = 0; i < pos.length; i += 3) uv.push((eixo + pos[i] * U2) / W, ((o.frontal ? pos[i + 1] : pos[i + 1] * C - pos[i + 2] * S) - mi) / (ma - mi) * 0.97 + 0.015);
  for (let i = 0; i < lin.length - 1; i++) for (let k = 0; k < anel; k++) { const a = i * (anel + 1) + k, b = a + anel + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// uma folha de desenho em pé, para capim e flor · grosso: a mesma silhueta em camadas, para placa, ponte e portão
export function folha(s, dens = U) { const g = new THREE.PlaneGeometry(s.width / dens, s.height / dens * E); g.translate(0, s.height / dens * E / 2, 0); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.78, 0.62); return g; }
// a lateral de uma peça com espessura: o contorno escuro some e a cor de dentro (a madeira, a pedra, a telha) vai até a beira
const MIOLO = new WeakMap();
function miolo(s) {
  let m = MIOLO.get(s); if (m) return m; const w = s.width, h = s.height, c = nova(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(s, 0, 0); const im = x.getImageData(0, 0, w, h), d = im.data, n = w * h, dist = new Uint8Array(n).fill(255), R = Math.max(2, Math.round(Math.min(w, h) / 22)); let fila = [];
  for (let i = 0; i < n; i++) { const X = i % w; if (d[i * 4 + 3] < 128) continue; if (X === 0 || X === w - 1 || i < w || i >= n - w || d[i * 4 - 1] < 128 || d[i * 4 + 7] < 128 || d[(i - w) * 4 + 3] < 128 || d[(i + w) * 4 + 3] < 128) { dist[i] = 0; fila.push(i); } }
  const camadas = [fila]; for (let k = 1; k <= R; k++) { const q = []; for (const i of fila) for (const v of [i - 1, i + 1, i - w, i + w]) if (v >= 0 && v < n && d[v * 4 + 3] >= 128 && dist[v] === 255) { dist[v] = k; q.push(v); } camadas.push(q); fila = q; }
  for (let k = R - 1; k >= 0; k--) for (const i of camadas[k]) { let b = -1, L = -1; for (const v of [i - 1, i + 1, i - w, i + w, i - w - 1, i - w + 1, i + w - 1, i + w + 1]) if (v >= 0 && v < n && dist[v] === k + 1) { const l = d[v * 4] + d[v * 4 + 1] + d[v * 4 + 2]; if (l > L) { L = l; b = v; } } if (b >= 0) { d[i * 4] = d[b * 4]; d[i * 4 + 1] = d[b * 4 + 1]; d[i * 4 + 2] = d[b * 4 + 2]; } }
  x.putImageData(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(52,34,74,.26)'; x.fillRect(0, 0, w, h); MIOLO.set(s, c); return c;
}
export function grosso(s, fundo = 0.2, dens = U) {
  const g = new THREE.Group(), w = s.width / dens, h = s.height / dens * E, m = mat(s), lado = mat(miolo(s)), n = Math.max(2, Math.round(fundo / 0.05));
  for (let k = 0; k <= n; k++) { const p = painel([[-w / 2, h, 0], [w / 2, h, 0], [w / 2, 0, 0], [-w / 2, 0, 0]], k ? lado : m); p.position.z = -k * fundo / n; g.add(p); } return sombras(g);
}
