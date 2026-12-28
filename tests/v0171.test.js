// 0.17.1: falar com quem atende, de qualquer lado, sem atrapalhar os móveis que fazem algo
import test from 'node:test'; import assert from 'node:assert/strict'; import { gerarSala, podeFalar, ehSolido } from '../engine/mundo.js'; import { SALAS } from '../content/interiores.js';
const pe = (x, y) => [x * 16 + 8, y * 16 + 11];
test('em toda casa: a frente do balcão vale, e todo piso livre ao lado da pessoa também', () => {
  let casas = 0, lados = 0; for (const id in SALAS) { const m = gerarSala(id); for (const n of m.npcs) { casas++; assert.ok(podeFalar(n, ...pe(...n.conversa)), id); const x = Math.floor(n.x), y = Math.floor(n.y);
    for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1]]) if (!ehSolido(m, a, b)) { lados++; assert.ok(podeFalar(n, ...pe(a, b)), `${id} ${a},${b}`); }
    for (const u of m.usos) assert.ok(!podeFalar(n, ...pe(u.x, u.y)), `${id}: ${u.id} continua com o seu botão`); assert.ok(!podeFalar(n, m.entrada[0] * 16, m.entrada[1] * 16), 'da porta não'); } } assert.ok(casas >= 11 && lados > 20);
});
