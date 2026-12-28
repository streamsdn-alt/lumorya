// Peças de interface usadas pela batalha, pelos menus e pelo HUD (1.12): elementos, botões, barras, retratos de criatura e ícones.
// Só monta DOM: não muda progresso nem sabe das regras.
import { spriteDe, temSprite, caixaDaForma } from './sprites/criaturas.js';
import { elIcone, icone, ICONE_DO_ITEM, ICONE_DA_CATEGORIA } from './icones.js';
import { ITENS } from '../content/itens.js';
import { ELEMENTOS } from '../content/regras.js';
import { ESPECIES } from '../content/especies.js';

export const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
export const botao = (txt, fn, cls, off) => { const b = el('button', cls, txt); b.type = 'button'; b.disabled = !!off; b.onclick = fn; return b; };
// 0.20.0: por onde se sai de uma janela sem escolher nada. O X do canto e o Esc usam a mesma resposta: a que desiste. Se nenhuma desiste e há mais de uma escolha, não há X
const SAI = /^(voltar|sair|fechar|cancelar|deixar|agora não|depois|continuar|entendi|ok|pronto|oba!|jogar|vamos juntos)( |$)/i, NAO_SAI = /^(sair d|voltar ao|continuar lutando$)/i;
export const quemFecha = botoes => { const L = [...botoes].filter(b => !b.disabled && !b.hidden); return L.find(b => b.classList.contains('volta')) || L.find(b => /^(voltar|fechar|cancelar|deixar|agora não|depois)/i.test(b.textContent) && !NAO_SAI.test(b.textContent)) || L.find(b => SAI.test(b.textContent) && !NAO_SAI.test(b.textContent)) || L.find(b => /^continuar lutando$/i.test(b.textContent)) || null; };
export const RARO = { comum: 'Centelha', incomum: 'Lampejo', raro: 'Brilho', epico: 'Fulgor', lendario: 'Esplendor', celestial: 'Astro' };
export const COR_RARO = { comum: '#9aa3ad', incomum: '#57c26a', raro: '#4aa3ff', epico: '#b06cf0', lendario: '#ffb52e', celestial: '#ff8ad4' };
const DESENHO_DO_ELEMENTO = Object.fromEntries(Object.keys(ELEMENTOS).map(l => [l, 'i_luz_' + l]));
export const iconeDoElemento = (e, cls) => elIcone(DESENHO_DO_ELEMENTO[e] || 'impacto', e ? ELEMENTOS[e].cor : '#b8a98c', cls);
// etiqueta redonda com o ícone e o nome do elemento
export function chipElemento(e, curto) { const c = el('i', 'el'); c.style.background = e ? ELEMENTOS[e].cor : '#e8dcc4'; c.append(iconeDoElemento(e), document.createTextNode(curto ? '' : (e ? ELEMENTOS[e].nome : 'Neutro'))); if (curto) c.classList.add('so'); return c; }
// os tipos de uma espécie (E = a entrada de content/especies.js): um chip, ou dois nos híbridos
export function chipsDeTipos(E, curto) { const f = document.createDocumentFragment(); f.append(chipElemento(E.el, curto)); if (E.el2) f.append(chipElemento(E.el2, curto)); return f; }
// barra de progresso: p de 0 a 1; cls escolhe a cor (vida, xp, ok)
export function barra(p, cls = '') { const b = el('div', 'barra ' + cls), i = el('i'); i.style.width = Math.max(0, Math.min(1, p || 0)) * 100 + '%'; b.append(i); return b; }
export const corDaVida = p => p > 0.5 ? '' : p > 0.2 ? 'm' : 'b';
// Retrato de uma criatura num canvas próprio. o: { silhueta, anima (troca de quadro sozinho enquanto estiver na página), espelha }
const vivos = new Set(); let relogio = 0;
function pulsa() { relogio = 0; const t = Math.floor(performance.now() / 160) % 8; for (const v of vivos) { if (!v.cv.isConnected) { vivos.delete(v); continue; } if (v.q !== t) { v.q = t; pinta(v.cv, v.m, t, v.o); } } if (vivos.size) relogio = setTimeout(pulsa, 160); }
// O canvas tem o tamanho do desenho em pixels do jogo (o CSS amplia sem borrar); a criatura fica de pé no rodapé do quadro.
function pinta(cv, m, q, o) {
  const c = cv.getContext('2d'), s = spriteDe(m, q), b = caixaDaForma(m.sp, m.est); c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false;
  c.save(); if (o.espelha) { c.translate(cv.width, 0); c.scale(-1, 1); }
  c.drawImage(s, b.x, b.y, b.w, b.h, Math.floor((cv.width - b.w) / 2), cv.height - b.h - 1, b.w, b.h); c.restore();
  if (o.silhueta) { c.globalCompositeOperation = 'source-in'; c.fillStyle = '#3a2f4a'; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'source-over'; }
}
export function retrato(m, tam = 64, o = {}) {
  if (!temSprite(m.sp, 0)) { const q = el('span', 'q bicho', '?'); q.style.width = q.style.height = tam + 'px'; q.style.fontSize = Math.round(tam * 0.55) + 'px'; return q; }   // 1.16: espécie ainda sem desenho encaixado aparece como "?", sem derrubar a tela
  const b = caixaDaForma(m.sp, m.est || 0), lado = Math.max(b.w, b.h) + 2, cv = Object.assign(el('canvas', 'bicho'), { width: lado, height: lado }); cv.style.width = cv.style.height = tam + 'px'; const q = { id: m.id, sp: m.sp, est: m.est || 0, shiny: !!m.shiny }; pinta(cv, q, 0, o);
  if (o.anima && !o.silhueta) { vivos.add({ cv, m: q, q: 0, o }); if (!relogio) relogio = setTimeout(pulsa, 160); }
  return cv;
}
// chaves (1.16): botões lado a lado em que um está escolhido (as chaves de dentro das abas e os filtros). ops: [[valor, texto, ícone, cor]]
export function chaves(ops, atual, aoEscolher, cls = '') {
  const f = el('div', 'chaves' + (cls ? ' ' + cls : ''));
  for (const [v, t, ic, cor] of ops) { const b = botao('', () => aoEscolher(v), v === atual ? 'on' : ''); b.dataset.v = v; b.setAttribute('aria-pressed', v === atual ? 'true' : 'false'); if (ic) b.append(elIcone(ic, cor)); if (t) b.append(el('span', '', t)); f.append(b); }
  return f;
}
// "ver mais" (1.16): o que é longo fica recolhido, a um toque. A chave guarda se estava aberto, porque os menus são redesenhados a cada ação.
const abertos = new Set();
export function recolhido(titulo, chave) { const d = el('details', 'mais'); d.open = abertos.has(chave); d.append(el('summary', '', titulo)); d.ontoggle = () => { if (d.open) abertos.add(chave); else abertos.delete(chave); }; return d; }
// o ícone de um item: [desenho, cor]; e o quadradinho com moldura da cor da raridade, usado na mochila, na loja, na batalha e nos prêmios
export const iconeDoItem = k => ICONE_DO_ITEM[k] || [ICONE_DA_CATEGORIA[ITENS[k] && ITENS[k].cat] || 'caixa', COR_RARO[ITENS[k] && ITENS[k].raridade] || '#ffc93c'];
export function quadroDoItem(k, cls) { const [d, cor] = iconeDoItem(k), q = el('span', 'iti ' + (cls || '')); q.style.borderColor = COR_RARO[ITENS[k] && ITENS[k].raridade] || '#9aa3ad'; q.append(elIcone(d, cor)); return q; }
export const nomeDaEspecie = sp => ESPECIES[sp].formas[0].nome;
export { elIcone, icone };
