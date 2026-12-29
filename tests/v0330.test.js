// 0.33.0: a passagem do Farol e a torre por onde se sobe ao mirante
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { SALAS, MOVEIS } from '../content/interiores.js'; import { TORRE3 as K } from '../content/cena.js'; import { gerarSala, ehSolido } from '../engine/mundo.js'; import { CENARIO } from '../client/mundo/cenario-dados.js';
const L = p => fs.readFileSync(p, 'utf8');
test('a escada chapada saiu: no lugar dela há um arco na parede, com a frente livre', () => {
  const s = SALAS.laboratorio, arco = s.moveis.find(m => m[0] === 'passagem_farol'); assert.deepEqual(arco.slice(1), [8, 1]); assert.ok(MOVEIS.passagem_farol.parede); assert.ok(!('escada_farol' in CENARIO) && !('escada_farol' in MOVEIS)); assert.ok(CENARIO.passagem_farol);
  const m = gerarSala('laboratorio'); for (const [x, y] of [[8, 2], [9, 2], [8, 3], [8, 4], [8, 5]]) assert.ok(!ehSolido(m, x, y), `${x},${y} livre`);
});
test('na torre, quem sobe cabe entre um andar e outro, anda no meio do degrau e cabe entre a coluna e o corrimão', () => {
  assert.ok(K.andar - K.espessura > 2.6, 'altura livre'); assert.ok(K.trilha - 0.5 > K.coluna && K.trilha + 0.5 < K.degrau - 0.12); assert.ok(K.degrau < K.raio - 0.5); assert.ok(K.sobe <= 5 && K.desce < K.sobe);
  const passos = (K.fim - K.inicio) / (Math.PI * 2 / K.degraus); assert.ok(Math.abs(passos - Math.round(passos)) < 0.11, 'a escada termina num degrau inteiro');
});
test('a subida é só desenho: não fala com o servidor, não mexe na posição durante a cena e pode ser pulada', () => {
  const t = L('client/subida.js'); assert.ok(!/J\.pedir|Math\.random/.test(t)); assert.equal((t.match(/J\.eu\.[xy] = /g) || []).length, 2, 'só no fim, já na frente do arco'); assert.ok(/pointerdown/.test(t) && /calmo\(\)/.test(t) && /finally/.test(t)); assert.ok(!/Math\.random/.test(L('client/tres/farol3.js')));
});
