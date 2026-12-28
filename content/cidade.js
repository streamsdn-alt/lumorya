// O desenho da Cidade do Farol. Cada faixa: [chão, x, y, largura, altura]; com 'o' no fim é uma elipse dentro desse retângulo.
// enfeites: [desenho, x, y, largura da base, altura da base] (padrão 1×1) bloqueiam; `plantas` são objetos do mapa (árvores, flores).
const virada = n => (n.startsWith('poste') ? n + '_e' : n);   // 0.16.0: do outro lado da rua o poste é espelhado, para a lanterna ficar sempre virada para a rua
const espelha = L => L.flatMap(([n, x, y, w = 1, h = 1]) => [[n, x, y, w, h], [virada(n), 320 - x - w, y, w, h]]);   // o mesmo do outro lado da avenida
const flores = [[150, 136], [152, 138], [143, 138], [141, 141], [139, 145], [137, 156], [139, 158], [141, 166], [145, 169], [150, 171], [153, 168], [155, 171], [133, 146], [131, 154], [134, 160], [137, 165], [152, 141], [142, 134], [154, 130], [139, 136]];
// Vitral: as avenidas seguem as pontes, a praça é um octógono ('x' no fim da faixa) e a luz vaza por rachaduras finas nos jardins.
const gira = L => L.flatMap(([n, x, y, w = 1, h = 1]) => [[n, x, y, w, h], [virada(n), 224 - x - w, y, w, h]]);
const canteiros = [[88, 180], [91, 178], [98, 176], [101, 180], [104, 183], [86, 190], [89, 193], [101, 192], [86, 202], [90, 205], [102, 204], [101, 212], [97, 215], [104, 217], [90, 212], [100, 220], [106, 178], [95, 173], [105, 211], [84, 206]];
// O desenho da praça no 2.5D: c: o centro dos anéis · de: a que distância (em tiles) os raios começam · giro: para onde aponta o primeiro
const SETE = ['#ffc93c', '#f2703c', '#e2478a', '#9a5cff', '#4f7dff', '#35c9d8', '#58c46a'].map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
export const ROSACEA = { ilha1: { c: [160, 150.4], achata: 1.25, de: 2.6, giro: Math.PI / 2, cores: SETE }, ilha2: { c: [112, 199.5], achata: 1.18, de: 2.6, giro: Math.PI / 2, cores: SETE } };
// a mesa redonda e os quatro banquinhos em volta: x, y é o canto da mesa (dois tiles de largura)
const mesa = (x, y) => [['mesa_redonda', x, y, 2], ['banquinho_norte', x, y - 1, 2], ['banquinho_sul', x, y + 1, 2], ['banquinho_oeste', x - 1, y], ['banquinho_leste', x + 2, y]];
export const CIDADES = {
  ilha2: {
    portal: [118.5, 205.4],
    chao: [
      ['calcada_vitral', 84, 176, 56, 48, 'x'], ['rua_vitral', 87, 179, 50, 42, 'x'], ['grama', 91, 183, 42, 34, 'x'],
      ['calcada_vitral', 77, 193, 70, 7], ['rua_vitral', 77, 194, 70, 5], ['calcada_vitral', 109, 168, 6, 58], ['rua_vitral', 110, 168, 4, 58],
      ['calcada_vitral', 98, 188, 28, 24, 'x'], ['laje_vitral', 99, 189, 26, 22, 'x'],
      ['calcada_vitral', 94, 188, 6, 3], ['calcada_vitral', 124, 188, 6, 3], ['calcada_vitral', 94, 210, 6, 3], ['calcada_vitral', 124, 210, 6, 3],
      ['luz', 100, 183, 5, 1], ['luz', 104, 184, 3, 1], ['luz', 118, 215, 4, 1], ['luz', 121, 214, 3, 1], ['luz', 87, 203, 1, 4], ['luz', 88, 206, 1, 3], ['luz', 136, 187, 1, 4], ['luz', 135, 190, 1, 3], ['luz', 119, 177, 4, 1], ['luz', 100, 218, 3, 1],
    ],
    enfeites: [
      ...gira([['poste_violeta', 108, 174], ['poste_violeta', 108, 184], ['poste_violeta', 108, 215], ['poste_violeta', 84, 192], ['poste_violeta', 93, 192], ['poste_violeta', 101, 191], ['poste_violeta', 84, 200], ['poste_violeta', 93, 200], ['poste_violeta', 101, 207],
        ['banco', 102, 191, 3], ['banco_costas', 102, 207, 3], ['vaso_vitral', 106, 189], ['vaso_vitral', 106, 209], ['parede_vitral', 87, 184, 3], ['parede_vitral', 100, 173, 3], ['parede_vitral', 87, 215, 3], ['coluna_quebrada', 94, 180], ['coluna_quebrada', 104, 177], ['coluna_quebrada', 85, 187], ['coluna_quebrada', 104, 220], ['coluna_quebrada', 85, 210], ['estatua', 107, 170, 2], ['moita_vitral', 99, 181], ['moita_vitral', 90, 187], ['moita_vitral', 91, 208], ['moita_vitral', 106, 183], ['moita_vitral', 99, 214], ['vaso_vitral', 92, 189], ['vaso_vitral', 100, 210]]),
      ['fonte_vitral', 98, 196, 3, 2], ['fonte_vitral', 123, 200, 3, 2], ['barraca_vitral', 131, 188, 4, 2], ['barraca_vitral', 88, 209, 4, 2], ['escadinha', 101, 185, 2], ['escadinha', 120, 217, 2],
      ['cristal_ambar', 80, 192], ['cristal_ambar', 80, 200], ['cristal_violeta', 143, 192], ['cristal_violeta', 143, 200], ['cristal_boreal', 107, 172], ['cristal_boreal', 116, 172], ['cristal_ouro', 107, 223], ['cristal_ouro', 116, 223],
    ],
    plantas: canteiros.flatMap(([x, y]) => [['flor', x, y], ['flor', 223 - x, y]]),
  },
  ilha1: {
    portal: [168.5, 156.4], anel: { c: [160, 151], r: [20.5, 16.5] },
    muralha: { c: [160, 150], r: [34, 29], portoes: { x: [157, 162], y: [148, 151] }, torres: [0.42, 0.78, 1.14, 2, 2.36, 2.72, 3.56, 3.92, 4.28, 5.14, 5.5, 5.86] },
    chao: [
      ['calcada', 137, 132, 46, 38, 'o'], ['rua', 138, 133, 44, 36, 'o'], ['calcada', 141, 136, 38, 30, 'o'], ['grama', 142, 137, 36, 28, 'o'],   // a rua em anel
      ['calcada', 157, 121, 6, 58], ['calcada', 126, 147, 68, 6], ['rua', 158, 121, 4, 58], ['rua', 126, 148, 68, 4],                                 // as quatro avenidas
      ['calcada', 146, 140, 28, 22, 'o'], ['laje', 147, 141, 26, 20, 'o'],                                                                                // a praça do farol
      // cada casa tem o seu lote: a calçada na frente e o caminho da porta até a rua
      ['calcada', 144, 145, 6, 3], ['calcada', 170, 145, 6, 3], ['calcada', 144, 159, 6, 3], ['calcada', 170, 159, 6, 3], ['calcada', 145, 131, 6, 2], ['calcada', 169, 131, 6, 2], ['calcada', 147, 132, 2, 4], ['calcada', 171, 132, 2, 4],
    ],
    enfeites: [
      ...espelha([['poste', 156, 127], ['poste', 156, 138], ['poste', 156, 163], ['poste', 156, 174], ['poste', 134, 146], ['poste', 143, 146], ['poste', 134, 153], ['poste', 143, 153], ['banco', 150, 143, 3], ['banco_costas', 150, 158, 3], ['vaso_bola', 154, 141], ['vaso_flor', 153, 161], ['jardineira', 153, 128, 2], ['vaso_flor', 130, 146], ['vaso_flor', 130, 153]]),
      ['banca', 166, 162, 3], ['poco', 180, 162, 2], ['carrinho', 150, 161, 2], ...mesa(150, 154), ...mesa(168, 154), ['mural', 154, 155, 2],
    ],
    plantas: [...[[139, 131], [135, 137], [131, 142], [130, 158], [134, 164], [139, 169], [149, 175], [153, 126], [152, 133], [143, 165], [147, 139]].flatMap(([x, y]) => [['arvore', x, y], ['arvore', 319 - x, y]]), ...flores.flatMap(([x, y]) => [['flor', x, y], ['flor', 319 - x, y]])],
  },
};
