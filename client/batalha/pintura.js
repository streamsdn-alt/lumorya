// Cenários pintados da batalha (2.0): um por região, com os dois tablados já na pintura. Aqui a pintura é aberta, encaixada na cena (qualquer tamanho de tela)
// e tingida pela hora do jogo: manhã clara, tarde dourada e noite azul, com o que é aceso (lava, cristais, janelas) continuando aceso.
import { BATALHAS, GOLPES } from '../pinturas-dados.js';
import { IMPACTOS } from './impactos-dados.js';
import { luzDaHora } from './camadas.js';

// onde os pés ficam em cada pintura (0 a 1): [rival x, y, meu x, y]
export const TABLADOS = { campo: [.68, .48, .358, .765], bosque: [.703, .487, .322, .80], lago: [.66, .545, .345, .775], vulcao: [.655, .46, .325, .81], canion: [.67, .51, .35, .745], pico: [.70, .41, .345, .69], ruinas: [.665, .415, .37, .755], fenda: [.695, .52, .345, .79], altar: [.675, .54, .36, .73], torre: [.682, .445, .302, .64], galeria: [.722, .505, .302, .765], salao: [.722, .505, .302, .765] };
// regiões que usam a pintura de outra
const IGUAL = { ruinas2: 'ruinas', vitral: 'ruinas', cais: 'canion' }, qual = id => (BATALHAS[id] ? id : IGUAL[id] || 'campo');
const ACESO = { vulcao: 'fogo' };
const abertas = new Map(); let pronta = null;
const abre = dado => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/webp;base64,' + dado; });
// abre a pintura da região (e as pilhas) antes de a cortina abrir; quem já abriu responde na hora
export async function abrirPintura(id) {
  if (typeof Image === 'undefined') return; id = qual(id);
  if (!abertas.has(id)) { if (abertas.size > 2) abertas.delete(abertas.keys().next().value); abertas.set(id, null); const im = await abre(BATALHAS[id]); if (im) abertas.set(id, im); else abertas.delete(id); }   // guarda só as três últimas: celular simples tem pouca memória
  if (!golpesTela) golpesTela = await abre(GOLPES);
  for (const t of Object.keys(IMPACTOS)) if (!impactos[t]) impactos[t] = await abre(IMPACTOS[t].img);
}
export const temPintura = id => !!abertas.get(qual(id));

// Encaixa a pintura na área à vista Q { w, h, x0 }: os dois tablados precisam caber com folga para o corpo de cada criatura.
export function encaixe(id, Q) {
  const [ix, iy, mx, my] = TABLADOS[qual(id)], folga = 66;   // folga: do alto da cena até os pés do rival
  let H = Math.max(Q.h * 1.02, Math.min(Q.h * 1.7, (Q.h - 12 - folga) / (my - iy))); if (Q.h > 236) H = Math.min(H, Q.h * 1.06);
  let W = H * Math.max(0.84, Math.min(1.22, 0.5 * Q.w / ((ix - mx) * H))); if (Q.x0 > 0) W = Math.min(H * 1.42, Math.max(W, Q.w + Q.x0 * 2));   // no computador a pintura toma a tela toda
  if (Q.h > 236) { H = Q.h * 1.25; W = Math.max(H * 0.84, Q.w + 4); if (Q.x0 > 0) W = Math.min(H * 1.42, Math.max(W, Q.w + Q.x0 * 2)); }   // em pé a câmera chega mais perto
  let y = Q.h - 14 - my * H; if (Q.h > 236) y = Q.h * 0.445 - iy * H; y = Math.min(0, Math.max(Q.h - H, y)); if (iy * H + y < folga) y = Math.min(0, folga - iy * H);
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
    if (L.noite) { c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, 0, 0, Q.h); g.addColorStop(0, `rgba(140,162,236,${0.92 * L.noite})`); g.addColorStop(1, `rgba(192,206,248,${0.88 * L.noite})`); c.fillStyle = g; c.fillRect(-M, -M, vw + M * 2, VH + M * 2); }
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
  id = qual(id); const im = abertas.get(id); if (!im) return false;
  const L = id === 'galeria' || id === 'salao' || id === 'torre' ? { noite: 0, ouro: 0 } : luzDaHora('campo', hora), chave = [id, Q.w, Q.h, Q.x0, vw, VH, L.noite, L.ouro].join(); if (!pronta || pronta.chave !== chave) pronta = { chave, ...montar(id, im, Q, vw, VH, L) };
  c.drawImage(pronta.cv, -pronta.M, -pronta.M, vw + pronta.M * 2, VH + pronta.M * 2); return true;
}

export function pinturaPronta(id, Q, vw, VH, hora) {   // a mesma pintura já tingida, para virar relevo no 2.5D
  id = qual(id); const im = abertas.get(id); if (!im) return null; const L = id === 'galeria' || id === 'salao' || id === 'torre' ? { noite: 0, ouro: 0 } : luzDaHora('campo', hora), chave = [id, Q.w, Q.h, Q.x0, vw, VH, L.noite, L.ouro].join(); if (!pronta || pronta.chave !== chave) pronta = { chave, ...montar(id, im, Q, vw, VH, L) }; return pronta;
}

// ---------- os golpes pintados: disparo (quadros 0 e 1) e acerto (2 e 3) de cada elemento ----------
let golpesTela = null; const impactos = {};
const ELEM = ['labareda', 'onda', 'folhas', 'pedras', 'gelo', 'raio', 'vento', 'sombra', 'metal', 'luta'];
export const temGolpes = () => !!golpesTela;
export function desenharGolpe(c, elem, quadro, x, y, esc = 1, rot = 0, vira = false) {
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (vira) c.scale(1, -1); const w = 44 * esc, h = 35 * esc;
  c.drawImage(golpesTela, quadro * 88, ELEM.indexOf(elem) * 70, 88, 70, -w / 2, -h / 2, w, h); c.restore();
}
// 0.8.6: o impacto em quadros (uma pequena história: clarão, queda do raio, faíscas no chão). k = 0 a 1; um ponto da arte = um ponto da cena
export const temImpacto = elem => !!impactos[elem], duracaoDoImpacto = elem => IMPACTOS[elem].ms / 1000;
export function desenharImpacto(c, elem, k, x, y) {
  const d = IMPACTOS[elem], q = Math.min(d.n - 1, Math.floor(k * d.n)); c.drawImage(impactos[elem], q * d.w, 0, d.w, d.h, Math.round(x) - d.ax, Math.round(y) - d.ay, d.w, d.h);
}
