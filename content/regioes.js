import { ESTRUTURAS, NPCS, INICIO } from './vila.js';
import { ESTRUTURAS2, INICIO2 } from './vitral.js';
import { PORTO2, PORTO_ALTAR, PORTO_FENDA } from './porto.js';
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
// Ilha do Vitral: o gramado é o mesmo em todo lugar; a cor de cada região vem das árvores, das flores e dos cristais. chao2: o outro chão da região (manchas da planta)
const REGIOES2 = [
  { id: 'vitral', nome: 'Vitral', niveis: null, centro: [112, 200], chao: 'grama', mata: 0, obst: 'arvore', enfeite: 'flor' },
  { id: 'canion', nome: 'Cânion Âmbar', luz: 'ambar', niveis: [30, 38], centro: [55, 165], chao: 'grama_ambar', chao2: 'terra_ambar', mata: 0.075, obst: 'cacto', enfeite: 'tufo_seco' },
  { id: 'pico', nome: 'Pico Boreal', luz: 'boreal', niveis: [38, 46], centro: [108, 91], chao: 'grama_neve', chao2: 'neve', mata: 0.12, obst: 'pinheiro', enfeite: 'gelo' },
  { id: 'ruinas', nome: 'Ruínas Altas', luz: 'violeta', niveis: [46, 53], centro: [255, 133], chao: 'grama_lilas', chao2: 'pedra_violeta', mata: 0.09, obst: 'coluna', enfeite: 'flor' },
  { id: 'ruinas2', nome: 'Ruínas Fundas', luz: 'violeta', niveis: [53, 60], centro: [199, 211], chao: 'grama_lilas', chao2: 'pedra_violeta', mata: 0.12, obst: 'coluna', enfeite: 'flor' },
  { id: 'cais', nome: 'Enseada do Cais', niveis: null, centro: [119, 236], chao: 'grama', chao2: 'areia', mata: 0.05, obst: 'arvore', enfeite: 'flor' },
];
for (const r of REGIOES2) r.mapa = 'ilha2';
// 0.24.0: as duas ilhotas viraram mapas próprios. Só se chega de barco, com o Seu Quirino.
const REGIOES3 = [{ id: 'altar', nome: 'Altar dos Celestiais', niveis: null, centro: [56, 48], chao: 'neve', chao2: 'laje_vitral', chao2Limpo: true, mata: 0.075, obst: 'coluna', enfeite: 'flor' }];
const REGIOES4 = [
  { id: 'fenda', nome: 'Fenda Sombria', niveis: [55, 60], centro: [124, 100], chao: 'pedra_sombria', chao2: 'pedra_violeta', mata: 0.1, obst: 'coluna', enfeite: 'cascalho' },
  { id: 'cais_fenda', nome: 'Porto Quebrado', niveis: null, centro: [78, 178], chao: 'pedra_sombria', chao2: 'pedra_violeta', mata: 0, obst: 'coluna', enfeite: 'cascalho' },
];
for (const r of REGIOES3) r.mapa = 'altar'; for (const r of REGIOES4) r.mapa = 'fenda';
// O mapa gerado guarda, em cada tile, o índice da região NESTA lista. Uma ilha nova entra no fim.
export const REGIOES = [...REGIOES1, ...REGIOES2, ...REGIOES3, ...REGIOES4];
export const REGIAO = Object.fromEntries(REGIOES.map(r => [r.id, r]));
export const MAPA_INICIAL = 'ilha1';
// sala: onde quem perde acorda, onde o time se cura e onde fica o armazém
export const MAPAS = {
  ilha1: { id: 'ilha1', nome: 'Ilha do Farol', mundo: MUNDO, regioes: REGIOES1, base: 0, cidade: 'vila', pier: 'da praça do farol', naCidade: 'na Cidade do Farol', daCidade: 'da Cidade do Farol', praca: 'Praça da Cidade do Farol', sala: 'laboratorio', luz: 'no farol', aLuz: 'a luz do farol', embarque: 'vila', chegada: { x: 158.6, y: 168 }, porto: null, estruturas: ESTRUTURAS, npcs: NPCS, inicio: INICIO, usos: [] },
  ilha2: { id: 'ilha2', nome: 'Ilha do Vitral', mundo: { ...MUNDO, semente: 20261227 }, regioes: REGIOES2, base: REGIOES1.length, cidade: 'vitral', pier: 'da Enseada do Cais', naCidade: 'em Vitral', daCidade: 'de Vitral', praca: 'Praça de Vitral', sala: 'cristal', luz: 'dentro do Cristal', aLuz: 'a luz do Cristal', embarque: 'cais', chegada: { x: 112.4, y: 266.5 }, porto: PORTO2, estruturas: ESTRUTURAS2, npcs: [], inicio: INICIO2, usos: [] },
  // lar: onde acorda quem perde. As ilhotas não têm cidade: a cura e as lojas ficam em Vitral
  altar: { id: 'altar', nome: 'Altar dos Celestiais', mundo: { w: 112, h: 112, tile: 16, semente: 20261228 }, regioes: REGIOES3, base: REGIOES1.length + REGIOES2.length, cidade: 'altar', lar: 'ilha2', pier: 'do píer', naCidade: 'nas cidades', daCidade: 'das cidades', praca: 'Altar dos Celestiais', sala: 'cristal', luz: 'dentro do Cristal', aLuz: 'a luz do Cristal', embarque: 'altar', chegada: { x: 55.4, y: 91.5 }, porto: PORTO_ALTAR, estruturas: [], npcs: [], inicio: { x: 55.4, y: 88.9 }, usos: [] },
  fenda: { id: 'fenda', nome: 'Fenda Sombria', mundo: { w: 248, h: 208, tile: 16, semente: 20261229 }, regioes: REGIOES4, base: REGIOES1.length + REGIOES2.length + REGIOES3.length, cidade: 'cais_fenda', lar: 'ilha2', pier: 'do píer', naCidade: 'nas cidades', daCidade: 'das cidades', praca: 'Porto Quebrado', sala: 'cristal', luz: 'dentro do Cristal', aLuz: 'a luz do Cristal', embarque: 'cais_fenda', chegada: { x: 78.4, y: 184.5 }, porto: PORTO_FENDA, estruturas: [], npcs: [], inicio: { x: 78.4, y: 181.9 }, usos: [] },
};
export const mapaDaRegiao = id => (REGIAO[id] || {}).mapa || null;
export const cidadeDe = mapa => (MAPAS[mapa] || MAPAS[MAPA_INICIAL]).cidade;
export const ehCidade = id => Object.values(MAPAS).some(M => M.cidade === id);
