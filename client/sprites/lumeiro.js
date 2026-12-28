// O Lumeiro com a lanterna na mão, de costas para a câmera (cena de captura). O braço, a mão e a lanterna são da folha pintada (lumeiro-dados.js);
// a cabeça, a roupa, a mochila e os enfeites são os da própria pessoa, e a manga pega a cor da roupa ponto a ponto: manga curta mostra a pele, listra continua listra.
import { POSES } from './lumeiro-dados.js';
import { quadroPessoa, porte, PW, PH, Q } from './pessoas.js';

export const POSE = { ERGUE: 0, APONTA: 1, PUXA: 2, FESTEJA: 3 };
const DX = [14, 14, 15, 12], DY = [14, 14, 15, 15], CONTORNO = [58, 26, 40];   // onde a pose cai no quadro 48×64
const BRACO = [[15, 24, 24, 23], [15, 23, 23, 13], [13, 25, 22, 18], [16, 22, 24, 11]];   // do ombro ao punho
const NO_BRACO = [(x, y) => x > 16 || (x > 13 && y < 28), (x, y) => x > 17 || y < 23, (x, y) => x > 15 || y < 26, (x, y) => x > 18 || y < 22];
const LADO = [21, 19, 18, 20], CINTURA = [35, 36, 34, 34];   // acima do ombro só vale o que está ao lado da cabeça; abaixo da cintura são as pernas
const VISOR = [[[22, 18], [23, 17], [24, 16], [25, 15]], [[26, 10], [27, 9], [28, 8], [29, 7]], [[25, 16], [25, 15], [26, 14], [27, 13]], [[25, 7], [25, 6], [25, 5], [25, 4]]];
const LENTE = [[29, 12], [32, 6], [30, 11], [25.5, 1]];
const COMPRIDAS = new Set(['manto', 'vestido', 'capa', 'jaleco', 'quimono', 'avental', 'casaco']);   // com estas (e com saia ou asas) as pernas ficam as da figura parada
// o meio da lente, em pontos a partir do meio dos pés
export const lenteDaPose = (pose, corpo) => [LENTE[pose][0] + DX[pose] + 0.5 - PW / 2, LENTE[pose][1] + DY[pose] + 0.5 + (corpo === 'pequeno' ? 6 : 0) - 62];

const luz = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, vezes = (c, k) => c.map(v => Math.min(255, Math.round(v * k)));
const deHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export function quadroLanterna(v, pose, { claro, cor, anel, barras = 4 }) {
  const { corpo, ...inteiro } = v, o = quadroPessoa(inteiro, 7, Q.PARADO), liso = quadroPessoa({ ...inteiro, mochila: undefined, extraTipo: undefined, laco: undefined, cachecol: undefined, cabeloTipo: 'careca', chapeuTipo: 'nenhum' }, 7, Q.PARADO);
  const L = POSES[pose], dx = DX[pose], dy = DY[pose], pega = (a, x, y) => { const i = (y * PW + x) * 4; return a[i + 3] ? [a[i], a[i + 1], a[i + 2]] : null; };
  const poe = (x, y, c) => { const i = (y * PW + x) * 4; if (x < 0 || y < 0 || x >= PW || y >= PH) return; if (!c) { o[i + 3] = 0; return; } o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255; };
  const velho = o.slice(), memo = new Map();
  // a cor principal de um pedaço da linha: o contorno e as dobras ficam de fora
  const daLinha = (x0, x1, y) => { const k = x0 * 1e4 + x1 * 100 + y; if (memo.has(k)) return memo.get(k); const l = []; for (let x = x0; x <= x1; x++) { const c = pega(liso, x, y); if (c) l.push(c); } l.sort((a, b) => luz(a) - luz(b)); const c = l[Math.floor(l.length * 0.72)] || CONTORNO; memo.set(k, c); return c; };
  const pernas = pose > 0 && !COMPRIDAS.has(v.roupaTipo) && !v.capa && !v.avental && v.calcaTipo !== 'saia' && v.extraTipo !== 'asas';
  for (let y = 35; y < 50; y++) for (let x = 26; x < PW; x++) poe(x, y, null);
  if (pernas) for (let y = CINTURA[pose] + dy; y < PH; y++) for (let x = y < 52 ? 18 : 14; x < 34; x++) poe(x, y, null); else for (let x = 26; x < 30; x++) poe(x, 49, pega(liso, x, 49));
  for (let y = 50; y < 52; y++) for (let x = 30; x < PW; x++) if (!COMPRIDAS.has(v.roupaTipo) && v.extraTipo !== 'asas') poe(x, y, null);   // a mão que ficava solta ao lado da calça
  const [ox, oy, mx, my] = BRACO[pose], dd = (mx - ox) ** 2 + (my - oy) ** 2, pele = deHex(v.pele || '#f2c19a'), cinza = { x: [126, 134, 150], y: [92, 98, 114], z: [64, 68, 84] };
  for (let y = 0; y < L.length; y++) for (let x = 0; x < L[y].length; x++) {
    const k = L[y][x], X = x + dx, Y = y + dy; if (k === '.') continue;
    if (y >= CINTURA[pose]) { if (!pernas) continue; } else if (y < 22 ? x < LADO[pose] + (y < 13 ? 2 : 0) : x < 26 - dx) continue;
    let c = CONTORNO;
    if (k === 'G') c = barras ? claro : [44, 40, 56]; else if (cinza[k]) c = cinza[k];
    else if (k === 'a') c = pele; else if (k === 'b') c = vezes(pele, 0.88); else if (k === 'c') c = vezes(pele, 0.7);
    else if (k > '0' && k < '4') { const t = NO_BRACO[pose](x, y) ? Math.max(0, Math.min(1, ((x - ox) * (mx - ox) + (y - oy) * (my - oy)) / dd)) : -1; c = vezes(t < 0 ? daLinha(19, 25, Math.min(48, Y)) : daLinha(28, 31, 40 + Math.round(t * 7)), [1, 0.8, 0.6][k - 1]); }
    else if (k > '3' && k < '7') c = vezes(daLinha(17, 28, Math.max(51, Math.min(57, Y))), [1, 0.76, 0.6][k - 4]);
    else if (k === '7' || k === '8') c = vezes(daLinha(24, 30, 60), k === '7' ? 1.1 : 0.8);
    poe(X, Y, c);
  }
  VISOR[pose].forEach(([x, y], i) => poe(x + dx, y + dy, i < barras ? cor : [38, 34, 50])); if (anel) { const [x, y] = VISOR[pose][0]; poe(x + dx + 1, y + dy, anel); }
  // mochila, asas e cachecol voltam por cima do tronco; o que ficava atrás do braço aparece só no vão
  for (let y = 34; y < 50; y++) for (let x = 24; x < PW; x++) { const a = pega(velho, x, y), b = pega(liso, x, y); if (a && (!b || luz(a) !== luz(b)) && (x < 28 || !pega(o, x, y))) poe(x, y, a); }
  return porte(o, corpo);
}
