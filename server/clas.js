// Clãs (0.17.0): fundar, convidar, cargos, papo e ranking. Quem decide é daqui; a tela só pede e mostra.
import { nomeLimpo } from '../content/palavras.js';
import { CLA, PONTOS, DUELO, PAPEL } from '../content/cla.js';
import { MOEDA } from '../content/regras.js';
import { semanaDe } from '../content/casa.js';
import { diaReal } from '../engine/jogador.js';

const nao = motivo => ({ ok: false, motivo }), RE_NOME = /^[\p{L}\p{N} _-]{3,16}$/u;
const chaveDe = nome => nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();   // "Luz" e "lúz" são o mesmo nome
export function criarClas({ db, hub, agora, pub, bloqueio, achar }) {
  const meu = id => db.um('SELECT m.cla, m.papel, c.nome, c.lider FROM cla_membros m JOIN clas c ON c.id = m.cla WHERE m.conta = ?', id) || null;
  const gente = cla => db.todos("SELECT conta, papel, pontos FROM cla_membros WHERE cla = ? ORDER BY CASE papel WHEN 'lider' THEN 0 WHEN 'vice' THEN 1 ELSE 2 END, desde, conta", cla);
  const curto = id => pub(id).nome.split('#')[0], semana = () => semanaDe(diaReal(agora())), convites = new Map();   // 'de:para' → { cla, ate }
  const vista = eu => { const M = meu(eu); return M && { id: M.cla, nome: M.nome, papel: M.papel, gente: gente(M.cla).map(l => { const p = pub(l.conta); return { id: l.conta, nome: p.nome, aparencia: p.aparencia, on: p.online, papel: l.papel, pontos: l.pontos }; }) }; };
  const resumo = eu => { const M = meu(eu); return M && { id: M.cla, nome: M.nome, papel: M.papel }; };
  const avisar = (id, dizer) => hub.avisar(id, { t: 'cla', cla: resumo(id), dizer }), tudo = eu => ({ ok: true, cla: vista(eu) });
  const contar = (cla, txt, menos) => { const nome = db.um('SELECT nome FROM clas WHERE id = ?', cla).nome; for (const l of gente(cla)) if (l.conta !== menos) avisar(l.conta, [nome, txt]); };
  const alvo = (M, id) => M && db.um('SELECT conta, papel FROM cla_membros WHERE cla = ? AND conta = ?', M.cla, Number(id) || 0);
  const R = {
    ver: tudo, avisar: id => avisar(id),
    criar(eu, nome) {
      nome = String(nome || '').replace(/\s+/g, ' ').trim(); if (!RE_NOME.test(nome)) return nao('O nome precisa ter de 3 a 16 letras, números, espaço ou hífen.'); if (!nomeLimpo(nome)) return nao('Escolha outro nome.');
      const s = hub.sessao(eu); if (!s) return nao('Entre no jogo primeiro.'); if (meu(eu)) return nao('Você já está em um clã.'); if (db.um('SELECT 1 x FROM clas WHERE chave = ?', chaveDe(nome))) return nao('Já existe um clã com esse nome.');
      if (!((s.j.caixotas || 0) >= CLA.preco)) return nao(`Fundar um clã custa ${MOEDA.texto(CLA.preco)}.`);
      db.transacao(() => { const id = Number(db.faz('INSERT INTO clas (nome, chave, lider, criado) VALUES (?, ?, ?, ?)', nome, chaveDe(nome), eu, agora()).lastInsertRowid); db.faz("INSERT INTO cla_membros (conta, cla, papel, desde) VALUES (?, ?, 'lider', ?)", eu, id, agora()); hub.creditar(eu, j => { j.caixotas -= CLA.preco; }); });
      avisar(eu); return tudo(eu);
    },
    convidar(eu, nick) {
      const M = meu(eu); if (!M || M.papel === 'membro') return nao('Só quem lidera o clã convida.'); const mid = hub.mundoDe(eu); if (!mid) return nao('Você não está com os outros jogadores agora.');
      const q = achar(eu, mid, String(nick || '').trim()); if (!q.p || q.resto) return nao(q.motivo || 'Ninguém com esse nick está jogando agora.'); if (bloqueio(eu, q.p.id)) return nao('Não foi possível convidar.');
      const dele = meu(q.p.id); if (dele) return nao(dele.cla === M.cla ? `${q.p.apelido} já é do seu clã.` : `${q.p.apelido} já está em outro clã.`); if (gente(M.cla).length >= CLA.max) return nao('O clã está cheio.');
      const k = eu + ':' + q.p.id, h = agora(); for (const [x, v] of convites) if (v.ate < h) convites.delete(x); if (!convites.has(k)) { convites.set(k, { cla: M.cla, ate: h + CLA.convite }); hub.avisar(q.p.id, { t: 'cla.convite', de: pub(eu), nome: M.nome }); } return { ok: true, nome: q.p.apelido };
    },
    responder(eu, de, sim) {
      de = Number(de); const k = de + ':' + eu, v = convites.get(k); convites.delete(k); if (!v || v.ate < agora()) return nao('Esse convite não vale mais.'); if (!sim) { hub.avisar(de, { t: 'cla.recusado', de: pub(eu) }); return { ok: true }; }
      const M = meu(de); if (!M || M.cla !== v.cla || M.papel === 'membro') return nao('Esse convite não vale mais.'); if (meu(eu)) return nao('Você já está em um clã.'); if (gente(v.cla).length >= CLA.max) return nao('O clã está cheio.');
      db.faz("INSERT INTO cla_membros (conta, cla, papel, desde) VALUES (?, ?, 'membro', ?)", eu, v.cla, agora()); contar(v.cla, `${curto(eu)} entrou no clã`); return tudo(eu);
    },
    // o líder nomeia e tira vices
    papel(eu, id, papel) {
      const M = meu(eu), A = alvo(M, id); if (!M || M.papel !== 'lider') return nao('Só o líder muda cargos.'); if (!A || A.conta === eu) return nao('Essa pessoa não é do seu clã.'); if (papel !== 'vice' && papel !== 'membro') return nao('Cargo desconhecido.');
      if (papel === 'vice' && A.papel !== 'vice' && gente(M.cla).filter(l => l.papel === 'vice').length >= CLA.vices) return nao(`O clã já tem ${CLA.vices} vice-líderes.`);
      if (A.papel !== papel) { db.faz('UPDATE cla_membros SET papel = ? WHERE conta = ?', papel, A.conta); avisar(A.conta, [M.nome, `Agora você é ${PAPEL[papel].toLowerCase()}`]); } return tudo(eu);
    },
    passar(eu, id) {
      const M = meu(eu), A = alvo(M, id); if (!M || M.papel !== 'lider') return nao('Só o líder passa a liderança.'); if (!A || A.conta === eu) return nao('Essa pessoa não é do seu clã.');
      liderar(M.cla, A.conta, eu); contar(M.cla, `${curto(A.conta)} agora lidera o clã`); return tudo(eu);
    },
    // o líder tira qualquer um; o vice tira membros
    tirar(eu, id) {
      const M = meu(eu), A = alvo(M, id); if (!M || M.papel === 'membro') return nao('Só quem lidera o clã tira alguém.'); if (!A || A.conta === eu) return nao('Essa pessoa não é do seu clã.'); if (A.papel !== 'membro' && M.papel !== 'lider') return nao('O vice-líder só tira membros.');
      db.faz('DELETE FROM cla_membros WHERE conta = ?', A.conta); avisar(A.conta, [M.nome, 'Você saiu do clã']); return tudo(eu);
    },
    // o líder que sai deixa o lugar para o vice (ou o membro) mais antigo; o último a sair acaba com o clã
    sair(eu) {
      const M = meu(eu); if (!M) return tudo(eu); const resto = gente(M.cla).filter(l => l.conta !== eu);
      if (!resto.length) db.transacao(() => { for (const t of ['cla_membros', 'cla_feitos']) db.faz(`DELETE FROM ${t} WHERE cla = ?`, M.cla); db.faz('DELETE FROM clas WHERE id = ?', M.cla); });
      else { if (M.papel === 'lider') liderar(M.cla, resto[0].conta, eu); db.faz('DELETE FROM cla_membros WHERE conta = ?', eu); contar(M.cla, M.papel === 'lider' ? `${curto(eu)} saiu. ${curto(resto[0].conta)} agora lidera` : `${curto(eu)} saiu do clã`); }
      avisar(eu); return tudo(eu);
    },
    papo(eu, fala) { const M = meu(eu); if (!M) return false; for (const l of gente(M.cla)) if (l.conta !== eu && !bloqueio(eu, l.conta)) hub.avisar(l.conta, { t: 'chat', fala }); return true; },
    // ---------- vitórias ----------
    // ids: quem venceu junto. O clã ganha uma vez só, mesmo com várias pessoas dele. Conta de teste (foraDoRanking) não soma
    feito(ids, tipo) {
      const ja = new Set(); for (const id of [].concat(ids)) {
        const M = meu(id); if (!M || ja.has(M.cla)) continue; const s = hub.sessao(id), j = s ? s.j : JSON.parse(db.um('SELECT jogador FROM contas WHERE id = ?', id).jogador); if (j.foraDoRanking) continue; ja.add(M.cla);
        db.faz('INSERT INTO cla_feitos (cla, tipo, semana, q) VALUES (?, ?, ?, 1) ON CONFLICT (cla, tipo, semana) DO UPDATE SET q = q + 1', M.cla, tipo, semana()); db.faz('UPDATE cla_membros SET pontos = pontos + ? WHERE conta = ?', PONTOS[tipo], id);
      }
    },
    // chamado depois de o duelo entrar no histórico
    duelo(venceu, perdeu, motivo, turnos) {
      const a = meu(venceu), b = meu(perdeu); if (!a || b && a.cla === b.cla || motivo !== 'batalha' && turnos < DUELO.turnos) return;
      const dia = diaReal(agora()), n = db.todos("SELECT dados, quando FROM historico WHERE tipo = 'pvp' AND ((a = ? AND b = ?) OR (a = ? AND b = ?)) AND quando > ?", venceu, perdeu, perdeu, venceu, agora() - 86400000).filter(l => diaReal(l.quando) === dia && JSON.parse(l.dados).vencedor === venceu).length;
      if (n <= DUELO.porDia) R.feito(venceu, 'duelo');
    },
    ranking(eu) {
      const M = meu(eu), n = semana(), lista = so => {
        const t = new Map(); for (const l of db.todos('SELECT cla, tipo, semana, q FROM cla_feitos')) { if (so && l.semana !== n || !PONTOS[l.tipo]) continue; const f = t.get(l.cla) || t.set(l.cla, {}).get(l.cla); f[l.tipo] = (f[l.tipo] || 0) + l.q; }
        const l = [...t].map(([id, f]) => ({ id, f, v: Object.entries(f).reduce((a, [k, q]) => a + PONTOS[k] * q, 0) })).sort((a, b) => b.v - a.v || (b.f.disputa || 0) - (a.f.disputa || 0) || a.id - b.id).map((x, i) => ({ lugar: i + 1, ...x, eu: !!M && M.cla === x.id }));
        return l.filter(x => x.lugar <= CLA.topo || x.eu).map(x => { const c = db.um('SELECT nome, lider FROM clas WHERE id = ?', x.id); return { ...x, nome: c.nome, lider: curto(c.lider), gente: db.um('SELECT COUNT(*) n FROM cla_membros WHERE cla = ?', x.id).n }; });
      };
      return { ok: true, semana: lista(true), geral: lista(false) };
    },
  };
  const liderar = (cla, novo, velho) => db.transacao(() => { db.faz("UPDATE cla_membros SET papel = 'membro' WHERE conta = ?", velho); db.faz("UPDATE cla_membros SET papel = 'lider' WHERE conta = ?", novo); db.faz('UPDATE clas SET lider = ? WHERE id = ?', novo, cla); });
  return R;
}
