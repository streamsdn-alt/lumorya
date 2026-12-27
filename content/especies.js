// As criaturas do Lumorya. Tudo sai de content/dados.js (gerado por tools/dados.mjs); aqui ficam só os textos da coleção.
// base = [vida, ataque, defesa, velocidade] na Luz Plena; a fase da forma tira a parte dela (content/regras.js, FASES).
import { CRIATURAS as DO_DOCUMENTO } from './dados.js';
import { ASTROS } from './astros.js';
import { INICIAIS } from './regras.js';
import { REGIOES } from './regioes.js';
import { GUARDIAO, GOLPES_DO_GUARDIAO } from './galeria.js';
import { EM_BREVE } from './desafios.js';
const CRIATURAS = [...DO_DOCUMENTO, ...ASTROS];
const ABERTAS = [...REGIOES.filter(r => !EM_BREVE.includes(r.id)).map(r => r.nome), 'Ruínas Violeta'];   // as Ruínas têm duas partes: Altas e Fundas
export const RARIDADE = { centelha: 'comum', lampejo: 'incomum', brilho: 'raro', fulgor: 'epico', esplendor: 'lendario', astro: 'celestial' };   // o nome antigo da raridade é a chave interna
const JEITO = {
  quibo: 'Teimoso; quando se anima, a rachadura do peito acende.', mulbi: 'Calmo e grudento: não larga de quem gosta.', lelumo: 'Dorminhoco. Boceja luz e acorda de repente.', nubru: 'Fofo e paciente; o musgo cresce onde ele senta.', fliku: 'Vaidoso; gira para mostrar os flocos.', plibo: 'Brincalhão; bebe qualquer poça que encontra.', ezuvi: 'Tímido; esconde o rosto no capuz e observa.',
  zefiko: 'Corre em linha reta e só depois pensa.', mofru: 'Come, cresce e rola. Nessa ordem.', trizo: 'As escamas tilintam quando ele está contente.', ogalu: 'Canta para o sol nascer e enche o papo de luz.', vizu: 'Curioso; copia a cor de quem chega perto.', orek: 'Anda de peito estufado, como se fosse dono do campo.', hesvi: 'Só aparece ao meio-dia, junto com a própria sombra.', dalquo: 'Sobe até sumir e desce como um raio.', auken: 'Pesado e sério; guarda um sol na garganta.', sorvhael: 'Dizem que o primeiro amanhecer saiu das asas dele.',
  lhumbe: 'Abraça tudo o que cabe nos braços, e quase tudo cabe.', glyvu: 'Quando fica parado, some no meio das folhas.', yulmi: 'Gentil; a flor da testa abre quando ela confia em alguém.', dhoskel: 'Anda devagar para não derrubar nenhuma flor.', trundi: 'Se enrola em árvore velha e escuta a seiva correr.', ulvane: 'Voa sem barulho e pousa sempre no galho mais alto.', bhorum: 'Onde ele dorme, no outro dia nasce mato.', ioruamel: 'A floresta inteira respira no mesmo ritmo do coração dele.',
  karkub: 'Tão quieto que os pássaros fazem ninho nele.', fopi: 'Se esconde atrás das próprias orelhas e espia por uma fresta.',
  gludo: 'As três cabeças discutem o dia todo e dormem abraçadas.', xufi: 'Ri de tudo, até de tropeço.', lhozi: 'Boia de costas para o céu se ver no espelho.', barug: 'Guarda no papo a água dos lugares de que gostou.', ghunko: 'Bravo por fora; por dentro, só quer sossego no fundo.',
  bipru: 'Pisca a antena para dizer bom dia.', uivro: 'Só para de correr quando a onda para.', caziro: 'Onde ele pousa, chove um pouquinho.', vorgu: 'Olha fixo por horas. Ninguém sabe o que ele vê.', naluve: 'Quando ele sobe, a lua desce até a água.',
  fizco: 'Não sabe ficar parado: treme até dormindo.', yurzo: 'Desconfiado; acende a crista antes de qualquer conversa.', vimbo: 'Desenha no ar com a cauda e fica bravo se ninguém olha.', ozen: 'Voa baixo na fumaça e adora assustar os distraídos.', druvo: 'Leva o dia inteiro para atravessar um campo, e chega.', gombu: 'Ronca luz. A barriga acende a cada respirada.', kezun: 'Orgulhoso; conta as pedras da juba toda manhã.', suvra: 'Plana sobre a lava como quem passeia num lago.', obrox: 'O coração dele se ouve antes dos passos.', varkhendu: 'O vulcão só dorme quando ele dorme.',
  duxi: 'Deita na areia e some; quem pisa leva um susto.', tobrun: 'Fica tão parado que nasce cacto em volta.', nhoko: 'Conta os próprios dedos e sempre erra.', hargo: 'Cumprimenta com a testa. Dói um pouco.', ivivi: 'Um lado quer brincar, o outro quer brigar. Costumam empatar.', pazelo: 'Abre o leque de escamas conforme o humor.', uzhelo: 'Mergulha na areia e deixa só o casco de fora, como uma montanha.', wezi: 'Só para no ar para olhar você.', ubrak: 'Guarda dentro da carapaça a luz de um verão inteiro.', othumare: 'O tempo anda mais devagar perto dele. Ele nunca teve pressa.', nipro: 'Afia o chifre nas pedras de gelo toda manhã.', qizu: 'Tilinta de frio, e gosta.', huomi: 'Aparece na névoa e pergunta tudo com os olhos.', pufru: 'Enche a barriga de vento e esquece de soltar.', umolo: 'Se balança para ver a neve girar lá dentro.', zuivo: 'Desce a montanha deslizando e sobe só para descer de novo.', eilhume: 'Dança sozinho quando acha que ninguém está olhando.', zondru: 'Toca a mesma música desde o primeiro inverno.', gromval: 'Lento e bondoso; carrega os menores nas costas.', yelune: 'Quando ela canta, o céu do Pico responde em cores.', razhi: 'Escreve na própria pele o que não quer esquecer.', pimfu: 'Ri baixinho e se espalha quando pega vento.', dobrak: 'Vigia uma porta que já não existe.', unkelo: 'Experimenta o seu rosto antes de dizer oi.', okhu: 'Dorme de dia para não gastar as estrelas.', trive: 'As três caudas discordam sobre o caminho.', zhuma: 'Pousa na sombra dos outros e pega carona.', loyru: 'Escuta o que você ainda não disse.', zeptu: 'Às vezes perde um pedaço e volta para buscar.', kuzael: 'Viu a cidade antiga acender e apagar. Lembra das duas noites.',
};
const frase = t => t[0].toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.');
export const ESPECIES = Object.fromEntries(CRIATURAS.map(c => [c.id, {
  el: c.luz, esp: c.perfil[0].toUpperCase() + c.perfil.slice(1), raridade: RARIDADE[c.raridade], montaria: c.montaria, personalidade: JEITO[c.id] || c.jeito,
  habitat: !ABERTAS.includes(c.regiao) ? `${c.regiao}, em breve` : c.raridade === 'astro' ? `${c.regiao}, em raid` : c.raridade === 'esplendor' ? `${c.regiao}, poucos minutos por dia` : c.regiao,
  ...(INICIAIS.ilha1.includes(c.id) ? { inicial: true } : null), ...(c.raridade !== 'centelha' ? { semMercado: true } : null),
  formas: c.fases.map((nome, i) => ({ nome, base: c.base, fase: c.fases.length === 1 ? 2 : i, aprende: c.fases.length === 1 ? [0, 1, 2, 3].map(k => `${c.id}_${k}`) : [[0, 1], [2], [3]][i].map(k => `${c.id}_${k}`), desc: frase(c.visual[i] || c.visual[0]) })),
  golpes: c.golpes.map((g, k) => [`${c.id}_${k}`, g.nivel]),
}]));
// 0.9.0: o Guardião do Farol luta, mas não é criatura da Coleção: fica fora de toda lista (não se captura, não se vende, não conta para nada)
Object.defineProperty(ESPECIES, GUARDIAO, { enumerable: false, value: { el: 'dourada', esp: 'Tanque', raridade: 'lendario', foraDaColecao: true, personalidade: '', habitat: 'Galerias do Farol', golpes: [],
  formas: ['acesa', 'apagada', 'furia'].map(() => ({ nome: 'Guardião', base: [90, 21, 17, 15], fase: 2, aprende: GOLPES_DO_GUARDIAO.slice(0, 3).map(g => g[0]), desc: 'Pedra antiga com uma lanterna no peito.' })) } });
export const tiposDe = sp => ESPECIES[sp] ? [ESPECIES[sp].el] : [];
export const ilhaDe = sp => (ESPECIES[sp] && ESPECIES[sp].ilha) || 1;
export const ehLendario = sp => !!ESPECIES[sp] && ESPECIES[sp].raridade === 'lendario';
export const especiesDaIlha = n => Object.keys(ESPECIES).filter(sp => ilhaDe(sp) === n && !ehLendario(sp) && !ehCelestial(sp));
export const ehCelestial = sp => !!ESPECIES[sp] && ESPECIES[sp].raridade === 'celestial';
export const LENDARIOS = Object.keys(ESPECIES).filter(ehLendario);
export const nomeDoRegistro = x => !x ? '' : x.sp && ESPECIES[x.sp] && ESPECIES[x.sp].formas[x.est] ? ESPECIES[x.sp].formas[x.est].nome : x.nome;
