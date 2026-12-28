// A chuva de luz e o canto das criaturas (content/acontecimentos.js) na tela. A hora vem do relógio do servidor, então quem está junto vê a mesma coisa.
import { J, faixa } from '../jogo.js';
import { O } from '../online.js';
import { acontecimentoAgora } from '../../content/acontecimentos.js';
import { REGIOES } from '../../content/regioes.js';
import { LUZES } from '../../content/dados.js';
import { agoraDoJogo } from '../../engine/jogador.js';
import { grito, tocar } from '../audio.js';

const A = { atual: null, vista: null, t: 0, forca: 0, som: 0, nota: 0, notas: [] }, CORES = Object.values(LUZES).map(l => [l.brilho || l.cor, l.cor]);
const h = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }, volta = (v, n) => ((v % n) + n) % n;
const nomeDe = id => (REGIOES.find(r => r.id === id) || {}).nome || '', EM = { bosque: 'na', ruinas: 'nas' };
export const acontece = id => A.forca > 0 && A.atual && A.atual.id === id;
export const ceuTomado = () => acontece('chuva');   // enquanto chove luz não chove água
const TONS = [1, 1.125, 1.25, 1.5, 1.6667, 1.5, 1.25, 1.125], TOM0 = 0.75;   // cinco notas que combinam entre si em qualquer ordem
export function passoAcontecimento(dt) {
  if ((A.t -= dt) <= 0) {
    A.t = 1; const a = acontecimentoAgora(J.devAcontece != null ? (12 * J.devAcontece + 9.5) * 60000 : agoraDoJogo()), R = a && a.regioes.find(id => (REGIOES.find(r => r.id === id) || {}).mapa === J.jogador.mapa); A.novo = a && R ? { ...a, regiao: R } : null;
    if (A.novo && A.vista !== a.vez && J.modo === 'mundo' && J.jogador.tutorial && J.jogador.tutorial.feito && !(J.faixaT > 0)) { A.vista = a.vez; tocar('aviso'); faixa(a.nome, `${EM[R] || 'no'} ${nomeDe(R)}, só esta noite`); J.faixaT = 4.2; }
  }
  const aqui = A.novo && !J.mundo.sala && J.regiao && J.regiao.id === A.novo.regiao; if (aqui) A.atual = A.novo; A.forca = Math.max(0, Math.min(1, A.forca + (aqui ? dt / 2.5 : -dt / 1.5)));
  A.notas = A.notas.filter(n => J.tempo - n.t < 2.2); if (!acontece('canto') || J.modo !== 'mundo' || (A.som -= dt) > 0) return;
  const perto = J.selvagens.filter(s => !s.presa && !s.alerta && Math.hypot(s.x - J.eu.x, s.y - J.eu.y) < 190), seg = J.jogador.time[0], coro = [...perto.map(s => ({ q: s, m: s.m })), ...(seg && seg.hp > 0 && J.seguir && !J.monta ? [{ q: J.seg, m: seg }] : [])]; A.som = 0.62; if (!coro.length) return;
  const c = coro[A.nota % coro.length], tom = TONS[A.nota++ % TONS.length]; A.notas.push({ q: c.q, t: J.tempo, i: A.nota, cor: CORES[A.nota % CORES.length] }); const d = Math.hypot(c.q.x - J.eu.x, c.q.y - J.eu.y); grito(c.m.sp, 0, { vol: 0.32 * (1 - d / 240), tom: TOM0 * tom });
}
// as notas que sobem de quem canta (ox, oy: o deslocamento da câmera)
export function notasDoCanto(ents) {
  for (const n of A.notas) ents.push({ y: n.q.y + 2, desenha: (c, ox, oy) => { const k = (J.tempo - n.t) / 2.2, x = Math.round((n.q.x + ox + Math.sin(k * 5 + n.i) * 4) * 2) / 2, y = Math.round((n.q.y + oy - 22 - k * 20) * 2) / 2; c.globalAlpha = Math.min(1, (1 - k) * 2); for (const [cor, a] of [['#2a1c55', 0.5], [n.cor[0], 0]]) { c.fillStyle = cor; c.fillRect(x + 2 - a, y - a, 1 + a * 2, 6 + a * 2); c.fillRect(x - 1 - a, y + 4 - a, 4 + a * 2, 2.5 + a * 2); if (n.i % 2) c.fillRect(x + 3 - a, y - a, 2 + a * 2, 1.5 + a * 2); } c.globalAlpha = 1; } });
}
// gotas de luz nas sete cores, que caem devagar e abrem um anel onde tocam. Presas ao mundo, não à tela
export function desenharAcontecimento(c, vw, vh, cam, tempo, leve) {
  if (!acontece('chuva') || O.visita) return; const f = A.forca, n = leve ? 44 : 110, W = vw + 60, H = vh + 60, DURA = 2.6;
  for (let i = 0; i < n; i++) {
    const fase = tempo / DURA + h(i, 1), vez = Math.floor(fase), k = fase - vez, [claro, cor] = CORES[(i + vez) % 7], x = Math.round((volta(h(i, vez) * 4096 - cam.x, W) - 30) * 2) / 2, y1 = volta(h(i + 9, vez) * 4096 - cam.y, H) - 30;
    if (k < 0.72) { const q = k / 0.72, y = Math.round((y1 - (1 - q) * 120) * 2) / 2, a = Math.min(1, q * 4) * f; for (let j = 8; j > 0; j--) { c.globalAlpha = a * (1 - j / 9) * 0.9; c.fillStyle = j > 4 ? cor : claro; c.fillRect(x - (j < 3 ? 0.5 : 0), y - j * 4, j < 3 ? 2 : 1, 4); } c.globalAlpha = a * 0.22; c.fillStyle = claro; c.fillRect(x - 4, y - 2, 9, 5); c.fillRect(x - 2, y - 4, 5, 9); c.globalAlpha = a; c.fillStyle = cor; c.fillRect(x - 1, y - 1, 3, 3); c.fillRect(x, y - 2, 1, 5); c.fillStyle = claro; c.fillRect(x, y - 1, 1, 3); c.fillStyle = '#fff'; c.fillRect(x, y, 1, 1); }
    else { const q = (k - 0.72) / 0.28, r = 2 + q * 9; c.globalAlpha = (1 - q) * f; c.fillStyle = claro; for (let j = 0; j < 14; j++) { const w = j / 14 * 6.283; c.fillRect(Math.round((x + Math.cos(w) * r) * 2) / 2, Math.round((y1 + Math.sin(w) * r * 0.55) * 2) / 2, 1, 1); } }
  }
  c.globalAlpha = 1;
}
