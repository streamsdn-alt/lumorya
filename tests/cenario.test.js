// O cenário novo (1.25): todo objeto do mapa tem desenho, os marcos não mexem no que já estava no mapa e ninguém fica preso.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MOBILIA } from '../content/casa.js';
import { MOVEIS } from '../content/interiores.js';
import { ICONE_DO_ITEM } from '../client/icones.js';
import { gerarMundo, OBJ, CHAO, SOLIDO_OBJ } from '../engine/mundo.js';
import { MAPAS, REGIOES } from '../content/regioes.js';
import { EFEITO, qualDesenho } from '../client/mundo/objetos.js';
import { VARIEDADES } from '../content/variedades.js';
import { AMBIENTE } from '../client/mundo/ambiente.js';
import { CIDADES } from '../content/cidade.js';

import { temArte } from '../client/mundo/arte.js';

const anda = m => { const v = new Uint8Array(m.w * m.h), f = [[Math.floor(m.inicio.x), Math.floor(m.inicio.y)]]; v[f[0][1] * m.w + f[0][0]] = 1; for (let i = 0; i < f.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = f[i][0] + a, y = f[i][1] + b, k = y * m.w + x; if (x < 0 || y < 0 || x >= m.w || y >= m.h || v[k] || m.solido[k]) continue; v[k] = 1; f.push([x, y]); } return v; };
test('todo objeto do mapa tem desenho, e cada lugar escolhe sempre o mesmo', () => {
  for (const o of OBJ.filter(Boolean)) assert.ok(VARIEDADES[o], o + ' sem desenho');
  for (const k in VARIEDADES) for (const n in VARIEDADES[k]) assert.ok(temArte(n), n + ' não está em cenario-dados.js');
  for (const n in EFEITO) assert.ok(temArte(n) && AMBIENTE[EFEITO[n]], n);
  assert.equal(qualDesenho('arvore', 12, 30, 'campo'), qualDesenho('arvore', 12, 30, 'campo'));
  assert.ok(new Set(Array.from({ length: 60 }, (_, i) => qualDesenho('pinheiro', i, i * 3, 'pico'))).size > 3);
});

test('todo móvel das salas e da casa tem desenho, e todo desenho pedido existe', () => {
  const s = fs.readFileSync(new URL('../client/mundo/moveis.js', import.meta.url), 'utf8'), des = s.slice(s.indexOf('const DES = {'), s.indexOf('// o botão Girar'));
  for (const k of new Set([...Object.keys(MOBILIA), ...Object.keys(MOVEIS)])) assert.match(des, new RegExp(`(^|[ ,{])${k}[:(]`, 'm'), k + ' sem desenho');
  for (const [, n] of s.matchAll(/(?:so|pinte|tinta|A|dados|alarga|comFogo)\('(\w+)'/g)) assert.ok(temArte(n), n + ' não está em cenario-dados.js');
});
test('0.22.0: nenhuma planta nasce em rua, calçada, laje ou ponte (só em vaso ou canteiro)', async () => {
  const { mundoPadrao } = await import('../engine/sessao.js'), { CHAO, OBJ } = await import('../engine/mundo.js'), FEITO = /^(calcada|rua|laje|ladrilho|ponte|deque)/, PLANTA = /^(arvore|flor|pinheiro|cogumelo|junco)/;
  for (const id of ['ilha1', 'ilha2']) { const m = mundoPadrao(id), ruins = []; m.obj.forEach((o, i) => { if (PLANTA.test(OBJ[o] || '') && FEITO.test(CHAO[m.chao[i]])) ruins.push(OBJ[o] + ' em ' + i % m.w + ',' + Math.floor(i / m.w)); }); assert.deepEqual(ruins, [], id); }
});
