// Jogar junto na tela (0.11.0): o botão Grupo, quem está comigo, a caçada, a Vigília e a Disputa do Farol. Quem decide é o servidor (server/grupo.js); aqui só se mostra e se pede.
import { J, $, faixa } from './jogo.js';
import { O, pede, chamarPergunta } from './online.js';
import { el, botao, retrato, elIcone, corDaVida } from './ui.js';
import { avisar } from './hud.js';
import { janela } from './lojas.js';
import { tocar } from './audio.js';
import { boneco, abrirPerfil } from './perfil.js';
import { iniciarDesafio, escolher } from './batalha/fluxo.js';
import { abrirPecas } from './mundo/galeria.js';
import { REGIOES, cidadeDe } from '../content/regioes.js';
import { GRUPO, CACADA, VIGILIA, DISPUTA, horasDe } from '../content/grupo.js';

export const JUNTO = { r: null, dif: 0 };   // dif: quanto o relógio do servidor está à frente do relógio deste aparelho
const guarda = r => { JUNTO.r = r; JUNTO.dif = r.agora - Date.now(); };
export const meuGrupo = () => (O.conta && JUNTO.r && JUNTO.r.grupo) || null;
export const doGrupo = id => { const G = meuGrupo(); return !!G && G.gente.some(p => p.id === id); };
export const colegas = () => { const G = meuGrupo(); return G ? G.gente.filter(p => p.on && p.id !== O.conta.id) : []; };
const dois = n => String(n).padStart(2, '0'), falta = ate => { const s = Math.max(0, Math.round((ate - Date.now() - JUNTO.dif) / 1000)); return `${Math.floor(s / 60)}:${dois(s % 60)}`; };
const tempo = ms => `${Math.floor(ms / 60000)}:${dois(Math.floor(ms / 1000) % 60)}`, naCidade = () => J.regiao && J.regiao.id === cidadeDe(J.jogador.mapa) && !J.jogador.sala;
let refaz = null;
export function chegouJunto(m) {
  guarda(m); chave = ''; if (refaz) refaz();
  if (m.dizer) { const diz = () => { if (J.modo === 'batalha') return setTimeout(diz, 700); if (!O.jogando) return; tocar('conquista', { vol: 0.7 }); faixa(...m.dizer); }; diz(); }
}
export const conviteDeGrupo = m => chamarPergunta(`${m.de.nome.split('#')[0]} chamou você para o grupo${m.quantos > 1 ? `, com ${m.quantos} pessoas` : ''}.`, 'Entrar', async () => { const r = await pede('grupo.responder', { de: m.de.id, aceitar: true }); if (r.ok) chegouJunto(r); else faixa('Grupo', r.motivo); }, () => pede('grupo.responder', { de: m.de.id, aceitar: false }));
export async function convidar(id, nome) { const r = await pede('grupo.convidar', { id }); avisar(r.ok ? `Convite enviado para ${nome.split('#')[0]}` : r.motivo, r.ok ? 'pessoas' : 'exclama', r.ok ? '#4cc356' : '#ffc93c'); }

// ---------- no mapa: o botão e quem está comigo ----------
let chave = '';
export function passoGrupo() {
  const b = $('#hGrupo'), cx = $('#hColegas'), liga = !!(O.conta && O.jogando && !O.portao && O.mundo && JUNTO.r) && J.jogador.time.length > 0 && !(J.mundo && J.mundo.galeria); b.hidden = !liga; cx.hidden = !liga || !colegas().length; if (!liga) return;
  const R = JUNTO.r, G = R.grupo, ev = R.vigilia.aberta || R.disputa.aberta, k = JSON.stringify([G && G.gente.map(p => [p.id, p.on, p.m, p.regiao]), G && G.cacada && G.cacada.feito, !!ev]); if (k === chave) return; chave = k;
  b.textContent = ''; b.classList.toggle('on', !!ev); b.append(elIcone('pessoas', '#ffc93c'), el('span', '', 'Grupo'), el('em', '', ev ? '!' : G ? String(G.gente.filter(p => p.on).length) : '+'));
  cx.textContent = ''; for (const p of colegas()) { const q = el('button'); q.type = 'button'; q.title = p.nome; const v = el('span', 'barra'), i = el('i'); i.style.width = (p.m ? p.m.q : 0) * 100 + '%'; i.className = corDaVida(p.m ? p.m.q : 0); v.append(i); if (p.m) q.append(retrato(p.m, 24)); const t = el('span', 't'); t.append(el('b', '', p.nome), v); q.append(t); q.onclick = () => abrirPerfil(p.id); cx.append(q); }
}
// ---------- o painel ----------
export async function abrirGrupo() {
  if (J.modo !== 'mundo' || !$('#painel').hidden) return; const r = await pede('grupo.ver'); if (!r.ok) return faixa('Grupo', r.motivo); guarda(r); if (J.modo !== 'mundo') return; J.modo = 'conversa'; tocar('clique');
  let rel = 0; const vai = await janela('Grupo', 'grupo', (c, b, fecha) => { const pinta = () => desenhar(c, b, fecha); refaz = pinta; pinta(); rel = setInterval(() => { for (const x of c.querySelectorAll('[data-ate]')) x.textContent = falta(+x.dataset.ate); }, 500); });
  clearInterval(rel); refaz = null; J.modo = 'mundo'; if (typeof vai === 'function') await vai();
}
const relogio = ate => { const x = el('em', 'gRel', falta(ate)); x.dataset.ate = ate; return x; };
function cartao(ic, cor, titulo, txt, { ate, barra, acao, trava, aberta } = {}) {
  const q = el('div', 'gEv' + (aberta ? ' on' : '')), t = el('span', 't'), l = el('span', 'l'); l.append(el('b', '', titulo)); if (ate) l.append(relogio(ate)); t.append(l, el('i', '', txt)); if (barra != null) { const v = el('span', 'barra ok'), i = el('i'); i.style.width = Math.min(1, barra) * 100 + '%'; v.append(i); t.append(v); }
  q.append(elIcone(ic, cor), t); if (acao) { const x = botao(acao[0], acao[1], aberta ? 'pri' : ''); x.disabled = !!trava; q.append(x); } return q;
}
function desenhar(c, b, fecha) {
  const R = JUNTO.r, G = R.grupo, eu = O.conta.id, lidero = G && G.lider === eu, manda = async (t, o) => { const r = await pede(t, o); if (r.ok) { guarda(r); chave = ''; } else avisar(r.motivo); if (refaz) refaz(); }; c.textContent = b.textContent = '';
  // quem está comigo: quatro lugares
  const L = el('div', 'gGente'), gente = G ? G.gente : [{ id: eu, nome: O.conta.apelido, aparencia: J.eu.visual, on: true, m: null }];
  for (let i = 0; i < GRUPO.max; i++) {
    const p = gente[i], q = botao('', p ? () => p.id !== eu && fecha(() => cuidar(p, lidero)) : () => fecha(chamarGente), 'gP' + (p ? p.on ? '' : ' fora' : ' vago')); if (!p) { q.append(el('span', 'mais', '+'), el('b', '', 'Convidar')); L.append(q); continue; }
    q.append(boneco(p.aparencia), el('b', '', p.id === eu ? 'Você' : p.nome), el('i', '', !p.on ? 'caiu' : p.chefe ? 'líder' : p.regiao ? (REGIOES.find(r => r.id === p.regiao) || {}).nome || '' : '')); L.append(q);
  }
  c.append(L);
  // a caçada, a Vigília e a Disputa
  const C = G && G.cacada, V = R.vigilia, D = R.disputa;
  c.append(C ? cartao('alvo', '#ff8a3d', C.nome, `${C.feito} de ${C.total} · suas: ${C.quem[eu] || 0}`, { ate: C.ate, barra: C.feito / C.total, aberta: true, acao: lidero ? ['Parar', () => manda('grupo.pararCacada')] : null })
    : cartao('alvo', '#ff8a3d', 'Caçada', R.cacadaFeita ? 'O prêmio de hoje já é seu' : `Em grupo · ${CACADA.premio.fragmento} fragmentos`, { acao: ['Caçar', () => fecha(escolherCacada)], trava: !lidero || colegas().length < CACADA.min - 1 }));
  c.append(cartao('i_sol', '#ffb52e', 'Vigília', V.aberta ? `Onda ${V.onda} de ${V.ondas} · ${V.gente} na sala` : `Às ${horasDe(VIGILIA)}` + (V.premio ? '' : ` · ${VIGILIA.premio.fragmento} fragmentos`), { ate: V.ate, barra: V.aberta ? (V.onda - 1 + V.feito / V.meta) / V.ondas : null, aberta: V.aberta, acao: V.aberta && J.jogador.sala !== 'vigilia' ? ['Entrar', () => fecha(entrarNaVigilia)] : null, trava: !naCidade() }));
  c.append(cartao('bandeira', '#e23d2f', 'Disputa do Farol', D.aberta ? D.dono ? `${D.dono.nome} segura o Farol` : 'O Farol está sem dono' : D.campeao ? `Últimos donos: ${D.campeao.nome}` : `Às ${horasDe(DISPUTA)} · grupo contra grupo`, { ate: D.ate, aberta: D.aberta, acao: D.aberta ? ['Desafiar', () => fecha(desafiar)] : null, trava: !naCidade() || !G || colegas().length < DISPUTA.min - 1 || (D.dono && D.dono.meu) }));
  if (D.aberta && D.placar.length) { const p = el('div', 'gPlacar'); for (const q of D.placar) { const s = el('span', q.meu ? 'eu' : ''); s.append(el('b', '', q.nome), el('i', '', tempo(q.ms))); p.append(s); } c.append(p); }
  if ((V.aberta || D.aberta) && !naCidade() && J.jogador.sala !== 'vigilia') c.append(el('p', 'nota', 'Volte à Cidade para participar.'));
  if (G) b.append(botao('Sair do grupo', () => fecha(sair))); b.append(botao('Fechar', () => fecha(), 'pri'));
}
async function sair() { J.modo = 'conversa'; const i = await escolher('Sair do grupo?', [{ txt: 'Sair' }]); J.modo = 'mundo'; if (i !== 0) return; const r = await pede('grupo.sair'); if (r.ok) chegouJunto(r); else avisar(r.motivo); }
async function cuidar(p, lidero) { J.modo = 'conversa'; const i = await escolher(p.nome, (lidero ? ['Ver o perfil', 'Tirar do grupo'] : ['Ver o perfil']).map(txt => ({ txt }))); J.modo = 'mundo'; if (i === 0) return abrirPerfil(p.id); if (i === 1) { const r = await pede('grupo.tirar', { id: p.id }); if (r.ok) chegouJunto(r); else avisar(r.motivo); } }
async function chamarGente() {
  const amigos = new Set(((O.amigos || {}).amigos || []).map(p => p.id)), l = (O.mundo ? O.mundo.membros : []).filter(p => p.id !== O.conta.id && O.mundo.presentes.includes(p.id) && !doGrupo(p.id)).sort((a, b) => amigos.has(b.id) - amigos.has(a.id) || a.nome.localeCompare(b.nome)).slice(0, 6);
  if (!l.length) return faixa('Grupo', 'Ninguém mais jogando agora'); J.modo = 'conversa';
  const i = await escolher('Convidar para o grupo', l.map(p => { const s = el('span', 'gLinha'); s.append(boneco(p.aparencia), el('b', '', p.nome.split('#')[0]), el('i', '', amigos.has(p.id) ? 'amigo' : '')); return { no: s }; })); J.modo = 'mundo'; if (i != null && l[i]) convidar(l[i].id, l[i].nome);
}
async function escolherCacada() {
  const o = await pede('grupo.opcoes'); if (!o.ok) return faixa('Caçada', o.motivo); J.modo = 'conversa';
  const i = await escolher(`Pegar ${o.total} em ${o.dura} minutos`, o.lista.map(r => ({ txt: `${r.nome} · Nv ${r.niveis[0]}–${r.niveis[1]}` }))); J.modo = 'mundo'; if (i == null || !o.lista[i]) return; const r = await pede('grupo.cacar', { regiao: o.lista[i].id }); if (!r.ok) faixa('Caçada', r.motivo);
}
async function entrarNaVigilia() { await abrirPecas(); return J.trocarSala('vigilia'); }
export const defenderChama = () => iniciarDesafio('lutarVigilia');
const desafiar = () => iniciarDesafio('desafiarFarol');
