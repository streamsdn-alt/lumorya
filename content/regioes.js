import { ESTRUTURAS, NPCS, INICIO } from './vila.js';
// Regiões do mundo (ilha de 320×288 tiles, norte em cima). O terreno, as trilhas e as barreiras vêm da planta aprovada (content/mapas/).
// chao: tile base · mata: densidade de árvores/pedras (0 a 1) · obst: objeto que bloqueia · enfeite: detalhe de chão · centro: a clareira do portal
export const MUNDO = { w: 320, h: 288, tile: 16, semente: 20261226 };
const REGIOES1 = [   // a mesma ordem das letras da planta
  { id: 'vila', nome: 'Cidade do Farol', niveis: null, centro: [160, 150], chao: 'grama', mata: 0, obst: 'arvore', enfeite: 'flor' },
  { id: 'campo', nome: 'Campos Dourados', luz: 'dourada', niveis: [1, 8], inicial: true, centro: [247, 150], chao: 'grama', mata: 0.055, obst: 'arvore', enfeite: 'flor' },
  { id: 'bosque', nome: 'Floresta Verdante', luz: 'verdante', niveis: [8, 14], centro: [142, 92], chao: 'grama_escura', mata: 0.2, obst: 'arvore_escura', enfeite: 'cogumelo' },
  { id: 'lago', nome: 'Lago Anil', luz: 'anil', niveis: [14, 20], centro: [168, 200], chao: 'grama', mata: 0.07, obst: 'arvore', enfeite: 'junco' },
  { id: 'vulcao', nome: 'Vulcão Rubro', luz: 'rubra', niveis: [20, 30], centro: [93, 157], chao: 'cinza', mata: 0.1, obst: 'pedra_quente', enfeite: 'brasa' },
];
for (const r of REGIOES1) r.mapa = 'ilha1';
// O mapa gerado guarda, em cada tile, o índice da região NESTA lista. Uma ilha nova entra no fim.
export const REGIOES = [...REGIOES1];
export const REGIAO = Object.fromEntries(REGIOES.map(r => [r.id, r]));
export const MAPA_INICIAL = 'ilha1';
export const MAPAS = { ilha1: { id: 'ilha1', nome: 'Ilha do Farol', mundo: MUNDO, regioes: REGIOES1, base: 0, cidade: 'vila', naCidade: 'na Cidade do Farol', daCidade: 'da Cidade do Farol', porto: null, estruturas: ESTRUTURAS, npcs: NPCS, inicio: INICIO, usos: [] } };
export const mapaDaRegiao = id => (REGIAO[id] || {}).mapa || null;
export const cidadeDe = mapa => (MAPAS[mapa] || MAPAS[MAPA_INICIAL]).cidade;
export const ehCidade = id => Object.values(MAPAS).some(M => M.cidade === id);
