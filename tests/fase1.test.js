// Fase 1 da grande atualização: a moeda se chama ouro e várias criaturas mudaram de nome, sem mexer em nenhuma chave gravada.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ESPECIES, NOMES_ANTIGOS, nomeDoRegistro } from '../content/especies.js';
import { MOEDA } from '../content/regras.js';
import { ENCONTROS } from '../content/encontros.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { criar, forma } from '../engine/criatura.js';
import { Sessao } from '../engine/sessao.js';
import { comprarItem } from '../engine/comercio.js';

const NOMES = {
  drakim: ['Druvo', 'Druvanka', 'Druvankor'], key: ['Yurzo', 'Yurzade', 'Yurzadun'], ferrito: ['Tobrun', 'Tobrugal', 'Tobrugalto'], cactim: ['Glyvu', 'Glyvura', 'Glyvuris'],
  esporim: ['Nubru', 'Nubrugo', 'Nubrugosh'], nevim: ['Nipro', 'Nipraru', 'Nipranoe'], seixim: ['Duxi', 'Duxano', 'Duxanoth'], plumin: ['Trizo', 'Trizane', 'Trizanel'],
  chispim: ['Fizco', 'Fizcaro', 'Fizcarune'], lumis: ['Quibo', 'Quibara', 'Quibarun'], umbri: ['Ezuvi', 'Ezuviko', 'Ezuvikoth'], fumix: ['Ozen', 'Ozemar', 'Ozemarun'],
  cristil: ['Fliku', 'Flikune', 'Flikunesh'], cascal: ['Mulbi', 'Mulbano', 'Mulbanoe'], lumaris: ['Lhozi', 'Lhozira', 'Lhozirane'], borbul: ['Gludo', 'Gludora', 'Gludorim'],
  polpim: ['Xufi', 'Xufino', 'Xufinel'], nimbu: ['Zefiko', 'Zefikar', 'Zefikarun'], brasquito: ['Vimbo', 'Vimbunga', 'Vimbungash'], estal: ['Mofru', 'Mofrundo', 'Mofrundare'],
  brotto: ['Lhumbe', 'Lhumbera', 'Lhumberac'], gotal: ['Plibo', 'Plibara', 'Plibarun'], raiuki: ['Lelumo', 'Lelumare', 'Lelumarek'], tortuga: ['Fopi', 'Fopinelo', 'Fopinelune'],
};
// todo o código que vira tela ou resposta do servidor
const FONTES = ['client', 'content', 'engine', 'server'].flatMap(function listar(p) { return fs.readdirSync(p, { withFileTypes: true }).flatMap(e => e.isDirectory() ? listar(path.join(p, e.name)) : /\.(js|html|css)$/.test(e.name) ? [path.join(p, e.name)] : []); });

test('nomes: as 72 formas das 24 espécies de sempre têm o mesmo nome e a mesma chave interna (as espécies novas vêm depois delas)', () => {
  assert.equal(Object.keys(NOMES).length, 24); assert.deepEqual(Object.keys(ESPECIES).slice(0, 24).sort(), Object.keys(NOMES).sort());
  for (const [k, nomes] of Object.entries(NOMES)) assert.deepEqual(ESPECIES[k].formas.map(f => f.nome), nomes, k);
  for (const tabela of Object.values(ENCONTROS)) for (const [sp] of tabela) assert.ok(ESPECIES[sp], sp);
});
test('nomes: criatura gravada antes da troca continua sendo a mesma, só com o nome novo', () => {
  const antiga = JSON.parse('{"caixotas":130,"itens":{"caixa_comum":4},"time":[{"id":"m1","sp":"polpim","est":2,"lv":24,"xp":10,"hp":50,"treino":0,"hab":["esguicho"],"aprendidas":["esguicho"],"shiny":true}],"armazem":[{"id":"m2","sp":"lumaris","est":0,"lv":3,"xp":0,"hp":20,"treino":0,"hab":["bolhas"],"aprendidas":["bolhas"],"prismático":false}]}');
  normalizar(antiga);
  assert.equal(antiga.caixotas, 130, 'o saldo continua na chave caixotas');
  assert.equal(forma(antiga.time[0]).nome, 'Xufinel'); assert.equal(antiga.time[0].shiny, true); assert.equal(antiga.time[0].lv, 24);
  assert.equal(forma(antiga.armazem[0]).nome, 'Lhozi');
  assert.equal(forma(criar('lumis', 12, { est: 1 })).nome, 'Quibara');
});
test('nomes: nenhum nome antigo sobra no código, e o histórico gravado com nome antigo aparece com o novo', () => {
  assert.equal(Object.keys(NOMES_ANTIGOS).length, 0, 'jogo novo: nenhum nome foi trocado ainda');
  for (const arq of FONTES.filter(a => !/-dados\.js$/.test(a))) assert.doesNotMatch(fs.readFileSync(arq, 'utf8'), /Box ?World|Caixote|monstrinho|Pok[eé]/i, arq + ' ainda cita o jogo de onde a base veio');
  assert.equal(nomeDoRegistro({ nome: 'Druvo' }), 'Druvo');
});
test('moeda: um nome só, em MOEDA, e nenhuma "Caixota" em texto que vai para a tela', () => {
  assert.equal(MOEDA.nome, 'ouro'); assert.equal(MOEDA.sigla, 'de ouro');
  assert.equal(MOEDA.texto(1), '1 de ouro'); assert.equal(MOEDA.texto(0), '0 de ouro'); assert.equal(MOEDA.texto(250), '250 de ouro'); assert.equal(MOEDA.curto(40), '40 de ouro');
  for (const arq of FONTES) assert.ok(!/Caixotas?(?![A-Za-z_])/.test(fs.readFileSync(arq, 'utf8')), arq + ' ainda escreve Caixota');   // CAIXOTAS_… e a chave caixotas são internas
  assert.ok(fs.readFileSync('content/regioes.js', 'utf8').includes('Cidade do Farol'), 'a vila mantém o nome');
});
test('moeda: a chave gravada continua caixotas, e os textos de prêmio e de falta falam em ouro', async () => {
  const j = novoJogador(); assert.ok('caixotas' in j && !('boxcoins' in j) && !('moedas' in j));
  j.caixotas = 5; const r = comprarItem(j, 'pocao', 1);
  assert.equal(r.ok, false); assert.match(r.motivo, /^Faltam \d+ de ouro\.$/); assert.equal(j.caixotas, 5);
  // vitória pela Sessao: a linha do prêmio usa o nome novo e o valor entra em caixotas
  const s = new Sessao(novoJogador(), () => 0.5); await s.chamar('escolherInicial', ['lumis']);
  s.j.time[0].lv = 30; s.j.time[0].hp = 999; s.regiao = 'campo'; await s.chamar('entrarRegiao', ['campo']);
  const fichas = await s.chamar('selvagens', [1]); assert.ok(fichas.ok, JSON.stringify(fichas));
  const ab = await s.chamar('encontrar', [fichas.lista[0].id]); assert.ok(ab.ok, JSON.stringify(ab));
  const antes = s.j.caixotas; let fim = null;
  for (let i = 0; i < 60 && !fim; i++) { s.b.s.lados[1].time[0].hp = 1; const t = await s.chamar('turno', [{ t: 'hab', id: s.j.time[0].hab[0] }]); assert.ok(t.ok, JSON.stringify(t)); fim = t.fim; }
  assert.equal(fim.tipo, 'vitoria'); assert.ok(s.j.caixotas > antes);
  assert.equal(fim.linhas[0], `Você ganhou ${MOEDA.texto(s.j.caixotas - antes)}.`);
});
