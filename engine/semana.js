// A semana de cada jogador, para o ranking (1.22): espécies novas e prismático desde segunda-feira. Quando a semana vira, a passada fica guardada uma vez.
import { semanaDe } from '../content/casa.js';
export function semanaAtual(j, dia) {
  const n = semanaDe(dia), S = j.semana; if (S && S.n === n) return S;
  return j.semana = { n, especies: 0, shiny: 0, antes: S ? { n: S.n, especies: S.especies, shiny: S.shiny } : null };
}
// só leitura: quanto a pessoa fez na semana pedida, sem mexer na gravação
export function daSemanaN(j, n) { const S = j.semana; return !S ? null : S.n === n ? S : S.antes && S.antes.n === n ? S.antes : null; }
