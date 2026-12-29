// 0.16.0: níveis misturados, postes virados para a rua e bancos com lugar para sentar
import test from 'node:test'; import assert from 'node:assert/strict';
import { gerarMundo } from '../engine/mundo.js'; import { Aparicoes } from '../engine/aparicoes.js'; import { criarRng } from '../engine/rng.js';
import { REGIAO } from '../content/regioes.js'; import { JEITO_DE } from '../content/encontros.js'; import { APARICOES } from '../content/regras.js'; import { CENARIO } from '../client/mundo/cenario-dados.js'; import { NATAL } from '../content/natal.js'; import { CIDADES } from '../content/cidade.js'; import { bancosDe } from '../client/mundo/assentos.js';
const M = { ilha1: gerarMundo('ilha1'), ilha2: gerarMundo('ilha2') }, REG = { campo: 'ilha1', bosque: 'ilha1', lago: 'ilha1', vulcao: 'ilha1', canion: 'ilha2', pico: 'ilha2', ruinas: 'ilha2', ruinas2: 'ilha2' };
test('níveis misturados, sempre dentro da faixa da região', () => {
  for (const [r, id] of Object.entries(REG)) { const [a, b] = REGIAO[r].niveis, L = new Aparicoes(M[id], criarRng(9), () => 1e12).passo(r); assert.ok(L.every(q => q.bicho.lv >= a && q.bicho.lv <= b), r);
    const perto = new Set(L.slice(0, 25).map(q => q.bicho.lv)); assert.ok(perto.size >= (REGIAO[r].inicial ? 3 : 4), `${r}: ${[...perto]}`);
    for (const q of L) if (JEITO_DE[q.bicho.sp] === 'persegue') assert.ok(q.bicho.lv <= q.P.lv + APARICOES.mistura.perseguidor, 'quem persegue não surpreende'); }
});
test('na saída da primeira cidade ninguém é forte demais para quem está começando', () => { for (let k = 0; k < 8; k++) for (const q of new Aparicoes(M.ilha1, criarRng(k), () => 1e12).passo('campo')) if (q.P.lv <= 2) assert.ok(q.bicho.lv <= 3); });
test('postes: em pares, espelhados do outro lado, e o cordão de Natal sai de um poste que existe', () => {
  for (const [id, c] of [['ilha1', 319], ['ilha2', 223]]) { const P = M[id].estruturas.filter(e => /^poste(_violeta)?(_e)?$/.test(e.tipo)); assert.ok(P.length >= 14); for (const e of P) { const meio = c / 2; assert.equal(e.tipo.endsWith('_e'), e.x > meio); assert.ok(P.some(q => q.x === c - e.x && q.y === e.y), `${id} ${e.x},${e.y}`); }
    for (const [x, y] of NATAL.varal[id]) assert.ok(P.some(q => q.x === x && q.y === y)); }
});
test('bancos e mesas: todo lugar de sentar tem chão livre onde a pessoa fica, e cada um olha para o lado certo', () => {
  for (const id in M) { const m = M[id], B = m.estruturas.filter(e => /^banco/.test(e.tipo)); assert.ok(B.length >= 4, id); assert.equal(bancosDe(m).filter(q => q.dir === 3 || q.dir === 0).length >= 12, true, 'três lugares por banco');
    for (const q of bancosDe(m)) assert.ok(!m.solido[Math.floor(q.y / 16) * m.w + Math.floor(q.x / 16)], `${id} ${q.x / 16},${q.y / 16}`); }
  const mesas = M.ilha1.estruturas.filter(e => e.tipo === 'mesa_redonda'); assert.equal(mesas.length, 2); for (const t of mesas) { const L = bancosDe(M.ilha1).filter(q => Math.hypot(q.ax / 16 - t.x - 1, q.pe / 16 - t.y - 1) < 2.2 && !(q.pe / 16 > t.y + 2.2)); assert.deepEqual(L.map(q => q.dir).sort(), [0, 1, 2, 3]); }
  for (const id in M) { const ids = new Set(M[id].estruturas.map(e => e.id)); if (id === 'ilha1') for (const [t, x, y] of CIDADES[id].enfeites) assert.ok(ids.has(t + x + '_' + y), `${t} ${x},${y} não coube`); }
});
test('os desenhos novos existem', () => { for (const n of ['presente_vermelho', 'presente_azul', 'presente_roxo', 'presente_verde', 'presente_saco', 'presente_aberto', 'conchas', 'flor_rosa']) assert.ok(CENARIO[n], n); });
import { subir } from './_servidor.js'; import { lerAtalho } from '../content/chat.js';
test('atalhos: cada barra vai para o lugar certo e a desconhecida não vira fala', () => {
  assert.deepEqual(lerAtalho('oi /todos'), { canal: null, texto: 'oi /todos' }); assert.deepEqual(lerAtalho('/:Ana oi'), { canal: 'pessoal', texto: 'Ana oi' }); assert.deepEqual(lerAtalho('/todos oi gente'), { canal: 'todos', texto: 'oi gente' });
  assert.deepEqual(lerAtalho('/GRUPO vamos'), { canal: 'grupo', texto: 'vamos' }); assert.deepEqual(lerAtalho('//grupo Ana'), { canal: 'convite', texto: 'Ana' }); assert.deepEqual(lerAtalho('/clã oi'), { canal: 'cla', texto: 'oi' }); for (const t of ['/xis oi', '/', '//todos oi']) assert.ok(lerAtalho(t).erro, t);
});
test('mensagem pessoal só chega na pessoa; convite pelo nick; bloqueio vale', async () => {
  const S = await subir(); try {
    const [a, b, c] = [await S.conta('ana'), await S.conta('beto'), await S.conta('caio')], fala = (x, texto, canal) => { S.avanca(4000); return x.c.pede('chat.dizer', { texto, canal }); };
    let r = await fala(a, 'beto  tudo bem?', 'pessoal'); assert.ok(r.ok, r.motivo); assert.equal(r.fala.texto, 'tudo bem?'); assert.equal(r.fala.para, b.conta.id); assert.deepEqual((await b.c.aviso('chat')).fala, r.fala);
    r = await fala(b, `${a.conta.nome} tudo`, 'pessoal'); assert.ok(r.ok, 'com o número também'); await new Promise(ok => setTimeout(ok, 80));
    assert.ok(!c.c.avisos.some(m => m.t === 'chat'), 'quem está de fora não recebe'); assert.equal((await c.c.pede('chat.recentes')).lista.length, 0, 'nem depois');
    for (const t of ['Ninguem oi', 'beto', 'ana oi', 'betoo oi']) assert.equal((await fala(a, t, 'pessoal')).ok, false, t);
    r = await fala(a, 'Beto', 'convite'); assert.ok(r.ok, r.motivo); await b.c.aviso('grupo.convite'); assert.ok((await b.c.pede('grupo.responder', { de: a.conta.id, aceitar: true })).ok);
    assert.equal((await fala(a, 'Zeca', 'convite')).ok, false); assert.equal((await fala(a, 'Beto', 'convite')).ok, false, 'já está no grupo');
    assert.ok((await c.c.pede('amigo.bloquear', { id: a.conta.id })).ok); assert.equal((await fala(a, 'caio oi', 'pessoal')).ok, false); assert.equal((await fala(a, 'caio', 'convite')).ok, false);
  } finally { await S.fim(); }
});
