// O desenho da Cidade do Farol. Cada faixa: [chão, x, y, largura, altura]; com 'o' no fim é uma elipse dentro desse retângulo.
// enfeites: [desenho, x, y, largura da base, altura da base] (padrão 1×1) bloqueiam; `plantas` são objetos do mapa (árvores, flores).
const virada = n => (n.startsWith('poste') ? n + '_e' : n);   // 0.16.0: do outro lado da rua o poste é espelhado, para a lanterna ficar sempre virada para a rua
const espelha = L => L.flatMap(([n, x, y, w = 1, h = 1]) => [[n, x, y, w, h], [virada(n), 320 - x - w, y, w, h]]);   // o mesmo do outro lado da avenida
const flores = [[150, 136], [152, 138], [143, 138], [141, 141], [139, 145], [137, 156], [139, 158], [141, 166], [145, 169], [150, 171], [153, 168], [155, 171], [133, 146], [131, 154], [134, 160], [137, 165], [152, 141], [142, 134], [154, 130], [139, 136]];
// Vitral: as avenidas seguem as pontes e a praça é um octógono ('x' no fim da faixa).
const gira = L => L.flatMap(([n, x, y, w = 1, h = 1]) => [[n, x, y, w, h], [virada(n), 224 - x - w, y, w, h]]);
const canteiros = [[106, 185], [94, 186], [100, 212], [103, 211], [98, 213], [92, 209], [91, 210], [106, 212], [83, 189], [82, 204], [85, 214], [89, 177], [104, 218], [107, 216]];
// O desenho da praça no 2.5D: c: o centro dos anéis · de: a que distância (em tiles) os raios começam · giro: para onde aponta o primeiro
const SETE = ['#ffc93c', '#f2703c', '#e2478a', '#9a5cff', '#4f7dff', '#35c9d8', '#58c46a'].map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
export const ROSACEA = { ilha1: { c: [160, 150.4], achata: 1.25, de: 2.6, giro: Math.PI / 2, cores: SETE }, ilha2: { c: [112, 199.5], achata: 1.1, de: 2.6, giro: Math.PI / 2, cores: SETE},
  altar: { c: [56, 48], achata: 1.15, de: 3.4, giro: -Math.PI / 2, cores: SETE }, fenda: { c: [198.5, 47.5], achata: 1.15, de: 2.4, giro: Math.PI / 2, cores: SETE.map(c => c.map(v => Math.round(v * 0.45 + 26))) } };   // no Trono Partido, as sete luzes estão apagadas
// a mesa redonda e os quatro banquinhos em volta: x, y é o canto da mesa (dois tiles de largura)
const mesa = (x, y) => [['mesa_redonda', x, y, 2], ['banquinho_norte', x, y - 1, 2], ['banquinho_sul', x, y + 1, 2], ['banquinho_oeste', x - 1, y], ['banquinho_leste', x + 2, y]];
export const CIDADES = {
  // 0.24.0: o Altar e a Fenda não são cidades; aqui só o piso de pedra de cada um. fora.base: o chão que passa por baixo
  altar: { chao: [], enfeites: [], plantas: [], fora: { base: 'neve', chao: [['calcada_vitral', 53, 61, 6, 30], ['calcada_vitral', 37, 31, 38, 34, 'o'], ['laje_vitral', 39, 33, 34, 30, 'o']] } },
  fenda: { chao: [], enfeites: [], plantas: [], fora: { base: 'pedra_sombria', chao: [['calcada_vitral', 187, 38, 23, 20, 'o'], ['laje_vitral', 189, 40, 19, 16, 'o'], ['calcada_vitral', 111, 27, 27, 16, 'o'], ['calcada_vitral', 119, 91, 12, 13, 'o']] } },
  // 0.21.0: Vitral refeita. As quatro casas olham para a rua, cada uma no seu lote; entre elas e a praça ficam jardins; a luz corre só no canal em volta da cidade; as ruínas viraram um lugar só, ao norte.
  ilha2: {
    portal: [120, 187.4],
    saidas: [['calcada_vitral', 77, 193, 4, 7], ['rua_vitral', 77, 194, 4, 5], ['calcada_vitral', 143, 193, 8, 7], ['rua_vitral', 143, 194, 8, 5], ['calcada_vitral', 109, 166, 6, 4], ['rua_vitral', 110, 166, 4, 4], ['calcada_vitral', 109, 221, 6, 4], ['rua_vitral', 110, 221, 4, 4]],
    chao: [
      ['calcada_vitral', 84, 176, 56, 48, 'x'], ['rua_vitral', 86, 178, 52, 44, 'x'], ['calcada_vitral', 89, 181, 46, 38, 'x'], ['grama', 90, 182, 44, 36, 'x'],
      ['calcada_vitral', 77, 193, 70, 7], ['rua_vitral', 77, 194, 70, 5], ['calcada_vitral', 109, 168, 6, 58], ['rua_vitral', 110, 168, 4, 58],
      ['calcada_vitral', 100, 188, 24, 24, 'x'], ['laje_vitral', 101, 189, 22, 22, 'x'],
      ['calcada_vitral', 90, 191, 10, 2], ['calcada_vitral', 124, 191, 10, 2], ['calcada_vitral', 89, 206, 11, 3], ['calcada_vitral', 124, 206, 11, 3],
      ['calcada_vitral', 117, 181, 9, 9], ['laje_vitral', 92, 171, 14, 4], ['calcada_vitral', 104, 172, 6, 2], ['calcada_vitral', 114, 173, 13, 3],
    ],
    enfeites: [
      ...gira([['poste_violeta', 108, 176], ['poste_violeta', 108, 189], ['poste_violeta', 108, 214], ['poste_violeta', 82, 192], ['poste_violeta', 82, 200], ['poste_violeta', 102, 191], ['poste_violeta', 102, 208], ['poste_violeta', 90, 200],
        ['banco_pedra', 104, 190, 3], ['banco_pedra_costas', 104, 209, 3], ['fonte_vitral', 103, 202, 2, 1],
        ['vaso_vitral', 100, 193], ['vaso_vitral', 100, 199], ['vaso_vitral', 108, 178], ['canteiro_flores', 104, 214, 3], ['canteiro_redondo', 97, 211, 2], ['poda_cone', 108, 212], ['poda_bola', 102, 213], ['poda_cone', 91, 201], ['poda_cone', 98, 201], ['sebe', 93, 201, 3]]),
      // as ruínas da catedral: a parede do fundo, as duas fileiras de colunas e o que caiu
      ['ru_vitral', 93, 170, 2], ['ru_arco', 97, 170, 2], ['ru_rosacea', 101, 170, 3], ['ru_coluna', 91, 172], ['ru_meia', 105, 171], ['ru_muro', 91, 175, 3], ['ru_caida', 96, 176, 3], ['ru_blocos', 102, 175, 2], ['pedra_simbolo', 107, 172],
      ['barraca_roxa', 100, 184, 3], ['barraca_coral', 97, 215, 3], ['carroca_flores', 127, 215, 2], ['estatua', 120, 171, 2], ['banco_pedra', 116, 172, 3], ['banco_pedra', 123, 172, 3], ['arvore_poda', 132, 181, 2], ['canteiro_flores', 104, 186, 3], ['poda_cone', 107, 186], ['canteiro_redondo', 97, 185, 2],
    ],
    plantas: [...[[95, 184], [104, 183], [102, 217], [92, 211], [106, 217], [87, 179], [82, 187], [81, 206], [84, 211], [87, 216]]].flatMap(([x, y]) => [['arvore', x, y], ['arvore', 223 - x, y]]).concat(canteiros.flatMap(([x, y]) => [['flor', x, y], ['flor', 223 - x, y]])),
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
      ...espelha([['poste', 156, 127], ['poste', 156, 138], ['poste', 156, 163], ['poste', 156, 174], ['poste', 134, 146], ['poste', 143, 146], ['poste', 134, 153], ['poste', 143, 153], ['banco', 151, 142, 3], ['banco_costas', 152, 159, 3], ['vaso_bola', 155, 141], ['vaso_flor', 152, 161], ['jardineira', 153, 128, 2], ['vaso_flor', 130, 146], ['vaso_flor', 130, 153],
        ['canteiro_flores', 151, 139, 3], ['poda_cone', 150, 139], ['poda_bola', 149, 141], ['arvore_poda', 133, 143, 2], ['arvore_poda', 133, 157, 2], ['sebe', 152, 130, 3], ['canteiro_redondo', 147, 171, 2]]),
      ['barraca_coral', 167, 163, 3], ['poco', 180, 162, 2], ['carroca_flores', 150, 162, 2], ...mesa(150, 154), ...mesa(168, 154), ['mural', 164, 172, 2],
    ],
    plantas: [...[[139, 131], [135, 137], [131, 142], [130, 158], [134, 164], [139, 169], [149, 175], [153, 126], [154, 134], [142, 168], [151, 137]].flatMap(([x, y]) => [['arvore', x, y], ['arvore', 319 - x, y]]), ...flores.flatMap(([x, y]) => [['flor', x, y], ['flor', 319 - x, y]])],
  },
};
