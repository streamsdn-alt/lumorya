// Recompensas de batalha: XP (inteira para quem lutou, uma parte para o resto acordado), ouro e quedas.
// Cada batalha tem um id; pagar duas vezes o mesmo id não faz nada (reconexão e reprocessamento não duplicam).
import { XP, DROPS, CAIXOTAS_POR_VITORIA } from '../content/regras.js';
import { BOSS } from '../content/segredos.js';
import { ganharXp } from './criatura.js';
import { bonusDeXp } from './vinculo.js';

export function sortearRecompensa(rng, nivel, chefe = false) {
  const itens = {}; for (const d of DROPS) if (rng() < d.chance) itens[d.item] = (itens[d.item] || 0) + 1;
  return { caixotas: CAIXOTAS_POR_VITORIA(nivel, chefe), itens, xp: XP.ganho(nivel, chefe) };
}
export function distribuirXp(time, participou, xp, teto) {
  const ev = [];
  for (const m of time) {
    if (m.hp <= 0) continue;
    const q = Math.round(xp * (participou.has(m.id) ? XP.participou : XP.reserva) * (1 + bonusDeXp(m)));   // vínculo de Companheiro em diante rende um pouco mais
    ev.push({ t: 'xp', id: m.id, q }, ...ganharXp(m, q, teto));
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
// Prêmio de chefe. b: { lv, shiny }; o: { completo, garantida }. Do 4º chefe do dia em diante sai só o ouro.
export function sortearPremioBoss(rng, b, o) {
  const D = BOSS.drops, entre = ([x, y]) => x + Math.floor(rng() * (y - x + 1)), r = { caixotas: Math.round(CAIXOTAS_POR_VITORIA(b.lv, true) * BOSS.moedas) * (b.shiny ? 2 : 1), itens: {}, ovo: false, soberana: false, completo: !!o.completo };
  if (!o.completo) return r;
  r.itens.caixa_arcana = entre(D.arcana); r.itens.fragmento = entre(D.fragmentos);
  const sorte = rng() < D.soberana; if (sorte || o.garantida) { r.itens.caixa_soberana = 1; r.soberana = true; }
  r.ovo = rng() < D.ovo; return r;
}
