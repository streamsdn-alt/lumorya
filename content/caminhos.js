// Caminhos (1.20): montaria (nadar e voar) e obstáculos que as criaturas tiram da frente. Só dados.
// 0.10.0: sem portais. Quem quer chegar rápido vai nadando ou voando; quem não quer, chega a pé.
// alcance: a quantos tiles o servidor aceita o pedido (a posição chega com atraso)
// Montado na criatura: só as espécies com `montaria` (content/dados.js), a partir da segunda fase.
// a pé, em pixels por segundo (0.20.0: 78 parecia corrida). embalo: segundos até chegar ao passo cheio
export const A_PE = { vel: 66, embalo: 0.16 };
// ausente: segundos sem mexer em nada até cochilar · silencio: segundos sem notícia da página até o servidor avisar os outros
export const AUSENTE = { depois: 75, silencio: 6 };
// 0.20.0: o companheiro solto. longe: distância atrás do dono andando · espera: segundos parado até sair passeando · raio: até onde vai · vel: pixels por segundo · volta: pressa para alcançar o dono
// 0.26.0: o que o companheiro faz por conta própria quando você para (client/mundo/reacao.js). Distâncias: agua em tiles, perto em pixels; tempos em segundos
export const REACAO = { espera: 3, folga: 6, agua: 4, perto: 70, sono: 16, dura: { bebe: 5, treme: 6, alegre: 4, brinca: 5 } };
export const PASSEIO = { longe: 25, espera: 1.6, raio: [20, 38], vel: 24, volta: 130, pausa: [0.8, 3.2], jeito: { agitado: [1.7, 0.3], brincalhao: [1.5, 0.4], curioso: [1.1, 0.7], independente: [1.2, 1], calmo: [0.7, 1.8], timido: [0.8, 1.4], leal: [0.8, 1.6] } };
export const MONTARIA = {
  nadar: { nome: 'Nadar', jeito: 'nada', icone: 'onda', cor: '#5db4ff', vel: 88, falta: 'Traga no time um Vizu já evoluído, ou outra criatura que nade.' },
  voar: { nome: 'Voar', jeito: 'voa', icone: 'asa', cor: '#b9c8ff', vel: 116, falta: 'Traga no time um Dalquo já evoluído, ou outra criatura que voe.' },
};
// Obstáculos: fecham um atalho curto. Voltam no dia seguinte. hab: content/exploracao.js
export const OBSTACULO = { alcance: 5, porTipo: 1, tipos: { rachada: 'terra', espinheiro: 'fogo' }, verbo: { rachada: 'Quebrar', espinheiro: 'Queimar' }, premio: nivel => 4 + Math.round(nivel / 2) };
