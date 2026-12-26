// As telas da interface que o passeio.mjs não abre: entrada, chaves de dentro das abas, janela da criatura. Avisa o que ainda rola. Uso: node tools/passeio3.mjs
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js';
const j = await abrirJogo({ largura: 390, altura: 844, porta: 8871 }), D = j.dorme, f = n => j.foto(`fotos/ui-${n}.png`);
const rola = n => j.avaliar(`return [...document.querySelectorAll('#menu *, #painel *, #portao *')].filter(x => x.offsetParent && x.scrollHeight > x.clientHeight + 3 && /auto|scroll/.test(getComputedStyle(x).overflowY)).map(x => x.id || x.className).join()`).then(r => r && console.log('rola em', n + ':', r));
const corta = n => j.avaliar(`return ['#mLista','#mDet','#pC'].filter(s => { const x = document.querySelector(s); return x && x.offsetParent && x.scrollHeight > x.clientHeight + 3; }).join()`).then(r => r && console.log('corta em', n + ':', r));
try {
  await j.ir('/?dev'); await D(1200); await f('entrada'); await rola('entrada');
  await j.entrar('Lume');
  await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 9, xp: 40 }; o.lumbra = 4; o.caixotas = 1200; o.mapa = 'ilha1'; Object.assign(o.itens, { caixa_comum: 18, pocao: 5, pocao_grande: 2 }); o.time = [criar('lelumo', 9, { est: 1 }), criar('mofru', 6), criar('zefiko', 7), criar('quibo', 5), criar('trizo', 4), criar('orek', 3)]; for (let i = 0; i < 14; i++) o.armazem.push(criar(['vizu', 'nubru', 'fliku', 'plibo'][i % 4], 2 + i)); o.descobertas = { vila: 1, campo: 1 }; });
  const abre = async (a, sub) => { await j.avaliar(`if (document.querySelector('#menu').hidden) document.querySelector('#hTime').click(); await new Promise(r => setTimeout(r, 150)); document.querySelector('[data-aba=${a}]').click(); await new Promise(r => setTimeout(r, 100)); ${sub != null ? `document.querySelectorAll('#mSub button')[${sub}].click();` : ''}`); await D(500); };
  for (const [a, s, n] of [['time', 0, 'time6'], ['time', 1, 'armazem'], ['diario', 1, 'conquistas'], ['diario', 2, 'ranking'], ['diario', 3, 'guia'], ['perf', 1, 'amigos'], ['conf', 1, 'tela'], ['conf', 2, 'conta'], ['mapa', null, 'mapa'], ['inv', null, 'mochila']]) { await abre(a, s); await f(n); await rola(n); await corta(n); }
  await abre('diario', 3); await j.avaliar(`document.querySelectorAll('#mLista .linha')[2].click()`); await D(400); await f('guia2'); await corta('guia2');
  await abre('time', 0); await j.avaliar(`[...document.querySelectorAll('#mDet .ops button')].find(b => b.textContent === 'Mais').click()`); await D(500); await f('mais'); await rola('mais'); await corta('mais');
} catch (e) { console.log('PAROU', e.message); await f('erro'); } console.log('erros:', j.erros); await j.fechar(); process.exit(0);
