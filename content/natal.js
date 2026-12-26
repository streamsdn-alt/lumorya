// Natal nas duas cidades (1.17). Entra e sai sozinho pela data (horário de Brasília); nada aqui muda o mapa nem o progresso, a não ser o presente do dia.
export const NATAL = {
  de: [12, 20], ate: [1, 6],   // de 20 de dezembro a 6 de janeiro, os dois dias incluídos
  // a árvore de cada cidade: x, y, w, h em tiles (a base, onde não dá para pisar); o lumeiro abre o presente logo abaixo dela
  arvore: { ilha1: { x: 127, y: 125, w: 2, h: 1 }, ilha2: { x: 127, y: 199, w: 2, h: 1 } },
  varal: { ilha1: [[122, 126], [133, 126]], ilha2: [[122, 202], [133, 202]] },   // cordão de luzes de cada poste (o tile dele) até a árvore
  neve: ['ilha1'],   // no Vitral o Natal é de praia: luzes, sem neve
  gorro: '#d8323c',
  // um presente por dia; a lista dá a volta. O primeiro de cada jogador traz também o gorro.
  presentes: [{ caixa_comum: 3 }, { pocao: 3 }, { petisco: 3 }, { remedio: 2, pocao: 1 }, { pocao_grande: 1 }, { caixa_comum: 2, petisco: 1 }, { essencia: 1 }],
};
const FUSO = 3 * 3600000;
export function ehNatal(agora = Date.now()) {
  const d = new Date(agora - FUSO), k = (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  return k >= NATAL.de[0] * 100 + NATAL.de[1] || k <= NATAL.ate[0] * 100 + NATAL.ate[1];
}
export const presenteDoDia = dia => NATAL.presentes[((dia % NATAL.presentes.length) + NATAL.presentes.length) % NATAL.presentes.length];
export const usoDaArvore = mapa => { const a = NATAL.arvore[mapa]; return a && { id: 'arvore_natal', acao: 'natal', rotulo: 'Presente', x: a.x, y: a.y + a.h, alvo: [a.x, a.y - 2, a.w, a.h + 2] }; };
