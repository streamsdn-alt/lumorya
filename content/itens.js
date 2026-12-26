// Itens. preco = quanto o Nico cobra (ausente = nunca é vendido); valor = quanto ele paga (30% do preço).
// usa: cura (pontos de vida), status (limpa condição), revive (fração da vida), caixa (pilha), mimo, material
const v = p => Math.floor(p * 0.3);
export const ITENS = {
  caixa_comum: { nome: 'Pilha de Cobre', cat: 'caixa', raridade: 'comum', preco: 8, valor: v(8), usa: { caixa: 'comum' }, desc: 'Acende a Lumbra para uma tentativa de captura.' },
  caixa_arcana: { nome: 'Pilha de Prata', cat: 'caixa', raridade: 'incomum', preco: 30, valor: v(30), usa: { caixa: 'arcana' }, desc: 'Luz mais forte. Também sai de 3 de Cobre, na oficina.' },
  caixa_soberana: { nome: 'Pilha de Ouro', cat: 'caixa', raridade: 'lendario', preco: 120, valor: v(120), usa: { caixa: 'soberana' }, desc: 'A luz mais forte. Também sai de 3 de Prata, na oficina.' },
  pocao: { nome: 'Poção Pequena', cat: 'consumivel', raridade: 'comum', preco: 10, valor: v(10), usa: { cura: 40 }, desc: 'Recupera 40 de vida.' },
  pocao_grande: { nome: 'Poção Média', cat: 'consumivel', raridade: 'incomum', preco: 35, valor: v(35), usa: { cura: 150 }, desc: 'Recupera 150 de vida.' },
  elixir: { nome: 'Poção Grande', cat: 'consumivel', raridade: 'raro', preco: 110, valor: v(110), usa: { cura: 500 }, desc: 'Recupera 500 de vida.' },
  remedio: { nome: 'Tônico', cat: 'consumivel', raridade: 'comum', preco: 15, valor: v(15), usa: { status: true }, desc: 'Limpa a condição da criatura.' },
  reanimador: { nome: 'Reanimador', cat: 'consumivel', raridade: 'incomum', preco: 60, valor: v(60), usa: { revive: 0.5 }, desc: 'Acorda quem desmaiou, com metade da vida.' },
  petisco: { nome: 'Petisco', cat: 'mimo', raridade: 'comum', preco: 6, valor: v(6), usa: { mimo: 'comida' }, desc: 'Um agrado para o companheiro. Aumenta o vínculo (até 3 por dia para cada um).' },
  fragmento: { nome: 'Fragmento de Luz', cat: 'material', raridade: 'incomum', usa: { material: true }, desc: 'A Iolanda usa para melhorar a Lumbra. Cai em batalha e em captura.' },
};
