// Conquistas: regras puras sobre o estado do jogador. secreta = não aparece na lista até ser ganha.
import { ESPECIES, especiesDaIlha, LENDARIOS } from '../content/especies.js';
import { MAPAS } from '../content/regioes.js';
import { BAUS, BAUS2, CHEFES, EMBLEMAS, TITULO_EMBLEMAS, EMBLEMAS2, TITULO_EMBLEMAS2 } from '../content/segredos.js';
import { NIVEL_MAX, familiaDe } from '../content/regras.js';

const formas = (j, shiny) => Object.values(j.bestiario).reduce((n, f) => n + Object.keys(f).filter(k => k.endsWith('s') === shiny).length, 0);
const c = (j, k) => (j.cont && j.cont[k]) || 0;
const todas = j => [...j.time, ...j.armazem, ...(j.expedicao ? j.expedicao.time : [])];
// 1.16: as conquistas de sempre continuam valendo para a Ilha do Farol (45 espécies, 135 formas, 9 regiões); a Ilha do Vitral e os lendários têm as suas.
const I1 = especiesDaIlha(1), I2 = especiesDaIlha(2), tem = (j, sp, k) => !!(j.bestiario[sp] && j.bestiario[sp][k]);
const formasDe = (j, lista, shiny) => lista.reduce((n, sp) => n + [0, 1, 2].filter(e => tem(j, sp, e + (shiny ? 's' : ''))).length, 0);
export const CONQUISTAS = {
  primeiro: { nome: 'Primeiro companheiro', desc: 'Receba sua primeira criatura.', ok: j => todas(j).length >= 1 },
  capturas10: { nome: 'Mãos de luz', desc: 'Capture 10 criaturas.', ok: j => c(j, 'capturas') >= 10 },
  capturas50: { nome: 'Lanterna cheia', desc: 'Capture 50 criaturas.', ok: j => c(j, 'capturas') >= 50 },
  vitorias50: { nome: 'Calejado', desc: 'Vença 50 batalhas.', ok: j => c(j, 'vitorias') >= 50 },
  vitorias250: { nome: 'Veterano', desc: 'Vença 250 batalhas.', ok: j => c(j, 'vitorias') >= 250 },
  metamorfose: { nome: 'Metamorfose', desc: 'Veja uma criatura sua evoluir.', ok: j => c(j, 'evolucoes') >= 1 },
  nivel30: { nome: 'No topo', desc: 'Leve uma criatura ao nível 30.', ok: j => todas(j).some(m => m.lv >= 30) },
  brilho: { nome: 'Brilho inesperado', desc: 'Tenha uma criatura prismática.', ok: j => formas(j, true) >= 1 },
  meio_caminho: { nome: 'Meio caminho', desc: 'Registre 12 espécies.', ok: j => Object.keys(j.bestiario).length >= 12 },
  pesquisador: { nome: 'Pesquisador', desc: 'Registre as 45 espécies da Ilha do Farol.', ok: j => I1.every(sp => j.bestiario[sp]) },
  enciclopedia: { nome: 'Enciclopédia viva', desc: 'Registre as 135 formas da Ilha do Farol.', ok: j => formasDe(j, I1, false) >= I1.length * 3 },
  colecionador: { nome: 'Colecionador supremo', desc: 'Registre as 135 formas prismáticas da Ilha do Farol.', ok: j => formasDe(j, I1, true) >= I1.length * 3 },
  guardiao: { nome: 'Guardião elemental', desc: 'Tenha uma forma suprema de cada família: Fogo, Terra, Água e Ar.', ok: j => ['fogo', 'terra', 'agua', 'ar'].every(f => Object.keys(j.bestiario).some(sp => ESPECIES[sp] && familiaDe(ESPECIES[sp].el) === f && j.bestiario[sp]['2'])) },
  explorador: { nome: 'Explorador', desc: 'Pise nas 9 regiões.', ok: j => MAPAS.ilha1.regioes.every(r => j.descobertas[r.id]) },
  cacador_de_baus: { nome: 'Faro de tesouro', desc: `Abra os ${BAUS.length} baús.`, ok: j => BAUS.every(b => j.baus[b.id]) },
  tres_portoes: { nome: 'Três portões', desc: 'Vença Zuleica, Bento e Yara.', ok: j => ['taiany', 'guilherme', 'vitoria'].every(d => j.vencidos[d]) },
  cacador_de_chefes: { nome: 'Caça aos chefes', desc: `Vença ${CHEFES.length} chefes selvagens.`, ok: j => c(j, 'chefes') >= CHEFES.length },
  emblemas: { nome: TITULO_EMBLEMAS, desc: `Junte os ${Object.keys(EMBLEMAS).length} emblemas, um de cada região.`, ok: j => Object.keys(EMBLEMAS).every(r => j.emblemas && j.emblemas[r]) },
  campeao: { nome: 'Campeão', desc: 'Vença o Heitor na Arena.', ok: j => !!j.vencidos.joao },
  comerciante: { nome: 'Comerciante', desc: 'Faça 25 vendas.', ok: j => c(j, 'vendas') >= 25 },
  equipe: { nome: 'Trabalho em equipe', desc: 'Vença um chefe ao lado de outro jogador.', online: true, ok: j => c(j, 'coop') >= 1 },
  duelista: { nome: 'Duelista', desc: 'Vença 25 duelos contra outros jogadores.', online: true, ok: j => c(j, 'pvp') >= 25 },
  cinzas: { nome: 'Segredo das cinzas', desc: 'Vença o Cavaleiro das Cinzas.', secreta: true, ok: j => c(j, 'cavaleiro') >= 1 },
  chave: { nome: 'A chave do inferno', desc: 'Tenha Yurzadun.', secreta: true, ok: j => !!(j.bestiario.key && (j.bestiario.key['2'] || j.bestiario.key['2s'])) },
  // ---------- 1.16: Ilha do Vitral e lendários ----------
  navegante: { nome: 'Terra à vista', desc: 'Chegue à Ilha do Vitral a bordo do Vaga-lume.', ok: j => !!j.descobertas.porto_arca },
  explorador_arca: { nome: 'Volta do Vitral', desc: 'Pise nas 9 regiões da Ilha do Vitral.', ok: j => MAPAS.ilha2.regioes.every(r => j.descobertas[r.id]) },
  pesquisador_arca: { nome: 'Pesquisador do Vitral', desc: 'Registre as 45 espécies da Ilha do Vitral.', ok: j => I2.every(sp => j.bestiario[sp]) },
  enciclopedia_arca: { nome: 'Enciclopédia do Vitral', desc: 'Registre as 135 formas da Ilha do Vitral.', ok: j => formasDe(j, I2, false) >= I2.length * 3 },
  baus_arca: { nome: 'Tesouros do Vitral', desc: `Abra os ${BAUS2.length} baús da Ilha do Vitral.`, ok: j => BAUS2.every(b => j.baus[b.id]) },
  emblemas_arca: { nome: TITULO_EMBLEMAS2, desc: `Junte os ${Object.keys(EMBLEMAS2).length} emblemas da Ilha do Vitral.`, ok: j => Object.keys(EMBLEMAS2).every(r => j.emblemas && j.emblemas[r]) },
  campea_arca: { nome: 'Campeão do Vitral', desc: 'Vença a Selene na Arena do Vitral.', ok: j => !!j.vencidos.helena },
  nivel60: { nome: 'No topo do mundo', desc: `Leve uma criatura ao nível ${NIVEL_MAX}.`, ok: j => todas(j).some(m => m.lv >= NIVEL_MAX) },
  lenda: { nome: 'Frente a frente', desc: 'Capture um lendário.', secreta: true, ok: j => LENDARIOS.some(sp => j.bestiario[sp]) },
  lendas: { nome: 'Guardião das lendas', desc: 'Capture os seis lendários: três de cada ilha.', secreta: true, ok: j => LENDARIOS.every(sp => j.bestiario[sp]) },
  mestre: { nome: 'Mestre de Lumorya', desc: 'Ganhe todas as outras conquistas.', ok: j => Object.keys(CONQUISTAS).every(k => k === 'mestre' || j.conquistas[k]) },
};
// ids das conquistas que o jogador acabou de merecer (ainda não registradas)
export function novasConquistas(j) {
  const out = []; for (const k in CONQUISTAS) if (!j.conquistas[k] && k !== 'mestre' && CONQUISTAS[k].ok(j)) out.push(k);
  const depois = { ...j, conquistas: { ...j.conquistas, ...Object.fromEntries(out.map(k => [k, 1])) } };
  if (!j.conquistas.mestre && CONQUISTAS.mestre.ok(depois)) out.push('mestre');
  return out;
}
