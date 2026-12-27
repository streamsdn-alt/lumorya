// 1.18: são sete camadas, cada uma andando conforme a distância (client/batalha/camadas.js): céu, serra, relevo, beira, chão, o que voa na frente e o
// primeiro plano. A luz acompanha a hora do jogo e cada região tem a sua vida (aves, peixes, torcida, vaga-lumes...).
import { mistura, luzDaHora, ceuDaHora, beira, primeiroPlano, vidaDeTras, vidaDoChao } from './camadas.js';
// Fundo da batalha em três camadas, com leve movimento:
//   1. longe  — o céu e o que passa nele (nuvens, fumaça, estrelas), bem devagar;
//   2. meio   — o relevo da região (morros, pinheiros, o vulcão, os picos, as colunas), que balança um pouco, como quem respira;
//   3. perto  — o que voa na frente de tudo: cinzas no Vulcão, neve no Pico, folhas na Floresta, pólen nos Campos...
// O céu, o relevo e o chão são desenhados uma vez por batalha e guardados; por quadro são três imagens e umas vinte partículas.
export const FUNDO = {   // [céu alto, céu baixo, morro, chão, chão escuro]
  campo: ['#8fd3ff', '#d4f1ff', '#6bb86a', '#86cf73', '#5fae58'], bosque: ['#7cc3b0', '#c6ecd6', '#3f8a52', '#5fae58', '#3f8a52'], lago: ['#8fd3ff', '#e3f6ff', '#6bb86a', '#ecd798', '#d1b874'],
  pedreira: ['#b9c6d6', '#e6ecf2', '#8f897e', '#a9a297', '#857f74'], vulcao: ['#4a2430', '#b5523a', '#3d2a30', '#6b5153', '#4e3a3d'], pico: ['#a9cdea', '#eef6fb', '#c9dcea', '#eef4f8', '#c5d6e2'],
  ruinas: ['#241a3d', '#55438a', '#352a55', '#52447a', '#3a2f5c'], arena: ['#3b2a6b', '#a8688a', '#8a7a66', '#d8c6a4', '#b3a07e'], vila: ['#8fd3ff', '#d4f1ff', '#6bb86a', '#cfc4b0', '#a89d8a'],
  // 1.16, Ilha do Vitral
  porto_arca: ['#7fd0ff', '#d9f4ff', '#3fa35a', '#c69c64', '#a47c48'], praia: ['#7fd0ff', '#d9f4ff', '#3fa35a', '#f5e1a4', '#dcc27e'], mangue: ['#86c9b4', '#d4eedd', '#4f8a52', '#7d8a5c', '#5f6c44'],
  bambuzal: ['#9fdcc0', '#e2f6e4', '#5fae58', '#8ed36c', '#69b455'], dunas: ['#ffd27a', '#fff0c4', '#e0a850', '#efc166', '#d19f48'], turbinas: ['#8fd3ff', '#e3f6ff', '#8fbf5a', '#b3d063', '#8fae48'],
  sucata: ['#a8a4b0', '#e0d6cc', '#6e6470', '#96725e', '#74574a'], baia: ['#4a5a8a', '#b9a8c9', '#4b4a55', '#a9cfc6', '#84aba2'], arena2: ['#2a2f5c', '#7a6aa8', '#6a6a7a', '#c9c2b4', '#a39c90'],
  // Lumorya 0.6.0: só aparecem se a pintura da região não abrir
  canion: ['#8fd0f0', '#ffe2b0', '#c8743a', '#df9a5e', '#b87440'], ruinas2: ['#241a3d', '#55438a', '#352a55', '#52447a', '#3a2f5c'], fenda: ['#1a1230', '#4a2a78', '#2a2040', '#574a6e', '#3a3050'], torre: ['#12324a', '#1f6a78', '#2c5a74', '#5f93a4', '#3f7488'], galeria: ['#241a3d', '#55438a', '#352a55', '#52447a', '#3a2f5c'], salao: ['#241a3d', '#55438a', '#352a55', '#52447a', '#3a2f5c'], altar: ['#9ad4ff', '#fff4d8', '#dcd4e8', '#eef0f6', '#c8c4d8'], vitral: ['#8fc8ff', '#eadcff', '#8f80b0', '#cdc6d6', '#a49ab4'], cais: ['#7fd0ff', '#d9f4ff', '#3fa35a', '#ecd798', '#d1b874'],
};
// no céu, na água e nas estrelas, as regiões novas se comportam como uma das antigas (o relevo é de cada uma)
const COMO = { canion: 'pedreira', ruinas2: 'ruinas', fenda: 'ruinas', altar: 'pico', torre: 'ruinas', galeria: 'ruinas', salao: 'ruinas', vitral: 'ruinas', cais: 'lago', arena2: 'arena', baia: 'ruinas', sucata: 'pedreira', dunas: 'campo', turbinas: 'campo', praia: 'campo', porto_arca: 'vila', mangue: 'bosque', bambuzal: 'bosque' };
// O que voa na frente, por região: [quantas, cores, queda (px/s; negativo sobe), vento (px/s), balanço (px), tamanho]
export const PERTO = {
  vulcao: { nome: 'cinzas', n: 22, cores: ['#b8a8a0', '#8a7a78', '#ff8a2e', '#ffc93c'], cai: 14, vento: -9, balanco: 5, sobeBrasa: true },
  pico: { nome: 'neve', n: 26, cores: ['#ffffff', '#e6f2fa'], cai: 26, vento: -12, balanco: 4 },
  bosque: { nome: 'folhas', n: 12, cores: ['#7fd06a', '#d9b84a', '#4f9d57'], cai: 15, vento: 10, balanco: 9, folha: true },
  campo: { nome: 'pólen', n: 9, cores: ['#fffbe0', '#fff3a0'], cai: -3, vento: 12, balanco: 5 },
  vila: { nome: 'pétalas', n: 7, cores: ['#ffd0e0', '#fff3d6'], cai: 9, vento: 8, balanco: 7, folha: true },
  lago: { nome: 'brilhos', n: 10, cores: ['#ffffff', '#d4f1ff'], cai: 0, vento: 3, balanco: 2, pisca: true },
  pedreira: { nome: 'poeira', n: 12, cores: ['#d8cdb8', '#bfb6a6'], cai: 2, vento: 34, balanco: 3 },
  ruinas: { nome: 'névoa', n: 12, cores: ['#b9a6ff', '#8f7fd6'], cai: -6, vento: 4, balanco: 6, pisca: true },
  arena: { nome: 'poeira dourada', n: 10, cores: ['#ffe9a8', '#ffc93c'], cai: -4, vento: 6, balanco: 5, pisca: true },
  porto_arca: { nome: 'maresia', n: 7, cores: ['#ffffff', '#d9f4ff'], cai: -2, vento: 12, balanco: 4, pisca: true },
  praia: { nome: 'maresia', n: 9, cores: ['#ffffff', '#d9f4ff'], cai: -2, vento: 14, balanco: 4, pisca: true },
  mangue: { nome: 'mosquitinhos', n: 10, cores: ['#e8f0c0', '#b8c88a'], cai: -1, vento: 3, balanco: 9, pisca: true },
  bambuzal: { nome: 'folhas de bambu', n: 12, cores: ['#b8e07a', '#7fc060', '#e0e89a'], cai: 14, vento: 9, balanco: 8, folha: true },
  dunas: { nome: 'areia', n: 16, cores: ['#fff0c4', '#f0d08a'], cai: 1, vento: 40, balanco: 2 },
  turbinas: { nome: 'sementes ao vento', n: 11, cores: ['#ffffff', '#fff3a0'], cai: -2, vento: 30, balanco: 6 },
  sucata: { nome: 'fagulhas', n: 10, cores: ['#ffc93c', '#ff8a2e', '#d8d8e0'], cai: -10, vento: 5, balanco: 4, pisca: true },
  baia: { nome: 'bruma', n: 12, cores: ['#d9d0f0', '#a9b8e0'], cai: -3, vento: 6, balanco: 7, pisca: true },
  arena2: { nome: 'pó de estrela', n: 10, cores: ['#e0d8ff', '#b9a8ff'], cai: -4, vento: 6, balanco: 5, pisca: true },
};
const tela = (w, h) => { const cv = Object.assign(document.createElement('canvas'), { width: Math.max(1, w), height: Math.max(1, h) }); return [cv, cv.getContext('2d')]; };
const MARGEM = 12;   // sobra de cada lado no relevo, para ele poder balançar sem mostrar a borda
let guardado = null;

// o relevo de cada região, desenhado de x = 0 a w, com a base em y = base
function relevo(c, id, f, w, base) {
  const col = (x, h, cor, l = 2) => { c.fillStyle = cor; c.fillRect(x, base - h, l, h); };
  const onda = (x, a, b, d) => Math.sin(x / a + d) * b;
  if (id === 'pico') {
    for (let x = 0; x < w; x += 2) { const p = Math.abs(((x + 30) % 76) - 38), h = 46 - Math.round(p * 0.9) + Math.round(onda(x, 9, 1.5, 0)); col(x, Math.max(10, h), f[2]); if (h > 30) col(x, 0, '#fff'), c.fillRect(x, base - h, 2, Math.min(8, h - 30)); }
  } else if (id === 'vulcao') {
    for (let x = 0; x < w; x += 2) { const d = Math.abs(x - w * 0.34), h = d < 9 ? 44 : Math.max(9 + Math.round(onda(x, 15, 3, 2)), 52 - Math.round(d * 0.62)); col(x, h, f[2]); }
    c.fillStyle = '#ff8a2e'; c.fillRect(Math.round(w * 0.34) - 8, base - 46, 16, 3); c.fillStyle = '#ffc93c'; c.fillRect(Math.round(w * 0.34) - 5, base - 46, 10, 2);   // a boca acesa
    c.fillStyle = '#e2553d'; for (const [dx, dy, h] of [[-3, 40, 14], [2, 38, 20], [6, 30, 9]]) c.fillRect(Math.round(w * 0.34) + dx, base - dy, 2, h);                  // lava escorrendo
  } else if (id === 'bosque') {
    for (let x = 0; x < w; x += 2) col(x, 12 + Math.round(onda(x, 23, 3, 0)), f[2]);
    for (let i = 0; i * 17 < w + 17; i++) { const cx = i * 17 + (i * 7) % 6, alt = 26 + (i * 13) % 14, cor = i % 2 ? f[2] : mistura(f[2], '#16301f', 0.3); for (let k = 0; k < alt; k += 2) { const l = Math.round((k / alt) * 9) + 1; c.fillStyle = cor; c.fillRect(cx - l, base - alt - 6 + k, l * 2, 2); } }   // pinheiros
  } else if (id === 'pedreira') {
    for (let x = 0; x < w; x += 2) { const deg = Math.floor((x + 12) / 26), h = 14 + (deg * 37) % 22 + ((x + 12) % 26 < 4 ? -6 : 0); col(x, h, f[2]); if ((x + 12) % 26 === 4) col(x, h, mistura(f[2], '#ffffff', 0.25)); }   // mesas de pedra em degraus
  } else if (id === 'ruinas') {
    for (let x = 0; x < w; x += 2) col(x, 9 + Math.round(onda(x, 21, 2, 1)), f[2]);
    for (let i = 0; i * 31 < w + 31; i++) { const cx = 10 + i * 31, alt = 20 + (i * 17) % 22; c.fillStyle = f[2]; c.fillRect(cx, base - alt, 7, alt); c.fillRect(cx - 2, base - alt, 11, 3); c.fillStyle = mistura(f[2], '#ffffff', 0.18); c.fillRect(cx, base - alt + 3, 2, alt - 3); if (i % 3 === 0) { c.fillStyle = f[2]; c.fillRect(cx, base - alt - 3, 38, 4); } }   // colunas quebradas e uma viga
  } else if (id === 'praia' || id === 'porto_arca') {   // o mar ao fundo e coqueiros na beira
    c.fillStyle = '#5db4e6'; c.fillRect(0, base - 12, w, 12); c.fillStyle = '#d9f4ff'; for (let i = 0; i * 23 < w; i++) c.fillRect(i * 23 + (i * 7) % 9, base - 9 + (i % 3) * 3, 7, 1);
    for (let x = 0; x < w; x += 2) col(x, 3 + Math.round(onda(x, 27, 2, 0)), mistura(f[3], '#ffffff', 0.15));
    for (let i = 0; i * 47 < w + 47; i++) { const cx = 16 + i * 47 + (i * 11) % 13, alt = 22 + (i * 9) % 10; c.fillStyle = '#8a6a44'; for (let k = 0; k < alt; k += 2) c.fillRect(cx + Math.round(k * 0.12), base - k - 2, 2, 2); c.fillStyle = f[2]; const tx = cx + Math.round(alt * 0.12), ty = base - alt - 2; for (const [dx, dy, l] of [[-9, 0, 9], [1, 0, 9], [-7, -3, 7], [1, -3, 7], [-3, -5, 6], [-10, 3, 4], [7, 3, 4]]) c.fillRect(tx + dx, ty + dy, l, 2); }
    if (id === 'porto_arca') { const fx = Math.round(w * 0.72); c.fillStyle = '#f4f6f8'; c.fillRect(fx, base - 40, 8, 40); c.fillStyle = '#e2553d'; c.fillRect(fx, base - 30, 8, 5); c.fillRect(fx, base - 16, 8, 5); c.fillRect(fx - 1, base - 46, 10, 3); c.fillStyle = '#ffe066'; c.fillRect(fx + 1, base - 43, 6, 3); }   // o farol
  } else if (id === 'mangue') {   // copas baixas sobre raízes
    for (let x = 0; x < w; x += 2) col(x, 16 + Math.round(onda(x, 11, 4, 0) + onda(x, 5, 1.5, 2)), f[2]);
    c.fillStyle = '#6f5238'; for (let i = 0; i * 9 < w; i++) c.fillRect(i * 9 + (i * 5) % 4, base - 9, 1, 9);
    c.fillStyle = mistura(f[2], '#ffffff', 0.18); for (let i = 0; i * 19 < w; i++) c.fillRect(i * 19 + 3, base - 19 - (i % 3) * 2, 6, 2);
  } else if (id === 'bambuzal') {   // hastes altas, de alturas desencontradas
    for (let x = 0; x < w; x += 2) col(x, 8 + Math.round(onda(x, 23, 2, 0)), f[2]);
    for (let i = 0; i * 7 < w; i++) { const cx = i * 7 + (i * 3) % 4, alt = 30 + (i * 17) % 24, cor = i % 3 ? '#8fc65a' : '#6fae4a'; c.fillStyle = cor; c.fillRect(cx, base - alt, 2, alt); c.fillStyle = mistura(cor, '#000000', 0.25); for (let k = 6; k < alt; k += 8) c.fillRect(cx, base - k, 2, 1); c.fillStyle = f[2]; c.fillRect(cx - 3, base - alt, 4, 2); c.fillRect(cx + 1, base - alt + 3, 4, 2); }
  } else if (id === 'dunas') {   // dunas grandes e um sol baixo
    c.fillStyle = '#fff6d0'; c.fillRect(Math.round(w * 0.7), base - 50, 12, 12); c.fillRect(Math.round(w * 0.7) - 2, base - 48, 16, 8);
    for (let x = 0; x < w; x += 2) col(x, 16 + Math.round(onda(x, 37, 9, 0)), f[2]);
    for (let x = 0; x < w; x += 2) col(x, 7 + Math.round(onda(x, 21, 5, 2)), mistura(f[2], f[3], 0.6));
  } else if (id === 'turbinas') {   // morros de capim e as torres de vento
    for (let x = 0; x < w; x += 2) col(x, 10 + Math.round(onda(x, 31, 6, 0) + onda(x, 13, 3, 2)), f[2]);
    for (let i = 0; i * 44 < w + 44; i++) { const cx = 20 + i * 44 + (i * 7) % 9, alt = 34 + (i * 11) % 12; c.fillStyle = '#eef2f6'; c.fillRect(cx, base - alt, 2, alt - 8); c.fillStyle = '#5b6470'; c.fillRect(cx, base - alt - 1, 2, 2); }
  } else if (id === 'sucata') {   // montes de ferro-velho e um guindaste
    for (let x = 0; x < w; x += 2) { const p = Math.abs(((x + 20) % 58) - 29); col(x, 8 + Math.round((29 - p) * 0.7) + ((x * 7) % 5), f[2]); }
    c.fillStyle = '#a5683c'; for (let i = 0; i * 31 < w; i++) c.fillRect(i * 31 + 6, base - 12 - (i * 5) % 9, 5, 3);
    const gx = Math.round(w * 0.62); c.fillStyle = '#4b4a55'; c.fillRect(gx, base - 48, 3, 48); c.fillRect(gx - 20, base - 48, 34, 3); c.fillRect(gx - 19, base - 45, 1, 12); c.fillStyle = '#ffc93c'; c.fillRect(gx - 21, base - 33, 5, 4);
  } else if (id === 'baia') {   // mastros partidos na névoa
    for (let x = 0; x < w; x += 2) col(x, 7 + Math.round(onda(x, 19, 3, 1)), f[2]);
    for (let i = 0; i * 52 < w + 52; i++) { const cx = 18 + i * 52 + (i * 9) % 11, alt = 30 + (i * 13) % 16; c.fillStyle = '#3a3340'; c.fillRect(cx, base - alt, 2, alt); c.fillRect(cx - 8, base - alt + 6, 18, 2); c.fillRect(cx - 14, base - 7, 30, 7); c.fillStyle = '#d9d0c0'; for (let k = 0; k < 10; k += 2) c.fillRect(cx - 7 + (k % 4 ? 1 : 0), base - alt + 8 + k, 7 - (k >> 2), 2); }
  } else if (id === 'arena' || id === 'arena2') {
    for (let x = 0; x < w; x += 2) col(x, 30 - Math.round(Math.abs(x - w / 2) * 0.05), f[2]);
    c.fillStyle = mistura(f[2], '#000000', 0.25); for (let y = 6; y < 30; y += 6) c.fillRect(0, base - y, w, 1);                                   // degraus da arquibancada
    for (let i = 0; i * 5 < w; i++) { c.fillStyle = ['#ffd24a', '#ff7a3d', '#5db4ff', '#f4f8ff', '#b9a8ff'][(i * 7) % 5]; c.fillRect(i * 5 + (i % 2), base - 9 - ((i * 11) % 4) * 6, 2, 2); }   // a torcida
    for (let i = 0; i * 54 < w + 54; i++) { c.fillStyle = mistura(f[2], '#ffffff', 0.2); c.fillRect(8 + i * 54, base - 44, 3, 44); c.fillStyle = i % 2 ? '#c2301f' : '#ffd24a'; c.fillRect(11 + i * 54, base - 44, 9, 5); }   // mastros e bandeiras
  } else if (id === 'vila') {
    for (let x = 0; x < w; x += 2) col(x, 9 + Math.round(onda(x, 29, 3, 0)), f[2]);
    for (let i = 0; i * 42 < w + 42; i++) { const cx = 6 + i * 42 + (i * 5) % 8, alt = 14 + (i * 9) % 6, tel = ['#c2301f', '#3d6fd6', '#d9a05a'][i % 3]; c.fillStyle = '#f3e3c2'; c.fillRect(cx, base - alt, 22, alt); c.fillStyle = tel; for (let k = 0; k < 8; k += 2) c.fillRect(cx - 3 + k, base - alt - 8 + k, 28 - k * 2, 2); c.fillStyle = '#5a4630'; c.fillRect(cx + 9, base - 7, 4, 7); c.fillStyle = '#ffe9a8'; c.fillRect(cx + 3, base - alt + 4, 4, 4); }   // casinhas
  } else {   // campo e lago: morros macios
    for (let x = 0; x < w; x += 2) col(x, 10 + Math.round(onda(x, 31, 6, 0) + onda(x, 13, 3, 2)), f[2]);
    if (id === 'campo') for (let i = 0; i * 37 < w; i++) { const cx = 14 + i * 37 + (i * 11) % 9, h = 12 + Math.round(onda(cx, 31, 6, 0)); c.fillStyle = '#5a4630'; c.fillRect(cx, base - h - 5, 2, 6); c.fillStyle = mistura(f[2], '#16301f', 0.25); c.fillRect(cx - 4, base - h - 12, 10, 8); c.fillRect(cx - 2, base - h - 14, 6, 2); }   // árvores soltas
  }
}
// a serra ao longe, em dois planos, mais clara que o relevo
function serra(c, f, w, base, alto) {
  const onda = (x, a, b, d) => Math.sin(x / a + d) * b;
  for (const [cor, h, a, b, d] of [[mistura(f[1], f[2], 0.24), Math.round(alto * 0.62), 53, alto * 0.16, 3], [mistura(f[1], f[2], 0.44), Math.round(alto * 0.4), 37, alto * 0.1, 1]]) { c.fillStyle = cor; for (let x = 0; x < w; x += 2) { const y = h + Math.round(onda(x, a, b, d) + onda(x, 19, 3, d + 3)); c.fillRect(x, base - y, 2, y); } }
}
function montar(id, vw, VH, hz, alto, L) {
  const puro = FUNDO[id] || FUNDO.campo, f = [...ceuDaHora(puro, L), ...puro.slice(2)], k = COMO[id] || id, corte = Math.round(hz * 0.45);
  const [ceu, a] = tela(vw, hz);
  a.fillStyle = f[0]; a.fillRect(0, 0, vw, corte); a.fillStyle = f[1]; a.fillRect(0, corte, vw, hz - corte);
  const passos = 7, faixa = Math.max(4, Math.round(hz / passos)); for (let i = 0; i < passos; i++) { a.fillStyle = mistura(f[0], f[1], i / (passos - 1)); a.fillRect(0, i * faixa, vw, hz); for (let x = 0; x < vw; x += 4) if (((x >> 2) + i) % 2 === 0) a.fillRect(x, i * faixa - 2, 4, 2); }   // degraus do céu
  if (k === 'ruinas' || k === 'arena' || L.noite > 0.6) { a.fillStyle = '#fff3d6'; for (let i = 0; i < 26; i++) a.fillRect((i * 67) % vw, (i * 31) % Math.max(1, corte), 1, 1); }                            // estrelas fixas
  if (k === 'ruinas' || L.noite > 0.6 && k !== 'arena') { const lx = vw - 46, ly = 12; a.fillStyle = '#e9e2ff'; [6, 10, 12, 14, 14, 14, 14, 12, 10, 6].forEach((l, i) => a.fillRect(lx + (14 - l) / 2, ly + i, l, 1)); a.fillStyle = '#c9bdf0'; a.fillRect(lx + 3, ly + 3, 3, 2); a.fillRect(lx + 8, ly + 6, 2, 2); a.fillRect(lx + 5, ly + 7, 2, 1); }   // lua cheia, com crateras
  const larg = vw + MARGEM * 2, altoDaSerra = Math.max(64, Math.round(hz * 0.62)), [longe, s] = tela(larg, altoDaSerra), [meio, b] = tela(larg, 64), [borda, q] = tela(larg, 24), [frente, r] = tela(vw + 40, 46);
  serra(s, f, larg, altoDaSerra, altoDaSerra); relevo(b, id, f, larg, 64); beira(q, id, f, larg, 18); primeiroPlano(r, id, f, vw + 40, 46);
  const [chao, d] = tela(vw, VH - hz); d.fillStyle = f[3]; d.fillRect(0, 0, vw, VH - hz);
  // o chão: mais escuro perto do horizonte e com faixas que se alargam ao chegar perto da câmera (dão a profundidade)
  for (let i = 0, y = 0, h = 3; y < alto - hz; i++, y += h, h = Math.round(h * 1.55) + 1) if (i % 2 === 0) { d.fillStyle = mistura(f[3], i < 3 ? f[4] : '#ffffff', i < 3 ? 0.4 - i * 0.1 : 0.07); d.fillRect(0, y, vw, h); }
  d.fillStyle = mistura(f[3], f[4], 0.6); d.fillRect(0, 0, vw, 3);
  d.fillStyle = f[4]; for (let i = 0; i < 46; i++) d.fillRect((i * 53) % vw, 6 + (i * 29) % Math.max(1, alto - hz - 8), 3, 1);
  d.fillStyle = mistura(f[3], '#ffffff', 0.22); for (let i = 0; i < 20; i++) d.fillRect((i * 71 + 9) % vw, 9 + (i * 43) % Math.max(1, alto - hz - 12), 2, 1);
  return { chave: [id, vw, VH, hz, alto, L.noite, L.ouro].join(), f, ceu, longe, meio, borda, frente, chao, corte };
}
const nuvem = (c, x, y, l, cor) => { c.fillStyle = cor; c.fillRect(x + 4, y, l - 8, 2); c.fillRect(x + 1, y + 2, l - 2, 3); c.fillRect(x, y + 5, l, 2); c.fillRect(x + 3, y + 7, l - 7, 2); };

// camadas 1 e 2 e o chão. hz = linha do horizonte; alto = até onde a cena aparece (abaixo disso o painel cobre)
// hora: 0 a 1 (a luz) · pan: quanto a câmera andou para o lado, em pixels · quieto: sem o vaivém e sem a vida da região (reduzir animações)
export function desenharFundo(c, vw, VH, id, hz, alto, t, hora = null, pan = 0, quieto = false) {
  const L = luzDaHora(id, hora), chave = [id, vw, VH, hz, alto, L.noite, L.ouro].join(); if (!guardado || guardado.chave !== chave) guardado = montar(id, vw, VH, hz, alto, L);
  const g = guardado, f = g.f, k = COMO[id] || id;
  c.drawImage(g.ceu, 0, 0);
  // 1. longe: o que passa no céu
  if (k === 'vulcao') { for (let i = 0; i < 4; i++) nuvem(c, Math.round(((i * 83 + t * (3 + i)) % (vw + 60)) - 50), 6 + i * 11, 40 + (i * 13) % 20, i % 2 ? '#3a1c26' : '#5c2c34'); c.fillStyle = `rgba(255,138,46,${(0.16 + 0.08 * Math.sin(t * 1.7)).toFixed(3)})`; c.fillRect(0, hz - 26, vw, 26); }   // fumaça e o clarão do horizonte
  else if (k === 'ruinas' || k === 'arena') { c.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) if (Math.sin(t * (1.1 + i * 0.3) + i * 2) > 0.55) c.fillRect((i * 97 + 20) % vw, (i * 41 + 7) % Math.max(1, g.corte), 2, 2); if (k === 'arena') for (let i = 0; i < 2; i++) nuvem(c, Math.round(((i * 140 + t * 2.5) % (vw + 60)) - 50), 20 + i * 22, 44, '#c98aa4'); }   // estrelas que cintilam
  else { const cor = mistura(mistura(k === 'pedreira' ? '#cfd7e2' : k === 'bosque' ? '#e4f6ea' : '#ffffff', '#ffb890', L.ouro * 0.45), '#3a3f78', L.noite * 0.75), vel = k === 'pedreira' ? 7 : 3; for (let i = 0; i < 3; i++) nuvem(c, Math.round(((i * 97 + t * (vel + i * 0.8)) % (vw + 70)) - 56), 8 + i * 15 + (i % 2) * 6, 38 + (i * 17) % 22, cor); if (k === 'pico') { for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(150,255,210,${(0.1 + 0.07 * Math.sin(t * 0.8 + i * 2)).toFixed(3)})`; c.fillRect(0, 10 + i * 9 + Math.round(Math.sin(t * 0.5 + i) * 2), vw, 4); } } }   // nuvens; no Pico, a aurora
  // 2. meio: o relevo, que balança devagar
  c.drawImage(g.longe, Math.round(-MARGEM - pan * 0.3), hz - g.longe.height);
  const dx = -pan * 0.7; c.drawImage(g.meio, Math.round(-MARGEM + dx), hz - 64);
  if (k === 'vulcao') { c.fillStyle = Math.sin(t * 5) > 0 ? '#ffc93c' : '#ff8a2e'; c.fillRect(Math.round((vw + MARGEM * 2) * 0.34 - MARGEM + dx) - 4, hz - 47, 8, 1); }   // a boca do vulcão pulsa
  if (!quieto) vidaDeTras(c, id, vw, hz, t, L, dx);
  c.drawImage(g.chao, 0, hz);
  if (k === 'lago') { c.fillStyle = '#7cc4f2'; c.fillRect(0, hz, vw, 12); c.fillStyle = '#d4f1ff'; for (let i = 0; i < 9; i++) { const l = 6 + (i * 5) % 9; c.fillRect(Math.round(((i * 61 + t * (5 + i % 3)) % (vw + 20)) - 10), hz + 2 + (i * 4) % 9, l, 1); } c.fillStyle = f[4]; c.fillRect(0, hz + 12, vw, 2); }   // a água do lago, com reflexos correndo
  else c.drawImage(g.borda, Math.round(-MARGEM - pan), hz - 18);
  if (L.ouro) { c.fillStyle = `rgba(255,140,60,${(L.ouro * 0.13).toFixed(3)})`; c.fillRect(-8, -8, vw + 16, VH + 16); }
  if (L.noite) { c.fillStyle = `rgba(16,20,74,${(L.noite * 0.44).toFixed(3)})`; c.fillRect(-8, -8, vw + 16, VH + 16); }
  if (!quieto) vidaDoChao(c, id, vw, hz, t, L);
}
// 3. perto: o que voa na frente das criaturas
// a cor do tablado acompanha a luz
export const corDoTablado = (id, hora) => { const L = luzDaHora(id, hora), f = FUNDO[id] || FUNDO.campo; return mistura(mistura(f[4], '#c8643c', L.ouro * 0.16), '#1a1e54', L.noite * 0.5); };
// a vida por cima da pintura (2.0): aves no céu de dia, borboletas, vaga-lumes e estrelas que cintilam de noite. y = a altura do meio da cena
export function vidaDaPintura(c, vw, id, y, t, hora, quieto) {
  const L = luzDaHora('campo', hora); if (L.noite > 0.6 && !['bosque', 'mangue', 'bambuzal'].includes(id)) { c.fillStyle = '#ffffff'; for (let i = 0; i < 22; i++) { const k = 0.25 + 0.6 * Math.abs(Math.sin(t * (0.5 + (i % 4) * 0.2) + i * 2)); c.globalAlpha = quieto ? 0.5 : k; c.fillRect((i * 67 + 11) % vw, (i * 13) % Math.max(8, Math.round(y * 0.3)), 1, 1); } c.globalAlpha = 1; }
  if (!quieto) vidaDoChao(c, ['campo', 'vila', 'bosque', 'bambuzal', 'mangue', 'lago', 'turbinas'].includes(id) ? id : '', vw, Math.round(y), t, L);
}
export function desenharFrente(c, vw, alto, id, t, hora = null, pan = 0, quieto = false, pintada = false) {
  const L = luzDaHora(pintada ? 'campo' : id, hora); if (L.noite) { c.fillStyle = `rgba(16,20,74,${(L.noite * 0.13).toFixed(3)})`; c.fillRect(-8, -8, vw + 16, alto + 16); }   // de noite as criaturas também escurecem, bem pouco
  if (guardado && !pintada) c.drawImage(guardado.frente, Math.round(-20 - pan * 2.2), alto - 42);
  const p = PERTO[id]; if (!p) return;
  for (let i = 0; i < p.n; i++) {
    const brasa = p.sobeBrasa && i % 4 === 3, cai = brasa ? -18 : p.cai * (0.7 + (i % 5) * 0.12), vento = p.vento * (0.6 + (i % 4) * 0.2);
    const x = Math.round((((i * 53 + 17 + t * vento + Math.sin(t * (0.9 + (i % 3) * 0.4) + i) * p.balanco) % (vw + 8)) + vw + 8) % (vw + 8)) - 4, y = Math.round((((i * 37 + 5 + t * cai) % (alto + 8)) + alto + 8) % (alto + 8)) - 4;
    if (p.pisca && Math.sin(t * (2 + i % 3) + i * 1.7) < 0.1) continue;
    c.fillStyle = brasa ? p.cores[2 + (i >> 2) % 2] : p.cores[i % (p.sobeBrasa ? 2 : p.cores.length)];
    if (p.folha) { const vira = Math.sin(t * 3 + i) > 0; c.fillRect(x, y, vira ? 3 : 2, vira ? 2 : 3); } else c.fillRect(x, y, i % 3 ? 2 : 1, i % 3 ? 2 : 1);
  }
}
