// Captura: a Lumbra puxa a criatura de volta para a luz. A tabela é a do documento (content/regras.js, CAPTURA).
import { CAPTURA as K, SHINY_CHANCE } from '../content/regras.js';
import { ESPECIES } from '../content/especies.js';
import { atributos } from './criatura.js';
const COLUNA = { comum: 0, arcana: 1, soberana: 2 };
// a Lumbra só segura criatura até tantos níveis acima do Lumeiro
export const seguraNivel = (alvo, lumeiro) => alvo.lv <= lumeiro + K.acimaDoLumeiro;
// o bônus de vida baixa que vale agora, ou nada
export const bonusDaVida = alvo => K.vidaBaixa.find((b, i) => alvo.hp <= atributos(alvo).hp * b.ate || (i === 0 && alvo.hp <= 1)) || null;
// chance de 0 a 1. lumbra = nível da lanterna
export function chanceCaptura(alvo, pilha, lumbra = 0) {
  const r = ESPECIES[alvo.sp].raridade, base = K.base[r][COLUNA[pilha]] + K.porLumbra[r] * lumbra, vida = alvo.hp / atributos(alvo).hp;
  const pela = vida <= K.vidaBoa ? 1 : 1 - (1 - K.cheia) * (vida - K.vidaBoa) / (1 - K.vidaBoa);   // em linha reta, até um quarto com a vida cheia
  return Math.min(1, base / 100 * pela * (bonusDaVida(alvo)?.vezes || 1) * (alvo.b && alvo.b.status ? K.condicao : 1));
}
// tremidas: quantos puxões o feixe dá antes do resultado (3 quando ela vem; 0 a 2 quando se solta)
export function tentarCaptura(alvo, pilha, lumbra, rng) {
  const chance = chanceCaptura(alvo, pilha, lumbra), ok = rng() < chance;
  return { ok, chance, tremidas: ok ? 3 : Math.floor(rng() * 3) };
}
export const sorteiaShiny = rng => rng() < SHINY_CHANCE;
