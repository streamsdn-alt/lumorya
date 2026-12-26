// 1.17: Natal nas duas cidades (data, presente do dia, gorro, árvore fora do caminho).
import test from 'node:test';
import assert from 'node:assert/strict';
import { NATAL, ehNatal, presenteDoDia, usoDaArvore } from '../content/natal.js';
import { ITENS } from '../content/itens.js';
import { MAPAS } from '../content/regioes.js';
import { MORADORES } from '../content/moradores.js';
import { gerarMundo, ehSolido } from '../engine/mundo.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { Sessao } from '../engine/sessao.js';
import { criar } from '../engine/criatura.js';
import { limparAparencia, GORRO_DE_NATAL } from '../content/aparencia.js';
import { abrirBanco } from '../server/db.js';
import { criarContas } from '../server/contas.js';

const em = (a, m, d, h = 12) => Date.UTC(a, m - 1, d, h + 3), DIA = 86400000;
const naPraca = (agora, mapa = 'ilha1') => { const j = normalizar({ ...novoJogador(), time: [criar('mulbi', 5)], mapa }); const s = new Sessao(j, () => 0.5, { agora: () => agora.t }); return [s, j]; };

test('o Natal vai de 20 de dezembro a 6 de janeiro, no horário de Brasília', () => {
  assert.equal(ehNatal(em(2026, 12, 19, 23)), false); assert.equal(ehNatal(em(2026, 12, 20, 0)), true); assert.equal(ehNatal(em(2026, 12, 25)), true);
  assert.equal(ehNatal(em(2027, 1, 6, 23)), true); assert.equal(ehNatal(em(2027, 1, 7, 0)), false); assert.equal(ehNatal(em(2027, 7, 1)), false); assert.equal(ehNatal(em(2027, 12, 25)), true);
});
test('um presente por dia: o primeiro traz o gorro, o segundo no mesmo dia é recusado, no dia seguinte tem outro', () => {
  for (const mapa of ['ilha1', 'ilha2']) {
    const agora = { t: em(2026, 12, 25) }, [s, j] = naPraca(agora, mapa), antes = { ...j.itens }, r = s.chamar('presenteDeNatal', []);
    assert.ok(r.ok && r.gorro && j.natal.gorro); for (const [k, n] of Object.entries(presenteDoDia(Math.floor(agora.t / DIA)))) assert.equal(j.itens[k], (antes[k] || 0) + n);
    const igual = JSON.stringify(j.itens); assert.equal(s.chamar('presenteDeNatal', []).ok, false); assert.equal(JSON.stringify(j.itens), igual);
    agora.t += DIA; const r2 = s.chamar('presenteDeNatal', []); assert.ok(r2.ok && !r2.gorro); assert.equal(j.natal.n, 2);
  }
});
test('fora da época, longe da praça ou dentro de casa não há presente; o gorro ganho continua', () => {
  const agora = { t: em(2027, 1, 6) }, [s, j] = naPraca(agora); s.chamar('entrarSala', ['loja']); assert.equal(s.chamar('presenteDeNatal', []).ok, false); s.chamar('sairSala', []);
  s.chamar('entrarRegiao', ['campo']); assert.equal(s.chamar('presenteDeNatal', []).ok, false); s.chamar('entrarRegiao', ['vila']); assert.ok(s.chamar('presenteDeNatal', []).ok);
  agora.t = em(2027, 1, 7); assert.equal(s.chamar('presenteDeNatal', []).ok, false); assert.equal(normalizar(JSON.parse(JSON.stringify(j))).natal.gorro, true);
});
test('gravação antiga (sem os Campos natal) abre igual e só ganha os Campos', () => {
  const j = normalizar({ ...novoJogador(), time: [criar('mulbi', 9)], caixotas: 77 }); delete j.natal; const antes = JSON.parse(JSON.stringify(j)), d = normalizar(j);
  assert.deepEqual(d.natal, {}); delete d.natal; assert.deepEqual(JSON.parse(JSON.stringify(d)), antes);
});
test('gorro: o servidor só guarda para quem ganhou', () => {
  const db = abrirBanco(':memory:'), contas = criarContas(db, () => em(2026, 12, 25)), r = contas.criar({ login: 'natalino', senha: 'uma-senha-boa', apelido: 'Noel', aparencia: { chapeuTipo: 'natal' } }); assert.ok(r.ok, r.motivo);
  assert.equal(limparAparencia({ chapeuTipo: GORRO_DE_NATAL }).chapeuTipo, undefined); assert.notEqual(r.conta.aparencia.chapeuTipo, 'natal');
  assert.notEqual(contas.aparencia({ id: r.conta.id }, { chapeuTipo: 'natal' }).aparencia.chapeuTipo, 'natal');
  const j = contas.jogador({ id: r.conta.id }); j.natal.gorro = true; contas.gravar(r.conta.id, j); assert.equal(contas.aparencia({ id: r.conta.id }, { chapeuTipo: 'natal', chapeu: '#d8323c' }).aparencia.chapeuTipo, 'natal');
});
