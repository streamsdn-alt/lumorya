// Pilha de conversa: retrato de 64×64 com expressão, nome e texto letra por letra. Um toque completa a frase; outro passa para a próxima.
// conversar(quem, linhas, opcoes): quem = { nome, visual }; linhas = textos ou { txt, cara: 'normal' | 'feliz' | 'bravo' };
// com `opcoes`, a última frase termina em botões e a promessa devolve o índice escolhido.
import { J, $ } from './jogo.js';
import { quemFecha } from './ui.js';
import { retrato } from './sprites/pessoas.js';
import { rostoFigura } from './sprites/figuras.js';
import { tocar } from './audio.js';
import { deGorro } from './mundo/natal.js';

const LETRAS_POR_SEGUNDO = 45;
export function conversar(quem, linhas, opcoes) {
  linhas = [].concat(linhas).map(l => typeof l === 'string' ? { txt: l } : l);
  return new Promise(res => {
    const cx = $('#fala'), x = $('#fX'), txt = $('#fTxt'), op = $('#fOp'), cv = $('#fRetrato'), ctx = cv.getContext('2d'); let i = -1, n = 0, alvo = '', t = null;
    const voz = 0.8 + [...String(quem.nome || '')].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7) % 50 / 100;   // cada pessoa fala num tom (de 0,8 a 1,3)
    const fim = v => { clearInterval(t); cx.hidden = true; cx.onclick = null; removeEventListener('keydown', tecla, true); res(v); };
    const botoes = () => opcoes.forEach((o, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; if (!k) b.className = 'pri'; b.onclick = e => { e.stopPropagation(); fim(k); }; op.appendChild(b); });
    const mostra = () => { txt.textContent = alvo.slice(0, n); const pronta = n >= alvo.length; cx.classList.toggle('pronta', pronta && !(opcoes && i === linhas.length - 1)); if (pronta && i === linhas.length - 1 && opcoes && !op.childElementCount) botoes(); };
    const linha = () => { const l = linhas[++i]; alvo = l.txt; n = J.semLetra ? alvo.length : 0; if (quem.visual) { ctx.clearRect(0, 0, 64, 64); ctx.drawImage(quem.visual.figura ? rostoFigura(quem.visual.figura, l.cara) : retrato(deGorro(quem.visual), l.cara || 'normal'), 0, 0); } cx.dataset.cara = l.cara || 'normal'; mostra(); };
    const avanca = () => { tocar('clique'); if (n < alvo.length) { n = alvo.length; mostra(); } else if (i < linhas.length - 1) linha(); else if (!opcoes) fim(); };
    const fecha = () => { tocar('clique'); if (!opcoes) return fim(); if (i < linhas.length - 1) { i = linhas.length - 2; linha(); } n = alvo.length; mostra(); const b = quemFecha(op.children); if (b) b.click(); };   // o X e o Esc: pulam a conversa; se há uma escolha, respondem a que desiste
    x.onclick = e => { e.stopPropagation(); fecha(); };
    const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return fecha(); } if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) avanca(); } };
    $('#fNome').textContent = quem.nome; cv.hidden = !quem.visual; op.textContent = ''; cx.hidden = false; cx.onclick = avanca; addEventListener('keydown', tecla, true);
    t = setInterval(() => { if (n < alvo.length) { n++; mostra(); if (n % 3 === 0 && alvo[n - 1] !== ' ') tocar('fala', { tom: voz, vol: 0.8 }); } }, 1000 / LETRAS_POR_SEGUNDO);
    linha();
  });
}
