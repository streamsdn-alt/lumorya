// O desenho das cidades (2.0). Cidade do Farol: redonda, com muralha, torres, quatro portões, duas avenidas e a praça da fonte.
// Vitral: a ferradura de tábuas sobre os canais. Cada faixa: [chão, x, y, largura, altura]; com 'o' no fim é uma elipse dentro desse retângulo.
// enfeites: [desenho, x, y, largura da base, altura da base] (padrão 1×1) bloqueiam; `plantas` são objetos do mapa (árvores, flores).
const espelha = L => L.flatMap(([n, x, y, w = 1, h = 1]) => [[n, x, y, w, h], [n, 256 - x - w, y, w, h]]);   // o mesmo do outro lado da avenida
export const CIDADES = {
  ilha1: {
    portal: [139.5, 133.9],
    muralha: { c: [128, 130], r: [27, 18], portoes: { x: [126, 129], y: [128, 131] }, torres: [0.55, 1.05, 2.1, 2.6, 3.7, 4.2, 5.25, 5.75] },
    chao: [
      ['calcada', 125, 112, 6, 36], ['calcada', 101, 127, 54, 6], ['calcada', 116, 121, 24, 18, 'o'], ['calcada', 115, 143, 26, 3], ['calcada', 116, 124, 24, 2], ['calcada', 107, 138, 10, 2], ['calcada', 139, 138, 10, 2], ['calcada', 114, 133, 4, 11], ['calcada', 138, 133, 4, 11],
      ['rua', 126, 112, 4, 36], ['rua', 101, 128, 54, 4], ['rua', 117, 122, 22, 16, 'o'], ['calcada', 122, 126, 12, 10, 'o'], ['rua', 115, 144, 26, 1], ['rua', 115, 134, 2, 11], ['rua', 139, 134, 2, 11], ['rua', 107, 138, 9, 1], ['rua', 140, 138, 9, 1],
    ],
    enfeites: [
      ...espelha([['poste', 122, 126], ['poste', 124, 117], ['poste', 113, 126], ['poste', 104, 126], ['poste', 113, 133], ['poste', 124, 140], ['banco', 122, 135, 2], ['banco', 119, 126, 2], ['vaso_bola', 121, 123], ['vaso_flor', 116, 123], ['vaso_flor', 121, 142], ['vaso_bola', 116, 142],
        ['jardineira', 122, 119, 2], ['canteiro', 104, 133, 3, 2], ['vaso_flor', 124, 114]]),
      ['banca', 140, 125, 3], ['poco', 111, 123, 2], ['carrinho', 106, 124, 2], ['mesinha', 109, 126, 2], ['caixas', 140, 121], ['barril', 140, 122], ['placa', 131, 116], ['placa', 131, 145], ['placa', 103, 133], ['placa', 152, 133],
    ],
    plantas: [...[[113, 118], [110, 120], [105, 137], [112, 142], [131, 118], [150, 122], [143, 119], [151, 136], [148, 141], [124, 144], [131, 142], [133, 117]].map(p => ['arvore', ...p]), ...[[108, 121], [112, 121], [107, 134], [106, 136], [123, 121], [133, 121], [146, 121], [149, 134], [150, 135], [122, 141], [133, 141], [113, 140], [143, 141], [123, 145], [132, 146], [114, 121]].map(p => ['flor', ...p])],
  },
  ilha2: {
    portal: [137.5, 198.5], chao: [],
    enfeites: [...espelha([['vaso_flor', 117, 201], ['vaso_flor', 110, 203], ['poste', 121, 208], ['poste', 112, 209], ['mesinha', 119, 206, 2], ['poste', 105, 212]]), ['barril', 117, 202], ['banca', 140, 206, 3], ['palafita', 104, 203, 3, 2], ['palafita', 149, 203, 3, 2], ['palafita', 105, 215, 3, 2], ['palafita', 148, 215, 3, 2], ['barril', 146, 204]],
    plantas: [],
  },
};
