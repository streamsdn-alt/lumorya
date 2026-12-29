// Estado de progresso de um jogador. Mesma forma no navegador (gravação local) e no servidor (banco).
export function novoJogador() {
  return { time: [], armazem: [], caixotas: 0, itens: {}, lumeiro: { lv: 1, xp: 0 }, lumbra: 0, fagulhas: {}, mochila: 0, revanches: {}, pagas: [], bestiario: {}, vistos: {}, vencidos: {}, baus: {}, chefes: {}, descobertas: {}, conquistas: {}, cont: {}, mercado: null, historico: [], mapa: MAPA_INICIAL, sala: null, onde: null,   // onde (0.8.4): o último lugar { mapa, sala, x, y, dir, lote }, para voltar ao mesmo ponto
    emblemas: {}, ovos: [], bossDia: null, bossSemSoberana: 0, bausDia: null, mercador: null, vivo: null,
    missoes: { ativas: {}, feitas: {}, segue: null },   // segue (1.12): a missão acompanhada no HUD
    tutorial: { passo: 'oferta', feito: false }, capturas: {}, capturasParcial: false, premiosBest: {},
    explorados: {},
    galeria: { dia: null, feitas: 0, premio: null, grupo: null },   // 0.9.0: até que sala das Galerias já resolveu hoje, o dia do último prêmio e o grupo
    voltas: {},   // 0.32.0: quem já voltou para casa depois de cada Fagulha { luz: dia }
    lembrancas: {},   // 0.31.0: os segredos da lanterna achados { id: dia }
    historias: {},   // 0.26.0: quem → { n: partes ouvidas, dia: a última }
    lendarios: {}, natal: {}, viagens: 0, afinidade: null,   // viagens de barco entre as ilhas · a luz escolhida depois dos dois Guardiões
    junto: { cacada: null, vigilia: null },   // 0.11.0: o último dia em que cada prêmio de jogar junto foi pago
    torre: 0, expedicao: null, semana: null, recordes: {}, festas: {},   // 1.22: criaturas fora numa expedição { time, h, de, ate } · a semana do ranking (engine/semana.js) · tempo de jogo ao vencer { joao: s } · presentes das festas { festa: { dia, n } }
    cacas: [],   // chances de captura de chefe abertas (engine/caca.js)
    visto: {},   // 0.8.7: o que já se viu de cada ilha (engine/neblina.js)
    atalhos: {}, achados: {},   // 2.0: porteiras abertas { id: dia } · achados, ninhos e sinos já pegos { id: dia }
    portais: {}, quebrados: {},   // 1.20: portais acesos { região: 1 } · obstáculos tirados { id: dia }
    economia: ECONOMIA.versao, roupas: {}, casa: casaNova(), diarias: null, prismas: {}, carinho: null, perfil: { titulo: null, vitrine: [], soAmigos: false } };   // 1.19: economia (versão do ajuste do saldo) · roupas compradas · a casa · tarefas do dia · prismas de energia usados { id: ms } · perfil
    // lumeiro: nível e experiência de quem joga · lumbra: nível da lanterna (+0 a +20) · fagulhas { luz: dia } · mochila: quantas vezes cresceu · revanches { mestre: último dia } · missoes.segue: a acompanhada no HUD
    // capturas: por espécie · explorados, achados, atalhos, quebrados { id: dia } · portais { região: 1 } · ovos de chefe · expedicao { time, h, de, ate } · natal { dia, n, gorro } · festas { festa: { dia, n } }
}
// completa campos que faltam em gravações antigas, sem apagar nada
export function normalizar(j) {
  const antiga = j.capturas == null, tem = (j.time || []).length + (j.armazem || []).length > 0;   // gravação de antes da 1.12
  const antes113 = j.explorados == null;   // gravação de antes da 1.13
  if (typeof j.portais !== 'object' || !j.portais) j.portais = Object.fromEntries(Object.keys(j.descobertas || {}).map(k => [k, 1]));   // 1.20: quem já visitou uma região começa com o portal dela aceso
  if (!Array.isArray(j.cacas)) j.cacas = [];
  if (!j.lumeiro || !(j.lumeiro.lv >= 1)) j.lumeiro = { lv: 1, xp: 0 }; if (typeof j.fagulhas !== 'object' || !j.fagulhas) j.fagulhas = {};
  if (j.expedicao === undefined) j.expedicao = null; if (j.semana === undefined) j.semana = null;
  if (j.expedicao && !(Array.isArray(j.expedicao.time) && j.expedicao.time.length)) j.expedicao = null;
  for (const k of ['quebrados', 'atalhos', 'achados']) if (typeof j[k] !== 'object' || !j[k]) j[k] = {};
  const n = novoJogador(); for (const k in n) if (j[k] == null && !['mercado', 'expedicao', 'semana'].includes(k)) j[k] = n[k];
  if (j.afinidade && !Object.hasOwn(ELEMENTOS, j.afinidade)) j.afinidade = null; if (!(j.viagens >= 0)) j.viagens = 0;
  j.casa = completarCasa(j.casa); if (typeof j.roupas !== 'object') j.roupas = {}; if (typeof j.perfil !== 'object' || !Array.isArray(j.perfil.vitrine)) j.perfil = n.perfil;
  if (typeof j.historias !== 'object' || Array.isArray(j.historias)) j.historias = {}; if (typeof j.lembrancas !== 'object' || Array.isArray(j.lembrancas)) j.lembrancas = {}; if (!j.voltas || typeof j.voltas !== 'object' || Array.isArray(j.voltas)) j.voltas = {};
  if (typeof j.missoes !== 'object' || !j.missoes.ativas || !j.missoes.feitas) j.missoes = { ativas: (j.missoes && j.missoes.ativas) || {}, feitas: (j.missoes && j.missoes.feitas) || {} };
  if (j.missoes.segue === undefined) j.missoes.segue = null;
  // tutorial: quem já tem criatura nunca é mandado refazer; conta nova (ou antiga ainda sem criatura) recebe a oferta
  if (antiga || !j.tutorial || typeof j.tutorial !== 'object') j.tutorial = tem ? { passo: 'fim', feito: true, antiga: true } : { passo: 'oferta', feito: false };
  if (antiga && tem) j.capturasParcial = true;   // a contagem por espécie só existe da 1.12 em diante: a tela avisa
  // 1.13: cada criatura ganha registro, personalidade e vínculo (engine/vinculo.js, completar): nada do que ela tinha muda e nenhum passado é inventado
  if (!MAPAS[j.mapa]) j.mapa = MAPA_INICIAL;
  for (const m of [...j.time, ...j.armazem, ...(j.expedicao ? j.expedicao.time : [])]) completar(m);
  if (antes113 && tem) j.itens.petisco = (j.itens.petisco || 0) + 3;   // presente de chegada da 1.13 para quem já jogava: três petiscos, uma vez só
  if (typeof j.lendarios !== 'object' || !j.lendarios) j.lendarios = {};   // 1.16: gravação de antes dos lendários e do barco
  if (!MAPAS[j.mapa]) j.mapa = MAPA_INICIAL;                                   // gravação de antes dos mapas, ou de um mapa que não existe mais
  if (j.sala != null && !(SALAS[j.sala] && (SALAS[j.sala].mapa === j.mapa || SALAS[j.sala].todas))) j.sala = null;   // sala desconhecida: volta para a rua
  if (!Number.isInteger(j.torre) || j.torre < 0) j.torre = 0;   // 0.10.0: o andar mais alto vencido na Torre Afundada
  if (typeof j.junto !== 'object') j.junto = n.junto;
  if (typeof j.galeria !== 'object' || !(j.galeria.feitas >= 0)) j.galeria = n.galeria;
  if (j.sala === 'gal5') { j.sala = 'gal4'; j.onde = null; }   // 0.9.0: quem cai no meio da luta volta para a fogueira
  const o = j.onde; if (o && !(typeof o === 'object' && MAPAS[o.mapa] && Number.isFinite(o.x) && Number.isFinite(o.y))) j.onde = null;   // 0.8.4: gravação sem lugar guardado volta para a praça, como antes
  if (j.onde && j.onde.mapa === 'ilha2' && !j.onde.sala && j.onde.y > 235 * 16 && (j.onde.x < 58 * 16 || j.onde.x > 268 * 16)) j.onde = null;   // 0.24.0: o Altar e a Fenda viraram mapas próprios; quem saiu do jogo lá volta em Vitral
  return j;
}
// ---- tempo do mundo
import { CICLO } from '../content/segredos.js';
import { PERIODOS } from '../content/regras.js';
import { ECONOMIA, ELEMENTOS } from '../content/regras.js';
import { casaNova, completarCasa } from './casa.js';
import { MAPAS, MAPA_INICIAL } from '../content/regioes.js';
import { SALAS } from '../content/interiores.js';
import { completar } from './vinculo.js';
export const diaReal = (agora = Date.now()) => Math.floor(agora / 86400000);
let diferenca = 0;   // o navegador acerta o relógio pela hora do servidor (client/mundo/vivo.js): o dia e a noite da tela são os mesmos das criaturas
export const agoraDoJogo = () => Date.now() + diferenca;   // a hora do servidor, para o que acontece igual para todos
export const acertarRelogio = d => { if (Math.abs(d - diferenca) > 1500) diferenca = d; };
export const horaDoJogo = (agora = Date.now() + diferenca) => (agora / 60000 % CICLO.minutosPorDia) / CICLO.minutosPorDia;   // 0 a 1 (0,5 = meio-dia)
// o período do dia (0 dia, 1 noite): content/regras.js, PERIODOS
export const periodoDe = h => Math.floor((((h - PERIODOS.inicio) % 1 + 1) % 1) * 2) % 2;
export const periodoDoJogo = (agora = Date.now() + diferenca) => periodoDe(horaDoJogo(agora));
export const ehNoite = h => h >= CICLO.noite[0] || h < CICLO.noite[1];
// 0 = dia claro, 1 = noite fechada, com transição suave no entardecer e no amanhecer
export function escuridao(h) { const d = Math.min(h, 1 - h); return Math.max(0, Math.min(1, (0.274 - d) / 0.048)); }   // a noite da tela é a do relógio (18h às 6h); as luzes acendem perto das 18h
