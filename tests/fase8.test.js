// Fase 8 da grande atualização: mundo vivo. Clima por região (decidido pela Sessao), missões dos moradores (aceitas, contadas e pagas pela Sessao),
// grama que mexe, pegadas, reflexo e o líder que segue (só enfeite). Gravação antiga continua abrindo.
import { semIdentidade } from './_antiga.js';
import test from 'node:test';
import { ELEMENTOS } from '../content/regras.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sessao, METODOS } from '../engine/sessao.js';
import { novoJogador, normalizar, periodoDoJogo } from '../engine/jogador.js';
import { criar } from '../engine/criatura.js';
import { criarRng } from '../engine/rng.js';
import { gerarMundo, CHAO } from '../engine/mundo.js';
import { climaAgora, climas, pesoNoClima } from '../engine/vivo.js';
import { CLIMA } from '../content/clima.js';
import { MISSOES, MISSAO, MAX_MISSOES_ATIVAS } from '../content/missoes.js';
import { MORADORES } from '../content/moradores.js';
import { ESPECIES } from '../content/especies.js';
import { ENCONTROS } from '../content/encontros.js';
import { REGIOES } from '../content/regioes.js';
import { MIGRA, VERSAO } from '../client/gravacao.js';
import { R, RASTRO, zerarRastros, moitaEm, pisar, passoRastros, inclina, temReflexo, duraPegada, novoSeguidor, passoSeguidor, ehAgua, mediaDeQuadros, modoLeve, LEVE_MS, LEVE_DURA } from '../client/mundo/rastros.js';
import { C, passoClima, zerarClima } from '../client/mundo/clima.js';

const MIN = 60000, T0 = 20500 * 86400000 + 5 * 3600000, m = gerarMundo();
const jogadorCom = (...bichos) => { const j = novoJogador(); j.time.push(...bichos); return j; };
// a primeira janela, a partir de `de`, em que a região está com o clima pedido
const janela = (regiao, tipo, de = T0, id = 'solo') => { for (let k = Math.floor(de / (CLIMA.janelaMin * MIN)) + 1; ; k++) { const t = k * CLIMA.janelaMin * MIN + 500; if (climaAgora(t, id, regiao) === tipo) return t; } };
const vencer = (s, sp, lv = 2) => { s.b = null; const r = s.abrir('selvagem', [criar(sp, lv)]); assert.ok(r.ok); s.b.s.lados[1].time[0].hp = 1; for (let i = 0; i < 30; i++) { const t = s.chamar('turno', [{ t: 'hab', id: s.j.time[0].hab[0] }]); assert.ok(t.ok, t.motivo); if (t.fim) return t.fim; if (s.b) { s.b.s.lados[1].time[0].hp = Math.min(1, s.b.s.lados[1].time[0].hp); s.j.time[0].hp = 999; } } throw new Error('a batalha não acabou'); };
const capturar = (s, sp) => { s.b = null; s.abrir('selvagem', [criar(sp, 1)]); s.b.s.lados[1].time[0].hp = 1; s.j.itens.caixa_comum = 99; for (let i = 0; i < 200; i++) { const t = s.chamar('turno', [{ t: 'caixa', tipo: 'comum' }]); assert.ok(t.ok, t.motivo); if (t.fim) return t.fim; s.j.time[0].hp = 999; } throw new Error('não capturou'); };

test('clima: cada região tem o seu, igual para todos no mesmo mundo, e muda de uma janela para a outra', () => {
  for (const r of Object.keys(CLIMA.chance)) { assert.ok(REGIOES.some(q => q.id === r), r); assert.ok(CLIMA.chance[r].reduce((a, e) => a + e[1], 0) < 0.75, 'sobra céu limpo em ' + r); for (const [tipo] of CLIMA.chance[r]) assert.ok(CLIMA.nome[tipo] && CLIMA.dica[tipo] && CLIMA.peso[tipo], tipo); }
  assert.equal(climaAgora(T0, 'solo', 'arena'), 'limpo'); assert.equal(climaAgora(T0, 'solo', 'nao_existe'), 'limpo');
  // a mesma hora e o mesmo mundo dão o mesmo céu; dentro da janela não muda
  for (const r of Object.keys(CLIMA.chance)) { const t = Math.floor(T0 / (CLIMA.janelaMin * MIN)) * CLIMA.janelaMin * MIN; assert.equal(climaAgora(t + 1, 'm1', r), climaAgora(t + CLIMA.janelaMin * MIN - 1, 'm1', r)); }
  // em 2000 janelas a proporção fica perto da tabela, e só sai clima da tabela da região
  const cont = {}; for (let k = 0; k < 2000; k++) for (const r of ['pico', 'campo', 'ruinas', 'vulcao']) { const c = climaAgora(T0 + k * CLIMA.janelaMin * MIN, 'solo', r); (cont[r] ||= {})[c] = (cont[r][c] || 0) + 1; }
  assert.ok(Math.abs(cont.pico.neve / 2000 - 0.5) < 0.05, 'neve no Pico em metade do tempo: ' + cont.pico.neve); assert.ok(!cont.pico.chuva && !cont.campo.neve && !cont.vulcao.chuva && !cont.vulcao.neve);
  assert.ok(Math.abs(cont.campo.chuva / 2000 - 0.24) < 0.04); assert.ok(Math.abs(cont.ruinas.nevoa / 2000 - 0.4) < 0.05);
  // mundos diferentes têm céus diferentes
  let dif = 0; for (let k = 0; k < 200; k++) if (climaAgora(T0 + k * CLIMA.janelaMin * MIN, 'a', 'pico') !== climaAgora(T0 + k * CLIMA.janelaMin * MIN, 'b', 'pico')) dif++; assert.ok(dif > 40, dif);
  assert.deepEqual(Object.keys(climas(T0, 'solo')).sort(), Object.keys(CLIMA.chance).sort());
});

test('clima: quem decide o que muda nos selvagens é a Sessao; chuva traz mais Água, névoa traz os tímidos, e nada some da região', () => {
  for (const tipo in CLIMA.peso) for (const sp in CLIMA.peso[tipo]) { assert.ok(ESPECIES[sp], sp); assert.ok(CLIMA.peso[tipo][sp] >= 0.5 && CLIMA.peso[tipo][sp] <= 2.5, 'muda um pouco: ' + sp); }
  assert.equal(pesoNoClima('limpo', 'gotal'), 1); assert.equal(pesoNoClima('chuva', 'gotal'), 2); assert.equal(pesoNoClima('chuva', 'brotto'), 1);
  const parte = (regiao, tipo, lista) => {
    const per = ESPECIES[lista[0]].periodo; let agora = T0; do agora = janela(regiao, tipo, agora); while (periodoDoJogo(agora) !== per);   // 1.16: cada espécie só anda solta no período dela
    const j = jogadorCom(criar('lumis', 30)); Object.assign(j.vencidos, { taiany: 1, guilherme: 1, vitoria: 1 });
    const s = new Sessao(j, criarRng(7), { agora: () => agora }); assert.ok(s.chamar('entrarRegiao', [regiao]).ok); assert.equal(s.chamar('mundoVivo', [1, 1]).clima[regiao], tipo);
    const cont = {}; let n = 0; for (let i = 0; i < 150; i++) for (const f of s.chamar('selvagens', [8]).lista) { cont[f.sp] = (cont[f.sp] || 0) + 1; n++; }
    return { parte: lista.reduce((a, sp) => a + (cont[sp] || 0), 0) / n, especies: Object.keys(cont) };
  };
  const seco = parte('campo', 'limpo', ['gotal']), chuva = parte('campo', 'chuva', ['gotal']);
  assert.ok(chuva.parte > seco.parte * 1.5 && chuva.parte > seco.parte + 0.03, `Plibo nos Campos: ${seco.parte.toFixed(2)} → ${chuva.parte.toFixed(2)}`);
  assert.ok(chuva.parte < 0.8, 'a chuva muda um pouco, não tudo'); for (const [sp] of ENCONTROS.campo) if (ESPECIES[sp].periodo === ESPECIES.gotal.periodo) assert.ok(chuva.especies.includes(sp), sp + ' continua aparecendo na chuva');
  const claro = parte('bosque', 'limpo', ['umbri']), nevoa = parte('bosque', 'nevoa', ['umbri']); assert.ok(nevoa.parte > claro.parte + 0.05, `${claro.parte} → ${nevoa.parte}`);
  const semNeve = parte('pico', 'limpo', ['nevim']), neve = parte('pico', 'neve', ['nevim']); assert.ok(neve.parte > semNeve.parte + 0.05, `${semNeve.parte} → ${neve.parte}`);
});

test('missões: o conteúdo fecha (morador existe, espécie existe, prêmio positivo, ordem sem laço)', () => {
  assert.ok(MISSOES.length >= 8); assert.equal(new Set(MISSOES.map(q => q.id)).size, MISSOES.length);
  for (const M of MISSOES) {
    assert.ok(MORADORES.some(p => p.id === M.de), M.id + ': morador'); assert.ok(M.premio >= 40 && M.premio <= (M.mapa === 'ilha2' ? 2500 : 250), M.id + ': prêmio'); if (M.mapa) assert.equal(MORADORES.find(p => p.id === M.de).mapa, M.mapa, M.id + ': a missão é da ilha de quem pede'); assert.ok(M.titulo && M.pedido && M.lembra && M.obrigado, M.id);
    if (M.tipo === 'trazer') { assert.ok(ESPECIES[M.sp], M.id); assert.ok(Object.values(ENCONTROS).some(t => t.some(e => e[0] === M.sp)), M.sp + ' aparece em alguma região'); assert.ok(M.titulo.includes(ESPECIES[M.sp].formas[0].nome), M.id + ': o título usa o nome de hoje'); }
    else if (M.tipo === 'vencer') { assert.ok(ELEMENTOS[M.el], M.id + ': tipo ' + M.el); assert.ok(M.n >= 2 && M.n <= 6); }
    else { assert.equal(M.tipo, 'capturar'); assert.ok(M.n >= 2 && M.n <= 6); }
    if (M.depois) { assert.ok(MISSAO[M.depois] && MISSAO[M.depois].de === M.de && !MISSAO[M.depois].depois, M.id + ': vem depois de outra da mesma pessoa'); }
    if (M.aberta) assert.ok(REGIOES.some(r => r.id === M.aberta));
  }
  for (const k of ['missoes', 'aceitarMissao', 'entregarMissao']) assert.ok(METODOS.includes(k), k + ' passa pela porta da Sessao');
});

test('missões: "traga um Plibo": só paga com o Plibo no time, uma vez só, e o Plibo continua do jogador', () => {
  const j = jogadorCom(criar('lumis', 5)), s = new Sessao(j, criarRng(3), { agora: () => T0 });
  const lista0 = s.chamar('missoes', []).lista; assert.ok(lista0.every(q => q.estado === 'nova')); assert.ok(lista0.some(q => q.id === 'gotal_da_zefa'));
  assert.ok(!lista0.some(q => q.id === 'lumaris_da_zefa'), 'a segunda da Alzira só depois da primeira'); assert.ok(!lista0.some(q => q.id === 'fogo_do_caio'), 'o Téo só pede com o Vulcão aberto');
  assert.equal(new Set(lista0.map(q => q.de)).size, lista0.length, 'um pedido por morador');
  assert.equal(s.chamar('entregarMissao', ['gotal_da_zefa']).ok, false, 'não aceita: não entrega');
  assert.ok(s.chamar('aceitarMissao', ['gotal_da_zefa']).ok); assert.equal(s.chamar('aceitarMissao', ['gotal_da_zefa']).ok, false, 'duas vezes não');
  assert.equal(s.chamar('missoes', []).lista.find(q => q.id === 'gotal_da_zefa').estado, 'ativa');
  const sem = s.chamar('entregarMissao', ['gotal_da_zefa']); assert.equal(sem.ok, false); assert.match(sem.motivo, /Plibo/); assert.equal(j.caixotas, 0);
  j.armazem.push(criar('gotal', 3)); assert.equal(s.chamar('entregarMissao', ['gotal_da_zefa']).ok, false, 'no armazém não vale: tem que levar no time');
  const g = j.armazem.pop(); j.time.push(g); assert.equal(s.chamar('missoes', []).lista.find(q => q.id === 'gotal_da_zefa').estado, 'pronta');
  const r = s.chamar('entregarMissao', ['gotal_da_zefa']); assert.ok(r.ok); assert.equal(r.premio, 60); assert.equal(j.caixotas, 60); assert.ok(j.time.includes(g), 'o Plibo fica'); assert.equal(j.cont.missoes, 1);
  const de_novo = s.chamar('entregarMissao', ['gotal_da_zefa']); assert.equal(de_novo.ok, false); assert.equal(j.caixotas, 60, 'paga uma vez só'); assert.equal(s.chamar('aceitarMissao', ['gotal_da_zefa']).ok, false, 'feita não volta');
  assert.equal(s.chamar('missoes', []).lista.find(q => q.de === 'zefa').id, 'lumaris_da_zefa', 'agora vem a segunda');
  // forma evoluída também vale: é a mesma espécie
  const j2 = jogadorCom(criar('lumis', 5), criar('plumin', 14, { est: 1 })), s2 = new Sessao(j2, criarRng(3), { agora: () => T0 }); assert.ok(s2.chamar('aceitarMissao', ['plumin_da_nina']).ok); assert.ok(s2.chamar('entregarMissao', ['plumin_da_nina']).ok); assert.equal(j2.caixotas, 50);
});

test('missões: "vença 3 de Água" conta só vitória contra Água, só depois de aceitar, e para no 3; "capture 3" conta captura', () => {
  const j = jogadorCom(criar('lumis', 40)), s = new Sessao(j, criarRng(11), { agora: () => T0 });
  assert.equal(vencer(s, 'gotal').tipo, 'vitoria'); assert.deepEqual(j.missoes.ativas, {}, 'antes de aceitar nada conta');
  s.regiao = 'vila'; assert.ok(s.chamar('aceitarMissao', ['agua_do_tonho']).ok); assert.ok(s.chamar('aceitarMissao', ['capturas_da_rita']).ok);
  const f1 = vencer(s, 'gotal'); assert.equal(j.missoes.ativas.agua_do_tonho.n, 1); assert.ok(f1.linhas.some(l => /Vença 3 de Água.*1 de 3/.test(l)), f1.linhas.join(' | ')); assert.deepEqual(f1.missoes, [{ id: 'agua_do_tonho', n: 1, total: 3 }]);
  vencer(s, 'brotto'); assert.equal(j.missoes.ativas.agua_do_tonho.n, 1, 'Terra não conta');
  { s.b = null; s.abrir('selvagem', [criar('borbul', 1)]); const f = s.chamar('turno', [{ t: 'fugir' }]); if (!f.fim) { s.b = null; } assert.equal(j.missoes.ativas.agua_do_tonho.n, 1, 'fugir não conta'); }
  assert.equal(capturar(s, 'borbul').tipo, 'captura'); assert.equal(j.missoes.ativas.agua_do_tonho.n, 1, 'capturar não é vencer'); assert.equal(j.missoes.ativas.capturas_da_rita.n, 1);
  s.regiao = 'vila'; assert.equal(s.chamar('entregarMissao', ['agua_do_tonho']).ok, false); assert.match(s.chamar('entregarMissao', ['agua_do_tonho']).motivo, /1 de 3/);
  vencer(s, 'polpim'); const f3 = vencer(s, 'nevim'); assert.equal(j.missoes.ativas.agua_do_tonho.n, 3); assert.ok(f3.linhas.some(l => /Missão pronta.*Seu Firmino/.test(l)), f3.linhas.join(' | '));
  vencer(s, 'gotal'); assert.equal(j.missoes.ativas.agua_do_tonho.n, 3, 'não passa do pedido');
  capturar(s, 'gotal'); capturar(s, 'brotto'); assert.equal(j.missoes.ativas.capturas_da_rita.n, 3);
  const antes = j.caixotas; s.regiao = 'vila';
  assert.ok(s.chamar('entregarMissao', ['agua_do_tonho']).ok); assert.ok(s.chamar('entregarMissao', ['capturas_da_rita']).ok); assert.equal(j.caixotas, antes + 80 + 90); assert.equal(j.cont.missoes, 2);
  assert.deepEqual(j.missoes.ativas, {}); assert.deepEqual(Object.keys(j.missoes.feitas).sort(), ['agua_do_tonho', 'capturas_da_rita']);
});

test('missões: só na praça da Cidade, fora de batalha, com criatura; no máximo 3 de cada vez; pedido inventado é recusado', () => {
  const j = jogadorCom(criar('lumis', 5)), s = new Sessao(j, criarRng(5), { agora: () => T0 });
  assert.equal(s.chamar('aceitarMissao', ['nao_existe']).ok, false); assert.equal(s.chamar('aceitarMissao', [{ id: 1 }]).ok, false); assert.equal(s.chamar('entregarMissao', []).ok, false);
  assert.equal(s.chamar('aceitarMissao', ['fogo_do_caio']).ok, false, 'Vulcão fechado'); assert.equal(s.chamar('aceitarMissao', ['lumaris_da_zefa']).ok, false, 'fora de ordem');
  s.chamar('entrarRegiao', ['campo']); assert.match(s.chamar('aceitarMissao', ['gotal_da_zefa']).motivo, /Cidade/); s.chamar('entrarRegiao', ['vila']);
  s.chamar('entrarSala', ['loja']); assert.equal(s.chamar('aceitarMissao', ['gotal_da_zefa']).ok, false, 'dentro de casa não'); s.chamar('sairSala', []);
  s.abrir('selvagem', [criar('brotto', 1)]); assert.equal(s.chamar('aceitarMissao', ['gotal_da_zefa']).ok, false, 'em batalha não'); s.b = null;
  const vazio = new Sessao(novoJogador(), criarRng(1), { agora: () => T0 }); assert.equal(vazio.chamar('aceitarMissao', ['gotal_da_zefa']).ok, false); assert.deepEqual(vazio.chamar('missoes', []).lista, []);
  for (const id of ['gotal_da_zefa', 'plumin_da_nina', 'agua_do_tonho']) assert.ok(s.chamar('aceitarMissao', [id]).ok);
  const r = s.chamar('aceitarMissao', ['terra_do_bento']); assert.equal(r.ok, false); assert.match(r.motivo, new RegExp(String(MAX_MISSOES_ATIVAS)));
  // mexer na gravação pelo navegador não paga duas vezes: quem tem a missão feita não recebe de novo, mesmo com ela "ativa"
  j.missoes.feitas.plumin_da_nina = 1; j.time.push(criar('plumin', 2)); assert.equal(s.chamar('entregarMissao', ['plumin_da_nina']).ok, false); assert.equal(j.caixotas, 0);
  // o mundoVivo leva a lista junto (é dela que saem os balões em cima dos moradores)
  const v = s.chamar('mundoVivo', [88, 84]); assert.ok(Array.isArray(v.missoes) && v.missoes.some(q => q.estado === 'ativa')); assert.ok(v.clima && v.climaAte > T0);
});

test('conta antiga: ganha as missões vazias sem perder nada; gravação local v4 sobe para v5; missão que saiu do jogo não quebra', () => {
  const velha = { time: [criar('lumis', 12)], armazem: [criar('gotal', 5, { shiny: true })], caixotas: 777, itens: { caixa_comum: 3, pocao: 2 }, pagas: ['b1'], bestiario: { lumis: { 0: 1 } }, vistos: { brotto: 1 }, vencidos: { taiany: 2 }, baus: { b_campo1: 1 }, chefes: {}, descobertas: { campo: 1 }, conquistas: { primeiro: 1 }, cont: { vitorias: 9 }, passagem: 0, cavaleiro: 0, historico: [], mapa: 'ilha1', sala: null, emblemas: { campo: 3 }, ovos: [], bossDia: null, bossSemSoberana: 2, bausDia: null, mercador: null, vivo: null };
  const antes = JSON.parse(JSON.stringify(velha)), j = normalizar(JSON.parse(JSON.stringify(velha)));
  const jv = semIdentidade(j); for (const k in antes) assert.deepEqual(jv[k], antes[k], k + ' mudou'); assert.deepEqual(j.missoes, { ativas: {}, feitas: {}, segue: null });
  const s = new Sessao(j, criarRng(1), { agora: () => T0 }); assert.ok(s.chamar('missoes', []).lista.length >= 5); assert.ok(s.chamar('mundoVivo', [80, 90]).ok); assert.ok(s.chamar('aceitarMissao', ['agua_do_tonho']).ok); assert.equal(vencer(s, 'gotal').tipo, 'vitoria'); assert.equal(j.missoes.ativas.agua_do_tonho.n, 1);
  assert.ok(VERSAO >= 5); let d = { v: 4, jogador: JSON.parse(JSON.stringify(velha)), eu: { x: 1, y: 2 } }; while (d.v < VERSAO) d = MIGRA[d.v](d); assert.equal(d.v, VERSAO); assert.deepEqual(d.jogador.missoes, { ativas: {}, feitas: {}, segue: null }); assert.equal(d.jogador.caixotas, 777); assert.deepEqual(d.eu, { x: 1, y: 2 });
  d = { v: 1, jogador: { time: [criar('lumis', 3)], armazem: [], caixotas: 5, itens: {}, pagas: [], bestiario: {} } }; while (d.v < VERSAO) d = MIGRA[d.v](d); assert.equal(d.v, VERSAO); assert.deepEqual(d.jogador.missoes, { ativas: {}, feitas: {}, segue: null });
  // campo pela metade ou de outro formato é completado, sem apagar o que tinha
  assert.deepEqual(normalizar({ ...JSON.parse(JSON.stringify(velha)), missoes: { feitas: { gotal_da_zefa: 9 } } }).missoes, { ativas: {}, feitas: { gotal_da_zefa: 9 }, segue: null });
  const torta = normalizar({ ...JSON.parse(JSON.stringify(velha)), missoes: { ativas: { missao_que_saiu: { n: 1 } }, feitas: {} } }), st = new Sessao(torta, criarRng(2), { agora: () => T0 });
  assert.ok(st.chamar('missoes', []).ok); assert.equal(vencer(st, 'gotal').tipo, 'vitoria'); assert.deepEqual(torta.missoes.ativas, {}, 'a missão desconhecida é largada na primeira batalha');
});

test('grama e pegadas: a moita mexe quando alguém passa e sossega; na neve ficam pegadas que somem (mais depressa com neve caindo)', () => {
  zerarRastros();
  // moitas só em grama, fora de trilha e de objeto, sempre nos mesmos lugares e em cerca de um terço dos tiles
  let grama = 0, moitas = 0, alvo = null;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const n = CHAO[m.chao[y * m.w + x]], mo = moitaEm(m, x, y); if (n === 'grama' || n === 'grama_escura') { if (!m.obj[y * m.w + x] && !m.trilha[y * m.w + x] && !m.solido[y * m.w + x]) grama++; if (mo) { moitas++; alvo ||= mo; assert.deepEqual(moitaEm(m, x, y), mo); assert.ok(!m.obj[y * m.w + x] && !m.trilha[y * m.w + x]); } } else assert.equal(mo, null); }
  assert.ok(moitas / grama > RASTRO.moita - 0.05 && moitas / grama < RASTRO.moita + 0.05, moitas / grama);
  // parado ninguém mexe; andando por cima, a moita balança para os dois lados e depois para
  const a = { x: alvo.x - 6, y: alvo.y }; assert.equal(pisar(m, a, 1), false); assert.equal(R.mexidas.size, 0);
  a.x = alvo.x - 1; assert.equal(pisar(m, a, 1.1), true); assert.ok(R.mexidas.has(alvo.k));
  const lados = new Set(); for (let t = 1.1; t < 1.9; t += 0.016) lados.add(Math.sign(inclina(alvo, t, 0))); assert.ok(lados.has(1) && lados.has(-1), 'balança para os dois lados');
  for (let t = 0; t < 30; t += 0.05) assert.ok(Math.abs(inclina(alvo, t, 1.25)) <= 2, 'nunca passa de 2 pixels');
  passoRastros(2.2, 'limpo'); assert.equal(R.mexidas.size, 0); assert.equal(inclina(alvo, 2.2, 0), 0, 'sossegou');
  // neve: um corredor reto. Pegadas alternam de lado, as do líder são menores, e há um teto
  let neve = null; for (let y = 5; y < m.h - 5 && !neve; y++) for (let x = 5; x < m.w - 12; x++) { let ok = true; for (let k = 0; k < 10; k++) if (CHAO[m.chao[y * m.w + x + k]] !== 'neve') ok = false; if (ok) { neve = [x, y]; break; } }
  const p = { x: neve[0] * 16 + 2, y: neve[1] * 16 + 8 }, lider = { x: p.x, y: p.y, leve: true }; pisar(m, p, 5); pisar(m, lider, 5);
  for (let i = 1; i <= 60; i++) { p.x += 1.3; pisar(m, p, 5 + i * 0.016); if (i > 12) { lider.x += 1.3; pisar(m, lider, 5 + i * 0.016); } }
  const minhas = R.pegadas.filter(q => !q.leve), dele = R.pegadas.filter(q => q.leve);
  assert.ok(minhas.length >= 7 && minhas.length <= 9, minhas.length); assert.ok(dele.length >= 8, dele.length); assert.ok(minhas.every(q => q.deitada)); assert.equal(new Set(minhas.map(q => q.y)).size, 2, 'um pé de cada lado');
  assert.equal(duraPegada('neve'), RASTRO.pegadaNaNeve); assert.ok(duraPegada('limpo') > duraPegada('neve'));
  passoRastros(5 + 5, 'limpo'); assert.ok(R.pegadas.length > 0, 'com céu limpo ainda estão lá depois de 5 s'); passoRastros(5 + 5, 'neve'); assert.equal(R.pegadas.length, 0, 'com neve caindo já sumiram');
  for (let i = 0; i < 4000; i++) { p.x += (i % 2 ? -12 : 12); pisar(m, p, 20 + i * 0.001); } assert.ok(R.pegadas.length <= RASTRO.maxPegadas);
  // quem chega de longe (porta, viagem) não risca o caminho
  zerarRastros(); p.x += 400; assert.equal(pisar(m, p, 30), false); assert.equal(R.pegadas.length, 0);
});

test('reflexo: só para quem está na margem, com água logo abaixo dos pés', () => {
  let n = 0, margem = null;
  for (let y = 1; y < m.h - 2; y++) for (let x = 1; x < m.w - 1; x++) { const aqui = CHAO[m.chao[y * m.w + x]], baixo = CHAO[m.chao[(y + 1) * m.w + x]], r = temReflexo(m, x * 16 + 8, y * 16 + 12); assert.equal(r, !ehAgua(aqui) && ehAgua(baixo)); if (r) { n++; margem ||= [x, y]; } }
  assert.ok(n > 100, 'a ilha tem bastante margem: ' + n); assert.equal(temReflexo(m, -50, -50), false); assert.equal(temReflexo(m, margem[0] * 16 + 8, (margem[1] - 1) * 16 + 12), ehAgua(CHAO[m.chao[margem[1] * m.w + margem[0]]]) && false);
});

test('líder: anda atrás do lumeiro pelo mesmo caminho, nunca corta a curva, e aparece junto depois de uma porta ou viagem', () => {
  const s = novoSeguidor(), dono = { x: 100, y: 100 }, passou = [];
  passoSeguidor(s, dono); assert.deepEqual([s.x, s.y], [100, 100]); assert.equal(s.anda, false);
  const anda = (dx, dy, n) => { for (let i = 0; i < n; i++) { dono.x += dx; dono.y += dy; passou.push([dono.x, dono.y]); passoSeguidor(s, dono); const d = Math.hypot(s.x - dono.x, s.y - dono.y); assert.ok(d <= RASTRO.distLider + 0.01, 'nunca fica para trás: ' + d); } };
  anda(1.3, 0, 40); assert.ok(Math.abs(Math.hypot(s.x - dono.x, s.y - dono.y) - RASTRO.distLider) < 0.01); assert.equal(s.y, 100); assert.equal(s.face, 1); assert.equal(s.anda, true);
  anda(0, 1.3, 40); assert.ok(Math.abs(s.x - dono.x) < 0.01 && Math.abs(dono.y - s.y - RASTRO.distLider) < 0.01, 'fez a curva atrás do dono');
  anda(-1.3, 0, 40); assert.equal(s.face, -1);
  // sempre em cima de onde o dono passou (a menos de 1,5 px da linha), então nunca atravessa parede
  const s2 = novoSeguidor(), d2 = { x: 0, y: 0 }, linha = [[0, 0]]; passoSeguidor(s2, d2);
  for (let i = 0; i < 300; i++) { const a = i * 0.07; d2.x += Math.cos(a) * 1.3; d2.y += Math.sin(a * 1.7) * 1.3; linha.push([d2.x, d2.y]); passoSeguidor(s2, d2); assert.ok(Math.min(...linha.map(([x, y]) => Math.hypot(x - s2.x, y - s2.y))) < 1.5); assert.ok(s2.trilha.length < 40, 'a trilha não cresce sem fim'); }
  // dono parado: o líder para; dono que some para longe: o líder aparece junto
  const x0 = s.x; passoSeguidor(s, dono); passoSeguidor(s, dono); assert.equal(s.x, x0); assert.equal(s.anda, false);
  dono.x += 500; passoSeguidor(s, dono); assert.deepEqual([s.x, s.y], [dono.x, dono.y]); assert.equal(s.trilha.length, 1);
});

test('clima na tela: entra e sai aos poucos; aparelho lento entra no modo leve e um engasgo isolado não', () => {
  zerarClima(); assert.equal(C.forca, 0);
  for (let i = 0; i < 30; i++) passoClima(0.016, 'chuva'); assert.equal(C.tipo, 'chuva'); assert.ok(C.forca > 0.2 && C.forca < 0.5, 'entra aos poucos: ' + C.forca);
  for (let i = 0; i < 100; i++) passoClima(0.016, 'chuva'); assert.equal(C.forca, 1);
  passoClima(0.4, 'neve'); assert.equal(C.tipo, 'chuva', 'primeiro a chuva some'); assert.ok(C.forca < 1); passoClima(0.5, 'neve'); assert.equal(C.tipo, 'neve'); assert.equal(C.forca, 0);
  for (let i = 0; i < 200; i++) passoClima(0.016, 'limpo'); assert.equal(C.tipo, 'limpo'); assert.equal(C.forca, 0);
  let ms = 16; for (let i = 0; i < 600; i++) ms = mediaDeQuadros(ms, 16.7); assert.ok(ms < LEVE_MS);
  ms = mediaDeQuadros(ms, 90); assert.ok(ms < LEVE_MS, 'um engasgo isolado não liga o modo leve'); ms = mediaDeQuadros(ms, 5000); assert.ok(ms < LEVE_MS, 'voltar de outra aba também não');
  for (let i = 0; i < 120; i++) ms = mediaDeQuadros(ms, 33); assert.ok(ms > LEVE_MS, 'dois segundos a 30 quadros por segundo ligam: ' + ms);
  assert.equal(modoLeve(false, 0, 16.7), false); assert.equal(modoLeve(false, 0, 30), true); assert.equal(modoLeve(true, 5, 16.7), true, 'ligado, fica pelo menos um minuto (não pisca)');
  assert.equal(modoLeve(true, LEVE_DURA + 1, 20), true, 'depois de um minuto, só sai se estiver folgado'); assert.equal(modoLeve(true, LEVE_DURA + 1, 16.8), false); assert.equal(modoLeve(true, LEVE_DURA + 1, 40), true);
});

test('fase 8 não cria regra fora da Sessao: os arquivos de enfeite não tocam em progresso, e quem paga a missão é só engine/sessao.js', () => {
  for (const arq of ['client/mundo/rastros.js', 'client/mundo/clima.js']) { const t = fs.readFileSync(arq, 'utf8'); for (const proibido of ['caixotas', 'J.jogador', 'import { J', 'localStorage', 'chamar(', 'pedir(']) assert.ok(!t.includes(proibido), `${arq} cita ${proibido}`); }
  for (const arq of ['client/casas.js', 'client/mundo/vivo.js', 'client/menu2.js', 'client/mundo/moradores.js', 'content/missoes.js']) assert.ok(!/caixotas\s*[+\-]?=/.test(fs.readFileSync(arq, 'utf8')), arq + ' mexe no saldo');
  assert.match(fs.readFileSync('engine/sessao.js', 'utf8'), /j\.caixotas \+= M\.premio/);
  assert.match(fs.readFileSync('server/servidor.js', 'utf8'), /lider: lider\(c\.ses\.j\.time\[0\]\)/, 'no online, o líder de cada um vem do servidor');
});
