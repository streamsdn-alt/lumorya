// O que as pessoas fazem juntas (0.11.0): grupo, caçada, Vigília e Disputa do Farol. Quem decide tudo é daqui; a Sessao só pergunta e avisa como a luta acabou.
// O estado fica na memória e uma cópia vai para a tabela meta: reiniciar o servidor não desfaz os grupos.
import { GRUPO, CACADA, VIGILIA, DISPUTA } from '../content/grupo.js';
import { REGIOES } from '../content/regioes.js';
import { atributos } from '../engine/criatura.js';
import { diaReal } from '../engine/jogador.js';

const nao = motivo => ({ ok: false, motivo }), HORA = 3600000, DIA = 24 * HORA;
// a janela de agora (ou null) e a próxima
export function janelaDe(E, nome, agora) {
  const d0 = Math.floor((agora + E.fuso * HORA) / DIA); let prox = null;
  for (let d = d0; d <= d0 + 1; d++) for (const h of E.horas) { const de = d * DIA + (h - E.fuso) * HORA, ate = de + E.dura * 60000; if (agora >= de && agora < ate) return { id: `${nome}${d}-${h}`, de, ate }; if (!prox && de > agora) prox = de; }
  return { prox };
}
export function criarGrupos({ feito = () => {}, db, hub, agora, rng, pub, bloqueio, todos }) {
  const guardado = db.um("SELECT valor FROM meta WHERE chave = 'grupos'"); let E = { n: 0, grupos: {}, vigilia: null, disputa: null, campeao: null }; try { if (guardado) E = { ...E, ...JSON.parse(guardado.valor) }; } catch (e) { /* cópia estragada: começa vazio */ }
  const gravar = () => db.faz("INSERT OR REPLACE INTO meta (chave, valor) VALUES ('grupos', ?)", JSON.stringify(E));
  const curto = id => { const p = pub(id); return p ? p.nome.split('#')[0] : 'Lumeiro'; };
  const doJogador = id => Object.values(E.grupos).find(G => G.gente.includes(id)) || null, ligados = G => G.gente.filter(id => hub.online(id));
  const topo = j => Math.max(1, ...j.time.map(m => m.lv)), nomeR = id => (REGIOES.find(r => r.id === id) || {}).nome;
  const convites = new Map();   // 'de:para' → validade
  // ---------- o que cada um vê ----------
  const pessoa = (G, id) => { const p = pub(id), s = hub.sessao(id), m = s && s.j.time[0]; return { id, nome: curto(id), aparencia: p && p.aparencia, on: !!s, chefe: G.lider === id, regiao: s ? s.j.sala ? null : s.regiao : null, m: m ? { sp: m.sp, est: m.est, shiny: !!m.shiny, lv: m.lv, q: Math.max(0, m.hp / atributos(m).hp) } : null }; };
  const vistaGrupo = eu => { const G = doJogador(eu); if (!G) return null; const C = G.cacada; return { id: G.id, lider: G.lider, max: GRUPO.max, gente: G.gente.map(id => pessoa(G, id)), cacada: C && { regiao: C.regiao, nome: nomeR(C.regiao), ate: C.ate, total: C.total, feito: Math.min(C.total, Object.values(C.quem).reduce((a, b) => a + b, 0)), quem: C.quem, minhas: CACADA.minhas } }; };
  function eventos(eu) {
    passo(); const t = agora(), V = E.vigilia, D = E.disputa, G = doJogador(eu), s = hub.sessao(eu), dia = diaReal(t), jv = janelaDe(VIGILIA, 'v', t), jd = janelaDe(DISPUTA, 'd', t), jun = (s && s.j.junto) || {};
    return { cacadaFeita: jun.cacada === dia, vigilia: { prox: jv.prox || null, premio: jun.vigilia === dia, ...(V && !V.fim ? { aberta: true, ate: V.ate, onda: V.onda + 1, ondas: VIGILIA.ondas, feito: V.feito, meta: V.meta, minhas: (V.quem[eu] || 0), precisa: VIGILIA.minhas, gente: naSala().length } : {}) },
      disputa: { prox: jd.prox || null, campeao: E.campeao && { nome: E.campeao.nome, meu: E.campeao.ids.includes(eu) }, ...(D ? { aberta: true, ate: D.ate, dono: D.dono && { nome: D.dono.nome, meu: !!G && D.dono.g === G.id, desde: D.desde }, placar: placar(D).slice(0, 3).map(q => ({ nome: q.nome, ms: q.ms, meu: !!G && q.g === G.id })) } : {}) } };
  }
  const tudo = eu => { const e = eventos(eu); return { ok: true, agora: agora(), grupo: vistaGrupo(eu), ...e }; };   // eventos anda o relógio: vem antes
  const contar = G => { if (G) for (const id of ligados(G)) hub.avisar(id, { t: 'junto', ...tudo(id) }); }, contarTodos = (dizer, ids = todos()) => { for (const id of ids) hub.avisar(id, { t: 'junto', ...tudo(id), dizer }); };
  const dizer = (G, titulo, txt) => { for (const id of ligados(G)) hub.avisar(id, { t: 'junto', ...tudo(id), dizer: [titulo, txt] }); };
  // ---------- grupo ----------
  function tirarDe(G, id) { G.gente = G.gente.filter(x => x !== id); delete G.fora[id]; if (G.cacada) delete G.cacada.quem[id]; if (G.gente.length < 2) delete E.grupos[G.id]; else if (G.lider === id) G.lider = ligados(G)[0] || G.gente[0]; gravar(); for (const x of G.gente) hub.avisar(x, { t: 'junto', ...tudo(x) }); }
  const R = {
    ver: eu => tudo(eu),
    convidar(eu, id) {
      id = Number(id); if (id === eu || !hub.online(id)) return nao('Essa pessoa não está jogando agora.'); if (bloqueio(eu, id)) return nao('Não foi possível convidar.'); if (!hub.mundoDe(eu) || hub.mundoDe(eu) !== hub.mundoDe(id)) return nao('Vocês não estão no mesmo mundo.');
      const G = doJogador(eu); if (G && G.gente.includes(id)) return nao('Já está no seu grupo.'); if (G && G.gente.length >= GRUPO.max) return nao('O grupo está cheio.'); if (doJogador(id)) return nao(`${curto(id)} já está em outro grupo.`);
      const k = eu + ':' + id, h = agora(); for (const [q, v] of convites) if (v < h) convites.delete(q); if (convites.has(k)) return { ok: true, repetido: true }; convites.set(k, h + GRUPO.convite); hub.avisar(id, { t: 'grupo.convite', de: pub(eu), quantos: G ? G.gente.length : 1 }); return { ok: true };
    },
    responder(eu, de, sim) {
      de = Number(de); const k = de + ':' + eu, v = convites.get(k); convites.delete(k); if (!v || v < agora() || !hub.online(de)) return nao('Esse convite não vale mais.'); if (!sim) { hub.avisar(de, { t: 'grupo.recusado', de: pub(eu) }); return { ok: true }; }
      if (doJogador(eu)) return nao('Saia do seu grupo primeiro.'); let G = doJogador(de); if (G && G.gente.length >= GRUPO.max) return nao('O grupo está cheio.');
      if (!G) G = E.grupos[++E.n] = { id: E.n, lider: de, gente: [de], fora: {}, cacada: null }; G.gente.push(eu); gravar(); dizer(G, 'Grupo', `${curto(eu)} entrou no grupo`); return tudo(eu);
    },
    sair(eu) { const G = doJogador(eu); if (G) tirarDe(G, eu); return tudo(eu); },
    tirar(eu, id) { const G = doJogador(eu); id = Number(id); if (!G || G.lider !== eu) return nao('Só quem lidera o grupo pode tirar alguém.'); if (id === eu || !G.gente.includes(id)) return nao('Essa pessoa não está no grupo.'); tirarDe(G, id); hub.avisar(id, { t: 'junto', ...tudo(id), dizer: ['Grupo', 'Você saiu do grupo'] }); return tudo(eu); },
    // ---------- caçada ----------
    // três regiões da ilha onde o mais novo do grupo dá conta
    opcoes(eu) { const G = doJogador(eu), s = hub.sessao(eu); if (!G) return nao('A caçada é para grupos.'); const js = ligados(G).map(id => hub.sessao(id).j), lv = Math.min(...js.map(topo)), l = REGIOES.filter(r => r.mapa === s.j.mapa && r.niveis && r.niveis[0] <= lv + 2).slice(-3).reverse(); return { ok: true, lista: l.map(r => ({ id: r.id, nome: r.nome, niveis: r.niveis })), total: CACADA.porPessoa * js.length, dura: CACADA.dura }; },
    cacar(eu, regiao) {
      const G = doJogador(eu), o = R.opcoes(eu); if (!o.ok) return o; if (G.lider !== eu) return nao('Quem lidera o grupo escolhe a caçada.'); if (G.cacada) return nao('O grupo já está numa caçada.'); if (ligados(G).length < CACADA.min) return nao('Chame mais alguém: a caçada é de dois ou mais.');
      if (!o.lista.some(r => r.id === regiao)) return nao('Região desconhecida.'); G.cacada = { regiao, ate: agora() + CACADA.dura * 60000, total: o.total, quem: {} }; gravar(); dizer(G, 'Caçada em grupo', `${o.total} criaturas em ${nomeR(regiao)}`); return tudo(eu);
    },
    pararCacada(eu) { const G = doJogador(eu); if (!G || G.lider !== eu) return nao('Só quem lidera o grupo pode parar.'); G.cacada = null; gravar(); contar(G); return tudo(eu); },
    // o papo só do grupo
    papo(eu, fala) { const G = doJogador(eu); if (!G) return null; for (const id of ligados(G)) if (id !== eu && !bloqueio(eu, id)) hub.avisar(id, { t: 'chat', fala }); return G; },
    entrou(eu) { const G = doJogador(eu); if (G) { delete G.fora[eu]; contar(G); } hub.avisar(eu, { t: 'junto', ...tudo(eu) }); },
    saiu(eu) { const G = doJogador(eu); if (G) { G.fora[eu] = agora(); gravar(); for (const id of ligados(G)) if (id !== eu) hub.avisar(id, { t: 'junto', ...tudo(id) }); } },
  };
  const premiar = (id, qual, premio) => { const dia = diaReal(agora()); let deu = false; hub.creditar(id, j => { j.cont[qual + 's'] = (j.cont[qual + 's'] || 0) + 1; if (j.junto[qual] === dia) return; j.junto[qual] = dia; deu = true; for (const k in premio) j.itens[k] = (j.itens[k] || 0) + premio[k]; }); if (deu) feito(id, qual); return deu; };
  const doPremio = (deu, premio) => deu ? `+${premio.fragmento} fragmentos de luz` : 'O prêmio de hoje já era seu';
  // ---------- Vigília ----------
  const naSala = () => todos().filter(id => { const s = hub.sessao(id); return s && s.j.sala === 'vigilia'; }), metaDa = () => Math.max(1, naSala().length) * VIGILIA.porPessoa;
  function venceuNaVigilia(eu, id) {
    const V = E.vigilia; if (!V || V.fim || V.id !== id) return; V.quem[eu] = (V.quem[eu] || 0) + 1; V.feito++; let msg = null;
    if (V.feito >= V.meta) {
      V.onda++; V.feito = 0; V.meta = metaDa(); msg = [`Onda ${V.onda + 1} de ${VIGILIA.ondas}`, 'As sombras voltaram mais fortes'];
      if (V.onda >= VIGILIA.ondas) { V.fim = 'venceu'; gravar(); for (const k of Object.keys(V.quem)) { const c = Number(k), vale = V.quem[k] >= VIGILIA.minhas, deu = vale && premiar(c, 'vigilia', VIGILIA.premio); hub.avisar(c, { t: 'junto', ...tudo(c), dizer: ['A chama ficou acesa!', vale ? doPremio(deu, VIGILIA.premio) : `O prêmio é de quem venceu ${VIGILIA.minhas} ou mais`] }); } return; }
    }
    gravar(); contarTodos(msg, [...new Set([...naSala(), eu])]);
  }
  // ---------- Disputa do Farol ----------
  const placar = D => { const t = { ...D.tempo }; if (D.dono) t[D.dono.g] = (t[D.dono.g] || 0) + Math.max(0, Math.min(agora(), D.ate) - D.desde); return Object.entries(t).map(([g, ms]) => ({ g: Number(g), ms, nome: D.nomes[g] })).sort((a, b) => b.ms - a.ms); };
  function tomar(eu, id) {
    const D = E.disputa, G = doJogador(eu); if (!D || D.id !== id || !G || agora() >= D.ate || (D.dono && D.dono.g === G.id)) return false; const t = agora(); if (D.dono) D.tempo[D.dono.g] = (D.tempo[D.dono.g] || 0) + t - D.desde;
    // guardam o Farol as criaturas da frente de quem está no grupo; as mais fortes completam
    const js = ligados(G).map(q => hub.sessao(q).j).filter(j => j.time.length), time = []; for (let k = 0; time.length < DISPUTA.defesa && k < 6; k++) for (const j of js) if (j.time[k] && !j.time[k].astro && time.length < DISPUTA.defesa) time.push([j.time[k].sp, j.time[k].est, !!j.time[k].shiny]);
    const nome = 'Grupo de ' + curto(G.lider); D.nomes[G.id] = nome; D.gente[G.id] = [...new Set([...(D.gente[G.id] || []), ...G.gente])]; D.dono = { g: G.id, nome, time }; D.desde = t; gravar(); contarTodos(['Disputa do Farol', `${nome} tomou o Farol`]); return true;
  }
  // ---------- o relógio ----------
  function passo() {
    const t = agora(); let mudou = false; const v = janelaDe(VIGILIA, 'v', t), d = janelaDe(DISPUTA, 'd', t), dizerTodos = [];
    for (const G of Object.values(E.grupos)) {
      for (const id of [...G.gente]) if (hub.online(id)) delete G.fora[id]; else if (!G.fora[id]) G.fora[id] = t; else if (t - G.fora[id] > GRUPO.volta) { G.fora[id] = 0; tirarDe(G, id); }
      if (E.grupos[G.id] && G.cacada && t >= G.cacada.ate) { G.cacada = null; mudou = true; dizerTodos.push(() => dizer(G, 'Caçada em grupo', 'O tempo acabou. Tentem de novo!')); }
    }
    if (E.vigilia && !E.vigilia.fim && t >= E.vigilia.ate) { E.vigilia.fim = 'tempo'; mudou = true; const q = Object.keys(E.vigilia.quem).map(Number); dizerTodos.push(() => contarTodos(['Vigília', 'A chama se apagou. Ela volta na próxima hora marcada'], q)); }
    if (v.id && (!E.vigilia || E.vigilia.id !== v.id)) { E.vigilia = { ...v, onda: 0, feito: 0, meta: metaDa(), quem: {}, fim: null }; mudou = true; dizerTodos.push(() => contarTodos(['A Vigília começou', 'Toque em Grupo para entrar'])); }
    if (E.disputa && t >= E.disputa.ate) {
      const D = E.disputa, p = placar(D)[0]; E.disputa = null; mudou = true; if (p) { const ids = D.gente[p.g] || []; E.campeao = { nome: p.nome, ids }; for (const id of ids) hub.creditar(id, j => { j.cont.disputas = (j.cont.disputas || 0) + 1; }); feito(ids, 'disputa'); }
      dizerTodos.push(() => contarTodos(['Disputa do Farol', p ? `${p.nome} venceu! O Farol brilha por eles` : 'Ninguém tomou o Farol desta vez']));
    }
    if (d.id && !E.disputa) { E.disputa = { ...d, dono: null, desde: 0, tempo: {}, nomes: {}, gente: {} }; mudou = true; dizerTodos.push(() => contarTodos(['A Disputa do Farol começou', 'Junte o seu grupo na Cidade'])); }
    if (mudou) gravar(); for (const f of dizerTodos) f();
  }
  // ---------- o que a Sessao de cada um pergunta ----------
  const pausa = new Map();
  R.ganchos = eu => ({
    mesmoGrupo: outro => { const G = doJogador(eu); return !!G && G.gente.includes(Number(outro)); },
    vigilia() { passo(); const V = E.vigilia; return V && !V.fim ? { id: V.id, onda: V.onda } : null; },
    disputa() {
      passo(); const D = E.disputa, G = doJogador(eu), t = agora(); if (!D) return { erro: 'A disputa ainda não começou.' }; if (!G || ligados(G).length < DISPUTA.min) return { erro: 'A disputa é de grupos: chame pelo menos mais um.' };
      if (D.dono && D.dono.g === G.id) return { erro: 'O Farol já é do seu grupo. Segurem até o fim!' }; const p = (pausa.get(eu) || 0) - t; if (p > 0) return { erro: `Respire. Dá para tentar de novo em ${Math.ceil(p / 1000)} segundos.` };
      return { id: D.id, nome: D.dono ? D.dono.nome : 'Sombras do Farol', time: D.dono ? D.dono.time : null };
    },
    // uma luta terminou: { tipo, solta: era uma criatura solta, regiao, vigilia, disputa }. Devolve linhas para a tela de resultados
    fim(f) {
      const venceu = f.tipo === 'vitoria', G = doJogador(eu), linhas = [], C = G && G.cacada; passo();
      if (f.vigilia && venceu) venceuNaVigilia(eu, f.vigilia);
      if (f.disputa) { if (venceu) linhas.push(tomar(eu, f.disputa) ? 'O Farol agora é do seu grupo!' : 'A disputa já tinha acabado.'); else pausa.set(eu, agora() + DISPUTA.espera * 1000); }
      if (C && f.solta && f.regiao === C.regiao && (venceu || f.tipo === 'captura') && G.cacada) {
        C.quem[eu] = (C.quem[eu] || 0) + 1; const n = Object.values(C.quem).reduce((a, b) => a + b, 0); linhas.push(`Caçada em grupo: ${Math.min(n, C.total)} de ${C.total}.`);
        if (n >= C.total) { G.cacada = null; for (const id of G.gente) { const vale = (C.quem[id] || 0) >= CACADA.minhas, deu = vale && premiar(id, 'cacada', CACADA.premio); hub.avisar(id, { t: 'junto', ...tudo(id), dizer: ['Caçada completa!', vale ? doPremio(deu, CACADA.premio) : `O prêmio é de quem pegou ${CACADA.minhas} ou mais`] }); } }
        gravar();
      }
      contar(G); return linhas;
    },
  });
  R.passo = passo; R.estado = () => E; return R;
}
