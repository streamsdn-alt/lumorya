// Criaturas: criação, atributos, experiência, evolução. Regras puras, sem tela.
import { ESPECIES, tiposDe } from '../content/especies.js';
import { NIVEL_MAX, XP, EVOLUCAO, FASES, AFINIDADE } from '../content/regras.js';

export const forma = m => ESPECIES[m.sp].formas[m.est];
export const elemento = m => ESPECIES[m.sp].el;
export const tipos = m => tiposDe(m.sp);
export const ultimaForma = m => ESPECIES[m.sp].formas.length - 1;   // 2 para quase todas; 0 para os lendários, que não evoluem

export function atributos(m) {
  const F = forma(m), [hp, atk, def, spd] = F.base, k = (1 + 0.08 * (m.lv - 1)) * FASES[F.fase];
  const v = m.chefe ? m.chefe.vida : 1, f = m.chefe ? m.chefe.forca : 1, d = (m.chefe && m.chefe.casca) || 1;   // chefes selvagens são reforçados
  const u = m.uni, z = m.af ? AFINIDADE.bonus : 1, q = i => (u ? 1 + (u[i] || 0) / 100 : 1) * z;   // a variação de cada criatura (engine/unico.js), em % por atributo; af: a luz dela é a da Afinidade do dono
  return { hp: Math.round((hp * k + m.lv * 2) * v * q(0)), atk: Math.round(atk * k * f * q(1) * 10) / 10, def: Math.round(def * k * f * d * q(2) * 10) / 10, spd: Math.round(spd * k * q(3) * 10) / 10 };
}
// os golpes que ela já tem na forma em que está: 2 na primeira, 3 na segunda e 4 na última (os lendários nascem com os 4). Os Prismas ensinam um a mais.
export const golpesDaForma = (sp, est) => ESPECIES[sp].formas.slice(0, est + 1).flatMap(f => f.aprende);

let seq = 0;
export function criar(sp, lv, o = {}) {
  const est = Math.min(o.est || 0, ESPECIES[sp].formas.length - 1), aprendidas = golpesDaForma(sp, est);
  const m = { id: o.id || `c${Date.now().toString(36)}${(seq++).toString(36)}`, sp, est, lv, xp: 0, shiny: !!o.shiny, nvCaptura: lv, aprendidas, hab: aprendidas.slice(-4), hp: 0 };
  m.hp = atributos(m).hp;
  return m;
}
export const nivelDeEvoluir = m => (m.est < ultimaForma(m) ? EVOLUCAO.niveis[m.est] : Infinity);
export const podeEvoluir = m => m.lv >= nivelDeEvoluir(m);
export function aprender(m) { const novas = golpesDaForma(m.sp, m.est).filter(h => !m.aprendidas.includes(h)); m.aprendidas.push(...novas); for (const h of novas) if (m.hab.length < 4) m.hab.push(h); return novas; }
// Evolui uma fase: mantém prismático, identidade e o que já sabia.
export function evoluir(m) {
  if (m.est >= ultimaForma(m)) return null;
  const a0 = atributos(m), de = forma(m).nome; m.est++; const novas = aprender(m);
  if (m.hp > 0) m.hp += atributos(m).hp - a0.hp;
  return { t: 'evoluiu', id: m.id, sp: m.sp, est: m.est, de, para: forma(m).nome, novas, antes: a0, depois: atributos(m) };   // antes/depois: os atributos, para a tela comparar
}
// Dá experiência e devolve os eventos (subiu, aprendeu, evoluiu). teto: o nível que as Fagulhas do dono liberam; nele a barra enche e espera.
export function ganharXp(m, qtd, teto = NIVEL_MAX) {
  const ev = [], fim = Math.min(NIVEL_MAX, teto); m.xp += qtd;
  if (podeEvoluir(m)) ev.push(evoluir(m));
  for (;;) {
    const need = XP.paraSubir(m.lv); if (m.lv >= fim) { m.xp = m.lv >= NIVEL_MAX ? 0 : Math.min(m.xp, need - 1); break; }
    if (m.xp < need) break;
    m.xp -= need; const antes = atributos(m).hp; m.lv++; const novas = aprender(m);
    if (m.hp > 0) m.hp += atributos(m).hp - antes;
    ev.push({ t: 'subiu', id: m.id, lv: m.lv }); for (const h of novas) ev.push({ t: 'aprendeu', id: m.id, hab: h });
    if (podeEvoluir(m)) ev.push(evoluir(m));
  }
  return ev;
}
