// Cada criatura é única (1.18): cinco atributos que variam até 8% para mais ou para menos, sexo, tom de cor, tamanho e marca de nascença.
// Tudo sai do id (que nasce no servidor), então é sempre o mesmo para o mesmo criatura e não gasta sorteio. Só `uni` e `sexo` ficam na gravação.
// Quem já era do jogador antes da 1.18 só varia para cima: ninguém ficou mais fraco.
import { ESPECIES } from '../content/especies.js';
import { UNICO, SEM_SEXO } from '../content/unico.js';
import { atributos } from './criatura.js';

export function sorte(id, sal) {   // número de 0 a 1, sempre igual para o mesmo id e o mesmo sal
  let h = 2166136261; const s = sal + ':' + id; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
export const variacaoDe = (id, minimo = -UNICO.max) => ['hp', 'atk', 'def', 'spd', 'mag'].map(k => minimo + Math.floor(sorte(id, 'u' + k) * (UNICO.max - minimo + 1)));
export const sexoDe = (sp, id) => !ESPECIES[sp] || SEM_SEXO.has(sp) || ESPECIES[sp].raridade === 'lendario' ? 'n' : sorte(id, 'sexo') < 0.5 ? 'm' : 'f';
export const tomDe = m => m && m.id ? Math.floor(sorte(m.id, 'tom') * 5) - 2 : 0;                  // -2 a 2: do mais frio ao mais quente
export const tamanhoDe = m => m && m.id ? 1 + (sorte(m.id, 'tam') * 2 - 1) * UNICO.tamanho : 1;   // só no desenho da batalha
export const marcaDe = m => m && m.id && sorte(m.id, 'marca') < UNICO.marca ? 1 + Math.floor(sorte(m.id, 'qual') * 3) : 0;   // 0 = sem marca; 1 estrela, 2 coração, 3 lua

// Dá a identidade a quem ainda não tem. Quem estava com a vida cheia continua com a vida cheia.
export function darIdentidade(m, minimo) {
  if (Array.isArray(m.uni) && m.uni.length === 5 && m.uni.every(Number.isFinite)) { if (!m.sexo) m.sexo = sexoDe(m.sp, m.id); return m; }
  const cheia = m.hp >= atributos(m).hp; m.uni = variacaoDe(m.id, minimo); m.sexo = sexoDe(m.sp, m.id);
  m.hp = cheia ? atributos(m).hp : Math.min(m.hp, atributos(m).hp); return m;
}
