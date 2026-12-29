// Modo online: conta, conexão com o servidor, amigos, mundo cooperativo, duelo, troca e atualizações.
// Pelo endereço do servidor a conta é obrigatória: o jogo só abre depois de entrar (o "portão"), e o progresso, os amigos e os convites são da conta.
// Fora do servidor (o arquivo aberto direto, ou uma cópia da página em outro lugar) não há como ter conta e o jogo segue no modo solo.
import { abortarViagem } from './viagem.js';
import { MOTIVOS } from '../content/palavras.js';
import { chegouJunto, conviteDeGrupo, doGrupo } from './grupo.js';
import { chegouCla, conviteDeCla } from './cla.js';
import { desenharLobby } from './lobby.js';
import { chegouLuz } from './mundo/lembrancas.js';
import { J, rng, $, faixa } from './jogo.js';
import { PortaLocal, PortaRemota } from './porta.js';
import { painel, escolher, iniciarPvp, abortarBatalha } from './batalha/fluxo.js';
import { calmo } from './batalha/efeitos.js';
import { novoJogador, acertarRelogio } from '../engine/jogador.js';
import { forma } from '../engine/criatura.js';
import { nomeDoRegistro } from '../content/especies.js';
import { janela } from './lojas.js';
import { VERSAO_JOGO, PROTOCOLO, NOVIDADES } from '../content/versao.js';
import { chegouFala, buscarFalas } from './chat.js';
import { TREINADOR_PADRAO, folhaPessoa, visualTreinador, PW, PH, Q } from './sprites/pessoas.js';
import { montarPersonagem } from './personagem.js';
import { ausente } from './mundo/ausente.js';
import { lojaFechou, vendeuNaLoja, chegouRecado } from './tenda.js';
import { telaTroca, fimDaTroca } from './troca.js';
import { abrirPerfil } from './perfil.js';
import { entrarNaVisita, fimDaVisita, casaMudou, salaAtual, fecharEditor } from './casa.js';
import { abrirMenu } from './menu.js';
import { chegouGesto, zerarLoja } from './vitrine.js';
import { buscarRua, avisarCorreio, chegouCorreio, daOutraRua, posicaoNaRua, naRuaDasCasas } from './rua.js';
import { sha256 } from './sha256.js';
import { ajustarVolumes, tocar } from './audio.js';
import { volumes } from '../content/sons.js';
import { MOEDA } from '../content/regras.js';
import { prefs, guardarPrefs, ZOOMS, avisar, avisarVersao, avisarManutencao, fimDaManutencao } from './hud.js';
import { chaves, recolhido, elIcone } from './ui.js';

export const O = { disponivel: null, servidor: null, token: null, conta: null, ws: null, n: 0, espera: new Map(), amigos: null, mundo: null, mundos: [], outros: new Map(), troca: null, visita: null, aviso: '', tela: 'inicio', tentativas: 0, pvp: null, baixando: null, recuperacao: null, portao: null, jogando: false };   // jogando: já passou pelo lobby nesta visita (uma reconexão volta direto para o jogo)
const CHAVE = 'lumorya-sessao', CONF = 'lumorya-config';
const guarda = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* sem armazenamento */ } } };
export const config = () => { try { return { autoChecar: true, ...JSON.parse(guarda.get(CONF) || '{}') }; } catch (e) { return { autoChecar: true }; } };
export const salvarConfig = c => guarda.set(CONF, JSON.stringify(c));
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const botao = (txt, fn, cls, off) => { const b = el('button', cls, txt); b.type = 'button'; b.disabled = !!off; b.onclick = fn; return b; };
const campo = (rotulo, tipo = 'text', extra = {}) => { const l = el('label', 'campo'), i = Object.assign(el('input'), { type: tipo, autocapitalize: 'off', spellcheck: false, ...extra }); l.append(el('span', '', rotulo), i); l.valor = () => i.value; return l; };
let redesenharMenu = () => {};
const redesenhar = () => { if (O.portao) desenharPortao(); redesenharMenu(); };
const dentro = () => !!(J.ses && J.ses.online);

async function api(rota, corpo, token = O.token) {
  try { const r = await fetch(rota, { method: corpo ? 'POST' : 'GET', headers: { ...(corpo ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: corpo && JSON.stringify(corpo) }); return await r.json(); }
  catch (e) { return { ok: false, motivo: 'Sem resposta do servidor.' }; }
}
// o servidor existe neste endereço?
// Devolve true se o servidor respondeu. Quem ainda não está dentro fica atrás do portão até a conta entrar.
export async function detectar() {
  if (!/^https?:$/.test(location.protocol)) { O.disponivel = false; return false; }   // arquivo aberto direto: só o modo solo
  if (!dentro()) abrirPortao('procurando');
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 6000); let falou = false, v = null;
  try { const r = await fetch('/api/versao', { signal: ctl.signal, cache: 'no-store' }); falou = true; v = await r.json(); } catch (e) { /* sem rede, ou a resposta não é do servidor do jogo */ }
  clearTimeout(t);
  if (v && v.ok && v.protocolo) { O.disponivel = true; O.servidor = v; J.contaObrigatoria = true; }
  else if (dentro()) return false;   // já jogando e a consulta falhou: nada muda
  else if (falou) { O.disponivel = false; abrirPortao(null); return false; }   // esta cópia da página não está no servidor do jogo: modo solo
  else { O.disponivel = null; abrirPortao('semServidor'); return false; }
  versaoDoServidor(O.servidor.versao);
  if (dentro()) return true;
  const tk = guarda.get(CHAVE); O.tela = config().temConta ? 'inicio' : 'criar';   // primeira vez neste aparelho: a tela já abre em criar conta
  if (tk) { abrirPortao('entrando'); conectar(tk); } else abrirPortao('conta');
  return true;
}
// 1.18: o servidor voltou com outra versão: quem está com a página antiga vê o aviso no mapa (nunca no meio de uma batalha)
function versaoDoServidor(v) { O.nova = v && v !== VERSAO_JOGO ? v : null; avisarVersao(); }
// depois de atualizar, uma vez só: três linhas do que mudou
async function oQueMudou() {
  const c = config(); if (c.visto === VERSAO_JOGO) return; salvarConfig({ ...c, visto: VERSAO_JOGO }); const n = NOVIDADES[0]; if (n.versao !== VERSAO_JOGO) return;
  while (J.modo !== 'mundo' || O.portao || !$('#painel').hidden) { if (!O.conta) return; await new Promise(r => setTimeout(r, 400)); }
  J.modo = 'conversa'; await painel('O que mudou', n.itens.slice(0, 3), ['Jogar']); if (J.modo === 'conversa') J.modo = 'mundo';
}
// 0.28.0: num túnel ou elevador a internet morre sem avisar. Pedido sem resposta e nenhum sinal do servidor por MUDA ms: a ligação acabou, e o jogo já tenta outra.
const MUDA = 12000, SILENCIO = 20000;
function ligacaoMuda(ws) { const f = ws.onclose; ws.onclose = ws.onmessage = null; try { ws.close(); } catch (e) { /* já fechada */ } if (f) f({ code: 4999 }); }
const conferirLigacao = () => { if (O.ws && O.ws.readyState === 1 && dentro()) pede('visita.quem'); };   // uma pergunta pequena, só para ouvir o servidor
setInterval(() => { if (!document.hidden && Date.now() - (O.ouvi || 0) > SILENCIO) conferirLigacao(); }, 5000);
// a internet voltou ou a pessoa reabriu o jogo: não espera a próxima tentativa
const jaVoltou = () => { if (document.hidden || !O.token) return; if (O.ws) return conferirLigacao(); if (O.portao === 'caiu' || O.portao === 'reconectando') { O.tentativas = 0; abrirPortao('reconectando'); conectar(O.token); } };
addEventListener('online', jaVoltou); document.addEventListener('visibilitychange', jaVoltou);
const enviar = msg => new Promise(res => {
  if (!O.ws || O.ws.readyState !== 1) return res({ r: { ok: false, motivo: 'Sem conexão com o servidor.' } });
  const ws = O.ws, enviei = Date.now(), n = ++O.n; if (msg.t !== 'pvp.acao') setTimeout(() => { if (O.espera.has(n) && O.ws === ws && O.ouvi < enviei) ligacaoMuda(ws); }, MUDA);   // no duelo a resposta espera o rival escolher
  const t = setTimeout(() => { O.espera.delete(n); res({ r: { ok: false, motivo: 'O servidor demorou a responder.' } }); }, 75000);
  O.espera.set(n, m => { clearTimeout(t); res(m); }); O.ws.send(JSON.stringify({ n, ...msg }));
});
export const pede = async (t, o = {}) => (await enviar({ t, ...o })).r || { ok: false, motivo: 'Sem resposta.' };
// A conexão acabou: limpa o que era do mundo online e deixa um jogador vazio no lugar. O portão cobre o jogo até a conta voltar.
function desligar() {
  abortarBatalha(); abortarViagem(); fecharEditor(); O.outros.clear(); O.mundo = null; O.troca = null; O.visita = null; O.pvp = null; if ($('#painel').dataset.troca) { $('#painel').hidden = true; delete $('#painel').dataset.troca; }
  if (!dentro()) return;
  J.usarPorta(new PortaLocal(novoJogador(), rng)); J.chegar(); if (J.aoMudar) J.aoMudar();
}
export function conectar(token) {
  const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); O.ws = ws; O.token = token;
  const nasci = Date.now(); setTimeout(() => { if (O.ws === ws && (O.ouvi || 0) < nasci) ligacaoMuda(ws); }, MUDA);
  ws.onopen = () => ws.send(JSON.stringify({ t: 'entrar', token, protocolo: PROTOCOLO, curto: true }));
  ws.onmessage = e => { O.ouvi = Date.now(); let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.n && O.espera.has(m.n)) { const f = O.espera.get(m.n); O.espera.delete(m.n); f(m); } else aviso(m); };
  ws.onclose = e => {
    if (O.ws !== ws) return; O.ws = null; for (const f of O.espera.values()) f({ r: { ok: false, motivo: 'Conexão perdida.' } }); O.espera.clear();
    desligar();
    if (e.code === 4001 && O.token && O.token !== token) { abrirPortao('entrando'); return conectar(O.token); }   // a senha foi trocada: a sessão antiga caiu e já existe uma nova
    if (e.code === 4001 || !O.token) { guarda.set(CHAVE, null); O.token = null; O.conta = null; abrirPortao('conta'); }   // saiu da conta ou a sessão expirou
    else if (e.code === 4002) { O.conta = null; abrirPortao('desatualizado'); }
    else if (e.code === 4004) { O.conta = null; abrirPortao('outro'); }
    else if (O.tentativas < 4) { abrirPortao('reconectando'); setTimeout(() => { if (!O.ws && O.token && O.portao === 'reconectando') conectar(O.token); }, [1000, 3000, 6000, 12000][O.tentativas++]); }   // reconexão
    else abrirPortao('caiu');
    redesenhar();
  };
  ws.onerror = () => {};
}
function aviso(m) {
  if (m.t === 'bemvindo') {
    fimDaManutencao(); versaoDoServidor(m.versao); if (m.agora) acertarRelogio(m.agora - Date.now());
    J.tenda = null; zerarLoja(); O.conta = m.conta; O.tentativas = 0; O.aviso = ''; guarda.set(CHAVE, O.token); if (!config().temConta) salvarConfig({ ...config(), temConta: true }); abortarBatalha();
    J.usarPorta(new PortaRemota(enviar, m.estado)); const onde = J.jogador.onde, noPonto = J.voltar(onde), parado = J.eu.x; J.eu.visual = { ...TREINADOR_PADRAO, ...m.conta.aparencia }; J.tempoJogo = m.tempoJogo || 0;   // quem saiu do jogo dentro de uma casa volta na porta dela, do lado de dentro
    // 1.14: quem acabou de abrir o jogo cai no lobby (Jogar, Personagem, Opções, Sair); quem só reconectou no meio do jogo volta direto para onde estava
    if (J.aoMudar) J.aoMudar(); atualizarListas(); buscarFalas(); buscarRua().then(() => { if (!noPonto && onde && onde.sala === 'rua' && J.eu.x === parado) J.voltar(onde); avisarCorreio(); });   // na rua, a casa do vizinho só existe depois que a lista chega
    if (O.jogando) { abrirPortao(null); faixa('De volta', m.conta.nome); } else if (O.recuperacao) { abrirPortao(null); mostrarCodigo().then(() => { if (O.conta && !O.jogando) abrirPortao('lobby'); }); } else abrirPortao('lobby');
    redesenhar();
  }
  else if (m.t === 'recusado') O.aviso = m.motivo;
  else if (m.t === 'manutencao') avisarManutencao(m.seg);
  else if (m.t === 'amigo.entrou') { if (O.jogando && J.modo !== 'batalha') { avisar(`${m.nome.split('#')[0]} entrou no jogo`, 'pessoas', '#22b8a6'); tocar('aviso', { vol: 0.6 }); } }
  else if (m.t === 'estado') { J.ses.jogador = m.estado.jogador; J.sincronizar(); if (J.aoMudar) J.aoMudar(); }
  else if (m.t === 'pos') { const rua = m.sala === 'rua', px = rua ? daOutraRua(m.lote, m.x) : m.x, x = px ?? m.x, o = O.outros.get(m.id) || { x, y: m.y }; if (rua && o.lote !== m.lote) { o.x = o.px = x; o.y = o.py = m.y; } O.outros.set(m.id, { ...o, lote: rua ? m.lote : null, longe: px == null, id: m.id, tx: x, ty: m.y, dir: m.dir, and: m.and, sen: m.sen === true, aw: m.aw === true, tenda: m.tenda !== undefined ? m.tenda : o.tenda, alvoLoja: null, nome: m.nome || o.nome || '', aparencia: m.aparencia || o.aparencia, lider: m.lider !== undefined ? m.lider : o.lider || null, monta: m.monta !== undefined ? m.monta : o.monta || null, reg: m.reg, sala: m.sala !== undefined ? m.sala : o.sala || null, mapa: m.mapa || o.mapa || 'ilha1', visto: J.tempo }); }
  else if (m.t === 'saiu') { O.outros.delete(m.id); if (O.mundo) O.mundo.presentes = O.mundo.presentes.filter(id => id !== m.id); redesenhar(); }
  else if (m.t === 'vivo') J.vivoJa = true;   // algo mudou no mundo (um boss caiu): pergunta de novo
  else if (m.t === 'mundo') { if (!O.mundo || O.mundo.id !== (m.mundo && m.mundo.id)) J.vivoJa = true; O.mundo = m.mundo; for (const id of [...O.outros.keys()]) if (!m.mundo.presentes.includes(id)) O.outros.delete(id); redesenhar(); }
  else if (m.t === 'amigos') atualizarListas();
  else if (m.t === 'chat') chegouFala(m.fala);
  else if (m.t === 'junto') chegouJunto(m);
  else if (m.t === 'grupo.convite') conviteDeGrupo(m);
  else if (m.t === 'cla') chegouCla(m);
  else if (m.t === 'cla.convite') conviteDeCla(m);
  else if (m.t === 'gesto') chegouGesto(m.de, m.g);
  else if (m.t === 'luz') chegouLuz(m, O.outros.get(m.de));
  else if (m.t === 'raid') { J.vivoJa = true; }
  else if (m.t === 'raid.fim') { J.vivoJa = true; const diz = () => { if (J.modo === 'batalha') return setTimeout(diz, 900); tocar('conquista', { fixo: true }); faixa(m.eu ? `${m.criatura} escolheu você` : `${m.criatura} foi com ${m.nome}`, 'Por um mês. Depois, volta para o céu.'); J.faixaT = 5; }; diz(); }
  else if (m.t === 'pvp.convite') pergunta(`${m.de.nome} desafiou você para um duelo amistoso (6 contra 6, sem perdas e sem prêmio).`, 'Aceitar', async () => { const r = await pede('pvp.responder', { de: m.de.id, aceitar: true }); if (r.ok) duelo(r.inicio); else faixa('Duelo', r.motivo); }, () => pede('pvp.responder', { de: m.de.id, aceitar: false }));
  else if (m.t === 'visita.convite') pergunta(`${m.de.nome} convidou você para uma visita.`, 'Entrar', async () => { const r = await pede('visita.responder', { de: m.de.id, aceitar: true }); if (r.ok) entrarNaVisita(r); else faixa('Visita', r.motivo); }, () => pede('visita.responder', { de: m.de.id, aceitar: false }));
  else if (m.t === 'visita.chegou' || m.t === 'visita.saiu') avisar(`${m.de.nome.split('#')[0]} ${m.t === 'visita.chegou' ? 'chegou para a visita' : 'foi embora'}`, 'casa', '#22b8a6');
  else if (m.t === 'visita.batida') { const quem = m.de.nome.split('#')[0]; tocar('aviso', { vol: 0.7 }); if (m.fora) avisar(quem + ' bateu na sua porta', 'casa', '#4a90d9'); else pergunta(quem + ' bateu na sua porta.', 'Abrir', async () => { const r = await pede('visita.abrir', { de: m.de.id, aceitar: true }); if (!r.ok) faixa('Visita', r.motivo); }, () => pede('visita.abrir', { de: m.de.id, aceitar: false }), 40000, 'Toc, toc!'); }
  else if (m.t === 'visita.naoabriu') faixa(m.de.nome.split('#')[0], 'Agora não dá para receber');
  else if (m.t === 'visita.abriu') { const ate = Date.now() + 15000, entra = () => { if (O.visita) return; if (J.modo === 'mundo') return entrarNaVisita(m); if (Date.now() > ate) return pede('visita.sair'); setTimeout(entra, 250); }; entra(); }
  else if (m.t === 'correio') chegouCorreio();
  else if (m.t === 'visita.casa') casaMudou(m.visita);
  else if (m.t === 'visita.fim') { const acaba = () => { if (!O.visita) return; if (J.modo === 'batalha') return setTimeout(acaba, 500); fimDaVisita(m.motivo); }; acaba(); }
  else if (m.t === 'pvp.recusado' || m.t === 'troca.recusado' || m.t === 'grupo.recusado' || m.t === 'cla.recusado' || m.t === 'visita.recusado') faixa(m.de.nome, 'Recusou o convite');
  else if (m.t === 'pvp.inicio') duelo(m);
  else if (m.t === 'pvp.turno') { if (O.pvp) O.pvp.chegou(m); }
  else if (m.t === 'troca.convite') pergunta(`${m.de.nome} quer trocar uma criatura com você.`, 'Aceitar', async () => { const r = await pede('troca.responder', { de: m.de.id, aceitar: true }); if (r.ok) { O.troca = r.troca; telaTroca(); } else faixa('Troca', r.motivo); }, () => pede('troca.responder', { de: m.de.id, aceitar: false }));
  else if (m.t === 'banca.vendeu') { avisar(`${m.nome} vendido: +${MOEDA.curto(m.valor)}`, 'certo', '#4cc356'); tocar('moeda'); if (m.tenda) vendeuNaLoja(); }
  else if (m.t === 'tenda.fechou') lojaFechou();
  else if (m.t === 'tenda.recado') chegouRecado(m);
  else if (m.t === 'troca.estado') { O.troca = m.troca; telaTroca(); }
  else if (m.t === 'troca.fim') { if (m.estado) { J.ses.jogador = m.estado.jogador; J.sincronizar(); } fimDaTroca(m); if (J.aoMudar) J.aoMudar(); redesenhar(); }
}
// convites chegam a qualquer hora: esperam o jogador voltar ao mapa e viram um painel de sim ou não
const fila = [];
function pergunta(txt, sim, aoSim, aoNao, dura = 55000, titulo = 'Convite') { fila.push({ titulo, txt, sim, aoSim, aoNao, ate: Date.now() + dura }); }
export const chamarPergunta = pergunta;
export async function atenderFila() {
  if (!fila.length || O.portao || J.modo !== 'mundo' || !$('#painel').hidden) return; const p = fila.shift(); if (p.ate < Date.now()) return;
  J.modo = 'conversa'; const i = await painel(p.titulo, [p.txt], [p.sim, 'Recusar']); if (J.modo === 'conversa') J.modo = 'mundo';
  if (i === 0) p.aoSim(); else if (p.aoNao) p.aoNao();
}
async function atualizarListas() { if (!O.ws) return; const a = await pede('amigos'); if (a.ok) O.amigos = a; const m = await pede('mundos'); if (m.ok) O.mundos = m.lista; redesenhar(); }

// ---------- duelo e troca ----------
function duelo(ini) {
  const pendentes = [], esperando = []; O.pvp = { chegou: m => { const f = esperando.shift(); if (f) f(m); else pendentes.push(m); } };
  const canal = { acao: a => pede('pvp.acao', { a }), esperar: () => new Promise(res => { const m = pendentes.shift(); if (m) res(m); else esperando.push(res); }) };
  const comecar = () => { if (J.modo === 'menu' && !$('#menu').hidden) $('#mFechar').click();   // quem desafiou pelo menu não precisa fechá-lo à mão para o duelo começar
    if (J.modo !== 'mundo') return setTimeout(comecar, 300); iniciarPvp(ini.s, ini.rival, canal).then(() => { O.pvp = null; }); };
  comecar();
}
// ---------- presença ----------
let ultimoEnvio = 0;
export function passoOnline(dt) {
  atenderFila();
  for (const o of O.outros.values()) { o.x += (o.tx - o.x) * Math.min(1, dt * 10); o.y += (o.ty - o.y) * Math.min(1, dt * 10); }
  if (!O.ws || !O.mundo || O.ws.readyState !== 1 || J.tempo - ultimoEnvio < 0.16) return; ultimoEnvio = J.tempo;
  const p = { x: Math.round(J.eu.x), y: Math.round(J.eu.y), dir: J.eu.dir, and: J.eu.andando, ...(J.sentado ? { sen: true } : {}), ...(ausente() ? { aw: true } : {}), reg: J.regiao ? J.regiao.id : J.ilha ? J.ilha.cidade : 'vila', sala: salaAtual(), ...(naRuaDasCasas() ? posicaoNaRua(J.eu.x) : {}) }, k = JSON.stringify(p);
  if (k !== O.ultimaPos || J.tempo - (O.ultimaPosT || 0) > 2) { O.ultimaPos = k; O.ultimaPosT = J.tempo; O.ws.send(JSON.stringify({ t: 'pos', ...p })); }
}

// ---------- telas do menu ----------
// ---------- portão: a tela que fica na frente do jogo até a conta entrar ----------
// O.portao: null (jogo liberado) · 'procurando' · 'semServidor' · 'conta' · 'entrando' · 'reconectando' · 'caiu' · 'outro' · 'desatualizado' · 'lobby' · 'personagem'
const F = {};   // o que foi digitado, para não se perder quando a tela é refeita com um aviso
function abrirPortao(estado) {
  document.documentElement.classList.toggle('rede', location.protocol.startsWith('http'));   // com servidor, a pintura da entrada vem em 4K
  O.portao = estado; $('#portao').hidden = !estado; $('#portao').dataset.e = estado || ''; $('#app').classList.toggle('nolobby', estado === 'lobby' || estado === 'personagem'); if (estado === 'conta') O.jogando = false; if (!estado) { $('#gC').textContent = ''; for (const k in F) delete F[k]; return; }
  abortarBatalha(); if (!$('#menu').hidden) $('#mFechar').click(); $('#painel').hidden = true; delete $('#painel').dataset.troca; J.modo = 'mundo';   // fecha o que estiver aberto por baixo
  desenharPortao();
}
async function entrarCom(r) { O.ocupado = false; if (!r.ok) { O.aviso = r.motivo; return redesenhar(); } O.aviso = ''; O.tela = 'inicio'; O.tentativas = 0; if (r.recuperacao) { O.recuperacao = r.recuperacao; if (!config().temConta) salvarConfig({ ...config(), visto: VERSAO_JOGO }); } abrirPortao('entrando'); conectar(r.token); }
function formulario(titulo, campos, rotulo, enviarForm, ligacoes) {
  const f = el('form'); f.noValidate = true; f.append(el('h2', '', titulo));
  for (const [k, texto, tipo, extra] of campos) { const l = campo(texto, tipo, { ...extra, value: F[k] || '' }); l.querySelector('input').oninput = e => { F[k] = e.target.value; }; f.append(l); }
  const ok = el('button', 'pri', O.ocupado ? 'Um instante...' : rotulo); ok.type = 'submit'; ok.disabled = !!O.ocupado; f.append(ok);
  f.onsubmit = async e => { e.preventDefault(); if (O.ocupado) return; O.ocupado = true; O.aviso = ''; desenharPortao(); entrarCom(await enviarForm()); };
  for (const [texto, tela] of ligacoes) f.append(botao(texto, () => { O.tela = tela; O.aviso = ''; desenharPortao(); }, 'liga'));
  return f;
}
async function sairDaConta() { await api('/api/sair', {}); guarda.set(CHAVE, null); O.token = null; O.tela = 'inicio'; O.jogando = false; if (O.ws) O.ws.close(); }
// ---------- lobby (1.14): a primeira tela depois de entrar na conta, com o jogo parado na Cidade por trás ----------
const entrarNoLobby = c => desenharLobby(c, {
  jogar: () => { if (!visualFixo()) { O.vaiJogar = true; return abrirPortao('personagem'); } O.jogando = true; abrirPortao(null); faixa('Bem-vindo', O.conta.nome); oQueMudou(); },
  personagem: () => abrirPortao('personagem'),
  novidades: async () => { const n = NOVIDADES[0]; await painel('Novidades ' + n.versao, n.itens, ['Fechar']); if (J.modo === 'conversa') J.modo = 'mundo'; },
  opcoes: () => { abrirPortao(null); J.aoFecharMenu = () => { if (O.conta && !O.jogando) abrirPortao('lobby'); }; abrirMenu('conf', null, true); },
  sair: sairDaConta
});
function desenharPortao() {
  const c = $('#gC'), e = O.portao, msg = t => c.append(el('p', '', t)); if (!e) return;
  if (e === 'personagem' && c.querySelector('.pers')) return;   // a tela do Personagem não é refeita a cada aviso do servidor: ela guarda a peça aberta
  c.textContent = '';
  if (e === 'lobby') return entrarNoLobby(c);
  if (e === 'personagem') return montarPersonagem(c, () => { if (O.vaiJogar && visualFixo()) { O.vaiJogar = false; O.jogando = true; abrirPortao(null); faixa('Bem-vindo', O.conta.nome); return oQueMudou(); } abrirPortao(O.conta ? 'lobby' : null); });
  const denovo = () => { O.tentativas = 0; O.aviso = ''; abrirPortao('entrando'); conectar(O.token); }, outraConta = () => { guarda.set(CHAVE, null); O.token = null; O.conta = null; O.aviso = ''; O.tela = 'inicio'; abrirPortao('conta'); };
  if (O.aviso && e !== 'entrando' && e !== 'procurando') c.append(el('p', 'aviso', O.aviso));
  if (e === 'procurando') msg('Procurando o servidor...');
  else if (e === 'entrando') msg('Entrando na sua conta...');
  else if (e === 'reconectando') msg('A conexão caiu. Tentando voltar...');
  else if (e === 'semServidor') { msg('Não foi possível falar com o servidor. Confira a internet e tente de novo.'); c.append(botao('Tentar de novo', () => detectar(), 'pri')); }
  else if (e === 'caiu') { msg('A conexão com o servidor caiu e não voltou sozinha. Seu progresso está guardado na conta.'); c.append(botao('Tentar de novo', denovo, 'pri'), botao('Entrar com outra conta', outraConta, 'liga')); }
  else if (e === 'outro') { msg('Sua conta entrou em outro aparelho. Só dá para jogar em um de cada vez.'); c.append(botao('Jogar neste aparelho', denovo, 'pri'), botao('Entrar com outra conta', outraConta, 'liga')); }
  else if (e === 'desatualizado') { msg('Há uma versão nova do jogo e esta não entra mais no servidor. Atualize para continuar; seu progresso está guardado na conta.'); c.append(botao('Atualizar agora', () => location.reload(), 'pri')); }
  else if (O.tela === 'criar') {
    msg('Seu progresso fica guardado na conta.');
    c.append(formulario('Criar conta', [['login', 'ID de login (privado, só você usa)', 'text', { autocomplete: 'username' }], ['senha', 'Senha (8 caracteres ou mais)', 'password', { autocomplete: 'new-password' }], ['apelido', 'Apelido (aparece para os outros)', 'text', { autocomplete: 'nickname' }]], 'Criar conta e jogar',
      () => api('/api/conta', { login: F.login || '', senha: F.senha || '', apelido: F.apelido || '', aparencia: J.eu.visual }, null), [['Já tenho conta', 'inicio']])); c.append(linkRegras());
  } else if (O.tela === 'recuperar') {
    msg('Use o código de recuperação que apareceu quando a conta foi criada.');
    c.append(formulario('Recuperar a conta', [['login', 'ID de login', 'text', { autocomplete: 'username' }], ['codigo', 'Código de recuperação (XXXX-XXXX-XXXX)', 'text', { autocomplete: 'off' }], ['nova', 'Senha nova', 'password', { autocomplete: 'new-password' }]], 'Trocar a senha e entrar',
      () => api('/api/recuperar', { login: F.login || '', codigo: F.codigo || '', nova: F.nova || '' }, null), [['Voltar', 'inicio']]));
  } else {
    msg('Entre na sua conta para continuar de onde parou.');
    c.append(formulario('Entrar', [['login', 'ID de login', 'text', { autocomplete: 'username' }], ['senha', 'Senha', 'password', { autocomplete: 'current-password' }]], 'Entrar',
      () => api('/api/entrar', { login: F.login || '', senha: F.senha || '' }, null), [['Criar conta', 'criar'], ['Esqueci a senha', 'recuperar']]));
    c.append(linkRegras());
  }
}
// o código de recuperação aparece uma vez só, logo depois de criar a conta ou de recuperar a senha
async function mostrarCodigo() {
  J.modo = 'conversa'; const p = painel('Guarde este código', [`Seu apelido é ${O.conta.nome}. É por ele que os amigos acham você.`, O.recuperacao, 'Anote o código agora: ele é a única forma de voltar se você esquecer a senha, e não aparece de novo.'], ['Já anotei']);
  $('#pC').children[1].className = 'codigo'; await p; O.recuperacao = null; if (J.modo === 'conversa') J.modo = 'mundo'; redesenhar();
}
const linkRegras = () => { const a = el('a', 'regras', 'Regras e privacidade'); a.href = '/regras'; a.target = '_blank'; a.rel = 'noopener'; return a; };
async function denunciar(p) {
  $('#mFechar').click(); J.modo = 'conversa'; const i = await painel('Denunciar', [`O que ${p.nome.split('#')[0]} fez?`], [...MOTIVOS.map(m => m[1]), 'Voltar']), m = MOTIVOS[i], r = m ? await pede('denunciar', { id: p.id, motivo: m[0] }) : null;
  if (r) await painel('Denunciar', [r.ok ? 'Denúncia enviada. Obrigado por avisar.' : r.motivo]); J.modo = 'mundo'; return { ok: true };
}
// uma pessoa na lista: nome, se está online e as ações principais; o que é raro ou sem volta (remover, bloquear) fica em "Mais"
function pessoa(p, acoes, raras = []) {
  const b = el('div', 'linha pes'), topo = el('div', 'pt'), feito = f => async () => { const r = await f(); if (r && r.ok === false) O.aviso = r.motivo; else O.aviso = ''; await atualizarListas(); };
  const nm = botao(p.nome, () => abrirPerfil(p.id, 'menu'), 'pfLink'); nm.title = 'Ver o perfil'; topo.append(nm); if (p.online != null) topo.append(el('span', 'st' + (p.online ? ' on' : ''), p.online ? 'online' : 'offline')); else if (p.estado) topo.append(el('span', 'st', p.estado)); b.append(topo);
  const ops = el('div', 'ops'); for (const [txt, f, off, cls] of acoes) ops.append(botao(txt, feito(f), cls || '', off)); if (acoes.length) b.append(ops);
  if (raras.length) { const d = recolhido('Mais', 'pes:' + p.id), o2 = el('div', 'ops'); for (const [txt, f] of raras) o2.append(botao(txt, feito(f))); d.append(o2); b.append(d); }
  return b;
}
// Perfil > Amigos: quem está jogando agora, pedir amizade e a lista de amigos (duelo, troca, histórico)
function telaAmigos(L, D) {
  const eu = O.conta, A = O.amigos || { amigos: [], recebidos: [], enviados: [], bloqueados: [] }, M = O.mundo;
  // 1.14: um mundo só. Aqui aparece quem está jogando agora; dá para duelar, trocar e pedir amizade sem código nem convite.
  const aqui = M ? M.membros.filter(p => p.id !== eu.id && M.presentes.includes(p.id)) : [], amigo = id => A.amigos.some(p => p.id === id) || A.enviados.some(p => p.id === id);
  L.append(el('h4', '', aqui.length ? `Jogando agora · ${aqui.length}` : 'Jogando agora'));
  for (const p of aqui) L.append(pessoa({ ...p, online: true }, [['Duelar', () => pede('pvp.convidar', { id: p.id })], ['Trocar', () => pede('troca.convidar', { id: p.id })], ...(doGrupo(p.id) ? [] : [['+ Grupo', () => pede('grupo.convidar', { id: p.id })]]), ...(amigo(p.id) ? [] : [['+ Amigo', () => pede('amigo.pedir', { id: p.id })]])]));
  if (!aqui.length) L.append(el('p', 'nota', M ? 'Só você por aqui agora.' : 'O mundo está cheio agora: você joga normalmente, só não vê os outros.'));
  L.append(el('h4', '', 'Adicionar amigo'));
  const busca = campo('Apelido completo (Nome#0000)'); L.append(busca, botao('Pedir amizade', async () => { const r = await pede('amigo.buscar', { nome: busca.valor() }); if (!r.ok) O.aviso = r.motivo; else { const p = await pede('amigo.pedir', { id: r.achado.id }); O.aviso = p.ok ? `Pedido enviado para ${r.achado.nome}.` : p.motivo; } atualizarListas(); }, 'pri'));
  D.append(el('h4', '', A.amigos.length ? `Amigos · ${A.amigos.length}` : 'Amigos'));
  for (const p of A.recebidos) D.append(pessoa({ ...p, online: null, estado: 'quer ser seu amigo' }, [['Aceitar', () => pede('amigo.responder', { id: p.id, aceitar: true }), false, 'pri'], ['Recusar', () => pede('amigo.responder', { id: p.id, aceitar: false })]], [['Bloquear', () => pede('amigo.bloquear', { id: p.id })], ['Denunciar', () => denunciar(p)]]));
  for (const p of A.amigos) D.append(pessoa(p, [['Duelar', () => pede('pvp.convidar', { id: p.id }), !p.online], ['Trocar', () => pede('troca.convidar', { id: p.id }), !p.online]], [['Remover', () => pede('amigo.remover', { id: p.id })], ['Bloquear', () => pede('amigo.bloquear', { id: p.id })], ['Denunciar', () => denunciar(p)]]));
  for (const p of A.enviados) D.append(pessoa({ ...p, online: null, estado: 'pedido enviado' }, [['Cancelar pedido', () => pede('amigo.remover', { id: p.id })]]));
  for (const p of A.bloqueados) D.append(pessoa({ ...p, online: null, estado: 'bloqueado' }, [['Desbloquear', () => pede('amigo.desbloquear', { id: p.id })]]));
  if (!A.amigos.length && !A.recebidos.length && !A.enviados.length) D.append(el('p', 'nota', 'Nenhum amigo ainda.'));
  D.append(botao('Histórico de duelos e trocas', async () => { const h = await pede('historico'); $('#mFechar').click(); J.modo = 'conversa'; await painel('Histórico', h.ok && h.lista.length ? h.lista.map(x => x.tipo === 'pvp' ? `Duelo com ${x.com}: ${x.venceu ? 'vitória' : 'derrota'} (${x.motivo})` : `Troca com ${x.com}: ${nomeDoRegistro(x.deu)} por ${nomeDoRegistro(x.recebeu)}`) : ['Nada ainda.']); J.modo = 'mundo'; }));
}
// Opções > Conta: o apelido, a senha e a saída; no modo solo, os dados deste aparelho. À direita, a versão e as atualizações.
function telaConta(L, D, refazer) {
  const eu = O.conta;
  L.append(el('h4', '', 'Conta'));
  if (O.disponivel === false) L.append(el('p', '', 'Modo solo: o progresso fica neste aparelho.'));
  else if (!eu) L.append(el('p', '', O.disponivel == null ? 'Procurando o servidor...' : 'Entrando...'));
  else if (O.tela === 'senha') {
    const a = campo('Senha atual', 'password', { autocomplete: 'current-password' }), n = campo('Senha nova', 'password', { autocomplete: 'new-password' }), ops = el('div', 'ops');
    ops.append(botao('Trocar senha', async () => { const r = await api('/api/senha', { atual: a.valor(), nova: n.valor() }); if (r.ok) { O.tela = 'inicio'; O.aviso = 'Senha trocada.'; O.token = r.token; guarda.set(CHAVE, r.token); if (!O.ws) conectar(r.token); } else O.aviso = r.motivo; refazer(); }, 'pri'), botao('Voltar', () => { O.tela = 'inicio'; O.aviso = ''; refazer(); }));
    L.append(a, n, ops);
  } else if (O.tela === 'apagar') {   // 0.26.0
    const a = campo('Sua senha', 'password', { autocomplete: 'current-password' }), ops = el('div', 'ops');
    ops.append(botao('Apagar para sempre', async () => {
      const m = J.modo; J.modo = 'conversa'; const certeza = await painel('Apagar a conta?', [`${eu.nome} some do jogo agora: criaturas, ouro, casa, amigos e recados.`, 'Ninguém consegue trazer de volta.'], ['Voltar', 'Apagar']); J.modo = m; if (certeza !== 1) return;
      const r = await api('/api/apagar', { senha: a.valor() }); if (!r.ok) { O.aviso = r.motivo; return refazer(); } O.tela = 'inicio'; await sairDaConta(); location.reload();
    }, 'perigo'), botao('Voltar', () => { O.tela = 'inicio'; O.aviso = ''; refazer(); }));
    L.append(el('p', '', 'Isto apaga a conta e tudo que está nela. Não dá para desfazer.'), a, ops);
  } else { const ops = el('div', 'ops'); ops.append(botao('Trocar senha', () => { O.tela = 'senha'; O.aviso = ''; refazer(); }), botao('Sair da conta', sairDaConta)); L.append(el('p', 'versao', eu.nome), ops, botao('Apagar a conta', () => { O.tela = 'apagar'; O.aviso = ''; refazer(); }, 'discreto')); }
  if (O.disponivel) L.append(linkRegras());
  if (!O.disponivel) L.append(el('h4', '', 'Dados deste aparelho'), botao('Apagar o progresso do modo solo', apagarSolo));
  atualizacoes(D, refazer);
}
// sub: 'amigos' ou 'conta' (as chaves de Opções)
export function desenharOnline(L, D, refazer, sub = 'amigos') {
  redesenharMenu = () => { const m = $('#menu'); if (!m.hidden && (m.dataset.aba === 'conf' || m.dataset.aba === 'perf') && (m.dataset.sub === 'amigos' || (m.dataset.sub === 'conta' && !m.querySelector('input:focus')))) refazer(); };
  if (sub === 'conta') telaConta(L, D, refazer);
  else if (O.disponivel === false) L.append(el('h4', '', 'Amigos'), el('p', '', 'Só no modo online.'), el('p', 'nota', 'Contas, amigos, duelos e trocas funcionam quando o jogo é aberto pelo endereço do servidor do Lumorya.'));
  else if (O.disponivel == null) L.append(el('p', '', 'Procurando o servidor...'));
  else if (!O.conta) L.append(el('p', '', 'Entrando...'));
  else telaAmigos(L, D);
  if (O.aviso) (sub === 'conta' ? L : D).prepend(el('p', 'aviso', O.aviso));
}
// guarda a aparência nova (na conta, se houver; no modo solo, na gravação local)
export async function salvarAparencia(v) { J.eu.visual = { ...J.eu.visual, ...v }; if (J.aoMudar) J.aoMudar(); if (!O.conta) return null; const r = await api('/api/aparencia', J.eu.visual); delete J.eu.visual.fixa; if (r && r.ok) O.conta.base = r.base; return r; }
export const visualFixo = () => (O.conta && O.conta.base) || null;
// ---------- Opções > Jogo: som, batalha, mapa e controle. As atualizações moram em Opções > Conta (e aqui também, quando a tela abre pelo lobby). ----------
async function apagarSolo() { $('#mFechar').click(); J.modo = 'conversa'; const i = await painel('Apagar tudo?', ['O progresso do modo solo deste aparelho será apagado. O progresso online não muda.'], ['Cancelar', 'Apagar']); J.modo = 'mundo'; if (i === 1) { try { localStorage.removeItem('lumorya-local'); } catch (e) { /* nada */ } location.reload(); } }
function atualizacoes(D, refazer) {
  const c = config(), s = O.servidor, emDia = O.disponivel && s.versao === VERSAO_JOGO;
  D.append(el('h4', '', 'Atualizações')); D.append(el('p', 'versao', 'Versão ' + VERSAO_JOGO + (emDia ? ' · em dia' : O.disponivel ? ' · há a ' + s.versao : '')));
  if (O.disponivel && s.protocolo !== PROTOCOLO) D.append(el('p', 'aviso', 'Esta versão não fala mais a língua do servidor: o modo online fica bloqueado até atualizar.'));
  if (O.disponivel && s.versao !== VERSAO_JOGO) D.append(botao(O.baixando != null ? `Baixando... ${O.baixando}%` : 'Baixar e instalar atualização', async () => {
    O.baixando = 0; refazer();
    try {
      const r = await fetch('/', { cache: 'no-store' }), leitor = r.body.getReader(), partes = []; let n = 0;
      for (;;) { const { done, value } = await leitor.read(); if (done) break; partes.push(value); n += value.length; O.baixando = Math.min(99, Math.round(n / s.tamanho * 100)); refazer(); }
      const tudo = new Uint8Array(n); let o = 0; for (const p of partes) { tudo.set(p, o); o += p.length; }
      if (sha256(tudo) !== s.sha256) throw new Error('integridade'); O.baixando = null; location.reload();   // no navegador, instalar é recarregar a página conferida
    } catch (e) { O.baixando = null; O.checado = e.message === 'integridade' ? 'O arquivo baixado não confere com o do servidor. Nada foi instalado; tente de novo.' : 'O download falhou. Tente de novo.'; refazer(); }
  }, 'pri', O.baixando != null));
  D.append(botao('Verificar atualizações', async () => { const ok = await detectar(); O.checado = ok ? (O.servidor.versao === VERSAO_JOGO ? 'Você já está na versão mais recente.' : `Há uma versão nova: ${O.servidor.versao}.`) : 'Não foi possível falar com o servidor a partir deste link.'; refazer(); }));
  if (O.checado) D.append(el('p', 'nota', O.checado));
  const auto = el('label', 'campo'), cb = Object.assign(el('input'), { type: 'checkbox', checked: c.autoChecar }); cb.onchange = () => salvarConfig({ ...config(), autoChecar: cb.checked }); auto.append(cb, el('span', '', 'Verificar ao abrir o jogo')); D.append(auto);
  {   // 1.16: as novidades ficam recolhidas (a versão atual primeiro; as anteriores, dentro)
    const lista = O.disponivel ? s.novidades : NOVIDADES, bloco = nv => { const d = el('div'); d.append(el('p', 'rot', `Versão ${nv.versao} · ${nv.data}`)); const ul = el('ul'); for (const i of nv.itens) ul.append(el('li', '', i)); d.append(ul); return d; };
    if (lista[0]) { const nov = recolhido('Novidades', 'novidades'); nov.append(bloco(lista[0])); if (lista.length > 1) { const mais = recolhido('Versões anteriores', 'novidades-antigas'); for (const nv of lista.slice(1)) mais.append(bloco(nv)); nov.append(mais); } D.append(nov); }
  }
}
// 0.30.0: o ícone do jogo na tela do aparelho. Some quando já está lá, e quando o navegador não tem como
const jaNaTela = () => navigator.standalone === true || ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches) && !document.fullscreenElement;
const daApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
function botaoDoIcone(L, refazer) {
  const toque = navigator.maxTouchPoints > 0; if (jaNaTela() || !(window.lyConvite || toque)) return;
  const b = botao('', async () => {
    if (window.lyConvite) { const q = window.lyConvite; window.lyConvite = null; try { await q.prompt(); await q.userChoice; } catch (e) { window.lyConvite = q; } return refazer(); }
    const passos = daApple() ? ['Toque em Compartilhar, no navegador.', 'Escolha “Adicionar à Tela de Início”.'] : ['Abra o menu do navegador.', 'Escolha “Adicionar à tela inicial”.'];
    await janela('Ícone na tela', 'iconeNaTela', (c, bs, fecha) => { const im = Object.assign(el('img'), { src: '/imagens/icone-192.png?1', alt: '' }), l = el('ol'); for (const p of passos) l.append(el('li', '', p)); c.append(im, l); bs.append(botao('Fechar', () => fecha(), 'pri')); });
  }, 'linha lc'), t = el('span', 't'), im = Object.assign(el('img', 'icj'), { src: '/imagens/icone-48.png?1', alt: '' });
  t.append(el('b', '', 'Ícone na tela'), el('span', '', 'Abre o jogo em tela cheia')); b.append(im, t, el('em', 'ir', 'Colocar')); L.append(b);
}
export function desenharConfig(L, D, refazer) {
  const c = config(), so = $('#menu').classList.contains('so');
  const marca = (cx, id, txt, ligado, guardar) => { const l = el('label', 'campo'), cb = Object.assign(el('input'), { type: 'checkbox', checked: ligado }); if (id) cb.id = id; cb.onchange = () => guardar(cb.checked); l.append(cb, el('span', '', txt)); cx.append(l); };
  const regua = (cx, nome, min, max, passo, v, txt, guardar, aoSoltar) => { const l = el('label', 'campo vol'), r = Object.assign(el('input'), { type: 'range', min, max, step: passo, value: v }), n = el('b', '', txt(v)); r.oninput = () => { n.textContent = txt(+r.value); guardar(+r.value); }; if (aoSoltar) r.onchange = aoSoltar; l.append(el('span', '', nome), r, n); cx.append(l); return r; };
  // 1.14: menos texto. Cada controle diz o que é no próprio nome; as explicações longas saíram.
  if (!so) { const b = botao('', () => J.abrirPersonagem(), 'linha lc'), t = el('span', 't'); t.append(el('b', '', 'Personagem'), el('span', '', 'O seu lumeiro e as peças ganhas')); b.append(elIcone('pessoas', '#22b8a6'), t, el('em', 'ir', 'Abrir')); L.append(b); }
  botaoDoIcone(L, refazer);
  // Som: volume geral, música, efeitos e som de fundo, mais o mudo. Fica guardado neste aparelho e vale na hora.
  L.append(el('h4', '', 'Som'));
  {
    const v = volumes(c), guardar = (k, x) => { const atual = volumes(config()); salvarConfig({ ...config(), vol: { geral: atual.geral, musica: atual.musica, efeitos: atual.efeitos, ambiente: atual.ambiente, [k]: x } }); ajustarVolumes(); };
    for (const [k, nome] of [['geral', 'Geral'], ['musica', 'Música'], ['efeitos', 'Efeitos'], ['ambiente', 'Fundo']]) regua(L, nome, 0, 100, 5, Math.round(v[k] * 100), x => x + '%', x => guardar(k, x / 100), () => tocar(k === 'musica' || k === 'ambiente' ? 'aviso' : 'moeda', k === 'musica' || k === 'ambiente' ? { bus: k } : {})).dataset.vol = k;   // soltar o controle dá uma amostra naquele volume
    marca(L, 'cfMudo', 'Sem som', v.mudo, x => { salvarConfig({ ...config(), mudo: x }); ajustarVolumes(); });
  }
  L.append(el('h4', '', 'Batalha'));
  { const g = el('div', 'marcas'); marca(g, 'cfCalmo', 'Reduzir animações', calmo(), x => salvarConfig({ ...config(), calmo: x })); marca(g, 'cfVibrar', 'Vibrar ao levar golpe', c.vibrar !== false, x => salvarConfig({ ...config(), vibrar: x })); L.append(g); }
  // Tela e controles (1.12): o que aparece no mapa, o zoom da câmera e o controle de toque. Tudo guardado neste aparelho.
  D.append(el('h4', '', 'Mapa'));
  {
    const p = prefs(), g = el('div', 'marcas'), hud = (id, k, txt) => marca(g, id, txt, p[k], x => guardarPrefs({ hud: { [k]: x } }));
    hud('cfMini', 'mini', 'Minimapa'); hud('cfRelogio', 'relogio', 'Relógio'); hud('cfObj', 'obj', 'Missões'); hud('cfLider', 'lider', 'Time na tela'); hud('cfRapidos', 'rapidos', 'Atalhos Time e Mochila'); if (O.conta) hud('cfChat', 'chat', 'Chat');
    marca(g, 'cfSeguir', 'Líder anda atrás de mim', c.seguir !== false, x => { salvarConfig({ ...config(), seguir: x }); J.seguir = x; }); D.append(g);
    const z = chaves(ZOOMS.map(v => [v, Math.round(v * 100) + '%']), p.zoom, v => { guardarPrefs({ zoom: v }); refazer(); }, 'filtro g4'); z.id = 'cfZoom'; D.append(el('p', 'rot', 'Zoom'), z);
    D.append(el('h4', '', 'Controle de toque'));
    regua(D, 'Tamanho', 80, 160, 8, p.joyTam, v => v + ' px', v => guardarPrefs({ joyTam: v })).id = 'cfJoyTam'; regua(D, 'Opacidade', 25, 100, 5, Math.round(p.joyOp * 100), v => v + '%', v => guardarPrefs({ joyOp: v / 100 })).id = 'cfJoyOp';
    marca(D, 'cfJoyDir', 'Controle à direita', p.joyDir, x => guardarPrefs({ joyDir: x }));
    if ($('#app').classList.contains('pc')) D.append(el('p', 'nota', 'Teclado: setas ou WASD, Espaço para agir, M para o menu, 1 a 6 para as abas, + e - para o zoom.'));
  }
  if (so) atualizacoes(D, refazer);   // pelo lobby não há chaves: a versão e as atualizações ficam nesta mesma tela
}
