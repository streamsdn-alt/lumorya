// Números centrais do Lumorya. Mudar o jogo começa por aqui. São valores de teste (docs/origem/lumorya-documento-final.md).
import { LUZES, TABELA_XP, TABELA_LUMBRA } from './dados.js';
export const VERSAO = '0.10.0';
export const NIVEL_MAX = 60;
// Tetos de nível, para o Lumeiro e para as criaturas dele: cada Fagulha libera o próximo.
export const TETOS = [10, 16, 22, 28, 30, 40, 48, 56, 60];
export const tetoDe = j => TETOS[Math.min(TETOS.length - 1, Object.keys((j && j.fagulhas) || {}).length)];

// As sete luzes: cada uma vence a seguinte da roda. A chave continua se chamando `el` nas espécies e nos golpes.
// familia: o que a luz sabe fazer no mapa (content/exploracao.js) e o som que ela tem.
const FAMILIA = { rubra: 'fogo', ambar: 'terra', dourada: 'ar', verdante: 'terra', boreal: 'agua', anil: 'agua', violeta: 'ar' };
export const ELEMENTOS = Object.fromEntries(Object.entries(LUZES).map(([k, l]) => [k, { nome: l.nome, cor: l.cor, escura: l.escura, brilho: l.brilho, vence: [l.vence], familia: FAMILIA[k] }]));
export const FAMILIAS = { fogo: 'Fogo', agua: 'Água', terra: 'Terra', ar: 'Ar' };
export const familiaDe = el => (ELEMENTOS[el] || {}).familia || null;
export const MULT = { vantagem: 1.5, desvantagem: 0.75, neutro: 1 };
export const FASES = [0.52, 0.74, 1];   // quanto dos atributos da Luz Plena cada fase tem

// dano = força × (ataque/defesa)^expoenteRazao × (danoBase + nível × danoPorNivel) × luz × crítico × variação
export const COMBATE = {
  energiaMax: 10, energiaInicial: 4, energiaPorTurno: 2,
  critChance: 0.06, critMult: 1.5,
  danoBase: 0.195, danoPorNivel: 0.03, expoenteRazao: 0.7, variacao: [0.85, 1],
  fadigaApos: 12, fadigaPorTurno: 0.12,   // do turno 13 em diante todo dano cresce 12% por turno: nenhuma luta fica eterna
  estagioBuff: 0.32, estagioLimite: 2, buffTurnos: 4,
  protecao: 0.4, resistenciaTurnos: 2,   // depois de travar, a criatura fica imune por 2 turnos
  regen: 0.08, regenTurnos: 4, reforco: 1.7, brecha: 1.45, devolve: 0.5, prendeTurnos: 3,
  fugaBase: 0.75,
  conter: 0.8,   // 0.10.0: com a força contida o golpe bate menos e nunca derruba a criatura selvagem
};
// Formas pela luz (0.22.0): uma vez por batalha, quem está em campo acende com a Lumbra, cresce e bate mais forte por alguns turnos; quando a luz acaba, volta ao tamanho de antes. O nível da criatura libera as formas.
export const FORMAS_DA_LUZ = [
  { nome: 'Brasa', nivel: 6, forca: 1.12, tamanho: 1.14 },
  { nome: 'Chama', nivel: 18, forca: 1.18, tamanho: 1.22 },
  { nome: 'Clarão', nivel: 36, forca: 1.25, tamanho: 1.3 },
];
export const ACESA_TURNOS = 3;
export const formaDaLuz = nivel => FORMAS_DA_LUZ.reduce((a, f, i) => nivel >= f.nivel ? i : a, -1);
export const STATUS = {
  queimando: { nome: 'Queimando', dano: 0.07, turnos: [3, 3] },
  lento: { nome: 'Lento', spd: 0.6, turnos: [3, 3] },
  travado: { nome: 'Travado', trava: true, turnos: [1, 1] },
  cego: { nome: 'Cego', erra: 0.4, turnos: [2, 2] },
  confuso: { nome: 'Confuso', seFere: 0.38, turnos: [2, 2] },
};

const linhaXp = n => TABELA_XP[Math.max(1, Math.min(NIVEL_MAX, n)) - 1];
export const XP = {
  participou: 1, reserva: 0.25, chefe: 1.6,
  ganho: (nivel, chefe) => Math.round(linhaXp(nivel)[1] * (chefe ? 1.6 : 1)),
  paraSubir: nivel => linhaXp(nivel)[0],
  captura: 2, especieNova: 3, repetidaDe: 5, repetida: 0.5,   // a captura vale o dobro; espécie nova, o triplo; da quinta captura igual em diante, metade
};
export const CAIXOTAS_POR_VITORIA = (nivel, chefe) => Math.round(linhaXp(nivel)[2] * (chefe ? 3 : 1));

// Começo do jogo: kit é o que a Anselma entrega com a Lumbra e a primeira criatura · premio: ao terminar (ou pular) o tutorial.
// apoio: até a criatura mais forte chegar a este nível, a luz dela não leva desvantagem e o golpe selvagem pesa menos. Como a primeira criatura é sorteada, nenhuma das sete pode nascer sem chance nos Campos.
export const INICIANTE = { apoio: { ate: 6, recebe: 0.7 }, ate: 4, folga: 1, pesoContra: 0.3, mansoAte: 2, manso: 0.85, ouro: 50, pilhas: 15, kit: { pocao: 3, petisco: 2 }, premio: { caixotas: 20, itens: { caixa_comum: 3, pocao: 1 } } };
export const EVOLUCAO = { niveis: [12, 26] };   // a evolução vem só com o nível
export const INICIAIS = { ilha1: ['quibo', 'mulbi', 'lelumo', 'nubru', 'fliku', 'plibo', 'ezuvi'] };
export const TROCA = { folga: 5 };   // criatura recebida só obedece até tantos níveis acima do Lumeiro
export const SHINY_CHANCE = 1 / 2000;
export const PERIODOS = { inicio: 0.25, nomes: ['Dia', 'Noite'], quando: ['de dia', 'à noite'], horas: ['6h às 18h', '18h às 6h'] };

// Aparições fixas: iguais para todos, decididas no servidor. parte: fatia das aparições · volta: minutos até outra nascer no lugar.
export const APARICOES = {
  comum: { parte: 0.6, volta: [1, 3] }, incomum: { parte: 0.28, volta: [3, 5] }, raro: { parte: 0.09, volta: [5, 10] }, epico: { parte: 0.03, volta: [20, 30] },
  porRegiao: { fenda: { pontos: 130, distancia: 8 } },   // 0.24.0: a Fenda é a maior região do jogo
  pontos: 76, distancia: 5, alcance: 16, trava: 15, mistura: { livre: 0.65, perseguidor: 1, comeco: 1 },   // quantas por região · tiles entre elas · de quão longe se encosta · minutos que uma batalha parada segura a criatura · mistura (0.16.0): parte que nasce em qualquer nível da região (o resto segue a distância da cidade); quem persegue e quem está na saída da primeira cidade passa no máximo tantos níveis do lugar
};
// 0.24.0: quem tem nível maior que o da sua criatura mais forte corre atrás de você, é mais rápida e não deixa fugir da batalha. Nas regiões de `sempre`, todas. A primeira região (inicial) e as cidades são seguras.
// ve: de quantos tiles ela percebe · vel: quanto mais rápida que a pessoa · territorio: até quantos tiles ela se afasta do lugar dela · folga: níveis acima do seu time a partir dos quais ela ataca
export const FEROZ = { folga: 1, sempre: ['fenda'], ve: 6, vel: 1.1, territorio: 20, desiste: 5 };
// Lendários: um por luz, uma hora de cada, em rodízio de sete; três horas do dia ficam vazias. O minuto é sorteado e ele fica cinco.
export const LENDARIO = {
  sorvhael: { mapa: 'ilha1', regiao: 'campo', vez: 2, nivel: 60 },
  ioruamel: { mapa: 'ilha1', regiao: 'bosque', vez: 3, nivel: 60 },
  naluve: { mapa: 'ilha1', regiao: 'lago', vez: 6, nivel: 60 },
  varkhendu: { mapa: 'ilha1', regiao: 'vulcao', vez: 5, nivel: 60 },
  yelune: { mapa: 'ilha2', regiao: 'pico', vez: 0, nivel: 60 },
  othumare: { mapa: 'ilha2', regiao: 'canion', vez: 1, nivel: 60 },
  kuzael: { mapa: 'ilha2', regiao: 'ruinas2', vez: 4, nivel: 60 },
  roda: 7, horas: 21, dura: 5, lumeiroMin: 55, fuso: -3, lugares: 3, chefe: { vida: 1.7, forca: 1.12 }, ia: 2,
};

export const CAIXAS = {
  comum: { nome: 'Pilha de Cobre', raridade: 'comum' }, arcana: { nome: 'Pilha de Prata', raridade: 'incomum' }, soberana: { nome: 'Pilha de Ouro', raridade: 'lendario' },
};
// Chance por tentativa, em %, com a criatura em 20% de vida ou menos e a Lumbra em +0 (Cobre, Prata, Ouro)
export const CAPTURA = {
  base: { comum: [25, 30, 35], incomum: [10, 15, 20], raro: [4, 7, 10], epico: [2, 3.5, 5], lendario: [0.5, 1, 1.5] },
  porLumbra: { comum: 0.25, incomum: 0.25, raro: 0.15, epico: 0.075, lendario: 0.025 },   // pontos por nível da Lumbra
  vidaBaixa: [{ ate: 0.01, vezes: 1.5, nome: 'Por um fio' }, { ate: 0.05, vezes: 1.25, nome: 'Quase sem vida' }],   // 0.8.6: dois bônus com a vida no fim (o menor primeiro; não somam). 1 ponto de vida sempre vale o primeiro da lista
  vidaBoa: 0.2, cheia: 0.25, condicao: 1.2, acimaDoLumeiro: 5,
};
// A oficina da Iolanda (0.21.0): até o +5 é certo. Do +6 em diante a chance cai devagar, e não dar certo faz a Lumbra voltar alguns níveis, sempre os mesmos e sempre avisados antes; ela nunca volta para menos de +5.
// chance e queda: um número por nível tentado, do +1 ao +20. Com elas, chegar ao +20 custa em média o mesmo ouro de antes (1 milhão). Um Selo de Proteção segura a queda.
const CHANCE_LUMBRA = [100, 100, 100, 100, 100, 95, 91, 87, 83, 79, 75, 71, 68, 64, 60, 56, 52, 48, 44, 40], QUEDA_LUMBRA = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 5];
export const LUMBRA = { max: 20, seguroAte: 5, niveis: TABELA_LUMBRA.map((l, i) => ({ sucesso: CHANCE_LUMBRA[i], ouro: l.ouro, fragmentos: l.fragmentos, queda: QUEDA_LUMBRA[i] })), looks: [0, 5, 10, 15, 20] };
// Afinidade: depois de vencer os dois Guardiões, o Lumeiro escolhe uma luz. A primeira escolha é de graça.
export const AFINIDADE = { bonus: 1.03, troca: 50000 };
// Mercado entre jogadores: a taxa some do jogo. Só aparece o que é de quem está online.
export const BANCA = { taxa: 0.05, max: 6, precoMax: 1000000 };
export const REFINARIA = { arcana: { de: 'caixa_comum', n: 3, ouro: 4, sucesso: 1 }, soberana: { de: 'caixa_arcana', n: 3, ouro: 15, sucesso: 1 } };
export const FRAGMENTO = { captura: 1, especieNova: 3 };
export const MOCHILA = { espacos: [30, 40, 50, 60], precos: [500, 2000, 8000], pilha: 99 };

// 0.24.0: os Prismas saíram das lojas. Caem de quem tem a mesma luz: selvagens a partir de um nível, chefes de região e, os lendários, só dos lendários. Uma chance em...
export const PRISMA_RARO = { nivel: 14, selvagem: 250, chefe: 25, lendario: 8 };
export const DROPS = [{ item: 'caixa_comum', chance: 0.12 }, { item: 'pocao', chance: 0.05 }, { item: 'fragmento', chance: 0.2 }];   // sorteios independentes por batalha vencida
export const comPonto = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');   // 90000 → 90.000
export const MOEDA = { nome: 'ouro', sigla: 'de ouro', texto: n => `${comPonto(n)} de ouro`, curto: n => `${comPonto(n)} de ouro` };
export const ECONOMIA = { versao: 1, revanche: 0.2 };   // revanche com mestre: uma por dia, 20% do prêmio
// Prisma de energia: vida = parte devolvida a quem está de pé · revive = parte com que volta quem desmaiou · espera em minutos, por prisma
export const PRISMA_ENERGIA = { vida: 0.4, revive: 0.25, espera: 8 };
// XP do carinho: fatia do que falta para o próximo nível · espera em horas por criatura · porDia: quantas vezes a conta inteira ganha
export const CARINHO = { parte: { comida: 0.06, outro: 0.04 }, espera: 4, porDia: 8 };
export const PRESENTES_POR_DIA = 5;
// A Berga só vende Centelhas, até o nível 10, por 150 a 400.
export const MERCADO = { compra: { comum: 142, incomum: 300, raro: 800, epico: 2000, lendario: null }, porNivel: 0.18, estagio: [1, 1.4, 2], shiny: 3, venda: 0.1, ofertas: 4, vendaLendario: 500, historico: 30, nivelMax: 10 };
