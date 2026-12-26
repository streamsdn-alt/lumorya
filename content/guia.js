// Guia do lumeiro (1.12): as mesmas instruções do tutorial, para consultar depois em Menu > Diário > Guia.
// O tutorial (client/tutorial.js) usa estes textos; quem pula o tutorial não perde nada do que está aqui.
import { ELEMENTOS, EVOLUCAO } from './regras.js';
export const GUIA = [
  { id: 'comeco', titulo: 'Por onde começar', linhas: [
    'A Cidade do Farol é zona segura: aqui ninguém ataca, e a Celina, na Enfermaria, cura o time de graça.',
    'A Anselma, no Laboratório, entrega a sua primeira criatura e sempre tem uma dica.',
    'As criaturas selvagens vivem fora da Cidade. Os Campos Dourados, ao sul, são o lugar dos iniciantes.'] },
  { id: 'tela', titulo: 'A tela do mapa', linhas: [
    'No canto esquerdo fica o seu time. Toque numa criatura para ela virar a líder, que entra primeiro na batalha.',
    'O relógio mostra a hora do jogo. Toque nele para ver quem aparece agora na região.',
    'O botão Missões lista os pedidos aceitos e avisa quando um está pronto.'] },
  { id: 'unico', titulo: 'Cada um é único', linhas: [
    'Duas criaturas da mesma espécie nunca são iguais: mudam os atributos, o tom, o tamanho e, raramente, uma marca.',
    'Na ficha, ▲ é um ponto forte daquela criatura e ▼ um ponto fraco.',
    'A estrela marca os favoritos. Favorito não pode ser vendido nem trocado.'] },
  { id: 'batalha', titulo: 'Ataques e energia', linhas: [
    'Cada criatura leva até 4 golpes. O primeiro não gasta energia e está sempre disponível.',
    'Os outros gastam energia, os quadradinhos azuis. Você ganha 2 de energia por turno, até 10.',
    'Golpes mais fortes custam mais: às vezes vale usar o básico por um turno para juntar energia.',
    'Quem é mais veloz ataca primeiro. Trocar de criatura, usar item ou acender a Lumbra gasta a sua vez.'] },
  { id: 'elementos', titulo: 'Tipos: quem vence quem', linhas: [
    'São dez tipos. Cada um vence dois e perde para dois.',
    ...Object.values(ELEMENTOS).map(e => `${e.nome} vence ${e.vence.map(v => ELEMENTOS[v].nome).join(' e ')}.`),
    'Golpe com vantagem causa 50% a mais de dano; em desvantagem, 25% a menos.',
    'O botão de cada golpe mostra uma seta para cima quando ele tem vantagem contra o rival em campo.',
    'Tenha no time criaturas de tipos diferentes: assim sempre há uma boa troca.',
    'Prismas de evolução e cadernos valem por família: Fogo, Água, Terra e Ar.', 'Fogo: Fogo. Água: Água e Gelo. Terra: Planta, Pedra, Metal e Luta. Ar: Vento, Raio e Sombra.'] },
  { id: 'captura', titulo: 'Captura', linhas: [
    'Só selvagens podem ser capturados durante a luta. Criatura de lumeiro, não.',
    'Boss: quem ajuda a vencer ganha três tentativas de captura depois da luta.',
    'Enxame: três seguidos na mesma luta, e dá para capturar todos.',
    'Quanto menos vida o selvagem tiver, mais fácil a Lumbra captura. O botão Pilha mostra a chance.',
    'Sono, gelo e atordoamento ajudam bastante; queimadura e veneno ajudam um pouco.',
    'Espécie rara e selvagem de nível alto são mais difíceis. Pilhas de Prata e de Ouro funcionam melhor.'] },
  { id: 'cura', titulo: 'Cura', linhas: [
    'A Celina, na Enfermaria, cura o time inteiro de graça.',
    'Fora da Cidade, use Poções pela Mochila. A fogueira das regiões avançadas devolve metade da vida, de 10 em 10 minutos.',
    'Se todos desmaiarem, você volta para a Enfermaria com o time recuperado e não perde nada.'] },
  { id: 'evolucao', titulo: 'Evolução', linhas: [
    'Cada criatura evolui no nível de sorte dela. Você só descobre quando acontece.',
    'A primeira evolução vem entre o nível 13 e o 24. A segunda, entre o 25 e o 30.',
    'No fim de cada faixa a evolução é garantida. Vale igual nas duas ilhas.',
    'A Pedra da família dele evolui na hora, a partir do nível 12 e do nível 24.',
    'No mato: até o nível 11 anda a primeira forma, do 12 ao 23 a segunda, do 24 em diante a terceira.',
    'Pedras são raras: saem de bosses, de poucos baús e do mercador viajante.',
    'A forma nova aprende um golpe e fica com atributos maiores. O luminário registra na hora.',
    'Com vínculo de Parceiro, a evolução vem um nível antes.',
    'Cada ilha tem o time, as moedas e a mochila dela. No Vitral você recomeça.',
    'Quem vence o último desafio do Vitral junta tudo nas duas ilhas.'] },
  { id: 'companheiro', titulo: 'Companheiro e vínculo', linhas: [
    'Toque no cartão do líder, no alto da tela, para acariciar, alimentar, brincar ou conversar.',
    'O vínculo sobe com batalhas, descobertas, baús, missões e carinho. Ele nunca diminui, nem se você ficar dias sem jogar.',
    'Cada tipo de interação rende vínculo 3 vezes por dia. Petiscos se compram na loja e se acham pelo mapa.',
    'Vínculo alto dá um pouco mais de experiência e um fôlego de vida depois de vencer. Não muda a força dos golpes.',
    'Cada criatura tem uma personalidade: ela muda o jeito e as reações, nunca os atributos.',
    'Na ficha (Menu > Time) ficam o apelido, a origem, as evoluções e as batalhas de cada uma.'] },
  { id: 'exploracao', titulo: 'Habilidades no mapa', linhas: [
    'Fogo acende tochas e queima espinheiros. Água gira rodas, rega brotos e atravessa margens calmas.',
    'Terra cava terra fofa e quebra pedras rachadas. Ar gira cata-ventos e leva você a pedras altas.',
    'Máquinas antigas pedem a Faísca: uma criatura de Ar que saiba um golpe de raio.',
    'Basta ter a criatura certa acordada no time. Cada ponto guarda um prêmio pequeno, uma vez só.',
    'Um brilho de vez em quando marca um ponto que você ainda não usou. Todos são opcionais.'] },
  { id: 'rua', titulo: 'Rua das Casas', linhas: [
    'O portal azul, a noroeste da praça, leva à rua. Sua casa é a primeira; as dos amigos vêm em seguida.',
    'Enfeitar muda as cores, o jardim e quem fica no cercado.',
    'Na casa de um amigo, bata na porta. Você só entra se ele estiver em casa e abrir.',
    'No correio de cada casa dá para deixar recado e um presente grátis por dia.',
    'Na barraca, até três criaturas do armazém saem em expedição e voltam com moedas e itens.'] },
  { id: 'controles', titulo: 'Controles', linhas: [
    'Toque: arraste o dedo no lado esquerdo para andar; toque num morador, numa porta ou num baú para ir até lá.',
    'Teclado: setas ou WASD para andar, Espaço ou Enter para agir, Esc ou M para o menu, + e - para o zoom.',
    'Na batalha: teclas 1 a 4 para os golpes, C para a pilha, I para item, T para trocar e F para fugir.',
    'Em Config dá para mudar o tamanho, o lado e a transparência do controle, e esconder partes da tela.'] },
];
// As falas da Anselma no tutorial (curtas: o tutorial não pode cansar)
export const TUTORIAL = {
  oferta: ['Bem-vindo à Cidade do Farol!', 'Quer que a Anselma mostre o básico? São uns três minutos: uma batalha de treino, uma captura e onde curar o time.'],
  jean: 'Encontre a Anselma no Laboratório (a casa com a marca, ao sul da praça)',
  treino: ['Agora o treino! Vou soltar uma criatura minha, mansa, só para você aprender.', 'Use o golpe de cima: ele é grátis. Os outros gastam energia, os quadradinhos azuis.'],
  aposTreino: ['Muito bem! Reparou na seta no botão do golpe? Ela aparece quando o tipo do golpe leva vantagem.', 'São dez tipos, e cada um vence dois. A lista completa fica em Menu > Diário > Guia.'],
  captura: ['Agora uma captura. Este selvagem já está cansado: é a hora certa de acender a Lumbra.', 'Toque em Pilha. Quanto menos vida o selvagem tem, mais fácil capturar.'],
  aposCaptura: ['Pronto: ele agora é do seu time! Duas criaturas de tipos diferentes se ajudam.', 'Batalha cansa. A Celina, na Enfermaria, cura o time de graça.', `Entre o nível ${EVOLUCAO.faixas[0][0]} e o ${EVOLUCAO.faixas[0][1]}, toda criatura evolui. Agora vá à Enfermaria curar o time.`],
  cura: 'Cure o time com a Celina, na Enfermaria (a casa da cruz)',
  fim: ['É isso! A ilha é toda sua.', 'As instruções ficam guardadas em Menu > Diário > Guia, se quiser rever.'],
  // dicas mostradas durante as batalhas do tutorial
  dicaTreino: ['O primeiro golpe não gasta energia. Toque nele para atacar.', 'Os quadradinhos azuis são a energia: sobem 2 por turno. Com 3, dá para usar o segundo golpe.', 'A seta para cima no botão quer dizer vantagem de tipo: o golpe causa 50% a mais.'],
  dicaCaptura: ['O selvagem está cansado. Toque em Pilha: a chance aparece no botão.', 'Se ele escapar, jogue outra. Menos vida, mais chance.'],
};
// O adversário de treino e o selvagem da captura dependem do tipo do primeiro do time: o treino é contra um tipo que ele vence (ou, se não houver por perto, um neutro),
// e a captura entrega alguém que não leva vantagem sobre ele. Os três iniciais são de Fogo (Quibo), Pedra (Mulbi) e Gelo (Fliku).
export const TUTORIAL_BICHOS = {
  fogo: { treino: 'brotto', captura: 'plumin' }, pedra: { treino: 'plumin', captura: 'brotto' }, gelo: { treino: 'plumin', captura: 'gotal' }, agua: { treino: 'brasquito', captura: 'brotto' }, planta: { treino: 'gotal', captura: 'plumin' },
  raio: { treino: 'gotal', captura: 'plumin' }, vento: { treino: 'brotto', captura: 'gotal' }, sombra: { treino: 'brotto', captura: 'gotal' }, metal: { treino: 'plumin', captura: 'gotal' }, luta: { treino: 'brotto', captura: 'gotal' },
};
