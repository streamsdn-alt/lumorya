// Troca (1.19): os dois lumeiros na tela, entre eles o quadro com a criatura de cada um, e no meio os dois OK. Só acontece com os dois apertados.
// Mudar de criatura desmarca os dois (quem garante é o servidor, em server/social.js).
import { J, $, faixa } from './jogo.js';
import { O, pede } from './online.js';
import { el, botao, retrato, chipsDeTipos, elIcone } from './ui.js';
import { boneco, escolherBicho } from './perfil.js';
import { painel } from './batalha/fluxo.js';
import { ESPECIES } from '../content/especies.js';
import { HABILIDADES } from '../content/habilidades.js';
import { PERSONALIDADES } from '../content/vinculo.js';
import { tocar } from './audio.js';

let escolhendo = false;
const ORIGEM = { captura: 'Capturado', inicial: 'Inicial', mercado: 'Do Mercado', ovo: 'De um ovo', troca: 'De uma troca' };
function ficha(m, vazio) {
  const f = el('div', 'trF'); if (!m) { f.classList.add('vago'); f.append(el('span', 'q', '?'), el('b', '', vazio)); return f; }
  const n = el('b', '', m.nome + (m.shiny ? ' ✦' : '')), sx = m.sexo === 'm' ? ' ♂' : m.sexo === 'f' ? ' ♀' : '', chips = el('p', 'chips'), at = el('div', 'trA'); chips.append(chipsDeTipos(ESPECIES[m.sp], true));
  for (const [k, ic, cor, i] of [['hp', 'coracao', '#e2553d', 0], ['atk', 'espada', '#e23d2f', 1], ['def', 'escudo', '#3f9cf0', 2], ['spd', 'velocidade', '#22b8a6', 3], ['mag', 'brilho', '#b06cf0', 4]]) { const s = el('span'), v = (m.uni || [])[i] || 0; s.append(elIcone(ic, cor), document.createTextNode(m.attr[k])); if (Math.abs(v) >= 3) s.append(el('i', v > 0 ? 'mais' : 'menos', v > 0 ? '▲' : '▼')); at.append(s); }
  f.append(retrato(m, 84, { anima: true }), n, el('span', 'nv', `Nv ${m.lv}${sx}`), chips, at, el('span', 'gp', m.hab.map(h => HABILIDADES[h].nome).join(', '))); const extra = [m.pers && PERSONALIDADES[m.pers] && PERSONALIDADES[m.pers].nome, ORIGEM[m.origem]].filter(Boolean).join(' · '); if (extra) f.append(el('span', 'gp', extra)); return f;
}
export function telaTroca() {
  const t = O.troca, p = $('#painel'); if (!t || J.modo === 'batalha' || escolhendo) return;
  if (!$('#menu').hidden) $('#mFechar').click(); J.modo = 'conversa'; p.dataset.troca = '1'; $('#painel .caixa').className = 'caixa troca';
  $('#pT').textContent = 'Troca'; const c = $('#pC'), b = $('#pB'); c.textContent = b.textContent = ''; const ele = t.com.split('#')[0];
  const escolhe = async () => { escolhendo = true; delete p.dataset.troca; const m = await escolherBicho('O que você oferece?', { trava: x => x.fav ? '★ Favorito' : '' }); escolhendo = false; if (m && O.troca) { const r = await pede('troca.oferecer', { criatura: m.id }); if (!r.ok) faixa('Troca', r.motivo); } if (O.troca) { J.modo = 'conversa'; telaTroca(); } else if (J.modo === 'conversa') J.modo = 'mundo'; };
  const lado = (nome, visual) => { const d = el('div', 'trP'); d.append(boneco(visual), el('b', '', nome)); return d; }, quadro = el('div', 'trQ'), minha = botao('', escolhe, 'trB' + (t.euOk ? ' ok' : '')), dele = el('div', 'trB' + (t.eleOk ? ' ok' : ''));
  minha.append(ficha(t.minha, 'Toque para escolher')); minha.append(el('span', 'mud', t.minha ? 'Mudar' : 'Escolher')); dele.append(ficha(t.dele, 'Escolhendo...')); quadro.append(minha, dele);
  const oks = el('div', 'trO'), pode = t.minha && t.dele, meu = botao(t.euOk ? '✓' : 'OK', async () => { tocar('clique'); const r = await pede('troca.confirmar'); if (!r.ok) faixa('Troca', r.motivo); }, 'ok' + (t.euOk ? ' on' : ''), t.euOk || !pode), seu = el('span', 'ok' + (t.eleOk ? ' on' : ''), t.eleOk ? '✓' : 'OK'); meu.id = 'trMeu'; meu.setAttribute('aria-label', 'Confirmar a troca'); oks.append(meu, seu);
  const palco = el('div', 'trPalco'); palco.append(lado('Você', J.eu.visual), oks, lado(ele, t.rosto)); c.append(palco, quadro, el('p', 'nota', !pode ? 'Cada um escolhe o seu.' : t.euOk ? `Falta o OK de ${ele}.` : t.eleOk ? `${ele} já deu OK. Falta o seu.` : 'A troca acontece quando os dois derem OK.')); b.append(botao('Cancelar a troca', () => pede('troca.cancelar'))); p.hidden = false;
}
// terminou: os duas criaturas cruzam a tela e o novo aparece grande
export async function fimDaTroca(m) {
  const p = $('#painel'), antes = O.troca; O.troca = null; if (p.dataset.troca || escolhendo) { p.hidden = true; delete p.dataset.troca; $('#painel .caixa').className = 'caixa'; } escolhendo = false;
  if (!m.ok) { if (J.modo === 'conversa') J.modo = 'mundo'; return faixa('Troca', m.motivo); }
  J.modo = 'conversa'; const cena = el('div', 'trFim'), novo = m.recebeu, foi = antes && antes.minha; if (foi) { const a = retrato(foi, 72); a.classList.add('vai'); cena.append(a); } const n = retrato(novo, 112, { anima: true }); n.classList.add('vem'); cena.append(n); tocar('evolucao'); await painel('Troca feita!', [cena, `${novo.apelido || novo.nome} agora é seu.`], ['Oba!']); if (J.modo === 'conversa') J.modo = 'mundo';
}
