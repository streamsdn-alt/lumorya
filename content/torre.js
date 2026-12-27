// Torre Afundada (0.10.0), na Enseada do Cais: vinte andares, do nível 30 ao 60, quatro criaturas em cada (cinco nos de cinco em cinco), um de cada vez. Cada andar tem uma regra da água que muda a luta.
// Os adversários de cada andar são sempre os mesmos, para todo mundo: dá para se preparar. Todos os números são valores de teste.
export const TORRE = { andares: 20, de: 30, ate: 60, premio: { fragmento: 3 }, dose: 5, extra: { fragmento: 6 }, cor: '#4fd0e0' };   // premio: uma vez por andar · extra: a mais nos andares de cinco em cinco
export const REGRAS_DA_TORRE = {
  eco: { nome: 'Eco', desc: 'Misturas de luz batem o dobro.', icone: 'i_espiral' },
  correnteza: { nome: 'Correnteza', desc: 'O mais lento age primeiro.', icone: 'i_onda' },
  parada: { nome: 'Água parada', desc: 'Nada cura ninguém.', icone: 'i_cura' },
  bruma: { nome: 'Bruma', desc: 'Um em cada cinco golpes erra.', icone: 'i_nuvem' },
  fartura: { nome: 'Maré de luz', desc: 'Todos ganham 1 de energia a mais por turno.', icone: 'i_energia' },
  acesa: { nome: 'Luz acesa', desc: 'Golpes de uma luz batem 30% mais.', icone: 'i_sol' },
};
export const ORDEM = ['eco', 'acesa', 'correnteza', 'fartura', 'parada', 'bruma'];
export const LUZES_DA_TORRE = ['anil', 'rubra', 'verdante', 'dourada', 'boreal', 'ambar', 'violeta'];
