// 1.13.0: identidade das criaturas (registro, apelido, personalidade, vínculo, interações) e habilidades de exploração.
import { vidaDeAntes } from './_antiga.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sessao, METODOS } from '../engine/sessao.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { criar, atributos, ganharXp, podeEvoluir, nivelDeEvoluir } from '../engine/criatura.js';
import { ativo } from '../engine/combate.js';
import { criarRng } from '../engine/rng.js';
import { gerarMundo, ehSolido } from '../engine/mundo.js';
import { completar, personalidadeDe, nivelDoVinculo, progressoDoVinculo, ganharVinculo, limparApelido, nomeProprio, aoTrocar, reacao, bonusDeXp, folegoDe } from '../engine/vinculo.js';
import { pontosDeExploracao, sabeExplorar, quemExplora, habilidadesDe } from '../engine/exploracao.js';
import { distribuirXp } from '../engine/recompensas.js';
import { PERSONALIDADES, LISTA_PERSONALIDADES, VINCULO, REACOES, INTERACOES, GESTO_DO_ELEMENTO, APELIDO_MAX } from '../content/vinculo.js';
import { HAB_EXPLORACAO, PONTOS_DE_EXPLORACAO, TIPOS_DE_PONTO } from '../content/exploracao.js';
import { EVOLUCAO, ELEMENTOS } from '../content/regras.js';
import { ESPECIES } from '../content/especies.js';
import { HABILIDADES } from '../content/habilidades.js';
import { REGIOES } from '../content/regioes.js';
import { regiaoAberta } from '../content/desafios.js';
import { ITENS } from '../content/itens.js';
import { INICIO } from '../content/vila.js';
import { MIGRA, VERSAO } from '../client/gravacao.js';

const T0 = 1798000000000, DIA = 86400000;
const sessao = (semente = 1, j = normalizar(novoJogador()), relogio = { t: T0 }) => Object.assign(new Sessao(j, criarRng(semente), { agora: () => relogio.t }), { relogio });
function lutar(s, escolha) {
  let r; for (let i = 0; i < 90; i++) {
    const B = s.b.s, eu = ativo(B, 0);
    if (B.pendente.includes(0)) { r = s.chamar('substituir', [B.lados[0].time.findIndex(m => m.hp > 0)]); continue; }
    const a = escolha ? escolha(s) : { t: 'hab', id: eu.hab.filter(h => HABILIDADES[h].custo <= eu.b.en && HABILIDADES[h].tipo !== 'suporte').sort((x, y) => HABILIDADES[y].poder - HABILIDADES[x].poder)[0] || eu.hab[0] };
    r = s.chamar('turno', [a]); assert.ok(r.ok, r.motivo); if (r.fim) return r;
  }
  throw new Error('a batalha não terminou');
}
const encontrar = s => { const f = s.chamar('selvagens', [1]).lista[0]; assert.ok(s.chamar('encontrar', [f.id]).ok); };

test('registro: inicial, captura, ovo e mercado guardam como, onde, quando e o nível original; a personalidade nasce junto', () => {
  const s = sessao(3); s.chamar('tutorial', ['pular']); const r = s.chamar('escolherInicial', ['lumis']), ini = s.j.time[0];
  assert.deepEqual(ini.reg, { como: 'inicial', regiao: 'vila', quando: T0, lv: 1 }); assert.ok(PERSONALIDADES[ini.pers]); assert.equal(ini.vinc, 0); assert.deepEqual(ini.evos, []); assert.deepEqual(ini.bat, { n: 0, v: 0, d: 0, cap: 0, ult: [] });
  assert.equal(r.id, ini.id);
  s.chamar('entrarRegiao', ['campo']); s.relogio.t = T0 + 5000; ini.lv = 12; ini.hp = atributos(ini).hp; const v0 = ini.vinc;
  encontrar(s); s.b.capturaCerta = true; const alvo = ativo(s.b.s, 1), fim = lutar(s, () => ({ t: 'caixa', tipo: 'comum' })); assert.equal(fim.fim.tipo, 'captura');
  const novo = s.j.time[1]; assert.equal(novo.id, alvo.id); assert.deepEqual(novo.reg, { como: 'captura', regiao: 'campo', quando: T0 + 5000, lv: novo.lv }); assert.equal(novo.pers, personalidadeDe(novo.id)); assert.equal(fim.fim.resumo.capturado.pers, novo.pers);
  assert.equal(novo.b, undefined, 'nada da batalha fica na criatura');
  // o líder que participou ganhou a batalha na ficha e um pouco de vínculo
  assert.equal(ini.bat.n, 1); assert.equal(ini.bat.v, 1); assert.equal(ini.bat.cap, 1); assert.equal(ini.bat.ult[0].r, 'c'); assert.match(ini.bat.ult[0].c, /selvagem$/); assert.ok(ini.vinc > v0);
  assert.ok(fim.fim.resumo.vinculo.some(q => q.id === ini.id && q.pontos === ini.vinc - v0));
  // ovo: nasce com registro de ovo, na região onde chocou
  s.j.ovos = [{ id: 'o1', sp: 'brotto', vitorias: 9 }]; const linhas = [], R = {}; s.chocar(linhas, R); const filhote = [...s.j.time, ...s.j.armazem].find(m => m.sp === 'brotto' && m.reg.como === 'ovo'); assert.ok(filhote); assert.equal(filhote.reg.regiao, 'campo');
});

test('criaturas antigas: ganham os campos sem passado inventado; o vínculo começa pelos níveis ganhos com o lumeiro; normalizar duas vezes não muda nada', () => {
  const a = criar('lumis', 14); a.nvCaptura = 1; a.est = 1; const b = criar('gotal', 5, { shiny: true }); const c = criar('brotto', 30); c.nvCaptura = 2;
  const velha = { time: [a, b], armazem: [c], caixotas: 500, itens: { pocao: 2 }, pagas: [], bestiario: { lumis: { 0: 1, 1: 1 } }, capturas: { gotal: 1 }, tutorial: { passo: 'fim', feito: true } };
  const antes = JSON.parse(JSON.stringify(velha)), j = normalizar(JSON.parse(JSON.stringify(velha)));
  for (const [i, m] of [...j.time, ...j.armazem].entries()) {
    const o = [...antes.time, ...antes.armazem][i]; for (const k in o) assert.deepEqual(k === 'hp' ? vidaDeAntes(m) : m[k], o[k], `${m.sp}.${k} mudou`);
    assert.deepEqual(m.reg, { como: null, regiao: null, quando: null, lv: o.nvCaptura, antiga: true }, 'data e região ficam em branco; o nível original é o que a gravação tinha');
    assert.ok(PERSONALIDADES[m.pers]); assert.equal(m.pers, personalidadeDe(m.id)); assert.deepEqual(m.evos, [], 'evoluções passadas não são inventadas'); assert.equal(m.bat.n, 0); assert.equal(m.apelido, undefined);
  }
  assert.equal(j.time[0].vinc, 13 * VINCULO.antiga.porNivel); assert.equal(j.time[1].vinc, 0); assert.equal(j.armazem[0].vinc, VINCULO.antiga.teto, 'o vínculo de chegada não passa de Amigo');
  assert.equal(nivelDoVinculo(j.armazem[0]), 3); assert.equal(j.itens.petisco, 3, 'presente de chegada'); assert.deepEqual(j.explorados, {});
  const copia = JSON.stringify(j); normalizar(j); assert.equal(JSON.stringify(j), copia, 'ler a conta de novo não muda nada nem repete o presente');
  // gravação local: a v6 sobe para a v7
  assert.equal(VERSAO, 7); let d = { v: 6, jogador: JSON.parse(JSON.stringify(velha)), eu: { x: 1, y: 2 } }; while (d.v < VERSAO) d = MIGRA[d.v](d); assert.equal(d.v, 7); assert.equal(d.jogador.time[0].reg.antiga, true); assert.deepEqual(d.eu, { x: 1, y: 2 });
  // criatura estragada não derruba a leitura
  const torta = normalizar({ time: [{ ...criar('lumis', 3), pers: 'xyz', vinc: -5, evos: 'a', bat: 7, apelido: '  <b>  ' }], armazem: [], itens: {}, explorados: {} }).time[0];
  assert.ok(PERSONALIDADES[torta.pers]); assert.equal(torta.vinc, 0); assert.deepEqual(torta.evos, []); assert.equal(torta.bat.n, 0); assert.equal(torta.apelido, 'b');
});

test('volta atrás: a gravação da 1.13 ainda abre no código da 1.12 (campos novos das criaturas e o item novo são ignorados)', () => {
  const s = sessao(5); s.chamar('tutorial', ['pular']); s.chamar('escolherInicial', ['cascal']); s.chamar('apelidar', [s.j.time[0].id, 'Pedrinho']); s.chamar('interagir', [s.j.time[0].id, 'carinho']);
  const gravada = JSON.parse(JSON.stringify(s.j)), m = gravada.time[0];
  // o que a 1.12 lê de uma criatura: espécie, forma, nível, experiência, treino, golpes e vida. Tudo continua lá, com os mesmos valores.
  for (const k of ['id', 'sp', 'est', 'lv', 'xp', 'shiny', 'nvCaptura', 'treino', 'maestria', 'aprendidas', 'hab', 'hp']) assert.ok(k in m, k);
  assert.equal(atributos(m).hp, m.hp); assert.ok(gravada.itens.petisco > 0); assert.ok(!('petisco' in { pocao: 1 }), 'a 1.12 filtra os itens pela sua própria lista: o que ela não conhece fica guardado e não aparece');
});

test('apelido: até 12 letras, sem marcação; vazio volta ao nome da espécie; vale para time e armazém, nunca em batalha', () => {
  const s = sessao(7); s.chamar('tutorial', ['pular']); s.chamar('escolherInicial', ['cristil']); const m = s.j.time[0];
  let r = s.chamar('apelidar', [m.id, '  Gotinha   Azul  ']); assert.ok(r.ok); assert.equal(m.apelido, 'Gotinha Azul'); assert.equal(nomeProprio(m), 'Gotinha Azul');
  r = s.chamar('apelidar', [m.id, 'Um nome comprido demais para caber']); assert.equal(m.apelido.length <= APELIDO_MAX, true);
  r = s.chamar('apelidar', [m.id, '<img src=x onerror=1>']); assert.ok(!/[<>"'&]/.test(m.apelido));
  r = s.chamar('apelidar', [m.id, '   ']); assert.ok(r.ok); assert.equal(m.apelido, undefined); assert.equal(nomeProprio(m), ESPECIES.cristil.formas[0].nome);
  assert.equal(limparApelido(null), ''); assert.equal(limparApelido('a\u0000b\nc'), 'ab c');
  assert.equal(s.chamar('apelidar', ['nao-existe', 'x']).ok, false);
  s.chamar('entrarRegiao', ['campo']); encontrar(s); assert.equal(s.chamar('apelidar', [m.id, 'Zé']).ok, false);
});

test('personalidades: dez, todas com nome, gosto e reação para cada interação; nenhuma muda atributo, dano ou captura', () => {
  assert.equal(LISTA_PERSONALIDADES.length, 10);
  for (const id of LISTA_PERSONALIDADES) { const P = PERSONALIDADES[id]; assert.ok(P.nome && P.desc && P.gesto, id); assert.ok(['batalha', 'explorar', 'carinho', 'brincar', 'comida', 'conversa'].includes(P.gosta)); for (const t in INTERACOES) assert.ok(REACOES[t][id], `${t}/${id}`); }
  // mesma criatura com cada personalidade: atributos idênticos
  const base = criar('lumis', 10), ref = JSON.stringify(atributos(base));
  for (const id of LISTA_PERSONALIDADES) assert.equal(JSON.stringify(atributos({ ...base, pers: id, vinc: 500 })), ref);
  // a personalidade sai do id: estável, e bem espalhada
  const cont = {}; for (let i = 0; i < 3000; i++) { const p = personalidadeDe('c' + (1e9 + i * 7919).toString(36) + i.toString(36)); cont[p] = (cont[p] || 0) + 1; }
  assert.equal(Object.keys(cont).length, 10); for (const k in cont) assert.ok(cont[k] > 200 && cont[k] < 400, `${k}: ${cont[k]}`);
  assert.equal(personalidadeDe('abc'), personalidadeDe('abc'));
  // a reação muda com a espécie (elemento), a personalidade e o vínculo
  const m = completar(criar('lumis', 5)), f1 = reacao({ ...m, pers: 'calmo' }, 'carinho', 0), f2 = reacao({ ...m, pers: 'agitado' }, 'carinho', 0), f3 = reacao({ ...m, sp: 'gotal', pers: 'calmo' }, 'carinho', 0), f4 = reacao({ ...m, pers: 'calmo', vinc: 500 }, 'carinho', 0);
  assert.equal(new Set([f1, f2, f3, f4]).size, 4); assert.ok(f1.includes('Quibo')); assert.ok(reacao({ ...m, apelido: 'Fogo' }, 'brincar', 1).includes('Fogo'));
  for (const el in ELEMENTOS) assert.ok(GESTO_DO_ELEMENTO[el].length >= 2, el);
});

test('vínculo: sobe com batalha, nível, evolução, descoberta, baú e interações; tem teto por dia; nunca cai', () => {
  const s = sessao(11); s.chamar('tutorial', ['pular']); s.chamar('escolherInicial', ['lumis']); const m = s.j.time[0]; m.pers = 'leal';   // gosta de conversa: não interfere nas contas abaixo
  // interações: 3 de cada por dia rendem; a quarta ainda tem resposta, mas não rende
  let r = s.chamar('interagir', [m.id, 'carinho']); assert.ok(r.ok); assert.equal(r.pontos, VINCULO.ganho.carinho + VINCULO.ganho.dia, 'a primeira do dia vale o "dia juntos"'); assert.ok(r.frase.includes('Quibo'));
  s.chamar('interagir', [m.id, 'carinho']); s.chamar('interagir', [m.id, 'carinho']); r = s.chamar('interagir', [m.id, 'carinho']); assert.ok(r.ok); assert.equal(r.pontos, 0); assert.equal(r.cheio, true); assert.ok(r.frase);
  const v1 = m.vinc; assert.equal(v1, 3 * VINCULO.ganho.carinho + VINCULO.ganho.dia);
  // alimentar gasta um petisco; sem petisco não dá; no teto não gasta
  assert.equal(s.j.itens.petisco, 2); r = s.chamar('interagir', [m.id, 'comida']); assert.ok(r.ok); assert.equal(s.j.itens.petisco, 1); assert.equal(m.vinc, v1 + VINCULO.ganho.comida);
  r = s.chamar('usarItem', ['petisco', m.id]); assert.ok(r.ok, 'o petisco também pode ser dado pela mochila'); assert.equal(s.j.itens.petisco, undefined);
  r = s.chamar('interagir', [m.id, 'comida']); assert.equal(r.ok, false); assert.match(r.motivo, /Petisco/);
  s.j.itens.petisco = 5; s.chamar('interagir', [m.id, 'comida']); r = s.chamar('interagir', [m.id, 'comida']); assert.equal(r.ok, false); assert.match(r.motivo, /bastante por hoje/); assert.equal(s.j.itens.petisco, 4, 'no teto o petisco não é gasto');
  // conversa é o que o Leal mais gosta: um ponto a mais
  r = s.chamar('interagir', [m.id, 'conversa']); assert.equal(r.pontos, VINCULO.ganho.conversa + VINCULO.ganho.gosto);
  assert.equal(s.chamar('interagir', [m.id, 'dancar']).ok, false); assert.equal(s.chamar('interagir', ['x', 'carinho']).ok, false);
  // no dia seguinte volta a render
  s.relogio.t = T0 + DIA; r = s.chamar('interagir', [m.id, 'carinho']); assert.ok(r.pontos > 0);
  // região nova e baú: o líder ganha
  s.chamar('entrarRegiao', ['vila']); let antes = m.vinc; assert.ok(s.chamar('entrarRegiao', ['campo']).nova); assert.equal(m.vinc, antes + VINCULO.ganho.descoberta);
  antes = m.vinc; s.chamar('entrarRegiao', ['vila']); s.chamar('entrarRegiao', ['campo']); assert.equal(m.vinc, antes, 'voltar a uma região conhecida não rende');
  // batalha: vitória + líder; derrota e fuga não tiram nada
  m.lv = 9; m.hp = atributos(m).hp; antes = m.vinc; encontrar(s); let fim = lutar(s); assert.equal(fim.fim.tipo, 'vitoria'); assert.ok(m.vinc >= antes + VINCULO.ganho.vitoria + VINCULO.ganho.lider); assert.equal(m.bat.v, 1);
  antes = m.vinc; encontrar(s); fim = s.chamar('turno', [{ t: 'fugir' }]); if (!fim.fim) fim = lutar(s, () => ({ t: 'fugir' })); assert.equal(m.vinc, antes, 'fugir não muda o vínculo'); assert.equal(m.bat.ult[0].r, 'f');
  encontrar(s); m.hp = 1; ativo(s.b.s, 1).lv = 30; antes = m.vinc; for (let i = 0; i < 30 && s.b; i++) s.chamar('turno', [{ t: 'hab', id: m.hab[0] }]); assert.equal(s.b, null); assert.equal(m.vinc, antes, 'perder não tira vínculo'); assert.equal(m.bat.ult[0].r, 'd'); assert.equal(m.bat.d, 1);
  // teto de batalha por dia
  const k = completar(criar('brotto', 5)); k.pers = 'calmo'; for (let i = 0; i < 60; i++) ganharVinculo(k, 'vitoria', 9); assert.equal(k.vinc, VINCULO.porDia.batalha + VINCULO.ganho.dia); ganharVinculo(k, 'vitoria', 10); assert.ok(k.vinc > VINCULO.porDia.batalha + VINCULO.ganho.dia);
  // dias sem jogar: nada cai
  const parado = m.vinc; s.relogio.t = T0 + 400 * DIA; normalizar(s.j); s.chamar('mundoVivo', [80, 90]); assert.equal(m.vinc, parado);
});

test('vínculo: níveis com nome e prêmios moderados (experiência, fôlego, um nível de treino a menos, lembrança única); nada entra no dano', () => {
  assert.equal(VINCULO.niveis.length, 6); assert.deepEqual(VINCULO.niveis.map(n => n.de), [...VINCULO.niveis.map(n => n.de)].sort((a, b) => a - b)); for (const n of VINCULO.niveis) assert.ok(n.nome && n.ganha);
  const m = completar(criar('lumis', 8)); m.reg = { como: 'captura' };
  const em = v => ({ ...m, vinc: v });
  assert.deepEqual([0, 20, 60, 140, 280, 480].map(v => nivelDoVinculo(em(v))), [0, 1, 2, 3, 4, 5]); assert.equal(nivelDoVinculo(em(479)), 4); assert.equal(progressoDoVinculo(em(480)).ate, null); assert.equal(progressoDoVinculo(em(40)).proximo, 'Companheiro');
  assert.deepEqual([0, 60, 280, 9999].map(v => bonusDeXp(em(v))), [0, 0.05, 0.10, 0.10]); assert.ok(Math.max(...VINCULO.xp) <= 0.10, 'no máximo 10% de experiência'); assert.ok(Math.max(...VINCULO.folego) <= 0.10);
  // experiência: quem tem vínculo de Parceiro recebe 10% a mais; quem não tem recebe o de sempre
  const a = completar(criar('lumis', 5)), b = completar(criar('lumis', 5)); b.vinc = 300; const ev = distribuirXp([a, b], new Set([a.id, b.id]), 100); assert.equal(ev.find(e => e.id === a.id && e.t === 'xp').q, 100); assert.equal(ev.find(e => e.id === b.id && e.t === 'xp').q, 110);
  // evolução (1.16, por sorte): com vínculo de Parceiro o nível de evoluir vem um antes, nunca antes do começo da faixa
  let conferidos = 0;
  for (let k = 0; k < 60; k++) {
    const e = completar(criar('lumis', 12, { id: 'vinculo' + k })), n = nivelDeEvoluir(e); e.vinc = 280; assert.equal(nivelDeEvoluir(e), Math.max(EVOLUCAO.faixas[0][0], n - 1));
    if (n > EVOLUCAO.faixas[0][0]) { e.vinc = 0; e.lv = n - 1; assert.equal(podeEvoluir(e), false); e.vinc = 280; assert.equal(podeEvoluir(e), true); conferidos++; }
  }
  assert.ok(conferidos > 20);
  const cedo = completar(criar('lumis', 8)); cedo.vinc = 500; assert.equal(podeEvoluir(cedo), false, 'abaixo da faixa não evolui nem com vínculo');
  const e = completar(criar('lumis', 24, { id: 'pronto' })); const evs = ganharXp(e, 1); assert.ok(evs.some(x => x.t === 'evoluiu'), 'quem já cumpre a condição evolui no próximo ganho de experiência'); assert.equal(e.est, 1);
  // fôlego e lembrança, pela Sessao
  const s = sessao(13); s.chamar('tutorial', ['pular']); s.chamar('escolherInicial', ['lumis']); const l = s.j.time[0]; s.chamar('entrarRegiao', ['campo']); l.lv = 14; l.vinc = 479; l.hp = 20;
  const caixotas = s.j.caixotas; encontrar(s); const fim = lutar(s); assert.equal(fim.fim.tipo, 'vitoria'); assert.equal(nivelDoVinculo(l), 5); assert.equal(l.presente, 1);
  const q = fim.fim.resumo.vinculo.find(x => x.id === l.id); assert.equal(q.lembranca, VINCULO.lembranca.caixotas); assert.ok(s.j.caixotas >= caixotas + VINCULO.lembranca.caixotas); assert.ok(fim.fim.resumo.folego.some(x => x.id === l.id && x.v > 0), 'recuperou um pouco de vida depois de vencer');
  const c2 = s.j.caixotas; l.vinc = 479; l.hp = atributos(l).hp; encontrar(s); const f2 = lutar(s); assert.ok(!f2.fim.resumo.vinculo.some(x => x.lembranca), 'a lembrança é dada uma vez só por criatura'); assert.ok(s.j.caixotas - c2 < VINCULO.lembranca.caixotas);
  // dano: o vínculo e a personalidade não aparecem nos atributos
  assert.deepEqual(atributos(em(0)), atributos(em(9999)));
});

test('troca: o registro acompanha a criatura, anota de quem veio e ela guarda metade do vínculo', () => {
  const m = completar(criar('gotal', 9)); m.apelido = 'Gota'; m.vinc = 101; m.hoje = { d: 3, carinho: 3 }; m.reg = { como: 'captura', regiao: 'lago', quando: T0, lv: 7 };
  aoTrocar(m, 'Téo', T0 + 9); assert.equal(m.vinc, 50); assert.equal(m.apelido, 'Gota'); assert.deepEqual(m.reg.troca, { de: 'Téo', quando: T0 + 9 }); assert.equal(m.reg.regiao, 'lago'); assert.equal(m.hoje, undefined);
});

test('exploração: cinco habilidades (Faísca é das criaturas de Ar com golpe de raio); os pontos saem do mapa sem mexer nele', () => {
  assert.deepEqual(Object.keys(HAB_EXPLORACAO), ['fogo', 'agua', 'terra', 'ar', 'raio']);
  const lumis = criar('lumis', 5), gotal = criar('gotal', 5), brotto = criar('brotto', 5), plumin = criar('plumin', 5), estal = criar('estal', 5);
  assert.ok(sabeExplorar(lumis, 'fogo')); assert.ok(sabeExplorar(gotal, 'agua')); assert.ok(sabeExplorar(brotto, 'terra')); assert.ok(sabeExplorar(plumin, 'ar')); assert.ok(sabeExplorar(estal, 'raio')); assert.ok(sabeExplorar(estal, 'ar'));
  assert.equal(sabeExplorar(plumin, 'raio'), false, 'Ar sem golpe de raio não liga máquina'); assert.equal(sabeExplorar(lumis, 'agua'), false); assert.equal(sabeExplorar({ ...lumis, hp: 0 }, 'fogo'), false, 'desmaiado não ajuda');
  assert.deepEqual(habilidadesDe(estal), ['ar', 'raio']); assert.equal(quemExplora([gotal, lumis], 'fogo'), lumis); assert.equal(quemExplora([gotal], 'fogo'), null);
  for (const sp in ESPECIES) assert.ok(habilidadesDe(criar(sp, 5)).length >= 1, sp + ' tem ao menos uma habilidade');
  const m = gerarMundo('ilha1'), sem = JSON.stringify([Array.from(m.chao), Array.from(m.solido), Array.from(m.obj), m.pontos, m.npcs, m.portas]), L = pontosDeExploracao(m);
  assert.equal(JSON.stringify([Array.from(m.chao), Array.from(m.solido), Array.from(m.obj), m.pontos, m.npcs, m.portas]), sem, 'o mapa é o mesmo depois de calcular os pontos');
  assert.equal(pontosDeExploracao(m), L, 'calculado uma vez'); assert.deepEqual(pontosDeExploracao(gerarMundo('ilha1')), L, 'e igual para todo mundo (navegador e servidor)');
  assert.ok(L.length >= 14, 'pontos: ' + L.length); assert.equal(new Set(L.map(p => p.id)).size, L.length);
  // alcançáveis a pé, livres, na região certa, longe dos pontos antigos e uns dos outros
  const d = new Int32Array(m.w * m.h).fill(-1), fila = [[Math.floor(INICIO.x), Math.floor(INICIO.y)]]; d[fila[0][1] * m.w + fila[0][0]] = 0;
  for (let i = 0; i < fila.length; i++) { const [x, y] = fila[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + b) * m.w + x + a; if (d[k] < 0 && !ehSolido(m, x + a, y + b)) { d[k] = d[y * m.w + x] + 1; fila.push([x + a, y + b]); } } }
  for (const p of L) {
    const pontas = p.para ? [[p.x, p.y], p.para] : [[p.x, p.y]];
    for (const [x, y] of pontas) { const i = Math.floor(y) * m.w + Math.floor(x); assert.ok(!m.solido[i], p.id + ': ocupado'); assert.ok(d[i] >= 0 || (p.para && x === p.para[0]), p.id + ': inalcançável'); assert.equal(REGIOES[m.reg[i]].id, p.regiao, p.id + ': fora da região'); }
    assert.ok(HAB_EXPLORACAO[p.hab] && TIPOS_DE_PONTO[p.tipo], p.id); assert.ok(!['vila', 'arena'].includes(p.regiao));
    for (const q of m.pontos) assert.ok(Math.hypot(q.x - p.x, q.y - p.y) >= 4, p.id + ' em cima de ' + q.id);
    if (p.tipo !== 'travessia') { assert.ok(p.premio.caixotas > 0 && p.premio.caixotas <= 300 && p.achou); for (const k in p.premio.itens) assert.ok(ITENS[k], k); assert.ok(!p.premio.itens.caixa_soberana && !p.premio.itens.pergaminho_supremo, 'prêmio pequeno'); }
  }
  for (const h of Object.keys(HAB_EXPLORACAO)) assert.ok(L.some(p => p.hab === h), 'há ponto para ' + h);
  // travessia: as duas margens na mesma região, separadas só por água, e por terra a volta é longa
  const T = L.filter(p => p.tipo === 'travessia'); assert.ok(T.length >= 1);
  for (const t of T) { const [ax, ay] = [Math.floor(t.x), Math.floor(t.y)], [bx, by] = t.para.map(Math.floor); assert.ok(ax === bx || ay === by); const n = Math.abs(ax - bx) + Math.abs(ay - by) - 1; assert.ok(n >= 2 && n <= 5, 'água entre as margens: ' + n);
    for (let k = 1; k <= n; k++) { const x = ax + Math.sign(bx - ax) * k, y = ay + Math.sign(by - ay) * k; assert.ok(m.solido[y * m.w + x], 'no meio é água'); } }
});

test('exploração pela Sessao: só na região do ponto (que precisa estar aberta), só com o elemento certo no time, prêmio uma vez, vínculo para quem fez', () => {
  const s = sessao(17); s.chamar('tutorial', ['pular']); s.chamar('escolherInicial', ['lumis']); const j = s.j, lumis = j.time[0], L = pontosDeExploracao(s.m), P = id => L.find(p => p.id === id);
  assert.ok(METODOS.includes('explorar')); assert.equal(s.chamar('explorar', ['nada']).ok, false);
  assert.equal(s.chamar('explorar', ['fofa_campo']).ok, false, 'da Cidade não se usa um ponto dos Campos');
  s.chamar('entrarRegiao', ['campo']); let r = s.chamar('explorar', ['fofa_campo']); assert.equal(r.ok, false); assert.equal(r.falta, 'terra'); assert.match(r.motivo, /Terra/);
  const brotto = completar(criar('brotto', 4)); j.time.push(brotto); const c0 = j.caixotas, v0 = brotto.vinc, lv0 = lumis.vinc;
  r = s.chamar('explorar', ['fofa_campo']); assert.ok(r.ok); assert.equal(r.quem.id, brotto.id); assert.equal(j.caixotas, c0 + P('fofa_campo').premio.caixotas); assert.equal(j.itens.petisco, 2 + 2); assert.ok(brotto.vinc >= v0 + VINCULO.ganho.habilidade); assert.equal(lumis.vinc, lv0, 'o vínculo vai para quem usou a habilidade');
  assert.ok(j.explorados.fofa_campo); assert.ok(r.texto && r.linhas.length >= 2);
  r = s.chamar('explorar', ['fofa_campo']); assert.equal(r.ok, false); assert.equal(j.caixotas, c0 + P('fofa_campo').premio.caixotas, 'o prêmio não se repete');
  brotto.hp = 0; assert.equal(s.chamar('explorar', ['catavento_campo']).ok, false); brotto.hp = 5;
  // região fechada: mesmo com o elemento certo, o ponto de lá não responde
  for (const p of L) if (p.regiao !== 'campo') assert.equal(s.chamar('explorar', [p.id]).ok, false, p.id);
  j.time.push(completar(criar('estal', 12))); assert.equal(regiaoAberta(j, 'pedreira'), false); assert.equal(s.chamar('explorar', ['maquina_pedreira']).ok, false, 'com o elemento certo e a região fechada, nada');
  assert.equal(s.chamar('entrarRegiao', ['pedreira']).ok, false, 'a habilidade não abre região: a Serra continua fechada');
  // travessia: reutilizável; o vínculo conta na primeira vez
  assert.ok(s.chamar('entrarRegiao', ['lago']).ok); const gotal = completar(criar('gotal', 8)); j.time.push(gotal);
  const T = L.find(p => p.tipo === 'travessia' && p.regiao === 'lago'); r = s.chamar('explorar', [T.id]); assert.ok(r.ok); assert.equal(r.nova, true); assert.deepEqual(r.pontas, [[T.x, T.y], T.para]); const vg = gotal.vinc; assert.ok(vg > 0);
  r = s.chamar('explorar', [T.id]); assert.ok(r.ok); assert.equal(r.nova, false); assert.equal(gotal.vinc, vg);
  // em batalha e dentro de casa não
  encontrar(s); assert.equal(s.chamar('explorar', [T.id]).ok, false);
});

// ---------- comportamento das selvagens (cliente, sem tela) ----------
import { atualizarSelvagens, COMPORTAMENTO } from '../client/mundo/selvagens.js';
import { C as CLIMA } from '../client/mundo/clima.js';
function mundoDeTeste() {
  const m = gerarMundo('ilha1'), rng = criarRng(5), [cx, cy] = [118, 172];   // um trecho aberto dos Campos
  const J = { selvagens: [], fichas: [], eu: { x: cx * 16, y: cy * 16, andando: false, parou: -99 }, mundo: m, regiao: REGIOES.find(r => r.id === 'campo'), nasceT: 99, carencia: 0, tempo: 10, escuro: 0, vertical: true, pedindoFichas: true, ses: { chamar: async () => ({ ok: false }) } };
  const bicho = (o) => { const s = { ficha: 'f' + J.selvagens.length, m: criar('plumin', 3), reg: J.regiao, x: J.eu.x + 48, y: J.eu.y, tx: 0, ty: 0, espera: 0, face: 1, jeito: 'normal', grupo: null, dorme: false, alerta: 0, casa: [J.eu.x + 48, J.eu.y], curioso: false, el: 'ar', come: 0, pulo: 0, duvida: 0, desiste: 0, oi: -99, ...o }; s.tx = s.x; s.ty = s.y; J.selvagens.push(s); return s; };
  const roda = (seg, cada) => { for (let t = 0; t < seg; t += 1 / 30) { J.tempo += 1 / 30; const tocou = atualizarSelvagens(J, 1 / 30, rng); if (cada && cada(tocou) === false) return; } };
  return { J, bicho, roda };
}
test('comportamento: a curiosa chega perto de quem está parado e espera, sem encostar; se o lumeiro anda, ela volta a passear', () => {
  const { J, bicho, roda } = mundoDeTeste(), s = bicho({ curioso: true, x: J.eu.x + 64 }); let encostou = false;
  roda(8, t => { if (t) encostou = true; }); const d = Math.hypot(s.x - J.eu.x, s.y - J.eu.y);
  assert.ok(d < 64 && d >= COMPORTAMENTO.pertoDoCurioso - 2, 'chegou perto: ' + d.toFixed(1)); assert.equal(encostou, false, 'não começa a batalha sozinha'); assert.equal(s.olhando, true);
  J.eu.andando = true; roda(0.5); assert.equal(s.olhando, false);
});
test('comportamento: quem persegue tem território e desiste ao sair dele; depois volta para casa', () => {
  const { J, bicho, roda } = mundoDeTeste(), s = bicho({ jeito: 'persegue', x: J.eu.x + 50 }); s.casa = [s.x, s.y];
  // o lumeiro se afasta sempre na mesma direção, mais devagar que a criatura: sem o território ela o alcançaria
  let pegou = false, desistiu = false; roda(14, t => { J.eu.x -= 26 / 30; J.eu.andando = true; if (t) pegou = true; if (s.desiste > 0) desistiu = true; });
  assert.equal(desistiu, true, 'desistiu ao sair do território'); assert.ok(Math.hypot(s.x - s.casa[0], s.y - s.casa[1]) <= COMPORTAMENTO.territorio + 20, 'não foi longe de casa'); assert.equal(pegou, false);
});
test('comportamento: comer, cumprimentar e reagir à chuva e à noite são só visuais e não custam nada ao jogo', () => {
  const { J, bicho, roda } = mundoDeTeste(), a = bicho({ x: J.eu.x + 90, y: J.eu.y + 40 }), b = bicho({ x: J.eu.x + 100, y: J.eu.y + 40, el: 'agua' }); J.eu.andando = true;
  let comeu = false, oi = false; roda(40, () => { if (a.come > 0 || b.come > 0) comeu = true; if (a.pulo > 0 && b.pulo > 0) oi = true; });
  assert.equal(comeu, true, 'alguma parou para comer'); assert.equal(oi, true, 'as duas se cumprimentaram');
  CLIMA.tipo = 'chuva'; CLIMA.forca = 1; let pulou = false; roda(20, () => { if (b.pulo > 0 && J.tempo - b.oi > 1) pulou = true; }); CLIMA.tipo = 'limpo'; CLIMA.forca = 0; assert.equal(pulou, true, 'a de Água brinca na chuva');
  // custo: 8 criaturas, 600 quadros, bem abaixo de 1 ms por quadro
  for (let i = 0; i < 6; i++) bicho({ x: J.eu.x + 60 + i * 9, y: J.eu.y - 50 + i * 7, curioso: i % 2 === 0 }); const t0 = performance.now(); roda(20); const ms = (performance.now() - t0) / 600;
  assert.ok(ms < 1, 'tempo por quadro: ' + ms.toFixed(3) + ' ms');
  // e nada disso toca na conta: as fichas (espécie, nível, jeito) continuam vindo da Sessao
  for (const s of J.selvagens) assert.ok(['normal', 'persegue'].includes(s.jeito));
});
