// Personagem (1.14): a tela onde o jogador monta o lumeiro. Sete peças (pele, cabelo, olhos, camiseta, calça, sapato e boné), cada uma com formatos e cores.
// O boneco grande muda na hora e vira para os quatro lados. A mesma tela abre pelo lobby e pelo guarda-roupa da casa.
// A lista de peças é a de content/aparencia.js: é ela que o servidor aceita guardar.
import { J } from './jogo.js';
import { GORRO_DE_NATAL, PECAS, ORDEM_DAS_PECAS, aparenciaSorteada } from '../content/aparencia.js';
import { EMBLEMAS } from '../content/segredos.js';
import { folhaPessoa, pose, figuraPessoa, visualTreinador, quadroParado, PW, PH, Q } from './sprites/pessoas.js';
import { salvarAparencia, visualFixo, O } from './online.js';
import { NATAL } from '../content/natal.js';
import { ROUPAS, CORES_DO_EXTRA, campoDaRoupa } from '../content/roupas.js';

const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const botao = (txt, fn, cls) => { const b = el('button', cls, txt); b.type = 'button'; b.onclick = fn; return b; };
// 1.19: a aba Extra (cachecol, gravata, asas) só existe para quem comprou algum no Ateliê
const EXTRA = { nome: 'Extra', cor: 'extra', tipo: 'extraTipo', padrao: '', tipos: [['', 'Sem nada']], cores: CORES_DO_EXTRA };
const pecaDe = k => (k === 'extra' ? EXTRA : PECAS[k]), compradas = k => Object.keys(ROUPAS).filter(id => id.startsWith(k + ':') && J.jogador.roupas && J.jogador.roupas[id]).map(id => [campoDaRoupa(id)[1], ROUPAS[id].nome]);
const LADOS = [0, 1, 3, 2];   // frente, esquerda, costas, direita: a ordem em que o boneco gira
const CORTE = { olho: [8, 30], cabelo: [2, 34], chapeu: [0, 34], calca: [34, 30], sapato: [40, 24], roupa: [22, 42] };   // a parte do boneco que a miniatura mostra (linha de cima, altura)
const temOsSete = j => Object.keys(EMBLEMAS).every(r => j.emblemas && j.emblemas[r]);
const atual = () => J.eu.visual || {};
const tipoDe = p => atual()[p.tipo] || p.padrao;
const corDe = p => (atual()[p.cor] || visualTreinador(atual())[p.cor] || p.cores[0]).toLowerCase();

// monta a tela dentro de `c` e chama `pronto` quando o jogador termina
export function montarPersonagem(c, pronto) {
  const fixo = visualFixo(), criando = !!O.conta && !fixo; let peca = fixo ? 'chapeu' : 'cabelo', lado = 0, grava = 0, certeza = false;
  const raiz = el('div', 'pers'), palco = el('div', 'pPalco'), cv = Object.assign(el('canvas', 'pBoneco'), { width: PW, height: PH }), ctx = cv.getContext('2d');
  const abas = el('div', 'pAbas'), tipos = el('div', 'pTipos'), cores = el('div', 'pCores'), pe = el('div', 'botoes');
  const pinta = () => { const q = quadroParado(performance.now() / 1000, 0, false); ctx.clearRect(0, 0, PW, PH); ctx.drawImage(pose(folhaPessoa(visualTreinador(atual())), q, LADOS[lado]), q * PW, LADOS[lado] * PH, PW, PH, 0, 0, PW, PH); };
  const relogio = setInterval(() => { if (!cv.isConnected) return clearInterval(relogio); pinta(); }, 150);   // o boneco respira e pisca; o relógio para sozinho quando a tela fecha
  const guardar = () => { if (criando) { certeza = false; if (fim) { fim.textContent = 'Pronto'; fim.classList.remove('certeza'); } } clearTimeout(grava); grava = setTimeout(() => salvarAparencia({}), 500); }; let fim = null;
  const muda = v => { J.eu.visual = { ...atual(), ...v }; guardar(); pinta(); opcoes(); };
  // no computador, as setas do teclado viram o boneco; os números e o Enter não mexem em nada aqui
  const tecla = e => { if (!cv.isConnected) return removeEventListener('keydown', tecla, true); const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); girar(d); } else if (/^[1-9]$/.test(e.key)) e.stopPropagation(); }; addEventListener('keydown', tecla, true);
  const girar = d => { lado = (lado + d + 4) % 4; pinta(); };
  // miniatura: o boneco com aquele formato, de frente, só na parte que interessa
  const miniatura = (v, [y, h]) => { const m = Object.assign(el('canvas'), { width: 34, height: h }); m.getContext('2d').drawImage(figuraPessoa(visualTreinador(v)), 7, y, 34, h, 0, 0, 34, h); return m; };
  function opcoes() {
    const p = pecaDe(peca); tipos.textContent = ''; cores.textContent = '';
    for (const b of abas.children) b.classList.toggle('on', b.dataset.peca === peca);
    tipos.hidden = !p.tipo;
    if (p.tipo) for (const [id, nome] of [...(fixo ? [[fixo[p.tipo] || p.padrao, 'O seu']] : p.tipos), ...compradas(peca), ...(peca === 'chapeu' && (J.jogador.natal || {}).gorro ? [[GORRO_DE_NATAL, 'Natal']] : [])]) {
      const b = botao('', () => muda({ [p.tipo]: id, ...(peca === 'cabelo' && tipoDe(PECAS.chapeu) === 'capuz' ? { chapeuTipo: 'nenhum' } : {}), ...(id === GORRO_DE_NATAL ? { chapeu: NATAL.gorro, bone: '' } : {}), ...(fixo && id === (fixo[p.tipo] || p.padrao) ? { [p.cor]: fixo[p.cor], bone: '' } : {}) }), tipoDe(p) === id ? 'on' : ''); b.dataset.tipo = id; b.title = nome; b.setAttribute('aria-label', nome); b.setAttribute('aria-pressed', tipoDe(p) === id);
      b.append(miniatura({ ...atual(), [p.tipo]: id, ...(id === GORRO_DE_NATAL ? { chapeu: NATAL.gorro, bone: '' } : {}), ...(peca === 'chapeu' ? {} : { chapeuTipo: peca === 'cabelo' || peca === 'olho' ? 'nenhum' : atual().chapeuTipo }) }, CORTE[peca] || [0, PH]), el('span', '', nome)); tipos.append(b);
    }
    const emblema = peca === 'chapeu' && atual().bone === 'emblemas', cor = corDe(p); cores.hidden = !!fixo && !temOsSete(J.jogador) && tipoDe(p) === (fixo[p.tipo] || p.padrao);
    if (!cores.hidden && !(fixo && tipoDe(p) === (fixo[p.tipo] || p.padrao))) for (const k of p.cores) { const b = botao('', () => muda({ [p.cor]: k, ...(peca === 'chapeu' ? { bone: '' } : {}) }), !emblema && cor === k ? 'on' : ''); b.dataset.cor = k; b.style.setProperty('background', k, 'important'); b.setAttribute('aria-label', 'Cor ' + k); cores.append(b); }
    if (!cores.hidden && !(fixo && tipoDe(p) === (fixo[p.tipo] || p.padrao))) {   // qualquer outra cor: quem já tinha uma cor fora da lista continua com ela, e dá para escolher uma nova
      const fora = !p.cores.includes(cor), l = el('label', 'pOutra' + (fora && !emblema ? ' on' : '')), i = Object.assign(el('input'), { type: 'color', value: cor }); l.title = 'Outra cor'; i.setAttribute('aria-label', 'Outra cor');
      if (fora) l.style.setProperty('background', cor, 'important'); i.oninput = () => { J.eu.visual = { ...atual(), [p.cor]: i.value, ...(peca === 'chapeu' ? { bone: '' } : {}) }; guardar(); pinta(); }; i.onchange = () => opcoes(); l.append(i); cores.append(l);
    }
    if (peca === 'chapeu' && temOsSete(J.jogador)) { const b = botao('★', () => muda({ bone: 'emblemas', chapeuTipo: 'bone' }), 'pEmb' + (emblema ? ' on' : '')); b.title = 'Boné dos Sete Emblemas'; b.setAttribute('aria-label', 'Boné dos Sete Emblemas'); cores.append(b); }
  }
  for (const k of [...(fixo ? ['chapeu', 'roupa'] : ORDEM_DAS_PECAS), ...(compradas('extra').length ? ['extra'] : [])]) { const b = botao(pecaDe(k).nome, () => { peca = k; opcoes(); }); b.dataset.peca = k; abas.append(b); }
  const ve = botao('◀', () => girar(-1), 'pGira'), vd = botao('▶', () => girar(1), 'pGira'); ve.setAttribute('aria-label', 'Virar para a esquerda'); vd.setAttribute('aria-label', 'Virar para a direita'); cv.onclick = () => girar(1);
  palco.append(ve, cv, vd);
  fim = botao('Pronto', async () => {
    if (criando && !certeza) { certeza = true; fim.textContent = 'Fica assim?'; fim.classList.add('certeza'); return; }
    clearTimeout(grava); fim.disabled = true; const r = await salvarAparencia(criando ? { fixa: true } : {}); if (criando && !(r && r.ok)) { fim.disabled = false; aviso.textContent = 'Não deu para guardar. Tente de novo.'; return; } clearInterval(relogio); pronto();
  }, 'pri'); const aviso = el('p', 'nota', criando ? 'Escolha com calma: o seu lumeiro fica assim para sempre. Depois, só mudam as peças que você ganhar ou comprar.' : fixo ? 'Aqui aparecem as peças que você ganhou ou comprou no Ateliê.' : '');
  pe.append(...(fixo ? [] : [botao('Outra ideia', () => muda({ ...aparenciaSorteada(Math.random), bone: '' }))]), fim); if (aviso.textContent) raiz.append(aviso);
  raiz.append(palco, abas, tipos, cores, pe); c.append(raiz); pinta(); opcoes();
}
