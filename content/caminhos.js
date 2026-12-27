// Caminhos (1.20): montaria (nadar e voar) e obstáculos que as criaturas tiram da frente. Só dados.
// 0.10.0: sem portais. Quem quer chegar rápido vai nadando ou voando; quem não quer, chega a pé.
// alcance: a quantos tiles o servidor aceita o pedido (a posição chega com atraso)
// Montado na criatura: só as espécies com `montaria` (content/dados.js), a partir da segunda fase.
export const MONTARIA = {
  nadar: { nome: 'Nadar', jeito: 'nada', icone: 'onda', cor: '#5db4ff', vel: 88, falta: 'Traga no time um Vizu já evoluído, ou outra criatura que nade.' },
  voar: { nome: 'Voar', jeito: 'voa', icone: 'asa', cor: '#b9c8ff', vel: 116, falta: 'Traga no time um Dalquo já evoluído, ou outra criatura que voe.' },
};
// Obstáculos: fecham um atalho curto. Voltam no dia seguinte. hab: content/exploracao.js
export const OBSTACULO = { alcance: 5, porTipo: 1, tipos: { rachada: 'terra', espinheiro: 'fogo' }, verbo: { rachada: 'Quebrar', espinheiro: 'Queimar' }, premio: nivel => 4 + Math.round(nivel / 2) };
