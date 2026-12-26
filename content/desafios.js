// Mestres Lumeiros: quem são, onde ficam, que Fagulha dão e com que time lutam. time: [espécie, nível, estágio].
// A primeira vitória dá a Fagulha (sobe o teto de nível) e o prêmio; depois, uma revanche por dia, por 20% do ouro.
export const DESAFIADORES = [
  { id: 'guilherme', nome: 'Bento Sálvia', el: 'dourada', tipos: ['dourada'], rotulo: 'Luz Dourada', nivel: 8, x: 277.5, y: 102.6, fagulha: 'dourada', libera: [], ia: 1, entrada: 'Devagar se acende longe.',
    visual: { pele: '#e9b48a', cabelo: '#d9b45a', roupa: '#f1e4c8', calca: '#a8875a', barba: true, chapeuTipo: 'palha', chapeu: '#e8c36a', laco: '#a8743a' },
    antes: ['Que bom ver você. O Templo do Amanhecer acende sozinho para quem tem paciência.', 'Mostre como você e a sua luz se entendem. Se eu gostar, a primeira Fagulha é sua.'],
    depois: 'Essa Fagulha é sua. Agora você e as suas criaturas podem chegar ao nível 16.',
    time: [['trizo', 6, 0], ['ogalu', 7, 0], ['orek', 8, 0]], revanche: [['vizu', 13, 1], ['hesvi', 13, 1], ['ogalu', 14, 1], ['orek', 14, 1]],
    premio: { caixotas: 150, itens: { caixa_arcana: 2, fragmento: 3 } } },
  { id: 'yara', nome: 'Yara Montal', el: 'verdante', tipos: ['verdante'], rotulo: 'Luz Verdante', nivel: 14, x: 168.5, y: 40.6, fagulha: 'verdante', libera: [], ia: 1, entrada: 'A mata avisou que você vinha.',
    visual: { pele: '#b9794f', cabelo: '#3a2418', cabeloTipo: 'cacheado', roupa: '#3f8f4f', calca: '#5a4630', roupaTipo: 'capa', chapeuTipo: 'faixa', chapeu: '#7ee08a', laco: '#2a5a34' },
    antes: ['Pise leve. Esta árvore é mais velha do que a cidade, e ela escuta tudo.', 'Quem aprende a esperar a semente aprende a cuidar da luz. Vamos ver se você aprendeu.'],
    depois: 'A Fagulha Verdante escolheu você. O teto das suas criaturas agora é o nível 22.',
    time: [['lhumbe', 12, 1], ['yulmi', 13, 1], ['dhoskel', 13, 1], ['trundi', 14, 1]], revanche: [['glyvu', 19, 1], ['ulvane', 20, 1], ['dhoskel', 20, 1], ['bhorum', 21, 1]],
    premio: { caixotas: 300, itens: { caixa_arcana: 3, fragmento: 5, reanimador: 1 } } },
  { id: 'caetano', nome: 'Caetano Maré', el: 'anil', tipos: ['anil'], rotulo: 'Luz Anil', nivel: 20, x: 208.5, y: 227.6, fagulha: 'anil', libera: [], ia: 1, entrada: 'A maré sobe para todo mundo.',
    visual: { pele: '#d79a6c', cabelo: '#2f3f5a', cabeloTipo: 'longo', roupa: '#3a6be0', calca: '#26365c', corpo: 'largo', roupaTipo: 'casaco', chapeuTipo: 'nenhum', laco: '#9cc4ff' },
    antes: ['Eu nado neste lago desde menino, e ele ainda me surpreende.', 'Água não briga com pedra: dá a volta. Mostre que você sabe dar a volta.'],
    depois: 'Leve a Fagulha Anil. O teto agora é o nível 28, e o portão do oeste é seu.',
    time: [['xufi', 18, 1], ['gludo', 19, 1], ['barug', 19, 1], ['ghunko', 20, 1]], revanche: [['lhozi', 26, 2], ['barug', 26, 2], ['gludo', 27, 2], ['ghunko', 27, 2]],
    premio: { caixotas: 500, itens: { caixa_arcana: 4, fragmento: 7, elixir: 1 } } },
  { id: 'zuleica', nome: 'Zuleica Brasa', el: 'rubra', tipos: ['rubra'], rotulo: 'Luz Rubra', nivel: 26, x: 48.5, y: 173.6, fagulha: 'rubra', libera: [], ia: 2, entrada: 'Chegou até aqui sem se queimar?',
    visual: { pele: '#7a4a30', cabelo: '#d8362a', roupa: '#4a2f2a', calca: '#2a2230', roupaTipo: 'casaco', chapeuTipo: 'nenhum', laco: '#ff8a3d' },
    antes: ['Esta forja já ardia antes da primeira casa da ilha. Aqui ninguém finge.', 'Quer a minha Fagulha? Então venha buscar no meio do fogo.'],
    depois: 'Você não piscou. A Fagulha Rubra é sua. Procure o Heitor, na praça do farol: ele esperava por alguém assim.',
    time: [['ozen', 24, 1], ['druvo', 25, 1], ['gombu', 25, 1], ['kezun', 26, 2]], revanche: [['suvra', 29, 2], ['druvo', 29, 2], ['kezun', 30, 2], ['obrox', 30, 2]],
    premio: { caixotas: 800, itens: { caixa_soberana: 1, fragmento: 9, elixir: 1 } } },
  { id: 'heitor', so: 'zuleica', nome: 'Heitor Vigia', el: 'dourada', tipos: ['dourada', 'verdante', 'anil', 'rubra'], rotulo: 'Guardião do Farol', nivel: 30, x: 160.5, y: 157.6, fagulha: 'farol', libera: [], ia: 2, entrada: 'O farol nunca apagou no meu turno.',
    visual: { pele: '#e9b48a', cabelo: '#f0f0f4', roupa: '#22305c', calca: '#1b2140', corpo: 'largo', barba: true, roupaTipo: 'capa', chapeuTipo: 'bone', chapeu: '#22305c', laco: '#e8c36a' },
    antes: ['Quatro Fagulhas. Faz muito tempo que ninguém chega à praça com quatro.', 'Eu guardo esta luz há trinta anos. Prove que ela pode ficar nas suas mãos.'],
    depois: 'O farol tem um novo guardião. O seu teto agora é o nível 40. Do outro lado do mar há outra ilha, e ela está escurecendo.',
    time: [['auken', 28, 2], ['bhorum', 28, 2], ['ghunko', 29, 2], ['kezun', 29, 2], ['obrox', 30, 2]], revanche: [['auken', 38, 2], ['bhorum', 38, 2], ['barug', 39, 2], ['suvra', 39, 2], ['obrox', 40, 2]],
    premio: { caixotas: 1500, itens: { caixa_soberana: 3, fragmento: 15, elixir: 2 } } },
];
export const FAGULHAS = { dourada: 'Fagulha Dourada', verdante: 'Fagulha Verdante', anil: 'Fagulha Anil', rubra: 'Fagulha Rubra', ambar: 'Fagulha Âmbar', boreal: 'Fagulha Boreal', violeta: 'Fagulha Violeta', farol: 'Fagulha do Farol' };
export const estaLa = (d, jog) => !d.so || !!(jog.vencidos && jog.vencidos[d.so]);
// região: o mestre que precisa ser vencido antes. Até lá, o portão dela aparece fechado para aquele jogador.
export const TRANCAS = { bosque: 'guilherme', lago: 'yara', vulcao: 'caetano' };
// Regiões que já existem no mapa e abrem nas próximas etapas: os portões delas estão fechados para todos.
export const EM_BREVE = [];
export const regiaoAberta = (jog, regId) => !EM_BREVE.includes(regId) && (!TRANCAS[regId] || !!(jog.vencidos && jog.vencidos[TRANCAS[regId]]));
