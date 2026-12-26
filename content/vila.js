// Cidade do Farol, em círculos: a praça com o farol, o comércio em volta e um portão para cada região. base = área que bloqueia; o desenho sobe acima dela.
// sala: a porta (no meio da base, embaixo) leva a essa sala de content/interiores.js. Regra da vila: casa sem função não existe.
export const ESTRUTURAS = [
  { id: 'farol', tipo: 'farol', x: 158, y: 148, w: 4, h: 3, sala: 'laboratorio', nome: 'Farol' },
  { id: 'loja', tipo: 'loja', x: 145, y: 143, w: 4, h: 3, sala: 'loja', nome: 'Loja' },
  { id: 'oficina', tipo: 'oficina', x: 171, y: 143, w: 4, h: 3, sala: 'oficina', nome: 'Oficina' },
  { id: 'mercado', tipo: 'mercado', x: 145, y: 159, w: 4, h: 3, sala: 'mercado', nome: 'Casa da Berga' },
  { id: 'cercado', tipo: 'cercado_fora', x: 142, y: 160, w: 2, h: 2 },
  { id: 'atelie', tipo: 'atelie', x: 171, y: 159, w: 4, h: 3, sala: 'atelie', nome: 'Ateliê' },
  { id: 'rua', tipo: 'portico', x: 146, y: 129, w: 4, h: 3, sala: 'rua', nome: 'Rua das Casas' },
  { id: 'moveis', tipo: 'moveis', x: 170, y: 129, w: 4, h: 3, sala: 'moveis', nome: 'Móveis' },
];
export const NPCS = [];
// A Anselma acompanha o progresso: a fala dela aponta o próximo passo.
export function dicaDoJean(j) {
  const n = Object.keys(j.bestiario).length, v = j.vencidos || {};
  if (n < 3) return 'Saia pelo portão leste, o do cristal amarelo. Encoste numa criatura para batalhar e, com ela cansada, aponte a Lumbra.';
  if (!v.guilherme && (j.lumbra || 0) < 1) return 'Leve os seus Fragmentos de Luz à Iolanda, na oficina. Com a Lumbra melhorada, a captura fica mais fácil.';
  if (!v.guilherme) return 'O Bento Sálvia espera no Templo do Amanhecer, a nordeste dos Campos. O time dele é de nível 8, e quem vence ganha a primeira Fagulha.';
  if (n < 10) return `Com a Fagulha, o seu teto agora é o nível 16. No 12 vem a primeira evolução. Faltam ${10 - n} espécies dos Campos na sua coleção.`;
  if (!(j.descobertas || {}).bosque) return 'O portão norte abriu para você. A Floresta Verdante é mais escura e mais forte: leve poções e um time de nível 10 para cima.';
  if (!v.yara) return 'A Yara Montal cuida da Árvore-Mãe, no norte da Floresta. O time dela é de nível 14. Luz Dourada vence Luz Verdante: use isso.';
  if (!v.caetano) return 'O portão sul leva ao Lago Anil. O Caetano Maré mora na Vila das Palafitas, com um time de nível 20. Leve uma criatura Boreal: ela vence a Luz Anil.';
  if (!v.zuleica) return 'O portão oeste leva ao Vulcão Rubro. A Zuleica Brasa fica na Forja dos Antigos, com um time de nível 26.';
  if (!v.heitor) return 'As quatro Fagulhas! O Heitor Vigia quer ver você, ali na praça. O time dele é de nível 30.';
  return 'Às vezes o céu dos Campos acende sozinho. É o Sorvhael. Olhe de longe: ele ainda é forte demais para qualquer um de nós.';
}
export const INICIO = { x: 160, y: 154.6 };
