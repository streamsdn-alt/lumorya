// A loja paga (só aparência) e os gestos: as carinhas em cima da cabeça. A cobrança não está ligada; aqui se vê e se experimenta.
// Quem diz o que é de quem é o servidor (server/loja.js); esta tela só mostra.
import { J } from './jogo.js';
import { O, pede, salvarAparencia } from './online.js';
import { el, botao, chaves, elIcone } from './ui.js';
import { avisar } from './hud.js';
import { desenhoDoMovel } from './lojas.js';
import { arte, larg, alto } from './mundo/arte.js';
import { desenharMontado } from './mundo/caminhos.js';
import { desenharPessoa, folhaPessoa, folhaMontada, visualTreinador, quadroParado } from './sprites/pessoas.js';
import { quemLeva } from '../engine/caminhos.js';
import { tocar } from './audio.js';
import { F as FOTO } from './foto.js';
import { VITRINE, GRUPOS, GESTOS, GESTO, ASSINATURA, gestoLivre } from '../content/vitrine.js';

let dados = null;   // { aberta, tenho, assina }
const tem = id => !!dados && dados.tenho.includes(id);
export const zerarLoja = () => { dados = null; };
async function ler() { const r = await pede('loja.ver'); if (r.ok) dados = r; return r; }

// ---------- gestos ----------
const NO_AR = new Map();   // conta → { g, t }
export const chegouGesto = (de, g) => { if (Object.hasOwn(GESTOS, g)) { NO_AR.set(de, { g, t: J.tempo }); if (O.outros.has(de) || de === 'eu') tocar('fala'); } };
function carinha(c, g, x, y, t) {   // entra com um pulinho, balança e some
  const im = arte('g_' + g)[0], k = Math.min(1, t / 0.18), s = t > GESTO.dura - 0.2 ? Math.max(0.01, (GESTO.dura - t) / 0.2) : k < 1 ? k * 1.15 : 1, w = larg(im) * s, h = alto(im) * s, sobe = Math.abs(Math.sin(t * 5)) * 2 * Math.max(0, 1 - t);
  c.drawImage(im, Math.round(x - w / 2), Math.round(y - h - sobe), Math.round(w), Math.round(h));
}
// chamado depois do mapa pintado: segue a cabeça de quem fez o gesto
export function desenharGestos(c) {
  if (FOTO.on) { const p = J.eu.tela; if (FOTO.rosto && p && J.tempo - p.t < 0.2) carinhaParada(c, FOTO.rosto, p.x, p.y - 2); return; }
  for (const [id, q] of NO_AR) { const t = J.tempo - q.t, quem = id === 'eu' ? J.eu : O.outros.get(id); if (t > GESTO.dura || t < 0) { NO_AR.delete(id); continue; } const p = quem && quem.tela; if (p && J.tempo - p.t < 0.2) carinha(c, q.g, p.x, p.y - (id === 'eu' ? 2 : 10), t); }
}
// 0.30.0: as carinhas da pessoa, para o modo foto. Só neste aparelho: ninguém mais vê
export const carinhas = () => Object.keys(GESTOS).filter(g => gestoLivre(g) || tem('gesto:' + g));
export function carinhaParada(c, g, x, y) { const im = arte('g_' + g)[0], w = larg(im), h = alto(im); c.drawImage(im, Math.round(x - w / 2), Math.round(y - h), w, h); }
const mini = g => { const im = arte('g_' + g)[0], cv = Object.assign(el('canvas', 'gesto'), { width: im.width, height: im.height }); cv.getContext('2d').drawImage(im, 0, 0); return cv; };
// a fileira de carinhas dentro do chat. aoLoja: abrir a loja, para as que ainda não são da pessoa
export function filaDeGestos(cx, fechar, aoLoja) {
  const pinta = () => { cx.textContent = ''; for (const g of Object.keys(GESTOS)) { const livre = gestoLivre(g) || tem('gesto:' + g), b = botao('', async () => { if (!livre) { fechar(); return aoLoja(); } fechar(); const r = await pede('gesto', { g }); if (r.ok) chegouGesto('eu', g); else avisar(r.motivo); }, 'g' + (livre ? '' : ' sem')); b.title = GESTOS[g]; b.setAttribute('aria-label', GESTOS[g] + (livre ? '' : ' (da loja)')); b.append(mini(g)); if (!livre) b.append(elIcone('i_cadeado', '#fff')); cx.append(b); } };
  pinta(); if (!dados) ler().then(pinta);
}

// ---------- a loja ----------
const S = { grupo: 'manto', sel: 'manto:sol' };
const EXEMPLO = { sp: 'auken', est: 2, shiny: false, modo: 'voar' };   // para quem ainda não tem montaria
function previa(id) {
  const [tipo, k] = id.split(':'), V = visualTreinador({ ...J.eu.visual, ...(tipo === 'tecido' ? { tecido: k } : {}) });
  if (tipo === 'movel') { const x = el('div', 'vtPalco movel'); x.append(desenhoDoMovel(k)); return x; }
  const cv = Object.assign(el('canvas', 'vtPalco'), { width: 104, height: 84 }), c = cv.getContext('2d'), M = tipo === 'manto' && (() => { for (const modo of ['voar', 'nadar']) { const m = quemLeva(J.jogador.time, modo); if (m) return { m, sp: m.sp, est: m.est, shiny: m.shiny, modo }; } return EXEMPLO; })(), t0 = performance.now();
  const pinta = () => {
    if (cv.isConnected === false && performance.now() - t0 > 400) return clearInterval(rel); const t = (performance.now() - t0) / 1000, dir = [0, 4, 1, 6, 3, 7, 2, 5][Math.floor(t / 1.1) % 8]; c.imageSmoothingEnabled = false; c.clearRect(0, 0, 104, 84);
    if (tipo === 'manto') desenharMontado(c, folhaMontada(V), 52, 76, dir, M, t, k);
    else { c.save(); c.translate(52, 78); c.scale(1.5, 1.5); desenharPessoa(c, folhaPessoa(V), 0, 0, tipo === 'gesto' ? 0 : dir, quadroParado(t, 0)); c.restore(); if (tipo === 'gesto') carinha(c, k, 52, 30, t % (GESTO.dura + 0.6)); }
  }, rel = setInterval(pinta, 60); pinta(); return cv;
}
function quadrinho(id) {
  const [tipo, k] = id.split(':'), I = VITRINE[id], b = botao('', () => { S.sel = id; J.refazLoja(); }, 'vtItem' + (S.sel === id ? ' on' : '')); b.dataset.id = id;
  if (tipo === 'gesto') b.append(mini(k)); else if (tipo === 'movel') b.append(desenhoDoMovel(k)); else { const s = el('i', 'vtCor ' + tipo + ' ' + k); b.append(s); }
  b.append(el('b', '', I.nome)); if (tem(id)) b.append(elIcone('i_certo', '#4cc356', 'vtTem')); return b;
}
const pe = (txt, faz, off) => { const o = el('div', 'ops'); o.append(botao(txt, faz || (() => {}), 'pri', off)); return o; };
const data = t => new Date(t).toLocaleDateString('pt-BR');
export function desenharLoja(L, D, refazer) {
  J.refazLoja = refazer; if (!dados) { L.append(el('p', 'nota', 'Carregando...')); ler().then(r => { if (!r.ok) dados = { aberta: false, tenho: [], assina: null }; refazer(); }); return; }
  const topo = chaves([...GRUPOS, ['assina', ASSINATURA.nome]], S.grupo, g => { S.grupo = g; S.sel = Object.keys(VITRINE).find(k => VITRINE[k].tipo === g) || null; refazer(); }, 'filtro vtGrupos'); L.append(topo);
  if (S.grupo === 'assina') {
    const q = el('div', 'vtAssina'), ul = el('ul'); q.append(elIcone('i_sol', '#ffc93c'), el('h3', '', ASSINATURA.nome), el('p', '', `Assinatura de ${ASSINATURA.dias} dias`)); for (const t of ASSINATURA.traz) ul.append(el('li', '', t)); q.append(ul); L.append(q);
    D.append(dados.assina ? pe(`Acesa até ${data(dados.assina)}`, null, true) : pe('Em breve', null, true), el('p', 'nota', 'Só conforto e aparência. Nada aqui ajuda a capturar ou a vencer.')); return;
  }
  const g = el('div', 'vtGrade'); for (const id of Object.keys(VITRINE).filter(k => VITRINE[k].tipo === S.grupo)) g.append(quadrinho(id)); L.append(g);
  const I = VITRINE[S.sel], k = S.sel.split(':')[1]; D.append(previa(S.sel), el('p', 'vtDesc', I.desc));
  if (!tem(S.sel)) D.append(pe('Em breve', null, true), el('p', 'nota', 'As compras ainda não abriram. Só aparência: nada aqui dá vantagem.'));
  else if (I.tipo === 'manto' || I.tipo === 'tecido') { const usa = J.eu.visual[I.tipo] === k; D.append(pe(usa ? 'Tirar' : 'Usar', () => { salvarAparencia({ [I.tipo]: usa ? null : k }); tocar(usa ? 'clique' : 'compra'); refazer(); })); }
  else D.append(pe(I.tipo === 'movel' ? 'Já está na sua casa' : 'Já é seu: use no chat', null, true));
}
