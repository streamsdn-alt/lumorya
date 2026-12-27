// Afinidade: dentro do Cristal de Vitral, quem venceu os dois Guardiões escolhe uma luz. As criaturas dela ficam 3% mais fortes, e a roupa e o feixe da Lumbra ganham a cor.
import { J, faixa } from './jogo.js';
import { salvarAparencia } from './online.js';
import { painel } from './batalha/fluxo.js';
import { janela } from './lojas.js';
import { el, botao, iconeDoElemento } from './ui.js';
import { tocar } from './audio.js';
import { ELEMENTOS, AFINIDADE, MOEDA } from '../content/regras.js';
import { podeAfinidade } from '../engine/lumbra.js';

export async function abrirAfinidade() {
  const j = J.jogador; if (!podeAfinidade(j)) return painel('O Cristal', ['Ele guarda as sete luzes, uma ao lado da outra.', 'Só responde a quem venceu os Guardiões das duas ilhas: Heitor Vigia e Selene Prisma.']);
  let sel = j.afinidade; const bonus = Math.round((AFINIDADE.bonus - 1) * 100);
  const luz = await janela('Afinidade', 'afin', (c, b, fecha) => {
    const roda = el('div', 'roda7'), nota = el('p', 'nota'), ok = botao('', () => fecha(sel), 'pri'), ks = Object.keys(ELEMENTOS);
    const pinta = () => { for (const x of roda.children) x.classList.toggle('on', x.dataset.luz === sel); const E = ELEMENTOS[sel], custa = j.afinidade ? AFINIDADE.troca : 0; nota.textContent = E ? `Criaturas de luz ${E.nome} ficam ${bonus}% mais fortes. A sua roupa e a Lumbra ganham essa cor.` : 'Escolha a luz que combina com você.'; ok.disabled = !E || sel === j.afinidade || j.caixotas < custa; ok.textContent = sel === j.afinidade && sel ? 'Esta é a sua luz' : custa ? j.caixotas < custa ? `Trocar custa ${MOEDA.curto(custa)}` : `Trocar · ${MOEDA.curto(custa)}` : 'Escolher esta luz'; };
    ks.forEach((k, i) => { const x = botao('', () => { sel = k; tocar('clique'); pinta(); }), a = i / ks.length * Math.PI * 2 - Math.PI / 2; x.dataset.luz = k; x.style.setProperty('--luz', ELEMENTOS[k].cor); x.style.left = 50 + Math.cos(a) * 37 + '%'; x.style.top = 50 + Math.sin(a) * 37 + '%'; x.append(iconeDoElemento(k), el('b', '', ELEMENTOS[k].nome)); roda.append(x); });
    c.append(roda, nota); b.append(ok, botao('Sair', () => fecha(null))); pinta();
  });
  if (!luz || luz === j.afinidade) return; const r = await J.pedir('escolherAfinidade', [luz]); if (!r.ok) return painel('O Cristal', [r.motivo]);
  salvarAparencia({ roupa: ELEMENTOS[luz].cor }); tocar('conquista', { fixo: true }); faixa(`Afinidade ${ELEMENTOS[luz].nome}`, `Criaturas dessa luz: +${bonus}%`); J.faixaT = 4;
}
