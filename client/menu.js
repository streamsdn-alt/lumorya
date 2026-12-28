// Menu do mundo (1.16): seis abas (Time, Mochila, Mapa, Diário, Coleção, Perfil) e a engrenagem das Opções. Aqui moram a barra, as chaves de dentro das abas, o Time e a Mochila.
// As outras telas moram em menu2.js (Mapa, Conquistas), bestiario.js, diario.js (Missões, Guia) e online.js (Jogo, Amigos, Conta).
import { tocar } from './audio.js';
import { SALAS } from '../content/interiores.js';
import { J, $ } from './jogo.js';
import { atributos, forma, elemento, podeEvoluir, ultimaForma } from '../engine/criatura.js';
import { ESPECIES } from '../content/especies.js';
import { HABILIDADES } from '../content/habilidades.js';
import { ITENS } from '../content/itens.js';
import { ELEMENTOS, XP, NIVEL_MAX, MOEDA, EVOLUCAO, TROCA, tetoDe } from '../content/regras.js';
import { escolher } from './batalha/fluxo.js';
import { desenharAba } from './menu2.js';
import { desenharBestiario } from './bestiario.js';
import { O, desenharOnline, desenharConfig } from './online.js';
import { desenharRanking } from './rua.js';
import { desenharDiario } from './diario.js';
import { desenharPerfil } from './perfil.js';
import { desenharLoja } from './vitrine.js';
import { vigiar } from './paginas.js';
import { palco } from './palco.js';
import { janela } from './lojas.js';
import { quemFecha, el, botao, barra, corDaVida, retrato, chipsDeTipos, iconeDoElemento, elIcone, chaves, RARO, COR_RARO, quadroDoItem } from './ui.js';
import { iconeDoGolpe, ICONE_DA_CATEGORIA } from './icones.js';
import { blocoIdentidade, nomeCompleto, nomeProprio, abrirCompanheiro, pedirApelido } from './companheiro.js';
import { cenaDeEvolucao } from './cinema.js';
import { espacos, usados, obedece } from '../engine/lumbra.js';
import { marcaDe } from '../engine/unico.js';
import { NOME_DA_MARCA } from '../content/unico.js';
import { BOSS } from '../content/segredos.js';

const naLuz = sala => (SALAS[sala] || {}).servico === 'enfermaria';   // o farol ou o Cristal: onde fica o armazém
const M = { aba: 'time', sub: { time: 'time', diario: 'missoes', conf: 'jogo', perf: 'perfil' }, sel: null, item: null, aviso: '', filtro: '', cat: '' };
const CAT = { consumivel: 'Consumíveis', mimo: 'Mimos', caixa: 'Pilhas', prisma: 'Prismas', material: 'Materiais' };
export const ABAS = [['time', 'Time', 'time', '#22b8a6'], ['inv', 'Mochila', 'mochila', '#d9a05a'], ['mapa', 'Mapa', 'mapa', '#7fc46a'], ['diario', 'Diário', 'diario', '#e23d2f'], ['best', 'Coleção', 'livro', '#3f9cf0'], ['perf', 'Perfil', 'i_perfil', '#22b8a6'], ['conf', 'Opções', 'engrenagem', '#8a7f99']];
// os nomes das abas de antes da 1.16 continuam levando ao lugar certo (o mural das conquistas, os convites, quem chama abrirMenu('on'))
const ANTIGA = { conq: ['diario', 'conq'], on: ['perf', 'amigos'] };
// as chaves de dentro de cada aba: [valor, texto]. Sem chaves, a aba é uma tela só.
function chavesDaAba() {
  const jog = J.jogador;
  if (M.aba === 'time') return jog.armazem.length || naLuz(jog.sala) ? [['time', `Time ${jog.time.length}/6`], ['arm', `Armazém ${jog.armazem.length}`]] : null;
  if (M.aba === 'diario') return [['missoes', 'Missões'], ['conq', 'Conquistas'], ...(O.conta ? [['rank', 'Ranking']] : []), ['guia', 'Guia']];
  if (M.aba === 'conf') return $('#menu').classList.contains('so') ? null : [['jogo', 'Som e luta'], ['tela', 'Tela'], ['conta', 'Conta']];
  if (M.aba === 'perf') return [['perfil', 'Meu perfil'], ['amigos', 'Amigos'], ...(O.conta ? [['loja', 'Loja']] : [])];
  return null;
}
const subir = () => { for (const s of ['#mLista', '#mDet', '#menu .mcorpo']) $(s).scrollTop = 0; };
const mudou = () => { if (J.aoMudar) J.aoMudar(); desenhar(); };
const pedir = async (metodo, args) => { const r = await J.pedir(metodo, args); M.aviso = r.ok ? '' : r.motivo; mudou(); return r; };
const selecionada = () => { const jog = J.jogador; return jog.time.find(m => m.id === M.sel) || jog.armazem.find(m => m.id === M.sel) || null; };

function treino(m) {   // quando vem a próxima evolução: nível 12 e nível 26
  if (m.est >= ultimaForma(m)) return ultimaForma(m) ? 'Luz Plena: a última forma.' : m.astro ? `Celestial: volta para o céu em ${Math.max(1, Math.ceil((m.astro - Date.now()) / 86400000))} dias.` : 'Lendário: não evolui.';
  return podeEvoluir(m) ? 'Pronta: vença uma batalha para evoluir.' : `Evolui no nível ${EVOLUCAO.niveis[m.est]}.`;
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
  const H = HABILIDADES[h], ic = iconeDoGolpe(h), b = botao('', fn, 'golpe mg ' + cls); if (H.el) { b.style.setProperty('--luz', ELEMENTOS[H.el].cor); b.style.setProperty('--luzE', ELEMENTOS[H.el].escura); } const q = el('span', 'gi'), t = el('span', 'gtx'); q.style.background = H.el ? ELEMENTOS[H.el].escura : '#5d4c58'; q.append(elIcone(ic.nome, ic.cor, '', ic.marca));
  const l2 = el('span', 'gl'); l2.append(document.createTextNode(H.poder ? `Força ${H.poder}` : 'Apoio'), elIcone('energia', '#3f9cf0'), document.createTextNode(String(H.custo)));
  t.append(el('b', '', H.nome), l2, el('span', 'gd', H.desc)); b.append(q, t); b.title = cls === 'eq' ? 'Equipado: toque para tirar' : 'Toque para equipar'; if (cls === 'eq') b.append(elIcone('certo', '#4cc356', 'gok')); return b;
}
// A ficha (1.16): o que se usa toda hora vem primeiro (vida, ações, atributos, golpes); evolução e vínculo depois; o texto longo fica em "Ver mais".
// 1.18: em que este é melhor (▲) ou pior (▼) que a média da espécie. Não existe nota geral: cada um tem os seus pontos.
function comSeta(s, m, i) { const v = (m.uni || [])[i] || 0; if (Math.abs(v) < 3) return s; const x = el('i', 'seta ' + (v > 0 ? 'mais' : 'menos'), v > 0 ? '▲' : '▼'); x.title = `${v > 0 ? '+' : '−'}${Math.abs(v)}% em relação à média da espécie`; s.append(x); return s; }
// o texto longo: golpes explicados, vínculo e história da criatura
const fichaCompleta = m => janela(nomeProprio(m), 'fichaToda', (c, b, fecha) => { c.append(familia(m)); if (m.lv < NIVEL_MAX) c.append(el('p', 'nota', `Experiência: ${m.xp} de ${XP.paraSubir(m.lv)}`)); for (const h of m.hab) c.append(golpe(h, () => {}, 'lido')); blocoIdentidade(c, m); c.querySelectorAll('details').forEach(x => { x.open = true; }); b.append(botao('Fechar', () => fecha(), 'pri')); });
// 0.8.8: o alto da tela é o palco: a criatura grande no cenário da luz dela, com nome, nível, vida e experiência por cima
function palcoDa(m, guardado) {
  const a = atributos(m), E = ESPECIES[m.sp], jog = J.jogador, P = palco(m, { guardado }), quem = el('div', 'quem'), n = el('h3', '', nomeProprio(m)); if (m.shiny) n.append(el('i', 'pris', '✦'));
  const l = el('p', 'chips'), rar = el('i', 'el', RARO[E.raridade]); rar.style.background = COR_RARO[E.raridade]; l.append(chipsDeTipos(E), rar); if (marcaDe(m)) l.append(el('i', 'el marca', NOME_DA_MARCA[marcaDe(m)])); quem.append(n, l);
  const fav = botao('', async () => { const r = await J.pedir('favoritar', [m.id]); if (r.ok) M.aviso = r.fav ? 'Favorito: não pode ser vendido nem trocado.' : ''; mudou(); desenhar(); }, 'fav' + (m.fav ? ' on' : '')); fav.append(elIcone('estrela', m.fav ? '#ffc93c' : '#8f9bc4')); fav.title = m.fav ? 'Tirar dos favoritos' : 'Favorito (protege de venda e troca)'; fav.setAttribute('aria-pressed', m.fav ? 'true' : 'false');
  const nv = el('div', 'nv'); nv.append(el('span', '', 'Nível'), el('b', '', String(m.lv)));
  const p = m.hp / a.hp, bv = barra(p), bx = barra(m.lv < NIVEL_MAX ? m.xp / XP.paraSubir(m.lv) : 1, 'xp fina'), pe = el('div', 'pe'), v = el('div', 'vd'); bv.firstChild.className = corDaVida(p); v.append(elIcone('coracao', '#ff6b7a'), bv, el('b', '', `${m.hp}/${a.hp}`)); bx.title = m.lv >= tetoDe(jog) ? 'Experiência: no teto por enquanto' : `Experiência: ${m.xp} de ${XP.paraSubir(m.lv)}`; pe.append(v, bx);
  if (m.hp <= 0) P.classList.add('fora'); P.append(quem, fav, nv, pe); return P;
}
const acao = (ic, cor, txt, fn, cls = '', off) => { const b = botao('', fn, 'aca ' + cls, off); b.append(elIcone(ic, cor), el('span', '', txt)); return b; };
function detalheCriatura(d, m, noTime) {
  const a = atributos(m), jog = J.jogador, noFarol = naLuz(jog.sala);
  if (!obedece(jog, m)) d.append(el('p', 'aviso', `Veio de troca e só obedece até o nível ${jog.lumeiro.lv + TROCA.folga}. Suba o seu nível de Lumeiro.`));
  const at = el('div', 'forcas'); for (const [n, v, ic, cor, i] of [['Ataque', Math.round(a.atk), 'espada', '#e23d2f', 1], ['Defesa', Math.round(a.def), 'escudo', '#3f9cf0', 2], ['Rapidez', Math.round(a.spd), 'velocidade', '#22b8a6', 3]]) { const s = el('div'), t = el('span', '', n); s.append(elIcone(ic, cor), t, comSeta(el('b', '', v), m, i)); at.append(s); } d.append(at);
  if (noTime) {   // no armazém o espaço é da lista; os golpes de quem está guardado ficam na Ficha
  const fora = m.aprendidas.filter(h => !m.hab.includes(h)), hg = el('h4', 'hd'); hg.append(document.createTextNode('Golpes'), el('em', '', treino(m))); d.append(hg);
  const eq = el('div', 'mgolpes'); for (const h of m.hab) eq.append(golpe(h, () => pedir('equipar', [m.id, m.hab.filter(x => x !== h)]), 'eq'));
  for (const h of fora) eq.append(golpe(h, async () => { const cheio = m.hab.length >= 4, r = await pedir('equipar', [m.id, [...m.hab, h]]); if (!r.ok && cheio) { M.aviso = 'Já há 4 golpes equipados: tire um antes.'; desenhar(); } }, 'fora')); d.append(eq);
  }
  const ops = el('div', 'atos'), apelido = acao('balao', '#f0e6cf', 'Apelido', async () => { await pedirApelido(m); desenhar(); }), ficha = acao('livro', '#3f9cf0', 'Ficha', () => fichaCompleta(m));
  if (noTime) {   // 1.13: o painel do companheiro também abre pela ficha (para quem escondeu o cartão do líder)
    ops.append(acao('coracao', '#ff6b7a', 'Interagir', () => { fecharMenu(); abrirCompanheiro(id => abrirMenu('time', id), m.id); }, 'pri', m.hp <= 0)); if (jog.time[0] !== m) ops.append(acao('bandeira', '#ffc93c', 'Virar líder', () => pedir('lider', [m.id]))); ops.append(ficha, apelido); if (noFarol) ops.append(acao('casa', '#d9a05a', 'Guardar', () => pedir('guardar', [m.id]), '', jog.time.length < 2));
  } else { if (noFarol) ops.append(acao('time', '#22b8a6', 'Levar', () => pedir('levar', [m.id]), 'pri', jog.time.length >= 6)); ops.append(ficha, apelido); }
  d.append(ops);
}

async function usar(id) {
  const jog = J.jogador, i = await escolher(`Usar ${ITENS[id].nome} em quem?`, jog.time.map(m => ({ txt: `${nomeCompleto(m)} · Nv ${m.lv} · ${m.hp}/${atributos(m).hp}` }))); if (i == null) return;
  const alvo = jog.time[i], novaForma = alvo.est < ultimaForma(alvo) && !(jog.bestiario[alvo.sp] || {})[`${alvo.est + 1}${alvo.shiny ? 's' : ''}`];   // conferido antes do pedido: depois dele a forma já está registrada
  const r = await J.pedir('usarItem', [id, alvo.id]), ev = r.ok ? r.ev : null;
  // 1.16: a forma nova vem da resposta (ou da ficha atualizada). Online, `alvo` é a ficha de antes do pedido: usá-la mostrava a evolução anterior e, na primeira evolução, travava a cena.
  const novo = J.jogador.time.find(x => x.id === alvo.id) || alvo, estNovo = ev && ev.t === 'evoluiu' ? Math.max(1, ev.est ?? novo.est) : 0;
  if (ev && ev.t === 'evoluiu') { mudou(); await cenaDeEvolucao({ sp: alvo.sp, est: estNovo, shiny: !!alvo.shiny, de: ev.de, para: ev.para, antes: ev.antes, depois: ev.depois, novas: ev.novas, primeira: novaForma }); }   // 1.13: a pedra também mostra a evolução em cena
  M.aviso = !r.ok ? r.motivo : ev.t === 'evoluiu' ? `${ev.de} virou ${ev.para}!` : ev.t === 'aprendeu' ? `${r.nome} aprendeu ${HABILIDADES[ev.hab].nome}!` : ev.t === 'mimo' ? `${r.frase}${r.pontos ? ` Vínculo +${r.pontos}.` : ''}` : `${r.nome} está melhor.`;
  if (!J.jogador.itens[id]) M.item = null; mudou();
}
// a ficha pequena de cada criatura (0.8.8): o rosto na cor da luz dela, a vida embaixo e o nível. Serve para o time e para o armazém
function rosto(m, sel, lider) {
  const a = atributos(m), p = m.hp / a.hp, E = ELEMENTOS[ESPECIES[m.sp].el], b = botao('', () => { M.sel = m.id; M.aviso = ''; desenhar(); }, 'rosto' + (m === sel ? ' on' : '') + (m.hp <= 0 ? ' fora' : '')), bv = barra(p, 'fina'); b.style.setProperty('--luz', E.cor); b.style.setProperty('--luzE', E.escura); bv.firstChild.className = corDaVida(p);
  b.append(retrato(m, 44), bv, el('i', 'n', String(m.lv))); if (lider) b.append(elIcone('i_coroa', '#ffc93c', 'cr')); if (podeEvoluir(m)) b.append(elIcone('sobe', '#4cc356', 'ev')); if (m.shiny) b.append(el('i', 'pris', '✦')); b.title = nomeCompleto(m); b.setAttribute('aria-label', `${nomeCompleto(m)}, nível ${m.lv}, vida ${m.hp} de ${a.hp}${lider ? ', líder' : ''}`); b.setAttribute('aria-pressed', m === sel ? 'true' : 'false'); return b;
}
// Time: o palco e a fileira dos seis. Armazém (a outra chave): quem está guardado; guardar e levar continuam só no farol.
function tabTime(L, D, arm) {
  const jog = J.jogador, grupo = arm ? jog.armazem : jog.time; if (!grupo.includes(selecionada())) M.sel = grupo[0] ? grupo[0].id : null; const sel = selecionada();
  if (sel) (arm && !J.vertical ? D : L).append(palcoDa(sel, arm));   // deitado, o palco de quem está guardado fica ao lado da lista
  if (!arm) {
    const g = el('div', 'fileira'); for (let i = 0; i < 6; i++) g.append(jog.time[i] ? rosto(jog.time[i], sel, !i) : el('span', 'rosto vago')); L.append(g);
    if (!jog.time.length) L.append(el('p', 'nota', 'Você ainda não tem criatura. Fale com a Anselma, no farol.'));
  } else {
    // o filtro só oferece o que existe no armazém (uma luz por botão), e só aparece quando há o que filtrar
    const tipos = [...new Set(jog.armazem.map(elemento))], ops = [['', 'Todos'], ...Object.keys(ELEMENTOS).filter(k => tipos.includes(k)).map(k => [k, ELEMENTOS[k].nome]), ...(jog.armazem.some(m => m.shiny) ? [['shiny', 'Prismático ✦']] : [])];
    if (!ops.some(o => o[0] === M.filtro)) M.filtro = '';
    if (jog.armazem.length > 6 && ops.length > 2) { const f = el('div', 'luzes'); for (const [k, n] of ops) { const b = botao(k && k !== 'shiny' ? '' : k ? '✦' : 'Todos', () => { M.filtro = k; desenhar(); }, k === M.filtro ? 'on' : ''); if (ELEMENTOS[k]) b.append(iconeDoElemento(k)); b.title = n; b.setAttribute('aria-label', n); f.append(b); } L.append(f); }
    const lista = jog.armazem.filter(m => !M.filtro || (M.filtro === 'shiny' ? m.shiny : elemento(m) === M.filtro)).sort((a, b) => b.lv - a.lv || forma(a).nome.localeCompare(forma(b).nome));
    const g = el('div', 'fileira muitos'); for (const m of lista) g.append(rosto(m, sel)); L.append(g);
    if (!jog.armazem.length) L.append(el('p', 'nota', 'Armazém vazio. Quando o time estiver cheio, as capturas vêm para cá.'));
  }
  if (sel) detalheCriatura(D, sel, !arm);
}
function tabItens(L, D) {
  const jog = J.jogador, ids = Object.keys(jog.itens).filter(k => ITENS[k] && jog.itens[k] > 0), cats = Object.keys(CAT).filter(c => ids.some(k => ITENS[k].cat === c)); if (!cats.includes(M.cat)) M.cat = '';
  const visiveis = ids.filter(k => !M.cat || ITENS[k].cat === M.cat); if (!visiveis.includes(M.item)) M.item = visiveis[0] || null;
  L.append(el('p', 'nota esp', `${usados(jog.itens)}/${espacos(jog)}`));
  if (cats.length > 1) L.append(chaves([['', 'Tudo'], ...cats.map(c => [c, CAT[c]])], M.cat, k => { M.cat = k; desenhar(); }, 'filtro cats'));
  const total = espacos(jog), g = el('div', 'mgrade'), ordem = Object.keys(CAT); g.style.setProperty('--n', total > 40 ? 8 : total > 30 ? 7 : 6);
  for (const k of [...visiveis].sort((a, b) => ordem.indexOf(ITENS[a].cat) - ordem.indexOf(ITENS[b].cat))) { const b = botao('', () => { M.item = k; M.aviso = ''; desenhar(); }, 'casaItem' + (k === M.item ? ' on' : '')); b.append(quadroDoItem(k), el('em', 'qt', String(jog.itens[k]))); b.title = ITENS[k].nome; b.setAttribute('aria-label', `${ITENS[k].nome}, ${jog.itens[k]}`); g.append(b); }
  if (!M.cat) for (let i = usados(jog.itens); i < (J.altMenu < 800 ? Math.max(12, Math.ceil(usados(jog.itens) / 6) * 6) : total); i++) g.append(el('span', 'casaItem vazia')); L.append(g);
  if (!ids.length) L.append(el('p', 'nota', 'A mochila está vazia.'));
  // 0.8.7: o cantinho de quem foi socorrido. Lugares fixos: dá para ver que ainda cabe mais alguém
  const cama = el('div', 'socorro'), ov = jog.ovos || []; cama.append(el('h4', '', 'Descansando com você'));
  const vagas = el('div', 'vagas'); for (let i = 0; i < BOSS.ovo.max; i++) { const o = ov[i], v = el('div', 'vaga' + (o ? '' : ' livre')); if (o) { const n = o.vitorias / BOSS.ovo.vitorias, b = el('span', 'barra ok'), f = el('i'); f.style.width = n * 100 + '%'; b.append(f); v.append(retrato({ sp: o.sp, est: 0 }, 48), el('b', '', ESPECIES[o.sp].formas[0].nome), b, el('em', '', `${o.vitorias} de ${BOSS.ovo.vitorias} vitórias`)); } else v.append(el('em', '', 'Livre')); vagas.append(v); }
  cama.append(vagas); L.append(cama);
  if (M.item) {
    const it = ITENS[M.item], topo = el('div', 'mtopo'), info = el('div', 'minfo'), rar = el('i', 'el', RARO[it.raridade]); rar.style.background = COR_RARO[it.raridade];
    const chips = el('p', 'chips'); chips.append(rar, el('i', 'el', CAT[it.cat])); info.append(el('h3', '', it.nome), chips, el('p', '', `Você tem ${jog.itens[M.item]}${it.valor ? ` · a Loja paga ${MOEDA.curto(it.valor)}` : ''}`)); topo.append(quadroDoItem(M.item, 'g'), info); D.append(topo, el('p', '', it.desc));
    // o botão só aparece quando dá para usar aqui; pilha e item de energia dizem onde se usam
    if (it.cat === 'caixa') D.append(el('p', 'nota', 'Vai na Lumbra, na batalha.')); else if (it.cat === 'material') D.append(el('p', 'nota', 'Usa-se na oficina.')); else if (it.usa.energia) D.append(el('p', 'nota', 'Usa-se na batalha.'));
    else { const ops = el('div', 'ops'); ops.append(botao('Usar', () => usar(M.item), 'pri', !jog.time.length)); D.append(ops); }
  }
}
// no Diário, o detalhe abre por cima da lista (toque numa linha) e fecha no Voltar
const fechaFolha = () => { delete $('#menu').dataset.folha; };
// 0.17.2: as janelas (loja, mercado, oficina) têm páginas desde a entrada no jogo; antes só depois de abrir o menu uma vez, e o fim da lista ficava fora de alcance
export function ligarJanelas() {
  const X = $('#pX'), botoes = () => { const b = $('#pB').querySelectorAll('button'); return b.length ? b : $('#pC').querySelectorAll('.botoes button'); }, ve = () => { X.hidden = !quemFecha(botoes()); }; X.onclick = e => { e.stopPropagation(); const b = quemFecha(botoes()); if (b) b.click(); }; new MutationObserver(ve).observe($('#painel'), { childList: true, subtree: true }); ve();
  vigiar($('#pC'), () => 'p' + $('#pT').textContent); vigiar($('#pB'), () => 'b' + $('#pT').textContent); }
let ligadas = false;
function ligarPaginas(L, D) {
  if (ligadas) return; ligadas = true; const k = q => () => [q, M.aba, M.sub[M.aba], M.cat, M.filtro, q === 'D' ? M.sel || M.item : ''].join(); vigiar(L, k('L')); vigiar(D, k('D'));
  L.addEventListener('click', e => { if (M.aba === 'diario' && e.target.closest('button.linha')) $('#menu').dataset.folha = '1'; });
}
function desenhar() {
  const menu = $('#menu'), L = $('#mLista'), D = $('#mDet'); ligarPaginas(L, D); const a = ABAS.find(x => x[0] === M.aba) || ABAS[0]; L.textContent = ''; D.textContent = ''; menu.dataset.aba = M.aba;
  document.querySelectorAll('#menu .mbar [data-aba]').forEach(b => { const on = b.dataset.aba === M.aba; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  // título da tela e chaves de dentro da aba (Time/Armazém, Missões/Conquistas/Guia, Meu perfil/Amigos)
  const ch = chavesDaAba(), sub = !ch ? '' : ch.some(c => c[0] === M.sub[M.aba]) ? M.sub[M.aba] : ch[0][0], T = $('#mTit'), S = $('#mSub'); if (ch) M.sub[M.aba] = sub; menu.dataset.sub = sub;
  T.textContent = ''; T.append(elIcone(a[2], a[3]), el('span', '', a[1])); S.textContent = ''; S.hidden = !ch; $('#menu .mcab').classList.toggle('sem', !ch);
  if (ch) S.append(chaves(ch, sub, v => { if (M.sub[M.aba] !== v) { subir(); fechaFolha(); } M.sub[M.aba] = v; M.aviso = ''; desenhar(); }, 'sub'));
  if (M.aba === 'time') tabTime(L, D, sub === 'arm');
  else if (M.aba === 'inv') tabItens(L, D);
  else if (M.aba === 'mapa') desenharAba('mapa', L, D, desenhar, fecharMenu);
  else if (M.aba === 'diario') { if (sub === 'rank') { const d = el('div'), e = el('div'); L.append(d); D.append(e); desenharRanking(d, e); } else if (sub === 'conq') desenharAba('conq', L, D, desenhar, fecharMenu); else desenharDiario(L, D, desenhar, sub === 'guia'); }
  else if (M.aba === 'best') desenharBestiario(L, D, desenhar);
  else if (sub === 'perfil') desenharPerfil(L, D, desenhar);
  else if (sub === 'loja') desenharLoja(L, D, desenhar);
  else if (sub === 'amigos' || sub === 'conta') desenharOnline(L, D, desenhar, sub);
  else desenharConfig(L, D, desenhar);
  if (M.aviso) D.prepend(el('p', 'aviso', M.aviso));
  if (M.aba === 'best') L.dataset.rola = ''; else delete L.dataset.rola;
  const f = M.aba === 'diario' && (sub === 'missoes' || sub === 'guia'); if (f) D.prepend(botao('‹ Voltar', fechaFolha, 'volta')); if (!f) delete menu.dataset.folha;
}
// Tela larga: as abas mostram ícone e nome quando cabem; se não couberem (celular deitado, janela estreita), ficam só os ícones e o nome da aba aberta.
// Tela em pé: as abas ficam embaixo, sempre com ícone e nome.
function ajustarBarra() { const b = document.querySelector('#menu .mbar'); if (!b || $('#menu').hidden) return; b.classList.remove('curta'); if ($('#app').classList.contains('vertical')) return; if (b.scrollWidth > b.clientWidth + 1) b.classList.add('curta'); }
// aba: 'time', 'inv', 'mapa', 'diario', 'best', 'conf', com a chave depois de dois-pontos se for o caso ('diario:conq', 'perf:amigos'); os nomes antigos 'conq' e 'on' também valem.
// so: abre só aquela aba, sem a barra das outras (as Opções do lobby)
export function abrirMenu(aba = 'time', sel, so = false) {
  if (J.modo !== 'mundo') return; let [a, sub] = ANTIGA[aba] || String(aba).split(':'); if (!ABAS.some(x => x[0] === a)) a = 'time';
  const jog = J.jogador; if (sel) M.sel = sel;
  if (a === 'time' && !sub) sub = sel ? (jog.armazem.some(m => m.id === sel) ? 'arm' : 'time') : naLuz(jog.sala) && jog.armazem.length ? 'arm' : 'time';   // no farol, o terminal abre direto no armazém
  if (sub) M.sub[a] = sub; M.aba = a; M.aviso = ''; J.modo = 'menu'; tocar('abre'); $('#menu').classList.toggle('so', !!so); $('#menu').hidden = false; desenhar(); subir(); ajustarBarra();
}
export function fecharMenu() { if (!$('#menu').hidden) tocar('fecha'); $('#menu').hidden = true; if (J.modo === 'menu') J.modo = 'mundo'; if (J.aoFecharMenu) { const f = J.aoFecharMenu; J.aoFecharMenu = null; f(); } }   // só devolve o mapa se era o menu que estava aberto (nunca tira o jogo de uma batalha ou conversa)
export function iniciarMenu() { ligarJanelas();
  $('#btMenu').onclick = () => abrirMenu();
  $('#mFechar').onclick = fecharMenu;
  document.querySelectorAll('#menu .mbar [data-aba]').forEach((b, i) => {
    const a = ABAS.find(x => x[0] === b.dataset.aba); if (a) { b.textContent = ''; b.title = `${a[1]} (tecla ${i + 1})`; b.append(elIcone(a[2], a[3]), el('span', '', a[1])); }
    b.onclick = () => { if (M.aba !== b.dataset.aba) subir(); M.aba = b.dataset.aba; M.aviso = ''; desenhar(); };
  });
  addEventListener('resize', () => setTimeout(ajustarBarra, 60));
  const f = $('#mFechar'); f.textContent = ''; f.title = 'Fechar (Esc)'; f.setAttribute('aria-label', 'Fechar'); f.append(elIcone('fechar', '#fff'), el('span', '', 'Fechar'));
}
