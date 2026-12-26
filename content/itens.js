// Itens. preco = quanto o Nico cobra (ausente = nunca é vendido); valor = quanto ele paga por um excedente.
// usa: cura (pontos de vida; Infinity = tudo), status (limpa condição), revive (fração da vida), energia (só em batalha), pedra (elemento), caderno (categoria), pilha (tipo)
export const ITENS = {
  pocao: { nome: 'Poção', cat: 'consumivel', raridade: 'comum', preco: 40, valor: 16, usa: { cura: 40 }, desc: 'Recupera 40 de vida.' },
  pocao_grande: { nome: 'Poção Grande', cat: 'consumivel', raridade: 'incomum', preco: 110, valor: 44, usa: { cura: 120 }, desc: 'Recupera 120 de vida.' },
  elixir: { nome: 'Elixir', cat: 'consumivel', raridade: 'raro', preco: 280, valor: 112, usa: { cura: Infinity, status: true }, desc: 'Recupera toda a vida e limpa condições.' },
  remedio: { nome: 'Remédio', cat: 'consumivel', raridade: 'comum', preco: 30, valor: 12, usa: { status: true }, desc: 'Cura queimadura, veneno, gelo, sono e atordoamento.' },
  reanimador: { nome: 'Reanimador', cat: 'consumivel', raridade: 'incomum', preco: 150, valor: 60, usa: { revive: 0.5 }, desc: 'Acorda uma criatura desmaiada com metade da vida.' },
  essencia: { nome: 'Essência', cat: 'consumivel', raridade: 'incomum', preco: 90, valor: 36, usa: { energia: 5 }, desc: 'Devolve 5 de energia durante a batalha.' },
  petisco: { nome: 'Petisco', cat: 'mimo', raridade: 'comum', preco: 12, valor: 4, usa: { mimo: 'comida' }, desc: 'Um agrado para o companheiro. Aumenta o vínculo (até 3 por dia para cada criatura).' },
  caixa_comum: { nome: 'Pilha de Cobre', cat: 'caixa', raridade: 'comum', preco: 60, valor: 24, usa: { caixa: 'comum' }, desc: 'Captura com eficiência normal.' },
  caixa_arcana: { nome: 'Pilha de Prata', cat: 'caixa', raridade: 'raro', valor: 120, usa: { caixa: 'arcana' }, desc: 'Captura 1,5 vez melhor. Não se compra.' },
  caixa_soberana: { nome: 'Pilha de Ouro', cat: 'caixa', raridade: 'lendario', valor: 600, usa: { caixa: 'soberana' }, desc: 'Captura 2,5 vezes melhor. Não se compra.' },
  pedra_fogo: { nome: 'Prisma de Fogo', cat: 'pedra', raridade: 'raro', valor: 200, usa: { pedra: 'fogo' }, desc: 'Evolui um estágio uma criatura de Fogo um pouco antes da hora (o nível está na ficha dela).' },
  pedra_agua: { nome: 'Prisma de Água', cat: 'pedra', raridade: 'raro', valor: 200, usa: { pedra: 'agua' }, desc: 'Evolui um estágio uma criatura de Água ou de Gelo um pouco antes da hora (o nível está na ficha dela).' },
  pedra_terra: { nome: 'Prisma de Terra', cat: 'pedra', raridade: 'raro', valor: 200, usa: { pedra: 'terra' }, desc: 'Evolui um estágio uma criatura de Planta, Pedra, Metal ou Luta um pouco antes da hora (o nível está na ficha dela).' },
  pedra_ar: { nome: 'Prisma de Ar', cat: 'pedra', raridade: 'raro', valor: 200, usa: { pedra: 'ar' }, desc: 'Evolui um estágio uma criatura de Vento, Raio ou Sombra um pouco antes da hora (o nível está na ficha dela).' },
  pergaminho_ofensivo: { nome: 'Caderno Ofensivo', cat: 'pergaminho', raridade: 'incomum', valor: 90, usa: { pergaminho: 'ofensivo' }, desc: 'Ensina Golpe Duplo.' },
  pergaminho_defensivo: { nome: 'Caderno Defensivo', cat: 'pergaminho', raridade: 'incomum', valor: 90, usa: { pergaminho: 'defensivo' }, desc: 'Ensina Postura Firme.' },
  pergaminho_vital: { nome: 'Caderno Vital', cat: 'pergaminho', raridade: 'incomum', valor: 90, usa: { pergaminho: 'vital' }, desc: 'Ensina Fôlego.' },
  pergaminho_elemental: { nome: 'Caderno Elemental', cat: 'pergaminho', raridade: 'raro', valor: 220, usa: { pergaminho: 'elemental' }, desc: 'Ensina o golpe de condição da família da criatura.' },
  pergaminho_supremo: { nome: 'Caderno Supremo', cat: 'pergaminho', raridade: 'lendario', valor: 900, usa: { pergaminho: 'supremo' }, desc: 'Ensina o golpe supremo da família. Só para formas evoluídas e lendários.' },
};
// O que cada caderno ensina. Texto = vale para qualquer criatura; objeto = depende do elemento dela.
export const PERGAMINHOS = {
  ofensivo: 'golpe_duplo', defensivo: 'postura_firme', vital: 'folego',
  elemental: { fogo: 'fumaca_toxica', agua: 'canto_das_ondas', terra: 'esporos', ar: 'trovoada' },
  supremo: { fogo: 'supernova', agua: 'maremoto', terra: 'cataclismo', ar: 'tempestade_final' },
};
export const SUPREMO_ESTAGIO_MIN = 1;
