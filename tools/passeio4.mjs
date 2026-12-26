// Uma região de ponta a ponta: portão, lugares, gente, bichos e batalha. Uso: node tools/passeio4.mjs <regiao> <mestre> [porta]
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js'; import { gerarMundo } from '../engine/mundo.js'; import { REGIAO } from '../content/regioes.js'; import { DESAFIADORES, regiaoAberta } from '../content/desafios.js';
const [reg, mestre, porta] = process.argv.slice(2), m = gerarMundo('ilha1'), venceu = {}; for (const d of DESAFIADORES) { if (d.id === mestre) break; venceu[d.id] = 1; }
const lv = REGIAO[reg].niveis[1] + 4, lugares = m.lugares.filter(l => l.regiao === reg), D = DESAFIADORES.find(d => d.id === mestre);
const conta = o => { o.tutorial = { passo: 'fim', feito: true }; o.lumeiro = { lv, xp: 0 }; o.lumbra = 6; o.caixotas = 900; Object.assign(o.itens, { caixa_comum: 9, caixa_arcana: 5, pocao: 6 }); o.time = [criar('dalquo', lv, { est: 1 }), criar('vizu', lv, { est: 1 }), criar('ogalu', lv, { est: 1 })]; for (const s of ['dalquo', 'vizu', 'ogalu']) o.bestiario[s] = { 0: 1, 1: 1 }; o.vencidos = { ...venceu }; o.fagulhas = { dourada: 1 }; o.descobertas = { vila: 1, campo: 1 }; };
const j = await abrirJogo({ porta: +(porta || 8840) }), f = n => j.foto(`fotos/${reg}-${n}.png`), pula = (x, y) => j.avaliar(`__BW.eu.x = ${x} * 16; __BW.eu.y = ${y} * 16; __BW.carencia = 9`).then(() => j.dorme(1100));
try {
  await j.ir('/?dev'); await j.entrar('Lume'); await j.preparar(conta); await j.avaliar(`__BW.hora = 0.5`); await j.dorme(1500);
  await pula(160, 126); await f('01-portao');
  for (const [i, l] of lugares.entries()) { await pula(l.x + 0.5, l.y + 2.5); await f(`1${i}-lugar${l.n}`); }
  const n = m.npcs.find(q => q.id === mestre); if (n) { await pula(n.x, n.y + 1.4); await f('30-mestre'); }
  if (process.argv[5] !== 'mapa') {   // uma batalha: encosta na criatura mais perto da região
    const b = await j.avaliar(`const r = await __BW.pedir('selvagens', []); return (r.lista || []).slice(0, 60).map(q => [q.id, q.sp, q.lv, q.x, q.y])`); console.log(b.length, 'criaturas', b.map(q => q[1] + q[2]).join(' '));
    const q = b.find(z => z[1] !== 'nubru') || b[0]; await pula(q[3], q[4] + 1.2); await f('40-bicho'); await j.avaliar(`__BW.carencia = 0; __BW.eu.x = ${q[3]} * 16; __BW.eu.y = ${q[4]} * 16`); await j.dorme(3500); await f('41-batalha');
  }
  const L = await j.avaliar(`const r = await __BW.pedir('mundoVivo', [__BW.eu.x / 16, __BW.eu.y / 16]); return Object.keys(r).join() + ' ' + JSON.stringify((r.bichos || r.aparicoes || []).slice(0, 40).map(b => [b.id, b.sp, b.lv, b.x, b.y]))`); console.log(L.slice(0, 900));
} catch (e) { console.log('PAROU', e.message.slice(0, 300)); await f('erro'); }
console.log('erros:', j.erros); await j.fechar(); process.exit(0);
