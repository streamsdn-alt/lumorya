// 0.14.0: dia e noite, cada um com as suas criaturas.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ENCONTROS, HORARIO, horarioDe, andaAgora, porRaridade } from '../content/encontros.js'; import { ESPECIES } from '../content/especies.js'; import { CICLO } from '../content/segredos.js'; import { PERIODOS } from '../content/regras.js';
import { periodoDe, periodoDoJogo } from '../engine/jogador.js'; import { Aparicoes } from '../engine/aparicoes.js'; import { mundoPadrao } from '../engine/sessao.js'; import { criarRng } from '../engine/rng.js';
const MEIO = CICLO.minutosPorDia / 2 * 60000, DIA = Math.ceil(1798000000000 / (MEIO * 2)) * MEIO * 2 + MEIO;   // meio-dia do jogo
test('relógio: dia das 6h às 18h, noite das 18h às 6h', () => {
  for (const [h, p] of [[0, 1], [5.9, 1], [6, 0], [12, 0], [17.9, 0], [18, 1], [23.9, 1]]) assert.equal(periodoDe(h / 24), p, `${h}h`); assert.equal(PERIODOS.nomes.length, 2); assert.equal(periodoDoJogo(DIA), 0); assert.equal(periodoDoJogo(DIA + MEIO), 1);
});
test('divisão: ninguém repetido, ninguém esquecido, e toda região tem todas as raridades de dia e de noite', () => {
  const l = [...HORARIO.dia, ...HORARIO.noite]; assert.equal(new Set(l).size, l.length); for (const sp of l) assert.ok(ESPECIES[sp], sp);
  for (const [r, L] of Object.entries(ENCONTROS)) { for (const [sp] of L) assert.equal(horarioDe(sp) == null, ESPECIES[sp].raridade === 'epico', `${sp} em ${r}`); for (const p of [0, 1]) for (const rar of ['comum', 'incomum', 'raro', 'epico']) assert.ok(porRaridade(r, rar, p).length, `${r} ${rar} ${p}`); }
});
test('virada: as criaturas trocam de turno, com a mesma raridade; prismáticos e quem está em batalha ficam', () => {
  for (const [ilha, reg] of [['ilha1', 'campo'], ['ilha1', 'vulcao'], ['fenda', 'fenda']]) {
    let t = DIA; const A = new Aparicoes(mundoPadrao(ilha), criarRng(7), () => t), antes = A.lista(reg, 1); assert.ok(antes.length > 10); assert.ok(antes.every(b => andaAgora(b.sp, 0)));
    const doDia = A.passo(reg).filter(q => horarioDe(q.bicho.sp) === 0), [presa, pris] = doDia; pris.bicho.shiny = true; assert.ok(!A.segurar(presa.bicho.id, 1).erro); const [idA, idB] = [presa.bicho.id, pris.bicho.id], rar = L => L.map(b => ESPECIES[b.sp].raridade).join();
    const r0 = rar(A.lista(reg, 1)); t += MEIO; const noite = A.lista(reg, 1); assert.equal(rar(noite), r0); for (const b of noite) assert.ok(andaAgora(b.sp, 1) || b.id === idA || b.id === idB, b.sp); assert.ok(noite.some(b => b.id === idA) && noite.some(b => b.id === idB)); assert.equal(noite.filter(b => b.shiny).length, antes.filter(b => b.shiny).length + (antes.find(b => b.id === idB).shiny ? 0 : 1));
    A.soltar(idA, 1); assert.ok(!A.lista(reg, 1).some(b => b.id === idA)); assert.deepEqual(A.lista(reg, 1).map(b => b.id), A.lista(reg, 2).map(b => b.id));
  }
});
