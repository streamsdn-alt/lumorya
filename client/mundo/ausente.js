// Ausente (0.20.0): quem para de mexer no jogo por um tempo cochila, de olhos fechados e com três Zs subindo. Vale a pé, sentado, nadando e voando.
// Quem fecha o jogo some do mapa; quem só saiu da aba continua no lugar, cochilando (o servidor avisa os outros).
import { AUSENTE } from '../../content/caminhos.js';
let mexeu = null; const agora = () => performance.now() / 1000, acorda = () => { mexeu = agora(); };
export function vigiarAusencia() { acorda(); for (const ev of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, acorda, { capture: true, passive: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden) acorda(); }); }
export const ausente = () => mexeu != null && agora() - mexeu > AUSENTE.depois;
export const cochilar = () => { mexeu = agora() - AUSENTE.depois - 1; };   // só para os testes e as fotos
// três letras do mesmo desenho, cada uma maior que a anterior: nascem na cabeça, sobem balançando e somem
const Z = ['111', '001', '010', '100', '111'];
export function zzz(c, x, y, tempo, n = 3) {
  for (let k = 0; k < n; k++) {
    const t = ((tempo / 3.6 + k / n) % 1), px = Math.round(x + 5 + t * 11 + Math.sin(t * 7 + k) * 1.2), py = Math.round(y + 4 - t * 19), g = t < 0.3 ? 1 : 1.5; c.save(); c.globalAlpha = Math.min(1, t * 6, (1 - t) * 3);
    for (const [cor, d] of [['#241a4a', 0.5], ['#f3efff', 0]]) { c.fillStyle = cor; Z.forEach((l, j) => { for (let i = 0; i < 3; i++) if (l[i] === '1') c.fillRect(px + i * g - d, py + j * g - d, g + d * 2, g + d * 2); }); } c.restore();
  }
}
