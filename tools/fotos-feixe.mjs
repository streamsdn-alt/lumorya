// Fotos dos feixes de luz: node tools/fotos-feixe.mjs <porta>
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js';
const j = await abrirJogo({ porta: +process.argv[2] });
try {
  await j.ir('/?dev'); await j.entrar('Lume'); await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 60, xp: 0 }; o.lumbra = 6; o.time = [Object.assign(criar('ogalu', 60, { est: 2 }), { id: 'p0' })]; });
  const e = await j.avaliar(`const q = __BW.mundo.estruturas.find(e => e.tipo === 'farol'); return [q.x, q.y, q.w, q.h]`); console.log('farol', e);
  const vai = (x, y, dir, hora) => j.avaliar(`__BW.hora = ${hora}; __BW.eu.x = ${x} * 16; __BW.eu.y = ${y} * 16; __BW.eu.dir = ${dir}; __BW.eu.vira = null; __BW.carencia = 60`), fx = e[0] + e[2] / 2, fy = e[1] + e[3];
  await vai(fx, fy + 1.5, 0, 0); await j.dorme(4200); await j.foto('fotos/fx-farol1.png'); await j.dorme(3000); await j.foto('fotos/fx-farol2.png');
  await vai(fx - 9, fy + 3, 2, 0.74); await j.dorme(1200); await j.foto('fotos/fx-tarde.png');
  for (const [d, n] of [[1, 'esq'], [3, 'cima'], [2, 'dir']]) { await vai(247, 158, d, 0); await j.dorme(1500); await j.foto(`fotos/fx-lumbra-${n}.png`); }
} catch (x) { console.log('PAROU', x.message.slice(0, 500)); await j.foto('fotos/fx-erro.png'); }
console.log(j.erros.slice(0, 2)); await j.fechar(); process.exit(0);
