// as sombras da Vigília e as que guardam o Farol vazio: espécies comuns, na fase do nível
import { ESPECIES } from '../content/especies.js';
const COMUNS = Object.keys(ESPECIES).filter(s => ['comum', 'incomum'].includes(ESPECIES[s].raridade) && !ESPECIES[s].foraDaColecao && ESPECIES[s].formas.length > 2);
export const sortearSombra = rng => COMUNS[Math.floor(rng() * COMUNS.length)];
