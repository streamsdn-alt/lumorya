// Mestres Lumeiros: quem são, onde ficam, que Fagulha dão e com que time lutam. time: [espécie, nível, estágio].
// A primeira vitória dá a Fagulha (sobe o teto de nível) e o prêmio; depois, uma revanche por dia, por 20% do ouro.
import { REGIAO } from './regioes.js';
export const DESAFIADORES = [
  { id: 'guilherme', nome: 'Bento Sálvia', el: 'dourada', tipos: ['dourada'], rotulo: 'Luz Dourada', nivel: 8, x: 277.5, y: 102.6, fagulha: 'dourada', libera: [], ia: 1, reforco: { vida: 1.1, forca: 1.05 }, entrada: 'Devagar se acende longe.',
    visual: { pele: '#e9b48a', cabelo: '#d9b45a', roupa: '#f1e4c8', calca: '#a8875a', barba: true, chapeuTipo: 'palha', chapeu: '#e8c36a', laco: '#a8743a', roupaTipo: 'manto' },
    antes: ['Que bom ver você. O Templo do Amanhecer acende sozinho para quem tem paciência.', 'Mostre como você e a sua luz se entendem. Se eu gostar, a primeira Fagulha é sua.'],
    depois: 'Essa Fagulha é sua. Agora você e as suas criaturas podem chegar ao nível 16.',
    time: [['trizo', 6, 0], ['ogalu', 7, 0], ['orek', 8, 0]], revanche: [['vizu', 13, 1], ['hesvi', 13, 1], ['ogalu', 14, 1], ['orek', 14, 1]],
    premio: { caixotas: 150, itens: { caixa_arcana: 2, fragmento: 3 } } },
  { id: 'yara', nome: 'Yara Montal', el: 'verdante', tipos: ['verdante'], rotulo: 'Luz Verdante', nivel: 14, x: 168.5, y: 40.6, fagulha: 'verdante', libera: [], ia: 2, reforco: { vida: 1.25, forca: 1.2 }, entrada: 'A mata avisou que você vinha.',
    visual: { pele: '#b9794f', cabelo: '#3a2418', cabeloTipo: 'longo', roupa: '#3f8f4f', calca: '#5a4630', roupaTipo: 'manto', chapeuTipo: 'faixa', chapeu: '#7ee08a', laco: '#2a5a34' },
    antes: ['Pise leve. Esta árvore é mais velha do que a cidade, e ela escuta tudo.', 'Quem aprende a esperar a semente aprende a cuidar da luz. Vamos ver se você aprendeu.'],
    depois: 'A Fagulha Verdante escolheu você. O teto das suas criaturas agora é o nível 22.',
    time: [['lhumbe', 12, 1], ['yulmi', 13, 1], ['dhoskel', 13, 1], ['trundi', 14, 1]], revanche: [['glyvu', 19, 1], ['ulvane', 20, 1], ['dhoskel', 20, 1], ['bhorum', 21, 1]],
    premio: { caixotas: 300, itens: { caixa_arcana: 3, fragmento: 5, reanimador: 1 } } },
  { id: 'caetano', nome: 'Caetano Maré', el: 'anil', tipos: ['anil'], rotulo: 'Luz Anil', nivel: 20, x: 208.5, y: 227.6, fagulha: 'anil', libera: [], ia: 2, reforco: { vida: 1.18, forca: 1.12 }, entrada: 'A maré sobe para todo mundo.',
    visual: { pele: '#d79a6c', cabelo: '#2f3f5a', cabeloTipo: 'curto', barba: true, roupa: '#3a6be0', calca: '#26365c', corpo: 'largo', roupaTipo: 'manto', chapeuTipo: 'nenhum', laco: '#9cc4ff' },
    antes: ['Eu nado neste lago desde menino, e ele ainda me surpreende.', 'Água não briga com pedra: dá a volta. Mostre que você sabe dar a volta.'],
    depois: 'Leve a Fagulha Anil. O teto agora é o nível 28. O Vulcão, a oeste, é outra conversa: vá com calma.',
    time: [['xufi', 18, 1], ['gludo', 19, 1], ['barug', 19, 1], ['ghunko', 20, 1]], revanche: [['lhozi', 26, 2], ['barug', 26, 2], ['gludo', 27, 2], ['ghunko', 27, 2]],
    premio: { caixotas: 500, itens: { caixa_arcana: 4, fragmento: 7, elixir: 1 } } },
  { id: 'zuleica', nome: 'Zuleica Brasa', el: 'rubra', tipos: ['rubra'], rotulo: 'Luz Rubra', nivel: 26, x: 48.5, y: 173.6, fagulha: 'rubra', libera: [], ia: 2, reforco: { vida: 1.25, forca: 1.2 }, entrada: 'Chegou até aqui sem se queimar?',
    visual: { pele: '#7a4a30', cabelo: '#d8362a', cabeloTipo: 'longo', roupa: '#4a2f2a', calca: '#2a2230', roupaTipo: 'manto', chapeuTipo: 'nenhum', laco: '#ff8a3d' },
    antes: ['Esta forja já ardia antes da primeira casa da ilha. Aqui ninguém finge.', 'Quer a minha Fagulha? Então venha buscar no meio do fogo.'],
    depois: 'Você não piscou. A Fagulha Rubra é sua. Procure o Heitor, na praça do farol: ele esperava por alguém assim.',
    time: [['ozen', 24, 1], ['druvo', 25, 1], ['gombu', 25, 1], ['kezun', 26, 2]], revanche: [['suvra', 29, 2], ['druvo', 29, 2], ['kezun', 30, 2], ['obrox', 30, 2]],
    premio: { caixotas: 800, itens: { caixa_soberana: 1, fragmento: 9, elixir: 1 } } },
  { id: 'heitor', so: ['guilherme', 'yara', 'caetano', 'zuleica'], nome: 'Heitor Vigia', el: 'dourada', tipos: ['dourada', 'verdante', 'anil', 'rubra'], rotulo: 'Guardião do Farol', nivel: 30, x: 160.5, y: 157.6, fagulha: 'farol', libera: [], ia: 2, entrada: 'O farol nunca apagou no meu turno.',
    visual: { pele: '#e9b48a', cabelo: '#f0f0f4', roupa: '#22305c', calca: '#1b2140', corpo: 'largo', barba: true, roupaTipo: 'manto', chapeuTipo: 'bone', chapeu: '#22305c', laco: '#e8c36a' },
    antes: ['Quatro Fagulhas. Faz muito tempo que ninguém chega à praça com quatro.', 'Eu guardo esta luz há trinta anos. Prove que ela pode ficar nas suas mãos.'],
    depois: 'O farol tem um novo guardião. O seu teto agora é o nível 40. Do outro lado do mar há outra ilha, e ela está escurecendo.',
    time: [['auken', 28, 2], ['bhorum', 28, 2], ['ghunko', 29, 2], ['kezun', 29, 2], ['obrox', 30, 2]], revanche: [['auken', 38, 2], ['bhorum', 38, 2], ['barug', 39, 2], ['suvra', 39, 2], ['obrox', 40, 2]],
    premio: { caixotas: 1500, itens: { caixa_soberana: 3, fragmento: 15, elixir: 2 } } },
];
// Ilha do Vitral. Aqui nenhuma região é trancada: o que segura é o nível. A Selene, Guardiã, só aparece para quem venceu os três.
const M2 = d => DESAFIADORES.push({ mapa: 'ilha2', libera: [], ia: 2, ...d });
M2({ id: 'damiao', nome: 'Damião Terracota', el: 'ambar', tipos: ['ambar'], rotulo: 'Luz Âmbar', nivel: 38, x: 34.5, y: 109.6, fagulha: 'ambar', entrada: 'Pedra não tem pressa.',
  visual: { pele: '#a8683f', cabelo: '#8a7a6a', roupa: '#b5703a', calca: '#6a4a30', corpo: 'largo', barba: true, roupaTipo: 'manto', chapeuTipo: 'palha', chapeu: '#a8743a', laco: '#ffc46b' },
  antes: ['Você subiu. Bom.', 'O barro ensina: aperte demais, quebra. Vamos ver a sua mão.'],
  depois: 'Mão firme. Leve a Fagulha Âmbar.',
  time: [['duxi', 36, 2], ['tobrun', 36, 2], ['hargo', 37, 2], ['pazelo', 37, 2], ['ubrak', 38, 2]], revanche: [['tobrun', 46, 2], ['ivivi', 46, 2], ['uzhelo', 47, 2], ['hargo', 47, 2], ['ubrak', 48, 2]],
  premio: { caixotas: 2500, itens: { caixa_soberana: 3, fragmento: 16, elixir: 2, selo: 1 } } });
M2({ id: 'neusa', nome: 'Neusa Granizo', el: 'boreal', tipos: ['boreal'], rotulo: 'Luz Boreal', nivel: 46, x: 162.5, y: 61.6, fagulha: 'boreal', entrada: 'Feche a porta, está entrando frio.',
  visual: { pele: '#f0c8a8', cabelo: '#e8ecf6', cabeloTipo: 'franja', cachecol: true, roupa: '#f4f8fc', calca: '#5a86b8', roupaTipo: 'manto', detalhe: '#4f8fd0', chapeuTipo: 'nenhum', laco: '#4f8fd0' },
  antes: ['Pouca gente chega ao Pico com os dedos inteiros.', 'O gelo guarda tudo, até erro. Lute limpo.'],
  depois: 'Limpo e bonito. A Fagulha Boreal é sua.',
  time: [['nipro', 44, 2], ['pufru', 44, 2], ['zuivo', 45, 2], ['eilhume', 45, 2], ['gromval', 46, 2]], revanche: [['umolo', 54, 2], ['zuivo', 54, 2], ['zondru', 55, 2], ['eilhume', 55, 2], ['gromval', 56, 2]],
  premio: { caixotas: 3500, itens: { caixa_soberana: 4, fragmento: 20, elixir: 3, selo: 1 } } });
M2({ id: 'icaro', nome: 'Ícaro Véu', el: 'violeta', tipos: ['violeta'], rotulo: 'Luz Violeta', nivel: 54, x: 274.5, y: 113.6, fagulha: 'violeta', entrada: 'Eu já vi esta luta. Só não vi o final.',
  visual: { pele: '#c98a5e', cabelo: '#2a1c3f', cabeloTipo: 'curto', roupa: '#7a4fb8', calca: '#3a2660', corpo: 'fino', roupaTipo: 'manto', chapeuTipo: 'faixa', chapeu: '#c9a0f0', olho: '#4fd0b8', laco: '#dcb8ff' },
  antes: ['Um dos meus olhos vê você. O outro vê o que você teme.', 'Não se preocupe. Os dois gostaram do que viram.'],
  depois: 'Esse final eu não esperava. A Fagulha Violeta é sua, e a Selene já sabe do seu nome.',
  time: [['razhi', 52, 2], ['unkelo', 52, 2], ['trive', 53, 2], ['zhuma', 53, 2], ['zeptu', 54, 2]], revanche: [['okhu', 58, 2], ['trive', 58, 2], ['loyru', 59, 2], ['zhuma', 59, 2], ['zeptu', 60, 2]],
  premio: { caixotas: 4500, itens: { caixa_soberana: 5, fragmento: 24, elixir: 3, selo: 2 } } });
M2({ id: 'selene', so: ['damiao', 'neusa', 'icaro'], nome: 'Selene Prisma', el: 'violeta', tipos: ['ambar', 'boreal', 'violeta'], rotulo: 'Guardiã do Vitral', nivel: 60, x: 114.6, y: 206.6, fagulha: null, entrada: 'Toda luz quebrada ainda é luz.',
  visual: { pele: '#e9b48a', cabelo: '#2a1c33', cabeloTipo: 'longo', roupa: '#4fb8d8', calca: '#7a4fb8', roupaTipo: 'manto', detalhe: '#ff9ad8', chapeuTipo: 'coroa', chapeu: '#dcb8ff', laco: '#ffd24a' },
  antes: ['Eu juntei esta cidade caco por caco. Cada vidro lembra de alguém.', 'Se você vai guardar a luz daqui, mostre que ela não apaga com você.'],
  depois: 'Vitral está em boas mãos. Entre no Cristal quando quiser: agora ele responde a você.',
  time: [['ubrak', 58, 2], ['gromval', 58, 2], ['zeptu', 59, 2], ['obrox', 59, 2], ['zhuma', 60, 2], ['eilhume', 60, 2]], revanche: [['ubrak', 60, 2], ['gromval', 60, 2], ['zeptu', 60, 2], ['obrox', 60, 2], ['auken', 60, 2], ['eilhume', 60, 2]],
  premio: { caixotas: 8000, itens: { caixa_soberana: 8, fragmento: 30, elixir: 5, selo: 3 } } });
export const GUARDIOES = ['heitor', 'selene'];   // quem venceu os dois escolhe a Afinidade
export const FAGULHAS = { dourada: 'Fagulha Dourada', verdante: 'Fagulha Verdante', anil: 'Fagulha Anil', rubra: 'Fagulha Rubra', ambar: 'Fagulha Âmbar', boreal: 'Fagulha Boreal', violeta: 'Fagulha Violeta', farol: 'Fagulha do Farol' };
export const estaLa = (d, jog) => [].concat(d.so || []).every(id => !!(jog.vencidos && jog.vencidos[id]));
// 0.10.0: a ilha inteira é aberta. O que segura é o nível das criaturas e os mestres, um por região. 0.24.0: o Altar dos Celestiais também abriu; quem segura é o nível do celestial.
export const TRANCAS = {};
// Regiões que já existem no mapa e abrem nas próximas etapas: os portões delas estão fechados para todos.
export const EM_BREVE = [];
export const regiaoAberta = (jog, regId) => !EM_BREVE.includes(regId) && (!TRANCAS[regId] || !!(jog.vencidos && jog.vencidos[TRANCAS[regId]]));
// 0.10.0: com tudo aberto, prêmio de lugar (baú, achado, ponto de exploração), missão e boss olham o nível do lumeiro. Assim ninguém corre atrás de baú do Vulcão no nível 1.
export const nivelDaRegiao = regId => Math.max(1, ((REGIAO[regId] || {}).niveis || [1])[0] - 2);
export const noNivel = (jog, regId) => regiaoAberta(jog, regId) && ((jog.lumeiro || {}).lv || 1) >= nivelDaRegiao(regId);
