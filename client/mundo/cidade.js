// As casas e os enfeites das cidades na tela (1.25). Desenho em cenario-dados.js; aqui ficam as medidas de cada casa e o que se mexe.
// eixo: a coluna do desenho que fica no meio da base · porta e janelas: [x, y, largura, altura] · telhado: { a, b: de onde a onde vai; B: beira; cx, K, g: a empena } para a neve e as luzes de Natal
import { cercadoFechado } from './cercado.js';
import { arte, dados, telaDe, larg, alto } from './arte.js';
import { CORES_DA_PAREDE, CORES_DO_TELHADO } from '../../content/rua.js';

const grande = (nome, eixo, o = {}) => ({ q: arte(nome, { grande: true }), eixo, sombra: true, ...o });
const teto = (a, b, B, cx, K, g) => ({ a, b, B, cx, K, g });
const solto = (nome, o = {}) => ({ q: arte(nome), ...o });
// 0.16.0: o mesmo poste, olhando para o outro lado
const virado = d => { const L = larg(d.q[0]); return { ...d, eixo: L - d.eixo, janelas: d.janelas.map(([x, y, w, h]) => [L - x - w, y, w, h]), q: d.q.map(s => { const v = Object.assign(document.createElement('canvas'), { width: s.width, height: s.height }), c = v.getContext('2d'); c.scale(-1, 1); c.drawImage(s, -s.width, 0); v.lw = larg(s); v.lh = alto(s); return v; }) }; };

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
  const cv = telaDe(D, (p, x, y) => (y < (tam ? 98 : 82) && ehTelha(p) ? tinge(telha, p, 112) : ehParede(p) ? tinge(parede, p, 228) : p));
  if (tam > 1) { const c = cv.getContext('2d'); for (let q = 0; q < 9; q++) { const x = 28 + q * 16, y = 101 + (q % 2) * 2; c.fillStyle = '#2a1c33'; c.fillRect(x, y, 12, 3); c.fillStyle = ['#ff6a5e', '#ffd24a', '#5cc46e', '#5cb0ff'][q % 4]; for (let n = 0; n < 5; n++) c.fillRect(x + 1 + n, y + 2 + n * 2, 10 - n * 2, 2); } }   // a casa grande ganha bandeirinhas na beira do telhado
  d = tam ? { q: [cv], eixo: 49, porta: [42, 62, 14, 25], janelas: [[17, 63, 9, 11], [71, 63, 9, 11], [45, 38, 9, 7]], vidros: [[45, 6, 8, 7]], fumaca: [79, 3], telhado: teto(1, 97, 49, 49, 22, 22), sombra: true }
    : { q: [cv], eixo: 40, porta: [33, 53, 14, 22], janelas: [[14, 53, 10, 8], [57, 53, 10, 8]], vidros: [[36, 4, 8, 9]], telhado: teto(1, 79, 41, 40, 41, 0), sombra: true };
  if (H < 1) throw new Error('casa sem desenho'); d.cores = [CORES_DA_PAREDE[f.parede][1], CORES_DO_TELHADO[f.telhado][1]]; CASAS.set(k, d); return d;
}

// o cercado da Berga: gramado, cerca atrás e cerca na frente, com um bicho no meio
function cercadinho() {
  const { fundo, frente } = cercadoFechado(100, 88, ['#8a9a3c', '#a6b84c', '#bccb62', '#8fa03e']), c = fundo.getContext('2d'); c.fillStyle = '#c4963c'; c.fillRect(66, 46, 20, 13); c.fillStyle = '#e6bf5a'; c.fillRect(66, 44, 20, 12); c.fillStyle = '#f4d982'; c.fillRect(68, 46, 8, 1); c.fillRect(74, 50, 9, 1);
  return { q: [Object.assign(fundo, { lw: 50, lh: 44 })], frente: Object.assign(frente, { lw: 50, lh: 44 }), fundo: true, bicho: ['trizo', 0.42, 0.72] };
}
// a lanterna de cada portão tem a cor da luz da região para onde ele leva
const LUZ_DO_PORTAO = { norte: [96, 224, 120], sul: [84, 176, 255], leste: [255, 206, 84], oeste: [255, 104, 78] };
function portao(l) {
  const alvo = LUZ_DO_PORTAO[l], cor = (p, x, y) => y > 15 && y < 37 && p[0] > 150 && p[0] - p[2] > 40 && (x < 38 || x > 188) ? alvo.map(v => Math.min(255, Math.round(v * luz(p) / 175 + (luz(p) > 215 ? 60 : 0)))) : p, arco = telaDe(dados('portao_arco'), cor), deitado = l === 'norte' || l === 'sul';
  return ['portao_' + l, { q: [deitado ? arco : telaDe(dados('portao_pilar'), (p, x, y) => cor(p, 0, y))], arco, corLuz: alvo.join(), janelas: deitado ? [[7, 8, 10, 9], [96, 8, 10, 9]] : [[7, 8, 10, 9]], vidros: deitado ? [[33, 23, 47, 24]] : [] }];
}
// tira faixas de uma peça alta demais para o tamanho das pessoas: linhas [de, até] que ficam
function fatias(nome, L) { const s = arte(nome)[0], h = L.reduce((n, [a, b]) => n + b - a, 0), v = Object.assign(document.createElement('canvas'), { width: s.width, height: h, lw: s.width / 2, lh: h / 2 }), c = v.getContext('2d'); let y = 0; for (const [a, b] of L) { c.drawImage(s, 0, a, s.width, b - a, 0, y, s.width, b - a); y += b - a; } return { q: [v] }; }
export function criarCidade() {
  return {
    // corLuz: a luz da casa, a mesma do vidro dela · vidros: o que é vidro e acende na própria cor (as cúpulas, o friso do farol)
    loja: grande('loja', 46.5, { porta: [40, 68, 13, 23], janelas: [[17, 65, 11, 12], [66, 65, 11, 12], [42, 40, 9, 10]], vidros: [[31, 5, 32, 26]], corLuz: '120,235,150', telhado: teto(1, 92, 55, 46, 28, 25) }),
    mercado: grande('mercado', 45.5, { porta: [39, 68, 13, 22], janelas: [[17, 64, 10, 13], [65, 64, 10, 13], [42, 40, 9, 9]], vidros: [[30, 5, 32, 26]], corLuz: '205,140,255', telhado: teto(1, 91, 55, 45, 28, 25) }),
    oficina: grande('oficina', 47, { porta: [40, 66, 11, 25], janelas: [[17, 64, 11, 13], [65, 64, 11, 13]], vidros: [[32, 5, 31, 26]], corLuz: '255,196,90', fumaca: [74, 10], telhado: teto(1, 93, 55, 47, 28, 25) }),
    atelie: grande('atelie', 47, { porta: [41, 65, 13, 26], janelas: [[17, 64, 11, 13], [65, 64, 11, 13]], vidros: [[31, 5, 32, 26]], corLuz: '255,140,200', telhado: teto(1, 93, 55, 47, 28, 25) }),
    moveis: grande('moveis', 41.5, { porta: [34, 69, 14, 23], janelas: [], vidros: [[31, 5, 21, 24]], corLuz: '90,235,220', telhado: teto(0, 83, 50, 41, 36, 27) }),
    farol: grande('farol', 27, { porta: [21, 166, 12, 17], janelas: [[12, 32, 30, 18]], vidros: [[8, 74, 37, 26], [6, 114, 39, 28]], clarao: [27, 40, 74, '255,214,120'] }),
    portico: { q: arte('portal', { grande: true }), eixo: 47.5, porta: [VAO.x, VAO.y + 4, VAO.w, 40], semVao: true, atras: portal, janelas: [[5, 33, 4, 5, 1], [86, 33, 4, 5, 1]], clarao: [47, 54, 58, '96,190,255'], sombra: false },
    fonte: { q: arte('fonte', { grande: true, corre: 'agua' }), ambiente: 'fonte' }, fontinha: { q: arte('fonte', { corre: 'agua' }), ambiente: 'fonte' },
    torre_azul: solto('torre_azul', { sombra: true, janelas: [[10.5, 2, 5, 5]], vidros: [[2, 26, 22, 7]] }), torre_vermelha: { q: arte('torre_vermelha', { grande: true }), sombra: true },
    // os portões da cidade: um arco ao norte e ao sul, dois pilares a leste e a oeste. Não têm folhas: a passagem está sempre livre
    ...Object.fromEntries(Object.keys(LUZ_DO_PORTAO).map(portao)),
    moinho: solto('moinho', { eixo: 25, pas: { q: arte('moinho_pas')[0], x: 25, y: 44, cx: 43.5, cy: 44 } }),
    // Vitral: medidas tiradas dos desenhos, em pontos da tela
    cristal_vitral: solto('cristal_vitral', { eixo: 35.5, sombra: true, porta: [28, 65, 15, 20], janelas: [], clarao: [35, 32, 92, '210,150,255'] }),
    vitral_rosacea: solto('vitral_rosacea', { eixo: 40, sombra: true, porta: [47, 64, 11, 17], janelas: [[42, 34, 18, 18]], clarao: [51, 43, 44, '255,150,220'] }), vitral_torre: solto('vitral_torre', { eixo: 32, sombra: true, porta: [27, 74, 12, 17], janelas: [[28, 44, 9, 12]] }),
    vitral_oficina: solto('vitral_oficina', { eixo: 40, sombra: true, porta: [22, 65, 17, 18], janelas: [[16, 30, 28, 26]], fumaca: [62, 2], clarao: [30, 43, 48, '255,170,80'] }), vitral_hera: solto('vitral_hera', { eixo: 32, sombra: true, porta: [19, 67, 11, 19], janelas: [[42, 60, 9, 12]] }),
    poste_violeta: solto('poste_violeta', { eixo: 6, janelas: [[11, 12, 6, 8]] }), poste_violeta_e: virado(solto('poste_violeta', { eixo: 6, janelas: [[11, 12, 6, 8]] })), fonte_vitral: solto('fonte_vitral', { ambiente: 'fonte' }), vagalume: solto('vagalume', { sobe: -8 }),
    naufragio: { q: arte('g_nau') },
    cercado_fora: cercadinho(), poste: solto('poste', { eixo: 4, janelas: [[11, 14, 7.5, 7]] }), poste_e: virado(solto('poste', { eixo: 4, janelas: [[11, 14, 7.5, 7]] })),
    // os bancos têm o tamanho de três pessoas; a mesa redonda e os quatro banquinhos dela, o de quem senta
    banco: fatias('banco', [[0, 12], [23, 51], [60, 72]]), banco_costas: fatias('banco_costas', [[0, 11], [23, 38], [49, 60]]), mesa_redonda: { ...fatias('mesa_redonda', [[0, 38], [50, 58]]), janelas: [[12, 3, 6, 8]] },
    ...Object.fromEntries(['norte', 'sul', 'leste', 'oeste'].map(l => ['banquinho_' + l, solto('banquinho_redondo')])),
    ...Object.fromEntries('caixas barril poco placa placa_mare sino jardineira cerca_viva cerca vaso_flor vaso_bola carrinho mesinha banca canteiro mural'.split(' ').map(n => [n, solto(n)])),
  };
}
