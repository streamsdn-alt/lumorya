// A Coleção: as criaturas da ilha. Quem só foi visto aparece em silhueta; quem ainda é desconhecido, como "?".
// Os filtros só alcançam o que o jogador já sabe, para não entregar nada antes da hora.
import { J } from './jogo.js';
import { ESPECIES, ehLendario, ehCelestial } from '../content/especies.js';
import { ELEMENTOS, MOEDA } from '../content/regras.js';
import { HABILIDADES } from '../content/habilidades.js';
import { ITENS } from '../content/itens.js';
import { REGIOES } from '../content/regioes.js';
import { ENCONTROS, JEITO_DE, horarioDe } from '../content/encontros.js';
import { MARCOS_BESTIARIO, COMPORTAMENTO } from '../content/bestiario.js';
import { el, botao, barra, retrato, chipsDeTipos, elIcone, chaves, recolhido, RARO, COR_RARO } from './ui.js';
import { iconeDoGolpe } from './icones.js';
import { tocar } from './audio.js';

const S = { sp: null, busca: '', el: '', reg: '', rar: '', prog: '', shiny: false, aviso: '', finos: false };
const TODAS = Object.keys(ESPECIES), ONDE = Object.fromEntries(TODAS.map(sp => [sp, Object.keys(ENCONTROS).filter(r => ENCONTROS[r].some(q => q[0] === sp))]));
const sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const premioTxt = P => [MOEDA.curto(P.caixotas), ...Object.entries(P.itens).map(([k, n]) => `${n}× ${ITENS[k].nome}`)].join(' · ');
const numero = sp => String(TODAS.indexOf(sp) + 1).padStart(2, '0');
export function desenharBestiario(L, D, redesenhar) {
  const jog = J.jogador, tem = sp => jog.bestiario[sp] || {}, reg = sp => !!jog.bestiario[sp], visto = sp => reg(sp) || !!jog.vistos[sp];
  const IDS = TODAS, NF = IDS.reduce((a, sp) => a + ESPECIES[sp].formas.length, 0);
  const nEsp = Object.keys(jog.bestiario).filter(sp => ESPECIES[sp]).length, conta = sh => IDS.reduce((a, sp) => a + Object.keys(tem(sp)).filter(k => k.endsWith('s') === sh).length, 0), nF = conta(false), nS = conta(true);
  if (!S.sp || !IDS.includes(S.sp)) S.sp = IDS.find(reg) || IDS.find(visto) || IDS[0];
  // ----- completude e prêmios -----
  const comp = el('div', 'bcomp'); for (const [nome, n, t, cls] of [['Espécies', nEsp, IDS.length, ''], ['Formas', nF, NF, 'xp'], ['Prismático', nS, NF, 'sh']]) { const c = el('div', 'bcel'), l = el('span', 'l'); l.append(el('span', '', nome), el('b', '', `${n}/${t}`)); c.append(l, barra(n / t, cls)); comp.append(c); } L.append(comp);
  // 1.16: em vez de uma fileira de dez botões com cadeado, um botão só quando há prêmio para buscar; a lista inteira fica recolhida em "Prêmios", depois dos cards
  const marcos = MARCOS_BESTIARIO.filter(Mc => Mc.n <= IDS.length || nEsp >= Mc.n), buscar = async Mc => { const r = await J.pedir('premioBestiario', [Mc.n]); S.aviso = r.ok ? `Prêmio de ${Mc.n} espécies! ${r.linhas.join(' ')}` : r.motivo; if (r.ok) tocar('conquista'); if (J.aoMudar) J.aoMudar(); redesenhar(); };
  const pronto = marcos.find(Mc => !jog.premiosBest[Mc.n] && nEsp >= Mc.n), proximo = marcos.find(Mc => !jog.premiosBest[Mc.n] && nEsp < Mc.n);
  if (pronto) { const b = botao('', () => buscar(pronto), 'marco pode'); b.dataset.marco = pronto.n; b.append(elIcone('trofeu', '#c4810a'), el('span', '', `Buscar prêmio · ${pronto.n} espécies`)); L.append(b); }
  const pr = recolhido(proximo ? `Próximo prêmio: ${proximo.n} espécies · faltam ${proximo.n - nEsp}` : 'Prêmios', 'marcos');
  for (const Mc of marcos) { const pago = !!jog.premiosBest[Mc.n], pode = !pago && nEsp >= Mc.n, l = el('p', 'hl' + (pago ? ' pago' : '')); l.dataset.marco = Mc.n; l.append(elIcone(pago ? 'certo' : pode ? 'trofeu' : 'cadeado', pago ? '#4cc356' : pode ? '#ffb52e' : '#8a7f99'), el('span', '', `${Mc.n} espécies: ${premioTxt(Mc.premio)}${pago ? ' (buscado)' : ''}`)); pr.append(l); }
  const busca = Object.assign(el('input', 'bbusca'), { type: 'search', placeholder: 'Buscar pelo nome', value: S.busca, maxLength: 20 }); busca.setAttribute('aria-label', 'Buscar pelo nome');
  const escolha = (k, vazio, ops) => { const s = el('select', 'bsel'); s.dataset.filtro = k; s.setAttribute('aria-label', vazio); s.append(new Option(vazio, '')); for (const [v, t] of ops) s.append(new Option(t, v)); s.value = S[k]; if (s.value !== S[k]) S[k] = ''; s.onchange = () => { S[k] = s.value; redesenhar(); }; return s; };
  const filtros = el('div', 'bfiltros');
  filtros.append(escolha('el', 'Luz', Object.entries(ELEMENTOS).map(([k, e]) => [k, e.nome])), escolha('reg', 'Região', REGIOES.filter(r => ENCONTROS[r.id] && jog.descobertas[r.id]).map(r => [r.id, r.nome])),
    escolha('rar', 'Raridade', Object.entries(RARO).filter(([k]) => IDS.some(sp => ESPECIES[sp].raridade === k))), escolha('prog', 'Progresso', [['reg', 'Registrados'], ['falta', 'Falta forma'], ['shiny', 'Com prismáticas'], ['visto', 'Só vistos'], ['nao', 'Desconhecidos']]));
  // a busca e o botão Filtros dividem uma linha; os quatro filtros finos só aparecem quando pedidos (ou quando algum está em uso)
  const nFinos = ['el', 'reg', 'rar', 'prog'].filter(k => S[k]).length, aberto = S.finos || nFinos > 0, linhaB = el('div', 'chaves bbl'), bf = botao(nFinos ? `Filtros · ${nFinos}` : 'Filtros', () => { S.finos = !aberto; if (aberto) S.el = S.reg = S.rar = S.prog = ''; redesenhar(); }, aberto ? 'on' : '');
  bf.setAttribute('aria-expanded', aberto ? 'true' : 'false'); bf.title = aberto ? 'Fechar e limpar os filtros' : 'Filtrar por luz, região, raridade ou progresso'; linhaB.append(busca, bf); L.append(linhaB); if (aberto) L.append(filtros);
  const grade = el('div', 'bgrade'); L.append(grade, pr);
  const passa = sp => {
    const E = ESPECIES[sp], v = visto(sp), r = reg(sp), t = tem(sp), b = sem(S.busca.trim());
    if (b && !(v && E.formas.some((f, e) => (e === 0 || t[e] != null || t[e + 's'] != null) && sem(f.nome).includes(b)))) return false;
    if ((S.el || S.reg || S.rar) && !v) return false;
    if (S.el && E.el !== S.el && E.el2 !== S.el) return false; if (S.reg && !ONDE[sp].includes(S.reg)) return false; if (S.rar && E.raridade !== S.rar) return false;
    const formas = Object.keys(t).filter(k => !k.endsWith('s')).length, comShiny = Object.keys(t).some(k => k.endsWith('s'));
    return !S.prog || (S.prog === 'reg' ? r : S.prog === 'falta' ? r && formas < E.formas.length : S.prog === 'shiny' ? comShiny : S.prog === 'visto' ? v && !r : !v);
  };
  const pintar = () => {
    grade.textContent = ''; const lista = IDS.filter(passa);
    for (const sp of lista) {
      const E = ESPECIES[sp], r = reg(sp), v = visto(sp), t = tem(sp), lend = ehLendario(sp), b = botao('', () => { S.sp = sp; S.aviso = ''; S.shiny = false; redesenhar(); }, 'bc linha' + (sp === S.sp ? ' on' : '') + (r ? '' : v ? ' visto' : ' nao') + (lend ? ' lend' : ''));
      b.dataset.sp = sp; if (v) b.style.setProperty('--cor', ELEMENTOS[E.el].cor);
      const soShiny = r && t[0] == null && Object.keys(t).every(k => k.endsWith('s')), est = r ? Math.max(0, ...Object.keys(t).map(k => parseInt(k, 10))) : 0;
      const canto = el('span', 'canto'); if (lend) { const s = elIcone('estrela', '#ffb52e'); s.title = 'Lendário'; canto.append(s); }
      b.append(el('em', 'num', numero(sp)), canto, v ? retrato({ sp, est: r ? est : 0, shiny: soShiny }, 46, { silhueta: !r }) : el('span', 'q', '?'), el('b', '', v ? E.formas[0].nome : '???'));
      const pts = el('span', 'pts'); if (r) { for (let e = 0; e < E.formas.length; e++) pts.append(el('i', t[e] != null || t[e + 's'] != null ? 'ok' : '')); if (Object.keys(t).some(k => k.endsWith('s'))) pts.append(el('u', '', '✦')); } else pts.textContent = v ? 'visto' : lend ? 'lendário' : ehCelestial(sp) ? 'celestial' : ''; b.append(pts);
      grade.append(b);
    }
    if (!lista.length) grade.append(el('p', 'nota', 'Nada com esses filtros.'));
  };
  busca.oninput = () => { S.busca = busca.value; pintar(); }; pintar();
  // ----- ficha -----
  const sp = S.sp, E = ESPECIES[sp], r = reg(sp), v = visto(sp), t = tem(sp), num = `Nº ${numero(sp)}`;
  if (S.aviso) D.append(el('p', 'aviso', S.aviso));
  if (!v) { const q = el('div', 'bvazio'); q.append(el('span', 'q', '?'), el('h3', '', '???'), el('p', 'dsub', num), el('p', '', ehCelestial(sp) ? 'Um celestial. Só desce no Altar, três vezes por dia.' : ehLendario(sp) ? 'Um lendário. Dizem que passa pelo céu da ilha de vez em quando.' : 'Ainda não encontrada.')); D.append(q); return; }
  const cab = el('div', 'bcab'), chips = el('p', 'chips'), rar = el('i', 'el', RARO[E.raridade]); rar.style.background = COR_RARO[E.raridade]; chips.append(chipsDeTipos(E), rar);
  const tit = el('div'); tit.append(el('p', 'dsub', num + (r ? '' : ' · só visto')), el('h3', '', E.formas[0].nome), chips); cab.append(tit); D.append(cab);
  const temShiny = Object.keys(t).some(k => k.endsWith('s')); if (!temShiny) S.shiny = false;
  // família: forma registrada aparece inteira; a primeira forma de quem só foi visto aparece em silhueta; evolução ainda não registrada fica como "?"
  const fam = el('div', 'bfam');
  E.formas.forEach((f, e) => {
    const ok = t[e] != null, okS = t[e + 's'] != null, mostra = S.shiny ? okS : ok || okS, cx = el('div', 'bf' + (mostra ? '' : ' nao'));
    if (e) fam.append(el('i', 'seta', '›'));
    if (mostra) cx.append(retrato({ sp, est: e, shiny: S.shiny || !ok }, 64, { anima: true })); else if (!r && e === 0) cx.append(retrato({ sp, est: 0 }, 64, { silhueta: true })); else cx.append(el('span', 'q', '?'));
    cx.append(el('b', '', ok || okS || (!r && e === 0) ? f.nome : '???'), el('span', '', S.shiny ? (okS ? 'prismático ✦' : 'sem prismática') : ok || okS ? `${ok ? 'normal' : ''}${ok && okS ? ' + ' : ''}${okS ? 'prismático ✦' : ''}` : !r && e === 0 ? 'visto' : 'falta')); fam.append(cx);
  });
  D.append(fam);
  if (temShiny) D.append(chaves([['n', 'Normal'], ['s', 'Prismático ✦']], S.shiny ? 's' : 'n', k => { S.shiny = k === 's'; redesenhar(); }, 'filtro g2'));   // a troca só aparece para quem tem um prismático registrado
  const topo = r ? Math.max(0, ...Object.keys(t).map(k => parseInt(k, 10))) : 0; D.append(el('p', 'bdesc', E.formas[topo].desc));
  const fichas = el('div', 'ficha'), par = (a, b) => fichas.append(el('span', '', a), el('b', '', b));
  par('Onde vive', E.habitat); if (ONDE[sp].length) par('Quando aparece', ['De dia', 'À noite'][horarioDe(sp)] || 'A qualquer hora'); if (r) par('Capturados', `${jog.capturas[sp] || 0}`); D.append(fichas);
  if (!r) D.append(el('p', 'nota', ehCelestial(sp) ? 'Ajude no Altar e aponte a Lumbra para ter chance de ficar com ele.' : 'Capture um para registrar a espécie e conhecer os golpes.'));
  // o resto fica a um toque: jeito, temperamento, a descrição de cada forma e os golpes da linhagem
  const tudo = recolhido('Ver mais', 'ficha-best'), f2 = el('div', 'ficha'), par2 = (a, b) => f2.append(el('span', '', a), el('b', '', b));
  par2('Espécie', E.esp); par2('Jeito', ehCelestial(sp) ? 'Celestial: um só no mundo. Fica um mês com alguém e volta para o céu.' : ehLendario(sp) ? 'Lendário: um só na ilha. Não evolui.' : COMPORTAMENTO[JEITO_DE[sp] || 'normal']); par2('Temperamento', E.personalidade); tudo.append(f2);
  E.formas.forEach((f, e) => { if (t[e] != null || t[e + 's'] != null || e === 0) tudo.append(el('p', 'bdesc', `${f.nome}: ${f.desc}`)); });
  if (r) {
    tudo.append(el('h4', '', 'Golpes'));
    E.formas.forEach((f, e) => {
      const sabe = t[e] != null || t[e + 's'] != null, lin = el('div', 'bgolpes'); lin.append(el('span', 'bq', sabe ? f.nome : '???'));
      if (sabe) for (const h of f.aprende) { const H = HABILIDADES[h], ic = iconeDoGolpe(h), c = el('i', 'bg'); c.title = H.desc; c.append(elIcone(ic.nome, ic.cor, '', ic.marca), document.createTextNode(H.nome)); lin.append(c); } else lin.append(el('i', 'bg nao', 'ainda não registrada'));
      tudo.append(lin);
    });
  }
  D.append(tudo);
}
