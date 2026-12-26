import test from 'node:test';
import assert from 'node:assert/strict';
import { criar, atributos, ganharXp } from '../engine/criatura.js';
import { usarItem, equipar } from '../engine/inventario.js';
import { ITENS, PERGAMINHOS } from '../content/itens.js';
import { HABILIDADES } from '../content/habilidades.js';
import { ESPECIES } from '../content/especies.js';
import { XP } from '../content/regras.js';

const sobe = (m, lv) => { while (m.lv < lv) ganharXp(m, XP.paraSubir(m.lv)); };
test('conteúdo: toda habilidade citada existe e toda criatura tem golpe grátis', () => {
  for (const sp in ESPECIES) for (const f of ESPECIES[sp].formas) for (const h of f.aprende) assert.ok(HABILIDADES[h], `${f.nome}: ${h}`);
  for (const sp in ESPECIES) assert.ok(ESPECIES[sp].formas[0].aprende.some(h => HABILIDADES[h].custo === 0), sp);
  for (const c in PERGAMINHOS) for (const h of typeof PERGAMINHOS[c] === 'string' ? [PERGAMINHOS[c]] : Object.values(PERGAMINHOS[c])) assert.ok(HABILIDADES[h], h);
  assert.equal(ITENS.caixa_arcana.preco, undefined); assert.equal(ITENS.caixa_soberana.preco, undefined);
});
test('poção cura sem passar do máximo e não é gasta à toa', () => {
  const j = { itens: { pocao: 2 } }, m = criar('lumis', 5); m.hp = 10;
  assert.equal(usarItem(j, 'pocao', m).ok, true); assert.equal(m.hp, 50); assert.equal(j.itens.pocao, 1);
  m.hp = atributos(m).hp; assert.equal(usarItem(j, 'pocao', m).ok, false); assert.equal(j.itens.pocao, 1);
  m.hp = 0; assert.equal(usarItem(j, 'pocao', m).ok, false);
});
test('reanimador só em desmaiado; remédio limpa condição', () => {
  const j = { itens: { reanimador: 1, remedio: 1 } }, m = criar('lumis', 5);
  assert.equal(usarItem(j, 'reanimador', m).ok, false); m.hp = 0; assert.equal(usarItem(j, 'reanimador', m).ok, true); assert.equal(m.hp, Math.round(atributos(m).hp / 2));
  m.b = { status: { id: 'veneno', turnos: 3 } }; assert.equal(usarItem(j, 'remedio', m, true).ok, true); assert.equal(m.b.status, null); assert.equal(j.itens.remedio, undefined);
});
test('pedra evolui um estágio, mantém prismático e golpes, e respeita elemento e nível', () => {
  const j = { itens: { pedra_fogo: 3, pedra_agua: 1 } }, m = criar('lumis', 12, { shiny: true });
  assert.equal(usarItem(j, 'pedra_agua', m).ok, false); assert.equal(usarItem(j, 'pedra_fogo', m, true).ok, false);
  assert.equal(usarItem(j, 'pedra_fogo', m).ok, true); assert.equal(m.est, 1); assert.equal(m.shiny, true); assert.ok(m.aprendidas.includes('labareda'));
  assert.equal(usarItem(j, 'pedra_fogo', m).ok, false); m.lv = 23; assert.equal(usarItem(j, 'pedra_fogo', m).ok, false); m.lv = 24; assert.equal(usarItem(j, 'pedra_fogo', m).ok, true); assert.equal(m.est, 2); assert.equal(j.itens.pedra_fogo, 1);
});
test('caderno ensina golpe do elemento; supremo exige forma evoluída; equipar valida', () => {
  const j = { itens: { pergaminho_elemental: 2, pergaminho_supremo: 1, pergaminho_ofensivo: 1 } }, m = criar('cristil', 6);
  assert.equal(usarItem(j, 'pergaminho_elemental', m).ok, true); assert.ok(m.aprendidas.includes('canto_das_ondas'));
  assert.equal(usarItem(j, 'pergaminho_elemental', m).ok, false); assert.equal(usarItem(j, 'pergaminho_supremo', m).ok, false);
  assert.equal(usarItem(j, 'pergaminho_ofensivo', m).ok, true); assert.equal(m.hab.length, 4);
  assert.equal(equipar(m, ['sopro_glacial', 'canto_das_ondas']).ok, false);   // sem golpe grátis
  assert.equal(equipar(m, ['estilhaco', 'brasa']).ok, false);                 // não aprendeu
  assert.equal(equipar(m, ['estilhaco', 'canto_das_ondas']).ok, true); assert.deepEqual(m.hab, ['estilhaco', 'canto_das_ondas']);
});
