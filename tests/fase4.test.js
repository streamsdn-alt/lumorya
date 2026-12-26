// Fase 4 da grande atualização: pessoas 48×64 (1.23) com silhueta própria, caminhada de 8 quadros, retratos e moradores com rotina.
import test from 'node:test';
import { REGIOES } from '../content/regioes.js';
import assert from 'node:assert/strict';
import { quadroPessoa, retratoPessoa, quadroAndando, quadroParado, PW, PH, COLUNAS, DIRECOES, Q, CARAS, direcaoDoPasso, quadroMontado, PASSO_PX, TREINADOR_PADRAO, TREINADOR_FIXO } from '../client/sprites/pessoas.js';
import * as CAV from '../client/sprites/cavaleiro-dados.js';
import { infla } from '../client/sprites/infla.js';
import { IND } from '../client/sprites/treinador-dados.js';
import { PECAS } from '../content/aparencia.js';
import { ROUPAS } from '../content/roupas.js';
import { MORADORES, ondeEsta, falaDe, ehNoite } from '../content/moradores.js';
import { DESAFIADORES } from '../content/desafios.js';
import { SALAS } from '../content/interiores.js';
import { INICIO } from '../content/vila.js';
import { gerarMundo, gerarSala, ehSolido } from '../engine/mundo.js';
import { novoJogador } from '../engine/jogador.js';
import { criar } from '../engine/criatura.js';

const JOGADOR = { ...TREINADOR_PADRAO, ...TREINADOR_FIXO };
const NOMEADOS = [['jogador', JOGADOR], ...Object.values(SALAS).flatMap(s => s.npcs.map(n => [n.id, n.visual])), ...DESAFIADORES.map(d => [d.id, d.visual])];
const TODOS = [...NOMEADOS, ...MORADORES.map(m => [m.id, m.visual])];
const px = (b, x, y, w = PW) => { const i = (y * w + x) * 4; return b[i + 3] ? (b[i] << 16) | (b[i + 1] << 8) | b[i + 2] : -1; };
const caixa = b => { let x0 = PW, x1 = -1, y0 = PH, y1 = -1; for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (px(b, x, y) >= 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; };
const linhasDaCor = (b, cor, filtro = () => true) => { const ys = []; for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (px(b, x, y) === cor && filtro(x)) ys.push(y); return ys; };

test('pessoas: todas têm folha 48×64 completa (8 direções × 15 quadros), com os pés sempre na mesma linha', () => {
  assert.deepEqual([PW, PH, COLUNAS, DIRECOES], [48, 64, 15, 8]);
  assert.deepEqual(NOMEADOS.map(n => n[0]), ['jogador', 'daniel', 'berga', 'jean', 'lia', 'lila', 'vicente', 'iris', 'noe', 'taiany', 'guilherme', 'vitoria', 'joao', 'ravi', 'marina', 'otto', 'helena', 'guilherme_arca']);   // 1.16: a Zoraide e o Dr. Elias (Vitral) e os quatro mestres da Ilha do Vitral
  for (const [id, v] of TODOS) for (let d = 0; d < DIRECOES; d++) for (let q = 0; q < COLUNAS; q++) {
    const b = quadroPessoa(v, d, q), c = caixa(b); assert.equal(b.length, PW * PH * 4); assert.ok(c.x1 > c.x0 + 14 && c.y1 > c.y0 + 34, `${id} ${d}/${q} vazio`);
    if (q >= 8) assert.equal(c.y1, 61, `${id} dir ${d} quadro ${q}: o pé saiu do chão`); else assert.ok(c.y1 >= 59 && c.y1 <= 63, `${id} ${d}/${q}: pé em ${c.y1}`);
  }
});
test('pessoas: cada uma tem silhueta própria, e as cores ficam contadas', () => {
  const mascara = v => { const b = quadroPessoa(v, 0, Q.PARADO); return Array.from({ length: PW * PH }, (_, i) => b[i * 4 + 3] ? 1 : 0); };
  const ms = NOMEADOS.map(([id, v]) => [id, mascara(v)]);
  for (let i = 0; i < ms.length; i++) for (let k = i + 1; k < ms.length; k++) { const dif = ms[i][1].reduce((a, p, n) => a + (p !== ms[k][1][n]), 0); assert.ok(dif >= 12, `${ms[i][0]} e ${ms[k][0]} têm a mesma silhueta (${dif} px de diferença)`); }
  for (const [id, v] of TODOS) { const cores = new Set(), b = quadroPessoa(v, 0, Q.PARADO); for (let i = 0; i < b.length; i += 4) if (b[i + 3]) cores.add((b[i] << 16) | (b[i + 1] << 8) | b[i + 2]); assert.ok(cores.size >= 12 && cores.size <= 110, `${id}: ${cores.size} cores`); }
});
test('caminhada: 8 quadros diferentes em cada direção, e as pernas se alternam a cada meio ciclo', () => {
  for (let d = 0; d < DIRECOES; d++) { const qs = Array.from({ length: 8 }, (_, q) => Buffer.from(quadroPessoa(JOGADOR, d, q)).toString('base64')); assert.equal(new Set(qs).size, 8, `direção ${d}: quadros repetidos`); }
  const v = { ...JOGADOR, sapato: '#00ff00' }, pe = (q, lado) => { const b = quadroPessoa(v, 0, q); let m = 0; for (let y = 0; y < PH; y++) for (let x = lado ? PW / 2 : 0; x < (lado ? PW : PW / 2); x++) { const i = (y * PW + x) * 4; if (b[i + 3] && b[i + 1] > 100 && b[i] < 60 && b[i + 2] < 60) m = Math.max(m, y); } return m; };
  const dif = Array.from({ length: 8 }, (_, q) => pe(q, 0) - pe(q, 1)); assert.ok(Math.max(...dif) > 0 && Math.min(...dif) < 0, 'ora um pé está mais à frente, ora o outro: ' + dif); assert.ok(dif.some((x, q) => x * dif[(q + 4) % 8] < 0), 'meio ciclo depois, a outra perna: ' + dif);
});
test('direções: a direita é o espelho da esquerda, e as diagonais só mudam o desenho', () => {
  for (const [e, d] of [[1, 2], [4, 5], [6, 7]]) for (const q of [Q.PARADO, 3]) { const a = quadroPessoa(JOGADOR, e, q), b = quadroPessoa(JOGADOR, d, q); for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) assert.equal(px(a, x, y), px(b, PW - 1 - x, y)); }
  assert.equal(new Set(Array.from({ length: 8 }, (_, d) => Buffer.from(quadroPessoa(JOGADOR, d, Q.PARADO)).toString('base64'))).size, 8);
  assert.deepEqual([[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, y]) => direcaoDoPasso(x, y, 0)), [5, 4, 7, 6]); assert.equal(direcaoDoPasso(1, 0.1, 2), 2); assert.equal(direcaoDoPasso(0, -1, 3), 3); assert.equal(direcaoDoPasso(0, 0, 1), 1);
});
test('camadas: toda peça do Personagem e do Ateliê tem desenho em cada vista', () => {
  const tem = (n, vistas, quadros) => { assert.ok(IND[n], n + ': sem desenho'); const k = new Set(IND[n].filter((_, i) => i % 6 === 0)); for (const i of vistas) for (let f = 0; f < quadros; f++) assert.ok(k.has(i * 9 + f), `${n}: vista ${i}, quadro ${f}`); }, V = [0, 1, 2, 3, 4];
  for (const [k, vistas, quadros, fora] of [['roupa', V, 9, 'camisa'], ['calca', V, 9, 'comprida'], ['sapato', V, 9, 'sapato'], ['cabelo', V, 1, 'careca'], ['chapeu', V, 1, 'nenhum'], ['olho', [0, 1, 2], 1, 'normal']]) for (const [t] of PECAS[k].tipos) if (t !== fora) tem(t, vistas, quadros);
  for (const id of Object.keys(ROUPAS)) { const [p, t] = id.split(':'); tem(t, t === 'gravata' ? [0, 1, 2] : V, p === 'chapeu' ? 1 : 9); } tem('natal', V, 1); tem('mochila', V, 9); tem('barba', [0, 1, 2], 1);
});
test('o quadro avança pela distância andada: um a cada 5,5 px, e parado ninguém desliza', () => {
  assert.equal(PASSO_PX, 5.5);
  assert.equal(quadroAndando(0), 0); assert.equal(quadroAndando(5.4), 0); assert.equal(quadroAndando(5.5), 1); assert.equal(quadroAndando(5.5 * 7.5), 7); assert.equal(quadroAndando(5.5 * 8), 0);
  for (let d = 0; d < 400; d += 0.7) assert.equal(quadroAndando(d), Math.floor(d / 5.5) % 8);
  const vistos = new Set(); for (let t = 0; t < 40; t += 0.02) vistos.add(quadroParado(t, 0));
  assert.deepEqual([...vistos].sort((a, b) => a - b), [Q.PARADO, Q.RESPIRA, Q.PISCA, Q.OLHA_E, Q.OLHA_D], 'parado: respira, pisca e olha em volta');
  const semOlhar = new Set(); for (let t = 0; t < 40; t += 0.02) semOlhar.add(quadroParado(t, 0, false)); assert.ok(!semOlhar.has(Q.OLHA_E) && !semOlhar.has(Q.OLHA_D));
  const b = quadroPessoa(JOGADOR, 0, Q.PISCA), a = quadroPessoa(JOGADOR, 0, Q.PARADO); const branco = x => linhasDaCor(x, 0xfffffe).length + Array.from({ length: PW * PH }, (_, i) => i).filter(i => { const y = Math.floor(i / PW); return y > 22 && y < 31 && x[i * 4 + 3] && Math.min(x[i * 4], x[i * 4 + 1], x[i * 4 + 2]) > 235; }).length; assert.ok(branco(b) < branco(a), 'piscando, o olho fecha');
});
test('personalização do jogador: pele, cabelo, roupa, calça e boné mudam a cor sem mudar a silhueta', () => {
  const base = quadroPessoa(JOGADOR, 0, Q.PARADO);
  for (const k of ['pele', 'cabelo', 'roupa', 'calca', 'chapeu']) {
    const b = quadroPessoa({ ...JOGADOR, [k]: '#3a7bd5' }, 0, Q.PARADO); let cor = 0, forma = 0;
    for (let i = 0; i < b.length; i += 4) { if (!!b[i + 3] !== !!base[i + 3]) forma++; else if (b[i] !== base[i] || b[i + 1] !== base[i + 1] || b[i + 2] !== base[i + 2]) cor++; }
    assert.equal(forma, 0, k); assert.ok(cor >= 6, `${k}: só ${cor} px mudaram`);
  }
});
test('quem atende tem quadros de ação: Nico arruma a prateleira, Berga cuida de um bicho, Anselma anota', () => {
  const acao = id => Object.values(SALAS).flatMap(s => s.npcs).find(n => n.id === id).visual;
  assert.equal(acao('daniel').acao, 'prateleira'); assert.equal(acao('berga').acao, 'cuida'); assert.equal(acao('jean').acao, 'anota');
  for (const [id, dir] of [['daniel', 3], ['berga', 2], ['jean', 0]]) {
    const v = acao(id), p = Buffer.from(quadroPessoa(v, dir, Q.PARADO)).toString('base64'), a = Buffer.from(quadroPessoa(v, dir, Q.ACAO)).toString('base64'), b = Buffer.from(quadroPessoa(v, dir, Q.ACAO + 1)).toString('base64');
    assert.ok(a !== p && b !== p && a !== b, id);
  }
  assert.ok(gerarSala('mercado').mascote, 'a Berga tem um bicho no balcão para cuidar');
});
test('retratos: 64×64, com três expressões diferentes para cada pessoa', () => {
  assert.deepEqual(CARAS, ['normal', 'feliz', 'bravo']);
  for (const [id, v] of TODOS) {
    const rs = CARAS.map(c => retratoPessoa(v, c)); for (const r of rs) { assert.equal(r.length, 64 * 64 * 4); let n = 0; for (let i = 3; i < r.length; i += 4) if (r[i]) n++; assert.ok(n > 1200, `${id}: retrato vazio`); }
    const s = rs.map(r => Buffer.from(r).toString('base64')); assert.equal(new Set(s).size, 3, `${id}: expressões iguais`);
  }
});
test('moradores: de 6 a 8 na Cidade, mais os figurantes, e três no Vitral, com rotina em lugares livres e alcançáveis, e falas que mudam com a hora e com o progresso', () => {
  const daIlha = k => MORADORES.filter(p => (p.mapa || 'ilha1') === k && !p.figurante); assert.ok(MORADORES.filter(p => p.figurante).length >= 4); assert.ok(daIlha('ilha1').length >= 6 && daIlha('ilha1').length <= 8); assert.equal(daIlha('ilha2').length, 3); assert.equal(new Set(MORADORES.map(m => m.id)).size, MORADORES.length); assert.equal(new Set(MORADORES.map(m => m.nome)).size, MORADORES.length);
  const mundos = {}; for (const k of ['ilha1', 'ilha2']) {
    const m = gerarMundo(k), v = new Uint8Array(m.w * m.h), fila = [[Math.floor(m.inicio.x), Math.floor(m.inicio.y)]]; v[fila[0][1] * m.w + fila[0][0]] = 1;
    for (let i = 0; i < fila.length; i++) { const [x, y] = fila[i]; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const nx = x + a, ny = y + b; if (!ehSolido(m, nx, ny) && !v[ny * m.w + nx]) { v[ny * m.w + nx] = 1; fila.push([nx, ny]); } } }
    mundos[k] = [m, v];
  }
  const ids = new Set(DESAFIADORES.map(d => d.id));
  const novo = novoJogador(), comTime = { ...novoJogador(), time: [criar('lumis', 5)], bestiario: { lumis: { 0: 1 } } };
  const campeao = { ...comTime, vencidos: { taiany: 1, guilherme: 1, vitoria: 1, joao: 1 }, bestiario: Object.fromEntries(Array.from({ length: 45 }, (_, i) => ['e' + i, { 0: 1 }])) };
  let mudamComHora = 0;
  for (const p of MORADORES) {
    assert.ok(p.rotina.length >= 1 && p.vel > 0, p.id); const [m, v] = mundos[p.mapa || 'ilha1'];
    for (const r of p.rotina) { const [x, y] = r.em.map(Math.floor); assert.ok(!ehSolido(m, x, y) && v[y * m.w + x], `${p.id}: lugar ${r.em} não é alcançável`); assert.equal(REGIOES[m.reg[y * m.w + x]].id, m.cidade, `${p.id}: fora da cidade`); assert.ok(r.de >= 0 && r.de < 24 && r.ate >= 0 && r.ate <= 24); }
    for (let h = 0; h < 24; h += 0.5) assert.ok(p.rotina.filter(r => r.de <= r.ate ? h >= r.de && h < r.ate : h >= r.de || h < r.ate).length <= 1, `${p.id}: dois lugares às ${h}h`);
    assert.ok(!p.falas[p.falas.length - 1].se, `${p.id}: falta a fala que vale sempre`);
    for (const f of p.falas) { assert.ok(f.txt.length >= 1 && f.txt.every(t => typeof t === 'string' && t.length > 10 && t.length < 140), p.id); assert.ok(!f.cara || CARAS.includes(f.cara)); if (f.se) for (const k of ['venceu', 'falta']) assert.ok(!f.se[k] || ids.has(f.se[k]), `${p.id}: ${f.se[k]}`); }
    const dia = falaDe(p, comTime, 12), noite = falaDe(p, comTime, 22); assert.ok(dia.txt && CARAS.includes(dia.cara)); if (dia.txt !== noite.txt) mudamComHora++;
    if (p.mapa === 'ilha2') assert.notEqual(falaDe(p, { ...campeao, vencidos: { ...campeao.vencidos, ravi: 1, marina: 1, otto: 1, helena: 1 } }, 12).txt, falaDe(p, campeao, 12).txt, `${p.id}: a fala não muda para quem venceu a Selene`);   // no Vitral só chega quem já é campeão da primeira ilha
    else if (!p.figurante) { assert.notEqual(falaDe(p, novo, 12).txt, dia.txt, `${p.id}: a fala não muda para quem ainda não tem criatura`); assert.notEqual(falaDe(p, campeao, 12).txt, dia.txt, `${p.id}: a fala não muda para o campeão`); }
    const voltas = new Set([0, 1, 2, 3].map(n => falaDe(p, comTime, 12, n).txt)); assert.ok(voltas.size >= 1);
  }
  assert.ok(mudamComHora >= 5, `só ${mudamComHora} moradores mudam de fala à noite`);
  assert.ok(ehNoite(22) && ehNoite(3) && !ehNoite(12));
  assert.equal(MORADORES.filter(p => ondeEsta(p, 12)).length, MORADORES.length, 'ao meio-dia estão todos na rua');
  for (const k of ['ilha1', 'ilha2']) { const l = daIlha(k); assert.ok(l.filter(p => ondeEsta(p, 23)).length <= 2 && l.some(p => ondeEsta(p, 23)), k + ': tarde da noite quase todos estão em casa, mas alguém faz a ronda'); }
});
test('montado: nas 8 direções as pernas aparecem dobradas e um pouco abertas, com a calça e o sapato da pessoa', () => {
  for (const extra of [{}, { corpo: 'pequeno' }, { calcaTipo: 'bermuda' }]) for (let d = 0; d < DIRECOES; d++) {
    const a = quadroPessoa({ ...JOGADOR, ...extra }, d, Q.PARADO), b = quadroMontado({ ...JOGADOR, ...extra }, d), larg = (q, y0, y1) => { let m = PW, n = -1; for (let y = y0; y <= y1; y++) for (let x = 0; x < PW; x++) if (q[(y * PW + x) * 4 + 3]) { m = Math.min(m, x); n = Math.max(n, x); } return n - m + 1; };
    assert.equal(caixa(b).y1, 63, 'os pés cabem no quadro'); assert.ok(larg(b, 52, 60) > larg(a, 54, 60), `direção ${d}: pernas mais abertas que em pé`);
  }
  const cor = c => Buffer.from(quadroMontado({ ...JOGADOR, calca: c }, 0)).toString('base64'); assert.notEqual(cor('#ff0000'), cor('#00ff00'));
});
test('Cavaleiro das Cinzas: dois quadros inteiros, diferentes e com cores da paleta', () => {
  const n = CAV.LARG * 2 * CAV.ALT, b = infla(Uint8Array.from(Buffer.from(CAV.Z, 'base64')), n); assert.equal(b.length, n); assert.ok(Math.max(...b) <= CAV.PAL.length / 6);
  let cheio = [0, 0], dif = 0; for (let y = 0; y < CAV.ALT; y++) for (let x = 0; x < CAV.LARG; x++) { const p = b[y * CAV.LARG * 2 + x], q = b[y * CAV.LARG * 2 + x + CAV.LARG]; cheio[0] += p > 0; cheio[1] += q > 0; dif += p !== q; }
  assert.ok(cheio.every(c => c > n / 2 * 0.35 && c < n / 2 * 0.8), 'moto e caveira sem fundo: ' + cheio); assert.ok(dif > 60, 'o fogo se mexe');
});
