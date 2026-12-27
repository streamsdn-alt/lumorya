// Os andares da Torre Afundada, sem tela e sem banco: o que há em cada um sai do número do andar.
import { TORRE, REGRAS_DA_TORRE, ORDEM, LUZES_DA_TORRE } from '../content/torre.js';
import { ESPECIES } from '../content/especies.js';
import { criarRng } from './rng.js';
const RAR = ['comum', 'incomum', 'raro', 'epico'];
export function andar(n) {
  if (!Number.isInteger(n) || n < 1 || n > TORRE.andares) return null; const rng = criarRng(7300 + n * 97), lv = Math.round(TORRE.de + (n - 1) * (TORRE.ate - TORRE.de) / (TORRE.andares - 1)), forte = n % TORRE.dose === 0;
  const id = ORDEM[(n - 1) % ORDEM.length], el = id === 'acesa' ? LUZES_DA_TORRE[Math.floor(rng() * 7)] : null, quantos = forte ? 5 : 4, time = [], usadas = new Set();
  for (let k = 0; k < quantos; k++) {
    const rar = RAR[Math.min(3, (k === quantos - 1 ? 1 : 0) + (forte ? 1 : 0) + (rng() < 0.35 ? 1 : 0))], L = Object.keys(ESPECIES).filter(s => ESPECIES[s].raridade === rar && !ESPECIES[s].foraDaColecao && ESPECIES[s].formas.length > 2 && !usadas.has(s));
    let sp = L[Math.floor(rng() * L.length)]; if (el && k === 0) sp = L.find(s => (ESPECIES[s].tipos || [ESPECIES[s].el])[0] === el) || sp; usadas.add(sp); time.push([sp, Math.max(TORRE.de - 1, lv - (quantos - 1 - k > 1 ? 1 : 0)), 2]);
  }
  return { n, lv, forte, regra: { id, el, ...REGRAS_DA_TORRE[id] }, time };
}
export const premioDoAndar = n => { const p = { ...TORRE.premio }; if (n % TORRE.dose === 0) for (const k in TORRE.extra) p[k] = (p[k] || 0) + TORRE.extra[k]; return p; };
