// As criaturas do Lumorya. Tudo sai de content/dados.js (gerado por tools/dados.mjs); aqui ficam só os textos do luminário.
// base = [vida, ataque, defesa, velocidade] na Luz Plena; a fase da forma tira a parte dela (content/regras.js, FASES).
import { CRIATURAS } from './dados.js';
import { INICIAIS } from './regras.js';
export const RARIDADE = { centelha: 'comum', lampejo: 'incomum', brilho: 'raro', fulgor: 'epico', esplendor: 'lendario' };   // o nome antigo da raridade é a chave interna
const JEITO = {
  quibo: 'Teimoso; quando se anima, a rachadura do peito acende.', mulbi: 'Calmo e grudento: não larga de quem gosta.', lelumo: 'Dorminhoco. Boceja luz e acorda de repente.', nubru: 'Fofo e paciente; o musgo cresce onde ele senta.', fliku: 'Vaidoso; gira para mostrar os flocos.', plibo: 'Brincalhão; bebe qualquer poça que encontra.', ezuvi: 'Tímido; esconde o rosto no capuz e observa.',
  zefiko: 'Corre em linha reta e só depois pensa.', mofru: 'Come, cresce e rola. Nessa ordem.', trizo: 'As escamas tilintam quando ele está contente.', ogalu: 'Canta para o sol nascer e enche o papo de luz.', vizu: 'Curioso; copia a cor de quem chega perto.', orek: 'Anda de peito estufado, como se fosse dono do campo.', hesvi: 'Só aparece ao meio-dia, junto com a própria sombra.', dalquo: 'Sobe até sumir e desce como um raio.', auken: 'Pesado e sério; guarda um sol na garganta.', sorvhael: 'Dizem que o primeiro amanhecer saiu das asas dele.',
};
const frase = t => t[0].toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.');
export const ESPECIES = Object.fromEntries(CRIATURAS.map(c => [c.id, {
  el: c.luz, esp: c.perfil[0].toUpperCase() + c.perfil.slice(1), raridade: RARIDADE[c.raridade], montaria: c.montaria, personalidade: JEITO[c.id],
  habitat: c.luz === 'dourada' ? c.raridade === 'esplendor' ? 'Céu dos Campos Dourados, poucos minutos por dia' : 'Campos Dourados' : `${c.regiao}, na próxima etapa`,
  ...(INICIAIS.ilha1.includes(c.id) ? { inicial: true } : null), ...(c.raridade !== 'centelha' ? { semMercado: true } : null),
  formas: c.fases.map((nome, i) => ({ nome, base: c.base, fase: c.fases.length === 1 ? 2 : i, aprende: c.fases.length === 1 ? [0, 1, 2, 3].map(k => `${c.id}_${k}`) : [[0, 1], [2], [3]][i].map(k => `${c.id}_${k}`), desc: frase(c.visual[i] || c.visual[0]) })),
  golpes: c.golpes.map((g, k) => [`${c.id}_${k}`, g.nivel]),
}]));
export const tiposDe = sp => ESPECIES[sp] ? [ESPECIES[sp].el] : [];
export const ilhaDe = sp => (ESPECIES[sp] && ESPECIES[sp].ilha) || 1;
export const ehLendario = sp => !!ESPECIES[sp] && ESPECIES[sp].raridade === 'lendario';
export const especiesDaIlha = n => Object.keys(ESPECIES).filter(sp => ilhaDe(sp) === n && !ehLendario(sp));
export const LENDARIOS = Object.keys(ESPECIES).filter(ehLendario);
export const nomeDoRegistro = x => !x ? '' : x.sp && ESPECIES[x.sp] && ESPECIES[x.sp].formas[x.est] ? ESPECIES[x.sp].formas[x.est].nome : x.nome;
