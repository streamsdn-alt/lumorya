// As criaturas na tela (1.24): 276 formas, cada uma com cinco vistas (frente, diagonal, lado, diagonal de costas e costas); as três da direita são o espelho.
// Os pontos vêm de vistas-dados.js; o movimento (respirar, bater asas, andar) é feito aqui, quadro a quadro, pelas regras de andar.js. Os efeitos soltos ficam em efeitos-vivos.js.
import { infla } from './infla.js';
import { VISTAS_DADOS as DADOS } from './vistas-dados.js';
import { jeitoDeAndar, mover } from './andar.js';
import { efeitoVivo } from './efeitos-vivos.js';
import { MANTOS } from '../../content/vitrine.js';
import { tomDe, marcaDe } from '../../engine/unico.js';

export const TAM = 84, PES = 4;                                       // o quadro é quadrado; os pés ficam 4 pixels acima da borda de baixo
export const VISTAS = 'FDLEC';                                        // frente, diagonal de frente, lado, diagonal de costas, costas (todas olham para a esquerda)
export const vistaDaDirecao = dir => 'FLLCDDEE'[dir] || 'F';          // na ordem das direções de pessoas.js
export const espelhaVista = dir => dir === 2 || dir === 5 || dir === 7;
// 0.9.0: quem não é da Coleção e tem desenho próprio, de qualquer tamanho (o Guardião do Farol): sempre com os pés a PES pontos da borda de baixo
const ESPECIAIS = new Map();
export function porEspecial(sp, tela, medida) { ESPECIAIS.set(sp, { tela, medida }); }
export const ehEspecial = sp => ESPECIAIS.has(sp);
export const temSprite = (sp, est = 0) => ESPECIAIS.has(sp) || !!DADOS[`${sp}:${est}`];
const formaCerta = (sp, est) => { let e = Math.max(0, est | 0); while (e > 0 && !temSprite(sp, e)) e--; return e; };   // forma fora da lista nunca derruba quem desenha
const CADA = 96, quadros = new Map(), abertos = new Map();            // CADA é só o número de espécies, para a guarda não crescer sem fim
// guarda com limite: o que não é usado há mais tempo sai primeiro (celular tem pouca memória)
function daGuarda(mapa, chave, limite, faz) { let v = mapa.get(chave); if (v) { mapa.delete(chave); mapa.set(chave, v); return v; } v = faz(); mapa.set(chave, v); if (mapa.size > limite) mapa.delete(mapa.keys().next().value); return v; }
function abrir(sp, est) {
  return daGuarda(abertos, sp + ':' + est, CADA, () => {
    const [med, cor, z] = DADOS[`${sp}:${est}`], n = i => med[i * 3] * med[i * 3 + 1], total = [0, 1, 2, 3, 4].reduce((a, i) => a + n(i), 0), t = infla(Uint8Array.from(atob(z), c => c.charCodeAt(0)), total), h = c => c.match(/../g).map(x => parseInt(x, 16));
    let ini = 0; const v = {}; for (let i = 0; i < 5; i++) { v[VISTAS[i]] = { L: med[i * 3], A: med[i * 3 + 1], topo: med[i * 3 + 2], pontos: t.subarray(ini, ini + n(i)) }; ini += n(i); }
    return { v, cores: h(cor) };
  });
}
export function pontosDaVista(sp, est, v) { if (!temSprite(sp, est)) return null; const a = abrir(sp, est); return { ...a.v[v], cores: a.cores }; }
// largura, altura e linha das costas, sem abrir o desenho
export function medidaDaVista(sp, est, v = 'F') { if (ESPECIAIS.has(sp)) return ESPECIAIS.get(sp).medida; const d = DADOS[`${sp}:${formaCerta(sp, est)}`][0], i = VISTAS.indexOf(v) * 3; return { L: d[i], A: d[i + 1], topo: d[i + 2] }; }
// os números das cores num quadro (0 = vazio). quadro: 0 a 7 parado; anda: 0 a 3 andando; jeito: só para quem voa montado
export function pontosDoQuadro(sp, est, quadro = 0, anda = null, v = 'F', jeito = null) { const p = abrir(sp, est).v[v]; return mover(p, { sp, est, v, quadro: quadro & 7, anda, jeito: jeito || jeitoDeAndar(sp, est) }, TAM, PES); }

// 0.23.0: o Prismático. O corpo vira luz branca com sombra violeta, e as partes que já brilhavam recebem as sete cores, do alto ao pé. A cor de cada ponto depende
// da cor de origem e do lugar no corpo, contado a partir dos pés: assim o arco não escorrega quando a criatura anda.
const SETE = [[255, 201, 60], [255, 122, 66], [238, 78, 150], [170, 104, 255], [92, 140, 255], [52, 208, 226], [92, 214, 120]], RAMPA = [[44, 28, 92], [104, 74, 176], [190, 166, 240], [255, 250, 252]];
const parte = (l, k) => l[Math.min(l.length - 1, Math.floor(l.length * k))], limite = v => Math.max(0, Math.min(1, v));
function regua(a) {   // o que é escuro, claro e aceso nesta criatura; uma conta só por desenho
  if (a.regua) return a.regua; const n = a.cores.length / 3, claro = [], aceso = []; for (let i = 0; i < n; i++) { const r = a.cores[i * 3], g = a.cores[i * 3 + 1], b = a.cores[i * 3 + 2], M = Math.max(r, g, b); claro.push(r * 0.3 + g * 0.59 + b * 0.11); aceso.push(M - Math.min(r, g, b)); }
  const L = [], S = []; for (const p of a.v.F.pontos) if (p) { L.push(claro[p - 1]); S.push(aceso[p - 1]); } L.sort((x, y) => x - y); S.sort((x, y) => x - y); const lo = parte(L, 0.04), hi = parte(L, 0.97), corte = parte(S, 0.5);
  return a.regua = { t: claro.map(v => limite((v - lo) / (hi - lo + 1))), marca: aceso.map(v => limite((v - corte) / 55)), contorno: claro.map(v => v < lo + 8) };
}
export function corPrisma(a, p, x, y, L, A) {   // x a partir do meio do corpo; y, dos pés para cima
  const R = regua(a), i = p - 1, t = R.t[i]; if (R.contorno[i]) return RAMPA[0]; const u = t * 2.999, k = Math.floor(u), f = Math.max(0, Math.min(5.999, ((1 - y / A) * 0.78 + (x / L + 0.5) * 0.3) * 6)), q = Math.floor(f), m = Math.min(1, Math.max(R.marca[i], 0.72) * (t > 0.86 ? (1 - t) / 0.14 * 0.8 + 0.12 : 1)), forca = 0.58 + 0.62 * t;
  return [0, 1, 2].map(c => { const base = RAMPA[k][c] + (RAMPA[k + 1][c] - RAMPA[k][c]) * (u - k), arco = Math.min(255, (SETE[q][c] + (SETE[q + 1][c] - SETE[q][c]) * (f - q)) * forca); return Math.round(base + (arco - base) * m); });
}
const tela = () => Object.assign(document.createElement('canvas'), { width: TAM, height: TAM });
// os pontos já com cor (vermelho, verde, azul, alfa); Prismático ou não
export function pintada(sp, e, shiny, quadro = 0, anda = null, v = 'F', jeito = null, d = new Uint8ClampedArray(TAM * TAM * 4)) {
  const g = pontosDoQuadro(sp, e, quadro, anda, v, jeito), a = abrir(sp, e), cor = a.cores, { L, A } = a.v[v];
  for (let i = 0; i < g.length; i++) { const p = g[i]; if (!p) continue; const o = i * 4, q = p * 3, r = shiny ? corPrisma(a, p, i % TAM + 0.5 - TAM / 2, TAM - PES - Math.floor(i / TAM), L, A) : null; d[o] = r ? r[0] : cor[q - 3]; d[o + 1] = r ? r[1] : cor[q - 2]; d[o + 2] = r ? r[2] : cor[q - 1]; d[o + 3] = 255; }
  return d;
}
export function spriteCriatura(sp, est, shiny, quadro = 0, anda = null, v = 'F', jeito = null) {
  if (ESPECIAIS.has(sp)) return ESPECIAIS.get(sp).tela(est);
  const e = formaCerta(sp, est);
  return daGuarda(quadros, `${sp}:${e}:${shiny ? 1 : 0}:${v}${quadro & 7}:${anda}:${jeito || ''}`, 420, () => { const cv = tela(), c = cv.getContext('2d'), im = c.createImageData(TAM, TAM); pintada(sp, e, shiny, quadro, anda, v, jeito, im.data); c.putImageData(im, 0, 0); return cv; });
}
// o manto da loja: as cores da criatura passam para a rampa do manto pela claridade; o contorno e o branco dos olhos continuam. Só vale para quem está sendo montado.
export function vestirManto(base, manto) {
  let g = mantos.get(manto); if (!g) mantos.set(manto, g = new WeakMap()); if (g.has(base)) return g.get(base);
  const R = MANTOS[manto].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), cv = tela(), c = cv.getContext('2d'); c.drawImage(base, 0, 0); const im = c.getImageData(0, 0, TAM, TAM), d = im.data;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255; if (l < 0.17) continue; const t = Math.min(0.999, (l - 0.17) / 0.75) * (R.length - 1), k = Math.floor(t); for (let q = 0; q < 3; q++) d[i + q] = R[k][q] + (R[k + 1][q] - R[k][q]) * (t - k); }
  c.putImageData(im, 0, 0); g.set(base, cv); return cv;
}
const mantos = new Map();
// 1.18: o desenho de uma criatura em particular: o tom dele (um pouco mais frio ou mais quente) e, em poucos, a marca de nascença. Sem id, é o desenho da espécie.
export const TOM = { '-2': 'rgba(60,110,255,.17)', '-1': 'rgba(60,110,255,.08)', 1: 'rgba(255,150,40,.09)', 2: 'rgba(255,150,40,.18)' };
const MARCAS = [null, ['..a..', 'aaaaa', '.aaa.', '.a.a.'], ['aa.aa', 'aaaaa', '.aaa.', '..a..'], ['.aa', 'aa.', 'aa.', '.aa']];
export function spriteDe(m, quadro = 0, anda = null, v = 'F', jeito = null) {
  const base = spriteCriatura(m.sp, m.est, m.shiny, quadro, anda, v, jeito), tom = ESPECIAIS.has(m.sp) ? 0 : tomDe(m), marca = ESPECIAIS.has(m.sp) ? 0 : 'FDL'.includes(v) ? marcaDe(m) : 0; if (!tom && !marca) return base;
  return daGuarda(quadros, `${m.sp}:${m.est}:${m.shiny ? 1 : 0}:${v}${quadro & 7}:${anda}:${jeito || ''}:u${tom}:${marca}`, 420, () => {
    const cv = tela(), c = cv.getContext('2d'); c.drawImage(base, 0, 0); c.globalCompositeOperation = 'source-atop';
    if (tom) { c.fillStyle = TOM[tom]; c.fillRect(0, 0, TAM, TAM); }
    if (marca) { const my = TAM - PES - Math.round(medidaDaVista(m.sp, m.est, v).A * 0.4); c.fillStyle = '#fff6d8'; MARCAS[marca].forEach((l, i) => [...l].forEach((q, k) => { if (q === 'a') c.fillRect(TAM / 2 - 2 + k, my + i, 1, 1); })); }   // no meio do corpo, um pouco abaixo da metade
    return cv;
  });
}
// a pilha que o desenho de frente ocupa no quadro, com a folga do movimento
export function caixaDaForma(sp, est) { if (ESPECIAIS.has(sp)) { const s = ESPECIAIS.get(sp).tela(est); return { x: 24, y: 0, w: s.width - 40, h: s.height }; } const { L, A } = medidaDaVista(sp, est), w = Math.min(TAM, L + 6), h = Math.min(TAM - PES + 1, A + 5); return { x: Math.round((TAM - w) / 2), y: TAM - PES + 1 - h, w, h }; }

// quem quer saber onde cada criatura foi desenhada (o brilho do mapa) se liga aqui
export const ACENDE = { fn: null };
// desenha com os pés em (x, y); escala 0.5 no mapa, 1 na batalha
// passo: nada = parada; um número (a distância andada, em pixels do mapa) = caminhando, e ele escolhe o quadro da caminhada.
// dir: a direção de 0 a 7 (como a das pessoas). Sem ela, vale face (< 0 esquerda, > 0 direita): de lado quando anda, na diagonal quando para, de frente sem nada.
// vivo: false = sem os efeitos soltos (reflexo na água, sombra)
export function desenharCriatura(c, m, x, y, tempo, escala = 1, face = 0, passo = null, dir = null, vivo = true) {
  const d = dir ?? (!face ? 0 : passo != null ? (face > 0 ? 2 : 1) : face > 0 ? 5 : 4), v = vistaDaDirecao(d), esp = espelhaVista(d), X = Math.round(x), Y = Math.round(y);
  const anda = passo == null ? null : Math.floor(passo / 5) & 3, s = spriteDe(m, anda == null ? Math.floor(tempo * 6) & 7 : 0, anda, v), n = TAM * escala;
  c.save(); c.translate(X, Y); if (esp) c.scale(-1, 1); c.drawImage(s, -n / 2, -n + PES * escala, n, n); c.restore();
  if (vivo && ACENDE.fn && escala === 0.5) ACENDE.fn(m, X, Y, v, esp, spriteCriatura(m.sp, m.est, m.shiny, anda == null ? Math.floor(tempo * 6) & 7 : 0, anda, v));
  if (vivo && tempo) efeitoVivo(c, m, X, Y, tempo, escala, esp ? 1 : -1, medidaDaVista(m.sp, m.est, v), v);
}
