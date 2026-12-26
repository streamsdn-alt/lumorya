// Ilha do Vitral (1.16; 2.0: a ilha de mar). Vitral é uma ferradura sobre os canais, ao sul; os biomas são pedaços de terra ligados por pontes,
// passarelas, jangadas e bancos de areia que só aparecem na maré baixa. No meio de tudo, numa ilhota, a Arena.
// O terreno vem da planta aprovada (content/mapas/ilha2.js). Posições em tiles, norte em cima.
export const MUNDO2 = { w: 256, h: 240, tile: 16, semente: 20261225 };
export const REGIOES2 = [
  { id: 'porto_arca', mapa: 'ilha2', nome: 'Vitral', niveis: null, centro: [128, 205], chao: 'deque', mata: 0, obst: 'coqueiro', enfeite: null },
  { id: 'praia', mapa: 'ilha2', nome: 'Praia de Vidro', niveis: [1, 5], inicial: true, berco: { vida: 0.82, forca: 0.78, contra: 0.1 }, centro: [122, 160], chao: 'praia', mata: 0.045, obst: 'coqueiro', enfeite: 'concha' },
  { id: 'mangue', mapa: 'ilha2', nome: 'Mangue Violeta', niveis: [4, 9], centro: [58, 157], chao: 'lama', mata: 0.2, obst: 'mangue', enfeite: 'junco' },
  { id: 'bambuzal', mapa: 'ilha2', nome: 'Bambuzal Âmbar', niveis: [7, 13], centro: [50, 92], chao: 'relva', mata: 0.26, obst: 'bambu', enfeite: 'broto' },
  { id: 'dunas', mapa: 'ilha2', nome: 'Dunas Âmbar', niveis: [10, 17], centro: [98, 74], chao: 'duna', mata: 0.05, obst: 'cacto', enfeite: 'tufo_seco' },
  { id: 'turbinas', mapa: 'ilha2', nome: 'Vale dos Ventos', niveis: [15, 21], centro: [174, 48], chao: 'capim', mata: 0.06, obst: 'arbusto', enfeite: 'flor_amarela' },
  { id: 'sucata', mapa: 'ilha2', nome: 'Pátio do Latão', niveis: [19, 24], centro: [194, 100], chao: 'ferrugem', mata: 0.15, obst: 'sucata', enfeite: 'parafuso' },
  { id: 'baia', mapa: 'ilha2', nome: 'Baía da Fenda', niveis: [23, 29], centro: [212, 156], chao: 'recife', mata: 0.09, obst: 'destroco', enfeite: 'coral' },
  { id: 'arena2', mapa: 'ilha2', nome: 'Arena do Vitral', niveis: [30, 30], centro: [128, 114], chao: 'deque', mata: 0, obst: 'coluna', enfeite: null },
];
// Vitral: construções (base = área que bloqueia). A fonte é enfeite (1.19); a Loja e a Enfermaria têm sala (content/interiores.js).
export const ESTRUTURAS2 = [
  { id: 'fonte2', tipo: 'fontinha', x: 127, y: 205, w: 2, h: 2 },
  { id: 'loja2', tipo: 'loja_arca', x: 112, y: 199, w: 4, h: 3, sala: 'loja2', nome: 'Armazém do Vitral' },
  { id: 'enfermaria2', tipo: 'enfermaria_arca', x: 140, y: 199, w: 4, h: 3, sala: 'enfermaria2', nome: 'Enfermaria' },
  { id: 'banco3', tipo: 'banco', x: 123, y: 207, w: 1, h: 1 }, { id: 'banco4', tipo: 'banco', x: 132, y: 207, w: 1, h: 1 },
  { id: 'poste3', tipo: 'poste', x: 122, y: 202, w: 1, h: 1 }, { id: 'poste4', tipo: 'poste', x: 133, y: 202, w: 1, h: 1 },
  { id: 'farol', tipo: 'farol', x: 110, y: 219, w: 2, h: 2 },
  // Vale dos Ventos: as turbinas de vento que dão nome ao vale
  ...[[166, 40], [184, 34], [196, 28], [190, 62], [216, 56], [228, 46]].map(([x, y], k) => ({ id: 'turbina' + (k + 1), tipo: 'turbina', x, y, w: 1, h: 1 })),
  // Pátio do Latão: a estação de trem (a passagem para a terceira ilha, ainda fechada)
  { id: 'estacao', tipo: 'estacao', x: 224, y: 107, w: 5, h: 3 },
  // Baía da Fenda: os cascos que o mar jogou na areia
  { id: 'naufragio1', tipo: 'naufragio', x: 192, y: 146, w: 5, h: 2 }, { id: 'naufragio2', tipo: 'naufragio', x: 214, y: 188, w: 5, h: 2 },
];
export const NPCS2 = [];
export const INICIO2 = { x: 128, y: 203.6 };
// O porto do Vitral: o cais entra na baía e o Vaga-lume fica atracado na ponta. O Seu Quirino leva de volta para a Ilha do Farol.
export const PORTO2 = {
  nome: 'Cais do Vitral', regiao: 'porto_arca', marSul: 0, chegada: { x: 128.5, y: 212.3 },
  cais: { x: 127, y: 209, w: 3, h: 12 },
  estruturas: [
    { id: 'barco2', tipo: 'barco_bom', x: 130, y: 218, w: 5, h: 2 },
    { id: 'caixas_porto2', tipo: 'caixas', x: 124, y: 209, w: 1, h: 1 },
    { id: 'poste_porto2', tipo: 'poste', x: 132, y: 209, w: 1, h: 1 },
  ],
  usos: [{ id: 'barco2', acao: 'barco', rotulo: 'Olhar', x: 129, y: 219, alvo: [130, 218, 5, 2] }],
  barqueiro: {
    id: 'nilo2', nome: 'Seu Quirino', papel: 'barqueiro', x: 125.5, y: 208.9, dir: 0,
    visual: { pele: '#b97a4e', cabelo: '#a8adb5', roupa: '#f4f6f8', calca: '#3a4a6a', corpo: 'largo', chapeuTipo: 'bone', chapeu: '#3b6ea8', barba: true, roupaTipo: 'listrada', detalhe: '#3b6ea8', sapato: '#b97a4e' },
  },
};
// A estação de trem do Pátio do Latão: a passagem para a terceira ilha. Por enquanto, fechada.
export const ESTACAO = {
  nome: 'Estação do Vitral', uso: { id: 'estacao', acao: 'estacao', rotulo: 'Olhar', x: 226, y: 110, alvo: [224, 107, 5, 3] },
  falas: [
    'O portão da estação está trancado com um cadeado do tamanho de um punho.',
    'Os trilhos saem daqui por uma ponte comprida sobre o mar e somem no horizonte, para o leste.',
    'Uma placa enferrujada avisa: "Linha fechada. A próxima parada ainda não tem nome."',
  ],
};
