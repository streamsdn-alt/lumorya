// Pontos de interesse do mapa: baús e prismas de energia. Desenho e conversa.
// Os bosses, os baús do dia e o mercador mudam de lugar: ficam em vivo.js.
import { tocar } from '../audio.js';
import { J, faixa } from '../jogo.js';
import { painel } from '../batalha/fluxo.js';
import { arte, larg, alto, pinta } from './arte.js';
import { viuLugar, vistaDe } from '../../engine/neblina.js';
import { PRISMA_ENERGIA } from '../../content/regras.js';
import { soltar } from './exploracao.js';
import { entidadesDoVivo, pontoVivoPerto, rotuloVivo, usarPontoVivo } from './vivo.js';
import { entidadesDosCaminhos, caminhoPerto, rotuloDoCaminho, usarCaminho } from './caminhos.js';
import { abrirLoja } from '../comercio.js';
import { abrirOficina } from '../oficina.js';
import { debaixoDagua, entidadesDosLugares, lugarPerto, rotuloDoLugar, usarLugar } from './lugares.js';
import { entidadesDasVoltas, voltaPerto, usarVolta } from './voltas.js';
import { entidadesDasLembrancas, lembrancaPerto, rotuloDaLembranca, usarLembranca } from './lembrancas.js';
import { entidadesDaExploracao, exploracaoPerto, rotuloDaExploracao, usarExploracao } from './exploracao.js';

const T = 16;
let S = null;
function sprites() {
  if (S) return S;
  return S = { bau: [arte('bau_fechado')[0], arte('bau_aberto')[0]] };
}
// ---------- prismas de energia (0.10.0) ----------
// O cristal flutua em cima da base. Usado, ele apaga e vai enchendo de baixo para cima até a hora de valer de novo.
export const cargaDoPrisma = p => { const em = (J.jogador.prismas || {})[p.id]; if (!em) return 1; const agora = J.vivo ? J.vivo.agora + (J.tempo - J.vivo.em) * 1000 : Date.now(); return Math.max(0, Math.min(1, (agora - em) / (PRISMA_ENERGIA.espera * 60000))); };
function entidadesDoPrisma(p, x, y, tempo) {
  const base = arte('prisma_base')[0], cheio = arte('prisma_energia')[0], vazio = arte('prisma_apagado')[0], k = cargaDoPrisma(p), on = k >= 1, sobe = on ? Math.sin(tempo * 1.7 + x) * 2 : 0;
  return [{ y: y - 1, desenha: (c, ox, oy) => {
    const X = Math.round(x + ox), Y = Math.round(y + oy), W = larg(cheio), H = alto(cheio), topo = Math.round((Y - alto(base) * 0.55 - H - sobe) * 2) / 2; c.fillStyle = 'rgba(20,12,44,.22)'; c.beginPath(); c.ellipse(X, Y - 3, larg(base) / 2 + 1, 6, 0, 0, 7); c.fill();
    pinta(c, base, X - larg(base) / 2, Y - alto(base) + 3); pinta(c, vazio, X - larg(vazio) / 2, topo);
    if (k > 0) { c.save(); c.beginPath(); c.rect(X - W, topo + H * (1 - k), W * 2, H * k + 1); c.clip(); pinta(c, cheio, X - W / 2, topo); c.restore(); }
    if (on) for (let i = 0; i < 6; i++) { const f = (tempo * 0.35 + i / 6) % 1, a = i * 2.4 + tempo * 0.6; c.fillStyle = `rgba(190,246,255,${(0.95 * Math.sin(f * Math.PI)).toFixed(2)})`; c.fillRect(Math.round(X + Math.cos(a) * 15), Math.round(Y - 6 - f * 40), 1 + (i % 2), 1 + (i % 2)); }
  } }];
}
export const prismasNoMapa = m => m.pontos.filter(p => p.tipo === 'prisma' && viuLugar(m, vistaDe(J.jogador, m), p.x, p.y)).map(p => ({ ...p, aceso: cargaDoPrisma(p) >= 1 }));
export const luzesDosPrismas = m => m.sala ? [] : m.pontos.filter(p => p.tipo === 'prisma' && cargaDoPrisma(p) >= 1).map(p => [p.x * T, p.y * T - 22, 46, '140,232,255']);
export function entidadesDosPontos(m, tempo) {
  const s = sprites(), jog = J.jogador , out = [];
  for (const p of m.pontos) {
    const x = p.x * T, y = p.y * T;
    if (p.tipo === 'bau') { if (debaixoDagua(m, p)) continue; const im = s.bau[jog.baus[p.id] ? 1 : 0]; out.push({ y, desenha: (c, ox, oy) => pinta(c, im, Math.round(x + ox - larg(im) / 2), Math.round(y + oy - alto(im) + 2)) }); }
    else if (p.tipo === 'prisma') out.push(...entidadesDoPrisma(p, x, y, tempo));
  }
  return out.concat(entidadesDoVivo(tempo), entidadesDosCaminhos(m, tempo), entidadesDaExploracao(m, tempo), entidadesDosLugares(m, tempo), entidadesDasLembrancas(m, tempo), entidadesDasVoltas(m, tempo));   // bosses, baús do dia e mercador: vêm da Sessao, não do mapa. Pontos de exploração (1.13): saem do mapa, sem mexer nele
}
export const pontoPerto = (m, eu) => m.pontos.find(p => Math.hypot(p.x * T - eu.x, p.y * T - 6 - eu.y) < 26 && !(p.tipo === 'bau' && (J.jogador.baus[p.id] || debaixoDagua(m, p)))) || (m.servicos || []).find(p => Math.abs(p.x * T - eu.x) < 24 && eu.y > p.y * T - 16 && eu.y < p.y * T + 26) || pontoVivoPerto(eu) || exploracaoPerto(m, eu) || lugarPerto(m, eu) || caminhoPerto(m, eu) || lembrancaPerto(m, eu) || voltaPerto(m, eu);
const DO_SERVICO = { loja: 'Comprar', oficina: 'Melhorar' };
export const rotuloDoPonto = p => (p.tipo === 'servico' && DO_SERVICO[p.servico]) || rotuloDoLugar(p) || rotuloDaLembranca(p) || rotuloDoCaminho(p) || rotuloVivo(p) || rotuloDaExploracao(p) || ({ bau: 'Abrir', prisma: 'Energia', volta: 'Olhar' })[p.tipo];

export async function usarPonto(p) {
  if (p.tipo === 'servico') { if (p.servico === 'loja') return abrirLoja(p.nome); return abrirOficina('Forja'); }
  if (rotuloDoLugar(p)) return usarLugar(p);
  if (rotuloDaLembranca(p)) return usarLembranca(p);
  if (p.tipo === 'volta') return usarVolta(p);
  if (rotuloDoCaminho(p)) return usarCaminho(p);
  if (rotuloVivo(p)) return usarPontoVivo(p);
  if (rotuloDaExploracao(p)) return usarExploracao(p);
  if (p.tipo === 'bau') { const r = await J.pedir('abrirBau', [p.id]); if (J.aoMudar) J.aoMudar(); return painel('Baú', r.ok ? r.linhas : [r.motivo]); }
  if (p.tipo === 'prisma') {
    const r = await J.pedir('curar', []); if (J.aoMudar) J.aoMudar(); if (!r.ok) return faixa('Prisma de energia', r.motivo);
    J.jogador.prismas ||= {}; for (let k = 0; k < 3; k++) setTimeout(() => soltar('ar', p.x * T, p.y * T - 14, 14), k * 160); for (const q of [J.eu, J.seg]) if (q) soltar('ar', q.x, q.y, 12); J.afago = { t: J.tempo };
    return faixa('Energia recuperada', r.voltou ? `${r.voltou === 1 ? 'Um companheiro acordou' : r.voltou + ' companheiros acordaram'}` : `+${Math.round(PRISMA_ENERGIA.vida * 100)}% da vida do time`);
  }
}
