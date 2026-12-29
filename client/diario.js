// Aba Diário do menu: a chave Missões (história, pedidos dos moradores e concluídos) e a chave Guia (o Guia do lumeiro). A chave Conquistas mora em menu2.js.
// O diário mostra só o que o jogador já sabe: capítulos seguintes da história ficam fechados, e nada aqui aponta segredos, baús ou chefes escondidos.
import { LEMBRANCAS, LEMBRANCA, achadas, vidrosDe } from '../content/lembrancas.js';
import { quadroDaLembranca } from './mundo/lembrancas.js';
import { horarioDe } from '../content/encontros.js';
import { J } from './jogo.js';
import { MISSOES, MISSAO, PRINCIPAIS, PRINCIPAL, principalAtual, MAX_MISSOES_ATIVAS } from '../content/missoes.js';
import { MORADORES } from '../content/moradores.js';
import { HISTORIAS, HISTORIA, PARTES, partesOuvidas } from '../content/historias.js';
import { LUZES } from '../content/dados.js';
import { REGIOES, MAPAS } from '../content/regioes.js';
import { ESPECIES } from '../content/especies.js';
import { ELEMENTOS, MOEDA } from '../content/regras.js';
import { GUIA } from '../content/guia.js';
import { el, botao, barra, elIcone, recolhido } from './ui.js';
import { passoDoTutorial, objetivoDoTutorial, pularTutorial } from './tutorial.js';
import { objetivoAtual, atualizarHud } from './hud.js';

const S = { sel: null, guia: null, aviso: '' };
const quem = id => (MORADORES.find(p => p.id === id) || {}).nome || 'Morador';
const regiao = id => (REGIOES.find(r => r.id === id) || {}).nome || '';
const progresso = (j, M) => { const a = j.missoes.ativas[M.id]; return M.tipo === 'trazer' ? [j.time.some(m => m.sp === M.sp) ? 1 : 0, 1] : [Math.min(a ? a.n : 0, M.n), M.n]; };
const oQueFazer = M => M.tipo === 'trazer' ? `Tenha um ${ESPECIES[M.sp].formas[0].nome} no time e mostre para ${quem(M.de)}. Ele continua seu.${[' Aparece de dia.', ' Aparece à noite.'][horarioDe(M.sp)] || ''}` : M.tipo === 'vencer' ? `Vença ${M.n} batalhas contra criaturas de ${ELEMENTOS[M.el].nome}.` : `Capture ${M.n} criaturas.`;
// 1.18: as missões em andamento, para o botão Missões do mapa: a história e os pedidos aceitos (os prontos vêm primeiro)
export function missoesAtivas() {
  const j = J.jogador, pr = principalAtual(j), l = MISSOES.filter(M => j.missoes.ativas[M.id]).map(M => { const [n, total] = progresso(j, M), pronta = n >= total; return { chave: 's:' + M.id, titulo: M.titulo, n, total, pronta, txt: pronta ? `Pronta! Fale com ${quem(M.de)} na praça` : `${quem(M.de)} · ${n} de ${total}` }; }).sort((a, b) => b.pronta - a.pronta);
  if (pr) { const pg = pr.progresso ? pr.progresso(j) : null; l.push({ chave: 'p:' + pr.id, titulo: pr.titulo, historia: true, n: pg ? pg[0] : 0, total: pg ? pg[1] : 1, pronta: false, txt: `${pr.npc} · ${regiao(pr.regiao)}${pg ? ` · ${pg[0]} de ${pg[1]}` : ''}` }); }
  return l;
}
export const irParaMissao = chave => { S.sel = chave; S.aviso = ''; };
function linha(L, chave, titulo, sub, escolher, o = {}) {
  const b = botao('', () => escolher(chave), 'linha dl' + (o.on ? ' on' : '') + (o.cls ? ' ' + o.cls : ''));
  const t = el('span', 't'); t.append(el('b', '', titulo)); if (sub) t.append(el('span', '', sub)); b.append(elIcone(o.icone || 'diario', o.cor || '#e23d2f'), t); if (o.marca) b.append(el('em', 'mk', o.marca)); L.append(b); return b;
}
// guia: true mostra a chave Guia (tópicos à esquerda, instruções à direita); senão, a chave Missões
export function desenharDiario(L, D, redesenhar, guia) {
  const j = J.jogador, ms = j.missoes, atual = principalAtual(j), segue = (objetivoAtual() || {}).id, tut = passoDoTutorial();
  if (guia) {
    const G = GUIA.find(g => g.id === S.guia) || GUIA[0];
    for (const g of GUIA) linha(L, g.id, g.titulo, '', id => { S.guia = id; redesenhar(); }, { icone: 'livro', cor: '#3f9cf0', on: g === G });
    D.append(el('h3', '', G.titulo)); const ul = el('ul', 'dguia'); for (const l of G.linhas) ul.append(el('li', '', l)); D.append(ul);
    if (tut) D.append(el('p', 'nota', 'A visita guiada está em curso. Se pular, o guia continua aqui.'), botao('Pular a visita guiada', async () => { await pularTutorial(); atualizarHud(); redesenhar(); }));
    return;
  }
  const ativas = MISSOES.filter(M => ms.ativas[M.id]), feitas = MISSOES.filter(M => ms.feitas[M.id]), novas = (J.vivo && J.vivo.missoes || []).filter(q => q.estado === 'nova' && MISSAO[q.id]);
  if (!S.sel || S.sel[0] === 'g' || (S.sel[0] === 's' && !ms.ativas[S.sel.slice(2)] && !ms.feitas[S.sel.slice(2)])) S.sel = atual ? 'p:' + atual.id : ativas[0] ? 's:' + ativas[0].id : PRINCIPAIS[0] ? 'p:' + PRINCIPAIS[0].id : null;
  const escolher = chave => { S.sel = chave; S.aviso = ''; redesenhar(); };
  // ----- lista -----
  const nFeitas = PRINCIPAIS.filter(M => M.feita(j)).length;
  const dia = J.vivo && J.vivo.diarias; if (dia) { L.append(el('h4', '', dia.extra ? 'Hoje · tudo feito' : 'Hoje')); for (const d of dia.lista) { const x = el('div', 'linha dl hj' + (d.feita ? ' feita' : '')), t = el('span', 't'); t.append(el('b', '', d.txt), barra(d.n / d.total, 'ok')); x.append(elIcone(d.feita ? 'certo' : d.icone, d.feita ? '#4cc356' : '#3f9cf0'), t, el('em', 'mk', d.feita ? 'Feita' : d.premio + ' de ouro')); L.append(x); } if (!dia.extra) L.append(el('p', 'nota', 'As três juntas pagam um extra.')); }
  L.append(el('h4', '', `História · ${nFeitas}/${PRINCIPAIS.length}`));
  if (tut) L.append(el('p', 'nota', 'Visita guiada: ' + objetivoDoTutorial() + '.'));
  if (atual) linha(L, 'p:' + atual.id, atual.titulo, `${atual.npc} · ${regiao(atual.regiao)}`, escolher, { icone: 'bandeira', cor: '#e23d2f', marca: segue === atual.id ? 'Seguindo' : '', on: S.sel === 'p:' + atual.id });
  else L.append(el('p', 'nota', 'História completa.'));
  L.append(el('h4', '', `Pedidos · ${ativas.length}/${MAX_MISSOES_ATIVAS}`));
  for (const M of ativas) { const [n, t] = progresso(j, M), pronta = n >= t; linha(L, 's:' + M.id, M.titulo, pronta ? `Pronta: fale com ${quem(M.de)}` : `${quem(M.de)} · ${n}/${t}`, escolher, { icone: pronta ? 'exclama' : 'pessoas', cor: pronta ? '#ffc93c' : '#22b8a6', marca: segue === M.id ? 'Seguindo' : '', on: S.sel === 's:' + M.id }); }
  if (!ativas.length && !novas.length) L.append(el('p', 'nota', j.time.length ? 'Nenhum pedido. Procure o "!" na praça.' : 'Os moradores só pedem ajuda a quem já tem uma criatura.'));
  if (novas.length) L.append(el('p', 'nota', 'Com "!" na praça: ' + novas.map(q => quem(q.de)).join(', ') + '.'));
  const hs = HISTORIAS.filter(H => (j.historias[H.de] || {}).n); if (hs.length) {   // 0.26.0: as histórias ouvidas, para reler
    const c = recolhido(`Histórias dos moradores · ${partesOuvidas(j)}/${PARTES}`, 'historias'); if (S.sel && S.sel[0] === 'h') c.open = true;
    for (const H of hs) linha(c, 'h:' + H.de, H.titulo, `${quem(H.de)} · ${j.historias[H.de].n}/${H.partes.length}`, escolher, { icone: 'livro', cor: LUZES[H.luz].cor, on: S.sel === 'h:' + H.de }); L.append(c);
  }
  const lu = achadas(j); if (lu.length) {   // 0.31.0: os segredos da lanterna; só aparece o que já foi achado
    const c = recolhido(`Lembranças da luz · ${lu.length}/${LEMBRANCAS.length}`, 'lembrancas'); if (S.sel && S.sel[0] === 'l') c.open = true;
    for (const q of lu) { const v = vidrosDe(q); linha(c, 'l:' + q.id, q.titulo, regiao(q.regiao), escolher, { icone: 'i_luz_' + v[0].luz, cor: LUZES[v[0].luz].cor, on: S.sel === 'l:' + q.id }); } L.append(c);
  }
  // o que já foi feito fica recolhido: capítulos da história e pedidos pagos
  const nConc = nFeitas + feitas.length;
  if (nConc) {
    const conc = recolhido(`Concluídos · ${nConc}`, 'concluidos'); if (S.sel && ((S.sel[0] === 'p' && PRINCIPAL[S.sel.slice(2)] && PRINCIPAL[S.sel.slice(2)].feita(j)) || (S.sel[0] === 's' && ms.feitas[S.sel.slice(2)]))) conc.open = true;
    for (const M of PRINCIPAIS) if (M.feita(j)) linha(conc, 'p:' + M.id, M.titulo, 'História', escolher, { icone: 'certo', cor: '#4cc356', cls: 'feita', on: S.sel === 'p:' + M.id });
    conc.append(el('p', 'rot', `Pedidos pagos · ${feitas.length}/${MISSOES.length}`));
    for (const M of feitas) linha(conc, 's:' + M.id, M.titulo, quem(M.de), escolher, { icone: 'certo', cor: '#4cc356', cls: 'feita', on: S.sel === 's:' + M.id });
    L.append(conc);
  }
  const depois = PRINCIPAIS.length - nFeitas - (atual ? 1 : 0); if (depois > 0) L.append(el('p', 'nota', `Ainda há ${depois} ${depois === 1 ? 'capítulo' : 'capítulos'} da história pela frente.`));
  // ----- detalhe -----
  if (!S.sel) return;
  const [tipo, id] = [S.sel[0], S.sel.slice(2)], seguir = async v => { const r = await J.pedir('seguirMissao', [v]); S.aviso = r.ok ? '' : r.motivo; atualizarHud(); if (J.aoMudar) J.aoMudar(); redesenhar(); };
  const ficha = pares => { const f = el('div', 'ficha'); for (const [a, b] of pares) if (b) f.append(el('span', '', a), el('b', '', b)); return f; };
  if (tipo === 'l') { const q = LEMBRANCA[id]; D.append(el('h3', '', q.titulo), el('p', 'dsub', regiao(q.regiao)), quadroDaLembranca(q)); for (const t of q.texto) D.append(el('p', '', t)); }
  else if (tipo === 'h') {
    const H = HISTORIA[id], n = (j.historias[id] || {}).n || 0; D.append(el('h3', '', H.titulo), el('p', 'dsub', quem(id)));
    H.partes.slice(0, n).forEach((p, i) => { D.append(el('h4', '', `Parte ${i + 1}`)); for (const l of p) D.append(el('p', '', l)); }); if (n < H.partes.length) D.append(el('p', 'nota', 'Continua em outro dia.'));
  } else if (tipo === 'p') {
    const M = PRINCIPAL[id], ok = M.feita(j), pg = M.progresso ? M.progresso(j) : null;
    D.append(el('h3', '', M.titulo), el('p', 'dsub', ok ? 'História · concluída' : 'História'), el('p', '', M.desc));
    if (pg && !ok) { const p = el('div', 'dprog'); p.append(barra(pg[0] / pg[1]), el('b', '', `${pg[0]}/${pg[1]}`)); D.append(p); }
    D.append(ficha([['Quem', M.npc], ['Onde', regiao(M.regiao)], ['Prêmio', M.premio || (M.desafio ? 'O prêmio do desafio e um caminho novo' : '')]]));
    if (!ok) D.append(segue === M.id ? el('p', 'nota', 'Aparece no mapa como objetivo.') : botao('Acompanhar no mapa', () => seguir(M.id), 'pri'));
  } else {
    const M = MISSAO[id], ok = !!ms.feitas[id], [n, t] = progresso(j, M);
    D.append(el('h3', '', M.titulo), el('p', 'dsub', ok ? 'Pedido · concluído' : n >= t ? 'Pedido · pronto para entregar' : 'Pedido · em andamento'), el('p', 'dfala', `"${ok ? M.obrigado : M.pedido}"`), el('p', '', ok ? 'Feito e pago.' : oQueFazer(M)));
    if (!ok) { const p = el('div', 'dprog'); p.append(barra(n / t), el('b', '', `${n}/${t}`)); D.append(p); }
    D.append(ficha([['Quem', quem(M.de)], ['Onde', MAPAS[M.mapa || 'ilha1'].praca], ['Prêmio', MOEDA.texto(M.premio)]]));
    if (!ok) { D.append(botao(segue === M.id ? 'Parar de acompanhar' : 'Acompanhar no mapa', () => seguir(segue === M.id ? null : M.id), segue === M.id ? '' : 'pri')); const dica = recolhido('Dica', 'dica'); dica.append(el('p', '', M.lembra)); D.append(dica); }
  }
  if (S.aviso) D.prepend(el('p', 'aviso', S.aviso));
}
