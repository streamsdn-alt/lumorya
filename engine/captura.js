// Captura: quanto menos vida, mais fácil. Conta raridade, nível, diferença de nível, condições e a pilha usada.
import { CAIXAS, CAPTURA as K, STATUS, SHINY_CHANCE, LENDARIO } from '../content/regras.js';
import { ESPECIES } from '../content/especies.js';
import { atributos } from './criatura.js';

export function chanceCaptura(alvo, meuNivel, caixa) {
  const st = alvo.b && alvo.b.status ? STATUS[alvo.b.status.id] : null;
  let c = K.base[ESPECIES[alvo.sp].raridade] + (1 - alvo.hp / atributos(alvo).hp) * K.porVidaPerdida;
  if (st) c += st.trava ? K.porStatus.trava : K.porStatus.dano;
  c += (meuNivel - alvo.lv) * K.porNivelDeDiferenca - alvo.lv * K.nivelAlvo;
  const lenda = ESPECIES[alvo.sp].raridade === 'lendario' ? LENDARIO.captura : 1;   // o lendário é o mais difícil de pôr na pilha
  return Math.max(K.min, Math.min(K.max, c * CAIXAS[caixa].mult * lenda));
}
// tremidas: quantas vezes a pilha balança antes do resultado (3 quando pega; 0 a 2 quando escapa)
export function tentarCaptura(alvo, meuNivel, caixa, rng) {
  const chance = chanceCaptura(alvo, meuNivel, caixa), ok = rng() < chance;
  return { ok, chance, tremidas: ok ? 3 : Math.floor(rng() * 3) };
}
export const sorteiaShiny = rng => rng() < SHINY_CHANCE;
