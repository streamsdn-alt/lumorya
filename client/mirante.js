// O mirante, no segundo andar do Farol (0.32.0): as duas ilhas vistas de cima. Cada Fagulha acende um vidro e devolve a cor de uma região; cada pessoa vê a sua.
// Só mostra: tocar num vidro ou numa região conta, numa linha, o que já voltou. Um ponto do desenho são N pontos inteiros da tela, para ficar nítido.
import { J, $ } from './jogo.js';
import { el, botao, elIcone } from './ui.js';
import { tocar } from './audio.js';
import { calmo } from './batalha/efeitos.js';
import { arte } from './mundo/arte.js';
import { spriteCriatura, TAM, PES } from './sprites/criaturas.js';
import { folhaPessoa, pose, visualTreinador, quadroParado, PW, PH } from './sprites/pessoas.js';
import { VOLTA, jaVoltou } from '../content/voltas.js';
import { REGIOES } from '../content/regioes.js';
import { LUZES } from '../content/dados.js';
import { horaDoJogo, escuridao } from '../engine/jogador.js';

const W = 192, H = 344, HORIZONTE = 124, ORDEM = ['rubra', 'ambar', 'dourada', 'verdante', 'boreal', 'anil', 'violeta'], I1 = [18, 150], I2 = [40, 106];
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), lim = v => Math.max(0, Math.min(1, v)), mistura = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), rgb = c => `rgb(${c.join(',')})`;
const COR = Object.fromEntries(ORDEM.map(l => [l, hex(LUZES[l].cor)])), regiaoDa = l => REGIOES.find(r => r.luz === l).nome;
const tela = (w, h) => { const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [cv, cv.getContext('2d', { willReadFrequently: true })]; };

let P = null;
const lido = nome => { const s = arte(nome)[0], [cv, c] = tela(s.width, s.height); c.drawImage(s, 0, 0); return { w: s.width, h: s.height, cv, d: c.getImageData(0, 0, s.width, s.height).data }; };
const luzEm = (M, x, y) => x < 0 || y < 0 || x >= M.w || y >= M.h || !M.d[(y * M.w + x) * 4 + 3] ? null : MASCARA[Math.round(M.d[(y * M.w + x) * 4] / 30) - 1] || null;
const MASCARA = ['rubra', 'ambar', 'dourada', 'verdante', 'boreal', 'anil', 'violeta'];
function pecas() {
  if (P) return P; const arco = lido('mi_arco'), vidros = lido('mi_vidros'), ilhas = ['mi_ilha1', 'mi_ilha2'].map(n => { const A = lido(n), M = lido(n + '_r'), [cinza, c] = tela(A.w, A.h), im = c.createImageData(A.w, A.h), cor = {};
    for (const l of ORDEM) { const [cv, q] = tela(A.w, A.h); cor[l] = { cv, q, im: q.createImageData(A.w, A.h), tem: false }; }
    for (let i = 0; i < A.w * A.h; i++) { const k = i * 4, a = A.d[k + 3]; if (!a) continue; const l = M.d[k + 3] ? MASCARA[Math.round(M.d[k] / 30) - 1] : null, [r, g, b] = [A.d[k], A.d[k + 1], A.d[k + 2]], z = (r * 3 + g * 6 + b) / 10; const v = l ? [z * 0.62 + 22, z * 0.62 + 20, z * 0.66 + 44] : [r, g, b]; im.data.set([...v, a], k); if (l) { cor[l].im.data.set([r, g, b, a], k); cor[l].tem = true; } }
    c.putImageData(im, 0, 0); for (const l of ORDEM) cor[l].q.putImageData(cor[l].im, 0, 0); return { ...A, M, cinza, cor }; });
  const aceso = {}; for (const l of ORDEM) { const [cv, c] = tela(W, H), im = c.createImageData(W, H), claro = mistura(COR[l], [255, 255, 255], 0.72); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4; if (luzEm(vidros, x, y) !== l) continue; const simbolo = vidros.d[k + 1] > 120, d = 1.08 - lim((y - 10) / 90) * 0.24; im.data.set([...(simbolo ? claro : COR[l].map(v => Math.min(255, v * d))), 255], k); } c.putImageData(im, 0, 0); aceso[l] = cv; }
  return P = { arco, vidros, ilhas, aceso };
}

let caixa = null, res = null, t0 = 0, volta = 0, sel = null, K = 2;
const tem = l => !!(J.jogador.fagulhas || {})[l], quanto = (l, t) => tem(l) ? lim((t - 0.5 - ORDEM.filter(tem).indexOf(l) * 0.28) / 0.6) : 0;   // ao chegar, os vidros acendem um depois do outro
function mar(c, noite, t) {
  const alto = mistura([112, 176, 232], [24, 22, 66], noite), baixo = mistura([232, 226, 214], [86, 74, 142], noite); for (let y = 0; y < HORIZONTE; y += 4) { c.fillStyle = rgb(mistura(alto, baixo, (y / HORIZONTE) ** 1.4)); c.fillRect(0, y, W, 4); }
  if (noite > 0.4) for (let i = 0; i < 46; i++) { const x = (i * 73) % W, y = (i * 41) % 116, b = 0.55 + 0.45 * Math.sin(t * 1.6 + i * 2.1); c.globalAlpha = (noite - 0.4) / 0.6 * b; c.fillStyle = i % 5 ? '#e8e6ff' : '#ffe9a8'; c.fillRect(x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2); }
  c.globalAlpha = 1; for (let i = 0; i < 4; i++) { const x = ((i * 67 + t * (1.4 + i * 0.4)) % (W + 60)) - 40, y = 98 + (i * 7) % 16; c.fillStyle = noite > 0.5 ? 'rgba(128,116,190,.55)' : 'rgba(255,255,255,.75)'; for (const [a, b, w] of [[4, 0, 14], [0, 2, 30], [6, 4, 18]]) c.fillRect(Math.round(x + a), y + b, w, 2); }
  const longe = mistura([88, 160, 214], [48, 66, 142], noite), perto = mistura([34, 96, 176], [22, 34, 98], noite); for (let y = HORIZONTE; y < H; y += 4) { c.fillStyle = rgb(mistura(longe, perto, lim((y - HORIZONTE) / 170))); c.fillRect(0, y, W, 4); } c.fillStyle = noite > 0.5 ? '#8a90d8' : '#d6ecfa'; c.fillRect(0, HORIZONTE, W, 1);
  c.fillStyle = noite > 0.5 ? '#5c74c8' : '#8cc6ee'; for (let i = 0; i < 90; i++) { const y = HORIZONTE + 3 + (i * 53) % 186, f = Math.sin(t * 0.9 + i * 1.7); if (f < -0.1) continue; const w = 3 + Math.floor((y - HORIZONTE) / 28) + (i % 3); c.globalAlpha = 0.25 + f * 0.6; c.fillRect(Math.round((i * 97) % W + Math.sin(t * 0.4 + i) * 3), y, w, 1); } c.globalAlpha = 1;
}
function ilha(c, I, [x, y], t) {
  c.fillStyle = 'rgba(12,20,70,.35)'; c.beginPath(); c.ellipse(x + I.w / 2, y + I.h * 0.72, I.w * 0.5, I.h * 0.3, 0, 0, 7); c.fill(); c.drawImage(I.cinza, x, y);
  for (const l of ORDEM) { const k = I.cor[l].tem ? quanto(l, t) : 0; if (k > 0) { c.globalAlpha = k; c.drawImage(I.cor[l].cv, x, y); } } c.globalAlpha = 1;
  if (sel && I.cor[sel].tem) { c.globalAlpha = 0.16 + 0.12 * Math.sin(t * 5); c.globalCompositeOperation = 'lighter'; c.drawImage(I.cor[sel].cv, x, y); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
}
function desenha(c, t) {
  const p = pecas(), hora = J.hora ?? horaDoJogo(), noite = lim(escuridao(hora)), vivo = calmo() ? 0 : t; c.imageSmoothingEnabled = false; mar(c, noite, vivo); ilha(c, p.ilhas[1], I2, t); ilha(c, p.ilhas[0], I1, t);
  if (noite > 0) { c.fillStyle = `rgba(30,22,92,${(noite * 0.22).toFixed(3)})`; c.fillRect(0, HORIZONTE, W, H - HORIZONTE); }
  c.drawImage(p.arco.cv, 0, 0); for (const l of ORDEM) { const k = quanto(l, t); if (k > 0) { c.globalAlpha = k; c.drawImage(p.aceso[l], 0, 0); } } c.globalAlpha = 1;
  if (tem('farol')) { const b = 0.75 + 0.25 * Math.sin(vivo * 2); c.fillStyle = `rgba(255,224,130,${b.toFixed(2)})`; c.beginPath(); c.arc(96, 92, 11, Math.PI, 0); c.fill(); }
  ORDEM.forEach((l, i) => { const k = quanto(l, t); if (!k) return; const x = 40 + i * 18.6, d = (x - 96) * 0.28; c.globalAlpha = k * (0.34 + 0.06 * Math.sin(vivo * 1.2 + i)); c.fillStyle = rgb(mistura(COR[l], [255, 255, 255], 0.15)); c.beginPath(); c.moveTo(x - 6, 317); c.lineTo(x + 6, 317); c.lineTo(x + d + 10, H); c.lineTo(x + d - 10, H); c.fill(); }); c.globalAlpha = 1;   // a cor dos vidros no chão
  const eu = folhaPessoa(visualTreinador(J.eu.visual)), q = quadroParado(vivo, 0, false), m = J.jogador.time.find(b => b.hp > 0), px = m ? 82 : 96, sombra = x => { c.fillStyle = 'rgba(30,14,50,.3)'; c.beginPath(); c.ellipse(x, 337, 14, 4, 0, 0, 7); c.fill(); };
  sombra(px); c.drawImage(pose(eu, q, 3), q * PW, 3 * PH, PW, PH, px - PW / 2, 339 - PH, PW, PH);
  if (m) { const s = spriteCriatura(m.sp, m.est, m.shiny, Math.floor(vivo * 6) & 7, null, 'C'); sombra(120); c.drawImage(s, 120 - TAM / 2, 339 - TAM + PES, TAM, TAM); }
}
const linha = () => { const n = ORDEM.filter(tem).length; if (sel === 'farol') return tem('farol') ? 'A luz do Farol está inteira de novo.' : 'O centro espera a luz do Heitor.'; if (sel) return !tem(sel) ? 'Esta região ainda está sem cor.' : jaVoltou(J.jogador, sel) ? VOLTA[sel].conta : 'A cor voltou! Alguém está a caminho de lá.'; return n === 7 ? 'As sete luzes estão acesas!' : n ? 'Toque num vidro ou numa região.' : 'Cada Fagulha acende um vidro e uma região.'; };
function escreve() {
  const cx = caixa.querySelector('.mtxt'); cx.textContent = ''; const cab = el('b'); if (sel && sel !== 'farol') cab.append(elIcone('i_luz_' + sel, LUZES[sel].cor), regiaoDa(sel)); else cab.append(sel ? 'Farol' : `Luzes acesas: ${ORDEM.filter(tem).length} de 7`); cx.append(cab, el('span', '', linha()));
}
function medir(cv) { const d = devicePixelRatio || 1, larga = innerWidth > innerHeight, w = innerWidth - (larga ? 230 : 0), h = innerHeight - (larga ? 0 : 112); cabe = Math.min(w * d / W, h * d / H), inteiro = Math.max(1, Math.floor(cabe)), justo = inteiro / cabe > 0.82, k = justo ? inteiro : cabe; K = justo ? inteiro : Math.ceil(cabe); cv.width = W * K; cv.height = H * K; cv.style.imageRendering = justo ? '' : 'auto'; cv.style.width = W * k / d + 'px'; cv.style.height = H * k / d + 'px'; }   // se o múltiplo inteiro ficar pequeno demais, desenha maior e encolhe só um pouco
export function fecharMirante() { if (!caixa) return; cancelAnimationFrame(volta); removeEventListener('keydown', tecla, true); removeEventListener('resize', mede); caixa.remove(); caixa = null; const r = res; res = null; if (r) r(); }
const tecla = e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); fecharMirante(); } }, mede = () => caixa && medir(caixa.querySelector('canvas'));
export function abrirMirante() {
  if (caixa) return Promise.resolve(); sel = null; t0 = performance.now(); caixa = el('div'); caixa.id = 'mirante'; const cv = document.createElement('canvas'), pe = el('div', 'mpe'), [q, c] = tela(W, H), g = cv.getContext('2d');
  pe.append(el('div', 'mtxt'), botao('Descer', () => { tocar('clique'); fecharMirante(); }, 'pri')); caixa.append(cv, pe); $('#app').append(caixa); medir(cv); escreve(); addEventListener('keydown', tecla, true); addEventListener('resize', mede); tocar('abre');
  cv.onclick = e => { const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * W), y = Math.floor((e.clientY - r.top) / r.height * H), p = pecas(); let l = Math.hypot(x - 96, y - 92) < 14 && y < 95 ? 'farol' : y < 95 ? luzEm(p.vidros, x, y) : luzEm(p.ilhas[0].M, x - I1[0], y - I1[1]) || luzEm(p.ilhas[1].M, x - I2[0], y - I2[1]); if (l === sel) l = null; sel = l; tocar('clique'); escreve(); };
  const vez = () => { if (!caixa) return; if (J.modo !== 'conversa') return fecharMirante(); desenha(c, (performance.now() - t0) / 1000); g.imageSmoothingEnabled = false; g.drawImage(q, 0, 0, W * K, H * K); volta = requestAnimationFrame(vez); }; vez();
  return new Promise(r => { res = r; });
}
