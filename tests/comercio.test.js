import test from 'node:test';
import assert from 'node:assert/strict';
import { criar } from '../engine/criatura.js';
import { comprarItem, venderItem, precoCriatura, valorDeVenda, venderCriatura, ofertasDoDia, comprarCriatura, itensDaLoja } from '../engine/comercio.js';
import { ITENS } from '../content/itens.js';

import { novoJogador } from '../engine/jogador.js';
const novo = (c = 1000) => ({ ...novoJogador(), time: [criar('lumis', 5)], caixotas: c, itens: {} });
test('loja: compra desconta, não vende o que não tem preço, não deixa ficar devendo', () => {
  const j = novo(100);
  assert.deepEqual(comprarItem(j, 'pocao', 2), { ok: true, total: 80 }); assert.equal(j.caixotas, 20); assert.equal(j.itens.pocao, 2);
  assert.equal(comprarItem(j, 'pocao', 1).ok, false); assert.equal(j.caixotas, 20);
  assert.equal(comprarItem(j, 'caixa_arcana', 1).ok, false); assert.equal(comprarItem(j, 'caixa_soberana', 1).ok, false);
  for (const q of [0, -1, 1.5, 1000, NaN, '2']) assert.equal(comprarItem(j, 'pocao', q).ok, false, String(q));
  assert.ok(!itensDaLoja().some(k => ITENS[k].cat === 'pedra' || ITENS[k].cat === 'pergaminho'));
});
test('loja: vender paga o valor e nunca rende lucro na revenda', () => {
  const j = novo(0); j.itens.pedra_fogo = 1; j.itens.pocao = 3;
  assert.equal(venderItem(j, 'pedra_fogo', 1).total, 200); assert.equal(j.itens.pedra_fogo, undefined);
  assert.equal(venderItem(j, 'pocao', 4).ok, false); assert.equal(venderItem(j, 'pocao', -1).ok, false);
  for (const k in ITENS) if (ITENS[k].preco) assert.ok(ITENS[k].valor < ITENS[k].preco, k);
});
test('mercado: preço sobe com nível, estágio e prismático; venda paga 25%; lendária não se compra e vende a partir de 2.000', () => {
  const a = precoCriatura(criar('brotto', 5)), b = precoCriatura(criar('brotto', 15)), c = precoCriatura(criar('brotto', 15, { est: 1 })), d = precoCriatura(criar('brotto', 15, { est: 1, shiny: true }));
  assert.ok(a < b && b < c && c < d); assert.equal(d, c * 5);
  assert.equal(valorDeVenda(criar('brotto', 5)), Math.round(a * 0.25));
  assert.equal(precoCriatura(criar('tormentigre', 10)), null); assert.equal(valorDeVenda(criar('tormentigre', 1)), 2080); assert.ok(precoCriatura(criar('key', 10)) > 0, '1.16: a Yurzo deixou de ser lendária e tem preço como as outras'); assert.equal(valorDeVenda(criar('brotto', 1)), Math.round(200 * 1.04 * 0.25));
});
test('mercado: vender tira a criatura, protege a última acordada e anota no histórico', () => {
  const j = novo(0), so = j.time[0];
  assert.equal(venderCriatura(j, so.id).ok, false);
  const b = criar('brotto', 5), k = criar('tormentigre', 5); j.time.push(b); j.armazem.push(k);
  assert.equal(venderCriatura(j, k.id).ok, true); assert.equal(j.historico[0].nome, 'Sorvhael'); j.caixotas = 0;
  const r = venderCriatura(j, b.id); assert.ok(r.ok); assert.equal(j.caixotas, r.total); assert.equal(j.time.length, 1);
  assert.equal(venderCriatura(j, b.id).ok, false);
});
test('mercado: ofertas do dia são estáveis, sem lendária nem inicial; cada uma só pode ser comprada uma vez', () => {
  for (let dia = 1; dia < 400; dia++) { const o = ofertasDoDia(dia, 8); assert.equal(o.length, 4); assert.equal(new Set(o.map(x => x.sp)).size, 4); for (const x of o) { assert.ok(!['key', 'lumis', 'cascal', 'cristil'].includes(x.sp)); assert.ok(x.preco > 0 && x.lv >= 6 && x.lv <= 9); } }
  assert.deepEqual(ofertasDoDia(77, 8), ofertasDoDia(77, 8));
  const j = novo(100000), antes = j.caixotas, r = comprarCriatura(j, 77, 0, 8);
  assert.ok(r.ok); assert.equal(j.caixotas, antes - r.total); assert.equal(j.time.length, 2); assert.equal(j.time[1].hp > 0, true);
  assert.equal(comprarCriatura(j, 77, 0, 8).ok, false);
  assert.equal(comprarCriatura(novo(0), 77, 1, 8).ok, false);
});
