// Acontecimentos do mundo (0.26.0): em algumas noites o céu ou as criaturas fazem algo raro, igual para todo mundo e na mesma hora. É para ver e ouvir: não dá prêmio nem muda aparição.
// Cada noite do jogo dura 6 minutos e há cinco por hora. noite: qual delas (0 a 4). regioes: uma por ilha.
export const ACONTECIMENTOS = [
  { id: 'chuva', noite: 1, regioes: ['lago', 'ruinas'], nome: 'Chuva de luz' },
  { id: 'canto', noite: 3, regioes: ['bosque', 'pico'], nome: 'As criaturas estão cantando' },
];
export const NOITE = { ciclo: 12, comeca: 9, dura: 6, roda: 5 };   // em minutos; o mesmo relógio do dia e da noite (CICLO, em segredos.js)
export function acontecimentoAgora(agora) {
  const min = agora / 60000 - NOITE.comeca, k = Math.floor(min / NOITE.ciclo), dentro = min - k * NOITE.ciclo; if (dentro >= NOITE.dura) return null;
  const a = ACONTECIMENTOS.find(q => q.noite === ((k % NOITE.roda) + NOITE.roda) % NOITE.roda); return a ? { ...a, vez: k, passou: dentro / NOITE.dura } : null;
}
