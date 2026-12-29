// Mobília das salas (content/interiores.js) e da casa (content/casa.js), 1.25: os desenhos vêm de cenario-dados.js; aqui ficam as montagens, as cores e o que se mexe.
// Cada móvel devolve { q: [quadros], sobe?, frente?, fundo?, chao?, luz? }. A base do desenho encosta no pé da área que ele ocupa; `sobe` levanta o que fica na parede.
// Tudo aqui é medido em pontos do desenho (dois por pixel do mundo); só `sobe`, `luz` e `janelas` são em pixels do mundo. e.cor = cor escolhida, e.g = lado.
import { cercadoFechado } from './cercado.js';
import { pecaDaGaleria } from './galeria.js';
import { arte, dados, telaDe, quadro, quadros, espelha, tinta, chamas, hex, luzDe } from './arte.js';
import { DESAFIADORES } from '../../content/desafios.js';
import { ELEMENTOS } from '../../content/regras.js';
import { MOBILIA, CORES_DE_MOVEL } from '../../content/casa.js';

const A = n => arte(n)[0], TINTA = '#2a1c33', corDe = e => CORES_DE_MOVEL[(e && e.cor) || 0];
const so = (n, o) => () => ({ q: [A(n)], ...o }), pinte = (n, serve, ref, o) => e => ({ q: [tinta(n, corDe(e), serve, ref)], ...o });
const ret = (c, cor, ...r) => { c.fillStyle = cor; c.fillRect(...r); }, caixa = (c, cor, x, y, w, h) => { ret(c, TINTA, x, y, w, h); ret(c, cor, x + 1, y + 1, w - 2, h - 2); };
const bola = (c, cor, x, y, rx, ry = rx) => { c.fillStyle = cor; for (let j = -Math.ceil(ry); j <= ry; j++) { const m = rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)); if (m > 0.3) c.fillRect(Math.round(x - m), Math.round(y + j), Math.round(m * 2), 1); } };
const poe = (c, n, x, pe) => { const s = typeof n === 'string' ? A(n) : n; c.drawImage(s, x, pe - s.height); return s.width; };   // encosta o pé do desenho em `pe`
const lado = (...L) => { const S = L.map(n => typeof n === 'string' ? A(n) : n), w = S.reduce((a, s) => a + s.width, 0), h = Math.max(...S.map(s => s.height)); return quadro(w, h, c => { let x = 0; for (const s of S) x += poe(c, s, x, h); }); };
// alarga um tampo repetindo o miolo: as pontas ficam como são
function alarga(n, W, pe, pd, sobra = 0) { const s = A(n), m = s.width - pe - pd, H = s.height; return quadro(W, H + sobra, c => { for (let x = pe; x < W - pd; x += m) c.drawImage(s, pe, 0, Math.min(m, W - pd - x), H, x, sobra, Math.min(m, W - pd - x), H); c.drawImage(s, 0, 0, pe, H, 0, sobra, pe, H); c.drawImage(s, s.width - pd, 0, pd, H, W - pd, sobra, pd, H); }); }
const pata = (c, x, y, cor) => { bola(c, cor, x, y + 3, 5, 3.6); for (const [a, b] of [[-6, -2], [-2, -5], [3, -5], [7, -2]]) bola(c, cor, x + a, y + b, 1.8, 2.4); };
const cruz = (c, x, y, r) => { ret(c, '#d8343a', x - r / 3, y - r, r * 2 / 3, r * 2); ret(c, '#d8343a', x - r, y - r / 3, r * 2, r * 2 / 3); };

// ---------- balcões ----------
let MESA_LISA = null;   // o balcão sem o bule: 36 pontos de altura
const balcaoLiso = () => MESA_LISA ||= quadro(40, 37, c => { const s = A('balcao'); c.drawImage(s, 0, 4, 38, 37, 0, 0, 38, 37); });
function balcao(W, itens) {
  const s = balcaoLiso(), T = 24, tampa = espelha(s);
  return quadro(W, 37 + T, c => { for (let x = 8; x < W - 8; x += 28) { const n = Math.min(28, W - 8 - x); c.drawImage(s, 9, 0, n, 37, x, T, n, 37); } c.drawImage(s, 0, 0, 9, 37, 0, T, 9, 37); c.drawImage(tampa, 31, 0, 9, 37, W - 9, T, 9, 37); for (const [n, x, y = 0] of itens) typeof n === 'function' ? n(c, x < 0 ? W + x : x, T + 7 + y) : poe(c, n, x < 0 ? W + x : x, T + 7 + y); });
}
const costura = (c, x, pe) => c.drawImage(A('costura'), 8, 0, 31, 20, x, pe - 20, 31, 20);
const bule = (c, x, pe) => c.drawImage(A('balcao'), 39, 0, 14, 11, x, pe - 11, 14, 11);
const rolos = (c, x, pe) => ['#e2559a', '#4a90d9', '#ffc93c'].forEach((k, i) => { caixa(c, k, x + (i % 2) * 4 + (i === 2 ? 2 : 0), pe - 7 - i * 6, 26, 7); ret(c, 'rgba(255,255,255,.45)', x + (i % 2) * 4 + 3, pe - 5 - i * 6, 18, 1); });
const plantaBaixa = (c, x, pe) => { caixa(c, '#eaf2fb', x, pe - 6, 30, 7); ret(c, '#4a90d9', x + 4, pe - 4, 12, 1); ret(c, '#4a90d9', x + 4, pe - 2, 18, 1); caixa(c, '#e6b13a', x + 21, pe - 8, 10, 3); };
const NO_BALCAO = {
  loja: [['m_caixa', 8], ['m_caixa', 27, 1], ['m_vermelha', -62], ['m_verde', -48, 1], ['m_azul', -34], ['m_petisco', -26, 1]], loja2: [['m_verde', 10], ['m_vermelha', 28, 1], ['m_saco', -64], ['m_caixa', -42], ['m_petisco', -24, 1]],
  mercado: [['m_bola', 10], ['m_petisco', 26, 1], ['m_saco', -54], ['m_verde', -26]], atelie: [[costura, 16], [rolos, -62], ['m_flores', -24]], moveis: [['m_cadeira', 14], [plantaBaixa, -66], ['m_luminaria', -26]],
  enfermaria: [['m_flores', 10], ['m_vermelha', -46], ['m_verde', -28, 1]], enfermaria2: [['m_planta', 10], ['m_azul', -44], ['m_verde', -28, 1]],
};
// ---------- cores ----------
const azul = ([r, , b]) => b > r + 26, verde = ([r, g, b]) => g > r + 12 && g > b + 6, vermelho = ([r, g, b]) => r > g + 55 && b >= g - 14, creme = p => p[0] > 170 && p[2] > 120;
// ---------- o que se mexe ----------
function comFogo(nome, x, y, w, h, tira) {   // o desenho sem a labareda pintada e, por cima, o fogo vivo
  const s = tira ? telaDe(dados(nome)) : A(nome), F = chamas(w, h); if (tira) tira(s.getContext('2d'));
  return F.map(f => quadro(s.width, s.height, c => { c.drawImage(s, 0, 0); c.drawImage(f, x, y); }));
}
const semLabareda = (ate, base) => c => { const im = c.getImageData(0, 0, c.canvas.width, ate), d = im.data, W = im.width; for (let i = 0; i < d.length; i += 4) { const y = Math.floor(i / 4 / W); if (y < base || (d[i] > 190 && d[i + 2] < 150)) d[i + 3] = 0; } c.putImageData(im, 0, 0); };
export const fogueira = () => comFogo('fogueira', 14, 0, 16, 20, semLabareda(18, 9));

const pecaV = n => { const s = pecaDaGaleria(n); return { chave: s ? 1 : 'x', q: [quadro(s ? s.width : 2, s ? s.height : 2, c => { if (s) c.drawImage(s, 0, 0); })] }; };
const DES = {
  // 0.9.0: a porta das Galerias, no Farol: fechada até a Fagulha do Heitor
  // 0.10.0: a sala da Torre Afundada. O chão e a parede são texturas pintadas, repetidas; a água da bacia pulsa
  chao_torre: () => ({ chao: true, q: [quadro(352, 480, c => {   // a sala inteira: a moldura de pedra escura, o chão e o degrau da porta
    const P = A('parede_torre'), s = A('piso_torre'); for (let y = 0; y < 480; y += P.height) for (let x = 0; x < 352; x += P.width) c.drawImage(P, x, y); ret(c, 'rgba(6,14,38,.62)', 0, 0, 352, 480);
    c.save(); c.beginPath(); c.rect(32, 32, 288, 416); c.rect(160, 448, 32, 32); c.clip(); for (let y = 32; y < 480; y += s.height) for (let x = 32; x < 320; x += s.width) c.drawImage(s, x, y); const g = c.createRadialGradient(176, 272, 20, 176, 272, 230); g.addColorStop(0, 'rgba(120,250,255,.30)'); g.addColorStop(1, 'rgba(8,20,48,.40)'); c.fillStyle = g; c.fillRect(32, 32, 288, 448); c.restore();
    for (const [x, y, w, h] of [[30, 96, 3, 354], [319, 96, 3, 354], [30, 447, 131, 3], [191, 447, 131, 3]]) ret(c, '#0a1a34', x, y, w, h); ret(c, 'rgba(190,250,255,.35)', 162, 470, 28, 2);
  })] }),
  // 0.11.0: a Sala da Vigília, com as peças pintadas das Galerias. chave: só guarda o desenho depois que elas abriram
  chao_vigilia: () => { const s = pecaDaGaleria('piso'), P = pecaDaGaleria('parede'); return { chave: s ? 1 : 'x', chao: true, q: [quadro(352, 480, c => { if (!s || !P) return ret(c, '#1a1430', 0, 0, 352, 480);
    for (let y = 0; y < 480; y += 96) for (let x = 0; x < 352; x += 96) c.drawImage(s, x, y); ret(c, 'rgba(12,8,30,.78)', 0, 0, 32, 480); ret(c, 'rgba(12,8,30,.78)', 320, 0, 32, 480); ret(c, 'rgba(12,8,30,.78)', 32, 448, 128, 32); ret(c, 'rgba(12,8,30,.78)', 192, 448, 128, 32);
    for (let x = 0; x < 352; x += 96) c.drawImage(P, x, -32); ret(c, 'rgba(8,4,20,.45)', 32, 64, 288, 8); const g = c.createRadialGradient(176, 270, 10, 176, 270, 230); g.addColorStop(0, 'rgba(255,196,96,.34)'); g.addColorStop(1, 'rgba(16,8,40,.42)'); c.fillStyle = g; c.fillRect(32, 64, 288, 416); })] }; },
  coluna_v: () => pecaV('coluna'), braseiro_v: () => { const s = pecaDaGaleria('braseiro'), f = pecaDaGaleria('chama'); return { chave: s && f ? 1 : 'x', q: quadros(6, s ? s.width : 2, (s ? s.height : 2) + 16, (c, k) => { if (!s || !f) return; c.imageSmoothingEnabled = false; c.drawImage(s, 0, 16); const h = 28 + (k % 3 === 1 ? 2 : 0), w = h * f.width / f.height; c.save(); c.translate(s.width / 2, 34); if (k & 1) c.scale(-1, 1); c.drawImage(f, -w / 2, -h, w, h); c.restore(); }), luz: [9, 6, 34] }; },
  chama_vigilia: () => { const s = pecaDaGaleria('fogueira'); return { chave: s ? 1 : 'x', q: quadros(6, 96, 96, (c, k) => { if (!s) return; const f = 1.55 + 0.05 * Math.sin(k / 6 * Math.PI * 2), w = s.width * f, h = s.height * f; c.imageSmoothingEnabled = false; c.drawImage(s, 48 - w / 2, 94 - h, w, h); }), luz: [24, 24, 80] }; },
  parede_torre: () => ({ q: [quadro(288, 64, c => { const s = A('parede_torre'); for (let x = 0; x < 288; x += s.width) c.drawImage(s, x, 0); ret(c, 'rgba(8,20,48,.35)', 0, 58, 288, 6); })] }),
  bacia_torre: () => ({ q: quadros(6, A('bacia_torre').width, A('bacia_torre').height, (c, k) => { c.drawImage(A('bacia_torre'), 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(210,255,255,${(0.06 + 0.06 * Math.sin(k / 6 * Math.PI * 2)).toFixed(3)})`; c.fillRect(6, 6, A('bacia_torre').width - 12, 26); }), luz: [18, 8, 46] }), vigia_pedra: so('vigia_pedra'),
  porta_galerias: (e, sala, jog) => { const aberta = !!(jog && jog.fagulhas && jog.fagulhas.farol), s = pecaDaGaleria(aberta ? 'porta_aberta' : 'porta'); return { chave: s ? +aberta : 'x', q: [quadro(90, 92, c => { if (s) c.drawImage(s, Math.round(45 - s.width / 2), 0); })] }; },
  // ---------- lojas e salas ----------
  balcao: (e, sala) => ({ q: [balcao(e.w * 32, NO_BALCAO[sala] || [[bule, -24]])] }),
  prateleira: (e, sala) => ({ q: [sala === 'atelie' ? lado('costura', 'comoda') : e.x % 2 ? lado('estante_pocao', 'prateleira') : lado('prateleira', 'estante_pocao')] }), vitrine: so('vitrine'),
  caixas: e => ({ q: [quadro(36, 54, c => { poe(c, 'caixa_pata', 2, 54); poe(c, 'm_caixa', e.x % 2 ? 4 : 14, 17); })] }), barril: so('barril'), planta: so('planta'), feno: so('feno'), saco: so('saco'),
  cercado() {
    const { fundo, frente } = cercadoFechado(100, 84, ['#c9983e', '#e3b957', '#f2d27a', '#c9983e']); return { q: [quadro(100, 84, c => c.drawImage(fundo, 0, 0))], frente: quadro(100, 84, c => c.drawImage(frente, 0, 0)), fundo: true, cercado: 'palha' };
  },
  quadro_patas: () => ({ q: [quadro(A('lousa').width, A('lousa').height, c => { c.drawImage(telaDe(dados('lousa'), p => verde(p) ? hex('#f6ead0') : p), 0, 0); pata(c, 16, 24, '#e2553d'); pata(c, 37, 20, '#3f9e6b'); pata(c, 58, 24, '#4a90d9'); for (const x of [10, 31, 52]) ret(c, '#c9b48c', x, 34, 12, 2); })], sobe: 5 }),
  estante: so('estante_livro'), passagem_farol: so('passagem_farol'),
  bancada: () => ({ q: [lado('bancada', espelha(A('bancada')))] }), telescopio: so('telescopio'), atril: so('atril'), maca: so('maca'), armario: so('armario_cruz'),
  // a mesa da Anselma: a Lumbra e as três pilhas
  mesa_iniciais() { const t = alarga('mesa', 94, 14, 14, 14); return { q: [quadro(94, t.height, c => { c.drawImage(t, 0, 0); const l = A('i_lumbra'); c.drawImage(l, 0, 0, l.width, l.height, 12, 1, 36, 27); ['i_pilha_cobre', 'i_pilha_prata', 'i_pilha_ouro'].forEach((n, i) => { const s = A(n); c.drawImage(s, 0, 0, s.width, s.height, 52 + i * 11, 10, 11, 17); }); })] }; },
  // a luz do farol, que descansa o time: o cristal na pedra, com um brilho que vai e vem
  maquina_cura() { const s = A('cristal_ouro'), W = 64, H = 64; return { q: quadros(6, W, H, (c, k) => { const a = 0.5 + 0.5 * Math.sin(k / 6 * 6.283); for (const [r, t] of [[30, 0.12], [22, 0.16], [14, 0.22]]) { c.fillStyle = `rgba(255,214,90,${(t + a * 0.08).toFixed(2)})`; c.beginPath(); c.ellipse(W / 2, H - 22, r, r * 0.86, 0, 0, 7); c.fill(); } c.drawImage(s, Math.round((W - s.width) / 2), H - s.height); for (let i = 0; i < 3; i++) { const q = ((k / 6) + i / 3) % 1; c.fillStyle = `rgba(255,248,210,${(1 - q).toFixed(2)})`; c.fillRect(W / 2 - 14 + i * 13, Math.round(H - 26 - q * 30), 2, 2); } }) }; },
  terminal: () => ({ q: quadros(12, 33, 47, (c, k) => { c.drawImage(A('terminal'), 0, 0); const n = Math.floor(k / 2); for (let i = 0; i < 4; i++) ret(c, i === n % 4 ? '#ffffff' : '#1d8fa8', 9, 8 + i * 3, 5 + (i * 5 + n) % 10, 1); }) }),
  cruz: () => ({ q: [quadro(30, 30, c => { caixa(c, '#c9d2dc', 0, 0, 30, 30); ret(c, '#ffffff', 3, 3, 24, 24); cruz(c, 15, 15, 9); })], sobe: 1 }),
  guarda_roupa: so('guarda_roupa'), espelho: so('espelho'), arara: so('arara'), manequim: pinte('manequim', p => p[0] > 170 && p[1] > 110 && p[2] < 110, 190),
  // estante de troféus: uma taça para cada mestre vencido, com a pedra na cor do elemento dele; a coroa aparece com o campeonato
  trofeus(e, sala, jog) {
    const v = (jog && jog.vencidos) || {}, t = alarga('trofeus', 92, 20, 20, 8), taca = A('trofeu');
    return { q: [quadro(92, t.height, c => {
      c.drawImage(t, 0, 0); DESAFIADORES.slice(0, 4).forEach((d, i) => { const x = 9 + i * 19; if (v[d.id]) { c.drawImage(taca, 4, 0, 17, 18, x, 22, 17, 18); caixa(c, ELEMENTOS[d.el].cor, x + 6, 26, 5, 5); } else { ret(c, '#23142a', x + 4, 26, 9, 8); ret(c, '#23142a', x + 7, 34, 3, 4); ret(c, '#23142a', x + 4, 38, 9, 2); } });
      if (DESAFIADORES.some(d => d.campeao && v[d.id])) { for (const [x, h] of [[36, 9], [42, 7], [46, 12], [50, 7], [55, 9]]) caixa(c, '#ffc93c', x, 12 - h, 5, h + 2); caixa(c, '#ffc93c', 35, 8, 26, 6); ret(c, '#e23d2f', 47, 10, 3, 2); }
    })], chave: JSON.stringify(DESAFIADORES.map(d => !!v[d.id])) };
  },
  // quadro de emblemas: sete lugares, um por região de chefe
  emblemas(e, sala, jog) {
    const tem = Object.keys((jog && jog.emblemas) || {}).length, cores = ['#6cc45a', '#e6c35a', '#7fe3ff', '#c3cbd5', '#ff8a3d', '#a9c8ff', '#f3a0c0'], s = A('lousa');
    return { q: [quadro(60, s.height, c => { const v = telaDe(dados('lousa'), p => verde(p) ? hex('#a93a46') : p); c.drawImage(v, 0, 0, 30, s.height, 0, 0, 30, s.height); c.drawImage(v, s.width - 30, 0, 30, s.height, 30, 0, 30, s.height); for (let i = 0; i < 7; i++) { const x = i < 4 ? 12 + i * 12 : 18 + (i - 4) * 12, y = i < 4 ? 17 : 32; bola(c, i < tem ? TINTA : '#7a2733', x, y, 5); if (i < tem) { bola(c, cores[i], x, y, 4); ret(c, '#ffffff', x - 2, y - 2, 2, 2); } } })], sobe: 4, chave: String(tem) };
  },
  // ---------- sala ----------
  mesa: () => ({ q: [quadro(52, 52, c => { poe(c, 'mesa', 0, 52); poe(c, 'm_flores', 6, 29); bule(c, 30, 29); })] }), janela: so('janelinha', { sobe: 1, janelas: [[4, 4, 8, 9]] }),
  cadeira: e => { const k = (e.g || 0) & 3, s = tinta(['cadeira', 'cadeira_lado', 'cadeira_costas', 'cadeira_lado'][k], corDe(e), creme, 216); return { q: [k === 1 ? espelha(s) : s] }; },
  poltrona: pinte('poltrona', vermelho, 92), sofa: e => ({ q: [tinta((e.g || 0) % 2 ? 'sofa_costas' : 'sofa', corDe(e), verde, 122)] }),
  mesa_redonda: so('mesa_cha'), mesa_centro: so('mesa_centro'), radio: so('radio'), abajur: pinte('luminaria', (p, x, y) => y < 23 && p[0] > 120, 200, { luz: [12, 8, 42] }),
  relogio_pe: () => ({ q: quadros(12, 28, 64, (c, k) => { c.drawImage(A('relogio_pe'), 0, 0); ret(c, '#3a1d22', 9, 31, 9, 14); const d = Math.round(Math.sin(k / 12 * Math.PI * 2) * 2.4); for (let y = 0; y < 8; y++) ret(c, '#c98a2e', 13 + Math.round(d * y / 9), 31 + y, 1, 1); bola(c, '#ffc93c', 13.5 + d, 41, 2.6); }) }),
  aquario: () => { const s = telaDe(dados('aquario'), (p, x, y) => x > 13 && x < 31 && y > 16 && y < 29 && !verde(p) ? [84, 158, 204] : p); return { q: quadros(24, s.width, s.height, (c, k) => { c.drawImage(s, 0, 0); const f = k / 24 * Math.PI * 2, x = 21 + Math.cos(f) * 7, y = 21 + Math.sin(f * 2) * 2, d = Math.sin(f) > 0 ? -1 : 1; bola(c, '#ff8a3d', x, y, 3, 2); ret(c, '#ffb45e', Math.round(x - d * 5), Math.round(y - 2), 2, 4); ret(c, TINTA, Math.round(x + d * 1.6), Math.round(y - 1), 1, 1); for (let i = 0; i < 3; i++) ret(c, '#eafaff', [12, 28, 24][i] + (k + i) % 2, 30 - (k + i * 8) % 24 * 0.8, 1, 1); }), luz: [10, 14, 30] }; },
  globo: so('globo'), violao: so('violao'),
  lareira: () => ({ q: comFogo('lareira', 20, 25, 23, 22), luz: [15, 22, 62] }),
  // ---------- quarto e cozinha ----------
  cama: pinte('cama', p => azul(p) && luzDe(p) < 172, 126), cama_bicho: pinte('caminha', p => p[0] < 90 && p[2] > p[1] && p[0] > 40, 46), bola: pinte('bola', azul, 122),
  fogao: so('fogao'), geladeira: pinte('geladeira', azul, 184), pia: so('pia'), vaso_flor: pinte('vaso_flores', (p, x, y) => y < 24 && vermelho(p), 88), cacto_vaso: so('cacto_vaso'),
  // ---------- chão ----------
  almofada: pinte('almofada', azul, 122, { chao: true }),
  tapete_redondo: e => ({ q: [quadro(96, 96, c => { const cor = corDe(e); bola(c, TINTA, 48, 48, 47, 45); for (const [k, r] of [[cor, 46], ['#f6ead0', 39], [cor, 34], ['#f6ead0', 17], [cor, 13]]) bola(c, k, 48, 48, r, r - 2); for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; ret(c, k % 2 ? '#ffffff' : TINTA, Math.round(48 + Math.cos(a) * 25), Math.round(48 + Math.sin(a) * 23), 2, 2); } })], chao: true }),
  tapete_listrado: e => { const W = (e.w || 3) * 32, H = (e.h || 2) * 32, cor = corDe(e); return { q: [quadro(W, H, c => { caixa(c, '#f6ead0', 4, 3, W - 8, H - 6); for (let y = 8; y < H - 10; y += 14) { ret(c, cor, 5, y, W - 10, 7); ret(c, 'rgba(255,255,255,.28)', 5, y + 1, W - 10, 1); ret(c, 'rgba(30,15,45,.16)', 5, y + 6, W - 10, 1); } for (let y = 5; y < H - 5; y += 3) { ret(c, '#e4d3ac', 1, y, 3, 1); ret(c, '#e4d3ac', W - 4, y, 3, 1); } })], chao: true }; },
  tapete_grande: e => {   // a moldura do tapete bordado, esticada para o tamanho da peça
    const W = (e.w || 3) * 32, H = (e.h || 4) * 32, s = tinta('tapete_real', corDe(e), vermelho, 112), w = s.width, h = s.height, b = 13;
    return { q: [quadro(W, H, c => { c.drawImage(s, 24, 14, 4, 4, b, b, W - b * 2, H - b * 2); for (let x = b; x < W - b; x += 20) { const n = Math.min(20, W - b - x); c.drawImage(s, b, 0, n, b, x, 0, n, b); c.drawImage(s, b, h - b, n, b, x, H - b, n, b); } for (let y = b; y < H - b; y += 7) { const n = Math.min(7, H - b - y); c.drawImage(s, 0, b, b, n, 0, y, b, n); c.drawImage(s, w - b, b, b, n, W - b, y, b, n); } for (const [a, d, x, y] of [[0, 0, 0, 0], [w - b, 0, W - b, 0], [0, h - b, 0, H - b], [w - b, h - b, W - b, H - b]]) c.drawImage(s, a, d, b, b, x, y, b, b); for (const [r, k] of [[22, '#f0c878'], [20, corDe(e)], [13, '#f0c878'], [11, corDe(e)], [4, '#f0c878']]) for (let y = -r; y <= r; y++) ret(c, k, W / 2 - (r - Math.abs(y)), H / 2 + y, (r - Math.abs(y)) * 2, 1); })], chao: true };
  },
  // ---------- parede ----------
  janela_larga: pinte('janela', p => azul(p) && luzDe(p) < 146, 100, { sobe: 2 }), quadro_mar: () => ({ q: [telaDe(dados('quadrinho'), p => verde(p) ? [Math.round(p[0] * 0.5), Math.round(p[1] * 0.85), Math.min(255, p[1] + 40)] : p)], sobe: 11 }), quadro_serra: so('quadro', { sobe: 8 }),
  prateleira_vasos: () => ({ q: [quadro(64, 38, c => { caixa(c, '#b9753f', 0, 29, 64, 6); ret(c, '#dd9c5c', 1, 30, 62, 1); for (const x of [8, 52]) caixa(c, '#7a4630', x, 34, 4, 4); poe(c, 'm_flores', 4, 30); poe(c, 'm_cacto', 24, 30); poe(c, 'm_planta', 42, 30); })], sobe: 8 }),
  bandeirinhas: () => ({ q: quadros(8, 96, 26, (c, q) => { const cai = x => 2 + 8 * (1 - ((x - 48) / 48) ** 2); for (let x = 0; x < 96; x++) ret(c, '#7a5236', x, Math.round(cai(x)), 1, 1); for (let k = 0; k < 7; k++) { const x = 5 + k * 13, y = Math.round(cai(x + 4)) + 1, d = Math.sin(q / 8 * Math.PI * 2 + k) > 0.3 ? 1 : 0; for (let i = 0; i < 12; i++) { const m = Math.max(1, 10 - Math.round(i * 0.8)); ret(c, TINTA, x + (10 - m) / 2 - 1 + (i > 6 ? d : 0), y + i, m + 2, 1); if (i < 11) ret(c, ['#e2553d', '#ffc93c', '#4fa36a', '#4a90d9', '#ff8a3d', '#7fd3ea', '#f3a0c0'][k], x + (10 - m) / 2 + (i > 6 ? d : 0), y + i, m, 1); } } }), sobe: 14 }),
  // ---------- 0.24.0: as peças de cada sala ----------
  relogio: so('relogio', { sobe: 3 }), roda: so('x_roda'), maquina_costura: so('costura'), canoa_azul: so('canoa_azul'), rede_pesca: so('rede_pesca'), bau: so('bau'), cesto_fruta: so('cesto_fruta'), cesto_peixe: so('cesto_peixe'), bebedouro: so('bebedouro'), forja: so('forja'), bigorna: so('bigorna'), sucata: so('sucata'), minerio: so('minerio'), tear: so('tear'), comoda: so('comoda'), cristal_violeta: so('cristal_violeta'), cristal_ambar: so('cristal_ambar'), cristal_boreal: so('cristal_boreal'), cristal_lago: so('cristal_lago'), vaso_vitral: so('vaso_vitral'), gato_pedra: so('gato_pedra'), pote: so('pote'), vagonete: so('vagonete'), cristais_prisma: so('cristais_prisma'), ancora: so('ancora'),
  maquina: () => ({ q: quadros(8, A('x_maquina').width, A('x_maquina').height, (c, k) => c.drawImage(A(k % 8 === 5 ? 'x_maquina' : 'x_maquina1'), 0, 0)) }),
  tanque: () => ({ q: [tinta('bacia_torre', '#f0a83a', p => p[2] > 170 && p[1] > 150, 190)] }),
  tintas: () => { const V = ['#4a90d9', '#e2559a', '#ffc93c'].map(cor => { const s = telaDe(dados('pote')), c = s.getContext('2d'); bola(c, TINTA, 14, 4, 9, 3.4); bola(c, cor, 14, 4, 7.5, 2.4); return s; }), w = V[0].width, h = V[0].height; return { q: [quadro(w * 2 + 6, h + 10, c => { c.drawImage(V[0], 0, 0); c.drawImage(V[1], w + 4, 0); c.drawImage(V[2], (w >> 1) + 2, 10); })] }; },
  // ---------- novidades e festas ----------
  trono: so('trono'), estatua: so('estatua'), tenda: pinte('tenda', azul, 96), piano: so('piano'), lua: so('lua', { luz: [7, 8, 38] }), bau_ouro: so('bau_aberto'), arvore_mini: () => ({ q: quadros(6, 32, 56, (c, k) => { c.drawImage(A('arvore_mini'), 0, 0); [[12, 18], [21, 16], [20, 23], [16, 29], [21, 34], [16, 37], [29, 31], [6, 42]].forEach(([x, y], i) => { if ((i + Math.floor(k / 2)) % 3 === 0) ret(c, '#fff6c8', x, y, 2, 2); }); }) }),
  fliperama: () => ({ q: quadros(6, A('fliperama').width, A('fliperama').height, (c, k) => { c.drawImage(A('fliperama'), 0, 0); ret(c, '#6ff0a8', 10 + k * 1.6, 15 + (k % 2), 3, 3); ret(c, '#ffd24a', 20 - k * 1.4, 22, 2, 2); ret(c, '#ff7a9a', 13, 20 - (k % 3), 2, 2); }), luz: [7, 9, 24] }),
  banheira: () => { const s = telaDe(dados('banheira')); s.getContext('2d').clearRect(0, 0, s.width, 6); return { q: quadros(18, s.width, s.height, (c, k) => { c.drawImage(s, 0, 0); for (let i = 0; i < 3; i++) { const f = (k / 18 + i / 3) % 1, x = 16 + i * 13 + Math.sin(f * 6 + i) * 2, y = 14 - f * 13, r = f < 0.85 ? 2 : 1; bola(c, '#8fc4e8', x, y, r); ret(c, '#ffffff', Math.round(x - 1), Math.round(y - 1), 1, 1); } }) }; },
  luminaria_lua: so('luminaria_lua', { luz: [9, 9, 44] }), tapete_estrelas: so('tapete_estrelas', { chao: true }), globo_estrelas: so('globo_estrelas', { luz: [12, 12, 30] }),
  cesta_pascoa: so('cesta_pascoa'), abobora: () => ({ q: quadros(6, A('abobora').width, A('abobora').height, (c, k) => c.drawImage(k % 3 ? A('abobora') : telaDe(dados('abobora'), p => p[0] > 230 && p[1] > 190 ? [255, 246, 176] : p), 0, 0)), luz: [9, 10, 34] }),
  fogueirinha: () => ({ q: comFogo('fogueirinha', 11, 0, 15, 20, semLabareda(18, 9)), luz: [9, 7, 42] }),
};

// o botão Girar: os móveis que não têm desenho próprio para cada lado aparecem espelhados
function pronto(e, d) { const M = MOBILIA[e.tipo] || {}; return (e.g || 0) % 2 && !M.lados && !M.troca ? { ...d, q: d.q.map(espelha) } : d; }
export function criarMoveis() {
  const cache = new Map();
  // e: estrutura da sala · sala: id da sala · jog: progresso (a estante de troféus e o quadro de emblemas mudam com ele)
  return (e, sala, jog) => {
    const fn = DES[e.tipo]; if (!fn) return null;
    if (e.tipo === 'trofeus' || e.tipo === 'emblemas' || e.tipo === 'porta_galerias' || sala === 'vigilia') { const d = fn(e, sala, jog), k = e.tipo + d.chave; if (!cache.has(k)) cache.set(k, d); return cache.get(k); }
    const par = e.tipo === 'prateleira' || e.tipo === 'caixas' ? e.x % 2 : '', k = `${e.tipo}:${e.w}:${e.h}:${e.tipo === 'balcao' ? sala : par + (e.tipo === 'prateleira' ? sala : '')}:${e.g || 0}:${e.cor || 0}`; if (!cache.has(k)) cache.set(k, pronto(e, fn(e, sala, jog))); return cache.get(k);
  };
}
