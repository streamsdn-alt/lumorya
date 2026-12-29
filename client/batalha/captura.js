// A captura do Lumorya: o personagem do jogador entra em cena e aponta a Lumbra para a criatura. Nada é jogado.
// O feixe sai na cor da pilha escolhida e puxa: a cada puxão ela vai virando luz e chega mais perto. Se vier, corre pelo feixe até a lente; se não, a luz falha e ela volta.
// Só desenho: a chance e o resultado vêm da Sessao.
import { feixe } from '../mundo/feixe.js';
import { FX } from './efeitos.js';
import { J } from '../jogo.js';
import { ELEMENTOS } from '../../content/regras.js';
import { dados, telaDe } from '../mundo/arte.js';
import { folhaPessoa, pose, PW, PH } from '../sprites/pessoas.js';
import { quadroLanterna, lenteDaPose, POSE } from '../sprites/lumeiro.js';

// [claro, cor, forte] de cada pilha: visor, lente e feixe
export const COR_DA_PILHA = { comum: ['#ffe3c8', '#ff9147', '#b9521f'], arcana: ['#ffffff', '#c4dcff', '#7c98c6'], soberana: ['#fffbe0', '#ffd23e', '#d99512'] };
// cada visual tem o seu desenho: +0, +5, +10, +15 e +20
export const visualDaLumbra = nivel => ((nivel || 0) >= 20 ? '20' : (nivel || 0) >= 15 ? '15' : (nivel || 0) >= 10 ? '10' : (nivel || 0) >= 5 ? '5' : '');
const suave = q => q * q * (3 - 2 * q), hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), telas = new Map();
// a lanterna com o visor na cor da pilha. barras: 0 a 4 acesas; icone = a versão inclinada dos botões
// +15 e +20 são a lanterna do +10 com outro corpo: violeta escuro e, no fim, pérola. Os frisos de ouro e o visor ficam.
const CORPO = { 15: q => [40 + q * 150, 18 + q * 78, 72 + q * 170], 20: q => [150 + q * 105, 142 + q * 108, 168 + q * 87] };
// quem tem Afinidade vê os frisos na cor da sua luz
function corpoDe(p, v, af) { const c = CORPO[v]; if (af && p[0] - p[2] > 40) { const l = (p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11) / 165; return af.map(q => Math.min(255, Math.round(q * l))); } if (!c || p[0] - p[2] > 40) return p; const l = (p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11) / 255; return v === '20' && l < 0.07 ? p : c(Math.min(1, l * 2.2)).map(Math.round); }
export function telaDaLumbra(nivel, tipo, barras = 4, icone = false) {
  const v = visualDaLumbra(nivel), nome = (icone ? 'i_lumbra' : 'lumbra') + (CORPO[v] ? '10' : v), luz = J.jogador && ELEMENTOS[J.jogador.afinidade], af = luz && hex(luz.cor), k = [nome, v, af, tipo, barras].join(); let cv = telas.get(k); if (cv) return cv;
  const [claro, cor] = (COR_DA_PILHA[tipo] || COR_DA_PILHA.comum).map(hex), D = dados(nome), ciano = p => p[2] > 150 && p[1] > 130 && p[0] < 130 && p[2] - p[0] > 80;
  cv = telaDe(D, (p, x) => {
    if (!ciano(p)) return corpoDe(p, v, af); const lente = icone ? false : x > D.w * 0.85, b = Math.floor((x / D.w - 0.4) / 0.05), aceso = icone || (lente ? barras > 0 : b < barras), f = p[0] > 60 ? claro : cor;
    return aceso ? (lente ? claro : f) : [38, 34, 48];
  }); telas.set(k, cv); return cv;
}

// o personagem numa das quatro poses, com a lanterna na cor da pilha
function telaDaPose(k) {
  const n = ['pose', JSON.stringify(k.visual), k.pose, k.tipo, k.barras, visualDaLumbra(k.nivel)].join(); let cv = telas.get(n); if (cv) return cv; const [claro, cor] = COR_DA_PILHA[k.tipo].map(hex);
  cv = Object.assign(document.createElement('canvas'), { width: PW, height: PH }); cv.getContext('2d').putImageData(new ImageData(quadroLanterna(k.visual, k.pose, { claro, cor, barras: k.barras, anel: k.nivel >= 20 ? [255, 244, 252] : k.nivel >= 15 ? [186, 120, 255] : k.nivel >= 10 ? [255, 210, 62] : k.nivel >= 5 ? [236, 240, 248] : null }), PW, PH), 0, 0);
  if (telas.size > 90) for (const q of telas.keys()) if (q.startsWith('pose')) telas.delete(q); telas.set(n, cv); return cv;
}

// ---------- o estado da cena ----------
// pose: qual das quatro (lumeiro.js) · entra: 0 a 1, o personagem chega · luz: 0 a 1, a força do feixe · barras: carga no visor · puxa: 0 a 1, a tensão do puxão · guarda: 0 a 1, a luz que entrou na lente
export const novaLuz = (tipo, nivel, visual) => ({ tipo, nivel, visual, pose: POSE.ERGUE, entra: 0, luz: 0, barras: 0, puxa: 0, guarda: 0, falha: 0, treme: 0, brilho: 0 });
const ESC = 1.76;   // o personagem do lado da câmera, do tamanho das criaturas
function pontos(k, P) {
  const F = (P.k || 1) * ESC, x = P.meu.x + 12 - (1 - suave(k.entra)) * 90, y = P.meu.y + 6, bx = P.ini.x, by = P.ini.y - 32, [lx, ly] = lenteDaPose(k.pose, k.visual.corpo), lente = [x + lx * F, y + ly * F];
  return { F, x, y, a: Math.atan2(by - lente[1], bx - lente[0]), lente, bx, by };
}
export const lenteDe = (k, P) => pontos(k, P).lente;

// ---------- os tempos ----------
// o personagem entra, põe a pilha (as barras acendem uma a uma) e liga o feixe
export async function apontar(k, P, anima, A, camera, tocar) {
  A.meu.volta = null; const dx0 = A.meu.dx; await anima(300, q => { k.entra = q; A.meu.dx = dx0 - 34 * suave(q); A.meu.alfa = 1 - 0.55 * q; });
  for (let i = 1; i <= 4; i++) { k.barras = i; tocar('lanterna_carga', { tom: 0.8 + i * 0.14, fixo: true }); await anima(80, () => {}); }
  await anima(110, () => {}); k.pose = POSE.APONTA; tocar('lanterna_liga', { fixo: true }); camera(0.1, (P.ini.x + P.meu.x) / 2, P.ini.y); A.clarao = Math.max(A.clarao, FX.calmo ? 0.08 : 0.3);
  await anima(260, q => { k.luz = suave(q); A.ini.luz = 0.42 * q; });
}
// um puxão: a criatura vem um pouco, resiste e volta quase tudo. n = 0, 1, 2
export async function puxao(k, P, anima, A, n) {
  const L = lenteDe(k, P), vx = L[0] - P.ini.x, vy = L[1] - P.ini.y + 20, f = 0.12 + 0.06 * n, z = 0.42 + 0.17 * n;
  await anima(420, q => {
    const o = q < 0.45 ? suave(q / 0.45) : 1 - 0.55 * suave((q - 0.45) / 0.55), t = FX.calmo ? 0 : Math.sin(q * 60) * 1.4 * (1 + n * 0.5) * o; k.puxa = o; k.treme = t * 0.6; k.pose = o > 0.35 ? POSE.PUXA : POSE.APONTA;
    A.ini.dx = vx * f * o + t; A.ini.dy = vy * f * o; A.ini.sx = 1 + 0.1 * o; A.ini.sy = 1 - 0.07 * o; A.ini.luz = z + 0.17 * o; k.brilho = o;
  }); k.treme = 0; k.pose = POSE.APONTA;
}
// ela veio: vira luz e corre pelo feixe até a lente, que acende inteira
export async function voltou(k, P, anima, A, tocar, estouro) {
  k.pose = POSE.PUXA;   const L = lenteDe(k, P), x0 = A.ini.dx, y0 = A.ini.dy, vx = L[0] - P.ini.x, vy = L[1] - P.ini.y, [claro, cor] = COR_DA_PILHA[k.tipo]; A.ini.luz = 1; k.fio = []; tocar('lanterna_puxa', { fixo: true });
  await anima(620, q => { const s = q * q * (2.2 - 1.2 * q); A.ini.luz = 1; A.ini.dx = x0 + (vx - x0) * s; A.ini.dy = y0 + (vy - y0) * s - Math.sin(q * Math.PI) * 10; A.ini.s = Math.max(0.05, 1 - s * 0.96); A.ini.sx = 1 - 0.3 * Math.sin(q * Math.PI); k.puxa = 1; k.fio.push([P.ini.x + A.ini.dx, P.ini.y + A.ini.dy - 22 * A.ini.s]); if (k.fio.length > 16) k.fio.shift(); });
  A.ini.s = 0; Object.assign(A.ini, { dx: 0, dy: 0, sx: 1, sy: 1, luz: 0 }); k.fio = null; k.guarda = 1; A.clarao = FX.calmo ? 0.15 : 0.55; estouro(L[0], L[1], claro, 14, 80); estouro(L[0], L[1], cor, 14, 60);
  k.pose = POSE.FESTEJA;
  await anima(560, q => { k.luz = 0; k.guarda = 1 + Math.sin(q * Math.PI) * 0.6; });
}
// ela se soltou: a luz falha, as barras apagam e a criatura volta ao lugar com um pulo
export async function soltouSe(k, P, anima, A, tocar) {
  tocar('lanterna_apaga', { fixo: true }); const x0 = A.ini.dx, y0 = A.ini.dy;
  await anima(300, q => { k.luz = FX.calmo ? 1 - q : Math.floor(q * 11) % 2 ? 0.75 * (1 - q) : 0.12; k.barras = Math.max(0, 4 - Math.floor(q * 5)); k.puxa = 0; A.ini.luz = 0.5 * (1 - q); A.ini.dx = x0 * (1 - q); A.ini.dy = y0 * (1 - q) - Math.sin(q * Math.PI) * 14; A.ini.sx = 1; A.ini.sy = 1; });
  k.luz = 0; k.barras = 0; k.falha = 1; k.pose = POSE.ERGUE; Object.assign(A.ini, { dx: 0, dy: 0, luz: 0, sx: 1, sy: 1 });
}
// o personagem sai e a criatura dele volta para o lugar
export async function guardar(k, anima, A) { await anima(240, q => { k.entra = 1 - q; A.meu.dx = -34 * (1 - suave(q)); A.meu.alfa = 0.45 + 0.55 * q; }); A.meu.dx = 0; A.meu.alfa = 1; }

// ---------- o desenho ----------
const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a.toFixed(3)})`; };
// o feixe: vai atrás do personagem e na frente da criatura, somando luz
export function desenharFeixe(c, k, P, t) {
  if (!k || !(k.luz > 0.01)) return; const { lente: [lx, ly], a } = pontos(k, P), [claro, cor, forte] = COR_DA_PILHA[k.tipo], bx = P.ini.x, by = P.ini.y - 32, d = Math.hypot(bx - lx, by - ly), ouro = k.tipo === 'soberana', prata = k.tipo === 'arcana', r = (ouro ? 58 : prata ? 52 : 47) * (1 - 0.18 * k.puxa), pulsa = 1 + (FX.calmo ? 0 : 0.05 * Math.sin(t * (k.tipo === 'comum' ? 23 : 9)));
  c.save(); c.translate(lx, ly); c.rotate(a); { const g = c.createLinearGradient(0, 0, d + r, 0); g.addColorStop(0, rgba(cor, 0.5 * k.luz)); g.addColorStop(0.8, rgba(cor, 0.34 * k.luz)); g.addColorStop(1, rgba(cor, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(0, -3); c.lineTo(d + r, -r); c.lineTo(d + r, r); c.lineTo(0, 3); c.fill(); }   // a cor da pilha por baixo: sobre a grama a luz não fica verde
  c.globalCompositeOperation = 'lighter';
  for (const [l, f] of [[1, 0.3], [0.66, 0.34], [0.34, 0.4]]) {   // três cones, um dentro do outro
    const g = c.createLinearGradient(0, 0, d + r, 0); g.addColorStop(0, rgba(claro, f * 1.5 * k.luz)); g.addColorStop(0.75, rgba(cor, f * k.luz * pulsa)); g.addColorStop(1, rgba(cor, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(0, -3 * l); c.lineTo(d + r, -r * l * pulsa); c.lineTo(d + r, r * l * pulsa); c.lineTo(0, 3 * l); c.fill();
  }
  feixe(c, 0, 0, 0, (d + r) * 1.05, r * 2.3, hex(claro), 0.26 * k.luz, t, { boca: 0.07, poeira: 0, calmo: FX.calmo });   // névoa que anda dentro da luz
  c.globalCompositeOperation = 'lighter';
  // a mancha de luz em volta da criatura
  const h = c.createRadialGradient(d, 0, 2, d, 0, r * 1.15); h.addColorStop(0, rgba(claro, 0.5 * k.luz)); h.addColorStop(0.6, rgba(cor, 0.26 * k.luz)); h.addColorStop(1, rgba(cor, 0)); c.fillStyle = h; c.fillRect(d - r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
  c.globalCompositeOperation = 'source-over';
  // grãos de luz que voltam da criatura para a lente: é o puxar
  const n = FX.calmo ? 10 : ouro ? 34 : 24; for (let i = 0; i < n; i++) { const q = 1 - (t * (0.7 + k.puxa * 1.5) + i * 0.618) % 1, e = ((i * 0.37) % 1 - 0.5) * 2 * r * 0.8 * q, s = i % 4 === 0 ? 3 : 2; c.globalAlpha = k.luz * Math.min(1, q * 4, (1 - q) * 5); c.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? claro : cor; c.fillRect(Math.round(d * q), Math.round(e), s, s); }
  c.globalAlpha = k.luz;
  if (prata) for (let i = 0; i < 4; i++) { const q = 1 - (t * (0.45 + k.puxa) + i / 4) % 1, w = r * q * 0.86; c.globalAlpha = k.luz * 0.8 * Math.min(1, (1 - q) * 4); c.fillStyle = i % 2 ? '#ffffff' : cor; for (let j = -10; j <= 10; j++) { const y = j / 10; c.fillRect(Math.round(d * q + Math.sqrt(1 - y * y) * w * 0.3), Math.round(y * w), 2, 2); } }   // prata: anéis que correm pelo feixe
  c.restore();
  if (ouro) { c.save(); c.globalAlpha = k.luz * 0.9; for (let i = 0; i < 12; i++) { const g = i * 0.5236 + t * (FX.calmo ? 0.3 : 1.1), r0 = 40 + Math.sin(t * 6 + i * 2) * 2, x = i % 2 ? 7 : 12; for (let j = 0; j < x; j += 2) { c.fillStyle = j < 4 ? '#fffbe0' : i % 2 ? forte : cor; c.fillRect(Math.round(bx + Math.cos(g) * (r0 + j)), Math.round(by + Math.sin(g) * (r0 + j) * 0.8), 2, 2); } } c.restore(); }   // ouro: um sol gira em volta dela
  if (k.fio) for (let i = 0; i < k.fio.length; i++) { const [x, y] = k.fio[i], s = 2 + Math.round(i / k.fio.length * 7); c.globalAlpha = i / k.fio.length; c.fillStyle = i % 2 ? '#ffffff' : claro; c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); } c.globalAlpha = 1;
}
// o personagem, de costas para a câmera: entra andando e depois troca de pose
export function desenharLumeiro(c, k, P, t) {
  if (!k || !(k.entra > 0)) return; const { F, x, y, lente } = pontos(k, P), w = Math.round(PW * F), h = Math.round(PH * F), px = Math.round(x + (k.treme || 0) - w / 2), py = Math.round(y - 62 * F), [claro, cor] = COR_DA_PILHA[k.tipo];
  c.save(); c.imageSmoothingEnabled = false; c.fillStyle = 'rgba(27,20,48,.28)'; for (let i = -4; i <= 4; i++) { const l = Math.round(12 * F * Math.sqrt(1 - (i / 4.6) ** 2)); c.fillRect(Math.round(x) - l, Math.round(y) + i, l * 2, 1); }
  if (k.entra < 1) c.drawImage(pose(folhaPessoa(k.visual), Math.floor(k.entra * 7) % 8, 7), (Math.floor(k.entra * 7) % 8) * PW, 7 * PH, PW, PH, px, py, w, h);
  else {
    c.drawImage(telaDaPose(k), px, py, w, h); const f = Math.max(k.luz, k.guarda > 0 ? k.guarda * 0.8 : 0);
    if (f > 0.02) { c.globalCompositeOperation = 'lighter'; const [lx, ly] = lente, r = 6 + 7 * f, g = c.createRadialGradient(lx, ly, 1, lx, ly, r); g.addColorStop(0, rgba('#ffffff', Math.min(1, 0.9 * f))); g.addColorStop(0.4, rgba(claro, 0.6 * Math.min(1, f))); g.addColorStop(1, rgba(cor, 0)); c.fillStyle = g; c.fillRect(lx - r, ly - r, r * 2, r * 2); }
  }
  c.restore();
}
