// Aba Mapa (regiões, portais e o que acontece hoje) e a chave Conquistas do Diário.
import { J, faixa } from './jogo.js';
import { imagemDaIlha, marcas, forma, MARCAS } from './mapa.js';
import { REGIOES } from '../content/regioes.js';
import { TRANCAS, DESAFIADORES, regiaoAberta } from '../content/desafios.js';
import { ESPECIES } from '../content/especies.js';
import { PERIODOS, ELEMENTOS } from '../content/regras.js';
import { periodoDoJogo } from '../engine/jogador.js';
import { HABILIDADES } from '../content/habilidades.js';
import { CONQUISTAS } from '../engine/conquistas.js';
import { spriteCriatura } from './sprites/criaturas.js';
import { O } from './online.js';
import { telaDaCaca } from './caca.js';
import { CLIMA } from '../content/clima.js';

import { portaisNoMapa } from './mundo/caminhos.js';
import { el, botao, barra, elIcone, recolhido } from './ui.js';

function mapa(L, D, fechar) {
  const E = 3, m = J.ilha, jog = J.jogador, cv = Object.assign(el('canvas', 'mapa'), { width: m.w * E, height: m.h * E }), c = cv.getContext('2d');
  c.imageSmoothingEnabled = false; c.drawImage(imagemDaIlha(m, jog), 0, 0, cv.width, cv.height);
  const porta = sala => m.portas.find(p => p.sala === sala || (p.sala === 'rua' && String(sala).startsWith('casa'))) || { x: m.inicio.x, y: m.inicio.y };   // quem está dentro de uma casa aparece na porta dela
  const V = J.vivo, agora = V ? V.agora + (J.tempo - V.em) * 1000 : 0, bosses = V ? V.bosses.filter(b => !b.venci && b.ate > agora) : [], falta = t => { const n = Math.max(1, Math.ceil((t - agora) / 60000)); return n + ' min'; };
  marcas(c, m, jog, jog.sala ? porta(jog.sala) : { x: J.eu.x / 16, y: J.eu.y / 16 }, J.moradores || [], portaisNoMapa(m), (x, y) => [x * E, y * E], 9);
  const leg = el('div', 'mleg'); for (const [qual, nome] of [['voce', 'Você'], ['cidade', 'Cidade'], ['portal', 'Portal']]) { const s = el('span'), q = Object.assign(document.createElement('canvas'), { width: 26, height: 26 }); forma(q.getContext('2d'), qual, 13, 13, 8, MARCAS[qual]); s.append(q, document.createTextNode(nome)); leg.append(s); }
  L.append(cv, leg);
  if (V) {
    // Hoje: uma linha por assunto, com ícone. As regras (de quanto em quanto tempo, quantos prêmios) ficam em "Como funciona".
    const nomeR = id => REGIOES.find(q => q.id === id).nome, sp = id => ESPECIES[id].formas[0].nome, hoje = el('div', 'hoje'), p = periodoDoJogo();
    const lin = (ic, cor, txt, cls) => { const l = el('p', 'hl' + (cls ? ' ' + cls : '')); l.append(elIcone(ic, cor), el('span', '', txt)); hoje.append(l); };
    hoje.append(el('h4', '', 'Hoje'));
    lin(p === 2 ? 'lua' : p === 1 ? 'sol' : 'luz', p === 2 ? '#8a7fd6' : p === 1 ? '#ff8a3d' : '#ffc93c', `${PERIODOS.nomes[p]} · ${PERIODOS.horas[p]}`);
    for (const b of bosses) lin('exclama', b.shiny ? '#9fe8ff' : '#ff8a3d', `Boss${b.shiny ? ' prismático' : ''}: ${nomeR(b.regiao)}${b.aberta ? '' : ' (trancada)'} · ${falta(b.ate)}`, 'boss');
    for (const c of V.cacas || []) if (c.ate > J.vivo.agora + (J.tempo - J.vivo.em) * 1000) { const x = el('button', 'pri', `Capturar ${sp(c.sp)}: ${c.n} ${c.n === 1 ? 'tentativa' : 'tentativas'}`); x.type = 'button'; x.onclick = () => { fechar(); telaDaCaca(c); }; hoje.append(x); }
    if (!bosses.length) lin('relogio', '#8a7f99', 'Nenhum boss agora');
    if (V.lendario) lin('estrela', '#ffb52e', `Lendário${V.lendario.shiny ? ' prismático' : ''}: ${nomeR(V.lendario.regiao)}`, 'boss');
    for (const e of V.eventos) lin(e.tipo === 'enxame' ? 'pata' : e.tipo === 'mercador' ? 'mochila' : 'brilho', e.tipo === 'enxame' ? '#22b8a6' : e.tipo === 'mercador' ? '#d9a05a' : '#b06cf0', e.tipo === 'enxame' ? `Enxame de ${sp(e.sp)}: ${nomeR(e.regiao)} · ${falta(e.ate)}` : e.tipo === 'mercador' ? `Mercador viajante: ${nomeR(e.regiao)} · ${falta(e.ate)}` : `Brilho no ar: prismático mais fácil · ${falta(e.ate)}`);
    const altas = REGIOES.filter(r => r.mapa === m.id && V.emAlta[r.id] && jog.descobertas[r.id]).map(r => `${sp(V.emAlta[r.id])} (${r.nome})`); if (altas.length) lin('sobe', '#4cc356', 'Em alta: ' + altas.join(' · '));
    const ceu = REGIOES.filter(r => r.mapa === m.id && V.clima && V.clima[r.id] && V.clima[r.id] !== 'limpo' && jog.descobertas[r.id]).map(r => `${CLIMA.nome[V.clima[r.id]]} (${r.nome})`); lin('nuvem', '#5db4ff', ceu.length ? ceu.join(' · ') : 'Céu limpo na ilha');
    lin('trofeu', '#c4810a', `Bosses vencidos hoje: ${V.hoje.bosses}`);
    const como = recolhido('Como funciona', 'hoje'), ul = el('ul'); for (const l of ['Cada criatura só aparece no período dela.', 'Bosses surgem a cada 20 a 40 minutos e ficam 15. O mapa mostra a região; o lugar você descobre lá.', `Prêmio completo nos ${V.hoje.completos} primeiros bosses do dia.`, 'Em alta: aparece 3 vezes mais.', 'Lendário: um encontro por dia.']) ul.append(el('li', '', l)); como.append(ul); hoje.append(como);
    L.append(hoje);
  }
  D.append(el('h4', '', 'Regiões e portais'), el('p', 'dica', 'Entre num portal aceso para ir a outro.'));
  for (const r of REGIOES.filter(q => q.mapa === m.id)) {
    const visto = !!jog.descobertas[r.id], aberta = regiaoAberta(jog, r.id), aqui = J.regiao === r && !jog.sala, dono = TRANCAS[r.id] && DESAFIADORES.find(d => d.id === TRANCAS[r.id]).nome, aceso = !!(jog.portais || {})[r.id];
    const b = el('div', 'linha lc vr' + (aqui ? ' aqui' : '')), t = el('span', 't');
    t.append(el('b', '', visto ? r.nome : '???'), el('span', '', !aberta ? `Trancada: vença ${dono}` : !visto ? 'Ainda não visitada' : (r.niveis ? `Níveis ${r.niveis[0]} a ${r.niveis[1]}` : 'Cidade') + (aceso ? '' : ' · portal apagado')));
    b.append(elIcone(!aberta ? 'cadeado' : !visto ? 'lupa' : 'portal', aberta && visto && aceso ? '#7fe3ff' : '#a79fb3'), t); if (aqui) b.append(el('em', 'ir', 'Aqui')); D.append(b);
  }
}
// Conquistas (chave do Diário): à esquerda o resumo em números, à direita a lista (ganhas primeiro; as secretas ficam escondidas até sair)
function conquistas(L, D) {
  const jog = J.jogador, ids = Object.keys(CONQUISTAS), ganhas = ids.filter(k => jog.conquistas[k]);
  L.append(el('h4', '', `Conquistas ${ganhas.length}/${ids.length}`)); const pg = el('div', 'dprog'); pg.append(barra(ganhas.length / ids.length), el('b', '', Math.round(ganhas.length / ids.length * 100) + '%')); L.append(pg);
  const c = jog.cont, regs = REGIOES.filter(r => r.mapa === 'ilha1' || jog.viagens.ilha2 || jog.descobertas[r.id]), at = el('div', 'tiles');
  for (const [n, v] of [['Vitórias', c.vitorias || 0], ['Capturas', c.capturas || 0], ['Evoluções', c.evolucoes || 0], ['Vendas', c.vendas || 0], ['Chefes', c.chefes || 0], ['Missões', c.missoes || 0], ['Regiões', regs.filter(r => jog.descobertas[r.id]).length + '/' + regs.length], ['Baús', Object.keys(jog.baus).length], ['Tempo', Math.floor(J.tempoJogo / 3600) + 'h ' + Math.floor(J.tempoJogo / 60 % 60) + 'min']]) { const q = el('div'); q.append(el('b', '', String(v)), el('span', '', n)); at.append(q); }
  L.append(at);
  for (const k of [...ganhas, ...ids.filter(x => !jog.conquistas[x])]) {
    const q = CONQUISTAS[k], ok = !!jog.conquistas[k], oculta = q.secreta && !ok, b = el('div', 'linha lc cq' + (ok ? ' on' : '')), t = el('span', 't');
    t.append(el('b', '', oculta ? 'Conquista secreta' : q.nome), el('span', '', oculta ? 'Descubra jogando.' : q.desc + (q.online ? ' (online)' : ''))); b.append(elIcone(ok ? 'trofeu' : oculta ? 'cadeado' : 'estrela', ok ? '#c4810a' : '#a79fb3'), t); D.append(b);
  }
}
export function desenharAba(aba, L, D, redesenhar, fechar) { if (aba === 'mapa') mapa(L, D, fechar); else conquistas(L, D); }
