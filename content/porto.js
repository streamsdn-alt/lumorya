// O Vaga-lume, o barco que liga as duas ilhas. O Seu Quirino leva e traz: embarca na praça do farol e espera no cais da Enseada. A Inês, na Enseada, cuida das jangadas.
export const QUIRINO = { pele: '#c98a5e', cabelo: '#a8adb5', roupa: '#f4f0e6', calca: '#3b5a8c', corpo: 'largo', barba: true, chapeuTipo: 'bone', chapeu: '#2f6fb0', roupaTipo: 'listrada', detalhe: '#2f6fb0', sapato: '#c98a5e', manga: 'curta' };
export const BARCO = 'Vaga-lume';
export const VIAGEM = { ilha1: 'ilha2', ilha2: 'ilha1' };
export const AVISO_DA_VIAGEM = 28;   // abaixo deste nível de Lumeiro, o Seu Quirino avisa que lá é perigoso (mas leva)
// por onde o barco navega na cena da viagem, em tiles do mapa: sai pela direita, chega vindo da direita
export const ROTAS = { ilha1: { x: 132, y: 283, dx: 26 }, ilha2: { x: 117.5, y: 274, dx: 24 } };
export const PORTO2 = {
  regiao: 'cais', cais: { x: 111, y: 268, w: 3, h: 6 },
  estruturas: [{ id: 'vagalume', tipo: 'vagalume', x: 115, y: 272, w: 5, h: 2 },
    ...[['caixas_porto', 107, 268, 2], ['barril_porto', 109, 268, 1], ['mural_porto', 103, 268, 2], ['placa_dupla', 114, 267, 1], ['bote', 106, 271, 2]].map(([tipo, x, y, w]) => ({ id: 'cais_' + tipo, tipo, x, y, w, h: 1 }))],
  barqueiro: { id: 'quirino2', nome: 'Seu Quirino', papel: 'barqueiro', x: 110.4, y: 270.4, dir: 3, visual: QUIRINO, fala: 'Seu Quirino: Quando quiser voltar, é só dizer.' },
  usos: [],
};
