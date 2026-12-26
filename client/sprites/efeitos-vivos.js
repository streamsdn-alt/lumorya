// O que se mexe em volta de cada criatura (1.24): brasas, bolhas, faíscas, folhas, neve, fumaça, o jato da baleia…
// Nada fica guardado: tudo sai do tempo, então não pesa na memória e não precisa de limpeza. Poucos pontos, discretos; no modo leve e com menos movimento, nada.
import { ESPECIES } from '../../content/especies.js';

const PADRAO = { fogo: 'brasas', agua: 'bolhas', gelo: 'flocos', raio: 'raios', vento: 'fios', planta: 'folhas', pedra: 'poeira', metal: 'brilho', sombra: 'fiapos', luta: 'poeira' };
const SO_DELE = {
  baleim: 'jato', fumix: ['fumaca', 'fumaca', 'fumaca+brasas'], carvim: ['brasas', 'brasas+fumaca', 'brasas+fumaca'], fornim: ['fumaca', 'fumaca', 'fumaca+brasas'], latinha: ['brilho', 'brilho', 'fumaca'], camelim: ['poeira', 'poeira', 'brilho'],
  estrelim: 'brilho', ostrim: 'brilho', lumaris: 'bolhas+brilho', vagalim: 'luz', solim: 'luz', esporim: 'esporos', velim: 'brasasroxas', lobreu: 'brasasroxas', tochim: 'brasas', girim: ['folhas', 'folhas', 'brasas'], ancorim: 'bolhas+fiapos', trovim: ['raios', 'raios', 'raios'],
  nimbu: 'fiosroxos', sinim: 'som', galim: 'poeira', cativim: 'fios', cervalva: 'flocos+folhas', miragrifo: 'fios+brasas', serpelago: 'bolhas', conchim: 'bolhas', arraim: 'bolhas+fios', gotal: 'pingos', tormentigre: 'raios', colossucata: 'fumaca+brilho',
};
export function efeitosDe(sp, est = 0) { const e = SO_DELE[sp]; return ((Array.isArray(e) ? e[Math.min(est, e.length - 1)] : e) || PADRAO[ESPECIES[sp].el] || '').split('+').filter(Boolean); }
export const EFEITOS = { desliga: false };                             // ligado pelo jogo no modo leve ou com menos movimento
const sorte = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

// P(i, n, ritmo): a partícula i está em f (0 a 1) da vida dela, na volta v
const F = {
  brasas: (q, cor = ['#ffe27a', '#ff9a2e', '#e2492d']) => q.varias(4, 0.55, (f, a, b) => q.ponto((a - 0.5) * q.L * 0.7 + Math.sin(f * 6 + b * 6) * 3, -q.A * (0.55 + 0.6 * f), f < 0.7 ? 2 : 1, cor[Math.min(2, Math.floor(f * 3))], 1 - f * 0.7)),
  brasasroxas: q => F.brasas(q, ['#f0d8ff', '#b57bff', '#6b3fd0']),
  fumaca: q => q.varias(4, 0.4, (f, a, b) => q.ponto((a - 0.5) * 6 + Math.sin(f * 4 + b * 6) * 3 + f * 5, -q.A * (0.94 + 0.4 * f), 3 + f * 4, b > 0.5 ? '#b9b3bf' : '#928b9c', 0.55 * (1 - f))),
  bolhas: q => q.varias(3, 0.4, (f, a, b) => { const x = (a - 0.5) * q.L * 1.1 + Math.sin(f * 9 + b * 6) * 2, y = -q.A * (0.2 + 0.95 * f), t = 2 + Math.round(b * 2); if (f < 0.94) { q.ponto(x, y, t + 1, '#4f9ee0', 0.75); q.ponto(x, y, t - 1, '#e6fbff', 0.95); } else { q.ponto(x - 3, y, 1, '#e6fbff', 0.9); q.ponto(x + 3, y, 1, '#e6fbff', 0.9); } }),
  pingos: q => q.varias(3, 0.7, (f, a) => { const l = a < 0.5 ? -1 : 1; q.ponto(l * q.L * (0.36 + 0.24 * f), -q.A * (0.6 + 0.5 * f - 1.1 * f * f), 2, '#a9e2ff', 1 - f * 0.4); }),
  // a baleia solta um jato a cada poucos segundos: sobe, abre e cai em gotas
  jato(q) {
    const c = q.t % 4.2, x0 = q.v === 'F' || q.v === 'C' ? 0 : q.lado * -q.L * 0.1, y0 = -q.topoCostas; if (c > 1.9) return; const alto = 13 + q.L * 0.12;
    for (let i = 0; i < 12; i++) { const f = (c - i * 0.07) / 0.85; if (f < 0 || f > 1) continue; const l = (i % 5 - 2) / 2; q.ponto(x0 + l * 9 * f, y0 - Math.sin(Math.min(1, f * 1.08) * Math.PI * 0.92) * alto, i % 3 ? 2 : 3, i % 2 ? '#e6fbff' : '#8fd0ff', 1 - f * 0.35); }
    if (c < 1.1) for (let i = 0; i < 4; i++) q.ponto(x0, y0 - i * 3 - Math.floor(c * 14) % 2, 2, '#d8f4ff', 0.9);
  },
  flocos: q => q.varias(4, 0.3, (f, a, b) => q.ponto((a - 0.5) * q.L * 1.2 + Math.sin(f * 5 + b * 6) * 3, -q.A * (1.12 - 1.1 * f), b > 0.6 ? 2 : 1.4, b > 0.4 ? '#ffffff' : '#bfeaff', f < 0.1 || f > 0.85 ? 0.5 : 0.95)),
  // um raiozinho em zigue-zague, rápido, ora de um lado, ora do outro
  raios: q => { for (let i = 0; i < 2; i++) { const c = q.t * 0.7 + i * 0.5, v = Math.floor(c), f = (c - v) * 1.45; if (f > 0.16) continue; const l = sorte(v, i) < 0.5 ? -1 : 1, x = l * q.L * 0.52, y = -q.A * (0.35 + 0.5 * sorte(v, i + 5)); [[0, 0], [2, 2], [0, 4], [3, 6], [1, 8]].forEach(([dx, dy]) => { q.ponto(x + l * dx, y + dy, 2.6, '#ffd23c', 0.9); q.ponto(x + l * dx, y + dy, 1.2, '#fffbe0', 1); }); } },
  fios: (q, cor = '#ffffff') => q.varias(2, 0.38, (f, a) => { const x = q.L * (0.75 - 1.5 * f) * -q.lado, y = -q.A * (0.2 + 0.7 * a); for (let k = 0; k < 6; k++) q.ponto(x + q.lado * -k * 2, y + Math.sin(k * 0.8 + f * 6) * 1.6, 1, cor, 0.75 * Math.sin(f * Math.PI)); }),
  fiosroxos: q => F.fios(q, '#e9dcff'),
  folhas: q => q.varias(2, 0.22, (f, a, b) => { const x = (a - 0.5) * q.L + Math.sin(f * 8 + b * 6) * 5, y = -q.A * (0.95 * (1 - f)), l = Math.cos(f * 8 + b * 6) > 0 ? 1 : -1; q.ponto(x, y, 2, b > 0.5 ? '#7ddc5a' : '#4fae48', f > 0.85 ? 0.5 : 1); q.ponto(x + l * 2, y - 1, 1.4, '#2f7d3c', f > 0.85 ? 0.5 : 1); }),
  esporos: q => q.varias(4, 0.25, (f, a, b) => q.ponto((a - 0.5) * q.L * 1.1 + Math.sin(f * 4 + b * 6) * 4, -q.A * (0.5 + 0.7 * f), 1.5, b > 0.5 ? '#c9fff0' : '#5fe0c0', 0.9 * Math.sin(f * Math.PI))),
  poeira: q => q.varias(2, 0.3, (f, a, b) => { if (f > 0.5) return; const l = a < 0.5 ? -1 : 1; q.ponto(l * q.L * (0.34 + 0.4 * f), -1 - 7 * f * (1 - f) * 2 - b * 2, 2, '#e6d3a8', 0.7 * (1 - f * 2)); }),
  brilho: q => q.varias(2, 0.36, (f, a, b) => { if (f > 0.3) return; const x = (a - 0.5) * q.L * 0.7, y = -q.A * (0.3 + 0.6 * b), k = Math.sin(f / 0.3 * Math.PI), r = Math.round(k * 3); q.ponto(x, y, 1.6, '#ffffff', 1); for (let i = 1; i <= r; i++) { q.ponto(x + i, y, 1, '#ffffff', 0.8); q.ponto(x - i, y, 1, '#ffffff', 0.8); q.ponto(x, y + i, 1, '#ffffff', 0.8); q.ponto(x, y - i, 1, '#ffffff', 0.8); } }),
  luz: q => q.varias(4, 0.3, (f, a, b) => { const g = a * 6.28 + f * 2; q.ponto(Math.cos(g) * q.L * 0.6, -q.A * 0.5 + Math.sin(g) * q.A * 0.5, 2, b > 0.5 ? '#fff3a8' : '#ffcf4a', Math.sin(f * Math.PI)); }),
  fiapos: q => q.varias(4, 0.4, (f, a, b) => q.ponto((a - 0.5) * q.L * 0.95 + Math.sin(f * 5 + b * 6) * 3, -q.A * 0.6 * f, 3 - f * 2, b > 0.5 ? '#8f6bff' : '#3d2a63', 0.75 * (1 - f))),
  som: q => { const c = q.t % 2.6; if (c > 0.8) return; const r = 0.5 + c * 0.35; for (const l of [-1, 1]) for (let k = -2; k <= 2; k++) q.ponto(l * q.L * r * Math.cos(k * 0.3), -q.A * 0.45 + Math.sin(k * 0.3) * q.L * r, 1.2, '#fff3a8', 1 - c); },
};
// x, y = os pés; escala = a do desenho; lado = para onde olha (-1 esquerda, 1 direita); med = largura, altura e linha das costas da vista
export function efeitoVivo(c, m, x, y, tempo, escala, lado, med, v) {
  if (EFEITOS.desliga) return; const n = m.id ? sorte(String(m.id).length + String(m.id).charCodeAt(String(m.id).length - 1), 3) * 9 : m.est || 0, t = tempo + n;
  const q = { L: med.L, A: med.A, topoCostas: med.A - med.topo * 0.35, lado, v, t,
    ponto(dx, dy, tam, cor, alfa) { const p = Math.max(1, Math.round(tam * escala)); c.globalAlpha = Math.max(0, Math.min(1, alfa)); c.fillStyle = cor; c.fillRect(Math.round(x + dx * escala - p / 2), Math.round(y + dy * escala - p / 2), p, p); },
    varias(quantas, ritmo, faz) { for (let i = 0; i < quantas; i++) { const k = t * ritmo + i / quantas, volta = Math.floor(k); faz(k - volta, sorte(volta, i + 1), sorte(volta + 9, i + 4)); } } };
  const antes = c.globalAlpha; for (const e of efeitosDe(m.sp, m.est || 0)) F[e](q); c.globalAlpha = antes;
}
export const NOMES_DOS_EFEITOS = Object.keys(F);
