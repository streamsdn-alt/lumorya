// 0.11.0: jogar junto. Tudo passa pelo servidor de verdade, com vários clientes ligados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { subir } from './_servidor.js';
import { criar } from '../engine/criatura.js';
import { novoJogador, normalizar, diaReal } from '../engine/jogador.js';
import { janelaDe } from '../server/grupo.js';
import { GRUPO, CACADA, VIGILIA, DISPUTA } from '../content/grupo.js';
import { RAID } from '../content/astros.js';

const HORA = 3600000, forte = (S, id, sp = 'lelumo', lv = 30) => { const j = S.s.hub.sessao(id).j; j.time = [criar(sp, lv, { est: 2 }), criar('mulbi', lv, { est: 2 })]; j.tutorial = { passo: 'fim', feito: true }; return j; };
async function dupla(S, nomes = ['ana', 'beto']) { const l = []; for (const n of nomes) { const x = await S.conta(n); forte(S, x.conta.id); l.push(x); } const [a, ...r] = l; for (const x of r) { assert.ok((await a.c.pede('grupo.convidar', { id: x.conta.id })).ok); await x.c.aviso('grupo.convite'); const q = await x.c.pede('grupo.responder', { de: a.conta.id, aceitar: true }); assert.ok(q.ok, q.motivo); } return l; }
// uma luta decidida: quem perde fica com 1 de vida
async function lutar(S, x, metodo, ganha = true) {
  let r = await x.c.jogo(metodo); assert.ok(r.ok, r.motivo); const s = S.s.hub.sessao(x.conta.id).b.s; for (const m of s.lados[ganha ? 1 : 0].time) m.hp = 1; if (!ganha) for (const m of s.lados[0].time.slice(1)) m.hp = 0;
  for (let i = 0; i < 60 && !r.fim; i++) { const b = S.s.hub.sessao(x.conta.id).b; if (b.s.pendente.includes(0)) r = await x.c.jogo('substituir', b.s.lados[0].time.findIndex(m => m.hp > 0)); else r = await x.c.jogo('turno', { t: 'hab', id: b.s.lados[0].time[b.s.lados[0].ativo].hab[0] }); } return r.fim;
}
const ateA = (S, E, nome, t0 = 1.8e12) => { const j = janelaDe(E, nome, t0); assert.ok(j.prox); S.avanca(j.prox - t0 + 1000); return j.prox; };

test('grupo: convidar, aceitar, encher, tirar, passar a liderança e sair', async () => {
  const S = await subir(); try {
    const [a, b, c, d] = await dupla(S, ['ana', 'beto', 'caio', 'dora']), e = await S.conta('edu'); assert.equal(GRUPO.max, 4);
    let r = await a.c.pede('grupo.ver'); assert.deepEqual(r.grupo.gente.map(p => p.nome), ['Ana', 'Beto', 'Caio', 'Dora']); assert.equal(r.grupo.lider, a.conta.id);
    assert.equal((await a.c.pede('grupo.convidar', { id: e.conta.id })).ok, false, 'cheio'); assert.equal((await e.c.pede('grupo.responder', { de: a.conta.id, aceitar: true })).ok, false, 'sem convite não entra');
    assert.equal((await b.c.pede('grupo.tirar', { id: c.conta.id })).ok, false, 'só quem lidera'); assert.ok((await a.c.pede('grupo.tirar', { id: d.conta.id })).ok); assert.equal((await d.c.pede('grupo.ver')).grupo, null);
    await a.c.pede('grupo.sair'); r = await b.c.pede('grupo.ver'); assert.equal(r.grupo.lider, b.conta.id); await c.c.pede('grupo.sair'); assert.equal((await b.c.pede('grupo.ver')).grupo, null, 'um só não é grupo');
    await b.c.pede('amigo.bloquear', { id: a.conta.id }); assert.equal((await a.c.pede('grupo.convidar', { id: b.conta.id })).ok, false, 'bloqueado não chama');
  } finally { await S.fim(); }
});
test('grupo: quem cai tem o lugar guardado por cinco minutos; depois sai', async () => {
  const S = await subir(); try {
    const [a, b, c] = await dupla(S, ['ana', 'beto', 'caio']); await b.c.fecha(); let r = await a.c.pede('grupo.ver'); assert.equal(r.grupo.gente.find(p => p.id === b.conta.id).on, false);
    const b2 = await S.ligar(b.token); assert.equal((await b2.pede('grupo.ver')).grupo.gente.length, 3); await b2.fecha(); await a.c.pede('grupo.ver'); S.avanca(GRUPO.volta + 1000); r = await a.c.pede('grupo.ver'); assert.equal(r.grupo.gente.length, 2); assert.ok(r.grupo.gente.some(p => p.id === c.conta.id));
  } finally { await S.fim(); }
});
test('chat do grupo: só o grupo recebe', async () => {
  const S = await subir(); try {
    const [a, b] = await dupla(S), c = await S.conta('caio'); assert.equal((await c.c.pede('chat.dizer', { texto: 'oi', canal: 'grupo' })).ok, false); assert.ok((await a.c.pede('chat.dizer', { texto: 'por aqui', canal: 'grupo' })).ok);
    const m = await b.c.aviso('chat'); assert.equal(m.fala.texto, 'por aqui'); assert.ok(m.fala.grupo); assert.ok(!c.c.avisos.some(q => q.t === 'chat')); assert.equal((await c.c.pede('chat.recentes')).lista.length, 0, 'nem depois');
  } finally { await S.fim(); }
});
test('caçada: conta o que os dois fazem na região, paga uma vez por dia e só a quem ajudou', async () => {
  const S = await subir(); try {
    const [a, b, c] = await dupla(S, ['ana', 'beto', 'caio']), G = S.s.social.G; assert.equal((await b.c.pede('grupo.cacar', { regiao: 'campo' })).ok, false, 'quem lidera escolhe'); const o = await a.c.pede('grupo.opcoes'); assert.equal(o.total, 3 * CACADA.porPessoa);
    const reg = o.lista[0].id; assert.ok((await a.c.pede('grupo.cacar', { regiao: reg })).ok); const faz = (x, regiao = reg, tipo = 'vitoria') => G.ganchos(x.conta.id).fim({ tipo, solta: true, regiao }), tem = x => S.s.hub.sessao(x.conta.id).j.itens.fragmento || 0, antes = [a, b, c].map(tem);
    faz(a, 'outra'); faz(a, reg, 'derrota'); assert.equal((await a.c.pede('grupo.ver')).grupo.cacada.feito, 0); for (let i = 0; i < 7; i++) { faz(a); faz(b, reg, i % 2 ? 'captura' : 'vitoria'); } assert.equal((await a.c.pede('grupo.ver')).grupo.cacada.feito, 14); faz(c);
    assert.deepEqual([a, b, c].map((x, i) => tem(x) - antes[i]), [CACADA.premio.fragmento, CACADA.premio.fragmento, 0], 'uma só não basta para o Caio'); assert.equal((await a.c.pede('grupo.ver')).grupo.cacada, null);
    assert.ok((await a.c.pede('grupo.cacar', { regiao: reg })).ok); for (let i = 0; i < 15; i++) faz(a); assert.equal(tem(a) - antes[0], CACADA.premio.fragmento, 'no mesmo dia não paga de novo');
    await a.c.pede('grupo.cacar', { regiao: reg }); S.avanca(CACADA.dura * 60000 + 1000); assert.equal((await a.c.pede('grupo.ver')).grupo.cacada, null, 'o tempo acaba');
  } finally { await S.fim(); }
});
test('Vigília: abre na hora, cinco ondas somadas entre todos, prêmio uma vez; fora da hora a porta não abre', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'); for (const x of [a, b]) forte(S, x.conta.id); assert.equal((await a.c.jogo('entrarSala', 'vigilia')).ok, false); ateA(S, VIGILIA, 'v'); for (const x of [a, b]) assert.ok((await x.c.jogo('entrarSala', 'vigilia')).ok);
    let ouro = 0; const frag = S.s.hub.sessao(a.conta.id).j.itens.fragmento || 0; assert.equal((await lutar(S, b, 'lutarVigilia', false)).tipo, 'derrota'); assert.equal(S.s.hub.sessao(b.conta.id).j.sala, 'vigilia', 'quem perde fica na sala'); assert.ok(S.s.hub.sessao(b.conta.id).j.time.every(m => m.hp > 1));
    let v = null; for (let i = 0; i < 20; i++) { const f = await lutar(S, i % 2 ? b : a, 'lutarVigilia'); assert.equal(f.tipo, 'vitoria'); ouro += f.resumo.caixotas; v = (await a.c.pede('grupo.ver')).vigilia; if (!v.aberta) break; } assert.ok(!v.aberta); assert.ok(v.premio);
    const j = S.s.hub.sessao(a.conta.id).j; assert.equal(j.itens.fragmento - frag, VIGILIA.premio.fragmento); assert.equal(ouro, 0, 'a luta da Vigília não dá ouro'); assert.equal((await a.c.jogo('lutarVigilia')).ok, false);
  } finally { await S.fim(); }
});
test('Disputa: só grupos, toma e retoma o Farol, os defensores vêm no nível de quem desafia, e quem segurou mais tempo vence', async () => {
  const S = await subir(); try {
    const [a, b] = await dupla(S), [c, d] = await dupla(S, ['caio', 'dora']), e = await S.conta('edu'); forte(S, e.conta.id); for (const x of [c, d]) forte(S, x.conta.id, 'mulbi', 15); assert.equal((await a.c.jogo('desafiarFarol')).ok, false, 'fora da hora'); ateA(S, DISPUTA, 'd');
    assert.match((await e.c.jogo('desafiarFarol')).motivo, /grupo/); const ouro = S.s.hub.sessao(a.conta.id).j.caixotas; assert.equal((await lutar(S, a, 'desafiarFarol')).tipo, 'vitoria'); assert.equal(S.s.hub.sessao(a.conta.id).j.caixotas, ouro); assert.ok((await b.c.pede('grupo.ver')).disputa.dono.meu); assert.equal((await b.c.jogo('desafiarFarol')).ok, false, 'já é nosso');
    S.avanca(3 * 60000); let r = await c.c.jogo('desafiarFarol'); assert.ok(r.ok, r.motivo); assert.ok(S.s.hub.sessao(c.conta.id).b.s.lados[1].time.every(m => m.lv === 15)); assert.equal(S.s.hub.sessao(c.conta.id).b.s.lados[1].time.length, DISPUTA.defesa); assert.ok(!S.s.hub.sessao(a.conta.id).j.time.some(m => m.lv === 15), 'são cópias');
    r = await c.c.jogo('turno', { t: 'desistir' }); assert.equal(r.fim.tipo, 'desistiu'); assert.equal((await lutar(S, d, 'desafiarFarol')).tipo, 'vitoria'); S.avanca(DISPUTA.dura * 60000); r = await a.c.pede('grupo.ver'); assert.equal(r.disputa.aberta, undefined); assert.equal(r.disputa.campeao.nome, 'Grupo de Caio');
    assert.equal(S.s.hub.sessao(d.conta.id).j.cont.disputas, 1); assert.ok(!S.s.hub.sessao(a.conta.id).j.cont.disputas);
  } finally { await S.fim(); }
});
test('os horários não caem junto com o Altar nem entre si', () => {
  const min = (h, d) => [h * 60, h * 60 + d], L = [...RAID.horas.map(h => min(h, RAID.dura)), ...VIGILIA.horas.map(h => min(h, VIGILIA.dura)), ...DISPUTA.horas.map(h => min(h, DISPUTA.dura))].sort((a, b) => a[0] - b[0]); for (let i = 1; i < L.length; i++) assert.ok(L[i][0] >= L[i - 1][1]);
  const t = 1.8e12, j = janelaDe(VIGILIA, 'v', janelaDe(VIGILIA, 'v', t).prox); assert.ok(j.id); assert.equal((j.ate - j.de) / 60000, VIGILIA.dura); assert.equal(((j.de / HORA) + VIGILIA.fuso) % 24, VIGILIA.horas.find(h => h === ((j.de / HORA) + VIGILIA.fuso) % 24));
});
test('conta antiga abre sem perder nada', () => { const j = novoJogador(); delete j.junto; j.moedas = 5; j.torre = 7; j.time.push(criar('lelumo', 9)); normalizar(j); assert.deepEqual(j.junto, { cacada: null, vigilia: null }); assert.equal(j.torre, 7); assert.equal(j.time[0].lv, 9); });
test('longe e perto: quem está ao lado recebe cada passo; quem está longe, de tempos em tempos', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'), c = await S.conta('caio'), pos = (x, px) => x.c.ws.send(JSON.stringify({ t: 'pos', x: px, y: 2400, dir: 0, and: true, reg: 'vila', sala: null })), espera = ms => new Promise(r => setTimeout(r, ms));
    pos(b, 2500); pos(c, 5000); await espera(80); pos(a, 2510); await espera(80); const conta = x => x.c.avisos.filter(m => m.t === 'pos' && m.id === a.conta.id).length, n0 = [conta(b), conta(c)]; for (let i = 0; i < 6; i++) { pos(a, 2520 + i); await espera(20); } await espera(80); assert.equal(conta(b) - n0[0], 6); assert.equal(conta(c) - n0[1], 0); assert.equal(n0[1], 1, 'a primeira posição chega a todos');
  } finally { await S.fim(); }
});
test('passo curto: nome, roupa e sala só vão de novo quando mudam, e página antiga recebe tudo sempre', async () => {
  const S = await subir(); try {
    const a = await S.conta('ana'), b = await S.conta('beto'), c = await S.conta('caio'); S.s.hub.curto(b.conta.id); const espera = ms => new Promise(r => setTimeout(r, ms)), pos = (x, px, sala = null) => x.c.ws.send(JSON.stringify({ t: 'pos', x: px, y: 2400, dir: 0, and: true, reg: 'vila', sala })), de = x => x.c.avisos.filter(m => m.t === 'pos' && m.id === a.conta.id);
    pos(b, 2500); pos(c, 2500); await espera(60); pos(a, 2510); await espera(30); pos(a, 2512); await espera(60); assert.deepEqual(de(b).map(m => !!m.nome), [true, false]); assert.deepEqual(de(c).map(m => !!m.nome), [true, true]); assert.equal(de(b)[1].x, 2512);
    await a.c.jogo('entrarSala', 'loja'); pos(a, 80, 'loja'); await espera(60); assert.equal(de(b).at(-1).sala, 'loja', 'mudou de sala: vai inteiro e na hora');
  } finally { await S.fim(); }
});
