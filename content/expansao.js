// Expansão 1.16: 21 espécies novas por ilha (45 em cada) e mais dois lendários por ilha (três em cada, um por período do dia).
// Gerado por um script de uso único, a partir de client/sprites/expansao/lista.js. el2 = segundo tipo dos híbridos · periodo: 0 manhã, 1 tarde, 2 noite
export const EXPANSAO = {
  abelim: {
    el: 'vento', el2: 'planta', esp: 'Insetos', raridade: 'comum', periodo: 0, habitat: 'Campos Dourados, de manhã',
    personalidade: 'Trabalhadora e zangada com quem pisa nas flores.',
    formas: [
      { nome: 'Bimbe', base: [41, 12, 8, 14, 9], aprende: ['bicada', 'chuva_de_espinhos'], desc: 'Uma abelhinha gorducha que carrega uma flor para onde vai.' },
      { nome: 'Bimbera', base: [54, 17, 11, 20, 12], aprende: ['voo_ligeiro'], desc: 'Trocou o ferrão por uma lança e defende a colmeia sozinha.' },
      { nome: 'Bimberath', base: [74, 24, 15, 28, 17], aprende: ['mil_bicadas'], desc: 'A rainha dos Campos: onde ela pousa, o jardim inteiro floresce.' },
    ],
  },
  coelim: {
    el: 'luta', esp: 'Coelhos', raridade: 'comum', periodo: 0, habitat: 'Campos Dourados, de manhã',
    personalidade: 'Agitado; não consegue ficar parado nem dormindo.',
    formas: [
      { nome: 'Cozu', base: [43, 12, 9, 14, 7], aprende: ['empurrao', 'sequencia'], desc: 'Tem os pés maiores que a coragem, e foge pulando.' },
      { nome: 'Cozuna', base: [57, 16, 12, 20, 9], aprende: ['salto_mortal'], desc: 'Descobriu que o pulo também serve de chute.' },
      { nome: 'Cozunar', base: [78, 23, 17, 28, 13], aprende: ['pisao'], desc: 'Um chute dele derruba árvore. Treina todo dia ao nascer do sol.' },
    ],
  },
  lanim: {
    el: 'raio', esp: 'Ovelhas', raridade: 'comum', periodo: 1, habitat: 'Campos Dourados, à tarde',
    personalidade: 'Mansa, mas dá choque em quem tenta fazer carinho.',
    formas: [
      { nome: 'Drimo', base: [47, 7, 10, 7, 13], aprende: ['pisca', 'pisca_pisca'], desc: 'A lã guarda as faíscas de quando ela se esfrega na grama.' },
      { nome: 'Drimane', base: [63, 10, 14, 10, 18], aprende: ['recarga'], desc: 'Os chifres nasceram em zigue-zague, e a lã vive arrepiada.' },
      { nome: 'Drimaneth', base: [86, 14, 20, 14, 26], aprende: ['sobrecarga'], desc: 'Carrega uma tempestade na lã. O rebanho inteiro anda atrás dele.' },
    ],
  },
  galim: {
    el: 'luta', esp: 'Aves', raridade: 'incomum', periodo: 0, habitat: 'Campos Dourados, de manhã',
    personalidade: 'Convencido; canta vitória antes da briga.',
    formas: [
      { nome: 'Eklo', base: [44, 12, 9, 13, 6], aprende: ['bicada', 'corte_certeiro'], desc: 'Um pintinho invocado que estufa o peito para qualquer um.' },
      { nome: 'Eklora', base: [58, 17, 13, 18, 9], aprende: ['guarda_alta'], desc: 'A crista virou moicano e as esporas cresceram.' },
      { nome: 'Ekloran', base: [80, 24, 18, 26, 12], aprende: ['nocaute'], desc: 'Campeão do terreiro: nunca perdeu uma briga antes do café da manhã.' },
    ],
  },
  girim: {
    el: 'planta', el2: 'fogo', esp: 'Flores', raridade: 'incomum', periodo: 1, habitat: 'Campos Dourados, à tarde',
    personalidade: 'Calmo; passa o dia virado para o sol.',
    formas: [
      { nome: 'Dhoskel', base: [44, 7, 9, 8, 16], aprende: ['cabecadinha', 'folhada'], desc: 'Um botão fechado que ainda está guardando calor.' },
      { nome: 'Dhoskelin', base: [58, 9, 13, 11, 22], aprende: ['raio_de_sol'], desc: 'Abriu as pétalas e anda atrás do sol pelos Campos.' },
      { nome: 'Dhoskelund', base: [80, 13, 18, 15, 31], aprende: ['explosao_solar'], desc: 'O miolo queima como brasa: guarda o sol do dia inteiro para a noite.' },
    ],
  },
  ursim: {
    el: 'luta', esp: 'Ursos', raridade: 'incomum', periodo: 1, habitat: 'Floresta Verdante, à tarde',
    personalidade: 'Dorminhoco e bonachão, até roubarem o mel dele.',
    formas: [
      { nome: 'Fendu', base: [51, 13, 11, 6, 6], aprende: ['soquinho', 'barrigada'], desc: 'Um filhote que enfaixa as patas para parecer lutador.' },
      { nome: 'Fendura', base: [67, 18, 16, 8, 8], aprende: ['guarda_alta'], desc: 'Aprendeu a ficar em pé e a socar tronco de árvore.' },
      { nome: 'Fendurak', base: [92, 26, 22, 11, 11], aprende: ['nocaute'], desc: 'Grande e tranquilo. Quem viu o soco dele não esquece.' },
    ],
  },
  ouricim: {
    el: 'metal', esp: 'Ouriços', raridade: 'comum', periodo: 0, habitat: 'Floresta Verdante, de manhã',
    personalidade: 'Desconfiado; vira bola no primeiro susto.',
    formas: [
      { nome: 'Wezi', base: [46, 10, 14, 6, 6], aprende: ['pancada', 'giro_dentado'], desc: 'Os espinhos são de metal fino e tilintam quando ele anda.' },
      { nome: 'Wezira', base: [61, 14, 19, 9, 9], aprende: ['blindagem'], desc: 'Os espinhos cresceram como agulhas de aço.' },
      { nome: 'Weziranth', base: [84, 20, 27, 12, 12], aprende: ['bala_de_canhao'], desc: 'Uma bola de lâminas. Rola morro abaixo e nada fica no caminho.' },
    ],
  },
  corujim: {
    el: 'sombra', el2: 'vento', esp: 'Aves', raridade: 'incomum', periodo: 2, habitat: 'Floresta Verdante, à noite',
    personalidade: 'Calada e observadora; sabe tudo o que acontece na Floresta.',
    formas: [
      { nome: 'Unkelo', base: [43, 7, 9, 13, 13], aprende: ['susto', 'rajada'], desc: 'Uma corujinha que só abre os olhos quando o sol se põe.' },
      { nome: 'Unkelira', base: [57, 10, 12, 18, 18], aprende: ['pesadelo'], desc: 'Voa sem fazer barulho e carrega a lua no peito.' },
      { nome: 'Unkelirat', base: [78, 14, 17, 25, 26], aprende: ['eclipse'], desc: 'As asas são um pedaço do céu da noite. Quem olha demais, adormece.' },
    ],
  },
  axolim: {
    el: 'agua', el2: 'planta', esp: 'Anfíbios', raridade: 'incomum', periodo: 0, habitat: 'Lago Anil, de manhã',
    personalidade: 'Sorridente; parece feliz até debaixo de chuva.',
    formas: [
      { nome: 'Bipru', base: [48, 8, 10, 7, 12], aprende: ['esguicho', 'chuva_boa'], desc: 'Um axolote bebê que sorri para tudo.' },
      { nome: 'Biprule', base: [64, 11, 14, 10, 17], aprende: ['raiz_sugadora'], desc: 'As brânquias viraram folhas de vitória-régia.' },
      { nome: 'Biprulene', base: [88, 15, 20, 14, 24], aprende: ['mare_alta'], desc: 'Uma flor de lótus abriu na cabeça dele. O lago fica limpo onde ele mora.' },
    ],
  },
  libelim: {
    el: 'vento', el2: 'agua', esp: 'Insetos', raridade: 'comum', periodo: 1, habitat: 'Lago Anil, à tarde',
    personalidade: 'Inquieta; muda de direção sem avisar.',
    formas: [
      { nome: 'Gavri', base: [44, 13, 9, 16, 10], aprende: ['bicada', 'voo_ligeiro'], desc: 'Uma libélula pequena que risca a água quando voa.' },
      { nome: 'Gavrine', base: [58, 18, 12, 22, 13], aprende: ['mergulho'], desc: 'Cresceu comprida e para no ar como quem pensa.' },
      { nome: 'Gavrineth', base: [80, 26, 17, 31, 19], aprende: ['furacao'], desc: 'As asas cortam como vidro. Passa pelo lago sem levantar uma gota.' },
    ],
  },
  morcim: {
    el: 'sombra', esp: 'Morcegos', raridade: 'comum', periodo: 2, habitat: 'Serra do Clarão, à noite',
    personalidade: 'Brincalhão; adora aparecer de cabeça para baixo.',
    formas: [
      { nome: 'Okhu', base: [42, 12, 8, 14, 9], aprende: ['susto', 'pena_sombria'], desc: 'Uma bolinha de pelo com orelhas grandes demais.' },
      { nome: 'Okhuran', base: [55, 16, 11, 19, 12], aprende: ['rapina'], desc: 'Dorme de dia na pedreira e sai em bando quando escurece.' },
      { nome: 'Okhurandel', base: [76, 23, 15, 27, 17], aprende: ['revoada_negra'], desc: 'As asas parecem uma capa rasgada. Enxerga pelo eco do próprio grito.' },
    ],
  },
  gatim: {
    el: 'sombra', esp: 'Gatos', raridade: 'raro', periodo: 2, habitat: 'Ruínas Violeta, à noite',
    personalidade: 'Arisco e elegante; só aparece quando quer.',
    formas: [
      { nome: 'Trive', base: [43, 13, 8, 15, 9], aprende: ['investida', 'sombra_fria'], desc: 'Um gatinho preto que some quando alguém pisca.' },
      { nome: 'Trivolo', base: [57, 18, 11, 21, 13], aprende: ['rapina'], desc: 'Usa a própria sombra de máscara e rouba brilhos.' },
      { nome: 'Trivolune', base: [78, 26, 16, 30, 18], aprende: ['eclipse'], desc: 'Tem duas caudas de fumaça. Dizem que anda pelas ruínas desde que elas eram novas.' },
    ],
  },
  toupim: {
    el: 'pedra', esp: 'Toupeiras', raridade: 'comum', periodo: 0, habitat: 'Serra do Clarão, de manhã',
    personalidade: 'Teimosa; cava para a frente e não desvia de nada.',
    formas: [
      { nome: 'Ubrak', base: [50, 12, 13, 5, 5], aprende: ['trombada', 'pedrada'], desc: 'Sai da terra só para espiar e volta correndo.' },
      { nome: 'Ubrakel', base: [66, 17, 18, 6, 7], aprende: ['pele_de_pedra'], desc: 'Achou um capacete de mineiro e nunca mais tirou.' },
      { nome: 'Ubrakum', base: [90, 24, 25, 9, 10], aprende: ['desmoronar'], desc: 'As garras viraram picaretas. Metade dos túneis da pedreira é dela.' },
    ],
  },
  pinguelo: {
    el: 'gelo', el2: 'luta', esp: 'Pinguins', raridade: 'comum', periodo: 1, habitat: 'Pico Boreal, à tarde',
    personalidade: 'Valente; desliza de barriga para cima do perigo.',
    formas: [
      { nome: 'Huomi', base: [46, 12, 10, 9, 8], aprende: ['bola_de_neve', 'sequencia'], desc: 'Um pinguinzinho de cachecol que escorrega mais do que anda.' },
      { nome: 'Huomira', base: [61, 16, 14, 12, 11], aprende: ['abraco_gelado'], desc: 'Estufa o peito e sobe a guarda com as nadadeiras.' },
      { nome: 'Huomirath', base: [84, 23, 20, 17, 15], aprende: ['avalanche'], desc: 'Guerreiro do cume: o elmo é de gelo e as nadadeiras cortam como lâmina.' },
    ],
  },
  chifrim: {
    el: 'luta', el2: 'pedra', esp: 'Cabras', raridade: 'incomum', periodo: 0, habitat: 'Pico Boreal, de manhã',
    personalidade: 'Cabeça-dura; resolve tudo na cabeçada.',
    formas: [
      { nome: 'Hulbo', base: [48, 13, 12, 7, 5], aprende: ['empurrao', 'cabecada_bruta'], desc: 'Os chifres ainda são dois botões, mas já quer dar cabeçada.' },
      { nome: 'Hulbana', base: [64, 18, 16, 10, 7], aprende: ['guarda_alta'], desc: 'Sobe em qualquer pedra e desce brigando.' },
      { nome: 'Hulbanor', base: [88, 26, 23, 14, 10], aprende: ['pisao'], desc: 'Os chifres são de rocha pura. Mora no ponto mais alto que encontrar.' },
    ],
  },
  flocim: {
    el: 'gelo', el2: 'vento', esp: 'Cristais de neve', raridade: 'raro', periodo: 2, habitat: 'Pico Boreal, à noite',
    personalidade: 'Delicado; some se alguém respira perto.',
    formas: [
      { nome: 'Pufru', base: [41, 6, 9, 14, 17], aprende: ['estilhaco', 'rajada'], desc: 'Um floco de neve que caiu e resolveu ficar.' },
      { nome: 'Pufrugal', base: [54, 9, 12, 20, 23], aprende: ['geada'], desc: 'Cada ponta cresceu de um jeito, e ele gira com o vento.' },
      { nome: 'Pufrugalen', base: [74, 12, 17, 28, 33], aprende: ['nevasca'], desc: 'Nenhum outro é igual a ele. Onde passa, a nevasca vem atrás.' },
    ],
  },
  carvim: {
    el: 'pedra', el2: 'fogo', esp: 'Carvões', raridade: 'comum', periodo: 1, habitat: 'Vulcão Rubro, à tarde',
    personalidade: 'Preguiçoso; só esquenta quando assopram.',
    formas: [
      { nome: 'Ixro', base: [48, 8, 13, 5, 11], aprende: ['punhado_de_areia', 'labareda'], desc: 'Uma pedrinha de carvão com uma brasa que nunca apaga.' },
      { nome: 'Ixrona', base: [64, 11, 18, 6, 16], aprende: ['couraca_de_magma'], desc: 'As rachaduras acenderam e ele ganhou braços.' },
      { nome: 'Ixronath', base: [88, 16, 25, 9, 22], aprende: ['tempestade_de_areia'], desc: 'Um vulcãozinho que anda. Ronca fumaça enquanto dorme.' },
    ],
  },
  trovim: {
    el: 'raio', esp: 'Tambores', raridade: 'incomum', periodo: 2, habitat: 'Serra do Clarão, à noite',
    personalidade: 'Barulhento e festeiro; não sabe falar baixo.',
    formas: [
      { nome: 'Jumvi', base: [44, 12, 10, 10, 8], aprende: ['choque', 'raio_certeiro'], desc: 'Um tamborzinho que bate em si mesmo para ouvir o eco.' },
      { nome: 'Jumvira', base: [58, 17, 13, 14, 11], aprende: ['uivo_trovejante'], desc: 'Toca para a pedreira inteira, e o trovão responde.' },
      { nome: 'Jumvirae', base: [80, 24, 19, 20, 16], aprende: ['tempestade_de_raios'], desc: 'Quando ele toca, a tempestade marcha. É dele o trovão da Serra.' },
    ],
  },
  elmim: {
    el: 'metal', el2: 'sombra', esp: 'Assombros', raridade: 'raro', periodo: 2, habitat: 'Ruínas Violeta, à noite',
    personalidade: 'Leal a um reino que não existe mais.',
    formas: [
      { nome: 'Kobre', base: [46, 12, 14, 7, 10], aprende: ['pancada', 'corrente_fria'], desc: 'Um elmo velho que acordou sem saber de quem era.' },
      { nome: 'Kobrane', base: [61, 17, 19, 10, 13], aprende: ['ferrugem'], desc: 'Encontrou as luvas e as ombreiras, e continua de guarda.' },
      { nome: 'Kobranth', base: [84, 24, 27, 14, 19], aprende: ['martelo_colossal'], desc: 'A armadura inteira, e ninguém dentro. Só uma chama que não se apaga.' },
    ],
  },
  sinim: {
    el: 'metal', esp: 'Sinos', raridade: 'comum', periodo: 2, habitat: 'Ruínas Violeta, à noite',
    personalidade: 'Pontual; toca sozinho quando escurece.',
    formas: [
      { nome: 'Lurzo', base: [47, 10, 14, 5, 9], aprende: ['pancada', 'soco_de_ferro'], desc: 'Um sininho que badala de susto.' },
      { nome: 'Lurzane', base: [63, 14, 19, 7, 12], aprende: ['engrenar'], desc: 'Aprendeu a andar com o próprio badalo.' },
      { nome: 'Lurzanor', base: [86, 20, 27, 10, 17], aprende: ['rolo_compressor'], desc: 'O sino das ruínas. Quando toca, até as sombras param para ouvir.' },
    ],
  },
  totim: {
    el: 'pedra', esp: 'Totens', raridade: 'incomum', periodo: 1, habitat: 'Ruínas Violeta, à tarde',
    personalidade: 'Paciente; fica séculos no mesmo lugar sem reclamar.',
    formas: [
      { nome: 'Mivku', base: [52, 10, 14, 4, 7], aprende: ['trombada', 'pedrada'], desc: 'Uma pedra esculpida que piscou um dia.' },
      { nome: 'Mivkura', base: [69, 13, 20, 5, 10], aprende: ['muralha'], desc: 'Empilhou outra pedra em cima, e as duas não concordam em nada.' },
      { nome: 'Mivkurath', base: [94, 19, 28, 7, 14], aprende: ['terremoto'], desc: 'Três rostos e um par de asas de pedra. Guarda a entrada das ruínas.' },
    ],
  },
  estrelim: {
    el: 'agua', esp: 'Estrelas-do-mar', raridade: 'comum', ilha: 2, periodo: 0, habitat: 'Praia de Vidro, de manhã',
    personalidade: 'Tranquila; deixa a maré decidir o caminho.',
    formas: [
      { nome: 'Uivro', base: [46, 9, 11, 8, 11], aprende: ['bolhas', 'redemoinho'], desc: 'Uma estrelinha que a onda esqueceu na areia.' },
      { nome: 'Uivrane', base: [61, 13, 15, 11, 16], aprende: ['luz_calmante'], desc: 'Aprendeu a andar nas pontas, como quem dança.' },
      { nome: 'Uivranto', base: [84, 18, 21, 15, 22], aprende: ['tromba_dagua'], desc: 'Tem uma joia azul no meio. Dizem que caiu do céu e gostou do mar.' },
    ],
  },
  abacaxim: {
    el: 'planta', esp: 'Frutas', raridade: 'comum', ilha: 2, periodo: 1, habitat: 'Praia de Vidro, à tarde',
    personalidade: 'Azedo por fora e doce com quem conhece.',
    formas: [
      { nome: 'Trundi', base: [48, 13, 10, 6, 8], aprende: ['cabecadinha', 'chuva_de_espinhos'], desc: 'Um abacaxizinho que espeta quem tenta pegar.' },
      { nome: 'Trundiko', base: [64, 18, 14, 9, 11], aprende: ['abraco_espinhoso'], desc: 'Ganhou braços e uma coroa de folhas de respeito.' },
      { nome: 'Trundikath', base: [88, 25, 20, 12, 15], aprende: ['chuva_de_cocos'], desc: 'O rei da praia. A coroa é dele desde que nasceu.' },
    ],
  },
  tochim: {
    el: 'fogo', esp: 'Tochas', raridade: 'comum', ilha: 2, periodo: 2, habitat: 'Praia de Vidro, à noite',
    personalidade: 'Festeiro; só aparece quando o sol se põe.',
    formas: [
      { nome: 'Kezun', base: [41, 8, 8, 12, 15], aprende: ['brasa', 'labareda'], desc: 'Uma tochinha de bambu que acendeu sozinha.' },
      { nome: 'Kezunar', base: [54, 11, 11, 17, 21], aprende: ['cortina_de_fumaca'], desc: 'Pôs uma máscara de madeira e dança em volta da fogueira.' },
      { nome: 'Kezunaro', base: [74, 15, 15, 24, 30], aprende: ['chuva_de_cinzas'], desc: 'O chefe do luau. Enquanto a chama dele estiver alta, a festa não acaba.' },
    ],
  },
  conchim: {
    el: 'pedra', el2: 'agua', esp: 'Conchas', raridade: 'comum', ilha: 2, periodo: 2, habitat: 'Praia de Vidro, à noite',
    personalidade: 'Tímido; leva a casa junto para não ter que sair.',
    formas: [
      { nome: 'Nuzli', base: [50, 9, 15, 4, 8], aprende: ['punhado_de_areia', 'espinho_de_coral'], desc: 'Só os olhos aparecem para fora da concha.' },
      { nome: 'Nuzline', base: [66, 12, 21, 6, 11], aprende: ['muralha'], desc: 'A concha cresceu espinhos e ele criou coragem.' },
      { nome: 'Nuzlineth', base: [90, 17, 29, 8, 16], aprende: ['recife_vivo'], desc: 'Uma fortaleza em espiral cheia de cracas. Ninguém o tira de casa.' },
    ],
  },
  anzolim: {
    el: 'metal', el2: 'agua', esp: 'Peixes', raridade: 'incomum', ilha: 2, periodo: 0, habitat: 'Baía da Fenda, de manhã',
    personalidade: 'Curioso; morde tudo o que brilha.',
    formas: [
      { nome: 'Oskru', base: [43, 13, 10, 12, 7], aprende: ['pancada', 'giro_dentado'], desc: 'Um peixinho de metal com a cauda em anzol.' },
      { nome: 'Oskrune', base: [57, 18, 14, 16, 9], aprende: ['mordida_funda'], desc: 'As escamas viraram chapa, e ele nada cortando a correnteza.' },
      { nome: 'Oskrunath', base: [78, 26, 20, 23, 13], aprende: ['bala_de_canhao'], desc: 'O bico é um arpão. Atravessa casco de navio afundado sem diminuir.' },
    ],
  },
  ostrim: {
    el: 'agua', el2: 'pedra', esp: 'Ostras', raridade: 'incomum', ilha: 2, periodo: 1, habitat: 'Mangue Violeta, à tarde',
    personalidade: 'Reservada; guarda um segredo e não conta.',
    formas: [
      { nome: 'Caziro', base: [47, 6, 13, 5, 14], aprende: ['esguicho', 'bolha_gigante'], desc: 'Uma ostrinha que espia pela fresta.' },
      { nome: 'Cazirane', base: [63, 9, 18, 6, 19], aprende: ['muralha'], desc: 'Abriu-se para mostrar a pérola, que também tem opinião.' },
      { nome: 'Caziravel', base: [86, 12, 26, 9, 27], aprende: ['clarao_abissal'], desc: 'A concha virou trono. A pérola dentro brilha como a lua cheia.' },
    ],
  },
  lodim: {
    el: 'sombra', el2: 'agua', esp: 'Assombros', raridade: 'incomum', ilha: 2, periodo: 2, habitat: 'Mangue Violeta, à noite',
    personalidade: 'Grudento e carente; segue quem passa pelo mangue.',
    formas: [
      { nome: 'Zhuma', base: [48, 7, 10, 6, 13], aprende: ['susto', 'jato_de_tinta'], desc: 'Uma gota de lodo que aprendeu a olhar.' },
      { nome: 'Zhumara', base: [64, 10, 14, 9, 18], aprende: ['sombra_fria'], desc: 'Juntou mais lama e uns braços que escorrem.' },
      { nome: 'Zhumarak', base: [88, 14, 20, 12, 26], aprende: ['eclipse'], desc: 'O fundo do mangue que levantou. Carrega raízes e o que o mar perdeu.' },
    ],
  },
  algim: {
    el: 'planta', el2: 'agua', esp: 'Algas', raridade: 'comum', ilha: 2, periodo: 1, habitat: 'Baía da Fenda, à tarde',
    personalidade: 'Animada; dança com qualquer correnteza.',
    formas: [
      { nome: 'Ulvane', base: [42, 7, 9, 12, 14], aprende: ['cabecadinha', 'folhada'], desc: 'Um tufinho de alga que balança sem música.' },
      { nome: 'Ulvanis', base: [55, 9, 12, 17, 20], aprende: ['redemoinho'], desc: 'As fitas cresceram e ela aprendeu a rodopiar.' },
      { nome: 'Ulvanisko', base: [76, 13, 17, 24, 28], aprende: ['mare_de_raizes'], desc: 'Uma festa inteira debaixo d\'água. As conchas vêm para enfeitar.' },
    ],
  },
  pandim: {
    el: 'luta', el2: 'planta', esp: 'Pandas', raridade: 'raro', ilha: 2, periodo: 0, habitat: 'Bambuzal Âmbar, de manhã',
    personalidade: 'Sereno; come devagar e luta mais devagar ainda, até a hora certa.',
    formas: [
      { nome: 'Porvi', base: [52, 14, 12, 7, 6], aprende: ['bastonada', 'giro_de_bastao'], desc: 'Um filhote que passa o dia mastigando broto de bambu.' },
      { nome: 'Porvina', base: [69, 19, 16, 9, 9], aprende: ['raiz_sugadora'], desc: 'Treina com um bambu nas costas e uma faixa na cintura.' },
      { nome: 'Porvinath', base: [94, 27, 23, 13, 12], aprende: ['tufao_de_bambu'], desc: 'O mestre do bambuzal. Só levanta do chá quando vale a pena.' },
    ],
  },
  orquim: {
    el: 'planta', esp: 'Flores', raridade: 'incomum', ilha: 2, periodo: 1, habitat: 'Bambuzal Âmbar, à tarde',
    personalidade: 'Vaidosa; ensaia cada passo antes de aparecer.',
    formas: [
      { nome: 'Bhorum', base: [41, 7, 8, 13, 15], aprende: ['cabecadinha', 'esporos_leves'], desc: 'Um botão de orquídea que ainda tem vergonha de abrir.' },
      { nome: 'Bhorumak', base: [54, 10, 11, 18, 21], aprende: ['po_do_sono'], desc: 'As pétalas abriram em vestido e ela descobriu a dança.' },
      { nome: 'Bhorumakto', base: [74, 14, 16, 26, 29], aprende: ['floresta_fungica'], desc: 'A grande dama do bambuzal. O perfume dela faz qualquer um bocejar.' },
    ],
  },
  escorpim: {
    el: 'fogo', esp: 'Escorpiões', raridade: 'incomum', ilha: 2, periodo: 2, habitat: 'Dunas Âmbar, à noite',
    personalidade: 'Pavio curto; levanta a cauda por qualquer coisa.',
    formas: [
      { nome: 'Suvra', base: [44, 13, 11, 10, 7], aprende: ['fagulha', 'mordida_quente'], desc: 'Um escorpiãozinho com uma brasa na ponta da cauda.' },
      { nome: 'Suvrane', base: [58, 18, 15, 14, 9], aprende: ['garra_ardente'], desc: 'As pinças cresceram e a brasa virou chama.' },
      { nome: 'Suvranesh', base: [80, 26, 21, 20, 13], aprende: ['rugido_solar'], desc: 'A carapaça racha de tanto calor. O ferrão é uma tocha que não apaga.' },
    ],
  },
  camelim: {
    el: 'fogo', el2: 'pedra', esp: 'Camelos', raridade: 'comum', ilha: 2, periodo: 0, habitat: 'Dunas Âmbar, de manhã',
    personalidade: 'Paciente; atravessa o deserto no próprio passo.',
    formas: [
      { nome: 'Obrox', base: [51, 9, 12, 5, 9], aprende: ['brasa', 'pedrada'], desc: 'Um camelinho que leva uma pedrinha em brasa no lombo para não ter frio.' },
      { nome: 'Obroxun', base: [67, 13, 17, 7, 13], aprende: ['escudo_de_brasas'], desc: 'Carrega uma lanterna acesa entre as corcovas e guia quem se perde.' },
      { nome: 'Obroxundar', base: [92, 18, 24, 10, 18], aprende: ['tempestade_de_areia'], desc: 'O guia das caravanas: duas lanternas e um braseiro que nunca apagam nas dunas.' },
    ],
  },
  fossim: {
    el: 'pedra', el2: 'sombra', esp: 'Fósseis', raridade: 'raro', ilha: 2, periodo: 2, habitat: 'Dunas Âmbar, à noite',
    personalidade: 'Confuso; acordou depois de muito tempo e estranha tudo.',
    formas: [
      { nome: 'Ruvlo', base: [48, 12, 12, 7, 9], aprende: ['trombada', 'sombra_fria'], desc: 'Um ovo de pedra que rachou e olhou em volta.' },
      { nome: 'Ruvlane', base: [64, 17, 17, 10, 13], aprende: ['cabecada_bruta'], desc: 'Montou os próprios ossos e saiu andando pelas dunas.' },
      { nome: 'Ruvlaneth', base: [88, 24, 24, 14, 18], aprende: ['desmoronar'], desc: 'Um esqueleto antigo que guarda uma pedra de âmbar onde ficava o coração.' },
    ],
  },
  cativim: {
    el: 'vento', esp: 'Cata-ventos', raridade: 'comum', ilha: 2, periodo: 0, habitat: 'Vale dos Ventos, de manhã',
    personalidade: 'Alegre; gira mais rápido quando está contente.',
    formas: [
      { nome: 'Selzu', base: [42, 7, 9, 15, 15], aprende: ['sopro', 'rabiola'], desc: 'Um cata-vento de papel que o vento soltou do palito.' },
      { nome: 'Selzura', base: [55, 9, 12, 21, 21], aprende: ['danca_do_vento'], desc: 'Ganhou mais pás e fitas para acenar.' },
      { nome: 'Selzurim', base: [76, 13, 17, 30, 30], aprende: ['ciclone'], desc: 'Duas rodas girando ao contrário. É ele quem acorda as turbinas de manhã.' },
    ],
  },
  antenim: {
    el: 'raio', el2: 'metal', esp: 'Antenas', raridade: 'incomum', ilha: 2, periodo: 1, habitat: 'Vale dos Ventos, à tarde',
    personalidade: 'Fofoqueira; escuta tudo o que passa pelo ar.',
    formas: [
      { nome: 'Tavko', base: [43, 7, 11, 9, 15], aprende: ['pisca', 'curto_circuito'], desc: 'Uma anteninha que pega sinal de tudo.' },
      { nome: 'Tavkora', base: [57, 9, 15, 12, 21], aprende: ['ofuscar'], desc: 'O prato cresceu e agora ela escuta até as nuvens.' },
      { nome: 'Tavkorum', base: [78, 13, 21, 17, 30], aprende: ['clarao_total'], desc: 'Uma torre que puxa os raios para si. A luz vermelha nunca dorme.' },
    ],
  },
  fornim: {
    el: 'fogo', el2: 'metal', esp: 'Fornos', raridade: 'incomum', ilha: 2, periodo: 1, habitat: 'Pátio do Latão, à tarde',
    personalidade: 'Acolhedor; gosta de gente por perto para aquecer.',
    formas: [
      { nome: 'Urlim', base: [47, 8, 13, 5, 12], aprende: ['brasa', 'soco_de_ferro'], desc: 'Um fogareiro esquecido que nunca deixou o fogo morrer.' },
      { nome: 'Urlimar', base: [63, 11, 18, 7, 17], aprende: ['escudo_de_brasas'], desc: 'Um fogão a lenha que anda e solta fumaça pela chaminé.' },
      { nome: 'Urlimarae', base: [86, 15, 25, 10, 24], aprende: ['erupcao'], desc: 'Uma fornalha de chapa rebitada. Derrete sucata para se consertar.' },
    ],
  },
  geladim: {
    el: 'gelo', el2: 'metal', esp: 'Geladeiras', raridade: 'comum', ilha: 2, periodo: 2, habitat: 'Pátio do Latão, à noite',
    personalidade: 'Rabugento; resmunga um zumbido o tempo todo.',
    formas: [
      { nome: 'Umolo', base: [51, 9, 13, 4, 8], aprende: ['bola_de_neve', 'sopro_glacial'], desc: 'Um frigobar amassado que ainda gela por teimosia.' },
      { nome: 'Umolane', base: [67, 13, 18, 6, 11], aprende: ['blindagem'], desc: 'Duas portas, um puxador torto e muito vapor frio.' },
      { nome: 'Umolast', base: [92, 18, 26, 8, 16], aprende: ['avalanche'], desc: 'Um geladeirão antigo. Abre a porta e a nevasca sai de dentro.' },
    ],
  },
  cubim: {
    el: 'gelo', el2: 'agua', esp: 'Gelos', raridade: 'comum', ilha: 2, periodo: 0, habitat: 'Baía da Fenda, de manhã',
    personalidade: 'Frio no começo; derrete com quem insiste.',
    formas: [
      { nome: 'Zuivo', base: [46, 9, 11, 7, 12], aprende: ['estilhaco', 'bolha_gigante'], desc: 'Um cubinho de gelo que se recusa a derreter.' },
      { nome: 'Zuivane', base: [61, 12, 16, 10, 16], aprende: ['nevoa_curativa'], desc: 'Cresceu pontas e bóia na própria poça.' },
      { nome: 'Zuivanoe', base: [84, 17, 22, 14, 23], aprende: ['granizo'], desc: 'A ponta que aparece é só um pedaço. O resto dele está debaixo d\'água.' },
    ],
  },
  morsim: {
    el: 'gelo', esp: 'Morsas', raridade: 'incomum', ilha: 2, periodo: 2, habitat: 'Baía da Fenda, à noite',
    personalidade: 'Pesadão e carinhoso; dorme em qualquer pedra.',
    formas: [
      { nome: 'Eilhume', base: [52, 13, 12, 5, 6], aprende: ['bola_de_neve', 'geada'], desc: 'Um filhote gordinho de bigode e presinhas.' },
      { nome: 'Eilhumane', base: [69, 18, 16, 6, 8], aprende: ['abraco_gelado'], desc: 'As presas cresceram e o bigode também.' },
      { nome: 'Eilhumar', base: [94, 25, 23, 9, 11], aprende: ['avalanche'], desc: 'As presas são de gelo. Quando ela se deita, a baía inteira balança.' },
    ],
  },
  arraim: {
    el: 'agua', el2: 'vento', esp: 'Arraias', raridade: 'raro', ilha: 2, periodo: 1, habitat: 'Baía da Fenda, à tarde',
    personalidade: 'Livre; nada no mar e no céu do mesmo jeito.',
    formas: [
      { nome: 'Vorgu', base: [43, 8, 9, 14, 15], aprende: ['esguicho', 'rajada'], desc: 'Uma arraia pequena que sorri com a barriga.' },
      { nome: 'Vorguna', base: [57, 11, 12, 20, 21], aprende: ['onda_forte'], desc: 'Enfeitou a cauda de bandeirinhas e aprendeu a planar.' },
      { nome: 'Vorgunash', base: [78, 15, 17, 28, 30], aprende: ['ciclone'], desc: 'Voa acima das ondas com as estrelas pintadas nas asas.' },
    ],
  },
  baleim: {
    el: 'agua', esp: 'Baleias', raridade: 'epico', ilha: 2, periodo: 0, habitat: 'Baía da Fenda, de manhã',
    personalidade: 'Gentil; canta baixinho para o mar não ter medo.',
    formas: [
      { nome: 'Vorbi', base: [55, 10, 12, 6, 13], aprende: ['esguicho', 'bolha_gigante'], desc: 'Uma baleinha que ainda está aprendendo a soltar o esguicho.' },
      { nome: 'Vorbina', base: [73, 14, 17, 9, 18], aprende: ['chuva_boa'], desc: 'Nasceu grama nas costas dela e ela achou bonito.' },
      { nome: 'Vorbinath', base: [100, 20, 24, 12, 26], aprende: ['maremoto'], desc: 'Carrega uma ilhota nas costas, com coqueiro e tudo. Dizem que a Ilha do Vitral dormiu assim um dia.' },
    ],
  },
  // ---------- Lendários novos: forma única (não evoluem), com versão prismático ----------
  cervalva: {
    el: 'planta', el2: 'gelo', esp: 'Lendas', raridade: 'lendario', periodo: 0, habitat: 'Floresta Verdante, de manhã; só aparece para quem venceu o Heitor',
    personalidade: 'Sereno e distante; só se deixa ver por quem respeita a Floresta.',
    formas: [
      { nome: 'Ioruamel', base: [96, 25, 21, 25, 31], aprende: ['cabecadinha', 'galhada_florida', 'orvalho', 'primeira_luz'], desc: 'O cervo da alvorada: a galhada floresce com o orvalho congelado da manhã, e a Floresta acorda quando ele passa.' },
    ],
  },
  serpelago: {
    el: 'agua', esp: 'Lendas', raridade: 'lendario', periodo: 1, habitat: 'Lago Anil, à tarde; só aparece para quem venceu o Heitor',
    personalidade: 'Antigo e curioso; observa do fundo antes de subir.',
    formas: [
      { nome: 'Naluve', base: [104, 28, 24, 28, 30], aprende: ['esguicho', 'presa_do_lago', 'espelho_dagua', 'diluvio'], desc: 'A serpente do Lago Anil: carrega uma pérola na testa, e o lago só é sereno porque ela dorme no fundo.' },
    ],
  },
  miragrifo: {
    el: 'vento', el2: 'fogo', esp: 'Lendas', raridade: 'lendario', ilha: 2, periodo: 0, habitat: 'Dunas Âmbar, de manhã; só aparece para quem venceu a campeã da Ilha do Vitral',
    personalidade: 'Altivo e brincalhão; some no calor quando alguém chega perto.',
    formas: [
      { nome: 'Varkhendu', base: [98, 31, 22, 34, 28], aprende: ['bicada', 'garra_escaldante', 'miragem', 'vendaval_dourado'], desc: 'O grifo das dunas: metade ave, metade fera, e as pontas das asas se desfazem em miragem. Muitos o viram; poucos têm certeza.' },
    ],
  },
  colossucata: {
    el: 'metal', esp: 'Lendas', raridade: 'lendario', ilha: 2, periodo: 1, habitat: 'Pátio do Latão, à tarde; só aparece para quem venceu a campeã da Ilha do Vitral',
    personalidade: 'Lento e gentil; conserta o que encontra quebrado.',
    formas: [
      { nome: 'Othumare', base: [104, 26, 26, 13, 18], aprende: ['pancada', 'ima_gigante', 'remendo', 'desmanche'], desc: 'O colosso da Sucata: montou a si mesmo com o que o mar jogou fora, e acende o farol do olho quando alguém precisa.' },
    ],
  },
};
