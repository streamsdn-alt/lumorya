// Os golpes. Cada criatura tem quatro (básico, marca, segunda luz e luz plena), lidos do código curto de content/dados.js.
// tipo: 'ataque' ou 'suporte' · poder: a força de cada golpe · efeito: o que mais ele faz (ver `ler`) · desc: a frase do documento
import { CRIATURAS } from './dados.js';
import { ASTROS } from './astros.js';
import { GOLPES_DO_GUARDIAO } from './galeria.js';
import { JOGADAS } from './jogadas.js';
const UM = { q: ['status', 'queimando'], l: ['status', 'lento'], c: ['status', 'cego'], t: ['prende', true], z: ['desvia', true], i: ['ignora', true], n: ['certeiro', true], m: ['reforco', true], b: ['apaga', true], s: ['limpa', true], w: ['regen', true], F: ['devolve', true], j: ['brecha', true], U: ['usa', 'def'], W: ['usa', 'spd'], u: ['sorteia', true] };
const NUM = { p: v => ({ status: 'travado', chance: v / 100 }), f: v => ({ status: 'confuso', chance: v / 100 }), x: v => ({ golpes: v }), g: v => ({ protege: v }), h: v => ({ cura: v / 100 }), r: v => ({ dreno: v / 100 }), k: v => ({ recuo: v / 100 }) };
const ATTR = { A: 'atk', D: 'def', V: 'spd' };
export function ler(codigo) {
  let poder = 0; const f = {};
  for (const t of codigo.split(/\s+/).filter(Boolean)) {
    const a = /^([ADV])([+\-~])(\d)?$/.exec(t), e = /^e([+-])(\d+)$/.exec(t), n = /^([a-z])([\d.]+)$/.exec(t);
    if (t[0] === 'd' && n) poder = +n[2];
    else if (a) { const k = ATTR[a[1]], v = +(a[3] || 1); if (a[2] === '-') (f.baixa ||= {})[k] = -v; else (f.sobe ||= {})[k] = a[2] === '+' ? v : -v; }
    else if (e) f[e[1] === '+' ? 'energia' : 'tira'] = +e[2];
    else if (n && NUM[n[1]]) Object.assign(f, NUM[n[1]](+n[2]));
    else if (UM[t]) f[UM[t][0]] = UM[t][1];
    else throw new Error('Código de golpe desconhecido: ' + t);
  }
  return { poder, efeito: f };
}
// O desenho de cada luz na batalha (client/batalha/efeitos.js e as pinturas dos golpes)
export const VISUAL_DO_ELEMENTO = { rubra: 'labareda', ambar: 'pedras', dourada: 'raio', verdante: 'folhas', boreal: 'gelo', anil: 'onda', violeta: 'sombra' };
export const HABILIDADES = Object.fromEntries([...CRIATURAS, ...ASTROS].flatMap(c => c.golpes.map((g, k) => {
  const { poder, efeito } = ler(g.codigo); return [`${c.id}_${k}`, { nome: g.nome, el: c.luz, slot: g.slot, tipo: poder ? 'ataque' : 'suporte', poder, custo: g.energia, nivel: g.nivel, efeito, desc: g.efeito + '.', cena: g.tela, visual: VISUAL_DO_ELEMENTO[c.luz] }];
})));
for (const id in JOGADAS) Object.defineProperty(HABILIDADES, 'gm_' + id, { enumerable: false, value: { ...JOGADAS[id].golpe, visual: VISUAL_DO_ELEMENTO[JOGADAS[id].golpe.el] } });   // 0.10.0: a jogada de cada mestre
for (const [id, h] of GOLPES_DO_GUARDIAO) Object.defineProperty(HABILIDADES, id, { enumerable: false, value: h });   // 0.9.0: só do Guardião, fora das listas de golpes
// Prismas: um por luz. O comum ensina um golpe de Marca daquela luz; o lendário, a luz plena do lendário dela (content/itens.js).
const FORTE = c => ler(c.golpes[1].codigo).poder, dosPrismas = luz => CRIATURAS.filter(c => c.luz === luz && c.fases.length > 1);
export const PRISMAS = Object.fromEntries([...new Set(CRIATURAS.map(c => c.luz))].map(luz => { const L = dosPrismas(luz), c = [...L].sort((a, b) => FORTE(b) - FORTE(a))[0], g = CRIATURAS.find(q => q.luz === luz && q.fases.length === 1); return [luz, { comum: `${c.id}_1`, lendario: g ? `${g.id}_3` : null }]; }));
