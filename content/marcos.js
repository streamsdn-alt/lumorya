// Os marcos de cada bioma. O lugar vem da planta (content/mapas/); aqui ficam o tamanho da base que bloqueia, em tiles, e as peças grandes.
export const BASE = {
  g_vulcao: [5, 3], g_lava: [5, 3], g_carvalho: [4, 2], g_mina: [5, 3], g_monte: [5, 3], g_monte_breu: [5, 3], g_arco_breu: [5, 2], g_gelo: [5, 3], g_templo: [5, 2], g_templo_breu: [5, 2], g_cogumelos: [3, 2], g_mangue: [4, 2], g_santuario: [4, 2], g_arco: [5, 2], g_ferro: [4, 2], g_nau: [4, 2],
  casa_copa: [4, 2], casa_palafita: [4, 2], barraca_pesca: [4, 2], forja: [4, 3], bigorna: [2, 1], braseiro: [1, 1], varal_peixe: [2, 1], rede_pesca: [2, 1], canoa_azul: [2, 1], escada_corda: [2, 1], tear: [2, 1], cristal_mata: [1, 1], cristal_lago: [1, 1], cristal_fogo: [1, 1], poste_lago: [1, 1],
  casona: [5, 3], cristal_ambar: [1, 1], cristal_boreal: [1, 1], cristal_violeta: [1, 1], cristal_apagado: [1, 1], arco_ruina: [3, 1], altar_celeste: [7, 3], trono_partido: [5, 2], esqueleto: [10, 2], cristal_pedestal: [2, 1], estatua: [2, 1], estante_livro: [2, 1], trono: [2, 1], obelisco: [1, 1], costelas: [2, 1], caveira: [3, 1], coluna_branca: [1, 1], barraca_vitral: [4, 2], parede_vitral: [3, 1], pote: [1, 1],
  moinho: [4, 2], arvore_oca: [4, 2], barco_abrigo: [4, 2], chamine: [4, 3], arco_ambar: [6, 2], observatorio: [4, 2], relogio_sol: [4, 3], torre_afundada: [5, 2],
  ru_arco: [2, 1], ru_vitral: [2, 1], ru_rosacea: [3, 1], ru_muro: [3, 1], ru_coluna: [1, 1], ru_meia: [1, 1], ru_caida: [3, 1], ru_blocos: [2, 1], fonte_vitral: [2, 1], laguinho: [2, 1], costado: [2, 1], caixas: [1, 1], tabuas: [2, 1], tronco_oco: [2, 1], rachadura: [2, 1], fogueira: [1, 1], atril: [1, 1], globo: [1, 1], telescopio: [1, 1],
  casinha: [4, 2], banco: [3, 1], palafita: [3, 2], tenda: [2, 1], tenda_vermelha: [2, 1], banca: [3, 1], mesinha: [2, 1], carroca: [2, 1], canoa: [2, 1], x_maquina: [2, 1], coluna_caida: [2, 1],
};
// As vilas fora da cidade (0.5.0): cada casa tem uma função, usada na porta. Na planta aprovada elas eram só um desenho no lugar.
// serviço: 'loja' vende e compra, 'oficina' melhora a Lumbra
export const SERVICO_DE = { 'ilha1:barraca_pesca': ['loja', 'Barraca do Lago'], 'ilha1:forja': ['oficina', 'Forja dos Antigos'], 'ilha2:tenda_vermelha': ['loja', 'Tenda do Cântaro'], 'ilha2:barraca_vitral': ['loja', 'Barraca do Véu'] };
export const FORA = new Set(['palafita', 'casinha', 'casa_copa', 'casa_palafita', 'casona']);   // 0.10.0: as casinhas de descanso saíram; no lugar delas há prismas de energia
// 0.10.0: marcos que abrem uma sala: [sala, nome, quanto a porta fica à direita do meio da base, em tiles]
export const PORTA_DE = { torre_afundada: ['torre', 'Torre Afundada', -0.35] };
// 0.25.0: quanto fica sem mato nem pedra solta em volta das peças grandes: [esquerda, atrás, direita, frente], em tiles
export const ESPACO = { altar_celeste: [6, 6, 6, 6], trono_partido: [6, 4, 7, 9], esqueleto: [1, 5, 1, 3] };
export const EXTRAS = { ilha1: [
  ['moinho', 218, 156], ['relogio_sol', 274, 163], ['arvore_oca', 128, 62], ['barco_abrigo', 172, 262], ['chamine', 28, 116],
  ['tear', 111, 40], ['cesto_fruta', 97, 43], ['escada_corda', 114, 43], ['cristal_mata', 155, 40], ['cristal_mata', 165, 44],
  ['barraca_pesca', 215, 233], ['varal_peixe', 206, 233], ['cesto_peixe', 210, 235], ['rede_pesca', 220, 236], ['poste_lago', 204, 226], ['poste_lago', 213, 227], ['canoa_azul', 226, 206], ['rede_pesca', 237, 210], ['cristal_lago', 115, 240], ['cristal_lago', 168, 262],
  ['forja', 42, 173], ['bigorna', 47, 176], ['braseiro', 38, 176], ['braseiro', 53, 172], ['cristal_fogo', 57, 175], ['cristal_fogo', 30, 144], ['cristal_fogo', 44, 146],
], ilha2: [
  ['torre_afundada', 112, 256], ['costado', 91, 257], ['tabuas', 100, 260], ['caixas', 92, 261], ['barril_porto', 101, 256], ['arco_ambar', 76, 140], ['observatorio', 150, 52],
  // Cânion: potes da olaria, cristais âmbar e a tenda do Cântaro
  ['pote', 30, 214], ['pote', 31, 217], ['pote', 40, 214], ['pote', 20, 119], ['pote', 28, 114], ['cristal_ambar', 30, 106], ['cristal_ambar', 39, 107], ['cristal_ambar', 58, 206], ['cristal_ambar', 70, 209], ['cristal_ambar', 24, 157], ['caveira', 56, 228], ['cristal_ambar', 45, 170],
  // Pico: cristais e bonecos em volta do Mosteiro
  ['cristal_boreal', 156, 59], ['cristal_boreal', 168, 59], ['boneco_neve', 105, 45], ['boneco_neve', 93, 44], ['cristal_boreal', 142, 145], ['cristal_boreal', 154, 150], ['cristal_boreal', 226, 45], ['cristal_boreal', 218, 38], ['estalagmite', 151, 100],
  // Ruínas: arcos, cristais, a barraca do Véu e o mercado de rua
  ['arco_ruina', 206, 106], ['cristal_violeta', 268, 110], ['cristal_violeta', 280, 108], ['parede_vitral', 298, 137], ['estante_livro', 297, 131], ['pedra_simbolo', 210, 137], ['pedra_simbolo', 199, 137], ['arco_ruina', 228, 180], ['cristal_violeta', 184, 243], ['cristal_violeta', 196, 243], ['barraca_vitral', 210, 214], ['pedra_simbolo', 256, 209], ['pedra_simbolo', 268, 209], ['cristal_violeta', 172, 215],
], fenda: [
  // Porto Quebrado: o barco que não voltou
  ['g_nau', 64, 182], ['tabuas', 93, 176], ['caixas', 90, 178], ['costado', 91, 181],
  // Vale das Costelas: um bicho enorme que se deitou ao lado da trilha e virou parte do vale
  ['esqueleto', 52, 140], ['fogueira', 56, 156],
  // Bosque Seco: a lanterna de pedra que alguém deixou acesa
  ['lanterna_pedra', 112, 154], ['tronco_oco', 126, 153], ['gato_pedra', 104, 158], ['pedra_simbolo', 134, 170],
  // Jardim Apagado: só um cristal ainda tem luz
  ['cristal_violeta', 184, 150], ['cristal_apagado', 178, 147], ['cristal_apagado', 188, 146], ['cristal_apagado', 191, 153], ['cristal_apagado', 175, 154], ['laguinho', 194, 160], ['estalagmite', 170, 148],
  // Olho da Fenda: o santuário na ilhota
  ['g_santuario', 125, 96], ['pedra_simbolo', 118, 102], ['pedra_simbolo', 133, 102],
  // Escadaria Caída
  ['ru_arco', 46, 54], ['ru_meia', 41, 60], ['ru_caida', 58, 53], ['ru_blocos', 60, 66], ['ru_coluna', 52, 50], ['estatua', 38, 68],
  // Biblioteca sem Teto
  ['ru_rosacea', 124, 28], ['ru_vitral', 117, 29], ['ru_muro', 132, 29], ['estante_livro', 114, 36], ['estante_livro', 134, 37], ['atril', 128, 34], ['globo', 118, 38],
  // Trono Partido
  ['trono_partido', 198, 43], ['braseiro', 193, 45], ['braseiro', 203, 45], ['estatua', 190, 52], ['obelisco', 208, 52],
  // pelo caminho
  ['g_templo_breu', 224, 86], ['arco_ruina', 212, 112], ['g_arco_breu', 28, 84], ['caveira', 146, 180], ['g_monte_breu', 86, 70], ['tenda', 146, 128], ['fogueira', 150, 131], ['rachadura', 214, 142],
], altar: [
  // o disco no meio e uma luz em cada raio do chão
  ['altar_celeste', 56, 47], ['pf_dourada', 56, 35.4], ['pf_ambar', 67, 40.4], ['pf_rubra', 69.8, 50.8], ['pf_violeta', 62.1, 59.2], ['pf_anil', 49.9, 59.2], ['pf_boreal', 42.2, 50.8], ['pf_verdante', 45, 40.4],
  // a oeste, a casa de quem olha a lua; a leste, o vitral que ficou em pé
  ['observatorio', 31, 20], ['telescopio', 36, 24], ['ru_vitral', 78, 19], ['ru_coluna', 73, 20], ['ru_caida', 84, 23], ['fonte_vitral', 92, 44], ['laguinho', 21, 47], ['estatua', 56, 20], ['relogio_sol', 86, 66],
] };
