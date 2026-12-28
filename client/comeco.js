// Os primeiros minutos (0.26.0): o fio de luz que mostra o caminho no chão, os botões que chegam um de cada vez e o gesto de andar.
// Nada aqui decide progresso: só olha o que a Sessao já guardou. O fio nunca anda pelo jogador.
import { J, $ } from './jogo.js';
import { O } from './online.js';
import { passoDoTutorial, semCriatura, visitaDesligada } from './tutorial.js';
import { CHAO, ehSolido, regiaoEm } from '../engine/mundo.js';
import { regiaoAberta } from '../content/desafios.js';
const T = 16, CAMPOS = [205, 151], LONGE = 11, PASSO = 13;

// 'luz' (ainda sem criatura) → 'visita' (com a Anselma) → 'campos' (ir até lá) → 'primeira' (a primeira criatura do mapa) → null
export function faseDoComeco() {
  const j = J.jogador; if (!j || visitaDesligada || O.visita || O.portao) return null; if (semCriatura()) return 'luz'; if (passoDoTutorial()) return 'visita';
  const t = j.tutorial || {}; if (t.antiga || j.mapa !== 'ilha1' || j.lumeiro.lv > 6) return null; if (!(j.descobertas || {}).campo) return 'campos';
  return ((j.cont || {}).capturas || 0) < (t.pulou ? 1 : 2) ? 'primeira' : null;
}
export const objetivoDoComeco = () => ({ campos: 'Siga o fio de luz até os Campos Dourados', primeira: 'Encoste numa criatura para batalhar' })[faseDoComeco()] || null;

// ---------- os botões ----------
let antes = null, some = 0;
export function passoComeco() {
  const f = faseDoComeco(), app = $('#app'), n = f === 'luz' ? 0 : f === 'visita' ? 1 : 2;
  if (n !== antes) { app.classList.toggle('novato', n < 2); app.classList.toggle('semluz', n === 0); if (antes != null && n > antes) { app.classList.add('chegou'); some = J.tempo + 1.6; } antes = n; }
  if (some && J.tempo > some) { app.classList.remove('chegou'); some = 0; }
  app.classList.toggle('ensina', (f === 'visita' || f === 'campos') && J.modo === 'mundo' && J.eu.dist < 36);
}

// ---------- o fio de luz ----------
function alvo() {
  const f = faseDoComeco(), m = J.mundo, passo = passoDoTutorial(); if (!m || m.rua || !['visita', 'campos'].includes(f) || J.monta || J.modo !== 'mundo') return null;
  if (m.sala) {
    const casa = J.jogador.sala === 'laboratorio'; if (f === 'visita' && casa) { if (passo === 'cura') { const u = m.usos.find(q => q.id === 'luz'); return u && [u.x, u.y]; } const a = m.npcs.find(q => q.id === 'jean'); return a && a.conversa; }
    for (let x = 0; x < m.w; x++) if (CHAO[m.chao[(m.h - 1) * m.w + x]] === 'soleira') return [x, m.h - 1]; return null;
  }
  if (f === 'campos') return CAMPOS; const p = m.portas.find(q => q.sala === 'laboratorio'); return p && [Math.floor(p.x - 0.01), p.y];
}
// o caminho mais curto de cada tile até o alvo, com folga das paredes. É feito uma vez por alvo e só até alcançar o jogador
let campo = null;
function caminhos(m, [ax, ay], ex, ey) {
  const k = `${ax},${ay}`; if (campo && campo.m === m && campo.k === k && campo.pai[ey * m.w + ex] !== -1) return campo; if (campo && campo.m === m && campo.k === k && J.tempo - campo.t < 1.5) return null;
  const n = m.w * m.h, pai = new Int32Array(n).fill(-1), custo = new Int32Array(n).fill(1 << 29), baldes = [], livre = (x, y) => !ehSolido(m, x, y) && (r => !r || m.sala || regiaoAberta(J.jogador, r.id))(regiaoEm(m, x, y)), poe = (c, i) => (baldes[c] ||= []).push(i), fim = ey * m.w + ex, ini = ay * m.w + ax; let ate = Infinity;
  custo[ini] = 0; pai[ini] = -2; poe(0, ini);
  for (let c = 0; c < baldes.length && c < ate; c++) for (const i of baldes[c] || []) {
    if (custo[i] !== c) continue; if (i === fim) ate = Math.min(ate, c + 160); const x = i % m.w, y = (i - x) / m.w;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || !livre(X, Y) || (a && b && (!livre(X, y) || !livre(x, Y)))) continue; const j = Y * m.w + X, d = c + (a && b ? 14 : 10) + (livre(X - 1, Y) && livre(X + 1, Y) && livre(X, Y - 1) ? 0 : 7); if (d < custo[j]) { custo[j] = d; pai[j] = i; poe(d, j); } }
  }
  campo = { m, k, pai, t: J.tempo }; return pai[fim] === -1 ? null : campo;
}
export function entidadeDoFio() {
  const a = alvo(); if (!a) return []; const m = J.mundo, eu = J.eu, ex = Math.floor(eu.x / T), ey = Math.floor((eu.y - 2) / T); if (Math.hypot(a[0] - ex, a[1] - ey) < 1.5) return [];
  const c = caminhos(m, a, ex, ey); if (!c) return []; let pts = [[eu.x, eu.y - 2]], i = c.pai[ey * m.w + ex]; while (i >= 0 && pts.length < LONGE + 3) { const x = i % m.w; pts.push([x * T + 8, (i - x) / m.w * T + 9]); i = c.pai[i]; }
  const chega = i < 0; for (let v = 0; v < 2; v++) pts = pts.map((p, k) => k && k < pts.length - 1 ? [(pts[k - 1][0] + p[0] * 2 + pts[k + 1][0]) / 4, (pts[k - 1][1] + p[1] * 2 + pts[k + 1][1]) / 4] : p);
  const luz = [], anda = J.tempo * 18 % PASSO; let resta = anda + 12, dist = 0;
  for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], d = Math.hypot(x1 - x0, y1 - y0); while (resta <= d) { const f = resta / d; luz.push([x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, dist + resta]); resta += PASSO; } resta -= d; dist += d; }
  const total = Math.min(dist, LONGE * T);
  return [{ y: -1e7, desenha(g, ox, oy) {
    for (const [x, y, d] of luz) { const f = Math.min(1, (d - 8) / 14) * (chega && dist < total + 1 ? 1 : Math.max(0, 1 - d / total) ** 0.6); if (f <= 0.04) continue; const X = Math.round((x + ox) * 2) / 2, Y = Math.round((y + oy) * 2) / 2, r = Math.round((d - anda) / PASSO) % 3 ? 2 : 3, gema = (R, cor) => { g.fillStyle = cor; for (let k = -R; k <= R; k++) { const l = R - Math.abs(k); g.fillRect(X - l - 0.5, Y + k * 0.8 - 0.4, l * 2 + 1, 0.8); } };   // losango de luz com contorno índigo: lê na pedra clara, na grama e à noite
      gema(r + 1, `rgba(52,34,92,${(f * 0.75).toFixed(2)})`); gema(r, `rgba(255,186,44,${f.toFixed(2)})`); gema(r - 1, `rgba(255,246,190,${f.toFixed(2)})`); }
    if (chega) { const x = a[0] * T + 8 + ox, y = a[1] * T + 9 + oy, p = J.tempo * 0.9 % 1; for (const q of [p, (p + 0.5) % 1]) { const R = 3 + q * 8, n = 18; g.fillStyle = `rgba(120,70,20,${((1 - q) * 0.8).toFixed(2)})`; for (let k = 0; k < n; k++) { const w = k / n * Math.PI * 2; g.fillRect(x + Math.cos(w) * R - 0.5, y + Math.sin(w) * R * 0.8 - 0.5, 1.5, 1.5); } } }
  } }];
}
