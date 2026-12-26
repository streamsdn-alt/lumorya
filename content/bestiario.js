// Luminário (1.12): marcos de completude e textos de comportamento. Quem paga os marcos é a Sessao (engine/sessao.js, premioBestiario).
// n = espécies registradas. Cada marco paga uma vez só.
export const MARCOS_BESTIARIO = [
  { n: 3, premio: { caixotas: 60, itens: { caixa_comum: 3 } } },
  { n: 6, premio: { caixotas: 100, itens: { pocao_grande: 2, caixa_comum: 3 } } },
  { n: 12, premio: { caixotas: 200, itens: { caixa_arcana: 2, reanimador: 1 } } },
  { n: 18, premio: { caixotas: 300, itens: { caixa_arcana: 3, elixir: 1 } } },
  { n: 24, premio: { caixotas: 500, itens: { caixa_soberana: 1, pergaminho_supremo: 1 } } },
  // 1.16: são 96 espécies (45 em cada ilha e os seis lendários)
  { n: 36, premio: { caixotas: 700, itens: { caixa_soberana: 1, elixir: 2 } } },
  { n: 48, premio: { caixotas: 900, itens: { caixa_soberana: 2, pergaminho_supremo: 1 } } },
  { n: 60, premio: { caixotas: 1200, itens: { caixa_soberana: 2, elixir: 3 } } },
  { n: 75, premio: { caixotas: 1600, itens: { caixa_soberana: 3, pergaminho_supremo: 1 } } },
  { n: 90, premio: { caixotas: 2500, itens: { caixa_soberana: 5, pergaminho_supremo: 2 } } },
];
// Como cada jeito (content/encontros.js) aparece na ficha da espécie
export const COMPORTAMENTO = {
  foge: 'Arisco: quando percebe o lumeiro, corre para longe. Chegue devagar, por trás.',
  persegue: 'Bravo: quando percebe o lumeiro, vem para cima.',
  dorme: 'Dorminhoco: costuma ser encontrado dormindo e não foge.',
  grupo: 'Sociável: anda em grupos de dois ou três.',
  normal: 'Tranquilo: passeia pela região sem ligar para quem passa.',
};
