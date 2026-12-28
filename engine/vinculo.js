// Identidade das criaturas (1.13): registro individual, personalidade e vínculo. Regras puras, sem tela e sem relógio próprio.
// Campos novos numa criatura: apelido · reg { como, regiao, quando, lv, antiga?, troca? } · pers · vinc · evos [{ est, lv, quando }]
// · bat { n, v, d, cap, ult: [{ q, c, r }] } · hoje { d, ... } (tetos do dia) · presente (a lembrança de Inseparável já foi dada).
import { semOfensa } from '../content/palavras.js';
import { PERSONALIDADES, LISTA_PERSONALIDADES, VINCULO, APELIDO_MAX, GESTO_DO_ELEMENTO, REACOES, TOM_DO_VINCULO } from '../content/vinculo.js';
import { ESPECIES } from '../content/especies.js';
import { darIdentidade } from './unico.js';
import { aprender } from './criatura.js';

const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
// A personalidade sai do id da criatura (que nasce no servidor): é sempre a mesma para a mesma criatura e não gasta sorteio.
export const personalidadeDe = id => LISTA_PERSONALIDADES[hash('p:' + id) % LISTA_PERSONALIDADES.length];
const batalhasZeradas = () => ({ n: 0, v: 0, d: 0, cap: 0, ult: [] });

// Registro de quem acabou de chegar. como: 'inicial' | 'captura' | 'tutorial' | 'ovo' | 'mercado'
export function registrarChegada(m, como, regiao, agora) {
  m.reg = { como, regiao: regiao || null, quando: agora, lv: m.lv };
  darIdentidade(m, como === 'inicial' ? 0 : undefined);   // 1.18: o inicial nunca vem abaixo da média
  m.pers = personalidadeDe(m.id); m.vinc = 0; m.evos = []; m.bat = batalhasZeradas();
  return m;
}
// Criatura de antes da 1.13: recebe os campos sem inventar passado. Data e região ficam em branco (a tela diz "antes da 1.13");
// o nível original é o que a gravação já guardava (nvCaptura); o vínculo começa pelos níveis ganhos com o lumeiro.
export function completar(m) {
  if (!m || typeof m !== 'object' || !ESPECIES[m.sp]) return m;
  if (!m.reg || typeof m.reg !== 'object') {
    m.reg = { como: null, regiao: null, quando: null, lv: Number.isFinite(m.nvCaptura) ? m.nvCaptura : null, antiga: true };
    if (!Number.isFinite(m.vinc)) m.vinc = Math.min(VINCULO.antiga.teto, Math.max(0, m.lv - (Number.isFinite(m.nvCaptura) ? m.nvCaptura : m.lv)) * VINCULO.antiga.porNivel);
  }
  if (Array.isArray(m.aprendidas) && Array.isArray(m.hab)) aprender(m);   // 0.3: os golpes vêm com a forma; quem estava com menos recebe o que falta
  darIdentidade(m, 0);   // 1.18: quem já era do jogador só varia para cima
  if (!PERSONALIDADES[m.pers]) m.pers = personalidadeDe(m.id);
  if (!Number.isFinite(m.vinc) || m.vinc < 0) m.vinc = 0;
  if (!Array.isArray(m.evos)) m.evos = [];
  if (!m.bat || typeof m.bat !== 'object') m.bat = batalhasZeradas(); else { for (const k of ['n', 'v', 'd', 'cap']) if (!Number.isFinite(m.bat[k])) m.bat[k] = 0; if (!Array.isArray(m.bat.ult)) m.bat.ult = []; }
  if (m.apelido != null) { const a = limparApelido(m.apelido); if (a) m.apelido = a; else delete m.apelido; }
  return m;
}

// 0.23.0: os outros veem o apelido na loja, na troca e no duelo; o que ofende não fica (volta o nome da espécie)
export function limparApelido(txt) {
  const a = String(txt ?? '').replace(/[\t\n\r]+/g, ' ').replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, APELIDO_MAX).trim(); return semOfensa(a) ? a : '';
}
// o nome que a tela mostra: o apelido, se houver; senão o nome da forma
export const nomeProprio = m => m.apelido || ESPECIES[m.sp].formas[m.est].nome;

export function nivelDoVinculo(m) { const v = (m && m.vinc) || 0; let n = 0; for (let i = 0; i < VINCULO.niveis.length; i++) if (v >= VINCULO.niveis[i].de) n = i; return n; }
export function progressoDoVinculo(m) {
  const n = nivelDoVinculo(m), de = VINCULO.niveis[n].de, prox = VINCULO.niveis[n + 1], v = (m && m.vinc) || 0;
  return { nivel: n, nome: VINCULO.niveis[n].nome, pontos: v, de, ate: prox ? prox.de : null, frac: prox ? (v - de) / (prox.de - de) : 1, proximo: prox ? prox.nome : null };
}
export const bonusDeXp = m => VINCULO.xp[nivelDoVinculo(m)] || 0;
export const folegoDe = m => VINCULO.folego[nivelDoVinculo(m)] || 0;
export const treinoAMenos = m => VINCULO.treinoAMenos[nivelDoVinculo(m)] || 0;

const GOSTO_DE = { vitoria: 'batalha', lider: 'batalha', captura: 'batalha', descoberta: 'explorar', bau: 'explorar', habilidade: 'explorar', carinho: 'carinho', brincar: 'brincar', comida: 'comida', conversa: 'conversa' };
const DE_BATALHA = { vitoria: 1, lider: 1, captura: 1 };
// quanto ainda cabe hoje deste tipo de interação (carinho, brincar, conversa, comida)
export function cabeHoje(m, motivo, dia) { const h = m.hoje && m.hoje.d === dia ? m.hoje : null, teto = VINCULO.porDia[motivo]; return teto == null ? Infinity : teto - ((h && h[motivo]) || 0); }
// Soma vínculo por um acontecimento, respeitando os tetos do dia. Devolve { pontos, de, para } (de/para: nível antes e depois).
export function ganharVinculo(m, motivo, dia) {
  const de = nivelDoVinculo(m), G = VINCULO.ganho, D = VINCULO.porDia; let p = G[motivo] || 0;
  const h = m.hoje && m.hoje.d === dia ? m.hoje : (m.hoje = { d: dia });
  if (D[motivo] != null && !DE_BATALHA[motivo]) { if ((h[motivo] || 0) >= D[motivo]) p = 0; else h[motivo] = (h[motivo] || 0) + 1; }   // interações: tantas por dia
  else if (DE_BATALHA[motivo]) { const cabe = Math.max(0, D.batalha - (h.batalha || 0)); p = Math.min(p, cabe); h.batalha = (h.batalha || 0) + p; }
  if (p > 0) {
    if (PERSONALIDADES[m.pers] && PERSONALIDADES[m.pers].gosta === GOSTO_DE[motivo] && (h.gosto || 0) < D.gosto) { h.gosto = (h.gosto || 0) + 1; p += G.gosto; }   // o que ela mais gosta rende um ponto a mais
    if (!h.dia) { h.dia = 1; p += G.dia; }   // o primeiro momento juntos no dia
  }
  m.vinc = (m.vinc || 0) + p;
  return { pontos: p, de, para: nivelDoVinculo(m) };
}
// Troca entre jogadores: o registro acompanha a criatura; com o lumeiro novo ela guarda metade do vínculo.
export function aoTrocar(m, deQuem, agora) {
  completar(m); delete m.fav; m.trocada = 1; m.reg.donos = [...(m.reg.donos || (m.reg.troca ? [m.reg.troca.de] : [])), String(deQuem || '').slice(0, 24)].slice(-8);   // 1.18: a lista de quem já cuidou dele
  m.reg.troca = { de: String(deQuem || '').slice(0, 24), quando: agora }; m.vinc = Math.floor((m.vinc || 0) * VINCULO.naTroca); delete m.hoje; return m;
}
// Anota uma batalha na ficha de quem participou. r: 'v' vitória · 'c' captura · 'd' derrota · 'f' fuga
export function anotarBatalha(m, r, contra, agora) {
  completar(m); const b = m.bat; b.n++; if (r === 'v' || r === 'c') b.v++; if (r === 'c') b.cap++; if (m.hp <= 0) b.d++;
  b.ult.unshift({ q: agora, c: String(contra || '').slice(0, 28), r }); if (b.ult.length > 6) b.ult.length = 6;
}
export function anotarEvolucao(m, agora) { completar(m); m.evos.push({ est: m.est, lv: m.lv, quando: agora }); }

// A frase da reação: gesto do elemento (a espécie) + reação da personalidade + tom do vínculo. n escolhe o gesto, para não repetir sempre o mesmo.
export function reacao(m, tipo, n = 0) {
  const el = ESPECIES[m.sp].el, gestos = GESTO_DO_ELEMENTO[el] || [''], g = gestos[Math.abs(n) % gestos.length], r = (REACOES[tipo] || {})[m.pers] || PERSONALIDADES[m.pers].gesto, tom = TOM_DO_VINCULO[nivelDoVinculo(m)] || '';
  const nome = nomeProprio(m), frase = `${nome} ${g} e ${r}.`;
  return tom ? tom + frase : frase;
}
