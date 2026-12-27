// Coleção (1.12): marcos de completude e textos de comportamento. Quem paga os marcos é a Sessao (engine/sessao.js, premioBestiario).
// n = espécies registradas. Cada marco paga uma vez só.
export const MARCOS_BESTIARIO = [
  { n: 3, premio: { caixotas: 30, itens: { caixa_comum: 3 } } },
  { n: 6, premio: { caixotas: 60, itens: { pocao_grande: 1, fragmento: 3 } } },
  { n: 10, premio: { caixotas: 120, itens: { caixa_arcana: 2, reanimador: 1 } } },
  { n: 14, premio: { caixotas: 200, itens: { caixa_arcana: 3, fragmento: 6 } } },
  { n: 17, premio: { caixotas: 400, itens: { caixa_soberana: 1, elixir: 1 } } },
  { n: 21, premio: { caixotas: 500, itens: { caixa_arcana: 4, fragmento: 8 } } },
  { n: 24, premio: { caixotas: 700, itens: { caixa_soberana: 2, elixir: 1 } } },
  { n: 30, premio: { caixotas: 900, itens: { caixa_arcana: 6, fragmento: 10 } } },
  { n: 36, premio: { caixotas: 1200, itens: { caixa_soberana: 2, elixir: 2 } } },
  { n: 44, premio: { caixotas: 2000, itens: { caixa_soberana: 4, fragmento: 20 } } },
  { n: 52, premio: { caixotas: 3000, itens: { caixa_soberana: 4, elixir: 3 } } },
  { n: 60, premio: { caixotas: 5000, itens: { caixa_soberana: 6, fragmento: 30 } } },
  { n: 70, premio: { caixotas: 9000, itens: { caixa_soberana: 10, selo: 1 } } },
];
// Como cada jeito (content/encontros.js) aparece na ficha da espécie
export const COMPORTAMENTO = {
  foge: 'Arisco: quando percebe o lumeiro, corre para longe. Chegue devagar, por trás.',
  persegue: 'Bravo: quando percebe o lumeiro, vem para cima.',
  dorme: 'Dorminhoco: costuma ser encontrado dormindo e não foge.',
  grupo: 'Sociável: anda em grupos de dois ou três.',
  normal: 'Tranquilo: passeia pela região sem ligar para quem passa.',
};
