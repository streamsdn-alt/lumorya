// As três pilhas de captura (2.0), cada uma com o seu jeito: a Comum vai rodando em arco e quica; a Arcana voa em curva, deixa luas e abre um círculo no chão;
// a Soberana sobe, desce do alto num pilar de luz e fecha com uma coroa. Só desenho: a chance e o resultado vêm da Sessao.
import { FX } from './efeitos.js';
import { COR_DA_CAIXA } from './pintura.js';

export const novaCaixa = (tipo, x, y) => ({ tipo, x, y, aberta: false, treme: false, esc: 0.8, rot: 0, rastro: [], feixe: 0, roda: 0, anel: 0, coroa: 0 });
const suave = q => q * q * (3 - 2 * q);

// o arremesso, até a pilha parar em cima do alvo
export async function jogarCaixa(k, P, anima, camera) {
  const x0 = P.meu.x, y0 = P.meu.y - 30, x1 = P.ini.x, y1 = P.ini.y - 42, marca = () => { k.rastro.push([k.x, k.y]); if (k.rastro.length > 14) k.rastro.shift(); };
  if (k.tipo === 'arcana') await anima(680, q => { const s = suave(q); k.x = x0 + (x1 - x0) * s + Math.sin(q * Math.PI) * -34; k.y = y0 + (y1 - y0) * s - Math.sin(q * Math.PI) * 46; k.rot = Math.sin(q * 6.283) * 0.35; k.esc = 0.7 + 0.3 * q; k.roda = q; marca(); });
  else if (k.tipo === 'soberana') {
    await anima(360, q => { k.y = y0 - q * q * (y0 + 60); k.esc = 0.8 + 0.2 * q; marca(); }); k.rastro.length = 0; k.x = x1;
    await anima(520, q => { k.feixe = Math.min(1, q * 1.6); k.y = -50 + (y1 + 50) * suave(q); k.esc = 1.08; });
  } else await anima(480, q => { k.x = x0 + (x1 - x0) * q; k.y = y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 40; k.rot = Math.sin(q * 9.4) * 0.4 * (1 - q); k.esc = 0.75 + 0.25 * q; marca(); });
  k.rot = 0; k.rastro.length = 0; camera(0.16, P.ini.x, P.ini.y - 22);
}
// abre, puxa a criatura para dentro e desce fechada até o tablado
export async function abrirCaixa(k, P, anima, alvo, camera, tocar) {
  k.fresta = true; await anima(110, () => {}); k.aberta = true; alvo.luz = 1;
  await anima(k.tipo === 'comum' ? 420 : 560, q => {
    k.feixe = Math.max(k.tipo === 'soberana' ? 0.6 : 0, Math.sin(Math.min(1, q * 1.2) * Math.PI)); k.roda = 1; alvo.luz = 1; alvo.s = 1 - q * q; alvo.sx = 1 - 0.35 * Math.sin(q * Math.PI); alvo.dy = -30 * q * q;
    if (k.tipo === 'arcana') { alvo.dx = Math.sin(q * 15) * 16 * (1 - q); alvo.rot = FX.calmo ? 0 : q * 5; }
  });
  alvo.s = 0; alvo.luz = 0; alvo.dx = alvo.dy = alvo.rot = 0; alvo.sx = 1; k.aberta = false; k.fresta = true; tocar('caixa_fecha');
  const y = k.y, chao = P.ini.y - 7; await anima(110, () => {}); k.fresta = false;
  await anima(k.tipo === 'comum' ? 380 : 260, q => { const v = k.tipo === 'comum' ? (q < 0.55 ? (q / 0.55) ** 2 : 1 - Math.sin((q - 0.55) / 0.45 * Math.PI) * 0.22) : suave(q); k.y = y + (chao - y) * v; k.feixe = 0; k.roda = k.tipo === 'arcana' ? 1 : 0; });
  k.y = chao;
}
// deu certo: a pilha brilha, solta anéis e (na Soberana) ganha uma coroa de luz
export function capturou(k, anima) { k.brilha = true; return anima(900, q => { k.anel = q; k.coroa = k.tipo === 'soberana' ? Math.min(1, q * 2) : 0; k.esc = 1 + 0.12 * Math.sin(Math.min(1, q * 3) * Math.PI); }).then(() => { k.anel = 0; }); }

const elipse = (c, x, y, r, cor, n, g, t = 2) => { c.fillStyle = cor; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + g; c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.38), t, t); } };
function lua(c, x, y, r, cor) { c.fillStyle = cor; for (let i = -r; i <= r; i++) { const l = Math.sqrt(r * r - i * i), d = Math.sqrt(Math.max(0, r * r - i * i)) - r * 0.55; c.fillRect(Math.round(x - l), Math.round(y + i), Math.max(1, Math.round(l + Math.max(-l + 1, -d))), 1); } }
// frente = false: o que fica no chão, atrás da criatura · true: o feixe, o rastro e os anéis
export function desenharCaptura(c, k, P, t, frente) {
  if (!k || !k.rastro) return; const [claro, cor, forte] = COR_DA_CAIXA[k.tipo] || COR_DA_CAIXA.comum, x = Math.round(P.ini.x), y = Math.round(P.ini.y); c.save();
  if (!frente) {
    if (k.tipo === 'arcana' && k.roda > 0) { const r = 34 * k.roda; c.globalAlpha = 0.85; elipse(c, x, y, r, cor, 44, t); elipse(c, x, y, r * 0.72, claro, 26, -t * 1.6, 1); for (let i = 0; i < 6; i++) { const a = i * 1.047 + t; lua(c, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.33, 3, forte); } }
    if (k.tipo === 'soberana' && k.feixe > 0) { const g = c.createLinearGradient(0, 0, 0, y); g.addColorStop(0, 'rgba(159,230,255,0)'); g.addColorStop(1, `rgba(255,255,255,${0.55 * k.feixe})`); c.fillStyle = g; const l = Math.round(30 * k.feixe); c.fillRect(x - l, 0, l * 2, y); c.fillStyle = `rgba(255,255,255,${0.35 * k.feixe})`; c.fillRect(x - (l >> 1), 0, l, y); elipse(c, x, y, 34 * k.feixe, forte, 40, t * 0.6); }
    c.restore(); return;
  }
  for (let i = 0; i < k.rastro.length; i++) { const [rx, ry] = k.rastro[i], q = i / k.rastro.length; c.globalAlpha = q * 0.85; if (k.tipo === 'arcana' && i % 3 === 0) lua(c, rx, ry - 8, 3, claro); else { const s = Math.max(1, Math.round(q * (k.tipo === 'soberana' ? 5 : 4))); c.fillStyle = i % 2 ? cor : claro; c.fillRect(Math.round(rx - s / 2), Math.round(ry - 8 - s / 2), s, s); } }
  c.globalAlpha = 1;
  if (k.aberta && k.feixe > 0.02) {   // a luz que sai da pilha
    const bx = Math.round(k.x), by = Math.round(k.y - 14), h = Math.round((k.tipo === 'comum' ? 34 : 60) * k.feixe), g = c.createLinearGradient(0, by - h, 0, by); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, cor); c.globalAlpha = 0.75; c.fillStyle = g; const l = k.tipo === 'comum' ? 7 : 5; c.beginPath(); c.moveTo(bx - l, by); c.lineTo(bx + l, by); c.lineTo(bx + l * 2.6, by - h); c.lineTo(bx - l * 2.6, by - h); c.fill(); c.globalAlpha = 1;
    for (let i = 0; i < 8; i++) { const q = (t * 1.6 + i / 8) % 1; c.fillStyle = i % 2 ? claro : forte; c.fillRect(Math.round(bx + Math.sin(i * 2.4 + t * 5) * 14 * (1 - q)), Math.round(by - h * q), 2, 2); }
  }
  if (k.anel > 0) { const r = 14 + 38 * k.anel; c.globalAlpha = 1 - k.anel; elipse(c, k.x, k.y - 6, r, claro, 40, 0); elipse(c, k.x, k.y - 6, r * 0.7, cor, 30, 0.1); if (k.tipo === 'arcana') for (let i = 0; i < 5; i++) { const a = i * 1.257 + k.anel * 3; lua(c, k.x + Math.cos(a) * r * 0.8, k.y - 10 + Math.sin(a) * r * 0.5, 4, cor); } c.globalAlpha = 1; }
  if (k.coroa > 0) { const cx = Math.round(k.x), cy = Math.round(k.y - 34 - 6 * k.coroa + Math.sin(t * 3) * 1.5); c.globalAlpha = k.coroa; for (const [cor2, o] of [['#5a3a10', 1], ['#ffd24a', 0]]) { c.fillStyle = cor2; c.fillRect(cx - 8 - o, cy + 3 - o, 16 + o * 2, 4 + o * 2); for (const [dx, h] of [[-8, 6], [-2, 9], [4, 6]]) c.fillRect(cx + dx - o, cy + 4 - h - o, 4 + o * 2, h + o); } c.fillStyle = '#5db4ff'; c.fillRect(cx - 1, cy + 4, 2, 2); }
  c.restore();
}
