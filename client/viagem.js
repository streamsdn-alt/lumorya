// A travessia de barco entre as ilhas (1.16). Quem decide se o barco sai é a Sessao (pedido `navegar`); aqui é só a cena, em três tempos:
// o embarque (o lumeiro e o líder do time andam pelo cais, pulam para o telhado da cabine e de lá para o convés, por cima do Seu Quirino), a travessia (o Vaga-lume balança nas ondas,
// com espuma na proa e rastro; nuvens, gaivotas e criaturas de água pulando ao longe; o céu é o da hora do jogo: dia, entardecer ou noite estrelada)
// e a chegada (a ilha de destino, que surgiu pequena no horizonte, toma a tela; o cais chega e sobe a faixa com o nome da ilha).
// Quem viaja é o que a Sessao decidiu: se o time vai junto, o líder embarca e fica na proa; se o time fica guardado na ilha (recomeço por ilha),
// o líder acompanha o lumeiro até a ponta do cais e fica lá, aos pulinhos, vendo o barco sair; e o líder que estava guardado na outra ilha espera no cais de chegada.
// A primeira viagem é mais longa; as seguintes, mais curtas. Um toque pula a cena. A cena é desenhada indo para a direita; na volta, a tela é espelhada.
import { J, $, faixa } from './jogo.js';
import { tocar } from './audio.js';
import { zerarVivo } from './mundo/vivo.js';
import { MAPAS, REGIAO } from '../content/regioes.js';
import { conversar } from './conversa.js';
import { horaDoJogo } from '../engine/jogador.js';
import { calmo } from './batalha/efeitos.js';
import { Grade, P, L, R, E, pintar } from './sprites/pixel.js';
import { folhaPessoa, desenharPessoa, visualTreinador, quadroAndando, quadroParado, Q } from './sprites/pessoas.js';
import { desenharCriatura, temSprite } from './sprites/criaturas.js';

const T = 16, VEL = { primeira: 110, repetida: 190 };   // VEL: pixels por segundo da água junto do barco, em velocidade de cruzeiro (a viagem curta corre mais)
// as três etapas, em segundos (embarque, travessia, chegada), e o véu escuro que abre e fecha a cena
export const ETAPAS = { primeira: [2.4, 4.2, 1.6], repetida: [1.1, 2, 1.1], abre: 0.4, fecha: 0.5 };
const NADADORES = ['gotal', 'polpim', 'foquim', 'cavalim'];   // quem pula no caminho: uns de perto, na frente do barco, outros ao longe
let V = null, casco = null, grupo = null, solto = null;
const h = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const lim = v => Math.max(0, Math.min(1, v));
const rgb = k => [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16)), css = v => `rgb(${v[0] | 0},${v[1] | 0},${v[2] | 0})`, entre = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// cores do céu e do mar, de cima para baixo, em três horas: dia, entardecer (ou amanhecer) e noite
const CEU = [['#3f9fea', '#62b8f5', '#8dd0fb', '#b6e4fd', '#dcf4ff'], ['#2e3180', '#6b4596', '#bd5488', '#f2855c', '#ffc76e'], ['#060920', '#0a1030', '#101a46', '#17265c', '#223a78']].map(l => l.map(rgb));
const MAR = [['#3a97dc', '#2f84cc', '#2672b8', '#1f61a4', '#1a528e'], ['#d98a72', '#9a5f92', '#5a4588', '#3a3070', '#2a2458'], ['#1c3876', '#142c62', '#0e2150', '#0a1940', '#071232']].map(l => l.map(rgb));
const ESPUMA = ['#eaf6ff', '#ffe2cf', '#9fb6e8'].map(rgb), NUVEM = [['#ffffff', '#ffc9b0', '#33427c'].map(rgb), ['#cfe6f8', '#c97a9c', '#1f2a58'].map(rgb)];

export async function viajar(p) {
  const de = J.jogador.mapa, antes = J.jogador.time[0], r = await J.pedir('navegar', []);
  if (!r.ok) return conversar(p, [r.motivo]);
  tocar('aviso'); J.rota = null; J.eu.andando = false; J.selvagens = []; J.fichas = [];
  const app = $('#app'), [e, mar, ch] = r.primeira ? ETAPAS.primeira : ETAPAS.repetida, nome = r.nome || MAPAS[r.mapa].nome, sub = r.primeira ? 'Terra nova à vista!' : REGIAO[MAPAS[r.mapa].cidade].nome;
  app.classList.add('viajando'); $('#acao').hidden = true; if (!r.conquistas) $('#faixa').hidden = true;   // o HUD some (menos a faixa); uma conquista que veio com o pedido fica à vista
  const nadam = NADADORES.filter(sp => temSprite(sp, 0)), n = Math.min(nadam.length, r.primeira ? 4 : 2), bicho = m => m && m.hp > 0 && temSprite(m.sp, m.est) ? { sp: m.sp, est: m.est, shiny: !!m.shiny } : null;
  const junto = !!antes && J.jogador.time.some(m => m.id === antes.id), la = J.jogador.time[0];   // junto: o líder veio com o lumeiro · la: quem lidera o time na ilha de chegada
  await new Promise(fim => {
    V = J.viagem = { t: 0, de, para: r.mapa, ida: r.mapa !== 'ilha1', primeira: !!r.primeira, nome, sub, e, mar, ch, dur: e + mar + ch, fim, dito: r.conquistas ? 1 : 0, quieto: calmo(), passoT: 0,
      lider: junto ? bicho(antes) : null, fica: junto ? null : bicho(antes), espera: junto ? null : bicho(la), folha: folhaPessoa(visualTreinador(J.eu.visual)), nilo: folhaPessoa(MAPAS[de].porto.barqueiro.visual),
      pulos: Array.from({ length: n }, (_, i) => ({ sp: nadam[i % nadam.length], t0: e + (r.primeira ? 0.5 + i * 0.85 : 0.15 + i * 0.7), perto: !r.primeira || i % 2 === 0, x: r.primeira ? [0.8, 0.07, 0.2, 0.93][i] : [0.79, 0.2][i] })) };
    J.modo = 'viagem';
  });
  V = J.viagem = null; zerarVivo(); app.classList.remove('viajando');
  const c = MAPAS[r.mapa].porto.chegada; J.chegar(c.x * T, c.y * T); J.eu.dir = 0; J.carencia = 2; J.modo = 'mundo'; J.perto = undefined;
  faixa(nome, sub); J.faixaT = 4;
  if (J.aoMudar) J.aoMudar();
  return r;
}
export const emViagem = () => !!V;
export function pularViagem() { if (V && V.t > 0.6 && V.t < V.dur - ETAPAS.fecha) V.t = V.dur - ETAPAS.fecha; }

// ---------- os desenhos ----------
// O Vaga-lume de perto, com a proa para a direita: casco de madeira com a borda vermelha, cabine na popa, mastro, vela grande e bujarrona.
function barco() {
  if (casco) return casco; const g = new Grade(150, 112), liso = cor => ({ cor, liso: true });
  g.f(P([[6, 78], [18, 81], [116, 81], [134, 76], [147, 68], [143, 82], [133, 96], [118, 105], [28, 105], [14, 97], [8, 87]]), 'h');
  for (const y of [88, 95]) g.t(L(11 + (y - 88) * 0.6, y, 139 - (y - 88) * 0.9, y - 2, 1), -1, 'h');                       // tábuas
  g.t(P([[26, 100], [124, 100], [118, 105], [28, 105]]), -1, 'h').t(L(8, 83, 132, 84, 1), 1, 'h');                         // o fundo na sombra, um fio de luz sob a borda
  g.f(L(6, 79, 18, 82, 2.6), 'c').f(R(18, 81, 98, 3), 'c').f(L(116, 82.5, 134, 77.5, 2.8), 'c').f(L(134, 77.5, 147, 69.5, 2.8), 'c');   // a borda vermelha
  g.f(R(124, 87, 6, 2), 'y').f(R(126, 85, 2, 6), 'y').f(R(125, 86, 4, 4), 'y');                                             // a estrela da proa
  g.f(R(78, 4, 4, 77), 'm').t(R(81, 4, 1, 77), -1, 'm').f(R(28, 50, 50, 2), 'm');                                           // o mastro e a retranca
  g.f(P([[76, 8], [76, 50], [30, 50]]), 'v').t(L(76, 22, 62, 50, 1), -1, 'v').t(L(76, 36, 46, 50, 1), -1, 'v').t(P([[76, 8], [76, 50], [71, 50], [71, 14]]), 1, 'v');   // a vela grande
  g.f(P([[84, 9], [141, 63], [86, 52]]), 'v').t(L(85, 24, 113, 57, 1), -1, 'v').t(L(85, 38, 99, 55, 1), -1, 'v').t(P([[84, 9], [90, 15], [90, 53], [86, 52]]), 1, 'v');   // a bujarrona
  g.f(R(22, 58, 34, 23), 'p').t(R(51, 58, 5, 23), -1, 'p').f(R(19, 53, 40, 6), 'm').t(R(19, 57, 40, 2), -1, 'm');           // a cabine e o telhado
  g.f(R(27, 63, 9, 9), 'j').f(R(40, 63, 9, 9), 'j').t(R(27, 63, 9, 2), 1, 'j').t(R(40, 63, 9, 2), 1, 'j').f(R(31, 63, 1, 9), 'm').f(R(44, 63, 1, 9), 'm');   // as janelas
  g.f(E(24.5, 76, 3.5, 3.5), 'c').f(E(24.5, 76, 1.5, 1.5), 'p');                                                            // a boia
  g.f(R(12, 69, 1, 10), 'm').f(R(9, 63, 7, 1), 'm').f(R(10, 64, 5, 5), 'y');                                                 // o lampião da popa
  const px = pintar(g, { h: '#b8733f', m: '#6b4428', v: '#fbf7ea', p: '#f1e4c8', j: '#9fd8f0', c: liso('#e2553d'), y: liso('#ffc93c') });
  casco = Object.assign(document.createElement('canvas'), { width: 150, height: 112 }); casco.getContext('2d').putImageData(new ImageData(px, 150, 112), 0, 0); return casco;
}
const GW = 190, GH = 130, GX = 20, GY = 14;   // a tela auxiliar do barco com quem está a bordo: o casco fica em (GX, GY)
const aux = (cv, w, hh) => { cv ||= document.createElement('canvas'); if (cv.width !== w * 2 || cv.height !== hh * 2) { cv.width = w * 2; cv.height = hh * 2; } const x = cv.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = false; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, hh); return cv; };
// a luz da hora por cima de um desenho pronto (só onde há desenho): alaranjada no entardecer, azul-escura à noite
const tingir = (x, w, hh, Z) => { x.globalCompositeOperation = 'source-atop'; if (Z.tarde > 0.02) { x.globalAlpha = 0.22 * Z.tarde; x.fillStyle = '#ff9a5a'; x.fillRect(0, 0, w, hh); } if (Z.noite > 0.02) { x.globalAlpha = 0.42 * Z.noite; x.fillStyle = '#0e1240'; x.fillRect(0, 0, w, hh); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; };
const linha = (c, x0, y0, x1, y1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); };
const disco = (c, x, y, r, k, a) => { if (r <= 0 || a <= 0) return; c.globalAlpha = Math.min(1, a); c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.globalAlpha = 1; };
// uma gaivota: três quadros de asa (para cima, reta, para baixo)
function gaivota(c, x, y, q, k, grande) {
  x = Math.round(x); y = Math.round(y); c.fillStyle = k; const a = q === 0 ? -1 : q === 2 ? 1 : 0, n = grande ? 4 : 3;
  c.fillRect(x - 1, y, 3, 1); if (grande) c.fillRect(x - 1, y + 1, 2, 1);
  for (let i = 1; i <= n; i++) { const d = Math.round(a * i * (grande ? 0.75 : 0.7)); c.fillRect(x - 1 - i, y + d, 1, 1); c.fillRect(x + 1 + i, y + d, 1, 1); }
}
function nuvem(c, x, y, w, k1, k2) {
  x = Math.round(x); c.fillStyle = k1; c.fillRect(x + Math.round(w * 0.32), y - 6, Math.round(w * 0.3), 2); c.fillRect(x + Math.round(w * 0.18), y - 4, Math.round(w * 0.56), 2); c.fillRect(x + Math.round(w * 0.06), y - 2, Math.round(w * 0.86), 2); c.fillRect(x, y, w, 3);
  c.fillStyle = k2; c.fillRect(x + 2, y + 3, w - 4, 1); c.fillRect(x + Math.round(w * 0.5), y - 1, Math.round(w * 0.36), 1);
}
// uma faixa de mar com a beira de cima ondulada. i de n: as de trás são baixas e lentas; as da frente, altas e rápidas (paralaxe)
function onda(c, vw, y, alt, r, i, rol, tempo, kBase, kCrista, passo) {
  const amp = 0.6 + 3 * Math.pow(r, 1.3), lam = 7 + 20 * r, par = 0.1 + 0.9 * Math.pow(r, 1.2), A = Math.ceil(amp * 1.5);
  const d = x => Math.round(Math.sin((x + rol * par + i * 37) / lam) * amp + Math.sin((x * 0.6 + rol * par * 0.4 + tempo * 14 * par + i * 11) / (lam * 0.45)) * amp * 0.45);
  c.fillStyle = kBase; c.fillRect(0, y + A, vw, alt + 4); for (let x = 0; x < vw; x += passo) { const o = d(x); c.fillRect(x, y + o, passo, A - o + 1); }
  c.fillStyle = kCrista; for (let x = 0; x < vw; x += passo) { const o = d(x); if (o < -amp * 0.35) c.fillRect(x, y + o, passo, r > 0.6 && o < -amp * 0.8 ? 2 : 1); }
  for (let k = 0; k < 5 + Math.round(r * 7); k++) { const span = vw + 40, x = Math.round((((h(i * 7 + k, 3) * span - rol * par) % span) + span) % span) - 20; c.fillRect(x, y + A + 2 + Math.floor(h(i * 7 + k, 4) * Math.max(1, alt - 4)), 3 + Math.floor(h(i * 7 + k, 5) * (4 + 8 * r)), 1); }   // riscos de espuma
}
// uma montanha em triângulo com a ponta de outra cor (neve, lava)
function monte(c, cx, base, meia, alt, k, kPonta, ponta) {
  for (let i = -meia; i <= meia; i++) { const a = Math.round((1 - Math.abs(i) / (meia + 1)) * alt), p = Math.max(0, Math.round(a - alt * (1 - ponta))); if (a <= 0) continue; c.fillStyle = k; c.fillRect(cx + i, base - a, 1, a); if (p > 0) { c.fillStyle = kPonta; c.fillRect(cx + i, base - a, 1, p + (i & 1)); } }
}
// Uma ilha vista do mar. k = o tamanho: 0,1 é um risco no horizonte, 1 é a ilha de perto. Ao longe, as cores se desmancham na bruma.
// Ilha do Farol: morros verdes, o pico nevado, o vulcão e as casas da vila. Ilha do Vitral: falésias de areia com mato em cima, o farol e as turbinas de vento.
function ilha(c, id, cx, base, k, tempo, Z) {
  const w = Math.max(6, Math.round(220 * k)), alt = 60 * k, x0 = Math.round(cx - w / 2), tom = s => Z.amb(entre(rgb(s), Z.bruma, (1 - k) * 0.5));
  if (id === 'ilha1') {
    monte(c, x0 + Math.round(w * 0.3), base, Math.round(w * 0.15), Math.round(alt * 1.2), tom('#8793ab'), tom('#f4f8ff'), 0.3);
    const vx = x0 + Math.round(w * 0.72), va = Math.round(alt * 0.98); monte(c, vx, base, Math.round(w * 0.16), va, tom('#8a5a48'), tom('#ff8a3d'), 0.14);
    if (k > 0.3) { c.fillStyle = tom('#c9c2cc'); for (let i = 0; i < 4; i++) { const f = (tempo * 0.35 + i / 4) % 1; c.globalAlpha = (1 - f) * 0.8; c.fillRect(vx - 1 + Math.round(Math.sin(f * 5 + i) * 2 + f * 5 * k), base - va - 2 - Math.round(f * 16 * k), Math.max(1, Math.round(3 * k * (0.6 + f))), Math.max(1, Math.round(2 * k * (0.6 + f)))); } c.globalAlpha = 1; }   // a fumaça do vulcão
    const kG = tom('#5fae58'), kM = tom('#3f8a52'), kA = tom('#ecd9a0'), ar = Math.max(1, Math.round(3 * k));
    for (let i = 0; i < w; i++) { const r = i / w, a = Math.round(Math.pow(Math.sin(r * Math.PI), 0.6) * alt * (0.5 + 0.16 * Math.sin(r * 9 + 1) + 0.08 * Math.sin(r * 23))); c.fillStyle = kG; c.fillRect(x0 + i, base - a, 1, a); if (k > 0.25 && (i % 5 < 3) && a > ar + 2) { c.fillStyle = kM; c.fillRect(x0 + i, base - a - (i % 5 === 1 ? 2 : 1), 1, 3); } c.fillStyle = kA; c.fillRect(x0 + i, base - Math.min(a, ar), 1, Math.min(a, ar)); }
    if (k > 0.5) for (let i = 0; i < 3; i++) { const hx = x0 + Math.round(w * (0.46 + i * 0.055)), hy = base - ar - Math.round(4 * k) - (i === 1 ? 2 : 0), s = Math.round(5 * k); c.fillStyle = tom('#f1e4c8'); c.fillRect(hx, hy, s, Math.round(4 * k)); c.fillStyle = tom('#c2553f'); c.fillRect(hx - 1, hy - Math.round(2 * k), s + 2, Math.round(2 * k)); if (Z.noite > 0.3) { c.fillStyle = '#ffd98a'; c.fillRect(hx + 1, hy + 1, Math.max(1, s - 3), Math.max(1, Math.round(2 * k))); } }   // as casas da vila, de janela acesa à noite
    return;
  }
  const kS = tom('#e0b86a'), kE = tom('#c2954a'), kV = tom('#3fa35a'), cols = [];
  for (let i = 0; i < w; i++) { const r = i / w, a = Math.round(Math.min(1, Math.sin(r * Math.PI) * 2.4) * alt * (0.42 + 0.07 * Math.sin(r * 11 + 2) + (r > 0.45 ? 0.15 : 0))), v = Math.max(1, Math.round(a * 0.26)); cols.push(a); c.fillStyle = kS; c.fillRect(x0 + i, base - a, 1, a); if (k > 0.4 && a > 8) { c.fillStyle = kE; c.fillRect(x0 + i, base - Math.round(a * 0.45) + (i % 7 < 3 ? 1 : 0), 1, 1); if (i % 9 === 0) c.fillRect(x0 + i, base - Math.round(a * 0.7), 1, Math.round(a * 0.3)); } c.fillStyle = kV; c.fillRect(x0 + i, base - a, 1, v); }
  const em = r => base - (cols[Math.min(w - 1, Math.round(w * r))] || 0), fx = x0 + Math.round(w * 0.2), fb = em(0.2), tw = Math.max(2, Math.round(7 * k)), th = Math.max(4, Math.round(40 * k));
  c.fillStyle = tom('#f8f4ea'); c.fillRect(fx, fb - th, tw, th); c.fillStyle = tom('#e2553d'); c.fillRect(fx, fb - Math.round(th * 0.78), tw, Math.max(1, Math.round(th * 0.16))); c.fillRect(fx, fb - Math.round(th * 0.4), tw, Math.max(1, Math.round(th * 0.16)));   // o farol
  c.fillStyle = tom('#3a3550'); c.fillRect(fx - 1, fb - th - Math.max(1, Math.round(5 * k)), tw + 2, Math.max(1, Math.round(5 * k))); c.fillStyle = Z.noite > 0.3 || k < 0.3 ? '#ffe9a0' : tom('#ffd24a'); c.fillRect(fx, fb - th - Math.max(1, Math.round(4 * k)), tw, Math.max(1, Math.round(3 * k)));
  if (Z.noite > 0.3) { const pisca = 0.5 + 0.5 * Math.sin(tempo * 2.4); disco(c, fx + tw / 2, fb - th - 2 * k, 4 + 9 * k * pisca, '#ffe9a0', 0.16 * Z.noite); disco(c, fx + tw / 2, fb - th - 2 * k, 2 + 4 * k * pisca, '#fff6d0', 0.3 * Z.noite); }   // a luz do farol, à noite
  for (const [r, f] of [[0.62, 0], [0.74, 1.3], [0.86, 2.4]]) {   // as turbinas de vento
    const px = x0 + Math.round(w * r), pb = em(r), ph = Math.max(3, Math.round(30 * k)); c.fillStyle = tom('#e6ebf0'); c.fillRect(px, pb - ph, Math.max(1, Math.round(2 * k)), ph);
    if (k > 0.3) { c.fillStyle = tom('#fbfdff'); for (let b = 0; b < 3; b++) { const ang = tempo * 2.2 + f + b * 2.0944; linha(c, px, pb - ph, px + Math.cos(ang) * 10 * k, pb - ph + Math.sin(ang) * 10 * k); } }
  }
}
// o cais: tábuas em cima de estacas, com um lampião na ponta
function cais(c, x0, x1, y, fundo, esq, Z) {   // esq: a ponta do cais é a da esquerda
  const ponta = Math.round(esq ? x0 : x1), d = esq ? 1 : -1; x0 = Math.round(Math.max(-8, x0)); x1 = Math.round(Math.min(c.canvas.width / Math.abs(c.getTransform().a) + 8, x1)); if (x1 - x0 < 2) return;
  c.fillStyle = Z.amb(rgb('#6b4428')); for (let x = ponta + (esq ? 3 : -5); x > x0 - 4 && x < x1 + 4; x += 22 * d) c.fillRect(x, y + 3, 3, fundo - y);
  c.fillStyle = Z.amb(rgb('#8a5a3a')); c.fillRect(x0, y + 3, x1 - x0, 2); c.fillStyle = Z.amb(rgb('#c89a62')); c.fillRect(x0, y, x1 - x0, 3);
  c.fillStyle = Z.amb(rgb('#a67a48')); for (let x = ponta; x > x0 - 8 && x < x1 + 8; x += 8 * d) c.fillRect(x, y, 1, 3);
  const lx = ponta + (esq ? 5 : -7); c.fillStyle = Z.amb(rgb('#4a3a34')); c.fillRect(lx, y - 20, 2, 20); c.fillRect(lx - 2, y - 22, 6, 2); c.fillStyle = Z.noite > 0.3 ? '#ffe9a0' : Z.amb(rgb('#ffd24a')); c.fillRect(lx - 1, y - 20, 4, 4);
  if (Z.noite > 0.3) { disco(c, lx + 1, y - 18, 13, '#ffd98a', 0.14 * Z.noite); disco(c, lx + 1, y - 18, 7, '#ffe9a0', 0.22 * Z.noite); }
}
// distância andada (em segundos de cruzeiro) e velocidade (0 a 1) de um barco que arranca, navega e freia
const perfil = (x, D, a, b) => x <= 0 ? [0, 0] : x < a ? [x * x / (2 * a), x / a] : x < D - b ? [x - a / 2, 1] : x < D ? [D - b - a / 2 + (x - D + b) - (x - D + b) * (x - D + b) / (2 * b), (D - x) / b] : [D - a / 2 - b / 2, 0];

export function desenharViagem(c, vw, vh, dt, tempo) {
  if (!V) return; V.t += dt; const t = V.t;
  c.save();
  try { if (!V.ida) { c.translate(vw, 0); c.scale(-1, 1); } cena(c, vw, vh, t, tempo); } catch (erro) { V.t = Math.max(V.t, V.dur - ETAPAS.fecha); }   // um erro no desenho nunca prende o jogador no mar: a cena fecha e ele chega
  c.restore(); c.globalAlpha = 1;
  // abre e fecha no escuro
  const veu = t < ETAPAS.abre ? 1 - t / ETAPAS.abre : t > V.dur - ETAPAS.fecha ? Math.min(1, (t - (V.dur - ETAPAS.fecha)) / (ETAPAS.fecha - 0.1)) : 0; if (veu > 0) { c.fillStyle = `rgba(20,13,31,${veu.toFixed(3)})`; c.fillRect(0, 0, vw, vh); }
  // a faixa: para onde se vai, na saída; o nome da ilha, na chegada
  const f = $('#faixa');
  if (t > 0.5 && !V.dito) { V.dito = 1; faixa((V.ida ? 'Rumo à ' : 'De volta à ') + V.nome, 'A bordo do Vaga-lume'); }
  if (V.dito === 1 && t > V.e + 1.5 && t < V.dur - V.ch) { V.dito = 2; f.hidden = true; }
  if (V.dito < 3 && t >= V.dur - V.ch + 0.2 && t < V.dur - ETAPAS.fecha) { V.dito = 3; f.hidden = true; void f.offsetWidth; faixa(V.nome, V.sub); tocar('aviso'); }
  if (t >= V.dur) { const fim = V.fim; V.fim = () => {}; fim(); }
}
function cena(c, vw, vh, t, tempo) {
  const hz = Math.round(vh * (vh > vw ? 0.55 : 0.46)), wl = hz + Math.round(Math.min((vh - hz) * 0.36, 76)), passo = J.leve ? 4 : 2, quieto = V.quieto, pri = V.primeira, bx = Math.round(vw / 2 - 75), by = wl - 96;
  // ---- a hora: 0 = dia, 1 = entardecer ou amanhecer, 2 = noite
  const hora = J.hora ?? horaDoJogo(), dn = Math.min(hora, 1 - hora), fase = dn >= 0.36 ? 0 : dn >= 0.27 ? (0.36 - dn) / 0.09 : dn >= 0.19 ? 1 + (0.27 - dn) / 0.08 : 2, tarde = fase <= 1 ? fase : 2 - fase, noite = Math.max(0, fase - 1);
  const tres = (a, b, d) => fase <= 1 ? entre(a, b, fase) : entre(b, d, fase - 1), ceu = CEU[0].map((v, i) => tres(v, CEU[1][i], CEU[2][i])), mar = MAR[0].map((v, i) => tres(v, MAR[1][i], MAR[2][i]));
  const Z = { tarde, noite, bruma: ceu[4], amb: v => css(entre(entre(v, [255, 154, 90], 0.22 * tarde), [14, 18, 64], 0.52 * noite)) }, espuma = tres(...ESPUMA), kEsp = css(espuma);
  const degrau = (l, f) => { const i = Math.min(3, Math.floor(f * 4)); return entre(l[i], l[i + 1], f * 4 - i); };
  // ---- o movimento: o barco arranca no fim do embarque e para no cais de chegada
  const tP = V.e - 0.3, tF = V.dur - 0.7, D = tF - tP, ac = Math.min(1, D * 0.3), fr = Math.min(1.3, D * 0.35), [and, vel] = perfil(t - tP, D, ac, fr), vc = pri ? VEL.primeira : VEL.repetida, total = D - ac / 2 - fr / 2, rol = and * vc, falta = total * vc - rol, q = and / total;   // q: quanto do caminho já foi (0 a 1)
  // ---- céu em degraus, estrelas, sol ou lua
  for (let b = 0; b < 14; b++) { c.fillStyle = css(degrau(ceu, b / 13)); c.fillRect(0, Math.round(hz * b / 14), vw, Math.ceil(hz / 14) + 1); }
  if (noite > 0.02) {
    for (let i = 0; i < 54; i++) { const sx = Math.floor(h(i, 21) * vw), sy = Math.floor(h(i, 22) * (hz - 8)), pisca = 0.55 + 0.45 * Math.sin(tempo * (1.5 + h(i, 23) * 2) + i); c.globalAlpha = noite * pisca * (1 - sy / hz * 0.5); c.fillStyle = i % 5 ? '#fff' : '#bfd4ff'; c.fillRect(sx, sy, 1, 1); if (i % 9 === 0) { c.fillRect(sx - 1, sy, 3, 1); c.fillRect(sx, sy - 1, 1, 3); } }
    const ec = t - (V.e + (pri ? 1.7 : 0.6)); if (!quieto && ec > 0 && ec < 0.55) { c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { c.globalAlpha = noite * (1 - i / 9) * (1 - ec / 0.55); c.fillRect(Math.round(vw * 0.3 + ec * 150 - i * 2.2), Math.round(hz * 0.12 + ec * 70 - i), i ? 1 : 2, i ? 1 : 2); } }   // uma estrela cadente
    c.globalAlpha = 1;
  }
  const fs = (hora - 0.25) / 0.5, sx = Math.round(vw * (0.14 + 0.72 * lim(fs))), sy = Math.round(hz - Math.sin(Math.PI * lim(fs)) * hz * 0.78 + 3);
  if (fase < 1.9 && fs > -0.08 && fs < 1.08) { const k = css(entre([255, 246, 201], [255, 176, 86], tarde)), a = 1 - noite; disco(c, sx, sy, 17, k, 0.14 * a); disco(c, sx, sy, 13, k, 0.22 * a); disco(c, sx, sy, 9, k, a); }
  const fl = ((hora + 0.25) % 1) / 0.5, lx = Math.round(vw * (0.14 + 0.72 * lim(fl))), ly = Math.round(hz - Math.sin(Math.PI * lim(fl)) * hz * 0.7 - 8);
  if (noite > 0.05 && fl < 1) { disco(c, lx, ly, 15, '#dfe8ff', 0.1 * noite); c.globalAlpha = noite; c.fillStyle = '#f4f1d8'; for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y <= 64 && (x - 4) * (x - 4) + (y + 2) * (y + 2) > 56) c.fillRect(lx + x, ly + y, 1, 1); c.globalAlpha = 1; }   // a lua minguante
  // ---- nuvens em duas camadas e as gaivotas de longe (de dia)
  const k1 = css(tres(...NUVEM[0])), k2 = css(tres(...NUVEM[1]));
  for (let i = 0; i < 7; i++) { const perto = i >= 4, w = perto ? 34 + Math.floor(h(i, 31) * 24) : 14 + Math.floor(h(i, 31) * 14), span = vw + 90, x = ((h(i, 32) * span - rol * (perto ? 0.08 : 0.03) - tempo * (perto ? 3 : 1.4)) % span + span) % span - 60; c.globalAlpha = perto ? 1 : 0.8; nuvem(c, x, Math.round(hz * (perto ? 0.1 + h(i, 33) * 0.34 : 0.56 + h(i, 33) * 0.3)), w, k1, k2); }
  c.globalAlpha = 1 - noite; if (noite < 0.9) for (let i = 0; i < (pri ? 4 : 3); i++) { const span = vw + 60, x = ((h(i, 41) * span - rol * 0.12 + tempo * (5 + i * 2)) % span + span) % span - 30; gaivota(c, x, hz * (0.3 + h(i, 42) * 0.4) + Math.sin(tempo * 1.3 + i * 2) * 4, Math.floor(tempo * 5 + i * 1.3) % 3, Z.amb([255, 255, 255]), false); }
  c.globalAlpha = 1;
  // ---- o mar de trás, as ilhas no horizonte e quem pula ao longe
  const nT = 4, nF = 4, n = nT + nF, ys = []; for (let i = 0; i < nT; i++) ys.push(hz + Math.round((wl - 2 - hz) * Math.pow(i / nT, 1.2))); for (let i = 0; i < nF; i++) ys.push(wl - 2 + Math.round((vh - wl + 2) * Math.pow(i / nF, 1.15))); ys.push(vh);
  // o reflexo do sol ou da lua desce pelo mar, em riscos que tremem e se abrem para a frente
  const temSol = fase < 1.9 && fs > -0.08 && fs < 1.08, rx = noite > 0.5 ? lx : sx, kRef = noite > 0.5 ? '#dfe8ff' : css(entre([255, 246, 201], [255, 190, 110], tarde));
  const reflexo = (y0, y1) => { if (!temSol && noite <= 0.5) return; c.fillStyle = kRef; for (let y = y0 + ((y0 - hz) % 4 ? 4 - (y0 - hz) % 4 : 0); y < y1; y += 4) { const f = (y - hz) / (vh - hz), w = Math.round(9 + f * 26 + Math.sin(tempo * 3 + y * 0.9) * (2 + f * 5)); c.globalAlpha = (noite > 0.5 ? 0.32 : 0.46) * (1 - f * 0.75); c.fillRect(rx - w + Math.round(Math.sin(tempo * 2 + y * 0.5) * (2 + f * 6)), y, Math.round(w * (0.6 + 0.4 * Math.sin(y * 1.7 + tempo * 4))) * 2, 1); } c.globalAlpha = 1; };
  const faixaDeMar = i => { const r = i / (n - 1), base = degrau(mar, r); onda(c, vw, ys[i], ys[i + 1] - ys[i], r, i, rol, tempo, css(base), css(entre(base, espuma, 0.38 + 0.22 * r)), passo); reflexo(ys[i] + 3, ys[i + 1] + 2); };
  c.fillStyle = css(mar[0]); c.fillRect(0, hz, vw, vh - hz); faixaDeMar(0);
  if (q < 0.5) ilha(c, V.de, vw * 0.24 - q * 2.2 * (vw * 0.24 + 120), hz + 3 + Math.round(8 * (1 - 0.35 * lim(q * 2.5))), 1 - 0.35 * lim(q * 2.5), tempo, Z);                // a ilha de onde se saiu fica para trás
  const ta = V.e + V.mar * (pri ? 0.3 : 0.1), qd = lim((t - ta) / (tF - ta)), kd = 0.1 + 0.9 * Math.pow(qd, 2);
  if (t > ta) { c.globalAlpha = lim((t - ta) / 0.4); ilha(c, V.para, vw * (0.9 - 0.1 * qd), hz + 2 + Math.round(8 * kd), kd, tempo, Z); c.globalAlpha = 1; }   // a de chegada surge pequena e cresce
  faixaDeMar(1); faixaDeMar(2);
  // quem pula: sai da água, faz o arco de focinho para cima e mergulha de focinho para baixo; a faixa de mar da frente esconde o resto
  const pular = perto => { for (const p of V.pulos) {
    if (p.perto !== perto) continue; const dura = perto ? 1 : 0.8, u = (t - p.t0) / dura; if (u < -0.05 || u > 1.4) continue;
    const y0 = ys[perto ? 6 : 3] + 1, x0 = vw * p.x - (perto ? 22 : 0), anda = perto ? 44 : 22, alt = perto ? 36 : 18, lado = perto ? 72 : 40, m = perto ? 1 : 0.5;
    if (u > 0 && u < 1) {
      solto = aux(solto, lado, lado); const x = solto.getContext('2d'); desenharCriatura(x, { sp: p.sp, est: 0, shiny: false }, lado / 2, lado - (perto ? 10 : 7), tempo, m, 1, null); tingir(x, lado, lado, Z);
      c.save(); c.beginPath(); c.rect(0, 0, vw, y0); c.clip(); c.translate(Math.round(x0 + anda * u), Math.round(y0 + 12 * m - Math.sin(u * Math.PI) * (alt + 12 * m))); c.rotate(-Math.cos(u * Math.PI) * 0.55); c.drawImage(solto, -lado / 2, -lado / 2, lado, lado); c.restore();
    }
    c.fillStyle = kEsp; for (const [f, ex] of [[u / 0.45, x0], [(u - 0.92) / 0.45, x0 + anda]]) if (f > 0 && f < 1) {   // os respingos da saída e do mergulho
      for (let k = 0; k < (perto ? 9 : 6); k++) { const s = perto && k % 2 ? 2 : 1; c.fillRect(Math.round(ex + (k - (perto ? 4 : 2.5)) * (perto ? 4 : 3) * (0.4 + f)), Math.round(y0 - Math.sin(f * Math.PI) * (4 + (k % 3) * 3) * (perto ? 2 : 1)), s, s + (k % 2 ? 0 : 1)); }
      c.fillRect(Math.round(ex - 4 - (perto ? 16 : 8) * f), y0 + 1, perto ? 6 : 3, 1); c.fillRect(Math.round(ex + 2 + (perto ? 16 : 8) * f), y0 + 1, perto ? 6 : 3, 1);
    }
  } };
  pular(false);
  faixaDeMar(3);
  // ---- o cais de saída (fica para trás) e o de chegada (vem pela frente). No embarque o barco aparece um pouco à direita, para o cais caber na tela
  const cy = wl - 22, e = lim(t / V.e), rec = lim((t - tP) / 1.4), folga = Math.max(0, Math.min(40, vw - 151 - bx)), bxa = bx + Math.round(folga * (1 - rec * rec * (3 - 2 * rec)));
  if (rol < vw + 60) cais(c, -8, bx + folga + 10 - rol, cy, wl + 8, false, Z);
  if (falta < vw) cais(c, bx + 146 + falta, vw + 8, cy, wl + 8, true, Z);
  // o embarque de cada um: anda pelo cais até a ponta, pula para o telhado da cabine e, de lá, para o lugar dele no convés. Coordenadas do casco (o convés fica em y = 80)
  const embarca = (an, p, q, xf, yf) => {
    if (e < p[0]) { const f = lim((e - an[0]) / (an[1] - an[0])); return { x: an[2] + (2 - an[2]) * f, y: 74, andou: f > 0 && f < 1 ? (2 - an[2]) * f : null, bordo: false }; }
    if (e < p[1]) { const g = (e - p[0]) / (p[1] - p[0]); return { x: 2 + 34 * g, y: 74 - 21 * g - Math.sin(g * Math.PI) * 10, pulo: true, bordo: true }; }
    if (e < q[0]) return { x: 36, y: 53, bordo: true };
    if (e < q[1]) { const g = (e - q[0]) / (q[1] - q[0]); return { x: 36 + (xf - 36) * g, y: 53 + (yf - 53) * g - Math.sin(g * Math.PI) * 22, pulo: true, bordo: true }; }
    return { x: xf, y: yf, bordo: true, lugar: true };
  };
  const festa = d => { const a = t - ta - 0.25 - d, b = t - tF - d; return pri && a > 0 && a < 0.8 ? Math.abs(Math.sin(a / 0.8 * 6.2832)) * 5 : b > 0 && b < 0.5 ? Math.sin(b / 0.5 * Math.PI) * 4 : 0; };   // dois pulinhos quando a ilha aparece, um na chegada
  const eu = pri ? embarca([0.05, 0.32, -52], [0.32, 0.47], [0.5, 0.7], 108, 80) : embarca([0, 0.15, -14], [0.15, 0.4], [0.42, 0.72], 108, 80), tq = eu.andou != null ? quadroAndando(eu.andou) : eu.pulo ? 1 : eu.lugar ? quadroParado(tempo, 0, false) : Q.PARADO;
  const li = pri ? embarca([0.05, 0.45, -80], [0.52, 0.66], [0.7, 0.88], 128, 79) : embarca([0, 0.35, -42], [0.38, 0.6], [0.62, 0.9], 128, 79);
  if (V.fica && rol < vw + 60) {   // o líder que fica: vai até perto da ponta do cais e se despede aos pulinhos
    const an = pri ? [0.05, 0.45, -80] : [0, 0.35, -42], f = lim((e - an[0]) / (an[1] - an[0])), x = an[2] + (-14 - an[2]) * f, pulinho = f >= 1 ? Math.abs(Math.sin(tempo * 7)) * (t > tP ? 5 : 2) : 0;
    solto = aux(solto, 40, 40); const sx2 = solto.getContext('2d'); desenharCriatura(sx2, V.fica, 20, 34, tempo, 0.5, 1, f > 0 && f < 1 ? x - an[2] : null); tingir(sx2, 40, 40, Z); c.drawImage(solto, Math.round(bx + folga + x - rol) - 20, cy - 34 - Math.round(pulinho), 40, 40);
  }
  if (V.espera && falta < vw) { solto = aux(solto, 40, 40); const sx2 = solto.getContext('2d'); desenharCriatura(sx2, V.espera, 20, 34, tempo, 0.5, -1, null); tingir(sx2, 40, 40, Z); c.drawImage(solto, Math.round(bx + 146 + falta + 18) - 20, cy - 34 - Math.round(Math.abs(Math.sin(tempo * 7)) * (falta < 90 ? 5 : 2)), 40, 40); }   // o líder guardado na ilha de chegada espera no cais
  if (eu.lugar) eu.y -= festa(0); if (li.lugar) li.y -= festa(0.12) + (vel > 0.5 ? Math.max(0, Math.sin(tempo * 3.1)) * 1.5 : 0);
  if (eu.andou != null && tempo - V.passoT > 0.27) { V.passoT = tempo; tocar('passo_madeira', { vol: 0.5 }); }
  const pouso = (eu.bordo && !eu.pulo ? 1 : 0) + (eu.lugar ? 1 : 0); if (pouso > (V.pouso || 0)) { V.pouso = pouso; tocar('passo_madeira', { vol: 0.9, tom: pouso === 1 ? 1.1 : 0.8 }); }   // o pouso no telhado e o pouso no convés
  if (V.lider && !li.bordo) { solto = aux(solto, 40, 40); const x = solto.getContext('2d'); desenharCriatura(x, V.lider, 20, 34, tempo, 0.5, 1, li.andou); tingir(x, 40, 40, Z); c.drawImage(solto, Math.round(bxa + li.x) - 20, cy - 34, 40, 40); }
  if (!eu.bordo) { solto = aux(solto, 40, 40); const x = solto.getContext('2d'); desenharPessoa(x, V.folha, 20, 36, 2, tq); tingir(x, 40, 40, Z); c.drawImage(solto, Math.round(bxa + eu.x) - 20, cy - 36, 40, 40); }
  // ---- o Vaga-lume com quem está a bordo: balança e inclina com a marola (mais em movimento, quase nada atracado)
  grupo = aux(grupo, GW, GH); const g = grupo.getContext('2d'); g.drawImage(barco(), GX, GY);
  g.fillStyle = '#e2553d'; for (let i = 0; i < 11; i++) g.fillRect(GX + 78 - i, GY + 3 + Math.round(Math.sin(tempo * (5 + vel * 5) - i * 0.7) * (0.4 + i * 0.16) + i * 0.25 * (1 - vel)), 1, 5 - (i > 8 ? 1 : 0));   // a bandeira no topo do mastro
  desenharPessoa(g, V.nilo, GX + 66, GY + 80, t < V.e - 0.4 ? 1 : 2, quadroParado(tempo, 3, false));
  if (eu.bordo) desenharPessoa(g, V.folha, GX + Math.round(eu.x), GY + Math.round(eu.y), 2, tq);
  if (V.lider && li.bordo) desenharCriatura(g, V.lider, GX + Math.round(li.x), GY + Math.round(li.y), tempo, 0.5, 1, null);
  if (noite > 0.5) { g.fillStyle = '#6a5a4a'; g.fillRect(GX + 46, GY + 49, 5, 4); g.fillStyle = '#f4f6f8'; g.fillRect(GX + 45, GY + 48, 5, 3); g.fillRect(GX + 49, GY + 47, 2, 2); g.fillStyle = '#ffb04a'; g.fillRect(GX + 51, GY + 48, 1, 1); }   // à noite a gaivota dorme no telhado da cabine
  tingir(g, GW, GH, Z);
  const mexe = (0.2 + 0.8 * vel) * (quieto ? 0.4 : 1), sobe = Math.round(Math.sin(tempo * 2.1) * 2.4 * mexe), incl = (Math.sin(tempo * 1.55 + 0.7) * 0.04 - (t > tP && t < tP + ac ? 0.03 * Math.sin((t - tP) / ac * Math.PI) : 0)) * mexe;
  c.save(); c.translate(bxa + 75, wl + sobe); c.rotate(incl); c.drawImage(grupo, -75 - GX, -96 - GY, GW, GH);
  if (noite > 0.05) { c.fillStyle = '#ffd98a'; c.globalAlpha = 0.85 * noite; c.fillRect(-75 + 27, -96 + 63, 4, 9); c.fillRect(-75 + 32, -96 + 63, 4, 9); c.fillRect(-75 + 40, -96 + 63, 4, 9); c.fillRect(-75 + 45, -96 + 63, 4, 9); c.fillStyle = '#fff3c4'; c.fillRect(-75 + 10, -96 + 64, 5, 5); disco(c, -75 + 12.5, -96 + 66.5, 16, '#ffd98a', 0.14 * noite); disco(c, -75 + 12.5, -96 + 66.5, 8, '#ffe9a0', 0.24 * noite); }   // janelas e lampião acesos
  c.restore();
  if (noite <= 0.5) gaivota(c, bxa + 58 + Math.sin(tempo * 0.7) * 34, by - 8 + Math.sin(tempo * 1.3) * 7 + sobe, Math.floor(tempo * 6) % 3, Z.amb([255, 255, 255]), true);   // de dia, a gaivota do barco acompanha o mastro
  // ---- o mar da frente cobre o fundo do casco; a espuma da proa e o rastro ficam por cima da primeira faixa
  faixaDeMar(4);
  if (vel > 0.03) {
    c.fillStyle = kEsp; const nE = quieto ? 5 : 11, nR = quieto ? 8 : 16;
    for (let i = 0; i < nE; i++) { const f = (tempo * 2.3 + i / nE + h(i, 51)) % 1; c.globalAlpha = vel * (1 - f * 0.6); c.fillRect(Math.round(bxa + 142 - f * (30 + h(i, 52) * 22)), Math.round(wl + sobe - 1 - Math.sin(f * Math.PI) * (6 + h(i, 53) * 10) * vel), f < 0.6 ? 2 : 1, f < 0.6 ? 2 : 1); }   // a espuma que a proa levanta
    for (let x = bxa + 16; x < bxa + 136; x += 5) { c.globalAlpha = vel * 0.8; c.fillRect(x + Math.round((tempo * 30) % 5) * -1 + 4, wl + sobe + Math.round(Math.sin(x * 0.3 + tempo * 6)), 3, 1); }                                                                    // a linha d'água correndo no casco
    for (let i = 0; i < nR; i++) { const f = (tempo * 0.8 + i / nR) % 1, lado = i % 2 ? 1 : -1; c.globalAlpha = vel * (1 - f); c.fillRect(Math.round(bxa + 12 - f * 120), Math.round(wl + 2 + lado * f * 7 + Math.sin(tempo * 4 + i) * 0.8), Math.round(9 - f * 5), f < 0.3 ? 2 : 1); }                      // o rastro, que abre para trás
    c.globalAlpha = 1;
  }
  faixaDeMar(5); pular(true); for (let i = 6; i < n; i++) faixaDeMar(i);
}
