// Desenha as plantas do Altar dos Celestiais e da Fenda Sombria (0.24.0) e grava em content/mapas/. Uso: node tools/ilhotas.mjs
// As letras são as mesmas das outras plantas: m mar · u luz · t trilha · p ponte · q o outro chão · s areia · . o chão da região; na segunda grade, b é parede. A terceira grade é a região.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { hash2 } from '../engine/mundo.js';
const val = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = hash2(X, Y, s), b = hash2(X + 1, Y, s), c = hash2(X, Y + 1, s), d = hash2(X + 1, Y + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y, s) => val(x, y, s) * 0.6 + val(x * 2.1, y * 2.1, s + 1) * 0.28 + val(x * 4.3, y * 4.3, s + 2) * 0.12;
const curva = (pts, passo = 0.4) => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, d] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / passo); for (let k = 0; k < n; k++) { const t = k / n, f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3); o.push([f(0), f(1)]); } } o.push(pts[pts.length - 1]); return o; };
function grade(w, h) {
  const G = { w, h, chao: Array(w * h).fill('m'), muro: Array(w * h).fill('.'), reg: Array(w * h).fill('0') }; G.i = (x, y) => y * w + x; G.dentro = (x, y) => x > 2 && y > 2 && x < w - 3 && y < h - 3;
  G.risca = (pts, r, letra, so) => { for (const [px, py] of curva(pts)) for (let y = Math.floor(py - r); y <= py + r; y++) for (let x = Math.floor(px - r); x <= px + r; x++) if (G.dentro(x, y) && Math.hypot(x + 0.5 - px, y + 0.5 - py) <= r && (!so || so(G.chao[G.i(x, y)], x, y))) G.chao[G.i(x, y)] = letra; };
  G.grava = (nome, P) => { const z = zlib.deflateRawSync(Buffer.from(G.chao.join('') + G.muro.join('') + G.reg.join('')), { level: 9 }).toString('base64'); fs.writeFileSync(new URL(`../content/mapas/${nome}.js`, import.meta.url), `// Gerado por tools/ilhotas.mjs. Não edite à mão: mude a ferramenta e rode de novo.\nexport const PLANTA = ${JSON.stringify({ w, h, passagens: [], achados: [], encontros: [], ninhos: [], portais: [], tocas: [], marcos: [], ...P })};\n// chão, parede e região, um caractere por tile (deflate em base64)\nexport const GRADE = '${z}';\n`); console.log(nome, w + '×' + h, G.chao.filter(c => c !== 'm').length, 'tiles de terra'); };
  return G;
}

// ---------- a Fenda Sombria: um rasgo de luz corta a ilha em duas; quatro pontes ligam as metades ----------
{
  const w = 248, h = 208, G = grade(w, h), i = G.i;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!G.dentro(x, y)) continue; const lobo = (u, v, r, q) => Math.hypot((x - u) / r, (y - v) / q) * 0.62 + 0.26, a = Math.min(Math.hypot((x - 124) / 116, (y - 100) / 94), lobo(44, 140, 25, 26), lobo(214, 78, 24, 30), lobo(208, 132, 26, 26), lobo(34, 92, 22, 26), lobo(60, 158, 14, 13), lobo(32, 117, 13, 13), lobo(212, 104, 12, 12)), n = (fbm(x / 26, y / 26, 501) - 0.5) * 0.62 + (fbm(x / 8, y / 8, 507) - 0.5) * 0.12, baia = Math.hypot((x - 78) / 20, (y - 206) / 20) < 1; if (a + n < 0.9 && !baia) G.chao[i(x, y)] = fbm(x / 13, y / 13, 521) > 0.56 ? 'q' : '.'; }
  const terra = c => c !== 'm', RASGO = [[2, 112], [30, 104], [56, 112], [82, 96], [106, 100], [142, 104], [166, 92], [192, 108], [218, 98], [246, 110]];
  const largura = x => 2.6 + 2.2 * val(x / 11, 3, 533); for (const [px, py] of curva(RASGO)) for (let y = Math.floor(py - 6); y <= py + 6; y++) for (let x = Math.floor(px - 6); x <= px + 6; x++) if (G.dentro(x, y) && terra(G.chao[i(x, y)]) && Math.hypot(x + 0.5 - px, y + 0.5 - py) < largura(px)) G.chao[i(x, y)] = 'u';
  for (const pts of [[[106, 100], [98, 84], [104, 70], [96, 56]], [[166, 92], [178, 78], [172, 64]], [[192, 108], [188, 126], [198, 140]], [[56, 112], [50, 126], [40, 134]]]) G.risca(pts, 1.5, 'u', terra);   // rachaduras menores que saem dele
  for (let y = 78; y < 128; y++) for (let x = 100; x < 150; x++) { const d = Math.hypot((x + 0.5 - 125) / 20, (y + 0.5 - 101) / 17) + (fbm(x / 6, y / 6, 541) - 0.5) * 0.16, q = Math.hypot((x + 0.5 - 125) / 11, (y + 0.5 - 101) / 9); if (d < 1) G.chao[i(x, y)] = q < 1 ? 'q' : 'u'; }   // o Olho: um lago de luz com uma ilha no meio
  // as trilhas ligam todos os lugares; onde cruzam a luz, viram ponte
  const TR = [[[78, 184], [78, 172], [66, 160], [50, 150]], [[78, 172], [96, 164], [116, 160], [140, 164], [160, 156], [182, 156]], [[50, 150], [34, 138], [32, 122], [34, 96], [40, 76], [52, 60]], [[116, 160], [122, 146], [125, 128], [125, 101]], [[125, 101], [125, 74], [120, 56], [124, 38]], [[52, 60], [72, 50], [92, 42], [124, 38]], [[124, 38], [150, 40], [172, 46], [196, 52]], [[196, 52], [212, 70], [210, 98], [212, 122], [204, 140], [182, 156]], [[50, 150], [70, 138], [74, 116], [76, 88], [72, 70], [72, 50]], [[182, 156], [170, 134], [160, 120], [158, 98], [160, 74], [172, 46]]];
  for (const pts of TR) for (const [px, py] of curva(pts, 0.3)) for (let y = Math.floor(py - 1.6); y <= py + 1.6; y++) for (let x = Math.floor(px - 1.6); x <= px + 1.6; x++) { if (!G.dentro(x, y) || Math.hypot(x + 0.5 - px, y + 0.5 - py) > 1.6) continue; const k = i(x, y); G.chao[k] = G.chao[k] === 'u' || G.chao[k] === 'p' || G.chao[k] === 'm' ? 'p' : 't'; }
  // muros de pedra em veios, longe das trilhas, da luz e da praia
  const perto = (x, y, r, letras) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (letras.includes(G.chao[i(x + a, y + b)])) return true; return false; };
  for (let y = 8; y < h - 8; y++) for (let x = 8; x < w - 8; x++) if ('.q'.includes(G.chao[i(x, y)]) && Math.abs(fbm(x / 17, y / 17, 557) - 0.5) < 0.022 && !perto(x, y, 3, 'tpum')) G.muro[i(x, y)] = 'b';
  for (const [u, v, r] of [[198.5, 48, 13], [124.5, 35, 14]]) for (let y = 20; y < 64; y++) for (let x = 100; x < 214; x++) if (Math.hypot(x + 0.5 - u, (y + 0.5 - v) * 1.2) < r && '.q'.includes(G.chao[i(x, y)])) { G.chao[i(x, y)] = '.'; G.muro[i(x, y)] = '.'; }   // o Trono e a Biblioteca: chão liso
  // o porto, ao sul: chão limpo e seguro
  for (let y = 164; y < 200; y++) for (let x = 56; x < 102; x++) if (Math.hypot((x - 78) / 19, (y - 178) / 13) < 1 && G.chao[i(x, y)] !== 'm') { G.reg[i(x, y)] = '1'; G.muro[i(x, y)] = '.'; if (G.chao[i(x, y)] === 'q') G.chao[i(x, y)] = '.'; }
  const L = (n, x, y, nome) => ({ n, x, y, como: 'pe', regiao: 'fenda', nome, pecas: [] });
  G.grava('fenda', { regioes: ['fenda', 'cais_fenda'], lugares: [L(1, 50, 146, 'Vale das Costelas'), L(2, 118, 156, 'Bosque Seco'), L(3, 182, 152, 'Jardim Apagado'), L(4, 125, 98, 'Olho da Fenda'), L(5, 52, 56, 'Escadaria Caída'), L(6, 124, 34, 'Biblioteca sem Teto'), L(7, 198, 48, 'Trono Partido')], achados: [[26, 88], [96, 74], [150, 60], [222, 78], [226, 130], [150, 182], [104, 184], [66, 128], [176, 118]], encontros: [[50, 146], [182, 152], [198, 48]], ninhos: [[84, 128], [216, 60], [140, 144]] });
}

// ---------- o Altar dos Celestiais: um disco de pedra no meio de um fosso de luz ----------
{
  const w = 112, h = 112, cx = 56, cy = 48, G = grade(w, h), i = G.i, anel = (x, y) => Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.15);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!G.dentro(x, y)) continue; const a = Math.hypot((x - 56) / 48, (y - 50) / 43) + (fbm(x / 15, y / 15, 601) - 0.5) * 0.4; if (a < 0.96) G.chao[i(x, y)] = '.'; }
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) { const d = anel(x, y); if (d > 19 && d < 22.6 && G.chao[i(x, y)] !== 'm') G.chao[i(x, y)] = 'u'; else if (d <= 19) G.chao[i(x, y)] = d < 18 ? 'q' : '.'; }
  for (let y = 60; y < 90; y++) for (let x = 54; x < 58; x++) G.chao[i(x, y)] = anel(x, y) > 18.6 && anel(x, y) < 23 ? 'p' : 't';   // a avenida do píer até o disco
  for (const [pts] of [[[[56, 80], [40, 84], [26, 74], [18, 58], [20, 40], [32, 24]]], [[[56, 80], [72, 84], [88, 72], [94, 54], [88, 36], [76, 22]]]]) G.risca(pts, 1.4, 't', c => c === '.' || c === 't');
  const N = [...G.chao]; for (let y = 5; y < h - 5; y++) for (let x = 5; x < w - 5; x++) if (N[i(x, y)] === 'q' && anel(x, y) > 23) G.chao[i(x, y)] = '.';
  G.grava('altar', { regioes: ['altar'], lugares: [], achados: [[20, 66], [92, 64], [56, 16]] });
}
