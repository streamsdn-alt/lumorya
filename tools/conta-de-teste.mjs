// Deixa UMA conta completa para testes (criaturas, bestiário, conquistas, emblemas, itens) e a marca para ficar fora dos rankings.
//   node tools/conta-de-teste.mjs <pasta do código> <banco> <login> [--gravar]      (sem --gravar só mostra; com o servidor parado, senão ele regrava por cima)
// Nada do que a conta já tem é apagado. Rodar de novo não repete os criaturas.
import { DatabaseSync } from 'node:sqlite';
import { randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const [pasta, banco, login] = process.argv.slice(2), gravar = process.argv.includes('--gravar'), mod = f => import(pathToFileURL(path.resolve(pasta, f)).href);
if (!pasta || !banco || !login) { console.error('uso: node tools/conta-de-teste.mjs <pasta do código> <banco> <login> [--gravar]'); process.exit(1); }
const { normalizar, diaReal } = await mod('engine/jogador.js'), { criar } = await mod('engine/criatura.js'), { registrarChegada, completar } = await mod('engine/vinculo.js'), { CONQUISTAS, novasConquistas } = await mod('engine/conquistas.js'), { Sessao } = await mod('engine/sessao.js');
const { ESPECIES, LENDARIOS } = await mod('content/especies.js'), { NIVEL_MAX } = await mod('content/regras.js'), { ITENS } = await mod('content/itens.js'), { DESAFIADORES } = await mod('content/desafios.js'), { MAPAS } = await mod('content/regioes.js');
const { TODOS_BAUS, TODOS_EMBLEMAS } = await mod('content/segredos.js'), { MISSOES } = await mod('content/missoes.js'), { MARCOS_BESTIARIO } = await mod('content/bestiario.js'), { PONTOS_DE_EXPLORACAO } = await mod('content/exploracao.js');
const db = new DatabaseSync(banco, { readOnly: !gravar }), linha = db.prepare('SELECT id, jogador FROM contas WHERE login = ?').get(login);
if (!linha) { console.error('conta não encontrada'); process.exit(1); }
const j = normalizar(JSON.parse(linha.jogador)), agora = Date.now(), dia = diaReal(agora), lote = randomBytes(4).toString('hex'), jaTinha = [...j.time, ...j.armazem, ...Object.values(j.guardados).flatMap(g => [...g.time, ...g.armazem])];
const novo = (sp, est, lv, shiny) => completar(registrarChegada(criar(sp, lv, { est, shiny, id: `t${lote}-${sp}-${est}${shiny ? 's' : ''}` }), 'captura', 'vila', agora));
if (!j.foraDoRanking) {
  // time: os seis lendários shiny no nível máximo; armazém: cada uma das formas de cada espécie (as intermediárias logo antes da faixa em que evoluem)
  const time = LENDARIOS.map(sp => novo(sp, 0, NIVEL_MAX, true)), formas = [];
  for (const sp in ESPECIES) { const F = ESPECIES[sp].formas.length; for (let e = F - 1; e >= 0; e--) formas.push(novo(sp, e, e === F - 1 ? NIVEL_MAX : [12, 24][e], false)); }
  for (const g of Object.values(j.guardados)) j.armazem.push(...g.time, ...g.armazem);
  j.guardados = {}; j.armazem = [...j.time, ...j.armazem, ...formas]; j.time = time.slice(0, 6);
}
j.foraDoRanking = true;   // conta de teste do dono: todo ranking futuro tem de pular quem tem esta marca
for (const sp in ESPECIES) { const B = j.bestiario[sp] ||= {}; ESPECIES[sp].formas.forEach((f, e) => { B[e] = 1; B[e + 's'] = 1; }); j.vistos[sp] = 1; j.capturas[sp] = Math.max(1, j.capturas[sp] || 0); }
for (const d of DESAFIADORES) j.vencidos[d.id] ||= 1;
for (const M of Object.values(MAPAS)) for (const r of M.regioes) j.descobertas[r.id] = 1;
for (const b of TODOS_BAUS) j.baus[b.id] = 1;
for (const r in TODOS_EMBLEMAS) j.emblemas[r] ||= dia;
for (const M of MISSOES) { j.missoes.feitas[M.id] ||= dia; delete j.missoes.ativas[M.id]; }
for (const M of MARCOS_BESTIARIO) j.premiosBest[M.n] ||= dia;
for (const P of PONTOS_DE_EXPLORACAO) j.explorados[P.id] ||= dia;
for (const sp of LENDARIOS) (j.lendarios[sp] ||= {}).n ||= 1;   // sem dia de captura: os lendários continuam aparecendo para ela
j.viagens.ilha2 ||= dia; j.tutorial = { ...j.tutorial, passo: 'fim', feito: true };
for (const id in ITENS) j.itens[id] = 99;
j.caixotas = Math.max(j.caixotas, 999999);
const minimo = { capturas: 50, vitorias: 250, evolucoes: 1, chefes: 50, vendas: 25, coop: 1, pvp: 25, cavaleiro: 1 };
for (const k in minimo) j.cont[k] = Math.max(j.cont[k] || 0, minimo[k]);
for (const k of novasConquistas(j)) j.conquistas[k] = agora;
// conferência antes de gravar
const pronto = normalizar(JSON.parse(JSON.stringify(j))), todos = [...pronto.time, ...pronto.armazem], ids = new Set(todos.map(m => m.id)), faltaC = Object.keys(CONQUISTAS).filter(k => !pronto.conquistas[k]), sumiu = jaTinha.filter(m => !ids.has(m.id));
new Sessao(pronto, Math.random, {}).estado();
const erros = [ids.size !== todos.length && 'ids repetidos', sumiu.length && 'sumiu criatura que a conta tinha', faltaC.length && 'conquistas faltando: ' + faltaC, !pronto.foraDoRanking && 'marca do ranking não ficou', JSON.stringify(pronto) !== JSON.stringify(j) && 'normalizar muda o resultado'].filter(Boolean);
console.log(`conta ${linha.id}: time ${pronto.time.length}, armazém ${pronto.armazem.length}, espécies ${Object.keys(pronto.bestiario).length}, conquistas ${Object.keys(pronto.conquistas).length}/${Object.keys(CONQUISTAS).length}, emblemas ${Object.keys(pronto.emblemas).length}, gravação ${Math.round(JSON.stringify(pronto).length / 1024)} KB, fora do ranking: ${pronto.foraDoRanking}`);
if (erros.length) { console.error('NÃO gravei: ' + erros.join('; ')); process.exit(1); }
if (gravar) { const r = db.prepare('UPDATE contas SET jogador = ? WHERE id = ? AND login = ?').run(JSON.stringify(j), linha.id, login); console.log('gravado em', Number(r.changes), 'conta'); } else console.log('ensaio: nada foi gravado');
db.close();
