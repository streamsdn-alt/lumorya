// Os números do 2.5D: câmera, luz, qualidade e brilho. Só desenho: nada aqui muda regra, sorteio ou progresso.
export const CAMERA = {
  fov: 26, inclina: 0.74, emPe: 1.22,                    // inclina: em radianos, acima do horizonte · emPe: o que fica em pé estica um pouco, para não parecer achatado
  suave: 2.2,                                            // quanto maior, mais depressa a câmera chega na distância pedida
  jogo: { normal: 1, conversa: 1.16, correndo: 0.95, montado: 0.9, voando: 0.84, chefe: 0.9, viagem: 0.86, bonde: 0.92, porta: 1.32, sala: 1.12 },   // multiplica o zoom escolhido em Opções; acima de 1 aproxima
};
export const LUZ3 = {
  dia: { ceu: ['#dcefff', '#8a9a6a', 1.5], sol: ['#fff1d6', 2.6] }, noite: { ceu: ['#bcc6ff', '#9094c8', 2.3], sol: ['#a9bcff', 1.0] }, tarde: { ceu: ['#ffd9b8', '#8a7a6a', 1.4], sol: ['#ffb070', 2.5] },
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
// A cor de cada lugar conta o que se sente ali. luz: tinge o que está claro · sombra: tinge o que está escuro (0 a 255) · ar: a cor da poeira de luz que passa perto da câmera · sobe: ela sobe (+) ou cai (−) · nuvem: sombra das nuvens no chão
// dourado: esperança e casa · verde: cuidado · azul: memória · vermelho: coragem · rosa: vínculo · violeta: perda. A cor nunca avisa nada sozinha: todo aviso continua tendo texto ou desenho.
export const SENTIMENTO = {
  vila: { nome: 'casa', luz: [1, 0.985, 0.95], sombra: [10, 5, 16], ar: '#ffd98a', sobe: 0.12, nuvem: 0.16 },
  campo: { nome: 'esperança', luz: [1, 0.98, 0.9], sombra: [14, 6, 12], ar: '#ffcf5a', sobe: 0.15, nuvem: 0.22 },
  bosque: { nome: 'cuidado', luz: [0.94, 1, 0.93], sombra: [2, 12, 14], ar: '#b8f27a', sobe: 0.2, nuvem: 0.3 },
  lago: { nome: 'memória', luz: [0.93, 0.98, 1], sombra: [4, 8, 24], ar: '#a8dcff', sobe: 0.1, nuvem: 0.2 },
  vulcao: { nome: 'coragem', luz: [1, 0.94, 0.9], sombra: [22, 4, 10], ar: '#ff8a4c', sobe: 0.9, nuvem: 0 },
  vitral: { nome: 'vínculo', luz: [1, 0.96, 0.98], sombra: [14, 4, 20], ar: '#ffb0d8', sobe: 0.12, nuvem: 0.16 },
  canion: { nome: 'esperança', luz: [1, 0.96, 0.88], sombra: [18, 6, 14], ar: '#ffc46b', sobe: 0.25, nuvem: 0.18 },
  pico: { nome: 'memória', luz: [0.95, 0.98, 1], sombra: [6, 8, 26], ar: '#eaffff', sobe: -0.3, nuvem: 0.2 },
  ruinas: { nome: 'perda', luz: [0.97, 0.94, 1], sombra: [14, 4, 30], ar: '#dcb8ff', sobe: 0.14, nuvem: 0.24 },
  ruinas2: { nome: 'perda', luz: [0.95, 0.92, 1], sombra: [16, 4, 34], ar: '#c79aff', sobe: 0.14, nuvem: 0.28 },
  cais: { nome: 'casa', luz: [1, 0.985, 0.95], sombra: [8, 6, 18], ar: '#ffe6b0', sobe: 0.1, nuvem: 0.18 },
  altar: { nome: 'vínculo', luz: [1, 0.97, 0.99], sombra: [12, 6, 24], ar: '#ffe9ff', sobe: 0.3, nuvem: 0.1 },
  fenda: { nome: 'perda', luz: [0.93, 0.9, 1], sombra: [20, 4, 40], ar: '#b98cff', sobe: 0.5, nuvem: 0 },
  cais_fenda: { nome: 'perda', luz: [0.96, 0.92, 0.98], sombra: [20, 6, 34], ar: '#ffc98a', sobe: 0.4, nuvem: 0 },
};
// A região que ainda não recebeu a Fagulha de volta fica com a cor adormecida ao longe; quando recebe, a cor se espalha a partir de você. calma: quanto ela perde · onda: segundos até cobrir tudo
export const ADORMECIDA = { calma: 0.2, onda: 4.5, alcance: 46 };
// 0.33.0: a torre do Farol em corte. raio, coluna, degrau e trilha: distâncias do meio, em tiles · andar: quanto sobe numa volta · inicio e fim: ângulos, em radianos · sobe e desce: segundos · olho: a câmera acima do horizonte · atras: a distância da criatura
export const TORRE3 = { raio: 3.78, parede: 0.62, coluna: 0.54, degrau: 2.55, trilha: 1.75, andar: 4.2, degraus: 18, espessura: 0.27, corrimao: 0.72, janelas: 5, inicio: 0, fim: Math.PI * 3.1, teto: 0, parte: 9, vista: 11, olho: 0.3, sobe: 4.6, desce: 3.2, atras: 1.25 };
export const AR3 = { pontos: 34, brilho: 0.5 };
