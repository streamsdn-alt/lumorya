// Desenha o mundo: chão com franjas entre terrenos, água animada, e objetos + personagens ordenados por profundidade.
import { CHAO, OBJ, hash2 } from '../../engine/mundo.js';

import { sol, sombraDe, acender } from './luz.js';
import { luzesDosPrismas } from './pontos.js';
import { bordaDe, desenharBorda, adiantar } from './bordas.js';
import { arte, larg, alto, pinta, temArte } from './arte.js';
import { acesoNoChao } from './brilho.js';
import { qualDesenho, quadroDe, EFEITO, FIXOS } from './objetos.js';
import { AMBIENTE } from './ambiente.js';
import { terreno } from './natureza.js';
import { REGIOES } from '../../content/regioes.js';
import { estaLa } from '../../content/desafios.js';
import { ARENAS } from '../pinturas-dados.js';
// água doce com terra a um ou dois tiles, mas não encostada
export const naBeira = (m, x, y) => { let perto = false; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const n = CHAO[m.chao[(y + b) * m.w + x + a]]; if (n === 'agua') continue; if (Math.abs(a) < 2 && Math.abs(b) < 2 || n === 'mar' || n === 'ponte') return false; perto = true; } return perto; };
// cam: { x, y } canto superior esquerdo em pixels do mundo · vw, vh: tamanho lógico da vista · ents: [{ x, y, desenha(ctx) }]
// vida (opcional, client/mundo/rastros.js): moitas que entram na fila de profundidade, pegadas e reflexos logo acima do chão
export function desenharMundo(c, m, tiles, cam, vw, vh, tempo, ents = [], vida = null, hora = 0.5) {
  const S = sol(hora), sombras = []; TILES = tiles;
  const T = tiles.T, x0 = Math.max(0, Math.floor(cam.x / T)), y0 = Math.max(0, Math.floor(cam.y / T)), x1 = Math.min(m.w - 1, Math.floor((cam.x + vw) / T)), y1 = Math.min(m.h - 1 + (m.marSul || 0), Math.floor((cam.y + vh) / T) + 2);
  const quadro = Math.floor(tempo * 2.5) % 3, lista = ents.slice(), ox = -Math.round(cam.x), oy = -Math.round(cam.y);
  if (m.pintar) m.pintar(c, ox, oy);   // 0.9.0: as Galerias têm o chão pintado inteiro
  for (let y = m.pintar ? y1 + 1 : y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (y >= m.h) {   // mar aberto além da borda sul do mapa (m.marSul): só água
      c.drawImage(tiles.cv, (quadro * tiles.V + Math.floor(hash2(x, y, 3) * tiles.V)) * T, tiles.pos.mar * T, T, T, x * T + ox, y * T + oy, T, T);
      if (y === m.h) { const cima = CHAO[m.chao[(y - 1) * m.w + x]]; if (cima !== 'agua' && cima !== 'mar') { c.drawImage(tiles.cv, tiles.F * T, tiles.pos[cima] * T, T, T, x * T + ox, y * T + oy, T, T); c.fillStyle = 'rgba(8,30,80,.28)'; c.fillRect(x * T + ox, y * T + oy + 3, T, 4); } }
      continue;
    }
    const i = y * m.w + x, nome = CHAO[m.chao[i]], agua = nome === 'agua' || nome === 'mar', px = x * T + ox, py = y * T + oy;
    const borda = m.sala && !m.rua ? null : bordaDe(m, tiles, x, y), base = borda && borda.base ? borda.base : nome, onda = base === 'agua' || base === 'mar' || base === 'lava' || base === 'luz', col = (onda ? quadro * tiles.V : 0) + Math.floor(hash2(x, y, 3) * tiles.V);
    c.drawImage(tiles.cv, col * T, tiles.pos[base] * T, T, T, px, py, T, T);
    if (borda) desenharBorda(c, borda, [0, 1, 2, 1][Math.floor(tempo * 1.4) & 3], px, py);   // 1.20: margens, praias e caminhos de contorno suave
    else if (agua && y > 0) { const cima = CHAO[m.chao[i - m.w]]; if (cima !== 'agua' && cima !== 'mar') { c.fillStyle = 'rgba(8,30,80,.28)'; c.fillRect(px, py + 3, T, 4); } }
    const tapa = m.tapa && m.solido[i] && m.tapa.get(i), o = OBJ[m.obj[i]];   // tapa (0.8.5): a pedra que fecha uma falsa passagem (vaos.js)
    if (o || tapa) {
      // 1.25: qual desenho desta família nasceu aqui, o quadro do vento ou da lava, e o efeito solto por cima
      const qual = tapa || qualDesenho(o, x, y, (REGIOES[m.reg[i]] || {}).id), s = quadroDe(qual, x, y, vida ? tempo : 0), L = larg(s), A = alto(s), jx = FIXOS.has(qual) ? 0 : Math.floor(hash2(x, y, 5) * 5) - 2, pe = (y + 1) * T, fx = vida && !vida.leve && AMBIENTE[EFEITO[qual]];
      lista.push({ y: pe - 1, s, sx: x * T + 8 - Math.round(L) / 2 + jx, sy: pe - A }); if (!agua && L >= 12) sombras.push(x * T + 8 + jx, pe - 2, Math.round(L));
      acesoNoChao(qual, x * T + 8 + jx + ox, pe + oy, L, A, s);
      if (fx) lista.push({ y: pe - 0.9, desenha: (g, a, b) => fx(g, x * T + 8 + jx + a, pe + b, L, A, tempo, x * 7 + y * 13) });
      if (vida && !agua && y + 1 < m.h) { const baixo = CHAO[m.chao[i + m.w]]; if (baixo === 'agua' || baixo === 'mar') vida.reflete({ x: x * T + 8 + jx, y: (y + 1) * T, pinta: (g, X, Y) => pinta(g, s, X - L / 2, Y - A) }); }   // árvore na margem aparece na água
    } else {
      if (nome === 'agua' && hash2(x, y, 81) < 0.09 && naBeira(m, x, y)) { const v = arte('vitoria')[0], bx = x * T + 8, by = y * T + 13; lista.push({ y: -1e7, desenha: (g, a, b) => pinta(g, v, bx - larg(v) / 2 + a, by - alto(v) + Math.round(Math.sin(tempo * 1.2 + x) * 2) / 2 + b) }); }   // vitória-régia perto da margem
      if (vida) vida.tile(x, y, nome, lista);
    }
  }
  if (!m.sala || m.rua) adiantar(m, tiles, x0, y0, x1, y1);
  if (!m.sala && !m.pintar) terreno(c, m, cam, vw, vh, tempo);   // 0.18.0: manchas largas de tom
  if (m.arena) pintarArena(c, m, ox, oy, vw, vh);
  if (sombras.length) { c.globalAlpha = S.forca; for (let k = 0; k < sombras.length; k += 3) { const q = sombraDe(Math.round(sombras[k + 2] * 0.8), S.dx); c.drawImage(q.cv, sombras[k] + ox + q.ox, sombras[k + 1] + oy - (q.h >> 1)); } c.globalAlpha = 1; }   // 1.20: a sombra acompanha a hora
  if (vida) vida.chao(c, ox, oy);
  lista.sort((a, b) => a.y - b.y);
  for (const e of lista) { if (e.fw) c.drawImage(e.s, e.fx, e.fy, e.fw, e.fh, e.sx + ox, e.sy + oy, e.fw, e.fh); else if (e.s) pinta(c, e.s, e.sx + ox, e.sy + oy); else e.desenha(c, ox, oy); }   // fw: um pedaço de uma imagem maior (as moitas)
}

// 2.0: a arena do campeão é uma pintura no chão (client/pinturas-dados.js), com as beiras desfeitas no terreno em volta
const PINTURA = {};
export function pintarArena(c, m, ox, oy, vw, vh) {
  const A = m.arena, L = A.lado * 16, x = A.x * 16 + ox, y = A.y * 16 + oy; if (x > vw || y > vh || x + L < 0 || y + L < 0) return;
  const p = abrirArena(m); if (p.cv) c.drawImage(p.cv, x, y, L, L);
  for (const [X, Y, a, b] of A.pontes) for (let v = Y; v < Y + b; v++) for (let u = X; u < X + a; u++) if (u * 16 + ox > -16 && u * 16 + ox < vw) c.drawImage(TILES.cv, 0, TILES.pos.ponte * 16, 16, 16, u * 16 + ox, v * 16 + oy, 16, 16);
}
// abre a pintura antes de alguém chegar perto
export function abrirArena(m) {
  let p = PINTURA[m.id];
  if (!p) { p = PINTURA[m.id] = { cv: null }; if (!ARENAS[m.id]) return p; const im = new Image(); im.onload = () => { const cv = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), g = cv.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-in'; const b = 26, W = im.width;
    for (const [x0, y0, x1, y1] of [[0, 0, W, 0], [0, 0, 0, W]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(b / W, '#000'); q.addColorStop(1 - b / W, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, W); } p.cv = cv; }; im.src = 'data:image/webp;base64,' + ARENAS[m.id]; }
  return p;
}
let TILES = null;
// Construções, mobília e moradores viram entidades com profundidade (o jogador passa por trás dos telhados e dos balcões).
import { folhaPessoa, desenharPessoa, quadroParado, Q } from '../sprites/pessoas.js';
import { desenharCriatura } from '../sprites/criaturas.js';
import { deGorro } from './natal.js';
import { casaPintada } from './cidade.js';
const T = 16;
// S: { constr, movel } · o: { aberta: id da construção de porta aberta, jogador, marca: id da construção para onde a seta aponta }
const SOLTAS = {};   // 2.0: as peças dos lugares são desenhos soltos do cenário
const desenhoDe = (m, S, e, o) => e.fora ? casaPintada(e.fora) : S.constr[(e.tipo === 'barco' && o.barco) || e.tipo] || (!m.sala && temArte(e.tipo) ? (SOLTAS[e.tipo] ||= { q: arte(e.tipo) }) : S.movel(e, m.sala, o.jogador));   // o.barco: o Vaga-lume em obras ou pronto, no lugar do encalhado (1.16)
function lugar(e, d, tempo) { const s = d.q[Math.floor(tempo * 6) % d.q.length]; return { s, bx: Math.round(e.x * T + e.w * T / 2 - (d.eixo ?? larg(s) / 2)), by: (e.y + e.h) * T - alto(s) - (d.sobe || 0) }; }
export function entidadesFixas(m, S, tempo, o = {}) {
  const out = [];
  const V = o.vista;   // 1.25: só o que está perto da tela [x0, y0, x1, y1] em tiles
  for (const e of m.estruturas) {
    if (V && (e.x + e.w < V[0] || e.x > V[2] || e.y + e.h < V[1] || e.y > V[3])) continue;
    if (e.tipo === 'vagalume' && o.semBarco) continue; const d = desenhoDe(m, S, e, o); if (!d) continue;
    const { s, bx, by } = lugar(e, d, tempo), pe = (e.y + e.h) * T;
    if (d.sombra) out.push({ y: -1e9, so2d: true, desenha: (c, ox, oy) => {   // sombra no chão: a luz vem de cima e da esquerda
      const L = sol(o.hora ?? 0.5), n = Math.round(Math.abs(L.dx) * 20) + 4, sobra = Math.min(34, alto(s) * 0.42), W = Math.round(larg(s)); c.fillStyle = `rgba(24,14,48,${L.forca})`; c.fillRect(bx + ox + 3, pe + oy - 1, W - 6, 5);
      for (let k = 0; k < n; k++) { const x = L.dx >= 0 ? bx + ox + W - 4 + k : bx + ox + 3 - k, a = Math.round(sobra * (1 - k / n)); c.fillRect(x, pe + oy + 3 - a - Math.round(k * 0.25), 1, a); }
    } });
    if (d.luz) out.push({ y: 1e8, so2d: true, desenha: (c, ox, oy) => { const [lx, ly, r] = d.luz, x = bx + ox + lx, y = by + oy + ly, b = c.createRadialGradient(x, y, 1, x, y, r); b.addColorStop(0, 'rgba(255,214,130,.30)'); b.addColorStop(1, 'rgba(255,190,90,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = b; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); } });   // abajur, lareira: um clarão morno
    out.push({ y: d.chao ? -1e8 + pe : d.fundo ? e.y * T : pe - 2, est: { e, d, bx, by, pe: d.fundo ? e.y * T + 2 : pe, parede: e.parede }, desenha: (c, ox, oy) => {
      // atrás de um marco grande, ele fica meio transparente: ninguém some lá atrás
      const some = e.marco && o.eu && o.eu.x > bx + 6 && o.eu.x < bx + larg(s) - 6 && o.eu.y > by + 14 && o.eu.y < pe - 2; if (some && !c.pe) c.globalAlpha = 0.5; if (d.atras) d.atras(c, bx + ox, by + oy, tempo); pinta(c, s, bx + ox, by + oy); if (d.pas && !c.volume) { c.save(); c.translate(bx + ox + d.pas.x, by + oy + d.pas.y); c.rotate(tempo * 0.55); pinta(c, d.pas.q, -d.pas.cx, -d.pas.cy); c.restore(); } if (some) c.globalAlpha = 1;
      if (d.ambiente && !o.leve) AMBIENTE[d.ambiente](c, bx + ox + (d.eixo ?? larg(s) / 2), pe + oy - (d.sobe || 0), larg(s), alto(s), tempo, e.x);
      if (d.porta && !d.semVao && !c.volume && o.aberta === e.id) { const [px, py, pw, ph] = d.porta; c.fillStyle = '#1b1226'; c.fillRect(bx + ox + px, by + oy + py, pw, ph); c.fillStyle = '#7a5236'; c.fillRect(bx + ox + px, by + oy + py, 2, ph); }   // porta aberta: o vão escuro e a folha de lado
      if (d.fumaca) for (let k = 0; k < 4; k++) {   // fumaça da chaminé: bolinhas que sobem, abrem e somem
        const f = (tempo * 0.35 + k / 4 + e.x * 0.37) % 1, r = 2 + f * 3, fx = bx + ox + d.fumaca[0] + Math.sin(f * 5 + k) * 2 + f * 5, fy = by + oy + d.fumaca[1] - f * 22;
        c.fillStyle = `rgba(244,240,234,${(0.55 * (1 - f)).toFixed(2)})`; c.fillRect(Math.round(fx - r), Math.round(fy - r * 0.7), Math.round(r * 2), Math.round(r * 1.4)); c.fillRect(Math.round(fx - r * 0.7), Math.round(fy - r), Math.round(r * 1.4), Math.round(r * 2));
      }
      if (o.marca === e.id && d.porta) { const [px, py, pw] = d.porta, q = Math.round(Math.abs(Math.sin(tempo * 4)) * 4), x = Math.round(bx + ox + px + pw / 2), y = by + oy + py - 9 - q; c.fillStyle = '#2a1c33'; c.fillRect(x - 4, y - 7, 8, 6); c.fillRect(x - 6, y - 2, 12, 2); c.fillRect(x - 4, y, 8, 2); c.fillRect(x - 2, y + 2, 4, 2); c.fillStyle = '#ffc93c'; c.fillRect(x - 3, y - 6, 6, 5); c.fillRect(x - 4, y - 1, 8, 1); c.fillRect(x - 3, y, 6, 1); c.fillRect(x - 1, y + 1, 2, 2); }   // seta: é aqui
    } });
    if (d.frente) out.push({ y: pe - 1, so2d: !!d.cercado, desenha: (c, ox, oy) => pinta(c, d.frente, bx + ox, by + oy) });
    if (d.bicho) out.push({ y: pe - 6, desenha: (c, ox, oy) => desenharCriatura(c, { sp: d.bicho[0], est: 0, shiny: false }, e.x * T + e.w * T * d.bicho[1] + ox, e.y * T + e.h * T * d.bicho[2] + oy, tempo + e.x, 0.5) });
  }
  (m.cercados || []).forEach(([sp, x, y, est = 0, shiny = false], k) => out.push({ y: y * T, desenha: (c, ox, oy) => desenharCriatura(c, { sp, est, shiny }, x * T + ox + Math.round(Math.sin(tempo * 0.7 + k * 2) * 5), y * T + oy, tempo + k, 0.5, Math.cos(tempo * 0.7 + k * 2) < 0 ? -1 : 1, tempo * 9 + k * 7) }));
  if (m.mascote) { const [sp, x, y] = m.mascote; out.push({ y: (Math.floor(y) + 1) * T + 1, desenha: (c, ox, oy) => desenharCriatura(c, { sp, est: 0, shiny: false }, x * T + ox, y * T + oy, tempo, 0.5, 1) }); }
  m.npcs.forEach((p, k) => estaLa(p, o.jogador || {}) && out.push({ y: p.y * T, desenha: (c, ox, oy) => {
    const eu = o.eu, dx = eu ? eu.x - p.x * T : 0, dy = eu ? eu.y - p.y * T : 99, perto = o.falando === p || (eu && Math.hypot(dx, dy) < 3.6 * T), ac = p.visual.acao;
    let dir = p.dir ?? 0, q;
    if (perto) { dir = Math.abs(dx) > Math.abs(dy) * 1.4 ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); q = quadroParado(tempo, k, false); }   // vira para quem chega ou conversa
    else if (ac && (tempo + k * 3) % 9 < 6) { dir = DIR_ACAO[ac]; q = Q.ACAO + Math.floor(tempo * 2.4) % 2; }                          // sozinho, trabalha: arruma, cuida, anota
    else q = quadroParado(tempo, k);
    desenharPessoa(c, folhaPessoa(deGorro(p.visual)), p.x * T + ox, p.y * T + oy, dir, q);
  } }));
  return out;
}
// as construções que aparecem na tela, com o desenho e o lugar delas (para o brilho e o feixe do farol)
export function casasNaTela(m, S, cam, vw, vh, tempo) {
  const out = [], ox = -Math.round(cam.x), oy = -Math.round(cam.y);
  for (const e of m.estruturas) { const x = e.x * T + ox, y = e.y * T + oy; if (x > vw + 320 || y > vh + 340 || x < -360 || y < -320) continue; const d = desenhoDe(m, S, e, {}); if (!d) continue; const { s, bx, by } = lugar(e, d, tempo); out.push({ tipo: e.tipo, d: e.fora && !e.acesa ? { ...d, janelas: null } : d, fora: e.fora ? e.id : '', x: bx + ox, y: by + oy, w: larg(s), h: alto(s), pe: (e.y + e.h) * T + oy, sombra: d.sombra }); }
  return out;
}
// Janelas e lampiões acesos à noite: desenhados depois do escuro, somando luz (quem passa na frente fica iluminado, não tapado).
const DIR_ACAO = { prateleira: 3, cuida: 2, anota: 0 };
const acesoDe = (S, e) => { const d = e.fora ? (e.acesa ? casaPintada(e.fora) : null) : S.constr[e.tipo]; return d && d.janelas ? d : null; };   // 1.22: na rua, a casa só fica de luz acesa com o dono jogando
// tudo que acende: [x, y, raio, cor, pé]. O pé (a linha do chão) é o que o 2.5D usa para pôr a luz no lugar · vis: [x0, y0, x1, y1] em tiles
export function fontesDeLuz(m, S, tempo, vis) {
  const L = luzesDosPrismas(m).map(p => [...p, p[1] + 22]);
  for (const e of m.estruturas) {
    const d = acesoDe(S, e), k = S.constr[e.tipo], pe = (e.y + e.h) * T; if (!d && !(k && k.clarao)) continue; const { bx, by } = lugar(e, d || k, tempo);
    if (d) { d.janelas.forEach(([x, y, w, h]) => L.push([bx + x + w / 2, by + y + h / 2 + 3, e.tipo.startsWith('poste') ? 44 : 18, e.tipo.startsWith('poste_violeta') ? '200,150,255' : d.corLuz || '255,186,92', pe + 8])); if (d.corLuz) (d.vidros || []).forEach(([x, y, w, h]) => L.push([bx + x + w / 2, by + y + h, 34, d.corLuz, pe + 12])); if (d.porta && !d.janelas.some(q => q[4])) L.push([bx + d.porta[0] + d.porta[2] / 2, by + d.porta[1] + d.porta[3], 24, '255,186,92', pe + 8]); }
    if (k && k.clarao) { const [x, y, r, cor] = k.clarao; L.push([bx + x, by + y, r, cor, pe]); }   // 1.25: a lava ilumina a noite
  }
  if (!m.sala) for (let y = Math.max(0, Math.floor(vis[1])); y <= Math.min(m.h - 1, vis[3]); y++) for (let x = Math.max(0, Math.floor(vis[0])); x <= Math.min(m.w - 1, vis[2]); x++) if ((x + y * 2) % 4 === 0 && CHAO[m.chao[y * m.w + x]] === 'lava') L.push([x * T + 8, y * T + 8, 26, '255,120,50', y * T + 8]);
  return L;
}
export function luzes(c, m, S, cam, noite, tempo) {
  if (noite <= 0.05) return; const ox = -Math.round(cam.x), oy = -Math.round(cam.y);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const e of m.estruturas) {
    const d = acesoDe(S, e); if (!d) continue; const { bx, by } = lugar(e, d, tempo), pisca = 0.9 + 0.1 * Math.sin(tempo * 3 + e.x);
    for (const [x, y, w, h] of d.janelas) { c.fillStyle = `rgba(255,196,96,${(0.62 * noite * pisca).toFixed(3)})`; c.fillRect(bx + ox + x, by + oy + y, w, h); }
  }
  c.restore();
  const X = cam.x / T, Y = cam.y / T; acender(c, fontesDeLuz(m, S, tempo, [X, Y, X + 40, Y + 40]), cam, noite * 0.8);
}
