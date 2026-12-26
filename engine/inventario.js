// Inventário: usar itens (poção, tônico, reanimador) e escolher os golpes. Só consome quando o uso vale.
import { ITENS } from '../content/itens.js';
import { HABILIDADES } from '../content/habilidades.js';
import { atributos } from './criatura.js';

// Devolve { ok, motivo?, eventos? }. O tônico só faz efeito em batalha.
export function usarItem(jogador, id, m) {
  const it = ITENS[id], u = it && it.usa, nao = motivo => ({ ok: false, motivo });
  if (!it || !(jogador.itens[id] > 0)) return nao('Você não tem esse item.');
  if (u.caixa) return nao('Pilhas só servem na Lumbra, durante a batalha.');
  if (u.material) return nao('Isso a Iolanda usa, na oficina.');
  if (u.mimo) return nao('Petisco se dá ao companheiro, fora de batalha.');   // quem decide é Sessao.interagir
  if (u.ensina) {
    if (m.b) return nao('Prisma se usa fora da batalha.'); if (m.aprendidas.includes(u.ensina)) return nao('Ela já sabe esse golpe.'); if (u.nivel && m.lv < u.nivel) return nao(`Só a partir do nível ${u.nivel}.`);
    m.aprendidas.push(u.ensina); if (m.hab.length < 4) m.hab.push(u.ensina); else if (u.quarto) m.hab[3] = u.ensina;
    if (--jogador.itens[id] <= 0) delete jogador.itens[id]; return { ok: true, eventos: [{ t: 'aprendeu', id: m.id, hab: u.ensina }] };
  }
  const max = atributos(m).hp, ev = [];
  if (u.revive) { if (m.hp > 0) return nao('Só funciona em quem desmaiou.'); m.hp = Math.round(max * u.revive); ev.push({ t: 'reviveu', id: m.id }); }
  else {
    if (m.hp <= 0) return nao('Desmaiou: precisa de um Reanimador ou da luz do farol.');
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
