// 0.8.5: as "falsas passagens". Onde a parede de pedra dobra, sobrava um quadradinho que bloqueia o passo sem nada desenhado, e parecia caminho.
// Aqui ele ganha uma pedra da região. É só desenho: o que bloqueia e o que abre continua vindo do mapa (engine/mundo.js).
// A lista sai de `node tools/vaos.mjs grava`, que mede a cobertura na arte de verdade.
import { CHAO, OBJ, regiaoEm } from '../../engine/mundo.js';
import { VAOS } from './vaos-dados.js';
const PEDRA = { bosque: 'b_musgo', campo: 'b_musgo', lago: 'b_musgo', vila: 'b_musgo', cais: 'b_musgo', vulcao: 'b_basalto', canion: 'b_arenito', pico: 'b_gelo', ruinas: 'b_ruina', ruinas2: 'b_ruina', vitral: 'b_ruina', fenda: 'rocha_sombria', altar: 'coluna_branca' };
export const pedraDe = (regiao, areia) => (areia ? 'b_recife' : PEDRA[regiao] || 'b_musgo');
// a calçada do Vitral foi pintada por cima de pontas do rio de luz, que continuam bloqueando: ali o rio volta a aparecer
function devolverRio(m) {
  const luz = CHAO.indexOf('luz'), fora = new Set(); for (const e of m.estruturas) for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) fora.add(y * m.w + x);
  for (const p of m.pontos) fora.add(Math.floor(p.y) * m.w + Math.floor(p.x)); for (const q of [...m.porteiras, ...m.tocas]) for (const [x, y] of q.tiles) fora.add(y * m.w + x);
  for (let i = 0; i < m.chao.length; i++) if (m.solido[i] && !m.obj[i] && !fora.has(i) && /^(calcada|rua|laje)_vitral$/.test(CHAO[m.chao[i]])) m.chao[i] = luz;
}
export function fecharVaos(m) {
  devolverRio(m); m.tapa = new Map(); for (const [x, y] of VAOS[m.id] || []) { const i = y * m.w + x; if (m.solido[i]) m.tapa.set(i, pedraDe((regiaoEm(m, x, y) || {}).id, CHAO[m.chao[i]] === 'areia')); }
  // na frente do que se abre ou se procura, a parede é de pedra baixa: uma copa ali escondia a pedra rachada
  const pe = [...m.tocas.flatMap(t => t.tiles), ...[...m.pontos, ...m.achados, ...m.ninhos].map(p => [Math.floor(p.x), Math.floor(p.y)])];
  for (const [x, y] of pe) for (let b = 1; b <= 3; b++) for (let a = -1; a <= 1; a++) { const i = (y + b) * m.w + x + a; if (m.solido[i] && OBJ[m.obj[i]] === 'barreira') m.tapa.set(i, pedraDe((regiaoEm(m, x + a, y + b) || {}).id, CHAO[m.chao[i]] === 'areia')); }
  return m.tapa.size;
}
