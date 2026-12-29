// 0.26.1: o que gira cabe onde está: as pás do moinho não entram na terra
import test from 'node:test';
import assert from 'node:assert/strict';
import { dados } from '../client/mundo/arte.js';
import { PAS } from '../client/mundo/cidade.js';
import { CAMERA } from '../content/cena.js';

// a distância do cubo até o ponto mais longe, com a lona já encurtada
const alcance = (D, [mx, my], tira = 0, corte = 1e9) => { let r = 0; for (let i = 0; i < D.z.length; i++) if (D.z[i]) { let dx = Math.abs(i % D.w - mx), dy = Math.abs(Math.floor(i / D.w) - my); if (dx + dy > corte) { dx -= tira; dy -= tira; } r = Math.max(r, Math.hypot(dx, dy)); } return r; };
test('moinho: a pá em pé passa acima do chão, com folga', () => {
  const r = alcance(dados('moinho_pas'), PAS.meio, PAS.tira, PAS.corte) / 32 * CAMERA.emPe, eixo = 44 / 16 * CAMERA.emPe + 0.2 * Math.tan(CAMERA.inclina);
  assert.ok(eixo - r > 0.15, `folga ${(eixo - r).toFixed(2)}`); assert.ok(alcance(dados('moinho_pas'), PAS.meio) / 32 * CAMERA.emPe > eixo, 'sem encurtar, ela entrava');
});
test('catavento: a pá cabe no quadro em qualquer ângulo', () => { const r = alcance(dados('x_pas'), [26, 26]); assert.ok(r <= 36, `alcance ${r.toFixed(1)}`); });
