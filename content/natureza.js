// 0.18.0: variação natural do chão, da água, da névoa e das nuvens (FastNoise Lite). São só valores de desenho: nada aqui muda regra, mapa ou colisão.
// freq: tamanho das manchas (menor = mais largas) · corte: de onde a mancha começa (maior = menos manchas) · claro/escuro: [cor, força]
export const TERRENO = { semente: 1807, freq: 0.0085, torce: 34, corte: 0.2, forte: 0.46,
  chao: { claro: ['255,244,170', 0.07], escuro: ['18,52,84', 0.075] }, agua: { claro: ['150,236,255', 0.13], escuro: ['8,40,128', 0.13] } };
// a rua, as lajes e as pontes ficam lisas; o tom some aos poucos perto delas
export const LISOS = ['calcada', 'laje', 'ponte', 'rua', 'deque', 'calcada_vitral', 'rua_vitral', 'laje_vitral', 'esteira', 'lava', 'luz', 'gelo_liso', 'nuvem', 'vazio', 'muro'];
export const SUAVES = ['areia', 'praia', 'duna', 'banco', 'recife', 'trilha'];   // e tudo que começa com trilha_: chão claro, onde a mancha apareceria demais
export const SUAVE = 0.45;
export const NEVOA = { semente: 77, lado: 384, freq: 0.0125, camadas: [{ vx: 7, vy: 1.2, prof: 0.8, forca: 0.42 }, { vx: -4, vy: 0.8, prof: 1.15, forca: 0.32 }], veu: 0.12 };
export const NUVENS = { semente: 412, lado: 768, freq: 0.0032, vx: 9, vy: 3.5, corte: 0.2, cor: '20,34,84', forca: 0.075 };
