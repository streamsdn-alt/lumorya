// Fase 3 da grande atualização: base para vários mapas, casas com salas, balcões e portas.
import { semIdentidade } from './_antiga.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarMundo, gerarSala, ehSolido, CHAO } from '../engine/mundo.js';
import { Sessao } from '../engine/sessao.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { criarRng } from '../engine/rng.js';
import { criar } from '../engine/criatura.js';
import { MAPAS, MAPA_INICIAL, REGIOES } from '../content/regioes.js';
import { SALAS, SALA, MOVEIS } from '../content/interiores.js';
import { ESTRUTURAS, INICIO } from '../content/vila.js';
import { MIGRA, VERSAO } from '../client/gravacao.js';

const alcance = (m, sx, sy) => { const v = new Uint8Array(m.w * m.h), fila = [[sx, sy]]; v[sy * m.w + sx] = 1; for (let i = 0; i < fila.length; i++) { const [x, y] = fila[i]; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const nx = x + a, ny = y + b; if (!ehSolido(m, nx, ny) && !v[ny * m.w + nx]) { v[ny * m.w + nx] = 1; fila.push([nx, ny]); } } } return (x, y) => v[y * m.w + x] === 1; };
const nova = (semente = 1, j = novoJogador()) => new Sessao(j, criarRng(semente), { agora: () => 1.8e12 });

test('mapas: gerarMundo recebe o nome do mapa; o atual é a ilha1 e um nome desconhecido é recusado', () => {
  assert.equal(MAPA_INICIAL, 'ilha1'); assert.deepEqual(Object.keys(MAPAS), ['ilha1', 'ilha2']);
  const a = gerarMundo('ilha1'), b = gerarMundo();
  assert.equal(a.id, 'ilha1'); assert.equal(a.w, MAPAS.ilha1.mundo.w); assert.deepEqual(a.chao, b.chao); assert.deepEqual(a.solido, b.solido); assert.deepEqual(a.pontos.map(p => [p.x, p.y]), b.pontos.map(p => [p.x, p.y]));
  assert.throws(() => gerarMundo('ilha3'), /Mapa desconhecido/);
  const c = gerarMundo('ilha2'); assert.equal(c.id, 'ilha2'); assert.equal(c.cidade, 'porto_arca'); assert.deepEqual(c.chao, gerarMundo('ilha2').chao, 'a Ilha do Vitral também sai igual a cada geração');
});
test('vila: casa sem função não existe; toda construção com porta leva a uma sala, e toda porta se alcança a pé da praça', () => {
  const m = gerarMundo('ilha1'), chega = alcance(m, Math.floor(INICIO.x), Math.floor(INICIO.y));
  const casas = ESTRUTURAS.filter(e => e.w >= 3 && e.h >= 3 && e.tipo !== 'fonte');
  assert.deepEqual(casas.map(e => e.sala).sort(), ['atelie', 'enfermaria', 'laboratorio', 'loja', 'mercado', 'moveis', 'rua']);   // 1.19: Ateliê da Mirela e Germano Móveis
  assert.deepEqual(m.portas.map(p => p.sala).sort(), Object.keys(SALAS).filter(k => SALAS[k].mapa === 'ilha1' && k !== 'casa').sort(), 'cada sala tem uma porta, e só uma');
  // 1.16: Vitral tem a loja e a enfermaria dela, cada uma com a sua porta, alcançável a pé do cais
  const m2 = gerarMundo('ilha2'), chega2 = alcance(m2, Math.floor(m2.inicio.x), Math.floor(m2.inicio.y));
  assert.deepEqual(m2.portas.map(p => p.sala).sort(), ['enfermaria2', 'loja2']);
  for (const p of m2.portas) { assert.equal(SALAS[p.sala].mapa, 'ilha2'); for (const x of [Math.floor(p.x - 0.3), Math.floor(p.x + 0.3)]) assert.ok(chega2(x, p.y), `não dá para chegar na porta de ${p.sala}`); assert.equal(REGIOES[m2.reg[p.y * m2.w + Math.floor(p.x)]].id, 'porto_arca'); }
  assert.deepEqual([SALAS.loja2.servico, SALAS.enfermaria2.servico, SALAS.loja.servico, SALAS.enfermaria.servico, SALAS.mercado.servico], ['loja', 'enfermaria', 'loja', 'enfermaria', 'mercado']);
  for (const p of m.portas) {
    assert.ok(SALAS[p.sala] && SALAS[p.sala].mapa === 'ilha1', p.sala);
    for (const x of [Math.floor(p.x - 0.3), Math.floor(p.x + 0.3)]) assert.ok(chega(x, p.y), `não dá para chegar na porta de ${p.sala}`);   // a porta fica no meio da base; os pés ocupam os tiles dos dois lados
    assert.equal(REGIOES[m.reg[p.y * m.w + Math.floor(p.x)]].id, 'vila');
  }
});
test('salas: 9×12 de piso; a porta abre; o balcão bloqueia a passagem; todo ponto de conversa e todo móvel útil se alcança', () => {
  assert.deepEqual([SALA.w, SALA.h], [11, 15]);
  for (const id of Object.keys(SALAS)) {
    const s = gerarSala(id), D = SALAS[id], [px, py] = s.saida, chega = alcance(s, px, py);
    assert.equal(s.sala, id); assert.equal(CHAO[s.chao[py * s.w + px]], 'soleira'); assert.ok(!ehSolido(s, px, py - 1), id + ': a porta está tapada');
    assert.ok(s.reg.every(r => REGIOES[r].id === MAPAS[D.mapa].cidade), 'dentro de casa a região continua sendo a cidade da ilha');
    let piso = 0; for (let y = 2; y < 14; y++) for (let x = 1; x < 10; x++) { piso++; assert.ok(['assoalho', 'assoalho_escuro', 'ladrilho', 'tapete'].includes(CHAO[s.chao[y * s.w + x]]), `${id} ${x},${y}`); } assert.equal(piso, 9 * 12);
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (x === 0 || x === s.w - 1 || y < 2 || (y === s.h - 1 && x !== px)) assert.ok(ehSolido(s, x, y), `${id}: parede aberta em ${x},${y}`);
    for (const [tipo] of D.moveis) assert.ok(MOVEIS[tipo], `${id}: móvel desconhecido ${tipo}`);
    for (const e of s.estruturas) assert.ok(e.x >= 1 && e.x + e.w <= 10 && e.y + e.h <= 14 && e.y >= 0, `${id}: ${e.tipo} sai da sala`);
    for (const n of s.npcs) {
      const tx = Math.floor(n.x), ty = Math.floor(n.y - 0.01);
      assert.ok(!ehSolido(s, tx, ty), `${id}: ${n.nome} está dentro de um móvel`);
      assert.ok(n.conversa && chega(...n.conversa), `${id}: não dá para chegar ao ponto de conversa de ${n.nome}`);
      assert.ok(Math.abs(n.conversa[0] + 0.5 - n.x) <= 1 && n.conversa[1] > ty, `${id}: o ponto de conversa de ${n.nome} não fica na frente dele`);
      if (['loja', 'mercado', 'enfermaria', 'roupas', 'moveis'].includes(n.papel)) assert.ok(!chega(tx, ty), `${id}: dá para passar para trás do balcão de ${n.nome}`);
    }
    for (const u of s.usos) assert.ok(chega(u.x, u.y), `${id}: não dá para chegar em ${u.rotulo}`);
  }
  assert.deepEqual(Object.values(SALAS).flatMap(s => s.npcs.map(n => n.papel)).sort(), ['enfermaria', 'enfermaria', 'loja', 'loja', 'mentor', 'mercado', 'moveis', 'roupas']);
  assert.deepEqual(SALAS.casa.usos.map(u => u.acao).sort(), ['aparencia', 'conquistas', 'emblemas', 'trofeus']);
});
test('sessão: entrar e sair de sala é decidido aqui; dentro de casa a região continua vila e a cura funciona', () => {
  const s = nova(3); s.chamar('escolherInicial', ['cascal']);
  assert.equal(s.j.mapa, 'ilha1'); assert.equal(s.j.sala, null);
  assert.equal(s.chamar('entrarSala', ['porao']).ok, false); assert.equal(s.chamar('entrarSala', [null]).ok, false); assert.equal(s.j.sala, null);
  assert.ok(s.chamar('entrarSala', ['enfermaria']).ok); assert.equal(s.j.sala, 'enfermaria'); assert.equal(s.regiao, 'vila'); assert.equal(s.estado().jogador.sala, 'enfermaria');
  s.j.time[0].hp = 1; assert.ok(s.chamar('curar', []).ok); assert.ok(s.j.time[0].hp > 1);
  assert.ok(s.chamar('sairSala', []).ok); assert.equal(s.j.sala, null);
  s.chamar('entrarRegiao', ['campo']); assert.equal(s.chamar('entrarSala', ['loja']).ok, false, 'fora da Cidade não há casa'); assert.equal(s.j.sala, null);
  s.chamar('entrarRegiao', ['vila']); s.chamar('entrarSala', ['casa']); assert.equal(s.chamar('viajar', ['campo']).ok, false, '1.20: de dentro de casa não se viaja');
});
test('sessão: perder uma batalha devolve o lumeiro para a rua (a praça), nunca para dentro de uma casa', () => {
  const s = nova(5); s.chamar('escolherInicial', ['lumis']); s.chamar('entrarRegiao', ['campo']);
  const f = s.chamar('selvagens', [1]).lista[0]; s.chamar('encontrar', [f.id]); s.j.sala = 'loja';   // estado impossível de propósito
  s.j.time[0].hp = 1; s.b.s.lados[1].time[0].lv = 30; let r; for (let i = 0; i < 40 && !(r && r.fim); i++) { r = s.chamar('turno', [{ t: 'hab', id: s.j.time[0].hab[0] }]); if (r.pendente) break; }
  if (r.fim && r.fim.tipo === 'derrota') assert.equal(s.j.sala, null);
  const j = novoJogador(); j.time.push(criar('lumis', 1)); j.sala = 'loja'; const s2 = nova(6, j); s2.b = { s: { lados: [{ time: j.time, participou: [] }, { time: [criar('brotto', 3)] }], fim: null, tipo: 'selvagem' }, id: 'x', regiao: 'campo' };
  const fim = s2.fim('derrota'); assert.equal(fim.tipo, 'derrota'); assert.equal(j.sala, null); assert.equal(s2.regiao, 'vila');
});
test('gravação antiga não se perde: conta de antes dos mapas ganha mapa e sala sem mudar mais nada', () => {
  const velha = { time: [criar('lumis', 12)], armazem: [criar('gotal', 5, { shiny: true })], caixotas: 777, itens: { caixa_comum: 3, pocao: 2 }, pagas: ['b1'], bestiario: { lumis: { 0: 1 }, gotal: { '0s': 1 } }, vistos: { lumis: 1, gotal: 1, brotto: 1 }, vencidos: { taiany: 2 }, baus: { bau_campo: 1 }, chefes: {}, descobertas: { vila: 1, campo: 1 }, conquistas: { primeira: 123 }, cont: { vitorias: 9 }, passagem: 0, cavaleiro: 0, mercado: null, historico: [{ t: 'vendeu', nome: 'Nipro', lv: 3, v: 40 }] };
  const copia = JSON.parse(JSON.stringify(velha)), j = normalizar(JSON.parse(JSON.stringify(velha)));
  assert.equal(j.mapa, 'ilha1'); assert.equal(j.sala, null);
  const jv = semIdentidade(j); for (const k of Object.keys(copia)) assert.deepEqual(jv[k], copia[k], k);   // 1.13: o que já existia continua igual (os campos novos das criaturas são conferidos em tests/v113.test.js)
  const s = nova(9, j); assert.ok(s.chamar('entrarSala', ['loja']).ok); assert.ok(s.chamar('comprarItem', ['pocao', 1]).ok); assert.equal(s.j.caixotas, 777 - 40); assert.equal(s.j.itens.pocao, 3);
  // sala ou mapa que não existem mais: volta para a rua da ilha1, sem perder o resto
  const torta = normalizar({ ...JSON.parse(JSON.stringify(velha)), mapa: 'ilha7', sala: 'porao' }); assert.equal(torta.mapa, 'ilha1'); assert.equal(torta.sala, null); assert.equal(torta.caixotas, 777);
  assert.equal(normalizar({ ...JSON.parse(JSON.stringify(velha)), sala: 'mercado' }).sala, 'mercado');
});
test('gravação local: a versão 2 (antes das casas) migra mantendo a posição na ilha', () => {
  assert.ok(VERSAO >= 3);
  const j = novoJogador(); delete j.mapa; delete j.sala; j.caixotas = 55; j.time.push(criar('cristil', 4));
  let d = { v: 2, quando: 1, jogador: JSON.parse(JSON.stringify(j)), eu: { x: 1400, y: 1380, visual: { roupa: '#123456' } }, tempoJogo: 99 };
  while (d.v < VERSAO) d = MIGRA[d.v](d);
  assert.equal(d.v, VERSAO); assert.equal(d.jogador.mapa, 'ilha1'); assert.equal(d.jogador.sala, null); assert.equal(d.jogador.caixotas, 55); assert.equal(d.jogador.time[0].sp, 'cristil');
  assert.deepEqual(d.eu, { x: 1400, y: 1380, visual: { roupa: '#123456' } }); assert.equal(d.tempoJogo, 99);
  let v1 = { v: 1, jogador: { time: [], armazem: [], caixotas: 3, itens: {}, pagas: [], bestiario: {}, vistos: {} }, eu: { x: 1, y: 2 } }; while (v1.v < VERSAO) v1 = MIGRA[v1.v](v1);
  assert.equal(v1.v, VERSAO); assert.equal(v1.jogador.caixotas, 3); assert.equal(v1.jogador.mapa, 'ilha1');
});
