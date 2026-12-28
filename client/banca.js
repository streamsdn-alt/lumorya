// O Mercado de Vitral: compra e venda entre jogadores, no balcão do Lázaro. Só aparece o que é de quem está online.
// Quem guarda as ofertas, confere e passa a mercadoria é o servidor (server/social.js, B). Aqui é só tela.
import { J } from './jogo.js';
import { O, pede } from './online.js';
import { conversar } from './conversa.js';
import { painel } from './batalha/fluxo.js';
import { el, botao, chaves, retrato, chipsDeTipos, quadroDoItem, RARO, COR_RARO } from './ui.js';
import { janela, escolherQuantos } from './lojas.js';
import { nomeCompleto } from './companheiro.js';
import { tocar } from './audio.js';
import { ITENS } from '../content/itens.js';
import { ESPECIES } from '../content/especies.js';
import { MOEDA, BANCA } from '../content/regras.js';
import { valorDeVenda } from '../engine/comercio.js';

const nomeDe = o => o.tipo === 'item' ? ITENS[o.que].nome : o.m ? o.m.nome + (o.m.shiny ? ' ✦' : '') : 'Criatura';
export function linha(o, dir, sub) {
  const no = el('span', 'lc lj'), t = el('span', 't'), l1 = el('span', 'l1'), l2 = el('span', 'l2'); l1.append(el('b', '', nomeDe(o)), el('em', '', o.tipo === 'item' ? '×' + o.q : 'Nv ' + o.m.lv));
  if (o.m) { const E = ESPECIES[o.m.sp], r = el('i', 'el', RARO[E.raridade]); r.style.background = COR_RARO[E.raridade]; l2.append(chipsDeTipos(E, true), r); } if (sub) l2.append(el('i', 'd', sub)); t.append(l1, l2); no.append(o.m ? retrato(o.m, 44) : quadroDoItem(o.que), t); if (dir) no.append(el('span', 'pr', dir)); return no;
}
// escolher o preço: um campo de número com atalhos
export function pedirPreco(o, base, verbo = 'Pôr na banca', compra = false) {
  return janela(compra ? 'Quanto você oferece?' : 'Qual é o preço?', 'quantos', (c, b, fecha) => {
    const i = Object.assign(el('input', 'preco'), { type: 'number', min: 1, max: BANCA.precoMax, step: 1, inputMode: 'numeric', value: base }), nota = el('p', 'nota'), v = () => Math.floor(Number(i.value)), ok = botao(verbo, () => fecha(v()), 'pri');
    const muda = () => { const n = v(), vale = n >= 1 && n <= BANCA.precoMax; ok.disabled = !vale; nota.textContent = vale && compra ? 'Você só paga se a pessoa aceitar.' : vale ? `Você recebe ${MOEDA.texto(n - Math.ceil(n * BANCA.taxa))}. A taxa de ${Math.round(BANCA.taxa * 100)}% fica com o mercado.` : `De 1 até ${MOEDA.curto(BANCA.precoMax)}.`; }; i.oninput = muda; i.setAttribute('aria-label', 'Preço em ouro');
    c.append(linha(o, ''), i, nota); b.append(ok, botao('Voltar', () => fecha(null))); muda();
  });
}
export async function abrirBanca(p) {
  if (!J.ses.online) return conversar(p, ['Aqui quem compra e quem vende é gente de verdade. Entre com a sua conta para usar o mercado.']);
  let aba = 'comprar', diz = '';
  for (;;) {
    const d = await pede('banca.ver'); if (!d.ok) return conversar(p, [d.motivo]);
    const op = await janela(`Mercado · ${MOEDA.curto(J.jogador.caixotas)}`, 'loja2 banca', (c, b, fecha) => {
      c.append(chaves([['comprar', `Comprar ${d.lista.length}`], ['minha', `Minha banca ${d.minhas.length}/${d.max}`]], aba, v => { aba = v; diz = ''; fecha({ t: 'nada' }); }));
      const L = el('div', 'bcL'); c.append(L);
      if (aba === 'comprar') { for (const o of d.lista) { const x = botao('', () => fecha({ t: 'compra', o }), 'op', J.jogador.caixotas < o.preco); x.append(linha(o, MOEDA.curto(o.preco), 'de ' + o.dono)); L.append(x); } if (!d.lista.length) L.append(el('p', 'nota', 'Ninguém está vendendo agora. A banca só mostra ofertas de quem está jogando.')); }
      else { for (const o of d.minhas) { const x = botao('', () => fecha({ t: 'tira', o }), 'op'); x.append(linha(o, MOEDA.curto(o.preco), 'toque para tirar')); L.append(x); } if (!d.minhas.length) L.append(el('p', 'nota', 'Suas ofertas ficam aqui enquanto você joga. Ao sair do jogo, elas voltam para você.')); }
      if (diz) c.append(el('p', 'ofDiz certo', diz));
      if (aba === 'minha') b.append(botao('Vender item', () => fecha({ t: 'item' }), 'pri', d.minhas.length >= d.max), botao('Vender criatura', () => fecha({ t: 'bicho' }), 'pri', d.minhas.length >= d.max)); b.append(botao('Sair', () => fecha(null)));
    });
    if (!op) return; if (op.t === 'nada') continue; diz = '';
    if (op.t === 'tira') { await pede('banca.tirar', { id: op.o.id }); continue; }
    if (op.t === 'compra') {
      if (await painel('Comprar?', [linha(op.o, MOEDA.curto(op.o.preco), 'de ' + op.o.dono), ...(op.o.m && op.o.m.lv > J.jogador.lumeiro.lv ? ['Ela é mais forte que você: pode não obedecer até o seu nível subir.'] : [])], ['Comprar', 'Deixar']) !== 0) continue;
      const r = await pede('banca.comprar', { id: op.o.id }); if (r.ok) { J.ses.jogador = r.estado.jogador; J.sincronizar(); if (J.aoMudar) J.aoMudar(); tocar('compra'); diz = `${r.nome}: agora é seu.`; } else await painel(p.nome, [r.motivo]); continue;
    }
    const j = J.jogador, itens = Object.keys(j.itens).filter(k => ITENS[k] && !ITENS[k].preso && j.itens[k] > 0), bichos = [...j.time, ...j.armazem], lista = op.t === 'item' ? itens : bichos;
    const i = await janela(op.t === 'item' ? 'Qual item?' : 'Qual criatura?', 'loja2 banca', (c, b, fecha) => { const L = el('div', 'bcL'); lista.forEach((k, n) => { const o = op.t === 'item' ? { tipo: 'item', que: k, q: j.itens[k] } : { tipo: 'criatura', m: { ...k, nome: nomeCompleto(k) } }, x = botao('', () => fecha(n), 'op', op.t === 'bicho' && !!k.fav); x.append(linha(o, '', op.t === 'bicho' && k.fav ? '★ protegido' : '')); L.append(x); }); if (!lista.length) L.append(el('p', 'nota', 'Você não tem nada para vender.')); c.append(L); b.append(botao('Voltar', () => fecha(null))); });
    if (i == null) continue; let o, base;
    if (op.t === 'item') { const k = lista[i], v = ITENS[k].preco || (ITENS[k].valor || 20) * 3, q = await escolherQuantos({ titulo: ITENS[k].nome, no: linha({ tipo: 'item', que: k, q: j.itens[k] }, ''), preco: v, max: Math.min(99, j.itens[k]), verbo: 'Escolher' }); if (q == null) continue; o = { tipo: 'item', que: k, q }; base = v * q; }
    else { const m = lista[i]; o = { tipo: 'criatura', que: m.id, m: { ...m, nome: nomeCompleto(m) } }; base = valorDeVenda(m) * 2; }
    const preco = await pedirPreco(o, Math.max(1, Math.min(BANCA.precoMax, base))); if (preco == null) continue;
    const r = await pede('banca.por', { tipo: o.tipo, que: o.que, q: o.q, preco }); if (!r.ok) await painel(p.nome, [r.motivo]); else { diz = 'Está na banca. Enquanto você joga, os outros veem.'; tocar('clique'); }
  }
}
