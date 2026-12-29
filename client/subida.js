// 0.33.0: subir ao mirante. A pessoa entra andando pelo arco da sala, sobe a torre em volta da coluna e sai lá em cima; na volta, desce o mesmo caminho.
// Só desenho: a posição de verdade (a que vai para o servidor) não muda. Tocar na tela pula a cena; com "menos movimento", a tela só escurece.
import { J, $ } from './jogo.js';
import { P } from './tres/base.js';
import { figurasDaTorre, mostrarTorre, soltarTorre } from './tres/farol3.js';
import { folhaPessoa, pose, visualTreinador, quadroAndando, PW, PH } from './sprites/pessoas.js';
import { desenharCriatura, TAM, PES } from './sprites/criaturas.js';
import { horaDoJogo, escuridao } from '../engine/jogador.js';
import { TORRE3 as K } from '../content/cena.js';
import { calmo } from './batalha/efeitos.js';
import { tocar } from './audio.js';
import { abrirMirante } from './mirante.js';

const lim = v => Math.max(0, Math.min(1, v)), T = 16, ARCO = [9, 2], suave = k => k * k * (3 - 2 * k);
let pula = false; const toque = e => { e.preventDefault(); e.stopPropagation(); pula = true; }, tecla = e => { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); pula = true; } };
// roda uma fase até k = 1; a cada quadro chama fn(k, dt)
const fase = (seg, fn) => new Promise(res => { let antes = performance.now(), t = 0; fn(0, 0); const vez = agora => { const dt = Math.min(0.1, (agora - antes) / 1000); antes = agora; t += dt; if (J.modo !== 'conversa') pula = true; const k = pula ? 1 : lim(t / seg); fn(k, dt); if (k < 1) requestAnimationFrame(vez); else res(); }; requestAnimationFrame(vez); });
const pisada = () => { const n = Math.floor(J.subida.dist / 22); if (n !== J.subida.pisou) { J.subida.pisou = n; tocar('passo_laje', { vol: 0.55 }); } };

// pela porta: x e y são só o desenho (o jogo lê J.subida.eu ao pintar a sala)
async function peloArco(entra) {
  const s = J.subida, x0 = J.eu.x, y0 = J.eu.y, xa = ARCO[0] * T, ya = ARCO[1] * T + 12, fundo = 1.55 * T, em = k => {   // até a frente do arco e, dali, degrau por degrau para dentro
    const f = 0.32, q = lim(k / f), p = lim((k - f) / (1 - f)), y = ya - fundo * 1.25 * p, dentro = Math.max(0, 2 * T - y) / T; return { x: x0 + (xa - x0) * q, y: q < 1 ? y0 + (ya - y0) * q : y, alto: Math.min(4, Math.ceil(dentro / 0.44)) * 0.27 / 1.22 * T, k: p }; };
  let ant = em(entra ? 0 : 1); await fase(entra ? 0.95 : 0.8, k => { const q = em(entra ? k : 1 - k), d = Math.hypot(q.x - ant.x, q.y - ant.y); ant = q; s.dist += d; s.eu = { x: q.x, y: q.y, alto: q.alto, dir: entra ? 3 : 0, anda: k < 1 }; s.veu = suave(lim((q.k - 0.55) / 0.4)); pisada(); });
}
// pela torre: a pessoa anda pelo meio dos degraus; a criatura vem logo atrás, seja subindo ou descendo
async function pelaTorre(sobe) {
  const s = J.subida, eu = folhaPessoa(visualTreinador(J.eu.visual)), bicho = J.seguir && J.jogador.time[0] && J.jogador.time[0].hp > 0 ? J.jogador.time[0] : null, [A, B] = figurasDaTorre(), dir = sobe ? 2 : 1, vao = K.fim - K.inicio, atras = K.atras / K.trilha; s.eu = null; let dist = 0;
  await fase(sobe ? K.sobe : K.desce, (k, dt) => {
    const q = sobe ? k : 1 - k, a = K.inicio + vao * q, d = vao * K.trilha * T * k; s.dist += d - dist; dist = d; const passo = quadroAndando(d), fim = lim((q - 0.86) / 0.14), pe = lim(q / 0.07), b = a - (sobe ? atras : -atras);
    A.c.clearRect(0, 0, PW, PH); A.c.drawImage(pose(eu, passo, dir), passo * PW, dir * PH, PW, PH, 0, 0, PW, PH);
    if (bicho) { B.c.clearRect(0, 0, TAM, TAM); B.c.imageSmoothingEnabled = false; desenharCriatura(B.c, bicho, TAM / 2, TAM - PES, J.tempo, 1, 0, d, dir, false); }
    s.torre = { a, angulos: [a, bicho && b > K.inicio - 0.05 ? b : null], noite: escuridao(J.hora ?? horaDoJogo()), luz: fim }; s.veu = sobe ? 1 - pe : 1 - pe; s.claro = suave(fim); pisada();
  }); s.torre = null;
}
const cena = async fn => {
  pula = false; $('#app').classList.add('nobonde'); addEventListener('pointerdown', toque, true); addEventListener('keydown', tecla, true);
  try { await fn(); } finally { removeEventListener('pointerdown', toque, true); removeEventListener('keydown', tecla, true); }
};
export async function subirAoMirante() {
  if (J.subida) return; const anda = P.pronto && !J.so2D && !calmo(); if (!anda) return abrirMirante();
  J.subida = { dist: 0, veu: 0, claro: 0, eu: null, torre: null };
  try {
    await cena(async () => { await peloArco(true); await pelaTorre(true); }); const fim = abrirMirante(); $('#app').classList.remove('nobonde'); await fim; if (J.modo !== 'conversa') return;   // algo tomou a tela lá em cima (uma troca, a conexão): sem cena de descida
    await cena(async () => { await pelaTorre(false); J.subida.claro = 0; await peloArco(false); }); if (J.modo === 'conversa' && J.mundo.sala === 'laboratorio') { J.eu.x = ARCO[0] * T - 4; J.eu.y = ARCO[1] * T + 12; J.eu.dir = 0; J.eu.vira = null; J.eu.parou = J.tempo; }
  } finally { $('#app').classList.remove('nobonde'); J.subida = null; soltarTorre(); }
}
// chamado pelo jogo a cada quadro: true quando a torre tomou a tela
export function pintarSubida(c, vw, vh) {
  const s = J.subida; if (!s || !s.torre) return false; c.clearRect(0, 0, vw, vh); mostrarTorre({ ...s.torre, tempo: J.tempo }); veuDaSubida(c, vw, vh); return true;
}
export function veuDaSubida(c, vw, vh) { const s = J.subida; if (!s) return; for (const [a, cor] of [[s.veu, '16,10,26'], [s.torre ? s.claro : 0, '255,236,190']]) if (a > 0) { c.fillStyle = `rgba(${cor},${a.toFixed(3)})`; c.fillRect(0, 0, vw, vh); } }
