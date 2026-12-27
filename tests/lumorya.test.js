// Lumorya: loja, mercado, mapa, portões, luzes e gravação antiga.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { Sessao, mundoPadrao } from '../engine/sessao.js'; import { novoJogador, normalizar } from '../engine/jogador.js'; import { criarRng } from '../engine/rng.js'; import { criar, atributos } from '../engine/criatura.js';
import { itensDaLoja, precoCriatura, valorDeVenda, ofertasDoDia } from '../engine/comercio.js'; import { ITENS } from '../content/itens.js'; import { ESPECIES } from '../content/especies.js'; import { ELEMENTOS } from '../content/regras.js'; import { HABILIDADES } from '../content/habilidades.js';
const m = mundoPadrao('ilha1'), T0 = Date.UTC(2026, 11, 26, 12), nova = (n = 1) => new Sessao(normalizar(novoJogador()), criarRng(n), { agora: () => T0 });
const alcance = (() => { const v = new Uint8Array(m.w * m.h), f = [[Math.floor(m.inicio.x), Math.floor(m.inicio.y)]]; v[f[0][1] * m.w + f[0][0]] = 1; for (const [x, y] of f) for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const k = (y + b) * m.w + x + a; if (!v[k] && !m.solido[k]) { v[k] = 1; f.push([x + a, y + b]); } } return v; })();
const chega = (x, y) => [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => alcance[(Math.floor(y) + b) * m.w + Math.floor(x) + a]);

test('luzes: sete, cada uma vence uma só e é vencida por uma só, em roda', () => {
  const k = Object.keys(ELEMENTOS); assert.equal(k.length, 7); let q = k[0]; const roda = new Set(); for (let i = 0; i < 7; i++) { roda.add(q); assert.equal(ELEMENTOS[q].vence.length, 1); q = ELEMENTOS[q].vence[0]; } assert.equal(roda.size, 7); assert.equal(q, k[0]);
});
test('criaturas: onze de cada luz da ilha 1, atributos crescem a cada fase e todo golpe existe', () => {
  const porLuz = l => Object.values(ESPECIES).filter(e => e.el === l && e.raridade !== 'celestial').length; assert.equal(porLuz('dourada'), 11); for (const l of ['verdante', 'anil', 'rubra']) assert.equal(porLuz(l), 11, l);
  for (const [sp, E] of Object.entries(ESPECIES)) { for (const f of E.formas) for (const h of f.aprende) assert.ok(HABILIDADES[h], `${sp} ${h}`); const s = E.formas.map((f, est) => { const a = atributos(criar(sp, 20, { est })); return a.hp + a.atk + a.def + a.spd; }); for (let i = 1; i < s.length; i++) assert.ok(s[i] > s[i - 1], sp); }
});
test('loja: só vende no balcão, não fica devendo e revender nunca dá lucro', () => {
  const s = nova(); s.chamar('escolherInicial', ['lelumo']); s.j.caixotas = 100; assert.ok(!s.chamar('comprarItem', ['pocao', 1]).ok); s.chamar('entrarSala', ['loja']); assert.ok(s.chamar('comprarItem', ['pocao', 2]).ok); assert.equal(s.j.caixotas, 100 - 2 * ITENS.pocao.preco); assert.ok(!s.chamar('comprarItem', ['pocao', 99]).ok); assert.ok(!s.chamar('comprarItem', ['pocao', -1]).ok);
  for (const k of itensDaLoja()) assert.ok((ITENS[k].valor || 0) < ITENS[k].preco, k);
});
test('Berga: ofertas iguais no dia, só centelhas, cada uma uma vez; vender paga menos do que custa e nunca leva a última', () => {
  const o = ofertasDoDia(100, 5); assert.deepEqual(o, ofertasDoDia(100, 5)); for (const q of o) assert.equal(ESPECIES[q.sp].raridade, 'comum'); const c = criar('trizo', 8); assert.ok(valorDeVenda(c) < precoCriatura(c));
  const s = nova(); s.chamar('escolherInicial', ['lelumo']); s.j.caixotas = 99999; s.chamar('entrarSala', ['mercado']); assert.ok(s.chamar('comprarCriatura', [0]).ok); assert.ok(!s.chamar('comprarCriatura', [0]).ok); assert.equal(s.j.time.length, 2); const [a, b] = s.j.time.map(q => q.id); assert.ok(s.chamar('venderCriatura', [a]).ok); assert.ok(!s.chamar('venderCriatura', [b]).ok); assert.equal(s.j.time.length, 1);
});
test('vilas: cada casa fora da cidade tem função, se alcança a pé e só atende quem está na porta', () => {
  for (const [t, n] of [['descanso', 3], ['loja', 1], ['oficina', 1]]) assert.ok(m.servicos.filter(s => s.servico === t).length >= n, t);
  for (const s of m.servicos) assert.ok(!m.solido[Math.floor(s.y) * m.w + Math.floor(s.x)], s.id);
  const s = nova(); s.chamar('escolherInicial', ['lelumo']); s.j.caixotas = 500; const L = m.servicos.find(q => q.servico === 'loja'), D = m.servicos.find(q => q.servico === 'descanso'); s.j.descobertas.lago = 1;
  assert.ok(!s.chamar('comprarItem', ['pocao', 1]).ok); s.regiao = 'lago'; s.passo = { x: L.x * 16, y: L.y * 16, k: 'ilha1|' }; assert.ok(s.chamar('comprarItem', ['pocao', 1]).ok); assert.ok(!s.chamar('melhorarLumbra', []).ok);
  s.j.time[0].hp = 1; s.regiao = D.regiao || 'bosque'; s.passo = { x: D.x * 16, y: D.y * 16, k: 'ilha1|' }; assert.ok(s.chamar('curar', []).tudo); assert.ok(s.j.time[0].hp > 1);
});
test('mapa: toda porta leva a uma sala com função e tudo que importa se alcança a pé', () => {
  const s = nova(); s.chamar('escolherInicial', ['lelumo']); for (const p of m.portas) { assert.ok(s.chamar('entrarSala', [p.sala]).ok, p.sala); s.chamar('sairSala'); }
  for (const n of m.npcs) assert.ok(chega(n.x, n.y), n.id); for (const p of m.portais) assert.ok(chega(p.x, p.y)); 
});
test('portões: quatro, um por lado, todos do mesmo jeito (dois pilares e folha para fora); o dos Campos aberto', () => {
  const P = m.estruturas.filter(e => /^portao_/.test(e.tipo)), lados = new Set(P.map(e => e.tipo.split('_')[1].replace('2', ''))); assert.deepEqual([...lados].sort(), ['leste', 'norte', 'oeste', 'sul']);
  for (const l of ['leste', 'oeste']) { const d = P.filter(e => e.tipo.split('_')[1].startsWith(l)); assert.equal(d.length, 2, l); assert.equal(new Set(d.map(e => /_f$/.test(e.tipo))).size, 1, l + ': os dois pilares no mesmo estado'); }
  assert.ok(!P.some(e => /leste/.test(e.tipo) && /_f$/.test(e.tipo)), 'o portão dos Campos começa aberto');
});
test('gravação antiga: conta da Etapa 1 abre com os campos novos e não perde nada', () => {
  const j = novoJogador(); j.time = [criar('lelumo', 7)]; j.armazem = [criar('mofru', 3)]; j.caixotas = 432; j.itens = { caixa_comum: 4, pocao: 2 }; const ids = [j.time[0].id, j.armazem[0].id];
  for (const k of ['lumeiro', 'lumbra', 'fagulhas', 'mochila', 'revanches', 'pagas']) delete j[k]; const n = normalizar(JSON.parse(JSON.stringify(j)));
  assert.deepEqual([n.time[0].id, n.armazem[0].id], ids); assert.equal(n.time[0].lv, 7); assert.equal(n.caixotas, 432); assert.equal(n.itens.caixa_comum, 4); assert.equal(n.lumeiro.lv, 1); assert.equal(n.lumbra, 0); assert.deepEqual(n.fagulhas, {}); assert.deepEqual(normalizar(JSON.parse(JSON.stringify(n))), n);
});

test('o Lumeiro aponta a lanterna com qualquer roupa, corpo e enfeite', async () => {
  const { visualTreinador, PW } = await import('../client/sprites/pessoas.js'), { quadroLanterna, lenteDaPose } = await import('../client/sprites/lumeiro.js'), claro = [1, 254, 3], cor = [254, 2, 251];
  const conta = (o, c) => { let n = 0; for (let i = 0; i < o.length; i += 4) if (o[i + 3] && o[i] === c[0] && o[i + 1] === c[1] && o[i + 2] === c[2]) n++; return n; };
  for (const roupaTipo of ['camisa', 'camiseta', 'terno', 'quimono', 'colete', 'armadura', 'capa', 'casaco', 'vestido', 'jaleco', 'avental', 'macacao', 'listrada', 'moletom']) for (const corpo of [undefined, 'pequeno', 'largo', 'fino']) for (let pose = 0; pose < 4; pose++) {
    const v = visualTreinador({ roupaTipo, corpo, extraTipo: corpo === 'fino' ? 'asas' : undefined }), o = quadroLanterna(v, pose, { claro, cor, barras: 4 }), nome = [roupaTipo, corpo, pose].join();
    assert.ok(conta(o, claro) >= 1, 'lente ' + nome); assert.ok(conta(o, cor) >= 3, 'carga ' + nome); assert.equal(conta(quadroLanterna(v, pose, { claro, cor, barras: 0 }), cor), 0, 'sem carga ' + nome);
    const [x, y] = lenteDaPose(pose, corpo), i = (Math.floor(y + 62) * PW + Math.floor(x + PW / 2)) * 4; let perto = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (o[i + (b * PW + a) * 4 + 3]) perto++; assert.ok(perto > 4, 'a luz sai da lente ' + nome);
  }
});
test('as criaturas não têm sexo, e quem já tinha perde o campo ao entrar', async () => {
  const { darIdentidade } = await import('../engine/unico.js'), { criar } = await import('../engine/criatura.js'); const m = darIdentidade({ ...criar('lelumo', 5), sexo: 'f' }); assert.equal('sexo' in m, false); assert.equal(m.uni.length, 4);
});
test('a cura também vale na porta do farol, por fora, e só perto dela', async () => {
  const { Sessao, mundoPadrao } = await import('../engine/sessao.js'), { novoJogador } = await import('../engine/jogador.js'), { criar } = await import('../engine/criatura.js'), { criarRng } = await import('../engine/rng.js');
  const j = novoJogador('Lume'), m = criar('lelumo', 5); m.hp = 1; j.time.push(m); const s = new Sessao(j, criarRng(1)), P = mundoPadrao('ilha1').portas.find(p => p.sala === 'laboratorio');
  s.andar((P.x + 20) * 16, P.y * 16); assert.equal(s.curar().ok, false); s.andar(P.x * 16, (P.y + 1) * 16); assert.equal(s.curar().ok, true); assert.ok(j.time[0].hp > 1);
});
test('golpes por forma: 2 na primeira, 3 na segunda e 4 na última; gravação antiga recebe o que falta', async () => {
  const { criar, evoluir } = await import('../engine/criatura.js'), { completar } = await import('../engine/vinculo.js'), { usarItem } = await import('../engine/inventario.js'), { CRIATURAS } = await import('../content/dados.js'), { ITENS } = await import('../content/itens.js');
  for (const c of CRIATURAS) { if (c.fases.length === 1) { assert.equal(criar(c.id, 60).hab.length, 4); continue; } for (const est of [0, 1, 2]) assert.equal(criar(c.id, 1, { est }).hab.length, est + 2, c.id); }
  const m = criar('lelumo', 11); evoluir(m); assert.equal(m.hab.length, 3); const v = criar('lelumo', 3); v.hab = ['lelumo_0']; v.aprendidas = ['lelumo_0']; completar(v); assert.deepEqual(v.hab, ['lelumo_0', 'lelumo_1']);
  const j = { itens: { prisma_rubra: 2 } }, r = usarItem(j, 'prisma_rubra', v); assert.ok(r.ok); assert.deepEqual(v.hab, ['lelumo_0', 'lelumo_1', ITENS.prisma_rubra.usa.ensina]); assert.equal(usarItem(j, 'prisma_rubra', v).ok, false); assert.equal(j.itens.prisma_rubra, 1);
});
