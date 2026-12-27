// Cor da cena por hora e por região (0.8.0): multiplica e soma uma cor na tela inteira. Os valores ficam em content/luz.js.
import { COR_DA_HORA, COR_DA_REGIAO, PASSAGEM } from '../../content/luz.js';
const mescla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), NADA = [[1, 1, 1], [0, 0, 0]];
export function corDaHora(h) { h = ((h % 1) + 1) % 1; let i = 0; while (i < COR_DA_HORA.length - 2 && COR_DA_HORA[i + 1][0] <= h) i++; const [a, va, ma] = COR_DA_HORA[i], [b, vb, mb] = COR_DA_HORA[i + 1], t = (h - a) / (b - a); return [mescla(va, vb, t), mescla(ma, mb, t)]; }
const E = { mapa: null, t: 0, cor: NADA };   // a cor da região que está na tela agora
export function corDaRegiao(id, mapa, tempo) {
  const alvo = COR_DA_REGIAO[id] || NADA, dt = tempo - E.t; E.t = tempo;
  if (mapa !== E.mapa || dt < 0 || dt > 1) { E.mapa = mapa; return E.cor = alvo; }   // chegou por porta, portal ou barco: já entra na cor certa
  const t = 1 - Math.exp(-dt * 3 / PASSAGEM); return E.cor = [mescla(E.cor[0], alvo[0], t), mescla(E.cor[1], alvo[1], t)];
}
export function graduar(c, vw, vh, hora, regiao, mapa, tempo) {
  const [vh1, mh] = corDaHora(hora), [vr, mr] = corDaRegiao(regiao, mapa, tempo), dia = (vh1[0] + vh1[1] + vh1[2]) / 3, v = vh1.map((x, i) => Math.round(255 * Math.min(1, x * (1 - (1 - vr[i]) * Math.max(0.25, dia * 2 - 1))))), claro = 0.35 + 0.65 * dia, m = mh.map((x, i) => Math.round(x + mr[i] * claro));
  c.save(); if (v.some(x => x < 254)) { c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${v})`; c.fillRect(0, 0, vw, vh); } if (m.some(x => x > 0)) { c.globalCompositeOperation = 'screen'; c.fillStyle = `rgb(${m})`; c.fillRect(0, 0, vw, vh); } c.restore();
}
