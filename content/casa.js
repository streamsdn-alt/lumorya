// A casa do jogador (1.19): o que se compra na Germano Móveis, os tamanhos da casa, os pisos e as paredes.
// Cada peça: nome, preco, w × h = base em tiles. parede: fica na parede do fundo · chao: tapete, dá para pisar · cores: quantas cores tem (troca de graça, em Editar)
// lados: quantos lados o botão Girar mostra (1 = só espelha) · luz: brilha · semana: só aparece à venda nas semanas em que é sorteada · fixo: tem função na casa, não se guarda
// uso: o que a peça faz quando se chega perto (client/casas.js, usarMovel)
const m = (nome, preco, w, h, o = {}) => ({ nome, preco, w, h, ...o });
export const MOBILIA = {
  // as peças que já vêm com a casa
  guarda_roupa: m('Guarda-roupa', 0, 2, 1, { parede: 1, fixo: 1, uso: 'aparencia', rotulo: 'Aparência' }), trofeus: m('Estante de troféus', 0, 3, 1, { parede: 1, fixo: 1, uso: 'trofeus', rotulo: 'Troféus' }),
  emblemas: m('Quadro de emblemas', 0, 2, 1, { parede: 1, fixo: 1, uso: 'emblemas', rotulo: 'Emblemas' }),
  // sala
  cadeira: m('Cadeira', 60, 1, 1, { cores: 5, lados: 4 }), poltrona: m('Poltrona', 150, 1, 1, { cores: 5 }), sofa: m('Sofá', 260, 2, 1, { cores: 5, lados: 2 }),
  mesa: m('Mesa posta', 120, 2, 1), mesa_redonda: m('Mesa redonda', 160, 2, 2), mesa_centro: m('Mesinha', 80, 1, 1), radio: m('Rádio', 130, 1, 1), abajur: m('Abajur', 90, 1, 1, { cores: 5, luz: 1 }),
  relogio_pe: m('Relógio de pé', 200, 1, 1), aquario: m('Aquário', 350, 2, 1, { luz: 1 }), globo: m('Globo', 140, 1, 1), violao: m('Violão', 160, 1, 1), estante: m('Estante de livros', 160, 2, 1, { parede: 1 }), lareira: m('Lareira', 450, 2, 1, { parede: 1, luz: 1 }),
  // quarto e cozinha
  cama: m('Cama', 220, 2, 2, { cores: 5 }), cama_bicho: m('Caminha', 80, 1, 1, { cores: 5 }), bola: m('Bola', 30, 1, 1, { cores: 5 }), fogao: m('Fogão', 220, 1, 1), geladeira: m('Geladeira', 260, 1, 1, { cores: 5 }), pia: m('Pia', 180, 2, 1), barril: m('Barril', 40, 1, 1), caixas: m('Engradados', 40, 1, 1),
  planta: m('Planta', 40, 1, 1), vaso_flor: m('Vaso de flor', 50, 1, 1, { cores: 5 }), cacto_vaso: m('Cacto', 45, 1, 1),
  // chão
  almofada: m('Almofada', 35, 1, 1, { chao: 1, cores: 5 }), tapete_redondo: m('Tapete redondo', 140, 3, 3, { chao: 1, cores: 5 }), tapete_listrado: m('Tapete listrado', 110, 3, 2, { chao: 1, cores: 5, troca: 1 }), tapete_grande: m('Tapete grande', 180, 3, 4, { chao: 1, cores: 5, troca: 1 }),
  // parede
  janela: m('Janela', 80, 1, 1, { parede: 1, alto: 1 }), janela_larga: m('Janela larga', 150, 2, 1, { parede: 1, alto: 1, cores: 5 }), quadro_mar: m('Quadro do mar', 70, 1, 1, { parede: 1 }), quadro_serra: m('Quadro da serra', 110, 2, 1, { parede: 1 }), prateleira_vasos: m('Prateleira', 100, 2, 1, { parede: 1 }), bandeirinhas: m('Bandeirinhas', 60, 3, 1, { parede: 1 }),
  // novidades da semana
  trono: m('Trono', 900, 1, 1, { semana: 1 }), estatua: m('Estátua', 700, 1, 1, { semana: 1 }), fliperama: m('Fliperama', 800, 1, 1, { semana: 1, luz: 1 }), tenda: m('Tenda', 650, 2, 2, { semana: 1, cores: 5 }), piano: m('Piano', 950, 2, 1, { semana: 1 }),
  banheira: m('Banheira', 500, 2, 1, { semana: 1 }), lua: m('Luminária lua', 450, 1, 1, { semana: 1, luz: 1 }), bau_ouro: m('Baú do tesouro', 400, 1, 1, { semana: 1 }), telescopio: m('Telescópio', 350, 1, 1, { semana: 1 }), arvore_mini: m('Arvorezinha', 200, 1, 1, { natal: 1, luz: 1 }),
  // da loja (etapa 5): só para quem tem o direito; também não se compram com ouro nem se vendem
  luminaria_lua: m('Luminária de lua', 0, 1, 1, { festa: 1, luz: 1 }), tapete_estrelas: m('Tapete de estrelas', 0, 3, 2, { festa: 1, chao: 1 }), globo_estrelas: m('Globo celeste', 0, 1, 1, { festa: 1, luz: 1 }),
  // presentes das festas (1.22): não se compram nem se vendem
  cesta_pascoa: m('Cesta de Páscoa', 0, 1, 1, { festa: 1 }), fogueirinha: m('Fogueirinha', 0, 1, 1, { festa: 1, luz: 1 }), abobora: m('Abóbora', 0, 1, 1, { festa: 1, luz: 1 }),
};
export const CORES_DE_MOVEL = ['#4a90d9', '#e2553d', '#4fa36a', '#e6b13a', '#9a6fd0'];
export const PISOS = { assoalho: ['Madeira', 0], assoalho_escuro: ['Madeira escura', 250], ladrilho: ['Ladrilho', 250], ladrilho_verde: ['Ladrilho verde', 300], carpete: ['Carpete', 350] };
export const PAREDES = { parede: ['Creme', 0], parede_fria: ['Branca', 150], parede_azul: ['Azul', 200], parede_verde: ['Verde', 200], parede_rosa: ['Rosa', 200] };
// A casa cresce para os lados e para baixo; os móveis continuam no lugar. A porta fica sempre no meio.
export const TAMANHOS = [{ nome: 'Casa pequena', w: 11, h: 15, preco: 0 }, { nome: 'Casa média', w: 13, h: 17, preco: 1500 }, { nome: 'Casa grande', w: 15, h: 19, preco: 4000 }];
export const MAX_PECAS = 60;   // peças colocadas ao mesmo tempo
// a arrumação com que toda casa começa: [peça, x, y da linha de baixo]. 0.24.0: a cama fica no canto, embaixo da janela; ao lado dela o guarda-roupa; o tapete no meio e a mesa perto da parede
export const ARRUMACAO = [['guarda_roupa', 3, 1], ['janela', 1, 0], ['trofeus', 5, 1], ['emblemas', 8, 1], ['cama', 1, 4], ['mesa', 8, 7], ['planta', 9, 3], ['cama_bicho', 1, 12], ['abajur', 9, 13, 3], ['tapete_grande', 4, 10, 1]];
// a de antes da 0.24.0: quem nunca mexeu nela ganha a nova
export const ARRUMACAO_ANTIGA = [['guarda_roupa', 1, 1], ['janela', 4, 0], ['trofeus', 5, 1], ['emblemas', 8, 1], ['cama', 1, 4], ['mesa', 8, 6], ['planta', 9, 3], ['planta', 1, 13], ['planta', 9, 13], ['tapete_grande', 4, 10]];
// as novidades trocam toda segunda-feira (o dia 0 de 1970 foi uma quinta)
export const semanaDe = dia => Math.floor((dia + 3) / 7);
export function daSemana(lista, dia, n = 3) { const s = semanaDe(dia), out = []; for (let k = 0; k < Math.min(n, lista.length); k++) out.push(lista[(s * n + k) % lista.length]); return out; }
export const moveisDaSemana = dia => daSemana(Object.keys(MOBILIA).filter(k => MOBILIA[k].semana), dia);
