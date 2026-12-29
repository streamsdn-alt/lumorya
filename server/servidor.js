// Servidor do Lumorya: entrega o jogo (HTML único), a API de contas e o WebSocket do modo online.
// Sem segredo no código: porta, arquivo do banco e caminho do HTML vêm do ambiente (ver server/iniciar.js e .env.exemplo).
import { PAGINA_REGRAS } from './pagina-regras.js';
import http from 'node:http';
import { WebSocketServer } from 'ws';
import { criarContas } from './contas.js';
import { criarSocial } from './social.js';
import { criarAudio } from './audio.js';
import { servirImagem, CARTAO } from './imagens.js';
import { criarPagina } from './pagina.js';
import { Sessao, mundoPadrao } from '../engine/sessao.js';
import { Aparicoes } from '../engine/aparicoes.js';
import { regiaoAberta } from '../content/desafios.js';
import { mapaDaRegiao, cidadeDe } from '../content/regioes.js';
import { MUNDO } from '../content/grupo.js';
import { AUSENTE } from '../content/caminhos.js';
import { VERSAO_JOGO, PROTOCOLO, NOVIDADES } from '../content/versao.js';

const CABECALHOS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'SAMEORIGIN', 'Cross-Origin-Opener-Policy': 'same-origin' };
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' ws: wss:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'";
const MAX_CORPO = 8192, MSG_POR_SEG = 40;
const LIMITE = 64 * 1024;   // posição máxima em pixels: folga para qualquer ilha (a primeira tem 320 × 288 quadros de 16)

export function criarServidor({ db, html = () => '<!DOCTYPE html><title>Lumorya</title>', agora = () => Date.now(), rng = Math.random, confiarProxy = false, audio = null, pulsoMs = 25000 } = {}) {
  const som = audio ? criarAudio(audio) : null;   // pasta dos sons (músicas e efeitos); sem ela, o jogo usa só os sons feitos na hora
  const listas = {}, aparicoes = { de: mapa => (listas[mapa] ||= new Aparicoes(mundoPadrao(mapa), rng, agora)) };   // as criaturas de cada ilha: uma lista só, igual para todos
  const contas = criarContas(db, agora), conexoes = new Map();   // conta → { ws, conta, ses, mundo, pos }
  const hub = {
    online: id => conexoes.has(id),
    curto(id) { const c = conexoes.get(id); if (c) c.curto = true; },   // esta página guarda nome e roupa de quem já viu
    sessao: id => conexoes.get(id)?.ses || null,
    avisar(id, msg) { const c = conexoes.get(id); if (c && c.ws.readyState === 1) c.ws.send(JSON.stringify(msg)); },
    avisarTodos(ids, msg) { const s = JSON.stringify(msg); for (const id of ids) { const c = conexoes.get(id); if (c && c.ws.readyState === 1) c.ws.send(s); } },   // o texto é montado uma vez só
    pos: id => conexoes.get(id)?.pos ?? null,
    mundoDe: id => conexoes.get(id)?.mundo ?? null,
    ligadoHa: id => { const c = conexoes.get(id); return c && c.desde ? Math.max(0, Math.round((agora() - c.desde) / 1000)) : 0; },
    noMundo: mid => [...conexoes.values()].filter(c => c.mundo === mid).map(c => c.conta.id),
    posicoes: mid => [...conexoes.values()].filter(c => c.mundo === mid && !c.ses.j.sala).map(c => [c.pos.x / 16, c.pos.y / 16]),   // em tiles; só serve para o boss não nascer em cima de ninguém
    porNoMundo(id, mid) { const c = conexoes.get(id); if (c) c.mundo = mid; },
    // muda o progresso de alguém que pode estar offline (crédito de duelo ou de chefe cooperativo)
    creditar(id, fn) { const c = conexoes.get(id); if (c) { fn(c.ses.j); contas.gravar(id, c.ses.j); c.ws.send(JSON.stringify({ t: 'estado', estado: c.ses.estado() })); } else { const linha = db.um('SELECT * FROM contas WHERE id = ?', id); if (!linha) return; const j = contas.jogador(linha); fn(j); contas.gravar(id, j); } },
    restaurar(id, j) { const c = conexoes.get(id); if (c) { for (const k of Object.keys(c.ses.j)) delete c.ses.j[k]; Object.assign(c.ses.j, j); } },
  };
  const social = criarSocial({ db, contas, hub, agora, rng });
  const ip = req => (confiarProxy && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress || '';

  // ---------- HTTP ----------
  const responder = (res, status, corpo, tipo = 'application/json; charset=utf-8', extra = {}) => { const b = typeof corpo === 'string' ? corpo : JSON.stringify(corpo); res.writeHead(status, { ...CABECALHOS, 'Content-Type': tipo, 'Content-Length': Buffer.byteLength(b), 'Cache-Control': 'no-store', ...extra }); res.end(b); };
  const lerCorpo = req => new Promise((ok, erro) => { let n = 0; const p = []; req.on('data', d => { n += d.length; if (n > MAX_CORPO) { erro(new Error('grande')); req.destroy(); } else p.push(d); }); req.on('end', () => { try { ok(JSON.parse(Buffer.concat(p).toString('utf8') || '{}')); } catch (e) { erro(e); } }); req.on('error', erro); });
  const tokenDe = req => { const a = String(req.headers.authorization || ''); return a.startsWith('Bearer ') ? a.slice(7) : ''; };
  const pagina = criarPagina(html), versao = () => { return { ok: true, versao: VERSAO_JOGO, protocolo: PROTOCOLO, novidades: NOVIDADES, tamanho: pagina.tamanho(), sha256: pagina.soma() }; };
  const srv = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x'), rota = url.pathname;
      if (req.method === 'GET' && (rota === '/' || rota === '/index.html')) return responder(res, 200, pagina.casca(), 'text/html; charset=utf-8', { 'Content-Security-Policy': CSP });
      if (req.method === 'GET' && rota === '/regras') return responder(res, 200, PAGINA_REGRAS, 'text/html; charset=utf-8', { 'Content-Security-Policy': CSP });
      if (req.method === 'GET' && rota === '/favicon.ico') { res.writeHead(204, CABECALHOS); return res.end(); }
      if (req.method === 'GET' && rota === '/lumorya.webmanifest') return responder(res, 200, CARTAO, 'application/manifest+json; charset=utf-8');
      if (req.method === 'GET' && rota === '/saude') return responder(res, 200, { ok: true, online: conexoes.size, avisa: true });
      if (req.method === 'GET' && rota === '/api/versao') return responder(res, 200, versao());
      if (req.method === 'GET' && pagina.servir(req, res, rota, CABECALHOS)) return;
      if (req.method === 'GET' && servirImagem(req, res, rota, CABECALHOS)) return;
      if (req.method === 'GET' && som && som.servir(req, res, rota, CABECALHOS)) return;
      if (req.method === 'GET' && rota === '/api/eu') { const c = contas.porToken(tokenDe(req)); return c ? responder(res, 200, { ok: true, conta: contas.publico(c) }) : responder(res, 401, { ok: false, motivo: 'Sessão expirada. Entre de novo.' }); }
      if (req.method !== 'POST' || !rota.startsWith('/api/')) return responder(res, 404, { ok: false, motivo: 'Não encontrado.' });
      if (!String(req.headers['content-type'] || '').startsWith('application/json')) return responder(res, 415, { ok: false, motivo: 'Envie JSON.' });
      const origem = req.headers.origin; if (origem && new URL(origem).host !== req.headers.host) return responder(res, 403, { ok: false, motivo: 'Origem não permitida.' });
      const corpo = await lerCorpo(req); let r;
      if (rota === '/api/conta') r = contas.criar(corpo);
      else if (rota === '/api/entrar') r = contas.entrar(corpo, ip(req));
      else if (rota === '/api/recuperar') r = contas.recuperar(corpo, ip(req));
      else {
        const c = contas.porToken(tokenDe(req)); if (!c) return responder(res, 401, { ok: false, motivo: 'Sessão expirada. Entre de novo.' });
        if (rota === '/api/sair') { r = contas.sair(tokenDe(req)); const k = conexoes.get(c.id); if (k) k.ws.close(4001, 'saiu'); }
        else if (rota === '/api/senha') { r = contas.trocarSenha(c, corpo); if (r.ok) { const k = conexoes.get(c.id); if (k) k.ws.close(4001, 'senha trocada'); } }
        else if (rota === '/api/apagar') r = contas.apagar(c, corpo, () => largarTudo(c.id));
        else if (rota === '/api/aparencia') { r = contas.aparencia(c, corpo); const k = conexoes.get(c.id); if (k) k.conta = contas.publico(db.um('SELECT * FROM contas WHERE id = ?', c.id)); }
        else return responder(res, 404, { ok: false, motivo: 'Não encontrado.' });
      }
      responder(res, r.ok ? 200 : 400, r);
    } catch (e) { responder(res, 400, { ok: false, motivo: 'Pedido inválido.' }); }
  });

  // ---------- WebSocket ----------
  const wss = new WebSocketServer({ server: srv, path: '/ws', maxPayload: 16384, perMessageDeflate: { threshold: 2048, serverNoContextTakeover: true, clientNoContextTakeover: true, concurrencyLimit: 4, zlibDeflateOptions: { level: 3 } } });
  const lider = m => m && m.hp > 0 ? { sp: m.sp, est: m.est, shiny: !!m.shiny } : null;   // fase 8: o líder de cada um aparece andando atrás dele
  const presenca = c => ({ id: c.conta.id, nome: c.conta.nome, aparencia: c.conta.aparencia, lider: lider(c.ses.j.time[0]), monta: c.ses.montado(), ...c.pos, sala: social.V.sala(c.conta.id), mapa: c.ses.j.mapa, tenda: social.Te.vista(c.conta.id) });   // a sala é a da gravação (a casa de cada um é uma sala só dela): só aparece quem está na mesma
  // 0.11.0: cada passo vai na hora para quem está perto; quem está longe recebe de tempos em tempos (o mapa e a lista precisam). Assim cabe muita gente.
  const lugarDe = c => social.V.sala(c.conta.id) + '|' + c.ses.j.mapa;
  function espalhar(c) {
    const p = presenca(c), { nome, aparencia, lider: l, monta, sala, mapa, tenda, ...leve } = p, quem = JSON.stringify([nome, aparencia, l, monta, sala, mapa, tenda]), msg = JSON.stringify({ t: 'pos', ...p }), curta = JSON.stringify({ t: 'pos', ...leve }), h = Date.now(), rec = c.enviado ||= new Map(), lugar = lugarDe(c), mudou = c.lugar !== lugar; c.lugar = lugar; let juntos = 0;   // mudou: entrou ou saiu de uma sala, todos ficam sabendo na hora
    for (const o of conexoes.values()) {
      if (o === c || o.mundo !== c.mundo || o.ws.readyState !== 1) continue; const r = rec.get(o.conta.id) || { t: 0, perto: false }, perto = lugarDe(o) === lugar && (!!p.sala || Math.abs(o.pos.x - p.x) + Math.abs(o.pos.y - p.y) < MUNDO.perto * 2); if (perto) juntos++;
      if (!mudou && perto === r.perto && h - r.t < (perto ? (c.juntos > MUNDO.cheio ? c.juntos * MUNDO.folgaMs : 0) : MUNDO.longeMs)) continue; const sabe = o.curto && r.ws === o.ws && r.quem === quem; rec.set(o.conta.id, { t: h, perto, quem, ws: o.ws }); o.ws.send(sabe ? curta : msg);   // nome, roupa, companheiro e sala só vão de novo quando mudam (ou para página antiga, que não os guarda)
    }
    c.juntos = juntos;
  }
  // 0.26.0: quem apaga a conta sai do duelo, da visita, da loja, do grupo e do clã antes, para ninguém ficar esperando por quem não existe mais
  function largarTudo(id) {
    const k = conexoes.get(id); if (k) { k.substituida = true; k.ses.largar(); } social.P.saiu(id); social.V.saiu(id); social.Te.sair(id); social.B.esquecer(id); social.Cl.sair(id); social.G.sair(id);
    if (k) { const mid = k.mundo; conexoes.delete(id); if (mid) hub.avisarTodos(hub.noMundo(mid), { t: 'saiu', id }); k.ws.close(4001, 'conta apagada'); }
  }
  const saiuEm = new Map();   // conta → quando saiu
  wss.on('connection', (ws, req) => {
    ws.vivo = true; ws.on('pong', () => { ws.vivo = true; });
    const origem = req.headers.origin; if (origem) { try { if (new URL(origem).host !== req.headers.host) return ws.close(4003, 'origem'); } catch (e) { return ws.close(4003, 'origem'); } }
    let c = null, janela = 0, n = 0; const prazo = setTimeout(() => { if (!c) ws.close(4000, 'sem entrada'); }, 8000);
    const manda = o => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
    // nada que chegue por aqui pode derrubar o servidor: o que der errado é ignorado e anotado
    ws.on('message', dados => { receber(dados).catch(e => console.error('mensagem recusada:', e && e.message)); });
    const receber = async dados => {
      if (c && c.substituida) return;   // a conta entrou em outro aparelho: este aqui não manda mais nada (senão gravaria o progresso velho por cima do novo)
      const t0 = Math.floor(agora() / 1000); if (t0 !== janela) { janela = t0; n = 0; } if (++n > MSG_POR_SEG) return ws.close(4008, 'rápido demais');
      let m; try { m = JSON.parse(dados.toString('utf8')); } catch (e) { return; } if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
      if (!c) {   // a primeira mensagem tem de ser a entrada, com o token da sessão
        if (m.t !== 'entrar') return; clearTimeout(prazo);
        if (m.protocolo !== PROTOCOLO) { manda({ t: 'recusado', motivo: 'Seu jogo está desatualizado. Atualize para entrar online.', protocolo: PROTOCOLO }); return ws.close(4002, 'protocolo'); }
        const linha = contas.porToken(m.token); if (!linha) { manda({ t: 'recusado', motivo: 'Sessão expirada. Entre de novo.' }); return ws.close(4001, 'token'); }
        const velha = conexoes.get(linha.id); if (velha) { velha.substituida = true; contas.gravar(linha.id, velha.ses.j); velha.ses.largar(); social.M.apagarLuzes(linha.id); velha.ws.close(4004, 'entrou em outro lugar'); social.P.saiu(linha.id); }
        const ses = new Sessao(contas.jogador(linha), rng, { agora, aparicoes, ...social.M.ganchos(linha.id) });
        c = { ws, conta: contas.publico(linha), ses, curto: m.curto === true, mundo: null, pos: { x: 0, y: 0, dir: 0, and: false, reg: ses.regiao } }; conexoes.set(linha.id, c);
        c.desde = agora();   // 1.14: o tempo de jogo da conta é o tempo ligado ao servidor (somado quando a ligação fecha)
        manda({ t: 'bemvindo', conta: c.conta, estado: ses.estado(), versao: VERSAO_JOGO, tempoJogo: linha.tempo_jogo || 0, agora: agora() });
        if (!velha && agora() - (saiuEm.get(linha.id) || 0) > 120000) for (const p of social.A.lista(linha.id).amigos) if (p.online) hub.avisar(p.id, { t: 'amigo.entrou', id: linha.id, nome: c.conta.nome });   // 1.18: os amigos ficam sabendo (uma queda rápida de conexão não conta)
        social.L.entregar(linha.id); social.B.recados(linha.id); { const n = social.Te.novos(linha.id); if (n) hub.avisar(linha.id, { t: 'tenda.recado', n }); }
        social.M.chegar(linha.id); social.Cl.avisar(linha.id); return void social.G.entrou(linha.id);   // 1.14: todo mundo entra no mundo único ao conectar (quem já está lá recebe o aviso; quem chegou recebe a lista)
      }
      const eu = c.conta.id;
      if (m.t === 'pos') {   // presença no mundo: só repassa para quem está no mesmo mundo; a posição não vale para regras
        const reg = mapaDaRegiao(m.reg) === c.ses.j.mapa && regiaoAberta(c.ses.j, m.reg) ? m.reg : mapaDaRegiao(c.pos.reg) === c.ses.j.mapa ? c.pos.reg : cidadeDe(c.ses.j.mapa);   // só vale região da ilha onde a conta está (1.16)
        c.pos = { x: Math.max(0, Math.min(LIMITE, Number(m.x) || 0)), y: Math.max(0, Math.min(LIMITE, Number(m.y) || 0)), dir: [0, 1, 2, 3].includes(m.dir) ? m.dir : 0, and: !!m.and, ...(m.sen === true && !m.and ? { sen: true } : {}), ...(m.aw === true && !m.and ? { aw: true } : {}), reg, ...(c.ses.j.sala === 'rua' && Number.isInteger(m.lote) ? { lote: m.lote } : {}) };   // lote (1.22): o terreno da rua em que a pessoa está
        c.falou = Date.now(); c.ses.andar(c.pos.x, c.pos.y);
        if ((m.sala || null) === social.V.sala(eu) && !String(m.sala || '').startsWith('casa:') || m.sala === 'casa:' + eu && c.ses.j.sala === 'casa') if (mapaDaRegiao(m.reg) === c.ses.j.mapa) c.ses.guardarLugar(c.pos.x, c.pos.y, c.pos.dir, c.pos.lote);   // 0.8.4: quem sai volta aqui. Na casa dos outros não guarda: volta para onde estava antes da visita
        if (c.mundo) espalhar(c);
        return;
      }
      let r;
      try {
        const S = social;
        if (m.t === 'jogo' && m.metodo === 'andar') r = { ok: true };   // no online a distância é medida aqui, pela presença
        else if (m.t === 'jogo') { if (S.ocupado(eu)) r = { ok: false, motivo: 'Termine o duelo ou a troca primeiro.' }; else { r = c.ses.chamar(String(m.metodo), Array.isArray(m.args) ? m.args : []); contas.gravar(eu, c.ses.j); S.V.conferir(eu, String(m.metodo)); } return manda({ n: m.n, r, estado: c.ses.estado() }); }
        else if (m.t === 'amigos') r = S.A.lista(eu);
        else if (m.t === 'amigo.buscar') r = S.A.buscar(eu, m.nome);
        else if (m.t === 'amigo.pedir') r = S.A.pedir(eu, m.id);
        else if (m.t === 'amigo.responder') r = S.A.responder(eu, m.id, !!m.aceitar);
        else if (m.t === 'amigo.remover') r = S.A.remover(eu, m.id);
        else if (m.t === 'amigo.bloquear') r = S.A.bloquear(eu, m.id);
        else if (m.t === 'amigo.desbloquear') r = S.A.desbloquear(eu, m.id);
        else if (m.t === 'mundos') r = S.M.meus(eu);
        else if (m.t === 'mundo.criar') r = S.M.criar(eu, m.nome);
        else if (m.t === 'mundo.entrar') r = S.M.entrar(eu, m.codigo);
        else if (m.t === 'mundo.sair') r = S.M.sair(eu);
        else if (m.t === 'mundo.abandonar') r = S.M.abandonar(eu, m.id);
        else if (m.t === 'mundo.convidar') r = S.M.convidar(eu, m.id);
        else if (m.t === 'mundo.pedir') r = S.M.pedirEntrada(eu, m.id);
        else if (m.t === 'mundo.quem') r = { ok: true, lista: c.mundo ? hub.noMundo(c.mundo).filter(o => o !== eu).map(o => presenca(conexoes.get(o))) : [] };
        else if (m.t === 'pvp.convidar') r = S.P.convidar(eu, m.id, 'pvp');
        else if (m.t === 'pvp.responder') r = S.P.aceitar(eu, m.de, 'pvp', !!m.aceitar);
        else if (m.t === 'pvp.acao') r = await S.P.acao(eu, m.a);
        else if (m.t === 'troca.convidar') r = S.P.convidar(eu, m.id, 'troca');
        else if (m.t === 'troca.responder') r = S.P.aceitar(eu, m.de, 'troca', !!m.aceitar);
        else if (m.t === 'troca.oferecer') r = S.T.oferecer(eu, m.criatura);
        else if (m.t === 'troca.confirmar') r = S.T.confirmar(eu);
        else if (m.t === 'troca.cancelar') r = S.T.cancelar(eu);
        else if (m.t === 'banca.ver') r = S.B.ver(eu);
        else if (m.t === 'banca.por') r = S.B.por(eu, m);
        else if (m.t === 'banca.tirar') r = S.B.tirar(eu, m.id);
        else if (m.t === 'banca.comprar') r = S.B.comprar(eu, m.id);
        else if (m.t === 'tenda.minha') r = S.Te.minha(eu);
        else if (m.t === 'tenda.por') r = S.Te.por(eu, m);
        else if (m.t === 'tenda.tirar') r = S.Te.tirar(eu, m.id);
        else if (m.t === 'tenda.abrir') { r = S.Te.abrir(eu); if (r.ok) Object.assign(c.pos, { x: r.x, y: r.y, dir: 0, and: false }); }
        else if (m.t === 'tenda.fechar') r = S.Te.fechar(eu);
        else if (m.t === 'tenda.ver') r = S.Te.ver(eu, m.id);
        else if (m.t === 'tenda.vitrine') r = S.Te.vitrine(eu, m.id);
        else if (m.t === 'tenda.propor') r = S.Te.propor(eu, m);
        else if (m.t === 'tenda.recados') r = S.Te.recados(eu);
        else if (m.t === 'tenda.responder') r = S.Te.responder(eu, m.id, m.aceitar === true);
        else if (m.t === 'tenda.buscar') r = S.Te.buscar(eu, m.id);
        else if (m.t === 'tenda.comprar') r = S.Te.comprar(eu, m.dono, m.id);
        else if (m.t === 'loja.ver') r = S.L.ver(eu);
        else if (m.t === 'loja.comprar') r = S.L.comprar(eu, m.id);
        else if (m.t === 'cla.ver') r = S.Cl.ver(eu);
        else if (m.t === 'cla.criar') r = S.Cl.criar(eu, m.nome);
        else if (m.t === 'cla.convidar') r = S.Cl.convidar(eu, m.nome);
        else if (m.t === 'cla.responder') r = S.Cl.responder(eu, m.de, !!m.aceitar);
        else if (m.t === 'cla.papel') r = S.Cl.papel(eu, m.id, m.papel);
        else if (m.t === 'cla.passar') r = S.Cl.passar(eu, m.id);
        else if (m.t === 'cla.tirar') r = S.Cl.tirar(eu, m.id);
        else if (m.t === 'cla.sair') r = S.Cl.sair(eu);
        else if (m.t === 'cla.ranking') r = S.Cl.ranking(eu);
        else if (m.t === 'grupo.ver') r = S.G.ver(eu);
        else if (m.t === 'grupo.convidar') r = S.G.convidar(eu, m.id);
        else if (m.t === 'grupo.responder') r = S.G.responder(eu, m.de, !!m.aceitar);
        else if (m.t === 'grupo.sair') r = S.G.sair(eu);
        else if (m.t === 'grupo.tirar') r = S.G.tirar(eu, m.id);
        else if (m.t === 'grupo.opcoes') r = S.G.opcoes(eu);
        else if (m.t === 'grupo.cacar') r = S.G.cacar(eu, String(m.regiao));
        else if (m.t === 'grupo.pararCacada') r = S.G.pararCacada(eu);
        else if (m.t === 'gesto') r = S.L.gesto(eu, m.g);
        else if (m.t === 'visita.convidar') r = S.P.convidar(eu, m.id, 'visita');
        else if (m.t === 'visita.responder') r = S.P.aceitar(eu, m.de, 'visita', !!m.aceitar);
        else if (m.t === 'visita.sair') r = S.V.sair(eu);
        else if (m.t === 'visita.tirar') r = S.V.tirar(eu, m.id);
        else if (m.t === 'visita.quem') r = S.V.quem(eu);
        else if (m.t === 'rua') r = S.Rua.rua(eu);
        else if (m.t === 'visita.bater') r = S.Rua.bater(eu, m.id);
        else if (m.t === 'visita.abrir') r = S.Rua.abrir(eu, m.de, !!m.aceitar);
        else if (m.t === 'correio.ver') r = S.Rua.K.ver(eu);
        else if (m.t === 'correio.pode') r = S.Rua.K.pode(eu, m.id);
        else if (m.t === 'correio.mandar') r = S.Rua.K.mandar(eu, m.id, m.texto);
        else if (m.t === 'correio.presente') r = S.Rua.K.presentear(eu, m.id);
        else if (m.t === 'correio.abrir') r = S.Rua.K.abrir(eu, m.id);
        else if (m.t === 'ranking') r = S.Rua.ranking(eu);
        else if (m.t === 'perfil') { r = S.perfil(eu, m.id); if (r.ok && !r.eu) r.loja = S.Te.quantas(m.id); }
        else if (m.t === 'historico') r = S.P.historico(eu);
        else if (m.t === 'chat.dizer') r = S.C.dizer(eu, m.texto, m.canal);
        else if (m.t === 'denunciar') r = S.C.denunciar(eu, m.id, m.motivo);
        else if (m.t === 'chat.recentes') r = S.C.recentes(eu);
        else r = { ok: false, motivo: 'Pedido desconhecido.' };
      } catch (e) { r = { ok: false, motivo: 'Pedido inválido.' }; }
      manda({ n: m.n, r }); if (r && r.ok && c.mundo && /^tenda\.(por|tirar|abrir|fechar)$/.test(m.t)) espalhar(c); else if (r && r.ok && (m.t === 'tenda.comprar' || m.t === 'tenda.buscar')) { const d = conexoes.get(Number(r.dono || m.dono)); if (d) espalhar(d); }
    };
    ws.on('close', () => {
      clearTimeout(prazo); if (!c) return; const eu = c.conta.id; if (!c.substituida) contas.gravar(eu, c.ses.j);   // quem foi substituído já foi gravado na hora da troca de aparelho
      if (c.desde) db.faz('UPDATE contas SET tempo_jogo = tempo_jogo + ? WHERE id = ?', Math.max(0, Math.round((agora() - c.desde) / 1000)), eu);
      if (c.substituida) return; c.ses.largar(); social.M.apagarLuzes(eu);
      social.P.saiu(eu); social.Te.sair(eu); saiuEm.set(eu, agora()); const mid = c.mundo; conexoes.delete(eu); if (mid) hub.avisarTodos(hub.noMundo(mid), { t: 'saiu', id: eu }); social.G.saiu(eu);
    });
    ws.on('error', () => {});
  });
  const faxina = setInterval(() => { try { contas.limparSessoes(); contas.limparTentativas(); } catch (e) { console.error('faxina:', e.message); } }, 3600000); faxina.unref();
  // 0.20.0: quem saiu da aba mas segue conectado para de mandar a posição; o servidor conta aos outros que ele está ali, cochilando
  const cochilo = setInterval(() => { const h = Date.now(); for (const c of conexoes.values()) if (c.mundo && c.falou && h - c.falou > AUSENTE.silencio * 1000) { c.pos = { ...c.pos, and: false, aw: true }; espalhar(c); } }, 5000); cochilo.unref();
  // 0.28.0: quem perdeu a internet sem avisar não fica de fantasma no mapa, no grupo ou na loja: duas chamadas sem resposta e a ligação é fechada
  const pulso = setInterval(() => { for (const w of wss.clients) { if (!w.vivo) { w.terminate(); continue; } w.vivo = false; try { w.ping(); } catch (e) { /* fechando */ } } }, pulsoMs); pulso.unref();
  const relogio = setInterval(() => { try { social.G.passo(); } catch (e) { console.error('relógio do grupo:', e.message); } }, 5000); relogio.unref();   // 0.11.0: abre e fecha a Vigília e a Disputa
  const manutencao = seg => { for (const c of conexoes.values()) hub.avisar(c.conta.id, { t: 'manutencao', seg }); return conexoes.size; };   // 1.18: a instalação avisa quem está jogando antes de reiniciar
  let rede0 = 0; const rede = zera => { let t = 0; for (const w of wss.clients) t += w._socket ? w._socket.bytesWritten : 0; if (zera) rede0 = t; return t - rede0; };   // o que saiu de verdade pela rede (tools/carga.mjs)
  return { rede, http: srv, aparicoes, contas, social, hub, manutencao, fechar: () => new Promise(ok => { clearInterval(faxina); clearInterval(relogio); clearInterval(cochilo); clearInterval(pulso); for (const w of wss.clients) w.terminate(); wss.close(() => srv.close(() => ok())); }) };
}
