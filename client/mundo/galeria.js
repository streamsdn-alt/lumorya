// As Galerias do Farol na tela (0.9.0): chão, peças, facho de luz, vigias, o Guardião e o botão do grupo.
// Quem decide o que acende, abre e paga é a Sessao; aqui se desenha o que ela contou e se pede.
import { J, $, faixa } from '../jogo.js';
import { el, elIcone } from '../ui.js';
import { tocar } from '../audio.js';
import { painel, iniciarDesafio } from '../batalha/fluxo.js';
import { desenharCriatura, porEspecial } from '../sprites/criaturas.js';
import { PECAS } from './galeria-dados.js';
import { CORREDORES, GALERIA, GUARDIAO, TAMANHO, salaN, ehGaleria } from '../../content/galeria.js';
import { facho } from '../../engine/galeria.js';
const T = 16, W = TAMANHO.w * T, H = TAMANHO.h * T, MEIO = TAMANHO.frente[0] * T, img = {}; let abrindo = null;

// ---------- as peças ----------
const nova = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export function abrirPecas() {
  return abrindo ||= Promise.all(Object.entries(PECAS).map(([n, [w, h, d]]) => new Promise(ok => { const im = new Image(); im.onload = () => { const cv = nova(w, h); cv.getContext('2d').drawImage(im, 0, 0); img[n] = cv; ok(); }; im.onerror = ok; im.src = 'data:image/webp;base64,' + d; }))).then(() => {
    // a chama dos braseiros sai da própria fogueira pintada; atrás da grade, o Guardião inteiro em tamanho pequeno
    if (img.fogueira) { const w = 26, h = 28, cv = nova(w, h), c = cv.getContext('2d'); c.drawImage(img.fogueira, -15, -11); const D = c.getImageData(0, 0, w, h), d = D.data; for (let i = 0; i < d.length; i += 4) if (d[i] < 195 || d[i] - d[i + 2] < 78 || (i >> 2) / w > 25 || d[i + 3] < 90) d[i + 3] = 0; c.putImageData(D, 0, 0); img.chama = cv; }
    if (img.guardiao1) { const s = img.guardiao1, h = 74, w = Math.round(s.width * h / s.height), cv = nova(w, h), c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(s, 0, 0, w, h); img.dorme = cv; }
    // as três poses do Guardião com os pés no mesmo ponto: o meio da tela, quatro pontos acima da borda
    const poses = [0, 1, 2].map(i => { const s = img['guardiao' + i]; if (!s) return null; const y0 = s.height - 12, d = s.getContext('2d').getImageData(0, y0, s.width, 12).data; let a = s.width, b = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 40) { const x = (k >> 2) % s.width; if (x < a) a = x; if (x > b) b = x; } const cv = nova(150, 130); cv.getContext('2d').drawImage(s, Math.round(75 - (a + b) / 2) - (i === 2 ? 7 : 0), 126 - s.height); return cv; });
    if (poses.every(Boolean)) { img.poses = poses; porEspecial(GUARDIAO, est => poses[est] || poses[0], { L: 92, A: 117, topo: 0 }); }
  });
}
export const pecaDaGaleria = n => img[n];
const poe = (c, n, x, pe, k = 0.5) => { const s = img[n]; if (s) c.drawImage(s, Math.round(x - s.width * k / 2), Math.round(pe - s.height * k), s.width * k, s.height * k); };

// ---------- o estado que a Sessao contou ----------
const E = { r: null, em: 0, pede: 0, nova: 0, claro: 0, sala: null, forca: 0 };
const feita = n => !!E.r && E.r.feitas >= n, S = () => CORREDORES[J.jogador.sala];
const resta = id => { const v = (E.r && E.r.cristais && E.r.cristais[id]) || 0; return v < 0 ? -1 : Math.max(0, v - (performance.now() - E.em)); };   // ms até o cristal apagar; -1 = não apaga
const aceso = p => p.facho ? feita(S().n) || facho(J.jogador.sala, chaves()).acerta === p.id : resta(p.id) !== 0;
const chaves = () => Object.fromEntries(Object.entries((E.r && E.r.voltas) || {}).map(([k, v]) => [J.jogador.sala + ':' + k, v]));
const vigia = id => !!E.r && (E.r.vigias || []).includes(id);
function receber(r) {
  if (!r || !r.ok || !ehGaleria(J.jogador.sala) || r.sala !== S().n || J.mundo.sala !== J.jogador.sala) return; const antes = E.sala === r.sala && E.r ? E.r.feitas : null; E.r = r; E.em = performance.now(); if (E.sala !== r.sala) { E.sala = r.sala; E.claro = r.feitas >= r.sala ? 1 : 0; }
  if (antes != null && antes < r.sala && r.feitas >= r.sala) { tocar('conquista', { fixo: true }); faixa(r.sala === 4 ? 'A grade subiu' : 'A porta abriu', r.sala === 4 ? 'Ele está acordando' : 'Siga em frente'); if (J.aoMudar) J.aoMudar(); }
  if (r.ganhou) { tocar('bau'); faixa('O Guardião se acalmou', `+${r.ganhou.fragmento} fragmentos`); if (J.aoMudar) J.aoMudar(); }
  montarSala(J.mundo); botaoDoGrupo();
}
const pedir = async (m, a = []) => { const r = await J.pedir(m, a); receber(r); return r; };
export function passoGaleria() {
  const m = J.mundo, dentro = !!(m && m.galeria); if (dentro || (m && (m.sala === 'laboratorio' || m.sala === 'vigilia'))) abrirPecas(); const b = $('#galGrupo'); if (!dentro) { E.r = null; E.sala = null; if (b) b.hidden = true; return; }
  if (b) b.hidden = J.modo === 'batalha' || !E.r; if (J.modo === 'troca' || m.sala !== J.jogador.sala) return; const agora = performance.now(), luta = J.modo === 'batalha'; if (E.esperando || agora < E.pede && (E.sala === m.galeria || agora < E.nova)) return;   // a tela pode demorar a trocar de sala (fim de luta): aí não se pergunta nada; e nunca mais de uma vez por segundo
  E.esperando = true; E.nova = agora + 1000; E.pede = agora + (!luta && E.r && (E.r.aberto || E.r.gente.length > 1) ? 1500 : 8000); J.ses.chamar('galeria', []).then(r => { E.esperando = false; J.sincronizar(r); receber(r); }, () => { E.esperando = false; });
}

// ---------- o que dá para usar e por onde se passa ----------
const VIZINHOS = [[0, 1], [-1, 0], [1, 0], [0, -1]];
function montarSala(m) {
  if (!m || !m.galeria) return; const g = S(), n = g.n, usos = [], livre = (x, y) => x > 0 && x < m.w - 1 && y > 2 && y < m.h - 1 && !m.solido[y * m.w + x];
  for (const v of g.vigias) m.solido[v.y * m.w + v.x] = vigia(v.id) ? 1 : 0;
  const emVolta = (x, y, o) => { for (const [a, b] of VIZINHOS) if (livre(x + a, y + b)) usos.push({ x: x + a, y: y + b, alvo: [x, y], acao: 'galeria', ...o, id: o.id + a + b, peca: o.id }); };
  for (const v of g.vigias) if (vigia(v.id)) emVolta(v.x, v.y, { id: v.id, faz: 'vigia', rotulo: 'Enfrentar' });
  if (!feita(n)) for (const p of g.pecas) { if (g.vigias.some(v => v.guarda === p.id && vigia(v.id))) continue; if (p.tipo === 'espelho') emVolta(p.x, p.y, { id: p.id, faz: 'peca', rotulo: 'Girar' }); else if (!p.facho) emVolta(p.x, p.y, { id: p.id, faz: 'peca', rotulo: 'Acender' }); }
  if (g.fogueira) emVolta(...g.fogueira, { id: 'fogo', faz: 'fogo', rotulo: 'Descansar' });
  if (n === 4 && !feita(4)) usos.push({ x: 6, y: 3, alvo: [5, 1, 3, 2], acao: 'galeria', id: 'grade', faz: 'peca', peca: 'grade', rotulo: 'Abrir a grade' });
  const calmo = !!(E.r && E.r.boss && E.r.boss.caiu);
  if (g.guardiao && E.r && !calmo) for (const dx of [-1, 0, 1]) usos.push({ x: 6 + dx, y: Math.floor(g.guardiao[1] - 0.5) + 1, alvo: [5, Math.floor(g.guardiao[1]) - 6, 3, 6], acao: 'galeria', id: 'boss' + dx, faz: 'boss', rotulo: 'Enfrentar' });
  if (g.guardiao && calmo) usos.push({ x: 6, y: 3, alvo: [5, 1, 3, 2], acao: 'galeria', id: 'sair', faz: 'sair', rotulo: 'Voltar ao Farol' });
  m.usos = usos; m.portas = n < 5 && feita(n) ? [{ id: 'frente', sala: salaN(n + 1), nome: 'Seguir', x: 6.5, y: 3 }] : [];
  m.pintar = pintarSala; const antes = J.perto && J.perto.id; if (J.perto && !usos.some(u => u.id === antes) && J.modo === 'mundo') J.perto = undefined;
}
export async function usarGaleria(u) {
  if (u.faz === 'peca') { const r = await pedir('mexerNaGaleria', [u.peca]); if (!r.ok) return faixa('Ainda não', r.motivo); if (!r.abriu) tocar(u.rotulo === 'Girar' ? 'porta' : 'protege'); return; }
  if (u.faz === 'vigia') { const f = await iniciarDesafio('enfrentarVigia', [u.peca]); if (f && f.tipo !== 'derrota') await pedir('galeria'); return; }
  if (u.faz === 'boss') { const f = await iniciarDesafio('enfrentarGuardiao'); if (f && f.tipo !== 'derrota') await pedir('galeria'); return; }
  if (u.faz === 'sair') return sair();
  if (u.faz === 'fogo') { const i = await painel('Fogueira', ['O caminho até aqui fica guardado até o dia virar.'], ['Descansar', 'Voltar ao Farol', 'Agora não']); if (i === 0) { const r = await J.pedir('curar', []); if (J.aoMudar) J.aoMudar(); faixa('Fogueira', r.ok ? 'Time descansado' : r.motivo); } else if (i === 1) sair(); }
}
const sair = () => { J.modo = 'mundo'; return J.trocarSala(null, ['sairSala', ['farol']]); };

// a porta dentro do Farol
export async function portaDasGalerias() {
  const r = await J.pedir('galeria', []); if (!r.ok) return faixa('Galerias', r.motivo);
  if (!r.aberta) return painel('Galerias do Farol', ['Portas antigas, sem luz lá embaixo.', 'Só respondem à Fagulha do Farol. Ela está com Heitor Vigia, na praça.']);
  const op = [['Entrar', []], ...(r.feitas >= 3 ? [['Ir para a fogueira', [null, true]]] : []), ...r.grupos.slice(0, 3).map(g => [`Entrar com ${g.nome} (${g.gente}/${GALERIA.gente})`, [g.dono]])];
  const i = await painel('Galerias do Farol', [r.feitas ? `Hoje você já acendeu ${r.feitas} de 5 salas.` : 'Cinco salas escuras e um Guardião. Leve um time de nível 30 ou mais.', r.premio ? 'O prêmio de hoje já é seu. Amanhã tem outro.' : `Prêmio do dia: ${GALERIA.premio.fragmento} fragmentos.`], [...op.map(o => o[0]), 'Agora não']);
  if (op[i]) { await abrirPecas(); J.modo = 'mundo'; await J.trocarSala('gal1', ['entrarGaleria', op[i][1]]); }
}
// quem está comigo, e se a porta aceita mais gente
function botaoDoGrupo() {
  let b = $('#galGrupo'); if (!b) { b = el('button', ''); b.id = 'galGrupo'; b.type = 'button'; b.onclick = grupo; $('#hDir').append(b); }
  const r = E.r, n = r.gente.length, chave = `${n}${r.aberto}`; if (b.dataset.k === chave) return; b.dataset.k = chave; b.textContent = ''; b.append(elIcone('pessoas', '#ffc93c'), el('span', '', 'Grupo'), el('em', '', String(n))); b.classList.toggle('on', r.aberto);
}
async function grupo() {
  if (J.modo !== 'mundo' || !E.r) return; J.modo = 'conversa'; const r = E.r, nomes = r.gente.map(g => `${g.eu ? 'Você' : g.nome}: ${(CORREDORES[salaN(g.sala)] || {}).nome || 'chegando'}`);
  const i = await painel('Grupo', [...nomes, r.dono ? r.aberto ? 'Quem estiver no Farol pode entrar com você.' : 'Ninguém entra sem você abrir.' : 'O grupo é de quem abriu a porta.'], r.dono ? [r.aberto ? 'Fechar o grupo' : 'Abrir para amigos', 'Voltar'] : ['Voltar']);
  if (r.dono && i === 0) await pedir('abrirGrupo', [!r.aberto]); if (J.modo === 'conversa') J.modo = 'mundo';
}

// ---------- o desenho ----------
const FUNDOS = new Map();
function fundo(id) {   // piso, parede e sombras de uma sala, montados uma vez (dois pontos por pixel)
  if (FUNDOS.has(id)) return FUNDOS.get(id); if (!img.piso) return null; const cv = nova(W * 2, H * 2), c = cv.getContext('2d'), g = CORREDORES[id]; c.scale(2, 2); c.imageSmoothingEnabled = false; const tex = (n, x, y, w = 48, h = 48) => c.drawImage(img[n], 0, 0, w * 2, h * 2, x, y, w, h);
  c.fillStyle = '#191a34'; c.fillRect(0, 0, W, H);
  for (let y = 48; y < H - 16; y += 48) for (let x = 8; x < W - 8; x += 48) tex(x === 56 + 0 || x === 104 ? 'piso' : 'piso', x, y, Math.min(48, W - 8 - x), Math.min(48, H - 16 - y));
  for (let y = 48; y < H - 16; y += 48) tex('piso_ouro', MEIO - 24, y, 48, Math.min(48, H - 16 - y));   // a linha dourada leva da entrada à porta
  for (let x = 8; x < W - 8; x += 48) tex('parede', x, 0, Math.min(48, W - 8 - x), 48); if (g.n !== 5) for (const x of [8, W - 56]) tex('parede_nicho', x, 0);
  let q = c.createLinearGradient(0, 48, 0, 62); q.addColorStop(0, 'rgba(8,8,26,.62)'); q.addColorStop(1, 'rgba(8,8,26,0)'); c.fillStyle = q; c.fillRect(8, 48, W - 16, 14);   // a sombra da parede no chão
  for (const [x, w] of [[0, 8], [W - 8, 8]]) { c.fillStyle = '#23264a'; c.fillRect(x, 0, w, H); c.fillStyle = '#4a5594'; c.fillRect(x ? x : 7, 0, 1, H - 9); q = c.createLinearGradient(x ? W - 8 : 8, 0, x ? W - 20 : 20, 0); q.addColorStop(0, 'rgba(8,8,26,.5)'); q.addColorStop(1, 'rgba(8,8,26,0)'); c.fillStyle = q; c.fillRect(x ? W - 20 : 8, 48, 12, H - 64); }
  c.fillStyle = '#23264a'; c.fillRect(0, H - 16, W, 16); c.fillStyle = '#4a5594'; c.fillRect(7, H - 16, W - 14, 1); c.fillStyle = '#0d0c1e'; c.fillRect(MEIO - 11, H - 16, 22, 16); for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(120,132,176,${0.5 - i * 0.12})`; c.fillRect(MEIO - 10, H - 16 + i * 4, 20, 3); }   // os degraus por onde se volta
  if (g.guardiao) { const s = img.sol; c.globalAlpha = 0.9; c.drawImage(s, MEIO - 38, g.guardiao[1] * T - 40, 77, 75); c.globalAlpha = 1; }
  FUNDOS.set(id, cv); return cv;
}
// no 2.5D a parede do fundo sai do mesmo desenho e fica em pé: a tela dela e quanto de luz a sala já tem (client/tres/pecas.js)
function paredeEmPe() {
  const id = J.jogador.sala, f = ehGaleria(id) && fundo(id); if (!f) return null; const cv = nova((W - 16) * 2, 96); cv.getContext('2d').drawImage(f, 16, 0, cv.width, 96, 0, 0, cv.width, 96); return { cv, altura: 3, x0: 0.5, x1: W / T - 0.5, luz: () => 0.66 + 0.34 * E.claro };
}
function pintarSala(c, ox, oy) {
  const id = J.jogador.sala, f = ehGaleria(id) && fundo(id); if (!f) return; c.drawImage(f, ox, oy, W, H); const n = CORREDORES[id].n, alvo = feita(n) || n >= 4 ? 1 : 0; E.claro += (alvo - E.claro) * 0.04;
  c.fillStyle = `rgba(10,9,34,${(0.4 - 0.3 * E.claro).toFixed(3)})`; c.fillRect(ox, oy, W, H);   // a sala clareia quando fica resolvida
}
const brilho = (c, x, y, r, cor, a) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${cor},${a.toFixed(3)})`); g.addColorStop(1, `rgba(${cor},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
const OURO = '255,206,120';
function porta(c, x, y, n, t) {
  const pe = y + 48, aberta = n < 5 ? feita(n) : !!(E.r && E.r.boss && E.r.boss.caiu), X = x + MEIO;
  if (n !== 4) { poe(c, aberta ? 'porta_aberta' : 'porta', X, pe); if (aberta) brilho(c, X, pe - 16, 24, OURO, 0.16 + 0.05 * Math.sin(t * 2)); return; }
  // a grade da fogueira: atrás dela, o Guardião dorme em pé, no escuro
  const s = img.grade, w = 50, h = 46; if (!s) return; c.fillStyle = '#0c0b1d'; c.fillRect(X - 22, pe - 42, 44, 42);
  if (!aberta && img.dorme) { c.save(); c.beginPath(); c.rect(X - 20, pe - 39, 40, 39); c.clip(); c.drawImage(img.dorme, Math.round(X - img.dorme.width / 4), pe - 37 + Math.round(Math.sin(t * 1.3) * 0.7), img.dorme.width / 2, 37); c.fillStyle = 'rgba(12,11,40,.2)'; c.fillRect(X - 20, pe - 39, 40, 39); c.restore(); c.fillStyle = '#cdd6ff'; c.font = 'bold 7px sans-serif'; c.textAlign = 'left'; const k = Math.floor(t * 1.2) % 3; c.fillText('z', X - 17 + k * 2, pe - 22 - k * 4); }
  E.sobe = Math.min(1, Math.max(0, (E.sobe || 0) + (aberta ? 0.03 : -1))); const sobe = Math.round(E.sobe * 30);
  c.save(); c.beginPath(); c.rect(X - 20, pe - 40, 40, 41); c.clip(); c.drawImage(s, 12, 12, 78, 80, X - 19.5, pe - 40 - sobe, 39, 40); c.restore();   // as barras sobem
  c.drawImage(s, 0, 0, 101, 13, X - 25, pe - h, w, 6.5); c.drawImage(s, 0, 12, 14, 80, X - 25, pe - 40, 7, 40); c.drawImage(s, 87, 12, 14, 80, X + 18, pe - 40, 7, 40);
}
export function entidadesDaGaleria(t) {
  const m = J.mundo; if (!m || !m.galeria || !img.piso) return []; if (!m.pintar) m.pintar = pintarSala; m.fundo3 ||= paredeEmPe; const id = J.jogador.sala, g = CORREDORES[id]; if (!g) return []; const out = [], por = (y, desenha) => out.push({ y, desenha }), claro = E.claro, pulsa = 0.5 + 0.5 * Math.sin(t * 2.4);
  por(49, (c, ox, oy) => { porta(c, ox, oy, g.n, t); if (g.n !== 5 && claro > 0.05) for (const x of [32, W - 32]) brilho(c, ox + x, oy + 30, 26, OURO, 0.34 * claro); });
  const sombra = (c, x, y, r) => { c.fillStyle = 'rgba(8,8,26,.4)'; c.beginPath(); c.ellipse(x, y, r, r * 0.34, 0, 0, 7); c.fill(); };
  for (const [n, x, y] of g.enfeites) por((y + 1) * T - 2, (c, ox, oy) => { const X = ox + x * T + 8, Y = oy + (y + 1) * T; if (n !== 'entulho') sombra(c, X, Y - 2, 12); poe(c, n, X, Y); if (n === 'braseiro') { const k = 0.8 + 0.2 * Math.sin(t * 9 + x); if (img.chama) { const q = Math.floor(t * 7 + x), al = 14 + (q % 3 === 1 ? 1 : 0); c.save(); c.translate(X, Y - 27); if (q & 1) c.scale(-1, 1); c.drawImage(img.chama, -6.5, -al, 13, al); c.restore(); } brilho(c, X, Y - 32, 34, '255,160,70', 0.42 * k); } });
  if (g.fogueira) { const [x, y] = g.fogueira; por((y + 1) * T - 3, (c, ox, oy) => { const X = ox + x * T + 8, Y = oy + (y + 1) * T + 2; poe(c, 'fogueira', X, Y); for (let i = 0; i < 4; i++) { const f = (t * 0.8 + i / 4) % 1; c.fillStyle = `rgba(255,190,90,${(1 - f).toFixed(2)})`; c.fillRect(Math.round(X + Math.sin(t * 3 + i * 2) * 5), Math.round(Y - 14 - f * 22), 1, 1); } brilho(c, X, Y - 10, 74 + pulsa * 5, '255,150,70', 0.4); }); }
  // o facho: sai da lanterna da parede do lado, vira nos espelhos e morre onde bate
  if (g.fonte) {
    const F = facho(id, feita(g.n) ? CERTO[id] ||= certo(id) : chaves()), P = F.pontos.map(([x, y]) => [x * T + 8, y * T - 4]);
    por((g.fonte.y + 1) * T - 2, (c, ox, oy) => { const X = ox + g.fonte.x * T + 8, Y = oy + (g.fonte.y + 1) * T; sombra(c, X, Y - 2, 11); poe(c, 'braseiro', X, Y); c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(X, Y - 31, 4 + pulsa, 0, 7); c.fill(); brilho(c, X, Y - 31, 30, OURO, 0.6); });
    por(1e7, (c, ox, oy) => { c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; for (const [w, a] of [[9, 0.1], [5, 0.2], [2, 0.75]]) { c.strokeStyle = `rgba(255,220,140,${(a * (0.85 + 0.15 * pulsa)).toFixed(3)})`; c.lineWidth = w; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(ox + x, oy + y) : c.moveTo(ox + x, oy + y - 10)); c.stroke(); } c.restore(); const [x, y] = P[P.length - 1]; brilho(c, ox + x, oy + y, 14, OURO, 0.5); });
  }
  for (const p of g.pecas) por((p.y + 1) * T - 2, (c, ox, oy) => {
    const X = ox + p.x * T + 8, Y = oy + (p.y + 1) * T; sombra(c, X, Y - 2, 10);
    if (p.tipo === 'espelho') { const v = feita(g.n) && g.fonte ? ((CERTO[id] ||= certo(id))[id + ':' + p.id] || 0) : (chaves()[id + ':' + p.id] || 0); poe(c, (p.v + v) & 1 ? 'espelho_e' : 'espelho_d', X, Y); return; }
    const on = feita(g.n) || aceso(p), ms = resta(p.id); poe(c, on ? 'cristal_aceso' : 'cristal', X, Y); if (!on) { if (!p.facho && !g.vigias.some(v => v.guarda === p.id && vigia(v.id))) { c.strokeStyle = `rgba(255,226,150,${(0.25 + 0.35 * pulsa).toFixed(2)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(X, Y - 3, 13 + pulsa * 2, 5 + pulsa, 0, 0, 7); c.stroke(); } return; }
    const k = p.dura && !feita(g.n) ? Math.min(1, ms / (p.dura * 1000)) : 1, pisca = k < 0.35 ? 0.6 + 0.4 * Math.sin(t * 18) : 1; brilho(c, X, Y - 18, 26 + 22 * k, OURO, (0.3 + 0.35 * k) * pisca);
    if (p.dura && !feita(g.n)) { c.lineWidth = 3; c.strokeStyle = 'rgba(12,10,30,.75)'; c.beginPath(); c.arc(X, Y - 40, 6, 0, 7); c.stroke(); c.strokeStyle = k < 0.35 ? '#ff7a4a' : '#ffd86a'; c.beginPath(); c.arc(X, Y - 40, 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); c.stroke(); }   // quanto falta para apagar
  });
  for (const v of g.vigias) if (vigia(v.id)) por((v.y + 1) * T - 1, (c, ox, oy) => { const X = v.x * T + 8, Y = (v.y + 1) * T - 3, face = J.eu.x < X ? -1 : 1; sombra(c, ox + X, oy + Y, 13); desenharCriatura(c, { sp: v.sp, est: v.est, shiny: false, id: 'vigia' + v.id }, ox + X, oy + Y, t, 0.5, face); });
  if (g.guardiao && img.poses) { const [x, y] = g.guardiao, calmo = !!(E.r && E.r.boss && E.r.boss.caiu); por(y * T, (c, ox, oy) => { const X = Math.round(ox + x * T), Y = Math.round(oy + y * T), resp = Math.round(Math.sin(t * 1.6) * 0.8), s = img.poses[calmo ? 0 : 0]; sombra(c, X, Y - 1, 34); c.drawImage(s, X - 75, Y - 126 - resp, 150, 130 + resp); brilho(c, X - 7, Y - 74, 26 + pulsa * 4, OURO, calmo ? 0.3 : 0.55); }); }
  return out;
}
// com a sala resolvida, os espelhos aparecem como ficaram: na posição que acende o cristal
const CERTO = {};
function certo(id) { const e = CORREDORES[id].pecas.filter(p => p.tipo === 'espelho'); for (let k = 0; k < 1 << e.length; k++) { const v = Object.fromEntries(e.map((p, i) => [id + ':' + p.id, (k >> i) & 1])); if (facho(id, v).acerta) return v; } return {}; }
