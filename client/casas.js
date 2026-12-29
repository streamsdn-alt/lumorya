// O que acontece em cada balcão e em cada móvel das casas da Cidade do Farol. Regra da vila: toda porta abre para algo útil.
// Quem muda o progresso continua sendo a Sessao (J.pedir); aqui é só conversa e tela.
import { avisoDaMare } from './mundo/lugares.js';
import { abrirTorre } from './torre.js';
import { defenderChama } from './grupo.js';
import { portaDasGalerias, usarGaleria } from './mundo/galeria.js';
import { J, $, faixa } from './jogo.js';
import { escolher, painel } from './batalha/fluxo.js';
import { abrirLoja, abrirMercado } from './comercio.js';
import { abrirRoupas, abrirMoveis } from './lojas.js';
import { abrirMenu } from './menu.js';
import { montarPersonagem } from './personagem.js';
import { conversar } from './conversa.js';
import { falaDe } from '../content/moradores.js';
import { subirAoMirante } from './subida.js';
import { HISTORIA, parteDeHoje } from '../content/historias.js';
import { horaDoJogo, diaReal, agoraDoJogo } from '../engine/jogador.js';
import { dicaDoJean } from '../content/vila.js';
import { jeanDoTutorial, presente } from './tutorial.js';
import { DESAFIADORES, FAGULHAS } from '../content/desafios.js';
import { ELEMENTOS } from '../content/regras.js';
import { EMBLEMAS, TITULO_EMBLEMAS, BOSS } from '../content/segredos.js';
import { REGIOES } from '../content/regioes.js';
import { ESPECIES } from '../content/especies.js';
import { atributos } from '../engine/criatura.js';
import { MISSAO } from '../content/missoes.js';
import { MOEDA } from '../content/regras.js';
import { tocar } from './audio.js';
import { abrirOficina } from './oficina.js';
import { abrirBanca } from './banca.js';
import { abrirAfinidade } from './afinidade.js';
import { embarcar } from './viagem.js';
import { dicaDaOdila } from '../content/vitral.js';

const menu = aba => { J.modo = 'mundo'; abrirMenu(aba); };   // abre uma aba do menu no lugar da conversa
import { acaoDaRua } from './rua.js';
import { falarDoCla, rankingDeClas } from './cla.js';
const ACOES_DA_RUA = ['terreno', 'bater', 'correio', 'recado', 'enfeitar', 'expedicao', 'ranking'];
const fala = p => p.fala.replace(/^[^:]+: /, '');

// conversa com quem atende atrás do balcão
export async function atender(p) {
  const tem = J.jogador.time.length + J.jogador.armazem.length > 0;
  if (!tem && p.id === 'aurelia') return presente();
  if (p.papel === 'morador') return falarComMorador(p, tem);
  if (tem && p.papel === 'cla') return falarDoCla(p);
  if (tem && p.papel === 'rankcla') return rankingDeClas(p);
  if (p.def) return comHistoria(p, [falaDe(p.def, J.jogador, (J.hora ?? horaDoJogo()) * 24, p.vez++)], tem);
  if (p.papel === 'mentor') {
    if (p.id !== 'odila') { if (await jeanDoTutorial(p, tem)) return; if (!tem) return conversar(p, ['A Aurélia está na praça, procurando você. Ela disse que é importante.']); }
    const cansadas = J.jogador.time.some(m => m.hp < atributos(m).hp), i = await conversar(p, [cansadas ? 'Que caminhada! Quer deixar o time descansar na luz?' : 'Como vai a jornada?'], [cansadas ? 'Descansar na luz' : 'Pedir uma dica', 'Abrir a Coleção', 'Agora não']);
    return i === 0 ? (cansadas ? descansar(p) : conversar(p, [(p.id === 'odila' ? dicaDaOdila : dicaDoJean)(J.jogador)])) : i === 1 ? menu('best') : null;
  }
  if (!tem) return conversar(p, [fala(p)]);
  if (p.papel === 'barqueiro') return embarcar(p);
  if (p.papel === 'oficina') return abrirOficina(p.id === 'zoraide' ? 'Refinaria' : 'Oficina');
  if (p.papel === 'loja') return abrirLoja(p.nome);
  if (p.papel === 'banca') return abrirBanca(p);
  if (p.papel === 'mercado') return abrirMercado();
  if (p.papel === 'roupas') return abrirRoupas(p.nome);
  if (p.papel === 'moveis') return abrirMoveis();
  return conversar(p, [fala(p)]);
}

// a luz do farol: cura o time inteiro, de graça
async function descansar(p) { const r = await J.pedir('curar', []); if (J.aoMudar) J.aoMudar(); const t = r.ok ? 'A luz passou por todos. Estão descansados!' : r.motivo; return p ? conversar(p, [{ txt: t, cara: r.ok ? 'feliz' : 'normal' }]) : faixa(J.jogador.mapa === 'ilha1' ? 'Luz do farol' : 'Luz do Cristal', r.ok ? 'Time descansado' : r.motivo); }
// 0.26.0: depois da fala de sempre, quem tem uma parte da história para hoje oferece contar
async function comHistoria(p, falas, tem) {
  const H = HISTORIA[p.id], n = H && tem ? parteDeHoje(J.jogador, p.id, diaReal(agoraDoJogo())) : null; if (n == null) return conversar(p, falas);
  if (await conversar(p, [...falas, n ? 'Quer ouvir o resto daquela história?' : 'Tenho uma história. Quer ouvir?'], ['Ouvir', 'Agora não']) !== 0) return;
  const r = await J.pedir('ouvirHistoria', [p.id]); if (!r.ok) return conversar(p, [r.motivo]);
  await conversar(p, H.partes[r.n]); tocar('aviso'); faixa(H.titulo, r.fim ? 'História completa, guardada no Diário' : `Parte ${r.n + 1} de ${H.partes.length}. Continua amanhã`);
}
// Morador da praça: a fala de sempre e, se a Sessao disser que ele tem uma missão para o jogador, o pedido, o lembrete ou a entrega.
async function falarComMorador(p, tem) {
  const fala = falaDe(p.def, J.jogador, (J.hora ?? horaDoJogo()) * 24, p.vez++), r = tem ? await J.pedir('missoes', []) : null, q = r && r.ok && r.lista.find(x => x.de === p.id), M = q && MISSAO[q.id];
  if (p.def.barco && tem && !(q && q.estado === 'pronta')) return embarcar(p);
  if (!M) return comHistoria(p, [fala], tem);
  if (q.estado === 'nova') {
    if (await conversar(p, [fala, M.pedido, `Missão: ${M.titulo}. Prêmio: ${MOEDA.texto(M.premio)}.`], ['Aceitar', 'Agora não']) !== 0) return;
    const a = await J.pedir('aceitarMissao', [M.id]); J.vivoJa = true;
    return conversar(p, [a.ok ? { txt: 'Combinado! Volte aqui quando conseguir.', cara: 'feliz' } : a.motivo]);
  }
  if (q.estado === 'ativa') return comHistoria(p, [M.lembra, M.tipo === 'trazer' ? `Missão: ${M.titulo}.` : `Missão: ${M.titulo}. Até agora: ${q.n} de ${q.total}.`], tem);
  const e = await J.pedir('entregarMissao', [M.id]); J.vivoJa = true; if (J.aoMudar) J.aoMudar();
  if (!e.ok) return conversar(p, [e.motivo]);
  tocar('compra'); return conversar(p, [{ txt: M.obrigado, cara: 'feliz' }, ...e.linhas]);
}

// guarda-roupa: abre a tela do Personagem (1.14), a mesma do lobby
function aparencia() {
  return new Promise(res => { $('#painel .caixa').className = 'caixa'; $('#pT').textContent = 'Personagem'; const c = $('#pC'); c.textContent = ''; $('#pB').textContent = ''; montarPersonagem(c, () => { $('#painel').hidden = true; res(); }); $('#painel').hidden = false; });
}
function trofeus() {
  const v = J.jogador.vencidos, faltam = DESAFIADORES.filter(d => !v[d.id]).length, linhas = DESAFIADORES.filter(d => v[d.id]).map(d => `${d.nome}, mestre da luz ${ELEMENTOS[d.el].nome}: ${v[d.id] === 1 ? 'vencido uma vez' : `vencido ${v[d.id]} vezes`}.`); if (faltam) linhas.push(faltam === 1 ? 'Um lugar vazio: falta um mestre.' : `${faltam} lugares vazios: um para cada mestre que você ainda não venceu.`);
  const n = DESAFIADORES.filter(d => v[d.id]).length;
  for (const k in FAGULHAS) linhas.push(J.jogador.fagulhas[k] ? `★ ${FAGULHAS[k]}` : `☆ ${FAGULHAS[k]}`);
  return painel(`Troféus ${n}/${DESAFIADORES.length}`, linhas);
}
export const temOsSete = j => Object.keys(EMBLEMAS).every(r => j.emblemas && j.emblemas[r]);
function emblemas() {
  const jog = J.jogador, ids = Object.keys(EMBLEMAS), tem = ids.filter(r => jog.emblemas[r]).length, nomeR = id => REGIOES.find(r => r.id === id).nome;
  const linhas = ids.map(r => jog.emblemas[r] ? `★ ${EMBLEMAS[r]}: ${nomeR(r)}.` : `☆ ${nomeR(r)}`);
  linhas.push(temOsSete(jog) ? `Quadro completo! Você é ${TITULO_EMBLEMAS}. O boné dos emblemas está no guarda-roupa.` : 'Vença um chefe de cada região. Com todos, vêm um título e um boné só seu.');
  for (const o of jog.ovos || []) linhas.push(`${ESPECIES[o.sp].formas[0].nome} descansa na sua mochila: ${o.vitorias} de ${BOSS.ovo.vitorias} vitórias para acordar.`);
  return painel(`Emblemas ${tem}/${ids.length}`, linhas);
}
// móveis que fazem algo (os `usos` de content/interiores.js)
export async function usarMovel(u) {
  if (u.acao === 'torre') return abrirTorre();
  if (u.acao === 'mirante') return subirAoMirante();
  if (u.acao === 'vigilia') return defenderChama();
  if (u.acao === 'galerias') return portaDasGalerias();
  if (u.acao === 'galeria') return usarGaleria(u);
  if (u.acao === 'bestiario') return menu('best');
  if (u.acao === 'armazem') return J.jogador.time.length + J.jogador.armazem.length ? menu('time') : painel('Armazém', ['Vazio. Fale com a Anselma para escolher a sua primeira criatura.']);
  if (u.acao === 'curar') return J.jogador.time.length ? descansar() : faixa('Luz do farol', 'Fale com a Anselma primeiro');
  if (u.acao === 'afinidade') return abrirAfinidade();
  if (u.acao === 'aparencia') return aparencia();
  if (u.acao === 'trofeus') return trofeus();
  if (u.acao === 'emblemas') return emblemas();
  if (u.acao === 'festa') { const r = await J.pedir('presenteDaFesta', []); if (J.aoMudar) J.aoMudar(); return painel(r.ok ? r.titulo : u.rotulo, r.ok ? r.linhas : [r.motivo]); }
  if (ACOES_DA_RUA.includes(u.acao)) return acaoDaRua(u);
  if (u.acao === 'placa') return painel(u.mare ? 'Aviso da maré' : u.titulo || 'Placa', u.mare ? [...u.falas, avisoDaMare()] : u.falas);
  if (u.acao === 'natal') { const r = await J.pedir('presenteDeNatal', []); if (r.ok) { tocar('bau'); if (J.aoMudar) J.aoMudar(); } return painel(r.ok ? 'Feliz Natal!' : 'Árvore de Natal', r.ok ? r.linhas : [r.motivo]); }
  faixa(u.rotulo);
}
