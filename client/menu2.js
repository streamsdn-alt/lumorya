// Aba Mapa (regiões, prismas e o que acontece hoje) e a chave Conquistas do Diário.
import { colegasNoMapa } from './hud.js';
import { gerarMundo } from '../engine/mundo.js';
import { MAPAS } from '../content/regioes.js';
import { J, faixa } from './jogo.js';
import { ilhaRevelada, marcas, forma, MARCAS } from './mapa.js';
import { REGIOES } from '../content/regioes.js';
import { TRANCAS, DESAFIADORES, EM_BREVE, regiaoAberta } from '../content/desafios.js';
import { ESPECIES } from '../content/especies.js';
import { PERIODOS } from '../content/regras.js';
import { periodoDoJogo } from '../engine/jogador.js';
import { HABILIDADES } from '../content/habilidades.js';
import { CONQUISTAS } from '../engine/conquistas.js';
import { spriteCriatura } from './sprites/criaturas.js';
import { O } from './online.js';
import { telaDaCaca } from './caca.js';
import { CLIMA } from '../content/clima.js';

import { prismasNoMapa } from './mundo/pontos.js';
import { el, botao, barra, elIcone, recolhido } from './ui.js';

// 0.24.0: os quatro mapas, um botão para cada; abre no mapa em que a pessoa está
const CURTO = { ilha1: 'Farol', ilha2: 'Vitral', altar: 'Altar', fenda: 'Fenda' }; let olhando = null;
function mapa(L, D, fechar, qual) {
  if (!qual) olhando = null; const id = olhando = qual || J.jogador.mapa, meu = id === J.jogador.mapa, ab = el('div', 'mapas'), outro = q => { L.textContent = D.textContent = ''; mapa(L, D, fechar, q); };
  for (const M of Object.values(MAPAS)) { const x = el('button', M.id === id ? 'on' : '', CURTO[M.id]); x.type = 'button'; x.setAttribute('aria-pressed', M.id === id); if (M.id === J.jogador.mapa) x.append(el('i', '', 'aqui')); x.onclick = () => outro(M.id); ab.append(x); }
  L.append(ab);
  const m = meu ? J.ilha : gerarMundo(id), E = Math.max(2, Math.round(960 / m.w)), jog = J.jogador, cv = Object.assign(el('canvas', 'mapa'), { width: m.w * E, height: m.h * E }), c = cv.getContext('2d');
  c.imageSmoothingEnabled = false; c.drawImage(ilhaRevelada(m, jog), 0, 0, cv.width, cv.height);
  const porta = sala => m.portas.find(p => p.sala === sala || (p.sala === 'rua' && String(sala).startsWith('casa'))) || { x: m.inicio.x, y: m.inicio.y };   // quem está dentro de uma casa aparece na porta dela
  const V = J.vivo, agora = V ? V.agora + (J.tempo - V.em) * 1000 : 0, bosses = V ? V.bosses.filter(b => !b.venci && b.ate > agora) : [], falta = t => { const n = Math.max(1, Math.ceil((t - agora) / 60000)); return n + ' min'; };
  marcas(c, m, !meu ? { x: -99, y: -99 } : jog.sala ? porta(jog.sala) : { x: J.eu.x / 16, y: J.eu.y / 16 }, [], prismasNoMapa(m), (x, y) => [x * E, y * E], 9, meu ? colegasNoMapa() : []);
  const leg = el('div', 'mleg'); for (const [qual, nome] of [['voce', 'Você'], ['portal', 'Prisma de energia']]) { const s = el('span'), q = Object.assign(document.createElement('canvas'), { width: 26, height: 26 }); forma(q.getContext('2d'), qual, 13, 13, 8, MARCAS[qual]); s.append(q, document.createTextNode(nome)); leg.append(s); }
  L.append(cv, leg);
  if (V) {
    // Hoje: uma linha por assunto, com ícone. As regras (de quanto em quanto tempo, quantos prêmios) ficam em "Como funciona".
    const nomeR = id => REGIOES.find(q => q.id === id).nome, sp = id => ESPECIES[id].formas[0].nome, hoje = el('div', 'hoje'), p = periodoDoJogo();
    const lin = (ic, cor, txt, cls) => { const l = el('p', 'hl' + (cls ? ' ' + cls : '')); l.append(elIcone(ic, cor), el('span', '', txt)); hoje.append(l); };
    hoje.append(el('h4', '', 'Hoje'));
    lin(p ? 'lua' : 'sol', p ? '#8a7fd6' : '#ffc93c', `${PERIODOS.nomes[p]} · ${PERIODOS.horas[p]}`);
    for (const b of bosses) lin('exclama', b.shiny ? '#9fe8ff' : '#ff8a3d', `Chefe${b.shiny ? ' prismático' : ''}: ${nomeR(b.regiao)}${b.aberta ? '' : ' (trancada)'} · ${falta(b.ate)}`, 'boss');
    for (const c of V.cacas || []) if (c.ate > J.vivo.agora + (J.tempo - J.vivo.em) * 1000) { const x = el('button', 'pri', `Capturar ${sp(c.sp)}: ${c.n} ${c.n === 1 ? 'tentativa' : 'tentativas'}`); x.type = 'button'; x.onclick = () => { fechar(); telaDaCaca(c); }; hoje.append(x); }
    if (V.raid) { const R = V.raid, sp1 = R.sp && sp(R.sp); if (R.fase === 'luta' && R.ate > agora) lin('i_coroa', '#ff8ad4', `${sp1} está no Altar · ${falta(R.ate)}`, 'boss'); else if (R.prox) lin('i_coroa', '#ff8ad4', `Altar: ${sp(R.prox.sp)} às ${new Date(R.prox.de).getHours()}h`); }
    if (!bosses.length) lin('relogio', '#8a7f99', 'Nenhum chefe agora');
    if (V.lendario) lin('estrela', '#ffb52e', `${sp(V.lendario.sp)} está sobre ${nomeR(V.lendario.regiao)}${V.lendario.forte ? ': forte demais para você, por enquanto' : ''} · ${falta(V.lendario.ate)}`, 'boss');
    for (const e of V.eventos) if (e.tipo === 'mercador') lin('mochila', '#d9a05a', `Mercador viajante: ${nomeR(e.regiao)} · ${falta(e.ate)}`);
    const ceu = REGIOES.filter(r => r.mapa === m.id && V.clima && V.clima[r.id] && V.clima[r.id] !== 'limpo' && jog.descobertas[r.id]).map(r => `${CLIMA.nome[V.clima[r.id]]} (${r.nome})`); lin('nuvem', '#5db4ff', ceu.length ? ceu.join(' · ') : 'Céu limpo na ilha');
    lin('trofeu', '#c4810a', `Chefes hoje: ${V.hoje.bosses}`);
    L.append(hoje);
  }
  
  if (!meu) { const b = el('div', 'linha lc vr barcoM'), t = el('span', 't'); t.append(el('b', '', 'De barco, com o Seu Quirino'), el('span', '', `Ele sai ${MAPAS[J.jogador.mapa].pier}`)); b.append(elIcone('onda', '#5db4ff'), t); D.append(b); }
  for (const r of REGIOES.filter(q => q.mapa === m.id)) {
    const visto = !!jog.descobertas[r.id], breve = EM_BREVE.includes(r.id), aberta = !breve && regiaoAberta(jog, r.id), aqui = J.regiao === r && !jog.sala, dono = TRANCAS[r.id] && DESAFIADORES.find(d => d.id === TRANCAS[r.id]).nome;
    const b = el('div', 'linha lc vr' + (aqui ? ' aqui' : '')), t = el('span', 't');
    t.append(el('b', '', visto || breve ? r.nome : '???'), el('span', '', breve ? 'Abre na próxima etapa' : !aberta ? `Trancada: vença ${dono}` : !visto ? 'Ainda não visitada' : (r.niveis ? `Níveis ${r.niveis[0]} a ${r.niveis[1]}` : r.id === 'altar' ? 'Raid: 12h, 18h e 21h' : r.id === 'cais_fenda' ? 'Lugar seguro' : 'Cidade')));
    b.append(elIcone(!aberta ? 'cadeado' : !visto ? 'lupa' : 'bandeira', aberta && visto ? '#7fe3ff' : '#a79fb3'), t); if (aqui) b.append(el('em', 'ir', 'Aqui')); D.append(b);
  }
}
// Conquistas (chave do Diário): à esquerda o resumo em números, à direita a lista (ganhas primeiro; as secretas ficam escondidas até sair)
function conquistas(L, D) {
  const jog = J.jogador, ids = Object.keys(CONQUISTAS), ganhas = ids.filter(k => jog.conquistas[k]);
  L.append(el('h4', '', `Conquistas ${ganhas.length}/${ids.length}`)); const pg = el('div', 'dprog'); pg.append(barra(ganhas.length / ids.length), el('b', '', Math.round(ganhas.length / ids.length * 100) + '%')); L.append(pg);
  const c = jog.cont, regs = REGIOES.filter(r => r.mapa === J.ilha.id), at = el('div', 'tiles');
  for (const [n, v] of [['Vitórias', c.vitorias || 0], ['Capturas', c.capturas || 0], ['Evoluções', c.evolucoes || 0], ['Vendas', c.vendas || 0], ['Chefes', c.chefes || 0], ['Missões', c.missoes || 0], ['Regiões', regs.filter(r => jog.descobertas[r.id]).length + '/' + regs.length], ['Baús', Object.keys(jog.baus).length], ['Tempo', Math.floor(J.tempoJogo / 3600) + 'h ' + Math.floor(J.tempoJogo / 60 % 60) + 'min']]) { const q = el('div'); q.append(el('b', '', String(v)), el('span', '', n)); at.append(q); }
  L.append(at);
  for (const k of [...ganhas, ...ids.filter(x => !jog.conquistas[x])]) {
    const q = CONQUISTAS[k], ok = !!jog.conquistas[k], oculta = q.secreta && !ok, b = el('div', 'linha lc cq' + (ok ? ' on' : '')), t = el('span', 't');
    t.append(el('b', '', oculta ? 'Conquista secreta' : q.nome), el('span', '', oculta ? 'Descubra jogando.' : q.desc + (q.online ? ' (online)' : ''))); b.append(elIcone(ok ? 'trofeu' : oculta ? 'cadeado' : 'estrela', ok ? '#c4810a' : '#a79fb3'), t); D.append(b);
  }
}
export function desenharAba(aba, L, D, redesenhar, fechar) { if (aba === 'mapa') mapa(L, D, fechar); else conquistas(L, D); }
