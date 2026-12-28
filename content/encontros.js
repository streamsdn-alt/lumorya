// Quem aparece em cada região. A raridade manda na frequência (content/regras.js, APARICOES); dentro dela, o peso de cada espécie.
import { ESPECIES } from './especies.js';
import { EVOLUCAO } from './regras.js';
const TODOS = { campo: [['zefiko', 4], ['mofru', 5], ['trizo', 5], ['lelumo', 2], ['ogalu', 4], ['vizu', 4], ['orek', 4], ['hesvi', 3], ['dalquo', 3], ['auken', 1]],
  bosque: [['lhumbe', 5], ['glyvu', 5], ['nubru', 2], ['yulmi', 4], ['dhoskel', 4], ['trundi', 3], ['ulvane', 3], ['bhorum', 1], ['fopi', 5], ['karkub', 4]],
  lago: [['gludo', 5], ['xufi', 5], ['lhozi', 5], ['plibo', 2], ['barug', 4], ['ghunko', 4], ['bipru', 4], ['uivro', 3], ['caziro', 3], ['vorgu', 1]],
  vulcao: [['fizco', 5], ['yurzo', 5], ['vimbo', 5], ['quibo', 2], ['ozen', 4], ['druvo', 4], ['gombu', 4], ['kezun', 3], ['suvra', 3], ['obrox', 1]],
  canion: [['duxi', 5], ['tobrun', 5], ['nhoko', 5], ['mulbi', 2], ['hargo', 4], ['ivivi', 4], ['pazelo', 4], ['uzhelo', 3], ['wezi', 3], ['ubrak', 1]],
  pico: [['nipro', 5], ['qizu', 5], ['huomi', 5], ['fliku', 2], ['pufru', 4], ['umolo', 4], ['zuivo', 4], ['eilhume', 3], ['zondru', 3], ['gromval', 1]],
  ruinas: [['razhi', 5], ['pimfu', 5], ['dobrak', 5], ['ezuvi', 2], ['unkelo', 4], ['okhu', 4], ['trive', 4], ['zhuma', 3], ['loyru', 3], ['zeptu', 1]],
  ruinas2: [['razhi', 5], ['pimfu', 4], ['dobrak', 5], ['ezuvi', 2], ['unkelo', 5], ['okhu', 5], ['trive', 4], ['zhuma', 4], ['loyru', 4], ['zeptu', 1]],
  fenda: [['yurzo', 4], ['tobrun', 4], ['trizo', 4], ['fopi', 4], ['nipro', 4], ['gludo', 4], ['razhi', 4], ['druvo', 3], ['hargo', 3], ['orek', 3], ['trundi', 3], ['umolo', 3], ['ghunko', 3], ['okhu', 3], ['kezun', 2], ['wezi', 2], ['hesvi', 2], ['ulvane', 2], ['zondru', 2], ['caziro', 2], ['zhuma', 2], ['obrox', 1], ['ubrak', 1], ['auken', 1], ['bhorum', 1], ['gromval', 1], ['vorgu', 1], ['zeptu', 1]] };
export const ENCONTROS = Object.fromEntries(Object.entries(TODOS).map(([r, l]) => [r, l.filter(([sp]) => ESPECIES[sp])]));   // só quem já tem arte (tools/dados.mjs)
// 0.14.0: quem anda de dia (6h às 18h) e quem anda de noite (18h às 6h). Quem não está em nenhuma das duas listas (os Fulgores, bem raros) anda a qualquer hora.
// A chance de cada raridade é a mesma nos dois períodos: toda região tem comum, incomum e raro de dia e de noite (conferido em tests/dia-e-noite.test.js).
export const HORARIO = {
  dia: ['zefiko', 'mofru', 'vizu', 'orek', 'hesvi', 'nubru', 'fopi', 'yulmi', 'dhoskel', 'ulvane', 'xufi', 'plibo', 'barug', 'caziro', 'fizco', 'quibo', 'ozen', 'druvo', 'kezun', 'duxi', 'tobrun', 'hargo', 'pazelo', 'uzhelo', 'nipro', 'fliku', 'pufru', 'umolo', 'zondru', 'pimfu', 'dobrak', 'unkelo', 'loyru'],
  noite: ['trizo', 'lelumo', 'ogalu', 'dalquo', 'lhumbe', 'glyvu', 'karkub', 'trundi', 'gludo', 'lhozi', 'ghunko', 'bipru', 'uivro', 'yurzo', 'vimbo', 'gombu', 'suvra', 'nhoko', 'mulbi', 'ivivi', 'wezi', 'qizu', 'huomi', 'zuivo', 'eilhume', 'razhi', 'ezuvi', 'okhu', 'trive', 'zhuma'],
};
const HORA_DE = Object.fromEntries([...HORARIO.dia.map(sp => [sp, 0]), ...HORARIO.noite.map(sp => [sp, 1])]);
export const horarioDe = sp => HORA_DE[sp] ?? null;   // 0 = dia, 1 = noite, null = qualquer hora
export const andaAgora = (sp, periodo) => horarioDe(sp) == null || horarioDe(sp) === periodo;
export const porRaridade = (regiao, rar, periodo) => (ENCONTROS[regiao] || []).filter(([sp]) => ESPECIES[sp].raridade === rar && (periodo == null || andaAgora(sp, periodo)));
export const ESTAGIO_SELVAGEM = lv => (lv >= EVOLUCAO.niveis[1] ? 2 : lv >= EVOLUCAO.niveis[0] ? 1 : 0);
// Jeito de cada espécie no mapa: foge do lumeiro, persegue, dorme ou só passeia.
export const JEITOS = { foge: ['trizo', 'hesvi', 'dalquo', 'glyvu', 'ulvane', 'fopi', 'plibo', 'uivro', 'caziro', 'fizco', 'suvra', 'nhoko', 'wezi', 'huomi', 'zuivo', 'eilhume', 'pimfu', 'loyru'], persegue: ['zefiko', 'auken', 'bhorum', 'ghunko', 'vorgu', 'yurzo', 'kezun', 'obrox', 'hargo', 'uzhelo', 'nipro', 'pufru', 'trive', 'zhuma', 'zeptu'], dorme: ['lelumo', 'mofru', 'nubru', 'dhoskel', 'karkub', 'lhozi', 'xufi', 'druvo', 'gombu', 'duxi', 'tobrun', 'ubrak', 'umolo', 'gromval', 'dobrak'] };
export const JEITO_DE = Object.fromEntries(Object.entries(JEITOS).flatMap(([j, l]) => l.map(sp => [sp, j])));
