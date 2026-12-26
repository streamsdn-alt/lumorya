// Moradores da Cidade do Farol: gente que anda pela praça, com rotina simples e falas que mudam com a hora e com o progresso.
// rotina: [{ de, ate, em: [x, y], anda }] em horas do dia do jogo (0 a 24; 12 = meio-dia). `anda` = raio, em tiles, em que a pessoa passeia (0 = fica parada).
//   Um período pode atravessar a meia-noite (de: 19, ate: 6). Fora da rotina a pessoa está em casa e não aparece.
// falas: [{ se, txt: [...], cara }]. Vale a primeira regra cujo `se` bate; as frases dela se alternam a cada conversa.
//   se: { noite, semTime, venceu, falta, especies (mínimo), campeao }. Uma regra sem `se` vale sempre (toda lista termina com uma).
export const MORADORES = [
  { id: 'zefa', nome: 'Dona Alzira', vel: 20,
    visual: { pele: '#e9b48a', cabelo: '#c9ccd6', roupa: '#9a7ad0', calca: '#6a5a8a', cabeloTipo: 'coque', roupaTipo: 'vestido', cachecol: true, laco: '#f2e6c8', oculos: true },
    rotina: [{ de: 6, ate: 12, em: [123, 134.6], anda: 0 }, { de: 12, ate: 19, em: [123.5, 131.5], anda: 1 }],
    falas: [
      { se: { semTime: true }, txt: ['Ainda sem criatura, meu bem? A Anselma fica no Laboratório, a casa do telescópio.'] },
      { se: { campeao: true }, txt: ['Campeão de Lumorya, e nasceu nesta praça! Eu sempre soube.'], cara: 'feliz' },
      { se: { noite: true }, txt: ['Quando os lampiões acendem eu já devia estar em casa. Só mais um pouquinho.'] },
      { se: { venceu: 'taiany' }, txt: ['Você passou pela Zuleica? No meu tempo ninguém subia para a Serra sem apanhar dela três vezes.', 'Eu jogava moeda nesta fonte quando era menina. Um dos pedidos deu certo.'], cara: 'feliz' },
      { txt: ['Criatura cansada? A Celina, na Enfermaria, cuida de graça. É a casa da cruz.', 'A Zuleica guarda a saída norte. Ela é brava, mas é boa menina.'] },
    ] },
  { id: 'tonho', nome: 'Seu Firmino', vel: 24,
    visual: { pele: '#c98a5e', cabelo: '#8a8f99', roupa: '#d8c9a0', calca: '#5a7a4a', chapeuTipo: 'palha', chapeu: '#d9b45a', laco: '#5a7a4a', roupaTipo: 'macacao', barba: true },
    rotina: [{ de: 5, ate: 11, em: [132.5, 140.5], anda: 1 }, { de: 11, ate: 18, em: [136.5, 131.5], anda: 1 }],
    falas: [
      { se: { semTime: true }, txt: ['Sem criatura não desça para os Campos. Passe na Anselma primeiro.'] },
      { se: { especies: 12 }, txt: ['Mais de dez espécies no seu luminário! A Berga vai querer saber de onde vem tanto bicho.'], cara: 'feliz' },
      { se: { noite: true }, txt: ['De noite o Lago fica cheio de bicho que de dia não aparece.'] },
      { txt: ['De manhã cedo eu desço para o Lago Anil. Criatura de Água gosta de silêncio.', 'A Berga troca as ofertas do Mercado todo dia. Vale passar lá.'] },
    ] },
  { id: 'nina', nome: 'Duda', vel: 46,
    visual: { pele: '#e9b48a', cabelo: '#7a3a2a', roupa: '#ffb03a', calca: '#ffb03a', corpo: 'pequeno', cabeloTipo: 'rabo', roupaTipo: 'macacao', detalhe: '#3f8fb0', laco: '#e23d4b' },
    rotina: [{ de: 8, ate: 18, em: [130.5, 126.5], anda: 3 }],
    falas: [
      { se: { semTime: true }, txt: ['Você não tem criatura? Eu também não. Minha mãe disse que só quando eu crescer.'] },
      { se: { campeao: true }, txt: ['É VOCÊ! Você ganhou do Heitor! Me dá um autógrafo?'], cara: 'feliz' },
      { se: { venceu: 'guilherme' }, txt: ['Você já foi no Vulcão? É verdade que lá o chão é quente?'], cara: 'feliz' },
      { txt: ['Pega-pega! Você não me pega!', 'O Téo falou que viu uma criatura brilhando nos Campos. Ele mente muito.'], cara: 'feliz' },
    ] },
  { id: 'caio', nome: 'Téo', vel: 44,
    visual: { pele: '#e9b48a', cabelo: '#7a3a2a', roupa: '#3f8fb0', calca: '#3f8fb0', corpo: 'pequeno', roupaTipo: 'macacao', detalhe: '#ffb03a' },
    rotina: [{ de: 8, ate: 18, em: [132.5, 130.5], anda: 3 }, { de: 18, ate: 20, em: [131.5, 133.5], anda: 0 }],
    falas: [
      { se: { semTime: true }, txt: ['Quando eu tiver uma criatura vai ser uma de Fogo. Qual você vai pegar?'] },
      { se: { noite: true }, txt: ['Eu já devia ter entrado. Não conta para a minha mãe.'] },
      { se: { especies: 6 }, txt: ['Deixa eu ver o seu luminário? Uau, quanta coisa!'], cara: 'feliz' },
      { txt: ['Eu vi uma criatura brilhando nos Campos Dourados! Juro! Era de outra cor!', 'Um dia eu vou ganhar do Heitor.'] },
    ] },
  { id: 'rita', nome: 'Iolanda', vel: 30,
    visual: { pele: '#8a5a3a', cabelo: '#2a1c33', roupa: '#c2743a', calca: '#7a4a2a', corpo: 'largo', cabeloTipo: 'curto', roupaTipo: 'macacao', detalhe: '#e0a84a' },
    rotina: [{ de: 6, ate: 12, em: [120.5, 129.5], anda: 1 }, { de: 12, ate: 19, em: [134.5, 129.5], anda: 2 }],
    falas: [
      { se: { semTime: true }, txt: ['Bom dia! Se está procurando a Anselma, é a casa com o telescópio no telhado.'] },
      { se: { noite: true }, txt: ['Fechando por hoje. Amanhã tem entrega cedo para o Nico.'] },
      { se: { venceu: 'vitoria' }, txt: ['Dizem que você subiu o Pico Boreal inteiro. Leve um casaco da próxima vez!'], cara: 'feliz' },
      { txt: ['Eu levo as pilhas do Nico para a loja toda manhã. Pilha de Cobre nunca falta.', 'Criatura cansada? A Celina cuida, na Enfermaria. É a casa da cruz vermelha.'] },
    ] },
  { id: 'bento', nome: 'Raul', vel: 26,
    visual: { pele: '#e9b48a', cabelo: '#3a2a2a', roupa: '#4b6ab0', calca: '#2a2a4a', corpo: 'largo', chapeuTipo: 'bone', chapeu: '#2a3a7a', roupaTipo: 'colete', detalhe: '#2a3a7a', laco: '#ffd24a' },
    rotina: [{ de: 6, ate: 18, em: [130.5, 114.9], anda: 0 }, { de: 18, ate: 6, em: [124.5, 127.5], anda: 4 }],
    falas: [
      { se: { semTime: true }, txt: ['Para o norte você não passa sem criatura. Ordens da Zuleica.'], cara: 'bravo' },
      { se: { noite: true }, txt: ['Ronda da noite. Eu acendo os lampiões e fico de olho na praça.', 'De noite aparecem criaturas diferentes lá fora. Leve poções.'] },
      { se: { falta: 'taiany' }, txt: ['A saída norte dá na Serra. Só passa quem vencer a Zuleica.'] },
      { se: { campeao: true }, txt: ['Campeão! A praça inteira comemorou quando soube.'], cara: 'feliz' },
      { txt: ['Caminho livre para o norte. Cuidado com as pedras soltas na Serra.'] },
    ] },
  { id: 'lucia', nome: 'Clarice', vel: 26,
    visual: { pele: '#c98a5e', cabelo: '#2a1c33', roupa: '#f4f6f8', calca: '#3b4a7a', corpo: 'fino', cabeloTipo: 'longo', oculos: true, roupaTipo: 'jaleco', detalhe: '#9ad0a8', detalhe2: '#3b4a7a' },
    rotina: [{ de: 9, ate: 20, em: [137.5, 139.5], anda: 1 }],
    falas: [
      { se: { semTime: true }, txt: ['A dona Anselma está lá dentro, esperando quem ainda não tem criatura.'] },
      { se: { especies: 45 }, txt: ['As 45 espécies registradas! A Anselma vai emoldurar esse luminário.'], cara: 'feliz' },
      { se: { especies: 12 }, txt: ['Metade do luminário! Agora faltam as espécies das regiões altas e as formas evoluídas.'], cara: 'feliz' },
      { se: { noite: true }, txt: ['Eu anoto quais espécies aparecem só à noite. A lista cresce toda semana.'] },
      { txt: ['Eu ajudo a dona Anselma. Cada espécie que você registra vem parar nas minhas anotações.', 'Uma forma prismática tem outra cor e é rara: uma em muitas. Se vir uma, não deixe fugir.'] },
    ] },
  { id: 'miguel', nome: 'Ivo', vel: 28,
    visual: { pele: '#f2c19a', cabelo: '#a8572e', roupa: '#3f9e6b', calca: '#5a4630', cabeloTipo: 'cacheado', mochila: '#7a5a3a', cachecol: true, laco: '#e23d4b' },
    rotina: [{ de: 10, ate: 22, em: [126.8, 139.5], anda: 1 }],
    falas: [
      { se: { semTime: true }, txt: ['Viajar sem criatura? Nem pensar. Eu esperaria a Anselma abrir o Laboratório.'] },
      { se: { campeao: true }, txt: ['Eu rodei a ilha inteira e nunca cheguei à Arena. Você chegou e venceu!'], cara: 'feliz' },
      { se: { venceu: 'vitoria' }, txt: ['As Ruínas Violeta? Eu só olhei de longe. Dizem que um cavaleiro aparece e some por aí.'] },
      { se: { venceu: 'taiany' }, txt: ['Na Serra, procure as fogueiras: dá para descansar o time sem voltar para a Cidade.'] },
      { se: { noite: true }, txt: ['Eu acampo por aqui hoje. Amanhã cedo sigo para os Campos.'] },
      { txt: ['Ao sul ficam os Campos Dourados. Bom lugar para um time novo ganhar nível.', 'Cada região tem baús escondidos. Vale andar fora da trilha.'] },
    ] },
  // ---------- 1.25: figurantes. Passeiam, trabalham e quase não falam: dão vida às ruas novas. ----------
  { id: 'zeca', nome: 'Nestor', figurante: true, vel: 22,
    visual: { pele: '#8a5a3a', cabelo: '#2a1c33', roupa: '#e08a3c', calca: '#4b4a6a', corpo: 'largo', roupaTipo: 'avental', avental: '#f4f6f8', chapeuTipo: 'palha', chapeu: '#e8c36a', laco: '#3f9e6b', manga: 'curta' },
    rotina: [{ de: 6, ate: 19, em: [141.5, 127.6], anda: 0 }], falas: [{ txt: ['Fruta fresquinha dos Campos Dourados!', 'Hoje a melancia está uma beleza.'], cara: 'feliz' }] },
  { id: 'olivia', nome: 'Flora', figurante: true, vel: 20,
    visual: { pele: '#f2c19a', cabelo: '#a8572e', roupa: '#4fa36a', calca: '#5a4630', cabeloTipo: 'tranca', roupaTipo: 'macacao', chapeuTipo: 'palha', chapeu: '#f1e4c8', laco: '#e2559a' },
    rotina: [{ de: 6, ate: 13, em: [119.5, 127.5], anda: 1 }, { de: 13, ate: 18, em: [130.5, 139.5], anda: 2 }], falas: [{ txt: ['Rego as flores da praça duas vezes por dia.', 'Cada canteiro tem uma flor de uma região da ilha.'] }] },
  { id: 'otavio', nome: 'Abel', figurante: true, vel: 18,
    visual: { pele: '#e9b48a', cabelo: '#8a8f99', roupa: '#7a5fc0', calca: '#3a3340', corpo: 'fino', roupaTipo: 'colete', detalhe: '#ffd24a', oculos: true, barba: true },
    rotina: [{ de: 9, ate: 16, em: [125.5, 132.5], anda: 0 }, { de: 16, ate: 23, em: [130.5, 132.5], anda: 0 }], falas: [{ txt: ['Sente aqui um pouco. O barulho da fonte descansa a gente.', 'De noite, com os lampiões, a praça fica ainda mais bonita.'] }] },
  { id: 'carmem', nome: 'Dalva', figurante: true, vel: 32,
    visual: { pele: '#c98a5e', cabelo: '#2a1c33', roupa: '#e2553d', calca: '#fbe9ee', cabeloTipo: 'longo', roupaTipo: 'vestido', laco: '#ffffff', sapato: '#8a2b3a' },
    rotina: [{ de: 7, ate: 12, em: [118.5, 130.5], anda: 4 }, { de: 12, ate: 20, em: [134.5, 131.5], anda: 4 }], falas: [{ txt: ['O portal azul leva para a Rua das Casas. É lá que todo mundo mora.', 'Vim só dar uma volta. As ruas ficaram lindas!'], cara: 'feliz' }] },
  { id: 'davi', nome: 'Gil', figurante: true, vel: 44,
    visual: { pele: '#8a5a3a', cabelo: '#2a1c33', roupa: '#ffd24a', calca: '#3f7a8a', corpo: 'pequeno', cabeloTipo: 'cacheado', manga: 'curta' },
    rotina: [{ de: 9, ate: 18, em: [127.5, 135.5], anda: 4 }], falas: [{ txt: ['Aposto que chego na fonte antes de você!', 'Quando eu crescer vou morar bem do lado do portal.'], cara: 'feliz' }] },
  // ---------- 1.16: Vitral (mapa: 'ilha2'). Só aparecem para quem está na Ilha do Vitral. ----------
  { id: 'cota', nome: 'Dona Odila', mapa: 'ilha2', vel: 20,
    visual: { pele: '#e9b48a', cabelo: '#dfe2ea', roupa: '#8a5fd0', calca: '#5a3f8a', cabeloTipo: 'curto', roupaTipo: 'vestido', oculos: true, laco: '#ffd24a' },
    rotina: [{ de: 5, ate: 12, em: [119.5, 203.5], anda: 1 }, { de: 12, ate: 19, em: [134.5, 206.5], anda: 1 }],
    falas: [
      { se: { venceu: 'helena' }, txt: ['Você venceu a Selene? Então a Baía da Fenda não tem mais segredo para você. Quase nenhum.'], cara: 'feliz' },
      { se: { noite: true }, txt: ['De noite a baía acende de luzinha azul. Não é vaga-lume, não. É Razhi.'] },
      { se: { venceu: 'ravi' }, txt: ['Passou pelo Damião! Depois do bambuzal vêm as dunas. Leve água, e criatura de Água também.'], cara: 'feliz' },
      { txt: ['Eu remendo as redes do porto desde menina. Barug adora roubar peixe delas.', 'De tarde a maré baixa e aparecem bancos de areia. Dá para achar cada coisa... só não demore lá!'] },
    ] },
  { id: 'tico', nome: 'Juca', mapa: 'ilha2', vel: 46,
    visual: { pele: '#e9b48a', cabelo: '#3a2a2a', roupa: '#ff9a3d', calca: '#3f7a8a', corpo: 'pequeno', cabeloTipo: 'espetado', chapeuTipo: 'faixa', chapeu: '#3f9e6b', manga: 'curta' },
    rotina: [{ de: 8, ate: 18, em: [128.5, 207.6], anda: 3 }, { de: 18, ate: 20, em: [125.5, 203.5], anda: 0 }],
    falas: [
      { se: { venceu: 'helena' }, txt: ['Campeão das DUAS ilhas! Ninguém na escola vai acreditar que eu te conheço!'], cara: 'feliz' },
      { se: { noite: true }, txt: ['Eu vi um lobo preto olhando da baía. Juro! Tinha uma lua no peito.'] },
      { se: { venceu: 'otto' }, txt: ['Você entrou no Pátio do Latão? É verdade que tem um trem parado lá?'], cara: 'feliz' },
      { txt: ['Você veio da Ilha do Farol? De barco? Que demais!', 'Quando eu crescer vou ter um Ogalu. Ele dá soco na onda!'], cara: 'feliz' },
    ] },
  { id: 'barnabe', nome: 'Seu Amadeu', mapa: 'ilha2', vel: 22,
    visual: { pele: '#f2c19a', cabelo: '#c9ccd6', roupa: '#2f4a7a', calca: '#2a2a4a', corpo: 'largo', barba: true, chapeuTipo: 'touca', chapeu: '#c2301f', roupaTipo: 'casaco', detalhe: '#ffd24a' },
    rotina: [{ de: 6, ate: 17, em: [136.5, 204.5], anda: 1 }, { de: 17, ate: 1, em: [138.5, 206], anda: 0 }],
    falas: [
      { se: { venceu: 'helena' }, txt: ['Quem vence a Selene passa a ver os três lendários do Vitral: um de manhã, um à tarde e o Kuzael, de noite, na baía.'], cara: 'feliz' },
      { se: { noite: true }, txt: ['Eu acendo o farol toda noite. Navio nenhum encalha mais nesta baía.'] },
      { se: { venceu: 'marina' }, txt: ['As turbinas do vale dão luz para o porto inteiro. Depois delas vem o Pátio do Latão, e a estação velha.'] },
      { txt: ['Fui capitão trinta anos. Todos aqueles cascos na baía? Tempestade. Dizem que um tigre de raio mora nas nuvens da outra ilha.', 'A estação do Pátio do Latão está fechada. O trem ia para uma terceira ilha, mas faz tempo que não passa.'] },
    ] },
];
// em que ponto da rotina a pessoa está (ou null: em casa)
export function ondeEsta(m, hora) { return m.rotina.find(r => r.de <= r.ate ? hora >= r.de && hora < r.ate : hora >= r.de || hora < r.ate) || null; }
export const ehNoite = hora => hora < 6.5 || hora >= 17.5;
// a fala de agora: depende da hora e do progresso; `vez` alterna as frases da regra que vale
export function falaDe(m, jog, hora, vez = 0) {
  const v = jog.vencidos || {}, especies = Object.keys(jog.bestiario || {}).length, semTime = !((jog.time || []).length + (jog.armazem || []).length);
  const bate = s => !s || ((s.noite == null || s.noite === ehNoite(hora)) && (s.semTime == null || s.semTime === semTime) && (!s.venceu || !!v[s.venceu]) && (!s.falta || !v[s.falta]) && (s.especies == null || especies >= s.especies) && (s.campeao == null || s.campeao === !!v.joao));   // "venceu" serve para qualquer mestre, das duas ilhas
  const r = m.falas.find(f => bate(f.se));
  return { txt: r.txt[vez % r.txt.length], cara: r.cara || 'normal' };
}
