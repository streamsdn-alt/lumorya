// Chat do mundo (1.15): uma conversa só, para quem está online. Botão no alto da tela do mapa, painel com as últimas falas e os Campos de escrever,
// a fala que chega aparece um instante entre os avisos e num balão em cima de quem falou. O servidor limpa o texto e segura o ritmo; aqui só se mostra.
import { J, $ } from './jogo.js';
import { O, pede, config } from './online.js';
import { el, elIcone } from './ui.js';
import { tocar } from './audio.js';
import { meuGrupo } from './grupo.js';
import { avisar } from './hud.js';
import { meuCla } from './cla.js';
import { filaDeGestos } from './vitrine.js';
import { abrirMenu } from './menu.js';
import { CHAT, ATALHOS, limparFala, lerAtalho } from '../content/chat.js';
import { MOTIVOS } from '../content/palavras.js';

export const C = { falas: [], canal: 'todos', novas: 0, aberto: false, baloes: new Map() };   // baloes: conta → { texto, ate, no }
const GUARDA = 60, curto = nome => String(nome || '').split('#')[0];
// o chat existe para quem está jogando online, dentro do mundo, e não o desligou na Config
export const chatLigado = () => !!(O.conta && O.jogando && !O.portao && O.mundo && J.ses && J.ses.online) && (config().hud || {}).chat !== false;

const quemFala = f => !f.pessoal ? curto(f.nome) : f.de === (O.conta && O.conta.id) ? 'Para ' + curto(f.paraNome) : curto(f.nome) + ' para você';
function escrever(t) { const i = $('#chTxt'); i.value = t; i.focus({ preventScroll: true }); i.setSelectionRange(t.length, t.length); dicas(); }
// ao digitar a barra, os atalhos aparecem para tocar
function dicas() { const d = $('#chDicas'), v = $('#chTxt').value; d.hidden = !(v[0] === '/' && ATALHOS.some(([a]) => a.startsWith(v))); }
function linha(f) {
  const p = el('p', (f.de === (O.conta && O.conta.id) ? 'eu' : '') + (f.grupo ? ' gr' : f.cla ? ' cl' : '') + (f.pessoal ? ' pe' : '')), b = el('b', '', quemFala(f)), id = f.de === (O.conta && O.conta.id) ? f.para : f.de;
  if (id) b.onclick = () => { const nome = f.de === id ? f.nome : f.paraNome; escrever(`/:${nome} `); sobrePessoa(id, nome); };   // tocar no nome começa uma mensagem só para a pessoa
  p.append(b, ' ', f.texto); return p;
}
// 0.22.0: ao tocar no nome, além da mensagem particular, dá para bloquear ou denunciar
let pessoaT = 0;
function sobrePessoa(id, nome) {
  const d = $('#chPessoa'), q = curto(nome), b = (t, f, cls) => { const x = el('button', cls || '', t); x.type = 'button'; x.onclick = f; return x; }, fim = t => { d.hidden = true; $('#chTxt').value = ''; const a = $('#chAviso'); a.textContent = t; a.hidden = false; clearTimeout(pessoaT); pessoaT = setTimeout(() => { a.hidden = true; }, 3200); };
  d.textContent = ''; d.hidden = false; d.append(el('span', '', q), b('Bloquear', async () => { const r = await pede('amigo.bloquear', { id }); if (r.ok) { C.falas = C.falas.filter(f => f.de !== id && f.para !== id); desenharLista(); } fim(r.ok ? `${q} não fala mais com você.` : r.motivo); }), b('Denunciar', () => {
    d.textContent = ''; d.append(el('span', 'larga', `O que ${q} fez?`), ...MOTIVOS.map(([m, t]) => b(t, async () => { const r = await pede('denunciar', { id, motivo: m }); fim(r.ok ? 'Denúncia enviada. Se quiser, bloqueie também.' : r.motivo); })), b('Voltar', () => sobrePessoa(id, nome)));
  }));
}
function desenharLista() {
  const L = $('#chLista'); L.textContent = '';
  if (!C.falas.length) L.append(el('p', 'vazio', 'Ninguém falou ainda.')); else for (const f of C.falas) L.append(linha(f));
  L.scrollTop = L.scrollHeight;
}
const canais = () => ['todos', ...(meuGrupo() ? ['grupo'] : []), ...(meuCla() ? ['cla'] : [])];   // com quem dá para falar agora
function botao() {
  const b = $('#hChat'), n = $('#hChatN'), liga = chatLigado(); b.hidden = !liga;
  n.hidden = !C.novas; n.textContent = C.novas > 9 ? '9+' : String(C.novas);
  if (!liga && C.aberto) fecharChat(); const q = $('#chCanal'), l = canais(); q.hidden = l.length < 2; if (!l.includes(C.canal)) C.canal = 'todos'; q.textContent = { todos: 'Todos', grupo: 'Grupo', cla: 'Clã' }[C.canal]; q.classList.toggle('on', C.canal !== 'todos');
}
// uma fala chegou (do servidor, ou a minha, na resposta do pedido)
export function chegouFala(f, quieta = false) {
  if (!f || C.falas.some(x => x.id === f.id)) return;
  C.falas.push(f); C.falas.sort((a, b) => a.id - b.id); if (C.falas.length > GUARDA) C.falas.splice(0, C.falas.length - GUARDA);
  if (quieta) return;
  const minha = f.de === (O.conta && O.conta.id), ligado = chatLigado();
  if (ligado && !f.pessoal) { const v = C.baloes.get(f.de); if (v && v.no) v.no.remove(); C.baloes.set(f.de, { texto: f.texto, ate: performance.now() + Math.min(9000, 3500 + f.texto.length * 55), no: null }); }
  if (C.aberto) { const L = $('#chLista'), noFim = L.scrollHeight - L.scrollTop - L.clientHeight < 40; if (L.querySelector('.vazio')) L.textContent = ''; L.append(linha(f)); while (L.children.length > GUARDA) L.firstChild.remove(); if (noFim || minha) L.scrollTop = L.scrollHeight; }
  else if (!minha && ligado) {
    C.novas++; tocar('fala');
    const cx = $('#hAvisos'), a = el('div', 'aviso-h fala'), t = el('span'); t.append(el('b', '', quemFala(f)), ' ', f.texto); a.append(elIcone('balao', '#7ad7c8'), t); cx.append(a);
    while (cx.children.length > 3) cx.firstChild.remove();
    setTimeout(() => { a.classList.add('some'); setTimeout(() => a.remove(), 320); }, 6000);
  }
  botao();
}
// ao entrar (ou voltar depois de cair): pega as últimas falas, sem contar como novas
export async function buscarFalas() { const r = await pede('chat.recentes'); if (r.ok) { for (const f of r.lista) chegouFala(f, true); if (C.aberto) desenharLista(); } }
export function abrirChat(texto) {
  if (!chatLigado() || J.modo !== 'mundo') return false;
  C.aberto = true; C.novas = 0; $('#chat').hidden = false; $('#chAviso').hidden = true; desenharLista(); botao(); filaDeGestos($('#chGestos'), fecharChat, () => abrirMenu('perf:loja')); for (const a of document.querySelectorAll('#hAvisos .fala')) a.remove();   // com a lista aberta o aviso seria repetição
  const i = $('#chTxt'); i.maxLength = CHAT.max; if (typeof texto === 'string') escrever(texto); else { i.focus({ preventScroll: true }); dicas(); } return true;
}
export function fecharChat() { C.aberto = false; $('#chPessoa').hidden = true; $('#chTxt').blur(); $('#chat').hidden = true; }
let avisoT = 0;
async function enviar() {
  const i = $('#chTxt'), t = limparFala(i.value); $('#chPessoa').hidden = true; if (!t) return; const q = lerAtalho(t); i.value = ''; dicas();
  if (!q.erro && !q.texto && canais().includes(q.canal)) { C.canal = q.canal; return botao(); }   // só o atalho, sem texto: troca para onde o chat fala
  const canal = q.canal || (canais().includes(C.canal) ? C.canal : 'todos'), r = q.erro ? { motivo: q.erro } : await pede('chat.dizer', { texto: q.texto, canal: canal === 'todos' ? undefined : canal });
  if (r.ok && r.convite) avisar(`Convite enviado para ${r.convite}`, 'pessoas', '#4cc356'); else if (r.ok) chegouFala(r.fala);
  else { if (!i.value) i.value = t; const a = $('#chAviso'); a.textContent = r.motivo || 'Não foi possível enviar.'; a.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => { a.hidden = true; }, 2600); }
}
// chamado poucas vezes por segundo pelo HUD: mostra ou esconde o botão e fecha o painel quando o jogador sai do mapa
export function passoChat() { botao(); if (C.aberto && J.modo !== 'mundo') fecharChat(); }
// chamado a cada quadro junto com os nomes: o balão acompanha quem falou e some sozinho
export function baloes(cx, mapa, sx, sy) {
  if (!C.baloes.size) return; const h = performance.now(), eu = O.conta && O.conta.id, liga = mapa && chatLigado();
  for (const [id, b] of C.baloes) {
    const quem = id === eu ? J.eu : O.outros.get(id), tela = quem && quem.tela;
    if (h > b.ate || !liga) { if (b.no) b.no.remove(); C.baloes.delete(id); continue; }
    const ver = !!tela && tela.t === J.tempo && tela.x > -20 && tela.x < J.vw + 20 && tela.y > 0 && tela.y < J.vh + 10;
    if (!b.no) { if (!ver) continue; b.no = el('span', 'balao', b.texto); cx.append(b.no); }
    b.no.hidden = !ver; b.no.classList.toggle('indo', b.ate - h < 400);
    if (ver) b.no.style.transform = `translate(${Math.round(tela.x * sx)}px,${Math.round(tela.y * sy)}px) translate(-50%,-100%) translateY(${id === eu ? -4 : -22}px)`;
  }
}
export function iniciarChat() {
  $('#hChat').prepend(elIcone('balao', '#22b8a6')); $('#hChat').onclick = () => { if (C.aberto) fecharChat(); else abrirChat(); };
  $('#chEnviar').append(elIcone('sobe', '#fff')); $('#chFechar').append(elIcone('fechar', '#f5d680')); $('#chFechar').onclick = fecharChat;
  $('#chCanal').onclick = () => { const l = canais(); C.canal = l[(l.indexOf(C.canal) + 1) % l.length]; botao(); $('#chTxt').focus({ preventScroll: true }); };   // 0.11.0: falar com todos, só com o grupo ou só com o clã
  for (const [a, nome, para] of ATALHOS) { const b = el('button'); b.type = 'button'; b.append(el('b', '', nome), el('span', '', para)); b.onclick = () => escrever(a); $('#chDicas').append(b); }
  $('#chTxt').oninput = dicas;
  $('#chForm').onsubmit = e => { e.preventDefault(); enviar(); };
  $('#chTxt').onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); fecharChat(); } };
}
