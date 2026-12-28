// O que há nos lugares das plantas: atalhos, porteiras, maré, esteiras, sinos, ninhos e achados. Só dados.
// as jangadas da Inês, da Enseada do Cais para as duas ilhotas
export const TUNEIS = { ilha2: [
  { id: 'jangada_fenda', nome: 'Jangada da Fenda', tipo: 'jangada', verbo: 'Atravessar', pontas: [[131, 272], [280, 256]], boia: [[0, 1.7], [-2.2, 0]] },
  { id: 'jangada_altar', nome: 'Jangada do Altar', tipo: 'jangada', verbo: 'Atravessar', pontas: [[102, 271], [46, 262]], boia: [[0, 1.7], [2.2, 0]] },
] };
// pontes que só acendem por dentro, uma vez, e ficam acesas para aquela conta. lado: de onde se abre
export const PORTEIRAS = { ilha1: [   // 0.8.5: estavam na planta e faltavam aqui; a estrada bloqueava sem mostrar nada
  { id: 'trilha_penhasco', n: 9, nome: 'Trilha do Penhasco', lado: 'bosque', sobe: 40 },
  { id: 'escada_raizes', n: 10, nome: 'Escada de Raízes', lado: 'vulcao' },
], ilha2: [
  { id: 'ponte_violeta', emPe: true, n: 7, nome: 'Ponte Violeta', lado: 'ruinas2', cristal: 'cristal_violeta' },
  { id: 'ponte_gelo', n: 8, nome: 'Ponte de Gelo', lado: 'pico', cristal: 'cristal_boreal' },
  { id: 'corda_quebrada', n: 9, nome: 'Corda Quebrada', lado: 'ruinas2', cristal: 'cristal_violeta' },
] };
export const PASSO_SECO = {}, ESTEIRAS = {}, ARENA = {};
export const MARE = { mapa: null, seca: [11.5, 18], avisa: 0.8, placas: [] };
export const mareBaixa = hora => hora >= MARE.seca[0] && hora < MARE.seca[1];
export const SINOS = { regiao: null, ordem: [], sinos: [], placa: null, premio: { caixotas: 0, itens: {} } };
// Achados: cantinhos do mapa com uma coisa pequena, uma vez por conta.
export const ACHADO = { itens: [['petisco', 1], ['pocao', 1], ['caixa_comum', 1], ['fragmento', 1]], bons: [['pocao_grande', 1], ['petisco', 2], ['caixa_comum', 2], ['fragmento', 2]], moedas: nivel => 2 + Math.round(nivel / 2) };
// além dos cantinhos da planta: quem nada, voa ou anda até um lugar sem baú também acha alguma coisa. A lista só cresce no fim (o id vem da ordem).
export const ACHADOS_EXTRAS = { ilha1: [[274, 163], [250, 103], [106, 41], [188, 57], [208, 229], [104, 235], [234, 211], [46, 143], [108, 131]], ilha2: [[60, 153], [60, 131], [177, 41], [212, 68], [272, 140], [226, 132], [246, 201], [192, 184], [168, 40], [288, 248], [304, 262]] };
// O monstrinho desmaiado: chance de haver um por dia em cada ilha (o mesmo lugar para todos). Socorrido, descansa na mochila e acorda depois de BOSS.ovo.vitorias vitórias.
export const DESMAIADO = { chance: 0.3 };
