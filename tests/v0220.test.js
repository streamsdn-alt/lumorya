// 0.22.0: formas pela luz. Uma vez por batalha, três turnos, e tudo volta como era.
import test from 'node:test'; import assert from 'node:assert/strict';
import { criar, atributos } from '../engine/criatura.js'; import { criarRng } from '../engine/rng.js'; import { criarBatalha, resolverTurno, podeAcender, ativo, attr, encerrar } from '../engine/combate.js'; import { FORMAS_DA_LUZ, ACESA_TURNOS, formaDaLuz } from '../content/regras.js';
const luta = (lv, n = 1) => { const T = k => Array.from({ length: n }, (_, i) => Object.assign(criar(k, lv), { id: k + i })), s = criarBatalha('selvagem', T('quibo'), T('mulbi')); for (const L of s.lados) for (const m of L.time) m.hp = 9e6; return s; }, golpe = (s, l, o = {}) => ({ t: 'hab', id: ativo(s, l).hab[0], ...o });
test('o nível libera a forma, da Brasa ao Clarão', () => { assert.equal(formaDaLuz(FORMAS_DA_LUZ[0].nivel - 1), -1); FORMAS_DA_LUZ.forEach((f, i) => assert.equal(formaDaLuz(f.nivel), i)); assert.equal(podeAcender(luta(2), 0), -1); });
test('acende antes do golpe, dura três turnos, volta igual e não acende de novo', () => {
  const s = luta(20), rng = criarRng(3), m = ativo(s, 0), antes = attr(m, 'atk'), ficha = JSON.stringify(atributos(m)); let ev = resolverTurno(s, [golpe(s, 0, { acende: true }), { t: 'passa' }], rng);
  assert.ok(ev.findIndex(e => e.t === 'acendeu') < ev.findIndex(e => e.t === 'usa')); assert.ok(m.b.acesa); m.b.buffs = {}; assert.ok(Math.abs(attr(m, 'atk') / antes - FORMAS_DA_LUZ[1].forca) < 0.001);
  for (let i = 1; i < ACESA_TURNOS; i++) ev = resolverTurno(s, [{ t: 'passa' }, { t: 'passa' }], rng); assert.ok(ev.some(e => e.t === 'apagou_luz')); assert.equal(m.b.acesa, null); assert.equal(attr(m, 'atk'), antes);
  ev = resolverTurno(s, [golpe(s, 0, { acende: true }), { t: 'passa' }], rng); assert.ok(!ev.some(e => e.t === 'acendeu')); encerrar(s); assert.equal(m.b, undefined); assert.equal(JSON.stringify(atributos(m)), ficha);
});
test('quem sai de campo apaga', () => { const s = luta(40, 2), rng = criarRng(4), m = ativo(s, 0); resolverTurno(s, [golpe(s, 0, { acende: true }), { t: 'passa' }], rng); assert.equal(m.b.acesa.n, 2); resolverTurno(s, [{ t: 'troca', i: 1 }, { t: 'passa' }], rng); assert.equal(m.b.acesa, null); assert.equal(podeAcender(s, 0), -1); });
