// 1.14.0: Personagem (peças, formatos e cores), chão mais liso e o que continua valendo para contas antigas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PECAS, ORDEM_DAS_PECAS, limparAparencia, aparenciaSorteada } from '../content/aparencia.js';
import { quadroPessoa, visualTreinador, roupaDe, chapeuDe, PW, PH, Q, TREINADOR_PADRAO } from '../client/sprites/pessoas.js';
import { CHAOS } from '../client/mundo/tiles.js';
import { abrirBanco } from '../server/db.js';
import { criarContas } from '../server/contas.js';
import { criarRng } from '../engine/rng.js';

const S1 = 'correta-bateria-cavalo';   // senha de teste, só usada aqui
const igual = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
const pintados = q => { let n = 0; for (let i = 3; i < q.length; i += 4) if (q[i]) n++; return n; };

test('personagem: sete peças, cada uma com pelo menos 5 cores; as que têm formato, pelo menos 5', () => {
  assert.deepEqual(ORDEM_DAS_PECAS, ['pele', 'cabelo', 'olho', 'roupa', 'calca', 'sapato', 'chapeu']);
  for (const k of ORDEM_DAS_PECAS) {
    const p = PECAS[k]; assert.ok(p.nome && p.cor, k);
    assert.ok(p.cores.length >= 5, `${k}: ${p.cores.length} cores`); for (const c of p.cores) assert.match(c, /^#[0-9a-f]{6}$/, `${k}: ${c}`); assert.equal(new Set(p.cores).size, p.cores.length, `${k}: cor repetida`);
    if (p.tipo) { assert.ok(p.tipos.length >= 5, `${k}: ${p.tipos.length} formatos`); assert.equal(new Set(p.tipos.map(t => t[0])).size, p.tipos.length, `${k}: formato repetido`); for (const t of p.tipos) assert.ok(t[1], `${k}: formato ${t[0]} sem nome`); }
  }
  for (const k of ['cabelo', 'olho', 'roupa', 'calca', 'sapato', 'chapeu']) assert.ok(PECAS[k].tipo, `${k} tem formatos`);
});

test('personagem: só passa o que o jogo conhece (cor #rrggbb e formato da lista)', () => {
  assert.deepEqual(limparAparencia(null), {}); assert.deepEqual(limparAparencia('x'), {});
  assert.deepEqual(limparAparencia({ pele: '#AABBCC', roupa: 'javascript:alert(1)', cabeloTipo: 'moicano', calcaTipo: 'saia', sapatoTipo: 7, olho: '#12345', x: 1, bone: 'emblemas' }), { pele: '#aabbcc', calcaTipo: 'saia' });
  const cheio = {}; for (const k of ORDEM_DAS_PECAS) { const p = PECAS[k]; cheio[p.cor] = p.cores[1]; if (p.tipo) cheio[p.tipo] = p.tipos[1][0]; }
  assert.deepEqual(limparAparencia(cheio), cheio);
});

test('personagem: o sorteio só devolve o que a lista tem, e não é sempre igual', () => {
  const rng = criarRng(14), vistos = new Set();
  for (let i = 0; i < 40; i++) { const v = aparenciaSorteada(rng); assert.deepEqual(limparAparencia(v), v); vistos.add(JSON.stringify(v)); }
  assert.ok(vistos.size > 30, `só ${vistos.size} visuais diferentes em 40 sorteios`);
});

test('personagem: cada formato de cada peça muda o desenho, nas quatro direções, sem sair do quadro', () => {
  const base = visualTreinador({});
  for (const k of ORDEM_DAS_PECAS) {
    const p = PECAS[k]; if (!p.tipo) continue; const desenhos = [];
    for (const [id] of p.tipos) {
      const v = visualTreinador({ ...(k === 'cabelo' ? { chapeuTipo: 'nenhum' } : {}), [p.tipo]: id }), q4 = [0, 1, 2, 3].map(d => quadroPessoa(v, d, Q.PARADO));
      for (const q of q4) { assert.equal(q.length, PW * PH * 4); const n = pintados(q); assert.ok(n > 200 && n < PW * PH, `${k}/${id}: ${n} pixels pintados`); }
      for (let c = 0; c < 8; c++) assert.ok(pintados(quadroPessoa(v, 1, c)) > 200, `${k}/${id}: quadro ${c} da caminhada`);
      desenhos.push([id, q4]);
    }
    // de frente ou de lado, dois formatos da mesma peça nunca dão o mesmo boneco
    for (let a = 0; a < desenhos.length; a++) for (let b = a + 1; b < desenhos.length; b++) assert.ok(!igual(desenhos[a][1][0], desenhos[b][1][0]) || !igual(desenhos[a][1][1], desenhos[b][1][1]), `${k}: ${desenhos[a][0]} e ${desenhos[b][0]} são iguais`);
  }
  assert.ok(pintados(quadroPessoa(base, 0, Q.PARADO)) > 200);
});

test('personagem: cada cor de cada peça muda o boneco', () => {
  for (const k of ORDEM_DAS_PECAS) {
    const p = PECAS[k], a = quadroPessoa(visualTreinador({ [p.cor]: p.cores[0] }), 0, Q.PARADO), b = quadroPessoa(visualTreinador({ [p.cor]: p.cores[p.cores.length - 1] }), 0, Q.PARADO);
    assert.ok(!igual(a, b), `${k}: trocar a cor não mudou nada`);
  }
});

test('personagem: conta antiga guarda as cores e ganha a capa de vitral; quem escolheu boné e camisa continua com eles', () => {
  const antigo = { pele: '#c68642', cabelo: '#222222', roupa: '#3a7bd5', calca: '#333344', chapeu: '#cc3344' }, v = visualTreinador(antigo);
  assert.deepEqual(limparAparencia(antigo), antigo);
  assert.equal(roupaDe(v), 'manto'); assert.equal(chapeuDe(v), 'capuz'); assert.ok(v.mochila); const escolheu = visualTreinador({ ...antigo, chapeuTipo: 'bone', roupaTipo: 'camisa' });
  for (const k of Object.keys(antigo)) assert.equal(v[k], antigo[k]);
  assert.equal(roupaDe(escolheu), 'camisa'); assert.equal(chapeuDe(escolheu), 'bone');
  assert.ok(igual(quadroPessoa(escolheu, 0, Q.PARADO), quadroPessoa({ ...TREINADOR_PADRAO, ...antigo, chapeuTipo: 'bone', mochila: v.mochila }, 0, Q.PARADO)), 'o desenho de quem escolheu é o de sempre');
  assert.equal(chapeuDe(visualTreinador({ chapeuTipo: 'nenhum' })), null); assert.equal(roupaDe(visualTreinador({ roupaTipo: 'camiseta' })), 'camisa');
});

test('personagem: a conta guarda formatos e cores; conta antiga com cor fora da paleta não perde a cor', () => {
  let t = 1.8e12; const db = abrirBanco(), c = criarContas(db, () => t);
  const r = c.criar({ login: 'ana', senha: S1, apelido: 'Ana', aparencia: { pele: '#aabbcc', roupa: '#123456' } }); assert.ok(r.ok);   // cores livres, como o guarda-roupa antigo deixava
  const novo = c.aparencia(r.conta, { ...r.conta.aparencia, calcaTipo: 'bermuda', sapatoTipo: 'tenis', olho: '#2f8f5b', olhoTipo: 'oculos', cabeloTipo: 'inventado' });
  assert.ok(novo.ok); assert.deepEqual(novo.aparencia, { pele: '#aabbcc', olho: '#2f8f5b', olhoTipo: 'oculos', roupa: '#123456', calcaTipo: 'bermuda', sapatoTipo: 'tenis' });
  assert.deepEqual(JSON.parse(db.um('SELECT aparencia a FROM contas WHERE id = ?', r.conta.id).a), novo.aparencia);
  assert.equal(c.aparencia(r.conta, { bone: 'emblemas' }).aparencia.bone, undefined, 'o Boné dos Sete Emblemas continua sendo só de quem tem os sete');
});

test('chão: todo chão tem força de textura, e a calçada da Cidade é lisa (sem grade de tijolos)', () => {
  for (const [nome, c] of Object.entries(CHAOS)) { assert.match(c[0], /^#[0-9a-f]{6}$/i, nome); if (c[3] != null) assert.ok(c[3] > 0 && c[3] <= 1, `${nome}: força ${c[3]}`); }
  assert.equal(CHAOS.calcada[1], 'liso'); assert.ok(CHAOS.calcada[3] <= 0.5);
  assert.deepEqual(Object.keys(CHAOS).filter(k => CHAOS[k][1] === 'tijolo'), ['rua', 'rua_vitral'], '1.25: só as ruas das cidades têm tijolo'); assert.ok(CHAOS.rua[3] <= 0.4, 'e bem suave');
});
