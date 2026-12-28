// O Bonde de Luz (0.21.0): leva da cidade à Rua das Casas. Aqui ficam o desenho dele e a viagem curtinha que aparece no lugar da tela escura.
// Quem decide se a pessoa entra é a Sessao (entrarSala); isto é só a cena, e um toque pula.
import { larg, alto, arte, quadro } from './arte.js';
export const VIDRO_DO_BONDE = ['#ff5a5e', '#ff9d3c', '#ffd84a', '#5fdc7a', '#45c8f0', '#5b7cf5', '#b277f2'];
// medidas do desenho, em pontos (dois por pixel do mundo). O 2.5D usa as mesmas para montar o volume
export const MEDIDA = { w: 169, h: 99, corpo: [6, 22, 157, 71], teto: 22, parada: [152, 120], vidroDaParada: 24, plataforma: 93 };
export const bonde = () => arte('bonde')[0];
const JANELAS = [[7, 12], [28, 19], [49, 19], [101, 18], [122, 19], [150, 12]], junto = (o, dx, dy) => o.map(([x, y, w, h]) => [(x + dx) / 2, (y + dy) / 2, w / 2, h / 2]);
export const VIDROS3 = { bonde: junto([...JANELAS.map(([x, w]) => [x, 31, w, 28]), [30, 3, 110, 6], [0, 67, 6, 12], [163, 67, 6, 12], [77, 36, 16, 20]], 0, 0), parada: junto([[8, 4, 138, 19], [70, 30, 10, 12]], 0, 0) };
// no desenho simples os dois vão num só: o bonde atrás, a parada na frente
export const pecaDoBonde = () => { const [pw, ph] = MEDIDA.parada, W = MEDIDA.w, s = quadro(W, ph + 2, c => { c.drawImage(bonde(), 0, 4); c.drawImage(arte('parada')[0], (W - pw) / 2, 2); }); return { q: [s], bonde: true, eixo: W / 4, porta: [35, 20, 14, 36], semVao: true, janelas: junto(JANELAS.map(([x, w]) => [x, 35, w, 28]), 0, 0), clarao: [42, 30, 60, '255,214,130'], sombra: true }; };

// ---------- a viagem ----------
export const VIAGEM_DO_BONDE = 2.6;   // segundos
const h = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
export function cenaDoBonde(c, w, H, t, noite, volta) {
  const k = Math.min(1, t / VIAGEM_DO_BONDE), vel = 210 * Math.sin(Math.PI * Math.min(1, k * 0.94 + 0.06)) + 40, x = t * vel * (volta ? -1 : 1), base = Math.round(H * 0.6), g = c.createLinearGradient(0, 0, 0, base);
  const ceu = noite > 0.5 ? ['#1d1c56', '#4a3b94', '#a070c8'] : ['#5aa6e6', '#a9d8f2', '#ffe9c4']; g.addColorStop(0, ceu[0]); g.addColorStop(0.6, ceu[1]); g.addColorStop(1, ceu[2]); c.fillStyle = g; c.fillRect(0, 0, w, H);
  if (noite > 0.5) for (let i = 0; i < 40; i++) { c.fillStyle = i % 5 ? 'rgba(255,255,255,.8)' : '#ffe9a0'; c.fillRect(Math.round(h(i) * w), Math.round(h(i + 50) * base * 0.75), 1, 1); }
  const giro = (v, n) => ((v % n) + n) % n;
  for (const [l, cor, amp, y] of noite > 0.5 ? [[0.12, '#5a4a9e', 26, 62], [0.3, '#3f3a86', 18, 34], [0.6, '#2c3a6e', 10, 12]] : [[0.12, '#9fb6e6', 26, 62], [0.3, '#7cc0a0', 18, 34], [0.6, '#56a866', 10, 12]]) { c.fillStyle = cor; for (let X = 0; X < w; X += 2) { const u = X + x * l, a = Math.sin(u * 0.021 + y) * amp + Math.sin(u * 0.009 + y * 2) * amp * 0.8; const topo = Math.round((base - y - a) / 2) * 2; c.fillRect(X, topo, 2, H - topo); } }
  // casinhas e árvores que passam ao longe
  for (let i = 0; i < 9; i++) { const P = w + 120, X = Math.round(giro(i * P / 9 + h(i) * 30 - x * 0.75, P) - 60), Y = base + 4; if (i % 3) { c.fillStyle = noite > 0.5 ? '#223064' : '#3d8a54'; c.beginPath(); c.arc(X, Y - 18, 11 + h(i) * 4, 0, 7); c.fill(); c.fillStyle = '#4a2f4a'; c.fillRect(X - 1, Y - 10, 3, 12); } else { c.fillStyle = noite > 0.5 ? '#8d86c4' : '#f1e4c8'; c.fillRect(X - 10, Y - 14, 20, 16); c.fillStyle = ['#4a5bc0', '#b0607a', '#6a4aa8'][i / 3]; for (let q = 0; q < 9; q++) c.fillRect(X - 13 + q, Y - 14 - q, 26 - q * 2, 1); c.fillStyle = '#ffd27a'; c.fillRect(X - 6, Y - 9, 4, 5); c.fillRect(X + 2, Y - 9, 4, 5); } }
  c.fillStyle = noite > 0.5 ? '#26325e' : '#6cbf6a'; c.fillRect(0, base + 2, w, H - base); c.fillStyle = noite > 0.5 ? '#1f2850' : '#5cae5e'; for (let i = 0; i < 26; i++) c.fillRect(Math.round(giro(i * 61 - x * (1 + h(i) * 0.5), w + 20) - 10), base + 34 + Math.round(h(i + 9) * (H - base - 40)), 6, 1);
  // o trilho é uma fita com as sete cores
  const Y = base + 22; VIDRO_DO_BONDE.forEach((v, i) => { c.fillStyle = v; c.globalAlpha = 0.9; c.fillRect(0, Y + i, w, 1); }); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 12; i++) c.fillRect(Math.round(giro(i * 47 - x * 1.6, w + 30) - 15), Y + 1 + i % 5, 12, 1);
  const s = bonde(), L = larg(s), A = alto(s), z = Math.max(1, Math.min(2, Math.floor(w / L * 0.62 * 2) / 2)), entra = (1 - Math.min(1, t / 0.45)) ** 2, sai = Math.max(0, (t - VIAGEM_DO_BONDE + 0.5) / 0.5) ** 2, d = (sai - entra) * (w * 0.5 + L * z) * (volta ? -1 : 1), X = Math.round(w / 2 - L * z / 2 + d), yy = Math.round(Y + 5 - A * z + Math.sin(t * 13) * 0.8);
  c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const p = giro(h(i) + t * 1.4, 1), f = volta ? 1 : -1; c.fillStyle = VIDRO_DO_BONDE[i % 7]; c.globalAlpha = (1 - p) * 0.8; c.fillRect(Math.round(X + L * z / 2 + f * (L * z * 0.42 + p * 90)), Math.round(Y - 2 - h(i + 30) * 26 * z * (1 - p * 0.5)), 3 - Math.round(p * 2), 2); } c.globalAlpha = 1;
  const fx = X + (volta ? 4 : L * z - 4), fr = c.createRadialGradient(fx, Y - 14 * z, 2, fx, Y - 14 * z, 70); fr.addColorStop(0, `rgba(255,226,150,${(0.12 + 0.45 * noite).toFixed(2)})`); fr.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = fr; c.fillRect(fx - 70, Y - 14 * z - 70, 140, 140); c.globalCompositeOperation = 'source-over';
  // o jardim que passa perto, mais depressa que o resto: moitas, flores e lampiões
  for (let i = 0; i < 22; i++) {
    const f = i / 22, y = Math.round(Y + 26 + f * f * (H - Y)), e = 0.7 + f * 1.7, P = w + 160, X2 = Math.round(giro(h(i + 3) * P * 3 - x * (1.15 + f * 1.3), P) - 80), n = noite > 0.5, tipo = i % 4;
    if (tipo === 3) { c.fillStyle = n ? '#141a3c' : '#2f3070'; c.fillRect(X2, y - 34 * e, 3 * e, 34 * e); c.fillStyle = '#ffd98a'; c.fillRect(X2 - 2 * e, y - 40 * e, 7 * e, 7 * e); if (n) { const a = X2 + 1.5 * e, b = y - 36 * e, lz = c.createRadialGradient(a, b, 1, a, b, 26 * e); lz.addColorStop(0, 'rgba(255,214,130,.5)'); lz.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = lz; c.fillRect(a - 26 * e, b - 26 * e, 52 * e, 52 * e); } continue; }
    for (const [cor, d] of [[n ? '#18224a' : '#2f7a48', 0], [n ? '#223064' : '#4a9e58', 2.4 * e]]) { c.fillStyle = cor; for (const [a, b, r] of [[-9, 0, 7], [0, -4, 9], [9, 0, 7]]) { c.beginPath(); c.arc(X2 + a * e - d * 0.4, y + b * e - d, r * e - d * 0.6, 0, 7); c.fill(); } }
    if (tipo) for (let q = 0; q < 5; q++) { c.fillStyle = VIDRO_DO_BONDE[(i + q * (tipo - 1)) % 7]; c.fillRect(Math.round(X2 + (h(i * 5 + q) - 0.5) * 24 * e), Math.round(y - h(i * 7 + q) * 11 * e), Math.ceil(1.6 * e), Math.ceil(1.6 * e)); }
  }
  c.save(); c.imageSmoothingEnabled = false; if (volta) { c.translate(X * 2 + L * z, 0); c.scale(-1, 1); } c.drawImage(s, X, yy, L * z, A * z); c.restore();
}
