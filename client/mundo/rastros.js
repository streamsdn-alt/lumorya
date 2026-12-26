// Mundo vivo na tela (fase 8): grama que mexe quando alguém passa, pegadas na neve, reflexo na água e o líder que segue o lumeiro.
// Só enfeite: nada aqui muda o progresso. As contas não usam a tela, então rodam também nos testes.
import { CHAO, hash2 } from '../../engine/mundo.js';
import { rampa } from '../sprites/pixel.js';
import { virar } from '../sprites/andar.js';

const T = 16;
export const RASTRO = { moita: 0.36, mexeDura: 0.9, pegadaDura: 9, pegadaNaNeve: 4, passo: 9, passoLeve: 6, maxPegadas: 80, distLider: 18, salto: 40 };
export const R = { mexidas: new Map(), pegadas: [] };   // mexidas: tile → quando a moita foi tocada · pegadas: [{ x, y, t, leve, deitada }]
export function zerarRastros() { R.mexidas.clear(); R.pegadas.length = 0; }

const nomeEm = (m, tx, ty) => tx < 0 || ty < 0 || tx >= m.w || ty >= m.h ? null : CHAO[m.chao[ty * m.w + tx]];
export const ehGrama = n => n === 'grama' || n === 'grama_escura';
export const ehAgua = n => n === 'agua' || n === 'mar';
// Moita: um tufo de capim em parte dos tiles de grama, sempre nos mesmos lugares (fora das trilhas e de onde há árvore ou flor).
export function moitaEm(m, tx, ty) {
  const n = nomeEm(m, tx, ty); if (!ehGrama(n)) return null; const i = ty * m.w + tx;
  if (m.obj[i] || (m.trilha && m.trilha[i]) || (m.solido && m.solido[i]) || hash2(tx, ty, 41) >= RASTRO.moita) return null;
  return { k: i, x: tx * T + 3 + Math.floor(hash2(tx, ty, 42) * 10), y: ty * T + 7 + Math.floor(hash2(tx, ty, 43) * 9), escura: n === 'grama_escura' };
}
// Alguém andou (lumeiro, líder, selvagem, outra pessoa do mundo): a moita em que encostou balança e, na neve, fica a pegada.
// a = { x, y, leve } (pés, em pixels); o que é preciso lembrar de um quadro para o outro fica em a.rastro.
export function pisar(m, a, tempo) {
  const u = a.rastro ||= { x: a.x, y: a.y, pe: 1, mx: a.x, my: a.y }, andou = Math.hypot(a.x - u.mx, a.y - u.my);
  u.mx = a.x; u.my = a.y; if (andou < 0.05) return false;
  if (andou > RASTRO.salto) { u.x = a.x; u.y = a.y; return false; }   // chegou de outro lugar: não risca o caminho
  const tx = Math.floor(a.x / T), ty = Math.floor((a.y - 1) / T), n = nomeEm(m, tx, ty);
  if (ehGrama(n)) {
    for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const mo = moitaEm(m, tx + c, ty + b); if (!mo || Math.abs(mo.x - a.x) > 7 || mo.y - a.y < -5 || mo.y - a.y > 7) continue;
      const t0 = R.mexidas.get(mo.k); if (t0 == null || tempo - t0 > 0.35) R.mexidas.set(mo.k, tempo);
    }
  } else if (n === 'neve') {
    const dx = a.x - u.x, dy = a.y - u.y, d = Math.hypot(dx, dy);
    if (d >= (a.leve ? RASTRO.passoLeve : RASTRO.passo)) {   // um pé de cada lado do caminho
      u.pe = -u.pe; R.pegadas.push({ x: Math.round(a.x - dy / d * 2 * u.pe), y: Math.round(a.y - 1 + dx / d * 2 * u.pe), t: tempo, leve: !!a.leve, deitada: Math.abs(dx) > Math.abs(dy) });
      u.x = a.x; u.y = a.y; if (R.pegadas.length > RASTRO.maxPegadas) R.pegadas.shift();
    }
    return true;
  }
  u.x = a.x; u.y = a.y; return true;
}
// quanto dura uma pegada: com neve caindo, ela é coberta mais depressa
export const duraPegada = clima => clima === 'neve' ? RASTRO.pegadaNaNeve : RASTRO.pegadaDura;
export function passoRastros(tempo, clima) {
  const dura = duraPegada(clima); while (R.pegadas.length && tempo - R.pegadas[0].t > dura) R.pegadas.shift();
  for (const [k, t0] of R.mexidas) if (tempo - t0 > RASTRO.mexeDura) R.mexidas.delete(k);
}
// para que lado a moita pende agora, de -2 a 2: o vento leve de sempre (mais forte na chuva) e a sacudida de quem passou
export function inclina(mo, tempo, vento = 0.55) {
  const t0 = R.mexidas.get(mo.k), d = t0 == null ? 9 : tempo - t0, sacode = d < RASTRO.mexeDura ? Math.sin(d * 24) * Math.exp(-d * 4) * 2.6 : 0;
  return Math.max(-2, Math.min(2, Math.round(sacode + Math.sin(tempo * 1.4 + mo.x * 0.31 + mo.y * 0.17) * vento)));
}
// há água logo abaixo dos pés? (quem está na margem ou numa ponte aparece refletido)
export function temReflexo(m, x, y) {
  const tx = Math.floor(x / T), ty = Math.floor((y - 1) / T);
  return !ehAgua(nomeEm(m, tx, ty)) && ehAgua(nomeEm(m, tx, ty + 1));
}

// ---------- o líder que segue ----------
// O seguidor anda exatamente por onde o dono passou, uns 15 pixels atrás: nunca atravessa parede nem água.
export const novoSeguidor = () => ({ x: 0, y: 0, face: 1, dist: 0, anda: false, trilha: [], leve: true });
export function passoSeguidor(s, dono) {
  const tr = s.trilha, u = tr[tr.length - 1];
  if (!u || Math.hypot(dono.x - u[0], dono.y - u[1]) > RASTRO.salto) { tr.length = 0; tr.push([dono.x, dono.y]); s.x = dono.x; s.y = dono.y; s.anda = false; return s; }   // porta, viagem ou começo: aparece junto
  if (Math.hypot(dono.x - u[0], dono.y - u[1]) >= 2) tr.push([dono.x, dono.y]);
  // volta pela trilha, a partir do dono, até somar a distância
  let resta = RASTRO.distLider, px = dono.x, py = dono.y, ax = tr[0][0], ay = tr[0][1], corte = 0;
  for (let i = tr.length - 1; i >= 0; i--) {
    const [qx, qy] = tr[i], d = Math.hypot(px - qx, py - qy);
    if (d >= resta) { const f = d ? resta / d : 0; ax = px + (qx - px) * f; ay = py + (qy - py) * f; corte = i; resta = 0; break; }
    resta -= d; px = qx; py = qy;
  }
  if (corte > 0) tr.splice(0, corte);   // o que ficou para trás não serve mais
  const dx = ax - s.x, dy = ay - s.y, d = Math.hypot(dx, dy);
  s.anda = d > 0.05; s.dist += d; if (Math.abs(dx) > 0.2) s.face = dx < 0 ? -1 : 1; if (s.anda) virar(s, dx, dy); s.x = ax; s.y = ay;
  return s;
}

// Aparelho lento: a média móvel do tempo entre quadros (em ms) passa de 24 (menos de 42 quadros por segundo) e o jogo entra no modo leve.
// Um engasgo isolado não conta: cada quadro pesa 3% e entra limitado a 100 ms. O modo leve dura pelo menos um minuto e só sai se o jogo estiver folgado.
export const LEVE_MS = 24, LEVE_SAI_MS = 17.5, LEVE_DURA = 60;
// leve: está no modo leve? · ha: há quantos segundos entrou · ms: média de agora
export const modoLeve = (leve, ha, ms) => ms > LEVE_MS ? true : leve && ha >= LEVE_DURA && ms < LEVE_SAI_MS ? false : leve;
export const mediaDeQuadros = (media, ms) => ms > 250 ? media : media * 0.97 + Math.min(100, ms) * 0.03;   // mais de 250 ms: a aba estava escondida

// ---------- desenho ----------
let MOITAS = null;
export const MW = 9, MH = 7;
function moitas() {   // uma imagem só (o navegador desenha tudo de uma vez): linha 0 clara, linha 1 escura; coluna = inclinação + 2; cada tufo tem 9×7 e três folhas
  if (MOITAS) return MOITAS;
  const css = ([r, g, b]) => `rgb(${r},${g},${b})`; MOITAS = Object.assign(document.createElement('canvas'), { width: MW * 5, height: MH * 2 }); const c = MOITAS.getContext('2d');
  ['#6fbf5e', '#4f9a56'].forEach((base, lin) => {
    const r = rampa(base);
    [-2, -1, 0, 1, 2].forEach((q, col) => {
      for (const [bx, h] of [[2, 4], [4, 6], [6, 5]]) for (let k = 0; k < h; k++) {
        const x = bx + Math.round(q * (k / (h - 1)) ** 1.6 * 0.9);
        c.fillStyle = css(k >= h - 1 ? r[4] : k >= h - 3 ? r[1] : r[0]); c.fillRect(col * MW + x, lin * MH + 6 - k, 1, 1);
      }
    });
  });
  return MOITAS;
}
let AUX = null;
// O reflexo: o desenho de cabeça para baixo, em faixas que ondulam e somem para longe da margem; só aparece em cima da água.
function reflexo(c, m, a, ox, oy, tempo) {
  const W = 72, H = 44; AUX ||= Object.assign(document.createElement('canvas'), { width: W * 2, height: H * 2 }); const g = AUX.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W * 2, H * 2); g.imageSmoothingEnabled = false; g.scale(2, 2); g.translate(W / 2, 0); g.scale(1, -1); a.pinta(g, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
  const tx = Math.floor(a.x / T), ty = Math.floor((a.y - 1) / T), fx = Math.round(a.x + ox), fy = Math.round(a.y + oy);
  c.save(); c.beginPath();
  for (let b = 1; b <= 3; b++) for (let k = -2; k <= 2; k++) if (ehAgua(nomeEm(m, tx + k, ty + b))) c.rect((tx + k) * T + ox, (ty + b) * T + oy, T, T);
  c.clip();
  for (let k = 0; k < H / 2; k++) {
    c.globalAlpha = Math.max(0, 0.48 - k * 0.018);
    c.drawImage(AUX, 0, k * 4, W * 2, 4, fx - W / 2 + Math.round(Math.sin(tempo * 3 + k * 0.8 + a.x * 0.1) * 1.2), fy + k * 2, W, 2);
  }
  c.restore();
}
// Junta o que o desenho do mapa precisa: moitas (entram na fila de profundidade), pegadas e reflexos (logo acima do chão).
// andantes: [{ x, y, pinta(c, x, y) }] · vento: quanto o capim pende sozinho
// leve: aparelho que não está dando conta (client/jogo.js mede): fica sem as moitas e sem os reflexos; as pegadas continuam
export function vidaDoMundo(m, andantes, tempo, clima = 'limpo', leve = false) {
  const vento = clima === 'chuva' ? 1.25 : clima === 'limpo' ? 0.55 : 0.4, refl = leve ? [] : andantes.filter(a => a.pinta && temReflexo(m, a.x, a.y)), dura = duraPegada(clima);
  return {
    leve,
    tile(tx, ty, nome, lista) {
      if (leve || !ehGrama(nome)) return; const mo = moitaEm(m, tx, ty); if (!mo) return;
      lista.push({ y: mo.y, s: moitas(), sx: mo.x - 4, sy: mo.y - 6, fx: (inclina(mo, tempo, vento) + 2) * MW, fy: mo.escura ? MH : 0, fw: MW, fh: MH });
    },
    reflete(o) { if (!leve && refl.length < 40) refl.push(o); },
    chao(c, ox, oy) {
      for (const p of R.pegadas) {
        const a = 0.8 * Math.min(1, 1.6 * (1 - (tempo - p.t) / dura)); if (a <= 0.02) continue;   // firme no começo, some no fim
        c.fillStyle = `rgba(92,120,172,${a.toFixed(3)})`; const w = p.leve ? 2 : p.deitada ? 3 : 2, h = p.leve ? 2 : p.deitada ? 2 : 3; c.fillRect(p.x + ox - (w >> 1), p.y + oy - (h >> 1), w, h);
      }
      for (const a of refl) reflexo(c, m, a, ox, oy, tempo);
    },
  };
}
