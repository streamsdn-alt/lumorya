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
const naPraca = (agora, mapa = 'ilha1') => { const j = normalizar({ ...novoJogador(), time: [criar('lumis', 5)], mapa }); const s = new Sessao(j, () => 0.5, { agora: () => agora.t }); return [s, j]; };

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
test('os presentes existem na lista de itens e são todos modestos', () => { for (const P of NATAL.presentes) for (const [k, n] of Object.entries(P)) { assert.ok(ITENS[k], k); assert.ok(n >= 1 && n * (ITENS[k].preco || 1e9) <= 200, k); } });
test('gravação antiga (sem os Campos natal) abre igual e só ganha os Campos', () => {
  const j = normalizar({ ...novoJogador(), time: [criar('lumis', 9)], caixotas: 77 }); delete j.natal; const antes = JSON.parse(JSON.stringify(j)), d = normalizar(j);
  assert.deepEqual(d.natal, {}); delete d.natal; assert.deepEqual(JSON.parse(JSON.stringify(d)), antes);
});
test('a árvore não fecha caminho: a praça continua toda ligada, e portas, moradores e início ficam livres', () => {
  for (const id of ['ilha1', 'ilha2']) {
    const m = gerarMundo(id), A = NATAL.arvore[id], u = usoDaArvore(id), dentro = (x, y) => x >= A.x && x < A.x + A.w && y >= A.y && y < A.y + A.h;
    for (let y = A.y; y < A.y + A.h; y++) for (let x = A.x; x < A.x + A.w; x++) { assert.equal(ehSolido(m, x, y), false, 'a árvore cai em cima de alguma coisa'); m.solido[y * m.w + x] = 1; }
    const visto = new Set(), fila = [[Math.floor(m.inicio.x), Math.floor(m.inicio.y)]]; for (let i = 0; i < fila.length; i++) { const [x, y] = fila[i], k = y * m.w + x; if (visto.has(k) || ehSolido(m, x, y) || Math.abs(x - A.x) > 24 || Math.abs(y - A.y) > 24) continue; visto.add(k); fila.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    const chega = (x, y) => visto.has(Math.floor(y) * m.w + Math.floor(x));
    for (const p of m.portas) assert.ok(chega(p.x - 0.01, p.y), p.id); assert.ok(chega(u.x, u.y)); assert.ok(chega(A.x - 1, A.y) && chega(A.x + A.w, A.y));
    for (const q of MORADORES) if ((q.mapa || 'ilha1') === id) for (const r of q.rotina) assert.equal(dentro(Math.floor(r.em[0]), Math.floor(r.em[1])), false, q.id);
    assert.ok(NATAL.varal[id].every(([x, y]) => m.estruturas.some(e => e.tipo === 'poste' && e.x === x && e.y === y)), 'o cordão sai de um poste de verdade');
  }
});
test('gorro: o servidor só guarda para quem ganhou', () => {
  const db = abrirBanco(':memory:'), contas = criarContas(db, () => em(2026, 12, 25)), r = contas.criar({ login: 'natalino', senha: 'uma-senha-boa', apelido: 'Noel', aparencia: { chapeuTipo: 'natal' } }); assert.ok(r.ok, r.motivo);
  assert.equal(limparAparencia({ chapeuTipo: GORRO_DE_NATAL }).chapeuTipo, undefined); assert.notEqual(r.conta.aparencia.chapeuTipo, 'natal');
  assert.notEqual(contas.aparencia({ id: r.conta.id }, { chapeuTipo: 'natal' }).aparencia.chapeuTipo, 'natal');
  const j = contas.jogador({ id: r.conta.id }); j.natal.gorro = true; contas.gravar(r.conta.id, j); assert.equal(contas.aparencia({ id: r.conta.id }, { chapeuTipo: 'natal', chapeu: '#d8323c' }).aparencia.chapeuTipo, 'natal');
});
