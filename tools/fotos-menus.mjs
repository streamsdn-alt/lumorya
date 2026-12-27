// Todas as telas do menu com uma conta cheia, no celular em pé: node tools/fotos-menus.mjs <porta> <nome> <abas separadas por vírgula>
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js';
const [, , porta, nome = 'menu', abas = 'time'] = process.argv, j = await abrirJogo({ porta: +porta, largura: +(process.env.L || 390), altura: +(process.env.A || 844) });
try {
  await j.ir('/?dev'); await j.entrar('Lume');
  await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 27, xp: 300 }; o.fagulhas = { dourada: 1, sussurro: 1, brasa: 1 }; o.ouro = 4820; Object.assign(o.itens, { pocao: 7, caixa_comum: 24, caixa_arcana: 9, caixa_soberana: 2, petisco: 5 });
    o.time = [criar('lelumo', 27, { est: 2 }), criar('vizu', 22, { est: 1 }), criar('mofru', 19, { est: 1 }), criar('nubru', 14, { est: 1 }), criar('orek', 25, { est: 1, shiny: true }), criar('plibo', 9)]; o.time[1].hp = 30; o.time[2].hp = 9; o.time[5].hp = 0; o.time[0].fav = true;
    o.armazem = ['dalquo', 'zefiko', 'hesvi', 'ezuvi', 'trizo', 'auken', 'ogalu'].map((s, i) => criar(s, 8 + i * 2)); o.ovos = [{ id: 'ovo1', sp: 'nubru', vitorias: 4 }];
    for (const m of [...o.time, ...o.armazem]) { o.bestiario[m.sp] ||= {}; for (let e = 0; e <= m.est; e++) o.bestiario[m.sp][e] = 1; } });
  await j.dorme(1500); await j.avaliar(`[...document.querySelectorAll('#pB button')].forEach(b => b.click())`); await j.dorme(600); await j.avaliar(`[...document.querySelectorAll('#pB button')].forEach(b => b.click())`); await j.dorme(600);
  for (const a of abas.split(',')) { await j.avaliar(`document.querySelector('#painel').hidden || document.querySelector('#pB button').click(); if (!document.querySelector('#menu').hidden) document.querySelector('#mFechar').click()`); await j.dorme(500);
    const [aba, sub] = a.split(':'); await j.avaliar(`document.querySelector('#btMenu').click(); const b = document.querySelector('#menu [data-aba=${aba}]') || document.querySelector('#mConf'); b.click(); ${sub ? `document.querySelectorAll('#mSub button')[${sub}].click()` : ''}`); await j.dorme(700); await j.foto(`fotos/${nome}-${a.replace(':', '_')}.png`);
    console.log(a, await j.avaliar(`const L = document.querySelector('#mLista'), D = document.querySelector('#mDet'); return [L, D].map(e => e.scrollHeight - e.clientHeight).join()`)); }
} catch (x) { console.log('PAROU', x.message.slice(0, 300)); await j.foto('fotos/menu-erro.png'); }
console.log('erros', j.erros.slice(0, 3)); await j.fechar(); process.exit(0);
