// Perfil do jogador (1.19): os números que os outros veem ao tocar numa pessoa. Só lê a gravação; quem ajusta o título e a vitrine é a Sessao.
import { ESPECIES, LENDARIOS } from '../content/especies.js';
import { TODOS_EMBLEMAS } from '../content/segredos.js';
import { atributos, forma } from './criatura.js';

const n = (j, k) => (j.cont && j.cont[k]) || 0, fag = j => Object.keys(j.fagulhas || {}).length;
export const donosDe = j => [...j.time, ...j.armazem, ...(j.expedicao ? j.expedicao.time : [])];
// títulos que a pessoa já conquistou (o primeiro é o de todo mundo)
export const TITULOS = {
  novato: ['Lumeiro', () => true], pega: ['Mão de luz', j => n(j, 'capturas') >= 50], andarilho: ['Andarilho', j => n(j, 'andou') >= 16 * 42000], brilho: ['Caçador de brilho', j => n(j, 'shinies') >= 3], duelista: ['Duelista', j => n(j, 'pvp') >= 10],
  chefes: ['Terror dos chefes', j => n(j, 'chefes') >= 25], fagulha: ['Portador da Fagulha', j => fag(j) >= 1], firme: ['Mão firme', j => (j.lumbra || 0) >= 5], oficina: ['Obra da Iolanda', j => (j.lumbra || 0) >= 10], mestria: ['Lumbra sem par', j => (j.lumbra || 0) >= 20], guardiao: ['Guardião do Farol', j => !!(j.vencidos || {}).heitor], vitral: ['Guardião do Vitral', j => !!(j.vencidos || {}).selene], ilhas: ['Guardião das Duas Ilhas', j => !!(j.vencidos || {}).heitor && !!(j.vencidos || {}).selene], farol: ['Dono do Farol', j => n(j, 'disputas') >= 1], vigia: ['Vigia da chama', j => n(j, 'vigilias') >= 5],
};
export const titulosDe = j => Object.keys(TITULOS).filter(k => TITULOS[k][1](j));
export const metros = j => Math.round(n(j, 'andou') / 16);   // um tile = um metro
// o que se mostra de uma criatura para outra pessoa (vitrine e troca)
export function resumoDe(m) {
  if (!m) return null; const a = atributos(m);
  return { id: m.id, nome: m.apelido || forma(m).nome, forma: forma(m).nome, sp: m.sp, est: m.est, lv: m.lv, shiny: !!m.shiny, pers: m.pers || null, uni: m.uni || null, origem: (m.reg && m.reg.origem) || null, hab: [...m.hab], attr: { hp: a.hp, atk: a.atk, def: a.def, spd: a.spd,  } };
}
export function perfilDe(j) {
  const P = j.perfil || {}, todos = donosDe(j), jogadas = n(j, 'caixasJogadas'), ts = titulosDe(j), t = ts.includes(P.titulo) ? P.titulo : ts[ts.length - 1];
  return { titulo: TITULOS[t][0], especies: Object.keys(j.bestiario).filter(s => ESPECIES[s]).length, totalEspecies: Object.keys(ESPECIES).length, capturas: n(j, 'capturas'), taxa: jogadas ? Math.min(100, Math.round(n(j, 'capturasMedidas') / jogadas * 100)) : null,
    shinies: Math.max(n(j, 'shinies'), todos.filter(m => m.shiny).length), lendarios: LENDARIOS.filter(s => j.bestiario[s]).length, vitorias: n(j, 'vitorias'), bosses: n(j, 'chefes'), duelos: n(j, 'pvp'), metros: metros(j), conquistas: Object.keys(j.conquistas).length,
    emblemas: Object.keys(TODOS_EMBLEMAS).filter(r => j.emblemas[r]), lumeiro: ((j.lumeiro || {}).lv) || 1, lumbra: j.lumbra || 0, fagulhas: Object.keys(j.fagulhas || {}), vitrine: (l => (l.length ? l : j.time.slice(0, 3).map(resumoDe)))((P.vitrine || []).map(id => resumoDe(todos.find(m => m.id === id))).filter(Boolean)) };   // sem escolha, aparecem os três primeiros do time
}
