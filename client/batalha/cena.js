// Cena da batalha no canvas (vista lógica, pixel art): fundo da região em três camadas, tablados, criaturas, pilha, efeitos dos golpes, partículas e números.
import { spriteCriatura, spriteDe, medidaDaVista, ehEspecial, TAM } from '../sprites/criaturas.js';
import { efeitoVivo } from '../sprites/efeitos-vivos.js';
import { haloVivo } from '../mundo/brilho.js';
import { ARENA3 } from '../../content/cena.js';
import { BRILHO } from '../../content/luz.js';
import { escuridao } from '../../engine/jogador.js';
import { tamanhoDe } from '../../engine/unico.js';
import { desenharFundo, desenharFrente, vidaDaPintura, corDoTablado, FUNDO } from './fundo.js';
import { pinturaPronta, desenharPintura, encaixe, temPintura } from './pintura.js';
import { desenharFeixe, desenharLumeiro } from './captura.js';
import { desenharSombra, desenharNucleo, desenharAnel } from './sombra.js';
import { temArena, montarArena, olhar, pontoDaArena, luzDaArena, sombraDaArena, mostrarArena } from '../tres/arena3.js';
import { FX, CORES, passoEfeitos, desenharEfeitos, tremorAgora, zerarEfeitos, CONDICOES, desenharCondicao, desenharEscudo, desenharCansaco } from './efeitos.js';

// A: estado das animações. dx/dy = deslocamento, s = escala (0 some), sx/sy = estica e achata, pisca = tempo piscando, branco = tempo pintada de branco (o acerto)
// 1.16: rot = inclinação em radianos, em torno dos pés (o tranco do acerto, o tombo do desmaio) · alfa = opacidade · vulto = segundos deixando vultos para trás (o bote)
// cond = a condição que o corpo mostra (id de STATUS, ou nada) · escudo = protegido · fraca = vida baixa. Quem liga e desliga é o fluxo, evento por evento.
const novo = () => ({ dx: 0, dy: 0, s: 1, sx: 1, sy: 1, rot: 0, alfa: 1, pisca: 0, branco: 0, vulto: 0, rastro: [], luz: 0, cond: null, escudo: false, fraca: false, forma: 0, tam: 1, corForma: '#ffe07a' });
export const A = { meu: novo(), ini: novo(), luz: null, bola: null, sombra: 0, nucleo: 0, corNucleo: '#ffe07a', anel: null,   // luz: a captura em cena (captura.js) · bola: a luz de quem está entrando { x, y, cor }
  parts: [], nums: [], clarao: 0, evo: null, t: 0, cam: { z: 0, alvo: 0, x: 0, y: 0 } };   // cam (1.18): aproximação da câmera e para onde ela olha · luz = vira uma silhueta clara (entrada de lendário, captura) · evo: { sp, de, para, prismático, t } = evolução em cena · t = relógio da cena (para no acerto)
let evoTela = null;
// Área da cena que fica à vista, em pixels do jogo: deitado, a metade esquerda (o painel cobre a direita); em pé, o topo (o painel cobre embaixo).
// Quem decide é o jogo.js (ajustarCena), que sabe quanto de tela o painel precisa.
// x0: onde o palco começa (no computador o palco fica no meio da tela larga, e não esticado de ponta a ponta).
const Q = { w: 192, h: 216, x0: 0 };
export function ajustarCena(w, h, x0 = 0) { Q.w = w; Q.h = h; Q.x0 = x0; }
// As criaturas ficam em diagonal, a minha embaixo à esquerda. Em cena baixa a distância vertical entre elas encolhe para as duas caberem.
// Em cena alta (celular em pé, 1.12) o chão sobe um pouco e a distância cresce, para as duas não ficarem coladas no rodapé.
// Com o cenário pintado (2.0) os dois ficam em cima dos tablados da pintura.
let lugar = null;
export function cenario(id) { lugar = id && temPintura(id) ? id : null; seca = true; }
let seca = true, relevo = false; export const cenaTem3D = () => !!lugar && temArena();
export function posicoes() { if (lugar) { const e = encaixe(lugar, Q); if (relevo) { const p = q => { const o = pontoDaArena(q.x, q.y); return { x: Math.round(o.x), y: Math.round(o.y), fx: o.x - Math.round(o.x), fy: o.y - Math.round(o.y), k: o.k, x0: q.x, y0: q.y }; }; return { ini: p(e.ini), meu: p(e.meu), k: perto() }; } return { ini: e.ini, meu: e.meu, k: perto() }; } const y = Q.h - 40 - Math.round(Math.max(0, Q.h - 236) * 0.22), sep = Math.max(24, Math.min(Q.h > 236 ? 78 : 64, Q.h - 112)); return { ini: { x: Math.round(Q.x0 + Q.w * 0.72), y: y - sep }, meu: { x: Math.round(Q.x0 + Q.w * 0.26), y }, k: perto() }; }
const perto = () => Math.max(0.62, Math.min(1.25, Q.h / 245));   // cena alta (celular em pé): todos maiores; baixa (deitado, computador): um pouco menores

// 1.18: a câmera fica do lado do jogador: o minha criatura aparece maior que o do outro lado.
// Cada corpo cresce até caber na sua caixa (em pontos da tela), que aumenta um pouco a cada fase; assim as pequenas não somem e as grandes não saem da tela.
const PERTO_DA_CAMERA = { meu: { esc: 2.3, w: 100, h: 92 }, ini: { esc: 1.75, w: 78, h: 72 } };
const VISTA = { meu: 'E', ini: 'D' };   // elas se encaram: a minha de costas em diagonal, olhando para a do fundo; a do fundo de frente, olhando para a minha
function tamanhoNaCena(m, lado) { if (ehEspecial(m.sp)) return Math.min(0.96, (posicoes().ini.y - 8) / 117);   // o Guardião enche a cena
  const q = PERTO_DA_CAMERA[lado], b = medidaDaVista(m.sp, m.est, VISTA[lado]), k = (1 + 0.12 * m.est) * perto(); return Math.min(q.esc * Math.min(1, k), q.w * k / b.L, q.h * k / b.A) * tamanhoDe(m); }
// aproxima a câmera de um ponto (z = quanto; 0 volta) · tranco: um empurrão rápido no golpe forte. Com "reduzir animações" a câmera fica parada.
export function camera(z, x, y) { const k = A.cam; k.alvo = FX.calmo ? 0 : z; if (x != null) { k.x = x; k.y = y; } }
export function tranco(z, x, y) { if (FX.calmo) return; const k = A.cam; k.z = Math.max(k.z, z); k.x = x; k.y = y; }
export function resetCena() { Object.assign(A.meu, novo(), { s: 0 }); Object.assign(A.ini, novo(), { s: 0 }); A.luz = A.bola = A.anel = null; A.sombra = A.nucleo = 0; A.evo = null; A.parts.length = A.nums.length = 0; A.clarao = 0; A.cam = { z: 0, alvo: 0, x: 0, y: 0 }; zerarEfeitos(); }
export function estouro(x, y, cor, n, v = 60) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = v * (0.4 + Math.random()); A.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * 0.6, cor, vida: 0.35 + Math.random() * 0.4, t: 0 }); } }
// número que sobe da criatura. o.g = grande (golpe crítico) · o.rot = palavra curta por cima (CRÍTICO!, VANTAGEM, FRACO)
export function numero(x, y, txt, cor, o = {}) { A.nums.push({ x, y, txt, cor, t: 0, g: !!o.g, rot: o.rot || '', corRot: o.corRot || '#ffc93c' }); if (A.nums.length > 12) A.nums.shift(); }

function tablado(c, x, y, f, k = 1) {
  c.fillStyle = 'rgba(20,14,40,.16)'; for (let i = -4; i <= 4; i++) { const w = Math.round(37 * k * Math.sqrt(1 - (i / 5) ** 2)); c.fillRect(x - w, y + i * 2 + 1, w * 2, 2); }
  c.fillStyle = f[4]; for (let i = -4; i <= 4; i++) { const w = Math.round(34 * k * Math.sqrt(1 - (i / 5) ** 2)); c.fillRect(x - w, y + i * 2 - 2, w * 2, 2); }
  c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x - 24, y - 6, 48, 2);
}
// a criatura tingida de uma cor (o branco do acerto, o roxo do veneno, o azul do gelo), fora da tela, para a cor não vazar no fundo
let tintaTela = null;
function tingida(s, cor) {
  const cv = (tintaTela ||= Object.assign(document.createElement('canvas'), { width: TAM, height: TAM })), x = cv.getContext('2d');
  if (cv.width !== s.width || cv.height !== s.height) { cv.width = s.width; cv.height = s.height; }
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, cv.width, cv.height); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = cor; x.fillRect(0, 0, cv.width, cv.height);
  return cv;
}
// O contorno de um desenho, em pixels dele: a pilha do corpo, sete pontos do alto (de um lado ao outro) e seis dos lados (esquerda e direita, em três alturas).
// É onde os sinais das condições se apoiam: a chama lambe o alto do corpo, o cristal gruda nele, a gota escorre pelo lado. Calculado uma vez por desenho.
const contornos = new WeakMap();
function contorno(s) {
  let o = contornos.get(s); if (o) return o;
  const W = s.width, H = s.height, d = s.getContext('2d').getImageData(0, 0, W, H).data, cheio = (x, y) => d[(y * W + x) * 4 + 3] > 40; let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (cheio(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = W >> 2; x1 = W - (W >> 2); y0 = H >> 2; y1 = H - 5; }
  const topo = [], lados = [];
  for (let i = 0; i < 7; i++) { const x = Math.round(x0 + (x1 - x0) * (i + 0.5) / 7); let y = y0; while (y < y1 && !cheio(x, y)) y++; topo.push([x, Math.min(y, y0 + Math.round((y1 - y0) * 0.6))]); }
  for (const q of [0.3, 0.52, 0.74]) { const y = Math.round(y0 + (y1 - y0) * q); let a = x0, b = x1; while (a < b && !cheio(a, y)) a++; while (b > a && !cheio(b, y)) b--; lados.push([a, y], [b, y]); }
  contornos.set(s, o = { x0, x1, y0, y1, topo, lados }); return o;
}
// o mesmo contorno, na tela: x = meio dos pés, alto = onde o desenho começa, w e h = o tamanho com que ele é desenhado agora
function corpoNaTela(s, x, alto, w, h, espelha, chao) {
  const k = contorno(s), ex = w / s.width * (espelha ? -1 : 1), ey = h / s.height, T = ([px, py]) => [Math.round(x + (px + 0.5 - s.width / 2) * ex), Math.round(alto + py * ey)];
  const a = T([k.x0, k.y0])[0], b = T([k.x1, k.y1 + 1]);
  return { x: Math.round((a + b[0]) / 2), y0: T([k.x0, k.y0])[1], y1: b[1], esq: Math.min(a, b[0]), dir: Math.max(a, b[0]), topo: k.topo.map(T), lados: k.lados.map(T), chao, lado: espelha ? -1 : 1 };
}
// a forma acesa: um clarão da cor da luz atrás do corpo, o contorno aceso e brasas que sobem. a.forma vai de 0 (apagada) a 1
function auraAcesa(c, s, a, x, y, alto, w, h, espelha) {
  const f = a.forma, t = A.t, pulsa = FX.calmo ? 1 : 0.9 + 0.1 * Math.sin(t * 5), cy = y + alto + h * 0.55, r = Math.max(w, h) * 0.62 * (0.7 + 0.3 * f);
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, cy, r * 0.15, x, cy, r); g.addColorStop(0, a.corForma + 'b0'); g.addColorStop(0.55, a.corForma + '48'); g.addColorStop(1, a.corForma + '00'); c.globalAlpha = f * pulsa; c.fillStyle = g; c.fillRect(x - r, cy - r, r * 2, r * 2); c.restore();
  const o = tingida(s, a.corForma); c.save(); c.translate(x, y); if (a.rot) c.rotate(a.rot); if (espelha) c.scale(-1, 1); c.globalAlpha = f * 0.9 * a.alfa; for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, -1]]) c.drawImage(o, -w / 2 + i, alto + j, w, h); c.restore();
  if (FX.calmo) return; c.save(); for (let i = 0; i < 9; i++) { const v = (t * (0.5 + i % 3 * 0.14) + i * 0.37) % 1, px = x + Math.sin(i * 2.4 + t * 1.3) * w * 0.42, py = y - v * h * 1.05, k = v < 0.7 ? 2 : 1; c.globalAlpha = f * Math.min(1, v * 6) * (1 - v); c.fillStyle = i % 3 ? a.corForma : '#fff6d8'; c.fillRect(Math.round(px), Math.round(py), k, k); } c.restore();
}
// desenha a criatura com os pés no tablado, esticada ou achatada a partir dos pés, com o sinal da condição que ela tem
function criatura(c, m, p, a, espelha, dt, real) {
  const lado = espelha ? 'meu' : 'ini', vis = VISTA[lado], esc = tamanhoNaCena(m, lado) * (p.k || 1) * a.tam;
  const some = a.pisca > 0 && !FX.calmo && Math.floor(a.pisca * 16) % 2, acesa = a.branco > 0 && Math.ceil(a.branco / 0.09) % 2 === 1;   // 0,09 s = uma piscada; 0,27 s (crítico) = branco, normal, branco
  if (a.s > 0.05) { const lg = Math.round(15 * esc * a.s * Math.max(0.45, 1 + a.dy / 60)); c.fillStyle = `rgba(27,20,48,${(0.26 * a.alfa).toFixed(3)})`; for (let i = -4; i <= 4; i++) { const l = Math.round(lg * 1.12 * Math.sqrt(1 - (i / 4.6) ** 2)); c.fillRect(Math.round(p.x + a.dx) - l, p.y + i, l * 2, 1); } }   // a sombra no tablado encolhe quando a criatura pula
  if (a.vulto > 0) { a.vulto = Math.max(0, a.vulto - dt); if (dt > 0) { a.rastro.push([a.dx, a.dy]); if (a.rastro.length > 7) a.rastro.shift(); } } else if (a.rastro.length) a.rastro.length = 0;
  if (a.s > 0.05 && !some) {
    // 1.14: parada, a criatura respira (o corpo cresce e encolhe 1 pixel) e de tempos em tempos dá um pulinho com pouso achatado; cada lado no seu ritmo
    // 1.16: a condição muda o jeito de ficar parada — congelada não se mexe, dormindo respira fundo e devagar, atordoada balança; com pouca vida, ofega e fica um pouco caída
    const C = a.cond && a.s > 0.6 && a.alfa === 1 ? CONDICOES[a.cond] : null, dura = !!(C && C.parada), lenta = !!(C && C.lenta), caida = lenta || a.fraca;
    const quieta = a.s === 1 && a.sx === 1 && a.sy === 1 && !a.dx && !a.dy && !a.rot && m.hp > 0, fase = espelha ? 0 : 2.3, ciclo = (A.t + fase) % 5.6, livre = quieta && !C && !a.fraca;
    const pulo = livre && ciclo < 0.34 ? Math.round(Math.sin(ciclo / 0.34 * Math.PI) * 4) : 0, pouso = livre && ciclo >= 0.34 && ciclo < 0.46 ? 1 : 0;
    const resp = !quieta || dura || pulo || pouso ? 0 : lenta ? Math.round(Math.sin(A.t * 1.2 + fase) * 1.7) : a.fraca ? Math.round(Math.sin(A.t * 5.5 + fase) * 1.1) : Math.round(Math.sin(A.t * 2.2 + fase) * 0.8);
    const baixa = quieta && caida ? (lenta ? 3 : 2) : 0, bamba = quieta && C && C.bamba ? Math.round(Math.sin(A.t * (FX.calmo ? 2 : 4.6)) * 1.6) : 0;
    const s = spriteDe(m, dura || lenta ? 0 : Math.floor(A.t * 6 + (espelha ? 0 : 3)) & 7, null, vis), w = s.width * esc * a.s * a.sx + pouso * 2 - (pulo ? 1 : 0) + (baixa ? 2 : 0), h = s.height * esc * a.s * a.sy + resp - pouso * 2 + (pulo ? 1 : 0) - baixa;
    const x = Math.round(p.x + a.dx) + bamba, y = Math.round(p.y + a.dy) - pulo, alto = -h + 4 * esc * a.s * a.sy, img = a.luz > 0 ? tingida(s, `rgba(244,234,255,${Math.min(1, a.luz).toFixed(2)})`) : acesa ? tingida(s, `rgba(255,255,255,${FX.calmo ? 0.4 : 1})`) : C && C.tom ? tingida(s, C.tom) : s;
    const sinais = (C || a.escudo || a.fraca) && a.s > 0.6 && a.alfa === 1 && Math.abs(a.rot) < 0.5, b = sinais ? corpoNaTela(spriteCriatura(m.sp, m.est, m.shiny, 0, null, vis), x, y + alto, w, h, espelha, Math.round(p.y + a.dy)) : null;
    if (b && C) desenharCondicao(c, a.cond, b, A.t, false);
    for (let i = a.rastro.length - 3, n = 0; i >= 0 && n < 2; i -= 2, n++) { c.save(); c.globalAlpha = n ? 0.16 : 0.32; c.translate(Math.round(p.x + a.rastro[i][0]), Math.round(p.y + a.rastro[i][1])); if (espelha) c.scale(-1, 1); c.drawImage(s, -w / 2, alto, w, h); c.restore(); }   // os vultos do bote
    if (relevo && real) sombraDaArena(espelha ? 0 : 1, s, p.x0 + a.dx, p.y0 + Math.min(0, a.dy) * 0.15, w / (p.k || 1), h / (p.k || 1), 0.55 * a.alfa * Math.max(0, 1 - Math.abs(a.rot)) * (1 - 0.45 * escuridao(A.hora ?? 0.5)), espelha);
    if (a.forma > 0.02) auraAcesa(c, s, a, x, y, alto, w, h, espelha);
    c.save(); c.translate(x, y); if (a.rot) c.rotate(a.rot); if (espelha) c.scale(-1, 1); if (a.alfa < 1) c.globalAlpha = Math.max(0, a.alfa);
    c.drawImage(img, -w / 2, alto, w, h); c.restore();
    if (a.s === 1 && a.alfa === 1 && !a.rot && !(a.luz > 0) && !acesa && !ehEspecial(m.sp)) haloVivo(c, m, x, y, esc, vis, espelha, BRILHO.batalha * (BRILHO.dia + (BRILHO.noite - BRILHO.dia) * escuridao(A.hora ?? 0.5)));
    if (livre && a.alfa === 1 && !FX.calmo && !ehEspecial(m.sp)) efeitoVivo(c, m, x, y, A.t, esc, espelha ? 1 : -1, medidaDaVista(m.sp, m.est, vis), vis);   // 1.24: brasas, bolhas, faíscas… em volta de quem está bem
    if (b && C) desenharCondicao(c, a.cond, b, A.t, true);
    if (b && a.escudo) desenharEscudo(c, b, A.t);
    if (b && a.fraca && !C) desenharCansaco(c, b, A.t);
  }
  a.pisca = Math.max(0, a.pisca - dt); a.branco = Math.max(0, a.branco - real);
}
// dt = tempo do jogo neste quadro (zero numa foto congelada). No acerto a cena para por um instante: o relógio dela (A.t) não anda.
// a câmera do 2.5D: passeia devagar, acompanha quem ataca, chega perto no golpe forte e na captura
function cameraDaArena(vw, VH, B, real) {
  relevo = false; if (!lugar || !temArena()) return; const pin = pinturaPronta(lugar, Q, vw, VH, B.hora); if (!pin) return; montarArena(pin, Q, vw, VH); relevo = true;
  const q = FX.calmo, bote = (A.meu.dx + A.ini.dx) / 60, z = A.cam.z; olhar(q ? 0 : Math.sin(A.t * 0.33) * ARENA3.passeio + bote + (A.ini.s < 0.5 ? -0.7 : 0), q ? 0 : Math.sin(A.t * 0.21 + 1) * ARENA3.passeio * 0.6 - z * 1.6, q ? 0 : z * 2.4 + (A.luz ? 0.35 : 0) - (A.ini.s < 0.5 ? 0.6 : 0), real, seca); seca = false;
}
const rgb = h => { h = String(h); return h[0] === '#' ? [1, 3, 5].map(i => (parseInt(h.substr(i, 2), 16) / 255) ** 2.2) : [1, 0.9, 0.6]; };
// a luz dos golpes cai no chão e no fundo
function luzesDaArena(P) {
  const fora = (x, y) => [x - P.ini.x + P.ini.x0, y - P.ini.y + P.ini.y0];
  for (const e of FX.lista) { const k = Math.min(1, e.t / e.dur), C = CORES[e.tipo]; if (C) luzDaArena(...fora(e.de.x + (e.para.x - e.de.x) * k, e.de.y + (e.para.y - e.de.y) * k + 18), 78 + e.grau * 24, rgb(C[1] || C[0]), 1.5 + e.grau * 0.5); }
  for (const m of FX.marcas) if (m.tipo === 'impacto' || m.tipo === 'golpe' || m.tipo === 'pilar' || m.tipo === 'carga') { const C = CORES[m.elem] || m.cores; luzDaArena(...fora(m.x, m.y + 20), m.tipo === 'carga' ? 60 : 120, rgb(C[1] || C[0]), (m.tipo === 'carga' ? 0.9 : 2.2) * (1 - m.t / m.dur)); }
  if (A.luz) luzDaArena(P.ini.x0, P.ini.y0, 110, [1, 0.86, 0.5], 1.5 + FX.escuro * 1.5); if (A.bola) luzDaArena(...fora(A.bola.x, A.bola.y + 16), 70, rgb(A.bola.cor), 1.8); if (A.nucleo) luzDaArena(P.ini.x0, P.ini.y0, 90, rgb(A.corNucleo), A.nucleo);
}
export function desenharCena(c, vw, VH, B, tempo, real) {
  const f = FUNDO[B.regiao] || FUNDO.campo, id = FUNDO[B.regiao] ? B.regiao : 'campo', P = (cameraDaArena(vw, VH, B, real), posicoes()), hz = P.ini.y - 16;
  if (id === 'galeria' || id === 'salao' || id === 'torre') B.hora = 0.5;   // debaixo da terra não há dia nem noite: vale a luz da pintura
  A.hora = B.hora; const dt = FX.pare > 0 ? 0 : real; A.t += dt; passoEfeitos(dt, real);
  const [tx, ty] = tremorAgora(tempo);
  if (relevo) c.clearRect(-20, -20, vw + 40, VH + 40);
  const pintada = relevo || lugar && desenharPintura(c, id, Q, vw, VH, B.hora);
  if (!pintada && (tx || ty)) { c.fillStyle = f[3]; c.fillRect(0, hz, vw, VH - hz); desenharFundo(c, vw, VH, id, hz, Q.h, A.t, B.hora, 0, FX.calmo); }   // a borda que o tremor descobre: o mesmo fundo, parado, por baixo (1.16: o tremor do golpe forte é maior)
  const cam = A.cam; cam.z += (cam.alvo - cam.z) * Math.min(1, real * 7); if (Math.abs(cam.z) < 0.002) cam.z = 0;
  c.save(); c.translate(tx, ty); if (cam.z) { c.translate(cam.x, cam.y); c.scale(1 + cam.z, 1 + cam.z); c.translate(-cam.x, -cam.y); }
  const pan = FX.calmo ? 0 : Math.sin(A.t * 0.28) * 5 + (A.meu.dx + A.ini.dx) * 0.05;   // a câmera passeia devagar: cada camada anda conforme a distância
  if (pintada) { if (!relevo) desenharPintura(c, id, Q, vw, VH, B.hora); vidaDaPintura(c, vw, id, P.ini.y - 30, A.t, B.hora, FX.calmo); }
  else desenharFundo(c, vw, VH, id, hz, Q.h, A.t, B.hora, pan, FX.calmo);
  const chao = [0, 0, 0, 0, corDoTablado(id, B.hora)]; if (!pintada) { tablado(c, P.ini.x, P.ini.y, chao); tablado(c, P.meu.x, P.meu.y, chao, 1.22); }
  if (A.sombra) desenharSombra(c, P.ini, A.sombra, A.t, P.k, false);
  c.save(); if (relevo) c.translate(P.ini.fx, P.ini.fy); criatura(c, B.s.lados[1].time[B.s.lados[1].ativo], P.ini, A.ini, false, dt, real); c.restore();
  c.save(); if (relevo) c.translate(P.meu.fx, P.meu.fy); if (!A.evo) criatura(c, B.s.lados[0].time[B.s.lados[0].ativo], P.meu, A.meu, true, dt, real); c.restore();
  if (relevo) { luzesDaArena(P); mostrarArena({ zoom: [cam.x, cam.y, cam.z], treme: [tx, ty], tempo: A.t, foco: Math.min(1.6, cam.z * 9), nuvem: ['galeria', 'salao', 'torre', 'vulcao'].includes(id) || FX.calmo ? 0 : 1 - escuridao(B.hora ?? 0.5) }); }
  desenharFrente(c, vw, Q.x0 > 0 ? VH : Q.h, id, A.t, B.hora, pan, FX.calmo, pintada);
  if (FX.escuro > 0.01) { c.fillStyle = `rgba(12,8,28,${FX.escuro.toFixed(3)})`; c.fillRect(-8, -8, vw + 16, VH + 16); }   // a tensão da captura: a tela escurece e só o feixe fica claro
  if (A.anel) desenharAnel(c, P.ini, A.anel, A.t, P.k);
  if (A.luz) { desenharFeixe(c, A.luz, P, A.t); if (A.ini.s > 0.05 && FX.escuro > 0.05) { c.save(); c.globalAlpha = 0.75; criatura(c, B.s.lados[1].time[B.s.lados[1].ativo], P.ini, A.ini, false, 0, 0); c.restore(); } desenharLumeiro(c, A.luz, P, A.t); }
  if (A.sombra) desenharSombra(c, P.ini, A.sombra, A.t, P.k, true); if (A.nucleo) desenharNucleo(c, { x: P.ini.x + A.ini.dx, y: P.ini.y + A.ini.dy }, A.nucleo, A.t, P.k, A.corNucleo);
  if (A.bola) { const { x, y, cor } = A.bola, g = c.createRadialGradient(x, y, 1, x, y, 17); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, cor); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - 17, y - 17, 34, 34); c.restore(); c.fillStyle = '#ffffff'; c.fillRect(Math.round(x) - 3, Math.round(y) - 4, 6, 8); c.fillRect(Math.round(x) - 4, Math.round(y) - 3, 8, 6); }
  desenharEfeitos(c, A.t);
  for (let i = A.parts.length - 1; i >= 0; i--) { const p = A.parts[i]; p.t += dt; if (p.t > p.vida) { A.parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; c.fillStyle = p.cor; c.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
  c.textAlign = 'center';
  const escreve = (txt, x, y, cor) => { c.fillStyle = '#1b1430'; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1]]) c.fillText(txt, x + ox, y + oy); c.fillStyle = cor; c.fillText(txt, x, y); };
  for (let i = A.nums.length - 1; i >= 0; i--) {   // números de dano e de cura: nascem com um pulo, sobem e somem
    const n = A.nums[i]; n.t += dt; const dura = n.g ? 1.15 : 0.95; if (n.t > dura) { A.nums.splice(i, 1); continue; }
    const k = Math.min(1, n.t * 3.2), y = Math.round(n.y - (n.g ? 24 : 18) * (1 - (1 - k) * (1 - k)) - Math.sin(Math.min(1, n.t * 5) * 3.1416) * 3), tam = (n.g ? 17 : 12) + (n.t < 0.12 ? 3 : 0);
    c.globalAlpha = n.t > dura - 0.2 ? Math.max(0, (dura - n.t) / 0.2) : 1; c.font = `bold ${tam}px ui-rounded, "Trebuchet MS", sans-serif`; escreve(n.txt, Math.round(n.x), y, n.cor);
    if (n.rot) { c.font = 'bold 8px ui-rounded, "Trebuchet MS", sans-serif'; escreve(n.rot, Math.round(n.x), y - tam + 1, n.corRot); }
    c.globalAlpha = 1;
  }
  if (A.evo) {   // evolução: a forma antiga pisca cada vez mais rápido com a silhueta da nova, até o clarão revelar a forma nova
    const e = A.evo; e.t += dt; const k = Math.min(1, e.t / 2.4), cx = Math.round(Q.w * 0.5), cy = Math.max(84, Q.h - 66);
    c.fillStyle = `rgba(27,20,48,${0.72 * Math.min(1, e.t * 3)})`; c.fillRect(0, 0, vw, VH);
    for (let i = 0; i < 12; i++) { const a = i * 0.5236 + tempo * 1.5, r = 30 + 26 * k + Math.sin(tempo * 6 + i) * 4; c.fillStyle = i % 2 ? '#ffc93c' : '#fff3d6'; c.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy - 30 + Math.sin(a) * r * 0.6), 2, 2); }
    const nova = k >= 1 || Math.floor(e.t * (3 + k * 22)) % 2 === 1, s = spriteCriatura(e.sp, nova ? e.para : e.de, e.shiny, Math.floor(A.t * 6) & 7), esc = 1.25 + 0.15 * Math.sin(tempo * 9) * (1 - k);
    const t = (evoTela ||= Object.assign(document.createElement('canvas'), { width: TAM, height: TAM })), tc = t.getContext('2d');   // sprite clareado fora da tela, para o branco não vazar no fundo
    tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, TAM, TAM); tc.drawImage(s, 0, 0);
    if (k < 1) { tc.globalCompositeOperation = 'source-atop'; tc.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * k})`; tc.fillRect(0, 0, TAM, TAM); }
    c.save(); c.translate(cx, cy); c.scale(-esc, esc); c.drawImage(t, -32, -60); c.restore();
    if (k >= 1 && !e.feito) { e.feito = true; A.clarao = FX.calmo ? 0.3 : 1.2; estouro(cx, cy - 30, '#ffc93c', 30, 110); estouro(cx, cy - 30, '#ffffff', 16, 70); }
  }
  c.restore();
  const cl = Math.max(A.clarao, FX.clarao); if (cl > 0) { c.fillStyle = `rgba(255,255,255,${Math.min(FX.calmo ? 0.25 : 1, cl).toFixed(3)})`; c.fillRect(0, 0, vw, VH); A.clarao = Math.max(0, A.clarao - real * 2.5); }   // clarões: com "reduzir tremor e flashes" ficam fracos
}
