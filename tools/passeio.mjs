// Fotos de todas as telas do piloto com uma conta de teste pronta. Uso: node tools/passeio.mjs <menus|salas|comum|arcana|soberana> [largura altura]
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js';
const parte = process.argv[2], LUTA = ['comum', 'arcana', 'soberana'], L = +(process.argv[3] || 390), A = +(process.argv[4] || 844), pc = L > 900, j = await abrirJogo({ porta: 8800 + ['menus', 'salas', ...LUTA].indexOf(parte) + (L === 390 ? 0 : 10), largura: L, altura: A });
const D = j.dorme, suf = L === 390 ? '' : `-${L}`, f = n => j.foto(`fotos/${parte}-${n}${suf}.png`), so = async (n, fn) => { try { await fn(); await D(550); await f(n); } catch (e) { console.log('!!', n, e.message.slice(0, 200)); await f(n + '-erro'); } };
const fecha = () => j.avaliar(`for (let i = 0; i < 6; i++) { const p = document.querySelector('#painel'); if (!p.hidden) { const b = [...p.querySelectorAll('#pB button')]; (b.find(q => /voltar|fechar|agora não|continuar|sair/i.test(q.textContent)) || b.at(-1))?.click(); } else if (!document.querySelector('#fala').hidden) document.querySelector('#fala .caixa').click(); else if (!document.querySelector('#menu').hidden) dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); else break; await new Promise(r => setTimeout(r, 300)); }`);
const conta = o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv: 9, xp: 40 }; o.lumbra = 4; o.caixotas = 1200; o.cont.capturas = 9; o.mapa = 'ilha1';
  Object.assign(o.itens, { caixa_comum: 18, caixa_arcana: 6, caixa_soberana: 2, pocao: 5, pocao_grande: 2, elixir: 1, tonico: 2, reanimador: 1, fragmento: 90 });
  o.time = [criar('lelumo', 9, { est: 1 }), criar('mofru', 6), criar('zefiko', 7), criar('quibo', 5)]; o.armazem = [criar('trizo', 4), criar('orek', 3)];
  for (const s of ['lelumo', 'mofru', 'zefiko', 'quibo', 'trizo', 'orek']) { o.bestiario[s] = { 0: 1 }; o.capturas[s] = 2; } o.descobertas = { vila: 1, campo: 1 }; };
try {
  if (pc) await j.tamanho(L, A, true); await j.ir('/?dev'); await j.entrar('Lume'); await j.preparar(conta); await f('0-cidade');
  const aba = a => j.avaliar(`if (document.querySelector('#menu').hidden) document.querySelector('#hTime').click(); await new Promise(r => setTimeout(r, 200)); document.querySelector('[data-aba=${a}]').click();`);
  if (parte === 'menus') for (const a of ['time', 'inv', 'mapa', 'diario', 'best', 'perf', 'conf']) await so(a, () => aba(a));
  if (parte === 'salas') for (const [s, n] of [['laboratorio', 'jean'], ['loja', 'daniel'], ['oficina', 'iolanda'], ['mercado', 'berga'], ['atelie', 'lila'], ['moveis', 'vicente'], ['rua', null], ['casa', null]]) {
    await so(s, async () => { await fecha(); await j.avaliar(`await __BW.devSala(null)`); await D(150); const r = await j.avaliar(`return await __BW.devSala('${s}')`); if (!r.ok) throw new Error(r.motivo); await D(900); });
    if (n) await so(s + '-fala', async () => { await j.avaliar(`__BW.devFalar('${n}')`); await j.esperar(`!document.querySelector('#acao').hidden`, 3000); await j.avaliar(`document.querySelector('#acao').click()`); await D(700); for (let i = 0; i < 6 && await j.avaliar(`return !document.querySelector('#fala').hidden && !document.querySelector('#fOp button') && document.querySelector('#painel').hidden`); i++) { await j.avaliar(`document.querySelector('#fala .caixa').click()`); await D(300); } });
    if (await j.avaliar(`return !!document.querySelector('#fOp button')`)) await so(s + '-abre', async () => { await j.avaliar(`document.querySelector('#fOp button').click()`); await D(500); });
  }
  if (LUTA.includes(parte)) {   // batalha nos Campos com cada pilha: acerto, falha, oficina e Mestre Bento
    const anda = `window.__anda = async (tx, ty) => { const J = __BW; for (let i = 0; i < 260 && J.modo === 'mundo'; i++) { const dx = tx - J.eu.x, dy = ty - J.eu.y, d = Math.hypot(dx, dy); if (d < 5) break; const p = Math.min(11, d); J.eu.x += dx / d * p; J.eu.y += dy / d * p; await new Promise(r => setTimeout(r, 50)); } };`;
    const lutar = async () => { await j.esperar(`__BW.modo === 'batalha' && !document.querySelector('#bMenu').classList.contains('off')`, 12000); await D(500); };
    const vai = async () => { await j.avaliar(anda + ` const J = __BW, e = J.eu; for (let k = 0; k < 6 && J.modo === 'mundo'; k++) { const s = J.selvagens.filter(q => !q.presa).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (s) await __anda(s.x, s.y); await new Promise(r => setTimeout(r, 400)); }`); await lutar(); };
    await j.avaliar(anda + ` await __anda(200 * 16, 150.5 * 16); await new Promise(r => setTimeout(r, 1500));`); await f('1-campos');
    for (const [k, p] of LUTA.entries()) { if (p !== parte) continue;
      await vai(); await f(`2-luta`); await j.avaliar(`document.querySelector('.acao.cx').click(); await new Promise(r => setTimeout(r, 300)); [...document.querySelectorAll('#painel [data-pilha]')][${k}].click();`); await D(350); await f(`3-pilha`);
      await j.avaliar(`document.querySelector('#pB .pri').click()`); for (let i = 0; i < 9; i++) { await D(i < 2 ? 500 : 230); await f(`4-feixe-${i}`); }
      await j.esperar(`!document.querySelector('#painel').hidden || !document.querySelector('#bMenu').classList.contains('off')`, 20000); await D(300); await f(`5-fim`); console.log(p, await j.avaliar(`return document.querySelector('#bLog').textContent + ' | ' + (document.querySelector('#painel').hidden ? 'continua' : document.querySelector('#pT').textContent)`));
      for (let i = 0; i < 8 && await j.avaliar(`return __BW.modo !== 'mundo'`); i++) { await j.avaliar(`const p = document.querySelector('#painel'); if (!p.hidden) p.querySelector('#pB button').click(); else [...document.querySelectorAll('.acao')].at(-1).click();`); await D(900); } await D(500);
    }
  }
} catch (e) { console.log('PAROU', e.message); await f('erro'); } console.log(parte, 'erros:', j.erros); await j.fechar(); process.exit(0);
