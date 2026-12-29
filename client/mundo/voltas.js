// Quem voltou (0.32.0): o lugar fechado, a cena do reencontro, a vida de depois e as plantas que florescem na região.
// Tudo depende só das Fagulhas de quem joga: cada pessoa vê a sua ilha. A Sessao (verVolta) guarda que a cena já passou; não há prêmio.
import { J } from '../jogo.js';
import { O } from '../online.js';
import { tocar, grito } from '../audio.js';
import { arte, larg, alto, pinta } from './arte.js';
import { conversar } from '../conversa.js';
import { painel } from '../batalha/fluxo.js';
import { calmo } from '../batalha/efeitos.js';
import { spriteCriatura, TAM, PES } from '../sprites/criaturas.js';
import { folhaPessoa, desenharPessoa, quadroAndando, quadroParado, Q } from '../sprites/pessoas.js';
import { deGorro } from './natal.js';
import { VOLTAS, jaVoltou } from '../../content/voltas.js';
import { regiaoEm } from '../../engine/mundo.js';
import { horaDoJogo } from '../../engine/jogador.js';

const T = 16, ANDA = 2.4, CORRE = [1.5, 2.6], ABRE = 0.9, ACORDA = 3.7, FALA = 5.2;   // segundos da cena: a pessoa chega, a criatura corre até ela, o lugar acorda, os dois conversam
const lim = v => Math.max(0, Math.min(1, v)), liso = v => { v = lim(v); return v * v * (3 - 2 * v); }, vai = (a, b, k) => a + (b - a) * k, espera = s => new Promise(r => setTimeout(r, s * 1000));
const daqui = m => m.sala ? [] : m.voltasAqui ||= VOLTAS.filter(v => v.mapa === m.id), tem = luz => !!(J.jogador.fagulhas || {})[luz];
let cena = null; const vistas = new Set();   // cena: { v, t0 } · vistas: já passou nesta visita, mesmo que o servidor ainda não tenha guardado
const aberta = v => tem(v.luz) && (jaVoltou(J.jogador, v.luz) || vistas.has(v.luz) || (cena && cena.v === v && J.tempo - cena.t0 > ACORDA)), noite = () => { const h = (J.hora ?? horaDoJogo()) * 24; return h < 6.5 || h >= 17.5; };
const lugarDaPessoa = v => v.gente.rotina[0].em.map(n => n * T), lugarDoBicho = v => { const [x, y] = lugarDaPessoa(v); return [x - v.de * 19, y + 9]; }, espreita = v => [v.x * T - v.de * (v.w * 8 + 13), v.y * T + 4];

// ---------- desenho ----------
function bicho(out, sp, x, y, { anda = null, lado = 0, pulo = 0, dorme = false } = {}) {
  const s = spriteCriatura(sp, 0, false, anda != null || dorme ? 0 : Math.floor(J.tempo * 6 + x) & 7, anda != null ? Math.floor(anda * 8) & 3 : null, lado ? 'L' : 'F'), n = TAM / 2;
  out.push({ y, desenha: (c, ox, oy) => { const X = Math.round(x + ox), Y = Math.round(y + oy); c.save(); c.fillStyle = 'rgba(20,10,40,.25)'; c.fillRect(X - 6, Y - 2, 12, 3); c.translate(X, Y - Math.round(pulo)); if (lado > 0) c.scale(-1, 1); c.drawImage(s, -n / 2, -n + PES / 2, n, n); c.restore(); if (dorme) sono(c, X + 7, Y - 14, J.tempo + x); } });
}
function sono(c, x, y, t) { for (let i = 0; i < 2; i++) { const f = (t * 0.45 + i / 2) % 1, X = Math.round(x + f * 6), Y = Math.round(y - f * 12); c.globalAlpha = Math.sin(f * Math.PI); c.fillStyle = '#fff'; c.fillRect(X, Y, 4, 1); c.fillRect(X + 2, Y + 1, 1, 1); c.fillRect(X + 1, Y + 2, 1, 1); c.fillRect(X, Y + 3, 4, 1); } c.globalAlpha = 1; }
const ponto = (c, x, y, cor, a, n = 1) => { c.globalAlpha = lim(a); c.fillStyle = cor; c.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, n, n); c.globalAlpha = 1; };
const coracao = (c, x, y, cor, a) => { x = Math.round(x); y = Math.round(y); c.globalAlpha = lim(a); c.fillStyle = cor; for (const q of [[-3, 0, 2, 1], [1, 0, 2, 1], [-4, 1, 8, 2], [-3, 3, 6, 1], [-2, 4, 4, 1], [-1, 5, 2, 1]]) c.fillRect(x + q[0], y + q[1], q[2], q[3]); c.globalAlpha = 1; };
const NOTA = [[3, 0, 1, 6], [4, 1, 2, 1], [5, 2, 1, 2], [0, 5, 4, 2], [1, 4, 3, 1]];
// nuvenzinhas que sobem de um ponto: fumaça do forno, vapor da tina, chá do trenó. Bolinhas inteiras, com um lado mais claro
function sobe(c, X, Y, n, cor, luz, larga, alta, vel, t) { for (let i = 0; i < n; i++) { const f = (t * vel + i / n) % 1, r = 2 + f * 3.5, x = X + (((i * 37) % 11) / 10 - 0.5) * larga + Math.sin(t * 1.1 + i * 2) * (1 + f * 4), y = Y - f * alta; c.globalAlpha = 0.8 * Math.sin(f * Math.PI) ** 0.7; c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = luz; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.3, r * 0.55, 0, 7); c.fill(); } c.globalAlpha = 1; }
// a vida de cada lugar depois que acorda. (X, Y) = pé da peça na tela; w, h = tamanho dela
const VIDA = {
  dourada(c, X, Y, w, h, t) { sobe(c, X + 2, Y - h + 3, 5, '#d9c7b8', '#f6ece2', 5, 30, 0.22, t); },
  verdante(c, X, Y, w, h, t) { for (let i = 0; i < 3; i++) { const f = (t * 0.24 + i / 3) % 1, x = X - 20 + i * 18 + Math.sin(t * 1.4 + i * 2) * 5, y = Y - h * 0.5 - f * 32; c.globalAlpha = Math.sin(f * Math.PI); for (const [cor, d] of [['#123a24', 1], [i % 2 ? '#ffe28a' : '#c9ffb8', 0]]) { c.fillStyle = cor; for (const q of NOTA) c.fillRect(Math.round(x) + q[0] + d, Math.round(y) + q[1] + d, q[2], q[3]); } } c.globalAlpha = 1; },
  anil(c, X, Y, w, h, t) { for (let i = 0; i < 5; i++) { const f = (t * 0.5 + i * 0.37) % 1, x = X - w * 0.3 + ((i * 29) % 40) / 40 * w * 0.6; ponto(c, x, Y - h * 0.45 + f * f * h * 0.36, '#e4f4ff', 1 - f * 0.6, 1.5); } },
  rubra(c, X, Y, w, h, t) { sobe(c, X, Y - h * 0.62, 8, '#e8dcd8', '#ffffff', w * 0.56, 30, 0.2, t); },
  ambar(c, X, Y, w, h, t) { const f = (t * 0.45) % 2, x = X + (f < 1 ? vai(-0.26, 0.26, f) : vai(0.26, -0.26, f - 1)) * w, y = Y - h * 0.4; c.fillStyle = '#5a2c18'; c.fillRect(Math.round(x) - 4, Math.round(y), 8, 3); c.fillStyle = '#ffd28a'; c.fillRect(Math.round(x) - 3, Math.round(y), 6, 1.5); },
  boreal(c, X, Y, w, h, t) { for (let i = 0; i < 7; i++) { const f = (t * 0.2 + i * 0.143) % 1; ponto(c, X - w * 0.5 + ((i * 31) % 50) / 50 * w + Math.sin(t + i) * 3, Y - h + f * h, '#ffffff', Math.sin(f * Math.PI), i % 2 ? 1.5 : 1); } },
  violeta(c, X, Y, w, h, t) { for (let i = 0; i < 2; i++) { const a = t * 0.7 + i * 3.1, x = X + Math.sin(a) * w * 0.42, y = Y - h * 0.62 + Math.sin(a * 2.3) * 9, b = Math.abs(Math.sin(t * 9 + i)) * 2.5 + 0.8; for (const [cor, g] of [['#3a1f63', 1], [i ? '#ffd86a' : '#ff9ad0', 0]]) { c.fillStyle = cor; c.fillRect(Math.round(x) - b - g, Math.round(y) - 1.5, b + g, 3 + g); c.fillRect(Math.round(x) + 1, Math.round(y) - 1.5, b + g, 3 + g); } c.fillStyle = '#2a1c33'; c.fillRect(Math.round(x), Math.round(y) - 1, 1, 4); } },
};
const BRILHO = { dourada: [0, -12, 62, '255,176,84', 0.9], rubra: [0, -16, 50, '255,130,90', 0.7], boreal: [0, -20, 58, '255,206,120', 0.9], anil: [0, -22, 48, '150,196,255', 0.7], verdante: [0, -22, 44, '170,240,170', 0.6], ambar: [0, -20, 44, '255,190,110', 0.6], violeta: [0, -20, 48, '206,170,255', 0.6] };
function desenhaPeca(c, v, ox, oy) {
  const a = arte(v.peca)[0], b = arte(v.peca + '1')[0], w = larg(a), h = alto(a), X = Math.round(v.x * T + ox - w / 2), Y = Math.round(v.y * T + oy - h + 2), t = cena && cena.v === v ? J.tempo - cena.t0 - ACORDA : 99, sim = aberta(v);
  c.fillStyle = 'rgba(24,14,48,.25)'; c.beginPath(); c.ellipse(Math.round(v.x * T + ox), Math.round(v.y * T + oy - 2), w * 0.44, 4, 0, 0, 7); c.fill();
  if (!sim || t < ABRE) pinta(c, a, X, Y); if (!sim) return;
  if (t < ABRE) { const k = liso(t / ABRE); c.save(); c.beginPath(); c.rect(X - 2, Y + h - h * k, w + 4, h * k + 2); c.clip(); pinta(c, b, X, Y); c.restore(); } else { pinta(c, b, X, Y); VIDA[v.luz](c, X + w / 2, Y + h - 2, w, h, calmo() ? 0.4 : J.tempo); }
  if (t < 1.8) for (let i = 0; i < 16; i++) { const f = lim(t / 1.8 - (i % 4) * 0.08); if (f > 0 && f < 1) ponto(c, X + ((i * 43) % 100) / 100 * w, Y + h - 4 - f * (h * 0.8 + (i * 7) % 14), i % 3 ? '#fff6c8' : '#ffd23c', Math.sin(f * Math.PI) * 1.3, 2); }
}

// ---------- as plantas da região ----------
// Lugares fixos, tirados do próprio mapa por conta (sem sorteio): beira de trilha, em chão vazio, mais perto umas das outras em volta do lugar de quem volta.
const conta = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
export function plantasDe(m, v) {
  const L = [], { w, h } = m, livre = (x, y) => { const i = y * w + x; return !m.obj[i] && !m.solido[i] && !m.trilha[i]; }, r = (regiaoEm(m, Math.floor(v.x), v.y) || {}).id;
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) {
    if (!livre(x, y) || !livre(x + 1, y) || !livre(x - 1, y) || m.solido[(y + 1) * w + x]) continue; const d = Math.hypot(x - v.x, (y - v.y) * 1.3); if (Math.abs(x - v.x) < v.w / 2 + 3 && y > v.y - v.h - 1 && y < v.y + 3) continue;
    const q = (regiaoEm(m, x, y) || {}).id; if (q !== r && !(r === 'ruinas' && q === 'ruinas2')) continue; let beira = false; for (let b = -2; b <= 2 && !beira; b++) for (let a = -2; a <= 2; a++) if (m.trilha[(y + b) * w + x + a]) { beira = true; break; }
    if (d < 13 || beira) L.push([conta(x, y) + (d < 13 ? -0.6 : 0), x, y]);
  }
  const out = []; for (const [, x, y] of L.sort((a, b) => a[0] - b[0])) { const perto = Math.hypot(x - v.x, y - v.y) < 13; if (out.every(q => Math.hypot(q[0] - x, q[1] - y) > (perto && q[2] ? 3.2 : 7)) && (!perto || out.filter(q => q[2]).length < 7)) out.push([x, y, perto]); if (out.length >= 30) break; }
  return out.map(([x, y], i) => [(x + 0.5) * T + (conta(y, x) - 0.5) * 6, (y + 0.8) * T, i]);
}

export function entidadesDasVoltas(m, tempo) {
  if (m.sala) return []; const out = [], cx = J.cam.x, cy = J.cam.y, vis = (x, y, d = 80) => x > cx - d && x < cx + J.vw + d && y > cy - 40 && y < cy + J.vh + 110;
  for (const v of daqui(m)) {
    if (tem(v.luz)) { const q = arte(v.planta, { vento: calmo() ? 0 : 1.2 }); for (const [x, y, i] of (m.plantas ||= {})[v.luz] ||= plantasDe(m, v)) if (vis(x, y, 20)) { const s = q.length > 1 ? q[1 + Math.round(Math.sin(tempo * 1.3 + i * 1.9))] : q[0]; out.push({ y: y - 3, desenha: (c, ox, oy) => { c.fillStyle = 'rgba(20,10,40,.2)'; c.fillRect(Math.round(x + ox) - 6, Math.round(y + oy) - 2, 12, 2); pinta(c, s, Math.round(x + ox - larg(s) / 2), Math.round(y + oy - alto(s) + 1)); } }); } }
    const x = v.x * T, y = v.y * T; if (!vis(x, y, 110)) continue; const sim = aberta(v), B = BRILHO[v.luz]; out.push({ y: y - 1, ...(sim ? { luz: [x + B[0], y + B[1], B[2], B[3], B[4]] } : {}), desenha: (c, ox, oy) => desenhaPeca(c, v, ox, oy) });
    if (cena && cena.v === v) atores(out, v, tempo - cena.t0); else if (sim) { const [a, b] = lugarDoBicho(v); bicho(out, v.bicho, a, b, { dorme: noite(), pulo: !noite() && tempo % 9 < 0.6 ? Math.sin(tempo % 9 / 0.6 * Math.PI) * 5 : 0 }); } else { const [a, b] = espreita(v); bicho(out, v.bicho, a, b, { lado: v.de }); }
  }
  return out;
}
// a cena: alguém vem pela estrada, a criatura percebe, corre e os dois se encontram
function atores(out, v, t) {
  const [px, py] = lugarDaPessoa(v), [bx, by] = lugarDoBicho(v), [ex, ey] = espreita(v), k = lim(t / ANDA), x = px + v.de * 74 * (1 - k), f = folhaPessoa(deGorro(v.gente.visual)), dir = t < ANDA ? (v.de > 0 ? 1 : 2) : t < ACORDA ? (v.de > 0 ? 1 : 2) : 0;
  out.push({ y: py, desenha: (c, ox, oy) => desenharPessoa(c, f, x + ox, py + oy, dir, t < ANDA ? quadroAndando(k * 74) : t > ACORDA - 0.25 && t < ACORDA + 0.5 ? Q.ACAO : quadroParado(J.tempo, 0, false)) });
  const c0 = (t - CORRE[0]) / (CORRE[1] - CORRE[0]), q = liso(c0), susto = t > 0.8 && t < CORRE[0] ? Math.abs(Math.sin((t - 0.8) * 9)) * 6 : 0, festa = c0 >= 1 ? Math.abs(Math.sin((t - CORRE[1]) * 6)) * (t < ACORDA + 1 ? 6 : 0) : 0;
  bicho(out, v.bicho, vai(ex, bx, q), vai(ey, by, q) + Math.sin(q * Math.PI) * 6, { anda: c0 > 0 && c0 < 1 ? t : null, lado: c0 >= 1 && t > ACORDA + 1 ? 0 : v.de, pulo: susto || festa });
  if (susto) out.push({ y: ey + 1, desenha: (c, ox, oy) => { const X = Math.round(ex + ox), Y = Math.round(ey + oy) - 34 - Math.round(susto); c.fillStyle = '#2a1c33'; c.fillRect(X - 3, Y - 1, 6, 11); c.fillStyle = '#ffd24a'; c.fillRect(X - 1, Y, 2, 5); c.fillRect(X - 1, Y + 7, 2, 2); } });
  if (t > CORRE[1]) out.push({ y: by + 20, desenha: (c, ox, oy) => { for (let i = 0; i < 4; i++) { const g = lim((t - CORRE[1] - i * 0.35) / 1.5); if (g > 0 && g < 1) coracao(c, bx + ox + v.de * 9 - 9 + i * 6, by + oy - 28 - g * 20, i % 2 ? '#ff9ac0' : '#ff5a8a', Math.sin(g * Math.PI) * 1.4); } } });
}

// ---------- quando a cena começa ----------
export function passoVoltas() {
  if (cena || J.modo !== 'mundo' || J.mundo.sala || O.visita || O.portao || J.monta || J.tenda || J.troca || J.viagem || J.bonde || J.sentado) return;
  for (const v of daqui(J.mundo)) if (tem(v.luz) && !jaVoltou(J.jogador, v.luz) && !vistas.has(v.luz) && Math.abs(J.eu.x - v.x * T) < 76 && Math.abs(J.eu.y - v.y * T - 8) < 58) { reencontro(v); return; }
}
async function reencontro(v) {
  const eu = J.eu; J.modo = 'conversa'; J.rota = null; J.carencia = Math.max(J.carencia || 0, 1); Object.assign(eu, { andando: false }); const dx = v.x * T - eu.x, dy = v.y * T - eu.y; eu.dir = eu.vira = eu.virou = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0; const minha = cena = { v, t0: J.tempo }; J.selvagens = J.selvagens.filter(s => Math.abs(s.x - v.x * T) > 90 || Math.abs(s.y - v.y * T) > 60);   // ninguém passa na frente do reencontro
  const segue = () => cena === minha && J.modo === 'conversa';
  try {
    await espera(0.8); if (!segue()) return; grito(v.bicho, 0, { vol: 0.6 }); await espera(ACORDA - 0.8); if (!segue()) return; tocar('cura', { fixo: true }); await espera(FALA - ACORDA); if (!segue()) return;
    await conversar(v.gente, v.chega); if (cena !== minha) return; vistas.add(v.luz); const r = await J.pedir('verVolta', [v.luz]); if (r.ok && J.aoMudar) J.aoMudar();
    const q = J.moradores.find(k => k.id === v.gente.id); if (q) { [q.px, q.py] = lugarDaPessoa(v); q.ponto = q.def.rotina[0]; q.fora = false; q.dir = 0; }
  } catch (e) { console.error('volta:', e); } finally { if (cena === minha) cena = null; if (J.modo === 'conversa') J.modo = 'mundo'; J.perto = undefined; }
}
export const voltou = luz => jaVoltou(J.jogador, luz) || (vistas.has(luz) && tem(luz));
export const zerarVoltas = () => { cena = null; vistas.clear(); };

// ---------- olhar o lugar ainda fechado ----------
export function voltaPerto(m, eu) { for (const v of daqui(m)) if (!tem(v.luz) && Math.abs(v.x * T - eu.x) < v.w * 8 + 16 && eu.y > v.y * T - 14 && eu.y < v.y * T + 26) return v.ref ||= { tipo: 'volta', v }; return null; }
export const usarVolta = ({ v }) => painel(v.titulo, v.antes);
