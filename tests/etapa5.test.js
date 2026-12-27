// Etapa 5: a raid do Altar (uma vida só, um dono só, um mês), a loja só de aparência, os gestos, a banca do assinante e as contas antigas.
import test from 'node:test'; import assert from 'node:assert/strict';
import { abrirBanco } from '../server/db.js'; import { criarServidor } from '../server/servidor.js'; import { criarRng } from '../engine/rng.js'; import { PROTOCOLO } from '../content/versao.js';
import { criar, atributos } from '../engine/criatura.js'; import { Sessao } from '../engine/sessao.js'; import { novoJogador, normalizar } from '../engine/jogador.js';
import { ASTROS, RAID, IDS_ASTROS } from '../content/astros.js'; import { ESPECIES, ehCelestial } from '../content/especies.js'; import { HABILIDADES, PRISMAS } from '../content/habilidades.js'; import { VITRINE, GESTOS, MANTOS, TECIDOS, vestirDaLoja } from '../content/vitrine.js';
import { raidNoRelogio, passoRaid, entrarNaRaid, ferir, podeApontar, receberAstro, devolverAstros } from '../engine/raid.js'; import { venderCriatura } from '../engine/comercio.js'; import { VISTAS_DADOS } from '../client/sprites/vistas-dados.js'; import { MOBILIA } from '../content/casa.js';
const SENHA = 'senha-de-teste-123';   // só para estes testes, contra um servidor local em memória
async function subir(o = {}) {
  let t = 1.8e12; const db = abrirBanco(), s = criarServidor({ db, rng: criarRng(42), agora: () => t, html: () => '<!DOCTYPE html><title>Lumorya</title>', ...o });
  await new Promise(ok => s.http.listen(0, '127.0.0.1', ok)); const base = 'http://127.0.0.1:' + s.http.address().port;
  const api = async (rota, corpo, token) => { const r = await fetch(base + rota, { method: corpo ? 'POST' : 'GET', headers: { ...(corpo ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: corpo && JSON.stringify(corpo) }); return { status: r.status, cab: r.headers, ...(await r.json().catch(() => ({}))) }; };
  // cliente de teste: pedidos numerados e fila de avisos
  const ligar = async token => {
    const ws = new WebSocket(base.replace('http', 'ws') + '/ws'), espera = new Map(), avisos = [], ouvintes = []; let n = 0;
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.n && espera.has(m.n)) { espera.get(m.n)(m); espera.delete(m.n); } else { avisos.push(m); for (const o of ouvintes.splice(0)) o(); } };
    await new Promise((ok, erro) => { ws.onopen = ok; ws.onerror = erro; });
    const aviso = async (tipo, ms = 2000) => { const fim = Date.now() + ms; for (;;) { const i = avisos.findIndex(a => a.t === tipo); if (i >= 0) return avisos.splice(i, 1)[0]; if (Date.now() > fim) throw new Error('aviso ' + tipo + ' não chegou; fila: ' + avisos.map(a => a.t)); await new Promise(ok => { ouvintes.push(ok); setTimeout(ok, 50); }); } };
    ws.send(JSON.stringify({ t: 'entrar', token, protocolo: PROTOCOLO })); const bv = await aviso('bemvindo');
    const pede = (tipo, o = {}) => new Promise(ok => { const k = ++n; espera.set(k, m => ok(m.r ? { ...m.r, estado: m.estado } : m)); ws.send(JSON.stringify({ n: k, t: tipo, ...o })); });
    return { ws, bv, pede, aviso, avisos, jogo: (metodo, ...args) => pede('jogo', { metodo, args }), fecha: async () => { await new Promise(ok => { ws.onclose = ok; ws.close(); }); await new Promise(ok => setTimeout(ok, 60)); } };
  };
  const conta = async nome => { const r = await api('/api/conta', { login: nome, senha: SENHA, apelido: nome[0].toUpperCase() + nome.slice(1) }); return { ...r, c: await ligar(r.token) }; };
  return { s, db, base, api, ligar, conta, avanca: ms => { t += ms; }, fim: async () => { await s.fechar(); db.fechar(); } };
}
const armar = (S, id, ...sps) => { const j = S.s.hub.sessao(id).j; for (const sp of sps) { const m = criar(sp, 30, { est: 2 }); j.time.push(m); } };

const HORA = 3600000, DIA = 24 * HORA, MEIO_DIA = Date.UTC(2027, 0, 15, 15);   // 12h de Brasília
const forte = (rng = criarRng(5), o = {}) => { let t = MEIO_DIA + 60000; const s = new Sessao(normalizar({ ...novoJogador(), time: ['quibo', 'ogalu', 'vizu'].map(sp => criar(sp, 60, { est: 2 })) }), rng, { agora: () => t, ...o }); s.j.time.forEach((m, i) => { m.id = 'c' + i; }); s.j.lumeiro.lv = 60; s.j.mapa = 'ilha2'; s.j.sala = null; s.regiao = 'altar'; s.pos = [RAID.lugar[0], RAID.lugar[1]]; s.avanca = ms => { t += ms; }; return s; };

test('celestiais: três, um de cada luz diferente, sem poder extra, com desenho e golpes; não entram em Prisma, caça nem venda', () => {
  assert.equal(ASTROS.length, 3); assert.equal(new Set(ASTROS.map(a => a.luz)).size, 3); const soma = c => { const a = atributos(criar(c, 60)); return a.hp + a.atk + a.def + a.spd; }, lend = Object.keys(ESPECIES).filter(k => ESPECIES[k].raridade === 'lendario').map(soma);
  for (const a of ASTROS) { assert.ok(ehCelestial(a.id)); assert.ok(VISTAS_DADOS[a.id + ':0']); for (let k = 0; k < 4; k++) assert.ok(HABILIDADES[`${a.id}_${k}`]); assert.ok(soma(a.id) <= Math.max(...lend) * 1.02, `${a.id} ${soma(a.id)} de ${Math.max(...lend)}`); assert.equal(criar(a.id, 60).hab.length, 4); }
  assert.ok(!JSON.stringify(PRISMAS).match(new RegExp(IDS_ASTROS.join('|'))));
});
test('raid: abre às 12h, 18h e 21h de Brasília, dura 25 minutos e cada horário traz um celestial', () => {
  assert.equal(raidNoRelogio(MEIO_DIA - 1).prox.de, MEIO_DIA); assert.ok(raidNoRelogio(MEIO_DIA).agora); assert.ok(raidNoRelogio(MEIO_DIA + 25 * 60000 - 1).agora); assert.ok(!raidNoRelogio(MEIO_DIA + 25 * 60000).agora); assert.equal(raidNoRelogio(MEIO_DIA + 10 * HORA).prox.de, MEIO_DIA + DIA);
  assert.equal(new Set([0, 6, 9].map(h => raidNoRelogio(MEIO_DIA + h * HORA).agora.sp)).size, 3);
});
test('raid: a vida cresce com o grupo, só quem feriu aponta, um só ganha e ninguém fica com dois', () => {
  const e = {}, rng = criarRng(1); passoRaid(e, MEIO_DIA, rng); const v1 = e.raid.vida; entrarNaRaid(e, '1', 'Ana'); assert.equal(e.raid.vida, v1); entrarNaRaid(e, '2', 'Bia'); entrarNaRaid(e, '3', 'Cau'); assert.ok(e.raid.vida > v1 * 1.8); entrarNaRaid(e, '2', 'Bia'); const cheia = e.raid.cheia;
  assert.equal(ferir(e, '1', 100, MEIO_DIA), false); assert.ok(!podeApontar(e, '1')); ferir(e, '1', -50, MEIO_DIA); assert.equal(e.raid.vida, cheia - 100); assert.equal(ferir(e, '2', 1e6, MEIO_DIA), true); assert.equal(e.raid.fase, 'chamada'); assert.ok(podeApontar(e, '1') && podeApontar(e, '2') && !podeApontar(e, '3'), 'quem só entrou não aponta');
  e.raid.apontou.push('1'); assert.equal(passoRaid(e, MEIO_DIA + 30000, rng).ganhou, null); const g = passoRaid(e, MEIO_DIA + 61000, rng).ganhou; assert.equal(g.quem, '1'); assert.equal(e.astros[g.sp].quem, '1'); assert.equal(passoRaid(e, MEIO_DIA + 62000, rng).ganhou, null);
  const t2 = MEIO_DIA + 6 * HORA; passoRaid(e, t2, rng); entrarNaRaid(e, '1', 'Ana'); ferir(e, '1', 1e7, t2); assert.ok(!podeApontar(e, '1'), 'quem já tem um não aponta para outro');
  // mesma espécie enquanto está com dono: só o eco, sem chamada
  let t = MEIO_DIA + DIA; while (raidNoRelogio(t).agora.sp !== g.sp) t += DIA; passoRaid(e, t, rng); assert.equal(e.raid.eco, true); ferir(e, '2', 1e7, t); assert.equal(e.raid.fase, 'fim');
  passoRaid(e, MEIO_DIA + 31 * DIA, rng); assert.ok(!e.astros[g.sp], 'depois do mês ele está livre de novo');
});
test('raid jogada: enfrentar no Altar, a vida do mundo desce, perder não manda para casa, vencer paga uma vez e o celestial fica um mês', () => {
  const s = forte(); s.regiao = 'fenda'; assert.ok(!s.chamar('enfrentarCelestial').ok); s.regiao = 'altar'; s.j.lumeiro.lv = 20; assert.ok(s.chamar('enfrentarCelestial').forte); s.j.lumeiro.lv = 60; const ouro = s.j.caixotas;
  let r = s.chamar('enfrentarCelestial'); assert.ok(r.ok, r.motivo); let R; const V = () => s.raidLer().raid, v0 = V().vida; let voltas = 0, derrotas = 0;
  for (let n = 0; n < 900 && V().fase === 'luta'; n++) {
    if (!s.b) { s.avanca(RAID.espera * 1000 + 1); r = s.chamar('enfrentarCelestial'); assert.ok(r.ok, r.motivo); voltas++; }
    const L = s.b.s.lados[0]; if (s.b.s.pendente.includes(0)) { const i = L.time.findIndex(m => m.hp > 0); assert.ok(s.chamar('substituir', [i]).ok); continue; }
    const m = L.time[L.ativo], antes = V().vida, q = s.chamar('turno', [{ t: 'hab', id: m.hab[0] }]); assert.ok(q.ok, q.motivo); assert.ok(V().vida <= antes); if (q.fim) { R = q.fim; if (R.tipo === 'derrota') { derrotas++; assert.equal(s.regiao, 'altar'); assert.ok(s.j.time.every(x => x.hp > 0)); assert.match(s.chamar('enfrentarCelestial').motivo, /Respire/); } }
  }
  assert.ok(V().vida < v0); if (V().fase === 'luta') { V().vida = 1; if (!s.b) { s.avanca(RAID.espera * 1000 + 1); s.chamar('enfrentarCelestial'); } for (let n = 0; n < 40 && V().fase === 'luta'; n++) { const L = s.b.s.lados[0]; R = s.chamar('turno', [{ t: 'hab', id: L.time[L.ativo].hab[0] }]).fim; } }
  assert.equal(V().fase, 'chamada'); assert.equal(s.b, null); assert.equal(R.tipo, 'vitoria'); assert.equal(s.j.caixotas, ouro + RAID.premio.caixotas); assert.equal(s.j.itens.fragmento >= 6, true); assert.equal(s.premiarRaid(V()), false, 'não paga de novo');
  const n = s.j.time.length, a = s.chamar('apontarCelestial'); assert.ok(a.ok, a.motivo); assert.ok(!s.chamar('apontarCelestial').ok); s.chamar('mundoVivo', RAID.lugar); const m = s.j.time.find(x => x.astro); assert.ok(m, 'sozinho, ganha quem apontou'); assert.equal(s.j.time.length, n + 1); assert.ok(m.lv <= 60);
  m.id = 'astro'; assert.match(precoOuNao(s, m), /não se vende/); s.avanca(29 * DIA); s.chamar('mundoVivo', RAID.lugar); assert.ok(s.j.time.includes(m)); s.avanca(2 * DIA); const f = s.chamar('mundoVivo', RAID.lugar); assert.equal(f.astrosForam.length, 1); assert.ok(!s.j.time.some(x => x.astro)); assert.ok(s.j.bestiario[m.sp], 'a Coleção continua');
  void derrotas; void voltas;
});
const precoOuNao = (s, m) => { s.regiao = 'mercadao'; s.j.sala = 'mercadao'; const r = venderCriatura(s.j, m.id); s.j.sala = null; s.regiao = 'altar'; return r.motivo || ''; };
test('fim do mês: ninguém fica sem companhia nem com o time caído', () => {
  const j = normalizar({ ...novoJogador(), time: [] }); receberAstro(j, 'nolumei', 100, 1); assert.deepEqual(devolverAstros(j, 99), []); assert.deepEqual(devolverAstros(j, 100), ['Nolumei']); assert.equal(j.time.length, 1); assert.ok(j.time[0].hp > 0);
  const k = normalizar({ ...novoJogador(), time: [criar('quibo', 20)] }); k.time[0].hp = 0; receberAstro(k, 'aurivael', 100, 1); k.armazem.push(criar('mulbi', 20)); devolverAstros(k, 100); assert.ok(k.time.some(m => m.hp > 0));
  const velha = novoJogador(); delete velha.roupas; assert.ok(normalizar(JSON.parse(JSON.stringify({ ...velha, time: [criar('quibo', 9)] }))).time[0].hp > 0);
});
test('servidor: dois na mesma raid dividem a vida e o prêmio; o celestial vai para um só, mesmo se ele saiu do jogo', async () => {
  const S = await subir(); try {
    S.avanca(MEIO_DIA + 60000 - 1.8e12); const a = await S.conta('ana'), b = await S.conta('bia'), H = S.s.hub; for (const c of [a, b]) { const s = H.sessao(c.conta.id); armar(S, c.conta.id, 'quibo', 'ogalu', 'vizu'); s.j.time.forEach(m => { m.lv = 60; m.hp = atributos(m).hp; }); s.j.lumeiro.lv = 60; s.j.mapa = 'ilha2'; s.j.sala = null; s.regiao = 'altar'; s.pos = [...RAID.lugar]; }
    const ra = await a.c.jogo('enfrentarCelestial'), rb = await b.c.jogo('enfrentarCelestial'); assert.ok(ra.ok, ra.motivo); assert.ok(rb.ok, rb.motivo); const LE = () => H.sessao(b.conta.id).raidLer().raid; assert.equal(LE().id, H.sessao(a.conta.id).raidLer().raid.id); assert.equal(Object.keys(LE().nomes).length, 2);
    const hab = c => { const L = H.sessao(c.conta.id).b.s.lados[0]; return { t: 'hab', id: L.time[L.ativo].hab[0] }; }; for (let n = 0; n < 8 && !(LE().quem[a.conta.id] > 0); n++) await a.c.jogo('turno', hab(a)); assert.ok(LE().vida < LE().cheia); await b.c.aviso('raid');
    { const ses = H.sessao(b.conta.id), e = ses.raidLer(); e.raid.vida = 1; ses.vivoGravar(e); } let f = null; for (let n = 0; n < 9 && !f; n++) f = (await b.c.jogo('turno', hab(b))).fim; assert.equal(f.tipo, 'vitoria'); assert.equal(LE().fase, 'chamada'); assert.equal(H.sessao(a.conta.id).j.cont.raids, 1); assert.equal(H.sessao(b.conta.id).j.cont.raids, 1);
    const fa = await a.c.jogo('turno', hab(a)); assert.equal(fa.fim.tipo, 'vitoria'); assert.equal(H.sessao(a.conta.id).j.cont.raids, 1, 'uma vez só'); assert.ok((await a.c.jogo('apontarCelestial')).ok); const idA = a.conta.id; await a.c.fecha();
    S.avanca(61000); await b.c.jogo('mundoVivo', ...RAID.lugar); assert.equal(LE().dono, String(idA)); const j = S.s.contas.jogador({ id: idA }); assert.equal([...j.time, ...j.armazem].filter(m => m.astro).length, 1); assert.equal((await b.c.aviso('raid.fim')).eu, false); assert.ok(!H.sessao(b.conta.id).j.time.some(m => m.astro)); assert.ok(!(await b.c.jogo('apontarCelestial')).ok);
  } finally { await S.fim(); }
});
test('loja: nada dá vantagem, comprar está fechado, e só veste quem tem o direito', async () => {
  for (const [k, I] of Object.entries(VITRINE)) { const [t, id] = k.split(':'); assert.equal(I.tipo, t); assert.ok(t === 'manto' ? MANTOS[id] : t === 'tecido' ? TECIDOS[id] : t === 'gesto' ? GESTOS[id] : MOBILIA[id] && MOBILIA[id].preco === 0, k); }
  assert.deepEqual(vestirDaLoja({}, { manto: '__proto__', tecido: 'constructor' }, () => true), {});
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('bia'), D = S.s.contas.direitos, id = a.conta.id; assert.ok(!(await a.c.pede('loja.comprar', { id: 'manto:sol' })).ok); assert.deepEqual((await a.c.pede('loja.ver')).tenho, []);
    const veste = v => S.api('/api/aparencia', v, a.token); assert.equal((await veste({ manto: 'sol', tecido: 'estrelas' })).aparencia.manto, undefined); assert.ok((await a.c.pede('gesto', { g: 'oi' })).ok); assert.equal((await b.c.aviso('gesto')).g, 'oi'); S.avanca(2000); assert.match((await a.c.pede('gesto', { g: 'bravo' })).motivo, /loja/); assert.ok(!(await a.c.pede('gesto', { g: '__proto__' })).ok);
    assert.ok(D.dar(id, 'manto:sol').ok); assert.ok(D.dar(id, 'movel:luminaria_lua').ok); assert.ok(!D.dar(id, 'nada').ok); assert.equal((await veste({ manto: 'sol', tecido: 'estrelas' })).aparencia.manto, 'sol'); await a.c.pede('loja.ver'); await a.c.pede('loja.ver'); assert.equal(S.s.hub.sessao(id).j.casa.guardados.luminaria_lua, 1, 'entregue uma vez');
    D.dar(id, 'assinatura', { dias: 30 }); assert.equal((await veste({ tecido: 'aurora' })).aparencia.tecido, 'aurora'); S.avanca(2000); assert.ok((await a.c.pede('gesto', { g: 'bravo' })).ok); const olha = () => S.s.contas.publico(S.db.um('SELECT * FROM contas WHERE id = ?', id)).aparencia.tecido; assert.equal(olha(), 'aurora'); S.avanca(31 * DIA); assert.equal(olha(), undefined, 'acabou a assinatura, acaba o tecido'); assert.ok(D.tem(id, 'manto:sol'), 'o que é para sempre fica');
  } finally { await S.fim(); }
});
test('banca do assinante: vende com o jogo fechado, avisa na volta; sem assinatura, some até voltar', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('bia'), H = S.s.hub, ida = a.conta.id; for (const c of [a, b]) { const s = H.sessao(c.conta.id); s.j.mapa = 'ilha2'; s.j.sala = 'mercadao'; } armar(S, ida, 'quibo', 'ogalu'); const bicho = H.sessao(ida).j.time[1]; H.sessao(ida).j.itens.pocao = 5; H.sessao(b.conta.id).j.caixotas = 5000; const ouro = H.sessao(ida).j.caixotas;
    assert.ok((await a.c.pede('banca.por', { tipo: 'item', que: 'pocao', q: 2, preco: 100 })).ok); assert.ok((await a.c.pede('banca.por', { tipo: 'criatura', que: bicho.id, preco: 400 })).ok); await a.c.fecha(); assert.equal((await b.c.pede('banca.ver')).lista.length, 0);
    S.s.contas.direitos.dar(ida, 'assinatura'); const l = (await b.c.pede('banca.ver')).lista; assert.equal(l.length, 2); for (const o of l) { const r = await b.c.pede('banca.comprar', { id: o.id }); assert.ok(r.ok, r.motivo); }
    const j = S.s.contas.jogador({ id: ida }); assert.equal(j.caixotas, ouro + 95 + 380); assert.equal(j.itens.pocao, 3); assert.ok(!j.time.some(m => m.id === bicho.id)); assert.equal(H.sessao(b.conta.id).j.time.filter(m => m.id === bicho.id).length, 1); assert.equal((await b.c.pede('banca.ver')).lista.length, 0);
    const v = await S.ligar(a.token); assert.equal((await v.aviso('banca.vendeu')).valor + (await v.aviso('banca.vendeu')).valor, 475); assert.equal(S.db.todos('SELECT * FROM avisos').length, 0); assert.equal(S.db.todos('SELECT * FROM banca').length, 0);
  } finally { await S.fim(); }
});
