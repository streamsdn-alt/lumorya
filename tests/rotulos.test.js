// Chegar perto de um ponto fixo do mapa (broto, tocha, rocha, fogueira, baú) não pode dar erro no nome do botão: isso parava o jogo (0.8.3).
// A volta completa, encostando em tudo no navegador, é `node tools/toca-tudo.mjs`.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gerarMundo } from '../engine/mundo.js';
import { pontosDeExploracao } from '../engine/exploracao.js';
import { rotuloVivo } from '../client/mundo/rotulo-vivo.js';

test('ponto fixo do mapa passa pelo nome dos pontos vivos sem erro', () => {
  let n = 0; for (const id of ['ilha1', 'ilha2']) { const m = gerarMundo(id); for (const p of [...m.pontos, ...(m.servicos || []), ...pontosDeExploracao(m)]) { assert.equal(rotuloVivo(p), undefined, p.id); n++; } }
  assert.ok(n > 30, String(n)); assert.equal(rotuloVivo({ tipo: 'raid', def: { fase: 'chamada' } }), 'Apontar'); assert.equal(rotuloVivo({ tipo: 'raid', def: { fase: 'luta' } }), 'Enfrentar');
});
test('um erro num quadro não para o jogo: o próximo quadro é marcado antes de desenhar', () => {
  const s = fs.readFileSync('client/jogo.js', 'utf8'), q = s.slice(s.indexOf('function quadro(')); assert.ok(q.indexOf('requestAnimationFrame(quadro)') < q.indexOf('umQuadro(agora)')); assert.match(q.slice(0, 400), /try \{ umQuadro/);
});
