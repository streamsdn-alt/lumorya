// Estado de progresso de um jogador. Mesma forma no navegador (gravação local) e no servidor (banco).
export function novoJogador() {
  return { time: [], armazem: [], caixotas: 0, itens: { caixa_comum: 5, ...INICIANTE.kit }, pagas: [], bestiario: {}, vistos: {}, vencidos: {}, baus: {}, chefes: {}, descobertas: {}, conquistas: {}, cont: {}, passagem: 0, cavaleiro: 0, mercado: null, historico: [], mapa: MAPA_INICIAL, sala: null,
    emblemas: {}, ovos: [], bossDia: null, bossSemSoberana: 0, bausDia: null, mercador: null, vivo: null,
    missoes: { ativas: {}, feitas: {}, segue: null },   // segue (1.12): a missão acompanhada no HUD
    tutorial: { passo: 'oferta', feito: false }, capturas: {}, capturasParcial: false, premiosBest: {},
    explorados: {},
    lendarios: {}, viagens: {}, guardados: {}, natal: {},
    expedicao: null, semana: null, recordes: {}, festas: {},   // 1.22: criaturas fora numa expedição { time, h, de, ate } · a semana do ranking (engine/semana.js) · tempo de jogo ao vencer { joao: s } · presentes das festas { festa: { dia, n } }
    cacas: [], unido: false,   // 1.21: chances de captura de boss abertas (engine/caca.js) · as duas ilhas já se juntaram
    atalhos: {}, achados: {},   // 2.0: porteiras abertas { id: dia } · achados, ninhos e sinos já pegos { id: dia }
    portais: {}, quebrados: {},   // 1.20: portais acesos { região: 1 } · obstáculos tirados { id: dia }
    economia: ECONOMIA.versao, roupas: {}, casa: casaNova(), diarias: null, fogueira: 0, perfil: { titulo: null, vitrine: [], soAmigos: false } };   // 1.19: economia (versão do ajuste do saldo) · roupas compradas · a casa · tarefas do dia · última fogueira (ms) · perfil
    //   // 1.17: natal { dia: último presente aberto, n: quantos, gorro }   // 1.16: guardados { mapa: { time, armazem } }: as criaturas que ficaram na outra ilha (recomeço por ilha)   // 1.16: lendários { espécie: { dia: último encontro, pego: dia da captura, n: capturas } } · viagens { mapa: dia da primeira chegada }   // 1.13: pontos de habilidade de exploração já usados { id: dia }   // 1.12: tutorial { passo, feito, pulou } · capturas por espécie · marcos do luminário já pagos   // fase 8: missões dos moradores (ativas: { id: { n } } · feitas: { id: dia })   // fase 5: emblemas por região · ovos de boss · bosses de hoje · contagem para a Soberana garantida · baús do dia abertos · compras no mercador · bosses do mundo de quem joga sozinho   // mapa: em que ilha está · sala: dentro de qual casa (null = na rua)
}
// 1.21: o que estava guardado numa ilha entra no que o jogador tem agora. Nada se perde.
export function juntarGuardado(j, g) {
  j.armazem.push(...(g.time || []), ...(g.armazem || [])); j.caixotas = (Number(j.caixotas) || 0) + (Number(g.caixotas) || 0);
  j.itens ||= {}; for (const k in g.itens || {}) j.itens[k] = (j.itens[k] || 0) + g.itens[k]; (j.ovos ||= []).push(...(g.ovos || []));
}
// completa campos que faltam em gravações antigas, sem apagar nada
export function normalizar(j) {
  const antiga = j.capturas == null, tem = (j.time || []).length + (j.armazem || []).length > 0;   // gravação de antes da 1.12
  const antes113 = j.explorados == null;   // gravação de antes da 1.13
  if (!j.economia) { const c = Number(j.caixotas) || 0, d = saldoAjustado(c); if (d !== c) j.saldoAntes = c; j.caixotas = d; j.economia = ECONOMIA.versao; }   // 1.19: ajuste do saldo, uma vez só por conta; saldoAntes guarda quanto era
  if (typeof j.portais !== 'object' || !j.portais) j.portais = Object.fromEntries(Object.keys(j.descobertas || {}).map(k => [k, 1]));   // 1.20: quem já visitou uma região começa com o portal dela aceso
  if (j.unido == null) j.unido = !!(j.vencidos && (j.vencidos.helena || j.vencidos[RECOMECO.depois]));   // 1.21: quem já tinha juntado as ilhas vencendo a Selene (regra da 1.16) continua com tudo junto
  if (!Array.isArray(j.cacas)) j.cacas = [];
  if (j.expedicao === undefined) j.expedicao = null; if (j.semana === undefined) j.semana = null;
  if (j.expedicao && !(Array.isArray(j.expedicao.time) && j.expedicao.time.length)) j.expedicao = null;
  for (const k of ['quebrados', 'atalhos', 'achados']) if (typeof j[k] !== 'object' || !j[k]) j[k] = {};
  const n = novoJogador(); for (const k in n) if (j[k] == null && !['mercado', 'expedicao', 'semana'].includes(k)) j[k] = n[k];
  j.casa = completarCasa(j.casa); if (typeof j.roupas !== 'object') j.roupas = {}; if (typeof j.perfil !== 'object' || !Array.isArray(j.perfil.vitrine)) j.perfil = n.perfil;
  if (typeof j.missoes !== 'object' || !j.missoes.ativas || !j.missoes.feitas) j.missoes = { ativas: (j.missoes && j.missoes.ativas) || {}, feitas: (j.missoes && j.missoes.feitas) || {} };
  if (j.missoes.segue === undefined) j.missoes.segue = null;
  // tutorial: quem já tem criatura nunca é mandado refazer; conta nova (ou antiga ainda sem criatura) recebe a oferta
  if (antiga || !j.tutorial || typeof j.tutorial !== 'object') j.tutorial = tem ? { passo: 'fim', feito: true, antiga: true } : { passo: 'oferta', feito: false };
  if (antiga && tem) j.capturasParcial = true;   // a contagem por espécie só existe da 1.12 em diante: a tela avisa
  // 1.13: cada criatura ganha registro, personalidade e vínculo (engine/vinculo.js, completar): nada do que ela tinha muda e nenhum passado é inventado
  if (!MAPAS[j.mapa]) j.mapa = MAPA_INICIAL;
  if (typeof j.guardados !== 'object' || !j.guardados) j.guardados = {};       // 1.16: gravação de antes do recomeço por ilha
  for (const k of Object.keys(j.guardados)) { const g = j.guardados[k]; if (!g || !MAPAS[k] || k === j.mapa) { if (g) juntarGuardado(j, g); delete j.guardados[k]; } else { g.time ||= []; g.armazem ||= []; g.caixotas = Number(g.caixotas) || 0; g.itens ||= {}; g.ovos ||= []; } }   // guardado sem ilha, ou na ilha onde o jogador está: volta para o armazém, nunca se perde
  for (const m of [...j.time, ...j.armazem, ...Object.values(j.guardados).flatMap(g => [...g.time, ...g.armazem]), ...(j.expedicao ? j.expedicao.time : [])]) completar(m);
  if (antes113 && tem) j.itens.petisco = (j.itens.petisco || 0) + 3;   // presente de chegada da 1.13 para quem já jogava: três petiscos, uma vez só
  if (typeof j.lendarios !== 'object' || !j.lendarios) j.lendarios = {};   // 1.16: gravação de antes dos lendários e do barco
  if (typeof j.viagens !== 'object' || !j.viagens) j.viagens = {};
  if (!MAPAS[j.mapa]) j.mapa = MAPA_INICIAL;                                   // gravação de antes dos mapas, ou de um mapa que não existe mais
  if (j.sala != null && !(SALAS[j.sala] && SALAS[j.sala].mapa === j.mapa)) j.sala = null;   // sala desconhecida: volta para a rua
  return j;
}
// ---- tempo do mundo
import { CICLO, CAVALEIRO } from '../content/segredos.js';
import { PERIODOS } from '../content/regras.js';
import { INICIANTE, ECONOMIA, saldoAjustado, RECOMECO } from '../content/regras.js';
import { casaNova, completarCasa } from './casa.js';
import { regiaoAberta } from '../content/desafios.js';
import { criarRng } from './rng.js';
import { MAPAS, MAPA_INICIAL } from '../content/regioes.js';
import { SALAS } from '../content/interiores.js';
import { completar } from './vinculo.js';
export const diaReal = (agora = Date.now()) => Math.floor(agora / 86400000);
export const horaDoJogo = (agora = Date.now()) => (agora / 60000 % CICLO.minutosPorDia) / CICLO.minutosPorDia;   // 0 a 1 (0,5 = meio-dia)
// o período do dia (0 manhã, 1 tarde, 2 noite): content/regras.js, PERIODOS
export const periodoDe = h => Math.floor((((h - PERIODOS.inicio) % 1 + 1) % 1) * 3) % 3;
export const periodoDoJogo = (agora = Date.now()) => periodoDe(horaDoJogo(agora));
export const ehNoite = h => h >= CICLO.noite[0] || h < CICLO.noite[1];
// 0 = dia claro, 1 = noite fechada, com transição suave no entardecer e no amanhecer
export function escuridao(h) { const d = Math.min(Math.abs(h - 0), Math.abs(h - 1)); return Math.max(0, Math.min(1, (0.32 - d) / 0.1)); }
// onde o Cavaleiro das Cinzas está hoje para este jogador (id da região) ou null
export function cavaleiroHoje(jog, dia) {
  const rng = criarRng(dia * 104729 + 7); if (Math.floor(rng() * CAVALEIRO.umDiaEm) !== 0) return null;
  const abertas = CAVALEIRO.regioes.filter(r => regiaoAberta(jog, r)); if (!abertas.length) return null;
  return abertas[Math.floor(rng() * abertas.length)];
}
