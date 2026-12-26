// Missões simples dos moradores da Cidade. Cada uma paga uma vez, em ouro. Quem aceita, conta e paga é a Sessao (engine/sessao.js).
// tipo: 'trazer' (ter no time uma criatura da espécie `sp`, em qualquer fase; ela continua sua)
//       'vencer' (vencer `n` batalhas contra criaturas da luz `el`, contadas depois de aceitar) · 'capturar' (capturar `n` criaturas, contadas depois de aceitar)
// de: morador (content/moradores.js) · aberta: região que precisa estar aberta para a pessoa pedir · depois: missão que vem antes
export const MISSOES = [
  { id: 'trizo_da_duda', de: 'nina', tipo: 'trazer', sp: 'trizo', premio: 25, titulo: 'Traga um Trizo',
    pedido: 'Você pega um Trizo para eu ver? Ele tilinta quando anda, mas corre de mim!', lembra: 'Cadê o Trizo? Põe ele no seu time!', obrigado: 'Escuta o barulhinho! Posso fazer carinho? Só um pouquinho!' },
  { id: 'capturas_da_duda', de: 'nina', depois: 'trizo_da_duda', tipo: 'capturar', n: 3, premio: 40, titulo: 'Capture 3 criaturas',
    pedido: 'Eu e o Téo apostamos. Ele diz que você não captura mais três. Mostra para ele?', lembra: 'Deixe a criatura cansada antes de apontar a Lumbra!', obrigado: 'Ganhei a aposta! Toma, metade é sua.' },
  { id: 'vizu_da_alzira', de: 'zefa', tipo: 'trazer', sp: 'vizu', premio: 45, titulo: 'Traga um Vizu',
    pedido: 'Minha avó dizia que um bicho dos Campos copia a cor de quem chega perto. Traga um Vizu para eu ver?', lembra: 'O Vizu é um Lampejo: aparece menos que os outros.', obrigado: 'Olha, ficou da cor do meu xale! Minha avó tinha razão.' },
  { id: 'hesvi_da_alzira', de: 'zefa', depois: 'vizu_da_alzira', tipo: 'trazer', sp: 'hesvi', premio: 120, titulo: 'Traga um Hesvi',
    pedido: 'E o Hesvi, o que anda junto com a própria sombra? Esse eu só vi uma vez, de longe.', lembra: 'O Hesvi é um Brilho. Procure longe do portão, e chegue devagar.', obrigado: 'Que elegância! Obrigada por me mostrar, meu bem.' },
  { id: 'dourada_do_firmino', de: 'tonho', tipo: 'vencer', el: 'dourada', n: 5, premio: 40, titulo: 'Vença 5 douradas',
    pedido: 'As criaturas dos Campos andam comendo o meu trigo. Vença cinco delas para eu colher em paz.', lembra: 'É só sair pelo portão leste. Tem bastante.', obrigado: 'A colheita está salva. Obrigado, lumeiro!' },
  { id: 'mofru_da_clarice', de: 'lucia', tipo: 'trazer', sp: 'mofru', premio: 25, titulo: 'Traga um Mofru',
    pedido: 'Falta um desenho do Mofru no meu caderno. Traga um para eu desenhar?', lembra: 'O Mofru vive dormindo no meio do capim.', obrigado: 'Fique parado um instante... pronto. O melhor desenho do caderno!' },
  { id: 'capturas_do_ivo', de: 'miguel', tipo: 'capturar', n: 6, premio: 70, titulo: 'Capture 6 criaturas',
    pedido: 'Quero saber se a sua Lumbra é boa mesmo. Capture seis criaturas e me conte.', lembra: 'Faltam capturas. Uma condição, como cega ou queimando, ajuda bastante.', obrigado: 'Seis! Essa lanterna está em boas mãos.' },
];
// Missões principais: a história, na ordem. Não são aceitas nem pagas aqui: cada uma olha o progresso que já existe (feita(j) é pura).
const especies = j => Object.keys(j.bestiario || {}).length;
export const PRINCIPAIS = [
  { id: 'p_inicial', titulo: 'Sete luzes', npc: 'Anselma', regiao: 'vila', premio: 'A Lumbra, 15 Pilhas de Cobre e a sua primeira criatura',
    desc: 'Entre no farol, no meio da praça, e aponte a Lumbra para uma das sete luzes.', feita: j => j.time.length + j.armazem.length > 0 || especies(j) > 0 },
  { id: 'p_especies', titulo: 'Luz dourada', npc: 'Anselma', regiao: 'campo', premio: 'Prêmio de marco do luminário',
    desc: 'Registre 3 espécies no luminário. Os Campos Dourados ficam depois do portão leste.', feita: j => especies(j) >= 3, progresso: j => [Math.min(3, especies(j)), 3] },
  { id: 'p_lumbra', titulo: 'Luz mais forte', npc: 'Iolanda', regiao: 'vila', premio: 'Capturas mais fáceis, para sempre',
    desc: 'Leve Fragmentos de Luz e ouro à Iolanda, na oficina, e melhore a Lumbra até o +2.', feita: j => (j.lumbra || 0) >= 2, progresso: j => [Math.min(2, j.lumbra || 0), 2] },
  { id: 'p_bento', titulo: 'A primeira Fagulha', npc: 'Bento Sálvia', regiao: 'campo', desafio: 'guilherme', premio: 'Fagulha Dourada: teto no nível 16',
    desc: 'O Bento Sálvia espera no Templo do Amanhecer, a nordeste dos Campos, com um time de nível 8.', feita: j => !!j.vencidos.guilherme },
  { id: 'p_evolucao', titulo: 'Segunda fase', npc: 'Anselma', regiao: 'campo', premio: 'Uma criatura transformada',
    desc: 'Leve uma criatura ao nível 12 e veja a primeira evolução dela.', feita: j => ((j.cont || {}).evolucoes || 0) > 0 },
  { id: 'p_luminario', titulo: 'Os Campos inteiros', npc: 'Clarice', regiao: 'campo', premio: 'Prêmio de marco do luminário',
    desc: 'Registre 10 espécies no luminário.', feita: j => especies(j) >= 10, progresso: j => [Math.min(10, especies(j)), 10] },
];
export const PRINCIPAL = Object.fromEntries(PRINCIPAIS.map(m => [m.id, m]));
export const principalAtual = j => PRINCIPAIS.find(m => !m.feita(j)) || null;   // null = tudo feito até aqui
export const MISSAO = Object.fromEntries(MISSOES.map(m => [m.id, m]));
export const MAX_MISSOES_ATIVAS = 3;
