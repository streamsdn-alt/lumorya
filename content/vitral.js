// Vitral: a cidade da ilha 2, montada nas ruínas de outra. Um octógono em volta do Cristal, com um canal de luz em volta.
export const ESTRUTURAS2 = [
  { id: 'cristal', tipo: 'cristal_vitral', x: 110, y: 197, w: 4, h: 3, sala: 'cristal', nome: 'Cristal de Vitral' },
  { id: 'loja_vitral', tipo: 'vitral_rosacea', x: 91, y: 188, w: 8, h: 3, sala: 'loja_vitral', nome: 'Loja do Péricles' },
  { id: 'mercadao', tipo: 'vitral_torre', x: 125, y: 188, w: 8, h: 3, sala: 'mercadao', nome: 'Mercado de Vitral' },
  { id: 'refinaria', tipo: 'vitral_oficina', x: 91, y: 203, w: 8, h: 3, sala: 'refinaria', nome: 'Refinaria' },
  { id: 'atelie_vitral', tipo: 'vitral_hera', x: 125, y: 203, w: 8, h: 3, sala: 'atelie_vitral', nome: 'Ateliê da Nara' },
];
ESTRUTURAS2.push({ id: 'rua', tipo: 'bonde', x: 119, y: 181, w: 5, h: 3, sala: 'rua', nome: 'Bonde de Luz' });
export const INICIO2 = { x: 112, y: 204.6 };
// A Odila acompanha o progresso nesta ilha: a fala dela aponta o próximo passo.
export function dicaDaOdila(j) {
  const v = j.vencidos || {}, lv = (j.lumeiro || {}).lv || 1, f = Object.keys(j.fagulhas || {}).length;
  if (lv < 28) return 'Você chegou cedo, e isso é coragem. Mas as criaturas daqui começam no nível 30. Termine as Fagulhas da Ilha do Farol e volte.';
  if (!v.damiao) return 'Comece pelo oeste: a Ponte de Âmbar leva ao Cânion. O Damião Terracota mora lá no alto, com um time de nível 38.';
  if (!v.neusa) return 'Do Cânion sobe o Degrau de Neve, para o Pico Boreal. A Neusa Granizo tem um time de nível 46.';
  if (!v.icaro) return 'O Arco Partido liga o Pico às Ruínas Altas. O Ícaro Véu fica no observatório, com um time de nível 54.';
  if (!v.selene) return 'As três Fagulhas desta ilha! A Selene Prisma espera você aqui fora, na praça. O time dela é de nível 60.';
  if (!v.heitor) return 'Vitral já é sua. Falta o Heitor, na praça do farol, para você ser Guardião das duas ilhas.';
  if (!j.afinidade) return 'Guardião das duas ilhas! Agora o Cristal pode marcar você com uma luz só. Toque nele quando souber qual.';
  return f < 8 ? 'Ainda falta uma Fagulha para as oito. Procure o mestre dela.' : 'De barco, no cais, dá para chegar à Fenda Sombria. É o lugar mais forte das duas ilhas. Leve poções.';
}
