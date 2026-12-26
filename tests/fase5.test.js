// Fase 5: o mundo muda de um dia para o outro e os bosses aparecem e somem. Tudo decidido por regra pura e pela Sessao.
import { semIdentidade } from './_antiga.js';
import test from 'node:test';
import { mapaDaRegiao } from '../content/regioes.js';
import assert from 'node:assert/strict';
import { Sessao } from '../engine/sessao.js';
import { novoJogador, normalizar, ehNoite, horaDoJogo, periodoDoJogo } from '../engine/jogador.js';
import { criarRng } from '../engine/rng.js';
import { criar } from '../engine/criatura.js';
import { gerarMundo, CHAO } from '../engine/mundo.js';
import { lugares, bausDoDia, emAlta, eventosDoDia, sortearBoss, passoBosses, bossAtivo, bossVisivel } from '../engine/vivo.js';
import { sortearPremioBoss } from '../engine/recompensas.js';
import { CONQUISTAS } from '../engine/conquistas.js';
import { BOSSES, BOSS, EMBLEMAS, VIVO, SEGREDOS } from '../content/segredos.js';
import { ENCONTROS, JEITO_DE } from '../content/encontros.js';
import { ESPECIES } from '../content/especies.js';
import { ITENS } from '../content/itens.js';
import { REGIOES } from '../content/regioes.js';
import { CAIXOTAS_POR_VITORIA } from '../content/regras.js';
import { INICIO } from '../content/vila.js';
import { MIGRA, VERSAO } from '../client/gravacao.js';

const MIN = 60000, DIA = 86400000, T0 = 1.8e12, m = gerarMundo(), TODAS = Object.keys(BOSSES).filter(r => mapaDaRegiao(r) === 'ilha1');   // estes testes são os da Ilha do Farol; a Ilha do Vitral tem o dela no fim do arquivo
// alcance a pé a partir da Cidade, calculado aqui (sem usar o do jogo)
const alcanca = (() => { const v = new Uint8Array(m.w * m.h), f = [[Math.floor(INICIO.x), Math.floor(INICIO.y)]]; v[f[0][1] * m.w + f[0][0]] = 1; while (f.length) { const [x, y] = f.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = (y + b) * m.w + x + a; if (x + a >= 0 && y + b >= 0 && x + a < m.w && y + b < m.h && !m.solido[i] && !v[i]) { v[i] = 1; f.push([x + a, y + b]); } } } return v; })();
function lugarBom(x, y, regiao, rotulo) {
  const tx = Math.floor(x), ty = Math.floor(y), i = ty * m.w + tx;
  assert.ok(!m.solido[i], rotulo + ': lugar ocupado'); assert.ok(alcanca[i], rotulo + ': lugar inalcançável'); assert.equal(REGIOES[m.reg[i]].id, regiao, rotulo + ': fora da região');
  assert.ok(!m.trilha[i] && CHAO[m.chao[i]] !== 'areia', rotulo + ': em cima da trilha');
  for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) assert.ok(!m.trilha[(ty + b) * m.w + tx + a], rotulo + ': colado na trilha');
  for (const n of m.npcs) assert.ok(Math.hypot(n.x - tx, n.y - ty) >= 5, rotulo + ': perto de ' + n.id);
}
const forte = (s, sp = 'lumis') => { const c = criar(sp, 30, { est: 2 }); s.j.time.push(c); return c; };
function lutar(s) { let r; for (let i = 0; i < 400 && s.b; i++) { const L = s.b.s.lados[0]; r = s.b.s.pendente.includes(0) ? s.chamar('substituir', [L.time.findIndex(c => c.hp > 0)]) : s.chamar('turno', [{ t: 'hab', id: L.time[L.ativo].hab[0] }]); } return r; }
const aparicao = (id, regiao, agora, o = {}) => ({ id, regiao, chefe: BOSSES[regiao][0].id, nome: BOSSES[regiao][0].nome, sp: BOSSES[regiao][0].sp, est: 1, lv: 7, shiny: false, x: 60.5, y: 60.9, de: agora, ate: agora + BOSS.dura * MIN, vida: null, quem: {}, morto: false, ...o });
function sessao(semente = 3) { const rel = { t: T0 }, s = new Sessao(novoJogador(), criarRng(semente), { agora: () => rel.t }); forte(s); forte(s, 'cristil'); forte(s, 'cascal'); s.j.vencidos = { taiany: 1, guilherme: 1, vitoria: 1 }; s.j.vivo = { bosses: [], proximo: 9e15 }; return { s, rel }; }
let seq = 0;
function vencer(s, rel, regiao, o = {}) { const id = 'bx' + (++seq); s.j.vivo.bosses.push(aparicao(id, regiao, rel.t, o)); s.chamar('entrarRegiao', [regiao]); const a = s.chamar('chefe', [id]); assert.ok(a.ok, a.motivo); const r = lutar(s); assert.equal(r.fim.tipo, 'vitoria'); s.chamar('curar', []); for (const c of s.j.time) { c.hp = 9999; delete c.b; } s.chamar('entrarRegiao', ['vila']); s.chamar('curar', []); return { id, fim: r.fim }; }

test('mundo vivo: a semente usa o dia e o id do mundo; baús do dia, espécie em alta e eventos saem iguais para amigos', () => {
  const dia = Math.floor(T0 / DIA);
  for (const f of [d => bausDoDia(m, d, 'm7'), d => emAlta(d, 'm7'), d => eventosDoDia(m, d, 'm7')]) assert.deepEqual(JSON.parse(JSON.stringify(f(dia))), JSON.parse(JSON.stringify(f(dia))));
  assert.notDeepEqual(bausDoDia(m, dia, 'm7'), bausDoDia(m, dia + 1, 'm7')); assert.notDeepEqual(bausDoDia(m, dia, 'm7').map(b => [b.x, b.y]), bausDoDia(m, dia, 'm8').map(b => [b.x, b.y]));
  const quantos = new Set(), tipos = new Set(), altas = new Set();
  for (let d = dia; d < dia + 300; d++) {
    const baus = bausDoDia(m, d, 'm7'); quantos.add(baus.length); assert.ok(baus.length >= VIVO.bausDia[0] && baus.length <= VIVO.bausDia[1]);
    for (const b of baus) { lugarBom(b.x, b.y, b.regiao, b.id); assert.ok(b.caixotas > 0); for (const k in b.itens) assert.ok(ITENS[k] && ITENS[k].preco, 'baú pequeno só traz item comum de loja'); }
    for (const per of [0, 1, 2]) { const alta = emAlta(d, 'm7', per); assert.deepEqual(Object.keys(alta).sort(), Object.keys(ENCONTROS).sort()); for (const r in alta) { assert.ok(ENCONTROS[r].some(e => e[0] === alta[r])); assert.equal(ESPECIES[alta[r]].periodo, per, 'a espécie em alta é do período de agora'); altas.add(r + alta[r]); } }
    for (const e of eventosDoDia(m, d, 'm7')) {
      tipos.add(e.tipo); assert.ok(e.de >= d * DIA && e.ate <= (d + 1) * DIA); assert.equal(e.ate - e.de, VIVO.eventos[e.tipo].dura * MIN);
      if (e.tipo === 'enxame') assert.ok(ENCONTROS[e.regiao].some(x => x[0] === e.sp));
      if (e.tipo === 'mercador') { lugarBom(e.x, e.y, e.regiao, e.id); assert.equal(e.ofertas.length, 3); assert.equal(new Set(e.ofertas.map(o => o.item)).size, 3); for (const o of e.ofertas) assert.ok(ITENS[o.item] && o.preco > (ITENS[o.item].valor || 0), 'não dá lucro revender ' + o.item); }
    }
  }
  assert.deepEqual([...quantos].sort(), [3, 4, 5]); assert.deepEqual([...tipos].sort(), ['enxame', 'mercador', 'shiny']); assert.ok(altas.size > 20, 'a espécie em alta muda de um dia para o outro');
  assert.equal(VIVO.eventos.shiny.dura, 10); assert.equal(VIVO.eventos.shiny.chance, 0.03); assert.equal(VIVO.emAlta, 3);
  assert.equal(gerarMundo().chao.join(''), m.chao.join(''), 'o terreno continua fixo'); assert.equal(m.pontos.filter(p => p.tipo === 'bau').length, SEGREDOS.ilha1.baus.length);
});

test('bosses: de 3 a 4 por região, nenhum é a Yurzo, e cada região tem lugares de sobra', () => {
  const L = lugares(m);
  for (const r of TODAS) { assert.ok(BOSSES[r].length >= 3 && BOSSES[r].length <= 4, r); assert.ok(L[r].length > 100, r); for (const b of BOSSES[r]) { assert.ok(ESPECIES[b.sp] && b.sp !== 'key', b.id); } }
  assert.equal(new Set(TODAS.flatMap(r => BOSSES[r].map(b => b.id))).size, TODAS.flatMap(r => BOSSES[r]).length); assert.equal(Object.keys(EMBLEMAS).length, 7); assert.deepEqual(Object.keys(EMBLEMAS).sort(), [...TODAS].sort());
  for (const r of TODAS) for (const [x, y] of [L[r][0], L[r][L[r].length - 1], L[r][L[r].length >> 1]]) lugarBom(x + 0.5, y + 0.9, r, r);
});

test('bosses: 10 mil sorteios sem dois na mesma região; no máximo 2 juntos; lugar livre, alcançável, longe de trilhas, moradores e jogadores', () => {
  const rng = criarRng(2026), e = {}, L = lugares(m), vistos = new Map(), porRegiao = {}, porChefe = new Set(); let agora = T0, shiny = 0, anterior = null, jog = [[80, 90]], lutas = 0;
  const ctx = { mapa: m, abertas: TODAS, jogadores: () => jog };
  while (vistos.size < 10000) {
    agora += MIN; if (rng() < 0.1) { const r = TODAS[Math.floor(rng() * TODAS.length)], p = L[r][Math.floor(rng() * L[r].length)]; jog = [p, [80, 90]]; }   // jogadores andando pelo mapa
    passoBosses(e, agora, rng, ctx);
    const ativos = e.bosses.filter(b => bossAtivo(b, agora));
    assert.ok(ativos.length <= BOSS.max, 'mais de 2 bosses ao mesmo tempo'); assert.equal(new Set(ativos.map(b => b.regiao)).size, ativos.length, 'dois bosses na mesma região');
    for (const b of e.bosses) {
      if (vistos.has(b.id)) continue; vistos.set(b.id, b);
      assert.equal(b.de, agora); assert.equal(b.ate - b.de, 15 * MIN); assert.notEqual(b.regiao, anterior && anterior.regiao, 'repetiu a última região');
      if (anterior) assert.ok(b.de - anterior.de >= 20 * MIN - MIN, 'saiu cedo demais');
      lugarBom(b.x, b.y, b.regiao, b.id); for (const [jx, jy] of jog) assert.ok(Math.hypot(jx - Math.floor(b.x), jy - Math.floor(b.y)) >= BOSS.longe, 'nasceu em cima do jogador');
      assert.ok(BOSSES[b.regiao].some(d => d.id === b.chefe && d.sp === b.sp)); porRegiao[b.regiao] = (porRegiao[b.regiao] || 0) + 1; porChefe.add(b.chefe); if (b.shiny) shiny++; anterior = b;
      if (rng() < 0.3) { b.lutaAte = agora + (10 + rng() * 30) * MIN; lutas++; }   // uma luta que passa do tempo: o boss ainda conta até ela acabar
    }
  }
  const horas = (agora - T0) / 3600000, media = horas * 60 / vistos.size;
  assert.ok(media >= 28 && media <= 34, 'um boss a cada 20 a 40 minutos, em média ' + media.toFixed(1));
  for (const r of TODAS) assert.ok(porRegiao[r] > 10000 / 7 * 0.8, r + ' quase não recebe boss');
  assert.equal(porChefe.size, TODAS.flatMap(r => BOSSES[r]).length, 'todos os bosses possíveis aparecem'); assert.ok(lutas > 2000);
  assert.ok(Math.abs(shiny / vistos.size - BOSS.shiny) < 0.012, 'boss shiny ' + (shiny / vistos.size)); assert.equal(BOSS.shiny, 0.05);
});

test('bosses: só em região aberta; com duas juntas ocupadas não sai o terceiro; quem só abriu uma região vê o boss voltar nela', () => {
  const rng = criarRng(5);
  for (let i = 0; i < 10000; i++) {   // 10 mil sorteios diretos, com um boss já no mapa
    const abertas = TODAS.filter(() => rng() < 0.6), ja = TODAS[Math.floor(rng() * 7)], e = { bosses: [aparicao('a', ja, T0)], ultima: TODAS[Math.floor(rng() * 7)] }, b = sortearBoss(e, T0 + MIN, rng, { mapa: m, abertas, jogadores: [] });
    if (!b) continue; assert.ok(abertas.includes(b.regiao)); assert.notEqual(b.regiao, ja); if (abertas.length > 1) assert.notEqual(b.regiao, e.ultima);
  }
  const cheio = { bosses: [aparicao('a', 'campo', T0), aparicao('b', 'lago', T0)] }; assert.equal(sortearBoss(cheio, T0 + MIN, rng, { mapa: m, abertas: TODAS, jogadores: [] }), null);
  assert.ok(sortearBoss(cheio, T0 + 16 * MIN, rng, { mapa: m, abertas: TODAS, jogadores: [] }), 'depois dos 15 minutos abre vaga');
  cheio.bosses[0].lutaAte = T0 + 30 * MIN; cheio.bosses[1].lutaAte = T0 + 30 * MIN; assert.equal(sortearBoss(cheio, T0 + 16 * MIN, rng, { mapa: m, abertas: TODAS, jogadores: [] }), null, 'boss em luta ainda ocupa a vaga');
  assert.equal(sortearBoss({ bosses: [], ultima: 'campo' }, T0, rng, { mapa: m, abertas: [], jogadores: [] }), null);
  assert.equal(sortearBoss({ bosses: [], ultima: 'campo' }, T0, rng, { mapa: m, abertas: ['campo'], jogadores: [] }).regiao, 'campo');
  assert.equal(sortearBoss({ bosses: [aparicao('a', 'campo', T0)], ultima: 'campo' }, T0, rng, { mapa: m, abertas: ['campo'], jogadores: [] }), null);
  const e = {}; passoBosses(e, T0, rng, { mapa: m, abertas: TODAS, jogadores: [] }); assert.ok(e.proximo > T0 && e.proximo <= T0 + 6 * MIN); assert.equal(e.bosses.length, 0);
  passoBosses(e, T0 + 30 * DIA, rng, { mapa: m, abertas: TODAS, jogadores: [] }); assert.equal(e.bosses.length, 0, 'quem volta depois de um mês não encontra uma fila de bosses'); assert.ok(e.proximo > T0 + 30 * DIA + 2 * MIN - 1 && e.proximo <= T0 + 30 * DIA + 6 * MIN);
  passoBosses(e, T0 + 30 * DIA + 7 * MIN, rng, { mapa: m, abertas: TODAS, jogadores: [] }); assert.equal(e.bosses.length, 1, 'o próximo sai de 2 a 6 minutos depois');
});

test('drops de boss: chances conferidas em 40 mil sorteios; fora do prêmio completo, só ouro', () => {
  const rng = criarRng(77), N = 40000, c = { pedra: 0, raro: 0, soberana: 0, supremo: 0, ovo: 0 };
  for (let i = 0; i < N; i++) {
    const r = sortearPremioBoss(rng, { lv: 20, el: 'fogo', shiny: false }, { completo: true, garantida: false });
    assert.equal(r.caixotas, Math.round(CAIXOTAS_POR_VITORIA(20, true) * BOSS.moedas)); assert.equal(r.itens.caixa_arcana, 1);
    if (r.itens.pedra_fogo) c.pedra++; if (r.itens.pergaminho_elemental) c.raro++; if (r.itens.caixa_soberana) c.soberana++; if (r.itens.pergaminho_supremo) c.supremo++; if (r.ovo) c.ovo++;
    for (const k in r.itens) assert.ok(ITENS[k], k); assert.equal(r.soberana, !!r.itens.caixa_soberana);
  }
  const perto = (n, p, nome) => assert.ok(Math.abs(n / N - p) < 4 * Math.sqrt(p * (1 - p) / N) + 0.001, `${nome}: ${(n / N * 100).toFixed(2)}% (esperado ${p * 100}%)`);
  perto(c.pedra, 0.15, 'pedra'); perto(c.raro, 0.25, 'pergaminho raro'); perto(c.soberana, 0.08, 'Pilha de Ouro'); perto(c.supremo, 0.03, 'pergaminho supremo'); perto(c.ovo, 0.05, 'ovo');   // 1.21: com a captura do boss, o ovo e as moedas diminuíram
  assert.equal(sortearPremioBoss(rng, { lv: 20, el: 'agua', shiny: true }, { completo: true }).caixotas, Math.round(CAIXOTAS_POR_VITORIA(20, true) * BOSS.moedas) * 2, 'shiny paga o dobro');
  assert.ok(sortearPremioBoss(rng, { lv: 20, el: 'ar', shiny: false }, { completo: true, garantida: true }).itens.caixa_soberana);
  const magro = sortearPremioBoss(rng, { lv: 20, el: 'ar', shiny: false }, { completo: false, garantida: true }); assert.deepEqual(magro.itens, {}); assert.equal(magro.ovo, false); assert.equal(magro.caixotas, Math.round(CAIXOTAS_POR_VITORIA(20, true) * BOSS.moedas));
});

test('boss na sessão: emblema só na primeira vitória da região; prêmio completo só nos 3 primeiros do dia; no dia seguinte volta', () => {
  const { s, rel } = sessao(), regs = ['campo', 'bosque', 'lago', 'campo', 'pedreira'], fins = [];
  for (const r of regs) { const antes = s.j.caixotas, itens = JSON.stringify(s.j.itens), v = vencer(s, rel, r); fins.push(v.fim); v.ganhou = s.j.caixotas - antes; assert.ok(v.ganhou >= CAIXOTAS_POR_VITORIA(7, true) * BOSS.moedas); if (fins.length > 3) assert.equal(JSON.stringify(s.j.itens), itens, 'do 4º em diante não cai item'); else assert.ok(s.j.itens.caixa_arcana >= fins.length); }
  assert.deepEqual(fins.map(f => f.boss.completo), [true, true, true, false, false]);
  assert.deepEqual(fins.map(f => f.boss.emblema), ['campo', 'bosque', 'lago', null, 'pedreira'], 'o emblema vem na primeira vitória da região, mesmo fora do prêmio completo');
  assert.deepEqual(Object.keys(s.j.emblemas).sort(), ['bosque', 'campo', 'lago', 'pedreira']); assert.equal(s.j.bossDia.n, 5); assert.equal(s.j.cont.chefes, 5);
  rel.t += DIA; const amanha = vencer(s, rel, 'campo'); assert.equal(amanha.fim.boss.completo, true); assert.equal(amanha.fim.boss.emblema, null); assert.equal(s.j.bossDia.n, 1);
  for (const r of ['vulcao', 'pico', 'ruinas']) vencer(s, rel, r);
  assert.equal(Object.keys(s.j.emblemas).length, 7); assert.ok(s.j.conquistas.emblemas, 'os sete emblemas dão o título'); assert.equal(CONQUISTAS.emblemas.nome, 'Guardião das Sete Regiões');
});

test('boss na sessão: depois de 10 prêmios completos sem Pilha de Ouro, a próxima é garantida; boss prismático paga o dobro', () => {
  const { s, rel } = sessao(11); s.j.bossSemSoberana = 9; delete s.j.itens.caixa_soberana;
  let v = vencer(s, rel, 'campo'); const tinha = s.j.itens.caixa_soberana || 0;
  if (!tinha) { assert.equal(s.j.bossSemSoberana, 10); v = vencer(s, rel, 'bosque'); assert.equal(s.j.itens.caixa_soberana, 1, 'garantida'); }
  assert.equal(s.j.bossSemSoberana, 0);
  // fora do prêmio completo a garantia não anda nem é gasta
  s.j.bossSemSoberana = 10; s.j.bossDia = { dia: Math.floor(rel.t / DIA), n: 3 }; const antes = s.j.itens.caixa_soberana || 0; vencer(s, rel, 'lago'); assert.equal(s.j.itens.caixa_soberana || 0, antes); assert.equal(s.j.bossSemSoberana, 10);
  rel.t += DIA; let c = s.j.caixotas; vencer(s, rel, 'campo'); const comum = s.j.caixotas - c; c = s.j.caixotas; const sh = vencer(s, rel, 'bosque', { shiny: true }); assert.equal(s.j.caixotas - c, comum * 2); assert.ok(sh.fim.boss.shiny);
});

test('ovo de boss: choca depois de 10 vitórias, dá a forma 1, 10% de prismático, e a Yurzo nunca vem em ovo', () => {
  const { s, rel } = sessao(21); s.j.ovos = [{ id: 'o1', sp: 'drakim', vitorias: 0 }]; s.chamar('entrarRegiao', ['campo']);
  for (let i = 1; i <= 10; i++) {
    const f = s.chamar('selvagens', [1]).lista[0]; assert.ok(s.chamar('encontrar', [f.id]).ok); const r = lutar(s); assert.equal(r.fim.tipo, 'vitoria'); for (const c of s.j.time) c.hp = 9999;
    if (i < 10) { assert.equal(s.j.ovos[0].vitorias, i); assert.equal(r.fim.chocou, undefined); } else { assert.deepEqual(r.fim.chocou.map(o => o.sp), ['drakim']); assert.equal(s.j.ovos.length, 0); }
  }
  const filhote = [...s.j.time, ...s.j.armazem].find(c => c.sp === 'drakim'); assert.ok(filhote); assert.equal(filhote.est, 0); assert.equal(filhote.lv, 1); assert.ok(s.j.bestiario.drakim['0'] || s.j.bestiario.drakim['0s']);
  // derrota e fuga não contam
  s.j.ovos = [{ id: 'o2', sp: 'brotto', vitorias: 3 }]; const f = s.chamar('selvagens', [1]).lista[0]; s.chamar('encontrar', [f.id]); s.chamar('turno', [{ t: 'desistir' }]); assert.equal(s.j.ovos[0].vitorias, 3);
  // 10% de prismático, e ovo de Yurzo (gravação adulterada) some sem nascer nada
  let brilho = 0; const N = 6000, R = {}; for (let i = 0; i < N; i++) { s.j.ovos = [{ id: 'x', sp: 'gotal', vitorias: 9 }]; s.j.armazem.length = 0; s.j.time.length = 6 > s.j.time.length ? s.j.time.length : 6; const linhas = []; s.chocar(linhas, R); const novo = s.j.time.length > 3 ? s.j.time.pop() : s.j.armazem.pop(); assert.equal(novo.sp, 'gotal'); assert.equal(novo.est, 0); if (novo.shiny) brilho++; }
  assert.ok(Math.abs(brilho / N - 0.10) < 0.016, 'shiny do ovo: ' + brilho / N);
  s.j.ovos = [{ id: 'k', sp: 'key', vitorias: 9 }]; const n = s.j.time.length + s.j.armazem.length; s.chocar([], {}); assert.equal(s.j.ovos.length, 0); assert.equal(s.j.time.length + s.j.armazem.length, n);
  assert.ok(TODAS.every(r => BOSSES[r].every(b => b.sp !== 'key')));
  // o ovo só cai com prêmio completo e no máximo 3 guardados
  assert.equal(BOSS.ovo.vitorias, 10); assert.equal(BOSS.ovo.shiny, 0.10); assert.equal(BOSS.drops.ovo, 0.05);
});

test('boss: cada aparição tem id próprio e paga uma vez só, mesmo se o estado do mundo voltar atrás ou depois de recarregar', () => {
  const { s, rel } = sessao(31), id = 'bx-unico'; s.j.vivo.bosses.push(aparicao(id, 'campo', rel.t)); s.chamar('entrarRegiao', ['campo']);
  assert.ok(s.chamar('chefe', [id]).ok);
  const foto = () => JSON.stringify([s.j.caixotas, s.j.itens, s.j.emblemas, s.j.ovos.length, s.j.bossDia, s.j.bossSemSoberana, s.j.cont.chefes]);
  const antes = s.j.caixotas, r1 = lutar(s); assert.equal(r1.fim.tipo, 'vitoria'); assert.ok(s.j.caixotas > antes); assert.ok(s.j.pagas.includes('boss:' + id)); const pago = foto();
  assert.equal(s.chamar('turno', [{ t: 'hab', id: s.j.time[0].hab[0] }]).ok, false, 'repetir o último pedido não reabre a luta'); assert.equal(foto(), pago);
  // o estado do mundo volta atrás (cópia antiga): a aparição parece viva de novo, mas a conta lembra que já recebeu
  const b = s.j.vivo.bosses.find(q => q.id === id); b.morto = false; b.vida = null; assert.equal(s.chamar('chefe', [id]).ok, false); assert.equal(foto(), pago);
  // e mesmo que uma luta contra ela fosse aberta à força, a vitória não pagaria de novo
  for (const c of s.j.time) c.hp = 9999;
  s.abrir('npc', [Object.assign(criar('brotto', 7, { est: 1 }), { chefe: { vida: 1, forca: 1 } })], { nome: 'Boss', ia: 2, chefeSelvagem: id, boss: { id, regiao: 'campo', sp: 'brotto', lv: 7, shiny: false, cheia: 99 }, vida0: 99 });
  const r2 = lutar(s); assert.equal(r2.fim.tipo, 'vitoria'); const depois = JSON.parse(foto()), era = JSON.parse(pago);
  assert.deepEqual(depois.slice(0, 6), era.slice(0, 6), 'a segunda vitória sobre a mesma aparição não paga nada'); assert.equal(r2.fim.boss, undefined);
  // recarregar (queda de conexão): a sessão nova lê a gravação e recusa a mesma aparição
  const s3 = new Sessao(normalizar(JSON.parse(JSON.stringify(s.j))), criarRng(33), { agora: () => rel.t }); s3.chamar('entrarRegiao', ['campo']);
  assert.equal(s3.chamar('chefe', [id]).ok, false); assert.equal(s3.chamar('mundoVivo', [10, 10]).bosses.length, 0);
  // outra aparição, outro id, outro pagamento
  s.j.vivo.bosses.push(aparicao('bx-outro', 'campo', rel.t)); assert.ok(s.chamar('chefe', ['bx-outro']).ok); const c = s.j.caixotas; assert.equal(lutar(s).fim.tipo, 'vitoria'); assert.ok(s.j.caixotas > c);
  assert.equal(new Set(s.j.pagas).size, s.j.pagas.length);
});

test('boss: se o tempo acabar durante a luta, ela vai até o fim e paga; depois disso o boss foi embora', () => {
  const { s, rel } = sessao(41); s.j.vivo.bosses.push(aparicao('bx-t', 'campo', rel.t), aparicao('bx-u', 'bosque', rel.t)); s.chamar('entrarRegiao', ['campo']);
  rel.t += 14 * MIN; assert.ok(s.chamar('chefe', ['bx-t']).ok); rel.t += 5 * MIN;   // os 15 minutos acabaram no meio da luta
  assert.equal(s.chamar('mundoVivo', [10, 10]).bosses.length, 0, 'já não aparece no mapa'); assert.ok(bossAtivo(s.j.vivo.bosses[0], rel.t) && !bossVisivel(s.j.vivo.bosses[0], rel.t));
  const c = s.j.caixotas, r = lutar(s); assert.equal(r.fim.tipo, 'vitoria'); assert.ok(s.j.caixotas > c); assert.equal(r.fim.boss.emblema, 'campo');
  s.chamar('entrarRegiao', ['bosque']); assert.equal(s.chamar('chefe', ['bx-u']).ok, false, 'quem não começou a luta a tempo perdeu o boss');
  // dano de quem perdeu ou desistiu fica na aparição
  s.j.vivo.bosses.push(aparicao('bx-v', 'bosque', rel.t)); const a = s.chamar('chefe', ['bx-v']), cheia = a.estado ? 0 : s.b.s.lados[1].time[0].hp; s.chamar('turno', [{ t: 'hab', id: s.b.s.lados[0].time[s.b.s.lados[0].ativo].hab[0] }]);
  if (s.b) { const f = s.chamar('turno', [{ t: 'desistir' }]).fim; assert.ok(f.vidaBoss < cheia && f.vidaBoss > 0); for (const x of s.j.time) x.hp = 9999; assert.ok(s.chamar('chefe', ['bx-v']).ok); assert.equal(s.b.s.lados[1].time[0].hp, f.vidaBoss); }
});

test('mundo vivo na sessão: o mapa só sabe a região do boss; baú do dia abre uma vez, só na região; mercador vende um de cada', () => {
  const { s, rel } = sessao(51), dia = Math.floor(rel.t / DIA); s.j.vivo = {};
  let v = s.chamar('mundoVivo', [80, 90]); assert.ok(v.ok); assert.equal(v.bosses.length, 0); rel.t += 7 * MIN; v = s.chamar('mundoVivo', [80, 90]); assert.equal(v.bosses.length, 1);
  const b = v.bosses[0]; assert.equal(b.x, undefined, 'fora da região do boss não vem a posição'); assert.ok(b.regiao && b.nome && b.id); s.chamar('entrarRegiao', [b.regiao]); v = s.chamar('mundoVivo', [80, 90]); assert.ok(v.bosses[0].x > 0);
  assert.deepEqual(v.emAlta, emAlta(dia, 'solo', v.periodo)); assert.ok([0, 1, 2].includes(v.periodo));
  const baus = bausDoDia(m, dia, 'solo'), bau = baus[0]; s.chamar('entrarRegiao', ['vila']); assert.equal(s.chamar('abrirBau', [bau.id]).ok, false); s.chamar('entrarRegiao', [bau.regiao]);
  assert.ok(s.chamar('mundoVivo', []).baus.some(x => x.id === bau.id && !x.aberto)); const c = s.j.caixotas, r = s.chamar('abrirBau', [bau.id]); assert.ok(r.ok && r.doDia); assert.equal(s.j.caixotas, c + bau.caixotas + (r.diarias || []).reduce((a, d) => a + d.premio, 0));   // 1.19: a tarefa do dia "abra um baú" pode pagar junto
 
  assert.equal(s.chamar('abrirBau', [bau.id]).ok, false); assert.ok(s.chamar('mundoVivo', []).baus.find(x => x.id === bau.id).aberto); assert.equal(s.chamar('abrirBau', ['bd1_0']).ok, false); assert.equal(Object.keys(s.j.baus).length, 0, 'não mistura com os baús únicos');
  rel.t += DIA; assert.equal(s.chamar('abrirBau', [bau.id]).ok, false, 'baú de ontem não existe mais');
  // mercador viajante
  const ev = eventosDoDia(m, dia + 1, 'solo').find(e => e.tipo === 'mercador') || eventosDoDia(m, dia + 2, 'solo').find(e => e.tipo === 'mercador'); rel.t = ev.de + MIN; s.j.caixotas = 5000; s.chamar('entrarRegiao', ['vila']);
  assert.equal(s.chamar('comprarDoMercador', [0]).ok, false, 'só na região dele'); s.chamar('entrarRegiao', [ev.regiao]); const visto = s.chamar('mundoVivo', []).eventos.find(e => e.id === ev.id); assert.equal(visto.ofertas.length, 3);
  const tinha = s.j.itens[ev.ofertas[0].item] || 0, comp = s.chamar('comprarDoMercador', [0]); assert.ok(comp.ok, comp.motivo); assert.equal(s.j.caixotas, 5000 - ev.ofertas[0].preco); assert.equal(s.j.itens[ev.ofertas[0].item], tinha + 1);
  assert.equal(s.chamar('comprarDoMercador', [0]).ok, false, 'um de cada'); assert.equal(s.chamar('comprarDoMercador', [9]).ok, false); s.j.caixotas = 1; assert.equal(s.chamar('comprarDoMercador', [1]).ok, false);
  rel.t = ev.ate + MIN; s.j.caixotas = 5000; assert.equal(s.chamar('comprarDoMercador', [1]).ok, false, 'ele já foi embora');
});

test('selvagens: a espécie em alta aparece 3 vezes mais; no enxame ela toma conta; no evento, prismático a 3%; jeitos e grupos vêm na ficha', () => {
  const dia = Math.floor(T0 / DIA) + 3, evs = eventosDoDia(m, dia, 'solo');
  const conta = (t, regiao, N = 1500) => { const s = new Sessao(novoJogador(), criarRng(t % 1000 + 7), { agora: () => t }); forte(s); s.j.vencidos = { taiany: 1, guilherme: 1, vitoria: 1 }; s.chamar('entrarRegiao', [regiao]); const o = { n: 0, shiny: 0, sp: {}, jeitos: new Set(), grupos: 0 }; for (let i = 0; i < N; i++) for (const f of s.chamar('selvagens', [8]).lista) { if (!f.grupo || f.grupo === f.id) { o.n++; o.sp[f.sp] = (o.sp[f.sp] || 0) + 1; } if (f.shiny) o.shiny++; o.jeitos.add(f.jeito); if (f.grupo && f.grupo !== f.id) { o.grupos++; assert.equal(f.jeito, 'grupo'); } assert.ok(f.jeito === 'normal' || JEITO_DE[f.sp] === f.jeito); o.total = (o.total || 0) + 1; } return o; };
  // em alta: compara com a tabela da região (de dia, para não entrar o peso da noite)
  let t = dia * DIA; while (ehNoite(horaDoJogo(t)) || evs.some(e => t >= e.de - MIN && t < e.ate + MIN)) t += MIN;   // um momento de dia e sem evento
  const regiao = 'campo', per = periodoDoJogo(t), alta = emAlta(dia, 'solo', per)[regiao], tab = ENCONTROS[regiao].filter(e => ESPECIES[e[0]].periodo === per), w = tab.find(e => e[0] === alta)[1], soma = tab.reduce((a, e) => a + e[1], 0);
  const o = conta(t, regiao), esperado = 3 * w / (soma + 2 * w), base = w / soma;
  assert.ok(Math.abs(o.sp[alta] / o.n - esperado) < 0.03, `em alta ${alta}: ${(o.sp[alta] / o.n).toFixed(3)} (esperado ${esperado.toFixed(3)}, sem alta ${base.toFixed(3)})`); assert.ok(o.sp[alta] / o.n > base * 1.6);
  for (const sp in o.sp) assert.equal(ESPECIES[sp].periodo, per, sp + ' apareceu fora do período dele'); assert.ok(Object.keys(o.sp).length >= 4);
  assert.ok(Math.abs(o.shiny / o.total - 0.01) < 0.006, 'shiny normal: ' + o.shiny / o.total); assert.ok(o.grupos > 100); assert.ok(o.jeitos.has('normal') && o.jeitos.has('grupo') && o.jeitos.has('foge'));
  assert.deepEqual([...new Set(Object.values(JEITO_DE))].sort(), ['dorme', 'foge', 'grupo', 'persegue']); for (const sp in JEITO_DE) assert.ok(ESPECIES[sp], sp);
  // enxame
  let en = null; for (let d = dia; !en; d++) en = eventosDoDia(m, d, 'solo').find(e => e.tipo === 'enxame');
  const x = conta(en.de + MIN, en.regiao, 600); assert.ok(x.sp[en.sp] / x.n > 0.68, 'enxame de ' + en.sp + ': ' + x.sp[en.sp] / x.n);
  // dez minutos de prismático a 3%
  let br = null; for (let d = dia; !br; d++) br = eventosDoDia(m, d, 'solo').find(e => e.tipo === 'shiny');
  const y = conta(br.de + MIN, 'campo', 2500); assert.ok(Math.abs(y.shiny / y.total - 0.03) < 0.008, 'shiny no evento: ' + y.shiny / y.total); assert.equal(br.ate - br.de, 10 * MIN);
});

test('conta antiga: ganha os campos da fase 5 sem perder nada; gravação local v3 sobe para v4', () => {
  const velha = { time: [criar('lumis', 12)], armazem: [criar('gotal', 5, { shiny: true })], caixotas: 777, itens: { caixa_comum: 3, pocao: 2 }, pagas: ['b1'], bestiario: { lumis: { 0: 1 }, gotal: { '0s': 1 } }, vistos: { brotto: 1 }, vencidos: { taiany: 2 }, baus: { b_campo1: 1 }, chefes: { c_campo: 20000 }, descobertas: { campo: 1 }, conquistas: { primeiro: 1 }, cont: { vitorias: 9, chefes: 1 }, passagem: 0, cavaleiro: 0, historico: [], mapa: 'ilha1', sala: null };
  const antes = JSON.parse(JSON.stringify(velha)), j = normalizar(JSON.parse(JSON.stringify(velha)));
  const jv = semIdentidade(j); for (const k in antes) assert.deepEqual(jv[k], antes[k], k + ' mudou');
  assert.deepEqual([j.emblemas, j.ovos, j.bossDia, j.bossSemSoberana, j.bausDia, j.mercador, j.vivo], [{}, [], null, 0, null, null, null]);
  const s = new Sessao(j, criarRng(1), { agora: () => T0 }); s.chamar('entrarRegiao', ['campo']); assert.ok(s.chamar('mundoVivo', [80, 90]).ok); assert.equal(s.j.cont.chefes, 1); assert.deepEqual(s.j.chefes, { c_campo: 20000 }, 'o registro antigo de chefes fica guardado');
  assert.ok(VERSAO >= 4); let d = { v: 3, jogador: JSON.parse(JSON.stringify(velha)), eu: { x: 1, y: 2 } }; while (d.v < VERSAO) d = MIGRA[d.v](d); assert.equal(d.v, VERSAO); assert.deepEqual(d.jogador.emblemas, {}); assert.equal(d.jogador.caixotas, 777); assert.deepEqual(d.eu, { x: 1, y: 2 });
  d = { v: 1, jogador: { time: [criar('lumis', 3)], armazem: [], caixotas: 5, itens: {}, pagas: [], bestiario: {} } }; while (d.v < VERSAO) d = MIGRA[d.v](d); assert.equal(d.v, VERSAO); assert.deepEqual(d.jogador.ovos, []); assert.equal(d.jogador.caixotas, 5);
});
