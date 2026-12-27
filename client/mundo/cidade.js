// As casas e os enfeites das cidades na tela (1.25). Desenho em cenario-dados.js; aqui ficam as medidas de cada casa e o que se mexe.
// eixo: a coluna do desenho que fica no meio da base · porta e janelas: [x, y, largura, altura] · telhado: { a, b: de onde a onde vai; B: beira; cx, K, g: a empena } para a neve e as luzes de Natal
import { cercadoFechado } from './cercado.js';
import { arte, dados, telaDe } from './arte.js';
import { CORES_DA_PAREDE, CORES_DO_TELHADO } from '../../content/rua.js';

const grande = (nome, eixo, o = {}) => ({ q: arte(nome, { grande: true }), eixo, sombra: true, ...o });
const teto = (a, b, B, cx, K, g) => ({ a, b, B, cx, K, g });
const solto = (nome, o = {}) => ({ q: arte(nome), ...o });

// ---------- o portal das casas ----------
// um redemoinho de luz dentro do arco, com uma casinha que flutua: quem vê entende para onde ele leva
const VAO = { x: 29, y: 27, w: 37, h: 52 }; let GIRO = null;
function giro() {
  if (GIRO) return GIRO; const N = 16, W = VAO.w, H = VAO.h, cores = [[26, 58, 138], [38, 104, 196], [64, 168, 232], [142, 226, 250], [236, 252, 255]];
  return GIRO = Array.from({ length: N }, (_, q) => {
    const cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), im = new ImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x + 0.5 - W / 2, Y = y + 0.5 - 25, r = Math.hypot(X, Y * 0.8); if (y < 18 && Math.hypot(X, y - 18) > 18.4) continue;   // o alto é redondo
      const v = Math.sin(Math.atan2(Y * 0.8, X) * 2 + r * 0.42 - q / N * Math.PI * 2), k = Math.max(0, Math.min(4, Math.round(1.5 + v * 1.25 + (r < 7 ? 1.4 : 0) - (r > 19 ? 0.8 : 0)))); d.set([...cores[k], 255], (y * W + x) * 4);
    }
    cv.getContext('2d').putImageData(im, 0, 0); return cv;
  });
}
function casinhaDeLuz(c, x, y) {
  c.fillStyle = '#16305e'; for (let k = 0; k < 7; k++) c.fillRect(x - k - 1.5, y - 8.5 + k, k * 2 + 3, 1.5); c.fillRect(x - 5.5, y - 2.5, 11, 9);
  c.fillStyle = '#ff7a5e'; for (let k = 0; k < 6; k++) c.fillRect(x - k - 0.5, y - 7.5 + k, k * 2 + 1, 1); c.fillStyle = '#fff6dc'; c.fillRect(x - 4.5, y - 1.5, 9, 7); c.fillStyle = '#8a5230'; c.fillRect(x - 1.5, y + 1, 3, 4.5);
}
function portal(c, x, y, t) { const q = giro(); c.drawImage(q[Math.floor(t * 9) % q.length], x + VAO.x, y + VAO.y); casinhaDeLuz(c, x + 47.5, y + 50 + Math.round(Math.sin(t * 2) * 4) / 2); }

// ---------- a casa pintada de cada um ----------
const luz = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b, hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), tinge = (alvo, p, ref) => alvo.map(v => Math.max(0, Math.min(255, Math.round(v * luz(p) / ref))));
const ehTelha = ([r, g, b]) => b > r + 22 && b > g + 8 && b > 70, ehParede = ([r, g, b]) => r > 196 && g > 180 && b > 140 && r - b > 8 && r - b < 74;
const CASAS = new Map();
export function casaPintada(f) {
  const tam = Math.min(2, f.tam || 0), k = [f.parede, f.telhado, tam].join(); let d = CASAS.get(k); if (d) return d;
  const parede = hex(CORES_DA_PAREDE[f.parede][1]), telha = hex(CORES_DO_TELHADO[f.telhado][1]), D = dados(tam ? 'casona' : 'casinha', true), H = D.h / 2;
  const cv = telaDe(D, (p, x, y) => (y < (tam ? 84 : 92) && ehTelha(p) ? tinge(telha, p, 122) : ehParede(p) ? tinge(parede, p, 226) : p));
  if (tam > 1) { const c = cv.getContext('2d'); for (let q = 0; q < 9; q++) { const x = 26 + q * 16, y = 82 + (q % 2) * 2; c.fillStyle = '#2a1c33'; c.fillRect(x, y, 12, 3); c.fillStyle = ['#ff6a5e', '#ffd24a', '#5cc46e', '#5cb0ff'][q % 4]; for (let n = 0; n < 5; n++) c.fillRect(x + 1 + n, y + 2 + n * 2, 10 - n * 2, 2); } }   // a casa grande ganha bandeirinhas na beira do telhado
  d = tam ? { q: [cv], eixo: 45, porta: [39, 48, 12, 19], janelas: [[19, 48, 10, 8], [62, 48, 10, 8]], fumaca: [25, 0], telhado: teto(6, 84, 41, 45, 20, 19), sombra: true } : { q: [cv], eixo: 35, porta: [29, 48, 12, 19], janelas: [[17, 48, 8, 8], [46, 48, 8, 8]], telhado: teto(7, 64, 42, 35, 17, 28), sombra: true };
  if (H < 1) throw new Error('casa sem desenho'); CASAS.set(k, d); return d;
}

// o cercado da Berga: gramado, cerca atrás e cerca na frente, com um bicho no meio
function cercadinho() {
  const { fundo, frente } = cercadoFechado(100, 88, ['#8a9a3c', '#a6b84c', '#bccb62', '#8fa03e']), c = fundo.getContext('2d'); c.fillStyle = '#c4963c'; c.fillRect(66, 46, 20, 13); c.fillStyle = '#e6bf5a'; c.fillRect(66, 44, 20, 12); c.fillStyle = '#f4d982'; c.fillRect(68, 46, 8, 1); c.fillRect(74, 50, 9, 1);
  return { q: [Object.assign(fundo, { lw: 50, lh: 44 })], frente: Object.assign(frente, { lw: 50, lh: 44 }), fundo: true, bicho: ['trizo', 0.42, 0.72] };
}
export function criarCidade() {
  return {
    loja: grande('loja', 44, { porta: [34, 54, 21, 32], janelas: [[13, 56, 11, 18], [66, 56, 11, 18]], telhado: teto(2, 86, 36, 44, 4, 38) }),
    mercado: grande('mercado', 47, { porta: [36, 58, 21, 30], janelas: [[15, 58, 11, 11], [67, 58, 11, 11]], telhado: teto(2, 92, 38, 47, 4, 40) }),
    oficina: grande('oficina', 43, { porta: [32, 59, 22, 30], janelas: [], fumaca: [15, 1], telhado: teto(2, 85, 46, 43, 4, 41) }),
    atelie: grande('atelie', 45, { porta: [38, 69, 13, 20], janelas: [[16, 67, 7, 9], [65, 67, 7, 9], [41, 36, 9, 10]], telhado: teto(7, 81, 55, 45, 18, 20) }),
    moveis: grande('moveis', 44, { porta: [37, 69, 15, 20], janelas: [[65, 67, 7, 9], [40, 36, 8, 10]], telhado: teto(7, 81, 55, 44, 18, 20) }),
    farol: grande('farol', 32, { porta: [26, 121, 13, 19], janelas: [[24, 23, 17, 14]], clarao: [32, 30, 74, '255,214,120'] }),
    portico: { q: arte('portal', { grande: true }), eixo: 47.5, porta: [VAO.x, VAO.y + 4, VAO.w, 40], semVao: true, atras: portal, janelas: [[5, 33, 4, 5, 1], [86, 33, 4, 5, 1]], clarao: [47, 54, 58, '96,190,255'], sombra: false },
    fonte: { q: arte('fonte', { grande: true, corre: 'agua' }), ambiente: 'fonte' }, fontinha: { q: arte('fonte', { corre: 'agua' }), ambiente: 'fonte' },
    torre_azul: { q: arte('torre_azul', { grande: true }), sombra: true }, torre_vermelha: { q: arte('torre_vermelha', { grande: true }), sombra: true },
    // os portões da cidade: aberto, a folha fica sempre do lado de fora da muralha (norte, sul, leste e oeste iguais). sobe: quanto a folha do sul passa da linha do pilar
    portao_norte: grande('portao_norte', 32.5, { sombra: false }), portao_norte_f: grande('portao_norte_f', 33, { sombra: false, sobe: -3 }), portao_sul: grande('portao_sul', 33, { sombra: false, sobe: -12 }), portao_sul_f: grande('portao_sul_f', 33, { sombra: false, sobe: -3 }),
    portao_leste: grande('portao_leste', 7.5, { sombra: false }), portao_leste2: grande('portao_leste2', 7.5, { sombra: false }), portao_leste2_f: grande('portao_leste2_f', 7.5, { sombra: false, folhas: arte('portao_folha', { grande: true })[0] }),
    portao_oeste: grande('portao_oeste', 25.5, { sombra: false }), portao_oeste_f: grande('portao_oeste2_f', 7.5, { sombra: false }), portao_leste_f: grande('portao_leste2_f', 7.5, { sombra: false }), portao_oeste2: grande('portao_oeste2', 25.5, { sombra: false }), portao_oeste2_f: grande('portao_oeste2_f', 7.5, { sombra: false, folhas: arte('portao_folha', { grande: true })[0] }),
    // Vitral: medidas tiradas dos desenhos, em pontos da tela
    cristal_vitral: solto('cristal_vitral', { eixo: 35.5, sombra: true, porta: [28, 65, 15, 20], janelas: [], clarao: [35, 32, 92, '210,150,255'] }),
    vitral_rosacea: solto('vitral_rosacea', { eixo: 40, sombra: true, porta: [47, 64, 11, 17], janelas: [[42, 34, 18, 18]], clarao: [51, 43, 44, '255,150,220'] }), vitral_torre: solto('vitral_torre', { eixo: 32, sombra: true, porta: [27, 74, 12, 17], janelas: [[28, 44, 9, 12]] }),
    vitral_oficina: solto('vitral_oficina', { eixo: 40, sombra: true, porta: [22, 65, 17, 18], janelas: [[16, 30, 28, 26]], fumaca: [62, 2], clarao: [30, 43, 48, '255,170,80'] }), vitral_hera: solto('vitral_hera', { eixo: 32, sombra: true, porta: [19, 67, 11, 19], janelas: [[42, 60, 9, 12]] }),
    poste_violeta: solto('poste_violeta', { eixo: 6, janelas: [[11, 12, 6, 8]] }), fonte_vitral: solto('fonte_vitral', { ambiente: 'fonte' }), vagalume: solto('vagalume', { sobe: -8 }),
    naufragio: { q: arte('g_nau') },
    cercado_fora: cercadinho(), poste: solto('poste', { eixo: 4, janelas: [[10.5, 9, 4, 6]] }),
    ...Object.fromEntries('banco caixas barril poco placa placa_mare sino jardineira cerca_viva cerca vaso_flor vaso_bola carrinho mesinha banca canteiro mural'.split(' ').map(n => [n, solto(n)])),
  };
}
