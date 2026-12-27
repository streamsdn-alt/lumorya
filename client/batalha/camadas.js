// Batalha viva (1.18): a luz da hora do jogo, a beira do horizonte, o primeiro plano desfocado e a vida própria de cada região.
// Só desenho: nada aqui muda a batalha. client/batalha/fundo.js monta e chama. Tudo em pixels da vista lógica; hz = linha do horizonte.
import { escuridao } from '../../engine/jogador.js';

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mistura = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
// regiões em que o céu é sempre o mesmo (fumaça do vulcão, noite das ruínas, arenas)
const SEMPRE = new Set(['vulcao', 'ruinas', 'arena', 'arena2']);
// a luz de uma hora (0 a 1): noite de 0 a 1 e dourado (amanhecer e fim de tarde) de 0 a 1, em degraus de um quarto para o fundo não ser refeito a cada quadro
export function luzDaHora(id, h) {
  if (h == null || SEMPRE.has(id)) return { noite: 0, ouro: 0 };
  const q = v => Math.round(Math.max(0, Math.min(1, v)) * 4) / 4, noite = q(escuridao(h)), perto = (c, w) => 1 - Math.abs(h - c) / w; return { noite, ouro: noite >= 1 ? 0 : q(Math.max(perto(0.73, 0.03), perto(0.29, 0.05) * 0.7)) };
}
export const ceuDaHora = (f, L) => [mistura(mistura(f[0], '#ff9478', L.ouro * 0.62), '#2c3a86', L.noite * 0.62), mistura(mistura(f[1], '#ffcf80', L.ouro * 0.9), '#6f7cc4', L.noite * 0.58)];

const VERDE = { campo: 'capim', vila: 'capim', turbinas: 'capim', bosque: 'mata', bambuzal: 'mata', mangue: 'junco', lago: 'junco', pedreira: 'pedra', sucata: 'pedra', ruinas: 'pedra', vulcao: 'pedra', pico: 'neve', praia: 'areia', porto_arca: 'areia', dunas: 'areia', baia: 'junco', arena: 'corda', arena2: 'corda' };
// a beira: o que fica em cima da linha do horizonte, já no chão da luta (moitas, pedras, montinhos). base = y da linha
export function beira(c, id, f, w, base) {
  const tipo = VERDE[id] || 'capim', escura = mistura(f[4], '#1b1430', 0.28), media = f[4], clara = mistura(f[3], '#ffffff', 0.28);
  for (let i = 0; i * 21 < w + 21; i++) {
    const x = i * 21 + (i * 11) % 13, g = 5 + (i * 7) % 6;
    if (tipo === 'corda') { if (i % 2) continue; c.fillStyle = escura; c.fillRect(x, base - 9, 3, 12); c.fillStyle = '#ffd24a'; c.fillRect(x, base - 10, 3, 2); c.fillStyle = mistura(f[2], '#c2301f', 0.6); c.fillRect(x + 3, base - 7, 39, 1); c.fillRect(x + 3, base - 3, 39, 1); continue; }
    if (tipo === 'pedra' || tipo === 'neve') { if (i % 3 === 2) continue; c.fillStyle = escura; c.fillRect(x, base - g + 2, g + 5, g); c.fillRect(x + 2, base - g, g, 2); c.fillStyle = tipo === 'neve' ? '#ffffff' : clara; c.fillRect(x + 2, base - g, g - 1, tipo === 'neve' ? 3 : 1); continue; }
    if (tipo === 'areia') { if (i % 2) continue; c.fillStyle = clara; c.fillRect(x, base - 1, 16, 2); c.fillRect(x + 3, base - 2, 9, 1); c.fillStyle = media; for (let k = 0; k < 4; k++) c.fillRect(x + 20 + k * 2, base - 3 - (k * 3) % 5, 1, 4 + (k * 3) % 5); continue; }
    if (tipo === 'junco') { for (let k = 0; k < 6; k++) { const h = 6 + (i * 5 + k * 7) % 9; c.fillStyle = k % 2 ? escura : media; c.fillRect(x + k * 2, base - h + 2, 1, h); if (k % 3 === 0) { c.fillStyle = '#7a5230'; c.fillRect(x + k * 2, base - h, 1, 3); } } continue; }
    c.fillStyle = escura; c.fillRect(x, base - g + 2, g + 8, g); c.fillRect(x + 2, base - g, g + 4, 2); c.fillRect(x + 5, base - g - 2, g - 1, 2);
    c.fillStyle = media; c.fillRect(x + 2, base - g + 1, g, 2); if (i % 3 === 0) { c.fillStyle = tipo === 'mata' ? '#e2553d' : ['#fff3a0', '#ff9fc0', '#ffffff'][(i / 3) % 3 | 0]; c.fillRect(x + 4, base - g + 3, 2, 2); c.fillRect(x + g + 3, base - g + 5, 2, 2); }
  }
}
// o primeiro plano: silhuetas grandes, coladas na câmera, nos dois cantos de baixo (o meio fica livre para a luta)
export function primeiroPlano(c, id, f, w, h) {
  const tipo = VERDE[id] || 'capim', cor = mistura(f[4], '#120c22', 0.62), brilho = mistura(f[4], '#120c22', 0.42);
  const canto = (x0, k) => {
    for (let i = 0; i < 15; i++) {
      const d = i / 15, x = x0 + k * i * 4, alto = Math.round((h - 6) * (1 - d) * (0.62 + ((i * 7) % 5) * 0.1));
      if (tipo === 'pedra' || tipo === 'neve') { c.fillStyle = cor; c.fillRect(x - 3, h - alto * 0.7, 8, alto); if (tipo === 'neve') { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x - 3, h - alto * 0.7, 8, 2); } }
      else if (tipo === 'areia') { c.fillStyle = cor; c.fillRect(x - 3, h - alto * 0.35, 8, alto); }
      else if (tipo === 'corda') { if (i > 4) break; c.fillStyle = i === 1 ? brilho : cor; c.fillRect(x - 2, h - (i === 1 ? h - 4 : 10), 5, h); }
      else { const v = Math.round((i % 2 ? 1 : -1) * alto * 0.2); c.fillStyle = i % 3 ? cor : brilho; for (let y = 0; y < alto; y += 2) c.fillRect(Math.round(x + v * (y / alto) ** 2), h - y - 2, Math.max(1, 4 - Math.round(y / alto * 3)), 2); }
    }
  };
  canto(20, 1); canto(w - 21, -1);
}

// ---------- a vida de cada região ----------
const ave = (c, x, y, bate, cor) => { c.fillStyle = cor; c.fillRect(x, y, 2, 1); c.fillRect(x - 3, y - (bate ? 2 : 0), 3, 1); c.fillRect(x + 2, y - (bate ? 2 : 0), 3, 1); c.fillRect(x - 4, y - (bate ? 3 : -1), 2, 1); c.fillRect(x + 4, y - (bate ? 3 : -1), 2, 1); };
const VOAM = new Set(['campo', 'lago', 'praia', 'porto_arca', 'turbinas', 'dunas', 'pico', 'vila', 'mangue', 'pedreira']);
const LUZINHAS = new Set(['campo', 'bosque', 'mangue', 'bambuzal', 'lago', 'vila', 'turbinas']);
// borboletas desenhadas ponto a ponto, em meios pontos: asas abertas e quase fechadas
const ASA = [['.oo...oo.', 'occo.occo', 'occcoccco', '.occoccoo', '..ococo..', '.occoccoo', '.oco.oco.', '..o...o..'], ['...o.o...', '..ocoo...', '..occoo..', '...ocoo..', '...ooo...', '..ocoo...', '..oco....', '...o.....']];
const BORBOLETAS = new Set(['campo', 'vila', 'bosque', 'bambuzal']);
const passa = (t, vel, vw, f = 0) => ((t * vel + f) % (vw + 60)) - 30;
// atrás das criaturas: no céu, no relevo e na linha do horizonte. dx = quanto o relevo andou neste quadro
export function vidaDeTras(c, id, vw, hz, t, L, dx) {
  if (VOAM.has(id) && L.noite < 0.75) for (let i = 0; i < 3; i++) { const x = passa(t, 9 + i, vw, i * 14), y = Math.round(hz * 0.3 + i * 5 + Math.sin(t * 0.9 + i) * 3); ave(c, Math.round(x), y, Math.floor(t * 5 + i) % 2, id === 'praia' || id === 'porto_arca' ? '#ffffff' : '#3a3550'); }
  if (id === 'turbinas') for (let i = 0; i * 44 < vw + 60; i++) { const cx = 20 + i * 44 + (i * 7) % 9 - 8 + dx, y = hz - 34 - (i * 11) % 12, a = t * (1.6 + (i % 3) * 0.3); c.fillStyle = '#ffffff'; for (let p = 0; p < 3; p++) for (let k = 1; k < 11; k++) c.fillRect(Math.round(cx + Math.cos(a + p * 2.094) * k), Math.round(y + Math.sin(a + p * 2.094) * k), 2, k < 6 ? 2 : 1); }
  else if (id === 'lago') { const q = t % 6.5; if (q < 0.9) { const k = q / 0.9, x = Math.round(vw * (0.3 + 0.4 * ((Math.floor(t / 6.5) * 0.37) % 1)) + k * 16), y = Math.round(hz + 5 - Math.sin(k * Math.PI) * 16); c.fillStyle = '#ff9a5a'; c.fillRect(x, y, 6, 3); c.fillRect(x - 3, y - 1, 3, 5); c.fillStyle = '#ffffff'; if (k < 0.15 || k > 0.85) for (let i = 0; i < 5; i++) c.fillRect(x + i * 3 - 4, hz + 3 - (i % 2) * 3, 1, 2); } }
  else if (id === 'vulcao') { const q = t % 5, x = Math.round(vw * 0.34 + dx); if (q < 1.6) for (let i = 0; i < 9; i++) { const u = q - i * 0.06; if (u < 0) continue; const vx = ((i * 37) % 11 - 5) * 5, y = hz - 48 - 52 * u + 62 * u * u; if (y < hz) { c.fillStyle = i % 2 ? '#ffc93c' : '#ff7a2e'; c.fillRect(Math.round(x + vx * u), Math.round(y), 2, 2); } } }
  else if (id === 'porto_arca' || id === 'baia') { const x = Math.round(passa(t, 3.5, vw, vw * 0.4)), y = hz - 11 + Math.round(Math.sin(t * 1.3)), fant = id === 'baia'; if (fant) c.globalAlpha = 0.55; c.fillStyle = fant ? '#d9d0f0' : '#8a5a34'; c.fillRect(x - 8, y, 18, 3); c.fillRect(x - 6, y + 3, 14, 2); c.fillStyle = fant ? '#efe9ff' : '#fffdf4'; for (let i = 0; i < 10; i++) c.fillRect(x + 1, y - 12 + i, 1 + Math.round(i * 0.8), 1); c.fillStyle = '#ffe066'; if (fant) c.fillRect(x - 7, y - 4, 2, 3); c.globalAlpha = 1; }
  else if (id === 'sucata') { const gx = Math.round(vw * 0.62 + 4 + dx), b = Math.round(Math.sin(t * 0.9) * 7); c.fillStyle = '#3a3945'; c.fillRect(gx - 27 + (b >> 1), hz - 45, 1, 12); c.fillStyle = '#e2553d'; c.fillRect(gx - 31 + b, hz - 33, 9, 3); c.fillStyle = '#c9ced8'; c.fillRect(gx - 30 + b, hz - 30, 7, 4 + Math.round(Math.sin(t * 3))); }
  else if (id === 'arena' || id === 'arena2') for (let i = 0; i * 9 < vw; i++) if (Math.sin(t * 6 + i * 1.9) > 0.35) { c.fillStyle = ['#ffd24a', '#ff7a3d', '#5db4ff', '#f4f8ff'][i % 4]; c.fillRect(i * 9 + (i % 3) + Math.round(dx), hz - 12 - ((i * 11) % 3) * 6, 2, 3); }   // a torcida pula
  else if (id === 'vila' && L.noite > 0.4) { c.fillStyle = 'rgba(255,214,110,.9)'; for (let i = 0; i * 42 < vw + 42; i++) c.fillRect(Math.round(9 + i * 42 + (i * 5) % 8 - 8 + dx), hz - 10 - (i * 9) % 6, 4, 4); }
}
// no chão da luta, entre o horizonte e os tablados
export function vidaDoChao(c, id, vw, hz, t, L) {
  if (id === 'praia') { const x = Math.round(passa(t, 7, vw, 60) + Math.sin(t * 0.8) * 9), y = hz + 14; c.fillStyle = '#e2553d'; c.fillRect(x, y, 7, 4); c.fillRect(x - 2, y - 2, 2, 2); c.fillRect(x + 7, y - 2, 2, 2); c.fillStyle = '#a83222'; for (let i = 0; i < 3; i++) c.fillRect(x + i * 3, y + 4, 1, 1 + (Math.floor(t * 8) + i) % 2); }
  else if (id === 'dunas') { const k = t * 26, x = Math.round(passa(t, 26, vw)), y = Math.round(hz + 16 - Math.abs(Math.sin(t * 3)) * 7); c.fillStyle = '#a5783c'; for (let i = 0; i < 10; i++) { const a = i * 0.628 + k * 0.12; c.fillRect(Math.round(x + Math.cos(a) * 5), Math.round(y + Math.sin(a) * 5), 2, 1); c.fillRect(Math.round(x + Math.cos(a) * 2.5), Math.round(y + Math.sin(a) * 2.5), 1, 1); } }   // um novelo de mato seco rolando
  else if (id === 'ruinas') for (let i = 0; i < 4; i++) { const x = Math.round(vw * (0.12 + i * 0.25)), y = Math.round(hz - 6 + Math.sin(t * 1.1 + i * 1.7) * 5), k = 0.45 + 0.4 * Math.sin(t * 1.6 + i); c.fillStyle = `rgba(190,160,255,${k.toFixed(2)})`; if (i % 2) { c.fillRect(x, y, 5, 1); c.fillRect(x + 2, y - 3, 1, 7); } else { c.fillRect(x, y - 2, 1, 5); c.fillRect(x, y - 2, 4, 1); c.fillRect(x + 3, y, 1, 3); } }   // runas acesas
  else if (id === 'pedreira') { const q = t % 7; if (q < 1.4) { const x = Math.round(vw * 0.5 + q * 34), y = Math.round(hz - 8 + q * 18 - Math.abs(Math.sin(q * 6)) * 5); c.fillStyle = '#6f695f'; c.fillRect(x, y, 4, 4); c.fillRect(x - 9, y - 3, 2, 2); } }
  else if (id === 'pico') { const x = Math.round(passa(t, 12, vw, 90)), y = hz + 9 - (Math.floor(t * 6) % 2); if (Math.floor(t / 14) % 2 === 0) { c.fillStyle = '#ffffff'; c.fillRect(x, y, 8, 4); c.fillRect(x + 7, y - 3, 4, 4); c.fillRect(x - 5, y - 1, 5, 2); c.fillStyle = '#8aa6bd'; c.fillRect(x + 1, y + 4, 1, 2); c.fillRect(x + 6, y + 4, 1, 2); c.fillRect(x + 9, y - 2, 1, 1); } }   // uma raposa branca
  if (BORBOLETAS.has(id) && L.noite < 0.5) for (let i = 0; i < 3; i++) { const x = Math.round(vw * (0.2 + i * 0.3) + Math.sin(t * 0.7 + i * 2) * 22), y = Math.round(hz + 4 + Math.sin(t * 1.9 + i) * 9), abre = Math.floor(t * 8 + i) % 2; const cor = ['#ffb03c', '#ff8fc0', '#8fd3ff'][i]; ASA[abre].forEach((l, b) => { for (let a = 0; a < 9; a++) if (l[a] !== '.') { c.fillStyle = l[a] === 'c' ? cor : '#4a2f45'; c.fillRect(x + a * 0.75 - 3, y + b * 0.75 - 3, 0.75, 0.75); } }); }
  if (LUZINHAS.has(id) && L.noite > 0.4) for (let i = 0; i < 9; i++) { const k = Math.sin(t * 1.4 + i * 2.1); if (k < 0) continue; const x = Math.round((i * 47 + 20) % vw + Math.sin(t * 0.6 + i) * 9), y = Math.round(hz - 6 + (i * 17) % 44 + Math.cos(t * 0.8 + i) * 6); c.fillStyle = `rgba(214,255,120,${(k * 0.3).toFixed(2)})`; c.fillRect(x - 1, y - 1, 4, 4); c.fillStyle = `rgba(240,255,180,${k.toFixed(2)})`; c.fillRect(x, y, 2, 2); }   // vaga-lumes
}
