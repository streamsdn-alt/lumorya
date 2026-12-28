// Ilha do Vitral (0.6.0): o barco, a cura por ilha, a Lumbra até +20 com Selo, a Afinidade, o mercado entre jogadores e as contas antigas.
import test from 'node:test'; import assert from 'node:assert/strict';
import { abrirBanco } from '../server/db.js'; import { criarServidor } from '../server/servidor.js'; import { criarRng } from '../engine/rng.js'; import { PROTOCOLO } from '../content/versao.js';
import { criar, atributos } from '../engine/criatura.js'; import { Sessao } from '../engine/sessao.js'; import { novoJogador, normalizar } from '../engine/jogador.js'; import { gerarMundo, ehSolido, regiaoEm } from '../engine/mundo.js';
import { LUMBRA, AFINIDADE, BANCA } from '../content/regras.js'; import { ESPECIES } from '../content/especies.js'; import { SALAS } from '../content/interiores.js'; import { DESAFIADORES } from '../content/desafios.js'; import { MISSOES } from '../content/missoes.js';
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

const nova = (rng = criarRng(3), o = {}) => { const s = new Sessao(normalizar({ ...novoJogador(), time: [criar('quibo', 40, { est: 2 })] }), rng, { agora: () => Date.UTC(2026, 11, 27, 15), ...o }); s.j.time.forEach((m, i) => { m.id = 'c' + i; }); return s; };

test('barco: sai da praça do farol, chega na Enseada do Cais e volta; o time e a mochila vão junto', () => {
  const s = nova(); s.j.itens.pocao = 4; s.regiao = 'campo'; assert.match(s.chamar('navegar').motivo, /praça do farol/); s.chamar('entrarRegiao', ['vila']);
  const r = s.chamar('navegar'); assert.ok(r.ok, r.motivo); assert.equal(r.primeira, true); assert.equal(s.j.mapa, 'ilha2'); assert.equal(s.regiao, 'cais'); assert.equal(s.j.itens.pocao, 4); assert.equal(s.j.time.length, 1); assert.ok(s.j.descobertas.cais);
  const m = gerarMundo('ilha2'); assert.equal(ehSolido(m, Math.floor(r.x), Math.floor(r.y)), false, 'chega em terra firme'); assert.equal(regiaoEm(m, Math.floor(r.x), Math.floor(r.y)).id, 'cais');
  assert.ok(!s.chamar('entrarSala', ['loja']).ok, 'a loja do farol ficou na outra ilha'); s.chamar('entrarRegiao', ['vitral']); assert.match(s.chamar('navegar').motivo, /Enseada/);
  s.chamar('entrarRegiao', ['cais']); const v = s.chamar('navegar'); assert.ok(v.ok); assert.equal(v.primeira, false); assert.equal(s.j.mapa, 'ilha1'); assert.equal(s.j.viagens, 2);
});
test('barco: ninguém viaja sem criatura de pé nem no meio de uma batalha', () => {
  const s = nova(); s.chamar('entrarRegiao', ['vila']); s.j.time[0].hp = 0; assert.ok(!s.chamar('navegar').ok); s.j.time[0].hp = 10; s.abrir('selvagem', [criar('trizo', 5)]); assert.ok(!s.chamar('navegar').ok); assert.equal(s.j.mapa, 'ilha1');
});
test('derrota em Vitral acorda no Cristal; o armazém e a cura funcionam lá', () => {
  const s = nova(); s.chamar('entrarRegiao', ['vila']); s.chamar('navegar'); s.chamar('entrarRegiao', ['canion']); s.abrir('selvagem', [criar('trizo', 5)]); s.j.time.forEach(m => { m.hp = 0; }); const r = s.fim('derrota');
  assert.equal(s.j.sala, 'cristal'); assert.match(r.linhas.join(' '), /Cristal/); s.j.time[0].hp = 1; assert.ok(s.chamar('curar').ok); assert.equal(s.j.time[0].hp, atributos(s.j.time[0]).hp);
  s.j.time.push(Object.assign(criar('trizo', 5), { id: 'z' })); assert.ok(s.chamar('guardar', ['z']).ok); assert.equal(s.j.armazem.length, 1);
});
test('as casas de Vitral abrem na ilha 2; a rua das casas abre nas duas', () => {
  const s = nova(); s.chamar('entrarRegiao', ['vila']); s.chamar('navegar'); s.chamar('entrarRegiao', ['vitral']);
  for (const k of Object.keys(SALAS).filter(k => !SALAS[k].fora).filter(k => SALAS[k].mapa === 'ilha2')) { const r = s.chamar('entrarSala', [k]); assert.ok(r.ok, k + ': ' + r.motivo); s.chamar('sairSala'); }
  assert.ok(s.chamar('entrarSala', ['rua']).ok);
  for (const M of MISSOES.filter(q => q.mapa === 'ilha2')) assert.ok(!M.sp || ESPECIES[M.sp], M.id);
});
test('Lumbra: até +5 é certo; depois a queda é a anunciada, nunca abaixo do +5, e o Selo segura gastando só se falhar', () => {
  const s = nova(() => 0.9999); s.regiao = 'vila'; s.j.sala = 'oficina'; Object.assign(s.j, { caixotas: 1e9 }); s.j.itens.fragmento = 1e6;
  LUMBRA.niveis.forEach((N, i) => { assert.equal(N.sucesso === 100, i < 5); if (i) assert.ok(N.sucesso <= LUMBRA.niveis[i - 1].sucesso && N.queda >= LUMBRA.niveis[i - 1].queda); assert.ok(N.queda <= 5); });
  s.j.lumbra = 4; let r = s.chamar('melhorarLumbra'); assert.ok(r.deu); assert.equal(s.j.lumbra, 5); r = s.chamar('melhorarLumbra'); assert.ok(r.ok && !r.deu && !r.caiu); assert.equal(s.j.lumbra, 5, 'o +5 é o chão');
  for (const [de, para] of [[6, 5], [10, 8], [14, 11], [17, 13], [19, 14]]) { s.j.lumbra = de; assert.ok(s.chamar('melhorarLumbra').caiu); assert.equal(s.j.lumbra, para, `+${de}`); }
  s.j.lumbra = 13; r = s.chamar('melhorarLumbra'); assert.ok(r.caiu); assert.equal(s.j.lumbra, 11);
  assert.match(s.chamar('melhorarLumbra', [true]).motivo, /Selo/); s.j.itens.selo = 2; r = s.chamar('melhorarLumbra', [true]); assert.ok(r.segurou && !r.caiu); assert.equal(s.j.lumbra, 11); assert.equal(s.j.itens.selo, 1);
  s.rng = () => 0; r = s.chamar('melhorarLumbra', [true]); assert.ok(r.deu); assert.equal(s.j.lumbra, 12); assert.equal(s.j.itens.selo, 1, 'deu certo: o Selo fica'); assert.equal(LUMBRA.niveis.length, LUMBRA.max);
});
test('Afinidade: só depois dos dois Guardiões; +3% só na luz escolhida; a primeira é de graça e trocar custa', () => {
  const s = nova(), el = ESPECIES.quibo.el, outra = Object.keys(ESPECIES).find(k => ESPECIES[k].el !== el); s.j.time.push(Object.assign(criar(outra, 40), { id: 'x' })); s.chamar('entrarRegiao', ['vila']); s.chamar('navegar'); s.chamar('entrarRegiao', ['vitral']); s.chamar('entrarSala', ['cristal']);
  assert.match(s.chamar('escolherAfinidade', [el]).motivo, /Guardiões/); s.j.vencidos.heitor = 1; s.j.vencidos.selene = 1; assert.ok(!s.chamar('escolherAfinidade', ['constructor']).ok);
  const a0 = atributos(s.j.time[0]), b0 = atributos(s.j.time[1]), ouro = s.j.caixotas; assert.ok(s.chamar('escolherAfinidade', [el]).ok); const a1 = atributos(s.j.time[0]); assert.equal(s.j.caixotas, ouro);
  assert.ok(Math.abs(a1.atk / a0.atk - AFINIDADE.bonus) < 0.02 && a1.atk > a0.atk); assert.deepEqual(atributos(s.j.time[1]), b0); assert.equal(s.j.time[0].hp, a1.hp);
  assert.ok(!s.chamar('escolherAfinidade', [ESPECIES[outra].el]).ok, 'sem ouro para trocar'); s.j.caixotas = AFINIDADE.troca; assert.ok(s.chamar('escolherAfinidade', [ESPECIES[outra].el]).ok); assert.equal(s.j.caixotas, 0); assert.deepEqual(atributos(s.j.time[0]), a0);
});
test('mestres da ilha 2: três Fagulhas, a Guardiã só depois dos três, e Selo de prêmio', () => {
  const D = DESAFIADORES.filter(d => d.mapa === 'ilha2'); assert.deepEqual(D.map(d => d.id), ['damiao', 'neusa', 'icaro', 'selene']); assert.deepEqual(D[3].so, ['damiao', 'neusa', 'icaro']); assert.ok(JSON.stringify(D[3].premio).includes('selo'));
});
test('conta antiga da 0.5.0 abre igual e só ganha os campos novos', () => {
  const j = normalizar({ ...novoJogador(), time: [criar('mulbi', 22)], caixotas: 4321, lumbra: 7, fagulhas: { dourada: 1 }, vencidos: { guilherme: 1 } }); delete j.viagens; delete j.afinidade; const antes = JSON.parse(JSON.stringify(j)), d = normalizar(JSON.parse(JSON.stringify(j)));
  assert.equal(d.viagens, 0); assert.equal(d.afinidade, null); delete d.viagens; delete d.afinidade; assert.deepEqual(JSON.parse(JSON.stringify(d)), antes); assert.equal(d.mapa, 'ilha1');
  assert.equal(normalizar({ ...novoJogador(), afinidade: '__proto__' }).afinidade, null);
});
test('mercado: vende só quem está online, com taxa de 5%; item preso e favorito ficam fora; tudo passa de uma vez', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'), sa = S.s.hub.sessao(a.conta.id), sb = S.s.hub.sessao(b.conta.id); armar(S, a.conta.id, 'mulbi', 'quibo'); armar(S, b.conta.id, 'trizo');
    assert.match((await a.c.pede('banca.ver')).motivo, /balcão/); for (const s of [sa, sb]) { s.j.mapa = 'ilha2'; s.j.sala = 'mercadao'; } Object.assign(sa.j.itens, { pocao: 5, selo: 1 }); sb.j.caixotas = 1000; const oa = sa.j.caixotas;
    assert.match((await a.c.pede('banca.por', { tipo: 'item', que: 'selo', q: 1, preco: 10 })).motivo, /preso/); for (const p of [0, -5, 1.5, BANCA.precoMax + 1, '10']) assert.ok(!(await a.c.pede('banca.por', { tipo: 'item', que: 'pocao', q: 1, preco: p })).ok, String(p));
    assert.ok(!(await a.c.pede('banca.por', { tipo: 'item', que: '__proto__', q: 1, preco: 5 })).ok); assert.ok(!(await a.c.pede('banca.por', { tipo: 'item', que: 'pocao', q: 6, preco: 5 })).ok);
    assert.ok((await a.c.pede('banca.por', { tipo: 'item', que: 'pocao', q: 3, preco: 100 })).ok); assert.ok(!(await a.c.pede('banca.por', { tipo: 'item', que: 'pocao', q: 3, preco: 100 })).ok, 'não anuncia duas vezes o mesmo');
    const bicho = sa.j.time[1]; bicho.fav = 1; assert.match((await a.c.pede('banca.por', { tipo: 'criatura', que: bicho.id, preco: 400 })).motivo, /favorito/); delete bicho.fav; assert.ok((await a.c.pede('banca.por', { tipo: 'criatura', que: bicho.id, preco: 400 })).ok);
    const v = await b.c.pede('banca.ver'); assert.equal(v.lista.length, 2); assert.equal(v.minhas.length, 0); const [ocr, oit] = ['criatura', 'item'].map(t => v.lista.find(o => o.tipo === t)); assert.equal(ocr.m.sp, 'quibo');
    assert.ok(!(await a.c.pede('banca.comprar', { id: oit.id })).ok, 'ninguém compra de si mesmo');
    const c1 = await b.c.pede('banca.comprar', { id: oit.id }); assert.ok(c1.ok, c1.motivo); assert.equal(sb.j.caixotas, 900); assert.equal(sa.j.caixotas, oa + 95); assert.equal(sa.j.itens.pocao, 2); assert.equal((await a.c.aviso('banca.vendeu')).valor, 95);
    assert.ok(!(await b.c.pede('banca.comprar', { id: oit.id })).ok, 'a mesma oferta não vende duas vezes');
    const n = sb.j.time.length, c2 = await b.c.pede('banca.comprar', { id: ocr.id }); assert.ok(c2.ok, c2.motivo); assert.equal(sb.j.time.length, n + 1); assert.ok(!sa.j.time.some(m => m.id === bicho.id)); assert.equal(sb.j.time.filter(m => m.id === bicho.id).length, 1); assert.equal(sa.j.caixotas, oa + 95 + 380);
    assert.equal(S.db.todos("SELECT id FROM historico WHERE tipo = 'banca'").length, 2);
    assert.ok((await a.c.pede('banca.por', { tipo: 'item', que: 'pocao', q: 1, preco: 5000 })).ok); const caro = (await b.c.pede('banca.ver')).lista[0]; assert.match((await b.c.pede('banca.comprar', { id: caro.id })).motivo, /Faltam/);
    await a.c.fecha(); assert.equal((await b.c.pede('banca.ver')).lista.length, 0, 'saiu do jogo, saiu da banca');
  } finally { await S.fim(); }
});
test('mercado: se a gravação falhar no meio, nada muda para ninguém', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'), id = [a.conta.id, b.conta.id]; armar(S, id[0], 'mulbi'); armar(S, id[1], 'trizo'); for (const i of id) Object.assign(S.s.hub.sessao(i).j, { mapa: 'ilha2', sala: 'mercadao', caixotas: 500 }); S.s.hub.sessao(id[0]).j.itens.pocao = 3;
    const o = (await a.c.pede('banca.por', { tipo: 'item', que: 'pocao', q: 2, preco: 100 })).minhas[0], faz = S.db.faz; S.db.faz = (sql, ...r) => { if (/historico/.test(sql)) throw new Error('disco'); return faz(sql, ...r); };
    const r = await b.c.pede('banca.comprar', { id: o.id }); S.db.faz = faz; assert.equal(r.ok, false); for (const i of id) assert.equal(S.s.hub.sessao(i).j.caixotas, 500); assert.equal(S.s.hub.sessao(id[0]).j.itens.pocao, 3);
  } finally { await S.fim(); }
});
test('servidor: cada ilha tem a sua lista de criaturas, igual para todos dela', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'); for (const q of [a, b]) armar(S, q.conta.id, 'mulbi'); await a.c.jogo('entrarRegiao', 'vila'); const r = await a.c.jogo('navegar'); assert.ok(r.ok, r.motivo); await a.c.jogo('entrarRegiao', 'canion'); await b.c.jogo('entrarRegiao', 'campo');
    const la = (await a.c.jogo('selvagens')).lista, lb = (await b.c.jogo('selvagens')).lista; assert.ok(la.length && lb.length); assert.ok(la.every(q => q.lv >= 25)); assert.ok(lb.every(q => q.lv <= 12));
  } finally { await S.fim(); }
});
