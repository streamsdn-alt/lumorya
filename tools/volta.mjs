// Sai do jogo em vários lugares e confere se volta no mesmo ponto: na grama, dentro do farol, na própria casa, na rua, voando sobre o mar e depois de perder a conexão.
import { abrirJogo } from './navegador.mjs';
import { criar } from '../engine/criatura.js';
const j = await abrirJogo({ porta: Number(process.argv[2] || 8881) }), ruins = []; await j.ir('/?dev'); await j.entrar();
await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 58, xp: 0 }; o.lumbra = 14; o.time = ['dalquo', 'pufru', 'loyru', 'ozen'].map((q, i) => Object.assign(criar(q, 55, { est: 2 }), { id: 'z' + i + 'teste' })); });
const agora = () => j.avaliar(`const J = __BW; return JSON.stringify([Math.round(J.eu.x), Math.round(J.eu.y), J.mundo.sala || null, J.eu.dir, J.regiao && J.regiao.id])`).then(JSON.parse);
const volta = async (nome, antes, folga = 1) => { await j.dorme(2600); const a = antes || await agora(); await j.cdp('Page.navigate', { url: 'about:blank' }); await j.dorme(500); await j.ir('/?dev'); await j.esperar(`__BWO.portao === 'lobby'`); await j.dorme(500); await j.avaliar(`document.querySelector('#lbJogar').click()`); await j.dorme(500);
  const b = await agora(), d = Math.hypot(a[0] - b[0], a[1] - b[1]), ok = d <= folga && a[2] === b[2]; console.log(ok ? '✓' : '✗', nome, JSON.stringify(a), '→', JSON.stringify(b)); if (!ok) ruins.push(nome); return b; };
const vai = (x, y, dir) => j.avaliar(`__BW.carencia = 99; __BW.eu.x = ${x}; __BW.eu.y = ${y}; __BW.eu.dir = ${dir}`), sala = id => j.avaliar(`return JSON.stringify(await __BW.devSala(${id ? `'${id}'` : 'null'}))`);
await vai(218.5 * 16, 190 * 16, 1); await volta('na grama, perto do rio'); await j.foto('fotos/volta-grama.png');
await j.avaliar(`__BWO.ws.close()`); await j.dorme(2500); { const b = await agora(); console.log(Math.abs(b[0] - 3496) < 2 ? '✓' : '✗', 'depois de cair a conexão', JSON.stringify(b)); if (Math.abs(b[0] - 3496) > 1) ruins.push('conexão'); }
await j.avaliar(`await __BW.irPara()`); await j.dorme(1200); await console.log(await sala('laboratorio')); await j.dorme(400); await j.avaliar(`const m = __BW.mundo; __BW.eu.x += 20; __BW.eu.y -= 24; if (!__BW.cabeAqui()) { __BW.eu.x -= 20; }`); await volta('dentro do farol'); await j.foto('fotos/volta-farol.png');
await sala(null); await j.dorme(1200); console.log(await sala('casa')); await j.dorme(400); await j.avaliar(`__BW.eu.y -= 20`); await volta('na própria casa');
await sala(null); await j.dorme(600); await j.avaliar(`__BW.eu.x += 40`); await volta('na rua das casas');
await j.avaliar(`await __BW.pedir('sairSala', [true]); __BW.chegar()`); await j.dorme(1200);
await j.avaliar(`const J = __BW, m = J.ilha; await J.montar('voar'); let p = null; for (let y = 100; y < 230 && !p; y++) for (let x = 150; x < 300; x++) if (m.chao[y * m.w + x] === 0 && m.chao[y * m.w + x + 3] === 0 && m.chao[y * m.w + x - 6] !== 0) { p = [x * 16, y * 16]; break; } J.eu.x = p[0]; J.eu.y = p[1]; return JSON.stringify([J.monta && J.monta.modo, p])`).then(console.log);
{ await j.dorme(2600); const a = await agora(), b = await volta('voando sobre a água: chão mais perto', a, 16 * 12); }
console.log('erros da página:', j.erros.slice(0, 3)); await j.fechar(); process.exitCode = ruins.length || j.erros.length ? 1 : 0;
