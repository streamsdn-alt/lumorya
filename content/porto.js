// Porto dos Campos Dourados (fase 9). Nada aqui muda progresso: as falas só leem o que o jogador já fez; a viagem é pedida à Sessao.
// Posições em tiles. O cais são tábuas sobre o mar (dá para andar); o barco é uma construção sem porta, encalhada ao lado do cais.
export const PORTO = {
  nome: 'Porto dos Campos Dourados', regiao: 'campo', chegada: { x: 118.5, y: 224.3 },   // chegada: onde o lumeiro desce do barco quando volta da Ilha do Vitral (1.16)
  cais: { x: 117, y: 219, w: 3, h: 12 },
  estruturas: [
    { id: 'barco', tipo: 'barco', x: 120, y: 227, w: 5, h: 2 },
    { id: 'caixas_porto', tipo: 'caixas', x: 114, y: 217, w: 1, h: 1 },
    { id: 'poste_porto', tipo: 'poste', x: 122, y: 216, w: 1, h: 1 },
  ],
  // de onde se olha o barco: a ponta do cais (x, y = onde o lumeiro fica; alvo = o tile do barco)
  usos: [{ id: 'barco', acao: 'barco', rotulo: 'Olhar', x: 119, y: 228, alvo: [120, 227, 5, 2] }],
  barqueiro: {
    id: 'nilo', nome: 'Seu Quirino', papel: 'barqueiro', x: 121.5, y: 218.9, dir: 0,   // na areia, entre as pilhas e o lampião: não fica no caminho de quem anda no cais
    visual: { pele: '#b97a4e', cabelo: '#a8adb5', roupa: '#f4f6f8', calca: '#3a4a6a', corpo: 'largo', chapeuTipo: 'bone', chapeu: '#3b6ea8', barba: true, roupaTipo: 'listrada', detalhe: '#3b6ea8', sapato: '#b97a4e' },
  },
};
import { especiesDaIlha } from './especies.js';
import { NAVEGAR } from './regras.js';
export const BARCO = 'Vaga-lume';
const campeao = j => !!(j && j.vencidos && j.vencidos.joao);
// 1.16: o Vaga-lume zarpa. Para sair da Ilha do Farol é preciso ter vencido o Heitor e registrado três quartos das 45 espécies da ilha (1.21; eram todas)
// (prismático não precisa; o lendário não conta). A volta é livre. Quem decide é a Sessao (engine/sessao.js, navegar).
export const VIAGEM = { ilha1: 'ilha2', ilha2: 'ilha1' };   // para onde o barco leva, saindo de cada ilha
export function faltaParaNavegar(j) {
  const L = especiesDaIlha(1), tem = L.filter(sp => (j.bestiario || {})[sp]).length, precisa = Math.ceil(L.length * NAVEGAR.parte), falta = Math.max(0, precisa - tem);
  return { campeao: campeao(j), tem, precisa, falta, pode: campeao(j) && !falta };
}
export const podeNavegar = (j, de = 'ilha1') => de !== 'ilha1' || faltaParaNavegar(j).pode;
// O que o Seu Quirino diz. Antes de vencer o Heitor: o casco está destruído e alguém importante guarda o mapa da rota.
// Depois: o barco está quase pronto e ele conta quantas espécies faltam no luminário; com o bastante, ele zarpa.
export function falasDoPorto(j) {
  if (!campeao(j)) return [
    `Este é o ${BARCO}. Uma tempestade jogou ele nas pedras e o casco está destruído.`,
    'E consertar não basta. Sem o mapa da rota, ninguém acha o caminho no mar aberto.',
    'O mapa está guardado com alguém importante, lá no alto da ilha.',
    'Dizem que só mostra a quem provar que aguenta a viagem.',
  ];
  const f = faltaParaNavegar(j);
  if (!f.pode) return [
    { txt: 'Olha só, o Campeão em pessoa! O Heitor me mostrou o mapa da rota: existe outra ilha depois do horizonte.', cara: 'feliz' },
    `O ${BARCO} já está quase pronto. Mas a Ilha do Vitral não é para quem conhece a nossa ilha pela metade.`,
    `Você registrou ${f.tem} espécies da Ilha do Farol. Com ${f.precisa} a gente zarpa: ${f.falta === 1 ? 'falta só uma' : `faltam ${f.falta}`}.`,
  ];
  return [
    { txt: `O ${BARCO} está novo em folha, e o seu luminário está bem cheio. Está na hora!`, cara: 'feliz' },
    'A Ilha do Vitral fica a um dia de vento bom. As criaturas de lá são outras, e lá todo lumeiro recomeça.',
    'Time, moedas e mochila ficam guardados aqui. No Vitral, a Dona Odila dá um companheiro novo e uma mochila de começo.',
    'Quando você for campeão das duas ilhas, tudo se junta.',
  ];
}
// Em Vitral, o Seu Quirino espera no cais para levar de volta.
export const falasDaArca = j => [`O ${BARCO} fica atracado aqui. Quando quiser voltar para a Ilha do Farol, é só falar.`, j && j.unido ? 'Você é campeão das duas ilhas: time, moedas e mochila vão com você.' : 'Time, moedas e mochila do Vitral ficam guardados aqui. Os do Farol esperam você lá.'];
// O que se vê olhando o barco da ponta do cais.
export function olharBarco(j) {
  return faltaParaNavegar(j).pode ? [`O ${BARCO}, de casco novo e vela branca, pronto para zarpar.`, 'Fale com o Seu Quirino para embarcar.']
    : campeao(j) ? [`O ${BARCO} está quase pronto: o casco foi remendado e falta pouco.`, `O Seu Quirino só zarpa quando você tiver ${faltaParaNavegar(j).precisa} espécies da Ilha do Farol no luminário.`]
    : ['Um barco encalhado, com um rombo enorme no casco e o mastro partido.', 'O Seu Quirino, na entrada do cais, deve saber o que aconteceu.'];
}
