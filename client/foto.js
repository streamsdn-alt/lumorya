// 0.30.0: o modo foto. A pessoa para onde quiser, abre, enquadra arrastando, vira, troca a pose, a carinha e a criatura, e tira.
// É tudo desenho deste aparelho: nada vai ao servidor, ninguém muda de lugar e os nomes (que moram fora do canvas) não saem na imagem.
import { J, $ } from './jogo.js';
import { O } from './online.js';
import { el, botao } from './ui.js';
import { traco } from './traco.js';
import { tocar } from './audio.js';
import { avisar } from './hud.js';
import { janela } from './lojas.js';
import { calmo } from './batalha/efeitos.js';
import { carinhas } from './vitrine.js';
import { Q, quadroParado } from './sprites/pessoas.js';
import { arquivo, podeCompartilhar, guardar, compartilhar } from './imagem.js';

export const POSES = ['parado', 'andando', 'pulo', 'olhos'];
const GIRO = [0, 5, 2, 7, 3, 6, 1, 4], PERTO = [0.8, 1, 1.35, 1.8, 2.4], CARDEAL = [0, 1, 2, 3, 1, 2, 1, 2];   // GIRO: a volta inteira, um passo de cada vez
export const F = { on: false, giro: 0, pose: 0, rosto: null, bicho: 0, lado: 0, dx: 0, dy: 0, zoom: 1 };
let antes = null, caixa = null, tirando = false;

export const poseDaFoto = () => POSES[F.pose];
export const quadroDaFoto = t => ({ andando: 1, pulo: 3, olhos: Q.PISCA })[poseDaFoto()] ?? quadroParado(t, 0, false);
export const criaturaDaFoto = () => F.bicho < 0 ? null : J.jogador.time[F.bicho] || null;
export const pertoDaFoto = () => PERTO[F.zoom];
const simples = () => !J.monta && !J.tenda && !J.sentado;   // montado, sentado ou com a banca aberta: a pose é a que ele já tem

// os lugares ao lado onde cabe a criatura; sem nenhum livre, fica na frente
const longeDeGente = (x, y) => (J.mundo.sala ? [] : J.moradores.filter(q => !q.fora)).every(q => Math.hypot(q.px - x, q.py - y) > 15) && J.mundo.npcs.every(n => Math.hypot(n.x * 16 - x, n.y * 16 - y) > 15);
function lugares() { const { x, y } = J.eu, L = [[24, 3], [-24, 3], [17, 15], [-17, 15], [0, 20]].filter(([a, b]) => J.livreEm(x + a, y + b) && longeDeGente(x + a, y + b)); return L.length ? L : [[17, 6]]; }
function arruma() {
  const eu = J.eu, s = J.seg; if (!J.sentado) { eu.vira = GIRO[F.giro]; eu.dir = eu.virou = CARDEAL[eu.vira]; }
  eu.alto = simples() && poseDaFoto() === 'pulo' ? 9 : 0;
  const L = lugares(), [a, b] = L[F.lado % L.length]; Object.assign(s, { x: eu.x + a, y: eu.y + b, anda: false, faz: null, vira: a > 6 ? 4 : a < -6 ? 5 : 0, face: a > 0 ? -1 : 1, trilha: [] });
}
function limita() { F.dx = Math.max(-J.vw * 0.42, Math.min(J.vw * 0.42, F.dx)); F.dy = Math.max(-J.vh * 0.36, Math.min(J.vh * 0.36, F.dy)); }

export function abrirFoto() {
  if (F.on || J.modo !== 'mundo' || O.portao) return; const eu = J.eu; J.modo = 'foto'; J.rota = null; eu.andando = false;
  antes = { seg: { ...J.seg }, alto: eu.alto || 0, dir: eu.dir, vira: eu.vira, virou: eu.virou };
  Object.assign(F, { on: true, giro: 0, pose: 0, rosto: null, lado: 0, dx: 0, dy: 0, zoom: 2, bicho: J.seguir && !J.monta && !J.tenda && J.jogador.time.length ? 0 : -1 });
  arruma(); montar(); $('#app').classList.add('foto'); tocar('abre');
}
export function fecharFoto() {
  if (!F.on) return; F.on = false; const eu = J.eu; Object.assign(J.seg, antes.seg); Object.assign(eu, { alto: antes.alto, dir: antes.dir, vira: antes.vira, virou: antes.virou }); if (J.modo === 'foto') J.modo = 'mundo';
  $('#app').classList.remove('foto'); if (caixa) caixa.remove(); caixa = null;
}
// chamado a cada quadro: outra coisa tomou a tela (queda, saída da conta)? o modo foto sai sem deixar rastro
export const vigiarFoto = () => { if (F.on && (J.modo !== 'foto' || O.portao)) fecharFoto(); };

const peca = (ic, txt, fn, cls = '') => { const b = botao('', () => { tocar('clique'); fn(); arruma(); botoes(); }, cls); b.append(typeof ic === 'string' ? traco(ic) : ic, el('span', '', txt)); b.setAttribute('aria-label', txt); return b; };
function botoes() {
  const L = caixa.querySelector('.fbar'), n = J.jogador.time.length, rostos = [null, ...carinhas()]; L.textContent = '';
  if (!J.sentado) L.append(peca('girar', 'Virar', () => { F.giro = (F.giro + 1) % 8; }));
  if (simples()) L.append(peca('pulo', 'Pose', () => { F.pose = (F.pose + 1) % POSES.length; }));
  L.append(peca('rosto', 'Carinha', () => { F.rosto = rostos[(rostos.indexOf(F.rosto) + 1) % rostos.length]; }));
  if (n && !J.monta && !J.tenda) { L.append(peca('patinha', 'Criatura', () => { F.bicho = F.bicho + 1 >= n ? -1 : F.bicho + 1; })); const l = peca('trocaLado', 'Lado', () => { F.lado++; }); l.disabled = F.bicho < 0; L.append(l); }
  const [mais, menos] = caixa.querySelectorAll('.fzoom button'); mais.disabled = F.zoom >= PERTO.length - 1; menos.disabled = F.zoom <= 0;
}
function montar() {
  caixa = el('div'); caixa.id = 'foto'; const pega = el('div', 'fpega'), z = el('div', 'fzoom'), x = botao('', () => { tocar('fecha'); fecharFoto(); }, 'fsai'), tira = botao('', tirar, 'ftira'), zoom = d => () => { F.zoom = Math.max(0, Math.min(PERTO.length - 1, F.zoom + d)); tocar('clique'); botoes(); };
  x.setAttribute('aria-label', 'Sair da foto'); x.title = 'Sair (Esc)'; tira.setAttribute('aria-label', 'Tirar a foto'); tira.title = 'Tirar a foto (Enter)'; tira.append(traco('camera', '#2a1c33', '#c98a00'));
  const mais = botao('+', zoom(1)), menos = botao('−', zoom(-1)); mais.setAttribute('aria-label', 'Aproximar'); menos.setAttribute('aria-label', 'Afastar'); z.append(mais, menos);
  let id = null, px = 0, py = 0; pega.onpointerdown = e => { if (id != null) return; id = e.pointerId; px = e.clientX; py = e.clientY; try { pega.setPointerCapture(id); } catch (er) { /* segue sem captura */ } };
  pega.onpointermove = e => { if (e.pointerId !== id) return; const k = J.vw / innerWidth / PERTO[F.zoom]; F.dx -= (e.clientX - px) * k; F.dy -= (e.clientY - py) * k * 1.3; px = e.clientX; py = e.clientY; limita(); };
  pega.onpointerup = pega.onpointercancel = e => { if (e.pointerId === id) id = null; };
  pega.onwheel = e => zoom(e.deltaY < 0 ? 1 : -1)();
  x.append(traco('fecha')); caixa.append(pega, x, z, tira, el('div', 'fbar')); $('#app').append(caixa); botoes();
}
export function teclaDaFoto(e) {
  const passo = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
  if (e.key === 'Escape') fecharFoto(); else if (e.key === 'Enter' || e.key === ' ') tirar(); else if (passo) { F.dx += passo[0]; F.dy += passo[1]; limita(); } else return false; return true;
}
// o nome do jogo, pequeno, no canto: letra creme e as sete luzes embaixo
export function assina(cv) {
  const c = cv.getContext('2d'), t = Math.max(13, Math.round(Math.min(cv.width, cv.height) * 0.034)), x = cv.width - t * 0.9, y = cv.height - t * 1.15, g = Math.max(1, Math.round(t / 9)); c.save();
  c.font = `900 ${t}px "Trebuchet MS","Segoe UI",sans-serif`; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; try { c.letterSpacing = (t * 0.1).toFixed(1) + 'px'; } catch (e) { /* navegador antigo */ }
  const w = c.measureText('LUMORYA').width; c.lineJoin = 'round'; c.lineWidth = g * 3; c.strokeStyle = 'rgba(14,10,32,.8)'; c.strokeText('LUMORYA', x, y); c.fillStyle = '#fdf6e3'; c.fillText('LUMORYA', x, y);
  const L = ['#ff5a4a', '#ffc94a', '#54c96a', '#2fc4b2', '#4a8cff', '#9a62e8', '#f06ab0'], b = Math.floor(w / 7); c.fillStyle = 'rgba(14,10,32,.8)'; c.fillRect(Math.round(x - b * 7) - g, Math.round(y + t * 0.24) - g, b * 7 + g * 2, g * 4); L.forEach((k, i) => { c.fillStyle = k; c.fillRect(Math.round(x - b * 7 + i * b), Math.round(y + t * 0.24), b, g * 2); }); c.restore(); return cv;
}
async function tirar() {
  if (tirando || !F.on || !$('#painel').hidden) return; tirando = true;
  try {
    const cv = assina(J.fotografar()), arq = await arquivo(cv, 'lumorya.png'), u = URL.createObjectURL(arq); tocar('lanterna_liga', { fixo: true }); if (!calmo()) { const f = el('i', 'fluz'); caixa.append(f); setTimeout(() => f.remove(), 260); }
    await janela('Sua foto', 'fotoPronta', (c, b, fecha) => {
      const im = Object.assign(el('img'), { src: u, alt: 'A foto que você tirou' }); c.append(im);
      if (podeCompartilhar(arq)) b.append(botao('Compartilhar', async () => { const r = await compartilhar(arq); if (r === 'foi') fecha(); else if (r === 'nao') { guardar(arq); avisar('Foto guardada', 'certo', '#4cc356'); } }, 'pri'));
      b.append(botao('Guardar', () => { guardar(arq); avisar('Foto guardada', 'certo', '#4cc356'); fecha(); }, podeCompartilhar(arq) ? '' : 'pri'), botao('Tirar outra', () => fecha()));
    });
    URL.revokeObjectURL(u);
  } catch (e) { console.error('foto:', e); avisar('A foto não saiu. Tente de novo.', 'exclama', '#ffc93c'); } finally { tirando = false; }
}
