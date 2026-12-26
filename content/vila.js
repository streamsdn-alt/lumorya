// Cidade do Farol: construções e moradores (posições em tiles). base = área que bloqueia; o desenho sobe acima dela.
// sala: a porta (no meio da base, embaixo) leva a essa sala de content/interiores.js. Regra da vila: casa sem função não existe.
// 2.0: cidade redonda, com muralha, torres e quatro portões. Duas avenidas em cruz e a praça da fonte no meio.
export const ESTRUTURAS = [
  { id: 'fonte', tipo: 'fontinha', x: 127, y: 130, w: 2, h: 2 },   // enfeite da praça: desde a 1.19 a cura é na Enfermaria
  { id: 'rua', tipo: 'portico', x: 117, y: 121, w: 4, h: 3, sala: 'rua', nome: 'Rua das Casas' },   // 1.22: a casa do jogador e as dos amigos ficam na rua ao lado (content/rua.js)
  { id: 'loja', tipo: 'loja', x: 135, y: 121, w: 4, h: 3, sala: 'loja', nome: 'Loja' },
  { id: 'mercado', tipo: 'mercado', x: 144, y: 125, w: 4, h: 3, sala: 'mercado', nome: 'Mercado' },
  { id: 'cercado', tipo: 'cercado_fora', x: 148, y: 126, w: 2, h: 2 },
  { id: 'atelie', tipo: 'atelie', x: 117, y: 140, w: 4, h: 3, sala: 'atelie', nome: 'Ateliê' },
  { id: 'enfermaria', tipo: 'enfermaria', x: 108, y: 135, w: 4, h: 3, sala: 'enfermaria', nome: 'Enfermaria' },
  { id: 'moveis', tipo: 'moveis', x: 144, y: 135, w: 4, h: 3, sala: 'moveis', nome: 'Móveis' },
  { id: 'laboratorio', tipo: 'laboratorio', x: 135, y: 140, w: 4, h: 3, sala: 'laboratorio', nome: 'Laboratório' },
];
// Moradores que ficam na rua (x, y em tiles, centro dos pés). Os comerciantes atendem dentro das casas: ver content/interiores.js.
export const NPCS = [];
// A Anselma acompanha o progresso: a fala dele aponta o próximo marco.
export function dicaDoJean(j) {
  const especies = Object.keys(j.bestiario).length, v = j.vencidos || {};
  if (especies < 3) return 'Encoste numa criatura selvagem dos Campos Dourados, ao sul, para batalhar. Quanto menos vida ela tiver, mais fácil a Lumbra captura. A Celina, na Enfermaria, cura o time de graça.';
  if (!v.taiany) return 'A Zuleica guarda a saída norte da Cidade com um time de Fogo, nível 10: leve Água ou Pedra. A lista de quem vence quem fica em Menu > Diário > Guia.';
  if (!v.guilherme) return 'O Bento espera na Serra do Clarão com um time de Pedra e Planta, nível 17. Cada criatura evolui num nível de sorte entre o 13 e o 24, ou antes disso com o prisma da família dele.';
  if (!v.vitoria) return 'A Yara fica no Pico Boreal com um time de Água e Gelo, nível 24. Nas regiões avançadas há fogueiras para descansar, e cada região tem um chefe selvagem por dia.';
  if (!v.joao) return 'Só falta o Heitor, na Arena, lá no alto, depois das Ruínas: seis contra seis, nível 30. Dizem que no Vulcão há uma fenda onde algo tilinta como metal.';
  return `Campeão! Seu luminário tem ${especies} das 45 espécies da ilha. Ainda há formas prismáticas, chefes e um cavaleiro que aparece e some para procurar. E o Seu Quirino, no porto ao sul dos Campos Dourados, anda perguntando por você.`;
}
export const INICIO = { x: 128, y: 134.6 };
