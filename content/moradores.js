// Moradores da Cidade do Farol: gente que anda pela praça, com rotina simples e falas que mudam com a hora e com o progresso.
// rotina: [{ de, ate, em: [x, y], anda }] em horas do dia do jogo (0 a 24; 12 = meio-dia). `anda` = raio, em tiles, em que a pessoa passeia (0 = fica parada).
//   Um período pode atravessar a meia-noite (de: 19, ate: 6). Fora da rotina a pessoa está em casa e não aparece.
// falas: [{ se, txt: [...], cara }]. Vale a primeira regra cujo `se` bate; as frases dela se alternam a cada conversa.
//   se: { noite, semTime, venceu, falta, especies (mínimo), campeao, esperam (a Fagulha já acendeu e ninguém foi ver quem voltou), volta (já foi) }. Uma regra sem `se` vale sempre (toda lista termina com uma).
export const MORADORES = [
  { id: 'aurelia', nome: 'Aurélia', vel: 20,   // 0.10.0: a acendedora de lampiões, quem entrega a primeira criatura
    visual: { pele: '#c98a5e', cabelo: '#e8ecf6', cabeloTipo: 'longo', roupa: '#3b4a8c', calca: '#2a3160', roupaTipo: 'manto', detalhe: '#ffd24a', chapeuTipo: 'faixa', chapeu: '#ffc93c', laco: '#ffc93c', olho: '#ffb03a' },
    rotina: [{ de: 0, ate: 24, em: [162.5, 156.4], anda: 0 }],
    falas: [
      { se: { semTime: true }, txt: ['Espere um pouco. Tenho uma coisa que é sua.'] },
      { se: { noite: true }, txt: ['Esta é a minha hora. Cada lampião aceso é um caminho de volta para alguém.'] },
      { se: { venceu: 'heitor' }, txt: ['O Heitor nunca elogia ninguém. De você, ele falou a semana inteira.'], cara: 'feliz' },
      { txt: ['Como vai a sua luz? Ela já parece outra.', 'Os prismas de energia espalhados pela ilha? Fui eu que acendi. Toque num deles quando o time cansar.'] },
    ] },
  // 0.17.0: ao lado do Farol, a hora que for. A Magna funda e cuida dos clãs; o Cássio mostra o ranking
  { id: 'magna', nome: 'Magna', papel: 'cla', vel: 20,
    visual: { pele: '#8a5a3a', cabelo: '#2a1c33', cabeloTipo: 'coque', roupa: '#8a2b4a', calca: '#4a1f33', roupaTipo: 'manto', detalhe: '#ffc93c', laco: '#ffc93c' },
    rotina: [{ de: 0, ate: 24, em: [152.5, 149.6], anda: 0 }],
    falas: [{ se: { semTime: true }, txt: ['Eu guardo o livro dos clãs. Primeiro ache a sua luz: fale com a Aurélia.'] }, { txt: ['Eu guardo o livro dos clãs.'] }] },
  { id: 'cassio', nome: 'Cássio', papel: 'rankcla', vel: 20,
    visual: { pele: '#e9b48a', cabelo: '#6a5a50', cabeloTipo: 'curto', roupa: '#2f6fb0', calca: '#2a3160', corpo: 'fino', roupaTipo: 'manto', detalhe: '#ffd24a', oculos: true, barba: true },
    rotina: [{ de: 0, ate: 24, em: [155.5, 149.6], anda: 0 }],
    falas: [{ txt: ['Eu anoto as vitórias de cada clã. Volte quando tiver a sua primeira criatura.'] }] },
  { id: 'zefa', nome: 'Dona Alzira', vel: 20,
    visual: { pele: '#e9b48a', cabelo: '#c9ccd6', roupa: '#9a7ad0', calca: '#6a5a8a', cabeloTipo: 'coque', roupaTipo: 'vestido', cachecol: true, laco: '#f2e6c8', oculos: true },
    rotina: [{ de: 6, ate: 12, em: [151.5, 146.4], anda: 0 }, { de: 12, ate: 19, em: [152.5, 155.5], anda: 1 }],
    falas: [
      { se: { semTime: true }, txt: ['Ainda sem criatura, meu bem? A Aurélia está procurando você, ali na praça.'] },
      { se: { noite: true }, txt: ['Quando os lampiões acendem eu já devia estar em casa. Só mais um pouquinho.'] },
      { se: { venceu: 'guilherme' }, txt: ['A Fagulha Dourada! Fazia anos que eu não via uma dessas acesa.', 'Guarde bem essa luz. Faltam seis.'], cara: 'feliz' },
      { txt: ['Criatura cansada? Entre no farol. A luz dele cura de graça.', 'De qualquer canto da cidade dá para ver o farol. Ninguém se perde aqui.'] },
    ] },
  { id: 'tonho', nome: 'Seu Firmino', vel: 24,
    visual: { pele: '#c98a5e', cabelo: '#8a8f99', roupa: '#d8c9a0', calca: '#5a7a4a', chapeuTipo: 'palha', chapeu: '#d9b45a', laco: '#5a7a4a', roupaTipo: 'macacao', barba: true },
    rotina: [{ de: 5, ate: 11, em: [172.5, 156.5], anda: 1 }, { de: 11, ate: 18, em: [167.5, 157], anda: 1 }],
    falas: [
      { se: { semTime: true }, txt: ['Sem criatura não saia para os Campos. Fale com a Aurélia primeiro.'] },
      { se: { especies: 10 }, txt: ['Dez espécies na sua coleção! A Berga vai querer saber de onde vem tanto bicho.'], cara: 'feliz' },
      { se: { noite: true }, txt: ['De noite os vaga-lumes tomam conta do trigal. Vale a caminhada.'] },
      { txt: ['As criaturas dos Campos têm lugar certo. Se você sair e voltar, elas continuam lá.', 'A Berga troca as ofertas todo dia. Só vende Centelha, e cobra bem.'] },
    ] },
  { id: 'nina', nome: 'Duda', vel: 46,
    visual: { pele: '#e9b48a', cabelo: '#7a3a2a', roupa: '#ffb03a', calca: '#ffb03a', corpo: 'pequeno', cabeloTipo: 'rabo', roupaTipo: 'macacao', detalhe: '#3f8fb0', laco: '#e23d4b' },
    rotina: [{ de: 8, ate: 18, em: [155, 156.5], anda: 2 }],
    falas: [
      { se: { semTime: true }, txt: ['Você não tem criatura? Eu também não. A Aurélia disse que só quando eu crescer.'] },
      { se: { venceu: 'guilherme' }, txt: ['Você ganhou do Bento Sálvia! Ele deixou cair o capim da boca?'], cara: 'feliz' },
      { se: { noite: true }, txt: ['O Téo jura que viu o Sorvhael. Eu também quero ver!'] },
      { txt: ['Pega-pega! Você não me pega!', 'Dica de quem sabe: bicho cansado e com condição é bem mais fácil de capturar.'], cara: 'feliz' },
    ] },
  { id: 'caio', nome: 'Téo', vel: 44,
    visual: { pele: '#e9b48a', cabelo: '#7a3a2a', roupa: '#3f8fb0', calca: '#3f8fb0', corpo: 'pequeno', roupaTipo: 'macacao', detalhe: '#ffb03a' },
    rotina: [{ de: 8, ate: 18, em: [165, 156.8], anda: 2 }, { de: 18, ate: 20, em: [164.5, 158], anda: 0 }],
    falas: [
      { se: { semTime: true }, txt: ['Quando eu tiver uma criatura vai ser o Lelumo. Ele dorme igual a mim!'] },
      { se: { noite: true }, txt: ['Eu já devia ter entrado. Não conta para ninguém.'] },
      { se: { especies: 6 }, txt: ['Deixa eu ver a sua coleção? Uau, quanta coisa!'], cara: 'feliz' },
      { txt: ['Quando o céu dos Campos fica dourado, é o Sorvhael! Juro que eu vi!', 'A Iolanda deixa a sua Lumbra mais forte. É só levar Fragmentos.'] },
    ] },
  { id: 'bento', nome: 'Raul', vel: 26,
    visual: { pele: '#e9b48a', cabelo: '#3a2a2a', roupa: '#4b6ab0', calca: '#2a2a4a', corpo: 'largo', chapeuTipo: 'bone', chapeu: '#2a3a7a', roupaTipo: 'manto', detalhe: '#2a3a7a', laco: '#ffd24a' },
    rotina: [{ de: 6, ate: 18, em: [188.5, 152.6], anda: 0 }, { de: 18, ate: 6, em: [166.5, 150.5], anda: 3 }],
    falas: [
      { se: { semTime: true }, txt: ['Para os Campos você não passa sem criatura. Fale com a Aurélia, na praça.'], cara: 'bravo' },
      { se: { noite: true }, txt: ['Ronda da noite. Eu acendo os lampiões e fico de olho na praça.'] },
      { se: { falta: 'guilherme' }, txt: ['Este é o portão dos Campos Dourados. Perto daqui as criaturas são mansas; longe, nem tanto.', 'O Bento Sálvia fica no templo, lá no alto, a nordeste.'] },
      { txt: ['Os quatro portões ficam abertos. Norte é a Floresta, sul é o Lago, oeste é o Vulcão.', 'Pode ir aonde quiser. Só repare no nível das criaturas antes de encostar nelas.'], cara: 'feliz' },
    ] },
  { id: 'lucia', nome: 'Clarice', vel: 26,
    visual: { pele: '#c98a5e', cabelo: '#2a1c33', roupa: '#f4f6f8', calca: '#3b4a7a', corpo: 'fino', cabeloTipo: 'longo', oculos: true, roupaTipo: 'jaleco', detalhe: '#9ad0a8', detalhe2: '#3b4a7a' },
    rotina: [{ de: 9, ate: 20, em: [164.5, 152.8], anda: 1 }],
    falas: [
      { se: { semTime: true }, txt: ['A Aurélia passou a noite do lado de um lampião. Disse que esperava alguém.'] },
      { se: { especies: 11 }, txt: ['Os Campos inteiros na coleção! A Anselma vai emoldurar.'], cara: 'feliz' },
      { se: { noite: true }, txt: ['Eu anoto tudo o que brilha à noite. A lista cresce toda semana.'] },
      { txt: ['Cada espécie que você registra vem parar nas minhas anotações.', 'Algumas noites chove luz no Lago. Em outras, os bichos da Floresta cantam juntos. Eu nunca perco!', 'Um prismático tem outra cor e uma aura em volta: um em cada dois mil. Se vir um, não deixe escapar.'] },
    ] },
  { id: 'miguel', nome: 'Ivo', vel: 28,
    visual: { pele: '#f2c19a', cabelo: '#a8572e', roupa: '#3f9e6b', calca: '#5a4630', cabeloTipo: 'cacheado', mochila: '#7a5a3a', cachecol: true, laco: '#e23d4b', roupaTipo: 'manto' },
    rotina: [{ de: 10, ate: 22, em: [168.5, 146], anda: 1 }],
    falas: [
      { se: { semTime: true }, txt: ['Viajar sem criatura? Nem pensar. Eu começaria pela Aurélia.'] },
      { se: { noite: true }, txt: ['Eu durmo por aqui hoje. Amanhã cedo sigo para os Campos.'] },
      { se: { venceu: 'guilherme' }, txt: ['Com a primeira Fagulha as suas criaturas podem passar do nível 10. Aproveite: no 12 vem a evolução.'], cara: 'feliz' },
      { txt: ['Há três baús escondidos nos Campos. Vale andar fora da trilha.', 'Quem tem a segunda forma de um Vizu atravessa a água nadando.'] },
    ] },
  { id: 'zeca', nome: 'Nestor', figurante: true, vel: 22,
    visual: { pele: '#8a5a3a', cabelo: '#2a1c33', roupa: '#e08a3c', calca: '#4b4a6a', corpo: 'largo', roupaTipo: 'avental', avental: '#f4f6f8', chapeuTipo: 'palha', chapeu: '#e8c36a', laco: '#3f9e6b', manga: 'curta' },
    rotina: [{ de: 6, ate: 19, em: [141.4, 154], anda: 0 }],
    falas: [{ se: { esperam: 'dourada' }, txt: ['Sentiu esse cheiro? Vem lá dos Campos. Parece pão, e faz anos que ninguém assa pão ali!'] },
      { se: { volta: 'dourada' }, txt: ['A Rosália me manda um pão todo dia. Eu devolvo uma melancia.', 'Fruta fresquinha dos Campos Dourados!', 'Hoje a melancia está uma beleza.'], cara: 'feliz' }, { txt: ['Fruta fresquinha dos Campos Dourados!', 'Hoje a melancia está uma beleza.'], cara: 'feliz' },
    ] },
  { id: 'olivia', nome: 'Flora', figurante: true, vel: 20,
    visual: { pele: '#f2c19a', cabelo: '#a8572e', roupa: '#4fa36a', calca: '#5a4630', cabeloTipo: 'longo', roupaTipo: 'macacao', chapeuTipo: 'palha', chapeu: '#f1e4c8', laco: '#e2559a' },
    rotina: [{ de: 6, ate: 13, em: [150.5, 165.5], anda: 1 }, { de: 13, ate: 18, em: [169.5, 165.5], anda: 1 }],
    falas: [{ se: { esperam: 'verdante' }, txt: ['Desde ontem o vento da Floresta traz uma música. Será que alguém voltou para lá?'] },
      { se: { volta: 'verdante' }, txt: ['O Benjamim toca e as minhas flores viram para o norte. Eu juro!', 'Rego as flores da cidade duas vezes por dia.', 'Cada portão tem um cristal da cor da região dele.'], cara: 'feliz' }, { txt: ['Rego as flores da cidade duas vezes por dia.', 'Cada portão tem um cristal da cor da região dele.'] },
    ] },
  { id: 'otavio', nome: 'Abel', figurante: true, vel: 18,
    visual: { pele: '#e9b48a', cabelo: '#8a8f99', roupa: '#7a5fc0', calca: '#3a3340', corpo: 'fino', roupaTipo: 'manto', detalhe: '#ffd24a', oculos: true, barba: true },
    rotina: [{ de: 9, ate: 16, em: [153.8, 144.4], anda: 0 }, { de: 16, ate: 23, em: [166, 144.4], anda: 0 }],
    falas: [{ se: { esperam: 'anil' }, txt: ['Vi uma lanterna azul acesa na beira do Lago. Aquele lugar estava vazio fazia tempo.'] },
      { se: { volta: 'anil' }, txt: ['A Odete remendou a minha rede também. Agora só falta o peixe.', 'Sente aqui um pouco. A luz do farol descansa a gente.', 'De noite, com os lampiões, a praça fica ainda mais bonita.'], cara: 'feliz' }, { txt: ['Sente aqui um pouco. A luz do farol descansa a gente.', 'De noite, com os lampiões, a praça fica ainda mais bonita.'] },
    ] },
  { id: 'carmem', nome: 'Dalva', figurante: true, vel: 32,
    visual: { pele: '#c98a5e', cabelo: '#2a1c33', roupa: '#e2553d', calca: '#fbe9ee', cabeloTipo: 'longo', roupaTipo: 'vestido', laco: '#ffffff', sapato: '#8a2b3a' },
    rotina: [{ de: 7, ate: 12, em: [172, 150], anda: 3 }, { de: 12, ate: 20, em: [149, 150.5], anda: 3 }],
    falas: [
      { txt: ['O Bonde de Luz para no alto da cidade e leva até a Rua das Casas. É lá que todo mundo mora.', 'Vim só dar uma volta. Gosto de andar em círculos por aqui!'], cara: 'feliz' },
    ] },
  { id: 'davi', nome: 'Gil', figurante: true, vel: 44,
    visual: { pele: '#8a5a3a', cabelo: '#2a1c33', roupa: '#ffd24a', calca: '#3f7a8a', corpo: 'pequeno', cabeloTipo: 'cacheado', manga: 'curta' },
    rotina: [{ de: 9, ate: 18, em: [160, 158.5], anda: 3 }],
    falas: [{ se: { esperam: 'rubra' }, txt: ['Tem uma fumacinha branca no Vulcão! Branca não é fogo, é vapor. Quem será?'] },
      { se: { volta: 'rubra' }, txt: ['O seu Baltazar deixou eu pôr o pé na tina. Está quentinha!', 'Aposto que dou a volta no farol antes de você!', 'Quando eu crescer vou dirigir o Bonde de Luz.'], cara: 'feliz' }, { txt: ['Aposto que dou a volta no farol antes de você!', 'Quando eu crescer vou dirigir o Bonde de Luz.'], cara: 'feliz' },
    ] },
  { id: 'quirino', nome: 'Seu Quirino', vel: 22, barco: true,
    visual: { pele: '#c98a5e', cabelo: '#a8adb5', roupa: '#f4f0e6', calca: '#3b5a8c', corpo: 'largo', barba: true, chapeuTipo: 'bone', chapeu: '#2f6fb0', roupaTipo: 'listrada', detalhe: '#2f6fb0', sapato: '#c98a5e', manga: 'curta' },
    rotina: [{ de: 6, ate: 19, em: [157.4, 166.5], anda: 1 }, { de: 19, ate: 6, em: [157.4, 163.5], anda: 0 }],
    falas: [
      { se: { semTime: true }, txt: ['O Vaga-lume leva a quatro terras. Mas sem criatura eu não levo ninguém: fale com a Aurélia.'] },
      { txt: ['Conheço este mar há quarenta anos. E ele ainda me surpreende.'] },
    ] },
  // ---------- Vitral ----------
  { id: 'mia', mapa: 'ilha2', nome: 'Mia', vel: 44, visual: { pele: '#f2c19a', cabelo: '#c8502e', roupa: '#8f6fd6', calca: '#3a3a6a', corpo: 'pequeno', cabeloTipo: 'rabo', roupaTipo: 'vestido', laco: '#4fd0e8' },
    rotina: [{ de: 8, ate: 18, em: [105.5, 206.5], anda: 2 }], falas: [{ se: { noite: true }, txt: ['Só mais uma volta na praça e eu entro. Prometo!'] }, { se: { venceu: 'damiao' }, txt: ['Você tem a luz do Cânion! Dá para sentir daqui.'], cara: 'feliz' }, { txt: ['Se pisar na rachadura, brilha! Mas não pode, a Odila briga.', 'O chão da praça tem sete cores. Eu contei.'], cara: 'feliz' }] },
  { id: 'joca', mapa: 'ilha2', nome: 'Joca', vel: 44, visual: { pele: '#8a5a3a', cabelo: '#2a1c33', roupa: '#22b8a6', calca: '#4a3a6a', corpo: 'pequeno', cabeloTipo: 'cacheado', roupaTipo: 'manto', detalhe: '#ffd24a' },
    rotina: [{ de: 8, ate: 19, em: [107.5, 208], anda: 2 }], falas: [{ se: { esperam: 'ambar' }, txt: ['Tem um pano listrado balançando no Cânion! Ontem não tinha nada lá.'] }, { se: { noite: true }, txt: ['De noite a cidade inteira acende por baixo. É a melhor hora.'] }, { se: { volta: 'ambar' }, txt: ['A Jandira está me ensinando a tecer. O meu pano ficou um nó só.', 'A Mia sempre ganha no pique. Eu deixo.', 'O telhado da torre muda de cor quando chove. Juro!'], cara: 'feliz' }, { txt: ['A Mia sempre ganha no pique. Eu deixo.', 'O telhado da torre muda de cor quando chove. Juro!'], cara: 'feliz' }] },
  { id: 'otto', mapa: 'ilha2', nome: 'Otto', vel: 22, visual: { pele: '#c98a5e', cabelo: '#6a5a50', roupa: '#d9a05a', calca: '#5a4630', corpo: 'largo', cabeloTipo: 'curto', barba: true, roupaTipo: 'avental', avental: '#8a5230', manga: 'curta' },
    rotina: [{ de: 6, ate: 13, em: [96.5, 192.5], anda: 1 }, { de: 13, ate: 20, em: [89.5, 197], anda: 2 }], falas: [{ se: { venceu: 'damiao' }, txt: ['O Damião perdeu? Aquele homem não perde nem a paciência!'], cara: 'feliz' }, { txt: ['A ponte oeste vai para o Cânion. Leve água, e não leve pressa.', 'Pote bom é o que canta quando a gente bate com o dedo.'] }] },
  { id: 'celina', mapa: 'ilha2', nome: 'Celina', vel: 24, visual: { pele: '#fbe0c8', cabelo: '#f4f0e6', roupa: '#4fb8d8', calca: '#4a5a8a', cabeloTipo: 'coque', roupaTipo: 'vestido', oculos: true, cachecol: true, laco: '#ff9ad8' },
    rotina: [{ de: 9, ate: 19, em: [121.5, 209.5], anda: 1 }], falas: [{ se: { noite: true }, txt: ['Vidro velho brilha mais no escuro. Gente também.'] }, { se: { venceu: 'neusa' }, txt: ['Você venceu a Neusa? Então já sabe: frio bom é o que a gente escolhe.'], cara: 'feliz' }, { txt: ['A cidade foi montada com cacos de outra. Por isso nenhuma parede é igual.', 'O Lázaro só vende o que é dos outros. Se ninguém está vendendo, a banca fica vazia.'] }] },
  { id: 'ravi', mapa: 'ilha2', nome: 'Ravi', vel: 26, visual: { pele: '#9a6238', cabelo: '#1f1a24', roupa: '#f4f0e6', calca: '#7a4fb8', corpo: 'fino', cabeloTipo: 'curto', roupaTipo: 'manto', detalhe: '#7a4fb8', oculos: true, mochila: '#6b4428' },
    rotina: [{ de: 7, ate: 21, em: [128.5, 196.8], anda: 2 }], falas: [{ se: { venceu: 'selene' }, txt: ['Guardião do Vitral! Posso fazer umas perguntas? São só quarenta.'], cara: 'feliz' }, { se: { noite: true }, txt: ['As rachaduras seguem as ruas da cidade antiga. Eu fiz o mapa.'] }, { txt: ['A Ponte Violeta só acende por dentro das Ruínas Fundas. Depois disso, é atalho para sempre.', 'No norte é igual: a Ponte de Gelo abre do lado do Pico.'] }] },
  { id: 'tomas', mapa: 'ilha2', nome: 'Tomás', figurante: true, vel: 24, visual: { pele: '#e0a878', cabelo: '#3a2a2a', roupa: '#5a6fc0', calca: '#2a2a4a', corpo: 'largo', chapeuTipo: 'bone', chapeu: '#3a2660', roupaTipo: 'manto', laco: '#ffd24a' },
    rotina: [{ de: 5, ate: 20, em: [115.5, 217.5], anda: 1 }, { de: 20, ate: 5, em: [115.5, 212], anda: 2 }], falas: [{ se: { esperam: 'boreal' }, txt: ['Ouvi um sino no Pico, de noite. Faz anos que nenhum trenó sobe lá.'] }, { se: { noite: true }, txt: ['Ronda da noite. Com tanta luz no chão, é até fácil.'] }, { se: { volta: 'boreal' }, txt: ['O Olavo trouxe cobertor para a rua inteira. Até para quem não pediu.', 'Ao sul fica o cais. O Seu Quirino leva para onde você quiser, até para a Fenda.', 'A Fenda Sombria não é passeio. Só depois da Selene, se me ouvir.'], cara: 'feliz' }, { txt: ['Ao sul fica o cais. O Seu Quirino leva para onde você quiser, até para a Fenda.', 'A Fenda Sombria não é passeio. Só depois da Selene, se me ouvir.'] }] },
  { id: 'ines', mapa: 'ilha2', nome: 'Inês', vel: 24, visual: { pele: '#8a5a3a', cabelo: '#1e1a2a', cabeloTipo: 'rabo', laco: '#4fd0e8', roupa: '#ff8a3d', calca: '#2f4a6a', corpo: 'fino', roupaTipo: 'colete', detalhe: '#fff4dc', manga: 'curta', sapato: '#c98a5e' },
    rotina: [{ de: 6, ate: 19, em: [128.5, 270.4], anda: 1 }, { de: 19, ate: 6, em: [104.5, 269.4], anda: 1 }], falas: [{ se: { venceu: 'selene' }, txt: ['Você venceu a Selene! Então a Fenda não assusta mais. Volte inteiro.'], cara: 'feliz' }, { txt: ['Aposentei as jangadas. O mar da Fenda come madeira.', 'Agora é tudo com o Seu Quirino, ali no píer: o Farol, o Altar e a Fenda.'] }] },
  { id: 'lis', mapa: 'ilha2', nome: 'Lis', figurante: true, vel: 30, visual: { pele: '#c68a5a', cabelo: '#8f6fd6', roupa: '#ff9ad8', calca: '#f4f0e6', cabeloTipo: 'longo', roupaTipo: 'vestido', laco: '#4fd0e8' },
    rotina: [{ de: 8, ate: 21, em: [99.5, 199.5], anda: 3 }], falas: [{ se: { esperam: 'violeta' }, txt: ['Apareceu um desenho novo na lousa das Ruínas. Alguém voltou para a escola!'] }, { se: { volta: 'violeta' }, txt: ['A professora Helena guardou o desenho que eu fiz quando era pequena.', 'Vim só ver o Cristal. Faz três anos.', 'A Nara costura com fio de luz. Dá para ver no escuro.'], cara: 'feliz' }, { txt: ['Vim só ver o Cristal. Faz três anos.', 'A Nara costura com fio de luz. Dá para ver no escuro.'], cara: 'feliz' }] },
  // ---------- os lugares de longe (0.25.0). figura: têm desenho próprio (client/sprites/figuras.js) e ficam no posto o dia todo ----------
  { id: 'benedita', mapa: 'altar', nome: 'Dona Benedita', papel: 'guardia', vel: 0, visual: { figura: 'guardia' },
    rotina: [{ de: 0, ate: 24, em: [61.5, 56.5], anda: 0 }],
    falas: [
      { se: { semTime: true }, txt: ['Veio até aqui sem nenhuma criatura? Coragem você tem. Falta companhia!'], cara: 'feliz' },
      { se: { campeao: true, noite: true }, txt: ['Você acendeu a ilha inteira, e eu só acendo este cantinho. Obrigada, viu?', 'Quando eu era moça, o céu descia todo dia. Agora ele marca hora: 12h, 18h e 21h.'], cara: 'feliz' },
      { se: { noite: true }, txt: ['Repare nas sete gemas. Elas acendem uma de cada vez, sempre na mesma ordem.', 'Às 12h, 18h e 21h de Brasília um celestial desce no Altar. Chegue antes e chegue forte.', 'Pode ficar o tempo que quiser. Aqui ninguém tem pressa.'] },
      { txt: ['Às 12h, 18h e 21h de Brasília um celestial desce no Altar. Chegue antes e chegue forte.', 'Acendo estas luzes há cinquenta anos. A violeta é a mais teimosa.', 'Celestial não se vence sozinho. Traga gente amiga, a luta é de todos.'] },
    ] },
  { id: 'amaro', mapa: 'fenda', nome: 'Seu Amaro', papel: 'vigia', vel: 0, visual: { figura: 'vigia' },
    rotina: [{ de: 0, ate: 24, em: [73.5, 179.8], anda: 0 }],
    falas: [
      { se: { lembranca: 'fenda' }, txt: ['Este aqui é o Miúdo. Chegou andando e sentou do meu lado, como se tivesse saído ontem.', 'Eu deixava a lanterna acesa para ele. E foi a sua que ele viu primeiro. Obrigado.', 'O Miúdo não larga mais do meu casaco. Hoje a ronda é a dois.'], cara: 'feliz' },
      { se: { campeao: true }, txt: ['Quem venceu o Heitor não precisa de vigia. Mas eu fico mais tranquilo olhando.', 'O Trono Partido fica no alto, a nordeste. Quem sentava ali deixou a gema cair.'], cara: 'feliz' },
      { se: { noite: true }, txt: ['Está vendo minha lanterna? Se perder o caminho, volte por ela.', 'Bicho daqui corre atrás da gente. Se ficar feio, corra para o porto: eu fico acordado.', 'De noite o gigante do Vale parece respirar. É só vento. Acho que é só vento.'] },
      { txt: ['Porto Quebrado é o único lugar manso da Fenda. Passou daqui, olho aberto.', 'As criaturas daqui correm atrás de quem chega perto. Leve remédio, e mais um.', 'Siga a trilha para o norte. No Vale das Costelas dorme um gigante. Pode passar, ele não acorda.'] },
    ] },
];
// em que ponto da rotina a pessoa está (ou null: em casa)
export function ondeEsta(m, hora) { return m.rotina.find(r => r.de <= r.ate ? hora >= r.de && hora < r.ate : hora >= r.de || hora < r.ate) || null; }
export const ehNoite = hora => hora < 6.5 || hora >= 17.5;
// a fala de agora: depende da hora e do progresso; `vez` alterna as frases da regra que vale
export function falaDe(m, jog, hora, vez = 0) {
  const v = jog.vencidos || {}, especies = Object.keys(jog.bestiario || {}).length, semTime = !((jog.time || []).length + (jog.armazem || []).length);
  const bate = s => !s || ((s.noite == null || s.noite === ehNoite(hora)) && (s.semTime == null || s.semTime === semTime) && (!s.venceu || !!v[s.venceu]) && (!s.falta || !v[s.falta]) && (!s.esperam || (!!(jog.fagulhas || {})[s.esperam] && !(jog.voltas || {})[s.esperam])) && (!s.volta || !!(jog.voltas || {})[s.volta]) && (s.especies == null || especies >= s.especies) && (s.campeao == null || s.campeao === !!v.heitor) && (!s.lembranca || (s.lembranca === true ? Object.keys(jog.lembrancas || {}).length > 0 : !!(jog.lembrancas || {})[s.lembranca])));   // "venceu" serve para qualquer mestre, das duas ilhas
  const r = m.falas.find(f => bate(f.se));
  return { txt: r.txt[vez % r.txt.length], cara: r.cara || 'normal' };
}
