// O cenário novo (1.25): todo objeto do mapa tem desenho, os marcos não mexem no que já estava no mapa e ninguém fica preso.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MOBILIA } from '../content/casa.js';
import { MOVEIS } from '../content/interiores.js';
import { ICONE_DO_ITEM } from '../client/icones.js';
import { gerarMundo, OBJ, CHAO, SOLIDO_OBJ } from '../engine/mundo.js';
import { MAPAS, REGIOES } from '../content/regioes.js';
import { VARIEDADES, EFEITO, qualDesenho } from '../client/mundo/objetos.js';
import { AMBIENTE } from '../client/mundo/ambiente.js';
import { CIDADES } from '../content/cidade.js';
import { portaisDe } from '../engine/caminhos.js';
import { temArte } from '../client/mundo/arte.js';

const anda = m => { const v = new Uint8Array(m.w * m.h), f = [[Math.floor(m.inicio.x), Math.floor(m.inicio.y)]]; v[f[0][1] * m.w + f[0][0]] = 1; for (let i = 0; i < f.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = f[i][0] + a, y = f[i][1] + b, k = y * m.w + x; if (x < 0 || y < 0 || x >= m.w || y >= m.h || v[k] || m.solido[k]) continue; v[k] = 1; f.push([x, y]); } return v; };
test('todo objeto do mapa tem desenho, e cada lugar escolhe sempre o mesmo', () => {
  for (const o of OBJ.filter(Boolean)) assert.ok(VARIEDADES[o], o + ' sem desenho');
  for (const k in VARIEDADES) for (const n in VARIEDADES[k]) assert.ok(temArte(n), n + ' não está em cenario-dados.js');
  for (const n in EFEITO) assert.ok(temArte(n) && AMBIENTE[EFEITO[n]], n);
  assert.equal(qualDesenho('arvore', 12, 30, 'campo'), qualDesenho('arvore', 12, 30, 'campo'));
  assert.ok(new Set(Array.from({ length: 60 }, (_, i) => qualDesenho('pinheiro', i, i * 3, 'pico'))).size > 3);
});
test('os marcos entram por último: baús, mestres, portas e trilhas ficam onde estavam, e nada do que se alcançava fica preso', () => {
  for (const id in MAPAS) {
    const antes = gerarMundo(id, { marcos: false }), m = gerarMundo(id), a = anda(antes), d = anda(m);
    for (const k of ['pontos', 'npcs', 'portas', 'usos', 'inicio']) assert.deepEqual(m[k], antes[k], id + ' ' + k);
    assert.deepEqual([m.tuneis, m.ninhos, m.achados, m.portais], [antes.tuneis, antes.ninhos, antes.achados, antes.portais]); assert.deepEqual(m.trilha, antes.trilha); let presos = 0, livres = 0;
    for (let i = 0; i < m.solido.length; i++) { if (m.trilha[i] === 1) assert.equal(m.solido[i], antes.solido[i], 'trilha fechada'); if (a[i]) { livres++; if (!m.solido[i] && !d[i]) presos++; } }
    assert.ok(presos < livres * 0.004, `${id}: ${presos} tiles presos de ${livres}`);
    for (const p of [...m.pontos.filter(q => !q.def.especial), ...m.npcs]) { const x = Math.floor(p.x), y = Math.floor(p.y); assert.ok([[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]].some(([q, r]) => d[(y + r) * m.w + x + q]), id + ' sem acesso a ' + p.id); }
    const pecas = m.estruturas.filter(e => /^p\d+_/.test(e.id)); assert.ok(pecas.length > 30, id + ': peças ' + pecas.length); assert.ok(pecas.filter(e => e.tipo.startsWith('g_')).length >= 8);
    for (const e of pecas) { assert.ok(e.w <= 5 && e.h <= 3, e.id + ' maior que uma casa'); for (const f of m.estruturas) assert.ok(e.id === f.id || e.x >= f.x + f.w || f.x >= e.x + e.w || e.y >= f.y + f.h || f.y >= e.y + e.h, e.id + ' em cima de ' + f.id); }
  }
});
test('a lava fica só no vulcão e não se pisa; o gelo liso se pisa', () => {
  const m = gerarMundo('ilha1'); let lava = 0, gelo = 0;
  m.chao.forEach((c, i) => { if (CHAO[c] === 'lava') { lava++; assert.ok(m.solido[i] && ['vulcao', 'pedreira'].includes(REGIOES[m.reg[i]].id)); } if (CHAO[c] === 'gelo_liso' && !m.pontos.some(p => Math.floor(p.y) * m.w + Math.floor(p.x) === i) && !(m.solido[i] && SOLIDO_OBJ.has(OBJ[m.obj[i]]))) { gelo++; assert.equal(m.solido[i], 0); } });
  assert.ok(lava > 60 && gelo > 60);
});

test('cidade nova: ruas, praça e enfeites não mudam baú, desafiante nem trilha; tudo que é enfeite tem desenho e nenhum tapa porta', () => {
  for (const id in MAPAS) {
    const m = gerarMundo(id), v = gerarMundo(id, { cidade: false }), d = anda(m);
    for (const k of ['pontos', 'npcs', 'portas', 'usos', 'inicio', 'trilha']) assert.deepEqual(m[k], v[k], id + ' ' + k);
    for (const [tipo] of CIDADES[id].enfeites) assert.ok(temArte(tipo), tipo);
    assert.equal(m.estruturas.length - v.estruturas.length, CIDADES[id].enfeites.length, id + ': um enfeite não coube');
    for (const p of m.portas) for (const x of [p.x - 0.3, p.x + 0.3]) assert.ok(d[p.y * m.w + Math.floor(x)], id + ' porta ' + p.id);
    const [px, py] = portaisDe(m).filter(p => p.id === m.cidade).map(p => [Math.floor(p.x), Math.floor(p.y)])[0]; for (let y = py - 1; y <= py + 1; y++) for (let x = px - 1; x <= px + 1; x++) assert.ok(d[y * m.w + x], id + ': o disco de viagem precisa de lugar livre');
  }
  const m = gerarMundo('ilha1'), n = k => m.chao.reduce((a, c) => a + (CHAO[c] === k), 0); assert.ok(n('rua') > 150 && n('calcada') > 80);
});
test('todo móvel das salas e da casa tem desenho, e todo desenho pedido existe', () => {
  const s = fs.readFileSync(new URL('../client/mundo/moveis.js', import.meta.url), 'utf8'), des = s.slice(s.indexOf('const DES = {'), s.indexOf('// o botão Girar'));
  for (const k of new Set([...Object.keys(MOBILIA), ...Object.keys(MOVEIS)])) assert.match(des, new RegExp(`(^|[ ,{])${k}[:(]`, 'm'), k + ' sem desenho');
  for (const [, n] of s.matchAll(/(?:so|pinte|tinta|A|dados|alarga|comFogo)\('(\w+)'/g)) assert.ok(temArte(n), n + ' não está em cenario-dados.js');
});
test('todo ícone pintado existe, e cada item continua com um ícone só dele', () => {
  const s = fs.readFileSync(new URL('../client/icones.js', import.meta.url), 'utf8'), lista = s.match(/fromEntries\('([^']+)'/)[1].split(' '), porCor = [...s.matchAll(/'(\w+)#(\w+)': '(i_\w+)'/g)];
  for (const n of [...lista.map(k => 'i_' + k), ...porCor.map(q => q[3]), 'i_pergaminho', 'i_pedra_agua']) assert.ok(temArte(n), n);
  assert.equal(new Set(porCor.map(q => q[3])).size, porCor.length); const itens = Object.values(ICONE_DO_ITEM).map(q => q.join()); for (const [, n, c] of porCor) assert.ok(itens.includes(`${n},#${c}`), n + c);
});
