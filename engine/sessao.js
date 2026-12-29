// Sessão de jogo: TODA mudança de progresso passa por aqui. No modo local o navegador cria uma Sessao;
// no modo online quem cria é o servidor, e o navegador só pede e mostra. Assim batalha, captura, economia
// e recompensas são decididas por quem guarda o progresso. Tudo síncrono, sem tela e sem rede.
import { criarBatalha, resolverTurno, substituir, encerrar, acaoIA, ativo } from './combate.js';
import { criar, atributos, forma, ganharXp, nivelDeEvoluir } from './criatura.js';
import { tentarCaptura, seguraNivel } from './captura.js';
import { sortearRecompensa, sortearPremioBoss, distribuirXp, pagar } from './recompensas.js';
import { bausDoDia, eventosAgora, passoBosses, bossVisivel, climas, lendarioAgora } from './vivo.js';
import { Aparicoes, ehFeroz } from './aparicoes.js';
import { RAID } from '../content/astros.js';
import { passoRaid, raidNoRelogio, criaturaDaRaid, entrarNaRaid, ferir, podeApontar, receberAstro, devolverAstros, nomeDoAstro } from './raid.js';
import { xpDoLumeiro, multDaCaptura, obedece, melhorar, refinar, aumentarMochila, cabe, escolherAfinidade, afinar } from './lumbra.js';
import { usarItem, equipar } from './inventario.js';
import { comprarItem, venderItem, ofertasDoDia, comprarCriatura, venderCriatura } from './comercio.js';
import { novasConquistas } from './conquistas.js';
import { diaReal, periodoDoJogo } from './jogador.js';
import { gerarMundo, regiaoEm } from './mundo.js';
import { ACHADO, SINOS } from '../content/lugares.js';
import { ESPECIES, ehLendario } from '../content/especies.js';
import { ITENS } from '../content/itens.js';
import { VIAGEM } from '../content/porto.js';
import { REGIOES, REGIAO, MAPAS, MAPA_INICIAL, cidadeDe, mapaDaRegiao } from '../content/regioes.js';
import { SALAS } from '../content/interiores.js';
import { verDaqui } from './neblina.js';
import { GALERIA, CORREDORES, ehGaleria, salaN } from '../content/galeria.js';
import { abrirJogada, agirMestre, depoisDoTurno } from './jogadas.js';
import { andar, premioDoAndar } from './torre.js';
import { TORRE } from '../content/torre.js';
import { EVOLUCAO } from '../content/regras.js';
import { VIGILIA } from '../content/grupo.js';
import { sortearSombra } from './sombras.js';
import { novoGrupo, presentes, varrer, aceso, resolvida, criaturaGuardia, entrarNaLuta, sairDaLuta, agirGuardiao } from './galeria.js';
import { desmaiadoDoDia, socorrido } from './desmaiado.js';
import { ENCONTROS } from '../content/encontros.js';
import { DESAFIADORES, FAGULHAS, regiaoAberta, estaLa, noNivel, nivelDaRegiao } from '../content/desafios.js';
import { BOSS, TODOS_EMBLEMAS as EMBLEMAS } from '../content/segredos.js';
import { CAIXAS, MOEDA, INICIANTE, familiaDe, LENDARIO, INICIAIS, ECONOMIA, PRISMA_ENERGIA, APARICOES, PRISMA_RARO, FRAGMENTO, CARINHO, XP, tetoDe } from '../content/regras.js';
import { MARCOS_BESTIARIO } from '../content/bestiario.js';
import { TUTORIAL_BICHOS } from '../content/guia.js';
import { MISSOES, MISSAO, MAX_MISSOES_ATIVAS, PRINCIPAL } from '../content/missoes.js';
import { MORADORES } from '../content/moradores.js';
import { HISTORIA, parteDeHoje } from '../content/historias.js';
import { CLIMA } from '../content/clima.js';
import { registrarChegada, ganharVinculo, anotarBatalha, anotarEvolucao, limparApelido, nomeProprio, folegoDe, cabeHoje, reacao, progressoDoVinculo } from './vinculo.js';
import { VINCULO, INTERACOES } from '../content/vinculo.js';
import { pontosDeExploracao, quemExplora } from './exploracao.js';
import { HAB_EXPLORACAO } from '../content/exploracao.js';
import { darIdentidade } from './unico.js';
import { ehNatal, presenteDoDia } from '../content/natal.js';
import { ROUPAS, roupasDaSemana } from '../content/roupas.js';
import { MOBILIA, PISOS, PAREDES, TAMANHOS, moveisDaSemana } from '../content/casa.js';
import { porNaCasa, moverNaCasa, guardarPeca, crescer } from './casa.js';
import { diariasDeHoje, vistaDiarias, contarDiaria } from './diarias.js';
import { perfilDe, titulosDe, TITULOS } from './perfil.js';

const MUNDOS = {}; export const mundoPadrao = (id = 'ilha1') => (MUNDOS[id] ||= gerarMundo(id));
const nao = motivo => ({ ok: false, motivo });
const mais = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
import { obstaculosDe, quemLeva, leva } from './caminhos.js';
import { LEMBRANCA, LEMBRANCA_REGRA, vidrosDe } from '../content/lembrancas.js';
import { Pares } from './lembrancas.js';
import { VOLTA } from '../content/voltas.js';
import { MONTARIA, OBSTACULO } from '../content/caminhos.js';
import { ajudou, abrirCaca, cacasVivas, chanceDaCaca } from './caca.js';
import { completarFora, premioDaExpedicao } from './rua.js';
import { semanaAtual } from './semana.js';
import { CORES_DA_PAREDE, CORES_DO_TELHADO, PINTURA, CANTEIROS, JARDIM, NO_CERCADO, EXPEDICAO } from '../content/rua.js';
import { FESTAS, festaDe, presenteDaFesta } from '../content/festas.js';
const COM_LISTA = new Set(['turno', 'ajustarPerfil', 'equipar', 'tocarSinos', 'soltarNoCercado', 'mandarExpedicao']);   // só estes recebem lista ou objeto
export const METODOS = ['verVolta', 'apontarLuz', 'ouvirHistoria', 'galeria', 'entrarGaleria', 'abrirGrupo', 'mexerNaGaleria', 'enfrentarVigia', 'enfrentarGuardiao', 'socorrer', 'enfrentarCelestial', 'apontarCelestial', 'pintarFora', 'comprarEnfeite', 'porEnfeite', 'soltarNoCercado', 'mandarExpedicao', 'receberExpedicao', 'presenteDaFesta', 'capturarBoss', 'receberLuz', 'entrarRegiao', 'entrarSala', 'sairSala', 'curar', 'selvagens', 'encontrar', 'desafiar', 'subirTorre', 'lutarVigilia', 'desafiarFarol', 'chefe', 'mundoVivo', 'comprarDoMercador', 'turno', 'substituir', 'abrirBau', 'comprarItem', 'venderItem', 'ofertas', 'comprarCriatura', 'venderCriatura', 'usarItem', 'equipar', 'lider', 'guardar', 'levar', 'missoes', 'aceitarMissao', 'entregarMissao', 'tutorial', 'seguirMissao', 'premioBestiario', 'apelidar', 'interagir', 'explorar', 'melhorarLumbra', 'refinar', 'aumentarMochila', 'lendario', 'presenteDeNatal', 'favoritar', 'andar', 'comprarRoupa', 'comprarMovel', 'venderMovel', 'comprarAcabamento', 'crescerCasa', 'porMovel', 'moverMovel', 'guardarMovel', 'usarAcabamento', 'perfil', 'ajustarPerfil', 'montar', 'desmontar', 'quebrar', 'abrirAtalho', 'atravessar', 'pegarAchado', 'tocarSinos', 'navegar', 'escolherAfinidade'];

// o prêmio de quem ajudou: uma vez por raid
export function premiarRaid(j, r) { if (!pagar(j, 'raid:' + r.id, { caixotas: RAID.premio.caixotas, itens: { ...RAID.premio.itens } })) return false; mais(j.cont, 'raids'); return true; }

export class Sessao {
  // o: { agora(): ms, mundo, quem: id de quem joga, aoBossMorto(aparição),
  //      vivo: { ler() → estado do mundo cooperativo (ou null se joga sozinho), gravar(estado), idMundo(), abertas() → regiões abertas no mundo, jogadores() → [[x, y]] } }
  constructor(jogador, rng, o = {}) { this.j = jogador; this.rng = rng; this.agora = o.agora || (() => Date.now()); this.m = o.mundo || mundoPadrao(jogador.mapa); this.o = o; this.b = null; this.regiao = this.regiaoDeOnde() || cidadeDe(jogador.mapa); this.seq = 0; }
  // ---------- 0.8.4: o lugar de quem sai ----------
  // Só para voltar ao mesmo ponto: nenhum prêmio nem regra lê isto. Fora de casa, só vale em região aberta para a conta.
  guardarLugar(x, y, dir = 0, lote = null) {
    const j = this.j; if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (!j.sala && (x < 0 || y < 0 || x >= this.m.w * 16 || y >= this.m.h * 16)) return false;
    if (!j.sala) { const r = regiaoEm(this.m, Math.floor(x / 16), Math.floor(y / 16)); if (r && !regiaoAberta(j, r.id)) return false; }
    j.onde = { mapa: j.mapa, sala: j.sala || null, x: Math.round(x), y: Math.round(y), dir: [0, 1, 2, 3].includes(dir) ? dir : 0, ...(j.sala === 'rua' && Number.isInteger(lote) ? { lote } : {}) }; return true;
  }
  regiaoDeOnde() { const j = this.j, o = j.onde; if (!o || j.sala || o.sala || o.mapa !== j.mapa) return null; const r = regiaoEm(this.m, Math.floor(o.x / 16), Math.floor(o.y / 16)); return r && r.mapa === j.mapa && regiaoAberta(j, r.id) ? r.id : null; }
  // as aparições fixas: no servidor, uma lista só para todos (o.aparicoes); sozinho, a da própria sessão
  ap() { const A = this.o.aparicoes; return A ? (A.de ? A.de(this.j.mapa) : A) : ((this.minhas ||= {})[this.j.mapa] ||= new Aparicoes(this.m, this.rng, this.agora)); }   // cada ilha tem a sua lista
  teto() { return tetoDe(this.j); }
  // quem saiu do jogo no meio de uma batalha solta a criatura
  largar() { if (this.b && this.b.aparicao) this.ap().soltar(this.b.aparicao, this.quem()); }
  // a cidade (região segura) da ilha onde o jogador está: Cidade do Farol ou Vitral
  cidade() { return cidadeDe(this.j.mapa); }
  M() { return MAPAS[this.j.mapa] || MAPAS.ilha1; }
  dia() { return diaReal(this.agora()); }
  // ---------- mundo vivo: baús do dia, espécie em alta, eventos e bosses ----------
  // Sozinho, o estado dos bosses fica na gravação do jogador; num mundo com amigos, fica no mundo (um só para todos).
  idMundo() { const h = this.o.vivo; return String((h && h.idMundo && h.idMundo()) || this.o.idMundo || 'solo'); }
  vivoLer() { const h = this.o.vivo; return (h && h.ler()) || (this.j.vivo ||= {}); }
  vivoGravar(e) { const h = this.o.vivo; if (h && e !== this.j.vivo) h.gravar(e); }
  abertas() { const h = this.o.vivo, l = h && h.abertas && h.abertas(); return l || REGIOES.filter(r => r.mapa === this.j.mapa && noNivel(this.j, r.id)).map(r => r.id); }
  // O navegador pergunta de tempos em tempos. A posição (em tiles) só serve para o boss não nascer em cima de ninguém.
  mundoVivo(x, y) {
    if (Number.isFinite(x) && Number.isFinite(y)) this.pos = [Math.max(0, Math.min(this.m.w, x)), Math.max(0, Math.min(this.m.h, y))];
    const agora = this.agora(), dia = this.dia(), idM = this.idMundo(), V = this.vivoLer(), h = this.o.vivo, j = this.j;
    if (passoBosses(V, agora, this.rng, { mapa: this.m, abertas: () => this.abertas(), jogadores: () => (h && h.jogadores && h.jogadores()) || (this.pos ? [this.pos] : []) })) this.vivoGravar(V);
    const aqui = this.regiao, abertos = j.bausDia && j.bausDia.dia === dia ? j.bausDia.abertos : [], levou = ev => j.mercador && j.mercador.id === ev.id ? j.mercador.comprados : [];
    return { ok: true, dia, agora,
      bosses: V.bosses.filter(b => bossVisivel(b, agora) && mapaDaRegiao(b.regiao) === j.mapa).map(b => ({ id: b.id, regiao: b.regiao, nome: b.nome, sp: b.sp, est: b.est, lv: b.lv, shiny: b.shiny, de: b.de, ate: b.ate, ferido: b.vida != null, aberta: regiaoAberta(j, b.regiao), venci: j.pagas.includes('boss:' + b.id), ...(b.regiao === aqui ? { x: b.x, y: b.y } : {}) })),   // fora da região do boss, o mapa só sabe a região
      periodo: periodoDoJogo(agora),
      eventos: eventosAgora(this.m, agora, idM).map(e => ({ id: e.id, tipo: e.tipo, regiao: e.regiao || null, ate: e.ate, sp: e.sp, ...(e.tipo === 'mercador' && e.regiao === aqui ? { x: e.x, y: e.y, ofertas: e.ofertas, comprados: levou(e) } : {}) })),
      baus: bausDoDia(this.m, dia, idM).filter(b => b.regiao === aqui).map(b => ({ id: b.id, x: b.x, y: b.y, aberto: abertos.includes(b.id) })),
      hoje: { bosses: j.bossDia && j.bossDia.dia === dia ? j.bossDia.n : 0, completos: BOSS.completosPorDia },
      clima: climas(agora, idM), climaAte: (Math.floor(agora / (CLIMA.janelaMin * 60000)) + 1) * CLIMA.janelaMin * 60000, missoes: this.missoes().lista, raid: this.raidAqui(), lendario: this.lendarioAqui(), cacas: cacasVivas(j, agora), diarias: this.diarias() };
  }
  comprarDoMercador(n) {
    if (this.b) return nao('Em batalha.');
    const ev = eventosAgora(this.m, this.agora(), this.idMundo()).find(e => e.tipo === 'mercador' && e.regiao === this.regiao); if (!ev) return nao('O mercador viajante não está por aqui.');
    const o = Number.isInteger(n) && Object.hasOwn(ev.ofertas, n) && ev.ofertas[n], j = this.j; if (!o) return nao('Ele não tem isso.');
    if (!j.mercador || j.mercador.id !== ev.id) j.mercador = { id: ev.id, comprados: [] };
    if (j.mercador.comprados.includes(n)) return nao('Você já levou esse. Ele só traz um de cada.');
    if (j.caixotas < o.preco) return nao(`Faltam ${MOEDA.texto(o.preco - j.caixotas)}.`); if (!cabe(j, o.item, 1)) return nao('A mochila está cheia.');
    j.caixotas -= o.preco; mais(j.itens, o.item); j.mercador.comprados.push(n); return { ok: true, item: o.item, nome: ITENS[o.item].nome, total: o.preco };
  }
  // porta única: confere o nome, executa, e anota conquistas novas
  chamar(metodo, args = []) {
    if (!METODOS.includes(metodo)) return nao('Pedido desconhecido.');
    // 0.31.0: lista ou objeto no lugar de um nome ou número viraria texto escondido (["__proto__"] -> "__proto__") e escaparia das conferências
    if (!COM_LISTA.has(metodo) && (!Array.isArray(args) || args.some(x => x !== null && typeof x === 'object'))) return nao('Pedido recusado.');
    const foram = this.b ? [] : devolverAstros(this.j, this.agora());   // o mês com o celestial acabou
    this.fez = []; let r; try { r = this[metodo](...args); } catch (e) { return nao('Pedido inválido.'); }
    if (foram.length) r.astrosForam = foram;
    afinar(this.j);   // quem entrou ou saiu do time e do armazém ganha ou perde o brilho da Afinidade
    if (this.fez.length) r.diarias = this.fez;   // tarefas do dia que terminaram agora, já pagas
    const novas = novasConquistas(this.j); for (const k of novas) this.j.conquistas[k] = this.agora();
    if (novas.length) r.conquistas = novas;
    return r;
  }
  estado() { return { jogador: this.j, regiao: this.regiao, b: this.b && { s: this.b.s, nome: this.b.nome, chefeSelvagem: !!this.b.chefeSelvagem, lendario: this.b.lendario || null, regiao: this.b.regiao, tutorial: this.b.tutorial || null, feroz: !!this.b.feroz, galeria: this.b.galeria || null } }; }
  acordado() { return this.j.time.some(m => m.hp > 0); }
  registrar(m) { if (!this.j.bestiario[m.sp]) semanaAtual(this.j, this.dia()).especies++; (this.j.bestiario[m.sp] ||= {})[`${m.est}${m.shiny ? 's' : ''}`] = 1; }
  porId(id) { return this.j.time.find(m => m.id === id) || this.j.armazem.find(m => m.id === id); }

  // ---------- começo e mapa ----------
  // 0.10.0: ninguém escolhe. A Aurélia entrega na praça uma das sete luzes, e quem sorteia é o servidor
  receberLuz() { const L = INICIAIS[this.j.mapa] || INICIAIS[MAPA_INICIAL], sp = L[Math.floor(this.rng() * L.length)], r = this.escolherInicial(sp); return r.ok ? { ...r, sp } : r; }
  escolherInicial(sp) {
    if (this.j.time.length || this.j.armazem.length) return nao('Você já tem um companheiro.');
    if (!ESPECIES[sp] || !(INICIAIS[this.j.mapa] || []).includes(sp)) return nao('Escolha uma das sete luzes.');
    const m = registrarChegada(criar(sp, 1), 'inicial', this.cidade(), this.agora()); this.j.time.push(m); this.registrar(m);
    this.j.caixotas += INICIANTE.ouro; mais(this.j.itens, 'caixa_comum', INICIANTE.pilhas); for (const k in INICIANTE.kit) mais(this.j.itens, k, INICIANTE.kit[k]);   // o que vem junto com a Lumbra
    const t = this.j.tutorial; if (this.j.mapa === MAPA_INICIAL && t && !t.feito) t.passo = 'treino';   // quem aceitou a visita guiada segue para a batalha de treino
    return { ok: true, id: m.id };
  }
  entrarRegiao(id) {
    if (this.b) return nao('Em batalha.');
    const r = REGIOES.find(q => q.id === id); if (!r) return nao('Região desconhecida.');
    if (r.mapa !== this.j.mapa) return nao('Essa região fica em outra ilha.');
    if (!regiaoAberta(this.j, id)) return nao('Caminho fechado.');
    if (id !== this.regiao) this.tarefa('regiao', id); this.regiao = id; const nova = !this.j.descobertas[id]; this.j.descobertas[id] = 1; if (nova) this.vincular(this.j.time[0], 'descoberta');   // região nova: o líder descobre junto
    return { ok: true, nova };
  }
  // ---------- 1.20: montaria e obstáculos (content/caminhos.js) ----------
  // longe de um lugar do mapa? Só dá para saber quando já chegou alguma posição desta ilha.
  longe(x, y, tiles) { const p = this.passo; return !!p && p.k === this.j.mapa + '|' && Math.hypot(p.x / 16 - x, p.y / 16 - y) > tiles; }
  // o Vaga-lume: de qualquer uma das quatro terras para outra. O time, a mochila e o armazém vão junto. Sem destino, vai para a de sempre.
  navegar(destino) {
    if (this.b) return nao('Em batalha.'); const j = this.j, M = this.M(), qual = destino == null ? VIAGEM[M.id] : String(destino), para = Object.hasOwn(MAPAS, qual) && qual !== M.id ? MAPAS[qual] : null; if (!para) return nao('O barco não vai para lá.');
    if (j.sala || this.regiao !== M.embarque) return nao(`O barco sai ${M.pier}.`); if (!this.acordado()) return nao(this.tem() ? 'Descanse o time antes de viajar.' : 'Fale com a Anselma primeiro.');
    const primeira = !j.descobertas[para.embarque]; mais(j, 'viagens'); j.mapa = para.id; this.m = mundoPadrao(para.id); this.regiao = para.embarque; this.passo = null; this.monta = null; const r = this.entrarRegiao(para.embarque); j.onde = { mapa: para.id, sala: null, x: Math.round(para.chegada.x * 16), y: Math.round(para.chegada.y * 16), dir: 3 };   // 0.28.0: quem cai no meio da viagem acorda no píer
    return { ok: true, primeira, nova: r.nova, mapa: para.id, nome: para.nome, ...para.chegada };
  }
  montar(modo) {
    if (this.b || this.j.sala) return nao('Agora não.'); const M = MONTARIA[String(modo)]; if (!M || !Object.hasOwn(MONTARIA, String(modo))) return nao('Agora não.');
    const m = quemLeva(this.j.time, modo); if (!m) return nao(M.falta); this.monta = { modo: String(modo), id: m.id }; return { ok: true, modo: String(modo), id: m.id, nome: nomeProprio(m) };
  }
  desmontar() { this.monta = null; return { ok: true }; }
  // em quem o lumeiro está montado agora (para os outros verem): some se a criatura desmaiou, saiu do time ou o lumeiro entrou numa casa
  montado() { const M = this.monta, m = M && !this.j.sala && this.j.time.find(c => c.id === M.id); return m && leva(m, M.modo) ? { modo: M.modo, sp: m.sp, est: m.est, shiny: !!m.shiny } : null; }
  quebrar(id) {
    if (this.b) return nao('Em batalha.'); const j = this.j, O = obstaculosDe(this.m).find(o => o.id === String(id)); if (!O) return nao('Não há nada aqui.');
    if (O.regiao !== this.regiao || j.sala || this.longe(O.x, O.y, OBSTACULO.alcance)) return nao('Chegue mais perto.');
    const hoje = this.dia(); if (j.quebrados[O.id] === hoje) return nao('O caminho já está aberto.');
    const m = quemExplora(j.time, O.hab); if (!m) return { ok: false, motivo: HAB_EXPLORACAO[O.hab].falta, falta: O.hab };
    for (const k of Object.keys(j.quebrados)) if (j.quebrados[k] !== hoje) delete j.quebrados[k]; j.quebrados[O.id] = hoje; mais(j.cont, 'quebrados');
    const n = OBSTACULO.premio(REGIOES.find(r => r.id === O.regiao).niveis[0]); j.caixotas += n;
    return { ok: true, id: O.id, tipo: O.tipo, hab: O.hab, moedas: n, quem: { id: m.id, nome: nomeProprio(m), sp: m.sp, est: m.est, shiny: !!m.shiny } };
  }
  // ---------- 2.0: os lugares das plantas (content/lugares.js) ----------
  aqui(regiao, x, y) { return this.b ? nao('Em batalha.') : this.j.sala || (regiao && regiao !== this.regiao) || this.longe(x, y, OBSTACULO.alcance + 1) ? nao('Chegue mais perto.') : null; }
  ganhar(premio) { const j = this.j, linhas = []; if (premio.caixotas) { j.caixotas += premio.caixotas; linhas.push(`${MOEDA.texto(premio.caixotas)}.`); } for (const k in premio.itens || {}) { mais(j.itens, k, premio.itens[k]); linhas.push(`${premio.itens[k]}× ${ITENS[k].nome}.`); } return linhas; }
  // porteira: só abre por dentro, uma vez, e fica aberta para sempre naquela conta
  abrirAtalho(id) {
    const q = this.m.porteiras.find(o => o.id === String(id)); if (!q) return nao('Não há porteira aqui.'); if (this.j.atalhos[q.id]) return nao('Já está aberta.');
    if (this.regiao !== q.lado) return nao('Está presa pelo outro lado.'); const e = this.aqui(null, q.x, q.y); if (e) return e;
    this.j.atalhos[q.id] = this.dia(); return { ok: true, id: q.id, nome: q.nome };
  }
  // túnel, jangadas e balsa: de uma ponta à outra. A região de lá tem de estar aberta, como em qualquer entrada
  atravessar(id) {
    const t = this.m.tuneis.find(o => o.id === String(id)); if (!t) return nao('Não há passagem aqui.');
    const reg = ([x, y]) => (regiaoEm(this.m, Math.floor(x), Math.floor(y)) || {}).id, perto = t.pontas.findIndex(p => reg(p) === this.regiao && !this.longe(p[0], p[1], OBSTACULO.alcance + 1)); if (this.b || this.j.sala || perto < 0) return nao(this.b ? 'Em batalha.' : 'Chegue mais perto.');
    const para = t.pontas[1 - perto], R = reg(para); if (!regiaoAberta(this.j, R)) return nao(`${REGIAO[R].nome}: o caminho ainda está fechado.`);
    const r = this.entrarRegiao(R); if (!r.ok) return r; this.passo = null; this.monta = null; return { ...r, x: para[0], y: para[1], regiao: R };
  }
  // 0.8.7: o monstrinho desmaiado de hoje. Ele descansa na mochila e acorda depois de algumas vitórias (j.ovos, o mesmo lugar dos antigos ovos)
  socorrer() {
    const j = this.j, d = desmaiadoDoDia(this.m, this.dia()); if (!d || socorrido(j, d, this.dia())) return nao('Não há ninguém aqui.'); const e = this.aqui(d.regiao, d.x, d.y); if (e) return e;
    if (j.ovos.length >= BOSS.ovo.max) return nao(`Você já cuida de ${BOSS.ovo.max}. Volte quando um acordar.`); const nome = ESPECIES[d.sp].formas[0].nome;
    j.achados[d.id] = this.dia(); j.ovos.push({ id: 'des' + this.agora().toString(36) + (++this.seq), sp: d.sp, vitorias: 0 });
    return { ok: true, sp: d.sp, nome, linhas: [`${nome} está fraco demais para andar. Vai descansar na sua mochila.`, `Acorda depois de ${BOSS.ovo.vitorias} vitórias e fica com você.`] };
  }
  // achados: cada um uma vez por conta
  pegarAchado(id) {
    const j = this.j, p = this.m.achados.find(o => o.id === String(id)); if (!p) return nao('Não há nada aqui.'); if (j.achados[p.id]) return nao('Você já pegou.'); const e = this.aqui(p.regiao, p.x, p.y) || this.cedo(p.regiao); if (e) return e;
    const nivel = (REGIAO[p.regiao].niveis || [3])[0], [k, n] = (L => L[Math.floor(this.rng() * L.length)])(nivel >= 12 ? ACHADO.bons : ACHADO.itens); j.achados[p.id] = this.dia();
    return { ok: true, tipo: 'achado', linhas: this.ganhar({ caixotas: ACHADO.moedas(nivel), itens: { [k]: n } }) };
  }
  // Jardim dos Três Sinos: a ordem inteira de uma vez
  tocarSinos(ordem) {
    const j = this.j, s = this.m.sinos[0]; if (!s) return nao('Não há sinos aqui.'); const e = this.aqui(SINOS.regiao, s.x, s.y + 4); if (e && !this.b && !j.sala && this.regiao === SINOS.regiao && !this.longe(s.x, s.y, 16)) { /* os três sinos ficam a alguns passos um do outro */ } else if (e) return e;
    if (!Array.isArray(ordem) || ordem.length !== 3 || !SINOS.ordem.every((k, i) => ordem[i] === k)) return { ok: true, certo: false }; if (j.achados.sinos) return { ok: true, certo: true, linhas: [] };
    j.achados.sinos = this.dia(); return { ok: true, certo: true, linhas: this.ganhar(SINOS.premio) };
  }
  // casas da Cidade: a sala fica na gravação. Dentro de casa a região continua sendo a Cidade (comércio e cura só valem ali).
  entrarSala(id) {
    if (this.b) return nao('Em batalha.');
    const s = SALAS[String(id)]; if (!s || (s.mapa !== this.j.mapa && !s.todas)) return nao('Essa porta não abre.'); if (s.galeria) return this.andarNaGaleria(String(id));
    if (s.fora) { const P = !this.j.sala && this.m.portas.find(p => p.sala === String(id)); if (!P || !this.passo || this.longe(P.x, P.y, 5)) return nao('Chegue mais perto da porta.'); }
    else if (s.vigilia && !(this.o.coletivo && this.o.coletivo.vigilia())) return nao('A Vigília só abre na hora marcada.');
    else if (this.regiao !== this.cidade()) return nao(`Essa casa fica ${this.M().naCidade}.`);
    this.j.sala = String(id); return { ok: true, sala: this.j.sala };
  }
  sairSala(praVila) { if (this.b) return nao('Em batalha.'); const n = this.naGaleria(); if (n > 1 && !praVila) return this.andarNaGaleria(salaN(n - 1)); if (n) { this.sairDoGrupo(); this.j.sala = praVila === true ? null : 'laboratorio'; this.passo = null; return { ok: true, sala: this.j.sala }; }
    this.j.sala = this.j.sala === 'casa' && praVila !== true ? 'rua' : null; return { ok: true, sala: this.j.sala }; }   // 1.22: a porta de casa dá na rua
  // ---------- 1.22: a frente da casa, o cercado e a expedição ----------
  naRua() { return this.b ? nao('Em batalha.') : !['rua', 'casa'].includes(this.j.sala) ? nao('Isso se faz na Rua das Casas.') : null; }
  pintarFora(parede, telhado) {
    const e = this.naRua(); if (e) return e; if (!CORES_DA_PAREDE[parede] || !CORES_DO_TELHADO[telhado] || !Number.isInteger(parede) || !Number.isInteger(telhado)) return nao('Cor desconhecida.'); const F = this.j.casa.fora;
    if (F.parede === parede && F.telhado === telhado) return nao('A casa já está dessa cor.'); const f = this.pagarCompra(PINTURA); if (f) return f; F.parede = parede; F.telhado = telhado; return { ok: true, total: PINTURA };
  }
  comprarEnfeite(id) { const e = this.naRua(); if (e) return e; if (!Object.hasOwn(JARDIM, String(id))) return nao('Enfeite desconhecido.'); const F = this.j.casa.fora; if (F.tem[id]) return nao('Você já tem esse.'); const f = this.pagarCompra(JARDIM[id][1]); if (f) return f; F.tem[id] = 1; return { ok: true, id, total: JARDIM[id][1] }; }
  porEnfeite(k, id) { const e = this.naRua(); if (e) return e; const F = this.j.casa.fora; if (!Number.isInteger(k) || !CANTEIROS[k]) return nao('Canteiro desconhecido.'); if (id != null && !(Object.hasOwn(JARDIM, String(id)) && F.tem[id])) return nao('Você não tem esse enfeite.'); F.jardim[k] = id ?? null; return { ok: true }; }
  soltarNoCercado(ids) { const e = this.naRua(); if (e) return e; if (!Array.isArray(ids)) return nao('Pedido inválido.'); this.j.casa.fora.cercado = [...new Set(ids.map(String))].filter(id => this.porId(id)).slice(0, NO_CERCADO); return { ok: true }; }   // só enfeita: eles continuam no time ou no armazém
  // Os que saem ficam guardados na própria expedição até voltar: não batalham, não se vendem nem se trocam. Chamar antes da hora traz todos de volta, sem prêmio.
  mandarExpedicao(ids, h) {
    const e = this.naRua(), j = this.j; if (e) return e; if (j.expedicao) return nao('Já tem uma expedição em andamento.'); if (!EXPEDICAO.horas.includes(h)) return nao('Escolha quanto tempo.');
    const u = Array.isArray(ids) ? [...new Set(ids.map(String))] : [], time = u.map(id => j.armazem.find(m => m.id === id)); if (!u.length || u.length > EXPEDICAO.equipe || time.some(m => !m)) return nao(`Escolha de um a ${EXPEDICAO.equipe} criaturas do armazém.`);
    j.armazem = j.armazem.filter(m => !u.includes(m.id)); const de = this.agora(); j.expedicao = { time, h, de, ate: de + h * 3600000 }; return { ok: true, ate: j.expedicao.ate };
  }
  receberExpedicao(antes = false) {
    const e = this.naRua(), j = this.j, X = j.expedicao; if (e) return e; if (!X) return nao('Não há expedição.'); const cedo = this.agora() < X.ate; if (cedo && antes !== true) return nao('Eles ainda não voltaram.');
    j.expedicao = null; j.armazem.push(...X.time); if (cedo) return { ok: true, cedo: true, linhas: ['Eles voltaram para o armazém, sem prêmio.'] };
    const P = premioDaExpedicao(X, this.rng); j.caixotas += P.moedas; for (const k in P.itens) mais(j.itens, k, P.itens[k]); mais(j.cont, 'expedicoes'); return { ok: true, ...P, linhas: [`+${P.moedas} de ouro`, ...Object.entries(P.itens).map(([k, n]) => `${n}× ${ITENS[k].nome}`)] };
  }
  naPortaDaCura() { const P = !this.j.sala && this.m.portas.find(p => (SALAS[p.sala] || {}).servico === 'enfermaria'); return !!P && !!this.passo && !this.longe(P.x, P.y, 5); }   // do lado de fora também vale
  curar() {
    // a cura completa é na luz do farol, de graça. Nas regiões, os prismas de energia devolvem uma parte. A fonte da praça é enfeite.
    if (this.b) return nao('Em batalha.'); const j = this.j;
    if (this.naGaleria()) { if (this.naGaleria() !== 4) return nao('Aqui não há onde descansar.'); for (const m of j.time) m.hp = atributos(m).hp; return { ok: true, tudo: true }; }   // 0.9.0: a fogueira das Galerias
    if (this.regiao === this.cidade()) { if ((SALAS[j.sala] || {}).servico !== 'enfermaria' && !this.naPortaDaCura()) return nao(`A luz que cura fica ${this.M().luz}, de graça.`); for (const m of [...j.time, ...j.armazem]) m.hp = atributos(m).hp; return { ok: true, tudo: true }; }
    // 0.10.0: prisma de energia. Quem está de pé recupera uma parte; quem desmaiou volta com um quarto da vida. Cada prisma tem a sua espera.
    const P = this.passo && !j.sala && this.m.pontos.find(p => p.tipo === 'prisma' && !this.longe(p.x, p.y, 4)); if (!P) return nao('Aqui não há onde descansar.');
    const agora = this.agora(), espera = PRISMA_ENERGIA.espera * 60000, falta = ((j.prismas ||= {})[P.id] || 0) + espera - agora; if (falta > 0 && falta <= espera) return { ...nao(`O prisma está juntando luz. Volte em ${Math.ceil(falta / 60000)} min.`), falta };
    let n = 0, voltou = 0; for (const m of j.time) { const max = atributos(m).hp; if (m.hp <= 0) { m.hp = Math.max(1, Math.ceil(max * PRISMA_ENERGIA.revive)); voltou++; } else { const v = Math.min(max, m.hp + Math.ceil(max * PRISMA_ENERGIA.vida)); if (v > m.hp) { m.hp = v; n++; } } }
    if (!n && !voltou) return nao('Seu time já está inteiro.'); for (const k in j.prismas) if (agora - j.prismas[k] > espera) delete j.prismas[k]; j.prismas[P.id] = agora; return { ok: true, prisma: P.id, curou: n, voltou };
  }
  // as criaturas da região atual: fixas, com lugar, iguais para todos (engine/aparicoes.js)
  selvagens() { if (!ENCONTROS[this.regiao] || this.b || this.j.sala) return { ok: true, lista: [] }; const eu = this.quem(); return { ok: true, lista: this.ap().lista(this.regiao, eu) }; }
  topo() { const j = this.j; return Math.max(0, ...[...j.time, ...j.armazem].map(m => m.lv)); }
  // Começo do jogo (content/regras.js, INICIANTE): enquanto a criatura mais forte do jogador é fraca, as primeiras lutas são mansas.
  iniciante() { return this.topo() < INICIANTE.ate; }

  // ---------- tutorial (1.12): curto, opcional e sem volta para quem já joga ----------
  // passo: 'oferta' → 'treino' (batalha com a Anselma) → 'captura' → 'cura' → 'fim'. Pular vale em qualquer passo e paga o mesmo prêmio.
  tutorial(acao) {
    const j = this.j, t = j.tutorial ||= { passo: 'oferta', feito: false }, tem = j.time.length + j.armazem.length > 0;
    if (this.b) return nao('Em batalha.');
    const fim = pulou => { t.feito = true; t.passo = 'fim'; if (pulou) t.pulou = true; const P = INICIANTE.premio; j.caixotas += P.caixotas; for (const k in P.itens) mais(j.itens, k, P.itens[k]); return { ok: true, tutorial: t, premio: P }; };
    if (acao === 'pular') return t.feito ? { ok: true, tutorial: t } : fim(true);
    if (t.feito) return nao('O tutorial já terminou.');
    if (acao === 'aceitar') { if (t.passo === 'oferta') t.passo = 'treino'; return { ok: true, tutorial: t }; }
    if (!tem) return nao('Fale com a Aurélia, na praça, primeiro.');
    const el = ESPECIES[j.time[0].sp].el, bichos = TUTORIAL_BICHOS[el] || TUTORIAL_BICHOS.dourada;
    if (acao === 'treino') {
      if (t.passo !== 'treino') return nao('Esse passo já passou.'); const e = this.pronto(); if (e) return e;
      const m = Object.assign(criar(bichos.treino, 1), { chefe: { vida: 0.7, forca: 0.6 } }); m.hp = atributos(m).hp;   // a criatura de treino da Anselma: fraco de propósito
      return this.abrir('npc', [m], { nome: 'Anselma', ia: -1, tutorial: 'treino', premio: { caixotas: 0, itens: {} } });
    }
    if (acao === 'captura') {
      if (t.passo !== 'captura') return nao('Esse passo já passou.'); const e = this.pronto(); if (e) return e;
      if (!(j.itens.caixa_comum > 0)) mais(j.itens, 'caixa_comum');   // a Anselma empresta uma pilha a quem chegou sem nenhuma
      const m = criar(bichos.captura, 1); m.hp = 1;   // por um fio: a melhor chance da tabela, mas não é certeza
      return this.abrir('selvagem', [m], { ia: -1, tutorial: 'captura' });
    }
    if (acao === 'concluir') {
      if (t.passo !== 'cura') return nao('Ainda falta um passo.');
      if (j.time.some(m => m.hp < atributos(m).hp)) return nao('Cure o time na luz do farol.');
      return fim(false);
    }
    return nao('Pedido desconhecido.');
  }
  // ---------- diário e luminário (1.12) ----------
  seguirMissao(id) {
    const ms = this.j.missoes; if (id == null || id === '') { ms.segue = null; return { ok: true, segue: null }; }
    id = String(id); if (!(PRINCIPAL[id] || (MISSAO[id] && ms.ativas[id]))) return nao('Essa missão não está no seu diário.');
    ms.segue = id; return { ok: true, segue: id };
  }
  premioBestiario(n) {
    const j = this.j, M = MARCOS_BESTIARIO.find(q => q.n === Number(n)); if (!M) return nao('Marco desconhecido.');
    if (j.premiosBest[M.n]) return nao('Esse prêmio já foi buscado.');
    if (Object.keys(j.bestiario).length < M.n) return nao(`Registre ${M.n} espécies primeiro.`);
    j.premiosBest[M.n] = this.dia(); j.caixotas += M.premio.caixotas; const linhas = [`Você ganhou ${MOEDA.texto(M.premio.caixotas)}.`];
    for (const k in M.premio.itens) { mais(j.itens, k, M.premio.itens[k]); linhas.push(`${M.premio.itens[k]}× ${ITENS[k].nome}.`); }
    return { ok: true, n: M.n, premio: M.premio, linhas };
  }

  // ---------- identidade das criaturas (1.13): apelido, vínculo e interações ----------
  // Soma vínculo a uma criatura do jogador e entrega a lembrança de Inseparável (uma vez por criatura).
  // Devolve { id, nome, pontos, de, para, lembranca? }; se vier uma lista, junta nela (uma linha por criatura).
  vincular(m, motivo, lista) {
    if (!m) return null; const r = ganharVinculo(m, motivo, this.dia()), o = { id: m.id, nome: nomeProprio(m), pontos: r.pontos, de: r.de, para: r.para };
    if (r.para > r.de && r.para === VINCULO.niveis.length - 1 && !m.presente) { m.presente = 1; this.j.caixotas += VINCULO.lembranca.caixotas; o.lembranca = VINCULO.lembranca.caixotas; }
    if (lista && (o.pontos || o.lembranca)) { const q = lista.find(x => x.id === m.id); if (q) { q.pontos += o.pontos; q.para = o.para; if (o.lembranca) q.lembranca = o.lembranca; } else lista.push(o); }
    return o;
  }
  apelidar(id, nome) {
    if (this.b) return nao('Em batalha.'); const m = this.porId(id); if (!m) return nao('Criatura desconhecida.');
    const a = limparApelido(nome); if (!a && String(nome ?? '').trim()) return nao('Escolha outro apelido.'); if (a) m.apelido = a; else delete m.apelido;
    return { ok: true, apelido: m.apelido || null, nome: nomeProprio(m) };
  }
  // Acariciar, brincar, conversar e alimentar (gasta um Petisco). Vale para quem está no time; o vínculo de cada tipo tem teto por dia,
  // mas a criatura sempre responde: quem passou do teto só não ganha mais pontos naquele dia.
  // 0.10.0: carinho também ensina um pouco. A espera fica na criatura (viaja com ela numa troca) e a conta tem o seu próprio limite do dia.
  // A evolução fica para a batalha: o carinho para um nível antes dela.
  xpDoCarinho(m, tipo) {
    const j = this.j, K = CARINHO, agora = this.agora(), dia = this.dia(), C = j.carinho && j.carinho.dia === dia ? j.carinho : { dia, n: 0 };
    const falta = Math.min(K.espera * 3600000, (m.carinhoEm || 0) + K.espera * 3600000 - agora); if (falta > 0) return { xp: 0, volta: Math.ceil(falta / 60000) }; if (C.n >= K.porDia) return { xp: 0, limite: true };
    const teto = Math.min(tetoDe(j), Math.max(m.lv, nivelDeEvoluir(m) - 1)); if (m.lv >= teto) return { xp: 0 }; const de = m.lv, xp = Math.max(1, Math.round(XP.paraSubir(m.lv) * (K.parte[tipo] || K.parte.outro))); m.carinhoEm = agora; C.n++; j.carinho = C;
    ganharXp(m, xp, teto); return { xp, nivel: m.lv > de ? m.lv : null };
  }
  interagir(id, tipo) {
    if (this.b) return nao('Em batalha.'); tipo = String(tipo); const m = this.j.time.find(x => x.id === id), I = INTERACOES[tipo]; if (!I) return nao('Interação desconhecida.'); if (!m) return nao('Só quem está no time.');
    if (m.hp <= 0) return nao(`${nomeProprio(m)} desmaiou. Cure o time primeiro.`);
    const dia = this.dia(), cabe = cabeHoje(m, tipo, dia) > 0;
    if (I.item) {
      if (!(this.j.itens[I.item] > 0)) return nao(`Você não tem ${ITENS[I.item].nome}. A Loja vende.`);
      if (!cabe) return nao(`${nomeProprio(m)} já comeu bastante por hoje.`);
      if (--this.j.itens[I.item] <= 0) delete this.j.itens[I.item];
    }
    const n = (m.hoje && m.hoje.d === dia ? m.hoje[tipo] || 0 : 0) + m.lv, v = this.vincular(m, tipo); mais(this.j.cont, 'interacoes'); this.tarefa('carinho'); const x = this.xpDoCarinho(m, tipo);
    return { ok: true, ...x, tipo, id: m.id, frase: reacao(m, tipo, n), pontos: v.pontos, cheio: !cabe, de: v.de, para: v.para, lembranca: v.lembranca || 0, vinculo: progressoDoVinculo(m) };
  }

  // ---------- habilidades de exploração (1.13) ----------
  // Um ponto do mapa pede um elemento; alguém do time, acordado, tem de ser desse elemento (a Faísca pede Ar com golpe de raio).
  // Vale só na região do ponto, que já tem de estar aberta: nenhuma habilidade passa por barreira da história. O prêmio sai uma vez por conta.
  explorar(id) {
    if (this.b) return nao('Em batalha.'); const j = this.j, P = pontosDeExploracao(this.m).find(q => q.id === String(id)); if (!P) return nao('Não há nada aqui.');
    if (P.regiao !== this.regiao || j.sala) return nao('Você não está nessa região.'); if (P.tipo !== 'travessia' && !j.explorados[P.id]) { const e = this.cedo(P.regiao); if (e) return e; }
    const m = quemExplora(j.time, P.hab); if (!m) return { ok: false, motivo: HAB_EXPLORACAO[P.hab].falta, falta: P.hab };
    const quem = { id: m.id, nome: nomeProprio(m), sp: m.sp, est: m.est, shiny: !!m.shiny }, nova = !j.explorados[P.id], base = { ok: true, id: P.id, tipo: P.tipo, hab: P.hab, habNome: HAB_EXPLORACAO[P.hab].nome, quem, nova };
    if (P.tipo === 'travessia') { if (nova) { j.explorados[P.id] = this.dia(); base.vinculo = this.vincular(m, 'habilidade'); } return { ...base, pontas: [[P.x, P.y], P.para] }; }   // atalho: pode ser usado sempre; o vínculo conta só na primeira vez
    if (!nova) return nao('Você já passou por aqui.');
    j.explorados[P.id] = this.dia(); mais(j.cont, 'exploracoes'); j.caixotas += P.premio.caixotas; const linhas = [`Você ganhou ${MOEDA.texto(P.premio.caixotas)}.`];
    for (const k in P.premio.itens) { mais(j.itens, k, P.premio.itens[k]); linhas.push(`${P.premio.itens[k]}× ${ITENS[k].nome}.`); }
    return { ...base, texto: P.achou, premio: P.premio, linhas, vinculo: this.vincular(m, 'habilidade') };
  }

  // ---------- começar batalhas ----------
  abrir(tipo, inimigos, extra = {}) {
    for (const m of inimigos) if (!ESPECIES[m.sp].foraDaColecao) this.j.vistos[m.sp] = 1;
    this.b = { s: criarBatalha(tipo, this.j.time, inimigos), id: (tipo === 'selvagem' ? 'b' : 'd') + this.agora().toString(36) + (++this.seq), regiao: this.regiao, ia: 0, ...extra };
    if ((tipo === 'selvagem' || extra.tutorial) && this.topo() < INICIANTE.apoio.ate && inimigos.every(m => m.lv <= INICIANTE.apoio.ate)) this.b.s.apoio = true;
    return { ok: true, b: this.estado().b };
  }
  pronto() { return this.b ? nao('Já em batalha.') : !this.acordado() ? nao(`Sem criatura de pé. Descanse ${this.M().luz}.`) : null; }
  encontrar(fichaId) {
    const e = this.pronto(); if (e) return e;
    const eu = this.quem(), A = this.ap(), q = A.achar(String(fichaId)); if (!q || q.bicho.regiao !== this.regiao || this.j.sala) return nao('Essa criatura já foi embora.');
    if (this.longe(q.bicho.x, q.bicho.y, APARICOES.alcance)) return nao('Chegue mais perto.'); const s = A.segurar(q.bicho.id, eu); if (s.erro) return nao(s.erro);
    const f = s.bicho, m = darIdentidade(criar(f.sp, f.lv, { est: f.est, shiny: f.shiny }));
    return this.abrir('selvagem', [m], { ia: this.iniciante() && f.lv <= INICIANTE.mansoAte ? -1 : 0, aparicao: f.id, feroz: ehFeroz(this.topo(), f.lv, this.regiao) });
  }
  desafiar(id) {
    const e = this.pronto(); if (e) return e;
    const d = DESAFIADORES.find(q => q.id === id); if (!d || !estaLa(d, this.j)) return nao('Mestre desconhecido.'); if (this.regiao !== (regiaoEm(this.m, Math.floor(d.x), Math.floor(d.y)) || {}).id || this.longe(d.x, d.y, APARICOES.alcance)) return nao('Chegue mais perto.');
    if (this.j.vencidos[id] && this.j.revanches[id] === this.dia()) return nao(`${d.nome} já lutou com você hoje. Volte amanhã.`);
    const n = this.j.vencidos[id] || 0, time = (n ? d.revanche : d.time).map(([sp, lv, est]) => { const m = criar(sp, lv, { est }); if (d.reforco) { m.chefe = { ...d.reforco }; m.hp = atributos(m).hp; } return m; });
    return this.abrir('npc', time, { nome: d.nome, ia: d.ia, desafio: id, jog: abrirJogada(id), premio: n ? { caixotas: Math.round(d.premio.caixotas * ECONOMIA.revanche), itens: {} } : d.premio });
  }
  // ---------- 0.10.0: Torre Afundada (content/torre.js) ----------
  subirTorre(n) {
    const e = this.pronto(); if (e) return e; const A = andar(n); if (!A) return nao('Andar desconhecido.'); if (this.j.sala !== 'torre') return nao('Isso só na Torre Afundada.');
    if (n > this.j.torre + 1) return nao('Vença os andares de baixo primeiro.');
    const r = this.abrir('npc', A.time.map(([sp, lv, est]) => criar(sp, lv, { est })), { nome: `Eco do andar ${n}`, ia: 2, torre: n, regiao: 'torre' }); this.b.s.regra = A.regra; return r;
  }
  // ---------- 0.11.0: jogar junto (server/grupo.js decide; aqui a luta) ----------
  sombras(lv, n) { const est = lv < EVOLUCAO.niveis[0] ? 0 : lv < EVOLUCAO.niveis[1] ? 1 : 2; return Array.from({ length: n }, () => criar(sortearSombra(this.rng), Math.max(1, Math.min(60, lv)), { est })); }
  doTime() { return Math.max(1, ...this.j.time.map(m => m.lv)); }
  lutarVigilia() {
    const e = this.pronto(); if (e) return e; const C = this.o.coletivo, V = C && C.vigilia(); if (this.j.sala !== 'vigilia') return nao('Isso só na sala da Vigília.'); if (!V) return nao('A chama está calma. A Vigília volta na próxima hora marcada.');
    return this.abrir('npc', this.sombras(this.doTime() + VIGILIA.niveis[V.onda], VIGILIA.quantas[V.onda]), { nome: `Sombras da onda ${V.onda + 1}`, ia: 1, vigilia: V.id, regiao: 'galeria' });
  }
  desafiarFarol() {   // quem guarda luta no nível de quem desafia: vale jogar bem, não ter o time mais alto
    const e = this.pronto(); if (e) return e; const C = this.o.coletivo; if (!C) return nao('Só jogando online.'); if (this.regiao !== this.cidade() || this.j.sala) return nao('A disputa é na Cidade, ao pé do Farol.'); const D = C.disputa(); if (D.erro) return nao(D.erro); const lv = this.doTime();
    return this.abrir('npc', D.time ? D.time.map(([sp, est, shiny]) => criar(sp, lv, { est, shiny })) : this.sombras(lv, 3), { nome: D.nome, ia: 2, disputa: D.id, regiao: 'salao' });
  }
  chefe(id) {
    const e = this.pronto(); if (e) return e;
    // id = o da aparição: é ele que vale para a luta, para a vida compartilhada e para o pagamento
    const agora = this.agora(), V = this.vivoLer(), b = (V.bosses || []).find(q => q.id === id); if (!b || b.morto || !bossVisivel(b, agora)) return nao('Esse boss já foi embora.');
    if (b.regiao !== this.regiao) return nao('Você não está nessa região.');
    if (this.j.pagas.includes('boss:' + id)) return nao('Você já venceu este boss.');
    const m = Object.assign(criar(b.sp, b.lv, { est: b.est, shiny: b.shiny }), { chefe: { vida: BOSS.vida, forca: BOSS.forca } }), cheia = atributos(m).hp; m.hp = b.vida == null ? cheia : Math.max(1, Math.min(cheia, b.vida));   // a vida é uma só para todos que enfrentam esta aparição
    b.lutaAte = Math.max(b.lutaAte || 0, agora + 10 * 60000); this.vivoGravar(V);   // se o tempo acabar durante a luta, ela vai até o fim
    return this.abrir('npc', [m], { nome: b.nome, ia: BOSS.ia, chefeSelvagem: id, boss: { id, regiao: b.regiao, sp: b.sp, est: b.est, lv: b.lv, shiny: !!b.shiny, cheia }, vida0: m.hp });
  }

  // ---------- turno ----------
  // a: { t: 'hab', id } | { t: 'troca', i } | { t: 'item', id, alvo } | { t: 'pilha', tipo } | { t: 'fugir' } | { t: 'desistir' }
  turno(a) {
    const B = this.b; if (!B) return nao('Sem batalha.'); const s = B.s, j = this.j, out = { ok: true };
    if (s.pendente.includes(0)) return nao('Escolha quem entra.');
    if (B.raid && !this.vidaDaRaid()) return { ...out, ev: [], fim: this.fim(this.raidLer().raid.vida <= 0 ? 'vitoria' : 'desistiu') };   // os outros acabaram, ou o tempo acabou
    if (B.galeria === 'boss' && !this.vidaNaGaleria()) return { ...out, ev: [], fim: this.fim('vitoria') };
    const eu = ativo(s, 0), alvo = ativo(s, 1); let minha = a; if (B.aparicao) this.ap().segurar(B.aparicao, this.quem());   // enquanto a luta anda, a criatura continua segura
    if (!a || typeof a !== 'object') return nao('Ação inválida.');
    if (a.t === 'desistir') { if (s.tipo === 'selvagem') return nao('De selvagem se foge.'); return { ...out, ev: [], fim: this.fim('desistiu') }; }
    if (a.t === 'fugir' && s.tipo !== 'selvagem') return nao('Aqui não dá para fugir.');
    if (a.t === 'fugir' && B.feroz) return nao('Ela é mais forte e não deixa você fugir.');
    if (a.t === 'item') {
      const it = ITENS[a.id]; if (!it || it.cat !== 'consumivel') return nao('Item inválido.');
      const quem = s.lados[0].time.find(m => m.id === a.alvo) || eu, r = usarItem(j, a.id, quem, true); if (!r.ok) return r;
      out.item = { nome: it.nome, alvo: forma(quem).nome }; minha = { t: 'passa' };
    } else if (a.t === 'caixa') {
      if (s.tipo !== 'selvagem') return nao('Essa criatura já tem um lumeiro.'); if (!seguraNivel(alvo, j.lumeiro.lv)) return nao(`A sua Lumbra ainda não segura o nível ${alvo.lv}. Suba o seu nível de Lumeiro.`); if (!CAIXAS[a.tipo] || !(j.itens['caixa_' + a.tipo] > 0)) return nao('Você não tem essa pilha.');
      mais(j.cont, 'caixasJogadas');   // 1.18: para a taxa de captura do perfil
      if (--j.itens['caixa_' + a.tipo] <= 0) delete j.itens['caixa_' + a.tipo];
      const r = tentarCaptura(alvo, a.tipo, j.lumbra || 0, this.rng); out.captura = { ok: r.ok, tremidas: r.tremidas, tipo: a.tipo, nome: forma(alvo).nome };
      if (r.ok) return { ...out, ev: [], fim: this.fim('captura') };
      minha = { t: 'passa' };
    } else if (a.t === 'hab') { if (!eu.hab.includes(a.id)) return nao('Golpe não equipado.'); minha = { t: 'hab', id: a.id, contida: a.contida === true && s.tipo === 'selvagem', acende: a.acende === true }; if (!obedece(j, eu)) { minha = { t: 'passa' }; out.teimou = nomeProprio(eu); } }   // recebida em troca e forte demais: não obedece
    else if (a.t === 'troca') { const m = s.lados[0].time[a.i]; if (!m || m.hp <= 0 || a.i === s.lados[0].ativo) return nao('Troca inválida.'); }
    else if (a.t !== 'fugir') return nao('Ação inválida.');
    const antes = alvo.hp, dele = B.galeria === 'boss' ? agirGuardiao(s, B.luta, this.rng) : { acao: B.jog ? agirMestre(s, B.jog, this.rng, B.ia) : acaoIA(s, 1, this.rng, B.ia), ev: [] }; out.ev = [...dele.ev, ...resolverTurno(s, [minha, dele.acao], this.rng)];
    const aviso = B.jog ? depoisDoTurno(s, B.jog) : [];   // 0.10.0: a jogada do mestre é avisada no fim do turno
    if (B.galeria === 'boss') this.ferirNaGaleria(antes);
    if (B.raid) this.ferirNaRaid(antes - Math.max(0, alvo.hp));
    if (!s.fim && s.pendente.includes(1)) { const i = s.lados[1].time.findIndex(m => m.hp > 0); out.ev.push({ t: 'anuncio', txt: `${B.nome} vai mandar ${forma(s.lados[1].time[i]).nome}!` }, ...substituir(s, 1, i)); }
    out.ev.push(...aviso); if (s.fim) out.fim = this.fim(s.fim.fugiu === 0 ? 'fuga' : s.fim.vencedor === 0 ? 'vitoria' : 'derrota');
    else out.pendente = s.pendente.includes(0);
    return out;
  }
  anotarCaptura(m) { const j = this.j; mais(j.cont, 'capturas'); mais(j.cont, 'capturasMedidas'); if (m.shiny) { mais(j.cont, 'shinies'); semanaAtual(j, this.dia()).shiny++; } mais(j.capturas, m.sp); this.registrar(m); }
  // ---------- 1.21: captura de boss, depois da vitória (engine/caca.js) ----------
  capturarBoss(id, tipo) {
    if (this.b) return nao('Em batalha.'); const j = this.j, agora = this.agora(), c = cacasVivas(j, agora).find(q => q.id === String(id)); if (!c) return nao('Ele já foi embora.');
    if (!Object.hasOwn(CAIXAS, String(tipo)) || !(j.itens['caixa_' + tipo] > 0)) return nao('Você não tem essa pilha.');
    if (c.lv > j.lumeiro.lv + 5) return nao(`A sua Lumbra ainda não segura o nível ${c.lv}.`); mais(j.cont, 'caixasJogadas'); if (--j.itens['caixa_' + tipo] <= 0) delete j.itens['caixa_' + tipo];
    const pegou = this.rng() < chanceDaCaca(c, tipo, j.lumbra || 0); c.n--; if (!pegou) { if (c.n <= 0) j.cacas = j.cacas.filter(q => q !== c); return { ok: true, pegou, tremidas: Math.floor(this.rng() * 3), restam: c.n, tipo }; }
    j.cacas = j.cacas.filter(q => q !== c); const m = registrarChegada(criar(c.sp, c.lv, { est: c.est, shiny: c.shiny }), 'captura', c.regiao, agora), cheio = j.time.length >= 6, novaEspecie = !j.bestiario[m.sp], linhas = [];
    mais(j.itens, 'fragmento', novaEspecie ? FRAGMENTO.especieNova : FRAGMENTO.captura); this.anotarCaptura(m); (cheio ? j.armazem : j.time).push(m); this.contarMissoes('captura', [m], linhas, {}); this.tarefa('capturar');
    return { ok: true, pegou, tremidas: 3, restam: 0, tipo, capturado: { id: m.id, sp: m.sp, est: m.est, shiny: !!m.shiny, lv: m.lv, nome: forma(m).nome, novaEspecie, armazem: cheio, raridade: ESPECIES[m.sp].raridade, pers: m.pers }, linhas };
  }
  substituir(i) { const B = this.b; if (!B || !B.s.pendente.includes(0)) return nao('Nada para trocar.'); const ev = substituir(B.s, 0, i); return ev.length ? { ok: true, ev } : nao('Troca inválida.'); }
  fim(tipo) {
    if (this.b.raid) return this.fimDaRaid(tipo);
    const B = this.b, s = B.s, j = this.j, ini = s.lados[1].time, inimigo = ini[0], linhas = [], xp = [], dia = this.dia(), R = { tipo, linhas, xp };
    const agora = this.agora(), contra = B.nome || `${forma(inimigo).nome} selvagem`, P0 = s.lados[0].participou, lutou = P0 && typeof P0.has === 'function' ? j.time.filter(m => P0.has(m.id)) : [];   // 1.13: a batalha entra na ficha de quem lutou
    if (B.boss) {   // o dano causado conta mesmo em derrota: a vida da aparição é uma só
      const V = this.vivoLer(), b = (V.bosses || []).find(q => q.id === B.boss.id), dano = Math.max(0, B.vida0 - Math.max(0, inimigo.hp)), quem = String(this.o.quem ?? 'eu');
      if (b) {
        if (dano > 0) b.quem[quem] = (b.quem[quem] || 0) + dano;
        if (tipo === 'vitoria') { b.morto = true; b.vida = 0; } else if (!b.morto) b.vida = Math.max(1, (b.vida == null ? B.boss.cheia : b.vida) - dano);
        if (tipo !== 'vitoria' && b.morto && b.quem[quem]) { const n = ajudou(j, b, agora); if (n) { linhas.push(`Outro lumeiro deu o golpe final. Você ajudou: ${MOEDA.texto(n)}.`); R.caca = true; } }   // 1.21
        this.vivoGravar(V); R.vidaBoss = b.vida; if (tipo === 'vitoria' && this.o.aoBossMorto) this.o.aoBossMorto(b);
      }
    }
    const resumo = R.resumo = { caixotas: 0, itens: {}, xp: [], evolucoes: [], capturado: null, liberou: [], outras: [], vinculo: [], folego: [] }, sabidas = new Set();   // sabidas: linhas que a tela de resultados já mostra em forma de dados   // 1.12: os mesmos fatos das linhas, em forma de dados, para a tela de resultados
    if (B.aparicao) { if (tipo === 'vitoria' || tipo === 'captura') this.ap().tirar(B.aparicao); else this.ap().soltar(B.aparicao, this.quem()); }
    if (tipo === 'vitoria' || tipo === 'captura') {
      const nova = tipo === 'captura' && !j.bestiario[inimigo.sp], jaPegou = j.capturas[inimigo.sp] || 0; mais(j.cont, tipo === 'captura' ? 'capturas' : 'vitorias');
      const forte = B.nome != null || !!B.lendario, r = sortearRecompensa(this.rng, Math.max(...ini.map(m => m.lv)), forte), pg = B.boss ? 'boss:' + B.boss.id : B.id;
      if (B.galeria && tipo === 'vitoria') { const G = this.grupo(); if (B.galeria !== 'boss') { G.vig[B.galeria] = 1; this.vivoGravar(this.vg); } else { const P = this.premioDaGaleria(G); for (const k in P || {}) mais(r.itens, k, P[k]); this.vivoGravar(this.vg); } }
      if (tipo === 'vitoria') this.chocar(linhas, R);   // os ovos contam esta vitória (o ovo que cair agora começa do zero)
      if (B.boss) { const P = j.pagas.includes(pg) ? { caixotas: 0, itens: {} } : this.premioBoss(B.boss, dia, R); r.caixotas = P.caixotas; r.itens = P.itens; }
      else if (B.torre) { const nova = B.torre > j.torre; if (nova) { j.torre = B.torre; const P = premioDoAndar(B.torre); for (const k in P) mais(r.itens, k, P[k]); r.xp = Math.round(r.xp * (1 + (ini.length - 1) * 0.6)); R.torre = { andar: B.torre, topo: B.torre === TORRE.andares }; linhas.push(R.torre.topo ? 'Você chegou ao topo da Torre Afundada!' : `Andar ${B.torre} vencido. O próximo se abriu.`); } else { const q = sortearRecompensa(this.rng, Math.max(...ini.map(m => m.lv)), false); r.xp = Math.round(q.xp * ini.length * 0.8); r.caixotas = 0; r.itens = {}; } }   // andar repetido rende só experiência, no ritmo do mapa
      else if (B.vigilia || B.disputa) { r.xp = Math.round(sortearRecompensa(this.rng, Math.max(...ini.map(m => m.lv)), false).xp * ini.length * 0.8); r.caixotas = 0; r.itens = {}; }   // 0.11.0: a luta rende só experiência, no ritmo do mapa
      else if (forte && B.premio) { r.xp = Math.round(r.xp * (1 + (ini.length - 1) * 0.6)); r.caixotas += B.premio.caixotas; for (const k in B.premio.itens) mais(r.itens, k, B.premio.itens[k]); }
      if (tipo === 'vitoria' && !B.torre && !B.galeria && !B.vigilia && !B.disputa && (B.boss || B.lendario || !forte)) { const P = PRISMA_RARO, el = ESPECIES[inimigo.sp].el, qual = `prisma_${B.lendario ? 'lendario_' : ''}${el}`, n = B.lendario ? P.lendario : B.boss ? P.chefe : inimigo.lv >= P.nivel ? P.selvagem : 0; if (n && ITENS[qual] && !(B.boss && !R.boss?.completo) && this.rng() < 1 / n) mais(r.itens, qual); }   // 0.24.0
      const antes = new Map(j.time.map(m => [m.id, { lv: m.lv, xp: m.xp, est: m.est }]));   // depois de chocar: quem acabou de nascer também entra na conta
      for (const e of distribuirXp(j.time, s.lados[0].participou, r.xp, this.teto())) {
        const m = j.time.find(x => x.id === e.id);
        if (e.t === 'xp') { const a = antes.get(m.id); resumo.xp.push({ id: m.id, sp: m.sp, est: a.est, shiny: !!m.shiny, nome: nomeProprio(m), q: e.q, lv0: a.lv, xp0: a.xp, lv1: m.lv, xp1: m.xp }); }
        else if (e.t === 'evoluiu') resumo.evolucoes.push({ id: m.id, sp: m.sp, est: m.est, shiny: !!m.shiny, de: e.de, para: e.para, novas: e.novas, antes: e.antes, depois: e.depois, primeira: !(j.bestiario[m.sp] || {})[`${m.est}${m.shiny ? 's' : ''}`] });
        if (e.t === 'subiu') { xp.push({ t: 'subiu', nome: nomeProprio(m), lv: e.lv }); this.vincular(m, 'subiu', resumo.vinculo); }
        else if (e.t === 'evoluiu') { xp.push({ t: 'evoluiu', de: e.de, para: e.para, sp: m.sp, est: m.est, shiny: m.shiny }); sabidas.add(`${e.de} evoluiu para ${e.para}!`); linhas.push(`${e.de} evoluiu para ${e.para}!`); mais(j.cont, 'evolucoes'); this.registrar(m); anotarEvolucao(m, agora); this.vincular(m, 'evoluiu', resumo.vinculo); }
      }
      { const L = resumo.lumeiro = xpDoLumeiro(j, r.xp * (tipo === 'captura' ? multDaCaptura(jaPegou, nova) : 1)); if (L.para > L.de) linhas.push(`Você chegou ao nível ${L.para} de Lumeiro!`); }
      for (const x of resumo.xp) { const m = j.time.find(q => q.id === x.id); x.lv1 = m.lv; x.xp1 = m.xp; x.nome = nomeProprio(m); }
      for (const m of lutou) { anotarBatalha(m, tipo === 'captura' ? 'c' : 'v', contra, agora); this.vincular(m, tipo === 'captura' ? 'captura' : 'vitoria', resumo.vinculo); if (m === j.time[0]) this.vincular(m, 'lider', resumo.vinculo); }
      if (tipo === 'vitoria') for (const m of lutou) { const f = folegoDe(m), max = atributos(m).hp, v = f && m.hp > 0 ? Math.min(max - m.hp, Math.ceil(max * f)) : 0; if (v > 0) { m.hp += v; resumo.folego.push({ id: m.id, nome: nomeProprio(m), v }); } }   // vínculo de Amigo em diante: um pouco de fôlego depois de vencer
      for (const q of resumo.vinculo) if (q.lembranca) linhas.push(`${q.nome} e você são inseparáveis! Lembrança: ${MOEDA.texto(q.lembranca)}.`);
      if (tipo === 'vitoria') { if (pagar(j, pg, r)) { resumo.caixotas = r.caixotas; resumo.itens = { ...r.itens }; sabidas.add(`Você ganhou ${MOEDA.texto(r.caixotas)}.`); linhas.unshift(`Você ganhou ${MOEDA.texto(r.caixotas)}.`); for (const k in r.itens) { const l = `${forte ? 'Prêmio' : 'Caiu no chão'}: ${r.itens[k]}× ${ITENS[k].nome}.`; sabidas.add(l); linhas.push(l); } if (R.boss) linhas.push(...R.boss.linhas); } }
      else { delete inimigo.b; delete inimigo.chefe; if (B.lendario) { const st = j.lendarios[B.lendario] ||= {}; st.n = (st.n || 0) + 1; R.lendario = B.lendario; } registrarChegada(inimigo, B.tutorial ? 'tutorial' : 'captura', B.regiao, agora); if (inimigo.shiny) mais(j.cont, 'shinies'); mais(j.cont, 'capturasMedidas'); const cheio = j.time.length >= 6; mais(j.capturas, inimigo.sp); const frag = nova ? FRAGMENTO.especieNova : FRAGMENTO.captura; mais(j.itens, 'fragmento', frag); resumo.itens = { fragmento: frag };
        resumo.capturado = { id: inimigo.id, sp: inimigo.sp, est: inimigo.est, shiny: !!inimigo.shiny, lv: inimigo.lv, nome: forma(inimigo).nome, novaEspecie: !j.bestiario[inimigo.sp], novaForma: !(j.bestiario[inimigo.sp] || {})[`${inimigo.est}${inimigo.shiny ? 's' : ''}`], armazem: cheio, raridade: ESPECIES[inimigo.sp].raridade, pers: inimigo.pers }; (cheio ? j.armazem : j.time).push(inimigo); this.registrar(inimigo); const l = `${forma(inimigo).nome} agora é do seu time${cheio ? ', mas o time está cheio: foi para o armazém.' : '.'}`; sabidas.add(l); linhas.push(l); }
      if (tipo === 'vitoria' && B.desafio) { const n = j.vencidos[B.desafio] || 0; j.vencidos[B.desafio] = n + 1; R.desafio = { id: B.desafio, primeira: !n }; if (!n && this.o.tempo && !j.recordes[B.desafio]) j.recordes[B.desafio] = Math.max(1, Math.round(this.o.tempo())); const D = DESAFIADORES.find(d => d.id === B.desafio); j.revanches[B.desafio] = dia; if (!n && D.fagulha && !j.fagulhas[D.fagulha]) { j.fagulhas[D.fagulha] = dia; resumo.fagulha = { id: D.fagulha, teto: this.teto() }; linhas.push(`${FAGULHAS[D.fagulha]}! Agora você e as suas criaturas podem chegar ao nível ${this.teto()}.`); } if (!n) resumo.liberou = (DESAFIADORES.find(d => d.id === B.desafio).libera || []).map(id => REGIOES.find(q => q.id === id).nome); }
      if (tipo === 'vitoria' && B.boss) mais(j.cont, 'chefes');
      this.contarMissoes(tipo, ini, linhas, R);
      if (!B.tutorial) { if (tipo === 'captura') this.tarefa('capturar'); else { this.tarefa('vencer'); if (lutou[0]) this.tarefa('lider', j.time[0].id); } }
      if (B.tutorial && !j.tutorial.feito) { if (B.tutorial === 'treino' && tipo === 'vitoria') j.tutorial.passo = 'captura'; else if (B.tutorial === 'captura' && tipo === 'captura') j.tutorial.passo = 'cura'; R.tutorial = j.tutorial.passo; }
    }
    encerrar(s); if (B.galeria === 'boss' && tipo !== 'vitoria') { sairDaLuta(this.grupo(), this.eu(), agora); this.vivoGravar(this.vg); }
    if (tipo === 'derrota' || tipo === 'fuga') for (const m of lutou) anotarBatalha(m, tipo === 'derrota' ? 'd' : 'f', contra, agora);   // derrota e fuga entram na ficha, mas nunca tiram vínculo
    if (tipo === 'derrota' && B.tutorial) { for (const m of j.time) m.hp = atributos(m).hp; linhas.push('Foi só um treino: a Anselma já cuidou do seu time. Tente de novo quando quiser.'); R.tutorial = j.tutorial.passo; }   // perder o treino não tira ninguém do farol
    else if (tipo === 'derrota' && B.galeria === 'boss') { for (const m of j.time) m.hp = atributos(m).hp; j.sala = 'gal4'; j.onde = null; this.passo = null; linhas.push('Você acordou na fogueira, com o time recuperado. As salas continuam acesas.'); }   // 0.9.0
    else if (tipo === 'derrota' && (B.vigilia || B.disputa)) linhas.push(B.vigilia ? 'A chama aqueceu o seu time de novo.' : 'O Farol levantou o seu time.');
    else if (tipo === 'derrota' && B.torre) { for (const m of j.time) m.hp = atributos(m).hp; linhas.push('A água empurrou você de volta para a sala, com o time recuperado.'); }   // 0.10.0
    else if (tipo === 'derrota') { if (B.galeria) this.sairDoGrupo(); for (const m of j.time) m.hp = atributos(m).hp; if (this.M().lar) { j.mapa = this.M().lar; this.m = mundoPadrao(j.mapa); this.monta = null; } this.regiao = this.cidade(); j.sala = this.M().sala; j.onde = null; this.passo = null; linhas.push(`Suas criaturas desmaiaram. Você acordou ${this.M().luz}, com o time recuperado, sem perder nada.`); }
    if (B.lendario && tipo !== 'captura') linhas.push(`${forma(inimigo).nome} voltou para o céu.`);
    if (B.vigilia || B.disputa) for (const m of j.time) m.hp = atributos(m).hp;   // 0.11.0: lá dentro ninguém fica caído
    if (this.o.coletivo) linhas.push(...this.o.coletivo.fim({ tipo, solta: s.tipo === 'selvagem' && !B.tutorial, regiao: B.regiao, vigilia: B.vigilia, disputa: B.disputa }));
    resumo.outras = linhas.filter(l => !sabidas.has(l));
    this.b = null; R.s = s; return R;
  }

  // Prêmio de boss: decide se é completo (os 3 primeiros do dia), a Soberana garantida, o emblema da região e o ovo. Só é chamado se ainda não foi pago.
  premioBoss(b, dia, R) {
    const j = this.j, bd = j.bossDia && j.bossDia.dia === dia ? j.bossDia : (j.bossDia = { dia, n: 0 }), completo = bd.n < BOSS.completosPorDia, linhas = [];
    const P = sortearPremioBoss(this.rng, { lv: b.lv, el: ESPECIES[b.sp].el, shiny: b.shiny }, { completo, garantida: completo && (j.bossSemSoberana || 0) >= BOSS.garantia });
    bd.n++; if (completo) j.bossSemSoberana = P.soberana ? 0 : (j.bossSemSoberana || 0) + 1;
    if (b.shiny) linhas.push('Era um boss prismático: ouro em dobro.');
    if (!completo) linhas.push(`Você já venceu ${BOSS.completosPorDia} bosses hoje: daqui até amanhã, só ouro e experiência.`);
    let emblema = null; if (EMBLEMAS[b.regiao] && !j.emblemas[b.regiao]) { j.emblemas[b.regiao] = dia; emblema = b.regiao; linhas.push(`${EMBLEMAS[b.regiao]}! Ele já está no quadro da sua casa.`); }
    let ovo = false; if (P.ovo && j.ovos.length < BOSS.ovo.max) { ovo = true; j.ovos.push({ id: 'ovo' + this.agora().toString(36) + (++this.seq), sp: b.sp, vitorias: 0 }); linhas.push(`${ESPECIES[b.sp].formas[0].nome} estava caído ali perto. Ele descansa na sua mochila e acorda depois de ${BOSS.ovo.vitorias} vitórias.`); }
    const caca = abrirCaca(j, { ...b, nome: this.b.nome }, this.agora()); R.caca = caca; R.boss = { completo, caca, emblema, ovo, shiny: b.shiny, linhas }; return P;
  }
  // Ovos de boss: cada vitória conta; com 10, nasce a primeira fase da espécie
  chocar(linhas, R) {
    const j = this.j, ficam = [];
    for (const o of j.ovos || []) {
      if (++o.vitorias < BOSS.ovo.vitorias || !ESPECIES[o.sp]) { if (ESPECIES[o.sp]) ficam.push(o); continue; }
      const m = registrarChegada(criar(o.sp, 1, { shiny: this.rng() < BOSS.ovo.shiny }), 'ovo', this.regiao, this.agora()), cheio = j.time.length >= 6; (cheio ? j.armazem : j.time).push(m); this.registrar(m);
      linhas.push(`${forma(m).nome}${m.shiny ? ' prismático' : ''} acordou e quer ficar com você${cheio ? '. O time está cheio: foi para o armazém' : ''}!`); (R.chocou ||= []).push({ sp: m.sp, shiny: m.shiny });
    }
    j.ovos = ficam;
  }

  // ---------- missões dos moradores (fase 8) ----------
  // Tudo aqui: quem pode pedir, o que conta, quando está pronta e o pagamento (uma vez só por missão).
  missaoLivre(M) { const j = this.j; return (!M.mapa || M.mapa === j.mapa) && !j.missoes.feitas[M.id] && (!M.depois || !!j.missoes.feitas[M.depois]) && (!M.aberta || noNivel(j, M.aberta)); }
  missaoPronta(M, a) { return M.tipo === 'trazer' ? this.j.time.some(m => m.sp === M.sp) : !!a && a.n >= M.n; }
  // o que cada morador tem para o jogador agora: 'nova' (pode aceitar), 'ativa' ou 'pronta' (pode entregar)
  missoes() {
    const j = this.j, tem = j.time.length + j.armazem.length > 0, lista = [];
    for (const M of MISSOES) {
      const a = j.missoes.ativas[M.id];
      if (a) lista.push({ id: M.id, de: M.de, estado: this.missaoPronta(M, a) ? 'pronta' : 'ativa', n: M.tipo === 'trazer' ? (this.missaoPronta(M, a) ? 1 : 0) : Math.min(a.n, M.n), total: M.n || 1 });
      else if (tem && this.missaoLivre(M) && !lista.some(q => q.de === M.de)) lista.push({ id: M.id, de: M.de, estado: 'nova', n: 0, total: M.n || 1 });
    }
    return { ok: true, lista, feitas: Object.keys(j.missoes.feitas).length, total: MISSOES.length };
  }
  comMorador(M) { return this.b ? nao('Em batalha.') : M && (M.mapa || 'ilha1') !== this.j.mapa ? nao('Essa pessoa mora em outra ilha.') : this.regiao !== this.cidade() || this.j.sala ? nao(`Os moradores ficam na praça ${this.M().daCidade}.`) : !this.j.time.length && !this.j.armazem.length ? nao(this.j.mapa === MAPA_INICIAL ? 'Fale com a Anselma primeiro.' : 'Você precisa de uma criatura.') : null; }
  aceitarMissao(id) {
    const M = MISSAO[String(id)], e = this.comMorador(M), ms = this.j.missoes; if (e) return e; if (!M) return nao('Missão desconhecida.');
    if (ms.feitas[M.id]) return nao('Essa missão já foi feita.'); if (ms.ativas[M.id]) return nao('Você já aceitou essa missão.');
    if (!this.missaoLivre(M)) return nao('Essa pessoa ainda não tem esse pedido para você.');
    if (Object.keys(ms.ativas).length >= MAX_MISSOES_ATIVAS) return nao(`Você já tem ${MAX_MISSOES_ATIVAS} missões. Termine uma antes de aceitar outra.`);
    ms.ativas[M.id] = { n: 0, dia: this.dia() }; return { ok: true, id: M.id };
  }
  // 0.26.0: a história de um morador, uma parte por dia. Sem prêmio
  ouvirHistoria(de) {
    const j = this.j, H = Object.hasOwn(HISTORIA, String(de)) && HISTORIA[de], M = H && MORADORES.find(q => q.id === H.de), dia = this.dia(); if (!H) return nao('Essa pessoa não tem história para contar.');
    if (!(j.time.length + j.armazem.length)) return nao('Primeiro encontre a sua criatura.'); if ((M.mapa || 'ilha1') !== j.mapa || j.sala) return nao('Chegue perto para ouvir.');
    const n = parteDeHoje(j, H.de, dia); if (n == null) return nao('Hoje não. Volte amanhã.'); j.historias[H.de] = { n: n + 1, dia }; return { ok: true, n, fim: n + 1 === H.partes.length };
  }
  // 0.32.0: o reencontro de quem voltou depois da Fagulha. Só guarda que a cena foi vista: não dá prêmio nenhum
  verVolta(luz) {
    const j = this.j, v = Object.hasOwn(VOLTA, String(luz)) && VOLTA[luz]; if (!v || !j.fagulhas[luz]) return nao('Ainda não.'); if (this.b) return nao('Em batalha.');
    if (j.sala || v.mapa !== j.mapa || this.longe(v.x, v.y, 14)) return nao('Chegue mais perto.'); const nova = !j.voltas[luz]; if (nova) j.voltas[luz] = this.dia(); return { ok: true, nova };
  }
  // 0.31.0: segredos da lanterna. A luz vem de uma criatura acordada do time e não gasta nada; luz errada só pisca. Com dois vidros são precisas duas pessoas: quem chega por último completa, e as duas guardam a lembrança
  apontarLuz(id, luz) {
    const j = this.j, L = Object.hasOwn(LEMBRANCA, String(id)) && LEMBRANCA[id]; if (!L || L.mapa !== j.mapa) return nao('Não há nada aqui.'); if (this.b) return nao('Em batalha.');
    const V = vidrosDe(L), perto = V.filter(v => !this.longe(v.peca.x, v.peca.y, LEMBRANCA_REGRA.alcance)); if (j.sala || L.regiao !== this.regiao || !perto.length) return nao('Chegue mais perto.');
    if (!j.time.some(m => m.hp > 0 && ESPECIES[m.sp].el === luz)) return nao('Nenhuma criatura acordada do time tem essa luz.');
    const base = { ok: true, id: L.id, luz }, fim = r => { if (this.o.aoApontar) this.o.aoApontar(r); return r; }; if (!perto.some(v => v.luz === luz)) return fim({ ...base, certo: false });
    if (V.length > 1) { const P = this.o.pares || (this.pares ||= new Pares()), outro = P.acender(L.id, luz, this.eu(), this.agora(), this.o.aindaPerto ? q => this.o.aindaPerto(q, L) : undefined); if (outro == null) return fim({ ...base, certo: true, completa: false, dura: LEMBRANCA_REGRA.dura }); if (this.o.aoPar) this.o.aoPar(outro, L.id, this.dia()); }
    const nova = !j.lembrancas[L.id]; if (nova) j.lembrancas[L.id] = this.dia(); return fim({ ...base, certo: true, completa: true, nova });
  }
  entregarMissao(id) {
    const M = MISSAO[String(id)], e = this.comMorador(M), j = this.j, a = M && j.missoes.ativas[M.id]; if (e) return e; if (!M) return nao('Missão desconhecida.');
    if (j.missoes.feitas[M.id]) return nao('Essa missão já foi paga.'); if (!a) return nao('Você ainda não aceitou essa missão.');
    if (!this.missaoPronta(M, a)) return nao(M.tipo === 'trazer' ? `Leve um ${ESPECIES[M.sp].formas[0].nome} no seu time.` : `Ainda falta: ${a.n} de ${M.n}.`);
    delete j.missoes.ativas[M.id]; j.missoes.feitas[M.id] = this.dia(); j.caixotas += M.premio; mais(j.cont, 'missoes'); this.vincular(j.time[0], 'missao');
    return { ok: true, id: M.id, premio: M.premio, linhas: [`Você ganhou ${MOEDA.texto(M.premio)}.`] };
  }
  // fim de batalha: vitória conta para "vença N de tal luz"; captura conta para "capture N"
  contarMissoes(tipo, inimigos, linhas, R) {
    const ms = this.j.missoes;
    for (const id in ms.ativas) {
      const M = MISSAO[id], a = ms.ativas[id]; if (!M) { delete ms.ativas[id]; continue; }   // missão que saiu do jogo
      const conta = M.tipo === 'vencer' ? tipo === 'vitoria' && inimigos.some(m => ESPECIES[m.sp].el === M.el || familiaDe(ESPECIES[m.sp].el) === M.el) : M.tipo === 'capturar' && tipo === 'captura';
      if (!conta || a.n >= M.n) continue; a.n++;
      const quem = (MORADORES.find(q => q.id === M.de) || {}).nome || 'um morador';
      linhas.push(a.n >= M.n ? `Missão pronta: ${M.titulo}. Volte para falar com ${quem} ${MAPAS[M.mapa || MAPA_INICIAL].naCidade}.` : `Missão (${M.titulo}): ${a.n} de ${M.n}.`); (R.missoes ||= []).push({ id, n: a.n, total: M.n });
    }
  }

  // 1.22: Páscoa, festa junina e Dia das Bruxas. Um presente por dia; o primeiro de cada festa traz uma peça para a casa.
  presenteDaFesta() {
    const j = this.j, dia = this.dia(), id = festaDe(this.agora()), F = FESTAS[id]; if (this.b) return nao('Em batalha.'); if (!F) return nao('A festa já passou.'); if (this.regiao !== this.cidade() || j.sala) return nao('A festa é na praça.');
    const S = j.festas[id] || { n: 0 }; if (S.dia === dia) return nao('Você já pegou o de hoje. Amanhã tem mais!'); const P = presenteDaFesta(id, dia), linhas = []; for (const k in P) { mais(j.itens, k, P[k]); linhas.push(`${P[k]}× ${ITENS[k].nome}`); }
    if (!S.peca) { mais(j.casa.guardados, F.peca); linhas.push(`${MOBILIA[F.peca].nome} para a sua casa!`); } j.festas[id] = { dia, n: S.n + 1, peca: 1 }; return { ok: true, festa: id, titulo: F.titulo, linhas };
  }
  // 1.17: um presente por dia na árvore da praça, só na época do Natal. O primeiro traz o gorro.
  presenteDeNatal() {
    const j = this.j, dia = this.dia(); if (this.b) return nao('Em batalha.'); if (!ehNatal(this.agora())) return nao('O Natal já passou.');
    if (this.regiao !== this.cidade() || j.sala) return nao('A árvore fica na praça.'); if (j.natal.dia === dia) return nao('Você já abriu o presente de hoje. Amanhã tem outro!');
    const P = presenteDoDia(dia), linhas = [], gorro = !j.natal.gorro; for (const k in P) { mais(j.itens, k, P[k]); linhas.push(`${P[k]}× ${ITENS[k].nome}.`); }
    j.natal = { ...j.natal, dia, n: (j.natal.n || 0) + 1, gorro: true }; if (gorro) linhas.push('Gorro de Natal! Ele está em Personagem, na parte do Boné, e fica com você.');
    return { ok: true, linhas, gorro };
  }
  // ---------- baús, comércio, time e mochila ----------
  // prêmio de lugar pede o nível da região (content/desafios.js, noNivel)
  cedo(regiao) { return noNivel(this.j, regiao) ? null : nao(`Pede um lumeiro de nível ${nivelDaRegiao(regiao)}.`); }
  abrirBau(id) {
    if (String(id).startsWith('bd')) {   // baú pequeno do dia: o lugar vem do dia e do id do mundo
      const dia = this.dia(), b = bausDoDia(this.m, dia, this.idMundo()).find(q => q.id === id); if (!b || this.b) return nao('Baú desconhecido.');
      if (b.regiao !== this.regiao) return nao('Você não está nessa região.'); const e = this.cedo(b.regiao); if (e) return e;
      if (!this.j.bausDia || this.j.bausDia.dia !== dia) this.j.bausDia = { dia, abertos: [] }; if (this.j.bausDia.abertos.includes(id)) return nao('Já está aberto.');
      this.j.bausDia.abertos.push(id); this.j.caixotas += b.caixotas; const linhas = [`${MOEDA.texto(b.caixotas)}.`];
      for (const k in b.itens) { mais(this.j.itens, k, b.itens[k]); linhas.push(`${b.itens[k]}× ${ITENS[k].nome}.`); }
      this.vincular(this.j.time[0], 'bau'); this.tarefa('bau'); return { ok: true, linhas, doDia: true };
    }
    const p = this.m.pontos.find(q => q.tipo === 'bau' && q.id === id); if (!p || this.b) return nao('Baú desconhecido.');
    if (p.def.regiao !== this.regiao) return nao('Você não está nessa região.'); if (this.j.baus[id]) return nao('Já está aberto.'); const e = this.cedo(p.def.regiao); if (e) return e;
    this.j.baus[id] = 1; this.j.caixotas += p.def.caixotas; const linhas = [`${MOEDA.texto(p.def.caixotas)}.`];
    for (const k in p.def.itens) { mais(this.j.itens, k, p.def.itens[k]); linhas.push(`${p.def.itens[k]}× ${ITENS[k].nome}.`); }
    this.vincular(this.j.time[0], 'bau'); return { ok: true, linhas };
  }
  // comércio: só na cidade e no balcão certo (a sala é a da gravação, decidida aqui, não a que o navegador diz).
  // Vale o serviço da sala (content/interiores.js): a Loja do Nico e o Armazém do Vitral vendem a mesma coisa; o Mercado de criaturas só existe na Cidade.
  naVilaDeFora(servico) { return !this.b && !this.j.sala && !!this.passo && !!this.j.time.length && (this.m.servicos || []).some(s => s.servico === servico && !this.longe(s.x, s.y, 4)); }   // as casas das vilas (content/marcos.js)
  naVila(servico) {
    if (servico && this.naVilaDeFora(servico)) return null;
    const aqui = SALAS[this.j.sala], certa = Object.values(SALAS).find(s => s.mapa === this.j.mapa && s.servico === servico);
    return this.b ? nao('Em batalha.') : this.regiao !== this.cidade() ? nao(`Isso só ${this.M().naCidade}.`) : servico && !certa ? nao('Isso só na Cidade do Farol.') : servico && !(aqui && aqui.servico === servico) ? nao(`Isso só ${certa.balcao}.`) : !this.j.time.length && !this.j.armazem.length ? nao(this.j.mapa === MAPA_INICIAL ? 'Fale com a Anselma primeiro.' : 'Você precisa de uma criatura.') : null;
  }
  // ---------- a oficina da Iolanda e a mochila ----------
  melhorarLumbra(comSelo) { return this.naVila('oficina') || melhorar(this.j, this.rng, comSelo === true); }
  escolherAfinidade(luz) { return this.b ? nao('Em batalha.') : this.j.sala !== 'cristal' ? nao('Isso se faz dentro do Cristal, em Vitral.') : escolherAfinidade(this.j, luz); }
  refinar(para, vezes = 1) { return this.naVila('oficina') || refinar(this.j, para, vezes, this.rng); }
  aumentarMochila() { return this.naVila('loja') || aumentarMochila(this.j); }
  comprarItem(id, q) { return this.naVila('loja') || comprarItem(this.j, id, q); }
  venderItem(id, q) { return this.naVila('loja') || venderItem(this.j, id, q); }
  // ---------- 1.19: tarefas do dia ----------
  tem() { return this.j.time.length + this.j.armazem.length > 0; }
  quem() { return this.o.quem ?? 'eu'; }
  diarias() { if (!this.tem()) return null; const d = diariasDeHoje(this.j, this.dia(), this.quem()); return { lista: vistaDiarias(d), extra: !!d.extra }; }
  tarefa(tipo, que) { if (this.tem()) (this.fez ||= []).push(...contarDiaria(this.j, this.dia(), this.quem(), tipo, que)); }
  // ---------- 1.19: roupas, móveis e a casa ----------
  // Compras só no balcão certo; arrumar, só dentro da própria casa. Visita nunca passa por aqui: quem chama é sempre o dono da sessão.
  pagarCompra(v) { if (this.j.caixotas < v) return nao(`Faltam ${MOEDA.texto(v - this.j.caixotas)}.`); this.j.caixotas -= v; return null; }
  comprarRoupa(id) {
    const e = this.naVila('roupas'); if (e) return e; if (!Object.hasOwn(ROUPAS, id)) return nao('Essa peça não existe aqui.'); const R = ROUPAS[id];
    if (this.j.roupas[id]) return nao('Você já tem essa.'); if (R.semana && !roupasDaSemana(this.dia()).includes(id)) return nao('Essa não está à venda nesta semana.');
    const f = this.pagarCompra(R.preco); if (f) return f; this.j.roupas[id] = this.dia(); return { ok: true, id, nome: R.nome, total: R.preco };
  }
  movelAVenda(id) { const D = MOBILIA[id]; return D.preco > 0 && (!D.semana || moveisDaSemana(this.dia()).includes(id)) && (!D.natal || ehNatal(this.agora())); }
  comprarMovel(id, q = 1) {
    const e = this.naVila('moveis'); if (e) return e; if (!Object.hasOwn(MOBILIA, id) || !this.movelAVenda(id)) return nao('O Germano não tem isso hoje.'); if (!Number.isInteger(q) || q < 1 || q > 9) return nao('Quantidade inválida.');
    const g = this.j.casa.guardados; if ((g[id] || 0) + q > 20) return nao('Você já tem muitas dessas guardadas.'); const v = MOBILIA[id].preco * q, f = this.pagarCompra(v); if (f) return f; mais(g, id, q); return { ok: true, id, nome: MOBILIA[id].nome, total: v };
  }
  venderMovel(id) {   // o Germano compra de volta, pela metade, o que está guardado
    const e = this.naVila('moveis'), g = this.j.casa.guardados; if (e) return e; if (!Object.hasOwn(MOBILIA, id) || !(g[id] > 0)) return nao('Essa peça não está guardada.'); if (!(MOBILIA[id].preco > 0)) return nao('Presente não se vende.');
    const v = Math.round(MOBILIA[id].preco / 2); if (--g[id] <= 0) delete g[id]; this.j.caixotas += v; return { ok: true, total: v };
  }
  comprarAcabamento(tipo, id) {
    const e = this.naVila('moveis'); if (e) return e; const T = tipo === 'piso' ? PISOS : tipo === 'parede' ? PAREDES : null, c = this.j.casa; if (!T || !Object.hasOwn(T, id)) return nao('O Germano não tem isso.');
    const l = tipo === 'piso' ? c.pisos : c.paredes; if (l.includes(id)) return nao('Você já tem esse.'); const f = this.pagarCompra(T[id][1]); if (f) return f; l.push(id); c[tipo] = id; return { ok: true, total: T[id][1], nome: T[id][0] };
  }
  crescerCasa() { const e = this.naVila('moveis'); if (e) return e; const T = TAMANHOS[this.j.casa.tam + 1]; if (!T) return nao('A casa já está no maior tamanho.'); const f = this.pagarCompra(T.preco); if (f) return f; crescer(this.j.casa); return { ok: true, total: T.preco, nome: T.nome }; }
  emCasa() { return this.b ? nao('Em batalha.') : this.j.sala !== 'casa' ? nao('Só dentro da sua casa.') : null; }
  porMovel(id, x, y, g, c) { return this.emCasa() || (Object.hasOwn(MOBILIA, id) ? porNaCasa(this.j.casa, id, x, y, g, c) : nao('Peça desconhecida.')); }
  moverMovel(n, x, y, g, c) { return this.emCasa() || moverNaCasa(this.j.casa, n, x, y, g, c); }
  guardarMovel(n) { return this.emCasa() || guardarPeca(this.j.casa, n); }
  usarAcabamento(tipo, id) { const e = this.emCasa(); if (e) return e; const c = this.j.casa, l = tipo === 'piso' ? c.pisos : tipo === 'parede' ? c.paredes : []; if (!l.includes(id)) return nao('Você não tem esse.'); c[tipo] = id; return { ok: true }; }
  // ---------- 1.19: perfil ----------
  perfil() { return { ok: true, perfil: perfilDe(this.j), titulos: titulosDe(this.j).map(k => [k, TITULOS[k][0]]), ajustes: this.j.perfil }; }
  ajustarPerfil(o) {
    const P = this.j.perfil; if (!o || typeof o !== 'object') return nao('Pedido inválido.');
    if ('titulo' in o) { if (!titulosDe(this.j).includes(o.titulo)) return nao('Você ainda não tem esse título.'); P.titulo = o.titulo; }
    if ('soAmigos' in o) P.soAmigos = !!o.soAmigos;
    if ('vitrine' in o) { if (!Array.isArray(o.vitrine)) return nao('Pedido inválido.'); P.vitrine = [...new Set(o.vitrine.map(String))].filter(id => this.porId(id)).slice(0, 3); }
    return this.perfil();
  }
  refMercado() { const d = this.dia(), k = this.j.mercado; return k && k.dia === d ? k.ref : Math.max(3, ...[...this.j.time, ...this.j.armazem].map(m => m.lv)); }
  ofertas() { const d = this.dia(), k = this.j.mercado; return { ok: true, lista: ofertasDoDia(d, this.refMercado()), comprados: k && k.dia === d ? k.comprados : [] }; }
  comprarCriatura(n) { const e = this.naVila('mercado'); if (e) return e; const r = comprarCriatura(this.j, this.dia(), n, this.refMercado()); if (r.ok) registrarChegada(r.m, 'mercado', 'vila', this.agora()); return r.ok ? { ok: true, total: r.total, nome: forma(r.m).nome, noTime: r.noTime } : r; }
  venderCriatura(id) { return this.naVila('mercado') || venderCriatura(this.j, id); }
  usarItem(id, criaturaId) {
    if (this.b) return nao('Em batalha, use o botão Item.'); const m = this.j.time.find(x => x.id === criaturaId); if (!m) return nao('Criatura fora do time.');
    if (ITENS[id] && ITENS[id].usa.mimo) { const r = this.interagir(criaturaId, ITENS[id].usa.mimo); return r.ok ? { ...r, ev: { t: 'mimo' }, nome: nomeProprio(m) } : r; }   // petisco: é uma interação
    const r = usarItem(this.j, id, m, false); if (!r.ok) return r; const ev = r.eventos[0];
    return { ok: true, ev, nome: forma(m).nome };
  }
  equipar(criaturaId, lista) { const m = this.porId(criaturaId); if (!m || this.b) return nao('Agora não.'); return equipar(m, Array.isArray(lista) ? lista.map(String) : []); }
  lider(id) { const t = this.j.time, i = t.findIndex(m => m.id === id); if (i < 0 || this.b) return nao('Agora não.'); [t[0], t[i]] = [t[i], t[0]]; return { ok: true }; }   // 1.18: os dois trocam de lugar
  // 1.18: favorito não pode ser vendido nem oferecido em troca
  favoritar(id) { const m = this.porId(id); if (!m) return nao('Criatura desconhecida.'); if (m.fav) delete m.fav; else m.fav = 1; return { ok: true, fav: !!m.fav }; }
  // 1.18: distância andada, em pixels do mapa, para o perfil. No online quem chama é o servidor, a cada posição recebida; saltos (portas, viagens) não contam.
  andar(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return nao('Posição inválida.'); const p = this.passo, k = this.j.mapa + '|' + (this.j.sala || ''), t = this.agora(); this.passo = { x, y, k, t }; if (!this.j.sala) verDaqui(this.j, this.m, x / 16, y / 16);   // 0.8.7: o mapa se revela por onde se passa
    if (p && p.k === k) { const d = Math.hypot(x - p.x, y - p.y); if (d > 0 && d <= Math.min(200, (t - p.t) / 1000 * 130 + 12)) mais(this.j.cont, 'andou', Math.round(d)); }
    return { ok: true };
  }
  // armazém: ver, pode em qualquer lugar; guardar e levar, só no farol
  noArmazem() { return (SALAS[this.j.sala] || {}).servico !== 'enfermaria' ? nao(`O armazém fica ${this.M().luz}.`) : null; }

  // ---------- a raid do Altar (engine/raid.js) ----------
  raidLer() { const e = this.vivoLer(); e.astros ||= {}; return e; }
  eu() { return String(this.o.quem ?? 'eu'); }
  raidAqui() {
    const h = this.o.vivo; if (this.o.quem != null && !(h && h.ler())) return null;   // no servidor, a raid é a do mundo de todos: quem está fora dele não tem uma só sua
    const e = this.raidLer(), agora = this.agora(), p = passoRaid(e, agora, this.rng); if (p.mudou) this.vivoGravar(e);
    if (p.ganhou) { if (this.o.darAstro) this.o.darAstro(p.ganhou); else receberAstro(this.j, p.ganhou.sp, p.ganhou.ate, agora); }
    const r = e.raid, eu = this.eu(), { prox } = raidNoRelogio(agora), viva = r && (r.fase !== 'fim' || agora - (r.chamadaAte || r.ate) < 90000);
    return { astros: Object.fromEntries(Object.entries(e.astros).map(([sp, a]) => [sp, { nome: a.nome, ate: a.ate, meu: a.quem === eu }])), prox: prox && { sp: prox.sp, de: prox.de },
      ...(viva ? { id: r.id, sp: r.sp, de: r.de, ate: r.ate, fase: r.fase, vida: r.vida, cheia: r.cheia, mult: r.mult, gente: Object.keys(r.nomes).length, eco: r.eco, chamadaAte: r.chamadaAte || null, posso: podeApontar(e, eu), apontei: r.apontou.includes(eu), apontaram: r.apontou.length, dono: r.dono && r.nomes[r.dono], forte: this.j.lumeiro.lv < RAID.lumeiroMin } : {}), ...(this.regiao === RAID.regiao ? { x: RAID.lugar[0], y: RAID.lugar[1] } : {}) };
  }
  enfrentarCelestial() {
    const e = this.pronto(); if (e) return e; if (!this.raidAqui()) return nao('Não há nenhum celestial no Altar agora.'); const V = this.raidLer(), r = V.raid, agora = this.agora(); if (!r || r.fase !== 'luta') return nao('Não há nenhum celestial no Altar agora.');
    if (this.regiao !== RAID.regiao || this.j.sala || this.longe(RAID.lugar[0], RAID.lugar[1], APARICOES.alcance)) return nao('Chegue mais perto.');
    if (this.j.lumeiro.lv < RAID.lumeiroMin) return { ok: false, forte: true, motivo: `É luz demais para a sua Lumbra. Volte com o nível ${RAID.lumeiroMin} de Lumeiro.` };
    if ((this.raidPausa || 0) > agora) return nao(`Respire. Dá para voltar em ${Math.ceil((this.raidPausa - agora) / 1000)} segundos.`);
    entrarNaRaid(V, this.eu(), this.o.nome ? this.o.nome() : 'Você'); this.vivoGravar(V); this.j.vistos[r.sp] = 1; const m = criaturaDaRaid(r); m.hp = Math.max(1, r.vida);
    return this.abrir('npc', [m], { nome: nomeDoAstro(r.sp), ia: RAID.ia, raid: r.id, chefeSelvagem: true });
  }
  // a vida é a do mundo, não a desta luta: antes de cada turno ela é acertada. Falso = a raid já acabou.
  vidaDaRaid() { const e = this.raidLer(), p = passoRaid(e, this.agora(), this.rng); if (p.mudou) this.vivoGravar(e); const r = e.raid; if (!r || r.id !== this.b.raid || r.fase !== 'luta') return false; const m = this.b.s.lados[1].time[0]; m.chefe.vida = r.mult; m.hp = Math.max(1, r.vida); return true; }
  ferirNaRaid(dano) {
    const e = this.raidLer(), r = e.raid, m = this.b.s.lados[1].time[0]; const caiu = ferir(e, this.eu(), dano, this.agora()); this.vivoGravar(e); if (r.vida > 0) m.hp = Math.max(1, r.vida);
    if (caiu && this.o.aoRaidVencida) this.o.aoRaidVencida(r); else if (this.o.aoRaid) this.o.aoRaid(r);
  }
  premiarRaid(r) { return premiarRaid(this.j, r); }
  fimDaRaid(tipo) {
    const B = this.b, s = B.s, j = this.j, r = this.raidLer().raid, linhas = [], R = { tipo, linhas, xp: [], raid: true, resumo: { caixotas: 0, itens: {}, xp: [], evolucoes: [], capturado: null, liberou: [], outras: [], vinculo: [], folego: [] } };
    encerrar(s); const nome = B.nome;
    if (tipo === 'vitoria') { this.premiarRaid(r); R.resumo.caixotas = RAID.premio.caixotas; R.resumo.itens = { ...RAID.premio.itens }; linhas.push(r.eco ? `Era o eco de ${nome}: o de verdade está com um lumeiro.` : `${nome} se acalmou. Aponte a Lumbra: um de vocês vai levá-lo por um mês.`); for (const m of j.time) m.hp = atributos(m).hp; }
    else if (tipo === 'derrota') { for (const m of j.time) m.hp = atributos(m).hp; this.raidPausa = this.agora() + RAID.espera * 1000; linhas.push(`O Altar levantou o seu time. O dano que você causou continua valendo: volte em ${RAID.espera} segundos.`); }
    else linhas.push(`${nome} continua no Altar enquanto houver tempo.`);
    R.resumo.outras = [...linhas]; this.b = null; R.s = s; return R;
  }
  apontarCelestial() {
    if (!this.raidAqui()) return nao('Não há nenhum celestial no Altar agora.'); const e = this.raidLer(), eu = this.eu(); if (this.b) return nao('Em batalha.'); if (!podeApontar(e, eu)) return nao(Object.values(e.astros).some(a => a.quem === eu) ? 'Você já está com um celestial. Um de cada vez.' : 'A chamada já terminou.');
    e.raid.apontou.push(eu); this.vivoGravar(e); const v = this.raidAqui(); if (this.o.aoRaid) this.o.aoRaid(this.raidLer().raid, true); return { ok: true, raid: v };
  }

  // ---------- 0.9.0: as Galerias do Farol (content/galeria.js e engine/galeria.js) ----------
  // Cada conta guarda até onde resolveu hoje (j.galeria); as peças acesas, os vigias e a vida do Guardião são do grupo. Sozinho é um grupo de um.
  doMeuGrupo(id) { const C = this.o.coletivo; return !!C && C.mesmoGrupo(id); }   // 0.11.0: quem é do grupo entra sem precisar abrir a porta
  naGaleria() { return ehGaleria(this.j.sala) ? CORREDORES[this.j.sala].n : 0; }
  grupo() {   // o meu grupo, sempre com notícia minha; se ele se desfez, recomeça comigo, de onde a minha conta parou
    const V = this.vg = this.vivoLer(), agora = this.agora(), eu = this.eu(), g = this.j.galeria; let mudou = varrer(V, agora), G = V.galerias[g.grupo];   // vg: no servidor cada leitura é uma cópia; quem muda o grupo grava esta mesma
    if (!G || G.dia !== g.dia || (G.dono !== eu && !G.gente[eu])) { g.grupo = eu; G = V.galerias[eu]; if (!G || G.dia !== g.dia) { G = V.galerias[eu] = novoGrupo(eu, g.dia, g.feitas); } mudou = true; }
    const antes = G.gente[eu]; if (!antes || !antes.nome || agora - antes.visto > 3000 || antes.sala !== this.naGaleria()) mudou = true; else return this.emDia(G); G.gente[eu] = { nome: this.o.nome ? this.o.nome() : 'Você', visto: agora, sala: this.naGaleria() };
    if (mudou) this.vivoGravar(V); return this.emDia(G);
  }
  emDia(G) { const g = this.j.galeria; g.feitas = Math.max(g.feitas, G.feitas); return G; }
  sairDoGrupo() { const V = this.vivoLer(), g = this.j.galeria, G = (V.galerias || {})[g.grupo], eu = this.eu(); if (G) { delete G.gente[eu]; sairDaLuta(G, eu, this.agora()); if (!Object.keys(G.gente).length) delete V.galerias[g.grupo]; this.vivoGravar(V); } g.grupo = null; }
  pertoNa(x, y) { const p = this.passo; return !p || p.k !== this.j.mapa + '|' + this.j.sala || Math.hypot(p.x / 16 - x, p.y / 16 - y) <= GALERIA.alcance; }
  premioDaGaleria(G) {   // 12 fragmentos na primeira vitória do dia; cada queda do Guardião paga uma vez por pessoa
    const b = G.boss, g = this.j.galeria, eu = this.eu(), dia = this.dia(); if (!b || !b.caiu || !(b.quem[eu] > 0) || (b.pagos ||= {})[eu]) return null; b.pagos[eu] = 1; mais(this.j.cont, 'galerias');
    if (g.premio === dia) return null; g.premio = dia; return { ...GALERIA.premio };
  }
  // o que a tela precisa saber. Fora das salas, só o que a porta mostra: se já abriu, até onde fui hoje e quais grupos aceitam gente
  galeria() {
    const j = this.j, g = j.galeria, dia = this.dia(), agora = this.agora(), n = this.naGaleria();
    if (!n) { const V = this.vivoLer(); varrer(V, agora); return { ok: true, sala: 0, aberta: !!j.fagulhas[GALERIA.fagulha], feitas: g.dia === dia ? g.feitas : 0, premio: g.premio === dia, grupos: Object.values(V.galerias).filter(G => (G.aberto || this.doMeuGrupo(G.dono)) && G.dia === dia && G.dono !== this.eu() && presentes(G, agora).includes(G.dono) && presentes(G, agora).length < GALERIA.gente).map(G => ({ dono: G.dono, nome: G.gente[G.dono].nome, gente: presentes(G, agora).length, feitas: G.feitas })) }; }
    const G = this.grupo(), S = CORREDORES[j.sala], feita = g.feitas >= n, b = G.boss, r = { ok: true, sala: n, feitas: g.feitas, premio: g.premio === dia, dono: G.dono === this.eu(), aberto: G.aberto, gente: presentes(G, agora).map(k => ({ nome: G.gente[k].nome, sala: G.gente[k].sala, eu: k === this.eu() })),
      voltas: Object.fromEntries(S.pecas.filter(p => p.tipo === 'espelho').map(p => [p.id, G.voltas[j.sala + ':' + p.id] || 0])),
      cristais: Object.fromEntries(S.pecas.filter(p => p.tipo === 'cristal').map(p => [p.id, feita || (aceso(G, j.sala, p, agora) && !p.dura) ? -1 : Math.max(0, (G.cr[j.sala + ':' + p.id] || 0) - agora)])),   // -1: aceso de vez; senão, quantos ms ainda dura
      vigias: feita ? [] : S.vigias.filter(v => !G.vig[j.sala + ':' + v.id]).map(v => v.id), boss: b ? { q: b.vida / b.cheia, caiu: b.caiu } : null };
    if (!this.b) { const P = this.premioDaGaleria(G); if (P) { for (const k in P) mais(j.itens, k, P[k]); r.ganhou = P; } if (b && b.caiu && b.pagos) this.vivoGravar(this.vg); } return r;
  }
  entrarGaleria(dono = null, daFogueira = false) {
    const e = this.pronto(), j = this.j, g = j.galeria, dia = this.dia(), agora = this.agora(), eu = this.eu(); if (e) return e; if ((SALAS[j.sala] || {}).servico !== 'enfermaria' || j.mapa !== 'ilha1') return nao('A porta fica dentro do Farol.');
    if (!j.fagulhas[GALERIA.fagulha]) return nao('A porta só responde à Fagulha do Farol.'); this.sairDoGrupo(); if (g.dia !== dia) { g.dia = dia; g.feitas = 0; }
    if (dono != null && String(dono) !== eu) {
      const V = this.vivoLer(), G = (V.galerias || {})[String(dono)], P = G ? presentes(G, agora) : []; if (!G || !(G.aberto || this.doMeuGrupo(G.dono)) || G.dia !== dia || !P.includes(G.dono)) return nao('Esse grupo já fechou.'); if (P.length >= GALERIA.gente) return nao('Esse grupo está cheio.');
      G.gente[eu] = { nome: '', visto: agora, sala: 1 }; this.vivoGravar(V); g.grupo = String(dono);
    } else { g.grupo = eu; const V = this.vivoLer(); (V.galerias ||= {})[eu] = novoGrupo(eu, dia, g.feitas); this.vivoGravar(V); }
    j.sala = salaN(daFogueira === true && g.feitas >= 3 ? 4 : 1); this.passo = null; this.grupo(); return { ...this.galeria(), sala: j.sala };
  }
  andarNaGaleria(para) {   // de uma sala para a vizinha: para trás, sempre; para a frente, só com a sala resolvida
    const n = this.naGaleria(), m = CORREDORES[para].n; if (!n || Math.abs(n - m) !== 1) return nao('Essa porta não abre.'); this.grupo(); if (m > n && this.j.galeria.feitas < n) return nao('A porta ainda está fechada.');
    this.j.sala = para; this.passo = null; this.grupo(); return { ok: true, sala: para };
  }
  abrirGrupo(sim) { if (!this.naGaleria()) return nao('Agora não.'); const G = this.grupo(); if (G.dono !== this.eu()) return nao('Só quem abriu o grupo decide.'); G.aberto = sim === true; this.vivoGravar(this.vg); return this.galeria(); }
  vigiaDe(G, peca) { const S = CORREDORES[this.j.sala]; return this.j.galeria.feitas >= S.n ? null : S.vigias.find(v => v.guarda === peca && !G.vig[this.j.sala + ':' + v.id]); }
  mexerNaGaleria(id) {
    const n = this.naGaleria(), j = this.j; if (!n) return nao('Agora não.'); if (this.b) return nao('Em batalha.'); const G = this.grupo(), S = CORREDORES[j.sala], agora = this.agora();
    if (id === 'grade') { if (n !== 4) return nao('Não há nada aqui.'); if (!this.pertoNa(6.5, 3.5)) return nao('Chegue mais perto.'); G.feitas = Math.max(G.feitas, 4); }
    else {
      const p = S.pecas.find(q => q.id === String(id)), k = j.sala + ':' + id; if (!p) return nao('Não há nada aqui.'); if (!this.pertoNa(p.x + 0.5, p.y + 0.5)) return nao('Chegue mais perto.'); if (j.galeria.feitas >= n) return nao('Esta sala já está acesa.');
      if (this.vigiaDe(G, p.id)) return nao('Tem alguém guardando.');
      if (p.tipo === 'espelho') G.voltas[k] = ((G.voltas[k] || 0) + 1) % 2; else if (p.facho) return nao('Só o facho de luz acende este.'); else G.cr[k] = agora + (p.dura ? (p.dura + GALERIA.folga) * 1000 : 1e12);
      if (resolvida(G, j.sala, agora)) G.feitas = Math.max(G.feitas, n);
    }
    this.vivoGravar(this.vg); const abriu = j.galeria.feitas < G.feitas; return { ...this.galeria(), abriu };
  }
  enfrentarVigia(id) {
    const e = this.pronto(); if (e) return e; const n = this.naGaleria(); if (!n) return nao('Agora não.'); const G = this.grupo(), S = CORREDORES[this.j.sala], v = S.vigias.find(q => q.id === String(id)), k = this.j.sala + ':' + id;
    if (!v || G.vig[k] || this.j.galeria.feitas >= n) return nao('Não há ninguém aqui.'); if (!this.pertoNa(v.x + 0.5, v.y + 0.5)) return nao('Chegue mais perto.'); const m = criar(v.sp, v.lv, { est: v.est });
    return this.abrir('npc', [m], { nome: forma(m).nome, ia: 1, galeria: k, chefeSelvagem: true, regiao: S.fundo });
  }
  enfrentarGuardiao() {
    const e = this.pronto(); if (e) return e; if (this.naGaleria() !== 5) return nao('Agora não.'); const S = CORREDORES.gal5; if (!this.pertoNa(...S.guardiao)) return nao('Chegue mais perto.');
    const G = this.grupo(), agora = this.agora(); if (G.boss && G.boss.caiu) return nao('Ele já se acalmou.'); const b = entrarNaLuta(G, this.eu(), presentes(G, agora).filter(k => G.gente[k].sala === 5).length, agora); this.vivoGravar(this.vg);
    const m = criaturaGuardia(b.mult); m.hp = Math.max(1, b.vida); return this.abrir('npc', [m], { nome: forma(m).nome, ia: GALERIA.boss.ia, galeria: 'boss', luta: { fase: b.vida / b.cheia <= GALERIA.boss.apagaEm ? 2 : 1, espera: 0 }, chefeSelvagem: true, regiao: S.fundo });
  }
  // a vida do Guardião é a do grupo: antes de cada turno ela é acertada. Falso = os outros já o acalmaram
  vidaNaGaleria() { const G = this.grupo(), m = ativo(this.b.s, 1), agora = this.agora(), b = G.boss ||= { mult: m.chefe.vida, vida: m.hp, cheia: atributos(m).hp, quem: {}, luta: {}, caiu: false }; if (b.caiu) return false; b.luta[this.eu()] = agora; m.hp = Math.max(1, Math.min(b.cheia, b.vida)); this.vivoGravar(this.vg); return true; }
  ferirNaGaleria(antes) {
    const b = this.grupo().boss, m = ativo(this.b.s, 1), dano = antes - Math.max(0, m.hp), eu = this.eu(); b.vida = Math.max(0, Math.min(b.cheia, b.vida - dano)); if (dano > 0) b.quem[eu] = (b.quem[eu] || 0) + dano; if (b.vida <= 0) b.caiu = true; this.vivoGravar(this.vg);
  }

  // ---------- lendários: o Sorvhael no céu dos Campos ----------
  // A hora, o minuto e o lugar são iguais para todos (engine/vivo.js, lendarioAgora). Só encosta nele quem já é um Lumeiro forte.
  lendarioAqui() { const L = lendarioAgora(this.m, this.agora(), this.idMundo()); return L && { ...L, forte: this.j.lumeiro.lv < LENDARIO.lumeiroMin, visto: (this.j.lendarios[L.sp] || {}).hora === L.hora }; }
  lendario(sp) {
    const e = this.pronto(); if (e) return e; const L = this.lendarioAqui(); if (!L || L.sp !== String(sp)) return nao('Não há nada aqui agora.');
    if (L.regiao !== this.regiao || this.j.sala || this.longe(L.x, L.y, APARICOES.alcance)) return nao('Chegue mais perto.'); this.j.vistos[L.sp] = 1; const nome = ESPECIES[L.sp].formas[0].nome;
    if (L.forte) return { ok: false, forte: true, motivo: `${nome} olha para você e nem se mexe. É luz demais para a sua Lumbra: volte com o nível ${LENDARIO.lumeiroMin} de Lumeiro.` };
    if (L.visto) return nao(`${nome} já esteve com você nesta passagem. Ele volta outro dia.`); (this.j.lendarios[L.sp] ||= {}).hora = L.hora;
    const m = Object.assign(criar(L.sp, L.lv, { shiny: L.shiny }), { chefe: { ...LENDARIO.chefe } }); m.hp = atributos(m).hp; return this.abrir('selvagem', [m], { ia: LENDARIO.ia, lendario: L.sp });
  }
  guardar(id) {
    const i = this.j.time.findIndex(m => m.id === id); if (i < 0 || this.b) return nao('Agora não.'); const e = this.noArmazem(); if (e) return e;
    if (!this.j.time.some((x, k) => k !== i && x.hp > 0)) return nao('Precisa sobrar no time pelo menos uma criatura acordada.');
    this.j.armazem.push(this.j.time.splice(i, 1)[0]); return { ok: true };
  }
  levar(id) { const i = this.j.armazem.findIndex(m => m.id === id); if (i < 0 || this.b) return nao('Agora não.'); const e = this.noArmazem(); if (e) return e; if (this.j.time.length >= 6) return nao('O time já tem 6.'); this.j.time.push(this.j.armazem.splice(i, 1)[0]); return { ok: true }; }
}
