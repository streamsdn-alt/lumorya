// 0.19.0: batalha num ritmo só, cidade com caminho até cada porta, cor por região. O 2.5D é só desenho.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { gerarMundo, CHAO } from '../engine/mundo.js'; import { REGIOES } from '../content/regioes.js'; import { CIDADES, ROSACEA } from '../content/cidade.js'; import { SENTIMENTO, CAMERA, QUALIDADE } from '../content/cena.js';
const le = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('a batalha não tem mais botão nem ajuste de velocidade', () => { for (const p of ['client/index.html', 'client/batalha/fluxo.js', 'client/online.js', 'client/estilo.css']) assert.doesNotMatch(le(p), /bVel|id="vel|velBat|velocidadeDaBatalha|\b[23]x\b/, p); });
for (const id of ['ilha1', 'ilha2']) test(`${id}: de cada porta sai um caminho calçado até a rua`, () => {
  const m = gerarMundo(id), piso = i => /^(calcada|rua|laje)/.test(CHAO[m.chao[i]]);
  for (const p of m.portas.filter(p => Math.hypot(p.x - ROSACEA[id].c[0], p.y - ROSACEA[id].c[1]) < 45)) {
    const i0 = Math.floor(p.y) * m.w + Math.floor(p.x); assert.ok(piso(i0), `${p.id}: a porta dá na grama`); assert.ok(!m.solido[i0], `${p.id}: porta bloqueada`);
    const v = new Set([i0]), f = [i0]; let rua = false; for (let k = 0; k < f.length && !rua; k++) { if (/^(rua|laje)/.test(CHAO[m.chao[f[k]]])) rua = true; for (const d of [1, -1, m.w, -m.w]) { const n = f[k] + d; if (!v.has(n) && piso(n) && !m.solido[n]) { v.add(n); f.push(n); } } } assert.ok(rua, `${p.id}: sem caminho até a rua`);
  }
});
test('toda região tem a sua cor, e nenhuma escurece a tela', () => { for (const r of REGIOES) { const s = SENTIMENTO[r.id]; assert.ok(s, r.id); assert.ok(Math.min(...s.luz) >= 0.88, r.id); } });
test('a distância da câmera fica numa faixa curta, e a qualidade só diminui', () => { for (const [k, v] of Object.entries(CAMERA.jogo)) assert.ok(v >= 0.8 && v <= 1.35, k); QUALIDADE.slice(1).forEach((q, i) => assert.ok(q.densidade <= QUALIDADE[i].densidade && q.sombra <= QUALIDADE[i].sombra)); });
