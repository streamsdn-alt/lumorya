// 1.12.0: começo do jogo (berço dos Campos, XP inicial, kit), tutorial, diário, luminário, resumo do fim de batalha e contas antigas.
import { semIdentidade } from './_antiga.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sessao, METODOS } from '../engine/sessao.js';
import { novoJogador, normalizar, periodoDoJogo } from '../engine/jogador.js';
import { criar, atributos, ganharXp, nivelDeEvoluir } from '../engine/criatura.js';
import { criarBatalha, resolverTurno, acaoIA, ativo, multElemento } from '../engine/combate.js';
import { criarRng } from '../engine/rng.js';
import { XP, INICIANTE, NIVEL_MAX } from '../content/regras.js';
import { ESPECIES, tiposDe, especiesDaIlha } from '../content/especies.js';
import { HABILIDADES } from '../content/habilidades.js';
import { REGIOES } from '../content/regioes.js';
import { ENCONTROS } from '../content/encontros.js';
import { PRINCIPAIS, principalAtual, MISSAO } from '../content/missoes.js';
import { MARCOS_BESTIARIO } from '../content/bestiario.js';
import { GUIA, TUTORIAL, TUTORIAL_BICHOS } from '../content/guia.js';
import { ITENS } from '../content/itens.js';
import { MIGRA, VERSAO } from '../client/gravacao.js';

const T0 = 1798000000000;
const sessao = (semente = 1, j = normalizar(novoJogador()), t = T0) => new Sessao(j, criarRng(semente), { agora: () => t });
// 1.16: um instante de cada período do dia (manhã, tarde, noite), a partir de T0
const NO_PERIODO = [0, 1, 2].map(p => { let t = T0; while (periodoDoJogo(t) !== p) t += 60000; return t; });
const leva = (a, b) => Math.max(...tiposDe(a).map(t => multElemento(t, tiposDe(b)))) > 1;   // a espécie a tem vantagem de tipo sobre a b?
// joga a batalha aberta até o fim com o melhor golpe disponível; devolve o último resultado
function lutar(s, escolha) {
  let r; for (let i = 0; i < 80; i++) {
    const B = s.b.s, eu = ativo(B, 0);
    if (B.pendente.includes(0)) { r = s.chamar('substituir', [B.lados[0].time.findIndex(m => m.hp > 0)]); continue; }
    const a = escolha ? escolha(s) : { t: 'hab', id: eu.hab.filter(h => HABILIDADES[h].custo <= eu.b.en && HABILIDADES[h].tipo !== 'suporte').sort((x, y) => HABILIDADES[y].poder - HABILIDADES[x].poder)[0] || eu.hab[0] };
    r = s.chamar('turno', [a]); assert.ok(r.ok, r.motivo); if (r.fim) return r;
  }
  throw new Error('a batalha não terminou');
}







test('conta antiga: quem já tem criatura nunca refaz o tutorial e não perde nada; a conta sem criatura recebe a oferta', () => {
  const velha = { time: [criar('mulbi', 12)], armazem: [criar('plibo', 5, { shiny: true })], caixotas: 777, itens: { caixa_comum: 3, pocao: 2 }, pagas: ['b1'], bestiario: { mulbi: { 0: 1 }, plibo: { '0s': 1 } }, vistos: { nubru: 1 }, vencidos: { taiany: 1 }, baus: { b_campo1: 1 }, descobertas: { vila: 1, campo: 1 }, conquistas: { primeiro: 5 }, cont: { vitorias: 9, capturas: 4 }, missoes: { ativas: { agua_do_tonho: { n: 2, dia: 3 } }, feitas: { plumin_da_nina: 4 } } };
  const antes = JSON.parse(JSON.stringify(velha)), j = normalizar(JSON.parse(JSON.stringify(velha)));
  const jv = semIdentidade(j); for (const k in antes) if (k !== 'missoes') assert.deepEqual(jv[k], antes[k], k + ' mudou');
  assert.deepEqual(j.missoes.ativas, antes.missoes.ativas); assert.deepEqual(j.missoes.feitas, antes.missoes.feitas); assert.equal(j.missoes.segue, null);
  assert.deepEqual(j.tutorial, { passo: 'fim', feito: true, antiga: true }); assert.deepEqual(j.capturas, {}); assert.equal(j.capturasParcial, true); assert.deepEqual(j.premiosBest, {});
  assert.equal(j.itens.pocao, 2, 'o kit novo não é dado a conta antiga');
  const s = new Sessao(j, criarRng(2), { agora: () => T0 }); assert.equal(s.chamar('tutorial', ['treino']).ok, false); assert.equal(s.chamar('tutorial', ['pular']).ok, true); assert.equal(j.caixotas, 777, 'e não ganha o prêmio do tutorial de graça');
  assert.ok(s.chamar('mundoVivo', [80, 90]).ok); assert.ok(s.chamar('missoes', []).ok);
  // normalizar de novo não mexe em nada (a conta é lida a cada entrada)
  const copia = JSON.stringify(j); normalizar(j); assert.equal(JSON.stringify(j), copia);
  const vazia = normalizar({ time: [], armazem: [], caixotas: 0, itens: { caixa_comum: 5 }, pagas: [], bestiario: {} }); assert.deepEqual(vazia.tutorial, { passo: 'oferta', feito: false }); assert.equal(vazia.capturasParcial, false);
  // gravação local: a v5 sobe para a v6 sem perder nada
  assert.ok(VERSAO >= 6); let d = { v: 5, jogador: JSON.parse(JSON.stringify(velha)), eu: { x: 3, y: 4 }, tempoJogo: 99 }; while (d.v < VERSAO) d = MIGRA[d.v](d);
  assert.equal(d.v, VERSAO); assert.equal(d.jogador.caixotas, 777); assert.equal(d.jogador.tutorial.feito, true); assert.deepEqual(d.eu, { x: 3, y: 4 }); assert.equal(d.tempoJogo, 99);
  d = { v: 1, jogador: { time: [criar('mulbi', 3)], armazem: [], caixotas: 5, itens: {}, pagas: [], bestiario: {} } }; while (d.v < VERSAO) d = MIGRA[d.v](d); assert.equal(d.v, VERSAO); assert.equal(d.jogador.tutorial.feito, true);
});

test('volta atrás: a gravação da 1.12 ainda abre no código da 1.11.1 (campos novos são ignorados, nada some)', async () => {
  const s = sessao(21); s.chamar('tutorial', ['aceitar']); s.chamar('escolherInicial', ['mulbi']); s.chamar('entrarRegiao', ['campo']);
  const f = s.chamar('selvagens', [1]).lista[0]; s.chamar('encontrar', [f.id]); lutar(s);
  const gravada = JSON.parse(JSON.stringify(s.j));
  // o normalizar da 1.11.1 só completava campos que faltavam: refeito aqui, tal como era
  const antigo = j => { for (const k of ['time', 'armazem', 'pagas']) if (j[k] == null) j[k] = []; if (typeof j.missoes !== 'object' || !j.missoes.ativas || !j.missoes.feitas) j.missoes = { ativas: {}, feitas: {} }; return j; };
  const lida = antigo(JSON.parse(JSON.stringify(gravada)));
  assert.deepEqual(lida.time, gravada.time); assert.equal(lida.caixotas, gravada.caixotas); assert.deepEqual(lida.itens, gravada.itens); assert.deepEqual(lida.bestiario, gravada.bestiario); assert.deepEqual(lida.missoes.ativas, gravada.missoes.ativas);
});




