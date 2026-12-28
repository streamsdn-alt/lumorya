// Regras da casa do jogador (1.19): onde cada peça cabe, mover, girar, trocar a cor, guardar e aumentar. Puras: quem decide é a Sessao (e, no online, o servidor).
// casa: { tam, piso, parede, pisos: [os que tem], paredes: [os que tem], itens: [{ n, id, x, y, g, c }], guardados: { peça: quantas }, seq }
import { foraNova, completarFora } from './rua.js';
import { MOBILIA, ARRUMACAO, ARRUMACAO_ANTIGA, TAMANHOS, PISOS, PAREDES, MAX_PECAS } from '../content/casa.js';

const nao = motivo => ({ ok: false, motivo });
export const casaNova = () => ({ tam: 0, piso: 'assoalho', parede: 'parede', pisos: ['assoalho'], paredes: ['parede'], itens: ARRUMACAO.map(([id, x, y, c], k) => ({ n: k + 1, id, x, y, g: 0, c: c || 0 })), guardados: {}, seq: ARRUMACAO.length, fora: foraNova() });
export const medidas = casa => { const t = TAMANHOS[casa.tam] || TAMANHOS[0], px = (t.w - 1) / 2; return { w: t.w, h: t.h, porta: [px, t.h - 1], entrada: [px + 0.5, t.h - 1.6] }; };
// completa uma casa que veio da gravação (ou de uma versão antiga) e tira o que o jogo não conhece
export function completarCasa(c) {
  const n = casaNova(); if (!c || typeof c !== 'object' || !Array.isArray(c.itens)) return n;
  c.tam = TAMANHOS[c.tam] ? c.tam : 0; c.pisos = Array.isArray(c.pisos) ? c.pisos.filter(p => PISOS[p]) : n.pisos; c.paredes = Array.isArray(c.paredes) ? c.paredes.filter(p => PAREDES[p]) : n.paredes;
  if (!c.pisos.includes('assoalho')) c.pisos.push('assoalho'); if (!c.paredes.includes('parede')) c.paredes.push('parede');
  if (!c.pisos.includes(c.piso)) c.piso = 'assoalho'; if (!c.paredes.includes(c.parede)) c.parede = 'parede';
  c.fora = completarFora(c.fora); c.guardados = c.guardados && typeof c.guardados === 'object' ? c.guardados : {}; c.itens = c.itens.filter(i => i && MOBILIA[i.id]);   // 0.24.0: o mural saiu da casa (as conquistas estão no menu)
  { const d = TAMANHOS[c.tam].w - TAMANHOS[0].w >> 1, igual = c.itens.length === ARRUMACAO_ANTIGA.length && ARRUMACAO_ANTIGA.every(([id, x, y]) => c.itens.some(i => i.id === id && i.x === x + d && i.y === y)); if (igual) { const velhos = c.itens; c.itens = ARRUMACAO.map(([id, x, y, cor], k) => { const v = velhos.find(i => i.id === id); return { n: velhos[k].n, id, x: x + d, y, g: 0, c: v ? v.c || 0 : cor || 0 }; }); } }
  c.seq = Math.max(c.seq || 0, 0, ...c.itens.map(i => i.n || 0)); return c;
}
export function baseDe(it) { const D = MOBILIA[it.id], v = D.troca && it.g % 2 === 1; return { w: v ? D.h : D.w, h: v ? D.w : D.h }; }
// os tiles que a peça ocupa (y é a linha de baixo)
const area = it => { const { w, h } = baseDe(it), out = []; for (let y = it.y - h + 1; y <= it.y; y++) for (let x = it.x; x < it.x + w; x++) out.push([x, y]); return out; };
const chave = (x, y) => x + ',' + y;
// a linha da parede onde a peça fica: as altas (janela) sobem uma
export const linhaDaParede = id => (MOBILIA[id].alto ? 0 : 1);
// tiles por onde dá para andar, saindo da porta
function alcance(casa) {
  const { w, h, porta } = medidas(casa), cheio = new Set(); for (const it of casa.itens) if (!MOBILIA[it.id].parede && !MOBILIA[it.id].chao) for (const [x, y] of area(it)) cheio.add(chave(x, y));
  const vi = new Set(), fila = [[porta[0], porta[1] - 1]]; if (cheio.has(chave(...fila[0]))) return vi; vi.add(chave(...fila[0]));
  while (fila.length) { const [x, y] = fila.pop(); for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const nx = x + a, ny = y + b, k = chave(nx, ny); if (nx < 1 || nx > w - 2 || ny < 2 || ny > h - 2 || vi.has(k) || cheio.has(k)) continue; vi.add(k); fila.push([nx, ny]); } }
  return vi;
}
// de onde se usa cada peça que tem função: o tile livre encostado nela que se alcança andando
export function usosDaCasa(casa) {
  const vi = alcance(casa), out = [];
  for (const it of casa.itens) {
    const D = MOBILIA[it.id]; if (!D.uso) continue; const { w, h } = baseDe(it), topo = it.y - h + 1, op = [];
    if (D.parede) for (const k of [Math.floor(w / 2), ...Array(w).keys()]) op.push([it.x + k, 2]);
    else { for (let k = 0; k < w; k++) op.push([it.x + k, it.y + 1]); for (let k = 0; k < h; k++) op.push([it.x - 1, topo + k], [it.x + w, topo + k]); for (let k = 0; k < w; k++) op.push([it.x + k, topo - 1]); }
    const p = op.find(([x, y]) => vi.has(chave(x, y))); out.push({ id: it.id, rotulo: D.rotulo, x: p ? p[0] : null, y: p ? p[1] : null, alvo: [it.x, topo, w, h], acao: D.uso });
  }
  return out;
}
// A peça cabe ali? Devolve null se cabe, ou o motivo. `it` ainda não precisa estar na casa; a própria peça (mesmo n) não conta contra si.
export function naoCabe(casa, it) {
  const D = MOBILIA[it.id]; if (!D) return 'Peça desconhecida.'; if (![it.x, it.y].every(Number.isInteger)) return 'Lugar inválido.';
  const { w, h, porta } = medidas(casa), b = baseDe(it), outros = casa.itens.filter(o => o.n !== it.n);
  if (it.x < 1 || it.x + b.w > w - 1) return 'Fora da sala.';
  if (D.parede) { if (it.y !== linhaDaParede(it.id)) return 'Essa fica na parede.'; return outros.some(o => MOBILIA[o.id].parede && it.x < o.x + baseDe(o).w && o.x < it.x + b.w) ? 'Já tem algo nessa parede.' : null; }
  if (it.y - b.h + 1 < 2 || it.y > h - 2) return 'Fora da sala.';
  const meu = new Set(area(it).map(([x, y]) => chave(x, y)));
  if (outros.some(o => { const O = MOBILIA[o.id]; return !O.parede && !!O.chao === !!D.chao && area(o).some(([x, y]) => meu.has(chave(x, y))); })) return D.chao ? 'Já tem um tapete aí.' : 'Já tem algo aí.';
  if (D.chao) return null;
  if (meu.has(chave(porta[0], porta[1] - 1))) return 'Deixe a porta livre.';
  const nova = { ...casa, itens: [...outros, it] }; return usosDaCasa(nova).some(u => u.x == null) ? 'Assim não dá para chegar a tudo.' : null;
}
// o primeiro lugar onde a peça cabe, começando do meio da sala (para a loja mostrar e para "Pôr" já deixar no lugar)
export function lugarPara(casa, id, c = 0) {
  const { w, h } = medidas(casa), D = MOBILIA[id], cx = w / 2, cy = h / 2, l = [];
  for (let y = D.parede ? linhaDaParede(id) : 2; y <= (D.parede ? linhaDaParede(id) : h - 2); y++) for (let x = 1; x < w - 1; x++) l.push([Math.hypot(x + D.w / 2 - cx, (y - cy) * 0.8), x, y]);
  for (const [, x, y] of l.sort((a, b) => a[0] - b[0])) { const it = { n: 0, id, x, y, g: 0, c }; if (!naoCabe(casa, it)) return it; }
  return null;
}
// ---------- o que o dono faz ----------
export function porNaCasa(casa, id, x, y, g = 0, c = 0) {
  if (!(casa.guardados[id] > 0)) return nao('Essa peça não está guardada.'); if (casa.itens.length >= MAX_PECAS) return nao(`Cabem no máximo ${MAX_PECAS} peças. Guarde alguma antes.`);
  const livre = x == null ? lugarPara(casa, id, c) : { id, x, y, g: g & 3, c }; if (!livre) return nao('Não achei lugar livre. Guarde alguma peça antes.');
  const it = { ...livre, n: casa.seq + 1, c: corDe(id, c) }, m = naoCabe(casa, it); if (m) return nao(m);
  casa.seq++; casa.itens.push(it); if (--casa.guardados[id] <= 0) delete casa.guardados[id]; return { ok: true, n: it.n };
}
const corDe = (id, c) => { const t = MOBILIA[id].cores || 1; return Number.isInteger(c) && c >= 0 ? c % t : 0; };
export function moverNaCasa(casa, n, x, y, g, c) {
  const it = casa.itens.find(i => i.n === n); if (!it) return nao('Essa peça não está na casa.');
  const novo = { ...it, x, y, g: Number.isInteger(g) ? g & 3 : it.g, c: corDe(it.id, c ?? it.c) }, m = naoCabe(casa, novo); if (m) return nao(m); Object.assign(it, novo); return { ok: true, n };
}
export function guardarPeca(casa, n) {
  const i = casa.itens.findIndex(q => q.n === n); if (i < 0) return nao('Essa peça não está na casa.'); const id = casa.itens[i].id;
  if (MOBILIA[id].fixo) return nao('Essa peça tem função na casa: dá para mover, mas não guardar.'); casa.itens.splice(i, 1); casa.guardados[id] = (casa.guardados[id] || 0) + 1; return { ok: true, id };
}
export function crescer(casa) { if (!TAMANHOS[casa.tam + 1]) return nao('A casa já está no maior tamanho.'); casa.tam++; for (const it of casa.itens) it.x++; return { ok: true, tam: casa.tam }; }   // a parede nova nasce dos dois lados: os móveis andam um tile para continuar no meio
