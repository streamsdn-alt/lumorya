// A Lumbra na captura, para conferir o feixe: node tools/fotos-captura.mjs <porta>
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js';
const j = await abrirJogo({ porta: +process.argv[2] }), clica = t => j.avaliar(`const b = [...document.querySelectorAll('button')].filter(q => ${t}.test(q.textContent) && q.offsetParent && !q.disabled).pop(); if (b) b.click(); return !!b`);
try {
  await j.ir('/?dev'); await j.entrar('Lume'); await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 20, xp: 0 }; o.lumbra = 6; Object.assign(o.itens, { caixa_comum: 9, caixa_arcana: 9 }); o.time = [Object.assign(criar('ogalu', 20, { est: 1 }), { id: 'p0' })]; });
  await j.avaliar(`__BW.hora = 0; __BW.eu.x = 247 * 16; __BW.eu.y = 158 * 16; __BW.carencia = 0`); await j.dorme(2500);
  for (let i = 0; i < 30 && await j.avaliar(`return __BW.modo`) !== 'batalha'; i++) { await j.avaliar(`__BW.hora = 0; const s = __BW.selvagens.filter(s => !s.presa)[0]; if (s) { __BW.eu.x = s.x - 6; __BW.eu.y = s.y; }`); await j.dorme(450); }
  await j.dorme(3500); await j.foto('fotos/fx-bat1.png'); await clica('/Lumbra/'); await j.dorme(600); await clica('/Cobre|Prata/'); await j.dorme(300); await clica('/^(Apontar|Acender|Usar)/'); await j.dorme(1500); await j.foto('fotos/fx-bat2.png'); await j.dorme(1000); await j.foto('fotos/fx-bat3.png');
} catch (x) { console.log('PAROU', x.message.slice(0, 400)); await j.foto('fotos/fx-erro.png'); }
console.log(j.erros.slice(0, 2)); await j.fechar(); process.exit(0);
