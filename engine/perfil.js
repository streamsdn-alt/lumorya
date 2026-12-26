// Perfil do jogador (1.19): os números que os outros veem ao tocar numa pessoa. Só lê a gravação; quem ajusta o título e a vitrine é a Sessao.
import { ESPECIES, LENDARIOS } from '../content/especies.js';
import { TODOS_EMBLEMAS, EMBLEMAS, TITULO_EMBLEMAS, EMBLEMAS2, TITULO_EMBLEMAS2 } from '../content/segredos.js';
import { atributos, forma } from './criatura.js';

const n = (j, k) => (j.cont && j.cont[k]) || 0, tem = (j, E) => Object.keys(E).every(r => j.emblemas && j.emblemas[r]);
export const donosDe = j => [...j.time, ...j.armazem, ...Object.values(j.guardados || {}).flatMap(g => [...g.time, ...g.armazem]), ...(j.expedicao ? j.expedicao.time : [])];
// títulos que a pessoa já conquistou (o primeiro é o de todo mundo)
export const TITULOS = {
  novato: ['Lumeiro', () => true], pega: ['Mão de luz', j => n(j, 'capturas') >= 50], andarilho: ['Andarilho', j => n(j, 'andou') >= 16 * 42000], brilho: ['Caçador de brilho', j => n(j, 'shinies') >= 3], duelista: ['Duelista', j => n(j, 'pvp') >= 10],
  chefes: ['Terror dos bosses', j => n(j, 'chefes') >= 25], emblemas: [TITULO_EMBLEMAS, j => tem(j, EMBLEMAS)], emblemas2: [TITULO_EMBLEMAS2, j => tem(j, EMBLEMAS2)], campeao: ['Campeão do Farol', j => !!j.vencidos.joao], campeao2: ['Campeão do Vitral', j => !!j.vencidos.helena], campeao3: ['Campeão das duas ilhas', j => !!j.vencidos.guilherme_arca], lendas: ['Guardião das lendas', j => LENDARIOS.every(s => j.bestiario[s])],
};
export const titulosDe = j => Object.keys(TITULOS).filter(k => TITULOS[k][1](j));
export const metros = j => Math.round(n(j, 'andou') / 16);   // um tile = um metro
// o que se mostra de uma criatura para outra pessoa (vitrine e troca)
export function resumoDe(m) {
  if (!m) return null; const a = atributos(m);
  return { id: m.id, nome: m.apelido || forma(m).nome, forma: forma(m).nome, sp: m.sp, est: m.est, lv: m.lv, shiny: !!m.shiny, sexo: m.sexo || 'n', pers: m.pers || null, uni: m.uni || null, origem: (m.reg && m.reg.origem) || null, hab: [...m.hab], attr: { hp: a.hp, atk: a.atk, def: a.def, spd: a.spd, mag: a.mag } };
}
export function perfilDe(j) {
  const P = j.perfil || {}, todos = donosDe(j), jogadas = n(j, 'caixasJogadas'), ts = titulosDe(j), t = ts.includes(P.titulo) ? P.titulo : ts[ts.length - 1];
  return { titulo: TITULOS[t][0], especies: Object.keys(j.bestiario).filter(s => ESPECIES[s]).length, totalEspecies: Object.keys(ESPECIES).length, capturas: n(j, 'capturas'), taxa: jogadas ? Math.min(100, Math.round(n(j, 'capturasMedidas') / jogadas * 100)) : null,
    shinies: Math.max(n(j, 'shinies'), todos.filter(m => m.shiny).length), lendarios: LENDARIOS.filter(s => j.bestiario[s]).length, vitorias: n(j, 'vitorias'), bosses: n(j, 'chefes'), duelos: n(j, 'pvp'), metros: metros(j), conquistas: Object.keys(j.conquistas).length,
    emblemas: Object.keys(TODOS_EMBLEMAS).filter(r => j.emblemas[r]), campeao: !!j.vencidos.joao, vitrine: (l => (l.length ? l : j.time.slice(0, 3).map(resumoDe)))((P.vitrine || []).map(id => resumoDe(todos.find(m => m.id === id))).filter(Boolean)) };   // sem escolha, aparecem os três primeiros do time
}
