// O bônus de captura por vida baixa na tela da pilha: node tools/fotos-vida.mjs [porta]. Só muda a vida mostrada no navegador, para a foto.
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js';
const j = await abrirJogo({ porta: +(process.argv[2] || 8886) }), clica = t => j.avaliar(`const b = [...document.querySelectorAll('button')].filter(q => ${t}.test(q.textContent) && q.offsetParent && !q.disabled).pop(); if (b) b.click(); return !!b`), modo = () => j.avaliar(`return __BW.modo`);
try {
  await j.ir('/?dev'); await j.entrar('Lume'); await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 20, xp: 0 }; o.lumbra = 0; o.cont.capturas = 3; Object.assign(o.itens, { caixa_comum: 9, caixa_arcana: 9, caixa_soberana: 2 }); o.time = [Object.assign(criar('ogalu', 20, { est: 1 }), { id: 'p0' })]; });
  await j.avaliar(`__BW.hora = 0.5; __BW.eu.x = 247 * 16; __BW.eu.y = 158 * 16; __BW.carencia = 0`); await j.dorme(1500);
  for (let i = 0; i < 40 && await modo() !== 'batalha'; i++) { await j.avaliar(`const s = __BW.selvagens.filter(s => !s.presa)[0]; if (s) { __BW.eu.x = s.x - 6; __BW.eu.y = s.y; }`); await j.dorme(350); }
  await j.esperar(`!document.querySelector('#bMenu').classList.contains('off')`, 15000);
  for (const [n, q] of [['20', 20], ['5', 4], ['1', 1]]) {
    console.log(n + '%', await j.avaliar(`const s = __BW.ses.b.s || __BW.devBatalha().s, L = s.lados ? s.lados[1] : s.ini || s[1], m = L.time ? L.time[L.ativo ?? L.i ?? 0] : L; m.lv = 20; m.hp = ${q}; return JSON.stringify([m.sp, m.lv, m.hp])`).catch(e => e.message.slice(0, 200)));
    await clica('/Lumbra/'); await j.dorme(500); console.log(await j.avaliar(`return document.querySelector('#pC').innerText.replace(/\\n/g, ' ')`)); await j.foto(`fotos/vida-${n}.png`); await clica('/^Voltar/'); await j.dorme(400);
  }
} catch (x) { console.log('PAROU', x.message.slice(0, 300)); await j.foto('fotos/vida-erro.png'); }
console.log('erros', j.erros.slice(0, 2)); await j.fechar(); process.exit(0);
