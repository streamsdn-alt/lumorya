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
export const BAUS2 = [
  { id: 'b_canion1', lugar: 3, regiao: 'canion', itens: { pocao_grande: 3, caixa_arcana: 3 }, caixotas: 420 },
  { id: 'b_canion2', lugar: 8, regiao: 'canion', itens: { elixir: 1, fragmento: 8 }, caixotas: 500 },
  { id: 'b_canion3', lugar: 7, especial: true, regiao: 'canion', itens: { caixa_soberana: 2, reanimador: 2 }, caixotas: 700 },
  { id: 'b_pico1', lugar: 11, regiao: 'pico', itens: { elixir: 1, caixa_arcana: 4 }, caixotas: 650 },
  { id: 'b_pico2', lugar: 15, regiao: 'pico', itens: { elixir: 2, fragmento: 10 }, caixotas: 760 },
  { id: 'b_pico3', lugar: 13, especial: true, regiao: 'pico', itens: { caixa_soberana: 3, fragmento: 6 }, caixotas: 1000 },
  { id: 'b_ruinas1', lugar: 17, regiao: 'ruinas', itens: { elixir: 2, caixa_arcana: 5 }, caixotas: 950 },
  { id: 'b_ruinas2', lugar: 16, regiao: 'ruinas', itens: { elixir: 2, fragmento: 12 }, caixotas: 1100 },
  { id: 'b_ruinas3', regiao: 'ruinas', itens: { caixa_soberana: 3, reanimador: 2 }, caixotas: 1300 },
  { id: 'b_fundas1', lugar: 25, regiao: 'ruinas2', itens: { elixir: 3, caixa_soberana: 1 }, caixotas: 1300 },
  { id: 'b_fundas2', lugar: 22, regiao: 'ruinas2', itens: { elixir: 3, fragmento: 14 }, caixotas: 1500 },
  { id: 'b_fundas3', lugar: 21, especial: true, regiao: 'ruinas2', itens: { caixa_soberana: 4, elixir: 2 }, caixotas: 2000 },
  { id: 'b_fenda1', lugar: 2, regiao: 'fenda', itens: { elixir: 3, fragmento: 16 }, caixotas: 1800 },
  { id: 'b_fenda2', lugar: 6, regiao: 'fenda', itens: { caixa_soberana: 3, elixir: 2 }, caixotas: 2200 },
  { id: 'b_fenda3', lugar: 7, especial: true, regiao: 'fenda', itens: { caixa_soberana: 6, reanimador: 3 }, caixotas: 3000 },
];
export const TODOS_BAUS = [...BAUS, ...BAUS2];
// Prismas de energia (0.10.0): no lugar das casinhas, das fogueiras e dos portais. Dois por região, longe um do outro. em: onde fica · lugar: o número do lugar na planta.
const E = (id, regiao, em) => ({ id: 'pe_' + id, regiao, em });
export const DESCANSOS = [E('campo1', 'campo', [247.5, 150.5]), E('campo2', 'campo', [262, 184]), E('bosque1', 'bosque', [142.5, 92.5]), E('bosque2', 'bosque', [101, 43]), E('lago1', 'lago', [168.5, 200.5]), E('lago2', 'lago', [201, 232]), E('vulcao1', 'vulcao', [93.5, 157.5]), E('vulcao2', 'vulcao', [28, 147])];
export const DESCANSOS2 = [E('canion1', 'canion', [55.5, 165.5]), E('canion2', 'canion', [37, 213]), E('pico1', 'pico', [108.5, 91.5]), E('pico2', 'pico', [150, 107]), E('ruinas1', 'ruinas', [255.5, 131.5]), E('ruinas2', 'ruinas', [214, 116]), E('fundas1', 'ruinas2', [199.5, 210.5]), E('fundas2', 'ruinas2', [262, 212]), E('fenda1', 'fenda', [84, 178]), E('fenda2', 'fenda', [196, 58])];
export const TODOS_DESCANSOS = [...DESCANSOS, ...DESCANSOS2];
// Chefes: criaturas reforçadas, com muita vida. Quem guarda o mundo sorteia qual aparece, onde e quando (engine/vivo.js). A vida NÃO muda com o número de jogadores.
const B = (id, nome, sp, est, lv) => ({ id, nome, sp, est, lv });
export const BOSSES = { campo: [B('c_campo', 'Rei do Trigal', 'orek', 0, 8), B('c_campo2', 'Bola do Pomar', 'mofru', 0, 8), B('c_campo3', 'Voz do Meio-Dia', 'ogalu', 0, 9)],
  bosque: [B('c_bosque', 'Avô das Raízes', 'trundi', 1, 15), B('c_bosque2', 'Dona da Primavera', 'dhoskel', 1, 14), B('c_bosque3', 'Abraço da Mata', 'lhumbe', 1, 14)],
  lago: [B('c_lago', 'Três Marés', 'gludo', 1, 20), B('c_lago2', 'Gancho do Fundo', 'ghunko', 1, 21), B('c_lago3', 'Riso de Espuma', 'xufi', 1, 20)],
  vulcao: [B('c_vulcao', 'Coração da Cratera', 'gombu', 2, 30), B('c_vulcao2', 'Serra de Brasa', 'druvo', 2, 30), B('c_vulcao3', 'Rei da Fornalha', 'yurzo', 2, 31)],
  canion: [B('c_canion', 'Muralha de Barro', 'tobrun', 2, 38), B('c_canion2', 'Duna que Anda', 'duxi', 2, 38), B('c_canion3', 'Cem Dedos de Luz', 'nhoko', 2, 39)],
  pico: [B('c_pico', 'Lança do Inverno', 'nipro', 2, 46), B('c_pico2', 'Boca da Nevasca', 'pufru', 2, 46), B('c_pico3', 'Mil Olhos de Névoa', 'huomi', 2, 47)],
  ruinas: [B('c_ruinas', 'Guarda das Colunas', 'dobrak', 2, 53), B('c_ruinas2', 'Escriba das Marcas', 'razhi', 2, 53), B('c_ruinas3', 'Fogo de Três Pontas', 'trive', 2, 54)],
  ruinas2: [B('c_fundas', 'Quem Mudou de Rosto', 'unkelo', 2, 60), B('c_fundas2', 'Noite sem Teto', 'okhu', 2, 60), B('c_fundas3', 'Riso no Pó', 'pimfu', 2, 60)],
  fenda: [B('c_fenda', 'Asa da Fenda', 'zhuma', 2, 60), B('c_fenda2', 'Silêncio de Âmbar', 'uzhelo', 2, 60), B('c_fenda3', 'Sino do Abismo', 'zondru', 2, 60)] };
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
export const CACA = { tentativas: 3, minutos: 15, max: 3, ajuda: 0.5, insiste: 1.25, teto: 0.95 };   // insiste: a cada tentativa que falha, a próxima chance cresce
export const CHEFE = BOSS;
// Emblemas: um por região, na primeira vitória contra um chefe dali. Aparecem na casa do lumeiro.
export const EMBLEMAS = { campo: 'Emblema do Trigo', bosque: 'Emblema da Folha', lago: 'Emblema da Onda', vulcao: 'Emblema da Brasa', canion: 'Emblema do Âmbar', pico: 'Emblema do Gelo', ruinas: 'Emblema da Coluna', ruinas2: 'Emblema do Véu', fenda: 'Emblema da Fenda' };
export const TITULO_EMBLEMAS = 'Guardião das Duas Ilhas', TODOS_EMBLEMAS = EMBLEMAS;
export const VIVO = {
  bausDia: [3, 4],   // baús pequenos por dia, além dos três únicos de cada região
  eventos: { janelaMin: 120, chance: 0.75,
    mercador: { dura: 20, ofertas: 3, precos: { elixir: 90, reanimador: 48, pocao_grande: 28, caixa_arcana: 26, caixa_soberana: 105 } } },
};
// Dia e noite: um dia de jogo dura 12 minutos reais (6 de dia e 6 de noite). É só visual.
export const CICLO = { minutosPorDia: 12, noite: [0.75, 0.25] };
// O que o gerador do mundo esconde em cada mapa (engine/mundo.js)
const na = (L, r) => L.filter(q => q.regiao === r);
export const SEGREDOS = { altar: { baus: [], chefes: [], passagem: null, descansos: [], cavaleiro: [] }, fenda: { baus: na(BAUS2, 'fenda'), chefes: CHEFES, passagem: null, descansos: na(DESCANSOS2, 'fenda'), cavaleiro: [] }, ilha2: { baus: BAUS2.filter(b => b.regiao !== 'fenda'), chefes: CHEFES, passagem: null, descansos: DESCANSOS2.filter(d => d.regiao !== 'fenda'), cavaleiro: [] }, ilha1: { baus: BAUS, chefes: CHEFES, passagem: null, descansos: DESCANSOS, cavaleiro: [] } };
