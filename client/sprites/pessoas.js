// Pessoas 48×64 (1.23): lumeiro, moradores, comerciantes e mestres. O desenho vem das folhas novas, em camadas (lumeiro-dados.js,
// montado por tools/repaginada/assa.py): corpo, calça, sapato, roupa, mochila, extra, rosto, cabelo e chapéu, cada uma pintada com as cores do `visual`.
// Folha: 8 direções (0 baixo, 1 esquerda, 2 direita, 3 cima, 4 baixo-esquerda, 5 baixo-direita, 6 cima-esquerda, 7 cima-direita) × 15 quadros:
//   0–7 caminhada · 8 parado · 9 respira · 10 pisca · 11 olha para a esquerda · 12 olha para a direita · 13–14 ação
// No mapa a pessoa ocupa 24×32 (metade): a tela do mapa tem dois pontos por ponto do jogo (ver ajustarTela em jogo.js).
import { infla } from './infla.js';
import { TECIDOS } from '../../content/vitrine.js';
import { TAM, DES, PAL, IND, Z } from './treinador-dados.js';

export const PW = 48, PH = 64, COLUNAS = 15, DIRECOES = 8;
export const Q = { PARADO: 8, RESPIRA: 9, PISCA: 10, OLHA_E: 11, OLHA_D: 12, ACAO: 13 };
export const PASSO_PX = 5.5;   // um quadro de caminhada a cada 5,5 px andados: o pé não desliza
export const TREINADOR_PADRAO = { pele: '#f2c19a', cabelo: '#5a3825', roupa: '#ff8a3d', calca: '#3b4a7a', chapeu: '#22b8a6' };
export const TREINADOR_FIXO = { chapeuTipo: 'bone', mochila: '#8a5a3a' };   // o lumeiro de fábrica: boné e mochila
// o lumeiro de um jogador (1.14): as escolhas do Personagem por cima do padrão; a mochila é de todos e o boné vale enquanto ele não escolher outra coisa
export const visualTreinador = v => ({ ...TREINADOR_PADRAO, ...v, ...(v && TECIDOS[v.tecido] ? { roupa: '~' + v.tecido } : {}), mochila: TREINADOR_FIXO.mochila, chapeuTipo: (v && v.chapeuTipo) || TREINADOR_FIXO.chapeuTipo, ...(v && v.extraTipo ? { laco: v.extra || '#e23d4b', cachecol: v.extraTipo === 'cachecol' } : {}) });   // extra (1.19): cachecol, gravata ou asas, compradas no Ateliê
export const roupaDe = v => v.roupaTipo === 'camiseta' ? 'camisa' : v.roupaTipo || (v.avental ? 'avental' : v.capa ? 'capa' : 'camisa');   // camiseta = camisa de manga curta
export const chapeuDe = v => v.chapeuTipo === 'nenhum' ? null : v.chapeuTipo || (v.chapeu ? 'bone' : null);

// ---------- as camadas ----------
const DX = 8, DY = 1, COBRE = new Set(['bone', 'touca', 'natal', 'capacete', 'cartola', 'bruxo', 'pirata', 'palha']);   // onde a figura de 32×64 cai no quadro; chapéus que escondem o alto do cabelo
let bytes = null, fixas = null; const pecas = new Map();
function peca(nome, vista, quadro) {
  if (!bytes) {
    const s = atob(Z), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); bytes = infla(b, TAM);
    fixas = Array.from({ length: PAL.length / 6 }, (_, i) => [0, 2, 4].map(k => parseInt(PAL.substr(i * 6 + k, 2), 16)));
    for (const n in IND) { const l = IND[n], m = {}; for (let i = 0; i < l.length; i += 6) m[l[i]] = l.slice(i + 1, i + 6); pecas.set(n, m); }
  }
  const m = pecas.get(nome); return m && m[vista * 9 + quadro];
}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), NIVEIS = 12, tintas = new Map();
// os tecidos da loja (content/vitrine.js): uma rampa própria, um degradê de cima para baixo ou pontinhos acesos
const rampa = cs => Array.from({ length: NIVEIS }, (_, n) => { const t = n / (NIVEIS - 1) * (cs.length - 1), i = Math.min(cs.length - 2, Math.floor(t)), a = rgb(cs[i]), b = rgb(cs[i + 1]); return a.map((v, k) => Math.round(v + (b[k] - v) * (t - i))); });
function doTecido(h, x, y, nivel) {
  const T = TECIDOS[h.slice(1)]; if (T.ponto && nivel > 4 && (x * 5 + y * 11) % 17 === 0) return rgb(T.ponto);
  return tons(T.baixo && y + ((x + y) & 1) > 44 ? h + '_' : h)[nivel];
}
// os 12 tons de uma cor: abaixo de 1 escurece puxando para o roxo, acima clareia
function tons(h, pele) {
  if (h[0] === '~') { h = h.slice(1); const T = TECIDOS[h.replace('_', '')], k = '~' + h; if (!tintas.has(k)) tintas.set(k, rampa(h.endsWith('_') ? T.baixo : T.cor)); return tintas.get(k); }
  const k0 = pele ? 'p' + h : h; let t = tintas.get(k0); if (t) return t; const c = rgb(h); t = [];
  for (let n = 0; n < NIVEIS; n++) { const x = 0.2 + n / (NIVEIS - 1) * 1.3, f = x < 0.95 ? pele ? [0.99, 0.9, 0.86] : [0.96, 0.93, 1.02] : [1, 1, 1]; t.push(c.map((v, k) => Math.round(Math.min(255, x <= 1 ? v * x * f[k] : v + (255 - v) * Math.min(0.6, (x - 1) * 0.8))))); }
  if (tintas.size > 400) tintas.clear(); tintas.set(k0, t); return t;
}
const ponto = (o, x, y, c) => { if (x < 0 || y < 0 || x >= PW || y >= PH) return; const i = (y * PW + x) * 4; if (!c) { o[i + 3] = 0; return; } o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255; };
// põe uma peça: cores = { classe: '#rrggbb' }; so(x, y, classe) deixa passar só alguns pontos (coordenadas da figura parada)
function poe(o, p, cores, dy = 0, dx = 0, so = null) {
  if (!p) return; const [pos, x0, y0, w, h] = p;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = bytes[pos + y * w + x]; if (!i) continue; const k = i < 61 ? Math.floor((i - 1) / NIVEIS) + 1 : 0; if (so && !so(x + x0, y + y0, k)) continue;
    ponto(o, x + x0 + dx + DX, y + y0 + dy + DY, i === 255 ? null : k && cores[k] && cores[k][0] === '~' ? doTecido(cores[k], x + x0, y + y0, (i - 1) % NIVEIS) : k ? tons(cores[k] || '#888888', k === 1)[(i - 1) % NIVEIS] : fixas[i - 61]);
  }
}
const em = (p, x, y) => { if (!p) return 0; const [pos, x0, y0, w, h] = p; return x < x0 || y < y0 || x >= x0 + w || y >= y0 + h ? 0 : bytes[pos + (y - y0) * w + x - x0]; };
const OLHOS = [[[10, 12], [19, 21]], [[9, 10], [15, 18]], [[10, 12]]], CONTORNO = [62, 28, 40];
const VISTA = [0, 2, 2, 4, 1, 1, 3, 3], ESPELHA = [0, 0, 1, 0, 0, 1, 0, 1];
const EXTRA_COR = v => v.laco || '#ffd24a';

function figura(v, vista, f, po = {}) {
  peca('corpo', 0, 0); const o = new Uint8ClampedArray(PW * PH * 4), tipo = v.roupaTipo === 'camiseta' || (roupaDe(v) === 'camisa' && v.manga === 'curta') ? 'camiseta' : roupaDe(v), [dy, dx] = DES[vista][f];
  const C = { 1: v.pele, 2: v.roupa, 3: v.calca, 4: v.sapato || '#3a2a2a', 5: v.olho || '#713e2d' }, com = (cor, mais) => ({ ...C, 5: cor, ...mais }), anda = (n, cor, mais, so) => poe(o, peca(n, vista, f), com(cor, mais), 0, 0, so);
  const asas = v.extraTipo === 'asas', extra = EXTRA_COR(v);
  if (asas && vista < 3) anda('asas', extra);
  poe(o, peca('corpo', vista, f), C);
  if (v.calcaTipo && v.calcaTipo !== 'comprida') anda(v.calcaTipo, v.calca);
  if (v.sapatoTipo && v.sapatoTipo !== 'sapato') anda(v.sapatoTipo, v.sapato || '#3a2a2a');
  if (tipo !== 'camisa') anda(tipo, tipo === 'capa' ? v.capa || v.detalhe2 || '#3b2a6b' : tipo === 'avental' ? v.avental || v.detalhe || '#fff4dc' : tipo === 'armadura' ? '#b8c4d4' : v.roupa);
  if (v.mochila) anda('mochila', v.mochila);
  if (asas && vista > 2) anda('asas', extra);
  if (v.cachecol || v.extraTipo === 'cachecol') anda('cachecol', extra); else if (v.extraTipo === 'gravata') anda('gravata', extra);
  // ---- cabeça: as peças vêm da folha parada e acompanham o balanço do passo
  const ot = v.olhoTipo, cab = v.cabeloTipo || 'curto', ch = chapeuDe(v), poeC = (n, cor, so) => poe(o, peca(n, vista, 0), com(cor), dy, dx, so);
  const P = (x, y, c) => ponto(o, x + dx + DX, y + dy + DY, c), pele = tons(v.pele, 1)[7], fechado = po.pisca || po.cara === 'feliz';
  if (vista < 3 && (ot === 'cilios' || ot === 'sereno' || ot === 'brilhante')) poeC(ot, v.olho || '#713e2d');
  if (vista < 3 && fechado) for (const [a, b] of OLHOS[vista]) { for (let y = 23; y < 28; y++) for (let x = a; x <= b; x++) P(x, y, pele); if (po.pisca) for (let x = a; x <= b; x++) P(x, 27, CONTORNO); else { P(a, 26, CONTORNO); P((a + b) >> 1, 25, CONTORNO); P(b, 26, CONTORNO); } }
  if (v.barba) poeC('barba', v.cabelo);
  if (v.oculos || ot === 'oculos') poeC('oculos', '#2a2036');
  const h = ch && peca(ch, vista, 0), cobre = h && COBRE.has(ch), corte = [];
  if (cobre) { let fim = 0; const ult = []; for (let x = 0; x < 32; x++) { ult[x] = -1; for (let y = 63; y >= 0; y--) { const i = em(h, x, y); if (i && !(i >= 1 && i <= NIVEIS)) { ult[x] = y; break; } } fim = Math.max(fim, ult[x]); } for (let x = 0; x < 32; x++) corte[x] = ult[x] >= 0 ? ult[x] : fim - 3; }
  const cp = peca(cab, vista, 0);
  if (cab === 'careca') { const r = tons(v.cabelo)[8], m = pele.map((c, k) => Math.round(c * 0.6 + r[k] * 0.4)), e = m.map(c => Math.round(c * 0.88)), cu = peca('curto', vista, 0); for (let y = 12; y < 32; y++) for (let x = 0; x < 32; x++) { const i = em(cu, x, y), b = em(peca('corpo', vista, 0), x, y); if (i && i !== 255 && b >= 5 && b <= NIVEIS && !(cobre && y <= corte[x])) P(x, y, b < 7 ? e : m); } }
  else poeC(cab, v.cabelo, cobre ? (x, y) => y > corte[x] : null);
  if (h) poeC(ch, v.bone === 'emblemas' ? '#f2b632' : v.chapeu || '#22b8a6', cobre ? (x, y, k) => k !== 1 || !em(cp, x, y) : null);
  if (ch === 'bone' && v.bone === 'emblemas' && vista < 2) { const x = vista ? 11 : 14; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if ((a % 3 || b % 3)) P(x + b, 12 + a, [226, 61, 75]); P(x + 1, 13, [255, 255, 255]); }
  if (ch === 'enfermeira') {   // a touca da Celina: branca, com a cruz na frente
    const [x0, w] = [[9, 14], [9, 11], [11, 9], [12, 12], [9, 14]][vista], t = tons(v.chapeu || '#fbfbfd'), cruz = tons(v.laco || '#e23d4b')[7];
    for (let y = 9; y < 16; y++) for (let x = x0; x < x0 + w; x++) { const b = y === 9 || y === 15 || x === x0 || x === x0 + w - 1; if (b && (y === 9 || y === 15) && (x === x0 || x === x0 + w - 1)) continue; P(x, y, b ? CONTORNO : y > 13 ? t[4] : t[8]); }
    if (vista < 3) { const m = x0 + (w >> 1) - 1 - (vista === 2 ? 1 : 0); for (let k = 0; k < 4; k++) { P(m + (k >> 1), 10 + (k % 2) * 3, cruz); } for (let y = 11; y < 13; y++) for (let x = m - 1; x < m + 3; x++) P(x, y, cruz); }
  }
  // ---- expressões do retrato (só de frente)
  if (po.cara === 'feliz') { for (let x = 13; x <= 18; x++) P(x, 30, [122, 42, 54]); for (let x = 14; x <= 17; x++) P(x, 31, [226, 96, 96]); P(12, 29, CONTORNO); P(19, 29, CONTORNO); }
  if (po.cara === 'bravo') { for (const s of [0, 1]) { const X = x => s ? 31 - x : x; for (let x = 10; x < 13; x++) if (!em(h, X(x), 22)) P(X(x), 22, pele); P(X(9), 21, CONTORNO); P(X(10), 21, CONTORNO); P(X(10), 22, CONTORNO); P(X(11), 22, CONTORNO); P(X(12), 23, CONTORNO); P(X(11), 23, CONTORNO); } for (let x = 14; x <= 17; x++) P(x, 30, [122, 42, 54]); P(13, 31, [122, 42, 54]); P(18, 31, [122, 42, 54]); }
  return o;
}
const linha = (o, d, y, de) => { if (de < 0) o.fill(0, y * PW * 4, (y + 1) * PW * 4); else o.set(d.subarray(de * PW * 4, (de + 1) * PW * 4), y * PW * 4); };
// criança: menos perna e menos tronco, com a mesma cabeça; largo e fino: uma coluna a mais ou a menos de cada lado do corpo
const TIRA = [40, 43, 47, 50, 53, 55];
export function porte(o, corpo) {
  if (corpo === 'pequeno') { const d = o.slice(); let y = PH - 1; for (let s = PH - 1; s >= 0; s--) if (!TIRA.includes(s)) linha(o, d, y--, s); while (y >= 0) linha(o, d, y--, -1); }
  else if (corpo === 'largo') for (let y = 36; y < PH; y++) { const l = o.slice(y * PW * 4, (y + 1) * PW * 4); for (let x = 0; x < PW; x++) { const s = x < 23 ? x + 1 : x > 24 ? x - 1 : x; o.set(l.subarray(s * 4, s * 4 + 4), (y * PW + x) * 4); } }
  else if (corpo === 'fino') for (let y = 38; y < 47; y++) { const l = o.slice(y * PW * 4, (y + 1) * PW * 4); for (let x = 0; x < PW; x++) { const s = x < 24 ? x - 1 : x + 1; if (s >= 0 && s < PW) o.set(l.subarray(s * 4, s * 4 + 4), (y * PW + x) * 4); } }
  return o;
}
function espelho(o) { const r = new Uint8ClampedArray(o.length); for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const a = (y * PW + x) * 4, b = (y * PW + PW - 1 - x) * 4; r[b] = o[a]; r[b + 1] = o[a + 1]; r[b + 2] = o[a + 2]; r[b + 3] = o[a + 3]; } return r; }
// um quadro, em RGBA (sem navegador: serve para testes e para as ferramentas)
export function quadroPessoa(v, dir, col, cara) {
  let vista = VISTA[dir], vira = ESPELHA[dir], f = 0, o; const po = { pisca: col === Q.PISCA, cara };
  if (col < 8) f = col + 1;
  else if (col === Q.OLHA_E || col === Q.OLHA_D) { if (vista === 0 || vista === 4) { vista = vista ? 3 : 1; vira = col === Q.OLHA_D ? 1 : 0; } }   // olhar em volta: vira de lado um instante
  else if (col >= Q.ACAO && v.acao !== 'anota') f = col === Q.ACAO ? 1 : 5;
  o = figura(v, vista, f, po);
  if (col >= Q.ACAO && f) { const p = figura(v, vista, 0, po); o.set(p.subarray(48 * PW * 4), 48 * PW * 4); }   // mexe os braços com os pés parados
  if (col >= Q.ACAO && v.acao === 'anota' && vista === 0) { const k = col - Q.ACAO, R = (x, y, w, h, c) => { for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) ponto(o, a, b, c); }; R(18, 40, 12, 10, CONTORNO); R(19, 41, 10, 8, [250, 246, 236]); R(20, 43, 7, 1, [150, 150, 165]); R(20, 45, 5 + k * 2, 1, [150, 150, 165]); R(17, 45, 3, 3, tons(v.pele, 1)[8]); R(26 + k * 2, 45 + k, 3, 3, tons(v.pele, 1)[8]); R(28 + k * 2, 42 + k, 1, 3, [242, 182, 50]); }
  if (col >= Q.ACAO && v.acao === 'anota' && vista !== 0 && col > Q.ACAO) { const d = o.slice(); for (let y = 1; y < 46; y++) linha(o, d, y, y - 1); }
  if (col === Q.RESPIRA) { const d = o.slice(); for (let y = 1; y < 46; y++) linha(o, d, y, y - 1); }   // o peito desce um ponto, os pés ficam
  porte(o, v.corpo); return vira ? espelho(o) : o;
}

// ---------- retrato 64×64: o rosto da folha com o dobro do tamanho, com três expressões ----------
export const CARAS = ['normal', 'feliz', 'bravo'];
export function retratoPessoa(v, cara = 'normal') {
  const o = quadroPessoa({ ...v, corpo: undefined }, 0, Q.PARADO, cara), r = new Uint8ClampedArray(64 * 64 * 4); let topo = 0; while (topo < 12 && !o.subarray(topo * PW * 4, (topo + 1) * PW * 4).some(x => x)) topo++;
  const y0 = Math.max(5, Math.min(9, topo - 1)); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const i = (((y >> 1) + y0) * PW + (x >> 1) + 8) * 4; r.set(o.subarray(i, i + 4), (y * 64 + x) * 4); }
  return r;
}

// ---------- no navegador ----------
const cache = new Map(), LIMITE = 72;   // cada folha tem 1,5 MB: as que ninguém usa há mais tempo saem
const guarda = (k, faz) => { let cv = cache.get(k); if (cv) { cache.delete(k); cache.set(k, cv); return cv; } cv = faz(); cache.set(k, cv); if (cache.size > LIMITE) cache.delete(cache.keys().next().value); return cv; };
const tela = (w, h, rgba) => { const t = Object.assign(document.createElement('canvas'), { width: w, height: h }); t.getContext('2d').putImageData(new ImageData(rgba, w, h), 0, 0); return t; };
export function folhaPessoa(v) {
  return guarda(JSON.stringify(v), () => {
    const cv = Object.assign(document.createElement('canvas'), { width: PW * COLUNAS, height: PH * DIRECOES }), c = cv.getContext('2d');
    for (let d = 0; d < DIRECOES; d++) for (let q = 0; q < COLUNAS; q++) c.putImageData(new ImageData(quadroPessoa(v, d, q), PW, PH), q * PW, d * PH);
    return cv;
  });
}
// só a pessoa parada de frente, para as miniaturas dos menus
// montado (voar e nadar): da cintura para cima é o quadro parado; as pernas são desenhadas aqui, dobradas e só um pouco abertas (1.23.3), abraçando a criatura.
// As cores saem das pernas da própria pessoa, então calça, bermuda, saia, bota e sandália continuam sendo as dela.
const BEIRA = [38, 18, 38], QUADRIL = v => v.corpo === 'pequeno' ? 52 : 50;
// por direção: [quadril, joelho, tornozelo, ponta do pé], em pixels a partir do meio do corpo e da linha do quadril; a perna de trás vem primeiro
const PERNA = { frente: [[[-4, 1], [-8, 3], [-9, 8], [-9, 11]], [[4, 1], [8, 3], [9, 8], [9, 11]]], lado: [[[1, 1], [-6, 3], [-4, 8], [-7, 11]]], diag: [[[4, 1], [7, 3], [7, 7], [5, 10]], [[-3, 1], [-8, 3], [-8, 8], [-10, 11]]] };
const PERNAS_DE = d => { const l = d === 0 || d === 3 ? PERNA.frente : d < 3 ? PERNA.lado : PERNA.diag, s = d === 2 || d === 5 || d === 7 ? -1 : 1; return l.map(p => p.map(([x, y]) => [x * s, y])); };
export function quadroMontado(v, dir) {
  const a = quadroPessoa(v, dir, Q.PARADO), f = dir === 0 ? a : quadroPessoa(v, 0, Q.PARADO), h = QUADRIL(v), b = new Uint8ClampedArray(PW * PH * 4), q = h - 50;
  b.set(a.subarray(q * PW * 4, h * PW * 4));   // quem é baixo sobe um pouco: o quadril fica sempre na linha 50
  const cor = (y0, y1) => { const l = []; for (let y = y0; y <= y1; y++) for (let x = 16; x < 32; x++) { const i = (y * PW + x) * 4; if (f[i + 3]) { const c = [f[i], f[i + 1], f[i + 2]]; l.push(c); } } l.sort((m, n) => m[0] + m[1] + m[2] - n[0] - n[1] - n[2]); return l.length ? l[Math.floor(l.length * 0.72)] : BEIRA; };
  const coxa = cor(h + 3, h + 4), canela = cor(56, 57), pe = cor(59, 60), tinta = (x, y, c, k) => { if (x < 0 || y < 0 || x >= PW || y >= PH) return; const i = (y * PW + x) * 4; b[i] = c[0] * k; b[i + 1] = c[1] * k; b[i + 2] = c[2] * k; b[i + 3] = 255; };
  const longe = (x, y, [x0, y0], [x1, y1]) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - x0 - dx * t, y - y0 - dy * t); };
  for (const [A, J, T, P] of PERNAS_DE(dir)) for (const borda of [1, 0]) for (let y = -1; y < 14; y++) for (let x = -20; x < 20; x++) {
    const cx = x + 0.5, dc = longe(cx, y, A, J) - 2.9, dl = longe(cx, y, J, T) - 2.3, dp = longe(cx, y, [T[0], P[1]], P) - 1.7, X = x + PW / 2, Y = y + 50;
    if (borda) { if (Math.min(dc, dl, dp) < 1) tinta(X, Y, BEIRA, 1); } else if (dp < 0) tinta(X, Y, pe, dp > -0.8 ? 0.8 : 1); else if (dc < 0) tinta(X, Y, coxa, y > (A[1] + J[1]) / 2 + 1 ? 0.78 : 1); else if (dl < 0) tinta(X, Y, canela, dl > -0.9 ? 0.82 : 1);
  }
  for (let y = 46; y < 50; y++) for (let x = 0; x < PW; x++) { const i = ((y + q) * PW + x) * 4, k = (y * PW + x) * 4; if (a[i + 3]) b.set(a.subarray(i, i + 4), k); }   // a barra da roupa e as mãos ficam por cima das coxas
  return b;
}
export const folhaMontada = v => guarda('m' + JSON.stringify(v), () => { const b = new Uint8ClampedArray(PW * DIRECOES * PH * 4); for (let d = 0; d < DIRECOES; d++) { const q = quadroMontado(v, d); for (let y = 0; y < PH; y++) b.set(q.subarray(y * PW * 4, (y + 1) * PW * 4), (y * PW * DIRECOES + d * PW) * 4); } return tela(PW * DIRECOES, PH, b); });
// sentado no banco (0.16.0), de frente: os pontos da própria pessoa, com as coxas encurtadas (vêm na direção de quem olha) e o resto mais baixo
const COXA = 5;
function quadroSentado(v, q) {
  const a = quadroPessoa(v, 0, q), h = QUADRIL(v) + 3, b = new Uint8ClampedArray(PW * PH * 4);
  b.set(a.subarray(0, h * PW * 4), COXA * PW * 4); b.set(a.subarray((h + COXA) * PW * 4), (h + COXA) * PW * 4); return b;
}
export const folhaSentada = v => guarda('s' + JSON.stringify(v), () => { const cv = Object.assign(document.createElement('canvas'), { width: PW * COLUNAS, height: PH }), c = cv.getContext('2d'); for (const q of [Q.PARADO, Q.RESPIRA, Q.PISCA, Q.OLHA_E, Q.OLHA_D]) c.putImageData(new ImageData(quadroSentado(v, q), PW, PH), q * PW, 0); return cv; });
export const figuraPessoa = v => guarda('f' + JSON.stringify(v), () => tela(PW, PH, quadroPessoa(v, 0, Q.PARADO)));
export const retrato = (v, cara = 'normal') => guarda('r' + cara + JSON.stringify(v), () => tela(64, 64, retratoPessoa(v, cara)));
// desenha a pessoa com os pés em (x, y); quadro = coluna da folha
export function desenharPessoa(c, folha, x, y, dir, quadro = Q.PARADO) {
  const px = Math.round(x), py = Math.round(y);
  c.fillStyle = 'rgba(20,10,40,.25)'; c.fillRect(px - 6, py - 2, 12, 3); c.fillRect(px - 4, py - 3, 8, 5);
  c.drawImage(folha, quadro * PW, dir * PH, PW, PH, px - PW / 4, py - PH / 2 + 1, PW / 2, PH / 2);
}
// a direção do desenho, com as diagonais: a do jogo continua com quatro (é a que vai para o servidor)
export function direcaoDoPasso(mx, my, dir) {
  const a = Math.abs(mx), b = Math.abs(my); if (Math.min(a, b) < Math.max(a, b) * 0.42 || !a) return dir;
  return (my > 0 ? 4 : 6) + (mx > 0 ? 1 : 0);
}
// quadro de quem está parado: respira devagar, pisca de vez em quando e às vezes olha em volta (fase = número próprio de cada um)
export function quadroParado(tempo, fase = 0, olha = true) {
  const t = tempo + fase * 1.7, p = t % 3.9;
  if (p < 0.13) return Q.PISCA;
  if (olha) { const o = t % 11; if (o > 7 && o < 7.7) return Q.OLHA_E; if (o > 7.9 && o < 8.6) return Q.OLHA_D; }
  return Math.floor(t / 0.9) % 2 ? Q.RESPIRA : Q.PARADO;
}
// quadro de quem anda, pela distância andada
export const quadroAndando = dist => Math.floor(dist / PASSO_PX) % 8;
