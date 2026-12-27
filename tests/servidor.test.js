import test from 'node:test';
import assert from 'node:assert/strict';
import { abrirBanco } from '../server/db.js';
import { criarServidor } from '../server/servidor.js';
import { criarRng } from '../engine/rng.js';
import { PROTOCOLO } from '../content/versao.js';
import { criar } from '../engine/criatura.js';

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

test('servidor: entrega o jogo com cabeçalhos de segurança e informa a versão', async () => {
  const S = await subir(); try {
    const r = await fetch(S.base + '/'); assert.equal(r.status, 200); assert.match(r.headers.get('content-type'), /text\/html/); assert.match(r.headers.get('content-security-policy'), /default-src 'self'/); assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    const v = await S.api('/api/versao'); assert.equal(v.protocolo, PROTOCOLO); assert.match(v.sha256, /^[0-9a-f]{64}$/); assert.ok(v.novidades.length >= 1);
    assert.equal((await S.api('/api/eu', null, 'x'.repeat(43))).status, 401); assert.equal((await S.api('/nada')).status, 404);
    const grande = await fetch(S.base + '/api/entrar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ login: 'a'.repeat(20000) }) }).catch(() => ({ status: 400 })); assert.equal(grande.status, 400);
    const fora = await fetch(S.base + '/api/entrar', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://outro.exemplo' }, body: '{}' }); assert.equal(fora.status, 403);
  } finally { await S.fim(); }
});
test('servidor: conta, sessão e WebSocket; sem token ou com protocolo errado não entra', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'); assert.equal(a.status, 200); assert.equal(a.c.bv.conta.nome, a.conta.nome); assert.equal(a.c.bv.estado.jogador.time.length, 0);
    const errado = new WebSocket(S.base.replace('http', 'ws') + '/ws'); const motivo = await new Promise(ok => { errado.onopen = () => errado.send(JSON.stringify({ t: 'entrar', token: 'x'.repeat(43), protocolo: PROTOCOLO })); errado.onclose = e => ok(e.code); }); assert.equal(motivo, 4001);
    const velho = new WebSocket(S.base.replace('http', 'ws') + '/ws'); const cod = await new Promise(ok => { velho.onopen = () => velho.send(JSON.stringify({ t: 'entrar', token: a.token, protocolo: PROTOCOLO + 1 })); velho.onclose = e => ok(e.code); }); assert.equal(cod, 4002);
    const sai = await S.api('/api/sair', {}, a.token); assert.equal(sai.status, 200); assert.equal((await S.api('/api/eu', null, a.token)).status, 401);
  } finally { await S.fim(); }
});
test('servidor: o jogo roda no servidor, grava a cada pedido e volta igual depois de reconectar', async () => {
  const S = await subir(); try {
    const a = await S.conta('bia'); let r = await a.c.jogo('escolherInicial', 'lelumo'); assert.ok(!r.ok, 'ninguém escolhe'); r = await a.c.jogo('receberLuz'); assert.ok(r.ok); assert.equal(r.estado.jogador.time[0].sp, r.sp); assert.deepEqual(r.conquistas, ['primeiro']);
    assert.equal((await a.c.jogo('entrarRegiao', 'altar')).ok, false); assert.equal((await a.c.jogo('fim', 'vitoria')).ok, false);
    await a.c.jogo('entrarRegiao', 'campo'); const f = (await a.c.jogo('selvagens', 4)).lista; r = await a.c.jogo('encontrar', f[0].id); assert.ok(r.ok); assert.ok(r.estado.b);
    r = await a.c.jogo('turno', { t: 'hab', id: r.estado.jogador.time[0].hab[0] }); assert.ok(r.ok && r.ev.length > 0);
    await a.c.fecha(); const de_novo = await S.ligar(a.token);
    assert.equal(de_novo.bv.estado.jogador.time.length, 1); assert.equal(de_novo.bv.estado.jogador.descobertas.campo, 1); assert.equal(de_novo.bv.estado.b, null);   // batalha não sobrevive à queda; o progresso sim
    const linha = S.db.um('SELECT jogador FROM contas'); assert.ok(JSON.parse(linha.jogador).time.length === 1);
  } finally { await S.fim(); }
});
test('servidor: entrar em outro aparelho derruba a conexão antiga; enxurrada de mensagens é cortada', async () => {
  const S = await subir(); try {
    const a = await S.conta('caio'); const caiu = new Promise(ok => { a.c.ws.onclose = e => ok(e.code); }); const outro = await S.ligar(a.token); assert.equal(await caiu, 4004); assert.ok((await outro.jogo('receberLuz')).ok);
    const corte = new Promise(ok => { outro.ws.onclose = e => ok(e.code); }); for (let i = 0; i < 80; i++) outro.ws.send(JSON.stringify({ t: 'pos', x: i, y: 1 })); assert.equal(await corte, 4008);
  } finally { await S.fim(); }
});
test('amigos: buscar por Nome#0000, pedir, aceitar, ver online, remover e bloquear', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto');
    assert.equal((await a.c.pede('amigo.buscar', { nome: 'Beto' })).ok, false);
    const achou = await a.c.pede('amigo.buscar', { nome: b.conta.nome.toLowerCase() }); assert.equal(achou.achado.id, b.conta.id); assert.ok(!('login' in achou.achado));
    assert.ok((await a.c.pede('amigo.pedir', { id: b.conta.id })).ok); await b.c.aviso('amigos');
    assert.equal((await b.c.pede('amigos')).recebidos[0].nome, a.conta.nome); assert.ok((await b.c.pede('amigo.responder', { id: a.conta.id, aceitar: true })).ok);
    let l = await a.c.pede('amigos'); assert.equal(l.amigos.length, 1); assert.equal(l.amigos[0].online, true);
    await b.c.fecha(); l = await a.c.pede('amigos'); assert.equal(l.amigos[0].online, false);
    assert.ok((await a.c.pede('amigo.remover', { id: b.conta.id })).ok); assert.equal((await a.c.pede('amigos')).amigos.length, 0);
    assert.ok((await a.c.pede('amigo.bloquear', { id: b.conta.id })).ok); const b2 = await S.ligar(b.token);
    assert.equal((await b2.pede('amigo.pedir', { id: a.conta.id })).ok, false); assert.equal((await b2.pede('amigo.buscar', { nome: a.conta.nome })).ok, false);
  } finally { await S.fim(); }
});
test('mundo único: toda conta cai no mesmo mundo ao conectar, todos se veem, não há mundo privado e o mundo continua sem ninguém', async () => {
  const S = await subir(); try {
    const j = []; for (const n of ['ana', 'beto', 'caio', 'duda', 'edu']) j.push(await S.conta(n));
    const m0 = await j[0].c.aviso('mundo'); assert.equal(m0.mundo.codigo, 'LUMORYA'); assert.equal(m0.mundo.nome, 'Lumorya');
    assert.equal((await j[4].c.pede('mundo.quem')).lista.length, 4, 'o quinto vê os outros quatro (não existe mais o limite de 4)');
    for (const k of [1, 4]) j[k].c.avisos.length = 0; j[0].c.ws.send(JSON.stringify({ t: 'pos', x: 100, y: 200, dir: 2, and: true, reg: 'vila' }));
    for (const k of [1, 4]) { const p = await j[k].c.aviso('pos'); assert.deepEqual([p.id, p.x, p.y, p.dir, p.nome], [j[0].conta.id, 100, 200, 2, j[0].conta.nome]); }
    // os pedidos antigos (página da 1.13 ainda aberta) caem no mesmo mundo; sair, abandonar e convidar não existem mais
    const cria = await j[2].c.pede('mundo.criar', { nome: 'Ilha do Téo' }), entra = await j[3].c.pede('mundo.entrar', { codigo: 'ZZZZZZ' });
    assert.ok(cria.ok && entra.ok); assert.equal(cria.mundo.id, m0.mundo.id); assert.equal(entra.mundo.id, m0.mundo.id);
    for (const t of ['mundo.sair', 'mundo.abandonar', 'mundo.convidar', 'mundo.pedir']) { const r = await j[1].c.pede(t, { id: j[0].conta.id }); assert.equal(r.ok, false); assert.match(r.motivo, /um mundo só/); }
    assert.deepEqual((await j[1].c.pede('mundos')).lista, []); assert.equal(S.db.um('SELECT COUNT(*) n FROM mundos').n, 1); assert.equal(S.db.um('SELECT COUNT(*) n FROM membros').n, 5);
    await j[0].c.fecha(); await j[1].c.aviso('saiu'); assert.equal((await j[1].c.pede('mundo.quem')).lista.length, 3);
    const volta = await S.ligar(j[0].token); assert.equal((await volta.aviso('mundo')).mundo.id, m0.mundo.id); assert.equal((await j[1].c.pede('mundo.quem')).lista.length, 4);
    for (const x of [volta, ...j.slice(1).map(q => q.c)]) await x.fecha();   // todos saem: o mundo e o estado dele ficam no banco
    assert.equal(S.db.um('SELECT COUNT(*) n FROM mundos').n, 1); const so = await S.ligar(j[3].token); assert.equal((await so.aviso('mundo')).mundo.id, m0.mundo.id); assert.equal((await so.pede('mundo.quem')).lista.length, 0);
  } finally { await S.fim(); }
});
test('chat: a fala chega a quem está online, limpa e cortada; quem chega depois recebe as últimas', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto');
    const r = await a.c.pede('chat.dizer', { texto: '  Oi,\n\tpessoal!\u0007  <b>tudo</b> bem?  ' });
    assert.ok(r.ok); assert.equal(r.fala.texto, 'Oi, pessoal! <b>tudo</b> bem?'); assert.equal(r.fala.de, a.conta.id); assert.equal(r.fala.nome, a.conta.nome);
    const v = await b.c.aviso('chat'); assert.deepEqual(v.fala, r.fala);
    assert.ok(!a.c.avisos.some(m => m.t === 'chat'), 'quem falou recebe a fala na resposta, não em aviso (não aparece duas vezes)');
    for (const ruim of ['', '   ', '\n\u0000', null, 7, { a: 1 }]) assert.equal((await b.c.pede('chat.dizer', { texto: ruim })).ok, false);
    S.avanca(2000); const longa = await b.c.pede('chat.dizer', { texto: 'á'.repeat(500) }); assert.ok(longa.ok); assert.equal([...longa.fala.texto].length, 120);
    const c = await S.conta('caio'), rec = await c.c.pede('chat.recentes'); assert.ok(rec.ok); assert.deepEqual(rec.lista.map(f => f.id), [r.fala.id, longa.fala.id]);
    S.avanca(2000); for (let i = 0; i < 40; i++) { S.avanca(3000); assert.ok((await a.c.pede('chat.dizer', { texto: 'fala ' + i })).ok); }
    const tudo = (await c.c.pede('chat.recentes')).lista; assert.equal(tudo.length, 30, 'o servidor lembra só as 30 últimas'); assert.equal(tudo.at(-1).texto, 'fala 39');
    assert.equal(S.db.um("SELECT COUNT(*) n FROM sqlite_master WHERE name LIKE '%chat%' OR name LIKE '%fala%'").n, 0, 'a conversa não vai para o banco');
  } finally { await S.fim(); }
});
test('chat: ritmo (uma por segundo, seis a cada 15 s), bloqueio e quem está fora do mundo', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'), c = await S.conta('caio');
    assert.ok((await a.c.pede('chat.dizer', { texto: 'um' })).ok); assert.deepEqual(await a.c.pede('chat.dizer', { texto: 'dois' }), { ok: false, motivo: 'Devagar: espere um instante.', estado: undefined });
    S.avanca(1100); for (let i = 0; i < 5; i++) { assert.ok((await a.c.pede('chat.dizer', { texto: 'n' + i })).ok); S.avanca(1100); }
    assert.equal((await a.c.pede('chat.dizer', { texto: 'sétima em 15 s' })).ok, false); S.avanca(15000); assert.ok((await a.c.pede('chat.dizer', { texto: 'voltou' })).ok);
    assert.ok((await b.c.pede('chat.dizer', { texto: 'o ritmo é de cada um' })).ok);
    // bloqueio: nem um nem outro recebe as falas do outro, na hora ou nas recentes; o terceiro recebe as duas
    b.c.avisos.length = 0; c.c.avisos.length = 0; a.c.avisos.length = 0; assert.ok((await b.c.pede('amigo.bloquear', { id: a.conta.id })).ok); S.avanca(2000);
    const fa = await a.c.pede('chat.dizer', { texto: 'da ana' }), fb = await b.c.pede('chat.dizer', { texto: 'do beto' }); assert.ok(fa.ok && fb.ok);
    assert.equal((await c.c.aviso('chat')).fala.texto, 'da ana'); assert.equal((await c.c.aviso('chat')).fala.texto, 'do beto');
    await new Promise(ok => setTimeout(ok, 80)); assert.ok(!a.c.avisos.some(m => m.t === 'chat') && !b.c.avisos.some(m => m.t === 'chat'));
    assert.ok(!(await b.c.pede('chat.recentes')).lista.some(f => f.de === a.conta.id)); assert.ok(!(await a.c.pede('chat.recentes')).lista.some(f => f.de === b.conta.id)); assert.ok((await a.c.pede('chat.recentes')).lista.some(f => f.id === fa.fala.id));
    // quem não coube no mundo (13º online) não fala nem ouve
    const cheios = []; for (let i = 0; i < 9; i++) cheios.push(await S.conta('extra' + i)); const fora = await S.conta('fora');
    assert.equal((await fora.c.pede('chat.dizer', { texto: 'alguém?' })).ok, false); assert.deepEqual((await fora.c.pede('chat.recentes')).lista, []);
  } finally { await S.fim(); }
});
test('tempo de jogo: o servidor soma o tempo ligado na conta e devolve o total na entrada seguinte', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'); assert.equal(a.c.bv.tempoJogo, 0); S.avanca(95 * 60 * 1000); await a.c.fecha();
    const de = await S.ligar(a.token); assert.equal(de.bv.tempoJogo, 95 * 60); S.avanca(30 * 1000); await de.fecha();
    assert.equal(S.db.um('SELECT tempo_jogo t FROM contas WHERE id = ?', a.conta.id).t, 95 * 60 + 30);
  } finally { await S.fim(); }
});
test('mundo único: teto de 12 online; o décimo terceiro joga normalmente, só não vê nem é visto', async () => {
  const S = await subir(); try {
    const j = []; for (let k = 0; k < 13; k++) j.push(await S.conta('jog' + String.fromCharCode(97 + k)));
    assert.equal((await j[11].c.pede('mundo.quem')).lista.length, 11); assert.equal((await j[12].c.pede('mundo.quem')).lista.length, 0);
    const r = await j[12].c.jogo('receberLuz'); assert.ok(r.ok, 'quem ficou de fora joga a sua aventura');
    await j[0].c.fecha(); const cabe = await j[12].c.pede('mundo.entrar', {}); assert.ok(cabe.ok); assert.equal((await j[12].c.pede('mundo.quem')).lista.length, 11);
  } finally { await S.fim(); }
});
test('boss cooperativo: amigos veem a mesma aparição, a vida é uma só e os dois que ajudaram ganham a conquista de equipe', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'); armar(S, a.conta.id, 'lelumo'); armar(S, b.conta.id, 'mulbi', 'trizo', 'lelumo');
    const m = await a.c.pede('mundo.criar', { nome: 'Dupla' }); await b.c.pede('mundo.entrar', { codigo: m.mundo.codigo });
    for (const x of [a, b]) await x.c.jogo('entrarRegiao', 'campo');
    S.avanca(7 * 60000); let va = await a.c.jogo('mundoVivo', 70, 90), vb = await b.c.jogo('mundoVivo', 70, 90);   // o primeiro boss sai entre 2 e 6 minutos depois que alguém olha
    if (!va.bosses.length) { S.avanca(7 * 60000); va = await a.c.jogo('mundoVivo', 70, 90); vb = await b.c.jogo('mundoVivo', 70, 90); }
    assert.equal(va.bosses.length, 1); assert.deepEqual(vb.bosses, va.bosses, 'os dois veem o mesmo boss'); assert.deepEqual(vb.baus, va.baus); assert.deepEqual(vb.eventos, va.eventos); assert.deepEqual(vb.emAlta, va.emAlta);
    const boss = va.bosses[0]; for (const x of [a, b]) await x.c.jogo('entrarRegiao', boss.regiao);
    let r = await a.c.jogo('chefe', boss.id); assert.ok(r.ok, r.motivo); const cheia = r.estado.b.s.lados[1].time[0].hp;
    r = await a.c.jogo('turno', { t: 'hab', id: r.estado.jogador.time[0].hab[0] }); r = await a.c.jogo('turno', { t: 'desistir' }); assert.equal(r.fim.tipo, 'desistiu'); assert.ok(r.fim.vidaBoss < cheia && r.fim.vidaBoss > 0);
    const restou = r.fim.vidaBoss; r = await b.c.jogo('chefe', boss.id); assert.equal(r.estado.b.s.lados[1].time[0].hp, restou);   // começa de onde a Ana deixou
    for (let i = 0; i < 60 && !r.fim; i++) { const e = r.estado; if (e.b && e.b.s.pendente.includes(0)) r = await b.c.jogo('substituir', e.b.s.lados[0].time.findIndex(x => x.hp > 0)); else r = await b.c.jogo('turno', { t: 'hab', id: e.b.s.lados[0].time[e.b.s.lados[0].ativo].hab[0] }); }
    assert.equal(r.fim.tipo, 'vitoria'); assert.equal(r.fim.vidaBoss, 0); await a.c.aviso('vivo');
    assert.equal(S.s.hub.sessao(a.conta.id).j.cont.coop, 1); assert.equal(S.s.hub.sessao(b.conta.id).j.cont.coop, 1); assert.ok(S.s.hub.sessao(b.conta.id).j.conquistas.equipe); assert.deepEqual((await a.c.jogo('lider', S.s.hub.sessao(a.conta.id).j.time[0].id)).conquistas, ['equipe']);
    assert.equal((await a.c.jogo('chefe', boss.id)).ok, false);   // vencido para o mundo inteiro
    assert.equal((await a.c.jogo('mundoVivo', 70, 90)).bosses.length, 0);
  } finally { await S.fim(); }
});
test('boss: o prêmio não é pago duas vezes, nem depois de a conexão cair e voltar', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'); armar(S, a.conta.id, 'mulbi', 'trizo', 'lelumo'); await a.c.jogo('entrarRegiao', 'campo');
    S.avanca(7 * 60000); let v = await a.c.jogo('mundoVivo', 70, 90); if (!v.bosses.length) { S.avanca(7 * 60000); v = await a.c.jogo('mundoVivo', 70, 90); }
    const boss = v.bosses[0]; await a.c.jogo('entrarRegiao', boss.regiao);
    let r = await a.c.jogo('chefe', boss.id); assert.ok(r.ok, r.motivo);
    for (let i = 0; i < 60 && !r.fim; i++) { const e = r.estado; if (e.b && e.b.s.pendente.includes(0)) r = await a.c.jogo('substituir', e.b.s.lados[0].time.findIndex(x => x.hp > 0)); else r = await a.c.jogo('turno', { t: 'hab', id: e.b.s.lados[0].time[e.b.s.lados[0].ativo].hab[0] }); }
    assert.equal(r.fim.tipo, 'vitoria'); assert.ok(r.fim.boss.completo); assert.equal(r.fim.boss.emblema, boss.regiao);
    const depois = r.estado.jogador, foto = j => JSON.stringify([j.caixotas, j.itens, j.emblemas, j.ovos.length, j.bossDia, j.bossSemSoberana]);
    await a.c.fecha(); const c2 = await S.ligar(a.token);   // a conexão caiu logo depois da vitória
    assert.equal(foto(c2.bv.estado.jogador), foto(depois), 'o que foi ganho ficou gravado');
    await c2.jogo('entrarRegiao', boss.regiao); const de_novo = await c2.jogo('chefe', boss.id); assert.equal(de_novo.ok, false);
    assert.equal(foto(de_novo.estado.jogador), foto(depois), 'nada foi pago de novo');
    assert.equal((await c2.jogo('mundoVivo', 70, 90)).bosses.length, 0, 'o boss vencido sumiu do mapa');
    await c2.fecha();
  } finally { await S.fim(); }
});
test('duelo amistoso: os dois escolhem, o servidor resolve; ninguém perde nada; vitória conta e entra no histórico', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'); armar(S, a.conta.id, 'mulbi', 'zefiko'); armar(S, b.conta.id, 'nubru');
    assert.equal((await a.c.pede('pvp.convidar', { id: 9999 })).ok, false);   // 1.14: no mundo único todos podem se convidar; só não vale para quem não existe ou está offline
    await a.c.pede('amigo.pedir', { id: b.conta.id }); await b.c.pede('amigo.responder', { id: a.conta.id, aceitar: true });
    const antes = JSON.stringify([S.s.hub.sessao(a.conta.id).j, S.s.hub.sessao(b.conta.id).j].map(j => [j.time, j.itens, j.caixotas]));
    assert.ok((await a.c.pede('pvp.convidar', { id: b.conta.id })).ok); const conv = await b.c.aviso('pvp.convite'); assert.equal(conv.de.id, a.conta.id);
    const ini = await b.c.pede('pvp.responder', { de: a.conta.id, aceitar: true }); assert.ok(ini.ok); const iniA = await a.c.aviso('pvp.inicio');
    assert.equal(ini.inicio.s.lados[0].time[0].sp, 'nubru'); assert.equal(iniA.s.lados[0].time[0].sp, 'mulbi');   // cada um se vê do lado 0
    assert.equal((await a.c.jogo('entrarRegiao', 'campo')).ok, false);   // ocupado no duelo
    assert.equal((await a.c.pede('pvp.acao', { a: { t: 'caixa', tipo: 'comum' } })).ok, false); assert.equal((await a.c.pede('pvp.acao', { a: { t: 'hab', id: 'sorvhael_0' } })).ok, false);
    let ra, rb, sA = iniA.s, sB = ini.inicio.s;
    for (let i = 0; i < 80; i++) {
      const acao = (s) => s.pendente.includes(0) ? { t: 'troca', i: s.lados[0].time.findIndex(m => m.hp > 0) } : { t: 'hab', id: s.lados[0].time[s.lados[0].ativo].hab[0] };
      const pa = sA.pendente.length && !sA.pendente.includes(0) ? null : a.c.pede('pvp.acao', { a: acao(sA) }), pb = sB.pendente.length && !sB.pendente.includes(0) ? null : b.c.pede('pvp.acao', { a: acao(sB) });
      ra = pa ? await pa : await a.c.aviso('pvp.turno'); rb = pb ? await pb : await b.c.aviso('pvp.turno'); assert.ok(ra.ok && rb.ok, JSON.stringify([ra.motivo, rb.motivo])); sA = ra.s; sB = rb.s; if (ra.fim) break;
    }
    assert.equal(ra.fim.tipo, 'vitoria'); assert.equal(rb.fim.tipo, 'derrota'); assert.ok(ra.fim.amistoso);
    await a.c.aviso('estado');
    const ja = S.s.hub.sessao(a.conta.id).j, jb = S.s.hub.sessao(b.conta.id).j; assert.equal(ja.cont.pvp, 1); assert.equal(jb.cont.pvp, undefined);
    ja.cont = {}; ja.conquistas = {}; assert.equal(JSON.stringify([ja, jb].map(j => [j.time, j.itens, j.caixotas])), antes);   // times, itens e ouro intactos
    const h = await b.c.pede('historico'); assert.equal(h.lista[0].tipo, 'pvp'); assert.equal(h.lista[0].venceu, false); assert.equal(h.lista[0].com, a.conta.nome);
    assert.ok((await a.c.jogo('entrarRegiao', 'campo')).ok);
  } finally { await S.fim(); }
});
test('duelo: quem cai ou desiste perde; o rival é avisado', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'); armar(S, a.conta.id, 'mulbi'); armar(S, b.conta.id, 'nubru');
    await a.c.pede('amigo.pedir', { id: b.conta.id }); await b.c.pede('amigo.responder', { id: a.conta.id, aceitar: true });
    await a.c.pede('pvp.convidar', { id: b.conta.id }); await b.c.pede('pvp.responder', { de: a.conta.id, aceitar: true }); await a.c.aviso('pvp.inicio');
    await b.c.fecha(); const t = await a.c.aviso('pvp.turno'); assert.equal(t.fim.tipo, 'vitoria');
    assert.equal(S.db.um("SELECT dados FROM historico WHERE tipo = 'pvp'").dados.includes('desconexão'), true);
  } finally { await S.fim(); }
});
test('troca: dupla confirmação, mudar a oferta desfaz o aceite, a troca é atômica e fica no histórico', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'); armar(S, a.conta.id, 'mulbi', 'zefiko'); armar(S, b.conta.id, 'nubru', 'quibo');
    const ja = S.s.hub.sessao(a.conta.id).j, jb = S.s.hub.sessao(b.conta.id).j; ja.time[1].shiny = true; const [dA, dB] = [ja.time[1].id, jb.time[0].id];
    await a.c.pede('amigo.pedir', { id: b.conta.id }); await b.c.pede('amigo.responder', { id: a.conta.id, aceitar: true });
    await a.c.pede('troca.convidar', { id: b.conta.id }); await b.c.aviso('troca.convite'); assert.ok((await b.c.pede('troca.responder', { de: a.conta.id, aceitar: true })).ok);
    assert.equal((await a.c.pede('troca.confirmar')).ok, false);   // ainda não há ofertas
    assert.equal((await a.c.pede('troca.oferecer', { criatura: dB })).ok, false);   // não pode oferecer o que é do outro
    assert.ok((await a.c.pede('troca.oferecer', { criatura: ja.time[0].id })).ok); assert.ok((await b.c.pede('troca.oferecer', { criatura: dB })).ok);
    assert.ok((await b.c.pede('troca.confirmar')).esperando);
    assert.ok((await a.c.pede('troca.oferecer', { criatura: dA })).ok);   // Ana mudou a oferta: o aceite do Beto cai
    b.c.avisos.length = 0; assert.ok((await a.c.pede('troca.confirmar')).esperando); assert.equal(jb.time[0].id, dB);   // nada trocou ainda
    const r = await b.c.pede('troca.confirmar'); assert.ok(r.feita);
    assert.equal(ja.time[1].id, dB); assert.equal(jb.time[0].id, dA); assert.equal(jb.time[0].shiny, true); assert.ok(jb.bestiario.zefiko['2s']); assert.ok(ja.bestiario.nubru['2']);
    const fimA = await a.c.aviso('troca.fim'); assert.ok(fimA.ok); assert.ok((await b.c.aviso('troca.fim')).ok); assert.equal(fimA.recebeu.sp, 'nubru'); assert.equal(fimA.estado.jogador.time[1].id, dB);
    const gravado = id => JSON.parse(S.db.um('SELECT jogador FROM contas WHERE id = ?', id).jogador).time.map(m => m.id);
    assert.ok(gravado(a.conta.id).includes(dB) && !gravado(a.conta.id).includes(dA) && gravado(b.conta.id).includes(dA) && !gravado(b.conta.id).includes(dB));   // nenhuma criatura duplicada nem perdida
    assert.equal((await a.c.pede('historico')).lista[0].tipo, 'troca');
    await a.c.pede('troca.convidar', { id: b.conta.id }); await b.c.pede('troca.responder', { de: a.conta.id, aceitar: true }); await a.c.pede('troca.cancelar'); assert.equal((await b.c.aviso('troca.fim')).ok, false);
  } finally { await S.fim(); }
});

test('servidor: conta gravada antes das casas abre com mapa e sala; a sala vai na presença e o comércio só vale no balcão', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('bia');
    // conta antiga: o JSON do banco não tem mapa nem sala
    await a.c.fecha(); const velho = JSON.parse(S.db.um('SELECT jogador FROM contas WHERE id = ?', a.conta.id).jogador); delete velho.mapa; delete velho.sala; velho.caixotas = 321; velho.time = [criar('mulbi', 8)];
    S.db.faz('UPDATE contas SET jogador = ? WHERE id = ?', JSON.stringify(velho), a.conta.id);
    const ca = await S.ligar(a.token), j = ca.bv.estado.jogador; assert.equal(j.mapa, 'ilha1'); assert.equal(j.sala, null); assert.equal(j.caixotas, 321); assert.equal(j.time[0].sp, 'mulbi');
    assert.equal((await ca.jogo('comprarItem', 'pocao', 1)).ok, false, 'na rua o servidor não vende');
    const e = await ca.jogo('entrarSala', 'loja'); assert.ok(e.ok); assert.equal(e.estado.jogador.sala, 'loja'); assert.equal(e.estado.regiao, 'vila');
    const c = await ca.jogo('comprarItem', 'pocao', 1); assert.ok(c.ok); assert.equal(c.estado.jogador.caixotas, 321 - 10);
    assert.equal((await ca.jogo('entrarSala', 'cofre')).ok, false);
    // presença: quem está no mesmo mundo recebe a sala (a da gravação, não a que o navegador diz)
    const m = await ca.pede('mundo.criar', { nome: 'Teste' }); assert.ok(m.ok, JSON.stringify(m)); const en = await b.c.pede('mundo.entrar', { codigo: m.mundo.codigo }); assert.ok(en.ok, JSON.stringify(en));
    ca.ws.send(JSON.stringify({ t: 'pos', x: 88, y: 200, dir: 3, and: false, reg: 'vila', sala: 'mercado' }));
    let p = await b.c.aviso('pos'); while (p.id !== a.conta.id) p = await b.c.aviso('pos'); assert.equal(p.sala, 'loja'); assert.equal(p.x, 88);
    await ca.jogo('sairSala'); ca.ws.send(JSON.stringify({ t: 'pos', x: 1300, y: 1300, dir: 0, and: true, reg: 'vila', sala: 'loja' }));
    p = await b.c.aviso('pos'); assert.equal(p.sala, null);
    // saiu do jogo dentro de uma casa: a sala fica gravada
    await ca.jogo('entrarSala', 'casa'); await ca.fecha(); const de_novo = await S.ligar(a.token); assert.equal(de_novo.bv.estado.jogador.sala, 'casa'); await de_novo.fecha(); await b.c.fecha();
  } finally { await S.fim(); }
});
test('1.18: amigo recebe o aviso de quem entrou (queda rápida não repete); aviso de atualização; favorito não entra em troca; a distância é medida pelo servidor', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'); await a.c.pede('amigo.pedir', { id: b.conta.id }); await b.c.pede('amigo.responder', { id: a.conta.id, aceitar: true });
    await b.c.fecha(); S.avanca(30000); const b2 = await S.ligar(b.token); await new Promise(ok => setTimeout(ok, 80)); assert.ok(!a.c.avisos.some(x => x.t === 'amigo.entrou'), 'voltou em 30 s: sem aviso');
    await b2.fecha(); S.avanca(180000); const b3 = await S.ligar(b.token), av = await a.c.aviso('amigo.entrou'); assert.equal(av.nome, b.conta.nome);
    assert.equal(S.s.manutencao(60), 2); assert.equal((await b3.aviso('manutencao')).seg, 60);
    armar(S, a.conta.id, 'mulbi', 'plibo'); armar(S, b.conta.id, 'nubru', 'quibo'); const m = S.s.hub.sessao(a.conta.id).j.time[0]; assert.ok((await a.c.jogo('favoritar', m.id)).fav);
    await a.c.pede('troca.convidar', { id: b.conta.id }); await b3.aviso('troca.convite'); await b3.pede('troca.responder', { de: a.conta.id, aceitar: true }); const r = await a.c.pede('troca.oferecer', { criatura: m.id }); assert.equal(r.ok, false); assert.match(r.motivo, /favorito/); await a.c.pede('troca.cancelar');
    const j = S.s.hub.sessao(a.conta.id).j; for (let i = 0; i < 4; i++) { S.avanca(300); a.c.ws.send(JSON.stringify({ t: 'pos', x: 1400 + i * 20, y: 1400, dir: 0, and: true, reg: 'vila' })); await a.c.pede('amigos'); }
    assert.equal(j.cont.andou, 60); await a.c.jogo('andar', 99999, 0); await a.c.jogo('andar', 99999, 200); assert.equal(j.cont.andou, 60, 'o pedido do navegador não conta no online');
  } finally { await S.fim(); }
});
test('servidor: a ilha inteira vale, também a leste do quadro 256 (lá mora o Mestre Bento)', async () => {
  const S = await subir(); try {
    const a = await S.conta('leste'), j = S.s.hub.sessao(a.conta.id).j; armar(S, a.conta.id, 'lelumo'); j.tutorial = { passo: 'fim', feito: true }; const { DESAFIADORES } = await import('../content/desafios.js'), d = DESAFIADORES[0];
    a.c.ws.send(JSON.stringify({ t: 'pos', x: d.x * 16, y: (d.y + 1) * 16, dir: 0, and: true, reg: 'campo' })); await a.c.pede('amigos'); await a.c.jogo('entrarRegiao', 'campo');
    const r = await a.c.jogo('desafiar', d.id); assert.equal(r.ok, true, r.motivo); await a.c.fecha();
  } finally { await S.fim(); }
});
