// Os lugares das plantas na tela (2.0): porteiras, túnel, jangadas, sinos, o monstrinho desmaiado, achados, maré e esteiras.
// O que dá prêmio ou abre caminho é decidido pela Sessao; aqui só se desenha, se pede e se mexe o chão (maré e esteira).
import { porteiraInteira } from './cercado.js';
import { J, faixa, livreAPe } from '../jogo.js';
import { tocar, grito } from '../audio.js';
import { ESPECIES } from '../../content/especies.js';
import { desmaiadoDoDia, socorrido } from '../../engine/desmaiado.js';
import { diaReal } from '../../engine/jogador.js';
import { spriteCriatura, medidaDaVista, PES } from '../sprites/criaturas.js';
import { painel } from '../batalha/fluxo.js';
import { CHAO } from '../../engine/mundo.js';
import { horaDoJogo } from '../../engine/jogador.js';
import { REGIAO } from '../../content/regioes.js';
import { MARE, mareBaixa, SINOS } from '../../content/lugares.js';
import { obstaculosDe } from '../../engine/caminhos.js';
import { pontosDeExploracao } from '../../engine/exploracao.js';
import { regiaoEm } from '../../engine/mundo.js';
import { regiaoAberta } from '../../content/desafios.js';
import { esquecerBordas } from './bordas.js';
import { soltar } from './exploracao.js';
import { arte, larg, alto, pinta } from './arte.js';
import { umPresente } from './presente.js';
import { O } from '../online.js';
const T = 16, jog = () => J.jogador, pego = id => !!(jog().achados || {})[id], aberta = q => !!(jog().atalhos || {})[q.id];
const mudou = () => { if (J.aoMudar) J.aoMudar(); };

// ---------- porteiras ----------
export function abrirPorteiras(m) { for (const q of m.porteiras || []) for (const [x, y] of q.tiles) m.solido[y * m.w + x] = aberta(q) ? 0 : 1; }
// ---------- maré ----------
const BANCO = CHAO.indexOf('banco'), MAR = CHAO.indexOf('mar'), BANCOS = new WeakMap(); let baixa = null, secas = null;
const hora = () => (J.hora ?? horaDoJogo()) * 24;
export function avisoDaMare() { const h = hora(), b = mareBaixa(h), faltam = ((b ? MARE.seca[1] : MARE.seca[0]) - h + 24) % 24, min = Math.max(1, Math.round(faltam)); return `${b ? 'A maré está baixa. Sobe em' : 'A maré está alta. Baixa em'} ${min} min.`; }   // uma hora do jogo é um minuto de verdade
function mare(m) {
  if (m.id !== MARE.mapa) return; const b = mareBaixa(hora()); let L = BANCOS.get(m);
  if (!L) { obstaculosDe(m); pontosDeExploracao(m); L = []; m.chao.forEach((c, i) => { if (c === BANCO) L.push(i); }); BANCOS.set(m, L); baixa = null; }
  if (baixa === b && secas === m) { if (b && !J.monta && MARE.seca[1] - hora() < MARE.avisa && !m.avisouMare && noBanco(m)) { m.avisouMare = true; faixa('A maré está subindo', 'Volte para a terra'); tocar('aviso'); } return; }
  const antes = baixa; baixa = b; secas = m; m.avisouMare = false; for (const i of L) { m.chao[i] = b ? BANCO : MAR; m.solido[i] = b ? 0 : 1; } esquecerBordas(m);
  if (b && antes === false) faixa('Maré baixa', 'Apareceram bancos de areia');
  if (!b && !J.monta && !livreAPe(J.eu.x, J.eu.y, true)) praia(m);
}
// o baú do banco de areia: com a maré cheia ele fica debaixo da água
export const debaixoDagua = (m, p) => m === secas && !baixa && !!BANCOS.get(m) && BANCOS.get(m).includes(Math.floor(p.y) * m.w + Math.floor(p.x));
const noBanco = m => m.chao[Math.floor(J.eu.y / T) * m.w + Math.floor(J.eu.x / T)] === BANCO;
// a água voltou com o lumeiro no banco: a onda leva até a terra mais perto que ele pode pisar
function praia(m) {
  const X = Math.floor(J.eu.x / T), Y = Math.floor(J.eu.y / T); let melhor = null, n = 1e9;
  for (let r = 1; r < 90 && !melhor; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const x = X + a, y = Y + b, R = x > 1 && y > 1 && x < m.w - 2 && y < m.h - 2 && regiaoEm(m, x, y); if (!R || !regiaoAberta(jog(), R.id) || !livreAPe(x * T + 8, y * T + 12, true)) continue; const d = Math.hypot(a, b); if (d < n) { n = d; melhor = [x * T + 8, y * T + 12]; } }
  if (melhor) { [J.eu.x, J.eu.y] = melhor; J.rota = null; soltar('agua', ...melhor, 16); faixa('A maré subiu', 'Uma onda trouxe você até a praia'); tocar('golpe_agua', { vol: 0.5 }); }
}
// ---------- esteiras ----------
export function passoLugares(dt) {
  const m = J.mundo; if (m.sala) return; mare(m); if (J.monta || J.modo !== 'mundo') return; const x = J.eu.x / T, y = J.eu.y / T;
  const E = (m.esteiras || []).find(e => x >= e[0] && x < e[0] + e[2] && y >= e[1] && y < e[1] + e[3]); if (E) { const nx = J.eu.x + E[4] * 46 * dt; if (livreAPe(nx, J.eu.y, true)) J.eu.x = nx; }
}
// ---------- o monstrinho desmaiado (0.8.7) ----------
let doDia = null;
function caido(m) { const dia = diaReal(); if (!doDia || J.devDesmaiado || doDia.m !== m || doDia.dia !== dia) doDia = { m, dia, d: J.devDesmaiado ? J.devDesmaiado(m) : desmaiadoDoDia(m, dia) }; const d = doDia.d; return d && !socorrido(jog(), d, dia) ? d : null; }
// deitado de lado no chão, com um anel de luz que pulsa e as estrelinhas rodando na cabeça: de longe já se vê que alguém precisa de ajuda
function desenhaCaido(c, d, X, Y, tempo) {
  const s = spriteCriatura(d.sp, 0, false, 0, null, 'L'), b = medidaDaVista(d.sp, 0, 'L'), k = 0.5 + 0.5 * Math.sin(tempo * 2.2), mexe = Math.sin(tempo * 1.5) > 0.9 ? 1 : 0;
  c.strokeStyle = `rgba(255,232,150,${(0.35 + k * 0.4).toFixed(2)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(X, Y - 3, 17 + k * 3, 8 + k * 1.5, 0, 0, 7); c.stroke();
  c.fillStyle = 'rgba(24,14,48,.28)'; c.beginPath(); c.ellipse(X, Y - 1, b.A / 4 + 3, 3.5, 0, 0, 7); c.fill();
  c.save(); c.translate(X + b.A / 4, Y - b.L / 4 - mexe); c.rotate(-Math.PI / 2); c.drawImage(s, -s.width / 4, -(s.height - PES) / 2, s.width / 2, s.height / 2); c.restore();
  const by = Math.round(Y - b.L / 2 - 24 - k * 2), px = (cor, ...L) => { c.fillStyle = cor; for (const q of L) c.fillRect(X + q[0], by + q[1], q[2], q[3]); };   // o balão com o coração: alguém pede ajuda
  px('#1a1024', [-7, 0, 14, 12], [-8, 1, 16, 10], [-2, 12, 4, 2], [-1, 14, 2, 1]); px('#fff', [-7, 1, 14, 10], [-1, 11, 2, 2]); px('#e2445c', [-4, 3, 3, 1], [1, 3, 3, 1], [-5, 4, 10, 2], [-4, 6, 8, 1], [-3, 7, 6, 1], [-2, 8, 4, 1], [-1, 9, 2, 1]); px('#ff9aa8', [-4, 4, 1, 1]);
  for (let i = 0; i < 3; i++) { const a = tempo * 2.4 + i * 2.1, x = Math.round(X - b.A / 4 + Math.cos(a) * 7), y = Math.round(Y - b.L / 2 - 6 + Math.sin(a) * 2.5); c.fillStyle = '#fff3b0'; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); }
}
// ---------- o que está ao alcance ----------
const perto = (p, eu, r) => Math.hypot(p.x * T - eu.x, p.y * T - 4 - eu.y) < r;
export function lugarPerto(m, eu) {
  if (m.sala) return null;
  for (const t of m.tuneis) for (const [x, y] of t.pontas) if (perto({ x, y }, eu, 22)) return t.ref ||= { tipo: t.tipo, lugar: 'passagem', t };
  const q = m.porteiras.find(q => !aberta(q) && q.tiles.some(([x, y]) => Math.hypot(x * T + 8 - eu.x, y * T + 8 - eu.y) < 24)); if (q) return q.ref ||= { tipo: 'porteira', lugar: 'porteira', q };
  const s = m.sinos.find(s => perto(s, eu, 24)); if (s) return s.ref ||= { tipo: 'sino', lugar: 'sino', s };
  const dm = caido(m); if (dm && perto(dm, eu, 28)) return dm.ref ||= { tipo: 'desmaiado', lugar: 'desmaiado', d: dm };
  const a = m.achados.find(p => !pego(p.id) && perto(p, eu, 20)); if (a) return a.ref ||= { tipo: a.tipo, lugar: 'achado', a };
  if (J.sentado || J.monta) return null; const b = bancosDe(m).find(q => Math.hypot(q.x - eu.x, q.y - eu.y) < 18 && !ocupado(q)); return b || null;
}
// ---------- sentar nos bancos (0.16.0) ----------
// Cada banco tem dois lugares. Quem senta continua, para o jogo, em pé na frente do banco: só o desenho muda. Andar levanta.
const ASSENTOS = new WeakMap(), ehBanco = e => e.tipo === 'banco' || e.tipo === 'banquinho';
export function bancosDe(m) { let L = ASSENTOS.get(m); if (!L) ASSENTOS.set(m, L = (m.estruturas || []).filter(ehBanco).flatMap(e => (e.w > 1 ? [0.5, 1.5] : [0.5]).map(k => ({ tipo: 'banco', lugar: 'banco', x: (e.x + k) * T, y: (e.y + e.h) * T + 7, pe: (e.y + e.h) * T })))); return L; }
export const assentoDe = (m, p) => bancosDe(m).find(q => Math.abs(q.x - p.x) < 6 && Math.abs(q.y - p.y) < 8) || null;
const ocupado = q => [...O.outros.values()].some(o => o.sen && Math.abs(o.x - q.x) < 6 && Math.abs(o.y - q.y) < 8);
export const rotuloDoLugar = p => !p.lugar ? null : p.lugar === 'passagem' ? `${p.t.verbo}: ${destino(p.t)}` : { porteira: 'Abrir', sino: 'Tocar', achado: 'Abrir', banco: 'Sentar', desmaiado: 'Socorrer' }[p.lugar];
const destino = t => { const m = J.ilha, d = ([x, y]) => Math.hypot(x * T - J.eu.x, y * T - J.eu.y), q = d(t.pontas[0]) < d(t.pontas[1]) ? t.pontas[1] : t.pontas[0]; return regiaoEm(m, Math.floor(q[0]), Math.floor(q[1])).nome; };
// a saída de um túnel ou de uma jangada: o ponto livre mais perto da ponta (de preferência na frente dela)
export function saida(x, y) { for (let r = 0; r <= 56; r += 4) for (let k = 0; k < 16; k++) { const a = Math.PI / 2 + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * Math.PI / 8, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (livreAPe(X, Y, true)) return [X, Y]; } return [x, y]; }
let toques = [];
export async function usarLugar(p) {
  if (p.lugar === 'passagem') {
    const r = await J.pedir('atravessar', [p.t.id]); if (!r.ok) return painel(p.t.nome, [r.motivo]); tocar(p.tipo === 'jangada' ? 'golpe_agua' : 'porta', { vol: 0.6 }); J.modo = 'troca'; J.eu.andando = false;
    J.troca = { t: 0, porta: null, ok: true, feita: false, aplicar: () => { J.chegar(...saida(r.x * T, r.y * T + 12)); J.carencia = 1.5; mudou(); } }; return;
  }
  if (p.lugar === 'porteira') { const r = await J.pedir('abrirAtalho', [p.q.id]); if (!r.ok) return painel(p.q.nome, [r.motivo]); tocar('porta'); abrirPorteiras(J.ilha); faixa('Atalho aberto', r.nome); J.perto = undefined; return mudou(); }
  if (p.lugar === 'banco') { if (!livreAPe(p.x, p.y, true)) return; Object.assign(J.eu, { x: p.x, y: p.y, dir: 0, vira: 0, andando: false }); J.sentado = p; J.perto = undefined; return; }
  if (p.lugar === 'sino') {
    const k = SINOS.sinos.findIndex(s => s.id === p.s.id); p.s.bate = J.tempo; tocar('aviso', { tom: [1.5, 1, 1.25][k], vol: 0.8 }); soltar('ar', p.s.x * T, p.s.y * T - 14, 6); toques = [...toques, p.s.id].slice(-3); if (toques.length < 3) return;
    const r = await J.pedir('tocarSinos', [toques]); if (!r.ok) return faixa('Sinos', r.motivo); if (!r.certo) return; toques = []; tocar('conquista'); mudou(); return r.linhas.length ? painel('Os três sinos cantam juntos', r.linhas) : faixa('Os três sinos cantam juntos');
  }
  if (p.lugar === 'desmaiado') {
    const nome = ESPECIES[p.d.sp].formas[0].nome, r = await J.pedir('socorrer', []); if (!r.ok) return painel(nome, [r.motivo]); tocar('cura'); grito(p.d.sp, 0, { vol: 0.4 }); soltar('ar', p.d.x * T, p.d.y * T - 6, 18); J.perto = undefined; mudou(); return painel(`Você socorreu ${nome}`, r.linhas);
  }
  const r = await J.pedir('pegarAchado', [p.a.id]); if (!r.ok) return painel('Achado', [r.motivo]); tocar('bau'); aberto = { x: p.a.x * T, y: p.a.y * T, t: J.tempo }; soltar('ar', p.a.x * T, p.a.y * T - 12, 12); J.perto = undefined; mudou(); return faixa('Presente', r.linhas.join(' '));
}
// ---------- desenho ----------
const espalha = (s, k, x, y, c, ox, oy, sobe = 0) => pinta(c, s, Math.round(x + ox - larg(s) / 2), Math.round(y + oy - alto(s) - sobe));
// 0.16.0: os presentes do mapa: cinco embrulhos, um pulinho de vez em quando e um brilho. Aberto, a tampa salta e a luz sai
const CORES_DO_PRESENTE = ['presente_vermelho', 'presente_azul', 'presente_roxo', 'presente_verde', 'presente_saco']; let aberto = null;
const corDoPresente = p => CORES_DO_PRESENTE[[...String(p.id)].reduce((a, q) => a * 31 + q.charCodeAt(0) >>> 0, 7) % CORES_DO_PRESENTE.length];
export function entidadesDosLugares(m, tempo) {
  if (m.sala) return []; const out = [], cx = J.cam.x, cy = J.cam.y, vis = (x, y) => x > cx - 80 && x < cx + J.vw + 80 && y > cy - 60 && y < cy + J.vh + 90;
  for (const q of m.porteiras) { const x = q.x * T, y = q.y * T; if (!vis(x, y)) continue; const s = arte(q.cristal || 'porteira')[0], cerca = q.cristal ? s : arte('cerca')[0];
    if (q.emPe) { if (!aberta(q)) for (let k = 0; k < 3; k++) { const Y = y + (k - 1) * 13; out.push({ y: Y, desenha: (c, ox, oy) => espalha(s, 0, x, Y, c, ox, oy) }); } continue; }
    if (!q.cristal) { if (!aberta(q)) { const im = q.im ||= porteiraInteira(q.larg * 32, q.sobe || 0); out.push({ y, desenha: (c, ox, oy) => c.drawImage(im, Math.round(x + ox - q.larg * 8), Math.round(y + oy - im.height / 2), im.width / 2, im.height / 2) }); } continue; }
    if (!aberta(q)) for (let k = 0; k * 2 < q.larg; k++) { const X = (q.x - q.larg / 2 + 1 + k * 2) * T, meio = Math.abs(X - x) < T; out.push({ y: y + (meio ? 0 : -1), desenha: (c, ox, oy) => espalha(meio ? s : cerca, 0, X, y, c, ox, oy) }); } }
  for (const t of m.tuneis) for (const [a, b] of t.pontas) { const x = a * T, y = b * T; if (!vis(x, y)) continue; const s = arte(t.tipo === 'tunel' ? 'boca_tunel' : 'jangada')[0]; out.push({ y: y - 9, desenha: (c, ox, oy) => espalha(s, 0, x, y - 4, c, ox, oy, t.tipo === 'tunel' ? 0 : Math.round(Math.sin(tempo * 1.6) * 2) / 2) }); }
  { const d = caido(m); if (d && vis(d.x * T, d.y * T)) out.push({ y: d.y * T, desenha: (c, ox, oy) => desenhaCaido(c, d, Math.round(d.x * T + ox), Math.round(d.y * T + oy), tempo) }); }
  for (const p of m.achados) { const x = p.x * T, y = p.y * T; if (pego(p.id) || !vis(x, y)) continue; out.push({ y, desenha: (c, ox, oy) => umPresente(c, corDoPresente(p), Math.round(x + ox), Math.round(y + oy), tempo + p.x) }); }
  if (aberto) { const f = tempo - aberto.t; if (f > 1.1 || f < 0) aberto = null; else { const { x, y } = aberto; out.push({ y: y + 0.1, desenha: (c, ox, oy) => { c.globalAlpha = Math.min(1, (1.1 - f) * 3); espalha(arte('presente_aberto')[0], 0, x, y, c, ox, oy, Math.round(Math.sin(Math.min(1, f * 4) * Math.PI) * 4)); c.globalAlpha = 1; } }); } }
  for (const s of m.sinos) if (s.bate != null && tempo - s.bate < 1) { const f = tempo - s.bate; out.push({ y: 1e8, desenha: (c, ox, oy) => { c.strokeStyle = `rgba(255,236,160,${(0.8 * (1 - f)).toFixed(2)})`; c.lineWidth = 1; c.beginPath(); c.arc(s.x * T + ox, s.y * T + oy - 16, 6 + f * 16, 0, 7); c.stroke(); } }); }
  // esteiras: setas que correm no sentido do empurrão
  for (const [X, Y, a, b, d] of m.esteiras) if (vis(X * T + a * 8, Y * T)) out.push({ y: -1e8, desenha: (c, ox, oy) => { c.fillStyle = '#30353e'; c.fillRect(X * T + ox, Y * T + oy, a * T, 2); c.fillRect(X * T + ox, (Y + b) * T + oy - 3, a * T, 3); for (let k = 0; k < a; k++) { const u = (((k + (tempo * 2.9 * d) % 1) % a) + a) % a, x = Math.round(X * T + u * T + ox), y = Y * T + oy + b * 8; c.fillStyle = '#d8b23c'; for (let n = 0; n < 5; n++) { c.fillRect(x + (d > 0 ? n : -n) + 4, y - 5 + n, 2, 1); c.fillRect(x + (d > 0 ? n : -n) + 4, y + 4 - n, 2, 1); } } } });
  return out;
}
