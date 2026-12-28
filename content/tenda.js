// A loja de rua (0.20.0): qualquer jogador abre a sua barraca numa das vagas marcadas no chão das duas cidades e vende criaturas a quem passa.
// Quem confere o lugar, guarda as ofertas e passa a criatura é o servidor (server/social.js, Te). A taxa é a mesma do mercado (BANCA.taxa).
export const TENDA = {
  max: 9,        // lugares na barraca
  mostra: 2,     // quantas criaturas aparecem de verdade em volta dela
  alcance: 6,    // a quantos quadros o comprador precisa estar
  chega: 26,     // a quantos pontos do meio da vaga dá para abrir
  folga: { porta: 3, gente: 2.2, outra: 3.2, portao: 5 },   // distância mínima, em quadros: nada tampa uma entrada, um morador ou outra loja
  recados: { guarda: 40, porDia: 12, letras: 80 },   // recados e ofertas: quantos ficam guardados, quantos cada um manda por dia à mesma pessoa e o tamanho do texto
  anda: 20,      // pontos do mapa: saiu mais do que isso do lugar, a loja fecha
};
// As vagas, em quadros do mapa: ao redor da rua, fora da praça, longe de portas, do farol, dos moradores e do caminho deles. Conferidas em tests/v0200.test.js.
export const VAGAS = {
  ilha1: [[156, 129], [163, 129], [139, 141], [180, 141], [137, 145], [182, 145], [132, 146], [187, 146], [136, 153], [183, 153], [137, 157], [182, 157], [145, 166], [174, 166], [151, 169], [168, 169], [155, 170], [164, 170], [144, 135], [175, 135], [140, 137], [179, 137], [154, 174], [165, 174]],
  ilha2: [[106, 176], [117, 176], [102, 177], [121, 177], [97, 179], [126, 179], [93, 182], [130, 182], [88, 187], [135, 187], [86, 191], [137, 191], [84, 200], [139, 200], [84, 204], [139, 204], [90, 207], [133, 207], [86, 208], [137, 208]],
};
