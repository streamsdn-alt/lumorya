// O servidor em memória e os clientes de teste, usados por mais de um arquivo de teste.
import { abrirBanco } from '../server/db.js';
import { criarServidor } from '../server/servidor.js';
import { criarRng } from '../engine/rng.js';
import { PROTOCOLO } from '../content/versao.js';
import { criar } from '../engine/criatura.js';

export const SENHA = 'senha-de-teste-123';   // só para estes testes, contra um servidor local em memória
export async function subir(o = {}) {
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
export const armar = (S, id, ...sps) => { const j = S.s.hub.sessao(id).j; for (const sp of sps) { const m = criar(sp, 30, { est: 2 }); j.time.push(m); } };
