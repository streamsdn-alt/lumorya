// 0.25.1: a porta da torre, os bancos de costas e as peças com relevo vistas da beira da tela
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { gerarMundo, ehSolido } from '../engine/mundo.js'; import { CENARIO } from '../client/mundo/cenario-dados.js'; import { bancosDe } from '../client/mundo/assentos.js';
const m2 = gerarMundo('ilha2');
test('a porta da Torre Afundada fica no meio do vão que está no desenho', () => {
  const e = m2.estruturas.find(q => q.tipo === 'torre_afundada'), p = m2.portas.find(q => q.id === 'torre_afundada'), [w] = CENARIO.torre_afundada, meio = (59 + 80) / 2;   // o vão aceso vai do ponto 59 ao 80 da arte
  assert.ok(Math.abs(p.x - (e.x + e.w / 2 + (meio - w / 2) / 32)) < 0.12, String(p.x)); assert.ok(!ehSolido(m2, Math.floor(p.x), Math.floor(p.y)));
});
test('quem senta num banco de costas fica atrás do encosto', () => {
  let n = 0; for (const id of ['ilha1', 'ilha2']) { const m = id === 'ilha2' ? m2 : gerarMundo(id); for (const e of m.estruturas.filter(q => /^banco(_pedra)?_costas$/.test(q.tipo))) { const pe = (e.y + e.h) * 16, L = bancosDe(m).filter(q => q.dir === 3 && q.ax > e.x * 16 && q.ax < (e.x + e.w) * 16 && Math.abs(q.pe - pe) < 20); assert.equal(L.length, 3); for (const q of L) { assert.ok(q.pe <= pe - (e.tipo.includes('pedra') ? 12 : 6)); n++; } } }
  assert.ok(n >= 12);
});
test('o relevo recua na direção de quem olha, e a folha da porta abre para dentro', () => {
  const base = fs.readFileSync(new URL('../client/tres/base.js', import.meta.url), 'utf8'), pecas = fs.readFileSync(new URL('../client/tres/pecas.js', import.meta.url), 'utf8');
  assert.match(base, /cameraPosition-chapa/); assert.match(pecas, /raio: DEITADAS\[nome\]/); assert.match(pecas, /folhas: \[dob\]/);
});
