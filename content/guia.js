// Guia do lumeiro: as mesmas instruções do tutorial, para consultar depois em Menu > Diário > Guia.
import { CACADA, VIGILIA, DISPUTA, horasDe } from './grupo.js';
import { ELEMENTOS, EVOLUCAO, INICIANTE } from './regras.js';
const roda = Object.values(ELEMENTOS);
export const GUIA = [
  { id: 'comeco', titulo: 'Por onde começar', linhas: [
    'O farol, no meio da praça, é o seu ponto de volta: a Anselma mora nele e a luz cura o time de graça.',
    'Os Campos Dourados ficam depois do portão leste, o do cristal amarelo.',
    'Perto do portão as criaturas são de nível 1 e 2. Quanto mais longe, mais fortes.'] },
  { id: 'aparicoes', titulo: 'As criaturas do mapa', linhas: [
    'Cada criatura tem um lugar e é a mesma para todo mundo. Sair e voltar não troca nada.',
    'Quando alguém captura ou vence uma, outra nasce ali depois de alguns minutos. As raras demoram mais.',
    'Quem começa a batalha segura a criatura. Se ela escapar, fica livre de novo.'] },
  { id: 'batalha', titulo: 'Golpes e energia', linhas: [
    'A primeira forma tem dois golpes, a segunda três e a última quatro. Um Prisma ensina um golpe de outra luz.',
    'O básico é de graça. Os outros gastam energia: você começa com 4 e ganha 2 por turno, até 10.',
    'Quem é mais veloz ataca primeiro. Trocar, usar item ou apontar a Lumbra gasta a sua vez.'] },
  { id: 'elementos', titulo: 'As sete luzes', linhas: [
    `Cada luz vence a próxima da roda: ${roda.map(e => e.nome).join(', ')} e de volta à ${roda[0].nome}.`,
    'Golpe com vantagem causa 50% a mais de dano; em desvantagem, 25% a menos.',
    'O botão de cada golpe mostra uma seta para cima quando ele leva vantagem.'] },
  { id: 'mistura', titulo: 'Misturas e jogadas', linhas: [
    'Um golpe deixa a cor dele no corpo do rival por alguns turnos. Um golpe de outra luz faz uma mistura: bate mais e traz um efeito.',
    'São 21 misturas. O botão do golpe brilha quando ele mistura, e a lista de troca mostra quem faria qual.',
    'Quem entra por escolha sua chega com 2 de energia a mais.',
    'Os mestres avisam a grande jogada um turno antes. Proteja, troque ou quebre: um golpe muito forte ou uma mistura faz o mestre perder a vez.'] },
  { id: 'captura', titulo: 'Captura', linhas: [
    'Toque em Acender, uma vez por batalha: a criatura cresce e fica mais forte por 3 turnos. A partir do nível 6 é a Brasa; do 18, a Chama; do 36, o Clarão.',
    'Ligue Conter para bater com a força contida: o golpe causa menos dano e nunca derruba a criatura solta.',
    'Toque em Lumbra, escolha a pilha e aponte. A chance aparece antes de você gastar.',
    'Com 20% de vida ou menos a chance é a maior. Com a vida cheia, é um quarto disso.',
    'Com 5% de vida ou menos, a chance ganha mais 25%. Com 1%, ou só 1 ponto de vida, ganha mais 50%.',
    'Criatura queimando, lenta, cega, travada ou confusa: chance 20% maior.',
    'Prata é melhor que Cobre, e Ouro é melhor que Prata. Melhorar a Lumbra ajuda com qualquer pilha.',
    'A Lumbra só segura criatura até 5 níveis acima do seu nível de Lumeiro.'] },
  { id: 'lumbra', titulo: 'A Lumbra e a oficina', linhas: [
    'A Iolanda melhora a Lumbra com ouro e Fragmentos de Luz. Até o +5 sempre dá certo.',
    'Fragmento vem de captura, sempre, e de batalha, às vezes. Espécie nova dá três.',
    'Na refinaria, 3 pilhas de Cobre viram uma de Prata, e 3 de Prata viram uma de Ouro.'] },
  { id: 'vitral', titulo: 'A Ilha do Vitral', linhas: [
    'O Seu Quirino, ao sul da praça do farol, leva você no Vaga-lume e traz de volta: na outra ilha, ele espera no píer.',
    'Lá as criaturas começam no nível 30. O time, a mochila e o armazém vão junto.',
    'Quem cura em Vitral é o Cristal, no meio da praça.',
    'Do +6 em diante a chance aparece antes. Se não der, a Lumbra volta alguns níveis, mas nunca abaixo do +5. O Selo de Proteção segura.',
    'Depois dos dois Guardiões, o Cristal deixa escolher a sua Afinidade: uma luz só, 3% mais forte.',
    'No Mercado, o Lázaro guarda as ofertas de quem está jogando. A taxa é de 5%.'] },
  { id: 'torre', titulo: 'Torre Afundada', linhas: [
    'Fica na Enseada do Cais, na Ilha do Vitral. Toque a água da bacia para subir.',
    'São vinte andares, do nível 30 ao 60. Cada um tem uma regra que muda a luta.',
    'Os rivais de cada andar são sempre os mesmos: monte o time para eles.',
    'Cada andar paga Fragmentos de Luz uma vez. Se o time cair, a água devolve você à sala, com todos recuperados.'] },
  { id: 'grupo', titulo: 'Jogar em grupo', linhas: [
    'Toque em Grupo, embaixo do minimapa, e convide até três pessoas. Elas aparecem em dourado no mapa.',
    `Caçada: quem lidera escolhe a região. Vençam ou capturem ${CACADA.porPessoa} criaturas por pessoa em ${CACADA.dura} minutos. Quem ajudar com ${CACADA.minhas} ganha ${CACADA.premio.fragmento} Fragmentos, uma vez por dia.`,
    `Vigília: às ${horasDe(VIGILIA)}, a sala da chama abre por ${VIGILIA.dura} minutos para todos. São ${VIGILIA.ondas} ondas, e quem vencer ${VIGILIA.minhas} lutas ganha ${VIGILIA.premio.fragmento} Fragmentos, uma vez por dia.`,
    `Disputa do Farol: às ${horasDe(DISPUTA)}, vence o grupo que segurar o Farol por mais tempo. O prêmio é o título Dono do Farol.`] },
  { id: 'altar', titulo: 'O Altar dos Celestiais', linhas: [
    'Às 12h, 18h e 21h um celestial desce no Altar. Ele fica 25 minutos.',
    'Quem leva é o Seu Quirino, de barco. Visitar é livre; enfrentar é para quem tem nível 55 de Lumeiro ou mais.',
    'A vida dele é uma só para todos. Se o seu time cair, ele levanta ali mesmo e você volta em 20 segundos.',
    'Quando ele se acalma, quem ajudou tem um minuto para apontar a Lumbra. Um de vocês é escolhido.',
    'Existe só um de cada no mundo. Ele fica um mês com quem foi escolhido e volta para o céu.'] },
  { id: 'niveis', titulo: 'Níveis e Fagulhas', linhas: [
    'Você também tem nível, o de Lumeiro. Ele cresce em batalha e, mais ainda, em captura.',
    'O teto começa no nível 10. Cada mestre vencido dá uma Fagulha, que abre o próximo teto.',
    `A primeira evolução vem no nível ${EVOLUCAO.niveis[0]} e a segunda no ${EVOLUCAO.niveis[1]}.`,
    'Criatura recebida em troca só obedece até 5 níveis acima do seu.'] },
  { id: 'unico', titulo: 'Cada uma é única', linhas: [
    'Duas criaturas da mesma espécie nunca são iguais: mudam os atributos, o tom, o tamanho e, raramente, uma marca.',
    'Na ficha, ▲ é um ponto forte e ▼ um ponto fraco.',
    'A estrela marca as favoritas. Favorita não pode ser vendida nem trocada.'] },
  { id: 'cura', titulo: 'Cura', linhas: [
    'A luz do farol cura o time inteiro de graça.',
    'Os prismas de energia, dois em cada região, devolvem parte da vida. Quem desmaiou volta com um quarto.',
    'Depois de usado, o prisma descansa alguns minutos.',
    'Se todas desmaiarem, você volta para o farol com o time recuperado e não perde nada.'] },
  { id: 'companheiro', titulo: 'Companheiro e vínculo', linhas: [
    'Toque no cartão do líder, no alto da tela, para acariciar, alimentar, brincar ou conversar.',
    'O vínculo sobe com batalhas, descobertas, baús, missões e carinho. Ele nunca diminui.',
    'De tempos em tempos, um carinho também rende um pouco de experiência.',
    'Vínculo alto dá um pouco mais de experiência e um fôlego de vida depois de vencer.'] },
  { id: 'exploracao', titulo: 'Habilidades no mapa', linhas: [
    'Rubra acende e queima. Anil e Boreal regam. Verdante e Âmbar cavam e quebram. Dourada e Violeta sopram e sobem.',
    'O Vizu e o Trundi evoluídos nadam; o Dalquo e o Ulvane evoluídos voam, com você nas costas. Voar, só sobre região já visitada.',
    'Cada ponto guarda um prêmio pequeno, uma vez só. Todos são opcionais.'] },
  { id: 'rua', titulo: 'Rua das Casas', linhas: [
    'O Bonde de Luz para no alto da cidade e leva à rua. Sua casa é a primeira; as dos amigos vêm em seguida.',
    'Na casa de um amigo, bata na porta. Você só entra se ele estiver em casa e abrir.',
    'Na barraca, até três criaturas do armazém saem em expedição e voltam com ouro e itens.'] },
  { id: 'controles', titulo: 'Controles', linhas: [
    'Toque: arraste o dedo no lado esquerdo para andar; toque num morador, numa porta ou num baú para ir até lá.',
    'Teclado: setas ou WASD para andar, Espaço ou Enter para agir, Esc ou M para o menu, + e - para o zoom.',
    'Na batalha: teclas 1 a 4 para os golpes, C para a Lumbra, G para conter, L para acender, I para item, T para trocar e F para fugir.'] },
];
// As falas da Anselma no tutorial (curtas: o tutorial não pode cansar)
export const TUTORIAL = {
  presente: ['Aí está você! Sou a Aurélia. Toda noite eu acendo os lampiões desta cidade.', 'Ontem um deles já estava aceso quando cheguei. Tinha uma luz encolhida lá dentro, e um bilhete com o seu nome.', 'Não sei quem deixou. Só sei que ela esperou por você a noite inteira.'],
  lumbra: ['Leve esta lanterna também. Chama-se Lumbra.', 'Toda criatura já foi luz, e algumas se perderam. Você aponta, e a luz chama de volta.', 'Quer que a Anselma ensine o básico, ali no farol? São uns dois minutos.'],
  pulou: 'Então vá! Siga o fio de luz no chão: ele leva aos Campos Dourados, depois do portão leste.',
  treino: ['Agora uma batalha! Vou soltar uma criatura minha, mansa, só para você aprender.', 'Use o golpe de cima: ele é de graça. Os outros gastam energia.'],
  aposTreino: ['Muito bem! Reparou na seta no botão do golpe? Ela aparece quando a sua luz leva vantagem.'],
  captura: ['Agora aponte a Lumbra. Esta criatura está por um fio: é quando a chance é maior.', 'Toque em Lumbra e escolha a pilha. A cor da luz muda com ela.'],
  aposCaptura: ['Pronto: ela voltou para a luz e agora anda com você!', 'Batalha cansa. Venha até a luz do farol, aqui ao lado: ela cura de graça.'],
  cura: 'Chegue perto da luz do farol e toque em Descansar',
  fim: ['É isso! Siga o fio de luz no chão: ele leva aos Campos Dourados, depois do portão leste.', 'As instruções ficam em Menu > Diário > Guia, se quiser rever.'],
  dicaTreino: ['O primeiro golpe não gasta energia. Toque nele para atacar.', 'Os quadradinhos são a energia: sobem 2 por turno.', 'A seta para cima no botão quer dizer vantagem: o golpe causa 50% a mais.'],
  dicaCaptura: ['Ela está por um fio. Toque em Lumbra: a chance aparece no botão. Se ela se soltar, tente de novo.'],
};
// Com quem se treina e quem se captura no tutorial. O treino é contra a luz que a sua vence, para a seta aparecer.
const DA_LUZ = { rubra: 'quibo', ambar: 'mulbi', dourada: 'lelumo', verdante: 'nubru', boreal: 'fliku', anil: 'plibo', violeta: 'ezuvi' };
export const TUTORIAL_BICHOS = Object.fromEntries(Object.entries(ELEMENTOS).map(([k, e]) => [k, { treino: DA_LUZ[e.vence[0]], captura: k === 'dourada' ? 'mofru' : 'zefiko' }]));
export const KIT = INICIANTE.kit;
