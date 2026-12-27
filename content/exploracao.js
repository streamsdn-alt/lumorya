// O que cada luz faz fora de batalha e os pontos do mapa onde isso serve.
// Só dados. Onde cada ponto fica sai do próprio mapa (engine/exploracao.js); quem decide se vale e paga o prêmio é a Sessao.
// Cada habilidade vale para uma família de luzes (content/regras.js): Rubra; Anil e Boreal; Verdante e Âmbar; Dourada e Violeta.
export const HAB_EXPLORACAO = {
  fogo: { nome: 'Acender', el: 'fogo', icone: 'chama', desc: 'Acende tochas antigas e queima espinheiros secos.', falta: 'Isto pede fogo. Traga no time uma criatura Rubra acordada.' },
  agua: { nome: 'Correnteza', el: 'agua', icone: 'gota', desc: 'Atravessa trechos calmos de água, gira rodas d’água e rega o que secou.', falta: 'Isto pede água. Traga no time uma criatura Anil ou Boreal acordada.' },
  terra: { nome: 'Escavar', el: 'terra', icone: 'pedra', desc: 'Quebra pedras rachadas e desenterra o que está escondido.', falta: 'Isto pede força. Traga no time uma criatura Verdante ou Âmbar acordada.' },
  ar: { nome: 'Clarão', el: 'ar', icone: 'vento', desc: 'Gira cata-ventos e leva o lumeiro até um ponto alto.', falta: 'Isto pede leveza. Traga no time uma criatura Dourada ou Violeta acordada.' },
};
// tipo: o desenho e o verbo do botão. Nenhum ponto fecha caminho da história: todos são opcionais e ficam dentro de uma região já aberta.
export const TIPOS_DE_PONTO = {
  tocha: { nome: 'Tocha apagada', verbo: 'Acender', feito: 'Tocha acesa' },
  espinheiro: { nome: 'Espinheiro seco', verbo: 'Queimar', feito: 'Cinzas do espinheiro' },
  roda: { nome: 'Roda d’água parada', verbo: 'Girar', feito: 'Roda d’água girando' },
  broto: { nome: 'Broto ressecado', verbo: 'Regar', feito: 'Arbusto florido' },
  travessia: { nome: 'Margem calma', verbo: 'Atravessar', feito: 'Margem calma' },
  fofa: { nome: 'Terra fofa', verbo: 'Cavar', feito: 'Buraco raso' },
  rachada: { nome: 'Pedra rachada', verbo: 'Quebrar', feito: 'Passagem aberta' },
  catavento: { nome: 'Cata-vento parado', verbo: 'Soprar', feito: 'Cata-vento girando' },
  mirante: { nome: 'Pedra alta', verbo: 'Subir', feito: 'Pedra alta' },
};
export const PONTOS_DE_EXPLORACAO = [
  { id: 'fofa_campo', hab: 'terra', tipo: 'fofa', regiao: 'campo', premio: { caixotas: 12, itens: { petisco: 2 } }, achou: 'Debaixo da terra fofa havia um saquinho esquecido por algum viajante.' },
  { id: 'catavento_campo', hab: 'ar', tipo: 'catavento', regiao: 'campo', premio: { caixotas: 15, itens: { caixa_comum: 1 } }, achou: 'O cata-vento gira, range e solta uma maleta presa lá no alto.' },
  { id: 'tocha_campo', hab: 'fogo', tipo: 'tocha', regiao: 'campo', premio: { caixotas: 15, itens: { pocao: 1 } }, achou: 'Com a tocha acesa dá para ver um embrulho no oco da pedra ao lado.' },
  { id: 'broto_campo', hab: 'agua', tipo: 'broto', regiao: 'campo', premio: { caixotas: 12, itens: { fragmento: 2 } }, achou: 'O broto bebe a água, cresce num instante e solta duas centelhas de luz.' },
  { id: 'mirante_campo', hab: 'ar', tipo: 'mirante', regiao: 'campo', premio: { caixotas: 20, itens: { pocao_grande: 1 } }, achou: 'Lá de cima dá para ver a ilha inteira. Alguém deixou uma mochila na pedra.' },
  { id: 'fofa_bosque', hab: 'terra', tipo: 'fofa', regiao: 'bosque', premio: { caixotas: 25, itens: { fragmento: 3 } }, achou: 'Entre as raízes havia três centelhas de luz, ainda quentes.' },
  { id: 'espinheiro_bosque', hab: 'fogo', tipo: 'espinheiro', regiao: 'bosque', premio: { caixotas: 30, itens: { pocao_grande: 1 } }, achou: 'O espinheiro vira cinza e deixa ver uma mochila pendurada.' },
  { id: 'broto_bosque', hab: 'agua', tipo: 'broto', regiao: 'bosque', premio: { caixotas: 25, itens: { petisco: 3 } }, achou: 'O arbusto floresce de uma vez e dá frutas para todo o time.' },
  { id: 'mirante_bosque', hab: 'ar', tipo: 'mirante', regiao: 'bosque', premio: { caixotas: 35, itens: { caixa_arcana: 1 } }, achou: 'Acima das copas a mata parece um mar verde. No galho havia uma maleta.' },
  { id: 'fofa_lago', hab: 'terra', tipo: 'fofa', regiao: 'lago', premio: { caixotas: 45, itens: { fragmento: 4 } }, achou: 'Sob a areia molhada brilhavam quatro centelhas de luz.' },
  { id: 'roda_lago', hab: 'agua', tipo: 'roda', regiao: 'lago', premio: { caixotas: 50, itens: { pocao_grande: 2 } }, achou: 'A roda gira, a comporta abre e uma caixa boia até você.' },
  { id: 'tocha_lago', hab: 'fogo', tipo: 'tocha', regiao: 'lago', premio: { caixotas: 45, itens: { caixa_arcana: 1 } }, achou: 'A tocha ilumina a beira do lago. Um pescador esqueceu a maleta ali.' },
  { id: 'mirante_lago', hab: 'ar', tipo: 'mirante', regiao: 'lago', premio: { caixotas: 55, itens: { reanimador: 1 } }, achou: 'De cima da pedra o lago parece um pedaço de céu. Havia um embrulho seco ali.' },
  { id: 'rachada_vulcao', hab: 'terra', tipo: 'rachada', regiao: 'vulcao', premio: { caixotas: 80, itens: { fragmento: 6 } }, achou: 'A pedra se abre e solta um punhado de centelhas.' },
  { id: 'broto_vulcao', hab: 'agua', tipo: 'broto', regiao: 'vulcao', premio: { caixotas: 80, itens: { petisco: 4 } }, achou: 'Mesmo na cinza, o broto bebe a água e floresce.' },
  { id: 'tocha_vulcao', hab: 'fogo', tipo: 'tocha', regiao: 'vulcao', premio: { caixotas: 90, itens: { caixa_arcana: 2 } }, achou: 'O fogo antigo reconhece a sua luz e mostra uma maleta no canto.' },
  { id: 'catavento_vulcao', hab: 'ar', tipo: 'catavento', regiao: 'vulcao', premio: { caixotas: 90, itens: { pocao_grande: 2 } }, achou: 'O vento leva a cinza embora e deixa ver uma mochila.' },
  // Ilha do Vitral
  { id: 'fofa_canion', hab: 'terra', tipo: 'fofa', regiao: 'canion', premio: { caixotas: 180, itens: { fragmento: 7 } }, achou: 'Debaixo da terra vermelha havia um punhado de centelhas presas em âmbar.' },
  { id: 'broto_canion', hab: 'agua', tipo: 'broto', regiao: 'canion', premio: { caixotas: 170, itens: { petisco: 5 } }, achou: 'O broto do deserto bebe tudo de uma vez e abre uma flor maior que você.' },
  { id: 'tocha_canion', hab: 'fogo', tipo: 'tocha', regiao: 'canion', premio: { caixotas: 190, itens: { caixa_arcana: 3 } }, achou: 'A tocha clareia a parede do cânion. Havia uma maleta numa fresta.' },
  { id: 'mirante_canion', hab: 'ar', tipo: 'mirante', regiao: 'canion', premio: { caixotas: 220, itens: { elixir: 1 } }, achou: 'De cima o cânion parece um rio de pedra. Alguém deixou um frasco no alto.' },
  { id: 'rachada_pico', hab: 'terra', tipo: 'rachada', regiao: 'pico', premio: { caixotas: 280, itens: { fragmento: 9 } }, achou: 'O gelo se parte e solta centelhas azuis.' },
  { id: 'tocha_pico', hab: 'fogo', tipo: 'tocha', regiao: 'pico', premio: { caixotas: 280, itens: { pocao_grande: 4 } }, achou: 'O fogo derrete a neve em volta e aparece uma mochila congelada.' },
  { id: 'catavento_pico', hab: 'ar', tipo: 'catavento', regiao: 'pico', premio: { caixotas: 300, itens: { caixa_arcana: 4 } }, achou: 'O cata-vento espalha a neve e solta uma maleta presa no gelo.' },
  { id: 'mirante_pico', hab: 'ar', tipo: 'mirante', regiao: 'pico', premio: { caixotas: 320, itens: { elixir: 1 } }, achou: 'Acima das nuvens dá para ver o farol, do outro lado do mar.' },
  { id: 'fofa_ruinas', hab: 'terra', tipo: 'fofa', regiao: 'ruinas', premio: { caixotas: 420, itens: { fragmento: 11 } }, achou: 'Entre as lajes havia um baú pequeno, do tempo da cidade antiga.' },
  { id: 'espinheiro_ruinas', hab: 'fogo', tipo: 'espinheiro', regiao: 'ruinas', premio: { caixotas: 420, itens: { elixir: 1 } }, achou: 'O espinheiro queima e mostra uma alcova com um frasco intacto.' },
  { id: 'roda_ruinas', hab: 'agua', tipo: 'roda', regiao: 'ruinas', premio: { caixotas: 450, itens: { caixa_soberana: 1 } }, achou: 'A roda gira e a fonte antiga devolve uma maleta.' },
  { id: 'mirante_ruinas', hab: 'ar', tipo: 'mirante', regiao: 'ruinas', premio: { caixotas: 450, itens: { reanimador: 2 } }, achou: 'Do alto as ruínas formam um desenho. No meio dele havia uma mochila.' },
  { id: 'tocha_fundas', hab: 'fogo', tipo: 'tocha', regiao: 'ruinas2', premio: { caixotas: 560, itens: { elixir: 2 } }, achou: 'A chama fica roxa por um instante e aponta para um canto.' },
  { id: 'broto_fundas', hab: 'agua', tipo: 'broto', regiao: 'ruinas2', premio: { caixotas: 560, itens: { fragmento: 13 } }, achou: 'O broto abre pétalas de luz e solta centelhas violeta.' },
  { id: 'catavento_fundas', hab: 'ar', tipo: 'catavento', regiao: 'ruinas2', premio: { caixotas: 600, itens: { caixa_soberana: 2 } }, achou: 'O vento apaga as marcas do chão e deixa uma maleta à mostra.' },
  { id: 'rachada_fenda', hab: 'terra', tipo: 'rachada', regiao: 'fenda', premio: { caixotas: 800, itens: { caixa_soberana: 2 } }, achou: 'A pedra se abre. Lá dentro ainda havia luz.' },
  { id: 'tocha_fenda', hab: 'fogo', tipo: 'tocha', regiao: 'fenda', premio: { caixotas: 800, itens: { elixir: 3 } }, achou: 'Pela primeira vez em muito tempo, a Fenda tem uma sombra.' },
];
