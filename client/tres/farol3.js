// 0.33.0: a passagem do Farol. Um arco de pedra aberto de verdade na parede da sala, com degraus lá dentro, e a torre em corte por onde a pessoa sobe até o mirante.
// Tudo aqui é volume: os degraus, a coluna, a parede redonda e o corrimão. A pintura vem dos tijolos do jogo, nas cores do Farol (pedra clara, índigo e dourado).
import { THREE, P, nova, tex, medidas, mostra, cor } from './base.js';
import { TEXTURAS, mat, painel, feita, bloco } from './volumes.js';
import { arte } from '../mundo/arte.js';
import { CAMERA, TORRE3 as K } from '../../content/cena.js';
const E = CAMERA.emPe, U = 32, basico = (cv, o = {}) => new THREE.MeshBasicMaterial({ map: cv.isTexture ? cv : tex(cv), fog: false, side: THREE.DoubleSide, ...o }), rgb = c => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v))))})`;
// os tijolos pintados do jogo, com as cores trocadas: do escuro da junta ao claro da pedra
const DE_PARA = { clara: [[58, 40, 78], [236, 222, 196]], indigo: [[26, 24, 62], [104, 112, 190]] }, TIJOLO = {};
export function tijolos(tom) {
  if (TIJOLO[tom]) return TIJOLO[tom]; const s = arte('tx_tijolo')[0], c = nova(s.width, s.height), k = c.getContext('2d'); k.drawImage(s, 0, 0); const im = k.getImageData(0, 0, c.width, c.height), d = im.data, [a, b] = DE_PARA[tom];
  for (let i = 0; i < d.length; i += 4) { const l = Math.max(0, Math.min(1.08, ((d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) - 40) / 158)); for (let j = 0; j < 3; j++) d[i + j] = a[j] + (b[j] - a[j]) * l; d[i + 3] = 255; } k.putImageData(im, 0, 0); return TIJOLO[tom] = c;
}
const pedaco = (tom, w, h, escuro = 0) => { const s = tijolos(tom), c = nova(w, h), k = c.getContext('2d'); for (let y = 0; y < h; y += s.height) for (let x = 0; x < w; x += s.width) k.drawImage(s, x, y); if (escuro) { k.fillStyle = `rgba(30,16,52,${escuro})`; k.fillRect(0, 0, w, h); } return c; };
// uma pedra lavrada: beira escura, luz em cima e à esquerda, sombra embaixo e à direita
const lavrada = (w, h, [r, g, b], marca = 0) => { const c = nova(w, h), k = c.getContext('2d'), p = (f, x, y, a, d) => { k.fillStyle = rgb([r * f, g * f, b * (f < 1 ? f * 0.5 + 0.5 : f)]); k.fillRect(x, y, a, d); }; p(0.3, 0, 0, w, h); p(1, 1, 1, w - 2, h - 2); p(1.14, 1, 1, w - 2, 1); p(1.08, 1, 1, 1, h - 2); p(0.78, 1, h - 2, w - 2, 1); p(0.84, w - 2, 2, 1, h - 3); if (marca && w > 8) { p(0.86, 3 + marca % (w - 6), 3 + marca % Math.max(1, h - 6), 2, 1); p(1.07, 3 + marca * 5 % (w - 6), 2 + marca * 3 % Math.max(1, h - 5), 2, 1); } return c; };
const CLARA = [232, 218, 190], INDIGO = [84, 92, 166], OURO = [226, 166, 66];

// ---------- a passagem na sala ----------
// o vão, em tiles: meia largura, altura até o começo do arco
export const VAO = { meia: 0.64, reto: 1.46 };
export const vaoDe = e => ({ x0: e.x + e.w / 2 - VAO.meia, x1: e.x + e.w / 2 + VAO.meia, reto: VAO.reto, topo: VAO.reto + VAO.meia });
// uma pedra do arco: quatro cantos na frente, com espessura
function pedra(g, q, z0, z1, m) { const f = z => q.map(([x, y]) => [x, y, z]), a = f(z1), b = f(z0); g.add(painel(a, m)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; g.add(painel([b[i], b[j], a[j], a[i]], m)); } }
export function passagem3(z) {   // no meio da peça; z: onde está a face da parede
  const g = new THREE.Group(), { meia: R, reto: H } = VAO, fora = R + 0.3, F = z + 0.17, m = (c, k, w = 10, h = 12) => mat(lavrada(w, h, c, k)), topo = H + R;
  const n = 4, h = H / n; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const larga = i % 2 ? 0 : 0.05, a = s < 0 ? -fora - larga : R, b = s < 0 ? -R : fora + larga; pedra(g, [[a, h * (i + 1)], [b, h * (i + 1)], [b, h * i], [a, h * i]], z, F, m(i % 2 ? CLARA : INDIGO, i * 7 + s + 2)); }
  const N = 9, p = (r, a) => [Math.sin(a) * r, H + Math.cos(a) * r]; for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + Math.PI * i / N, b = a + Math.PI / N, chave = i === (N - 1) / 2, r = fora + (chave ? 0.03 : 0); pedra(g, [p(r, a), p(r, b), p(R, b), p(R, a)], z, F + (chave ? 0.05 : 0), m(chave ? OURO : i % 2 ? INDIGO : CLARA, i * 5 + 3)); }
  // o vão: a mesma escada da torre, começando. Os degraus abrem em leque em volta da coluna e ficam mais claros quanto mais sobem, porque a luz vem de cima
  const fundo = 1.9, lado = basico(pedaco('indigo', 60, 78, 0.3)), sobe = 0.27, C = [-R + 0.2, z - 0.62], raio = 1.7, D = 5, ang = i => -0.5 + i * 0.44, em = (i, y, r = raio) => [C[0] + Math.cos(ang(i)) * r, y, C[1] - Math.sin(ang(i)) * r], tom = (c, f) => c.map((v, k) => v * f * [1.1, 0.96, 0.78][k]);
  for (const s of [-1, 1]) g.add(painel([[s * R, topo + 0.3, z], [s * R, topo + 0.3, z - fundo], [s * R, 0, z - fundo], [s * R, 0, z]], lado, [[0, 1], [0.99, 1], [0.99, 0], [0, 0]])); g.add(painel([[-R, topo + 0.5, z - fundo], [R, topo + 0.5, z - fundo], [R, 0, z - fundo], [-R, 0, z - fundo]], lado));
  g.add(painel([[-R, 0.01, z - fundo], [R, 0.01, z - fundo], [R, 0.01, z], [-R, 0.01, z]], basico(lavrada(41, 60, tom(CLARA, 0.5), 9))));
  for (let i = 0; i < D; i++) { const y0 = i * sobe, y = y0 + sobe, f = 0.74 + i * 0.09, r = lavrada(54, 10, tom(CLARA, f * 0.56), i * 3 + 1), k = r.getContext('2d'), s = lavrada(54, 24, tom(CLARA, f), i * 7 + 3), q = s.getContext('2d'); k.fillStyle = rgb(OURO.map(v => v * (0.8 + i * 0.05))); k.fillRect(0, 0, 54, 2); k.fillStyle = rgb(OURO.map(v => v * 0.45)); k.fillRect(0, 2, 54, 1);
    for (let n = 0; n < 5; n++) { q.fillStyle = `rgba(48,26,66,${0.5 - n * 0.1})`; q.fillRect(0, n * 2, 54, 2); } g.add(painel([em(i, y, 0), em(i, y), em(i, y0), em(i, y0, 0)], basico(r)), painel([em(i + 1, y, 0), em(i + 1, y), em(i, y), em(i, y, 0)], basico(s))); }
  const cp = tex(TEXTURAS.pedras(36, 84, '#4e5496')), eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, topo + 0.6, 12, 1, true), basico(cp)); eixo.position.set(C[0], (topo + 0.6) / 2, C[1]); g.add(eixo); const anel = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.1, 12), new THREE.MeshBasicMaterial({ color: '#d9992f', fog: false })); anel.position.set(C[0], 0.95, C[1]); g.add(anel);
  // por cima da parede ninguém vê o vão: a tampa tem a cor do escuro em volta da sala
  const tampa = painel([[-R - 0.3, 2 * E + 0.11, z - fundo - 0.4], [R + 0.3, 2 * E + 0.11, z - fundo - 0.4], [R + 0.3, 2 * E + 0.11, z - 0.3], [-R - 0.3, 2 * E + 0.11, z - 0.3]], new THREE.MeshBasicMaterial({ color: '#140d1f', side: THREE.DoubleSide, fog: false })); g.add(tampa); g.add(painel([[-R - 0.3, 4, z - 0.34], [R + 0.3, 4, z - 0.34], [R + 0.3, 2 * E + 0.1, z - 0.34], [-R - 0.3, 2 * E + 0.1, z - 0.34]], tampa.material));
  return g;
}
// a parede do fundo com o buraco do arco. x0..x1: a parede; v: o vão
export function paredeComVao(x0, x1, alto, z, m, v) {
  const s = new THREE.Shape([[x0, 0], [x1, 0], [x1, alto], [x0, alto]].map(q => new THREE.Vector2(...q))), h = new THREE.Path(), cx = (v.x0 + v.x1) / 2, R = (v.x1 - v.x0) / 2; h.moveTo(v.x0, 0.001); h.lineTo(v.x0, v.reto); h.absarc(cx, v.reto, R, Math.PI, 0, true); h.lineTo(v.x1, 0.001); h.closePath(); s.holes.push(h);
  const g = new THREE.ShapeGeometry(s, 14), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / (x1 - x0), p.getY(i) / alto); g.translate(0, 0, z); return new THREE.Mesh(g, m);
}

// ---------- a torre em corte ----------
// A câmera gira junto com quem sobe, então a pessoa fica sempre na frente da coluna e nada a cobre; quem passa atrás dela são as janelas, os lampiões e os degraus.
let T = null; const VOLTA = Math.PI * 2, noAr = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
export const alturaEm = a => (a - K.inicio) / VOLTA * K.andar;
function degrau() {   // uma cunha de pedra; o topo claro, a frente com friso dourado e o lado de fora índigo
  const w = VOLTA / K.degraus, R = K.degrau, r = K.coluna - 0.05, h = K.espessura, g = new THREE.Group(), p = (a, q, y) => noAr(a, q, y), n = 3, larg = R - r, topo = mat(lavrada(Math.round(larg * U), 22, CLARA, 11)), frente = nova(Math.round(larg * U), 9), k = frente.getContext('2d'); k.drawImage(lavrada(frente.width, 9, CLARA.map(v => v * 0.8), 5), 0, 0); k.fillStyle = rgb(OURO); k.fillRect(1, 1, frente.width - 2, 2); k.fillStyle = rgb(OURO.map(v => v * 0.62)); k.fillRect(1, 3, frente.width - 2, 1);
  const mf = mat(frente), ml = mat(lavrada(Math.round(R * w * U), 9, INDIGO, 3)), mb = feita('pedras', 64, 24, '#3c4080');
  g.add(painel([p(0, r, h), p(0, R, h), p(0, R, 0), p(0, r, 0)], mf));
  for (let i = 0; i < n; i++) { const a = w * i / n, b = w * (i + 1) / n + (i === n - 1 ? 0.03 : 0), u = i / n, v = (i + 1) / n; g.add(painel([p(b, r, h), p(b, R, h), p(a, R, h), p(a, r, h)], topo, [[0, v], [1, v], [1, u], [0, u]]), painel([p(a, R, h), p(b, R, h), p(b, R, 0), p(a, R, 0)], ml, [[u, 1], [v, 1], [v, 0], [u, 0]]), painel([p(a, r, 0), p(a, R, 0), p(b, R, 0), p(b, r, 0)], mb)); }
  return g;
}
const juntar = (o, n, onde) => { const L = []; o.updateMatrixWorld(true); o.traverse(q => { if (!q.isMesh) return; const im = new THREE.InstancedMesh(q.geometry.clone().applyMatrix4(q.matrixWorld), q.material, n), m = new THREE.Matrix4(); for (let i = 0; i < n; i++) im.setMatrixAt(i, onde(i, m)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; L.push(im); }); return L; };
function janela(noite) {   // arco de pedra, caixilho índigo e o céu da hora com o mar embaixo
  const w = 44, h = 72, c = nova(w, h), k = c.getContext('2d'), arco = (x, y, a, b) => { k.beginPath(); k.moveTo(x, y + b); k.lineTo(x, y + a / 2); k.arc(x + a / 2, y + a / 2, a / 2, Math.PI, 0); k.lineTo(x + a, y + b); k.closePath(); }, mix = (a, b) => rgb(a.map((v, i) => v + (b[i] - v) * noite));
  k.fillStyle = '#3a2848'; arco(0, 0, w, h); k.fill(); k.fillStyle = rgb(CLARA); arco(1, 1, w - 2, h - 2); k.fill(); k.fillStyle = rgb(CLARA.map(v => v * 0.72)); arco(5, 5, w - 10, h - 11); k.fill(); k.fillStyle = '#2a2458'; arco(6, 6, w - 12, h - 13); k.fill(); k.save(); arco(8, 8, w - 16, h - 17); k.clip();
  for (let y = 0; y < h; y += 4) { const q = y / h; k.fillStyle = y < 46 ? mix([120 + q * 150, 186 + q * 60, 240], [26 + q * 70, 26 + q * 60, 78 + q * 90]) : mix([52, 128, 196], [30, 46, 116]); k.fillRect(0, y, w, 4); }
  if (noite > 0.5) { k.fillStyle = '#fff3c8'; for (const [x, y] of [[13, 20], [27, 15], [32, 28], [18, 34], [24, 25]]) k.fillRect(x, y, x === 27 ? 2 : 1, x === 27 ? 2 : 1); } else { k.fillStyle = '#ffffff'; k.fillRect(12, 26, 10, 2); k.fillRect(14, 24, 5, 2); k.fillRect(25, 34, 9, 2); }
  k.fillStyle = noite > 0.5 ? '#7c92e0' : '#bfe4f6'; k.fillRect(10, 52, 8, 1); k.fillRect(24, 56, 9, 1); k.restore(); k.fillStyle = '#2a2458'; k.fillRect(w / 2 - 1, 7, 2, h - 14); k.fillRect(8, 36, w - 16, 2); k.fillStyle = rgb(OURO); k.fillRect(w / 2 - 1, 36, 2, 2);
  // o caixilho some e a pedra fica mais escura embaixo: o parapeito
  k.fillStyle = rgb(CLARA.map(v => v * 1.06)); k.fillRect(0, h - 6, w, 3); k.fillStyle = rgb(CLARA.map(v => v * 0.6)); k.fillRect(0, h - 3, w, 3); return c;
}
const halo = () => { const c = nova(64, 64), k = c.getContext('2d'), g = k.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,206,120,.9)'); g.addColorStop(0.35, 'rgba(255,170,80,.34)'); g.addColorStop(1, 'rgba(255,150,60,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); return c; };
function abrirTorre3() {
  const cena = new THREE.Scene(), gira = new THREE.Group(), alto = alturaEm(K.fim) + K.teto; cena.background = new THREE.Color('#140d1f'); cena.add(gira); T = { cena, gira, alto, cam: new THREE.PerspectiveCamera(CAMERA.fov, 1, 1, 160), janelas: [], halos: [] };
  // luz: o clarão de fora e o sol que acompanha a câmera, com sombra dos degraus na parede
  cena.add(new THREE.HemisphereLight('#fff0dc', '#7a6aa8', 1.75)); const s = T.sol = new THREE.DirectionalLight('#ffe6c0', 1.7); s.position.set(-5, 11, 13); s.castShadow = true; Object.assign(s.shadow, { bias: -0.001, normalBias: 0.04, radius: 2 }); s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -7, right: 7, top: 12, bottom: -12, near: 1, far: 40 }); gira.add(s, s.target);
  // a parede redonda por dentro: a metade da frente não aparece, e é por ali que se olha
  const t = tex(tijolos('clara')); t.wrapS = t.wrapT = THREE.RepeatWrapping; const voltas = Math.round(VOLTA * K.raio * U / 190), yt = 106 / U; t.repeat.set(voltas, (alto + K.parte) / yt); const par = new THREE.Mesh(new THREE.CylinderGeometry(K.raio, K.raio, alto + K.parte, 48, 1, true), new THREE.MeshLambertMaterial({ map: t, side: THREE.BackSide })); par.position.y = (alto + K.parte) / 2; par.receiveShadow = true; cena.add(par);
  // o corte da parede, dos dois lados: acompanha a câmera
  for (const l of [-1, 1]) { const tc = tex(tijolos('indigo')); tc.wrapS = tc.wrapT = THREE.RepeatWrapping; const e = K.parede, g = new THREE.PlaneGeometry(e, alto + K.parte + 12), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * e / (190 / U), uv.getY(i) * (alto + K.parte + 12) / yt); const c = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tc })); c.position.set(l * (K.raio + e / 2 - 0.03), (alto + K.parte + 12) / 2 - 12, 0.05); gira.add(c);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.07, alto + K.parte + 12), new THREE.MeshLambertMaterial({ color: '#e2a642' })); b.position.set(l * K.raio, (alto + K.parte + 12) / 2 - 12, 0.07); gira.add(b); }
  // coluna com anéis dourados
  const cp = nova(108, 104); cp.getContext('2d').drawImage(TEXTURAS.pedras(108, 104, '#6a70b8'), 0, 0); const tp = tex(cp); tp.wrapS = tp.wrapT = THREE.RepeatWrapping; tp.repeat.set(1, (alto + K.parte) / (104 / U)); const col = new THREE.Mesh(new THREE.CylinderGeometry(K.coluna, K.coluna, alto + K.parte, 20, 1, true), new THREE.MeshLambertMaterial({ map: tp })); col.position.y = (alto + K.parte) / 2; col.castShadow = col.receiveShadow = true; cena.add(col);
  const ouro = new THREE.MeshLambertMaterial({ color: '#e2a642' }); for (let y = K.andar / 2; y < alto; y += K.andar / 2) { const a = new THREE.Mesh(new THREE.CylinderGeometry(K.coluna + 0.07, K.coluna + 0.07, 0.14, 20), ouro); a.position.y = y; cena.add(a); }
  // os degraus e o corrimão
  const w = VOLTA / K.degraus, n = Math.round((K.fim - K.inicio) / w), ho = K.andar / K.degraus, Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1), poe = f => (i, m) => m.compose(V.set(0, f(i), 0), Q.setFromAxisAngle(Y, K.inicio + i * w), um);
  for (const o of juntar(degrau(), n, poe(i => (i + 1) * ho - K.espessura))) cena.add(o);
  const poste = new THREE.Group(), r = K.degrau - 0.12, ferro = new THREE.MeshLambertMaterial({ color: '#4a4f9a' }), h = bloco(0.07, K.corrimao, 0.07, ferro); h.position.set(...noAr(w / 2, r, K.espessura)); poste.add(h); const bola = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.12), ouro); bola.position.set(...noAr(w / 2, r, K.espessura + K.corrimao)); poste.add(bola); for (const o of juntar(poste, Math.ceil(n / 2), (i, m) => poe(k => (k * 2 + 1) * ho - K.espessura)(i, m).compose(V.set(0, (i * 2 + 1) * ho - K.espessura, 0), Q.setFromAxisAngle(Y, K.inicio + i * 2 * w), um))) cena.add(o);
  class Helice extends THREE.Curve { getPoint(q, v = new THREE.Vector3()) { const a = K.inicio + w / 2 + q * (n - 1) * w; return v.set(...noAr(a, r, alturaEm(a) + ho / 2 + K.corrimao + 0.03)); } } const mao = new THREE.Mesh(new THREE.TubeGeometry(new Helice(), n * 3, 0.055, 5), ouro); mao.castShadow = true; cena.add(mao);
  // janelas e lampiões na parede, subindo com a escada
  const mj = T.mj = basico(janela(0), { alphaTest: 0.5, side: THREE.FrontSide }), ml = basico(arte('l_lampiao')[0], { alphaTest: 0.5, side: THREE.FrontSide }), mh = basico(halo(), { side: THREE.FrontSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), passo = VOLTA / K.janelas, total = Math.ceil((K.fim - K.inicio) / passo) + K.janelas;
  for (let i = -K.janelas; i < total; i++) for (const [q, m, lw, lh, sobe, r2] of [[0, mj, 44 / U, 72 / U, 1.15, 0.12], [0.5, ml, 0.62, 0.9, 1.75, 0.2], [0.5, mh, 3.1, 3.1, 0.62, 0.3]]) { const a = K.inicio + Math.PI + (i + q) * passo, y = alturaEm(a - Math.PI) + sobe + K.andar / 2; if (y < 0.4 || y > alto + K.parte - 3) continue; const o = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), m); o.position.set(...noAr(a, K.raio - r2, y + lh / 2 - (m === mh ? 0.7 : 0))); o.rotation.y = a + Math.PI; cena.add(o); if (m === mh) T.halos.push(o); }
  // o chão da sala, embaixo, e a abertura do mirante, em cima, de onde vem a luz
  const chao = new THREE.Mesh(new THREE.CircleGeometry(K.raio, 40).rotateX(-Math.PI / 2), mat(TEXTURAS.tabuas(256, 256, '#d9954a'))); chao.receiveShadow = true; cena.add(chao); const base = new THREE.Mesh(new THREE.PlaneGeometry(K.raio * 2 + K.parede * 2, 12), mat(pedaco('indigo', 282, 384, 0.2))); base.position.set(0, -6, 0.12); gira.add(base);
  const anel = new THREE.Mesh(new THREE.RingGeometry(K.degrau + 0.05, K.raio, 40).rotateX(-Math.PI / 2), feita('tabuas', 128, 128, '#a9683c')); anel.position.y = alto; cena.add(anel); const beira = new THREE.Mesh(new THREE.CylinderGeometry(K.degrau + 0.05, K.degrau + 0.05, 0.3, 40, 1, true), new THREE.MeshLambertMaterial({ color: '#e2a642', side: THREE.DoubleSide })); beira.position.y = alto - 0.14; cena.add(beira);
  const raio = nova(4, 64), k = raio.getContext('2d'), gr = k.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,226,150,.85)'); gr.addColorStop(1, 'rgba(255,200,110,0)'); k.fillStyle = gr; k.fillRect(0, 0, 4, 64); T.claro = basico(raio, { side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); const feixe = new THREE.Mesh(new THREE.CylinderGeometry(K.degrau, K.degrau + 0.4, 9, 32, 1, true), T.claro); feixe.position.y = alto + 3; cena.add(feixe);
  // quem sobe: a pessoa e a criatura, cada uma numa folha que olha para a câmera, com a sombra no degrau
  const sombra = nova(32, 16), ks = sombra.getContext('2d'); ks.fillStyle = 'rgba(40,20,60,.5)'; ks.beginPath(); ks.ellipse(16, 8, 15, 7, 0, 0, 7); ks.fill(); const msb = basico(sombra, { transparent: true, depthWrite: false });
  T.figs = [[48, 64, 1], [84, 84, 4]].map(([fw, fh, pe]) => { const cv = nova(fw, fh), t2 = tex(cv, { minFilter: THREE.LinearFilter, generateMipmaps: false }), m = new THREE.Mesh(new THREE.PlaneGeometry(fw / U, fh / U).translate(0, (fh / 2 - pe) / U, 0), basico(t2, { alphaTest: 0.5 })), sb = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.5).rotateX(-Math.PI / 2), msb); cena.add(m, sb); return { cv, c: cv.getContext('2d'), t: t2, m, sb }; });
}
export const figurasDaTorre = () => { if (!T) abrirTorre3(); return T.figs; };
// a: o ângulo de quem sobe · figs: [ângulo ou null] para a pessoa e a criatura · luz: 0 a 1, o clarão da saída · larga: tela deitada
export function mostrarTorre({ a, angulos, noite, tempo, luz }) {
  if (!T) abrirTorre3(); medidas(); if (T.noite !== noite > 0.5) { T.noite = noite > 0.5; T.mj.map.dispose(); T.mj.map = tex(janela(+T.noite)); }
  const y = alturaEm(a), cam = T.cam, asp = P.w / P.h, meiaL = K.raio + K.parede * 0.75, tan = Math.tan(CAMERA.fov * Math.PI / 360), dist = Math.max(meiaL / (tan * asp), K.vista / 2 / tan), el = K.olho, olha = Math.max(asp > 1 ? 2.2 : 3.4, y + 1.1); cam.aspect = asp; cam.near = 4; cam.far = dist + 30; cam.updateProjectionMatrix();
  T.gira.rotation.y = a; T.sol.position.y = olha + 9; T.sol.target.position.y = olha - 1; cam.position.set(Math.sin(a) * Math.cos(el) * dist, olha + Math.sin(el) * dist, Math.cos(a) * Math.cos(el) * dist); cam.lookAt(0, olha, 0);
  T.figs.forEach((f, i) => { const b = angulos[i]; f.m.visible = f.sb.visible = b != null; if (b == null) return; const pe = Math.max(0, alturaEm(b) + K.andar / K.degraus * 0.5); f.m.position.set(...noAr(b, K.trilha, pe)); f.m.rotation.y = a; f.sb.position.set(...noAr(b, K.trilha, pe + 0.13)); f.sb.rotation.y = b; f.t.needsUpdate = true; });
  T.halos.forEach((h, i) => h.scale.setScalar(0.94 + 0.06 * Math.sin(tempo * 3 + i * 2))); T.claro.opacity = 0.55 + 0.45 * luz; const s = P.q.sombra > 0; T.sol.castShadow = s; P.R.shadowMap.autoUpdate = false; P.R.shadowMap.needsUpdate = s;
  cor.mult([1, 1, 1]); cor.soma([0, 0, 0]); mostra(T.cena, cam);
}
export function soltarTorre() { if (!T) return; T.cena.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); if (T.sol.shadow.map) T.sol.shadow.map.dispose(); for (const f of T.figs) f.t.dispose(); T = null; }
