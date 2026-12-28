// O "papel": um pincel com os mesmos comandos do canvas 2D que, em vez de pintar, põe figuras em pé (ou deitadas) no mundo 3D.
// Assim gente, criaturas, montarias, setas e efeitos usam no 2.5D exatamente o mesmo desenho e o mesmo código de antes.
import { THREE, P, nova, veste } from './base.js';
import { CAMERA } from '../../content/cena.js';
const T = 16, LADO = 2048, E = CAMERA.emPe;
// ---------- atlas: cada pedaço de desenho entra uma vez, já sem a sobra vazia em volta ----------
const A = { t: null, por: new WeakMap(), x: 4, y: 0, alt: 6, vez: 0, aux: null, cx: null };
function abrirAtlas() { const cv = nova(LADO, LADO), c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4); A.t = new THREE.CanvasTexture(cv); Object.assign(A.t, { magFilter: THREE.NearestFilter, minFilter: THREE.LinearFilter, colorSpace: THREE.SRGBColorSpace, generateMipmaps: false, flipY: false }); P.R.initTexture(A.t); A.aux = nova(64, 64); A.cx = A.aux.getContext('2d', { willReadFrequently: true }); }
function pedaco(s, sx, sy, sw, sh) {
  let m = A.por.get(s); if (!m || m.vez !== A.vez) A.por.set(s, m = { vez: A.vez, q: new Map() }); const k = sx * 8192 * 64 + sy * 128 + sw + sh / 8192; let r = m.q.get(k); if (r && (!s.vivo || s.vivo === r.vivo)) return r;
  sx = Math.round(sx); sy = Math.round(sy); sw = Math.max(1, Math.round(sw)); sh = Math.max(1, Math.round(sh)); if (A.aux.width < sw || A.aux.height < sh) { A.aux.width = Math.max(A.aux.width, sw); A.aux.height = Math.max(A.aux.height, sh); }
  const c = A.cx; c.clearRect(0, 0, A.aux.width, A.aux.height); c.drawImage(s, sx, sy, sw, sh, 0, 0, sw, sh); const im = c.getImageData(0, 0, sw, sh), d = im.data; let x0 = sw, x1 = -1, y0 = sh, y1 = -1, meio = 0, chei = 0;
  for (let y = 0, i = 3; y < sh; y++) for (let x = 0; x < sw; x++, i += 4) if (d[i] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (d[i] < 200) meio++; else chei++; }
  if (x1 < 0) { r = { vazio: true, vivo: s.vivo }; m.q.set(k, r); return r; } const w = x1 - x0 + 1, h = y1 - y0 + 1; if (w > LADO - 8 || h > LADO - 8) return { vazio: true };
  if (r && r.w === w && r.h === h) { /* mesmo lugar no atlas: só troca os pontos */ } else {
    if (A.x + w + 2 > LADO) { A.x = 0; A.y += A.alt + 2; A.alt = 0; } if (A.y + h + 2 > LADO) { A.vez++; A.x = 4; A.y = 0; A.alt = 6; return pedaco(s, sx, sy, sw, sh); }   // cheio: começa de novo, só com o que está na tela
    r = { X: A.x, Y: A.y, w, h }; A.x += w + 2; A.alt = Math.max(A.alt, h);
  }
  Object.assign(r, { x0, y0, sw, sh, fraco: meio > chei, vivo: s.vivo, u0: (r.X + 0.02) / LADO, v0: (r.Y + 0.02) / LADO, u1: (r.X + w - 0.02) / LADO, v1: (r.Y + h - 0.02) / LADO }); m.q.set(k, r);
  // com uma beira vazia em volta, para o vizinho não aparecer
  const cheio = c.getImageData(x0, y0, w, h), moldura = new ImageData(w + 1, h + 1); for (let y = 0; y < h; y++) moldura.data.set(cheio.data.subarray(y * w * 4, (y + 1) * w * 4), y * (w + 1) * 4);
  const src = new THREE.DataTexture(new Uint8Array(moldura.data.buffer), w + 1, h + 1); src.colorSpace = THREE.SRGBColorSpace; P.R.copyTextureToTexture(src, A.t, null, new THREE.Vector2(r.X, r.Y)); src.dispose(); return r;
}
// ---------- as figuras do quadro: três lotes (cheias, com transparência, somando luz) ----------
class Lote {
  constructor(max, mat, sombra) {
    this.max = max; this.n = 0; const g = this.g = new THREE.BufferGeometry(); this.pos = new THREE.BufferAttribute(new Float32Array(max * 12), 3); this.uv = new THREE.BufferAttribute(new Float32Array(max * 8), 2); this.cor = new THREE.BufferAttribute(new Float32Array(max * 16), 4);
    const no = new Float32Array(max * 12); for (let i = 0; i < max * 4; i++) { no[i * 3 + 1] = 0.78; no[i * 3 + 2] = 0.62; } const idx = new Uint16Array(max * 6); for (let i = 0; i < max; i++) idx.set([0, 1, 2, 0, 2, 3].map(v => v + i * 4), i * 6);
    for (const a of [this.pos, this.uv, this.cor]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.pos); g.setAttribute('uv', this.uv); g.setAttribute('color', this.cor); g.setAttribute('normal', new THREE.BufferAttribute(no, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    this.malha = new THREE.Mesh(g, mat); this.malha.frustumCulled = false; this.malha.castShadow = sombra; this.malha.receiveShadow = false;
  }
  fecha() { const n = this.n; this.g.setDrawRange(0, n * 6); for (const [a, k] of [[this.pos, 12], [this.uv, 8], [this.cor, 16]]) { a.clearUpdateRanges(); if (n) { a.addUpdateRange(0, n * k); a.needsUpdate = true; } } this.malha.visible = n > 0; }
}
let L = null; const CORES = new Map(); let pincel = null;
function corDe(s) { let c = CORES.get(s); if (c) return c; pincel ||= nova(1, 1).getContext('2d', { willReadFrequently: true }); pincel.clearRect(0, 0, 1, 1); pincel.fillStyle = '#000'; pincel.fillStyle = s; const t = pincel.fillStyle; let r, g, b, a = 1; if (t[0] === '#') [r, g, b] = [1, 3, 5].map(i => parseInt(t.substr(i, 2), 16)); else [r, g, b, a = 1] = t.match(/[\d.]+/g).map(Number); const lin = v => { v /= 255; return v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; c = [lin(r), lin(g), lin(b), a]; if (CORES.size > 3000) CORES.clear(); CORES.set(s, c); return c; }
export function abrirPapel(cena) {
  abrirAtlas(); const o = { map: A.t, vertexColors: true, side: THREE.DoubleSide };
  L = { cheio: new Lote(3000, veste(new THREE.MeshLambertMaterial({ ...o, alphaTest: 0.5 }), { relevo: 0, fFim: 'outgoingLight+=diffuseColor.rgb*.05;' }), true), fraco: new Lote(3000, veste(new THREE.MeshLambertMaterial({ ...o, transparent: true, depthWrite: false, alphaTest: 0.01 }), { relevo: 0 }), false), soma: new Lote(2000, new THREE.MeshBasicMaterial({ ...o, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), false) };
  L.cheio.malha.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: A.t, alphaTest: 0.5, side: THREE.DoubleSide }); L.fraco.malha.renderOrder = 5; L.soma.malha.renderOrder = 6; for (const q of Object.values(L)) cena.add(q.malha);
}
const TEXTOS = new Map();
function texto(t, fonte, cor, alinha) { const k = [t, fonte, cor].join('|'); let s = TEXTOS.get(k); if (!s) { const q = 4; s = nova(8, 8); let c = s.getContext('2d'); c.font = fonte; const w = Math.ceil(c.measureText(t).width) + 4, h = 16; s.width = w * q; s.height = h * q; c = s.getContext('2d'); c.scale(q, q); c.font = fonte; c.fillStyle = cor; c.textBaseline = 'alphabetic'; c.fillText(t, 2, 12); s.w = w; s.h = h; TEXTOS.set(k, s); } return [s, alinha === 'center' ? -s.w / 2 : -2]; }
const SOMBRA = /^rgba\((20, ?10, ?40|24, ?14, ?48|20, ?12, ?44|24, ?14, ?40)/;
const brilhoRedondo = (() => { let s; return () => { if (s) return s; s = nova(64, 64); const c = s.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return s; }; })();
const discoCheio = (() => { let s; return () => { if (s) return s; s = nova(48, 48); const c = s.getContext('2d'); c.fillStyle = '#fff'; c.beginPath(); c.arc(24, 24, 23, 0, 7); c.fill(); return s; }; })();
class Papel {
  constructor() { this.m = [1, 0, 0, 1, 0, 0]; this.pilha = []; this.canvas = { width: 1e6, height: 1e6 }; this.zera(); }
  zera() { this.m = [1, 0, 0, 1, 0, 0]; this.pilha.length = 0; Object.assign(this, { fillStyle: '#000', strokeStyle: '#000', globalAlpha: 1, globalCompositeOperation: 'source-over', font: '9px sans-serif', textAlign: 'left', lineWidth: 1, imageSmoothingEnabled: false, filter: 'none', caminho: [], recorte: null, tinge: null }); }
  // pe: a linha do chão (y do mundo, em pixels) onde a figura se apoia · chao: deitada · recua: pontos para a frente
  comeca(pe, chao = false, alto = 0) { this.zera(); this.pe = pe; this.chao = chao; this.alto = alto; this.assenta = !chao; this.ordem = chao ? this.deitadas || 0 : 0; }
  // 0.25.0: o que vem depois é desenhado t tiles para o fundo de uma peça grande com o pé em y, sem sair do lugar na tela
  fundura(y, t) { this.pe = y + t * Math.cos(CAMERA.inclina) * T; this.alto = t * T * (Math.sin(CAMERA.inclina) / E - Math.cos(CAMERA.inclina)); }
  save() { this.pilha.push([this.m.slice(), this.fillStyle, this.strokeStyle, this.globalAlpha, this.globalCompositeOperation, this.font, this.textAlign, this.recorte]); }
  restore() { const q = this.pilha.pop(); if (q) [this.m, this.fillStyle, this.strokeStyle, this.globalAlpha, this.globalCompositeOperation, this.font, this.textAlign, this.recorte] = q; }
  transform(a, b, c, d, e, f) { const m = this.m; this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; }
  setTransform(a, b, c, d, e, f) { this.m = [a, b, c, d, e, f]; } getTransform() { const [a, b, c, d, e, f] = this.m; return { a, b, c, d, e, f }; }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); } scale(x, y) { this.transform(x, 0, 0, y, 0, 0); } rotate(a) { const c = Math.cos(a), s = Math.sin(a); this.transform(c, s, -s, c, 0, 0); }
  quad(x, y, w, h, uv, cor, a, lote) {
    if (this.recorte) { const [X, Y, W, H] = this.recorte, x2 = Math.min(x + w, X + W), y2 = Math.min(y + h, Y + H), nx = Math.max(x, X), ny = Math.max(y, Y); if (x2 <= nx || y2 <= ny) return; if (uv) { const [u0, v0, u1, v1] = uv, f = (p, q) => [u0 + (u1 - u0) * (p - x) / w, v0 + (v1 - v0) * (q - y) / h], i = f(nx, ny), j = f(x2, y2); uv = [i[0], i[1], j[0], j[1]]; } x = nx; y = ny; w = x2 - nx; h = y2 - ny; }
    const l = L[lote]; if (l.n >= l.max) return; const i = l.n++, m = this.m, p = l.pos.array, o = i * 12, frente = (this.chao ? (this.deitadas = ++this.ordem) * 0.0004 : ++this.ordem * 0.0016), vira = m[0] * m[3] - m[1] * m[2] < 0, C = vira ? [[x + w, y], [x + w, y + h], [x, y + h], [x, y]] : [[x, y], [x, y + h], [x + w, y + h], [x + w, y]];   // espelhada: troca a volta dos cantos, senão a luz bate pelo avesso
    for (let k = 0; k < 4; k++) { const X = m[0] * C[k][0] + m[2] * C[k][1] + m[4], Y = m[1] * C[k][0] + m[3] * C[k][1] + m[5]; p[o + k * 3] = X / T; if (this.chao) { p[o + k * 3 + 1] = 0.02 + frente * 2 + this.alto / T; p[o + k * 3 + 2] = Y / T; } else { const h = (this.pe - Y + this.alto) / T, fora = this.assenta && h < 0 ? Math.min(0.6, -h) : 0; p[o + k * 3 + 1] = fora ? 0.015 : Math.max(-0.3, h * E); p[o + k * 3 + 2] = this.pe / T + frente + fora; } }   // o que o desenho põe abaixo da linha do chão deita para a frente, em vez de sumir debaixo do piso
    const [u0, v0, u1, v1] = uv || BRANCO; l.uv.array.set(vira ? [u1, v0, u1, v1, u0, v1, u0, v0] : [u0, v0, u0, v1, u1, v1, u1, v0], i * 8); for (let k = 0; k < 4; k++) l.cor.array.set([cor[0], cor[1], cor[2], a], i * 16 + k * 4);
  }
  onde(a, fraco) { return this.globalCompositeOperation !== 'source-over' && this.globalCompositeOperation !== 'source-atop' ? 'soma' : a < 0.985 || fraco ? 'fraco' : 'cheio'; }
  novoQuadro() { this.deitadas = 0; }
  drawImage(s, ...v) {
    if (this.pula && this.pula.includes(s)) return; if (!s || !s.width || this.globalAlpha <= 0.01) return; let sx = 0, sy = 0, sw = s.width, sh = s.height, x, y, w, h; if (v.length === 2) [x, y, w = sw, h = sh] = v; else if (v.length === 4) [x, y, w, h] = v; else [sx, sy, sw, sh, x, y, w, h] = v; if (!sw || !sh) return;
    const r = pedaco(s, sx, sy, sw, sh); if (r.vazio) return; const ex = w / r.sw, ey = h / r.sh; this.quad(x + r.x0 * ex, y + r.y0 * ey, r.w * ex, r.h * ey, [r.u0, r.v0, r.u1, r.v1], this.tinge || UM, this.globalAlpha, this.onde(this.globalAlpha, r.fraco));
  }
  tinta(x, y, w, h, uv, estilo = this.fillStyle) {
    if (estilo && estilo.paradas) { const g = estilo, p = g.paradas[g.r ? 0 : g.paradas.length - 1]; if (!p) return; const c = corDe(p[1]), a = c[3] * this.globalAlpha; if (g.r) return this.imagemTinta(brilhoRedondo(), g.x - g.r, g.y - g.r, g.r * 2, g.r * 2, c, a, 'soma'); return this.quad(x, y, w, h, null, c, a * 0.5, this.onde(0.5)); }
    if (typeof estilo !== 'string' || SOMBRA.test(estilo) && this.globalCompositeOperation === 'source-over') return; const c = corDe(estilo), a = c[3] * this.globalAlpha; if (a > 0.01) this.quad(x, y, w, h, uv, c, a, this.onde(a));
  }
  imagemTinta(s, x, y, w, h, c, a, lote) { const r = pedaco(s, 0, 0, s.width, s.height); if (r.vazio) return; const ex = w / r.sw, ey = h / r.sh; this.quad(x + r.x0 * ex, y + r.y0 * ey, r.w * ex, r.h * ey, [r.u0, r.v0, r.u1, r.v1], c, a, lote || this.onde(a, true)); }
  fillRect(x, y, w, h) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } this.tinta(x, y, w, h); }
  strokeRect(x, y, w, h) { const e = this.lineWidth, s = this.strokeStyle; this.tinta(x, y, w, e, null, s); this.tinta(x, y + h - e, w, e, null, s); this.tinta(x, y, e, h, null, s); this.tinta(x + w - e, y, e, h, null, s); }
  clearRect() {}
  fillText(t, x, y) { const c = String(this.fillStyle), [s, dx] = texto(String(t), this.font, '#fff', this.textAlign), k = corDe(c); this.imagemTinta(s, x + dx, y - 12, s.w, s.h, k, k[3] * this.globalAlpha, 'fraco'); } strokeText() {} measureText(t) { return { width: String(t).length * 5 }; }
  createRadialGradient(a, b, c, x, y, r) { const g = { r, x, y, paradas: [], addColorStop(p, q) { g.paradas.push([p, q]); } }; return g; } createLinearGradient() { const g = { paradas: [], addColorStop(p, q) { g.paradas.push([p, q]); } }; return g; }
  beginPath() { this.caminho = []; } closePath() { this.caminho.push(['z']); } moveTo(x, y) { this.caminho.push(['m', x, y]); } lineTo(x, y) { this.caminho.push(['l', x, y]); } rect(x, y, w, h) { this.caminho.push(['r', x, y, w, h]); }
  arc(x, y, r, a = 0, b = 7) { this.caminho.push(['e', x, y, r, r, a, b]); } ellipse(x, y, rx, ry, g, a = 0, b = 7) { this.caminho.push(['e', x, y, rx, ry, a, b]); } quadraticCurveTo(a, b, x, y) { this.lineTo(x, y); } bezierCurveTo(a, b, c, d, x, y) { this.lineTo(x, y); }
  clip() { const r = this.caminho.find(q => q[0] === 'r'); if (r) this.recorte = r.slice(1); }
  fill() { for (const q of this.caminho) { if (q[0] === 'r') this.fillRect(...q.slice(1)); else if (q[0] === 'e') { if (typeof this.fillStyle !== 'string') { this.tinta(q[1] - q[3], q[2] - q[4], q[3] * 2, q[4] * 2); continue; } if (SOMBRA.test(this.fillStyle)) continue; const c = corDe(this.fillStyle); this.imagemTinta(discoCheio(), q[1] - q[3], q[2] - q[4], q[3] * 2, q[4] * 2, c, c[3] * this.globalAlpha); } }
    const pts = this.caminho.filter(q => q[0] === 'm' || q[0] === 'l'); if (pts.length > 2) this.poligono(pts.map(q => [q[1], q[2]])); }
  poligono(p) { let y0 = 1e9, y1 = -1e9; for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const passo = Math.max(1, (y1 - y0) / 24); for (let y = y0; y < y1; y += passo) { const c = y + passo / 2, xs = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if ((a[1] <= c) !== (b[1] <= c)) xs.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) this.fillRect(xs[i], y, xs[i + 1] - xs[i], passo); } }
  linha(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (d < 0.1) return; const f = this.fillStyle; this.save(); this.translate(a[0], a[1]); this.rotate(Math.atan2(dy, dx)); this.fillStyle = this.strokeStyle; this.fillRect(0, -this.lineWidth / 2, d, this.lineWidth); this.restore(); this.fillStyle = f; }
  stroke() { let u = null, ini = null; for (const q of this.caminho) { if (q[0] === 'm') u = ini = [q[1], q[2]]; else if (q[0] === 'l') { if (u) this.linha(u, [q[1], q[2]]); u = [q[1], q[2]]; } else if (q[0] === 'z') { if (u && ini) this.linha(u, ini); } else if (q[0] === 'r') this.strokeRect(...q.slice(1)); else if (q[0] === 'e') { const n = 20, vai = Math.min(Math.PI * 2, q[6] - q[5]); let a = null; for (let i = 0; i <= n; i++) { const g = q[5] + vai * i / n, b = [q[1] + Math.cos(g) * q[3], q[2] + Math.sin(g) * q[4]]; if (a) this.linha(a, b); a = b; } } } }
  setLineDash() {} drawFocusIfNeeded() {} putImageData() {}
}
const UM = [1, 1, 1, 1], BRANCO = [1 / LADO, 1 / LADO, 3 / LADO, 3 / LADO];
export const papel = new Papel();
export const comecaFiguras = () => { for (const q of Object.values(L)) q.n = 0; }, fechaFiguras = () => { for (const q of Object.values(L)) q.fecha(); }, contaFiguras = () => Object.values(L).map(q => q.n);
