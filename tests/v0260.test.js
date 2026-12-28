// 0.26.0: histórias dos moradores, acontecimentos e companheiro que repara no lugar
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Sessao } from '../engine/sessao.js'; import { novoJogador, normalizar } from '../engine/jogador.js'; import { criarRng } from '../engine/rng.js'; import { criar } from '../engine/criatura.js';
import { HISTORIAS, HISTORIA, PARTES, parteDeHoje, partesOuvidas } from '../content/historias.js'; import { MORADORES } from '../content/moradores.js'; import { LUZES } from '../content/dados.js';
import { acontecimentoAgora, ACONTECIMENTOS } from '../content/acontecimentos.js'; import { horaDoJogo } from '../engine/jogador.js'; import { ehNoite } from '../content/moradores.js';
const abre = (mexe = () => {}) => { let t = 1.8e12; const j = novoJogador(); j.time.push(criar('quibo', 5)); mexe(j); const S = new Sessao(j, criarRng(3), { agora: () => t }); return { S, j: S.j, passa: ms => { t += ms; } }; };
test('histórias: sete luzes, três partes, cada pessoa existe e mora onde diz', () => {
  assert.equal(HISTORIAS.length, 7); assert.equal(PARTES, 21); assert.deepEqual(HISTORIAS.map(h => h.luz).sort(), Object.keys(LUZES).sort());
  for (const h of HISTORIAS) { const m = MORADORES.find(q => q.id === h.de); assert.ok(m, h.de); assert.ok(!m.barco); assert.equal(h.partes.length, 3); for (const l of h.partes.flat()) assert.ok(l.length <= 150, l); }
  const todas = HISTORIAS.flatMap(h => h.partes.flat()); assert.equal(new Set(todas).size, todas.length, 'nenhuma frase se repete');
});
test('ouvir: uma parte por dia, só no mapa da pessoa, sem prêmio, e a conta antiga abre', async () => {
  const { S, j, passa } = abre(), ouro = j.caixotas, itens = JSON.stringify(j.itens); let r = await S.ouvirHistoria('zefa'); assert.deepEqual([r.ok, r.n, r.fim], [true, 0, false]); assert.equal(S.ouvirHistoria('zefa').ok, false, 'uma por dia');
  assert.equal(S.ouvirHistoria('olivia').ok, true); assert.equal(S.ouvirHistoria('amaro').ok, false, 'longe'); assert.equal(S.ouvirHistoria('constructor').ok, false); assert.equal(S.ouvirHistoria('quirino').ok, false);
  passa(864e5); assert.equal(S.ouvirHistoria('zefa').n, 1); passa(864e5); assert.equal(S.ouvirHistoria('zefa').fim, true); passa(864e5); assert.equal(S.ouvirHistoria('zefa').ok, false); assert.equal(partesOuvidas(j), 4); assert.equal(j.caixotas, ouro); assert.equal(JSON.stringify(j.itens), itens);
  const velha = JSON.parse(JSON.stringify(novoJogador())); delete velha.historias; assert.deepEqual(normalizar(velha).historias, {}); assert.equal(parteDeHoje({}, 'zefa', 1), 0); assert.ok(HISTORIA.zefa);
});
test('acontecimentos: só à noite, iguais para todos, dois por hora, em regiões das duas ilhas', () => {
  const vistos = {}; for (let m = 0; m < 60; m += 0.5) { const t = 1.8e12 + m * 60000, a = acontecimentoAgora(t); if (!a) continue; assert.ok(ehNoite(horaDoJogo(t) * 24), 'minuto ' + m); (vistos[a.id] ||= new Set()).add(a.vez); }
  assert.deepEqual(Object.keys(vistos).sort(), ['canto', 'chuva']); for (const a of ACONTECIMENTOS) assert.equal(a.regioes.length, 2);
});
test('o que é só da tela não vai ao servidor', () => { for (const f of ['reacao', 'acontecimentos']) assert.ok(!/J\.pedir|ses\.chamar/.test(fs.readFileSync(`client/mundo/${f}.js`, 'utf8'))); });
