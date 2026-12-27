// O cercado fechado (2.0): quatro lados, moirões nos cantos e um portãozinho no meio da frente. Serve à Rua das Casas, à fazendinha da Berga, ao Estábulo e às cercas da cidade.
// Tudo sai da mesma cerca pintada (peças 'cerca' e 'portaozinho'): as laterais são a cerca vista de lado, feita dos próprios moirões e travessas dela.
import { arte } from './arte.js';

const tela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// a lateral: moirões a cada 16 pontos ligados por duas travessas que descem
function lateral(c, x, y0, y1) {
  for (const [dx, cor] of [[0, '#2e1a24'], [1, '#8e5a45'], [2, '#7a4a3a'], [3, '#2e1a24'], [5, '#2e1a24'], [6, '#7a4a3a'], [7, '#5e3830'], [8, '#2e1a24']]) { c.fillStyle = cor; c.fillRect(x + dx, y0 + 12, 1, y1 - y0 - 14); }
  for (let y = y0; y <= y1 - 24; y += Math.max(18, (y1 - 26 - y0) / Math.max(1, Math.round((y1 - 26 - y0) / 24)))) moirao(c, x, Math.round(y));
}
export function moirao(c, x, y) { c.fillStyle = '#2e1a24'; c.fillRect(x, y + 1, 9, 25); c.fillRect(x + 1, y, 7, 27); c.fillStyle = '#8e5a45'; c.fillRect(x + 1, y + 4, 7, 21); c.fillStyle = '#a8705a'; c.fillRect(x + 1, y + 4, 3, 21); c.fillStyle = '#6b3f36'; c.fillRect(x + 6, y + 4, 2, 21); c.fillStyle = '#c08a6e'; c.fillRect(x + 1, y + 1, 7, 3); c.fillStyle = '#a8705a'; c.fillRect(x + 2, y + 2, 5, 1); }
// uma fileira de cerca de x0 a x1, com a base em y
function fileira(c, x0, x1, y) { const a = arte('cerca')[0], L = a.width; for (let x = x0; x < x1; x += L - 6) { const l = Math.min(L, x1 - x); c.drawImage(a, 0, 0, l, a.height, x, y - a.height, l, a.height); } }
// W, H em pontos da arte (dois por ponto do jogo). Devolve { fundo, frente }: o que fica atrás e na frente de quem está dentro
export function cercadoFechado(W, H, chao = null) {
  const fundo = tela(W, H), frente = tela(W, H), f = fundo.getContext('2d'), g = frente.getContext('2d'), a = arte('cerca')[0], p = arte('portaozinho')[0], topo = a.height;
  if (chao) { f.fillStyle = chao[0]; f.fillRect(5, topo - 8, W - 10, H - topo + 2); f.fillStyle = chao[1]; f.fillRect(5, topo - 8, W - 10, H - topo - 1); for (let k = 0; k < W * H / 170; k++) { f.fillStyle = chao[2 + k % 2]; f.fillRect(8 + (k * 37) % (W - 22), topo - 4 + (k * 23) % Math.max(4, H - topo - 6), 5, 1); } }
  fileira(f, 4, W - 4, topo); lateral(f, 0, topo - 28, H - 2); lateral(f, W - 9, topo - 28, H - 2);
  const vao = Math.min(p.width, W - 40), px = Math.round((W - vao) / 2); fileira(g, 4, px + 4, H); fileira(g, px + vao - 4, W - 4, H); g.drawImage(p, 0, 0, p.width, p.height, px, H - p.height, vao, p.height); moirao(g, 0, H - 28); moirao(g, W - 9, H - 28);
  return { fundo, frente };
}
// 0.8.5: a porteira de um atalho, de ponta a ponta: cerca, a folha do portão no meio e moirões nos cantos. sobe = pontos que a lateral da direita sobe, quando o bloqueio tem mais de uma linha
export function porteiraInteira(W, sobe = 0) {
  const p = arte('porteira')[0], H = Math.max(34, p.height) + sobe, cv = tela(W, H), g = cv.getContext('2d'), px = Math.round((W - p.width) / 2);
  if (sobe) lateral(g, W - 9, 0, H - 2); fileira(g, 4, px + 4, H); fileira(g, px + p.width - 4, W - 4, H); g.drawImage(p, px, H - p.height); moirao(g, 0, H - 28); moirao(g, W - 9, H - 28); return cv;
}
