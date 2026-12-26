// O que há nos lugares das plantas (2.0): atalhos, porteiras, tocas, maré, esteiras, sinos, ninhos e achados. Só dados.
// As posições das trilhas, barreiras e clareiras vêm da planta aprovada (content/mapas/), gerada por tools/plantas_jogo.py.
export const TUNEIS = {   // dois pontos ligados; o lumeiro passa nos dois sentidos, se a região do outro lado estiver aberta
  ilha1: [{ id: 'tunel', tipo: 'tunel', nome: 'Túnel da mina', verbo: 'Entrar', pontas: [[103, 80], [103.5, 63.5]] }],
  ilha2: [
    { id: 'jangada1', tipo: 'jangada', nome: 'Jangada', verbo: 'Remar', pontas: [[100, 93], [119, 143]] },
    { id: 'jangada2', tipo: 'jangada', nome: 'Jangada', verbo: 'Remar', pontas: [[166, 60], [138, 145]] },
    { id: 'balsa', tipo: 'jangada', nome: 'Balsa da arena', verbo: 'Remar', pontas: [[127, 126], [130, 143]] },
  ],
};
// Porteiras: fecham o caminho de volta. Só abrem por dentro (na região `lado`) e ficam abertas para sempre naquela conta.
export const PORTEIRAS = {
  ilha1: [{ id: 'cinzas', n: 11, lado: 'vulcao', nome: 'Descida das cinzas' }, { id: 'cachoeira', n: 12, lado: 'pico', nome: 'Trilha da cachoeira' }],
  ilha2: [{ id: 'prancha', n: 11, lado: 'baia', nome: 'Prancha dos náufragos' }],
};
// Maré do Vitral: de tarde a água baixa e os bancos de areia aparecem (o dia do jogo tem 24 minutos). seca: horas do dia do jogo em que dá para pisar.
export const MARE = { mapa: 'ilha2', seca: [11.5, 18], avisa: 0.8, placas: [[78, 229], [91, 134], [206, 209]] };
export const PASSO_SECO = { ilha2: [[208, 215, 5, 5, 'baia']] };   // liga o banco de areia da baía à terra
export const mareBaixa = hora => hora >= MARE.seca[0] && hora < MARE.seca[1];
// Esteiras rolantes do Pátio do Latão: [x, y, largura, altura, direção x]. Empurram quem está em cima.
export const ESTEIRAS = { ilha2: [[176, 97, 14, 2, 1], [176, 101, 14, 2, -1], [176, 105, 14, 2, 1]] };
// Jardim dos Três Sinos: tocar na ordem certa abre um presente, uma vez por conta. A dica está na plaquinha da Casa de Chá.
export const SINOS = { regiao: 'bambuzal', ordem: ['folha', 'lua', 'vento'], sinos: [{ id: 'vento', nome: 'Sino do Vento', x: 23, y: 80 }, { id: 'folha', nome: 'Sino da Folha', x: 27, y: 78 }, { id: 'lua', nome: 'Sino da Lua', x: 31, y: 80 }],
  placa: { x: 58, y: 57, falas: ['"Primeiro a folha cai. Depois a lua sobe. Por último, o vento."'] }, premio: { caixotas: 180, itens: { caixa_arcana: 1, petisco: 3 } } };
// Achados: quarenta cantinhos por ilha com uma coisa pequena, uma vez por conta. O item vem do nível da região.
export const ACHADO = { itens: [['petisco', 1], ['pocao', 1], ['caixa_comum', 1], ['remedio', 1]], bons: [['pocao_grande', 1], ['petisco', 2], ['caixa_comum', 2], ['reanimador', 1]], moedas: nivel => 5 + Math.round(nivel / 5) * 5 };
// Ninhos: três por ilha. Cada um dá um ovo, uma vez por conta (os ovos chocam com vitórias, como os dos bosses).
export const NINHO = { alcance: 5 };
// As arenas dos campeões são pinturas no chão: [x, y] do canto e o lado, em tiles. Pisa-se só no disco (elipse) e no caminho de baixo.
// disco: [centro x, centro y, raio x, raio y] e caminho: [x, y, largura, altura], tudo em tiles do mapa. fora: o que existe em volta. pontes: tábuas por cima da pintura.
export const ARENA = {
  ilha1: { regiao: 'arena', x: 114, y: 13, lado: 28, disco: [128, 27, 8.6, 5.3], caminho: [126, 31, 4, 10], fora: 'nuvem', pontes: [] },
  ilha2: { regiao: 'arena2', x: 114, y: 100, lado: 28, disco: [128, 114, 8.2, 5.4], caminho: [126, 118, 4, 9], fora: 'mar', pontes: [[130, 123, 14, 2]] },
};
