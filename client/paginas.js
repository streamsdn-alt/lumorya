// Nada de arrastar: o que não cabe na tela vira páginas, com ‹ e ›. Vale para as listas dos menus e para as janelas. A Coleção é a única que rola.
import { el } from './ui.js';
const lembra = new Map();
const some = (x, v) => { if (v) x.dataset.fora = '1'; else delete x.dataset.fora; };
// onde dividir: se um filho sozinho ocupa quase tudo (uma grade, uma lista), a divisão é dentro dele (só quando os irmãos deixam lugar para isso)
function alvoDe(cx, alto) { for (;;) { const f = [...cx.children].filter(x => !x.classList.contains('pgn')), g = f.find(x => x.offsetHeight > alto * 0.6 && cx.scrollHeight - x.offsetHeight < alto - 106 && x.children.length > 1 && !x.matches('.linha,.ficha,.palco,button,p,details,label')); if (!g) return cx; cx = g; } }
export function paginar(cx, chave) {
  if (!cx || cx.dataset.rola != null || cx.querySelector('.pers')) return; cx.querySelectorAll('.pgn').forEach(x => x.remove()); cx.querySelectorAll('[data-fora]').forEach(x => some(x, false)); cx.scrollTop = 0;
  if (!cx.clientHeight || cx.scrollHeight <= cx.clientHeight + 2) return;
  const NAV = 46, alvo = alvoDe(cx, cx.clientHeight), itens = [...alvo.children].filter(x => x.offsetHeight), base = cx.scrollHeight - alvo.offsetHeight * (alvo === cx ? 0 : 1), H = alvo === cx ? cx.clientHeight - NAV - (parseFloat(getComputedStyle(cx).paddingTop) + parseFloat(getComputedStyle(cx).paddingBottom)) : cx.clientHeight - NAV - base;
  if (itens.length < 2 || H < 60) return; const pags = [[]]; let ini = itens[0].offsetTop;
  for (const x of itens) { if (x.offsetTop + x.offsetHeight - ini > H && pags.at(-1).length) { const a = pags.at(-1), fim = a.at(-1); pags.push([]); if (fim && /^H\d$/.test(fim.tagName) && a.length > 1) pags.at(-1).push(a.pop()); ini = (pags.at(-1)[0] || x).offsetTop; } pags.at(-1).push(x); }
  if (pags.length < 2) return; let n = Math.min(lembra.get(chave) || 0, pags.length - 1);
  const nav = el('div', 'pgn'), a = el('button', '', '‹'), t = el('b'), b = el('button', '', '›'); a.type = b.type = 'button'; a.setAttribute('aria-label', 'Página anterior'); b.setAttribute('aria-label', 'Próxima página');
  const mostra = () => { lembra.set(chave, n); pags.forEach((p, i) => p.forEach(x => some(x, i !== n))); t.textContent = `${n + 1} de ${pags.length}`; a.disabled = !n; b.disabled = n === pags.length - 1; };
  a.onclick = e => { e.stopPropagation(); n--; mostra(); }; b.onclick = e => { e.stopPropagation(); n++; mostra(); }; nav.append(a, t, b); alvo === cx ? cx.append(nav) : alvo.after(nav); mostra();
}
// refaz as páginas sempre que o conteúdo ou o tamanho mudam (listas que chegam do servidor, "ver mais", tela girada)
export function vigiar(cx, chave) {
  let marcado = false; const faz = () => { marcado = false; ob.disconnect(); paginar(cx, chave()); ob.observe(cx, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden', 'class'] }); }, pede = () => { if (!marcado) { marcado = true; requestAnimationFrame(faz); } };
  const ob = new MutationObserver(pede); ob.observe(cx, { childList: true, subtree: true }); new ResizeObserver(pede).observe(cx);
}
