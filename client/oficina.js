// Oficina da Iolanda: melhorar a Lumbra (até +20) e refinar pilhas. Tudo se vê antes de pagar. Quem sorteia, cobra e entrega é a Sessao (no online, o servidor).
import { quadroMoeda } from './moeda.js';
import { J } from './jogo.js';
import { el, botao, chaves, quadroDoItem, elIcone } from './ui.js';
import { janela } from './lojas.js';
import { tocar } from './audio.js';
import { telaDaLumbra, COR_DA_PILHA } from './batalha/captura.js';
import { pct } from './batalha/fluxo.js';
import { LUMBRA, REFINARIA, CAPTURA, MOEDA } from '../content/regras.js';
import { ITENS } from '../content/itens.js';
import { proximoNivel, voltaPara } from '../engine/lumbra.js';

const pedir = async (m, a) => { const r = await J.pedir(m, a); if (J.aoMudar) J.aoMudar(); return r; };
const lanterna = (nivel, tipo) => { const s = telaDaLumbra(nivel, tipo, 4), k = Object.assign(el('canvas', 'lant'), { width: s.width, height: s.height }); k.getContext('2d').drawImage(s, 0, 0); return k; };
const tem = k => J.jogador.itens[k] || 0;
const moeda = () => { const cv = Object.assign(el('canvas', 'moeda'), { width: 16, height: 16 }); cv.getContext('2d').drawImage(quadroMoeda(0), 0, 0); return cv; };
const custo = (k, n) => { const s = el('span', 'cst' + ((k ? tem(k) : J.jogador.caixotas) < n ? ' falta' : '')); s.append(k ? quadroDoItem(k) : moeda(), el('b', '', k ? `${tem(k)}/${n}` : MOEDA.curto(n))); return s; };
export function abrirOficina(onde = 'Oficina') {
  let aba = onde === 'Refinaria' ? 'refinar' : 'lumbra', comSelo = false, para = 'arcana', q = 1, diz = '', certo = false, ocupado = false;
  return janela(onde, 'loja2 oficina', (c, b, fecha, titulo) => {
    const desenha = () => {
      titulo(`${onde} · ${MOEDA.curto(J.jogador.caixotas)}`); c.textContent = b.textContent = ''; const j = J.jogador, nv = j.lumbra || 0;
      c.append(chaves([['lumbra', 'Lumbra'], ['refinar', 'Pilhas']], aba, v => { aba = v; q = 1; diz = ''; desenha(); }));
      const palco = el('div', 'ofPalco' + (diz ? (certo ? ' certo' : ' errou') : ''));
      if (aba === 'lumbra') {
        const N = proximoNivel(j); palco.style.setProperty('--luz', COR_DA_PILHA.comum[1]); palco.append(lanterna(nv, 'comum'), el('b', '', N ? `+${nv} → +${nv + 1}` : `+${nv}`)); c.append(palco);
        if (!N) c.append(el('p', 'nota', `A sua Lumbra está no +${LUMBRA.max}. Não há luz mais forte.`));
        else {
          const luz = CAPTURA.porLumbra.comum, l = el('div', 'custos'), volta = voltaPara(nv), risco = volta < nv, n = nv - volta, selos = tem('selo'); if (!selos) comSelo = false; l.append(custo(null, N.ouro), custo('fragmento', N.fragmentos)); const certeza = el('div', 'chanceL'), barra = el('i'); barra.style.width = N.sucesso + '%'; certeza.append(el('b', '', `${N.sucesso}%`), el('span', '', N.sucesso === 100 ? 'Sempre dá certo' : 'de chance de subir'), barra); c.append(certeza);
          if (N.sucesso < 100) c.append(el('p', 'cai' + (risco && !comSelo ? ' risco' : ''), !risco ? 'Se não der, gasta o material e o nível fica.' : comSelo ? `Se não der, o Selo segura no +${nv}.` : `Se não der, volta ${n} ${n > 1 ? 'níveis' : 'nível'}: para o +${volta}.`));
          c.append(l, el('p', 'nota', `Cada nível soma até ${String(luz).replace('.', ',')} ponto na chance de captura.`));
          if (risco) { const x = botao('', () => { comSelo = !comSelo; diz = ''; desenha(); }, 'selo' + (comSelo ? ' on' : ''), !selos); x.append(quadroDoItem('selo'), el('b', '', comSelo ? 'Selo de Proteção: vai usar' : 'Usar Selo de Proteção'), el('i', '', `×${selos}`)); c.append(x); }
          b.append(botao('Melhorar', async () => {
            if (ocupado) return; ocupado = true; tocar('lanterna_carga'); const r = await pedir('melhorarLumbra', [comSelo]); ocupado = false; certo = !!(r.ok && r.deu); diz = !r.ok ? r.motivo : r.deu ? (r.visual ? `Lumbra +${r.nivel}, de cara nova!` : `Lumbra +${r.nivel}!`) : r.caiu ? `Não pegou, e a Lumbra voltou para o +${r.nivel}.` : r.segurou ? 'Não pegou, mas o Selo segurou o nível.' : 'Não pegou desta vez. O nível continua o mesmo.'; tocar(certo ? 'conquista' : 'nao', { fixo: true }); desenha();
          }, 'pri', j.caixotas < N.ouro || tem('fragmento') < N.fragmentos));
        }
      } else {
        const R = REFINARIA[para], max = Math.min(30, Math.floor(tem(R.de) / R.n), Math.floor(j.caixotas / R.ouro)); q = Math.max(1, Math.min(q, Math.max(1, max)));
        c.append(chaves([['arcana', 'Fazer Prata'], ['soberana', 'Fazer Ouro']], para, v => { para = v; q = 1; diz = ''; desenha(); }));
        palco.style.setProperty('--luz', COR_DA_PILHA[para][1]); const t = el('div', 'troca'); t.append(quadroDoItem(R.de), el('b', '', `×${R.n * q}`), el('i', '', '→'), quadroDoItem('caixa_' + para), el('b', '', `×${q}`)); palco.append(t); c.append(palco);
        const l = el('div', 'custos'); l.append(custo(null, R.ouro * q), custo(R.de, R.n * q)); c.append(l, el('p', 'nota', `${R.sucesso < 1 ? `Cada uma dá certo em ${pct(R.sucesso)} das vezes. ` : ''}Você tem ${tem('caixa_' + para)} ${ITENS['caixa_' + para].nome}.`));
        const lin = el('div', 'qtd'), menos = botao('−', () => { q--; diz = ''; desenha(); }, '', q <= 1), mais = botao('+', () => { q++; diz = ''; desenha(); }, '', q >= max); menos.setAttribute('aria-label', 'Menos uma'); mais.setAttribute('aria-label', 'Mais uma'); lin.append(menos, el('b', '', String(q)), mais); c.append(lin);
        b.append(botao('Refinar', async () => { if (ocupado) return; ocupado = true; const r = await pedir('refinar', [para, q]); ocupado = false; certo = !!(r.ok && r.fez); diz = !r.ok ? r.motivo : r.falhou ? `Saíram ${r.fez}. ${r.falhou === 1 ? 'Uma não pegou.' : r.falhou + ' não pegaram.'}` : r.fez === 1 ? 'Saiu uma, perfeita!' : `Saíram as ${r.fez}!`; tocar(certo ? 'conquista' : 'nao', { fixo: true }); desenha(); }, 'pri', max < 1));
      }
      if (diz) c.append(el('p', 'ofDiz' + (certo ? ' certo' : ''), diz)); b.append(botao('Sair', () => fecha()));
    };
    desenha();
  });
}
