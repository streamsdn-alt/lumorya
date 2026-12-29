// Mundo vivo na tela (fase 8): grama que mexe quando alguém passa, pegadas na neve, reflexo na água e o líder que segue o lumeiro.
// Só enfeite: nada aqui muda o progresso. As contas não usam a tela, então rodam também nos testes.
import { PASSEIO } from '../../content/caminhos.js';
import { CHAO, hash2, plantaEm } from '../../engine/mundo.js';
import { PASSO_NAS_PLANTAS } from '../../content/variedades.js';
import { rampa } from '../sprites/pixel.js';
import { virar } from '../sprites/andar.js';

const T = 16;
export const RASTRO = { moita: 0.36, mexeDura: 0.9, pegadaDura: 9, pegadaNaNeve: 4, passo: 9, passoLeve: 6, maxPegadas: 80, distLider: PASSEIO.longe, salto: 40 };
export const R = { mexidas: new Map(), pegadas: [] };   // mexidas: tile → quando a moita foi tocada · pegadas: [{ x, y, t, leve, deitada }]
export function zerarRastros() { R.mexidas.clear(); R.pegadas.length = 0; }

const nomeEm = (m, tx, ty) => tx < 0 || ty < 0 || tx >= m.w || ty >= m.h ? null : CHAO[m.chao[ty * m.w + tx]];
export const ehGrama = n => !!n && n.startsWith('grama');   // fora do mapa não há chão (null)
export const ehAgua = n => n === 'agua' || n === 'mar';
export const espelha = n => ehAgua(n) || n === 'luz' || n === 'gelo_liso';   // 0.24.0: a luz roxa e o gelo também refletem
// quanto do passo sobra no meio das plantas
export function passoAqui(m, x, y) { const tx = Math.floor(x / T), ty = Math.floor((y - 1) / T), p = plantaEm(m, tx, ty); if (p) return /^(moita_|arbusto)/.test(p) ? PASSO_NAS_PLANTAS.moita : PASSO_NAS_PLANTAS.flor; const mo = moitaEm(m, tx, ty); return mo && Math.abs(mo.x - x) < 6 && Math.abs(mo.y - y) < 6 ? PASSO_NAS_PLANTAS.capim : 1; }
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
  for (let b = 0; b <= 1; b++) for (let c = -1; c <= 1; c++) { const k = (ty + b) * m.w + tx + c; if (Math.abs((tx + c + 0.5) * T - a.x) > 11 || (ty + b + 1) * T - a.y > 13 || !plantaEm(m, tx + c, ty + b)) continue; const t0 = R.mexidas.get(k); if (t0 == null || tempo - t0 > 0.35) R.mexidas.set(k, tempo); }   // flores e moitas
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
  const tx = Math.floor(x / T), ty = Math.floor((y - 7) / T); if (ehAgua(nomeEm(m, tx, ty)) || nomeEm(m, tx, ty) === 'luz') return false;
  for (let b = 0; b <= 2; b++) for (let c = -1; c <= 1; c++) if (espelha(nomeEm(m, tx + c, ty + b) || '')) return true; return false;   // 0.24.0: vale para qualquer beira, também a de lado
}

// ---------- o líder que segue ----------
// O seguidor anda exatamente por onde o dono passou, uns 15 pixels atrás: nunca atravessa parede nem água.
export const novoSeguidor = () => ({ x: 0, y: 0, face: 1, dist: 0, anda: false, trilha: [], leve: true });
// dt e podeIr(x, y) (0.20.0): com o dono parado, o companheiro passeia em volta, para, olha e muda de lugar; quando o dono anda, ele corre de volta para a trilha
export const linhaLivre = (x0, y0, x1, y1, podeIr) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5); for (let i = 1; i <= n; i++) if (!podeIr(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };
function passear(s, dono, dt, podeIr, jeito) {
  const [pressa, calma] = PASSEIO.jeito[jeito] || [1, 1]; if (s.pausa > 0) { s.pausa -= dt; s.anda = false; return true; }
  if (!s.alvo) {
    for (let i = 0; i < 6 && !s.alvo; i++) { const a = (Math.random() - 0.5) * 1.7 + (Math.random() < 0.5 ? 0 : Math.PI), r = PASSEIO.raio[0] + Math.random() * (PASSEIO.raio[1] - PASSEIO.raio[0]), x = dono.x + Math.cos(a) * r, y = dono.y + Math.sin(a) * r * 0.75; if (Math.hypot(x - s.x, y - s.y) > 8 && linhaLivre(s.x, s.y, x, y, podeIr) && podeIr(x + 5, y) && podeIr(x - 5, y)) s.alvo = [x, y]; }
    if (!s.alvo) { s.pausa = 1; s.anda = false; return true; }
  }
  const dx = s.alvo[0] - s.x, dy = s.alvo[1] - s.y, d = Math.hypot(dx, dy), v = PASSEIO.vel * pressa * dt; s.anda = true;
  if (d <= v) { s.x = s.alvo[0]; s.y = s.alvo[1]; s.dist += d; s.alvo = null; s.pausa = (PASSEIO.pausa[0] + Math.random() * (PASSEIO.pausa[1] - PASSEIO.pausa[0])) * calma; return true; }
  s.x += dx / d * v; s.y += dy / d * v; s.dist += v; if (Math.abs(dx) > 1) s.face = dx < 0 ? -1 : 1; virar(s, dx, dy); return true;
}
export function passoSeguidor(s, dono, dt = 0, podeIr = null, jeito = null, dorme = false) {
  const tr = s.trilha, u = tr[tr.length - 1];
  if (!u || Math.hypot(dono.x - u[0], dono.y - u[1]) > RASTRO.salto) { tr.length = 0; tr.push([dono.x, dono.y]); s.alvo = null; s.solto = false; s.quieto = 0; s.x = dono.x; s.y = dono.y; s.anda = false; return s; }   // porta, viagem ou começo: aparece junto
  if (Math.hypot(dono.x - u[0], dono.y - u[1]) >= 2) tr.push([dono.x, dono.y]);
  // volta pela trilha, a partir do dono, até somar a distância
  let resta = RASTRO.distLider, px = dono.x, py = dono.y, ax = tr[0][0], ay = tr[0][1], corte = 0;
  for (let i = tr.length - 1; i >= 0; i--) {
    const [qx, qy] = tr[i], d = Math.hypot(px - qx, py - qy);
    if (d >= resta) { const f = d ? resta / d : 0; ax = px + (qx - px) * f; ay = py + (qy - py) * f; corte = i; resta = 0; break; }
    resta -= d; px = qx; py = qy;
  }
  if (corte > 0) tr.splice(0, corte);   // o que ficou para trás não serve mais
  if (dt) {
    const andou = Math.hypot(dono.x - (s.dx ?? dono.x), dono.y - (s.dy ?? dono.y)) > 0.05; s.dx = dono.x; s.dy = dono.y; s.quieto = andou ? 0 : (s.quieto || 0) + dt;
    if (dorme) { s.anda = false; s.solto = true; return s; }
    if (podeIr && s.quieto > PASSEIO.espera) { s.solto = true; passear(s, dono, dt, podeIr, jeito); return s; }
    s.alvo = null; s.pausa = 0;
    if (s.solto) { const x = ax - s.x, y = ay - s.y, l = Math.hypot(x, y), v = PASSEIO.volta * dt; if (l > v) { s.x += x / l * v; s.y += y / l * v; s.dist += v; s.anda = true; if (Math.abs(x) > 0.2) s.face = x < 0 ? -1 : 1; virar(s, x, y); return s; } s.solto = false; }
  }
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
// O reflexo: o próprio desenho de cabeça para baixo, em faixas que ondulam e somem para longe da margem; só aparece em cima da água.
// 0.24.0: cada faixa é recortada nos tiles que refletem (o recorte antigo só valia para um deles no 2.5D). Na luz líquida ele é feito de luz e muda do violeta ao azul.
function reflexo(c, m, a, ox, oy, tempo) {
  const tx = Math.floor(a.x / T), fx = Math.round(a.x + ox), fy = Math.round(a.y + oy);
  for (let k = 0; k < 18; k++) {
    const y = a.y + k * 2, ty = Math.floor((y + 1) / T); let x0 = null;
    for (let b = -1; b <= 2; b++) {
      const n = b < 2 ? nomeEm(m, tx + b, ty) || '' : '', tem = espelha(n), roxa = n === 'luz'; if (tem) { x0 ??= tx + b; if (b < 1 && espelha(nomeEm(m, tx + b + 1, ty) || '')) continue; } if (x0 == null || !tem) continue;
      const onda = Math.round(Math.sin(tempo * (roxa ? 1.8 : 3) + k * (roxa ? 0.45 : 0.8) + a.x * 0.1) * (roxa ? 2 : 1.2)), X = x0 * T + ox - fx - onda, W = (tx + b + 1 - x0) * T; x0 = null;
      if (c.fundura) c.alto = n === 'gelo_liso' ? 0 : -3.2;   // 0.25.1: no 2.5D o reflexo fica no nível da água, e a beira redonda da calçada passa por cima dele
      c.save(); c.translate(fx + onda, fy); c.scale(1, -1); c.beginPath(); c.rect(X, -k * 2 - 2, W, 2); c.clip();
      if (roxa) { const f = 0.5 + 0.5 * Math.sin(k * 0.42 - tempo * 1.6); c.tinge = [0.34 + 0.3 * (1 - f), 0.3 + 0.62 * f, 1.25, 1]; }
      c.globalAlpha = Math.max(0, (roxa ? 0.92 : 0.6) - k * 0.026); a.pinta(c, 0, 0); c.restore(); if (c.tinge) c.tinge = null;
    }
  }
}
// Junta o que o desenho do mapa precisa: moitas (entram na fila de profundidade), pegadas e reflexos (logo acima do chão).
// andantes: [{ x, y, pinta(c, x, y) }] · vento: quanto o capim pende sozinho
// leve: aparelho que não está dando conta (client/jogo.js mede): fica sem as moitas e sem os reflexos; as pegadas continuam
export function vidaDoMundo(m, andantes, tempo, clima = 'limpo', leve = false) {
  const vento = clima === 'chuva' ? 1.25 : clima === 'limpo' ? 0.55 : 0.4, refl = andantes.filter(a => a.pinta && temReflexo(m, a.x, a.y)).slice(0, leve ? 1 : 40), dura = duraPegada(clima);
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
