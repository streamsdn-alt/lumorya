// 1.21: captura de boss. Quem ajudou a vencer (cada participante, por sua conta) ganha algumas tentativas com as próprias pilhas, por alguns minutos.
// A criatura capturado chega com atributos normais: o reforço de boss (chefe) nunca entra na criatura.
// j.cacas = [{ id da aparição, sp, est, lv, prismático, regiao, nome, ate (ms), n (tentativas que restam) }]
import { ESPECIES } from '../content/especies.js';
import { CACA, BOSS } from '../content/segredos.js';
import { CAIXOTAS_POR_VITORIA } from '../content/regras.js';
import { pagar } from './recompensas.js';

export const podeCacar = sp => !!ESPECIES[sp] && sp !== 'key' && ESPECIES[sp].raridade !== 'lendario';
export const cacasVivas = (j, agora) => (Array.isArray(j.cacas) ? j.cacas : []).filter(c => c.n > 0 && c.ate > agora);
export function abrirCaca(j, b, agora) {
  j.cacas = cacasVivas(j, agora).filter(c => c.id !== b.id); if (!podeCacar(b.sp)) return false;
  j.cacas.push({ id: b.id, sp: b.sp, est: b.est, lv: b.lv, shiny: !!b.shiny, regiao: b.regiao, nome: b.nome, ate: agora + CACA.minutos * 60000, n: CACA.tentativas }); j.cacas = j.cacas.slice(-CACA.max); return true;
}
// Quem feriu o boss mas não deu o golpe final: uma parte das moedas e a mesma chance de captura. Uma vez por aparição.
export function ajudou(j, b, agora) {
  const pg = 'boss:' + b.id; if (j.pagas.includes(pg)) return 0;
  const n = Math.round(CAIXOTAS_POR_VITORIA(b.lv, true) * BOSS.moedas * CACA.ajuda * (b.shiny ? 2 : 1)); pagar(j, pg, { caixotas: n, itens: {} }); abrirCaca(j, b, agora); return n;
}
