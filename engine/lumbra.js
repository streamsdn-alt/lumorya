// O Lumeiro e a Lumbra: nível de quem joga, melhoria da lanterna, refinaria e mochila. Regras puras; quem chama é a Sessao.
import { LUMBRA, REFINARIA, XP, NIVEL_MAX, MOEDA, MOCHILA, tetoDe, TROCA } from '../content/regras.js';
import { ITENS } from '../content/itens.js';
const nao = motivo => ({ ok: false, motivo });
const tira = (o, k, n) => { o[k] -= n; if (o[k] <= 0) delete o[k]; };
// ---------- nível de Lumeiro ----------
export function xpDoLumeiro(j, qtd) {
  const L = j.lumeiro ||= { lv: 1, xp: 0 }, de = L.lv, teto = Math.min(NIVEL_MAX, tetoDe(j)); L.xp += Math.round(qtd);
  for (;;) { const need = XP.paraSubir(L.lv); if (L.lv >= teto) { L.xp = Math.min(L.xp, need - 1); break; } if (L.xp < need) break; L.xp -= need; L.lv++; }
  return { de, para: L.lv, q: Math.round(qtd) };
}
// quanto uma captura rende ao Lumeiro: o dobro da vitória; espécie nova, o triplo; da quinta captura igual em diante, metade
export const multDaCaptura = (jaCapturou, nova) => XP.captura * (nova ? XP.especieNova : 1) * (jaCapturou + 1 >= XP.repetidaDe ? XP.repetida : 1);
// criatura recebida em troca só obedece até tantos níveis acima do Lumeiro
export const obedece = (j, m) => !m.trocada || m.lv <= ((j.lumeiro || {}).lv || 1) + TROCA.folga;
// ---------- mochila: por espaços; cada item empilha até 99 ----------
export const espacos = j => MOCHILA.espacos[Math.min(MOCHILA.espacos.length - 1, j.mochila || 0)];
export const usados = itens => Object.values(itens).reduce((a, n) => a + Math.ceil(n / MOCHILA.pilha), 0);
export const cabe = (j, id, n) => usados({ ...j.itens, [id]: (j.itens[id] || 0) + n }) <= espacos(j);
export function aumentarMochila(j) {
  const k = j.mochila || 0, v = MOCHILA.precos[k]; if (v == null) return nao('A mochila já está no maior tamanho.');
  if (j.caixotas < v) return nao(`Faltam ${MOEDA.texto(v - j.caixotas)}.`); j.caixotas -= v; j.mochila = k + 1; return { ok: true, total: v, espacos: espacos(j) };
}
// ---------- oficina ----------
export const proximoNivel = j => ((j.lumbra || 0) < LUMBRA.max ? LUMBRA.niveis[j.lumbra || 0] : null);
export function melhorar(j, rng) {
  const N = proximoNivel(j), de = j.lumbra || 0; if (!N) return nao('A Lumbra já está no máximo que a oficina consegue por enquanto.');
  if (j.caixotas < N.ouro) return nao(`Faltam ${MOEDA.texto(N.ouro - j.caixotas)}.`);
  if ((j.itens.fragmento || 0) < N.fragmentos) return nao(`Faltam ${N.fragmentos - (j.itens.fragmento || 0)} Fragmentos de Luz.`);
  j.caixotas -= N.ouro; tira(j.itens, 'fragmento', N.fragmentos); const deu = rng() * 100 < N.sucesso; if (deu) j.lumbra = de + 1;
  return { ok: true, deu, de, nivel: j.lumbra || 0, visual: deu && LUMBRA.looks.includes(j.lumbra) };
}
export function refinar(j, para, vezes, rng) {
  const R = REFINARIA[String(para)]; if (!R || !Object.hasOwn(REFINARIA, String(para))) return nao('A refinaria não faz isso.');
  if (!Number.isInteger(vezes) || vezes < 1 || vezes > 30) return nao('Quantidade inválida.');
  if ((j.itens[R.de] || 0) < R.n * vezes) return nao(`Precisa de ${R.n * vezes}× ${ITENS[R.de].nome}.`); if (j.caixotas < R.ouro * vezes) return nao(`Faltam ${MOEDA.texto(R.ouro * vezes - j.caixotas)}.`);
  let fez = 0; for (let k = 0; k < vezes; k++) if (rng() < R.sucesso) fez++;
  if (fez && !cabe(j, 'caixa_' + para, fez)) return nao('A mochila está cheia.');
  j.caixotas -= R.ouro * vezes; tira(j.itens, R.de, R.n * vezes); if (fez) j.itens['caixa_' + para] = (j.itens['caixa_' + para] || 0) + fez;
  return { ok: true, fez, falhou: vezes - fez, item: 'caixa_' + para, nome: ITENS['caixa_' + para].nome };
}
