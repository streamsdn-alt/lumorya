// Fase 9 da grande atualização: o porto no litoral sul dos Campos Dourados e o barco do Seu Quirino.
// 1.16: o barco zarpa. Para sair da Ilha do Farol é preciso ter vencido o Heitor e registrado as 45 espécies dela; a volta é livre.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gerarMundo, ehSolido, CHAO } from '../engine/mundo.js';
import { Sessao, METODOS } from '../engine/sessao.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { criar } from '../engine/criatura.js';
import { criarRng } from '../engine/rng.js';
import { INICIAIS } from '../content/regras.js';
import { PORTO, BARCO, VIAGEM, falasDoPorto, falasDaArca, olharBarco, faltaParaNavegar, podeNavegar } from '../content/porto.js';
import { MAPAS, REGIOES } from '../content/regioes.js';
import { ESPECIES, especiesDaIlha, LENDARIOS } from '../content/especies.js';
import { ESTRUTURAS, INICIO, dicaDoJean } from '../content/vila.js';
import { VERSAO } from '../client/gravacao.js';

const m = gerarMundo(), nome = (x, y) => CHAO[m.chao[y * m.w + x]], regiao = (x, y) => (REGIOES[m.reg[y * m.w + x]] || {}).id;
const alcance = (mapa, sx, sy) => { const v = new Uint8Array(mapa.w * mapa.h), fila = [[sx, sy]]; v[sy * mapa.w + sx] = 1; for (let i = 0; i < fila.length; i++) { const [x, y] = fila[i]; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const nx = x + a, ny = y + b; if (!ehSolido(mapa, nx, ny) && !v[ny * mapa.w + nx]) { v[ny * mapa.w + nx] = 1; fila.push([nx, ny]); } } } return (x, y) => !!v[y * mapa.w + x]; };
const texto = falas => falas.map(f => f.txt || f).join(' ');

test('porto: fica no litoral sul dos Campos Dourados, com cais sobre o mar e o barco encalhado ao lado', () => {
  const c = PORTO.cais, campo = REGIOES.find(r => r.id === 'campo'), semPorto = gerarMundo('ilha1', { porto: false });
  assert.equal(PORTO.regiao, 'campo'); assert.ok(c.y > campo.centro[1] + 12, 'ao sul do centro dos Campos'); assert.ok(Math.abs(c.x + c.w / 2 - campo.centro[0]) < 14, 'na mesma faixa dos Campos, não no canto de outra região');
  let noMar = 0;
  for (let y = c.y; y < c.y + c.h; y++) for (let x = c.x; x < c.x + c.w; x++) {
    assert.equal(nome(x, y), 'ponte', `cais em ${x},${y}`); assert.ok(!ehSolido(m, x, y)); assert.equal(regiao(x, y), 'campo', 'no cais o lumeiro continua nos Campos Dourados'); assert.equal(m.trilha[y * m.w + x], 1, 'selvagem não nasce no cais');
    if (CHAO[semPorto.chao[y * m.w + x]] === 'mar') noMar++;
  }
  assert.ok(noMar >= c.w * c.h * 0.7, 'o cais avança sobre o mar: ' + noMar);
  assert.equal(nome(c.x + 1, c.y + c.h), 'mar', 'depois da ponta do cais é mar aberto');
  const b = m.estruturas.find(e => e.id === 'barco'); assert.ok(b && b.tipo === 'barco');
  for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) { assert.equal(nome(x, y), 'mar', 'o barco está na água'); assert.ok(ehSolido(m, x, y)); }
  assert.equal(b.x, c.x + c.w, 'encostado no cais, do lado leste'); assert.ok(b.y >= c.y && b.y + b.h <= c.y + c.h);
  assert.ok(!b.sala && !m.portas.some(p => p.id === 'barco'), 'o barco não tem porta: não se entra nele');
  assert.ok(m.marSul >= 6 && gerarMundo('ilha1', { porto: false }).marSul === 0, 'a tela mostra mar aberto ao sul do porto');
});

test('porto: dá para chegar a pé da praça até a ponta do cais, ao barqueiro e ao ponto de olhar o barco', () => {
  const chega = alcance(m, Math.floor(INICIO.x), Math.floor(INICIO.y)), c = PORTO.cais;
  for (let y = c.y; y < c.y + c.h; y++) for (let x = c.x; x < c.x + c.w; x++) assert.ok(chega(x, y), `cais ${x},${y}`);
  const n = m.npcs.find(p => p.id === 'nilo'); assert.ok(n && n.papel === 'barqueiro' && n.nome === 'Seu Quirino' && n.visual);
  const nx = Math.floor(n.x), ny = Math.floor(n.y - 0.01); assert.ok(!ehSolido(m, nx, ny) && ['areia', 'grama'].includes(nome(nx, ny)), 'o barqueiro fica em terra');
  assert.ok(!(nx >= c.x && nx < c.x + c.w && ny >= c.y && ny < c.y + c.h), 'fora do cais: ele trava a passagem de quem encosta');
  assert.ok([[0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => chega(nx + a, ny + b)), 'dá para chegar perto dele');
  assert.ok(Math.hypot(n.x - (c.x + c.w), n.y - c.y) < 3, 'na entrada do cais');
  const u = m.usos.find(q => q.id === 'barco'); assert.ok(u && u.acao === 'barco' && u.rotulo === 'Olhar'); assert.ok(chega(u.x, u.y) && nome(u.x, u.y) === 'ponte');
  assert.ok(Math.hypot((u.x + 0.5 - n.x) * 16, (u.y + 0.5 - n.y) * 16) > 30, 'o botão de olhar o barco não disputa com o de falar');
  assert.ok(m.estruturas.filter(e => /_porto$/.test(e.id)).every(e => ['areia', 'grama'].includes(nome(e.x, e.y)) && ehSolido(m, e.x, e.y)), 'pilhas e lampião na areia');
});

test('porto: não mexe em mais nada do mapa (tiles fora do porto, pontos, portas e mestres ficam iguais)', () => {
  const s = gerarMundo('ilha1', { porto: false }), c = PORTO.cais, dentro = (x, y) => (x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h) || PORTO.estruturas.some(e => x >= e.x && x < e.x + e.w && y >= e.y && y < e.y + e.h);
  let mudou = 0;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const i = y * m.w + x, igual = m.chao[i] === s.chao[i] && m.solido[i] === s.solido[i] && m.reg[i] === s.reg[i] && m.obj[i] === s.obj[i] && m.trilha[i] === s.trilha[i]; if (!igual) { mudou++; assert.ok(dentro(x, y), `mudou fora do porto: ${x},${y}`); } }
  assert.ok(mudou > 0 && mudou <= c.w * c.h + 2, 'só os tiles do cais e das pilhas: ' + mudou);
  assert.deepEqual(m.pontos, s.pontos); assert.deepEqual(m.portas, s.portas); assert.deepEqual(m.npcs.filter(p => p.id !== 'nilo'), s.npcs);
  assert.deepEqual(m.estruturas.slice(0, ESTRUTURAS.length), ESTRUTURAS, 'as construções da Cidade continuam nas mesmas posições (a fonte é a primeira)');
  assert.deepEqual(gerarMundo().chao, m.chao, 'o mapa continua saindo sempre igual');
});

const TODAS1 = () => Object.fromEntries(especiesDaIlha(1).map(sp => [sp, { 0: 1 }]));
test('barqueiro: antes de vencer o Heitor fala do casco destruído e de quem guarda o mapa da rota; depois conta as espécies que faltam; com as 45, zarpa', () => {
  const novo = novoJogador(), antes = falasDoPorto(novo), campeao = { ...novoJogador(), bestiario: { lumis: { 0: 1 }, gotal: { 0: 1 }, brotto: { 0: 1 } }, vencidos: { taiany: 1, guilherme: 1, vitoria: 1, joao: 1 } }, depois = falasDoPorto(campeao);
  assert.match(texto(antes), /casco está destruído/); assert.match(texto(antes), /mapa da rota/); assert.match(texto(antes), /alguém importante/); assert.ok(texto(antes).includes(BARCO));
  assert.doesNotMatch(texto(antes), /atualização|Heitor|Campeão|Arca/, 'antes, não entrega quem é nem para onde o barco vai');
  assert.match(texto(depois), /registrou 3 espécies.*Com 34 .*faltam 31/); assert.match(texto(depois), /Heitor/); assert.match(texto(depois), /Ilha do Vitral/); assert.doesNotMatch(texto(depois), /casco está destruído|próxima atualização/);
  assert.notDeepEqual(antes.map(f => f.txt || f), depois.map(f => f.txt || f));
  // vencer só os outros três não muda a fala; quem decide é a vitória sobre o Heitor
  assert.deepEqual(falasDoPorto({ ...novoJogador(), vencidos: { taiany: 3, guilherme: 1, vitoria: 2 } }), antes);
  const so = n => Object.fromEntries(Object.entries(TODAS1()).slice(0, n)), quase = { ...campeao, bestiario: so(33) }; assert.match(texto(falasDoPorto(quase)), /falta só uma/); assert.equal(faltaParaNavegar({ ...campeao, bestiario: so(34) }).pode, true, '1.21: três quartos das 45');
  const pronto = { ...campeao, bestiario: TODAS1() }; assert.match(texto(falasDoPorto(pronto)), /Está na hora/); assert.doesNotMatch(texto(falasDoPorto(pronto)), /[Ff]alta/);
  assert.match(olharBarco(novo).join(' '), /rombo/); assert.match(olharBarco(novo).join(' '), /Seu Quirino/); assert.match(olharBarco(campeao).join(' '), /34 espécies/); assert.match(olharBarco(pronto).join(' '), /pronto para zarpar/);
  for (const f of [...antes, ...depois, ...falasDoPorto(quase), ...falasDoPorto(pronto), ...falasDaArca()]) assert.ok((f.txt || f).length <= 124, 'frase cabe na caixa de conversa: ' + (f.txt || f).length);
  for (const j of [null, undefined, {}, { vencidos: null }]) assert.deepEqual(falasDoPorto(j), antes, 'jogador incompleto não quebra');
  assert.match(dicaDoJean(campeao), /porto ao sul dos Campos Dourados/, 'a Anselma manda o campeão ao porto'); assert.doesNotMatch(dicaDoJean(novo), /porto/);
});

test('barqueiro: a fala muda quando a Sessao registra a vitória sobre o Heitor, e conta antiga de campeão já ouve a fala nova', () => {
  const j = novoJogador(); j.time = [criar('lumis', 99), criar('gotal', 99)]; j.vencidos = { taiany: 1, guilherme: 1, vitoria: 1 }; for (const r of REGIOES) j.descobertas[r.id] = 1;
  const s = new Sessao(j, criarRng(7)), antes = texto(falasDoPorto(s.j));
  s.chamar('entrarRegiao', ['arena']); let r = s.chamar('desafiar', ['joao']); assert.ok(r.ok, r.motivo);
  for (let i = 0; i < 600 && s.b; i++) { const L = s.b.s.lados[0]; for (const c of L.time) c.hp = Math.max(c.hp, 500); r = s.b.s.pendente.includes(0) ? s.chamar('substituir', [L.time.findIndex(c => c.hp > 0)]) : s.chamar('turno', [{ t: 'hab', id: L.time[L.ativo].hab[0] }]); }
  assert.ok(!s.b && r.fim && r.fim.tipo === 'vitoria' && s.j.vencidos.joao === 1, 'a vitória foi marcada pela Sessao');
  assert.notEqual(texto(falasDoPorto(s.j)), antes); assert.match(texto(falasDoPorto(s.j)), /registrou \d+ espécies/);
  const velha = normalizar({ time: [criar('lumis', 40)], armazem: [], caixotas: 900, itens: {}, bestiario: { lumis: { 0: 1 } }, vencidos: { taiany: 2, guilherme: 1, vitoria: 1, joao: 4 }, descobertas: { campo: 1 }, cont: {} });
  assert.match(texto(falasDoPorto(velha)), /registrou 1 espécies.*faltam 33/); assert.equal(velha.caixotas, 900); assert.deepEqual([velha.viagens, velha.lendarios, velha.mapa], [{}, {}, 'ilha1'], 'conta antiga ganha os campos da viagem sem sair da Ilha do Farol');
});

test('o barco zarpa (1.16): só com o Heitor vencido e as 45 espécies da Ilha do Farol; lendário não conta, prismático não precisa; a volta é livre e nada do jogador se perde', () => {
  assert.deepEqual(VIAGEM, { ilha1: 'ilha2', ilha2: 'ilha1' }); assert.ok(METODOS.includes('navegar')); assert.equal(especiesDaIlha(1).length, 45); assert.ok(!especiesDaIlha(1).some(sp => LENDARIOS.includes(sp)));
  const j = novoJogador(); j.time = [criar('lumis', 40), criar('gotal', 33, { shiny: true })]; j.armazem = [criar('brotto', 9)]; j.caixotas = 1234; j.itens = { pocao: 3, pedra_agua: 1 }; for (const r of REGIOES) if (r.mapa === 'ilha1') j.descobertas[r.id] = 1;
  const s = new Sessao(j, criarRng(5), { agora: () => 1.8e12 }), ir = () => s.chamar('navegar', []);
  s.chamar('entrarRegiao', ['campo']);
  let r = ir(); assert.equal(r.ok, false); assert.match(r.motivo, /Heitor/);
  j.vencidos = { taiany: 1, guilherme: 1, vitoria: 1, joao: 1 }; r = ir(); assert.equal(r.ok, false); assert.match(r.motivo, /tem 0 espécies.*sai com 34/);
  j.bestiario = Object.fromEntries(Object.entries(TODAS1()).slice(0, 33)); for (const l of LENDARIOS) j.bestiario[l] = { 0: 1 }; r = ir(); assert.equal(r.ok, false, 'lendário não conta'); assert.equal(podeNavegar(j), false);
  const ultima = especiesDaIlha(1).find(sp => !j.bestiario[sp]); j.bestiario[ultima] = { '0s': 1 }; assert.equal(faltaParaNavegar(j).falta, 0); assert.equal(podeNavegar(j), true, 'registrar só a forma prismática também vale; os lendários não entram na conta');
  j.bestiario = TODAS1(); s.chamar('entrarRegiao', ['vila']); r = ir(); assert.equal(r.ok, false, 'o barco sai do cais, nos Campos Dourados'); s.chamar('entrarRegiao', ['campo']);
  const todos = () => [...j.time, ...j.armazem, ...Object.values(j.guardados).flatMap(g => [...g.time, ...g.armazem])];
  const foto = () => JSON.stringify([todos().filter(c => c.sp !== 'soquim').map(c => [c.id, c.sp, c.est, c.lv, c.xp, c.shiny, c.hp, c.hab]).sort(), j.mapa === 'ilha1' ? [j.caixotas, j.itens] : [j.guardados.ilha1.caixotas, j.guardados.ilha1.itens], j.vencidos]), antes = foto(), daCaixote = j.time.map(c => c.id);
  r = ir(); assert.ok(r.ok, r.motivo); assert.deepEqual([r.mapa, r.primeira, r.regiao, j.mapa, s.regiao], ['ilha2', true, 'porto_arca', 'ilha2', 'porto_arca']); assert.ok(j.viagens.ilha2 > 0 && j.descobertas.porto_arca);
  // recomeço por ilha: o time e o armazém do Farol ficam guardados lá, com as moedas e a mochila (1.21); o luminário é um só
  assert.equal(foto(), antes, 'nenhum monstrinho, moeda ou item se perde na travessia'); assert.equal(Object.keys(j.bestiario).length, 45);
  assert.deepEqual([j.time.length, j.armazem.length, j.guardados.ilha1.time.length, j.guardados.ilha1.armazem.length, r.escolher], [0, 0, 2, 1, true]); assert.equal(j.caixotas, 0); assert.deepEqual(j.itens, { caixa_comum: 5, pocao: 3, petisco: 2 }, 'mochila de começo'); j.caixotas = 77;
  assert.equal(s.chamar('selvagens', [4]).ok, true); assert.equal(s.chamar('escolherInicial', ['lumis']).ok, false, 'os iniciais do Farol não valem no Vitral'); assert.deepEqual(INICIAIS.ilha2, ['soquim', 'picolim', 'brisim']);
  r = s.chamar('escolherInicial', ['soquim']); assert.ok(r.ok, r.motivo); assert.deepEqual(j.time.map(c => [c.sp, c.lv, c.est]), [['soquim', 1, 0]]); assert.equal(s.chamar('escolherInicial', ['picolim']).ok, false, 'um inicial só'); assert.ok(j.bestiario.soquim);
  assert.equal(s.m.id, 'ilha2'); assert.equal(s.chamar('entrarRegiao', ['campo']).ok, false, 'da Ilha do Vitral não se entra numa região da Ilha do Farol');
  // a volta é livre, e a segunda ida não é mais a primeira
  r = ir(); assert.ok(r.ok, r.motivo); assert.deepEqual([r.mapa, j.mapa, s.regiao, r.primeira], ['ilha1', 'ilha1', 'campo', false]); assert.deepEqual(j.time.map(c => c.id), daCaixote, 'de volta ao Farol, o time de lá está como ficou'); assert.deepEqual(j.guardados.ilha2.time.map(c => c.sp), ['soquim']); assert.ok(!j.guardados.ilha1); assert.equal(foto(), antes); assert.equal(j.guardados.ilha2.caixotas, 77); j.bestiario = { lumis: { 0: 1 } }; r = ir(); assert.equal(r.ok, false, 'a regra de saída vale de novo a cada ida');
  j.bestiario = TODAS1(); r = ir(); assert.ok(r.ok); assert.equal(j.caixotas, 77); assert.equal(r.primeira, false); assert.equal(r.escolher, false); assert.deepEqual(j.time.map(c => c.sp), ['soquim'], 'no Vitral, o time do Vitral');
  // quem grava no Vitral não perde o que ficou guardado no Farol
  const gravado = normalizar(JSON.parse(JSON.stringify(j))); assert.deepEqual(gravado.guardados.ilha1.time.map(c => c.id), daCaixote); assert.equal(gravado.guardados.ilha1.armazem.length, 1);
  // vencer o último desafio junta os dois grupos (1.21: moedas e mochila também): o que estava guardado vai para o armazém e o barco não separa mais nada
  const s2 = new Sessao(gravado, criarRng(2), { agora: () => 1.8e12 }); gravado.vencidos.helena = 1; gravado.vencidos.guilherme_arca = 1; assert.equal(s2.juntarIlhas(), 3); assert.equal(gravado.caixotas, 77 + 1234); assert.equal(gravado.itens.pocao, 6); assert.equal(gravado.unido, true); assert.deepEqual(gravado.guardados, {}); assert.deepEqual([gravado.time.length, gravado.armazem.length], [1, 3]);
  assert.ok(s2.chamar('navegar', []).ok); assert.deepEqual([gravado.mapa, gravado.time.length, gravado.armazem.length], ['ilha1', 1, 3]); assert.deepEqual(gravado.guardados, {});
  // quem grava na Ilha do Vitral volta para a Ilha do Vitral
  const volta = normalizar(JSON.parse(JSON.stringify(j))); assert.equal(volta.mapa, 'ilha2'); assert.equal(new Sessao(volta, criarRng(1), { agora: () => 1.8e12 }).m.id, 'ilha2');
});

test('o porto continua sendo conteúdo: não toca em saldo, itens nem time; quem muda o mapa do jogador é a Sessao', () => {
  assert.deepEqual(Object.keys(MAPAS), ['ilha1', 'ilha2']); assert.ok(MAPAS.ilha1.porto && MAPAS.ilha2.porto); assert.ok(VERSAO >= 5);
  const fonte = fs.readFileSync(new URL('../content/porto.js', import.meta.url), 'utf8');
  assert.doesNotMatch(fonte, /caixotas|\.itens|vencidos\[|\.time\b|gravar|pedir\(|j\.mapa\s*=/, 'o porto não toca em saldo, itens, time, gravação nem no mapa do jogador');
  const casas = fs.readFileSync(new URL('../client/casas.js', import.meta.url), 'utf8'); assert.match(casas, /p\.papel === 'barqueiro'\) return barqueiro\(p\)/); const viagem = fs.readFileSync(new URL('../client/viagem.js', import.meta.url), 'utf8'); assert.match(viagem, /J\.pedir\('navegar', \[\]\)/, 'no navegador a viagem é pedida à Sessao');
  assert.doesNotMatch(casas + viagem, /\.mapa\s*=\s*'ilha/, 'e o navegador não escolhe o mapa por conta própria');
  const desenho = fs.readFileSync(new URL('../client/mundo/construcoes.js', import.meta.url), 'utf8'); assert.match(desenho, /barco: \{ q: /); assert.match(fs.readFileSync(new URL('../client/mundo/cidade.js', import.meta.url), 'utf8'), /'banco caixas /);
});
