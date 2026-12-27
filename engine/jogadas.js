// A jogada dos mestres, turno a turno. O aviso sai no FIM de um turno; o golpe sai por ÚLTIMO no turno seguinte (engine/combate.js). Entre um e outro o jogador decide.
// s.jogada = o que está armado agora ({ nome, el, desc, aviso }), que a tela mostra; B.jog = { id: de quem, vez: turnos até o próximo aviso }.
import { JOGADA, JOGADAS, GOLPE_DA_JOGADA } from '../content/jogadas.js';
import { ativo, acaoIA } from './combate.js';
export const abrirJogada = id => (JOGADAS[id] ? { id, vez: JOGADA.primeira } : null);
// a ação do mestre neste turno: a jogada, se estiver armada; senão, o que a cabeça dele escolher
export function agirMestre(s, jog, rng, ia) {
  if (!s.jogada) return acaoIA(s, 1, rng, ia); const id = GOLPE_DA_JOGADA(jog.id), m = ativo(s, 1); if (!m.hab.includes(id)) m.hab = [...m.hab, id]; return { t: 'hab', id };
}
// depois do turno: guarda o golpe, conta o tempo e avisa o próximo. Quem caiu ou saiu leva a jogada junto.
export function depoisDoTurno(s, jog) {
  const id = GOLPE_DA_JOGADA(jog.id), J = JOGADAS[jog.id]; for (const m of s.lados[1].time) if (m.hab.includes(id)) m.hab = m.hab.filter(h => h !== id);
  if (s.jogada) { s.jogada = null; jog.vez = JOGADA.cada - 1; return []; }
  if (s.fim || --jog.vez > 0 || ativo(s, 1).hp <= 0) return [];
  s.jogada = { nome: J.golpe.nome, el: J.golpe.el, desc: J.golpe.desc, aviso: J.aviso }; return [{ t: 'jogada', lado: 1, nome: J.golpe.nome, el: J.golpe.el, txt: J.aviso, desc: J.golpe.desc }];
}
