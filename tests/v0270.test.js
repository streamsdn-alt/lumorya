// 0.27.0: o que a volta de conferência achou e consertou.
import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs'; import path from 'node:path';
import { gerarMundo, ehSolido } from '../engine/mundo.js';
const ler = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MAPAS4 = ['ilha1', 'ilha2', 'altar', 'fenda'];

test('todo prisma de energia tem um lado livre para encostar', () => {
  for (const id of MAPAS4) { const m = gerarMundo(id); for (const p of m.pontos.filter(q => q.tipo === 'prisma')) { const x = Math.floor(p.x), y = Math.floor(p.y); assert.ok([[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]].some(([a, b]) => !ehSolido(m, x + a, y + b)), `${id} ${p.id}`); } }
});
test('as peças da Fenda têm a cor da Fenda: sem mesinha de praia, sem cacto e neve', () => {
  const m = gerarMundo('fenda'); const tipos = new Set(m.estruturas.map(e => e.tipo)); for (const t of ['mesinha', 'g_arco', 'g_monte']) assert.ok(!tipos.has(t), t);
});
test('nenhuma árvore, moita ou pedra bruta nasce no piso de laje do Altar', async () => {
  const { CHAO, OBJ, qualDesenho } = await import('../engine/mundo.js'), { REGIOES } = await import('../content/regioes.js'); const m = gerarMundo('altar'); let piso = 0;
  for (let i = 0; i < m.chao.length; i++) { if (!/^(calcada|laje)/.test(CHAO[m.chao[i]])) continue; piso++; const o = OBJ[m.obj[i]]; if (o) assert.doesNotMatch(String(qualDesenho(o, i % m.w, Math.floor(i / m.w), (REGIOES[m.reg[i]] || {}).id)), /^(arvore|moita|rocha)/, `${i % m.w},${Math.floor(i / m.w)}`); }
  assert.ok(piso > 100);
});
test('as telas não usam classes sem estilo: a loja de aparência tinha perdido as suas', () => {
  const css = fs.readdirSync(new URL('../client', import.meta.url)).filter(f => f.endsWith('.css')).map(f => ler('client/' + f)).join('\n');
  for (const k of ['vtGrade', 'vtItem', 'vtCor', 'vtPalco', 'vtDesc', 'vtAssina']) assert.match(css, new RegExp('\\.' + k + '[ .{:]'), k);
});
test('os troféus não repetem a mesma frase nove vezes', () => { const t = ler('client/casas.js'); assert.ok(!t.includes('um mestre ainda espera por você')); });
test('as Galerias levantam a própria parede pintada', () => { assert.match(ler('client/mundo/galeria.js'), /fundo3 \|\|= paredeEmPe/); assert.match(ler('client/tres/pecas.js'), /m\.fundo3 && m\.fundo3\(\)/); });
test('um passo fora da borda do mapa não derruba o quadro', async () => {
  const { ehGrama, moitaEm } = await import('../client/mundo/rastros.js'), m = gerarMundo('ilha2'); assert.equal(ehGrama(null), false); for (const [x, y] of [[-1, 5], [5, -1], [m.w, 5], [5, m.h]]) assert.equal(moitaEm(m, x, y), null);
});
