// Enfeites de Natal (1.17): árvore, pisca-pisca, neve nos telhados, luzes nos coqueiros e gorros. Só desenho: quem decide o presente é a Sessao.
// De dia as lâmpadas aparecem apagadinhas; à noite acendem, piscam e jogam luz em volta (luzesDeNatal roda depois do escuro).
import { umPresente } from './presente.js';
import { NATAL, ehNatal } from '../../content/natal.js';
import { arte, larg, alto } from './arte.js';
import { OBJ, hash2 } from '../../engine/mundo.js';

const T = 16, CORES = [[255, 74, 74], [255, 206, 74], [84, 214, 110], [92, 176, 255], [255, 128, 214]];
let quando = 0, vale = false;
export const J_NATAL = { forca: null };   // ?dev: true ou false ignora a data (fotos)
export function natalAgora() { if (J_NATAL.forca != null) return J_NATAL.forca; const t = Date.now(); if (t - quando > 30000) { quando = t; vale = ehNatal(t); } return vale; }

// o mesmo visual, de gorro. Quem usa touca, boné ou nada troca; guarda o resultado para a folha de desenho não ser refeita a cada quadro.
const vestidos = new WeakMap();
export function deGorro(v) { if (!v || v.figura || !natalAgora()) return v; let g = vestidos.get(v); if (!g) vestidos.set(v, g = { ...v, chapeuTipo: 'natal', chapeu: NATAL.gorro, bone: '' }); return g; }

const arvore = () => arte('arvore_natal')[0];
// lâmpadas da árvore: quatro cordões em curva, um por saia (x a partir do meio, y a partir do alto do desenho)
const LAMPADAS_ARVORE = [[21, 8], [34, 13], [48, 18], [62, 25]].flatMap(([y, w], k) => Array.from({ length: 4 + k * 2 }, (_, i) => { const f = i / (3 + k * 2) * 2 - 1; return [Math.round(f * w), Math.round(y - 2 + (1 - f * f) * 4 - Math.abs(f) * 2)]; }));

// ---------- onde ficam as lâmpadas (em pixels do mundo; conta uma vez por ilha) ----------
// o cordão que vai do alto do poste até a árvore, com uma barriguinha no meio (f de 0 a 1)
export function cordao(m, p, f) { const A = NATAL.arvore[m.id], x0 = p[0] * T + 8, y0 = (p[1] + 1) * T - 34, cx = (A.x + A.w / 2) * T, x1 = cx + (x0 < cx ? -13 : 13), y1 = (A.y + A.h) * T - 46; return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * 7]; }
const listas = new Map();
function canto(e, d) { const s = d.q[0]; return [Math.round(e.x * T + e.w * T / 2 - (d.eixo ?? larg(s) / 2)), (e.y + e.h) * T - alto(s) - (d.sobe || 0)]; }
function lampadas(m, constr) {
  if (listas.has(m.id)) return listas.get(m.id); const out = [], por = (x, y, z) => out.push({ x: Math.round(x), y: Math.round(y), z, i: out.length });
  for (const e of m.estruturas) {
    const d = constr[e.tipo]; if (!d) continue; const [bx, by] = canto(e, d), z = (e.y + e.h) * T - 1.5;
    if (d.telhado) { const { a, b, B, cx, K, g } = d.telhado; for (let x = a + 2; x < cx - g - 2; x += 5) por(bx + x, by + B + 1, z); for (let x = b - 3; x > cx + g + 1; x -= 5) por(bx + x, by + B + 1, z); for (let f = 0; f <= 1; f += 1 / 7) for (const l of f ? [-1, 1] : [1]) por(bx + cx - 1 + l * g * f, by + K + (B - K) * f, z); }   // pela beira do telhado e pela empena
    if (e.tipo === 'barco_bom') for (let k = 0; k < 7; k++) { por(bx + 38 - k * 4, by + 6 + k * 4.4, z); if (k) por(bx + 40 + k * 4, by + 6 + k * 4.4, z); }                          // do mastro até as pontas das velas
  }
  const [a, b] = NATAL.varal[m.id] || [];
  for (const p of [a, b]) if (p) for (let k = 0; k <= 8; k++) { const [x, y] = cordao(m, p, k / 8); por(x, y + 2, (p[1] + 1) * T - 1.6); }
  const A = NATAL.arvore[m.id]; if (A) { const bx = (A.x + A.w / 2) * T, by = (A.y + A.h) * T - alto(arvore()); for (const [x, y] of LAMPADAS_ARVORE) por(bx + x, by + y, (A.y + A.h) * T - 1.5); }
  // Vitral: um cordão enrolado no tronco dos coqueiros perto da praça
  if (A && !NATAL.neve.includes(m.id)) for (let y = A.y - 14; y < A.y + 16; y++) for (let x = A.x - 20; x < A.x + 26; x++) { if (x < 0 || y < 0 || x >= m.w || y >= m.h || OBJ[m.obj[y * m.w + x]] !== 'coqueiro') continue; const jx = Math.floor(hash2(x, y, 5) * 5) - 2; for (let k = 0; k < 6; k++) por(x * T + 8 + jx + (k % 2 ? 2 : -2), (y + 1) * T - 4 - k * 4, (y + 1) * T - 0.5); }
  listas.set(m.id, out); return out;
}
// cada lâmpada troca de brilho no seu tempo; quieto (movimento reduzido no aparelho): todas acesas, sem piscar
const brilho = (l, tempo, quieto) => quieto ? 0.9 : Math.floor(tempo * 1.6 + l.i * 0.5) % 3 === 0 ? 0.28 : 1;

// neve acumulada no alto do telhado, com a borda de baixo irregular
const neves = new Map();
export function neveDoTelhado(tipo, d) {   // segue o contorno de cima do próprio desenho (dois pontos por pixel do mundo)
  if (neves.has(tipo)) return neves.get(tipo); const s = d.q[0], W = s.width, H = s.height, { a, b, B } = d.telhado, px = s.getContext('2d').getImageData(0, 0, W, H).data, cv = Object.assign(document.createElement('canvas'), { width: W, height: H, lw: larg(s), lh: alto(s) }), c = cv.getContext('2d');
  for (let x = a * 2; x < b * 2; x++) {
    let y = 0; while (y < B * 2 && !px[(y * W + x) * 4 + 3]) y++; if (y >= B * 2 - 8) continue;
    const n = 11 + Math.round(Math.sin(x * 0.35) * 2 + Math.sin(x * 0.16 + 2) * 3); c.fillStyle = '#f6fbff'; c.fillRect(x, y, 1, n); c.fillStyle = '#c3d6ee'; c.fillRect(x, y + n, 1, 2);
    if (Math.sin(x * 0.21 + 1) > 0.1 && !(tipo.startsWith('vitral_') && Math.abs(x / 2 - W / 4) < 31)) { c.fillStyle = '#f6fbff'; c.fillRect(x, B * 2 - 3, 1, 3 + Math.round(Math.sin(x * 0.45) * 2)); }
  }
  neves.set(tipo, cv); return cv;
}

// entidades com profundidade: entram na mesma fila das construções. presente: ainda há presente para abrir hoje
export function entidadesDeNatal(m, constr, tempo, presente) {
  if (m.sala || !natalAgora() || !NATAL.arvore[m.id]) return []; const out = [], comNeve = NATAL.neve.includes(m.id);
  if (comNeve) for (const e of m.estruturas) { const d = constr[e.tipo]; if (!d || !d.telhado) continue; const [bx, by] = canto(e, d), s = neveDoTelhado(e.tipo, d); out.push({ y: (e.y + e.h) * T - 1.8, so2d: true, s, sx: bx, sy: by }); }
  const A = NATAL.arvore[m.id], cx = (A.x + A.w / 2) * T, pe = (A.y + A.h) * T;
  out.push({ y: -1e9, desenha: (c, ox, oy) => { if (comNeve) for (const [cor, a, b, dy] of [['rgba(60,70,130,.28)', 30, 15, 1], ['#cfdcf2', 29, 14, 0], ['#f4f9ff', 27.5, 12.5, -0.5]]) { c.fillStyle = cor; for (let y = -15; y <= 15; y += 0.5) { const k = 1 - (y / b) ** 2; if (k <= 0) continue; const m2 = Math.round((a * Math.sqrt(k) + Math.sin(y * 1.9 + a) * 1.6) * 2) / 2; c.fillRect(cx - m2 + ox, pe - 11 + dy + y + oy, m2 * 2, 0.5); } } } });
  out.push({ y: pe - 2, s: arvore(), sx: Math.round(cx - larg(arvore()) / 2), sy: pe - alto(arvore()), volume: { nome: 'arvore_natal', x: cx / T, w: larg(arvore()) / T, h: 1 } });
  for (const [p, a, b] of [['presente_azul', -19, 1], ['presente_verde', 18, 2], ['presente_roxo', -9, 4], ['presente_vermelho', 9, 5]]) { const s = arte(p)[0]; out.push({ y: pe + b, s, sx: Math.round(cx + a - larg(s) / 2), sy: pe + b - alto(s) }); }
  if (presente) out.push({ y: 1e8 + 1, pe: pe + 2, desenha: (c, ox, oy) => { umPresente(c, 'presente_vermelho', Math.round(cx + ox), Math.round(pe - 12 - Math.abs(Math.sin(tempo * 3)) * 4 + oy), tempo); } });
  const [a, b] = NATAL.varal[m.id] || [];
  for (const p of [a, b]) if (p) out.push({ y: (p[1] + 1) * T - 1.7, desenha: (c, ox, oy) => { c.fillStyle = '#23402f'; for (let k = 0; k <= 60; k++) { const [x, y] = cordao(m, p, k / 60); c.fillRect(Math.round(x) + ox, Math.round(y) + oy, 1, 1); } } });
  const porZ = new Map(); for (const l of lampadas(m, constr)) { if (!porZ.has(l.z)) porZ.set(l.z, []); porZ.get(l.z).push(l); }
  for (const [z, ls] of porZ) out.push({ y: z, desenha: (c, ox, oy) => { const w = c.canvas.width / c.getTransform().a; for (const l of ls) { const x = l.x + ox, y = l.y + oy; if (x < -4 || x > w + 4 || y < -4 || y > c.canvas.height / c.getTransform().d + 4) continue; const [r, g, b2] = CORES[l.i % CORES.length], k = 0.62 + 0.38 * brilho(l, tempo); c.fillStyle = '#23402f'; c.fillRect(x, y - 1, 2, 1); c.fillStyle = `rgb(${r * k | 0},${g * k | 0},${b2 * k | 0})`; c.fillRect(x, y, 2, 2); } } });
  for (const e of m.estruturas) if (e.tipo === 'barco_bom') { const [bx, by] = canto(e, constr[e.tipo]); out.push({ y: (e.y + e.h) * T - 1, desenha: (c, ox, oy) => estrelinha(c, bx + 38 + ox, by + 2 + oy) }); }
  return out;
}
function estrelinha(c, x, y) { c.fillStyle = '#ffd24a'; c.fillRect(x - 1, y - 4, 2, 8); c.fillRect(x - 4, y - 1, 8, 2); c.fillRect(x - 2, y - 2, 4, 4); c.fillStyle = '#fff6cf'; c.fillRect(x - 1, y - 1, 2, 2); }

// 2.5D: as mesmas lâmpadas, para o motor acender uma a uma
export const lampadasAcesas = (m, constr, tempo, quieto) => !natalAgora() || !NATAL.arvore[m.id] ? [] : lampadas(m, constr).map(l => ({ ...l, cor: CORES[l.i % CORES.length].join(), k: brilho(l, tempo, quieto) }));
// a noite: cada lâmpada acesa brilha e colore o que está em volta; a estrela da árvore ilumina a praça
export function luzesDeNatal(c, m, constr, cam, noite, tempo, vw, vh, leve, quieto) {
  if (m.sala || noite <= 0.05 || !natalAgora() || !NATAL.arvore[m.id]) return; const ox = -Math.round(cam.x), oy = -Math.round(cam.y);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const l of lampadas(m, constr)) {
    const x = l.x + ox, y = l.y + oy; if (x < -8 || y < -8 || x > vw + 8 || y > vh + 8) continue; const cor = CORES[l.i % CORES.length].join(), k = noite * brilho(l, tempo, quieto);
    c.fillStyle = `rgba(${cor},${(0.95 * k).toFixed(2)})`; c.fillRect(x, y, 2, 2);
    c.fillStyle = `rgba(${cor},${(0.24 * k).toFixed(2)})`; c.fillRect(x - 1, y - 1, 4, 4);
    if (!leve) { c.fillStyle = `rgba(${cor},${(0.09 * k).toFixed(2)})`; c.fillRect(x - 3, y - 2, 8, 6); c.fillRect(x - 2, y - 3, 6, 8); }
  }
  const A = NATAL.arvore[m.id], ax = (A.x + A.w / 2) * T + ox, ay = (A.y + A.h) * T - alto(arvore()) + 7 + oy, pulsa = quieto ? 1 : 0.88 + 0.12 * Math.sin(tempo * 2.2);
  halo(c, ax, ay, 34, '255,214,110', 0.4 * noite * pulsa); halo(c, ax, ay + 48, 74, '255,176,92', 0.26 * noite);
  for (const e of m.estruturas) { if (e.tipo !== 'barco_bom') continue; const [bx, by] = canto(e, constr[e.tipo]); halo(c, bx + 38 + ox, by + 2 + oy, 26, '255,214,110', 0.42 * noite * pulsa); }
  c.restore();
}
function halo(c, x, y, r, cor, a) { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${cor},${a.toFixed(3)})`); g.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

// neve fininha caindo na cidade: poucos flocos, sem véu branco (a neve do Pico Boreal é outra coisa: client/mundo/clima.js)
const h = (i, k) => { const v = Math.sin(i * 91.7 + k * 217.3) * 43758.5453; return v - Math.floor(v); }, volta = (v, n) => ((v % n) + n) % n;
export function neveDeNatal(c, vw, vh, cam, tempo, m, regiao, leve) {
  if (m.sala || !natalAgora() || !NATAL.neve.includes(m.id) || !regiao || regiao.id !== m.cidade) return;
  for (let i = 0; i < (leve ? 14 : 30); i++) { const y = volta(tempo * (11 + h(i, 1) * 12) + h(i, 2) * 4096 - cam.y, vh + 8) - 4, x = volta(h(i, 3) * 4096 + Math.sin(tempo * 0.8 + i) * 8 - cam.x, vw), t = h(i, 5) < 0.3 ? 2 : 1; c.fillStyle = 'rgba(90,110,160,.3)'; c.fillRect(Math.round(x), Math.round(y) + t, t, 1); c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(Math.round(x), Math.round(y), t, t); }
}
