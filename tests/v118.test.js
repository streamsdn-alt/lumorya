// 1.18: criaturas únicos, troca do líder, favorito, contadores do perfil, missões do mapa e luz da batalha
import test from 'node:test';
import assert from 'node:assert/strict';
import { criar, atributos } from '../engine/criatura.js';
import { variacaoDe, sexoDe, tomDe, tamanhoDe, marcaDe, darIdentidade } from '../engine/unico.js';
import { registrarChegada, aoTrocar } from '../engine/vinculo.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { Sessao } from '../engine/sessao.js';
import { criarRng } from '../engine/rng.js';
import { ESPECIES } from '../content/especies.js';
import { UNICO, SEM_SEXO } from '../content/unico.js';
import { venderCriatura } from '../engine/comercio.js';

const T0 = 1.8e12;
test('único: cada atributo varia de -8% a +8%, na média zero, sempre igual para o mesmo criatura', () => {
  const soma = [0, 0, 0, 0, 0], min = [9, 9, 9, 9, 9], max = [-9, -9, -9, -9, -9]; const N = 6000;
  for (let i = 0; i < N; i++) { const v = variacaoDe('c' + i.toString(36) + 'x'); assert.deepEqual(v, variacaoDe('c' + i.toString(36) + 'x')); v.forEach((x, k) => { soma[k] += x; min[k] = Math.min(min[k], x); max[k] = Math.max(max[k], x); }); }
  for (let k = 0; k < 5; k++) { assert.equal(min[k], -UNICO.max); assert.equal(max[k], UNICO.max); assert.ok(Math.abs(soma[k] / N) < 0.35, 'média perto de zero'); }
  const m = criar('lumis', 20), a = atributos(m); m.uni = [8, -8, 0, 8, -8]; const b = atributos(m); assert.ok(b.hp > a.hp && b.atk < a.atk && b.def === a.def && b.spd > a.spd && b.mag < a.mag); assert.ok(b.hp <= Math.ceil(a.hp * 1.08));
});
test('único: sexo, tom, tamanho e marca; objetos, máquinas e lendários não têm sexo', () => {
  for (const sp of SEM_SEXO) { assert.ok(ESPECIES[sp], sp); assert.equal(sexoDe(sp, 'a1'), 'n'); }
  for (const sp in ESPECIES) if (ESPECIES[sp].raridade === 'lendario') assert.equal(sexoDe(sp, 'a1'), 'n');
  let f = 0, marcas = 0; const tons = new Set(); for (let i = 0; i < 4000; i++) { const m = { id: 'k' + i }; if (sexoDe('raiuki', m.id) === 'f') f++; if (marcaDe(m)) marcas++; tons.add(tomDe(m)); assert.ok(Math.abs(tamanhoDe(m) - 1) <= UNICO.tamanho + 1e-9); }
  assert.ok(f > 1800 && f < 2200); assert.ok(marcas > 60 && marcas < 150, 'marca é rara: ' + marcas); assert.deepEqual([...tons].sort((a, b) => a - b), [-2, -1, 0, 1, 2]);
  assert.equal(tomDe({ sp: 'lumis' }), 0); assert.equal(marcaDe({ sp: 'lumis' }), 0); assert.equal(tamanhoDe({}), 1);
});
test('conta antiga: ninguém fica mais fraco, quem estava de vida cheia continua cheio e ler de novo não muda nada', () => {
  for (let i = 0; i < 60; i++) {
    const m = criar('gotal', 5 + i % 20), ferido = criar('brotto', 12); ferido.hp = 17; const antes = [atributos(m), atributos(ferido)];
    const j = normalizar({ ...novoJogador(), time: [m, ferido] }), d = [atributos(j.time[0]), atributos(j.time[1])];
    antes.forEach((a, n) => { for (const k in a) assert.ok(d[n][k] >= a[k], k); }); assert.equal(j.time[0].hp, d[0].hp); assert.equal(j.time[1].hp, 17);
    const c = JSON.stringify(j); assert.equal(JSON.stringify(normalizar(JSON.parse(c))), c);
  }
});
test('único: o inicial nunca vem abaixo da média; o capturado guarda a mesma variação que tinha na luta; a troca leva a lista de donos', () => {
  for (let i = 0; i < 40; i++) assert.ok(registrarChegada(criar('lumis', 1), 'inicial', 'vila', T0).uni.every(v => v >= 0));
  const m = darIdentidade(criar('raiuki', 9)), v = [...m.uni]; registrarChegada(m, 'captura', 'campo', T0); assert.deepEqual(m.uni, v);
  m.fav = 1; aoTrocar(m, 'Ana', T0); aoTrocar(m, 'Beto', T0 + 1); assert.deepEqual(m.reg.donos, ['Ana', 'Beto']); assert.equal(m.reg.troca.de, 'Beto'); assert.equal(m.fav, undefined);
});
const sessao = () => { let t = T0; const j = novoJogador(); j.time = ['lumis', 'gotal', 'brotto', 'nimbu'].map(sp => registrarChegada(criar(sp, 8), 'captura', 'campo', T0)); const s = new Sessao(j, criarRng(3), { agora: () => t }); return { s, j, passa: ms => { t += ms; } }; };
test('líder: o tocado troca de lugar com o primeiro e os outros ficam onde estavam', () => {
  const { s, j } = sessao(), ids = j.time.map(m => m.id); assert.ok(s.chamar('lider', [ids[2]]).ok); assert.deepEqual(j.time.map(m => m.id), [ids[2], ids[1], ids[0], ids[3]]); assert.equal(s.chamar('lider', ['nada']).ok, false);
});
test('favorito: não pode ser vendido até perder a estrela', () => {
  const { s, j } = sessao(), m = j.time[1]; assert.equal(s.chamar('favoritar', [m.id]).fav, true); const r = venderCriatura(j, m.id); assert.equal(r.ok, false); assert.match(r.motivo, /favorito/); assert.equal(s.chamar('favoritar', [m.id]).fav, false); assert.equal(venderCriatura(j, m.id).ok, true); assert.equal(s.chamar('favoritar', ['x']).ok, false);
});
test('perfil: a distância conta passos e ignora saltos, portas e posições inválidas', () => {
  const { s, j, passa } = sessao(); s.chamar('andar', [100, 100]); passa(500); s.chamar('andar', [140, 100]); assert.equal(j.cont.andou, 40);
  passa(500); s.chamar('andar', [2000, 900]); assert.equal(j.cont.andou, 40, 'teleporte não conta'); passa(500); s.chamar('andar', [2030, 900]); assert.equal(j.cont.andou, 70);
  j.sala = 'loja'; passa(500); s.chamar('andar', [2040, 900]); assert.equal(j.cont.andou, 70, 'entrar numa casa não conta'); assert.equal(s.chamar('andar', ['a', null]).ok, false);
});
test('perfil: cada pilha jogada conta, e a captura também', () => {
  const { s, j } = sessao(); s.chamar('entrarRegiao', ['campo']); j.itens.caixa_soberana = 60; let n = 0, r = null;
  for (let i = 0; i < 40 && !(r && r.captura && r.captura.ok); i++) { if (!s.b) { const f = s.chamar('selvagens', [4]).lista[0]; assert.ok(s.chamar('encontrar', [f.id]).ok); } r = s.chamar('turno', [{ t: 'caixa', tipo: 'soberana' }]); if (r.captura) n++; for (const m of j.time) m.hp = Math.max(1, m.hp); }
  assert.ok(r.captura.ok); assert.equal(j.cont.caixasJogadas, n); assert.equal(j.cont.capturasMedidas, 1); const novo = [...j.time, ...j.armazem].find(m => m.reg.como === 'captura' && m.reg.quando >= T0 && !['lumis', 'gotal', 'brotto', 'nimbu'].includes(m.sp)) || j.time[4]; assert.equal(novo.uni.length, 5); assert.ok(['m', 'f', 'n'].includes(novo.sexo));
});
test('batalha viva: a luz acompanha a hora e as regiões de céu próprio não mudam', async () => {
  const { luzDaHora, ceuDaHora } = await import('../client/batalha/camadas.js'); assert.deepEqual(luzDaHora('campo', 0.5), { noite: 0, ouro: 0 }); assert.equal(luzDaHora('campo', 0).noite, 1); assert.ok(luzDaHora('campo', 0.68).ouro > 0.5); assert.deepEqual(luzDaHora('vulcao', 0), { noite: 0, ouro: 0 }); assert.deepEqual(luzDaHora('campo', null), { noite: 0, ouro: 0 });
  assert.deepEqual(ceuDaHora(['#8fd3ff', '#d4f1ff'], { noite: 0, ouro: 0 }), ['#8fd3ff', '#d4f1ff']);
});
