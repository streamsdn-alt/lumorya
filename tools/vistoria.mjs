// O vistoriador: anda pelo mapa inteiro e fotografa quadro a quadro, sem painéis, para conferir a olho.
//   node tools/vistoria.mjs ilha1 8901 parte/partes [hora 0-1] [x0,y0,x1,y1] [pasta]      depois: python tools/folha.py saida.jpg 2 800 pasta/ilha1-*.png
import { abrirJogo } from './navegador.mjs';
import { mundoPadrao } from '../engine/sessao.js';
import { CHAO } from '../engine/mundo.js';
const [, , id = 'ilha1', porta = '8901', parte = '1/1', hora = '.5', caixa = '', pasta = 'fotos/v', zoom = '.5'] = process.argv, [p, ps] = parte.split('/').map(Number), m = mundoPadrao(id), Z = +zoom, PX = Math.round(18 / Z), PY = Math.round(12 / Z);
const [x0, y0, x1, y1] = caixa ? caixa.split(',').map(Number) : [0, 0, m.w, m.h], quadros = [];
for (let y = y0; y < y1; y += PY) for (let x = x0; x < x1; x += PX) { let terra = 0; for (let b = y; b < Math.min(m.h, y + PY); b++) for (let a = x; a < Math.min(m.w, x + PX); a++) if (!['mar', 'vazio'].includes(CHAO[m.chao[b * m.w + a]])) terra++; if (terra > 40) quadros.push([x + PX / 2, y + PY / 2]); }
const meus = quadros.filter((_, i) => i % ps === p - 1), j = await abrirJogo({ porta: +porta }); console.log(id, quadros.length, 'quadros; meus:', meus.length);
try {
  await j.irArquivo('?dev&novo'); await j.tamanho(1280, 900, true);
  await j.avaliar(`const s=document.createElement('style');s.textContent='#app>*:not(canvas){visibility:hidden!important}#app>* *{visibility:hidden!important}';document.head.append(s);const B=__BW;document.querySelector('#painel').hidden=true;B.zoom=${Z};B.jogador.tutorial={passo:'fim',feito:true};B.jogador.conquistas={nadar:1,voar:1};if(B.mundo.id!=='${id}'){B.jogador.mapa='${id}';B.chegar();}B.ajustar()`);
  await j.dorme(500); console.log(await j.avaliar(`return __BW.mundo.id+' '+__BW.vw+'x'+__BW.vh`));
  for (const [x, y] of meus) { await j.avaliar(`const B=__BW;B.hora=${hora};B.modo='mundo';B.eu.x=${x * 16};B.eu.y=${y * 16};B.cam.x=B.eu.x-B.vw/2;B.cam.y=B.eu.y-B.vh/2`); await j.dorme(900); await j.avaliar(`__BW.hora=${hora}`); await j.dorme(60); await j.foto(`${pasta}/${id}-${String(Math.round(y)).padStart(3, '0')}-${String(Math.round(x)).padStart(3, '0')}.png`); }
} catch (e) { console.log(e.message); }
console.log(j.erros.slice(0, 3)); await j.fechar(); process.exit();
