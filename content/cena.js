// Os números do 2.5D: câmera, luz, qualidade e brilho. Só desenho: nada aqui muda regra, sorteio ou progresso.
export const CAMERA = {
  fov: 26, inclina: 0.74, emPe: 1.22,                    // inclina: em radianos, acima do horizonte · emPe: o que fica em pé estica um pouco, para não parecer achatado
  suave: 2.2,                                            // quanto maior, mais depressa a câmera chega na distância pedida
  jogo: { normal: 1, conversa: 1.16, correndo: 0.95, montado: 0.9, voando: 0.84, chefe: 0.9, viagem: 0.86, porta: 1.32, sala: 1.12 },   // multiplica o zoom escolhido em Opções; acima de 1 aproxima
};
export const LUZ3 = {
  dia: { ceu: ['#dcefff', '#8a9a6a', 1.5], sol: ['#fff1d6', 2.6] }, noite: { ceu: ['#b9c4ff', '#8a8ec0', 2.05], sol: ['#a9bcff', 1.0] }, tarde: { ceu: ['#ffd9b8', '#8a7a6a', 1.4], sol: ['#ffb070', 2.5] },
  sala: { ceu: ['#fff3e2', '#a8927c', 2.1], sol: ['#ffe9c8', 1.5] }, caverna: { ceu: ['#c4c8ff', '#5a5480', 1.7], sol: ['#d8d4ff', 1.1] },
  fundo: { dia: '#9ccfe8', noite: '#2a3a78', sala: '#140d1f' },
};
// do melhor para o mais leve. O jogo desce um degrau sozinho quando o aparelho não dá conta, e nunca sobe durante a partida.
export const QUALIDADE = [{ densidade: 2, sombra: 2048, brilho: true }, { densidade: 1.5, sombra: 1024, brilho: true }, { densidade: 1.25, sombra: 1024, brilho: false }, { densidade: 1, sombra: 0, brilho: false }];
export const BRILHO3 = { corte: 1.0, forca: 0.55, contraste: 1.05, cor: 1.08, vinheta: 0.16 };
// a cor nasce da luz: perto de você (raio, em tiles) e de tudo que brilha ela é cheia; longe, ela se acalma e puxa para o violeta. calma: quanto, de 0 a 1
export const COR_VIVA = { raio: 7.5, dia: 0.16, noite: 0.42, sala: 0 };
export const AGUA3 = { fundo: 0.24, onda: 0.055 };        // fundo: a água fica um degrau abaixo da margem, em tiles
// A batalha em 2.5D. horizonte e pe: onde o chão some e onde o fundo fica de pé (em distâncias entre as duas criaturas) · lados: quanto as beiradas vêm para a frente
// lado, alto, perto: até onde a câmera anda · passeio: o balanço quando ninguém ataca · sombra: para onde a sombra cai
export const ARENA3 = { horizonte: 2.6, pe: 0.62, lados: 0.16, lado: 0.16, alto: 0.1, perto: 0.16, suave: 3.2, passeio: 0.3, sombra: [0.42, 0.34] };
