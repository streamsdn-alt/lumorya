// Mundo vivo na tela: bosses que aparecem e somem, baús pequenos do dia, mercador viajante e os avisos de evento.
// Tudo vem da Sessao (pedido `mundoVivo`; no online, do servidor): aqui só se desenha, avisa e conversa.
import { acertarRelogio } from '../../engine/jogador.js';
import { J, faixa } from '../jogo.js';
import { O } from '../online.js';
import { tocar } from '../audio.js';
import { arte, tinta, larg, alto, pinta } from './arte.js';
import { desenharCriatura } from '../sprites/criaturas.js';
import { folhaPessoa, desenharPessoa, quadroParado } from '../sprites/pessoas.js';
import { deGorro } from './natal.js';
import { painel, iniciarDesafio } from '../batalha/fluxo.js';
import { conversar } from '../conversa.js';
import { RAID } from '../../content/astros.js';
import { criar, forma } from '../../engine/criatura.js';
import { REGIOES } from '../../content/regioes.js';
import { LENDARIO } from '../../content/regras.js';
import { ESPECIES } from '../../content/especies.js';
import { ITENS } from '../../content/itens.js';
import { BOSS } from '../../content/segredos.js';
import { MOEDA } from '../../content/regras.js';
import { CLIMA } from '../../content/clima.js';
import { oferecerCaca } from '../caca.js';
import { CACA } from '../../content/segredos.js';
import { HISTORIA, parteDeHoje } from '../../content/historias.js';
import { ceuTomado } from './acontecimentos.js';
import { diaReal, agoraDoJogo } from '../../engine/jogador.js';

const T = 16, INTERVALO = 4, liso = cor => ({ cor, liso: true });
const nomeDe = id => (REGIOES.find(r => r.id === id) || {}).nome || id, especie = sp => ESPECIES[sp].formas[0].nome;
const ARTIGO = { campo: 'os', bosque: 'a', vila: 'a' }, em = id => `n${ARTIGO[id] || 'o'} ${nomeDe(id)}`, oLugar = id => `${ARTIGO[id] || 'o'} ${nomeDe(id)}`;   // "na Floresta Verdante", "nos Campos Dourados"
// ---------- a raid do Altar (etapa 5) ----------
const COR_DO_ASTRO = { aurivael: '255,214,90', nolumei: '170,222,255', vesperuon: '190,140,255' }, hora = t => new Date(t).getHours() + 'h', dias = t => { const n = Math.max(1, Math.ceil((t - agoraVivo()) / 86400000)); return n === 1 ? '1 dia' : n + ' dias'; };
function raidNoMapa(r) {
  const R = r.raid; if (!R || R.x == null) return; const viva = R.fase === 'luta' || R.fase === 'chamada';
  if (viva) { const id = R.id; ponto('raid', { ...R, id }, { criatura: (pontos.get(id) || {}).criatura || Object.assign(criar(R.sp, RAID.nivel), { chefe: { vida: 1, forca: 1 } }) }); } else ponto('altar', { ...R, id: 'altar' });
}
// quem ajudou tem um minuto para apontar a Lumbra; depois o servidor sorteia um
async function chamadaDoAltar(R) {
  if (J.chamada === R.id || J.modo !== 'mundo') return; J.chamada = R.id; J.modo = 'conversa'; tocar('conquista', { fixo: true });
  const i = await painel(`${especie(R.sp)} se acalmou`, ['Aponte a Lumbra para ele agora.', 'Entre todos que apontarem, ele escolhe um para acompanhar por um mês.'], ['Apontar a Lumbra', 'Deixar para os outros']); if (J.modo === 'conversa') J.modo = 'mundo';
  if (i !== 0) return; const q = await J.pedir('apontarCelestial', []); faixa(q.ok ? 'Luz apontada' : 'Altar', q.ok ? 'Esperando os outros...' : q.motivo); J.vivoJa = true;
}
async function verAltar(R) {
  const l = R.prox ? [`Próximo a descer: ${especie(R.prox.sp)}, às ${hora(R.prox.de)}. Fica ${RAID.dura} minutos.`] : []; const com = Object.entries(R.astros || {});
  for (const [sp, a] of com) l.push(`${especie(sp)} está com ${a.meu ? 'você' : a.nome} por mais ${dias(a.ate)}.`); if (!com.length) l.push('Os três celestiais estão no céu.');
  return painel('Altar dos Celestiais', l);
}
async function enfrentarRaid(p) {
  const R = J.vivo.raid && J.vivo.raid.id === p.id ? J.vivo.raid : p.def, nome = especie(R.sp); if (R.fase === 'chamada') { if (R.posso) { J.modo = 'mundo'; return chamadaDoAltar({ ...R }); } return painel(nome, [R.apontei ? 'A sua luz já está apontada. Falta pouco.' : 'Ele já se acalmou. Quem ajudou está apontando a Lumbra.']); }
  const v = Math.max(1, Math.round(R.vida / R.cheia * 100)); if (R.forte) { rugido(); J.tremor = 1; return painel(nome, [`É luz demais para a sua Lumbra. Volte com o nível ${RAID.lumeiroMin} de Lumeiro.`]); }
  const l = [`Celestial, nível ${RAID.nivel}. Vida: ${v}%, uma só para todos.`, R.gente ? `${R.gente} ${R.gente === 1 ? 'lumeiro já está' : 'lumeiros já estão'} na luta. Vai embora em ${minutos(R.ate - agoraVivo())}.` : `Chame os amigos. Vai embora em ${minutos(R.ate - agoraVivo())}.`, R.eco ? 'Este é o eco: o de verdade está com um lumeiro. Quem ajudar ganha o prêmio.' : 'Quem ajudar ganha o prêmio e a chance de ficar com ele por um mês.'];
  if (await painel(nome, l, ['Enfrentar', 'Agora não']) !== 0) return; await iniciarDesafio('enfrentarCelestial', []); J.vivoJa = true;
}
export const MERCADOR = { nome: 'Mercador viajante', visual: { pele: '#c98d62', cabelo: '#3a2a2a', roupa: '#7a4a8a', calca: '#4a3a2a', chapeu: '#d9b45a', chapeuTipo: 'palha', roupaTipo: 'capa', capa: '#5a3a6a', barba: true, mochila: '#a8743a', corpo: 'largo' } };
const MADEIRA = p => p[0] > 58 && p[0] < 178 && p[0] > p[2] + 12 && p[0] - p[1] < 74;
let S = null;
function sprites() {
  if (S) return S;
  const azul = tinta('bau_fechado', '#3f9aa6', MADEIRA, 96), azulAberto = tinta('bau_aberto', '#3f9aa6', MADEIRA, 96);   // o baú do dia é verde-água: não se confunde com os fixos
  return S = { bau: [azul, azulAberto], banca: arte('mercador')[0] };
}

// o rugido de quando um boss aparece (client/audio.js; respeita os volumes de Config)
export const rugido = () => tocar('rugido', { fixo: true });

// ---------- conversa com a Sessao ----------
const pontos = new Map();   // id → ponto do mapa (o mesmo objeto de uma consulta para a outra, para o botão de ação não piscar)
const ponto = (tipo, o, extra) => { let p = pontos.get(o.id); if (!p) pontos.set(o.id, p = { tipo, id: o.id }); return Object.assign(p, { x: o.x, y: o.y, def: o, vivo: true }, extra); };
function avisar(r) {
  const vistos = J.vivoVistos ||= new Set(), fila = [];
  for (const b of r.bosses) if (!vistos.has(b.id)) { vistos.add(b.id); if (!b.venci) fila.push(b.de > r.agora - 90000 ? () => { J.tremor = 1.6; rugido(); faixa('A terra tremeu!', 'Veio lá d' + oLugar(b.regiao)); } : () => faixa('A terra treme de leve', 'Vem lá d' + oLugar(b.regiao))); }
  if (r.lendario && !vistos.has('lenda' + r.lendario.sp + r.lendario.hora)) { vistos.add('lenda' + r.lendario.sp + r.lendario.hora); fila.push(() => { rugido(); faixa(`${especie(r.lendario.sp)} cruza o céu`, 'Pousou ' + em(r.lendario.regiao)); }); }
  for (const e of r.eventos) if (!vistos.has(e.id)) { vistos.add(e.id); const aviso = ['Mercador viajante', `Parou ${em(e.regiao)}`]; fila.push(() => { tocar('aviso'); faixa(...aviso); }); }
  const R = r.raid; if (R && R.fase === 'luta' && !vistos.has(R.id)) { vistos.add(R.id); fila.push(() => { rugido(); faixa(`${especie(R.sp)} desceu ao Altar`, 'Vão juntos: a vida dele é uma só'); }); }
  if (fila.length) { fila[0](); J.faixaT = 4.2; fila.slice(1).forEach((f, i) => setTimeout(() => { f(); J.faixaT = 4.2; }, 4400 * (i + 1))); }
}
function receber(r) {
  if (!r || !r.ok) return; J.vivo = r; r.em = J.tempo; if (r.agora) acertarRelogio(r.agora - Date.now());
  for (const p of pontos.values()) p.vivo = false;
  for (const b of r.bosses) if (b.x != null && !b.venci) ponto('boss', b, { criatura: (pontos.get(b.id) || {}).criatura || Object.assign(criar(b.sp, b.lv, { est: b.est, shiny: b.shiny }), { chefe: { vida: BOSS.vida, forca: BOSS.forca } }) });
  if (r.lendario && r.lendario.regiao === (J.regiao && J.regiao.id)) { const q = r.lendario, id = 'lenda_' + q.sp; ponto('lendario', { ...q, id, x: q.x, y: q.y }, { criatura: (pontos.get(id) || {}).criatura || Object.assign(criar(q.sp, q.lv, { shiny: q.shiny }), { chefe: { ...LENDARIO.chefe } }) }); }   // o lendário da ilha (1.16): só para quem venceu o campeão, um encontro por dia
  raidNoMapa(r); for (const b of r.baus) ponto('baudia', b);
  for (const e of r.eventos) if (e.tipo === 'mercador' && e.x != null) ponto('mercador', e, { nome: MERCADOR.nome, visual: MERCADOR.visual });
  for (const [id, p] of pontos) if (!p.vivo) pontos.delete(id);
  if (J.perto && ['boss', 'baudia', 'mercador', 'lendario', 'raid', 'altar'].includes(J.perto.tipo) && !pontos.has(J.perto.id)) J.perto = undefined;
  avisar(r); oferecerCaca(r.cacas); if (r.raid && r.raid.posso) chamadaDoAltar(r.raid);
}
// o clima da região onde o lumeiro está (dentro de casa não chove)
export const climaAqui = () => J.devClima || (ceuTomado() ? 'limpo' : 0) || ((!J.mundo.sala || J.mundo.rua) && J.regiao && J.vivo && J.vivo.clima && J.vivo.clima[J.regiao.id]) || 'limpo';
// o que o morador tem para o jogador: '!' (um pedido novo), '?' (esperando a entrega) ou nada
export const sinalDaMissao = q => { const ms = J.vivo && J.vivo.missoes, x = ms && ms.find(k => k.de === q.id); const s = x ? (x.estado === 'nova' ? '!' : x.estado === 'pronta' ? '?' : null) : null; return s || (HISTORIA[q.id] && J.jogador.time.length && parteDeHoje(J.jogador, q.id, diaReal(agoraDoJogo())) != null ? '…' : null); };   // …: tem uma história para contar (0.26.0)
// pergunta à Sessao de tempos em tempos (e na hora, quando algo muda: região, fim de batalha, aviso do mundo)
export function passoVivo(dt) {
  if (!J.ses || !J.jogador.time.length && !J.jogador.armazem.length) return;   // antes da primeira criatura o mundo espera
  const mundo = O.mundo ? O.mundo.id : null; if (mundo !== J.vivoMundo) { J.vivoMundo = mundo; pontos.clear(); J.vivo = null; J.vivoJa = true; }   // entrou ou saiu de um mundo: os bosses são outros
  J.vivoT = (J.vivoT ?? 0) - dt; if (J.vivoPedindo || (J.vivoT > 0 && !J.vivoJa)) return;
  J.vivoT = INTERVALO; J.vivoJa = false; J.vivoPedindo = true; const ses = J.ses;
  ses.chamar('mundoVivo', [J.eu.x / T, J.eu.y / T]).then(r => { J.vivoPedindo = false; if (ses === J.ses) receber(r); }, () => { J.vivoPedindo = false; });
}
export function zerarVivo() { pontos.clear(); J.vivo = null; J.vivoVistos = null; J.vivoJa = true; }
export const pontosVivos = () => J.mundo.sala ? [] : [...pontos.values()];
// não se atravessa um boss, um baú ou o mercador; mas quem já está em cima (apareceu ali) pode sair
export const barraVivo = (x, y) => !J.mundo.sala && [...pontos.values()].some(p => { if (p.tipo === 'altar' || p.tipo === 'raid') return false; const dx = Math.abs(p.x * T - x), dy = Math.abs(p.y * T - 4 - y); return dx < 9 && dy < 6 && dx + dy < Math.abs(p.x * T - J.eu.x) + Math.abs(p.y * T - 4 - J.eu.y); });
export const pontoVivoPerto = eu => J.mundo.sala ? null : [...pontos.values()].find(p => Math.hypot(p.x * T - eu.x, p.y * T - 6 - eu.y) < (p.tipo === 'raid' || p.tipo === 'altar' ? 40 : p.tipo === 'boss' || p.tipo === 'lendario' ? 30 : 24) && !(p.tipo === 'baudia' && p.def.aberto)) || null;
export { rotuloVivo } from './rotulo-vivo.js';

export function entidadesDoVivo(tempo) {
  if (J.mundo.sala) return []; const s = sprites(), out = [];
  for (const p of pontos.values()) {
    const x = p.x * T, y = p.y * T;
    if (p.tipo === 'baudia') { const im = s.bau[p.def.aberto ? 1 : 0]; out.push({ y, desenha: (c, ox, oy) => pinta(c, im, Math.round(x + ox - larg(im) / 2), Math.round(y + oy - alto(im) + 2)) }); }
    else if (p.tipo === 'mercador') { const f = folhaPessoa(deGorro(MERCADOR.visual)); out.push({ y, desenha: (c, ox, oy) => { pinta(c, s.banca, Math.round(x + ox + 7), Math.round(y + oy - alto(s.banca) + 1)); desenharPessoa(c, f, x + ox, y + oy, 0, quadroParado(tempo, 3)); } }); }
    else if (p.tipo === 'altar') continue;
    else if (p.tipo === 'raid') out.push({ y: y - 76, desenha: (c, ox, oy) => {   // uma coluna de luz desce do céu; o celestial flutua dentro dela
      const cor = COR_DO_ASTRO[p.def.sp], k = 0.5 + 0.5 * Math.sin(tempo * 1.8), X = Math.round(x + ox), Y = Math.round(y + oy) - 120;   // em cima da bacia, com o arco das sete luzes atrás dele
      for (let i = 0; i < 3; i++) { const w = 58 - i * 16, g = c.createLinearGradient(0, Y - 150, 0, Y); g.addColorStop(0, `rgba(${cor},0)`); g.addColorStop(1, `rgba(${cor},${0.13 + k * 0.05})`); c.fillStyle = g; c.fillRect(X - w / 2, Y - 150, w, 150); }
      for (const [w, a] of [[40, 0.18], [28, 0.3]]) { c.fillStyle = `rgba(${cor},${a + k * 0.1})`; c.beginPath(); c.ellipse(X, Y - 1, w, w * 0.32, 0, 0, 7); c.fill(); }
      desenharCriatura(c, p.criatura, X, Y - 5 - Math.round(k * 4), tempo, 1);
      for (let i = 0; i < 9; i++) { const q = (tempo * 0.28 + i / 9) % 1, a = i * 2.4 + tempo * 0.6; c.fillStyle = i % 3 ? `rgba(${cor},${1 - q})` : `rgba(255,255,255,${1 - q})`; c.fillRect(Math.round(X + Math.cos(a) * 30), Math.round(Y - q * 96), 2, 2); }
    } });
    else if (p.tipo === 'lendario') out.push({ y, desenha: (c, ox, oy) => {   // o lendário: aura roxa (azulada no prismático), faíscas em volta e um leve flutuar
      const k = 0.5 + 0.5 * Math.sin(tempo * 2.4), sh = p.def.shiny;
      c.fillStyle = sh ? `rgba(160,235,255,${0.24 + k * 0.18})` : `rgba(190,130,255,${0.24 + k * 0.18})`; c.beginPath(); c.ellipse(x + ox, y + oy - 2, 26, 8, 0, 0, 7); c.fill();
      c.fillStyle = sh ? `rgba(160,235,255,${0.1 + k * 0.08})` : `rgba(255,220,120,${0.1 + k * 0.08})`; c.beginPath(); c.ellipse(x + ox, y + oy - 2, 34, 11, 0, 0, 7); c.fill();
      desenharCriatura(c, p.criatura, x + ox, y + oy - Math.round(k * 2), tempo, 0.8);
      for (let i = 0; i < 5; i++) { const a = tempo * 1.6 + i * 1.25; c.fillStyle = i % 2 ? '#fff' : sh ? '#9fe8ff' : '#ffd24a'; c.fillRect(Math.round(x + ox + Math.cos(a) * 22), Math.round(y + oy - 22 + Math.sin(a * 1.3) * 14), 2, 2); }
    } });
    else out.push({ y, desenha: (c, ox, oy) => {
      const k = 0.5 + 0.5 * Math.sin(tempo * 3), resta = (p.def.ate - (J.vivo.agora + (J.tempo - J.vivo.em) * 1000)) / 1000;
      c.fillStyle = p.def.shiny ? `rgba(160,235,255,${0.2 + k * 0.16})` : `rgba(255,201,60,${0.18 + k * 0.14})`; c.beginPath(); c.ellipse(x + ox, y + oy - 2, 22, 7, 0, 0, 7); c.fill();
      if (resta < 60 && Math.floor(tempo * 4) % 2) return;   // no último minuto ele pisca: está indo embora
      desenharCriatura(c, p.criatura, x + ox, y + oy, tempo, 0.75);
      if (p.def.shiny) for (let i = 0; i < 3; i++) { const a = tempo * 2 + i * 2.1; c.fillStyle = '#fff'; c.fillRect(Math.round(x + ox + Math.cos(a) * 18), Math.round(y + oy - 20 + Math.sin(a * 1.3) * 12), 2, 2); }
    } });
  }
  return out;
}
const minutos = ms => { const m = Math.max(1, Math.ceil(ms / 60000)); return m === 1 ? '1 minuto' : `${m} minutos`; };
const agoraVivo = () => J.vivo.agora + (J.tempo - J.vivo.em) * 1000;
export async function usarPontoVivo(p) {
  if (p.tipo === 'baudia') { const r = await J.pedir('abrirBau', [p.id]); if (r.ok) p.def.aberto = true; if (J.aoMudar) J.aoMudar(); return painel('Baú pequeno', r.ok ? [...r.linhas, 'Amanhã aparecem outros, em outros lugares.'] : [r.motivo]); }
  if (p.tipo === 'mercador') {
    const e = p.def; let fala = { txt: `Olá! Ando por aí com coisas que loja nenhuma vende. Fico só mais ${minutos(e.ate - agoraVivo())} por aqui.`, cara: 'feliz' };
    for (;;) {
      const levou = e.comprados || [], i = await conversar(MERCADOR, [fala], [...e.ofertas.map((o, k) => levou.includes(k) ? `${ITENS[o.item].nome} (já levou)` : `${ITENS[o.item].nome} · ${MOEDA.curto(o.preco)}`), 'Agora não']);
      if (i >= e.ofertas.length) return;
      const r = await J.pedir('comprarDoMercador', [i]); if (J.aoMudar) J.aoMudar();
      if (r.ok) (e.comprados ||= []).push(i);
      fala = r.ok ? { txt: `${r.nome} é seu. Mais alguma coisa?`, cara: 'feliz' } : { txt: r.motivo };
    }
  }
  if (p.tipo === 'altar') return verAltar(J.vivo.raid || p.def);
  if (!J.jogador.time.some(m => m.hp > 0)) return painel('Sem criatura', ['Descanse na luz que cura antes de se arriscar.']);
  if (p.tipo === 'raid') return enfrentarRaid(p);
  if (p.tipo === 'lendario') {
    const m = p.criatura, nome = forma(m).nome;
    if (p.def.forte) { rugido(); J.tremor = 1.1; const r = await J.pedir('lendario', [p.def.sp]); return painel(nome, [r.motivo, `Ele vai embora em ${minutos(p.def.ate - agoraVivo())} e volta em outra noite.`]); }
    if (await painel(nome, [`Um lendário, nível ${m.lv}. É um encontro por passagem.`, 'Deixe a vida dele bem baixa e use a sua melhor pilha.'], ['Enfrentar', 'Agora não']) !== 0) return;
    await iniciarDesafio('lendario', [p.def.sp]); pontos.delete(p.id); J.vivoJa = true; return;
  }
  const b = p.def, m = p.criatura, hoje = J.vivo.hoje, completo = hoje.bosses < hoje.completos;
  const linhas = [`${forma(m).nome}${b.shiny ? ' prismático' : ''}, nível ${m.lv}. É um chefe: muito mais vida que o normal.`, b.ferido ? 'Ele já está ferido: a vida é uma só para todos que o enfrentam.' : 'Chame os amigos: a vida dele é uma só para todos.',
    `Quem ajudar a vencer ganha ${CACA.tentativas} chances de capturar.`,
    completo ? `Vai embora em ${minutos(b.ate - agoraVivo())}. Prêmio completo: ${hoje.bosses + 1}º chefe de hoje (até ${hoje.completos}).` : `Você já venceu ${hoje.bosses} chefes hoje: este paga só ouro e experiência.`];
  if (await painel(b.nome, linhas, ['Enfrentar', 'Agora não']) !== 0) return;
  await iniciarDesafio('chefe', [b.id]); J.vivoJa = true;
}
