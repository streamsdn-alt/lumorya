// A raid do Altar: um celestial, uma vida só para todos e um sorteio no fim. Regras puras sobre o estado do mundo (e), sem tela e sem banco.
// e.raid   = { id, sp, de, ate, vida, cheia, mult, quem: { conta: dano }, nomes, fase: 'luta' | 'chamada' | 'fim', chamadaAte, apontou: [contas], dono, eco }
// e.astros = { especie: { quem, nome, desde, ate } }: com quem está cada celestial, até o dia de voltar para o céu
import { ASTROS, RAID, IDS_ASTROS } from '../content/astros.js';
import { ESPECIES } from '../content/especies.js';
import { criar, atributos } from './criatura.js';
import { registrarChegada } from './vinculo.js';
import { tetoDe } from '../content/regras.js';

const HORA = 3600000, DIA = 24 * HORA, MIN = 60000;
export const nomeDoAstro = sp => ESPECIES[sp].formas[0].nome;
// a raid marcada para agora, ou a próxima
export function raidNoRelogio(agora) {
  const d0 = Math.floor((agora + RAID.fuso * HORA) / DIA); let prox = null;
  for (let d = d0; d <= d0 + 1; d++) for (let i = 0; i < RAID.horas.length; i++) {
    const de = d * DIA + (RAID.horas[i] - RAID.fuso) * HORA, r = { id: `raid${d}-${i}`, sp: IDS_ASTROS[(d + i) % IDS_ASTROS.length], de, ate: de + RAID.dura * MIN };
    if (agora >= r.de && agora < r.ate) return { agora: r }; if (!prox && de > agora) prox = r;
  }
  return { prox };
}
export const criaturaDaRaid = r => Object.assign(criar(r.sp, RAID.nivel, { id: 'astro_' + r.id }), { chefe: { vida: r.mult, forca: RAID.forca } });
const vidaCheia = r => atributos(criaturaDaRaid(r)).hp;
// Anda o relógio: abre a raid da hora, fecha a que acabou, devolve ao céu quem completou o mês e sorteia quando a chamada termina.
// Devolve { mudou, ganhou: { sp, quem, nome, ate } | null }
export function passoRaid(e, agora, rng) {
  let mudou = false, ganhou = null; e.astros ||= {};
  for (const sp in e.astros) if (agora >= e.astros[sp].ate) { delete e.astros[sp]; mudou = true; }
  const r = e.raid;
  if (r && r.fase === 'luta' && agora >= r.ate) { r.fase = 'fim'; mudou = true; }
  if (r && r.fase === 'chamada' && (agora >= r.chamadaAte || todosApontaram(r))) {
    r.fase = 'fim'; mudou = true;
    if (r.apontou.length) { const quem = r.apontou[Math.floor(rng() * r.apontou.length)], nome = r.nomes[quem] || 'Um lumeiro', ate = agora + RAID.diasComDono * DIA; e.astros[r.sp] = { quem, nome, desde: agora, ate }; r.dono = quem; ganhou = { sp: r.sp, quem, nome, ate }; }
  }
  const R = raidNoRelogio(agora).agora;
  if (R && (!e.raid || e.raid.id !== R.id) && !(e.raid && e.raid.fase === 'chamada')) { e.raid = { ...R, mult: RAID.vida, quem: {}, nomes: {}, fase: 'luta', apontou: [], dono: null, eco: !!e.astros[R.sp] }; e.raid.vida = e.raid.cheia = vidaCheia(e.raid); mudou = true; }
  return { mudou, ganhou };
}
const temAstro = (e, quem) => Object.values(e.astros).some(a => a.quem === quem);
export const podeApontar = (e, quem) => { const r = e.raid; return !!r && r.fase === 'chamada' && !r.eco && r.quem[quem] > 0 && !r.apontou.includes(quem) && !temAstro(e, quem); };
const todosApontaram = r => Object.keys(r.quem).every(q => r.apontou.includes(q));
// alguém entra na luta: na primeira vez, a vida cresce com o grupo
export function entrarNaRaid(e, quem, nome) {
  const r = e.raid; if (r.nomes[quem]) return; const primeiro = !Object.keys(r.nomes).length; r.nomes[quem] = nome; if (primeiro) return;
  r.mult += RAID.porPessoa; const nova = vidaCheia(r); r.vida += nova - r.cheia; r.cheia = nova;
}
export function ferir(e, quem, dano, agora) {
  const r = e.raid; if (!(dano > 0) || r.fase !== 'luta') return false; r.quem[quem] = (r.quem[quem] || 0) + dano; r.vida = Math.max(0, r.vida - dano);
  if (r.vida > 0) return false; r.fase = r.eco ? 'fim' : 'chamada'; r.chamadaAte = agora + RAID.chamada * 1000; return true;
}
// o celestial chega ao time (ou ao armazém) de quem foi sorteado. Sem poder extra: é uma criatura como as outras, com data para voltar.
export function receberAstro(j, sp, ate, agora) {
  const m = registrarChegada(criar(sp, Math.min(RAID.nivel, tetoDe(j))), 'raid', RAID.regiao, agora); m.astro = ate; (j.time.length < 6 ? j.time : j.armazem).push(m);
  j.vistos[sp] = 1; (j.bestiario[sp] ||= {})[0] = 1; j.cont.astros = (j.cont.astros || 0) + 1; return m;
}
// passou o mês: eles voltam para o céu. Devolve os nomes. A Coleção continua registrada.
export function devolverAstros(j, agora) {
  const vai = m => m.astro && agora >= m.astro, foram = [...j.time, ...j.armazem].filter(vai); if (!foram.length) return [];
  j.time = j.time.filter(m => !vai(m)); j.armazem = j.armazem.filter(m => !vai(m));
  if (!j.time.some(m => m.hp > 0)) { const i = j.armazem.findIndex(m => m.hp > 0); if (i >= 0) { if (j.time.length >= 6) j.armazem.push(j.time.pop()); j.time.push(j.armazem.splice(i, 1)[0]); } else for (const m of j.time) m.hp = atributos(m).hp; }
  if (!j.time.length) j.time.push(registrarChegada(criar('lelumo', 5), 'inicial', 'vila', agora));   // ninguém fica sem companhia
  return foram.map(m => nomeDoAstro(m.sp));
}
