// Aparições fixas: que criatura está em que lugar. Uma lista só para todo mundo, guardada por quem manda no jogo (o servidor; ou a Sessao, sozinho).
// Sair, voltar ou reconectar não troca nada. Quem começa a batalha segura a criatura; vencida ou capturada, outra nasce ali depois de um tempo.
import { APARICOES as A, FEROZ } from '../content/regras.js';
// 0.24.0: ataca e não deixa fugir. topo: nível da criatura mais forte da pessoa (time e armazém)
export const ehFeroz = (topo, lv, regiao) => regiao !== 'campo' && topo > 0 && (FEROZ.sempre.includes(regiao) || lv >= topo + FEROZ.folga);
import { ENCONTROS, ESTAGIO_SELVAGEM, JEITO_DE, andaAgora, porRaridade } from '../content/encontros.js';
import { REGIAO } from '../content/regioes.js';
import { lugares, semente } from './vivo.js';
import { sorteiaShiny } from './captura.js';
import { criarRng } from './rng.js';
import { periodoDoJogo } from './jogador.js';
const MIN = 60000, PONTOS = new WeakMap();
// onde ficam: espalhados pela região, com pelo menos seis perto da entrada. O nível cresce com a distância da cidade. Sempre os mesmos para o mesmo mapa.
export function pontosDaRegiao(m, regiao) {
  let o = PONTOS.get(m); if (!o) PONTOS.set(m, o = {}); if (o[regiao]) return o[regiao];
  const rng = criarRng(semente(7, regiao, 301)), [ix, iy] = [m.inicio.x, m.inicio.y], dist = p => Math.hypot(p[0] - ix, p[1] - iy), L = [...(lugares(m)[regiao] || [])].map(p => [rng(), p]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  if (!L.length) return o[regiao] = []; const d0 = L.reduce((a, p) => Math.min(a, dist(p)), 1e9), fora = [];
  const por = (lista, max, folga) => { for (const p of lista) { if (fora.length >= max) return; if (fora.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) >= folga)) fora.push(p); } };
  const G = { ...A, ...(A.porRegiao || {})[regiao] }; por(L.filter(p => dist(p) < d0 + 20), 7, G.distancia); por(L, G.pontos, G.distancia);
  const [a, b] = REGIAO[regiao].niveis, longe = [...fora].sort((p, q) => dist(p) - dist(q));
  return o[regiao] = longe.map((p, k) => ({ n: k, regiao, x: p[0] + 0.5, y: p[1] + 0.9, lv: Math.min(b, a + Math.floor(k / longe.length * (b - a + 1))) }));
}
export class Aparicoes {
  constructor(m, rng, agora) { this.m = m; this.rng = rng; this.agora = agora; this.seq = 0; this.regioes = {}; }
  nascer(P) {
    let x = this.rng(), rar = 'comum'; for (const r in APARICOES_PARTES) if ((x -= APARICOES_PARTES[r]) <= 0) { rar = r; break; }
    return this.bicho(P, rar, sorteiaShiny(this.rng));
  }
  bicho(P, rar, shiny) {
    const t = porRaridade(P.regiao, rar, periodoDoJogo(this.agora())), soma = t.reduce((a, e) => a + e[1], 0); let y = this.rng() * soma, sp = t[0][0]; for (const [s, p] of t) if ((y -= p) <= 0) { sp = s; break; }
    const lv = this.nivel(P, sp);
    return { id: `a${P.n}_${(++this.seq).toString(36)}`, regiao: P.regiao, sp, lv, est: ESTAGIO_SELVAGEM(lv), shiny, jeito: JEITO_DE[sp] || 'normal', x: P.x, y: P.y };
  }
  // 0.16.0: níveis misturados. A maior parte sorteia em toda a faixa da região; o resto cresce com a distância da cidade.
  nivel(P, sp) {
    const { niveis: [a, b], inicial } = REGIAO[P.regiao], M = A.mistura, comeco = inicial && P.lv <= 2, persegue = JEITO_DE[sp] === 'persegue', teto = Math.min(b, comeco ? (persegue ? 2 : P.lv + M.comeco) : persegue ? P.lv + M.perseguidor : b);
    return Math.max(a, Math.min(teto, this.rng() < M.livre ? a + Math.floor(this.rng() * (teto - a + 1)) : P.lv + Math.floor(this.rng() * 3) - 1));
  }
  passo(regiao) {
    if (!ENCONTROS[regiao]) return []; const t = this.agora(), p = periodoDoJogo(t), L = this.regioes[regiao] ||= pontosDaRegiao(this.m, regiao).map(P => ({ P, bicho: null, volta: 0, por: null, ate: 0 }));
    for (const q of L) { if (!q.bicho && q.volta <= t) q.bicho = this.nascer(q.P); if (q.por != null && q.ate <= t) q.por = null;
      // virou o dia ou a noite: quem não é desse período vai dormir e outra da mesma raridade toma o lugar, sem sorteio novo de raridade nem de prismático. Quem está em batalha e os prismáticos ficam.
      if (q.bicho && q.por == null && !q.bicho.shiny && !andaAgora(q.bicho.sp, p)) q.bicho = this.bicho(q.P, raridadeDe(q.bicho.sp), false); } return L;
  }
  lista(regiao, quem) { return this.passo(regiao).filter(q => q.bicho).map(q => ({ ...q.bicho, presa: q.por != null && q.por !== quem })); }
  achar(id) { for (const r in this.regioes) { const q = this.passo(r).find(o => o.bicho && o.bicho.id === id); if (q) return q; } return null; }
  // quem começa a batalha segura; devolve a criatura, ou o motivo
  segurar(id, quem) { const q = this.achar(id); if (!q) return { erro: 'Essa criatura já foi embora.' }; if (q.por != null && q.por !== quem) return { erro: 'Outro lumeiro está batalhando com ela.' }; q.por = quem; q.ate = this.agora() + A.trava * MIN; return { bicho: q.bicho }; }
  soltar(id, quem) { const q = this.achar(id); if (q && q.por === quem) q.por = null; }
  // vencida ou capturada: sai do mapa e outra nasce ali depois do tempo da raridade dela
  tirar(id) { const q = this.achar(id); if (!q) return; const r = raridadeDe(q.bicho.sp), [a, b] = A[r].volta; q.bicho = null; q.por = null; q.volta = this.agora() + (a + this.rng() * (b - a)) * MIN; }
}
import { ESPECIES } from '../content/especies.js';
const raridadeDe = sp => ESPECIES[sp].raridade, APARICOES_PARTES = Object.fromEntries(['comum', 'incomum', 'raro', 'epico'].map(r => [r, A[r].parte]));
