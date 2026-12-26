// 1.24: os desenhos novos das 276 formas (cinco vistas, prismático), o movimento de cada jeito e os efeitos vivos
import test from 'node:test';
import assert from 'node:assert/strict';
import { ESPECIES } from '../content/especies.js';
import { VISTAS_DADOS } from '../client/sprites/vistas-dados.js';
import { VISTAS, TAM, PES, pontosDaVista, pontosDoQuadro, medidaDaVista, vistaDaDirecao, espelhaVista, caixaDaForma, temSprite } from '../client/sprites/criaturas.js';
import { ASAS, CHAMA, COPA, BALANCA, JEITO_DE_ANDAR, jeitoDeAndar, virar, olharParado } from '../client/sprites/andar.js';
import { efeitosDe, NOMES_DOS_EFEITOS, efeitoVivo, EFEITOS } from '../client/sprites/efeitos-vivos.js';
const FORMAS = Object.keys(ESPECIES).flatMap(sp => ESPECIES[sp].formas.map((f, est) => ({ sp, est, nome: f.nome })));

test('as 276 formas têm cinco vistas próprias, normal e prismático, e a da direita é o espelho', () => {
  assert.equal(FORMAS.length, 276); assert.equal(Object.keys(VISTAS_DADOS).length, 276); const vistos = new Set();
  for (const { sp, est, nome } of FORMAS) {
    const vistas = new Set();
    for (const v of VISTAS) {
      const p = pontosDaVista(sp, est, v); assert.ok(p, `${nome} sem a vista ${v}`); assert.equal(p.pontos.length, p.L * p.A); assert.ok(Math.max(...p.pontos) * 3 <= p.cores.length, nome); assert.equal(p.cores.length, p.coresShiny.length);
      const cheio = p.pontos.filter(x => x).length; assert.ok(cheio > 250, `${nome} ${v}: quase vazio`); assert.ok(p.L <= TAM - 6 && p.A <= TAM - PES - 4, `${nome} ${v}: ${p.L}×${p.A} não cabe no quadro`); assert.ok(p.topo >= 0 && p.topo < p.A); vistas.add(p.pontos.join());
    }
    assert.ok(vistas.size >= 4, nome + ': vistas repetidas'); const f = pontosDaVista(sp, est, 'F'), cara = f.pontos.join(); assert.ok(!vistos.has(cara), nome + ': desenho repetido de outra forma'); vistos.add(cara);
    const c = f.cores, s = f.coresShiny; let dif = 0, n = 0; for (const q of f.pontos) if (q) { n++; const i = q * 3; if (Math.abs(c[i - 3] - s[i - 3]) + Math.abs(c[i - 2] - s[i - 2]) + Math.abs(c[i - 1] - s[i - 1]) > 24) dif++; }
    assert.ok(dif > n * 0.25, `${nome}: shiny quase igual ao normal (${dif}/${n})`);
  }
  assert.equal([0, 1, 2, 3, 4, 5, 6, 7].map(vistaDaDirecao).join(''), 'FLLCDDEE'); assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].filter(espelhaVista), [2, 5, 7]);
});
test('ninguém fica duro: toda forma se mexe parada e andando, de todos os lados, sem sair do quadro nem perder pedaço', () => {
  for (const { sp, est, nome } of FORMAS) for (const v of est ? 'FDLC' : 'FL') {
    const cheio = g => { let n = 0; for (const q of g) n += q > 0; return n; }, base = cheio(pontosDaVista(sp, est, v).pontos);
    for (const [tipo, quadros] of [['parado', [0, 2, 4, 6].map(q => pontosDoQuadro(sp, est, q, null, v))], ['andando', [0, 1, 2, 3].map(a => pontosDoQuadro(sp, est, 0, a, v))]]) {
      assert.ok(new Set(quadros.map(g => g.join())).size >= (tipo === 'parado' ? 2 : 3), `${nome} ${v} ${tipo}: não se mexe`);
      for (const g of quadros) { const n = cheio(g); assert.ok(n > base * 0.8 && n < base * 1.25, `${nome} ${v} ${tipo}: ${n} de ${base} pontos`); }
    }
  }
});
test('jeitos, asas, chamas e efeitos só falam de espécies que existem', () => {
  for (const sp of [JEITO_DE_ANDAR, ASAS, CHAMA, COPA, BALANCA].flatMap(Object.keys)) assert.ok(ESPECIES[sp], sp);
  for (const { sp, est, nome } of FORMAS) { assert.match(jeitoDeAndar(sp, est), /^(passos|pulo|flutua|desliza)$/); const e = efeitosDe(sp, est); assert.ok(e.length, nome + ' sem efeito'); for (const k of e) assert.ok(NOMES_DOS_EFEITOS.includes(k), `${nome}: ${k}`); }
  assert.deepEqual(efeitosDe('baleim', 2), ['jato']);
});
test('efeitos vivos: desenham pouco, mudam com o tempo, devolvem a transparência e somem no modo leve', () => {
  const med = medidaDaVista('baleim', 2), conta = (m, t) => { const p = [], c = { globalAlpha: 0.5, set fillStyle(x) {}, fillRect: (...a) => { assert.ok(a.every(Number.isFinite)); p.push(a.join()); } }; efeitoVivo(c, m, 100, 100, t, 0.5, -1, med, 'D'); assert.equal(c.globalAlpha, 0.5); return p; };
  for (const { sp, est, nome } of FORMAS) { let total = 0; const caras = new Set(); for (let t = 0; t < 12; t += 0.25) { const p = conta({ sp, est, id: 'a1' }, t); assert.ok(p.length < 90, nome + ': ' + p.length); total += p.length; caras.add(p.join('|')); } assert.ok(total > 0 && caras.size > 3, nome); }
  EFEITOS.desliga = true; try { assert.equal(conta({ sp: 'lumis', est: 0 }, 1).length, 0); } finally { EFEITOS.desliga = false; }
});
test('virar: a criatura olha para onde anda, em oito direções; parado de costas, vira para a tela', () => {
  const anda = (dx, dy) => { const s = {}; for (let i = 0; i < 20; i++) virar(s, dx, dy); return s.vira; };
  assert.deepEqual([[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y]) => anda(x, y)), [0, 1, 2, 3, 4, 5, 6, 7]);
  const s = {}; virar(s, 0, 0); assert.equal(s.vira, undefined); for (let d = 0; d < 8; d++) { assert.equal(olharParado(d, 0.5), d); assert.ok([0, 4, 5].includes(olharParado(d, 3))); }
});
test('retratos: a pilha de cada forma cabe no quadro; forma ou espécie que não existe não derruba quem desenha', () => {
  for (const { sp, est } of FORMAS) { const b = caixaDaForma(sp, est); assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= TAM && b.y + b.h <= TAM); }
  assert.equal(temSprite('naoexiste', 0), false); assert.deepEqual(medidaDaVista('lobreu', 2), medidaDaVista('lobreu', 0));
});
