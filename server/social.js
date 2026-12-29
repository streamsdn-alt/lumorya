// Amigos, mundos cooperativos, duelos amistosos e trocas. Recebe o "hub" do servidor (conexões abertas) e o banco.
import { randomBytes } from 'node:crypto';
import { criarBatalha, resolverTurno, substituir, ativo } from '../engine/combate.js';
import { atributos, forma } from '../engine/criatura.js';
import { obedece, cabe, afinar } from '../engine/lumbra.js';
import { ITENS } from '../content/itens.js';
import { SALAS } from '../content/interiores.js';
import { BANCA, MOEDA } from '../content/regras.js';
import { TENDA } from '../content/tenda.js';
import { vagaEm } from '../engine/tenda.js';
import { aoTrocar } from '../engine/vinculo.js';
import { HABILIDADES } from '../content/habilidades.js';
import { diaReal } from '../engine/jogador.js';
import { REGIOES } from '../content/regioes.js';
import { noNivel } from '../content/desafios.js';
import { CHAT, limparFala } from '../content/chat.js';
import { suavizar, MOTIVOS, DENUNCIA } from '../content/palavras.js';
import { perfilDe, resumoDe } from '../engine/perfil.js';
import { ajudou } from '../engine/caca.js';
import { criarRua } from './rua.js';
import { criarLoja } from './loja.js';
import { premiarRaid } from '../engine/sessao.js';
import { receberAstro, nomeDoAstro } from '../engine/raid.js';
import { ehGaleria } from '../content/galeria.js';
import { MUNDO } from '../content/grupo.js';
import { criarGrupos } from './grupo.js';
import { Pares } from '../engine/lembrancas.js';
import { LEMBRANCA_REGRA } from '../content/lembrancas.js';
import { criarClas } from './clas.js';

const nao = motivo => ({ ok: false, motivo });
const MAX_AMIGOS = 100, TURNO_MS = 60000;
export const MUNDO_UNICO = 'LUMORYA', SO_UM = 'Lumorya agora é um mundo só: todo mundo joga junto.';
const copia = o => JSON.parse(JSON.stringify(o));

export function criarSocial({ db, contas, hub, agora, rng }) {
  const { direitos } = contas;
  const pub = id => { const c = db.um('SELECT * FROM contas WHERE id = ?', id); return c ? { ...contas.publico(c), online: hub.online(id) } : null; };
  const rel = (a, b) => { const r = db.um('SELECT estado FROM amizades WHERE a = ? AND b = ?', a, b); return r ? r.estado : null; };
  const amigos = (a, b) => rel(a, b) === 'aceito' && rel(b, a) === 'aceito';
  const bloqueio = (a, b) => rel(a, b) === 'bloqueado' || rel(b, a) === 'bloqueado';

  // ---------- amigos ----------
  const A = {
    lista(eu) {
      const linhas = db.todos('SELECT a, b, estado FROM amizades WHERE a = ? OR b = ?', eu, eu), out = { amigos: [], recebidos: [], enviados: [], bloqueados: [] };
      for (const l of linhas) {
        if (l.estado === 'aceito' && l.a === eu) out.amigos.push({ ...pub(l.b), mundo: hub.mundoDe(l.b) != null });
        else if (l.estado === 'pedido') (l.a === eu ? out.enviados : out.recebidos).push(pub(l.a === eu ? l.b : l.a));
        else if (l.estado === 'bloqueado' && l.a === eu) out.bloqueados.push(pub(l.b));
      }
      return { ok: true, ...out };
    },
    buscar(eu, nome) {
      const m = /^(.{3,16})#(\d{4})$/u.exec(String(nome || '').trim()); if (!m) return nao('Escreva o apelido completo, com o número: Nome#0000.');
      const c = db.um('SELECT id FROM contas WHERE apelido = ? COLLATE NOCASE AND tag = ?', m[1].trim(), m[2]);
      if (!c || c.id === eu || rel(c.id, eu) === 'bloqueado') return nao('Ninguém com esse apelido.');
      return { ok: true, achado: pub(c.id), relacao: amigos(eu, c.id) ? 'amigo' : rel(eu, c.id) || (rel(c.id, eu) === 'pedido' ? 'recebido' : null) };
    },
    pedir(eu, id) {
      id = Number(id); if (!pub(id) || id === eu) return nao('Jogador não encontrado.'); if (bloqueio(eu, id)) return nao('Não foi possível enviar o pedido.');
      if (amigos(eu, id)) return nao('Vocês já são amigos.'); if (rel(eu, id) === 'pedido') return nao('Pedido já enviado.');
      if (db.um("SELECT COUNT(*) n FROM amizades WHERE a = ? AND estado != 'bloqueado'", eu).n >= MAX_AMIGOS) return nao('Lista de amigos cheia.');
      if (rel(id, eu) === 'pedido') return A.responder(eu, id, true);   // os dois pediram: vira amizade
      db.faz("INSERT OR REPLACE INTO amizades (a, b, estado, quando) VALUES (?, ?, 'pedido', ?)", eu, id, agora()); hub.avisar(id, { t: 'amigos' }); return { ok: true };
    },
    responder(eu, id, aceitar) {
      id = Number(id); if (rel(id, eu) !== 'pedido') return nao('Esse pedido não existe mais.');
      db.transacao(() => { db.faz('DELETE FROM amizades WHERE a = ? AND b = ?', id, eu); if (aceitar) for (const [x, y] of [[eu, id], [id, eu]]) db.faz("INSERT OR REPLACE INTO amizades (a, b, estado, quando) VALUES (?, ?, 'aceito', ?)", x, y, agora()); });
      hub.avisar(id, { t: 'amigos' }); return { ok: true };
    },
    remover(eu, id) { id = Number(id); db.transacao(() => { db.faz("DELETE FROM amizades WHERE a = ? AND b = ? AND estado != 'bloqueado'", eu, id); db.faz("DELETE FROM amizades WHERE a = ? AND b = ? AND estado != 'bloqueado'", id, eu); }); hub.avisar(id, { t: 'amigos' }); return { ok: true }; },
    bloquear(eu, id) { id = Number(id); if (!pub(id) || id === eu) return nao('Jogador não encontrado.'); db.transacao(() => { db.faz("DELETE FROM amizades WHERE a = ? AND b = ? AND estado != 'bloqueado'", id, eu); db.faz("INSERT OR REPLACE INTO amizades (a, b, estado, quando) VALUES (?, ?, 'bloqueado', ?)", eu, id, agora()); }); hub.avisar(id, { t: 'amigos' }); return { ok: true }; },
    desbloquear(eu, id) { db.faz("DELETE FROM amizades WHERE a = ? AND b = ? AND estado = 'bloqueado'", eu, Number(id)); return { ok: true }; },
  };

  // ---------- mundos ----------
  // estado do mundo (separado do progresso de cada um): chefes do dia com vida compartilhada e quem ajudou
  const lerMundo = id => { const m = db.um('SELECT * FROM mundos WHERE id = ?', id); return m && { ...m, estado: JSON.parse(m.estado) }; };
  const gravarEstado = (id, e) => db.faz('UPDATE mundos SET estado = ? WHERE id = ?', JSON.stringify(e), id);
  const membros = id => db.todos('SELECT conta FROM membros WHERE mundo = ?', id).map(l => l.conta);
  // 0.11.0: só quem está jogando (a lista de todas as contas crescia para sempre). Com muita gente chegando junta, um aviso só para todas
  const vista = m => { const l = hub.noMundo(m.id); return { id: m.id, nome: m.nome, codigo: m.codigo, dono: m.dono, membros: l.map(pub), presentes: l }; };
  let espera = null; const contarMundo = id => { espera = null; const m = lerMundo(id); if (m) hub.avisarTodos(hub.noMundo(id), { t: 'mundo', mundo: vista(m) }); };
  const avisarMundo = id => { if (hub.noMundo(id).length < MUNDO.cheio) return contarMundo(id); if (!espera) { espera = setTimeout(() => { try { contarMundo(id); } catch (e) { /* o servidor fechou nesse meio tempo */ } }, 1000); espera.unref(); } };
  const pares = new Pares();
  const M = {
    // 1.14: o Lumorya é um mundo só. Toda conta entra nele sozinha ao conectar; não há mais mundo privado, código de convite nem "sair do mundo".
    // Os pedidos antigos (criar, entrar com código) continuam respondendo, para a página da 1.13 que estiver aberta na hora da troca: caem todos no mundo único.
    unico() { const l = db.um('SELECT id FROM mundos WHERE codigo = ?', MUNDO_UNICO); if (l) return l.id; return Number(db.faz('INSERT INTO mundos (codigo, nome, dono, criado) VALUES (?, ?, 0, ?)', MUNDO_UNICO, 'Lumorya', agora()).lastInsertRowid); },
    chegar(eu) {
      const id = M.unico(); if (hub.mundoDe(eu) === id) return vista(lerMundo(id), eu);
      if (hub.noMundo(id).length >= MUNDO.max) return null;   // teto de segurança: quem não couber joga sem ver os outros
      if (!membros(id).includes(eu)) db.faz('INSERT INTO membros (mundo, conta) VALUES (?, ?)', id, eu);
      hub.porNoMundo(eu, id); avisarMundo(id); return vista(lerMundo(id), eu);
    },
    meus(eu) { return { ok: true, lista: [], atual: hub.mundoDe(eu) }; },
    criar(eu) { return M.entrar(eu); },
    entrar(eu) { const m = M.chegar(eu); return m ? { ok: true, mundo: m } : nao('O mundo está cheio agora. Tente de novo daqui a pouco.'); },
    sair() { return nao(SO_UM); }, abandonar() { return nao(SO_UM); }, convidar() { return nao(SO_UM); }, pedirEntrada() { return nao(SO_UM); },
    mostrarLuz(eu, o) { const s = hub.sessao(eu), mid = hub.mundoDe(eu); if (s && mid) for (const c of hub.noMundo(mid)) if (c !== eu && (hub.sessao(c) || { j: {} }).j.mapa === s.j.mapa) hub.avisar(c, { t: 'luz', de: eu, ...o }); },
    apagarLuzes(eu) { for (const id of pares.apagar(String(eu))) M.mostrarLuz(eu, { id, apaga: true }); },
    // ganchos da Sessao para o mundo vivo: num mundo com amigos, os bosses (e a vida deles) são do mundo, não de cada um
    ganchos(eu) {
      const meu = () => { const mid = hub.mundoDe(eu); return mid ? lerMundo(mid) : null; };
      return {
        quem: eu,
        coletivo: G.ganchos(eu),
        // 0.31.0: segredos da lanterna. A luz apontada aparece para quem está na mesma terra; as de quem espera um par ficam aqui, na memória
        pares, aindaPerto(q, L) { const s = hub.sessao(Number(q)); return !!s && !s.b && !s.j.sala && s.j.mapa === L.mapa && s.regiao === L.regiao && L.pecas.some(p => !s.longe(p.x, p.y, LEMBRANCA_REGRA.alcance + 3)); },
        aoPar(q, id, dia) { hub.creditar(Number(q), j => { j.lembrancas[id] ??= dia; }); },
        aoApontar(r) { M.mostrarLuz(eu, { id: r.id, luz: r.luz, certo: r.certo, completa: !!r.completa, ...(r.dura ? { dura: r.dura } : {}) }); },
        nome: () => pub(eu).apelido,
        // a raid do Altar: a vida é uma só; quem está nela vê cada golpe dos outros
        aoRaid(r, todos) { for (const c of todos ? hub.noMundo(hub.mundoDe(eu)) : Object.keys(r.nomes).map(Number)) if (c !== eu) hub.avisar(c, { t: 'raid', id: r.id, vida: r.vida, cheia: r.cheia, fase: r.fase }); },
        aoRaidVencida(r) {
          for (const k of Object.keys(r.quem)) if (Number(k) !== eu) hub.creditar(Number(k), j => premiarRaid(j, r));
          for (const c of hub.noMundo(hub.mundoDe(eu))) hub.avisar(c, { t: 'raid', id: r.id, vida: 0, cheia: r.cheia, fase: r.fase });
        },
        darAstro(g) { hub.creditar(Number(g.quem), j => receberAstro(j, g.sp, g.ate, agora())); for (const id of hub.noMundo(M.unico())) hub.avisar(id, { t: 'raid.fim', sp: g.sp, nome: g.nome, criatura: nomeDoAstro(g.sp), eu: String(id) === String(g.quem) }); },
        tempo: () => ((db.um('SELECT tempo_jogo t FROM contas WHERE id = ?', eu) || {}).t || 0) + (hub.ligadoHa ? hub.ligadoHa(eu) : 0),   // 1.22: segundos de jogo, para o recorde do campeão
        vivo: {
          idMundo() { const mid = hub.mundoDe(eu); return mid ? 'm' + mid : 'c' + eu; },   // sozinho, cada conta tem o seu dia; no mundo, todos veem o mesmo
          ler() { const m = meu(); return m ? (m.estado.vivo ||= {}) : null; },
          gravar(e) { const m = meu(); if (m) { m.estado.vivo = e; gravarEstado(m.id, m.estado); } },
          // vale o que o jogador mais avançado que está online abriu (1.14: no mundo único, quem está offline não puxa boss para onde ninguém alcança)
          abertas() { const m = meu(); if (!m) return null; const js = hub.noMundo(m.id).map(id => hub.sessao(id)?.j).filter(Boolean); if (!js.length) return null; return REGIOES.filter(r => js.some(j => (j.mapa || 'ilha1') === (r.mapa || 'ilha1') && noNivel(j, r.id))).map(r => r.id); },   // 1.16: só conta quem está na ilha da região
          jogadores() { const mid = hub.mundoDe(eu); return mid ? hub.posicoes(mid) : null; },
        },
        // boss vencido num mundo: quem ajudou (dois ou mais) ganha o crédito de equipe, uma vez por aparição
        aoBossMorto(b) {
          const m = meu(); if (!m) return; const v = (m.estado.vivo?.bosses || []).find(q => q.id === b.id); if (!v || v.pago) return;
          const quem = Object.keys(v.quem || {}); v.pago = true; gravarEstado(m.id, m.estado);
          for (const k of quem) { const id = Number(k), ses = hub.sessao(id); if (id === eu || ses?.b?.boss?.id === b.id) continue; hub.creditar(id, j => ajudou(j, v, agora())); }   // 1.21: quem ajudou ganha a parte dele e a chance de captura; quem ainda está lutando recebe quando a luta dele acabar
          if (quem.length >= 2) for (const k of quem) hub.creditar(Number(k), j => { j.cont.coop = (j.cont.coop || 0) + 1; });
          for (const c of hub.noMundo(m.id)) hub.avisar(c, { t: 'vivo' });   // os outros atualizam o mapa na hora
        },
      };
    },
  };

  const Cl = criarClas({ db, hub, agora, pub, bloqueio, achar: (...a) => acharNick(...a) });   // 0.17.0
  const G = criarGrupos({ feito: Cl.feito, db, hub, agora, rng, pub, bloqueio, todos: () => hub.noMundo(M.unico()) });   // 0.11.0

  // ---------- duelo amistoso ----------
  const duelos = new Map();   // conta → duelo
  const espelho = (s, lado) => lado === 0 ? s : { ...s, lados: [s.lados[1], s.lados[0]], pendente: s.pendente.map(l => 1 - l), fim: s.fim && { ...s.fim, vencedor: s.fim.vencedor == null ? null : 1 - s.fim.vencedor } };
  const evPara = (ev, lado) => lado === 0 ? ev : ev.map(e => e.lado == null ? e : { ...e, lado: 1 - e.lado });
  function fecharDuelo(d, vencedor, motivo) {
    if (d.fechado) return; d.fechado = true; clearTimeout(d.relogio); for (const id of d.ids) duelos.delete(id);
    db.faz("INSERT INTO historico (tipo, a, b, dados, quando) VALUES ('pvp', ?, ?, ?, ?)", d.ids[0], d.ids[1], JSON.stringify({ vencedor: vencedor == null ? null : d.ids[vencedor], turnos: d.s.turno, motivo }), agora());
    if (vencedor != null) { hub.creditar(d.ids[vencedor], j => { j.cont.pvp = (j.cont.pvp || 0) + 1; }); Cl.duelo(d.ids[vencedor], d.ids[1 - vencedor], motivo, d.s.turno); }
    return vencedor;
  }
  function resolver(d) {
    clearTimeout(d.relogio); const s = d.s; let ev;
    if (s.pendente.length) { ev = []; for (const l of [...s.pendente]) ev.push(...substituir(s, l, d.acoes[l].i)); }
    else {   // recebida em troca e forte demais para o Lumeiro dela: perde a vez, também no duelo
      const teima = [0, 1].filter(l => { const S = hub.sessao(d.ids[l]); return d.acoes[l].t === 'hab' && S && !obedece(S.j, ativo(s, l)); }); for (const l of teima) d.acoes[l] = { t: 'passa' };
      ev = [...teima.map(l => ({ t: 'teimou', lado: l })), ...resolverTurno(s, d.acoes, rng)];
    }
    d.acoes = [null, null];
    const fim = s.fim ? (fecharDuelo(d, s.fim.vencedor, 'batalha'), true) : false;
    for (const l of [0, 1]) { const r = d.espera[l]; d.espera[l] = null; const msg = { ok: true, ev: evPara(ev, l), s: copia(espelho(s, l)), pendente: s.pendente.includes(l), fim: fim ? fimPvp(s.fim.vencedor === l ? 'vitoria' : 'derrota', d, l) : undefined }; if (r) r(msg); else hub.avisar(d.ids[l], { t: 'pvp.turno', ...msg }); }
    if (!fim) armar(d);
  }
  const fimPvp = (tipo, d, l) => ({ tipo, amistoso: true, xp: [], linhas: [tipo === 'vitoria' ? `Você venceu ${d.nomes[1 - l]}!` : tipo === 'desistiu' ? 'Você desistiu do duelo.' : `${d.nomes[1 - l]} venceu desta vez.`, 'Duelo amistoso: ninguém perde nada e não há prêmio.'] });
  const basico = m => m.hab.find(h => HABILIDADES[h].custo === 0);
  function armar(d) {   // quem não agir em 60 s usa o golpe básico (ou entra o primeiro de pé)
    d.relogio = setTimeout(() => { if (d.fechado) return; const s = d.s; for (const l of [0, 1]) if (!d.acoes[l] && (!s.pendente.length || s.pendente.includes(l))) d.acoes[l] = s.pendente.includes(l) ? { t: 'troca', i: s.lados[l].time.findIndex(m => m.hp > 0) } : { t: 'hab', id: basico(ativo(s, l)) }; if (s.pendente.length) for (const l of [0, 1]) if (!s.pendente.includes(l)) d.acoes[l] = { t: 'passa' }; resolver(d); }, TURNO_MS);
    if (d.relogio.unref) d.relogio.unref();
  }
  const convites = new Map();   // 'tipo:de:para' → validade
  const P = {
    convidar(eu, id, tipo = 'pvp') {
      id = Number(id); if (!hub.online(id) || id === eu) return nao('Esse jogador não está online.'); if (bloqueio(eu, id)) return nao('Não foi possível convidar.');
      if (!amigos(eu, id) && !(hub.mundoDe(eu) && hub.mundoDe(eu) === hub.mundoDe(id))) return nao('Só com amigos ou com quem está no seu mundo.');
      if (tipo === 'visita') { if (!amigos(eu, id)) return nao('Só amigos entram na sua casa.'); const e = V.podeReceber(eu); if (e) return e; }
      const k = `${tipo}:${eu}:${id}`, h = agora(); if ((convites.get(k) || 0) > h + 57000) return { ok: true };   // o mesmo convite, repetido em menos de 3 s, não enche a tela do outro
      for (const [q, v] of convites) if (v < h) convites.delete(q); convites.set(k, h + 60000); hub.avisar(id, { t: tipo + '.convite', de: pub(eu) }); return { ok: true };
    },
    aceitar(eu, de, tipo, aceitar) {
      de = Number(de); const k = `${tipo}:${de}:${eu}`, v = convites.get(k); convites.delete(k);
      if (!v || v < agora() || !hub.online(de)) return nao('Esse convite não vale mais.');
      if (!aceitar) { hub.avisar(de, { t: tipo + '.recusado', de: pub(eu) }); return { ok: true }; }
      return tipo === 'pvp' ? P.comecar(de, eu) : tipo === 'visita' ? V.entrar(eu, de) : T.comecar(de, eu);
    },
    comecar(a, b) {
      const ja = hub.sessao(a), jb = hub.sessao(b); if (!ja || !jb) return nao('Alguém saiu.');
      if (duelos.has(a) || duelos.has(b) || trocas.has(a) || trocas.has(b) || ja.b || jb.b) return nao('Alguém está ocupado agora.');
      const time = j => copia(j.j.time.slice(0, 6)).map(m => { delete m.b; m.hp = atributos(m).hp; return m; });   // cópias com a vida cheia: nada do duelo volta para o progresso
      if (!ja.j.time.length || !jb.j.time.length) return nao('Os dois precisam ter criaturas no time.');
      const d = { ids: [a, b], nomes: [pub(a).nome, pub(b).nome], s: criarBatalha('pvp', time(ja), time(jb)), acoes: [null, null], espera: [null, null] };
      duelos.set(a, d); duelos.set(b, d); armar(d);
      hub.avisar(a, { t: 'pvp.inicio', s: copia(d.s), rival: d.nomes[1] }); return { ok: true, inicio: { s: copia(espelho(d.s, 1)), rival: d.nomes[0] } };
    },
    acao(eu, a) {
      const d = duelos.get(eu); if (!d) return nao('Sem duelo.'); const l = d.ids.indexOf(eu), s = d.s, m = ativo(s, l);
      if (d.acoes[l]) return nao('Você já escolheu neste turno.');
      if (!a || typeof a !== 'object') return nao('Ação inválida.');
      if (a.t === 'desistir') { fecharDuelo(d, 1 - l, 'desistência'); const o = 1 - l, msg = { ok: true, ev: [], s: copia(espelho(s, o)), fim: fimPvp('vitoria', d, o) }; if (d.espera[o]) d.espera[o](msg); else hub.avisar(d.ids[o], { t: 'pvp.turno', ...msg }); return { ok: true, ev: [], s: copia(espelho(s, l)), fim: fimPvp('desistiu', d, l) }; }
      if (s.pendente.length) { if (!s.pendente.includes(l)) return nao('Espere o rival escolher.'); const x = s.lados[l].time[a.i]; if (a.t !== 'troca' || !x || x.hp <= 0) return nao('Escolha quem entra.'); }
      else if (a.t === 'hab') { if (!m.hab.includes(a.id)) return nao('Golpe não equipado.'); }
      else if (a.t === 'troca') { const x = s.lados[l].time[a.i]; if (!x || x.hp <= 0 || a.i === s.lados[l].ativo) return nao('Troca inválida.'); }
      else return nao('No duelo só valem golpes e trocas.');
      d.acoes[l] = a.t === 'hab' ? { t: 'hab', id: a.id } : { t: 'troca', i: a.i };
      return new Promise(res => { d.espera[l] = res; const falta = s.pendente.length ? s.pendente.filter(x => !d.acoes[x]) : [0, 1].filter(x => !d.acoes[x]); if (!falta.length) { if (s.pendente.length) for (const x of [0, 1]) if (!d.acoes[x]) d.acoes[x] = { t: 'passa' }; resolver(d); } });
    },
    saiu(eu) { const d = duelos.get(eu); if (d) { const l = d.ids.indexOf(eu), o = 1 - l; fecharDuelo(d, o, 'desconexão'); const msg = { ok: true, ev: [], s: copia(espelho(d.s, o)), fim: fimPvp('vitoria', d, o) }; if (d.espera[o]) d.espera[o](msg); else hub.avisar(d.ids[o], { t: 'pvp.turno', ...msg }); } const t = trocas.get(eu); if (t) T.cancelar(eu); V.saiu(eu); },
    historico(eu) { return { ok: true, lista: db.todos("SELECT tipo, a, b, dados, quando FROM historico WHERE a = ? OR b = ? ORDER BY id DESC LIMIT 20", eu, eu).map(h => ({ tipo: h.tipo, com: (pub(h.a === eu ? h.b : h.a) || {}).nome, quando: h.quando, ...JSON.parse(h.dados), venceu: h.tipo === 'pvp' ? JSON.parse(h.dados).vencedor === eu : undefined })) }; },
  };

  // ---------- troca ----------
  const trocas = new Map();   // conta → troca { ids, oferta: [idCriatura|null, …], ok: [bool, bool] }
  const resumo = m => m && { id: m.id, nome: forma(m).nome, sp: m.sp, est: m.est, lv: m.lv, shiny: m.shiny };
  const acha = (id, criatura) => { const s = hub.sessao(id); return s && (s.j.time.find(m => m.id === criatura) || s.j.armazem.find(m => m.id === criatura)); };
  const vistaTroca = (t, l) => ({ com: pub(t.ids[1 - l]).nome, rosto: pub(t.ids[1 - l]).aparencia, minha: resumoDe(acha(t.ids[l], t.oferta[l])), dele: resumoDe(acha(t.ids[1 - l], t.oferta[1 - l])), euOk: t.ok[l], eleOk: t.ok[1 - l] });
  const avisarTroca = t => { for (const l of [0, 1]) hub.avisar(t.ids[l], { t: 'troca.estado', troca: vistaTroca(t, l) }); };
  const T = {
    comecar(a, b) {
      if (duelos.has(a) || duelos.has(b) || trocas.has(a) || trocas.has(b)) return nao('Alguém está ocupado agora.');
      const sa = hub.sessao(a), sb = hub.sessao(b); if (!sa || !sb || sa.b || sb.b) return nao('Alguém está ocupado agora.');
      const t = { ids: [a, b], oferta: [null, null], ok: [false, false] }; trocas.set(a, t); trocas.set(b, t); hub.avisar(a, { t: 'troca.estado', troca: vistaTroca(t, 0) }); return { ok: true, troca: vistaTroca(t, 1) };
    },
    oferecer(eu, criatura) {
      const t = trocas.get(eu); if (!t) return nao('Sem troca aberta.'); const l = t.ids.indexOf(eu), s = hub.sessao(eu), m = acha(eu, criatura);
      if (!m) return nao('Essa criatura não é sua.'); if (m.astro) return nao('Celestial não se troca.'); if (m.fav) return nao('Este é um favorito. Tire a estrela dele antes.'); if (s.b) return nao('Termine a batalha primeiro.');
      if (s.j.time.includes(m) && !s.j.time.some(x => x !== m && x.hp > 0) && !(m.hp > 0)) return nao('Ofereça outra.');
      t.oferta[l] = m.id; t.ok = [false, false]; avisarTroca(t); return { ok: true };   // mudar a oferta desfaz as duas confirmações
    },
    confirmar(eu) {
      const t = trocas.get(eu); if (!t) return nao('Sem troca aberta.'); const l = t.ids.indexOf(eu);
      if (!t.oferta[0] || !t.oferta[1]) return nao('Os dois precisam oferecer uma criatura.');
      t.ok[l] = true; if (!(t.ok[0] && t.ok[1])) { avisarTroca(t); return { ok: true, esperando: true }; }
      // dupla confirmação feita: troca atômica (as duas criaturas mudam de dono e os dois progressos são gravados juntos, ou nada muda)
      const sa = hub.sessao(t.ids[0]), sb = hub.sessao(t.ids[1]), ma = acha(t.ids[0], t.oferta[0]), mb = acha(t.ids[1], t.oferta[1]);
      const falha = motivo => { T.cancelar(eu, motivo); return nao(motivo); };
      if (!sa || !sb || !ma || !mb || ma.fav || mb.fav || sa.b || sb.b) return falha('A troca não pôde ser concluída.');
      const lugar = (s, m) => s.j.time.includes(m) ? [s.j.time, s.j.time.indexOf(m)] : [s.j.armazem, s.j.armazem.indexOf(m)];
      const [la, ia] = lugar(sa, ma), [lb, ib] = lugar(sb, mb), antes = [JSON.stringify(sa.j), JSON.stringify(sb.j)];
      try {
        db.transacao(() => {
          la[ia] = mb; lb[ib] = ma; aoTrocar(mb, pub(t.ids[1]).nome.split('#')[0], agora()); aoTrocar(ma, pub(t.ids[0]).nome.split('#')[0], agora());   // 1.13: o registro acompanha a criatura e guarda de quem ela veio
          for (const [s, m] of [[sa, mb], [sb, ma]]) { m.treino = 0; (s.j.bestiario[m.sp] ||= {})[`${m.est}${m.shiny ? 's' : ''}`] = 1; }
          if (!sa.j.time.some(m => m.hp > 0) || !sb.j.time.some(m => m.hp > 0)) throw new Error('time sem ninguém de pé');
          afinar(sa.j); afinar(sb.j); contas.gravar(t.ids[0], sa.j); contas.gravar(t.ids[1], sb.j);
          db.faz("INSERT INTO historico (tipo, a, b, dados, quando) VALUES ('troca', ?, ?, ?, ?)", t.ids[0], t.ids[1], JSON.stringify({ deu: resumo(ma), recebeu: resumo(mb) }), agora());
        });
      } catch (e) { hub.restaurar(t.ids[0], JSON.parse(antes[0])); hub.restaurar(t.ids[1], JSON.parse(antes[1])); return falha('A troca não pôde ser concluída; nada mudou.'); }
      for (const [d, m] of [[t.ids[0], ma], [t.ids[1], mb]]) if ((bancas.get(d) || []).some(o => o.que === m.id)) { db.faz("DELETE FROM banca WHERE dono = ? AND que = ? AND tipo != 'item'", d, m.id); bancas.set(d, bancas.get(d).filter(o => o.que !== m.id)); }   // 0.28.0: a oferta não volta a valer se a criatura voltar um dia
      for (const id of t.ids) trocas.delete(id);
      for (const l2 of [0, 1]) hub.avisar(t.ids[l2], { t: 'troca.fim', ok: true, recebeu: resumoDe(l2 === 0 ? mb : ma), estado: hub.sessao(t.ids[l2]).estado() });
      return { ok: true, feita: true };
    },
    cancelar(eu, motivo = 'A troca foi cancelada.') { const t = trocas.get(eu); if (!t) return { ok: true }; for (const id of t.ids) { trocas.delete(id); hub.avisar(id, { t: 'troca.fim', ok: false, motivo }); } return { ok: true }; },
  };
  // ---------- o mercado entre jogadores: a banca do Lázaro, em Vitral ----------
  // Só fica à venda o que é de quem está online, ou de quem tem a assinatura (etapa 5). As ofertas ficam no banco. A coisa continua com o dono até alguém comprar; na hora, o servidor confere tudo de novo e passa tudo de uma vez.
  const bancas = new Map(); for (const o of db.todos('SELECT id, dono, tipo, que, q, preco FROM banca ORDER BY id')) { const { dono, ...x } = o; (bancas.get(dono) || bancas.set(dono, []).get(dono)).push(x); }   // conta → [{ id, tipo: 'item' | 'criatura', que, q, preco }]
  const noBalcao = eu => { const s = hub.sessao(eu); return !s ? 'Sem conexão.' : s.b ? 'Termine a batalha primeiro.' : (SALAS[s.j.sala] || {}).servico !== 'mercadao' ? 'Isso só no balcão do Lázaro.' : duelos.has(eu) || trocas.has(eu) ? 'Termine o duelo ou a troca primeiro.' : null; };
  // o progresso do dono: o da sessão aberta ou, para o assinante que saiu, o do banco (lido uma vez por pedido)
  let lendo = null; const comDono = (dono, f) => { lidos = new Map(); lendo = dono; try { return f(); } finally { lendo = null; lidos = new Map(); } };   // lendo: a loja de alguém que saiu do jogo, vista pelo perfil ou num negócio já combinado
  let lidos = new Map(); const jogoDe = dono => { const s = hub.sessao(dono); if (s) return s.j; if (!direitos.assina(dono) && lendo !== dono) return null; if (!lidos.has(dono)) lidos.set(dono, contas.jogador({ id: dono })); return lidos.get(dono); };
  const achaEm = (j, id) => j && [...j.time, ...j.armazem].find(m => m.id === id);
  const podeSair = (j, m) => !(j.time.includes(m) && !j.time.some(x => x !== m && x.hp > 0));
  const aindaVale = (dono, o) => { const s = hub.sessao(dono), j = jogoDe(dono); if (!j) return false; if (o.tipo === 'item') return (j.itens[o.que] || 0) >= o.q; const m = achaEm(j, o.que); return !!m && !m.fav && !m.astro && podeSair(j, m) && !(s && s.b && j.time.includes(m)); };
  const vistaOferta = (dono, o) => ({ id: o.id, tipo: o.tipo, que: o.que, q: o.q, preco: o.preco, dono: pub(dono).nome.split('#')[0], ...(o.tipo !== 'item' ? { m: resumoDe(achaEm(jogoDe(dono), o.que)) } : {}) });
  const B = {
    ver(eu) {
      const e = noBalcao(eu); if (e) return nao(e); const lista = [], minhas = []; lidos = new Map();
      for (const [dono, l] of bancas) for (const o of l) { if (o.tipo === 'tenda' || dono !== eu && (bloqueio(eu, dono) || !aindaVale(dono, o))) continue; if (o.tipo === 'criatura' && !achaEm(jogoDe(dono), o.que)) continue; (dono === eu ? minhas : lista).push(vistaOferta(dono, o)); }
      return { ok: true, lista: lista.reverse(), minhas, taxa: BANCA.taxa, max: BANCA.max, assina: direitos.assina(eu) };
    },
    por(eu, { tipo, que, q = 1, preco }) {
      const e = noBalcao(eu); if (e) return nao(e); const s = hub.sessao(eu), l = (bancas.get(eu) || []).filter(o => aindaVale(eu, o)); if (l.filter(o => o.tipo !== 'tenda').length >= BANCA.max) return nao(`Cabem ${BANCA.max} ofertas na sua banca.`);
      if (!Number.isInteger(preco) || preco < 1 || preco > BANCA.precoMax) return nao('Preço inválido.'); que = String(que);
      if (tipo === 'item') { if (!Object.hasOwn(ITENS, que)) return nao('Item desconhecido.'); if (ITENS[que].preso) return nao('Este item é preso à sua conta.'); const usado = l.filter(o => o.tipo === 'item' && o.que === que).reduce((a, o) => a + o.q, 0); if (!Number.isInteger(q) || q < 1 || q > 99 || (s.j.itens[que] || 0) < q + usado) return nao('Você não tem tudo isso.'); }
      else if (tipo === 'criatura') { const m = acha(eu, que); q = 1; if (!m) return nao('Essa criatura não é sua.'); if (m.astro) return nao('Celestial não se vende.'); if (m.fav) return nao('Este é um favorito. Tire a estrela dele antes.'); if (l.some(o => o.tipo !== 'item' && o.que === que)) return nao('Já está na banca.'); if (!podeSair(s.j, m)) return nao('Precisa sobrar no time pelo menos uma criatura acordada.'); }
      else return nao('Pedido inválido.');
      for (const o of bancas.get(eu) || []) if (!l.includes(o)) db.faz('DELETE FROM banca WHERE id = ?', o.id);
      const id = Number(db.faz('INSERT INTO banca (dono, tipo, que, q, preco, quando) VALUES (?, ?, ?, ?, ?, ?)', eu, tipo, que, q, preco, agora()).lastInsertRowid);
      l.push({ id, tipo, que, q, preco }); bancas.set(eu, l); return B.ver(eu);
    },
    esquecer(eu) { bancas.delete(eu); },   // 0.26.0: conta apagada
    tirar(eu, id) { db.faz('DELETE FROM banca WHERE id = ? AND dono = ?', Number(id) || 0, eu); bancas.set(eu, (bancas.get(eu) || []).filter(o => o.id !== id)); return B.ver(eu); },
    comprar(eu, id) {
      const e = noBalcao(eu); if (e) return nao(e); lidos = new Map(); let dono = null, o = null; for (const [d, l] of bancas) { const x = l.find(q => q.id === id && q.tipo !== 'tenda'); if (x) { dono = d; o = x; } }
      return passar(eu, dono, o);
    },
    // o que foi vendido enquanto a pessoa estava fora
    recados(eu) { for (const a of db.todos('SELECT id, dados FROM avisos WHERE conta = ? ORDER BY id', eu)) hub.avisar(eu, JSON.parse(a.dados)); db.faz('DELETE FROM avisos WHERE conta = ?', eu); },
  };
  // a venda em si, igual no balcão do Lázaro e na loja de rua: o servidor confere tudo de novo e passa tudo de uma vez
  function passar(eu, dono, o, preco = o.preco) {
      if (!o || dono === eu || bloqueio(eu, dono) || !aindaVale(dono, o)) return nao('Essa oferta já saiu da banca.'); if (trocas.has(dono)) return nao('O dono está no meio de uma troca. Tente daqui a pouco.');
      const daTenda = o.tipo === 'tenda', sc = hub.sessao(eu), aberta = hub.sessao(dono), sv = { j: jogoDe(dono) }; if (sc.j.caixotas < preco) return nao(`Faltam ${MOEDA.texto(preco - sc.j.caixotas)}.`); if (o.tipo === 'item' && !cabe(sc.j, o.que, o.q)) return nao('A mochila está cheia.');
      const antes = [JSON.stringify(sc.j), JSON.stringify(sv.j)], taxa = Math.ceil(preco * BANCA.taxa), nome = o.tipo === 'item' ? `${o.q}× ${ITENS[o.que].nome}` : resumoDe(achaEm(sv.j, o.que)).nome;
      try {
        db.transacao(() => {
          sc.j.caixotas -= preco; sv.j.caixotas += preco - taxa; let dado;
          if (o.tipo === 'item') { sv.j.itens[o.que] -= o.q; if (sv.j.itens[o.que] <= 0) delete sv.j.itens[o.que]; sc.j.itens[o.que] = (sc.j.itens[o.que] || 0) + o.q; dado = { que: o.que, q: o.q }; }
          else { const m = achaEm(sv.j, o.que), de = sv.j.time.includes(m) ? sv.j.time : sv.j.armazem; de.splice(de.indexOf(m), 1); m.treino = 0; aoTrocar(m, pub(dono).nome.split('#')[0], agora()); (sc.j.time.length < 6 ? sc.j.time : sc.j.armazem).push(m); (sc.j.bestiario[m.sp] ||= {})[`${m.est}${m.shiny ? 's' : ''}`] = 1; dado = { criatura: resumo(m) }; }
          sv.j.cont.vendas = (sv.j.cont.vendas || 0) + 1; afinar(sc.j); afinar(sv.j); contas.gravar(eu, sc.j); contas.gravar(dono, sv.j);
          db.faz('DELETE FROM banca WHERE id = ?', o.id); if (!aberta) db.faz('INSERT INTO avisos (conta, dados, quando) VALUES (?, ?, ?)', dono, JSON.stringify({ t: 'banca.vendeu', nome, valor: preco - taxa, para: pub(eu).nome.split('#')[0] }), agora());
          db.faz("INSERT INTO historico (tipo, a, b, dados, quando) VALUES ('banca', ?, ?, ?, ?)", dono, eu, JSON.stringify({ ...dado, preco, taxa }), agora());
        });
      } catch (x) { hub.restaurar(eu, JSON.parse(antes[0])); hub.restaurar(dono, JSON.parse(antes[1])); return nao('A compra não pôde ser concluída; nada mudou.'); }
      bancas.set(dono, bancas.get(dono).filter(q => q !== o)); if (aberta) hub.avisar(dono, { t: 'estado', estado: aberta.estado() }); hub.avisar(dono, { t: 'banca.vendeu', ...(daTenda ? { tenda: true } : {}), nome, valor: preco - taxa, para: pub(eu).nome.split('#')[0] });
      return { ok: true, nome, total: preco, estado: sc.estado() };
  }
  // ---------- a loja de rua (0.20.0): uma barraca por pessoa, no lugar onde ela está ----------
  // As ofertas ficam na mesma tabela, com o tipo 'tenda', e continuam guardadas quando a loja fecha. A barraca só existe enquanto o dono está ali.
  const tendas = new Map();   // conta → { x, y, mapa }
  const minhasDaTenda = eu => (bancas.get(eu) || []).filter(o => o.tipo === 'tenda' && aindaVale(eu, o));
  const semTenda = eu => { const s = hub.sessao(eu); return !s ? 'Sem conexão.' : s.b ? 'Termine a batalha primeiro.' : s.j.sala || s.montado() ? 'A loja abre na rua da cidade, com os pés no chão.' : duelos.has(eu) || trocas.has(eu) ? 'Termine o duelo ou a troca primeiro.' : null; };
  const noNegocio = eu => { const s = hub.sessao(eu); return !s ? 'Sem conexão.' : s.b || duelos.has(eu) || trocas.has(eu) ? 'Termine a luta ou a troca primeiro.' : null; };
  const Te = {
    // a loja de alguém continua de pé? Saiu do lugar, entrou numa casa, lutou ou ficou sem nada para vender: fecha sozinha
    aberta(dono) { const t = tendas.get(dono); if (!t) return null; const s = hub.sessao(dono), p = hub.pos(dono); if (s && p && !semTenda(dono) && s.j.mapa === t.mapa && Math.hypot(p.x - t.x, p.y - t.y) < TENDA.anda && minhasDaTenda(dono).length) return t; tendas.delete(dono); hub.avisar(dono, { t: 'tenda.fechou' }); return null; },
    vista(dono) { if (!Te.aberta(dono)) return null; const l = minhasDaTenda(dono), j = jogoDe(dono); return { n: l.length, b: l.slice(0, TENDA.mostra).map(o => { const m = achaEm(j, o.que); return { sp: m.sp, est: m.est, shiny: m.shiny ? 1 : 0 }; }) }; },   // o que os outros veem no mapa
    minha(eu) { if (!hub.sessao(eu)) return nao('Sem conexão.'); return { ok: true, aberta: !!Te.aberta(eu), minhas: minhasDaTenda(eu).map(o => vistaOferta(eu, o)), novos: Te.novos(eu), max: TENDA.max, taxa: BANCA.taxa }; },
    por(eu, { que, preco }) {
      const s = hub.sessao(eu); if (!s) return nao('Sem conexão.'); if (s.b || duelos.has(eu) || trocas.has(eu)) return nao('Termine a luta ou a troca primeiro.'); const l = (bancas.get(eu) || []).filter(o => aindaVale(eu, o)); if (l.filter(o => o.tipo === 'tenda').length >= TENDA.max) return nao(`Cabem ${TENDA.max} criaturas na sua loja.`);
      if (!Number.isInteger(preco) || preco < 1 || preco > BANCA.precoMax) return nao('Preço inválido.'); que = String(que); const m = acha(eu, que); if (!m) return nao('Essa criatura não é sua.'); if (m.astro) return nao('Celestial não se vende.'); if (m.fav) return nao('Este é um favorito. Tire a estrela dele antes.');
      if (l.some(o => o.tipo !== 'item' && o.que === que)) return nao('Essa criatura já está à venda.'); if (!podeSair(s.j, m)) return nao('Precisa sobrar no time pelo menos uma criatura acordada.');
      for (const o of bancas.get(eu) || []) if (!l.includes(o)) db.faz('DELETE FROM banca WHERE id = ?', o.id);
      const id = Number(db.faz('INSERT INTO banca (dono, tipo, que, q, preco, quando) VALUES (?, ?, ?, ?, ?, ?)', eu, 'tenda', que, 1, preco, agora()).lastInsertRowid); l.push({ id, tipo: 'tenda', que, q: 1, preco }); bancas.set(eu, l); return Te.minha(eu);
    },
    tirar(eu, id) { if ((bancas.get(eu) || []).some(o => o.id === id && o.tipo === 'tenda')) { db.faz('DELETE FROM banca WHERE id = ? AND dono = ?', id, eu); bancas.set(eu, bancas.get(eu).filter(o => o.id !== id)); } return Te.minha(eu); },
    abrir(eu) {
      const e = semTenda(eu); if (e) return nao(e); if (!minhasDaTenda(eu).length) return nao('Ponha pelo menos uma criatura à venda.'); const s = hub.sessao(eu), p = hub.pos(eu), mapa = s.j.mapa;
      const outras = [...tendas].filter(([d, t]) => d !== eu && t.mapa === mapa && hub.mundoDe(d) === hub.mundoDe(eu) && Te.aberta(d)).map(([, t]) => t), L = vagaEm(mapa, p.x, p.y, outras); if (!L) return nao('A loja abre numa das vagas marcadas no chão, ao redor da rua.'); if (!L.livre) return nao('Esta vaga já está ocupada.');
      tendas.set(eu, { x: L.x, y: L.y, mapa }); return { ...Te.minha(eu), x: L.x, y: L.y };
    },
    fechar(eu) { tendas.delete(eu); return Te.minha(eu); },
    perto(eu, dono) { const t = Te.aberta(dono), s = hub.sessao(eu), p = hub.pos(eu); return !t || bloqueio(eu, dono) || hub.mundoDe(eu) !== hub.mundoDe(dono) ? 'Esta loja já fechou.' : s.b || s.j.sala || s.j.mapa !== t.mapa || Math.hypot(p.x - t.x, p.y - t.y) > TENDA.alcance * 16 ? 'Chegue mais perto da loja.' : duelos.has(eu) || trocas.has(eu) ? 'Termine o duelo ou a troca primeiro.' : null; },
    ver(eu, dono) { dono = Number(dono) || 0; if (dono === eu) return Te.minha(eu); const e = hub.sessao(eu) ? Te.perto(eu, dono) : 'Sem conexão.'; if (e) return nao(e); return { ok: true, dono: { id: dono, nome: pub(dono).nome.split('#')[0] }, lista: minhasDaTenda(dono).map(o => vistaOferta(dono, o)) }; },
    comprar(eu, dono, id) { dono = Number(dono) || 0; const e = !hub.sessao(eu) ? 'Sem conexão.' : dono === eu ? 'Esta loja é sua.' : Te.perto(eu, dono); if (e) return nao(e); const o = minhasDaTenda(dono).find(q => q.id === id); if (!o) return nao('Essa criatura já foi vendida.'); return passar(eu, dono, o); },
    // recados e ofertas (0.20.0): ficam guardados no banco e esperam a pessoa voltar. A oferta aceita vira um preço combinado só para quem ofereceu.
    quantas: dono => (bancas.get(Number(dono)) || []).filter(o => o.tipo === 'tenda').length,
    vitrine(eu, dono) { dono = Number(dono) || 0; if (!hub.sessao(eu)) return nao('Sem conexão.'); if (dono === eu) return Te.minha(eu); if (bloqueio(eu, dono) || !Te.quantas(dono)) return nao('Esta loja está vazia.'); return comDono(dono, () => ({ ok: true, longe: true, dono: { id: dono, nome: pub(dono).nome.split('#')[0] }, lista: minhasDaTenda(dono).map(o => vistaOferta(dono, o)) })); },
    novos: eu => db.um('SELECT COUNT(*) AS n FROM recados_loja WHERE para = ? AND lido = 0', eu).n,
    guardar(para, de, tipo, dados) { db.faz('INSERT INTO recados_loja (para, de, tipo, dados, quando) VALUES (?, ?, ?, ?, ?)', para, de, tipo, JSON.stringify(dados), agora()); db.faz('DELETE FROM recados_loja WHERE para = ? AND id NOT IN (SELECT id FROM recados_loja WHERE para = ? ORDER BY id DESC LIMIT ?)', para, para, TENDA.recados.guarda); hub.avisar(para, { t: 'tenda.recado', n: Te.novos(para), tipo, nome: pub(de).nome.split('#')[0] }); },
    propor(eu, { dono, id = null, valor = null, texto = '' }) {
      dono = Number(dono) || 0; if (!hub.sessao(eu)) return nao('Sem conexão.'); if (dono === eu || bloqueio(eu, dono) || !db.um('SELECT id FROM contas WHERE id = ?', dono)) return nao('Não dá para deixar recado aqui.');
      if (db.todos('SELECT quando FROM recados_loja WHERE para = ? AND de = ?', dono, eu).filter(l => agora() - l.quando < 86400000).length >= TENDA.recados.porDia) return nao('Você já deixou bastante recado para esta pessoa hoje.'); const t = [...suavizar(limparFala(texto))].slice(0, TENDA.recados.letras).join('');
      if (id == null) { if (!t) return nao('Escreva alguma coisa.'); Te.guardar(dono, eu, 'texto', { texto: t }); return { ok: true }; }
      if (!Number.isInteger(valor) || valor < 1 || valor > BANCA.precoMax) return nao('Preço inválido.'); return comDono(dono, () => { const o = minhasDaTenda(dono).find(q => q.id === id); if (!o) return nao('Essa criatura já saiu da loja.');
        db.faz("DELETE FROM recados_loja WHERE para = ? AND de = ? AND tipo = 'oferta' AND estado = 0 AND json_extract(dados, '$.oferta') = ?", dono, eu, id); Te.guardar(dono, eu, 'oferta', { oferta: id, valor, texto: t, m: vistaOferta(dono, o).m }); return { ok: true }; });
    },
    recados(eu) { const l = db.todos('SELECT id, de, tipo, dados, quando, lido, estado FROM recados_loja WHERE para = ? ORDER BY id DESC', eu).filter(x => !bloqueio(eu, x.de) && db.um('SELECT id FROM contas WHERE id = ?', x.de)).map(({ dados, ...x }) => ({ ...x, ...JSON.parse(dados), nome: pub(x.de).nome.split('#')[0] })); db.faz('UPDATE recados_loja SET lido = 1 WHERE para = ?', eu); return { ok: true, lista: l }; },
    responder(eu, id, aceita) {
      const x = db.um("SELECT * FROM recados_loja WHERE id = ? AND para = ? AND tipo = 'oferta' AND estado = 0", Number(id) || 0, eu); if (!x || !hub.sessao(eu)) return nao('Essa oferta já foi respondida.'); const D = JSON.parse(x.dados); if (aceita && !minhasDaTenda(eu).some(o => o.id === D.oferta)) return nao('Essa criatura já saiu da loja.');
      db.transacao(() => { db.faz('UPDATE recados_loja SET estado = ? WHERE id = ?', aceita ? 1 : 2, x.id); Te.guardar(x.de, eu, aceita ? 'aceita' : 'recusa', { oferta: D.oferta, valor: D.valor, m: D.m }); }); return Te.recados(eu);
    },
    // quem ofereceu e ouviu sim paga o combinado e leva, mesmo com o dono fora do jogo: os dois já concordaram
    buscar(eu, id) {
      const e = noNegocio(eu); if (e) return nao(e); const x = db.um("SELECT * FROM recados_loja WHERE id = ? AND para = ? AND tipo = 'aceita' AND estado = 0", Number(id) || 0, eu); if (!x) return nao('Esse negócio já foi fechado.'); const D = JSON.parse(x.dados);
      return comDono(x.de, () => { const o = minhasDaTenda(x.de).find(q => q.id === D.oferta); if (!o) return nao('Essa criatura já saiu da loja.'); const r = passar(eu, x.de, o, D.valor); if (r.ok) db.faz('UPDATE recados_loja SET estado = 3 WHERE id = ?', x.id); return r.ok ? { ...r, dono: x.de } : r; });
    },
    sair: eu => tendas.delete(eu),
  };
  // ---------- visitas (1.19) ----------
  // Só entra na casa de alguém quem foi convidado pelo dono, com o dono lá dentro. A permissão vale para aquela visita: o dono saiu (ou caiu), todos saem.
  // A visita olha e anda; quem arruma é só o dono, porque arrumar mexe na sessão de quem pede, nunca na de outra pessoa.
  const visitas = new Map(), MAX_VISITAS = 6;   // visitante → dono
  const naCasa = dono => [...visitas].filter(([, d]) => d === dono).map(([v]) => v);
  const vistaCasa = dono => { const j = hub.sessao(dono).j; return { dono, nome: pub(dono).apelido, casa: j.casa, vencidos: j.vencidos, emblemas: j.emblemas }; };
  const V = {
    podeReceber(eu) { const s = hub.sessao(eu); return !s || s.j.sala !== 'casa' || visitas.has(eu) ? nao('Convide de dentro da sua casa.') : naCasa(eu).length >= MAX_VISITAS ? nao('Sua casa está cheia.') : null; },
    entrar(eu, dono) {
      const s = hub.sessao(eu); if (!s || s.b || duelos.has(eu) || trocas.has(eu)) return nao('Termine o que está fazendo primeiro.');
      if (bloqueio(eu, dono) || V.podeReceber(dono)) return nao('Esse convite não vale mais.');
      if (naCasa(eu).length) V.fechar(eu); if (s.j.sala && s.j.sala !== 'rua') s.chamar('sairSala', []);
      visitas.set(eu, dono); hub.avisar(dono, { t: 'visita.chegou', de: pub(eu) }); return { ok: true, visita: vistaCasa(dono), estado: s.estado() };
    },
    sair(eu) { const d = visitas.get(eu); if (d == null) return { ok: true }; visitas.delete(eu); hub.avisar(d, { t: 'visita.saiu', de: pub(eu) }); return { ok: true }; },
    tirar(eu, id) { id = Number(id); if (visitas.get(id) !== eu) return nao('Essa pessoa não está na sua casa.'); visitas.delete(id); hub.avisar(id, { t: 'visita.fim', motivo: 'A visita terminou.' }); return { ok: true }; },
    fechar(dono) { for (const v of naCasa(dono)) { visitas.delete(v); hub.avisar(v, { t: 'visita.fim', motivo: 'O dono saiu de casa.' }); } },
    quem(eu) { return { ok: true, lista: naCasa(eu).map(pub) }; },
    saiu(eu) { V.sair(eu); V.fechar(eu); Rua.saiu(eu); },
    // depois de cada pedido do dono: saiu de casa, a visita acaba; mexeu na casa, quem está vendo recebe a casa nova
    conferir(eu, metodo) { if (visitas.has(eu) && ![null, undefined, 'rua'].includes(hub.sessao(eu).j.sala)) V.sair(eu); if (!naCasa(eu).length) return; if (hub.sessao(eu).j.sala !== 'casa') return V.fechar(eu); if (['porMovel', 'moverMovel', 'guardarMovel', 'usarAcabamento'].includes(metodo)) for (const v of naCasa(eu)) hub.avisar(v, { t: 'visita.casa', visita: vistaCasa(eu) }); },
    // em que sala a pessoa aparece para os outros: cada casa é a de um dono
    sala(id) { if (visitas.has(id)) return 'casa:' + visitas.get(id); const s = hub.sessao(id), q = s && s.j.sala; return q === 'casa' ? 'casa:' + id : ehGaleria(q) ? q + ':' + s.j.galeria.grupo : q || null; },   // 0.9.0: nas Galerias, cada grupo tem as suas salas
  };
  const Rua = criarRua({ db, contas, hub, agora, rng, pub, amigos, bloqueio, V });   // 1.22
  // ---------- perfil (1.19) ----------
  function perfil(eu, id) {
    id = Number(id) || eu; const p = pub(id); if (!p || (id !== eu && bloqueio(eu, id))) return nao('Perfil indisponível.');
    const s = hub.sessao(id), linha = db.um('SELECT * FROM contas WHERE id = ?', id), j = s ? s.j : contas.jogador(linha), amigo = amigos(eu, id), base = { ok: true, pessoa: p, amigo, pedido: rel(eu, id) === 'pedido', eu: id === eu };
    if (id !== eu && j.perfil.soAmigos && !amigo) return { ...base, fechado: true };
    return { ...base, perfil: perfilDe(j), tempo: (linha.tempo_jogo || 0) + (hub.ligadoHa ? hub.ligadoHa(id) : 0) };
  }
  // ---------- chat do mundo (1.15) ----------
  // Uma conversa só, para quem está online no mundo. O servidor limpa o texto, segura o ritmo e lembra as últimas falas só na memória
  // (nada vai para o banco: reiniciar o servidor apaga a conversa). Quem bloqueou alguém não recebe as falas dessa pessoa, nem ela as suas.
  const falas = new Map(), ritmo = new Map(), ditas = new Map(); let nFala = 0;   // ditas: as últimas falas de cada pessoa como foram escritas, só na memória, para acompanhar uma denúncia
  // de quem é o nick no começo do texto: vale o mais comprido (nick pode ter espaço), com ou sem o número. Só acha quem está jogando agora e não tem bloqueio.
  function acharNick(eu, mid, t) {
    const min = t.toLowerCase(); let l = [], n = 0;
    for (const id of hub.noMundo(mid)) if (id !== eu && !bloqueio(eu, id)) { const p = pub(id); for (const k of [p.nome, p.apelido]) if (k.length >= n && min.startsWith(k.toLowerCase()) && (t.length === k.length || t[k.length] === ' ')) { if (k.length > n) l = []; n = k.length; l.push(p); break; } }
    return l.length === 1 ? { p: l[0], resto: t.slice(n).trim() } : { motivo: l.length ? `Há mais de uma pessoa com esse nick. Use o número: ${l[0].nome}` : 'Ninguém com esse nick está jogando agora.' };
  }
  const C = {
    dizer(eu, texto, canal) {
      const mid = hub.mundoDe(eu); if (!mid) return nao('Você não está com os outros jogadores agora.');
      const t = limparFala(texto); if (!t) return nao('Escreva alguma coisa.');
      const h = agora(), r = (ritmo.get(eu) || []).filter(q => h - q < CHAT.janela);
      if (r.length && h - r[r.length - 1] < CHAT.intervalo || r.length >= CHAT.porJanela) { ritmo.set(eu, r); return nao('Devagar: espere um instante.'); }
      r.push(h); ritmo.set(eu, r); if (canal !== 'convite') { const l = ditas.get(eu) || []; l.push({ q: h, c: canal || 'todos', t }); ditas.set(eu, l.slice(-DENUNCIA.provas)); }
      if (canal === 'convite') { const q = acharNick(eu, mid, t); if (!q.p || q.resto) return nao(q.motivo || 'Ninguém com esse nick está jogando agora.'); const v = G.convidar(eu, q.p.id); return v.ok ? { ok: true, convite: q.p.apelido } : v; }
      if (canal === 'pessoal') {
        const q = acharNick(eu, mid, t); if (!q.p) return nao(q.motivo); if (!q.resto) return nao('Escreva a mensagem depois do nick.');
        const f = { id: ++nFala, de: eu, nome: pub(eu).nome, texto: suavizar(q.resto), quando: h, pessoal: true, para: q.p.id, paraNome: q.p.nome }; hub.avisar(q.p.id, { t: 'chat', fala: f }); return { ok: true, fala: f };   // fica só entre os dois: não entra nas últimas falas
      }
      const f = { id: ++nFala, de: eu, nome: pub(eu).nome, texto: suavizar(t), quando: h }; if (canal === 'grupo') { f.grupo = true; return G.papo(eu, f) ? { ok: true, fala: f } : nao('Você não está em um grupo.'); }
      if (canal === 'cla') { f.cla = true; return Cl.papo(eu, f) ? { ok: true, fala: f } : nao('Você ainda não tem um clã. Fale com a Magna, ao lado do Farol.'); }
      const l = falas.get(mid) || []; l.push(f); if (l.length > CHAT.guarda) l.splice(0, l.length - CHAT.guarda); falas.set(mid, l);
      for (const c of hub.noMundo(mid)) if (c !== eu && !bloqueio(eu, c)) hub.avisar(c, { t: 'chat', fala: f });
      return { ok: true, fala: f };
    },
    // denúncia: fica no banco com as últimas falas da pessoa, para o dono do jogo ler (node tools/denuncias.mjs). Quem foi denunciado não é avisado.
    denunciar(eu, id, motivo) {
      id = Number(id); if (!pub(id) || id === eu) return nao('Jogador não encontrado.'); if (!MOTIVOS.some(m => m[0] === motivo)) return nao('Escolha um motivo.');
      const h = agora(), dia = h - 864e5; if (db.um('SELECT COUNT(*) n FROM denuncias WHERE de = ? AND quando > ?', eu, dia).n >= DENUNCIA.porDia) return nao('Você já fez muitas denúncias hoje.'); if (db.um('SELECT 1 x FROM denuncias WHERE de = ? AND contra = ? AND motivo = ? AND quando > ?', eu, id, motivo, dia)) return nao('Você já denunciou essa pessoa por isso hoje.');
      db.faz('INSERT INTO denuncias (de, contra, motivo, provas, quando) VALUES (?, ?, ?, ?, ?)', eu, id, motivo, JSON.stringify(ditas.get(id) || []), h); return { ok: true };
    },
    recentes(eu) { const mid = hub.mundoDe(eu); return { ok: true, lista: mid ? (falas.get(mid) || []).filter(f => f.de === eu || !bloqueio(eu, f.de)) : [] }; },
  };
  const L = criarLoja({ db, hub, agora, direitos, bloqueio });
  return { A, M, G, Cl, P, T, B, Te, C, V, L, Rua, perfil, ocupado: id => duelos.has(id) || trocas.has(id) };
}
