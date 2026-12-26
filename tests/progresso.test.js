import { semIdentidade } from './_antiga.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarMundo, ehSolido } from '../engine/mundo.js';
import { REGIOES } from '../content/regioes.js';
import { SEGREDOS, BAUS, CHEFES, CAVALEIRO, CICLO } from '../content/segredos.js';
import { ITENS } from '../content/itens.js';
import { ESPECIES } from '../content/especies.js';
import { novoJogador, normalizar, escuridao, ehNoite, cavaleiroHoje } from '../engine/jogador.js';
import { CONQUISTAS, novasConquistas } from '../engine/conquistas.js';
import { criar, atributos } from '../engine/criatura.js';

test('pontos do mapa: os baús, a fenda e 6 lugares do Cavaleiro, todos na região certa e alcançáveis; os bosses saíram dos pontos fixos', () => {
  const m = gerarMundo(), [sx, sy] = REGIOES[0].centro, v = new Uint8Array(m.w * m.h), fila = [[sx, sy]]; v[sy * m.w + sx] = 1;
  while (fila.length) { const [x, y] = fila.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, i = ny * m.w + nx; if (!ehSolido(m, nx, ny) && !v[i]) { v[i] = 1; fila.push([nx, ny]); } } }
  const n = t => m.pontos.filter(p => p.tipo === t).length;
  assert.deepEqual([n('bau'), n('chefe'), n('fenda'), n('cavaleiro'), n('descanso')], [SEGREDOS.ilha1.baus.length, 0, 1, CAVALEIRO.regioes.length, 4]);
  for (const p of m.pontos) {
    const x = Math.floor(p.x), y = Math.floor(p.y);
    assert.equal(REGIOES[m.reg[y * m.w + x]].id, p.def.regiao, p.id);
    if (!p.def.especial) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => v[(y + b) * m.w + x + a]), p.id + ' inalcançável');   // os especiais pedem nadar, voar ou abrir uma toca (tests/v200.test.js)
  }
  assert.deepEqual(gerarMundo().pontos.map(p => [p.x, p.y]), m.pontos.map(p => [p.x, p.y]));
});
test('baús e chefes: itens e espécies existem; chefe tem bem mais vida que a criatura comum', () => {
  for (const b of BAUS) for (const k in b.itens) assert.ok(ITENS[k], k);
  for (const c of CHEFES) {
    assert.ok(ESPECIES[c.sp].formas[c.est], c.id);
    const comum = criar(c.sp, c.lv, { est: c.est }), chefe = Object.assign(criar(c.sp, c.lv, { est: c.est }), { chefe: { vida: 2.6, forca: 1.15 } });
    assert.ok(atributos(chefe).hp > atributos(comum).hp * 2.5 && atributos(chefe).atk > atributos(comum).atk);
  }
});
test('gravação antiga ganha os campos novos sem perder o que tinha', () => {
  const velho = { time: [criar('lumis', 3)], armazem: [], caixotas: 77, itens: { pocao: 2 }, pagas: ['x'], bestiario: { lumis: { 0: 1 } } };
  const j = normalizar(velho);
  assert.equal(j.caixotas, 77); assert.deepEqual(semIdentidade(j).itens, { pocao: 2 }); assert.equal(j.time.length, 1);
  for (const k of ['vencidos', 'baus', 'chefes', 'descobertas', 'conquistas', 'cont']) assert.deepEqual(j[k], {}, k);
  assert.deepEqual(Object.keys(normalizar({ ...novoJogador() })).sort(), Object.keys(novoJogador()).sort());
});
test('dia e noite: meio-dia claro, meia-noite escura, transição contínua', () => {
  assert.equal(escuridao(0.5), 0); assert.equal(escuridao(0), 1); assert.equal(escuridao(0.999), 1);
  for (let h = 0; h < 1; h += 0.001) { const e = escuridao(h); assert.ok(e >= 0 && e <= 1); assert.ok(Math.abs(e - escuridao(h + 0.001)) < 0.02); }
  assert.ok(ehNoite(0.9) && ehNoite(0.1) && !ehNoite(0.5)); assert.ok(CICLO.minutosPorDia > 0);
});
test('Cavaleiro das Cinzas: aparece em cerca de 1 a cada 3 dias, só em região aberta, nunca na Cidade', () => {
  const novo = novoJogador(), tudo = { ...novoJogador(), vencidos: { taiany: 1, guilherme: 1, vitoria: 1 } }; let n = 0;
  for (let d = 20000; d < 23000; d++) {
    const a = cavaleiroHoje(novo, d), b = cavaleiroHoje(tudo, d); if (b) n++;
    if (a) assert.ok(['bosque', 'lago'].includes(a), a); if (b) assert.ok(CAVALEIRO.regioes.includes(b));
    assert.equal(cavaleiroHoje(tudo, d), b);
  }
  assert.ok(n > 850 && n < 1150, String(n));
});
test('conquistas: começam vazias, saem na hora certa e não repetem', () => {
  const j = novoJogador(); assert.deepEqual(novasConquistas(j), []);
  j.time.push(criar('lumis', 1)); j.bestiario.lumis = { 0: 1 };
  assert.deepEqual(novasConquistas(j), ['primeiro']); j.conquistas.primeiro = 1; assert.deepEqual(novasConquistas(j), []);
  j.cont.evolucoes = 1; j.cont.capturas = 10; j.bestiario.brotto = { '0s': 1 }; j.vencidos.joao = 1; j.cont.cavaleiro = 1;
  assert.deepEqual(novasConquistas(j).sort(), ['brilho', 'campeao', 'capturas10', 'cinzas', 'metamorfose']);
  for (const r of REGIOES) j.descobertas[r.id] = 1; assert.ok(novasConquistas(j).includes('explorador'));
  for (const sp in ESPECIES) j.bestiario[sp] = { 0: 1, 1: 1, 2: 1 };
  const n = novasConquistas(j); for (const k of ['pesquisador', 'enciclopedia', 'guardiao', 'chave', 'meio_caminho']) assert.ok(n.includes(k), k);
  assert.ok(!n.includes('colecionador') && !n.includes('mestre'));
  for (const k in CONQUISTAS) if (k !== 'mestre') j.conquistas[k] = 1; assert.deepEqual(novasConquistas(j), ['mestre']);
  assert.ok(Object.keys(CONQUISTAS).length >= 20);
});
