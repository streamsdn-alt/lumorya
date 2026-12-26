// Caminhos (1.20): portais, montaria (nadar e voar) e obstáculos que as criaturas tiram da frente. Só dados.
// Um portal por região. Ele só acende quando o jogador chega até ele, e só leva de um portal aceso a outro, na mesma ilha.
export const PORTAL = { alcance: 5, acende: 2.2 };   // alcance: a quantos tiles dele o servidor aceita o pedido (a posição chega com atraso) · acende: a quantos tiles ele acende sozinho
// Montado na criatura: quem é de Água nada, quem é de Vento voa. Vale um segundo tipo também.
export const MONTARIA = {
  nadar: { nome: 'Nadar', el: 'agua', icone: 'onda', cor: '#5db4ff', vel: 88, falta: 'Traga no time uma criatura de Água acordada.' },
  voar: { nome: 'Voar', el: 'vento', icone: 'asa', cor: '#b9c8ff', vel: 116, falta: 'Traga no time uma criatura de Vento acordada.' },
};
// Obstáculos: fecham um atalho curto. Voltam no dia seguinte. hab: content/exploracao.js
export const OBSTACULO = { porTipo: 1, tipos: { rachada: 'terra', espinheiro: 'fogo' }, verbo: { rachada: 'Quebrar', espinheiro: 'Queimar' }, premio: nivel => Math.round((8 + nivel) / 5) * 5 };
