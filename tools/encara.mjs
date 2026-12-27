// Todas as formas como aparecem na batalha: node tools/encara.mjs <porta>. À esquerda a minha (de costas), à direita a do rival. As duas têm de olhar uma para a outra.
import { abrirJogo } from './navegador.mjs'; import { writeFileSync } from 'node:fs'; import { ESPECIES } from '../content/especies.js';
const j = await abrirJogo({ porta: +(process.argv[2] || 8885) });
await j.ir('/?dev'); const ids = Object.keys(ESPECIES), todas = ids.flatMap(sp => ESPECIES[sp].formas.map((f, est) => [sp, est, f.nome])), POR = 48;
for (let n = 0; n * POR < todas.length; n++) {
  const r = await j.avaliar(`const L = ${JSON.stringify(todas.slice(n * POR, n * POR + POR))}, C = 8, W = 210, H = 118, cv = Object.assign(document.createElement('canvas'), { width: C * W, height: Math.ceil(L.length / C) * H }), g = cv.getContext('2d'); g.fillStyle = '#7fae6a'; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false; g.font = '13px sans-serif';
    for (const [i, [sp, est, nome]] of L.entries()) { const x = i % C * W, y = Math.floor(i / C) * H; for (const [v, k] of [['E', 0], ['D', 1]]) { let s; for (let t = 0; t < 40; t++) { s = __BW.devVista(sp, est, v); if (s && s.width > 4) break; await new Promise(r => setTimeout(r, 50)); } const e = 1.25, w = s.width * e, h = s.height * e; g.save(); g.translate(x + 52 + k * 102, y + 98); if (!k) g.scale(-1, 1); g.drawImage(s, -w / 2, -h, w, h); g.restore(); } g.fillStyle = '#10141f'; g.fillText(nome, x + 6, y + 113); g.strokeRect(x, y, W, H); }
    return cv.toDataURL('image/png').slice(22)`);
  writeFileSync(`fotos/encara-${n + 1}.png`, Buffer.from(r, 'base64'));
}
console.log(todas.length, 'formas', j.erros.slice(0, 2)); await j.fechar(); process.exit(0);
