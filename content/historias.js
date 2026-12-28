// Histórias dos moradores (0.26.0): sete pessoas, uma por luz, três partes cada. Uma parte por dia de verdade e por pessoa; não vence, não dá prêmio e fica guardada no Diário.
// Uma história toca na outra: quem ouve todas entende a noite em que o farol se apagou.
export const HISTORIAS = [
  { de: 'zefa', luz: 'dourada', titulo: 'O pão da noite escura', partes: [
    ['Eu tinha a sua idade quando o farol se apagou. A cidade inteira ficou parada, sem saber para onde ir.', 'Minha mãe não disse nada. Acendeu o forno e começou a fazer pão.', 'O cheiro foi pela rua. E as pessoas vieram atrás dele, uma por uma.'],
    ['Naquela noite todo mundo coube na nossa cozinha. Até um moço do barco, encharcado, que não falava com ninguém.', 'Minha mãe deu a ele o maior pedaço. "Quem perdeu mais, come primeiro", ela disse.', 'Ele guardou um pedacinho no bolso. Nunca contou para quem era.'],
    ['Sabe por que eu ainda faço pão quando escurece? O farol já voltou, eu sei.', 'É que esperança é igual a massa. Se você não mexe nela todo dia, ela não cresce.', 'Leve este cheirinho com você. Ele também mostra o caminho.'],
  ] },
  { de: 'olivia', luz: 'verdante', titulo: 'A flor que não abria', partes: [
    ['Está vendo aquele canteiro perto do portão? Tem uma flor ali que passou quatro anos fechada.', 'Todo mundo dizia para arrancar. Eu regava e pedia desculpa pela demora.'],
    ['Um dia o Téo sentou do lado dela e contou um segredo. Não sei qual. Ele também não me contou.', 'No outro dia, a flor estava um dedo mais alta. Um dedo! Eu medi.'],
    ['Ela abriu numa terça-feira de chuva, sem ninguém olhando. Só eu vi, porque fui regar por engano.', 'Aprendi que cuidar é isso: ir mesmo no dia em que não precisava.', 'Agora eu rego todas na chuva. Só para o caso de alguma querer companhia.'],
  ] },
  { de: 'otavio', luz: 'anil', titulo: 'O caderno molhado', partes: [
    ['Eu escrevia a história desta ilha num caderno azul. Cada nome, cada barco, cada festa.', 'Na noite em que o farol se apagou, corri com ele debaixo do braço. E caí no Lago.'],
    ['Quando abri o caderno, a tinta tinha virado uma nuvem. Trinta anos de letras, todas misturadas.', 'Fiquei muito tempo sem escrever. Eu achava que, sem o caderno, a história tinha acabado.'],
    ['Aí comecei a perguntar. A Alzira lembrava do pão. A Benedita, das sete gemas. O Amaro, de um nome só.', 'Cada um guardava uma página. O caderno estava inteiro, só que espalhado nas pessoas.', 'Hoje escrevi a página de hoje. Você está nela.'],
  ] },
  { de: 'bento', luz: 'rubra', titulo: 'O guarda que tinha medo', partes: [
    ['Vou contar uma coisa, mas não espalhe. Eu tenho medo do escuro. Sempre tive.', 'E me deram justo a ronda da noite. Quase devolvi o boné.'],
    ['Na primeira ronda ouvi um barulho no portão do Vulcão. Minhas pernas queriam correr para casa.', 'Era um filhote perdido, com mais medo do que eu. Ficamos ali, os dois tremendo, até amanhecer.'],
    ['Depois disso entendi. Coragem não é não ter medo. É ter medo e ficar, porque alguém precisa.', 'Ele voltou para o Vulcão, sabe? Às vezes, de madrugada, vejo uma luzinha vermelha lá longe.', 'Eu aceno com a lanterna. Ela pisca de volta.'],
  ] },
  { de: 'celina', luz: 'ambar', titulo: 'Duas metades de vidro', partes: [
    ['Eu e a minha irmã fazíamos vitrais juntas. Ela cortava, eu colava. Ninguém sabia onde uma terminava.', 'Um dia brigamos por causa de uma cor. Uma cor! Ela foi embora com metade do vidro.'],
    ['Passei anos tentando terminar aquela janela sozinha. Ficava bonita, mas a luz passava torta.', 'Então mandei uma carta. Só dizia: "Você estava certa sobre o laranja".'],
    ['Ela respondeu com uma caixa. Dentro, a metade dela e um bilhete: "Eu ia dizer o mesmo sobre o azul".', 'A janela está montada na casa dela. No fim da tarde, a luz atravessa e chega até aqui.', 'Se você tem alguém para quem escrever, escreva hoje.'],
  ] },
  { de: 'benedita', luz: 'boreal', titulo: 'A moça e as sete gemas', partes: [
    ['Eu subi este altar por teimosia. Disseram que gema não conversa. Eu queria conferir.', 'Fiquei três noites perguntando coisas para elas. Na quarta, a turquesa piscou.'],
    ['Aprendi que cada gema responde de um jeito. A dourada é apressada. A verde só acende se você sentar.', 'A violeta demorou onze anos. Eu contei para ela sobre um amigo que vive lá na Fenda, sozinho.', 'Foi aí que ela acendeu.'],
    ['Me perguntam se é mágica. Eu digo que sim, mas da mais simples: prestar atenção por muito tempo.', 'Toda noite acendo a violeta por último e deixo virada para o mar. Ele sabe que é para ele.', 'Se passar pela Fenda, diga ao Amaro que eu ainda sou teimosa.'],
  ] },
  { de: 'amaro', luz: 'violeta', titulo: 'A lanterna acesa', partes: [
    ['Eu tinha um barco e um companheiro. Um bichinho pequeno, roxo, que dormia no meu chapéu.', 'Na noite em que o farol se apagou, o mar nos jogou aqui. Eu cheguei na praia. Ele, não sei.'],
    ['Procurei a noite toda. Uma senhora na cidade me deu pão, e guardei um pedaço para ele.', 'Voltei para a Fenda no outro dia, com uma lanterna. E no outro. E no outro.'],
    ['Faz muitos anos. Já não procuro com tristeza. A saudade ficou mansa, e virou companhia.', 'Quem se perde aqui vê a minha luz e acha o porto. Então ele salvou muita gente, sem saber.', 'Lá longe tem uma luz violeta que acende tarde. A Benedita acha que eu não percebo.'],
  ] },
];
export const HISTORIA = Object.fromEntries(HISTORIAS.map(h => [h.de, h]));
export const PARTES = HISTORIAS.reduce((n, h) => n + h.partes.length, 0);
// a próxima parte que esta pessoa tem para contar hoje (0, 1, 2) ou null
export function parteDeHoje(j, de, dia) { const H = HISTORIA[de], h = (j.historias || {})[de] || { n: 0, dia: -1 }; return H && h.n < H.partes.length && h.dia !== dia ? h.n : null; }
export const partesOuvidas = j => HISTORIAS.reduce((n, h) => n + (((j.historias || {})[h.de] || {}).n || 0), 0);
