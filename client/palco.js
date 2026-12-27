// O palco (0.8.8): a criatura grande, no tablado do cenário pintado da luz dela. Usado no Time, no Armazém e na Coleção.
import { BATALHAS } from './pinturas-dados.js';
import { TABLADOS } from './batalha/pintura.js';
import { ELEMENTOS } from '../content/regras.js';
import { ESPECIES } from '../content/especies.js';
import { caixaDaForma } from './sprites/criaturas.js';
import { el, retrato } from './ui.js';
import { J } from './jogo.js';
const LUGAR = { rubra: 'vulcao', ambar: 'canion', dourada: 'campo', verdante: 'bosque', boreal: 'pico', anil: 'lago', violeta: 'fenda' }, recortes = new Map(), LARG = 400, ALT = 240;
// o pedaço da pintura em volta do tablado de perto, guardado já recortado (sete recortes pequenos, não sete pinturas)
function recorte(luz) {
  if (!recortes.has(luz)) recortes.set(luz, new Promise(res => { const id = LUGAR[luz] || 'campo', im = new Image(); im.onerror = () => res(null); im.onload = () => {
    const [, , mx, my] = TABLADOS[id], cv = Object.assign(el('canvas'), { width: LARG, height: ALT }), w = im.width * 0.7, h = w * ALT / LARG; cv.getContext('2d').drawImage(im, Math.max(0, mx * im.width - w / 2), Math.min(im.height - h, my * im.height - h * 0.8), w, h, 0, 0, LARG, ALT); res(cv);
  }; im.src = 'data:image/webp;base64,' + BATALHAS[id]; }));
  return recortes.get(luz);
}
// a altura do palco sai do que sobra da tela depois dos golpes e dos botões (a mesma conta de tema.css)
const altoDoPalco = g => { const h = J.altMenu || 844, pe = J.vertical, max = g ? 190 : 238; return Math.max(112, Math.min(max, pe ? h - (h < 800 ? 494 : 606) : h - (g ? 250 : 230))); };
// m: { sp, est, shiny } · o.guardado: no armazém ele é mais baixo · o.silhueta: ainda não registrada
export function palco(m, o = {}) {
  const luz = ESPECIES[m.sp].el, p = el('div', 'palco'), alt = altoDoPalco(o.guardado), f = Object.assign(el('canvas', 'fundo'), { width: LARG, height: ALT }), c = f.getContext('2d'); p.style.height = alt + 'px'; p.style.setProperty('--luz', ELEMENTOS[luz].cor); p.style.setProperty('--luzE', ELEMENTOS[luz].escura);
  recorte(luz).then(q => { if (q) c.drawImage(q, 0, 0); }); const b = caixaDaForma(m.sp, m.est || 0), lado = Math.max(b.w, b.h) + 2, k = Math.max(1, Math.min(2.5, Math.floor(altoDoPalco(o.guardado) * 0.58 / lado * 2) / 2));   // ampliação em meios pontos: o desenho continua nítido
  p.append(f, el('i', 'sombra'), retrato(m, lado * k, { anima: !o.silhueta, silhueta: o.silhueta })); return p;
}
