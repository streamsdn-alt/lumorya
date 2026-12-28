// O piso das cidades no 2.5D: ruas, calçadas e praça com beira limpa, meio-fio e cantos redondos, a partir das mesmas faixas que fazem o mapa (content/cidade.js).
import { CIDADES, ROSACEA } from '../../content/cidade.js';
import { CHAO, hash2 } from '../../engine/mundo.js';
import { dados } from '../mundo/arte.js';
const D = 16, FOLGA = 18, FEITO = /^(calcada|rua|laje)/, Q = 16;                     // D: pontos por tile na conta das beiras · FOLGA: sobra em volta para arredondar
const PISO = { calcada: ['#d9cdb8', '#c3b49e', '#efe6d4'], rua: ['#cf9d84', '#b27c69', '#dcae95'], laje: ['#e2d4b8', '#cbb898', '#f2e8d0'], calcada_vitral: ['#cfc8da', '#b4aac6', '#e8e2f2'], rua_vitral: ['#b3a4cc', '#9584b4', '#c6b8dc'], laje_vitral: ['#ddd6ea', '#c2b6d8', '#f2eefa'] };
// a pedra da rua e a laje da calçada vêm da arte, mas só o relevo delas: a cor é a de cada cidade e o contraste é baixo, para o chão continuar liso e quem está em cima aparecer
const FORCA = { tx_pedra: 0.26, tx_laje: 0.42 }, RELEVO = {};
function relevoDe(nome) { if (RELEVO[nome]) return RELEVO[nome]; const D = dados(nome), L = D.pal.map(p => 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]), v = new Float32Array(D.w * D.h); let s = 0; for (let i = 0; i < v.length; i++) s += v[i] = L[D.z[i] - 1] || 0; s /= v.length; for (let i = 0; i < v.length; i++) v[i] = 1 + Math.max(-0.5, Math.min(0.3, v[i] / s - 1)) * FORCA[nome]; return RELEVO[nome] = { w: D.w, h: D.h, v }; }
const daArte = (cor, nome, x, y) => { const r = relevoDe(nome), k = r.v[((y % r.h) + r.h) % r.h * r.w + ((x % r.w) + r.w) % r.w], f = k < 1 ? (1 - k) * 60 : 0; return [cor[0][0] * k, cor[0][1] * k - f * 0.35, cor[0][2] * k + f * 0.4]; };   // o rejunte puxa para o violeta, como toda sombra do jogo
const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), COR = Object.fromEntries(Object.entries(PISO).map(([k, v]) => [k, v.map(rgb)]));
// o mapa sem as ruas: a grama passa por baixo delas, e o piso é pintado por cima
const SEM = new WeakMap();
export function semRuas(m) {
  if (m.sala || !CIDADES[m.id]) return m; let q = SEM.get(m); if (q) return q; const g = CHAO.indexOf('grama'), chao = m.chao.slice(), Z = CIDADES[m.id];
  for (const [k, X, Y, a, b] of Z.chao) if (FEITO.test(k)) for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) { const i = y * m.w + x; if (FEITO.test(CHAO[chao[i]])) chao[i] = g; }
  if (Z.fora) { const n = CHAO.indexOf(Z.fora.base); for (const [, X, Y, a, b] of Z.fora.chao) for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) { const i = y * m.w + x; if (FEITO.test(CHAO[chao[i]])) chao[i] = n; } }
  SEM.set(m, q = { w: m.w, h: m.h, sala: m.sala, rua: m.rua, chao }); return q;
}
const dentro = (x, y, [, X, Y, a, b, o]) => o ? Math.hypot((x - X - a / 2) / (a / 2), (y - Y - b / 2) / (b / 2)) <= 1 : x >= X && x < X + a && y >= Y && y < Y + b;
function borra(a, n, r) {   // média corrida, duas vezes em cada direção; fora da folga conta como vazio
  const o = new Float32Array(a.length), k = 1 / (2 * r + 1), linha = (de, para, ini, passo) => { let s = 0; for (let x = -r; x < n; x++) { if (x + r < n) s += de[ini + (x + r) * passo]; if (x - r - 1 >= 0) s -= de[ini + (x - r - 1) * passo]; if (x >= 0) para[ini + x * passo] = s * k; } };
  for (let v = 0; v < 2; v++) { for (let y = 0; y < n; y++) linha(a, o, y * n, 1); for (let x = 0; x < n; x++) linha(o, a, x, n); } return a;
}
export function* pintarRuas(c, m, X0, Y0) {
  const Z = !m.sala && CIDADES[m.id]; if (!Z) return; const faixas = [...Z.chao, ...(Z.fora ? Z.fora.chao : [])].filter(f => f[1] < X0 + Q + 2 && f[1] + f[3] > X0 - 2 && f[2] < Y0 + Q + 2 && f[2] + f[4] > Y0 - 2); if (!faixas.some(f => FEITO.test(f[0]))) return;
  const n = Q * D + FOLGA * 2, P = new Float32Array(n * n), R = new Float32Array(n * n), L = new Float32Array(n * n); let ha = 0;
  for (let j = 0; j < n; j++) { const y = Y0 + (j - FOLGA + 0.5) / D; for (let i = 0; i < n; i++) { const x = X0 + (i - FOLGA + 0.5) / D; let k = ''; for (let q = faixas.length - 1; q >= 0; q--) if (dentro(x, y, faixas[q])) { k = faixas[q][0]; break; } if (!FEITO.test(k)) continue; const u = j * n + i; P[u] = 1; ha++; if (k[0] === 'r') R[u] = 1; else if (k[0] === 'l') L[u] = 1; } if (j % 24 === 23) yield; }
  if (!ha) return; borra(P, n, 5); yield; borra(R, n, 4); yield; borra(L, n, 4); yield;
  const vit = m.id === 'ilha2' ? '_vitral' : '', N = Q * 32, im = new ImageData(N, N), d = im.data, C = COR['calcada' + vit], U = COR['rua' + vit], J = COR['laje' + vit], ro = ROSACEA[m.id].altar && X0 < 60 ? ROSACEA[m.id].altar : ROSACEA[m.id];
  const le = (a, i, j) => { const fx = i / 2 + FOLGA - 0.25, fy = j / 2 + FOLGA - 0.25, x = fx | 0, y = fy | 0, p = fx - x, q = fy - y, k = y * n + x; return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + n] * (1 - p) + a[k + n + 1] * p) * q; };
  const pedra = (cor, u, v, a, b, junta, s) => { const l = Math.floor(v / b), w = u + (l & 1) * a / 2, g = Math.floor(w / a), fu = w - g * a, fv = v - l * b; if (fu < junta || fv < junta) return cor[1]; if (fv < junta + 1) return cor[2]; const t = 1 + (hash2(g, l, s) - 0.5) * 0.07; return [cor[0][0] * t, cor[0][1] * t, cor[0][2] * t]; };
  for (let j = 0; j < N; j++) {
    const y = Y0 + (j + 0.5) / 32; for (let i = 0; i < N; i++) {
      const p = le(P, i, j); if (p < 0.36) continue; const o = (j * N + i) * 4, x = X0 + (i + 0.5) / 32; if (p < 0.5) { d[o] = 40; d[o + 1] = 30; d[o + 2] = 66; d[o + 3] = Math.round(150 * ((p - 0.36) / 0.14) ** 2); continue; }   // a sombra do meio-fio na grama
      const r = le(R, i, j), l = le(L, i, j); let cor;
      if (l > 0.5) {   // a praça: anéis de pedra em volta do centro e, saindo dele, um raio para cada uma das sete luzes
        const dx = x - ro.c[0], dy = (y - ro.c[1]) * ro.achata, h = Math.hypot(dx, dy) * 32, a = Math.atan2(dy, dx); cor = l < 0.56 ? J[1] : l < 0.66 ? C[2] : null;
        if (!cor) { const passo = 34, v = Math.floor(h / passo), voltas = Math.max(8, Math.round((v + 0.5) * passo * 2 * Math.PI / 62)); cor = pedra(J, (a / (Math.PI * 2) + 0.5) * voltas * 62, h, 62, passo, 2, 5); }
        if (h > ro.de * 32 && l > 0.72) { const g = ((a - ro.giro) / (Math.PI * 2) * 7 % 7 + 7) % 7, q = Math.round(g) % 7, lado = Math.abs(g - Math.round(g)) / 7 * Math.PI * 2 * h; if (lado < 7) { const t = lado > 5 ? 0.62 : 0.86 + hash2(Math.floor(h / 9), q, 3) * 0.28; cor = lado > 5 ? J[1] : ro.cores[q].map(v2 => v2 * t * 0.82 + 34); } }
      } else if (r > 0.5) {   // a rua: pedra arredondada
        cor = r < 0.56 ? U[1].map(k => k * 0.86) : daArte(U, 'tx_pedra', Math.floor(x * 32), Math.floor(y * 32));
      } else cor = r > 0.4 ? C[2] : p < 0.6 ? C[2].map(k => k * (p < 0.53 ? 0.78 : 1.02)) : p < 0.625 ? C[1] : daArte(C, 'tx_laje', Math.floor(x * 32), Math.floor(y * 32));   // a calçada, com o meio-fio claro dos dois lados
      d[o] = cor[0]; d[o + 1] = cor[1]; d[o + 2] = cor[2]; d[o + 3] = 255;
    } if (j % 20 === 19) yield;
  }
  const t = Object.assign(document.createElement('canvas'), { width: N, height: N }); t.getContext('2d').putImageData(im, 0, 0); c.drawImage(t, 0, 0, Q * 16, Q * 16);
}
