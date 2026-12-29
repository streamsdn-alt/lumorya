// Lumorya — cliente. Laço principal, vista, jogador e câmera. As regras ficam em engine/ e os números em content/.
import { gerarMundo, gerarSala, ehSolido, CHAO, podeFalar, regiaoEm } from '../engine/mundo.js';
import { fecharVaos } from './mundo/vaos.js';
import { SALAS } from '../content/interiores.js';
import { MUNDO, REGIOES, REGIAO, MAPAS } from '../content/regioes.js';
import { INICIO } from '../content/vila.js';
import { criarTiles } from './mundo/tiles.js';
import { cenaDeEvolucao } from './cinema.js';
import { criarMarcos } from './mundo/marcos.js';
import { criarConstrucoes } from './mundo/construcoes.js';
import { criarCidade } from './mundo/cidade.js';
import { criarMoveis } from './mundo/moveis.js';
import { arteDaRua } from './mundo/arte-rua.js';
import { festaAgora, J_FESTA, entidadesDeFesta, luzesDeFesta } from './mundo/festas.js';
import { usoDaFesta } from '../content/festas.js';
import { montarRua, buscarRua, entidadesDaRua, daOutraRua } from './rua.js';
import { desenharMundo, entidadesFixas, luzes, abrirArena, casasNaTela } from './mundo/render.js';
import { feixeDoFarol } from './mundo/feixe.js';
import { iniciarMedida } from './medir.js';
import { LUZ, comecarLuz, brilhar, criaturaAcesa } from './mundo/brilho.js';
import { luzesNaAgua, cintilar } from './mundo/agua.js';
import { luzesDosPrismas } from './mundo/pontos.js';
import { atender, usarMovel } from './casas.js';
import { pintarSubida, veuDaSubida } from './subida.js';
import { PW, PH, pose, folhaSentada, folhaPessoa, folhaMontada, desenharPessoa, direcaoDoPasso, quadroAndando, quadroParado, quadroDormindo, TREINADOR_PADRAO, visualTreinador } from './sprites/pessoas.js';
import { criarMoradores, atualizarMoradores, entidadesDosMoradores } from './mundo/moradores.js';
import { conversar } from './conversa.js';
import { iniciarEntrada, lerEntrada, entrada } from './entrada.js';
import { atualizarSelvagens } from './mundo/selvagens.js';
import { forma } from '../engine/criatura.js';
import { desenharCriatura, spriteCriatura, caixaDaForma, ACENDE } from './sprites/criaturas.js';
import { olharParado } from './sprites/andar.js';
import { EFEITOS } from './sprites/efeitos-vivos.js';
import { ESPECIES } from '../content/especies.js';
import { passoViagem, entidadeDoBarco, veuDaViagem, pularViagem } from './viagem.js';
import { DESAFIADORES, TRANCAS, FAGULHAS, regiaoAberta, estaLa } from '../content/desafios.js';
import { calmo } from './batalha/efeitos.js';
import { NATAL, usoDaArvore } from '../content/natal.js';
import { VIAGEM_DO_BONDE, LINHA, mapaDaViagem, passoDoBonde, entidadesDoBonde, noEmbarque } from './mundo/bonde.js';
import { J_NATAL, natalAgora, entidadesDeNatal, luzesDeNatal, neveDeNatal } from './mundo/natal.js';
import { diaReal, novoJogador, horaDoJogo, escuridao } from '../engine/jogador.js';
import { zerarLembrancas } from './mundo/lembrancas.js';
import { passoVoltas, voltou, zerarVoltas } from './mundo/voltas.js';
import { entidadesDosPontos, pontoPerto, rotuloDoPonto, usarPonto } from './mundo/pontos.js';
import { luzesDaExploracao } from './mundo/exploracao.js';
import { passoLugares, assentoDe } from './mundo/lugares.js';
import { passoGaleria, entidadesDaGaleria } from './mundo/galeria.js';
import { TAMANHO as GAL, CORREDORES } from '../content/galeria.js';
import { aplicarObstaculos, livreMontado, soltarMonta, noChaoPerto, passoCaminhos, passoBotoes, montar, desenharMontado } from './mundo/caminhos.js';
import { MONTARIA, A_PE } from '../content/caminhos.js';
import { sabeLevar } from '../engine/caminhos.js';
import { verDaqui } from '../engine/neblina.js';
import { painelDoPoder } from './poder.js';
import { icone } from './icones.js';
import { graduar } from './mundo/cor.js';
import { pontosDeExploracao } from '../engine/exploracao.js';
import { PortaLocal } from './porta.js';
import { O, detectar, passoOnline } from './online.js';
import { doGrupo } from './grupo.js';
import { CONQUISTAS } from '../engine/conquistas.js';
import { HABILIDADES } from '../content/habilidades.js';
import { ELEMENTOS, INICIAIS, tetoDe } from '../content/regras.js';
import { criar } from '../engine/criatura.js';
import { iniciarBatalha, iniciarDesafio, batalhaAtual, pularFala, iniciarTelaDeBatalha, teclaBatalha } from './batalha/fluxo.js';
import { desenharCena, cenaTem3D, ajustarCena, A as cenaA, posicoes, cenario } from './batalha/cena.js';
import { abrirPintura } from './batalha/pintura.js';
import { FX, lancar, impacto, estrelas, VISUAIS, carga, batida } from './batalha/efeitos.js';
import { entrada as entradaDoDesafio } from './batalha/entrada.js';
import { painel } from './batalha/fluxo.js';
import { gravar, ler, apagar } from './gravacao.js';
import { iniciarMenu } from './menu.js';
import { iniciarHud, passoHud, atualizarHud, teclaMundo, avisar } from './hud.js';
import { baloes } from './chat.js';
import { iniciarCasa, camDoEditor, pintarEditor, salaAtual, sairDaVisita, fecharEditor } from './casa.js';
import { abrirPerfil } from './perfil.js';
import { F as FOTO, abrirFoto, vigiarFoto, teclaDaFoto, quadroDaFoto, criaturaDaFoto, pertoDaFoto, poseDaFoto } from './foto.js';
import { montarPersonagem } from './personagem.js';
import { agendarOferta, depoisDaCura } from './tutorial.js';
import { entidadeDoFio } from './comeco.js';
import { moedaNoHud, passoMoeda, zerarMoeda } from './moeda.js';
import { atributos } from '../engine/criatura.js';

const T = MUNDO.tile, LADO = 216, $ = s => document.querySelector(s);   // LADO: o lado menor da vista lógica, em pixels do jogo
const J = {   // estado do jogo em andamento
  modo: 'mundo', tempo: 0, tempoJogo: 0, gravaT: 0, mundo: null, ilha: null, salas: {}, rota: null, troca: null, vw: LADO, vh: 384, vertical: true,   // mundo: onde o lumeiro está agora (a ilha ou uma sala) · ilha: o mapa de fora
  eu: { x: INICIO.x * T, y: INICIO.y * T, dir: 0, andando: false, dist: 0, parou: 0, visual: TREINADOR_PADRAO },
  cam: { x: 0, y: 0 }, regiao: null, faixaT: 0, perto: null,
  selvagens: [], nasceT: 0, carencia: 0, aoEncontrar: null, seg: novoSeguidor(), seguir: true,   // seg: o líder que anda atrás do lumeiro (fase 8)
  // progresso pessoal (no modo online, a cópia oficial fica no servidor)
  jogador: novoJogador(),
};
import { desenharGestos } from './vitrine.js';
import { passoVivo, zerarVivo, barraVivo, climaAqui, sinalDaMissao } from './mundo/vivo.js';
import { chegouNaVaga, tocouVaga, vagaAoAlcance, entidadesDasVagas, minhaLoja, passoTenda, presoNaLoja, verLoja, lojaPerto, desenharBarraca, bichosDaLoja } from './tenda.js';
import { passoAcontecimento, notasDoCanto, desenharAcontecimento } from './mundo/acontecimentos.js';
import { reagir, gestoDaReacao, enfeiteDaReacao } from './mundo/reacao.js';
import { vigiarAusencia, ausente, cochilar, zzz } from './mundo/ausente.js';
import { R as rastros, pisar, passoRastros, zerarRastros, vidaDoMundo, novoSeguidor, passoSeguidor, moitaEm, mediaDeQuadros, modoLeve, passoAqui } from './mundo/rastros.js';
import { nuvens } from './mundo/natureza.js';
import { P as P3, comNitidez } from './tres/base.js';
import { abrir3D, temTres, preparar, desenhar3, naTela, noMundo, medir, esconder, V3D } from './tres/mundo3.js';
import { CAMERA } from '../content/cena.js';
import { C as climaTela, passoClima, desenharClima, zerarClima } from './mundo/clima.js';
import { config } from './online.js';
import { iniciarAudio, passoAudio, tocar, grito, estadoAudio, ajustarVolumes, medirSom } from './audio.js';
import { pisoDe } from '../content/sons.js';
const rng = Math.random;   // modo local; online, os sorteios vêm do servidor
let tela, ctx, tiles, constr, movel;

// O jogo é vertical: com a tela em pé (celular na mão), a vista é alta e os controles ficam embaixo.
// Em tela larga (computador, celular deitado) vale o arranjo em paisagem.
const DENSO = 2;
function ajustarTela() {
  if (/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) return;   // teclado do celular aberto: a altura muda, mas a tela é a mesma
  // zoom da câmera (1.12): no mapa a vista lógica encolhe ou cresce; na batalha vale sempre 1
  const app = $('#app'), w = innerWidth, h = innerHeight, z = $('#bat').hidden ? J.zoom || 1 : 1, lado = Math.round(LADO / z), longo = Math.max(Math.round(288 / z), Math.min(Math.round(520 / z), Math.round(lado * Math.max(w, h) / Math.min(w, h))));
  J.vertical = h > w; app.classList.toggle('vertical', J.vertical);
  J.vw = J.vertical ? lado : longo; J.vh = J.vertical ? longo : lado;
  tela.width = J.vw * DENSO; tela.height = J.vh * DENSO; ctx.setTransform(DENSO, 0, 0, DENSO, 0, 0); ctx.imageSmoothingEnabled = false;   // 1.23: dois pontos de tela por ponto do jogo, para as pessoas caberem com o dobro do detalhe
  // Batalha (1.12), três arranjos. Em pé: a cena em cima e os comandos embaixo (fala, quatro golpes e quatro ações pedem uns 262 px de tela; 232 em tela baixa).
  // Deitado e baixo (celular deitado): a cena à esquerda e os comandos à direita. Computador (tela larga e alta): a cena toma a tela e os comandos viram uma barra embaixo.
  const arranjo = J.vertical ? 'pe' : w >= 860 && h >= 540 ? 'pc' : 'deitado', bat = $('#bat');
  for (const a of ['pe', 'deitado', 'pc']) bat.classList.toggle(a, a === arranjo); bat.classList.toggle('baixa', J.vertical && h < 620); J.arranjo = arranjo;
  // f: o tamanho das letras e dos botões, conforme a tela (no computador cresce com a altura da janela)
  const f = arranjo === 'pc' ? Math.max(1.25, Math.min(1.9, h / 600)) : arranjo === 'pe' ? Math.max(1, Math.min(1.5, w / 430)) : Math.max(0.94, Math.min(1.3, h / 400)); app.style.setProperty('--f', f.toFixed(3));
  app.style.setProperty('--h', (arranjo === 'pc' ? Math.max(1, Math.min(1.8, h / 560)) : 1).toFixed(3)); app.classList.toggle('pc', arranjo === 'pc'); J.altMenu = Math.round(h / (arranjo === 'pc' ? Math.max(1, Math.min(1.8, h / 560)) : 1)); app.style.setProperty('--alt', J.altMenu + 'px'); app.classList.toggle('curto', J.vertical ? h < 800 : arranjo === 'deitado' && h < 500);   // 0.8.8: a altura que os menus têm (o navegador do celular come um pedaço da tela) · --h: o tamanho do HUD e dos menus no computador
  const cena = arranjo === 'pe' ? Math.max(128, Math.min(Math.round(J.vh * 0.78), J.vh - Math.ceil(((h < 620 ? 232 : 262) - (J.umaFila ? 64 : 0)) * f * J.vw / w))) : arranjo === 'pc' ? J.vh - Math.ceil((62 + 130 * f) * J.vh / h) : J.vh;
  if (arranjo === 'pc') { const palco = Math.min(J.vw, 330); ajustarCena(palco, cena, Math.round((J.vw - palco) / 2)); } else ajustarCena(arranjo === 'pe' ? J.vw : J.vw * 0.56, cena);
  app.style.setProperty('--cena', (cena / J.vh * 100).toFixed(2) + '%');   // onde a cena termina e o painel começa
}

// colisão: os pés do lumeiro são uma pilha de 8×5 pixels
const livre = (x, y, quieto) => J.monta ? livreMontado(x, y, quieto) : livreAPe(x, y, quieto);   // 1.20: montado, valem as regras da água e do ar
// a barraca de outra pessoa ocupa o lugar dela; quem já está dentro consegue sair
const naBarraca = (x, y) => { for (const o of O.outros.values()) { if (!o.tenda || o.sala || (o.mapa || 'ilha1') !== J.ilha.id || J.mundo.sala || J.jogador.sala) continue; const d = (a, b) => Math.abs(a - o.x) < 22 && b - o.y > -10 && b - o.y < 14; if (d(x, y) && !d(J.eu.x, J.eu.y)) return true; } return false; };
// 0.24.0: a margem desenhada entra um pouco no tile da água: dá para chegar com o pé até ela
const LIQUIDO = /^(agua|mar|luz)$/, chaoEm = (x, y) => CHAO[J.mundo.chao[Math.floor(y / T) * J.mundo.w + Math.floor(x / T)]], naBeira = (x, y) => !J.mundo.sala && LIQUIDO.test(chaoEm(x, y)) && !ehSolido(J.mundo, Math.floor(x / T), Math.floor((y - 6) / T)) && !LIQUIDO.test(chaoEm(x, y - 6));
export function livreAPe(x, y, quieto) {
  for (const [dx, dy] of [[-4, -4], [3, -4], [-4, 0], [3, 0]]) if (ehSolido(J.mundo, Math.floor((x + dx) / T), Math.floor((y + dy) / T)) && !naBeira(x + dx, y + dy)) return false;
  const r = regiaoEm(J.mundo, Math.floor(x / T), Math.floor(y / T));
  if (r && !regiaoAberta(J.jogador, r.id)) { if (J.faixaT <= 0 && !quieto) { const d = DESAFIADORES.find(q => q.id === TRANCAS[r.id]); faixa('Caminho fechado', d ? `Vença ${d.nome} para passar` : `${r.nome} ainda não abriu`); tocar('nao'); } return false; }
  return !gente(J.mundo).some(n => Math.abs(n.x * T - x) < 10 && Math.abs(n.y * T - y) < 7) && !barraVivo(x, y) && (quieto || !naBarraca(x, y));
}
function faixa(titulo, sub) {
  const f = $('#faixa'); f.textContent = ''; const b = document.createElement('b'); b.textContent = titulo; f.appendChild(b);
  if (sub) { const s = document.createElement('span'); s.textContent = sub; f.appendChild(s); }
  f.hidden = false; J.faixaT = 2.8;
}
// ---------- mapas, salas e portas ----------
// A sala onde o lumeiro está fica na gravação (J.jogador.sala) e quem muda é a Sessao; aqui só se escolhe o que desenhar.
// 1.16: a ilha de fora é a do mapa gravado (J.jogador.mapa). Cada ilha é gerada uma vez e guardada; ao trocar, trocam também os moradores da praça.
// 1.17: na época do Natal a base da árvore não se atravessa e vira um lugar com ação; o mapa do servidor não muda
function arvoreNoMapa(m) {
  if (!m.tapa) fecharVaos(m);   // 0.8.5: só desenho
  const A = NATAL.arvore[m.id], festa = natalAgora() ? null : festaAgora(); if (!A || !(natalAgora() || festa) || m.usos.some(u => u.acao === 'natal' || u.acao === 'festa')) return;   // 1.22: as outras festas usam o mesmo lugar
  for (let y = A.y; y < A.y + A.h; y++) for (let x = A.x; x < A.x + A.w; x++) m.solido[y * m.w + x] = 1; m.usos.push(festa ? usoDaFesta(m.id, festa) : usoDaArvore(m.id));
}
function usarIlha() { const id = MAPAS[J.jogador.mapa] ? J.jogador.mapa : 'ilha1'; if (J.ilha && J.ilha.id === id) return aplicarObstaculos(J.ilha); J.ilha = (J.ilhas ||= {})[id] ||= gerarMundo(id); aplicarObstaculos(J.ilha); arvoreNoMapa(J.ilha); abrirArena(J.ilha); J.moradores = criarMoradores(id); zerarRastros(); J.regiao = null; }
// os outros jogadores só aparecem para quem está na mesma ilha
export const naMesmaIlha = o => (o.mapa || 'ilha1') === (J.ilha ? J.ilha.id : 'ilha1');
// quem divide o lugar comigo: na rua, a mesma ilha; dentro de casa, a mesma sala (a casa de cada um é uma sala só dela)
export const mesmoLugar = o => { const s = salaAtual(); return !o.longe && (o.sala || null) === s && (!!s || naMesmaIlha(o)); };
J.remontar = () => { J.mundo = O.visita ? gerarSala('casa', O.visita.casa) : J.mundo; J.perto = undefined; if (O.visita) J.mundo.usos = []; };
function usarMapa() { J.bonde = null; J.eu.some = false; J.eu.alto = 0; soltarMonta(); usarIlha(); zerarRastros(); const s = J.jogador.sala; J.mundo = O.visita ? (J.remontar(), J.mundo) : s === 'casa' ? (J.salas.casa = gerarSala('casa', J.jogador.casa)) : s === 'rua' ? (J.salas.rua = montarRua()) : s && SALAS[s] ? (J.salas[s] ||= gerarSala(s)) : J.ilha; J.selvagens = []; J.rota = null; J.perto = undefined; }
const dentro = m => (m.sala && !m.rua ? m.sala : null);   // 1.22: a Rua das Casas é uma cena à parte, mas a céu aberto
const naEntrada = m => [m.entrada[0] * T, m.entrada[1] * T], naFrenteDe = sala => { const p = J.ilha.portas.find(q => q.sala === sala); return p ? [p.x * T, p.y * T + 6] : [J.ilha.inicio.x * T, J.ilha.inicio.y * T]; };
// põe o lumeiro no lugar: ao abrir o jogo, trocar de conta, viajar ou perder uma batalha. Sem x e y: a praça, ou a entrada da sala gravada.
J.chegar = (x, y) => {
  usarMapa(); const m = J.mundo, padrao = m.sala ? naEntrada(m) : [J.ilha.inicio.x * T, J.ilha.inicio.y * T];
  [J.eu.x, J.eu.y] = x != null && livre(x, y, true) ? [x, y] : padrao; J.eu.dir = m.sala && x == null ? 3 : 0; J.regiao = null;
};
// 0.8.4: quem volta ao jogo aparece no ponto em que saiu. Se ali não dá mais para ficar em pé (saiu voando, nadando, ou o caminho fechou), no chão mais perto; sem lugar guardado, na praça.
J.voltar = o => {
  J.chegar(); if (!o || O.visita || o.mapa !== J.ilha.id || (o.sala || null) !== (J.jogador.sala || null)) return false;
  const x = o.sala === 'rua' ? (o.lote == null ? null : daOutraRua(o.lote, o.x)) : o.x; if (x == null) return false;
  const p = noChaoPerto(x, o.y, J.mundo.sala ? 2 : 40); if (!p) return false;
  [J.eu.x, J.eu.y] = p; J.eu.dir = o.dir || 0; J.regiao = null; J.carencia = Math.max(J.carencia || 0, 3); return true;   // três segundos de folga: ninguém volta direto para uma batalha
};
J.montar = montar; J.trocarSala = trocarSala;
// sai da casa (se estiver em uma) e aparece no ponto pedido da ilha
J.irPara = async (x, y) => { if (J.jogador.sala) await J.pedir('sairSala', [true]); J.chegar(x, y); };
// a luz que cura também chega na porta do farol: com alguém ferido, o botão vira Curar (empurrar para cima continua entrando)
const FAROL_DE = { ilha1: 'farol', ilha2: 'cristal' }, precisaDeCura = (parte = 1) => J.jogador.time.some(c => c.hp < atributos(c).hp * parte), CURA = { acao: 'curar', rotulo: 'Curar' };
const curaNaPorta = (m, eu) => { if (m.sala || O.visita || !precisaDeCura()) return null; const p = m.portas.find(q => q.id === (FAROL_DE[J.jogador.mapa] || 'farol')); return p && Math.abs(p.x * T - eu.x) < 34 && eu.y > p.y * T - 4 && eu.y < p.y * T + 34 ? CURA : null; };
const portaEm = (eu, raio) => J.mundo.portas.find(p => Math.abs(p.x * T - eu.x) < raio && eu.y > p.y * T + 2 && eu.y < p.y * T + 13) || null;
// Entrar e sair: a porta abre, a tela escurece por 0,3 s e a sala troca. O pedido vai para a Sessao; a troca só acontece com o ok dela.
const ABRE0 = 0.34, SOME = 0.12, ESCURO0 = 0.3, EMBARQUE = 1.7; let ABRE = ABRE0, ESCURO = ESCURO0;   // no Bonde de Luz, o tempo escuro vira a viagem
const paradaDaIlha = () => J.ilha.estruturas.find(e => e.tipo === 'bonde');
// 0.24.0: na parada, a pessoa sobe (ou desce) a escada e passa pela porta do bonde. k: 0 no chão, 1 lá dentro
function naParada(tr, k) { const e = tr.parada, q = noEmbarque(k, e.y + e.h), eu = J.eu, x = (e.x + e.w / 2) * T, y0 = eu.y; eu.x += (x - eu.x) * Math.min(1, k * 4); eu.y = q.y; eu.alto = q.alto; eu.some = q.some; eu.dist += Math.abs(q.y - y0) * 1.3; eu.andando = true; eu.vira = null; }
async function trocarSala(sala, pedido = null) {
  if (J.troca || J.modo !== 'mundo') return; if (!sala && O.visita) return sairDaVisita(); const de = J.jogador.sala;
  J.modo = 'troca'; J.rota = null; J.eu.andando = false; const tr = J.troca = { t: 0, porta: sala || de, ok: false, feita: false }, noBonde = (sala === 'rua' && !de) || (de === 'rua' && !sala); ESCURO = ESCURO0; ABRE = ABRE0;
  const r = await J.pedir(...(pedido || [sala ? 'entrarSala' : 'sairSala', sala ? [sala] : []]));
  if (!r.ok) { J.troca = null; J.modo = 'mundo'; J.eu.y += sala ? 3 : -4; faixa('Porta fechada', r.motivo); return; }
  if (r.sala === 'rua') await Promise.race([buscarRua(), new Promise(f => setTimeout(f, 900))]);   // 1.22: as casas dos amigos, antes de a rua aparecer
  if (noBonde) { tr.bonde = { volta: !sala }; ESCURO = calmo() ? ESCURO0 : VIAGEM_DO_BONDE; if (sala) { ABRE = EMBARQUE; tr.parada = paradaDaIlha(); tr.x0 = J.eu.x; } if (!calmo()) tocar('bonde', { fixo: true }); }
  tr.ok = true; tocar('porta'); tr.aplicar = () => { usarMapa(); const m = J.mundo, casa = m.rua && de === 'casa' ? m.portas[0] : null, veio = (SALAS[de] || {}).galeria || 0, volta = veio && m.sala === 'laboratorio' ? [2.5, 3.6] : veio > (m.galeria || 9) ? GAL.volta : null; [J.eu.x, J.eu.y] = volta ? volta.map(q => q * T) : casa ? [casa.x * T, casa.y * T + 6] : m.sala ? naEntrada(m) : naFrenteDe(de); J.eu.dir = m.sala && !casa && !volta ? 3 : 0; const cid = REGIAO[J.ilha.cidade].nome; const avisa = () => faixa(m.sala ? m.nome : cid, m.galeria ? CORREDORES[m.sala].dica : m.sala ? cid : 'Zona segura'); if (ESCURO > 1) { tr.chegou = avisa; $('#app').classList.add('nobonde'); tr.destino = J.mundo; J.mundo = mapaDaViagem(J.ilha.id); J.bonde = tr.bonde; } else avisa(); if (J.aoMudar) J.aoMudar(); };
}
function passoTroca(dt) {
  const tr = J.troca; if (!tr) return; tr.t += dt; if (tr.parada && tr.ok && !tr.feita) { J.eu.dir = 3; naParada(tr, Math.min(1, tr.t / ABRE)); } else if (tr.ok && !tr.feita && !J.jogador.sala === false && !J.mundo.sala && tr.t > 0.1) { J.eu.andando = true; J.eu.dir = 3; J.eu.vira = null; J.eu.y -= dt * 34; J.eu.dist += dt * 60; }   // entra andando pela porta aberta
  if (!tr.feita) { if (tr.t >= ABRE + SOME) { if (tr.ok) { tr.feita = true; J.eu.andando = false; J.eu.alto = 0; J.eu.some = false; tr.t = ABRE + SOME; tr.aplicar(); } else tr.t = ABRE + SOME; } }
  else {
    if (tr.destino && tr.t >= ABRE + SOME + ESCURO) { J.mundo = tr.destino; tr.destino = null; J.bonde = null; if (tr.bonde.volta) { tr.parada = paradaDaIlha(); tr.desce = 0; J.eu.dir = 0; naParada(tr, 1); } }
    if (tr.desce != null) { tr.desce += dt; J.eu.dir = 0; naParada(tr, Math.max(0, 1 - tr.desce / (EMBARQUE * 0.85))); if (tr.desce < EMBARQUE * 0.85) return; J.eu.alto = 0; J.eu.some = false; J.eu.andando = false; J.eu.parou = J.tempo; }
    if (tr.t >= ABRE + SOME + ESCURO + SOME) { J.troca = null; J.modo = 'mundo'; $('#app').classList.remove('nobonde'); if (tr.chegou) tr.chegou(); }
  }
}
const pularBonde = () => { const tr = J.troca; if (tr && tr.bonde && tr.feita && tr.t < ABRE + SOME + ESCURO - 0.25 && tr.t > ABRE + SOME + 0.4) tr.t = ABRE + SOME + ESCURO - 0.25; };
const veu = tr => tr.t < ABRE ? 0 : tr.t < ABRE + SOME ? (tr.t - ABRE) / SOME : tr.t < ABRE + SOME + ESCURO ? 1 : Math.max(0, 1 - (tr.t - ABRE - SOME - ESCURO) / SOME);

// ---------- tocar para andar ----------
// Tocar num morador, num móvel que faz algo ou numa porta: de perto, age; de longe, o lumeiro anda até o ponto de conversa e age ao chegar.
const meio = (tx, ty) => [tx * T + 8, ty * T + 10];
const gente = m => m.npcs.filter(n => estaLa(n, J.jogador));   // o Guardião só aparece para quem venceu os mestres da ilha
const naRua = () => J.mundo.sala ? [] : J.moradores.filter(q => !q.fora);   // moradores que estão na praça agora
function caminho(de, alvos) {   // busca em largura nos tiles, numa janela em volta do lumeiro
  const m = J.mundo, [sx, sy] = de, R = 30, lado = R * 2 + 1, ant = new Int32Array(lado * lado).fill(-1), k = (x, y) => (y - sy + R) * lado + x - sx + R, fila = [[sx, sy]]; ant[k(sx, sy)] = -2;
  const passa = (x, y) => !ehSolido(m, x, y) && !gente(m).some(n => Math.floor(n.x) === x && Math.floor(n.y - 0.01) === y) && (r => !r || regiaoAberta(J.jogador, r.id))(regiaoEm(m, x, y));
  for (let i = 0; i < fila.length; i++) {
    const [x, y] = fila[i];
    if (alvos.some(a => a[0] === x && a[1] === y)) { const out = []; for (let c = k(x, y); ant[c] !== -2; c = ant[c]) out.unshift(meio(c % lado + sx - R, Math.floor(c / lado) + sy - R)); return out; }
    for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const nx = x + a, ny = y + b; if (Math.abs(nx - sx) > R || Math.abs(ny - sy) > R || ant[k(nx, ny)] !== -1 || !passa(nx, ny)) continue; ant[k(nx, ny)] = k(x, y); fila.push([nx, ny]); }
  }
  return null;
}
function irAte(alvo) {
  const eu = J.eu, de = [Math.floor(eu.x / T), Math.floor((eu.y - 2) / T)]; let alvos, fim = null, dir = 3;
  if (alvo.conversa) { const x = Math.floor(alvo.x), y = Math.floor(alvo.y); alvos = [alvo.conversa, [x - 1, y], [x + 1, y], [x, y - 1]]; dir = null; }   // o lado mais perto
  else if (alvo.saida) { alvos = [alvo.saida]; dir = 0; }   // a soleira: pisar nela já sai
  else if (alvo.acao && alvo.alvo) { alvos = [[alvo.x, alvo.y]]; dir = alvo.alvo[1] < alvo.y ? 3 : alvo.alvo[0] < alvo.x ? 1 : alvo.alvo[0] > alvo.x ? 2 : 0; }
  else if (alvo.sala && !alvo.papel) { alvos = [[Math.floor(alvo.x - 0.01), alvo.y]]; fim = [alvo.x * T, alvo.y * T + 6]; }
  else { const x = Math.floor(alvo.x), y = Math.floor(alvo.y - 0.01); alvos = [[x, y + 1], [x - 1, y], [x + 1, y], [x, y - 1]]; dir = null; }
  const pts = caminho(de, alvos); if (!pts) return faixa('Sem caminho', 'Chegue mais perto');
  if (fim) pts.push(fim);
  J.rota = { pts: [meio(...de), ...pts], alvo, dir, parado: 0 };
}
J.irAte = irAte;
function chegou(rota) {
  const a = rota.alvo, eu = J.eu; eu.andando = false;
  if (rota.dir != null) eu.dir = rota.dir; else { const dx = a.x * T - eu.x, dy = a.y * T - eu.y; eu.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
  if (a.saida) return;
  if (a.sala && !a.papel) return trocarSala(a.sala);
  J.perto = a; agir();
}
function tocarNaTela(cx, cy) {
  if (O.portao || J.modo !== 'mundo') return;
  const r = tela.getBoundingClientRect(), { x, y } = J.noMundo((cx - r.left) / r.width * J.vw, (cy - r.top) / r.height * J.vh), m = J.mundo, K = em3D() ? 1.34 : 1;   // K: no 2.5D, tocar na cabeça de alguém cai num ponto do chão mais atrás
  const alvo = [...gente(m), ...naRua()].find(n => Math.abs(x - n.x * T) < 12 && y > n.y * T - 32 * K && y < n.y * T + 6)
    || m.usos.find(u => { const [ax, ay, aw = 1, ah = 1] = u.alvo; return x >= ax * T - 2 && x < (ax + aw) * T + 2 && y >= (ay - K) * T && y < (ay + ah) * T + 2; })
    || m.portas.find(p => Math.abs(x - p.x * T) < 11 && y > p.y * T - 24 * K && y < p.y * T + 6)
    || [...O.outros.values()].filter(o => J.tempo - o.visto < 12 && mesmoLugar(o)).map(o => ({ pessoa: true, x: o.x / T, y: o.y / T, id: o.id, alto: !o.monta ? 33 : o.monta.modo === 'voar' ? 62 : 40 })).find(o => Math.abs(x - o.x * T) < 15 && y > o.y * T - (o.alto + 16) * K && y < o.y * T + 5)   // 1.19: tocar numa pessoa, na cabeça ou no nome dela abre o perfil (com + Amigo)
    || (m.sala && Math.abs(x - (m.saida[0] + 0.5) * T) < 12 && y > m.saida[1] * T - 6 ? { saida: m.saida } : null);
  if (tocouVaga(x, y)) return;
  if (!alvo) return; if (alvo.pessoa && (O.outros.get(alvo.id) || {}).tenda && !J.monta && !J.tenda) { const o = O.outros.get(alvo.id); return Math.hypot(o.x - J.eu.x, o.y - J.eu.y) < 60 ? verLoja(alvo.id) : irAte({ loja: alvo.id, x: o.x / T, y: o.y / T, conversa: [Math.floor(o.x / T), Math.floor(o.y / T) + 2] }); }
  if (alvo.pessoa) return abrirPerfil(alvo.id); if (J.monta || J.tenda) return;
  if (J.perto === alvo && !(alvo.sala && !alvo.papel)) return agir();
  irAte(alvo);
}
function atualizarMundo(dt) {
  const e = lerEntrada(), eu = J.eu, v = (J.monta ? MONTARIA[J.monta.modo].vel : A_PE.vel * (0.5 + 0.5 * (eu.embalo = eu.andando ? Math.min(1, (eu.embalo || 0) + dt / A_PE.embalo) : 0)) * passoAqui(J.mundo, eu.x, eu.y)) * dt, m = J.mundo; let mx = e.x, my = e.y;
  if (J.rota) {   // andando sozinho até onde o jogador tocou; mexer no controle cancela
    if (mx || my) J.rota = null;
    else {
      const rota = J.rota, [px, py] = rota.pts[0], dx = px - eu.x, dy = py - eu.y, d = Math.hypot(dx, dy);
      if (d <= v + 0.01) { eu.x = px; eu.y = py; rota.pts.shift(); if (!rota.pts.length) { J.rota = null; return chegou(rota); } } else { mx = dx / d; my = dy / d; }
    }
  }
  if (J.tenda && (mx || my)) { mx = my = 0; J.rota = null; presoNaLoja(); }
  if (eu.andando && !(mx || my)) eu.parou = J.tempo;
  eu.andando = !!(mx || my); if (J.sentado && (eu.andando || J.monta || dentro(J.mundo) || Math.hypot(eu.x - J.sentado.x, eu.y - J.sentado.y) > 2)) J.sentado = null;
  if (eu.andando) {
    const nx = eu.x + mx * v, ny = eu.y + my * v, x0 = eu.x, y0 = eu.y;
    if (livre(nx, eu.y)) eu.x = nx;
    if (livre(eu.x, ny)) eu.y = ny;
    eu.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 1 : 2) : (my < 0 ? 3 : 0); eu.vira = direcaoDoPasso(mx, my, eu.dir); eu.virou = eu.dir;
    eu.dist += Math.hypot(eu.x - x0, eu.y - y0);
    if (Math.abs(eu.dist - (eu.pisada || 0)) > 22) { eu.pisada = eu.dist; if (!J.monta) tocar('passo_' + pisoDe(m.galeria ? 'laje' : J.regiao && J.regiao.chao, m.galeria ? null : dentro(m)), { vol: 0.6 }); }   // um passo a cada 22 pixels andados   // o quadro da caminhada avança pela distância andada, não pelo tempo
    if (J.rota && Math.hypot(eu.x - x0, eu.y - y0) < v * 0.2 && (J.rota.parado += dt) > 0.4) J.rota = null;   // travou em alguma coisa: desiste
  }
  // portas: na rua, empurrar para cima em frente à porta entra; na sala, pisar na soleira sai
  if (m.sala && Math.floor(eu.x / T) === m.saida[0] && eu.y > m.saida[1] * T + 6) return trocarSala(null);
  if ((!dentro(m) || m.galeria) && !J.monta && e.y < -0.35 && portaEm(eu, 7)) return trocarSala(portaEm(eu, 7).sala);
  const r = regiaoEm(J.mundo, Math.floor(eu.x / T), Math.floor(eu.y / T));
  if (O.visita) J.regiao = r; else if (r && r !== J.regiao) { J.regiao = r; J.selvagens = J.selvagens.filter(s => s.reg === r); J.pedir('entrarRegiao', [r.id]).then(q => { J.vivoJa = J.selvagensJa = true; if (q.nova && J.aoMudar) J.aoMudar(); }); }
  if (J.faixaT > 0 && (J.faixaT -= dt) <= 0) $('#faixa').hidden = true;
  // o que está ao alcance: um morador (em volta dele ou na frente do balcão), um móvel que faz algo, uma porta ou um ponto do mapa
  const dist = (x, y) => Math.hypot(x - eu.x, y - eu.y);
  const maisPerto = (g, l) => !g || !l ? g || l : dist(l.x * T, l.y * T + 14) < dist(g.x * T, g.y * T) ? l : g;   // morador e loja lado a lado: vale quem está mais perto
  const perto = J.monta || J.tenda ? null : maisPerto(gente(m).find(n => podeFalar(n, eu.x, eu.y)) || naRua().find(q => dist(q.px, q.py) < 24), lojaPerto(eu))
    || vagaAoAlcance(eu) || m.usos.find(u => dist(...meio(u.x, u.y)) < 13) || curaNaPorta(m, eu) || portaEm(eu, 13) || pontoPerto(m, eu);
  if (perto !== J.perto) { J.perto = perto; const b = $('#acao'); b.hidden = !perto; if (perto) b.textContent = perto.rotulo || (perto.papel ? 'Falar' : perto.sala ? (perto.nome === 'Sua casa' ? 'Minha casa' : perto.nome || 'Entrar') : perto.tipo ? rotuloDoPonto(perto) : 'Falar'); }
  J.tempoJogo += dt; if ((J.gravaT += dt) > 10) { J.gravaT = 0; gravar(J); }
  if (!m.sala) atualizarMoradores(J.moradores, J.ilha, dt, (J.hora ?? horaDoJogo()) * 24, eu, J.falando, null, voltou);
  passoVoltas();
  if (J.tempo - (J.andouT || 0) > 0.4) { J.andouT = J.tempo; if (J.ses.online) { if (!J.mundo.sala) verDaqui(J.jogador, J.mundo, eu.x / T, eu.y / T); } else J.ses.chamar('andar', [eu.x, eu.y]); }   // a distância andada, para o perfil (no online o servidor mede sozinho)
  passoLugares(dt); passoCaminhos(); passoBotoes(); passoTenda(); passoVivo(dt); if (J.tremor > 0) J.tremor -= dt;
  const tocou = atualizarSelvagens(J, dt, rng);
  if (J.carencia > 0) J.carencia -= dt; else if (tocou && J.aoEncontrar) { if (J.jogador.time.some(m => m.hp > 0)) J.aoEncontrar(tocou); else { J.carencia = 3; faixa('Sem criatura', J.jogador.time.length ? 'Volte à luz que cura ou use um Reanimador' : 'Fale com a Anselma, no farol'); } }
}
// ---------- mundo vivo na tela (fase 8) ----------
// o líder do time anda atrás do lumeiro (dá para desligar em Opções); desmaiado, ele descansa na pilha
const liderAtual = () => { if (FOTO.on) return criaturaDaFoto(); const m = J.seguir && !J.monta && J.jogador.time[0]; return m && m.hp > 0 ? m : null; };
function passoVida(dt) {
  const m = J.mundo, eu = J.eu, cl = climaAqui(); passoClima(dt, cl); passoAcontecimento(dt);
  const vaiEm = (x, y) => livre(x, y, true); if (FOTO.on) { /* na foto a criatura fica onde foi posta */ } else if (liderAtual()) passoSeguidor(J.seg, eu, dt, vaiEm, liderAtual().pers, ausente()); else J.seg.trilha.length = 0;
  for (const o of O.outros.values()) if (o.lider) passoSeguidor(o.seg ||= novoSeguidor(), o, dt, vaiEm, null, o.aw);
  if (dentro(m)) { J.seg.faz = J.seg.vai = null; return; }
  { const outros = [], cena = { m, regiao: J.regiao && J.regiao.id, noite: escuridao(J.hora ?? horaDoJogo()) > 0.5, podeIr: vaiEm, outros };   // 0.26.0: o companheiro repara no lugar
    if (liderAtual()) outros.push(J.seg); for (const o of O.outros.values()) if (o.lider && o.seg && J.seguir && !o.monta && mesmoLugar(o) && Math.hypot(o.x - eu.x, o.y - eu.y) < 320) outros.push(o.seg);
    if (liderAtual()) reagir(J.seg, liderAtual(), cena, J.tempo); for (const o of O.outros.values()) if (o.lider && outros.includes(o.seg)) reagir(o.seg, o.lider, cena, J.tempo); }
  if (!J.monta) pisar(m, eu, J.tempo); if (liderAtual()) pisar(m, J.seg, J.tempo);
  for (const s of J.selvagens) pisar(m, s, J.tempo);
  for (const o of O.outros.values()) if (!o.sala && !o.monta && naMesmaIlha(o)) { pisar(m, o, J.tempo); if (o.lider && J.seguir) pisar(m, o.seg, J.tempo); }
  passoRastros(J.tempo, climaTela.forca > 0.5 ? climaTela.tipo : 'limpo');
}
// o líder atrás de alguém: sombra, um pulinho quando anda e o desenho pela metade do tamanho
// 1.13: o que o líder faz quando o lumeiro para (só o desenho muda: a posição de verdade continua atrás do dono). Cada personalidade tem o seu jeito.
function gestoDoLider(s, dono) {
  if (FOTO.on) return { x: s.x, y: s.y, pulo: poseDaFoto() === 'pulo' ? 6 : 0, face: s.face, anda: false, dir: s.vira ?? 0, feliz: false };
  const m = J.jogador.time[0], P = m && m.pers, parado = dono.andando ? 0 : J.tempo - (dono.parou || 0), t = J.tempo, g = { x: s.x, y: s.y, pulo: 0, face: s.face, anda: s.anda, dir: s.vira ?? 0, feliz: !!(J.afago && t - J.afago.t < 1.8) };
  if (g.feliz) g.pulo = Math.abs(Math.sin((t - J.afago.t) * 7)) * 5;   // acabou de receber carinho, petisco ou brincadeira
  if (parado > 2.5 && !s.anda && P) {   // 0.20.0: passear é com o passoSeguidor; aqui ficam os trejeitos de quando ele para
    if (P === 'leal' || P === 'brincalhao' || P === 'agitado') g.pulo = Math.max(g.pulo, t % 3 < 0.4 ? Math.sin(t % 3 / 0.4 * Math.PI) * 4 : 0);   // um pulinho de vez em quando
    else if (P === 'teimoso') g.costas = dono.x < s.x ? 7 : 6;   // vira de costas
  }
  if (g.costas) g.dir = g.costas; return g;
}
const olharSelvagem = s => olharParado(s.vira ?? (s.face < 0 ? 4 : 5), J.tempo - (s.andouEm ?? -9));
function seguidor(ents, andantes, bicho, s, dono) {
  const meu = dono === J.eu, g = meu ? gestoDoLider(s, dono) : { x: s.x, y: s.y, pulo: 0, face: s.face, anda: s.anda, dir: s.vira ?? 0 }; if (s.anda || (meu && FOTO.on)) s.andouEm = J.tempo; else if (g.dir != null) g.dir = olharParado(g.dir, J.tempo - (s.andouEm ?? -9));
  const faz = s.faz && !s.anda && !g.feliz ? s.faz : null; if (faz) { const r = gestoDaReacao(s, J.tempo); g.x += r.dx; g.pulo = r.pulo; if (faz === 'bebe' || faz === 'brinca') g.dir = s.vira ?? g.dir; }   // 0.26.0
  if (Math.hypot(g.x - dono.x, g.y - dono.y) < 5) return;   // acabou de chegar: ainda está junto do dono
  const pinta = (c, x, y, vivo = false) => desenharCriatura(c, bicho, x, y - Math.round(g.pulo), faz === 'dorme' ? 0 : J.tempo, 0.5, g.face, g.anda ? s.dist + J.tempo * (meu && !s.anda ? 14 : 0) : null, g.dir, vivo);   // 1.16: andando, usa os quadros de caminhada; só os desenhos de lado se espelham
  ents.push({ y: g.y - 0.01, desenha: (c, ox, oy) => { c.fillStyle = 'rgba(20,10,40,.22)'; c.fillRect(Math.round(g.x + ox) - 5, Math.round(g.y + oy) - 1, 10, 2); pinta(c, g.x + ox, g.y + oy, true); if (faz) enfeiteDaReacao(c, s, bicho, g.x + ox, g.y + oy, caixaDaForma(bicho.sp, bicho.est || 0).h * 0.5, J.tempo); if (g.feliz) c.drawImage(icone('coracao', '#e2553d'), Math.round(g.x + ox) - 4, Math.round(g.y + oy) - 30 - Math.round((J.tempo - J.afago.t) * 5), 8, 8); } });
  andantes.push({ x: g.x, y: g.y, pinta });
}
// a diagonal vale enquanto ninguém mudou a direção por fora (conversa, porta, chegada)
ACENDE.fn = criaturaAcesa;
const viradoPara = q => q.vira != null && q.virou === q.dir ? q.vira : q.dir;
const noBanco = (c, visual, b, ox, oy, t, dorme) => {   // 0.16.0: sentado · 0.24.0: na altura do assento; de costas no banquinho, as pernas ficam para lá dele
  let q = quadroParado(t, 0, false); const x = Math.round(b.ax + ox), y = Math.round(b.pe + oy) - (b.sobe || 0), corta = (b.corta || 0) * 2; if (dorme) q = quadroDormindo(t);
  c.drawImage(pose(folhaSentada(visualTreinador(visual)), q, b.dir), q * PW, b.dir * PH, PW, PH - corta, x - PW / 4, y - PH / 2 + 2, PW / 2, (PH - corta) / 2);
};
// 2.5D: quanto a câmera se aproxima agora, em volta do zoom escolhido em Opções. Devagar e só nos momentos que pedem; com "menos movimento", fica parada
let andaHa = 0;
function pertoAgora(m, dt) {
  const Z = CAMERA.jogo; if (FOTO.on) return pertoDaFoto() * (dentro(m) ? Z.sala : 1); if (calmo()) return 1; if (J.eu.andando) andaHa += dt; else andaHa = 0; if (J.viagem) return Z.viagem; if (J.bonde) return Z.bonde; if (J.modo === 'conversa' && J.falando) return Z.conversa; if (J.troca && !J.troca.feita) return Z.porta; if (dentro(m)) return Z.sala; if (J.tremor > 0) return Z.chefe;
  if (J.monta) return J.monta.modo === 'voar' ? Z.voando : Z.montado; return andaHa > 1.2 && J.regiao && J.regiao.niveis ? Z.correndo : Z.normal;
}
const em3D = () => temTres() && !J.so2D && J.modo !== 'editar';
const camDoBonde = () => { const p = passoDoBonde(J.mundo, J.troca.t - ABRE - SOME, J.bonde.volta); return { x: Math.round(p.x - J.vw / 2), y: Math.round(p.y - J.vh * 0.5) }; };
let antesDoQuadro = 0;
// 0.33.0: ao subir ao mirante, a pessoa é desenhada onde a cena manda; a posição de verdade volta logo depois
function desenhar(camFixa) {
  const s = J.subida, eu = J.eu; if (!s) return pintar(camFixa); if (em3D() && pintarSubida(ctx, J.vw, J.vh)) return; if (!s.eu) { pintar(camFixa); return veuDaSubida(ctx, J.vw, J.vh); }
  const q = { x: eu.x, y: eu.y, alto: eu.alto, dir: eu.dir, vira: eu.vira, andando: eu.andando, dist: eu.dist }; Object.assign(eu, { x: s.eu.x, y: s.eu.y, alto: s.eu.alto, dir: s.eu.dir, vira: null, andando: s.eu.anda, dist: s.dist }); try { pintar(camFixa); } finally { Object.assign(eu, q); } veuDaSubida(ctx, J.vw, J.vh);
}
function pintar(camFixa) {
  const eu = J.eu, vw = J.vw, VH = J.vh, m = J.mundo, W = m.w * T, H = m.h * T, tr = J.troca;
  // em pé, o lumeiro fica um pouco acima do meio: os controles cobrem a parte de baixo. Sala menor que a tela fica parada, centrada na parte livre.
  J.cam.x = W <= vw ? (W - vw) / 2 : Math.max(0, Math.min(W - vw, eu.x - vw / 2));
  J.cam.y = H <= VH ? Math.min(-24, H / 2 - VH * (J.vertical ? 0.5 : 0.4)) : Math.max(0, Math.min(H + (m.marSul || 0) * T - VH, eu.y - VH * (J.vertical ? 0.46 : 0.55)));   // marSul: a tela mostra mar aberto além da borda sul
  if (FOTO.on) { J.cam.x += FOTO.dx; J.cam.y += FOTO.dy; }
  if (camFixa) Object.assign(J.cam, camFixa, J.viagem ? { x: Math.max(0, Math.min(W - vw, camFixa.x)), y: Math.max(0, Math.min(H + (m.marSul || 0) * T - VH, camFixa.y)) } : {});
  else if (J.tremor > 0 && !m.sala) { const f = Math.min(1, J.tremor) * 3; J.cam.x += Math.round(Math.sin(J.tempo * 61) * f); J.cam.y += Math.round(Math.cos(J.tempo * 47) * f); }   // um boss apareceu: o chão treme
  const tres = em3D(), hora = J.hora ?? horaDoJogo(), camReal = { ...J.cam }; let vis = null; tela.classList.toggle('vidro', tres); esconder(!tres);
  if (tres) {   // o motor vê um pouco mais longe que o desenho simples: quem recorta pela câmera usa esta vista maior
    const dt = Math.min(0.1, Math.max(0, J.tempo - antesDoQuadro)); antesDoQuadro = J.tempo; vis = preparar({ m, S: { constr, movel }, tiles, alvo: { x: J.cam.x + vw / 2, y: J.cam.y + VH * (camFixa ? 0.5 : W <= vw && H <= VH ? 0.52 : J.vertical ? 0.46 : 0.55) }, perto: pertoAgora(m, dt), vw, vh: VH, dt, calmo: calmo() });
    J.cam.x = vis[0] * T; J.cam.y = vis[1] * T; J.vw = (vis[2] - vis[0]) * T; J.vh = (vis[3] - vis[1]) * T; ctx.clearRect(0, 0, vw, VH);
  } else if (m.sala) { ctx.fillStyle = '#140d1f'; ctx.fillRect(0, 0, vw, VH); }
  const dormindo = ausente() && !eu.andando && !FOTO.on, passo = FOTO.on ? quadroDaFoto(J.tempo) : eu.andando ? quadroAndando(eu.dist) : dormindo ? quadroDormindo(J.tempo) : quadroParado(J.tempo, 0, J.tempo - eu.parou > 1.5), folha = folhaPessoa(visualTreinador(eu.visual));
  const S = { constr, movel }, semTime = !J.jogador.time.length && !J.jogador.armazem.length, ferido = !m.sala && !O.visita && precisaDeCura(0.5);
  const ents = entidadesFixas(m, S, J.tempo, { semBarco: !!J.viagem, jogador: O.visita || J.jogador, aberta: tr && !dentro(m) && (tr.desce != null || (tr.feita ? tr.t < ABRE + SOME + ESCURO + SOME : true)) ? (m.portas.find(p => p.sala === tr.porta) || {}).id : null, marca: (semTime || ferido) && !m.sala ? FAROL_DE[J.jogador.mapa] || 'farol' : null, eu, falando: J.falando, leve: J.leve, hora: J.hora ?? horaDoJogo(), vista: vis ? [vis[0] - 5, vis[1] - 2, vis[2] + 5, vis[3] + 9] : [J.cam.x / T - 8, J.cam.y / T - 3, (J.cam.x + vw) / T + 8, (J.cam.y + VH) / T + 13] }).concat(entidadesDosPontos(m, J.tempo), entidadesDeNatal(m, constr, J.tempo, (J.jogador.natal || {}).dia !== diaReal()), entidadesDeFesta(m, J.tempo, ((J.jogador.festas || {})[festaAgora()] || {}).dia !== diaReal()), entidadesDaRua(m, J.tempo), entidadeDoFio(), m.sala ? [] : entidadesDosMoradores(J.moradores, J.tempo, semTime && m.id === 'ilha1' ? null : sinalDaMissao));
  if (m.galeria) ents.push(...entidadesDaGaleria(J.tempo));
  const andantes = J.monta || J.viagem || J.bonde || O.portao === 'lobby' ? [] : [{ x: eu.x, y: eu.y, pinta: (c, x, y) => desenharPessoa(c, folha, x, y, viradoPara(eu), passo) }], naEspera = O.portao === 'lobby', lider = J.viagem || J.bonde || (tr && tr.parada && (eu.alto || eu.some)) || naEspera ? null : liderAtual();   // naEspera: na tela inicial o lumeiro já aparece grande na frente; quem deixa rastro e aparece refletido na água
  const alto = M => !M ? 33 : M.modo === 'voar' ? 62 : 40;   // onde ficam o nome e o balão de quem está montado
  if (J.viagem) ents.push(...entidadeDoBarco(J.tempo)); else if (J.bonde) ents.push(...entidadesDoBonde(m, folha, quadroParado(J.tempo, 0), J.tempo, calmo())); else if (!naEspera && !eu.some) ents.push({ alto: tres ? eu.alto || 0 : 0, y: eu.y + (J.monta && J.monta.modo === 'voar' ? 600 : 0), pe: J.sentado ? J.sentado.pe : eu.y, desenha: (c, ox, oy) => { if (!tres) oy -= eu.alto || 0; if (J.monta) desenharMontado(c, folhaMontada(visualTreinador(eu.visual)), eu.x + ox, eu.y + oy, viradoPara(eu), J.monta, J.tempo, eu.visual.manto); else if (J.sentado) noBanco(c, eu.visual, J.sentado, ox, oy, J.tempo, dormindo); else desenharPessoa(c, folha, eu.x + ox, eu.y + oy, viradoPara(eu), passo); if (J.tenda) desenharBarraca(c, eu.x + ox, eu.y + oy, J.tenda, J.tempo); const topo = J.tenda ? 62 : alto(J.monta); if (dormindo) zzz(c, eu.x + ox + (J.tenda ? 9 : 0), eu.y + oy - (J.tenda ? 52 : topo), J.tempo); eu.tela = { x: eu.x + ox, y: eu.y + oy - topo, t: J.tempo }; } });   // tela: onde fica o balão do chat
  if (lider && !J.tenda) seguidor(ents, andantes, lider, J.seg, eu); if (J.tenda) ents.push(...bichosDaLoja(J.tenda, eu.x, eu.y, J.tempo)); ents.push(...entidadesDasVagas(J.tempo));
  for (const o of O.outros.values()) if (J.tempo - o.visto < 12 && mesmoLugar(o)) ents.push({ y: o.y + (o.monta && o.monta.modo === 'voar' ? 600 : 0), pe: o.sen && assentoDe(m, o) ? assentoDe(m, o).pe : o.y, desenha: (c, ox, oy) => {   // outros jogadores do mundo
    const d = Math.hypot(o.x - (o.px ?? o.x), o.y - (o.py ?? o.y)); o.dist = (o.dist || 0) + d; if (d > 0.02) { o.vira = direcaoDoPasso(o.x - (o.px ?? o.x), o.y - (o.py ?? o.y), o.dir); o.virou = o.dir; } o.px = o.x; o.py = o.y;   // também anda pelo que se deslocou
    o.quadro = d > 0.02 ? quadroAndando(o.dist) : o.aw ? quadroDormindo(J.tempo + o.x) : quadroParado(J.tempo, o.x);
    if (o.monta) desenharMontado(c, folhaMontada(visualTreinador(o.aparencia)), o.x + ox, o.y + oy, viradoPara(o), o.monta, J.tempo, o.aparencia && o.aparencia.manto); else if (o.sen && assentoDe(m, o)) noBanco(c, o.aparencia, assentoDe(m, o), ox, oy, J.tempo + o.x, o.aw); else desenharPessoa(c, folhaPessoa(visualTreinador(o.aparencia)), o.x + ox, o.y + oy, viradoPara(o), o.quadro);
    if (o.tenda) desenharBarraca(c, o.x + ox, o.y + oy, o.tenda, J.tempo + o.x); const topo = o.tenda ? 62 : alto(o.monta); if (o.aw) zzz(c, o.x + ox + (o.tenda ? 9 : 0), o.y + oy - (o.tenda ? 52 : topo), J.tempo + o.x); o.tela = { x: o.x + ox, y: o.y + oy - topo, t: J.tempo };   // o nome vai numa etiqueta por cima do canvas (letra nítida em qualquer tela): ver etiquetas()
  } });
  for (const o of O.outros.values()) if (J.tempo - o.visto < 12 && mesmoLugar(o)) {
    if (!o.monta) andantes.push({ x: o.x, y: o.y, pinta: (c, x, y) => desenharPessoa(c, folhaPessoa(visualTreinador(o.aparencia)), x, y, viradoPara(o), o.quadro) });
    if (o.tenda) ents.push(...bichosDaLoja(o.tenda, o.x, o.y, J.tempo + o.x)); else if (o.lider && o.seg && J.seguir && !o.monta) seguidor(ents, andantes, o.lider, o.seg, o);
  }
  notasDoCanto(ents);
  for (const s of J.selvagens) andantes.push({ x: s.x, y: s.y, pinta: (c, x, y) => desenharCriatura(c, s.m, x, y, s.dorme ? 0 : J.tempo + s.x, 0.5, s.face, J.tempo - (s.andouEm ?? -9) < 0.15 ? s.dist : null, olharSelvagem(s), false) });
  for (const s of J.selvagens) ents.push({ y: s.y, desenha: (c, ox, oy) => {
    c.fillStyle = 'rgba(20,10,40,.25)'; c.fillRect(Math.round(s.x + ox) - 7, Math.round(s.y + oy) - 2, 14, 3);
    const andou = Math.hypot(s.x - (s.ux ?? s.x), s.y - (s.uy ?? s.y)); s.ux = s.x; s.uy = s.y; s.passos = (s.passos || 0) + andou;   // 1.14: andando, a selvagem vai aos pulinhos
    const sobe = s.pulo > 0 ? Math.round(Math.sin(Math.min(1, s.pulo / 0.45) * Math.PI) * 5) : s.come > 0 ? -(Math.floor(J.tempo * 6) % 2) : andou > 0.01 ? Math.round(Math.abs(Math.sin(s.passos * 0.4)) * 2) : 0;   // 1.13: pulinho de oi (ou de chuva) e a cabeça que desce para comer
    desenharCriatura(c, s.m, s.x + ox, s.y + oy - sobe, s.dorme ? 0 : J.tempo + s.x, 0.5, s.face, J.tempo - (s.andouEm ?? -9) < 0.15 ? s.dist : null, olharSelvagem(s));
    s.tela = { x: s.x + ox, y: s.y + oy - sobe - caixaDaForma(s.m.sp, s.m.est).h * 0.5 - 2, t: J.tempo };   // nome e nível: ver etiquetas()
    if (s.come > 0) { c.fillStyle = '#d9c9a0'; const k = Math.floor(J.tempo * 6) % 3, fx = Math.round(s.x + ox) + s.face * 7; c.fillRect(fx + k - 1, Math.round(s.y + oy) - 3 - k, 1, 1); c.fillRect(fx - k + 1, Math.round(s.y + oy) - 2, 1, 1); }   // migalhas
    if (s.duvida > 0) { c.fillStyle = '#7fe3ff'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('?', Math.round(s.x + ox), Math.round(s.y + oy) - 24); }   // curiosa: reparou em você
    if (s.presa) { const x = Math.round(s.x + ox), y = Math.round(s.y + oy) - 26; c.fillStyle = '#2a1c33'; c.fillRect(x - 6, y - 5, 12, 10); c.fillStyle = '#fff4dc'; c.fillRect(x - 5, y - 4, 10, 8); c.drawImage(icone('espada', '#e23d2f'), x - 4, y - 4, 8, 8); }   // em batalha com outro lumeiro
    if (s.dorme) { c.fillStyle = '#fff'; c.font = 'bold 7px sans-serif'; c.textAlign = 'left'; const k = Math.floor(J.tempo * 1.5 + s.x) % 3; c.fillText('z', Math.round(s.x + ox) + 6 + k * 3, Math.round(s.y + oy) - 16 - k * 4); }   // dormindo
    else if (s.alerta > 0) { c.fillStyle = s.jeito === 'persegue' ? '#ff5a4a' : '#ffe066'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('!', Math.round(s.x + ox), Math.round(s.y + oy) - 24); }   // percebeu o lumeiro
    if (s.m.shiny && Math.floor(J.tempo * 6) % 3 === 0) { c.fillStyle = '#fff'; c.fillRect(Math.round(s.x + ox) - 9 + (Math.floor(J.tempo * 6) * 7) % 18, Math.round(s.y + oy) - 22 + (Math.floor(J.tempo * 6) * 5) % 16, 2, 2); }   // brilho de prismático
  } });
  if (tres) {
    Object.assign(J.cam, camReal); J.vw = vw; J.vh = VH; const esc = dentro(m) ? 0 : escuridao(hora), tarde = dentro(m) ? 0 : Math.max(0, 1 - Math.abs(hora - 0.73) / 0.032); J.escuro = esc;
    J.saiu3 = desenhar3({ prazo: J.prazo || 0, m, S, constr, ents, eu, vida: dentro(m) || J.devSemVida ? null : vidaDoMundo(m, andantes, J.tempo, climaTela.forca > 0.5 ? climaTela.tipo : 'limpo', J.leve), tempo: J.tempo, dt: Math.min(0.1, J.tempo - (J.antes3 ?? J.tempo)), aberta: tr && !dentro(m) && (tr.desce != null || !tr.feita || tr.t < ABRE + SOME + ESCURO + SOME) ? (m.portas.find(p => p.sala === tr.porta) || {}).id : null, hora, noite: esc, tarde, calmo: calmo(), leve: J.leve, regiao: J.regiao && J.regiao.id, dorme: id => { const l = (REGIAO[id] || {}).luz; return !!l && !O.visita && !(J.jogador.fagulhas || {})[l]; }, neva: NATAL.neve.includes(m.id) });
    for (const q of [eu, ...O.outros.values(), ...J.selvagens]) if (q.tela && q.tela.t === J.tempo) Object.assign(q.tela, naTela(q.x, q.y, q.y - q.tela.y));
    const c2 = { x: J.cam.x, y: J.cam.y * 0.674 }; if (!dentro(m)) { desenharClima(ctx, vw, VH, c2, J.tempo, J.regiao && J.regiao.id, J.leve); neveDeNatal(ctx, vw, VH, c2, J.tempo, m, J.regiao, J.leve); desenharAcontecimento(ctx, vw, VH, c2, J.tempo, J.leve); }
    J.antes3 = J.tempo; porCima(vw, VH, tr); return;
  }
  if (!J.semLuz) comecarLuz();
  desenharMundo(ctx, m, tiles, J.cam, vw, VH, J.tempo, ents, dentro(m) || J.devSemVida ? null : vidaDoMundo(m, andantes, J.tempo, climaTela.forca > 0.5 ? climaTela.tipo : 'limpo', J.leve), J.hora ?? horaDoJogo());
  if (!dentro(m) && !J.leve) nuvens(ctx, vw, VH, J.cam, J.tempo, !J.regiao || !J.regiao.niveis ? 0 : 1 - Math.min(1, escuridao(J.hora ?? horaDoJogo()) * 2) - (climaTela.tipo === 'limpo' ? 0 : climaTela.forca));   // 0.18.0: sombra de nuvem, só de dia, com tempo limpo e fora das cidades
  if (!dentro(m)) desenharClima(ctx, vw, VH, J.cam, J.tempo, J.regiao && J.regiao.id, J.leve);   // chuva, neve ou névoa por cima do mapa e por baixo do escuro da noite
  neveDeNatal(ctx, vw, VH, J.cam, J.tempo, m, J.regiao, J.leve);
  const esc = dentro(m) ? 0 : escuridao(J.hora ?? horaDoJogo()); J.escuro = esc; if (!dentro(m)) graduar(ctx, vw, VH, J.hora ?? horaDoJogo(), J.regiao && J.regiao.id, m.id, J.tempo);   // a cor da hora e da região
  if (esc > 0) { luzes(ctx, m, S, J.cam, esc, J.tempo); luzesDeNatal(ctx, m, constr, J.cam, esc, J.tempo, vw, VH, J.leve, calmo()); luzesDaExploracao(ctx, m, J.cam, esc); luzesDeFesta(ctx, m, J.cam, esc); }   // noite: escurece a rua e acende janelas e lampiões (dentro de casa a luz fica acesa)
  if (!J.semLuz) {
    const casas = casasNaTela(m, S, J.cam, vw, VH, J.tempo), ox = -Math.round(J.cam.x), oy = -Math.round(J.cam.y);
    if (esc > 0.05) {
      feixeDoFarol(ctx, casas, esc, J.tempo, J.leve, calmo());
    }
    brilhar(ctx, vw, VH, esc, J.tempo, casas, J.leve, calmo(), [eu, ...O.outros.values()].map(p => ({ x: Math.round(p.x + ox), y: Math.round(p.y + oy) })));
    if (!dentro(m) && !J.leve) { const h = J.hora ?? horaDoJogo(); luzesNaAgua(ctx, m, J.cam, esc, J.tempo, LUZ.fontes.concat(luzesDosPrismas(m).map(([x, y]) => ({ x: x + ox, y: y + 22 + oy, cor: [140, 232, 255], w: 14, f: 1.1 }))), calmo()); cintilar(ctx, m, J.cam, vw, VH, esc, Math.max(0, 1 - Math.abs(h - 0.73) / 0.035), J.tempo, calmo()); }
  }   // o brilho dos pontos de luz, por cima do escuro
  if (J.modo === 'editar') pintarEditor(ctx);
  porCima(vw, VH, tr);
}
// o que vai por cima de tudo: o facho da lanterna de quem gesticula e os véus de viagem e de porta
function porCima(vw, VH, tr) {
  desenharGestos(ctx);
  if (J.viagem) { const a = veuDaViagem(); if (a > 0) { ctx.fillStyle = `rgba(16,10,26,${Math.min(1, a).toFixed(3)})`; ctx.fillRect(0, 0, vw, VH); } }
  if (tr) { const q = tr.t - ABRE - SOME, a = J.bonde ? Math.max(0, 1 - q / 0.25, 1 - (ESCURO - q) / 0.25) : veu(tr); if (a > 0) { ctx.fillStyle = `rgba(16,10,26,${Math.min(1, a).toFixed(3)})`; ctx.fillRect(0, 0, vw, VH); } }
}
// 0.30.0: um quadro do mapa numa imagem só, com a nitidez cheia do aparelho. O 3D não guarda o quadro: copia na mesma hora em que pinta
function fotografar() {
  const leve = J.leve; J.leve = false;
  try {
    return comNitidez(() => { desenhar(); const tres = em3D(), k = tres ? 1 : Math.max(1, Math.round(innerWidth * (devicePixelRatio || 1) / tela.width)), cv = document.createElement('canvas'); cv.width = tres ? $('#palco').width : tela.width * k; cv.height = tres ? $('#palco').height : tela.height * k; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; if (tres) c.drawImage($('#palco'), 0, 0); c.drawImage(tela, 0, 0, cv.width, cv.height); return cv; });
  } finally { J.leve = leve; }
}
function hud() { moedaNoHud(J.jogador.caixotas); $('#hBox').textContent = J.jogador.itens.caixa_comum || 0; }
// 0.10.0: a Aurélia abre o lampião. As sete cores giram, uma delas fica, e a criatura aparece. Quem sorteou foi a Sessao (receberLuz).
export function mostrarPresente(sp) {
  return new Promise(res => {
    const cx = $('#painel .caixa'), c = $('#pC'), b = $('#pB'), E = ESPECIES[sp], el = ELEMENTOS[E.el]; cx.className = 'caixa presente'; $('#pT').textContent = 'O lampião se abre'; c.textContent = ''; b.textContent = '';
    const no = (t, k, txt) => { const x = document.createElement(t); x.className = k || ''; if (txt) x.textContent = txt; return x; };
    const desenho = (est, lado, preto) => { const cv = document.createElement('canvas'), k = caixaDaForma(sp, est), L = Math.max(36, k.w, k.h); cv.width = cv.height = L; cv.style.width = cv.style.height = lado + 'px'; const q = cv.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(spriteCriatura(sp, est, false, 0), k.x, k.y, k.w, k.h, Math.round((L - k.w) / 2), L - k.h, k.w, k.h); if (preto) { q.globalCompositeOperation = 'source-in'; q.fillStyle = '#3a2f55'; q.fillRect(0, 0, L, L); } return cv; };
    const palco = no('div', 'lampiao'), roda = no('div', 'roda'), bicho = desenho(0, 144), ficha = no('div', 'luzFicha'); bicho.className = 'nasce'; palco.style.setProperty('--luz', el.cor); ficha.style.setProperty('--luz', el.cor);
    const L = INICIAIS.ilha1, certo = L.indexOf(sp), bolas = L.map((q, i) => { const x = no('i'); x.style.cssText = `--c:${ELEMENTOS[ESPECIES[q].el].cor};--g:${(i * 360 / L.length).toFixed(1)}deg`; roda.append(x); return x; });
    palco.append(roda, bicho); c.append(palco, ficha); $('#painel').hidden = false; tocar('lanterna_carga', { fixo: true });
    const t = calmo() ? 500 : 2100; setTimeout(() => { palco.classList.add('fica'); bolas.forEach((x, i) => x.classList.toggle('ela', i === certo)); tocar('lanterna_liga', { fixo: true }); }, t * 0.7);
    setTimeout(() => {
      palco.classList.add('abre'); $('#pT').textContent = E.formas[0].nome; grito(sp, 0); tocar('captura', { fixo: true }); const chip = no('b', 'el', 'Luz ' + el.nome); chip.style.background = el.cor; ficha.append(chip, no('p', '', E.personalidade));
      const vai = Object.assign(no('button', 'pri', 'Vamos juntos'), { type: 'button' }); vai.onclick = () => { tocar('clique'); $('#painel').hidden = true; cx.className = 'caixa'; res(); }; b.append(vai);
    }, t);
  });
}
async function desafiar(d) {
  const jog = J.jogador, n = jog.vencidos[d.id] || 0;
  const linhas = n ? [{ txt: `Quer revanche? Desta vez eu trouxe outras luzes, nível ${Math.max(...d.revanche.map(t => t[1]))}.`, cara: 'feliz' }] : [...d.antes.map((txt, i) => ({ txt, cara: i ? 'bravo' : 'normal' })), `Time de ${d.rotulo || ELEMENTOS[d.el].nome}, até o nível ${d.nivel}.`];
  if (await conversar(d, linhas, ['Desafiar', 'Agora não']) !== 0) return;
  const f = await iniciarDesafio('desafiar', [d.id], { nome: d.nome, fala: d.entrada, cor: ELEMENTOS[d.el].cor, visual: d.visual }); if (!f || f.tipo !== 'vitoria' || !f.desafio.primeira) return;
  J.modo = 'conversa'; await conversar(d, [{ txt: d.depois, cara: 'feliz' }]);
  tocar('conquista', { fixo: true }); faixa(...(d.fagulha ? [FAGULHAS[d.fagulha], `Agora o nível vai até ${tetoDe(J.jogador)}`] : [d.rotulo, 'O Cristal agora responde a você'])); J.faixaT = 5;
}
// troca a porta do jogo (local ↔ online) e o espelho do progresso
function usarPorta(p) { zerarMoeda(); zerarLembrancas(); zerarVoltas(); J.ses = p; J.jogador = p.jogador; J.selvagens = []; zerarVivo(); zerarRastros(); zerarClima(); J.seg = novoSeguidor(); agendarOferta(); }
J.usarPorta = usarPorta;
// o som de um pedido atendido (abrir um baú, curar, comprar); recusado, o som de "não"
const SOM_DO_PEDIDO = { abrirBau: 'bau', curar: 'cura', comprarItem: 'compra', comprarCriatura: 'compra', comprarDoMercador: 'compra', usarItem: 'cura_b', comprarRoupa: 'compra', comprarMovel: 'compra', presenteDaFesta: 'bau', venderMovel: 'moeda', comprarAcabamento: 'compra', crescerCasa: 'compra', venderItem: 'moeda', aumentarMochila: 'compra' };
J.pedir = async (metodo, args) => { const r = await J.ses.chamar(metodo, args); J.sincronizar(r); if (SOM_DO_PEDIDO[metodo]) tocar(r && r.ok ? SOM_DO_PEDIDO[metodo] : 'nao'); if (metodo === 'curar' && r && r.ok) depoisDaCura(); return r; };
// tarefa do dia que acabou de terminar: o aviso espera a batalha sair da tela
const avisarTarefas = l => { if (J.modo !== 'mundo' && J.modo !== 'conversa') return setTimeout(avisarTarefas, 700, l); for (const d of l) avisar(`${d.txt}: +${d.premio} de ouro`, 'certo', '#4cc356'); tocar('moeda'); J.vivoJa = true; };
// 0.8.7: a primeira criatura que nada ou voa. O aviso espera a batalha e a conversa saírem da tela
const avisarPoder = async l => {
  if (J.modo !== 'mundo' || !$('#painel').hidden) return setTimeout(avisarPoder, 500, l); J.modo = 'conversa';
  for (const q of l) { const M = MONTARIA[q], c = [...J.jogador.time, ...J.jogador.armazem].find(m => sabeLevar(m, q)); tocar('conquista', { fixo: true }); await painelDoPoder(q, M, c); }
  if (J.modo === 'conversa') J.modo = 'mundo';
};
J.sincronizar = r => { J.jogador = J.ses.jogador; if (r && r.astrosForam) faixa(r.astrosForam.join(' e '), 'O mês acabou: voltou para o céu'); if (r && r.diarias && r.diarias[0] && r.diarias[0].premio) avisarTarefas(r.diarias); const poder = ((r && r.conquistas) || []).filter(k => MONTARIA[k]); if (poder.length) avisarPoder(poder); else if (r && r.conquistas) tocar('conquista'); if (r && r.conquistas && !poder.length) faixa('Conquista: ' + CONQUISTAS[r.conquistas[0]].nome, r.conquistas.length > 1 ? `e mais ${r.conquistas.length - 1}` : CONQUISTAS[r.conquistas[0]].desc); };
async function agir() {
  const p = J.perto; if (O.portao || J.modo !== 'mundo' || !p) return;
  J.rota = null;
  if (p.sala && !p.papel) return trocarSala(p.sala);   // uma porta
  J.modo = 'conversa'; J.falando = p;
  if (p.minhaLoja) { J.modo = 'mundo'; J.falando = null; return minhaLoja(); }
  try { if (p.vaga) await chegouNaVaga(); else if (p.loja) await verLoja(p.loja); else if (p.acao) await usarMovel(p); else if (p.tipo) await usarPonto(p); else if (p.papel === 'desafio') await desafiar(p.desafio); else await atender(p); }
  catch (e) { console.error('agir:', e); }   // um erro na conversa não deixa o lumeiro preso
  if (J.modo === 'conversa') J.modo = 'mundo';
  J.falando = null; J.perto = undefined;   // refaz o botão de ação (o baú aberto ou o chefe vencido somem)
}
let ultimo = 0;
const semPalco = () => { tela.classList.remove('vidro'); esconder(true); };
// 2.5D: um ponto do mundo na tela lógica (alto: pixels acima do chão) e um toque da tela no mundo
J.naTela = (x, y, alto = 0) => em3D() ? naTela(x, y, alto) : { x: x - Math.round(J.cam.x), y: y - Math.round(J.cam.y) - alto };
J.noMundo = (lx, ly) => em3D() ? noMundo(lx, ly) : { x: lx + Math.round(J.cam.x), y: ly + Math.round(J.cam.y) };
// Nomes dos outros jogadores: etiquetas de HTML por cima do mapa. No canvas de 216 px a letra saía borrada quando a tela era ampliada.
const rotulos = new Map();
// 0.10.0: nome e nível das criaturas soltas. O nível fica vermelho em quem ataca. As etiquetas são reaproveitadas.
const livres = [];
function nomesDasCriaturas(cx, mapa, sx, sy) {
  let n = 0; const topo = Math.max(1, ...J.jogador.time.map(m => m.lv));
  if (mapa) for (const s of J.selvagens) {
    if (!s.tela || s.tela.t !== J.tempo || s.tela.x < -10 || s.tela.x > J.vw + 10 || s.tela.y < 0 || s.tela.y > J.vh + 10) continue;
    let e = livres[n]; if (!e) { e = document.createElement('span'); e.className = 'bicho'; e.append(document.createElement('b'), document.createElement('i')); cx.prepend(e); livres.push(e); } n++;
    const nome = forma(s.m).nome, forte = s.feroz ?? s.m.lv > topo + 2, k = nome + s.m.lv + forte; if (e.dataset.k !== k) { e.dataset.k = k; e.firstChild.textContent = nome; e.lastChild.textContent = s.m.lv; e.classList.toggle('forte', forte); }
    e.hidden = false; e.style.transform = `translate(${Math.round(s.tela.x * sx)}px,${Math.round(s.tela.y * sy)}px) translate(-50%,-100%)`;
  }
  for (; n < livres.length; n++) if (!livres[n].hidden) livres[n].hidden = true;
}
// 0.16.0: o nome de cada morador e de quem tem missão ou loja, em cima da cabeça
const daGente = [];
function nomesDaGente(cx, mapa, sx, sy) {
  let n = 0;
  if (mapa) for (const q of [...gente(J.mundo).map(p => [p.nome, p.x * T, p.y * T]), ...naRua().filter(p => !p.fora).map(p => [p.nome || (p.def && p.def.nome), p.px, p.py])]) {
    const [nome, wx, wy] = q, { x, y } = J.naTela(wx, wy, 33); if (!nome || x < -10 || x > J.vw + 10 || y < 0 || y > J.vh + 10) continue;
    let e = daGente[n]; if (!e) { e = document.createElement('span'); e.className = 'gente'; cx.prepend(e); daGente.push(e); } n++;
    if (e.textContent !== nome) e.textContent = nome; e.hidden = false; e.style.transform = `translate(${Math.round(x * sx)}px,${Math.round(y * sy)}px) translate(-50%,-100%)`;
  }
  for (; n < daGente.length; n++) if (!daGente[n].hidden) daGente[n].hidden = true;
}
function etiquetas() {
  const cx = $('#nomes'), mapa = !O.portao && (J.modo === 'mundo' || J.modo === 'conversa'), sx = innerWidth / J.vw, sy = innerHeight / J.vh;
  for (const [id, s] of rotulos) if (!O.outros.has(id)) { s.remove(); rotulos.delete(id); }
  baloes(cx, mapa, sx, sy);
  nomesDasCriaturas(cx, mapa, sx, sy); nomesDaGente(cx, mapa, sx, sy);
  if (!mapa && !rotulos.size) return;
  for (const [id, o] of O.outros) {
    let s = rotulos.get(id); const ver = mapa && o.tela && o.tela.t === J.tempo && o.tela.x > -20 && o.tela.x < J.vw + 20 && o.tela.y > 0 && o.tela.y < J.vh + 10;
    if (!s) { if (!ver) continue; s = document.createElement('span'); cx.append(s); rotulos.set(id, s); }
    const nome = (o.tenda ? 'Loja de ' : '') + o.nome.split('#')[0]; s.classList.toggle('loja', !!o.tenda); if (s.textContent !== nome) s.textContent = nome; s.classList.toggle('meu', doGrupo(id));
    s.hidden = !ver; if (ver) s.style.transform = `translate(${Math.round(o.tela.x * sx)}px,${Math.round(o.tela.y * sy)}px) translate(-50%,-100%)`;
  }
}

// Um erro num quadro não pode parar o jogo: o próximo quadro é marcado antes, e o erro vai para o console (o mesmo, só uma vez).
const errosDoQuadro = new Set();
function quadro(agora) {
  requestAnimationFrame(quadro);
  try { umQuadro(agora); } catch (e) { const k = String(e && e.message); if (!errosDoQuadro.has(k) && errosDoQuadro.size < 20) { errosDoQuadro.add(k); console.error('quadro:', e); } }
}
// 0.29.0: a tela de entrada cobre o mapa. Ela aparece logo, e o lugar onde a pessoa está é montado atrás dela, um pouco por quadro; depois de pronto, nada mais é desenhado até ela entrar
let aquecido = { k: '', n: 0, ok: false };
function aquecer() {
  if (!em3D()) return desenhar();
  const k = [J.mundo.id, J.mundo.sala, Math.round(J.eu.x / 32), Math.round(J.eu.y / 32), innerWidth, innerHeight].join(); if (aquecido.k !== k) aquecido = { k, n: 0, ok: false }; if (aquecido.ok || ++aquecido.n < 5) return;
  J.prazo = performance.now() + 12; try { J.saiu3 = false; desenhar(); aquecido.ok = J.saiu3; } finally { J.prazo = 0; }
}
function umQuadro(agora) {
  if (J.medida) { J.medida(agora); return; }   // só com ?medir
  if (ultimo && J.modo === 'mundo') {   // aparelho que não dá conta: o mapa fica sem capim, sem reflexo e com metade da chuva (por pelo menos um minuto)
    J.msQuadro = mediaDeQuadros(J.msQuadro ?? 16, agora - ultimo); const leve = em3D() && !medir(agora - ultimo) ? false : modoLeve(!!J.leve, (agora - (J.leveEm || 0)) / 1000, J.msQuadro);
    if (leve && !J.leve) J.leveEm = agora; J.leve = leve; EFEITOS.desliga = leve || calmo();
  }
  const dt = J.devPara ? 0 : Math.min(0.05, (agora - ultimo) / 1000 || 0); ultimo = agora; J.tempo += dt;   // devPara: congela o jogo para uma foto (só existe com ?dev)
  passoOnline(dt); passoMoeda(J.tempo); passoGaleria();
  passoAudio({ abertura: !!O.portao, batalha: J.modo === 'batalha' && batalhaAtual() ? batalhaAtual().musica : null, regiao: J.regiao ? J.regiao.id : J.ilha ? J.ilha.cidade : 'vila', sala: J.mundo.galeria ? null : J.jogador.sala || null, ...(J.mundo.galeria ? { regiao: 'fenda' } : null), noite: escuridao(J.hora ?? horaDoJogo()) > 0.5 });   // a música acompanha onde o lumeiro está
  vigiarFoto(); if (O.portao) aquecer();   // sem conta o jogo fica parado atrás da tela de entrada
  else if (J.modo === 'mundo') { atualizarMundo(dt); passoVida(dt); desenhar(); passoHud(dt); }
  else if (J.modo === 'viagem') { const cam = passoViagem(dt); passoVida(0); desenhar(cam); }
  else if (J.modo === 'foto') { passoVida(dt); desenhar(); }
  else if (J.modo === 'editar') { desenhar(camDoEditor()); }
  else if (J.modo === 'troca') { passoTroca(dt); passoVida(J.bonde ? 0 : dt); desenhar(J.bonde ? camDoBonde() : undefined); }
  else if (J.modo === 'conversa' || J.modo === 'menu') { passoVida(dt); desenhar(); passoHud(dt); }
  else if (J.modo === 'batalha' && batalhaAtual()) cenaTem3D() ? (tela.classList.add('vidro'), esconder(false)) : semPalco(), desenharCena(ctx, J.vw, J.vh, batalhaAtual(), J.tempo, dt);
  etiquetas();
}
function iniciar() {
  tela = $('#tela'); ctx = tela.getContext('2d'); abrir3D(tela); J.v3 = V3D;
  J.ilha = J.mundo = gerarMundo(); aplicarObstaculos(J.ilha); arvoreNoMapa(J.ilha); abrirArena(J.ilha); J.ilhas = { ilha1: J.ilha }; J.moradores = criarMoradores('ilha1'); tiles = criarTiles(); constr = { ...criarConstrucoes(), ...criarCidade(), ...arteDaRua(), ...criarMarcos() }; movel = criarMoveis(); J.arte = { constr };
  // 1.19: peças que as lojas, o editor da casa e o perfil usam para desenhar
  J.movelDe = e => movel(e, 'casa', J.jogador); J.cabeAqui = () => livre(J.eu.x, J.eu.y, true); J.noFarol = () => { J.chegar(); };   // depois de uma derrota: acorda dentro do farol (ou do Cristal)
  J.amostraDePiso = nome => { const cv = Object.assign(document.createElement('canvas'), { width: 32, height: 32, className: 'mini' }), c = cv.getContext('2d'); for (let k = 0; k < 4; k++) c.drawImage(tiles.cv, k * T, tiles.pos[nome.startsWith('parede') && k > 1 ? (nome === 'parede_fria' ? 'rodape_frio' : nome.replace('parede', 'rodape')) : nome] * T, T, T, (k % 2) * T, (k >> 1) * T, T, T); return cv; };
  J.pintarSala = (cv, m, cx, cy, marca) => { const c = cv.getContext('2d'), W = m.w * T, H = m.h * T, cam = { x: Math.max(0, Math.min(W - cv.width, cx - cv.width / 2)), y: Math.max(0, Math.min(H - cv.height, cy - cv.height / 2)) }; c.imageSmoothingEnabled = false; c.fillStyle = '#140d1f'; c.fillRect(0, 0, cv.width, cv.height); desenharMundo(c, m, tiles, cam, cv.width, cv.height, J.tempo, entidadesFixas(m, { constr, movel }, J.tempo, { jogador: J.jogador }), null); if (marca && Math.floor(performance.now() / 400) % 2) { c.strokeStyle = '#ffc93c'; c.lineWidth = 1; c.strokeRect(marca[0] - Math.round(cam.x) + 0.5, marca[1] - Math.round(cam.y) + 0.5, marca[2] - 1, marca[3] - 1); } };
  J.abrirFoto = abrirFoto; J.livreEm = (x, y) => livreAPe(x, y, true); J.fotografar = fotografar;
  J.abrirPersonagem = () => { if (!$('#menu').hidden) $('#mFechar').click(); J.modo = 'conversa'; $('#painel .caixa').className = 'caixa'; $('#pT').textContent = 'Personagem'; $('#pC').textContent = ''; $('#pB').textContent = ''; montarPersonagem($('#pC'), () => { $('#painel').hidden = true; if (J.modo === 'conversa') J.modo = 'mundo'; }); $('#painel').hidden = false; };
  iniciarCasa(); iniciarEntrada($('#zona'), $('#joy'), $('#pino')); iniciarAudio(); J.seguir = config().seguir !== false;
  ajustarTela(); addEventListener('resize', ajustarTela); addEventListener('focusout', () => setTimeout(ajustarTela, 300));
  iniciarTelaDeBatalha(); J.aoEncontrar = iniciarBatalha; J.aoMudar = () => { hud(); atualizarHud(); if (!J.ses.online) gravar(J); }; J.ajustar = ajustarTela;
  const salvo = /[?&]novo\b/.test(location.search) ? (apagar(), null) : ler();
  if (salvo) { J.jogador = salvo.jogador; J.eu.visual = salvo.eu.visual || J.eu.visual; J.tempoJogo = salvo.tempoJogo || 0; }
  usarPorta(new PortaLocal(J.jogador, rng)); if (salvo) J.chegar(salvo.eu.x, salvo.eu.y); else J.chegar();
  vigiarAusencia(); iniciarMenu(); $('#acao').onclick = agir; entrada.acao = agir; entrada.tecla = e => !O.portao && (J.modo === 'foto' && $('#painel').hidden ? teclaDaFoto(e) : J.modo === 'batalha' || !$('#painel').hidden ? teclaBatalha(e) : $('#fala').hidden && teclaMundo(e)); entrada.toque = tocarNaTela; hud(); iniciarHud();
  addEventListener('pagehide', () => gravar(J));
  $('#app').addEventListener('pointerdown', e => { if (!e.target.closest('button')) { pularFala(); pularViagem(); pularBonde(); } });   // tocar na tela pula a frase da batalha
  if (/[?&]medir\b/.test(location.search)) iniciarMedida(desenhar);
  if (/[?&]dev\b/.test(location.search)) {   // diagnóstico: só com ?dev na URL
    globalThis.__BW = J; J.devP3 = P3; J.livreAPe = livreAPe; globalThis.__BWO = O; J.tocar = tocarNaTela; J.devBatalha = batalhaAtual; J.devSprite = sp => [0, 1, 2].map(e => spriteCriatura(sp, e, false, 0)); J.devPontos = () => pontosDeExploracao(J.mundo); J.devCochilar = cochilar; J.devFx = { carga, batida, FX, A: cenaA, posicoes, lancar, impacto, estrelas, entrada: entradaDoDesafio, VISUAIS, desenhar: dt => desenharCena(ctx, J.vw, J.vh, batalhaAtual(), J.tempo, dt) }; J.devVida = { rastros, clima: climaTela, moitaEm, desenhar: () => desenhar() }; J.devSom = estadoAudio; J.devSomTocar = tocar; J.devGrito = grito; J.devVolumes = ajustarVolumes; J.devMedirSom = medirSom;
    J.devSala = async id => { const r = await J.pedir(id ? 'entrarSala' : 'sairSala', id ? [id] : []); if (r.ok) J.chegar(); return r; };   // entra direto numa sala (o pedido passa pela Sessao como qualquer outro)
    J.devVista = (sp, est, v) => spriteCriatura(sp, est, false, 0, null, v);   // tools/encara.mjs
    J.devPontos = m => pontosDeExploracao(m);   // tools/toca-tudo.mjs
    J.devCaca = async c => (await import('./caca.js')).telaDaCaca(c);
    J.devGente = async () => { const { MORADORES } = await import('../content/moradores.js'), { DESAFIADORES } = await import('../content/desafios.js'), { SALAS } = await import('../content/interiores.js'), { PORTO2 } = await import('../content/porto.js'), { retrato, figuraPessoa } = await import('./sprites/pessoas.js'); return [...Object.values(SALAS).flatMap(q => q.npcs || []), ...MORADORES, ...DESAFIADORES, PORTO2.barqueiro].map(p => ({ nome: p.nome, folha: figuraPessoa(p.visual), retrato: retrato(p.visual), w: 48, h: 64 })); };   // fotos/gente.mjs
    J.devEvoluir = cenaDeEvolucao;
    J.devFalar = id => { const n = J.mundo.npcs.find(q => q.id === id) || J.mundo.usos.find(q => q.id === id); const [x, y] = n.conversa ? meio(...n.conversa) : n.acao ? meio(n.x, n.y) : [n.x * T, n.y * T + 14]; J.eu.x = x; J.eu.y = y; J.eu.dir = 3; J.perto = undefined; };
    J.devCenario = async (id, hora) => { await abrirPintura(id); const b = batalhaAtual(); b.regiao = id; b.hora = hora; cenario(id); };   // troca o cenário da batalha aberta (fotos)
    J.devNatal = v => { J_NATAL.forca = v; if (v !== false) arvoreNoMapa(J.ilha); };
    J.devFesta = id => { J_NATAL.forca = id ? false : null; J_FESTA.forca = id; for (const u of J.ilha.usos.filter(q => q.acao === 'natal' || q.acao === 'festa')) J.ilha.usos.splice(J.ilha.usos.indexOf(u), 1); arvoreNoMapa(J.ilha); };
    J.devClima = t => { climaTela.tipo = t; climaTela.forca = t === 'limpo' ? 0 : 1; };
    J.devConstr = constr;   // os desenhos das construções (para contar as cores de um conjunto)
    // foto de um pedaço do mapa atual, maior que a tela: devolve um PNG em data URL (x, y, w, h em pixels do jogo)
    J.devFoto = (x, y, w, h, hora, zoom) => { const g = [ctx, J.vw, J.vh, J.hora], cv = Object.assign(document.createElement('canvas'), { width: w * DENSO, height: h * DENSO }); ctx = cv.getContext('2d'); ctx.setTransform(DENSO, 0, 0, DENSO, 0, 0); ctx.imageSmoothingEnabled = false; J.vw = w; J.vh = h; if (hora != null) J.hora = hora; desenhar({ x, y }); [ctx, J.vw, J.vh, J.hora] = g; const z = zoom || 1, gr = Object.assign(document.createElement('canvas'), { width: w * z, height: h * z }), c2 = gr.getContext('2d'); c2.imageSmoothingEnabled = false; c2.drawImage(cv, 0, 0, w * z, h * z); return gr.toDataURL(); };
  }
  detectar();
  requestAnimationFrame(quadro);
}
export { J, rng, $, faixa };
iniciar();
// 0.29.0: a abertura (index.html) sai quando a entrada já está na tela, ou logo que o jogo sozinho começa
{ const a = $('#abre'), t0 = performance.now(), sai = () => { if ($('#portao').hidden && location.protocol !== 'file:' && performance.now() - t0 < 6000) return setTimeout(sai, 60); a.classList.add('sai'); setTimeout(() => a.remove(), 400); }; if (a) sai(); }
