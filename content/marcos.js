// Os marcos de cada bioma (1.25; 2.0: no máximo do tamanho de uma casa, uns cinco tiles). O lugar vem da planta (content/mapas/);
// aqui ficam o tamanho da base que bloqueia, em tiles, e as peças grandes que a planta espalha pelos lugares.
export const BASE = {
  g_vulcao: [5, 3], g_mina: [5, 3], g_cachoeira: [5, 3], g_monte: [5, 3], g_gelo: [5, 3], g_templo: [5, 2], g_cogumelos: [3, 2], g_mangue: [4, 2], g_santuario: [4, 2], g_arco: [5, 2], g_ferro: [4, 2], g_nau: [4, 2],
  casinha: [4, 2], palafita: [3, 2], tenda: [2, 1], tenda_vermelha: [2, 1], banca: [3, 1], mesinha: [2, 1], carroca: [2, 1], canoa: [2, 1], x_maquina: [2, 1], coluna_caida: [2, 1],
};
// Marcos que não estão na planta: enchem os biomas que eram vazios.
export const EXTRAS = {
  ilha1: [['g_carvalho', 138, 196], ['g_carvalho', 40, 146], ['g_gelo', 184, 74], ['g_templo', 62, 38]],
  ilha2: [['g_ferro', 176, 122], ['g_nau', 196, 168], ['g_arco', 110, 56], ['g_santuario', 40, 62]],
};
