// A rua no servidor (1.22): as casas dos amigos, bater na porta, correio e ranking.
// Ninguém entra na casa de outra pessoa sem o dono estar dentro dela e aceitar, uma visita por vez.
import { fachadaDe } from '../engine/rua.js';
import { daSemanaN } from '../engine/semana.js';
import { semanaDe } from '../content/casa.js';
import { diaReal } from '../engine/jogador.js';
import { RUA, CORREIO } from '../content/rua.js';
import { ITENS } from '../content/itens.js';
import { suavizar } from '../content/palavras.js';
import { limparFala } from '../content/chat.js';

const nao = motivo => ({ ok: false, motivo }), BATE = 45000, ESPERA = 8000, CACHE = 60000;
export function criarRua({ db, contas, hub, agora, rng, pub, amigos, bloqueio, V }) {
  const linha = id => db.um('SELECT * FROM contas WHERE id = ?', id), jogador = id => { const s = hub.sessao(id); if (s) return s.j; const l = linha(id); return l ? contas.jogador(l) : null; };
  const casa = (id, eu) => { const p = pub(id), j = jogador(id), s = hub.sessao(id); return { id, nome: p.apelido || p.nome.split('#')[0], eu: id === eu, online: p.online, emCasa: !!s && s.j.sala === 'casa', fora: fachadaDe(j) }; };
  const novos = eu => db.todos('SELECT de FROM correio WHERE para = ? AND aberto = 0', eu).filter(l => !bloqueio(eu, l.de)).length;
  function rua(eu) {
    const l = db.todos("SELECT b, quando FROM amizades WHERE a = ? AND estado = 'aceito' ORDER BY quando, b", eu).map(x => x.b).filter(b => amigos(eu, b) && linha(b));
    const cabem = l.length <= RUA.max - 1 ? l : l.slice().sort((a, b) => hub.online(b) - hub.online(a)).slice(0, RUA.max - 1).sort((a, b) => l.indexOf(a) - l.indexOf(b));   // quando não cabem todos, quem está jogando tem preferência
    return { ok: true, casas: [eu, ...cabem].map(id => casa(id, eu)), correio: novos(eu) };
  }
  // ---------- bater na porta ----------
  const batidas = new Map(), ultima = new Map();   // 'visitante:dono' → validade · → quando bateu
  function bater(eu, id) {
    id = Number(id); if (id === eu || !amigos(eu, id)) return nao('Só amigos batem na porta.'); const s = hub.sessao(eu), k = eu + ':' + id, t = agora();
    if (!s || s.j.sala !== 'rua') return nao('Vá até a porta da casa.'); if (t - (ultima.get(k) || 0) < ESPERA) return nao('Espere um pouquinho antes de bater de novo.'); ultima.set(k, t);
    const nome = pub(id).apelido || pub(id).nome.split('#')[0];
    if (!hub.online(id)) { const dia = diaReal(t); if (!db.todos("SELECT quando FROM correio WHERE para = ? AND de = ? AND tipo = 'batida'", id, eu).some(l => diaReal(l.quando) === dia)) guardar(id, eu, 'batida', ''); return { ok: true, ausente: true, texto: `${nome} não está jogando. Seu aviso ficou na caixa de correio.` }; }
    if (V.podeReceber(id)) { hub.avisar(id, { t: 'visita.batida', de: pub(eu), fora: true }); return { ok: true, ausente: true, texto: `${nome} está jogando, mas fora de casa. Avisamos que você bateu.` }; }
    batidas.set(k, t + BATE); hub.avisar(id, { t: 'visita.batida', de: pub(eu) }); return { ok: true, texto: `Esperando ${nome} abrir...` };
  }
  function abrir(eu, de, aceitar) {
    de = Number(de); const k = de + ':' + eu, v = batidas.get(k); batidas.delete(k); if (!v || v < agora() || !hub.online(de)) return nao('Quem bateu já foi embora.');
    if (!aceitar) { hub.avisar(de, { t: 'visita.naoabriu', de: pub(eu) }); return { ok: true }; }
    const s = hub.sessao(de); if (!s || s.j.sala !== 'rua') return nao('Quem bateu já foi embora.');
    const r = V.entrar(de, eu); if (r.ok) hub.avisar(de, { t: 'visita.abriu', ...r }); return r.ok ? { ok: true } : nao('Não deu para abrir agora.');
  }
  const saiu = eu => { for (const k of batidas.keys()) if (k.split(':').includes(String(eu))) batidas.delete(k); };
  // ---------- correio ----------
  function guardar(para, de, tipo, texto) {
    db.faz('INSERT INTO correio (para, de, tipo, texto, quando) VALUES (?, ?, ?, ?, ?)', para, de, tipo, texto, agora()); hub.avisar(para, { t: 'correio' });
    db.faz("DELETE FROM correio WHERE para = ? AND id NOT IN (SELECT id FROM correio WHERE para = ? ORDER BY (tipo = 'presente' AND aberto = 0) DESC, id DESC LIMIT ?)", para, para, CORREIO.guarda);
    db.faz('DELETE FROM correio WHERE quando < ?', agora() - CORREIO.validade * 86400000);
  }
  const deHoje = (de, para, tipo) => { const dia = diaReal(agora()); return db.todos('SELECT quando FROM correio_envios WHERE de = ? AND para = ? AND tipo = ?', de, para, tipo).filter(l => diaReal(l.quando) === dia).length; };
  const anotar = (de, para, tipo) => { db.faz('DELETE FROM correio_envios WHERE quando < ?', agora() - 2 * 86400000); db.faz('INSERT INTO correio_envios (de, para, tipo, quando) VALUES (?, ?, ?, ?)', de, para, tipo, agora()); };
  const K = {
    ver(eu) {
      const l = db.todos('SELECT id, de, tipo, texto, quando, aberto FROM correio WHERE para = ? ORDER BY id DESC', eu).filter(x => !bloqueio(eu, x.de) && linha(x.de)).map(x => ({ ...x, nome: pub(x.de).apelido || pub(x.de).nome.split('#')[0], texto: x.tipo === 'presente' && !x.aberto ? '' : x.texto }));
      db.faz("UPDATE correio SET aberto = 1 WHERE para = ? AND tipo != 'presente'", eu); return { ok: true, lista: l };
    },
    pode(eu, id) { id = Number(id); return !amigos(eu, id) ? nao('Só entre amigos.') : { ok: true, presente: !deHoje(eu, id, 'presente'), recados: Math.max(0, CORREIO.porDia - deHoje(eu, id, 'recado')) }; },
    mandar(eu, id, texto) {
      const p = K.pode(eu, id); if (!p.ok) return p; if (!p.recados) return nao('Você já deixou bastante recado hoje.'); const t = [...suavizar(limparFala(texto))].slice(0, CORREIO.letras).join('').trim(); if (!t) return nao('Escreva alguma coisa.');
      db.transacao(() => { anotar(eu, Number(id), 'recado'); guardar(Number(id), eu, 'recado', t); }); return { ok: true };
    },
    presentear(eu, id) { const p = K.pode(eu, id); if (!p.ok) return p; if (!p.presente) return nao('O presente de hoje já foi. Amanhã tem outro!'); db.transacao(() => { anotar(eu, Number(id), 'presente'); guardar(Number(id), eu, 'presente', JSON.stringify(CORREIO.presentes[Math.floor(rng() * CORREIO.presentes.length)])); }); return { ok: true }; },
    abrir(eu, n) {
      const x = db.um("SELECT * FROM correio WHERE id = ? AND para = ? AND tipo = 'presente' AND aberto = 0", Number(n), eu); if (!x || bloqueio(eu, x.de)) return nao('Esse presente já foi aberto.'); if (!hub.sessao(eu)) return nao('Entre no jogo primeiro.');
      const P = JSON.parse(x.texto); db.transacao(() => { db.faz('UPDATE correio SET aberto = 1 WHERE id = ?', x.id); hub.creditar(eu, j => { for (const k in P) j.itens[k] = (j.itens[k] || 0) + P[k]; }); });
      return { ok: true, itens: P, linhas: Object.entries(P).map(([k, q]) => `${q}× ${ITENS[k].nome}`) };
    },
  };
  // ---------- ranking da semana ----------
  // Só contas comuns: quem tem foraDoRanking (a conta de teste do dono) nunca aparece, nem para si.
  let feito = null;
  function ranking(eu) {
    const t = agora(), n = semanaDe(diaReal(t)); if (!feito || t - feito.t > CACHE || feito.n !== n) {
      const E = [], B = [], R = [], EA = [], BA = [];
      for (const { id } of db.todos('SELECT id FROM contas')) { let j; try { const s = hub.sessao(id); j = s ? s.j : JSON.parse(linha(id).jogador); } catch (e) { continue; } if (!j || j.foraDoRanking) continue; const S = daSemanaN(j, n), A = daSemanaN(j, n - 1); if (S && S.especies) E.push([id, S.especies]); if (S && S.shiny) B.push([id, S.shiny]); if (A && A.especies) EA.push([id, A.especies]); if (A && A.shiny) BA.push([id, A.shiny]); if (j.recordes && j.recordes.joao > 0) R.push([id, j.recordes.joao]); }
      const maior = l => l.sort((a, b) => b[1] - a[1] || a[0] - b[0]); feito = { t, n, especies: maior(E), shiny: maior(B), campeao: R.sort((a, b) => a[1] - b[1] || a[0] - b[0]), antes: { especies: maior(EA).slice(0, 1), shiny: maior(BA).slice(0, 1) } };
    }
    const pinta = l => l.map(([id, v], i) => ({ lugar: i + 1, id, v, nome: pub(id).apelido || pub(id).nome.split('#')[0], eu: id === eu })), top = l => { const q = pinta(l), a = q.slice(0, 10), m = q.find(x => x.eu); return m && !a.includes(m) ? [...a, m] : a; };
    return { ok: true, especies: top(feito.especies), shiny: top(feito.shiny), campeao: top(feito.campeao), antes: { especies: pinta(feito.antes.especies)[0] || null, shiny: pinta(feito.antes.shiny)[0] || null }, fora: !!(hub.sessao(eu) && hub.sessao(eu).j.foraDoRanking) };
  }
  return { rua, bater, abrir, saiu, K, ranking, esquecerRanking: () => { feito = null; } };
}
