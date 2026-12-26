// Gravação local (versão de testes). O progresso oficial do modo online fica no servidor; este arquivo nunca é enviado para lá.
import { normalizar } from '../engine/jogador.js';
const CHAVE = 'lumorya-local', VERSAO = 7;
// migrações: de uma versão da estrutura para a seguinte
const MIGRA = {
  1: d => { normalizar(d.jogador); d.v = 2; return d; },   // v2: mestres, baús, chefes, descobertas, conquistas
  2: d => { normalizar(d.jogador); d.v = 3; return d; },
  4: d => { normalizar(d.jogador); d.v = 5; return d; },   // v5: missões dos moradores (quem gravou antes começa sem nenhuma aceita nem feita)
  6: d => { normalizar(d.jogador); d.v = 7; return d; },   // v7 (1.13): registro, personalidade e vínculo em cada criatura; pontos de exploração usados
  5: d => { normalizar(d.jogador); d.v = 6; return d; },   // v6 (1.12): tutorial (quem já tem criatura entra com ele feito), capturas por espécie, marcos do luminário e a missão acompanhada
  3: d => { normalizar(d.jogador); d.v = 4; return d; },   // v4: emblemas, ovos de boss, bosses e baús do dia (quem gravou antes começa sem nenhum; nada do que tinha muda)   // v3: mapa e sala (quem gravou antes estava na rua, na ilha1: a posição guardada continua valendo)
};
export { MIGRA, VERSAO };

export function gravar(J) {
  if (J.contaObrigatoria || J.ses && J.ses.online) return false;   // pelo servidor quem guarda é a conta; a gravação local é só do modo solo (arquivo aberto direto)
  try { localStorage.setItem(CHAVE, JSON.stringify({ v: VERSAO, quando: Date.now(), jogador: J.jogador, eu: { x: Math.round(J.eu.x), y: Math.round(J.eu.y), visual: J.eu.visual }, tempoJogo: Math.round(J.tempoJogo) })); return true; }
  catch (e) { return false; }   // sem armazenamento: o jogo segue sem gravar
}
export function ler() {
  try {
    let d = JSON.parse(localStorage.getItem(CHAVE)); if (!d || !d.jogador || !Array.isArray(d.jogador.time)) return null;
    while (d.v < VERSAO && MIGRA[d.v]) d = MIGRA[d.v](d);
    if (d.v !== VERSAO) return null; normalizar(d.jogador); return d;
  } catch (e) { return null; }
}
export function apagar() { try { localStorage.removeItem(CHAVE); } catch (e) { /* nada a apagar */ } }
