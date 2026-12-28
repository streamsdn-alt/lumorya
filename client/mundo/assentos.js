// Onde dá para sentar. Só conta de lugar: serve para o jogo e para os testes.
const T = 16;
// 0.20.0: o banco tem um lugar por tile (três, na cidade) e pode olhar para o outro lado; a mesa redonda tem quatro banquinhos, cada um virado para ela.
// x, y: onde quem senta está, para o jogo (em pé, ao lado) · ax, pe: onde o desenho aparece · dir: para onde olha. Andar levanta.
const ASSENTOS = new WeakMap(), BANQUINHO = { norte: [0, 0, -5], sul: [3, 0, 8], oeste: [2, -9, 0], leste: [1, 9, 0] };
function assentos(e) {
  const pe = (e.y + e.h) * T, meio = (e.x + e.w / 2) * T, b = /^banquinho_(norte|sul|leste|oeste)$/.exec(e.tipo);
  if (b) { const [dir, dx, dy] = BANQUINHO[b[1]]; return [{ x: meio + dx * 1.55, y: dy < 0 ? e.y * T + dy : dy > 0 ? pe + dy : pe - 5, ax: meio, pe: pe - 1, dir, sobe: b[1] === 'sul' ? 1 : 2, corta: b[1] === 'sul' ? 9 : 0 }]; }
  const costas = /^banco(_pedra)?_costas$/.test(e.tipo), b2 = e.tipo.startsWith('banco_pedra');   // o de pedra é mais fundo: quem senta fica atrás do encosto
  if (!costas && e.tipo !== 'banco' && e.tipo !== 'banco_pedra' && e.tipo !== 'banquinho') return [];
  return Array.from({ length: Math.max(1, e.w) }, (_, k) => { const x = e.w > 2 ? meio + (k - (e.w - 1) / 2) * 14 : (e.x + k + 0.5) * T; return { x, y: costas ? e.y * T - 5 : pe + 7, ax: x, pe: costas ? pe - (b2 ? 14 : 6) : pe, dir: costas ? 3 : 0, sobe: costas ? 0 : 3 }; });
}
export function bancosDe(m) { let L = ASSENTOS.get(m); if (!L) ASSENTOS.set(m, L = (m.estruturas || []).flatMap(assentos).map(q => ({ tipo: 'banco', lugar: 'banco', ...q }))); return L; }
