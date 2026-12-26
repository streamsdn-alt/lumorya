// Espécies: cada linhagem tem 3 formas (os lendários, uma só). base = [vida, ataque, defesa, velocidade, magia] no nível 1.
// el: o tipo (content/regras.js). ilha: 2 = espécie da Ilha do Vitral (quem não tem os Campos é da Ilha do Farol).
// aprende: habilidades ganhas ao chegar em cada forma (a inicial começa com duas).
// el2: o segundo tipo dos híbridos (1.16) · periodo: quando anda solta (0 manhã, 1 tarde, 2 noite; content/regras.js, PERIODOS)
// As chaves (lumis, polpim, lumaris…) são o que fica na gravação e no banco e NUNCA mudam; o que muda é só o nome exibido.
import { EXPANSAO } from './expansao.js';
export const ESPECIES = {
  lumis: {
    el: 'fogo', esp: 'Chamas', raridade: 'incomum', inicial: true, habitat: 'Entregue pela Anselma na Cidade do Farol',
    personalidade: 'Curioso e teimoso; acende sozinho quando fica animado.',
    formas: [
      { nome: 'Quibo', base: [44, 9, 9, 12, 13], aprende: ['brasa', 'labareda'], desc: 'Uma chama pequena que escolheu ter rosto.' },
      { nome: 'Quibara', base: [58, 13, 12, 15, 19], aprende: ['escudo_de_brasas'], desc: 'O fogo criou braços e uma crista de brasas.' },
      { nome: 'Quibarun', base: [80, 18, 17, 18, 27], aprende: ['erupcao'], desc: 'A chama da cabeça virou labareda e não apaga nem na chuva.' },
    ],
  },
  cascal: {
    el: 'pedra', esp: 'Pedras', raridade: 'incomum', inicial: true, habitat: 'Entregue pela Anselma na Cidade do Farol',
    personalidade: 'Calado e leal; prefere apanhar no lugar do lumeiro.',
    formas: [
      { nome: 'Mulbi', base: [46, 11, 13, 7, 8], aprende: ['investida', 'pedrada'], desc: 'Um seixo de cara fechada com musgo no cocuruto.' },
      { nome: 'Mulbano', base: [66, 15, 19, 9, 11], aprende: ['muralha'], desc: 'Ganhou ombros de granito e paciência de montanha.' },
      { nome: 'Mulbanoe', base: [92, 20, 27, 11, 15], aprende: ['terremoto'], desc: 'Um golem com torres nos ombros e o cristal aceso na cabeça.' },
    ],
  },
  cristil: {
    el: 'gelo', esp: 'Gelo', raridade: 'incomum', inicial: true, habitat: 'Entregue pela Anselma na Cidade do Farol',
    personalidade: 'Vaidoso e esperto; gosta de se ver refletido em tudo.',
    formas: [
      { nome: 'Fliku', base: [42, 9, 10, 11, 12], aprende: ['estilhaco', 'sopro_glacial'], desc: 'Um cristal de gelo que nunca derrete, nem no verão.' },
      { nome: 'Flikune', base: [60, 13, 14, 14, 18], aprende: ['nevoa_curativa'], desc: 'As lascas cresceram em coroa e o ar em volta esfria.' },
      { nome: 'Flikunesh', base: [82, 17, 19, 17, 26], aprende: ['nevasca'], desc: 'Traz o inverno consigo, com o mesmo sorriso de quando era lasca.' },
    ],
  },
  nimbu: {
    el: 'vento', esp: 'Vento', raridade: 'comum', habitat: 'Campos Dourados e Pico Boreal',
    personalidade: 'Avoado; segue qualquer brisa e se perde do próprio bando.',
    formas: [
      { nome: 'Zefiko', base: [38, 8, 8, 15, 13], aprende: ['sopro', 'rajada'], desc: 'Um pedaço de nuvem que desceu para ver o chão de perto.' },
      { nome: 'Zefikar', base: [54, 11, 11, 20, 18], aprende: ['danca_do_vento'], desc: 'Aprendeu a dobrar o vento em volta do corpo.' },
      { nome: 'Zefikarun', base: [76, 15, 15, 26, 26], aprende: ['ciclone'], desc: 'Uma nuvem inteira, com punhos de vento e péssimo humor.' },
    ],
  },
  estal: {
    el: 'raio', esp: 'Raio', raridade: 'incomum', habitat: 'Serra do Clarão e Ruínas Violeta',
    personalidade: 'Elétrico em todos os sentidos; não fica parado nem dormindo.',
    formas: [
      { nome: 'Mofru', base: [36, 13, 8, 17, 9], aprende: ['choque', 'raio_certeiro'], desc: 'Uma bola de estática que arrepia quem chega perto.' },
      { nome: 'Mofrundo', base: [52, 18, 11, 22, 12], aprende: ['descarga'], desc: 'Criou chifres de raio e gosto por tempestade.' },
      { nome: 'Mofrundare', base: [72, 25, 15, 28, 16], aprende: ['tempestade_de_raios'], desc: 'Uma estrela de pé, com raios dando voltas em torno dela.' },
    ],
  },
  umbri: {
    el: 'sombra', esp: 'Névoa sombria', raridade: 'raro', habitat: 'Ruínas Violeta; aparece mais à noite',
    personalidade: 'Brincalhão de mau gosto; adora assustar e depois ri sozinho.',
    formas: [
      { nome: 'Ezuvi', base: [40, 9, 9, 13, 14], aprende: ['susto', 'sombra_fria'], desc: 'Um fiapo de névoa de capa ao vento, com uma lua na testa.' },
      { nome: 'Ezuviko', base: [58, 12, 13, 16, 21], aprende: ['pesadelo'], desc: 'As mãos se soltaram do corpo e a capa enche de vento.' },
      { nome: 'Ezuvikoth', base: [78, 16, 17, 20, 30], aprende: ['eclipse'], desc: 'O vento leva seu manto de noite e as folhas dançam em volta.' },
    ],
  },
  gotal: {
    el: 'agua', esp: 'Oceano', raridade: 'comum', habitat: 'Campos Dourados (perto da água) e Lago Anil',
    personalidade: 'Carinhoso e chorão; qualquer coisa vira poça.',
    formas: [
      { nome: 'Plibo', base: [40, 8, 10, 12, 12], aprende: ['esguicho', 'chuva_boa'], desc: 'Uma gota que caiu do céu e resolveu ficar.' },
      { nome: 'Plibara', base: [60, 11, 14, 16, 18], aprende: ['onda_forte'], desc: 'A mesma gota, maior, que aprendeu a nadar com duas nadadeiras.' },
      { nome: 'Plibarun', base: [84, 15, 20, 19, 27], aprende: ['mare_alta'], desc: 'A gota coroada: uma crista de onda quebra em volta da testa.' },
    ],
  },
  borbul: {
    el: 'agua', esp: 'Oceano', raridade: 'incomum', habitat: 'Lago Anil',
    personalidade: 'Guloso e tranquilo; sopra bolhas quando está pensando.',
    formas: [
      { nome: 'Gludo', base: [50, 10, 11, 8, 10], aprende: ['bolhas', 'bolha_gigante'], desc: 'Um peixinho redondo que nada no ar sem perceber.' },
      { nome: 'Gludora', base: [70, 14, 16, 10, 14], aprende: ['mordida_funda'], desc: 'Cresceu para os lados e ganhou dentes.' },
      { nome: 'Gludorim', base: [96, 20, 21, 12, 19], aprende: ['abismo'], desc: 'Redondo como sempre, agora com dentes e uma lanterna própria.' },
    ],
  },
  nevim: {
    el: 'gelo', esp: 'Gelo', raridade: 'incomum', habitat: 'Pico Boreal',
    personalidade: 'Tímido e friorento, por incrível que pareça; não tira o cachecol.',
    formas: [
      { nome: 'Nipro', base: [46, 10, 11, 9, 11], aprende: ['bola_de_neve', 'geada'], desc: 'Uma bola de neve que ganhou um cachecol e nunca mais largou.' },
      { nome: 'Nipraru', base: [64, 14, 15, 11, 15], aprende: ['abraco_gelado'], desc: 'Criou juba de gelo e calçou luvas para não derreter os amigos.' },
      { nome: 'Nipranoe', base: [88, 20, 21, 13, 20], aprende: ['avalanche'], desc: 'Um gigante das neves de barba de pingentes, ainda de cachecol.' },
    ],
  },
  esporim: {
    el: 'planta', esp: 'Fungos', raridade: 'incomum', habitat: 'Floresta Verdante, na sombra',
    personalidade: 'Sonolento e educado; pede desculpa antes de soltar esporos.',
    formas: [
      { nome: 'Nubru', base: [44, 8, 11, 7, 11], aprende: ['cabecadinha', 'esporos_leves'], desc: 'Um cogumelo que anda devagar para não acordar ninguém.' },
      { nome: 'Nubrugo', base: [62, 11, 15, 9, 16], aprende: ['po_do_sono'], desc: 'Carrega os filhotes nos ombros e o sono no chapéu.' },
      { nome: 'Nubrugosh', base: [86, 15, 21, 11, 23], aprende: ['floresta_fungica'], desc: 'Uma colônia inteira que pensa junto e brilha no escuro.' },
    ],
  },
  seixim: {
    el: 'pedra', esp: 'Pedras', raridade: 'comum', habitat: 'Serra do Clarão e Vulcão Rubro',
    personalidade: 'Cabeça-dura no sentido literal; resolve tudo na trombada.',
    formas: [
      { nome: 'Duxi', base: [48, 12, 13, 6, 6], aprende: ['trombada', 'cabecada_bruta'], desc: 'Uma pedra de chifres com um dente só e muito orgulho.' },
      { nome: 'Duxano', base: [68, 17, 18, 8, 8], aprende: ['pele_de_pedra'], desc: 'Os chifres engrossaram e a paciência acabou.' },
      { nome: 'Duxanoth', base: [94, 24, 25, 10, 11], aprende: ['desmoronar'], desc: 'Os chifres viraram arcos e as rachaduras acendem por dentro.' },
    ],
  },
  chispim: {
    el: 'fogo', esp: 'Chamas', raridade: 'incomum', habitat: 'Vulcão Rubro',
    personalidade: 'Arisco e orgulhoso; só aceita carinho quando ninguém está olhando.',
    formas: [
      { nome: 'Fizco', base: [38, 14, 8, 15, 10], aprende: ['fagulha', 'faisca_dupla'], desc: 'Uma bolinha de fogo com orelhas acesas e cauda de faísca.' },
      { nome: 'Fizcaro', base: [54, 19, 11, 20, 13], aprende: ['garra_ardente'], desc: 'Virou gato de vez, com bigodes que soltam faísca.' },
      { nome: 'Fizcarune', base: [74, 26, 15, 26, 18], aprende: ['rugido_solar'], desc: 'Um felino de juba de fogo; a faísca da cauda agora são duas.' },
    ],
  },
  key: {
    el: 'fogo', esp: 'Chamas', raridade: 'epico', semMercado: true, habitat: 'Vulcão Rubro, raríssima; mais fácil na fenda secreta do vulcão',
    personalidade: 'Silenciosa e antiga; escolhe quem pode segurá-la.',
    formas: [
      { nome: 'Yurzo', base: [48, 13, 11, 14, 15], aprende: ['chama_arcana', 'corte_incandescente'], desc: 'Uma pequena chave encantada que flutua envolta em chamas.' },
      { nome: 'Yurzade', base: [68, 19, 15, 18, 21], aprende: ['espadas_da_forja'], desc: 'A chave ganhou um rosto de caveira e duas espadas flamejantes.' },
      { nome: 'Yurzadun', base: [92, 26, 20, 22, 30], aprende: ['julgamento_infernal'], desc: 'Uma caveira que flutua com duas espadas em órbita; da chave, guarda os dentes.' },
    ],
  },
  brasquito: {
    el: 'fogo', esp: 'Lava', raridade: 'comum', habitat: 'Vulcão Rubro',
    personalidade: 'Preguiçoso; passa o dia esquentando a barriga em pedra quente.',
    formas: [
      { nome: 'Vimbo', base: [44, 11, 11, 10, 9], aprende: ['fagulha', 'mordida_quente'], desc: 'Um lagartinho rasteiro com uma brasa na ponta do rabo.' },
      { nome: 'Vimbunga', base: [62, 15, 16, 12, 12], aprende: ['couraca_de_magma'], desc: 'As costas começam a virar rocha e a chama da cauda cresceu.' },
      { nome: 'Vimbungash', base: [86, 21, 23, 14, 16], aprende: ['erupcao'], desc: 'Costas de rocha rachada, lava viva e uma labareda na cauda.' },
    ],
  },
  fumix: {
    el: 'fogo', esp: 'Cinzas', raridade: 'incomum', habitat: 'Vulcão Rubro e Ruínas Violeta',
    personalidade: 'Curioso e escorregadio; entra por qualquer fresta.',
    formas: [
      { nome: 'Ozen', base: [36, 8, 8, 14, 14], aprende: ['brasa', 'cortina_de_fumaca'], desc: 'Uma baforada de fumaça que aprendeu a olhar de volta.' },
      { nome: 'Ozemar', base: [52, 11, 11, 18, 20], aprende: ['sufoco'], desc: 'Veste a fumaça como capuz e guarda uma brasa no peito.' },
      { nome: 'Ozemarun', base: [72, 15, 15, 23, 29], aprende: ['chuva_de_cinzas'], desc: 'O que sobra depois do incêndio, de manto vermelho e com raiva.' },
    ],
  },
  drakim: {
    el: 'fogo', esp: 'Dragões', raridade: 'epico', habitat: 'Vulcão Rubro',
    personalidade: 'Teimoso e leal; escolhe um lumeiro e não troca por nada.',
    formas: [
      { nome: 'Druvo', base: [46, 13, 10, 11, 11], aprende: ['fagulha', 'sopro_de_dragao'], desc: 'Um filhote de dragão que ainda tropeça nas próprias asas.' },
      { nome: 'Druvanka', base: [66, 19, 14, 15, 15], aprende: ['voo_rasante'], desc: 'Aprendeu a voar e não desce mais para pedir licença.' },
      { nome: 'Druvankor', base: [92, 27, 20, 20, 21], aprende: ['furia_draconica'], desc: 'Carrega uma fornalha no peito e o céu nas asas.' },
    ],
  },
  brotto: {
    el: 'planta', esp: 'Vegetação', raridade: 'comum', habitat: 'Campos Dourados e Floresta Verdante',
    personalidade: 'Dorminhoco; vira o broto para o sol e esquece do resto.',
    formas: [
      { nome: 'Lhumbe', base: [42, 10, 11, 8, 9], aprende: ['investida', 'folhada'], desc: 'Uma semente que criou pernas antes de criar juízo.' },
      { nome: 'Lhumbera', base: [60, 14, 16, 10, 13], aprende: ['raiz_sugadora'], desc: 'O corpo virou galho; as duas folhinhas continuam na cabeça.' },
      { nome: 'Lhumberac', base: [84, 19, 22, 12, 18], aprende: ['abraco_da_mata'], desc: 'Uma arvorezinha viva e florida, com o mesmo rosto de semente.' },
    ],
  },
  tortuga: {
    el: 'planta', esp: 'Cascos', raridade: 'comum', habitat: 'Lago Anil e Floresta Verdante',
    personalidade: 'Calma até demais; chega atrasada em tudo, menos na hora de comer.',
    formas: [
      { nome: 'Fopi', base: [46, 9, 13, 6, 9], aprende: ['trombada', 'casco_firme'], desc: 'Uma tartaruguinha que carrega um broto no casco.' },
      { nome: 'Fopinelo', base: [66, 13, 19, 7, 12], aprende: ['giro_de_casco'], desc: 'O casco ganhou cristas de pedra e o broto virou muda.' },
      { nome: 'Fopinelune', base: [94, 18, 27, 8, 16], aprende: ['terremoto'], desc: 'Cabeça erguida, casco de veios acesos e uma árvore de frutos de luz.' },
    ],
  },
  ferrito: {
    el: 'metal', esp: 'Metais', raridade: 'incomum', habitat: 'Serra do Clarão e Ruínas Violeta',
    personalidade: 'Metódico; aperta os próprios parafusos toda manhã.',
    formas: [
      { nome: 'Tobrun', base: [40, 12, 13, 8, 7], aprende: ['trombada', 'soco_de_ferro'], desc: 'Uma pepita de ferro com um parafuso na cabeça.' },
      { nome: 'Tobrugal', base: [58, 17, 19, 10, 9], aprende: ['blindagem'], desc: 'Uma armadura vazia que decidiu andar sozinha.' },
      { nome: 'Tobrugalto', base: [82, 24, 27, 12, 12], aprende: ['martelo_colossal'], desc: 'Um colosso de aço de núcleo aceso, ainda com o parafuso na cabeça.' },
    ],
  },
  cactim: {
    el: 'planta', esp: 'Vegetação', raridade: 'incomum', habitat: 'Serra do Clarão',
    personalidade: 'Carente, mas ninguém consegue abraçar.',
    formas: [
      { nome: 'Glyvu', base: [38, 11, 10, 11, 12], aprende: ['cabecadinha', 'chuva_de_espinhos'], desc: 'Um cacto bebê que ainda mora no vaso.' },
      { nome: 'Glyvura', base: [56, 16, 14, 14, 16], aprende: ['abraco_espinhoso'], desc: 'Saiu do vaso de braços erguidos e luvas de espinho.' },
      { nome: 'Glyvuris', base: [78, 22, 19, 17, 22], aprende: ['tempestade_de_areia'], desc: 'O rei das pedras secas, de coroa florida e manto de areia.' },
    ],
  },
  plumin: {
    el: 'vento', esp: 'Aves', raridade: 'comum', habitat: 'Campos Dourados e Floresta Verdante',
    personalidade: 'Tagarela; canta antes do sol nascer e depois que ele se põe.',
    formas: [
      { nome: 'Trizo', base: [42, 14, 10, 15, 9], aprende: ['bicada', 'rajada'], desc: 'Um pintinho redondo com o topete sempre ao vento.' },
      { nome: 'Trizane', base: [62, 20, 14, 21, 12], aprende: ['mergulho'], desc: 'Abriu as asas e descobriu que o chão é opcional.' },
      { nome: 'Trizanel', base: [86, 28, 19, 28, 17], aprende: ['furacao'], desc: 'Não precisa de asas enormes: basta o olhar e o tempo fecha.' },
    ],
  },
  raiuki: {
    el: 'raio', esp: 'Raios', raridade: 'raro', habitat: 'Serra do Clarão e Pico Boreal',
    personalidade: 'Inquieto; não consegue ficar parado nem dormindo.',
    formas: [
      { nome: 'Lelumo', base: [40, 12, 9, 14, 12], aprende: ['choque', 'mordida_eletrica'], desc: 'Um filhote de lobo com um raio desenhado na testa.' },
      { nome: 'Lelumare', base: [58, 17, 12, 20, 17], aprende: ['uivo_trovejante'], desc: 'Um lobo jovem de crina eriçada, com faíscas nas pontas do pelo.' },
      { nome: 'Lelumarek', base: [80, 24, 17, 26, 24], aprende: ['tempestade_de_raios'], desc: 'O lobo alfa: crina de tempestade e raios correndo pelo pelo.' },
    ],
  },
  polpim: {
    el: 'agua', esp: 'Moluscos', raridade: 'incomum', habitat: 'Lago Anil',
    personalidade: 'Arteiro; esconde as coisas dos outros e esquece onde pôs.',
    formas: [
      { nome: 'Xufi', base: [40, 11, 9, 11, 12], aprende: ['esguicho', 'jato_de_tinta'], desc: 'Um polvinho cabeçudo de quatro perninhas.' },
      { nome: 'Xufino', base: [58, 16, 12, 14, 17], aprende: ['aperto'], desc: 'Seis tentáculos, nenhuma boa intenção.' },
      { nome: 'Xufinel', base: [82, 22, 17, 17, 24], aprende: ['abraco_do_kraken'], desc: 'Quatro tentáculos grossos e o mesmo rosto de quando era polvinho.' },
    ],
  },
  lumaris: {
    el: 'agua', esp: 'Luzes do mar', raridade: 'raro', habitat: 'Lago Anil e Ruínas Violeta',
    personalidade: 'Sonhadora; flutua para onde a correnteza quiser.',
    formas: [
      { nome: 'Lhozi', base: [36, 7, 9, 12, 15], aprende: ['bolhas', 'luz_calmante'], desc: 'Uma água-viva pequenina com uma luz acesa por dentro.' },
      { nome: 'Lhozira', base: [52, 9, 13, 15, 22], aprende: ['ferroada'], desc: 'O sino ganhou renda e as fitas ficaram compridas.' },
      { nome: 'Lhozirane', base: [74, 12, 18, 18, 31], aprende: ['clarao_abissal'], desc: 'A rainha do abismo, coroada de espinhos de luz e de rosto à mostra.' },
    ],
  },
  // ---------- 1.16: as 24 espécies da Ilha do Vitral (ilha: 2), na ordem das regiões ----------
  soquim: {
    el: 'luta', esp: 'Crustáceos', raridade: 'comum', ilha: 2, habitat: 'Praia de Vidro',
    personalidade: 'Briguento de bom coração; cumprimenta todo mundo com um soquinho.',
    formas: [
      { nome: 'Ogalu', base: [44, 13, 11, 11, 6], aprende: ['soquinho', 'sequencia'], desc: 'Um caranguejinho que nasceu com luvas no lugar das pinças.' },
      { nome: 'Ogaluno', base: [60, 18, 15, 14, 8], aprende: ['guarda_alta'], desc: 'Treina socando as ondas e nunca baixa a guarda.' },
      { nome: 'Ogalundo', base: [84, 25, 21, 17, 11], aprende: ['nocaute'], desc: 'Campeão das marés: um soco dele abre caminho no mar.' },
    ],
  },
  castelim: {
    el: 'pedra', esp: 'Areia', raridade: 'comum', ilha: 2, habitat: 'Praia de Vidro e Dunas Âmbar',
    personalidade: 'Paciente; desmancha de vergonha e se refaz sozinho.',
    formas: [
      { nome: 'Nhoko', base: [46, 8, 14, 7, 9], aprende: ['punhado_de_areia', 'pedrada'], desc: 'Um baldinho de areia que criou rosto e torre.' },
      { nome: 'Nhokara', base: [63, 12, 20, 9, 13], aprende: ['muralha'], desc: 'Ganhou muralhas e uma bandeirinha no topo.' },
      { nome: 'Nhokarum', base: [88, 16, 27, 11, 18], aprende: ['tempestade_de_areia'], desc: 'Uma fortaleza de areia que nenhuma onda derruba.' },
    ],
  },
  foquim: {
    el: 'agua', esp: 'Focas', raridade: 'comum', ilha: 2, habitat: 'Praia de Vidro e Baía da Fenda',
    personalidade: 'Brincalhona; bate palmas para qualquer coisa.',
    formas: [
      { nome: 'Barug', base: [45, 10, 10, 10, 9], aprende: ['bolhas', 'bola_de_praia'], desc: 'Uma foquinha que equilibra tudo no focinho.' },
      { nome: 'Barugal', base: [62, 15, 14, 12, 12], aprende: ['chuva_boa'], desc: 'Nada em silêncio e aparece onde menos se espera.' },
      { nome: 'Barugalem', base: [86, 20, 19, 15, 17], aprende: ['onda_gigante'], desc: 'A líder do bando, de pelo claro como céu de verão.' },
    ],
  },
  picolim: {
    el: 'gelo', esp: 'Gelados', raridade: 'incomum', ilha: 2, habitat: 'Praia de Vidro',
    personalidade: 'Medroso com o sol; corre para qualquer sombra.',
    formas: [
      { nome: 'Qizu', base: [41, 8, 9, 13, 14], aprende: ['estilhaco', 'sopro_glacial'], desc: 'Um picolé que fugiu do carrinho antes de derreter.' },
      { nome: 'Qizuna', base: [56, 12, 13, 17, 19], aprende: ['geada'], desc: 'Cresceu, ganhou cobertura e ainda não derreteu.' },
      { nome: 'Qizunoe', base: [78, 16, 18, 21, 27], aprende: ['granizo'], desc: 'Um colosso gelado de três sabores e nenhum juízo.' },
    ],
  },
  manguim: {
    el: 'planta', esp: 'Mangue', raridade: 'comum', ilha: 2, habitat: 'Mangue Violeta',
    personalidade: 'Calmo e grudento; não solta de quem gosta.',
    formas: [
      { nome: 'Yulmi', base: [45, 10, 12, 7, 9], aprende: ['cabecadinha', 'chicote_de_raiz'], desc: 'Uma muda de mangue que anda nas pontas das raízes.' },
      { nome: 'Yulmira', base: [62, 14, 17, 9, 13], aprende: ['raiz_sugadora'], desc: 'As raízes viraram pernas compridas, firmes na lama.' },
      { nome: 'Yulmirae', base: [86, 19, 23, 11, 18], aprende: ['mare_de_raizes'], desc: 'Um mangue inteiro que resolveu sair do lugar.' },
    ],
  },
  coquim: {
    el: 'planta', esp: 'Cocos', raridade: 'comum', ilha: 2, habitat: 'Praia de Vidro e Mangue Violeta',
    personalidade: 'Teimoso; só acorda quando cai.',
    formas: [
      { nome: 'Karkub', base: [48, 11, 14, 6, 6], aprende: ['cabecadinha', 'cocada'], desc: 'Um coco que rola pela areia de cara amarrada.' },
      { nome: 'Karkubal', base: [66, 16, 19, 8, 8], aprende: ['casco_firme'], desc: 'Cabeça dura por fora, água doce por dentro.' },
      { nome: 'Karkubash', base: [92, 22, 26, 10, 11], aprende: ['chuva_de_cocos'], desc: 'Virou coqueiro e joga os próprios cocos.' },
    ],
  },
  sumbo: {
    el: 'luta', esp: 'Sapos', raridade: 'incomum', ilha: 2, habitat: 'Mangue Violeta',
    personalidade: 'Sério no treino e guloso no resto.',
    formas: [
      { nome: 'Vizu', base: [50, 10, 11, 6, 6], aprende: ['empurrao', 'barrigada'], desc: 'Um sapinho que treina empurrando pedras do brejo.' },
      { nome: 'Vizural', base: [69, 15, 15, 7, 8], aprende: ['postura_firme'], desc: 'Bate o pé na lama e o mangue inteiro escuta.' },
      { nome: 'Vizuralis', base: [96, 20, 21, 9, 11], aprende: ['pisao'], desc: 'O grande campeão: ninguém o tira do lugar.' },
    ],
  },
  enguim: {
    el: 'raio', esp: 'Peixes', raridade: 'incomum', ilha: 2, habitat: 'Mangue Violeta',
    personalidade: 'Nervosa; qualquer barulho vira faísca.',
    formas: [
      { nome: 'Orek', base: [42, 12, 9, 14, 10], aprende: ['choque', 'mordida_eletrica'], desc: 'Uma enguia miúda que dá choquinhos de susto.' },
      { nome: 'Orekan', base: [58, 17, 12, 18, 14], aprende: ['descarga'], desc: 'Risca a água do mangue como um fio aceso.' },
      { nome: 'Orekanoth', base: [80, 24, 17, 22, 20], aprende: ['correnteza_viva'], desc: 'Um trovão comprido que nada.' },
    ],
  },
  bambim: {
    el: 'luta', esp: 'Macacos', raridade: 'comum', ilha: 2, habitat: 'Bambuzal Âmbar',
    personalidade: 'Arteiro e exibido; treina para a plateia.',
    formas: [
      { nome: 'Hesvi', base: [41, 12, 8, 16, 7], aprende: ['bastonada', 'giro_de_bastao'], desc: 'Um macaquinho que não larga a varinha de bambu.' },
      { nome: 'Hesvione', base: [56, 17, 12, 20, 10], aprende: ['salto_mortal'], desc: 'Gira a vara tão depressa que ela canta.' },
      { nome: 'Hesvionar', base: [78, 24, 16, 25, 14], aprende: ['tufao_de_bambu'], desc: 'Mestre do bastão: defende o bambuzal sozinho.' },
    ],
  },
  louvim: {
    el: 'luta', esp: 'Insetos', raridade: 'raro', ilha: 2, habitat: 'Bambuzal Âmbar',
    personalidade: 'Concentrado; encara qualquer um que entre no canto dele.',
    formas: [
      { nome: 'Dalquo', base: [40, 15, 8, 17, 8], aprende: ['talho', 'corte_certeiro'], desc: 'Um louva-a-deus pequeno, já em postura de luta.' },
      { nome: 'Dalquora', base: [55, 20, 12, 22, 11], aprende: ['danca_das_laminas'], desc: 'As foices cresceram e cortam bambu de um golpe.' },
      { nome: 'Dalquorim', base: [76, 28, 16, 27, 15], aprende: ['ceifada'], desc: 'Imóvel até o último instante; depois, só o vento.' },
    ],
  },
  brisim: {
    el: 'vento', esp: 'Aves', raridade: 'incomum', ilha: 2, habitat: 'Bambuzal Âmbar e Vale dos Ventos',
    personalidade: 'Apressado; nunca pousa por mais de um segundo.',
    formas: [
      { nome: 'Auken', base: [40, 15, 9, 20, 9], aprende: ['bicada', 'voo_ligeiro'], desc: 'Um beija-flor do tamanho de uma flor.' },
      { nome: 'Aukendar', base: [52, 19, 11, 25, 13], aprende: ['nectar'], desc: 'Bate as asas tão rápido que levanta brisa.' },
      { nome: 'Aukendaru', base: [72, 26, 15, 31, 18], aprende: ['mil_bicadas'], desc: 'Por onde passa, as flores se abrem e o vento muda.' },
    ],
  },
  tatuco: {
    el: 'metal', esp: 'Couraças', raridade: 'comum', ilha: 2, habitat: 'Dunas Âmbar e Pátio do Latão',
    personalidade: 'Desconfiado; dorme enrolado e de olho aberto.',
    formas: [
      { nome: 'Hargo', base: [46, 10, 14, 7, 6], aprende: ['pancada', 'rolamento'], desc: 'Um tatu de chapa fina que se enrola ao menor susto.' },
      { nome: 'Hargoven', base: [63, 14, 19, 9, 8], aprende: ['blindagem'], desc: 'A couraça engrossou e brilha no sol das dunas.' },
      { nome: 'Hargovendo', base: [88, 19, 26, 11, 11], aprende: ['bala_de_canhao'], desc: 'Enrolado, é uma bola de titânio que não para.' },
    ],
  },
  solim: {
    el: 'fogo', esp: 'Sóis', raridade: 'raro', ilha: 2, habitat: 'Dunas Âmbar',
    personalidade: 'Radiante e vaidoso; foge de nuvem.',
    formas: [
      { nome: 'Gombu', base: [40, 7, 9, 15, 18], aprende: ['brasa', 'raio_de_sol'], desc: 'Um solzinho que desceu para brincar na areia.' },
      { nome: 'Gombaru', base: [55, 10, 13, 19, 24], aprende: ['meio_dia'], desc: 'Os raios cresceram e esquentam as dunas.' },
      { nome: 'Gombaruk', base: [76, 14, 18, 23, 34], aprende: ['explosao_solar'], desc: 'O meio-dia em pessoa: não faz sombra.' },
    ],
  },
  pipim: {
    el: 'vento', esp: 'Pipas', raridade: 'comum', ilha: 2, habitat: 'Vale dos Ventos',
    personalidade: 'Livre e distraída; vai para onde o vento manda.',
    formas: [
      { nome: 'Zondru', base: [41, 8, 8, 17, 15], aprende: ['sopro', 'rabiola'], desc: 'Uma pipa que soltou da linha e criou vontade.' },
      { nome: 'Zondruka', base: [56, 11, 12, 22, 20], aprende: ['danca_do_vento'], desc: 'Metade pipa, metade papagaio, toda colorida.' },
      { nome: 'Zondrukash', base: [78, 15, 16, 27, 28], aprende: ['ciclone'], desc: 'Dança no vento forte com rabiola de arco-íris.' },
    ],
  },
  albim: {
    el: 'vento', esp: 'Aves', raridade: 'incomum', ilha: 2, habitat: 'Vale dos Ventos e Baía da Fenda',
    personalidade: 'Sereno; observa tudo lá do alto.',
    formas: [
      { nome: 'Gromval', base: [46, 11, 10, 13, 8], aprende: ['bicada', 'mergulho'], desc: 'Um filhote de albatroz que ainda aprende a planar.' },
      { nome: 'Gromvalde', base: [63, 16, 14, 16, 11], aprende: ['danca_do_vento'], desc: 'Atravessa o vale inteiro sem bater as asas.' },
      { nome: 'Gromvaldur', base: [88, 22, 19, 20, 15], aprende: ['furacao'], desc: 'Asas tão largas que carregam a tempestade.' },
    ],
  },
  vagalim: {
    el: 'raio', esp: 'Luzes', raridade: 'comum', ilha: 2, habitat: 'Vale dos Ventos',
    personalidade: 'Sociável; só anda em turma.',
    formas: [
      { nome: 'Loyru', base: [37, 7, 8, 16, 15], aprende: ['pisca', 'pisca_pisca'], desc: 'Um vaga-lume que pisca quando fica contente.' },
      { nome: 'Loyrune', base: [52, 9, 12, 20, 20], aprende: ['ofuscar'], desc: 'A luz ficou forte e ilumina o caminho do bando.' },
      { nome: 'Loyrunath', base: [72, 13, 16, 25, 28], aprende: ['clarao_total'], desc: 'Uma lanterna viva que faz a noite virar dia.' },
    ],
  },
  pilhim: {
    el: 'raio', esp: 'Pilhas', raridade: 'incomum', ilha: 2, habitat: 'Vale dos Ventos e Pátio do Latão',
    personalidade: 'Disposto de manhã e mole à noite.',
    formas: [
      { nome: 'Zeptu', base: [44, 8, 11, 10, 14], aprende: ['pisca', 'curto_circuito'], desc: 'Uma pilha pequena, sempre meio carregada.' },
      { nome: 'Zeptuma', base: [60, 12, 15, 13, 19], aprende: ['recarga'], desc: 'Guarda a energia das turbinas para os dias sem vento.' },
      { nome: 'Zeptumar', base: [84, 16, 21, 16, 27], aprende: ['sobrecarga'], desc: 'Uma bateria ambulante que acende a ilha.' },
    ],
  },
  latinha: {
    el: 'metal', esp: 'Sucata', raridade: 'comum', ilha: 2, habitat: 'Pátio do Latão',
    personalidade: 'Barulhenta e leal; coleciona tampinhas.',
    formas: [
      { nome: 'Ivivi', base: [43, 10, 14, 8, 7], aprende: ['pancada', 'soco_de_ferro'], desc: 'Uma lata amassada que ganhou pernas e opinião.' },
      { nome: 'Ivivane', base: [59, 15, 19, 11, 9], aprende: ['blindagem'], desc: 'Juntou outras latas e virou um robô de sucata.' },
      { nome: 'Ivivanesh', base: [82, 20, 26, 13, 13], aprende: ['rolo_compressor'], desc: 'Um titã de lata remendada, orgulhoso de cada amassado.' },
    ],
  },
  grenim: {
    el: 'metal', esp: 'Máquinas', raridade: 'raro', ilha: 2, habitat: 'Pátio do Latão',
    personalidade: 'Metódico; não suporta nada fora do lugar.',
    formas: [
      { nome: 'Pazelo', base: [42, 12, 12, 13, 10], aprende: ['pancada', 'giro_dentado'], desc: 'Uma engrenagem solta que aprendeu a girar sozinha.' },
      { nome: 'Pazeluno', base: [58, 17, 17, 17, 14], aprende: ['engrenar'], desc: 'Rodas dentadas que giram sem parar de pensar.' },
      { nome: 'Pazelundra', base: [80, 24, 23, 21, 19], aprende: ['maquina_total'], desc: 'Uma máquina inteira que funciona por conta própria.' },
    ],
  },
  cavalim: {
    el: 'agua', esp: 'Peixes', raridade: 'incomum', ilha: 2, habitat: 'Baía da Fenda',
    personalidade: 'Elegante e arisco; some ao menor movimento.',
    formas: [
      { nome: 'Ghunko', base: [40, 8, 9, 15, 14], aprende: ['esguicho', 'redemoinho'], desc: 'Um cavalo-marinho miúdo que nada de pé.' },
      { nome: 'Ghunkara', base: [55, 12, 13, 19, 19], aprende: ['onda_forte'], desc: 'A crina virou barbatana e ele corta a correnteza.' },
      { nome: 'Ghunkaroth', base: [76, 16, 18, 24, 27], aprende: ['tromba_dagua'], desc: 'Cavalga a maré com a crina cheia de espuma.' },
    ],
  },
  coralim: {
    el: 'pedra', esp: 'Corais', raridade: 'incomum', ilha: 2, habitat: 'Baía da Fenda',
    personalidade: 'Quieto; cresce um pouquinho por dia e acha ótimo.',
    formas: [
      { nome: 'Uzhelo', base: [45, 8, 13, 8, 12], aprende: ['esguicho', 'espinho_de_coral'], desc: 'Um galhinho de coral de olhos curiosos.' },
      { nome: 'Uzhelune', base: [62, 12, 18, 10, 17], aprende: ['muralha'], desc: 'Cresceu em ramos e dá abrigo aos peixinhos.' },
      { nome: 'Uzhelundo', base: [86, 16, 25, 12, 24], aprende: ['recife_vivo'], desc: 'Um recife que anda, firme como muro.' },
    ],
  },
  velim: {
    el: 'sombra', esp: 'Assombros', raridade: 'incomum', ilha: 2, habitat: 'Baía da Fenda; aparece mais à noite',
    personalidade: 'Melancólico e gentil; acende sozinho quando alguém tem medo.',
    formas: [
      { nome: 'Razhi', base: [41, 6, 9, 11, 16], aprende: ['susto', 'fogo_fatuo'], desc: 'Uma vela de navio que continuou acesa depois do naufrágio.' },
      { nome: 'Razhiko', base: [56, 9, 13, 14, 22], aprende: ['sombra_fria'], desc: 'A chama fria alumia o convés dos navios afundados.' },
      { nome: 'Razhikun', base: [78, 12, 18, 17, 31], aprende: ['ultima_chama'], desc: 'A luz que guia os navios fantasmas para a baía.' },
    ],
  },
  ancorim: {
    el: 'sombra', esp: 'Assombros', raridade: 'raro', ilha: 2, habitat: 'Baía da Fenda',
    personalidade: 'Rancoroso; não esquece quem o deixou para trás.',
    formas: [
      { nome: 'Pimfu', base: [48, 13, 14, 7, 8], aprende: ['ancorada', 'corrente_fria'], desc: 'Uma âncora pequena que o mar não quis.' },
      { nome: 'Pimfuno', base: [66, 18, 19, 9, 11], aprende: ['ferrugem'], desc: 'Arrasta a corrente e assombra o cais.' },
      { nome: 'Pimfunela', base: [92, 25, 26, 11, 15], aprende: ['naufragio'], desc: 'A alma de um navio inteiro presa numa âncora.' },
    ],
  },
  corvim: {
    el: 'sombra', esp: 'Aves', raridade: 'epico', ilha: 2, habitat: 'Baía da Fenda; raríssimo',
    personalidade: 'Esperto e desconfiado; troca qualquer coisa por algo que brilhe.',
    formas: [
      { nome: 'Dobrak', base: [44, 14, 9, 18, 11], aprende: ['bicada', 'pena_sombria'], desc: 'Um corvinho de penas escuras que guarda coisas brilhantes.' },
      { nome: 'Dobrakel', base: [60, 20, 13, 23, 16], aprende: ['rapina'], desc: 'As penas soltam sombra quando ele voa.' },
      { nome: 'Dobrakeno', base: [84, 27, 18, 29, 22], aprende: ['revoada_negra'], desc: 'Onde ele pousa, anoitece mais cedo.' },
    ],
  },
  // ---------- Lendários: um por ilha, fora das 24. Uma forma só (não evoluem), com versão prismático ----------
  tormentigre: {
    el: 'raio', esp: 'Lendas', raridade: 'lendario', habitat: 'Serra do Clarão; só aparece para quem venceu o Heitor',
    personalidade: 'Orgulhoso e indomável; só respeita quem não recua.',
    formas: [
      { nome: 'Sorvhael', base: [102, 32, 23, 31, 25], aprende: ['choque', 'garra_trovao', 'rugido_da_tormenta', 'tempestade_viva'], desc: 'O tigre da tempestade: a juba é uma nuvem carregada e, quando ruge, troveja na ilha inteira.' },
    ],
  },
  lobreu: {
    el: 'sombra', esp: 'Lendas', raridade: 'lendario', ilha: 2, habitat: 'Baía da Fenda; só aparece para quem venceu a campeã da Ilha do Vitral',
    personalidade: 'Solitário e antigo; dorme de dia e vigia a ilha à noite.',
    formas: [
      { nome: 'Kuzael', base: [106, 26, 26, 27, 34], aprende: ['susto', 'mordida_do_eclipse', 'lua_negra', 'eclipse_total'], desc: 'O lobo do eclipse: quando levanta a cabeça, o dia escurece.' },
    ],
  },
  ...EXPANSAO,   // 1.16: mais 21 espécies e 2 lendários por ilha (content/expansao.js)
};
// O período das espécies que já existiam (as novas trazem o delas): 15 espécies por período em cada ilha.
const PERIODO_DAS_ANTIGAS = [
  ['brotto', 'plumin', 'gotal', 'tortuga', 'seixim', 'brasquito', 'cactim', 'cristil', 'soquim', 'foquim', 'manguim', 'bambim', 'brisim', 'tatuco', 'pipim', 'latinha'],
  ['nimbu', 'esporim', 'borbul', 'ferrito', 'chispim', 'polpim', 'cascal', 'lumis', 'castelim', 'coquim', 'sumbo', 'louvim', 'solim', 'albim', 'pilhim', 'cavalim'],
  ['umbri', 'estal', 'raiuki', 'lumaris', 'fumix', 'drakim', 'key', 'nevim', 'picolim', 'enguim', 'vagalim', 'grenim', 'coralim', 'velim', 'ancorim', 'corvim', 'tormentigre', 'lobreu'],
];
PERIODO_DAS_ANTIGAS.forEach((l, p) => l.forEach(sp => { ESPECIES[sp].periodo = p; }));
// os tipos de uma espécie: um, ou dois nos híbridos
export const tiposDe = sp => { const s = ESPECIES[sp]; return !s ? [] : s.el2 ? [s.el, s.el2] : [s.el]; };
export const periodoDaEspecie = sp => (ESPECIES[sp] ? ESPECIES[sp].periodo : 0);
// As 45 espécies de cada ilha (sem os lendários) e os lendários. A ordem é a do luminário.
export const ilhaDe = sp => (ESPECIES[sp] && ESPECIES[sp].ilha) || 1;
export const ehLendario = sp => !!ESPECIES[sp] && ESPECIES[sp].raridade === 'lendario';
export const especiesDaIlha = n => Object.keys(ESPECIES).filter(sp => ilhaDe(sp) === n && !ehLendario(sp));
export const LENDARIOS = Object.keys(ESPECIES).filter(ehLendario);

// Nomes exibidos até a versão 1.2.0 → nome de hoje. Serve só para textos antigos já gravados (histórico de vendas e trocas).
export const NOMES_ANTIGOS = {};
// Nome de hoje para um registro de histórico: pela espécie e forma quando o registro as tem, ou traduzindo o nome antigo.
export const nomeDoRegistro = x => !x ? '' : x.sp && ESPECIES[x.sp] && ESPECIES[x.sp].formas[x.est] ? ESPECIES[x.sp].formas[x.est].nome : NOMES_ANTIGOS[x.nome] || x.nome;
