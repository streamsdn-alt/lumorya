// Cenários pintados da batalha (2.0): um por região, com os dois tablados já na pintura. Aqui a pintura é aberta, encaixada na cena (qualquer tamanho de tela)
// e tingida pela hora do jogo: manhã clara, tarde dourada e noite azul, com o que é aceso (lava, cristais, janelas) continuando aceso.
import { BATALHAS, GOLPES } from '../pinturas-dados.js';
import { luzDaHora } from './camadas.js';

// onde os pés ficam em cada pintura (0 a 1): [rival x, y, meu x, y]
export const TABLADOS = {
  vila: [.735, .468, .292, .762], campo: [.76, .468, .302, .775], bosque: [.708, .508, .332, .782], lago: [.78, .533, .318, .795], pedreira: [.742, .508, .302, .785], vulcao: [.738, .42, .282, .715],
  pico: [.745, .588, .293, .81], ruinas: [.722, .398, .298, .745], arena: [.718, .656, .262, .835], porto_arca: [.72, .42, .31, .728], praia: [.742, .588, .277, .81], mangue: [.725, .488, .322, .748],
  bambuzal: [.75, .555, .305, .805], dunas: [.77, .463, .28, .76], turbinas: [.727, .512, .316, .78], sucata: [.738, .51, .33, .8], baia: [.725, .528, .305, .775], arena2: [.71, .478, .31, .745],
};
const ACESO = { vulcao: 'fogo', porto_arca: 'fogo', vila: 'fogo', ruinas: 'cristal', pedreira: 'cristal', arena: 'cristal' };
const abertas = new Map(); let pronta = null;
const abre = dado => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/webp;base64,' + dado; });
// abre a pintura da região (e as pilhas) antes de a cortina abrir; quem já abriu responde na hora
export async function abrirPintura(id) {
  if (typeof Image === 'undefined') return; id = BATALHAS[id] ? id : 'campo';
  if (!abertas.has(id)) { if (abertas.size > 2) abertas.delete(abertas.keys().next().value); abertas.set(id, null); const im = await abre(BATALHAS[id]); if (im) abertas.set(id, im); else abertas.delete(id); }   // guarda só as três últimas: celular simples tem pouca memória
  if (!golpesTela) golpesTela = await abre(GOLPES);
}
export const temPintura = id => !!abertas.get(BATALHAS[id] ? id : 'campo');

// Encaixa a pintura na área à vista Q { w, h, x0 }: os dois tablados precisam caber com folga para o corpo de cada criatura.
export function encaixe(id, Q) {
  const [ix, iy, mx, my] = TABLADOS[id] || TABLADOS.campo, folga = 66;   // folga: do alto da cena até os pés do rival
  let H = Math.max(Q.h * 1.02, Math.min(Q.h * 1.7, (Q.h - 12 - folga) / (my - iy))); if (Q.h > 236) H = Math.min(H, Q.h * 1.06);
  let W = H * Math.max(0.84, Math.min(1.22, 0.5 * Q.w / ((ix - mx) * H))); if (Q.x0 > 0) W = Math.min(H * 1.42, Math.max(W, Q.w + Q.x0 * 2));   // no computador a pintura toma a tela toda
  let y = Q.h - 14 - my * H; if (Q.h > 236) y = Q.h - H; y = Math.min(0, Math.max(Q.h - H, y)); if (iy * H + y < folga) y = Math.min(0, folga - iy * H);
  const x = Q.x0 + Q.w / 2 - (ix + mx) / 2 * W;
  return { x: Math.round(x), y: Math.round(y), w: Math.round(W), h: Math.round(H), ini: { x: Math.round(x + ix * W), y: Math.round(y + iy * H) }, meu: { x: Math.round(x + mx * W), y: Math.round(y + my * H) } };
}
// a pintura inteira já montada e tingida, no tamanho da tela (dois pontos por ponto do jogo); refeita só quando a luz ou a tela mudam
function montar(id, im, Q, vw, VH, L) {
  const D = 2, M = 10, e = encaixe(id, Q), cv = Object.assign(document.createElement('canvas'), { width: (vw + M * 2) * D, height: (VH + M * 2) * D }), c = cv.getContext('2d'); c.scale(D, D); c.translate(M, M); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  const base = c.getTransform(), peca = (x, vira) => { c.setTransform(base); c.translate(x, e.y); if (vira) { c.translate(e.w, 0); c.scale(-1, 1); } c.drawImage(im, 0, 0, e.w, e.h); };
  for (let x = e.x - e.w + 1, k = 1; x > -e.w - M; x -= e.w - 1, k++) peca(x, k % 2);   // o que sobra dos lados é a pintura espelhada: a mata e as pedras das beiradas continuam
  for (let x = e.x + e.w - 1, k = 1; x < vw + M; x += e.w - 1, k++) peca(x, k % 2);
  peca(e.x, false); c.setTransform(base);
  const fim = e.y + e.h; if (fim < VH + M) { const h = VH + M - fim + 1; c.save(); c.translate(0, fim - 1); c.scale(1, -1); c.drawImage(cv, 0, (fim - 1 - h + M) * D, cv.width, h * D, -M, -h, vw + M * 2, h); c.restore(); }   // embaixo do painel: a pintura espelhada
  if (e.y > -M) c.drawImage(cv, 0, (e.y + M + 1) * D, cv.width, 2 * D, -M, -M, vw + M * 2, e.y + M + 1);
  if (L.noite || L.ouro) {
    const claro = ACESO[id] && L.noite ? c.getImageData(0, 0, cv.width, cv.height) : null;
    if (L.ouro) { c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(255,176,112,${0.4 * L.ouro})`; c.fillRect(-M, -M, vw + M * 2, VH + M * 2); c.globalCompositeOperation = 'soft-light'; const g = c.createLinearGradient(0, 0, 0, Q.h); g.addColorStop(0, `rgba(255,150,70,${0.7 * L.ouro})`); g.addColorStop(1, `rgba(255,214,120,${0.3 * L.ouro})`); c.fillStyle = g; c.fillRect(-M, -M, vw + M * 2, VH + M * 2); }
    if (L.noite) { c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, 0, 0, Q.h); g.addColorStop(0, `rgba(58,72,150,${0.92 * L.noite})`); g.addColorStop(1, `rgba(98,112,186,${0.88 * L.noite})`); c.fillStyle = g; c.fillRect(-M, -M, vw + M * 2, VH + M * 2); }
    c.globalCompositeOperation = 'source-over';
    if (claro) {
      const d = claro.data, fogo = ACESO[id] === 'fogo', luz = Object.assign(document.createElement('canvas'), { width: cv.width, height: cv.height }), g = luz.getContext('2d'), alto = id === 'vila' ? (e.y + e.h * .42 + M) * D : cv.height;
      for (let i = 0, n = 0; i < d.length; i += 4, n++) { const r = d[i], v = d[i + 1], b = d[i + 2]; d[i + 3] = (n / cv.width | 0) < alto && (fogo ? r > 222 && v > 96 && r - b > (id === 'vulcao' ? 105 : 128) : b > 205 && b - Math.min(r, v) > 78 && (n / cv.width | 0) > (e.y + e.h * .24 + M) * D) ? 255 : 0; }
      g.putImageData(claro, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.85 * L.noite; c.drawImage(luz, 0, 0); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 * L.noite; c.filter = 'blur(9px)'; c.drawImage(luz, 0, 0); c.restore();
    }
  }
  return { cv, e, M };
}
// desenha a pintura; devolve false se ela ainda não abriu (aí vale o fundo desenhado em código)
export function desenharPintura(c, id, Q, vw, VH, hora, pan = 0) {
  id = BATALHAS[id] ? id : 'campo'; const im = abertas.get(id); if (!im) return false;
  const L = luzDaHora('campo', hora), chave = [id, Q.w, Q.h, Q.x0, vw, VH, L.noite, L.ouro].join(); if (!pronta || pronta.chave !== chave) pronta = { chave, ...montar(id, im, Q, vw, VH, L) };
  c.drawImage(pronta.cv, -pronta.M, -pronta.M, vw + pronta.M * 2, VH + pronta.M * 2); return true;
}

// ---------- a Lumbra: uma lanterna de latão que acende com a pilha escolhida ----------
export const COR_DA_CAIXA = { comum: ['#fff0d0', '#ff9a4a', '#c8642a'], arcana: ['#ffffff', '#bfe0ff', '#7f9fc8'], soberana: ['#fffbe0', '#ffd24a', '#e09a20'] };
const lanternas = new Map();
// 32×44, um desenho por pilha e por quadro: 0 fechada · 1 entreaberta · 2 aberta · 3 brilhando
export function pintarLumbra(R, tipo, quadro) {   // R(x, y, largura, altura, cor)
  const [claro, cor, forte] = COR_DA_CAIXA[tipo] || COR_DA_CAIXA.comum, K = '#241a2e', L = ['#fbe39a', '#d9a441', '#9a6a28', '#5e3d1c'], aceso = quadro > 1;
  for (const [x, y, w, h] of [[12, 1, 8, 2], [9, 3, 3, 2], [20, 3, 3, 2], [7, 5, 3, 6], [22, 5, 3, 6]]) { R(x - 1, y - 1, w + 2, h + 2, K); } for (const [x, y, w, h] of [[12, 1, 8, 2], [9, 3, 3, 2], [20, 3, 3, 2], [7, 5, 3, 6], [22, 5, 3, 6]]) R(x, y, w, h, y < 4 ? L[0] : L[1]);   // a alça
  R(11, 8, 10, 3, K); R(12, 9, 8, 2, L[1]); R(7, 11, 18, 5, K); R(9, 11, 14, 2, L[0]); R(8, 13, 16, 2, L[1]); R(18, 13, 6, 2, L[2]);   // a tampa
  R(6, 15, 20, 21, K); R(8, 16, 16, 19, aceso ? cor : '#3b3352');   // o vidro
  if (quadro === 0) { R(8, 16, 16, 19, L[2]); for (let x = 8; x < 24; x += 4) { R(x, 16, 3, 19, x < 12 ? L[0] : x < 20 ? L[1] : L[2]); } R(8, 24, 16, 2, K); R(9, 24, 14, 1, cor); }   // de portinha fechada, só uma fresta acesa
  else {
    const m = quadro === 1 ? 4 : 0; if (m) { R(8, 16, m, 19, L[0]); R(24 - m, 16, m, 19, L[2]); R(8 + m, 16, 1, 19, K); R(23 - m, 16, 1, 19, K); }
    R(11, 19, 10, 13, aceso ? claro : forte); R(13, 21, 6, 9, aceso ? '#ffffff' : cor); R(15, 22, 2, 6, aceso ? '#ffffff' : claro); if (!m) { R(9, 17, 1, 8, '#ffffff'); R(8, 16, 1, 19, forte); R(23, 16, 1, 19, forte); }
  }
  R(5, 35, 22, 8, K); R(7, 36, 18, 2, L[1]); R(6, 38, 20, 4, L[2]); R(6, 38, 9, 1, L[0]); R(12, 38, 8, 4, K); R(13, 39, 6, 2, cor);   // a base, com a cor da pilha
  if (quadro === 3) for (const [x, y] of [[3, 12], [28, 12], [2, 24], [29, 24], [5, 7], [26, 7]]) { R(x - 1, y, 3, 1, claro); R(x, y - 1, 1, 3, '#ffffff'); }
}
function lanterna(tipo, quadro) { const k = tipo + quadro; let cv = lanternas.get(k); if (cv) return cv; cv = Object.assign(document.createElement('canvas'), { width: 32, height: 44 }); const c = cv.getContext('2d'); pintarLumbra((x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(x, y, w, h); }, tipo, quadro); lanternas.set(k, cv); return cv; }
// (x, y) = o meio da base; esc = tamanho; rot = giro
export function desenharCaixa(c, tipo, quadro, x, y, esc = 1, rot = 0) {
  const w = 32 * esc, h = 44 * esc; c.save(); c.imageSmoothingEnabled = false; c.translate(x, y - 14 * esc); if (rot) c.rotate(rot);
  c.drawImage(lanterna(tipo, quadro), -w / 2, 14 * esc - h, w, h); c.restore(); return true;
}

// ---------- os golpes pintados: disparo (quadros 0 e 1) e acerto (2 e 3) de cada elemento ----------
let golpesTela = null;
const ELEM = ['labareda', 'onda', 'folhas', 'pedras', 'gelo', 'raio', 'vento', 'sombra', 'metal', 'luta'];
export const temGolpes = () => !!golpesTela;
export function desenharGolpe(c, elem, quadro, x, y, esc = 1, rot = 0, vira = false) {
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (vira) c.scale(1, -1); const w = 44 * esc, h = 35 * esc;
  c.drawImage(golpesTela, quadro * 88, ELEM.indexOf(elem) * 70, 88, 70, -w / 2, -h / 2, w, h); c.restore();
}
