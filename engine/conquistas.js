// Conquistas: regras puras sobre o estado do jogador. secreta = não aparece na lista até ser ganha.
import { ESPECIES, LENDARIOS } from '../content/especies.js';
import { BAUS, EMBLEMAS } from '../content/segredos.js';
import { LUMBRA } from '../content/regras.js';
import { sabeLevar } from './caminhos.js';

const formas = (j, shiny) => Object.values(j.bestiario).reduce((n, f) => n + Object.keys(f).filter(k => k.endsWith('s') === shiny).length, 0);
const c = (j, k) => (j.cont && j.cont[k]) || 0;
const todas = j => [...j.time, ...j.armazem, ...(j.expedicao ? j.expedicao.time : [])];
const COMUNS = Object.keys(ESPECIES).filter(sp => !['lendario', 'celestial'].includes(ESPECIES[sp].raridade)), LUZES = [...new Set(COMUNS.map(sp => ESPECIES[sp].el))];
const tem = (j, sp, k) => !!(j.bestiario[sp] && j.bestiario[sp][k]);
export const CONQUISTAS = {
  primeiro: { nome: 'Primeiro companheiro', desc: 'Receba sua primeira criatura.', ok: j => todas(j).length >= 1 },
  capturas10: { nome: 'Mãos de luz', desc: 'Traga 10 criaturas de volta à luz.', ok: j => c(j, 'capturas') >= 10 },
  capturas50: { nome: 'Lanterna cheia', desc: 'Traga 50 criaturas de volta à luz.', ok: j => c(j, 'capturas') >= 50 },
  vitorias50: { nome: 'Calejado', desc: 'Vença 50 batalhas.', ok: j => c(j, 'vitorias') >= 50 },
  vitorias250: { nome: 'Veterano', desc: 'Vença 250 batalhas.', ok: j => c(j, 'vitorias') >= 250 },
  metamorfose: { nome: 'Segunda luz', desc: 'Veja uma criatura sua evoluir.', ok: j => c(j, 'evolucoes') >= 1 },
  luz_plena: { nome: 'Luz plena', desc: 'Leve uma criatura à última fase.', ok: j => COMUNS.some(sp => tem(j, sp, '2') || tem(j, sp, '2s')) },
  nadar: { nome: 'Nas costas da maré', desc: 'Tenha uma criatura que nade com você.', ok: j => todas(j).some(m => sabeLevar(m, 'nadar')) },   // 0.8.7: é esta conquista que faz o botão Nadar aparecer
  voar: { nome: 'Primeiro voo', desc: 'Tenha uma criatura que voe com você.', ok: j => todas(j).some(m => sabeLevar(m, 'voar')) },
  brilho: { nome: 'Todas as cores', desc: 'Tenha uma criatura prismática.', ok: j => formas(j, true) >= 1 },
  meio_caminho: { nome: 'Meio caminho', desc: 'Registre 8 espécies.', ok: j => Object.keys(j.bestiario).length >= 8 },
  pesquisador: { nome: 'Pesquisador', desc: `Registre as ${COMUNS.length} espécies que já apareceram.`, ok: j => COMUNS.every(sp => j.bestiario[sp]) },
  sete_luzes: { nome: 'Sete luzes', desc: 'Tenha uma criatura de cada luz.', ok: j => LUZES.every(l => todas(j).some(m => ESPECIES[m.sp].el === l)) },
  lanterna5: { nome: 'Feixe firme', desc: 'Leve a Lumbra ao +5.', ok: j => (j.lumbra || 0) >= 5 },
  lanterna10: { nome: 'Feixe que não treme', desc: 'Leve a Lumbra ao +10.', ok: j => (j.lumbra || 0) >= 10 },
  lanterna20: { nome: 'Luz sem fim', desc: `Leve a Lumbra ao +${LUMBRA.max}.`, ok: j => (j.lumbra || 0) >= LUMBRA.max },
  lumeiro10: { nome: 'Lumeiro de verdade', desc: 'Chegue ao nível 10 de Lumeiro.', ok: j => ((j.lumeiro || {}).lv || 1) >= 10 },
  fagulha: { nome: 'Primeira Fagulha', desc: 'Vença o Mestre Bento Sálvia.', ok: j => !!(j.fagulhas || {}).dourada },
  fagulha2: { nome: 'Raiz e folha', desc: 'Vença a Mestra Yara Montal.', ok: j => !!(j.fagulhas || {}).verdante },
  fagulha3: { nome: 'Contra a maré', desc: 'Vença o Mestre Caetano Maré.', ok: j => !!(j.fagulhas || {}).anil },
  fagulha4: { nome: 'Pele de brasa', desc: 'Vença a Mestra Zuleica Brasa.', ok: j => !!(j.fagulhas || {}).rubra },
  guardiao1: { nome: 'Guardião do Farol', desc: 'Vença o Heitor Vigia.', ok: j => !!(j.fagulhas || {}).farol },
  travessia: { nome: 'Mar aberto', desc: 'Atravesse o mar no Vaga-lume.', ok: j => (j.viagens || 0) >= 1 },
  fagulha6: { nome: 'Mão firme no barro', desc: 'Vença o Mestre Damião Terracota.', ok: j => !!(j.fagulhas || {}).ambar },
  fagulha7: { nome: 'Sem perder os dedos', desc: 'Vença a Mestra Neusa Granizo.', ok: j => !!(j.fagulhas || {}).boreal },
  fagulha8: { nome: 'O final que ele não viu', desc: 'Vença o Mestre Ícaro Véu.', ok: j => !!(j.fagulhas || {}).violeta },
  guardiao2: { nome: 'Guardião do Vitral', desc: 'Vença a Selene Prisma.', ok: j => !!(j.vencidos || {}).selene },
  afinidade: { nome: 'Uma luz só', desc: 'Escolha a sua Afinidade no Cristal.', ok: j => !!j.afinidade },
  cacador_de_baus: { nome: 'Faro de tesouro', desc: `Abra os ${BAUS.length} baús escondidos.`, ok: j => BAUS.every(b => j.baus[b.id]) },
  cacador_de_chefes: { nome: 'Caça aos chefes', desc: 'Vença 5 chefes selvagens.', ok: j => c(j, 'chefes') >= 5 },
  emblemas: { nome: EMBLEMAS.campo, desc: 'Vença um chefe dos Campos Dourados.', ok: j => !!(j.emblemas && j.emblemas.campo) },
  emblema_folha: { nome: EMBLEMAS.bosque, desc: 'Vença um chefe da Floresta Verdante.', ok: j => !!(j.emblemas && j.emblemas.bosque) },
  emblemas4: { nome: 'Quadro completo', desc: 'Junte os quatro emblemas da ilha.', ok: j => Object.keys(EMBLEMAS).every(r => j.emblemas && j.emblemas[r]) },
  comerciante: { nome: 'Comerciante', desc: 'Faça 25 vendas.', ok: j => c(j, 'vendas') >= 25 },
  equipe: { nome: 'Trabalho em equipe', desc: 'Vença um chefe ao lado de outro jogador.', online: true, ok: j => c(j, 'coop') >= 1 },
  duelista: { nome: 'Duelista', desc: 'Vença 25 duelos contra outros jogadores.', online: true, ok: j => c(j, 'pvp') >= 25 },
  raid: { nome: 'Voz do Altar', desc: 'Ajude a acalmar um celestial no Altar.', ok: j => (j.cont.raids || 0) > 0 },
  astro: { nome: 'Um mês de céu', desc: 'Fique com um celestial.', secreta: true, ok: j => (j.cont.astros || 0) > 0 },
  lenda: { nome: 'Frente a frente', desc: 'Traga um lendário de volta à luz.', secreta: true, ok: j => LENDARIOS.some(sp => j.bestiario[sp]) },
  mestre: { nome: 'Mestre de Lumorya', desc: 'Ganhe todas as outras conquistas.', ok: j => Object.keys(CONQUISTAS).every(k => k === 'mestre' || j.conquistas[k]) },
};
// ids das conquistas que o jogador acabou de merecer (ainda não registradas)
export function novasConquistas(j) {
  const out = []; for (const k in CONQUISTAS) if (!j.conquistas[k] && k !== 'mestre' && CONQUISTAS[k].ok(j)) out.push(k);
  const depois = { ...j, conquistas: { ...j.conquistas, ...Object.fromEntries(out.map(k => [k, 1])) } };
  if (!j.conquistas.mestre && CONQUISTAS.mestre.ok(depois)) out.push('mestre');
  return out;
}
