// Comércio: loja do Nico (itens) e mercado da Berga (criaturas). Regras puras; valem igual no navegador e no servidor.
import { ITENS } from '../content/itens.js';
import { ESPECIES } from '../content/especies.js';
import { MERCADO, MOEDA } from '../content/regras.js';
import { criar, atributos } from './criatura.js';
import { criarRng } from './rng.js';

const inteiro = q => Number.isInteger(q) && q > 0 && q <= 99;
export const itensDaLoja = () => Object.keys(ITENS).filter(k => ITENS[k].preco);
export function comprarItem(jog, id, q = 1) {
  const it = ITENS[id]; if (!it || !it.preco) return { ok: false, motivo: 'O Nico não vende isso.' };
  if (!inteiro(q)) return { ok: false, motivo: 'Quantidade inválida.' };
  const total = it.preco * q; if (jog.caixotas < total) return { ok: false, motivo: `Faltam ${MOEDA.texto(total - jog.caixotas)}.` };
  if ((jog.itens[id] || 0) + q > 99) return { ok: false, motivo: 'Cabem no máximo 99 de cada item.' };
  jog.caixotas -= total; jog.itens[id] = (jog.itens[id] || 0) + q; return { ok: true, total };
}
export function venderItem(jog, id, q = 1) {
  const it = ITENS[id]; if (!it || !it.valor) return { ok: false, motivo: 'O Nico não compra isso.' };
  if (!inteiro(q) || (jog.itens[id] || 0) < q) return { ok: false, motivo: 'Você não tem tudo isso.' };
  jog.itens[id] -= q; if (!jog.itens[id]) delete jog.itens[id];
  const total = it.valor * q; jog.caixotas += total; if (jog.cont) jog.cont.vendas = (jog.cont.vendas || 0) + 1; return { ok: true, total };
}
// preço de tabela de uma criatura (o que a Berga cobra); null = não tem preço (lendária)
export function precoCriatura(m) {
  const base = MERCADO.compra[ESPECIES[m.sp].raridade]; if (base == null) return null;
  return Math.round(base * (1 + m.lv * MERCADO.porNivel) * MERCADO.estagio[m.est] * (m.shiny ? MERCADO.shiny : 1));
}
// quanto a Berga paga: 25% da avaliação; lendária não se compra, mas ela paga a partir de 2.000
export function valorDeVenda(m) {
  const p = precoCriatura(m); if (p != null) return Math.round(p * MERCADO.venda);
  return Math.round(MERCADO.vendaLendario * (1 + m.lv * MERCADO.porNivel) * MERCADO.estagio[m.est] * (m.shiny ? MERCADO.shiny : 1));
}
const anotar = (jog, t, o) => { if (!jog.historico) return; jog.historico.unshift({ t, ...o }); if (jog.historico.length > MERCADO.historico) jog.historico.length = MERCADO.historico; };
export function venderCriatura(jog, id) {
  const noTime = jog.time.findIndex(m => m.id === id), noArm = jog.armazem.findIndex(m => m.id === id);
  const m = noTime >= 0 ? jog.time[noTime] : jog.armazem[noArm]; if (!m) return { ok: false, motivo: 'Criatura não encontrada.' };
  const v = valorDeVenda(m);
  if (m.fav) return { ok: false, motivo: 'Este é um favorito. Tire a estrela dele antes.' };
  if (noTime >= 0 && !jog.time.some(x => x !== m && x.hp > 0)) return { ok: false, motivo: 'Precisa sobrar no time pelo menos uma criatura acordada.' };
  if (noTime >= 0) jog.time.splice(noTime, 1); else jog.armazem.splice(noArm, 1);
  jog.caixotas += v; if (jog.cont) jog.cont.vendas = (jog.cont.vendas || 0) + 1; anotar(jog, 'vendeu', { sp: m.sp, est: m.est, nome: ESPECIES[m.sp].formas[m.est].nome, lv: m.lv, shiny: m.shiny, v });
  return { ok: true, total: v };
}
// Ofertas do dia: iguais para todo mundo no mesmo dia; o nível acompanha o melhor criatura de quem olha.
export function ofertasDoDia(dia, nivelRef = 5) {
  const rng = criarRng(dia * 7919 + 13), ids = Object.keys(ESPECIES).filter(k => MERCADO.compra[ESPECIES[k].raridade] != null && !ESPECIES[k].inicial && !ESPECIES[k].semMercado && !ESPECIES[k].ilha), out = [];   // só espécies da Ilha do Farol: as do Vitral se conquistam lá
  while (out.length < MERCADO.ofertas) {
    const sp = ids[Math.floor(rng() * ids.length)]; if (out.some(o => o.sp === sp)) continue;
    const lv = Math.max(1, Math.min(MERCADO.nivelMax, nivelRef - 2 + Math.floor(rng() * 4)));
    out.push({ n: out.length, sp, lv, est: 0, shiny: false });
  }
  return out.map(o => ({ ...o, preco: precoCriatura(o) }));
}
export function comprarCriatura(jog, dia, n, nivelRef) {
  const o = ofertasDoDia(dia, nivelRef)[n]; if (!o) return { ok: false, motivo: 'Oferta inexistente.' };
  jog.mercado = jog.mercado && jog.mercado.dia === dia ? jog.mercado : { dia, comprados: [], ref: nivelRef };
  if (jog.mercado.comprados.includes(n)) return { ok: false, motivo: 'Essa já foi vendida para você hoje.' };
  if (jog.caixotas < o.preco) return { ok: false, motivo: `Faltam ${MOEDA.texto(o.preco - jog.caixotas)}.` };
  const m = criar(o.sp, o.lv, { est: o.est }); m.hp = atributos(m).hp;
  jog.caixotas -= o.preco; jog.mercado.comprados.push(n);
  (jog.time.length < 6 ? jog.time : jog.armazem).push(m);
  (jog.bestiario[m.sp] ||= {})[`${m.est}`] = 1; anotar(jog, 'comprou', { sp: m.sp, est: m.est, nome: ESPECIES[m.sp].formas[m.est].nome, lv: m.lv, shiny: false, v: o.preco });
  return { ok: true, total: o.preco, m, noTime: jog.time.includes(m) };
}
