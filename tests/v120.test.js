// 1.20: portais, montaria (nadar e voar), obstáculos e a presença de quem está montado
import test from 'node:test';
import assert from 'node:assert/strict';
import { abrirBanco } from '../server/db.js';
import { criarServidor } from '../server/servidor.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { Sessao } from '../engine/sessao.js';
import { criarRng } from '../engine/rng.js';
import { criar } from '../engine/criatura.js';
import { gerarMundo, ehSolido } from '../engine/mundo.js';
import { portaisDe, obstaculosDe, quemLeva, leva } from '../engine/caminhos.js';
import { pontosDeExploracao } from '../engine/exploracao.js';
import { REGIOES } from '../content/regioes.js';
import { ESPECIES } from '../content/especies.js';
import { MONTARIA, OBSTACULO } from '../content/caminhos.js';
import { PROTOCOLO } from '../content/versao.js';

const DIA = 86400000, T0 = 1.8e12, SENHA = 'senha-de-teste-123', M = { ilha1: gerarMundo('ilha1'), ilha2: gerarMundo('ilha2') };   // senha só do servidor local em memória
const nova = (relogio = { t: T0 }) => { const s = new Sessao(novoJogador(), criarRng(7), { agora: () => relogio.t, quem: 77 }); s.chamar('escolherInicial', ['lumis']); return s; };
const vai = (s, x, y) => s.chamar('andar', [x * 16, y * 16]), portal = id => portaisDe(M[REGIOES.find(r => r.id === id).mapa]).find(p => p.id === id);

test('mapa: um portal por região, com chão livre em volta, alcançável a pé e sempre no mesmo lugar; nada do mapa muda', () => {
  for (const [k, m] of Object.entries(M)) {
    const antes = JSON.stringify([Array.from(m.chao), Array.from(m.solido), Array.from(m.obj), m.pontos]), L = portaisDe(m), O = obstaculosDe(m);
    assert.equal(JSON.stringify([Array.from(m.chao), Array.from(m.solido), Array.from(m.obj), m.pontos]), antes); assert.deepEqual([L, O], [portaisDe(gerarMundo(k)), obstaculosDe(gerarMundo(k))], 'igual no navegador e no servidor');
    assert.deepEqual(L.map(p => p.id).sort(), REGIOES.filter(r => r.mapa === k).map(r => r.id).sort());
    const visto = new Uint8Array(m.w * m.h), fila = [[Math.floor(m.inicio.x), Math.floor(m.inicio.y)]]; visto[fila[0][1] * m.w + fila[0][0]] = 1;
    for (let i = 0; i < fila.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = fila[i][0] + a, y = fila[i][1] + b; if (!ehSolido(m, x, y) && !visto[y * m.w + x]) { visto[y * m.w + x] = 1; fila.push([x, y]); } }
    for (const p of L) {
      const x = Math.floor(p.x), y = Math.floor(p.y); assert.ok(visto[y * m.w + x], p.id); assert.equal(REGIOES[m.reg[y * m.w + x]].id, p.regiao);
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) assert.ok(!ehSolido(m, x + a, y + b), p.id + ': cabe');
      for (const q of [...m.portas, ...m.pontos, ...m.npcs, ...pontosDeExploracao(m)]) assert.ok(Math.hypot(q.x - p.x, q.y - p.y) >= 2.5, `${p.id} em cima de ${q.id}`);
    }
    for (const o of O) { assert.ok(ehSolido(m, o.tx, o.ty)); assert.ok(o.tiles.some(([x, y]) => [[0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => visto[(y + b) * m.w + x + a])), o.id + ': dá para chegar'); assert.ok(o.hab === OBSTACULO.tipos[o.tipo]); }
    for (const r of REGIOES.filter(q => q.mapa === k && q.niveis && q.niveis[0] !== q.niveis[1])) assert.equal(O.filter(o => o.regiao === r.id && !o.toca).length, 2, r.id);
  }
});
test('portais: acende quem chega perto; só se viaja de um portal aceso a outro; região trancada continua trancada', () => {
  const s = nova(), V = portal('vila'), C = portal('campo'), L = portal('lago'); assert.deepEqual(s.j.portais, {});
  assert.equal(s.chamar('viajar', ['campo']).ok, false); vai(s, V.x + 20, V.y); assert.equal(s.chamar('acenderPortal', ['vila']).ok, false, 'longe');
  vai(s, V.x + 1, V.y); const r = s.chamar('acenderPortal', ['vila']); assert.ok(r.ok && r.nova); assert.equal(s.chamar('acenderPortal', ['vila']).nova, false);
  assert.equal(s.chamar('acenderPortal', ['campo']).ok, false, 'de outra região não acende'); assert.match(s.chamar('viajar', ['campo']).motivo, /apagado/);
  s.chamar('entrarRegiao', ['campo']); vai(s, C.x, C.y); assert.ok(s.chamar('acenderPortal', ['campo']).ok);
  assert.equal(s.chamar('viajar', ['campo']).ok, false, 'já está lá'); const v = s.chamar('viajar', ['vila']); assert.ok(v.ok); assert.deepEqual([v.x, v.y], [V.x, V.y]); assert.equal(s.regiao, 'vila');
  s.j.portais.pedreira = 1; assert.equal(s.chamar('viajar', ['pedreira']).ok, false, 'trancada'); assert.equal(s.regiao, 'vila'); for (const x of ['praia', 'x', null, '__proto__', {}]) assert.equal(s.chamar('viajar', [x]).ok, false);
  s.chamar('entrarSala', ['loja']); assert.equal(s.chamar('viajar', ['campo']).ok, false, 'de dentro de casa não'); s.chamar('sairSala', []);
  vai(s, V.x + 30, V.y); assert.equal(s.chamar('viajar', ['campo']).ok, false, 'longe do portal'); assert.ok(L);
});
test('conta antiga: as regiões já visitadas começam com o portal aceso; nada se perde e abrir de novo não muda nada', () => {
  const j = novoJogador(); delete j.portais; delete j.quebrados; j.descobertas = { vila: 1, campo: 1, bosque: 1 }; j.caixotas = 500; j.time = [criar('lumis', 9)];
  const n = normalizar(JSON.parse(JSON.stringify(j))); assert.deepEqual(n.portais, { vila: 1, campo: 1, bosque: 1 }); assert.deepEqual(n.quebrados, {}); assert.equal(n.caixotas, 500); assert.equal(n.time[0].sp, 'lumis');
  const d = normalizar(JSON.parse(JSON.stringify({ ...n, descobertas: { ...n.descobertas, lago: 1 } }))); assert.equal(d.portais.lago, undefined, 'só na primeira vez');
});
test('montaria: Água nada, Vento voa (o segundo tipo também vale), acordado e no time; em casa e em batalha não', () => {
  for (const [sp, E] of Object.entries(ESPECIES)) for (const k of ['nadar', 'voar']) assert.equal(leva({ sp, hp: 5 }, k), [E.el, E.el2].includes(MONTARIA[k].el), sp);
  const s = nova(); assert.equal(s.chamar('montar', ['voar']).ok, false); assert.match(s.chamar('montar', ['nadar']).motivo, /Água/); for (const x of ['correr', null, 'constructor']) assert.equal(s.chamar('montar', [x]).ok, false);
  const ag = Object.keys(ESPECIES).find(k => ESPECIES[k].el === 'agua'), ve = Object.keys(ESPECIES).find(k => ESPECIES[k].el === 'vento'); s.j.time.push(criar(ag, 8), criar(ve, 8));
  assert.equal(quemLeva(s.j.time, 'nadar').sp, ag); const r = s.chamar('montar', ['voar']); assert.ok(r.ok); assert.equal(r.id, s.j.time[2].id); assert.deepEqual(s.montado(), { modo: 'voar', sp: ve, est: s.j.time[2].est, shiny: false });
  s.j.time[2].hp = 0; assert.equal(s.montado(), null, 'desmaiado não leva'); assert.equal(s.chamar('montar', ['voar']).ok, false); s.j.time[2].hp = 5;
  s.chamar('montar', ['nadar']); assert.equal(s.montado().modo, 'nadar'); s.chamar('entrarSala', ['loja']); assert.equal(s.montado(), null); assert.equal(s.chamar('montar', ['nadar']).ok, false); s.chamar('sairSala', []);
  s.chamar('desmontar', []); assert.equal(s.montado(), null);
});
test('obstáculos: pedem a força certa, pagam uma vez por dia e voltam no dia seguinte', () => {
  const rel = { t: T0 }, s = nova(rel), O = obstaculosDe(M.ilha1).filter(o => o.regiao === 'campo' && !o.toca), pedra = O.find(o => o.tipo === 'rachada'), mato = O.find(o => o.tipo === 'espinheiro'); s.chamar('entrarRegiao', ['campo']);
  assert.equal(s.chamar('quebrar', [pedra.id]).falta, 'terra', 'o Quibo é de Fogo'); const antes = s.j.caixotas, r = s.chamar('quebrar', [mato.id]); assert.ok(r.ok); assert.equal(s.j.caixotas, antes + r.moedas); assert.equal(r.moedas, OBSTACULO.premio(1));
  assert.equal(s.chamar('quebrar', [mato.id]).ok, false, 'uma vez por dia'); vai(s, mato.x + 30, mato.y); rel.t += DIA; assert.equal(s.chamar('quebrar', [mato.id]).ok, false, 'longe'); vai(s, mato.x, mato.y + 1); assert.ok(s.chamar('quebrar', [mato.id]).ok); assert.equal(Object.keys(s.j.quebrados).length, 1, 'os de ontem são esquecidos');
  s.chamar('entrarRegiao', ['vila']); assert.equal(s.chamar('quebrar', [mato.id]).ok, false); for (const x of ['x', null, {}]) assert.equal(s.chamar('quebrar', [x]).ok, false);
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
test('online: os outros veem em quem a pessoa está montada, e o portal é conferido pela posição', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'); await a.jogo('escolherInicial', 'lumis'); a.j().time.push(criar(Object.keys(ESPECIES).find(k => ESPECIES[k].el === 'vento'), 8));
    assert.ok((await a.jogo('montar', 'voar')).ok); const V = portal('vila'), manda = (x, y) => a.ws.send(JSON.stringify({ t: 'pos', x: x * 16, y: y * 16, dir: 0, and: true, reg: 'vila' })), dela = async () => { let p = await b.aviso('pos'); while (p.id !== a.id) p = await b.aviso('pos'); return p; };
    manda(V.x + 20, V.y); assert.equal((await a.jogo('acenderPortal', 'vila')).ok, false); assert.equal((await dela()).monta.modo, 'voar');
    manda(V.x, V.y); assert.ok((await a.jogo('acenderPortal', 'vila')).ok); await dela(); await a.jogo('desmontar'); manda(V.x, V.y + 1); assert.equal((await dela()).monta, null);
  } finally { await S.fim(); }
});
