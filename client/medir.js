// Medidor de desempenho do mapa (0.8.0): abra o endereço do jogo com ?medir no fim. Não pede login e não fala com o servidor: só desenha os lugares mais cheios e conta os quadros.
import { J } from './jogo.js'; import { VERSAO_JOGO } from '../content/versao.js';
const LUGARES = [['Cidade, noite', 160, 153, 0], ['Campos, tarde', 247, 158, 0.72], ['Floresta, dia', 142, 100, 0.5], ['Floresta, noite', 142, 100, 0], ['Lago, noite', 168, 212, 0], ['Vulcão, noite', 93, 166, 0]];
const AQUECE = 700, DURA = 2200;
export function iniciarMedida(desenhar) {
  const R = []; let i = 0, t0 = 0, ant = 0, quadros = [], js = [];
  const passos = [['Aquecendo', 160, 153, 0, true], ...LUGARES.flatMap((l, k) => k % 2 ? [[...l, true], [...l, false]] : [[...l, false], [...l, true]])];   // cada lugar com a luz nova e sem ela, em ordem trocada; o primeiro não conta
  document.querySelector('#portao')?.setAttribute('style', 'display:none'); const px = document.createElement('pre'); px.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;margin:0;padding:10px;background:#101a38;color:#fff;font:13px/1.45 monospace;border:2px solid #d8a93c;border-radius:8px;white-space:pre-wrap;user-select:text;-webkit-user-select:text'; document.body.append(px);
  const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(b.length * p))] : 0; };
  J.medida = agora => {
    if (i >= passos.length) return false; const [nome, x, y, hora, luz] = passos[i];
    if (!t0) { t0 = agora; quadros = []; js = []; J.semLuz = !luz; J.hora = hora; J.leve = false; J.eu.x = x * 16; J.eu.y = y * 16; px.textContent = `Medindo ${i} de ${passos.length - 1}: ${nome}${luz ? '' : ' (sem luz)'}`; }
    J.tempo += Math.min(0.05, (agora - ant) / 1000 || 0); J.eu.x += Math.sin(J.tempo) * 0.8;   // anda um pouco: o mapa rola
    const a = performance.now(); desenhar(); const b = performance.now(); if (agora - t0 > AQUECE) { quadros.push(agora - ant); js.push(b - a); } ant = agora;
    if (agora - t0 > AQUECE + DURA) { R.push({ nome, luz, fps: Math.round(1000 / (quadros.reduce((s, v) => s + v, 0) / quadros.length)), pior: Math.round(q(quadros, 0.95)), js: +q(js, 0.5).toFixed(1) }); i++; t0 = 0; if (i === passos.length) fim(); }
    return true;
  };
  function fim() {
    R.shift(); J.semLuz = false; J.resultado = R; const l = R.filter(r => r.luz), pior = Math.min(...l.map(r => r.fps));
    px.textContent = `${pior >= 50 ? 'LISO' : pior >= 30 ? 'DÁ PARA JOGAR, MAS PESA' : 'PESADO'}: ${pior} quadros por segundo no pior lugar\n\nlugar             qps  sem luz  desenho\n` + l.map(r => { const s = R.find(o => !o.luz && o.nome === r.nome); return `${r.nome.padEnd(17)} ${String(r.fps).padStart(3)}  ${String(s.fps).padStart(5)}   ${r.js} ms`; }).join('\n') + `\n\ntela ${innerWidth}x${innerHeight} · versão ${VERSAO_JOGO}\nMande uma foto desta tela.`;
  }
}
