import test from 'node:test';
import assert from 'node:assert/strict';
import { Sessao, METODOS } from '../engine/sessao.js';
import { novoJogador } from '../engine/jogador.js';
import { criarRng } from '../engine/rng.js';
import { criar, atributos } from '../engine/criatura.js';
import { ENCONTROS } from '../content/encontros.js';

const nova = (semente = 1, agora = 1.8e12) => new Sessao(novoJogador(), criarRng(semente), { agora: () => agora });
const forte = (s, sp = 'mulbi') => { const m = criar(sp, 30, { est: 2 }); s.j.time.push(m); s.j.bestiario[sp] = { 2: 1 }; return m; };
function lutar(s, max = 300) {   // usa sempre o melhor golpe disponível; troca quando pedem
  let r; for (let i = 0; i < max && s.b; i++) {
    if (s.b.s.pendente.includes(0)) { r = s.chamar('substituir', [s.b.s.lados[0].time.findIndex(m => m.hp > 0)]); continue; }
    const eu = s.b.s.lados[0].time[s.b.s.lados[0].ativo], id = [...eu.hab].reverse().find(h => true);
    r = s.chamar('turno', [{ t: 'hab', id: eu.hab.find(h => s.b && h) }]); if (!r.ok) r = s.chamar('turno', [{ t: 'hab', id: eu.hab[0] }]);
  }
  return r;
}
test('sessão: pedidos fora da lista ou malformados são recusados sem derrubar nada', () => {
  const s = nova(); s.chamar('escolherInicial', ['mulbi']);
  for (const m of ['fim', 'abrir', 'constructor', 'registrar', '__proto__', 'j']) assert.equal(s.chamar(m, []).ok, false, m);
  for (const a of [[null], [{}], [{ t: 'hab' }], ['x'], []]) assert.equal(s.chamar('turno', a).ok, false);
  assert.equal(s.chamar('comprarItem', ['pocao', 1e9]).ok, false); assert.equal(s.chamar('equipar', [s.j.time[0].id, 'x']).ok, false);
  assert.ok(METODOS.every(m => typeof s[m] === 'function'));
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
test('sessão: o estado cabe em JSON e volta igual (é o que o servidor grava e envia)', () => {
  const s = nova(13); forte(s); s.chamar('entrarRegiao', ['campo']); s.chamar('encontrar', [s.chamar('selvagens', [2]).lista[0].id]); s.chamar('turno', [{ t: 'hab', id: s.j.time[0].hab[0] }]);
  const e = s.estado(); assert.deepEqual(JSON.parse(JSON.stringify(e)), e);
});
