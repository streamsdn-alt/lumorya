// Entrada dos mestres: uma faixa diagonal atravessa a tela, com o retrato de quem desafia, o nome e uma fala curta.
// É só apresentação: a batalha já foi aberta pela Sessao antes disto. Um toque pula.
import { retrato } from '../sprites/pessoas.js';

// quem = { nome, fala, cor, visual (pessoa) ou imagem (canvas pronto) }. calmo = sem deslizar nem piscar (Config: reduzir tremor e flashes).
export function entrada(quem, calmo = false, ms = 1500) {
  return new Promise(res => {
    const app = document.querySelector('#app'), el = document.createElement('div'); el.id = 'bEntrada'; if (calmo) el.className = 'calmo';
    el.style.setProperty('--cor', quem.cor || '#ffc93c');
    el.innerHTML = '<div class="fx"><i></i><i></i><i></i></div><div class="ft"><canvas width="64" height="64"></canvas></div><div class="tx"><span>Desafio</span><b></b><em></em></div>';
    el.querySelector('b').textContent = quem.nome; el.querySelector('em').textContent = quem.fala ? `“${quem.fala}”` : '';
    const c = el.querySelector('canvas').getContext('2d'); c.imageSmoothingEnabled = false;
    if (quem.visual) c.drawImage(retrato(quem.visual, 'bravo'), 0, 0);
    else if (quem.imagem) { const im = quem.imagem, k = Math.min(64 / im.width, 64 / im.height); c.drawImage(im, Math.round((64 - im.width * k) / 2), Math.round(64 - im.height * k), Math.round(im.width * k), Math.round(im.height * k)); }
    app.appendChild(el);
    let acabou = false, t1 = 0;
    const fim = () => { if (acabou) return; acabou = true; clearTimeout(t1); el.classList.remove('on'); setTimeout(() => { el.remove(); res(); }, calmo ? 120 : 220); };
    el.onpointerdown = fim;
    requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('on'); t1 = setTimeout(fim, ms); }));
  });
}
