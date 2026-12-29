// Mundo vivo: o que muda de um dia para o outro (baús pequenos, espécie em alta, eventos) e os bosses que aparecem e somem.
// Regra pura, sem tela e sem rede. O que depende só do dia e do id do mundo sai sempre igual: amigos no mesmo mundo veem a mesma coisa.
// O terreno não muda: tudo aqui só escolhe lugares que já existem no mapa.
import { criarRng } from './rng.js';
import { CHAO, partidas } from './mundo.js';
import { REGIOES, REGIAO, mapaDaRegiao } from '../content/regioes.js';
import { ENCONTROS } from '../content/encontros.js';
import { BOSSES, BOSS, VIVO } from '../content/segredos.js';
import { INICIO } from '../content/vila.js';
import { CLIMA } from '../content/clima.js';
import { LENDARIO, SHINY_CHANCE } from '../content/regras.js';

const MIN = 60000, DIA = 86400000, V4 = [[0, 1], [0, -1], [1, 0], [-1, 0]];
export function semente(dia, idMundo, sal = 0) { let h = (2166136261 ^ sal) >>> 0; const s = dia + '|' + idMundo; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }

// Lugares onde algo pode aparecer, por região: livres, alcançáveis a pé a partir da Cidade, com folga em volta,
// longe de trilhas, de moradores, de portas e dos pontos fixos do mapa.
const LUG = new WeakMap();
export function lugares(m) {
  let L = LUG.get(m); if (L) return L; L = {};
  const { w, h } = m, alc = new Uint8Array(w * h), fila = partidas({ inicio: m.inicio || INICIO, tuneis: m.tuneis }); for (const [x, y] of fila) alc[y * w + x] = 1;   // a partir da praça da cidade deste mapa
  for (let i = 0; i < fila.length; i++) { const [x, y] = fila[i]; for (const [a, b] of V4) { const nx = x + a, ny = y + b; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const k = ny * w + nx; if (alc[k] || m.solido[k]) continue; alc[k] = 1; fila.push([nx, ny]); } }
  const fixos = [...m.npcs.map(n => [n.x, n.y, 5]), ...m.pontos.map(p => [p.x, p.y, 4]), ...m.portas.map(p => [p.x, p.y, 4]), ...(m.reservados || []).map(p => [...p, 3])];
  const perto = new Uint8Array(w * h); for (const [fx, fy, d] of fixos) for (let y = Math.max(0, Math.floor(fy - d)); y <= Math.min(h - 1, Math.ceil(fy + d)); y++) for (let x = Math.max(0, Math.floor(fx - d)); x <= Math.min(w - 1, Math.ceil(fx + d)); x++) if (Math.hypot(fx - x, fy - y) < d) perto[y * w + x] = 1;
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) {
    const i = y * w + x; if (!alc[i] || m.solido[i] || m.trilha[i] || CHAO[m.chao[i]] === 'areia' || CHAO[m.chao[i]] === 'banco') continue;
    const r = REGIOES[m.reg[i]]; if (!r || !BOSSES[r.id]) continue;
    let ok = true;
    for (let b = -2; b <= 2 && ok; b++) for (let a = -2; a <= 2; a++) { const k = (y + b) * w + x + a; if (m.trilha[k] || (Math.abs(a) < 2 && Math.abs(b) < 2 && (m.solido[k] || m.reg[k] !== m.reg[i]))) { ok = false; break; } }
    if (!ok || perto[i]) continue;
    (L[r.id] ||= []).push([x, y]);
  }
  LUG.set(m, L); return L;
}

// ---------- clima (fase 8) ----------
// O clima de uma região agora: 'limpo', 'chuva', 'neve' ou 'nevoa'. Vale por uma janela de CLIMA.janelaMin minutos.
export function climaAgora(agora, idMundo, regiao) {
  const tab = CLIMA.chance[regiao]; if (!tab) return 'limpo';
  let x = criarRng(semente(Math.floor(agora / (CLIMA.janelaMin * MIN)), idMundo + '|' + regiao, 23))();
  for (const [tipo, p] of tab) if ((x -= p) < 0) return tipo;
  return 'limpo';
}
export const climas = (agora, idMundo) => Object.fromEntries(Object.keys(CLIMA.chance).map(r => [r, climaAgora(agora, idMundo, r)]));

// ---------- o que vale o dia inteiro ----------
const PREMIO_BAU = [['pocao', 1], ['caixa_comum', 1], ['remedio', 1], ['pocao', 2], ['caixa_comum', 2], ['fragmento', 1], ['pocao_grande', 1], ['reanimador', 1]];
const MEMO = new Map(), memo = (chave, f) => { if (!MEMO.has(chave)) { if (MEMO.size > 60) MEMO.clear(); MEMO.set(chave, f()); } return MEMO.get(chave); };
// baús pequenos do dia: de 3 a 5, em lugares sorteados (além dos baús únicos do mapa)
export function bausDoDia(m, dia, idMundo) {
  return memo(`b|${m.id}|${dia}|${idMundo}`, () => {
    const rng = criarRng(semente(dia, idMundo, m.id === 'ilha1' ? 11 : 111)), L = lugares(m), fim = m.id === 'ilha1' ? '' : '_' + m.id, regs = Object.keys(ENCONTROS).filter(r => L[r] && L[r].length), [a, b] = VIVO.bausDia, n = a + Math.floor(rng() * (b - a + 1)), out = []; if (!regs.length) return out;   // o Altar não tem nada escondido
    for (let k = 0, guarda = 0; k < n && guarda < 60; guarda++) {
      const regiao = regs[Math.floor(rng() * regs.length)], [x, y] = L[regiao][Math.floor(rng() * L[regiao].length)], nivel = REGIAO[regiao].niveis[1], [item, q] = PREMIO_BAU[Math.floor(rng() * Math.min(PREMIO_BAU.length, 3 + Math.floor(nivel / 5)))];
      if (out.some(o => Math.hypot(o.x - x, o.y - y) < 8)) continue;
      out.push({ id: `bd${dia}_${k}${fim}`, regiao, x: x + 0.5, y: y + 0.9, caixotas: 5 + nivel + Math.floor(rng() * nivel), itens: { [item]: q } }); k++;
    }
    return out;
  });
}
// eventos do dia: o mercador viajante. As aparições são fixas (engine/aparicoes.js), então nenhum evento mexe nelas
export function eventosDoDia(m, dia, idMundo) {
  return memo(`e|${m.id}|${dia}|${idMundo}`, () => {
    const E = VIVO.eventos, rng = criarRng(semente(dia, idMundo, m.id === 'ilha1' ? 23 : 123)), L = lugares(m), fim = m.id === 'ilha1' ? '' : '_' + m.id, regs = Object.keys(ENCONTROS).filter(r => L[r] && L[r].length), janela = E.janelaMin * MIN, out = []; if (!regs.length) return out;
    for (let k = 0; k * janela < DIA; k++) {
      const [vem, qual, onde, quando, x1, x2, x3, x4] = Array.from({ length: 8 }, rng); if (vem >= E.chance) continue;   // sempre 8 sorteios por janela: um evento não muda os seguintes
      const tipo = 'mercador', dura = E[tipo].dura * MIN, de = dia * DIA + k * janela + Math.floor(quando * (janela - dura));
      const regiao = regs[Math.floor(onde * regs.length)], ev = { id: `ev${dia}_${k}${fim}`, tipo, de, ate: de + dura };
      if (tipo === 'mercador') {
        const [x, y] = L[regiao][Math.floor(x1 * L[regiao].length)], ids = Object.keys(E.mercador.precos), ofertas = [];
        for (const v of [x2, x3, x4]) { let i = Math.floor(v * ids.length); while (ofertas.some(o => o.item === ids[i])) i = (i + 1) % ids.length; ofertas.push({ item: ids[i], preco: E.mercador.precos[ids[i]] }); }
        Object.assign(ev, { regiao, x: x + 0.5, y: y + 0.9, ofertas: ofertas.slice(0, E.mercador.ofertas) });
      }
      out.push(ev);
    }
    return out;
  });
}
export const eventosAgora = (m, agora, idMundo) => eventosDoDia(m, Math.floor(agora / DIA), idMundo).filter(e => agora >= e.de && agora < e.ate);

// ---------- lendários ----------
// Os três lugares possíveis de uma região: livres, longe entre si e do portal. Sempre os mesmos, porque o mapa não muda.
const LENDA = new WeakMap();
export function lugaresDoLendario(m, regiao) {
  let o = LENDA.get(m); if (!o) LENDA.set(m, o = {}); if (o[regiao]) return o[regiao];
  const R = REGIAO[regiao], c = (lugares(m)[regiao] || []).map(([x, y]) => [criarRng(semente(x * 1000 + y, regiao, 77))(), x + 0.5, y + 0.9]).sort((a, b) => b[0] - a[0]), out = [];
  for (const [, x, y] of c) { if (out.length >= LENDARIO.lugares) break; if (Math.hypot(x - R.centro[0], y - R.centro[1]) > 8 && out.every(p => Math.hypot(p[0] - x, p[1] - y) > 22)) out.push([x, y]); }
  return o[regiao] = out;
}
// Quem está no céu agora: cada hora real é a vez de uma das sete luzes; três horas do dia ficam vazias. O minuto e o lugar saem da hora, iguais para todos.
export function lendarioAgora(m, agora, idMundo) {
  const HORA = 3600000, h = Math.floor(agora / HORA), doDia = (((h + LENDARIO.fuso) % 24) + 24) % 24; if (doDia >= LENDARIO.horas) return null;
  const sp = Object.keys(LENDARIO).find(k => LENDARIO[k].mapa === (m.id || 'ilha1') && LENDARIO[k].vez === doDia % LENDARIO.roda); if (!sp) return null;
  const rng = criarRng(semente(h, idMundo + '|' + sp, 91)), dura = LENDARIO.dura * MIN, de = h * HORA + Math.floor(rng() * (HORA - dura)), L = lugaresDoLendario(m, LENDARIO[sp].regiao); if (!L.length || agora < de || agora >= de + dura) return null;
  const [x, y] = L[Math.floor(rng() * L.length)]; return { sp, regiao: LENDARIO[sp].regiao, lv: LENDARIO[sp].nivel, x, y, de, ate: de + dura, hora: h, shiny: rng() < SHINY_CHANCE };
}
// ---------- bosses ----------
// e = estado do mundo: { bosses: [aparições], proximo: quando sai o próximo, ultima: região da última aparição, seq }
// 1.16: cada ilha tem o seu relógio e o seu limite. Na ilha1 as chaves são as de sempre (proximo, ultima); nas outras levam o nome do mapa (proximo_ilha2).
const chaveDe = (mapa, k) => (mapa.id === 'ilha1' || !mapa.id ? k : k + '_' + mapa.id);
// ctx = { mapa, abertas: [regiões abertas pelo jogador mais avançado do mundo], jogadores: [[x, y] em tiles] }
export const bossVisivel = (b, agora) => !b.morto && agora < b.ate;                                   // dá para encontrar e desafiar
export const bossAtivo = (b, agora) => !b.morto && agora < Math.max(b.ate, b.lutaAte || 0);          // ainda conta: uma luta começada vai até o fim
// Sorteia uma aparição: no máximo 2 ao mesmo tempo, nunca duas na mesma região, só em região aberta, sem repetir a última,
// em lugar livre e alcançável, longe de trilhas, moradores e jogadores. Devolve null se agora não pode.
export function sortearBoss(e, agora, rng, ctx) {
  const aqui = b => (mapaDaRegiao(b.regiao) || 'ilha1') === (ctx.mapa.id || 'ilha1'), ativos = (e.bosses || []).filter(b => bossAtivo(b, agora) && aqui(b)); if (ativos.length >= BOSS.max) return null;
  const L = lugares(ctx.mapa), ocupadas = new Set(ativos.map(b => b.regiao)), val = v => (typeof v === 'function' ? v() : v) || [], abertas = val(ctx.abertas), jogadores = val(ctx.jogadores);
  const livres = Object.keys(BOSSES).filter(r => abertas.includes(r) && !ocupadas.has(r) && L[r] && L[r].length), outras = livres.filter(r => r !== e[chaveDe(ctx.mapa, 'ultima')]);
  const regs = outras.length ? outras : abertas.length === 1 ? livres : [];   // não repete a última região; só quem abriu uma região só é que vê o boss voltar nela
  if (!regs.length) return null;
  const regiao = regs[Math.floor(rng() * regs.length)], def = BOSSES[regiao][Math.floor(rng() * BOSSES[regiao].length)];
  const longe = L[regiao].filter(([x, y]) => jogadores.every(([jx, jy]) => Math.hypot(jx - x, jy - y) >= BOSS.longe)); if (!longe.length) return null;
  const [x, y] = longe[Math.floor(rng() * longe.length)]; e.seq = (e.seq || 0) + 1;
  return { id: `bx${agora.toString(36)}-${e.seq}`, regiao, chefe: def.id, nome: def.nome, sp: def.sp, est: def.est, lv: def.lv, shiny: rng() < BOSS.shiny, x: x + 0.5, y: y + 0.9, de: agora, ate: agora + BOSS.dura * MIN, vida: null, quem: {}, morto: false };
}
// Anda o relógio dos bosses: tira os que já foram, e solta um novo a cada 20 a 40 minutos. Devolve true se o estado mudou.
export function passoBosses(e, agora, rng, ctx) {
  let mudou = false; e.bosses ||= [];
  const antes = e.bosses.length; e.bosses = e.bosses.filter(b => agora < Math.max(b.ate, b.lutaAte || 0) + 30 * MIN); if (e.bosses.length !== antes) mudou = true;   // a ficha fica mais meia hora, para a vida compartilhada e o pagamento
  const [a, b] = BOSS.intervalo, [p, q] = BOSS.primeiro, P = chaveDe(ctx.mapa, 'proximo'), U = chaveDe(ctx.mapa, 'ultima');
  if (e[P] == null) { e[P] = agora + (p + rng() * (q - p)) * MIN; mudou = true; }
  if (agora - e[P] > b * MIN) { e[P] = agora + (p + rng() * (q - p)) * MIN; mudou = true; }   // ficou muito tempo sem ninguém: não simula o que passou; o próximo sai daqui a pouco, com aviso
  for (let guarda = 0; agora >= e[P] && guarda < 3; guarda++) {
    const novo = sortearBoss(e, agora, rng, ctx); if (novo) { e.bosses.push(novo); e[U] = novo.regiao; }
    e[P] += (a + rng() * (b - a)) * MIN; mudou = true;
  }
  return mudou;
}
