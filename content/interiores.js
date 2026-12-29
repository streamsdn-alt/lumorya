// Interiores: as salas atrás de cada porta da Cidade do Farol. Regra da vila: casa sem função não existe.
// A tela é vertical, então as salas são altas: 9×12 tiles de piso, mais as paredes (grade de 11×15).
// Posições em tiles da grade da sala: x de 1 a 9 e y de 2 a 13 são piso; as linhas 0 e 1 são a parede do fundo; a porta fica embaixo, no meio.
import { CORREDORES } from './galeria.js';
export const SALA = { w: 11, h: 15, porta: [5, 14], entrada: [5.5, 13.4] };

// Mobília: [largura, altura] da base em tiles. `parede`: fica na parede do fundo (não ocupa piso). `chao`: enfeite de piso, dá para pisar.
export const MOVEIS = {
  porta_galerias: { w: 3, h: 1, parede: true }, passagem_farol: { w: 2, h: 1, parede: true }, bacia_torre: { w: 3, h: 2 }, chao_vigilia: { w: 11, h: 15, chao: true }, coluna_v: { w: 1, h: 1 }, braseiro_v: { w: 1, h: 1 }, chama_vigilia: { w: 3, h: 2 }, vigia_pedra: { w: 1, h: 1 }, parede_torre: { w: 9, h: 1, parede: true }, chao_torre: { w: 11, h: 15, chao: true },
  balcao: { h: 1 }, prateleira: { w: 3, h: 1, parede: true }, vitrine: { w: 2, h: 1 }, caixas: { w: 1, h: 1 }, barril: { w: 1, h: 1 }, planta: { w: 1, h: 1 },
  cercado: { w: 3, h: 2 }, feno: { w: 1, h: 1 }, saco: { w: 1, h: 1 }, quadro_patas: { w: 3, h: 1, parede: true },
  bancada: { w: 3, h: 1, parede: true }, estante: { w: 2, h: 1, parede: true }, mesa_iniciais: { w: 3, h: 1 }, telescopio: { w: 1, h: 1 }, atril: { w: 1, h: 1 },
  maca: { w: 1, h: 2 }, maquina_cura: { w: 2, h: 1 }, terminal: { w: 1, h: 1 }, armario: { w: 2, h: 1, parede: true }, cruz: { w: 1, h: 1, parede: true },
  cama: { w: 2, h: 2 }, guarda_roupa: { w: 2, h: 1, parede: true }, trofeus: { w: 3, h: 1, parede: true }, emblemas: { w: 2, h: 1, parede: true }, mesa: { w: 2, h: 1 }, janela: { w: 1, h: 1, parede: true },
  // 0.24.0: cada sala com as suas peças
  relogio: { w: 1, h: 1, parede: true }, janela_larga: { w: 2, h: 1, parede: true }, bandeirinhas: { w: 3, h: 1, parede: true }, lareira: { w: 2, h: 1, parede: true }, canoa_azul: { w: 2, h: 1 }, rede_pesca: { w: 1, h: 1 }, bau: { w: 2, h: 1 }, tenda: { w: 2, h: 1 }, cesto_fruta: { w: 1, h: 1 }, cesto_peixe: { w: 1, h: 1 }, cama_bicho: { w: 1, h: 1 }, bebedouro: { w: 1, h: 1 }, globo: { w: 1, h: 1 },
  forja: { w: 3, h: 2 }, bigorna: { w: 2, h: 1 }, sucata: { w: 2, h: 1 }, roda: { w: 2, h: 1 }, minerio: { w: 2, h: 1 }, tear: { w: 2, h: 1 }, maquina_costura: { w: 2, h: 1 }, tapete_redondo: { w: 3, h: 3, chao: true }, mesa_centro: { w: 1, h: 1 }, comoda: { w: 2, h: 1 }, piano: { w: 2, h: 1 }, cadeira: { w: 1, h: 1 },
  globo_estrelas: { w: 1, h: 1 }, tapete_estrelas: { w: 3, h: 2, chao: true }, cristal_violeta: { w: 1, h: 1 }, cristal_ambar: { w: 1, h: 1 }, cristal_boreal: { w: 1, h: 1 }, cristal_lago: { w: 1, h: 1 }, luminaria_lua: { w: 1, h: 1 }, vaso_vitral: { w: 1, h: 1 }, radio: { w: 1, h: 1 }, trono: { w: 1, h: 1 }, gato_pedra: { w: 1, h: 1 }, estatua: { w: 1, h: 1 }, pote: { w: 1, h: 1 }, violao: { w: 1, h: 1 },
  tapete_listrado: { w: 3, h: 2, chao: true }, tapete_grande: { w: 3, h: 4, chao: true }, maquina: { w: 2, h: 1 }, tanque: { w: 3, h: 2 }, vagonete: { w: 2, h: 1 }, cristais_prisma: { w: 1, h: 1 }, aquario: { w: 2, h: 1 }, ancora: { w: 1, h: 1 }, tintas: { w: 2, h: 1 },
  arara: { w: 2, h: 1 }, manequim: { w: 1, h: 1 }, espelho: { w: 1, h: 1, parede: true }, sofa: { w: 2, h: 1 }, abajur: { w: 1, h: 1 }, poltrona: { w: 1, h: 1 }, mesa_redonda: { w: 2, h: 2 }, vaso_flor: { w: 1, h: 1 }, relogio_pe: { w: 1, h: 1 },
};
const v = (pele, cabelo, roupa, calca, extra) => ({ pele, cabelo, roupa, calca, ...extra });

// npcs: x, y = centro dos pés · conversa: tile de onde se fala (na frente do balcão) · usos: mobília que faz algo (rotulo no botão de ação)
// mapa: a ilha da porta · todas: a porta existe nas duas ilhas (a Rua das Casas e a casa de cada um)
export const SALAS = {
  // 0.9.0: as Galerias, embaixo do Farol. O desenho e as peças estão em content/galeria.js; aqui só o que toda sala tem
  ...Object.fromEntries(Object.entries(CORREDORES).map(([id, g]) => [id, { nome: g.nome, mapa: 'ilha1', galeria: g.n, piso: 'laje', parede: 'parede', moveis: [], npcs: [] }])),
  loja: {
    nome: 'Loja do Nico', mapa: 'ilha1', servico: 'loja', balcao: 'no balcão do Nico', piso: 'assoalho', parede: 'parede', tapete: null,
    moveis: [['tapete_listrado', 4, 9, 3, 0, 2], ['prateleira', 1, 1], ['relogio', 4, 0], ['janela_larga', 5, 0], ['armario', 8, 1], ['balcao', 2, 3, 7], ['barril', 1, 3], ['cesto_fruta', 9, 3], ['canoa_azul', 1, 7], ['rede_pesca', 1, 9], ['bau', 1, 12], ['vitrine', 8, 6], ['tenda', 8, 10], ['planta', 9, 13]],
    npcs: [{ id: 'daniel', nome: 'Nico', papel: 'loja', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#e9b48a', '#3a2a2a', '#f4e9d0', '#4b4a6a', { corpo: 'fino', roupaTipo: 'avental', avental: '#3f9e6b', manga: 'curta', acao: 'prateleira' }), fala: 'Nico: Primeiro fale com a Aurélia, na praça. Depois volte, que eu vendo pilhas e poções.' }],
  },
  mercado: {
    nome: 'Mercado da Berga', mapa: 'ilha1', servico: 'mercado', balcao: 'no balcão da Berga', piso: 'assoalho', parede: 'parede', tapete: [5, 5, 1, 9],
    moveis: [['prateleira', 1, 1], ['quadro_patas', 4, 1], ['janela_larga', 7, 0], ['balcao', 2, 3, 7], ['saco', 1, 3], ['feno', 9, 3], ['cercado', 1, 7], ['cercado', 7, 7], ['cercado', 1, 11], ['cercado', 7, 11], ['cama_bicho', 3, 13], ['bebedouro', 7, 13]],
    npcs: [{ id: 'berga', nome: 'Berga', papel: 'mercado', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#f2c19a', '#c8502e', '#8a2b4a', '#5a2338', { cabeloTipo: 'coque', roupaTipo: 'vestido', cachecol: true, laco: '#e8c36a', acao: 'cuida' }), fala: 'Berga: Sem criatura não tem negócio. Fale com a Aurélia, na praça.' }],
    mascote: ['fliku', 6.75, 3.2],   // o bicho de que a Berga cuida em cima do balcão
    cercados: [['trizo', 2.5, 7.7], ['mofru', 8.5, 7.7], ['zefiko', 2.5, 11.7], ['nubru', 8.5, 11.7]],   // quem mora em cada cercado (só enfeite; as ofertas do dia vêm da Sessao)
  },
  // O farol: a Anselma entrega a Lumbra, a luz cura o time de graça e o armazém fica aqui. É para onde o jogador volta quando perde.
  laboratorio: {
    nome: 'Farol', mapa: 'ilha1', servico: 'enfermaria', piso: 'assoalho', parede: 'parede', tapete: [4, 8, 3, 3],
    moveis: [['porta_galerias', 1, 1], ['janela_larga', 5, 0], ['passagem_farol', 8, 1], ['mesa_iniciais', 4, 5], ['telescopio', 9, 4], ['atril', 1, 6], ['terminal', 9, 9], ['maquina_cura', 8, 6, 2], ['poltrona', 1, 10], ['globo', 9, 13], ['planta', 1, 13]],
    npcs: [{ id: 'jean', nome: 'Anselma', papel: 'mentor', x: 5.5, y: 3.9, dir: 0, conversa: [5, 6], visual: v('#f0c8a8', '#f4f4f8', '#ffc93c', '#5b6470', { cabeloTipo: 'franja', roupaTipo: 'manto', detalhe: '#e0a020', olho: '#9aa8b4', sapato: '#3b5a8c', acao: 'anota' }), fala: 'Anselma: Encoste numa criatura para batalhar. Quanto menos vida ela tiver, mais fácil a Lumbra segura.' }],
    usos: [{ id: 'mirante', rotulo: 'Mirante', x: 8, y: 2, alvo: [8, 1, 2, 1], acao: 'mirante' }, { id: 'galerias', rotulo: 'Galerias', x: 2, y: 2, alvo: [1, 1, 3, 2], acao: 'galerias' }, { id: 'atril', rotulo: 'Coleção', x: 2, y: 6, alvo: [1, 6], acao: 'bestiario' }, { id: 'luz', rotulo: 'Descansar', x: 8, y: 7, alvo: [8, 6, 2, 1], acao: 'curar' }, { id: 'terminal', rotulo: 'Armazém', x: 8, y: 9, alvo: [9, 9], acao: 'armazem' }],
  },
  oficina: {
    nome: 'Oficina da Iolanda', mapa: 'ilha1', servico: 'oficina', balcao: 'no balcão da Iolanda', piso: 'assoalho_escuro', parede: 'parede', tapete: null,
    moveis: [['bancada', 1, 1], ['relogio', 4, 0], ['prateleira', 5, 1], ['janela', 9, 0], ['balcao', 2, 3, 7], ['caixas', 1, 3], ['barril', 9, 3], ['forja', 1, 10], ['bigorna', 1, 12], ['sucata', 8, 6], ['roda', 8, 9], ['minerio', 8, 12]],
    npcs: [{ id: 'iolanda', nome: 'Iolanda', papel: 'oficina', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#8a5a3a', '#2a1c33', '#c2743a', '#7a4a2a', { cabeloTipo: 'rabo', laco: '#ffc93c', roupaTipo: 'macacao', detalhe: '#e0a84a', acao: 'prateleira' }), fala: 'Iolanda: Sem Lumbra eu não tenho o que consertar. Fale com a Aurélia, na praça.' }],
  },
  // 1.19: as roupas da Mirela e os móveis do Germano
  atelie: {
    nome: 'Ateliê da Mirela', mapa: 'ilha1', servico: 'roupas', balcao: 'no Ateliê da Mirela', piso: 'assoalho', parede: 'parede_rosa', tapete: null,
    moveis: [['tapete_redondo', 4, 10, 3, 0, 1], ['espelho', 1, 1], ['prateleira', 4, 1], ['janela_larga', 8, 0], ['balcao', 1, 3, 9], ['tear', 1, 6], ['maquina_costura', 8, 6], ['arara', 1, 9], ['manequim', 9, 9], ['bau', 1, 12], ['sofa', 8, 12]],
    npcs: [{ id: 'lila', nome: 'Mirela', papel: 'roupas', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#e9b48a', '#c8607a', '#e2a05a', '#3a3340', { cabeloTipo: 'franja', roupaTipo: 'manto', detalhe: '#4fa3b8', cachecol: true, laco: '#ffe07a' }), fala: 'Mirela: Volte quando tiver uma criatura. Aí a gente combina a roupa com ela!' }],
  },
  moveis: {
    nome: 'Germano Móveis', mapa: 'ilha1', servico: 'moveis', balcao: 'na Germano Móveis', piso: 'assoalho_escuro', parede: 'parede_verde', tapete: null,
    moveis: [['tapete_grande', 4, 10, 3, 0, 3], ['estante', 1, 1], ['relogio', 3, 0], ['guarda_roupa', 4, 1], ['espelho', 6, 1], ['lareira', 8, 1], ['balcao', 1, 3, 9], ['tapete_redondo', 1, 8], ['sofa', 1, 6], ['mesa_centro', 2, 8], ['abajur', 3, 6], ['cama', 8, 7], ['comoda', 8, 9], ['piano', 1, 12], ['mesa_redonda', 8, 12], ['cadeira', 7, 12, 1, 1]],
    npcs: [{ id: 'vicente', nome: 'Germano', papel: 'moveis', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#e9b48a', '#c8502e', '#4a90d9', '#6b4a2f', { corpo: 'largo', roupaTipo: 'avental', barba: true, chapeuTipo: 'palha', chapeu: '#e6b13a', cabeloTipo: 'rabo', manga: 'curta' }), fala: 'Germano: Casa boa é casa com cara de gente. Pegue sua criatura e volte aqui.' }],
  },
  // ---------- Vitral (ilha 2) ----------
  // Dentro do Cristal: a Odila, a luz que cura, a coleção e o armazém. É onde acorda quem perde nesta ilha.
  cristal: {
    nome: 'Cristal de Vitral', mapa: 'ilha2', servico: 'enfermaria', piso: 'ladrilho', parede: 'parede_azul', tapete: null,
    moveis: [['estante', 1, 1], ['janela_larga', 3, 0], ['relogio', 6, 0], ['estante', 8, 1], ['globo_estrelas', 1, 3], ['telescopio', 9, 3], ['atril', 1, 6], ['tapete_estrelas', 4, 8], ['maquina_cura', 8, 6, 2], ['mesa_redonda', 1, 9], ['terminal', 9, 9], ['cristal_violeta', 3, 10], ['cristal_ambar', 4, 11], ['cristal_boreal', 6, 11], ['cristal_lago', 7, 10], ['luminaria_lua', 1, 13], ['vaso_vitral', 9, 13]],
    npcs: [{ id: 'odila', nome: 'Odila', papel: 'mentor', x: 5.5, y: 3.9, dir: 0, conversa: [5, 5], visual: v('#c98a5e', '#e4e6ee', '#7a4fb8', '#4a3570', { cabeloTipo: 'coque', roupaTipo: 'vestido', oculos: true, cachecol: true, laco: '#dcb8ff', acao: 'anota' }), fala: 'Odila: Oitenta anos olhando esta luz, e ela ainda me conta coisas novas.' }],
    usos: [{ id: 'atril', rotulo: 'Coleção', x: 2, y: 6, alvo: [1, 6], acao: 'bestiario' }, { id: 'luz', rotulo: 'Descansar', x: 8, y: 7, alvo: [8, 6, 2, 1], acao: 'curar' }, { id: 'terminal', rotulo: 'Armazém', x: 8, y: 9, alvo: [9, 9], acao: 'armazem' }, { id: 'afinidade', rotulo: 'Afinidade', x: 3, y: 9, alvo: [1, 8, 2, 2], acao: 'afinidade' }],
  },
  loja_vitral: {
    nome: 'Loja do Péricles', mapa: 'ilha2', servico: 'loja', balcao: 'no balcão do Péricles', piso: 'assoalho_escuro', parede: 'parede_rosa', tapete: null,
    moveis: [['tapete_grande', 4, 10, 3, 0, 4], ['estante', 1, 1], ['relogio', 3, 0], ['prateleira', 4, 1], ['espelho', 7, 1], ['janela', 9, 0], ['balcao', 2, 3, 7], ['relogio_pe', 1, 3], ['radio', 9, 3], ['globo', 1, 6], ['trono', 9, 6], ['bau', 1, 9], ['gato_pedra', 9, 9], ['estatua', 1, 12], ['pote', 8, 12], ['violao', 9, 12]],
    npcs: [{ id: 'pericles', nome: 'Péricles', papel: 'loja', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#e9b48a', '#d8dae2', '#8a8f99', '#5b6070', { cabeloTipo: 'careca', barba: true, roupaTipo: 'manto', detalhe: '#c9a86a', acao: 'prateleira' }), fala: 'Péricles: Onde foi que eu deixei... Ah, você precisa de uma criatura primeiro.' }],
  },
  refinaria: {
    nome: 'Refinaria da Zoraide', mapa: 'ilha2', servico: 'oficina', balcao: 'no balcão da Zoraide', piso: 'assoalho_escuro', parede: 'parede_verde', tapete: null,
    moveis: [['bancada', 1, 1], ['prateleira', 4, 1], ['janela_larga', 8, 0], ['balcao', 2, 3, 7], ['barril', 1, 3], ['caixas', 9, 3], ['maquina', 1, 6], ['tanque', 1, 10], ['vagonete', 8, 6], ['cristais_prisma', 9, 9], ['minerio', 8, 12]],
    npcs: [{ id: 'zoraide', nome: 'Zoraide', papel: 'oficina', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#b9794f', '#f4f6fa', '#3f8f8a', '#4a3a2a', { cabeloTipo: 'rabo', roupaTipo: 'avental', avental: '#9a6238', oculos: true, manga: 'curta', acao: 'prateleira' }), fala: 'Zoraide: Sem Lumbra não tem pilha que sirva. Volte quando tiver a sua.' }],
  },
  // o mercado entre jogadores: o Lázaro só guarda a banca e cobra a taxa
  mercadao: {
    nome: 'Mercado de Vitral', mapa: 'ilha2', servico: 'mercadao', balcao: 'no balcão do Lázaro', piso: 'ladrilho', parede: 'parede_azul', tapete: [4, 5, 3, 8],
    moveis: [['bandeirinhas', 1, 1], ['prateleira', 4, 1], ['janela_larga', 7, 0], ['balcao', 2, 3, 7], ['tenda', 1, 7], ['vitrine', 8, 6], ['cesto_peixe', 1, 9], ['cesto_fruta', 2, 9], ['aquario', 8, 9], ['bau', 1, 12], ['pote', 8, 12], ['ancora', 9, 12]],
    npcs: [{ id: 'lazaro', nome: 'Lázaro', papel: 'banca', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#d79a6c', '#2a1c33', '#c84fa0', '#2f3f7a', { corpo: 'fino', cabeloTipo: 'curto', barba: true, roupaTipo: 'manto', detalhe: '#4fd0e8', laco: '#ffd24a' }), fala: 'Lázaro: Aqui se vende de tudo, menos conversa. Volte com alguma coisa.' }],
  },
  atelie_vitral: {
    nome: 'Ateliê da Nara', mapa: 'ilha2', servico: 'roupas', balcao: 'no Ateliê da Nara', piso: 'assoalho', parede: 'parede_verde', tapete: [4, 4, 3, 9],
    moveis: [['janela_larga', 1, 0], ['prateleira', 4, 1], ['espelho', 9, 1], ['balcao', 1, 3, 9], ['manequim', 2, 6, 1, 0, 4], ['manequim', 2, 8, 1, 0, 1], ['manequim', 2, 10, 1, 0, 2], ['arara', 8, 6], ['abajur', 9, 9], ['poltrona', 8, 9], ['tintas', 8, 12], ['vaso_flor', 1, 13]],
    npcs: [{ id: 'nara', nome: 'Nara', papel: 'roupas', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#6b4028', '#241a24', '#2fb8a8', '#7a4fb8', { cabeloTipo: 'longo', roupaTipo: 'vestido', laco: '#ffd24a' }), fala: 'Nara: Roupa a gente escolhe junto com a criatura. Traga a sua.' }],
  },
  // 0.10.0: a Torre Afundada, no Cais da Inês. A porta fica no mapa, longe da cidade (engine/mundo.js); os andares estão em content/torre.js
  torre: {
    nome: 'Torre Afundada', mapa: 'ilha2', fora: true, regiao: 'cais', piso: 'laje', parede: 'parede_azul',
    moveis: [['chao_torre', 0, 14], ['parede_torre', 1, 1], ['bacia_torre', 4, 7], ['vigia_pedra', 2, 4], ['vigia_pedra', 8, 4], ['vigia_pedra', 2, 10], ['vigia_pedra', 8, 10]],
    npcs: [], usos: [4, 5, 6].map(x => ({ id: 'bacia' + x, rotulo: 'Tocar a água', x, y: 8, alvo: [4, 6, 3, 2], acao: 'torre' })),
  },
  // 0.11.0: a sala com hora marcada. Entra-se pelo botão Grupo, na Cidade; quem abre e fecha é o servidor
  vigilia: {
    nome: 'Sala da Vigília', mapa: 'ilha1', todas: true, vigilia: true, piso: 'laje', parede: 'parede_azul',
    moveis: [['chao_vigilia', 0, 14], ['coluna_v', 1, 4], ['coluna_v', 9, 4], ['coluna_v', 1, 11], ['coluna_v', 9, 11], ['braseiro_v', 3, 3], ['braseiro_v', 7, 3], ['chama_vigilia', 4, 8]],
    npcs: [], usos: [4, 5, 6].map(x => ({ id: 'chama' + x, rotulo: 'Defender', x, y: 9, alvo: [4, 7, 3, 2], acao: 'vigilia' })),
  },
  rua: { nome: 'Rua das Casas', mapa: 'ilha1', todas: true, aberta: true, piso: 'assoalho', parede: 'parede', moveis: [], npcs: [], usos: [] },   // 1.22: a céu aberto; quem monta é engine/rua.js
  casa: {
    nome: 'Sua casa', mapa: 'ilha1', todas: true, piso: 'assoalho', parede: 'parede', tapete: [4, 7, 3, 4],
    moveis: [['guarda_roupa', 3, 1], ['janela', 1, 0], ['trofeus', 5, 1], ['emblemas', 8, 1], ['cama', 1, 4], ['mesa', 8, 7], ['planta', 9, 3], ['planta', 1, 13], ['planta', 9, 13]],
    npcs: [],
    usos: [
      { id: 'guarda_roupa', rotulo: 'Aparência', x: 4, y: 2, alvo: [3, 1, 2, 1], acao: 'aparencia' },
      { id: 'trofeus', rotulo: 'Troféus', x: 6, y: 2, alvo: [5, 1, 3, 1], acao: 'trofeus' },
      { id: 'emblemas', rotulo: 'Emblemas', x: 8, y: 2, alvo: [8, 1, 2, 1], acao: 'emblemas' },
    ],
  },
};
