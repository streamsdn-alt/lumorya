// Recompensas de batalha: XP (100% para quem lutou, 40% para o resto consciente), ouro e drops.
// Cada batalha tem um id; pagar duas vezes o mesmo id não faz nada (reconexão e reprocessamento não duplicam).
import { XP, DROPS, CAIXOTAS_POR_VITORIA, FAMILIAS, familiaDe } from '../content/regras.js';
import { ganharXp } from './criatura.js';
import { bonusDeXp } from './vinculo.js';

const PERG = { pergaminho_comum: ['pergaminho_ofensivo', 'pergaminho_defensivo', 'pergaminho_vital'], pergaminho_raro: ['pergaminho_elemental'], pergaminho_supremo: ['pergaminho_supremo'] };
export function sortearRecompensa(rng, nivel, chefe = false) {
  const itens = {};
  for (const d of DROPS) {
    if (rng() >= d.chance * (chefe ? 2 : 1)) continue;
    const el = Object.keys(FAMILIAS), id = d.item === 'pedra' ? 'pedra_' + el[Math.floor(rng() * el.length)] : PERG[d.item] ? PERG[d.item][Math.floor(rng() * PERG[d.item].length)] : d.item;
    itens[id] = (itens[id] || 0) + 1;
  }
  return { caixotas: CAIXOTAS_POR_VITORIA(nivel, chefe), itens, xp: XP.ganho(nivel, chefe) };
}
export function distribuirXp(time, participou, xp) {
  const ev = [];
  for (const m of time) {
    if (m.hp <= 0) continue;
    const q = Math.round(xp * (participou.has(m.id) ? XP.participou : XP.reserva) * (1 + bonusDeXp(m)));   // 1.13: vínculo de Companheiro em diante rende um pouco mais
    ev.push({ t: 'xp', id: m.id, q }, ...ganharXp(m, q));
  }
  return ev;
}
// jogador: { caixotas, itens: {id: qtd}, pagas: [ids] }
export function pagar(jogador, batalhaId, r) {
  if (jogador.pagas.includes(batalhaId)) return false;
  jogador.pagas.push(batalhaId); if (jogador.pagas.length > 200) jogador.pagas.shift();
  jogador.caixotas += r.caixotas;
  for (const k in r.itens) jogador.itens[k] = (jogador.itens[k] || 0) + r.itens[k];
  return true;
}

// Prêmio de boss. b: { lv, el, prismático }; o: { completo, garantida }. Sem prêmio completo (do 4º boss do dia em diante) saem só as ouro.
import { BOSS } from '../content/segredos.js';
export function sortearPremioBoss(rng, b, o) {
  const D = BOSS.drops, r = { caixotas: Math.round(CAIXOTAS_POR_VITORIA(b.lv, true) * BOSS.moedas) * (b.shiny ? 2 : 1), itens: {}, ovo: false, soberana: false, completo: !!o.completo };
  if (!o.completo) return r;
  r.itens.caixa_arcana = D.arcana[0] + Math.floor(rng() * (D.arcana[1] - D.arcana[0] + 1));
  if (rng() < D.pedra) r.itens['pedra_' + (familiaDe(b.el) || b.el)] = 1;
  if (rng() < D.raro) r.itens.pergaminho_elemental = 1;
  const sorte = rng() < D.soberana; if (sorte || o.garantida) { r.itens.caixa_soberana = 1; r.soberana = true; }
  if (rng() < D.supremo) r.itens.pergaminho_supremo = 1;
  r.ovo = rng() < D.ovo;
  return r;
}
