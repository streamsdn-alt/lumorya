// Os marcos de cada bioma. O lugar vem da planta (content/mapas/); aqui ficam o tamanho da base que bloqueia, em tiles, e as peças grandes.
export const BASE = {
  g_vulcao: [5, 3], g_lava: [5, 3], g_carvalho: [4, 2], g_mina: [5, 3], g_cachoeira: [5, 3], g_monte: [5, 3], g_gelo: [5, 3], g_templo: [5, 2], g_cogumelos: [3, 2], g_mangue: [4, 2], g_santuario: [4, 2], g_arco: [5, 2], g_ferro: [4, 2], g_nau: [4, 2],
  casa_copa: [4, 2], casa_palafita: [4, 2], barraca_pesca: [4, 2], forja: [4, 3], bigorna: [2, 1], braseiro: [1, 1], varal_peixe: [2, 1], rede_pesca: [2, 1], canoa_azul: [2, 1], escada_corda: [2, 1], tear: [2, 1], cristal_mata: [1, 1], cristal_lago: [1, 1], cristal_fogo: [1, 1], poste_lago: [1, 1],
  casinha: [4, 2], palafita: [3, 2], tenda: [2, 1], tenda_vermelha: [2, 1], banca: [3, 1], mesinha: [2, 1], carroca: [2, 1], canoa: [2, 1], x_maquina: [2, 1], coluna_caida: [2, 1],
};
// As vilas fora da cidade (0.5.0): cada casa tem uma função, usada na porta. Na planta aprovada elas eram só um desenho no lugar.
// serviço: 'descanso' cura o time, 'loja' vende e compra, 'oficina' melhora a Lumbra
export const SERVICO_DE = { casinha: ['descanso', 'Casa do Pomar'], casa_copa: ['descanso', 'Casa da Copa'], casa_palafita: ['descanso', 'Palafita de Descanso'], barraca_pesca: ['loja', 'Barraca do Lago'], forja: ['oficina', 'Forja dos Antigos'] };
export const FORA = new Set(['palafita']);   // peças da planta trocadas pelas de EXTRAS
export const EXTRAS = { ilha1: [
  ['casa_copa', 101, 41], ['tear', 111, 40], ['cesto_fruta', 97, 43], ['escada_corda', 114, 43], ['cristal_mata', 155, 40], ['cristal_mata', 165, 44],
  ['casa_palafita', 200, 231], ['barraca_pesca', 215, 233], ['varal_peixe', 206, 233], ['cesto_peixe', 210, 235], ['rede_pesca', 220, 236], ['poste_lago', 204, 226], ['poste_lago', 213, 227], ['canoa_azul', 230, 213], ['rede_pesca', 237, 210], ['cristal_lago', 115, 240], ['cristal_lago', 168, 262],
  ['forja', 42, 173], ['bigorna', 47, 176], ['braseiro', 38, 176], ['braseiro', 53, 172], ['cristal_fogo', 57, 175], ['cristal_fogo', 30, 144], ['cristal_fogo', 44, 146],
] };
