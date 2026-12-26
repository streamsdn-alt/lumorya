// Interiores: as salas atrás de cada porta da Cidade do Farol. Regra da vila: casa sem função não existe.
// A tela é vertical, então as salas são altas: 9×12 tiles de piso, mais as paredes (grade de 11×15).
// Posições em tiles da grade da sala: x de 1 a 9 e y de 2 a 13 são piso; as linhas 0 e 1 são a parede do fundo; a porta fica embaixo, no meio.
export const SALA = { w: 11, h: 15, porta: [5, 14], entrada: [5.5, 13.4] };

// Mobília: [largura, altura] da base em tiles. `parede`: fica na parede do fundo (não ocupa piso). `chao`: enfeite de piso, dá para pisar.
export const MOVEIS = {
  balcao: { h: 1 }, prateleira: { w: 3, h: 1, parede: true }, vitrine: { w: 2, h: 1 }, caixas: { w: 1, h: 1 }, barril: { w: 1, h: 1 }, planta: { w: 1, h: 1 },
  cercado: { w: 3, h: 2 }, feno: { w: 1, h: 1 }, saco: { w: 1, h: 1 }, quadro_patas: { w: 3, h: 1, parede: true },
  bancada: { w: 3, h: 1, parede: true }, estante: { w: 2, h: 1, parede: true }, mesa_iniciais: { w: 3, h: 1 }, telescopio: { w: 1, h: 1 }, atril: { w: 1, h: 1 }, lousa: { w: 3, h: 1, parede: true },
  maca: { w: 1, h: 2 }, maquina_cura: { w: 2, h: 1 }, terminal: { w: 1, h: 1 }, armario: { w: 2, h: 1, parede: true }, cruz: { w: 1, h: 1, parede: true },
  cama: { w: 2, h: 2 }, guarda_roupa: { w: 2, h: 1, parede: true }, trofeus: { w: 3, h: 1, parede: true }, emblemas: { w: 2, h: 1, parede: true }, mural: { w: 2, h: 1 }, mesa: { w: 2, h: 1 }, janela: { w: 1, h: 1, parede: true },
  arara: { w: 2, h: 1 }, manequim: { w: 1, h: 1 }, espelho: { w: 1, h: 1, parede: true }, sofa: { w: 2, h: 1 }, abajur: { w: 1, h: 1 }, poltrona: { w: 1, h: 1 }, mesa_redonda: { w: 2, h: 2 }, quadro_serra: { w: 2, h: 1, parede: true }, vaso_flor: { w: 1, h: 1 }, relogio_pe: { w: 1, h: 1 },
};
const v = (pele, cabelo, roupa, calca, extra) => ({ pele, cabelo, roupa, calca, ...extra });

// npcs: x, y = centro dos pés · conversa: tile de onde se fala (na frente do balcão) · usos: mobília que faz algo (rotulo no botão de ação)
export const SALAS = {
  loja: {
    nome: 'Loja do Nico', mapa: 'ilha1', servico: 'loja', balcao: 'no balcão do Nico', piso: 'assoalho', parede: 'parede', tapete: [4, 6, 3, 6],
    moveis: [['prateleira', 1, 1], ['prateleira', 4, 1], ['prateleira', 7, 1], ['balcao', 2, 3, 7], ['barril', 1, 3], ['caixas', 9, 3], ['vitrine', 1, 7], ['vitrine', 8, 7], ['caixas', 1, 10], ['barril', 9, 10], ['planta', 1, 13], ['planta', 9, 13]],
    npcs: [{ id: 'daniel', nome: 'Nico', papel: 'loja', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#e9b48a', '#3a2a2a', '#f4e9d0', '#4b4a6a', { corpo: 'fino', roupaTipo: 'avental', avental: '#3f9e6b', manga: 'curta', acao: 'prateleira' }), fala: 'Nico: Primeiro pegue sua criatura com a Anselma, no laboratório. Depois volte, que eu vendo pilhas e poções.' }],
  },
  mercado: {
    nome: 'Mercado da Berga', mapa: 'ilha1', servico: 'mercado', balcao: 'no balcão da Berga', piso: 'assoalho', parede: 'parede', tapete: [5, 5, 1, 9],
    moveis: [['quadro_patas', 4, 1], ['prateleira', 1, 1], ['prateleira', 7, 1], ['balcao', 2, 3, 7], ['saco', 1, 3], ['feno', 9, 3], ['cercado', 1, 7], ['cercado', 7, 7], ['cercado', 1, 11], ['cercado', 7, 11], ['feno', 4, 13], ['saco', 6, 13]],
    npcs: [{ id: 'berga', nome: 'Berga', papel: 'mercado', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#f2c19a', '#c8502e', '#8a2b4a', '#5a2338', { cabeloTipo: 'coque', roupaTipo: 'vestido', cachecol: true, laco: '#e8c36a', acao: 'cuida' }), fala: 'Berga: Sem criatura não tem negócio. Fale com a Anselma primeiro.' }],
    mascote: ['nevim', 6.75, 3.2],   // o bicho de que a Berga cuida em cima do balcão
    cercados: [['plumin', 2.5, 7.7], ['brotto', 8.5, 7.7], ['borbul', 2.5, 11.7], ['chispim', 8.5, 11.7]],   // quem mora em cada cercado (só enfeite; as ofertas do dia vêm da Sessao)
  },
  laboratorio: {
    nome: 'Laboratório da Anselma', mapa: 'ilha1', piso: 'ladrilho', parede: 'parede_fria', tapete: [4, 8, 3, 3],
    moveis: [['estante', 1, 1], ['lousa', 4, 1], ['bancada', 7, 1], ['mesa_iniciais', 4, 5], ['telescopio', 9, 3], ['atril', 1, 6], ['planta', 1, 3], ['caixas', 9, 9], ['planta', 1, 13], ['planta', 9, 13]],
    npcs: [{ id: 'jean', nome: 'Anselma', papel: 'mentor', x: 5.5, y: 3.9, dir: 0, conversa: [5, 6], visual: v('#f0c8a8', '#f4f4f8', '#ffc93c', '#5b6470', { cabeloTipo: 'tranca', roupaTipo: 'casaco', detalhe: '#e0a020', olho: '#9aa8b4', sapato: '#3b5a8c', acao: 'anota' }), fala: 'Anselma: Encoste numa criatura selvagem para batalhar. Quanto menos vida ela tiver, mais fácil a Lumbra captura.' }],
    usos: [{ id: 'atril', rotulo: 'Luminário', x: 2, y: 6, alvo: [1, 6], acao: 'bestiario' }],
  },
  enfermaria: {
    nome: 'Enfermaria', mapa: 'ilha1', servico: 'enfermaria', piso: 'ladrilho', parede: 'parede_fria', tapete: [5, 5, 1, 9],
    moveis: [['armario', 1, 1], ['cruz', 5, 0], ['armario', 8, 1], ['balcao', 2, 3, 6], ['planta', 1, 3], ['maquina_cura', 8, 3, 2], ['maca', 1, 6], ['maca', 1, 9], ['maca', 9, 6], ['terminal', 9, 10], ['planta', 1, 13], ['planta', 9, 13]],
    npcs: [{ id: 'lia', nome: 'Celina', papel: 'enfermaria', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#f0c8a8', '#b5523a', '#f5a3bb', '#fbe9ee', { cabeloTipo: 'coque', chapeuTipo: 'enfermeira', chapeu: '#fbfbfd', laco: '#e23d4b', roupaTipo: 'vestido', avental: '#fbfbfd', sapato: '#b5523a' }), fala: 'Celina: Aqui a gente cuida de criatura cansada. Quando tiver uma, traga para mim.' }],
    usos: [{ id: 'terminal', rotulo: 'Armazém', x: 8, y: 10, alvo: [9, 10], acao: 'armazem' }],
  },
  // 1.19: as roupas da Mirela e os móveis do Germano
  atelie: {
    nome: 'Ateliê da Mirela', mapa: 'ilha1', servico: 'roupas', balcao: 'no Ateliê da Mirela', piso: 'assoalho', parede: 'parede_rosa', tapete: [4, 6, 3, 5],
    moveis: [['espelho', 1, 1], ['prateleira', 4, 1], ['espelho', 9, 1], ['balcao', 1, 3, 9], ['vaso_flor', 1, 5], ['planta', 9, 5], ['arara', 1, 7], ['arara', 8, 7], ['manequim', 1, 9], ['manequim', 9, 9], ['arara', 1, 12], ['arara', 8, 12]],
    npcs: [{ id: 'lila', nome: 'Mirela', papel: 'roupas', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#e9b48a', '#c8607a', '#e2a05a', '#3a3340', { cabeloTipo: 'franja', roupaTipo: 'colete', detalhe: '#4fa3b8', cachecol: true, laco: '#ffe07a' }), fala: 'Mirela: Volte quando tiver uma criatura. Aí a gente combina a roupa com ela!' }],
  },
  moveis: {
    nome: 'Germano Móveis', mapa: 'ilha1', servico: 'moveis', balcao: 'na Germano Móveis', piso: 'assoalho_escuro', parede: 'parede_verde', tapete: [4, 6, 3, 5],
    moveis: [['estante', 1, 1], ['quadro_serra', 4, 1], ['estante', 8, 1], ['balcao', 1, 3, 9], ['relogio_pe', 1, 5], ['abajur', 9, 5], ['sofa', 1, 7], ['poltrona', 9, 7], ['mesa_redonda', 1, 10], ['mesa_redonda', 8, 10], ['caixas', 1, 13], ['planta', 9, 13]],
    npcs: [{ id: 'vicente', nome: 'Germano', papel: 'moveis', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#e9b48a', '#c8502e', '#4a90d9', '#6b4a2f', { corpo: 'largo', roupaTipo: 'avental', barba: true, chapeuTipo: 'palha', chapeu: '#e6b13a', cabeloTipo: 'rabo', manga: 'curta' }), fala: 'Germano: Casa boa é casa com cara de gente. Pegue sua criatura e volte aqui.' }],
  },
  rua: { nome: 'Rua das Casas', mapa: 'ilha1', aberta: true, piso: 'assoalho', parede: 'parede', moveis: [], npcs: [], usos: [] },   // 1.22: a céu aberto; quem monta é engine/rua.js
  casa: {
    nome: 'Sua casa', mapa: 'ilha1', piso: 'assoalho', parede: 'parede', tapete: [4, 7, 3, 4],
    moveis: [['guarda_roupa', 1, 1], ['janela', 4, 0], ['trofeus', 5, 1], ['emblemas', 8, 1], ['cama', 1, 4], ['mesa', 8, 6], ['mural', 8, 10], ['planta', 9, 3], ['planta', 1, 13], ['planta', 9, 13]],
    npcs: [],
    usos: [
      { id: 'guarda_roupa', rotulo: 'Aparência', x: 2, y: 2, alvo: [1, 1, 2, 1], acao: 'aparencia' },
      { id: 'trofeus', rotulo: 'Troféus', x: 6, y: 2, alvo: [5, 1, 3, 1], acao: 'trofeus' },
      { id: 'emblemas', rotulo: 'Emblemas', x: 8, y: 2, alvo: [8, 1, 2, 1], acao: 'emblemas' },
      { id: 'mural', rotulo: 'Conquistas', x: 8, y: 11, alvo: [8, 10, 2, 1], acao: 'conquistas' },
    ],
  },
  // ---------- Vitral (1.16): o armazém de secos e molhados da Zoraide e a enfermaria do Dr. Elias (cura e armazém de criaturas) ----------
  loja2: {
    nome: 'Armazém do Vitral', mapa: 'ilha2', servico: 'loja', balcao: 'no balcão da Zoraide', piso: 'assoalho', parede: 'parede', tapete: [4, 6, 3, 6],
    moveis: [['prateleira', 1, 1], ['prateleira', 4, 1], ['prateleira', 7, 1], ['balcao', 2, 3, 7], ['caixas', 1, 3], ['barril', 9, 3], ['barril', 1, 7], ['vitrine', 8, 7], ['vitrine', 1, 10], ['caixas', 9, 10], ['planta', 1, 13], ['barril', 9, 13]],
    npcs: [{ id: 'iris', nome: 'Zoraide', papel: 'loja', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#c98a5e', '#f0f0f4', '#5a6a8a', '#3a3550', { cabeloTipo: 'rabo', roupaTipo: 'avental', avental: '#8a5a3a', oculos: true, acao: 'prateleira' }), fala: 'Zoraide: Tudo o que chega de barco passa pelo meu balcão.' }],
  },
  enfermaria2: {
    nome: 'Enfermaria do Vitral', mapa: 'ilha2', servico: 'enfermaria', piso: 'ladrilho', parede: 'parede_fria', tapete: [5, 5, 1, 9],
    moveis: [['armario', 1, 1], ['cruz', 5, 0], ['armario', 8, 1], ['balcao', 2, 3, 6], ['planta', 1, 3], ['maquina_cura', 8, 3, 2], ['maca', 1, 6], ['maca', 9, 6], ['maca', 9, 9], ['terminal', 1, 10], ['planta', 1, 13], ['planta', 9, 13]],
    npcs: [{ id: 'noe', nome: 'Dr. Elias', papel: 'enfermaria', x: 5.5, y: 2.9, dir: 0, conversa: [5, 4], visual: v('#e9b48a', '#c9ccd6', '#f4f6f8', '#5b6470', { corpo: 'fino', oculos: true, barba: true, roupaTipo: 'jaleco', detalhe: '#2f8fb3', detalhe2: '#c2301f' }), fala: 'Dr. Elias: Criatura cansada de viagem? Deixe comigo.' }],
    usos: [{ id: 'terminal', rotulo: 'Armazém', x: 2, y: 10, alvo: [1, 10], acao: 'armazem' }],
  },
};
