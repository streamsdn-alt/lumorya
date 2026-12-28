// O que cada objeto do mapa vira no desenho (1.25; aqui desde a 0.24.0, porque o motor também precisa saber o que é moita): sempre o mesmo no mesmo lugar.
// objeto do mapa: [desenho, peso]. "região:objeto" vale só naquela região.
export const VARIEDADES = {
  arvore: { arvore: 6, macieira: 2, arvoreta: 2, moita_rosa: 2, pedra_musgo: 1, tronco_oco: 0.6 },
  // Campos Dourados: copas amarelas e alaranjadas, trigo e girassol
  'campo:arvore': { arvore_ouro: 6, arvore_laranja: 3, moita_ouro: 2.4, arvore: 0.6, pedra_clara: 1 }, 'campo:flor': { trigo: 4, flores_ouro: 3, girassois: 1.4, capim: 1 }, 'campo:barreira': { b_musgo: 4, arvore_ouro: 1.4, arvore_laranja: 0.8 },
  // Lago, Floresta e Vulcão com arte própria (0.5.0)
  'lago:arvore': { chorao: 4, arvore_azul: 4, moita_azul: 2, pedra_azul: 1.4 }, 'lago:junco': { juncos_azuis: 4, lirio_azul: 3, conchas: 1.6 }, 'lago:flor': { lirio_azul: 3, conchas: 1, capim: 1 }, 'lago:concha': { conchas: 3, concha: 1, estrela_mar: 1 },
  'bosque:arvore_escura': { arvore_mata: 6, arvore_alta: 4, moita_mata: 2, tronco_mata: 0.8, runa_mata: 0.4, carvalho: 1.4 }, 'bosque:arvore': { arvore_mata: 4, arvore_alta: 4, moita_mata: 2 }, 'bosque:cogumelo': { cogumelo_luz: 2, samambaia_mata: 4, flor_branca: 2.4 }, 'bosque:flor': { flor_branca: 3, samambaia_mata: 2 },
  'vulcao:pedra_quente': { rocha_lava: 4, pedra_carvao: 3, arvore_fogo: 3, arvore_carvao: 2.6, coluna_negra: 1.8, poca_lava: 1.2, vulcaozinho: 0.8 }, 'vulcao:brasa': { capim_brasa: 3.4, flor_brasa: 2, monte_brasa: 1.6, costelas: 0.4 },
  // Ilha do Vitral (0.6.0)
  'vitral:arvore': { arvore_lilas: 5, arvoreta: 1.4, arvore: 1.4 }, 'vitral:flor': { flor_altar: 1, capim: 1.6, flor_azul: 1.4 }, 'cais:arvore': { arvore: 4, arvoreta: 2, moita_rosa: 2, pedra_mar: 0.8 }, 'cais:barreira': { b_musgo: 4, arvore: 1 },
  'canion:cacto': { arvore_ambar: 4, cacto: 2.4, cacto_flor: 1.6, moita_caramelo: 2.6, rocha_canion: 1.8, paredao: 0.7 }, 'canion:tufo_seco': { capim_dourado: 4, tufo_seco: 1 }, 'canion:barreira': { b_arenito: 4, rocha_canion: 1.4, paredao: 1.2, arvore_ambar: 0.6 },
  'pico:pinheiro': { pinheiro_neve: 5, pinheiro_escuro: 3.4, moita_neve: 2, rocha_neve: 1.6, estalagmite: 1.2, tronco_neve: 0.6 }, 'pico:gelo': { flor_neve: 3, gelinhos: 1 }, 'pico:barreira': { b_gelo: 4, pinheiro_neve: 1.6, rocha_neve: 1.2 },
  ...Object.fromEntries(['ruinas', 'ruinas2'].flatMap(r => [[r + ':coluna', { arvore_roxa: 4, arvore_lilas: 3, moita_roxa: 2.6, coluna_quebrada: 1.8, blocos: 1.2, pedra_simbolo: r === 'ruinas2' ? 0.8 : 0.4 }], [r + ':flor', { flor_violeta: 4, capim: 1 }], [r + ':barreira', { b_ruina: 4, arvore_roxa: 1.6, blocos: 1 }]])),
  'fenda:coluna': { arvore_seca: 5, rocha_sombria: 3, cristal_apagado: 1.4, coluna_quebrada: 0.7, estalagmite: 0.6, blocos: 0.5 }, 'fenda:cascalho': { flor_violeta: 2, pedrinhas: 2, seixos: 1, costelas: 0.25 }, 'fenda:barreira': { rocha_sombria: 1 }, 'altar:coluna': { pinheiro_neve: 3, arvore_lilas: 3, moita_neve: 2, rocha_neve: 1, coluna_quebrada: 0.4 }, 'altar:flor': { flor_altar: 3, flor_neve: 2 }, 'altar:barreira': { coluna_branca: 1 },
  arvore_escura: { carvalho: 6, cipreste: 5, salgueiro: 2, toco: 1, tronco_musgo: 1, pedra_escura: 1.2 },
  pedra: { pedra: 6, pico_pedra: 4, minerio: 1.4, vagonete: 0.7, tabuas: 0.7, pedra_redonda: 1 },
  pedra_quente: { pedra_lava: 5, basalto: 4, arvore_queimada: 2.5, vulcaozinho: 1.6, obsidiana: 2, poca_lava: 1.8 },
  pinheiro: { pinheiro: 7, pinheirinho: 3, galhos_neve: 2, cristal_gelo: 1.6, pedra_neve: 1.8, toco_neve: 0.8, boneco_neve: 0.35 },
  coluna: { coluna: 4, coluna_hera: 3, coluna_caida: 1.6, arvore_breu: 3, obelisco: 1.2, gato_pedra: 0.8, tijolos: 1.6, cristal_roxo: 1.8 },
  coqueiro: { coqueiro: 5, coqueirinho: 3, pedra_mar: 0.9, canoa: 0.35 }, 'porto_arca:coqueiro': { coqueiro: 1 },
  mangue: { mangue: 6, manguinho: 4, toco_mangue: 1.4 }, bambu: { bambu: 7, bambuzinho: 4, lanterna_pedra: 0.5, pedra_redonda: 0.9 },
  cacto: { cacto: 5, cactos: 3, arenito: 2.4 }, arbusto: { arbusto: 5, pedra_redonda: 1, arvoreta: 1.4 }, sucata: { sucata: 5, pneus: 3 }, destroco: { pedra_mar: 4, barril: 1.4, caixas: 1.2, ancora: 1.4, b_recife: 1.6 },
  // 2.0: a barreira de cada bioma (um bloco cobre dois tiles), a muralha da Cidade e as pedras do mar
  barreira: { b_musgo: 6, arvore: 0.9 }, 'bosque:barreira': { b_musgo: 4, arvore_mata: 1.6, arvore_alta: 1 }, 'lago:barreira': { b_musgo: 5, arvore_azul: 1, chorao: 0.8 }, 'pedreira:barreira': { b_granito: 6, pico_pedra: 0.6 }, 'vulcao:barreira': { b_basalto: 5, coluna_negra: 0.8 }, 'arena:barreira': { b_granito: 1 },
  'praia:barreira': { b_arenito: 1 }, 'mangue:barreira': { b_raizes: 5, mangue: 1 }, 'bambuzal:barreira': { b_musgo: 3, bambu: 2 }, 'dunas:barreira': { b_arenito: 1 }, 'turbinas:barreira': { b_musgo: 1 }, 'sucata:barreira': { b_sucata: 5, pneus: 0.6 }, 'baia:barreira': { b_recife: 1 },
  muralha: { bloco: 1 }, recifes: { b_recife: 3, recife_mar: 2, pedra_mar: 1 },
  // no chão, dá para pisar
  flor: { flor_rosa: 3, flor_azul: 3, capim: 2 }, cogumelo: { cogumelo: 2, cogumelos: 2, samambaia: 4 }, junco: { taboa: 4, lirio: 2, capim: 2, seixos: 1 }, 'mangue:junco': { taboa: 3, lirio: 4, capim: 1 },
  cascalho: { pedrinhas: 3, seixos: 2 }, brasa: { brasas: 4, flor_fogo: 2.4, costelas: 0.8 }, gelo: { gelinhos: 1 }, cristal: { cristalzinho: 1 }, concha: { concha: 3, estrela_mar: 1.6, coral: 0.8 }, broto: { broto: 3, lirio: 1, capim: 2 },
  tufo_seco: { tufo_seco: 4, seixos: 0.8 }, flor_amarela: { flor_amarela: 4, capim: 1.5 }, parafuso: { engrenagem: 1 }, coral: { coral: 3, estrela_mar: 1.4, concha: 1.4 },
};
// 0.24.0: por dentro destas dá para passar. Elas balançam e seguram um pouco o passo: quanto sobra da velocidade
export const MACIAS = /^(moita_|arbusto$|flor_|flores_|capim|trigo|girassois|samambaia|taboa|lirio|juncos|tufo_seco|broto|cogumelo)/;
export const PASSO_NAS_PLANTAS = { moita: 0.6, flor: 0.78, capim: 0.88 };
