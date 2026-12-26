import test from 'node:test';
import assert from 'node:assert/strict';
import { ESPECIES, especiesDaIlha, ilhaDe, LENDARIOS, tiposDe } from '../content/especies.js';
import { HABILIDADES } from '../content/habilidades.js';
import { ENCONTROS } from '../content/encontros.js';
import { REGIOES } from '../content/regioes.js';
import { ELEMENTOS, LENDARIO, PERIODOS } from '../content/regras.js';
import { periodoDe } from '../engine/jogador.js';

const TRES = Object.keys(ESPECIES).filter(k => ESPECIES[k].formas.length === 3), NF = Object.values(ESPECIES).reduce((n, e) => n + e.formas.length, 0);
test('96 espécies (1.16): 45 em cada ilha, 15 por período, e três lendários por ilha (um por período); 276 formas, nomes sem repetição', () => {
  const ids = Object.keys(ESPECIES); assert.equal(ids.length, 96); assert.equal(NF, 276); assert.equal(TRES.length, 90);
  for (const i of [1, 2]) {
    const l = especiesDaIlha(i); assert.equal(l.length, 45, 'ilha ' + i);
    for (const p of [0, 1, 2]) assert.equal(l.filter(k => ESPECIES[k].periodo === p).length, 15, `ilha ${i}, ${PERIODOS.nomes[p]}`);
    const lendas = LENDARIOS.filter(k => ilhaDe(k) === i); assert.equal(lendas.length, 3); assert.deepEqual(lendas.map(k => ESPECIES[k].periodo).sort(), [0, 1, 2], 'um lendário por período');
    for (const el of Object.keys(ELEMENTOS)) assert.ok(l.filter(k => tiposDe(k).includes(el)).length >= 3, `ilha ${i}: poucos de ${el}`);
  }
  assert.deepEqual([...LENDARIOS].sort(), ['cervalva', 'colossucata', 'lobreu', 'miragrifo', 'serpelago', 'tormentigre']);
  for (const k of LENDARIOS) { const L = LENDARIO[k]; assert.ok(L && L.mapa === 'ilha' + ilhaDe(k) && L.periodo === ESPECIES[k].periodo, k); assert.equal(ESPECIES[k].formas.length, 1, k + ': lendário não evolui'); }
  assert.equal(ESPECIES.key.raridade, 'epico', 'a Yurzo deixou de ser lendária');
  for (const k of ids) { const e = ESPECIES[k]; assert.ok(ELEMENTOS[e.el], k); assert.ok([0, 1, 2].includes(e.periodo), k + ' sem período'); if (e.el2) { assert.ok(ELEMENTOS[e.el2], k); assert.notEqual(e.el, e.el2, k); } }
  const nomes = ids.flatMap(k => ESPECIES[k].formas.map(f => f.nome)); assert.equal(new Set(nomes).size, 276, 'nomes repetidos: ' + nomes.filter((n, i) => nomes.indexOf(n) !== i));
  assert.equal(PERIODOS.nomes.length, 3); assert.deepEqual([0.25, 0.3, 0.58, 0.59, 0.9, 0.92, 0, 0.24].map(periodoDe), [0, 0, 0, 1, 1, 2, 2, 2], 'manhã 6h–14h, tarde 14h–22h, noite 22h–6h');
});
test('toda forma tem atributos crescentes e golpes que existem', () => {
  for (const [id, sp] of Object.entries(ESPECIES)) {
    assert.equal(sp.formas.length, sp.raridade === 'lendario' ? 1 : 3, id);
    sp.formas.forEach((f, i) => {
      assert.equal(f.base.length, 5, f.nome);
      for (const h of f.aprende) assert.ok(HABILIDADES[h], `${f.nome}: golpe ${h} não existe`);
      if (i) f.base.forEach((v, j) => assert.ok(v >= sp.formas[i - 1].base[j], `${f.nome}: atributo ${j} caiu`));
    });
    assert.equal(sp.formas[0].aprende.length, sp.raridade === 'lendario' ? 4 : 2, id);
    assert.ok(sp.formas[0].aprende.some(h => HABILIDADES[h].custo === 0), `${id}: sem golpe básico de custo 0`);
    assert.ok(sp.formas.flatMap(f => f.aprende).some(h => tiposDe(id).includes(HABILIDADES[h].el)), `${id}: nenhum golpe de um dos tipos dele`);
    assert.ok(sp.desc !== '' && sp.personalidade && sp.habitat && sp.esp, id); for (const f of sp.formas) assert.ok(f.desc && f.desc.length <= 130, f.nome);
  }
});
test('encontros: toda região com selvagens tem pelo menos 4 espécies em cada período, só da ilha dela; toda espécie aparece em algum lugar e lendário nunca', () => {
  const vistas = new Set();
  for (const r of REGIOES) {
    if (!r.niveis || r.id === 'arena' || r.id === 'arena2') { assert.equal(ENCONTROS[r.id], undefined, r.id); continue; }
    const t = ENCONTROS[r.id]; assert.ok(t, r.id); assert.equal(new Set(t.map(x => x[0])).size, t.length, r.id + ': espécie repetida');
    for (const [sp, p] of t) { assert.ok(ESPECIES[sp], sp); assert.ok(p > 0); assert.equal('ilha' + ilhaDe(sp), r.mapa || 'ilha1', `${sp} em ${r.id}`); assert.notEqual(ESPECIES[sp].raridade, 'lendario', sp); vistas.add(sp); }
    for (const p of [0, 1, 2]) assert.ok(t.filter(([sp]) => ESPECIES[sp].periodo === p).length >= 4, `${r.id}: poucas espécies ${PERIODOS.quando[p]}`);
  }
  for (const id of Object.keys(ESPECIES)) assert.equal(vistas.has(id), ESPECIES[id].raridade !== 'lendario', id);
});
