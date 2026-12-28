// Regras da Rua das Casas (1.22): fachada, quintal, expedição e o mapa da rua. Puras: quem decide é a Sessao (no online, no servidor).
import { RUA, CORES_DA_PAREDE, CORES_DO_TELHADO, CANTEIROS, JARDIM, NO_CERCADO, EXPEDICAO } from '../content/rua.js';
import { CHAO, OBJ, hash2 } from './mundo.js';
import { REGIOES } from '../content/regioes.js';

const lista = v => (Array.isArray(v) ? v : []);
export const foraNova = () => ({ parede: 0, telhado: 0, jardim: CANTEIROS.map(() => null), tem: {}, cercado: [] });
export function completarFora(f) {
  const n = foraNova(); if (!f || typeof f !== 'object') return n; const cor = (v, l) => (l[v] ? v : 0);
  return { parede: cor(f.parede, CORES_DA_PAREDE), telhado: cor(f.telhado, CORES_DO_TELHADO), jardim: CANTEIROS.map((_, i) => (Object.hasOwn(JARDIM, lista(f.jardim)[i] || '') ? f.jardim[i] : null)), tem: f.tem && typeof f.tem === 'object' ? f.tem : {}, cercado: lista(f.cercado).map(String).slice(0, NO_CERCADO) };
}
// o que os outros veem da casa de alguém: cores, enfeites e as criaturas do cercado (só espécie, forma e brilho)
export function fachadaDe(j) {
  const f = completarFora(j.casa && j.casa.fora), todos = [...j.time, ...j.armazem];
  return { parede: f.parede, telhado: f.telhado, jardim: f.jardim, tam: (j.casa && j.casa.tam) || 0, bichos: f.cercado.map(id => todos.find(m => m.id === id)).filter(Boolean).map(m => ({ sp: m.sp, est: m.est, shiny: !!m.shiny })) };
}
export const naoSaiu = (e, agora) => !!e && agora < e.ate;
export function premioDaExpedicao(e, rng) {
  const nivel = e.time.reduce((a, m) => a + m.lv, 0) / e.time.length, moedas = Math.round(e.h * (EXPEDICAO.moedas + nivel * EXPEDICAO.porNivel) * e.time.length / EXPEDICAO.equipe), faixa = EXPEDICAO.itens[e.h] || [0], itens = {}, saco = Object.entries(EXPEDICAO.saco), soma = saco.reduce((a, [, p]) => a + p, 0);
  for (let n = faixa[Math.floor(rng() * faixa.length)]; n > 0; n--) { let r = rng() * soma; for (const [k, p] of saco) if ((r -= p) < 0) { itens[k] = (itens[k] || 0) + 1; break; } }
  return { moedas, itens };
}
// ---------- o mapa ----------
const C = n => CHAO.indexOf(n), O = n => OBJ.indexOf(n);
// casas: [{ id, nome, eu, online, emCasa, fora }], a de quem joga primeiro. Devolve a mesma forma de mapa que uma sala (engine/mundo.js, gerarSala), mas a céu aberto (rua: true).
export function gerarRua(casas, online = false) {
  const n = Math.max(RUA.terrenos, casas.length), w = n * RUA.w, h = RUA.h, t = w * h, chao = new Uint8Array(t).fill(C('grama')), reg = new Uint8Array(t).fill(Math.max(0, REGIOES.findIndex(r => r.id === 'vila'))), obj = new Uint8Array(t), solido = new Uint8Array(t), trilha = new Uint8Array(t);
  const i = (x, y) => y * w + x, bota = (x, y, o, s = 1) => { obj[i(x, y)] = O(o); if (s) solido[i(x, y)] = 1; }, estruturas = [], portas = [], usos = [], cercados = [], q = RUA.casa, K = RUA.cercado;
  const constroi = (tipo, x, y, a, b, o = {}) => { estruturas.push({ id: tipo + x, tipo, x, y, w: a, h: b, ...o }); for (let yy = y; yy < y + b; yy++) for (let xx = x; xx < x + a; xx++) { solido[i(xx, yy)] = 1; obj[i(xx, yy)] = 0; } };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const r = hash2(x, y, 91), mata = y < 9 || y > 25; if (y >= RUA.calcada && y < RUA.calcada + 3) { chao[i(x, y)] = C('rua'); continue; }
    if (mata) { solido[i(x, y)] = 1; if ((x + y) % 2 === 0 && r < 0.9) bota(x, y, r < 0.72 ? 'arvore' : 'arbusto'); else if (r > 0.8) obj[i(x, y)] = O('flor'); } else if (r > 0.94) bota(x, y, 'flor', 0);
  }
  for (let x = 0; x < w; x++) for (const y of [21, 23]) if (x > 12 && hash2(x, y, 17) < 0.12) bota(x, y, 'arbusto');
  for (let y = 20; y < 30; y++) { chao[i(5, y)] = C('trilha'); obj[i(5, y)] = 0; if (y > 25) { solido[i(4, y)] = solido[i(6, y)] = 1; obj[i(4, y)] = obj[i(6, y)] = 0; } } solido[i(5, 25)] = 0;
  for (let k = 0; k < n; k++) {
    const X = k * RUA.w, c = casas[k]; for (let y = 10; y < 16; y++) { constroi('cerca_viva', X, y, 1, 1, { id: 'sebe' + X + '_' + y }); if (k === n - 1) constroi('cerca_viva', X + RUA.w - 1, y, 1, 1, { id: 'sebe' + (X + 10) + '_' + y }); }
    constroi('poste', X, 16, 1, 1, { id: 'poste' + k });
    for (let y = 13; y < RUA.calcada; y++) { chao[i(X + 5, y)] = C('trilha'); obj[i(X + 5, y)] = 0; }
    if (!c) { constroi('terreno', X + 5, 13, 1, 1, { vago: true }); usos.push({ id: 'terreno' + k, acao: 'terreno', rotulo: 'Ler', x: X + 5, y: 14, alvo: [X + 5, 13] }); continue; }
    constroi('casa_rua', X + q.x, q.y, q.w, q.h, { id: 'casa' + c.id, dono: c.id, fora: c.fora, acesa: !!c.online }); for (let y = q.y; y < q.y + q.h; y++) for (const x of [X + q.x - 1, X + q.x + q.w]) { solido[i(x, y)] = 1; obj[i(x, y)] = 0; }   // 0.20.0: a trava vai até onde a casa é desenhada
    if (c.eu) portas.push({ id: 'casa' + c.id, sala: 'casa', nome: 'Sua casa', x: X + RUA.porta[0], y: RUA.porta[1] });
    else usos.push({ id: 'bater' + c.id, acao: 'bater', rotulo: 'Bater', dono: c.id, nome: c.nome, x: X + 5, y: 13, alvo: [X + q.x, q.y, q.w, q.h] });
    c.fora.jardim.forEach((g, z) => { if (g) { const [a, b] = CANTEIROS[z]; constroi('jardim_' + g, X + a, b, 1, 1, { id: 'j' + c.id + '_' + z, jardim: g }); } });
    constroi('cercado_rua', X + K.x, K.y, K.w, K.h, { id: 'cer' + c.id }); c.fora.bichos.forEach((m, z) => cercados.push([m.sp, X + K.x + [0.75, 2.3, 1.5][z], K.y + [1.5, 1.65, 2.5][z], m.est, m.shiny]));
    if (online) { const [a, b] = RUA.correio; constroi('correio', X + a, b, 1, 1, { id: 'cor' + c.id }); usos.push({ id: 'correio' + c.id, acao: c.eu ? 'correio' : 'recado', rotulo: c.eu ? 'Correio' : 'Recado', dono: c.id, nome: c.nome, x: X + 5, y: 16, alvo: [X + a, b] }); }
    if (c.eu) usos.push({ id: 'cercado', acao: 'enfeitar', aba: 'cercado', rotulo: 'Cercado', x: X + 6, y: 15, alvo: [X + K.x, K.y, K.w, K.h] });
  }
  constroi('acampamento', 1, 21, 2, 1); usos.push({ id: 'acampamento', acao: 'expedicao', rotulo: 'Expedição', x: 2, y: 22, alvo: [1, 20, 2, 2] });
  if (online) { constroi('mural_rua', 8, 21, 2, 1); usos.push({ id: 'mural_rua', acao: 'ranking', rotulo: 'Ranking', x: 8, y: 22, alvo: [8, 20, 2, 2] }); }
  return { id: 'rua', sala: 'rua', rua: true, nome: 'Rua das Casas', w, h, chao, reg, obj, solido, trilha, estruturas, npcs: [], pontos: [], portas, usos, cercados, mascote: null, saida: RUA.saida, entrada: RUA.entrada, casas };
}
// lugar na rua ↔ terreno: [dono, x dentro do terreno]. É assim que a posição viaja entre jogadores, cada um com a sua rua.
export function noTerreno(m, x) { const k = Math.max(0, Math.min(m.casas.length - 1, Math.floor(x / (RUA.w * 16)))); return [m.casas[k].id, x - k * RUA.w * 16]; }
export function naMinhaRua(m, dono, x) { const k = m.casas.findIndex(c => c.id === dono), r = k * RUA.w * 16 + x; return k < 0 || r > m.w * 16 ? null : r; }
