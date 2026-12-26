// Habilidades de exploração (1.13): o que cada elemento faz fora de batalha e os pontos do mapa onde isso serve.
// Só dados. Onde cada ponto fica sai do próprio mapa (engine/exploracao.js); quem decide se vale e paga o prêmio é a Sessao.
// Cada habilidade vale para uma família de tipos (content/regras.js): Fogo; Água e Gelo; Terra (Planta, Pedra, Metal, Luta); Ar (Vento, Raio, Sombra).
// A Faísca é de quem é de Raio, ou de quem é da família Ar e sabe um golpe de raio.
export const HAB_EXPLORACAO = {
  fogo: { nome: 'Acender', el: 'fogo', icone: 'chama', desc: 'Acende tochas antigas e queima espinheiros secos.', falta: 'Isto pede fogo. Traga no time uma criatura de Fogo acordada.' },
  agua: { nome: 'Correnteza', el: 'agua', icone: 'gota', desc: 'Atravessa trechos calmos de água, gira rodas d’água e rega o que secou.', falta: 'Isto pede água. Traga no time uma criatura de Água ou de Gelo acordada.' },
  terra: { nome: 'Escavar', el: 'terra', icone: 'pedra', desc: 'Quebra pedras rachadas e desenterra o que está escondido.', falta: 'Isto pede força de Terra. Traga no time uma criatura de Planta, Pedra, Metal ou Luta acordada.' },
  ar: { nome: 'Rajada', el: 'ar', icone: 'vento', desc: 'Gira cata-ventos e leva o lumeiro até um ponto alto.', falta: 'Isto pede vento. Traga no time uma criatura de Vento, Raio ou Sombra acordada.' },
  raio: { nome: 'Faísca', el: 'ar', raio: true, icone: 'raio', desc: 'Liga máquinas antigas. Criaturas de Raio, ou de Vento e Sombra que saibam um golpe de raio.', falta: 'Isto pede eletricidade. Traga no time uma criatura de Raio acordada.' },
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
  maquina: { nome: 'Máquina antiga', verbo: 'Ligar', feito: 'Máquina ligada' },
};
export const PONTOS_DE_EXPLORACAO = [
  { id: 'fofa_campo', hab: 'terra', tipo: 'fofa', regiao: 'campo', premio: { caixotas: 40, itens: { petisco: 2 } }, achou: 'Debaixo da terra fofa havia um saquinho esquecido por algum viajante.' },
  { id: 'catavento_campo', hab: 'ar', tipo: 'catavento', regiao: 'campo', premio: { caixotas: 60, itens: { caixa_comum: 1 } }, achou: 'O cata-vento gira, range e solta uma maleta presa lá no alto.' },
  { id: 'tocha_bosque', hab: 'fogo', tipo: 'tocha', regiao: 'bosque', premio: { caixotas: 70, itens: { pocao: 1 } }, achou: 'Com a tocha acesa dá para ver um embrulho no oco da árvore ao lado.' },
  { id: 'rachada_bosque', hab: 'terra', tipo: 'rachada', regiao: 'bosque', premio: { caixotas: 90, itens: { remedio: 1 } }, achou: 'A pedra se parte e mostra um vão com coisas guardadas há muito tempo.' },
  { id: 'roda_lago', hab: 'agua', tipo: 'roda', regiao: 'lago', premio: { caixotas: 100, itens: { pocao_grande: 1 } }, achou: 'A roda volta a girar e o velho monjolo despeja o que estava preso na calha.' },
  { id: 'broto_lago', hab: 'agua', tipo: 'broto', regiao: 'lago', premio: { caixotas: 50, itens: { petisco: 3, essencia: 1 } }, achou: 'O broto bebe a água, cresce num instante e dá frutos doces.' },
  { id: 'travessia_lago', hab: 'agua', tipo: 'travessia', regiao: 'lago', pontas: [[201.5, 157.5], [207.5, 157.5]] },
  { id: 'maquina_pedreira', hab: 'raio', tipo: 'maquina', regiao: 'pedreira', premio: { caixotas: 150, itens: { essencia: 1 } }, achou: 'A máquina estala, acende uma luz e abre uma gaveta enferrujada.' },
  { id: 'rachada_pedreira', hab: 'terra', tipo: 'rachada', regiao: 'pedreira', premio: { caixotas: 120, itens: { caixa_comum: 2 } }, achou: 'Atrás da pedra havia um nicho de mineiro, com o que ele deixou para trás.' },
  { id: 'espinheiro_vulcao', hab: 'fogo', tipo: 'espinheiro', regiao: 'vulcao', premio: { caixotas: 160, itens: { reanimador: 1 } }, achou: 'O espinheiro vira cinza e deixa à mostra um baú pequeno, chamuscado.' },
  { id: 'mirante_vulcao', hab: 'ar', tipo: 'mirante', regiao: 'vulcao', premio: { caixotas: 140, itens: { pocao_grande: 1 } }, achou: 'Lá de cima dá para ver a ilha inteira. Alguém deixou uma mochila na pedra.' },
  { id: 'tocha_pico', hab: 'fogo', tipo: 'tocha', regiao: 'pico', premio: { caixotas: 180, itens: { pocao_grande: 1 } }, achou: 'O gelo em volta da tocha derrete e solta o que estava preso nele.' },
  { id: 'catavento_pico', hab: 'ar', tipo: 'catavento', regiao: 'pico', premio: { caixotas: 180, itens: { essencia: 1 } }, achou: 'O cata-vento espalha a neve e descobre uma maleta de montanhista.' },
  { id: 'maquina_ruinas', hab: 'raio', tipo: 'maquina', regiao: 'ruinas', premio: { caixotas: 260, itens: { caixa_arcana: 1 } }, achou: 'A máquina desperta, uma porta de pedra corre e mostra um cofre antigo.' },
  { id: 'tocha_ruinas', hab: 'fogo', tipo: 'tocha', regiao: 'ruinas', premio: { caixotas: 220, itens: { elixir: 1 } }, achou: 'A chama afasta o breu e mostra uma alcova que ninguém via há séculos.' },
  // 1.16, Ilha do Vitral
  { id: 'fofa_praia', hab: 'terra', tipo: 'fofa', regiao: 'praia', premio: { caixotas: 120, itens: { pocao_grande: 1 } }, achou: 'Na areia fofa havia uma garrafa lacrada, com moedas dentro.' },
  { id: 'catavento_praia', hab: 'ar', tipo: 'catavento', regiao: 'praia', premio: { caixotas: 110, itens: { petisco: 3 } }, achou: 'O cata-vento da praia gira e derruba um cesto preso na haste.' },
  { id: 'broto_mangue', hab: 'agua', tipo: 'broto', regiao: 'mangue', premio: { caixotas: 130, itens: { essencia: 1 } }, achou: 'O broto bebe a água doce e abre uma flor cheia de néctar.' },
  { id: 'rachada_bambuzal', hab: 'terra', tipo: 'rachada', regiao: 'bambuzal', premio: { caixotas: 150, itens: { remedio: 2 } }, achou: 'Atrás da pedra, um altar pequeno de lumeiros antigos, com oferendas.' },
  { id: 'tocha_bambuzal', hab: 'fogo', tipo: 'tocha', regiao: 'bambuzal', premio: { caixotas: 140, itens: { pocao_grande: 1 } }, achou: 'A tocha acende e mostra um embrulho amarrado no alto de um bambu.' },
  { id: 'mirante_dunas', hab: 'ar', tipo: 'mirante', regiao: 'dunas', premio: { caixotas: 170, itens: { reanimador: 1 } }, achou: 'Do alto dá para ver a ilha inteira, até a arena no meio do mar. Um viajante deixou a mochila aqui.' },
  { id: 'fofa_dunas', hab: 'terra', tipo: 'fofa', regiao: 'dunas', premio: { caixotas: 160, itens: { caixa_arcana: 1 } }, achou: 'Enterrada na duna, uma maleta que o vento escondeu há muito tempo.' },
  { id: 'catavento_turbinas', hab: 'ar', tipo: 'catavento', regiao: 'turbinas', premio: { caixotas: 190, itens: { essencia: 1 } }, achou: 'O cata-vento pega embalo e solta uma gaveta emperrada na base.' },
  { id: 'maquina_sucata', hab: 'raio', tipo: 'maquina', regiao: 'sucata', premio: { caixotas: 230, itens: { caixa_arcana: 1 } }, achou: 'A máquina tosse, acende e cospe uma maleta que estava presa na esteira.' },
  { id: 'tocha_baia', hab: 'fogo', tipo: 'tocha', regiao: 'baia', premio: { caixotas: 260, itens: { elixir: 1 } }, achou: 'A luz espanta a bruma e mostra o baú de um capitão, aberto pela maré.' },
];
