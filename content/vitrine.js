// A loja paga (etapa 5): só aparência. Nada daqui aumenta captura, vitória, ouro ou experiência.
// A cobrança NÃO está ligada: não existe meio de pagamento no jogo. Por enquanto dá para experimentar; quem ganha uma peça é a conta com direito dado pelo dono (server/direitos.mjs).
export const VENDA_ABERTA = false;
// tipo: 'manto' (a montaria com outra aparência) · 'tecido' (a cor da roupa) · 'gesto' (carinha em cima da cabeça) · 'movel' (peça da casa)
export const VITRINE = {
  'manto:sol': { nome: 'Manto do Sol', tipo: 'manto', desc: 'A sua montaria em ouro e pérola.' },
  'manto:lua': { nome: 'Manto da Lua', tipo: 'manto', desc: 'A sua montaria em prata e azul.' },
  'manto:noite': { nome: 'Manto da Noite', tipo: 'manto', desc: 'A sua montaria cor de céu escuro.' },
  'tecido:estrelas': { nome: 'Tecido de estrelas', tipo: 'tecido', desc: 'Azul-noite com pontinhos acesos.' },
  'tecido:aurora': { nome: 'Tecido de aurora', tipo: 'tecido', desc: 'Do verde ao violeta, como o céu do norte.' },
  'tecido:sol': { nome: 'Tecido de sol', tipo: 'tecido', desc: 'Dourado, com fios claros.' },
  'gesto:apaixonado': { nome: 'Apaixonado', tipo: 'gesto', desc: 'Para quem merece.' },
  'gesto:pisca': { nome: 'Piscadinha', tipo: 'gesto', desc: 'Só entre vocês.' },
  'gesto:bravo': { nome: 'Bravo', tipo: 'gesto', desc: 'Passou do ponto.' },
  'gesto:sono': { nome: 'Com sono', tipo: 'gesto', desc: 'Só mais cinco minutos.' },
  'movel:luminaria_lua': { nome: 'Luminária de lua', tipo: 'movel', desc: 'Acende de noite.' },
  'movel:tapete_estrelas': { nome: 'Tapete de estrelas', tipo: 'movel', desc: 'Um pedaço de céu no chão.' },
  'movel:globo_estrelas': { nome: 'Globo celeste', tipo: 'movel', desc: 'O céu inteiro numa mesa.' },
};
export const GRUPOS = [['manto', 'Montaria'], ['tecido', 'Roupa'], ['gesto', 'Gestos'], ['movel', 'Casa']];
// as oito carinhas, na ordem da folha pintada. As quatro primeiras são de todo mundo.
export const GESTOS = { oi: 'Oi', riso: 'Risada', uau: 'Uau', triste: 'Triste', apaixonado: 'Apaixonado', pisca: 'Piscadinha', bravo: 'Bravo', sono: 'Com sono' };
export const gestoLivre = g => Object.hasOwn(GESTOS, g) && !VITRINE['gesto:' + g];
export const GESTO = { dura: 3.2, espera: 1500 };   // segundos na tela · milissegundos entre um e outro
// a assinatura: conforto e aparência. Enquanto vale, todos os mantos, tecidos e gestos, e a banca do mercado aberta com o jogo fechado.
export const ASSINATURA = { id: 'assinatura', nome: 'Luz Acesa', dias: 30, traz: ['Sua banca continua vendendo com o jogo fechado', 'Todos os mantos, tecidos e gestos'], da: ['manto', 'tecido', 'gesto'] };
export const MANTOS = {   // do escuro ao claro
  sol: ['#4a2a12', '#a8641a', '#f0a92c', '#ffd968', '#fff8e0'], lua: ['#1c2744', '#4a6a9c', '#93b8dc', '#cfe4f4', '#ffffff'], noite: ['#0f0b24', '#2a2358', '#4f3f96', '#8f78d8', '#e6d8ff'],
};
export const TECIDOS = {   // cor (escuro, meio, claro), a cor de baixo quando é um degradê, e a dos pontinhos
  estrelas: { cor: ['#141a3e', '#28337a', '#5868c0'], ponto: '#ffe9a0' }, aurora: { cor: ['#175248', '#2fae8c', '#a0f0cc'], baixo: ['#34205e', '#7a4cc0', '#c8a4f4'] }, sol: { cor: ['#8a5212', '#f0a92c', '#ffe08a'], ponto: '#fffbe6' },
};
// aparência já limpa + o que é da loja, se a conta tiver direito (tem(id) decide)
export function vestirDaLoja(limpa, v, tem) {
  if (!v || typeof v !== 'object') return limpa;
  if (typeof v.manto === 'string' && Object.hasOwn(MANTOS, v.manto) && tem('manto:' + v.manto)) limpa.manto = v.manto;
  if (typeof v.tecido === 'string' && Object.hasOwn(TECIDOS, v.tecido) && tem('tecido:' + v.tecido)) limpa.tecido = v.tecido;
  return limpa;
}
