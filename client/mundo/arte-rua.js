// Desenhos da Rua das Casas (1.22): a casa pintada de cada um, enfeites de quintal, cercado, correio, acampamento, mural e o portal na Cidade.
// Mesmo contrato de construcoes.js: { q: quadros, porta, janelas, fumaca, luz, frente, sombra }.
import { cercadoFechado } from './cercado.js';
import { arte, larg, alto, quadro, quadros, giraEm } from './arte.js';
import { fogueira } from './moveis.js';
let PAS = null; const CABECA = () => PAS ||= quadro(30, 28, c => c.drawImage(arte('catavento')[0], 0, 0));
// a caixa de correio com carta: a mesma, com um envelope que aparece por cima
function cheio() { const s = arte('correio')[0], cv = Object.assign(document.createElement('canvas'), { width: s.width, height: s.height + 10, lw: larg(s), lh: alto(s) + 5 }), c = cv.getContext('2d'); c.drawImage(s, 0, 10); c.fillStyle = '#2a1c33'; c.fillRect(3, 0, 19, 13); c.fillStyle = '#fff6dc'; c.fillRect(4, 1, 17, 11); c.fillStyle = '#e23d2f'; for (let k = 0; k < 6; k++) { c.fillRect(4 + k, 1 + k, 2, 1); c.fillRect(19 - k, 1 + k, 2, 1); } return cv; }
const solto = (n, o) => ({ q: arte(n), ...o });
// a água dos enfeites tem uns reflexos que andam
const agua = (n, x, y, w) => ({ q: quadros(12, arte(n)[0].width, arte(n)[0].height, (c, k) => { c.drawImage(arte(n)[0], 0, 0); c.fillStyle = '#e6f8ff'; for (let i = 0; i < 2; i++) { const f = (k / 12 + i / 2) % 1; c.fillRect(Math.round(x + f * (w - 5)), y + i * 3, f > 0.8 || f < 0.1 ? 2 : 5, 1); } }) });
export const DO_JARDIM = {
  roseira: solto('roseira'), girassol: solto('girassol'), arbusto_bola: solto('vaso_bola'), banquinho: solto('banco'), lanterna: solto('lanterna', { janelas: [[3, 6, 5, 7]] }), gnomo: solto('gnomo'),
  catavento: { q: quadros(8, 34, 56, (c, k) => { const s = arte('catavento')[0]; c.drawImage(s, 11, 28, 7, 23, 13, 33, 7, 23); c.fillStyle = '#8a5a3c'; c.fillRect(15, 16, 3, 18); giraEm(c, CABECA(), 17, 17, 15, 16, k * Math.PI / 16); }) },
  bebedouro: agua('bebedouro', 6, 7, 20), laguinho: agua('laguinho', 18, 13, 18), estatua_pata: solto('estatua_pata'),
};
export function arteDaRua() {
  const { fundo, frente } = cercadoFechado(108, 104), lg = c => Object.assign(c, { lw: 54, lh: 52 }), cerca = { q: [lg(fundo)], frente: lg(frente), fundo: true, cercado: true };   // 2.0: fechado dos quatro lados, com portãozinho
  const F = fogueira(), T = arte('tenda_vermelha')[0], tenda = { q: F.map(f => quadro(T.width + f.width - 4, T.height + 4, c => { c.drawImage(T, 0, 0); c.drawImage(f, T.width - 4, T.height + 4 - f.height); })), luz: [T.width / 2 + 9, 14, 30], clarao: [T.width / 2 + 9, 14, 40, '255,170,80'] };
  const mural = { q: arte('mural_rua') }, terreno = { q: arte('placa_casa') };
  return { cercado_rua: cerca, correio: { q: arte('correio') }, correio_cheio: { q: [cheio()] }, acampamento: tenda, mural_rua: mural, terreno, ...Object.fromEntries(Object.entries(DO_JARDIM).map(([k, d]) => ['jardim_' + k, d])) };
}
