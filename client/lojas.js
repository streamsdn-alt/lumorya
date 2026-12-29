// Ateliê da Mirela e Germano Móveis (1.19), e a escolha de quantidade das lojas. Tudo se vê antes de pagar: a roupa no próprio boneco, o móvel dentro da própria casa.
// Quem cobra e entrega é a Sessao (no online, o servidor); aqui é só tela.
import { J, $ } from './jogo.js';
import { el, botao, chaves } from './ui.js';
import { avisar } from './hud.js';
import { salvarAparencia } from './online.js';
import { folhaPessoa, pose, figuraPessoa, visualTreinador, quadroParado, PW, PH, Q } from './sprites/pessoas.js';
import { MOEDA } from '../content/regras.js';
import { PECAS } from '../content/aparencia.js';
import { ROUPAS, CORES_DO_EXTRA, campoDaRoupa, roupasDaSemana } from '../content/roupas.js';
import { MOBILIA, CORES_DE_MOVEL, PISOS, PAREDES, TAMANHOS, moveisDaSemana } from '../content/casa.js';
import { lugarPara, casaNova, baseDe, crescer } from '../engine/casa.js';
import { gerarSala } from '../engine/mundo.js';
import { diaReal } from '../engine/jogador.js';
import { ehNatal } from '../content/natal.js';

const saldo = () => J.jogador.caixotas;
const pedir = async (m, a) => { const r = await J.pedir(m, a); if (J.aoMudar) J.aoMudar(); return r; };
// uma janela com tela própria dentro do painel. monta(c, b, fecha, titulo): c = corpo, b = botões do rodapé
export function janela(titulo, cls, monta) {
  return new Promise(res => {
    const cx = $('#painel .caixa'), T = $('#pT'), c = $('#pC'), b = $('#pB'); cx.className = 'caixa ' + cls; T.textContent = titulo; c.textContent = b.textContent = '';
    monta(c, b, v => { $('#painel').hidden = true; cx.className = 'caixa'; res(v); }, t => { T.textContent = t; }); $('#painel').hidden = false; cx.scrollTop = 0;
  });
}
// quantos? devolve o número escolhido ou null. `max` já conta o dinheiro, o espaço ou o que a pessoa tem
export function escolherQuantos({ titulo, no, preco, max, verbo }) {
  let n = 1; if (max < 1) return Promise.resolve(null);
  return janela(titulo, 'quantos', (c, b, fecha) => {
    const cx = el('div', 'qtd'), num = el('b', '', '1'), ok = botao('', () => fecha(n), 'pri'), muda = v => { n = Math.max(1, Math.min(max, v)); num.textContent = n; menos.disabled = n <= 1; mais.disabled = tudo.disabled = n >= max; ok.textContent = `${verbo} · ${MOEDA.curto(preco * n)}`; };
    const menos = botao('−', () => muda(n - 1)), mais = botao('+', () => muda(n + 1)), tudo = botao('Máx. ' + max, () => muda(max), 'mx'); menos.setAttribute('aria-label', 'Menos um'); mais.setAttribute('aria-label', 'Mais um');
    if (no) c.append(no); cx.append(menos, num, mais, tudo); c.append(cx); b.append(ok, botao('Voltar', () => fecha(null))); muda(1);
  });
}
const etiqueta = (preco, tem) => el('span', 'pv' + (tem ? ' tem' : ''), tem || MOEDA.curto(preco));

// ---------- roupas ----------
const PARTE = { chapeu: [0, 36], roupa: [22, 42], extra: [12, 44] }, CAMPO_DA_COR = { chapeu: 'chapeu', roupa: 'roupa', extra: 'extra' };
const coresDe = p => (p === 'extra' ? CORES_DO_EXTRA : PECAS[p].cores);
export function miniaturaDaPessoa(v, [y, h]) { const m = Object.assign(el('canvas'), { width: 34, height: h }); m.getContext('2d').drawImage(figuraPessoa(visualTreinador(v)), 7, y, 34, h, 0, 0, 34, h); return m; }
export function abrirRoupas(quem = 'Mirela') {
  const LADOS = [0, 1, 3, 2]; let parte = 'novo', sel = null, cor = null, lado = 0;
  const semana = roupasDaSemana(diaReal()), aVenda = id => !ROUPAS[id].semana || semana.includes(id) || J.jogador.roupas[id];
  const comRoupa = (id, k) => { const [campo, t] = campoDaRoupa(id), p = id.split(':')[0]; return { ...J.eu.visual, [campo]: t, ...(k ? { [CAMPO_DA_COR[p]]: k } : p === 'extra' && !J.eu.visual.extra ? { extra: CORES_DO_EXTRA[0] } : {}), ...(p === 'chapeu' ? { bone: '' } : {}) }; };
  return janela('Ateliê da ' + quem, 'loja2', (c, b, fecha, titulo) => {
    const palco = el('div', 'pPalco'), cv = Object.assign(el('canvas', 'pBoneco'), { width: PW, height: PH }), x = cv.getContext('2d'), corpo = el('div', 'lj2');
    const pinta = () => { const q = quadroParado(performance.now() / 1000, 0, false); x.clearRect(0, 0, PW, PH); x.drawImage(pose(folhaPessoa(visualTreinador(sel ? comRoupa(sel, cor) : J.eu.visual)), q, LADOS[lado]), q * PW, LADOS[lado] * PH, PW, PH, 0, 0, PW, PH); };
    const rel = setInterval(() => { if (!cv.isConnected) return clearInterval(rel); pinta(); }, 150), gira = d => { lado = (lado + d + 4) % 4; pinta(); };
    const e1 = botao('◀', () => gira(-1), 'pGira'), e2 = botao('▶', () => gira(1), 'pGira'); e1.setAttribute('aria-label', 'Virar para a esquerda'); e2.setAttribute('aria-label', 'Virar para a direita'); cv.onclick = () => gira(1); palco.append(e1, cv, e2);
    const desenha = () => {
      titulo(`Ateliê · ${MOEDA.curto(saldo())}`); corpo.textContent = b.textContent = '';
      corpo.append(chaves([['novo', 'Semana'], ['chapeu', 'Chapéus'], ['roupa', 'Roupas'], ['extra', 'Extras']], parte, v => { parte = v; sel = cor = null; desenha(); }, 'g4'));
      const g = el('div', 'grade'); for (const id of Object.keys(ROUPAS).filter(k => aVenda(k) && (parte === 'novo' ? ROUPAS[k].semana : k.split(':')[0] === parte))) {
        const R = ROUPAS[id], q = botao('', () => { sel = id; cor = null; desenha(); }, 'gi' + (id === sel ? ' on' : '')), p = id.split(':')[0]; q.dataset.id = id; q.append(miniaturaDaPessoa(comRoupa(id), PARTE[p]), el('b', '', R.nome), etiqueta(R.preco, J.jogador.roupas[id] && 'É sua')); g.append(q);
      } corpo.append(g);
      if (sel) {
        const p = sel.split(':')[0], cs = el('div', 'pCores'), atual = cor || J.eu.visual[CAMPO_DA_COR[p]] || (p === 'extra' ? CORES_DO_EXTRA[0] : ''); for (const k of coresDe(p)) { const q = botao('', () => { cor = k; desenha(); }, k === atual ? 'on' : ''); q.style.background = k; q.setAttribute('aria-label', 'Cor ' + k); cs.append(q); } corpo.append(cs);
        const R = ROUPAS[sel], tem = J.jogador.roupas[sel], falta = R.preco - saldo();
        b.append(botao(tem ? 'Vestir' : falta > 0 ? `Faltam ${MOEDA.curto(falta)}` : `Comprar · ${MOEDA.curto(R.preco)}`, async () => {
          if (!tem) { const r = await pedir('comprarRoupa', [sel]); if (!r.ok) { avisar(r.motivo); return desenha(); } }
          salvarAparencia(comRoupa(sel, cor)); avisar(`${R.nome}: ficou ótimo!`, 'certo', '#4cc356'); desenha();
        }, 'pri', !tem && falta > 0));
      } else b.append(el('p', 'nota', 'Toque numa peça para provar.'));
      b.append(botao('Sair', () => { clearInterval(rel); fecha(); })); pinta();
    };
    c.append(palco, corpo); desenha();
  });
}

// ---------- móveis ----------
const COZINHA = ['cama', 'cama_bicho', 'bola', 'fogao', 'geladeira', 'pia', 'barril', 'caixas'];
const grupoDe = id => { const M = MOBILIA[id]; return M.semana || M.natal ? 'novo' : M.chao ? 'chao' : M.parede ? 'parede' : COZINHA.includes(id) ? 'quarto' : 'sala'; };
// o desenho de um móvel sozinho, para as miniaturas
export function desenhoDoMovel(id, c = 0, g = 0) { const b = baseDe({ id, g }), d = J.movelDe({ tipo: id, w: b.w, h: b.h, cor: c, g }), s = d && d.q[0], cv = Object.assign(el('canvas', 'mini'), { width: s ? s.width : 16, height: s ? s.height : 16 }); if (s) cv.getContext('2d').drawImage(s, 0, 0); return cv; }
export function abrirMoveis() {
  let grupo = 'novo', sel = null, cor = 0, q = 1, acab = null; const semana = moveisDaSemana(diaReal()), natal = ehNatal(Date.now());
  const aVenda = id => { const M = MOBILIA[id]; return M.preco > 0 && (!M.semana || semana.includes(id)) && (!M.natal || natal); };
  return janela('Germano Móveis', 'loja2', (c, b, fecha, titulo) => {
    const cv = Object.assign(el('canvas', 'previa'), { width: 176, height: 112 }), corpo = el('div', 'lj2'); let cena = null;
    // a própria casa com a peça já no lugar
    const monta = () => {
      const casa = structuredClone(J.jogador.casa); let it = null; if (acab && acab[0] !== 'tam') casa[acab[0]] = acab[1]; if (acab && acab[0] === 'tam') crescer(casa);
      if (sel) { it = lugarPara(casa, sel, cor); if (!it) { const v = casaNova(); v.itens = []; casa.itens = v.itens; it = lugarPara(casa, sel, cor); } it.n = 9999; casa.itens.push(it); }
      cena = { m: gerarSala('casa', casa), it }; cv.height = acab ? 240 : 112; cv.width = acab && acab[0] === 'tam' ? cena.m.w * 16 : 176; if (acab && acab[0] === 'tam') cv.height = cena.m.h * 16;
    };
    const pinta = () => { if (!cena) return; const { m, it } = cena, base = it && baseDe(it); J.pintarSala(cv, m, it ? (it.x + base.w / 2) * 16 : m.w * 8, it ? (it.y - 0.5) * 16 : m.h * 8, it && [it.x * 16, (it.y - base.h + 1) * 16, base.w * 16, base.h * 16]); };
    const rel = setInterval(() => { if (!cv.isConnected) return clearInterval(rel); pinta(); }, 160);
    const desenha = () => {
      titulo(`Móveis · ${MOEDA.curto(saldo())}`); corpo.textContent = b.textContent = ''; const casa = J.jogador.casa, guard = Object.keys(casa.guardados).filter(k => MOBILIA[k] && MOBILIA[k].preco > 0);
      corpo.append(chaves([['novo', 'Semana'], ['sala', 'Sala'], ['quarto', 'Quarto'], ['chao', 'Tapetes'], ['parede', 'Parede'], ['casa', 'A casa'], ...(guard.length ? [['vender', 'Vender']] : [])], grupo, v => { grupo = v; sel = acab = null; q = 1; cor = 0; desenha(); }, 'g4'));
      const g = el('div', 'grade');
      if (grupo === 'casa') {
        const op = (tipo, id, nome, preco, tem, arte) => { const x = botao('', () => { acab = [tipo, id]; sel = null; desenha(); }, 'gi' + (acab && acab[0] === tipo && acab[1] === id ? ' on' : '')); x.append(arte, el('b', '', nome), etiqueta(preco, tem && 'É seu')); g.append(x); };
        const T = TAMANHOS[casa.tam + 1]; if (T) op('tam', 'mais', T.nome, T.preco, false, J.amostraDePiso(casa.piso)); for (const k in PISOS) if (PISOS[k][1]) op('piso', k, PISOS[k][0], PISOS[k][1], casa.pisos.includes(k), J.amostraDePiso(k)); for (const k in PAREDES) if (PAREDES[k][1]) op('parede', k, 'Parede ' + PAREDES[k][0].toLowerCase(), PAREDES[k][1], casa.paredes.includes(k), J.amostraDePiso(k));
      } else for (const id of grupo === 'vender' ? guard : Object.keys(MOBILIA).filter(k => aVenda(k) && grupoDe(k) === grupo)) {
        const M = MOBILIA[id], tem = casa.guardados[id] || 0, x = botao('', () => { if (sel !== id) { cor = 0; q = 1; } sel = id; desenha(); }, 'gi' + (id === sel ? ' on' : '')); x.dataset.id = id; x.append(desenhoDoMovel(id, id === sel ? cor : 0), el('b', '', M.nome), etiqueta(grupo === 'vender' ? Math.round(M.preco / 2) : M.preco)); if (tem) x.append(el('em', 'tm', '×' + tem)); g.append(x);
      }
      corpo.append(g); cv.hidden = !sel && !acab;
      const sai = botao('Sair', () => { clearInterval(rel); fecha(); });
      if (acab) {
        const [tipo, id] = acab, T = TAMANHOS[casa.tam + 1], preco = tipo === 'tam' ? T.preco : (tipo === 'piso' ? PISOS : PAREDES)[id][1], tem = tipo !== 'tam' && casa[tipo + 's'].includes(id), falta = preco - saldo();
        b.append(botao(tem ? 'Já é seu: troque em Editar' : falta > 0 ? `Faltam ${MOEDA.curto(falta)}` : `${tipo === 'tam' ? 'Aumentar' : 'Comprar'} · ${MOEDA.curto(preco)}`, async () => { const r = await (tipo === 'tam' ? pedir('crescerCasa', []) : pedir('comprarAcabamento', [tipo, id])); avisar(r.ok ? (tipo === 'tam' ? 'Sua casa cresceu!' : `${r.nome}: já está na sua casa`) : r.motivo, r.ok ? 'casa' : 'exclama'); if (r.ok) acab = null; desenha(); }, 'pri', tem || falta > 0));
      } else if (sel && grupo === 'vender') b.append(botao(`Vender 1 · +${MOEDA.curto(Math.round(MOBILIA[sel].preco / 2))}`, async () => { const r = await pedir('venderMovel', [sel]); if (!r.ok) avisar(r.motivo); if (!J.jogador.casa.guardados[sel]) sel = null; if (!Object.keys(J.jogador.casa.guardados).length) grupo = 'novo'; desenha(); }, 'pri'));
      else if (sel) {
        const M = MOBILIA[sel], falta = M.preco * q - saldo(), lin = el('div', 'qtd');
        if (M.cores > 1) { const cs = el('div', 'pCores'); CORES_DE_MOVEL.forEach((k, i) => { const x = botao('', () => { cor = i; desenha(); }, i === cor ? 'on' : ''); x.style.background = k; x.setAttribute('aria-label', 'Cor ' + (i + 1)); cs.append(x); }); corpo.append(cs); }
        lin.append(botao('−', () => { q = Math.max(1, q - 1); desenha(); }, '', q <= 1), el('b', '', q), botao('+', () => { q = Math.min(9, q + 1); desenha(); }, '', q >= 9 || M.preco * (q + 1) > saldo())); corpo.append(lin);
        b.append(botao(falta > 0 ? `Faltam ${MOEDA.curto(falta)}` : `Comprar · ${MOEDA.curto(M.preco * q)}`, async () => { const r = await pedir('comprarMovel', [sel, q]); avisar(r.ok ? `${r.nome}: em casa, toque em Editar` : r.motivo, r.ok ? 'casa' : 'exclama'); if (r.ok) q = 1; desenha(); }, 'pri', falta > 0));
      } else b.append(el('p', 'nota', 'Toque numa peça para ver na sua casa.'));
      b.append(sai); if (sel || acab) { monta(); pinta(); }
    };
    c.append(cv, corpo); desenha();
  });
}
