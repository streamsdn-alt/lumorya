// A casa do jogador (1.19): editar (arrastar, girar, trocar a cor, guardar), convidar amigos e visitar.
// Editar trabalha numa cópia da casa: cada mudança vira um pedido, e a cópia volta a ser a oficial depois da resposta.
import { J, $, faixa } from './jogo.js';
import { ehGaleria } from '../content/galeria.js';
import { O, pede } from './online.js';
import { el, botao, elIcone } from './ui.js';
import { avisar } from './hud.js';
import { painel, escolher } from './batalha/fluxo.js';
import { desenhoDoMovel } from './lojas.js';
import { MOBILIA, PISOS, PAREDES } from '../content/casa.js';
import { baseDe, naoCabe, linhaDaParede } from '../engine/casa.js';
import { gerarSala } from '../engine/mundo.js';
import { tocar } from './audio.js';
import { naRuaDasCasas, abrirEnfeites } from './rua.js';

const T = 16, E = { on: false, casa: null, sel: null, arr: null, ruim: null, aba: 'pecas', cx: 0, cy: 0, pan: null };
export const naMinhaCasa = () => !O.visita && J.jogador.sala === 'casa' && !!J.mundo && J.mundo.sala === 'casa';
// a sala onde o lumeiro aparece para os outros (a casa de cada um é uma sala só dela) e quem divide o lugar com ele
export const salaAtual = () => (O.visita ? 'casa:' + O.visita.dono : J.jogador.sala === 'casa' && O.conta ? 'casa:' + O.conta.id : ehGaleria(J.jogador.sala) && O.conta ? J.jogador.sala + ':' + J.jogador.galeria.grupo : J.jogador.sala || null);

// ---------- os botões de dentro de casa ----------
let chave = '';
export function passoCasa() {
  const cx = $('#hCasa'), minha = naMinhaCasa(), v = O.visita, k = E.on ? '' : minha ? 'minha' + !!O.conta : v ? 'visita' + v.dono : naRuaDasCasas() ? 'rua' : ''; cx.hidden = !k; if (k === chave) return; chave = k; cx.textContent = '';
  const bt = (ic, cor, txt, fn) => { const b = botao('', fn); b.append(elIcone(ic, cor), el('span', '', txt)); cx.append(b); };
  if (minha) { bt('martelo', '#d9a05a', 'Editar', editar); if (O.conta) bt('pessoas', '#22b8a6', 'Convidar', convidar); }
  else if (k === 'rua') bt('casa', '#e23d2f', 'Enfeitar', abrirEnfeites);
  else if (v) { cx.append(el('b', '', 'Casa de ' + v.nome)); bt('casa', '#e23d2f', 'Sair', sairDaVisita); }
}
// ---------- editar ----------
const refaz = () => { J.mundo = J.salas.casa = gerarSala('casa', E.casa); };
const oficial = () => { E.casa = structuredClone(J.jogador.casa); refaz(); };
const peca = () => E.casa.itens.find(i => i.n === E.sel);
export function editar() {
  if (J.modo !== 'mundo' || !naMinhaCasa()) return; J.modo = 'editar'; J.rota = null; J.eu.andando = false; Object.assign(E, { on: true, sel: null, arr: null, ruim: null, aba: 'pecas', cx: J.mundo.w * 8, cy: J.mundo.h * 8 }); oficial(); $('#app').classList.add('editando'); $('#editor').hidden = false; tocar('clique'); barra(); passoCasa();
}
function fim() { E.on = false; $('#editor').hidden = true; $('#app').classList.remove('editando'); J.mundo = J.salas.casa = gerarSala('casa', J.jogador.casa); J.modo = 'mundo'; J.perto = undefined; if (!J.cabeAqui()) J.chegar(); passoCasa(); }
export function fecharEditor() { if (E.on) fim(); }
async function manda(metodo, args) { const r = await J.pedir(metodo, args); if (J.aoMudar) J.aoMudar(); if (!E.on) return r; if (!r.ok) { avisar(r.motivo); tocar('nao'); } oficial(); E.ruim = null; if (!peca()) E.sel = null; barra(); return r; }
const tenta = novo => { const it = peca(), m = naoCabe(E.casa, { ...it, ...novo }); if (m) { avisar(m); return tocar('nao'); } const n = { ...it, ...novo }; tocar('clique'); return manda('moverMovel', [it.n, n.x, n.y, n.g, n.c]); };
function barra() {
  const B = $('#edBarra'); B.textContent = ''; const topo = el('div', 'edTopo'), it = peca();
  if (it) {
    const M = MOBILIA[it.id], ops = el('div', 'edOps'); topo.append(el('b', '', M.nome), el('span', '', 'Arraste para mudar de lugar'));
    ops.append(botao('Girar', () => tenta({ g: (it.g + 1) & 3 }))); if (M.cores > 1) ops.append(botao('Cor', () => tenta({ c: (it.c + 1) % M.cores })));
    ops.append(botao('Guardar', async () => { const r = await manda('guardarMovel', [it.n]); if (r.ok) tocar('caixa_joga', { vol: 0.5 }); }, '', !!M.fixo), botao('Soltar', () => { E.sel = null; barra(); }, 'pri')); B.append(topo, ops); return;
  }
  const abas = el('div', 'edAbas'); for (const [k, t] of [['pecas', 'Guardados'], ['piso', 'Piso'], ['parede', 'Parede']]) abas.append(botao(t, () => { E.aba = k; barra(); }, E.aba === k ? 'on' : '')); topo.append(abas, botao('Pronto', fim, 'pri')); B.append(topo);
  const f = el('div', 'edFila');
  if (E.aba === 'pecas') {
    const g = E.casa.guardados, ids = Object.keys(g).filter(k => MOBILIA[k] && g[k] > 0);
    for (const id of ids) { const b = botao('', async () => { const r = await manda('porMovel', [id]); if (r.ok) { E.sel = r.n; const p = peca(); E.cx = p.x * T; E.cy = p.y * T; barra(); } }, 'gi'); b.append(desenhoDoMovel(id), el('b', '', MOBILIA[id].nome), el('em', 'tm', '×' + g[id])); f.append(b); }
    if (!ids.length) f.append(el('p', 'nota', 'Toque num móvel da sala para mexer nele. O Germano, na praça, vende outros.'));
  } else { const N = E.aba === 'piso' ? PISOS : PAREDES; for (const k of E.casa[E.aba + 's']) { const b = botao('', () => manda('usarAcabamento', [E.aba, k]), 'gi' + (E.casa[E.aba] === k ? ' on' : '')); b.append(J.amostraDePiso(k), el('b', '', N[k][0])); f.append(b); } }
  B.append(f);
}
const noMapa = e => { const r = $('#tela').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * J.vw + Math.round(J.cam.x), (e.clientY - r.top) / r.height * J.vh + Math.round(J.cam.y)]; };
// a peça que está debaixo do dedo: a da frente ganha; tapete só se não houver mais nada
function pecaEm(x, y) {
  const acha = f => E.casa.itens.filter(i => f(MOBILIA[i.id])).filter(i => { const b = baseDe(i), M = MOBILIA[i.id], alto = M.chao ? 0 : M.parede ? 6 : 12; return x >= i.x * T && x < (i.x + b.w) * T && y >= (i.y - b.h + 1) * T - alto && y < (i.y + 1) * T + (M.parede ? 4 : 0); }).sort((a, b) => b.y - a.y)[0];
  return acha(M => !M.parede && !M.chao) || acha(M => M.parede) || acha(M => M.chao) || null;
}
export function iniciarCasa() {
  const P = $('#edPalco'); let id = null;
  P.addEventListener('pointerdown', e => { if (id != null) return; id = e.pointerId; try { P.setPointerCapture(id); } catch (x) { /* segue sem captura */ } const [x, y] = noMapa(e), a = peca(), it = a && pecaEm(x, y) === a ? a : pecaEm(x, y); E.pan = null; if (it) { const novo = E.sel !== it.n; E.sel = it.n; E.arr = { dx: Math.floor(x / T) - it.x, dy: Math.floor(y / T) - it.y, de: [it.x, it.y] }; if (novo) { tocar('clique'); barra(); } } else { E.arr = null; E.pan = { x: e.clientX, y: e.clientY, cx: E.cx, cy: E.cy, andou: false }; } });
  P.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    if (E.pan) { const k = J.vw / innerWidth, dx = e.clientX - E.pan.x, dy = e.clientY - E.pan.y; if (Math.hypot(dx, dy) > 8) E.pan.andou = true; E.cx = E.pan.cx - dx * k; E.cy = E.pan.cy - dy * k; return; }
    const it = peca(); if (!E.arr || !it) return; const [x, y] = noMapa(e), M = MOBILIA[it.id], b = baseDe(it), nx = Math.max(1, Math.min(J.mundo.w - 1 - b.w, Math.floor(x / T) - E.arr.dx)), ny = M.parede ? linhaDaParede(it.id) : Math.max(1 + b.h, Math.min(J.mundo.h - 2, Math.floor(y / T) - E.arr.dy));
    if (nx === it.x && ny === it.y) return; it.x = nx; it.y = ny; E.ruim = naoCabe(E.casa, it); refaz();
  });
  const solta = e => { if (e.pointerId !== id) return; id = null; const it = peca(), a = E.arr; E.arr = null; if (E.pan) { if (!E.pan.andou && E.sel != null) { E.sel = null; barra(); } E.pan = null; return; } if (!a || !it || (it.x === a.de[0] && it.y === a.de[1])) return; if (E.ruim) { avisar(E.ruim); tocar('nao'); E.ruim = null; oficial(); return barra(); } tocar('passo_madeira', { vol: 0.8 }); manda('moverMovel', [it.n, it.x, it.y, it.g, it.c]); };
  for (const ev of ['pointerup', 'pointercancel']) P.addEventListener(ev, solta);
}
// a câmera de quem está editando: a sala inteira se couber; se não, segue o arrasto do dedo
export function camDoEditor() {
  const m = J.mundo, W = m.w * T, H = m.h * T, livre = J.vh * (J.vertical ? 0.68 : 0.62), px = Math.max(0, W - J.vw + 16), py = Math.max(0, H - livre + 24);
  E.cx = px ? Math.max(J.vw / 2 - 8, Math.min(W - J.vw / 2 + 8, E.cx)) : W / 2; E.cy = py ? Math.max(livre / 2 - 20, Math.min(H - livre / 2 + 4, E.cy)) : H / 2; return { x: E.cx - J.vw / 2, y: E.cy - livre / 2 - (py ? 0 : 8) };
}
// a moldura de quem está escolhido: verde cabe, vermelha não cabe; por baixo, a grade do chão
export function pintarEditor(c) {
  const it = peca(), m = J.mundo, ox = -Math.round(J.cam.x), oy = -Math.round(J.cam.y); if (!it) return; const b = baseDe(it), y0 = it.y - b.h + 1, cor = E.ruim ? '#ff5a4a' : '#6ff08a';
  c.fillStyle = 'rgba(255,255,255,.10)'; for (let y = 2; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) if ((x + y) % 2) c.fillRect(x * T + ox, y * T + oy, T, T);
  c.globalAlpha = 0.35; c.fillStyle = cor; c.fillRect(it.x * T + ox, y0 * T + oy, b.w * T, b.h * T); c.globalAlpha = 1; c.strokeStyle = cor; c.lineWidth = 1; c.strokeRect(it.x * T + ox + 0.5, y0 * T + oy + 0.5, b.w * T - 1, b.h * T - 1);
}
// ---------- convites e visitas ----------
async function convidar() {
  if (J.modo !== 'mundo') return; J.modo = 'conversa'; const [a, q] = [await pede('amigos'), await pede('visita.quem')], aqui = (q.ok && q.lista) || [], livres = ((a.ok && a.amigos) || []).filter(p => p.online && !aqui.some(x => x.id === p.id));
  if (!livres.length && !aqui.length) await painel('Convidar', ['Nenhum amigo jogando agora.', 'Só entra na sua casa quem você convidar, ou quem bater e você abrir.'], ['Ok']);
  else { const i = await escolher('Convidar', [...livres.map(p => ({ txt: p.nome.split('#')[0] })), ...aqui.map(p => ({ txt: `Pedir para ${p.nome.split('#')[0]} sair` }))]); if (i != null) { const p = livres[i], r = p ? await pede('visita.convidar', { id: p.id }) : await pede('visita.tirar', { id: aqui[i - livres.length].id }); avisar(r.ok ? (p ? 'Convite enviado' : 'A visita terminou') : r.motivo, r.ok ? 'certo' : 'exclama', r.ok ? '#4cc356' : '#ffc93c'); } }
  if (J.modo === 'conversa') J.modo = 'mundo';
}
export function entrarNaVisita(r) { const volta = J.jogador.sala && J.jogador.sala !== 'rua' ? null : [J.eu.x, J.eu.y]; if (r.estado) { J.ses.jogador = r.estado.jogador; J.sincronizar(); } O.visita = { ...r.visita, volta }; J.chegar(); tocar('porta'); faixa('Casa de ' + r.visita.nome, 'Você é visita'); if (J.aoMudar) J.aoMudar(); }
export function fimDaVisita(motivo) { const v = O.visita; if (!v) return; O.visita = null; if (v.volta) J.chegar(...v.volta); else J.chegar(); if (J.troca) { J.troca = null; if (J.modo === 'troca') J.modo = 'mundo'; } if (motivo) faixa('Visita', motivo); if (J.aoMudar) J.aoMudar(); }
export async function sairDaVisita() { if (J.modo !== 'mundo') return; await pede('visita.sair'); tocar('porta'); fimDaVisita(null); }
export function casaMudou(v) { if (!O.visita || O.visita.dono !== v.dono) return; Object.assign(O.visita, v); const x = J.eu.x, y = J.eu.y; J.remontar(); if (!J.cabeAqui()) J.chegar(); else { J.eu.x = x; J.eu.y = y; } }
