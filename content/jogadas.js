// A jogada de cada mestre (0.10.0): um golpe próprio, avisado um turno antes. Quem lê o aviso tem resposta: proteger, desviar, trocar por quem aguenta, ou quebrar a jogada
// tirando boa parte da vida dele nesse turno (ou acertando uma mistura de luzes). Quebrada, a criatura do mestre perde a vez. Todos os números são valores de teste.
export const JOGADA = { primeira: 2, cada: 3, quebra: 0.34 };   // no fim de que turno vem o primeiro aviso · de quantos em quantos turnos · parte da vida que quebra
const J = (id, el, nome, poder, efeito, aviso, desc) => [id, { aviso, golpe: { nome, el, slot: 'luz_plena', tipo: 'ataque', poder, custo: 0, nivel: 1, efeito: { certeiro: false, ...efeito }, desc, cena: nome, jogada: true } }];
export const JOGADAS = Object.fromEntries([
  J('guilherme', 'dourada', 'Amanhecer', 62, { status: 'cego' }, 'O Bento ergue as duas mãos: o sol está vindo.', 'cega'),
  J('yara', 'verdante', 'Raiz da Mãe', 70, { prende: true, dreno: 0.4 }, 'A Yara pisa devagar: o chão começa a se mexer.', 'prende e rouba vida'),
  J('caetano', 'anil', 'Maré Cheia', 76, { tira: 4, status: 'lento' }, 'O Caetano assobia: a água recua. Vai voltar.', 'tira energia e atrasa'),
  J('zuleica', 'rubra', 'Fornalha', 86, { status: 'queimando', baixa: { def: -1 } }, 'A Zuleica abre a forja: o ar treme.', 'queima e derrete a defesa'),
  J('heitor', 'dourada', 'Facho do Farol', 92, { ignora: true, status: 'cego' }, 'O Heitor vira o farol para cá.', 'fura a defesa e cega'),
  J('damiao', 'ambar', 'Desabamento', 92, { status: 'travado', chance: 0.6 }, 'O Damião bate o pé: a pedra racha lá em cima.', 'pode travar'),
  J('neusa', 'boreal', 'Nevasca', 92, { status: 'lento', baixa: { atk: -1 } }, 'A Neusa sopra as mãos: o vento muda.', 'atrasa e enfraquece'),
  J('icaro', 'violeta', 'O Outro Final', 96, { status: 'confuso', apaga: true }, 'O Ícaro fecha um olho: ele já viu o próximo golpe.', 'confunde e apaga reforços'),
  J('selene', 'violeta', 'Luz Partida', 104, { ignora: true, sorteia: true }, 'A Selene ergue o prisma: todas as luzes viram uma.', 'fura a defesa, condição ao acaso'),
]);
export const GOLPE_DA_JOGADA = id => 'gm_' + id;
