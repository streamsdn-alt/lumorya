// Caminhos (1.20): portais, montaria (nadar e voar) e obstáculos que as criaturas tiram da frente. Só dados.
// Um portal por região. Ele só acende quando o jogador chega até ele, e só leva de um portal aceso a outro, na mesma ilha.
export const PORTAL = { alcance: 5, acende: 2.2 };   // alcance: a quantos tiles dele o servidor aceita o pedido (a posição chega com atraso) · acende: a quantos tiles ele acende sozinho
// Montado na criatura: só as espécies com `montaria` (content/dados.js), a partir da segunda fase.
export const MONTARIA = {
  nadar: { nome: 'Nadar', jeito: 'nada', icone: 'onda', cor: '#5db4ff', vel: 88, falta: 'Traga no time um Vizu já evoluído, ou outra criatura que nade.' },
  voar: { nome: 'Voar', jeito: 'voa', icone: 'asa', cor: '#b9c8ff', vel: 116, falta: 'Traga no time um Dalquo já evoluído, ou outra criatura que voe.' },
};
// Obstáculos: fecham um atalho curto. Voltam no dia seguinte. hab: content/exploracao.js
export const OBSTACULO = { porTipo: 1, tipos: { rachada: 'terra', espinheiro: 'fogo' }, verbo: { rachada: 'Quebrar', espinheiro: 'Queimar' }, premio: nivel => 4 + Math.round(nivel / 2) };
