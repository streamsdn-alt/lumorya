// Baús, chefes selvagens e o que muda de um dia para o outro. Só dados.
// `lugar`: o número do lugar na planta aprovada (content/mapas/). Três baús por região, uma vez por conta.
export const BAUS = [
  { id: 'b_campo1', lugar: 1, regiao: 'campo', itens: { pocao: 2, caixa_comum: 3 }, caixotas: 25 },
  { id: 'b_campo2', lugar: 3, regiao: 'campo', itens: { caixa_arcana: 1, fragmento: 2 }, caixotas: 30 },
  { id: 'b_campo3', lugar: 5, especial: true, regiao: 'campo', itens: { caixa_arcana: 2, reanimador: 1 }, caixotas: 45 },
  { id: 'b_bosque1', lugar: 13, regiao: 'bosque', itens: { pocao_grande: 1, caixa_comum: 4 }, caixotas: 60 },
  { id: 'b_bosque2', lugar: 10, regiao: 'bosque', itens: { caixa_arcana: 2, fragmento: 3 }, caixotas: 75 },
  { id: 'b_bosque3', lugar: 12, especial: true, regiao: 'bosque', itens: { caixa_arcana: 3, reanimador: 1 }, caixotas: 110 },
  { id: 'b_lago1', lugar: 15, regiao: 'lago', itens: { pocao_grande: 2, caixa_arcana: 1 }, caixotas: 120 },
  { id: 'b_lago2', lugar: 18, regiao: 'lago', itens: { caixa_arcana: 3, fragmento: 4 }, caixotas: 140 },
  { id: 'b_lago3', lugar: 19, especial: true, regiao: 'lago', itens: { caixa_soberana: 1, reanimador: 1 }, caixotas: 190 },
  { id: 'b_vulcao1', lugar: 24, regiao: 'vulcao', itens: { pocao_grande: 2, caixa_arcana: 2 }, caixotas: 190 },
  { id: 'b_vulcao2', lugar: 25, regiao: 'vulcao', itens: { caixa_arcana: 4, fragmento: 6 }, caixotas: 230 },
  { id: 'b_vulcao3', lugar: 26, especial: true, regiao: 'vulcao', itens: { caixa_soberana: 1, elixir: 1 }, caixotas: 320 },
];
export const TODOS_BAUS = [...BAUS];
// Pontos de descanso: fogueiras nas regiões avançadas (nenhuma nos Campos).
export const DESCANSOS = [{ id: 'fogo_bosque', lugar: 11, regiao: 'bosque' }, { id: 'fogo_lago', lugar: 17, regiao: 'lago' }, { id: 'fogo_vulcao', lugar: 28, regiao: 'vulcao' }], TODOS_DESCANSOS = DESCANSOS;
// Chefes: criaturas reforçadas, com muita vida. Quem guarda o mundo sorteia qual aparece, onde e quando (engine/vivo.js). A vida NÃO muda com o número de jogadores.
const B = (id, nome, sp, est, lv) => ({ id, nome, sp, est, lv });
export const BOSSES = { campo: [B('c_campo', 'Rei do Trigal', 'orek', 0, 8), B('c_campo2', 'Bola do Pomar', 'mofru', 0, 8), B('c_campo3', 'Voz do Meio-Dia', 'ogalu', 0, 9)],
  bosque: [B('c_bosque', 'Avô das Raízes', 'trundi', 1, 15), B('c_bosque2', 'Dona da Primavera', 'dhoskel', 1, 14), B('c_bosque3', 'Abraço da Mata', 'lhumbe', 1, 14)],
  lago: [B('c_lago', 'Três Marés', 'gludo', 1, 20), B('c_lago2', 'Gancho do Fundo', 'ghunko', 1, 21), B('c_lago3', 'Riso de Espuma', 'xufi', 1, 20)],
  vulcao: [B('c_vulcao', 'Coração da Cratera', 'gombu', 2, 30), B('c_vulcao2', 'Serra de Brasa', 'druvo', 2, 30), B('c_vulcao3', 'Rei da Fornalha', 'yurzo', 2, 31)] };
export const CHEFES = Object.entries(BOSSES).map(([regiao, l]) => ({ ...l[0], regiao }));
// Tempos em minutos. moedas = multiplicador sobre a vitória comum de chefe.
export const BOSS = {
  vida: 2.6, forca: 1.15, ia: 2, max: 1, intervalo: [20, 40], dura: 15, primeiro: [2, 6], shiny: 1 / 2000, longe: 12, moedas: 1,
  drops: { arcana: [1, 1], fragmentos: [2, 3], soberana: 0.04, ovo: 0.05 },
  completosPorDia: 3,   // prêmio completo só nos 3 primeiros chefes do dia; depois, só ouro e XP
  garantia: 20,         // depois de 20 chefes com prêmio completo sem Pilha de Ouro, a próxima é garantida
  ovo: { vitorias: 10, shiny: 1 / 2000, max: 3 },   // o ovo choca depois de 10 vitórias e dá a primeira fase
};
// Captura de chefe: cada participante, por sua conta, tem algumas tentativas com as próprias pilhas depois da vitória. A chance é a da tabela, com a criatura cansada.
export const CACA = { tentativas: 3, minutos: 15, max: 3, ajuda: 0.5 };
export const CHEFE = BOSS;
// Emblemas: um por região, na primeira vitória contra um chefe dali. Aparecem na casa do lumeiro.
export const EMBLEMAS = { campo: 'Emblema do Trigo', bosque: 'Emblema da Folha', lago: 'Emblema da Onda', vulcao: 'Emblema da Brasa' };
export const TITULO_EMBLEMAS = 'Guardião da Ilha do Farol', TODOS_EMBLEMAS = EMBLEMAS;
export const VIVO = {
  bausDia: [3, 4],   // baús pequenos por dia, além dos três únicos de cada região
  eventos: { janelaMin: 120, chance: 0.75,
    mercador: { dura: 20, ofertas: 3, precos: { elixir: 90, reanimador: 48, pocao_grande: 28, caixa_arcana: 26, caixa_soberana: 105 } } },
};
// Dia e noite: um dia de jogo dura 24 minutos reais. É só visual.
export const CICLO = { minutosPorDia: 24, noite: [0.75, 0.25] };
// O que o gerador do mundo esconde em cada mapa (engine/mundo.js)
export const SEGREDOS = { ilha1: { baus: BAUS, chefes: CHEFES, passagem: null, descansos: DESCANSOS, cavaleiro: [] } };
