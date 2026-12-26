// O que há nos lugares das plantas: atalhos, porteiras, maré, esteiras, sinos, ninhos e achados. Só dados. Na ilha 1 do piloto, só achados e ninhos.
export const TUNEIS = {}, PORTEIRAS = {}, PASSO_SECO = {}, ESTEIRAS = {}, ARENA = {};
export const MARE = { mapa: null, seca: [11.5, 18], avisa: 0.8, placas: [] };
export const mareBaixa = hora => hora >= MARE.seca[0] && hora < MARE.seca[1];
export const SINOS = { regiao: null, ordem: [], sinos: [], placa: null, premio: { caixotas: 0, itens: {} } };
// Achados: cantinhos do mapa com uma coisa pequena, uma vez por conta.
export const ACHADO = { itens: [['petisco', 1], ['pocao', 1], ['caixa_comum', 1], ['fragmento', 1]], bons: [['pocao_grande', 1], ['petisco', 2], ['caixa_comum', 2], ['fragmento', 2]], moedas: nivel => 2 + Math.round(nivel / 2) };
// além dos cantinhos da planta: quem nada, voa ou anda até um lugar sem baú também acha alguma coisa. A lista só cresce no fim (o id vem da ordem).
export const ACHADOS_EXTRAS = { ilha1: [[274, 163], [250, 103], [106, 41], [188, 57], [208, 229], [104, 235], [234, 211], [46, 143], [108, 131]] };
export const NINHO = { alcance: 5 };   // cada ninho dá um ovo, uma vez por conta (choca com vitórias)
