// Quem aparece em cada região. A raridade manda na frequência (content/regras.js, APARICOES); dentro dela, o peso de cada espécie.
import { ESPECIES } from './especies.js';
import { EVOLUCAO } from './regras.js';
export const ENCONTROS = { campo: [['zefiko', 5], ['mofru', 5], ['trizo', 5], ['lelumo', 2], ['ogalu', 4], ['vizu', 4], ['orek', 4], ['hesvi', 3], ['dalquo', 3], ['auken', 1]],
  bosque: [['lhumbe', 5], ['glyvu', 5], ['nubru', 2], ['yulmi', 4], ['dhoskel', 4], ['trundi', 3], ['ulvane', 3], ['bhorum', 1]] };
export const porRaridade = (regiao, rar) => (ENCONTROS[regiao] || []).filter(([sp]) => ESPECIES[sp].raridade === rar);
export const ESTAGIO_SELVAGEM = lv => (lv >= EVOLUCAO.niveis[1] ? 2 : lv >= EVOLUCAO.niveis[0] ? 1 : 0);
// Jeito de cada espécie no mapa: foge do lumeiro, persegue, dorme ou só passeia.
export const JEITOS = { foge: ['trizo', 'hesvi', 'dalquo', 'glyvu', 'ulvane'], persegue: ['zefiko', 'auken', 'bhorum'], dorme: ['lelumo', 'mofru', 'nubru', 'dhoskel'] };
export const JEITO_DE = Object.fromEntries(Object.entries(JEITOS).flatMap(([j, l]) => l.map(sp => [sp, j])));
