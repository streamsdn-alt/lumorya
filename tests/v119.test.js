// 1.19: economia nova, casa que se edita, roupas e móveis, tarefas do dia, perfil, visitas e troca
import test from 'node:test';
import assert from 'node:assert/strict';
import { abrirBanco } from '../server/db.js';
import { criarServidor } from '../server/servidor.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { Sessao } from '../engine/sessao.js';
import { criarRng } from '../engine/rng.js';
import { criar } from '../engine/criatura.js';
import { PROTOCOLO } from '../content/versao.js';
import { MOBILIA, TAMANHOS } from '../content/casa.js';
import { ROUPAS, roupasDaSemana } from '../content/roupas.js';
import { naoCabe, casaNova, medidas, baseDe, lugarPara } from '../engine/casa.js';
import { gerarSala } from '../engine/mundo.js';
import { DIARIAS } from '../content/diarias.js';

const T0 = 1.8e12, SENHA = 'senha-de-teste-123';   // só para o servidor local em memória
function sessao(caixotas = 9000) { const s = new Sessao(novoJogador(), criarRng(7), { agora: () => T0, quem: 77 }); s.chamar('escolherInicial', ['lumis']); s.j.caixotas = caixotas; return s; }
const entra = (s, sala) => { s.chamar('entrarRegiao', ['vila']); const r = s.chamar('entrarSala', [sala]); assert.ok(r.ok, r.motivo); };

test('conta antiga: o saldo é ajustado uma vez só, monstros e itens ficam, e casa, roupas e perfil nascem prontos', () => {
  for (const [antes, depois] of [[0, 0], [76, 76], [868, 868], [1000, 1000], [30380, 8345], [1002030, 251258]]) {
    const j = novoJogador(); for (const k of ['economia', 'casa', 'roupas', 'perfil', 'diarias', 'saldoAntes']) delete j[k]; j.caixotas = antes; j.time = [criar('lumis', 12), criar('gotal', 9)]; j.armazem = [criar('brotto', 5)]; j.itens = { caixa: 7, pocao: 3 };
    const ids = [...j.time, ...j.armazem].map(m => m.id), n = normalizar(JSON.parse(JSON.stringify(j))); assert.equal(n.caixotas, depois); if (antes !== depois) assert.equal(n.saldoAntes, antes);
    assert.deepEqual([...n.time, ...n.armazem].map(m => m.id), ids); assert.equal(n.itens.caixa, 7); assert.ok(n.casa.itens.length > 3); assert.deepEqual(n.roupas, {}); assert.ok(n.perfil);
    assert.equal(normalizar(JSON.parse(JSON.stringify(n))).caixotas, depois, 'ler de novo não desconta outra vez');
  }
});
test('casa: a peça comprada vai para a casa, anda, gira, guarda; nada fica fora do chão nem fecha a porta', () => {
  const s = sessao(); entra(s, 'moveis'); assert.equal(s.chamar('porMovel', ['sofa']).ok, false, 'arrumar só dentro de casa');
  const r = s.chamar('comprarMovel', ['sofa', 2]); assert.ok(r.ok, r.motivo); assert.equal(s.j.caixotas, 9000 - 2 * MOBILIA.sofa.preco); assert.equal(s.j.casa.guardados.sofa, 2);
  for (const q of [0, -1, 1.5, 99, '2']) assert.equal(s.chamar('comprarMovel', ['sofa', q]).ok, false); assert.equal(s.chamar('comprarMovel', ['constructor', 1]).ok, false);
  s.chamar('sairSala', []); entra(s, 'casa'); assert.equal(s.chamar('comprarMovel', ['sofa', 1]).ok, false, 'comprar só no balcão');
  const p = s.chamar('porMovel', ['sofa']); assert.ok(p.ok, p.motivo); assert.equal(s.j.casa.guardados.sofa, 1); const it = s.j.casa.itens.find(i => i.n === p.n), M = medidas(s.j.casa);
  assert.equal(s.chamar('moverMovel', [p.n, -3, 5, 0, 0]).ok, false); assert.equal(s.chamar('moverMovel', [p.n, M.porta[0], M.h - 2, 0, 0]).ok, false, 'a soleira fica livre'); assert.equal(s.chamar('moverMovel', [p.n, NaN, 5, 0, 0]).ok, false); assert.equal(s.chamar('moverMovel', [9999, 3, 5, 0, 0]).ok, false);
  assert.ok(s.chamar('moverMovel', [p.n, it.x, it.y, 1, 2]).ok); assert.equal(s.j.casa.itens.find(i => i.n === p.n).c, 2); assert.ok(s.chamar('guardarMovel', [p.n]).ok); assert.equal(s.j.casa.guardados.sofa, 2);
  for (const i of s.j.casa.itens) if (MOBILIA[i.id].fixo) assert.equal(s.chamar('guardarMovel', [i.n]).ok, false, 'peça fixa não sai');
  s.chamar('sairSala', []); entra(s, 'moveis'); const c0 = s.j.caixotas; assert.ok(s.chamar('venderMovel', ['sofa']).ok); assert.equal(s.j.caixotas, c0 + MOBILIA.sofa.preco / 2); assert.ok(s.chamar('crescerCasa', []).ok); assert.equal(s.j.casa.tam, 1); assert.equal(medidas(s.j.casa).w, TAMANHOS[1].w); for (const i of s.j.casa.itens) assert.equal(naoCabe(s.j.casa, i), null, i.id + ' continua num lugar válido');
});
test('casa: todo móvel acha lugar numa casa vazia, e a sala gerada deixa andar da porta até o meio', () => {
  for (const tam of [0, 1, 2]) for (const id in MOBILIA) { const c = casaNova(); c.tam = tam; c.itens = []; const it = lugarPara(c, id, 0); assert.ok(it, id); assert.equal(naoCabe(c, { ...it, n: 1 }), null, id); const b = baseDe(it); assert.ok(b.w > 0 && b.h > 0); }
  const m = gerarSala('casa', casaNova()); assert.equal(m.sala, 'casa'); assert.equal(m.w, TAMANHOS[0].w);
});
test('roupas: só veste o que comprou; peça da semana só na semana dela; ninguém paga duas vezes', () => {
  const s = sessao(3000), id = Object.keys(ROUPAS).find(k => !ROUPAS[k].semana); assert.equal(s.chamar('comprarRoupa', [id]).ok, false); entra(s, 'atelie'); const r = s.chamar('comprarRoupa', [id]); assert.ok(r.ok, r.motivo); assert.equal(s.j.caixotas, 3000 - ROUPAS[id].preco); assert.equal(s.chamar('comprarRoupa', [id]).ok, false); assert.equal(s.chamar('comprarRoupa', ['__proto__']).ok, false);
  const fora = Object.keys(ROUPAS).find(k => ROUPAS[k].semana && !roupasDaSemana(s.dia()).includes(k)); if (fora) assert.equal(s.chamar('comprarRoupa', [fora]).ok, false); s.j.caixotas = 1; const outra = Object.keys(ROUPAS).find(k => !ROUPAS[k].semana && k !== id); assert.equal(s.chamar('comprarRoupa', [outra]).ok, false); assert.equal(s.j.caixotas, 1);
});
test('tarefas do dia: três diferentes, pagas uma vez, iguais para a mesma pessoa no mesmo dia', () => {
  const s = sessao(0), d = s.diarias(); assert.equal(d.lista.length, DIARIAS.quantas); assert.deepEqual(s.diarias(), d); s.j.diarias.lista = [{ id: 'carinho2', n: 1 }, { id: 'bau1', n: 1, feita: 1 }, { id: 'vencer3', n: 3, feita: 1 }];
  s.tarefa('carinho'); const v = s.j.caixotas; assert.ok(v > 0); assert.equal(s.fez.length, 2, 'a tarefa e o extra das três'); s.tarefa('carinho'); s.tarefa('carinho'); assert.equal(s.j.caixotas, v, 'não paga de novo'); assert.ok(s.diarias().extra);
});
test('perfil: título só dos conquistados, vitrine só com os seus', () => {
  const s = sessao(), id = s.j.time[0].id; assert.equal(s.chamar('ajustarPerfil', [{ titulo: 'inventado' }]).ok, false); const r = s.chamar('ajustarPerfil', [{ vitrine: [id, id, 'de_outro'], soAmigos: true }]); assert.ok(r.ok); assert.equal(r.perfil.vitrine.length, 1); assert.equal(s.j.perfil.soAmigos, true); for (const ruim of [null, 5, 'x']) assert.equal(s.chamar('ajustarPerfil', [ruim]).ok, false);
});

async function subir() {
  const db = abrirBanco(), s = criarServidor({ db, rng: criarRng(42), agora: () => T0, html: () => '<!DOCTYPE html>' }); await new Promise(ok => s.http.listen(0, '127.0.0.1', ok)); const base = 'http://127.0.0.1:' + s.http.address().port;
  const conta = async nome => {
    const c = await (await fetch(base + '/api/conta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ login: nome, senha: SENHA, apelido: nome[0].toUpperCase() + nome.slice(1) }) })).json(), ws = new WebSocket(base.replace('http', 'ws') + '/ws'), espera = new Map(), avisos = []; let n = 0;
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.n && espera.has(m.n)) { espera.get(m.n)(m.r || m); espera.delete(m.n); } else avisos.push(m); }; await new Promise(ok => { ws.onopen = ok; });
    const aviso = async tipo => { for (let i = 0; i < 80; i++) { const k = avisos.findIndex(a => a.t === tipo); if (k >= 0) return avisos.splice(k, 1)[0]; await new Promise(ok => setTimeout(ok, 25)); } throw new Error(nome + ': aviso ' + tipo + ' não chegou'); };
    ws.send(JSON.stringify({ t: 'entrar', token: c.token, protocolo: PROTOCOLO })); await aviso('bemvindo'); const pede = (t, o = {}) => new Promise(ok => { const k = ++n; espera.set(k, ok); ws.send(JSON.stringify({ n: k, t, ...o })); });
    const jogo = (metodo, ...args) => pede('jogo', { metodo, args }); await jogo('escolherInicial', 'lumis'); return { id: c.conta.id, pede, jogo, aviso, avisos, ws, j: () => s.hub.sessao(c.conta.id).j };
  };
  return { s, conta, fim: async () => { await s.fechar(); db.fechar(); } };
}
const amigos = async (a, b) => { await a.pede('amigo.pedir', { id: b.id }); assert.ok((await b.pede('amigo.responder', { id: a.id, aceitar: true })).ok); };
test('visita: só amigo convidado por quem está dentro; visita não mexe em nada; o dono sai e a visita acaba', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'), c = await S.conta('caio'); await amigos(a, b);
    assert.equal((await a.pede('visita.convidar', { id: b.id })).ok, false, 'o dono precisa estar em casa'); assert.equal((await b.pede('visita.responder', { de: a.id, aceitar: true })).ok, false, 'sem convite ninguém entra');
    await a.jogo('entrarRegiao', 'vila'); assert.ok((await a.jogo('entrarSala', 'casa')).ok); assert.equal((await a.pede('visita.convidar', { id: c.id })).ok, false, 'só amigos');
    assert.ok((await a.pede('visita.convidar', { id: b.id })).ok); await b.aviso('visita.convite'); const r = await b.pede('visita.responder', { de: a.id, aceitar: true }); assert.ok(r.ok, r.motivo); assert.equal(r.visita.dono, a.id); await a.aviso('visita.chegou');
    const antes = JSON.stringify(a.j().casa), dele = JSON.stringify(b.j().casa); for (const p of [['moverMovel', 1, 3, 6, 0, 0], ['guardarMovel', 1], ['porMovel', 'sofa'], ['usarAcabamento', 'piso', 'assoalho']]) assert.equal((await b.jogo(...p)).ok, false, p[0]); assert.equal(JSON.stringify(a.j().casa), antes); assert.equal(JSON.stringify(b.j().casa), dele);
    const it = a.j().casa.itens.find(i => !MOBILIA[i.id].fixo); assert.ok((await a.jogo('guardarMovel', it.n)).ok); assert.ok(!(await b.aviso('visita.casa')).visita.casa.itens.some(i => i.n === it.n), 'quem visita vê a mudança');
    assert.equal((await a.pede('visita.quem')).lista.length, 1); await a.jogo('sairSala'); await b.aviso('visita.fim'); assert.equal((await b.pede('visita.responder', { de: a.id, aceitar: true })).ok, false, 'o convite valia só para aquela visita');
  } finally { await S.fim(); }
});
test('troca: dois OK, mudar a criatura desmarca os dois, favorito não vai; perfil só para amigos fica fechado', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'); for (const x of [a, b]) x.j().time.push(criar('gotal', 8), criar('brotto', 9));
    await a.pede('troca.convidar', { id: b.id }); await b.aviso('troca.convite'); assert.ok((await b.pede('troca.responder', { de: a.id, aceitar: true })).ok); const ma = a.j().time[1].id, mb = b.j().time[2].id, ma2 = a.j().time[2].id;
    a.j().time[0].fav = true; assert.equal((await a.pede('troca.oferecer', { criatura: a.j().time[0].id })).ok, false); await a.pede('troca.oferecer', { criatura: ma }); await b.pede('troca.oferecer', { criatura: mb }); await b.pede('troca.confirmar');
    await new Promise(ok => setTimeout(ok, 120)); b.avisos.length = 0; await a.pede('troca.oferecer', { criatura: ma2 }); const v = JSON.stringify(await b.aviso('troca.estado')); assert.ok(v.includes('"euOk":false') && v.includes('"rosto"') && v.includes('"attr"'), 'desmarcou e mostra a ficha'); await a.pede('troca.confirmar'); assert.ok(a.j().time.some(m => m.id === ma2), 'um OK só não troca');
    await b.pede('troca.confirmar'); const f = await a.aviso('troca.fim'); assert.ok(f.ok); assert.equal(f.recebeu.id, mb); assert.ok(a.j().time.some(m => m.id === mb) && b.j().time.some(m => m.id === ma2));
    assert.ok((await b.pede('perfil', { id: a.id })).perfil); await a.jogo('ajustarPerfil', { soAmigos: true }); const p = await b.pede('perfil', { id: a.id }); assert.ok(p.fechado && !p.perfil); await amigos(a, b); assert.ok((await b.pede('perfil', { id: a.id })).perfil);
  } finally { await S.fim(); }
});
