// Um robô joga a história inteira, do zero à Fenda, pelos mesmos pedidos que o navegador faz: node tools/historia.mjs <jeito> <time> <semente>
//   jeito: pensa | forte | acaso     time: misto (6 luzes) | so (só a primeira criatura e mais nenhuma nova) | trio
// Mostra onde trava, quantas lutas perde e em que nível chega a cada etapa. Não muda nada e não abre servidor.
import { Sessao, METODOS } from '../engine/sessao.js'; import { novoJogador, normalizar } from '../engine/jogador.js'; import { criarRng } from '../engine/rng.js'; import { atributos } from '../engine/criatura.js';
import { acaoIA, ativo, podeUsar, multElemento } from '../engine/combate.js'; import { PRINCIPAIS, principalAtual, MISSOES } from '../content/missoes.js'; import { DESAFIADORES } from '../content/desafios.js'; import { ESPECIES } from '../content/especies.js'; import { HABILIDADES } from '../content/habilidades.js';
import { REGIOES, MAPAS } from '../content/regioes.js'; import { ENCONTROS } from '../content/encontros.js'; import { SALAS } from '../content/interiores.js'; import { tetoDe, LUMBRA, CAPTURA } from '../content/regras.js';

export function jogar(jeito = 'pensa', tipo = 'misto', semente = 1, limite = 25000) {
  let t = Date.UTC(2027, 1, 10, 9); const rng = criarRng(semente); Math.random = criarRng(semente + 777); const j = normalizar(novoJogador()), S = new Sessao(j, rng, { agora: () => t }), rel = { etapas: [], avisos: {}, lutas: 0, derrotas: 0, capturas: 0, tentativas: 0, erros: [], recusas: {} }, seg = n => { t += n * 1000; };
  const inicio = t, nota = k => { rel.avisos[k] = (rel.avisos[k] || 0) + 1; };
  for (const m of METODOS) { const f = S[m]; if (typeof f === 'function') S[m] = function (...a) { try { return f.apply(S, a); } catch (e) { rel.erros.push(m + ': ' + e.message + ' ' + (e.stack.split('\n')[1] || '').trim().slice(-60)); throw e; } }; }   // chamar() engole o erro; aqui ele aparece
  const pede = (m, ...a) => { const r = S.chamar(m, a); if (!r.ok) { const k = m + ': ' + r.motivo; rel.recusas[k] = (rel.recusas[k] || 0) + 1; } return r; };
  const topo = () => Math.max(...j.time.map(m => m.lv)), vai = (x, y) => { S.passo = null; S.andar(x * 16, y * 16); seg(12); };
  const casa = () => { if (j.sala) pede('sairSala', true); const c = MAPAS[j.mapa].cidade; if (S.regiao !== c) { pede('entrarRegiao', c); seg(25); } };
  const cura = () => { casa(); const s = Object.keys(SALAS).find(k => SALAS[k].mapa === j.mapa && SALAS[k].servico === 'enfermaria'); pede('entrarSala', s); const r = pede('curar'); arruma(); pede('sairSala'); seg(20); return r.ok; };
  function arruma() {   // no farol: o time com as mais fortes (misto: uma de cada luz)
    if (tipo === 'so' || j.time.length < 2 && !j.armazem.length) return; const tam = tipo === 'trio' ? 3 : 6, L = [...j.time, ...j.armazem].sort((a, b) => b.lv - a.lv || b.est - a.est), quer = [], luz = new Set();
    for (const m of L) if (quer.length < tam && !luz.has(ESPECIES[m.sp].el)) { quer.push(m); luz.add(ESPECIES[m.sp].el); } const ini = L.find(m => m.sp === rel.inicial && m.est === 0); if (ini && principalAtual(j) && principalAtual(j).id === 'p_evolucao' && !quer.includes(ini)) quer.unshift(ini); for (const m of L) if (quer.length < tam && !quer.includes(m)) quer.push(m);
    for (const m of [...j.time]) if (!quer.includes(m) && j.time.length > 1) pede('guardar', m.id); for (const m of quer) if (!j.time.includes(m) && j.time.length < 6) pede('levar', m.id);
  }
  function luta(quer) {   // quer: captura se der
    rel.lutas++; const semForca = ativo(S.b.s, 1).lv > j.lumeiro.lv + CAPTURA.acimaDoLumeiro; if (semForca) quer = false; let n = 0, r; while (S.b && n++ < 300) { const s = S.b.s; seg(5);
      if (s.pendente.includes(0)) { r = pede('substituir', j.time.findIndex((m, i) => s.lados[0].time[i].hp > 0)); if (!r.ok) { rel.erros.push('substituir: ' + r.motivo); return 'preso'; } continue; }
      const eu = ativo(s, 0), al = ativo(s, 1), vida = al.hp / atributos(al).hp, pilha = ['comum', 'arcana', 'soberana'].find(k => j.itens['caixa_' + k] > 0); let a;
      if (quer && s.tipo === 'selvagem' && pilha && vida < 0.2 && !semForca) { a = { t: 'caixa', tipo: pilha }; rel.tentativas++; }
      else { const o = eu.hab.filter(i => podeUsar(eu, i)); if (!o.length) a = { t: 'passa' }; else if (jeito === 'acaso') a = { t: 'hab', id: o[Math.floor(rng() * o.length)] }; else if (jeito === 'forte') a = { t: 'hab', id: o.reduce((x, y) => (HABILIDADES[y].poder || 0) > (HABILIDADES[x].poder || 0) ? y : x) }; else { a = acaoIA(s, 0, rng, 1); }
        if (quer && pilha && a.t === 'hab') a.contida = true;
        if (a.t === 'passa') { const i = j.time.findIndex((m, k) => m.hp > 0 && k !== s.lados[0].ativo); a = i >= 0 ? { t: 'troca', i } : { t: 'hab', id: eu.hab[0] }; } }
      r = pede('turno', a); if (!r.ok) { nota('turno recusado: ' + JSON.stringify(a).slice(0, 60) + ' ' + r.motivo); r = pede('turno', { t: 'hab', id: eu.hab[0] }); if (!r.ok) { pede('turno', { t: s.tipo === 'selvagem' ? 'fugir' : 'desistir' }); } }
      if (r.fim) { if (r.fim.tipo === 'derrota') rel.derrotas++; if (r.fim.tipo === 'captura') rel.capturas++; return r.fim.tipo; } }
    if (S.b) { rel.erros.push('luta sem fim contra ' + (S.b.nome || ativo(S.b.s, 1).sp)); return 'preso'; } return 'saiu';
  }
  const abertas = () => REGIOES.filter(r => r.mapa === j.mapa && r.niveis && ENCONTROS[r.id] && r.id !== 'fenda');
  const vale = (eu, sp) => multElemento(ESPECIES[eu.sp].el, [ESPECIES[sp].el]) - multElemento(ESPECIES[sp].el, [ESPECIES[eu.sp].el]), bichos = {}; let caiu = 0;   // quanto a luz ajuda · quantas lutas seguidas a jovem do time caiu: depois de duas, procura adversário mais fraco
  const bom = r => { const L = bichos[r.id] ||= [...new Set(JSON.stringify(ENCONTROS[r.id]).match(/[a-z]+/g))].filter(sp => ESPECIES[sp]), eu = j.time.find(m => m.hp > 0) || j.time[0]; return L.reduce((a, sp) => a + vale(eu, sp), 0) / L.length; };
  function treina(quer) {
    const novo = quer === 'todos' ? j.time.filter(m => m.lv < tetoDe(j)).sort((a, b) => a.lv - b.lv)[0] : quer === 'evolui' && j.time.filter(m => m.est === 0).sort((a, b) => b.lv - a.lv)[0]; if (novo && j.time[0] !== novo) pede('lider', novo.id);
    const lv = novo ? novo.lv : topo(), R = abertas().filter(r => r.niveis[0] <= lv + 1).sort((a, b) => b.niveis[0] - a.niveis[0]), querNova = quer === 'nova'; let R1 = R[0] || abertas()[0]; if (jeito !== 'acaso' && R.length) R1 = R.slice(0, 3).map((r, i) => [bom(r) - i * 0.12, r]).sort((a, b) => b[0] - a[0])[0][1]; if (caiu > 1) R1 = abertas().sort((a, b) => a.niveis[0] - b.niveis[0])[0]; if (querNova) R1 = R.find(r => S.ap() && true && ENCONTROS[r.id] && JSON.stringify(ENCONTROS[r.id]).match(/[a-z]+/g).some(sp => ESPECIES[sp] && !j.bestiario[sp])) || R1;
    if (j.time.reduce((a, m) => a + m.hp / atributos(m).hp, 0) / j.time.length < 0.55 || !S.acordado() || novo && novo.hp < atributos(novo).hp * 0.4) { if (!cura()) { rel.erros.push('não curou'); return false; } } if (j.sala) pede('sairSala', true);
    if (S.regiao !== R1.id) { const r = pede('entrarRegiao', R1.id); seg(40); if (!r.ok) return false; }
    let L = pede('selvagens').lista; if (caiu > 1) { const f = L.filter(q => !q.presa).sort((a, b) => a.lv - b.lv)[0]; if (f) L = [f]; } const bons = L.filter(q => q.lv <= lv + 1 && !q.presa), novos = bons.filter(q => !j.bestiario[q.sp]), alvo = (novos.length && quer !== 'nao' && quer !== 'todos' ? novos : bons).sort((a, b) => quer === 'nova' ? a.lv - b.lv : jeito === 'acaso' ? b.lv - a.lv : (b.lv - a.lv) * 0.2 + vale(j.time[0], b.sp) - vale(j.time[0], a.sp))[0] || L.sort((a, b) => a.lv - b.lv)[0]; if (!alvo) { nota('região sem criatura: ' + R1.id); t += 6e4; return true; }
    vai(alvo.x, alvo.y); const r = pede('encontrar', alvo.id); if (!r.ok) { t += 3e4; return true; } luta(tipo !== 'so' && !j.bestiario[alvo.sp] || quer === 'nova'); caiu = novo && novo.hp <= 0 ? caiu + 1 : caiu > 1 && novo && novo.lv < 12 ? caiu : 0; return true;
  }
  function compra() { if (j.mapa === 'ilha1' || true) { const p = (j.itens.caixa_comum || 0); if (p < 5 && j.caixotas > 40) { casa(); const s = Object.keys(SALAS).find(k => SALAS[k].mapa === j.mapa && SALAS[k].servico === 'loja'); pede('entrarSala', s); pede('comprarItem', 'caixa_comum', j.caixotas > 160 ? 10 : 3); pede('sairSala'); } } }
  pede('tutorial', 'pular'); pede('receberLuz'); rel.inicial = j.time[0].sp; let ult = null, dentro = 0, L0 = 0, D0 = 0, ruim = 0;
  while (rel.lutas < limite) {
    const M = principalAtual(j); if (!M) break; if (M !== ult) { if (ult) { rel.etapas.push([ult.id, topo(), rel.lutas - L0, rel.derrotas - D0, +((t - inicio) / 3.6e6).toFixed(1), Object.keys(j.bestiario).length, j.caixotas, j.lumeiro.lv, j.lumbra || 0]); } ult = M; dentro = 0; L0 = rel.lutas; D0 = rel.derrotas; ruim = 0; }
    if (++dentro > 9000) { rel.parou = M.id; break; }
    if (rel.erros.length > 3) { rel.parou = 'erros em ' + M.id; break; }
    if (dentro % 6 === 0) compra();
    const mapaCerto = (REGIOES.find(r => r.id === M.regiao) || {}).mapa || 'ilha1';
    if (M.id === 'p_fenda' && j.mapa === 'fenda') { pede('entrarRegiao', 'fenda'); continue; }
    if (M.id === 'p_viagem' || M.id === 'p_fenda' || mapaCerto !== j.mapa) { if (!S.acordado()) cura(); if (j.sala) pede('sairSala', true); const e = MAPAS[j.mapa].embarque; if (S.regiao !== e) pede('entrarRegiao', e); const r = pede('navegar', M.id === 'p_fenda' ? 'fenda' : M.id === 'p_viagem' || mapaCerto === 'ilha2' ? 'ilha2' : mapaCerto); if (!r.ok) { rel.parou = M.id + ': ' + r.motivo; break; } continue; }
    if (M.desafio) { const d = DESAFIADORES.find(q => q.id === M.desafio), meta = Math.min(tetoDe(j), d.nivel + Math.min(6, ruim)); if (topo() < meta) { treina(tipo === 'so' ? 'nao' : ''); continue; } if (ruim > 2 && tipo !== 'so' && j.time.reduce((a, m) => a + Math.min(m.lv, tetoDe(j)), 0) / j.time.length < Math.min(tetoDe(j), d.nivel) - Math.max(0, 6 - ruim)) { treina('todos'); continue; }
      cura(); const reg = (REGIOES.find(r => r.id === M.regiao) || {}).id; if (S.regiao !== reg) pede('entrarRegiao', reg); vai(d.x, d.y + 1); const r = pede('desafiar', d.id); if (!r.ok) { rel.parou = M.id + ': ' + r.motivo; break; } const f = luta(false); if (f !== 'vitoria') { ruim++; if (ruim > 60) { rel.parou = M.id + ': perdeu 60 vezes'; break; } for (let k = 0; k < 6; k++) treina('nao'); } continue; }
    if (M.id === 'p_lumbra') { const N = LUMBRA.niveis[j.lumbra || 0]; if ((j.itens.fragmento || 0) >= N.fragmentos && j.caixotas >= N.ouro) { casa(); pede('entrarSala', 'oficina'); pede('melhorarLumbra'); pede('sairSala'); } else treina(tipo === 'so' ? 'nova' : ''); continue; }
    if (M.id === 'p_especies' || M.id === 'p_luminario') { treina('nova'); continue; }
    if (M.id === 'p_afinidade') { casa(); pede('entrarSala', 'cristal'); const r = pede('escolherAfinidade', ESPECIES[j.time[0].sp].el); if (!r.ok) { rel.parou = M.id + ': ' + r.motivo; break; } pede('sairSala'); continue; }
    if (M.id === 'p_evolucao') { treina('evolui'); continue; }
    if (j.sala) pede('sairSala', true); const r = pede('entrarRegiao', M.regiao); if (!r.ok) { rel.parou = M.id + ': ' + r.motivo; break; }
  }
  if (ult && !principalAtual(j)) rel.etapas.push([ult.id, topo(), rel.lutas - L0, rel.derrotas - D0, +((t - inicio) / 3.6e6).toFixed(1), Object.keys(j.bestiario).length, j.caixotas, j.lumeiro.lv, j.lumbra || 0]);
  rel.fim = !principalAtual(j); rel.horas = (t - inicio) / 3.6e6; rel.j = j; return rel;
}
if (process.argv[1] && process.argv[1].endsWith('historia.mjs')) {
  const [, , jeito = 'pensa', tipo = 'misto', sem = '1'] = process.argv; const t0 = Date.now(), r = jogar(jeito, tipo, +sem);
  console.log(`${jeito}/${tipo}/${sem} começou com ${r.inicial}: ${r.fim ? 'TERMINOU' : 'PAROU em ' + (r.parou || 'limite')} · ${r.lutas} lutas, ${r.derrotas} derrotas, ${r.capturas} capturas em ${r.tentativas} tentativas · ${r.horas.toFixed(1)} h de jogo · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  if (process.env.V) { console.log('etapa, nível, lutas, derrotas, horas, espécies, ouro, lumeiro, lumbra'); for (const e of r.etapas) console.log('  ' + e.join(' · ')); }
  console.log('  erros:', r.erros.slice(0, 4), 'avisos:', JSON.stringify(r.avisos).slice(0, 300)); const R = Object.entries(r.recusas).sort((a, b) => b[1] - a[1]).slice(0, process.env.V ? 14 : 4); console.log('  recusas:', JSON.stringify(R)); process.exit(r.fim ? 0 : 1);
}
