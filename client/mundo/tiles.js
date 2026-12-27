// Tiles de chão 16×16 em pixel art, gerados na hora (sem arquivos de imagem). Cada chão tem 8 variações e franjas para as bordas.
// 1.14: das oito variações, três são lisas e as outras levam uma marca cada (mancha, lasca, rachadura, tufo). Como o mapa sorteia a variação de cada
// tile, as marcas caem espalhadas, sem desenhar uma grade que se repete.
import { rampa } from '../sprites/pixel.js';
import { hash2 } from '../../engine/mundo.js';

const T = 16, V = 8, F = V + 16;   // V variações · depois 2 quadros de água, cada um com as 8 variações · depois 4 franjas (a partir da coluna F)
// cor base, motivo, prioridade (o chão de prioridade maior "invade" o vizinho com uma franja irregular) e força da textura.
// Força (1.14): quanto os tons do motivo se afastam da cor base. 1 = a rampa inteira (contraste de desenho); perto de 0,4 = marcas que só se notam de perto.
// O chão de fora é liso, com irregularidades: manchas suaves, poucas rachaduras e lascas. Textura não é detalhe: nada de grade nem de pontilhado em todo pixel.
export const CHAOS = {
  mar: ['#2f6fc0', 'onda', 0], agua: ['#4fa3e6', 'onda', 1], areia: ['#ecd798', 'ponto', 2, 0.5], trilha: ['#d9b77e', 'seixo', 3, 0.5], ponte: ['#a8743f', 'tabua', 4],
  calcada: ['#cfc4b0', 'liso', 5, 0.42], laje: ['#d8c6a4', 'laje', 6, 0.4], rocha: ['#a9a297', 'racha', 7, 0.6], cinza: ['#6b5153', 'brasa', 8, 0.7], breu: ['#6a6580', 'brilho', 9, 0.6],
  neve: ['#eef4f8', 'neve', 10, 0.6], grama_escura: ['#4f9a56', 'grama', 11, 0.5], grama: ['#6fbf5e', 'grama', 12, 0.5],
  // 1.16, Ilha do Vitral: areia de conchas, lama do mangue, relva do bambuzal, duna, capim do vale, chão de ferrugem, areia molhada da baía e o deque do Vitral
  praia: ['#f5e1a4', 'ponto', 2.4, 0.5], recife: ['#cfc5a6', 'ponto', 2.8, 0.5], duna: ['#efc166', 'duna', 2.6, 0.55], deque: ['#c69c64', 'deque', 5.5, 0.5],
  ferrugem: ['#96725e', 'racha', 7.2, 0.6], lama: ['#7d8a5c', 'ponto', 7.6, 0.6], capim: ['#b3d063', 'grama', 11.5, 0.5], relva: ['#8ed36c', 'grama', 12.5, 0.5],
  // 1.25: a lava do vulcão (líquida como a água) e o gelo liso do pico
  lava: ['#f0561c', 'magma', 0.5, 0.75], gelo_liso: ['#bfe2f3', 'vidro', 9.5, 0.7],
  // 1.25: a rua de tijolo das cidades
  rua: ['#d3a582', 'tijolo', 4.5, 0.34],
  // 2.0: cada bioma tem a sua trilha; a nuvem da Arena, o banco de areia da maré e a esteira da Sucata
  nuvem: ['#eef2fd', 'neve', 1.5, 0.5], banco: ['#dcc691', 'duna', 2.1, 0.5], esteira: ['#5c626d', 'tabua', 4.2, 0.5],
  trilha_mata: ['#b0905f', 'seixo', 3, 0.5], trilha_lago: ['#d5cba9', 'seixo', 3, 0.5], trilha_pedra: ['#8f8b88', 'seixo', 3, 0.5], trilha_cinza: ['#97705c', 'seixo', 3, 0.5], trilha_neve: ['#c3d8e8', 'seixo', 3, 0.5], trilha_breu: ['#aaa5b4', 'seixo', 3, 0.5],
  trilha_concha: ['#dfba7c', 'seixo', 2.2, 0.5], trilha_lama: ['#a98e61', 'seixo', 3, 0.5], trilha_jade: ['#cbcfa6', 'seixo', 3, 0.5], trilha_duna: ['#d79a4c', 'duna', 2.5, 0.5], trilha_vento: ['#d0ab70', 'seixo', 3, 0.5], trilha_ferro: ['#8c939c', 'seixo', 3, 0.5], trilha_recife: ['#a88e68', 'seixo', 2.5, 0.5],
  // ilha 2: a luz que corre pelas rachaduras e os chãos do Vitral, do Cânion, das Ruínas e da Fenda
  grama_ambar: ['#d9b45c', 'grama', 12.6, 0.5], grama_neve: ['#cfe6e6', 'grama', 12.7, 0.5], grama_lilas: ['#a9b58e', 'grama', 12.8, 0.5],
  luz: ['#b48cff', 'magma', 0.6, 0.8], terra_ambar: ['#df9a5e', 'duna', 2.7, 0.55], pedra_violeta: ['#b4a9ba', 'racha', 7.1, 0.5], pedra_sombria: ['#574a6e', 'brilho', 9.2, 0.6], calcada_vitral: ['#cdc6d6', 'liso', 5.1, 0.4], rua_vitral: ['#b9a9c9', 'tijolo', 4.6, 0.34], laje_vitral: ['#e6dcc8', 'laje', 6.1, 0.4],
  // interiores (content/interiores.js): sem franja, cada tile fecha em si
  vazio: ['#140d1f', 'nada', 0], muro: ['#5d4436', 'muro', 0, 0.22], parede: ['#ecdcb8', 'lambri', 0], rodape: ['#ecdcb8', 'rodape', 0], parede_fria: ['#dfe9ec', 'lambri', 0], rodape_frio: ['#dfe9ec', 'rodape', 0],
  assoalho: ['#c9995f', 'tabuado', 0, 0.34], ladrilho: ['#e3e8ec', 'piso', 0, 0.4], tapete: ['#c2553f', 'tapete', 0, 0.45], soleira: ['#7c5a3c', 'capacho', 0],
  // 1.19: pisos e paredes da casa do jogador (content/casa.js)
  assoalho_escuro: ['#8a5c3a', 'tabuado', 0, 0.34], ladrilho_verde: ['#a9cfae', 'piso', 0, 0.4], carpete: ['#b98a9a', 'ponto', 0, 0.35], parede_azul: ['#b7d3ea', 'lambri', 0], rodape_azul: ['#b7d3ea', 'rodape', 0],
  parede_verde: ['#c3dfb4', 'lambri', 0], rodape_verde: ['#c3dfb4', 'rodape', 0], parede_rosa: ['#f0c6cd', 'lambri', 0], rodape_rosa: ['#f0c6cd', 'rodape', 0],
};
const LIQUIDO = new Set(['onda', 'magma']);
const COM_FRANJA = new Set(['areia', 'trilha', 'rocha', 'cinza', 'breu', 'neve', 'grama_escura', 'grama', 'praia', 'recife', 'duna', 'ferrugem', 'lama', 'capim', 'relva', 'banco', 'terra_ambar', 'grama_ambar', 'grama_neve', 'grama_lilas', 'pedra_violeta', 'pedra_sombria', ...Object.keys(CHAOS).filter(k => k.startsWith('trilha_'))]);

// tons de -2 a +2 para cada pixel de um tile
function tons(nome, v, quadro) {
  const [, tipo] = CHAOS[nome], s = nome.length * 13 + v * 101, t = new Int8Array(T * T), extra = [];
  const h = (x, y, k = 0) => hash2(x, y, s + k), set = (x, y, d) => { if (x >= 0 && y >= 0 && x < T && y < T) t[y * T + x] = d; };
  const ruido = (escuro, claro) => { for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const r = h(x, y); t[y * T + x] = r < escuro ? -1 : r > 1 - claro ? 1 : 0; } };
  const pontos = (n, fn, k = 5) => { for (let i = 0; i < n; i++) fn(Math.floor(h(i, 1, k) * T), Math.floor(h(i, 2, k) * T), i); };
  // manchas: ilhas de borda irregular um tom acima ou abaixo (a irregularidade de um chão liso); não encostam na beira do tile, para não marcar a emenda
  const manchas = (n, k = 7) => pontos(n, (x, y, i) => { const rx = 3 + Math.floor(h(i, 3, k) * 3), ry = 2 + Math.floor(h(i, 4, k) * 2), d = h(i, 5, k) < 0.5 ? -1 : 1; x = 1 + rx + x % (T - 2 - 2 * rx); y = 1 + ry + y % (T - 2 - 2 * ry); for (let b = -ry; b <= ry; b++) for (let a = -rx; a <= rx; a++) { const q = (a * a) / (rx * rx) + (b * b) / (ry * ry); if (q <= 1 && (q < 0.45 || h(x + a, y + b, k + 4) > 0.3)) set(x + a, y + b, d); } }, k);   // miolo cheio, beira roída
  const se = (...vs) => vs.includes(v), tufo = n => pontos(n, (x, y) => { set(x, y, 2); set(x, y + 1, 1); }), racha = (n, k = 15) => pontos(n, (x, y, i) => { for (let q = 0; q < 4; q++) { set(x, y, -2); x += h(i, q, k + 2) < 0.5 ? 1 : 0; y += 1; } }, k);
  if (tipo === 'grama') { if (se(3)) manchas(1); tufo(se(2, 5) ? 0 : se(6) ? 2 : se(7) ? 3 : 1); if (se(6)) pontos(1, (x, y) => set(x, y, -1), 9); }
  else if (tipo === 'liso') {   // calçada da Cidade: lisa. Aqui e ali uma mancha, uma lasca clara, uma pedrinha ou uma rachadura curta
    if (se(3)) manchas(1); if (se(1, 5, 7)) pontos(1, (x, y) => set(x, y, 2), 9); if (se(7)) pontos(1, (x, y) => { set(x, y, -2); set(x + 1, y, -1); }, 13); if (se(6)) racha(1);
  }
  else if (tipo === 'onda') pontos(se(0, 3, 6) ? 1 : se(1) ? 2 : 0, (x, y) => { const xx = (x + quadro * 3) % T; for (let k = 0; k < 4; k++) set((xx + k) % T, y, k === 0 || k === 3 ? 1 : 2); set((xx + 1) % T, y + 1, -1); });
  else if (tipo === 'magma') { if (se(2, 5, 7)) manchas(1); pontos(se(0, 3, 6) ? 2 : 1, (x, y) => { const xx = x + quadro * 2; for (let k = 0; k < 4; k++) set((xx + k) % T, y, k === 0 || k === 3 ? 1 : 2); set((xx + 1) % T, y + 1, -1); set((xx + 2) % T, y + 1, -1); }); }
  else if (tipo === 'vidro') { pontos(se(1, 4, 6) ? 1 : se(7) ? 2 : 0, (x, y) => { for (let k = 0; k < 5; k++) { set(x + k, y - k, 2); if (k > 0 && k < 4) set(x + k + 2, y - k, 1); } }); if (se(2, 5)) racha(1); }
  else if (tipo === 'ponto') { if (se(3)) manchas(1); pontos(se(6, 7) ? 3 : se(5) ? 2 : 1, (x, y) => set(x, y, -1)); }
  else if (tipo === 'duna') { if (se(3)) manchas(1); pontos(se(1, 5, 6) ? 1 : se(7) ? 2 : 0, (x, y) => { for (let k = 0; k < 6; k++) set((x + k) % T, y + (k === 2 || k === 3 ? 1 : 0), -1); }); if (se(2, 6)) pontos(1, (x, y) => set(x, y, 1), 9); }   // dunas: uma ou outra ondinha de vento
  else if (tipo === 'deque') for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const fila = y >> 3; t[y * T + x] = y % 8 === 7 ? -1 : x === (fila * 9 + 4 + v * 3) % T && h(fila, v, 3) < 0.5 ? -1 : h(x, y) < 0.02 ? -1 : 0; }   // tábuas largas, quase lisas
  else if (tipo === 'seixo') { if (se(3)) manchas(1); if (se(2, 6, 7)) pontos(se(7) ? 2 : 1, (x, y) => { set(x, y, -2); set(x + 1, y, -1); set(x, y - 1, 2); }); if (se(1, 6)) pontos(1, (x, y) => set(x, y, 1), 9); }
  else if (tipo === 'tabua') for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) t[y * T + x] = y % 4 === 3 ? -2 : y % 4 === 0 ? 1 : x === 0 || x === 15 ? -1 : h(x, y) < 0.1 ? -1 : 0;
  else if (tipo === 'tijolo') for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const fila = y >> 3, junta = (x + (fila % 2 ? 4 : 0)) % 8 === 7; t[y * T + x] = y % 8 === 7 || junta ? -1 : 0; if (se(3, 6)) manchas(1); }
  else if (tipo === 'laje') { for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (y === 15 || x === (y < 8 ? 15 : 7) || y === 7) t[y * T + x] = -1; }   // pedra de praça: juntas claras e desencontradas, sem mancha
  else if (tipo === 'racha' || tipo === 'brasa') {
    ruido(0.012, 0.01); if (se(3)) manchas(1);
    pontos(se(5, 6) ? 1 : se(7) ? 2 : 0, (x, y, i) => { for (let k = 0; k < 5; k++) { set(x, y, -2); x += h(i, k, 9) < 0.5 ? 1 : 0; y += 1; } if (tipo === 'brasa' && i === 0) extra.push([x, y - 2, [255, 138, 46]]); });
  } else if (tipo === 'neve') { if (se(3)) manchas(1); pontos(se(6, 7) ? 3 : se(0, 5) ? 1 : 0, (x, y) => set(x, y, 2)); }
  else if (tipo === 'brilho') { ruido(0.012, 0.008); if (se(3)) manchas(1); pontos(se(6, 7) ? 2 : se(0) ? 1 : 0, (x, y) => set(x, y, 2)); }
  else if (tipo === 'muro') for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) t[y * T + x] = h(x >> 1, y >> 1) < 0.07 ? -1 : 0;
  else if (tipo === 'lambri' || tipo === 'rodape') for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) t[y * T + x] = tipo === 'rodape' && y >= 12 ? (y === 12 ? -1 : -2) : tipo === 'lambri' && y < 2 ? -2 + y : x % 8 === 7 ? -1 : x % 8 === 0 ? 1 : 0;
  else if (tipo === 'tabuado') for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const fila = y >> 3; t[y * T + x] = y % 8 === 7 || (x === (fila * 9 + 3 + v * 5) % T && h(fila, v, 3) < 0.4) ? -1 : y % 8 === 0 ? 1 : 0; }   // 1.25: tábuas largas e lisas
  else if (tipo === 'piso') for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) t[y * T + x] = x % 8 === 7 || y % 8 === 7 ? -1 : ((x >> 3) + (y >> 3)) % 2 ? 0 : 1;
  else if (tipo === 'tapete') for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) t[y * T + x] = (x + y) % 8 === 0 || (x - y + 16) % 8 === 0 ? 1 : (x + y) % 8 === 4 && (x - y + 16) % 8 === 4 ? 2 : 0;
  else if (tipo === 'capacho') for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) t[y * T + x] = y < 2 ? -2 : x < 2 || x > 13 ? -1 : y % 3 === 0 ? 1 : 0;
  return { t, extra };
}
function pintaTile(c, ox, oy, nome, v, quadro = 0, mascara = null) {
  const f = CHAOS[nome][3] || 1, base = rampa(CHAOS[nome][0]), mix = (a, k) => a.map((x, i) => Math.round(base[2][i] + (x - base[2][i]) * k));
  const r = f === 1 ? base : base.map((cor, i) => mix(cor, i === 0 || i === 4 ? Math.min(1, f * 1.25) : f)), beira = f === 1 ? base[0] : mix(base[0], Math.min(1, f * 1.5));   // a beira da franja fica um pouco mais marcada que a textura
  const { t, extra } = tons(nome, v, quadro), img = c.createImageData(T, T);
  for (let i = 0; i < T * T; i++) {
    const m = mascara ? mascara(i % T, i >> 4) : 1; if (!m) continue;
    const cor = m === 2 ? beira : r[Math.max(0, Math.min(4, t[i] + 2))];
    img.data.set([cor[0], cor[1], cor[2], 255], i * 4);
  }
  for (const [x, y, cor] of extra) if (x >= 0 && y >= 0 && x < T && y < T && (!mascara || mascara(x, y) === 1)) img.data.set([...cor, 255], (y * T + x) * 4);
  // putImageData apagaria o que está embaixo; desenha num auxiliar e compõe
  const aux = Object.assign(document.createElement('canvas'), { width: T, height: T }); aux.getContext('2d').putImageData(img, 0, 0); c.drawImage(aux, ox, oy);
}

// Monta o atlas: linha por chão; colunas 0–7 variações, 8–9 quadros extras de água, 10–13 franjas (N, L, S, O)
export function criarTiles() {
  const nomes = Object.keys(CHAOS), cv = Object.assign(document.createElement('canvas'), { width: T * (F + 4), height: T * nomes.length }), c = cv.getContext('2d'), pos = {};
  nomes.forEach((nome, lin) => {
    pos[nome] = lin;
    for (let v = 0; v < V; v++) pintaTile(c, v * T, lin * T, nome, v, 0);
    if (LIQUIDO.has(CHAOS[nome][1])) for (let q = 1; q <= 2; q++) for (let v = 0; v < V; v++) pintaTile(c, (V * q + v) * T, lin * T, nome, v, q);
    if (COM_FRANJA.has(nome)) for (let d = 0; d < 4; d++) {
      const fundo = p => 2 + Math.floor(hash2(p, d, lin * 7) * 3);   // franja de 2 a 4 pixels, com a beirada escura
      pintaTile(c, (F + d) * T, lin * T, nome, d, 0, (x, y) => { const p = d % 2 ? y : x, q = d === 0 ? y : d === 1 ? 15 - x : d === 2 ? 15 - y : x, f = fundo(p); return q < f ? 1 : q === f ? 2 : 0; });
    }
  });
  return { cv, pos, T, V, F, prioridade: nome => CHAOS[nome][2], franja: nome => COM_FRANJA.has(nome) };
}
