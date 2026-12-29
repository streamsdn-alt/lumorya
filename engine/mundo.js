// Monta o mundo a partir das plantas aprovadas (content/mapas/) e do conteúdo das regiões. Sempre igual para a mesma semente, então cliente e servidor enxergam o mesmo mapa.
import { VARIEDADES, MACIAS } from '../content/variedades.js';
import { MAPAS, MAPA_INICIAL, REGIOES } from '../content/regioes.js';
import { CORREDORES, TAMANHO } from '../content/galeria.js';
import { SALAS, SALA, MOVEIS } from '../content/interiores.js';
import { MOBILIA } from '../content/casa.js';
import { medidas, baseDe, usosDaCasa } from './casa.js';
import { DESAFIADORES, EM_BREVE } from '../content/desafios.js';
import { SEGREDOS } from '../content/segredos.js';
import { LEMBRANCAS } from '../content/lembrancas.js';
import { VOLTAS } from '../content/voltas.js';
import { BASE, ESPACO, EXTRAS, FORA, SERVICO_DE, PORTA_DE } from '../content/marcos.js';
import { CIDADES } from '../content/cidade.js';
import { TUNEIS, PORTEIRAS, ESTEIRAS, SINOS, MARE, PASSO_SECO, ARENA, ACHADOS_EXTRAS } from '../content/lugares.js';
import * as ILHA1 from '../content/mapas/ilha1.js';
import * as ILHA2 from '../content/mapas/ilha2.js';
import * as ALTAR from '../content/mapas/altar.js';
import * as FENDA from '../content/mapas/fenda.js';
import { infla } from './infla.js';

export const CHAO = ['mar', 'areia', 'grama', 'grama_escura', 'calcada', 'rocha', 'cinza', 'neve', 'breu', 'laje', 'trilha', 'agua', 'ponte', 'vazio', 'muro', 'parede', 'rodape', 'parede_fria', 'rodape_frio', 'assoalho', 'ladrilho', 'tapete', 'soleira',
  'praia', 'lama', 'relva', 'duna', 'capim', 'ferrugem', 'recife', 'deque',
  'assoalho_escuro', 'ladrilho_verde', 'carpete', 'parede_azul', 'rodape_azul', 'parede_verde', 'rodape_verde', 'parede_rosa', 'rodape_rosa', 'lava', 'gelo_liso', 'rua',
  'nuvem', 'banco', 'esteira', 'trilha_mata', 'trilha_lago', 'trilha_pedra', 'trilha_cinza', 'trilha_neve', 'trilha_breu', 'trilha_concha', 'trilha_lama', 'trilha_jade', 'trilha_duna', 'trilha_vento', 'trilha_ferro', 'trilha_recife',
  'luz', 'terra_ambar', 'pedra_violeta', 'pedra_sombria', 'calcada_vitral', 'rua_vitral', 'laje_vitral', 'grama_ambar', 'grama_neve', 'grama_lilas'];   // ilha 2: a rachadura de luz e os chãos do Vitral, do Cânion, das Ruínas e da Fenda
// 2.0: cada bioma tem a sua trilha   // 1.19: acabamentos da casa (a lista só cresce no fim)   // 1.16: os chãos da Ilha do Vitral entram no fim da lista (os números de antes não mudam)
export const OBJ = [null, 'arvore', 'arvore_escura', 'pedra', 'pedra_quente', 'pinheiro', 'coluna', 'flor', 'cogumelo', 'junco', 'cascalho', 'brasa', 'gelo', 'cristal',
  'coqueiro', 'mangue', 'bambu', 'cacto', 'arbusto', 'sucata', 'destroco', 'concha', 'broto', 'tufo_seco', 'flor_amarela', 'parafuso', 'coral',
  'barreira', 'muralha', 'recifes'];   // 2.0: o que separa os biomas, a muralha da Cidade e as pedras do mar   // 1.16: Ilha do Vitral
const SOLIDO_OBJ = new Set(['arvore', 'arvore_escura', 'pedra', 'pedra_quente', 'pinheiro', 'coluna', 'coqueiro', 'mangue', 'bambu', 'cacto', 'arbusto', 'sucata', 'destroco', 'barreira', 'muralha', 'recifes']);
const C = Object.fromEntries(CHAO.map((n, i) => [n, i])), O = Object.fromEntries(OBJ.map((n, i) => [n, i]));

export function hash2(x, y, s = 0) { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 2246822519); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }
// qual desenho este objeto usa neste tile
const TABELA = {}; for (const k in VARIEDADES) { const e = Object.entries(VARIEDADES[k]), t = e.reduce((a, [, p]) => a + p, 0); let s = 0; TABELA[k] = e.map(([n, p]) => [n, s += p / t]); }
export function qualDesenho(obj, x, y, regiao) { const t = TABELA[regiao + ':' + obj] || TABELA[obj], r = hash2(x, y, 77); for (const [n, a] of t) if (r < a) return n; return t[t.length - 1][0]; }
// a planta macia deste tile (moita, flor, capim alto), ou null
export function plantaEm(m, tx, ty) { if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return null; const i = ty * m.w + tx, o = OBJ[m.obj[i]]; if (!o || o === 'muralha' || o === 'barreira') return null; const n = qualDesenho(o, tx, ty, (REGIOES[m.reg[i]] || {}).id); return MACIAS.test(n) ? n : null; }
function ruido(x, y, s) {   // ruído de valor suavizado
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y, s) => ruido(x, y, s) * 0.65 + ruido(x * 2.1, y * 2.1, s + 7) * 0.35;
const PLANTAS = { ilha1: ILHA1, ilha2: ILHA2, altar: ALTAR, fenda: FENDA }, ABERTAS = {};
// a grade da planta, aberta uma vez só: w × h letras de chão, depois de parede, depois de região (as letras estão em tools/plantas_jogo.py)
function gradeDe(id) {
  if (ABERTAS[id]) return ABERTAS[id]; const { PLANTA: P, GRADE } = PLANTAS[id], b = atob(GRADE), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return ABERTAS[id] = { P, g: infla(u, P.w * P.h * 3) };
}
const TRILHA_DE = { campo: 'trilha', bosque: 'trilha_mata', lago: 'trilha_lago', pedreira: 'trilha_pedra', vulcao: 'trilha_cinza', pico: 'trilha_neve', ruinas: 'trilha_breu', arena: 'trilha_neve', praia: 'trilha_concha', mangue: 'trilha_lama', bambuzal: 'trilha_jade', dunas: 'trilha_duna', turbinas: 'trilha_vento', sucata: 'trilha_ferro', baia: 'trilha_recife', arena2: 'ponte', porto_arca: 'deque', vila: 'rua', canion: 'trilha_duna', ruinas2: 'trilha_breu', cais: 'trilha_concha', vitral: 'rua_vitral', altar: 'trilha_neve', fenda: 'trilha_breu', cais_fenda: 'trilha_breu' };
const letra = c => c.charCodeAt(0), V4 = [[0, 1], [0, -1], [1, 0], [-1, 0]];
// id: nome do mapa em MAPAS (content/regioes.js). O mesmo gerador serve para todas as ilhas; cada uma sai sempre igual, tile por tile.
// opcoes (só para os testes): marcos: false deixa de fora marcos e peças dos lugares; cidade: false, os enfeites das cidades; porto: false, o cais.
// tábuas da planta que sobram em volta das pontes com porteira [x, y, largura, altura, o que vira]
// pontes e píeres retos: a planta trazia as tábuas em escada. limpa: [x, y, largura, altura] onde as tábuas velhas saem · tabuas: os retângulos novos · sobra: o líquido que volta (sem ele, vale o chão mais perto)
const PONTES_RETAS = {
  ilha1: [{ limpa: [205, 186, 10, 8], tabuas: [[209, 187, 3, 5]], sobra: 'agua' }, { limpa: [143, 214, 20, 16], tabuas: [[159, 215, 2, 11], [157, 226, 6, 3]], tipo: 'deque' }, { limpa: [187, 224, 22, 9], tabuas: [[189, 229, 12, 3]], tipo: 'deque' }],
  ilha2: [{ limpa: [78, 91, 10, 8], tabuas: [[81, 92, 3, 5]], sobra: 'luz' }, { limpa: [194, 99, 12, 6], tabuas: [[199, 100, 3, 4]], sobra: 'luz' }, { limpa: [221, 171, 11, 6], tabuas: [[225, 172, 3, 4]], sobra: 'luz' }, { limpa: [268, 174, 9, 6], tabuas: [[270, 175, 5, 4]], sobra: 'luz' }, { limpa: [70, 235, 9, 7], tabuas: [[72, 237, 5, 3]], sobra: 'luz' }],
};
const SO_PELA_PONTE = { ilha2: [[142, 190, 8, 3, 'luz'], [142, 200, 8, 3, 'luz'], [108, 164, 6, 3, 'trilha_neve']] };
// de onde se chega andando: a praça da cidade e as duas pontas de cada jangada
export const partidas = m => [[m.inicio.x, m.inicio.y], ...(m.tuneis || []).flatMap(t => t.pontas)].map(p => p.map(Math.floor));
export function gerarMundo(id = MAPA_INICIAL, opcoes = {}) {
  const M = MAPAS[id]; if (!M) throw new Error('Mapa desconhecido: ' + id);
  const REG = M.regioes, B0 = M.base, G = SEGREDOS[id], doMapa = d => (d.mapa || MAPA_INICIAL) === id, { P, g } = gradeDe(id), { w, h, semente: S } = M.mundo, n = w * h;   // REG: as regiões deste mapa (índice local); B0 + índice local = índice em REGIOES
  if (P.w !== w || P.h !== h) throw new Error('A planta não bate com o tamanho do mapa: ' + id);
  const chao = new Uint8Array(n), reg = new Uint8Array(n).fill(255), obj = new Uint8Array(n), solido = new Uint8Array(n), trilha = new Uint8Array(n), alto = new Uint8Array(n);
  const lugares = P.lugares.filter(l => REG.some(r => r.id === l.regiao)).map(l => ({ ...l, regiao: l.regiao === 'porto' ? 'porto_arca' : l.regiao })), clareiras = [];
  // 1. o terreno, letra por letra
  for (let i = 0; i < n; i++) {
    const c = String.fromCharCode(g[i]), p = String.fromCharCode(g[n + i]), r = g[2 * n + i] - 48, R = REG[r], x = i % w, y = (i - x) / w;
    if (c === 'm' || (!R && P.regioes[r])) { chao[i] = C.mar; solido[i] = 1; if (p !== '.' && (x + y) % 2 === 0) obj[i] = O.recifes; continue; }
    reg[i] = R ? B0 + r : 255; const base = C[(R || REG[0]).chao], tr = C[TRILHA_DE[(R || REG[0]).id]];
    chao[i] = { a: C.agua, l: C.lava, g: C.gelo_liso, s: R && R.id === 'pico' ? C[R.chao2] : C.areia, t: tr, d: tr, c: tr, p: C.ponte, v: C.deque, k: C.banco, u: C.luz, q: C[(R || REG[0]).chao2] }[c] ?? base;
    if ('tdcpv'.includes(c)) trilha[i] = 1; if (c === 'a' || c === 'l' || c === 'u') solido[i] = 1;
    if (c === 'h' || c === 'f') alto[i] = 1;
    if (p === 'b' || p === 'c' || c === 'f') { solido[i] = 1; trilha[i] = 0; if ((x + y) % 2 === 0) obj[i] = chao[i] === C.agua || chao[i] === C.areia ? O.recifes : O.barreira; if ('tdc'.includes(c)) chao[i] = base; }
    else if (p === 'x' || p === 'n') solido[i] = 1;
  }
  // o rio de luz: pontas de água que sobraram do lado dele viram luz, e as tábuas tortas em volta das pontes saem
  for (let i = w; i < n - w; i++) if (chao[i] === C.agua && [1, -1, w, -w].some(k => chao[i + k] === C.luz)) chao[i] = C.luz;
  for (const [X, Y, a, b, k] of SO_PELA_PONTE[id] || []) for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) { const i = y * w + x; if (chao[i] !== C.ponte) continue; chao[i] = C[k]; solido[i] = k === 'luz' ? 1 : 0; trilha[i] = k === 'luz' ? 0 : 1; }
  for (const { limpa: [X, Y, a, b], tabuas, sobra, tipo = 'ponte' } of PONTES_RETAS[id] || []) {
    const velhas = []; for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) if (chao[y * w + x] === C[tipo]) velhas.push(y * w + x);
    const de = velhas.map(i => { if (sobra) return [C[sobra], 1, 0]; for (let r = 1; r < 9; r++) for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const k = i + v * w + u; if (Math.max(Math.abs(u), Math.abs(v)) === r && chao[k] !== C[tipo]) return [chao[k], chao[k] === C.agua ? 1 : 0, trilha[k]]; } return [chao[i], 0, 0]; });
    velhas.forEach((i, k) => { [chao[i], solido[i], trilha[i]] = de[k]; });
    for (const [x0, y0, c, d] of tabuas) for (let y = y0; y < y0 + d; y++) for (let x = x0; x < x0 + c; x++) { const i = y * w + x; chao[i] = C[tipo]; solido[i] = 0; obj[i] = 0; trilha[i] = 1; }
  }
  // na ilha de mar, a lagoa que encosta no mar é mar também: a água é uma só
  if (MARE.mapa === id) { const f = [], limpou = new Set(); for (let i = w; i < n - w; i++) if (chao[i] === C.agua && [1, -1, w, -w].some(k => chao[i + k] === C.mar)) { chao[i] = C.mar; f.push(i); } for (let k = 0; k < f.length; k++) for (const q of [1, -1, w, -w]) { const i = f[k] + q; if (chao[i] === C.agua) { chao[i] = C.mar; f.push(i); } else if (chao[i] === C.deque && !limpou.has(i)) { limpou.add(i); f.push(i); } } }
  for (const [X, Y, a, b, r] of PASSO_SECO[id] || []) for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) { const i = y * w + x; if (chao[i] === C.mar) { chao[i] = C.banco; solido[i] = 0; obj[i] = 0; reg[i] = REGIOES.findIndex(q => q.id === r); } }
  // a arena do campeão: a região vira nuvem (ou mar) em volta do disco pintado
  const A = ARENA[id];
  if (A) {
    const k = REGIOES.findIndex(q => q.id === A.regiao), [cx, cy, rx, ry] = A.disco, [X, Y, a, b] = A.caminho;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, quadro = x >= A.x && x < A.x + A.lado && y >= A.y && y < A.y + A.lado, disco = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry) < 1, desce = x >= X && x < X + a && y >= Y && y < Y + b, tabua = A.pontes.some(p => x >= p[0] && x < p[0] + p[2] && y >= p[1] && y < p[1] + p[3]);
      if (disco || desce || tabua) { reg[i] = k; chao[i] = C[tabua ? 'ponte' : 'laje']; solido[i] = 0; obj[i] = 0; trilha[i] = disco ? 0 : 1; }
      else if (reg[i] === k && (quadro || chao[i] !== C.ponte)) { chao[i] = C[A.fora]; obj[i] = 0; solido[i] = 1; trilha[i] = 0; if (A.fora === 'mar') reg[i] = 255; }
    }
  }
  // a faixa limpa ao lado das trilhas
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x; if (trilha[i]) continue; busca: for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4 && trilha[i + b * w + a] === 1) { trilha[i] = 2; break busca; } }
  // 2. os lugares da planta ficam limpos: ninguém nasce em cima de uma clareira
  const limpos = [...lugares.map(l => [l.x, l.y, 4]), ...P.encontros.map(p => [...p, 5]), ...P.ninhos.map(p => [...p, 3]), ...P.portais.map(p => [...p, 3.5]), ...P.achados.map(p => [...p, 2]), ...(TUNEIS[id] || []).flatMap(t => t.pontas.map(p => [...p, 2.5]))];
  const limpo = new Uint8Array(n); for (const [cx, cy, r] of limpos) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (x >= 0 && y >= 0 && x < w && y < h && Math.hypot(x - cx, y - cy) <= r) limpo[y * w + x] = 1;
  // 3. vegetação, pedras e enfeites, em manchas
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, R = REGIOES[reg[i]]; if (!R || solido[i] || trilha[i] || limpo[i] || obj[i] || R.id === M.cidade && !R.mata || (R.chao2Limpo && chao[i] === C[R.chao2]) || (chao[i] !== C[R.chao] && chao[i] !== C[R.chao2])) continue;
    const dens = R.mata * (0.25 + 2.2 * Math.pow(fbm(x / 9, y / 9, S + 9), 2)), r1 = hash2(x, y, S + 10);
    if (r1 < dens && (x + y) % 2 === 0) { obj[i] = O[R.obst]; solido[i] = 1; } else if (R.enfeite && hash2(x, y, S + 11) < 0.06) obj[i] = O[R.enfeite];
  }
  // 4. construções, muralha, cais
  const estruturas = [], npcs = [...M.npcs], pontos = [], usos = (M.usos || []).map(u => ({ ...u })), ocupa = new Uint8Array(n);
  const por = (e, bloqueia = true) => { for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) { const i = y * w + x; obj[i] = 0; ocupa[i] = 1; if (bloqueia && !(e.vao && x >= e.vao[0] && x <= e.vao[1])) solido[i] = 1; } estruturas.push(e); return e; };
  for (const e of M.estruturas) { por(e); for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) trilha[y * w + x] = 0; }
  // 0.20.0: estas casas são desenhadas mais largas do que a base (o telhado e as paredes passam quase um quadro de cada lado): a trava acompanha o desenho
  for (const e of M.estruturas) if (CASAS_LARGAS.has(e.tipo)) for (let y = e.y; y < e.y + e.h; y++) for (const x of [e.x - 1, e.x + e.w]) { const i = y * w + x; if (ocupa[i]) continue; obj[i] = 0; ocupa[i] = solido[i] = 1; trilha[i] = 0; }
  const portas = M.estruturas.filter(e => e.sala).map(e => ({ id: e.id, sala: e.sala, nome: e.nome, x: e.x + (e.px ?? e.w / 2), y: e.y + e.h }));   // o meio da base, na linha de baixo
  const porto = opcoes.porto === false ? null : M.porto;
  if (porto) {
    const r = REGIOES.findIndex(q => q.id === porto.regiao), c = porto.cais;
    for (let y = c.y; y < c.y + c.h; y++) for (let x = c.x; x < c.x + c.w; x++) { const i = y * w + x; chao[i] = C.ponte; solido[i] = 0; obj[i] = 0; reg[i] = r; trilha[i] = 1; }
    for (const e of porto.estruturas) por(e); npcs.push({ ...porto.barqueiro }); usos.push(...porto.usos.map(u => ({ ...u })));
  }
  const Z = CIDADES[id], W = Z.muralha;
  const placas = [];
  if (W) {
    const dentro = (x, y) => Math.hypot((x + 0.5 - W.c[0]) / W.r[0], (y + 0.5 - W.c[1]) / W.r[1]) < 1, [x0, x1] = W.portoes.x, [y0, y1] = W.portoes.y, topo = W.c[1] - W.r[1], pe = W.c[1] + W.r[1] - 1, esq = W.c[0] - W.r[0], dir = W.c[0] + W.r[0] - 1;
    for (let y = topo - 1; y <= pe + 1; y++) for (let x = esq - 1; x <= dir + 1; x++) {
      const i = y * w + x; if (!dentro(x, y)) { if (Math.hypot((x + 0.5 - W.c[0]) / (W.r[0] + 2), (y + 0.5 - W.c[1]) / (W.r[1] + 2)) < 1 && SOLIDO_OBJ.has(OBJ[obj[i]])) { obj[i] = 0; solido[i] = 0; } continue; }
      reg[i] = B0; if (V4.every(([a, b]) => dentro(x + a, y + b))) continue;
      obj[i] = 0; if ((x >= x0 && x <= x1) || (y >= y0 && y <= y1)) { solido[i] = 0; continue; }
      obj[i] = O.muralha; solido[i] = 1; trilha[i] = 0; ocupa[i] = 1;
    }
    // os quatro portões: o cristal tem a cor da luz da região; não há folhas, a passagem está sempre livre. Fechado (região que ainda não existe) = ninguém passa, e a placa explica
    const lados = { norte: ['bosque', x0, topo, x1 - x0 + 1, 1], sul: ['lago', x0, pe, x1 - x0 + 1, 1], leste: ['campo', dir, y0 - 1, 1, y1 - y0 + 3], oeste: ['vulcao', esq, y0 - 1, 1, y1 - y0 + 3] };
    for (const lado in lados) {
      const [regiao, X, Y, a, b] = lados[lado], fechado = EM_BREVE.includes(regiao), deitado = a > 1;
      for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) { const i = y * w + x, coluna = deitado ? x === X || x === X + a - 1 : y === Y || y === Y + b - 1; obj[i] = 0; ocupa[i] = 1; chao[i] = coluna ? C.calcada : C.rua; solido[i] = coluna || fechado ? 1 : 0; reg[i] = REGIOES.findIndex(q => q.id === regiao); }   // o vão já é da região: quem não pode entrar para antes das folhas
      if (deitado) estruturas.push({ id: 'portao_' + lado, tipo: 'portao_' + lado, x: X, y: Y, w: a, h: b, regiao, fechado });
      else { estruturas.push({ id: 'portao_' + lado, tipo: 'portao_' + lado, x: X, y: Y, w: 1, h: 1, regiao, fechado }); estruturas.push({ id: 'portao_' + lado + '2', tipo: 'portao_' + lado, x: X, y: Y + b - 1, w: 1, h: 1, regiao, fechado }); }
      if (fechado) { const [px, py] = lado === 'norte' ? [x1 + 1, Y + 2] : lado === 'sul' ? [x1 + 1, Y - 2] : [X + 3, y0 - 2]; placas.push([px, py, regiao]); }
    }
    for (const a of W.torres) por({ id: 'torre' + a, tipo: 'torre_azul', x: Math.round(W.c[0] + Math.cos(a) * W.r[0]) - 1, y: Math.round(W.c[1] + Math.sin(a) * W.r[1]) - 1, w: 2, h: 2 });
  }
  for (const [x, y, regiao] of placas) { const i = y * w + x; if (solido[i]) continue; por({ id: 'placa_' + regiao, tipo: 'placa', x, y, w: 1, h: 1 }); usos.push({ id: 'placa_' + regiao, acao: 'placa', falas: [`${REGIOES.find(r => r.id === regiao).nome}. Este portão ainda não abriu.`], rotulo: 'Ler', x, y: y + 1, alvo: [x, y, 1, 1] }); }
  // 5. mestres: à beira do caminho, no ponto do conteúdo (ou no tile livre mais perto)
  const perto = (px, py, { regiao = null, folga = 0, foraDaTrilha = true, raio = 9, vista = null } = {}) => {
    let melhor = null, nota = 1e9; const X = Math.floor(px), Y = Math.floor(py);
    for (let y = Math.max(2, Y - raio); y <= Math.min(h - 3, Y + raio); y++) for (let x = Math.max(2, X - raio); x <= Math.min(w - 3, X + raio); x++) {
      const i = y * w + x, d = Math.hypot(x - X, y - Y); if (d >= nota || solido[i] || ocupa[i] || (foraDaTrilha && trilha[i] === 1) || (regiao && (REGIOES[reg[i]] || {}).id !== regiao) || (vista && (!vista[i] || [[-1, 1], [0, 1], [1, 1], [-1, 2], [0, 2], [1, 2], [-1, 3], [0, 3], [1, 3]].some(([a, b]) => solido[i + b * w + a] && obj[i + b * w + a])))) continue;
      let ok = true; for (let b = -folga; b <= folga && ok; b++) for (let a = -folga; a <= folga; a++) if (solido[i + b * w + a] || ocupa[i + b * w + a]) { ok = false; break; } if (ok) { nota = d; melhor = [x, y]; }
    }
    return melhor;
  };
  for (const d of DESAFIADORES.filter(doMapa)) { const [x, y] = perto(d.x, d.y, { raio: 6 }); npcs.push({ id: d.id, nome: d.nome, papel: 'desafio', desafio: d, so: d.so || null, x: x + 0.5, y: y + 0.9, dir: 0, visual: d.visual }); ocupa[y * w + x] = 1; }
  for (const p of npcs) obj[Math.floor(p.y) * w + Math.floor(p.x)] = 0;
  // 6. clareiras: uma por região, na planta. Até a 0.9.0 cada uma tinha um portal; a posição ainda serve para o mapa revelado das contas antigas
  REG.forEach((r, k) => {
    if (!P.portais[k] && !(A && A.regiao === r.id)) return;   // as ilhotas não têm portal: chega-se de barco
    const fixo = r.id === M.cidade && Z.portal, q = fixo || (A && A.regiao === r.id ? [r.centro[0] - 5, r.centro[1] - 1] : P.portais[k]), c = fixo ? null : perto(q[0], q[1], { regiao: r.id, folga: 1 }) || perto(q[0], q[1], { regiao: r.id }), [x, y] = fixo || [c[0] + 0.5, c[1] + 0.5];
    clareiras.push({ id: r.id, regiao: r.id, x, y }); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = Math.floor(y + b) * w + Math.floor(x + a); if (!solido[i]) obj[i] = 0; }
  });
  // 7. atalhos, sinos e esteiras
  const reservar = (x, y) => { const i = y * w + x; ocupa[i] = 1; if (obj[i] && solido[i]) solido[i] = 0; obj[i] = 0; };
  const tuneis = (TUNEIS[id] || []).map(t => ({ ...t, pontas: t.pontas.map(([x, y]) => { const c = perto(x, y, { foraDaTrilha: false }); reservar(...c); return [c[0] + 0.5, c[1] + 0.9]; }) }));
  const sinos = SINOS.regiao && REG.some(r => r.id === SINOS.regiao) ? SINOS.sinos.map(s => { const [x, y] = perto(s.x, s.y); reservar(x, y); reservar(x, y + 1); solido[y * w + x] = 1; estruturas.push({ id: 'sino_' + s.id, tipo: 'sino', x, y, w: 1, h: 1 }); return { ...s, x: x + 0.5, y: y + 0.9 }; }) : [];
  if (sinos.length) { const [x, y] = perto(SINOS.placa.x, SINOS.placa.y); por({ id: 'placa_sinos', tipo: 'placa', x, y, w: 1, h: 1 }); usos.push({ id: 'placa_sinos', acao: 'placa', falas: SINOS.placa.falas, rotulo: 'Ler', x, y: y + 1, alvo: [x, y, 1, 1] }); }
  if (MARE.mapa === id) MARE.placas.forEach(([X, Y], k) => { const [x, y] = perto(X, Y, { raio: 14 }); por({ id: 'placa_mare' + k, tipo: 'placa_mare', x, y, w: 1, h: 1 }); usos.push({ id: 'placa_mare' + k, acao: 'placa', mare: true, falas: ['De tarde a maré baixa e o banco de areia aparece.', 'Quando a água voltar, ela traz você até a praia.'], rotulo: 'Ler', x, y: y + 1, alvo: [x, y, 1, 1] }); });
  const esteiras = ESTEIRAS[id] || []; for (const [X, Y, a, b] of esteiras) for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) { const i = y * w + x; chao[i] = C.esteira; obj[i] = 0; solido[i] = 0; trilha[i] = 2; ocupa[i] = 1; }
  // 8. baús, prismas de energia, a fenda e os lugares do Cavaleiro. Baú com `lugar` fica no lugar da planta; o resto, num tile livre da região, longe da trilha
  const sortear = (regId, semente, distMin = 6) => {
    const r = REGIOES.findIndex(q => q.id === regId), [cx, cy] = REGIOES[r].centro; let melhor = null, nota = -1;
    for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) {
      const i = y * w + x; if (reg[i] !== r || solido[i] || trilha[i] || ocupa[i] || alto[i] || chao[i] === C.areia || chao[i] === C.banco || !chega[i]) continue;
      if (V4.filter(([a, b]) => !solido[(y + b) * w + x + a]).length < 3) continue;
      const d = Math.hypot(x - cx, y - cy); if (d < distMin || d > 34) continue;
      if (pontos.some(p => Math.hypot(p.x - x, p.y - y) < 7) || npcs.some(q => Math.hypot(q.x - x, q.y - y) < 4)) continue;
      const v = hash2(x, y, semente); if (v > nota) { nota = v; melhor = [x, y]; }
    }
    return melhor;
  };
  const chega = new Uint8Array(n), fila = partidas({ inicio: M.inicio, tuneis }); for (const [x, y] of fila) chega[y * w + x] = 1;
  for (let i = 0; i < fila.length; i++) for (const [a, b] of V4) { const x = fila[i][0] + a, y = fila[i][1] + b, k = y * w + x; if (chega[k] || solido[k]) continue; chega[k] = 1; fila.push([x, y]); }
  const ponto = (tipo, def, semente) => {
    const L = def.em ? { x: def.em[0], y: def.em[1] } : def.lugar && lugares.find(l => l.n === def.lugar), p = L ? (tipo === 'prisma' && perto(L.x, L.y, { regiao: def.regiao, folga: 1, raio: 7, vista: chega })) || (def.em && perto(L.x, L.y, { regiao: def.regiao, folga: 1, raio: 7 })) || perto(L.x, L.y, { regiao: def.regiao }) : sortear(def.regiao, semente); if (!p) return;
    const i = p[1] * w + p[0]; obj[i] = 0; ocupa[i] = 1; if (tipo !== 'cavaleiro') solido[i] = 1; pontos.push({ tipo, id: def.id, x: p[0] + 0.5, y: p[1] + 0.9, def });
  };
  G.baus.filter(b => b.lugar).forEach(b => ponto('bau', b)); G.baus.forEach((b, k) => { if (!b.lugar) ponto('bau', b, S + 100 + k); });
  if (G.passagem) ponto('fenda', G.passagem, S + 300);
  G.descansos.forEach((d, k) => ponto('prisma', d, S + 500 + k));
  G.cavaleiro.forEach((r, k) => ponto('cavaleiro', { id: 'cav_' + r, regiao: r }, S + 400 + k));
  // 9. ninhos e achados
  const cantinho = (tipo, L) => L.flatMap(([x, y], k) => { const a = perto(x, y, { raio: 5 }), c = (a && chega[a[1] * w + a[0]] && perto(x, y, { raio: 5, vista: chega })) || a; if (!c) return []; reservar(...c); return [{ id: `${tipo}_${id}_${k + 1}`, tipo, regiao: (REGIOES[reg[c[1] * w + c[0]]] || {}).id, x: c[0] + 0.5, y: c[1] + 0.9 }]; });
  const ninhos = cantinho('ninho', P.ninhos), achados = cantinho('achado', [...P.achados, ...(ACHADOS_EXTRAS[id] || [])]);
  const servicos = [];   // as casas das vilas: o que cada uma faz, na porta
  // 10. marcos e peças dos lugares: nunca em cima de trilha, porta, gente ou ponto
  if (opcoes.marcos !== false) {
    const gente = [...npcs, ...portas, ...usos.map(u => ({ x: u.x + 0.5, y: u.y + 0.5 })), ...tuneis.flatMap(t => t.pontas.map(([x, y]) => ({ x, y }))), ...ninhos, ...achados, ...pontos, ...clareiras];
    const cabe = (x, y, a, b) => { for (let v = y - 1; v <= y + b; v++) for (let u = x - 1; u <= x + a; u++) { const i = v * w + u, borda = v < y || v >= y + b || u < x || u >= x + a; if (borda ? false : trilha[i] === 1 || ocupa[i] || chao[i] === C.mar || chao[i] === C.agua || chao[i] === C.lava || chao[i] === C.luz || chao[i] === C.gelo_liso || reg[i] === 255 || obj[i] === O.barreira) return false; } return !gente.some(p => p.x > x - 0.8 && p.x < x + a + 0.8 && p.y > y - 0.2 && p.y < y + b + 1.4); };
    const pecas = [...P.marcos.filter(q => !FORA.has(q[0])).map(m => [...m, true]), ...(EXTRAS[id] || []).map(m => [...m, true]), ...lugares.flatMap(l => l.pecas.filter(q => !FORA.has(q[0])))];
    pecas.forEach(([peca, cx, cy, marco], k) => {
      const tipo = peca === 'costado' ? 'barril' : peca;   // o casco pequeno parecia barquinho de brinquedo
      const [a, b] = BASE[tipo] || [1, 1]; let q = null;
      for (let r = 0; r <= (marco ? 7 : 3) && !q; r++) for (let v = -r; v <= r && !q; v++) for (let u = -r; u <= r; u++) { if (Math.max(Math.abs(u), Math.abs(v)) !== r) continue; const x = Math.round(cx - a / 2) + u, y = Math.round(cy) - b + 1 + v; if (cabe(x, y, a, b)) { q = [x, y]; break; } }
      if (q) por({ id: `p${k}_${tipo}`, tipo, x: q[0], y: q[1], w: a, h: b, marco: !!marco || a > 3 });
      const E = PORTA_DE[tipo]; if (q && E) portas.push({ id: tipo, sala: E[0], nome: E[1], x: q[0] + a / 2 + E[2], y: q[1] + b });   // 0.10.0: a Torre Afundada tem sala por dentro
      const V = SERVICO_DE[id + ':' + tipo]; if (q && V) servicos.push({ id: `s${k}_${tipo}`, tipo: 'servico', servico: V[0], nome: V[1], x: q[0] + a / 2, y: q[1] + b + 0.7 });
    });
  }
  // 11. ruas, praça e enfeites das cidades: o que bloqueia nunca cai em porta, gente, uso ou ponto
  if (opcoes.cidade !== false) {
    for (const [k, X, Y, a, b, o] of Z.chao) for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) { const i = y * w + x, feito = /^(calcada|rua|laje)/.test(k) && chao[i] === C.luz; if ((reg[i] !== B0 && !feito) || (o && Math.hypot((x + 0.5 - X - a / 2) / (a / 2), (y + 0.5 - Y - b / 2) / (b / 2)) > 1)) continue; chao[i] = C[k]; if (feito) { solido[i] = 0; reg[i] = B0; } }   // 0.24.0: a calçada desenhada por cima do canal é chão de verdade, e dá para chegar até a beira
    if (Z.fora) for (const [k, X, Y, a, b] of Z.fora.chao) for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) { const i = y * w + x; if (chao[i] !== C[Z.fora.base] && !/^(calcada|laje)/.test(CHAO[chao[i]]) || Math.hypot((x + 0.5 - X - a / 2) / (a / 2), (y + 0.5 - Y - b / 2) / (b / 2)) > 1) continue; chao[i] = C[k]; if (OBJ[obj[i]] === 'flor') obj[i] = 0; else if (obj[i] && !ocupa[i] && /^(arvore|moita|rocha)/.test(qualDesenho(OBJ[obj[i]], x, y, (REGIOES[reg[i]] || {}).id))) { obj[i] = 0; solido[i] = 0; } }   // a grama, a flor, a árvore e a pedra bruta saem do piso; coluna e entulho ficam
    const fixo = (x, y) => ocupa[y * w + x] || trilha[y * w + x] === 1 || (solido[y * w + x] && chao[y * w + x] !== C.mar && chao[y * w + x] !== C.agua) || chao[y * w + x] === C.luz || portas.some(p => Math.abs(p.x - x - 0.5) < 1.1 && y >= p.y - 0.5 && y < p.y + 1.5) || npcs.some(p => Math.hypot(p.x - x - 0.5, p.y - y - 0.5) < 1.2) || usos.some(u => u.x === x && u.y === y);
    for (const [tipo, X, Y, a = 1, b = 1] of Z.enfeites) { let cabe = true; for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) if (fixo(x, y)) cabe = false; if (cabe) por({ id: tipo + X + '_' + Y, tipo, x: X, y: Y, w: a, h: b }); }
    for (const [o, x, y] of Z.plantas) { const i = y * w + x; if (fixo(x, y) || reg[i] !== B0 || CALCADO.test(CHAO[chao[i]])) continue; obj[i] = O[o]; solido[i] = SOLIDO_OBJ.has(o) ? 1 : 0; }
  }
  // 0.24.0: a cidade sai para o mundo pela rua inteira, sem nada no caminho
  for (const [k, X, Y, a, b] of Z.saidas || []) for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) { const i = y * w + x; chao[i] = C[k]; solido[i] = 0; obj[i] = 0; trilha[i] = 1; if (reg[i] === 255) reg[i] = B0; }
  // 12. o que abre: tocas (uma criatura tira a pedra ou o espinheiro) e porteiras (abrem por dentro, para sempre)
  const marcados = (qual, x0, y0, r) => { const L = []; for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) if (x >= 0 && y >= 0 && x < w && y < h && g[n + y * w + x] === letra(qual)) L.push([x, y]); return L; };
  const tocas = P.tocas.map(([x, y, r, , tipo], k) => ({ id: `toca_${id}_${k + 1}`, tipo, tiles: marcados('x', x, y, r + 1.5), regiao: (REGIOES[reg[Math.floor(y) * w + Math.floor(x)]] || {}).id }));
  const porteiras = (PORTEIRAS[id] || []).map(q => { const p = P.passagens.find(k => k.n === q.n), tiles = marcados('n', p.x, p.y, 6), xs = tiles.map(t => t[0]), ys = tiles.map(t => t[1]); return { ...q, tiles, x: (Math.min(...xs) + Math.max(...xs) + 1) / 2, y: Math.max(...ys) + 0.95, larg: Math.max(...xs) - Math.min(...xs) + 1 }; });
  if (id !== MAPA_INICIAL) for (const p of P.passagens) if (p.tipo === 'depois' && !porteiras.some(q => q.n === p.n)) for (const [x, y] of marcados('n', p.x, p.y, 6)) { const i = y * w + x; if (chao[i] !== C.luz) { solido[i] = 0; obj[i] = 0; } }   // passagens que não têm mais porteira
  // reservados: onde nada sorteado pode cair (pontos de exploração e obstáculos)
  const reservados = [...clareiras, ...ninhos, ...achados, ...sinos].map(p => [p.x, p.y]).concat(tuneis.flatMap(t => t.pontas));
  // 0.24.0: nenhuma árvore ou coluna solta tampa a frente de uma construção, nem a boca de uma saída da cidade
  const abreVista = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (obj[i] && solido[i] && !ocupa[i] && !['barreira', 'muralha', 'recifes'].includes(OBJ[obj[i]])) { obj[i] = 0; solido[i] = 0; } } };
  for (const e of estruturas) abreVista(e.x - 1, e.y + e.h - 1, e.x + e.w, Math.min(h - 1, e.y + e.h + 2)); for (const [, X, Y, a, b] of Z ? Z.saidas || [] : []) abreVista(Math.max(0, X - 2), Math.max(0, Y - 1), Math.min(w - 1, X + a + 2), Math.min(h - 1, Y + b + 3));
  for (const p of [...pontos, ...ninhos, ...achados]) abreVista(Math.floor(p.x) - 1, Math.floor(p.y) + 1, Math.floor(p.x) + 1, Math.min(h - 1, Math.floor(p.y) + (p.tipo === 'prisma' ? 4 : 3)));   // 0.27.0: o que se procura não fica atrás de árvore
  for (const t of tocas) for (const [x, y] of t.tiles) abreVista(x - 1, y + 1, x + 1, Math.min(h - 1, y + 3));
  for (const e of estruturas) if (ESPACO[e.tipo]) { const [a, b, c, d] = ESPACO[e.tipo]; for (let y = Math.max(0, e.y - b); y < Math.min(h, e.y + e.h + d); y++) for (let x = Math.max(0, e.x - a); x < Math.min(w, e.x + e.w + c); x++) { const i = y * w + x; if (obj[i] && !ocupa[i] && OBJ[obj[i]] !== 'barreira') { obj[i] = 0; solido[i] = 0; } } }   // 0.25.0: as peças grandes ficam com o espaço em volta livre
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (solido[i] && obj[i] && plantaEm({ w, h, obj, reg }, x, y)) solido[i] = 0; }   // 0.24.0: por dentro das moitas dá para passar
  // 0.31.0: as peças dos segredos da lanterna entram por último, em lugar já vazio, sem mudar nenhum sorteio do mapa
  if (opcoes.lembrancas !== false) for (const p of [...LEMBRANCAS.filter(L => L.mapa === id).flatMap(L => L.pecas), ...VOLTAS.filter(v => v.mapa === id)]) {   // 0.32.0: e o lugar de quem volta depois da Fagulha
    const x0 = Math.round(p.x - p.w / 2), y0 = p.y - p.h; for (let y = y0 - 1; y < p.y + 3; y++) for (let x = x0 - 1; x <= x0 + p.w; x++) { const i = y * w + x; if (ocupa[i] || OBJ[obj[i]] === 'barreira') continue; if (y >= y0 && obj[i]) { obj[i] = 0; solido[i] = 0; } if (y >= y0 && y < p.y && x >= x0 && x < x0 + p.w) solido[i] = 1; }
  }
  return { id, w, h, chao, reg, obj, solido, trilha, estruturas, npcs, pontos, portas, usos, porto, clareiras, tuneis, porteiras, tocas, sinos, esteiras, ninhos, achados, servicos, lugares, reservados, arena: A || null, marSul: porto ? 6 : 0, inicio: M.inicio, cidade: M.cidade, nome: M.nome };
}
// Uma sala de content/interiores.js, com a mesma forma de um mapa (o cliente anda e desenha do mesmo jeito). A região continua sendo a Cidade.
// casa (1.19): a casa de um jogador (engine/casa.js). Com ela, a sala 'casa' sai com o tamanho, o piso, a parede e os móveis daquela pessoa.
export function gerarSala(id, casa = null) {
  const base = SALAS[id]; if (!base) throw new Error('Sala desconhecida: ' + id); if (base.galeria) return gerarGaleria(id);
  const minha = id === 'casa' && casa, S = minha ? medidas(casa) : SALA, D = minha ? { ...base, piso: casa.piso, parede: casa.parede, tapete: null, moveis: [], usos: usosDaCasa(casa).filter(u => u.x != null) } : base;
  const parede = D.parede, rodape = parede.replace('parede', 'rodape');
  const { w, h } = S, n = w * h, chao = new Uint8Array(n), reg = new Uint8Array(n), obj = new Uint8Array(n), solido = new Uint8Array(n), trilha = new Uint8Array(n);
  reg.fill(Math.max(0, REGIOES.findIndex(r => r.id === (D.regiao || (MAPAS[D.mapa] || MAPAS[MAPA_INICIAL]).cidade))));   // 1.16: dentro de casa a região é a cidade da ilha (Cidade do Farol ou Vitral)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, piso = x > 0 && x < w - 1 && y > 1 && y < h - 1, porta = x === S.porta[0] && y === S.porta[1];
    chao[i] = C[porta ? 'soleira' : piso ? D.piso : x === 0 || x === w - 1 || y === h - 1 ? 'muro' : y === 0 ? parede : rodape === 'rodape_fria' ? 'rodape_frio' : rodape];
    solido[i] = piso || porta ? 0 : 1;
  }
  if (D.tapete) { const [tx, ty, tw, th] = D.tapete; for (let y = ty; y < ty + th; y++) for (let x = tx; x < tx + tw; x++) chao[y * w + x] = C.tapete; }
  const estruturas = D.moveis.map(([tipo, x, y, larg, g, cor], k) => { const m = MOVEIS[tipo]; return { id: tipo + k, tipo, x, y, g, cor, w: larg || m.w, h: m.h, parede: !!m.parede, chao: !!m.chao }; });
  if (minha) for (const it of casa.itens) { const M = MOBILIA[it.id], b = baseDe(it); estruturas.push({ id: 'p' + it.n, n: it.n, tipo: it.id, x: it.x, y: it.y, w: b.w, h: b.h, g: it.g, cor: it.c, parede: !!M.parede, chao: !!M.chao }); }
  for (const e of estruturas) if (!e.parede && !e.chao) for (let y = e.y - e.h + 1; y <= e.y; y++) for (let x = e.x; x < e.x + e.w; x++) solido[y * w + x] = 1;
  // a mobília é dada pela linha de baixo da base (onde encosta no chão); as estruturas guardam o canto de cima
  for (const e of estruturas) e.y = e.y - e.h + 1;
  return { id, sala: id, nome: D.nome, w, h, chao, reg, obj, solido, trilha, estruturas, npcs: D.npcs.map(p => ({ ...p })), pontos: [], portas: [], usos: (D.usos || []).map(u => ({ ...u })), cercados: D.cercados || [], mascote: D.mascote || null, saida: S.porta, entrada: S.entrada };
}
// 0.9.0: uma sala das Galerias. O chão e as peças são desenhados em client/mundo/galeria.js; aqui só onde se anda.
function gerarGaleria(id) {
  const D = SALAS[id], G = CORREDORES[id], { w, h, porta } = TAMANHO, n = w * h, chao = new Uint8Array(n), reg = new Uint8Array(n), solido = new Uint8Array(n);
  reg.fill(REGIOES.findIndex(r => r.id === MAPAS.ilha1.cidade)); chao.fill(C.laje);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) solido[y * w + x] = (x > 0 && x < w - 1 && y > 2 && y < h - 1) || (x === porta[0] && y === porta[1]) ? 0 : 1;
  for (const p of [...G.pecas.map(q => [q.tipo, q.x, q.y]), ...G.enfeites, ...(G.fogueira ? [['fogueira', ...G.fogueira]] : [])]) solido[p[2] * w + p[1]] = 1;
  if (G.fonte) solido[G.fonte.y * w + G.fonte.x] = 1; if (G.guardiao) for (const dx of [-1, 0, 1]) solido[Math.floor(G.guardiao[1] - 0.5) * w + Math.floor(G.guardiao[0]) + dx] = 1;
  return { id, sala: id, galeria: G.n, nome: D.nome, w, h, chao, reg, obj: new Uint8Array(n), solido, trilha: new Uint8Array(n), estruturas: [], npcs: [], pontos: [], portas: [], usos: [], cercados: [], mascote: null, saida: porta, entrada: TAMANHO.entrada };
}
export const CALCADO = /^(rua|calcada|laje|ponte|deque)/;   // 0.21.0: nenhuma planta nasce em rua, calçada ou laje; ali só vaso e canteiro
export const CASAS_LARGAS = new Set(['loja', 'oficina', 'mercado', 'atelie', 'moveis', 'vitral_rosacea', 'vitral_torre', 'vitral_oficina', 'vitral_hera']);
export const ehSolido = (m, tx, ty) => tx < 0 || ty < 0 || tx >= m.w || ty >= m.h || m.solido[ty * m.w + tx] === 1;
export const regiaoEm = (m, tx, ty) => REGIOES[m.reg[ty * m.w + tx]] || null;
export { SOLIDO_OBJ };
// 0.17.1: dá para falar com quem está neste ponto (em pixels)? Na rua, a um passo e meio. Dentro das casas, em volta da pessoa toda: dos lados, atrás e ao longo da frente do balcão
export function podeFalar(n, x, y) {
  const dx = Math.abs(x - n.x * 16), dy = y - n.y * 16; if (!n.conversa) return Math.hypot(dx, dy) < 24;
  return dx < 28 && dy > -24 && y < n.conversa[1] * 16 + 24;
}
