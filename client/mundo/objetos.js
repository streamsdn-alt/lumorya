// O que nasce no chão de cada bioma (1.25): o mapa diz só "aqui há uma árvore"; o desenho escolhe qual, sempre a mesma no mesmo lugar.
// Os desenhos vêm de cenario-dados.js (gerados e recortados por tools/repaginada/cenario.py); o movimento e os efeitos são feitos aqui, na hora.
import { arte } from './arte.js';
export { qualDesenho } from '../../engine/mundo.js';

// quanto o vento mexe (pontos da tela no alto do desenho) · o que corre · o efeito solto por cima (ambiente.js)
const VENTO = { arvore_ambar: 2, moita_caramelo: 1, capim_dourado: 2, pinheiro_neve: 1.4, pinheiro_escuro: 1.4, moita_neve: 0.8, arvore_roxa: 2, arvore_lilas: 2, moita_roxa: 1, moita_vitral: 1, flor_violeta: 1.2, flor_altar: 1, arvore_seca: 1, chorao: 3, arvore_azul: 2, moita_azul: 1, juncos_azuis: 2, lirio_azul: 1.4, arvore_mata: 2, arvore_alta: 2, moita_mata: 1, samambaia_mata: 1.4, flor_branca: 1.2, arvore_fogo: 2, capim_brasa: 1.6, flor_brasa: 1.4, arvore_ouro: 2, arvore_laranja: 2, moita_ouro: 1, trigo: 2, girassois: 1.4, flores_ouro: 1.2, arvore: 2, macieira: 2, arvoreta: 2, carvalho: 2, salgueiro: 3, cipreste: 2, pinheiro: 1.4, pinheirinho: 1, coqueiro: 4, coqueirinho: 3, mangue: 2, manguinho: 2, bambu: 3, bambuzinho: 3, taboa: 2, lirio: 2, capim: 2, flor_rosa: 1.4, flor_azul: 1.4, flor_amarela: 1.2, tufo_seco: 2, samambaia: 1.4, moita_rosa: 1, arbusto: 1, flor_fogo: 2, galhos_neve: 1, arvore_breu: 1 };
const CORRE = { pedra_lava: 'lava', basalto: 'lava', vulcaozinho: 'lava', poca_lava: 'lava', brasas: 'lava' };
export const EFEITO = { cristal_ambar: 'brilho', cristal_boreal: 'brilho', cristal_violeta: 'brilho', estalagmite: 'brilho', pedra_simbolo: 'brilho', arvore_lilas: 'folhas', arvore_ambar: 'folhas', cristal_pedestal: 'brilho', cogumelo_luz: 'brilho', cristal_mata: 'brilho', cristal_lago: 'brilho', cristal_fogo: 'brilho', arvore_mata: 'folhas', chorao: 'folhas', arvore_fogo: 'fagulhas', rocha_lava: 'fagulhas', flor_brasa: 'fagulhas', monte_brasa: 'fagulhas', vulcaozinho: 'cratera', poca_lava: 'bolhas', brasas: 'fagulhas', flor_fogo: 'fagulhas', pedra_lava: 'fagulhas', cristal_gelo: 'brilho', gelinhos: 'brilho', cristal_roxo: 'brilho', cristalzinho: 'brilho', minerio: 'brilho', obsidiana: 'brilho', carvalho: 'folhas', arvore_ouro: 'folhas', arvore_laranja: 'folhas', cristal_ouro: 'brilho', arvore: 'folhas', macieira: 'folhas', salgueiro: 'folhas', lanterna_pedra: 'vagalume' };
export const DESENHO = nome => arte(nome, { corre: CORRE[nome], vento: VENTO[nome] || 0 });
export const FIXOS = new Set(['bloco']);   // sem o desencontro de lado: a muralha é uma linha só
// o quadro de agora: a lava corre, a copa pende com uma onda de vento que atravessa o mapa
export function quadroDe(nome, x, y, tempo) {
  const q = DESENHO(nome); if (q.length === 1) return q[0]; if (CORRE[nome]) return q[Math.floor(tempo * 5 + x * 3) % q.length];
  const v = Math.sin(tempo * 1.3 - x * 0.45 - y * 0.2) + Math.sin(tempo * 0.5 + x * 0.13) * 0.5; return q[v > 0.75 ? 2 : v < -0.75 ? 0 : 1];
}
