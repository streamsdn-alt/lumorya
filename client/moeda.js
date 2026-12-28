// A moeda na tela: o ícone que gira no contador do mapa e as moedas que voam até ele quando o jogador ganha ouro.
// Aqui só se desenha. Quanto o jogador tem é decidido pela Sessao; este arquivo mostra o número que recebe.
import { comPonto } from '../content/regras.js';
import { tocar } from './audio.js';
const COR = { o: '#1b1430', l: '#fff3b0', g: '#ffc93c', d: '#e09b10', s: '#9c5d08' };
// A caixinha em relevo no meio da face (grade de 16×16): tampa clara, corpo com a fita no meio. s = sulco, l = luz, d = sombra.
const CAIXA = { 4: '....ssssssss', 5: '....sllllllsg', 6: '....ssssssss', 7: '.....sdllds', 8: '.....sdllds', 9: '.....sdllds', 10: '.....ssssss' };
const LARGURA = [14, 10, 4, 10];   // largura da moeda em cada quadro do giro: de frente, de lado, de canto, de lado (espelhado)

function desenhar(q) {
  const cv = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }), c = cv.getContext('2d');
  if (q === 3) { c.translate(16, 0); c.scale(-1, 1); c.drawImage(quadroMoeda(1), 0, 0); return cv; }
  const w = LARGURA[q], p = q === 2 ? 6 : 2;
  const dentro = (x, y) => Math.abs((x + 0.5 - 8) / (w / 2)) ** p + Math.abs((y + 0.5 - 8) / 7) ** p <= 1;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (!dentro(x, y)) continue;
    const borda = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1), beira = (dx, dy) => !dentro(x + dx * 2, y + dy * 2);
    let cor = 'g';
    if (borda) cor = 'o';
    else if (q === 2) cor = x < 8 ? 'l' : y % 2 ? 'd' : 'g';   // de canto: só a serrilha
    else {
      const marca = (CAIXA[y] || '')[Math.floor(8 + (x + 0.5 - 8) * 14 / w)];
      if (marca && marca !== '.') cor = marca;
      else if (beira(-1, 0) || beira(0, -1)) cor = 'l';   // luz de cima à esquerda
      else if (beira(1, 0) || beira(0, 1)) cor = 'd';
    }
    c.fillStyle = COR[cor]; c.fillRect(x, y, 1, 1);
  }
  return cv;
}
const GIRO = [0, 0, 0, 0, 1, 2, 3], folha = [];
export function quadroMoeda(q) { q &= 3; return folha[q] ||= desenhar(q); }

const $ = s => document.querySelector(s);
const S = { mostrado: null, alvo: 0, de: 0, t0: 0, dur: 0, quadro: -1, voando: new Set(), relogio: 0 };
const calmo = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const escreve = () => { const e = $('#hCx'); if (e) e.textContent = comPonto(S.mostrado); };

// O contador recebe o saldo novo. Se subiu, as moedas voam e o número sobe contando; se desceu (uma compra), muda na hora.
export function moedaNoHud(valor) {
  if (S.mostrado == null || valor <= S.alvo || calmo()) { S.mostrado = S.alvo = S.de = valor; S.dur = 0; return escreve(); }
  const ganho = valor - S.alvo, voou = voar(ganho); S.de = S.mostrado; S.alvo = valor;
  for (let i = 0; i < Math.min(4, 1 + Math.floor(ganho / 40)); i++) tocar('moeda', { em: (voou ? 0.45 : 0) + i * 0.1 });   // o tilintar de quando as moedas chegam ao contador
  S.t0 = performance.now() + (voou ? 420 : 0); S.dur = Math.min(1100, 450 + ganho * 5);
}
// Troca de conta ou de modo: o próximo saldo aparece direto, sem animação (não é um ganho).
export function zerarMoeda() { S.mostrado = null; }
// Uma vez por quadro do jogo: gira o ícone e anda com a contagem.
export function passoMoeda(tempo) {
  const q = GIRO[Math.floor(tempo * 8) % GIRO.length];   // a face fica mais tempo à vista; a volta em si são os 4 quadros
  if (q !== S.quadro) { S.quadro = q; const cv = $('#hMoeda'); if (cv) { const c = cv.getContext('2d'); c.clearRect(0, 0, 16, 16); c.drawImage(quadroMoeda(q), 0, 0); } }
  if (!S.dur) return;
  const k = Math.max(0, Math.min(1, (performance.now() - S.t0) / S.dur));
  if (k > 0) { S.mostrado = Math.round(S.de + (S.alvo - S.de) * k); escreve(); }
  if (k >= 1) S.dur = 0;
}
// Moedas saindo do meio da tela até o contador. Devolve false quando o contador não está à vista (aí o número só conta).
function voar(ganho) {
  const app = $('#app'), alvo = $('#hMoeda'); if (!app || !alvo || !alvo.animate) return false;
  const a = alvo.getBoundingClientRect(), r = app.getBoundingClientRect(); if (!a.width) return false;
  const n = Math.max(3, Math.min(12, 3 + Math.floor(ganho / 25))), x0 = r.width / 2, y0 = r.height * 0.5, x1 = a.left - r.left + a.width / 2, y1 = a.top - r.top + a.height / 2;
  for (let i = 0; i < n; i++) {
    const cv = Object.assign(document.createElement('canvas'), { width: 16, height: 16, className: 'voa' }); cv.getContext('2d').drawImage(quadroMoeda(i), 0, 0); cv.dataset.q = i;
    const ang = (i / n) * 6.283 + Math.random(), raio = 18 + Math.random() * 26, xm = x0 + Math.cos(ang) * raio, ym = y0 + Math.sin(ang) * raio * 0.8;
    const em = (x, y, s) => `translate(${Math.round(x - 9)}px,${Math.round(y - 9)}px) scale(${s})`;
    app.appendChild(cv); S.voando.add(cv);
    const anim = cv.animate([{ transform: em(x0, y0, 0.4), opacity: 0 }, { transform: em(xm, ym, 1.15), opacity: 1, offset: 0.3, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: em(x1, y1, 0.75), opacity: 1 }], { duration: 560 + i * 18, delay: i * 45, fill: 'both', easing: 'ease-out' });
    anim.onfinish = anim.oncancel = () => { cv.remove(); S.voando.delete(cv); const t = alvo.parentElement; t.classList.remove('pulso'); void t.offsetWidth; t.classList.add('pulso'); if (!S.voando.size) { clearInterval(S.relogio); S.relogio = 0; } };
  }
  S.relogio ||= setInterval(() => { for (const cv of S.voando) { const q = cv.dataset.q = (+cv.dataset.q + 1) & 3, c = cv.getContext('2d'); c.clearRect(0, 0, 16, 16); c.drawImage(quadroMoeda(q), 0, 0); } }, 80);
  return true;
}
