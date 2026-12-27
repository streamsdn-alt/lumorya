// Loja do Nico (itens) e mercado da Berga (criaturas): telas simples em cima do painel de escolha. Quem decide é a Sessao.
import { J } from './jogo.js';
import { escolher, painel } from './batalha/fluxo.js';
import { ITENS } from '../content/itens.js';
import { ESPECIES, nomeDoRegistro } from '../content/especies.js';
import { ELEMENTOS, MOEDA } from '../content/regras.js';
import { forma } from '../engine/criatura.js';
import { nomeCompleto } from './companheiro.js';
import { espacos, usados } from '../engine/lumbra.js';
import { MOCHILA } from '../content/regras.js';
import { itensDaLoja, valorDeVenda } from '../engine/comercio.js';
import { escolherQuantos } from './lojas.js';
import { el, retrato, chipsDeTipos, quadroDoItem, RARO, COR_RARO } from './ui.js';

const pedir = async (m, a) => { const r = await J.pedir(m, a); if (J.aoMudar) J.aoMudar(); return r; };
const preco3 = () => MOCHILA.precos[J.jogador.mochila || 0] || 0;   // quanto custa a próxima mochila (0 = já está no maior tamanho)
const saldo = () => MOEDA.curto(J.jogador.caixotas);   // 1.15: título curto ("Comprar · 900 de ouro")
// 1.15: as linhas da loja mostram o que está à venda. Item: ícone, nome, quantos o jogador tem, para que serve e o preço. Criatura: retrato, nível, elemento, raridade e o preço.
const preco = (txt, cls) => el('span', 'pr' + (cls ? ' ' + cls : ''), txt);
function linhaDeItem(k, sub, direita) {
  const no = el('span', 'lc lj'), t = el('span', 't'), l1 = el('span', 'l1'); l1.append(el('b', '', ITENS[k].nome), el('em', '', 'tem ' + (J.jogador.itens[k] || 0)));
  t.append(l1); if (sub) t.append(el('i', 'd', sub)); no.append(quadroDoItem(k), t, preco(direita)); return no;
}
function linhaDeCriatura(m, nome, sub, direita, cls) {
  const E = ESPECIES[m.sp], no = el('span', 'lc lj'), t = el('span', 't'), l1 = el('span', 'l1'), l2 = el('span', 'l2'), r = el('i', 'el', RARO[E.raridade] || ''); r.style.background = COR_RARO[E.raridade] || '#fff';
  l1.append(el('b', '', nome + (m.shiny ? ' ✦' : '')), el('em', '', 'Nv ' + m.lv)); l2.append(chipsDeTipos(E), r); if (sub) l2.append(el('i', 'd', sub));
  t.append(l1, l2); no.append(retrato(m, 44), t, preco(direita, cls)); return no;
}
// o cartão grande da criatura, para a conversa de comprar ou vender: o jogador vê o que está levando
function cartaoDeCriatura(m, nome) {
  const E = ESPECIES[m.sp], c = el('div', 'ljCartao'), t = el('div', 't'), chips = el('p', 'chips'), r = el('i', 'el', RARO[E.raridade] || ''); r.style.background = COR_RARO[E.raridade] || '#fff';
  chips.append(chipsDeTipos(E), r); t.append(el('b', '', nome + (m.shiny ? ' ✦' : '')), el('em', '', 'Nível ' + m.lv), chips); c.append(retrato(m, 96, { anima: true }), t); return c;
}

export async function abrirLoja(quem = 'Nico') {
  for (;;) {
    const op = await escolher(`${quem} · ${saldo()}`, [{ txt: 'Comprar' }, { txt: 'Vender o que sobra' }, ...(preco3() ? [{ txt: `Mochila maior: ${MOCHILA.espacos[(J.jogador.mochila || 0) + 1]} espaços · ${MOEDA.curto(preco3())}`, off: J.jogador.caixotas < preco3() }] : [])]); if (op == null) return;
    if (op === 2) { const r = await pedir('aumentarMochila', []); await painel(quem, [r.ok ? `Pronto: agora cabem ${r.espacos} espaços. Você usa ${usados(J.jogador.itens)}.` : r.motivo]); continue; }
    for (;;) {
      const jog = J.jogador;
      if (op === 0) {
        const ids = itensDaLoja(), i = await escolher(`Comprar · ${saldo()}`, ids.map(k => ({ no: linhaDeItem(k, ITENS[k].desc, MOEDA.curto(ITENS[k].preco)), off: jog.caixotas < ITENS[k].preco }))); if (i == null) break;
        const k = ids[i], q = await escolherQuantos({ titulo: 'Comprar', no: linhaDeItem(k, ITENS[k].desc, MOEDA.curto(ITENS[k].preco)), preco: ITENS[k].preco, max: Math.min(99 - (jog.itens[k] || 0), Math.floor(jog.caixotas / ITENS[k].preco)), verbo: 'Comprar' }); if (q == null) continue;
        const r = await pedir('comprarItem', [k, q]); if (!r.ok) await painel(quem, [r.motivo]);
      } else {
        const ids = Object.keys(jog.itens).filter(k => ITENS[k] && ITENS[k].valor && jog.itens[k] > 0);
        if (!ids.length) { await painel(quem, ['Você não tem nada que eu compre.']); break; }
        const i = await escolher(`Vender · ${saldo()}`, ids.map(k => ({ no: linhaDeItem(k, '', '+' + MOEDA.curto(ITENS[k].valor)) }))); if (i == null) break;
        const k = ids[i], q = await escolherQuantos({ titulo: 'Vender', no: linhaDeItem(k, '', '+' + MOEDA.curto(ITENS[k].valor)), preco: ITENS[k].valor, max: jog.itens[k], verbo: 'Vender' }); if (q == null) continue;
        const r = await pedir('venderItem', [k, q]); if (!r.ok) await painel(quem, [r.motivo]);
      }
    }
  }
}
export async function abrirMercado() {
  for (;;) {
    const op = await escolher(`Berga · ${saldo()}`, [{ txt: 'Ver as criaturas de hoje' }, { txt: 'Vender uma criatura' }, { txt: 'Histórico de negócios' }]); if (op == null) return;
    if (op === 2) { const h = J.jogador.historico; await painel('Histórico', h.length ? h.slice(0, 12).map(x => `${x.t === 'vendeu' ? 'Vendeu' : 'Comprou'} ${nomeDoRegistro(x)}${x.shiny ? ' ✦' : ''} nv ${x.lv} por ${MOEDA.curto(x.v)}`) : ['Nenhum negócio ainda.']); continue; }
    for (;;) {
      const jog = J.jogador;
      if (op === 0) {
        const o = await pedir('ofertas', []), of = o.lista, ja = o.comprados;
        const i = await escolher(`Ofertas de hoje · ${saldo()}`, of.map(x => { const foi = ja.includes(x.n); return { no: linhaDeCriatura(x, ESPECIES[x.sp].formas[x.est || 0].nome, '', foi ? 'vendida' : MOEDA.curto(x.preco), foi ? 'foi' : ''), off: foi || jog.caixotas < x.preco }; })); if (i == null) break;
        const E = ESPECIES[of[i].sp]; if (await painel('Berga', [cartaoDeCriatura(of[i], E.formas[of[i].est || 0].nome), E.formas[0].desc, `Custa ${MOEDA.texto(of[i].preco)}.`], ['Comprar', 'Deixar']) !== 0) continue;
        const r = await pedir('comprarCriatura', [of[i].n]);
        await painel('Berga', [r.ok ? `${r.nome} agora é seu. ${r.noTime ? 'Entrou no time.' : 'Foi para o armazém.'}` : r.motivo]);
      } else {
        const todos = [...jog.time, ...jog.armazem], i = await escolher(`Vender criatura · ${saldo()}`, todos.map(m => ({ no: linhaDeCriatura(m, nomeCompleto(m), jog.time.includes(m) ? 'no time' : 'no armazém', m.fav ? '★ protegido' : '+' + MOEDA.curto(valorDeVenda(m)), m.fav ? 'foi' : ''), off: !!m.fav }))); if (i == null) break;
        const m = todos[i], rar = ESPECIES[m.sp].raridade; if (await painel('Berga', [cartaoDeCriatura(m, nomeCompleto(m)), `Vender por ${MOEDA.texto(valorDeVenda(m))}?`, 'Não dá para desfazer.'], ['Deixar', 'Vender']) !== 1) continue;
        if ((m.shiny || m.est > 0 || rar === 'lendario' || rar === 'epico') && await painel('Tem certeza?', [`${forma(m).nome} é ${m.shiny ? 'prismática' : rar === 'lendario' ? 'um celestial' : rar === 'epico' ? 'um Fulgor, bem rara' : 'uma forma evoluída'}. Depois de vendida, não volta.`], ['Ficar com ela', 'Vender mesmo assim']) !== 1) continue;
        const r = await pedir('venderCriatura', [m.id]); if (!r.ok) await painel('Berga', [r.motivo]);
      }
    }
  }
}
