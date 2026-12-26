// 1.16.0: períodos do dia, lendários (três por ilha, um por período), híbridos e quadros de caminhada.
import { vidaDeAntes } from './_antiga.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sessao } from '../engine/sessao.js';
import { novoJogador, normalizar, periodoDoJogo, periodoDe } from '../engine/jogador.js';
import { criar, tipos, atributos, ganharXp, nivelDeEvoluir } from '../engine/criatura.js';
import { ENCONTROS, ESTAGIO_SELVAGEM } from '../content/encontros.js';
import { REGIOES } from '../content/regioes.js';
import { multElemento } from '../engine/combate.js';
import { criarRng } from '../engine/rng.js';
import { ESPECIES, LENDARIOS, tiposDe, ilhaDe } from '../content/especies.js';
import { LENDARIO, PERIODOS, MULT, NIVEL_MAX, VETERANO, XP } from '../content/regras.js';
import { VISTAS_DADOS } from '../client/sprites/vistas-dados.js';

const MIN = 60000, DIA = 86400000, T0 = 1.8e12;
const noPeriodo = (p, de = T0) => { let t = de; while (periodoDoJogo(t) !== p) t += MIN; return t; };
const campeao = (mapa = 'ilha1') => { const j = normalizar(novoJogador()); j.time = [criar('lumis', 30, { est: 2 }), criar('gotal', 30, { est: 2 })]; j.vencidos = { taiany: 1, guilherme: 1, vitoria: 1, joao: 1, ravi: 1, marina: 1, otto: 1, helena: 1 }; j.mapa = mapa; return j; };

test('períodos: o dia do jogo tem três períodos iguais de oito horas, e cada um dura oito minutos de relógio', () => {
  assert.deepEqual(PERIODOS.nomes, ['Manhã', 'Tarde', 'Noite']); assert.equal(PERIODOS.horas.length, 3);
  const conta = [0, 0, 0]; for (let k = 0; k < 24 * 60; k++) conta[periodoDe(k / (24 * 60))]++; for (const c of conta) assert.ok(Math.abs(c - 480) <= 1, 'cada período tem oito das 24 horas: ' + conta);
  let t = noPeriodo(0), trocas = 0, ultimo = 0; const dura = []; let ini = t;
  for (let k = 0; k < 24 * 60 + 2; k++, t += 1000) { const p = periodoDoJogo(t); if (p !== ultimo) { dura.push(t - ini); ini = t; ultimo = p; trocas++; } }
  assert.ok(trocas >= 2); for (const d of dura.slice(1)) assert.ok(Math.abs(d - 8 * MIN) <= 1000, 'período de ' + d / MIN + ' min');
});

test('lendários: cada um só aparece na região dele, no período dele, e só para quem venceu o campeão da ilha', () => {
  assert.equal(LENDARIOS.length, 6);
  for (const sp of LENDARIOS) {
    const L = LENDARIO[sp], mapa = L.mapa; assert.equal('ilha' + ilhaDe(sp), mapa, sp); assert.equal(L.nivel, mapa === 'ilha1' ? LENDARIO.cervalva.nivel : LENDARIO.lobreu.nivel);
    for (const per of [0, 1, 2]) {
      const t = noPeriodo(per), s = new Sessao(campeao(mapa), criarRng(3), { agora: () => t }); s.chamar('entrarRegiao', [L.regiao]);
      const v = s.chamar('mundoVivo', [1, 1]), aqui = v.lendario || null;
      if (per === L.periodo) { assert.ok(aqui && aqui.sp === sp, `${sp} devia estar ${PERIODOS.quando[per]}`); assert.equal(aqui.regiao, L.regiao); }
      else assert.ok(!aqui || aqui.sp !== sp, `${sp} apareceu fora do período dele`);
      const r = s.chamar('lendario', [sp]); assert.equal(r.ok, per === L.periodo, `${sp}, período ${per}: ${r.motivo || ''}`);
    }
    // sem a vitória sobre o campeão da ilha ele não aparece
    const j = campeao(mapa); delete j.vencidos[L.depois]; const s = new Sessao(j, criarRng(3), { agora: () => noPeriodo(L.periodo) }); s.chamar('entrarRegiao', [L.regiao]);
    assert.equal(s.chamar('lendario', [sp]).ok, false); assert.ok(!s.chamar('mundoVivo', [1, 1]).lendario);
  }
});

test('lendário: um encontro por dia; é o mais forte e o mais difícil de pôr na pilha; capturado, só volta depois de uma semana', () => {
  const sp = 'cervalva', L = LENDARIO[sp], rel = { t: noPeriodo(L.periodo) }, j = campeao('ilha1'), s = new Sessao(j, criarRng(9), { agora: () => rel.t });
  s.chamar('entrarRegiao', [L.regiao]); let r = s.chamar('lendario', [sp]); assert.ok(r.ok, r.motivo);
  const rival = s.b.s.lados[1].time[0]; assert.equal(rival.sp, sp); assert.equal(rival.lv, L.nivel); assert.equal(rival.est, 0); assert.deepEqual(rival.chefe, LENDARIO.chefe); assert.ok(LENDARIO.captura < 0.5 && LENDARIO.chefe.vida > 1.5);
  r = s.chamar('turno', [{ t: 'fugir' }]); for (let i = 0; i < 40 && s.b; i++) r = s.chamar('turno', [{ t: 'fugir' }]);
  assert.ok(!s.b, 'a batalha terminou'); assert.equal(s.chamar('lendario', [sp]).ok, false, 'fugiu: hoje ele não volta');
  rel.t = noPeriodo(L.periodo, rel.t + DIA); assert.ok(s.chamar('lendario', [sp]).ok, 'no dia seguinte, no período dele, está lá de novo');
  // capturado: some por LENDARIO.aposCaptura dias
  for (let i = 0; i < 40 && s.b; i++) s.chamar('turno', [{ t: 'fugir' }]); const dia = Math.floor(rel.t / DIA); j.lendarios[sp] = { dia, pego: dia, n: 1 };
  rel.t = noPeriodo(L.periodo, rel.t + (LENDARIO.aposCaptura - 1) * DIA); assert.equal(s.chamar('lendario', [sp]).ok, false, 'ainda não voltou');
  rel.t = noPeriodo(L.periodo, rel.t + 2 * DIA); assert.ok(s.chamar('lendario', [sp]).ok, 'depois de uma semana volta');
  for (const k of LENDARIOS) { assert.equal(ESPECIES[k].formas.length, 1); assert.ok(VISTAS_DADOS[k + ':0'][2], k + ': lendário tem versão prismático'); }
});

test('híbridos: o dano contra quem tem dois tipos é a média dos dois; a vantagem cheia vira meia e a fraqueza também', () => {
  const hibridos = Object.keys(ESPECIES).filter(k => ESPECIES[k].el2); assert.ok(hibridos.length >= 20, 'há híbridos nas duas ilhas: ' + hibridos.length);
  for (const i of [1, 2]) assert.ok(hibridos.filter(k => ilhaDe(k) === i).length >= 8, 'ilha ' + i);
  for (const k of hibridos) { assert.deepEqual(tiposDe(k), [ESPECIES[k].el, ESPECIES[k].el2]); assert.deepEqual(tipos(criar(k, 5)), tiposDe(k)); }
  const meio = (MULT.vantagem + MULT.neutro) / 2;
  assert.equal(multElemento('fogo', ['planta', 'fogo']), Math.round((MULT.vantagem + MULT.neutro) / 2 * 1000) / 1000);   // Dhoskel (planta/fogo) leva meia vantagem de Fogo
  assert.equal(multElemento('agua', ['pedra', 'fogo']), MULT.vantagem, 'Água vence os dois tipos do Ixro: vantagem cheia');
  assert.equal(multElemento('fogo', ['gelo', 'agua']), Math.round((MULT.vantagem + MULT.desvantagem) / 2 * 1000) / 1000, 'um tipo apanha, o outro resiste: fica no meio');
  assert.ok(meio > MULT.neutro && meio < MULT.vantagem); assert.equal(multElemento('fogo', ['planta']), MULT.vantagem); assert.equal(multElemento('fogo', 'planta'), MULT.vantagem);
});

// ---------- níveis, evolução por sorte e recomeço por ilha ----------
const sobe = (m, lv) => { while (m.lv < lv) ganharXp(m, XP.paraSubir(m.lv)); };

test('selvagens: até o nível 11 a primeira forma, do 12 ao 23 a segunda, do 24 ao 30 a terceira, nas duas ilhas; veteranos só depois do campeão da ilha', () => {
  assert.equal(NIVEL_MAX, 30); assert.deepEqual([1, 11, 12, 23, 24, 30].map(ESTAGIO_SELVAGEM), [0, 0, 1, 1, 2, 2]);
  for (const mapa of ['ilha1', 'ilha2']) for (const campeao of [false, true]) {
    let fichas = 0, veteranos = 0;
    for (const R of REGIOES.filter(r => (r.mapa || 'ilha1') === mapa && r.niveis && ENCONTROS[r.id])) for (let k = 0; k < 12; k++) {
      const j = normalizar(novoJogador()); j.mapa = mapa; j.time = [criar(mapa === 'ilha1' ? 'lumis' : 'soquim', 30, { est: 2 })]; j.tutorial = { passo: 'fim', feito: true };
      j.vencidos = { taiany: 1, guilherme: 1, vitoria: 1, ravi: 1, marina: 1, otto: 1, ...(campeao ? { joao: 1, helena: 1 } : mapa === 'ilha2' ? { joao: 1 } : {}) };
      const s = new Sessao(j, criarRng(40 + k), { agora: () => noPeriodo(k % 3) }); if (!s.chamar('entrarRegiao', [R.id]).ok) continue;
      for (const f of s.chamar('selvagens', [8]).lista) {
        fichas++; assert.ok(f.lv >= 1 && f.lv <= NIVEL_MAX, `${R.id}: nível ${f.lv}`); assert.equal(f.est, Math.min(ESTAGIO_SELVAGEM(f.lv), ESPECIES[f.sp].formas.length - 1), `${R.id}: ${f.sp} nv ${f.lv} na forma ${f.est + 1}`);
        if (f.veterano) { veteranos++; assert.ok(f.lv >= VETERANO.niveis[0] && f.lv <= VETERANO.niveis[1]); assert.equal(f.est, 2); } else assert.ok(f.lv >= R.niveis[0] && f.lv <= R.niveis[1], `${R.id}: nível ${f.lv} fora da região`);
      }
    }
    assert.ok(fichas > 300, mapa + ': ' + fichas); assert.equal(veteranos > 0, campeao, `${mapa}, campeão ${campeao}: ${veteranos} veteranos`);
  }
  // as regiões das duas ilhas sobem na mesma escada, do 1 ao 30
  const escada = mapa => REGIOES.filter(r => (r.mapa || 'ilha1') === mapa && r.niveis).map(r => r.niveis); assert.deepEqual(escada('ilha2'), escada('ilha1'));
  for (const sp of LENDARIOS) assert.equal(LENDARIO[sp].nivel, NIVEL_MAX);
});

test('berço do Vitral: o inicial de nível 1 encontra filhotes de nível 1 ou 2, mais fracos; capturado, o filhote volta à força normal; depois do berço a praia é a de sempre', () => {
  const praia = REGIOES.find(r => r.id === 'praia'); assert.equal(praia.inicial, true); assert.ok(praia.berco.vida < 1 && praia.berco.forca < 1);
  const nova = (lv, semente) => { const j = normalizar(novoJogador()); j.mapa = 'ilha2'; j.tutorial = { passo: 'fim', feito: true }; j.vencidos = { taiany: 1, guilherme: 1, vitoria: 1, joao: 1 }; const s = new Sessao(j, criarRng(semente), { agora: () => T0 }); assert.ok(s.chamar('escolherInicial', ['picolim']).ok); j.time[0].lv = lv; j.time[0].hp = atributos(j.time[0]).hp; assert.ok(s.chamar('entrarRegiao', ['praia']).ok); return s; };
  for (let k = 0; k < 20; k++) {
    const s = nova(1, 70 + k), l = s.chamar('selvagens', [6]).lista; for (const f of l) assert.ok(f.lv <= 2, 'nível ' + f.lv);
    assert.ok(s.chamar('encontrar', [l[0].id]).ok); const rival = s.b.s.lados[1].time[0]; assert.deepEqual(rival.chefe, { vida: praia.berco.vida, forca: praia.berco.forca });
    const solto = criar(rival.sp, rival.lv); assert.ok(atributos(rival).hp < atributos(solto).hp && atributos(rival).atk <= atributos(solto).atk);
  }
  const s = nova(6, 99), l = s.chamar('selvagens', [8]).lista; assert.ok(l.some(f => f.lv > 2)); s.chamar('encontrar', [l[0].id]); assert.equal(s.b.s.lados[1].time[0].chefe, undefined, 'fora do berço o selvagem tem a força normal');
});

test('conta antiga (1.15): nada se perde com o teto 30, a evolução por sorte e o recomeço por ilha; quem já tinha evoluído continua evoluído', () => {
  // uma gravação como as de hoje no servidor: sem mapa, sem viagens, sem lendários e sem "guardados"; criaturas evoluídas pela regra antiga (10/20) e com treino e maestria
  const velha = JSON.parse(JSON.stringify(novoJogador())); for (const k of ['mapa', 'viagens', 'lendarios', 'guardados']) delete velha[k];
  const cria = (sp, lv, est, extra) => { const m = criar(sp, lv, { est }); for (const k of ['reg', 'pers', 'vinc', 'evos', 'bat', 'hoje', 'presente']) delete m[k]; return Object.assign(m, extra); };
  velha.time = [cria('lumis', 30, 2, { treino: 7 }), cria('gotal', 22, 2, { treino: 2 }), cria('brotto', 11, 1, { treino: 1 }), cria('plumin', 30, 0, { treino: 3, maestria: 120 })]; velha.armazem = [cria('nimbu', 16, 0, { treino: 9 }), cria('key', 21, 1, { shiny: true })];
  velha.caixotas = 4321; velha.itens = { caixa_comum: 7, pedra_fogo: 2, pocao: 4 }; velha.bestiario = { lumis: { 0: 1, 1: 1, 2: 1 }, gotal: { 0: 1 } }; velha.vencidos = { taiany: 2, guilherme: 1 }; velha.capturas = { gotal: 3 }; velha.explorados = {}; velha.tutorial = { passo: 'fim', feito: true };
  const antes = JSON.parse(JSON.stringify(velha)), j = normalizar(JSON.parse(JSON.stringify(velha)));
  assert.equal(j.mapa, 'ilha1'); assert.deepEqual(j.guardados, {}); assert.deepEqual(j.viagens, {}); assert.deepEqual(j.lendarios, {});
  for (const [lista, velhas] of [[j.time, antes.time], [j.armazem, antes.armazem]]) { assert.equal(lista.length, velhas.length); lista.forEach((m, i) => { for (const k of Object.keys(velhas[i])) if (k !== 'uni' && k !== 'sexo') assert.deepEqual(k === 'hp' ? vidaDeAntes(m) : m[k], velhas[i][k], `${m.sp}.${k}`); }); }
  for (const k of ['caixotas', 'itens', 'bestiario', 'vencidos', 'capturas']) assert.deepEqual(j[k], antes[k], k);
  assert.deepEqual(normalizar(JSON.parse(JSON.stringify(j))), j, 'normalizar duas vezes não muda nada');
  // quem evoluiu cedo pela regra antiga não volta atrás; quem ficou para trás evolui na primeira experiência que ganhar
  const [lumis, gotal, brotto, plumin] = j.time; ganharXp(gotal, 50); assert.equal(gotal.est, 2); ganharXp(brotto, 5); assert.equal(brotto.est, 1); assert.equal(lumis.est, 2);
  ganharXp(plumin, 1); assert.equal(plumin.est, 1); ganharXp(plumin, 1); assert.equal(plumin.est, 2); assert.equal(plumin.lv, 30);
  const nimbu = j.armazem[0], n = nivelDeEvoluir(nimbu); assert.ok(n >= 13 && n <= 24); sobe(nimbu, Math.max(nimbu.lv, n)); ganharXp(nimbu, 1); assert.equal(nimbu.est, 1);
  // a conta antiga abre uma sessão, anda e batalha como antes
  const s = new Sessao(j, criarRng(8), { agora: () => T0 }); assert.equal(s.m.id, 'ilha1'); assert.ok(s.chamar('entrarRegiao', ['campo']).ok); const f = s.chamar('selvagens', [2]).lista[0]; assert.ok(s.chamar('encontrar', [f.id]).ok);
});

test('guardados nunca se perdem: gravação com criaturas guardados numa ilha que não existe, ou na ilha onde o jogador está, devolve tudo ao armazém', () => {
  const j = novoJogador(); j.time = [criar('lumis', 5)]; j.guardados = { ilha9: { time: [criar('gotal', 9)], armazem: [criar('brotto', 4)] }, ilha1: { time: [criar('nimbu', 3)], armazem: [] }, ilha2: { time: [criar('soquim', 8)], armazem: [] } };
  normalizar(j); assert.deepEqual(Object.keys(j.guardados), ['ilha2']); assert.deepEqual(j.armazem.map(m => m.sp).sort(), ['brotto', 'gotal', 'nimbu']); assert.ok(j.guardados.ilha2.time[0].pers, 'os guardados também recebem os campos novos');
});
