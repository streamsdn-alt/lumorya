// Números centrais do Lumorya. Mudar o jogo começa por aqui.
export const VERSAO = '0.1.0';
export const NIVEL_MAX = 30;   // vale nas duas ilhas: a Ilha do Vitral recomeça do nível 1

// Tipos (1.16): dez, e cada um vence dois e perde para dois. A chave continua se chamando `el` nas espécies e nos golpes.
// familia: o elemento antigo (fogo, agua, terra, ar) a que o tipo pertence. Prismas de evolução, cadernos e habilidades de exploração
// continuam valendo por família, então nada do que o jogador já tinha deixa de servir.
export const ELEMENTOS = {
  fogo: { nome: 'Fogo', cor: '#ff7a3d', escura: '#b93a12', vence: ['planta', 'gelo'], familia: 'fogo' },
  agua: { nome: 'Água', cor: '#5db4ff', escura: '#2a62c4', vence: ['fogo', 'pedra'], familia: 'agua' },
  planta: { nome: 'Planta', cor: '#7fc46a', escura: '#3d7d3a', vence: ['agua', 'raio'], familia: 'terra' },
  pedra: { nome: 'Pedra', cor: '#c9a55c', escura: '#7d5f26', vence: ['fogo', 'vento'], familia: 'terra' },
  gelo: { nome: 'Gelo', cor: '#8fdcf5', escura: '#2f8fb3', vence: ['planta', 'vento'], familia: 'agua' },
  raio: { nome: 'Raio', cor: '#ffd93b', escura: '#a67c00', vence: ['agua', 'sombra'], familia: 'ar' },
  vento: { nome: 'Vento', cor: '#b9c8ff', escura: '#5b6fc4', vence: ['sombra', 'luta'], familia: 'ar' },
  sombra: { nome: 'Sombra', cor: '#9a7ae0', escura: '#4a3390', vence: ['luta', 'metal'], familia: 'ar' },
  metal: { nome: 'Metal', cor: '#a9b8c8', escura: '#566878', vence: ['pedra', 'raio'], familia: 'terra' },
  luta: { nome: 'Luta', cor: '#e25577', escura: '#9c2445', vence: ['metal', 'gelo'], familia: 'terra' },
};
export const FAMILIAS = { fogo: 'Fogo', agua: 'Água', terra: 'Terra', ar: 'Ar' };
export const familiaDe = el => (ELEMENTOS[el] || {}).familia || null;
export const tiposDaFamilia = f => Object.keys(ELEMENTOS).filter(k => ELEMENTOS[k].familia === f);
export const MULT = { vantagem: 1.5, desvantagem: 0.75, neutro: 1 };

// dano = força × (ataque/defesa)^expoenteRazao × (danoBase + nível × danoPorNivel) × elemento × crítico × variação
export const COMBATE = {
  energiaMax: 10, energiaInicial: 4, energiaPorTurno: 2,
  critChance: 0.06, critMult: 1.5,
  danoBase: 0.17, danoPorNivel: 0.026, expoenteRazao: 0.7, variacao: [0.85, 1],
  fadigaApos: 10, fadigaPorTurno: 0.12,   // depois do turno 10 todo dano cresce 12% por turno: nenhuma luta fica eterna
  estagioBuff: 0.25, estagioLimite: 2, buffTurnos: 3,   // cada estágio vale 25%, no máximo ±2
  protecao: 0.5,
  resistenciaTurnos: 2,   // depois de congelar, dormir ou atordoar, a criatura fica imune por 2 turnos
  fugaBase: 0.75,
};
// Condições: dano = fração da vida máxima por turno; turnos = [mín, máx]
export const STATUS = {
  queimadura: { nome: 'Queimadura', dano: 0.06, turnos: [3, 3] },
  veneno: { nome: 'Veneno', dano: 0.08, turnos: [4, 4] },
  sangramento: { nome: 'Sangramento', dano: 0.05, turnos: [3, 3] },   // 1.16: cortes e mordidas fundas deixam a ferida aberta por três turnos
  congelamento: { nome: 'Congelamento', trava: true, turnos: [1, 2] },
  sono: { nome: 'Sono', trava: true, turnos: [1, 3], acordaComDano: 0.5 },
  atordoamento: { nome: 'Atordoamento', trava: true, turnos: [1, 1] },
};

const XP_INICIO = { 1: 24, 2: 40, 3: 58 };   // os três primeiros níveis custam menos: o primeiro vem em duas vitórias
export const XP = {
  participou: 1, reserva: 0.25,   // 1.16: quem ficou na reserva ganha um quarto (era 40%): um time de seis não sobe mais todo junto
  ganho: (nivel, chefe) => Math.round((12 * nivel + 8) * (chefe ? 1.6 : 1)),
  // 1.16: do nível 9 em diante cada nível custa mais que o anterior (antes a conta era reta). No 20 são umas 2 vitórias por nível; no 30, 3; no 45, 5; no 59, 6.
  paraSubir: nivel => XP_INICIO[nivel] ?? Math.round(30 + nivel * 14 + Math.max(0, nivel - 8) ** 2 * 1.4),
};
// Começo do jogo (1.12): regras que só valem para quem está começando. Nada aqui muda atributo de criatura.
// ate: enquanto a criatura mais forte do jogador estiver abaixo deste nível, a região inicial (content/regioes.js, inicial: true) é um berço:
//   os selvagens vêm no máximo `folga` níveis acima dele, quem tem vantagem de elemento sobre o líder aparece menos (pesoContra)
//   e os de nível até `mansoAte` são filhotes: quase sempre usam só o golpe básico.
// kit: o que a Anselma entrega junto com a primeira criatura · premio: o que se ganha ao terminar (ou pular) o tutorial.
export const INICIANTE = { ate: 4, folga: 1, pesoContra: 0.3, mansoAte: 2, manso: 0.85, kit: { pocao: 3, petisco: 2 }, premio: { caixotas: 80, itens: { caixa_comum: 2, pocao: 2 } } };
export const EVOLUCAO = {
  // 1.16: a evolução é por sorte, igual nas duas ilhas. Cada criatura tem o próprio nível de evoluir, sorteado dentro da faixa
  // (engine/criatura.js, nivelDeEvoluir): a primeira evolução vem entre o 13 e o 24, a segunda entre o 25 e o 30. No fim da faixa é garantida.
  // A pedra da família evolui na hora quem já entrou na faixa (12 e 24). Quem já tinha evoluído continua evoluído: nada volta atrás.
  // Os selvagens seguem a mesma conta (content/encontros.js): até o 11 a primeira forma, do 12 ao 23 a segunda, do 24 em diante a terceira.
  faixas: [[13, 24], [25, 30]], pedra: [12, 24],
};
// Iniciais de cada ilha (1.16): quem chega a uma ilha sem criatura escolhe um dos três de lá.
export const INICIAIS = { ilha1: ['lumis', 'cascal', 'cristil'], ilha2: ['soquim', 'picolim', 'brisim'] };
// Recomeço por ilha (1.16): o time e o armazém de uma ilha ficam guardados nela quando o jogador pega o barco.
// Depois de vencer quem está em `depois`, os dois grupos se juntam e valem nas duas ilhas.
// 1.21: moedas, mochila e ovos também ficam em cada ilha. O último desafio é a volta do Bento, depois da Selene.
export const RECOMECO = { depois: 'guilherme_arca' };
// 1.21: para zarpar basta vencer o Heitor e registrar esta parte das espécies da Ilha do Farol (sem contar lendários)
export const NAVEGAR = { parte: 0.75 };
export const SHINY_CHANCE = 0.01;
// Períodos do dia (1.16): o dia do jogo (24 minutos de verdade) tem três períodos de 8 horas de jogo. Cada espécie só anda solta no período dela
// (content/especies.js, campo periodo): 15 espécies por período em cada ilha, e um lendário. inicio: fração do dia em que a manhã começa (0,25 = 6h).
export const PERIODOS = { inicio: 0.25, nomes: ['Manhã', 'Tarde', 'Noite'], quando: ['de manhã', 'à tarde', 'à noite'], horas: ['6h às 14h', '14h às 22h', '22h às 6h'] };
// Veteranos (1.16): depois de vencer o campeão da ilha, de vez em quando aparece em qualquer região dela um selvagem do fim da ilha, já na forma final.
export const VETERANO = { depois: { ilha1: 'joao', ilha2: 'helena' }, chance: 0.15, niveis: [26, 30] };
// Lendários (1.16): um por ilha, fora das 24 espécies. Forma única, encontro fixo no mapa (nunca no sorteio do mato), só para quem venceu o campeão da ilha.
// nivel: o nível do encontro · chefe: reforço na batalha (some na captura) · captura: fator sobre a chance final (a mais difícil do jogo)
// volta: se fugir, vencer ou perder, ele some e volta no dia seguinte; depois de capturado, só volta em `aposCaptura` dias.
export const LENDARIO = {
  // três por ilha, um para cada período do dia (PERIODOS): o lendário só está lá no período dele
  cervalva: { mapa: 'ilha1', regiao: 'bosque', depois: 'joao', nivel: 30, periodo: 0 },
  serpelago: { mapa: 'ilha1', regiao: 'lago', depois: 'joao', nivel: 30, periodo: 1 },
  tormentigre: { mapa: 'ilha1', regiao: 'pedreira', depois: 'joao', nivel: 30, periodo: 2 },
  miragrifo: { mapa: 'ilha2', regiao: 'dunas', depois: 'helena', nivel: 30, periodo: 0 },
  colossucata: { mapa: 'ilha2', regiao: 'sucata', depois: 'helena', nivel: 30, periodo: 1 },
  lobreu: { mapa: 'ilha2', regiao: 'baia', depois: 'helena', nivel: 30, periodo: 2 },
  chefe: { vida: 1.7, forca: 1.12 }, ia: 2, captura: 0.3, shiny: 0.05, aposCaptura: 7,
};

export const CAIXAS = {
  comum: { nome: 'Pilha de Cobre', mult: 1, raridade: 'comum', preco: 60 },
  arcana: { nome: 'Pilha de Prata', mult: 1.5, raridade: 'raro' },
  soberana: { nome: 'Pilha de Ouro', mult: 2.5, raridade: 'lendario' },
};
// Chance base de captura por raridade, com a vida cheia e nível igual
export const CAPTURA = {
  base: { comum: 0.3, incomum: 0.22, raro: 0.14, epico: 0.08, lendario: 0.015 },   // lendário: metade do que era (0,03) e ainda o fator de LENDARIO.captura
  porVidaPerdida: 0.55, porStatus: { trava: 0.15, dano: 0.06 },
  porNivelDeDiferenca: 0.02, nivelAlvo: 0.004,   // alvo de nível alto é mais difícil
  min: 0.01, max: 0.97,
};

export const DROPS = [   // sorteios independentes por batalha vencida
  { item: 'caixa_comum', chance: 0.2 }, { item: 'caixa_arcana', chance: 0.08 }, { item: 'pedra', chance: 0.012 },   // 1.16: pedra de evolução ficou rara (era 5%)
  { item: 'pergaminho_comum', chance: 0.05 }, { item: 'pergaminho_raro', chance: 0.02 },
  { item: 'caixa_soberana', chance: 0.01 }, { item: 'pergaminho_supremo', chance: 0.005 },
];
// Nome da moeda na interface, num lugar só. Na gravação e no banco a chave continua `caixotas` (e as constantes internas também).
export const MOEDA = { nome: 'ouro', sigla: 'de ouro', texto: n => `${n} de ouro`, curto: n => `${n} de ouro` };
export const CAIXOTAS_POR_VITORIA = (nivel, chefe) => Math.round((8 + nivel * 3) * (chefe ? 4 : 1));

// 1.19, economia nova: os prêmios ficaram menores e o saldo de quem já jogava foi ajustado uma vez só (engine/jogador.js): os primeiros `inteiro` ficam como estão e do resto fica `parte`.
export const ECONOMIA = { versao: 1, inteiro: 1000, parte: 0.25, revanche: 0.25 };
export const saldoAjustado = c => c <= ECONOMIA.inteiro ? c : ECONOMIA.inteiro + Math.round((c - ECONOMIA.inteiro) * ECONOMIA.parte);
export const FOGUEIRA = { parte: 0.5, espera: 10 };   // a fogueira devolve metade da vida ao time, uma vez a cada 10 minutos; a cura completa é na Enfermaria
export const MERCADO = {
  compra: { comum: 200, incomum: 450, raro: 1200, epico: 3000, lendario: null },
  porNivel: 0.04, estagio: [1, 1.25, 1.6], shiny: 5, venda: 0.25, ofertas: 4, vendaLendario: 2000, historico: 30, nivelMax: 30,   // nivelMax: a Berga só vende filhotes da Ilha do Farol, até o nível 30
};
