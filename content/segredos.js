// Baús, chefes selvagens, a passagem secreta da Yurzo e o Cavaleiro das Cinzas.
// As posições são sorteadas pelo gerador do mundo (sempre as mesmas para a mesma semente), dentro da região indicada.
export const BAUS = [
  { id: 'b_campo1', lugar: 1, regiao: 'campo', itens: { pocao: 2, caixa_comum: 2 }, caixotas: 40 },
  { id: 'b_campo2', lugar: 2, regiao: 'campo', itens: { remedio: 1, caixa_comum: 1 }, caixotas: 30 },
  { id: 'b_bosque1', lugar: 5, regiao: 'bosque', itens: { pocao: 3, pergaminho_vital: 1 }, caixotas: 60 },
  { id: 'b_bosque2', lugar: 24, regiao: 'bosque', itens: { caixa_arcana: 1 }, caixotas: 50 },
  { id: 'b_lago1', lugar: 9, regiao: 'lago', itens: { pocao_grande: 2, remedio: 1 }, caixotas: 80 },
  { id: 'b_lago2', lugar: 10, regiao: 'lago', itens: { caixa_comum: 4, essencia: 1 }, caixotas: 70 },
  { id: 'b_pedreira1', lugar: 12, regiao: 'pedreira', itens: { caixa_arcana: 1, pergaminho_defensivo: 1 }, caixotas: 110 },
  { id: 'b_pedreira2', lugar: 25, regiao: 'pedreira', itens: { caixa_arcana: 2, reanimador: 1 }, caixotas: 100 },
  { id: 'b_vulcao1', lugar: 15, regiao: 'vulcao', itens: { pedra_fogo: 1, pocao_grande: 2 }, caixotas: 150 },
  { id: 'b_vulcao2', lugar: 26, regiao: 'vulcao', itens: { pergaminho_ofensivo: 1, caixa_arcana: 2 }, caixotas: 140 },
  { id: 'b_pico1', lugar: 18, regiao: 'pico', itens: { pergaminho_elemental: 1, elixir: 1 }, caixotas: 190 },
  { id: 'b_pico2', lugar: 27, regiao: 'pico', itens: { pergaminho_elemental: 1, reanimador: 2 }, caixotas: 180 },
  { id: 'b_ruinas1', lugar: 21, regiao: 'ruinas', itens: { caixa_soberana: 1 }, caixotas: 260 },
  { id: 'b_ruinas2', lugar: 22, regiao: 'ruinas', itens: { pergaminho_supremo: 1, elixir: 2 }, caixotas: 300 },
];
// Ilha do Vitral (1.16): dois baús por região, com o que a ilha pede (pilhas boas, elixires e pedras)
export const BAUS2 = [
  { id: 'b_praia1', lugar: 1, regiao: 'praia', itens: { pocao_grande: 3, caixa_arcana: 2 }, caixotas: 150 },
  { id: 'b_praia2', lugar: 25, regiao: 'praia', itens: { reanimador: 2, essencia: 2 }, caixotas: 140 },
  { id: 'b_mangue1', lugar: 5, regiao: 'mangue', itens: { caixa_arcana: 2, elixir: 1 }, caixotas: 180 },
  { id: 'b_mangue2', regiao: 'mangue', itens: { caixa_arcana: 3 }, caixotas: 170 },
  { id: 'b_bambuzal1', lugar: 9, regiao: 'bambuzal', itens: { pergaminho_ofensivo: 1, pocao_grande: 3 }, caixotas: 210 },
  { id: 'b_bambuzal2', lugar: 11, regiao: 'bambuzal', itens: { pergaminho_ofensivo: 1, reanimador: 2 }, caixotas: 200 },
  { id: 'b_dunas1', lugar: 13, regiao: 'dunas', itens: { pedra_fogo: 1, elixir: 2 }, caixotas: 240 },
  { id: 'b_dunas2', lugar: 14, regiao: 'dunas', itens: { caixa_soberana: 1 }, caixotas: 230 },
  { id: 'b_turbinas1', lugar: 15, regiao: 'turbinas', itens: { caixa_arcana: 2, pergaminho_elemental: 1 }, caixotas: 270 },
  { id: 'b_turbinas2', lugar: 17, regiao: 'turbinas', itens: { caixa_arcana: 4, elixir: 1 }, caixotas: 260 },
  { id: 'b_sucata1', lugar: 20, regiao: 'sucata', itens: { pergaminho_defensivo: 2, reanimador: 3 }, caixotas: 320 },
  { id: 'b_sucata2', lugar: 28, regiao: 'sucata', itens: { caixa_soberana: 1, reanimador: 2 }, caixotas: 310 },
  { id: 'b_baia1', lugar: 21, regiao: 'baia', itens: { pedra_agua: 1, elixir: 2 }, caixotas: 380 },
  { id: 'b_baia2', lugar: 24, regiao: 'baia', itens: { caixa_soberana: 2, pergaminho_supremo: 1 }, caixotas: 400 },
];
// 2.0: os lugares difíceis das plantas novas (nadando, voando, abrindo uma toca ou na maré baixa). Ficam fora das conquistas de antes.
export const BAUS_ESPECIAIS = [
  { id: 'e1_3', lugar: 3, especial: true, regiao: 'campo', itens: { pocao: 2, petisco: 2 }, caixotas: 45 },
  { id: 'e1_4', lugar: 4, especial: true, regiao: 'campo', itens: { caixa_comum: 3 }, caixotas: 45 },
  { id: 'e1_7', lugar: 7, especial: true, regiao: 'bosque', itens: { caixa_comum: 2, essencia: 1 }, caixotas: 65 },
  { id: 'e1_8', lugar: 8, especial: true, regiao: 'lago', itens: { caixa_arcana: 1 }, caixotas: 80 },
  { id: 'e1_11', lugar: 11, especial: true, regiao: 'lago', itens: { pocao_grande: 1, petisco: 2 }, caixotas: 75 },
  { id: 'e1_13', lugar: 13, especial: true, regiao: 'pedreira', itens: { reanimador: 1, essencia: 1 }, caixotas: 110 },
  { id: 'e1_14', lugar: 14, especial: true, regiao: 'pedreira', itens: { caixa_arcana: 1 }, caixotas: 110 },
  { id: 'e1_16', lugar: 16, especial: true, regiao: 'vulcao', itens: { caixa_arcana: 1, elixir: 1 }, caixotas: 150 },
  { id: 'e1_17', lugar: 17, especial: true, regiao: 'vulcao', itens: { pergaminho_ofensivo: 1 }, caixotas: 150 },
  { id: 'e1_19', lugar: 19, especial: true, regiao: 'pico', itens: { caixa_arcana: 2 }, caixotas: 185 },
  { id: 'e1_20', lugar: 20, especial: true, regiao: 'pico', itens: { elixir: 1, reanimador: 1 }, caixotas: 185 },
  { id: 'e1_28', lugar: 28, especial: true, regiao: 'ruinas', itens: { caixa_arcana: 2, elixir: 1 }, caixotas: 240 },
  { id: 'e1_23', lugar: 23, especial: true, regiao: 'ruinas', itens: { pergaminho_elemental: 1 }, caixotas: 250 },
];
export const BAUS_ESPECIAIS2 = [
  { id: 'e2_3', lugar: 3, especial: true, regiao: 'mangue', itens: { caixa_arcana: 1, essencia: 1 }, caixotas: 150 },
  { id: 'e2_4', lugar: 4, especial: true, regiao: 'praia', itens: { pocao_grande: 2, caixa_arcana: 1 }, caixotas: 140 },
  { id: 'e2_6', lugar: 6, especial: true, regiao: 'mangue', itens: { elixir: 1 }, caixotas: 165 },
  { id: 'e2_7', lugar: 7, especial: true, regiao: 'mangue', itens: { caixa_arcana: 2 }, caixotas: 165 },
  { id: 'e2_10', lugar: 10, especial: true, regiao: 'bambuzal', itens: { essencia: 2, elixir: 1 }, caixotas: 200 },
  { id: 'e2_12', lugar: 12, especial: true, regiao: 'dunas', itens: { pergaminho_vital: 1, elixir: 1 }, caixotas: 220 },
  { id: 'e2_16', lugar: 16, especial: true, regiao: 'turbinas', itens: { caixa_arcana: 2 }, caixotas: 250 },
  { id: 'e2_27', lugar: 27, especial: true, regiao: 'turbinas', itens: { reanimador: 2, elixir: 1 }, caixotas: 250 },
  { id: 'e2_22', lugar: 22, especial: true, regiao: 'baia', itens: { pergaminho_elemental: 1 }, caixotas: 340 },
  { id: 'e2_23', lugar: 23, especial: true, regiao: 'baia', itens: { caixa_soberana: 1 }, caixotas: 340 },
];
export const TODOS_BAUS = [...BAUS, ...BAUS2, ...BAUS_ESPECIAIS, ...BAUS_ESPECIAIS2];
// Pontos de descanso: fogueiras nas regiões avançadas, que devolvem metade da vida ao time, com intervalo (FOGUEIRA, em content/regras.js).
export const DESCANSOS = ['pedreira', 'vulcao', 'pico', 'ruinas'].map(r => ({ id: 'd_' + r, regiao: r }));
export const DESCANSOS2 = ['mangue', 'bambuzal', 'dunas', 'turbinas', 'sucata', 'baia'].map(r => ({ id: 'd_' + r, regiao: r }));
export const TODOS_DESCANSOS = [...DESCANSOS, ...DESCANSOS2];
// Bosses: não ficam mais em pontos fixos. Cada região tem de 3 a 4 possíveis; quem guarda o mundo sorteia qual aparece, onde e quando
// (engine/vivo.js). São criaturas reforçadas, com muita vida; a captura é depois da vitória (CACA). A vida NÃO muda com o número de jogadores.
const B = (id, nome, sp, est, lv) => ({ id, nome, sp, est, lv });
const BOSSES1 = {
  campo: [B('c_campo', 'Rei dos Campos', 'brotto', 1, 7), B('c_campo2', 'Vendaval dos Campos', 'plumin', 1, 7), B('c_campo3', 'Nuvem Gorda', 'nimbu', 1, 8)],
  bosque: [B('c_bosque', 'Ancião da Floresta', 'esporim', 1, 11), B('c_bosque2', 'Casco Antigo', 'tortuga', 1, 11), B('c_bosque3', 'Vulto da Mata', 'umbri', 1, 12), B('c_bosque4', 'Raiz Mãe', 'brotto', 2, 12)],
  lago: [B('c_lago', 'Senhora do Lago', 'gotal', 2, 15), B('c_lago2', 'Bolha Gigante', 'borbul', 2, 15), B('c_lago3', 'Oito Braços', 'polpim', 2, 16), B('c_lago4', 'Luz do Fundo', 'lumaris', 1, 15)],
  pedreira: [B('c_pedreira', 'Colosso da Serra', 'ferrito', 2, 19), B('c_pedreira2', 'Trovão Antigo', 'raiuki', 2, 20), B('c_pedreira3', 'Rocha Viva', 'seixim', 2, 19), B('c_pedreira4', 'Rei dos Espinhos', 'cactim', 2, 19)],
  vulcao: [B('c_vulcao', 'Fúria do Vulcão', 'brasquito', 2, 23), B('c_vulcao2', 'Fagulha Mãe', 'chispim', 2, 23), B('c_vulcao3', 'Fumaça Viva', 'fumix', 2, 24), B('c_vulcao4', 'Asa de Brasa', 'drakim', 2, 24)],
  pico: [B('c_pico', 'Guardião do Pico', 'nevim', 2, 26), B('c_pico2', 'Coração de Gelo', 'cristil', 2, 27), B('c_pico3', 'Estalo do Cume', 'estal', 2, 26)],
  ruinas: [B('c_ruinas', 'Sombra das Ruínas', 'umbri', 2, 30), B('c_ruinas2', 'Sentinela de Ferro', 'ferrito', 2, 30), B('c_ruinas3', 'Farol do Breu', 'lumaris', 2, 30), B('c_ruinas4', 'Névoa Antiga', 'fumix', 2, 30)],
};
// Ilha do Vitral: a mesma escada da Ilha do Farol (a ilha recomeça do nível 1)
const BOSSES2 = {
  praia: [B('c_praia', 'Punho da Maré', 'soquim', 1, 7), B('c_praia2', 'Fortaleza de Areia', 'castelim', 1, 7), B('c_praia3', 'Mãe das Focas', 'foquim', 1, 8)],
  mangue: [B('c_mangue', 'Raiz Velha', 'manguim', 1, 11), B('c_mangue2', 'Sapo Campeão', 'sumbo', 1, 11), B('c_mangue3', 'Fio Vivo', 'enguim', 1, 12)],
  bambuzal: [B('c_bambuzal', 'Mestre do Bastão', 'bambim', 2, 15), B('c_bambuzal2', 'Foice Verde', 'louvim', 2, 16), B('c_bambuzal3', 'Vento Miúdo', 'brisim', 2, 15)],
  dunas: [B('c_dunas', 'Bola de Titânio', 'tatuco', 2, 19), B('c_dunas2', 'Sol a Pino', 'solim', 2, 20), B('c_dunas3', 'Castelo Andante', 'castelim', 2, 19)],
  turbinas: [B('c_turbinas', 'Asa Larga', 'albim', 2, 23), B('c_turbinas2', 'Bateria Mãe', 'pilhim', 2, 23), B('c_turbinas3', 'Rabiola Grande', 'pipim', 2, 24)],
  sucata: [B('c_sucata', 'Titã de Lata', 'latinha', 2, 26), B('c_sucata2', 'Máquina Velha', 'grenim', 2, 27), B('c_sucata3', 'Couraça Antiga', 'tatuco', 2, 26)],
  baia: [B('c_baia', 'Alma do Naufrágio', 'ancorim', 2, 30), B('c_baia2', 'Luz dos Afogados', 'velim', 2, 30), B('c_baia3', 'Recife Antigo', 'coralim', 2, 30), B('c_baia4', 'Sombra de Penas', 'corvim', 2, 30)],
};
export const BOSSES = { ...BOSSES1, ...BOSSES2 };
// Os sete chefes de antes (um por região da Ilha do Farol): continuam valendo para a conquista e para guardar os lugares antigos do mapa.
export const CHEFES = Object.entries(BOSSES1).map(([regiao, l]) => ({ ...l[0], regiao }));
// Regras dos bosses. Tempos em minutos. moedas = multiplicador sobre a vitória comum de boss.
export const BOSS = {
  vida: 2.6, forca: 1.15, ia: 2, max: 2, intervalo: [20, 40], dura: 15, primeiro: [2, 6], shiny: 0.05, longe: 12, moedas: 1.6,
  drops: { arcana: [1, 1], pedra: 0.15, raro: 0.25, soberana: 0.08, supremo: 0.03, ovo: 0.05 },
  completosPorDia: 3,   // prêmio completo só nos 3 primeiros bosses do dia; depois, só ouro e XP
  garantia: 10,         // depois de 10 bosses com prêmio completo sem Pilha de Ouro, a próxima é garantida
  ovo: { vitorias: 10, shiny: 0.10, max: 3 },   // o ovo choca depois de 10 vitórias e dá a forma 1; a Yurzo nunca vem em ovo
};
// 1.21: captura de boss. Cada participante, por sua conta, tem algumas tentativas com as próprias pilhas depois da vitória.
// chance por pilha (a mesma para todo boss) · ajuda: parte das moedas para quem feriu e não deu o golpe final · a Yurzo e os lendários ficam de fora
export const CACA = { tentativas: 3, minutos: 15, max: 3, chance: { comum: 0.08, arcana: 0.18, soberana: 0.4 }, ajuda: 0.5 };
export const CHEFE = BOSS;   // nome antigo
// Emblemas: um por região, na primeira vitória contra um boss dali. Aparecem na casa do lumeiro; os sete dão um título e um boné exclusivo.
export const EMBLEMAS = { campo: 'Emblema da Relva', bosque: 'Emblema da Folha', lago: 'Emblema da Onda', pedreira: 'Emblema do Trovão', vulcao: 'Emblema da Brasa', pico: 'Emblema da Neve', ruinas: 'Emblema do Breu' };
export const TITULO_EMBLEMAS = 'Guardião das Sete Regiões';
// Ilha do Vitral: mais sete emblemas, com título próprio. Os sete de antes (e o boné que eles dão) não mudam.
export const EMBLEMAS2 = { praia: 'Emblema da Concha', mangue: 'Emblema da Raiz', bambuzal: 'Emblema do Punho', dunas: 'Emblema do Sol', turbinas: 'Emblema do Vento', sucata: 'Emblema da Engrenagem', baia: 'Emblema da Âncora' };
export const TITULO_EMBLEMAS2 = 'Guardião do Vitral';
export const TODOS_EMBLEMAS = { ...EMBLEMAS, ...EMBLEMAS2 };
// O que muda de um dia para o outro, sorteado com o dia e o id do mundo (amigos no mesmo mundo veem a mesma coisa).
export const VIVO = {
  bausDia: [3, 5],   // baús pequenos por dia, além dos 14 únicos
  emAlta: 3,         // a espécie em alta de cada região aparece 3 vezes mais
  jeito: 0.6,        // chance de um selvagem seguir o jeito da espécie (fugir, perseguir, dormir, andar em grupo)
  eventos: { janelaMin: 120, chance: 0.75, pesos: { enxame: 0.45, mercador: 0.35, shiny: 0.2 },
    enxame: { dura: 15, parte: 0.7, seguidos: 3 }, shiny: { dura: 10, chance: 0.03 },
    mercador: { dura: 20, ofertas: 3, precos: { pedra_fogo: 800, pedra_agua: 800, pedra_terra: 800, pedra_ar: 800, pergaminho_ofensivo: 260, pergaminho_defensivo: 260, pergaminho_vital: 260, pergaminho_elemental: 600, elixir: 196, reanimador: 105, pocao_grande: 77, essencia: 63 } } },
};
// Passagem secreta no Vulcão Rubro: uma fenda. A Yurzo aparece em poucas visitas (uma tentativa por dia).
export const PASSAGEM = { id: 'fenda', regiao: 'vulcao', chance: 0.12, nivel: [18, 22] };
// Cavaleiro das Cinzas: em 1 de cada 3 dias aparece em uma região aberta ao jogador. Desafio opcional e secreto.
export const CAVALEIRO = { id: 'cavaleiro', nome: 'Cavaleiro das Cinzas', entrada: 'O motor ronca.', umDiaEm: 3, regioes: ['bosque', 'lago', 'pedreira', 'vulcao', 'pico', 'ruinas'], ia: 2,
  time: [['fumix', 0, 2], ['brasquito', 0, 2], ['chispim', 0, 2], ['drakim', 1, 2]],   // [espécie, níveis acima do melhor do jogador, estágio]
  premio: { caixotas: 1000, itens: { caixa_soberana: 1 } } };
// Dia e noite: um dia de jogo dura 24 minutos reais. À noite alguns selvagens aparecem mais.
export const CICLO = { minutosPorDia: 24, noite: [0.75, 0.25] };   // noite: quando o céu escurece. 1.16: quem aparece em cada hora é decidido pelo período da espécie (content/regras.js, PERIODOS), não mais por um peso noturno
// O que o gerador do mundo esconde em cada mapa (engine/mundo.js)
export const SEGREDOS = {
  ilha1: { baus: [...BAUS, ...BAUS_ESPECIAIS], chefes: CHEFES, passagem: PASSAGEM, descansos: DESCANSOS, cavaleiro: CAVALEIRO.regioes },
  ilha2: { baus: [...BAUS2, ...BAUS_ESPECIAIS2], chefes: [], passagem: null, descansos: DESCANSOS2, cavaleiro: [] },
};
