// Identidade das criaturas (1.13): personalidades, vínculo e interações com o companheiro. Só dados.
// Quem decide é engine/vinculo.js e a Sessao; a tela só mostra. Nenhuma personalidade mexe em atributo ou em dano:
// elas mudam o jeito de seguir o lumeiro, as reações e qual atividade a criatura mais gosta (um pouco mais de vínculo, com teto por dia).
export const PERSONALIDADES = {
  corajoso: { nome: 'Corajoso', gosta: 'batalha', desc: 'Vai na frente e não recua diante de ninguém.', gesto: 'estufa o peito' },
  curioso: { nome: 'Curioso', gosta: 'explorar', desc: 'Fareja cada canto e para para olhar tudo.', gesto: 'inclina a cabeça, querendo saber mais' },
  calmo: { nome: 'Calmo', gosta: 'carinho', desc: 'Anda sem pressa e quase nada o tira do sério.', gesto: 'fecha os olhos, tranquilo' },
  agitado: { nome: 'Agitado', gosta: 'brincar', desc: 'Não fica parado: corre, pula e volta.', gesto: 'dá pulinhos sem parar' },
  protetor: { nome: 'Protetor', gosta: 'batalha', desc: 'Fica entre o lumeiro e qualquer perigo.', gesto: 'chega mais perto, de olho em volta' },
  teimoso: { nome: 'Teimoso', gosta: 'comida', desc: 'Só faz do jeito dele; um petisco ajuda a convencer.', gesto: 'vira a cara, mas espia de canto' },
  timido: { nome: 'Tímido', gosta: 'carinho', desc: 'Demora a confiar; depois não larga mais.', gesto: 'se encolhe um pouco, sem jeito' },
  brincalhao: { nome: 'Brincalhão', gosta: 'brincar', desc: 'Transforma qualquer coisa em brincadeira.', gesto: 'rola no chão, rindo' },
  leal: { nome: 'Leal', gosta: 'conversa', desc: 'Presta atenção em cada palavra do lumeiro.', gesto: 'olha bem para você, atento' },
  independente: { nome: 'Independente', gosta: 'explorar', desc: 'Gosta de abrir o próprio caminho, mas sempre volta.', gesto: 'dá uma volta sozinho e retorna' },
};
export const LISTA_PERSONALIDADES = Object.keys(PERSONALIDADES);
export const GOSTOS = { batalha: 'Batalhar', explorar: 'Explorar', carinho: 'Carinho', brincar: 'Brincar', comida: 'Petiscos', conversa: 'Conversar' };

// Vínculo: só sobe. Não cai com o tempo, com derrota nem com dias sem jogar.
export const VINCULO = {
  niveis: [
    { nome: 'Recém-chegado', de: 0, ganha: 'Acabou de chegar. Tudo é novidade.' },
    { nome: 'Conhecido', de: 20, ganha: 'Reconhece você: reage com mais carinho às interações.' },
    { nome: 'Companheiro', de: 60, ganha: 'Aprende mais rápido ao seu lado: 5% a mais de experiência.' },
    { nome: 'Amigo', de: 140, ganha: 'Recupera um pouco de fôlego depois de vencer: 8% da vida.' },
    { nome: 'Parceiro', de: 280, ganha: '10% a mais de experiência e a evolução vem um nível antes.' },
    { nome: 'Inseparável', de: 480, ganha: 'Um coração junto do nome, um brilho ao andar e uma lembrança de presente.' },
  ],
  // pontos por acontecimento
  ganho: { vitoria: 2, lider: 1, captura: 2, subiu: 1, evoluiu: 6, descoberta: 3, bau: 1, habilidade: 3, missao: 2, dia: 2, carinho: 2, brincar: 2, conversa: 1, comida: 4, gosto: 1 },
  // tetos por dia e por criatura: o vínculo vem de conviver, não de repetir a mesma coisa cem vezes
  porDia: { carinho: 3, brincar: 3, conversa: 3, comida: 3, gosto: 5, batalha: 40 },
  xp: [0, 0, 0.05, 0.05, 0.10, 0.10],        // experiência a mais, por nível de vínculo
  folego: [0, 0, 0, 0.08, 0.08, 0.08],       // parte da vida recuperada depois de uma vitória (só quem lutou e ficou de pé)
  treinoAMenos: [0, 0, 0, 0, 1, 1],          // níveis a menos no nível de sorte da evolução (engine/criatura.js, nivelDeEvoluir)
  lembranca: { caixotas: 150 },              // presente único de cada criatura ao chegar a Inseparável
  // criaturas de antes da 1.13: o vínculo começa pelo que a gravação prova (níveis ganhos com o lumeiro), sem passar de Amigo
  antiga: { porNivel: 5, teto: 140 },
  naTroca: 0.5,                              // quem troca de lumeiro guarda metade do vínculo
};
export const APELIDO_MAX = 12;

// ---------- reações às interações ----------
// A frase junta o gesto do elemento (a espécie), a reação da personalidade e o tamanho do vínculo.
export const GESTO_DO_ELEMENTO = {
  fogo: ['solta uma faísca alegre', 'esquenta o ar em volta', 'faz a chama dançar'],
  agua: ['espirra umas gotas', 'faz uma bolha e a estoura', 'balança como onda'],
  planta: ['balança as folhas', 'vira-se para o sol', 'solta um perfume bom'],
  pedra: ['bate o pé no chão', 'sacode a poeira', 'se firma no lugar, contente'],
  gelo: ['solta um floquinho', 'esfria o ar em volta', 'desliza um passinho'],
  raio: ['estala uma faísca', 'fica com o pelo arrepiado', 'pisca como um vaga-lume'],
  vento: ['dá uma voltinha no ar', 'levanta um ventinho', 'flutua um palmo acima do chão'],
  sombra: ['some e reaparece atrás de você', 'estica a própria sombra', 'pisca devagar no escuro'],
  metal: ['tilinta de alegria', 'lustra o próprio corpo', 'bate uma peça na outra'],
  luta: ['dá um soquinho no ar', 'faz pose de campeão', 'se alonga, pronto para outra'],
};
export const REACOES = {
  carinho: {
    corajoso: 'aceita o carinho de queixo erguido', curioso: 'cheira a sua mão antes de deixar', calmo: 'fecha os olhos e quase cochila', agitado: 'não para quieto, mas volta pedindo mais',
    protetor: 'encosta em você e vigia em volta', teimoso: 'finge que não gosta', timido: 'se encolhe, depois chega mais perto', brincalhao: 'tenta morder a sua mão de brincadeira',
    leal: 'encosta a cabeça na sua mão', independente: 'deixa um pouco e depois se afasta, satisfeito',
  },
  brincar: {
    corajoso: 'encara a brincadeira como um desafio', curioso: 'inventa uma regra nova no meio', calmo: 'brinca devagar, do jeito dele', agitado: 'corre em círculos até cansar',
    protetor: 'brinca sem tirar o olho de você', teimoso: 'só brinca se for do jeito dele', timido: 'demora a entrar, mas se solta', brincalhao: 'não quer parar nunca mais',
    leal: 'traz de volta tudo o que você joga', independente: 'some com o brinquedo e volta depois',
  },
  conversa: {
    corajoso: 'responde alto, como quem concorda', curioso: 'vira a cabeça a cada palavra', calmo: 'escuta com paciência', agitado: 'responde antes de você terminar',
    protetor: 'escuta de perto, sério', teimoso: 'bufa, mas ficou ouvindo', timido: 'responde baixinho', brincalhao: 'imita a sua voz',
    leal: 'não perde uma palavra', independente: 'olha para o horizonte, mas ouviu tudo',
  },
  comida: {
    corajoso: 'devora o petisco de uma vez', curioso: 'examina o petisco antes de comer', calmo: 'come devagar, saboreando', agitado: 'come pulando',
    protetor: 'come só depois de ver que você está bem', teimoso: 'enfim faz as pazes com você', timido: 'come escondidinho', brincalhao: 'joga o petisco para cima antes de comer',
    leal: 'espera você dizer que pode', independente: 'leva o petisco para comer num canto',
  },
};
// o que muda com o vínculo: quem acabou de chegar ainda estranha; quem é inseparável não desgruda
export const TOM_DO_VINCULO = ['Ainda meio desconfiado, ', '', '', 'Todo contente, ', 'Sem desgrudar de você, ', 'Com os olhos brilhando, '];
export const INTERACOES = {
  carinho: { nome: 'Acariciar', icone: 'coracao' },
  comida: { nome: 'Alimentar', icone: 'petisco', item: 'petisco' },
  brincar: { nome: 'Brincar', icone: 'bola' },
  conversa: { nome: 'Conversar', icone: 'balao' },
};
