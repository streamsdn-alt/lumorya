// Segredos da lanterna (0.31.0): lembranças que a luz guardou. Apontar a luz certa para a peça acorda a cena; o prêmio é só a história, que fica no Diário.
// pecas: { peca: desenho em cenario-dados.js, x, y: o pé da peça (meio da base), w, h: tiles que ela ocupa, vidros: [{ luz, em: [dx, dy] }] } · em: onde fica o vidro, em pixels do mundo, a partir do pé.
// Dois vidros = duas pessoas, cada uma com uma cor. Nenhum texto do jogo entrega o segredo: a pista é o símbolo e a cor do vidro.
export const LEMBRANCAS = [
  { id: 'campo', mapa: 'ilha1', regiao: 'campo', titulo: 'O amigo de chapéu', pecas: [{ peca: 'mem_espantalho', x: 224.5, y: 158, w: 1, h: 1, vidros: [{ luz: 'dourada', em: [2, -27] }] }],
    texto: ['Um bichinho roxo procurava um chapéu que ele conhecia. O do espantalho era parecido.', 'Dormiu aqui uma noite. De manhã, os vaga-lumes mostraram o caminho da Floresta.'] },
  { id: 'bosque', mapa: 'ilha1', regiao: 'bosque', titulo: 'Um cobertor de folhas', pecas: [{ peca: 'mem_raiz', x: 160.5, y: 40, w: 3, h: 1, vidros: [{ luz: 'verdante', em: [1, -20] }] }],
    texto: ['As criaturas da Floresta costuraram um cobertor de folhas para ele.', 'Naquela noite choveu. Dentro da raiz, ninguém se molhou.'] },
  { id: 'lago', mapa: 'ilha1', regiao: 'lago', titulo: 'Um barco chamado Teimosa', pecas: [{ peca: 'mem_barco', x: 175.5, y: 257, w: 3, h: 1, vidros: [{ luz: 'anil', em: [-8, -16] }] }],
    texto: ['O barco se chamava Teimosa. Um moço remava, e o bichinho dormia no chapéu dele.', 'Na noite em que o farol se apagou, o mar separou os dois.'] },
  { id: 'vulcao', mapa: 'ilha1', regiao: 'vulcao', titulo: 'O sininho', pecas: [{ peca: 'mem_forja', x: 48, y: 163, w: 3, h: 1, vidros: [{ luz: 'rubra', em: [6, -38] }] }],
    texto: ['O ferreiro fez um sininho para ele, do tamanho de uma semente.', '"Assim, quem procura você vai escutar", ele disse.'] },
  { id: 'canion', mapa: 'ilha2', regiao: 'canion', titulo: 'O último da fila', pecas: [{ peca: 'mem_jarro', x: 44, y: 218, w: 2, h: 1, vidros: [{ luz: 'ambar', em: [4, -31] }] }],
    texto: ['A oleira pintava no jarro todo mundo que passava pelo Cânion.', 'O último da fila é bem pequeno. Ela pintou devagar, para ele descansar mais um pouco.'] },
  { id: 'pico', mapa: 'ilha2', regiao: 'pico', titulo: 'O som guardado', pecas: [{ peca: 'mem_gelo', x: 159, y: 100, w: 2, h: 1, vidros: [{ luz: 'boreal', em: [8, -21] }] }],
    texto: ['Na nevasca, o sininho ficou preso no gelo. A aurora desceu para fazer companhia.', 'Ele deixou o som aqui e seguiu. As pegadas vão para o sul.'] },
  { id: 'ruinas', mapa: 'ilha2', regiao: 'ruinas', titulo: 'O livro das crianças', pecas: [{ peca: 'mem_livro', x: 285.5, y: 131, w: 2, h: 1, vidros: [{ luz: 'violeta', em: [1, -30] }] }],
    texto: ['As crianças daqui desenharam um visitante que não sabia falar.', 'Um chapéu, um barco, uma estrela. Era tudo o que ele mostrava com as mãos.'] },
  { id: 'ruinas2', mapa: 'ilha2', regiao: 'ruinas2', titulo: 'A estrela em forma de chapéu', pecas: [{ peca: 'mem_poco', x: 245, y: 194, w: 3, h: 2, vidros: [{ luz: 'dourada', em: [0, -10] }] }],
    texto: ['Toda noite ele olhava este poço e procurava as mesmas estrelas.', 'Juntas, elas pareciam um chapéu. E brilhavam em cima da Fenda.'] },
  { id: 'fenda', mapa: 'fenda', regiao: 'fenda', titulo: 'O pequeno do chapéu', pecas: [{ peca: 'mem_jardim', x: 185, y: 170, w: 4, h: 2, vidros: [{ luz: 'violeta', em: [11, -56] }] }],
    texto: ['Ele chegou à Fenda atrás de um chapéu e dormiu no jardim, esperando uma lanterna acesa.', 'Agora ele acordou. E já sabe para onde ir: o Seu Amaro está no porto.'] },
  { id: 'vigilia', mapa: 'ilha1', regiao: 'vulcao', titulo: 'Até amanhecer', pecas: [{ peca: 'mem_vigia', x: 114.5, y: 158, w: 1, h: 1, vidros: [{ luz: 'dourada', em: [-6, -30] }] }, { peca: 'mem_filhote', x: 120.5, y: 158, w: 1, h: 1, vidros: [{ luz: 'rubra', em: [-3, -19] }] }],
    texto: ['Um guarda e um filhote passaram a noite aqui. Os dois estavam com medo.', 'Nenhum foi embora, porque o outro precisava.'] },
  { id: 'vitral', mapa: 'ilha2', regiao: 'vitral', titulo: 'Duas metades', pecas: [{ peca: 'mem_janela', x: 121, y: 220, w: 3, h: 1, vidros: [{ luz: 'ambar', em: [-9, -17] }, { luz: 'anil', em: [8, -17] }] }],
    texto: ['Uma irmã cortava o vidro. A outra colava.', 'Uma luz só mostra metade da janela. Para ver inteira, são precisas duas pessoas.'] },
];
export const LEMBRANCA = Object.fromEntries(LEMBRANCAS.map(L => [L.id, L]));
export const LEMBRANCA_REGRA = { alcance: 5, dura: 20 };   // alcance em tiles · dura: segundos que a luz de uma pessoa espera a da outra
export const vidrosDe = L => L.pecas.flatMap(p => p.vidros.map(v => ({ ...v, peca: p })));
export const aDois = L => vidrosDe(L).length > 1;
export const achadas = j => LEMBRANCAS.filter(L => (j.lembrancas || {})[L.id]);
