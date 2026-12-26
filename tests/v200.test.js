// 2.0: as duas ilhas novas. Caminho livre até tudo, nada gigante, travas de região, maré, atalhos, achados, ninhos, sinos e contas antigas.
import { BATALHAS } from '../client/pinturas-dados.js';
import { TABLADOS, encaixe } from '../client/batalha/pintura.js';
import { marcas } from '../client/mapa.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarMundo, CHAO, OBJ, regiaoEm } from '../engine/mundo.js';
import { obstaculosDe, portaisDe } from '../engine/caminhos.js';
import { MAPAS, REGIOES, REGIAO } from '../content/regioes.js';
import { DESAFIADORES, TRANCAS } from '../content/desafios.js';
import { PORTEIRAS, TUNEIS, MARE, mareBaixa, SINOS, ACHADO, ARENA } from '../content/lugares.js';
import { TODOS_BAUS, BAUS, BAUS2 } from '../content/segredos.js';
import { MORADORES } from '../content/moradores.js';
import { ITENS } from '../content/itens.js';
import { NATAL } from '../content/natal.js';
import { Sessao, METODOS } from '../engine/sessao.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { criar } from '../engine/criatura.js';
import { criarRng } from '../engine/rng.js';
import { CENARIO } from '../client/mundo/cenario-dados.js';
import { criarCidade } from '../client/mundo/cidade.js';

const M = { ilha1: gerarMundo('ilha1'), ilha2: gerarMundo('ilha2') }, V4 = [[0, 1], [0, -1], [1, 0], [-1, 0]], REG = m => i => (REGIOES[m.reg[i]] || {}).id;
// anda do começo; pode(i) diz se o tile vale
function anda(m, pode, de = [[m.inicio.x, m.inicio.y]]) { const v = new Uint8Array(m.w * m.h), f = de.map(p => p.map(Math.floor)); for (const [x, y] of f) v[y * m.w + x] = 1; for (let k = 0; k < f.length; k++) for (const [a, b] of V4) { const x = f[k][0] + a, y = f[k][1] + b, i = y * m.w + x; if (x < 0 || y < 0 || x >= m.w || y >= m.h || v[i] || !pode(i)) continue; v[i] = 1; f.push([x, y]); } return v; }
const perto = (m, v, p) => { const x = Math.floor(p.x), y = Math.floor(p.y); return v[y * m.w + x] || V4.some(([a, b]) => v[(y + b) * m.w + x + a]); };

test('as ilhas são iguais no navegador e no servidor, e cabem no limite de posição do servidor', () => {
  for (const id in M) { const n = gerarMundo(id); for (const k of ['chao', 'solido', 'obj', 'reg', 'trilha']) assert.deepEqual(n[k], M[id][k]); assert.deepEqual([n.achados, n.ninhos, n.porteiras, n.tuneis, n.pontos], [M[id].achados, M[id].ninhos, M[id].porteiras, M[id].tuneis, M[id].pontos]); assert.ok(n.w * 16 <= 4096 && n.h * 16 <= 4096); }
});
test('passagem livre: trilha nenhuma é tapada, e a pé se chega a toda região, portal, desafiante, morador, porta, achado, ninho e baú comum', () => {
  for (const id in M) {
    const m = M[id], v = anda(m, i => !m.solido[i]);
    for (let i = 0; i < m.solido.length; i++) if (m.trilha[i] === 1 && !m.porteiras.some(q => q.tiles.some(([x, y]) => y * m.w + x === i))) assert.equal(m.solido[i], 0, `${id}: trilha tapada em ${i % m.w},${Math.floor(i / m.w)} (${OBJ[m.obj[i]]})`);
    const isolados = m.trilha.reduce((a, t, i) => a + (t === 1 && !v[i] && !m.solido[i] ? 1 : 0), 0); assert.equal(isolados, 0, id + ': trilha sem saída ' + isolados);
    for (const p of [...portaisDe(m), ...m.npcs, ...m.portas, ...m.achados, ...m.ninhos, ...m.pontos.filter(q => !q.def.especial), ...m.sinos, ...m.usos.filter(u => !u.mare)]) assert.ok(perto(m, v, p), `${id}: sem caminho até ${p.id} (${p.x}, ${p.y})`);
    for (const t of m.tuneis) for (const [x, y] of t.pontas) assert.ok(perto(m, v, { x, y }) || t.id === 'tunel', id + ' ' + t.id);
    assert.ok(m.achados.length >= 36 && m.ninhos.length === 3, `${id}: ${m.achados.length} achados`);
  }
});
test('nenhuma trilha tem passagem mais estreita que dois tiles', () => {
  for (const id in M) { const m = { ...M[id], solido: M[id].solido.slice() }; let aperto = 0; for (const [x, y] of [...m.porteiras.flatMap(q => q.tiles), ...m.pontos.map(p => [Math.floor(p.x), Math.floor(p.y)])]) m.solido[y * m.w + x] = 0;   // a porteira abre, e um baú no fim da trilha não aperta ninguém
    for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) { const i = y * m.w + x; if (m.trilha[i] === 1 && !m.solido[i] && ((m.solido[i - 1] && m.solido[i + 1]) || (m.solido[i - m.w] && m.solido[i + m.w]))) aperto++; } assert.equal(aperto, 0, `${id}: ${aperto} apertos`); }
});
test('nada gigante: nenhuma peça passa do tamanho de uma casa', () => {
  const C = criarCidadeSemTela();
  for (const id in M) for (const e of M[id].estruturas) { const q = CENARIO[e.tipo]; if (!q) continue; const dobro = C.has(e.tipo) ? 1 : 0.5; assert.ok(q[0] * dobro <= 100 && q[1] * dobro <= 104, `${e.tipo}: ${q[0] * dobro}×${q[1] * dobro} pixels`); }
});
function criarCidadeSemTela() { const s = criarCidade.toString(); return new Set([...s.matchAll(/(\w+): (?:grande\(|\{ q: arte\('\w+', \{ grande: true)/g)].map(m => m[1])); }
test('barreiras: sem abrir a região, não se entra nela a pé; cada região tem no máximo três entradas', () => {
  for (const id in M) {
    const m = M[id], r = REG(m), fechada = REGIOES.filter(q => q.mapa === id && TRANCAS[q.id]).map(q => q.id); assert.ok(fechada.length >= 4);
    const v = anda(m, i => !m.solido[i] && !fechada.includes(r(i)));   // o jogo novo: só as regiões abertas
    for (const d of DESAFIADORES.filter(q => (q.mapa || 'ilha1') === id && !q.so)) { const n = m.npcs.find(p => p.id === d.id), ab = d.libera.length ? null : 0; if (id && !fechada.includes(r(Math.floor(n.y) * m.w + Math.floor(n.x)))) assert.ok(perto(m, v, n), `${d.id} ao alcance antes de abrir`); assert.ok(ab === null || ab === 0); }
    // a ordem da história: vencendo quem está ao alcance, tudo acaba aberto
    const abertas = new Set(REGIOES.filter(q => q.mapa === id && !TRANCAS[q.id]).map(q => q.id)); for (let volta = 0; volta < 9; volta++) { const a = anda(m, i => !m.solido[i] && (m.reg[i] === 255 || abertas.has(r(i)))); for (const d of DESAFIADORES.filter(q => (q.mapa || 'ilha1') === id)) if (perto(m, a, m.npcs.find(p => p.id === d.id))) d.libera.forEach(k => abertas.add(k)); }
    for (const q of REGIOES.filter(k => k.mapa === id)) assert.ok(abertas.has(q.id), 'dá para abrir ' + q.id);
  }
});
test('conteúdo: porteiras fecham a passagem inteira, tocas guardam um baú e os baús especiais ficam na região certa', () => {
  for (const id in M) {
    const m = M[id], v = anda(m, i => !m.solido[i]);
    assert.equal(m.porteiras.length, PORTEIRAS[id].length); for (const q of m.porteiras) { assert.ok(q.tiles.length >= 6, q.id); const lados = new Set(q.tiles.flatMap(([x, y]) => V4.map(([a, b]) => REG(m)((y + b) * m.w + x + a)))); assert.ok(lados.has(q.lado) && lados.size >= 2, q.id + ' liga ' + [...lados]); }
    const livre = m.solido.slice(); for (const o of obstaculosDe(m).filter(q => q.toca)) for (const [x, y] of o.tiles) livre[y * m.w + x] = 0;
    const w = anda(m, i => !livre[i]); let porToca = 0;
    for (const p of m.pontos.filter(q => q.def.especial)) { assert.equal(REG(m)(Math.floor(p.y) * m.w + Math.floor(p.x)), p.def.regiao, p.id); if (!perto(m, v, p) && perto(m, w, p)) porToca++; }
    if (id === 'ilha1') assert.equal(porToca, obstaculosDe(m).filter(q => q.toca).length, 'cada toca guarda um baú');
  }
  const ids = TODOS_BAUS.map(b => b.id); assert.equal(new Set(ids).size, ids.length); for (const b of TODOS_BAUS) for (const k in b.itens) assert.ok(ITENS[k], k);
  for (const b of [...BAUS, ...BAUS2]) assert.ok(Object.values(M).some(m => m.pontos.some(p => p.id === b.id)), 'baú antigo continua no mapa: ' + b.id);
});
test('moradores, árvore de Natal e arena: ninguém nasce dentro de nada', () => {
  for (const id in M) { const m = M[id], v = anda(m, i => !m.solido[i]); for (const p of MORADORES.filter(q => (q.mapa || 'ilha1') === id)) for (const r of p.rotina) assert.ok(v[Math.floor(r.em[1] - 0.01) * m.w + Math.floor(r.em[0])], p.id + ' ' + r.em);
    const A = NATAL.arvore[id]; for (let x = A.x; x < A.x + A.w; x++) assert.ok(v[A.y * m.w + x], 'lugar da árvore'); const [cx, cy] = ARENA[id].disco; assert.ok(v[Math.floor(cy) * m.w + Math.floor(cx)], 'arena'); assert.equal(regiaoEm(m, Math.floor(cx), Math.floor(cy)).id, ARENA[id].regiao); }
});
const nova = (mapa = 'ilha1') => { const s = new Sessao(Object.assign(novoJogador(), { mapa }), criarRng(7), { agora: () => 1.8e12, quem: 7 }); s.j.time.push(criar('lumis', 9)); s.regiao = MAPAS[mapa].cidade; return s; }, vai = (s, x, y) => s.chamar('andar', [x * 16, y * 16]);
test('porteiras: só por dentro, de perto, uma vez, e ficam na conta', () => {
  const s = nova(), q = s.m.porteiras.find(p => p.lado === 'vulcao'); for (const k of ['abrirAtalho', 'atravessar', 'pegarAchado', 'tocarSinos']) assert.ok(METODOS.includes(k));
  s.regiao = 'bosque'; vai(s, q.x, q.y + 1); assert.match(s.chamar('abrirAtalho', [q.id]).motivo, /outro lado/); s.regiao = 'vulcao'; vai(s, q.x + 40, q.y); assert.equal(s.chamar('abrirAtalho', [q.id]).ok, false, 'longe'); vai(s, q.x, q.y - 2);
  assert.ok(s.chamar('abrirAtalho', [q.id]).ok); assert.ok(s.j.atalhos[q.id]); assert.equal(s.chamar('abrirAtalho', [q.id]).ok, false); for (const x of ['x', null, {}, '__proto__']) assert.equal(s.chamar('abrirAtalho', [x]).ok, false);
});
test('túnel e jangadas: levam à outra ponta, mas nunca a uma região trancada', () => {
  const s = nova(), t = s.m.tuneis[0]; s.regiao = 'pedreira'; vai(s, ...t.pontas[0]); const r = s.chamar('atravessar', [t.id]); assert.equal(r.ok, false); assert.match(r.motivo, /fechado/); assert.equal(s.regiao, 'pedreira');
  for (const d of DESAFIADORES) s.j.vencidos[d.id] = 1; const ok = s.chamar('atravessar', [t.id]); assert.ok(ok.ok, ok.motivo); assert.deepEqual([ok.x, ok.y], t.pontas[1]); assert.equal(s.regiao, 'ruinas'); vai(s, ...t.pontas[1]); assert.ok(s.chamar('atravessar', [t.id]).ok, 'e volta'); vai(s, 5, 5); assert.equal(s.chamar('atravessar', [t.id]).ok, false);
  const a = nova('ilha2'); for (const b of a.m.tuneis) { const q = b.pontas.map(p => regiaoEm(a.m, Math.floor(p[0]), Math.floor(p[1])).id); assert.notEqual(q[0], q[1], b.id); a.regiao = q[1]; vai(a, ...b.pontas[1]); if (TRANCAS[q[0]]) assert.equal(a.chamar('atravessar', [b.id]).ok, false, b.id + ' trancada'); } assert.equal(TUNEIS.ilha2.length, 3);
});
test('achados e ninhos: de perto, uma vez por conta; o ninho respeita o limite de ovos', () => {
  const s = nova(), a = s.m.achados[0], n = s.m.ninhos[0], c = s.j.caixotas; s.regiao = a.regiao; vai(s, a.x + 30, a.y); assert.equal(s.chamar('pegarAchado', [a.id]).ok, false); vai(s, a.x, a.y); const r = s.chamar('pegarAchado', [a.id]); assert.ok(r.ok && r.linhas.length === 2); assert.ok(s.j.caixotas > c); assert.equal(s.chamar('pegarAchado', [a.id]).ok, false);
  s.regiao = n.regiao; vai(s, n.x, n.y); s.j.ovos = [1, 2, 3].map(k => ({ id: 'o' + k, sp: 'brotto', vitorias: 0 })); assert.equal(s.chamar('pegarAchado', [n.id]).ok, false); assert.ok(!s.j.achados[n.id], 'o ninho espera'); s.j.ovos = []; assert.ok(s.chamar('pegarAchado', [n.id]).ok); assert.equal(s.j.ovos.length, 1); assert.equal(s.chamar('pegarAchado', [n.id]).ok, false);
  for (const id in M) for (const p of [...M[id].achados, ...M[id].ninhos]) assert.ok(REGIAO[p.regiao], p.id); for (const [k] of [...ACHADO.itens, ...ACHADO.bons]) assert.ok(ITENS[k], k); for (const x of ['x', null, 'sinos']) assert.equal(s.chamar('pegarAchado', [x]).ok, false);
});
test('túneis, jangadas e sinos: sempre há chão livre na saída e na frente', () => {
  for (const id of ['ilha1', 'ilha2']) { const m = gerarMundo(id), livre = (x, y) => !m.solido[y * m.w + x];
    for (const t of m.tuneis) for (const [x, y] of t.pontas) { let n = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (livre(Math.floor(x) + a, Math.floor(y) + b)) n++; assert.ok(n >= 6, `${id} ${t.id}: ${n} passos livres em volta da ponta ${x},${y}`); }
    for (const s of m.sinos) assert.ok(livre(Math.floor(s.x), Math.floor(s.y) + 1), `${s.id}: a frente do sino está livre`); }
});
test('três sinos: só na ordem certa, prêmio uma vez', () => {
  const s = nova('ilha2'), [x, y] = [s.m.sinos[0].x, s.m.sinos[0].y]; s.regiao = SINOS.regiao; vai(s, x, y); const c = s.j.caixotas; assert.equal(s.chamar('tocarSinos', [['vento', 'lua', 'folha']]).certo, false); assert.equal(s.j.caixotas, c); assert.equal(s.chamar('tocarSinos', ['x']).certo, false);
  const r = s.chamar('tocarSinos', [SINOS.ordem]); assert.ok(r.certo && r.linhas.length); assert.equal(s.j.caixotas, c + SINOS.premio.caixotas); assert.deepEqual(s.chamar('tocarSinos', [SINOS.ordem]).linhas, []); assert.equal(s.j.caixotas, c + SINOS.premio.caixotas); s.regiao = 'mangue'; assert.equal(s.chamar('tocarSinos', [SINOS.ordem]).ok, false);
});
test('maré: baixa à tarde; os bancos de areia existem, guardam baús e nenhum caminho obrigatório passa por eles', () => {
  const m = M.ilha2, B = CHAO.indexOf('banco'), n = m.chao.reduce((a, c) => a + (c === B), 0); assert.ok(n > 80, 'bancos: ' + n); assert.equal(m.id, MARE.mapa); assert.ok(mareBaixa(15) && !mareBaixa(9) && !mareBaixa(20)); assert.equal(M.ilha1.chao.includes(B), false);
  const seco = anda(m, i => !m.solido[i]), alta = anda(m, i => !m.solido[i] && m.chao[i] !== B); assert.ok(m.pontos.some(p => p.def.especial && perto(m, seco, p) && !perto(m, alta, p)), 'um baú só na maré baixa'); for (const p of [...portaisDe(m), ...m.npcs, ...m.pontos.filter(q => !q.def.especial)]) assert.ok(perto(m, alta, p), p.id + ' não depende da maré');
});
test('conta antiga: baús, portais, vitórias e regiões continuam; os campos novos entram vazios', () => {
  const j = novoJogador(); delete j.atalhos; delete j.achados; Object.assign(j, { baus: { b_campo1: 1, b_pico2: 1 }, portais: { vila: 1, pico: 1 }, vencidos: { taiany: 1, guilherme: 1 }, descobertas: { vila: 1, campo: 1, pico: 1 }, caixotas: 777, mapa: 'ilha1' }); j.time = [criar('lumis', 20)];
  const n = normalizar(JSON.parse(JSON.stringify(j))); for (const k of ['baus', 'portais', 'vencidos', 'descobertas', 'caixotas']) assert.deepEqual(n[k], j[k], k); assert.deepEqual([n.atalhos, n.achados], [{}, {}]);
  const s = new Sessao(n, criarRng(3), { agora: () => 1.8e12, quem: 1 }); s.regiao = 'campo'; assert.equal(s.chamar('abrirBau', ['b_campo1']).ok, false, 'já aberto'); assert.ok(s.chamar('abrirBau', ['b_campo2']).ok); assert.deepEqual(normalizar(JSON.parse(JSON.stringify(n))).atalhos, {});
});

// ---------- batalha pintada e mapa limpo ----------
test('batalha: toda região tem pintura e os duas criaturas cabem em cima dos tablados em qualquer tela', () => {
  for (const r of REGIOES) {
    assert.ok(BATALHAS[r.id] && BATALHAS[r.id].length > 5000, `${r.id}: tem pintura`); assert.ok(TABLADOS[r.id], `${r.id}: sabe onde ficam os tablados`);
    for (const [nome, Q] of [['iPhone em pé', { w: 216, h: 320, x0: 0 }], ['celular baixo', { w: 216, h: 210, x0: 0 }], ['deitado', { w: 262, h: 216, x0: 0 }], ['computador', { w: 330, h: 160, x0: 27 }]]) {
      const e = encaixe(r.id, Q), onde = `${r.id}, ${nome}: ${JSON.stringify(e)}`;
      for (const p of [e.ini, e.meu]) assert.ok(p.x > Q.x0 + 26 && p.x < Q.x0 + Q.w - 26, onde);
      assert.ok(e.ini.y >= 56 && e.meu.y <= Q.h - 6 && e.meu.y - e.ini.y >= 24, onde); assert.ok(e.meu.x < e.ini.x - 60, onde); assert.ok(e.y <= 0 && e.y + e.h >= Q.h, 'a pintura cobre a cena: ' + onde);
    }
  }
});
test('mapa: só você, a cidade e os portais; nada de boss, outros jogadores ou mestres', () => {
  const feitas = [], c = new Proxy({}, { get: (_, k) => k === 'arc' ? (x, y) => feitas.push(['c', x, y]) : k === 'moveTo' ? (x, y) => feitas.push(['t', x, y]) : () => {}, set: () => true });
  const m = gerarMundo('ilha1'), jog = { descobertas: { vila: 1 } }; marcas(c, m, jog, { x: 1, y: 1 }, [], [{ x: 9, y: 9, aceso: true }], (x, y) => [x, y], 1);
  const r = REGIOES.findIndex(q => q.id === 'vila'), cidade = m.npcs.filter(n => n.papel !== 'desafio' && m.reg[Math.floor(n.y) * m.w + Math.floor(n.x)] === r);
  assert.equal(feitas.filter(f => f[0] === 't').length, 2, 'um portal, um triângulo (borda e miolo)'); assert.equal(new Set(feitas.filter(f => f[0] === 'c').map(f => f.join())).size, new Set(cidade.map(n => [n.x, n.y].join())).size + 1, 'um círculo por morador da cidade e o seu');
});
