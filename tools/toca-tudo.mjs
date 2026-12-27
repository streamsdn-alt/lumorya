// Encosta em tudo que dá para usar no mapa (pontos, exploração, lugares, caminhos, serviços, portas e moradores), confere o nome do botão, aperta e vê se o jogo segue.
//   node tools/toca-tudo.mjs [porta] [ilha1|ilha2] [resto da divisão, 0 a 2]   (usa banco temporário; não toca no servidor de verdade)
import { abrirJogo } from './navegador.mjs';
import { criar } from '../engine/criatura.js';
const porta = Number(process.argv[2] || 8871), ilha = process.argv[3] || 'ilha1', parte = Number(process.argv[4] || 0);
const j = await abrirJogo({ porta }); await j.ir('/?dev'); await j.entrar();
await j.avaliar(`await __BW.pedir('receberLuz',[])`);
await j.preparar(o => { o.mapa = ilha; o.viagens = 1; o.lumeiro = { lv: 58, xp: 0 }; o.lumbra = 14; o.time = ['dalquo', 'pufru', 'loyru', 'ozen'].map((q, i) => Object.assign(criar(q, 55, { est: 2 }), { id: 'z' + i + 'teste' })); o.vencidos = Object.fromEntries(['guilherme', 'yara', 'caetano', 'zuleica', 'heitor', 'damiao', 'neusa', 'icaro', 'selene'].map(k => [k, 1])); });
await j.dorme(1500); if (await j.avaliar('return __BW.mundo.id') !== ilha) { console.log('não chegou à', ilha, await j.avaliar('return JSON.stringify([__BW.jogador.mapa, __BW.ilha.id])')); }
const r = JSON.parse(await j.avaliar(`
  const J = __BW, m = J.mundo, dorme = ms => new Promise(r => setTimeout(r, ms)), T = 16, ruins = [], tipos = {}; J.carencia = 1e9; J.devSemVida = true;
  const fecha = async () => { for (let i = 0; i < 110 && J.modo !== 'mundo'; i++) { const F = document.querySelector('#fala'); if (!F.hidden) { const o = [...document.querySelectorAll('#fOp button')].at(-1); if (o) o.click(); else F.click(); await dorme(40); continue; } const b = [...document.querySelectorAll('#painel button, #conversa button, .fala button, #menu #mFechar, dialog button')].filter(b => b.offsetParent && !b.disabled); const nao = b.find(q => /agora não|fechar|voltar|ok|entendi|deixar/i.test(q.textContent)) || b.at(-1); if (nao) nao.click(); else (document.querySelector('#conversa') || document.querySelector('#tela')).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await dorme(60); } };
  const vivo = async () => { const a = J.tempo; for (let i = 0; i < 30; i++) { await dorme(70); if (J.tempo > a) return true; } return false; };
  const lista = [...m.pontos, ...(m.servicos || []), ...__BW.devPontos(m), ...m.achados, ...m.sinos, ...m.clareiras, ...m.npcs, ...m.porteiras.map(q => ({ id: q.id, tipo: 'porteira', x: q.tiles[0][0] + .5, y: q.tiles[0][1] + 1 })), ...m.tuneis.flatMap(t => t.pontas.map(([x, y]) => ({ id: t.id, tipo: 'passagem', x, y })))].filter((p, i) => i % 3 === ${parte});
  const t0 = performance.now(); let n = 0, usados = 0;
  for (const p of lista) { if (performance.now() - t0 > 62000) break;
    J.modo = 'mundo'; J.rota = null; J.perto = null; J.eu.x = p.x * T; J.eu.y = p.y * T + 6; await dorme(50); n++;
    const b = document.querySelector('#acao'), id = (p.id || p.lugar || '?') + ' ' + p.tipo; if (!(await vivo())) { ruins.push(id + ': PAROU'); break; }
    if (J.perto && (b.hidden || !b.textContent || b.textContent === 'undefined')) ruins.push(id + ': sem nome'); if (!J.perto) continue; tipos[J.perto.tipo || J.perto.lugar || '?'] = b.textContent;
    if (J.perto.tipo === 'portal' || J.perto.lugar === 'passagem' || J.perto.sala) continue; b.click(); await dorme(120); await fecha(); usados++; if (J.modo !== 'mundo') { ruins.push(id + ': ficou em ' + J.modo); document.querySelector('#painel').hidden = true; J.modo = 'mundo'; } if (J.mundo !== m) break; }
  return JSON.stringify({ mapa: m.id, total: lista.length, n, usados, tipos, ruins });`));
console.log(ilha, parte, JSON.stringify(r)); console.log('erros da página:', [...new Set(j.erros)].slice(0, 5)); await j.fechar(); process.exitCode = r.ruins.length || j.erros.length ? 1 : 0;
