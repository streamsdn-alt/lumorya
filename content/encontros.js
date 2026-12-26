// Quem aparece em cada região. A raridade manda na frequência (content/regras.js, APARICOES); dentro dela, o peso de cada espécie.
import { ESPECIES } from './especies.js';
import { EVOLUCAO } from './regras.js';
const TODOS = { campo: [['zefiko', 5], ['mofru', 5], ['trizo', 5], ['lelumo', 2], ['ogalu', 4], ['vizu', 4], ['orek', 4], ['hesvi', 3], ['dalquo', 3], ['auken', 1]],
  bosque: [['lhumbe', 5], ['glyvu', 5], ['nubru', 2], ['yulmi', 4], ['dhoskel', 4], ['trundi', 3], ['ulvane', 3], ['bhorum', 1], ['fopi', 5], ['karkub', 4]],
  lago: [['gludo', 5], ['xufi', 5], ['lhozi', 5], ['plibo', 2], ['barug', 4], ['ghunko', 4], ['bipru', 4], ['uivro', 3], ['caziro', 3], ['vorgu', 1]],
  vulcao: [['fizco', 5], ['yurzo', 5], ['vimbo', 5], ['quibo', 2], ['ozen', 4], ['druvo', 4], ['gombu', 4], ['kezun', 3], ['suvra', 3], ['obrox', 1]] };
export const ENCONTROS = Object.fromEntries(Object.entries(TODOS).map(([r, l]) => [r, l.filter(([sp]) => ESPECIES[sp])]));   // só quem já tem arte (tools/dados.mjs)
export const porRaridade = (regiao, rar) => (ENCONTROS[regiao] || []).filter(([sp]) => ESPECIES[sp].raridade === rar);
export const ESTAGIO_SELVAGEM = lv => (lv >= EVOLUCAO.niveis[1] ? 2 : lv >= EVOLUCAO.niveis[0] ? 1 : 0);
// Jeito de cada espécie no mapa: foge do lumeiro, persegue, dorme ou só passeia.
export const JEITOS = { foge: ['trizo', 'hesvi', 'dalquo', 'glyvu', 'ulvane', 'fopi', 'plibo', 'uivro', 'caziro', 'fizco', 'suvra'], persegue: ['zefiko', 'auken', 'bhorum', 'ghunko', 'vorgu', 'yurzo', 'kezun', 'obrox'], dorme: ['lelumo', 'mofru', 'nubru', 'dhoskel', 'karkub', 'lhozi', 'xufi', 'druvo', 'gombu'] };
export const JEITO_DE = Object.fromEntries(Object.entries(JEITOS).flatMap(([j, l]) => l.map(sp => [sp, j])));
