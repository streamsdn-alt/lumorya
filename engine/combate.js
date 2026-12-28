// Combate por turnos. Puro e determinístico: recebe um gerador aleatório (rng) e devolve eventos para a tela animar.
// O servidor usa este mesmo arquivo para validar batalhas online.
import { HABILIDADES } from '../content/habilidades.js';
import { ELEMENTOS, MULT, COMBATE as C, STATUS, INICIANTE, FORMAS_DA_LUZ, ACESA_TURNOS, formaDaLuz } from '../content/regras.js';
import { MISTURA, mistura } from '../content/misturas.js';
import { JOGADA } from '../content/jogadas.js';
const MANSO = INICIANTE.manso;
import { atributos, tipos } from './criatura.js';

const mult1 = (atq, def) => !atq ? 1 : ELEMENTOS[atq].vence.includes(def) ? MULT.vantagem : ELEMENTOS[def] && ELEMENTOS[def].vence.includes(atq) ? MULT.desvantagem : MULT.neutro;
// def pode ser um tipo ou a lista de tipos de quem apanha. Contra duas luzes vale a média dos dois tipos:
// o golpe que venceria um deles pega só um pouco mais forte (×1,25), e o que venceria um e perderia do outro quase empata.
export const multElemento = (atq, def) => !Array.isArray(def) ? mult1(atq, def) : !def.length ? 1 : Math.round(def.reduce((a, d) => a + mult1(atq, d), 0) / def.length * 1000) / 1000;
// o quanto os tipos de A ameaçam B (o melhor dos tipos de A)
export const ameaca = (a, b) => Math.max(...tipos(a).map(t => multElemento(t, tipos(b))));
const novoB = () => ({ en: C.energiaInicial, status: null, imune: 0, protege: 0, buffs: {}, desvia: false, devolve: false, reforco: false, regen: 0, preso: 0, cor: null, acesa: null });
const entre = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));

export function criarBatalha(tipo, timeA, timeB) {
  const lado = time => { time.forEach(m => { m.b = novoB(); }); const ativo = time.findIndex(m => m.hp > 0); return { time, ativo, participou: new Set([time[ativo].id]) }; };
  return { tipo, lados: [lado(timeA), lado(timeB)], turno: 0, fim: null, pendente: [] };
}
export const ativo = (s, l) => s.lados[l].time[s.lados[l].ativo];
export function attr(m, k) { const b = m.b.buffs[k], st = m.b.status; return atributos(m)[k] * (1 + (b ? b.n : 0) * C.estagioBuff) * (k === 'spd' && st && STATUS[st.id].spd || 1) * (m.b.acesa && k !== 'spd' && k !== 'hp' ? FORMAS_DA_LUZ[m.b.acesa.n].forca : 1); }
// dá para acender agora? devolve o número da forma, ou -1
export const podeAcender = (s, l) => s.fim || (s.acendeu || [])[l] || ativo(s, l).hp <= 0 || ativo(s, l).b.acesa ? -1 : formaDaLuz(ativo(s, l).lv);
export const podeUsar = (m, id) => m.hab.includes(id) && HABILIDADES[id].custo <= m.b.en;

function aplicarStatus(alvo, id, rng, ev, l) {
  const st = STATUS[id];
  if (alvo.hp <= 0 || alvo.b.status || (st.trava && alvo.b.imune > 0)) return;
  alvo.b.status = { id, turnos: entre(rng, st.turnos[0], st.turnos[1]) };
  ev.push({ t: 'status', lado: l, id });
}
function buff(m, k, n, ev, l) {
  const b = m.b.buffs[k] || { n: 0, t: 0 }, novo = Math.max(-C.estagioLimite, Math.min(C.estagioLimite, b.n + n));
  m.b.buffs[k] = { n: novo, t: C.buffTurnos };
  ev.push({ t: 'buff', lado: l, attr: k, n: novo, mudou: novo !== b.n });
}
function ferir(s, l, v, ev, extra) {
  const m = ativo(s, l), fica = l === 1 && s.contida ? 1 : 0; v = Math.min(m.hp - fica, Math.max(1, Math.round(v))); if (v <= 0) return; m.hp -= v;   // contida: sempre sobra 1 de vida na criatura selvagem
  ev.push({ t: 'dano', lado: l, v, ...extra });
  if (m.hp <= 0) { m.b.status = null; ev.push({ t: 'desmaiou', lado: l }); }
}

const positivos = m => { for (const k in m.b.buffs) if (m.b.buffs[k].n > 0) delete m.b.buffs[k]; };
// a condição que cada luz deixa: alguns golpes batem mais forte em quem já está com ela
export const CONDICAO_DA_LUZ = { rubra: 'queimando', ambar: 'travado', dourada: 'cego', boreal: 'lento', anil: 'lento', violeta: 'confuso', verdante: 'lento' };
const SORTEADOS = ['queimando', 'lento', 'cego', 'confuso'];
export function dano(eu, alvo, h, rng, o = {}) {
  const f = h.efeito || {}, crit = rng() < C.critChance, a = attr(eu, f.usa || 'atk'), d = f.ignora ? atributos(alvo).def * 0.5 : attr(alvo, 'def'), mult = multElemento(h.el, tipos(alvo));
  let v = h.poder * Math.pow(a / d, C.expoenteRazao) * (C.danoBase + eu.lv * C.danoPorNivel) * mult * (crit ? C.critMult : 1) * (C.variacao[0] + rng() * (C.variacao[1] - C.variacao[0]));
  if (o.apoio) v *= o.apoio > 0 ? Math.max(1, 1 / mult) : INICIANTE.apoio.recebe * Math.min(1, 1 / mult);
  if (o.mistura) v *= o.mistura; if (o.acesa === h.el) v *= 1.3; if (o.contida) v *= C.conter; if (o.reforco) v *= C.reforco; if (f.brecha && alvo.b.status && alvo.b.status.id === CONDICAO_DA_LUZ[h.el]) v *= C.brecha; if (alvo.b.protege > 0) v *= C.protecao;
  if (o.turno > C.fadigaApos) v *= 1 + (o.turno - C.fadigaApos) * C.fadigaPorTurno;   // luta longa: os golpes pesam cada vez mais
  return { v, crit, mult };
}
function usar(s, l, id, rng, ev) {
  const eu = ativo(s, l), o = 1 - l, alvo = ativo(s, o), h = HABILIDADES[id], f = h.efeito || {}, st = eu.b.status;
  if (st && STATUS[st.id].trava) {   // perde a vez, e fica imune por dois turnos
    ev.push({ t: 'travado', lado: l, id: st.id }); eu.b.status = null; eu.b.imune = C.resistenciaTurnos + 1; ev.push({ t: 'passou', lado: l, id: st.id }); return;
  }
  if (h.jogada && s.sofreu >= JOGADA.quebra * atributos(eu).hp) { ev.push({ t: 'quebrou', lado: l }); return; }   // a jogada do mestre foi interrompida neste turno
  if (!podeUsar(eu, id)) { ev.push({ t: 'falhou', lado: l }); return; }
  if (st && STATUS[st.id].seFere && rng() < STATUS[st.id].seFere) {   // confuso: acerta a si mesmo
    ev.push({ t: 'confundiu', lado: l }); ferir(s, l, 40 * (C.danoBase + eu.lv * C.danoPorNivel), ev, { confuso: true }); return;
  }
  eu.b.en -= h.custo; ev.push({ t: 'usa', lado: l, hab: id });
  let total = 0, acertou = true, mis = null; const regra = s.regra ? s.regra.id : null;
  if (h.tipo === 'ataque') {
    const reforco = eu.b.reforco; eu.b.reforco = false;
    if (alvo.b.desvia) { alvo.b.desvia = false; if (!f.certeiro) { acertou = false; ev.push({ t: 'desviou', lado: o }); } }
    if (acertou && st && STATUS[st.id].erra && !f.certeiro && rng() < STATUS[st.id].erra) { acertou = false; ev.push({ t: 'errou', lado: l }); }
    if (acertou && regra === 'bruma' && !f.certeiro && rng() < 0.2) { acertou = false; ev.push({ t: 'errou', lado: l }); }
    if (acertou) {
      mis = alvo.b.cor && mistura(alvo.b.cor.el, h.el); if (mis) { ev.push({ t: 'mistura', lado: o, a: alvo.b.cor.el, b: h.el, nome: mis.nome, frase: mis.frase }); alvo.b.cor = null; }
      const forca = mis ? MISTURA.forca * (regra === 'eco' ? 1.35 : 1) : 0;
      for (let i = 0; i < (f.golpes || 1) && alvo.hp > 0; i++) { const d = dano(eu, alvo, h, rng, { reforco, mistura: forca, acesa: regra === 'acesa' ? s.regra.el : null, contida: l === 0 && s.contida, turno: s.turno, apoio: s.apoio ? (l === 0 ? 1 : -1) : 0 }), antes = alvo.hp; ferir(s, o, d.v, ev, { crit: d.crit, mult: d.mult, protegido: alvo.b.protege > 0 }); total += antes - alvo.hp; }
      if (!mis && h.el && alvo.hp > 0) alvo.b.cor = { el: h.el, t: MISTURA.turnos }; if (l === 0) s.sofreu = (s.sofreu || 0) + total + (mis ? JOGADA.quebra * atributos(alvo).hp : 0);   // mistura sempre quebra a jogada do mestre
      if (alvo.b.devolve && total) { alvo.b.devolve = false; ev.push({ t: 'devolveu', lado: o }); ferir(s, l, total * C.devolve, ev, { devolvido: true }); }
    }
  }
  if (!acertou) return;   // errou: nada do resto do golpe acontece
  const nele = alvo.hp > 0, emMim = eu.hp > 0;
  for (const q of mis ? [f, mis.efeito] : [f]) { if (nele) noAlvo(q); if (emMim) emSi(q); }
  function noAlvo(f) {
    const cond = f.sorteia ? SORTEADOS[Math.floor(rng() * SORTEADOS.length)] : f.status; if (cond && rng() < (f.chance ?? 1)) aplicarStatus(alvo, cond, rng, ev, o);
    for (const k in f.baixa || {}) buff(alvo, k, f.baixa[k], ev, o);
    if (f.apaga) { positivos(alvo); ev.push({ t: 'apagou', lado: o }); }
    if (f.tira) { const v = Math.min(alvo.b.en, f.tira); if (v) { alvo.b.en -= v; ev.push({ t: 'energia', lado: o, v: -v }); } }
    if (f.prende) { alvo.b.preso = C.prendeTurnos + 1; ev.push({ t: 'prendeu', lado: o }); }
  }
  function emSi(f) {
    if (eu.hp <= 0) return; for (const k in f.sobe || {}) buff(eu, k, f.sobe[k], ev, l);
    if (f.limpa && eu.b.status) { ev.push({ t: 'passou', lado: l, id: eu.b.status.id }); eu.b.status = null; }
    if (f.energia) { eu.b.en = Math.min(C.energiaMax, eu.b.en + f.energia); ev.push({ t: 'energia', lado: l, v: f.energia }); }
    if (f.protege) { eu.b.protege = f.protege + 1; ev.push({ t: 'protege', lado: l }); }
    if (f.desvia) { eu.b.desvia = true; ev.push({ t: 'pronto', lado: l, que: 'desvia' }); } if (f.devolve) { eu.b.devolve = true; ev.push({ t: 'pronto', lado: l, que: 'devolve' }); } if (f.reforco) { eu.b.reforco = true; ev.push({ t: 'pronto', lado: l, que: 'reforco' }); }
    if (f.regen) { eu.b.regen = C.regenTurnos; ev.push({ t: 'pronto', lado: l, que: 'regen' }); }
    curar(eu, l, f.cura ? atributos(eu).hp * f.cura : f.dreno ? total * f.dreno : 0, ev, s);
    if (f.recuo && total) ferir(s, l, total * f.recuo, ev, { recuo: true });
  }
}
function curar(m, l, q, ev, s) { if (!q || m.hp <= 0 || (s && s.regra && s.regra.id === 'parada')) return; const v = Math.min(atributos(m).hp - m.hp, Math.round(q)); if (v > 0) { m.hp += v; ev.push({ t: 'cura', lado: l, v }); } }

function trocar(s, l, i, ev) {
  const L = s.lados[l], m = L.time[i];
  if (!m || m.hp <= 0 || i === L.ativo) return false;
  L.time[L.ativo].b.acesa = null;   // quem sai de campo apaga
  L.ativo = i; L.participou.add(m.id); ev.push({ t: 'troca', lado: l, i });
  return true;
}
const vivo = (s, l) => s.lados[l].time.some(m => m.hp > 0);
// A vida de quem está em campo, de cada lado, ANTES dos eventos de um turno (o estado s já é o do fim do turno).
// Desfaz danos e curas de trás para a frente; para na última troca de cada lado, porque antes dela quem estava em campo era outro.
// Serve para a tela mostrar a barra descendo só quando o golpe acerta. Não muda nada no estado.
export function vidaAntes(s, ev) {
  const v = [0, 1].map(l => ativo(s, l).hp), parado = [false, false];
  for (let i = ev.length - 1; i >= 0; i--) { const e = ev[i], l = e.lado; if (l == null || parado[l]) continue; if (e.t === 'troca') parado[l] = true; else if (e.t === 'dano') v[l] += e.v; else if (e.t === 'cura') v[l] -= e.v; }
  return v;
}
function checarFim(s, ev) {
  if (s.fim != null) return;
  const a = vivo(s, 0), b = vivo(s, 1);
  if (a && b) { s.pendente = [0, 1].filter(l => ativo(s, l).hp <= 0); return; }
  s.fim = { vencedor: a ? 0 : b ? 1 : 1 }; s.pendente = []; ev.push({ t: 'fim', vencedor: s.fim.vencedor });
}

// Um turno. acoes[lado] = { t: 'hab', id } | { t: 'troca', i } | { t: 'fugir' } | { t: 'passa' } (item e pilha passam a vez; quem chama aplica o efeito antes)
export function resolverTurno(s, acoes, rng) {
  const ev = [];
  if (s.fim != null || s.pendente.length) return ev;
  s.turno++; s.sofreu = 0; s.contida = s.tipo === 'selvagem' && acoes[0].t === 'hab' ? !!acoes[0].contida : !!s.contida;
  for (const l of [0, 1]) {   // trocas e fuga vêm antes dos golpes
    const a = acoes[l];
    if ((a.t === 'troca' || a.t === 'fugir') && ativo(s, l).b.preso > 0) { ev.push({ t: 'preso', lado: l }); continue; }
    if (a.t === 'troca') { if (trocar(s, l, a.i, ev)) { const m = ativo(s, l); m.b.en = Math.min(C.energiaMax, m.b.en + MISTURA.entrada); } }   // quem entra por escolha já chega com um pouco mais de energia
    else if (a.t === 'fugir' && s.tipo === 'selvagem') {
      const ok = rng() < C.fugaBase + (attr(ativo(s, l), 'spd') > attr(ativo(s, 1 - l), 'spd') ? 0.2 : 0);
      ev.push({ t: 'fuga', lado: l, ok }); if (ok) { s.fim = { fugiu: l }; return ev; }
    }
  }
  for (const l of [0, 1]) if (acoes[l].t === 'hab' && acoes[l].acende && podeAcender(s, l) >= 0) { const n = podeAcender(s, l); (s.acendeu ||= [])[l] = true; ativo(s, l).b.acesa = { n, t: ACESA_TURNOS }; ev.push({ t: 'acendeu', lado: l, n }); }   // antes dos golpes: já vale neste turno
  const inv = s.regra && s.regra.id === 'correnteza' ? -1 : 1, depois = l => +!!(HABILIDADES[acoes[l].id] || {}).jogada;   // a jogada do mestre sai sempre por último: dá tempo de responder
  const ordem = [0, 1].filter(l => acoes[l].t === 'hab').sort((x, y) => depois(x) - depois(y) || inv * (attr(ativo(s, y), 'spd') - attr(ativo(s, x), 'spd')) || (rng() < 0.5 ? -1 : 1));
  for (const l of ordem) if (ativo(s, l).hp > 0 && ativo(s, 1 - l).hp > 0) usar(s, l, acoes[l].id, rng, ev);
  for (const l of [0, 1]) {   // fim do turno: condições, durações, energia
    const m = ativo(s, l), b = m.b; if (m.hp <= 0) continue;
    if (b.status) {
      const st = STATUS[b.status.id];
      if (st.dano) { ev.push({ t: 'sofre', lado: l, id: b.status.id }); ferir(s, l, atributos(m).hp * st.dano, ev, { status: b.status.id }); }
      if (m.hp > 0 && b.status && !st.trava && --b.status.turnos <= 0) { ev.push({ t: 'passou', lado: l, id: b.status.id }); b.status = null; }
    }
    if (m.hp <= 0) continue;
    if (b.regen > 0) { b.regen--; curar(m, l, atributos(m).hp * C.regen, ev, s); }
    if (b.imune > 0) b.imune--; if (b.preso > 0) b.preso--;
    if (b.protege > 0) b.protege--;
    for (const k in b.buffs) if (--b.buffs[k].t <= 0) delete b.buffs[k];
    if (b.cor && --b.cor.t <= 0) b.cor = null;
    if (b.acesa && --b.acesa.t <= 0) { b.acesa = null; ev.push({ t: 'apagou_luz', lado: l }); }
    b.en = Math.min(C.energiaMax, b.en + C.energiaPorTurno + (s.regra && s.regra.id === 'fartura' ? 1 : 0));
  }
  checarFim(s, ev);
  return ev;
}
// Depois de um desmaio, o lado escolhe quem entra.
export function substituir(s, l, i) {
  const ev = []; if (!s.pendente.includes(l) || !trocar(s, l, i, ev)) return ev;
  s.pendente = s.pendente.filter(x => x !== l); return ev;
}
export function encerrar(s) { for (const L of s.lados) for (const m of L.time) delete m.b; }

// IA: nivel -1 = filhote manso (quase sempre só o golpe básico; engine/sessao.js decide quem é), 0 = selvagem (meio aleatória), 1 = lumeiro (melhor golpe, troca em desvantagem), 2 = chefe (também guarda energia para o golpe forte)
export function acaoIA(s, l, rng, nivel = 0) {
  const eu = ativo(s, l), alvo = ativo(s, 1 - l), L = s.lados[l];
  const falta = 1 - eu.hp / atributos(eu).hp, nota = id => {   // quanto vale cada golpe agora
    const h = HABILIDADES[id], f = h.efeito || {}, sobe = f.sobe && !Object.keys(f.sobe).some(k => eu.b.buffs[k]) ? 34 * Object.keys(f.sobe).length : 0;
    let n = h.poder * multElemento(h.el, tipos(alvo)) * (f.golpes || 1) * (f.brecha && alvo.b.status ? 1.3 : 1) * (h.poder && alvo.b.cor && mistura(alvo.b.cor.el, h.el) ? 1.4 : 1);
    if (f.status && !alvo.b.status) n += 14 * (f.chance ?? 1); if (f.cura) n += falta > 0.45 ? 75 : 0; if (f.regen && eu.b.regen <= 0) n += falta > 0.2 ? 48 : 12;
    if (f.protege && eu.b.protege <= 0) n += 40; if (f.desvia && !eu.b.desvia) n += 38; if (f.devolve && !eu.b.devolve) n += 38; if (f.reforco && !eu.b.reforco) n += 40; if (f.energia && eu.b.en < 5) n += 30; if (f.apaga && Object.values(alvo.b.buffs).some(q => q.n > 0)) n += 20;
    return n + sobe;
  };
  const opcoes = eu.hab.filter(id => podeUsar(eu, id));
  if (nivel >= 1 && !(eu.b.preso > 0) && ameaca(alvo, eu) > 1 && eu.hp < atributos(eu).hp * 0.6) {
    const i = L.time.findIndex((m, j) => j !== L.ativo && m.hp > 0 && ameaca(alvo, m) <= 1);
    if (i >= 0 && rng() < 0.6) return { t: 'troca', i };
  }
  if (!opcoes.length) return { t: 'passa' };
  if (nivel < 0) { const basico = opcoes.find(id => HABILIDADES[id].custo === 0); if (basico && rng() < MANSO) return { t: 'hab', id: basico }; }
  if (nivel === 0 && rng() < 0.4) return { t: 'hab', id: opcoes[Math.floor(rng() * opcoes.length)] };
  return { t: 'hab', id: opcoes.reduce((a, b) => nota(b) > nota(a) ? b : a) };
}
