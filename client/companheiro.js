// Companheiro (1.13): a identidade de cada criatura na tela (registro, personalidade, vínculo e apelido) e as interações com o líder.
// Nada aqui decide progresso: tudo é pedido à Sessao (apelidar, interagir, lider).
import { J, $ } from './jogo.js';
import { el, botao, barra, retrato, elIcone, chipsDeTipos, recolhido } from './ui.js';
import { ESPECIES } from '../content/especies.js';
import { REGIOES } from '../content/regioes.js';
import { ELEMENTOS } from '../content/regras.js';
import { forma } from '../engine/criatura.js';
import { diaReal } from '../engine/jogador.js';
import { nomeProprio, progressoDoVinculo } from '../engine/vinculo.js';
import { habilidadesDe } from '../engine/exploracao.js';
import { PERSONALIDADES, GOSTOS, VINCULO, INTERACOES, APELIDO_MAX } from '../content/vinculo.js';
import { HAB_EXPLORACAO } from '../content/exploracao.js';
import { tocar, grito } from './audio.js';

const data = ms => { try { return new Date(ms).toLocaleDateString('pt-BR'); } catch (e) { return ''; } };
const regiao = id => (REGIOES.find(r => r.id === id) || {}).nome || '';
const COMO = { inicial: 'Entregue pela Anselma', captura: 'Capturado', tutorial: 'Capturado na visita guiada', ovo: 'Socorrido por você', mercado: 'Comprado no mercado da Berga' };
const RESULTADO = { v: 'vitória', c: 'captura', d: 'derrota', f: 'fuga' };
export { nomeProprio };
// "Fagulha (Quibo)" quando há apelido; só o nome da forma quando não há
export const nomeCompleto = m => m.apelido ? `${m.apelido} (${forma(m).nome})` : forma(m).nome;

// de onde veio, sem inventar: criatura de antes da 1.13 diz isso com todas as letras
function origem(m) {
  const r = m.reg || {}, linhas = [];
  if (r.antiga || !r.como) linhas.push('Chegou antes da versão 1.13: a data e o lugar não foram registrados.' + (r.lv != null ? ` Nível ao chegar: ${r.lv}.` : ''));
  else linhas.push(`${COMO[r.como] || 'Chegou'}${r.regiao && r.como !== 'inicial' && r.como !== 'mercado' ? ' em ' + regiao(r.regiao) : ''}, no dia ${data(r.quando)}, no nível ${r.lv}.`);
  if (r.troca) linhas.push(`Veio numa troca com ${r.troca.de} em ${data(r.troca.quando)}.`);
  return linhas;
}
function chipDaPersonalidade(m) { const c = el('i', 'el pers', (PERSONALIDADES[m.pers] || {}).nome || '?'); return c; }
export function barraDoVinculo(m) {
  const v = progressoDoVinculo(m), cx = el('div', 'vinc'), l = el('div', 'vl'); l.append(elIcone('coracao', '#e2553d'), el('b', '', v.nome), el('em', '', v.ate ? `${v.pontos}/${v.ate}` : 'máximo')); cx.append(l, barra(v.ate ? v.pontos / v.ate : 1, 'vb'));   // a barra acompanha o número ao lado (pontos de vínculo sobre o que falta para o próximo nível)
  return cx;
}
// O bloco de identidade da ficha (Menu > Time). 1.16: à vista ficam só a personalidade e o vínculo; a explicação, o registro e as habilidades de exploração ficam em "Ver mais".
export function blocoIdentidade(d, m) {
  const P = PERSONALIDADES[m.pers] || { nome: '?', desc: '', gosta: '' }, v = progressoDoVinculo(m);
  d.append(el('h4', '', 'Vínculo'));
  const lin = el('div', 'vlin'); lin.append(chipDaPersonalidade(m), barraDoVinculo(m)); d.append(lin);
  const mais = recolhido('Ver mais', 'ficha'); d.append(mais);
  mais.append(el('p', '', `${P.nome}: ${P.desc} Gosta de: ${(GOSTOS[P.gosta] || '').toLowerCase()}.`));
  mais.append(el('p', 'nota', v.ate ? `Próximo nível (${v.proximo}): ${VINCULO.niveis[v.nivel + 1].ganha}` : VINCULO.niveis[v.nivel].ganha));
  const f = el('div', 'ficha reg'), linha = (k, txt) => { f.append(el('span', '', k), el('b', '', txt)); };
  linha('Origem', origem(m).join(' '));
  const evos = m.evos || [];
  linha('Evoluções', m.est === 0 ? 'ainda não evoluiu' : evos.length ? evos.map(e => `${ESPECIES[m.sp].formas[e.est].nome} no nível ${e.lv} (${data(e.quando)})`).join('; ') + (evos.length < m.est ? '; as anteriores à 1.13 não foram registradas' : '') : 'anteriores à versão 1.13: não foram registradas');
  const donos = (m.reg && m.reg.donos) || []; if (donos.length) linha('Já cuidaram dele', donos.join(', '));   // 1.18
  const b = m.bat || { n: 0, v: 0, d: 0, cap: 0, ult: [] };
  linha('Batalhas', b.n ? `${b.n} (${b.v} vencidas, ${b.cap} capturas, ${b.d} desmaios)${m.reg && m.reg.antiga ? ', contadas desde a 1.13' : ''}` : m.reg && m.reg.antiga ? 'nenhuma desde a 1.13 (as de antes não foram registradas)' : 'nenhuma ainda');
  if (b.ult && b.ult.length) linha('Últimas', b.ult.slice(0, 3).map(u => `${RESULTADO[u.r] || u.r} contra ${u.c}`).join('; '));
  const habs = habilidadesDe(m); linha('No mapa', habs.map(h => `${HAB_EXPLORACAO[h].nome} (${HAB_EXPLORACAO[h].desc.replace(/\.$/, '').toLowerCase()})`).join('; '));
  mais.append(f);
}

// Painel de apelido. Devolve true se guardou um nome. voltar: o texto do segundo botão.
export function pedirApelido(m, titulo = 'Apelido', voltar = 'Cancelar') {
  return new Promise(res => {
    const p = $('#painel'), caixa = $('#painel .caixa'), c = $('#pC'), b = $('#pB'); caixa.className = 'caixa apel'; $('#pT').textContent = titulo; c.textContent = ''; b.textContent = '';
    const topo = el('div', 'atopo'); topo.append(retrato(m, 56, { anima: true }), el('p', '', `Como ${forma(m).nome} vai se chamar? Até ${APELIDO_MAX} letras. Deixe em branco para usar o nome da espécie.`)); c.append(topo);
    const campo = el('label', 'campo'), inp = el('input'); inp.type = 'text'; inp.maxLength = APELIDO_MAX; inp.value = m.apelido || ''; inp.placeholder = forma(m).nome; inp.autocomplete = 'off'; inp.spellcheck = false; campo.append(el('span', '', 'Apelido'), inp); c.append(campo);
    const aviso = el('p', 'nota'); c.append(aviso);
    const fechar = v => { p.hidden = true; caixa.className = 'caixa'; inp.blur(); if (J.ajustar) J.ajustar(); res(v); };
    const guardar = async () => { const r = await J.pedir('apelidar', [m.id, inp.value]); if (!r.ok) { aviso.textContent = r.motivo; return; } if (J.aoMudar) J.aoMudar(); tocar('clique'); fechar(!!r.apelido); };
    const g = botao('Guardar', guardar, 'pri'); inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') guardar(); };
    b.append(g, botao(voltar, () => fechar(false)));
    p.hidden = false; setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) { /* sem foco */ } }, 60);
  });
}

// ---------- o painel do companheiro (toque no cartão do líder, no mapa) ----------
const contagem = (m, tipo) => (m.hoje && m.hoje.d === diaReal() ? m.hoje[tipo] || 0 : 0);
export function abrirCompanheiro(abrirFicha, id) {   // id: outra criatura do time (pela ficha); sem id, o líder
  let jog = J.jogador, m = jog.time.find(x => x.id === id) || jog.time[0]; if (!m || J.modo !== 'mundo' || !$('#painel').hidden) return;
  J.modo = 'conversa'; tocar('clique');
  const p = $('#painel'), caixa = $('#painel .caixa'), c = $('#pC'), b = $('#pB'); let fala = '', novidade = '';
  let houve = false; const fechar = () => { p.hidden = true; caixa.className = 'caixa'; J.modo = 'mundo'; if (houve) J.afago = { t: J.tempo }; if (J.aoMudar) J.aoMudar(); };   // de volta ao mapa, o companheiro ainda comemora
  const desenhar = anima => {
    jog = J.jogador;   // no online, cada resposta do servidor troca o espelho
    m = jog.time.find(x => x.id === m.id) || jog.time[0]; const E = ESPECIES[m.sp], P = PERSONALIDADES[m.pers] || { nome: '?', gesto: 'olha para você' };
    caixa.className = 'caixa comp'; $('#pT').textContent = nomeProprio(m); c.textContent = ''; b.textContent = '';
    const topo = el('div', 'ctopo'), qd = el('div', 'quadro cq' + (anima ? ' ' + anima : '')); qd.style.background = `linear-gradient(${ELEMENTOS[E.el].cor}55, #e9dcc0 70%)`; qd.append(retrato(m, 96, { anima: true }));
    if (anima) for (let i = 0; i < 5; i++) { const h = el('span', 'cor'); h.append(elIcone(anima === 'come' ? 'estrela' : 'coracao', anima === 'come' ? '#ffc93c' : '#e2553d')); h.style.left = 18 + i * 16 + '%'; h.style.animationDelay = i * 90 + 'ms'; qd.append(h); }
    const info = el('div', 'cinfo'), chips = el('p', 'chips'); chips.append(chipsDeTipos(E), chipDaPersonalidade(m)); if (m.shiny) chips.append(el('i', 'el sh', 'Prismático ✦'));
    info.append(el('p', 'csub', `${m.apelido ? forma(m).nome + ' · ' : ''}Nível ${m.lv}`), chips, barraDoVinculo(m)); topo.append(qd, info); c.append(topo);
    c.append(el('p', 'cfala', fala || `${nomeProprio(m)} ${P.gesto}.`)); if (novidade) c.append(el('p', 'cnova', novidade));
    const g = el('div', 'cacoes');
    for (const [tipo, I] of Object.entries(INTERACOES)) {
      const n = contagem(m, tipo), teto = VINCULO.porDia[tipo], tem = I.item ? jog.itens[I.item] || 0 : null, bt = botao('', () => agir(tipo), 'cacao', m.hp <= 0 || (I.item && (!tem || n >= teto)));
      const t = el('span', 't'); t.append(el('b', '', I.nome), el('i', '', I.item ? (tem ? `Petisco ×${tem}${n >= teto ? ' · chega por hoje' : ''}` : 'sem petisco') : n >= teto ? 'vínculo de hoje completo' : `vínculo hoje ${n}/${teto}`));
      bt.append(elIcone(I.icone, tipo === 'comida' ? '#e2a23d' : tipo === 'carinho' ? '#e2553d' : tipo === 'brincar' ? '#22b8a6' : '#3f9cf0'), t); g.append(bt);
    }
    c.append(g);
    if (m.hp <= 0) c.append(el('p', 'nota', `${nomeProprio(m)} desmaiou. Cure o time para interagir.`));
    const ops = el('div', 'ops c3'); ops.append(botao('Ficha', () => { fechar(); if (abrirFicha) abrirFicha(m.id); }), botao('Trocar líder', trocar, '', jog.time.length < 2), botao('Apelido', async () => { await pedirApelido(m); J.modo = 'conversa'; desenhar(); p.hidden = false; })); c.append(ops);
    b.append(botao('Fechar', fechar, 'pri')); p.hidden = false;
  };
  const SOM = { carinho: 'cura', brincar: 'sobe', conversa: 'fala', comida: 'cura_b' }, ANIMA = { carinho: 'afago', brincar: 'pula', conversa: 'ouve', comida: 'come' };
  async function agir(tipo) {
    const r = await J.pedir('interagir', [m.id, tipo]); if (J.aoMudar) J.aoMudar();
    if (!r.ok) { fala = r.motivo; novidade = ''; tocar('nao'); return desenhar(); }
    fala = r.frase; novidade = r.pontos ? `Vínculo +${r.pontos}` : 'Por hoje o vínculo deste tipo já subiu o que podia. Amanhã tem mais.';
    if (r.para > r.de) { novidade = `Vínculo: ${VINCULO.niveis[r.para].nome}! ${VINCULO.niveis[r.para].ganha}`; tocar('conquista', { vol: 0.7 }); }
    if (r.xp) novidade = `+${r.xp} de XP${r.nivel ? `. Subiu para o nível ${r.nivel}!` : ''}${r.pontos ? ` · ${novidade}` : ''}`; else if (r.volta) novidade += ` XP de novo em ${r.volta >= 60 ? Math.ceil(r.volta / 60) + ' h' : r.volta + ' min'}.`; if (r.nivel) tocar('sobe');
    if (r.lembranca) novidade += ` Lembrança: ${r.lembranca} de ouro.`;
    tocar(SOM[tipo] || 'ok'); grito(m.sp, m.est, { vol: 0.7 }); houve = true; desenhar(ANIMA[tipo]);
  }
  async function trocar() {
    c.textContent = ''; b.textContent = ''; $('#pT').textContent = 'Quem vai na frente?';
    for (const x of jog.time) { const l = botao('', async () => { const r = await J.pedir('lider', [x.id]); if (r.ok) { m = x; fala = `${nomeProprio(x)} agora anda ao seu lado.`; novidade = ''; tocar('clique'); if (J.aoMudar) J.aoMudar(); } desenhar(); }, 'linha lc' + (x === jog.time[0] ? ' on' : '')), t = el('span', 't'); t.append(el('b', '', nomeCompleto(x)), el('i', '', `Nível ${x.lv} · ${(PERSONALIDADES[x.pers] || {}).nome || ''} · ${progressoDoVinculo(x).nome}`)); l.append(retrato(x, 36), t); c.append(l); }
    b.append(botao('Voltar', () => desenhar()));
  }
  desenhar();
}
