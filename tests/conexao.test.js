// Conexões difíceis: a mesma conta em dois aparelhos e mensagens estragadas. Nada disso pode apagar progresso, duplicar coisa nem derrubar o servidor.
import test from 'node:test'; import assert from 'node:assert/strict'; import WS from 'ws';
import { abrirBanco } from '../server/db.js'; import { criarServidor } from '../server/servidor.js'; import { criarRng } from '../engine/rng.js'; import { PROTOCOLO } from '../content/versao.js';
const SENHA = 'senha-de-teste-123', espera = ms => new Promise(ok => setTimeout(ok, ms));   // só para estes testes, contra um servidor local em memória
async function subir() {
  const db = abrirBanco(), s = criarServidor({ db, rng: criarRng(7), html: () => '<!DOCTYPE html>' }); await new Promise(ok => s.http.listen(0, '127.0.0.1', ok)); const base = 'http://127.0.0.1:' + s.http.address().port;
  const conta = async nome => (await fetch(base + '/api/conta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ login: nome, senha: SENHA, apelido: nome }) })).json();
  const crua = () => new Promise((ok, erro) => { const w = new WS(base.replace('http', 'ws') + '/ws'); w.lidas = []; w.on('message', d => w.lidas.push(JSON.parse(d))); w.on('open', () => ok(w)); w.on('error', erro); });
  const entrar = async token => { const w = await crua(); w.send(JSON.stringify({ t: 'entrar', token, protocolo: PROTOCOLO })); for (let i = 0; i < 80 && !w.lidas.some(m => m.t === 'bemvindo'); i++) await espera(20); assert.ok(w.lidas.some(m => m.t === 'bemvindo'), 'entrou'); return w; };
  return { s, db, conta, crua, entrar, vivo: async () => (await fetch(base + '/')).status, fim: async () => { await s.fechar(); db.fechar(); } };
}
test('entrar em outro aparelho: o antigo não grava mais nada, nem pedindo nem ao cair', async () => {
  const S = await subir(); try {
    const c = await S.conta('ana'), id = c.conta.id, velho = await S.entrar(c.token); velho._socket.pause();   // o aparelho antigo não lê o aviso de que saiu: segue mandando
    const novo = await S.entrar(c.token), ses = S.s.hub.sessao(id); ses.j.caixotas = 7777; S.s.contas.gravar(id, ses.j); const guardado = () => S.s.contas.jogador({ id }).caixotas;
    velho.send(JSON.stringify({ n: 1, t: 'jogo', metodo: 'entrarRegiao', args: ['vila'] })); await espera(150); assert.equal(guardado(), 7777, 'o pedido do aparelho antigo gravou por cima');
    velho.terminate(); await espera(150); assert.equal(guardado(), 7777, 'a queda do aparelho antigo gravou por cima'); assert.equal(S.s.hub.sessao(id), ses); novo.close(); await espera(100); assert.equal(guardado(), 7777);
  } finally { await S.fim(); }
});
test('mensagens estragadas não derrubam o servidor nem mudam o progresso', async () => {
  const S = await subir(), rejeitou = []; const pega = e => rejeitou.push(e); process.on('unhandledRejection', pega); try {
    const c = await S.conta('bia'), id = c.conta.id, lixo = [null, {}, [], 1e99, -1, '', '__proto__', 'constructor', { toString: 1 }, true, 'x'.repeat(5000)];
    for (const token of lixo) { const w = await S.crua(); w.send(JSON.stringify({ t: 'entrar', token, protocolo: PROTOCOLO })); await espera(15); w.terminate(); }
    const tipos = 'pos jogo cla.ver cla.criar cla.convidar cla.responder cla.papel cla.passar cla.tirar cla.sair cla.ranking amigos amigo.buscar amigo.pedir amigo.responder amigo.remover amigo.bloquear mundo.criar mundo.entrar mundo.convidar mundo.pedir mundo.quem pvp.convidar pvp.responder pvp.acao troca.convidar troca.responder troca.oferecer troca.confirmar troca.cancelar banca.ver banca.por banca.tirar banca.comprar loja.ver loja.comprar gesto visita.convidar visita.responder visita.sair visita.tirar visita.bater visita.abrir correio.mandar correio.presente correio.abrir ranking perfil historico chat.dizer __proto__'.split(' ');
    const metodos = [...Object.getOwnPropertyNames(Object.getPrototypeOf(S.s.hub.sessao(id) || (await S.entrar(c.token), S.s.hub.sessao(id)))), '__proto__', 'constructor', 'toString']; let w = await S.entrar(c.token), n = 0; const manda = async o => { if (n && n % 35 === 0) { w.close(); w = await S.entrar(c.token); } n++; w.send(JSON.stringify({ n, ...o })); };
    for (const t of tipos) { const v = lixo[n % lixo.length]; await manda({ t, id: v, de: v, x: v, y: v, reg: v, nome: v, texto: v, codigo: v, criatura: v, metodo: v, args: v, a: v, g: v, tipo: v, que: v, q: v, preco: v }); }
    for (const v of lixo) await manda({ t: 'pos', x: v, y: v, reg: v, dir: v, lote: v });
    for (const metodo of metodos) await manda({ t: 'jogo', metodo, args: [lixo[n % lixo.length], lixo[(n + 3) % lixo.length]] });
    await espera(200); assert.equal(await S.vivo(), 200); assert.deepEqual(rejeitou.map(e => e.message), []); const j = S.s.contas.jogador({ id }); assert.ok(Number.isFinite(j.caixotas) && j.caixotas >= 0); for (const [k, q] of Object.entries(j.itens)) assert.ok(Number.isInteger(q) && q >= 0, k); assert.equal({}.poluido, undefined); w.close();
  } finally { process.off('unhandledRejection', pega); await S.fim(); }
});
