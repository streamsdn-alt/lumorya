import test from 'node:test';
import assert from 'node:assert/strict';
import { abrirBanco } from '../server/db.js';
import { criarContas } from '../server/contas.js';

const S1 = 'correta-bateria-cavalo', S2 = 'outra-senha-bem-longa';   // senhas de teste, só usadas aqui
function novo() { let t = 1.8e12; const db = abrirBanco(), c = criarContas(db, () => t); return { db, c, avanca: ms => { t += ms; } }; }
test('contas: cadastro valida os campos, não guarda a senha em claro e entrega token e código de recuperação', () => {
  const { db, c } = novo();
  for (const ruim of [{ login: 'ab', senha: S1, apelido: 'Ana' }, { login: 'ana', senha: 'curta', apelido: 'Ana' }, { login: 'ana', senha: S1, apelido: 'A' }, { login: 'Ana Maria', senha: S1, apelido: 'Ana' }, { login: 'ana', senha: 'senha-da-ana-123', apelido: 'Ana' }, {}]) assert.equal(c.criar(ruim).ok, false);
  const r = c.criar({ login: 'Ana', senha: S1, apelido: 'Ana', aparencia: { pele: '#aabbcc', roupa: 'javascript:alert(1)', x: 1 } });
  assert.ok(r.ok); assert.match(r.conta.tag, /^\d{4}$/); assert.equal(r.conta.nome, 'Ana#' + r.conta.tag); assert.deepEqual(r.conta.aparencia, { pele: '#aabbcc' });
  assert.match(r.recuperacao, /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  assert.equal(c.criar({ login: 'ana', senha: S1, apelido: 'Outra' }).ok, false);
  const linha = db.um('SELECT * FROM contas'); assert.ok(!JSON.stringify(linha).includes(S1)); assert.ok(!JSON.stringify(linha).includes(r.recuperacao));
  assert.ok(!JSON.stringify(db.todos('SELECT * FROM sessoes')).includes(r.token));   // o token também fica só como hash
  assert.equal(c.porToken(r.token).login, 'ana'); assert.equal(c.porToken('x'.repeat(40)), null);
  assert.ok(!('login' in r.conta) && !('senha' in r.conta));
});
test('contas: entrar, sair e expirar a sessão', () => {
  const { c, avanca } = novo(); c.criar({ login: 'bia', senha: S1, apelido: 'Bia' });
  assert.equal(c.entrar({ login: 'bia', senha: 'errada-errada' }).ok, false); assert.equal(c.entrar({ login: 'ninguem', senha: S1 }).ok, false);
  const r = c.entrar({ login: 'BIA ', senha: S1 }); assert.ok(r.ok); assert.ok(c.porToken(r.token));
  c.sair(r.token); assert.equal(c.porToken(r.token), null);
  const r2 = c.entrar({ login: 'bia', senha: S1 }); avanca(31 * 86400000); assert.equal(c.porToken(r2.token), null);
});
test('contas: cinco erros bloqueiam por 15 minutos, mesmo com a senha certa depois', () => {
  const { c, avanca } = novo(); c.criar({ login: 'caio', senha: S1, apelido: 'Téo' });
  for (let i = 0; i < 5; i++) assert.equal(c.entrar({ login: 'caio', senha: 'errada-' + i }, '1.1.1.1').ok, false);
  const b = c.entrar({ login: 'caio', senha: S1 }, '2.2.2.2'); assert.equal(b.ok, false); assert.match(b.motivo, /tentativas/);
  assert.match(c.entrar({ login: 'outro', senha: S1 }, '1.1.1.1').motivo, /tentativas/);   // o endereço também fica bloqueado
  avanca(16 * 60000); assert.ok(c.entrar({ login: 'caio', senha: S1 }, '2.2.2.2').ok);
});
test('contas: troca de senha exige a atual e derruba as outras sessões', () => {
  const { c } = novo(); const a = c.criar({ login: 'duda', senha: S1, apelido: 'Duda' }), outra = c.entrar({ login: 'duda', senha: S1 });
  const conta = c.porToken(a.token);
  assert.equal(c.trocarSenha(conta, { atual: 'nao-e-essa-aqui', nova: S2 }).ok, false); assert.equal(c.trocarSenha(conta, { atual: S1, nova: 'curta' }).ok, false);
  const r = c.trocarSenha(conta, { atual: S1, nova: S2 }); assert.ok(r.ok);
  assert.equal(c.porToken(a.token), null); assert.equal(c.porToken(outra.token), null); assert.ok(c.porToken(r.token));
  assert.equal(c.entrar({ login: 'duda', senha: S1 }).ok, false); assert.ok(c.entrar({ login: 'duda', senha: S2 }).ok);
});
test('contas: recuperação pelo código, que vale uma vez só', () => {
  const { c } = novo(); const a = c.criar({ login: 'edu', senha: S1, apelido: 'Edu' });
  assert.equal(c.recuperar({ login: 'edu', codigo: 'AAAA-BBBB-CCCC', nova: S2 }).ok, false);
  const r = c.recuperar({ login: 'edu', codigo: a.recuperacao.toLowerCase(), nova: S2 }); assert.ok(r.ok); assert.notEqual(r.recuperacao, a.recuperacao);
  assert.equal(c.porToken(a.token), null); assert.ok(c.entrar({ login: 'edu', senha: S2 }).ok);
  assert.equal(c.recuperar({ login: 'edu', codigo: a.recuperacao, nova: S1 }).ok, false);
});
test('contas: progresso começa novo e grava inteiro; transação desfaz tudo quando falha', () => {
  const { db, c } = novo(); const a = c.criar({ login: 'fe', senha: S1, apelido: 'Fê' }).conta ?? null; assert.equal(a, null);   // "fe" é curto demais
  const r = c.criar({ login: 'fer', senha: S1, apelido: 'Fê Lima' }), conta = c.porToken(r.token), j = c.jogador(conta);
  assert.equal(j.time.length, 0); assert.equal(j.itens.caixa_comum || 0, 0); j.caixotas = 321; c.gravar(conta.id, j); assert.equal(c.jogador(conta).caixotas, 321);
  assert.throws(() => db.transacao(() => { db.faz('UPDATE contas SET tempo_jogo = 99'); throw new Error('falhou no meio'); }));
  assert.equal(db.um('SELECT tempo_jogo t FROM contas').t, 0);
});
