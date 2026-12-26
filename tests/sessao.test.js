import test from 'node:test';
import assert from 'node:assert/strict';
import { Sessao, METODOS } from '../engine/sessao.js';
import { novoJogador } from '../engine/jogador.js';
import { criarRng } from '../engine/rng.js';
import { criar, atributos } from '../engine/criatura.js';
import { ENCONTROS } from '../content/encontros.js';

const nova = (semente = 1, agora = 1.8e12) => new Sessao(novoJogador(), criarRng(semente), { agora: () => agora });
const forte = (s, sp = 'lumis') => { const m = criar(sp, 30, { est: 2 }); s.j.time.push(m); s.j.bestiario[sp] = { 2: 1 }; return m; };
function lutar(s, max = 300) {   // usa sempre o melhor golpe disponível; troca quando pedem
  let r; for (let i = 0; i < max && s.b; i++) {
    if (s.b.s.pendente.includes(0)) { r = s.chamar('substituir', [s.b.s.lados[0].time.findIndex(m => m.hp > 0)]); continue; }
    const eu = s.b.s.lados[0].time[s.b.s.lados[0].ativo], id = [...eu.hab].reverse().find(h => true);
    r = s.chamar('turno', [{ t: 'hab', id: eu.hab.find(h => s.b && h) }]); if (!r.ok) r = s.chamar('turno', [{ t: 'hab', id: eu.hab[0] }]);
  }
  return r;
}
test('sessão: só os três iniciais, uma vez', () => {
  const s = nova();
  assert.equal(s.chamar('escolherInicial', ['key']).ok, false); assert.equal(s.chamar('escolherInicial', ['brotto']).ok, false);
  const r = s.chamar('escolherInicial', ['cascal']); assert.ok(r.ok); assert.deepEqual(r.conquistas, ['primeiro']);
  assert.equal(s.chamar('escolherInicial', ['lumis']).ok, false); assert.equal(s.j.time.length, 1);
});
test('sessão: pedidos fora da lista ou malformados são recusados sem derrubar nada', () => {
  const s = nova(); s.chamar('escolherInicial', ['lumis']);
  for (const m of ['fim', 'abrir', 'constructor', 'registrar', '__proto__', 'j']) assert.equal(s.chamar(m, []).ok, false, m);
  for (const a of [[null], [{}], [{ t: 'hab' }], ['x'], []]) assert.equal(s.chamar('turno', a).ok, false);
  assert.equal(s.chamar('comprarItem', ['pocao', 1e9]).ok, false); assert.equal(s.chamar('equipar', [s.j.time[0].id, 'x']).ok, false);
  assert.ok(METODOS.every(m => typeof s[m] === 'function'));
});
test('sessão: região trancada não entra; selvagens só da região atual; ficha vale uma vez', () => {
  const s = nova(3); s.chamar('escolherInicial', ['lumis']);
  assert.equal(s.chamar('entrarRegiao', ['pedreira']).ok, false); assert.equal(s.chamar('viajar', ['campo']).ok, false);
  assert.equal(s.chamar('selvagens', [6]).lista.length, 0);   // na Cidade não há selvagens
  assert.ok(s.chamar('entrarRegiao', ['campo']).nova);
  const l = s.chamar('selvagens', [6]).lista; assert.equal(l.length, 6);
  for (const f of l) { assert.ok(ENCONTROS.campo.some(([sp]) => sp === f.sp), f.sp); assert.ok(f.lv >= 1 && f.lv <= 5); }
  assert.equal(s.chamar('encontrar', ['inventada']).ok, false);
  assert.ok(s.chamar('encontrar', [l[0].id]).ok); assert.equal(s.chamar('encontrar', [l[1].id]).ok, false);   // já em batalha
  assert.equal(s.chamar('comprarItem', ['pocao', 1]).ok, false); assert.equal(s.chamar('curar', []).ok, false);
  assert.ok(s.chamar('turno', [{ t: 'fugir' }]).ok);
});
test('sessão: vitória paga uma vez, dá XP e conta; captura gasta a pilha e põe no time', () => {
  const s = nova(5); forte(s); s.chamar('entrarRegiao', ['campo']);
  let l = s.chamar('selvagens', [8]).lista; s.chamar('encontrar', [l[0].id]);
  const cx = s.j.caixotas, r = lutar(s); assert.equal(r.fim.tipo, 'vitoria'); assert.ok(s.j.caixotas > cx); assert.equal(s.j.cont.vitorias, 1); assert.equal(s.b, null);
  s.chamar('encontrar', [l[1].id]); const caixas = s.j.itens.caixa_comum; let cap;
  for (let i = 0; i < 40 && s.b; i++) { cap = s.chamar('turno', [{ t: 'caixa', tipo: 'comum' }]); if (!cap.ok) break; }
  assert.ok(s.j.itens.caixa_comum < caixas || s.j.itens.caixa_comum === undefined);
  if (cap.fim && cap.fim.tipo === 'captura') { assert.equal(s.j.time.length, 2); assert.equal(s.j.cont.capturas, 1); assert.ok(s.j.bestiario[s.j.time[1].sp]); }
  assert.equal(s.chamar('turno', [{ t: 'caixa', tipo: 'soberana' }]).ok, false);
});
test('sessão: mestre abre a região, não aceita pilha nem fuga; derrota devolve à Cidade sem perdas', () => {
  const s = nova(7); forte(s); forte(s, 'cristil');
  assert.ok(s.chamar('desafiar', ['taiany']).ok);
  assert.equal(s.chamar('turno', [{ t: 'caixa', tipo: 'comum' }]).ok, false); assert.equal(s.chamar('turno', [{ t: 'fugir' }]).ok, false);
  const r = lutar(s); assert.equal(r.fim.tipo, 'vitoria'); assert.deepEqual(r.fim.desafio, { id: 'taiany', primeira: true });
  assert.ok(s.j.itens.caixa_arcana >= 1); assert.ok(s.chamar('entrarRegiao', ['pedreira']).ok);
  const fraco = nova(8); fraco.chamar('escolherInicial', ['lumis']); const antes = JSON.stringify([fraco.j.caixotas, fraco.j.itens]);
  fraco.chamar('entrarRegiao', ['campo']); fraco.chamar('desafiar', ['taiany']); const d = lutar(fraco);
  assert.equal(d.fim.tipo, 'derrota'); assert.equal(fraco.regiao, 'vila'); assert.equal(JSON.stringify([fraco.j.caixotas, fraco.j.itens]), antes); assert.equal(fraco.j.time[0].hp, atributos(fraco.j.time[0]).hp);
  fraco.chamar('desafiar', ['taiany']); assert.equal(fraco.chamar('turno', [{ t: 'desistir' }]).fim.tipo, 'desistiu');
});
test('sessão: baú e boss só na região certa e uma vez; outra aparição pode ser enfrentada', () => {
  let agora = 1.8e12; const s = new Sessao(novoJogador(), criarRng(9), { agora: () => agora }); forte(s); forte(s, 'cristil'); forte(s, 'cascal');
  assert.equal(s.chamar('abrirBau', ['b_campo1']).ok, false); s.chamar('entrarRegiao', ['campo']);
  const c = s.j.caixotas; assert.ok(s.chamar('abrirBau', ['b_campo1']).ok); assert.equal(s.j.caixotas, c + 40); assert.equal(s.chamar('abrirBau', ['b_campo1']).ok, false);
  const boss = (id, regiao) => ({ id, regiao, chefe: 'c_' + regiao, nome: 'Boss', sp: 'brotto', est: 1, lv: 7, shiny: false, x: 60.5, y: 60.9, de: agora, ate: agora + 9e5, vida: null, quem: {}, morto: false });
  s.j.vivo = { bosses: [boss('bx1', 'campo'), boss('bx2', 'bosque')], proximo: agora + 9e9 };
  assert.equal(s.chamar('chefe', ['c_campo']).ok, false, 'os chefes de ponto fixo não existem mais'); assert.equal(s.chamar('chefe', ['bx2']).ok, false, 'fora da região'); assert.ok(s.chamar('chefe', ['bx1']).ok);
  assert.equal(lutar(s).fim.tipo, 'vitoria'); assert.equal(s.j.cont.chefes, 1); assert.equal(s.chamar('chefe', ['bx1']).ok, false);
  agora += 86400000; s.j.vivo.bosses.push(boss('bx3', 'campo')); assert.ok(s.chamar('chefe', ['bx3']).ok); s.chamar('turno', [{ t: 'desistir' }]);
  s.j.vencidos.taiany = 1; s.j.time[0].hp = 1; assert.equal(s.chamar('curar', []).ok, false); s.chamar('entrarRegiao', ['pedreira']); assert.ok(s.chamar('curar', []).ok); assert.ok(s.j.time[0].hp > 1);   // fogueira da Serra
});
test('sessão: loja e mercado só na Cidade, cada um no seu balcão; time e armazém protegem o último acordado', () => {
  const s = nova(11); s.chamar('escolherInicial', ['lumis']); s.j.caixotas = 5000;
  assert.equal(s.chamar('comprarItem', ['pocao', 2]).ok, false, 'na rua não se compra'); assert.ok(s.chamar('entrarSala', ['loja']).ok);
  assert.ok(s.chamar('comprarItem', ['pocao', 2]).ok); const o = s.chamar('ofertas', []); assert.equal(o.lista.length, 4);
  assert.equal(s.chamar('comprarCriatura', [0]).ok, false, 'criatura se compra no mercado, não na loja'); assert.ok(s.chamar('entrarSala', ['mercado']).ok);
  const r = s.chamar('comprarCriatura', [0]); assert.ok(r.ok); assert.equal(s.j.time.length, 2); assert.equal(s.chamar('comprarCriatura', [0]).ok, false);
  const [a, b] = s.j.time; assert.ok(s.chamar('lider', [b.id]).ok); assert.equal(s.j.time[0], b);
  assert.equal(s.chamar('guardar', [a.id]).ok, false, 'o armazém fica na Enfermaria'); assert.ok(s.chamar('entrarSala', ['enfermaria']).ok);
  assert.ok(s.chamar('guardar', [a.id]).ok); assert.equal(s.chamar('guardar', [b.id]).ok, false); s.chamar('entrarSala', ['mercado']); assert.equal(s.chamar('venderCriatura', [b.id]).ok, false);
  assert.equal(s.chamar('levar', [a.id]).ok, false); s.chamar('entrarSala', ['enfermaria']); assert.ok(s.chamar('levar', [a.id]).ok); s.chamar('entrarSala', ['mercado']); assert.ok(s.chamar('venderCriatura', [a.id]).ok);
  s.chamar('sairSala', []); s.chamar('entrarRegiao', ['campo']); assert.equal(s.chamar('venderItem', ['pocao', 1]).ok, false);
  s.j.time[0].hp = 1; const pocoes = s.j.itens.pocao; assert.ok(s.chamar('usarItem', ['pocao', s.j.time[0].id]).ok); assert.equal(s.j.itens.pocao, pocoes - 1);
});
test('sessão: o estado cabe em JSON e volta igual (é o que o servidor grava e envia)', () => {
  const s = nova(13); forte(s); s.chamar('entrarRegiao', ['campo']); s.chamar('encontrar', [s.chamar('selvagens', [2]).lista[0].id]); s.chamar('turno', [{ t: 'hab', id: s.j.time[0].hab[0] }]);
  const e = s.estado(); assert.deepEqual(JSON.parse(JSON.stringify(e)), e);
});
