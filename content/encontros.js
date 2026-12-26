// Quem aparece em cada região: [espécie, peso]. O nível vem da faixa da região (content/regioes.js).
// 1.16: cada espécie só anda solta no período dela (manhã, tarde ou noite; content/especies.js, campo periodo). Em cada ilha são 15 espécies por período.
// Cada região tem três linhas, uma por período; a Sessao sorteia só entre as do período de agora (engine/sessao.js, selvagens).
// Os três iniciais aparecem raramente em uma região cada, para o luminário poder ser completado. Lendários nunca entram aqui.
const T = (manha, tarde, noite) => [...manha, ...tarde, ...noite];
export const ENCONTROS = {
  campo: T([['brotto', 10], ['plumin', 8], ['abelim', 7], ['coelim', 7], ['galim', 4], ['gotal', 3]],
    [['nimbu', 8], ['lanim', 8], ['girim', 5], ['esporim', 3]],
    [['morcim', 9], ['estal', 4], ['corujim', 3], ['umbri', 1]]),
  bosque: T([['tortuga', 7], ['ouricim', 7], ['brotto', 6], ['plumin', 4], ['abelim', 3], ['coelim', 3]],
    [['esporim', 8], ['ursim', 5], ['lanim', 4], ['girim', 3], ['nimbu', 3]],
    [['corujim', 7], ['morcim', 5], ['umbri', 4], ['gatim', 1]]),
  lago: T([['gotal', 9], ['axolim', 5], ['tortuga', 5], ['ouricim', 2], ['cristil', 1]],
    [['borbul', 8], ['libelim', 7], ['polpim', 5], ['nimbu', 3]],
    [['lumaris', 4], ['estal', 4], ['corujim', 3], ['morcim', 3], ['nevim', 2]]),
  pedreira: T([['seixim', 9], ['toupim', 8], ['cactim', 6], ['chifrim', 3]],
    [['ferrito', 6], ['carvim', 4], ['totim', 3], ['ursim', 2], ['cascal', 1]],
    [['morcim', 8], ['estal', 7], ['trovim', 5], ['raiuki', 2]]),
  vulcao: T([['brasquito', 9], ['seixim', 4], ['cactim', 4], ['toupim', 3], ['galim', 2]],
    [['chispim', 8], ['carvim', 8], ['ferrito', 3], ['lumis', 1]],
    [['fumix', 8], ['trovim', 3], ['morcim', 3], ['drakim', 1], ['key', 1]]),
  pico: T([['chifrim', 6], ['plumin', 3], ['seixim', 3], ['toupim', 3], ['cristil', 2]],
    [['pinguelo', 9], ['nimbu', 5], ['borbul', 3], ['libelim', 2]],
    [['nevim', 9], ['estal', 3], ['raiuki', 3], ['trovim', 3], ['flocim', 2]]),
  ruinas: T([['ouricim', 4], ['cactim', 4], ['brasquito', 3], ['galim', 3], ['axolim', 2]],
    [['totim', 5], ['ferrito', 5], ['polpim', 3], ['chispim', 3], ['girim', 2]],
    [['umbri', 7], ['sinim', 6], ['fumix', 5], ['lumaris', 3], ['elmim', 2], ['gatim', 2], ['drakim', 1]]),
  // ---- Ilha do Vitral (1.16)
  praia: T([['soquim', 9], ['foquim', 8], ['estrelim', 8], ['cubim', 3]],
    [['castelim', 8], ['abacaxim', 8], ['coquim', 5], ['cavalim', 3]],
    [['tochim', 8], ['conchim', 8], ['picolim', 4], ['coralim', 3]]),
  mangue: T([['manguim', 9], ['foquim', 4], ['soquim', 3], ['anzolim', 3]],
    [['coquim', 7], ['sumbo', 6], ['ostrim', 5], ['algim', 5]],
    [['enguim', 6], ['lodim', 6], ['conchim', 4], ['vagalim', 4]]),
  bambuzal: T([['bambim', 9], ['brisim', 7], ['manguim', 4], ['pandim', 2]],
    [['orquim', 5], ['sumbo', 4], ['abacaxim', 4], ['louvim', 3], ['coquim', 3]],
    [['vagalim', 7], ['tochim', 5], ['lodim', 3], ['enguim', 3]]),
  dunas: T([['tatuco', 9], ['camelim', 8], ['brisim', 4], ['soquim', 3]],
    [['castelim', 6], ['solim', 3], ['abacaxim', 3], ['albim', 3]],
    [['escorpim', 7], ['tochim', 4], ['picolim', 3], ['fossim', 2]]),
  turbinas: T([['pipim', 9], ['cativim', 8], ['brisim', 3], ['camelim', 3]],
    [['albim', 6], ['pilhim', 6], ['antenim', 5], ['solim', 2]],
    [['vagalim', 8], ['picolim', 3], ['escorpim', 3], ['grenim', 2]]),
  sucata: T([['latinha', 9], ['tatuco', 6], ['cativim', 3], ['pipim', 3]],
    [['fornim', 6], ['pilhim', 5], ['antenim', 4], ['castelim', 2]],
    [['geladim', 8], ['grenim', 3], ['escorpim', 3], ['ancorim', 2], ['fossim', 1]]),
  baia: T([['cubim', 7], ['anzolim', 5], ['foquim', 4], ['estrelim', 4], ['baleim', 1]],
    [['cavalim', 7], ['algim', 7], ['ostrim', 4], ['albim', 4], ['arraim', 2]],
    [['coralim', 7], ['velim', 6], ['morsim', 5], ['ancorim', 3], ['corvim', 1]]),
};
// estágio de um selvagem conforme o nível sorteado
// 1.16: igual nas duas ilhas. Até o nível 11 a primeira forma, do 12 ao 23 a segunda, do 24 ao 30 a terceira (os mesmos níveis em que a pedra passa a valer).
export const ESTAGIO_SELVAGEM = lv => (lv >= 24 ? 2 : lv >= 12 ? 1 : 0);
export const SELVAGENS = { porPerto: 5, raio: 13, raioMin: 6, raioSome: 20, intervalo: 1.2 };   // quantos mantém por perto do jogador (em tiles)
// Jeito de cada espécie no mapa: foge do lumeiro, persegue, dorme ou anda em grupo. Quem não está aqui só passeia.
export const JEITOS = {
  foge: ['coelim', 'corujim', 'libelim', 'gatim', 'flocim', 'orquim', 'arraim', 'plumin', 'nimbu', 'lumaris', 'cristil', 'raiuki', 'picolim', 'brisim', 'solim', 'pipim', 'albim', 'cavalim', 'corvim'], persegue: ['galim', 'chifrim', 'elmim', 'anzolim', 'lodim', 'escorpim', 'brasquito', 'ferrito', 'umbri', 'drakim', 'fumix', 'soquim', 'louvim', 'enguim', 'ancorim'],
  dorme: ['girim', 'ouricim', 'toupim', 'carvim', 'sinim', 'totim', 'estrelim', 'conchim', 'ostrim', 'pandim', 'fossim', 'geladim', 'morsim', 'tortuga', 'seixim', 'polpim', 'nevim', 'castelim', 'coquim', 'tatuco', 'coralim', 'velim'], grupo: ['abelim', 'lanim', 'morcim', 'pinguelo', 'tochim', 'algim', 'cativim', 'cubim', 'brotto', 'gotal', 'borbul', 'chispim', 'esporim', 'estal', 'cactim', 'foquim', 'manguim', 'bambim', 'vagalim', 'latinha'],
};
export const JEITO_DE = Object.fromEntries(Object.entries(JEITOS).flatMap(([j, l]) => l.map(sp => [sp, j])));
