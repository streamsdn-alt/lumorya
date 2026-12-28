// As peças grandes dos lugares de longe (0.25.0): o Altar, o Trono Partido e o gigante do Vale das Costelas.
// Cada uma diz a profundidade de cada ponto do desenho (t, na direção da câmera). De frente a arte fica igual; a sombra, o sol e a câmera mostram degrau, arco e costela de verdade.
import { THREE, tex, nova } from './base.js';
import { relevo, mat, noite } from './volumes.js';
import { CAMERA } from '../../content/cena.js';
const E = CAMERA.emPe, S = Math.sin(CAMERA.inclina), dentro = (x, y, [cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const alt = (H, y) => (H - y) / 32 * E, chao = (H, y, h = 0) => -(alt(H, y) - h) / S;                  // chao: a profundidade de um ponto que está numa superfície deitada, na altura h

// ---------- o Altar: quatro degraus redondos, a mesa, a bacia e o arco em pé atrás dela ----------
const DEGRAUS = [[120, 145, 77, 25, 10], [120, 155, 90, 31, 9], [120, 168, 104, 32, 10], [120, 177, 121, 39, 11]];   // de cima para baixo: meio, raios e altura da borda, em pontos
function altar(H) {
  const alturas = DEGRAUS.map((_, i) => DEGRAUS.slice(i).reduce((n, d) => n + d[4], 0) / 32 * E), piso = alturas[0], mesa = chao(H, 152, piso), tampo = alt(H, 142) + mesa * S, bacia = chao(H, 134, tampo), agua = alt(H, 127) + bacia * S, arco = chao(H, 139, piso);
  return (x, y) => {
    if (dentro(x, y, [120, 122, 24, 15]) && (y < 134 || Math.abs(x - 120) < 12)) return y > 127 ? bacia : chao(H, y, agua);
    if (dentro(x, y, [120, 134, 35, 15]) || (y > 140 && y < 157 && x > 88 && x < 151)) return y > 142 - 11 * (Math.abs(x - 120) / 34) ** 2 ? mesa - 0.5 * (Math.abs(x - 120) / 34) ** 2 : chao(H, y, tampo);
    if (y < 118 || (Math.hypot(x - 120, y - 69.5) < 76 && y < 139)) return arco;
    for (let i = 0; i < 4; i++) { const [cx, cy, rx, ry, b] = DEGRAUS[i], u = (x - cx) / rx; if (Math.abs(u) > 1) continue; const beira = cy + ry * Math.sqrt(1 - u * u); if (y <= beira) return chao(H, y, alturas[i]); if (y <= beira + b) return chao(H, beira, alturas[i]); }
    const u = Math.min(1, Math.abs(x - 120) / 121); return chao(H, 188 + 39 * Math.sqrt(1 - u * u));
  };
}
// ---------- o Trono: faixas de cima a baixo, cada uma em pé ou deitada ----------
const FAIXAS = [[147, 139, 1], [139, 134, 0], [134, 126, 1], [126, 121, 0], [121, 112, 1], [112, 107, 0], [107, 90, 1], [90, 82, 0], [82, -1, 1]], BRACO = [[107, 73, 1], [73, 65, 0]];   // [de, até, em pé?]
function trono(H) {
  const passa = (L, t, h) => { const r = []; for (const [a, b, pe] of L) { if (pe) { r.push([a, b, () => t]); h += (a - b) / 32 * E; } else { const k = h; r.push([a, b, y => chao(H, y, k)]); t = chao(H, b, k); } } return r; };
  const meio = passa(FAIXAS, 0, 0), frente = meio[6][2](100), fundo = meio[8][2](0), topo = alt(H, 73) + frente * S, acha = (L, y) => { for (const [a, b, f] of L) if (y > b && y <= a) return f(y); return 0; };
  return (x, y) => {
    if (y > 96 && y < 125 && x > 61 && x < 95) return meio[3][2](123);                                   // a ponta que caiu, apoiada no segundo degrau
    if ((x < 54 || x > 95) && y <= 107) return y > BRACO[0][1] ? frente : y > BRACO[1][1] ? chao(H, y, topo) : fundo;
    return acha(meio, y);
  };
}
// ---------- o gigante: os ossos do lado de lá ficam um tile para trás; o crânio e as costelas têm barriga; a ponta da cauda deita no chão ----------
function gigante(H, s) {
  const W = s.width, d = s.getContext('2d').getImageData(0, 0, W, H).data;
  const longe = (x, y) => { let n = 0, k = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const u = Math.round(x + i), v = Math.round(y + j); if (u < 0 || v < 0 || u >= W || v >= H) continue; const q = (v * W + u) * 4; if (d[q + 3] < 128 || d[q] + d[q + 1] + d[q + 2] < 150) continue; n++; if (d[q + 2] > d[q] + 18 && d[q] < 130) k++; } return n > 2 && k > n * 0.6; };
  return (x, y) => {
    if (x > 205 && y > 132) return Math.max(chao(H, y, 0.16), chao(H, y));
    const k = Math.max(0, Math.min(1, (x - 155) / 40)), pe = chao(H, 138 - 8 * k), limite = chao(H, y); if (longe(x, y)) return Math.max(pe - 1.05, limite);
    let t = pe; if (x < 66 && y > 78) t += 0.5 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 36) ** 2 - ((y - 112) / 30) ** 2)); else if (x > 120 && x < 232 && y < 122) t += 0.45 * Math.sin(Math.min(1, Math.max(0, (y - 8) / 112)) * Math.PI) - 0.25; return Math.max(t, limite);
  };
}
export const GRANDES = {
  altar_celeste: { t: altar, malha: 84, apoios: [[0, 3.3, 0.9]], acesos: (r, g, b, y) => y < 70 && Math.max(r, g, b) - Math.min(r, g, b) > 88 && !(r > g && g > b && r - g < 70 && r - b < 130) || (y > 114 && y < 128 && r > 205 && b > 244), forca: 1.5, base: 0.35 },
  trono_partido: { t: trono, malha: 62, apoios: [[0, 2.3, 0.05]], acesos: (r, g, b) => b > 120 && r > g + 40 && b > g + 60, forca: 1.5, base: 0.25 },
  esqueleto: { t: gigante, malha: 120, apoios: [[-4.2, 0.95, 0.9], [-1.4, 1.7, 1], [1.4, 0.9, 1.3], [3.6, 1.5, 0.75]], acesos: (r, g, b) => b > 170 && b > g + 45 && b > r + 15, forca: 1.4, base: 0.2 },
};
// o que brilha: só os pontos com cor de gema, de cristal ou de flor
function luzDe(s, bate) { const c = nova(s.width, s.height), g = c.getContext('2d'); g.drawImage(s, 0, 0); const im = g.getImageData(0, 0, s.width, s.height), d = im.data; for (let i = 0, k = 0; i < d.length; i += 4, k++) { if (d[i + 3] < 128 || !bate(d[i], d[i + 1], d[i + 2], Math.floor(k / s.width), k % s.width)) d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = 255; } g.putImageData(im, 0, 0); return c; }
export function pecaGrande(tipo, s) {
  const G = GRANDES[tipo], m = mat(s, { emissiveMap: tex(luzDe(s, G.acesos)), emissive: '#ffffff', emissiveIntensity: 0 }); m.userData.forca = G.forca; m.userData.base = G.base; noite.push(m);
  return new THREE.Mesh(relevo(s, 32, { t: G.t(s.height, s), malha: G.malha }), m);
}
