// A cidade da luz em volume (0.20.0): casas com telhado em duas águas e cúpula de vidro, portões de pedra, o muro contínuo com um vidro de cada luz e o moinho que gira.
// A frente é sempre a arte: cada parte do desenho vai para a profundidade certa na direção da câmera, então de frente nada estica e, quando a câmera anda, o telhado, a empena e a cúpula se separam.
import { THREE, nova, tex, veste } from './base.js';
import { CAMERA } from '../../content/cena.js';
import { CIDADES } from '../../content/cidade.js';
import { arte } from '../mundo/arte.js';
import { mat, relevo, painel, bloco, feita, sombras, noite, corta } from './volumes.js';
const U = 32, E = CAMERA.emPe, C = Math.cos(CAMERA.inclina), FUNDO = 3.1;

// ---------- luz de dentro ----------
// só o vidro acende, e na cor dele: madeira, pedra e chumbo ficam apagados. lista: retângulos em pixels do mundo
export function vidro(s, lista, D = 2) {
  const c = nova(s.width, s.height), g = c.getContext('2d'), fonte = s.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  for (const [x, y, w, h] of lista) {
    const X = Math.max(0, Math.round(x * D)), Y = Math.max(0, Math.round(y * D)), W = Math.min(s.width - X, Math.round(w * D)), H = Math.min(s.height - Y, Math.round(h * D)); if (W < 1 || H < 1) continue; const im = fonte.getImageData(X, Y, W, H), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const a = Math.max(d[i], d[i + 1], d[i + 2]), b = Math.min(d[i], d[i + 1], d[i + 2]), pedra = a - b < 62 && (d[i] >= d[i + 2] || a - b < 58 && d[i] > d[i + 1]), madeira = d[i] === a && a < 175 && d[i + 1] < d[i] * 0.72 && d[i + 2] < d[i] * 0.7; if (d[i + 3] < 128 || a < 105 || pedra || madeira) { d[i] = d[i + 1] = d[i + 2] = 0; } d[i + 3] = 255; }
    g.putImageData(im, X, Y);
  } return tex(c);
}

// ---------- casas ----------
// medidas em pixels do mundo (metade dos pontos). cume e beira: onde o telhado começa e acaba · frente: [bico x, bico y, esquerda, direita, pé da empena, (esquerda e direita da parede que avança)] · alto: o que sobe do cume (cúpula, lanterna, chaminé), cada um [x, y, largura, altura, volume]
const INDIGO = '#4a4890', CREME = '#e9dfc2';
export const CASAS_DA_LUZ = {
  loja: { cume: 20, beira: 55, corpo: [6, 87], frente: [46.5, 24, 21, 72, 56], alto: [[29, 0, 36, 33, 1]], telha: INDIGO },
  mercado: { cume: 20, beira: 55, corpo: [6, 86], frente: [45.5, 24, 20, 72, 56], alto: [[28, 0, 36, 33, 1]], telha: INDIGO },
  oficina: { cume: 20, beira: 55, corpo: [6, 88], frente: [47, 24, 21, 73, 60], alto: [[30, 0, 36, 33, 1], [67, 9, 14, 23, 0]], telha: INDIGO },
  atelie: { cume: 20, beira: 55, corpo: [6, 88], frente: [47, 24, 21, 73, 58], alto: [[29, 0, 36, 33, 1]], telha: INDIGO },
  moveis: { cume: 16, beira: 50, corpo: [3, 80], frente: [41.5, 29, 13, 70, 61, 17, 66], alto: [[29, 0, 24, 33, 1]], telha: INDIGO },
  casinha: { cume: 12, beira: 42, corpo: [4, 76], alto: [[34, 0, 12, 15, 0]], telha: '#4a78b4', viga: '#6b4636' },
  casona: { cume: 12, beira: 50, corpo: [4, 94], frente: [48.5, 17, 25, 73, 50], alto: [[43, 0, 11, 13, 0], [73, 2, 13, 19, 0]], telha: '#4a78b4', viga: '#6b4636' },
};
// Vitral (0.21.0): duas alas e a empena à frente. As medidas são as mesmas nas quatro; a da refinaria desce 3 por causa da chaminé
for (const [v, dy, alto] of [['vitral_rosacea', 0, []], ['vitral_torre', 0, []], ['vitral_oficina', 3, [[15, 0, 13, 17, 0]]], ['vitral_hera', -0.5, []]]) CASAS_DA_LUZ[v] = { cume: 2 + dy, beira: 50 + dy, corpo: [3, 125.5], frente: [64, 20.5 + dy, 34.5, 93.5, 51 + dy, 36.5, 91.5], alto, telha: '#5a3a5e', viga: '#5b3f86' };
// a parede do lado fica na sombra: um pouco mais viva, para continuar da cor da frente e não virar cinza
const quente = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), m = (v[0] + v[1] + v[2]) / 3; return '#' + v.map((n, i) => Math.max(0, Math.min(255, Math.round(m + (n - m) * 1.7 + [16, 6, -14][i]))).toString(16).padStart(2, '0')).join(''); };
const DA_ARTE = new Map(); function daArte(nome, w, h) { let m = DA_ARTE.get(nome); if (!m) DA_ARTE.set(nome, m = mat(corta(arte(nome)[0], 0, 0, w, h), nome === 'tx_tijolo' ? { color: new THREE.Color(1.14, 1, 1.3) } : {})); return m; }
export function casaDaLuz(tipo, d) {
  const q = CASAS_DA_LUZ[tipo], s = d.q[0], W = s.width, H = s.height, F = FUNDO, zc = -F / 2, tc = zc / C, beira = q.beira * 2, cume = q.cume * 2, g = new THREE.Group(), X = x => (x - d.eixo) / 16, Y = y => (H / 2 - y) / 16 * E;
  // quatro folhas no mesmo desenho: parede, telhado, empena e o que sobe do cume
  const at = nova(W, H * 4), c = at.getContext('2d'), folha = (k, recorte) => { c.save(); c.beginPath(); c.rect(0, H * k, W, H); c.clip(); c.translate(0, H * k); c.beginPath(); recorte(c); c.clip(); c.drawImage(s, 0, 0); c.restore(); };
  const bico = q.frente && (p => { const [ax, ay, e1, e2, pe, w1, w2] = q.frente; p.moveTo(ax * 2 - 3, ay * 2 - 5); p.lineTo(ax * 2 + 3, ay * 2 - 5); p.lineTo(e2 * 2, pe * 2 - 5); if (w1 != null) { p.lineTo(e2 * 2, pe * 2 + 1); p.lineTo(w2 * 2, pe * 2 + 1); p.lineTo(w2 * 2, H); p.lineTo(w1 * 2, H); p.lineTo(w1 * 2, pe * 2 + 1); p.lineTo(e1 * 2, pe * 2 + 1); } else { p.lineTo(e2 * 2, pe * 2); p.lineTo(e1 * 2, pe * 2); } p.lineTo(e1 * 2, pe * 2 - 5); p.closePath(); });
  folha(0, p => p.rect(0, beira - 1, W, H)); folha(1, p => p.rect(0, cume - 3, W, beira - cume + 4)); if (bico) folha(2, bico);
  c.save(); c.translate(0, H * 3); for (const [x, y, w, h] of q.alto) { c.save(); c.beginPath(); if (bico && x < q.frente[0] && x + w > q.frente[0]) { const [ax, ay] = q.frente; c.moveTo(x * 2, y * 2); c.lineTo((x + w) * 2, y * 2); c.lineTo((x + w) * 2, (y + h) * 2); c.lineTo(ax * 2 + 2, ay * 2 + 1); c.lineTo(ax * 2 - 2, ay * 2 + 1); c.lineTo(x * 2, (y + h) * 2); c.closePath(); } else c.rect(x * 2, y * 2, w * 2, h * 2); c.clip(); c.drawImage(s, 0, 0); c.restore(); } c.restore();
  // atrás da empena e da cúpula o telhado continua: a fileira de telhas de cada linha segue por baixo delas
  const im = c.getImageData(0, H, W, H), px = im.data, tapa = nova(W, H), k = tapa.getContext('2d'); k.fillStyle = '#fff'; if (bico) { k.beginPath(); bico(k); k.fill(); k.lineWidth = 6; k.strokeStyle = '#fff'; k.stroke(); } for (const [x, y, w, h] of q.alto) k.fillRect(x * 2, y * 2, w * 2, h * 2); const tp = k.getImageData(0, 0, W, H).data;
  for (let y = Math.max(0, cume - 3); y < beira; y++) { let a = 0; while (a < W && !(px[(y * W + a) * 4 + 3] > 128)) a++; let b = a; while (b < W && !tp[(y * W + b) * 4 + 3] && px[(y * W + b) * 4 + 3] > 128) b++; a += 6; b -= 2; if (b - a < 8) continue; const n = b - a; for (let x = b; x < W; x++) if (tp[(y * W + x) * 4 + 3]) { const de = (y * W + a + (x - b) % n) * 4, em = (y * W + x) * 4; px[em] = px[de]; px[em + 1] = px[de + 1]; px[em + 2] = px[de + 2]; px[em + 3] = 255; } }
  // nas linhas do cume só vale o que é telha: o que sobe dele já tem a sua folha
  c.putImageData(im, 0, H);
  const luz = d.janelas ? vidro(s, [...d.janelas, ...(d.vidros || [])]).image : null, m = mat(at); if (luz) { const e = nova(W, H * 4), ge = e.getContext('2d'); for (let n = 0; n < 4; n++) if (n !== 1) ge.drawImage(luz, 0, H * n); m.emissiveMap = tex(e); m.emissive.set('#fff'); m.emissiveIntensity = 0; m.userData.forca = 1.25; m.userData.base = 0.12; noite.push(m); }
  const sai = 0.34, parte = (n, t, malha) => { const f = corta(at, 0, H * n, W, H), geo = relevo(f, U, { malha, t }), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) + 3 - n) / 4); const o = new THREE.Mesh(geo, m); o.position.x = (W / 4 - d.eixo) / 16; g.add(o); };
  parte(0, () => 0, 10); parte(1, (x, y) => sai + (tc - sai) * Math.min(1.04, Math.max(0, (beira - y) / (beira - cume))), 26); if (bico) parte(2, () => sai + 0.14, 16);
  parte(3, (x, y) => { for (const [a, b, w, h, bola] of q.alto) if (x >= a * 2 - 3 && x <= (a + w) * 2 + 3 && y <= (b + h) * 2 + 3) { if (!bola) return tc + 0.3; const u = (x / 2 - a - w / 2) / (w / 2), v = (y / 2 - b - h * 0.55) / (h * 0.55); return tc + w / 32 * Math.sqrt(Math.max(0, 1 - u * u - v * v)); } return tc; }, 34);
  // o corpo atrás da fachada, a água de trás e as pontas do telhado
  const a = X(q.corpo[0]), b = X(q.corpo[1]), Hp = Y(q.beira), lado = d.pedra ? daArte('tx_tijolo', 104, 106) : feita('reboco', 96, 72, d.cores ? quente(d.cores[0]) : CREME, q.viga || INDIGO), telha = d.pedra ? daArte('tx_telha', 150, 72) : feita('telhas', 96, 72, d.cores ? d.cores[1] : q.telha), pe = feita('pedras', 128, 16, d.pedra ? '#6a5296' : q.viga ? '#a79c92' : INDIGO), corpo = bloco(b - a, Hp, F / 2, lado); corpo.position.set((a + b) / 2, 0, -F / 4 - 0.02); g.add(corpo);
  const base = bloco(b - a + 0.16, 0.26, F / 2, pe); base.position.set((a + b) / 2, 0, -F / 4 - 0.05); g.add(base);
  if (q.frente && q.frente[5] != null) { const w1 = X(q.frente[5]), w2 = X(q.frente[6]), n = bloco(w2 - w1 - 0.04, Hp, sai, lado); n.position.set((w1 + w2) / 2, 0, sai / 2 - 0.02); g.add(n); }
  const linha = y => { const f = corta(at, 0, H + y, W, 1).getContext('2d').getImageData(0, 0, W, 1).data; let i = 0, j = W - 1; while (i < W && f[i * 4 + 3] < 128) i++; while (j > 0 && f[j * 4 + 3] < 128) j--; return [X(i / 2), X(j / 2)]; }, [r1, r2] = linha(cume + 4), [e1, e2] = linha(beira - 5), yr = Y(q.cume) + (tc) * Math.sin(CAMERA.inclina), ye = Hp + sai * Math.sin(CAMERA.inclina), zf = sai * C, zb = zc - 0.12;   // atrás do cume a casa desce reta: a câmera nunca vê o outro lado
 
  g.add(painel([[r2, yr, zc], [r1, yr, zc], [e1, ye, zb], [e2, ye, zb]], telha, [[0, 1], [2, 1], [2, 0], [0, 0]])); for (const [r, e] of [[r1 + 0.09, e1 + 0.09], [r2 - 0.09, e2 - 0.09]]) g.add(painel([[r, yr, zc], [r, yr, zc - 0.01], [e, ye, zb], [e, ye, zf]], telha, [[0.4, 1], [0.6, 1], [1, 0], [0, 0]]));
  return sombras(g);
}

// ---------- portões ----------
// dois pilares de pedra que abraçam a ponta do muro e, ao norte e ao sul, o arco com os sete vidros. Medidas em pontos da arte do arco.
export function portaoDaLuz(d, arco) {
  const s = d.arco, H = s.height, g = new THREE.Group(), yy = y => (H - y) / U * E, P = [0, 48, 37, 54, 147], topo = new THREE.MeshLambertMaterial({ color: '#efe6cc' }), luzP = [[7, 8, 10, 9]];
  const pilar = x => {
    const cx = (x0, y0, w, h, larg, f) => { const face = mat(corta(s, x0, y0, w, h)), o = bloco(larg, yy(y0) - yy(y0 + h), f, face); o.material = [face, face, topo, topo, face, face]; o.position.set(x, yy(y0 + h), -0.62); g.add(o); };
    cx(0, 147, 47, 13, 1.47, 1.5); cx(4, 54, 42, 94, 1.31, 1.34); cx(2, 38, 45, 17, 1.42, 1.46);
    const l = corta(s, 12, 0, 25, 45), m = mat(l, { emissiveMap: vidro(l, [[0, 6, 13, 13]]), emissive: '#ffffff', emissiveIntensity: 0 }); m.userData.forca = 2.4; m.userData.base = 0.5; noite.push(m); const o = new THREE.Mesh(relevo(l, U, { malha: 14, fundo: 0.3 }), m); o.position.set(x, yy(45), -0.45); g.add(o);
  };
  if (!arco) { pilar(0); return sombras(g); }
  pilar(-2.77); pilar(2.77);
  const c = corta(s, 0, 0, s.width, H), k = c.getContext('2d'); k.clearRect(0, 0, 47, H); k.clearRect(179, 0, 50, H); for (let x = 47; x < 66; x++) { const y = 98 - Math.round((x - 47) * 0.9); k.clearRect(x, y, 1, H); k.clearRect(225 - x, y, 1, H); k.fillStyle = '#1d1636'; k.fillRect(x, y - 1, 1, 2); k.fillRect(225 - x, y - 1, 1, 2); }   // o arco nasce do pilar, sem perna no caminho de quem passa
  const m = mat(c, { emissiveMap: vidro(c, d.vidros), emissive: '#ffffff', emissiveIntensity: 0 }); m.userData.forca = 1.5; m.userData.base = 0.35; noite.push(m); const w = s.width / U, h = yy(0), costas = mat(escuro(c));
  for (let n = 0; n <= 8; n++) g.add(Object.assign(painel([[-w / 2, h, 0], [w / 2, h, 0], [w / 2, 0, 0], [-w / 2, 0, 0]], n ? costas : m), {})).children.at(-1).position.z = -0.35 - n * 0.07;
  return sombras(g);
}
function escuro(s) { const c = corta(s, 0, 0, s.width, s.height), k = c.getContext('2d'); k.globalCompositeOperation = 'source-atop'; k.fillStyle = '#b8a992'; k.fillRect(0, 0, c.width, c.height); return c; }

// ---------- o muro ----------
// segue a elipse da muralha sem degraus: face de pedra clara com os vidros, mureta dos dois lados e o passeio de laje índigo em cima. As pontas entram nos pilares dos portões.
const SETE_LUZES = ['232,70,60', '244,140,50', '250,210,80', '96,214,110', '80,214,226', '90,130,246', '190,110,240'];
export function muro(m) {
  const M = CIDADES[m.id] && CIDADES[m.id].muralha; if (!M || m.sala) return null; const [cx, cz] = M.c, a = M.r[0] - 0.5, b = M.r[1] - 0.5, H = 1.32, P = 1.56, N = 0.48, I = 0.32, vaoX = 2.6, vaoZ = 2.45;
  const pedra = arte('tx_muro')[0], passeio = arte('tx_passeio')[0], rep = t => { t.wrapS = THREE.RepeatWrapping; return t; }, L = pedra.width / U, L2 = passeio.width / U;
  const mp = veste(new THREE.MeshLambertMaterial({ map: rep(tex(pedra)), side: THREE.DoubleSide, emissiveMap: rep(vidro(pedra, [[0, 9, pedra.width / 2, 8]])), emissive: '#ffffff', emissiveIntensity: 0 }), { pe: true }), ml = veste(new THREE.MeshLambertMaterial({ map: rep(tex(passeio)), side: THREE.DoubleSide, color: new THREE.Color(1.5, 1.45, 1.4) }), {}); mp.userData.forca = 1.7; mp.userData.base = 0.2; mp.userData.fica = true; noite.push(mp);
  const pos = [[], []], uv = [[], []], no = [[], []], idx = [[], []], luzes = [], n = 720; let s = 0, antes = null, cont = 0;
  const poe = (k, p, u, nn) => { pos[k].push(...p); uv[k].push(...u); no[k].push(...nn); return pos[k].length / 3 - 1; };
  for (let i = 0; i <= n; i++) {
    const t = i / n * Math.PI * 2, x = cx + Math.cos(t) * a, z = cz + Math.sin(t) * b, nx = Math.cos(t) / a, nz = Math.sin(t) / b, h = Math.hypot(nx, nz), X = nx / h, Z = nz / h; if (antes) s += Math.hypot(x - antes.x, z - antes.z);
    const livre = Math.abs(x - cx) < vaoX || Math.abs(z - cz) < vaoZ; if (livre) { antes = { x, z, v: null }; continue; }
    const em = (d, y) => [x + X * d, y, z + Z * d], u = s / L, w = s / L2, fora = [X * 0.8, 0.45, Z * 0.8], den = [-X * 0.8, 0.45, -Z * 0.8], cima = [0, 1, 0];
    const v = [[0, em(N, 0), [u, 0], fora], [0, em(N, P), [u, 1], fora], [0, em(N, P), [u, 0.97], cima], [0, em(I, P), [u, 0.8], cima], [0, em(I, P), [u, 0.97], den], [0, em(I, H), [u, 0.72], den], [1, em(I, H), [w, 1], cima], [1, em(-I, H), [w, 0], cima], [0, em(-I, H), [u, 0.72], fora], [0, em(-I, P), [u, 0.97], fora], [0, em(-I, P), [u, 0.8], cima], [0, em(-N, P), [u, 0.97], cima], [0, em(-N, P), [u, 1], den], [0, em(-N, 0), [u, 0], den]].map(q => [q[0], poe(...q)]);
    if (antes && antes.v) for (let k = 0; k < v.length; k += 2) { const [q, i0] = antes.v[k], i1 = antes.v[k + 1][1], j0 = v[k][1], j1 = v[k + 1][1]; const p = pos[q], u = c => p[j0 * 3 + c] - p[i0 * 3 + c], w = c => p[i1 * 3 + c] - p[i0 * 3 + c], nm = no[q], frente = (u(1) * w(2) - u(2) * w(1)) * nm[i0 * 3] + (u(2) * w(0) - u(0) * w(2)) * nm[i0 * 3 + 1] + (u(0) * w(1) - u(1) * w(0)) * nm[i0 * 3 + 2] > 0; if (frente) idx[q].push(i0, j0, i1, i1, j0, j1); else idx[q].push(i0, i1, j0, i1, j1, j0); }
    const qual = Math.floor(u * 7); if (qual !== cont) { cont = qual; luzes.push({ x: x - X * 1.1, z: z - Z * 1.1, cor: SETE_LUZES[((qual % 7) + 7) % 7] }, { x: x + X * 1.1, z: z + Z * 1.1, cor: SETE_LUZES[((qual % 7) + 7) % 7] }); } antes = { x, z, v };
  }
  const g = new THREE.Group(); [mp, ml].forEach((mt, k) => { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos[k], 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv[k], 2)); G.setAttribute('normal', new THREE.Float32BufferAttribute(no[k], 3)); G.setIndex(idx[k]); g.add(new THREE.Mesh(G, mt)); });
  g.userData.luzes = luzes; return sombras(g);
}
// as pás do moinho: giram rente à torre, com o cubo em cima da roseta (o que vem para a frente desce na tela, então o eixo sobe o mesmo tanto)
export function pas(d) { const z = 0.12, p = d.pas, s = p.q, w = s.width / U, h = s.height / U, o = painel([[-w / 2, h / 2, 0], [w / 2, h / 2, 0], [w / 2, -h / 2, 0], [-w / 2, -h / 2, 0]], mat(s, { color: new THREE.Color(1.25, 1.25, 1.25) })), g = new THREE.Group(); g.scale.y = E; g.position.set(0, (d.q[0].height / 2 - p.y) / 16 * E + (z + 0.08) * Math.tan(CAMERA.inclina), z); o.castShadow = true; g.add(o); return [g, o]; }
