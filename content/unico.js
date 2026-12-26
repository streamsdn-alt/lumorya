// Números do "cada criatura é único" (1.18): engine/unico.js
export const UNICO = { max: 8, tamanho: 0.07, marca: 1 / 40 };   // max: até quantos % cada atributo sobe ou desce · tamanho: ± no desenho · marca: chance de marca de nascença
export const NOME_DA_MARCA = ['', 'Marca de estrela', 'Marca de coração', 'Marca de lua'];
export const NOME_DO_SEXO = { m: 'Macho', f: 'Fêmea', n: 'Sem sexo' };
// Objetos, máquinas, pedras vivas e assombros (e todo lendário) não são machos nem fêmeas
export const SEM_SEXO = new Set(['cascal', 'cristil', 'seixim', 'ferrito', 'estal', 'nimbu', 'umbri', 'key', 'castelim', 'picolim', 'solim', 'pipim', 'pilhim', 'latinha', 'grenim', 'velim', 'ancorim', 'trovim', 'elmim', 'sinim', 'totim', 'tochim', 'flocim', 'carvim', 'lodim', 'fossim', 'cativim', 'antenim', 'fornim', 'geladim', 'cubim']);
