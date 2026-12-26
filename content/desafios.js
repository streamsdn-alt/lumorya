// Mestres Lumeiros: quem são, onde ficam, que Fagulha dão e com que time lutam. time: [espécie, nível, estágio].
// A primeira vitória dá a Fagulha (sobe o teto de nível) e o prêmio; depois, uma revanche por dia, por 20% do ouro.
export const DESAFIADORES = [
  { id: 'guilherme', nome: 'Bento Sálvia', el: 'dourada', tipos: ['dourada'], rotulo: 'Luz Dourada', nivel: 8, x: 277.5, y: 102.6, fagulha: 'dourada', libera: [], ia: 1, entrada: 'Devagar se acende longe.',
    visual: { pele: '#e9b48a', cabelo: '#d9b45a', roupa: '#f1e4c8', calca: '#a8875a', barba: true, chapeuTipo: 'palha', chapeu: '#e8c36a', laco: '#a8743a' },
    antes: ['Que bom ver você. O Templo do Amanhecer acende sozinho para quem tem paciência.', 'Mostre como você e a sua luz se entendem. Se eu gostar, a primeira Fagulha é sua.'],
    depois: 'Essa Fagulha é sua. Agora você e as suas criaturas podem chegar ao nível 16.',
    time: [['trizo', 6, 0], ['ogalu', 7, 0], ['orek', 8, 0]], revanche: [['vizu', 13, 1], ['hesvi', 13, 1], ['ogalu', 14, 1], ['orek', 14, 1]],
    premio: { caixotas: 150, itens: { caixa_arcana: 2, fragmento: 3 } } },
];
export const FAGULHAS = { dourada: 'Fagulha Dourada', verdante: 'Fagulha Verdante', anil: 'Fagulha Anil', rubra: 'Fagulha Rubra', ambar: 'Fagulha Âmbar', boreal: 'Fagulha Boreal', violeta: 'Fagulha Violeta' };
export const estaLa = (d, jog) => !d.so || !!(jog.vencidos && jog.vencidos[d.so]);
export const TRANCAS = {};
// Regiões que já existem no mapa e abrem nas próximas etapas: os portões delas estão fechados para todos.
export const EM_BREVE = ['bosque', 'lago', 'vulcao'];
export const regiaoAberta = (jog, regId) => !EM_BREVE.includes(regId) && (!TRANCAS[regId] || !!(jog.vencidos && jog.vencidos[TRANCAS[regId]]));
