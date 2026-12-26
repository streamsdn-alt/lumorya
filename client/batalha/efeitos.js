// Efeitos visuais da batalha: um por tipo (1.16: os dez — labareda, onda, folhas, pedras, gelo, raio, vento, sombra, metal e luta),
// o impacto do acerto (a cena congela, a câmera treme, o alvo pisca em branco), o sinal que cada condição deixa na criatura
// e o que acontece em volta da pilha na captura. Aqui só se desenha: quem acertou, quanto tirou e se capturou é a Sessao que diz.
import { temGolpes, desenharGolpe } from './pintura.js';
export const VISUAIS = ['labareda', 'onda', 'folhas', 'pedras', 'gelo', 'raio', 'vento', 'sombra', 'metal', 'luta'];
// FX: o que está na tela agora. pare = segundos de cena congelada · tremor/forca = câmera · escuro = quanto a tela escurece (0 a 1)
// marcas (1.14): desenhos curtos que não são partículas — a preparação do golpe, o anel do impacto, o corte, a nuvem e o que fica no alvo depois
export const FX = { lista: [], parts: [], marcas: [], pare: 0, tremor: 0, forca: 0, escuro: 0, escuroAlvo: 0, calmo: false, clarao: 0, registro: [] };
const MAX_PARTES = 90;   // teto de partículas: celular simples não pode engasgar

// "Reduzir tremor e flashes" (Config). Sem escolha guardada, vale o que o aparelho pede (movimento reduzido).
export const calmoDe = (conf, aparelhoPede) => typeof (conf || {}).calmo === 'boolean' ? conf.calmo : !!aparelhoPede;
export function calmo() {
  try { return calmoDe(JSON.parse(localStorage.getItem('lumorya-config') || '{}'), globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  catch (e) { return false; }
}
// A tensão da captura na tremida i (0, 1, 2): o som sobe de tom e a tela escurece mais um pouco.
export const tensaoDaCaixa = i => ({ tom: 1 + 0.16 * i, escuro: Math.min(0.72, 0.26 + 0.2 * i) });
export function zerarEfeitos() { FX.lista.length = FX.parts.length = FX.marcas.length = 0; FX.pare = FX.tremor = FX.forca = FX.escuro = FX.escuroAlvo = FX.clarao = 0; FX.calmo = calmo(); }

// com "reduzir tremor e flashes" o teto cai pela metade
const parte = (x, y, vx, vy, cor, vida, o) => { if (FX.parts.length < (FX.calmo ? MAX_PARTES >> 1 : MAX_PARTES)) FX.parts.push({ x, y, vx, vy, cor, vida, t: 0, g: 0, tam: 2, ...o }); };
const acaso = (a, b) => a + Math.random() * (b - a);
const entre = (a, b, k) => a + (b - a) * k;
const FOGO = ['#fff3b0', '#ffc93c', '#ff8a2e', '#e2553d'], AGUA = ['#ffffff', '#9fd0ff', '#3d8bff', '#2a5fc2'], PEDRA = ['#c9b89a', '#a08a6a', '#7a6650', '#5a4a3a'], VENTO = ['#ffffff', '#d6f3ff', '#a8e0c8'], RAIO = ['#ffffff', '#fff3a0', '#ffe066'];
const FOLHA = ['#f4ffd0', '#b6f070', '#4fa63e', '#2f6b34', '#173d22'], GELO = ['#ffffff', '#c9f1ff', '#8fdcf5', '#2f8fb3'], SOMBRA = ['#e6d4ff', '#9a7ae0', '#4a3390', '#221438'], METAL = ['#ffffff', '#dfe8f2', '#a9b8c8', '#566878'], LUTA = ['#ffffff', '#ffd0dc', '#e25577', '#9c2445'];
const FAISCA = ['#ffffff', '#fff3a0', '#ffc93c'], PUNHO = ['#fff6e0', '#ffe2b8', '#c98a5a'], VENENO = ['#f0d6ff', '#c98bff', '#a35be0', '#5e2a96'], SANGUE = ['#ffb3a8', '#e23d2f', '#9c1f1a'], SONO = ['#ffffff', '#cfc8ff', '#8a7fd6', '#3a2f6b'], TONTO = ['#fff8c9', '#ffc93c', '#b9791a'];

// ---------- peças de pixel usadas pelos golpes, pelas marcas e pelas condições ----------
const bloco = (c, x, y, t = 2) => { t = Math.round(t); c.fillRect(Math.round(x - t / 2), Math.round(y - t / 2), t, t); };
// folha que vira no ar: deitada ou em pé, conforme o quadro
function folhinha(c, x, y, q) { x = Math.round(x); y = Math.round(y); c.fillStyle = FOLHA[4]; if (q % 2) { c.fillRect(x - 4, y - 1, 8, 3); c.fillRect(x - 3, y - 2, 6, 5); c.fillStyle = FOLHA[1]; c.fillRect(x - 3, y - 1, 6, 3); c.fillStyle = FOLHA[2]; c.fillRect(x - 3, y, 6, 1); c.fillStyle = FOLHA[0]; c.fillRect(x - 2, y - 1, 2, 1); } else { c.fillRect(x - 1, y - 4, 3, 8); c.fillRect(x - 2, y - 3, 5, 6); c.fillStyle = FOLHA[1]; c.fillRect(x - 1, y - 3, 3, 6); c.fillStyle = FOLHA[2]; c.fillRect(x, y - 3, 1, 6); c.fillStyle = FOLHA[0]; c.fillRect(x - 1, y - 2, 1, 2); } }
// língua de fogo com a base em (x, y) e h pixels de altura: larga embaixo, com a ponta que balança
function chama(c, x, y, h, t) {
  x = Math.round(x); y = Math.round(y); if (h < 2) return;
  for (const [g, cor, ate] of [[2, FOGO[3], 1], [0, FOGO[2], 0.85], [-2, FOGO[1], 0.6], [-4, FOGO[0], 0.3]]) { c.fillStyle = cor; for (let i = 0; i < h * ate; i++) { const q = i / h, l = (q < 0.3 ? (h > 9 ? 7 : 5) : q < 0.55 ? (h > 9 ? 5 : 3) : q < 0.8 ? 3 : 1) + g; if (l > 0) c.fillRect(x - (l >> 1) + Math.round(Math.sin(t * 9 + i * 0.8) * q * 2.2), y - i, l, 1); } }
}
// cristal de gelo que cresce para cima a partir de (x, y), com h pixels; inc = quanto ele tomba para o lado a cada linha
function cristal(c, x, y, h, inc = 0) {
  x = Math.round(x); y = Math.round(y); if (h < 2) return; const base = h > 6 ? 5 : 3;
  for (let i = 0; i < h; i++) { const q = i / h, l = q < 0.45 ? base : q < 0.8 ? 3 : 1, xx = x + Math.round(i * inc) - (l >> 1); c.fillStyle = GELO[3]; c.fillRect(xx - 1, y - i, l + 2, 1); c.fillStyle = GELO[2]; c.fillRect(xx, y - i, l, 1); c.fillStyle = GELO[1]; c.fillRect(xx, y - i, Math.max(1, l >> 1), 1); }
  c.fillStyle = GELO[3]; c.fillRect(x + Math.round(h * inc), y - h, 1, 1); c.fillStyle = GELO[0]; c.fillRect(x + Math.round((h - 1) * inc), y - h + 1, 1, 1); c.fillRect(x - (base >> 1), y - Math.round(h * 0.3), 1, 2);
}
// bolha: contorno, miolo claro quase transparente e um brilho no canto
function bolha(c, x, y, r, cores) {
  x = Math.round(x); y = Math.round(y); if (r <= 1) { c.fillStyle = cores[1]; c.fillRect(x - 1, y - 1, 2, 2); return; }
  c.fillStyle = cores[2]; c.fillRect(x - r + 1, y - r, r * 2 - 2, 1); c.fillRect(x - r + 1, y + r - 1, r * 2 - 2, 1); c.fillRect(x - r, y - r + 1, 1, r * 2 - 2); c.fillRect(x + r - 1, y - r + 1, 1, r * 2 - 2);
  const a = c.globalAlpha; c.globalAlpha = a * 0.7; c.fillStyle = cores[1]; c.fillRect(x - r + 1, y - r + 1, r * 2 - 2, r * 2 - 2); c.globalAlpha = a; c.fillStyle = cores[0]; c.fillRect(x - r + 2, y - r + 2, 1, 1); if (r > 2) c.fillRect(x - r + 2, y - r + 3, 1, 1);
}
// gota: cinco pixels de altura, com um brilho
function gota(c, x, y, cores) { x = Math.round(x); y = Math.round(y); c.fillStyle = cores[cores.length > 3 ? 2 : 1]; c.fillRect(x, y - 2, 1, 5); c.fillRect(x - 1, y, 3, 2); c.fillStyle = cores[0]; c.fillRect(x - 1, y, 1, 1); }
// brilho de quatro pontas, com s pixels em cada ponta
function brilho(c, x, y, s, cor, miolo) { if (s < 1) return; x = Math.round(x); y = Math.round(y); c.fillStyle = cor; c.fillRect(x - s, y, s * 2 + 1, 1); c.fillRect(x, y - s, 1, s * 2 + 1); if (s > 1) { c.fillStyle = miolo || cor; c.fillRect(x - 1, y - 1, 3, 3); } }
// estrela de cinco pontas (grande: 7 pixels; pequena: 5), com contorno
const ESTRELA5 = [[[0, -3, 1], [0, -2, 1], [-3, -1, 7], [-2, 0, 5], [-1, 1, 3], [-2, 2, 2], [1, 2, 2], [-2, 3, 1], [2, 3, 1]], [[0, -2, 1], [-2, -1, 5], [-1, 0, 3], [-1, 1, 1], [1, 1, 1]]];
function estrela5(c, x, y, grande, cores) {
  x = Math.round(x); y = Math.round(y); const F = ESTRELA5[grande ? 0 : 1], forma = (ox, oy) => { for (const [dx, dy, w] of F) c.fillRect(x + dx + ox, y + dy + oy, w, 1); };
  c.fillStyle = cores[2]; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) forma(ox, oy); c.fillStyle = cores[1]; forma(0, 0); if (grande) { c.fillStyle = cores[0]; c.fillRect(x - 1, y - 1, 2, 2); }
}
// a letra Z do sono, com n pixels de lado e contorno
function letraZ(c, x, y, n, cor, borda) {
  x = Math.round(x); y = Math.round(y); const forma = (ox, oy) => { c.fillRect(x + ox, y + oy, n, 2); c.fillRect(x + ox, y + oy + n - 2, n, 2); for (let j = 2; j < n - 2; j++) c.fillRect(x + ox + n - 1 - j, y + oy + j, 2, 1); };
  c.fillStyle = borda; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) forma(ox, oy); c.fillStyle = cor; forma(0, 0);
}

// ---------- um efeito por elemento ----------
// Golpe físico é o mesmo desenho, curto e junto do alvo (a criatura dá o bote até lá); golpe mágico é o disparo inteiro.
// Cada um tem: dur (segundos até acertar), passo(e, k, dt) (o que nasce a cada quadro; k vai de 0 a 1) e desenha(c, e, k, tempo), mais o fim(e) no acerto.
const TIPOS = {
  // labareda: um jato de chamas que cresce pelo caminho e estoura no alvo
  labareda: {
    dur: 0.36,
    passo(e, k) { for (let i = 0; i < 2; i++) { const q = Math.max(0, k - Math.random() * 0.18), x = entre(e.de.x, e.para.x, q), y = entre(e.de.y, e.para.y, q); parte(x + acaso(-3, 3), y + acaso(-3, 3), acaso(-10, 10), acaso(-34, -8), FOGO[Math.floor(Math.random() * 3)], acaso(0.18, 0.34), { tam: Math.random() < 0.4 ? 3 : 2, fogo: true }); } },
    desenha(c, e, k, tempo) {   // bola de fogo: três formas que se alternam, com um rabo de três brasas que encolhem
      const q = Math.floor((tempo || 0) * 20) % 3, dx = e.para.x - e.de.x, dy = e.para.y - e.de.y;
      for (let i = 3; i >= 1; i--) { const kk = Math.max(0, k - i * 0.07), x = Math.round(e.de.x + dx * kk), y = Math.round(e.de.y + dy * kk), t = 7 - i * 2; c.fillStyle = FOGO[i === 3 ? 3 : 2]; c.fillRect(x - (t >> 1), y - (t >> 1), t, t); }
      const x = Math.round(entre(e.de.x, e.para.x, k)), y = Math.round(entre(e.de.y, e.para.y, k)), g = q === 1 ? 1 : 0;
      c.fillStyle = FOGO[3]; c.fillRect(x - 5 - g, y - 4, 10 + g * 2, 8); c.fillRect(x - 4, y - 5 - g, 8, 10 + g * 2); c.fillStyle = FOGO[2]; c.fillRect(x - 4, y - 4, 8, 8); c.fillStyle = FOGO[1]; c.fillRect(x - 3, y - 3 + (q === 2 ? 1 : 0), 6, 5); c.fillStyle = FOGO[0]; c.fillRect(x - 1, y - 2 + (q === 2 ? 1 : 0), 3, 3);
    },
    fim(e) { for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, v = acaso(30, 90); parte(e.para.x, e.para.y, Math.cos(a) * v, Math.sin(a) * v - 30, FOGO[i % 4], acaso(0.25, 0.5), { tam: i % 3 ? 2 : 3, fogo: true }); } },
  },
  // pedras: quatro pedras em arco, que se despedaçam no alvo
  pedras: {
    dur: 0.42,
    desenha(c, e, k) {
      for (let i = 0; i < 4; i++) { const q = Math.min(1, Math.max(0, (k - i * 0.1) / 0.7)); if (q <= 0 || q >= 1) continue; const x = Math.round(entre(e.de.x, e.para.x, q) + (i - 1.5) * 3), y = Math.round(entre(e.de.y, e.para.y, q) - Math.sin(q * 3.1416) * (22 + i * 5)), gira = Math.floor(q * 8 + i) % 2;
        const r = i ? 3 + i % 2 : 5, d = 2 * r;   // 1.16: pedras maiores, com contorno; a primeira é o pedregulho
        c.fillStyle = PEDRA[3]; c.fillRect(x - r, y - r + 1, d + 1, d - 1); c.fillRect(x - r + 1, y - r, d - 1, d + 1); c.fillStyle = PEDRA[1]; c.fillRect(x - r + 1, y - r + 1, d - 1, d - 1); c.fillStyle = PEDRA[2]; c.fillRect(x - r + 1, y + 1, d - 1, r - 1); c.fillRect(x + (gira ? 0 : 1), y - 1, r - 1, 2); c.fillStyle = PEDRA[0]; c.fillRect(x - r + 2, y - r + 2, r - 1, 2); c.fillRect(x - r + 2, y - r + 4, 1, 1); }
    },
    fim(e) { for (let i = 0; i < 14; i++) parte(e.para.x + acaso(-6, 6), e.para.y + acaso(-4, 4), acaso(-70, 70), acaso(-90, -20), PEDRA[i % 4], acaso(0.3, 0.55), { g: 320, tam: i % 4 ? 2 : 3 }); for (let i = 0; i < 6; i++) parte(e.para.x + acaso(-10, 10), e.para.y + 8, acaso(-14, 14), acaso(-12, -4), '#d8cdb8', acaso(0.3, 0.5), { tam: 3 }); },
  },
  // onda: uma crista de água inclinada para a frente, com espuma em cima, que corre até o alvo e arrebenta
  onda: {
    dur: 0.44,
    desenha(c, e, k, tempo) {
      const frente = entre(e.de.x, e.para.x, k), dir = Math.sign(e.para.x - e.de.x) || 1, base = Math.round(entre(e.de.y, e.para.y, k) + 14), cresce = Math.min(1, k * 2.6);
      for (let i = 0; i < 20; i++) {   // da frente para trás: sobe depressa até a crista e cai devagar
        const q = i / 20, forma = q < 0.22 ? Math.sqrt(q / 0.22) : Math.pow(1 - (q - 0.22) / 0.78, 1.4), h = Math.max(2, Math.round((3 + forma * 25) * cresce + Math.sin(tempo * 24 + i * 0.9) * 1.2)), x = Math.round(frente - dir * i * 3) - (dir < 0 ? 0 : 3);
        c.fillStyle = AGUA[3]; c.fillRect(x, base - h, 3, h); c.fillStyle = AGUA[2]; c.fillRect(x, base - h, 3, Math.max(1, h - 4)); c.fillStyle = AGUA[1]; c.fillRect(x, base - h, 3, Math.max(1, Math.round(h * 0.35)));
        if (i < 9 || i % 3 === 0) { c.fillStyle = AGUA[0]; c.fillRect(x, base - h - 1, 3, i < 6 ? 3 : 2); }
      }
      c.fillStyle = AGUA[0]; const topo = base - Math.round(28 * cresce); c.fillRect(Math.round(frente + dir * 1) - 2, topo + 3, 5, 3); c.fillRect(Math.round(frente + dir * 4) - 1, topo + 7, 3, 3);   // a ponta da crista, que se dobra para a frente
    },
    passo(e, k) { if (Math.random() < 0.6) { const x = entre(e.de.x, e.para.x, k), y = entre(e.de.y, e.para.y, k) - 14; parte(x + acaso(-6, 2), y + acaso(-4, 4), acaso(-30, 10), acaso(-50, -15), AGUA[Math.random() < 0.5 ? 0 : 1], acaso(0.2, 0.36), { g: 260 }); } },
    fim(e) { for (let i = 0; i < 20; i++) parte(e.para.x + acaso(-10, 10), e.para.y + 6, acaso(-55, 55), acaso(-120, -30), AGUA[i % 3], acaso(0.3, 0.6), { g: 300, tam: i % 3 ? 2 : 3 }); },
  },
  // vento: três rajadas curvas, brancas com contorno, que varrem o alvo levando folhas
  vento: {
    dur: 0.38,
    desenha(c, e, k, tempo) {
      for (const [cor, dy, alfa] of [['#2f6f7a', 1, 0.45], ['', 0, 1]]) for (let r = 0; r < 3; r++) { const fase = r * 2.1 + tempo * 3;
        for (let i = 0; i < 14; i++) { const q = k * 1.25 - i * 0.03 - r * 0.06; if (q < 0 || q > 1.15) continue; const x = Math.round(entre(e.de.x, e.para.x, q)), y = Math.round(entre(e.de.y, e.para.y, q) + Math.sin(q * 9 + fase) * (7 + r * 3) + (r - 1) * 9) + dy;
          c.fillStyle = cor || VENTO[i < 4 ? 0 : 1]; c.globalAlpha = alfa * (1 - i / 16); c.fillRect(x, y, i < 5 ? 4 : 3, i < 3 ? 3 : 2); } }
      c.globalAlpha = 1;
    },
    passo(e, k) { if (Math.random() < 0.6) { const x = entre(e.de.x, e.para.x, k), y = entre(e.de.y, e.para.y, k); parte(x, y + acaso(-12, 12), (e.para.x - e.de.x) * 0.9 + acaso(-10, 10), acaso(-20, 20), Math.random() < 0.5 ? '#7fd06a' : VENTO[2], acaso(0.2, 0.36), { tam: 3 }); } },
    fim(e) { for (let i = 0; i < 16; i++) { const g = i / 16 * 6.283, v = acaso(40, 85); parte(e.para.x + Math.cos(g) * 6, e.para.y + Math.sin(g) * 6, Math.cos(g + 1.3) * v, Math.sin(g + 1.3) * v * 0.6, i % 4 === 0 ? '#7fd06a' : VENTO[i % 3], acaso(0.25, 0.45), { tam: i % 2 ? 2 : 3 }); } },
  },
  // raio: faíscas juntando em quem ataca, e o raio caindo do alto no alvo em dois clarões
  raio: {
    dur: 0.36,
    cria(e) { e.pts = []; let x = e.para.x + acaso(-10, 10); const passos = 7; for (let i = 0; i <= passos; i++) { const y = entre(-4, e.para.y, i / passos); e.pts.push([Math.round(i === passos ? e.para.x : x), Math.round(y)]); x += acaso(-12, 12); } },
    passo(e, k) { if (k < 0.3 && Math.random() < 0.7) parte(e.de.x + acaso(-10, 10), e.de.y + acaso(-10, 10), acaso(-20, 20), acaso(-20, 20), RAIO[Math.floor(Math.random() * 3)], 0.14, {}); },
    desenha(c, e, k) {
      if (!((k > 0.3 && k < 0.52) || k > 0.68)) return;
      for (const [larg, cor] of [[4, RAIO[2]], [2, RAIO[0]]]) { c.fillStyle = cor; for (let i = 1; i < e.pts.length; i++) { const [x0, y0] = e.pts[i - 1], [x1, y1] = e.pts[i], n = Math.max(1, Math.ceil((y1 - y0) / 2)); for (let s = 0; s <= n; s++) c.fillRect(Math.round(entre(x0, x1, s / n) - larg / 2), Math.round(entre(y0, y1, s / n)), larg, 3); } }
    },
    fim(e) { if (!FX.calmo) FX.clarao = 0.45; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, v = acaso(50, 120); parte(e.para.x, e.para.y, Math.cos(a) * v, Math.sin(a) * v, RAIO[i % 3], acaso(0.15, 0.3), {}); } },
  },
  // folhas (Planta): um cipó que sai de quem ataca e chicoteia até o alvo, com folhas rodando na ponta
  folhas: {
    dur: 0.4,
    desenha(c, e, k, tempo) {
      const dx = e.para.x - e.de.x, dy = e.para.y - e.de.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(8, Math.round(L / 4)), ate = Math.min(1, k * 1.15), pt = q => { const o = Math.sin(q * 9 - tempo * 20) * 7 * (1 - k * 0.8) * Math.min(1, q * 4); return [e.de.x + dx * q + nx * o, e.de.y + dy * q + ny * o]; };
      for (const [t, cor] of [[6, FOLHA[4]], [4, FOLHA[2]], [2, FOLHA[1]]]) { c.fillStyle = cor; for (let i = 0; i <= n; i++) { if (t === 2 && i % 2) continue; const [x, y] = pt(i / n * ate); bloco(c, x, y, t); } }
      for (let i = 2; i <= n; i += 4) { const [x, y] = pt(i / n * ate), s = i % 8 === 2 ? 1 : -1; folhinha(c, x + nx * 5 * s, y + ny * 5 * s, i >> 2); }
      const [px, py] = pt(ate), X = Math.round(px), Y = Math.round(py); c.fillStyle = FOLHA[4]; c.fillRect(X - 3, Y - 6, 7, 13); c.fillRect(X - 6, Y - 3, 13, 7); c.fillRect(X - 5, Y - 5, 11, 11); c.fillStyle = FOLHA[2]; c.fillRect(X - 2, Y - 5, 5, 11); c.fillRect(X - 5, Y - 2, 11, 5); c.fillRect(X - 4, Y - 4, 9, 9); c.fillStyle = FOLHA[1]; c.fillRect(X - 3, Y - 3, 5, 5); c.fillStyle = FOLHA[0]; c.fillRect(X - 2, Y - 3, 2, 2);
      for (let i = 0; i < 4; i++) { const a = tempo * 16 + i * 1.5708; folhinha(c, px + Math.cos(a) * 12, py + Math.sin(a) * 8, Math.floor(tempo * 14 + i)); }
    },
    passo(e, k) { if (Math.random() < 0.5) { const x = entre(e.de.x, e.para.x, k), y = entre(e.de.y, e.para.y, k); parte(x + acaso(-5, 5), y + acaso(-5, 5), acaso(-20, 20), acaso(-30, 5), FOLHA[1 + Math.floor(Math.random() * 2)], acaso(0.3, 0.5), { g: 90, folha: true }); } },
    fim(e) { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, v = acaso(35, 85); parte(e.para.x, e.para.y, Math.cos(a) * v, Math.sin(a) * v - 35, FOLHA[i % 4 === 0 ? 0 : 1 + i % 2], acaso(0.4, 0.75), { g: 150, folha: i % 4 !== 0 }); } },
  },
  // gelo: três lascas pontudas que voam em formação deixando um rastro de geada, e se estilhaçam no alvo
  gelo: {
    dur: 0.36,
    desenha(c, e, k) {
      const dx = e.para.x - e.de.x, dy = e.para.y - e.de.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      for (let i = 2; i >= 0; i--) {
        const q = k - i * 0.08; if (q <= 0) continue; const o = i === 0 ? 0 : i === 1 ? 8 : -8, x = e.de.x + dx * q - uy * o, y = e.de.y + dy * q + ux * o;
        c.fillStyle = GELO[0]; for (let r = 1; r <= 4; r++) { c.globalAlpha = 0.7 - r * 0.15; bloco(c, x - ux * (6 + r * 5), y - uy * (6 + r * 5), r < 3 ? 2 : 1); } c.globalAlpha = 1;
        for (const [g, cor] of [[2, GELO[3]], [0, GELO[2]], [-2, GELO[0]]]) { c.fillStyle = cor; for (let j = -5; j <= 6; j++) { const t = (j > 4 ? 1 : j > 2 ? 2 : j > -2 ? 4 : j > -4 ? 3 : 2) + g; if (t > 0) bloco(c, x + ux * j * 1.4 - (g < 0 ? uy : 0), y + uy * j * 1.4 + (g < 0 ? ux : 0), t); } }
      }
    },
    passo(e, k) { if (Math.random() < 0.6) { const x = entre(e.de.x, e.para.x, k), y = entre(e.de.y, e.para.y, k); parte(x + acaso(-6, 6), y + acaso(-6, 6), acaso(-12, 12), acaso(-6, 16), GELO[Math.random() < 0.5 ? 0 : 1], acaso(0.25, 0.45), { g: 40, tam: 1 + (Math.random() < 0.4) }); } },
    fim(e) { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + Math.random() * 0.3, v = acaso(45, 110); parte(e.para.x, e.para.y, Math.cos(a) * v, Math.sin(a) * v - 20, GELO[i % 3], acaso(0.3, 0.6), { g: 240, tam: i % 3 ? 2 : 3, risco: i % 2 === 0 }); } },
  },
  // sombra: uma bola de névoa escura, de olhos claros, que rasteja ondulando até o alvo e deixa fumaça pelo caminho
  sombra: {
    dur: 0.4,
    desenha(c, e, k, tempo) {
      const dx = e.para.x - e.de.x, dy = e.para.y - e.de.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pt = q => { const o = Math.sin(q * 8 + tempo * 5) * 6 * Math.sin(Math.min(1, q) * 3.1416); return [e.de.x + dx * q + nx * o, e.de.y + dy * q + ny * o]; };
      for (let i = 5; i >= 1; i--) { const q = k - i * 0.055; if (q <= 0) continue; const [x, y] = pt(q), t = 10 - i * 1.5; c.globalAlpha = 0.85 - i * 0.13; c.fillStyle = SOMBRA[3]; bloco(c, x, y, t + 2); c.fillStyle = SOMBRA[2]; bloco(c, x, y - 1, Math.max(2, t - 2)); } c.globalAlpha = 1;
      const [x, y] = pt(k), g = Math.floor(tempo * 16) % 2, dir = Math.sign(dx) || 1, X = Math.round(x), Y = Math.round(y);
      c.fillStyle = SOMBRA[3]; c.fillRect(X - 4, Y - 8, 9, 15); c.fillRect(X - 6, Y - 7, 13, 13); c.fillRect(X - 8, Y - 4, 17, 8); for (let i = 0; i < 3; i++) c.fillRect(X - 7 + i * 5 + g, Y + 5, 4, 4 + (i + g) % 2 * 2);
      c.fillStyle = SOMBRA[2]; c.fillRect(X - 3, Y - 7, 7, 13); c.fillRect(X - 5, Y - 6, 11, 11); c.fillRect(X - 7, Y - 3, 15, 6); for (let i = 0; i < 3; i++) c.fillRect(X - 6 + i * 5 + g, Y + 5, 2, 3 + (i + g) % 2 * 2); c.fillStyle = SOMBRA[1]; c.fillRect(X - 3, Y - 6, 5, 2); c.fillRect(X - 5, Y - 4, 2, 3);
      c.fillStyle = SOMBRA[0]; c.fillRect(X + dir * 2 - 3, Y - 2, 2, 4); c.fillRect(X + dir * 2 + 2, Y - 2, 2, 4);
    },
    passo(e, k) { if (Math.random() < 0.6) { const x = entre(e.de.x, e.para.x, k), y = entre(e.de.y, e.para.y, k); parte(x + acaso(-5, 5), y + acaso(-4, 6), acaso(-10, 10), acaso(-26, -6), SOMBRA[2 + Math.floor(Math.random() * 2)], acaso(0.25, 0.45), { tam: 2 + (Math.random() < 0.5) }); } },
    fim(e) { for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, v = acaso(20, 75); parte(e.para.x + acaso(-4, 4), e.para.y + acaso(-4, 4), Math.cos(a) * v, Math.sin(a) * v - 20, SOMBRA[i % 5 === 0 ? 0 : 1 + i % 3], acaso(0.35, 0.65), { tam: i % 3 ? 3 : 2 }); } },
  },
  // metal: um disco de lâminas que gira (cruz, xis, cruz...) soltando faíscas, e risca o alvo
  metal: {
    dur: 0.38,
    desenha(c, e, k, tempo) {
      const dx = e.para.x - e.de.x, dy = e.para.y - e.de.y, x = Math.round(e.de.x + dx * k), y = Math.round(e.de.y + dy * k - Math.sin(k * 3.1416) * 6), g = Math.floor(tempo * 26) % 2;
      c.fillStyle = METAL[1]; for (let i = 1; i <= 4; i++) { const kk = Math.max(0, k - i * 0.035); c.globalAlpha = 0.6 - i * 0.12; bloco(c, e.de.x + dx * kk, e.de.y + dy * kk - Math.sin(kk * 3.1416) * 6, 5 - i); } c.globalAlpha = 1;
      for (const [t, cor] of [[2, METAL[3]], [0, METAL[2]]]) { c.fillStyle = cor; if (g) { c.fillRect(x - 7 - t / 2, y - 1 - t / 2, 15 + t, 3 + t); c.fillRect(x - 1 - t / 2, y - 7 - t / 2, 3 + t, 15 + t); } else for (let i = -5; i <= 5; i++) { bloco(c, x + i + 0.5, y + i + 0.5, 3 + t); bloco(c, x + i + 0.5, y - i + 0.5, 3 + t); } }
      c.fillStyle = METAL[1]; if (g) { c.fillRect(x - 6, y - 1, 13, 1); c.fillRect(x - 1, y - 6, 1, 13); } else for (let i = -4; i <= 4; i++) { c.fillRect(x + i, y + i - 1, 1, 1); c.fillRect(x + i, y - i - 1, 1, 1); }
      c.fillStyle = METAL[3]; c.fillRect(x - 2, y - 2, 5, 5); c.fillStyle = METAL[0]; c.fillRect(x - 1, y - 1, 3, 3);
    },
    passo(e, k) { if (Math.random() < 0.7) { const x = entre(e.de.x, e.para.x, k), y = entre(e.de.y, e.para.y, k) - Math.sin(k * 3.1416) * 6; parte(x, y, (e.de.x - e.para.x) * 0.5 + acaso(-25, 25), acaso(-50, 10), FAISCA[Math.floor(Math.random() * 3)], acaso(0.15, 0.3), { g: 260, tam: 1, risco: true }); } },
    fim(e) { for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, v = acaso(60, 140); parte(e.para.x, e.para.y, Math.cos(a) * v, Math.sin(a) * v - 30, i % 4 === 0 ? METAL[2] : FAISCA[i % 3], acaso(0.25, 0.5), { g: 300, tam: i % 4 === 0 ? 3 : 1, risco: i % 4 !== 0 }); } },
  },
  // luta: um punho que avança com riscos de velocidade e cresce na chegada; no alvo, a pancada e as estrelas
  luta: {
    dur: 0.34,
    desenha(c, e, k) {
      const dx = e.para.x - e.de.x, dy = e.para.y - e.de.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, dir = Math.sign(dx) || 1, x = Math.round(e.de.x + dx * k), y = Math.round(e.de.y + dy * k), z = k > 0.7 ? 1 : 0;
      c.fillStyle = LUTA[0]; for (let i = 0; i < 3; i++) { c.globalAlpha = i === 1 ? 0.9 : 0.6; for (let s = 0; s < (i === 1 ? 12 : 8) && 9 + s * 1.4 < k * L; s += 2) bloco(c, x - ux * (9 + s * 1.4) - uy * (i - 1) * 5, y - uy * (9 + s * 1.4) + ux * (i - 1) * 5, 2); } c.globalAlpha = 1;
      const w = 15 + z * 2, h = 13 + z * 2, x0 = x - (w >> 1), y0 = y - (h >> 1), fr = dir > 0 ? x0 + w - 1 : x0;   // fr = a coluna da frente (os nós dos dedos)
      c.fillStyle = LUTA[3]; c.fillRect(x0 + 1, y0 - 1, w - 2, h + 2); c.fillRect(x0 - 1, y0 + 1, w + 2, h - 2); c.fillRect(x0, y0, w, h);
      c.fillStyle = PUNHO[1]; c.fillRect(x0 + 1, y0, w - 2, h); c.fillRect(x0, y0 + 1, w, h - 2); c.fillStyle = PUNHO[0]; c.fillRect(x0 + 1, y0, w - 2, 3);
      c.fillStyle = LUTA[2]; c.fillRect(dir > 0 ? x0 : x0 + w - 4, y0 + 1, 4, h - 2); c.fillStyle = LUTA[1]; c.fillRect(dir > 0 ? x0 : x0 + w - 4, y0 + 1, 4, 2);
      c.fillStyle = PUNHO[2]; for (let i = 1; i < 4; i++) c.fillRect(dir > 0 ? fr - 5 : fr, y0 + Math.round(i * h / 4), 6, 1);
      c.fillStyle = LUTA[3]; c.fillRect(x - 3, y0 + h - 5, 7, 5); c.fillStyle = PUNHO[1]; c.fillRect(x - 2, y0 + h - 4, 5, 3); c.fillStyle = PUNHO[0]; c.fillRect(x - 2, y0 + h - 4, 5, 1);
    },
    passo(e, k) { if (k > 0.2 && Math.random() < 0.4) parte(entre(e.de.x, e.para.x, k), entre(e.de.y, e.para.y, k) + acaso(-6, 6), (e.de.x - e.para.x) * 0.3, acaso(-10, 10), LUTA[Math.random() < 0.5 ? 0 : 1], 0.16, {}); },
    fim(e) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.4, v = acaso(60, 110); parte(e.para.x, e.para.y, Math.cos(a) * v, Math.sin(a) * v - 30, i % 2 ? '#ffc93c' : '#fff3d6', acaso(0.35, 0.6), { g: 160, estrela: true }); } for (let i = 0; i < 8; i++) { const a = Math.random() * 6.283, v = acaso(30, 80); parte(e.para.x, e.para.y, Math.cos(a) * v, Math.sin(a) * v, LUTA[i % 3], acaso(0.2, 0.4), { tam: i % 2 ? 2 : 3 }); } },
  },
};

// ---------- marcas (1.14): mais quadros em cada golpe ----------
// Cada golpe tem começo, meio e fim: quem ataca junta força (carga), o efeito viaja, o acerto abre um anel e um clarão em estrela
// (no golpe físico, dois cortes) e o alvo fica um instante com o rastro do tipo. São desenhos feitos de blocos, com no máximo 28 ao mesmo tempo.
// 1.16: cada um dos dez tipos tem o seu rastro; Sombra, Metal e Luta têm também o seu sinal no acerto (garras, lâmina e pancada);
// o golpe forte ganha explosão e pilar de luz; e as condições, a cura, a proteção e os atributos têm marcas próprias.
const MAX_MARCAS = 28, CORES = { labareda: FOGO, pedras: PEDRA, onda: AGUA, vento: VENTO, raio: RAIO, folhas: FOLHA, gelo: GELO, sombra: SOMBRA, metal: METAL, luta: LUTA };
const RESTO = { labareda: ['chamas', 0.6], pedras: ['nuvem', 0.5], onda: ['ondula', 0.5], vento: ['giro', 0.45], raio: ['faisca', 0.38], folhas: ['cipo', 0.6], gelo: ['floco', 0.62], sombra: ['nevoa', 0.6], metal: ['tinido', 0.5], luta: ['tonta', 0.45] };
const SINAL = { sombra: ['garras', 0.28], metal: ['lamina', 0.24], luta: ['pancada', 0.3] };
const POR_CIMA = new Set(['golpe', 'carga', 'estrela', 'corte', 'garras', 'lamina', 'pancada', 'explosao', 'pilar', 'tinido', 'tonta', 'setas', 'mais', 'zzz', 'bolhaG', 'gotaC', 'lampejo', 'labaredaC']);   // o que se desenha por cima do golpe; o resto fica no chão e em volta
const marca = (tipo, x, y, dur, cores, o) => { if (FX.marcas.length < MAX_MARCAS) FX.marcas.push({ tipo, x, y, dur, cores: cores || ['#ffffff', '#fff3d6', '#d6cfe0'], t: 0, ...o }); };
// 2.0: o acerto pintado do elemento: abre depressa, segura um instante e se desfaz em pedaços
const TROCADOS = new Set(['garras', 'lamina', 'pancada', 'estrela', 'corte', 'explosao']);   // o que a pintura substitui
const MARCAS = {
  golpe(c, m, k) {
    if (!temGolpes()) return; const T = 1.35 + m.g * 0.34, y = m.y - (m.elem === 'onda' || m.elem === 'vento' ? 4 : 0);
    if (k < 0.55) { const q = k / 0.55, s = q < 0.35 ? 0.5 + q / 0.35 * 0.62 : 1.12 - (q - 0.35) * 0.18; desenharGolpe(c, m.elem, 2, m.x, y, T * s); }
    if (k > 0.42) { const q = (k - 0.42) / 0.58; c.globalAlpha = 1 - q * q; desenharGolpe(c, m.elem, 3, m.x, y + q * 5, T * (0.95 + q * 0.45)); c.globalAlpha = 1; }
  },
  // carga: oito blocos girando e fechando em quem ataca, com um miolo que cresce (no golpe forte, duas voltas e riscos que chegam de longe)
  carga(c, m, k) {
    const forte = m.g > 1, r = (forte ? 32 : 20) * (1 - k) + 3, n = forte ? 12 : 8;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k * 5; c.fillStyle = m.cores[i % 2]; bloco(c, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * 0.7, k > 0.6 ? 3 : 2); }
    if (forte) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 - k * 7, q = (k * 2.2 + i * 0.13) % 1, r0 = 44 * (1 - q) + 6; c.fillStyle = m.cores[1]; c.globalAlpha = q; for (let s = 0; s < 3; s++) bloco(c, m.x + Math.cos(a) * (r0 + s * 3), m.y + Math.sin(a) * (r0 + s * 3) * 0.7, 2); } c.globalAlpha = 1; }
    c.fillStyle = m.cores[2] || m.cores[1]; bloco(c, m.x, m.y, (forte ? 4 : 2) + Math.round(k * (forte ? 8 : 5)) + 2); c.fillStyle = m.cores[0]; bloco(c, m.x, m.y, (forte ? 4 : 2) + Math.round(k * (forte ? 8 : 5)));
  },
  // anel: a onda de choque do acerto, que abre e afina
  anel(c, m, k) { const r = m.r0 + (m.r1 - m.r0) * (1 - (1 - k) * (1 - k)), n = Math.max(10, Math.round(r * 0.9)), t = k < 0.35 ? 3 : k < 0.7 ? 2 : 1; c.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; for (let i = 0; i < n; i++) { const a = i / n * 6.283; if (k > 0.7 && i % 2) continue; c.fillStyle = m.cores[i % 3 ? 1 : 0]; bloco(c, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * 0.62, t); } c.globalAlpha = 1; },
  // estrela: o clarão de quatro pontas no ponto do acerto (cresce e some)
  estrela(c, m, k) { const s = Math.round(Math.sin(k * 3.1416) * m.tam); if (s < 1) return; c.fillStyle = m.cores[1]; c.fillRect(Math.round(m.x) - s, Math.round(m.y) - 1, s * 2 + 1, 3); c.fillRect(Math.round(m.x) - 1, Math.round(m.y) - s, 3, s * 2 + 1); c.fillStyle = m.cores[0]; c.fillRect(Math.round(m.x) - s + 1, Math.round(m.y), s * 2 - 1, 1); c.fillRect(Math.round(m.x), Math.round(m.y) - s + 1, 1, s * 2 - 1); bloco(c, m.x + 0.5, m.y + 0.5, 3); },
  // corte: dois riscos cruzados que se desenham de uma ponta à outra e somem pela mesma ponta
  corte(c, m, k) { for (let r = 0; r < 2; r++) { const q = Math.min(1, Math.max(0, (k - r * 0.18) / 0.55)), sai = Math.max(0, (k - 0.55 - r * 0.1) / 0.35), n = 12, s = r ? -1 : 1; for (let i = Math.floor(sai * n); i < Math.floor(q * n); i++) { const u = i / n - 0.5, x = m.x + u * 26 * s * m.dir, y = m.y + u * 22 + Math.sin((u + 0.5) * 3.1416) * -4; c.fillStyle = m.cores[1]; bloco(c, x, y, 3); c.fillStyle = '#ffffff'; bloco(c, x, y, i > n * q - 3 ? 2 : 1); } } },
  // nuvem: poeira ou fumaça em três bolas que abrem, sobem e somem
  nuvem(c, m, k) { c.globalAlpha = k < 0.4 ? 0.85 : 0.85 * (1 - (k - 0.4) / 0.6); for (let i = 0; i < 3; i++) { const t = 3 + Math.round(k * 5) - i, x = m.x + (i - 1) * (5 + k * 9), y = m.y + 8 - k * (8 + i * 3); c.fillStyle = m.cores[i]; bloco(c, x, y, Math.max(2, t)); c.fillStyle = m.cores[0]; bloco(c, x - 1, y - 1, Math.max(1, t - 3)); } c.globalAlpha = 1; },
  // chamas: três línguas de fogo no chão do alvo, que tremem e baixam
  chamas(c, m, k, tempo) { for (let i = 0; i < 3; i++) { const x = Math.round(m.x + (i - 1) * 7), h = Math.max(0, Math.round((9 - Math.abs(i - 1) * 3) * (1 - k) + Math.sin(tempo * 26 + i * 2.1) * 2)); if (h < 1) continue; c.fillStyle = FOGO[3]; c.fillRect(x - 2, m.y + 10 - h, 5, h); c.fillStyle = FOGO[2]; c.fillRect(x - 1, m.y + 10 - h + 1, 3, Math.max(1, h - 1)); c.fillStyle = FOGO[1]; c.fillRect(x, m.y + 10 - Math.round(h * 0.6), 1, Math.max(1, Math.round(h * 0.6))); } },
  // ondula: dois anéis de água achatados que abrem no chão
  ondula(c, m, k) { for (let r = 0; r < 2; r++) { const q = k * 1.3 - r * 0.3; if (q <= 0 || q >= 1) continue; const rx = 6 + q * 20, n = 14; c.globalAlpha = 1 - q; c.fillStyle = AGUA[r ? 1 : 0]; for (let i = 0; i < n; i++) { const a = i / n * 6.283; c.fillRect(Math.round(m.x + Math.cos(a) * rx), Math.round(m.y + 12 + Math.sin(a) * rx * 0.3), 2, 1); } } c.globalAlpha = 1; },
  // giro: dois arcos de vento rodando em volta do alvo
  giro(c, m, k, tempo) { c.globalAlpha = 1 - k * k; for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const a = tempo * 14 + r * 3.1416 + i * 0.22, raio = 13 + r * 4 - k * 4; c.fillStyle = VENTO[i < 3 ? 0 : 1]; c.fillRect(Math.round(m.x + Math.cos(a) * raio), Math.round(m.y + Math.sin(a) * raio * 0.5 - r * 6), i < 2 ? 3 : 2, 2); } c.globalAlpha = 1; },
  // faisca: raiozinhos curtos pulando em volta do alvo, um quadro sim e um não
  faisca(c, m, k, tempo) { const q = Math.floor(tempo * 22); if (q % 2) return; for (let i = 0; i < 3; i++) { let x = m.x + Math.sin(q * 1.7 + i * 2.4) * 14, y = m.y - 10 + Math.cos(q * 2.3 + i * 1.9) * 12; c.fillStyle = RAIO[i % 2 ? 1 : 0]; for (let s = 0; s < 4; s++) { c.fillRect(Math.round(x), Math.round(y), 2, 2); x += (s % 2 ? -3 : 3); y += 2; } } },
  // cipo (Planta): duas voltas de cipó que se fecham na frente do alvo, com folhas caindo
  cipo(c, m, k, tempo) {
    c.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; const ate = Math.min(1, k * 2.4) * 3.1416;
    for (let r = 0; r < 2; r++) for (const [t, cor] of [[5, FOLHA[4]], [3, FOLHA[2]], [0, FOLHA[1]]]) { c.fillStyle = cor; for (let i = 0; i <= 12; i++) { const a = r ? i / 12 * ate : 3.1416 - i / 12 * ate, x = m.x + Math.cos(a) * (16 - r * 2 - k * 3), y = m.y + 15 - r * 13 + Math.sin(a) * 4; if (t) bloco(c, x, y, t); else if (i % 4 === 2) c.fillRect(Math.round(x) - 1, Math.round(y) - 4, 3, 2); } }
    for (let i = 0; i < 3; i++) folhinha(c, m.x + (i - 1) * 11 + Math.sin(k * 8 + i * 2) * 3, m.y - 14 + k * (22 + i * 4), Math.floor(tempo * 10 + i));
    c.globalAlpha = 1;
  },
  // floco (Gelo): um floco de neve que abre girando sobre o alvo, e espinhos de geada que nascem no chão e derretem
  floco(c, m, k) {
    const s = Math.round(Math.sin(Math.min(1, k * 1.7) * 1.5708) * 9), gira = Math.floor(k * 5) % 2, x = Math.round(m.x), y = Math.round(m.y - 6), env = k < 0.25 ? k / 0.25 : k > 0.7 ? (1 - k) / 0.3 : 1;
    for (let i = 0; i < 5; i++) cristal(c, m.x + (i - 2) * 7, m.y + 23, Math.round(env * (4 + (i * 3) % 4)), (i - 2) * 0.12);
    c.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
    for (const [o, claro] of [[1, 0], [0, 1]]) for (let b = 0; b < 8; b++) {
      const reto = b % 2 === 0, dx = [1, 1, 0, -1, -1, -1, 0, 1][b], dy = [0, 1, 1, 1, 0, -1, -1, -1][b], n = Math.round(s * (reto === !gira ? 1 : 0.6) * (reto ? 1 : 0.75));
      for (let i = 1; i <= n; i++) { c.fillStyle = !claro ? GELO[3] : i > n - 2 ? GELO[0] : GELO[1]; c.fillRect(x + dx * i + o, y + dy * i + o, 2, 2); }
      if (n > 4 && claro) { c.fillStyle = GELO[0]; const i = Math.round(n * 0.6); c.fillRect(x + dx * i - dy * 2, y + dy * i + dx * 2, 2, 2); c.fillRect(x + dx * i + dy * 2, y + dy * i - dx * 2, 2, 2); }
    }
    c.fillStyle = GELO[0]; c.fillRect(x - 1, y - 1, 4, 4); c.globalAlpha = 1;
  },
  // garras (Sombra): três rasgos escuros de miolo roxo que descem pelo alvo e somem pela mesma ponta
  garras(c, m, k) {
    for (const [g, cor] of [[2, SOMBRA[3]], [0, SOMBRA[1]], [-2, SOMBRA[0]]]) { c.fillStyle = cor; for (let r = 0; r < 3; r++) { const q = Math.min(1, Math.max(0, (k - r * 0.1) / 0.45)), sai = Math.max(0, (k - 0.55 - r * 0.06) / 0.33), n = 13;
      for (let i = Math.floor(sai * n); i < Math.floor(q * n); i++) { const u = i / n - 0.5, t = (Math.abs(u) > 0.36 ? 2 : Math.abs(u) > 0.2 ? 3 : 4) + g; if (t > 0 && (g >= 0 || i > n * q - 4)) bloco(c, m.x + ((r - 1) * 9 - u * 12) * m.dir, m.y + u * 32 + (r - 1) * 2, t); } } }
  },
  // nevoa (Sombra): cinco bolas de fumaça escura que sobem do chão do alvo, abrem e somem
  nevoa(c, m, k) { c.globalAlpha = k < 0.3 ? 0.8 : 0.8 * (1 - (k - 0.3) / 0.7); for (let i = 0; i < 5; i++) { const t = 4 + Math.round(k * 6) - (i % 2) * 2, x = m.x + (i - 2) * (5 + k * 6), y = m.y + 18 - k * (10 + (i % 3) * 6); c.fillStyle = SOMBRA[3]; bloco(c, x, y, t + 2); c.fillStyle = SOMBRA[2]; bloco(c, x, y - 1, Math.max(1, t - 1)); } c.globalAlpha = 1; },
  // lamina (Metal): um risco de aço, comprido e reto, que atravessa o alvo e termina num brilho
  lamina(c, m, k) {
    const q = Math.min(1, k / 0.35), sai = Math.max(0, (k - 0.5) / 0.5), n = 18;
    for (const [t, cor] of [[5, METAL[3]], [3, METAL[1]], [1, METAL[0]]]) { c.fillStyle = cor; for (let i = Math.floor(sai * n); i < Math.floor(q * n); i++) { const u = i / n - 0.5; bloco(c, m.x + u * 38 * m.dir, m.y + u * 26 - 1, Math.abs(u) > 0.4 ? Math.max(1, t - 2) : t); } }
    if (k > 0.25 && k < 0.8) brilho(c, m.x + 0.47 * 38 * m.dir, m.y + 0.47 * 26 - 1, Math.round(Math.sin((k - 0.25) / 0.55 * 3.1416) * 6), METAL[1], METAL[0]);
  },
  // tinido (Metal): três brilhos de aço que piscam um depois do outro em volta do alvo
  tinido(c, m, k) { for (let i = 0; i < 3; i++) { const q = k * 2.6 - i * 0.7; if (q > 0 && q < 1) brilho(c, m.x + [-13, 11, -2][i], m.y + [-12, -3, 11][i], Math.round(Math.sin(q * 3.1416) * 4), METAL[1], METAL[0]); } },
  // pancada (Luta): a estrela de pancada dos quadrinhos, de oito pontas, que estoura, assenta e some
  pancada(c, m, k) {
    const e = k < 0.2 ? k / 0.2 * 1.25 : k < 0.36 ? 1.25 - (k - 0.2) / 0.16 * 0.25 : 1; c.globalAlpha = k < 0.65 ? 1 : 1 - (k - 0.65) / 0.35;
    for (const [f, cor] of [[1, LUTA[2]], [0.72, '#ffe066'], [0.42, '#ffffff']]) { c.fillStyle = cor; for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.39, L = (i % 2 ? 10 : 17) * e * f; for (let r = 0; r <= L; r += 1.5) bloco(c, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * 0.85, (r > L * 0.66 ? 2 : r > L * 0.33 ? 3 : 5) * (f < 0.5 ? 0.7 : 1)); } }
    c.globalAlpha = 1;
  },
  // tonta (Luta): três estrelinhas que saltam do alvo depois da pancada
  tonta(c, m, k) { c.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; for (let i = 0; i < 3; i++) { const a = -1.5708 + (i - 1) * 0.8, r = 12 + k * 14; estrela5(c, m.x + Math.cos(a) * r, m.y - 4 + Math.sin(a) * r + k * k * 10, i === 1, TONTO); } c.globalAlpha = 1; },
  // explosao: os oito raios do golpe forte, que partem do acerto e somem para fora
  explosao(c, m, k) { c.globalAlpha = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45; for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.39, r0 = 7 + k * 18, r1 = r0 + (1 - k) * 20; c.fillStyle = m.cores[i % 2 ? 1 : 0]; for (let r = r0; r < r1; r += 3) bloco(c, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * 0.75, k < 0.4 ? 3 : 2); } c.globalAlpha = 1; },
  // pilar: a coluna de luz do golpe forte, que desce no alvo, engrossa e some (não aparece com "reduzir tremor e flashes")
  pilar(c, m, k) { const w = Math.round(Math.sin(k * 3.1416) * 9) + 2, x = Math.round(m.x); c.globalAlpha = 0.45; c.fillStyle = m.cores[1]; c.fillRect(x - w - 2, m.y - 200, w * 2 + 5, 224); c.globalAlpha = 0.8; c.fillStyle = m.cores[0]; c.fillRect(x - w + 1, m.y - 200, w * 2 - 1, 224); c.globalAlpha = 1; },
  // labaredaC: a queimadura arde — cinco línguas de fogo sobem dos pés de quem está queimando e baixam
  labaredaC(c, m, k, tempo) { for (let i = 0; i < 5; i++) chama(c, m.x + (i - 2) * 6, m.y + 1, Math.round(Math.sin(k * 3.1416) * (20 - Math.abs(i - 2) * 4)), tempo + i * 1.3); },
  // bolhaG: o veneno ferve — uma bolha grande incha no corpo e estoura em oito gotas
  bolhaG(c, m, k) {
    if (k < 0.55) { bolha(c, m.x, m.y - k * 6, 2 + Math.round(k / 0.55 * 5), VENENO); return; }
    const q = (k - 0.55) / 0.45; c.globalAlpha = 1 - q; for (let i = 0; i < 8; i++) { const a = i * 0.7854; c.fillStyle = VENENO[1 + i % 2]; bloco(c, m.x + Math.cos(a) * (8 + q * 14), m.y - 3 + Math.sin(a) * (8 + q * 14) + q * q * 8, q < 0.5 ? 3 : 2); } c.globalAlpha = 1;
  },
  // gotaC: a ferida aberta — uma gota cai do corpo e respinga no chão
  gotaC(c, m, k) {
    if (k < 0.6) { const q = k / 0.6; gota(c, m.x, m.y + q * q * (m.chao - m.y - 3), m.cores); return; }
    const q = (k - 0.6) / 0.4; c.globalAlpha = 1 - q; c.fillStyle = m.cores[1]; for (let i = 0; i < 4; i++) c.fillRect(Math.round(m.x + (i - 1.5) * (3 + q * 6)), Math.round(m.chao - 2 - Math.sin(q * 3.1416) * (i % 2 ? 5 : 3)), 2, 2); c.globalAlpha = 1;
  },
  // lampejo: o gelo estala — um brilho de quatro pontas no bloco de gelo
  lampejo(c, m, k) { brilho(c, m.x, m.y, Math.round(Math.sin(k * 3.1416) * 8), GELO[1], GELO[0]); brilho(c, m.x - 9, m.y + 8, Math.round(Math.sin(Math.min(1, k * 1.5) * 3.1416) * 3), GELO[0]); },
  // zzz: o sono pesa — um Z grande sobe da cabeça e some
  zzz(c, m, k) { c.globalAlpha = k < 0.15 ? k / 0.15 : k > 0.6 ? (1 - k) / 0.4 : 1; letraZ(c, m.x - 5 + k * 6 * (m.lado || 1), m.y - k * 12, k < 0.15 ? 8 : 10, SONO[0], SONO[3]); c.globalAlpha = 1; },
  // setas: atributo que subiu (verdes, para cima) ou caiu (vermelhas, para baixo): três setinhas, uma depois da outra
  setas(c, m, k) {
    const s = m.sobe ? 1 : -1, forma = (x, y) => { for (let j = 0; j < 3; j++) c.fillRect(x - j, y + s * j, 1 + 2 * j, 1); for (let j = 3; j < 7; j++) c.fillRect(x - 1, y + s * j, 3, 1); };
    for (let i = 0; i < 3; i++) { const q = k * 1.5 - i * 0.22; if (q <= 0 || q >= 1) continue; const x = Math.round(m.x + (i - 1) * 11), y = Math.round(m.y - s * (q * 22 - 8)); c.globalAlpha = q > 0.7 ? (1 - q) / 0.3 : 1; c.fillStyle = m.cores[1]; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) forma(x + ox, y + oy); c.fillStyle = m.cores[0]; forma(x, y); }
    c.globalAlpha = 1;
  },
  // mais: a cura — três cruzinhas verdes que sobem do corpo
  mais(c, m, k) { for (let i = 0; i < 3; i++) { const q = k * 1.5 - i * 0.22; if (q <= 0 || q >= 1) continue; const x = Math.round(m.x + (i - 1) * 10 + (i === 1 ? 0 : 2)), y = Math.round(m.y + 6 - q * 24); c.globalAlpha = q > 0.7 ? (1 - q) / 0.3 : 1; c.fillStyle = m.cores[1]; c.fillRect(x - 3, y - 1, 7, 3); c.fillRect(x - 1, y - 3, 3, 7); c.fillStyle = m.cores[0]; c.fillRect(x - 2, y, 5, 1); c.fillRect(x, y - 2, 1, 5); } c.globalAlpha = 1; },
};
// quanto dura a viagem de um golpe, em segundos (o bote de quem ataca dura o mesmo, para os dois chegarem juntos)
export const duracaoDoGolpe = (visual, fisico) => (TIPOS[visual] ? TIPOS[visual].dur * (fisico ? 0.6 : 1) : 0);
// quem ataca junta força: a marca fica no corpo dele pelo tempo do impulso. grau 2 = golpe forte (mais blocos, riscos chegando de longe)
export function carga(visual, x, y, dur = 0.17, grau = 0) { marca('carga', x, y, dur, CORES[visual], { g: grau }); }
// golpe de corpo (sem tipo): só o corte e a estrela no alvo
export function batida(x, y, dir = 1) { marca('corte', x, y, 0.2, null, { dir }); marca('estrela', x, y, 0.16, null, { tam: 7 }); }
// a poeira que sobe dos pés: no bote, no pouso e no tombo
export function poeira(x, y) { marca('nuvem', x, y - 10, 0.34, ['#efe6d2', '#d8cdb8', '#b9ab92']); }
// sinais curtos no corpo: atributo que subiu ou caiu, cura e proteção
export function sinalDeAtributo(x, y, sobe) { marca('setas', x, y, 0.75, sobe ? ['#8be37f', '#1b5e2a'] : ['#ff8f7a', '#7a1f1a'], { sobe: !!sobe }); }
export function sinalDeCura(x, y) { marca('mais', x, y, 0.7, ['#eaffc2', '#3aa84a']); }
export function sinalDeEscudo(x, y) { marca('anel', x, y, 0.4, ['#e2fffa', '#22b8a6'], { r0: 30, r1: 17 }); marca('anel', x, y, 0.55, ['#e2fffa', '#22b8a6'], { r0: 40, r1: 19 }); }
function aoAcertar(e) {
  const cores = CORES[e.tipo], { x, y } = e.para, g = e.grau, dir = Math.sign(e.para.x - e.de.x) || 1, s = SINAL[e.tipo];
  marca('golpe', x, y, 0.46 + g * 0.08, cores, { elem: e.tipo, g });
  marca('estrela', x, y, 0.16 + g * 0.03, cores, { tam: (e.fisico ? 6 : 9) + g * 3 }); marca('anel', x, y, 0.3, cores, { r0: 4, r1: (e.fisico ? 20 : 28) + g * 5 });
  if (s) marca(s[0], x, y, s[1], cores, { dir }); else if (e.fisico) marca('corte', x, y, 0.2, cores, { dir });
  if (!e.fisico || s) marca('anel', x, y, 0.42, cores, { r0: 2, r1: 18 });
  if (g > 1) { marca('explosao', x, y, 0.36, cores); marca('anel', x, y, 0.5, cores, { r0: 10, r1: 46 }); if (!FX.calmo) marca('pilar', x, y, 0.2, cores); e.T.fim(e); }
  const r = RESTO[e.tipo]; if (r) marca(r[0], x, y, r[1] * (g > 1 ? 1.3 : 1), r[0] === 'nuvem' ? ['#efe6d2', '#d8cdb8', '#b9ab92'] : cores);
}

// Lança o efeito de um golpe, de quem ataca até o alvo. Golpe físico é curto e acontece junto do alvo. Devolve uma promessa que se cumpre no acerto.
// grau: 0 = golpe comum · 1 = golpe médio (acerto um pouco maior) · 2 = golpe forte (três de uma vez, explosão, pilar de luz e o dobro de estilhaços)
export function lancar(tipo, de, para, fisico, grau = 0) {
  const T = TIPOS[tipo]; if (!T) return Promise.resolve();
  if (fisico) de = { x: entre(de.x, para.x, 0.6), y: entre(de.y, para.y, 0.6) };
  const L = Math.hypot(para.x - de.x, para.y - de.y) || 1, lado = tipo === 'raio' ? [15, 0] : [Math.round(-(para.y - de.y) / L * 10), Math.round((para.x - de.x) / L * 10)];
  return new Promise(res => { const e = { tipo, T, de, para, fisico: !!fisico, grau: grau | 0, lado, t: 0, dur: T.dur * (fisico ? 0.6 : 1), res }; if (T.cria) T.cria(e); FX.lista.push(e); });
}
// O acerto: a cena congela 60 ms, a câmera treme 3 px (no crítico, o dobro; no golpe forte, 8 px por mais tempo). Com "reduzir tremor e flashes", não treme.
export function impacto(crit, forte) {
  FX.pare = forte ? 0.14 : crit ? 0.12 : 0.06; if (!FX.calmo) { FX.tremor = forte ? 0.42 : crit ? 0.34 : 0.22; FX.forca = forte ? 8 : crit ? 6 : 3; }
  FX.registro.push({ crit: !!crit, forte: !!forte, pare: FX.pare, forca: FX.calmo ? 0 : FX.forca }); if (FX.registro.length > 30) FX.registro.shift();
}
// estrelas da captura que deu certo
export function estrelas(x, y) { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + Math.random() * 0.3, v = acaso(50, 110); FX.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, cor: i % 2 ? '#ffc93c' : '#fff3d6', vida: acaso(0.7, 1.1), t: 0, g: 110, tam: 2, estrela: true }); } }

// ---------- uma vez por quadro ----------
// dt = tempo da cena (zero enquanto ela está congelada); real = tempo de verdade
export function passoEfeitos(dt, real) {
  if (FX.pare > 0) FX.pare = Math.max(0, FX.pare - real);
  if (FX.tremor > 0) FX.tremor = Math.max(0, FX.tremor - real);
  if (FX.clarao > 0) FX.clarao = Math.max(0, FX.clarao - real * 3);
  FX.escuro += (FX.escuroAlvo - FX.escuro) * Math.min(1, real * 9);
  for (let i = FX.lista.length - 1; i >= 0; i--) { const e = FX.lista[i]; e.t += dt; const k = Math.min(1, e.t / e.dur); if (dt > 0 && e.T.passo) e.T.passo(e, k, dt); if (k >= 1) { FX.lista.splice(i, 1); e.T.fim(e); aoAcertar(e); e.res(); } }
  for (let i = FX.marcas.length - 1; i >= 0; i--) { const m = FX.marcas[i]; m.t += dt; if (m.t >= m.dur) FX.marcas.splice(i, 1); }
  for (let i = FX.parts.length - 1; i >= 0; i--) { const p = FX.parts[i]; p.t += dt; if (p.t > p.vida) { FX.parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (p.fogo) p.vy -= 60 * dt; if (p.folha) p.x += Math.sin(p.t * 9 + p.vida * 20) * 26 * dt; }
}
// o deslocamento da câmera neste quadro (em pixels inteiros)
export function tremorAgora(tempo) { if (FX.tremor <= 0) return [0, 0]; const f = FX.forca * Math.min(1, FX.tremor / 0.12); return [Math.round(Math.sin(tempo * 97) * f), Math.round(Math.cos(tempo * 83) * f * 0.6)]; }
// o disparo: com a folha pintada aberta, a figura do elemento viaja virada para o alvo; sem ela, o desenho em código de sempre
function voo(c, e, k, tempo) {
  if (!temGolpes()) return e.T.desenha(c, e, k, tempo);
  const dx = e.para.x - e.de.x, dy = e.para.y - e.de.y, dir = Math.sign(dx) || 1, ang = Math.atan2(dy, dx), q = Math.floor(tempo * 14) % 2, cresce = Math.min(1, 0.45 + k * 1.6), t = e.tipo;
  let x = e.de.x + dx * k, y = e.de.y + dy * k, rot = ang, esc = 1.05 * cresce, vira = dir < 0;
  if (t === 'pedras') { y -= Math.sin(k * 3.1416) * 26; rot = k * 9 * dir; vira = false; } else if (t === 'folhas' || t === 'metal') { rot = tempo * 15 * dir; vira = false; } else if (t === 'vento') { y += Math.sin(k * 9) * 6; rot = ang + tempo * 13; }
  else if (t === 'onda') { y += 6; rot = Math.max(-0.35, Math.min(0.35, dir > 0 ? dy / Math.abs(dx || 1) : -dy / Math.abs(dx || 1))); if (dir < 0) { c.save(); c.translate(x, y); c.scale(-1, 1); desenharGolpe(c, t, q, 0, 0, esc * 1.25, -rot); c.restore(); return; } vira = false; esc *= 1.25; }
  else if (t === 'sombra') y += Math.sin(k * 8 + tempo * 5) * 5;
  if (t !== 'pedras' && t !== 'onda') for (let i = 2; i >= 1; i--) { const kk = k - i * 0.09; if (kk <= 0) continue; c.globalAlpha = 0.34 - i * 0.1; desenharGolpe(c, t, q, x - dx * i * 0.09, y - dy * i * 0.09, esc * (1 - i * 0.12), rot, vira); } c.globalAlpha = 1;   // o rastro
  desenharGolpe(c, t, q, x, y, esc, rot, vira); if (t === 'raio' && k > 0.62) e.T.desenha(c, e, k, tempo);   // o raio ainda cai do céu na chegada
}
export function desenharEfeitos(c, tempo) {
  for (const m of FX.marcas) if (!POR_CIMA.has(m.tipo) && !(TROCADOS.has(m.tipo) && temGolpes())) MARCAS[m.tipo](c, m, m.t / m.dur, tempo);   // o que fica no chão e em volta vai por baixo do efeito
  for (const e of FX.lista) {
    const k = Math.min(1, e.t / e.dur);
    if (e.grau > 1 && k > 0.1) for (const s of [-1, 1]) { c.save(); c.translate(e.lado[0] * s, e.lado[1] * s); voo(c, e, k - 0.1, tempo); c.restore(); }   // golpe forte: três de uma vez, os dois de fora um pouco atrás
    voo(c, e, k, tempo);
  }
  for (const m of FX.marcas) if (POR_CIMA.has(m.tipo) && !(TROCADOS.has(m.tipo) && temGolpes())) MARCAS[m.tipo](c, m, m.t / m.dur, tempo);
  for (const p of FX.parts) {
    const x = Math.round(p.x), y = Math.round(p.y), tam = p.t > p.vida * 0.7 ? Math.max(1, p.tam - 1) : p.tam; c.fillStyle = p.cor;
    if (p.estrela) { if (Math.floor((p.t + p.x) * 12) % 3 === 0) continue; c.fillRect(x - 2, y, 5, 1); c.fillRect(x, y - 2, 1, 5); }   // estrelinha de quatro pontas que cintila
    else if (p.folha) { const q = Math.floor((p.t + p.vida) * 10) % 2; c.fillRect(x, y, q ? 3 : 2, q ? 2 : 3); }                     // folha que vira no ar
    else if (p.risco) { c.fillRect(x, y, tam, tam); c.fillRect(Math.round(p.x - p.vx * 0.02), Math.round(p.y - p.vy * 0.02), 1, 1); c.fillRect(Math.round(p.x - p.vx * 0.04), Math.round(p.y - p.vy * 0.04), 1, 1); }   // faísca ou lasca: um risco na direção em que voa
    else c.fillRect(x, y, tam, tam);
  }
}

// ---------- condições (1.16): o sinal que fica na criatura enquanto a condição dura ----------
// Não são partículas: cada sinal é desenhado a cada quadro, a partir do relógio da cena, em cima do contorno do corpo (client/batalha/cena.js dá os pontos).
// b = o corpo na tela: { x (meio), y0 (alto), y1 (pés), esq, dir, topo: 7 pontos do alto do contorno, lados: 6 pontos dos lados, chao, lado (+1 ou -1: para fora, longe do rival) }.
// Cada condição: tom (a cor que tinge o corpo, ou nada), parada (o corpo não respira), desenha(c, b, t, frente, calmo) — chamada duas vezes,
// uma atrás do corpo (frente = false) e uma na frente. Com "reduzir tremor e flashes" há menos peças e elas andam mais devagar.
export const CONDICOES = {
  // queimadura: línguas de fogo atrás e na frente do corpo (lambendo o contorno) e brasas que sobem
  queimadura: {
    tom: null,
    desenha(c, b, t, frente, calmo) {
      const P = b.topo, v = calmo ? 5 : 13, alt = b.y1 - b.y0, pisca = (i, base) => base + Math.round(Math.sin(t * v + i * 2.1) * 2 + Math.sin(t * v * 0.37 + i) * 1.5);
      if (!frente) { chama(c, P[3][0], P[3][1] + 5, pisca(3, 16), t + 3); chama(c, P[b.lado > 0 ? 5 : 1][0], P[b.lado > 0 ? 5 : 1][1] + 5, pisca(5, 13), t + 5); if (!calmo) chama(c, P[b.lado > 0 ? 0 : 6][0], P[b.lado > 0 ? 0 : 6][1] + 5, pisca(6, 10), t + 6); return; }
      chama(c, P[b.lado > 0 ? 1 : 5][0], P[b.lado > 0 ? 1 : 5][1] + 4, pisca(1, 10), t + 1); chama(c, b.lados[3][0], b.lados[3][1] + 3, pisca(2, 9), t + 2); chama(c, b.lados[4][0], b.lados[4][1] + 3, pisca(4, 8), t + 4);
      for (let i = 0; i < (calmo ? 3 : 7); i++) { const k = (t * (calmo ? 0.5 : 0.9) + i * 0.17) % 1; if (k > 0.9) continue; c.fillStyle = FOGO[1 + (i + (k > 0.5)) % 3]; c.fillRect(Math.round(b.esq + (b.dir - b.esq) * ((i * 0.37 + 0.15) % 1) + Math.sin(t * 4 + i * 1.7) * 2), Math.round(b.y0 + alt * 0.35 - k * (alt * 0.4 + 16)), k > 0.6 ? 1 : 2, k > 0.6 ? 1 : 2); }
    },
  },
  // veneno: o corpo arroxeia, bolhas roxas sobem e estouram, e duas gotas escorrem pelos lados e pingam no chão
  veneno: {
    tom: 'rgba(140,60,215,.28)',
    desenha(c, b, t, frente, calmo) {
      if (!frente) return; const larg = b.dir - b.esq, alt = b.y1 - b.y0, P = b.topo, v = calmo ? 0.55 : 1;
      // a gosma: três manchas no alto do corpo, cada uma com um fio que estica, pinga e recomeça
      for (let i = 0; i < 3; i++) {
        const [px, py] = P[1 + i * 2], k = (t * 0.45 * v + i * 0.37) % 1, fio = k < 0.7 ? Math.round(k / 0.7 * 7) : 0;
        const d = (i - 1) * 2;
        c.fillStyle = VENENO[3]; c.fillRect(px - 5, py, 11, 3); c.fillRect(px - 4, py - 1, 9, 5); c.fillRect(px - 2, py + 3, 5, 2);
        c.fillStyle = VENENO[2]; c.fillRect(px - 4, py, 9, 3); c.fillRect(px - 2, py + 3, 5, 1); c.fillRect(px + d, py + 3, 2, fio + 1); if (fio > 2) c.fillRect(px + d - 1, py + 2 + fio, 4, 3);
        c.fillStyle = VENENO[1]; c.fillRect(px - 3, py, 4, 1); c.fillStyle = VENENO[0]; c.fillRect(px - 3, py, 1, 1); if (fio > 2) c.fillRect(px + d - 1, py + 2 + fio, 1, 1);
        if (k >= 0.7) { const q = (k - 0.7) / 0.3; gota(c, px + (i - 1) * 2, py + 10 + q * q * Math.max(4, b.chao - py - 14), VENENO); }
      }
      for (let i = 0; i < (calmo ? 3 : 5); i++) {
        const k = (t * 0.6 * v + i * 0.21) % 1, x = b.esq + larg * (0.1 + 0.8 * ((i * 0.37 + 0.2) % 1)) + Math.sin(t * 3 + i * 2) * 2, y = b.y0 + alt * (0.45 - 0.15 * (i % 2)) - k * (alt * 0.45 + 16);
        if (k > 0.86) { c.fillStyle = VENENO[1]; const r = 3 + (k - 0.86) * 34; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.3], [0, 1.3]]) c.fillRect(Math.round(x + sx * r), Math.round(y + sy * r), 2, 2); }
        else { c.globalAlpha = Math.min(1, k * 6); bolha(c, x, y, k < 0.2 ? 2 : k < 0.5 ? 3 : 4, VENENO); c.globalAlpha = 1; }
      }
    },
  },
  // sangramento: três riscos de arranhão no corpo e uma gotinha que cai de vez em quando (sinal simples, sem sangue de verdade)
  sangramento: {
    tom: null,
    desenha(c, b, t, frente) {
      if (!frente) return; const x = Math.round(b.x - b.lado * (b.dir - b.esq) * 0.12), y = Math.round(b.y0 + (b.y1 - b.y0) * 0.56), k = (t * 0.7) % 1;
      for (const [o, cor] of [[1, SANGUE[2]], [0, SANGUE[1]]]) { c.fillStyle = cor; for (let r = 0; r < 3; r++) for (let j = 0; j < 4 + (r === 1); j++) c.fillRect(x + (r - 1) * 4 - (j - 2) * b.lado + o, y + (j - 2) * 2 - (r === 1 ? 1 : 0) + o, 1, 2); }
      if (k < 0.6) gota(c, x, y + 7 + (k / 0.6) ** 2 * Math.max(0, b.chao - y - 10), SANGUE);
    },
  },
  // congelamento: o corpo fica azulado e parado, com cristais de gelo grudados no contorno e nos pés, e um brilho que passeia por eles
  congelamento: {
    tom: 'rgba(196,236,255,.58)', parada: true,
    desenha(c, b, t, frente) {
      const P = b.topo, larg = b.dir - b.esq;
      if (!frente) { c.fillStyle = 'rgba(201,241,255,.8)'; c.fillRect(b.esq - 5, b.chao - 1, larg + 10, 3); c.fillStyle = GELO[0]; c.fillRect(b.esq - 3, b.chao - 1, Math.round(larg * 0.4), 1); cristal(c, P[1][0], P[1][1] + 4, 13, -0.15); cristal(c, P[5][0], P[5][1] + 4, 12, 0.15); cristal(c, P[3][0], P[3][1] + 4, 10, 0); return; }
      const pts = [[P[0][0], P[0][1] + 4, 7, -0.3], [P[6][0], P[6][1] + 4, 7, 0.3], [b.lados[2][0], b.lados[2][1] + 3, 6, b.lados[2][0] < b.x ? -0.4 : 0.4], [b.lados[3][0], b.lados[3][1] + 3, 6, b.lados[3][0] < b.x ? -0.4 : 0.4], [b.esq - 3, b.chao + 2, 9, -0.2], [b.dir + 3, b.chao + 2, 10, 0.2], [b.esq + larg * 0.3, b.chao + 3, 5, 0], [b.esq + larg * 0.68, b.chao + 3, 6, 0.1]];
      for (const [x, y, h, inc] of pts) cristal(c, x, y, h, inc);
      const i = Math.floor(t / 0.7) % pts.length, k = (t / 0.7) % 1; if (k < 0.4) brilho(c, pts[i][0] + pts[i][2] * pts[i][3], pts[i][1] - pts[i][2] + 1, Math.round(Math.sin(k / 0.4 * 3.1416) * 3), GELO[0]);
    },
  },
  // sono: três "Z" que nascem na cabeça, crescem subindo para o lado de fora e somem; o corpo respira devagar
  sono: {
    tom: null, lenta: true,
    desenha(c, b, t, frente) {
      if (!frente) return;
      for (let i = 0; i < 3; i++) { const k = (t * 0.42 + i / 3) % 1, tam = 5 + Math.round(k * 4); c.globalAlpha = k < 0.12 ? k / 0.12 : k > 0.75 ? (1 - k) / 0.25 : 1; letraZ(c, b.x + b.lado * ((b.dir - b.esq) * 0.3 + k * 15) + Math.sin(k * 6.283) * 2 - (tam >> 1), b.y0 + 3 - k * 26 - tam, tam, k > 0.45 ? SONO[0] : SONO[1], SONO[3]); }
      c.globalAlpha = 1;
    },
  },
  // atordoamento: estrelinhas girando sobre a cabeça; as de trás passam por trás do corpo, menores
  atordoamento: {
    tom: null, bamba: true,
    desenha(c, b, t, frente, calmo) {
      const n = calmo ? 3 : 4, rx = Math.max(11, (b.dir - b.esq) * 0.42), v = calmo ? 2.2 : 5;
      for (let i = 0; i < n; i++) { const a = t * v + i * 6.283 / n, s = Math.sin(a); if ((s >= 0) === frente) estrela5(c, b.x + Math.cos(a) * rx, b.y0 - 3 + s * 4, frente, TONTO); }
    },
  },
};
export function desenharCondicao(c, id, b, t, frente, calmo = FX.calmo) { const C = CONDICOES[id]; if (C) C.desenha(c, b, t, frente, calmo); }
// protegido: um arco de escudo, discreto, do lado que encara o rival, com um brilho que corre por ele
export function desenharEscudo(c, b, t) {
  const cx = b.x, cy = (b.y0 + b.y1) / 2, rx = (b.dir - b.esq) / 2 + 7, ry = (b.y1 - b.y0) / 2 + 5, n = 17, luz = Math.floor(t * 12) % 26;
  for (const [g, cor] of [[4, '#0f6f66'], [2, '#3fd6c4']]) { c.fillStyle = cor; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * 2.5; bloco(c, cx - b.lado * Math.cos(a) * rx, cy + Math.sin(a) * ry, g - (i < 2 || i > n - 3 ? 1 : 0)); } }
  c.fillStyle = '#e2fffa'; for (let i = Math.max(0, luz - 2); i <= Math.min(n - 1, luz); i++) { const a = (i / (n - 1) - 0.5) * 2.5; bloco(c, cx - b.lado * Math.cos(a) * rx, cy + Math.sin(a) * ry, 2); }
}
// cansaço (vida baixa): uma gota de suor que escorre do alto da cabeça, do lado que encara o rival
export function desenharCansaco(c, b, t) {
  for (let i = 0; i < 2; i++) { const k = (t * 0.65 + i * 0.45) % 1; if (k > 0.6) continue; c.globalAlpha = k > 0.45 ? (0.6 - k) / 0.15 : 1; const x = b.x - b.lado * ((b.dir - b.esq) * 0.3 + 3 + i * 5), y = b.y0 + 5 + i * 3 + k / 0.6 * 9; c.fillStyle = '#2a5fc2'; c.fillRect(Math.round(x) - 2, Math.round(y) - 1, 5, 4); c.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 7); gota(c, x, y, ['#ffffff', '#9fd0ff']); }
  c.globalAlpha = 1;
}
// O pulso da condição: quando ela pega, quando dói no fim do turno (queimadura, veneno, sangramento) ou quando trava a vez (gelo, sono, atordoamento).
// x, y = o meio do corpo · chao = a linha dos pés
export function pulsoDaCondicao(id, x, y, chao = y + 22, lado = 1) {
  if (id === 'queimadura') { marca('labaredaC', x, chao, 0.45, FOGO); for (let i = 0; i < 8; i++) parte(x + acaso(-12, 12), chao - acaso(2, 20), acaso(-12, 12), acaso(-50, -20), FOGO[i % 3], acaso(0.3, 0.55), { fogo: true }); }
  else if (id === 'veneno') { marca('bolhaG', x, y - 2, 0.5, VENENO); for (let i = 0; i < 6; i++) parte(x + acaso(-10, 10), y + acaso(-8, 8), acaso(-30, 30), acaso(-60, -10), VENENO[1 + i % 2], acaso(0.3, 0.5), { g: 200 }); }
  else if (id === 'sangramento') marca('gotaC', x, y, 0.45, SANGUE, { chao });
  else if (id === 'congelamento') { marca('lampejo', x, y - 6, 0.32, GELO); for (let i = 0; i < 6; i++) { const a = Math.random() * 6.283; parte(x, y - 4, Math.cos(a) * 50, Math.sin(a) * 50 - 20, GELO[i % 3], acaso(0.25, 0.45), { g: 220, risco: true }); } }
  else if (id === 'sono') marca('zzz', x, y - 30, 0.6, SONO, { lado });
  else if (id === 'atordoamento') for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; parte(x, y - 26, Math.cos(a) * 55, Math.sin(a) * 30 - 20, i % 2 ? '#ffc93c' : '#fff8c9', acaso(0.35, 0.55), { g: 120, estrela: true }); }
}
