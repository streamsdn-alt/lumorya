// Os celestiais (raridade Astro) e a raid do Altar. O documento só diz a regra (um de cada no servidor, um mês com o dono, sem poder extra);
// os nomes, os golpes e os números daqui são valores de teste.
const g = (nome, slot, energia, tela, efeito, codigo) => ({ nome, slot, energia, nivel: 1, tela, efeito, codigo });
export const ASTROS = [
  { id: 'aurivael', fases: ['Aurivael'], luz: 'dourada', raridade: 'astro', perfil: 'resistente', regiao: 'Altar dos Celestiais', montaria: 'voa', base: [88, 19.6, 18.4, 14.2],
    visual: ['baleia do céu, branca como pérola, com a barriga acesa e uma coroa de raios de sol em volta da cabeça'], jeito: 'Canta baixinho antes do sol nascer. Quem escuta dorme bem.',
    golpes: [g('Manhã Mansa', 'basico', 0, 'Um clarão morno sai da barriga', 'Força 40', 'd40'), g('Primeira Luz', 'marca', 3, 'A coroa de sol acende', 'Força 40, cega', 'd40 c'), g('Maré de Sol', 'segunda_luz', 5, 'Uma onda dourada passa por ele', 'Cura 25%, defesa +1', 'h25 D+1'), g('Nascer do Mundo', 'luz_plena', 8, 'O dia inteiro nasce de uma vez', 'Força 116, nunca erra', 'd116 n')] },
  { id: 'nolumei', fases: ['Nolumei'], luz: 'boreal', raridade: 'astro', perfil: 'mágico', regiao: 'Altar dos Celestiais', montaria: 'voa', base: [84, 20.8, 17.2, 17.6],
    visual: ['cisne de penas prateadas, com a lua crescente atrás da cabeça e a cauda em leque azul-gelo'], jeito: 'Só pousa em água parada, para conferir se a lua está no lugar.',
    golpes: [g('Pena de Prata', 'basico', 0, 'Uma pena brilhante corta o ar', 'Força 41', 'd41'), g('Luar', 'marca', 3, 'A lua ilumina só o rival', 'Força 38, deixa lento', 'd38 l'), g('Lago Calmo', 'segunda_luz', 5, 'O chão vira um espelho', 'Limpa condições, defesa +1, cura 15%', 's D+1 h15'), g('Noite Clara', 'luz_plena', 8, 'A lua desce até o campo', 'Força 104, deixa lento', 'd104 l')] },
  { id: 'vesperuon', fases: ['Vesperuon'], luz: 'violeta', raridade: 'astro', perfil: 'ágil', regiao: 'Altar dos Celestiais', montaria: null, base: [78, 22.4, 15.6, 22.8],
    visual: ['felino alto de pelo azul-noite, com constelações no corpo e uma estrela na ponta da cauda'], jeito: 'Muda uma estrela de lugar quando gosta de alguém.',
    golpes: [g('Risco no Céu', 'basico', 0, 'A cauda risca uma linha de luz', 'Força 42', 'd42'), g('Constelação', 'marca', 3, 'Cinco estrelas caem em sequência', '5 golpes de força 12', 'd12 x5'), g('Passo de Estrela', 'segunda_luz', 5, 'Ele some e aparece em outro ponto', 'Desvia do próximo golpe, velocidade +1', 'z V+1'), g('Céu Aberto', 'luz_plena', 8, 'O céu inteiro cai devagar', 'Força 112, 40% de confundir', 'd112 f40')] },
];
export const IDS_ASTROS = ASTROS.map(a => a.id), ehAstro = sp => IDS_ASTROS.includes(sp);
export const RAID = {
  regiao: 'altar', lugar: [28.5, 266.9],
  horas: [12, 18, 21], fuso: -3, dura: 25,        // abre três vezes por dia (hora de Brasília) e fica 25 minutos: um celestial em cada horário, trocando de lugar a cada dia
  nivel: 60, lumeiroMin: 55,
  vida: 3.4, porPessoa: 2.2, forca: 1.15, ia: 2,  // a vida é uma só para todos e cresce a cada pessoa que entra
  chamada: 60,                                    // segundos para quem ajudou apontar a Lumbra; depois o servidor sorteia um
  diasComDono: 30,
  premio: { caixotas: 600, itens: { fragmento: 6, caixa_soberana: 1 } },   // para cada um que ajudou, uma vez por raid
  espera: 20,                                     // segundos para voltar depois de perder; o time levanta ali mesmo
};
