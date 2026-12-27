// O monstrinho desmaiado (0.8.7): no lugar dos ninhos. Em poucos dias aparece um, num recanto da ilha, o mesmo para todos; cada pessoa pode socorrer o seu.
import { DESMAIADO } from '../content/lugares.js';
import { ENCONTROS } from '../content/encontros.js';
import { ehLendario } from '../content/especies.js';
import { criarRng } from './rng.js';
import { semente } from './vivo.js';
export function desmaiadoDoDia(m, dia) {
  if (!m || m.sala || !(m.ninhos || []).length) return null; const rng = criarRng(semente(dia, m.id, 57)); if (rng() >= DESMAIADO.chance) return null;
  const p = m.ninhos[Math.floor(rng() * m.ninhos.length)], L = (ENCONTROS[p.regiao] || ENCONTROS.campo).filter(([sp]) => !ehLendario(sp)), sp = L[Math.floor(rng() * L.length)][0];
  return { id: 'desmaiado_' + m.id, tipo: 'desmaiado', regiao: p.regiao, x: p.x, y: p.y, sp };
}
export const socorrido = (j, d, dia) => (j.achados || {})[d.id] === dia;
