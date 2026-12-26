// 1.24: os desenhos novos das 276 formas (cinco vistas, prismático), o movimento de cada jeito e os efeitos vivos
import test from 'node:test';
import assert from 'node:assert/strict';
import { ESPECIES } from '../content/especies.js';
import { VISTAS_DADOS } from '../client/sprites/vistas-dados.js';
import { VISTAS, TAM, PES, pontosDaVista, pontosDoQuadro, medidaDaVista, vistaDaDirecao, espelhaVista, caixaDaForma, temSprite } from '../client/sprites/criaturas.js';
import { ASAS, CHAMA, COPA, BALANCA, JEITO_DE_ANDAR, jeitoDeAndar, virar, olharParado } from '../client/sprites/andar.js';
import { efeitosDe, NOMES_DOS_EFEITOS, efeitoVivo, EFEITOS } from '../client/sprites/efeitos-vivos.js';
const FORMAS = Object.keys(ESPECIES).flatMap(sp => ESPECIES[sp].formas.map((f, est) => ({ sp, est, nome: f.nome })));

test('ninguém fica duro: toda forma se mexe parada e andando, de todos os lados, sem sair do quadro nem perder pedaço', () => {
  for (const { sp, est, nome } of FORMAS) for (const v of est ? 'FDLC' : 'FL') {
    const cheio = g => { let n = 0; for (const q of g) n += q > 0; return n; }, base = cheio(pontosDaVista(sp, est, v).pontos);
    for (const [tipo, quadros] of [['parado', [0, 2, 4, 6].map(q => pontosDoQuadro(sp, est, q, null, v))], ['andando', [0, 1, 2, 3].map(a => pontosDoQuadro(sp, est, 0, a, v))]]) {
      assert.ok(new Set(quadros.map(g => g.join())).size >= (tipo === 'parado' ? 2 : 3), `${nome} ${v} ${tipo}: não se mexe`);
      for (const g of quadros) { const n = cheio(g); assert.ok(n > base * 0.8 && n < base * 1.25, `${nome} ${v} ${tipo}: ${n} de ${base} pontos`); }
    }
  }
});
test('virar: a criatura olha para onde anda, em oito direções; parado de costas, vira para a tela', () => {
  const anda = (dx, dy) => { const s = {}; for (let i = 0; i < 20; i++) virar(s, dx, dy); return s.vira; };
  assert.deepEqual([[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y]) => anda(x, y)), [0, 1, 2, 3, 4, 5, 6, 7]);
  const s = {}; virar(s, 0, 0); assert.equal(s.vira, undefined); for (let d = 0; d < 8; d++) { assert.equal(olharParado(d, 0.5), d); assert.ok([0, 4, 5].includes(olharParado(d, 3))); }
});
