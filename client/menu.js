// Menu do mundo (1.16): seis abas (Time, Mochila, Mapa, Diário, Luminário, Perfil) e a engrenagem das Opções. Aqui moram a barra, as chaves de dentro das abas, o Time e a Mochila.
// As outras telas moram em menu2.js (Mapa, Conquistas), bestiario.js, diario.js (Missões, Guia) e online.js (Jogo, Amigos, Conta).
import { J, $ } from './jogo.js';
import { atributos, forma, elemento, podeEvoluir, ultimaForma } from '../engine/criatura.js';
import { ESPECIES } from '../content/especies.js';
import { HABILIDADES } from '../content/habilidades.js';
import { ITENS } from '../content/itens.js';
import { ELEMENTOS, XP, NIVEL_MAX, MOEDA, FAMILIAS, familiaDe } from '../content/regras.js';
import { escolher } from './batalha/fluxo.js';
import { desenharAba } from './menu2.js';
import { desenharBestiario } from './bestiario.js';
import { O, desenharOnline, desenharConfig } from './online.js';
import { desenharRanking } from './rua.js';
import { desenharDiario } from './diario.js';
import { desenharPerfil } from './perfil.js';
import { el, botao, barra, corDaVida, retrato, chipsDeTipos, elIcone, chaves, RARO, COR_RARO, quadroDoItem } from './ui.js';
import { iconeDoGolpe, ICONE_DA_CATEGORIA } from './icones.js';
import { blocoIdentidade, nomeCompleto, nomeProprio, abrirCompanheiro, pedirApelido } from './companheiro.js';
import { cenaDeEvolucao } from './cinema.js';
import { faixaDeEvoluir, nivelDaPedra } from '../engine/criatura.js';
import { marcaDe } from '../engine/unico.js';
import { NOME_DO_SEXO, NOME_DA_MARCA } from '../content/unico.js';

const M = { aba: 'time', sub: { time: 'time', diario: 'missoes', conf: 'jogo', perf: 'perfil' }, sel: null, item: null, aviso: '', filtro: '', cat: '' };
const CAT = { consumivel: 'Consumíveis', mimo: 'Mimos', caixa: 'Pilhas', pedra: 'Pedras', pergaminho: 'Cadernos' };
export const ABAS = [['time', 'Time', 'pata', '#22b8a6'], ['inv', 'Mochila', 'mochila', '#d9a05a'], ['mapa', 'Mapa', 'mapa', '#7fc46a'], ['diario', 'Diário', 'diario', '#e23d2f'], ['best', 'Luminário', 'livro', '#3f9cf0'], ['perf', 'Perfil', 'pessoas', '#22b8a6'], ['conf', 'Opções', 'engrenagem', '#8a7f99']];
// os nomes das abas de antes da 1.16 continuam levando ao lugar certo (o mural das conquistas, os convites, quem chama abrirMenu('on'))
const ANTIGA = { conq: ['diario', 'conq'], on: ['perf', 'amigos'] };
// as chaves de dentro de cada aba: [valor, texto]. Sem chaves, a aba é uma tela só.
function chavesDaAba() {
  const jog = J.jogador;
  if (M.aba === 'time') return jog.armazem.length || jog.sala === 'enfermaria' ? [['time', `Time ${jog.time.length}/6`], ['arm', `Armazém ${jog.armazem.length}`]] : null;
  if (M.aba === 'diario') return [['missoes', 'Missões'], ['conq', 'Conquistas'], ...(O.conta ? [['rank', 'Ranking']] : []), ['guia', 'Guia']];
  if (M.aba === 'conf') return $('#menu').classList.contains('so') ? null : [['jogo', 'Jogo'], ['conta', 'Conta']];
  if (M.aba === 'perf') return [['perfil', 'Meu perfil'], ['amigos', 'Amigos']];
  return null;
}
const subir = () => { for (const s of ['#mLista', '#mDet', '#menu .mcorpo']) $(s).scrollTop = 0; };
const mudou = () => { if (J.aoMudar) J.aoMudar(); desenhar(); };
const pedir = async (metodo, args) => { const r = await J.pedir(metodo, args); M.aviso = r.ok ? '' : r.motivo; mudou(); return r; };
const selecionada = () => { const jog = J.jogador; return jog.time.find(m => m.id === M.sel) || jog.armazem.find(m => m.id === M.sel) || null; };

function treino(m) {   // texto curto de quando vem a próxima evolução (1.16: por sorte, dentro da faixa de níveis da forma; o nível exato de cada um fica de surpresa)
  if (m.est >= ultimaForma(m)) return ultimaForma(m) ? 'Forma suprema.' : 'Lendário: não evolui.';
  if (podeEvoluir(m)) return 'Pronto: vença uma batalha para evoluir.';
  const f = faixaDeEvoluir(m), de = f ? Math.max(f[0], m.lv + 1) : 0, pedra = `Pedra de ${FAMILIAS[familiaDe(elemento(m))]}: nível ${nivelDaPedra(m)}`;
  return !f ? pedra : `${de >= f[1] ? `Evolui no nível ${f[1]}` : `Evolui entre o nível ${de} e o ${f[1]}`} · ${pedra}`;
}
// a família da criatura: as formas que o jogador já registrou aparecem; as outras ficam como "?"
function familia(m) {
  const reg = J.jogador.bestiario[m.sp] || {}, f = el('div', 'fam');
  ESPECIES[m.sp].formas.forEach((F, e) => {
    const sabe = e <= m.est || reg[e] != null || reg[e + 's'] != null, c = el('div', 'fm' + (e === m.est ? ' on' : '') + (sabe ? '' : ' nao'));
    c.append(sabe ? retrato({ sp: m.sp, est: e, shiny: m.shiny && e === m.est }, 44) : el('span', 'q', '?'), el('b', '', sabe ? F.nome : '???')); if (e) f.append(el('i', 'seta', '›')); f.append(c);
  });
  return f;
}
function golpe(h, fn, cls = '') {
  const H = HABILIDADES[h], ic = iconeDoGolpe(h), b = botao('', fn, 'golpe mg ' + cls), q = el('span', 'gi'), t = el('span', 'gtx'); q.style.background = H.el ? ELEMENTOS[H.el].escura : '#5d4c58'; q.append(elIcone(ic.nome, ic.cor, '', ic.marca));
  const l2 = el('span', 'gl'); l2.append(document.createTextNode(H.poder ? `Força ${H.poder}` : 'Apoio'), elIcone('energia', '#3f9cf0'), document.createTextNode(String(H.custo)));
  t.append(el('b', '', H.nome), l2, el('span', 'gd', H.desc)); b.append(q, t); b.title = cls === 'eq' ? 'Equipado: toque para tirar' : 'Toque para equipar'; if (cls === 'eq') b.append(elIcone('certo', '#4cc356', 'gok')); return b;
}
// A ficha (1.16): o que se usa toda hora vem primeiro (vida, ações, atributos, golpes); evolução e vínculo depois; o texto longo fica em "Ver mais".
// 1.18: em que este é melhor (▲) ou pior (▼) que a média da espécie. Não existe nota geral: cada um tem os seus pontos.
function comSeta(s, m, i) { const v = (m.uni || [])[i] || 0; if (Math.abs(v) < 3) return s; const x = el('i', 'seta ' + (v > 0 ? 'mais' : 'menos'), v > 0 ? '▲' : '▼'); x.title = `${v > 0 ? '+' : '−'}${Math.abs(v)}% em relação à média da espécie`; s.append(x); return s; }
function detalheCriatura(d, m, noTime) {
  const a = atributos(m), E = ESPECIES[m.sp], jog = J.jogador, naEnfermaria = jog.sala === 'enfermaria';
  const topo = el('div', 'mtopo'), qd = el('div', 'quadro'); qd.style.background = `linear-gradient(${ELEMENTOS[E.el].cor}55, #e9dcc0 70%)`; qd.append(retrato(m, 76, { anima: true }));
  const info = el('div', 'minfo'); info.append(el('h3', '', nomeProprio(m)), el('p', '', `${m.apelido ? forma(m).nome + ' · ' : ''}Nível ${m.lv} · ${E.esp}`));
  const chips = el('p', 'chips'), rar = el('i', 'el', RARO[E.raridade]); rar.style.background = COR_RARO[E.raridade]; chips.append(chipsDeTipos(E), rar); if (m.shiny) chips.append(el('i', 'el sh', 'Prismático ✦')); if (m.sexo && m.sexo !== 'n') { const s = el('i', 'el sx ' + m.sexo, m.sexo === 'm' ? '♂' : '♀'); s.title = NOME_DO_SEXO[m.sexo]; chips.append(s); } if (marcaDe(m)) chips.append(el('i', 'el marca', NOME_DA_MARCA[marcaDe(m)])); if (noTime && jog.time[0] === m) chips.append(el('i', 'el lid', 'Líder')); info.append(chips);
  const fav = botao('', async () => { const r = await J.pedir('favoritar', [m.id]); if (r.ok) M.aviso = r.fav ? 'Favorito: não pode ser vendido nem trocado.' : ''; mudou(); desenhar(); }, 'fav' + (m.fav ? ' on' : '')); fav.append(elIcone('estrela', m.fav ? '#ffc93c' : '#b9ab92')); fav.title = m.fav ? 'Tirar dos favoritos' : 'Favorito (protege de venda e troca)'; fav.setAttribute('aria-pressed', m.fav ? 'true' : 'false');
  topo.append(qd, info, fav); d.append(topo);
  const p = m.hp / a.hp, bv = barra(p), bx = barra(m.lv < NIVEL_MAX ? m.xp / XP.paraSubir(m.lv) : 1, 'xp'); bv.firstChild.className = corDaVida(p);
  const bs = el('div', 'mbarras'); bs.append(comSeta(el('span', '', 'Vida'), m, 0), bv, el('b', '', `${m.hp}/${a.hp}`), el('span', '', 'XP'), bx, el('b', '', m.lv < NIVEL_MAX ? `${m.xp}/${XP.paraSubir(m.lv)}` : 'máx.')); d.append(bs);
  const ops = el('div', 'ops'), apelido = botao('Apelido', async () => { await pedirApelido(m); desenhar(); });
  if (noTime) {
    ops.append(botao('Interagir', () => { fecharMenu(); abrirCompanheiro(id => abrirMenu('time', id), m.id); }, 'pri', m.hp <= 0));   // 1.13: o painel do companheiro também abre pela ficha (para quem escondeu o cartão do líder)
    if (jog.time[0] !== m) ops.append(botao('Virar líder', () => pedir('lider', [m.id])));
    ops.append(apelido); if (naEnfermaria) ops.append(botao('Guardar', () => pedir('guardar', [m.id]), '', jog.time.length < 2));
  } else { if (naEnfermaria) ops.append(botao('Levar no time', () => pedir('levar', [m.id]), 'pri', jog.time.length >= 6)); ops.append(apelido); }
  d.append(ops);
  if (!naEnfermaria && (!noTime || jog.time.length > 1)) d.append(el('p', 'nota', 'Guardar e levar: só na Enfermaria.'));
  const at = el('div', 'attrs a4'); for (const [n, v, ic, cor, i] of [['Ataque', a.atk, 'espada', '#e23d2f', 1], ['Defesa', a.def, 'escudo', '#3f9cf0', 2], ['Velocidade', a.spd, 'velocidade', '#22b8a6', 3], ['Magia', a.mag, 'brilho', '#b06cf0', 4]]) { const s = el('span'); s.append(elIcone(ic, cor), document.createTextNode(n)); at.append(comSeta(s, m, i), el('b', '', v)); } d.append(at);
  const fora = m.aprendidas.filter(h => !m.hab.includes(h)), hg = el('h4', 'hd'); hg.append(document.createTextNode(`Golpes ${m.hab.length}/4`), el('em', '', 'toque para equipar ou tirar')); d.append(hg);
  const eq = el('div', 'mgolpes'); for (const h of m.hab) eq.append(golpe(h, () => pedir('equipar', [m.id, m.hab.filter(x => x !== h)]), 'eq'));
  for (const h of fora) eq.append(golpe(h, async () => { const cheio = m.hab.length >= 4, r = await pedir('equipar', [m.id, [...m.hab, h]]); if (!r.ok && cheio) { M.aviso = 'Já há 4 golpes equipados: tire um antes.'; desenhar(); } }, 'fora')); d.append(eq);
  d.append(el('h4', '', 'Evolução')); d.append(familia(m));
  d.append(el('p', 'nota', treino(m)));
  blocoIdentidade(d, m);
}

async function usar(id) {
  const jog = J.jogador, i = await escolher(`Usar ${ITENS[id].nome} em quem?`, jog.time.map(m => ({ txt: `${nomeCompleto(m)} · Nv ${m.lv} · ${m.hp}/${atributos(m).hp}` }))); if (i == null) return;
  const alvo = jog.time[i], novaForma = alvo.est < ultimaForma(alvo) && !(jog.bestiario[alvo.sp] || {})[`${alvo.est + 1}${alvo.shiny ? 's' : ''}`];   // conferido antes do pedido: depois dele a forma já está registrada
  const r = await J.pedir('usarItem', [id, alvo.id]), ev = r.ok ? r.ev : null;
  // 1.16: a forma nova vem da resposta (ou da ficha atualizada). Online, `alvo` é a ficha de antes do pedido: usá-la mostrava a evolução anterior e, na primeira evolução, travava a cena.
  const novo = J.jogador.time.find(x => x.id === alvo.id) || alvo, estNovo = ev && ev.t === 'evoluiu' ? Math.max(1, ev.est ?? novo.est) : 0;
  if (ev && ev.t === 'evoluiu') { mudou(); await cenaDeEvolucao({ sp: alvo.sp, est: estNovo, shiny: !!alvo.shiny, de: ev.de, para: ev.para, antes: ev.antes, depois: ev.depois, novas: ev.novas, primeira: novaForma }); }   // 1.13: a pedra também mostra a evolução em cena
  M.aviso = !r.ok ? r.motivo : ev.t === 'evoluiu' ? `${ev.de} evoluiu para ${ev.para}!` : ev.t === 'aprendeu' ? `${r.nome} aprendeu ${HABILIDADES[ev.hab].nome}!` : ev.t === 'mimo' ? `${r.frase}${r.pontos ? ` Vínculo +${r.pontos}.` : ''}` : `${r.nome} está melhor.`;
  if (!J.jogador.itens[id]) M.item = null; mudou();
}
// um dos seis espaços do time
function espaco(m, i, sel) {
  if (!m) { const v = el('div', 'slot vago'); v.append(el('span', '', 'Vago')); return v; }
  const a = atributos(m), p = m.hp / a.hp, b = botao('', () => { M.sel = m.id; M.aviso = ''; desenhar(); }, 'slot linha' + (m === sel ? ' on' : '') + (m.hp <= 0 ? ' fora' : ''));
  const t = el('span', 't'), l1 = el('span', 'l1'), bv = barra(p), bx = barra(m.lv < NIVEL_MAX ? m.xp / XP.paraSubir(m.lv) : 1, 'xp fina'); bv.firstChild.className = corDaVida(p);
  l1.append(el('b', '', (m.fav ? '★ ' : '') + nomeProprio(m) + (m.shiny ? ' ✦' : ''))); t.append(l1, bv, bx);
  const l3 = el('span', 'l3'); l3.append(chipsDeTipos(ESPECIES[m.sp], true), el('span', '', `${m.hp}/${a.hp}`)); if (podeEvoluir(m)) l3.append(elIcone('sobe', '#4cc356')); t.append(l3);
  b.append(retrato(m, 40), t, el('i', 'nvl', 'Nv ' + m.lv)); if (!i) b.append(el('i', 'lid', 'Líder')); return b;
}
// Time: os seis espaços. Armazém (a outra chave): a lista de quem está guardado; guardar e levar continuam só na Enfermaria.
function tabTime(L, D, arm) {
  const jog = J.jogador, grupo = arm ? jog.armazem : jog.time; if (!grupo.includes(selecionada())) M.sel = grupo[0] ? grupo[0].id : null; const sel = selecionada();
  if (!arm) {
    const g = el('div', 'slots'); for (let i = 0; i < 6; i++) g.append(espaco(jog.time[i], i, sel)); L.append(g);
    if (!jog.time.length) L.append(el('p', 'nota', jog.mapa === 'ilha2' ? 'Você ainda não escolheu o seu inicial do Vitral.' : 'Você ainda não tem criatura. Fale com a Anselma, no Laboratório.'));
  } else {
    // o filtro só oferece o que existe no armazém (um botão por elemento presente), e só aparece quando há o que filtrar
    const tipos = [...new Set(jog.armazem.map(elemento))], ops = [['', 'Todos'], ...Object.keys(ELEMENTOS).filter(k => tipos.includes(k)).map(k => [k, ELEMENTOS[k].nome]), ...(jog.armazem.some(m => m.shiny) ? [['shiny', 'Prismático ✦']] : [])];
    if (!ops.some(o => o[0] === M.filtro)) M.filtro = '';
    if (jog.armazem.length > 3 && ops.length > 2) L.append(chaves(ops, M.filtro, k => { M.filtro = k; desenhar(); }, 'filtro'));
    const lista = jog.armazem.filter(m => !M.filtro || (M.filtro === 'shiny' ? m.shiny : elemento(m) === M.filtro)).sort((a, b) => b.lv - a.lv || forma(a).nome.localeCompare(forma(b).nome));
    for (const m of lista) { const b = botao('', () => { M.sel = m.id; M.aviso = ''; desenhar(); }, 'linha lc' + (m === sel ? ' on' : '')), t = el('span', 't'), c = el('span', 'chips'); t.append(el('b', '', nomeCompleto(m) + (m.shiny ? ' ✦' : '')), el('span', '', `Nv ${m.lv} · ${m.hp}/${atributos(m).hp}`)); c.append(chipsDeTipos(ESPECIES[m.sp], true)); if (podeEvoluir(m)) c.append(elIcone('sobe', '#4cc356')); b.append(retrato(m, 36), t, c); L.append(b); }
    if (!jog.armazem.length) L.append(el('p', 'nota', 'Armazém vazio. Quando o time estiver cheio, as capturas vêm para cá.'));
  }
  if (sel) detalheCriatura(D, sel, !arm);
}
function tabItens(L, D) {
  const jog = J.jogador, ids = Object.keys(jog.itens).filter(k => ITENS[k] && jog.itens[k] > 0), cats = Object.keys(CAT).filter(c => ids.some(k => ITENS[k].cat === c)); if (!cats.includes(M.cat)) M.cat = '';
  const visiveis = ids.filter(k => !M.cat || ITENS[k].cat === M.cat); if (!visiveis.includes(M.item)) M.item = visiveis[0] || null;
  if (cats.length > 1) L.append(chaves([['', 'Tudo'], ...cats.map(c => [c, CAT[c]])], M.cat, k => { M.cat = k; desenhar(); }, 'filtro g3'));
  for (const c in CAT) {
    const lista = visiveis.filter(k => ITENS[k].cat === c); if (!lista.length) continue; if (!M.cat) { const h = el('h4', 'hc'); h.append(elIcone(ICONE_DA_CATEGORIA[c], '#e23d2f'), document.createTextNode(`${CAT[c]} · ${lista.reduce((n, k) => n + jog.itens[k], 0)}`)); L.append(h); }
    for (const k of lista) { const it = ITENS[k], b = botao('', () => { M.item = k; M.aviso = ''; desenhar(); }, 'linha lc' + (k === M.item ? ' on' : '')), t = el('span', 't'), r = el('span', 'rr', RARO[it.raridade]); r.style.color = COR_RARO[it.raridade]; t.append(el('b', '', it.nome), r); b.append(quadroDoItem(k), t, el('em', 'qt', '×' + jog.itens[k])); L.append(b); }
  }
  if (!ids.length) L.append(el('p', 'nota', 'A mochila está vazia.'));
  if (M.item) {
    const it = ITENS[M.item], topo = el('div', 'mtopo'), info = el('div', 'minfo'), rar = el('i', 'el', RARO[it.raridade]); rar.style.background = COR_RARO[it.raridade];
    const chips = el('p', 'chips'); chips.append(rar, el('i', 'el', CAT[it.cat])); info.append(el('h3', '', it.nome), chips, el('p', '', `Você tem ${jog.itens[M.item]}${it.valor ? ` · a Loja paga ${MOEDA.curto(it.valor)}` : ''}`)); topo.append(quadroDoItem(M.item, 'g'), info); D.append(topo, el('p', '', it.desc));
    // o botão só aparece quando dá para usar aqui; pilha e item de energia dizem onde se usam
    if (it.cat === 'caixa') D.append(el('p', 'nota', 'Usa-se na batalha, contra selvagens.')); else if (it.usa.energia) D.append(el('p', 'nota', 'Usa-se na batalha.'));
    else { const ops = el('div', 'ops'); ops.append(botao('Usar', () => usar(M.item), 'pri', !jog.time.length)); D.append(ops); }
  }
}
function desenhar() {
  const menu = $('#menu'), L = $('#mLista'), D = $('#mDet'), a = ABAS.find(x => x[0] === M.aba) || ABAS[0]; L.textContent = ''; D.textContent = ''; menu.dataset.aba = M.aba;
  document.querySelectorAll('#menu .mbar [data-aba]').forEach(b => { const on = b.dataset.aba === M.aba; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  // título da tela e chaves de dentro da aba (Time/Armazém, Missões/Conquistas/Guia, Meu perfil/Amigos)
  const ch = chavesDaAba(), sub = !ch ? '' : ch.some(c => c[0] === M.sub[M.aba]) ? M.sub[M.aba] : ch[0][0], T = $('#mTit'), S = $('#mSub'); if (ch) M.sub[M.aba] = sub; menu.dataset.sub = sub;
  T.textContent = ''; T.append(elIcone(a[2], a[3]), el('span', '', a[1])); S.textContent = ''; S.hidden = !ch; $('#menu .mcab').classList.toggle('sem', !ch);
  if (ch) S.append(chaves(ch, sub, v => { if (M.sub[M.aba] !== v) subir(); M.sub[M.aba] = v; M.aviso = ''; desenhar(); }, 'sub'));
  if (M.aba === 'time') tabTime(L, D, sub === 'arm');
  else if (M.aba === 'inv') tabItens(L, D);
  else if (M.aba === 'mapa') desenharAba('mapa', L, D, desenhar, fecharMenu);
  else if (M.aba === 'diario') { if (sub === 'rank') { const d = el('div'), e = el('div'); L.append(d); D.append(e); desenharRanking(d, e); } else if (sub === 'conq') desenharAba('conq', L, D, desenhar, fecharMenu); else desenharDiario(L, D, desenhar, sub === 'guia'); }
  else if (M.aba === 'best') desenharBestiario(L, D, desenhar);
  else if (sub === 'perfil') desenharPerfil(L, D, desenhar);
  else if (sub === 'amigos' || sub === 'conta') desenharOnline(L, D, desenhar, sub);
  else desenharConfig(L, D, desenhar);
  if (M.aviso) D.prepend(el('p', 'aviso', M.aviso));
}
// Tela larga: as abas mostram ícone e nome quando cabem; se não couberem (celular deitado, janela estreita), ficam só os ícones e o nome da aba aberta.
// Tela em pé: as abas ficam embaixo, sempre com ícone e nome.
function ajustarBarra() { const b = document.querySelector('#menu .mbar'); if (!b || $('#menu').hidden) return; b.classList.remove('curta'); if ($('#app').classList.contains('vertical')) return; if (b.scrollWidth > b.clientWidth + 1) b.classList.add('curta'); }
// aba: 'time', 'inv', 'mapa', 'diario', 'best', 'conf', com a chave depois de dois-pontos se for o caso ('diario:conq', 'perf:amigos'); os nomes antigos 'conq' e 'on' também valem.
// so: abre só aquela aba, sem a barra das outras (as Opções do lobby)
export function abrirMenu(aba = 'time', sel, so = false) {
  if (J.modo !== 'mundo') return; let [a, sub] = ANTIGA[aba] || String(aba).split(':'); if (!ABAS.some(x => x[0] === a)) a = 'time';
  const jog = J.jogador; if (sel) M.sel = sel;
  if (a === 'time' && !sub) sub = sel ? (jog.armazem.some(m => m.id === sel) ? 'arm' : 'time') : jog.sala === 'enfermaria' && jog.armazem.length ? 'arm' : 'time';   // na Enfermaria, o terminal abre direto no armazém
  if (sub) M.sub[a] = sub; M.aba = a; M.aviso = ''; J.modo = 'menu'; $('#menu').classList.toggle('so', !!so); $('#menu').hidden = false; desenhar(); subir(); ajustarBarra();
}
export function fecharMenu() { $('#menu').hidden = true; if (J.modo === 'menu') J.modo = 'mundo'; if (J.aoFecharMenu) { const f = J.aoFecharMenu; J.aoFecharMenu = null; f(); } }   // só devolve o mapa se era o menu que estava aberto (nunca tira o jogo de uma batalha ou conversa)
export function iniciarMenu() {
  $('#btMenu').onclick = () => abrirMenu();
  $('#mFechar').onclick = fecharMenu;
  document.querySelectorAll('#menu .mbar [data-aba]').forEach((b, i) => {
    const a = ABAS.find(x => x[0] === b.dataset.aba); if (a) { b.textContent = ''; b.title = `${a[1]} (tecla ${i + 1})`; b.append(elIcone(a[2], a[3]), el('span', '', a[1])); }
    b.onclick = () => { if (M.aba !== b.dataset.aba) subir(); M.aba = b.dataset.aba; M.aviso = ''; desenhar(); };
  });
  addEventListener('resize', () => setTimeout(ajustarBarra, 60));
  const f = $('#mFechar'); f.textContent = ''; f.title = 'Fechar (Esc)'; f.setAttribute('aria-label', 'Fechar'); f.append(elIcone('fechar', '#fff'), el('span', '', 'Fechar'));
}
