// Perfil (1.19): o cartão de cada pessoa. O meu fica no menu; o dos outros abre com um toque na pessoa, no mapa ou na lista de amigos.
// Os números vêm prontos de engine/perfil.js (no online, do servidor): aqui é só tela, a imagem para compartilhar e os ajustes.
import { verLoja } from './tenda.js';
import { cartaoBicho } from './previa.js';
import { J, $ } from './jogo.js';
import { O, pede } from './online.js';
import { el, botao, retrato, elIcone } from './ui.js';
import { avisar } from './hud.js';
import { janela } from './lojas.js';
import { doGrupo, convidar } from './grupo.js';
import { folhaPessoa, pose, visualTreinador, quadroParado, PW, PH, Q } from './sprites/pessoas.js';
import { spriteDe } from './sprites/criaturas.js';
import { FAGULHAS } from '../content/desafios.js';
import { ELEMENTOS } from '../content/regras.js';
import { nomeCompleto } from './companheiro.js';

const tempoTxt = s => (s < 3600 ? `${Math.max(1, Math.round(s / 60))} min` : `${Math.floor(s / 3600)} h`), chao = m => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0).replace('.', ',')} km`);
const numeros = (p, tempo) => [['livro', '#3f9cf0', `${p.especies}/${p.totalEspecies}`, 'Espécies'], ['caixa', '#d9a05a', p.capturas, 'Capturas'], ['alvo', '#e23d2f', p.taxa == null ? '–' : p.taxa + '%', 'Acerto'],
  ['brilho', '#ffc93c', p.shinies, 'Prismáticos'], ['trofeu', '#ffb52e', p.lendarios, 'Lendários'], ['espada', '#e23d2f', p.vitorias, 'Vitórias'], ['garra', '#b06cf0', p.bosses, 'Chefes'], ['punho', '#ff8a3d', p.duelos, 'Duelos'],
  ['bandeira', '#22b8a6', `${(p.fagulhas || []).length}/${Object.keys(FAGULHAS).length}`, 'Fagulhas'], ['globo', '#7fc46a', chao(p.metros), 'Andou'], ['relogio', '#8a7f99', tempoTxt(tempo), 'Jogando'], ['estrela', '#ffc93c', p.conquistas, 'Conquistas']];
export function boneco(visual, cls = '') { const cv = Object.assign(el('canvas', 'bon ' + cls), { width: PW, height: PH }), x = cv.getContext('2d'), pinta = () => { const q = quadroParado(performance.now() / 1000, 0, false); x.clearRect(0, 0, PW, PH); x.drawImage(pose(folhaPessoa(visualTreinador(visual)), q, 0), q * PW, 0, PW, PH, 0, 0, PW, PH); }; pinta(); const r = setInterval(() => { if (!cv.isConnected) return clearInterval(r); pinta(); }, 180); return cv; }
function cartao(c, { nome, visual, p, tempo, aoTocar }) {
  const topo = el('div', 'pfTopo'), t = el('div'); t.append(el('b', '', nome.split('#')[0]), el('i', '', (p.campeao ? '★ ' : '') + p.titulo)); if (nome.includes('#')) t.append(el('span', '', nome)); topo.append(boneco(visual), t); c.append(topo);
  const lum = el('div', 'pfLum'); lum.append(elIcone('i_lumbra' + (p.lumbra >= 10 ? '10' : p.lumbra >= 5 ? '5' : ''), '#ffd23e'), el('b', '', `Lumeiro ${p.lumeiro || 1}`), el('span', '', `Lumbra +${p.lumbra || 0}`)); for (const k in FAGULHAS) { const s = el('i', 'fag' + ((p.fagulhas || []).includes(k) ? ' on' : '')); s.style.setProperty('--luz', (ELEMENTOS[k] || { cor: '#fff4d0' }).cor); s.title = FAGULHAS[k]; lum.append(s); } c.append(lum);
  const v = el('div', 'pfVit'); for (let i = 0; i < 3; i++) { const m = p.vitrine[i], q = aoTocar ? botao('', () => aoTocar(i), 'fm') : el('div', 'fm'); if (m) q.append(retrato(m, 64, { anima: true }), el('b', '', m.nome + (m.shiny ? ' ✦' : '')), el('span', '', 'Nv ' + m.lv)); else q.append(el('span', 'q', aoTocar ? '+' : ''), el('b', '', aoTocar ? 'Escolher' : 'Vago')); v.append(q); } c.append(v);
  const g = el('div', 'pfNum'); for (const [ic, cor, n, txt] of numeros(p, tempo)) { const s = el('span'); s.append(elIcone(ic, cor), el('b', '', String(n)), el('i', '', txt)); g.append(s); } c.append(g);
}
// ---------- o meu ----------
let meu = null;
export function desenharPerfil(L, D, refazer) {
  const visto = meu, j = J.jogador; L.append(el('p', 'nota', visto ? '' : 'Carregando...'));
  const ler = async () => { const r = await J.pedir('perfil', []); if (!r.ok) return; const k = JSON.stringify([r.perfil, r.ajustes, r.titulos]); const novo = !meu || meu.k !== k || meu.j !== J.ses; meu = { k, j: J.ses, ...r }; if (novo && !$('#menu').hidden && $('#menu').dataset.sub === 'perfil') refazer(); };
  ler(); if (!visto || visto.j !== J.ses) return; L.textContent = '';
  const nome = O.conta ? O.conta.nome : 'Lumeiro', tempo = J.tempoJogo || 0, dados = { nome, visual: J.eu.visual, p: visto.perfil, tempo }, ajusta = async o => { const r = await J.pedir('ajustarPerfil', [o]); if (J.aoMudar) J.aoMudar(); if (!r.ok) avisar(r.motivo); meu = r.ok ? { k: '', j: J.ses, ...r } : meu; refazer(); };
  cartao(L, { ...dados, aoTocar: async i => { const m = await escolherBicho('Mostrar no perfil', { tirar: !!visto.perfil.vitrine[i] }); if (m === undefined) return; const v = visto.perfil.vitrine.map(x => x.id); if (m === null) v.splice(i, 1); else v[Math.min(i, v.length)] = m.id; ajusta({ vitrine: v }); } });
  const ops = el('div', 'ops'); ops.append(botao('Personagem', () => J.abrirPersonagem(), 'pri'), botao('Compartilhar', () => compartilhar(dados))); D.append(ops);
  D.append(el('h4', '', 'Título')); const ts = el('div', 'chaves pfTit'), atual = visto.perfil.titulo; for (const [k, t] of visto.titulos) { const b = botao(t, () => ajusta({ titulo: k }), t === atual ? 'on' : ''); ts.append(b); } D.append(ts);
  if (O.conta) { const l = el('label', 'campo'), cb = Object.assign(el('input'), { type: 'checkbox', checked: !!visto.ajustes.soAmigos }); cb.onchange = () => ajusta({ soAmigos: cb.checked }); l.append(cb, el('span', '', 'Só amigos veem meu perfil')); D.append(l); }
}
// ---------- escolher uma criatura (vitrine e troca): undefined = voltou · null = tirar ----------
export function escolherBicho(titulo, { tirar, trava } = {}) {
  const antes = J.modo, j = J.jogador, todos = [...j.time, ...j.armazem].sort((a, b) => b.lv - a.lv);
  return janela(titulo, 'bichos', (c, b, fecha) => {
    const g = el('div', 'grade'); for (const m of todos) { const fora = trava && trava(m), x = cartaoBicho(m, () => fecha(m), { fora }); g.append(x); } c.append(g);
    if (tirar) b.append(botao('Tirar daqui', () => fecha(null))); b.append(botao('Voltar', () => fecha(undefined), 'pri'));
  }).then(v => { J.modo = antes; return v; });
}
// ---------- o de outra pessoa ----------
export async function abrirPerfil(id, modo = 'conversa') {
  const antes = J.modo; J.modo = modo; const r = await pede('perfil', { id }); if (!r.ok) { avisar(r.motivo); J.modo = antes; return; }
  const p = r.pessoa, on = O.mundo && O.mundo.presentes.includes(p.id), faz = async (fecha, t, msg, ic) => { fecha(); const q = await pede(t, { id: p.id }); avisar(q.ok ? msg : q.motivo, q.ok ? ic : 'exclama', q.ok ? '#4cc356' : '#ffc93c'); };
  const vai = await janela('Perfil', 'perfil', (c, b, fecha) => {
    if (r.fechado) { const t = el('div', 'pfTopo'), d = el('div'); d.append(el('b', '', p.nome.split('#')[0]), el('span', '', 'Só os amigos veem o perfil.')); t.append(boneco(p.aparencia), d); c.append(t); }
    else cartao(c, { nome: p.nome, visual: p.aparencia, p: r.perfil, tempo: r.tempo });
    const o = el('div', 'ops'); if (!r.eu && on) o.append(botao('Duelar', () => faz(fecha, 'pvp.convidar', 'Desafio enviado', 'espada'), 'pri'), botao('Trocar', () => faz(fecha, 'troca.convidar', 'Convite de troca enviado', 'troca')));
    if (!r.eu && on && !doGrupo(p.id)) o.append(botao('+ Grupo', () => { fecha(); convidar(p.id, p.nome); }));
    if (!r.eu && !r.amigo && !r.pedido) o.append(botao('+ Amigo', () => faz(fecha, 'amigo.pedir', 'Pedido de amizade enviado', 'pessoas'))); if (r.amigo && on && J.jogador.sala === 'casa') o.append(botao('Convidar', () => faz(fecha, 'visita.convidar', 'Convite enviado', 'casa')));
    if (r.loja) o.append(botao(`Loja · ${r.loja}`, () => fecha('loja')));
    if (o.children.length) b.append(o); b.append(botao('Fechar', () => fecha()));
  });
  J.modo = antes; if (vai === 'loja') await verLoja(id, true);
}
// ---------- a imagem para compartilhar ----------
function imagemDoPerfil({ nome, visual, p, tempo }) {
  const W = 540, H = 760, cv = Object.assign(el('canvas'), { width: W, height: H }), c = cv.getContext('2d'), caixa = (x, y, w, h, cor) => { c.fillStyle = '#1b1430'; c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill(); c.fillStyle = cor; c.beginPath(); c.roundRect(x + 5, y + 5, w - 10, h - 10, 13); c.fill(); };
  const txt = (s, x, y, tam, cor = '#1b1430', al = 'left', max) => { c.font = `900 ${tam}px "Trebuchet MS","Segoe UI",sans-serif`; c.fillStyle = cor; c.textAlign = al; c.fillText(s, x, y, max); };
  c.fillStyle = '#d9a866'; c.fillRect(0, 0, W, H); c.imageSmoothingEnabled = false; caixa(20, 20, 500, 720, '#fff4dc'); caixa(40, 40, 180, 216, '#bfe3f2'); c.fillStyle = '#a9d68a'; c.fillRect(45, 200, 170, 51); c.drawImage(pose(folhaPessoa(visualTreinador(visual)), Q.PARADO, 0), Q.PARADO * PW, 0, PW, PH, 58, 52, 144, 192);
  txt('LUMORYA', 240, 78, 26, '#e23d2f'); txt(nome.split('#')[0], 240, 130, 40, '#1b1430', 'left', 265); txt(p.titulo, 240, 168, 22, '#5d4c58', 'left', 265); if (p.campeao) txt('★ Campeão', 240, 204, 22, '#c98a00');
  for (let i = 0; i < 3; i++) { const x = 40 + i * 156, m = p.vitrine[i]; caixa(x, 276, 148, 170, '#ffffff'); if (m) { const s = spriteDe({ sp: m.sp, est: m.est, shiny: m.shiny }, 0), z = 128 / Math.max(s.width, s.height); c.drawImage(s, x + 10, 282, s.width * z, s.height * z); txt(m.nome + (m.shiny ? ' ✦' : ''), x + 74, 426, 17, '#1b1430', 'center', 134); } else txt('?', x + 74, 380, 52, '#cdbf9f', 'center'); }
  numeros(p, tempo).forEach(([, cor, n, t], i) => { const x = 40 + (i % 3) * 156, y = 462 + Math.floor(i / 3) * 66; caixa(x, y, 148, 60, '#fffaf0'); c.fillStyle = cor; c.fillRect(x + 5, y + 14, 6, 32); txt(String(n), x + 80, y + 32, 22, '#1b1430', 'center', 120); txt(t, x + 80, y + 50, 13, '#5d4c58', 'center'); }); return cv;
}
async function compartilhar(dados) {
  const cv = imagemDoPerfil(dados), blob = await new Promise(r => cv.toBlob(r, 'image/png')), arq = new File([blob], 'perfil-lumorya.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [arq] })) { try { await navigator.share({ files: [arq], title: 'Lumorya' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const u = URL.createObjectURL(blob), a = Object.assign(el('a'), { href: u, download: arq.name }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); avisar('Imagem do perfil salva', 'certo', '#4cc356');
}
export { imagemDoPerfil };
