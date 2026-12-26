// Habilidades de exploração no mapa (1.13): o desenho de cada ponto, o botão de ação e a pequena cena de quando o companheiro ajuda.
// Onde os pontos ficam vem de engine/exploracao.js; quem decide se vale e paga o prêmio é a Sessao (método explorar).
import { J, faixa } from '../jogo.js';
import { tocar, grito } from '../audio.js';
import { arte, quadro, chamas, giraEm, larg, alto, pinta } from './arte.js';
import { painel } from '../batalha/fluxo.js';
import { pontosDeExploracao } from '../../engine/exploracao.js';
import { HAB_EXPLORACAO, TIPOS_DE_PONTO } from '../../content/exploracao.js';
import { VINCULO } from '../../content/vinculo.js';

const T = 16;
// Cada desenho: (feito, quadro) → tela com dois pontos por pixel do mundo (1.25). O pé do desenho fica no meio da base.
const A = n => arte(n)[0], ante = (a, b) => ok => A(ok ? b : a);
let FOGO = null;
const DESENHO = {
  tocha: (ok, q) => { const s = A('x_tocha'); return quadro(s.width, s.height + 18, c => { c.drawImage(s, 0, 18); if (ok) c.drawImage((FOGO ||= chamas(18, 26))[q % 8], 5, 0); }); },
  espinheiro: ante('x_espinheiro', 'x_espinheiro1'), broto: ante('x_broto', 'x_broto1'), fofa: ante('x_fofa', 'x_fofa1'), rachada: ante('x_rachada', 'x_rachada1'), mirante: ante('x_mirante', 'x_mirante1'), travessia: () => A('x_travessia'),
  roda: (ok, q) => { const r = A('x_roda'), p = A('x_cavalete'), W = r.width + 8; return quadro(W, 70, c => { c.drawImage(p, Math.round(W / 2 - p.width / 2), 70 - p.height); giraEm(c, r, W / 2, r.height / 2 + 2, r.width / 2, r.height / 2, ok ? q * Math.PI / 16 : 0.1); }); },
  catavento: (ok, q) => { const h = A('x_pas'), m = A('x_mastro'), W = 78; return quadro(W, 84, c => { c.drawImage(m, W / 2 - m.width / 2, 84 - m.height); giraEm(c, h, W / 2, 36, 26, 26, ok ? q * Math.PI / 16 : 0.15); }); },
  maquina: (ok, q) => { const s = A(ok ? 'x_maquina1' : 'x_maquina'); return quadro(s.width, s.height + 2, c => { c.drawImage(s, 0, ok && q % 2 ? 1 : 2); if (ok && q % 4 < 2) { c.fillStyle = '#eafff0'; c.fillRect(28, 28 + (q % 2), 6, 1); } }); },
};
const S = new Map();
export const sprite = (tipo, ok, q) => { const k = tipo + (ok ? 1 : 0) + q; let s = S.get(k); if (!s) S.set(k, s = DESENHO[tipo](ok, q)); return s; };
const pontos = m => m && !m.sala ? pontosDeExploracao(m) : [];
const feito = p => !!(J.jogador.explorados && J.jogador.explorados[p.id]);

// ---------- partículas (poucas, em coordenadas do mapa) ----------
const COR = { fogo: ['#ff7a2e', '#ffd24a'], agua: ['#4aa3ff', '#eaf6ff'], terra: ['#a9774a', '#d9c9a0'], ar: ['#eaf6ff', '#bfe3ff'], raio: ['#ffe066', '#ffffff'] };
let fx = [], cena = null;   // cena: { id, t0 } enquanto a habilidade está sendo usada (o desenho só muda no fim)
export function soltar(hab, x, y, n = 14) {
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (i % 3) * 0.4, v = 16 + (i * 7 % 5) * 6, sobe = hab === 'fogo' || hab === 'ar' ? -26 : hab === 'agua' ? -14 : -8; fx.push({ x, y: y - 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 + sobe, g: hab === 'terra' || hab === 'agua' ? 70 : 0, t0: J.tempo + i * 0.03, dur: 0.6 + (i % 4) * 0.1, cor: COR[hab][i % 2], raio: hab === 'raio' }); }
}
function desenharFx(c, ox, oy) {
  const t = J.tempo; fx = fx.filter(p => t - p.t0 < p.dur);
  for (const p of fx) { const k = t - p.t0; if (k < 0) continue; const x = Math.round(p.x + p.vx * k + ox), y = Math.round(p.y + p.vy * k + p.g * k * k / 2 + oy); c.fillStyle = p.cor; if (p.raio) { c.fillRect(x, y, 1, 3); c.fillRect(x + 1, y + 2, 1, 3); } else c.fillRect(x, y, k < p.dur * 0.6 ? 2 : 1, k < p.dur * 0.6 ? 2 : 1); }
}

export function entidadesDaExploracao(m, tempo) {
  const out = [];
  for (const p of pontos(m)) {
    const ok = feito(p) && !(cena && cena.id === p.id), gira = ok && (p.tipo === 'roda' || p.tipo === 'catavento' || p.tipo === 'tocha' || p.tipo === 'maquina'), q = !gira ? 0 : p.tipo === 'maquina' ? Math.floor(tempo * 5) % 4 : p.tipo === 'roda' ? Math.floor(tempo * 6) % 4 : Math.floor(tempo * 9) % 8;
    const marcas = p.tipo === 'travessia' ? [[p.x, p.y], p.para] : [[p.x, p.y]];
    for (const [tx, ty] of marcas) { const im = sprite(p.tipo, ok, q), w = larg(im) / 2, h = alto(im), x = tx * T, y = ty * T + 6; out.push({ y: y - 6, desenha: (c, ox, oy) => { c.fillStyle = 'rgba(24,14,48,.18)'; c.fillRect(Math.round(x + ox - w * 0.7), Math.round(y + oy - 2), Math.round(w * 1.4), 3); pinta(c, im, Math.round(x + ox - w), Math.round(y + oy - h)); if (!ok && p.tipo !== 'travessia' && Math.floor(tempo * 1.5 + tx) % 4 === 0) { c.fillStyle = '#fff4dc'; c.fillRect(Math.round(x + ox + w - 2), Math.round(y + oy - h - 1), 1, 3); c.fillRect(Math.round(x + ox + w - 3), Math.round(y + oy - h), 3, 1); } } }); }   // um brilho de vez em quando: há algo aqui
  }
  if (fx.length) out.push({ y: 1e9, desenha: desenharFx });
  if (J.travessia) { const e = J.eu; out.push({ y: e.y - 0.02, desenha: (c, ox, oy) => { c.fillStyle = 'rgba(234,246,255,.85)'; const x = Math.round(e.x + ox), y = Math.round(e.y + oy), w = 7 + Math.floor(tempo * 6) % 2; c.fillRect(x - w, y - 1, w * 2, 2); c.fillRect(x - w + 2, y + 1, w * 2 - 4, 1); } }); }
  return out;
}
// luz das tochas acesas e das máquinas ligadas, para a noite (chamado depois do escuro)
export function luzesDaExploracao(c, m, cam, esc) {
  for (const p of pontos(m)) if (feito(p) && (p.tipo === 'tocha' || p.tipo === 'maquina')) { const x = Math.round(p.x * T - cam.x), y = Math.round(p.y * T - 10 - cam.y); if (x < -40 || y < -40 || x > J.vw + 40 || y > J.vh + 40) continue; c.fillStyle = p.tipo === 'tocha' ? `rgba(255,190,90,${(0.16 * esc).toFixed(3)})` : `rgba(127,227,255,${(0.14 * esc).toFixed(3)})`; for (const r of [26, 16]) { c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); } }
}
export function exploracaoPerto(m, eu) {
  for (const p of pontos(m)) {
    if (p.tipo === 'travessia') { if (Math.hypot(p.x * T - eu.x, p.y * T - eu.y) < 20 || Math.hypot(p.para[0] * T - eu.x, p.para[1] * T - eu.y) < 20) return p; }
    else if (!feito(p) && Math.hypot(p.x * T - eu.x, p.y * T - eu.y) < 24) return p;
  }
  return null;
}
export const rotuloDaExploracao = p => p.hab && TIPOS_DE_PONTO[p.tipo] ? TIPOS_DE_PONTO[p.tipo].verbo : null;
const espera = s => new Promise(r => setTimeout(r, s * 1000));
const SOM = { fogo: ['golpe_fogo'], agua: ['golpe_agua'], terra: ['golpe_terra'], ar: ['golpe_ar'], raio: ['golpe_ar', { tom: 1.5 }] };
const vinculoTxt = v => !v || !v.pontos ? null : v.para > v.de ? `Vínculo com ${v.nome}: ${VINCULO.niveis[v.para].nome}!` : `Vínculo com ${v.nome} +${v.pontos}.`;

export async function usarExploracao(p) {
  const Tp = TIPOS_DE_PONTO[p.tipo], H = HAB_EXPLORACAO[p.hab], r = await J.pedir('explorar', [p.id]); if (J.aoMudar) J.aoMudar();
  if (!r.ok) { tocar('nao'); return painel(Tp.nome, r.falta ? [`Habilidade pedida: ${H.nome}. ${H.desc}`, r.motivo] : [r.motivo]); }
  tocar(...SOM[p.hab]); grito(r.quem.sp, r.quem.est, { vol: 0.7 });
  if (p.tipo === 'travessia') {
    const eu = J.eu, a = [p.x * T, p.y * T], b = [p.para[0] * T, p.para[1] * T], [de, ate] = Math.hypot(a[0] - eu.x, a[1] - eu.y) <= Math.hypot(b[0] - eu.x, b[1] - eu.y) ? [a, b] : [b, a], dur = Math.max(0.5, Math.hypot(ate[0] - de[0], ate[1] - de[1]) / 70);
    faixa(H.nome, `${r.quem.nome} leva você pela água`); J.travessia = true; eu.dir = Math.abs(ate[0] - de[0]) > Math.abs(ate[1] - de[1]) ? (ate[0] < de[0] ? 1 : 2) : (ate[1] < de[1] ? 3 : 0);
    const t0 = J.tempo; await new Promise(res => { const passo = () => { const k = Math.min(1, (J.tempo - t0) / dur), s = k * k * (3 - 2 * k); eu.x = de[0] + (ate[0] - de[0]) * s; eu.y = de[1] + (ate[1] - de[1]) * s; if ((fx.length < 24) && Math.floor(J.tempo * 12) % 2 === 0) fx.push({ x: eu.x, y: eu.y + 6, vx: (Math.floor(J.tempo * 97) % 9 - 4) * 4, vy: -12, g: 60, t0: J.tempo, dur: 0.4, cor: COR.agua[Math.floor(J.tempo * 31) % 2] }); if (k < 1) requestAnimationFrame(passo); else res(); }; requestAnimationFrame(passo); });
    J.travessia = false; if (J.seg) { J.seg.x = eu.x; J.seg.y = eu.y; } J.perto = null; J.carencia = Math.max(J.carencia || 0, 1.5); tocar('passo_grama');
    const v = vinculoTxt(r.vinculo); if (r.nova) faixa('Atalho descoberto', v || 'A Correnteza leva você de uma margem à outra');
    return;
  }
  cena = { id: p.id, t0: J.tempo }; faixa(`${r.quem.nome} usou ${H.nome}!`, Tp.nome); soltar(p.hab, p.x * T, p.y * T);
  await espera(0.45); soltar(p.hab, p.x * T, p.y * T, 10); tocar(...SOM[p.hab]); await espera(0.55); cena = null; tocar('bau');
  await painel(Tp.feito, [r.texto, ...r.linhas, vinculoTxt(r.vinculo)].filter(Boolean));
}
