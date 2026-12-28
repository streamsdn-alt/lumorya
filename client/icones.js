// Ícones do Lumorya (1.12): pixel art de 16×16 feita com o mesmo rasterizador das criaturas (client/sprites/pixel.js).
// Cada golpe aponta para um desenho; a cor vem do elemento. A interface (menus, HUD, condições) usa os mesmos desenhos.
// Tintas: a = a cor pedida · b = claro · k = escuro. Este arquivo não mexe em tela ao ser importado (os testes rodam no Node).
import { Grade, pintar, E, R, P, L } from './sprites/pixel.js';
import { traco } from './traco.js';
import { arte, tinta } from './mundo/arte.js';
import { HABILIDADES } from '../content/habilidades.js';
import { ELEMENTOS } from '../content/regras.js';
import { ITENS } from '../content/itens.js';

const T = 16;
const anel = (g, cx, cy, r, esp, t = 'a') => g.f((x, y) => { const d = Math.hypot(x + .5 - cx, y + .5 - cy); return d <= r && d > r - esp; }, t);
const raios = (g, cx, cy, r0, r1, n, t = 'a', esp = 1.6) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832; g.f(L(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, esp), t); } return g; };
// Os desenhos. Cada função pinta numa grade de 16×16 e deixa 1 pixel livre em volta para o contorno.
export const DESENHOS = {
  // ---- fogo
  chama: g => g.f(P([[8, 1], [11, 5], [13, 9], [12, 13], [9, 15], [6, 15], [3, 12], [3, 8], [5, 6], [6, 8], [7, 4]]), 'a').f(P([[8, 8], [10, 11], [9, 14], [7, 14], [6, 11]]), 'b'),
  brasa: g => g.f(E(8, 10, 4, 4), 'a').f(P([[6, 7], [8, 2], [10, 7]]), 'a').f(E(8, 11, 1.8, 1.8), 'b').f(R(3, 3, 1, 1), 'a').f(R(12, 4, 1, 1), 'a'),
  explosao: g => g.f(P([[8, 0], [10, 5], [15, 3], [11, 8], [15, 13], [10, 11], [8, 16], [6, 11], [1, 13], [5, 8], [1, 3], [6, 5]]), 'a').f(E(8, 8, 2.6, 2.6), 'b'),
  vulcao: g => g.f(P([[1, 15], [5, 7], [11, 7], [15, 15]]), 'a').f(P([[5, 7], [6, 5], [10, 5], [11, 7], [9, 9], [7, 9]]), 'b').f(R(7, 1, 2, 3), 'b').f(R(4, 2, 1, 2), 'b').f(R(11, 2, 1, 2), 'b'),
  sol: g => raios(g.f(E(8, 8, 3.6, 3.6), 'a').f(E(7.5, 7.5, 1.6, 1.6), 'b'), 8, 8, 5.2, 7.4, 8),
  fumaca: g => g.f(E(4.5, 12, 3, 2.6), 'a').f(E(10.5, 10, 3.4, 3), 'a').f(E(6, 6.5, 3, 2.6), 'a').f(E(11, 3.5, 2.2, 2), 'a').f(R(3, 11, 2, 1), 'b').f(R(9, 9, 2, 1), 'b').f(R(5, 5, 2, 1), 'b'),
  // ---- terra
  folha: g => g.f(P([[2, 14], [3, 7], [8, 2], [14, 2], [14, 8], [9, 13]]), 'a').f(L(3, 13, 12, 4, 1.2), 'b').f(L(7, 9, 7, 5, 1), 'b').f(L(7, 9, 11, 9, 1), 'b'),
  raiz: g => g.f(E(8, 4, 3, 3), 'b').f(L(8, 6, 8, 14, 2), 'a').f(L(8, 8, 3, 13, 2), 'a').f(L(8, 8, 13, 13, 2), 'a'),
  pedra: g => g.f(P([[2, 12], [2, 8], [5, 4], [10, 3], [14, 7], [14, 12], [9, 14], [5, 14]]), 'a').t(P([[5, 5], [10, 4], [8, 8], [4, 8]]), 1).f(L(9, 8, 11, 12, 1), 'k'),
  muro: g => g.f(R(2, 3, 12, 11), 'a').f(R(2, 6, 12, 1), 'k').f(R(2, 10, 12, 1), 'k').f(R(7, 3, 1, 3), 'k').f(R(4, 7, 1, 3), 'k').f(R(10, 7, 1, 3), 'k').f(R(7, 11, 1, 3), 'k'),
  tremor: g => g.f(P([[1, 9], [5, 9], [7, 12], [9, 8], [11, 11], [15, 9], [15, 15], [1, 15]]), 'a').f(P([[6, 2], [9, 2], [8, 6], [5, 6]]), 'b').f(P([[11, 3], [13, 3], [13, 6], [11, 6]]), 'b').f(R(2, 5, 2, 2), 'b'),
  cogumelo: g => g.f(R(6, 8, 4, 7), 'b').f(P([[1, 9], [3, 4], [8, 2], [13, 4], [15, 9]]), 'a').f(R(4, 5, 2, 2), 'b').f(R(9, 4, 2, 2), 'b').f(R(11, 7, 2, 1), 'b'),
  espinho: g => g.f(P([[1, 15], [4, 5], [7, 15]]), 'a').f(P([[5, 15], [8, 1], [11, 15]]), 'a').f(P([[9, 15], [12, 6], [15, 15]]), 'a').t(P([[7, 15], [8, 4], [9, 15]]), 1),
  casco: g => g.f(P([[1, 12], [3, 6], [8, 3], [13, 6], [15, 12]]), 'a').f(R(1, 12, 14, 2), 'b').f(L(8, 4, 8, 11, 1), 'k').f(L(4, 7, 5, 11, 1), 'k').f(L(12, 7, 11, 11, 1), 'k'),
  martelo: g => g.f(L(8, 7, 12, 14, 2.2), 'b').f(R(2, 2, 11, 6), 'a').t(R(2, 2, 11, 2), 1).f(R(2, 4, 2, 2), 'k'),
  areia: g => { for (const [x, y] of [[2, 3], [6, 2], [11, 3], [14, 6], [4, 6], [9, 6], [1, 9], [6, 10], [12, 10], [3, 13], [9, 13], [14, 13]]) g.f(R(x, y, 2, 2), 'a'); return g.f(R(7, 8, 1, 1), 'b').f(R(13, 2, 1, 1), 'b'); },
  // ---- água e gelo
  gota: g => g.f(P([[8, 1], [12, 8], [13, 11], [11, 14], [8, 15], [5, 14], [3, 11], [4, 8]]), 'a').f(L(6, 9, 6, 12, 1.4), 'b'),
  onda: g => g.f(P([[1, 14], [1, 9], [4, 5], [8, 3], [12, 5], [10, 6], [8, 6], [8, 9], [11, 11], [15, 9], [15, 14]]), 'a').f(R(4, 4, 4, 1), 'b').f(R(11, 4, 2, 2), 'b').f(R(13, 7, 1, 1), 'b'),
  bolha: g => anel(g, 8, 8, 6.4, 2).f(E(8, 8, 4.4, 4.4), 'a').t(E(8, 8, 4.4, 4.4), 1).f(E(6, 6, 1.4, 1.4), 'b'),
  cristal: g => g.f(P([[8, 1], [13, 6], [8, 15], [3, 6]]), 'a').f(P([[8, 2], [11, 6], [8, 8], [5, 6]]), 'b').f(L(8, 8, 8, 14, 1), 'k'),
  floco: g => raios(g, 8, 8, 0, 7, 6).f(E(8, 8, 1.6, 1.6), 'b'),
  nevoa: g => g.f(E(5.5, 8.5, 3.8, 3), 'a').f(E(10.5, 8, 4, 3.4), 'a').f(E(8, 5.5, 3.2, 2.6), 'a').f(R(2, 13, 4, 1), 'b').f(R(8, 13, 6, 1), 'b').f(R(5, 15, 6, 1), 'b'),
  tinta: g => g.f(E(8, 9, 5, 4), 'a').f(E(3, 4, 1.6, 1.6), 'a').f(E(12.5, 3.5, 2, 2), 'a').f(R(7, 13, 2, 2), 'a').f(R(13, 11, 2, 2), 'a').f(E(6.5, 8, 1.2, 1), 'b'),
  tentaculo: g => g.f(L(3, 15, 4, 9, 3.2), 'a').f(L(4, 9, 8, 5, 3), 'a').f(L(8, 5, 12, 6, 2.6), 'a').f(L(12, 6, 12, 10, 2.2), 'a').f(R(4, 10, 1, 1), 'b').f(R(6, 7, 1, 1), 'b').f(R(9, 5, 1, 1), 'b'),
  luz: g => raios(g.f(E(8, 8, 4.4, 4.4), 'b'), 8, 8, 5.6, 7.4, 4, 'a', 2).f(E(8, 8, 2.4, 2.4), 'a'),
  // ---- ar e raio
  vento: g => g.f(L(1, 5, 11, 5, 1.6), 'a').f(L(11, 5, 12.5, 3, 1.6), 'a').f(L(1, 8.5, 13.5, 8.5, 1.6), 'a').f(L(13.5, 8.5, 14.5, 11, 1.6), 'a').f(L(1, 12, 9, 12, 1.6), 'a').f(L(9, 12, 10, 14, 1.6), 'a'),
  tornado: g => g.f(R(2, 2, 12, 2), 'a').f(R(4, 5, 10, 2), 'a').f(R(4, 8, 7, 2), 'a').f(R(7, 11, 5, 2), 'a').f(R(7, 14, 2, 1), 'a').f(R(3, 2, 3, 1), 'b').f(R(5, 8, 2, 1), 'b'),
  raio: g => g.f(P([[9, 0], [2, 9], [7, 9], [5, 16], [14, 6], [9, 6], [12, 0]]), 'a').f(L(9, 2, 6, 7, 1), 'b'),
  nuvem: g => g.f(E(5, 6, 3.6, 3), 'b').f(E(10, 5.5, 4.2, 3.6), 'b').f(R(2, 6, 12, 3), 'b').f(P([[8, 9], [5, 13], [7, 13], [6, 16], [11, 11], [8, 11], [10, 9]]), 'a'),
  portal: g => g.f(E(8, 8, 7, 7), 'k').f(E(8, 8, 6, 6), 'a').f(E(8, 8, 3.6, 3.6), 'k').f(E(8, 8, 2.6, 2.6), 'b'),
  asa: g => g.f(P([[1, 10], [5, 3], [14, 1], [10, 5], [14, 6], [9, 9], [12, 11], [5, 14]]), 'a').f(L(3, 10, 11, 3, 1), 'b'),
  olho: g => g.f(P([[1, 8], [5, 4], [11, 4], [15, 8], [11, 12], [5, 12]]), 'b').f(E(8, 8, 3, 3), 'a').f(R(7, 7, 2, 2), 'k'),
  lua: g => g.f(E(8, 8, 6.6, 6.6), 'a').x(E(11, 6, 5.2, 5.2)).f(R(12, 3, 1, 1), 'b').f(R(13, 9, 1, 1), 'b'),
  espiral: g => anel(anel(g, 8, 8, 7, 1.8), 8, 8, 3.6, 1.6).x(R(8, 8, 8, 2)).f(L(11, 9, 14, 9, 1.8), 'a').f(R(7, 7, 2, 2), 'b'),
  nota: g => g.f(R(9, 2, 2, 10), 'a').f(E(6.5, 12, 3.2, 2.6), 'a').f(P([[11, 2], [15, 4], [15, 8], [11, 6]]), 'a').f(R(5, 11, 1, 1), 'b'),
  // ---- corpo e neutros
  garra: g => g.f(L(3, 2, 5.5, 14, 2.2), 'a').f(L(7, 1.5, 9, 14.5, 2.2), 'a').f(L(11, 2, 13, 14, 2.2), 'a'),
  dente: g => g.f(R(1, 2, 14, 3), 'a').f(P([[2, 5], [6, 5], [4, 11]]), 'b').f(P([[10, 5], [14, 5], [12, 11]]), 'b').f(R(7, 5, 2, 2), 'b').f(R(4, 13, 8, 2), 'a').f(R(6, 11, 1, 2), 'b').f(R(9, 11, 1, 2), 'b'),
  impacto: g => raios(g.f(E(8, 8, 3.4, 3.4), 'a').f(E(7.4, 7.4, 1.4, 1.4), 'b'), 8, 8, 5, 7.6, 6, 'a', 2),
  espada: g => g.f(L(13, 2, 6, 9, 2.6), 'b').f(L(3, 7, 8, 12, 1.8), 'a').f(L(4.5, 11.5, 2, 14, 2.2), 'a'),
  duplo: g => g.f(L(1, 2, 7, 8, 2), 'a').f(L(7, 2, 1, 8, 2), 'a').f(L(9, 8, 15, 14, 2), 'a').f(L(15, 8, 9, 14, 2), 'a'),
  escudo: g => g.f(P([[2, 2], [14, 2], [14, 8], [8, 15], [2, 8]]), 'a').f(R(7, 4, 2, 8), 'b').f(R(4, 6, 8, 2), 'b'),
  punho: g => g.f(R(3, 5, 10, 7), 'a').f(R(3, 3, 3, 3), 'a').f(R(6, 2, 3, 4), 'a').f(R(9, 3, 3, 3), 'a').f(R(1, 7, 3, 4), 'a').f(R(5, 12, 7, 3), 'a').f(R(6, 6, 1, 3), 'k').f(R(9, 6, 1, 3), 'k').f(R(4, 9, 8, 1), 'b').t(R(3, 3, 9, 1), 1),
  petisco: g => g.f(E(8, 8.5, 5.6, 5.6), 'a').x(E(13.2, 3.6, 2.8, 2.8)).f(R(6, 6, 1, 1), 'k').f(R(9, 8, 1, 1), 'k').f(R(6, 10, 1, 1), 'k').f(R(10, 11, 1, 1), 'k').f(R(4, 8, 1, 1), 'b'),
  bola: g => g.f(E(8, 8, 6, 6), 'a').f(L(2.5, 8, 13.5, 8, 1.6), 'b').f(E(8, 8, 1.9, 1.9), 'b'),
  balao: g => g.f(P([[2, 3], [14, 3], [14, 11], [9, 11], [5, 14], [5, 11], [2, 11]]), 'a').f(R(5, 6, 1, 2), 'b').f(R(8, 6, 1, 2), 'b').f(R(11, 6, 1, 2), 'b'),
  coracao: g => g.f(E(5, 6, 3.4, 3.4), 'a').f(E(11, 6, 3.4, 3.4), 'a').f(P([[1.8, 7.5], [14.2, 7.5], [8, 15]]), 'a').f(R(4, 4, 2, 1), 'b'),
  cruz: g => g.f(R(6, 2, 4, 12), 'a').f(R(2, 6, 12, 4), 'a').t(R(6, 2, 2, 12), 1),
  zzz: g => g.f(R(2, 6, 8, 2), 'a').f(L(9, 7, 3, 13, 2), 'a').f(R(2, 12, 8, 2), 'a').f(R(10, 1, 5, 1), 'a').f(L(14, 2, 10.5, 5, 1.2), 'a').f(R(10, 5, 5, 1), 'a'),
  veneno: g => g.f(E(7, 10, 4.6, 4.6), 'a').f(E(12.5, 4.5, 2.2, 2.2), 'a').f(E(4.5, 3, 1.5, 1.5), 'a').f(R(5, 9, 2, 2), 'k').f(R(8, 9, 2, 2), 'k').f(R(6, 12, 3, 1), 'k'),
  estrela: g => g.f(P([[8, 0], [10, 6], [16, 6], [11, 10], [13, 16], [8, 12], [3, 16], [5, 10], [0, 6], [6, 6]]), 'a').f(P([[8, 4], [9, 7], [7, 7]]), 'b'),
  // ---- interface
  time: g => g.f(E(4, 6.5, 3, 3), 'a').f(E(12, 6.5, 3, 3), 'a').f(E(8, 10, 4, 4), 'a'),
  pata: g => g.f(E(8, 11, 4, 3.4), 'a').f(E(3.5, 6.5, 1.8, 2.2), 'a').f(E(7, 3.5, 1.8, 2.2), 'a').f(E(11, 4, 1.8, 2.2), 'a').f(E(13.5, 8, 1.6, 2), 'a'),
  mochila: g => g.f(P([[3, 5], [13, 5], [14, 14], [2, 14]]), 'a').f(R(5, 2, 6, 3), 'a').x(R(7, 3, 2, 2)).f(R(4, 9, 8, 3), 'b').f(R(7, 10, 2, 1), 'k'),
  mapa: g => g.f(P([[1, 4], [6, 2], [10, 4], [15, 2], [15, 12], [10, 14], [6, 12], [1, 14]]), 'a').t(P([[6, 2], [10, 4], [10, 14], [6, 12]]), 1).f(E(12.5, 7, 1.6, 1.6), 'b').f(L(2, 10, 5, 7, 1.2), 'b').f(R(7, 8, 2, 1), 'k'),
  livro: g => g.f(R(2, 2, 12, 12), 'a').f(R(4, 2, 1, 12), 'k').f(R(6, 5, 6, 1), 'b').f(R(6, 8, 6, 1), 'b').f(R(2, 13, 12, 1), 'b'),
  trofeu: g => g.f(P([[4, 2], [12, 2], [11, 8], [8, 10], [5, 8]]), 'a').f(R(7, 10, 2, 3), 'a').f(R(5, 13, 6, 2), 'a').f(L(3, 3, 2, 6, 1.4), 'a').f(L(13, 3, 14, 6, 1.4), 'a').f(R(6, 3, 1, 4), 'b'),
  globo: g => anel(g.f(E(8, 8, 6.6, 6.6), 'b'), 8, 8, 6.8, 1.4).f(R(2, 7, 12, 1), 'a').f(L(8, 2, 8, 14, 1.2), 'a').f(L(5, 3, 5, 13, 1), 'a').f(L(11, 3, 11, 13, 1), 'a'),
  engrenagem: g => raios(anel(g, 8, 8, 5, 2.4), 8, 8, 5, 7.4, 8, 'a', 2.2),
  diario: g => g.f(R(3, 1, 10, 14), 'b').f(R(3, 1, 10, 2), 'a').f(R(5, 5, 6, 1), 'a').f(R(5, 8, 6, 1), 'a').f(R(5, 11, 4, 1), 'a').f(L(12, 9, 14, 15, 1.6), 'a'),
  caixa: g => g.f(R(6, 1, 4, 2), 'k').f(R(4, 3, 8, 12), 'a').f(R(4, 7, 8, 5), 'k').f(R(7, 8, 2, 3), 'b').f(R(5, 4, 1, 2), 'b'),   // uma pilha, com a faísca no meio
  pocao: g => g.f(R(6, 1, 4, 2), 'b').f(R(7, 3, 2, 3), 'b').f(E(8, 10.5, 4.6, 4.4), 'a').f(R(5, 8, 2, 1), 'b'),
  pergaminho: g => g.f(R(3, 3, 10, 10), 'b').f(R(2, 2, 12, 2), 'a').f(R(2, 12, 12, 2), 'a').f(R(5, 6, 6, 1), 'k').f(R(5, 9, 4, 1), 'k'),
  gema: g => g.f(P([[4, 3], [12, 3], [15, 7], [8, 15], [1, 7]]), 'a').f(P([[5, 4], [8, 4], [6, 7], [3, 7]]), 'b').f(L(1, 7, 15, 7, 1), 'k'),
  energia: g => g.f(P([[10, 1], [3, 9], [7, 9], [6, 15], [13, 7], [9, 7]]), 'a'),
  alvo: g => anel(anel(g, 8, 8, 7, 1.6), 8, 8, 3.8, 1.4).f(R(7, 7, 2, 2), 'a'),
  relogio: g => anel(g.f(E(8, 8, 6.4, 6.4), 'b'), 8, 8, 6.8, 1.6).f(L(8, 8, 8, 4, 1.4), 'a').f(L(8, 8, 11, 9.5, 1.4), 'a'),
  sobe: g => g.f(P([[8, 1], [15, 9], [11, 9], [11, 15], [5, 15], [5, 9], [1, 9]]), 'a').t(R(5, 9, 2, 6), 1),
  desce: g => g.f(P([[8, 15], [15, 7], [11, 7], [11, 1], [5, 1], [5, 7], [1, 7]]), 'a').t(R(5, 1, 2, 6), 1),
  lupa: g => anel(g, 6.5, 6.5, 5, 1.8).f(L(10, 10, 14, 14, 2.4), 'a'),
  cadeado: g => anel(g, 8, 6, 4, 1.8).x(R(0, 7, 16, 3)).f(R(3, 7, 10, 8), 'a').f(R(7, 10, 2, 3), 'k'),
  certo: g => g.f(L(2, 8, 6, 13, 2.6), 'a').f(L(6, 13, 14, 3, 2.6), 'a'),
  fechar: g => g.f(L(3, 3, 13, 13, 2.6), 'a').f(L(13, 3, 3, 13, 2.6), 'a'),
  exclama: g => g.f(R(6, 1, 4, 9), 'a').f(R(6, 12, 4, 3), 'a'),
  casa: g => g.f(P([[1, 8], [8, 1], [15, 8]]), 'a').f(R(3, 8, 10, 7), 'b').f(R(7, 10, 3, 5), 'a').f(R(11, 2, 2, 4), 'a'),
  bandeira: g => g.f(R(3, 1, 2, 14), 'b').f(P([[5, 2], [14, 5], [5, 9]]), 'a'),
  pessoas: g => g.f(E(5, 5, 2.6, 2.6), 'a').f(P([[1, 14], [2, 9], [8, 9], [9, 14]]), 'a').f(E(11, 6, 2.4, 2.4), 'b').f(P([[8, 14], [9, 10], [14, 10], [15, 14]]), 'b'),
  som: g => g.f(P([[2, 6], [5, 6], [9, 2], [9, 14], [5, 10], [2, 10]]), 'a').f(L(11, 6, 11, 10, 1.4), 'b').f(L(13, 4, 13, 12, 1.4), 'b'),
  zoom: g => anel(g, 6.5, 6.5, 5, 1.8).f(L(10, 10, 14, 14, 2.4), 'a').f(R(4, 6, 5, 1), 'a').f(R(6, 4, 1, 5), 'a'),
  velocidade: g => g.f(P([[1, 2], [8, 8], [1, 14]]), 'a').f(P([[8, 2], [15, 8], [8, 14]]), 'a'),
  historico: g => g.f(R(2, 2, 12, 2), 'a').f(R(2, 7, 12, 2), 'a').f(R(2, 12, 8, 2), 'a'),
  ovo: g => g.f(E(8, 9, 4.6, 6), 'b').f(R(5, 6, 2, 2), 'a').f(R(9, 10, 2, 2), 'a').f(R(7, 12, 2, 1), 'a'),
  brilho: g => g.f(P([[8, 0], [9.5, 6.5], [16, 8], [9.5, 9.5], [8, 16], [6.5, 9.5], [0, 8], [6.5, 6.5]]), 'a').f(R(7, 7, 2, 2), 'b'),
};

// O desenho de cada golpe. Golpe que não está aqui cai no desenho do elemento (ver iconeDoGolpe).
// Cada criatura tem quatro golpes: o básico é um impacto; os outros usam o desenho da luz ou do que o golpe faz.
const DO_ELEMENTO = Object.fromEntries('rubra ambar dourada verdante boreal anil violeta'.split(' ').map(l => [l, 'i_luz_' + l]));
const DO_EFEITO = [['protege', 'i_proteger'], ['devolve', 'i_espinho'], ['desvia', 'i_vento'], ['cura', 'i_cura'], ['regen', 'i_cura'], ['reforco', 'i_luz_todas'], ['prende', 'i_corrente'], ['energia', 'i_energia'], ['golpes', 'i_garra'], ['sobe', 'i_sobe']];
const desenhoDoGolpe = h => { if (!h) return 'i_impacto'; if (h.slot === 'luz_plena') return 'i_explosao'; const q = DO_EFEITO.find(([k]) => h.efeito && h.efeito[k]); return q ? q[1] : h.slot === 'basico' ? 'i_impacto' : DO_ELEMENTO[h.el] || 'i_impacto'; };
export const ICONE_DA_CONDICAO = { queimando: ['i_luz_rubra', '#ff7a3d'], lento: ['i_luz_boreal', '#5db4ff'], travado: ['i_corrente', '#e0a030'], cego: ['i_luz_violeta', '#8a7f9a'], confuso: ['i_espiral', '#b06cf0'], protegido: ['i_proteger', '#22b8a6'] };
export const ICONE_DA_CATEGORIA = { consumivel: 'pocao', caixa: 'caixa', material: 'i_fragmento', mimo: 'petisco', prisma: 'i_prisma' };
// 1.15: cada item tem o seu ícone (antes era um desenho por categoria, e Poção, Elixir e Remédio saíam iguais). Pedras usam a cor do elemento.
export const ICONE_DO_ITEM = {
  pocao: ['i_pocao', '#57c26a'], pocao_grande: ['i_pocao_grande', '#4aa3ff'], elixir: ['i_elixir', '#ffb52e'], remedio: ['i_tonico', '#f4f4f8'], reanimador: ['i_reanimador', '#ff5a7a'],
  petisco: ['petisco', '#d9a05a'], caixa_comum: ['i_pilha_cobre', '#ff9147'], caixa_arcana: ['i_pilha_prata', '#c4dcff'], caixa_soberana: ['i_pilha_ouro', '#ffd23e'], fragmento: ['i_fragmento', '#cfe4ff'], selo: ['escudo', '#b98cff'],
};
for (const [l, L] of Object.entries(ELEMENTOS)) { ICONE_DO_ITEM[`prisma_${l}`] = ['i_prisma_' + l, L.cor]; ICONE_DO_ITEM[`prisma_lendario_${l}`] = ['i_prisma_lendario', L.cor]; }   // 0.17.2: cada Prisma tem o seu formato; o lendário tem coroa e o vidro na cor da luz
for (const k of Object.keys(ICONE_DO_ITEM)) if (!ITENS[k]) delete ICONE_DO_ITEM[k];
export const NEUTRO = '#b8a98c';
// Golpes de luz plena (custo 7 ou mais): ganham moldura dourada e a entrada especial na batalha.
export const ehSupremo = id => { const h = HABILIDADES[id]; return !!h && (h.custo >= 7 || !!h.supremo); };
// marca: 0 = golpe leve · 1 = forte (custo 4 a 6: um brilho no canto) · 2 = supremo (dois brilhos). Assim dois golpes com o mesmo desenho não ficam iguais.
export const iconeDoGolpe = id => { const h = HABILIDADES[id]; return { nome: desenhoDoGolpe(h), cor: h && h.el ? ELEMENTOS[h.el].cor : NEUTRO, marca: !h ? 0 : h.custo >= 7 ? 2 : h.custo >= 4 ? 1 : 0 }; };

// ---------- pintura ----------
const brilho = (g, x, y) => g.x(R(x - 2, y - 2, 5, 5)).f(R(x, y - 1, 1, 3), 'b').f(R(x - 1, y, 3, 1), 'b');
export function gradeDoIcone(nome, marca = 0) { const g = new Grade(T, T); (DESENHOS[nome] || DESENHOS.impacto)(g); if (marca >= 1) brilho(g, 13, 2); if (marca >= 2) brilho(g, 2, 13); return g; }
// RGBA de 16×16 (sem tela: serve para os testes e para a folha de conferência)
export const pintarIcone = (nome, cor = '#ffc93c', marca = 0) => pintar(gradeDoIcone(nome, marca), { a: cor, b: { cor: '#fff4dc', liso: true }, k: { cor: '#1b1430', liso: true } });
const cache = new Map();
// canvas de 16×16 pronto para desenhar (guardado por nome e cor)
export function icone(nome, cor = '#ffc93c', marca = 0) {
  const k = nome + cor + marca; let cv = cache.get(k); if (cv) return cv;
  cv = Object.assign(document.createElement('canvas'), { width: T, height: T }); cv.getContext('2d').putImageData(new ImageData(pintarIcone(nome, cor, marca), T, T), 0, 0);
  cache.set(k, cv); return cv;
}
// ---------- 1.25: os ícones da interface pintados (cenario-dados.js, prefixo i_) ----------
// Golpes, elementos e condições continuam no desenho de cima, que muda de cor; aqui entram os de menu, os itens e os avisos.
const PINTADO = Object.fromEntries('mochila time mapa livro trofeu engrenagem casa bandeira pessoas balao som coracao escudo cadeado petisco lupa relogio certo fechar exclama estrela troca espada asa onda portal diario presente lua sol poente nuvem chuva neve vento trovao velocidade energia mao coroa medalha bussola sobe chefe sacola pena sino perfil'.split(' ').map(n => [n, 'i_' + n]).concat([['caixa', 'i_pilha_cobre'], ['chama', 'i_luz_rubra'], ['pedra', 'i_luz_ambar'], ['folha', 'i_luz_verdante'], ['floco', 'i_luz_boreal'], ['gota', 'i_luz_anil'], ['raio', 'i_energia'], ['tornado', 'i_vento'], ['pergaminho', 'i_pena'], ['brilho', 'i_luz_todas'], ['cruz', 'i_cura'], ['punho', 'i_impacto'], ['impacto', 'i_impacto'], ['espinho', 'i_espinho'], ['espiral', 'i_espiral'], ['explosao', 'i_explosao'], ['garra', 'i_garra'], ['globo', 'i_bussola'], ['historico', 'i_relogio']]));
// 0.22.0: os de menu são de traço simples, creme e latão (folhas v21-icones), sem brilho nem relevo
for (const [n, l] of Object.entries({ mochila: 'mochila', time: 'pata', mapa: 'mapa', livro: 'livro', trofeu: 'trofeu', engrenagem: 'engrenagem', casa: 'casa', bandeira: 'bandeira', pessoas: 'pessoas', balao: 'balao', som: 'nota', escudo: 'escudo', cadeado: 'cadeado', petisco: 'fruta', lupa: 'lupa', relogio: 'relogio', historico: 'relogio', estrela: 'estrela', medalha: 'estrela', espada: 'espadas', chefe: 'espadas', asa: 'asa', velocidade: 'asa', onda: 'onda', diario: 'pergaminho', pergaminho: 'pergaminho', pena: 'pergaminho', presente: 'presente', bussola: 'bussola', globo: 'bussola', sacola: 'loja', perfil: 'camisa' })) PINTADO[n] = 'l_' + l;
const DE_TRACO = { i_tenda: 'l_loja', i_cadeado: 'l_cadeado', i_mochila: 'l_mochila', i_mapa: 'l_mapa' };
const PINTADO_COM_COR = { 'pocao#e2553d': 'i_pocao' };
const LADO_PINTADO = 40, pintados = new Map(), rgb = c => { const h = c.slice(1), q = h.length === 3 ? [...h].map(x => x + x).join('') : h; return [0, 2, 4].map(i => parseInt(q.substr(i, 2), 16)); };
// devolve a tela do ícone pintado, ou null se o pedido é de um desenho que precisa seguir a cor pedida (branco ou escuro, sobre botão colorido)
export function iconePintado(nome, cor = '#ffc93c') {
  const [r, g, b] = rgb(cor), so = PINTADO_COM_COR[nome + cor], base = so || DE_TRACO[nome] || (nome.startsWith('i_') || nome.startsWith('l_') ? nome : PINTADO[nome]), luz = Math.max(r, g, b), cinza = nome !== 'engrenagem' && nome !== 'i_prisma_lendario' && luz - Math.min(r, g, b) < 44; if (!base || (cinza && (luz > 230 || luz < 80))) return null;
  const k = base + (cinza ? 'x' : base === 'i_prisma_lendario' ? cor : ''); let cv = pintados.get(k); if (cv) return cv;
  const s = base === 'i_prisma_lendario' ? tinta(base, cor, p => p[0] + p[1] + p[2] > 200 && p[0] - p[2] < 70, 215) : base.startsWith('i_lumbra') ? tinta(base, '#ff9147', p => p[2] > 150 && p[0] < 130, 180) : arte(base)[0], LADO = base.startsWith('l_') ? 28 : LADO_PINTADO, e = Math.min(1, LADO / s.width, LADO / s.height), w = Math.round(s.width * e), h = Math.round(s.height * e);
  cv = Object.assign(document.createElement('canvas'), { width: LADO, height: LADO }); const c = cv.getContext('2d'); c.imageSmoothingEnabled = e < 1; if (cinza) c.globalAlpha = 0.55; c.drawImage(s, Math.round((LADO - w) / 2), Math.round((LADO - h) / 2), w, h);
  if (cinza) { const im = c.getImageData(0, 0, LADO, LADO), d = im.data; for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = Math.round(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]); c.putImageData(im, 0, 0); }   // apagado: em cinza
  pintados.set(k, cv); return cv;
}
// um <canvas class="ico"> novo, para pôr na página (o tamanho na tela vem do CSS). Quem passa `marca` (os golpes) quer o desenho na cor do elemento.
export function elIcone(nome, cor, cls = '', marca = -1) { if (nome === 'i_perfil' || nome === 'perfil') { const cv = traco('capuz', '#fbe9c4', '#c98a24'); cv.className = 'ico' + (cls ? ' ' + cls : ''); return cv; } const p = marca < 0 || nome.startsWith('i_') ? iconePintado(nome, nome.startsWith('i_') && nome !== 'i_prisma_lendario' && !nome.startsWith('i_lumbra') ? '#ffc93c' : cor) : null, n = p ? p.width : T, cv = Object.assign(document.createElement('canvas'), { width: n, height: n, className: 'ico' + (p ? ' pint' : '') + (cls ? ' ' + cls : '') }); cv.getContext('2d').drawImage(p || icone(nome, cor, Math.max(0, marca)), 0, 0); cv.setAttribute('aria-hidden', 'true'); return cv; }
