// Quem tem desenho próprio (0.25.0): a guardiã do Altar e o vigia de Porto Quebrado. Oito desenhos cada um, feitos em tools/arte/cenario.py:
// 0 frente · 1 lado direito · 2 costas · 3 diagonal · 4 a 7 os gestos da pessoa. Para a esquerda, o desenho é espelhado.
import { arte, larg, alto } from '../mundo/arte.js';

const PE = 41, MEIO = 21;   // a linha dos pés e o meio do quadro, em pixels do mundo
// luz: onde está a chama em cada quadro, em pontos do desenho (null: não aparece)
const GENTE = {
  guardia: {
    luz: [null, null, null, null, null, [61, 8], null, null], cor: '255,214,120', saudacao: 6, contente: 7,
    // de olhos fechados ela escuta; depois ergue a vara e acende uma luz lá no alto
    sozinho: t => { const f = t % 19; return f < 7 ? (f % 3.4 < 0.14 ? 4 : 0) : f < 10 ? 4 : f < 13 ? 0 : f < 16.6 ? 5 : f % 3.4 < 0.14 ? 4 : 0; },
  },
  vigia: {
    luz: [[59, 58], [58, 58], null, [60, 58], [63, 32], [26, 70], [27, 72], [59, 72]], cor: '255,178,92', saudacao: 7, contente: 7,
    // ergue a lanterna para olhar longe, aponta a trilha e, uma hora ou outra, boceja
    sozinho: t => { const f = t % 23; return f < 4 ? 0 : f < 7.5 ? 4 : f < 9 ? 3 : f < 12 ? 5 : f < 17 ? 0 : f < 19 ? 6 : 0; },
  },
};
const chega = 52, saida = 90;
// o quadro de agora e se ele é espelhado
export function quadroFigura(q, tempo) {
  const G = GENTE[q.visual.figura], t = tempo + (q.fase || 0) * 3;
  if (q.perto > saida) q.saudou = null; else if (q.perto < chega && q.saudou == null) q.saudou = tempo;
  if (q.conversa && document.querySelector('#fala')?.dataset.cara === 'feliz') return [G.contente, false];
  if (q.saudou != null && tempo - q.saudou < 1.3) return [G.saudacao, false];
  if (q.saudou == null || !q.lado) return [G.sozinho(t), false];
  const [dx, dy] = q.lado, a = Math.abs(dx), b = Math.abs(dy);   // vira para quem está perto
  return dy < 0 && b > a ? [2, false] : a > b * 2 || dy < 0 ? [1, dx < 0] : a > b * 0.55 ? [3, dx < 0] : [0, false];
}
export function luzDaFigura(q, tempo) {
  const G = GENTE[q.visual.figura], [k, vira] = quadroFigura(q, tempo), p = G.luz[k]; if (!p) return null;
  return [q.px + (p[0] / 2 - MEIO) * (vira ? -1 : 1), q.py + 2, 58, G.cor, 0.8 * (0.92 + 0.08 * Math.sin(tempo * 7))];
}
export function desenharFigura(c, q, x, y, tempo) {
  const G = GENTE[q.visual.figura], [k, vira] = quadroFigura(q, tempo), s = arte(q.visual.figura + k)[0], px = Math.round(x), py = Math.round(y), w = larg(s), h = alto(s), corte = 52;
  c.fillStyle = 'rgba(20,10,40,.25)'; c.fillRect(px - 8, py - 2, 16, 3); c.fillRect(px - 5, py - 3, 10, 5);
  c.save(); c.translate(px, py - PE); if (vira) c.scale(-1, 1);
  const desce = Math.floor((tempo + (q.fase || 0)) / 0.9) % 2 / 2;   // respira: o peito desce um ponto, os pés ficam
  c.drawImage(s, 0, corte, s.width, s.height - corte, -MEIO, corte / 2, w, h - corte / 2); c.drawImage(s, 0, 0, s.width, corte, -MEIO, desce, w, corte / 2);
  const p = G.luz[k];
  if (p) { const X = p[0] / 2 - MEIO, Y = p[1] / 2 + desce, r = 7 + Math.sin(tempo * 6) * 0.6, g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${G.cor},.6)`); g.addColorStop(1, `rgba(${G.cor},0)`); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); }
  c.restore();
}
export const rostoFigura = (nome, cara) => arte(`${nome}_rosto${cara === 'feliz' ? 1 : 0}`)[0];
