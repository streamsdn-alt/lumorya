// 1.21: ilhas separadas até o fim, a volta do Bento, captura de boss e enxame de três
import test from 'node:test';
import assert from 'node:assert/strict';
import { abrirBanco } from '../server/db.js';
import { criarServidor } from '../server/servidor.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { Sessao } from '../engine/sessao.js';
import { criarRng } from '../engine/rng.js';
import { criar, atributos } from '../engine/criatura.js';
import { abrirCaca, ajudou, podeCacar, cacasVivas } from '../engine/caca.js';
import { CACA, BOSS, BOSSES } from '../content/segredos.js';
import { DESAFIADORES, estaLa } from '../content/desafios.js';
import { PROTOCOLO } from '../content/versao.js';

const T0 = 1.8e12, SENHA = 'senha-de-teste-123';   // só para o servidor local em memória
const forte = (rel = { t: T0 }, semente = 7) => { const j = novoJogador(); j.time = [criar('mulbi', 30, { est: 2 }), criar('plibo', 30, { est: 2 })]; j.vencidos = { taiany: 1, guilherme: 1, vitoria: 1, joao: 1 }; return new Sessao(j, criarRng(semente), { agora: () => rel.t, quem: 77 }); };
const luta = (s, ate = 500) => { let r; for (let i = 0; i < ate && s.b; i++) { const L = s.b.s.lados[0]; for (const c of L.time) c.hp = atributos(c).hp; r = s.chamar('turno', [{ t: 'hab', id: L.time[L.ativo].hab.at(-1) }]); if (!r.ok || r.ev.some(e => e.t === 'falhou')) r = s.b ? s.chamar('turno', [{ t: 'hab', id: L.time[L.ativo].hab[0] }]) : r; } return r; };
const boss = (o = {}) => ({ id: 'bx1', regiao: 'campo', nome: 'Rei dos Campos', sp: 'nubru', est: 1, lv: 7, shiny: false, x: 80, y: 100, de: T0 - 1000, ate: T0 + 600000, vida: null, quem: {}, morto: false, ...o });

test('boss: quem vence ganha três chances de captura; o capturado tem atributos normais; a chance acaba no tempo e nas tentativas', () => {
  const rel = { t: T0 }, s = forte(rel); s.chamar('entrarRegiao', ['campo']); s.j.vivo = { bosses: [boss()], proximo: T0 + 1e9, seq: 1 };
  assert.ok(s.chamar('chefe', ['bx1']).ok); assert.equal(s.chamar('capturarBoss', ['bx1', 'comum']).ok, false, 'durante a luta não'); const r = luta(s); assert.equal(r.fim.tipo, 'vitoria'); assert.equal(r.fim.caca, true);
  const c = s.j.cacas[0]; assert.deepEqual([c.id, c.sp, c.est, c.lv, c.n], ['bx1', 'nubru', 1, 7, CACA.tentativas]); assert.equal(s.chamar('mundoVivo', [80, 100]).cacas.length, 1);
  delete s.j.itens.caixa_soberana; assert.equal(s.chamar('capturarBoss', ['bx1', 'soberana']).ok, false); for (const x of ['x', null, '__proto__']) assert.equal(s.chamar('capturarBoss', ['bx1', x]).ok, false); assert.equal(s.chamar('capturarBoss', ['outro', 'comum']).ok, false); assert.equal(s.j.cacas[0].n, 3, 'pedido errado não gasta tentativa');
  s.j.itens.caixa_comum = 5; s.rng = () => 0.99; for (let i = 2; i >= 0; i--) { const e = s.chamar('capturarBoss', ['bx1', 'comum']); assert.deepEqual([e.ok, e.pegou, e.restam], [true, false, i]); } assert.equal(s.j.itens.caixa_comum, 2); assert.equal(s.chamar('capturarBoss', ['bx1', 'comum']).ok, false); assert.deepEqual(s.j.cacas, []);
  abrirCaca(s.j, boss({ id: 'bx2', shiny: true }), T0); s.rng = () => 0; const p = s.chamar('capturarBoss', ['bx2', 'comum']); assert.ok(p.pegou); const m = s.j.time.at(-1); assert.equal(m.id, p.capturado.id); assert.equal(m.shiny, true); assert.equal(m.chefe, undefined, 'sem o reforço de boss'); assert.equal(m.reg.como, 'captura'); assert.ok(s.j.bestiario.nubru['1s']); assert.deepEqual(s.j.cacas, []);
  abrirCaca(s.j, boss({ id: 'bx3' }), T0); rel.t += CACA.minutos * 60000 + 1; assert.equal(s.chamar('capturarBoss', ['bx3', 'comum']).ok, false, 'tempo esgotado');
  assert.equal(podeCacar('key'), false); assert.equal(podeCacar('lobreu'), false); for (const l of Object.values(BOSSES)) for (const b of l) assert.equal(podeCacar(b.sp), b.sp !== 'key', b.sp);
});
test('boss em grupo: quem ajudou recebe uma parte e a própria chance, uma vez só', () => {
  const j = novoJogador(), b = boss({ lv: 20 }), n = ajudou(j, b, T0); assert.ok(n > 0); assert.equal(j.caixotas, n); assert.equal(cacasVivas(j, T0).length, 1); assert.equal(ajudou(j, b, T0), 0); assert.equal(j.caixotas, n);
  const s = forte(); s.chamar('entrarRegiao', ['campo']); s.j.vivo = { bosses: [boss({ lv: 30 })], proximo: T0 + 1e9 }; s.chamar('chefe', ['bx1']); s.chamar('turno', [{ t: 'hab', id: s.j.time[0].hab[0] }]); if (s.b) { s.j.vivo.bosses[0].morto = true; const f = s.chamar('turno', [{ t: 'desistir' }]); assert.ok(f.fim.linhas.some(l => /Você ajudou/.test(l)), 'outro venceu enquanto ele lutava'); assert.equal(s.j.cacas.length, 1); }
});
const enxame = semente => { const s = forte({ t: T0 }, semente); s.chamar('entrarRegiao', ['campo']); s.fichas.set('fx', { id: 'fx', regiao: 'campo', sp: 'quibo', lv: 4, est: 0, shiny: false, enxame: 3 }); assert.ok(s.chamar('encontrar', ['fx']).ok); return s; };
async function subir() {
  const db = abrirBanco(), s = criarServidor({ db, rng: criarRng(42), agora: () => T0, html: () => '<!DOCTYPE html>' }); await new Promise(ok => s.http.listen(0, '127.0.0.1', ok)); const base = 'http://127.0.0.1:' + s.http.address().port;
  const conta = async nome => {
    const c = await (await fetch(base + '/api/conta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ login: nome, senha: SENHA, apelido: nome[0].toUpperCase() + nome.slice(1) }) })).json(), ws = new WebSocket(base.replace('http', 'ws') + '/ws'), espera = new Map(), avisos = []; let n = 0;
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.n && espera.has(m.n)) { espera.get(m.n)(m.r || m); espera.delete(m.n); } else avisos.push(m); }; await new Promise(ok => { ws.onopen = ok; });
    const aviso = async tipo => { for (let i = 0; i < 80; i++) { const k = avisos.findIndex(a => a.t === tipo); if (k >= 0) return avisos.splice(k, 1)[0]; await new Promise(ok => setTimeout(ok, 25)); } throw new Error(nome + ': aviso ' + tipo + ' não chegou'); };
    ws.send(JSON.stringify({ t: 'entrar', token: c.token, protocolo: PROTOCOLO })); await aviso('bemvindo'); const pede = (t, o = {}) => new Promise(ok => { const k = ++n; espera.set(k, ok); ws.send(JSON.stringify({ n: k, t, ...o })); });
    const jogo = (metodo, ...args) => pede('jogo', { metodo, args }); await jogo('escolherInicial', 'mulbi'); return { id: c.conta.id, pede, jogo, aviso, avisos, ws, j: () => s.hub.sessao(c.conta.id).j };
  };
  return { s, conta, fim: async () => { await s.fechar(); db.fechar(); } };
}
