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
export const COMO_SOA = { porto_arca: 'vila', praia: 'lago', mangue: 'bosque', bambuzal: 'bosque', dunas: 'pedreira', turbinas: 'campo', sucata: 'vulcao', baia: 'ruinas', vitral: 'vila', cais: 'lago', canion: 'pedreira', ruinas2: 'ruinas', altar: 'pico', fenda: 'ruinas' };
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
export const ambientePara = (s, tem = () => true) => (!s.batalha && !s.sala && s.regiao && tem('ambiente/' + somDe(s.regiao)) ? somDe(s.regiao) : null);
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

export const EFEITOS = {
  // menu, moedas, fala e avisos
  clique: { camadas: [c('square', 720, 940, 0, 0.045, 0.09)] },
  nao: { camadas: [c('square', 190, 140, 0, 0.16, 0.12)] },
  fala: { camadas: [c('square', 520, 500, 0, 0.035, 0.06)] },
  aviso: { camadas: frase('triangle', [76, 81], 0.11, 0.2, 0.16) },
  conquista: { camadas: frase('triangle', [72, 76, 79, 84], 0.09, 0.22, 0.17).concat(frase('square', [84], 0, 0.3, 0.05, 0.27)) },
  moeda: { camadas: [c('square', 988, 988, 0, 0.06, 0.1), c('square', 1319, 1319, 0.06, 0.18, 0.1)] },
  compra: { camadas: [c('square', 1319, 1319, 0, 0.06, 0.1), c('square', 988, 988, 0.06, 0.06, 0.1), c('triangle', 660, 660, 0.12, 0.16, 0.12)] },
  // passos, portas e objetos
  passo_grama: { arquivo: 'efeitos/passo_grama', camadas: passo(1500, 0.8) },
  passo_pedra: { arquivo: 'efeitos/passo_pedra', camadas: passo(2600, 2.2) },
  passo_neve: { arquivo: 'efeitos/passo_neve', camadas: [c('ruido', 0, 0, 0, 0.11, 0.15, { filtro: ['bandpass', 900, 600, 0.6] })] },
  passo_madeira: { arquivo: 'efeitos/passo_madeira', camadas: [c('sine', 150, 95, 0, 0.06, 0.2), c('ruido', 0, 0, 0, 0.03, 0.06, { filtro: ['lowpass', 900, 500, 1] })] },
  porta: { arquivo: 'efeitos/porta', camadas: [c('sawtooth', 210, 150, 0, 0.16, 0.05, { filtro: ['bandpass', 700, 420, 5] }), c('sine', 110, 62, 0.17, 0.12, 0.3), c('ruido', 0, 0, 0.17, 0.05, 0.12, { filtro: ['lowpass', 600, 300, 1] })] },
  bau: { arquivo: 'efeitos/bau', camadas: [c('sawtooth', 180, 260, 0, 0.14, 0.05, { filtro: ['bandpass', 800, 1200, 4] })].concat(frase('triangle', [79, 84, 88], 0.07, 0.2, 0.14, 0.14)) },
  cura: { arquivo: 'efeitos/cura', camadas: frase('sine', [72, 76, 79, 84, 88], 0.08, 0.28, 0.15) },
  motor: { arquivo: 'efeitos/motor', camadas: [c('sawtooth', 52, 96, 0, 1.2, 0.2, { filtro: ['lowpass', 500, 1100, 2], vib: [24, 0.2] }), c('square', 26, 48, 0, 1.2, 0.12, { vib: [24, 0.2] })] },
  rugido: { arquivo: 'efeitos/rugido', camadas: [c('sawtooth', 96, 38, 0, 1.6, 0.2, { filtro: ['lowpass', 900, 180, 1], vib: [23, 0.1], atk: 0.12 }), c('square', 64, 30, 0, 1.6, 0.14, { filtro: ['lowpass', 900, 180, 1], atk: 0.12 }), c('sawtooth', 143, 52, 0, 1.6, 0.14, { filtro: ['lowpass', 900, 180, 1], vib: [23, 0.1], atk: 0.12 })] },
  // batalha
  encontro: { camadas: [c('ruido', 0, 0, 0, 0.32, 0.14, { filtro: ['bandpass', 500, 3200, 1.5] }), c('square', 220, 880, 0, 0.3, 0.07)] },
  golpe_fogo: { arquivo: 'golpes/fogo', camadas: [c('ruido', 0, 0, 0, 0.34, 0.26, { filtro: ['bandpass', 2600, 420, 1.2] }), c('sawtooth', 320, 70, 0.05, 0.28, 0.12)] },
  golpe_agua: { arquivo: 'golpes/agua', camadas: [c('sine', 900, 260, 0, 0.3, 0.2, { vib: [18, 0.06] }), c('ruido', 0, 0, 0.04, 0.26, 0.16, { filtro: ['lowpass', 2400, 500, 1] })] },
  golpe_terra: { arquivo: 'golpes/terra', camadas: [c('sine', 130, 38, 0, 0.34, 0.4), c('ruido', 0, 0, 0, 0.2, 0.2, { filtro: ['lowpass', 700, 220, 1] })] },
  golpe_ar: { arquivo: 'golpes/ar', camadas: [c('ruido', 0, 0, 0, 0.36, 0.22, { filtro: ['bandpass', 700, 4200, 2.5], atk: 0.08 }), c('triangle', 1200, 1900, 0.1, 0.18, 0.05)] },
  apoio: { camadas: frase('triangle', [69, 73, 76], 0.06, 0.16, 0.13) },
  dano: { camadas: [c('ruido', 0, 0, 0, 0.09, 0.22, { filtro: ['lowpass', 1800, 500, 1] }), c('square', 210, 80, 0, 0.12, 0.13)] },
  critico: { camadas: [c('ruido', 0, 0, 0, 0.12, 0.26, { filtro: ['lowpass', 2600, 500, 1] }), c('square', 260, 70, 0, 0.16, 0.15), c('square', 1568, 1568, 0.03, 0.14, 0.08)] },
  status: { camadas: [c('triangle', 420, 300, 0, 0.36, 0.16, { vib: [14, 0.12] })] },
  cura_b: { camadas: frase('sine', [76, 81, 85], 0.07, 0.22, 0.15) },
  protege: { camadas: [c('triangle', 520, 780, 0, 0.26, 0.14), c('sine', 1040, 1560, 0, 0.26, 0.06)] },
  sobe: { camadas: frase('square', [67, 71, 74], 0.07, 0.1, 0.09) },
  desce: { camadas: frase('square', [67, 63, 60], 0.07, 0.1, 0.09) },
  desmaio: { camadas: [c('square', 420, 70, 0, 0.5, 0.12, { vib: [9, 0.05] })] },
  troca: { camadas: [c('ruido', 0, 0, 0, 0.2, 0.12, { filtro: ['bandpass', 1200, 2600, 2] }), c('triangle', 440, 660, 0.05, 0.14, 0.1)] },
  caixa_joga: { camadas: [c('ruido', 0, 0, 0, 0.3, 0.1, { filtro: ['bandpass', 900, 2400, 3], atk: 0.1 })] },
  caixa_fecha: { camadas: [c('sine', 170, 80, 0, 0.1, 0.34), c('ruido', 0, 0, 0, 0.04, 0.14, { filtro: ['lowpass', 1200, 600, 1] })] },
  caixa_treme: { camadas: [c('square', 150, 130, 0, 0.05, 0.1), c('square', 170, 140, 0.08, 0.05, 0.1)] },
  lanterna_carga: { camadas: [c('square', 620, 700, 0, 0.05, 0.08), c('sine', 1240, 1400, 0, 0.07, 0.08)] },
  lanterna_liga: { camadas: [c('ruido', 0, 0, 0, 0.03, 0.16, { filtro: ['highpass', 1800, 2400, 1] }), c('sine', 330, 660, 0.02, 0.3, 0.16, { atk: 0.04 }), c('triangle', 660, 990, 0.05, 0.32, 0.07, { vib: [7, 0.02] })] },
  lanterna_puxa: { camadas: [c('sine', 240, 520, 0, 0.42, 0.18, { vib: [11, 0.05], atk: 0.05 }), c('ruido', 0, 0, 0, 0.4, 0.07, { filtro: ['bandpass', 900, 3200, 3], atk: 0.1 })] },
  lanterna_apaga: { camadas: [c('square', 420, 120, 0, 0.26, 0.09, { vib: [22, 0.2] }), c('ruido', 0, 0, 0.22, 0.04, 0.16, { filtro: ['lowpass', 1400, 600, 1] })] },
  escapou: { camadas: [c('ruido', 0, 0, 0, 0.12, 0.16, { filtro: ['highpass', 1200, 2400, 1] })].concat(frase('square', [67, 62, 57], 0.09, 0.12, 0.1, 0.08)) },
  fuga: { camadas: frase('square', [60, 64, 67, 72], 0.05, 0.07, 0.09) },
  // vinhetas: o arquivo (3 a 5 segundos) toma o lugar da frase curta feita na hora
  captura: { arquivo: 'vinhetas/captura', camadas: frase('square', [72, 76, 79, 84], 0.11, 0.16, 0.11).concat(frase('triangle', [88, 91, 96], 0.07, 0.3, 0.1, 0.5)) },
  nivel: { arquivo: 'vinhetas/nivel', camadas: frase('square', [67, 72, 76, 79, 84], 0.08, 0.14, 0.11) },
  evolucao: { arquivo: 'vinhetas/evolucao', camadas: [c('sine', 220, 880, 0, 2.2, 0.12, { vib: [7, 0.03], atk: 0.6 }), c('triangle', 330, 1320, 0, 2.2, 0.08, { atk: 0.9 })].concat(frase('square', [72, 76, 79, 84, 88], 0.09, 0.3, 0.11, 2.2)) },
  vitoria: { arquivo: 'vinhetas/vitoria', camadas: frase('square', [72, 72, 72, 76, 79, 76, 79, 84], 0.11, 0.14, 0.11).concat(frase('triangle', [48, 48, 55, 60], 0.22, 0.24, 0.16)) },
  derrota: { arquivo: 'vinhetas/derrota', camadas: frase('triangle', [67, 63, 60, 55], 0.22, 0.4, 0.15) },
};
export const VINHETAS = ['vitoria', 'captura', 'evolucao', 'nivel'];
// Nível de cada receita: quanto multiplicar para o pico ficar no alvo (medido com tools/fotos-fase6.mjs; refaça se mexer numa receita).
const NIVEL = { clique: 1.35, nao: 1.25, fala: 1.36, aviso: 1.01, conquista: 0.73, moeda: 1.41, compra: 1.19, passo_grama: 1.33, passo_pedra: 1.74, passo_neve: 1.64, passo_madeira: 0.66, porta: 0.85, bau: 0.79, cura: 0.64, motor: 0.86, rugido: 0.85, encontro: 1.92, golpe_fogo: 1.37, golpe_agua: 1.02, golpe_terra: 0.68, golpe_ar: 2.8, apoio: 0.88, dano: 1.13, critico: 0.97, status: 1.13, cura_b: 0.64, protege: 1.22, sobe: 1.38, desce: 1.4, desmaio: 1.42, troca: 1.24, caixa_joga: 2.93, caixa_fecha: 0.79, caixa_treme: 1.41, escapou: 0.81, fuga: 1.4, captura: 0.95, nivel: 1.46, evolucao: 0.86, vitoria: 0.9, derrota: 1.02 };
for (const [k, v] of Object.entries(NIVEL)) EFEITOS[k].g = v;


// ---------- gritos: um por linha de criatura; as formas 2 e 3 usam o mesmo, mais grave ----------
export const TOM_DA_FORMA = [1, 0.84, 0.7];
const semente = txt => { let h = 2166136261; for (const ch of txt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const JEITO = {   // como cada elemento soa: onda, altura de onde parte, tremor e um chiado próprio
  fogo: { onda: 'sawtooth', base: 520, vib: [26, 0.07], chiado: ['bandpass', 2400, 900, 1.5] },
  agua: { onda: 'sine', base: 640, vib: [11, 0.1], chiado: ['lowpass', 1800, 600, 1] },
  terra: { onda: 'square', base: 230, vib: [17, 0.05], chiado: ['lowpass', 700, 300, 1] },
  ar: { onda: 'triangle', base: 880, vib: [21, 0.09], chiado: ['highpass', 2600, 4800, 1] },
  // 1.16: os tipos que nasceram com a segunda ilha têm voz própria; os outros continuam com a voz da família
  raio: { onda: 'sawtooth', base: 760, vib: [34, 0.12], chiado: ['highpass', 3200, 5200, 1.2] },
  sombra: { onda: 'triangle', base: 300, vib: [7, 0.16], chiado: ['lowpass', 1200, 380, 1] },
  metal: { onda: 'square', base: 420, vib: [40, 0.04], chiado: ['bandpass', 3400, 2600, 4] },
  luta: { onda: 'sawtooth', base: 260, vib: [14, 0.06], chiado: ['lowpass', 900, 420, 1] },
  gelo: { onda: 'sine', base: 900, vib: [15, 0.07], chiado: ['highpass', 3000, 4200, 1] },
};
const VOZ_PROPRIA = new Set(['raio', 'sombra', 'metal', 'luta', 'gelo']);
// a voz de uma espécie: as da primeira ilha guardam a de sempre (a da família); as novas usam a do tipo quando ele tem voz própria
const jeitoDe = E => JEITO[(E.ilha === 2 || E.raridade === 'lendario') && VOZ_PROPRIA.has(E.el) ? E.el : familiaDe(E.el)];
// o som do golpe: o da família do tipo (golpes de Luta e os sem tipo soam como golpe de corpo)
export const somDoGolpe = el => (!el || el === 'luta' ? 'troca' : 'golpe_' + familiaDe(el));
export function gritoDe(sp) {
  const E = ESPECIES[sp]; if (!E) return null;
  const J = jeitoDe(E), h = semente(sp), q = k => ((h >>> (k * 5)) & 31) / 31, silabas = 1 + (h % 3), f = J.base * (0.75 + q(0) * 0.6), camadas = [];
  for (let i = 0; i < silabas; i++) {
    const ini = i * (0.15 + q(1) * 0.08), dur = (silabas === 1 ? 0.34 : 0.2) + q(2 + i) * 0.16, sobe = q(3 + i) > 0.5, f0 = f * (1 + (q(4 + i) - 0.5) * 0.5), f1 = f0 * (sobe ? 1.25 + q(5) * 0.5 : 0.55 + q(5) * 0.25);
    camadas.push(c(J.onda, f0, f1, ini, dur, 0.15, { vib: J.vib }));
    if (i === silabas - 1) camadas.push(c('ruido', 0, 0, ini, dur * 0.8, 0.07, { filtro: J.chiado }));
  }
  return { arquivo: 'gritos/' + sp, camadas, g: 1.3 };
}
export const LINHAS = Object.keys(ESPECIES);
// o que tocar para um efeito: { arquivo, camadas }
export const receita = nome => EFEITOS[nome] || null;
// a lista de tudo o que pode virar arquivo, para a ferramenta que confere a pasta /audio
export const ARQUIVOS_ESPERADOS = [
  ...Object.keys(FAIXAS).map(f => 'musicas/' + f), ...LINHAS.map(sp => 'gritos/' + sp),
  ...Object.values(EFEITOS).map(e => e.arquivo).filter(Boolean), ...['campo', 'bosque', 'lago', 'pedreira', 'vulcao', 'pico', 'ruinas', 'vila'].map(r => 'ambiente/' + r),
];
