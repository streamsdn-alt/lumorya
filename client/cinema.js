// Cenas especiais (1.13): a evolução em tela cheia. Só mostra: o que mudou já foi decidido pela Sessao.
// 1.16: a cena toma a tela inteira, em seis tempos. O fundo escurece e um foco de luz cai na criatura; a energia do tipo dele (as duas cores, se for
// híbrido, girando em sentidos opostos) vem das bordas e se junta; a silhueta pulsa e alterna entre a forma antiga e a nova, cada vez mais rápido;
// um clarão com raios girando e anéis de choque; a forma nova cai com um quique, entre brilhos; por fim, os ganhos.
// A evolução para a forma 3 é maior em tudo: mais tempo, mais raios, coluna de luz, dois círculos no chão, tremor e dois clarões.
// A primeira vez de cada forma passa inteira (um toque acelera); nas repetidas a cena é mais curta e um toque leva direto à revelação.
// Um erro no desenho nunca prende o jogador: a revelação e o botão Continuar aparecem de qualquer jeito.
import { J, $ } from './jogo.js';
import { el, botao, chipElemento, elIcone } from './ui.js';
import { spriteCriatura } from './sprites/criaturas.js';
import { tocar, grito } from './audio.js';
import { calmo } from './batalha/efeitos.js';
import { tiposDe } from '../content/especies.js';
import { ELEMENTOS, familiaDe } from '../content/regras.js';
import { HABILIDADES } from '../content/habilidades.js';

const NOME_ATTR = { hp: 'Vida', atk: 'Ataque', def: 'Defesa', mag: 'Magia', spd: 'Velocidade' };
// em segundos. "repetida" é o fator da cena curta (forma já registrada); "suprema" estica a evolução para a forma 3
export const TEMPOS = { escurece: 0.7, junta: 1.3, silhueta: 2.1, clarao: 0.6, quique: 1.1, repetida: 0.55, suprema: 1.3 };
let aux = null;
const h = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const lim = v => Math.max(0, Math.min(1, v));
const rgb = k => [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16)), css = v => `rgb(${v[0] | 0},${v[1] | 0},${v[2] | 0})`, entre = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// as tintas de um tipo: a cor, a escura, a clara, e a família, que diz como a energia dele se move
const tintas = t => { const E = ELEMENTOS[t], c = rgb(E.cor), e = rgb(E.escura); return { fam: familiaDe(t), e, k: css(c), ke: css(e), kl: css(entre(c, [255, 255, 255], 0.6)) }; };
const raios = (c, x, y, R, n, rot, larg, k1, k2, a) => { for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832 + rot; c.globalAlpha = a * (i % 2 ? 0.6 : 1); c.fillStyle = i % 2 ? k2 : k1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a0) * R, y + Math.sin(a0) * R); c.lineTo(x + Math.cos(a0 + larg) * R, y + Math.sin(a0 + larg) * R); c.fill(); } c.globalAlpha = 1; };
const anel = (c, x, y, r, k, esp, a, achata = 0.86) => { if (r <= 0 || a <= 0) return; c.globalAlpha = Math.min(1, a); c.strokeStyle = k; c.lineWidth = esp; c.beginPath(); c.ellipse(x, y, r, r * achata, 0, 0, 6.2832); c.stroke(); c.globalAlpha = 1; };
const disco = (c, x, y, rx, ry, k, a) => { if (rx <= 0 || ry <= 0 || a <= 0) return; c.globalAlpha = Math.min(1, a); c.fillStyle = k; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.fill(); c.globalAlpha = 1; };
const brilho = (c, x, y, s, k) => { c.fillStyle = k; c.fillRect(x, y - s, 1, s * 2 + 1); c.fillRect(x - s, y, s * 2 + 1, 1); };
// um grão de energia: cada família tem o seu desenho (chama que treme, gota com brilho, lasca que gira, risco de vento)
function grao(c, T, x, y, i, t, m = 1) {   // m: o tamanho (1 ou 2)
  x = Math.round(x); y = Math.round(y);
  if (T.fam === 'fogo') { const v = (Math.floor(t * 12 + i) & 1) * m; c.fillStyle = T.k; c.fillRect(x - m, y - m, 3 * m, 3 * m); c.fillRect(x, y - 3 * m - v, m, 2 * m + v); c.fillStyle = T.kl; c.fillRect(x, y - m - v, m, 2 * m + v); }
  else if (T.fam === 'agua') { c.fillStyle = T.k; c.fillRect(x - m, y - 2 * m, 3 * m, 5 * m); c.fillRect(x - 2 * m, y - m, 5 * m, 3 * m); c.fillStyle = T.kl; c.fillRect(x - m, y - m, 2 * m, m); }
  else if (T.fam === 'terra') { const g = Math.floor(t * 6 + i) & 1; c.fillStyle = T.ke; c.fillRect(x - 2 * m, y - 2 * m, (g ? 5 : 4) * m, (g ? 4 : 5) * m); c.fillStyle = T.k; c.fillRect(x - 2 * m, y - 2 * m, (g ? 4 : 3) * m, (g ? 3 : 4) * m); c.fillStyle = T.kl; c.fillRect(x - 2 * m, y - 2 * m, m, m); }
  else { c.fillStyle = T.k; c.fillRect(x - 5 * m, y, 10 * m, m); c.fillStyle = T.kl; c.fillRect(x - m, y, 5 * m, m); }
}
// a energia vem de longe, em espiral, e se junta na criatura. Fogo sobe de baixo, Água ondula, Terra vem quase reta, Ar rodopia.
// Num híbrido, cada tipo gira para um lado.
function juntar(c, S, n, forca, x0, y0, R0) {
  const t = S.t, tp = S.tipos;
  for (let i = 0; i < n; i++) {
    const T = tp[i % tp.length], giro = (tp.length > 1 && i % 2 ? -1 : 1) * (T.fam === 'ar' ? 4.4 : T.fam === 'terra' ? 1.3 : 2.5), per = 0.8 + h(i) * 0.9;
    for (let r = 2; r >= 0; r--) {   // r = 1 e 2: o rastro, um pouco atrás, mostra para onde o grão vai
      const f = ((t / per + h(i, 1)) % 1) - r * 0.035; if (f <= 0) continue;
      const raio = R0 * Math.pow(1 - f, 1.5) + 5, ang = h(i, 2) * 6.2832 + giro * f, sobe = T.fam === 'fogo' ? (1 - f) * 30 : 0, onda = T.fam === 'agua' ? Math.sin(t * 7 + i) * 3 : 0;
      c.globalAlpha = lim(forca) * Math.min(1, f * 6) * (f > 0.9 ? (1 - f) * 10 : 1) * (r === 2 ? 0.22 : r ? 0.45 : 1);
      grao(c, T, x0 + Math.cos(ang) * (raio + onda), y0 + Math.sin(ang) * raio * 0.8 + sobe, i, t, r || i % 3 === 0 || f > 0.8 ? 1 : 2);
    }
  }
  c.globalAlpha = 1;
}
// a criatura com os pés em (x, pes), esticado por (ex, ey); tom > 0 cobre o desenho com a cor k (a silhueta)
function criatura(c, sp, est, shiny, quadro, x, pes, ex, ey, tom = 0, k = '#fff') {
  const s = spriteCriatura(sp, est, shiny, quadro), n = s.width; aux ||= document.createElement('canvas'); if (aux.width !== n) aux.width = aux.height = n; const tc = aux.getContext('2d');
  tc.globalCompositeOperation = 'source-over'; tc.globalAlpha = 1; tc.clearRect(0, 0, n, n); tc.drawImage(s, 0, 0);
  if (tom > 0) { tc.globalCompositeOperation = 'source-atop'; tc.globalAlpha = Math.min(1, tom); tc.fillStyle = k; tc.fillRect(0, 0, n, n); }
  const w = n * ex, hh = n * ey; c.drawImage(aux, Math.round(x - w / 2), Math.round(pes - hh * (n - 4) / n), Math.round(w), Math.round(hh));
}
// o contorno aceso em volta da silhueta
function aura(c, sp, est, shiny, quadro, x, pes, ex, ey, k, a, d) { c.globalAlpha = lim(a); for (const [dx, dy] of [[-d, 0], [d, 0], [0, -d], [0, d]]) criatura(c, sp, est, shiny, quadro, x + dx, pes + dy, ex, ey, 1, k); c.globalAlpha = 1; }

// e = { sp, est (a forma nova), prismático, de, para, antes, depois, novas, primeira }
export function cenaDeEvolucao(e) {
  return new Promise(res => {
    const cine = $('#cine'), tela = $('#cTela'), c = tela.getContext('2d'), info = $('#cInfo'), bts = $('#cB'), titulo = $('#cT');
    const nomes = tiposDe(e.sp), tipos = (nomes.length ? nomes : ['vento']).map(tintas), A = tipos[0], B = tipos[tipos.length - 1], g = e.est >= 2, quieto = calmo();
    const k = (e.primeira ? 1 : TEMPOS.repetida) * (g ? TEMPOS.suprema : 1), T0 = TEMPOS.escurece * k, T1 = T0 + TEMPOS.junta * k, T2 = T1 + TEMPOS.silhueta * k, CL = TEMPOS.clarao * (g ? 1.35 : 1), T3 = T2 + CL;
    const S = { t: 0, vel: 1, tipos, T0, T1, T2, T3, fx: 0, fy: 0, e: 2 }, inicio = performance.now();
    let alvo = null, med = 0, antes = inicio, vivo = true, revelou = false, passos = 0, bum = false;
    if (tela.parentNode !== cine) cine.prepend(tela);   // o desenho toma a tela toda; o título, os ganhos e o botão ficam por cima
    cine.hidden = false; cine.className = 'evo'; cine.dataset.fase = 'antes'; info.textContent = ''; bts.textContent = ''; titulo.textContent = `O quê? ${e.de} está evoluindo!`; J.cine = S;
    tocar('evolucao', { fixo: true });
    // o tamanho do desenho (pixels inteiros) e onde a criatura fica: no meio do espaço livre entre o título e os ganhos (ou ao lado deles, em tela larga)
    const medir = salta => {
      const r = cine.getBoundingClientRect(); if (!r.width || !r.height) return;
      const esc = Math.max(1, Math.floor(Math.min(r.width, r.height) / 190)), w = Math.ceil(r.width / esc), hh = Math.ceil(r.height / esc);
      if (tela.width !== w || tela.height !== hh) { tela.width = w; tela.height = hh; salta = true; } c.imageSmoothingEnabled = false;
      const tt = titulo.getBoundingClientRect(), ii = info.getBoundingClientRect(); let x1 = r.right, y1 = r.bottom - r.height * 0.1; const y0 = Math.max(r.top, tt.bottom);
      if (revelou && ii.height > 8) { if (ii.left - r.left > r.width * 0.3) { x1 = ii.left; y1 = r.bottom; } else y1 = ii.top; }
      alvo = { x: (x1 - r.left) / 2 / esc, y: ((y0 + y1) / 2 - r.top) / esc, folga: Math.min(x1 - r.left, y1 - y0) / esc };
      S.e = alvo.folga >= 150 ? 2 : alvo.folga >= 112 ? 1.5 : 1; if (salta || !S.fx) { S.fx = alvo.x; S.fy = alvo.y; }
    };
    const fechar = () => { vivo = false; cine.hidden = true; cine.onclick = null; clearInterval(guarda); if (J.cine === S) J.cine = null; res(); };
    const revelar = () => {
      if (revelou) return; revelou = true; if (S.t < T2) S.t = T2; cine.dataset.fase = 'depois'; titulo.textContent = `${e.de} evoluiu para ${e.para}!`; tocar(e.primeira ? 'conquista' : 'nivel', { fixo: true }); grito(e.sp, e.est);
      const chips = el('p', 'chips'); for (const t of nomes) chips.append(chipElemento(t)); if (e.shiny) chips.append(el('i', 'el sh', 'Prismático ✦')); info.append(chips);
      if (e.antes && e.depois) { const tab = el('div', 'tab'); for (const a of ['hp', 'atk', 'def', 'mag', 'spd']) { const d = e.depois[a] - e.antes[a]; tab.append(el('span', '', NOME_ATTR[a]), el('i', '', String(e.antes[a])), el('span', 'st', '▶'), el('b', '', String(e.depois[a])), el('em', d > 0 ? 'mais' : '', d > 0 ? '+' + d : d < 0 ? String(d) : '')); } info.append(tab); }
      if (e.novas && e.novas.length) info.append(el('p', '', 'Aprendeu: ' + e.novas.map(id => HABILIDADES[id] ? HABILIDADES[id].nome : id).join(', ') + '.'));
      const reg = el('p', 'creg'); reg.append(elIcone('livro', '#3f9cf0'), e.primeira ? 'Forma nova registrada no Luminário!' : 'Forma já registrada no Luminário.'); info.append(reg);
      bts.append(botao('Continuar', fechar, 'pri'));
      try { medir(true); } catch (erro) { /* a medida é só do desenho: o botão já está na tela */ }
    };
    // um toque: na cena repetida pula para a revelação; na primeira vez de uma forma, acelera
    cine.onclick = ev => { if (revelou || (ev.target.closest && ev.target.closest('button'))) return; if (e.primeira) S.vel = 3; else revelar(); };
    // guarda: se o desenho parar por qualquer motivo, a revelação aparece sozinha uns segundos depois da hora
    const guarda = setInterval(() => { if (vivo && !revelou && !J.devPara && performance.now() - inicio > (T3 + 4) * 1000) revelar(); }, 1000);
    const quadro = agora => {
      if (!vivo) return;
      try { pintar(agora); } catch (erro) { if (!revelou) revelar(); }   // 1.16: um erro no desenho nunca prende o jogador na cena: mostra o resultado e o botão de continuar
      requestAnimationFrame(quadro);
    };
    const pintar = agora => {
      const dt = J.devPara ? 0 : Math.min(0.05, (agora - antes) / 1000); antes = agora; S.t += dt * (S.t < T2 ? S.vel : 1);   // devPara: congela a cena para uma foto (só existe com ?dev)
      if ((med -= dt) <= 0 || !alvo || J.devPara) { med = 0.3; medir(!!J.devPara); } if (!alvo) return;
      if (!revelou && S.t >= T2 + CL * 0.2) revelar();
      S.fx += (alvo.x - S.fx) * Math.min(1, dt * 10); S.fy += (alvo.y - S.fy) * Math.min(1, dt * 10);
      const t = S.t, W = tela.width, H = tela.height, E = S.e, u = E / 2, fx = Math.round(S.fx), cy = Math.round(S.fy), pes = cy + Math.round(25 * E), q = Math.floor(t * 5) % 4, R = Math.hypot(W, H);
      // a = o fundo escurece · j = a energia se junta · n = a silhueta alterna · p = o clarão · x = segundos desde a revelação
      const a = lim(t / T0), j = lim((t - T0) / (T1 - T0)), n = lim((t - T1) / (T2 - T1)), p = lim((t - T2) / CL), x = t - T3, dep = x >= 0;
      // ---- a criatura deste quadro: qual forma, quanto de branco, o tamanho e a altura do chão
      let est = e.est - 1, tom = 0, ex = E, ey = E, sobe = 0, kAura = null, aA = 0;
      if (t < T1) { const s = 1 + 0.04 * Math.sin(t * 9) * j; tom = j * 0.9; sobe = j * 5; ex *= s; ey *= s; kAura = A.k; aA = j * 0.8; }   // a forma antiga clareia e sai do chão
      else if (t < T2) {                                                                                                                   // a silhueta alterna entre as duas formas, cada vez mais rápido, e fica na nova no fim
        const D = T2 - T1, fase = quieto ? D * 2 * n : D * (3 * n + 4 * n * n * n), fim = n > 0.9, nova = fim || Math.floor(fase) % 2 === 1, pop = fim ? 1 + 0.25 * (n - 0.9) / 0.1 : 1 + 0.14 * (1 - fase % 1) * (1 - 0.5 * n);
        const s = (1 + (quieto ? 0 : 0.05 * Math.sin(t * 13)) + 0.08 * n) * pop, np = Math.floor(n * (g ? 8 : 6));
        est = nova ? e.est : e.est - 1; tom = 1; sobe = 5 + n * 5; ex *= s; ey *= s; kAura = (Math.floor(fase) % 2 ? B : A).k; aA = 1;
        if (np > passos) { passos = np; tocar('sobe', { tom: 0.9 + np * (g ? 0.07 : 0.09), vol: 0.5 }); }
      } else if (!dep) { const s = 1.25 - 0.25 * p; est = e.est; tom = 1; sobe = 10 * (1 - p); ex *= s; ey *= s; kAura = '#fff'; aA = 1; if (!bum) { bum = true; if (g) tocar('critico', { vol: 0.45 }); } }   // o clarão: a forma nova, ainda branca, assenta
      else {                                                                                                                               // a revelação: cai, quica três vezes (achata no chão, estica no ar) e ganha as cores
        const dec = Math.max(0, 1 - x / TEMPOS.quique), alt = 24 * u * Math.abs(Math.sin(x * Math.PI / 0.36)) * dec * dec, chao = 1 - Math.min(1, alt / (5 * u));
        est = e.est; sobe = alt; ex *= 1 + 0.14 * dec * chao - 0.04 * dec * (1 - chao); ey *= 1 - 0.16 * dec * chao + 0.05 * dec * (1 - chao); tom = Math.max(0, 1 - x / 0.3);
        if (g) { kAura = '#ffe9a8'; aA = 0.45 + 0.3 * Math.sin(t * 4); }
      }
      // ---- fundo: escurece; depois da revelação puxa para a cor do tipo
      c.globalAlpha = 1; c.fillStyle = css(entre(entre([43, 34, 80], [11, 8, 24], a), A.e, dep ? 0.3 * lim(x / 0.6) : 0)); c.fillRect(0, 0, W, H);
      const treme = quieto ? 0 : dep ? (g ? 3 : 2) * Math.max(0, 1 - x / 0.35) : t >= T2 ? (g ? 3 : 2) : n * n * (g ? 2.4 : 1.2);
      c.save(); if (treme > 0.3) c.translate(Math.round(Math.sin(t * 71) * treme), Math.round(Math.cos(t * 53) * treme));
      for (let i = 0; i < 26; i++) { c.globalAlpha = (0.25 + 0.25 * Math.sin(t * 2 + i * 1.7)) * (0.4 + 0.6 * a); c.fillStyle = i % 3 ? '#fff' : (i % 2 ? A : B).kl; c.fillRect(Math.floor(h(i, 11) * W), Math.floor(h(i, 12) * H), 1, 1); }   // poeira de luz ao fundo
      // ---- o halo e os raios girando, na cor do tipo (as duas, se for híbrido); na forma 3, uma segunda roda dourada gira ao contrário
      const en = dep ? 0.75 : t >= T2 ? 1 : t >= T1 ? 0.45 + 0.55 * n : 0.45 * j, pulso = (1 + 0.06 * Math.sin(t * 6)) * u * (g ? 1.2 : 1);
      disco(c, fx, cy, 88 * pulso, 88 * pulso, A.k, 0.1 * en); disco(c, fx, cy, 62 * pulso, 62 * pulso, B.k, 0.14 * en); disco(c, fx, cy, 40 * pulso, 40 * pulso, A.kl, 0.16 * en);
      const ar = dep ? (g ? 0.26 : 0.2) + 0.25 * Math.max(0, 1 - x / 0.5) : t >= T2 ? 0.5 : t >= T1 ? 0.08 + 0.22 * n : 0.08 * j, rot = t * 0.35 + n * n * 3.5 + p * 1.6;
      if (ar > 0) { raios(c, fx, cy, R, g ? 16 : 10, rot, g ? 0.2 : 0.3, A.k, B.k, ar); if (g) raios(c, fx, cy, R, 8, 0.4 - rot * 0.7, 0.09, '#ffe9a8', '#fff', ar * 0.8); }
      // ---- o foco de luz que vem de cima, a poça de luz, a sombra e o círculo no chão (dois, com marcas girando, na forma 3)
      c.globalAlpha = 0.07 * a; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(fx - 12 * u, 0); c.lineTo(fx + 12 * u, 0); c.lineTo(fx + 70 * u, pes + 6); c.lineTo(fx - 70 * u, pes + 6); c.fill(); c.globalAlpha = 1;
      disco(c, fx, pes + 2, 70 * u, 15 * u, A.kl, 0.16 * a); disco(c, fx, pes + 2, 46 * u, 9 * u, '#fff', 0.1 * a);
      const mc = dep ? 1 : lim(j + n);
      anel(c, fx, pes + 2, 58 * u * (0.6 + 0.4 * mc), A.k, 2, 0.75 * mc, 0.24);
      if (g) { anel(c, fx, pes + 2, 76 * u * (0.6 + 0.4 * mc), B.kl, 1, 0.6 * mc, 0.24); c.globalAlpha = mc; c.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const ang = i / 12 * 6.2832 + t * 0.8; c.fillRect(Math.round(fx + Math.cos(ang) * 67 * u) - 1, Math.round(pes + 2 + Math.sin(ang) * 67 * u * 0.24) - 1, 2, 2); } c.globalAlpha = 1; }
      disco(c, fx, pes + 1, (27 - Math.min(10, sobe * 0.5)) * u, 5 * u, '#000', 0.42);
      // ---- a coluna de luz (só na forma 3)
      const col = !g ? 0 : dep ? Math.max(0, 1 - x / 0.5) : t >= T2 ? 1 : n;
      if (col > 0) { const lw = (8 + 26 * col) * u * (1 + 0.12 * Math.sin(t * 17)); c.globalAlpha = 0.16 * col; c.fillStyle = A.k; c.fillRect(Math.round(fx - lw), 0, Math.round(lw * 2), pes + 3); c.globalAlpha = 0.2 * col; c.fillStyle = B.kl; c.fillRect(Math.round(fx - lw * 0.6), 0, Math.round(lw * 1.2), pes + 3); c.globalAlpha = 0.3 * col * col; c.fillStyle = '#fff'; c.fillRect(Math.round(fx - lw * 0.25), 0, Math.round(lw * 0.5), pes + 3); c.globalAlpha = 1; }
      // ---- os orbes que giram em volta (atrás e na frente da criatura); na forma 3 viram uma coroa que fica
      const nO = quieto ? 4 : g ? 8 : 5, aO = dep ? (g ? 1 : Math.max(0, 1 - x / 0.4)) : t >= T2 ? 1 : lim(n * 3), rO = (dep ? (g ? 54 : 34 + x * 130) : 64 - 30 * n) * u, gO = t * 1.2 + n * n * 6 + p * 2;
      const orbes = frente => { if (aO <= 0) return; for (let i = 0; i < nO; i++) { const ang = i / nO * 6.2832 + gO, s = Math.sin(ang); if ((s > 0) !== frente) continue; const ox = Math.round(fx + Math.cos(ang) * rO), oy = Math.round(cy + 6 * u + s * rO * 0.3); const O = tipos[i % tipos.length]; c.globalAlpha = aO; c.fillStyle = O.ke; c.fillRect(ox - 2, oy - 3, 5, 7); c.fillRect(ox - 3, oy - 2, 7, 5); c.fillStyle = O.k; c.fillRect(ox - 2, oy - 2, 5, 5); c.fillStyle = O.kl; c.fillRect(ox - 1, oy - 1, 2, 2); } c.globalAlpha = 1; };
      orbes(false);
      // ---- a energia do tipo juntando
      const fj = t < T2 ? lim((t - T0 * 0.6) / 0.5) : Math.max(0, 1 - p * 3); if (fj > 0) juntar(c, S, quieto ? 20 : g ? 84 : 54, fj, fx, cy, R * 0.56);
      // ---- a criatura
      if (kAura && aA > 0) aura(c, e.sp, est, e.shiny, q, fx, pes - sobe, ex, ey, kAura, aA, Math.max(1, Math.round(E)));
      criatura(c, e.sp, est, e.shiny, q, fx, pes - Math.round(sobe), ex, ey, tom);
      orbes(true);
      // ---- o clarão: anéis de choque, a estrela de luz e os estilhaços de energia; na forma 3, uma segunda leva de anéis na revelação
      if (t >= T2) {
        const ondas = (y, nA, dur) => { for (let i = 0; i < nA; i++) { const f = (y - i * 0.16) / dur; if (f > 0 && f < 1) anel(c, fx, cy, f * R * 0.75, i % 2 ? B.kl : i ? A.k : '#fff', Math.max(1, 5 * (1 - f)), 1 - f); } };
        ondas(t - T2, g ? 4 : 2, g ? 1 : 0.8); if (g && dep) ondas(x, 3, 0.9);
        const fl = Math.sin(lim((t - T2) / (CL + 0.3)) * Math.PI), len = fl * R * (g ? 0.5 : 0.3); if (fl > 0.02) { c.globalAlpha = 0.9 * fl; c.fillStyle = '#fff'; c.fillRect(Math.round(fx - len), cy - 1, Math.round(len * 2), 3); c.fillRect(fx - 1, Math.round(cy - len * 0.8), 3, Math.round(len * 1.6)); c.globalAlpha = 1; }
        if (dep && x < 1.4) { const nB = quieto ? 10 : g ? 44 : 26; for (let i = 0; i < nB; i++) { const ang = h(i, 5) * 6.2832, v = (50 + h(i, 6) * 110) * u, d = 1 - Math.exp(-x * 3.2); c.globalAlpha = lim(1.4 - x); grao(c, tipos[i % tipos.length], fx + Math.cos(ang) * v * d, cy + Math.sin(ang) * v * d * 0.8 + 50 * x * x, i, t); } c.globalAlpha = 1; }
      }
      // ---- depois da revelação: brilhos caindo pela tela toda; o prismático cintila em volta
      if (dep) {
        const nb = quieto ? 8 : g ? 30 : 16, fa = lim(x / 0.5);
        for (let i = 0; i < nb; i++) { const f = (t * (0.12 + h(i, 7) * 0.12) + h(i, 8)) % 1; c.globalAlpha = fa * (0.45 + 0.55 * Math.sin(f * 3.1416)); brilho(c, Math.round(h(i, 9) * W + Math.sin(t * 1.3 + i) * 5), Math.round(f * (H + 10)) - 5, Math.floor(t * 6 + i) % 3 === 0 ? 2 : 1, i % 3 === 0 ? '#fff' : i % 3 === 1 ? '#ffd24a' : tipos[i % tipos.length].kl); }
        if (e.shiny) for (let i = 0; i < 5; i++) { const v = t * 1.2 + i * 0.2, ciclo = Math.floor(v), f = v - ciclo; c.globalAlpha = Math.sin(f * 3.1416); brilho(c, Math.round(fx + (h(i + ciclo * 7, 13) - 0.5) * 80 * u), Math.round(cy + (h(i + ciclo * 7, 14) - 0.5) * 80 * u), f > 0.3 && f < 0.7 ? 2 : 1, '#fff'); }
        c.globalAlpha = 1;
      }
      c.restore();
      // ---- o branco por cima de tudo: sobe rápido, segura e cai; na forma 3 volta num segundo clarão quando as cores aparecem
      const cl = t < T2 ? 0 : !dep ? (p < 0.2 ? p / 0.2 : p < 0.4 ? 1 : 1 - (p - 0.4) / 0.6 * (g ? 0.75 : 1)) : g ? 0.85 * Math.max(0, 1 - x / 0.3) : 0;
      if (cl > 0) { c.globalAlpha = cl * (quieto ? 0.45 : 1); c.fillStyle = g ? '#fff6d8' : '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    };
    requestAnimationFrame(quadro);
  });
}
