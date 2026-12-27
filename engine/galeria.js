// Regras das Galerias do Farol, sem tela e sem banco. O grupo (G) mora no estado do mundo (vivo.galerias); sozinho é um grupo de um.
// G = { dono, dia, gente: { conta: { nome, visto, sala } }, aberto, feitas, voltas: { espelho: vezes que girou }, cr: { sala:cristal: aceso até }, vig: { sala:vigia: 1 }, boss }
// boss = { mult, vida, cheia, quem: { conta: dano }, luta: { conta: visto }, caiu }
import { GALERIA, GUARDIAO, GOLPES_DO_GUARDIAO, FALAS_DO_GUARDIAO as FALA, CORREDORES } from '../content/galeria.js';
import { criar, atributos } from './criatura.js';
import { acaoIA, ativo } from './combate.js';

export const novoGrupo = (dono, dia, feitas) => ({ dono, dia, gente: {}, aberto: false, feitas, voltas: {}, cr: {}, vig: {}, boss: null });
export const presentes = (G, agora) => Object.keys(G.gente).filter(k => agora - G.gente[k].visto < GALERIA.sumiuEm * 1000);
// grupos em que ninguém dá notícia somem (o que cada um já resolveu fica na conta de cada um)
export function varrer(V, agora) { const L = V.galerias ||= {}; let mudou = false; for (const k in L) if (!Object.values(L[k].gente).some(g => agora - g.visto < GALERIA.apagaEm * 1000)) { delete L[k]; mudou = true; } return mudou; }

// o caminho do facho: pontos por onde ele passa e onde termina. '/' (0) e '\' (1) viram a luz como um espelho de verdade
export function facho(sala, voltas = {}) {
  const S = CORREDORES[sala]; if (!S.fonte) return null; let { x, y, dir: [dx, dy] } = S.fonte; const pontos = [[x, y]]; let acerta = null;
  for (let i = 0; i < 60; i++) {
    x += dx; y += dy; if (x < 1 || x > 11 || y < 3 || y > 16) { pontos.push([x - dx * 0.5, y - dy * 0.5]); break; }
    const p = S.pecas.find(q => q.x === x && q.y === y); if (p && p.tipo === 'cristal') { pontos.push([x, y]); acerta = p.id; break; }
    if (p) { pontos.push([x, y]); [dx, dy] = ((p.v + (voltas[sala + ':' + p.id] || 0)) & 1) ? [dy, dx] : [-dy, -dx]; continue; }
    if (S.enfeites.some(([, a, b]) => a === x && b === y)) { pontos.push([x, y]); break; }
  }
  return { pontos, acerta };
}
export function aceso(G, sala, p, agora) { return p.facho ? (facho(sala, G.voltas) || {}).acerta === p.id : (G.cr[sala + ':' + p.id] || 0) > agora; }
// a sala está resolvida quando todos os cristais dela estão acesos ao mesmo tempo
export const resolvida = (G, sala, agora) => { const C = CORREDORES[sala].pecas.filter(p => p.tipo === 'cristal'); return C.length > 0 && C.every(p => aceso(G, sala, p, agora)); };

// ---------- o Guardião ----------
export const criaturaGuardia = mult => Object.assign(criar(GUARDIAO, GALERIA.boss.nivel, { id: 'guardiao' }), { chefe: { vida: mult, forca: GALERIA.boss.forca }, hab: GOLPES_DO_GUARDIAO.slice(0, 3).map(g => g[0]) });
export const vidaDoGuardiao = mult => atributos(criaturaGuardia(mult)).hp;
const outrosNaLuta = (b, eu, agora) => Object.keys(b.luta).filter(k => k !== eu && agora - b.luta[k] < 90000);
export function entrarNaLuta(G, eu, gente, agora) {
  let b = G.boss; if (!b || b.caiu || (!outrosNaLuta(b, eu, agora).length)) { const mult = GALERIA.boss.vida * (1 + GALERIA.boss.porPessoa * (Math.max(1, gente) - 1)), cheia = vidaDoGuardiao(mult); b = G.boss = { mult, vida: cheia, cheia, quem: {}, luta: {}, caiu: false }; }
  b.luta[eu] = agora; return b;
}
// quem sai (perdeu, desistiu) deixa a luta; sem mais ninguém nela, o Guardião se refaz inteiro
export function sairDaLuta(G, eu, agora) { const b = G.boss; if (!b) return; delete b.luta[eu]; if (!b.caiu && !outrosNaLuta(b, eu, agora).length) G.boss = null; }
// O que ele faz neste turno: { acao, ev }. f = { fase, treme, junta, espera } guarda em que parte da luta está.
export function agirGuardiao(s, f, rng) {
  const m = ativo(s, 1), K = GALERIA.boss, q = m.hp / atributos(m).hp, ev = [], diz = (est, txt) => { m.est = est; ev.push({ t: 'guardiao', est, txt }); };
  m.hab = GOLPES_DO_GUARDIAO.slice(0, 3).map(g => g[0]);
  if (f.junta) { f.junta = false; f.espera = K.descanso; m.hab = ['gf_clarao']; ev.push({ t: 'guardiao', est: 2, txt: FALA.solta }); return { acao: { t: 'hab', id: 'gf_clarao' }, ev }; }
  if (m.est === 2) m.est = f.fase > 1 ? 1 : 0;
  if (f.fase === 1 && f.treme) { f.fase = 2; m.chefe.casca = K.casca; diz(1, FALA.apaga); }
  else if (f.fase === 1 && q <= K.apagaEm) { f.treme = true; diz(0, FALA.treme); }
  if (f.fase > 1 && q <= K.furiaEm) { f.fase = 3; if (f.espera > 0) f.espera--; else { f.junta = true; diz(2, FALA.junta); return { acao: { t: 'passa' }, ev }; } }
  return { acao: acaoIA(s, 1, rng, K.ia), ev };
}
