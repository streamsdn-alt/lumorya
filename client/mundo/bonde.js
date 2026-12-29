// O Bonde de Luz (0.21.0): leva da cidade à Rua das Casas. Aqui ficam o desenho dele e a viagem curtinha que aparece no lugar da tela escura.
// Quem decide se a pessoa entra é a Sessao (entrarSala); isto é só a cena, e um toque pula.
import { arte, quadro } from './arte.js';
import { CHAO, OBJ, hash2 } from '../../engine/mundo.js';
import { REGIOES } from '../../content/regioes.js';
import { CORES_DA_PAREDE, CORES_DO_TELHADO } from '../../content/rua.js';
import { pose, PW, PH } from '../sprites/pessoas.js';
export const VIDRO_DO_BONDE = ['#ff5a5e', '#ff9d3c', '#ffd84a', '#5fdc7a', '#45c8f0', '#5b7cf5', '#b277f2'];
// medidas do desenho, em pontos (dois por pixel do mundo). O 2.5D usa as mesmas para montar o volume
export const MEDIDA = { w: 169, h: 99, corpo: [6, 22, 157, 71], teto: 22, parada: [152, 120], vidroDaParada: 24, plataforma: 93 };
export const bonde = () => arte('bonde')[0];
const JANELAS = [[7, 12], [28, 19], [49, 19], [101, 18], [122, 19], [150, 12]], junto = (o, dx, dy) => o.map(([x, y, w, h]) => [(x + dx) / 2, (y + dy) / 2, w / 2, h / 2]);
export const VIDROS3 = { bonde: junto([...JANELAS.map(([x, w]) => [x, 31, w, 28]), [30, 3, 110, 6], [0, 67, 6, 12], [163, 67, 6, 12], [77, 36, 16, 20]], 0, 0), parada: junto([[8, 4, 138, 19], [70, 30, 10, 12]], 0, 0) };
// no desenho simples os dois vão num só: o bonde atrás, a parada na frente
export const pecaDoBonde = () => { const [pw, ph] = MEDIDA.parada, W = MEDIDA.w, s = quadro(W, ph + 2, c => { c.drawImage(bonde(), 0, 4); c.drawImage(arte('parada')[0], (W - pw) / 2, 2); }); return { q: [s], bonde: true, eixo: W / 4, porta: [35, 20, 14, 36], semVao: true, janelas: junto(JANELAS.map(([x, w]) => [x, 35, w, 28]), 0, 0), clarao: [42, 30, 60, '255,214,130'], sombra: true }; };

export const PORTA3 = [74, 33, 22, 58];   // a porta no desenho do bonde
export const soOBonde = () => ({ q: [bonde()], bonde: true, soVagao: true, semVao: true, janelas: junto(JANELAS.map(([x, w]) => [x, 31, w, 28]), 0, 0), clarao: [42, 24, 60, '255,214,130'] });
export const trilhos = () => ({ q: [quadro(4, 4, c => { c.fillStyle = '#6b4636'; c.fillRect(0, 0, 4, 4); })], trilhos: true });

// ---------- o embarque (0.24.0) ----------
// k de 0 a 1: sobe a escada da parada, atravessa a plataforma e entra pela porta. pe: o pé da parada, em tiles. Devolve onde a pessoa está e a que altura (em pixels do mundo)
export function noEmbarque(k, pe) {
  const f = (a, b) => Math.max(0, Math.min(1, (k - a) / (b - a))), sobe = f(0.12, 0.42), anda = f(0.42, 0.94);
  return { y: (pe + 0.62 - 0.52 * f(0, 0.42) - 1.36 * anda) * 16, alto: 11.5 * Math.min(1, Math.ceil(sobe * 3) / 3 * 0.5 + sobe * 0.5) - 5 * f(0.8, 0.96), some: k > 0.95 };
}

// ---------- a viagem (0.24.0) ----------
// O bonde anda de verdade por um mapa só dele, com a mesma luz, as mesmas plantas e as mesmas casas do jogo: a saída da cidade, o campo, a ponte do lago, a mata e as primeiras casas da rua.
export const VIAGEM_DO_BONDE = 5.2, LINHA = { w: 124, h: 56, y: 33, de: 27, ate: 97 };   // segundos · tiles
const POR_ILHA = {}, C = n => CHAO.indexOf(n), O = n => OBJ.indexOf(n);
export function mapaDaViagem(ilha) {
  if (POR_ILHA[ilha]) return POR_ILHA[ilha]; const { w, h, y: L } = LINHA, n = w * h, r2 = ilha === 'ilha2', id = q => Math.max(0, REGIOES.findIndex(r => r.id === q)), S = r2 ? 60 : 0;
  const chao = new Uint8Array(n).fill(C('grama')), reg = new Uint8Array(n).fill(id(r2 ? 'vitral' : 'vila')), obj = new Uint8Array(n), solido = new Uint8Array(n), trilha = new Uint8Array(n), estruturas = [], cercados = [], i = (x, y) => y * w + x;
  const lago = (x, y) => { const a = 57 + Math.sin(y * 0.31) * 2.4 + Math.sin(y * 0.13 + 1) * 3, b = 70 + Math.sin(y * 0.27 + 2) * 2.2 + Math.sin(y * 0.11) * 3; return x > a && x < b; }, onda = (v, a) => Math.sin(v * 0.42 + a) * 2.2 + Math.sin(v * 1.1 + a * 2) * 1.1, mata = (x, y) => x > 73 + onda(y, 1) && x < 88 + onda(y, 4) && (Math.abs(y - L) > 4.4 + onda(x, 2) * 0.5);
  const bota = (tipo, x, y, a = 1, b = 1, o = {}) => { estruturas.push({ id: tipo + x + '_' + y, tipo, x, y, w: a, h: b, ...o }); for (let v = y - 1; v < y + b + 1; v++) for (let u = x - 1; u < x + a + 1; u++) if (u >= 0 && u < w) { obj[i(u, v)] = 0; if (v >= y && v < y + b && u >= x && u < x + a) solido[i(u, v)] = 1; } };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = i(x, y), r = hash2(x, y, 191 + S), longe = Math.abs(y - L), m = mata(x, y); if (lago(x, y)) { chao[k] = C(y >= L - 2 && y <= L ? 'ponte' : 'agua'); if (chao[k] === C('agua')) solido[k] = 1; continue; } if (longe < 3) continue;
    if (lago(x - 1, y) || lago(x + 1, y)) { if (r < 0.5) obj[k] = O('junco'); continue; }
    if (y === L + 4 && !m) { chao[k] = C('trilha'); continue; }
    if (m) { chao[k] = C(r2 ? 'grama_lilas' : 'grama_escura'); reg[k] = id(r2 ? 'ruinas' : 'bosque'); if (r < (longe > 5 ? 0.24 : 0.07) && (y < L || y > L + 9)) obj[k] = O(r2 ? 'coluna' : 'arvore_escura'); else if (r > 0.8) obj[k] = O(r2 ? 'flor' : 'cogumelo'); continue; }
    const flores = x > 38 && x < 58; if (r < (y < L - 15 ? 0.3 : flores ? 0.02 : 0.05) && (y < L - 9 || y > L + 10) && (x + y) % 2 === 0) obj[k] = O('arvore'); else if (r > (flores ? 0.86 - 0.3 * Math.max(0, Math.sin(x * 0.5 + y * 0.35) * Math.sin(y * 0.45 - x * 0.2)) : 0.94)) obj[k] = O('flor');
  }
  const casa = (x, y, k) => bota('casa_rua', x, y, 3, 3, { fora: { parede: Math.floor(hash2(x, 1, 7 + S) * CORES_DA_PAREDE.length), telhado: Math.floor(hash2(x, 2, 7 + S) * CORES_DO_TELHADO.length), jardim: [], tam: k % 3 === 1 ? 1 : 0 }, acesa: true });
  [[4, -8], [11, -7], [18, -9], [25, -7], [32, -9], [92, -8], [99, -7], [106, -9], [113, -7], [119, -8]].forEach(([x, d], k) => { casa(x, L + d, k); for (let y = L + d + 3; y < L - 2; y++) { chao[i(x + 1, y)] = C('trilha'); obj[i(x + 1, y)] = 0; } });
  for (const [x, d] of [[8, -4], [22, -4], [36, -4], [50, -4], [90, -4], [103, -4], [116, -4], [15, 3], [29, 3], [43, 3], [74, 3], [82, -4], [96, 3], [110, 3]]) bota('poste', x, L + d);
  bota('canteiro_flores', 14, L - 4, 3); bota('banco', 44, L - 4, 3); bota('arvore_poda', 28, L - 5, 2); bota('canteiro_redondo', 109, L - 4, 2); bota('arvore_poda', 95, L - 5, 2); bota('sebe', 19, L + 6, 3); bota('sebe', 105, L + 6, 3);
  for (const [sp, x, d, est] of [['fliku', 40, -3.2, 0], ['mofru', 47, -5, 1], ['zefiko', 49, 3.4, 0], ['nubru', 78, -3.6, 0], ['trizo', 86, -4.6, 1], ['fliku', 101, 3.2, 1]]) cercados.push([sp, x, L + d, est, false]);
  estruturas.push({ id: 'trilhos', tipo: 'trilhos', x: 0, y: L - 1, w, h: 1, chao: true }); const carro = { id: 'bonde_viagem', tipo: 'bonde_viagem', x: LINHA.de, y: L - 1, w: 5, h: 1, anda: true }; estruturas.push(carro);
  return POR_ILHA[ilha] = { id: 'viagem', sala: 'viagem', rua: true, viagem: true, carro, nome: '', w, h, chao, reg, obj, solido, trilha, estruturas, npcs: [], pontos: [], portas: [], usos: [], cercados, mascote: null, tuneis: [], saida: [0, 0], entrada: [0, 0], casas: [] };
}
// onde o bonde está: sai devagar, corre e freia. volta: da rua para a cidade, o mesmo caminho ao contrário
export function passoDoBonde(m, t, volta) {
  const k = Math.max(0, Math.min(1, t / VIAGEM_DO_BONDE)), q = k * k * (3 - 2 * k) * 0.55 + k * 0.45, u = volta ? 1 - q : q, x = LINHA.de + (LINHA.ate - LINHA.de) * u; m.carro.x = x; m.carro.sobe = Math.sin(t * 11) * 0.012; m.carro.vel = Math.sin(Math.PI * k) * 0.7 + 0.3; m.carro.volta = volta;
  return { x: (x + 2.5) * 16, y: (LINHA.y - 1.6) * 16 };
}
// quem está a bordo aparece na janela, e do teto sai uma fita com as sete cores
export function entidadesDoBonde(m, folha, passo, tempo, calmo) {
  const s = m.carro, pe = (s.y + s.h) * 16, X = s.x * 16 + 40 - MEDIDA.w / 4, topo = pe - MEDIDA.h / 2, f = s.volta ? 1 : -1, out = [];
  out.push({ y: pe + 3, desenha: (c, ox, oy) => { const [px, py, pw, ph] = [101, 31, 18, 28], dir = s.volta ? 1 : 2, y0 = 7; c.drawImage(pose(folha, passo, dir), passo * PW + (PW - pw) / 2 | 0, dir * PH + y0, pw, ph, X + ox + px / 2, topo + oy + py / 2 + 1, pw / 2, ph / 2); } });
  if (!calmo) out.push({ y: pe - 6, desenha: (c, ox, oy) => { c.globalCompositeOperation = 'lighter'; const x0 = X + ox + (f < 0 ? 14 : MEDIDA.w / 2 - 14); VIDRO_DO_BONDE.forEach((cor, i) => { for (let q = 0; q < 15; q++) { c.globalAlpha = (1 - q / 15) * 0.5 * s.vel; c.fillStyle = cor; c.fillRect(x0 + f * q * 7 - (f < 0 ? 7 : 0), topo + oy + 3 + i * 1.5 + Math.sin(tempo * 5 - q * 0.55) * q * 0.55, 7, 1.5); } }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } });
  return out;
}
