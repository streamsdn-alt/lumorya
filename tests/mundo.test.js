import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarMundo, ehSolido, partidas } from '../engine/mundo.js';
import { REGIOES, MAPAS } from '../content/regioes.js';
import { DESAFIADORES, TRANCAS, regiaoAberta } from '../content/desafios.js';
import { ESPECIES, tiposDe, ilhaDe } from '../content/especies.js';
import { NIVEL_MAX } from '../content/regras.js';

const ILHAS = Object.keys(MAPAS), daIlha = k => REGIOES.map((R, i) => [R, i]).filter(([R]) => R.mapa === k);
test('mundo: dá para andar da cidade até o centro de todas as regiões da ilha', () => {
  for (const k of ILHAS) {
    const m = gerarMundo(k), visto = new Uint8Array(m.w * m.h), fila = partidas(m); for (const [x, y] of fila) visto[y * m.w + x] = 1;   // da praça e das pontas das jangadas
    while (fila.length) { const [x, y] = fila.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, i = ny * m.w + nx; if (!ehSolido(m, nx, ny) && !visto[i]) { visto[i] = 1; fila.push([nx, ny]); } } }
    for (const [R, r] of daIlha(k)) {   // basta chegar perto do centro (o centro do Lago é água)
      let ok = false; for (let y = R.centro[1] - 9; y <= R.centro[1] + 9; y++) for (let x = R.centro[0] - 9; x <= R.centro[0] + 9; x++) if (m.reg[y * m.w + x] === r && visto[y * m.w + x]) ok = true;
      assert.ok(ok, 'sem caminho até ' + R.nome);
    }
  }
});
// alcança por terra, respeitando as regiões trancadas para quem venceu `vencidos`
function alcance(m, vencidos) {
  const jog = { vencidos }, sx = Math.floor(m.inicio.x), sy = Math.floor(m.inicio.y), visto = new Uint8Array(m.w * m.h), fila = [[sx, sy]]; visto[sy * m.w + sx] = 1;
  while (fila.length) { const [x, y] = fila.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, i = ny * m.w + nx; if (ehSolido(m, nx, ny) || visto[i]) continue; const R = REGIOES[m.reg[i]]; if (R && !regiaoAberta(jog, R.id)) continue; visto[i] = 1; fila.push([nx, ny]); } }
  return visto;
}
const pertoDe = (m, v, n) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (v[(Math.floor(n.y) + dy) * m.w + Math.floor(n.x) + dx]) return true; return false; };
const idx = id => REGIOES.findIndex(r => r.id === id), tem = (m, v, id) => { let n = 0; m.reg.forEach((r, i) => { if (r === idx(id) && v[i]) n++; }); return n; };
