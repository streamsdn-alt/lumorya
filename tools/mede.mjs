// Desempenho do mapa com o processador freado, como um celular: node tools/mede.mjs <porta> <freio>   (freio 4 = celular médio, 6 = celular simples)
import { abrirJogo } from './navegador.mjs';
const [porta, freio] = process.argv.slice(2).map(Number), j = await abrirJogo({ porta });
try { await j.cdp('Page.navigate', { url: j.base + '/?dev&medir' }); await j.esperar('globalThis.__BW && __BW.medida'); await j.cdp('Emulation.setCPUThrottlingRate', { rate: freio }); await j.esperar('__BW.resultado', 54000); await j.cdp('Emulation.setCPUThrottlingRate', { rate: 1 }); await j.dorme(300); console.log('freio', freio); console.table(await j.avaliar('return __BW.resultado')); await j.foto(`fotos/mede-${freio}.png`); } catch (e) { console.log('PAROU', e.message.slice(0, 400)); await j.foto('fotos/mede-erro.png'); }
console.log(j.erros.slice(0, 2)); await j.fechar(); process.exit(0);
