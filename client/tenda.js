// A loja de rua (0.20.0): o botão Loja aparece em qualquer lugar da cidade, nas duas ilhas. A pessoa escolhe até nove criaturas, põe o preço e abre a barraca ali mesmo.
// O servidor confere o lugar e faz a venda (server/social.js, Te). Aqui ficam a barraca desenhada, a tela de quem vende e a de quem compra.
import { J, $, faixa } from './jogo.js';
import { O, pede } from './online.js';
import { el, botao, retrato, elIcone } from './ui.js';
import { avisar } from './hud.js';
import { painel } from './batalha/fluxo.js';
import { janela } from './lojas.js';
import { cartaoBicho, previa } from './previa.js';
import { linha, pedirPreco } from './banca.js';
import { escolherBicho } from './perfil.js';
import { nomeCompleto } from './companheiro.js';
import { tocar } from './audio.js';
import { arte, larg, alto, pinta } from './mundo/arte.js';
import { desenharCriatura } from './sprites/criaturas.js';
import { TENDA } from '../content/tenda.js';
import { BANCA, MOEDA } from '../content/regras.js';
import { MAPAS } from '../content/regioes.js';
import { valorDeVenda } from '../engine/comercio.js';
import { vagasDe, vagaEm, vagaPerto } from '../engine/tenda.js';

const naCidade = () => !!(O.conta && O.jogando && !O.portao && J.ses.online && J.jogador.time.length && J.mundo && !J.mundo.sala && !J.jogador.sala && !O.visita && J.regiao && J.regiao.id === MAPAS[J.ilha.id].cidade);
// ---------- o botão do mapa ----------
let chave = '', novos = 0;
export function passoTenda() {
  const b = $('#hLoja'), liga = naCidade(); b.hidden = !liga; const k = (J.tenda ? 'a' + J.tenda.n : 'f') + novos; if (k === chave) return; chave = k;
  b.textContent = ''; b.classList.toggle('on', !!J.tenda); b.append(elIcone('i_tenda', '#ffc93c'), el('span', '', 'Loja')); b.classList.toggle('pronta', !!novos); if (novos || J.tenda) b.append(el('em', '', novos ? '!' : String(J.tenda.n))); b.setAttribute('aria-label', J.tenda ? `Sua loja está aberta com ${J.tenda.n} criaturas` : 'Abrir uma loja aqui');
}
const guarda = r => { novos = r.novos || 0; const antes = !!J.tenda; J.tenda = r.aberta ? { n: r.minhas.length, b: r.minhas.slice(0, TENDA.mostra).map(o => ({ sp: o.m.sp, est: o.m.est, shiny: o.m.shiny })) } : null; if (antes !== !!J.tenda) J.perto = undefined; };
// chegou recado ou oferta agora, ou enquanto a pessoa estava fora: fica guardado no servidor até ela ver
export function chegouRecado(m) { novos = m.n; const diz = () => { if (!O.jogando || O.portao) return setTimeout(diz, 800); avisar(m.nome ? `${m.nome}: ${{ oferta: 'fez uma oferta', texto: 'deixou um recado', aceita: 'aceitou sua oferta!', recusa: 'não aceitou a oferta' }[m.tipo]}` : m.n === 1 ? 'Há um recado na sua loja' : `Há ${m.n} recados na sua loja`, 'mochila', '#ffc93c'); tocar('aviso', { vol: 0.6 }); }; diz(); }
export function lojaFechou() { if (!J.tenda) return; J.tenda = null; avisar('Sua loja fechou', 'exclama', '#ffc93c'); }
export async function vendeuNaLoja() { const r = await pede('tenda.minha'); if (r.ok) guarda(r); }
let avisei = -9; export function presoNaLoja() { if (J.tempo - avisei < 4) return; avisei = J.tempo; faixa('Sua loja está aberta', 'Toque em Loja para fechar e sair andando'); }

// ---------- as vagas no chão ----------
async function abrirAqui() { const r = await pede('tenda.abrir'); if (!r.ok) return r.motivo; J.escolheVaga = 0; J.sentado = null; J.rota = null; Object.assign(J.eu, { x: r.x, y: r.y, dir: 0, vira: 0, andando: false }); guarda(r); tocar('compra'); faixa('Loja aberta', 'Bons negócios!'); return null; }
const irParaVaga = v => { const antes = J.modo; J.modo = 'mundo'; J.irAte({ vaga: v, x: v.tx + 0.5, y: v.ty + 0.6, conversa: [v.tx, v.ty] }); if (!J.rota) J.modo = antes; };
export async function chegouNaVaga() { const e = await abrirAqui(); if (e) faixa('Loja', e); }
export function tocouVaga(x, y) { if (!escolhendo() || !naCidade()) return false; const v = vagasDe(J.ilha.id, outrasLojas()).find(q => q.livre && Math.abs(q.x - x) < 24 && Math.abs(q.y - y) < 20); if (!v) return false; irParaVaga(v); return true; }
export function vagaAoAlcance(eu) { if (!escolhendo() || !naCidade()) return null; const v = vagaEm(J.ilha.id, eu.x, eu.y, outrasLojas()); return v && v.livre && Math.hypot(v.x - eu.x, v.y - eu.y) < 12 ? (VAGA_AQUI[v.tx + ',' + v.ty] ||= { minhaLoja: true, rotulo: 'Abrir loja', x: v.tx + 0.5, y: v.ty + 0.6 }) : null; }
const VAGA_AQUI = {}, MOSTRA = 30;   // as setas ficam no chão por meio minuto depois de tocar em Loja
export const escolhendo = () => !!J.escolheVaga && J.tempo < J.escolheVaga && !J.tenda;
// setas que descem até cada vaga livre; a mais perto é a maior. Fora desse momento o chão fica limpo
export function entidadesDasVagas(tempo) {
  if (!escolhendo() || !J.ses.online || !J.mundo || J.mundo.sala || J.jogador.sala || O.visita) return []; const fim = Math.min(1, (J.escolheVaga - tempo) / 1.5), perto = vagaPerto(J.ilha.id, J.eu.x, J.eu.y, outrasLojas());
  return vagasDe(J.ilha.id, outrasLojas()).filter(v => v.livre).map(v => ({ y: v.y - 40, pe: v.y, desenha: (c, ox, oy) => {
    const eh = perto && v.tx === perto.tx && v.ty === perto.ty, x = Math.round(v.x + ox), y = Math.round(v.y + oy) + 1, k = Math.abs(Math.sin(tempo * 3)), n = eh ? 7 : 5, topo = y - 9 - Math.round(k * 5); c.save(); c.globalAlpha = Math.max(0, fim) * (eh ? 1 : 0.85);
    c.fillStyle = `rgba(255,201,60,${(0.16 + 0.16 * (1 - k)).toFixed(2)})`; c.beginPath(); c.ellipse(x, y, 17, 8, 0, 0, 7); c.fill();
    for (const [cor, d] of [['#2a2350', 1], [eh ? '#ffd84a' : '#f4e3b2', 0]]) { c.fillStyle = cor; c.fillRect(x - 2 - d, topo - n - 6 - d, 4 + d * 2, 7 + d * 2); for (let i = 0; i <= n; i++) c.fillRect(x - (n - i) - d, topo - n + i - d, (n - i) * 2 + d * 2, 1 + d * 2); }
    c.restore();
  } }));
}
// ---------- a minha loja: nove lugares numa tela só ----------
export async function minhaLoja() {
  if (J.modo !== 'mundo' || !$('#painel').hidden || !naCidade()) return; J.modo = 'conversa'; J.rota = null; J.eu.andando = false; tocar('clique'); let diz = '';
  try {
    for (;;) {
      const d = await pede('tenda.minha'); if (!d.ok) { faixa('Loja', d.motivo); break; } guarda(d); const aqui = !J.monta && vagaEm(J.ilha.id, J.eu.x, J.eu.y, outrasLojas()), pode = !!(aqui && aqui.livre), temVaga = !J.monta && vagaPerto(J.ilha.id, J.eu.x, J.eu.y, outrasLojas()); J.escolheVaga = d.aberta ? 0 : J.tempo + MOSTRA;
      const op = await janela(`Minha loja · ${d.minhas.length}/${d.max}`, 'loja2 tendaM', (c, b, fecha) => {
        const g = el('div', 'tdG'); for (let i = 0; i < d.max; i++) { const o = d.minhas[i], x = o ? cartaoBicho(o.m, () => fecha({ t: 'tira', o }), { preco: o.preco }) : botao('', () => fecha({ t: 'poe' }), 'cbi vazio'); if (!o) { x.append(el('i', '', '+')); x.setAttribute('aria-label', 'Pôr uma criatura à venda'); } g.append(x); } c.append(g);
        c.append(el('p', diz ? 'ofDiz certo' : 'nota', diz || (d.aberta ? 'Aberta. Quem passar pode tocar em você e comprar.' : !d.minhas.length ? 'Toque em um + para pôr uma criatura à venda.' : pode ? 'Você está numa vaga livre. Pode abrir!' : J.monta ? 'Pouse ou saia da água para abrir a loja.' : temVaga ? 'As setas no chão mostram as vagas livres.' : 'Todas as vagas estão ocupadas agora.')));
        b.append(d.aberta ? botao('Fechar loja', () => fecha({ t: 'fecha' }), 'pri') : pode ? botao('Abrir loja aqui', () => fecha({ t: 'abre' }), 'pri', !d.minhas.length) : botao('Ir à vaga mais perto', () => fecha({ t: 'vai' }), 'pri', !d.minhas.length || !temVaga), ...(d.aberta || pode || !temVaga ? [] : [botao('Escolher vaga', () => fecha({ t: 'olha' }), '', !d.minhas.length)]), botao('Recados' + (d.novos ? ` · ${d.novos}` : ''), () => fecha({ t: 'rec' }), d.novos ? 'novo' : ''), botao('Voltar', () => fecha(null)));
      }); diz = ''; if (!op) break;
      if (op.t === 'rec') { await verRecados(); continue; }
      if (op.t === 'vai') { irParaVaga(temVaga); break; }
      if (op.t === 'olha') { J.escolheVaga = J.tempo + MOSTRA * 2; faixa('Escolha a vaga', 'Toque numa das setas no chão'); break; }
      if (op.t === 'abre') { const e = await abrirAqui(); if (e) { diz = e; continue; } break; }
      if (op.t === 'fecha') { const r = await pede('tenda.fechar'); if (r.ok) guarda(r); tocar('clique'); break; }
      if (op.t === 'tira') { if (await painel('Tirar da loja?', [linha(op.o, MOEDA.curto(op.o.preco))], ['Tirar', 'Deixar']) === 0) await pede('tenda.tirar', { id: op.o.id }); continue; }
      const ja = new Set(d.minhas.map(o => o.que)), m = await escolherBicho('Vender qual?', { trava: q => ja.has(q.id) ? 'Na loja' : q.fav ? '★ protegida' : q.astro ? 'Celestial' : null }); if (!m) continue;
      const o = { tipo: 'tenda', que: m.id, m: { ...m, nome: nomeCompleto(m) } }, preco = await pedirPreco(o, Math.max(1, Math.min(BANCA.precoMax, valorDeVenda(m) * 2)), 'Pôr na loja'); if (preco == null) continue;
      const r = await pede('tenda.por', { que: m.id, preco }); if (!r.ok) diz = r.motivo; else tocar('clique');
    }
  } finally { J.modo = 'mundo'; J.perto = undefined; }
}
// ---------- recados e ofertas ----------
const quando = t => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 60 ? `há ${Math.max(1, m)} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${Math.floor(m / 1440)} d`; };
async function verRecados() {
  let r = await pede('tenda.recados'), diz = ''; novos = 0; if (!r.ok) return faixa('Recados', r.motivo);
  for (;;) {
    const op = await janela('Recados', 'loja2 banca', (c, b, fecha) => {
      const L = el('div', 'bcL'); for (const x of r.lista) {
        const q = el('div', 'tdR' + (x.lido ? '' : ' novo')), t = el('span', 't'), of = MOEDA.curto(x.valor || 0); if (x.m) q.append(retrato(x.m, 44));
        t.append(el('b', '', x.nome), el('i', '', quando(x.quando)), el('p', '', x.tipo === 'oferta' ? `Oferece ${of} por ${x.m.nome}` : x.tipo === 'aceita' ? `Aceitou: ${x.m.nome} por ${of}` : x.tipo === 'recusa' ? `Não aceitou ${of} por ${x.m.nome}` : x.texto)); if (x.tipo === 'oferta' && x.texto) t.append(el('p', 'fala', `“${x.texto}”`)); q.append(t);
        const o = el('div', 'ops'); if (x.tipo === 'oferta') { if (!x.estado) o.append(botao('Aceitar', () => fecha({ t: 'sim', x }), 'pri'), botao('Recusar', () => fecha({ t: 'nao', x }))); else o.append(el('span', 'nota', x.estado === 1 ? 'Você aceitou' : 'Você recusou')); } if (x.tipo === 'aceita') o.append(x.estado ? el('span', 'nota', 'Negócio fechado') : botao(`Pagar ${of} e receber`, () => fecha({ t: 'busca', x }), 'pri', J.jogador.caixotas < x.valor)); if (o.children.length) q.append(o); L.append(q);
      } if (!r.lista.length) L.append(el('p', 'nota', 'Nada por aqui. Ofertas e recados ficam guardados, mesmo quando você está fora do jogo.')); c.append(L); if (diz) c.append(el('p', 'ofDiz certo', diz)); b.append(botao('Voltar', () => fecha(null)));
    }); diz = ''; if (!op) return;
    if (op.t === 'busca') { const q = await pede('tenda.buscar', { id: op.x.id }); if (q.ok) { J.ses.jogador = q.estado.jogador; J.sincronizar(); if (J.aoMudar) J.aoMudar(); tocar('compra'); diz = `${q.nome}: agora é seu.`; } else diz = q.motivo; }
    else { const q = await pede('tenda.responder', { id: op.x.id, aceitar: op.t === 'sim' }); diz = q.ok ? op.t === 'sim' ? `Combinado! ${op.x.nome} já pode pagar e receber.` : '' : q.motivo; }
    const n = await pede('tenda.recados'); if (n.ok) r = n;
  }
}
const escrever = quem => janela('Recado para ' + quem, 'quantos', (c, b, fecha) => { const i = Object.assign(el('input', 'preco'), { type: 'text', maxLength: TENDA.recados.letras, placeholder: 'Escreva aqui' }), ok = botao('Mandar', () => fecha(i.value.trim()), 'pri', true); i.setAttribute('aria-label', 'Recado'); i.oninput = () => { ok.disabled = !i.value.trim(); }; c.append(i, el('p', 'nota', 'Fica guardado até a pessoa ver.')); b.append(ok, botao('Voltar', () => fecha(null))); });
// antes de comprar: a criatura grande, com forças, golpes e jeito. Comprar pede uma confirmação no próprio botão
const verAntes = (o, dono, ops, falta) => janela(`Loja de ${dono}`, 'loja2 tendaM pvM', (c, b, fecha) => {
  c.append(previa(o.m)); if (o.m.lv > J.jogador.lumeiro.lv) c.append(el('p', 'aviso', 'Mais forte que você: pode não obedecer até o seu nível subir.'));
  if (falta) c.append(el('p', 'aviso', `Custa ${MOEDA.curto(o.preco)}. Você tem ${MOEDA.curto(J.jogador.caixotas)}.`));
  for (const t of ops) { if (t !== 'Comprar') { b.append(botao(t === 'Deixar' ? 'Voltar' : t, () => fecha(t), ops[0] === t ? 'pri' : '')); continue; } let certeza = false; const x = botao(`Comprar · ${MOEDA.curto(o.preco)}`, () => { if (certeza) return fecha(t); certeza = true; x.textContent = `Confirmar compra por ${MOEDA.curto(o.preco)}?`; x.classList.add('certeza'); tocar('clique'); }, 'pri'); b.append(x); }
});
// ---------- a loja dos outros ----------
// longe: vista pelo perfil, com a pessoa em qualquer lugar ou fora do jogo. Dali dá para oferecer, não para comprar.
export async function verLoja(id, longe = false) {
  if (!$('#painel').hidden) return; const antes = J.modo; J.modo = 'conversa'; let diz = '';
  try {
    for (;;) {
      const d = await pede(longe ? 'tenda.vitrine' : 'tenda.ver', { id }); if (!d.ok) { faixa('Loja', d.motivo); break; }
      const o = await janela(`Loja de ${d.dono.nome}`, 'loja2 tendaM', (c, b, fecha) => { c.append(el('p', 'nota tdOuro', `Você tem ${MOEDA.curto(J.jogador.caixotas)}`)); const L = el('div', 'tdG'); for (const q of d.lista) L.append(cartaoBicho(q.m, () => fecha(q), { preco: q.preco })); if (!d.lista.length) L.append(el('p', 'nota', 'Tudo vendido.')); c.append(L); if (diz) c.append(el('p', 'ofDiz certo', diz)); b.append(botao('Deixar recado', () => fecha('recado'), 'pri'), botao('Sair', () => fecha(null))); });
      if (!o) break; diz = '';
      if (o === 'recado') { const t = await escrever(d.dono.nome); if (t) { const r = await pede('tenda.propor', { dono: id, texto: t }); diz = r.ok ? 'Recado entregue.' : r.motivo; } continue; }
      const falta = J.jogador.caixotas < o.preco, ops = longe || falta ? ['Fazer oferta', 'Deixar'] : ['Comprar', 'Fazer oferta', 'Deixar'];
      const i = ops.indexOf(await verAntes(o, d.dono.nome, ops, falta)); if (ops[i] === 'Fazer oferta') { const v = await pedirPreco(o, Math.max(1, Math.round(o.preco * 0.9)), 'Mandar oferta', true); if (v != null) { const r = await pede('tenda.propor', { dono: id, id: o.id, valor: v }); diz = r.ok ? 'Oferta entregue. A resposta chega nos seus recados.' : r.motivo; } continue; }
      if (ops[i] !== 'Comprar') continue;
      const r = await pede('tenda.comprar', { dono: id, id: o.id }); if (r.ok) { J.ses.jogador = r.estado.jogador; J.sincronizar(); if (J.aoMudar) J.aoMudar(); tocar('compra'); diz = `${r.nome}: agora é seu.`; } else diz = r.motivo;
    }
  } finally { J.modo = antes === 'conversa' ? 'conversa' : 'mundo'; J.perto = undefined; }
}
const outrasLojas = () => [...O.outros.values()].filter(o => o.tenda && !o.sala && (o.mapa || 'ilha1') === J.ilha.id && J.tempo - o.visto < 12).map(o => ({ x: o.tx, y: o.ty }));
// a loja que está ao alcance da mão, para o botão de ação do mapa
export function lojaPerto(eu) { let k = null, m = 40; for (const o of O.outros.values()) if (o.tenda && !o.sala && (o.mapa || 'ilha1') === J.ilha.id && J.tempo - o.visto < 12) { const d = Math.hypot(o.x - eu.x, o.y + 12 - eu.y); if (d < m) { m = d; k = o; } } return k ? (k.alvoLoja ||= { loja: k.id, rotulo: 'Ver loja', x: k.x / 16, y: k.y / 16 }) : null; }

// ---------- a barraca no mapa ----------
// quem vende fica entre o toldo e o balcão; duas das criaturas à venda esperam ao lado, vivas
export function desenharBarraca(c, x, y, loja, tempo) {
  const s = arte('tenda')[0], w = larg(s), h = alto(s), X = Math.round(x), Y = Math.round(y) + 12; c.fillStyle = 'rgba(20,10,40,.25)'; c.fillRect(X - w / 2 + 3, Y - 3, w - 4, 4); pinta(c, s, X - Math.round(w / 2), Y - h);
  const S = arte('i_tenda')[0], sy = Y - h - 19 + Math.round(Math.sin(tempo * 2) * 1.5); pinta(c, S, X - Math.round(larg(S) / 2), sy);   // o símbolo de loja aberta, boiando em cima
  const k = 0.5 + 0.5 * Math.sin(tempo * 2.3), g = c.createRadialGradient(X - w / 2 + 3, Y - 26, 1, X - w / 2 + 3, Y - 26, 13); c.save(); c.globalCompositeOperation = 'lighter'; g.addColorStop(0, `rgba(255,190,90,${(0.34 + k * 0.12).toFixed(2)})`); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(X - w / 2 - 12, Y - 40, 30, 30); c.restore();   // a lanterna respira
}
export function bichosDaLoja(loja, x, y, tempo) {
  return (loja.b || []).map((b, i) => { const lado = i ? 1 : -1, px = x + lado * 24, py = y + (i ? 14 : 16), t = tempo + i * 1.9, pulo = t % 5.2 < 0.4 ? Math.sin(t % 5.2 / 0.4 * Math.PI) * 4 : 0; return { y: py, desenha: (c, ox, oy) => { c.fillStyle = 'rgba(20,10,40,.25)'; c.fillRect(Math.round(px + ox) - 6, Math.round(py + oy) - 2, 12, 3); desenharCriatura(c, b, px + ox, py + oy - Math.round(pulo), t, 0.42, -lado, null, t % 9 > 6 ? 0 : lado > 0 ? 4 : 5); } }; });
}
