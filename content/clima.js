// Clima por região (fase 8): chuva, neve e névoa. É só visual: as aparições são fixas. Muda a cada janela de tempo; o sorteio depende só da hora, do mundo e da região,
// então amigos no mesmo mundo veem o mesmo céu. 
export const CLIMA = {
  janelaMin: 6,   // meio dia do jogo (o dia inteiro dura 12 minutos)
  // chance de cada clima por janela; o que sobra é céu limpo. Na Arena e dentro das casas não há clima.
  chance: {
    vila: [['chuva', 0.14]], campo: [['chuva', 0.2], ['nevoa', 0.06]], bosque: [['nevoa', 0.24], ['chuva', 0.2]], lago: [['chuva', 0.28], ['nevoa', 0.16]], vulcao: [['nevoa', 0.22]],
    vitral: [['chuva', 0.12]], cais: [['chuva', 0.16], ['nevoa', 0.08]], canion: [['nevoa', 0.08]], pico: [['neve', 0.5], ['nevoa', 0.1]], ruinas: [['nevoa', 0.28], ['chuva', 0.1]], ruinas2: [['nevoa', 0.4]], fenda: [['nevoa', 0.45]], cais_fenda: [['nevoa', 0.45]],
  },
  nome: { limpo: 'Céu limpo', chuva: 'Chuva', neve: 'Neve', nevoa: 'Névoa' },
};
