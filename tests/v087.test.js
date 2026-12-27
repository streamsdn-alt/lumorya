// 0.8.7: mapa que se revela aos poucos, monstrinho desmaiado e a conquista de nadar e voar
import test from 'node:test'; import assert from 'node:assert/strict';
import { Sessao } from '../engine/sessao.js'; import { novoJogador, normalizar, diaReal } from '../engine/jogador.js'; import { gerarMundo } from '../engine/mundo.js';
import { abrirVista, viuLugar, vistaDe } from '../engine/neblina.js'; import { desmaiadoDoDia } from '../engine/desmaiado.js'; import { criar } from '../engine/criatura.js'; import { DESMAIADO } from '../content/lugares.js'; import { BOSS } from '../content/segredos.js';
const DIA = 86400000, M = gerarMundo('ilha1');
const nova = (quando = 20000 * DIA + 5000) => { const j = novoJogador(); j.time.push(criar('lelumo', 5)); j.tutorial = { passo: 'fim', feito: true }; const s2 = { t: quando }, s = new Sessao(j, () => 0.5, { agora: () => s2.t }); return { s, j: s.j, rel: s2 }; };
test('mapa: conta nova começa toda na névoa e cada passo abre só o que está em volta', () => {
  const { s, j } = nova(); assert.equal(vistaDe(j, M), ''); s.chamar('andar', [M.inicio.x * 16, M.inicio.y * 16]);
  assert.ok(viuLugar(M, j.visto.ilha1, M.inicio.x, M.inicio.y)); assert.ok(!viuLugar(M, j.visto.ilha1, 20, 170)); assert.ok(!viuLugar(M, j.visto.ilha1, M.inicio.x + 40, M.inicio.y));
  const antes = j.visto.ilha1; s.chamar('andar', [M.inicio.x * 16 + 2, M.inicio.y * 16]); assert.equal(j.visto.ilha1, antes); assert.ok(antes.length <= 240);
});
test('mapa: conta antiga guarda o que há em volta dos portais que já acendeu, e nada dela some', () => {
  const j = novoJogador(); delete j.visto; const p = M.clareiras[0]; j.portais = { [p.id]: 1 }; j.caixotas = 77; j.ovos = [{ id: 'ovo1', sp: 'nubru', vitorias: 4 }]; normalizar(j);
  assert.deepEqual(j.visto, {}); assert.ok(viuLugar(M, vistaDe(j, M), p.x, p.y)); assert.equal(j.caixotas, 77); assert.deepEqual(j.ovos, [{ id: 'ovo1', sp: 'nubru', vitorias: 4 }]);
});
test('mapa: o texto guardado lê de volta igual', () => { let s = ''; for (const [x, y] of [[0, 0], [319, 287], [160, 140]]) s = abrirVista(M, s, x, y); assert.ok(viuLugar(M, s, 1, 1) && viuLugar(M, s, 318, 286) && viuLugar(M, s, 160, 140) && !viuLugar(M, s, 60, 200)); });
test('desmaiado: é raro, igual para todos no dia e só pode ser socorrido de perto, uma vez', () => {
  let n = 0; for (let d = 0; d < 2000; d++) if (desmaiadoDoDia(M, d)) n++; assert.ok(Math.abs(n / 2000 - DESMAIADO.chance) < 0.05, String(n));
  let dia = 20000; while (!(desmaiadoDoDia(M, dia) || {}).regiao || desmaiadoDoDia(M, dia).regiao !== 'campo') dia++; const d = desmaiadoDoDia(M, dia); assert.deepEqual(d, desmaiadoDoDia(gerarMundo('ilha1'), dia));
  const { s, j } = nova(dia * DIA + 5000); s.chamar('entrarRegiao', ['campo']); s.regiao = 'campo'; s.chamar('andar', [M.inicio.x * 16, M.inicio.y * 16]); assert.equal(s.chamar('socorrer').ok, false); assert.equal(j.ovos.length, 0);
  s.chamar('andar', [d.x * 16, d.y * 16]); const r = s.chamar('socorrer'); assert.ok(r.ok, r.motivo); assert.equal(j.ovos[0].sp, d.sp); assert.equal(s.chamar('socorrer').ok, false); assert.equal(j.ovos.length, 1);
  const linhas = []; for (let i = 0; i < BOSS.ovo.vitorias; i++) s.chocar(linhas, {}); assert.equal(j.ovos.length, 0); assert.ok(j.time.some(m => m.sp === d.sp && m.reg.como === 'ovo')); assert.match(linhas[0], /acordou/);
});
test('desmaiado: com o lugar cheio ele não some', () => {
  let dia = 20000; while ((desmaiadoDoDia(M, dia) || {}).regiao !== 'campo') dia++; const d = desmaiadoDoDia(M, dia), { s, j } = nova(dia * DIA); s.regiao = 'campo'; s.chamar('andar', [d.x * 16, d.y * 16]);
  j.ovos = [1, 2, 3].map(i => ({ id: 'o' + i, sp: 'nubru', vitorias: 0 })); assert.equal(s.chamar('socorrer').ok, false); j.ovos.pop(); assert.ok(s.chamar('socorrer').ok); assert.equal(diaReal(dia * DIA), dia);
});
test('nadar e voar: a conquista vem uma vez só, com a primeira criatura que já consegue', () => {
  const { s, j } = nova(); j.time.push(criar('vizu', 4)); let r = s.chamar('andar', [2500, 2500]); assert.ok(!j.conquistas.nadar);
  j.armazem.push(criar('vizu', 14, { est: 1 })); r = s.chamar('andar', [2500, 2500]); assert.ok(r.conquistas.includes('nadar')); assert.ok(!j.conquistas.voar);
  j.armazem = []; r = s.chamar('andar', [2500, 2500]); assert.ok(!(r.conquistas || []).includes('nadar')); assert.ok(j.conquistas.nadar);
});
