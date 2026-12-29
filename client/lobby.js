// A tela de antes de jogar (0.20.0): o lumeiro e o companheiro vivos, no centro das sete luzes, com a cidade de verdade por trás. Um botão grande e quatro pequenos.
import { J } from './jogo.js';
import { O } from './online.js';
import { el, botao, iconeDoElemento } from './ui.js';
import { traco } from './traco.js';
import { folhaPessoa, pose, visualTreinador, quadroParado, PW, PH } from './sprites/pessoas.js';
import { desenharCriatura } from './sprites/criaturas.js';
import { ESPECIES, nomeDoRegistro } from '../content/especies.js';
import { ELEMENTOS } from '../content/regras.js';
import { VERSAO_JOGO } from '../content/versao.js';
import { calmo } from './batalha/efeitos.js';

const SETE = ['#ff5a5f', '#ff9a3c', '#ffd24a', '#4cc97a', '#3ecfd6', '#4f7dff', '#a066f2'], LW = 176, LH = 118, CX = 88, CY = 92;
function cena(c, t, lider) {
  c.clearRect(0, 0, LW, LH); const g = c.createRadialGradient(CX, CY, 4, CX, CY, 84); g.addColorStop(0, 'rgba(255,238,190,.5)'); g.addColorStop(0.45, 'rgba(180,150,255,.2)'); g.addColorStop(1, 'rgba(120,100,220,0)'); c.save(); c.translate(0, CY * 0.62); c.scale(1, 0.38); c.fillStyle = g; c.fillRect(0, 0, LW, 200); c.restore();
  // o piso: um anel com as sete luzes, que se acende uma por vez
  SETE.forEach((cor, i) => { const a = i / 7 * Math.PI * 2 + 0.06, b = (i + 1) / 7 * Math.PI * 2 - 0.06, k = Math.max(0, 1 - Math.abs(((t * 0.9 - i) % 7 + 7) % 7 - 0.5) * 1.2); c.beginPath(); c.ellipse(CX, CY, 70, 21, 0, a, b); c.lineWidth = 6; c.strokeStyle = '#1b1740'; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = cor; c.globalAlpha = 0.7 + k * 0.3; c.stroke(); if (k > 0) { c.globalAlpha = k * 0.35; c.lineWidth = 9; c.stroke(); } c.globalAlpha = 1; });
  c.beginPath(); c.ellipse(CX, CY, 62, 18, 0, 0, 7); c.fillStyle = 'rgba(38,30,86,.55)'; c.fill();
  for (let i = 0; i < 12; i++) { const f = (t * 0.12 + i * 0.37) % 1, x = CX + Math.sin(i * 2.4 + t * 0.35) * (24 + i * 4), y = CY - f * 84; c.globalAlpha = Math.sin(f * Math.PI) * 0.9; c.fillStyle = SETE[i % 7]; c.fillRect(Math.round(x), Math.round(y), 2, 2); } c.globalAlpha = 1;
  const x = lider ? CX - 24 : CX; c.fillStyle = 'rgba(14,8,34,.42)'; c.beginPath(); c.ellipse(x, CY + 1, 15, 4.5, 0, 0, 7); c.fill(); c.drawImage(pose(folhaPessoa(visualTreinador(J.eu.visual)), quadroParado(t, 0), 0), quadroParado(t, 0) * PW, 0, PW, PH, x - PW / 2, CY + 3 - PH, PW, PH);
  if (lider) { c.fillStyle = 'rgba(14,8,34,.42)'; c.beginPath(); c.ellipse(CX + 30, CY + 4, 18, 5, 0, 0, 7); c.fill(); const p = t % 6 < 0.45 ? Math.sin(t % 6 / 0.45 * Math.PI) * 7 : 0; desenharCriatura(c, lider, CX + 30, CY + 6 - Math.round(p), t, 1, -1, null, 0); }
}
export function desenharLobby(c, faz) {
  const lider = J.jogador.time[0], outros = O.mundo ? O.mundo.presentes.filter(id => id !== O.conta.id).length : 0, cx = el('div', 'lb'), palco = el('div', 'lbCena'), cv = Object.assign(el('canvas'), { width: LW, height: LH }), k = cv.getContext('2d');
  k.imageSmoothingEnabled = false; palco.append(el('i', 'lbLuz'), cv); let antes = 0; const t0 = performance.now(), roda = h => { if (!cv.isConnected) return; if (h - antes > 60) { antes = h; if (O.portao === 'lobby') cena(k, calmo() ? 1 : (h - t0) / 1000, lider); } requestAnimationFrame(roda); }; cena(k, 0, lider); setTimeout(() => requestAnimationFrame(roda), 0);
  const quem = el('div', 'lbQuem'), sub = el('span'); quem.append(el('b', '', O.conta.apelido)); if (lider) { const E = ESPECIES[lider.sp]; quem.style.setProperty('--luz', ELEMENTOS[E.el].cor); sub.append(iconeDoElemento(E.el), document.createTextNode(`${nomeDoRegistro(lider)} · Nv ${lider.lv}`)); } else sub.textContent = 'Uma aventura nova'; quem.append(sub);
  const on = el('span', 'lbOn' + (outros ? ' tem' : ''), outros ? `${outros + 1} jogando agora` : 'O mundo está aberto'); on.id = 'lbOn'; quem.append(on);
  const jogar = botao(lider ? 'Jogar' : 'Começar', faz.jogar, 'pri lbJogar'); jogar.id = 'lbJogar'; const linha = el('div', 'lbMais');
  for (const [id, ic, txt, f] of [['lbPers', 'capuz', 'Personagem', faz.personagem], ['lbNov', 'noticias', 'Novidades', faz.novidades], ['lbOps', 'ajustes', 'Opções', faz.opcoes], ['lbSair', 'sair', 'Sair', faz.sair]]) { const b = botao('', f); b.id = id; b.append(traco(ic), el('span', '', txt)); linha.append(b); }
  cx.append(palco, quem, jogar, linha, el('p', 'lbVer', 'Versão ' + VERSAO_JOGO)); c.append(cx);
}
