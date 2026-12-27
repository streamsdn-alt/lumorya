// A ilha vista de cima, um pixel por tile: usada pela aba Mapa e pelo minimapa do HUD (1.12).
// Região ainda não visitada aparece escura; nada de baús, segredos ou chefes escondidos.
import { CHAO, OBJ, SOLIDO_OBJ } from '../engine/mundo.js';
import { REGIOES } from '../content/regioes.js';

export const COR = { lava: [236, 96, 36], gelo_liso: [176, 214, 236], rua: [206, 160, 124], mar: [40, 90, 160], areia: [236, 216, 150], grama: [120, 196, 100], grama_escura: [70, 150, 80], calcada: [214, 204, 186], rocha: [170, 162, 150], cinza: [96, 70, 70], neve: [240, 246, 250], breu: [98, 92, 122], laje: [214, 196, 160], trilha: [222, 190, 130], agua: [80, 160, 230], ponte: [140, 90, 50],
  praia: [245, 228, 170], lama: [122, 132, 92], relva: [140, 208, 104], duna: [240, 196, 110], capim: [172, 204, 96], ferrugem: [146, 110, 92], recife: [205, 196, 166], deque: [192, 150, 96], nuvem: [236, 240, 252], banco: [214, 196, 146], esteira: [92, 98, 109],
  grama_ambar: [214, 178, 92], grama_neve: [206, 230, 230], grama_lilas: [166, 180, 142], luz: [196, 164, 255], terra_ambar: [222, 150, 92], pedra_violeta: [176, 166, 182], pedra_sombria: [84, 72, 106], calcada_vitral: [200, 192, 210], rua_vitral: [180, 164, 198], laje_vitral: [226, 216, 196],
  trilha_mata: [176, 144, 95], trilha_lago: [213, 203, 169], trilha_pedra: [128, 124, 122], trilha_cinza: [151, 112, 92], trilha_neve: [180, 204, 224], trilha_breu: [170, 165, 180], trilha_concha: [214, 172, 110], trilha_lama: [178, 152, 106], trilha_jade: [210, 214, 172], trilha_duna: [204, 142, 66], trilha_vento: [208, 171, 112], trilha_ferro: [180, 188, 198], trilha_recife: [158, 130, 92] };   // 1.16: Ilha do Vitral
let guardada = null, chave = '';
// canvas do tamanho do mapa (m.w × m.h); refeito só quando o jogador descobre outra região
export function imagemDaIlha(m, jog) {
  const k = m.id + '|' + Object.keys(jog.descobertas).sort().join(); if (guardada && chave === k && guardada.width === m.w) return guardada;
  const cv = Object.assign(document.createElement('canvas'), { width: m.w, height: m.h }), c = cv.getContext('2d'), im = c.createImageData(m.w, m.h);
  for (let i = 0; i < m.w * m.h; i++) {
    let cor = COR[CHAO[m.chao[i]]] || [0, 0, 0]; const o = OBJ[m.obj[i]], R = REGIOES[m.reg[i]];
    if (o && SOLIDO_OBJ.has(o)) cor = cor.map(v => v * 0.6);
    if (R && !jog.descobertas[R.id]) { const g = (cor[0] + cor[1] + cor[2]) / 3; cor = [g * 0.3 + 28, g * 0.3 + 26, g * 0.3 + 46]; }   // região ainda não visitada
    im.data.set([cor[0], cor[1], cor[2], 255], i * 4);
  }
  c.putImageData(im, 0, 0); guardada = cv; chave = k; return cv;
}
export const regiaoDoTile = (m, x, y) => REGIOES[m.reg[Math.floor(y) * m.w + Math.floor(x)]] || null;

// O que aparece no mapa (2.0): você, a gente da cidade (círculos verdes) e os portais já vistos (triângulos). Nada de outros jogadores, mestres ou bosses.
export const MARCAS = { voce: '#ff4a4a', cidade: '#3fd45a', portal: '#7fe3ff', apagado: '#8d87a0' };
export function forma(c, qual, x, y, t, cor) {
  const faz = (r, k) => { c.fillStyle = k; c.beginPath(); if (qual === 'portal') { c.moveTo(x, y - r * 1.15); c.lineTo(x + r * 1.1, y + r * 0.85); c.lineTo(x - r * 1.1, y + r * 0.85); c.closePath(); } else c.arc(x, y, r, 0, 7); c.fill(); };
  faz(t + (qual === 'portal' ? 2 : 1.2), '#1a1024'); if (qual === 'voce') { faz(t, '#fff'); faz(t * 0.62, cor); } else faz(t, cor);
}
// px(x, y): de tiles para pontos da tela, ou null se ficou de fora · t: o tamanho das marcas
export function marcas(c, m, jog, eu, gente, portais, px, t) {
  const r = REGIOES.findIndex(q => q.id === m.cidade), dentro = p => m.reg[Math.floor(p.y) * m.w + Math.floor(p.x)] === r, por = (qual, x, y, k, cor) => { const p = px(x, y); if (p) forma(c, qual, ...p, k, cor); };
  if (jog.descobertas[m.cidade]) for (const n of [...m.npcs.filter(n => n.papel !== 'desafio' && dentro(n)), ...gente.filter(dentro)]) por('cidade', n.x, n.y, t * 0.62, MARCAS.cidade);
  for (const p of portais) por('portal', p.x, p.y, t, p.aceso ? MARCAS.portal : MARCAS.apagado);
  por('voce', eu.x, eu.y, t * 1.15, MARCAS.voce);
}
