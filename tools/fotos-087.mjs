// O que mudou na 0.8.7, em imagens: node tools/fotos-087.mjs <porta> <parte 1|2|3>. Partes separadas para rodar ao mesmo tempo.
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js';
const parte = +(process.argv[3] || 1), j = await abrirJogo({ porta: +(process.argv[2] || 8890) }), clica = t => j.avaliar(`const b = [...document.querySelectorAll('button')].filter(q => ${t}.test(q.textContent) && q.offsetParent && !q.disabled).pop(); if (b) b.click(); return !!b`);
const vai = (x, y) => j.avaliar(`__BW.hora = 0.5; __BW.eu.x = ${x * 16}; __BW.eu.y = ${y * 16}; __BW.carencia = 9`);
try {
  await j.ir('/?dev'); await j.entrar('Lume');
  const base = `o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 12, xp: 0 }; o.fagulhas = { dourada: 1 };`;
  if (parte === 1) {   // mapa: primeiro só a praça; depois de andar, o caminho feito
    await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 12, xp: 0 }; o.time = [criar('lelumo', 12)]; }); await j.dorme(1200);
    await j.avaliar(`document.querySelector('#hMini').click()`); await j.dorme(700); await j.foto('fotos/087-mapa1.png'); await j.avaliar(`document.querySelector('#menu .mfecha, #mFecha, #mX')?.click()`); await j.avaliar(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`); await j.dorme(400);
    for (let x = 162; x <= 250; x += 4) { await vai(x, 150 + Math.sin(x / 9) * 5); await j.dorme(430); }
    await j.foto('fotos/087-andou.png'); await j.avaliar(`document.querySelector('#hMini').click()`); await j.dorme(700); await j.foto('fotos/087-mapa2.png'); console.log('visto no servidor', await j.avaliar(`return JSON.stringify(__BW.jogador.visto)`));
  }
  if (parte === 2) {   // nadar: sem botão, a primeira criatura, o aviso e o botão
    await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 12, xp: 0 }; o.time = [criar('vizu', 4), criar('lelumo', 8)]; }); await j.dorme(1500); console.log('sem poder, botões:', await j.avaliar(`return document.querySelectorAll('#hMonta button').length + ' ' + document.querySelector('#hMonta').hidden`)); await j.foto('fotos/087-sem.png');
    await j.preparar(o => { o.time = [criar('vizu', 14, { est: 1 }), criar('lelumo', 8)]; }); await j.avaliar(`return __BW.pedir('entrarRegiao', ['vila']).then(() => 1)`); await j.dorme(1500); await j.foto('fotos/087-poder.png'); console.log('aviso', await clica('/Entendi/')); await j.dorme(900); await j.foto('fotos/087-com.png');
    console.log('com poder, botões:', await j.avaliar(`return [...document.querySelectorAll('#hMonta button')].map(b => b.textContent).join()`));
  }
  if (parte === 3) {   // o desmaiado e o cantinho na mochila
    await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 12, xp: 0 }; o.time = [criar('lelumo', 12)]; o.ovos = [{ id: 'ovo1', sp: 'nubru', vitorias: 4 }, { id: 'ovo2', sp: 'trizo', vitorias: 9 }]; Object.assign(o.itens, { pocao: 3, caixa_comum: 9, petisco: 2 }); }); await j.dorme(800);
    for (const [n, sp] of ['orek', 'plibo', 'nubru', 'dalquo'].entries()) { await j.avaliar(`const L = __BW.ilha.ninhos[2]; __BW.devDesmaiado = () => ({ id: 'desmaiado_ilha1', tipo: 'desmaiado', regiao: L.regiao, x: L.x, y: L.y, sp: '${sp}' }); __BW.ilha.dev = 1`); if (!n) { await vai(233.4, 185.8); } await j.avaliar(`__BW.devTrocaDia && __BW.devTrocaDia()`); await j.dorme(900); await j.foto(`fotos/087-caido${n + 1}.png`); }
    await j.avaliar(`document.querySelector('#hItens').click()`); await j.dorme(700); await j.foto('fotos/087-mochila.png');
  }
} catch (x) { console.log('PAROU', x.message.slice(0, 300)); await j.foto('fotos/087-erro.png'); }
console.log('erros', j.erros.slice(0, 3)); await j.fechar(); process.exit(0);
