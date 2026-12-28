// HUD do mapa (1.12): vida do líder, região, objetivo, atalhos de time e mochila, minimapa, avisos, zoom e ajustes do controle.
// Tudo o que é opcional pode ser escondido em Opções > Jogo > Mapa. Nada aqui muda progresso: só mostra o que a Sessao já decidiu.
import { minhaLoja } from './tenda.js';
import { J, $ } from './jogo.js';
import { passoRua } from './rua.js';
import { O, config, salvarConfig } from './online.js';
import { abrirMenu, fecharMenu } from './menu.js';
import { atributos, forma } from '../engine/criatura.js';
import { REGIOES } from '../content/regioes.js';
import { MISSAO, PRINCIPAL, principalAtual } from '../content/missoes.js';
import { objetivoDoTutorial } from './tutorial.js';
import { objetivoDoComeco, passoComeco } from './comeco.js';
import { imagemDaIlha, marcas } from './mapa.js';
import { retrato, corDaVida, elIcone, el } from './ui.js';
import { abrirCompanheiro, nomeProprio } from './companheiro.js';
import { painel, escolher } from './batalha/fluxo.js';
import { prismasNoMapa } from './mundo/pontos.js';
import { missoesAtivas, irParaMissao } from './diario.js';
import { horaDoJogo, periodoDe } from '../engine/jogador.js';
import { PERIODOS, XP, tetoDe } from '../content/regras.js';
import { ENCONTROS, andaAgora } from '../content/encontros.js';
import { ESPECIES } from '../content/especies.js';
import { CICLO } from '../content/segredos.js';
import { tocar } from './audio.js';
import { iniciarChat, passoChat, abrirChat } from './chat.js';
import { passoCasa } from './casa.js';
import { passoGrupo, abrirGrupo, colegas } from './grupo.js';

export const ZOOMS = [0.75, 1, 1.25, 1.5];
// preferências deste aparelho (com os padrões): tudo começa ligado, inclusive o minimapa no celular (na 1.12 ele nascia desligado em tela pequena e ninguém o achava)
export function prefs() {
  const c = config(), h = c.hud || {};
  return { mini: h.mini !== false, obj: h.obj !== false, lider: h.lider !== false, rapidos: h.rapidos !== false, relogio: h.relogio !== false, chat: h.chat !== false,
    zoom: ZOOMS.includes(c.zoom) ? c.zoom : 1, joyTam: Math.max(80, Math.min(160, c.joyTam || 112)), joyDir: !!c.joyDir, joyOp: Math.max(0.25, Math.min(1, c.joyOp ?? 0.75)) };
}
export function guardarPrefs(mud) { const c = config(); if (mud.hud) mud = { ...mud, hud: { ...(c.hud || {}), ...mud.hud } }; salvarConfig({ ...c, ...mud }); aplicarPrefs(); }
let P = null;
export function aplicarPrefs() {
  P = prefs(); const h = $('#hud'), app = $('#app');
  h.style.setProperty('--joy', P.joyTam + 'px'); h.style.setProperty('--joyop', P.joyOp); app.classList.toggle('joydir', P.joyDir);
  $('#hRapidos').hidden = !P.rapidos; if (J.zoom !== P.zoom) { J.zoom = P.zoom; if (J.ajustar) J.ajustar(); }
  chaveLider = chaveEquipe = ''; atualizarHud();
}
export function mudarZoom(d) {
  const i = ZOOMS.indexOf(prefs().zoom), n = Math.max(0, Math.min(ZOOMS.length - 1, i + d)); if (n === i) return;
  guardarPrefs({ zoom: ZOOMS[n] }); avisar(`Zoom ${Math.round(ZOOMS[n] * 100)}%`, 'zoom');
}
// ---------- avisos curtos (somem sozinhos) ----------
export function avisar(txt, icone = 'exclama', cor = '#ffc93c') {
  const cx = $('#hAvisos'); if (!cx) return; const a = el('div', 'aviso-h'); a.append(elIcone(icone, cor), el('span', '', txt)); cx.append(a);
  while (cx.children.length > 3) cx.firstChild.remove();
  setTimeout(() => { a.classList.add('some'); setTimeout(() => a.remove(), 320); }, 3400);
}
// ---------- objetivo ----------
// A visita guiada vem primeiro; depois a missão que o jogador escolheu acompanhar; sem escolha, a missão principal de agora.
export function objetivoAtual() {
  const j = J.jogador, tut = objetivoDoTutorial(); if (tut) return { titulo: 'Visita guiada', txt: tut }; const com = objetivoDoComeco(); if (com) return { titulo: 'Primeiros passos', txt: com };
  const id = j.missoes && j.missoes.segue, sec = id && MISSAO[id] && j.missoes.ativas[id];
  if (sec) { const M = MISSAO[id], q = (J.vivo && J.vivo.missoes || []).find(x => x.id === id), n = q ? q.n : sec.n || 0, tot = q ? q.total : M.n || 1; return { titulo: M.titulo, txt: q && q.estado === 'pronta' ? `Pronta: volte à praça da Cidade para entregar` : M.tipo === 'trazer' ? `Leve no time e mostre na praça da Cidade` : `${n} de ${tot}`, id }; }
  const pr = (id && PRINCIPAL[id] && !PRINCIPAL[id].feita(j) && PRINCIPAL[id]) || principalAtual(j); if (!pr) return null;
  const pg = pr.progresso ? pr.progresso(j) : null; return { titulo: pr.titulo, txt: pr.desc.split('. ')[0].replace(/\.$/, '') + (pg ? ` (${pg[0]}/${pg[1]})` : ''), id: pr.id };
}
// ---------- desenho ----------
let chaveLider = '', relogio = 0, chaveObj = '';
export function atualizarHud() {
  if (!P) P = prefs(); const j = J.jogador, m = j.time[0], L = $('#hLider');
  L.hidden = !m || !P.lider;
  if (m && P.lider) {
    const k = [m.id, m.sp, m.est, m.shiny, m.lv, m.apelido].join(), a = atributos(m), p = Math.max(0, Math.min(1, m.hp / a.hp));
    if (k !== chaveLider) { chaveLider = k; L.textContent = ''; const t = el('span', 't'), l1 = el('span', 'l1'); l1.append(el('b', '', nomeProprio(m)), el('em', '', 'Nv ' + m.lv)); const b = el('span', 'barra'); b.append(el('i')); t.append(l1, b); L.append(retrato(m, 30), t); L.title = 'Seu companheiro: toque para interagir'; }
    const i = L.querySelector('.barra i'); i.style.width = p * 100 + '%'; i.className = corDaVida(p); L.classList.toggle('mal', m.hp <= 0);
  }
  // 1.18: a pilha do objetivo só existe na visita guiada; depois dela, as missões moram no botão da direita e aqui fica o resto do time
  const tut = objetivoDoTutorial(), com = tut ? null : objetivoDoComeco(), o = tut ? { titulo: 'Visita guiada', txt: tut } : com ? { titulo: 'Primeiros passos', txt: com } : null, cx = $('#hObj'), k2 = o ? o.txt : '';
  cx.hidden = !o; equipe(j, !o && P.lider); relogioEMissoes(j);
  if (k2 !== chaveObj) { chaveObj = k2; cx.textContent = ''; if (o) { const l = el('span', 'o'); l.append(elIcone('bandeira', '#e23d2f'), el('b', '', o.titulo), el('i', '', o.txt)); cx.append(l); } }
  lumeiroNoHud(j); minimapa(); passoComeco(); passoChat(); passoCasa(); passoRua(); passoGrupo();
}
// o nível de Lumeiro, com a barra até o próximo; no teto, um cadeado lembra que falta uma Fagulha
let chaveLum = '';
function lumeiroNoHud(j) {
  const L = $('#hLum'), q = j.lumeiro, teto = tetoDe(j), k = [q.lv, q.xp, teto, j.lumbra].join(); if (k === chaveLum) return; const subiu = chaveLum && +chaveLum.split(',')[0] < q.lv; chaveLum = k; L.textContent = ''; const v = el('span', 'barra xp'), i = el('i'); i.style.width = Math.min(1, q.lv >= teto ? 1 : q.xp / XP.paraSubir(q.lv)) * 100 + '%'; v.append(i);
  L.append(elIcone(q.lv >= teto ? 'cadeado' : 'i_lumbra', '#ffd23e'), el('b', '', String(q.lv)), v); L.title = q.lv >= teto ? `Lumeiro nível ${q.lv}: vença um mestre para subir mais` : `Lumeiro nível ${q.lv}`; if (subiu) { L.classList.remove('sub'); void L.offsetWidth; L.classList.add('sub'); }
}
// os outros cinco do time: um toque e aquele troca de lugar com o líder (é ele que entra primeiro na batalha)
let chaveEquipe = '';
function equipe(j, ver) {
  const cx = $('#hEquipe'), t = j.time.slice(1); cx.hidden = !ver || !t.length; if (cx.hidden) return;
  const k = t.map(m => [m.id, m.sp, m.est, m.shiny, m.lv, m.hp > 0].join()).join('|');
  if (k !== chaveEquipe) { chaveEquipe = k; cx.textContent = ''; for (const m of t) { const b = el('button'); b.type = 'button'; b.dataset.id = m.id; b.title = m.hp > 0 ? `${nomeProprio(m)}, nível ${m.lv}: pôr na frente` : `${nomeProprio(m)} desmaiou`; b.setAttribute('aria-label', b.title); const v = el('span', 'barra'); v.append(el('i')); b.append(retrato(m, 28), v); b.classList.toggle('mal', m.hp <= 0); b.onclick = () => porNaFrente(m.id); cx.append(b); } }
  t.forEach((m, i) => { const p = Math.max(0, Math.min(1, m.hp / atributos(m).hp)), v = cx.children[i].querySelector('.barra i'); v.style.width = p * 100 + '%'; v.className = corDaVida(p); });
}
let trocando = false;
async function porNaFrente(id) {
  const m = J.jogador.time.find(x => x.id === id); if (!m || trocando || J.modo !== 'mundo') return;
  if (m.hp <= 0) { tocar('nao'); return avisar(`${nomeProprio(m)} desmaiou: cure antes`, 'cruz', '#e2553d'); }
  trocando = true; try { const r = await J.pedir('lider', [id]); if (!r.ok) avisar(r.motivo); else { tocar('troca', { vol: 0.6 }); J.aoMudar(); const L = $('#hLider'); L.classList.remove('troca'); void L.offsetWidth; L.classList.add('troca'); } } finally { trocando = false; }
}
const DESENHO_DO_PERIODO = [['i_sol', '#ffb52e'], ['i_lua', '#ffb52e']];
let chaveRel = '', chaveMis = '';
const agoraNoJogo = () => { const h = J.hora ?? horaDoJogo(), p = periodoDe(h), noPeriodo = (((h - PERIODOS.inicio) % 1 + 1) % 1) * 2 % 1; return { h, p, k: noPeriodo, faltam: Math.max(1, Math.ceil((1 - noPeriodo) * CICLO.minutosPorDia / 2)) }; };
function relogioEMissoes(j) {
  const R = $('#hRelogio'), Q = $('#hMissoes'), raiz = document.documentElement.classList, deNoite = agoraNoJogo().p === 1; R.hidden = !P.relogio;
  if (raiz.contains('noite') !== deNoite) raiz.toggle('noite', deNoite);   // 0.13.0: a cor dos menus acompanha o relógio
  if (P.relogio) {
    const a = agoraNoJogo(), hora = Math.floor(a.h * 24) + 'h', k = a.p + hora;
    if (k !== chaveRel) { chaveRel = k; R.dataset.p = a.p; R.textContent = ''; const v = el('span', 'barra'); v.append(el('i')); R.append(elIcone(...DESENHO_DO_PERIODO[a.p]), el('b', '', hora), v); R.setAttribute('aria-label', `${PERIODOS.nomes[a.p]}, ${hora}. Ver quem vive aqui`); }
    R.querySelector('.barra i').style.width = a.k * 100 + '%';
  }
  const l = missoesAtivas(), prontas = l.filter(q => q.pronta).length, hoje = tarefasDeHoje().filter(d => !d.feita).length; Q.hidden = !P.obj || !(l.length + tarefasDeHoje().length) || !j.time.length || !!objetivoDoTutorial(); if (Q.hidden) return;
  const k = l.length + hoje + '|' + prontas; if (k !== chaveMis) { chaveMis = k; Q.textContent = ''; Q.classList.toggle('pronta', !!prontas); Q.append(elIcone('bandeira', '#e23d2f'), el('span', '', 'Missões'), el('em', '', prontas ? '!' : String(l.length + hoje))); }
}
// toque no relógio: quem anda solto agora, na região onde o lumeiro está (silhueta = ainda não visto)
async function verRelogio() {
  if (J.modo !== 'mundo' || !$('#painel').hidden) return; J.modo = 'conversa'; tocar('clique');
  const a = agoraNoJogo(), r = J.regiao, j = J.jogador, l = (ENCONTROS[r && r.id] || []).map(q => q[0]), linhas = [`${PERIODOS.horas[a.p]} · muda em ${a.faltam} min`];
  if (l.length) for (const [txt, L] of [[`Soltas agora em ${r.nome}:`, l.filter(sp => andaAgora(sp, a.p))], [`Só ${PERIODOS.quando[1 - a.p]}:`, l.filter(sp => !andaAgora(sp, a.p))]]) { if (!L.length) continue; linhas.push(txt); const g = el('div', 'agora'); for (const sp of L) { const viu = !!(j.vistos[sp] || j.bestiario[sp]), s = el('span'); s.append(retrato({ sp, est: 0 }, 48, { silhueta: !viu }), el('b', '', viu ? ESPECIES[sp].formas[0].nome : '???')); g.append(s); } linhas.push(g); }
  else linhas.push('Aqui não vivem criaturas soltas. Os Campos ficam depois do portão leste.');
  await painel(PERIODOS.nomes[a.p], linhas, ['Fechar']); if (J.modo === 'conversa') J.modo = 'mundo';
}
// as três tarefas do dia (1.19), como a Sessao as contou da última vez
export const tarefasDeHoje = () => (J.vivo && J.vivo.diarias && J.vivo.diarias.lista) || [];
// toque em Missões: a lista curta; escolher uma abre o diário nela
async function verMissoes() {
  if (J.modo !== 'mundo' || !$('#painel').hidden) return; J.modo = 'conversa'; tocar('clique'); J.vivoJa = true; const l = [...tarefasDeHoje().map(d => ({ hoje: d, titulo: d.txt, n: d.n, total: d.total, pronta: d.feita, txt: d.feita ? 'Feita' : `Hoje · ${d.premio} de ouro` })), ...missoesAtivas()];
  const i = await escolher('Missões', l.map(q => { const no = el('span', 'lc'), t = el('span', 't'); t.append(el('b', '', q.titulo), el('i', 'd', q.txt)); if (q.total > 1 && !q.pronta) { const v = el('span', 'barra ok'), f = el('i'); f.style.width = q.n / q.total * 100 + '%'; v.append(f); t.append(v); } no.append(elIcone(q.hoje ? (q.pronta ? 'certo' : q.hoje.icone) : q.pronta ? 'exclama' : q.historia ? 'bandeira' : 'pessoas', q.hoje ? (q.pronta ? '#4cc356' : '#3f9cf0') : q.pronta ? '#ffc93c' : q.historia ? '#e23d2f' : '#22b8a6'), t); return { no }; }));
  if (J.modo === 'conversa') J.modo = 'mundo'; if (i != null) { if (l[i].chave) irParaMissao(l[i].chave); abrirMenu('diario:missoes'); }
}
// ---------- versão nova no ar ----------
let adiada = false;
export function avisarVersao() {
  const n = O.nova, cx = $('#hNova'); $('#btMenu').classList.toggle('selo', !!n && adiada); cx.hidden = !n || adiada; if (cx.hidden || cx.dataset.v === n) return;
  cx.dataset.v = n; cx.textContent = ''; const a = el('button', 'pri', 'Atualizar'), d = el('button', '', 'Depois'); a.type = d.type = 'button'; a.onclick = () => location.reload(); d.onclick = () => { adiada = true; avisarVersao(); avisar('Quando quiser: Menu > Opções > Conta', 'engrenagem'); }; cx.append(el('b', '', 'Versão nova!'), a, d);
}
let relManut = 0;
export function avisarManutencao(seg) {   // o servidor vai reiniciar: conta regressiva por cima de tudo, também na batalha
  const m = $('#manut'), fim = Date.now() + seg * 1000; clearInterval(relManut); const passo = () => { const s = Math.ceil((fim - Date.now()) / 1000); m.hidden = s < -20; m.textContent = s > 0 ? `O jogo vai atualizar em ${s} s. Termine o que está fazendo.` : 'Atualizando... já volta.'; if (m.hidden) clearInterval(relManut); }; passo(); relManut = setInterval(passo, 1000);
}
export const fimDaManutencao = () => { clearInterval(relManut); $('#manut').hidden = true; };
// 0.11.0: quem está no grupo aparece no mapa, em dourado; fora de vista, na beira do minimapa
export const colegasNoMapa = () => colegas().map(p => O.outros.get(p.id)).filter(o => o && !o.sala && o.mapa === J.jogador.mapa).map(o => ({ x: o.x / 16, y: o.y / 16 }));
function minimapa() {
  const cv = $('#hMini'), m = J.ilha, fora = !P.mini || !m || !J.mundo || !!J.mundo.sala; cv.hidden = fora; if (fora) return;
  const c = cv.getContext('2d'), N = cv.width, R = N / 8, ex = J.eu.x / 16, ey = J.eu.y / 16, x0 = Math.max(0, Math.min(m.w - R * 2, ex - R)), y0 = Math.max(0, Math.min(m.h - R * 2, ey - R));
  c.imageSmoothingEnabled = false; c.fillStyle = '#285aa0'; c.fillRect(0, 0, N, N); c.drawImage(imagemDaIlha(m), x0, y0, R * 2, R * 2, 0, 0, N, N);
  marcas(c, m, { x: ex, y: ey }, [...m.npcs, ...(J.moradores || [])], prismasNoMapa(m), (x, y) => { const px = (x - x0) * 4, py = (y - y0) * 4; return px < 0 || py < 0 || px >= N || py >= N ? null : [px, py]; }, 15, colegasNoMapa());
}
// 2.0: o nome da região, pequeno e no alto, só ao passar de uma para outra. Quem fica indo e voltando na divisa não vê de novo.
let ultimaRegiao = null, dita = {}, someEm = 0;
function plaquinha(dt) {
  const p = $('#hRegiao'), r = J.mundo && !J.mundo.sala && J.regiao; if (someEm > 0 && (someEm -= dt) <= 0) p.hidden = true; if (!r || r.id === ultimaRegiao) return;
  ultimaRegiao = r.id; p.hidden = true; someEm = 0; if (J.tempo - (dita[r.id] ?? -99) < 60) return; dita[r.id] = J.tempo;
  p.textContent = ''; p.append(el('b', '', r.nome), el('span', '', r.niveis ? (r.niveis[0] === r.niveis[1] ? `Nv ${r.niveis[0]}` : `Nv ${r.niveis[0]}–${r.niveis[1]}`) : '')); p.hidden = false; p.classList.toggle('perigo', !!r.niveis && r.niveis[0] > Math.max(1, ...J.jogador.time.map(q => q.lv)) + 3); p.classList.remove('entra'); void p.offsetWidth; p.classList.add('entra'); someEm = 2.6;
}
// chamado a cada quadro do mapa: o HUD se confere poucas vezes por segundo
export function passoHud(dt) { plaquinha(dt); if ((relogio += dt) < 0.25) return; relogio = 0; atualizarHud(); }
// ---------- teclado e roda do mouse no mapa e no menu ----------
export function teclaMundo(e) {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (J.modo === 'menu') {
    if (k === 'Escape' || k === 'm') { fecharMenu(); return true; }
    if (/^[1-6]$/.test(k)) { const b = document.querySelectorAll('#menu .mbar [data-aba]')[k - 1]; if (b) { b.click(); return true; } }
    return false;
  }
  if (J.modo !== 'mundo') return false;
  if (k === 'Escape' || k === 'm') { abrirMenu(); return true; }
  if (k === 'n' || k === 'v') { J.montar(k === 'n' ? 'nadar' : 'voar'); return true; }   // 1.20
  if (k === 'g' && !$('#hGrupo').hidden) { abrirGrupo(); return true; }   // 0.11.0
  if (k === 't') return abrirChat();   // T de "falar": abre o chat com os Campos pronto para escrever
  if (k === '+' || k === '=') { mudarZoom(1); return true; }
  if (k === '-' || k === '_') { mudarZoom(-1); return true; }
  return false;
}
export function iniciarHud() {
  $('#hLider').onclick = () => abrirCompanheiro(id => abrirMenu('time', id)); $('#hTime').onclick = () => abrirMenu('time'); $('#hItens').onclick = () => abrirMenu('inv');   // 1.13: o cartão do líder abre o painel do companheiro (a ficha fica a um toque)
  $('#hLum').onclick = () => abrirMenu('perf:perfil'); $('#hRelogio').onclick = verRelogio; $('#hMissoes').onclick = verMissoes; $('#hGrupo').onclick = abrirGrupo; $('#hLoja').onclick = minhaLoja;
  $('#hObj').onclick = () => abrirMenu('diario:missoes'); $('#hMini').onclick = () => abrirMenu('mapa');
  $('#hTime').append(elIcone('time', '#22b8a6')); $('#hItens').append(elIcone('mochila', '#d9a05a'));
  let ultima = 0; addEventListener('wheel', e => { if (J.modo !== 'mundo' || O.portao || performance.now() - ultima < 220 || !e.deltaY) return; ultima = performance.now(); mudarZoom(e.deltaY < 0 ? 1 : -1); }, { passive: true });
  iniciarChat(); aplicarPrefs();
}
