// O modo foto de ponta a ponta: node tools/foto.mjs <porta> [largura] [altura]. Abre pelo Perfil, mexe em tudo, tira, e confere que nada mudou depois de sair.
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js'; import { writeFileSync } from 'node:fs';
const [, , porta = 8996, W = 390, H = 844, hora = '0.46'] = process.argv, j = await abrirJogo({ porta: +porta }), falhas = [], v = (n, c, x = '') => { console.log(c ? '✓' : '✗', n, x); if (!c) falhas.push(n); }, P = `fotos/foto-${W}-${hora.replace('.', '')}-`;
const bot = t => j.avaliar(`const b = [...document.querySelectorAll('#foto button, #painel button, #menu button')].find(b => (b.getAttribute('aria-label') || b.textContent).trim() === ${JSON.stringify(t)} && b.offsetParent); if (!b) throw new Error('sem botão ' + ${JSON.stringify(t)}); b.click()`);
try {
  await j.tamanho(+W, +H, +W < 500); await j.ir('/?dev'); await j.entrar('Fotografa'); await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.time = [criar('lelumo', 27, { est: 2 }), criar('auken', 12, { est: 1 })]; });
  await j.avaliar(`__BW.hora = ${hora}; __BW.eu.x = 158 * 16; __BW.eu.y = 150 * 16`); await j.dorme(900); const antes = await j.avaliar(`const { x, y, dir } = __BW.eu; return JSON.stringify([x, y, dir, __BW.modo])`);
  await j.avaliar(`__BW.abrirMenu ? __BW.abrirMenu('perf') : document.querySelector('#btMenu').click()`); await j.dorme(500); await j.avaliar(`const b = document.querySelector('#menu [data-aba=perf]'); if (b) b.click()`); await j.dorme(900); await j.foto(P + '0.png');
  await bot('Foto'); await j.dorme(1300); await j.foto(P + '1.png'); v('abriu', await j.avaliar(`return __BW.modo === 'foto' && !document.querySelector('#hud').offsetParent`));
  await bot('Virar'); await bot('Pose'); await bot('Pose'); await bot('Carinha'); await bot('Criatura'); await bot('Lado'); await bot('Aproximar'); await j.dorme(1300); await j.foto(P + '2.png');
  await bot('Tirar a foto'); await j.dorme(900); await j.foto(P + '3.png');
  const b64 = await j.avaliar(`const im = document.querySelector('#painel img'), cv = document.createElement('canvas'); await im.decode(); cv.width = im.naturalWidth; cv.height = im.naturalHeight; cv.getContext('2d').drawImage(im, 0, 0); return cv.toDataURL('image/png').split(',')[1]`); writeFileSync(P + 'imagem.png', Buffer.from(b64, 'base64')); v('a imagem saiu', b64.length > 50000, `${Math.round(b64.length * 0.75 / 1024)} KB`);
  await bot('Tirar outra'); v('volta para o visor', await j.avaliar(`return __BW.modo === 'foto' && document.querySelector('#painel').hidden`)); await bot('Sair da foto'); await j.dorme(400);
  v('nada mudou', antes === await j.avaliar(`const { x, y, dir } = __BW.eu; return JSON.stringify([x, y, dir, __BW.modo])`), antes); await j.foto(P + '4.png');
  await j.avaliar(`__BW.abrirFoto()`); await j.dorme(300); await j.avaliar(`__BWO.ws.close()`); await j.dorme(2500); v('sobrevive a uma queda', await j.avaliar(`return !!document.querySelector('#foto') === (__BW.modo === 'foto')`)); v('sem erros', !j.erros.length, j.erros.slice(0, 3).join(' | '));
} catch (e) { console.log('parou:', e.message.slice(0, 300), j.erros.slice(0, 3)); falhas.push('parou'); await j.foto(P + 'erro.png'); }
await j.fechar(); process.exit(falhas.length ? 1 : 0);
