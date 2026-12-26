// Inventário: usar itens (poção, remédio, reanimador, essência, pedra, caderno) e equipar habilidades. Só consome quando o uso vale.
import { ITENS, PERGAMINHOS, SUPREMO_ESTAGIO_MIN } from '../content/itens.js';
import { HABILIDADES } from '../content/habilidades.js';
import { COMBATE, FAMILIAS, familiaDe } from '../content/regras.js';
import { atributos, elemento, podeUsarPedra, evoluir, ultimaForma } from './criatura.js';

export function habilidadeDoPergaminho(m, cat) { const p = PERGAMINHOS[cat]; return typeof p === 'string' ? p : p[familiaDe(elemento(m))]; }
// Devolve { ok, motivo?, eventos? }. emBatalha muda o que é permitido (pedra e caderno só fora; essência só dentro).
export function usarItem(jogador, id, m, emBatalha = false) {
  const it = ITENS[id], u = it && it.usa, nao = motivo => ({ ok: false, motivo });
  if (!it || !(jogador.itens[id] > 0)) return nao('Você não tem esse item.');
  if (u.caixa) return nao('Pilhas só servem contra selvagens, na batalha.');
  if (u.mimo) return nao('Petisco se dá ao companheiro, fora de batalha.');   // quem decide é Sessao.interagir
  const max = atributos(m).hp, ev = [];
  if (u.revive) { if (m.hp > 0) return nao('Só funciona em quem desmaiou.'); m.hp = Math.round(max * u.revive); ev.push({ t: 'reviveu', id: m.id }); }
  else if (u.pedra) {
    if (emBatalha) return nao('Pedras só fora de batalha.');
    if (!podeUsarPedra(m, u.pedra)) return nao(u.pedra !== familiaDe(elemento(m)) ? `Esta criatura evolui com a Pedra de ${FAMILIAS[familiaDe(elemento(m))]}.` : m.est >= ultimaForma(m) ? (ultimaForma(m) ? 'Já está na forma suprema.' : 'Lendário não evolui.') : 'Nível baixo demais para esta pedra.');
    ev.push(evoluir(m));
  } else if (u.pergaminho) {
    if (emBatalha) return nao('Cadernos só fora de batalha.');
    const h = habilidadeDoPergaminho(m, u.pergaminho);
    if (u.pergaminho === 'supremo' && m.est < Math.min(SUPREMO_ESTAGIO_MIN, ultimaForma(m))) return nao('Só formas evoluídas aguentam um golpe supremo.');
    if (m.aprendidas.includes(h)) return nao('Ela já sabe esse golpe.');
    m.aprendidas.push(h); if (m.hab.length < 4) m.hab.push(h); ev.push({ t: 'aprendeu', id: m.id, hab: h });
  } else if (u.energia) {
    if (!emBatalha || !m.b) return nao('Essência só durante a batalha.');
    if (m.b.en >= COMBATE.energiaMax) return nao('A energia já está cheia.');
    m.b.en = Math.min(COMBATE.energiaMax, m.b.en + u.energia); ev.push({ t: 'energia', id: m.id });
  } else {
    if (m.hp <= 0) return nao('Desmaiou: precisa de um Reanimador ou da Enfermaria.');
    const st = u.status && m.b && m.b.status, falta = max - m.hp;
    if (!(u.cura && falta > 0) && !st) return nao('Não teria efeito.');
    if (u.cura && falta > 0) { const v = Math.min(falta, u.cura); m.hp += v; ev.push({ t: 'cura', id: m.id, v }); }
    if (st) { ev.push({ t: 'limpou', id: m.id, status: m.b.status.id }); m.b.status = null; }
  }
  if (--jogador.itens[id] <= 0) delete jogador.itens[id];
  return { ok: true, eventos: ev };
}
// Equipar: até 4, só entre as aprendidas, sem repetir e com pelo menos um golpe de custo zero.
export function equipar(m, lista) {
  if (!lista.length || lista.length > 4 || new Set(lista).size !== lista.length) return { ok: false, motivo: 'Escolha de 1 a 4 golpes diferentes.' };
  if (!lista.every(h => m.aprendidas.includes(h))) return { ok: false, motivo: 'Ela não aprendeu esse golpe.' };
  if (!lista.some(h => HABILIDADES[h].custo === 0)) return { ok: false, motivo: 'Mantenha pelo menos um golpe sem custo de energia.' };
  m.hab = lista.slice(); return { ok: true };
}
