// Segredos da lanterna (0.31.0): as peças que guardam uma lembrança, o feixe de quem aponta e a pequena cena que acorda.
// Quem decide se a luz é a certa é a Sessao (apontarLuz). Aqui só se desenha: as lembranças são feitas de luz, na cor do vidro.
import { J, faixa } from '../jogo.js';
import { tocar, grito } from '../audio.js';
import { arte, larg, alto, pinta } from './arte.js';
import { cone } from './feixe.js';
import { painel } from '../batalha/fluxo.js';
import { spriteCriatura, TAM, PES } from '../sprites/criaturas.js';
import { folhaPessoa, pose, quadroAndando, quadroParado, PW, PH, Q } from '../sprites/pessoas.js';
import { LEMBRANCAS, LEMBRANCA, LEMBRANCA_REGRA, vidrosDe, aDois } from '../../content/lembrancas.js';
import { LUZES } from '../../content/dados.js';
import { ESPECIES } from '../../content/especies.js';
import { MORADORES } from '../../content/moradores.js';
import { el, elIcone } from '../ui.js';

const T = 16, VIAGEM = 0.55, ABRE = 0.9, CENA = 7.2, MIUDO = 'ezuvi';
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), rgba = (c, a) => `rgba(${c.map(Math.round).join(',')},${Math.max(0, Math.min(1, a)).toFixed(3)})`, claro = (c, k) => c.map(v => v + (255 - v) * k);
const COR = Object.fromEntries(Object.entries(LUZES).map(([k, L]) => [k, claro(hex(L.cor), 0.25)]));
const espera = s => new Promise(r => setTimeout(r, s * 1000)), lim = v => Math.max(0, Math.min(1, v)), liso = v => { v = lim(v); return v * v * (3 - 2 * v); }, vai = (a, b, k) => a + (b - a) * k;
const achada = id => !!(J.jogador.lembrancas || {})[id], daqui = m => m.sala ? [] : m.lembrancasAqui ||= LEMBRANCAS.filter(L => L.mapa === m.id);
// o que está aceso agora: raios { id, v, luz, de: [x, y], t0, certo }, luzes que esperam um par { id: { luz: { ate, t0 } } } e a cena { id, t0 }
let raios = [], esperando = {}, cena = null;
const acordada = L => achada(L.id) && !(cena && cena.id === L.id && J.tempo < cena.t0);
const esperaDe = (id, luz) => { const q = (esperando[id] || {})[luz]; return q && q.ate > J.tempo ? q : null; };

// ---------- figuras feitas de luz ----------
// o desenho de sempre, só que na cor da lembrança: os escuros ficam na cor do vidro e os claros quase brancos
const FEITAS = new Map();
function deLuz(chave, cor, w, h, fonte) {
  const k = chave + cor.join(); let cv = FEITAS.get(k); if (cv) return cv; if (FEITAS.size > 160) FEITAS.clear();
  cv = Object.assign(document.createElement('canvas'), { width: w, height: h }); const c = cv.getContext('2d', { willReadFrequently: true }); fonte(c); const im = c.getImageData(0, 0, w, h), d = im.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255, q = 0.55 + l * 0.65; for (let n = 0; n < 3; n++) d[i + n] = Math.min(255, cor[n] * q + 235 * l * l * 0.6); }
  c.putImageData(im, 0, 0); FEITAS.set(k, cv); return cv;
}
// uma criatura de luz com os pés em (x, y): anda (segundos andando ou null), lado (-1 esquerda, 1 direita, 0 de frente), dorme
function bicho(S, sp, x, y, o = {}) {
  const q = o.anda != null ? 0 : o.dorme ? 0 : Math.floor(S.t * 6 + x) & 7, passo = o.anda != null ? Math.floor(o.anda * 7) & 3 : null, v = o.lado ? 'L' : 'F', s = spriteCriatura(sp, 0, false, q, passo, v), im = o.vivo ? s : deLuz([sp, q, passo, v].join(), S.cor, TAM, TAM, c => c.drawImage(s, 0, 0)), n = TAM / 2, pulo = o.pulo || 0;
  S.out.push({ y, desenha: (c, ox, oy) => { const X = Math.round(x + ox), Y = Math.round(y + oy - pulo - (o.sobe || 0)); c.save(); c.globalAlpha = o.vivo ? 1 : S.a * (o.a ?? 0.85); if (o.vivo) { c.fillStyle = 'rgba(20,10,40,.25)'; c.fillRect(X - 6, Math.round(y + oy) - 2, 12, 3); } c.translate(X, Y); if (o.lado > 0) c.scale(-1, 1); c.drawImage(im, -n / 2, -n + PES / 2, n, n); c.restore(); if (o.dorme) sono(c, X + 7, Y - 14, S.t + x, S.a); } });
}
function pessoa(S, visual, x, y, dir, quadro, o = {}) {
  const f = pose(folhaPessoa(visual), quadro, dir), im = deLuz('p' + visual.cabelo + visual.roupa + quadro + '.' + dir, S.cor2 && o.cor2 ? S.cor2 : S.cor, PW, PH, c => c.drawImage(f, quadro * PW, dir * PH, PW, PH, 0, 0, PW, PH));
  S.out.push({ y, desenha: (c, ox, oy) => { c.save(); c.globalAlpha = S.a * 0.85; c.drawImage(im, Math.round(x + ox) - PW / 4, Math.round(y + oy) - PH / 2 + 1 - (o.sobe || 0), PW / 2, PH / 2); c.restore(); } });
}
function sono(c, x, y, t, a) { for (let i = 0; i < 2; i++) { const f = (t * 0.45 + i / 2) % 1, X = Math.round(x + f * 6), Y = Math.round(y - f * 12); c.globalAlpha = a * Math.sin(f * Math.PI); c.fillStyle = '#fff'; c.fillRect(X, Y, 4, 1); c.fillRect(X + 2, Y + 1, 1, 1); c.fillRect(X + 1, Y + 2, 1, 1); c.fillRect(X, Y + 3, 4, 1); } c.globalAlpha = 1; }
const ponto = (c, x, y, cor, a, n = 1) => { c.globalAlpha = lim(a); c.fillStyle = cor; c.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, n, n); c.globalAlpha = 1; };
const brilho = (c, x, y, a, centro, volta) => { ponto(c, x - 1, y - 1, centro, a, 2); for (const [dx, dy] of [[-2.5, -0.5], [1.5, -0.5], [-0.5, -2.5], [-0.5, 1.5]]) ponto(c, x + dx, y + dy, volta, a * 0.75, 1); };   // uma luzinha redonda: o centro e quatro pontas
const coracao = (c, x, y, cor, a) => { x = Math.round(x); y = Math.round(y); c.globalAlpha = lim(a); c.fillStyle = cor; for (const q of [[-3, 0, 2, 1], [1, 0, 2, 1], [-4, 1, 8, 2], [-3, 3, 6, 1], [-2, 4, 4, 1], [-1, 5, 2, 1]]) c.fillRect(x + q[0], y + q[1], q[2], q[3]); c.globalAlpha = 1; };
const ar = (S, y, fn) => S.out.push({ y, desenha: (c, ox, oy) => { c.save(); fn(c, S.x + ox, S.y + oy); c.restore(); } });
const pessoas = { ferreiro: { pele: '#8a5a3a', cabelo: '#3a2a2a', roupa: '#a8743a', calca: '#4a3a2a', corpo: 'largo', roupaTipo: 'macacao', barba: true }, guarda: { pele: '#c98a5e', cabelo: '#8a8f99', roupa: '#5a5f88', calca: '#3a3a5a', roupaTipo: 'manto', cachecol: true, chapeuTipo: 'touca', chapeu: '#5a5f88', barba: true }, menina: { pele: '#c98a5e', cabelo: '#2a1c33', cabeloTipo: 'rabo', roupa: '#8f7ad8', calca: '#4a3a7a', corpo: 'pequeno' }, menino: { pele: '#e9b48a', cabelo: '#7a5a3a', roupa: '#5a78c8', calca: '#3a3a5a', corpo: 'pequeno' }, irma: { pele: '#fbe0c8', cabelo: '#c98a4a', cabeloTipo: 'longo', roupa: '#d88a4a', calca: '#6a4a3a', roupaTipo: 'vestido' } };
const CHAPEU = [[-22, 0], [-9, 2], [-7, -9], [0, -13], [7, -9], [9, 2], [22, 0]], BICHO = [[-7, 24], [-9, 15], [-5, 8], [5, 8], [9, 15], [7, 24]];

// ---------- as cenas ----------
// S: { x, y: pé da peça na tela do mundo, t: segundos desde que acordou, a: 0 a 1, cor, out }. Uma ideia diferente para cada lugar
const CENAS = {
  campo(S) {   // os vaga-lumes sobem do trigo e abrem o caminho; o pequeno acorda e vai atrás
    const { t } = S, anda = t - 2.6, k = liso(anda / 3.8), x = S.x + vai(24, -84, k), y = S.y + vai(12, -8, k) + Math.sin(k * 6) * 3; bicho(S, MIUDO, x, y, anda < 0 ? { dorme: true } : { anda, lado: -1 });
    for (let i = 0; i < 18; i++) { const f = i / 18, a = f * 19 + t * 1.3, vem = liso(t / 1.6 - f * 0.5), sai = liso((anda + 0.6) / 3 - f * 0.3), X = S.x + vai(Math.cos(a) * 30, -20 - f * 74 + Math.sin(a) * 5, sai), Y = S.y + vai(-24 * vem + Math.sin(a) * 15, -16 + Math.sin(a * 1.7) * 7, sai); S.out.push({ y: S.y + 14, desenha: (c, ox, oy) => { const b = S.a * (0.55 + 0.45 * Math.sin(t * 5 + i * 2)); brilho(c, X + ox, Y + oy, b, '#fffbe0', '#ffd23c'); } }); }
  },
  bosque(S) {   // chove do lado de fora; dentro do abrigo, ninguém se molha
    const q = S.livre; bicho(S, 'nubru', S.x + q * 40, S.y + 10, { dorme: true, lado: -q }); bicho(S, MIUDO, S.x + q * 26, S.y + 13, { dorme: true }); bicho(S, 'glyvu', S.x + q * 15, S.y + 9, { dorme: true, lado: q });
    ar(S, S.y + 20, (c, X, Y) => { for (let i = 0; i < 26; i++) { const f = (S.t * 0.9 + i * 0.377) % 1, x = -58 + (i * 41) % 116, para = Math.abs(x) < 46 ? 0.3 : 1; if (f > para) { if (para < 1 && f < para + 0.12) { ponto(c, X + x - 1, Y - 74 + para * 92, '#eafff0', S.a * 0.7); ponto(c, X + x + 2, Y - 74 + para * 92, '#eafff0', S.a * 0.7); } continue; } c.globalAlpha = S.a * 0.6; c.fillStyle = rgba(claro(S.cor, 0.5), 1); c.fillRect(Math.round(X + x), Math.round(Y - 74 + f * 92), 1, 4); } });
  },
  lago(S) {   // o barco volta a boiar: o moço em pé e o pequeno no chapéu dele
    const s = arte('vigia0')[0], im = deLuz('vigia0', S.cor, s.width, s.height, c => c.drawImage(s, 0, 0)), b = S.boia; S.out.push({ y: S.y - 2, desenha: (c, ox, oy) => { c.globalAlpha = S.a * 0.9; c.drawImage(im, Math.round(S.x + ox - 21 - s.width / 4), Math.round(S.y + oy - 13 - s.height / 2 + b), s.width / 2, s.height / 2); c.globalAlpha = 1; } });
    bicho(S, MIUDO, S.x - 21, S.y - 2, { sobe: 41 - b, dorme: S.t < 3.4 });
    ar(S, -1e8, (c, X, Y) => { for (let i = 0; i < 9; i++) { const f = (S.t * 0.3 + i / 9) % 1, w = 14 + f * 40; c.globalAlpha = S.a * 0.5 * Math.sin(f * Math.PI); c.fillStyle = i % 2 ? '#d8f0ff' : rgba(S.cor, 1); c.fillRect(Math.round(X - w + (i * 29) % 18 - 9), Math.round(Y - 6 + f * 22), Math.round(w * 2), 1); } });
  },
  vulcao(S) {   // três batidas na bigorna e o som pequeno no fim
    const f = (S.t % 1.1) / 1.1, bate = S.t < 4.4 && f < 0.2; pessoa(S, pessoas.ferreiro, S.x + 48, S.y + 7, 1, f > 0.55 && S.t < 4.4 ? Q.ACAO : Q.PARADO); const pula = S.t > 4.6 ? Math.abs(Math.sin((S.t - 4.6) * 6)) * 4 : 0; bicho(S, MIUDO, S.x + 26, S.y + 16, { pulo: pula });
    if (bate && S.batida !== Math.floor(S.t / 1.1)) { cena.batida = Math.floor(S.t / 1.1); tocar('aviso', { tom: 0.8, vol: 0.35 }); } if (S.t > 4.6 && !cena.sino) { cena.sino = true; tocar('aviso', { tom: 1.9, vol: 0.7 }); }
    ar(S, S.y + 22, (c, X, Y) => { if (S.t < 4.5) for (let i = 0; i < 9; i++) { const a = -0.3 - i * 0.32, d = f * (16 + (i * 7) % 11); ponto(c, X + 25 + Math.cos(a) * d, Y - 14 + Math.sin(a) * d + f * f * 14, i % 2 ? '#ffd24a' : '#ff7a3d', S.a * (1 - f) * 1.4, 1.5); } else for (let i = 0; i < 3; i++) { const q = (S.t * 0.9 + i / 3) % 1; c.globalAlpha = S.a * (1 - q) * 0.8; c.strokeStyle = '#ffe9a0'; c.lineWidth = 1; c.beginPath(); c.arc(X + 26, Y + 2, 5 + q * 17, 0, 7); c.stroke(); } });
  },
  canion(S) {   // as figuras saem da pintura e dão a volta no jarro; a última é a menor
    ['tobrun', 'mulbi', 'duxi', 'nhoko', 'hargo', MIUDO].forEach((sp, i) => { const a = S.t * 0.75 - i * 0.62 + 1.4, q = liso(S.t * 0.8 - i * 0.18), dx = -Math.sin(a), pula = Math.abs(Math.sin(S.t * 6 + i)) * 2; bicho(S, sp, S.x + Math.cos(a) * 46 * q, S.y - 6 + Math.sin(a) * 20 * q, { anda: S.t + i * 0.2, lado: dx > 0 ? 1 : -1, pulo: pula, a: 0.9 * q }); });
    ar(S, S.y - 30, (c, X, Y) => { for (let i = 0; i < 14; i++) { const f = (S.t * 0.25 + i / 14) % 1; ponto(c, X - 30 + (i * 37) % 60, Y - 14 - f * 50, rgba(claro(S.cor, 0.4), 1), S.a * Math.sin(f * Math.PI), 1.5); } });
  },
  pico(S) {   // a aurora desce e as pegadas aparecem, uma por uma, na neve
    ar(S, S.y - 20, (c, X, Y) => { for (const [fita, sobe, passo] of [[0, 0, 0], [1, 15, 2.4]]) for (let i = 0; i < 40; i++) { const u = i / 39, w = Math.sin(u * 6 + S.t * 0.8 + passo) * 7 + Math.sin(u * 13 - S.t + passo) * 2, h = (17 + Math.sin(u * 17 + S.t * 1.5 + passo) * 6) * Math.sin(u * Math.PI) * liso(S.t / 1.4 - u * 0.4), v = fita ? 1 - u : u, cor = [vai(20, 150, v), vai(215, 70, v), vai(160, 245, v)]; if (h < 2) continue; for (let n = 0; n < 5; n++) { c.globalAlpha = S.a * [0.97, 0.9, 0.76, 0.52, 0.25][n]; c.fillStyle = n ? rgba(cor, 1) : rgba(claro(cor, 0.55), 1); c.fillRect(X - 60 + i * 3 + (fita ? 10 : -10), Math.round(Y - 58 - sobe + w - h * (n + 1) / 5), 3, h / 5 + 0.05); } } });
    const anda = S.t - 2.2, k = liso(anda / 4.4), rota = u => [S.x + 16 + u * 52, S.y + 16 + u * 30 + Math.sin(u * 9) * 3], [x, y] = rota(k); bicho(S, MIUDO, x, y, anda < 0 ? { lado: -1 } : { anda, lado: 1 });
    ar(S, -1e8, (c, X, Y) => { for (let i = 0; i < 12; i++) { const u = i / 12; if (u > k) break; const p = rota(u), d = i % 2 ? 3 : -2; c.globalAlpha = S.a * 0.75; c.fillStyle = '#7fb4dc'; c.fillRect(Math.round(X + p[0] - S.x + d), Math.round(Y + p[1] - S.y - 1), 2, 2); } });
  },
  ruinas(S) {   // os desenhos saem da página e as crianças de antes olham
    pessoa(S, pessoas.menina, S.x - 29, S.y + 13, 5, quadroParado(S.t, 1)); pessoa(S, pessoas.menino, S.x + 29, S.y + 13, 4, quadroParado(S.t, 3)); bicho(S, MIUDO, S.x, S.y + 20, { pulo: S.t > 3 ? Math.abs(Math.sin(S.t * 5)) * 3 : 0 });
    ar(S, S.y + 2, (c, X, Y) => { const risco = (L, x, y, k, cor) => { c.globalAlpha = S.a * lim(k * 3); for (const [q, w] of [['#4a2a78', 3], [cor, 1.3]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); L.forEach(([a, b], i) => i ? c.lineTo(X + x + a, Y + y + b) : c.moveTo(X + x + a, Y + y + b)); c.stroke(); } }, sobe = i => liso((S.t - 0.4 - i * 0.7) / 1.4), bal = i => Math.sin(S.t * 1.6 + i * 2) * 2;
      let k = sobe(0); risco([[-14, 4], [-7, 5], [-6, -4], [0, -7], [6, -4], [7, 5], [14, 4], [7, 7], [-7, 7], [-14, 4]], -34 * k, -30 - 14 * k + bal(0), k, '#ffd9f4'); k = sobe(1); risco([[-11, 0], [11, 0], [7, 7], [-7, 7], [-11, 0], [0, 0], [0, -14], [9, -3], [0, -3]], 0, -34 - 28 * k + bal(1), k, '#bfe0ff'); k = sobe(2); risco(Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 9; return [Math.cos(a) * r, Math.sin(a) * r]; }), 34 * k, -30 - 14 * k + bal(2), k, '#fff0a8'); });
  },
  ruinas2(S) {   // as estrelas sobem do poço e se arrumam: primeiro o chapéu, depois quem dormia nele
    bicho(S, MIUDO, S.x - 33, S.y + 10, { lado: 1 }); const P = [...CHAPEU, ...BICHO, [-3, 15], [3, 15]];
    ar(S, S.y + 4, (c, X, Y) => { const lugar = i => { const k = liso((S.t - i * 0.12) / 2.2), g = S.t * 0.8 + i * 2.1; return [X + vai(Math.cos(g) * 14, P[i][0] * 1.5, k), Y - 36 + vai(Math.sin(g) * 4, -34 + P[i][1] * 1.15, k)]; }, liga = (a, b, t0) => { const k = lim((S.t - t0) * 1.4); if (k <= 0) return; c.globalAlpha = S.a * k; for (const [cor, w] of [['#3a2a78', 3], ['#ffe28a', 1.2]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); for (let i = a; i < b; i++) { const [x, y] = lugar(i); if (i === a) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); } }; liga(0, CHAPEU.length, 3); liga(CHAPEU.length, P.length - 2, 3.9);
      for (let i = 0; i < P.length; i++) { const [x, y] = lugar(i), b = S.a * (0.75 + 0.25 * Math.sin(S.t * 4 + i * 1.7)); brilho(c, x, y, b, '#fffbe0', '#ffd23c'); } });
  },
  fenda(S) {   // o jardim floresce e, desta vez, ele sai de verdade
    const t = S.t - 1.6, k = liso(t / 1.8), chega = t > 1.9, y = S.y + vai(-22, 14, k), x = S.x + vai(11, S.livre * 36, liso(t / 1.2)); if (t > 0) bicho(S, MIUDO, x, y, { vivo: true, anda: chega ? null : t, pulo: chega && t < 4 ? Math.abs(Math.sin((t - 1.9) * 5.4)) * 5 : 0 }); if (chega && !cena.oi) { cena.oi = true; grito(MIUDO, 0, { vol: 0.7 }); }
    ar(S, S.y + 24, (c, X, Y) => { for (let i = 0; i < 30; i++) { const f = (S.t * 0.22 + i * 0.137) % 1; ponto(c, X - 34 + (i * 47) % 68 + Math.sin(S.t + i) * 4, Y - 14 - f * 70, i % 3 ? '#d9b0ff' : '#ffe08a', S.a * Math.sin(f * Math.PI), i % 4 ? 1 : 2); } if (chega) for (let i = 0; i < 2; i++) { const f = lim((t - 1.9 - i * 0.5) / 1.6); if (f > 0 && f < 1) coracao(c, X + x - S.x - 5 + i * 11, Y + y - S.y - 24 - f * 16, '#ff7aa8', Math.sin(f * Math.PI)); } });
  },
  vigilia(S) {   // os dois saem da pedra, se encontram no meio e esperam o sol
    const k = liso((S.t - 0.6) / 2.2), junto = S.t > 2.8, b = S.x + 96, gx = vai(S.x + 6, S.x + 40, k), fx = vai(b - 6, b - 40, k), y = S.y + 14; pessoa(S, pessoas.guarda, gx, y, junto ? 0 : 2, junto ? quadroParado(S.t, 0, false) : quadroAndando(S.t * 26)); S.cor2 = COR.rubra; const s = S.cor; S.cor = S.cor2; bicho(S, 'quibo', fx - (junto ? 2 : 0), y + 1, junto ? {} : { anda: S.t, lado: -1 }); S.cor = s;
    const d = liso((S.t - 2.8) / 2.6); ar(S, S.y - 14, (c, X, Y) => { if (d <= 0) return; c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 9, r = 30 + d * 34 + Math.sin(S.t * 2 + i) * 4; c.globalAlpha = S.a * d * 0.3; c.strokeStyle = i % 2 ? '#ffb27a' : '#ffd98a'; c.lineWidth = 3; c.beginPath(); c.moveTo(X + 48 + Math.cos(a) * 17, Y + 2 + Math.sin(a) * 17); c.lineTo(X + 48 + Math.cos(a) * r, Y + 2 + Math.sin(a) * r); c.stroke(); } c.globalAlpha = S.a * d * 0.55; c.fillStyle = '#ffcf80'; c.beginPath(); c.arc(X + 48, Y + 4 - d * 6, 13, 0, 7); c.fill(); });
  },
  vitral(S) {   // as duas cores caem no chão e se misturam; as irmãs terminam a janela
    const k = liso((S.t - 0.5) / 2.4), junto = S.t > 2.9, y = S.y + 42, q = junto ? quadroParado(S.t, 1, false) : quadroAndando(S.t * 24), C = MORADORES.find(p => p.id === 'celina').visual; S.cor2 = COR.anil; pessoa(S, pessoas.irma, S.x + vai(-52, -9, k), y, 2, q); pessoa(S, C, S.x + vai(52, 9, k), y, 1, q, { cor2: true });
    ar(S, -1e8, (c, X, Y) => { c.globalAlpha = S.a * 0.6 * lim(S.t); c.translate(X, Y + 2); c.transform(1, 0, 0, -1, 0, 0); c.drawImage(arte('mem_janela1')[0], 15, 12, 62, 92, -23, -48, 46, 46); });   // o desenho da janela, deitado no chão
    ar(S, y + 4, (c, X, Y) => { if (junto) for (let i = 0; i < 3; i++) { const f = ((S.t - 2.9) * 0.6 + i / 3) % 1; coracao(c, X - 8 + i * 8, Y - 12 - f * 20, i % 2 ? '#7ab8ff' : '#ffb070', S.a * Math.sin(f * Math.PI)); } });
  },
};

// ---------- as peças e os feixes ----------
function raio(c, r, ox, oy) {   // da mão até o vidro: o mesmo cone de luz do farol, fininho
  const L = LEMBRANCA[r.id], v = vidrosDe(L).find(q => q.luz === r.luz) || maisPerto(L, r.de); const x0 = r.de[0], y0 = r.de[1] - 13, x1 = v.peca.x * T + v.em[0], y1 = v.peca.y * T + v.em[1], f = J.tempo - r.t0, k = liso(f / VIAGEM), a = lim(f * 6) * lim((r.dura - f) * 3), d = Math.hypot(x1 - x0, y1 - y0) * k, cor = COR[r.luz]; if (a <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x0 + ox, y0 + oy); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.globalAlpha = a; for (let i = 0; i < 2; i++) c.drawImage(cone(cor.map(Math.round), 0.2, 0), 0, -9 + i * 4, d * 1.25, 18 - i * 8); for (let i = 0; i < 8; i++) { const p = (J.tempo * 0.9 + i / 8) % 1; ponto(c, p * d, Math.sin(i * 5 + J.tempo * 3) * 4 * p, '#fff', a * Math.sin(p * Math.PI)); } c.restore();
}
const maisPerto = (L, [x, y]) => vidrosDe(L).sort((a, b) => Math.hypot(a.peca.x * T + a.em[0] - x, a.peca.y * T - y) - Math.hypot(b.peca.x * T + b.em[0] - x, b.peca.y * T - y))[0];
function desenhaPeca(c, L, p, ox, oy) {
  const im = arte(p.peca)[0], im1 = arte(p.peca + '1')[0], w = larg(im), h = alto(im), X = Math.round(p.x * T + ox - w / 2), t = cena && cena.id === L.id ? J.tempo - cena.t0 : 99, boia = L.id === 'lago' && acordada(L) ? Math.round(Math.sin(J.tempo * 1.7) * 2) / 2 : 0, Y = Math.round(p.y * T + oy - h + 2), sim = acordada(L);
  c.fillStyle = 'rgba(24,14,48,.25)'; c.beginPath(); c.ellipse(Math.round(p.x * T + ox), Math.round(p.y * T + oy - 2), w * 0.42, 4, 0, 0, 7); c.fill();
  if (!sim || t < ABRE) {
    const lados = p.vidros.length > 1 ? [-1, 1] : [0]; for (const s of lados) { const v = p.vidros[s > 0 ? 1 : 0], q = !sim && esperaDe(L.id, v.luz), I = q && J.tempo > q.t0 ? im1 : im, n = I.width / lados.length; c.drawImage(I, s > 0 ? n : 0, 0, n, I.height, X + (s > 0 ? w / 2 : 0), Y, w / lados.length, h); }
    if (!sim) for (const v of p.vidros) anelDaEspera(c, L, v, X, Y, w, h);
  }
  if (sim) { if (t < ABRE) { const v = p.vidros[0], k = liso(t / ABRE), cy = h - 2 + v.em[1], r = k * h * 1.1; c.save(); c.beginPath(); c.rect(X - 4, Y + cy - r, w + 8, r * 2); c.clip(); pinta(c, im1, X, Y); c.restore(); } else pinta(c, im1, X, Y + boia); }
  for (const v of p.vidros) {   // o vidro: apagado pisca uma vez quando a luz não é a dele; aceso, respira
    const x = p.x * T + ox + v.em[0], y = p.y * T + oy + v.em[1], errou = raios.find(r => r.id === L.id && !r.certo && J.tempo - r.t0 > VIAGEM && J.tempo - r.t0 < VIAGEM + 0.8 && maisPerto(L, r.de).luz === v.luz); if (errou) { const f = J.tempo - errou.t0 - VIAGEM; c.globalAlpha = 0.5 * Math.abs(Math.sin(f * 8)); c.fillStyle = '#c8ccd8'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (t < 1.4) { const f = t / 1.4; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - f; c.strokeStyle = rgba(claro(COR[v.luz], 0.4), 1); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 5 + f * 34, 0, 7); c.stroke(); c.restore(); }
  }
}
// uma cor já chegou e a outra ainda não: só o lado dela fica aceso, e o anel em volta do vidro vai fechando
function anelDaEspera(c, L, v, X, Y, w, h) {
  const q = esperaDe(L.id, v.luz); if (!q || J.tempo < q.t0) return; const k = (q.ate - J.tempo) / LEMBRANCA_REGRA.dura, x = X + w / 2 + v.em[0], y = Y + h - 2 + v.em[1]; c.strokeStyle = rgba(claro(COR[v.luz], 0.55), 0.95); c.lineWidth = 1; c.beginPath(); c.arc(x, y, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); c.stroke();
}
export function entidadesDasLembrancas(m, tempo) {
  if (m.sala) return []; const out = [], cx = J.cam.x, cy = J.cam.y, vis = (x, y) => x > cx - 90 && x < cx + J.vw + 90 && y > cy - 60 && y < cy + J.vh + 100; raios = raios.filter(r => tempo - r.t0 < r.dura && tempo >= r.t0 - 1); if (cena && tempo - cena.t0 > CENA) cena = null;
  for (const L of daqui(m)) for (const p of L.pecas) { const x = p.x * T, y = p.y * T; if (!vis(x, y)) continue; const luz = acordada(L) || p.vidros.some(v => esperaDe(L.id, v.luz)); out.push({ y: y - 1, ...(luz ? { luz: [x + p.vidros[0].em[0], y + 6, 58, COR[p.vidros[0].luz].map(Math.round).join(','), 0.7] } : {}), desenha: (c, ox, oy) => desenhaPeca(c, L, p, ox, oy) }); }
  if (cena && tempo >= cena.t0) { const L = LEMBRANCA[cena.id], p = L.pecas[0], t = tempo - cena.t0 - 0.5; if (L.mapa === m.id && t > 0) { const S = { x: p.x * T, y: p.y * T, t, a: lim(t * 1.6) * lim((CENA - 0.5 - t) * 1.4), cor: COR[p.vidros[0].luz], out, boia: Math.sin(J.tempo * 1.7), batida: cena.batida, livre: cena.livre ||= J.seg && J.seg.x > J.eu.x ? -1 : 1 }; CENAS[L.id](S); } }
  for (const r of raios) out.push({ y: Math.max(r.de[1], maisPerto(LEMBRANCA[r.id], r.de).peca.y * T) + 3, desenha: (c, ox, oy) => raio(c, r, ox, oy) });
  if (m.id === 'fenda' && achada('fenda') && !(cena && cena.id === 'fenda')) { const [x, y] = MIUDO_EM; if (vis(x, y)) { const S = { t: tempo, a: 1, out }; bicho(S, MIUDO, x, y, { vivo: true, dorme: tempo % 24 > 15 }); } }   // depois do reencontro ele mora ao lado do Seu Amaro
  return out;
}
const MIUDO_EM = (() => { const [x, y] = MORADORES.find(p => p.id === 'amaro').rotina[0].em; return [x * T + 19, y * T + 5]; })();

// ---------- o que está ao alcance e o botão ----------
export function lembrancaPerto(m, eu) {
  for (const L of daqui(m)) for (const p of L.pecas) if (Math.abs(p.x * T - eu.x) < p.w * 8 + 20 && eu.y > p.y * T - 22 && eu.y < p.y * T + 36) return p.ref ||= { tipo: 'lembranca', L, p };
  return null;
}
export const rotuloDaLembranca = p => p.tipo !== 'lembranca' ? null : achada(p.L.id) && !aDois(p.L) ? 'Lembrar' : 'Apontar';
const luzesDoTime = () => [...new Set(J.jogador.time.filter(m => m.hp > 0).map(m => ESPECIES[m.sp].el))];
// uma luz só: aponta direto. Mais de uma: escolhe tocando no símbolo
function escolherLuz() {
  const L = luzesDoTime(); if (L.length < 2) return Promise.resolve(L[0] || null);
  return new Promise(res => { const cx = el('div', 'lanterna'); for (const l of L) { const b = el('button', 'luzinha'); b.type = 'button'; b.style.setProperty('--cor', LUZES[l].cor); b.append(elIcone('i_luz_' + l, LUZES[l].cor), el('b', '', LUZES[l].nome)); b.onclick = () => { document.querySelector('#painel').hidden = true; res(l); }; cx.append(b); } painel('Que luz apontar?', [cx], ['Agora não']).then(() => res(null)); });
}
function apontado(id, luz, de, certo, completa) {
  const t = J.tempo; raios.push({ id, luz, de, certo, t0: t, dura: completa ? VIAGEM + ABRE + 0.4 : certo ? 1.6 : 1.3 }); if (completa) { cena = { id, t0: t + VIAGEM }; for (const q of Object.values(esperando[id] || {})) q.ate = t + VIAGEM; }
}
const virar = L => { const v = maisPerto(L, [J.eu.x, J.eu.y]), dx = v.peca.x * T - J.eu.x, dy = v.peca.y * T - J.eu.y, d = Math.abs(dx) > Math.abs(dy) * 1.3 ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0; Object.assign(J.eu, { dir: d, vira: d, andando: false }); };
async function verCena(L) { tocar('cura', { fixo: true }); await espera(CENA + VIAGEM); await painel(L.titulo, L.texto); }
export async function usarLembranca({ L }) {
  const de = [J.eu.x, J.eu.y]; virar(L); if (achada(L.id) && !aDois(L)) { cena = { id: L.id, t0: J.tempo }; tocar('cura', { vol: 0.6 }); await espera(CENA); return painel(L.titulo, L.texto); }
  const luz = await escolherLuz(); if (!luz) return luzesDoTime().length ? null : faixa('Lanterna', 'Precisa de uma criatura acordada');
  const r = await J.pedir('apontarLuz', [L.id, luz]); if (!r.ok) return faixa('Lanterna', r.motivo); if (J.aoMudar) J.aoMudar();
  apontado(L.id, luz, de, r.certo, r.completa); if (r.completa) { await verCena(L); if (r.nova) faixa(L.titulo, 'Guardado no Diário'); return; }
  if (r.certo) { (esperando[L.id] ||= {})[luz] = { t0: J.tempo + VIAGEM, ate: J.tempo + r.dura }; tocar('aviso', { tom: 1.3, vol: 0.6 }); } else setTimeout(() => tocar('nao', { vol: 0.5 }), VIAGEM * 1000); return espera(certaPausa(r));
}
const certaPausa = r => r.certo ? 0.7 : 1.1;
// a luz de outra pessoa: aparece para todos por perto. Se ela completou o par, a cena acorda aqui também
export function chegouLuz(m, quem) {
  const L = LEMBRANCA[m.id]; if (!L) return; if (m.apaga) { delete esperando[m.id]; return; } if (J.mundo.sala || J.mundo.id !== L.mapa) return;
  const de = quem ? [quem.x, quem.y] : [L.pecas[0].x * T, L.pecas[0].y * T + 24], perto = L.pecas.some(p => Math.hypot(p.x * T - J.eu.x, p.y * T - J.eu.y) < 170); const minha = m.completa && Object.keys(esperando[m.id] || {}).some(l => l !== m.luz && esperaDe(m.id, l) && esperando[m.id][l].meu !== false);
  if (m.completa && !(minha && perto)) { raios.push({ id: m.id, luz: m.luz, de, certo: true, t0: J.tempo, dura: 1.6 }); delete esperando[m.id]; return; }
  apontado(m.id, m.luz, de, m.certo, m.completa); if (m.certo && !m.completa) { (esperando[m.id] ||= {})[m.luz] = { t0: J.tempo + VIAGEM, ate: J.tempo + m.dura, meu: false }; if (perto) tocar('aviso', { tom: 1.3, vol: 0.4 }); }
  if (m.completa && J.modo === 'mundo') { J.modo = 'conversa'; J.eu.andando = false; verCena(L).finally(() => { if (J.modo === 'conversa') J.modo = 'mundo'; J.perto = undefined; }); }
}
// a figura do Diário: as peças acordadas, lado a lado
export function quadroDaLembranca(L) {
  const ims = L.pecas.map(p => arte(p.peca + '1')[0]), w = ims.reduce((s, i) => s + i.width + 12, 12), h = Math.max(...ims.map(i => i.height)) + 12, cv = Object.assign(el('canvas', 'lembra'), { width: w, height: h }), c = cv.getContext('2d'); let x = 12; for (const i of ims) { c.drawImage(i, x, h - 6 - i.height); x += i.width + 12; } return cv;
}
export const zerarLembrancas = () => { raios = []; esperando = {}; cena = null; };
