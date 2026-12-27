// 0.8.7: a tela da primeira criatura que nada ou voa com você. Aparece uma vez só, como uma conquista.
import { $ } from './jogo.js';
import { el, botao, retrato, elIcone } from './ui.js';
import { nomeProprio } from '../engine/vinculo.js';
export function painelDoPoder(modo, M, c) {
  return new Promise(res => {
    const cx = $('#painel .caixa'), C = $('#pC'), B = $('#pB'), a = cx.className; cx.className = 'caixa poder'; $('#pT').textContent = `Agora você pode ${M.nome.toLowerCase()}!`; C.textContent = ''; B.textContent = '';
    const roda = el('div', 'roda'); roda.style.setProperty('--cor', M.cor); if (c) roda.append(retrato(c, 96)); const selo = el('span', 'seloPoder'); selo.append(elIcone(M.icone, M.cor)); roda.append(selo);
    C.append(roda, el('p', '', `${c ? nomeProprio(c) : 'Sua criatura'} leva você ${modo === 'nadar' ? 'pela água' : 'pelo ar'}.`), el('p', 'nota', modo === 'nadar' ? 'Na beira da água, toque em Nadar.' : 'Em campo aberto, toque em Voar. Para descer, toque de novo.'));
    const ok = botao('Entendi', () => { $('#painel').hidden = true; cx.className = a; res(); }, 'pri'); B.append(ok); $('#painel').hidden = false; ok.focus({ preventScroll: true });
  });
}
