// Tarefas do dia (1.19): três por dia, curtas, sorteadas com o dia e a conta. O prêmio cai sozinho quando a tarefa termina; as três juntas pagam um extra.
// tipo: o que conta (a Sessao chama `tarefa(tipo, ...)`) · n: quantas vezes · peso: quanto vale em relação às outras
export const TAREFAS = [
  { id: 'vencer3', tipo: 'vencer', n: 3, peso: 1, txt: 'Vença 3 batalhas', icone: 'espada' }, { id: 'vencer6', tipo: 'vencer', n: 6, peso: 1.6, txt: 'Vença 6 batalhas', icone: 'espada' },
  { id: 'capturar1', tipo: 'capturar', n: 1, peso: 0.9, txt: 'Capture uma criatura', icone: 'caixa' }, { id: 'capturar3', tipo: 'capturar', n: 3, peso: 1.6, txt: 'Capture 3 criaturas', icone: 'caixa' },
  { id: 'carinho2', tipo: 'carinho', n: 2, peso: 0.7, txt: 'Dê atenção ao seu companheiro 2 vezes', icone: 'coracao' }, { id: 'bau1', tipo: 'bau', n: 1, peso: 1, txt: 'Abra um baú do dia', icone: 'mochila' },
  { id: 'regioes2', tipo: 'regiao', n: 2, peso: 0.7, txt: 'Vá à cidade e aos Campos', icone: 'mapa' }, { id: 'lider2', tipo: 'lider', n: 2, peso: 0.8, txt: 'Vença 2 vezes com líderes diferentes', icone: 'troca' },
];
export const DIARIAS = { quantas: 3, premio: (nivel, peso) => Math.round((10 + nivel * 2) * peso / 5) * 5, extra: nivel => Math.round((15 + nivel * 3) / 5) * 5 };
