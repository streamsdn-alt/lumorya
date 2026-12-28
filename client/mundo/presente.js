// Um presente no mapa (0.16.0): embrulho pintado, sombra, pulinho e brilho. X, Y: o meio da base, na tela.
import { arte, larg, alto, pinta } from './arte.js';
export function umPresente(c, nome, X, Y, t) {
  const s = arte(nome)[0], L = larg(s), A = alto(s), q = t % 2.6, sobe = q < 0.3 ? Math.round(Math.sin(q / 0.3 * Math.PI) * 3) : q < 0.5 ? Math.round(Math.sin((q - 0.3) / 0.2 * Math.PI)) : 0;
  c.fillStyle = 'rgba(24,14,48,.25)'; c.fillRect(X - Math.round(L / 2) + 1, Y - 2, Math.round(L) - 2, 3); pinta(c, s, Math.round(X - L / 2), Math.round(Y - A - sobe));
  for (const [dx, dy, f] of [[L * 0.42, -A * 0.95, 0], [-L * 0.45, -A * 0.55, 1.3]]) { const k = Math.sin(((t * 0.7 + f) % 2) * Math.PI); if (k <= 0) continue; const x = Math.round(X + dx), y = Math.round(Y + dy - sobe), n = k > 0.6 ? 2 : 1; c.globalAlpha = k; c.fillStyle = '#fff6c8'; c.fillRect(x - n, y, n * 2 + 1, 1); c.fillRect(x, y - n, 1, n * 2 + 1); c.globalAlpha = 1; }
}
