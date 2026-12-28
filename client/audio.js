// Som do jogo, com o Web Audio: música, efeitos e som de fundo, cada um com o seu volume, mais o volume geral e o mudo.
// O áudio só começa no primeiro toque (os celulares bloqueiam antes disso). Os arquivos ficam em /audio e são buscados quando
// fazem falta; enquanto um efeito não tem arquivo, ele é feito na hora pela receita de content/sons.js. Música sem arquivo é silêncio.
// Nada aqui muda o jogo: é só o que se ouve.
import { volumes, variarTom, faixaPara, ambientePara, receita, gritoDe, TOM_DA_FORMA, TROCA, FORMATOS, fundoDe, SOLTOS } from '../content/sons.js';

const CONF = 'lumorya-config';
const S = {
  ctx: null, geral: null, bus: {}, abafa: null, medidor: null, vol: null,
  indice: null, tem: new Set(), buffers: new Map(), buscando: new Map(), ruido: null,
  musica: { nome: null, no: null, ganho: null, alvo: 1 }, fundo: { nome: null, no: null, ganho: null }, pedida: null, pedidoFundo: null,
  ultimo: new Map(), tocados: [],
};
const lerConf = () => { try { return JSON.parse(localStorage.getItem(CONF) || '{}'); } catch (e) { return {}; } };
const rampa = (param, valor, seg) => { const t = S.ctx.currentTime; param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(valor, t + seg); };

// ---------- ligar ----------
// Chamado uma vez ao abrir o jogo: espera o primeiro toque (ou tecla) para criar o áudio.
export function iniciarAudio() {
  const ligar = () => { acordar(); if (S.ctx && S.ctx.state === 'running') for (const ev of ['pointerdown', 'touchend', 'keydown']) removeEventListener(ev, ligar, true); };
  for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, ligar, true);
  document.addEventListener('visibilitychange', () => { if (!S.ctx) return; if (document.hidden) S.ctx.suspend(); else S.ctx.resume(); });   // jogo fora da tela não toca
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) tocar('clique'); }, true);                 // todo botão responde com um clique
}
function acordar() {
  try {
    if (!S.ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
      const ctx = S.ctx = new AC(), g = () => ctx.createGain();
      S.geral = g(); S.medidor = ctx.createAnalyser(); S.medidor.fftSize = 512; S.geral.connect(S.medidor); S.medidor.connect(ctx.destination);
      S.abafa = ctx.createBiquadFilter(); S.abafa.type = 'lowpass'; S.abafa.frequency.value = 20000;                                  // dentro de casa a música chega abafada
      for (const k of ['musica', 'efeitos', 'ambiente']) { S.bus[k] = g(); S.bus[k].connect(S.geral); }
      S.abafa.connect(S.bus.musica);
      ajustarVolumes(); buscarIndice();
    }
    if (S.ctx.state === 'suspended' && !document.hidden) S.ctx.resume();
  } catch (e) { S.ctx = null; /* aparelho sem áudio: o jogo segue calado */ }
}
// Lê os volumes guardados no aparelho e aplica. A tela de Config chama isto a cada mudança.
export function ajustarVolumes() {
  const v = S.vol = volumes(lerConf()); if (!S.ctx) return v;
  rampa(S.geral.gain, v.mudo ? 0 : v.geral, 0.05);
  for (const k of ['musica', 'efeitos', 'ambiente']) rampa(S.bus[k].gain, v[k], 0.05);
  return v;
}
// a lista do que existe em /audio (no arquivo aberto direto do disco não há servidor: fica tudo pela receita)
async function buscarIndice() {
  if (location.protocol === 'file:') { S.indice = true; return; }
  try { const r = await fetch('audio/indice.json', { cache: 'no-store' }), d = await r.json(); if (d && d.ok && Array.isArray(d.arquivos)) for (const a of d.arquivos) { const [nome, ext] = [a.slice(0, a.lastIndexOf('.')), a.slice(a.lastIndexOf('.') + 1)]; if (FORMATOS.includes(ext) && !S.tem.has(nome)) { S.tem.add(nome); (S.ext ||= {})[nome] = ext; } } }
  catch (e) { /* sem servidor */ }
  S.indice = true;
}
const tem = nome => S.tem.has(nome);
// busca e decodifica um arquivo, uma vez só; devolve null se não der
function buffer(nome) {
  if (S.buffers.has(nome)) return Promise.resolve(S.buffers.get(nome));
  if (!tem(nome)) return Promise.resolve(null);
  if (!S.buscando.has(nome)) S.buscando.set(nome, (async () => {
    try { const r = await fetch(`audio/${nome}.${S.ext[nome]}`); if (!r.ok) throw new Error('falta'); const b = await S.ctx.decodeAudioData(await r.arrayBuffer()); S.buffers.set(nome, b); return b; }
    catch (e) { S.tem.delete(nome); return null; }   // arquivo ruim: não tenta de novo, volta para a receita
    finally { S.buscando.delete(nome); }
  })());
  return S.buscando.get(nome);
}

// ---------- efeitos ----------
function chiado() {   // um segundo de ruído branco, reaproveitado por todas as receitas
  if (S.ruido) return S.ruido;
  const b = S.ctx.createBuffer(1, S.ctx.sampleRate, S.ctx.sampleRate), d = b.getChannelData(0); let s = 22222;
  for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; }
  return S.ruido = b;
}
// toca as camadas de uma receita no tom pedido
function sintetizar(camadas, tom, vol, saida, quando) {
  const ctx = S.ctx;
  for (const k of camadas) {
    const t0 = quando + k.ini, t1 = t0 + k.dur, g = ctx.createGain(), atk = Math.min(k.atk || 0.006, k.dur * 0.5); let fonte;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(k.vol * vol, t0 + atk); g.gain.setValueAtTime(k.vol * vol, t0 + atk + (k.dur - atk) * 0.35); g.gain.exponentialRampToValueAtTime(0.001, t1); g.gain.linearRampToValueAtTime(0, t1 + 0.012);   // sobe, segura um terço do tempo e só então cai
    if (k.onda === 'ruido') { fonte = ctx.createBufferSource(); fonte.buffer = chiado(); fonte.loop = true; }
    else {
      fonte = ctx.createOscillator(); fonte.type = k.onda; fonte.frequency.setValueAtTime(k.f0 * tom, t0); fonte.frequency.exponentialRampToValueAtTime(Math.max(20, k.f1 * tom), t1);
      if (k.vib) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = k.vib[0]; og.gain.value = k.f0 * tom * k.vib[1]; o.connect(og); og.connect(fonte.frequency); o.start(t0); o.stop(t1 + 0.02); }
    }
    if (k.filtro) { const f = ctx.createBiquadFilter(); f.type = k.filtro[0]; f.Q.value = k.filtro[3] || 1; f.frequency.setValueAtTime(k.filtro[1] * (k.onda === 'ruido' ? tom : 1), t0); f.frequency.exponentialRampToValueAtTime(Math.max(40, k.filtro[2] * (k.onda === 'ruido' ? tom : 1)), t1); fonte.connect(f); f.connect(g); } else fonte.connect(g);
    g.connect(saida); fonte.start(t0); fonte.stop(t1 + 0.03);
  }
}
function soltar(r, nome, o) {
  if (!S.ctx || S.ctx.state !== 'running' || !r || S.vol.mudo || !S.vol.geral) return false;
  const agora = S.ctx.currentTime, quando = agora + (o.em || 0), chave = nome + (o.em ? '@' + o.em : '');
  if (agora - (S.ultimo.get(chave) ?? -1) < 0.03) return false;   // o mesmo som duas vezes no mesmo instante vira um só
  S.ultimo.set(chave, agora);
  const tom = (o.tom || 1) * (o.fixo ? 1 : variarTom()), vol = o.vol ?? 1, saida = S.bus[o.bus || 'efeitos'], pronto = r.arquivo && S.buffers.get(r.arquivo);
  if (pronto) { const f = S.ctx.createBufferSource(), g = S.ctx.createGain(); f.buffer = pronto; f.playbackRate.value = tom; g.gain.value = vol; f.connect(g); g.connect(saida); f.start(quando); }
  else { sintetizar(r.camadas, tom, vol * (r.g || 1), saida, quando); if (r.arquivo) buffer(r.arquivo); }   // o arquivo vem para a próxima vez
  S.tocados.push({ nome, tom: +tom.toFixed(4), arquivo: !!pronto, t: +agora.toFixed(2) }); if (S.tocados.length > 60) S.tocados.shift();
  return true;
}
// Toca um efeito pelo nome. o = { tom, vol, em (segundos de espera), fixo (sem variar o tom) }
export const tocar = (nome, o = {}) => soltar(receita(nome), nome, o);
// O grito de uma criatura: um por linha, mais grave nas formas 2 e 3.
export const grito = (sp, est = 0, o = {}) => soltar(gritoDe(sp), 'grito:' + sp, { ...o, tom: (o.tom || 1) * (TOM_DA_FORMA[est] ?? 1) });

// ---------- música e som de fundo ----------
// Uma faixa em laço. Na troca, a antiga some e a nova entra em 1 segundo.
function trocar(canal, nome, saida, alvo) {
  const ctx = S.ctx, velho = { no: canal.no, ganho: canal.ganho };
  if (velho.no) { rampa(velho.ganho.gain, 0, TROCA); const no = velho.no; setTimeout(() => { try { no.stop(); no.disconnect(); } catch (e) { /* já parou */ } }, TROCA * 1000 + 80); }
  canal.nome = nome; canal.no = canal.ganho = null; if (!nome) return;
  const b = S.buffers.get(nome), no = ctx.createBufferSource(), g = ctx.createGain(); no.buffer = b; no.loop = true;
  // o mp3 traz um fio de silêncio nas pontas: o laço fica entre elas, para a emenda não aparecer
  const d = b.getChannelData(0), limiar = 0.002; let a = 0, z = d.length - 1; while (a < z && Math.abs(d[a]) < limiar && a < b.sampleRate * 0.2) a++; while (z > a && Math.abs(d[z]) < limiar && d.length - z < b.sampleRate * 0.2) z--;
  no.loopStart = a / b.sampleRate; no.loopEnd = (z + 1) / b.sampleRate;
  g.gain.value = 0; no.connect(g); g.connect(saida); no.start(0, no.loopStart); rampa(g.gain, alvo, TROCA);
  canal.no = no; canal.ganho = g;
}
// Uma vez por quadro: a situação diz o que deve estar tocando. s = { batalha, regiao, sala }
export function passoAudio(s) {
  if (!S.ctx || S.ctx.state !== 'running' || !S.indice) return;
  const calado = S.vol.mudo || !S.vol.geral, m = faixaPara(s, n => tem(n) && !calado && S.vol.musica > 0), nome = m.faixa && 'musicas/' + m.faixa, M = S.musica;   // sem volume não se busca nem se toca nada
  if (nome !== M.nome) {
    if (!nome) trocar(M, null);
    else if (S.buffers.has(nome)) { trocar(M, nome, S.abafa, m.ganho); M.alvo = m.ganho; S.pedida = null; for (const k of [...S.buffers.keys()]) if (k.startsWith('musicas/') && k !== nome) S.buffers.delete(k); }   // uma música de cada vez na memória
    else if (S.pedida !== nome) { S.pedida = nome; buffer(nome); }   // a anterior segue tocando até a nova chegar
  } else if (M.ganho && M.alvo !== m.ganho) { M.alvo = m.ganho; rampa(M.ganho.gain, m.ganho, TROCA); }
  const corte = m.abafada ? 750 : 20000; if (S.corte !== corte) { S.corte = corte; const t = S.ctx.currentTime, f = S.abafa.frequency; f.cancelScheduledValues(t); f.setValueAtTime(f.value, t); f.exponentialRampToValueAtTime(corte, t + TROCA); }
  vivoDeFundo(s, calado); const a = ambientePara(s, n => tem(n) && !calado && S.vol.ambiente > 0), fundo = a && 'ambiente/' + a, F = S.fundo;
  if (fundo !== F.nome) {
    if (!fundo) trocar(F, null);
    else if (S.buffers.has(fundo)) { trocar(F, fundo, S.bus.ambiente, 1); for (const k of [...S.buffers.keys()]) if (k.startsWith('ambiente/') && k !== fundo) S.buffers.delete(k); }
    else if (S.pedidoFundo !== fundo) { S.pedidoFundo = fundo; buffer(fundo); }
  }
}
// ---------- som de fundo feito na hora (0.22.0) ----------
// o leito é ruído macio num laço, com o volume indo e vindo como vento; os sons soltos (pássaro, grilo, gota) caem em cima, um pouco à esquerda ou à direita
const V = { de: null, no: null, ganho: null, onda: null, prox: 0 };
function vivoDeFundo(s, calado) {
  const quer = s.batalha || s.sala || s.abertura || calado || !S.vol.ambiente || S.fundo.nome || !s.regiao ? null : s.regiao, ctx = S.ctx;
  if (quer !== V.de) {
    if (V.no) { const { no, onda, ganho } = V; rampa(ganho.gain, 0, 0.8); setTimeout(() => { try { no.stop(); onda.stop(); ganho.disconnect(); } catch (e) { /* já parou */ } }, 950); } V.no = null; V.de = quer; V.prox = ctx.currentTime + 1.5; if (!quer) return;
    const [tipo, hz, q, vol, dura] = fundoDe(quer).leito, no = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), sopra = ctx.createGain(), onda = ctx.createOscillator(), quanto = ctx.createGain();
    no.buffer = chiadoLongo(); no.loop = true; no.loopStart = 0.4; f.type = tipo; f.frequency.value = hz; f.Q.value = q; sopra.gain.value = 0.7; onda.frequency.value = 1 / dura; quanto.gain.value = 0.3; onda.connect(quanto); quanto.connect(sopra.gain); g.gain.value = 0;
    no.connect(f); f.connect(sopra); sopra.connect(g); g.connect(S.bus.ambiente); no.start(0, 0.4); onda.start(); rampa(g.gain, vol * 1.6, 1.6); Object.assign(V, { no, ganho: g, onda });
  }
  if (!quer || ctx.currentTime < V.prox) return; const F = fundoDe(quer), [nome, cada] = s.noite ? F.noite : F.dia, n = Math.random(); V.prox = ctx.currentTime + cada * (0.5 + Math.random());
  let saida = S.bus.ambiente; if (ctx.createStereoPanner) { saida = ctx.createStereoPanner(); saida.pan.value = Math.random() * 1.4 - 0.7; saida.connect(S.bus.ambiente); setTimeout(() => saida.disconnect(), 4000); } sintetizar(SOLTOS[nome](n), 1, 1 + Math.random() * 0.6, saida, ctx.currentTime + 0.02);
}
let longo = null; function chiadoLongo() { if (longo) return longo; const r = S.ctx.sampleRate, b = longo = S.ctx.createBuffer(1, r * 5, r), d = b.getChannelData(0), n = d.length, m = Math.floor(r * 0.4); let a = 0; for (let i = 0; i < n; i++) { a = a * 0.97 + (Math.random() * 2 - 1) * 0.2; d[i] = a; } for (let i = 0; i < m; i++) { const k = i / m; d[n - m + i] = d[n - m + i] * (1 - k) + d[i] * k; } return longo; }   // cinco segundos, com a emenda disfarçada
// para conferir sem ouvir (só com ?dev): o estado do áudio, o que tocou e quanto sinal está saindo agora
export function estadoAudio() {
  let pico = 0; if (S.medidor) { const d = new Float32Array(S.medidor.fftSize); S.medidor.getFloatTimeDomainData(d); for (const x of d) pico = Math.max(pico, Math.abs(x)); }
  return { estado: S.ctx ? S.ctx.state : 'sem', vol: S.vol || volumes(lerConf()), geral: S.geral ? +S.geral.gain.value.toFixed(3) : null, musica: S.musica.nome, ganhoMusica: S.musica.ganho ? +S.musica.ganho.gain.value.toFixed(3) : null, corte: S.abafa ? Math.round(S.abafa.frequency.value) : null, fundo: S.fundo.nome, feito: V.de, arquivos: [...S.tem].sort(), naMemoria: [...S.buffers.keys()].sort(), tocados: S.tocados.slice(), pico: +pico.toFixed(4) };
}
// para conferir sem ouvir (só com ?dev): faz o som fora do tempo e mede o resultado. nome = efeito ou linha de criatura
export async function medirSom(nome, pontos = 96) {
  const r = receita(nome) || gritoDe(nome); if (!r) return null;
  const real = S.ctx, ruido = S.ruido, taxa = 44100, off = new OfflineAudioContext(1, taxa * 5, taxa);
  S.ctx = off; S.ruido = null; try { sintetizar(r.camadas, 1, r.g || 1, off.destination, 0); } finally { S.ctx = real; S.ruido = ruido; }
  const d = (await off.startRendering()).getChannelData(0); let pico = 0, soma = 0, fim = 0;
  for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > pico) pico = a; if (a > 0.003) fim = i; }
  for (let i = 0; i <= fim; i++) soma += d[i] * d[i];
  const onda = [], passo = Math.max(1, Math.ceil((fim + 1) / pontos)); for (let i = 0; i <= fim; i += passo) { let m = 0; for (let k = i; k < i + passo && k <= fim; k++) m = Math.max(m, Math.abs(d[k])); onda.push(+m.toFixed(3)); }
  return { nome, pico: +pico.toFixed(3), rms: +Math.sqrt(soma / (fim + 1)).toFixed(4), dur: +(fim / taxa).toFixed(2), arquivo: r.arquivo || null, onda };
}
