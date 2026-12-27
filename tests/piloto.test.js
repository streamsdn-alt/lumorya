// O piloto (Etapa 2): os critérios de "está pronto quando" que dá para conferir sem tela.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { Sessao, mundoPadrao } from '../engine/sessao.js'; import { novoJogador, normalizar } from '../engine/jogador.js'; import { Aparicoes, pontosDaRegiao } from '../engine/aparicoes.js';
import { criarRng } from '../engine/rng.js'; import { criar, atributos } from '../engine/criatura.js'; import { chanceCaptura, tentarCaptura } from '../engine/captura.js';
import { CAPTURA, LUMBRA, NIVEL_MAX, XP } from '../content/regras.js'; import { ESPECIES } from '../content/especies.js'; import { DESAFIADORES } from '../content/desafios.js'; import { lendarioAgora } from '../engine/vivo.js';
import { HABILIDADES } from '../content/habilidades.js';
const T0 = Date.UTC(2026, 11, 26, 12), m = mundoPadrao('ilha1');
const nova = (semente = 1, o = {}) => { const r = { t: T0 }, s = new Sessao(normalizar(novoJogador()), criarRng(semente), { agora: () => r.t, ...o }); s.relogio = r; return s; };
const andar = (s, x, y) => { s.passo = { x: x * 16, y: y * 16, k: 'ilha1|', t: s.relogio.t }; };
const DE_CADA = { comum: 'trizo', incomum: 'orek', raro: 'hesvi', epico: 'auken', lendario: 'sorvhael' };
// luta com o golpe que mais rende
export function lutar(s, o = {}) {
  let n = 0; for (; s.b && n < 80; n++) {
    const S = s.b.s, eu = S.lados[0].time[S.lados[0].ativo], al = S.lados[1].time[S.lados[1].ativo];
    if (S.pendente.includes(0)) { const i = S.lados[0].time.findIndex(c => c.hp > 0); s.chamar('substituir', [i]); continue; }
    if (o.captura && al.hp / atributos(al).hp <= 0.35 && s.j.itens.caixa_comum) { const r = s.chamar('turno', [{ t: 'caixa', tipo: 'comum' }]); if (r.fim) return r.fim; continue; }
    if (eu.hp / atributos(eu).hp < 0.3 && s.j.itens.pocao) { const r = s.chamar('turno', [{ t: 'item', id: 'pocao', alvo: eu.id }]); if (r.fim) return r.fim; continue; }
    const pode = eu.hab.filter(h => HABILIDADES[h].custo <= eu.b.en && HABILIDADES[h].tipo === 'ataque').sort((a, b) => HABILIDADES[b].poder - HABILIDADES[a].poder)[0] || eu.hab[0];
    const r = s.chamar('turno', [{ t: 'hab', id: pode }]); assert.ok(r.ok, r.motivo); if (r.fim) return r.fim;
  } return null;
}
test('conta nova: a Aurélia entrega uma das sete, sorteada, e a visita ensina sem captura certa', () => {
  const vistas = new Set(); for (let k = 0; k < 200; k++) { const q = nova(k), r = q.chamar('receberLuz'); assert.ok(r.ok); assert.equal(q.j.time[0].sp, r.sp); vistas.add(r.sp); } assert.equal(vistas.size, 7);
  const s = nova(); assert.ok(!s.chamar('escolherInicial', ['quibo']).ok); assert.ok(s.chamar('receberLuz').ok); assert.ok(!s.chamar('receberLuz').ok, 'uma vez só'); assert.equal(s.j.caixotas, 50); assert.equal(s.j.itens.caixa_comum, 15); assert.equal(s.j.itens.pocao, 3);
  assert.ok(s.chamar('tutorial', ['treino']).ok); assert.equal(lutar(s).tipo, 'vitoria'); let pegou = null, vezes = 0;
  while (!pegou && vezes++ < 40) { s.j.itens.caixa_comum = 5; const e = s.b ? { ok: true } : s.chamar('tutorial', ['captura']); assert.ok(e.ok, e.motivo); const S = s.b.s, al = S.lados[1].time[0]; assert.ok(chanceCaptura(al, 'comum', 0) < 0.5); const r = s.chamar('turno', [{ t: 'caixa', tipo: 'comum' }]); if (r.fim && r.fim.tipo === 'captura') pegou = r; }
  assert.ok(pegou); assert.equal(s.j.time.length, 2); s.chamar('entrarSala', ['laboratorio']); assert.ok(s.chamar('curar').ok); assert.ok(s.chamar('tutorial', ['concluir']).ok); assert.ok(s.j.tutorial.feito);
});
test('a primeira captura no campo segue a tabela, sem certeza', () => {
  let sim = 0; for (let k = 0; k < 120; k++) { const s = nova(k + 3); s.chamar('tutorial', ['pular']); s.chamar('receberLuz'); s.chamar('entrarRegiao', ['campo']); s.abrir('selvagem', [criar('trizo', 1)]); const r = s.chamar('turno', [{ t: 'caixa', tipo: 'comum' }]); if (r.fim && r.fim.tipo === 'captura') sim++; } assert.ok(sim > 0 && sim < 25, sim + ' de 120 com a vida cheia');
});
test('sair, voltar e reconectar não muda as criaturas; todos veem a mesma lista', () => {
  const r = { t: T0 }, ap = new Aparicoes(m, criarRng(5), () => r.t), a = nova(1, { aparicoes: ap, quem: 1 }), b = nova(2, { aparicoes: ap, quem: 2 });
  for (const s of [a, b]) { s.escolherInicial('quibo'); s.chamar('entrarRegiao', ['campo']); }
  const ve = s => s.chamar('selvagens').lista.map(q => [q.id, q.sp, q.lv, q.x, q.y].join()).join(' '), antes = ve(a); assert.ok(antes.split(' ').length >= 40); a.chamar('entrarRegiao', ['vila']); a.chamar('entrarRegiao', ['campo']); assert.equal(ve(a), antes); assert.equal(ve(b), antes);
  assert.equal(ve(nova(9, { aparicoes: ap, quem: 1 })), ''); const f = a.chamar('selvagens').lista[0]; a.regiao = 'campo'; assert.ok(a.chamar('encontrar', [f.id]).ok); assert.match(b.chamar('encontrar', [f.id]).motivo, /Outro lumeiro/); assert.equal(b.chamar('selvagens').lista.find(q => q.id === f.id).presa, true);
  a.largar(); assert.equal(b.chamar('selvagens').lista.find(q => q.id === f.id).presa, false); assert.ok(b.chamar('encontrar', [f.id]).ok); b.fim('vitoria'); assert.ok(!b.chamar('selvagens').lista.some(q => q.id === f.id)); const n = b.chamar('selvagens').lista.length; r.t += 31 * 60000; assert.equal(b.chamar('selvagens').lista.length, n + 1);
});
test('os lugares: 40 ou mais, seis perto do portão, nível cresce com a distância', () => {
  const P = pontosDaRegiao(m, 'campo'), d = p => Math.hypot(p.x - m.inicio.x, p.y - m.inicio.y); assert.ok(P.length >= 40, P.length); assert.equal(P[0].lv, 1); assert.equal(P.at(-1).lv, 8); assert.ok(P.filter(p => p.lv <= 2).length >= 8); for (let i = 1; i < P.length; i++) assert.ok(d(P[i]) >= d(P[i - 1]) - 1.5 && P[i].lv >= P[i - 1].lv);
});
test('1.000 capturas por raridade e pilha batem com a tabela', () => {
  const rng = criarRng(77); for (const rar in DE_CADA) ['comum', 'arcana', 'soberana'].forEach((p, k) => { const c = criar(DE_CADA[rar], 1), max = atributos(c).hp; c.hp = Math.floor(max * 0.2); const alvo = CAPTURA.base[rar][k] / 100; assert.ok(Math.abs(chanceCaptura(c, p, 0) - alvo) < 1e-9); let n = 0; for (let i = 0; i < 1000; i++) if (tentarCaptura(c, p, 0, rng).ok) n++; assert.ok(Math.abs(n / 1000 - alvo) <= Math.max(0.012, 3.5 * Math.sqrt(alvo * (1 - alvo) / 1000)), `${rar} ${p}: ${n}/1000, tabela ${alvo * 100}%`);
    c.hp = max; assert.ok(Math.abs(chanceCaptura(c, p, 0) - alvo / 4) < 1e-9); c.hp = 1; c.b = { status: { id: 'lento' } }; assert.ok(Math.abs(chanceCaptura(c, p, 0) - alvo * 1.2 * 1.5) < 1e-9); assert.ok(Math.abs(chanceCaptura({ ...c, b: null, hp: Math.floor(max * 0.2) }, p, 10) - (CAPTURA.base[rar][k] + 10 * CAPTURA.porLumbra[rar]) / 100) < 1e-9); });
});
test('a Lumbra só segura até 5 níveis acima do Lumeiro', () => { const s = nova(); s.escolherInicial('quibo'); s.j.cont.capturas = 3; s.abrir('selvagem', [criar('orek', 7)]); assert.match(s.chamar('turno', [{ t: 'caixa', tipo: 'comum' }]).motivo, /não segura/); assert.equal(s.j.itens.caixa_comum, 15); s.j.lumeiro.lv = 2; assert.ok(s.chamar('turno', [{ t: 'caixa', tipo: 'comum' }]).ok); });
test('oficina: gasta sempre, sobe conforme a chance; refinaria troca 3 por 1', () => {
  const s = nova(4); s.escolherInicial('quibo'); assert.ok(!s.chamar('melhorarLumbra').ok); s.regiao = 'vila'; s.j.sala = 'oficina'; assert.match(s.chamar('melhorarLumbra').motivo, /Faltam/); Object.assign(s.j, { caixotas: 1e7 }); s.j.itens.fragmento = 1e5; let n = 0; while (s.j.lumbra < 10 && n++ < 500) { const o = s.j.caixotas, N = LUMBRA.niveis[s.j.lumbra], r = s.chamar('melhorarLumbra'); assert.ok(r.ok); assert.equal(s.j.caixotas, o - N.ouro); } assert.equal(s.j.lumbra, 10); s.j.lumbra = LUMBRA.max; assert.match(s.chamar('melhorarLumbra').motivo, /máximo/);
  s.j.itens = { caixa_comum: 90 }; const r = s.chamar('refinar', ['arcana', 30]); assert.ok(r.ok && r.fez > 20 && r.fez + r.falhou === 30); assert.ok(!s.j.itens.caixa_comum); assert.ok(!s.chamar('refinar', ['__proto__', 1]).ok); assert.ok(!s.chamar('refinar', ['soberana', 1.5]).ok);
});
test('evolução só por nível, 12 e 26; o teto segura até a Fagulha', () => {
  const s = nova(); s.escolherInicial('nubru'); const c = s.j.time[0]; assert.deepEqual(c.hab, ['nubru_0', 'nubru_1']); for (let i = 0; i < 400; i++) { s.abrir('selvagem', [criar('trizo', 9)]); s.fim('vitoria'); c.hp = atributos(c).hp; }
  assert.equal(c.lv, 10); assert.equal(c.est, 0); assert.equal(s.j.lumeiro.lv, 10); assert.equal(c.hab.length, 2); s.j.fagulhas.dourada = 1; for (let i = 0; i < 400; i++) { s.abrir('selvagem', [criar('trizo', 12)]); s.fim('vitoria'); } assert.equal(c.lv, 16); assert.equal(c.est, 1); assert.equal(c.hab.length, 3);
});
test('Mestre Bento: Fagulha na primeira, revanche uma vez por dia por 20%', () => {
  const s = nova(), D = DESAFIADORES[0]; s.escolherInicial('fliku'); s.j.time[0] = Object.assign(criar('fliku', 16, { est: 1 }), { id: s.j.time[0].id }); assert.match(s.chamar('desafiar', ['guilherme']).motivo, /mais perto/); s.chamar('entrarRegiao', ['campo']); andar(s, D.x, D.y + 1);
  const o = s.j.caixotas; assert.ok(s.chamar('desafiar', ['guilherme']).ok); const r = s.fim('vitoria'); assert.equal(r.resumo.fagulha.teto, 16); assert.ok(s.j.caixotas - o >= 150); assert.match(s.chamar('desafiar', ['guilherme']).motivo, /amanhã/); s.relogio.t += 86400000; andar(s, D.x, D.y + 1); assert.ok(s.chamar('desafiar', ['guilherme']).ok); assert.equal(s.b.premio.caixotas, 30);
});
test('Sorvhael: hora, minuto e lugar iguais para todos; forte demais no piloto', () => {
  let L = null, t = T0; for (; !L && t < T0 + 3 * 86400000; t += 60000) { L = lendarioAgora(m, t, 'solo'); if (L && L.sp !== 'sorvhael') L = null; } assert.ok(L); assert.equal(L.sp, 'sorvhael'); assert.equal(L.ate - L.de, 5 * 60000); const s = nova(); s.relogio.t = L.de + 1000; s.escolherInicial('quibo'); s.chamar('entrarRegiao', ['campo']); assert.equal(s.chamar('mundoVivo').lendario.forte, true); andar(s, L.x, L.y); const r = s.chamar('lendario', ['sorvhael']); assert.ok(!r.ok && r.forte); assert.equal(s.b, null);
  let n = 0; for (let h = 0; h < 24 * 7; h++) { let teve = 0; for (let k = 0; k < 60; k++) if ((lendarioAgora(m, T0 + h * 3600000 + k * 60000, 'solo') || {}).sp === 'sorvhael') teve = 1; n += teve; } assert.equal(n, 21);
});
test('criatura recebida em troca só obedece até 5 níveis acima', () => { const s = nova(); s.escolherInicial('quibo'); s.j.time.unshift(Object.assign(criar('orek', 9), { trocada: 1 })); s.abrir('selvagem', [criar('trizo', 9)]); assert.ok(s.chamar('turno', [{ t: 'hab', id: 'orek_0' }]).teimou); s.j.lumeiro.lv = 4; assert.ok(!s.chamar('turno', [{ t: 'hab', id: 'orek_0' }]).teimou); });
test('do 1 ao 10 jogando: ouro entre 300 e 1.500', () => {
  const ouro = []; for (const [k, ini] of ['quibo', 'mulbi', 'lelumo', 'nubru', 'fliku', 'plibo', 'ezuvi'].entries()) {
    const s = nova(100 + k); s.chamar('tutorial', ['pular']); s.escolherInicial(ini); let lutas = 0, perdeu = 0, evita = new Map(); s.chamar('entrarRegiao', ['campo']);
    for (; s.j.lumeiro.lv < 10 && lutas < 900; lutas++) { s.regiao = 'campo'; s.j.sala = null; s.relogio.t += 90000; const topo = Math.max(...s.j.time.map(c => c.lv)), L = s.chamar('selvagens').lista.filter(q => q.lv <= topo + 1 && !(evita.get(q.id) >= topo)).sort((a, b) => b.lv - a.lv), f = L[0]; if (!f) { evita.clear(); continue; } andar(s, f.x, f.y); for (const c of s.j.time) if (c.hp < atributos(c).hp * 0.5) { for (const d of s.j.time) d.hp = atributos(d).hp; break; } const e = s.chamar('encontrar', [f.id]); assert.ok(e.ok, e.motivo); const r = lutar(s, { captura: lutas % 3 === 0 }); if (r.tipo === 'derrota') { perdeu++; evita.set(f.id, topo); } }
    ouro.push([ini, s.j.caixotas, lutas, perdeu, s.j.time.length + s.j.armazem.length, s.j.itens.fragmento]);
  }
  console.log(ouro.map(o => o.join(' ')).join('\n')); for (const [i, o] of ouro) assert.ok(o >= 300 && o <= 1500, `${i}: ${o}`);
});
