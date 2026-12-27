// O mapa que se revela aos poucos (0.8.7): cada ilha é uma grade de quadrados de 8 tiles e o jogador guarda os que já viu, em texto curto (6 quadrados por letra).
// Regra pura: a Sessao marca por onde a pessoa anda; a tela só lê. Conta de antes da 0.8.7 começa com o que há em volta dos portais que já acendeu.
export const NEBLINA = { lado: 8, alcance: 19 };   // alcance: a quantos tiles de distância se enxerga o chão
const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', cols = m => Math.ceil(m.w / NEBLINA.lado), lins = m => Math.ceil(m.h / NEBLINA.lado);
const letra = (s, i) => Math.max(0, L.indexOf(s[Math.floor(i / 6)] || 'A'));
export const viuQuadro = (m, s, a, b) => a >= 0 && b >= 0 && a < cols(m) && b < lins(m) && !!(letra(s, b * cols(m) + a) >> ((b * cols(m) + a) % 6) & 1);
export const viuLugar = (m, s, x, y) => viuQuadro(m, s, Math.floor(x / NEBLINA.lado), Math.floor(y / NEBLINA.lado));
// abre um círculo em volta de (x, y), em tiles; devolve o texto novo (o mesmo, se não havia nada a abrir)
export function abrirVista(m, s, x, y) {
  const N = NEBLINA.lado, R = NEBLINA.alcance, C = cols(m); let v = null;
  for (let b = Math.max(0, Math.floor((y - R) / N)); b <= Math.min(lins(m) - 1, Math.floor((y + R) / N)); b++) for (let a = Math.max(0, Math.floor((x - R) / N)); a <= Math.min(C - 1, Math.floor((x + R) / N)); a++) {
    if (Math.hypot((a + 0.5) * N - x, (b + 0.5) * N - y) > R || viuQuadro(m, s, a, b)) continue; const i = b * C + a; v ||= [...s.padEnd(Math.ceil(C * lins(m) / 6), 'A')]; const k = Math.floor(i / 6); v[k] = L[L.indexOf(v[k]) | 1 << i % 6];
  }
  return v ? v.join('') : s;
}
// o que este jogador já viu deste mapa
export function vistaDe(j, m) {
  if (typeof j.visto !== 'object' || !j.visto) j.visto = {}; let s = j.visto[m.id];
  if (typeof s !== 'string') { s = ''; for (const p of m.clareiras || []) if ((j.portais || {})[p.id]) s = abrirVista(m, s, p.x, p.y); j.visto[m.id] = s; }
  return s;
}
export function verDaqui(j, m, x, y) { const s = vistaDe(j, m), v = abrirVista(m, s, x, y); if (v !== s) j.visto[m.id] = v; return v !== s; }
