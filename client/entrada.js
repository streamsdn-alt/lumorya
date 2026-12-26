// Entrada: joystick flutuante (toque) e teclado. Devolve sempre um vetor { x, y } entre -1 e 1.
export const entrada = { x: 0, y: 0, acao: null, toque: null, tecla: null };   // tecla(e): quem cuida das teclas fora do andar (batalha, listas, menus); devolve true se usou   // toque(x, y): chamado num toque curto na cena (para falar com quem foi tocado)
const joy = { id: null, cx: 0, cy: 0, x: 0, y: 0 }, teclas = {};

export function iniciarEntrada(zona, base, pino) {
  const solta = () => { joy.id = null; joy.x = joy.y = 0; base.style.transform = pino.style.transform = ''; base.classList.remove('ativo'); };
  const move = e => {
    const lim = base.offsetWidth * 0.33; let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy;
    const d = Math.hypot(dx, dy); if (d > lim) { dx *= lim / d; dy *= lim / d; }
    joy.x = dx / lim; joy.y = dy / lim; pino.style.transform = `translate(${dx}px,${dy}px)`;
  };
  zona.addEventListener('pointerdown', e => {
    if (joy.id !== null) return;
    joy.id = e.pointerId; try { zona.setPointerCapture(e.pointerId); } catch (err) { /* segue sem captura */ }
    base.style.transform = ''; const r = base.getBoundingClientRect();
    joy.cx = e.clientX; joy.cy = e.clientY;
    const dx = joy.cx - (r.left + r.width / 2), dy = joy.cy - (r.top + r.height / 2);
    base.style.transform = `translate(${dx}px,${dy}px)`; base.classList.add('ativo'); move(e); e.preventDefault();
  });
  zona.addEventListener('pointermove', e => { if (e.pointerId === joy.id) move(e); });
  for (const ev of ['pointerup', 'pointercancel']) zona.addEventListener(ev, e => { if (e.pointerId === joy.id) solta(); });
  // toque curto e parado em cima da cena (não em botão nem em painel): avisa onde foi
  let toque = null;
  addEventListener('pointerdown', e => { toque = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), el: e.target }; }, true);
  addEventListener('pointerup', e => {
    const q = toque; toque = null; if (!q || q.id !== e.pointerId || performance.now() - q.t > 350 || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 10) return;
    if (q.el instanceof Element && q.el.matches('#zona, #joy, #pino, #tela, #hud, #app') && entrada.toque) entrada.toque(e.clientX, e.clientY);
  }, true);
  const k = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const digitando = e => e.target instanceof Element && !!e.target.closest('input, textarea');   // digitando num campo: as teclas são dos Campos, não do jogo
  addEventListener('keydown', e => { if (digitando(e)) return; if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && entrada.tecla && entrada.tecla(e)) { e.preventDefault(); return; } teclas[k(e)] = true; if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault(); if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && entrada.acao) entrada.acao(); });
  addEventListener('keyup', e => { teclas[k(e)] = false; });
  addEventListener('blur', () => { for (const t in teclas) teclas[t] = false; solta(); });
  return solta;
}
export function lerEntrada() {
  let x = joy.x + (teclas.ArrowRight || teclas.d ? 1 : 0) - (teclas.ArrowLeft || teclas.a ? 1 : 0), y = joy.y + (teclas.ArrowDown || teclas.s ? 1 : 0) - (teclas.ArrowUp || teclas.w ? 1 : 0);
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  entrada.x = m > 0.18 ? x : 0; entrada.y = m > 0.18 ? y : 0; return entrada;
}
