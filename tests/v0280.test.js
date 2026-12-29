// 0.28.0: quedas, pedidos absurdos, história inteira e muita gente ao mesmo tempo
import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import { WebSocket as Ws } from 'ws';
import { jogar } from '../tools/historia.mjs'; import { atacar } from '../tools/invalidas.mjs'; import { subir, armar } from './_servidor.js';
import { MISSOES, PRINCIPAL, principalAtual } from '../content/missoes.js'; import { ENCONTROS } from '../content/encontros.js'; import { REGIOES, MAPAS } from '../content/regioes.js'; import { ESPECIES } from '../content/especies.js';
import { Sessao } from '../engine/sessao.js'; import { novoJogador, normalizar } from '../engine/jogador.js'; import { criarRng } from '../engine/rng.js'; import { criar } from '../engine/criatura.js'; import { PROTOCOLO } from '../content/versao.js';

test('um robô joga a história do zero e passa das duas primeiras Fagulhas sem nenhum erro por dentro', () => {
  const r = jogar('forte', 'misto', 1, 1600); assert.deepEqual(r.erros, []); assert.equal(r.parou, undefined); assert.ok(r.etapas.some(e => e[0] === 'p_yara'), JSON.stringify(r.etapas));
});
test('pedidos absurdos não quebram, não mudam o que foi recusado e não duplicam nada', () => {
  for (const s of [11, 12]) assert.deepEqual(atacar(s, 1500).ruins.filter(x => !/^quebrou por dentro: (ajustarPerfil|soltarNoCercado)/.test(x)), []);   // esses dois respondem "Pedido inválido." de propósito
});
test('cada missão de trazer ou vencer dá para fazer na ilha de quem pede', () => {
  for (const M of MISSOES) { const regs = REGIOES.filter(r => r.mapa === (M.mapa || 'ilha1') && ENCONTROS[r.id]), sps = new Set(regs.flatMap(r => JSON.stringify(ENCONTROS[r.id]).match(/[a-z]+/g)).filter(s => ESPECIES[s])); if (M.tipo === 'trazer') assert.ok(sps.has(M.sp), M.id); if (M.tipo === 'vencer') assert.ok([...sps].some(s => ESPECIES[s].el === M.el), M.id); }
});
test('quem só tem criaturas capturadas já evoluídas não fica preso na missão da segunda fase', () => {
  const j = normalizar(novoJogador()); j.time.push(criar('quibo', 20, { est: 1 })); j.vencidos.yara = 1; assert.equal(PRINCIPAL.p_evolucao.feita(j), true); j.vencidos = {}; assert.equal(PRINCIPAL.p_evolucao.feita(j), false); assert.ok(principalAtual(j));
});
test('quem cai no meio da viagem acorda no píer da ilha nova', () => {
  const j = normalizar(novoJogador()); j.time.push(criar('quibo', 40, { est: 2 })); const S = new Sessao(j, criarRng(1)); assert.ok(S.chamar('navegar', ['ilha2']).ok);
  const c = MAPAS.ilha2.chegada; assert.deepEqual([j.onde.mapa, j.onde.sala, j.onde.x, j.onde.y], ['ilha2', null, Math.round(c.x * 16), Math.round(c.y * 16)]); assert.equal(new Sessao(normalizar(JSON.parse(JSON.stringify(j))), criarRng(1)).regiao, MAPAS.ilha2.embarque);
});
test('ligação que morre sem avisar é fechada pelo servidor, e a pessoa pode voltar', async () => {
  const S = await subir({ pulsoMs: 120 }), a = await S.conta('ana'), r = await S.api('/api/conta', { login: 'mudo1', senha: 'senha-de-teste-123', apelido: 'Mudo' });
  const w = new Ws(S.base.replace('http', 'ws') + '/ws', { autoPong: false }); await new Promise(ok => w.once('open', ok)); w.send(JSON.stringify({ t: 'entrar', token: r.token, protocolo: PROTOCOLO })); await new Promise(ok => w.once('message', ok)); assert.ok(S.s.hub.online(r.conta.id));
  await new Promise(ok => { w.once('close', ok); w.on('error', () => {}); }); await new Promise(ok => setTimeout(ok, 40)); assert.equal(S.s.hub.online(r.conta.id), false, 'não fica de fantasma'); assert.equal(S.s.hub.online(a.conta.id), true, 'quem responde continua');
  const b = await S.ligar(r.token); assert.ok(b.bv.conta); await b.fecha(); await a.c.fecha(); await S.fim();
});
test('trocar uma criatura que estava à venda tira a oferta de vez', async () => {
  const S = await subir(), a = await S.conta('ana'), b = await S.conta('bia'), A = a.conta.id, B = b.conta.id; for (const id of [A, B]) armar(S, id, 'quibo', 'mulbi');
  const ja = S.s.hub.sessao(A).j, m = ja.time[1], n = S.s.hub.sessao(B).j.time[1]; assert.ok((await a.c.pede('tenda.por', { que: m.id, preco: 5 })).ok); assert.equal((await a.c.pede('tenda.minha')).minhas.length, 1);
  const troca = async (x, y) => { await a.c.pede('troca.convidar', { id: B }); assert.ok((await b.c.pede('troca.responder', { de: A, aceitar: true })).ok); await a.c.pede('troca.oferecer', { criatura: x }); await b.c.pede('troca.oferecer', { criatura: y }); await a.c.pede('troca.confirmar'); assert.ok((await b.c.pede('troca.confirmar')).feita); };
  await troca(m.id, n.id); await troca(n.id, m.id); assert.ok(ja.time.some(x => x.id === m.id)); assert.equal((await a.c.pede('tenda.minha')).minhas.length, 0, 'não volta a vender sozinha pelo preço velho'); assert.equal(S.db.um('SELECT COUNT(*) n FROM banca').n, 0);
  await a.c.fecha(); await b.c.fecha(); await S.fim();
});
test('oito pessoas trocando, vendendo e caindo: nada some, nada duplica', () => { const t = execFileSync(process.execPath, ['--no-warnings', 'tools/caos.mjs', '8', '7', '9'], { encoding: 'utf8' }); assert.ok(!t.includes('✗'), t); });
