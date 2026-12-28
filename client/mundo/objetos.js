// O que nasce no chão de cada bioma (1.25): o mapa diz só "aqui há uma árvore"; o desenho escolhe qual, sempre a mesma no mesmo lugar.
// Os desenhos vêm de cenario-dados.js (gerados e recortados por tools/repaginada/cenario.py); o movimento e os efeitos são feitos aqui, na hora.
import { arte } from './arte.js';
import { hash2 } from '../../engine/mundo.js';

// objeto do mapa: [desenho, peso]. "região:objeto" vale só naquela região.
export const VARIEDADES = {
  arvore: { arvore: 6, macieira: 2, arvoreta: 2, moita_rosa: 2, pedra_musgo: 1, tronco_oco: 0.6 },
  // Campos Dourados: copas amarelas e alaranjadas, trigo e girassol
  'campo:arvore': { arvore_ouro: 6, arvore_laranja: 3, moita_ouro: 2.4, arvore: 0.6, pedra_clara: 1 }, 'campo:flor': { trigo: 4, flores_ouro: 3, girassois: 1.4, capim: 1 }, 'campo:barreira': { b_musgo: 3, moita_ouro: 1.6, arvore_ouro: 1.4, arvore_laranja: 0.8 },
  // Lago, Floresta e Vulcão com arte própria (0.5.0)
  'lago:arvore': { chorao: 4, arvore_azul: 4, moita_azul: 2, pedra_azul: 1.4 }, 'lago:junco': { juncos_azuis: 4, lirio_azul: 3, conchas: 1.6 }, 'lago:flor': { lirio_azul: 3, conchas: 1, capim: 1 }, 'lago:concha': { conchas: 3, concha: 1, estrela_mar: 1 },
  'bosque:arvore_escura': { arvore_mata: 6, arvore_alta: 4, moita_mata: 2, tronco_mata: 0.8, runa_mata: 0.4, carvalho: 1.4 }, 'bosque:arvore': { arvore_mata: 4, arvore_alta: 4, moita_mata: 2 }, 'bosque:cogumelo': { cogumelo_luz: 2, samambaia_mata: 4, flor_branca: 2.4 }, 'bosque:flor': { flor_branca: 3, samambaia_mata: 2 },
  'vulcao:pedra_quente': { rocha_lava: 4, pedra_carvao: 3, arvore_fogo: 3, arvore_carvao: 2.6, coluna_negra: 1.8, poca_lava: 1.2, vulcaozinho: 0.8 }, 'vulcao:brasa': { capim_brasa: 3.4, flor_brasa: 2, monte_brasa: 1.6, costelas: 0.4 },
  // Ilha do Vitral (0.6.0)
  'vitral:arvore': { arvore_lilas: 5, arvoreta: 1.4, arvore: 1.4 }, 'vitral:flor': { flor_altar: 1, capim: 1.6, flor_azul: 1.4 }, 'cais:arvore': { arvore: 4, arvoreta: 2, moita_rosa: 2, pedra_mar: 0.8 }, 'cais:barreira': { b_musgo: 3, moita_rosa: 1.4, arvore: 1 },
  'canion:cacto': { arvore_ambar: 4, cacto: 2.4, cacto_flor: 1.6, moita_caramelo: 2.6, rocha_canion: 1.8, paredao: 0.7 }, 'canion:tufo_seco': { capim_dourado: 4, tufo_seco: 1 }, 'canion:barreira': { b_arenito: 4, rocha_canion: 1.4, paredao: 1.2, arvore_ambar: 0.6 },
  'pico:pinheiro': { pinheiro_neve: 5, pinheiro_escuro: 3.4, moita_neve: 2, rocha_neve: 1.6, estalagmite: 1.2, tronco_neve: 0.6 }, 'pico:gelo': { flor_neve: 3, gelinhos: 1 }, 'pico:barreira': { b_gelo: 4, pinheiro_neve: 1.6, rocha_neve: 1.2 },
  ...Object.fromEntries(['ruinas', 'ruinas2'].flatMap(r => [[r + ':coluna', { arvore_roxa: 4, arvore_lilas: 3, moita_roxa: 2.6, coluna_quebrada: 1.8, blocos: 1.2, pedra_simbolo: r === 'ruinas2' ? 0.8 : 0.4 }], [r + ':flor', { flor_violeta: 4, capim: 1 }], [r + ':barreira', { b_ruina: 4, arvore_roxa: 1.6, blocos: 1 }]])),
  'fenda:coluna': { rocha_sombria: 4, arvore_seca: 3, cristal_apagado: 1.4 }, 'fenda:cascalho': { pedrinhas: 2, seixos: 1 }, 'fenda:barreira': { rocha_sombria: 1 }, 'altar:coluna': { coluna_branca: 1 }, 'altar:flor': { flor_altar: 1 }, 'altar:barreira': { coluna_branca: 1 },
  arvore_escura: { carvalho: 6, cipreste: 5, salgueiro: 2, toco: 1, tronco_musgo: 1, pedra_escura: 1.2 },
  pedra: { pedra: 6, pico_pedra: 4, minerio: 1.4, vagonete: 0.7, tabuas: 0.7, pedra_redonda: 1 },
  pedra_quente: { pedra_lava: 5, basalto: 4, arvore_queimada: 2.5, vulcaozinho: 1.6, obsidiana: 2, poca_lava: 1.8 },
  pinheiro: { pinheiro: 7, pinheirinho: 3, galhos_neve: 2, cristal_gelo: 1.6, pedra_neve: 1.8, toco_neve: 0.8, boneco_neve: 0.35 },
  coluna: { coluna: 4, coluna_hera: 3, coluna_caida: 1.6, arvore_breu: 3, obelisco: 1.2, gato_pedra: 0.8, tijolos: 1.6, cristal_roxo: 1.8 },
  coqueiro: { coqueiro: 5, coqueirinho: 3, pedra_mar: 0.9, canoa: 0.35 }, 'porto_arca:coqueiro': { coqueiro: 1 },
  mangue: { mangue: 6, manguinho: 4, toco_mangue: 1.4 }, bambu: { bambu: 7, bambuzinho: 4, lanterna_pedra: 0.5, pedra_redonda: 0.9 },
  cacto: { cacto: 5, cactos: 3, arenito: 2.4 }, arbusto: { arbusto: 5, pedra_redonda: 1, arvoreta: 1.4 }, sucata: { sucata: 5, pneus: 3 }, destroco: { pedra_mar: 4, barril: 1.4, caixas: 1.2, ancora: 1.4, b_recife: 1.6 },
  // 2.0: a barreira de cada bioma (um bloco cobre dois tiles), a muralha da Cidade e as pedras do mar
  barreira: { b_musgo: 6, moita_rosa: 0.6, arvore: 0.9 }, 'bosque:barreira': { b_musgo: 4, arvore_mata: 1.6, arvore_alta: 1 }, 'lago:barreira': { b_musgo: 4, moita_azul: 1.6, arvore_azul: 1, chorao: 0.8 }, 'pedreira:barreira': { b_granito: 6, pico_pedra: 0.6 }, 'vulcao:barreira': { b_basalto: 5, coluna_negra: 0.8 }, 'arena:barreira': { b_granito: 1 },
  'praia:barreira': { b_arenito: 1 }, 'mangue:barreira': { b_raizes: 5, mangue: 1 }, 'bambuzal:barreira': { b_musgo: 3, bambu: 2 }, 'dunas:barreira': { b_arenito: 1 }, 'turbinas:barreira': { b_musgo: 5, arbusto: 1 }, 'sucata:barreira': { b_sucata: 5, pneus: 0.6 }, 'baia:barreira': { b_recife: 1 },
  muralha: { bloco: 1 }, recifes: { b_recife: 3, recife_mar: 2, pedra_mar: 1 },
  // no chão, dá para pisar
  flor: { flor_rosa: 3, flor_azul: 3, capim: 2 }, cogumelo: { cogumelo: 2, cogumelos: 2, samambaia: 4 }, junco: { taboa: 4, lirio: 2, capim: 2, seixos: 1 }, 'mangue:junco': { taboa: 3, lirio: 4, capim: 1 },
  cascalho: { pedrinhas: 3, seixos: 2 }, brasa: { brasas: 4, flor_fogo: 2.4, costelas: 0.8 }, gelo: { gelinhos: 1 }, cristal: { cristalzinho: 1 }, concha: { concha: 3, estrela_mar: 1.6, coral: 0.8 }, broto: { broto: 3, lirio: 1, capim: 2 },
  tufo_seco: { tufo_seco: 4, seixos: 0.8 }, flor_amarela: { flor_amarela: 4, capim: 1.5 }, parafuso: { engrenagem: 1 }, coral: { coral: 3, estrela_mar: 1.4, concha: 1.4 },
};
// quanto o vento mexe (pontos da tela no alto do desenho) · o que corre · o efeito solto por cima (ambiente.js)
const VENTO = { arvore_ambar: 2, moita_caramelo: 1, capim_dourado: 2, pinheiro_neve: 1.4, pinheiro_escuro: 1.4, moita_neve: 0.8, arvore_roxa: 2, arvore_lilas: 2, moita_roxa: 1, moita_vitral: 1, flor_violeta: 1.2, flor_altar: 1, arvore_seca: 1, chorao: 3, arvore_azul: 2, moita_azul: 1, juncos_azuis: 2, lirio_azul: 1.4, arvore_mata: 2, arvore_alta: 2, moita_mata: 1, samambaia_mata: 1.4, flor_branca: 1.2, arvore_fogo: 2, capim_brasa: 1.6, flor_brasa: 1.4, arvore_ouro: 2, arvore_laranja: 2, moita_ouro: 1, trigo: 2, girassois: 1.4, flores_ouro: 1.2, arvore: 2, macieira: 2, arvoreta: 2, carvalho: 2, salgueiro: 3, cipreste: 2, pinheiro: 1.4, pinheirinho: 1, coqueiro: 4, coqueirinho: 3, mangue: 2, manguinho: 2, bambu: 3, bambuzinho: 3, taboa: 2, lirio: 2, capim: 2, flor_rosa: 1.4, flor_azul: 1.4, flor_amarela: 1.2, tufo_seco: 2, samambaia: 1.4, moita_rosa: 1, arbusto: 1, flor_fogo: 2, galhos_neve: 1, arvore_breu: 1 };
const CORRE = { pedra_lava: 'lava', basalto: 'lava', vulcaozinho: 'lava', poca_lava: 'lava', brasas: 'lava' };
export const EFEITO = { cristal_ambar: 'brilho', cristal_boreal: 'brilho', cristal_violeta: 'brilho', estalagmite: 'brilho', pedra_simbolo: 'brilho', arvore_lilas: 'folhas', arvore_ambar: 'folhas', cristal_pedestal: 'brilho', cogumelo_luz: 'brilho', cristal_mata: 'brilho', cristal_lago: 'brilho', cristal_fogo: 'brilho', arvore_mata: 'folhas', chorao: 'folhas', arvore_fogo: 'fagulhas', rocha_lava: 'fagulhas', flor_brasa: 'fagulhas', monte_brasa: 'fagulhas', vulcaozinho: 'cratera', poca_lava: 'bolhas', brasas: 'fagulhas', flor_fogo: 'fagulhas', pedra_lava: 'fagulhas', cristal_gelo: 'brilho', gelinhos: 'brilho', cristal_roxo: 'brilho', cristalzinho: 'brilho', minerio: 'brilho', obsidiana: 'brilho', carvalho: 'folhas', arvore_ouro: 'folhas', arvore_laranja: 'folhas', cristal_ouro: 'brilho', arvore: 'folhas', macieira: 'folhas', salgueiro: 'folhas', lanterna_pedra: 'vagalume' };
export const DESENHO = nome => arte(nome, { corre: CORRE[nome], vento: VENTO[nome] || 0 });
export const FIXOS = new Set(['bloco']);   // sem o desencontro de lado: a muralha é uma linha só
const TABELA = {}; for (const k in VARIEDADES) { const e = Object.entries(VARIEDADES[k]), t = e.reduce((a, [, p]) => a + p, 0); let s = 0; TABELA[k] = e.map(([n, p]) => [n, s += p / t]); }
export function qualDesenho(obj, x, y, regiao) { const t = TABELA[regiao + ':' + obj] || TABELA[obj], r = hash2(x, y, 77); for (const [n, a] of t) if (r < a) return n; return t[t.length - 1][0]; }
// o quadro de agora: a lava corre, a copa pende com uma onda de vento que atravessa o mapa
export function quadroDe(nome, x, y, tempo) {
  const q = DESENHO(nome); if (q.length === 1) return q[0]; if (CORRE[nome]) return q[Math.floor(tempo * 5 + x * 3) % q.length];
  const v = Math.sin(tempo * 1.3 - x * 0.45 - y * 0.2) + Math.sin(tempo * 0.5 + x * 0.13) * 0.5; return q[v > 0.75 ? 2 : v < -0.75 ? 0 : 1];
}
