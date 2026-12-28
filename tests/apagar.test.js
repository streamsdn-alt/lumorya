// 0.26.0: apagar a própria conta não deixa nada para trás nem quebra quem ficou
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { subir, SENHA, armar } from './_servidor.js';
test('apagar a conta: só com a senha certa, some de todas as tabelas e os outros seguem jogando', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('bia'), A = a.conta.id, B = b.conta.id; armar(S, A, 'quibo'); armar(S, B, 'lelumo');
    await a.c.pede('amigo.pedir', { id: B }); await b.c.pede('amigo.responder', { id: A, aceitar: true }); S.s.hub.sessao(A).j.caixotas = 1e6; assert.ok((await a.c.pede('cla.criar', { nome: 'Farol' })).ok);
    S.db.faz("INSERT INTO cla_membros (conta, cla, papel, desde) VALUES (?, (SELECT id FROM clas), 'membro', 1)", B); S.db.faz("INSERT INTO historico (tipo, a, b, dados, quando) VALUES ('pvp', ?, ?, '{}', 1)", A, B); S.db.faz("INSERT INTO denuncias (de, contra, motivo, provas, quando) VALUES (?, ?, 'x', '[]', 1), (?, ?, 'x', '[]', 1)", A, B, B, A);
    assert.equal((await S.api('/api/apagar', { senha: 'errada-errada' }, a.token)).ok, false); assert.ok(S.db.um('SELECT 1 x FROM contas WHERE id = ?', A)); assert.equal((await S.api('/api/apagar', { senha: SENHA })).status, 401);
    assert.ok((await S.api('/api/apagar', { senha: SENHA }, a.token)).ok); assert.equal((await S.api('/api/eu', null, a.token)).status, 401);
    // nenhuma coluna de pessoa, em tabela nenhuma, guarda o número de quem saiu
    for (const { name } of S.db.todos("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")) for (const c of S.db.bruto.prepare(`PRAGMA table_info(${name})`).all().map(q => q.name).filter(n => ['conta', 'a', 'b', 'de', 'para', 'dono', 'contra', 'lider'].includes(n) || name === 'contas' && n === 'id')) assert.equal(S.db.bruto.prepare(`SELECT COUNT(*) n FROM ${name} WHERE ${c} = ?`).get(A).n, 0, name + '.' + c);
    assert.equal(S.db.um('SELECT lider FROM clas').lider, B, 'o clã fica com quem ficou'); assert.equal(S.db.um('SELECT de FROM denuncias').de, 0);
    const l = await b.c.pede('amigos'); assert.equal(l.amigos.length, 0); assert.ok((await b.c.pede('historico')).ok); assert.ok((await b.c.pede('cla.ver')).ok); assert.ok(!S.s.hub.online(A));
    const n = await S.conta('ana'); assert.ok(n.conta.id > B, 'o número não volta para outra pessoa'); assert.equal(n.c.bv.estado.jogador.time.length, 0);
    assert.ok((await S.api('/api/apagar', { senha: SENHA }, n.token)).ok); const o = await S.conta('ivo'); assert.ok(o.conta.id > n.conta.id);
  } finally { await S.fim(); }
});
