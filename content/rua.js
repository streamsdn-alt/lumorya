// Rua das Casas (1.22): ao lado da Cidade. A casa de quem está jogando fica em frente à entrada; as dos amigos vêm em seguida, uma por terreno.
// Todo terreno tem o mesmo desenho: assim o lugar de uma pessoa é "terreno de fulano, tantos pixels para dentro" e vale na rua de cada um.
export const RUA = { w: 11, h: 34, terrenos: 3, max: 12, casa: { x: 4, y: 10, w: 3, h: 3 }, porta: [5.5, 13], calcada: 17, entrada: [5.5, 24.4], saida: [5, 25], cercado: { x: 7, y: 14, w: 3, h: 3 }, correio: [4, 16] };
export const CORES_DA_PAREDE = [['Creme', '#f1e4c8'], ['Branca', '#fbf7f2'], ['Rosa', '#f7cfd6'], ['Azul', '#cfe2f3'], ['Verde', '#d3e8c4'], ['Pêssego', '#f6cfa6']];
export const CORES_DO_TELHADO = [['Azul', '#4a90d9'], ['Vermelho', '#c2553f'], ['Verde', '#5f9a6a'], ['Roxo', '#7a5fc0'], ['Laranja', '#e08a3c'], ['Grafite', '#5b6470']];
export const PINTURA = 100;   // cada pintura: parede e telhado de uma vez
// canteiros do quintal: x e y (linha de baixo) dentro do terreno. Um enfeite comprado vale para sempre e pode repetir nos canteiros.
export const CANTEIROS = [[2, 12], [8, 12], [1, 14], [3, 14], [1, 16], [3, 16]];
export const JARDIM = {
  roseira: ['Roseira', 80], girassol: ['Girassol', 80], arbusto_bola: ['Arbusto', 60], banquinho: ['Banquinho', 120], lanterna: ['Lanterna', 140], gnomo: ['Gnomo', 160],
  catavento: ['Cata-vento', 180], bebedouro: ['Bebedouro', 220], laguinho: ['Laguinho', 350], estatua_pata: ['Estátua', 600],
};
export const NO_CERCADO = 3;
// Expedição: até três criaturas do armazém saem e voltam com moedas e itens. O prêmio cresce com as horas, a quantidade e o nível.
export const EXPEDICAO = { equipe: 3, horas: [1, 4, 8], moedas: 3, porNivel: 0.6, itens: { 1: [0, 0, 1], 4: [1, 1, 2], 8: [2, 2, 3] }, saco: { petisco: 30, pocao: 26, caixa_comum: 26, remedio: 10, fragmento: 8, caixa_arcana: 3 } };
// Correio entre amigos: recados curtos e um presente por dia para cada amigo (o servidor sorteia o que vai dentro).
export const CORREIO = { letras: 80, porDia: 5, guarda: 40, presentes: [{ petisco: 2 }, { pocao: 1 }, { caixa_comum: 2 }, { remedio: 1 }], validade: 30 };
