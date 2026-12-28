// O Vaga-lume, o barco que liga as duas ilhas. O Seu Quirino leva a qualquer uma das quatro terras: sai da praça do farol e espera no píer das outras três.
export const QUIRINO = { pele: '#c98a5e', cabelo: '#a8adb5', roupa: '#f4f0e6', calca: '#3b5a8c', corpo: 'largo', barba: true, chapeuTipo: 'bone', chapeu: '#2f6fb0', roupaTipo: 'listrada', detalhe: '#2f6fb0', sapato: '#c98a5e', manga: 'curta' };
export const BARCO = 'Vaga-lume';
export const VIAGEM = { ilha1: 'ilha2', ilha2: 'ilha1', altar: 'ilha2', fenda: 'ilha2' };   // para onde o barco vai quando ninguém escolhe
// 0.24.0: o que o Seu Quirino diz de cada lugar, na hora de escolher
export const DESTINOS = {
  ilha1: { nome: 'Ilha do Farol', faixa: 'Níveis 1 a 30', diz: 'O farol, a praça e os campos onde tudo começou.', pinta: 'campo' },
  ilha2: { nome: 'Ilha do Vitral', faixa: 'Níveis 30 a 60', diz: 'A cidade de vidro, o cânion, o pico de neve e as ruínas.', pinta: 'ruinas' },
  altar: { nome: 'Altar dos Celestiais', faixa: 'Lugar calmo', diz: 'Às 12h, 18h e 21h um celestial desce ali.', pinta: 'altar' },
  fenda: { nome: 'Fenda Sombria', faixa: 'Níveis 55 a 60', diz: 'A ilha mais dura de todas. As criaturas correm atrás de você.', pinta: 'fenda' },
};
export const AVISO_DA_VIAGEM = 28;   // abaixo deste nível de Lumeiro, o Seu Quirino avisa que lá é perigoso (mas leva)
// por onde o barco navega na cena da viagem, em tiles do mapa: sai pela direita, chega vindo da direita
export const ROTAS = { ilha1: { x: 132, y: 285, dx: 26, dy: 3 }, ilha2: { x: 117.5, y: 274, dx: 20, dy: 8 }, altar: { x: 61.5, y: 100, dx: 22, dy: 5 }, fenda: { x: 84.5, y: 193, dx: 24, dy: 5 } };
export const PORTO2 = {
  regiao: 'cais', cais: { x: 111, y: 268, w: 3, h: 6 },
  estruturas: [{ id: 'vagalume', tipo: 'vagalume', x: 115, y: 272, w: 5, h: 2 },
    ...[['caixas_porto', 107, 268, 2], ['barril_porto', 109, 268, 1], ['mural_porto', 103, 268, 2], ['placa_dupla', 114, 267, 1], ['bote', 106, 271, 2]].map(([tipo, x, y, w]) => ({ id: 'cais_' + tipo, tipo, x, y, w, h: 1 }))],
  barqueiro: { id: 'quirino2', nome: 'Seu Quirino', papel: 'barqueiro', x: 110.4, y: 270.4, dir: 3, visual: QUIRINO, fala: 'Seu Quirino: Quando quiser voltar, é só dizer.' },
  usos: [],
};
const quirino = (id, x, y, fala) => ({ id, nome: 'Seu Quirino', papel: 'barqueiro', x, y, dir: 3, visual: QUIRINO, fala: 'Seu Quirino: ' + fala });
const pecasDoPier = (nome, L) => L.map(([tipo, x, y, w = 1, h = 1]) => ({ id: nome + '_' + tipo + x, tipo, x, y, w, h }));
export const PORTO_ALTAR = {
  regiao: 'altar', cais: { x: 54, y: 90, w: 3, h: 10 }, usos: [], barqueiro: quirino('quirino3', 53.4, 89.9, 'Aqui até o mar fala baixo.'),
  estruturas: pecasDoPier('altar', [['vagalume', 59, 98, 5, 2], ['pedestal_luz', 52, 87], ['pedestal_luz', 58, 87]]),
};
export const PORTO_FENDA = {
  regiao: 'cais_fenda', cais: { x: 77, y: 183, w: 3, h: 10 }, usos: [], barqueiro: quirino('quirino4', 76.3, 182.9, 'Eu espero. Mas não demore.'),
  estruturas: pecasDoPier('fenda', [['vagalume', 82, 191, 5, 2], ['placa_dupla', 81, 181], ['barril_porto', 74, 182], ['ancora', 72, 181], ['braseiro', 75, 178], ['braseiro', 81, 176]]),
};
