// Portais, montaria e obstáculos na tela (1.20). Onde ficam e quem pode vem de engine/caminhos.js; quem decide é a Sessao.
import { MANTOS } from '../../content/vitrine.js';
import { spriteDe, vestirManto, vistaDaDirecao, espelhaVista, medidaDaVista, TAM, PES } from '../sprites/criaturas.js';
import { efeitoVivo } from '../sprites/efeitos-vivos.js';
import { J, faixa, livreAPe } from '../jogo.js';
import { tocar, grito } from '../audio.js';
import { portaisDe, obstaculosDe, quemLeva, leva } from '../../engine/caminhos.js';
import { sabeExplorar } from '../../engine/exploracao.js';
import { CHAO, regiaoEm } from '../../engine/mundo.js';
import { diaReal } from '../../engine/jogador.js';
import { viuLugar, vistaDe } from '../../engine/neblina.js';
import { regiaoAberta } from '../../content/desafios.js';
import { REGIAO } from '../../content/regioes.js';
import { PORTAL, MONTARIA, OBSTACULO } from '../../content/caminhos.js';
import { HAB_EXPLORACAO, TIPOS_DE_PONTO } from '../../content/exploracao.js';
import { MOEDA } from '../../content/regras.js';
import { PW, PH, Q } from '../sprites/pessoas.js';
import { nomeProprio } from '../../engine/vinculo.js';
import { escolher, painel } from '../batalha/fluxo.js';
import { avisar } from '../hud.js';
import { el, elIcone } from '../ui.js';
import { sprite, soltar } from './exploracao.js';
import { arte, larg, alto, pinta } from './arte.js';
import { abrirPorteiras } from './lugares.js';

const T = 16, $ = s => document.querySelector(s), aberto = o => (J.jogador.quebrados || {})[o.id] === diaReal();
const aceso = p => !!(J.jogador.portais || {})[p.id];
// ---------- obstáculos ----------
// No mapa do navegador a árvore dá lugar ao obstáculo; tirado hoje, o tile fica livre. O mapa do servidor não muda.
export function aplicarObstaculos(m) { if (!m || m.sala) return; portaisDe(m); for (const o of obstaculosDe(m)) for (const [x, y] of o.tiles) { const i = y * m.w + x; m.obj[i] = 0; m.solido[i] = aberto(o) ? 0 : 1; } abrirPorteiras(m); }
async function usarObstaculo(o) {
  const Tp = TIPOS_DE_PONTO[o.tipo], r = await J.pedir('quebrar', [o.id]); if (!r.ok) return painel(Tp.nome, [r.motivo]);
  tocar(o.hab === 'fogo' ? 'golpe_fogo' : 'golpe_terra'); grito(r.quem.sp, r.quem.est, { vol: 0.7 }); soltar(o.hab, o.x * T, o.y * T, 18); J.tremor = Math.max(J.tremor || 0, 0.25);
  faixa(`${r.quem.nome} abriu o caminho!`, '+' + MOEDA.curto(r.moedas)); aplicarObstaculos(J.ilha); if (J.aoMudar) J.aoMudar();
}
// ---------- portais ----------
let pedindo = null;
function acender(p) {   // chegou perto: acende sozinho
  if (pedindo) return; pedindo = p.id;
  J.pedir('acenderPortal', [p.id]).then(r => { setTimeout(() => { pedindo = null; }, r.ok ? 0 : 1500); if (!r.ok) return; tocar('cura'); soltar('ar', p.x * T, p.y * T, 18); if (r.nova) faixa('Portal aceso', 'Volte para cá de qualquer outro portal'); if (J.aoMudar) J.aoMudar(); });
}
async function usarPortal(p) {
  const L = portaisDe(J.ilha), vai = L.filter(q => q !== p && aceso(q) && regiaoAberta(J.jogador, q.regiao)), apagados = L.length - 1 - vai.length;
  if (!vai.length) return painel('Portal', ['Ande pela ilha: cada portal que você encontrar acende e vira um destino.']);
  const i = await escolher('Para onde?', vai.map(q => { const r = REGIAO[q.regiao], no = el('span', 'lc'), t = el('span', 't'); t.append(el('b', '', r.nome), el('i', 'd', r.niveis ? `Níveis ${r.niveis[0]} a ${r.niveis[1]}` : 'Cidade')); no.append(elIcone('portal', '#7fe3ff'), t); return { no }; }).concat(apagados ? [{ txt: apagados === 1 ? '1 portal ainda apagado' : `${apagados} portais ainda apagados`, off: true }] : []));
  if (i == null || !vai[i]) return; const r = await J.pedir('viajar', [vai[i].id]); if (!r.ok) return painel('Portal', [r.motivo]);
  tocar('evolucao', { vol: 0.35, tom: 1.6 }); soltar('ar', J.eu.x, J.eu.y, 20); J.modo = 'troca'; J.eu.andando = false;
  J.troca = { t: 0, porta: null, ok: true, feita: false, aplicar: () => { J.chegar(r.x * T, r.y * T + 10); J.carencia = 2; faixa(REGIAO[vai[i].regiao].nome, 'Você atravessou o portal'); if (J.aoMudar) J.aoMudar(); } };
}
export const caminhoPerto = (m, eu) => { if (m.sala) return null; const p = portaisDe(m).find(q => aceso(q) && Math.hypot(q.x * T - eu.x, q.y * T - eu.y) < 22); return p ? { ...p, tipo: 'portal', portal: p } : obstaculosDe(m).find(o => !aberto(o) && (o.toca ? o.tiles.some(([x, y]) => Math.hypot(x * T + 8 - eu.x, y * T + 8 - eu.y) < 24) : Math.hypot(o.x * T - eu.x, o.y * T - 4 - eu.y) < 22)) || null; };
export const rotuloDoCaminho = p => p.tipo === 'portal' ? 'Viajar' : p.obstaculo ? OBSTACULO.verbo[p.tipo] : null;
export const usarCaminho = p => p.tipo === 'portal' ? usarPortal(p.portal) : usarObstaculo(p);
const rodas = () => [arte('disco')[0], arte('disco_aceso')[0]];   // o disco de viagem, apagado e aceso
export function entidadesDosCaminhos(m, tempo) {
  if (m.sala) return []; const out = [], cx = J.cam.x, cy = J.cam.y, vis = (x, y) => x > cx - 60 && x < cx + J.vw + 60 && y > cy - 60 && y < cy + J.vh + 80;
  for (const p of portaisDe(m)) {
    const x = Math.round(p.x * T), y = Math.round(p.y * T); if (!vis(x, y)) continue; const on = aceso(p), im = rodas()[on ? 1 : 0];
    out.push({ y: -1e8 + y, desenha: (c, ox, oy) => { pinta(c, im, x + ox - larg(im) / 2, y + oy - 14); if (on) { const k = 0.5 + 0.5 * Math.sin(tempo * 2); c.fillStyle = `rgba(234,252,255,${(0.12 + k * 0.2).toFixed(2)})`; c.beginPath(); c.ellipse(x + ox, y + oy, 9 + k * 4, 4.5 + k * 2, 0, 0, 7); c.fill(); } } });
    if (on) out.push({ y: y + 10, desenha: (c, ox, oy) => { for (let i = 0; i < 7; i++) { const f = (tempo * 0.45 + i / 7) % 1, a = i * 2.4 + tempo * 0.5; c.fillStyle = `rgba(160,236,255,${(0.9 * (1 - f)).toFixed(2)})`; c.fillRect(Math.round(x + ox + Math.cos(a) * 12), Math.round(y + oy + Math.sin(a) * 5 - f * 24), 1, 2 + (i % 2)); } } });
  }
  for (const o of obstaculosDe(m)) if (o.toca && !aberto(o)) for (const [tx, ty] of o.tiles) { const x = tx * T + 8, y = (ty + 1) * T; if (!vis(x, y)) continue; const im = sprite(o.tipo, false, 0); out.push({ y: y - 2, desenha: (c, ox, oy) => pinta(c, im, Math.round(x + ox - larg(im) / 2), Math.round(y + oy - alto(im))) }); }
  for (const o of obstaculosDe(m)) { if (o.toca) continue; const x = o.x * T, y = (o.ty + 1) * T; if (aberto(o) || !vis(x, y)) continue; const im = sprite(o.tipo, false, 0); out.push({ y: y - 2, desenha: (c, ox, oy) => { c.fillStyle = 'rgba(24,14,48,.2)'; c.fillRect(Math.round(x + ox) - 9, y + oy - 3, 20, 4); pinta(c, im, Math.round(x + ox - larg(im) / 2), Math.round(y + oy - alto(im))); } }); }
  return out;
}
export const portaisNoMapa = m => portaisDe(m).filter(p => viuLugar(m, vistaDe(J.jogador, m), p.x, p.y)).map(p => ({ ...p, aceso: aceso(p) }));
export const luzesDosPortais = m => m.sala ? [] : portaisDe(m).filter(aceso).map(p => [p.x * T, p.y * T - 2, 34, '127,227,255']);

// ---------- montaria ----------
const agua = (m, x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); if (tx < 1 || ty < 1 || tx >= m.w - 1 || ty >= m.h - 1) return false; const n = CHAO[m.chao[ty * m.w + tx]]; return (n === 'agua' || n === 'mar') && !m.obj[ty * m.w + tx] && !m.estruturas.some(e => tx >= e.x && tx < e.x + e.w && ty >= e.y && ty < e.y + e.h); };
const abertaEm = (m, x, y) => { const r = regiaoEm(m, Math.floor(x / T), Math.floor(y / T)); return !r || regiaoAberta(J.jogador, r.id); };
let avisouEm = -9;
export function livreMontado(x, y, quieto) {
  const m = J.mundo, nada = J.monta.modo === 'nadar';
  for (const [dx, dy] of [[-4, -4], [3, -4], [-4, 0], [3, 0]]) {
    const px = x + dx, py = y + dy; if (px < T || py < T * 2 || px >= (m.w - 1) * T || py >= (m.h - 1) * T) return false;
    if (!abertaEm(m, px, py)) { if (!quieto && J.tempo - avisouEm > 3) { avisouEm = J.tempo; faixa('Caminho fechado', 'O vento forte empurra você de volta'); tocar('nao'); } return false; }
    if (nada && !agua(m, px, py) && m.solido[Math.floor(py / T) * m.w + Math.floor(px / T)]) return false;
  }
  return true;
}
export const noChaoPerto = (x, y, ate = 3) => { for (let r = 0; r <= ate * T; r += 4) for (let k = 0; k < (r ? 16 : 1); k++) { const a = k * Math.PI / 8, nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r; if (livreAPe(nx, ny, true)) return [nx, ny]; } return null; };
export function soltarMonta(avisa = true) { if (!J.monta) return; J.monta = null; if (avisa && J.ses) J.ses.chamar('desmontar', []); }
function descer(ate = 3) {
  const p = noChaoPerto(J.eu.x, J.eu.y, ate); if (!p) return false; const ar = J.monta.modo === 'voar';
  [J.eu.x, J.eu.y] = p; soltar(ar ? 'ar' : 'agua', p[0], p[1] + 6, 12); soltarMonta(); J.carencia = Math.max(J.carencia || 0, 1.2); J.perto = undefined; tocar(ar ? 'golpe_ar' : 'golpe_agua', { vol: 0.4 }); return true;
}
let subindo = false;
export async function montar(modo) {
  if (J.modo !== 'mundo' || J.mundo.sala || subindo || !(J.jogador.conquistas || {})[modo]) return; const M = MONTARIA[modo];
  if (J.monta && J.monta.modo === modo) { if (!descer()) { avisar(modo === 'voar' ? 'Voe até um lugar livre para pousar' : 'Nade até a margem para sair', M.icone, M.cor); tocar('nao'); } return; }
  if (J.monta) { if (modo === 'nadar' && !agua(J.mundo, J.eu.x, J.eu.y)) return avisar('Chegue até a água para nadar', M.icone, M.cor); }
  if (!quemLeva(J.jogador.time, modo)) { tocar('nao'); return avisar(M.falta, M.icone, M.cor); }
  let destino = null;
  if (modo === 'nadar' && !J.monta) {   // entra na água mais próxima, de preferência a que está na frente
    const eu = J.eu, f = [[0, 1], [-1, 0], [1, 0], [0, -1]][eu.dir]; let n = 1e9;
    for (let r = 6; r <= 34; r += 4) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, x = eu.x + Math.cos(a) * r, y = eu.y + Math.sin(a) * r; if (![[-4, -4], [3, -4], [-4, 0], [3, 0]].every(([p, q]) => agua(J.mundo, x + p, y + q)) || !abertaEm(J.mundo, x, y)) continue; const v = r - (Math.cos(a) * f[0] + Math.sin(a) * f[1]) * 10; if (v < n) { n = v; destino = [x, y]; } }
    if (!destino) { tocar('nao'); return avisar('Chegue perto da água para nadar', M.icone, M.cor); }
  }
  subindo = true; let r; try { r = await J.pedir('montar', [modo]); } finally { subindo = false; } if (!r.ok) return avisar(r.motivo, M.icone, M.cor);
  const m = J.jogador.time.find(c => c.id === r.id); if (!m || J.modo !== 'mundo') return; J.rota = null; J.monta = { modo, id: m.id, m, t: J.tempo, face: 1 };
  if (destino) [J.eu.x, J.eu.y] = destino; J.perto = null; $('#acao').hidden = true; grito(m.sp, m.est, { vol: 0.6 }); tocar(modo === 'voar' ? 'golpe_ar' : 'golpe_agua', { vol: 0.5 }); soltar(modo === 'voar' ? 'ar' : 'agua', J.eu.x, J.eu.y + 6, 14);
  avisar(`${nomeProprio(m)} leva você`, M.icone, M.cor);
}
// a cada quadro no mapa: o portal que acende, a margem que chegou, a criatura que não pode mais levar
export function passoCaminhos() {
  const m = J.mundo, eu = J.eu; if (m.sala) return soltarMonta();
  const p = portaisDe(m).find(q => !aceso(q) && J.regiao && q.regiao === J.regiao.id && Math.hypot(q.x * T - eu.x, q.y * T - eu.y) < PORTAL.acende * T); if (p && J.jogador.time.length) acender(p);
  const M = J.monta; if (!M) return; J.carencia = Math.max(J.carencia || 0, 0.4);
  const vivo = J.jogador.time.find(c => c.id === M.id); if (!vivo || !leva(vivo, M.modo)) { if (!descer(60)) J.chegar(); return; } M.m = vivo;
  if (M.modo === 'nadar' && J.tempo - M.t > 0.3 && !agua(m, eu.x, eu.y) && livreAPe(eu.x, eu.y, true)) descer(0);
}
// o lumeiro montado: no ar, a sombra fica no chão e a criatura bate asas; na água, só a parte de cima aparece, com ondinhas em volta
// por vista: quanto quem monta anda para o lado (olhando para a esquerda), quanto afunda nas costas e se vai atrás da criatura
const SELA = { F: [0, 0.14, true], D: [2, 0.1, true], L: [2, 0.16, false], E: [0, 0.3, false], C: [0, 0.3, false], alto: [5, 0.2, false] };   // alto: em diagonal, quem é comprido esconderia quem monta
export function desenharMontado(c, folha, x, y, dir, M, tempo, manto = null) {
  const bicho = M.m || M, ar = M.modo === 'voar', k = M.t == null ? 1 : Math.min(1, (tempo - M.t) / 0.35), alt = ar ? Math.round(18 * k * (2 - k) + Math.sin(tempo * 3.2) * 1.6) : Math.round(Math.sin(tempo * 2.4) * 1) - 5;
  const X = Math.round(x), Y = Math.round(y), v = vistaDaDirecao(dir), V = { v, ...medidaDaVista(bicho.sp, bicho.est, v) }, e = 0.72, s = espelhaVista(dir) ? -1 : 1, liso = spriteDe(bicho, Math.floor(tempo * (ar ? 8 : 6)) & 7, null, v, ar ? 'flutua' : 'desliza'), cv = MANTOS[manto] ? vestirManto(liso, manto) : liso, n = TAM * e;   // 1.24: bate asas e ondula de verdade
  if (ar) { c.fillStyle = 'rgba(20,10,40,.24)'; c.beginPath(); c.ellipse(X, Y, 12 - k * 2, 4.5 - k, 0, 0, 7); c.fill(); }
  // 1.23.3: a criatura vira junto com quem monta. De frente (e na diagonal de frente) ele vai na frente, com o rosto à mostra; de lado e de costas quem monta vai por cima.
  const base = Y - alt + 3, costas = base - (V.A - V.topo) * e;
  const alto = (V.A - V.topo) * e, [dx, afunda, atras] = V.v === 'D' && alto > 34 ? SELA.alto : SELA[V.v], LP = PW / 2, HP = PH / 2, passageiro = () => c.drawImage(folha, dir * PW, 0, PW, PH, X + dx * s - LP / 2, Math.round(Math.max(base - (atras ? 46 : 34), costas + V.A * e * afunda)) - 25, LP, HP);
  c.save(); if (!ar) { c.beginPath(); c.rect(X - 40, Y - 90, 80, 90); c.clip(); }
  if (atras) passageiro();
  c.save(); c.translate(X, base); c.scale(s, 1); c.drawImage(cv, -n / 2, -n + PES * e, n, n); c.restore();
  if (!atras) passageiro();
  efeitoVivo(c, bicho, X, base, tempo, e, s < 0 ? 1 : -1, V, v);
  c.restore();
  if (!ar) { const w = 15 + Math.floor(tempo * 4) % 3; c.fillStyle = 'rgba(234,246,255,.9)'; c.fillRect(X - w, Y - 1, w * 2, 1); c.fillStyle = 'rgba(234,246,255,.55)'; c.fillRect(X - w + 4, Y + 1, w * 2 - 8, 1); c.fillRect(X - w - 3, Y - 3, 4, 1); c.fillRect(X + w - 1, Y - 3, 4, 1); }
}
// ---------- os dois botões, no canto direito ----------
let chave = '';
export function passoBotoes() {
  const cx = $('#hMonta'), j = J.jogador, fora = !J.mundo || J.mundo.sala || !j.time.length || J.modo === 'editar', tem = ['nadar', 'voar'].filter(q => (j.conquistas || {})[q]), k = fora ? '' : tem.map(q => (quemLeva(j.time, q) ? 1 : 0) + (J.monta && J.monta.modo === q ? 'x' : '') + q).join('|');
  cx.hidden = fora || !tem.length; if (k === chave) return; chave = k; cx.textContent = '';
  if (!fora) for (const q of tem) {   // 0.8.7: cada botão só existe depois da primeira criatura com esse poder
    const M = MONTARIA[q], on = J.monta && J.monta.modo === q, pode = !!quemLeva(j.time, q), b = el('button', (on ? 'on' : '') + (pode ? '' : ' sem')); b.type = 'button'; b.dataset.modo = q; b.title = `${M.nome} (tecla ${q === 'nadar' ? 'N' : 'V'})`; b.setAttribute('aria-disabled', !pode); b.append(elIcone(M.icone, pode ? M.cor : '#a79fb3'), el('span', '', on ? (q === 'voar' ? 'Pousar' : 'Sair') : M.nome)); b.onclick = () => { b.blur(); montar(q); }; cx.append(b); }
}
