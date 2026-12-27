// O Vaga-lume, o barco que liga as duas ilhas. O Seu Quirino embarca na praça do farol; a Inês traz de volta, na Enseada do Cais.
export const BARCO = 'Vaga-lume';
export const VIAGEM = { ilha1: 'ilha2', ilha2: 'ilha1' };
export const AVISO_DA_VIAGEM = 28;   // abaixo deste nível de Lumeiro, o Seu Quirino avisa que lá é perigoso (mas leva)
// por onde o barco navega na cena da viagem, em tiles do mapa: sai pela direita, chega vindo da direita
export const ROTAS = { ilha1: { x: 132, y: 283, dx: 26 }, ilha2: { x: 117.5, y: 274, dx: 24 } };
export const PORTO2 = {
  regiao: 'cais', cais: { x: 111, y: 268, w: 3, h: 6 },
  estruturas: [{ id: 'vagalume', tipo: 'vagalume', x: 115, y: 272, w: 5, h: 2 }],
  barqueiro: { id: 'ines', nome: 'Inês', papel: 'barqueiro', x: 109.5, y: 267.6, dir: 0, visual: { pele: '#8a5a3a', cabelo: '#1e1a2a', cabeloTipo: 'rabo', laco: '#4fd0e8', roupa: '#ff8a3d', calca: '#2f4a6a', corpo: 'fino', roupaTipo: 'colete', detalhe: '#fff4dc', manga: 'curta', sapato: '#c98a5e' }, fala: 'Inês: O Vaga-lume sai quando você quiser.' },
  usos: [],
};
