// Mistura de luzes (0.10.0). Todo golpe que acerta deixa a cor da luz dele no alvo por alguns turnos. Um golpe de OUTRA luz junta as duas: bate mais forte e solta um efeito.
// Como cada criatura só bate com a própria luz, misturar pede troca: é aí que o time inteiro passa a contar. Todos os números são valores de teste.
export const MISTURA = { turnos: 4, forca: 1.5, entrada: 2 };   // turnos: quanto a cor dura no alvo · forca: o golpe da mistura · entrada: energia de quem entra por troca escolhida
const M = (nome, efeito, frase) => ({ nome, efeito, frase });
export const MISTURAS = {
  'ambar+rubra': M('Cerâmica', { baixa: { def: -1 } }, 'defesa cai'),
  'dourada+rubra': M('Sol a Pino', { status: 'queimando' }, 'queima'),
  'rubra+verdante': M('Queimada', { status: 'queimando' }, 'queima'),
  'boreal+rubra': M('Degelo', { baixa: { atk: -1 } }, 'ataque cai'),
  'anil+rubra': M('Vapor', { status: 'cego' }, 'cega'),
  'rubra+violeta': M('Miragem', { status: 'confuso' }, 'confunde'),
  'ambar+dourada': M('Areal', { status: 'cego' }, 'cega'),
  'ambar+verdante': M('Raiz Funda', { status: 'lento' }, 'atrasa'),
  'ambar+boreal': M('Geada Dura', { status: 'travado' }, 'trava'),
  'ambar+anil': M('Lama', { status: 'lento' }, 'atrasa'),
  'ambar+violeta': M('Eco de Pedra', { tira: 3 }, 'tira energia'),
  'dourada+verdante': M('Manhã', { cura: 0.15 }, 'cura você'),
  'boreal+dourada': M('Halo', { protege: 1 }, 'protege você'),
  'anil+dourada': M('Arco-íris', { energia: 3 }, 'dá energia'),
  'dourada+violeta': M('Crepúsculo', { baixa: { atk: -1 } }, 'ataque cai'),
  'boreal+verdante': M('Orvalho', { cura: 0.15 }, 'cura você'),
  'anil+verdante': M('Brejo', { tira: 3 }, 'tira energia'),
  'verdante+violeta': M('Esporos', { status: 'confuso' }, 'confunde'),
  'anil+boreal': M('Granizo', { status: 'travado' }, 'trava'),
  'boreal+violeta': M('Aurora', { baixa: { def: -1 } }, 'defesa cai'),
  'anil+violeta': M('Maré Funda', { tira: 3 }, 'tira energia'),
};
export const mistura = (a, b) => (a && b && a !== b && MISTURAS[[a, b].sort().join('+')]) || null;
