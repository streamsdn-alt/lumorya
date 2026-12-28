// A criatura antes de decidir (0.20.0): o cartão das listas (vender, trocar, vitrine, loja) e a prévia com força, golpes, jeito e se é Prismático.
// No computador basta passar o mouse por cima do cartão; no celular, a prévia é a própria tela de antes de comprar.
import { el, botao, retrato, chipsDeTipos, elIcone, barra, iconeDoElemento, RARO, COR_RARO } from './ui.js';
import { palco } from './palco.js';
import { quadroMoeda } from './moeda.js';
import { atributos, criar, ultimaForma } from '../engine/criatura.js';
import { ESPECIES } from '../content/especies.js';
import { ELEMENTOS, NIVEL_MAX, MOEDA } from '../content/regras.js';
import { HABILIDADES } from '../content/habilidades.js';
import { PERSONALIDADES } from '../content/vinculo.js';

const nomeDe = m => m.apelido || m.nome || ESPECIES[m.sp].formas[m.est || 0].nome;
const FORCAS = [['hp', 'Vida', 'coracao', '#ff6b7a', 0], ['atk', 'Ataque', 'espada', '#ff8a5c', 1], ['def', 'Defesa', 'escudo', '#5cb0ff', 2], ['spd', 'Rapidez', 'velocidade', '#4fd8c4', 3]];
// a barra cheia é a maior força do jogo no nível máximo: dá para comparar uma criatura com a outra
let teto = null; const tetos = () => teto ||= Object.keys(ESPECIES).reduce((t, sp) => { const m = { ...criar(sp, NIVEL_MAX), uni: [0, 0, 0, 0] }; m.est = ultimaForma(m); const a = atributos(m); for (const [k] of FORCAS) t[k] = Math.max(t[k], a[k]); return t; }, { hp: 1, atk: 1, def: 1, spd: 1 });
export function previa(m, { sub = '' } = {}) {
  const E = ESPECIES[m.sp], A = m.attr || atributos(m), R = tetos(), cx = el('div', 'pvC' + (m.shiny ? ' prisma' : '')), P = palco(m, { guardado: true }), quem = el('div', 'quem'), n = el('h3', '', nomeDe(m)), l = el('p', 'chips'), rar = el('i', 'el', RARO[E.raridade]), nv = el('div', 'nv');
  rar.style.background = COR_RARO[E.raridade]; l.append(chipsDeTipos(E), rar); quem.append(n); P.append(l); nv.append(el('span', '', 'Nível'), el('b', '', String(m.lv))); P.append(quem, nv); if (m.shiny) quem.append(el('div', 'pvP', '✦ Prismático')); cx.append(P);
  const f = el('div', 'pvF'); for (const [k, nome, ic, cor, i] of FORCAS) { const v = Math.round(A[k]), b = barra(v / R[k], 'fina'), u = (m.uni || [])[i] || 0, s = el('b', '', String(v)); b.firstChild.style.background = cor; if (Math.abs(u) >= 3) { const x = el('i', 'seta ' + (u > 0 ? 'mais' : 'menos'), u > 0 ? '▲' : '▼'); x.title = `${u > 0 ? '+' : '−'}${Math.abs(u)}% em relação à média da espécie`; s.append(x); } f.append(elIcone(ic, cor), el('span', '', nome), b, s); } cx.append(f);
  const g = el('div', 'pvG'); for (const h of m.hab || []) { const H = HABILIDADES[h]; if (!H) continue; const q = el('span'), c = H.el ? ELEMENTOS[H.el] : null; if (c) q.style.setProperty('--luz', c.cor); q.append(iconeDoElemento(H.el), el('b', '', H.nome), el('i', '', H.poder ? `Força ${H.poder}` : 'Apoio')); q.title = H.desc; g.append(q); } cx.append(g);
  const jeito = PERSONALIDADES[m.pers], traz = [jeito && 'Jeito ' + jeito.nome.toLowerCase(), !m.shiny && 'Não é Prismático', sub].filter(Boolean); if (traz.length) cx.append(el('p', 'nota pvN', traz.join(' · '))); return cx;
}
// ---------- o mouse por cima (computador) ----------
const temMouse = () => matchMedia('(hover:hover) and (pointer:fine)').matches; let solta = null;
export function tirarPrevia() { if (solta) { solta.remove(); solta = null; } }
function mostrar(b, m) {
  tirarPrevia(); if (!b.isConnected) return; solta = el('div', 'pvSolta'); solta.append(previa(m)); document.querySelector('#app').append(solta); const r = b.getBoundingClientRect(), s = solta.getBoundingClientRect(), dir = r.right + 10 + s.width < innerWidth;
  solta.style.left = Math.max(6, dir ? r.right + 10 : r.left - s.width - 10) + 'px'; solta.style.top = Math.max(6, Math.min(innerHeight - s.height - 6, r.top - 40)) + 'px';
}
export function comPrevia(b, m) { if (!temMouse()) return b; b.addEventListener('mouseenter', () => mostrar(b, m)); b.addEventListener('mouseleave', tirarPrevia); b.addEventListener('click', tirarPrevia, true); return b; }
// ---------- o cartão ----------
const moeda = () => { const cv = Object.assign(el('canvas', 'moeda'), { width: 16, height: 16 }); cv.getContext('2d').drawImage(quadroMoeda(0), 0, 0); return cv; };
export function cartaoBicho(m, fn, { preco = null, fora = null } = {}) {
  const E = ESPECIES[m.sp], c = ELEMENTOS[E.el], b = botao('', () => { tirarPrevia(); fn(); }, 'cbi' + (m.shiny ? ' prisma' : ''), !!fora); b.dataset.id = m.id; b.style.setProperty('--luz', c.cor); b.style.setProperty('--luzE', c.escura); b.style.setProperty('--rar', COR_RARO[E.raridade]);
  const l = el('span', 'cbL'); l.append(iconeDoElemento(E.el), el('i', '', 'Nv ' + m.lv)); b.append(l, retrato(m, 56), el('b', '', nomeDe(m) + (m.shiny ? ' ✦' : ''))); const p = el('span', 'cbP' + (preco == null ? ' sem' : '')); if (fora) p.textContent = fora; else if (preco != null) p.append(moeda(), document.createTextNode(preco.toLocaleString('pt-BR'))); else p.textContent = RARO[E.raridade]; b.append(p); b.setAttribute('aria-label', `${nomeDe(m)}, nível ${m.lv}${preco != null ? ', ' + MOEDA.texto(preco) : ''}${fora ? ', ' + fora : ''}`); return comPrevia(b, m);
}
