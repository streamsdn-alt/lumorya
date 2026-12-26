// Tela de resultados da batalha (1.12): o que a Sessao decidiu (f.resumo), mostrado com retratos, barras e ícones.
// Experiência e níveis sobem na barra, moedas e itens viram fichas, a captura e as evoluções ganham um quadro próprio.
// Só mostra: nada aqui muda o progresso. Sem resumo (duelo amistoso, versão antiga do servidor), cai nas linhas de texto.
import { $ } from '../jogo.js';
import { XP, MOEDA } from '../../content/regras.js';
import { ITENS } from '../../content/itens.js';
import { ESPECIES } from '../../content/especies.js';
import { HABILIDADES } from '../../content/habilidades.js';
import { quadroMoeda } from '../moeda.js';
import { tocar } from '../audio.js';
import { el, retrato, chipElemento, chipsDeTipos, RARO, COR_RARO, elIcone, iconeDoItem } from '../ui.js';
import { ICONE_DA_CATEGORIA } from '../icones.js';
import { FAGULHAS } from '../../content/desafios.js';
import { VINCULO, PERSONALIDADES } from '../../content/vinculo.js';

const TITULO = { vitoria: 'Vitória!', captura: 'De volta à luz!', derrota: 'Derrota', desistiu: 'Desistência', fuga: 'Fuga' };
const NOME_ATTR = { hp: 'Vida', atk: 'Ataque', def: 'Defesa', spd: 'Velocidade' };
const ficha = (cls, no, txt) => { const f = el('span', 'rChip ' + cls); f.append(no, txt); return f; };
function moeda() { const cv = Object.assign(el('canvas', 'moeda'), { width: 16, height: 16 }); cv.getContext('2d').drawImage(quadroMoeda(0), 0, 0); return cv; }

// uma linha de experiência: a barra anda de onde estava até onde chegou, passando por cada nível ganho
function linhaXp(x, animacoes, est) {
  const L = el('div', 'rLinha'), t = el('div', 't'), nv = el('em', 'lv', 'Nv ' + x.lv0), b = el('div', 'barra xp'), i = el('i'); b.append(i);
  const l1 = el('div', 'l1'); l1.append(el('b', '', x.nome), nv, el('span', 'q', `+${x.q} XP`)); t.append(l1, b); L.append(retrato({ sp: x.sp, est, shiny: x.shiny }, 44), t);
  i.style.width = Math.min(1, x.xp0 / XP.paraSubir(x.lv0)) * 100 + '%';
  animacoes.push(async vivo => {
    for (let lv = x.lv0; lv <= x.lv1 && vivo(); lv++) {
      const de = lv === x.lv0 ? x.xp0 / XP.paraSubir(lv) : 0, ate = lv === x.lv1 ? Math.min(1, x.xp1 / XP.paraSubir(lv)) : 1;
      await new Promise(r => { let t0 = 0; const dur = 260 + 520 * (ate - de), p = agora => { t0 ||= agora; const k = Math.min(1, (agora - t0) / dur); i.style.width = (de + (ate - de) * k) * 100 + '%'; if (k < 1 && vivo()) requestAnimationFrame(p); else r(); }; requestAnimationFrame(p); });
      if (lv < x.lv1 && vivo()) { tocar('sobe'); nv.textContent = 'Nv ' + (lv + 1); nv.classList.remove('sub'); void nv.offsetWidth; nv.classList.add('sub'); L.classList.add('subiu'); i.style.width = '0%'; }
    }
    i.style.width = Math.min(1, x.xp1 / XP.paraSubir(x.lv1)) * 100 + '%'; nv.textContent = 'Nv ' + x.lv1;
  });
  return L;
}
function quadroCaptura(c) {
  const q = el('div', 'rCap'), t = el('div', 't'), l1 = el('div', 'l1'), r = el('i', 'el', RARO[c.raridade] || ''); r.style.background = COR_RARO[c.raridade] || '#fff';
  l1.append(el('b', '', c.nome), el('em', '', 'Nv ' + c.lv)); const l2 = el('div', 'l2'); l2.append(chipsDeTipos(ESPECIES[c.sp]), r); if (c.shiny) { const s = el('i', 'el sh'); s.append(elIcone('brilho', '#fff4dc'), 'Prismático'); l2.append(s); }
  if (c.pers && PERSONALIDADES[c.pers]) l2.append(el('i', 'el pers', PERSONALIDADES[c.pers].nome));
  t.append(l1, l2, el('p', '', c.armazem ? 'O time está cheio: foi para o armazém.' : 'Agora faz parte do seu time.'));
  if (c.novaEspecie) t.append(el('span', 'rNovo', 'Nova espécie no Luminário!')); else if (c.novaForma) t.append(el('span', 'rNovo', c.shiny ? 'Primeiro prismático desta forma!' : 'Forma nova no Luminário!'));
  q.append(retrato(c, 72, { anima: true }), t); return q;
}
function quadroEvolucao(e) {
  const q = el('div', 'rEvo'), topo = el('div', 'topo'), seta = el('span', 'seta', '▶'), tab = el('div', 'tab');
  topo.append(retrato({ sp: e.sp, est: e.est - 1, shiny: e.shiny }, 48), seta, retrato({ sp: e.sp, est: e.est, shiny: e.shiny }, 64, { anima: true }), el('b', '', `${e.de} virou ${e.para}!`));
  if (e.antes && e.depois) for (const k of ['hp', 'atk', 'def', 'spd']) { const d = e.depois[k] - e.antes[k]; tab.append(el('span', '', NOME_ATTR[k]), el('i', '', String(e.antes[k])), el('span', 'st', '▶'), el('b', '', String(e.depois[k])), el('em', d > 0 ? 'mais' : '', d > 0 ? '+' + d : d < 0 ? String(d) : '')); }
  q.append(topo, tab);
  if (e.novas && e.novas.length) q.append(el('p', '', 'Aprendeu: ' + e.novas.map(id => HABILIDADES[id] ? HABILIDADES[id].nome : id).join(', ') + '.'));
  if (e.primeira) q.append(el('span', 'rNovo', 'Forma nova no Luminário!'));
  return q;
}
// Mostra o resultado no painel e resolve quando o jogador toca em Continuar. Enquanto as barras andam, o primeiro toque só termina a animação.
export function mostrarResultado(f) {
  return new Promise(res => {
    const R = f.resumo, tipo = f.tipo, c = $('#pC'), b = $('#pB'), caixa = $('#painel .caixa'), animacoes = [];
    caixa.className = 'caixa res ' + tipo; $('#pT').textContent = f.amistoso ? 'Duelo amistoso' : TITULO[tipo] || 'Fim da batalha'; c.textContent = ''; b.textContent = '';
    if (R && (tipo === 'vitoria' || tipo === 'captura')) {
      if (R.capturado) c.append(quadroCaptura(R.capturado));
      const g = el('div', 'rGanhos'); if (R.caixotas > 0) g.append(ficha('ouro', moeda(), '+' + MOEDA.curto(R.caixotas)));
      for (const k in R.itens) g.append(ficha('', elIcone(...iconeDoItem(k)), `${R.itens[k]}× ${ITENS[k] ? ITENS[k].nome : k}`));
      if (g.children.length) { c.append(el('h4', '', 'Recompensas'), g); }
      if (R.fagulha) { const p = el('div', 'rFag'); p.append(el('span', 'fagG'), el('b', '', FAGULHAS[R.fagulha.id]), el('i', '', `Teto de nível: ${R.fagulha.teto}`)); c.append(p); }
      if (R.lumeiro) { const L = R.lumeiro, p = el('p', 'rLum' + (L.para > L.de ? ' sobe' : '')); p.append(elIcone('i_lumbra', '#ffd23e'), L.para > L.de ? `Lumeiro nível ${L.para}!` : `Lumeiro nível ${L.para}: +${L.q} XP`); c.append(p); }
      if (R.xp.length) { c.append(el('h4', '', 'Experiência')); const lx = el('div', 'rXp'); for (const x of R.xp) { const ev = R.evolucoes.filter(e => e.id === x.id).pop(); lx.append(linhaXp(x, animacoes, ev ? ev.est : x.est)); } c.append(lx); }
      for (const e of R.evolucoes) c.append(quadroEvolucao(e));
      const vs = (R.vinculo || []).filter(v => v.pontos > 0 || v.lembranca), fo = R.folego || [];   // 1.13: o que a batalha fez pelo vínculo
      if (vs.length || fo.length) { const lv = el('div', 'rVinc'); for (const v of vs) { const p = el('p', v.para > v.de ? 'sobe' : ''); p.append(elIcone('coracao', '#e2553d'), v.para > v.de ? `${v.nome}: vínculo ${VINCULO.niveis[v.para].nome}!` : `${v.nome}: vínculo +${v.pontos}`); lv.append(p); if (v.lembranca) { const q = el('p', 'sobe'); q.append(moeda(), `Lembrança de ${v.nome}: +${MOEDA.curto(v.lembranca)}`); lv.append(q); } } for (const x of fo) { const p = el('p'); p.append(elIcone('cruz', '#57c26a'), `${x.nome} recuperou ${x.v} de vida (fôlego do vínculo)`); lv.append(p); } c.append(el('h4', '', 'Vínculo'), lv); }
      for (const n of R.liberou) { const p = el('p', 'rAbre'); p.append(elIcone('mapa', '#22b8a6'), `Caminho aberto: ${n}!`); c.append(p); }
      R.outras = R.outras.filter(l => !/nível \d+ de Lumeiro/.test(l)); if (R.outras.length) { c.append(el('h4', '', 'Novidades')); for (const l of R.outras) c.append(el('p', '', l)); }
    } else { for (const l of (R && R.outras && tipo !== 'derrota' ? R.outras : f.linhas)) c.append(el('p', '', l)); }
    let vivo = true, pronto = !animacoes.length;
    const bt = el('button', 'pri', 'Continuar'); bt.type = 'button'; b.append(bt);
    const acabar = () => { vivo = false; pronto = true; };
    const sair = v => { vivo = false; $('#painel').hidden = true; caixa.className = 'caixa'; res(v); };
    bt.onclick = () => { if (!pronto && !bt.dataset.ja) { bt.dataset.ja = '1'; acabar(); return; } sair(); };
    if (R && R.capturado && R.capturado.id && tipo === 'captura') { const ap = el('button', '', 'Dar apelido'); ap.type = 'button'; ap.onclick = () => sair('apelido'); b.append(ap); }   // 1.13
    $('#painel').hidden = false; c.scrollTop = 0;
    (async () => { await new Promise(r => setTimeout(r, 350)); for (const a of animacoes) await a(() => vivo); pronto = true; })();
  });
}
