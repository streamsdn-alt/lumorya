// A Torre Afundada na tela (0.10.0): tocar a água mostra o andar, a regra dele e quem espera lá em cima. Quem decide é a Sessao (subirTorre); os andares saem de engine/torre.js.
import { J, $, faixa } from './jogo.js';
import { el, elIcone, retrato, chipsDeTipos } from './ui.js';
import { tocar } from './audio.js';
import { iniciarDesafio } from './batalha/fluxo.js';
import { andar, premioDoAndar } from '../engine/torre.js';
import { TORRE } from '../content/torre.js';
import { ELEMENTOS } from '../content/regras.js';
import { ESPECIES } from '../content/especies.js';

export async function abrirTorre() {
  for (let n = Math.min(TORRE.andares, J.jogador.torre + 1); n;) {
    const vai = await tela(n); if (!vai) return;
    const f = await iniciarDesafio('subirTorre', [vai]); if (!f) return;
    if (f.tipo === 'vitoria' && f.torre) { if (f.torre.topo) { tocar('conquista', { fixo: true }); faixa('Topo da Torre', 'As águas agora conhecem você'); return; } n = vai + 1; await new Promise(r => setTimeout(r, 500)); } else return;
  }
}
function tela(n) {
  return new Promise(res => {
    const caixa = $('#painel .caixa'), c = $('#pC'), b = $('#pB'), topo = J.jogador.torre; caixa.className = 'caixa torre'; $('#pT').textContent = 'Torre Afundada'; let sel = n;
    const fim = v => { $('#painel').hidden = true; caixa.className = 'caixa'; res(v); }, bt = (cls, txt, fn) => { const x = el('button', cls, txt); x.type = 'button'; x.onclick = fn; return x; };
    const pinta = () => {
      const A = andar(sel), feito = sel <= topo, luz = A.regra.el && ELEMENTOS[A.regra.el]; c.textContent = ''; b.textContent = '';
      const cab = el('div', 'tCab'); cab.append(el('b', '', `Andar ${sel}`), el('em', '', `Nv ${A.lv}`)); if (feito) cab.append(elIcone('i_certo', '#7ddc74'));
      const reg = el('div', 'tReg'), tx = el('span'); tx.append(el('b', '', A.regra.nome), el('i', '', luz ? `Golpes de ${luz.nome} batem 30% mais.` : A.regra.desc)); reg.append(elIcone(luz ? 'i_luz_' + A.regra.el : A.regra.icone, luz ? luz.cor : '#4fd0e0'), tx);
      const time = el('div', 'tTime'); time.dataset.n = A.time.length; for (const [sp, lv, est] of A.time) { const q = el('div'); q.append(retrato({ sp, est }, 52), chipsDeTipos(ESPECIES[sp], true), el('i', '', 'Nv ' + lv)); time.append(q); }
      const grade = el('div', 'tAnd'); for (let k = 1; k <= TORRE.andares; k++) { const x = bt((k === sel ? 'on' : '') + (k <= topo ? ' ok' : '') + (k % TORRE.dose ? '' : ' forte'), String(k), () => { sel = k; tocar('clique'); pinta(); }); x.disabled = k > topo + 1; grade.append(x); }
      const pr = el('div', 'tPre'); if (feito) pr.append('Já vencido: rende experiência'); else { const P = premioDoAndar(sel); pr.append('Prêmio:'); for (const k in P) pr.append(elIcone('i_fragmento', '#ffd86a'), `${P[k]} ${P[k] === 1 ? 'fragmento' : 'fragmentos'} de luz`); }
      c.append(cab, reg, time, pr, grade); b.append(bt('pri', feito ? 'Lutar de novo' : 'Subir', () => fim(sel)), bt('volta', 'Agora não', () => fim(null)));
    };
    pinta(); $('#painel').hidden = false; tocar('aviso');
  });
}
