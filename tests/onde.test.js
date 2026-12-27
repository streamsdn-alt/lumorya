// 0.8.4: quem sai do jogo volta no mesmo lugar. Quem guarda é o servidor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abrirBanco } from '../server/db.js';
import { criarServidor } from '../server/servidor.js';
import { criarRng } from '../engine/rng.js';
import { PROTOCOLO } from '../content/versao.js';
import { Sessao } from '../engine/sessao.js';
import { novoJogador, normalizar } from '../engine/jogador.js';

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
const pos = async (c, x, y, reg, sala = null, dir = 2) => { c.ws.send(JSON.stringify({ t: 'pos', x, y, dir, and: false, reg, sala })); await c.pede('amigos'); };   // o pedido seguinte garante que a posição já foi lida
const CAMPO = [218 * 16, 185 * 16];

test('sair e voltar: a conta recebe o mesmo ponto, e o servidor já sabe a região', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'); assert.equal(a.c.bv.estado.jogador.onde, null); await pos(a.c, ...CAMPO, 'campo'); await a.c.fecha();
    const b = await S.ligar(a.token); assert.deepEqual(b.bv.estado.jogador.onde, { mapa: 'ilha1', sala: null, x: CAMPO[0], y: CAMPO[1], dir: 2 }); assert.equal(S.s.hub.sessao(a.conta.id).regiao, 'campo');
  } finally { await S.fim(); }
});
test('posição estranha não é guardada: região fechada, sala que não é a da conta, casa dos outros', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), j = () => S.s.hub.sessao(a.conta.id).j, ses = S.s.hub.sessao(a.conta.id); await pos(a.c, ...CAMPO, 'campo'); const bom = structuredClone(j().onde); assert.ok(bom);
    await pos(a.c, 100, 90, 'campo', 'farol'); assert.deepEqual(j().onde, bom); await pos(a.c, 100, 90, 'campo', 'casa:999'); assert.deepEqual(j().onde, bom);
    const j2 = novoJogador(); j2.mapa = 'ilha2'; const s2 = new Sessao(j2, criarRng(1)), m = s2.m, i = m.reg.findIndex((r, k) => regiao(m, k) === 'altar'); assert.ok(i > 0); assert.equal(s2.guardarLugar((i % m.w) * 16 + 8, Math.floor(i / m.w) * 16 + 8), false); assert.ok(!j2.onde);
    assert.equal(ses.guardarLugar(NaN, 3), false); assert.deepEqual(j().onde, bom);
  } finally { await S.fim(); }
});
const { regiaoEm } = await import('../engine/mundo.js'); const regiao = (m, i) => (regiaoEm(m, i % m.w, Math.floor(i / m.w)) || {}).id;
test('conta antiga, sem lugar guardado ou com um lugar quebrado, entra normalmente e começa na cidade', () => {
  const antiga = novoJogador(); antiga.caixotas = 77; delete antiga.onde; normalizar(antiga); assert.equal(antiga.onde, null); assert.equal(antiga.caixotas, 77); assert.equal(new Sessao(antiga, criarRng(1)).regiao, 'vila');
  for (const ruim of ['x', 3, {}, { mapa: 'nada', x: 1, y: 1 }, { mapa: 'ilha1', x: null, y: 2 }]) { const j = novoJogador(); j.onde = ruim; normalizar(j); assert.equal(j.onde, null); }
  const outra = novoJogador(); outra.mapa = 'ilha2'; outra.onde = { mapa: 'ilha1', sala: null, x: CAMPO[0], y: CAMPO[1], dir: 0 }; normalizar(outra); assert.equal(new Sessao(outra, criarRng(1)).regiao, 'vitral');
});
