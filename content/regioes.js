import { PORTO } from './porto.js';
import { ESTRUTURAS, NPCS, INICIO } from './vila.js';
import { MUNDO2, REGIOES2, ESTRUTURAS2, NPCS2, INICIO2, PORTO2, ESTACAO } from './ilha2.js';
// Regiões do mundo (2.0: ilhas de 256×240 tiles, norte em cima). O terreno, as trilhas e as barreiras vêm das plantas aprovadas (content/mapas/). centro em tiles: a clareira do portal.
// chao: tile base · mata: densidade de árvores/pedras (0 a 1) · obst: objeto que bloqueia · enfeite: detalhe de chão
export const MUNDO = { w: 256, h: 240, tile: 16, semente: 20261224 };
const REGIOES1 = [
  { id: 'vila', nome: 'Cidade do Farol', niveis: null, centro: [128, 130], chao: 'grama', mata: 0, obst: 'arvore', enfeite: 'flor' },
  { id: 'campo', nome: 'Campos Dourados', niveis: [1, 5], inicial: true, centro: [118, 176], chao: 'grama', mata: 0.05, obst: 'arvore', enfeite: 'flor' },
  { id: 'bosque', nome: 'Floresta Verdante', niveis: [4, 9], centro: [47, 176], chao: 'grama_escura', mata: 0.24, obst: 'arvore_escura', enfeite: 'cogumelo' },
  { id: 'lago', nome: 'Lago Anil', niveis: [7, 13], centro: [200, 178], chao: 'grama', mata: 0.07, obst: 'arvore', enfeite: 'junco' },
  { id: 'pedreira', nome: 'Serra do Clarão', niveis: [10, 17], centro: [134, 91], chao: 'rocha', mata: 0.12, obst: 'pedra', enfeite: 'cascalho' },
  { id: 'vulcao', nome: 'Vulcão Rubro', niveis: [15, 21], centro: [50, 97], chao: 'cinza', mata: 0.1, obst: 'pedra_quente', enfeite: 'brasa' },
  { id: 'pico', nome: 'Pico Boreal', niveis: [19, 24], centro: [208, 90], chao: 'neve', mata: 0.13, obst: 'pinheiro', enfeite: 'gelo' },
  { id: 'ruinas', nome: 'Ruínas Violeta', niveis: [23, 29], centro: [121, 57], chao: 'breu', mata: 0.12, obst: 'coluna', enfeite: 'cristal' },
  { id: 'arena', nome: 'Arena do Heitor', niveis: [30, 30], centro: [128, 27], chao: 'nuvem', mata: 0, obst: 'coluna', enfeite: null },
];
for (const r of REGIOES1) r.mapa = 'ilha1';
// Todas as regiões do jogo, numa lista só: as nove da Ilha do Farol primeiro (os índices de sempre), depois as da Ilha do Vitral.
// O mapa gerado guarda, em cada tile, o índice da região NESTA lista. Cada região diz a que mapa pertence (campo mapa).
export const REGIOES = [...REGIOES1, ...REGIOES2];
export const REGIAO = Object.fromEntries(REGIOES.map(r => [r.id, r]));
// Os mapas (1.16: duas ilhas). base = índice da primeira região do mapa em REGIOES; cidade = a região segura (casas, moradores);
// inicio = onde o lumeiro aparece. Uma ilha nova entra aqui.
export const MAPA_INICIAL = 'ilha1';
export const MAPAS = {
  ilha1: { id: 'ilha1', nome: 'Ilha do Farol', mundo: MUNDO, regioes: REGIOES1, base: 0, cidade: 'vila', naCidade: 'na Cidade do Farol', daCidade: 'da Cidade do Farol', porto: PORTO, estruturas: ESTRUTURAS, npcs: NPCS, inicio: INICIO, usos: [] },
  ilha2: { id: 'ilha2', nome: 'Ilha do Vitral', mundo: MUNDO2, regioes: REGIOES2, base: REGIOES1.length, cidade: 'porto_arca', naCidade: 'no Vitral', daCidade: 'do Vitral', porto: PORTO2, estruturas: ESTRUTURAS2, npcs: NPCS2, inicio: INICIO2, usos: [ESTACAO.uso] },
};
export const mapaDaRegiao = id => (REGIAO[id] || {}).mapa || null;
export const cidadeDe = mapa => (MAPAS[mapa] || MAPAS[MAPA_INICIAL]).cidade;
export const ehCidade = id => Object.values(MAPAS).some(M => M.cidade === id);
