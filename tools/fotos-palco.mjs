// O palco do Time com uma criatura de cada luz, no farol (com Guardar e Levar), e a ficha: node tools/fotos-palco.mjs <porta>
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js';
const j = await abrirJogo({ porta: +(process.argv[2] || 8904) });
try {
  await j.ir('/?dev'); await j.entrar('Lume');
  await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 27, xp: 300 }; o.sala = 'laboratorio';
    o.time = [criar('fopi', 27, { est: 2 }), criar('hargo', 26, { est: 2 }), criar('nubru', 26, { est: 2 }), criar('plibo', 26, { est: 2 }), criar('ezuvi', 26, { est: 2 }), criar('gludo', 26, { est: 2 })];
    o.armazem = Array.from({ length: 40 }, (_, i) => criar(['dalquo', 'zefiko', 'hesvi', 'ezuvi', 'trizo', 'plibo', 'nubru'][i % 7], 3 + i % 20)); });
  await j.dorme(1500); for (let i = 0; i < 3; i++) { await j.avaliar(`[...document.querySelectorAll('#pB button')].forEach(b => b.click())`); await j.dorme(500); }
  await j.avaliar(`document.querySelector('#btMenu').click()`); await j.dorme(300); await j.avaliar(`document.querySelectorAll('#mSub button')[0].click()`);
  for (let i = 0; i < 6; i++) { await j.avaliar(`document.querySelectorAll('.rosto')[${i}].click()`); await j.dorme(450); await j.foto(`fotos/palco-${i}.png`); }
  await j.avaliar(`[...document.querySelectorAll('.aca')].find(b => /Ficha/.test(b.textContent)).click()`); await j.dorme(500); await j.foto('fotos/palco-ficha.png'); await j.avaliar(`[...document.querySelectorAll('#pB button')].pop().click()`); await j.dorme(300);
  await j.avaliar(`document.querySelectorAll('#mSub button')[1].click()`); await j.dorme(600); await j.foto('fotos/palco-arm.png');
} catch (x) { console.log('PAROU', x.message.slice(0, 300)); await j.foto('fotos/palco-erro.png'); }
console.log('erros', j.erros.slice(0, 3)); await j.fechar(); process.exit(0);
