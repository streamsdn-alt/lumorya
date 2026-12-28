// Visita guiada (1.12): curta, opcional e sem travar ninguém. Quem decide cada passo é a Sessao (método `tutorial`);
// aqui ficam só a oferta, as falas da Anselma e os avisos. Conta que já tinha criatura nunca vê nada disto.
// 0.10.0: na primeira vez na praça a Aurélia entrega a criatura sorteada (receberLuz) e oferece a visita.
// Passos: oferta → treino (batalha supervisionada) → captura → cura → fim.
import { J, $, mostrarPresente } from './jogo.js';
import { MORADORES } from '../content/moradores.js';
import { O } from './online.js';
import { painel, iniciarDesafio } from './batalha/fluxo.js';
import { conversar } from './conversa.js';
import { tocar } from './audio.js';
import { avisar } from './hud.js';
import { TUTORIAL } from '../content/guia.js';
import { atributos } from '../engine/criatura.js';
import { MOEDA } from '../content/regras.js';
import { ITENS } from '../content/itens.js';

// Com ?dev (ferramentas de teste) a visita só existe se a URL pedir (&tutorial): os roteiros antigos seguem como eram.
export const visitaDesligada = /[?&]dev\b/.test(location.search) && !/[?&]tutorial\b/.test(location.search);
const emCurso = () => { const t = J.jogador.tutorial; return !visitaDesligada && !!t && !t.feito; };
export const passoDoTutorial = () => (emCurso() ? J.jogador.tutorial.passo : null);
const premio = P => [MOEDA.texto(P.caixotas), ...Object.entries(P.itens).map(([k, n]) => `${n}× ${ITENS[k].nome}`)].join(', ');
// o que o HUD mostra como objetivo enquanto a visita está em curso
export function objetivoDoTutorial() {
  const p = passoDoTutorial();
  return p === 'treino' ? 'Siga o fio de luz e fale com a Anselma, no farol' : p === 'captura' ? 'Fale com a Anselma para aprender a usar a Lumbra' : p === 'cura' ? TUTORIAL.cura : null;
}
// O presente: aparece sozinho quando uma conta sem criatura chega à praça. Vale também para conta antiga que nunca escolheu.
export const semCriatura = () => !(J.jogador.time.length + J.jogador.armazem.length);
let esperando = false;
export function agendarOferta() {
  if (esperando || visitaDesligada || !semCriatura()) return; esperando = true;
  const tenta = async () => {
    if (!semCriatura()) { esperando = false; return; }
    if (O.portao || J.modo !== 'mundo' || J.jogador.sala || !$('#painel').hidden || !$('#fala').hidden) return setTimeout(tenta, 400);
    esperando = false; J.modo = 'conversa'; try { await presente(); } finally { if (J.modo === 'conversa') J.modo = 'mundo'; if (J.aoMudar) J.aoMudar(); }
  };
  setTimeout(tenta, 700);
}
export async function presente() {
  const D = MORADORES.find(m => m.id === 'aurelia'), quem = { nome: D.nome, visual: D.visual }; await conversar(quem, TUTORIAL.presente);
  const r = await J.pedir('receberLuz', []); if (!r || !r.ok) return conversar(quem, [(r && r.motivo) || 'A luz piscou. Fale comigo de novo.']);
  await mostrarPresente(r.sp); if (J.aoMudar) J.aoMudar(); const t = J.jogador.tutorial; if (!t || t.feito) return;
  if (await conversar(quem, TUTORIAL.lumbra, ['Quero aprender', 'Já sei jogar']) === 0) { await J.pedir('tutorial', ['aceitar']); return avisar('Siga o fio de luz até o farol', 'bandeira'); }
  const q = await J.pedir('tutorial', ['pular']); await conversar(quem, [{ txt: TUTORIAL.pulou, cara: 'feliz' }]); if (q.ok && q.premio) avisar('Para a viagem: ' + premio(q.premio), 'mochila');
}
async function pular(p) {
  const r = await J.pedir('tutorial', ['pular']); if (J.aoMudar) J.aoMudar();
  return conversar(p, ['Tudo bem! O que eu ia mostrar fica guardado em Menu > Diário > Guia.', ...(r.ok && r.premio ? [{ txt: `Leve isto para a viagem: ${premio(r.premio)}.`, cara: 'feliz' }] : [])]);
}
export async function pularTutorial() { const r = await J.pedir('tutorial', ['pular']); if (r.ok && r.premio) avisar('Para a viagem: ' + premio(r.premio), 'mochila'); if (J.aoMudar) J.aoMudar(); return r; }
async function concluir(p) {
  const r = await J.pedir('tutorial', ['concluir']); if (J.aoMudar) J.aoMudar();
  if (!r.ok) return p ? conversar(p, [r.motivo]) : null;
  tocar('conquista'); const linhas = [...TUTORIAL.fim, `Leve isto para a viagem: ${premio(r.premio)}.`];
  if (p) return conversar(p, linhas.map((txt, i) => (i ? txt : { txt, cara: 'feliz' })));
  J.modo = 'conversa'; await painel('Visita guiada concluída', linhas); if (J.modo === 'conversa') J.modo = 'mundo';
}
const inteiro = () => J.jogador.time.every(m => m.hp >= atributos(m).hp);
// A Anselma durante a visita. Devolve true se cuidou da conversa (false: segue a conversa de sempre).
export async function jeanDoTutorial(p, tem) {
  if (!emCurso()) return false;
  if (!tem) return false;
  const passo = () => J.jogador.tutorial.passo, quem = { nome: 'Anselma', fala: 'É só um treino!', cor: '#22b8a6', visual: p.visual };
  if (passo() === 'oferta' || passo() === 'jean') { const r = await J.pedir('tutorial', ['aceitar']); if (!r.ok) return false; }
  if (passo() === 'treino') {
    if (await conversar(p, TUTORIAL.treino, ['Vamos ao treino', 'Pular a visita']) === 1) { await pular(p); return true; }
    const f = await iniciarDesafio('tutorial', ['treino'], quem); J.modo = 'conversa'; if (J.aoMudar) J.aoMudar();
    if (!f || f.tipo !== 'vitoria') { await conversar(p, ['Sem pressa. Fale comigo quando quiser tentar de novo.']); return true; }
    await conversar(p, TUTORIAL.aposTreino.map((txt, i) => (i ? txt : { txt, cara: 'feliz' })));
  }
  if (passo() === 'captura') {
    if (await conversar(p, TUTORIAL.captura, ['Vamos lá', 'Pular a visita']) === 1) { await pular(p); return true; }
    const f = await iniciarDesafio('tutorial', ['captura']); J.modo = 'conversa'; if (J.aoMudar) J.aoMudar();
    if (!f || f.tipo !== 'captura') { await conversar(p, [f && f.tipo === 'vitoria' ? 'Ela desmaiou antes de voltar para a luz. Fale comigo e tentamos com outra.' : 'Quase! Fale comigo para tentar de novo.']); return true; }
    await conversar(p, TUTORIAL.aposCaptura.map((txt, i) => (i ? txt : { txt, cara: 'feliz' }))); return true;
  }
  if (passo() === 'cura') { if (inteiro()) await concluir(p); else await conversar(p, ['Falta só um passo: chegue perto da luz, aqui ao lado, e descanse.']); return true; }
  return false;
}
// Depois de qualquer cura: se era o último passo da visita, ela termina ali mesmo (sem precisar voltar à Anselma).
let aguardando = false;
export function depoisDaCura() {
  if (passoDoTutorial() !== 'cura' || aguardando) return; aguardando = true;
  const tenta = () => { if (passoDoTutorial() !== 'cura' || !inteiro()) { aguardando = false; return; } if (J.modo !== 'mundo' || !$('#painel').hidden || !$('#fala').hidden) return setTimeout(tenta, 300); aguardando = false; concluir(null); };
  setTimeout(tenta, 900);
}
