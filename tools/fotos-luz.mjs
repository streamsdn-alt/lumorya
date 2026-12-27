// Fotos dos lugares para conferir a luz: node tools/fotos-luz.mjs <pasta> <com|sem> <porta> lugar[:hora] ...
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js';
const LUGAR = { farol: ['ilha1', 160, 163], praca: ['ilha1', 150, 152], campo: ['ilha1', 247, 152], bosque: ['ilha1', 142, 94], lago: ['ilha1', 168, 203], vulcao: ['ilha1', 93, 160], vitral: ['ilha2', 112, 204], canion: ['ilha2', 55, 167], pico: ['ilha2', 108, 93], ruinas: ['ilha2', 255, 135], ruinas2: ['ilha2', 199, 213], fenda: ['ilha2', 296, 258], altar: ['ilha2', 28.5, 268], cais: ['ilha2', 119, 240] };
const [pasta, modo, porta, ...lista] = process.argv.slice(2), j = await abrirJogo({ porta: +porta });
try {
  await j.ir('/?dev'); await j.entrar('Lume'); await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 60, xp: 0 }; o.lumbra = 14; o.time = ['quibo', 'ogalu'].map((sp, i) => Object.assign(criar(sp, 60, { est: 2 }), { id: 'p' + i })); for (const k of ['caetano', 'yara', 'dirceu', 'otavio', 'zuleica', 'guardiao', 'guilherme', 'heitor', 'damiao', 'neusa', 'icaro', 'selene']) o.vencidos[k] = 1; });
  for (const q of lista) { const [l, hora = '0'] = q.split(':'), [mapa, x, y] = LUGAR[l];
    if (await j.avaliar(`return __BW.jogador.mapa`) !== mapa) await j.preparar(o => { o.mapa = mapa; o.sala = null; });
    await j.avaliar(`__BW.semLuz = ${modo === 'sem'}; __BW.regiao = null; __BW.hora = ${hora}; __BW.eu.x = ${x} * 16; __BW.eu.y = ${y} * 16; __BW.eu.dir = 1; __BW.carencia = 60`); await j.dorme(2200); await j.foto(`fotos/${pasta}-${l}-${String(hora).replace('.', '')}-${modo}.png`); }
} catch (e) { console.log('PAROU', e.message.slice(0, 400)); await j.foto(`fotos/${pasta}-erro.png`); }
if (j.erros.length) console.log(j.erros.slice(0, 2)); await j.fechar(); process.exit(0);
