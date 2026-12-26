import test from 'node:test';
import assert from 'node:assert/strict';
import { criarRng } from '../engine/rng.js';
import { criar } from '../engine/criatura.js';
import { criarBatalha, resolverTurno, acaoIA, multElemento } from '../engine/combate.js';
import { ESPECIES } from '../content/especies.js';

// duelo 1×1 com a IA de lumeiro nos dois lados; devolve [vitórias de A, turnos médios, fração que não terminou]
function duelo(a, b, lv, est, n = 60) {
  let va = 0, turnos = 0, travou = 0;
  for (let i = 0; i < n; i++) {
    const rng = criarRng(1000 + i), s = criarBatalha('npc', [criar(a, lv, { est })], [criar(b, lv, { est })]);
    while (!s.fim && s.turno < 80) resolverTurno(s, [acaoIA(s, 0, rng, 1), acaoIA(s, 1, rng, 1)], rng);
    if (s.fim && s.fim.vencedor === 0) va++; if (!s.fim) travou++; turnos += s.turno;
  }
  return [va / n, turnos / n, travou / n];
}
// 1.16: as formas acompanham os níveis em que elas existem (até o 11 a primeira, do 12 ao 23 a segunda, do 24 em diante a terceira)
const casos = [[3, 0], [10, 0], [18, 1], [30, 2]], ids = Object.keys(ESPECIES);
const R = { turnos: [], forte: [], travou: 0, pares: 0, vit: {} };
// os lendários têm uma forma só e só existem em nível alto: entram na conta apenas contra as formas finais
const fora = (sp, est) => ESPECIES[sp].raridade === 'lendario' && est < 2;
for (const [lv, est] of casos) for (const a of ids) for (const b of ids) {
  if (a >= b || fora(a, est) || fora(b, est)) continue;
  const [v, t, tr] = duelo(a, b, lv, est), m = multElemento(ESPECIES[a].el, ESPECIES[b].el), m2 = multElemento(ESPECIES[b].el, ESPECIES[a].el);
  R.turnos.push([t, lv, a, b]); R.pares++; if (tr > 0) R.travou++;
  if (m > 1) R.forte.push(v); else if (m2 > 1) R.forte.push(1 - v);
  for (const [k, w] of [[a, v], [b, 1 - v]]) { (R.vit[k] ??= []).push(w); }
}
const media = l => l.reduce((x, y) => x + y, 0) / l.length;
if (process.env.VER) {
  const o = [...R.turnos].sort((x, y) => x[0] - y[0]);
  console.log('mais curtos', o.slice(0, 5).map(x => `${x[2]}×${x[3]} nv${x[1]} ${x[0].toFixed(1)}`).join(' | '));
  console.log('mais longos', o.slice(-8).map(x => `${x[2]}×${x[3]} nv${x[1]} ${x[0].toFixed(1)}`).join(' | '));
  console.log('média de turnos', media(R.turnos.map(x => x[0])).toFixed(1), '· vantagem elemental vence', (media(R.forte) * 100).toFixed(0) + '%', '· pares que não terminam', R.travou, 'de', R.pares);
  console.log(Object.entries(R.vit).map(([k, l]) => [k, media(l)]).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${(v * 100).toFixed(0)}%`).join(' · '));
}
test('todo duelo entre as 96 espécies termina (nenhum empate eterno em 80 turnos)', () => { assert.equal(R.travou, 0); });
test('duelos de mesmo nível duram, em média, entre 1,5 e 20 turnos em qualquer par', () => {
  for (const [t, lv, a, b] of R.turnos) assert.ok(t >= 1.5 && t <= 20, `${a} × ${b} nv ${lv}: ${t.toFixed(1)} turnos`);
  const m = media(R.turnos.map(x => x[0])); assert.ok(m >= 3.5 && m <= 9, `média geral ${m.toFixed(1)}`);
});
test('vantagem elemental pesa: o lado com vantagem vence 80% ou mais, na média', () => { assert.ok(media(R.forte) >= 0.8, (media(R.forte) * 100).toFixed(0) + '%'); });
test('nenhuma espécie domina nem é inútil (vitórias médias entre 25% e 75%; épica até 82%; lendária, que é a mais difícil de enfrentar, até 92%)', () => {
  for (const [k, l] of Object.entries(R.vit)) { const v = media(l), teto = { lendario: 0.92, epico: 0.82 }[ESPECIES[k].raridade] || 0.75; assert.ok(v >= 0.25 && v <= teto, `${k}: ${(v * 100).toFixed(0)}%`); }
});
