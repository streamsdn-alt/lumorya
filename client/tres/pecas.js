// Quem é quem no cenário: para cada construção, móvel e objeto do mapa, a forma 3D que ele ganha.
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { THREE, tex, veste } from './base.js';
import { CASAS_DA_LUZ, casaDaLuz, portaoDaLuz, pas, vidro } from './cidade3.js';
import { corta, mat, relevo, grosso, folha, painel, sombras, bloco, feita, noite } from './volumes.js';
import { ACESOS } from '../../content/luz.js';
import { CAMERA } from '../../content/cena.js';
import { pontosAcesos } from '../mundo/brilho.js';
import { larg, arte } from '../mundo/arte.js';
import { MEDIDA, VIDROS3 } from '../mundo/bonde.js';
import { neveDoTelhado } from '../mundo/natal.js';
const U = 32, E = CAMERA.emPe, dens = s => s.lw ? s.width / s.lw : 1;
// o que gira em volta do próprio eixo; o resto que é alto e aberto (palmeira, bambu, galho seco) vira folhas cruzadas
const FINO = /coqueir|bambu|_seca|carvao|queimada|galhos|mangue$|manguinho|arvore_breu|costelas|canoa|tabuas|vagonete|gato|boneco|ancora|cacto|engrenagem|estatua|lanterna|telesc|trono|arco|placa|cristal|gelinhos|sucata|pneus|b_sucata|taboa|coluna_caida|tronco/;
const COPA = /arvore|poda_|arvoreta|macieira|carvalho|cipreste|salgueiro|pinheir|chorao|moita|arbusto|b_musgo|vaso_bola/, PEDRA = /pedra|rocha|pico|basalto|obsidiana|toco|tronco|coluna|obelisco|minerio|b_|vulcaozinho|estalagmite|arenito|paredao|blocos|tijolos|recife|monte|barril|runa/;
// o que se vê de cima e fica deitado no chão, com a altura da borda em pontos do desenho
const DEITADAS = { poca_lava: 5, relogio_sol: 9, altar: 14, mesa_redonda: 16, banquinho_norte: 17, banquinho_sul: 17, banquinho_leste: 17, banquinho_oeste: 17, rede_pesca: 3, laguinho: 5, canteiro_flores: 12, canteiro_redondo: 10 };
// casas de esquina: onde fica a quina e quanto cada parede recua, em tiles
const QUINAS = { forja: [0.6, 1.2, 0.9], parede_vitral: [0.3, 0.2, 0.7] };
// as peças retas, desenhadas de frente: estas têm espessura de verdade
const RETAS = /^(mural|caixas|estante_livro|jardineira|feno|placa|terreno|correio|sino|banca|cerca|canteiro$|mesinha|carrinho|ru_(arco|vitral|rosacea)|cerca_porto|placa_dupla)/;
const VENTO = { copa: 0.0035, fino: 0.004, baixo: 0.05 };
function materialDe(nome, s, vento) {
  const A = ACESOS[nome], o = {}; if (A) { const h = pontosAcesos(s, A.parte); if (h) { o.emissiveMap = tex(h); o.emissive = '#ffffff'; o.emissiveIntensity = 0.2; } }
  return [o, mt => { if (A && o.emissiveMap) { mt.userData.forca = 1.5 * (A.forca || 1); mt.userData.base = 0.25; noite.push(mt); } return mt; }, vento];
}
// ---------- objetos do mapa: uma forma por desenho, repetida em lote ----------
const FORMAS = new Map();
export function formaDe(nome, s) {
  let f = FORMAS.get(nome); if (f) return f; const W = s.width, H = s.height, d = dens(s), copa = COPA.test(nome) && !FINO.test(nome), pedra = !copa && PEDRA.test(nome) && !FINO.test(nome), alto = H / d >= 18;
  if (nome === 'bloco') f = { g: new THREE.BoxGeometry(2.02, 1.5, 1).translate(0, 0.75, 0), m: feita('pedras', 128, 58, '#9aa0b4') };
  else {
    const [o, fim] = materialDe(nome, s), cheia = copa || pedra, fina = alto && !cheia, g = cheia || alto || DEITADAS[nome] ? relevo(s, d * 16, { ...(DEITADAS[nome] ? { deita: DEITADAS[nome] } : fina ? { fundo: 0.22 } : {}), malha: 20 }) : folha(s, d * 16);
    f = { g, m: fim(veste(new THREE.MeshLambertMaterial({ map: tex(s), alphaTest: 0.5, side: THREE.DoubleSide, ...o }), { pe: cheia, vento: pedra || DEITADAS[nome] ? 0 : copa ? VENTO.copa : alto ? VENTO.fino * 0.7 : VENTO.baixo })), baixo: !alto && !cheia, recuo: cheia ? 0.34 : 0.1 };
  }
  f.alto = H / d / 16 * E; f.larg = W / d / 32; f.aceso = ACESOS[nome]; FORMAS.set(nome, f); return f;
}

// ---------- os vidros do farol ----------
// cada prisma é uma peça à parte: moldura dourada saltada da parede e o vidro lapidado (os painéis de v21-prismas.jpg), com a frente mais alta que as beiras. x, y: o meio de cada um no desenho
const VIDROS_DO_FAROL = [[12.5, 94], [19.5, 92.5], [27, 89.5], [34.5, 85.5], [41, 80.5], [12.5, 136], [19.5, 133.5], [27, 130.5], [34.5, 126.5], [41, 122]];
const PAINEIS = ['rubra', 'ambar', 'dourada', 'verdante', 'boreal', 'anil', 'violeta'], QUAL = [0, 1, 3, 4, 6];
function prismas(s, D) {
  const g = new THREE.Group(), alto = s.height / D, S = Math.sin(CAMERA.inclina), C = Math.cos(CAMERA.inclina), ouro = feita('tabuas', 9, 16, '#e0a63e');
  VIDROS_DO_FAROL.forEach(([cx, cy], i) => {
    const w = (i % 5 === 4 ? 4.6 : 6.2) / 16, h = 12.5 / 16 * E, k = Math.max(-0.92, Math.min(0.92, (cx - 27) / 19.5)), t = 1.14 * (Math.sqrt(1 - k * k) - 1) + 0.06, q = new THREE.Group(), cv = tex(corta(arte('pf_' + PAINEIS[QUAL[i % 5]])[0], 3, 13, 12, 34)), m = mat(cv, { emissiveMap: cv, emissive: '#ffffff', emissiveIntensity: 0.25 }, { relevo: 0 }); m.userData.forca = 1.9; m.userData.base = 0.3; noite.push(m);
    const caixa = (x, y, a, b) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, 0.12), ouro); o.position.set(x, y, 0.04); q.add(o); }, f = 0.055; caixa(0, h / 2, w + f, f); caixa(0, -h / 2, w + f, f); caixa(-w / 2, 0, f, h); caixa(w / 2, 0, f, h);
    const a = w / 2, b = h / 2, A = a * 0.38, B = b * 0.42, z = 0.03, Z = 0.17, u = (x, y) => [x / w + 0.5, y / h + 0.5], P = (...v) => q.add(painel(v, m, v.map(([x, y]) => u(x, y))));
    P([-A, B, Z], [A, B, Z], [A, -B, Z], [-A, -B, Z]); P([-a, b, z], [a, b, z], [A, B, Z], [-A, B, Z]); P([-A, -B, Z], [A, -B, Z], [a, -b, z], [-a, -b, z]); P([-a, b, z], [-A, B, Z], [-A, -B, Z], [-a, -b, z]); P([A, B, Z], [a, b, z], [a, -b, z], [A, -B, Z]);
    q.position.set((cx - 27) / 16, (alto - cy) / 16 * E + t * S, t * C); q.rotation.y = Math.asin(k) * 0.55; g.add(q);
  });
  return g;
}

// ---------- o Bonde de Luz ----------
// a parada na frente, com colunas dos dois lados e o teto de vidro inclinado; o bonde atrás, sobre os trilhos. Cada parte do desenho recua na direção da câmera, então de frente nada estica
function bonde3() {
  const g = new THREE.Group(), S = Math.sin(CAMERA.inclina), C = Math.cos(CAMERA.inclina), { w: W, h: H, corpo, teto, parada: [pw, ph], vidroDaParada: vp, plataforma: pl } = MEDIDA, aceso = (s, L, forca, base) => { const m = mat(s, { emissiveMap: vidro(s, L), emissive: '#ffffff', emissiveIntensity: 0 }); m.userData.forca = forca; m.userData.base = base; noite.push(m); return m; };
  // chapa: a faixa y0..y1 do desenho, com a beira de baixo em z0 e a de cima em z1; em pé vale z1 = z0
  const chapa = (m, w, h, y0, y1, z0, z1, chao) => { const Y = y => (h - y) / U * E + chao, sobe = (z1 - z0) / C * S, u = y => 1 - y / h; g.add(painel([[-w / U / 2, Y(y0) + sobe, z1], [w / U / 2, Y(y0) + sobe, z1], [w / U / 2, Y(y1), z0], [-w / U / 2, Y(y1), z0]], m, [[0, u(y0)], [1, u(y0)], [1, u(y1)], [0, u(y1)]])); };
  const par = arte('parada')[0], mp = aceso(par, VIDROS3.parada, 1.6, 0.35), fp = 1.05, Yp = y => (ph - y) / U * E;
  chapa(mp, pw, ph, 0, vp, 0, -fp, 0); chapa(mp, pw, ph, vp, pl, 0, 0, 0); chapa(mp, pw, ph, pl, ph, 0.02, 0.02, 0); chapa(mp, pw, ph, vp + 2, pl, -fp, -fp, 0);
  const piso = bloco((pw - 2) / U, Yp(pl + 4), fp + 0.1, feita('pedras', 128, 40, '#dccfae')); piso.position.set(0, 0, -fp / 2 - 0.05); g.add(piso);
  const s = arte('bonde')[0], mb = aceso(s, VIDROS3.bonde, 1.7, 0.15), zb = -fp - 0.28, F = 1.3, chao = 0.06, Y = y => (H - y) / U * E + chao; chapa(mb, W, H, teto, H, zb, zb, chao); chapa(mb, W, H, 0, teto, zb, zb - 0.62, chao);
  const cx = (corpo[0] + corpo[2] / 2 - W / 2) / U, topo = feita('tabuas', 128, 24, '#34365f'), caixa = bloco(corpo[2] / U, Y(teto) - Y(88), F, feita('tabuas', 48, 48, '#e6d9b4'), topo); caixa.position.set(cx, Y(88), zb - F / 2 - 0.02); g.add(caixa); const alto = bloco(corpo[2] / U - 0.5, 0.3, F - 0.35, topo); alto.position.set(cx, Y(teto), zb - F / 2 - 0.25); g.add(alto);
  for (const z of [zb - 0.12, zb - F + 0.12]) { const t = bloco(W / U + 1.7, 0.05, 0.08, feita('tabuas', 32, 8, '#e0a63e')); t.position.set(0, 0.01, z); g.add(t); } for (let k = -5; k <= 5; k++) { const t = bloco(0.16, 0.03, F + 0.25, feita('tabuas', 9, 32, '#6b4636')); t.position.set(k * 0.62, 0, zb - F / 2); g.add(t); }
  return g;
}

// ---------- construções ----------
const malha = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const REDONDAS = { banco_pedra: 0.7, banco_pedra_costas: 0.7, barraca_roxa: 0.9, barraca_coral: 0.9, sebe: 0.7, ru_muro: 0.6, arvore_natal: 1.7, cristal_vitral: 2.4, ru_coluna: 0.7, ru_meia: 0.7, vaso_vitral: 0.7, fonte_vitral: 0.9, poda_bola: 1.2, poda_cone: 1, arvore_poda: 1.3, farol: 1.9, torre_azul: 1.1, torre_vermelha: 0.8, moinho: 1.6 };
export function construcao(e, d, natal) {
  let s = d.q[0]; const tipo = e.tipo, D = dens(s); if (natal && d.telhado) { const n = neveDoTelhado(tipo, d), c = corta(s, 0, 0, s.width, s.height); c.getContext('2d').drawImage(n, 0, 0); s = Object.assign(c, { lw: s.lw, lh: s.lh }); }
  const g = new THREE.Group(), dx = d.eixo != null ? (s.width / D / 2 - d.eixo) / 16 : 0;
  const daLuz = e.fora ? (e.fora.tam ? 'casona' : 'casinha') : CASAS_DA_LUZ[tipo] && d.janelas ? tipo : null;
  if (daLuz) g.add(casaDaLuz(daLuz, { ...d, q: [s] }));
  else if (d.bonde) g.add(bonde3(d));
  else if (d.arco) g.add(portaoDaLuz(d, s.width > 100));
  else if (/^(poste|lanterna$|jardim_lanterna)/.test(tipo)) {
    const mt = mat(s, { emissiveMap: vidro(s, d.janelas || [], D), emissive: '#ffffff', emissiveIntensity: 0 }); mt.userData.forca = 2.2; noite.push(mt); const w = s.width / D / 16, h = s.height / D / 16 * E; for (let k = 0; k < 4; k++) { const p = painel([[-w / 2, h, 0], [w / 2, h, 0], [w / 2, 0, 0], [-w / 2, 0, 0]], mt); p.position.set(dx, 0, -0.2 - k * 0.05); g.add(p); }
  } else if (/^banco(_costas)?$/.test(tipo) && s.width > 80) {
    const w = s.width / U, k = E / U, q = (a, b) => mat(corta(s, 0, a, s.width, b - a)), y = 12 * k, costas = tipo !== 'banco', z = costas ? -0.62 : -0.66, P = (y0, z0, y1, z1, m) => g.add(painel([[-w / 2, y0, z0], [w / 2, y0, z0], [w / 2, y1, z1], [-w / 2, y1, z1]], m));   // encosto, assento e pés, cada um no seu plano
    if (costas) { const frente = feita('tabuas', 96, 16, '#3d3f86'); P(s.height * k, -0.12, 0, -0.12, q(0, s.height)); P(s.height * k, -0.17, y, -0.2, frente); P(y, -0.68, y, -0.16, frente); for (const x of [-w / 2 + 0.16, w / 2 - 0.16]) { const p = bloco(0.12, y, 0.12, feita('tabuas', 9, 32, '#2f3070')); p.position.set(x, 0, -0.62); g.add(p); } }
    else { P(y + 23 * k, z - 0.08, y, z, q(0, 23)); P(y, z, y - 0.03, z + 0.56, q(23, 40)); P(y - 0.03, z + 0.56, 0, z + 0.56, q(40, 52)); for (const x of [-w / 2 + 0.16, w / 2 - 0.16]) { const p = bloco(0.1, y, 0.1, feita('tabuas', 9, 32, '#2f3070')); p.position.set(x, 0, z); g.add(p); } }
  } else if (d.q.length > 1 || d.fundo || d.chao || d.atras || d.frente) return null;                 // o que se mexe continua desenhado quadro a quadro
  else {
    const L = s.width / D / 16, A = ACESOS[tipo], farol = tipo === 'farol', j = [...(d.janelas || []), ...(d.vidros || [])], m = mat(s); let o;
    if (RETAS.test(tipo)) { o = grosso(s, Math.min(0.55, 0.14 + L * 0.08), D * 16); o.children[0].material = m; }
    else o = malha(relevo(s, D * 16, { malha: 46, ...(DEITADAS[tipo] ? { deita: DEITADAS[tipo] } : QUINAS[tipo] ? { quina: QUINAS[tipo] } : REDONDAS[tipo] ? { fundo: REDONDAS[tipo] * 0.6 } : {}) }), m);
    o.position.set(dx, -(d.sobe || 0) / 16, -0.08); g.add(o); if (farol) g.add(prismas(s, D));
    if (A || j.length) { const h = A ? pontosAcesos(s, A.parte) : null; m.emissiveMap = h ? tex(h) : vidro(s, j, D); m.emissive.set('#fff'); m.emissiveIntensity = 0; m.userData.forca = farol ? 2.4 : A ? 1.6 : 1.1; m.userData.base = A ? 0.3 : 0; noite.push(m); }
  }
  if (d.pas) { const [eixo, roda] = pas(d); g.add(eixo); g.userData.gira = roda; }
  if (d.porta && !d.semVao && !e.parede) {   // a folha gira para fora em torno da dobradiça; atrás dela, a luz quente de dentro
    const [px, py, pw, ph] = d.porta, x0 = px / 16 - s.width / D / 32 + dx, alto = (s.height / D - py) / 16 * E, w = pw / 16, h = ph / 16 * E, z = tipo === 'moveis' || d.pedra ? 0.4 : 0.06, y0 = Math.max(0, alto - h), vao = new THREE.Group(), v = document.createElement('canvas'); v.width = 16; v.height = 32; const k = v.getContext('2d'), gr = k.createLinearGradient(0, 0, 0, 32); gr.addColorStop(0, '#3a1f1c'); gr.addColorStop(0.55, '#a85a26'); gr.addColorStop(1, '#ffcf7a'); k.fillStyle = gr; k.fillRect(0, 0, 16, 32);
    const dentro = painel([[x0, alto, z], [x0 + w, alto, z], [x0 + w, y0, z], [x0, y0, z]], new THREE.MeshBasicMaterial({ map: tex(v), side: THREE.DoubleSide })), dob = new THREE.Group(), folha = painel([[0, alto, 0], [w, alto, 0], [w, y0, 0], [0, y0, 0]], mat(corta(s, px * D, py * D, pw * D, ph * D))); dob.position.set(x0, 0, z + 0.02); dob.add(folha); vao.add(dentro, dob); vao.visible = false; g.add(vao); g.userData.porta = { vao, dob, a: 0 };
  }
  g.position.set(e.x + e.w / 2, 0, e.y + e.h + (e.parede ? 0.62 : 0)); sombras(g); une(g, g.userData.porta ? g.userData.porta.vao : g.userData.gira); const viva = g.userData.porta && g.userData.porta.dob; g.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = o === viva || o === g.userData.gira; }); return g;
}
// junta as partes que usam o mesmo material numa peça só: a casa inteira vira duas ou três ordens para a placa de vídeo, em vez de vinte
function une(g, fora) {
  g.updateMatrixWorld(true); const volta = g.matrixWorld.clone().invert(), por = new Map(); g.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; for (let q = o; q; q = q.parent) if (q === fora) return; if (!por.has(o.material)) por.set(o.material, []); por.get(o.material).push(o); });
  for (const [mt, L] of por) { if (L.length < 2) continue; const G = L.map(o => { let a = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); if (!a.attributes.normal) a.computeVertexNormals(); if (!a.attributes.uv) a.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(a.attributes.position.count * 2), 2)); for (const k of Object.keys(a.attributes)) if (!['position', 'normal', 'uv'].includes(k)) a.deleteAttribute(k); a.clearGroups(); return a.applyMatrix4(new THREE.Matrix4().multiplyMatrices(volta, o.matrixWorld)); }), junta = mergeGeometries(G); if (!junta) continue; const m = new THREE.Mesh(junta, mt); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; m.renderOrder = L[0].renderOrder; for (const o of L) o.parent.remove(o); g.add(m); }
}
export function solta(g) { g.traverse(o => { if (!o.isMesh) return; const m = o.material; for (const q of Array.isArray(m) ? m : [m]) { const i = noite.indexOf(q); if (i >= 0 && !q.userData.fica) noite.splice(i, 1); } }); }
// ---------- as paredes de uma sala ----------
export function paredes(m, tiles, nomeDe) {
  const g = new THREE.Group(), T = 16, faixa = (y0, n, x0, x1) => { const c = document.createElement('canvas'); c.width = (x1 - x0) * T; c.height = n * T; const k = c.getContext('2d'); for (let y = 0; y < n; y++) for (let x = x0; x < x1; x++) k.drawImage(tiles.cv, 0, tiles.pos[nomeDe(x, y0 + y)] * T, T, T, (x - x0) * T, y * T, T, T); return c; };
  const alto = 2 * E, w = m.w - 2; g.add(painel([[1, alto, 2.03], [1 + w, alto, 2.03], [1 + w, 0, 2.03], [1, 0, 2.03]], mat(faixa(0, 2, 1, m.w - 1), {}, { pe: true })));
  const muro = feita('tabuas', 64, 32, '#5d4436'), tampa = new THREE.MeshLambertMaterial({ color: '#3b2740' }), cx = (x, z, a, b, h) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, h, b), [muro, muro, tampa, tampa, muro, muro]); o.position.set(x + a / 2, h / 2, z + b / 2); g.add(o); };
  cx(0.7, 1.7, m.w - 1.4, 0.3, alto + 0.12); cx(0.7, 2, 0.3, m.h - 3, 1.1); cx(m.w - 1, 2, 0.3, m.h - 3, 1.1); const p = m.saida ? m.saida[0] : -1; if (p > 0) { cx(0.7, m.h - 1, p - 0.7, 0.3, 0.32); cx(p + 1, m.h - 1, m.w - 1.7 - p, 0.3, 0.32); } else cx(0.7, m.h - 1, m.w - 1.4, 0.3, 0.32);
  return sombras(g);
}
