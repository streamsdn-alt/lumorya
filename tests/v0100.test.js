// 0.10.0: começo sorteado, carinho com XP, ilha aberta, prismas, contenção, mistura de luzes e mestres.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { Sessao, mundoPadrao } from '../engine/sessao.js'; import { novoJogador, normalizar } from '../engine/jogador.js';
import { criarRng } from '../engine/rng.js'; import { criar, atributos } from '../engine/criatura.js'; import { acaoIA } from '../engine/combate.js';
import { registrarChegada } from '../engine/vinculo.js'; import { CARINHO, INICIAIS, PRISMA_ENERGIA } from '../content/regras.js';
import { regiaoEm } from '../engine/mundo.js'; import { REGIOES } from '../content/regioes.js'; import { DESAFIADORES, estaLa, noNivel, nivelDaRegiao } from '../content/desafios.js';
const T0 = Date.UTC(2026, 11, 28, 12), H = 3600000;
const nova = (semente = 1, j = novoJogador()) => { const r = { t: T0 }, s = new Sessao(normalizar(j), criarRng(semente), { agora: () => r.t }); s.relogio = r; return s; };

test('carinho: um pouco de XP, espera na criatura e limite na conta', () => {
  const a = nova(1), b = nova(2); a.escolherInicial('mulbi'); b.escolherInicial('quibo'); const m = a.j.time[0]; m.lv = 5; m.hp = atributos(m).hp;
  const r = a.chamar('interagir', [m.id, 'carinho']); assert.ok(r.xp > 0 && m.xp === r.xp); assert.equal(a.chamar('interagir', [m.id, 'brincar']).xp, 0, 'outro gesto não fura a espera'); assert.ok(a.chamar('interagir', [m.id, 'brincar']).volta > 0);
  a.j.time.pop(); b.j.time.push(m); assert.equal(b.chamar('interagir', [m.id, 'carinho']).xp, 0, 'passar para o amigo não zera a espera'); b.j.time.pop(); a.j.time.push(m); assert.equal(a.chamar('interagir', [m.id, 'carinho']).xp, 0);
  a.relogio.t += CARINHO.espera * H + 1; assert.ok(a.chamar('interagir', [m.id, 'carinho']).xp > 0);
  const c = nova(3); let n = 0; for (let k = 0; k < 20; k++) { c.j.time = [registrarChegada(criar('orek', 5), 'captura', 'campo', T0)]; if (c.chamar('interagir', [c.j.time[0].id, 'carinho']).xp) n++; } assert.equal(n, CARINHO.porDia);
});
test('carinho nunca evolui: a barra para um nível antes', () => { const s = nova(); s.escolherInicial('mulbi'); s.j.fagulhas.dourada = 1; const m = s.j.time[0]; m.lv = 11; m.hp = atributos(m).hp; for (let k = 0; k < 60; k++) { s.chamar('interagir', [m.id, 'carinho']); s.relogio.t += 5 * H; } assert.equal(m.lv, 11); assert.equal(m.est, 0); });
test('nenhuma das sete nasce sem chance nos Campos', c => {
  c.mock.timers.enable({ apis: ['Date'], now: T0 });   // o jeito de cada criatura sai do código dela, que leva a hora: com o relógio parado, as mesmas batalhas se repetem sempre. São 500, e até 3000 quando fica perto do limite
  for (const meia of [0, 1]) for (const sp of INICIAIS.ilha1) for (const [eu, lv, min] of [[1, 1, 80], [2, 2, 80], [3, 3, 70]]) { let v = 0, n = 0; for (let k = 0; k < 500 || (k < 3000 && 100 * v / n < min + 5); k++) { const s = nova(k); s.relogio.t += meia * CICLO.minutosPorDia * 30000; s.escolherInicial(sp); s.j.time[0].lv = eu; s.j.time[0].hp = atributos(s.j.time[0]).hp; s.chamar('entrarRegiao', ['campo']); const L = s.chamar('selvagens').lista.filter(q => q.lv === lv), f = L[k % L.length]; s.passo = { x: f.x * 16, y: f.y * 16, k: 'ilha1|', t: s.relogio.t }; assert.ok(s.chamar('encontrar', [f.id]).ok); n++;
    for (let i = 0; i < 60 && s.b; i++) { const h = acaoIA(s.b.s, 0, s.rng, 1), r = s.chamar('turno', [h.t === 'hab' ? h : { t: 'hab', id: s.j.time[0].hab[0] }]); if (r.fim && r.fim.tipo === 'vitoria') v++; } } assert.ok(100 * v / n >= min, `${sp} ${eu}x${lv} (${meia}): ${Math.round(100 * v / n)}%`); }
});
test('ilha aberta: todas as regiões recebem quem acabou de chegar, menos o Altar; o Guardião pede os quatro mestres', () => {
  for (const mapa of ['ilha1', 'ilha2']) { const j = novoJogador(); j.mapa = mapa; const s = nova(1, j); s.escolherInicial('lelumo'); for (const r of REGIOES.filter(q => q.mapa === mapa)) assert.equal(!!s.chamar('entrarRegiao', [r.id]).ok, r.id !== 'altar', r.id); }
  const H = DESAFIADORES.find(d => d.id === 'heitor'), v = {}; for (const id of H.so) { assert.ok(!estaLa(H, { vencidos: v })); v[id] = 1; } assert.ok(estaLa(H, { vencidos: v }));
  for (const r of ['campo', 'bosque', 'lago', 'vulcao']) assert.equal(DESAFIADORES.filter(d => !d.so && d.mapa !== 'ilha2' && regiaoEm(mundoPadrao('ilha1'), Math.floor(d.x), Math.floor(d.y)).id === r).length, 1, r);
});
test('prêmio de lugar e boss esperam o nível da região: andar livre não vira ouro fácil', () => {
  const s = nova(); s.escolherInicial('lelumo'); assert.ok(!noNivel(s.j, 'vulcao')); assert.ok(noNivel(s.j, 'campo')); assert.ok(!s.abertas().includes('vulcao'));
  const m = mundoPadrao('ilha1'), b = m.pontos.find(p => p.tipo === 'bau' && p.def.regiao === 'vulcao'); s.chamar('entrarRegiao', ['vulcao']); const antes = s.j.caixotas, r = s.chamar('abrirBau', [b.id]); assert.ok(!r.ok); assert.match(r.motivo, /nível/); assert.equal(s.j.caixotas, antes);
  s.j.lumeiro = { lv: nivelDaRegiao('vulcao'), xp: 0 }; assert.ok(s.chamar('abrirBau', [b.id]).ok);
});
test('prisma de energia: parte da vida, desmaiado volta com um quarto, espera própria e só de perto', () => {
  const s = nova(), P = mundoPadrao('ilha1').pontos.filter(p => p.tipo === 'prisma' && p.def.regiao === 'campo'); assert.equal(P.length, 2);
  s.escolherInicial('lelumo'); s.j.time.push(criar('orek', 9)); const [a, b] = s.j.time, max = q => atributos(q).hp; a.lv = 20; a.hp = 1; b.hp = 0; s.chamar('entrarRegiao', ['campo']);
  const vai = p => { s.passo = { x: p.x * 16, y: p.y * 16, k: 'ilha1|', t: s.relogio.t }; }; vai({ x: P[0].x + 12, y: P[0].y }); assert.ok(!s.chamar('curar').ok);
  vai(P[0]); assert.ok(s.chamar('curar').ok); assert.equal(a.hp, 1 + Math.ceil(max(a) * PRISMA_ENERGIA.vida)); assert.equal(b.hp, Math.ceil(max(b) * PRISMA_ENERGIA.revive));
  assert.ok(!s.chamar('curar').ok); vai(P[1]); assert.ok(s.chamar('curar').ok, 'o outro prisma está cheio'); vai(P[0]); s.relogio.t += PRISMA_ENERGIA.espera * 60000 + 1; a.hp = 1; assert.ok(s.chamar('curar').ok);
  for (const q of s.j.time) q.hp = max(q); vai(P[1]); s.relogio.t += PRISMA_ENERGIA.espera * 60000 + 1; const antes = JSON.stringify(s.j.prismas); assert.ok(!s.chamar('curar').ok); assert.equal(JSON.stringify(s.j.prismas), antes, 'time inteiro não gasta o prisma');
});
test('conta antiga da 0.9.0 entra com tudo e ganha os campos novos', () => {
  const j = novoJogador(); j.time = [criar('mulbi', 22)]; j.caixotas = 4321; j.vencidos = { guilherme: 1 }; j.portais = { campo: 1, bosque: 1 }; delete j.prismas; delete j.carinho;
  const d = normalizar(JSON.parse(JSON.stringify(j))); assert.deepEqual(d.prismas, {}); assert.equal(d.caixotas, 4321); assert.deepEqual(d.portais, { campo: 1, bosque: 1 }); assert.equal(d.time[0].lv, 22); assert.deepEqual(d.vencidos, { guilherme: 1 });
});

// ---------- a luta: mistura, contenção, jogada dos mestres, chefe e Torre ----------
import { criarBatalha, resolverTurno, ativo } from '../engine/combate.js'; import { MISTURAS, mistura, MISTURA } from '../content/misturas.js'; import { LUZES } from '../content/dados.js';
import { HABILIDADES } from '../content/habilidades.js'; import { JOGADA, JOGADAS, GOLPE_DA_JOGADA } from '../content/jogadas.js'; import { abrirJogada, agirMestre, depoisDoTurno } from '../engine/jogadas.js';
import { chanceDaCaca } from '../engine/caca.js'; import { CACA, CICLO } from '../content/segredos.js'; import { andar, premioDoAndar } from '../engine/torre.js'; import { TORRE } from '../content/torre.js'; import { PORTA_DE } from '../content/marcos.js'; import { ESPECIES } from '../content/especies.js';
const golpe = (el, extra) => { const id = 'teste_' + el + (extra ? '_x' : ''); HABILIDADES[id] ||= { nome: id, el, tipo: 'ataque', slot: 'basico', nivel: 1, efeito: {}, desc: '', custo: 0, poder: 40, visual: 'impacto', ...extra }; return id; };
test('mistura: 21 pares, a ordem não importa, a mesma luz não mistura', () => {
  const L = Object.keys(LUZES); assert.equal(L.length, 7); const nomes = new Set(); for (const a of L) for (const b of L) { const m = mistura(a, b); if (a === b) assert.ok(!m); else { assert.ok(m, a + b); assert.equal(m, mistura(b, a)); nomes.add(m.nome); } } assert.equal(nomes.size, 21); assert.equal(Object.keys(MISTURAS).length, 21);
});
test('mistura na luta: a cor fica no corpo, outra luz mistura e bate mais, e a marca acaba', () => {
  const [a, b] = [golpe('rubra'), golpe('anil')], s = criarBatalha('npc', [criar('orek', 30)], [criar('orek', 30)]), rng = criarRng(4), eu = s.lados[0].time[0]; eu.hab = [a, b]; for (const l of [0, 1]) s.lados[l].time[0].hp = atributos(s.lados[l].time[0]).hp;
  let ev = resolverTurno(s, [{ t: 'hab', id: a }, { t: 'passa' }], rng); assert.ok(!ev.some(e => e.t === 'mistura')); assert.equal(ativo(s, 1).b.cor.el, 'rubra');
  ev = resolverTurno(s, [{ t: 'hab', id: b }, { t: 'passa' }], rng); const m = ev.find(e => e.t === 'mistura'); assert.ok(m); assert.equal(m.nome, mistura('rubra', 'anil').nome);
  ativo(s, 1).b.cor = { el: 'rubra', t: MISTURA.turnos }; for (let k = 0; k < MISTURA.turnos + 1; k++) resolverTurno(s, [{ t: 'passa' }, { t: 'passa' }], rng); assert.ok(!ativo(s, 1).b.cor);
});
test('força contida: nunca derruba a criatura solta, nem pela queimadura; fora da mata não existe', () => {
  for (let k = 0; k < 40; k++) { const s = nova(k); s.escolherInicial('quibo'); s.j.time[0].lv = 12; s.j.time[0].hp = 9999; s.chamar('entrarRegiao', ['campo']); const f = s.chamar('selvagens').lista.find(q => q.lv <= 2); s.passo = { x: f.x * 16, y: f.y * 16, k: 'ilha1|', t: T0 }; assert.ok(s.chamar('encontrar', [f.id]).ok);
    for (let i = 0; i < 8 && s.b; i++) { s.j.time[0].hp = 9999; const hab = s.j.time[0].hab, r = s.chamar('turno', [{ t: 'hab', id: s.b.s.lados[0].time[0].b.en >= 3 ? hab.at(-1) : hab[0], contida: true }]); assert.ok(!(r.fim && r.fim.tipo === 'vitoria')); assert.ok(s.b.s.lados[1].time[0].hp >= 1); } }
  const s = criarBatalha('npc', [criar('orek', 50)], [criar('orek', 2)]); s.lados[0].time[0].hab = [golpe('rubra')]; resolverTurno(s, [{ t: 'hab', id: golpe('rubra'), contida: true }, { t: 'passa' }], criarRng(1)); assert.equal(s.lados[1].time[0].hp, 0);
});
test('jogada do mestre: avisa um turno antes, sai no seguinte e quebra com dano ou mistura', () => {
  for (const d of DESAFIADORES) { assert.ok(JOGADAS[d.id], d.id); assert.ok(HABILIDADES[GOLPE_DA_JOGADA(d.id)]); assert.ok(!Object.keys(HABILIDADES).includes(GOLPE_DA_JOGADA(d.id)), 'fica fora das listas'); }
  const abre = () => { const s = criarBatalha('npc', [criar('orek', 30)], [criar('orek', 30)]), jog = abrirJogada('yara'); s.lados[0].time[0].hab = [golpe('rubra'), golpe('anil', { poder: 400 })]; return [s, jog, criarRng(3)]; };
  { const [s, jog, rng] = abre(); let avisos = 0; for (let t = 1; t <= JOGADA.primeira; t++) { resolverTurno(s, [{ t: 'passa' }, agirMestre(s, jog, rng, 1)], rng); avisos += depoisDoTurno(s, jog).length; } assert.equal(avisos, 1); assert.ok(s.jogada); s.lados[0].time[0].hp = atributos(s.lados[0].time[0]).hp;
    const a = agirMestre(s, jog, rng, 1), ev = resolverTurno(s, [{ t: 'passa' }, a], rng); assert.equal(a.id, GOLPE_DA_JOGADA('yara')); assert.ok(!ev.some(e => e.t === 'quebrou')); depoisDoTurno(s, jog); assert.ok(!s.jogada); assert.ok(!s.lados[1].time[0].hab.includes(a.id)); }
  { const [s, jog, rng] = abre(); while (!s.jogada) { resolverTurno(s, [{ t: 'passa' }, { t: 'passa' }], rng); depoisDoTurno(s, jog); } s.lados[1].time[0].hp = atributos(s.lados[1].time[0]).hp; s.lados[1].time[0].b.cor = { el: 'anil', t: 3 }; const ev = resolverTurno(s, [{ t: 'hab', id: golpe('rubra') }, agirMestre(s, jog, rng, 1)], rng); assert.ok(ev.some(e => e.t === 'quebrou')); }
});
test('captura de chefe: cada tentativa perdida deixa a próxima melhor, com teto', () => { const c = { sp: 'obrox', lv: 30, est: 2, n: CACA.tentativas }, a = chanceDaCaca(c, 'comum', 2), b = chanceDaCaca({ ...c, n: c.n - 1 }, 'comum', 2); assert.ok(b > a); assert.ok(Math.abs(b / a - CACA.insiste) < 1e-9); assert.ok(chanceDaCaca({ ...c, sp: 'orek', n: 1 }, 'soberana', 10) <= CACA.teto); });
const naTorre = (topo = 0) => { const j = novoJogador(); j.mapa = 'ilha2'; j.torre = topo; const s = nova(5, j); s.j.time = [criar('lelumo', 30, { est: 2 })]; s.chamar('entrarRegiao', ['cais']); const p = s.m.portas.find(q => q.sala === 'torre'); s.passo = { x: p.x * 16, y: (p.y + 1) * 16, k: 'ilha2|', t: T0 }; return s; };
test('Torre Afundada: vinte andares iguais para todos, sobem de nível, sem lendários', () => {
  let ant = 0; for (let n = 1; n <= TORRE.andares; n++) { const A = andar(n); assert.deepEqual(A, andar(n)); assert.ok(A.lv >= ant && A.regra.nome); ant = A.lv; assert.equal(A.time.length, n % TORRE.dose ? 4 : 5); assert.equal(new Set(A.time.map(t => t[0])).size, A.time.length); for (const [sp, , est] of A.time) { assert.ok(!['lendario', 'celestial'].includes(ESPECIES[sp].raridade)); assert.ok(ESPECIES[sp].formas[est]); } } assert.equal(andar(TORRE.andares).lv, TORRE.ate); assert.ok(!andar(TORRE.andares + 1)); assert.ok(PORTA_DE.torre_afundada);
});
test('Torre Afundada: só pela porta, um andar de cada vez, prêmio uma vez e volta para a sala com o time inteiro', () => {
  const s = naTorre(); s.passo.x += 400; assert.ok(!s.chamar('entrarSala', ['torre']).ok, 'de longe não entra'); s.passo.x -= 400; assert.ok(!s.chamar('subirTorre', [1]).ok, 'fora da sala não luta'); assert.ok(s.chamar('entrarSala', ['torre']).ok); assert.equal(s.j.sala, 'torre'); assert.ok(!s.chamar('subirTorre', [2]).ok);
  const luta = ganha => { assert.ok(s.chamar('subirTorre', [1]).ok); for (const m of s.b.s.lados[ganha ? 1 : 0].time) m.hp = 1; if (ganha) { s.j.time[0].lv = 60; s.j.time[0].hp = atributos(s.j.time[0]).hp; } let r; for (let i = 0; i < 90 && s.b; i++) { if (ganha) for (const m of s.b.s.lados[1].time) m.hp = Math.min(m.hp, 1); r = s.chamar('turno', [{ t: 'hab', id: s.j.time[0].hab[0] }]); } return r.fim; };
  const p = luta(false); assert.equal(p.tipo, 'derrota'); assert.equal(s.j.sala, 'torre'); assert.equal(s.j.time[0].hp, atributos(s.j.time[0]).hp); assert.equal(s.j.torre, 0);
  const antes = s.j.itens.fragmento || 0, v = luta(true); assert.equal(v.tipo, 'vitoria'); assert.equal(s.j.torre, 1); assert.ok((s.j.itens.fragmento || 0) >= antes + premioDoAndar(1).fragmento); const ouro = s.j.caixotas; luta(true); assert.equal(s.j.torre, 1); assert.equal(s.j.caixotas, ouro, 'de novo não rende ouro'); assert.ok(s.chamar('sairSala').ok);
});
test('conta antiga sem Torre entra no andar zero', () => { const j = novoJogador(); delete j.torre; assert.equal(normalizar(JSON.parse(JSON.stringify(j))).torre, 0); j.torre = 'x'; assert.equal(normalizar(JSON.parse(JSON.stringify(j))).torre, 0); });
