// Sons do Lumorya: o que existe, de onde vem cada um e qual música toca em cada situação.
// Aqui só há dados e contas (dá para testar sem navegador); quem toca é client/audio.js.
// Cada som tem uma receita para ser feito na hora (no estilo do jsfxr) e, se houver, um arquivo em /audio que toma o lugar dela.
import { ESPECIES } from './especies.js';
import { familiaDe } from './regras.js';

export const VOLUME_PADRAO = { geral: 0.8, musica: 0.6, efeitos: 0.8, ambiente: 0.5 };
export const TOM = 0.08;      // cada efeito varia o tom em até 8% para não cansar
export const TROCA = 1;       // segundos da passagem de uma música para a outra
export const PASTAS = ['musicas', 'gritos', 'golpes', 'vinhetas', 'efeitos', 'ambiente'];   // as únicas pastas que o servidor entrega
export const FORMATOS = ['mp3', 'ogg', 'wav'];

// Volumes guardados no aparelho. Config antiga (só a caixinha "som do rugido") continua valendo: quem tinha desligado segue sem som.
const entre = (v, padrao) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : padrao);
export function volumes(conf) {
  const c = conf && typeof conf === 'object' ? conf : {}, v = c.vol && typeof c.vol === 'object' ? c.vol : {}, out = {};
  for (const k of Object.keys(VOLUME_PADRAO)) out[k] = entre(v[k], VOLUME_PADRAO[k]);
  out.mudo = typeof c.mudo === 'boolean' ? c.mudo : c.som === false;
  return out;
}
// o tom de uma tocada: 1 ± 8%
export const variarTom = (rng = Math.random) => 1 + (rng() * 2 - 1) * TOM;

// ---------- músicas ----------
// Todas saem do mesmo começo de pedido, para soarem como um jogo só (docs/CREDITOS.md guarda o pedido inteiro de cada uma).
export const PEDIDO_MUSICA = 'instrumental 16-bit console RPG soundtrack, warm chiptune blended with small orchestra, memorable melody, seamless loop, no vocals';
export const FAIXAS = {
  vila: { nome: 'Cidade do Farol', pedido: 'cozy village, flute and marimba, 90 bpm' },
  campo: { nome: 'Campos Dourados', pedido: 'bright adventure, light strings, 110 bpm' },
  bosque: { nome: 'Floresta Verdante', pedido: 'mysterious forest, harp and clarinet, 85 bpm' },
  lago: { nome: 'Lago Anil', pedido: 'calm water, soft bells and piano, 75 bpm' },
  pedreira: { nome: 'Serra do Clarão', pedido: 'rugged mountains, low brass and percussion, 105 bpm' },
  vulcao: { nome: 'Vulcão Rubro', pedido: 'tense volcano, driving drums, 125 bpm' },
  pico: { nome: 'Pico Boreal', pedido: 'cold and lonely, celesta and airy pads, 80 bpm' },
  ruinas: { nome: 'Ruínas Violeta', pedido: 'dark ruins, low choir pads and slow pulse, 70 bpm' },
  selvagem: { nome: 'Batalha selvagem', pedido: 'fast energetic battle, 150 bpm' },
  desafiador: { nome: 'Mestres e Heitor', pedido: 'heroic rival battle, rock drums, 160 bpm' },
  boss: { nome: 'Boss', pedido: 'menacing boss battle, heavy percussion, 145 bpm' },
  // 0.8.0: as faixas novas; o pedido completo de todas, para o ACE-Step 1.5, está em docs/musicas-ace-step.md
  abertura: { nome: 'Tema de abertura', pedido: 'hopeful main theme, flute and harp, 96 bpm' }, vitral: { nome: 'Vitral', pedido: 'elegant crystal city, celesta and strings, 84 bpm' }, canion: { nome: 'Cânion Âmbar', pedido: 'wide canyon, ocarina and nylon guitar, 100 bpm' },
  ruinas2: { nome: 'Ruínas Fundas', pedido: 'deep ruins, low piano and drone, 70 bpm' }, cais: { nome: 'Enseada do Cais', pedido: 'little harbour, concertina and fiddle, 104 bpm' }, altar: { nome: 'Altar dos Celestiais', pedido: 'sacred altar, strings and glass bells, 66 bpm' },
  fenda: { nome: 'Fenda Sombria', pedido: 'dark rift, detuned music box, 78 bpm' }, lendario: { nome: 'Batalha lendária', pedido: 'epic legendary battle, horns and violins, 140 bpm' }, vitoria: { nome: 'Vitória', pedido: 'happy victory, brass and marimba, 120 bpm' },
};
// se os créditos não derem para tudo, esta é a ordem
export const PRIORIDADE = ['vila', 'selvagem', 'boss', 'desafiador', 'campo', 'bosque', 'lago', 'pedreira', 'vulcao', 'pico', 'ruinas', 'abertura', 'vitral', 'lendario', 'vitoria', 'canion', 'cais', 'ruinas2', 'altar', 'fenda'];
// quem ainda não tem faixa própria usa a mais parecida que existir
export const PARECIDA = {
  vila: ['campo'], campo: ['vila', 'lago'], bosque: ['lago', 'campo', 'vila'], lago: ['bosque', 'campo', 'vila'],
  pedreira: ['vulcao', 'campo', 'vila'], vulcao: ['pedreira', 'ruinas', 'campo'], pico: ['ruinas', 'lago', 'bosque'], ruinas: ['pico', 'vulcao', 'bosque'],
  selvagem: ['desafiador', 'boss'], desafiador: ['selvagem', 'boss'], boss: ['lendario', 'desafiador', 'selvagem'], lendario: ['boss', 'desafiador', 'selvagem'], vitoria: ['selvagem', 'desafiador', 'boss'],
  abertura: ['vila', 'campo'], vitral: ['vila', 'campo'], cais: ['lago', 'vila'], canion: ['pedreira', 'campo', 'vila'], ruinas2: ['ruinas', 'pico', 'bosque'], altar: ['pico', 'vitral', 'vila'], fenda: ['ruinas2', 'ruinas', 'vulcao'],
};
// 1.16, Ilha do Vitral: ainda sem faixas próprias, cada região toca a da Ilha do Farol que mais combina com ela (e o som de fundo também)
export const COMO_SOA = { porto_arca: 'vila', praia: 'lago', mangue: 'bosque', bambuzal: 'bosque', dunas: 'pedreira', turbinas: 'campo', sucata: 'vulcao', baia: 'ruinas', vitral: 'vila', cais: 'lago', canion: 'pedreira', ruinas2: 'ruinas', altar: 'pico', fenda: 'ruinas', cais_fenda: 'fenda' };
const somDe = regiao => COMO_SOA[regiao] || regiao;
const comArquivo = (id, tem) => [id, ...(PARECIDA[id] || [])].find(f => tem('musicas/' + f)) || null;
// A música da situação. s = { batalha: null | 'selvagem' | 'mestre' | 'boss', regiao, sala } · tem(nome) diz se o arquivo existe.
// Devolve { faixa, ganho, abafada }: a Arena usa a dos mestres mais baixa; as casas usam a da vila, abafada. faixa null = silêncio.
export function faixaPara(s, tem = () => true) {
  if (s.abertura) return { faixa: comArquivo('abertura', tem), ganho: 1, abafada: false };
  if (s.batalha) return { faixa: comArquivo(FAIXAS[s.batalha] ? s.batalha : 'selvagem', tem), ganho: 1, abafada: false };
  if (s.sala) return { faixa: comArquivo(s.regiao === 'vitral' ? 'vitral' : 'vila', tem), ganho: 0.75, abafada: true };
  if (s.regiao === 'arena' || s.regiao === 'arena2') return { faixa: comArquivo('desafiador', tem), ganho: 0.5, abafada: false };
  return { faixa: comArquivo(FAIXAS[s.regiao] ? s.regiao : FAIXAS[somDe(s.regiao)] ? somDe(s.regiao) : 'vila', tem), ganho: 1, abafada: false };
}
// o som de fundo da região (vento, água, mata). Só existe se o arquivo existir; em casa e em batalha, silêncio.
export const ambientePara = (s, tem = () => true) => (!s.batalha && !s.sala && s.regiao && tem('ambiente/' + somDe(somDe(s.regiao))) ? somDe(somDe(s.regiao)) : null);
// 0.22.0: enquanto a região não tem gravação, o som de fundo é feito na hora: um leito macio (vento, água, brasa) e sons soltos de vez em quando.
// leito: [filtro, Hz, Q, volume, quantos segundos dura cada onda do vento] · dia e noite: o que se ouve, e de quantos em quantos segundos
export const FUNDO = {
  vila: { leito: ['lowpass', 420, 0.6, 0.05, 9], dia: ['passaro', 5], noite: ['grilo', 3.2] },
  campo: { leito: ['bandpass', 520, 0.5, 0.09, 7], dia: ['passaro', 4], noite: ['grilo', 2.4] },
  bosque: { leito: ['bandpass', 900, 0.5, 0.08, 6], dia: ['passaro', 2.6], noite: ['coruja', 7] },
  lago: { leito: ['lowpass', 620, 0.7, 0.13, 4], dia: ['gota', 3], noite: ['sapo', 4] },
  vulcao: { leito: ['lowpass', 170, 0.8, 0.3, 5], dia: ['brasa', 0.9], noite: ['brasa', 0.9] },
  pedreira: { leito: ['bandpass', 380, 0.7, 0.12, 8], dia: ['vento', 7], noite: ['vento', 6] },
  pico: { leito: ['bandpass', 760, 1.1, 0.13, 6], dia: ['gelo', 5], noite: ['gelo', 4] },
  ruinas: { leito: ['lowpass', 260, 0.8, 0.16, 10], dia: ['vento', 8], noite: ['eco', 6] },
  vitral: { leito: ['lowpass', 520, 0.6, 0.07, 6], dia: ['gelo', 6], noite: ['eco', 7] },
};
export const fundoDe = regiao => FUNDO[regiao] || FUNDO[somDe(regiao)] || FUNDO.vila;
// em que piso o lumeiro pisa, para o som do passo
const PISO = { calcada: 'pedra', laje: 'pedra', rocha: 'pedra', cinza: 'pedra', breu: 'pedra', grama: 'grama', grama_escura: 'grama', neve: 'neve', deque: 'madeira', ferrugem: 'pedra' };
export const pisoDe = (chao, sala) => (sala ? 'madeira' : PISO[chao] || 'grama');

// ---------- receitas (som feito na hora) ----------
// Uma receita é uma lista de camadas. Cada camada: onda ('square', 'sawtooth', 'triangle', 'sine' ou 'ruido'),
// f0 → f1 (Hz, do começo ao fim), ini e dur (segundos), vol (0 a 1) e, se quiser:
// filtro: [tipo, f0, f1, Q] · vib: [vezes por segundo, quanto do tom] · atk: segundos até o volume cheio.
const c = (onda, f0, f1, ini, dur, vol, extra) => ({ onda, f0, f1, ini, dur, vol, ...extra });
const NOTA = n => 440 * 2 ** ((n - 69) / 12);   // número MIDI → Hz
// uma frase de notas, uma atrás da outra
const frase = (onda, notas, passo, dur, vol, ini = 0, extra) => notas.map((n, i) => (n == null ? null : c(onda, NOTA(n), NOTA(n), ini + i * passo, dur, vol, extra))).filter(Boolean);
const passo = (f, q) => [c('ruido', 0, 0, 0, 0.07, 0.16, { filtro: ['bandpass', f, f * 0.7, q] })];

// 0.22.0: tudo refeito em sinos, sopros e madeira. Nada de onda quadrada nem serra: eram elas que soavam ásperas.
// sino: a nota, um harmônico curto por cima e um corpo macio por baixo
const sino = (n, ini, dur, vol, ex) => [c('sine', NOTA(n), NOTA(n), ini, dur, vol, ex), c('sine', Math.min(5800, NOTA(n) * 2.76), Math.min(5800, NOTA(n) * 2.76), ini, dur * 0.3, vol * 0.28), c('triangle', NOTA(n) / 2, NOTA(n) / 2, ini, dur * 0.6, vol * 0.3)];
const sinos = (notas, passo, dur, vol, ini = 0, ex) => notas.flatMap((n, k) => (n == null ? [] : sino(n, ini + k * passo, dur, vol, ex)));
const sopro = (f0, f1, ini, dur, vol, q = 1, atk = 0.05, tipo = 'bandpass') => c('ruido', 0, 0, ini, dur, vol, { filtro: [tipo, f0, f1, q], atk });
const batida = (f0, f1, ini, dur, vol) => c('sine', f0, f1, ini, dur, vol);

export const EFEITOS = {
  // menu, moedas, fala e avisos
  clique: { camadas: [batida(620, 480, 0, 0.05, 0.16), c('triangle', 1240, 1180, 0, 0.03, 0.05)] },
  abre: { camadas: [sopro(900, 2200, 0, 0.14, 0.06, 1.2, 0.04)].concat(sinos([72, 79], 0.05, 0.16, 0.09)) },
  fecha: { camadas: [sopro(2000, 800, 0, 0.12, 0.06, 1.2, 0.02)].concat(sinos([76, 69], 0.05, 0.14, 0.08)) },
  nao: { camadas: [c('triangle', 196, 180, 0, 0.12, 0.2), c('triangle', 165, 150, 0.11, 0.16, 0.2)] },
  fala: { camadas: [c('triangle', 440, 410, 0, 0.045, 0.1)] },
  aviso: { camadas: sinos([76, 81], 0.11, 0.3, 0.14) },
  conquista: { camadas: sinos([72, 76, 79, 84, 88], 0.09, 0.42, 0.13) },
  moeda: { camadas: sinos([83, 88], 0.06, 0.22, 0.14) },
  compra: { camadas: sinos([88, 83, 79], 0.07, 0.22, 0.13).concat([batida(150, 90, 0.18, 0.1, 0.2)]) },
  // passos, portas e objetos
  passo_grama: { arquivo: 'efeitos/passo_grama', camadas: passo(1500, 0.8) },
  passo_pedra: { arquivo: 'efeitos/passo_pedra', camadas: [sopro(2200, 1300, 0, 0.05, 0.12, 1.6, 0.004), batida(210, 120, 0, 0.05, 0.1)] },
  passo_neve: { arquivo: 'efeitos/passo_neve', camadas: [sopro(900, 600, 0, 0.11, 0.15, 0.6, 0.02)] },
  passo_madeira: { arquivo: 'efeitos/passo_madeira', camadas: [batida(150, 95, 0, 0.06, 0.2), sopro(900, 500, 0, 0.03, 0.06, 1, 0.004, 'lowpass')] },
  porta: { arquivo: 'efeitos/porta', camadas: [c('triangle', 190, 240, 0, 0.18, 0.06, { vib: [9, 0.05] }), batida(120, 66, 0.17, 0.14, 0.3), sopro(600, 300, 0.17, 0.05, 0.1, 1, 0.004, 'lowpass')] },
  bau: { arquivo: 'efeitos/bau', camadas: [batida(170, 240, 0, 0.12, 0.16)].concat(sinos([79, 84, 88], 0.07, 0.34, 0.12, 0.12)) },
  cura: { arquivo: 'efeitos/cura', camadas: sinos([72, 76, 79, 84, 88], 0.09, 0.5, 0.1).concat([sopro(1800, 4200, 0, 0.6, 0.03, 1, 0.2)]) },
  motor: { arquivo: 'efeitos/motor', camadas: [c('triangle', 62, 104, 0, 1.2, 0.22, { vib: [16, 0.08], atk: 0.1 }), sopro(300, 700, 0, 1.2, 0.08, 1, 0.2, 'lowpass')] },
  rugido: { arquivo: 'efeitos/rugido', camadas: [c('triangle', 92, 44, 0, 1.5, 0.34, { vib: [12, 0.05], atk: 0.18 }), c('sine', 46, 32, 0, 1.6, 0.34, { atk: 0.2 }), sopro(520, 140, 0, 1.4, 0.16, 0.8, 0.22, 'lowpass')] },
  bonde: { camadas: [0, 0.32, 1.1, 1.42].map(t => batida(120, 78, t, 0.1, 0.16)).concat([sopro(420, 620, 0, 2.4, 0.06, 0.8, 0.4)], sinos([84, 84], 0.2, 0.7, 0.1, 0.05), sinos([79, 84, 88], 0.12, 0.8, 0.09, 2.1)) },
  // formas pela luz
  acende: { camadas: [sopro(300, 3600, 0, 0.7, 0.12, 1.2, 0.35), c('sine', 165, 660, 0, 0.75, 0.16, { atk: 0.4, vib: [6, 0.02] })].concat(sinos([72, 79, 84, 91], 0.05, 0.9, 0.1, 0.5), [batida(110, 46, 0.55, 0.4, 0.3)]) },
  apaga: { camadas: [sopro(2600, 400, 0, 0.4, 0.07, 1.2, 0.04)].concat(sinos([79, 74, 67], 0.1, 0.34, 0.09)) },
  // batalha
  encontro: { camadas: [sopro(500, 3200, 0, 0.32, 0.13, 1.5, 0.1), c('triangle', 220, 660, 0, 0.3, 0.12, { atk: 0.05 })].concat(sinos([79, 84], 0.08, 0.3, 0.1, 0.26)) },
  // um som por luz
  golpe_fogo: { arquivo: 'golpes/fogo', camadas: [sopro(2600, 420, 0, 0.36, 0.26, 1.2, 0.01), sopro(5200, 2600, 0.08, 0.3, 0.05, 3, 0.02), batida(150, 60, 0.03, 0.26, 0.26)] },
  golpe_agua: { arquivo: 'golpes/agua', camadas: [c('sine', 420, 900, 0, 0.12, 0.16), c('sine', 760, 260, 0.1, 0.26, 0.18, { vib: [14, 0.05] }), sopro(2400, 500, 0.06, 0.3, 0.14, 1, 0.03, 'lowpass')] },
  golpe_terra: { arquivo: 'golpes/terra', camadas: [batida(130, 38, 0, 0.36, 0.4), sopro(700, 220, 0, 0.22, 0.2, 1, 0.006, 'lowpass'), batida(260, 120, 0.09, 0.08, 0.14)] },
  golpe_ar: { arquivo: 'golpes/ar', camadas: [sopro(1200, 5200, 0, 0.3, 0.14, 1.6, 0.06)].concat(sinos([91, 95, 98], 0.035, 0.26, 0.09, 0.06)) },
  golpe_folha: { camadas: [sopro(1800, 3800, 0, 0.12, 0.17, 1.4, 0.03), sopro(3200, 1400, 0.1, 0.18, 0.17, 1.4, 0.02), c('triangle', 330, 494, 0.02, 0.2, 0.12), batida(170, 80, 0.12, 0.14, 0.2)] },
  golpe_gelo: { camadas: [sopro(4600, 7000, 0, 0.12, 0.08, 1, 0.004, 'highpass')].concat(sinos([88, 93, 100], 0.03, 0.4, 0.1), [batida(180, 90, 0, 0.1, 0.18)]) },
  golpe_sombra: { camadas: [c('sine', 330, 147, 0, 0.42, 0.2, { vib: [5, 0.06], atk: 0.05 }), c('sine', 349, 156, 0, 0.42, 0.14, { vib: [4, 0.05], atk: 0.05 }), sopro(300, 1400, 0, 0.34, 0.1, 1.5, 0.16)] },
  apoio: { camadas: sinos([69, 73, 76], 0.06, 0.28, 0.12) },
  dano: { camadas: [sopro(1800, 400, 0, 0.09, 0.2, 1, 0.004, 'lowpass'), batida(210, 72, 0, 0.13, 0.3)] },
  critico: { camadas: [sopro(2800, 400, 0, 0.14, 0.24, 1, 0.004, 'lowpass'), batida(240, 48, 0, 0.24, 0.36)].concat(sinos([91, 98], 0.03, 0.34, 0.09, 0.02)) },
  status: { camadas: [c('triangle', 370, 294, 0, 0.36, 0.16, { vib: [6, 0.05], atk: 0.03 })] },
  cura_b: { camadas: sinos([76, 81, 85], 0.07, 0.36, 0.12) },
  protege: { camadas: [batida(200, 150, 0, 0.12, 0.18)].concat(sinos([74, 81], 0.03, 0.4, 0.12)) },
  sobe: { camadas: sinos([67, 71, 76], 0.07, 0.2, 0.13) },
  desce: { camadas: sinos([67, 63, 60], 0.08, 0.2, 0.13) },
  desmaio: { camadas: [c('sine', 392, 98, 0, 0.55, 0.2, { atk: 0.02 }), sopro(1200, 260, 0.1, 0.5, 0.08, 1, 0.1, 'lowpass')].concat(sino(55, 0.42, 0.4, 0.12)) },
  troca: { camadas: [sopro(1200, 2600, 0, 0.2, 0.12, 2, 0.06), batida(200, 90, 0.05, 0.12, 0.22)] },
  caixa_joga: { camadas: [sopro(900, 2400, 0, 0.3, 0.1, 3, 0.1)] },
  caixa_fecha: { camadas: [batida(170, 80, 0, 0.1, 0.34), sopro(1200, 600, 0, 0.04, 0.12, 1, 0.004, 'lowpass')] },
  caixa_treme: { camadas: [batida(170, 130, 0, 0.06, 0.2), batida(190, 140, 0.09, 0.06, 0.2)] },
  lanterna_carga: { camadas: [batida(420, 380, 0, 0.04, 0.16)].concat(sino(79, 0.03, 0.14, 0.09)) },
  lanterna_liga: { camadas: [sopro(1800, 2400, 0, 0.03, 0.14, 1, 0.003, 'highpass'), c('sine', 330, 660, 0.02, 0.34, 0.16, { atk: 0.04 }), c('triangle', 660, 990, 0.05, 0.34, 0.06, { vib: [6, 0.015] })] },
  lanterna_puxa: { camadas: [c('sine', 240, 520, 0, 0.42, 0.18, { vib: [7, 0.03], atk: 0.05 }), sopro(900, 3200, 0, 0.4, 0.07, 3, 0.1)] },
  lanterna_apaga: { camadas: [c('sine', 420, 140, 0, 0.26, 0.16, { atk: 0.01 }), sopro(1400, 600, 0.22, 0.04, 0.14, 1, 0.004, 'lowpass')] },
  escapou: { camadas: [sopro(1200, 2400, 0, 0.12, 0.13, 1, 0.01, 'highpass')].concat(sinos([67, 62, 57], 0.1, 0.26, 0.12, 0.08)) },
  fuga: { camadas: [0, 0.08, 0.16, 0.24].map(t => sopro(1600, 1000, t, 0.06, 0.13, 1, 0.006)).concat(sinos([72, 79], 0.08, 0.2, 0.08, 0.2)) },
  // vinhetas: o arquivo (3 a 5 segundos) toma o lugar da frase curta feita na hora
  captura: { arquivo: 'vinhetas/captura', camadas: sinos([72, 76, 79, 84], 0.11, 0.36, 0.12).concat(sinos([88, 91, 96], 0.07, 0.6, 0.09, 0.5), [c('triangle', 131, 131, 0, 0.9, 0.12)]) },
  nivel: { arquivo: 'vinhetas/nivel', camadas: sinos([67, 72, 76, 79, 84], 0.08, 0.34, 0.12).concat([c('triangle', 131, 131, 0.3, 0.5, 0.12)]) },
  evolucao: { arquivo: 'vinhetas/evolucao', camadas: [c('sine', 220, 880, 0, 2.2, 0.13, { vib: [5, 0.015], atk: 0.6 }), c('sine', 330, 1320, 0, 2.2, 0.07, { atk: 0.9 }), sopro(600, 4200, 0.4, 1.8, 0.05, 1, 1.2)].concat(sinos([72, 76, 79, 84, 88], 0.09, 0.8, 0.12, 2.2)) },
  vitoria: { arquivo: 'vinhetas/vitoria', camadas: sinos([72, 72, 72, 76, 79, 76, 79, 84], 0.12, 0.34, 0.12).concat(frase('triangle', [48, 48, 55, 60], 0.24, 0.3, 0.18)) },
  derrota: { arquivo: 'vinhetas/derrota', camadas: sinos([67, 63, 60, 55], 0.24, 0.6, 0.13) },
};
export const VINHETAS = ['vitoria', 'captura', 'evolucao', 'nivel'];
// Nível de cada receita: quanto multiplicar para o pico ficar no alvo (medido com tools/fotos-fase6.mjs; refaça se mexer numa receita).
const NIVEL = { clique: 0.62, abre: 0.68, fecha: 0.76, nao: 1.0, fala: 0.91, aviso: 0.8, conquista: 0.8, moeda: 0.71, compra: 0.68, passo_grama: 1.33, passo_pedra: 0.8, passo_neve: 1.69, passo_madeira: 0.57, porta: 0.76, bau: 0.84, cura: 0.74, motor: 1.08, rugido: 0.6, bonde: 0.71, acende: 0.69, apaga: 0.89, encontro: 1.06, golpe_fogo: 0.92, golpe_agua: 1.46, golpe_terra: 0.67, golpe_ar: 1.22, golpe_folha: 1.25, golpe_gelo: 0.77, golpe_sombra: 1.04, apoio: 0.76, dano: 0.94, critico: 0.73, status: 1.38, cura_b: 0.68, protege: 0.56, sobe: 0.94, desce: 0.95, desmaio: 1.39, troca: 1.01, caixa_joga: 4.39, caixa_fecha: 0.74, caixa_treme: 1.1, lanterna_carga: 1.38, lanterna_liga: 1.0, lanterna_puxa: 1.12, lanterna_apaga: 1.38, escapou: 1.05, fuga: 1.69, captura: 0.97, nivel: 0.89, evolucao: 0.67, vitoria: 0.85, derrota: 1.12 };
for (const [k, v] of Object.entries(NIVEL)) EFEITOS[k].g = v;


// ---------- gritos: um por linha de criatura; as formas 2 e 3 usam o mesmo, mais grave ----------
export const TOM_DA_FORMA = [1, 0.84, 0.7];
const semente = txt => { let h = 2166136261; for (const ch of txt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
// 0.22.0: criatura de luz não grita. Cada uma canta duas ou três notas curtas, sempre as mesmas, com o corpo da luz dela:
// timbre (onda), oitava de onde parte, quanto de sopro acompanha e se as notas escorregam uma para a outra.
const VOZ = {
  rubra: { onda: 'triangle', nota: 60, sopro: ['bandpass', 1800, 900, 1.2], ar: 0.07, desliza: 0.06, atk: 0.02 },
  ambar: { onda: 'triangle', nota: 48, sopro: ['lowpass', 700, 320, 1], ar: 0.09, desliza: 0.03, atk: 0.02 },
  dourada: { onda: 'sine', nota: 74, sopro: ['highpass', 3200, 4800, 1], ar: 0.035, desliza: 0, atk: 0.008 },
  verdante: { onda: 'triangle', nota: 65, sopro: ['bandpass', 2600, 1700, 1.4], ar: 0.06, desliza: 0.08, atk: 0.03 },
  boreal: { onda: 'sine', nota: 79, sopro: ['highpass', 4200, 5600, 1], ar: 0.03, desliza: 0, atk: 0.006 },
  anil: { onda: 'sine', nota: 67, sopro: ['lowpass', 1600, 600, 1], ar: 0.06, desliza: 0.16, atk: 0.03 },
  violeta: { onda: 'sine', nota: 57, sopro: ['bandpass', 700, 1500, 2], ar: 0.06, desliza: -0.08, atk: 0.06 },
};
const ESCALA = [0, 2, 4, 7, 9, 12];   // pentatônica: quaisquer notas combinam entre si, e com a música
const GOLPE_DA_LUZ = { verdante: 'golpe_folha', boreal: 'golpe_gelo', violeta: 'golpe_sombra' };
// o som do golpe: um por luz (golpes sem luz soam como golpe de corpo)
export const somDoGolpe = el => (!el || el === 'luta' ? 'troca' : GOLPE_DA_LUZ[el] || 'golpe_' + familiaDe(el));
export function gritoDe(sp) {
  const E = ESPECIES[sp]; if (!E) return null;
  const J = VOZ[E.el] || VOZ.dourada, h = semente(sp), q = k => ((h >>> (k * 5)) & 31) / 31, notas = 2 + (h % 2), camadas = []; let ini = 0, onde = Math.floor(q(0) * 4);
  const base = J.nota + Math.round((q(1) - 0.5) * 5);
  for (let i = 0; i < notas; i++) {
    const dur = (i === notas - 1 ? 0.26 : 0.13) + q(2 + i) * 0.08, f = NOTA(base + ESCALA[onde]), f1 = f * (1 + J.desliza * (i % 2 ? -1 : 1));
    camadas.push(c(J.onda, f, f1, ini, dur, 0.2, { atk: J.atk, ...(i === notas - 1 ? { vib: [5.5, 0.012] } : {}) }), c('sine', Math.min(5800, f * 2), Math.min(5800, f1 * 2), ini, dur * 0.6, 0.05, { atk: J.atk }));
    if (i === 0 || i === notas - 1) camadas.push(c('ruido', 0, 0, ini, dur * 0.8, J.ar, { filtro: J.sopro, atk: 0.03 }));
    ini += dur * 0.72 + q(4) * 0.03; onde = Math.max(0, Math.min(5, onde + (q(3 + i) > 0.42 ? 1 + Math.floor(q(5) * 2) : -1)));
  }
  return { arquivo: 'gritos/' + sp, camadas, g: 1.1 };
}
export const LINHAS = Object.keys(ESPECIES);
// o que tocar para um efeito: { arquivo, camadas }
export const receita = nome => EFEITOS[nome] || null;
// os sons soltos do fundo. n: de 0 a 1, sorteado na hora, para nunca sair igual
export const SOLTOS = {
  passaro: n => [0, 1, 2].slice(0, 2 + (n > 0.5)).map(i => c('sine', 2100 + n * 900 + i * 180, 2700 + n * 700 - i * 260, i * (0.1 + n * 0.06), 0.09, 0.05, { atk: 0.02 })),
  grilo: n => [0, 1, 2, 3].map(i => c('sine', 3900 + n * 300, 3900 + n * 300, i * 0.055, 0.035, 0.022, { atk: 0.012 })),
  coruja: n => [c('sine', 330 + n * 40, 310 + n * 40, 0, 0.3, 0.07, { atk: 0.08 }), c('sine', 330 + n * 40, 290 + n * 40, 0.42, 0.5, 0.07, { atk: 0.1 })],
  gota: n => [c('sine', 700 + n * 500, 1300 + n * 600, 0, 0.09, 0.05)],
  sapo: n => [0, 1].map(i => c('triangle', 150 + n * 40, 130 + n * 40, i * 0.17, 0.12, 0.06, { vib: [28, 0.05], atk: 0.03 })),
  brasa: n => [c('ruido', 0, 0, 0, 0.02 + n * 0.03, 0.05 + n * 0.05, { filtro: ['bandpass', 1800 + n * 1600, 1200, 2] })],
  vento: n => [c('ruido', 0, 0, 0, 1.8 + n, 0.05, { filtro: ['bandpass', 500, 1100 + n * 500, 4], atk: 0.9 })],
  gelo: n => sino(88 + Math.round(n * 4) * 2, 0, 0.9, 0.022),
  eco: n => [c('sine', NOTA(57 + Math.round(n * 3) * 5), NOTA(57 + Math.round(n * 3) * 5), 0, 1.6, 0.04, { atk: 0.6, vib: [3, 0.006] })],
};
// a lista de tudo o que pode virar arquivo, para a ferramenta que confere a pasta /audio
export const ARQUIVOS_ESPERADOS = [
  ...Object.keys(FAIXAS).map(f => 'musicas/' + f), ...LINHAS.map(sp => 'gritos/' + sp),
  ...Object.values(EFEITOS).map(e => e.arquivo).filter(Boolean), ...['campo', 'bosque', 'lago', 'pedreira', 'vulcao', 'pico', 'ruinas', 'vila'].map(r => 'ambiente/' + r),
];
