// 0.26.0: o companheiro repara no lugar. Parado, ele bebe na beira da água, treme na neve, se alegra na terra da cor dele, brinca com outra criatura e, à noite, cochila.
// Só enfeite: nada aqui dá vantagem nem vai ao servidor. O passeio continua com o passoSeguidor; daqui saem o destino (s.alvo) e o que ele faz ao chegar (s.faz).
import { ESPECIES } from '../../content/especies.js';
import { REACAO } from '../../content/caminhos.js';
import { CHAO } from '../../engine/mundo.js';
import { REGIOES } from '../../content/regioes.js';
import { LUZES } from '../../content/dados.js';
import { linhaLivre } from './rastros.js';
import { virar } from '../sprites/andar.js';

const T = 16, chaoEm = (m, x, y) => CHAO[m.chao[Math.floor(y / T) * m.w + Math.floor(x / T)]] || '', frio = n => n === 'neve' || n === 'grama_neve' || n === 'gelo_liso';
// o ponto seco mais perto encostado na água, dentro do alcance. Devolve [x, y, dx, dy]: onde parar e para que lado olhar
export function beiraDaAgua(m, x, y, podeIr, alcance = REACAO.agua) {
  const cx = Math.floor(x / T), cy = Math.floor(y / T); let melhor = null, dm = 1e9;
  for (let b = -alcance; b <= alcance; b++) for (let a = -alcance; a <= alcance; a++) {
    const tx = cx + a, ty = cy + b, d = a * a + b * b; if (d >= dm || tx < 1 || ty < 1 || tx >= m.w - 1 || ty >= m.h - 1 || CHAO[m.chao[ty * m.w + tx]] === 'agua') continue;
    for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { if (CHAO[m.chao[(ty + dy) * m.w + tx + dx]] !== 'agua') continue; const px = tx * T + 8 + dx * 4, py = ty * T + 10 + dy * 3; if (podeIr(px, py)) { melhor = [px, py, dx, dy]; dm = d; break; } }
  }
  return melhor;
}
// o que combina com este lugar agora, por ordem. cena: { m, regiao, noite, podeIr, outros: [seguidores por perto] }
export function escolher(s, bicho, cena) {
  const { m, regiao, noite, podeIr, outros } = cena, el = (ESPECIES[bicho.sp] || {}).el, R = REGIOES.find(r => r.id === regiao), op = [];
  const amigo = outros.find(o => o !== s && o.solto && !o.anda && Math.hypot(o.x - s.x, o.y - s.y) < REACAO.perto); if (amigo) op.push({ faz: 'brinca', com: amigo });
  if (s.ultima !== 'bebe') { const b = beiraDaAgua(m, s.x, s.y, podeIr); if (b && linhaLivre(s.x, s.y, b[0], b[1], podeIr)) op.push({ faz: 'bebe', x: b[0], y: b[1], olha: [b[2], b[3]] }); }
  if (frio(chaoEm(m, s.x, s.y)) && el !== 'boreal') op.push({ faz: 'treme' });
  if (R && R.luz && R.luz === el) op.push({ faz: 'alegre' });
  if (noite && s.quieto > REACAO.sono) op.push({ faz: 'dorme' });
  return op.find(o => o.faz !== s.ultima) || op[0] || null;
}
const olhar = (s, dx, dy) => { s.rx = s.ry = 0; virar(s, dx, dy); if (dx) s.face = dx < 0 ? -1 : 1; };   // vira de uma vez, sem a suavização do passo
export function reagir(s, bicho, cena, t) {
  const larga = () => { if (s.faz || s.vai) { s.faz = s.vai = null; s.proxima = t + REACAO.folga; } };
  if (!s.solto || s.quieto < REACAO.espera) return larga();
  if (s.vai) { if (Math.hypot(s.vai.x - s.x, s.vai.y - s.y) > 2) { if (!s.alvo && t > s.vai.ate) s.vai = null; return; } const v = s.vai; s.vai = null; olhar(s, ...v.olha); Object.assign(s, { faz: v.faz, desde: t, ate: t + REACAO.dura[v.faz] }); }
  if (s.faz) { if (t < s.ate || s.faz === 'dorme') { s.pausa = Math.max(s.pausa || 0, 0.2); s.alvo = null; return; } s.ultima = s.faz; return larga(); }
  if (s.anda || s.pausa <= 0 || t < (s.proxima || 0)) return;
  const e = escolher(s, bicho, cena); if (!e) { s.proxima = t + 2; s.ultima = null; return; }
  if (e.faz === 'bebe') { s.vai = { ...e, ate: t + 6 }; s.alvo = [e.x, e.y]; s.pausa = 0; return; }
  if (e.com) { const dx = e.com.x - s.x, dy = e.com.y - s.y; olhar(s, dx, dy); if (!e.com.faz) { olhar(e.com, -dx, -dy); Object.assign(e.com, { faz: 'brinca', par: 1, desde: t, ate: t + REACAO.dura.brinca }); } }
  Object.assign(s, { faz: e.faz, par: 0, desde: t, ate: t + (REACAO.dura[e.faz] || 0) });
}
// quanto o corpo sai do lugar por causa do que ele faz: { dx, pulo }
export function gestoDaReacao(s, t) {
  const k = t - (s.desde || 0); if (s.faz === 'treme') return { dx: Math.floor(t * 14) % 2 && k % 2.4 < 1.5 ? 0.5 : 0, pulo: 0 };
  if (s.faz === 'bebe') return { dx: 0, pulo: k % 1.6 < 1 ? -(Math.floor(k * 5) % 2) : 0 };
  if (s.faz === 'alegre') return { dx: 0, pulo: k % 1.4 < 0.8 ? Math.abs(Math.sin(k % 1.4 / 0.4 * Math.PI)) * 4 : 0 };
  if (s.faz === 'brinca') { const f = (k + (s.par ? 0.6 : 0)) % 1.2; return { dx: 0, pulo: f < 0.6 ? Math.sin(f / 0.6 * Math.PI) * 6 : 0 }; }
  return { dx: 0, pulo: 0 };
}
// o que aparece em volta dele. X, Y: os pés na tela · alto: altura do desenho
export function enfeiteDaReacao(c, s, bicho, X, Y, alto, t) {
  const k = t - s.desde, f = [1, 4, 6].includes(s.vira) ? -1 : 1, p = (cor, x, y, w = 1, h = 1) => { c.fillStyle = cor; c.fillRect(Math.round((X + x) * 2) / 2, Math.round((Y + y) * 2) / 2, w, h); };
  if (s.faz === 'bebe') { for (let i = 0; i < 2; i++) { const q = (k * 0.8 + i * 0.5) % 1, r = 2 + q * 6, [ox, oy] = OLHAR[s.vira] || [f, 0], x = ox * 9, y = oy * 7; c.globalAlpha = (1 - q) * 0.8; p('#eaf8ff', x - r, y, r * 0.8, 0.5); p('#eaf8ff', x + r * 0.2, y, r * 0.8, 0.5); p('#eaf8ff', x - r * 0.5, y - r * 0.3, r, 0.5); p('#eaf8ff', x - r * 0.5, y + r * 0.3, r, 0.5); } c.globalAlpha = 1; }
  else if (s.faz === 'treme') { const q = k % 2.4; if (q > 1.2) { const v = (q - 1.2) / 1.2; c.globalAlpha = (1 - v) * 0.85; p('#7f97c4', f * (6 + v * 7), -alto * 0.5 - v * 4 + 1, 3 + v * 2, 1.5); p('#ffffff', f * (6 + v * 7), -alto * 0.5 - v * 4 - 1, 3 + v * 2, 2); c.globalAlpha = 1; } }   // o ar da respiração
  else if (s.faz === 'alegre') { const L = LUZES[ESPECIES[bicho.sp].el] || {}; for (let i = 0; i < 4; i++) { const q = (k * 0.6 + i * 0.25) % 1, x = Math.sin(i * 2.4) * 10; c.globalAlpha = Math.min(1, (1 - q) * 1.6); p(L.escura || '#7a5a20', x - 0.5, -4 - q * (alto + 4) - 0.5, 2, 2); p(L.brilho || '#fff3c0', x, -4 - q * (alto + 4), 1, 1); } c.globalAlpha = 1; }
  else if (s.faz === 'brinca' && !s.par) { const q = k % 1.8 / 1.8; c.globalAlpha = Math.min(1, (1 - q) * 2); const y = -alto - 3 - q * 5; p('#3a2a5c', 2.5, y - 0.5, 2, 6); p('#3a2a5c', 0, y + 3, 4.5, 3); p('#ffd36b', 3, y, 1, 5); p('#ffd36b', 0.5, y + 3.5, 3, 2); p('#ffd36b', 4, y, 1.5, 1); c.globalAlpha = 1; }   // uma notinha de música
  else if (s.faz === 'dorme') { const n = Math.floor(t * 1.5) % 3; c.font = 'bold 7px sans-serif'; c.textAlign = 'left'; c.fillStyle = '#2a1c55'; c.fillText('z', Math.round(X) + 6.5 + n * 3, Math.round(Y) - alto * 0.65 + 0.5 - n * 4); c.fillStyle = '#fff'; c.fillText('z', Math.round(X) + 6 + n * 3, Math.round(Y) - alto * 0.65 - n * 4); }
}
const OLHAR = { 0: [0, 1], 1: [-1, 0], 2: [1, 0], 3: [0, -1], 4: [-0.8, 0.7], 5: [0.8, 0.7], 6: [-0.8, -0.7], 7: [0.8, -0.7] };
