// 0.17.0: clãs, com o servidor de verdade e várias contas
import test from 'node:test'; import assert from 'node:assert/strict'; import { subir, armar } from './_servidor.js'; import { CLA, PONTOS, DUELO } from '../content/cla.js';
const ouro = (x, S, n) => { S.s.hub.sessao(x.conta.id).j.caixotas = n; }, tem = (x, S) => S.s.hub.sessao(x.conta.id).j.caixotas;
async function entrar(S, a, b) { const r = await a.c.pede('cla.convidar', { nome: b.conta.apelido }); assert.ok(r.ok, r.motivo); await b.c.aviso('cla.convite'); const q = await b.c.pede('cla.responder', { de: a.conta.id, aceitar: true }); assert.ok(q.ok, q.motivo); }
const cinco = async S => { const l = []; for (const n of ['ana', 'beto', 'caio', 'dora', 'edu']) l.push(await S.conta(n)); return l; };
test('fundar custa 1000 de ouro, uma vez, e o nome é único', async () => {
  const S = await subir(); try {
    const [a, b] = await cinco(S); assert.equal(CLA.preco, 1000); ouro(a, S, 999); assert.equal((await a.c.pede('cla.criar', { nome: 'Luz Viva' })).ok, false); assert.equal(tem(a, S), 999);
    ouro(a, S, 1500); for (const n of ['', 'ab', 'x'.repeat(17), '<b>oi</b>', null]) assert.equal((await a.c.pede('cla.criar', { nome: n })).ok, false); assert.equal(tem(a, S), 1500, 'nome ruim não cobra');
    const r = await a.c.pede('cla.criar', { nome: '  Luz   Viva ' }); assert.ok(r.ok, r.motivo); assert.equal(r.cla.nome, 'Luz Viva'); assert.equal(r.cla.papel, 'lider'); assert.equal(tem(a, S), 500);
    ouro(a, S, 5000); assert.equal((await a.c.pede('cla.criar', { nome: 'Outro' })).ok, false, 'um clã por pessoa'); assert.equal(tem(a, S), 5000); ouro(b, S, 2000); assert.equal((await b.c.pede('cla.criar', { nome: 'lúz viva' })).ok, false, 'mesmo nome'); assert.equal(tem(b, S), 2000);
    assert.equal(JSON.parse(S.db.um('SELECT jogador FROM contas WHERE id = ?', a.conta.id).jogador).caixotas, 500, 'gravado no banco na hora');
  } finally { await S.fim(); }
});
test('cargos: quem convida, quem tira, até dois vices, passar a liderança e sair', async () => {
  const S = await subir(); try {
    const [a, b, c, d, e] = await cinco(S); ouro(a, S, 1000); await a.c.pede('cla.criar', { nome: 'Luz Viva' }); for (const x of [b, c, d]) await entrar(S, a, x);
    assert.equal((await e.c.pede('cla.responder', { de: a.conta.id, aceitar: true })).ok, false, 'sem convite não entra'); assert.equal((await b.c.pede('cla.convidar', { nome: 'Edu' })).ok, false, 'membro não convida'); assert.equal((await b.c.pede('cla.tirar', { id: c.conta.id })).ok, false); assert.equal((await b.c.pede('cla.papel', { id: b.conta.id, papel: 'vice' })).ok, false);
    assert.equal((await a.c.pede('cla.papel', { id: b.conta.id, papel: 'lider' })).ok, false); for (const x of [b, c]) assert.ok((await a.c.pede('cla.papel', { id: x.conta.id, papel: 'vice' })).ok); assert.equal((await a.c.pede('cla.papel', { id: d.conta.id, papel: 'vice' })).ok, false, 'só dois vices');
    assert.equal((await b.c.pede('cla.tirar', { id: c.conta.id })).ok, false, 'vice não tira vice'); assert.equal((await b.c.pede('cla.tirar', { id: a.conta.id })).ok, false, 'nem o líder'); assert.ok((await b.c.pede('cla.tirar', { id: d.conta.id })).ok); assert.equal((await d.c.pede('cla.ver')).cla, null); await entrar(S, b, e);
    assert.ok((await a.c.pede('cla.passar', { id: c.conta.id })).ok); let v = (await e.c.pede('cla.ver')).cla; assert.deepEqual(v.gente.map(p => [p.nome.split('#')[0], p.papel]), [['Caio', 'lider'], ['Beto', 'vice'], ['Ana', 'membro'], ['Edu', 'membro']]);
    await c.c.pede('cla.sair'); v = (await e.c.pede('cla.ver')).cla; assert.equal(v.gente[0].nome.split('#')[0], 'Beto', 'o vice assume'); await b.c.pede('cla.sair'); await a.c.pede('cla.sair'); v = (await e.c.pede('cla.ver')).cla; assert.equal(v.papel, 'lider');
    await e.c.pede('cla.sair'); for (const t of ['clas', 'cla_membros', 'cla_feitos']) assert.equal(S.db.um(`SELECT COUNT(*) n FROM ${t}`).n, 0, t);
  } finally { await S.fim(); }
});
test('/clan só chega em quem é do clã; o convite só vale um minuto', async () => {
  const S = await subir(); try {
    const [a, b, c] = await cinco(S); assert.equal((await a.c.pede('chat.dizer', { texto: 'oi', canal: 'cla' })).ok, false); ouro(a, S, 1000); await a.c.pede('cla.criar', { nome: 'Luz Viva' }); await entrar(S, a, b); S.avanca(5000);
    const r = await a.c.pede('chat.dizer', { texto: 'oi clã', canal: 'cla' }); assert.ok(r.ok, r.motivo); assert.deepEqual((await b.c.aviso('chat')).fala, r.fala); await new Promise(ok => setTimeout(ok, 80)); assert.ok(!c.c.avisos.some(m => m.t === 'chat')); assert.equal((await c.c.pede('chat.recentes')).lista.length, 0);
    assert.ok((await a.c.pede('cla.convidar', { nome: 'Caio' })).ok); S.avanca(CLA.convite + 1); assert.equal((await c.c.pede('cla.responder', { de: a.conta.id, aceitar: true })).ok, false);
  } finally { await S.fim(); }
});
test('ranking: duelo de verdade soma; combinado não rende; semana recomeça e o geral fica', async () => {
  const S = await subir(); try {
    const [a, b, c, d] = await cinco(S); for (const x of [a, b, c, d]) armar(S, x.conta.id, 'lelumo'); for (const [x, n] of [[a, 'Luz Viva'], [b, 'Brasa']]) { ouro(x, S, 1000); await x.c.pede('cla.criar', { nome: n }); } await entrar(S, a, c);
    const Cl = S.s.social.Cl, rk = async () => a.c.pede('cla.ranking'), duelo = async (g, p, desiste = false) => {
      assert.ok((await g.c.pede('pvp.convidar', { id: p.conta.id })).ok); await p.c.aviso('pvp.convite'); assert.ok((await p.c.pede('pvp.responder', { de: g.conta.id, aceitar: true })).ok); await g.c.aviso('pvp.inicio');
      if (desiste) return void await p.c.pede('pvp.acao', { a: { t: 'desistir' } }); for (let i = 0; i < DUELO.turnos; i++) { const h = x => ({ a: { t: 'hab', id: S.s.hub.sessao(x.conta.id).j.time[0].hab[0] } }), [q] = await Promise.all([g.c.pede('pvp.acao', h(g)), p.c.pede('pvp.acao', h(p))]); if (q.fim) return; } await p.c.pede('pvp.acao', { a: { t: 'desistir' } }); S.avanca(4000);
    };
    await duelo(a, b, true); assert.equal((await rk()).geral.length, 0, 'desistir na hora não dá ponto'); S.avanca(86400000 * 8);
    Cl.feito([a.conta.id, c.conta.id], 'disputa'); let r = await rk(); assert.deepEqual(r.semana.map(x => [x.nome, x.v, x.f.disputa, x.gente, x.eu]), [['Luz Viva', PONTOS.disputa, 1, 2, true]], 'dois do mesmo clã contam uma vez');
    const pos = (g, p, n) => { for (let i = 0; i < n; i++) { S.db.faz("INSERT INTO historico (tipo, a, b, dados, quando) VALUES ('pvp', ?, ?, ?, ?)", g.conta.id, p.conta.id, JSON.stringify({ vencedor: g.conta.id }), 1.8e12 + 86400000 * 8); Cl.duelo(g.conta.id, p.conta.id, 'batalha', 9); } };
    pos(b, d, 6); r = await rk(); assert.equal(r.semana[1].nome, 'Brasa'); assert.equal(r.semana[1].f.duelo, DUELO.porDia, 'no máximo três por dia contra a mesma pessoa'); pos(a, c, 2); assert.equal((await rk()).semana[0].f.duelo, undefined, 'dentro do clã não conta');
    S.s.hub.sessao(b.conta.id).j.foraDoRanking = true; Cl.feito(b.conta.id, 'disputa'); assert.equal((await rk()).geral[1].v, DUELO.porDia * PONTOS.duelo, 'conta de teste não soma');
    S.avanca(86400000); await duelo(a, b); assert.equal((await rk()).geral[0].f.duelo, 1, 'um duelo jogado soma um ponto');
    S.avanca(86400000 * 7); r = await rk(); assert.equal(r.semana.length, 0); assert.equal(r.geral[0].v, PONTOS.disputa + PONTOS.duelo); assert.equal((await a.c.pede('cla.ver')).cla.gente[0].pontos, PONTOS.disputa + PONTOS.duelo);
  } finally { await S.fim(); }
});
