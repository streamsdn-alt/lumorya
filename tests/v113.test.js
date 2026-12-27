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
  const s = sessao(3); s.chamar('tutorial', ['pular']); const r = s.escolherInicial('mulbi'), ini = s.j.time[0];
  assert.deepEqual(ini.reg, { como: 'inicial', regiao: 'vila', quando: T0, lv: 1 }); assert.ok(PERSONALIDADES[ini.pers]); assert.equal(ini.vinc, 0); assert.deepEqual(ini.evos, []); assert.deepEqual(ini.bat, { n: 0, v: 0, d: 0, cap: 0, ult: [] });
  assert.equal(r.id, ini.id);
  s.chamar('entrarRegiao', ['campo']); s.relogio.t = T0 + 5000; ini.lv = 12; ini.hp = atributos(ini).hp; const v0 = ini.vinc;
  encontrar(s); const alvo = ativo(s.b.s, 1), sorte = s.rng; s.rng = () => 0; const fim = lutar(s, () => ({ t: 'caixa', tipo: 'comum' })); s.rng = sorte; assert.equal(fim.fim.tipo, 'captura');
  const novo = s.j.time[1]; assert.equal(novo.id, alvo.id); assert.deepEqual(novo.reg, { como: 'captura', regiao: 'campo', quando: T0 + 5000, lv: novo.lv }); assert.equal(novo.pers, personalidadeDe(novo.id)); assert.equal(fim.fim.resumo.capturado.pers, novo.pers);
  assert.equal(novo.b, undefined, 'nada da batalha fica na criatura');
  // o líder que participou ganhou a batalha na ficha e um pouco de vínculo
  assert.equal(ini.bat.n, 1); assert.equal(ini.bat.v, 1); assert.equal(ini.bat.cap, 1); assert.equal(ini.bat.ult[0].r, 'c'); assert.match(ini.bat.ult[0].c, /selvagem$/); assert.ok(ini.vinc > v0);
  assert.ok(fim.fim.resumo.vinculo.some(q => q.id === ini.id && q.pontos === ini.vinc - v0));
  // ovo: nasce com registro de ovo, na região onde chocou
  s.j.ovos = [{ id: 'o1', sp: 'nubru', vitorias: 9 }]; const linhas = [], R = {}; s.chocar(linhas, R); const filhote = [...s.j.time, ...s.j.armazem].find(m => m.sp === 'nubru' && m.reg.como === 'ovo'); assert.ok(filhote); assert.equal(filhote.reg.regiao, 'campo');
});

test('criaturas antigas: ganham os campos sem passado inventado; o vínculo começa pelos níveis ganhos com o lumeiro; normalizar duas vezes não muda nada', () => {
  const a = criar('mulbi', 14); a.nvCaptura = 1; a.est = 1; const b = criar('plibo', 5, { shiny: true }); const c = criar('nubru', 30); c.nvCaptura = 2;
  const velha = { time: [a, b], armazem: [c], caixotas: 500, itens: { pocao: 2 }, pagas: [], bestiario: { mulbi: { 0: 1, 1: 1 } }, capturas: { plibo: 1 }, tutorial: { passo: 'fim', feito: true } };
  const antes = JSON.parse(JSON.stringify(velha)), j = normalizar(JSON.parse(JSON.stringify(velha)));
  for (const [i, m] of [...j.time, ...j.armazem].entries()) {
    const o = [...antes.time, ...antes.armazem][i]; for (const k in o) if (k !== 'aprendidas' && k !== 'hab') assert.deepEqual(k === 'hp' ? vidaDeAntes(m) : m[k], o[k], `${m.sp}.${k} mudou`);
    assert.deepEqual(m.reg, { como: null, regiao: null, quando: null, lv: o.nvCaptura, antiga: true }, 'data e região ficam em branco; o nível original é o que a gravação tinha');
    assert.ok(PERSONALIDADES[m.pers]); assert.equal(m.pers, personalidadeDe(m.id)); assert.deepEqual(m.evos, [], 'evoluções passadas não são inventadas'); assert.equal(m.bat.n, 0); assert.equal(m.apelido, undefined);
  }
  assert.equal(j.time[0].vinc, 13 * VINCULO.antiga.porNivel); assert.equal(j.time[1].vinc, 0); assert.equal(j.armazem[0].vinc, VINCULO.antiga.teto, 'o vínculo de chegada não passa de Amigo');
  assert.equal(nivelDoVinculo(j.armazem[0]), 3); assert.equal(j.itens.petisco, 3, 'presente de chegada'); assert.deepEqual(j.explorados, {});
  const copia = JSON.stringify(j); normalizar(j); assert.equal(JSON.stringify(j), copia, 'ler a conta de novo não muda nada nem repete o presente');
  // gravação local: a v6 sobe para a v7
  assert.equal(VERSAO, 7); let d = { v: 6, jogador: JSON.parse(JSON.stringify(velha)), eu: { x: 1, y: 2 } }; while (d.v < VERSAO) d = MIGRA[d.v](d); assert.equal(d.v, 7); assert.equal(d.jogador.time[0].reg.antiga, true); assert.deepEqual(d.eu, { x: 1, y: 2 });
  // criatura estragada não derruba a leitura
  const torta = normalizar({ time: [{ ...criar('mulbi', 3), pers: 'xyz', vinc: -5, evos: 'a', bat: 7, apelido: '  <b>  ' }], armazem: [], itens: {}, explorados: {} }).time[0];
  assert.ok(PERSONALIDADES[torta.pers]); assert.equal(torta.vinc, 0); assert.deepEqual(torta.evos, []); assert.equal(torta.bat.n, 0); assert.equal(torta.apelido, 'b');
});


test('apelido: até 12 letras, sem marcação; vazio volta ao nome da espécie; vale para time e armazém, nunca em batalha', () => {
  const s = sessao(7); s.chamar('tutorial', ['pular']); s.escolherInicial('lelumo'); const m = s.j.time[0];
  let r = s.chamar('apelidar', [m.id, '  Gotinha   Azul  ']); assert.ok(r.ok); assert.equal(m.apelido, 'Gotinha Azul'); assert.equal(nomeProprio(m), 'Gotinha Azul');
  r = s.chamar('apelidar', [m.id, 'Um nome comprido demais para caber']); assert.equal(m.apelido.length <= APELIDO_MAX, true);
  r = s.chamar('apelidar', [m.id, '<img src=x onerror=1>']); assert.ok(!/[<>"'&]/.test(m.apelido));
  r = s.chamar('apelidar', [m.id, '   ']); assert.ok(r.ok); assert.equal(m.apelido, undefined); assert.equal(nomeProprio(m), ESPECIES.lelumo.formas[0].nome);
  assert.equal(limparApelido(null), ''); assert.equal(limparApelido('a\u0000b\nc'), 'ab c');
  assert.equal(s.chamar('apelidar', ['nao-existe', 'x']).ok, false);
  s.chamar('entrarRegiao', ['campo']); encontrar(s); assert.equal(s.chamar('apelidar', [m.id, 'Zé']).ok, false);
});




test('troca: o registro acompanha a criatura, anota de quem veio e ela guarda metade do vínculo', () => {
  const m = completar(criar('plibo', 9)); m.apelido = 'Gota'; m.vinc = 101; m.hoje = { d: 3, carinho: 3 }; m.reg = { como: 'captura', regiao: 'lago', quando: T0, lv: 7 };
  aoTrocar(m, 'Téo', T0 + 9); assert.equal(m.vinc, 50); assert.equal(m.apelido, 'Gota'); assert.deepEqual(m.reg.troca, { de: 'Téo', quando: T0 + 9 }); assert.equal(m.reg.regiao, 'lago'); assert.equal(m.hoje, undefined);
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
