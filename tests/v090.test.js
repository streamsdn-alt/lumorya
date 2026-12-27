// 0.9.0: as Galerias do Farol. Um robô termina as cinco salas, o Guardião dura o combinado, o prêmio não se repete e o grupo divide a vida dele.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Sessao } from '../engine/sessao.js'; import { novoJogador, normalizar } from '../engine/jogador.js'; import { criar, atributos } from '../engine/criatura.js'; import { criarRng } from '../engine/rng.js';
import { acaoIA, ativo } from '../engine/combate.js'; import { gerarSala } from '../engine/mundo.js'; import { facho } from '../engine/galeria.js'; import { ESPECIES } from '../content/especies.js'; import { CORREDORES, GALERIA, GUARDIAO, ehGaleria } from '../content/galeria.js';
const DIA = 86400000, AGORA = 20800 * DIA + 5000;
function mundo() { let guardado = '{}'; const rel = { t: AGORA }; return { rel, vivo: { ler: () => JSON.parse(guardado), gravar: e => { guardado = JSON.stringify(e); } }, get estado() { return JSON.parse(guardado); } }; }   // como no servidor: cada leitura é uma cópia
function nova(M = mundo(), quem = '1', lv = 45, semente = 5) {
  const j = novoJogador(), rng = criarRng(semente); j.tutorial = { feito: true }; j.lumeiro.lv = 34; j.fagulhas.farol = 1; for (const sp of ['quibo', 'plibo', 'nubru', 'fliku', 'lelumo', 'vizu']) j.time.push(criar(sp, lv, { est: 2 })); j.sala = 'laboratorio';
  return { M, rng, s: new Sessao(j, rng, { agora: () => M.rel.t, quem, nome: () => 'L' + quem, vivo: M.vivo }), j, em: 0 };
}
const pede = (c, m, ...a) => { const r = c.s.chamar(m, a); assert.ok(r.ok, `${m}(${a}): ${r.motivo}`); return r; };
function luta(c, max = 90) { let n = 0, r; while (c.s.b && n < max) { const b = c.s.b.s; if (b.pendente.includes(0)) { pede(c, 'substituir', b.lados[0].time.findIndex(m => m.hp > 0)); continue; } const q = acaoIA(b, 0, c.rng, 1); r = pede(c, 'turno', q.t === 'passa' ? { t: 'hab', id: ativo(b, 0).hab[0] } : q); n++; } return { n, fim: r.fim }; }
// anda de verdade: o menor caminho entre dois lugares, na velocidade do lumeiro; o relógio do jogo anda junto
const VEL = 66 / 16;
function caminho(sala, de, ate, extra = []) { const m = gerarSala(sala), F = [[...de, 0]], visto = new Set([de.join()]), bate = (x, y) => m.solido[y * m.w + x] || extra.some(([a, b]) => a === x && b === y); for (const [x, y, d] of F) { if (Math.abs(x - ate[0]) + Math.abs(y - ate[1]) <= 1 && !(x === ate[0] && y === ate[1] && bate(x, y))) return [x, y, d]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = [x + a, y + b]; if (k[0] < 1 || k[1] < 3 || k[0] > 11 || k[1] > 16 || bate(...k) || visto.has(k.join())) continue; visto.add(k.join()); F.push([...k, d + 1]); } } return null; }
function vai(c, x, y) { const sala = c.j.sala, G = c.s.chamar('galeria'), extra = CORREDORES[sala].vigias.filter(v => G.vigias.includes(v.id)).map(v => [v.x, v.y]), p = caminho(sala, c.em || [6, 16], [x, y], extra); assert.ok(p, `sem caminho até ${x},${y} em ${sala}`); c.em = [p[0], p[1]]; c.M.rel.t += p[2] / VEL * 1000; }
const passa = (c, para) => { pede(c, 'entrarSala', para); c.em = null; };
function salas(c, ate = 5) {   // resolve tudo até a sala pedida
  if (!ehGaleria(c.j.sala)) { pede(c, 'entrarGaleria'); c.em = null; } vai(c, 6, 7); assert.ok(pede(c, 'mexerNaGaleria', 'c1').abriu); if (ate < 2) return; passa(c, 'gal2');
  vai(c, 9, 10); pede(c, 'enfrentarVigia', 'v1'); assert.equal(luta(c).fim.tipo, 'vitoria');
  const E = CORREDORES.gal2.pecas.filter(p => p.tipo === 'espelho'); for (let k = 0; k < 4; k++) { const v = Object.fromEntries(E.map((p, i) => ['gal2:' + p.id, (k >> i) & 1])); if (facho('gal2', v).acerta !== 'c1') continue; E.forEach((p, i) => { if ((k >> i) & 1) { vai(c, p.x, p.y); pede(c, 'mexerNaGaleria', p.id); } }); break; }
  assert.equal(c.j.galeria.feitas, 2); if (ate < 3) return; passa(c, 'gal3'); for (const v of CORREDORES.gal3.vigias) { vai(c, v.x, v.y); pede(c, 'enfrentarVigia', v.id); assert.equal(luta(c).fim.tipo, 'vitoria'); }
  for (const id of ['c1', 'c2', 'c3']) { const p = CORREDORES.gal3.pecas.find(q => q.id === id); vai(c, p.x, p.y); c.M.rel.t += 700; pede(c, 'mexerNaGaleria', id); }   // 0,7 s de folga em cada toque
  assert.equal(c.j.galeria.feitas, 3); if (ate < 4) return; passa(c, 'gal4'); pede(c, 'curar'); assert.ok(pede(c, 'mexerNaGaleria', 'grade').abriu); if (ate < 5) return; passa(c, 'gal5');
}
test('galerias: um jogador automático termina as cinco salas andando, e recebe os 12 fragmentos', () => {
  const c = nova(); salas(c); const antes = c.j.itens.fragmento || 0; pede(c, 'enfrentarGuardiao'); const r = luta(c); assert.equal(r.fim.tipo, 'vitoria'); assert.equal((c.j.itens.fragmento || 0) - antes >= GALERIA.premio.fragmento, true); assert.equal(c.j.galeria.premio, 20800);
  const x = c.j.itens.fragmento; pede(c, 'galeria'); assert.equal(c.j.itens.fragmento, x, 'olhar de novo não paga'); assert.equal(c.s.chamar('enfrentarGuardiao').ok, false); assert.equal(c.j.sala, 'gal5'); pede(c, 'sairSala', 'farol'); assert.equal(c.j.sala, 'laboratorio');
});
test('galerias: entrar duas vezes no mesmo dia não paga duas vezes; no dia seguinte tudo recomeça', () => {
  const c = nova(); salas(c); pede(c, 'enfrentarGuardiao'); luta(c); pede(c, 'sairSala', 'farol'); pede(c, 'entrarGaleria', null, true); assert.equal(c.j.sala, 'gal4'); passa(c, 'gal5'); for (const m of c.j.time) m.hp = atributos(m).hp;
  const antes = c.j.itens.fragmento, cont = r => (r.fim.premios?.itens || r.fim.itens || {}).fragmento || 0; pede(c, 'enfrentarGuardiao'); const r = luta(c); assert.equal(r.fim.tipo, 'vitoria'); assert.ok(c.j.itens.fragmento - antes < GALERIA.premio.fragmento, `${c.j.itens.fragmento - antes} ${cont(r)}`);
  pede(c, 'sairSala', 'farol'); c.M.rel.t += DIA; pede(c, 'entrarGaleria'); assert.equal(c.j.galeria.feitas, 0); assert.equal(pede(c, 'galeria').premio, false); assert.equal(c.s.chamar('entrarSala', ['gal2']).ok, false);
});
test('galerias: toda porta tem solução, todo lugar é alcançável e nenhuma sala já nasce resolvida', () => {
  for (const id in CORREDORES) { const S = CORREDORES[id], extra = S.vigias.map(v => [v.x, v.y]); assert.ok(caminho(id, [6, 16], [6, 3], extra), id + ': porta'); for (const q of [...S.pecas, ...S.vigias]) assert.ok(caminho(id, [6, 16], [q.x, q.y], extra), `${id} ${q.id}`); }
  assert.notEqual(facho('gal2', {}).acerta, 'c1'); const abre = [0, 1, 2, 3].filter(k => facho('gal2', { 'gal2:e1': k & 1, 'gal2:e2': k >> 1 }).acerta === 'c1'); assert.equal(abre.length, 1);
});
test('galerias: cristal guardado, porta fechada, ordem errada e pedido inventado são recusados', () => {
  const c = nova(); assert.equal(c.s.chamar('entrarSala', ['gal3']).ok, false, 'de fora não se pula'); assert.equal(c.s.chamar('mexerNaGaleria', ['c1']).ok, false); c.j.fagulhas = {}; assert.equal(c.s.chamar('entrarGaleria').ok, false); c.j.fagulhas.farol = 1; salas(c, 2); passa(c, 'gal3');
  assert.equal(c.s.chamar('mexerNaGaleria', ['c3']).ok, false); assert.equal(c.s.chamar('entrarSala', ['gal5']).ok, false); assert.equal(c.s.chamar('entrarSala', ['gal4']).ok, false); for (const x of ['grade', '__proto__', null, {}, 'zzz']) assert.equal(c.s.chamar('mexerNaGaleria', [x]).ok, false); assert.equal(c.s.chamar('enfrentarGuardiao').ok, false);
  pede(c, 'mexerNaGaleria', 'c1'); c.M.rel.t += 11000; assert.equal(pede(c, 'galeria').cristais.c1, 0, 'o cristal apaga sozinho');
});
test('galerias: perder para o Guardião leva à fogueira com o time inteiro; cair a ligação também', () => {
  const c = nova(mundo(), '1', 45); salas(c); c.j.time = [criar('nubru', 5)]; pede(c, 'enfrentarGuardiao'); const r = luta(c); assert.equal(r.fim.tipo, 'derrota'); assert.equal(c.j.sala, 'gal4'); assert.ok(c.j.time[0].hp > 1); assert.equal(c.j.galeria.feitas, 4); assert.equal(pede(c, 'galeria').boss, null, 'ele se refaz');
  passa(c, 'gal5'); const j = normalizar(JSON.parse(JSON.stringify(c.j))); assert.equal((j || c.j).sala, 'gal4'); assert.equal((j || c.j).galeria.feitas, 4);
});
test('galerias: em dupla, a vida do Guardião é uma só, ele aguenta mais e cada um recebe o seu', () => {
  const M = mundo(), a = nova(M, '1'), b = nova(M, '2', 45, 9); salas(a); assert.equal(pede(b, 'galeria').grupos.length, 0, 'fechado, ninguém vê'); assert.equal(b.s.chamar('entrarGaleria', ['1']).ok, false); pede(a, 'abrirGrupo', true); assert.equal(pede(b, 'galeria').grupos[0].dono, '1');
  pede(b, 'entrarGaleria', '1'); assert.equal(b.j.galeria.feitas, 4); for (const k of ['gal2', 'gal3', 'gal4', 'gal5']) passa(b, k); assert.equal(pede(a, 'galeria').gente.length, 2); assert.equal(b.s.chamar('abrirGrupo', [false]).ok, false);
  pede(a, 'enfrentarGuardiao'); pede(b, 'enfrentarGuardiao'); const m = ativo(a.s.b.s, 1); assert.ok(Math.abs(m.chefe.vida - GALERIA.boss.vida * (1 + GALERIA.boss.porPessoa)) < 1e-9); const t = c => pede(c, 'turno', { t: 'hab', id: ativo(c.s.b.s, 0).hab[0] });
  const v0 = ativo(b.s.b.s, 1).hp; t(a); const G = () => Object.values(M.estado.galerias)[0].boss; assert.ok(G().vida < v0); t(b); assert.ok(G().quem['1'] > 0 && G().quem['2'] > 0);
  const fa = a.j.itens.fragmento || 0, fb = b.j.itens.fragmento || 0; assert.equal(luta(a).fim.tipo, 'vitoria'); assert.ok(G().caiu); assert.equal(luta(b).fim.tipo, 'vitoria'); assert.ok(a.j.itens.fragmento - fa >= 12 && b.j.itens.fragmento - fb >= 12); const x = b.j.itens.fragmento; pede(b, 'galeria'); assert.equal(b.j.itens.fragmento, x);
});
test('galerias: o Guardião não entra na Coleção, não se captura e não vira criatura do time', () => {
  assert.ok(!Object.keys(ESPECIES).includes(GUARDIAO)); const c = nova(); salas(c); const vistos = JSON.stringify(c.j.vistos); pede(c, 'enfrentarGuardiao'); assert.equal(JSON.stringify(c.j.vistos), vistos); c.j.itens.pilha = 9; for (const q of [{ t: 'bola', id: 'pilha' }, { t: 'lumbra' }, { t: 'caixa', id: 'comum' }]) { const r = c.s.chamar('turno', [q]); assert.ok(!r.ok || !r.captura); } assert.ok(!c.j.time.some(m => m.sp === GUARDIAO));
});
test('galerias: conta antiga abre sem perder nada', () => { const j = novoJogador(); delete j.galeria; j.moedas = 77; j.time.push(criar('lelumo', 9)); normalizar(j); assert.deepEqual([j.galeria.feitas, j.galeria.premio, j.moedas, j.time.length], [0, null, 77, 1]); });
test('Guardião: com time de nível 30 a 34 a luta fica entre 10 e 14 turnos, e dá para ganhar', () => {
  const ids = Object.keys(ESPECIES).filter(k => ESPECIES[k].formas.length > 1), rng = criarRng(7), T = []; let v = 0; const N = 150;
  for (let k = 0; k < N; k++) { const c = nova(mundo(), '1', 30, 100 + k); c.j.time = Array.from({ length: 6 }, () => criar(ids[Math.floor(rng() * ids.length)], 30 + k % 5, { est: 2 })); pede(c, 'entrarGaleria'); c.j.galeria.feitas = 4; c.j.sala = 'gal5'; pede(c, 'enfrentarGuardiao'); const r = luta(c); T.push(r.n); if (r.fim.tipo === 'vitoria') v++; }
  T.sort((a, b) => a - b); const meio = T[N >> 1]; assert.ok(meio >= 10 && meio <= 14, 'meio ' + meio); assert.ok(v / N > 0.8, 'vitórias ' + v / N);
});
