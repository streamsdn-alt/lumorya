// O que acontece em cada balcão e em cada móvel das casas da Cidade do Farol. Regra da vila: toda porta abre para algo útil.
// Quem muda o progresso continua sendo a Sessao (J.pedir); aqui é só conversa e tela.
import { avisoDaMare } from './mundo/lugares.js';
import { J, $, faixa, escolherInicial, agendarInicial } from './jogo.js';
import { escolher, painel } from './batalha/fluxo.js';
import { abrirLoja, abrirMercado } from './comercio.js';
import { abrirRoupas, abrirMoveis } from './lojas.js';
import { abrirMenu } from './menu.js';
import { montarPersonagem } from './personagem.js';
import { conversar } from './conversa.js';
import { falaDe } from '../content/moradores.js';
import { horaDoJogo } from '../engine/jogador.js';
import { dicaDoJean } from '../content/vila.js';
import { jeanDoTutorial } from './tutorial.js';
import { DESAFIADORES } from '../content/desafios.js';
import { ELEMENTOS } from '../content/regras.js';
import { EMBLEMAS, TITULO_EMBLEMAS, EMBLEMAS2, TITULO_EMBLEMAS2, BOSS } from '../content/segredos.js';
import { REGIOES } from '../content/regioes.js';
import { ESPECIES } from '../content/especies.js';
import { atributos } from '../engine/criatura.js';
import { MISSAO } from '../content/missoes.js';
import { MOEDA } from '../content/regras.js';
import { tocar } from './audio.js';
import { falasDoPorto, olharBarco, falasDaArca, faltaParaNavegar, BARCO } from '../content/porto.js';
import { ESTACAO } from '../content/ilha2.js';
import { viajar } from './viagem.js';

const menu = aba => { J.modo = 'mundo'; abrirMenu(aba); };   // abre uma aba do menu no lugar da conversa
import { acaoDaRua } from './rua.js';
const ACOES_DA_RUA = ['terreno', 'bater', 'correio', 'recado', 'enfeitar', 'expedicao', 'ranking'];
const fala = p => p.fala.replace(/^[^:]+: /, '');

// conversa com quem atende atrás do balcão
export async function atender(p) {
  const tem = J.jogador.time.length + J.jogador.armazem.length > 0;
  if (p.papel === 'morador') return falarComMorador(p, tem);
  if (p.papel === 'barqueiro') return barqueiro(p);
  if (p.papel === 'mentor') {
    if (await jeanDoTutorial(p, tem)) return;
    if (!tem) return escolherInicial();
    const i = await conversar(p, ['Como vai a jornada? Posso dar uma dica ou abrir o luminário.'], ['Pedir uma dica', 'Abrir o luminário', 'Agora não']);
    return i === 0 ? conversar(p, [dicaDoJean(J.jogador)]) : i === 1 ? menu('best') : null;
  }
  if (!tem) return conversar(p, [fala(p)]);
  if (p.papel === 'loja') return abrirLoja();
  if (p.papel === 'mercado') return abrirMercado();
  if (p.papel === 'roupas') return abrirRoupas();
  if (p.papel === 'moveis') return abrirMoveis();
  if (p.papel === 'enfermaria') {
    const jog = J.jogador, cansados = [...jog.time, ...jog.armazem].filter(m => m.hp < atributos(m).hp).length;
    const i = await conversar(p, [cansados ? `${cansados} ${cansados === 1 ? 'criatura precisa' : 'criaturas precisam'} de cuidado. Deixa comigo?` : { txt: 'Seu time está inteiro! Quer mexer no armazém?', cara: 'feliz' }], ['Curar o time', `Abrir o armazém (${jog.armazem.length})`, 'Agora não']);
    if (i === 0) { const r = await J.pedir('curar', []); if (J.aoMudar) J.aoMudar(); return conversar(p, [{ txt: r.ok ? 'Prontinho. Estão todos descansados, inclusive os do armazém.' : r.motivo, cara: r.ok ? 'feliz' : 'normal' }]); }
    return i === 1 ? menu('time') : null;
  }
  return conversar(p, [fala(p)]);
}

// O Seu Quirino e o Vaga-lume (1.16). Na Ilha do Farol: conta o que falta ou, com tudo pronto, oferece o embarque. Em Vitral: leva de volta.
// O pedido de viagem vai para a Sessao (navegar); a cena da travessia é de client/viagem.js.
async function barqueiro(p) {
  const jog = J.jogador, naArca = jog.mapa !== 'ilha1';
  if (!naArca && !faltaParaNavegar(jog).pode) return conversar(p, falasDoPorto(jog));
  const i = await conversar(p, naArca ? falasDaArca(jog) : falasDoPorto(jog), [naArca ? 'Voltar para a Ilha do Farol' : 'Embarcar para a Ilha do Vitral', 'Agora não']);
  if (i === 0) { await viajar(p); agendarInicial(); }   // na primeira chegada ao Vitral o jogador escolhe um dos três iniciais de lá
}
// Morador da praça: a fala de sempre e, se a Sessao disser que ele tem uma missão para o jogador, o pedido, o lembrete ou a entrega.
async function falarComMorador(p, tem) {
  const fala = falaDe(p.def, J.jogador, (J.hora ?? horaDoJogo()) * 24, p.vez++), r = tem ? await J.pedir('missoes', []) : null, q = r && r.ok && r.lista.find(x => x.de === p.id), M = q && MISSAO[q.id];
  if (!tem && p.id === 'cota') return escolherInicial();   // 1.21: no Vitral, é ela quem dá o primeiro companheiro
  if (!M) return conversar(p, [fala]);
  if (q.estado === 'nova') {
    if (await conversar(p, [fala, M.pedido, `Missão: ${M.titulo}. Prêmio: ${MOEDA.texto(M.premio)}.`], ['Aceitar', 'Agora não']) !== 0) return;
    const a = await J.pedir('aceitarMissao', [M.id]); J.vivoJa = true;
    return conversar(p, [a.ok ? { txt: 'Combinado! Volte aqui quando conseguir.', cara: 'feliz' } : a.motivo]);
  }
  if (q.estado === 'ativa') return conversar(p, [M.lembra, M.tipo === 'trazer' ? `Missão: ${M.titulo}.` : `Missão: ${M.titulo}. Até agora: ${q.n} de ${q.total}.`]);
  const e = await J.pedir('entregarMissao', [M.id]); J.vivoJa = true; if (J.aoMudar) J.aoMudar();
  if (!e.ok) return conversar(p, [e.motivo]);
  tocar('compra'); return conversar(p, [{ txt: M.obrigado, cara: 'feliz' }, ...e.linhas]);
}

// guarda-roupa: abre a tela do Personagem (1.14), a mesma do lobby
function aparencia() {
  return new Promise(res => { $('#painel .caixa').className = 'caixa'; $('#pT').textContent = 'Personagem'; const c = $('#pC'); c.textContent = ''; $('#pB').textContent = ''; montarPersonagem(c, () => { $('#painel').hidden = true; res(); }); $('#painel').hidden = false; });
}
function trofeus() {
  const v = J.jogador.vencidos, linhas = DESAFIADORES.map(d => v[d.id] ? `Taça de ${ELEMENTOS[d.el].nome}: ${d.nome}, ${v[d.id] === 1 ? 'vencido uma vez' : `vencido ${v[d.id]} vezes`}.` : 'Lugar vazio: um mestre ainda espera por você.');
  const n = DESAFIADORES.filter(d => v[d.id]).length;
  if (v.joao) linhas.push('No alto da estante, a coroa de Campeão de Lumorya.'); if (v.helena) linhas.push('Ao lado dela, a âncora dourada de Campeão da Ilha do Vitral.'); if (v.guilherme_arca) linhas.push('No centro, a taça de Campeão das duas ilhas.');
  return painel(`Troféus ${n}/${DESAFIADORES.length}`, linhas);
}
export const temOsSete = j => Object.keys(EMBLEMAS).every(r => j.emblemas && j.emblemas[r]);
function emblemas() {
  const jog = J.jogador, ids = Object.keys(EMBLEMAS), tem = ids.filter(r => jog.emblemas[r]).length, nomeR = id => REGIOES.find(r => r.id === id).nome;
  const linhas = ids.map(r => jog.emblemas[r] ? `★ ${EMBLEMAS[r]}: ${nomeR(r)}.` : `☆ Lugar vazio: ${nomeR(r)}.`);
  linhas.push(temOsSete(jog) ? `Quadro completo! Você é ${TITULO_EMBLEMAS}. O Boné dos Sete Emblemas está no guarda-roupa.` : 'Vença um boss de cada região pela primeira vez. Com os sete, vêm um título e um boné exclusivo.');
  if (jog.descobertas.porto_arca) {   // quem já pisou na Ilha do Vitral vê a segunda fileira do quadro
    const ids2 = Object.keys(EMBLEMAS2), tem2 = ids2.filter(r => jog.emblemas[r]).length; linhas.push(`Ilha do Vitral: ${tem2}/${ids2.length}.`);
    for (const r of ids2) linhas.push(jog.emblemas[r] ? `★ ${EMBLEMAS2[r]}: ${nomeR(r)}.` : `☆ Lugar vazio: ${nomeR(r)}.`);
    if (tem2 === ids2.length) linhas.push(`Fileira completa! Você é ${TITULO_EMBLEMAS2}.`);
  }
  for (const o of jog.ovos || []) linhas.push(`Ovo de ${ESPECIES[o.sp].formas[0].nome} no ninho: ${o.vitorias}/${BOSS.ovo.vitorias} vitórias para chocar.`);
  return painel(`Emblemas ${tem}/${ids.length}`, linhas);
}
// móveis que fazem algo (os `usos` de content/interiores.js)
export async function usarMovel(u) {
  if (u.acao === 'bestiario') return menu('best');
  if (u.acao === 'armazem') return J.jogador.time.length + J.jogador.armazem.length ? menu('time') : painel('Armazém', ['Vazio. Fale com a Anselma, no Laboratório, para ganhar sua primeira criatura.']);
  if (u.acao === 'aparencia') return aparencia();
  if (u.acao === 'trofeus') return trofeus();
  if (u.acao === 'emblemas') return emblemas();
  if (u.acao === 'conquistas') return menu('conq');
  if (u.acao === 'barco') return painel(J.jogador.mapa !== 'ilha1' || faltaParaNavegar(J.jogador).pode ? `O ${BARCO}` : J.jogador.vencidos.joao ? 'Barco em conserto' : 'Barco quebrado', J.jogador.mapa !== 'ilha1' ? [`O ${BARCO}, atracado e pronto para a volta.`, 'Fale com o Seu Quirino para embarcar.'] : olharBarco(J.jogador));
  if (u.acao === 'festa') { const r = await J.pedir('presenteDaFesta', []); if (J.aoMudar) J.aoMudar(); return painel(r.ok ? r.titulo : u.rotulo, r.ok ? r.linhas : [r.motivo]); }
  if (ACOES_DA_RUA.includes(u.acao)) return acaoDaRua(u);
  if (u.acao === 'placa') return painel(u.mare ? 'Aviso da maré' : 'Plaquinha', u.mare ? [...u.falas, avisoDaMare()] : u.falas);
  if (u.acao === 'estacao') return painel(ESTACAO.nome, ESTACAO.falas);
  if (u.acao === 'natal') { const r = await J.pedir('presenteDeNatal', []); if (r.ok) { tocar('bau'); if (J.aoMudar) J.aoMudar(); } return painel(r.ok ? 'Feliz Natal!' : 'Árvore de Natal', r.ok ? r.linhas : [r.motivo]); }
  faixa(u.rotulo);
}
