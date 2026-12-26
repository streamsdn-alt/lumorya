// Sorteio e contagem das tarefas do dia. Regras puras; quem chama é a Sessao.
import { TAREFAS, DIARIAS } from '../content/diarias.js';
import { criarRng } from './rng.js';
import { semente } from './vivo.js';

const melhor = j => Math.max(1, ...[...j.time, ...j.armazem].map(m => m.lv));
// as três de hoje (cria na primeira vez que alguém pergunta no dia; o nível do prêmio é o daquele momento)
export function diariasDeHoje(j, dia, quem) {
  if (!j.diarias || j.diarias.dia !== dia) {
    const rng = criarRng(semente(dia, String(quem), 53)), l = [...TAREFAS], out = [];
    while (out.length < DIARIAS.quantas && l.length) { const t = l.splice(Math.floor(rng() * l.length), 1)[0]; if (!out.some(o => TAREFAS.find(q => q.id === o.id).tipo === t.tipo)) out.push({ id: t.id, n: 0 }); }
    j.diarias = { dia, nv: melhor(j), lista: out, vistos: [] };
  }
  return j.diarias;
}
export const vistaDiarias = d => d.lista.map(o => { const T = TAREFAS.find(q => q.id === o.id); return { id: o.id, txt: T.txt, icone: T.icone, n: Math.min(o.n, T.n), total: T.n, premio: DIARIAS.premio(d.nv, T.peso), feita: !!o.feita }; });
// conta um acontecimento; devolve as tarefas que acabaram de terminar, já pagas. `que`: para as que pedem coisas diferentes (regiões, líderes)
export function contarDiaria(j, dia, quem, tipo, que = null) {
  const d = diariasDeHoje(j, dia, quem), fez = [];
  for (const o of d.lista) {
    const T = TAREFAS.find(q => q.id === o.id); if (!T || T.tipo !== tipo || o.feita) continue;
    if (que != null) { const k = tipo + ':' + que; if (d.vistos.includes(k)) continue; d.vistos.push(k); }
    if (++o.n < T.n) continue; o.feita = 1; const v = DIARIAS.premio(d.nv, T.peso); j.caixotas += v; fez.push({ txt: T.txt, premio: v });
  }
  if (fez.length && !d.extra && d.lista.every(o => o.feita)) { d.extra = 1; const v = DIARIAS.extra(d.nv); j.caixotas += v; fez.push({ txt: 'As três tarefas de hoje', premio: v }); }
  return fez;
}
