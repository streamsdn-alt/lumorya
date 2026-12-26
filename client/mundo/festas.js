// As festas do ano na praça (1.22): a peça do meio no lugar da árvore de Natal, os cordões de bandeirinhas e a luz de noite. Só desenho.
import { arte, dados, telaDe, quadro, chamas, larg, alto } from './arte.js';
import { cordao } from './natal.js';
import { NATAL } from '../../content/natal.js';
import { FESTAS, festaDe } from '../../content/festas.js';
const T = 16;
let quando = 0, vale = null;
export const J_FESTA = { forca: null };   // ?dev: o id de uma festa (fotos)
export function festaAgora() { if (J_FESTA.forca) return J_FESTA.forca; const t = Date.now(); if (t - quando > 30000) { quando = t; vale = festaDe(t); } return vale === 'natal' ? null : vale; }
// 1.25: desenhos de cenario-dados.js, um ponto por pixel do mundo; a fogueira junina queima de verdade e as abóboras piscam
const grande = n => arte(n, { grande: true })[0];
const PINTA = {
  pascoa: () => [grande('f_pascoa')],
  junina: () => { const s = grande('f_fogueira'), F = chamas(38, 58), W = s.width, H = s.height + 72, D = f => { const cv = document.createElement('canvas'); cv.width = f.width * 2; cv.height = f.height * 2; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(f, 0, 0, cv.width, cv.height); return cv; }; return F.map(f => quadro(W, H, c => { c.drawImage(s, 0, H - s.height); c.drawImage(D(f), Math.round(W / 2 - 38), 0); c.drawImage(s, 0, s.height * 0.42, W, s.height * 0.58, 0, H - s.height * 0.58, W, s.height * 0.58); })); },
  halloween: () => { const a = grande('f_halloween'), b = telaDe(dados('f_halloween', true), p => p[0] > 225 && p[1] > 175 ? [255, 248, 190] : p); return [a, a, a, a, b, a, b, b]; },
};
const feitos = new Map(), desenho = id => { let d = feitos.get(id); if (!d) feitos.set(id, d = PINTA[id]()); return d; };
export function entidadesDeFesta(m, tempo, temPresente) {
  const id = festaAgora(), A = NATAL.arvore[m.id]; if (m.sala || !id || !A) return []; const F = FESTAS[id], q = desenho(id), s = q[Math.floor(tempo * 7) % q.length], cx = (A.x + A.w / 2) * T, pe = (A.y + A.h) * T, out = [];
  out.push({ y: -1e9, desenha: (c, ox, oy) => { c.fillStyle = 'rgba(24,14,48,.22)'; c.fillRect(cx - 25 + ox, pe - 2 + oy, 54, 5); } }, { y: pe - 2, s, sx: Math.round(cx - larg(s) / 2), sy: pe - alto(s) });
  for (const p of NATAL.varal[m.id] || []) if (p) out.push({ y: (p[1] + 1) * T - 1.7, desenha: (c, ox, oy) => {   // bandeirinhas balançando
    c.fillStyle = '#4a3a34'; for (let k = 0; k <= 60; k++) { const [x, y] = cordao(m, p, k / 60); c.fillRect(Math.round(x) + ox, Math.round(y) + oy, 1, 1); }
    for (let k = 1; k < 9; k++) { const [x, y] = cordao(m, p, k / 9), a = Math.round(x) + ox - 2, b = Math.round(y) + oy + 1, z = Math.round(Math.sin(tempo * 2 + k) * 0.7); c.fillStyle = F.fitas[k % F.fitas.length]; c.fillRect(a, b, 5, 3); c.fillRect(a + z, b + 3, 5, 2); c.fillRect(a + z, b + 5, 2, 2); c.fillRect(a + z + 3, b + 5, 2, 2); }
  } });
  if (temPresente) out.push({ y: 1e8 + 1, desenha: (c, ox, oy) => { const y = Math.round(pe - alto(s) - 14 - Math.abs(Math.sin(tempo * 3)) * 4 + oy), x = Math.round(cx + ox); c.fillStyle = '#2a1c33'; c.fillRect(x - 7, y - 1, 14, 13); c.fillStyle = F.fitas[0]; c.fillRect(x - 6, y + 3, 12, 8); c.fillStyle = '#fff4dc'; c.fillRect(x - 1, y + 3, 2, 8); c.fillRect(x - 4, y, 3, 3); c.fillRect(x + 1, y, 3, 3); } });
  return out;
}
export function luzesDeFesta(c, m, cam, noite) {
  const id = festaAgora(), A = NATAL.arvore[m.id]; if (m.sala || !id || !A || noite <= 0.05) return; const x = (A.x + A.w / 2) * T - Math.round(cam.x), y = (A.y + A.h) * T - 24 - Math.round(cam.y), r = id === 'junina' ? 92 : 62, a = (id === 'pascoa' ? 0.2 : 0.5) * noite;
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(255,176,82,${a.toFixed(3)})`); g.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
