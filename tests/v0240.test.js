// 0.24.0: o que muda nas contas antigas e nas salas
import test from 'node:test';
import assert from 'node:assert/strict';
import { casaNova, completarCasa, usosDaCasa, naoCabe } from '../engine/casa.js';
import { ARRUMACAO, ARRUMACAO_ANTIGA } from '../content/casa.js';
import { SALAS, MOVEIS, SALA } from '../content/interiores.js';
import { gerarSala } from '../engine/mundo.js';

const antiga = () => ({ ...casaNova(), itens: [...ARRUMACAO_ANTIGA, ['mural', 8, 10]].map(([id, x, y, c], k) => ({ n: k + 1, id, x, y, g: 0, c: c || 0 })) });
test('casa antiga nunca mexida ganha a arrumação nova, sem o mural', () => {
  const v = antiga(); v.itens.find(i => i.id === 'cama').c = 3; const c = completarCasa(v);
  assert.deepEqual(c.itens.map(i => [i.id, i.x, i.y]), ARRUMACAO.map(([id, x, y]) => [id, x, y])); assert.equal(c.itens.find(i => i.id === 'cama').c, 3);
  assert.equal(new Set(c.itens.map(i => i.n)).size, c.itens.length); assert.ok(usosDaCasa(c).every(u => u.x != null)); for (const it of c.itens) assert.equal(naoCabe(c, it), null, it.id);
});
test('casa que a pessoa arrumou fica como ela deixou', () => {
  const v = antiga(); v.itens.find(i => i.id === 'mesa').x = 7; const antes = v.itens.filter(i => i.id !== 'mural').map(i => [i.id, i.x, i.y]);
  assert.deepEqual(completarCasa(v).itens.map(i => [i.id, i.x, i.y]), antes);
});
test('salas: peças conhecidas, sem uma em cima da outra, e dá para chegar a quem atende e a tudo que se usa', () => {
  for (const [id, S] of Object.entries(SALAS)) {
    if (S.galeria || S.aberta || id === 'casa') continue; const m = gerarSala(id), usado = new Map(), parede = new Map();
    for (const [t, x, y, larg] of S.moveis) { const M = MOVEIS[t]; assert.ok(M, `${id}: ${t}`); if (M.chao) continue; const U = M.parede ? parede : usado; for (let b = y - M.h + 1; b <= y; b++) for (let a = x; a < x + (larg || M.w); a++) { const k = M.parede ? a : a + ',' + b; assert.ok(!U.has(k), `${id}: ${t} em cima de ${U.get(k)} (${k})`); assert.ok(a >= 1 && a <= 9, `${id}: ${t} fora`); U.set(k, t); } }
    const vi = new Set(), f = [[SALA.porta[0], 13]]; while (f.length) { const [x, y] = f.pop(), k = x + ',' + y; if (vi.has(k) || x < 0 || y < 0 || x >= m.w || y >= m.h || m.solido[y * m.w + x]) continue; vi.add(k); f.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    for (const n of S.npcs) assert.ok(vi.has(n.conversa.join()), `${id}: não chega a ${n.nome}`); for (const u of S.usos || []) assert.ok(vi.has(u.x + ',' + u.y), `${id}: não chega a ${u.id}`);
  }
});
import { gerarMundo, plantaEm, OBJ, CHAO } from '../engine/mundo.js';
import { CIDADES } from '../content/cidade.js';
test('moitas e flores não prendem ninguém; árvores e pedras continuam no caminho', () => {
  for (const id of ['ilha1', 'ilha2']) { const m = gerarMundo(id); let macias = 0, duras = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const i = y * m.w + x; if (!m.obj[i]) continue; if (plantaEm(m, x, y)) { macias++; assert.equal(m.solido[i], 0, `${id} ${x},${y}`); } else if (/^(pedra|pinheiro|arvore|arvore_escura|coqueiro)$/.test(OBJ[m.obj[i]])) { duras++; assert.equal(m.solido[i], 1); } } assert.ok(macias > 500, id + ' ' + macias); assert.ok(duras > 50, id + ' duras ' + duras); }
});
test('Vitral: a calçada desenhada em cima do canal é chão de verdade', () => {
  const m = gerarMundo('ilha2'); for (const [k, X, Y, a, b, o] of CIDADES.ilha2.chao) { if (!/^(calcada|rua|laje)/.test(k)) continue; for (let y = Y; y < Y + b; y++) for (let x = X; x < X + a; x++) if (!o || Math.hypot((x + 0.5 - X - a / 2) / (a / 2), (y + 0.5 - Y - b / 2) / (b / 2)) <= 1) assert.notEqual(CHAO[m.chao[y * m.w + x]], 'luz', x + ',' + y); }
});

// ---- quatro terras, uma de cada vez
const { Sessao: S4, mundoPadrao: mapa4 } = await import('../engine/sessao.js'), { novoJogador: novo4, normalizar: norma4 } = await import('../engine/jogador.js'), { criarRng: rng4 } = await import('../engine/rng.js'), { criar: criar4 } = await import('../engine/criatura.js'), { MAPAS: MAPAS4 } = await import('../content/regioes.js'), { ehFeroz: feroz4 } = await import('../engine/aparicoes.js'), { ITENS: ITENS4 } = await import('../content/itens.js'), { itensDaLoja: loja4 } = await import('../engine/comercio.js'), { pontosDaRegiao: pontos4 } = await import('../engine/aparicoes.js');
const sessao4 = (mapa, lv = 60) => { const j = novo4(); j.mapa = mapa; j.tutorial = { passo: 'fim', feito: true }; j.time = [criar4('mofru', lv)]; const s = new S4(j, rng4(3)); s.chamar('entrarRegiao', [MAPAS4[mapa].embarque]); return s; };
test('barco: de cada terra dá para ir às outras três, e só a elas', () => {
  for (const de of Object.keys(MAPAS4)) for (const para of [...Object.keys(MAPAS4), 'nada', '__proto__']) {
    const s = sessao4(de), r = s.chamar('navegar', [para]), certo = para !== de && Object.hasOwn(MAPAS4, para); assert.equal(r.ok, certo, `${de} → ${para}: ${r.motivo}`); if (certo) { assert.equal(s.j.mapa, para); assert.equal(s.m.id, para); }
  }
  const velho = sessao4('ilha1'); assert.ok(velho.chamar('navegar', []).ok); assert.equal(velho.j.mapa, 'ilha2', 'quem não diz o destino vai para a de sempre');
});
test('gravação antiga: quem saiu do jogo na Fenda ou no Altar de antes volta em Vitral; quem estava no resto da ilha não muda', () => {
  const abre = (x, y) => { const j = novo4(); j.mapa = 'ilha2'; j.onde = { mapa: 'ilha2', sala: null, x: x * 16, y: y * 16, dir: 0 }; norma4(j); return j.onde; };
  assert.equal(abre(28, 262), null); assert.equal(abre(300, 256), null); assert.ok(abre(200, 200));
});
test('a Fenda é grande e as criaturas ficam longe umas das outras', () => {
  const m = mapa4('fenda'), P = pontos4(m, 'fenda'); assert.ok(P.length >= 100, String(P.length)); let perto = 0; for (const a of P) for (const b of P) if (a !== b && Math.hypot(a.x - b.x, a.y - b.y) < 6) perto++; assert.equal(perto, 0);
});
test('criatura mais forte ataca e não deixa fugir; nos campos do começo, nunca', () => {
  assert.ok(feroz4(10, 11, 'bosque')); assert.ok(!feroz4(11, 11, 'bosque')); assert.ok(!feroz4(1, 9, 'campo')); assert.ok(feroz4(60, 55, 'fenda'));
  const s = sessao4('fenda', 60); s.chamar('entrarRegiao', ['fenda']); const f = s.chamar('selvagens', []).lista[0]; assert.ok(s.chamar('encontrar', [f.id]).b.feroz); const r = s.chamar('turno', [{ t: 'fugir' }]); assert.equal(r.ok, false); assert.ok(s.b);
});
test('quem perde numa ilhota acorda em Vitral', () => {
  const s = sessao4('fenda', 60); s.chamar('entrarRegiao', ['fenda']); s.chamar('encontrar', [s.chamar('selvagens', []).lista[0].id]); s.b.s.lados[0].time.forEach(m => { m.hp = 0; }); s.fim('derrota'); assert.equal(s.j.mapa, 'ilha2'); assert.equal(s.m.id, 'ilha2'); assert.equal(s.j.sala, 'cristal'); assert.ok(s.j.time[0].hp > 0);
});
test('Prismas não se compram; quem já tem pode vender', () => { assert.ok(!loja4().some(k => ITENS4[k].cat === 'prisma')); assert.ok(ITENS4.prisma_rubra.valor > 0); });
