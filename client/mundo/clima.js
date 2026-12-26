// Clima na tela (fase 8): chuva, neve e névoa por cima do mapa. Qual é o clima vem da Sessao (pedido `mundoVivo`; no online, do servidor);
// aqui só se desenha. Sem imagens: tudo em retângulos, para não pesar em celular simples.
export const C = { tipo: 'limpo', forca: 0 };   // forca: 0 a 1 (o clima entra e sai aos poucos)
export const GOTAS = 56, FLOCOS = 56, FAIXAS = 5;
// troca de clima: o de agora some em 0,8 s e o novo entra em 1,5 s
export function passoClima(dt, tipo) {
  if (tipo !== C.tipo) { C.forca -= dt / 0.8; if (C.forca <= 0) { C.forca = 0; C.tipo = tipo; } }
  else if (tipo !== 'limpo' && C.forca < 1) C.forca = Math.min(1, C.forca + dt / 1.5);
  return C;
}
export function zerarClima() { C.tipo = 'limpo'; C.forca = 0; }
const h = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const volta = (v, n) => ((v % n) + n) % n;

// leve: aparelho lento (metade das gotas e dos flocos, três faixas de névoa)
export function desenharClima(c, vw, vh, cam, tempo, regiao, leve = false) {
  const f = C.forca; if (f <= 0 || C.tipo === 'limpo') return; const corte = leve ? 2 : 1;
  if (C.tipo === 'chuva') {
    c.fillStyle = `rgba(28,40,92,${(0.2 * f).toFixed(3)})`; c.fillRect(0, 0, vw, vh);
    c.fillStyle = `rgba(214,232,255,${(0.82 * f).toFixed(3)})`;
    for (let i = 0; i < GOTAS / corte; i++) {   // gotas inclinadas, de tamanhos e velocidades diferentes
      const v = 250 + h(i, 1) * 130, y = volta(tempo * v + h(i, 2) * (vh + 24), vh + 24) - 12, x = Math.round(volta(h(i, 3) * vw - y * 0.28 - cam.x, vw));
      c.fillRect(x, Math.round(y), 1, 5); c.fillRect(x - 1, Math.round(y) + 5, 1, 4);
    }
    c.fillStyle = `rgba(226,240,255,${(0.7 * f).toFixed(3)})`;
    for (let i = 0; i < 12 / corte; i++) {   // respingos no chão: cada um dura um quarto de segundo
      const k = Math.floor(tempo * 4 + h(i, 4) * 4), fase = (tempo * 4 + h(i, 4) * 4) % 1, x = Math.round(volta(h(i, k) * 4096 - cam.x, vw)), y = Math.round(volta(h(k, i + 7) * 4096 - cam.y, vh));
      if (fase < 0.5) c.fillRect(x, y, 1, 1); else { c.fillRect(x - 2, y, 1, 1); c.fillRect(x + 2, y, 1, 1); c.fillRect(x, y - 1, 1, 1); }
    }
  } else if (C.tipo === 'neve') {
    c.fillStyle = `rgba(226,238,255,${(0.1 * f).toFixed(3)})`; c.fillRect(0, 0, vw, vh);
    for (let i = 0; i < FLOCOS / corte; i++) {   // flocos que caem devagar, balançando
      const v = 16 + h(i, 1) * 24, y = volta(tempo * v + h(i, 2) * 4096 - cam.y, vh + 8) - 4, x = volta(h(i, 3) * 4096 + Math.sin(tempo * 0.9 + i) * 7 - cam.x, vw), t = h(i, 5) < 0.3 ? 2 : 1;
      c.fillStyle = `rgba(112,140,196,${(0.45 * f).toFixed(3)})`; c.fillRect(Math.round(x), Math.round(y) + t, t, 1);   // a sombra do floco: sem ela ele some em cima da neve
      c.fillStyle = `rgba(255,255,255,${((t === 2 ? 0.95 : 0.8) * f).toFixed(3)})`; c.fillRect(Math.round(x), Math.round(y), t, t);
    }
  } else {   // névoa: um véu claro (cinzento no Vulcão) e faixas largas que passam devagar
    const cor = regiao === 'vulcao' ? '112,96,92' : regiao === 'ruinas' ? '176,170,214' : '222,230,238';
    c.fillStyle = `rgba(${cor},${(0.2 * f).toFixed(3)})`; c.fillRect(0, 0, vw, vh);
    for (let i = 0; i < (leve ? 3 : FAIXAS); i++) {
      const w = Math.round(vw * (0.7 + h(i, 1) * 0.5)), alt = 16 + Math.round(h(i, 2) * 14), x = Math.round(volta(tempo * (5 + i * 2.2) + h(i, 3) * 4096 - cam.x * 0.5, vw + w) - w), y = Math.round(volta(h(i, 4) * 4096 - cam.y * 0.5, vh + alt) - alt + Math.sin(tempo * 0.4 + i) * 4);
      c.fillStyle = `rgba(${cor},${(0.1 * f).toFixed(3)})`; c.fillRect(x, y, w, alt); c.fillRect(x + 10, y + 4, w - 20, alt - 8); c.fillRect(x + 22, y + 7, w - 44, Math.max(1, alt - 14));
    }
  }
}
