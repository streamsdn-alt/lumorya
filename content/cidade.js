// O desenho da Cidade do Farol. Cada faixa: [chão, x, y, largura, altura]; com 'o' no fim é uma elipse dentro desse retângulo.
// enfeites: [desenho, x, y, largura da base, altura da base] (padrão 1×1) bloqueiam; `plantas` são objetos do mapa (árvores, flores).
const espelha = L => L.flatMap(([n, x, y, w = 1, h = 1]) => [[n, x, y, w, h], [n, 320 - x - w, y, w, h]]);   // o mesmo do outro lado da avenida
const flores = [[150, 136], [152, 138], [143, 138], [141, 141], [139, 145], [137, 156], [139, 158], [141, 166], [145, 169], [150, 171], [153, 168], [155, 171], [133, 146], [131, 154], [134, 160], [137, 165], [152, 141], [142, 134], [154, 130], [139, 136]];
export const CIDADES = {
  ilha1: {
    portal: [168.5, 156.4],
    muralha: { c: [160, 150], r: [34, 29], portoes: { x: [158, 161], y: [148, 151] }, torres: [0.42, 0.78, 1.14, 2, 2.36, 2.72, 3.56, 3.92, 4.28, 5.14, 5.5, 5.86], fechados: ['norte', 'sul', 'oeste'] },
    chao: [
      ['calcada', 137, 132, 46, 38, 'o'], ['rua', 138, 133, 44, 36, 'o'], ['calcada', 141, 136, 38, 30, 'o'], ['grama', 142, 137, 36, 28, 'o'],   // a rua em anel
      ['calcada', 157, 121, 6, 58], ['calcada', 126, 147, 68, 6], ['rua', 158, 121, 4, 58], ['rua', 126, 148, 68, 4],                                 // as quatro avenidas
      ['calcada', 146, 140, 28, 22, 'o'], ['laje', 147, 141, 26, 20, 'o'],                                                                                // a praça do farol
      ['rua', 146, 162, 2, 3], ['rua', 172, 162, 2, 3], ['rua', 147, 132, 2, 4], ['rua', 171, 132, 2, 4],
    ],
    enfeites: [
      ...espelha([['poste', 156, 127], ['poste', 156, 133], ['poste', 156, 168], ['poste', 156, 174], ['poste', 134, 146], ['poste', 142, 146], ['poste', 134, 153], ['poste', 142, 153], ['banco', 151, 143, 2], ['banco', 151, 158, 2], ['vaso_bola', 154, 141], ['vaso_flor', 153, 161], ['jardineira', 153, 128, 2], ['vaso_flor', 130, 146], ['vaso_flor', 130, 153]]),
      ['banca', 137, 153, 3], ['poco', 180, 154, 2], ['carrinho', 137, 146, 2], ['mesinha', 180, 146, 2], ['caixas', 143, 143], ['barril', 143, 144], ['barril', 176, 144], ['mural', 154, 155, 2],
    ],
    plantas: [...[[139, 131], [135, 137], [131, 142], [130, 158], [134, 164], [139, 169], [149, 175], [153, 126], [152, 133], [143, 165], [147, 139]].flatMap(([x, y]) => [['arvore', x, y], ['arvore', 319 - x, y]]), ...flores.flatMap(([x, y]) => [['flor', x, y], ['flor', 319 - x, y]])],
  },
};
