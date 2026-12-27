// A luz do jogo na tela: brilho dos pontos acesos, cor por região e por hora, e os feixes. São só valores de desenho, fáceis de mudar; nada aqui muda regra.

// ---------- 1. brilho (bloom) ----------
// dia e noite: quanto do halo aparece em cada hora. perto e longe: os dois tamanhos do halo, em pixels do mundo.
export const BRILHO = { dia: 0.3, noite: 1, perto: 2, longe: 7, criatura: 0.85, batalha: 0.5 };
// O que é aceso no cenário. parte: quanto do desenho brilha (os pontos mais vivos primeiro) · forca: multiplica o halo · curto: só o halo de sempre (o Vulcão tem muita coisa acesa junta)
export const ACESOS = {
  cogumelo_luz: { parte: 0.3 }, runa_mata: { parte: 0.12 }, cristal_mata: { parte: 0.4 }, cristal_lago: { parte: 0.4 }, cristal_fogo: { parte: 0.4 }, cristal_ouro: { parte: 0.4 }, cristal_ambar: { parte: 0.4 }, cristal_boreal: { parte: 0.4 }, cristal_violeta: { parte: 0.4 },
  cristal_pedestal: { parte: 0.22 }, cristalzinho: { parte: 0.4 }, cristal_gelo: { parte: 0.25 }, cristal_roxo: { parte: 0.35 }, pedra_simbolo: { parte: 0.12 }, cristal_vitral: { parte: 0.25 }, disco_aceso: { parte: 0.2 },
  lirio_azul: { parte: 0.14, forca: 0.8 }, flor_violeta: { parte: 0.22, forca: 0.8 }, flor_neve: { parte: 0.12, forca: 0.4, curto: true }, cacto_flor: { parte: 0.08, forca: 0.7 }, flores_ouro: { parte: 0.2, forca: 0.5 },   // 0.15.0: flores que acendem, uma por região
  flor_brasa: { parte: 0.3 }, capim_brasa: { parte: 0.2, forca: 0.6, curto: true }, monte_brasa: { parte: 0.2, curto: true }, arvore_fogo: { parte: 0.2, forca: 0.6, curto: true }, rocha_lava: { parte: 0.16 }, poca_lava: { parte: 0.45 }, vulcaozinho: { parte: 0.18 }, brasas: { parte: 0.3 }, flor_fogo: { parte: 0.3 },
  ...Object.fromEntries(['norte', 'sul', 'leste', 'oeste'].map(l => ['portao_' + l, { parte: 0.05 }])),
  braseiro: { parte: 0.25 }, fogueira: { parte: 0.4 }, fogueirinha: { parte: 0.4 }, forja: { parte: 0.06 }, poste_lago: { parte: 0.12 }, lanterna_pedra: { parte: 0.12 }, g_vulcao: { parte: 0.12 }, g_lava: { parte: 0.3 },
};
// quanto do corpo de uma criatura brilha: só os pontos mais vivos
export const PARTE_DA_CRIATURA = 0.1;
// 0.12.0: à noite os pontos de luz da criatura continuam na cor cheia, por cima do escuro. pontos: força disso · queda: até onde um ponto ainda conta como luz (1 = só o mais claro do corpo) · cheia: tão claro que sempre conta, mesmo que seja a asa inteira
export const LUZ_VIVA = { pontos: 0.95, queda: 0.74, cheia: 0.93 };

// ---------- 2. cor por hora e por região (color grading) ----------
// Cada linha: [vezes, mais]. A cena é multiplicada por `vezes` (1 = não muda) e depois soma `mais` (0 a 255): um puxa as sombras, o outro as luzes.
// Horas de 0 a 1 (0 = meia-noite, 0,5 = meio-dia). Entre duas linhas a cor passa aos poucos. A noite só escurece até onde ainda dá para jogar bem.
export const COR_DA_HORA = [
  [0.00, [0.69, 0.77, 0.94], [6, 8, 24]],     // 0.13.0: noite clara, um luar azulado perto de 18% mais escuro que o dia
  [0.225, [0.69, 0.77, 0.94], [6, 8, 24]],
  [0.275, [0.96, 0.89, 0.92], [14, 6, 8]],    // primeira luz, rosada
  [0.30, [1.00, 0.93, 0.82], [12, 7, 0]],     // manhã dourada
  [0.345, [1, 1, 0.98], [0, 0, 0]],
  [0.70, [1, 1, 0.98], [0, 0, 0]],
  [0.722, [1.00, 0.89, 0.74], [16, 7, 0]],     // entardecer: só entre 17h e 18h
  [0.74, [0.97, 0.84, 0.84], [14, 6, 10]],    // sol se pondo, sem escurecer
  [0.772, [0.69, 0.77, 0.94], [6, 8, 24]],
  [1.00, [0.69, 0.77, 0.94], [6, 8, 24]],
];
export const COR_DA_REGIAO = {
  vila: [[1, 0.985, 0.95], [4, 2, 0]], campo: [[1, 0.97, 0.86], [8, 5, 0]], bosque: [[0.88, 1, 0.9], [0, 6, 4]], lago: [[0.9, 0.98, 1], [0, 5, 12]], vulcao: [[1, 0.87, 0.83], [14, 3, 0]],
  vitral: [[0.97, 0.94, 1], [5, 2, 10]], canion: [[1, 0.93, 0.82], [10, 5, 0]], pico: [[0.9, 0.96, 1], [2, 6, 12]], ruinas: [[0.93, 0.88, 1], [6, 0, 12]], ruinas2: [[0.85, 0.8, 0.98], [6, 0, 14]],
  cais: [[1, 0.98, 0.94], [4, 3, 2]], altar: [[1, 0.98, 0.96], [6, 5, 8]], fenda: [[0.76, 0.7, 0.88], [8, 0, 16]],
};
export const PASSAGEM = 1.6;   // segundos para a cor de uma região virar a da outra

// ---------- 3. feixes ----------
// volta: segundos para o farol dar uma volta · longe e largo: o tamanho do feixe em pixels do mundo · achata: a volta vista de cima, inclinada
export const FEIXE_DO_FAROL = { volta: 14, longe: 330, largo: 104, achata: 0.55, forca: 0.62, cor: [255, 226, 150] };

// ---------- 4. halo largo e água (0.15.0) ----------
// À noite cada ponto aceso ganha um segundo halo, bem suave e da cor dele, espalhado no chão. raio em pixels do mundo.
export const HALO_LARGO = { cenario: 34, criatura: 24, forca: 0.42, forcaCriatura: 0.26 };
// No cenário também: os pontos acesos voltam à cor cheia depois do tom da noite. 0 a 1.
export const CENARIO_ACESO = 0.95;
// alcance: até quantos tiles da margem uma luz ainda chega à água · comprido: o rastro, em pixels · max: rastros por quadro · quantos: parte dos tiles de água que cintila
export const AGUA = { alcance: 3, comprido: 44, forca: 0.62, max: 24, quantos: 0.3, brilho: 0.75, luar: [205, 224, 255], poente: [255, 206, 130] };
