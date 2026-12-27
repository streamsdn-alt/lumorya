// A rua no servidor (1.22): bater na porta, correio, ranking e o lugar de cada um.
import test from 'node:test'; import assert from 'node:assert/strict'; import crypto from 'node:crypto';
import { abrirBanco } from '../server/db.js';
import { criarServidor } from '../server/servidor.js';
import { criarRng } from '../engine/rng.js';
import { PROTOCOLO } from '../content/versao.js';
import { CORREIO } from '../content/rua.js';
import { semanaDe } from '../content/casa.js';
import { diaReal } from '../engine/jogador.js';
const SENHA = crypto.randomBytes(9).toString('base64url'), T0 = Date.UTC(2026, 2, 10, 15), REL = { t: T0 };
async function subir() {
  const db = abrirBanco(), s = criarServidor({ db, rng: criarRng(42), agora: () => REL.t, html: () => '<!DOCTYPE html>' }); await new Promise(ok => s.http.listen(0, '127.0.0.1', ok)); const base = 'http://127.0.0.1:' + s.http.address().port;
  const conta = async nome => {
    const c = await (await fetch(base + '/api/conta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ login: nome, senha: SENHA, apelido: nome[0].toUpperCase() + nome.slice(1) }) })).json(), ws = new WebSocket(base.replace('http', 'ws') + '/ws'), espera = new Map(), avisos = []; let n = 0;
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.n && espera.has(m.n)) { espera.get(m.n)(m.r || m); espera.delete(m.n); } else avisos.push(m); }; await new Promise(ok => { ws.onopen = ok; });
    const aviso = async tipo => { for (let i = 0; i < 80; i++) { const k = avisos.findIndex(a => a.t === tipo); if (k >= 0) return avisos.splice(k, 1)[0]; await new Promise(ok => setTimeout(ok, 25)); } throw new Error(nome + ': aviso ' + tipo + ' não chegou'); };
    ws.send(JSON.stringify({ t: 'entrar', token: c.token, protocolo: PROTOCOLO })); await aviso('bemvindo'); const pede = (t, o = {}) => new Promise(ok => { const k = ++n; espera.set(k, ok); ws.send(JSON.stringify({ n: k, t, ...o })); });
    const jogo = (metodo, ...args) => pede('jogo', { metodo, args }); await jogo('receberLuz'); return { id: c.conta.id, pede, jogo, aviso, avisos, ws, j: () => s.hub.sessao(c.conta.id).j };
  };
  return { s, db, conta, fim: async () => { await s.fechar(); db.fechar(); } };
}
const amigos = async (a, b) => { await a.pede('amigo.pedir', { id: b.id }); assert.ok((await b.pede('amigo.responder', { id: a.id, aceitar: true })).ok); };
const naRua = async p => { await p.jogo('entrarRegiao', 'vila'); assert.ok((await p.jogo('entrarSala', 'rua')).ok); }, emCasa = async p => { await naRua(p); assert.ok((await p.jogo('entrarSala', 'casa')).ok); };
const roda = (nome, f) => test(nome, async () => { REL.t = T0; const S = await subir(); try { await f(S); } finally { await S.fim(); } });
roda('bater: só amigo, só com o dono em casa, só se ele abrir, e vale uma visita', async S => {
  const a = await S.conta('ana'), b = await S.conta('beto'), c = await S.conta('caio'); await amigos(a, b); await naRua(b); await naRua(c); const bate = () => { REL.t += 10000; return b.pede('visita.bater', { id: a.id }); };
  assert.equal((await c.pede('visita.bater', { id: a.id })).ok, false, 'quem não é amigo não bate'); assert.equal((await b.pede('visita.abrir', { de: a.id, aceitar: true })).ok, false);
  let r = await bate(); assert.ok(r.ok && r.ausente, 'dono fora de casa: só avisa'); assert.ok((await a.aviso('visita.batida')).fora); assert.equal((await a.pede('visita.abrir', { de: b.id, aceitar: true })).ok, false, 'fora de casa não há o que abrir');
  await emCasa(a); r = await bate(); assert.ok(r.ok && !r.ausente); assert.equal((await b.pede('visita.bater', { id: a.id })).ok, false, 'sem insistir'); await a.aviso('visita.batida'); assert.equal((await b.pede('visita.quem')).lista.length, 0);
  assert.ok((await a.pede('visita.abrir', { de: b.id, aceitar: false })).ok); await b.aviso('visita.naoabriu'); assert.equal((await a.pede('visita.abrir', { de: b.id, aceitar: true })).ok, false, 'recusou, acabou');
  await bate(); await a.aviso('visita.batida'); assert.ok((await a.pede('visita.abrir', { de: b.id, aceitar: true })).ok); const v = await b.aviso('visita.abriu'); assert.equal(v.visita.dono, a.id); assert.equal((await a.pede('visita.quem')).lista.length, 1); assert.equal(b.j().sala, 'rua', 'a visita volta para a mesma rua');
  await a.jogo('sairSala'); await b.aviso('visita.fim'); assert.equal((await a.pede('visita.abrir', { de: b.id, aceitar: true })).ok, false, 'a permissão valia só para aquela visita');
  await a.jogo('entrarSala', 'casa'); await bate(); await a.aviso('visita.batida'); REL.t += 50000; assert.equal((await a.pede('visita.abrir', { de: b.id, aceitar: true })).ok, false, 'a batida vence');
  await a.pede('amigo.bloquear', { id: b.id }); assert.equal((await bate()).ok, false, 'bloqueado não bate'); assert.equal((await b.pede('rua')).casas.length, 1, 'nem vê a casa');
  await b.jogo('sairSala'); REL.t += 10000; assert.equal((await b.pede('visita.bater', { id: a.id })).ok, false);
});
roda('dono fora do jogo: ninguém entra, fica o aviso no correio, um por dia', async S => {
  const a = await S.conta('ana'), b = await S.conta('beto'); await amigos(a, b); await naRua(b); a.ws.close(); for (let i = 0; i < 40 && S.s.hub.sessao(a.id); i++) await new Promise(f => setTimeout(f, 25));
  for (let i = 0; i < 3; i++) { REL.t += 10000; const r = await b.pede('visita.bater', { id: a.id }); assert.ok(r.ok && r.ausente); } assert.equal((await b.pede('visita.quem')).lista.length, 0); const rua = await b.pede('rua'); assert.deepEqual(rua.casas.map(c => [c.eu, c.online]), [[true, true], [false, false]]); assert.equal(S.db.um('SELECT COUNT(*) n FROM correio WHERE para = ?', a.id).n, 1);
});
roda('correio: recado limpo e contado, presente uma vez por dia e aberto uma vez só', async S => {
  const a = await S.conta('ana'), b = await S.conta('beto'), c = await S.conta('caio'); await amigos(a, b); for (const t of ['correio.mandar', 'correio.presente', 'correio.pode']) assert.equal((await c.pede(t, { id: a.id, texto: 'oi' })).ok, false, t);
  assert.equal((await b.pede('correio.mandar', { id: a.id, texto: ' \n ' })).ok, false); assert.equal((await b.pede('correio.mandar', { id: a.id, texto: { a: 1 } })).ok, false); assert.ok((await b.pede('correio.mandar', { id: a.id, texto: '<b>oi</b>\u202e ' + 'x'.repeat(300) })).ok); await a.aviso('correio');
  for (let i = 1; i < CORREIO.porDia; i++) assert.ok((await b.pede('correio.mandar', { id: a.id, texto: 'r' + i })).ok); assert.equal((await b.pede('correio.mandar', { id: a.id, texto: 'demais' })).ok, false);
  assert.ok((await b.pede('correio.presente', { id: a.id })).ok); assert.equal((await b.pede('correio.presente', { id: a.id })).ok, false); assert.equal((await a.pede('rua')).correio, CORREIO.porDia + 1);
  const l = (await a.pede('correio.ver')).lista, p = l.find(x => x.tipo === 'presente'), t = l.at(-1).texto; assert.equal(p.texto, '', 'surpresa até abrir'); assert.ok([...t].length <= CORREIO.letras && t.startsWith('<b>oi</b>') && !/[\u202e\n]/.test(t)); assert.equal((await a.pede('rua')).correio, 1, 'só o presente fica esperando');
  assert.equal((await b.pede('correio.abrir', { id: p.id })).ok, false, 'presente dos outros não se abre'); const antes = { ...a.j().itens }, r = await a.pede('correio.abrir', { id: p.id }); assert.ok(r.ok); for (const k in r.itens) assert.equal(a.j().itens[k], (antes[k] || 0) + r.itens[k]); assert.equal((await a.pede('correio.abrir', { id: p.id })).ok, false);
  REL.t += 86400000; assert.ok((await b.pede('correio.presente', { id: a.id })).ok, 'no dia seguinte pode de novo');
});
roda('ranking: ordena, marca quem sou eu e nunca mostra a conta de teste', async S => {
  const a = await S.conta('ana'), b = await S.conta('beto'), c = await S.conta('caio'), n = semanaDe(diaReal(T0)); a.j().semana = { n, especies: 3, shiny: 0, antes: { n: n - 1, especies: 9, shiny: 1 } }; b.j().semana = { n, especies: 7, shiny: 2, antes: null }; c.j().semana = { n, especies: 90, shiny: 90, antes: { n: n - 1, especies: 99, shiny: 99 } }; c.j().foraDoRanking = true; a.j().recordes.joao = 9000; b.j().recordes.joao = 4000; c.j().recordes.joao = 1;
  const r = await a.pede('ranking'); assert.deepEqual(r.especies.map(x => [x.lugar, x.id, x.v, x.eu]), [[1, b.id, 7, false], [2, a.id, 3, true]]); assert.deepEqual(r.shiny.map(x => x.id), [b.id]); assert.deepEqual(r.campeao.map(x => x.id), [b.id, a.id]); assert.equal(r.antes.especies.id, a.id); assert.ok(!JSON.stringify(r).includes('Téo')); const q = await c.pede('ranking'); assert.ok(q.fora && !JSON.stringify(q).includes('Téo'));
});
roda('na rua cada um manda o lugar pelo terreno; fora dela o terreno não vai', async S => {
  const a = await S.conta('ana'), b = await S.conta('beto'); await amigos(a, b); await naRua(b); await naRua(a); const manda = o => b.ws.send(JSON.stringify({ t: 'pos', dir: 0, and: true, reg: 'vila', ...o })); a.avisos.length = 0; manda({ x: 40, y: 270, lote: a.id }); let p; do p = await a.aviso('pos'); while (p.x !== 40); assert.deepEqual([p.sala, p.lote], ['rua', a.id]);
  manda({ x: 41, y: 270, lote: { x: 1 } }); do p = await a.aviso('pos'); while (p.x !== 41); assert.equal(p.lote, undefined); await b.jogo('sairSala'); manda({ x: 42, y: 270, lote: a.id }); do p = await a.aviso('pos'); while (p.x !== 42); assert.equal(p.lote, undefined);
});
