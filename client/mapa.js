// A ilha vista de cima, um pixel por tile: usada pela aba Mapa e pelo minimapa do HUD (1.12).
// A aba Mapa se revela por onde a pessoa passa (engine/neblina.js); nada de baús, segredos ou chefes escondidos.
import { CHAO, OBJ, SOLIDO_OBJ, hash2 } from '../engine/mundo.js';
import { NEBLINA, vistaDe, viuQuadro } from '../engine/neblina.js';
import { REGIOES } from '../content/regioes.js';

export const COR = { lava: [236, 96, 36], gelo_liso: [176, 214, 236], rua: [206, 160, 124], mar: [40, 90, 160], areia: [236, 216, 150], grama: [120, 196, 100], grama_escura: [70, 150, 80], calcada: [214, 204, 186], rocha: [170, 162, 150], cinza: [96, 70, 70], neve: [240, 246, 250], breu: [98, 92, 122], laje: [214, 196, 160], trilha: [222, 190, 130], agua: [80, 160, 230], ponte: [140, 90, 50],
  praia: [245, 228, 170], lama: [122, 132, 92], relva: [140, 208, 104], duna: [240, 196, 110], capim: [172, 204, 96], ferrugem: [146, 110, 92], recife: [205, 196, 166], deque: [192, 150, 96], nuvem: [236, 240, 252], banco: [214, 196, 146], esteira: [92, 98, 109],
  grama_ambar: [214, 178, 92], grama_neve: [206, 230, 230], grama_lilas: [166, 180, 142], luz: [196, 164, 255], terra_ambar: [222, 150, 92], pedra_violeta: [176, 166, 182], pedra_sombria: [84, 72, 106], calcada_vitral: [200, 192, 210], rua_vitral: [180, 164, 198], laje_vitral: [226, 216, 196],
  trilha_mata: [176, 144, 95], trilha_lago: [213, 203, 169], trilha_pedra: [128, 124, 122], trilha_cinza: [151, 112, 92], trilha_neve: [180, 204, 224], trilha_breu: [170, 165, 180], trilha_concha: [214, 172, 110], trilha_lama: [178, 152, 106], trilha_jade: [210, 214, 172], trilha_duna: [204, 142, 66], trilha_vento: [208, 171, 112], trilha_ferro: [180, 188, 198], trilha_recife: [158, 130, 92] };   // 1.16: Ilha do Vitral
const IMAGENS = new WeakMap();
// canvas do tamanho do mapa (m.w × m.h), com a ilha inteira: é o do minimapa, que só mostra o que está em volta
export function imagemDaIlha(m) {
  let cv = IMAGENS.get(m); if (cv) return cv;
  cv = Object.assign(document.createElement('canvas'), { width: m.w, height: m.h }); const c = cv.getContext('2d'), im = c.createImageData(m.w, m.h);
  for (let i = 0; i < m.w * m.h; i++) {
    let cor = COR[CHAO[m.chao[i]]] || [0, 0, 0]; const o = OBJ[m.obj[i]]; if (o && SOLIDO_OBJ.has(o)) cor = cor.map(v => v * 0.6);
    im.data.set([cor[0], cor[1], cor[2], 255], i * 4);
  }
  c.putImageData(im, 0, 0); IMAGENS.set(m, cv); return cv;
}
// 0.8.7: a ilha como este jogador a conhece. O que ele ainda não viu fica debaixo da névoa, com a beirada irregular.
export function ilhaRevelada(m, jog) {
  const s = vistaDe(jog, m), N = NEBLINA.lado, cv = Object.assign(document.createElement('canvas'), { width: m.w, height: m.h }), c = cv.getContext('2d'); c.drawImage(imagemDaIlha(m), 0, 0);
  const im = c.getImageData(0, 0, m.w, m.h), d = im.data, v = (a, b) => viuQuadro(m, s, a, b) ? 1 : 0;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const u = (x + 0.5) / N - 0.5, w = (y + 0.5) / N - 0.5, a = Math.floor(u), b = Math.floor(w), fu = u - a, fw = w - b, k = (v(a, b) * (1 - fu) + v(a + 1, b) * fu) * (1 - fw) + (v(a, b + 1) * (1 - fu) + v(a + 1, b + 1) * fu) * fw, r = hash2(x, y, 9), i = (y * m.w + x) * 4;
    if (k > 0.62 + r * 0.1) continue; const meio = k > 0.4 + r * 0.12, onda = hash2(x >> 2, y >> 1, 4) > 0.86 ? 7 : 0;   // três faixas: vista, penumbra e névoa
    if (meio) for (let q = 0; q < 3; q++) d[i + q] = d[i + q] * 0.4 + [30, 30, 62][q] * 0.6; else { d[i] = 27 + onda; d[i + 1] = 30 + onda; d[i + 2] = 60 + onda; }
  }
  c.putImageData(im, 0, 0); return cv;
}
export const regiaoDoTile = (m, x, y) => REGIOES[m.reg[Math.floor(y) * m.w + Math.floor(x)]] || null;

// O que aparece no mapa (2.0): você e os prismas de energia já vistos (losangos); no minimapa, também as pessoas (círculos verdes). Nada de outros jogadores, mestres ou bosses.
export const MARCAS = { voce: '#ff4a4a', cidade: '#3fd45a', grupo: '#ffc93c', portal: '#7fe3ff', apagado: '#8d87a0' };
export function forma(c, qual, x, y, t, cor) {
  const faz = (r, k) => { c.fillStyle = k; c.beginPath(); if (qual === 'portal') { c.moveTo(x, y - r * 1.35); c.lineTo(x + r * 0.95, y); c.lineTo(x, y + r * 1.35); c.lineTo(x - r * 0.95, y); c.closePath(); } else c.arc(x, y, r, 0, 7); c.fill(); };
  faz(t + (qual === 'portal' ? 2 : 1.2), '#1a1024'); if (qual === 'voce') { faz(t, '#fff'); faz(t * 0.62, cor); } else faz(t, cor);
}
// px(x, y): de tiles para pontos da tela, ou null se ficou de fora · t: o tamanho das marcas · gente: quem mora na ilha (só o minimapa mostra)
export function marcas(c, m, eu, gente, portais, px, t, grupo = []) {
  const por = (qual, x, y, k, cor) => { const p = px(x, y); if (p) forma(c, qual, ...p, k, cor); };
  for (const n of gente) if (n.papel !== 'desafio') por('cidade', n.x, n.y, t * 0.62, MARCAS.cidade);
  for (const p of portais) por('portal', p.x, p.y, t, p.aceso ? MARCAS.portal : MARCAS.apagado);
  for (const p of grupo) por('voce', p.x, p.y, t, MARCAS.grupo);
  por('voce', eu.x, eu.y, t * 1.15, MARCAS.voce);
}
