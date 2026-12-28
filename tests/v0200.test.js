// 0.20.0: a loja de rua nas duas cidades, o ausente, o companheiro solto e o botão que desiste nas janelas.
import test from 'node:test'; import assert from 'node:assert/strict';
import { subir, armar } from './_servidor.js'; import { VAGAS } from '../content/tenda.js'; import { MORADORES } from '../content/moradores.js'; import { naoCabeTenda } from '../engine/tenda.js'; import { CHAO, CASAS_LARGAS, ehSolido } from '../engine/mundo.js'; import { mundoPadrao } from '../engine/sessao.js'; import { MAPAS } from '../content/regioes.js';
import { BANCA } from '../content/regras.js'; import { criar } from '../engine/criatura.js'; import { PASSEIO } from '../content/caminhos.js';
const espera = ms => new Promise(ok => setTimeout(ok, ms)), LUGAR = { ilha1: null, ilha2: null };
for (const id of ['ilha1', 'ilha2']) LUGAR[id] = { m: mundoPadrao(id), livres: VAGAS[id] };
const ficar = async (c, id, [x, y]) => { c.ws.send(JSON.stringify({ t: 'pos', x: x * 16 + 8, y: y * 16 + 10, dir: 0, and: false, reg: MAPAS[id].cidade, sala: null })); await espera(40); };

test('as vagas: ao redor da rua, uma longe da outra, sem tampar porta, farol, morador nem o caminho deles', () => {
  for (const id of ['ilha1', 'ilha2']) { const { m, livres } = LUGAR[id], gente = MORADORES.filter(q => (q.mapa || 'ilha1') === id); assert.ok(livres.length >= 16);
    livres.forEach(([x, y], i) => { assert.equal(naoCabeTenda(m, x * 16 + 8, y * 16 + 10), null, `${id} ${x},${y}`); for (const p of m.portas) assert.ok(Math.hypot(p.x - x - .5, p.y - y) >= 4); for (const n of m.npcs) assert.ok(Math.hypot(n.x - x - .5, n.y - y) >= 3.5); for (const [a, b] of livres.slice(i + 1)) assert.ok(Math.hypot(a - x, b - y) >= 4);
      for (const q of gente) for (const r of q.rotina) assert.ok(Math.hypot(r.em[0] - x - .5, r.em[1] - y) >= r.anda + 2.5, q.id); for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) assert.ok(!/^rua/.test(CHAO[m.chao[(y + j) * m.w + x + k]]), 'a rua fica livre'); }); }
});
test('a trava das casas acompanha o desenho, sem fechar a porta', () => { const m = mundoPadrao('ilha1'); for (const e of m.estruturas.filter(q => CASAS_LARGAS.has(q.tipo))) { for (let y = e.y; y < e.y + e.h; y++) assert.ok(ehSolido(m, e.x - 1, y) && ehSolido(m, e.x + e.w, y)); const p = m.portas.find(q => q.id === e.id); assert.ok(!ehSolido(m, Math.floor(p.x), Math.floor(p.y))); } });
for (const id of ['ilha1', 'ilha2']) test('loja de rua, dois jogadores: ' + id, async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'), ia = a.conta.id, sa = S.s.hub.sessao(ia), sb = S.s.hub.sessao(b.conta.id); armar(S, ia, 'mulbi', 'quibo', 'trizo'); armar(S, b.conta.id, 'trizo'); for (const s of [sa, sb]) s.j.mapa = id; sb.j.caixotas = 1000;
    const lugar = LUGAR[id].livres[Math.floor(LUGAR[id].livres.length / 2)]; await ficar(a.c, id, lugar); await ficar(b.c, id, [lugar[0] + 1, lugar[1] + 2]); const bicho = sa.j.time[1], outro = sa.j.time[2];
    assert.match((await a.c.pede('tenda.abrir')).motivo, /pelo menos uma/); for (const p of [0, -1, 1.5, '9', BANCA.precoMax + 1]) assert.ok(!(await a.c.pede('tenda.por', { que: bicho.id, preco: p })).ok); assert.ok(!(await a.c.pede('tenda.por', { que: sb.j.time[0].id, preco: 5 })).ok, 'criatura de outro não');
    bicho.fav = 1; assert.match((await a.c.pede('tenda.por', { que: bicho.id, preco: 400 })).motivo, /favorito/); delete bicho.fav; const p1 = await a.c.pede('tenda.por', { que: bicho.id, preco: 400 }); assert.ok(p1.ok, p1.motivo); assert.match((await a.c.pede('tenda.por', { que: bicho.id, preco: 9 })).motivo, /já está/);
    assert.ok(!(await b.c.pede('tenda.ver', { id: ia })).ok, 'fechada, ninguém compra'); const ab = await a.c.pede('tenda.abrir'); assert.ok(ab.ok, ab.motivo); assert.equal(ab.aberta, true); await espera(60);
    const pos = b.c.avisos.filter(q => q.t === 'pos' && q.id === ia && q.tenda).pop(); assert.equal(pos.tenda.n, 1); assert.equal(pos.tenda.b[0].sp, 'mulbi' === bicho.sp ? 'mulbi' : bicho.sp);
    const v = await b.c.pede('tenda.ver', { id: ia }); assert.ok(v.ok, v.motivo); assert.equal(v.lista.length, 1); assert.ok(!(await a.c.pede('tenda.comprar', { dono: ia, id: v.lista[0].id })).ok, 'nem de si mesmo');
    await ficar(b.c, id, [lugar[0] + 14, lugar[1]]); assert.match((await b.c.pede('tenda.comprar', { dono: ia, id: v.lista[0].id })).motivo, /perto/); await ficar(b.c, id, [lugar[0] + 1, lugar[1] + 2]);
    const oa = sa.j.caixotas, c = await b.c.pede('tenda.comprar', { dono: ia, id: v.lista[0].id }); assert.ok(c.ok, c.motivo); assert.equal(sb.j.caixotas, 600); assert.equal(sa.j.caixotas, oa + 380); assert.ok(sb.j.time.some(m => m.id === bicho.id) && !sa.j.time.some(m => m.id === bicho.id)); assert.equal((await a.c.aviso('banca.vendeu')).tenda, true);
    assert.ok(!(await b.c.pede('tenda.comprar', { dono: ia, id: v.lista[0].id })).ok, 'não vende duas vezes'); assert.equal((await a.c.pede('tenda.minha')).aberta, false, 'vendeu tudo, fechou');
    // andou, fechou; o que estava à venda continua guardado, e não aparece no balcão do Lázaro
    assert.ok((await a.c.pede('tenda.por', { que: outro.id, preco: 50 })).ok); assert.ok((await a.c.pede('tenda.abrir')).ok); await ficar(a.c, id, [lugar[0] + 4, lugar[1]]); const m = await a.c.pede('tenda.minha'); assert.equal(m.aberta, false); assert.equal(m.minhas.length, 1); await a.c.aviso('tenda.fechou');
    for (const s of [sa, sb]) s.j.sala = 'mercadao'; assert.equal((await b.c.pede('banca.ver')).lista.length, 0); assert.ok(!(await b.c.pede('banca.comprar', { id: m.minhas[0].id })).ok); assert.match((await a.c.pede('tenda.abrir')).motivo, /rua/); for (const s of [sa, sb]) s.j.sala = null;
    // nove lugares, nem um a mais; e quem sai do jogo leva a loja
    for (let i = 0; i < 9; i++) sa.j.armazem.push(criar('quibo', 5)); for (let i = 0; i < 8; i++) assert.ok((await a.c.pede('tenda.por', { que: sa.j.armazem[i].id, preco: 10 })).ok); assert.match((await a.c.pede('tenda.por', { que: sa.j.armazem[8].id, preco: 10 })).motivo, /Cabem 9/);
    assert.match((await a.c.pede('tenda.abrir')).motivo, /vagas/); await ficar(a.c, id, lugar); assert.ok((await a.c.pede('tenda.abrir')).ok); { const [p] = sb.j.time; assert.ok((await b.c.pede('tenda.por', { que: p.id, preco: 5 })).ok); assert.match((await b.c.pede('tenda.abrir')).motivo, /vaga/); } assert.equal((await b.c.pede('tenda.ver', { id: ia })).lista.length, 9); await a.c.fecha(); assert.match((await b.c.pede('tenda.ver', { id: ia })).motivo, /fechou/);
  } finally { await S.fim(); }
});
test('ausente: o servidor repassa, e quem está andando nunca aparece cochilando', async () => {
  const S = await subir(); try { const a = await S.conta('ana'), b = await S.conta('beto'), manda = async o => { b.c.avisos.length = 0; a.c.ws.send(JSON.stringify({ t: 'pos', x: 2600, y: 2500, dir: 0, reg: 'vila', sala: null, ...o })); return b.c.aviso('pos'); }; await ficar(b.c, 'ilha1', [162, 156]);
    assert.equal((await manda({ and: false, aw: true })).aw, true); assert.equal((await manda({ and: true, aw: true, x: 2610 })).aw, undefined); assert.equal((await manda({ and: false, aw: 'sim', x: 2620 })).aw, undefined); } finally { await S.fim(); }
});
test('o companheiro anda mais longe, passeia com o dono parado, nunca atravessa parede e volta quando ele anda', async () => {
  const { novoSeguidor, passoSeguidor } = await import('../client/mundo/rastros.js'); const s = novoSeguidor(), eu = { x: 500, y: 500 }, livre = (x, y) => x > 470; let longe = 0, andou = 0;
  for (let i = 0; i < 60; i++) { eu.x += 1.1; passoSeguidor(s, eu, 1 / 60, livre); } assert.ok(Math.abs(Math.hypot(s.x - eu.x, s.y - eu.y) - PASSEIO.longe) < 6); const px = s.x;
  for (let i = 0; i < 60 * 60; i++) { passoSeguidor(s, eu, 1 / 60, livre, 'curioso'); assert.ok(livre(s.x, s.y)); longe = Math.max(longe, Math.hypot(s.x - eu.x, s.y - eu.y)); if (s.anda) andou++; } assert.ok(andou > 300 && longe < PASSEIO.raio[1] + 3, `${andou} ${longe}`);
  for (let i = 0; i < 150; i++) { eu.x += 1.1; passoSeguidor(s, eu, 1 / 60, livre); } assert.ok(Math.hypot(s.x - eu.x, s.y - eu.y) < PASSEIO.longe + 8);
  for (let i = 0; i < 300; i++) passoSeguidor(s, eu, 1 / 60, livre, null, true); assert.equal(s.anda, false, 'o dono cochila, ele descansa');
});
test('recados e ofertas: esperam quem está fora, o sim vira preço combinado e o negócio fecha mesmo sem o dono no jogo', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'), c = await S.conta('caio'), ia = a.conta.id, ib = b.conta.id, sa = S.s.hub.sessao(ia), sb = S.s.hub.sessao(ib); armar(S, ia, 'mulbi', 'quibo'); armar(S, ib, 'trizo'); sb.j.caixotas = 1000; const bicho = sa.j.time[1], ouro = sa.j.caixotas;
    assert.ok((await a.c.pede('tenda.por', { que: bicho.id, preco: 400 })).ok); await a.c.jogo('lider', sa.j.time[0].id); await a.c.fecha();
    const v = await b.c.pede('tenda.vitrine', { id: ia }); assert.ok(v.ok, v.motivo); const id = v.lista[0].id; assert.ok(!(await b.c.pede('tenda.comprar', { dono: ia, id })).ok, 'de longe não se compra'); for (const x of [0, -3, 2.5, 'x', null]) assert.ok(!(await b.c.pede('tenda.propor', { dono: ia, id, valor: x })).ok);
    assert.ok((await b.c.pede('tenda.propor', { dono: ia, id, valor: 100 })).ok); assert.ok((await b.c.pede('tenda.propor', { dono: ia, id, valor: 300, texto: 'aceita?' })).ok); assert.ok((await b.c.pede('tenda.propor', { dono: ia, texto: 'oi' })).ok); assert.ok(!(await b.c.pede('tenda.propor', { dono: ib, texto: 'eu' })).ok);
    const w = await S.ligar(a.token); assert.equal((await w.aviso('tenda.recado')).n, 2); const l = (await w.pede('tenda.recados')).lista; assert.equal(l.length, 2, 'a oferta nova troca a velha'); assert.equal(l[1].valor, 300); assert.equal(l[1].texto, 'aceita?'); assert.equal((await w.pede('tenda.recados')).lista.length, 2, 'ler não apaga');
    assert.ok(!(await c.c.pede('tenda.responder', { id: l[1].id, aceitar: true })).ok, 'só o dono responde'); assert.ok((await w.pede('tenda.responder', { id: l[1].id, aceitar: true })).ok); assert.ok(!(await w.pede('tenda.responder', { id: l[1].id, aceitar: true })).ok); await w.fecha();
    const r = (await b.c.pede('tenda.recados')).lista[0]; assert.equal(r.tipo, 'aceita'); assert.ok(!(await c.c.pede('tenda.buscar', { id: r.id })).ok); const q = await b.c.pede('tenda.buscar', { id: r.id }); assert.ok(q.ok, q.motivo); assert.equal(sb.j.caixotas, 700); assert.ok(sb.j.time.some(m => m.id === bicho.id)); assert.ok(!(await b.c.pede('tenda.buscar', { id: r.id })).ok);
    const j = S.s.contas.jogador({ id: ia }); assert.equal(j.caixotas, ouro + 285); assert.ok(!j.time.some(m => m.id === bicho.id)); assert.ok(!(await b.c.pede('tenda.vitrine', { id: ia })).ok, 'loja vazia');
  } finally { await S.fim(); }
});
