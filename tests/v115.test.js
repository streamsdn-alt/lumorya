// 1.15.0: chat do mundo (limpeza do texto) e ícones dos itens.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAT, limparFala } from '../content/chat.js';
import { ITENS } from '../content/itens.js';
import { ICONE_DO_ITEM, DESENHOS } from '../client/icones.js';
import { CENARIO } from '../client/mundo/cenario-dados.js';

test('chat: a fala é uma linha de texto simples, com no máximo 120 letras', () => {
  assert.equal(limparFala('  oi   pessoal \n\t tudo\u0000bem?\u200b '), 'oi pessoal tudo bem?');
  assert.equal(limparFala('<b>negrito</b> & "aspas"'), '<b>negrito</b> & "aspas"', 'marcação fica como texto (a tela escreve com textContent)');
  for (const ruim of [null, undefined, 7, {}, [], '', '   ', '\n\r\t', '\u0007\u200e\u202e']) assert.equal(limparFala(ruim), '');
  assert.equal([...limparFala('ç'.repeat(300))].length, CHAT.max); assert.equal([...limparFala('🐉'.repeat(300))].length, CHAT.max, 'conta letras, não pedaços de letra');
  assert.equal(limparFala('a'.repeat(119) + ' b'), 'a'.repeat(119), 'o corte não deixa espaço no fim');
  assert.equal(limparFala('texto\u202einvertido'), 'texto invertido', 'sem caracteres que viram a direção do texto');
  assert.ok(CHAT.max === 120 && CHAT.guarda === 30 && CHAT.intervalo >= 1000 && CHAT.porJanela <= 10);
});

test('ícones: todo item tem o seu, com desenho que existe; dois itens nunca têm desenho e cor iguais', () => {
  const vistos = new Map();
  for (const k of Object.keys(ITENS)) {
    const i = ICONE_DO_ITEM[k]; assert.ok(i, `${k} sem ícone próprio`); assert.ok(DESENHOS[i[0]] || CENARIO[i[0]], `${k}: desenho "${i[0]}" não existe`); assert.match(i[1], /^#[0-9a-f]{6}$/i, k);
    const chave = i.join(); assert.ok(!vistos.has(chave), `${k} e ${vistos.get(chave)} têm o mesmo ícone`); vistos.set(chave, k);
  }
  for (const k of Object.keys(ICONE_DO_ITEM)) assert.ok(ITENS[k], `ícone para um item que não existe: ${k}`);
});
