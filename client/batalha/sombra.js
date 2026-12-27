// A captura de chefe (0.10.0): a sombra que prende a criatura, a luz que ainda há dentro dela e o anel de luz que se fecha no chão, um terço a cada puxão. Só desenho.
import { FX } from './efeitos.js';
const E = 0.42;   // quanto o círculo do chão é achatado
// a névoa escura: atrás do corpo sobe em línguas; na frente, enrosca nas pernas. v = 0 a 1
export function desenharSombra(c, p, v, t, k, frente) {
  if (!(v > 0.02)) return; c.save(); const q = FX.calmo ? 0.35 : 1, R = 44 * k;
  if (!frente) { const g = c.createRadialGradient(p.x, p.y - 26 * k, 4, p.x, p.y - 26 * k, 62 * k); g.addColorStop(0, `rgba(44,18,74,${0.62 * v})`); g.addColorStop(0.6, `rgba(30,12,56,${0.36 * v})`); g.addColorStop(1, 'rgba(20,8,44,0)'); c.fillStyle = g; c.fillRect(p.x - 64 * k, p.y - 92 * k, 128 * k, 104 * k); }
  const n = frente ? 13 : 20; for (let i = 0; i < n; i++) {
    const s = (i * 0.618) % 1, vida = (t * (0.32 + s * 0.3) * q + s * 7) % 1, a = s * 6.283 + t * 0.9 * q * (i % 2 ? 1 : -1), r = R * (1 - vida * 0.45), x = p.x + Math.cos(a) * r, na = Math.sin(a) > 0; if (na !== frente) continue;
    const y = p.y + Math.sin(a) * r * E - vida * (frente ? 26 : 66) * k, l = Math.max(2, Math.round((frente ? 8 : 11) * k * (1 - vida)));
    c.globalAlpha = v * Math.min(1, vida * 5) * (1 - vida) * (frente ? 0.75 : 0.9); c.fillStyle = i % 4 === 0 ? '#8a4fd0' : i % 4 === 1 ? '#4a2580' : '#1d0c38'; c.fillRect(Math.round(x - l / 2), Math.round(y - l / 2), l, l); c.fillRect(Math.round(x - l / 4), Math.round(y - l), Math.max(1, l >> 1), l);
  } c.restore();
}
// a luz presa lá dentro: pulsa no peito e solta fios que tentam sair
export function desenharNucleo(c, p, v, t, k, cor) {
  if (!(v > 0.02)) return; const x = p.x, y = p.y - 28 * k, r = (10 + (FX.calmo ? 0 : 2.5 * Math.sin(t * 5))) * k * (0.5 + 0.5 * v); c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 1, x, y, r * 2.2); g.addColorStop(0, `rgba(255,255,255,${0.95 * v})`); g.addColorStop(0.3, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 0.8 * v; c.fillStyle = g; c.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
  for (let i = 0; i < 9; i++) { const q = (t * (FX.calmo ? 0.3 : 0.8) + i * 0.618) % 1, a = i * 2.4 + t * 0.6; c.globalAlpha = v * (1 - q); c.fillStyle = i % 2 ? '#ffffff' : cor; c.fillRect(Math.round(x + Math.cos(a) * r * 2.4 * q), Math.round(y + Math.sin(a) * r * 2.4 * q), 2, 2); } c.restore();
}
// o anel no chão: três arcos. n = quantos já fecharam (com fração: o que está fechando) · quebra = 0 a 1, os pedaços voam · brilho = 0 a 1, fechou inteiro
export function desenharAnel(c, p, o, t, k) {
  if (!o) return; const R = 47 * k, [claro, cor] = o.cor, passo = 0.055; c.save();
  for (let i = 0; i < 3; i++) for (let a = 0.06; a < 0.94; a += passo) {
    const g = -Math.PI / 2 + (i + a) / 3 * Math.PI * 2, cheio = o.n >= i + a, br = o.quebra || 0, r = R * (1 + br * (0.4 + (a * 7 % 1) * 0.8)), x = p.x + Math.cos(g) * r, y = p.y + Math.sin(g) * r * E - br * 18 * Math.sin(a * 9), l = cheio ? 4 : 2;
    c.globalAlpha = (cheio ? 1 : 0.34) * (1 - br) * o.alfa; c.fillStyle = cheio ? (Math.floor(t * 9 + i * 5 + a * 18) % 5 === 0 ? '#ffffff' : claro) : '#cfc4e6'; c.fillRect(Math.round(x - l / 2), Math.round(y - l / 2), l, Math.max(2, l - 1)); if (cheio) { c.fillStyle = cor; c.globalAlpha *= 0.6; c.fillRect(Math.round(x - 1), Math.round(y - 5 - 3 * Math.sin(t * 7 + a * 20)), 2, 4); }
  }
  if (o.brilho > 0) { c.globalCompositeOperation = 'lighter'; const forca = o.brilho * (FX.calmo ? 0.3 : 0.6), h = 120 * k, g = c.createLinearGradient(0, p.y, 0, p.y - h); g.addColorStop(0, claro); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; for (let i = -9; i <= 9; i++) { const w = R * 2 / 19; c.globalAlpha = forca * (1 - (i / 10) ** 2) ** 1.5; const y = p.y + Math.sqrt(1 - (i / 9.6) ** 2) * R * E; c.fillRect(Math.round(p.x + i * w - w / 2), Math.round(y - h), Math.ceil(w), h); } }   // a coluna de luz
  c.restore();
}
