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

test('começo: a conta nova recebe 5 pilhas e 3 poções; os três primeiros níveis custam menos e a curva depois é a de sempre', () => {
  const j = novoJogador(); assert.equal(j.itens.caixa_comum, 5); assert.equal(j.itens.pocao, 3);
  assert.deepEqual([1, 2, 3].map(XP.paraSubir), [24, 40, 58]); for (let lv = 4; lv <= 8; lv++) assert.equal(XP.paraSubir(lv), 30 + lv * 14);
  // 1.16: do nível 9 em diante a curva cresce mais depressa (o nível 60 é longe), e nunca fica abaixo da antiga
  for (let lv = 9; lv <= NIVEL_MAX; lv++) assert.ok(XP.paraSubir(lv) > 30 + lv * 14, 'nível ' + lv); assert.ok(XP.paraSubir(30) < 2 * (30 + 30 * 14) + 300 && XP.paraSubir(59) > 3000);
  for (let lv = 1; lv < NIVEL_MAX; lv++) assert.ok(XP.paraSubir(lv + 1) > XP.paraSubir(lv), 'a curva só sobe');
  const m = criar('lumis', 1); ganharXp(m, XP.ganho(1)); assert.equal(m.lv, 1); ganharXp(m, XP.ganho(1)); assert.equal(m.lv, 2, 'duas vitórias contra nível 1 dão o nível 2');
});

test('berço dos Campos: com o inicial no nível 1 os selvagens vêm no nível 1 ou 2, e quem leva vantagem sobre ele aparece menos', () => {
  const campo = REGIOES.find(r => r.id === 'campo'); assert.equal(campo.inicial, true); assert.deepEqual(REGIOES.filter(r => r.inicial).map(r => r.id), ['campo', 'praia'], 'cada ilha tem o seu berço');
  let medidos = 0;
  for (const sp of ['cristil', 'lumis', 'cascal']) for (const per of [0, 1, 2]) {
    const s = sessao(7, undefined, NO_PERIODO[per]); s.chamar('escolherInicial', [sp]); s.chamar('entrarRegiao', ['campo']); const niveis = new Set(); let n = 0, contras = 0;
    for (let i = 0; i < 120; i++) for (const f of s.chamar('selvagens', [6]).lista) { niveis.add(f.lv); n++; assert.equal(ESPECIES[f.sp].periodo, per, f.sp + ' fora do período'); if (leva(f.sp, sp)) contras++; }
    assert.deepEqual([...niveis].sort(), [1, 2], sp);
    const tab = ENCONTROS.campo.filter(([e]) => ESPECIES[e].periodo === per), alta = s.chamar('mundoVivo', [1, 1]).emAlta.campo, w = ([e, p]) => p * (e === alta ? 3 : 1);
    const peso = tab.reduce((a, x) => a + (leva(x[0], sp) ? w(x) : 0), 0) / tab.reduce((a, x) => a + w(x), 0);
    if (peso > 0) { medidos++; assert.ok(contras / n < peso * 0.6, `${sp}, período ${per}: ${(contras / n).toFixed(2)} contra ${peso.toFixed(2)} sem o berço`); } else assert.equal(contras, 0);
  }
  assert.ok(medidos >= 3, 'o berço foi medido em pelo menos três combinações de inicial e período');
  // o teto acompanha o jogador e some no nível 4; fora dos Campos nada muda
  const s = sessao(9); s.chamar('escolherInicial', ['cascal']); s.chamar('entrarRegiao', ['campo']);
  const max = () => { let m = 0; for (let i = 0; i < 80; i++) for (const f of s.chamar('selvagens', [6]).lista) m = Math.max(m, f.lv); return m; };
  s.j.time[0].lv = 2; assert.equal(max(), 3); s.j.time[0].lv = 3; assert.equal(max(), 4); s.j.time[0].lv = 4; assert.equal(max(), 5); s.j.time[0].lv = 20; assert.equal(max(), 5);
  s.j.time[0].lv = 1; s.chamar('entrarRegiao', ['bosque']); const lvs = new Set(); for (let i = 0; i < 60; i++) for (const f of s.chamar('selvagens', [6]).lista) lvs.add(f.lv); assert.equal(Math.min(...lvs), 4); assert.equal(Math.max(...lvs), 9);
});

test('filhote manso: selvagem de nível 1 ou 2 no berço quase sempre usa só o golpe básico; fora dele a IA é a de sempre', () => {
  const s = sessao(3); s.chamar('escolherInicial', ['lumis']); s.chamar('entrarRegiao', ['campo']);
  const f = s.chamar('selvagens', [6]).lista[0]; assert.ok(s.chamar('encontrar', [f.id]).ok); assert.equal(s.b.ia, -1);
  const rng = criarRng(5), b = criarBatalha('selvagem', [criar('lumis', 5)], [criar('plumin', 2)]); ativo(b, 1).b.en = 10; let basicos = 0;
  for (let i = 0; i < 400; i++) if (HABILIDADES[acaoIA(b, 1, rng, -1).id].custo === 0) basicos++;
  assert.ok(basicos > 400 * 0.8 && basicos < 400, `${basicos} de 400`);
  const forte = sessao(4); forte.chamar('escolherInicial', ['lumis']); forte.j.time[0].lv = 12; forte.chamar('entrarRegiao', ['campo']);
  const g = forte.chamar('selvagens', [6]).lista[0]; forte.chamar('encontrar', [g.id]); assert.equal(forte.b.ia, 0);
});

test('balanço do começo: no nível 1, cada inicial vence a grande maioria dos encontros do berço; depois do berço os Campos continua exigindo', () => {
  // 1.16: vale para quem começa de manhã, de tarde ou de noite; à noite os Campos é um pouco mais bravo (os de Sombra batem forte), mas o inicial ainda vence três em cada quatro
  for (const sp of ['lumis', 'cascal', 'cristil']) for (const per of [0, 1, 2]) {
    let v = 0, n = 0;
    for (let k = 0; k < 150; k++) {
      const s = sessao(100 + k, undefined, NO_PERIODO[per]); s.chamar('escolherInicial', [sp]); s.chamar('entrarRegiao', ['campo']);
      const f = s.chamar('selvagens', [1]).lista[0]; s.chamar('encontrar', [f.id]); n++; if (lutar(s).fim.tipo === 'vitoria') v++;
    }
    assert.ok(v / n >= (per === 2 ? 0.74 : 0.78), `${sp}, período ${per}: venceu ${v} de ${n}`);
  }
  // sem o berço (nível 4 do jogador contra nível 5 em desvantagem) ainda se perde: o resto do jogo não ficou fácil
  let derrotas = 0; for (let k = 0; k < 60; k++) { const rng = criarRng(k + 1), b = criarBatalha('selvagem', [criar('cristil', 4)], [criar('galim', 5)]); while (!b.fim) resolverTurno(b, [{ t: 'hab', id: 'estilhaco' }, acaoIA(b, 1, rng, 0)], rng); if (b.fim.vencedor === 1) derrotas++; }
  assert.ok(derrotas > 30, `${derrotas} derrotas em 60`);
});

test('tutorial: oferta → Anselma → treino → captura → cura → fim, com o prêmio pago uma vez só', () => {
  const s = sessao(11), j = s.j; assert.deepEqual(j.tutorial, { passo: 'oferta', feito: false });
  assert.equal(s.chamar('tutorial', ['treino']).ok, false, 'sem criatura não há treino');
  assert.ok(s.chamar('tutorial', ['aceitar']).ok); assert.equal(j.tutorial.passo, 'jean');
  assert.ok(s.chamar('escolherInicial', ['lumis']).ok); assert.equal(j.tutorial.passo, 'treino');
  assert.equal(s.chamar('tutorial', ['captura']).ok, false, 'a ordem é do servidor');
  // treino: contra o elemento que o inicial vence, fraco e manso
  const a = s.chamar('tutorial', ['treino']); assert.ok(a.ok, a.motivo); assert.equal(a.b.tutorial, 'treino'); assert.equal(a.b.nome, 'Anselma');
  const rival = ativo(s.b.s, 1); assert.equal(rival.sp, TUTORIAL_BICHOS.fogo.treino); assert.equal(ESPECIES[rival.sp].el, 'planta'); assert.ok(leva('lumis', rival.sp), 'o treino é contra quem o inicial vence'); assert.ok(atributos(rival).hp < atributos(criar(rival.sp, 1)).hp);
  const antes = j.caixotas, f1 = lutar(s).fim; assert.equal(f1.tipo, 'vitoria'); assert.equal(f1.tutorial, 'captura'); assert.equal(j.tutorial.passo, 'captura');
  assert.ok(j.time[0].xp > 0 || j.time[0].lv > 1, 'o treino dá experiência de verdade');
  assert.equal(s.chamar('tutorial', ['treino']).ok, false);
  // captura: selvagem cansado, a pilha sempre fecha, e ele cobre a fraqueza do inicial (Fogo teme Água → Ar)
  const caixas = j.itens.caixa_comum, c = s.chamar('tutorial', ['captura']); assert.ok(c.ok, c.motivo); const alvo = ativo(s.b.s, 1);
  assert.equal(ESPECIES[alvo.sp].el, 'vento'); assert.ok(alvo.hp < atributos(alvo).hp * 0.5);
  const f2 = s.chamar('turno', [{ t: 'caixa', tipo: 'comum' }]); assert.equal(f2.captura.ok, true); assert.equal(f2.fim.tipo, 'captura'); assert.equal(j.itens.caixa_comum, caixas - 1);
  assert.equal(j.time.length, 2); assert.equal(j.time[1].chefe, undefined); assert.equal(j.tutorial.passo, 'cura'); assert.equal(j.capturas[alvo.sp], 1);
  // cura: só conclui com o time inteiro
  assert.equal(s.chamar('tutorial', ['concluir']).ok, false); assert.equal(s.chamar('curar', []).ok, false, '1.19: na praça não há mais cura'); s.chamar('entrarSala', ['enfermaria']); assert.ok(s.chamar('curar', []).tudo);
  const moedas = j.caixotas, fim = s.chamar('tutorial', ['concluir']); assert.ok(fim.ok, fim.motivo); assert.equal(j.tutorial.feito, true); assert.equal(j.tutorial.passo, 'fim');
  assert.equal(j.caixotas, moedas + INICIANTE.premio.caixotas); assert.equal(s.chamar('tutorial', ['concluir']).ok, false); assert.equal(j.caixotas, moedas + INICIANTE.premio.caixotas);
  assert.equal(s.chamar('tutorial', ['pular']).ok, true); assert.equal(j.caixotas, moedas + INICIANTE.premio.caixotas, 'pular depois de terminar não paga de novo');
});

test('tutorial: dá para pular na hora (mesmo prêmio), perder o treino não tira ninguém do lugar, e cada inicial tem o seu par', () => {
  const s = sessao(12), j = s.j, m0 = j.caixotas; const r = s.chamar('tutorial', ['pular']); assert.ok(r.ok); assert.equal(j.tutorial.feito, true); assert.equal(j.tutorial.pulou, true);
  assert.equal(j.caixotas, m0 + INICIANTE.premio.caixotas); assert.equal(s.chamar('tutorial', ['aceitar']).ok, false);
  assert.ok(s.chamar('escolherInicial', ['cristil']).ok); assert.equal(j.tutorial.passo, 'fim', 'escolher o inicial não reabre o tutorial');
  for (const sp of ['lumis', 'cascal', 'cristil']) {
    const el = ESPECIES[sp].el, b = TUTORIAL_BICHOS[el]; assert.ok(ESPECIES[b.treino] && ESPECIES[b.captura]);
    assert.ok(leva(sp, b.treino), `${sp}: o treino é contra quem ele vence`); assert.ok(!leva(b.treino, sp), sp);
    assert.notEqual(b.captura, b.treino); assert.ok(!leva(b.captura, sp), `${sp}: o primeiro capturado não leva vantagem sobre o inicial`); assert.notEqual(ESPECIES[b.captura].el, el, `${sp}: o capturado traz um tipo novo para o time`);
  }
  const t = sessao(13); t.chamar('tutorial', ['aceitar']); t.chamar('escolherInicial', ['cascal']); t.chamar('entrarSala', ['laboratorio']); t.chamar('tutorial', ['treino']);
  const f = t.chamar('turno', [{ t: 'desistir' }]).fim; assert.equal(f.tipo, 'desistiu'); assert.equal(t.j.tutorial.passo, 'treino'); assert.equal(t.j.sala, 'laboratorio');
  t.chamar('tutorial', ['treino']); t.j.time[0].hp = 1; ativo(t.b.s, 1).chefe = { vida: 9, forca: 9 }; ativo(t.b.s, 1).hp = 500;
  let d; for (let i = 0; i < 30 && !d; i++) { const x = t.chamar('turno', [{ t: 'hab', id: t.j.time[0].hab[0] }]); if (x.fim) d = x.fim; }
  assert.equal(d.tipo, 'derrota'); assert.equal(t.j.sala, 'laboratorio', 'perder o treino não manda para a praça'); assert.equal(t.j.tutorial.passo, 'treino'); assert.equal(t.j.time[0].hp, atributos(t.j.time[0]).hp);
});

test('conta antiga: quem já tem criatura nunca refaz o tutorial e não perde nada; a conta sem criatura recebe a oferta', () => {
  const velha = { time: [criar('lumis', 12)], armazem: [criar('gotal', 5, { shiny: true })], caixotas: 777, itens: { caixa_comum: 3, pocao: 2 }, pagas: ['b1'], bestiario: { lumis: { 0: 1 }, gotal: { '0s': 1 } }, vistos: { brotto: 1 }, vencidos: { taiany: 1 }, baus: { b_campo1: 1 }, descobertas: { vila: 1, campo: 1 }, conquistas: { primeiro: 5 }, cont: { vitorias: 9, capturas: 4 }, missoes: { ativas: { agua_do_tonho: { n: 2, dia: 3 } }, feitas: { plumin_da_nina: 4 } } };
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
  d = { v: 1, jogador: { time: [criar('lumis', 3)], armazem: [], caixotas: 5, itens: {}, pagas: [], bestiario: {} } }; while (d.v < VERSAO) d = MIGRA[d.v](d); assert.equal(d.v, VERSAO); assert.equal(d.jogador.tutorial.feito, true);
});

test('volta atrás: a gravação da 1.12 ainda abre no código da 1.11.1 (campos novos são ignorados, nada some)', async () => {
  const s = sessao(21); s.chamar('tutorial', ['aceitar']); s.chamar('escolherInicial', ['lumis']); s.chamar('entrarRegiao', ['campo']);
  const f = s.chamar('selvagens', [1]).lista[0]; s.chamar('encontrar', [f.id]); lutar(s);
  const gravada = JSON.parse(JSON.stringify(s.j));
  // o normalizar da 1.11.1 só completava campos que faltavam: refeito aqui, tal como era
  const antigo = j => { for (const k of ['time', 'armazem', 'pagas']) if (j[k] == null) j[k] = []; if (typeof j.missoes !== 'object' || !j.missoes.ativas || !j.missoes.feitas) j.missoes = { ativas: {}, feitas: {} }; return j; };
  const lida = antigo(JSON.parse(JSON.stringify(gravada)));
  assert.deepEqual(lida.time, gravada.time); assert.equal(lida.caixotas, gravada.caixotas); assert.deepEqual(lida.itens, gravada.itens); assert.deepEqual(lida.bestiario, gravada.bestiario); assert.deepEqual(lida.missoes.ativas, gravada.missoes.ativas);
});

test('diário: as principais seguem a ordem da história; só a de agora e as feitas têm nome; dá para acompanhar uma no HUD', () => {
  const s = sessao(31), j = s.j; assert.equal(principalAtual(j).id, 'p_inicial');
  s.chamar('escolherInicial', ['lumis']); assert.equal(principalAtual(j).id, 'p_especies'); assert.deepEqual(PRINCIPAIS[1].progresso(j), [1, 3]);
  j.bestiario.brotto = { 0: 1 }; j.bestiario.gotal = { 0: 1 }; assert.equal(principalAtual(j).id, 'p_taiany');
  for (const d of ['taiany', 'guilherme', 'vitoria']) j.vencidos[d] = 1; assert.equal(principalAtual(j).id, 'p_joao'); j.vencidos.joao = 1; assert.equal(principalAtual(j).id, 'p_bestiario', 'depois do Heitor a história segue: completar o luminário da ilha');
  // 1.16: a história continua na Ilha do Vitral e só termina com a Selene vencida
  assert.deepEqual(PRINCIPAIS.map(p => p.id), ['p_inicial', 'p_especies', 'p_taiany', 'p_guilherme', 'p_vitoria', 'p_joao', 'p_bestiario', 'p_embarque', 'p_ravi', 'p_marina', 'p_otto', 'p_helena', 'p_guilherme_arca']);
  for (const sp of especiesDaIlha(1)) j.bestiario[sp] = { 0: 1 }; assert.equal(principalAtual(j).id, 'p_embarque'); j.viagens.ilha2 = 1; j.descobertas.porto_arca = 1; assert.equal(principalAtual(j).id, 'p_ravi');
  for (const d of ['ravi', 'marina', 'otto']) j.vencidos[d] = 1; assert.equal(principalAtual(j).id, 'p_helena'); j.vencidos.helena = 1; assert.equal(principalAtual(j).id, 'p_guilherme_arca'); j.vencidos.guilherme_arca = 1; assert.equal(principalAtual(j), null);
  for (const M of PRINCIPAIS) { assert.ok(M.titulo && M.desc && M.npc && REGIOES.some(r => r.id === M.regiao)); assert.equal(typeof M.feita(j), 'boolean'); }
  assert.ok(METODOS.includes('seguirMissao'));
  assert.ok(s.chamar('seguirMissao', ['p_joao']).ok); assert.equal(j.missoes.segue, 'p_joao');
  assert.equal(s.chamar('seguirMissao', ['agua_do_tonho']).ok, false, 'missão de morador só depois de aceita'); assert.equal(s.chamar('seguirMissao', ['nao_existe']).ok, false);
  s.chamar('aceitarMissao', ['agua_do_tonho']); assert.ok(s.chamar('seguirMissao', ['agua_do_tonho']).ok); assert.equal(j.missoes.segue, 'agua_do_tonho');
  assert.ok(s.chamar('seguirMissao', [null]).ok); assert.equal(j.missoes.segue, null);
  // o diário não entrega segredos: nenhuma principal fala de boss, fenda, Yurzo ou Cavaleiro
  for (const M of PRINCIPAIS) assert.doesNotMatch(M.titulo + M.desc, /boss|fenda|Yurzo|Cavaleiro|ba[uú]/i);
});

test('luminário: marcos de completude pagam uma vez, só quando alcançados; captura conta por espécie', () => {
  const s = sessao(41), j = s.j; s.chamar('escolherInicial', ['lumis']);
  assert.deepEqual(MARCOS_BESTIARIO.map(m => m.n), [3, 6, 12, 18, 24, 36, 48, 60, 75, 90]); for (let i = 1; i < MARCOS_BESTIARIO.length; i++) assert.ok(MARCOS_BESTIARIO[i].premio.caixotas > MARCOS_BESTIARIO[i - 1].premio.caixotas); for (const M of MARCOS_BESTIARIO) for (const k in M.premio.itens) assert.ok(ITENS[k], k);
  assert.equal(s.chamar('premioBestiario', [3]).ok, false); assert.equal(s.chamar('premioBestiario', [5]).ok, false);
  j.bestiario.brotto = { 0: 1 }; j.bestiario.gotal = { 0: 1 }; const m0 = j.caixotas, c0 = j.itens.caixa_comum;
  const r = s.chamar('premioBestiario', [3]); assert.ok(r.ok, r.motivo); assert.equal(j.caixotas, m0 + 60); assert.equal(j.itens.caixa_comum, c0 + 3); assert.ok(j.premiosBest[3]);
  assert.equal(s.chamar('premioBestiario', [3]).ok, false); assert.equal(j.caixotas, m0 + 60); assert.equal(s.chamar('premioBestiario', [6]).ok, false);
  s.chamar('entrarRegiao', ['campo']); const f = s.chamar('selvagens', [1]).lista[0]; s.chamar('encontrar', [f.id]); ativo(s.b.s, 1).hp = 1; j.itens.caixa_soberana = 30;
  let fim; for (let i = 0; i < 30 && !fim; i++) { const x = s.chamar('turno', [{ t: 'caixa', tipo: 'soberana' }]); if (x.fim) fim = x.fim; }
  assert.equal(fim.tipo, 'captura'); assert.equal(j.capturas[f.sp], 1); assert.equal(fim.resumo.capturado.sp, f.sp); assert.equal(typeof fim.resumo.capturado.novaEspecie, 'boolean');
});

test('resumo do fim de batalha: experiência por criatura (antes e depois), moedas, itens, evolução com atributos e regiões abertas', () => {
  const s = sessao(51), j = s.j; s.chamar('escolherInicial', ['lumis']); j.time.push(criar('gotal', 3)); s.chamar('entrarRegiao', ['campo']);
  const f = s.chamar('selvagens', [1]).lista[0]; s.chamar('encontrar', [f.id]); const m0 = j.caixotas, r = lutar(s).fim; assert.equal(r.tipo, 'vitoria');
  assert.equal(r.resumo.caixotas, j.caixotas - m0); assert.equal(r.resumo.xp.length, 2);
  const x = r.resumo.xp.find(q => q.id === j.time[0].id); assert.equal(x.lv0, 1); assert.equal(x.xp0, 0); assert.equal(x.lv1, j.time[0].lv); assert.equal(x.xp1, j.time[0].xp); assert.ok(x.q > 0);
  const reserva = r.resumo.xp.find(q => q.id === j.time[1].id); assert.ok(reserva.q > 0 && reserva.q < x.q, 'quem ficou na reserva ganha menos');
  assert.ok(Array.isArray(r.linhas) && r.linhas.length, 'as linhas de texto continuam vindo (cliente antigo)');
  // evolução dentro da batalha traz os atributos de antes e de depois
  const e = sessao(52); e.chamar('escolherInicial', ['lumis']); const m = e.j.time[0]; m.lv = nivelDeEvoluir(m) - 1; m.xp = XP.paraSubir(m.lv) - 1; m.hp = atributos(m).hp; e.chamar('entrarRegiao', ['campo']);
  const g = e.chamar('selvagens', [1]).lista[0]; e.chamar('encontrar', [g.id]); const fe = lutar(e).fim; assert.equal(fe.resumo.evolucoes.length, 1);
  const ev = fe.resumo.evolucoes[0]; assert.equal(ev.para, 'Quibara'); assert.ok(ev.depois.hp > ev.antes.hp && ev.depois.mag > ev.antes.mag); assert.deepEqual(ev.novas, ['escudo_de_brasas']); assert.equal(ev.primeira, true);
  // mestre vencido pela primeira vez: o resumo diz o que abriu
  const d = sessao(53); d.j.time.push(criar('cristil', 30, { est: 2 })); d.chamar('desafiar', ['taiany']); const fd = lutar(d).fim; assert.equal(fd.tipo, 'vitoria'); assert.deepEqual(fd.resumo.liberou, ['Serra do Clarão']); assert.equal(fd.resumo.itens.caixa_arcana >= 1, true);
});

test('guia: os assuntos do tutorial ficam guardados para consulta, em frases curtas', () => {
  assert.deepEqual(GUIA.map(g => g.id), ['comeco', 'tela', 'unico', 'batalha', 'elementos', 'captura', 'cura', 'evolucao', 'companheiro', 'exploracao', 'rua', 'controles']);
  for (const g of GUIA) { assert.ok(g.titulo); for (const l of g.linhas) assert.ok(l.length <= 130, l); }
  for (const k of ['oferta', 'treino', 'aposTreino', 'captura', 'aposCaptura', 'fim', 'dicaTreino', 'dicaCaptura']) for (const l of TUTORIAL[k]) assert.ok(l.length <= 130, l);
  assert.ok(METODOS.includes('tutorial') && METODOS.includes('premioBestiario'));
});
