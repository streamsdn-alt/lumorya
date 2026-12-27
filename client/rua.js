// Rua das Casas (1.22): a rua do jogador, bater na porta, correio, enfeites, expedição e ranking.
// Aqui é tela: a fachada e a expedição são da Sessao; visitas, correio e ranking são do servidor.
import { J, $, faixa } from './jogo.js';
import { O, pede } from './online.js';
import { el, botao, chaves, retrato, elIcone, quadroDoItem } from './ui.js';
import { avisar } from './hud.js';
import { painel } from './batalha/fluxo.js';
import { janela } from './lojas.js';
import { escolherBicho } from './perfil.js';
import { nomeCompleto } from './companheiro.js';
import { tocar } from './audio.js';
import { gerarRua, fachadaDe, noTerreno, naMinhaRua } from '../engine/rua.js';
import { DO_JARDIM } from './mundo/arte-rua.js';
import { casaPintada } from './mundo/cidade.js';
import { alto } from './mundo/arte.js';
import { CORES_DA_PAREDE, CORES_DO_TELHADO, PINTURA, CANTEIROS, JARDIM, NO_CERCADO, EXPEDICAO, CORREIO } from '../content/rua.js';
import { ITENS } from '../content/itens.js';
import { MOEDA } from '../content/regras.js';

const T = 16, R = { casas: null, dono: null, chave: '', t: 0, correio: 0, avisou: 0 };
export const naRuaDasCasas = () => !O.visita && !!J.mundo && !!J.mundo.rua;
// ---------- a rua em si ----------
const minha = () => ({ id: O.conta ? O.conta.id : -1, nome: 'Minha casa', eu: true, online: true, fora: fachadaDe(J.jogador) });
export function montarRua() {
  const eu = minha(); if (R.dono !== eu.id) Object.assign(R, { dono: eu.id, casas: null, correio: 0 });
  const m = gerarRua([eu, ...(R.casas || [])], !!O.conta); if (R.correio) for (const e of m.estruturas) if (e.id === 'cor' + eu.id) e.tipo = 'correio_cheio'; return m;
}
export async function buscarRua() {
  if (!O.conta || !O.ws) return; const dono = O.conta.id, r = await pede('rua'); R.t = J.tempo; if (!r.ok || !O.conta || O.conta.id !== dono) return;
  if (R.dono !== dono) R.dono = dono; const k = JSON.stringify([r.casas.slice(1), r.correio]); R.casas = r.casas.slice(1); R.correio = r.correio; if (k !== R.chave) { R.chave = k; refazRua(); }
}
// a rua mudou (alguém entrou, pintou, chegou carta): refaz o mapa e mantém o lumeiro no mesmo terreno
export function refazRua() {
  if (!naRuaDasCasas() || J.troca) return; const [dono, x] = noTerreno(J.mundo, J.eu.x), y = J.eu.y; J.mundo = J.salas.rua = montarRua(); const nx = naMinhaRua(J.mundo, dono, x); if (nx != null) J.eu.x = nx; J.perto = undefined; J.rota = null; if (!J.cabeAqui()) J.chegar(J.eu.x, y);
}
const pronta = () => { const e = J.jogador.expedicao; return !!e && agora() >= e.ate; }, agora = () => { if (J.vivo && R.vivo !== J.vivo) { R.vivo = J.vivo; R.dif = J.vivo.agora - Date.now(); } return Date.now() + (R.dif || 0); };   // a hora do servidor, sem depender de quantos quadros o aparelho desenha
export function passoRua() {
  agora();
  const nela = naRuaDasCasas(); if (nela && !R.nela) R.t = -99; R.nela = nela; if (nela && J.tempo - R.t > 12) { R.t = J.tempo; buscarRua(); }
  const e = J.jogador.expedicao; if (e && J.modo === 'mundo' && !O.portao && R.avisou !== e.ate && pronta()) { R.avisou = e.ate; avisar('A expedição voltou! Espera você na rua', 'mapa', '#4cc356'); }
  placas();
}
export function chegouCorreio() { R.correio++; R.chave = ''; avisar('Chegou algo no seu correio', 'casa', '#4a90d9'); if (naRuaDasCasas()) refazRua(); }
export const avisarCorreio = () => { if (!R.correio) return; const diz = () => (O.portao || J.modo !== 'mundo' ? O.conta && setTimeout(diz, 1500) : avisar('Tem novidade no seu correio, na rua', 'casa', '#4a90d9')); diz(); };
// posição na rua: vai como terreno + distância dentro dele, porque cada um tem as casas em outra ordem
export const posicaoNaRua = x => { const [lote, dx] = noTerreno(J.mundo, x); return { lote, x: Math.round(dx) }; };
export const daOutraRua = (lote, x) => (naRuaDasCasas() ? naMinhaRua(J.mundo, lote, x) : null);
// um "!" pulando no que está esperando: correio cheio, expedição de volta
export function entidadesDaRua(m, tempo) {
  if (!m.rua) return []; const out = [], marca = (x, y) => out.push({ y: 1e8, desenha: (c, ox, oy) => { const q = Math.round(y - Math.abs(Math.sin(tempo * 4)) * 3 + oy), p = Math.round(x + ox); c.fillStyle = '#2a1c33'; c.fillRect(p - 5, q - 6, 10, 13); c.fillStyle = '#ffc93c'; c.fillRect(p - 4, q - 5, 8, 11); c.fillStyle = '#2a1c33'; c.fillRect(p - 1, q - 3, 2, 5); c.fillRect(p - 1, q + 3, 2, 2); } });
  for (const e of m.estruturas) { if (e.tipo === 'correio_cheio') marca(e.x * T + 8, e.y * T - 16); if (e.tipo === 'acampamento' && pronta()) marca(e.x * T + 14, e.y * T - 24); } return out;
}
// placas com o nome de cada casa: letra de HTML, nítida em qualquer tela; a bolinha verde diz quem está jogando
const nomes = new Map();
function placas() {
  const ver = naRuaDasCasas() && !O.portao && (J.modo === 'mundo' || J.modo === 'conversa'), cx = $('#nomes'), casas = ver ? J.mundo.casas : [];
  for (const [id, s] of nomes) if (!casas.some(c => c.id === id)) { s.remove(); nomes.delete(id); }
  const px = innerWidth / J.vw, py = innerHeight / J.vh;
  for (const c of casas) {
    let s = nomes.get(c.id); if (!s) { s = el('span', 'placa'); s.append(el('i'), el('b')); cx.append(s); nomes.set(c.id, s); } const e = J.mundo.estruturas.find(q => q.dono === c.id), x = (e.x + e.w / 2) * T - J.cam.x, y = (e.y + e.h) * T - alto(casaPintada(c.fora).q[0]) - J.cam.y, nome = c.eu ? 'Minha casa' : c.nome;
    if (s.lastChild.textContent !== nome) s.lastChild.textContent = nome; s.classList.toggle('on', !!c.online); s.hidden = x < -60 || x > J.vw + 60 || y < 0 || y > J.vh; s.style.transform = `translate(${Math.round(x * px)}px,${Math.round(y * py)}px) translate(-50%,-100%)`;
  }
}
// ---------- ações ----------
const manda = async (metodo, args) => { const r = await J.pedir(metodo, args); if (J.aoMudar) J.aoMudar(); if (!r.ok) { avisar(r.motivo); tocar('nao'); } else refazRua(); return r; };
const linhasDeItens = o => Object.entries(o).map(([k, n]) => { const s = el('span', 'ruaItem'); s.append(quadroDoItem(k), el('b', '', `${n}× ${ITENS[k].nome}`)); return s; });
export async function acaoDaRua(u) {
  if (u.acao === 'terreno') return painel('Terreno vago', [O.conta ? 'Cada amigo que você fizer ganha uma casa aqui.' : 'Jogando com uma conta, as casas dos amigos aparecem aqui.']);
  if (u.acao === 'bater') return bater(u);
  if (u.acao === 'correio') return verCorreio();
  if (u.acao === 'recado') return deixarRecado(u);
  if (u.acao === 'enfeitar') return enfeitar(u.aba);
  if (u.acao === 'expedicao') return expedicao();
  if (u.acao === 'ranking') return janela('Ranking da semana', 'rank', (c, b, fecha) => { const d = el('div'); c.append(d); desenharRanking(d); b.append(botao('Fechar', () => fecha(), 'pri')); });
}
async function bater(u) { tocar('passo_madeira', { vol: 1 }); setTimeout(() => tocar('passo_madeira', { vol: 1 }), 220); const r = await pede('visita.bater', { id: u.dono }); faixa(r.ok ? u.nome : 'Porta fechada', r.ok ? r.texto : r.motivo); J.faixaT = 3.5; }
export function abrirEnfeites() { if (J.modo !== 'mundo') return; J.modo = 'conversa'; J.rota = null; enfeitar('cores').then(() => { if (J.modo === 'conversa') J.modo = 'mundo'; }); }
const copia = (img, cls) => { const cv = Object.assign(el('canvas', cls), { width: img.width, height: img.height }); cv.getContext('2d').drawImage(img, 0, 0); return cv; };
// pintar, enfeitar os canteiros e escolher quem fica no cercado
function enfeitar(aba = 'cores') {
  let cor = null, vaso = 0; return janela('Minha casa', 'loja2 enf', (c, b, fecha) => {
    const pinta = () => {
      const F = J.jogador.casa.fora; c.textContent = b.textContent = ''; b.append(botao('Pronto', () => fecha(), aba === 'cores' ? '' : 'pri'));
      c.append(chaves([['cores', 'Cores'], ['jardim', 'Jardim'], ['cercado', 'Cercado']], aba, v => { aba = v; cor = null; pinta(); }));
      if (aba === 'cores') {
        cor ||= { parede: F.parede, telhado: F.telhado }; const v = el('div', 'enfCasa'); v.append(copia(casaPintada({ ...cor, tam: J.jogador.casa.tam }).q[0])); c.append(v);
        for (const [k, nome, l] of [['telhado', 'Telhado', CORES_DO_TELHADO], ['parede', 'Parede', CORES_DA_PAREDE]]) { const f = el('div', 'pCores'); l.forEach(([n, h], i) => { const q = botao('', () => { cor = { ...cor, [k]: i }; pinta(); }, cor[k] === i ? 'on' : ''); q.style.background = h; q.title = n; q.setAttribute('aria-label', `${nome}: ${n}`); f.append(q); }); c.append(el('h4', '', nome), f); }
        const igual = cor.parede === F.parede && cor.telhado === F.telhado, falta = PINTURA - J.jogador.caixotas; b.append(botao(igual ? 'Escolha as cores' : falta > 0 ? `Faltam ${MOEDA.curto(falta)}` : `Pintar · ${MOEDA.curto(PINTURA)}`, async () => { const r = await manda('pintarFora', [cor.parede, cor.telhado]); if (r.ok) tocar('compra'); pinta(); }, 'pri', igual || falta > 0));
      } else if (aba === 'jardim') {
        const f = el('div', 'canteiros'); CANTEIROS.forEach((_, i) => { const id = F.jardim[i], q = botao('', () => { vaso = i; pinta(); }, 'gi' + (vaso === i ? ' on' : '')); if (id) q.append(copia(DO_JARDIM[id].q[0])); else q.append(el('span', 'q', '+')); q.setAttribute('aria-label', `Canteiro ${i + 1}: ${id ? JARDIM[id][0] : 'vazio'}`); f.append(q); }); c.append(f);
        const g = el('div', 'grade'); if (F.jardim[vaso]) { const q = botao('', async () => { await manda('porEnfeite', [vaso, null]); pinta(); }, 'gi'); q.append(elIcone('fechar', '#e23d2f'), el('b', '', 'Tirar'), el('span', 'pv n', '')); g.append(q); }
        for (const [id, [nome, preco]] of Object.entries(JARDIM)) { const tem = F.tem[id], q = botao('', async () => { if (!tem) { const r = await manda('comprarEnfeite', [id]); if (!r.ok) return pinta(); tocar('compra'); } await manda('porEnfeite', [vaso, id]); pinta(); }, 'gi' + (F.jardim[vaso] === id ? ' on' : ''), !tem && J.jogador.caixotas < preco); q.append(copia(DO_JARDIM[id].q[0]), el('b', '', nome), el('span', 'pv' + (tem ? ' tem' : ''), tem ? 'Seu' : MOEDA.curto(preco))); g.append(q); }
        c.append(g);
      } else {
        const f = el('div', 'canteiros tres'), ids = F.cercado.filter(id => [...J.jogador.time, ...J.jogador.armazem].some(m => m.id === id)); for (let i = 0; i < NO_CERCADO; i++) { const m = [...J.jogador.time, ...J.jogador.armazem].find(x => x.id === ids[i]), q = botao('', async () => { fecha(['cercado', i, ids]); }, 'gi'); if (m) q.append(retrato(m, 56, { anima: true }), el('b', '', nomeCompleto(m))); else q.append(el('span', 'q', '+'), el('b', '', 'Escolher')); f.append(q); }
        c.append(f, el('p', 'nota', 'Eles ficam passeando no quintal e continuam no seu time.'));
      }
    }; pinta();
  }).then(async v => {   // escolher uma criatura abre outra janela e volta para esta
    if (!v) return; const [, i, ids] = v, m = await escolherBicho('Quem fica no cercado?', { tirar: !!ids[i], trava: x => (ids.includes(x.id) ? 'Já está' : '') }); if (m !== undefined) { const l = ids.slice(); if (m === null) l.splice(i, 1); else l[Math.min(i, l.length)] = m.id; await manda('soltarNoCercado', [l]); } return enfeitar('cercado');
  });
}
// ---------- expedição ----------
const falta = ms => { const m = Math.max(1, Math.ceil(ms / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}`; };
function expedicao() {
  const j = J.jogador, X = j.expedicao;
  if (X) return janela('Expedição', 'exped', (c, b, fecha) => {
    const f = el('div', 'canteiros tres'), volta = pronta(); for (const m of X.time) { const d = el('div', 'gi'); d.append(retrato(m, 56, { anima: true }), el('b', '', nomeCompleto(m))); f.append(d); } c.append(f, el('p', 'expT', volta ? 'Eles voltaram!' : `Voltam em ${falta(X.ate - agora())}`));
    if (volta) b.append(botao('Receber', async () => { const r = await manda('receberExpedicao', []); if (r.ok) { tocar('bau'); fecha(); premio('Expedição', r); } }, 'pri')); else b.append(botao('Chamar de volta, sem prêmio', async () => { const r = await manda('receberExpedicao', [true]); if (r.ok) { avisar('Eles voltaram para o armazém', 'casa', '#22b8a6'); fecha(); } })); b.append(botao('Fechar', () => fecha()));
  });
  if (!j.armazem.length) return painel('Expedição', ['Criaturas do armazém saem para explorar e trazem moedas e itens.', 'Seu armazém está vazio agora.']);
  const vai = new Set(); let h = EXPEDICAO.horas[0]; return janela('Expedição', 'bichos exped', (c, b, fecha) => {
    const g = el('div', 'grade'), pinta = () => {
      const topo = g.scrollTop; c.textContent = b.textContent = g.textContent = ''; c.append(el('p', 'nota', `Escolha até ${EXPEDICAO.equipe} do armazém. Quanto mais tempo e nível, mais prêmio.`));
      for (const m of j.armazem.slice().sort((a, q) => q.lv - a.lv)) { const q = botao('', () => { if (vai.has(m.id)) vai.delete(m.id); else if (vai.size < EXPEDICAO.equipe) vai.add(m.id); else return tocar('nao'); pinta(); }, 'gi' + (vai.has(m.id) ? ' on' : '')); q.append(retrato(m, 52), el('b', '', nomeCompleto(m)), el('span', 'pv n', 'Nv ' + m.lv)); g.append(q); }
      c.append(chaves(EXPEDICAO.horas.map(x => [x, x + ' h', 'relogio']), h, v => { h = v; pinta(); }, 'g3'), g); g.scrollTop = topo;
      const t = j.armazem.filter(m => vai.has(m.id)), moedas = t.length ? Math.round(h * (EXPEDICAO.moedas + t.reduce((a, m) => a + m.lv, 0) / t.length * EXPEDICAO.porNivel) * t.length / EXPEDICAO.equipe) : 0;
      b.append(botao(t.length ? `Enviar · traz ${MOEDA.curto(moedas)}` : 'Escolha quem vai', async () => { const r = await manda('mandarExpedicao', [[...vai], h]); if (r.ok) { avisar(`Partiram! Voltam em ${h} h`, 'mapa', '#4cc356'); fecha(); } }, 'pri', !t.length), botao('Voltar', () => fecha()));
    }; pinta();
  });
}
const premio = (titulo, r) => setTimeout(() => { J.modo = 'conversa'; janela(titulo, 'premio', (c, b, fecha) => { if (r.moedas) c.append(el('p', 'expT', `+${MOEDA.curto(r.moedas)}`)); c.append(...linhasDeItens(r.itens)); b.append(botao('Oba!', () => fecha(), 'pri')); }).then(() => { if (J.modo === 'conversa') J.modo = 'mundo'; }); }, 60);
// ---------- correio ----------
const quandoFoi = t => { const m = Math.max(0, Math.round((agora() - t) / 60000)); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${Math.floor(m / 1440)} d`; };
async function verCorreio() {
  const r = await pede('correio.ver'); if (!r.ok) return painel('Correio', [r.motivo]); const fechados = () => r.lista.filter(x => x.tipo === 'presente' && !x.aberto).length; R.correio = fechados(); refazRua();
  return janela('Correio', 'correio', (c, b, fecha) => {
    if (!r.lista.length) c.append(el('p', 'nota', 'Vazio por enquanto. Os amigos deixam recados e presentes aqui.')); const L = el('div', 'cartas');
    for (const x of r.lista) {
      const d = el('div', 'carta'), t = el('div'); t.append(el('b', '', x.nome), el('i', '', quandoFoi(x.quando))); d.append(elIcone({ recado: 'pergaminho', presente: 'presente', batida: 'casa' }[x.tipo], { recado: '#d9a05a', presente: '#e23d2f', batida: '#4a90d9' }[x.tipo]), t);
      if (x.tipo === 'recado') t.append(el('p', '', x.texto)); else if (x.tipo === 'batida') t.append(el('p', '', 'Bateu na sua porta.')); else { const p = el('div', 'ruaItens'); t.append(p); const mostra = o => p.replaceChildren(...linhasDeItens(o)); if (x.aberto) mostra(JSON.parse(x.texto)); else p.append(botao('Abrir presente', async () => { const q = await pede('correio.abrir', { id: x.id }); if (!q.ok) return avisar(q.motivo); x.aberto = 1; tocar('bau'); mostra(q.itens); R.correio = fechados(); refazRua(); }, 'pri')); }
      L.append(d);
    } c.append(L); b.append(botao('Fechar', () => fecha(), 'pri'));
  });
}
async function deixarRecado(u) {
  const p = await pede('correio.pode', { id: u.dono }); if (!p.ok) return painel('Correio', [p.motivo]);
  return janela('Correio de ' + u.nome, 'correio', (c, b, fecha) => {
    const g = botao(p.presente ? 'Mandar presente do dia' : 'Presente de hoje já enviado', async () => { const r = await pede('correio.presente', { id: u.dono }); if (r.ok) { tocar('compra'); g.disabled = true; g.textContent = 'Presente enviado!'; } else avisar(r.motivo); }, 'pri', !p.presente), campo = el('label', 'campo'), inp = Object.assign(el('input'), { type: 'text', maxLength: CORREIO.letras, placeholder: 'Escreva um recado', autocomplete: 'off' }); campo.append(el('span', '', 'Recado'), inp);
    const manda1 = async () => { const r = await pede('correio.mandar', { id: u.dono, texto: inp.value }); if (!r.ok) return avisar(r.motivo); inp.blur(); tocar('clique'); avisar('Recado deixado', 'certo', '#4cc356'); fecha(); }; inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') manda1(); };
    c.append(g, el('p', 'nota', 'É grátis: um presente por dia para cada amigo.'), campo); b.append(botao('Deixar recado', manda1, 'pri', !p.recados), botao('Voltar', () => fecha()));
  }).then(() => { if (J.ajustar) J.ajustar(); });
}
// ---------- ranking ----------
let coluna = 'especies';
const tempoDe = s => (s < 3600 ? `${Math.max(1, Math.round(s / 60))} min` : `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`);
export async function desenharRanking(cx, onde = cx) {   // onde: a lista pode ir para outro quadro (no menu, o de baixo)
  cx.classList.add('ranking'); onde.classList.add('ranking'); if (!cx.childNodes.length) cx.append(el('p', 'nota', 'Carregando...')); const r = await pede('ranking'); if (!cx.isConnected) return;
  const pinta = () => {
    onde.textContent = cx.textContent = ''; if (!r.ok) return cx.append(el('p', 'nota', r.motivo)); cx.append(chaves([['especies', 'Espécies', 'livro'], ['shiny', 'Prismático', 'brilho'], ['campeao', 'Campeão', 'trofeu']], coluna, v => { coluna = v; pinta(); }, 'g3'));
    cx.append(el('p', 'nota', coluna === 'campeao' ? 'Tempo de jogo até vencer o Heitor pela primeira vez.' : `${coluna === 'shiny' ? 'Prismáticos capturados' : 'Espécies novas'} nesta semana. Recomeça na segunda-feira.`)); const l = r[coluna], o = el('ol', 'podio');
    for (const x of l) { const i = el('li', x.eu ? 'eu' : ''), n = el('em', 'l' + x.lugar, String(x.lugar)); i.append(n, el('b', '', x.nome), el('span', '', coluna === 'campeao' ? tempoDe(x.v) : String(x.v))); o.append(i); } onde.append(l.length ? o : el('p', 'nota vazio', 'Ninguém ainda. Que tal você?'));
    const a = coluna !== 'campeao' && r.antes[coluna]; if (a) onde.append(el('p', 'nota', `Semana passada: ${a.nome}, com ${a.v}.`)); if (r.fora) onde.append(el('p', 'nota', 'Esta conta não entra no ranking.'));
  }; pinta();
}
