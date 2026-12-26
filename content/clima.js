// Clima por região (fase 8): chuva, neve e névoa. Muda a cada janela de tempo; o sorteio depende só da hora, do mundo e da região,
// então amigos no mesmo mundo veem o mesmo céu. Quem decide o que o clima muda nos selvagens é a Sessao (engine/sessao.js).
export const CLIMA = {
  janelaMin: 12,   // meio dia do jogo (o dia inteiro dura 24 minutos)
  // chance de cada clima por janela; o que sobra é céu limpo. Na Arena e dentro das casas não há clima.
  chance: {
    vila: [['chuva', 0.14]], campo: [['chuva', 0.24], ['nevoa', 0.08]], bosque: [['nevoa', 0.24], ['chuva', 0.2]], lago: [['chuva', 0.28], ['nevoa', 0.16]],
    pedreira: [['chuva', 0.2], ['nevoa', 0.08]], vulcao: [['nevoa', 0.22]], pico: [['neve', 0.5], ['nevoa', 0.12]], ruinas: [['nevoa', 0.4], ['chuva', 0.1]],
    // 1.16, Ilha do Vitral: chove muito no mangue, quase nunca nas dunas, e a baía dos naufrágios vive na névoa
    porto_arca: [['chuva', 0.16]], praia: [['chuva', 0.22]], mangue: [['chuva', 0.3], ['nevoa', 0.2]], bambuzal: [['nevoa', 0.22], ['chuva', 0.2]],
    dunas: [['nevoa', 0.06]], turbinas: [['chuva', 0.22], ['nevoa', 0.06]], sucata: [['nevoa', 0.2], ['chuva', 0.14]], baia: [['nevoa', 0.4], ['chuva', 0.16]],
  },
  nome: { limpo: 'Céu limpo', chuva: 'Chuva', neve: 'Neve', nevoa: 'Névoa' },
  // quem aparece mais (ou menos) em cada clima: multiplica o peso da tabela de encontros. Muda um pouco, não troca a região.
  peso: {
    chuva: { gotal: 2, borbul: 2, polpim: 2, lumaris: 1.6, cristil: 2, raiuki: 2, brasquito: 0.5, chispim: 0.5, fumix: 0.5, lumis: 0.5, drakim: 0.5,
      foquim: 2, enguim: 2, cavalim: 1.8, manguim: 1.5, pilhim: 1.6, solim: 0.5 },
    neve: { nevim: 1.8, borbul: 1.4, nimbu: 0.6, raiuki: 0.7 },
    nevoa: { umbri: 2.2, lumaris: 2, fumix: 1.8, esporim: 1.6, plumin: 0.6, nimbu: 0.7, velim: 2.2, ancorim: 2, corvim: 2, vagalim: 1.6, pipim: 0.6 },
  },
  dica: { chuva: 'Criaturas de Água aparecem mais', neve: 'Nipro aparece mais', nevoa: 'Os tímidos saem da toca' },
};
