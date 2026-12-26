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
];
export const FAGULHAS = { dourada: 'Fagulha Dourada', verdante: 'Fagulha Verdante', anil: 'Fagulha Anil', rubra: 'Fagulha Rubra', ambar: 'Fagulha Âmbar', boreal: 'Fagulha Boreal', violeta: 'Fagulha Violeta' };
export const estaLa = (d, jog) => !d.so || !!(jog.vencidos && jog.vencidos[d.so]);
// região: o mestre que precisa ser vencido antes. Até lá, o portão dela aparece fechado para aquele jogador.
export const TRANCAS = { bosque: 'guilherme', lago: 'yara' };
// Regiões que já existem no mapa e abrem nas próximas etapas: os portões delas estão fechados para todos.
export const EM_BREVE = ['lago', 'vulcao'];
export const regiaoAberta = (jog, regId) => !EM_BREVE.includes(regId) && (!TRANCAS[regId] || !!(jog.vencidos && jog.vencidos[TRANCAS[regId]]));
