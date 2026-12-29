// Batalha no cliente: lê a escolha do jogador, pede o turno ao motor (engine/combate.js) e anima os eventos que voltam.
// 1.12: cartões com barras, energia e condições; golpes com ícone, força, energia, efeito e vantagem; histórico;
// entradas animadas, golpe supremo com faixa própria e tela de resultados (client/batalha/resultado.js).
import { J, $, faixa } from '../jogo.js';
import { podeAcender, ativo, podeUsar, multElemento, vidaAntes, criarBatalha } from '../../engine/combate.js';
import { mistura, MISTURA } from '../../content/misturas.js';
import { JOGADA } from '../../content/jogadas.js';
import { CACA } from '../../content/segredos.js';
import { chanceDaCaca } from '../../engine/caca.js';
import { criar } from '../../engine/criatura.js';
import { atributos, forma, elemento, tipos } from '../../engine/criatura.js';
import { abrirPintura } from './pintura.js';
import { novaLuz, apontar, puxao, voltou, soltouSe, guardar, lenteDe, telaDaLumbra, COR_DA_PILHA } from './captura.js';
import { visualTreinador } from '../sprites/pessoas.js';
import { chanceCaptura, seguraNivel, bonusDaVida } from '../../engine/captura.js';
import { HABILIDADES } from '../../content/habilidades.js';
import { FORMAS_DA_LUZ, ACESA_TURNOS, ELEMENTOS, STATUS, COMBATE, CAIXAS, XP } from '../../content/regras.js';
import { somDoGolpe } from '../../content/sons.js';
import { ITENS } from '../../content/itens.js';
import { TUTORIAL } from '../../content/guia.js';
import { MISSAO } from '../../content/missoes.js';
import { avisar } from '../hud.js';
import { nomeProprio } from '../../engine/vinculo.js';
import { cenaDeEvolucao } from '../cinema.js';
import { pedirApelido } from '../companheiro.js';
import { COR_RARO, RARO } from '../ui.js';
import { ESPECIES } from '../../content/especies.js';
import { A, resetCena, cenario, estouro, numero, posicoes, camera, tranco } from './cena.js';
import { horaDoJogo } from '../../engine/jogador.js';
import { tocar, grito } from '../audio.js';
import { FX, lancar, impacto, estrelas, tensaoDaCaixa, zerarEfeitos, carga, batida, duracaoDoGolpe, poeira, pulsoDaCondicao, sinalDeAtributo, sinalDeCura, sinalDeEscudo } from './efeitos.js';
import { entrada } from './entrada.js';
import { mostrarResultado } from './resultado.js';
import { quemFecha, el, chipElemento, chipsDeTipos, retrato, barra, corDaVida, elIcone, quadroDoItem } from '../ui.js';
import { iconeDoGolpe, ehSupremo, ICONE_DA_CONDICAO, ICONE_DA_CATEGORIA } from '../icones.js';

const CONF = 'lumorya-config';
const lerConf = () => { try { return JSON.parse(localStorage.getItem(CONF) || '{}'); } catch (e) { return {}; } };
const vibrar = ms => { try { if (lerConf().vibrar !== false && navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* sem vibração neste aparelho */ } };
const dorme = ms => new Promise(r => setTimeout(r, ms));
// anima de 0 a 1 em ms. Enquanto a cena está congelada no acerto (FX.pare), o tempo da animação também não anda.
const anima = (ms, fn) => new Promise(res => { let t = 0, antes = performance.now(); const p = agora => { if (!(FX.pare > 0 && B)) t += agora - antes; antes = agora; const k = Math.min(1, t / ms); fn(k); if (k < 1) requestAnimationFrame(p); else res(); }; requestAnimationFrame(p); });
const vai = (o, k, para, ms) => { const de = o[k]; return anima(ms, p => { o[k] = de + (para - de) * p * (2 - p); }); };
let pular = null;
// mostra uma frase na pilha de fala (e guarda no histórico); um toque na tela ou Enter passa adiante
function dizer(txt, ms = 800) { $('#bLog').textContent = txt; if (B) lembrar(txt); return new Promise(res => { const fim = () => { clearTimeout(t); pular = null; res(); }, t = setTimeout(fim, ms); pular = fim; }); }
export const pularFala = () => { if (pular) pular(); };

let B = null;
export const batalhaAtual = () => B;
const nomeDe = (m, lado) => lado === 0 ? nomeProprio(m) : forma(m).nome + (B.s.tipo === 'selvagem' ? ' selvagem' : '');   // o apelido vale para as suas; a do outro lado aparece pelo nome da forma
const FRASE = { queimando: 'está queimando!', lento: 'ficou lento!', travado: 'travou!', cego: 'não enxerga direito!', confuso: 'ficou confuso!' };
const ATTR = { atk: 'O ataque', def: 'A defesa', spd: 'A velocidade' }, SIGLA = { atk: 'ATQ', def: 'DEF', spd: 'VEL' }, NOME_ATTR = { atk: 'Ataque', def: 'Defesa', spd: 'Velocidade' };
const NOME_ITEM = Object.fromEntries(Object.entries(ITENS).map(([k, v]) => [k, v.nome]));
export { NOME_ITEM };

// ---------- histórico ----------
function lembrar(txt) { const h = B.hist, u = h[h.length - 1]; if (u && u.n === B.turnoN) { if (u.linhas[u.linhas.length - 1] !== txt) u.linhas.push(txt); } else h.push({ n: B.turnoN, linhas: [txt] }); if (h.length > 40) h.shift(); }
function abrirHistorico() {
  if (!B) return; const h = $('#bHist'), c = h.querySelector('.rol'); c.textContent = '';
  if (!B.hist.length) c.append(el('p', 'nota', 'Nada aconteceu ainda.'));
  for (const g of B.hist) { c.append(el('h4', '', g.n ? `Turno ${g.n}` : 'Começo')); for (const l of g.linhas) c.append(el('p', '', l)); }
  h.hidden = false; c.scrollTop = c.scrollHeight; tocar('clique');
}
const fecharHistorico = () => { $('#bHist').hidden = true; };

// o que a criatura deixou armado: [campo, ícone, cor, nome]
const PRONTOS = [['desvia', 'vento', '#6fb7ff', 'Vai desviar'], ['devolve', 'espinho', '#ff9a4a', 'Devolve'], ['reforco', 'sol', '#e0a020', 'Mais forte'], ['regen', 'coracao', '#3aa84a', 'Recupera'], ['preso', 'cadeado', '#8a7fd6', 'Preso']];
// ---------- cartões ----------
// O cartão é montado uma vez e depois só atualizado: assim a barra de vida desce devagar (e o rastro claro, mais devagar ainda) em vez de pular.
function cartao(c, m, lado, quem, hp) {
  const meu = lado === 0, a = atributos(m), p = Math.max(0, Math.min(1, hp / a.hp)), b = m.b || {}, st = b.status;
  if (!c.querySelector('.vida')) c.innerHTML = `<div class="l1"><b class="nm"></b><span class="tm"></span><span class="nv"></span></div><div class="vida"><u></u><i></i><span class="hp"></span></div><div class="l3"><div class="en" title="Energia">${'<i></i>'.repeat(COMBATE.energiaMax)}</div><div class="etq"></div></div><div class="cond"></div>` + (meu ? '<div class="xp" title="Experiência"><i></i></div>' : '');
  const q = s => c.querySelector(s), vida = q('.vida'), fita = vida.querySelector('i'), rastro = vida.querySelector('u'), outra = c.dataset.quem !== quem; c.dataset.quem = quem;
  q('.nm').textContent = meu ? nomeProprio(m) : forma(m).nome; q('.nv').textContent = 'Nv ' + m.lv;
  // etiquetas: elemento, prismático, condição, proteção e atributos alterados (só refaz quando algo muda)
  const etq = q('.etq'), cond = q('.cond'), chave = [elemento(m), !!m.shiny, st && st.id, b.protege > 0, b.desvia, b.devolve, b.reforco, b.regen > 0, b.preso > 0, b.cor && b.cor.el, b.acesa && b.acesa.n + ':' + b.acesa.t, !meu && B.s.jogada && B.s.jogada.nome, ...Object.entries(b.buffs || {}).map(([k, v]) => k + v.n)].join();
  if (etq.dataset.k !== chave) {
    etq.dataset.k = chave; etq.textContent = ''; cond.textContent = ''; etq.append(chipsDeTipos(ESPECIES[m.sp]));
    if (m.shiny) { const s = el('i', 'el sh'); s.append(elIcone('brilho', '#fff4dc'), 'Prismático'); etq.append(s); }
    if (st) { const [ic, cor] = ICONE_DA_CONDICAO[st.id], s = el('i', 'el st'); s.append(elIcone(ic, cor), STATUS[st.id].nome); s.title = 'Condição: ' + STATUS[st.id].nome; cond.append(s); }
    if (b.acesa) { const s = el('i', 'el cor'), L = ELEMENTOS[elemento(m)]; s.style.setProperty('--cor', L.cor); s.append(elIcone('i_luz_' + elemento(m), L.cor), `${FORMAS_DA_LUZ[b.acesa.n].nome} · ${b.acesa.t}`); s.title = 'Turnos que faltam para a luz acabar'; cond.append(s); }
    if (b.protege > 0) { const s = el('i', 'el bom'); s.append(elIcone('escudo', '#22b8a6'), 'Protegido'); cond.append(s); }
    for (const [k, ic, cor, t] of PRONTOS) if (b[k] === true || b[k] > 0) { const s = el('i', 'el ' + (k === 'preso' ? 'ruim' : 'bom')); s.append(elIcone(ic, cor), t); cond.append(s); }
    if (b.cor) { const s = el('i', 'el cor'), L = ELEMENTOS[b.cor.el]; s.style.setProperty('--cor', L.cor); s.append(elIcone('i_luz_' + b.cor.el, L.cor), 'Luz ' + L.nome); s.title = `Um golpe de outra luz faz uma mistura`; cond.append(s); }   // 0.10.0: a cor que ficou no corpo
    if (!meu && B.s.jogada) { const s = el('i', 'el jog'), L = ELEMENTOS[B.s.jogada.el]; s.style.setProperty('--cor', L.cor); s.append(elIcone('i_luz_' + B.s.jogada.el, L.cor), 'Vem aí: ' + B.s.jogada.nome); cond.append(s); }
    if (!meu && B.s.regra) { const s = el('i', 'el reg'); s.append(elIcone(B.s.regra.icone, '#4fd0e0'), B.s.regra.nome); s.title = B.s.regra.desc; cond.append(s); }
    for (const [k, v] of Object.entries(b.buffs || {})) if (v.n) { const s = el('i', 'el ' + (v.n > 0 ? 'bom' : 'ruim'), `${SIGLA[k]} ${v.n > 0 ? '▲' : '▼'}${Math.abs(v.n) > 1 ? Math.abs(v.n) : ''}`); s.title = `${NOME_ATTR[k]} ${v.n > 0 ? 'aumentada' : 'reduzida'}`; cond.append(s); }
  }
  if (outra) vida.classList.add('ja');   // outra criatura entrou: a barra já aparece no lugar, sem deslizar
  fita.className = corDaVida(p); fita.style.width = rastro.style.width = p * 100 + '%';
  if (outra) { void vida.offsetWidth; vida.classList.remove('ja'); }
  q('.hp').textContent = meu ? Math.max(0, hp) + '/' + a.hp : Math.ceil(p * 100) + '%';
  c.querySelectorAll('.en i').forEach((x, i) => x.classList.toggle('c', i < (b.en || 0)));
  if (meu) q('.xp i').style.width = Math.min(1, m.xp / XP.paraSubir(m.lv)) * 100 + '%';
  // o time: uma bolinha por criatura (dourada = em campo, cinza = desmaiada); sozinha, não aparece
  const time = B.s.lados[lado].time, tm = q('.tm'), tk = time.map((x, i) => (x.hp > 0 ? 1 : 0) + (i === B.s.lados[lado].ativo ? 2 : 0)).join('');
  if (tm.dataset.k !== tk) { tm.dataset.k = tk; tm.textContent = ''; if (time.length > 1) time.forEach((x, i) => tm.append(el('i', x.hp <= 0 ? 'x' : i === B.s.lados[lado].ativo ? 'a' : ''))); }
}
// B.ver = a vida que os cartões mostram enquanto um turno é animado (ver animar); fora disso vale a vida de verdade
// 1.16: com um quarto da vida ou menos, a criatura em cena fica cansado (ofega, sua); quem desenha é a cena
function telas() { for (const [l, id] of [[1, '#cIni'], [0, '#cMeu']]) { const m = ativo(B.s, l), hp = B.ver ? B.ver[l] : m.hp; (l ? A.ini : A.meu).fraca = hp > 0 && hp <= atributos(m).hp * 0.25; cartao($(id), m, l, [B.n, l, B.s.lados[l].ativo, m.sp, m.est].join(), hp); } }
// Os sinais no corpo de cada criatura (a condição e a proteção). Durante o turno eles andam com os eventos (a marca nasce quando a condição pega e some
// quando ela passa); fora dele valem os do estado. Assim nada vaza para quem entra depois, nem para a próxima batalha (a cena é zerada ao montar).
function sinais() { for (const l of [0, 1]) { const m = ativo(B.s, l), a = l ? A.ini : A.meu, b = m.b || {}, vivo = m.hp > 0; a.cond = vivo && b.status ? b.status.id : null; a.escudo = vivo && b.protege > 0; const f = vivo && b.acesa ? FORMAS_DA_LUZ[b.acesa.n] : null; a.forma = f ? 1 : 0; a.tam = f ? f.tamanho : 1; a.corForma = ELEMENTOS[elemento(m)].cor; } }
const semSinais = a => { a.cond = null; a.escudo = false; a.forma = 0; a.tam = 1; };
// o botão Acender, na cena, ao lado do cartão: uma vez por batalha, junto com o golpe escolhido
function botaoAcender(ligado) { const b = $('#bAcende'), n = B && ligado && !B.pvp && !B.tutorial ? podeAcender(B.s, 0) : -1; b.hidden = n < 0; if (n < 0) return; const f = FORMAS_DA_LUZ[n], cor = ELEMENTOS[elemento(ativo(B.s, 0))].cor; b.style.setProperty('--cor', cor); b.classList.toggle('on', !!B.acende); b.setAttribute('aria-pressed', !!B.acende); b.querySelector('b').textContent = B.acende ? f.nome : 'Acender'; b.querySelector('i').textContent = B.acende ? 'escolha o golpe' : `+${Math.round((f.forca - 1) * 100)}% por ${ACESA_TURNOS} turnos`; b.title = `${f.nome}: a criatura cresce e fica mais forte por ${ACESA_TURNOS} turnos. Uma vez por batalha (tecla L)`; b.querySelector('canvas').replaceWith(elIcone('i_luz_' + elemento(ativo(B.s, 0)), cor)); b.onclick = () => { B.acende = !B.acende; tocar(B.acende ? 'sobe' : 'clique'); menu(true); $('#bLog').textContent = pergunta(); }; }
const COR_DA_DOR = { queimando: '#ffb070' };
let batalhas = 0;   // número da batalha: cartão de outra batalha não desliza a barra

// ---------- a pilha da lanterna ----------
const PILHAS = ['comum', 'arcana', 'soberana'], GUARDA_PILHA = 'lumorya-pilha';
// a pilha que está na lanterna: a última escolhida, se ainda houver; senão a mais simples que houver
export function pilhaEscolhida() { const it = J.jogador.itens, tem = PILHAS.filter(t => it['caixa_' + t] > 0); let q = null; try { q = localStorage.getItem(GUARDA_PILHA); } catch (e) { /* sem armazenamento */ } return tem.includes(q) ? q : tem[0] || null; }
const porPilha = t => { try { localStorage.setItem(GUARDA_PILHA, t); } catch (e) { /* sem armazenamento */ } };
export const pct = v => (v >= 0.1 ? Math.round(v * 100) : Math.round(v * 1000) / 10).toString().replace('.', ',') + '%';
const chancePct = (alvo, t) => pct(chanceCaptura(alvo, t, J.jogador.lumbra || 0));
function icoLumbra(tipo, barras = 4) { const s = telaDaLumbra(J.jogador.lumbra, tipo, barras, true), cv = Object.assign(el('canvas', 'ico pint lumb'), { width: s.width, height: s.height }); if (!barras) cv.style.filter = 'grayscale(1)'; cv.getContext('2d').drawImage(s, 0, 0); return cv; }
// escolher a pilha: a lanterna grande muda de cor na hora. Devolve o tipo, ou null em Voltar.
function escolherPilha(alvo) {
  return new Promise(res => {
    const it = J.jogador.itens, caixa = $('#painel .caixa'), c = $('#pC'), b = $('#pB'); caixa.className = 'caixa pilhas'; $('#pT').textContent = 'Qual pilha usar?'; c.textContent = ''; b.textContent = ''; let sel = pilhaEscolhida();
    const vitrine = el('div', 'lumbraG'), lista = el('div', 'opc'), fim = v => { $('#painel').hidden = true; caixa.className = 'caixa'; res(v); };
    const pinta = () => {
      const s = telaDaLumbra(J.jogador.lumbra, sel, 4), cv = Object.assign(el('canvas'), { width: s.width, height: s.height }); cv.getContext('2d').drawImage(s, 0, 0); vitrine.textContent = ''; vitrine.style.setProperty('--luz', COR_DA_PILHA[sel][1]); vitrine.append(cv, el('i')); if (J.jogador.lumbra) vitrine.append(el('b', '', '+' + J.jogador.lumbra));
      lista.textContent = ''; for (const t of PILHAS) { const n = it['caixa_' + t] || 0, x = el('button', t === sel ? 'on' : ''); x.type = 'button'; x.disabled = !n; x.dataset.pilha = t; x.style.setProperty('--luz', COR_DA_PILHA[t][1]); x.append(quadroDoItem('caixa_' + t), el('b', '', chancePct(alvo, t)), el('i', '', `${CAIXAS[t].nome.replace('Pilha de ', '')} ×${n}`)); x.onclick = () => { sel = t; porPilha(t); tocar('lanterna_carga'); pinta(); }; lista.append(x); }
    };
    pinta(); c.append(vitrine, lista); const bonus = bonusDaVida(alvo); if (bonus) c.append(el('p', 'bonusVida', `${bonus.nome}: chance +${Math.round((bonus.vezes - 1) * 100)}%`)); const vai = el('button', 'pri', 'Apontar'), v = el('button', 'volta', 'Voltar'); vai.type = v.type = 'button'; vai.onclick = () => { porPilha(sel); fim(sel); }; v.onclick = () => fim(null); b.append(vai, v); $('#painel').hidden = false;
  });
}

// ---------- menu de comandos ----------
// o que o golpe faz além do dano, em poucas palavras (aparece no botão)
export function efeitoCurto(h) {
  const f = h.efeito || {}, p = [], pc = x => Math.round(x * 100) + '%', S = (o, quem) => { for (const k in o) p.push(`${quem}${SIGLA[k]} ${o[k] > 0 ? '+' : '−'}${Math.abs(o[k])}`); };
  if (f.status) p.push((f.chance ?? 1) < 1 ? `${pc(f.chance)} ${STATUS[f.status].nome.toLowerCase()}` : `deixa ${STATUS[f.status].nome.toLowerCase()}`); if (f.sorteia) p.push('uma condição ao acaso');
  if (f.golpes) p.push(`${f.golpes} golpes`); if (f.brecha) p.push('+45% com a condição'); if (f.ignora) p.push('fura a defesa'); if (f.certeiro) p.push('nunca erra');
  if (f.cura) p.push(`cura ${pc(f.cura)}`); if (f.regen) p.push('recupera aos poucos'); if (f.dreno) p.push(`rouba ${pc(f.dreno)}`); if (f.recuo) p.push(`recuo ${pc(f.recuo)}`);
  if (f.protege) p.push(f.protege > 1 ? `protege ${f.protege} turnos` : 'protege'); if (f.desvia) p.push('desvia do próximo'); if (f.devolve) p.push('devolve metade'); if (f.reforco) p.push('próximo golpe +70%');
  if (f.limpa) p.push('tira condição'); if (f.apaga) p.push('apaga reforços'); if (f.prende) p.push('prende 3 turnos'); if (f.energia) p.push(`+${f.energia} energia`); if (f.tira) p.push(`tira ${f.tira} de energia`);
  S(f.sobe, ''); S(f.baixa, 'rival: '); return p.join(' · ');
}
const TIPO = { ataque: 'Ataque', suporte: 'Apoio' };
const explicar = id => { const h = HABILIDADES[id]; return `${h.nome}: ${h.desc}`; };
const pergunta = () => B.s.jogada ? `Vem aí: ${B.s.jogada.nome} (${B.s.jogada.desc}). Proteja, troque ou quebre!` : B.acende ? `Escolha o golpe: ${nomeDe(ativo(B.s, 0), 0)} acende antes de atacar.` : B.contida ? 'Força contida: o golpe não derruba.' : `O que ${nomeDe(ativo(B.s, 0), 0)} faz?`;
function menu(ligado) {
  const M = $('#bMenu'), eu = ativo(B.s, 0), alvo = ativo(B.s, 1); M.textContent = ''; M.classList.toggle('off', !ligado); botaoAcender(ligado);
  const gh = M.appendChild(el('div', 'golpes')), ga = M.appendChild(el('div', 'acoes'));
  const bt = (pai, cls, fn, off) => { const b = el('button', cls); b.type = 'button'; b.disabled = !!off; b.onclick = fn; pai.appendChild(b); return b; };
  eu.hab.forEach((id, i) => {
    const h = HABILIDADES[id], sup = h.tipo === 'suporte', mis = !sup && alvo.b.cor && mistura(alvo.b.cor.el, h.el), mult = sup ? 1 : multElemento(h.el, tipos(alvo)), ic = iconeDoGolpe(id), pode = podeUsar(eu, id), falta = h.custo > eu.b.en;
    let segurou = false, relogio = 0;
    const b = bt(gh, 'hab' + (ehSupremo(id) ? ' sup' : '') + (mult > 1 ? ' vant' : mult < 1 ? ' fraco' : '') + (mis ? ' mis' : '') + (B.contida && !sup ? ' leve' : ''), () => { if (segurou) { segurou = false; return; } const acende = !!B.acende; B.acende = false; turno({ t: 'hab', id, contida: !!B.contida, acende }); }, !pode);
    b.style.setProperty('--cor', ic.cor); b.dataset.hab = id;
    const q = el('span', 'ic'); q.append(elIcone(ic.nome, ic.cor, '', ic.marca));
    const tx = el('span', 'tx'), dt = el('span', 'dt'), f = el('i', 'f', sup ? 'Apoio' : `Força ${h.efeito && h.efeito.golpes ? h.efeito.golpes + '×' : ''}${h.poder}`), e = el('i', 'e' + (falta ? ' falta' : ''));
    e.append(elIcone('energia', falta ? '#e23d2f' : '#1f9fe0'), String(h.custo)); e.title = h.custo ? `Gasta ${h.custo} de energia` : 'Não gasta energia'; dt.append(f, e);
    tx.append(el('b', '', h.nome), dt, el('span', 'ef', mis ? `Mistura: ${mis.nome}` : efeitoCurto(h) || TIPO[h.tipo]));
    b.append(q, tx);
    if (mult !== 1) { const v = el('span', 'vt'); v.append(el('i', '', mult > 1 ? '▲' : '▼'), el('em', '', '×' + String(mult).replace('.', ','))); v.title = mult > 1 ? `Vantagem de luz: ${Math.round((mult - 1) * 100)}% a mais de dano` : `Desvantagem de luz: ${Math.round((1 - mult) * 100)}% a menos de dano`; b.append(v); }
    b.append(el('kbd', '', String(i + 1)));
    b.title = explicar(id);
    // passar o mouse (ou segurar o dedo) explica o golpe na pilha de fala, sem usar
    b.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse' && B && !B.ocupado) $('#bLog').textContent = explicar(id); });
    b.addEventListener('pointerleave', ev => { clearTimeout(relogio); if (ev.pointerType === 'mouse' && B && !B.ocupado) $('#bLog').textContent = pergunta(); });
    b.addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse') return; segurou = false; relogio = setTimeout(() => { segurou = true; if (B && !B.ocupado) $('#bLog').textContent = explicar(id); }, 420); });
    for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => clearTimeout(relogio));
  });
  if (J.umaFila !== eu.hab.length < 3) { J.umaFila = eu.hab.length < 3; dispatchEvent(new Event('resize')); }   // um ou dois golpes cabem numa fila: sobra mais tela para a cena
  gh.dataset.n = eu.hab.length;   // 1.18: sem lugares vazios; com menos de quatro golpes, os que existem crescem e ocupam o espaço todo
  const it = J.jogador.itens, caixas = PILHAS.filter(t => it['caixa_' + t] > 0), n = caixas.reduce((a, t) => a + it['caixa_' + t], 0), sel = B.s.tipo === 'selvagem';
  const acao = (cls, icone, cor, nome, sub, tecla, fn, off) => { const b = bt(ga, 'acao ' + cls, fn, off), t = el('span', 'tx'); t.append(el('b', '', nome)); if (sub) t.append(el('span', '', sub)); b.append(elIcone(icone, cor), t, el('kbd', '', tecla)); b.dataset.tecla = tecla.toLowerCase(); return b; };
  const pilha = pilhaEscolhida(), segura = seguraNivel(alvo, J.jogador.lumeiro.lv), lb = acao('cx', 'caixa', '#d9a05a', 'Lumbra', !sel ? '' : !segura ? 'nível alto' : pilha ? chancePct(alvo, pilha) : 'sem pilha', 'C', () => turno({ t: 'caixa' }), !sel || !n || !segura);
  lb.querySelector('canvas').replaceWith(icoLumbra(pilha || 'comum', pilha ? 4 : 0));
  acao('', 'pocao', '#e2553d', 'Item', '', 'I', () => turno({ t: 'item' }), !!B.pvp || !Object.keys(it).some(k => ITENS[k] && ITENS[k].cat === 'consumivel' && it[k] > 0));
  acao('', 'time', '#22b8a6', 'Trocar', '', 'T', () => turno({ t: 'trocar' }), !B.s.lados[0].time.some(m => m.hp > 0 && m !== eu));
  if (sel && !B.lendario) { const b = acao('cont' + (B.contida ? ' on' : ''), 'i_mao', '#ffd98a', 'Conter', '', 'G', () => { B.contida = !B.contida; tocar(B.contida ? 'protege' : 'clique'); menu(true); $('#bLog').textContent = pergunta(); }); b.title = 'Com a força contida, o golpe bate menos e nunca derruba a criatura'; b.setAttribute('aria-pressed', !!B.contida); }   // 0.10.0
  ga.dataset.n = sel && !B.lendario ? 5 : 4;
  acao('', sel ? 'vento' : 'bandeira', '#8a7fd6', sel ? 'Fugir' : 'Desistir', sel && B.feroz ? 'ela não deixa' : '', 'F', () => turno({ t: sel ? 'fugir' : 'desistir' }), sel && B.feroz);
}
// lista de escolha no painel: devolve o índice escolhido, ou null em Voltar. Cada opção: { txt } ou { no: elemento pronto }, mais off.
function escolher(titulo, opcoes, voltar = true) {
  return new Promise(res => {
    $('#painel .caixa').className = 'caixa'; $('#pT').textContent = titulo; const c = $('#pC'), b = $('#pB'); c.textContent = ''; b.textContent = '';
    opcoes.forEach((o, i) => { const x = el('button', 'linha' + (o.no ? ' rica' : '')); x.type = 'button'; x.disabled = !!o.off; if (o.no) x.append(o.no); else x.textContent = o.txt; x.onclick = () => { $('#painel').hidden = true; res(i); }; c.appendChild(x); });
    if (voltar) { const x = el('button', 'volta', 'Voltar'); x.type = 'button'; x.onclick = () => { $('#painel').hidden = true; res(null); }; b.appendChild(x); }
    $('#painel').hidden = false;
  });
}
export { escolher };
function painel(titulo, linhas, botoes = ['Continuar']) {
  return new Promise(res => {
    $('#painel .caixa').className = 'caixa'; $('#pT').textContent = titulo; const c = $('#pC'), b = $('#pB'); c.textContent = ''; b.textContent = '';
    for (const l of linhas) { if (l instanceof Node) { c.appendChild(l); continue; } const p = document.createElement('p'); p.textContent = l; c.appendChild(p); }   // uma linha pode ser texto ou um pedaço pronto (o retrato da criatura na loja)
    botoes.forEach((t, i) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; if (!i) x.className = 'pri'; x.onclick = () => { $('#painel').hidden = true; res(i); }; b.appendChild(x); });
    $('#painel').hidden = false;
  });
}
export { painel };
// uma linha de criatura para escolher: retrato, nome, nível, barra de vida e como ela está
function linhaCriatura(m, i) {
  const a = atributos(m), no = el('span', 'lc'), t = el('span', 't'), st = m.b && m.b.status, sit = m.hp <= 0 ? 'desmaiou' : B && i === B.s.lados[0].ativo ? 'em campo' : st ? STATUS[st.id].nome.toLowerCase() : '';
  const l1 = el('span', 'l1'); l1.append(el('b', '', nomeProprio(m)), el('em', '', 'Nv ' + m.lv), chipsDeTipos(ESPECIES[m.sp], true));
  const l2 = el('span', 'l2'); l2.append(barra(m.hp / a.hp, corDaVida(m.hp / a.hp)), el('i', '', `${Math.max(0, m.hp)}/${a.hp}${sit ? ' · ' + sit : ''}`));
  const cor = B && m.hp > 0 && i !== B.s.lados[0].ativo && ativo(B.s, 1).b && ativo(B.s, 1).b.cor, mis = cor && mistura(cor.el, elemento(m)); if (mis) l1.append(el('i', 'el tagMis', mis.nome));   // quem faria uma mistura se entrasse agora
  t.append(l1, l2); no.append(retrato(m, 40), t); return { no };
}
const linhaItem = (k, n, extra) => { const no = el('span', 'lc'), t = el('span', 't'), l1 = el('span', 'l1'); l1.append(el('b', '', `${ITENS[k] ? ITENS[k].nome : k}`), el('em', '', '×' + n)); t.append(l1, el('i', 'd', extra || (ITENS[k] ? ITENS[k].desc : ''))); no.append(quadroDoItem(k), t); return { no }; };
const escolherTroca = obrigatoria => escolher('Quem entra na batalha?', B.s.lados[0].time.map((m, i) => ({ ...linhaCriatura(m, i), off: m.hp <= 0 || i === B.s.lados[0].ativo })), !obrigatoria);

// ---------- entradas em cena ----------
// a criatura chega como luz, do lado de quem a chamou (lado 0 = eu, da esquerda; 1 = o rival, da direita), e toma forma no tablado
async function soltar(lado) {
  const P = posicoes(), p = lado === 0 ? P.meu : P.ini, a = lado === 0 ? A.meu : A.ini, k = lado === 0 ? -1 : 1, x0 = p.x + k * 70, y0 = p.y - 46;
  const cor = ELEMENTOS[elemento(ativo(B.s, lado))].brilho || '#fff3d6', bola = A.bola = { x: x0, y: y0, cor }; tocar('lanterna_liga', { vol: 0.6 });
  await anima(300, q => { bola.x = x0 + (p.x - x0) * q; bola.y = y0 + (p.y - 20 - y0) * q - Math.sin(q * Math.PI) * 16; });
  A.bola = null; tocar('troca'); estouro(p.x, p.y - 16, cor, 12, 70); A.clarao = Math.max(A.clarao, FX.calmo ? 0.1 : 0.35);
  a.dy = -10; await anima(260, q => { a.s = q < 0.7 ? 1.14 * (q / 0.7) : 1.14 - 0.14 * ((q - 0.7) / 0.3); a.dy = -10 * (1 - q); a.sx = 1 - 0.1 * Math.sin(q * Math.PI); a.sy = 1 + 0.12 * Math.sin(q * Math.PI); a.luz = 1 - q; });
  a.s = a.sx = a.sy = 1; a.dy = a.luz = 0; poeira(p.x, p.y);
  await quique(a, 9, 230);   // 1.16: cai no tablado e quica duas vezes, cada vez mais baixo
}
// dois quiques: achata no chão, sobe esticando, e de novo, mais baixo
function quique(a, alto, ms) {
  return anima(ms, q => { const v = Math.min(1, q / 0.85), u = v < 0.6 ? v / 0.6 : (v - 0.6) / 0.4, h = v < 0.6 ? alto : alto * 0.4, ar = Math.sin(u * Math.PI), chao = Math.max(0, 1 - ar * 3) * (q > 0.85 ? (1 - q) / 0.15 : 1); a.dy = -ar * h; a.sy = 1 + 0.1 * ar - 0.14 * chao; a.sx = 1 - 0.07 * ar + 0.12 * chao; }).then(() => { a.dy = 0; a.sx = a.sy = 1; });
}
// a comemoração da vitória: dois pulinhos com brilhos no alto de cada um
async function comemorar() {
  const a = A.meu, P = posicoes(); if (!(a.s > 0.9) || ativo(B.s, 0).hp <= 0) return; if (a.volta) { await a.volta; a.volta = null; }
  for (const alto of [13, 9]) { estouro(P.meu.x, P.meu.y - 44, alto > 10 ? '#ffc93c' : '#fff3d6', 7, 55); await anima(250, q => { const ar = Math.sin(q * Math.PI), chao = Math.max(0, 1 - ar * 3); a.dy = -ar * alto; a.sy = 1 + 0.14 * ar - 0.16 * chao; a.sx = 1 - 0.09 * ar + 0.13 * chao; }); }
  await anima(80, q => { a.sy = 0.84 + 0.16 * q; a.sx = 1.13 - 0.13 * q; }); a.dy = 0; a.sx = a.sy = 1;
}
// o selvagem pula do mato; o chefe cai do alto e a tela treme
async function surgir(chefe) {
  const P = posicoes(), a = A.ini;
  if (chefe) { a.s = 1; a.dy = -P.ini.y - 70; await anima(360, q => { a.dy = (-P.ini.y - 70) * (1 - q * q); }); a.dy = 0; impacto(true); tocar('rugido', { vol: 0.9 }); estouro(P.ini.x, P.ini.y, '#c9b89a', 18, 90); await anima(220, q => { const o = Math.sin(q * Math.PI); a.sx = 1 + 0.2 * o; a.sy = 1 - 0.18 * o; }); a.sx = a.sy = 1; return; }
  estouro(P.ini.x, P.ini.y - 4, '#7ddc74', 10, 60); a.s = 1; a.sy = 0.25;
  await anima(380, q => { const pouso = q > 0.82 ? Math.sin((q - 0.82) / 0.18 * Math.PI) : 0; a.dy = -Math.sin(q * Math.PI) * 18 + 14 * (1 - Math.min(1, q * 2)); a.sy = Math.min(1, 0.25 + q * 1.6) * (1 - 0.12 * pouso); a.sx = 1 + 0.1 * pouso; });
  a.dy = 0; a.sx = a.sy = 1; poeira(P.ini.x, P.ini.y);
}
// 1.18: a entrada de um lendário — a cena escurece, a câmera chega perto, a silhueta dele desce acesa, e um clarão mostra quem é
async function surgirLenda(m) {
  const P = posicoes(), a = A.ini; FX.escuroAlvo = 0.62; camera(0.2, P.ini.x, P.ini.y - 26); a.luz = 1; a.s = 1; a.dy = -46; tocar('rugido', { vol: 0.7, tom: 0.7 });
  let k = 0; await anima(1500, q => { a.dy = -46 * (1 - q) * (1 - q); a.alfa = Math.min(1, q * 2); if (q > k) { k += 0.06; const g = q * 14; estouro(P.ini.x + Math.cos(g) * 34, P.ini.y - 26 + Math.sin(g) * 16, m.shiny ? '#9fe8ff' : '#ffd24a', 2, 20); } });
  a.luz = 0; a.dy = 0; a.alfa = 1; A.clarao = FX.calmo ? 0.25 : 1; FX.escuroAlvo = 0; impacto(true, true); estrelas(P.ini.x, P.ini.y - 28); estouro(P.ini.x, P.ini.y - 24, '#ffffff', 26, 120); camera(0);
  await faixaDoNome('Lendário', forma(m).nome, m, ELEMENTOS[elemento(m)].cor);
}
// a faixa com o nome de quem chegou (bosses e lendários)
async function faixaDoNome(titulo, nome, m, cor) {
  const c = $('#bCorte'), dur = FX.calmo ? 800 : 1300; c.textContent = ''; c.className = FX.calmo ? 'calmo' : ''; c.style.setProperty('--cor', cor); c.style.setProperty('--dur', dur + 'ms');
  const fx = el('div', 'fx'), tx = el('div', 'tx'); tx.append(el('span', '', titulo), el('b', '', nome)); fx.append(retrato(m, 64), tx); c.append(fx); c.hidden = false; await new Promise(r => setTimeout(r, dur)); c.hidden = true; c.textContent = '';
}
// faixa do golpe supremo: a cena escurece e o nome do golpe atravessa a tela
async function corteSupremo(m, h, id) {
  const ic = iconeDoGolpe(id), c = $('#bCorte'), dur = FX.calmo ? 700 : 1150; c.textContent = ''; c.className = FX.calmo ? 'calmo' : '';
  c.style.setProperty('--cor', ic.cor); c.style.setProperty('--dur', dur + 'ms');
  const fx = el('div', 'fx'), tx = el('div', 'tx'); tx.append(el('span', '', 'Golpe supremo'), el('b', '', h.nome)); fx.append(retrato(m, 64, { espelha: true }), tx, elIcone(ic.nome, '#fff4dc', '', 2)); c.append(fx); c.hidden = false;
  FX.escuroAlvo = 0.55; tocar('rugido', { vol: 0.8 }); tocar('conquista', { em: 0.15, vol: 0.7 }); grito(m.sp, m.est, { tom: 0.7 });
  await new Promise(r => setTimeout(r, dur)); c.hidden = true; c.textContent = ''; FX.escuroAlvo = 0;
}
// fecha a tela com faixas, troca o que está por trás e abre de novo (entrar e sair da batalha)
async function cortina(meio) {
  const v = $('#veu'); if (!v) { meio(); return; }
  v.hidden = false; void v.offsetWidth; v.classList.add('on'); await new Promise(r => setTimeout(r, 230)); meio();
  await new Promise(r => setTimeout(r, 90)); v.classList.remove('on'); setTimeout(() => { if (!v.classList.contains('on')) v.hidden = true; }, 240);
}

// ---------- animação dos eventos do motor ----------
async function animar(ev) {
  const P = posicoes();
  // O estado que chega (B.s) já é o do fim do turno. Para a barra só descer quando o golpe acerta, a vida mostrada volta ao começo do turno
  // (vidaAntes) e anda de novo, evento por evento.
  if (!B.ver) B.ver = vidaAntes(B.s, ev); telas();
  let supremo = false, golpe = null;
  for (const e of ev) {
    if (!B) return;   // a batalha foi fechada no meio (a conexão caiu)
    const l = e.lado, a = l === 0 ? A.meu : A.ini, p = l === 0 ? P.meu : P.ini, m = l != null ? ativo(B.s, l) : null, nm = m ? nomeDe(m, l) : '', k0 = l === 0 ? 1 : -1;   // k0: para que lado esta criatura olha
    if (a && a.volta) { await a.volta; a.volta = null; }
    if (e.t === 'usa') {
      camera(0); const h = HABILIDADES[e.hab], k = l === 0 ? 1 : -1, alvo = l === 0 ? P.ini : P.meu, fis = h.slot === 'basico', vx = alvo.x - p.x, vy = alvo.y - p.y, f = fis ? 0.58 : 0.13; supremo = ehSupremo(e.hab); golpe = h;
      const grau = supremo ? 2 : h.custo >= 4 ? 1 : 0, cor = h.el ? ELEMENTOS[h.el].cor : '#fff3d6';
      if (supremo) { $('#bLog').textContent = `${nm} reúne toda a sua força...`; await corteSupremo(m, h, e.hab); if (!B) return; }
      await dizer(`${nm} usou ${h.nome}!`, 480);
      if (h.tipo === 'suporte') { tocar('apoio'); estouro(p.x, p.y - 22, cor, supremo ? 22 : 10, 40); await anima(220, q => { const o = Math.sin(q * Math.PI); a.sy = 1 + 0.12 * o; a.sx = 1 - 0.08 * o; }); a.sx = a.sy = 1; }
      else {
        // 1.16: antecipação (recua e encolhe; no golpe forte, treme juntando força com a cena mais escura), bote esticado deixando vultos
        // (o físico vai até encostar no alvo e chega junto com o efeito; o mágico só dá o tranco do disparo) e volta com um pulinho.
        if (h.visual && (!fis || supremo)) carga(h.visual, p.x, p.y - 24, supremo ? 0.4 : 0.19, grau);
        if (supremo) FX.escuroAlvo = 0.34;
        await anima(supremo ? 400 : fis ? 150 : 190, q => { const o = q * (2 - q), t = supremo && !FX.calmo ? Math.sin(q * 70) * 1.3 * q : 0; a.dx = -vx * 0.07 * o + t; a.dy = -vy * 0.07 * o; a.sx = 1 + 0.2 * o; a.sy = 1 - 0.18 * o; });
        tocar(somDoGolpe(h.el)); FX.escuroAlvo = 0; if (supremo) estouro(p.x, p.y - 24, cor, 20, 100); if (fis) poeira(p.x, p.y);
        a.vulto = 0.32;
        // o físico sai na frente e o efeito nasce dele 70 ms depois, já perto do alvo: os dois chegam juntos (o bote dura 70 ms + a viagem curta do efeito)
        const espera = fis && h.visual ? 70 : 0, bote = fis ? Math.max(140, espera + duracaoDoGolpe(h.visual, true) * 1000 - 20) : 120;
        await Promise.all([anima(bote, q => { const o = q * (0.4 + 0.6 * q); a.dx = vx * (-0.07 + (f + 0.07) * o); a.dy = vy * (-0.07 + (f + 0.07) * o); a.sx = 1.2 - 0.34 * q; a.sy = 0.82 + 0.38 * q; }),
          dorme(espera).then(() => lancar(h.visual, { x: p.x + k * 10, y: p.y - 24 }, { x: alvo.x, y: alvo.y - 22 }, fis, grau))]);
        if (!h.visual) batida(alvo.x, alvo.y - 22, k);   // golpe de corpo: corte e estrela no alvo
        if (supremo) { A.clarao = Math.max(A.clarao, FX.calmo ? 0.15 : 0.8); estouro(alvo.x, alvo.y - 24, cor, 26, 130); estouro(alvo.x, alvo.y - 24, '#ffffff', 12, 80); }
        a.volta = anima(fis ? 210 : 170, q => { const r = 1 - q; a.dx = vx * f * r; a.dy = vy * f * r - (fis ? Math.sin(q * Math.PI) * 7 : 0); a.sx = 0.86 + 0.14 * q; a.sy = 1.2 - 0.2 * q; }).then(() => { a.dx = a.dy = 0; a.sx = a.sy = 1; });   // volta ao lugar enquanto o alvo sente o golpe
      }
    }
    else if (e.t === 'dano') {
      const z = l === 0 ? -1 : 1, forte = e.crit || supremo, g = forte ? 1.5 : 1; tocar(e.crit ? 'critico' : 'dano'); if (l === 0) vibrar(forte ? 60 : 25);
      if (e.status) a.pisca = 0.16; else { impacto(e.crit, supremo); if (forte || e.mult > 1) tranco(forte ? 0.12 : 0.06, p.x, p.y - 26); a.branco = forte ? 0.27 : 0.09; }   // o acerto: a cena congela, a câmera treme e o alvo pisca em branco (no crítico, o dobro; no golpe forte, mais ainda)
      B.ver[l] -= e.v; estouro(p.x, p.y - 24, e.status ? COR_DA_DOR[e.status] || '#ff8a2e' : '#fff3d6', forte ? 14 : 8);
      numero(p.x, p.y - 50, '-' + e.v, e.status ? COR_DA_DOR[e.status] || '#ffb070' : e.crit ? '#ffc93c' : '#fff', { g: e.crit, rot: e.status ? '' : e.crit ? 'CRÍTICO!' : e.mult > 1 ? 'VANTAGEM' : e.mult < 1 ? 'FRACO' : e.protegido ? 'PROTEGIDO' : '', corRot: e.crit ? '#ffc93c' : e.mult > 1 ? '#8be37f' : '#c9bfd6' }); telas();
      if (e.crit && !FX.calmo) A.clarao = Math.max(A.clarao, 0.3);
      // 1.16: o tranco — o corpo é jogado para trás, amassa, tomba um pouco e volta balançando (a dor da condição é só um estremecer)
      if (e.status) await anima(220, q => { const r = 1 - q, o = Math.cos(q * 9.4) * r; a.dx = Math.sin(q * 22) * 2 * r; a.sx = 1 + 0.09 * o; a.sy = 1 - 0.08 * o; });
      else await anima(300, q => { const r = 1 - q, o = Math.cos(q * 9.4) * r; a.dx = z * 9 * g * r * Math.abs(Math.cos(q * 4.7)); a.dy = -z * 3 * g * r; a.sx = 1 + 0.2 * o; a.sy = 1 - 0.18 * o; a.rot = z * 0.13 * g * r * Math.cos(q * 6.3); });
      a.dx = a.dy = a.rot = 0; a.sx = a.sy = 1;
      if (e.confuso) await dizer(`${nm} acertou a si mesmo!`, 560); else if (e.devolvido) await dizer(`${nm} levou parte do golpe de volta!`, 560); if (e.crit) await dizer('Golpe crítico!', 420); if (e.mult > 1) await dizer('Vantagem de luz: pegou em cheio!', 560); else if (e.mult < 1) await dizer('Desvantagem de luz: pegou de raspão.', 560); if (e.recuo) await dizer(`${nm} se machucou com o impacto!`, 520);
    }
    // 1.16: a condição passa a aparecer no corpo no instante em que pega (a.cond; quem desenha é a cena) e fica até passar, a criatura sair ou desmaiar
    else if (e.t === 'status') { tocar('status'); a.cond = e.id; pulsoDaCondicao(e.id, p.x, p.y - 22, p.y, k0); telas(); numero(p.x, p.y - 58, STATUS[e.id].nome.toUpperCase(), ICONE_DA_CONDICAO[e.id][1]); await dizer(`${nm} ${FRASE[e.id]}`, 620); }
    else if (e.t === 'travado') { pulsoDaCondicao(e.id, p.x, p.y - 22, p.y, k0); anima(320, q => { a.dx = Math.sin(q * 26) * 2 * (1 - q); }).then(() => { a.dx = 0; }); await dizer(`${nm} não consegue agir!`, 620); }
    else if (e.t === 'sofre') { tocar('status', { vol: 0.6 }); pulsoDaCondicao(e.id, p.x, p.y - 22, p.y, k0); await dizer(`${nm} sofre com ${STATUS[e.id].nome.toLowerCase()}!`, 480); }
    else if (e.t === 'passou' || e.t === 'acordou') { if (a.cond) estouro(p.x, p.y - 26, '#fff3d6', 6, 36); a.cond = null; telas(); await dizer(`${nm} se recuperou.`, 480); }
    else if (e.t === 'cura') { B.ver[l] += e.v; tocar('cura_b'); estouro(p.x, p.y - 24, '#7ddc74', 8); sinalDeCura(p.x, p.y - 24); numero(p.x, p.y - 50, '+' + e.v, '#8be37f'); telas(); await dizer(`${nm} recuperou ${e.v} de vida!`, 560); }
    else if (e.t === 'protege') { tocar('protege'); a.escudo = true; sinalDeEscudo(p.x, p.y - 22); estouro(p.x, p.y - 24, '#22b8a6', 10, 50); telas(); await dizer(`${nm} se protegeu!`, 560); }
    else if (e.t === 'errou') { tocar('nao'); await dizer(`${nm} errou o golpe!`, 560); }
    else if (e.t === 'desviou') { a.vulto = 0.3; await anima(260, q => { a.dx = -k0 * 20 * Math.sin(q * Math.PI); a.dy = -8 * Math.sin(q * Math.PI); }); a.dx = a.dy = 0; await dizer(`${nm} desviou!`, 480); }
    else if (e.t === 'confundiu') { pulsoDaCondicao('confuso', p.x, p.y - 22, p.y, k0); await dizer(`${nm} está confuso...`, 480); }
    else if (e.t === 'devolveu') { sinalDeEscudo(p.x, p.y - 22); await dizer(`${nm} devolveu o golpe!`, 480); }
    else if (e.t === 'prendeu') { tocar('status'); telas(); await dizer(`${nm} está preso: não dá para sair!`, 620); }
    else if (e.t === 'preso') { tocar('nao'); await dizer(`${nm} está preso e não consegue sair!`, 620); }
    else if (e.t === 'apagou') { estouro(p.x, p.y - 26, '#c9bfd6', 8, 40); telas(); await dizer(`${nm} perdeu os reforços!`, 520); }
    else if (e.t === 'energia') { tocar(e.v > 0 ? 'sobe' : 'desce'); numero(p.x, p.y - 58, `ENERGIA ${e.v > 0 ? '+' : '−'}${Math.abs(e.v)}`, e.v > 0 ? '#8fd8ff' : '#ff8f7a'); telas(); await dizer(e.v > 0 ? `${nm} ganhou energia!` : `${nm} perdeu energia!`, 480); }
    else if (e.t === 'pronto') { tocar('protege'); estouro(p.x, p.y - 24, '#ffe07a', 8, 44); telas(); await dizer({ desvia: `${nm} vai desviar do próximo golpe!`, devolve: `${nm} vai devolver o próximo golpe!`, reforco: `${nm} juntou luz: o próximo golpe é mais forte!`, regen: `${nm} vai se recuperar aos poucos!` }[e.que], 560); }
    else if (e.t === 'teimou') await dizer(`${nm} não obedeceu!`, 620);
    else if (e.t === 'buff') {
      const G = golpe && golpe.efeito || {}, d = (G.sobe || {})[e.attr] || (G.baixa || {})[e.attr] || 0, sobe = d ? d > 0 : e.n > 0;   // para onde o atributo andou neste golpe (e.n é só onde ele ficou)
      if (e.mudou) { tocar(sobe ? 'sobe' : 'desce'); sinalDeAtributo(p.x, p.y - 26, sobe); numero(p.x, p.y - 58, `${SIGLA[e.attr]} ${sobe ? '▲' : '▼'}`, sobe ? '#8be37f' : '#ff8f7a'); telas(); }
      await dizer(e.mudou ? `${ATTR[e.attr]} de ${nm} ${sobe ? 'subiu' : 'caiu'}!` : `${ATTR[e.attr]} de ${nm} não muda mais.`, 560);
    }
    else if (e.t === 'falhou') { tocar('nao'); await dizer('Faltou energia!', 520); }
    else if (e.t === 'desmaiou') {   // 1.16: tomba para trás, bate no chão levantando poeira e some
      semSinais(a); a.fraca = false; if (m) grito(m.sp, m.est, { tom: 0.8, vol: 0.8 }); tocar('desmaio', { em: 0.12 }); let caiu = false;
      await anima(460, q => { const c = Math.min(1, q / 0.5), o = c * c, quica = c >= 1 && q < 0.72 ? Math.sin((q - 0.5) / 0.22 * Math.PI) : 0; a.rot = -k0 * (1.5 * o - 0.12 * quica); a.dx = -k0 * 7 * o; a.dy = -9 * o - 2 * quica; a.sy = 1 - 0.08 * o; a.alfa = q < 0.66 ? 1 : 1 - (q - 0.66) / 0.34; if (c >= 1 && !caiu) { caiu = true; poeira(p.x - k0 * 16, p.y + 2); } });
      a.s = 0; a.rot = a.dx = a.dy = 0; a.alfa = a.sy = 1; telas(); await dizer(`${nm} desmaiou!`, 620);
    }
    else if (e.t === 'troca') { a.s = 0; semSinais(a); telas(); await soltar(l); grito(ativo(B.s, l).sp, ativo(B.s, l).est); await dizer(l ? `${nomeDe(ativo(B.s, l), l)} entrou!` : `${nomeDe(ativo(B.s, l), l)}, é com você!`, 520); }
    else if (e.t === 'mistura') { const ca = ELEMENTOS[e.a].cor, cb = ELEMENTOS[e.b].cor; tocar('sobe', { tom: 1.25 }); for (let i = 0; i < 2; i++) { estouro(p.x - 12 + i * 24, p.y - 28, i ? cb : ca, 16, 95); } estrelas(p.x, p.y - 30); A.clarao = Math.max(A.clarao, FX.calmo ? 0.1 : 0.4); numero(Math.round((P.ini.x + P.meu.x) / 2), Math.round(P.ini.y * 0.62 + P.meu.y * 0.38), e.nome.toUpperCase(), cb, { g: true, rot: 'MISTURA DE LUZES', corRot: ca }); await dizer(`${e.nome}: ${ELEMENTOS[e.a].nome} com ${ELEMENTOS[e.b].nome}!`, 720); }   // 0.10.0
    else if (e.t === 'jogada') { const L = ELEMENTOS[e.el]; tocar('rugido', { vol: 0.5, tom: 1.2 }); FX.escuroAlvo = 0.4; camera(0.12, p.x, p.y - 24); carga(HABILIDADES[ativo(B.s, 1).hab[0]].visual, p.x, p.y - 24, 0.5, 2); estouro(p.x, p.y - 30, L.cor, 22, 70); telas(); await dizer(e.txt, 1500); numero(Math.round((P.ini.x + P.meu.x) / 2), Math.round(P.ini.y * 0.62 + P.meu.y * 0.38), e.nome.toUpperCase(), L.brilho || L.cor, { g: true, rot: 'NO PRÓXIMO TURNO', corRot: '#fff3d6' }); await dizer(`${e.nome} vem no próximo turno!`, 1000); FX.escuroAlvo = 0; camera(0); }
    else if (e.t === 'acendeu') {   // cresce com um clarão da luz dela
      const f = FORMAS_DA_LUZ[e.n], el = elemento(ativo(B.s, l)), cor = ELEMENTOS[el].cor; a.corForma = cor; tocar('acende', { fixo: true }); FX.escuroAlvo = 0.35; camera(0.14, p.x, p.y - 26); await dizer(`${nm} está acendendo...`, 420); A.clarao = Math.max(A.clarao, FX.calmo ? 0.1 : 0.45); estouro(p.x, p.y - 26, cor, 26, 110); estrelas(p.x, p.y - 34);
      await anima(FX.calmo ? 120 : 420, q => { a.forma = q; a.tam = 1 + (f.tamanho - 1) * (1 - Math.pow(1 - q, 3)) + Math.sin(q * Math.PI) * 0.08; }); a.forma = 1; a.tam = f.tamanho; numero(p.x + 6, p.y - 118, f.nome.toUpperCase(), '#fff1c4', { g: true, rot: 'FORMA DA LUZ', corRot: '#fff3d6' }); telas(); await dizer(`${nm} virou ${f.nome}: mais forte por ${ACESA_TURNOS} turnos!`, 760); FX.escuroAlvo = 0; camera(0); }
    else if (e.t === 'apagou_luz') { tocar('apaga'); const t0 = a.tam; await anima(360, q => { a.forma = 1 - q; a.tam = t0 + (1 - t0) * q; }); a.forma = 0; a.tam = 1; estouro(p.x, p.y - 20, a.corForma, 8, 34); telas(); await dizer(`A luz de ${nm} voltou ao normal.`, 520); }
    else if (e.t === 'quebrou') { tocar('critico'); impacto(true); estrelas(p.x, p.y - 28); estouro(p.x, p.y - 26, '#ffffff', 24, 110); numero(p.x, p.y - 58, 'QUEBROU!', '#ffc93c', { g: true }); await dizer(`Você quebrou a jogada! ${nm} perdeu a vez.`, 1100); }
    else if (e.t === 'anuncio') await dizer(e.txt, 700);
    else if (e.t === 'guardiao') { tocar(e.est === 2 ? 'protege' : 'status'); if (!FX.calmo) A.clarao = Math.max(A.clarao, e.est === 2 ? 0.45 : 0.2); estouro(P.ini.x, P.ini.y - 70, e.est === 1 ? '#8fa2d8' : '#ffd86a', e.est === 2 ? 26 : 12, 90); await dizer(e.txt, 1300); }   // 0.9.0
    else if (e.t === 'fuga') { tocar(e.ok ? 'fuga' : 'nao'); await dizer(e.ok ? 'Você escapou em segurança!' : 'Não deu para fugir!', 600); }
    if (!B) return; telas();
  }
  if (B) { if (!B.acabou) B.ver = null; sinais(); telas(); }   // batalha encerrada: os cartões ficam como a luta terminou (o time curado depois de uma derrota só aparece no mapa)
}

// ---------- fluxo ----------
// Toda decisão vem da Sessao (J.ses): aqui só se pede, se anima o que voltou e se mostra o resultado.
const pedir = async (metodo, args) => { const r = await J.pedir(metodo, args); if (B && J.ses.b) B.s = J.ses.b.s; else if (B && r.fim && r.fim.s) B.s = r.fim.s; return r; };
function montar(o) {
  B = { ocupado: true, n: ++batalhas, hist: [], turnoN: 0, dica: 0, hora: J.hora ?? horaDoJogo(), ...o };   // hora: a luz da cena é a do mapa quando a batalha começou
  resetCena(); cenario(B.regiao || 'campo'); J.modo = 'batalha'; $('#bat').hidden = false; if (J.ajustar) J.ajustar(); $('#hud').hidden = true; $('#faixa').hidden = true; J.faixaT = 0; fecharHistorico(); $('#bCorte').hidden = true;
  $('#bLog').textContent = ''; dica(); sinais(); telas(); menu(false);
}
// 0.28.0: a conexão pode cair enquanto a batalha ainda está abrindo. `cortes` conta as quedas: a cena que começou antes de uma delas não monta mais nada, e a abertura termina quieta.
let cortes = 0;
async function abertura(antes, passos) { const c = cortes; await antes(); const b = B; if (!b || c !== cortes) return null; try { await passos(); } catch (e) { if (B === b) throw e; } if (B !== b) return null; return new Promise(res => { B.res = res; pronto(); }); }
const abrirCena = async r => { const c = cortes; await abrirPintura(r.b.regiao); return cortina(() => { if (c !== cortes) return; const b = r.b; montar({ s: J.ses.b ? J.ses.b.s : b.s, nome: b.nome, chefeSelvagem: b.chefeSelvagem, lendario: b.lendario || null, regiao: b.regiao, tutorial: b.tutorial || null }); }); };
// a dica da Anselma no treino e na primeira captura (some fora do tutorial)
function dica() { const d = $('#bDica'), L = B && B.tutorial ? TUTORIAL[B.tutorial === 'treino' ? 'dicaTreino' : 'dicaCaptura'] : null; d.hidden = !L; $('#bLog').hidden = !!L; if (L) { d.textContent = ''; d.append(el('b', '', 'Anselma'), el('span', '', L[Math.min(B.dica, L.length - 1)])); } }
// selv: { ficha, m } (selvagem do mapa) — ou r já aberto pela Sessao (fenda da Yurzo, tutorial)
// Enquanto o pedido está no ar o mapa fica parado (J.encontrando): sem isso, no online, cada quadro mandava outro "encontrar" e o servidor
// respondia "Já em batalha" — o aviso "Sumiu" que aparecia depois da batalha. A pausa vale até a cortina fechar e a batalha existir (B):
// se o mapa voltasse a andar durante a cortina, o lumeiro encostava de novo no selvagem e saía um segundo pedido.
export async function iniciarBatalha(selv, aberta) {
  if (B || J.encontrando) return null;
  let r = aberta;
  if (!r) {
    J.encontrando = true; const modo = J.modo; if (modo === 'mundo') J.modo = 'conversa';
    try { r = await pedir('encontrar', [selv.ficha]); } catch (e) { r = { ok: false, motivo: 'Sem resposta.' }; }
    if (!r.ok) { J.encontrando = false; if (J.modo === 'conversa' && modo === 'mundo') J.modo = 'mundo'; J.selvagensJa = true; J.carencia = 1.5; if (r.motivo !== 'Já em batalha.') faixa('Agora não', r.motivo); return null; }
  }
  tocar('encontro'); return abertura(async () => { try { await abrirCena(r); } finally { J.encontrando = false; } }, async () => {
  B.selv = selv; B.musica = B.lendario ? 'lendario' : 'selvagem'; const m = ativo(B.s, 1);
  if (B.lendario) await surgirLenda(m); else await surgir(false); grito(m.sp, m.est, B.lendario ? { tom: 0.8 } : undefined);
  if (m.shiny) { const P = posicoes(); estouro(P.ini.x, P.ini.y - 28, '#fff', 24, 90); tocar('conquista', { vol: 0.6 }); await dizer('Um brilho diferente... é prismático!', 900); }
  await dizer(B.lendario ? `${nomeDe(m, 1)}, o lendário, olha para você!` : `${nomeDe(m, 1)} apareceu no seu caminho!`, B.lendario ? 900 : undefined);
  await soltar(0); grito(ativo(B.s, 0).sp, ativo(B.s, 0).est); await dizer(`${nomeDe(ativo(B.s, 0), 0)}, é com você!`, 520);
  });
}
// Batalha contra lumeiro, chefe selvagem ou o Cavaleiro: metodo = 'desafiar' | 'chefe' | 'cavaleiro' | 'tutorial'. Resolve com o resultado do fim (ou null se não abriu).
// quem = { nome, fala, cor, visual | imagem }: o mestre entra com faixa diagonal, retrato e uma fala curta.
export async function iniciarDesafio(metodo, args = [], quem = null) {
  if (B) return null;
  const r = await pedir(metodo, args); if (!r.ok) { await painel('Agora não', [r.motivo]); return null; }
  if (r.b && r.b.s && r.b.s.tipo === 'selvagem') return iniciarBatalha(null, r);   // o tutorial da captura abre um selvagem
  tocar('encontro'); return abertura(() => abrirCena(r), async () => { B.fica = metodo === 'desafiarFarol'; B.musica = metodo === 'desafiar' || metodo === 'tutorial' ? 'desafiador' : metodo === 'enfrentarCelestial' ? 'lendario' : 'boss';   // os bosses e o Cavaleiro têm a música mais pesada
  if (quem) { $('#bLog').textContent = `${B.nome} quer batalhar!`; await entrada(quem, FX.calmo, 1500); }
  const astro = metodo === 'enfrentarCelestial';
  await dizer(astro ? `${B.nome} abre os olhos.` : B.chefeSelvagem ? `${B.nome} bloqueia o caminho!` : `${B.nome} quer batalhar!`, 800);
  if (B.chefeSelvagem) { await surgir(true); await faixaDoNome(astro ? 'Celestial' : 'Chefe', B.nome, ativo(B.s, 1), astro ? '#8a5cc0' : '#e2553d'); grito(ativo(B.s, 1).sp, ativo(B.s, 1).est, { tom: 0.8 }); }
  else { await soltar(1); grito(ativo(B.s, 1).sp, ativo(B.s, 1).est); await dizer(`${B.nome} chamou ${nomeDe(ativo(B.s, 1), 1)}!`, 700); }
  await soltar(0); grito(ativo(B.s, 0).sp, ativo(B.s, 0).est); await dizer(`${nomeDe(ativo(B.s, 0), 0)}, é com você!`, 520);
  if (B.s.regra) await dizer(`${B.s.regra.nome}: ${B.s.regra.desc}`, 1500);   // 0.10.0: a regra do andar da Torre
  });
}
// Duelo amistoso contra outro jogador: o servidor resolve o turno quando os dois escolhem. canal = { acao(a), esperar() }.
export async function iniciarPvp(s, rival, canal) {
  const c = cortes; tocar('encontro'); return abertura(async () => { await abrirPintura('campo'); await cortina(() => { if (c === cortes) montar({ s, nome: rival, regiao: 'campo', pvp: canal, musica: 'desafiador' }); }); }, async () => {
  await dizer(`Duelo amistoso contra ${rival}!`, 900);
  await soltar(1); await soltar(0);
  });
}
function fecharTela() { zerarEfeitos(); const en = $('#bEntrada'); if (en) en.remove(); $('#bat').hidden = true; if (J.ajustar) J.ajustar(); $('#hud').hidden = false; $('#bCorte').hidden = true; fecharHistorico(); }
// a conexão caiu no meio: fecha a cena sem resultado
export function abortarBatalha() { cortes++; if (!B) return; $('#bat').classList.remove('caca'); const res = B.res; B = null; fecharTela(); $('#painel').hidden = true; if (J.modo === 'batalha') J.modo = 'mundo'; if (res) res(null); }
async function turnoPvp(minha) {
  let r; const manda = async a => { $('#bLog').textContent = 'Esperando o rival escolher...'; const x = await B.pvp.acao(a); if (!B) return null; if (x.ok && x.s) B.s = x.s; return x; };
  r = await manda(minha); if (!r) return; if (!r.ok) { await dizer(r.motivo, 900); return pronto(); }
  for (;;) {
    B.acabou = !!r.fim; await animar(r.ev); if (!B) return; if (r.fim) return fim(r.fim);
    if (r.pendente) { const i = await escolherTroca(true); r = await manda({ t: 'troca', i }); if (!r) return; if (!r.ok) { await dizer(r.motivo, 900); r = { ev: [], pendente: true }; } continue; }
    if (B.s.pendente.length) { $('#bLog').textContent = 'O rival está escolhendo quem entra...'; r = await B.pvp.esperar(); if (!B) return; if (r.s) B.s = r.s; continue; }
    return pronto();
  }
}
function pronto() { B.ocupado = false; telas(); menu(true); dica(); $('#bLog').textContent = pergunta(); }

async function turno(a) {
  if (!B || B.ocupado) return; B.ocupado = true; menu(false); $('#bDica').hidden = true; $('#bLog').hidden = false;
  const s = B.s, eu = ativo(s, 0), alvo = ativo(s, 1); let minha = a;
  if (a.t === 'trocar') { const i = await escolherTroca(false); if (i == null) return pronto(); minha = { t: 'troca', i }; }
  else if (a.t === 'item') {
    const jog = J.jogador, ids = Object.keys(jog.itens).filter(k => ITENS[k] && ITENS[k].cat === 'consumivel' && jog.itens[k] > 0);
    const i = await escolher('Usar qual item?', ids.map(k => linhaItem(k, jog.itens[k]))); if (i == null) return pronto();
    const id = ids[i], time = s.lados[0].time; let quem = eu;
    if (ITENS[id].usa.revive || time.length > 1 && !ITENS[id].usa.energia) { const q = await escolher('Em quem?', time.map(linhaCriatura)); if (q == null) return pronto(); quem = time[q]; }
    minha = { t: 'item', id, alvo: quem.id };
  }
  else if (a.t === 'caixa') {
    const tipo = await escolherPilha(alvo); if (!tipo) return pronto(); minha = { t: 'caixa', tipo };
  }
  else if (a.t === 'desistir') { if (await painel('Desistir?', ['A batalha termina como derrota, mas você fica onde está e não perde nada.'], ['Continuar lutando', 'Desistir']) !== 1) return pronto(); }
  B.turnoN++; B.dica++;
  if (B.pvp) return turnoPvp(minha.t === 'troca' || minha.t === 'hab' || minha.t === 'desistir' ? minha : { t: 'passa' });
  const nomeAlvo = forma(alvo).nome, repetida = !!(J.jogador.capturas || {})[alvo.sp], r = await pedir('turno', [minha]);
  if (!B) return;
  if (!r.ok) { B.turnoN--; await dizer(r.motivo, 900); return pronto(); }
  B.ver = vidaAntes(B.s, r.ev || []); B.acabou = !!r.fim;   // os cartões mostram a vida de antes dos golpes deste turno
  if (r.item) { if (ITENS[minha.id] && ITENS[minha.id].usa.status && minha.alvo === eu.id) A.meu.cond = null; telas(); tocar('cura_b'); await dizer(`Você usou ${r.item.nome} em ${r.item.alvo}.`, 700); }
  if (r.teimou) { tocar('nao'); await dizer(`${r.teimou} não obedece: o nível dele está acima do que você controla.`, 1000); }
  if (r.captura) {
    const P = posicoes(), tipo = r.captura.tipo, k = A.luz = novaLuz(tipo, J.jogador.lumbra || 0, visualTreinador(J.eu.visual)), cor = COR_DA_PILHA[tipo];
    $('#bLog').textContent = `Você aponta a Lumbra com a ${CAIXAS[tipo].nome}...`; lembrar($('#bLog').textContent); FX.escuroAlvo = 0.3; await apontar(k, P, anima, A, camera, tocar);
    // a tensão: a cada puxão o som fica mais agudo, ela chega mais perto e a cena escurece um pouco mais
    // a primeira captura de cada espécie passa no tempo certo, sem acelerar; nas repetidas a espera é menor e um toque na fala pula
    const pausa = ms => repetida ? new Promise(res => { const fim = () => { clearTimeout(t); pular = null; res(); }, t = setTimeout(fim, ms * 0.6); pular = fim; }) : new Promise(res => setTimeout(res, ms));
    for (let i = 0; i < Math.max(1, r.captura.tremidas); i++) { const ten = tensaoDaCaixa(i); FX.escuroAlvo = ten.escuro; tocar('lanterna_puxa', { tom: ten.tom, fixo: true }); camera(0.1 + 0.05 * (i + 1), P.ini.x, P.ini.y - 18); await puxao(k, P, anima, A, i); estouro(P.ini.x, P.ini.y - 24, cor[1], 4 + i * 3, 34); await pausa(150 + i * 50); }
    camera(0);
    if (r.captura.ok) {
      const c = (r.fim && r.fim.resumo && r.fim.resumo.capturado) || {}, rar = ESPECIES[alvo.sp].raridade, grau = ['comum', 'incomum', 'raro', 'epico', 'lendario'].indexOf(rar), corR = COR_RARO[rar] || '#ffc93c', meioX = Math.round((P.ini.x + P.meu.x) / 2), L = lenteDe(k, P);   // as palavras grandes vão no meio do palco, para não sair da tela
      await voltou(k, P, anima, A, tocar, estouro); FX.escuroAlvo = 0; tocar('captura', { fixo: true }); estrelas(L[0], L[1]);
      if (grau > 0) { estouro(L[0], L[1], corR, 8 + grau * 6, 70 + grau * 22); if (grau >= 2) FX.clarao = 0.5; numero(meioX, P.ini.y - 30, RARO[rar].toUpperCase() + '!', corR, { g: grau >= 2 }); }   // quanto mais rara, mais brilho
      await dizer(`${nomeAlvo} voltou para a luz com você!`, 1100);
      if (alvo.shiny) { for (let i = 0; i < 3; i++) { estrelas(L[0] + (i - 1) * 16, L[1] - i * 6); tocar('critico', { tom: 1.3 + i * 0.15, vol: 0.5 }); await dorme(150); } await dizer(`✦ É um ${nomeAlvo} prismático! ✦`, 1300); }
      if (c.novaEspecie) { tocar('conquista', { fixo: true }); for (const dx of [-26, 0, 26]) estouro(meioX + dx, P.ini.y - 12, '#ffc93c', 10, 90); numero(meioX, P.ini.y - 44, 'NOVA ESPÉCIE!', '#ffc93c', { g: true }); await new Promise(res => setTimeout(res, 300)); await dizer(`${nomeAlvo} entrou para o seu Coleção!`, 1700); }   // primeira descoberta: a comemoração não acelera
    } else {
      await soltouSe(k, P, anima, A, tocar); FX.escuroAlvo = 0; estouro(P.ini.x, P.ini.y - 20, cor[2], 14); await dizer(['A luz falhou: ela nem chegou perto.', 'Ela veio um pouco e se soltou!', 'Quase! Ela se soltou no último instante!'][r.captura.tremidas] || 'Ela se soltou!', 900);
      await guardar(k, anima, A); A.luz = null;
    }
  }
  await animar(r.ev); if (!B) return;
  if (r.fim) return fim(r.fim);
  if (r.pendente) { const i = await escolherTroca(true); const t = await pedir('substituir', [i]); if (!B) return; await animar(t.ev || []); if (!B) return; }
  pronto();
}

async function fim(f) {
  $('#bDica').hidden = true; $('#bLog').hidden = false;
  if (f.tipo === 'vitoria') { await comemorar(); if (!B) return; }   // 1.16: quem venceu comemora com dois pulinhos antes do resultado
  // a evolução não acelera com a velocidade da batalha: é um momento do jogo
  const evos = f.resumo && f.resumo.evolucoes && f.resumo.evolucoes.length ? f.resumo.evolucoes : null;
  if (evos) for (const e of evos) { await cenaDeEvolucao(e); if (!B) return; }   // silhueta, partículas do elemento, clarão, comparação de atributos e registro na coleção
  else for (const e of f.xp) if (e.t === 'evoluiu') { A.evo = { sp: e.sp, de: e.est - 1, para: e.est, shiny: e.shiny, t: 0 }; tocar('evolucao', { fixo: true }); await dizer(`O quê? ${e.de} está evoluindo!`, 2500); await dizer(`${e.de} evoluiu para ${e.para}!`, 1800); grito(e.sp, e.est); A.evo = null; if (!B) return; }
  const tipo = f.tipo;
  if (tipo === 'vitoria') { tocar('vitoria', { fixo: true }); B.musica = 'vitoria'; } else if (tipo === 'derrota') tocar('derrota', { fixo: true });
  const quer = (tipo !== 'fuga') && (tipo !== 'desistiu' || f.amistoso) ? await mostrarResultado(f) : null;
  if (!B) return;
  if (quer === 'apelido') { const c = f.resumo.capturado, m = [...J.jogador.time, ...J.jogador.armazem].find(x => x.id === c.id); if (m) await pedirApelido(m, 'Apelido', 'Agora não'); if (!B) return; }   // 1.13: dar um nome a quem acabou de chegar
  if (tipo === 'vitoria' || tipo === 'captura') { const i = J.selvagens.indexOf(B.selv); if (i >= 0) J.selvagens.splice(i, 1); }
  const res = B.res, torre = J.jogador.sala === 'torre' || J.jogador.sala === 'vigilia' || B.fica, casa = tipo === 'derrota' && !f.amistoso && !f.raid && !B.tutorial && !torre, caca = tipo === 'vitoria' && B.chefeSelvagem && (J.jogador.cacas || []).find(q => q.n > 0 && q.regiao === B.regiao && q.sp === B.s.lados[1].time[0].sp && q.lv === B.s.lados[1].time[0].lv);
  const avisos = () => { for (const q of f.missoes || []) if (MISSAO[q.id]) avisar(q.n >= q.total ? `Missão pronta: ${MISSAO[q.id].titulo}` : `${MISSAO[q.id].titulo}: ${q.n} de ${q.total}`, q.n >= q.total ? 'exclama' : 'diario'); };   // o progresso das missões aparece como aviso no mapa
  if (caca) { await cenaDaCaca(caca, true); avisos(); if (res) res(f); return; }   // 0.10.0: da vitória direto para a captura, sem voltar ao mapa
  await cortina(() => {
    if (casa) J.noFarol();   // acorda dentro do farol
    B = null; fecharTela(); J.carencia = 2.5; J.vivoJa = true; J.modo = 'mundo'; if (J.aoMudar) J.aoMudar();
  });
  if (casa) faixa(J.jogador.sala === 'gal4' ? 'Fogueira' : 'Farol', 'Time recuperado');
  avisos();
  if (res) res(f);
}

// ---------- 0.10.0: trazer o chefe de volta ----------
// Depois da vitória, no mesmo palco: a sombra levanta o chefe caído, a luz dele pisca lá dentro e a lanterna puxa. A cada puxão um terço do anel se fecha no chão;
// fechado inteiro, a sombra se desfaz e ele volta. Se escapar, a sombra o cobre de novo, mas ele fica mais cansado (CACA.insiste). Quem decide é a Sessao.
export async function cenaDaCaca(c, segue = false) {
  if (!segue && (B || J.encontrando)) return; J.encontrando = true; J.cacaVista = c.id; const lider = J.jogador.time.find(m => m.hp > 0) || J.jogador.time[0]; if (!lider) { J.encontrando = false; return; }
  const boss = criar(c.sp, c.lv, { est: c.est, shiny: c.shiny }), meu = structuredClone(lider); meu.hp = Math.max(1, meu.hp); boss.hp = Math.max(1, Math.round(atributos(boss).hp * 0.2)); const s = criarBatalha('selvagem', [meu], [boss]);
  await abrirPintura(c.regiao); await cortina(() => { montar({ s, regiao: c.regiao, caca: c, musica: 'boss' }); $('#bat').classList.add('caca'); $('#bMenu').textContent = ''; A.meu.s = 1; A.ini.s = 1; A.ini.sy = 0.42; A.ini.sx = 1.14; FX.escuroAlvo = 0.3; }); J.encontrando = false; if (!B) return;
  const cor = ELEMENTOS[elemento(boss)].brilho || ELEMENTOS[elemento(boss)].cor, P = posicoes(), a = A.ini; A.corNucleo = cor; let restam = c.n; const nome = c.nome || forma(boss).nome;
  const some = (v, ms) => { const de = A.sombra; return anima(ms, q => { A.sombra = de + (v - de) * q; }); };
  // a chegada: caído, a sombra o cobre, a luz pisca lá dentro e ele se levanta tremendo
  camera(0.2, P.ini.x, P.ini.y - 22); tocar('desmaio', { tom: 0.7 }); $('#bLog').textContent = `${nome} caiu.`; await dorme(500);
  tocar('rugido', { vol: 0.6, tom: 0.6 }); FX.escuroAlvo = 0.5; await some(1, 700); if (!B) return; $('#bLog').textContent = 'A sombra quer ficar com ele...';
  for (let i = 0; i < 3; i++) { tocar('lanterna_carga', { tom: 0.7 + i * 0.2, fixo: true }); const alvo = 0.45 + i * 0.27; await anima(230, q => { A.nucleo = alvo * Math.sin(q * Math.PI * 0.72); }); } if (!B) return;
  tocar('rugido', { vol: 0.8 }); await anima(720, q => { const o = q * q * (3 - 2 * q), t = FX.calmo ? 0 : Math.sin(q * 80) * 1.8 * (1 - q); a.sy = 0.42 + 0.58 * o + 0.08 * Math.sin(q * Math.PI); a.sx = 1.14 - 0.14 * o; a.dx = t; }); a.dx = 0; a.sx = a.sy = 1; if (!B) return;
  impacto(true); estouro(P.ini.x, P.ini.y - 8, '#4a2580', 20, 90); grito(c.sp, c.est, { tom: 0.75 }); camera(0); FX.escuroAlvo = 0.3; A.anel = { n: 0, cor: [cor, ELEMENTOS[elemento(boss)].cor], alfa: 0 }; await anima(300, q => { A.anel.alfa = q; }); await dizer('Ainda há luz nele. Traga de volta!', 900);
  let cap = null, saiu = false;
  while (B && !cap && !saiu && restam > 0) {
    const t = await escolha(); if (!B) return; if (!t) { saiu = true; break; }
    const r = await J.pedir('capturarBoss', [c.id, t]); if (!B) return; if (!r || !r.ok) { await dizer((r && r.motivo) || 'Não deu certo. Tente de novo.', 1100); if (r && /embora/.test(r.motivo || '')) saiu = true; continue; }
    restam = r.restam; c.n = restam; await puxar(t, r); if (!B) return;
    if (r.pegou) cap = r;
  }
  if (!cap && !saiu) {   // ele se foi: vira luz e sobe
    tocar('lanterna_apaga', { fixo: true }); await dizer(`${nome} não quis ficar desta vez.`, 700); if (!B) return; A.anel = null; A.nucleo = 0; let g = 0;
    await anima(1300, q => { a.luz = Math.min(1, q * 2.4); A.sombra = 1 - q; a.alfa = q < 0.45 ? 1 : 1 - (q - 0.45) / 0.55; a.dy = -34 * q * q; a.sy = 1 + 0.25 * q; a.sx = 1 - 0.2 * q; if (q > g) { g += 0.07; estouro(P.ini.x + (Math.random() - 0.5) * 40, P.ini.y - 20 - 50 * q, g > 0.4 ? cor : '#ffffff', 3, 26); } }); a.s = 0; if (!B) return; await dizer('A luz dele voltou para o mapa. Vocês ainda se encontram.', 1500);
  }
  if (cap && B) {
    tocar('vitoria', { fixo: true }); B.musica = 'vitoria'; const k = cap.capturado, quer = await mostrarResultado({ tipo: 'captura', linhas: cap.linhas || [], resumo: { caixotas: 0, itens: {}, xp: [], evolucoes: [], liberou: [], vinculo: [], folego: [], outras: cap.linhas || [], capturado: k } }); if (!B) return;
    if (quer === 'apelido') { const m = [...J.jogador.time, ...J.jogador.armazem].find(x => x.id === k.id); if (m) await pedirApelido(m, 'Apelido', 'Agora não'); if (!B) return; }
  }
  await cortina(() => { B = null; $('#bat').classList.remove('caca'); fecharTela(); J.carencia = 2.5; J.vivoJa = true; J.modo = 'mundo'; if (J.aoMudar) J.aoMudar(); });

  // as pilhas e a chance de cada uma, no lugar dos golpes. Devolve o tipo, ou null em "Deixar ir"
  function escolha() {
    return new Promise(res => {
      const M = $('#bMenu'), alto = c.lv > J.jogador.lumeiro.lv + 5, fim = v => { M.classList.add('off'); res(v); }; M.textContent = ''; M.classList.remove('off'); const g = M.appendChild(el('div', 'pilhasB')), pe = M.appendChild(el('div', 'peCaca')); let tem = false;
      for (const t of PILHAS) { const n = J.jogador.itens['caixa_' + t] || 0, b = el('button', 'hab pil'); b.type = 'button'; b.disabled = !n || alto; tem ||= n > 0; b.dataset.pilha = t; b.style.setProperty('--cor', COR_DA_PILHA[t][1]); b.append(quadroDoItem('caixa_' + t), el('b', '', pct(chanceDaCaca({ ...c, n: restam }, t, J.jogador.lumbra || 0))), el('i', '', `${CAIXAS[t].nome.replace('Pilha de ', '')} ×${n}`)); b.onclick = () => fim(t); g.append(b); }
      const v = el('span', 'vezes'); v.title = 'Tentativas'; for (let i = 0; i < CACA.tentativas; i++) { const s = telaDaLumbra(J.jogador.lumbra, 'comum', i < restam ? 4 : 0, true), cv = Object.assign(el('canvas', i < restam ? '' : 'foi'), { width: s.width, height: s.height }); cv.getContext('2d').drawImage(s, 0, 0); v.append(cv); }
      const ir = el('button', 'acao', 'Deixar ir'); ir.type = 'button'; ir.dataset.tecla = 'f'; ir.onclick = () => fim(null); pe.append(v, ir); B.ocupado = false;
      $('#bLog').textContent = alto ? `A sua Lumbra ainda não segura o nível ${c.lv}.` : !tem ? 'Você está sem pilhas. Ele espera alguns minutos: volte pelo menu.' : restam < CACA.tentativas ? `${restam === 1 ? 'Última tentativa' : 'Mais uma vez'}: ele está mais cansado.` : 'Escolha a pilha e puxe a luz dele.';
    });
  }
  async function puxar(t, r) {
    B.ocupado = true; const k = A.luz = novaLuz(t, J.jogador.lumbra || 0, visualTreinador(J.eu.visual)), luz = COR_DA_PILHA[t]; A.anel = { n: 0, cor: [luz[0], luz[1]], alfa: 1 }; $('#bLog').textContent = '...'; FX.escuroAlvo = 0.42; await apontar(k, P, anima, A, camera, tocar); if (!B) return;
    const vezes = r.pegou ? 3 : Math.min(2, r.tremidas) + 1;
    for (let i = 0; i < vezes; i++) {
      const quebra = !r.pegou && i === vezes - 1, z0 = A.sombra, z1 = quebra ? z0 : 1 - 0.3 * (i + 1); tocar('lanterna_puxa', { tom: 0.9 + i * 0.2, fixo: true }); camera(0.12 + 0.07 * (i + 1), P.ini.x, P.ini.y - 20); FX.escuroAlvo = 0.42 + 0.06 * i; $('#bLog').textContent = ['A luz pegou. Segure firme!', 'A sombra está soltando...', 'Quase lá!'][i];
      await Promise.all([puxao(k, P, anima, A, i), anima(620, q => { if (!A.anel) return; A.anel.n = i + (quebra ? Math.min(0.62, q) : q); A.sombra = z0 + (z1 - z0) * q; A.nucleo = 0.55 + 0.15 * i + 0.2 * q; })]); if (!B) return;
      if (quebra) break; tocar('protege', { tom: 1 + i * 0.18, vol: 0.7 }); estouro(P.ini.x, P.ini.y - 24, '#3a1c66', 12 + i * 5, 85); estouro(P.ini.x, P.ini.y - 24, luz[0], 8 + i * 4, 60); impacto(false);
      if (i < 2) { grito(c.sp, c.est, { tom: 0.8 + i * 0.12, vol: 0.7 }); await anima(330, q => { const o = 1 - q; a.dx = (FX.calmo ? 0 : Math.sin(q * 48) * 3.4 * o); a.sx = 1 + 0.08 * Math.sin(q * Math.PI); }); a.dx = 0; a.sx = 1; if (!B) return; }   // ele resiste
    }
    if (r.pegou) {
      // o anel fecha: coluna de luz, a sombra estoura e ele flutua limpo antes de vir
      tocar('conquista', { fixo: true }); A.clarao = FX.calmo ? 0.2 : 0.9; impacto(true, true); estouro(P.ini.x, P.ini.y - 26, '#3a1c66', 34, 150); estouro(P.ini.x, P.ini.y - 26, luz[0], 26, 120); estrelas(P.ini.x, P.ini.y - 34); A.sombra = 0; const x0 = a.dx, y0 = a.dy;
      await anima(780, q => { const o = q * (2 - q); A.anel.brilho = Math.sin(Math.min(1, q * 1.25) * Math.PI) ; a.dx = x0 * (1 - o); a.dy = y0 * (1 - o) - 15 * o; a.luz = 0.25 + 0.55 * o; A.nucleo = 1 - 0.4 * q; }); if (!B) return; A.anel.brilho = 0; A.nucleo = 0; FX.escuroAlvo = 0.2; camera(0);
      const an = A.anel; anima(500, q => { an.alfa = 1 - q; }).then(() => { if (A.anel === an) A.anel = null; }); await voltou(k, P, anima, A, tocar, estouro); if (!B) return; tocar('captura', { fixo: true }); FX.escuroAlvo = 0; const L = lenteDe(k, P); estrelas(L[0], L[1]); await dorme(260);
      await faixaDoNome('De volta à luz', r.capturado.nome, boss, cor); if (!B) return; a.alfa = 1; a.dy = 0; await guardar(k, anima, A); A.luz = null; await soltar(1); if (!B) return; grito(c.sp, c.est); await dizer(`${r.capturado.nome} veio com você!`, 900); return;
    }
    tocar('critico', { tom: 0.7 }); impacto(true); const an = A.anel; anima(420, q => { an.quebra = q; }).then(() => { if (A.anel === an) A.anel = null; }); grito(c.sp, c.est, { tom: 0.7 }); await Promise.all([soltouSe(k, P, anima, A, tocar), some(1, 320)]); if (!B) return; estouro(P.ini.x, P.ini.y - 20, '#4a2580', 22, 100); FX.escuroAlvo = 0.3; camera(0); A.nucleo = 0.6;
    await dizer(['A sombra puxou de volta!', 'Um terço do anel... e escapou!', 'Faltou só um pedaço do anel!'][Math.min(2, r.tremidas)], 900); if (!B) return; await guardar(k, anima, A); A.luz = null; if (restam > 0) { A.anel = { n: 0, cor: [cor, ELEMENTOS[elemento(boss)].cor], alfa: 1 }; }
  }
}

// ---------- teclado ----------
// Na batalha: 1 a 4 = golpes · C Lumbra · G conter · I item · T trocar · F fugir · H histórico · Enter ou Espaço passa a fala.
// Com uma lista aberta: 1 a 9 escolhe, Esc volta, Enter confirma. Devolve true se a tecla foi usada.
export function teclaBatalha(e) {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, P = $('#painel');
  if (!P.hidden) {
    if (/^[1-9]$/.test(k)) { const b = $('#pC').querySelectorAll('button')[k - 1]; if (b && !b.disabled) { b.click(); return true; } return false; }
    if (k === 'Escape') { const b = quemFecha($('#pB').querySelectorAll('button').length ? $('#pB').querySelectorAll('button') : $('#pC').querySelectorAll('.botoes button')); if (b) { b.click(); return true; } return false; }
    if (k === 'Enter' || k === ' ') { const b = $('#pB .pri'); if (b && !b.disabled) { b.click(); return true; } }
    return false;
  }
  if (!B) return false;
  if (!$('#bHist').hidden) { if (k === 'Escape' || k === 'h' || k === 'Enter') { fecharHistorico(); return true; } return false; }
  if (k === 'h') { abrirHistorico(); return true; }
  if (k === 'Enter' || k === ' ') { pularFala(); return true; }
  if (B.ocupado) return false;
  if (k === 'l' && !$('#bAcende').hidden) return $('#bAcende').click();
  const M = $('#bMenu'), b = /^[1-4]$/.test(k) ? M.querySelectorAll('.hab')[k - 1] : M.querySelector(`.acao[data-tecla="${k}"]`);
  if (b) { if (b.disabled) tocar('nao'); else b.click(); return true; }
  return false;
}
export function iniciarTelaDeBatalha() {
  $('#bHistBt').onclick = abrirHistorico; $('#bHist').onclick = e => { if (e.target.id === 'bHist' || e.target.closest('button')) fecharHistorico(); };
 
}
