// Ateliê da Mirela (1.19): roupas à venda. Só aparência: nenhuma muda a força de ninguém.
// A chave é "peça:formato"; quem desenha é client/sprites/pessoas.js. As de `semana` só aparecem à venda nas semanas em que são sorteadas; as outras estão sempre lá.
import { limparAparencia } from './aparencia.js';
import { daSemana } from './casa.js';
const r = (nome, preco, semana) => ({ nome, preco, ...(semana ? { semana: 1 } : {}) });
export const ROUPAS = {
  'chapeu:laco': r('Laço', 120), 'chapeu:flores': r('Coroa de flores', 140), 'chapeu:abafador': r('Abafador', 140), 'chapeu:capacete': r('Capacete', 160), 'chapeu:cartola': r('Cartola', 200), 'chapeu:gato': r('Orelhas de gato', 240),
  'roupa:avental': r('Avental', 110), 'roupa:listrada': r('Listrada', 120), 'roupa:jaleco': r('Jaleco', 160), 'roupa:moletom': r('Moletom', 200), 'roupa:terno': r('Terno', 380),
  'extra:gravata': r('Gravata-borboleta', 90), 'extra:cachecol': r('Cachecol', 120),
  'chapeu:bruxo': r('Chapéu de bruxo', 450, 1), 'roupa:quimono': r('Quimono', 420, 1), 'chapeu:pirata': r('Chapéu de pirata', 480, 1), 'roupa:armadura': r('Armadura', 900, 1), 'chapeu:coroa': r('Coroa', 1200, 1), 'extra:asas': r('Asas', 1000, 1),
};
export const roupasDaSemana = dia => daSemana(Object.keys(ROUPAS).filter(k => ROUPAS[k].semana), dia, 2);
export const CORES_DO_EXTRA = ['#e23d4b', '#f4f0e6', '#f2c744', '#22b8a6', '#3b6fd6', '#8f6fd6', '#3a3340'];
const CAMPO = { chapeu: 'chapeuTipo', roupa: 'roupaTipo', extra: 'extraTipo' };
export const campoDaRoupa = id => { const [p, t] = id.split(':'); return [CAMPO[p], t]; };
// Aparência já limpa + o que veio de roupa comprada, se a pessoa tiver a peça (tem(id) decide). É por aqui que o servidor confere.
export function vestirCompradas(limpa, v, tem) {
  if (!v || typeof v !== 'object') return limpa;
  for (const id of Object.keys(ROUPAS)) { const [campo, t] = campoDaRoupa(id); if (v[campo] === t && tem(id)) limpa[campo] = t; }
  if (limpa.extraTipo && typeof v.extra === 'string' && /^#[0-9a-f]{6}$/i.test(v.extra)) limpa.extra = v.extra.toLowerCase();
  return limpa;
}
export const aparenciaCom = (v, tem) => vestirCompradas(limparAparencia(v), v, tem);
