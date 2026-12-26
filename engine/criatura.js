// Criaturas: criação, atributos, experiência, evolução. Regras puras, sem tela.
import { ESPECIES, tiposDe } from '../content/especies.js';
import { NIVEL_MAX, XP, EVOLUCAO, familiaDe } from '../content/regras.js';
import { treinoAMenos } from './vinculo.js';

export const forma = m => ESPECIES[m.sp].formas[m.est];
export const elemento = m => ESPECIES[m.sp].el;
export const tipos = m => tiposDe(m.sp);   // 1.16: híbridos têm dois tipos; o primeiro (elemento) é o da pedra, do caderno e da cor
// a última forma da linha: 2 para quase todos; 0 para os lendários, que têm uma forma só e não evoluem
export const ultimaForma = m => ESPECIES[m.sp].formas.length - 1;

export function atributos(m) {
  const [hp, atk, def, spd, mag] = forma(m).base, k = 1 + 0.08 * (m.lv - 1);
  const v = m.chefe ? m.chefe.vida : 1, f = m.chefe ? m.chefe.forca : 1;   // chefes selvagens são reforçados
  const u = m.uni, q = i => u ? 1 + (u[i] || 0) / 100 : 1;   // 1.18: a variação de cada criatura (engine/unico.js), em % por atributo
  return { hp: Math.round((hp * k + m.lv * 2) * v * q(0)), atk: Math.round(atk * k * f * q(1)), def: Math.round(def * k * f * q(2)), spd: Math.round(spd * k * q(3)), mag: Math.round(mag * k * f * q(4)) };
}

let seq = 0;
// treino: níveis treinados com o lumeiro na forma atual. Quem nasce no nível 1 já conta esse nível.
export function criar(sp, lv, o = {}) {
  const est = Math.min(o.est || 0, ESPECIES[sp].formas.length - 1), aprendidas = [];
  for (let e = 0; e <= est; e++) for (const h of ESPECIES[sp].formas[e].aprende) if (!aprendidas.includes(h)) aprendidas.push(h);
  const m = { id: o.id || `c${Date.now().toString(36)}${(seq++).toString(36)}`, sp, est, lv, xp: 0, shiny: !!o.shiny, nvCaptura: lv, treino: lv === 1 ? 1 : 0, maestria: 0, aprendidas, hab: aprendidas.slice(-4), hp: 0 };
  m.hp = atributos(m).hp;
  return m;
}

// 1.16: evolução por sorte (content/regras.js, EVOLUCAO). Cada criatura tem o nível de evoluir dele, tirado do próprio id: é sempre o mesmo
// para aquele criatura e não ocupa lugar na gravação. Fica dentro da faixa da forma atual, então no fim da faixa a evolução é garantida.
function sorteDe(id, est) {
  let h = 2166136261; const s = String(id) + '|' + est;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export const faixaDeEvoluir = m => EVOLUCAO.faixas[m.est] || null;
// 1.13: com vínculo de Parceiro em diante a evolução vem um nível antes (nunca antes do começo da faixa)
export function nivelDeEvoluir(m) {
  const f = faixaDeEvoluir(m); if (!f) return Infinity;
  return Math.max(f[0], f[0] + Math.floor(sorteDe(m.id, m.est) * (f[1] - f[0] + 1)) - treinoAMenos(m));
}
export const nivelDaPedra = m => EVOLUCAO.pedra[m.est] ?? Infinity;
export function podeEvoluir(m) {
  return m.est < ultimaForma(m) && m.lv >= nivelDeEvoluir(m);
}
export function podeUsarPedra(m, el) {
  return m.est < ultimaForma(m) && el === familiaDe(elemento(m)) && m.lv >= nivelDaPedra(m);
}
// Evolui um estágio: zera o treino, aprende as habilidades da nova forma, mantém prismático e o que já sabia.
export function evoluir(m) {
  if (m.est >= ultimaForma(m)) return null;
  const a0 = atributos(m), antes = a0.hp, de = forma(m).nome;
  m.est++; m.treino = 0; m.maestria = 0;
  const novas = forma(m).aprende.filter(h => !m.aprendidas.includes(h));
  m.aprendidas.push(...novas);
  for (const h of novas) if (m.hab.length < 4) m.hab.push(h);
  if (m.hp > 0) m.hp += atributos(m).hp - antes;
  return { t: 'evoluiu', id: m.id, sp: m.sp, est: m.est, de, para: forma(m).nome, novas, antes: a0, depois: atributos(m) };   // est: a forma nova (1.16: a tela não precisa adivinhar pela ficha antiga)   // antes/depois: os atributos, para a tela comparar
}

// Dá experiência e devolve os eventos (subiu, evoluiu). Quem já passou do nível de evoluir (conta antiga, ovo, compra) evolui na primeira experiência que ganhar.
export function ganharXp(m, qtd) {
  const ev = [];
  m.xp += qtd;
  if (podeEvoluir(m)) ev.push(evoluir(m));   // o vínculo pode ter completado a condição entre uma batalha e outra
  for (;;) {
    if (m.lv >= NIVEL_MAX) { m.xp = 0; break; }
    const need = XP.paraSubir(m.lv); if (m.xp < need) break;
    m.xp -= need; const antes = atributos(m).hp; m.lv++; m.treino++;
    if (m.hp > 0) m.hp += atributos(m).hp - antes;
    ev.push({ t: 'subiu', id: m.id, lv: m.lv });
    if (podeEvoluir(m)) ev.push(evoluir(m));
  }
  return ev;
}
