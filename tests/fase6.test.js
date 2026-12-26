// Fase 6 (som): volumes guardados no aparelho, escolha da música, receitas dos efeitos e a rota /audio do servidor.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirBanco } from '../server/db.js';
import { criarServidor } from '../server/servidor.js';
import { caminhoSeguro } from '../server/audio.js';
import { criarRng } from '../engine/rng.js';
import { volumes, variarTom, faixaPara, ambientePara, pisoDe, gritoDe, receita, EFEITOS, FAIXAS, PRIORIDADE, PARECIDA, VINHETAS, LINHAS, TOM, TOM_DA_FORMA, VOLUME_PADRAO, PEDIDO_MUSICA, ARQUIVOS_ESPERADOS, COMO_SOA, somDoGolpe } from '../content/sons.js';
import { REGIOES } from '../content/regioes.js';
import { HABILIDADES } from '../content/habilidades.js';
import { ESPECIES } from '../content/especies.js';

test('som: sem nada guardado valem os volumes de fábrica, e nada começa mudo', () => {
  assert.deepEqual(volumes(undefined), { ...VOLUME_PADRAO, mudo: false });
  assert.deepEqual(volumes({}), { ...VOLUME_PADRAO, mudo: false });
  assert.deepEqual(volumes('lixo'), { ...VOLUME_PADRAO, mudo: false });
});
test('som: a Config antiga do aparelho continua valendo (quem tinha desligado o som do rugido segue sem som)', () => {
  const antiga = { autoChecar: true, temConta: true, vibrar: false, som: false };   // como a 1.7.0 gravava
  assert.equal(volumes(antiga).mudo, true);
  assert.equal(volumes({ autoChecar: true, temConta: true, som: true }).mudo, false);
  assert.equal(volumes({ autoChecar: true, temConta: true }).mudo, false);
  assert.equal(volumes({ som: false, mudo: false }).mudo, false, 'a escolha nova vale mais que a antiga');
});
test('som: volumes guardados são lidos como estão, e valor estranho volta ao de fábrica', () => {
  const v = volumes({ vol: { geral: 0.35, musica: 0, efeitos: 1, ambiente: 0.5 }, mudo: true });
  assert.deepEqual(v, { geral: 0.35, musica: 0, efeitos: 1, ambiente: 0.5, mudo: true });
  const r = volumes({ vol: { geral: 7, musica: -3, efeitos: 'alto', ambiente: null } });
  assert.deepEqual(r, { geral: 1, musica: 0, efeitos: VOLUME_PADRAO.efeitos, ambiente: VOLUME_PADRAO.ambiente, mudo: false });
  assert.equal(volumes({ vol: { geral: NaN } }).geral, VOLUME_PADRAO.geral);
});
test('som: cada efeito varia o tom em até 8%, e varia de verdade', () => {
  const rng = criarRng(6); let min = 9, max = 0;
  for (let i = 0; i < 10000; i++) { const t = variarTom(rng); min = Math.min(min, t); max = Math.max(max, t); assert.ok(t >= 1 - TOM && t <= 1 + TOM); }
  assert.equal(TOM, 0.08); assert.ok(min < 0.93 && max > 1.07, `faixa pequena demais: ${min} a ${max}`);
});

test('música: cada região tem a sua faixa; casas usam a da vila abafada; a Arena usa a dos mestres mais baixa', () => {
  for (const r of REGIOES.filter(q => q.id !== 'arena' && q.id !== 'arena2')) assert.deepEqual(faixaPara({ regiao: r.id }), { faixa: COMO_SOA[r.id] || r.id, ganho: 1, abafada: false }, r.id);
  // 1.16: as regiões da Ilha do Vitral tocam a faixa da região da Ilha do Farol com que mais se parecem (nenhuma música nova foi gerada)
  for (const r of REGIOES.filter(q => q.mapa === 'ilha2' && q.id !== 'arena2')) { assert.ok(COMO_SOA[r.id], r.id + ' sem faixa'); assert.equal(REGIOES.find(q => q.id === COMO_SOA[r.id]).mapa, 'ilha1', r.id); }
  assert.deepEqual(faixaPara({ regiao: 'arena2' }), faixaPara({ regiao: 'arena' }));
  assert.deepEqual(faixaPara({ regiao: 'vila', sala: 'casa_treinador' }), { faixa: 'vila', ganho: 0.75, abafada: true });
  assert.deepEqual(faixaPara({ regiao: 'arena' }), { faixa: 'desafiador', ganho: 0.5, abafada: false });
  assert.equal(faixaPara({ regiao: null }).faixa, 'vila', 'antes de entrar em qualquer região toca a vila');
});
test('música: batalha selvagem, mestre e boss têm faixas próprias, e a batalha vale mais que o lugar', () => {
  for (const b of ['selvagem', 'desafiador', 'boss']) assert.equal(faixaPara({ batalha: b, regiao: 'vulcao', sala: null }).faixa, b);
  assert.equal(faixaPara({ batalha: 'selvagem', regiao: 'vila', sala: 'loja' }).abafada, false);
});
test('música: região sem faixa própria usa a mais parecida que existir; sem nenhuma, silêncio', () => {
  const so = lista => n => lista.includes(n.replace('musicas/', ''));
  assert.equal(faixaPara({ regiao: 'bosque' }, so(['vila', 'lago'])).faixa, 'lago');
  assert.equal(faixaPara({ regiao: 'bosque' }, so(['vila'])).faixa, 'vila');
  assert.equal(faixaPara({ regiao: 'pico' }, so(['vila', 'ruinas'])).faixa, 'ruinas');
  assert.equal(faixaPara({ batalha: 'boss' }, so(['vila', 'selvagem'])).faixa, 'selvagem');
  assert.equal(faixaPara({ regiao: 'campo' }, () => false).faixa, null);
  assert.equal(faixaPara({ batalha: 'boss' }, so(['vila'])).faixa, null, 'música de vila não serve para batalha');
  for (const [id, lista] of Object.entries(PARECIDA)) { assert.ok(FAIXAS[id]); for (const f of lista) assert.ok(FAIXAS[f] && f !== id); }
});
test('música: as 11 faixas existem, todas com o seu pedido, e a prioridade cobre todas', () => {
  assert.equal(Object.keys(FAIXAS).length, 11);
  assert.deepEqual([...PRIORIDADE].sort(), Object.keys(FAIXAS).sort());
  assert.deepEqual(PRIORIDADE.slice(0, 4), ['vila', 'selvagem', 'boss', 'desafiador']);
  for (const f of Object.values(FAIXAS)) assert.match(f.pedido, /\d+ bpm$/);
  assert.match(PEDIDO_MUSICA, /^instrumental 16-bit console RPG soundtrack/); assert.match(PEDIDO_MUSICA, /no vocals$/);
});
test('som de fundo: só na rua, fora de batalha e se o arquivo existir', () => {
  assert.equal(ambientePara({ regiao: 'lago' }), 'lago');
  assert.equal(ambientePara({ regiao: 'lago', sala: 'loja' }), null);
  assert.equal(ambientePara({ regiao: 'lago', batalha: 'selvagem' }), null);
  assert.equal(ambientePara({ regiao: 'lago' }, () => false), null);
});
test('passos: o piso sai do chão da região, e dentro de casa é madeira', () => {
  for (const r of REGIOES) assert.match(pisoDe(r.chao, null), /^(grama|pedra|neve|madeira)$/, r.id); assert.equal(pisoDe('deque', null), 'madeira', 'o deque do Vitral soa como madeira');
  assert.equal(pisoDe('neve', null), 'neve'); assert.equal(pisoDe('calcada', 'loja'), 'madeira'); assert.equal(pisoDe(undefined, null), 'grama');
  for (const p of ['grama', 'pedra', 'neve', 'madeira']) assert.ok(receita('passo_' + p));
});

test('efeitos: toda receita dá para tocar (tempo, volume e frequências com valores sãos)', () => {
  const conferir = (nome, r) => {
    assert.ok(r.camadas.length > 0, nome);
    for (const k of r.camadas) {
      assert.ok(k.dur > 0 && k.dur <= 3 && k.ini >= 0 && k.ini <= 4, `${nome}: tempo`);
      assert.ok(k.vol > 0 && k.vol <= 0.45, `${nome}: volume ${k.vol}`);
      if (k.onda === 'ruido') assert.ok(k.filtro, `${nome}: ruído sem filtro`); else { assert.match(k.onda, /^(square|sawtooth|triangle|sine)$/); assert.ok(k.f0 >= 20 && k.f0 <= 6000 && k.f1 >= 20 && k.f1 <= 6000, `${nome}: frequência`); }
      if (k.filtro) assert.ok(/^(lowpass|highpass|bandpass)$/.test(k.filtro[0]) && k.filtro[1] > 0 && k.filtro[2] > 0);
    }
  };
  for (const [nome, r] of Object.entries(EFEITOS)) conferir(nome, r);
  for (const sp of LINHAS) conferir('grito de ' + sp, gritoDe(sp));
  assert.equal(receita('nao_existe'), null); assert.equal(gritoDe('nao_existe'), null);
});
test('efeitos: há um golpe para cada elemento usado pelas habilidades, e as quatro vinhetas', () => {
  for (const h of Object.values(HABILIDADES)) if (h.el && h.tipo !== 'suporte') assert.ok(EFEITOS[somDoGolpe(h.el)], 'falta o som do golpe de ' + h.el);   // 1.16: os 10 tipos soam como a família deles; Luta soa como golpe de corpo
  assert.equal(somDoGolpe('rubra'), 'golpe_fogo'); assert.equal(somDoGolpe('anil'), 'golpe_agua'); assert.equal(somDoGolpe('ambar'), 'golpe_terra'); assert.equal(somDoGolpe('dourada'), 'golpe_ar'); assert.equal(somDoGolpe(null), 'troca');
  for (const v of VINHETAS) assert.match(EFEITOS[v].arquivo, /^vinhetas\//);
  for (const n of ['clique', 'moeda', 'fala', 'aviso', 'porta', 'bau', 'rugido', 'motor', 'captura', 'evolucao', 'vitoria', 'nivel', 'dano', 'critico']) assert.ok(EFEITOS[n], n);
});
test('gritos: um por linha (17), todos diferentes, e as formas 2 e 3 mais graves', () => {
  assert.equal(LINHAS.length, 17); assert.deepEqual(LINHAS, Object.keys(ESPECIES));
  const vistos = new Set();
  for (const sp of LINHAS) { const g = gritoDe(sp); assert.equal(g.arquivo, 'gritos/' + sp); vistos.add(JSON.stringify(g.camadas)); assert.deepEqual(gritoDe(sp), g, 'o grito de uma linha é sempre o mesmo'); }
  assert.equal(vistos.size, 17);
  assert.equal(TOM_DA_FORMA[0], 1); assert.ok(TOM_DA_FORMA[1] < 1 && TOM_DA_FORMA[2] < TOM_DA_FORMA[1]);
});
test('arquivos esperados: só nomes simples, nas pastas que o servidor entrega', () => {
  assert.equal(new Set(ARQUIVOS_ESPERADOS).size, ARQUIVOS_ESPERADOS.length);
  for (const a of ARQUIVOS_ESPERADOS) assert.ok(caminhoSeguro('/x', a + '.mp3'), a);
});

// ---------- a rota /audio ----------
const cru = (porta, caminho, cab = {}) => new Promise((ok, erro) => {   // pedido com o caminho exatamente como escrito (o fetch arrumaria os "..")
  const r = http.request({ host: '127.0.0.1', port: porta, path: caminho, method: 'GET', headers: cab }, res => { const p = []; res.on('data', d => p.push(d)); res.on('end', () => ok({ status: res.statusCode, cab: res.headers, corpo: Buffer.concat(p) })); });
  r.on('error', erro); r.end();
});
async function subirComSons(comPasta = true) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bw-som-')), pasta = path.join(tmp, 'audio');
  for (const p of ['musicas', 'efeitos', 'entrada', 'segredos']) fs.mkdirSync(path.join(pasta, p), { recursive: true });
  fs.writeFileSync(path.join(pasta, 'musicas', 'vila.mp3'), Buffer.from('ID3-musica-da-vila'));
  fs.writeFileSync(path.join(pasta, 'efeitos', 'porta.ogg'), Buffer.from('OggS-porta'));
  fs.writeFileSync(path.join(pasta, 'musicas', 'notas.txt'), 'SEGREDO: não é som');
  fs.writeFileSync(path.join(pasta, 'musicas', '.oculto.mp3'), 'SEGREDO: oculto');
  fs.writeFileSync(path.join(pasta, 'musicas', 'Nome Com Espaço.mp3'), 'SEGREDO: nome fora do padrão');
  fs.writeFileSync(path.join(pasta, 'entrada', 'bruto.mp3'), 'SEGREDO: ainda não tratado');
  fs.writeFileSync(path.join(pasta, 'segredos', 'x.mp3'), 'SEGREDO: pasta desconhecida');
  fs.writeFileSync(path.join(pasta, 'solto.mp3'), 'SEGREDO: fora das pastas');
  fs.writeFileSync(path.join(tmp, 'segredo.txt'), 'SEGREDO: fora da pasta de áudio');
  fs.writeFileSync(path.join(tmp, 'segredo.mp3'), 'SEGREDO: mp3 fora da pasta de áudio');
  const db = abrirBanco(), s = criarServidor({ db, rng: criarRng(1), ...(comPasta ? { audio: pasta } : {}) });
  await new Promise(ok => s.http.listen(0, '127.0.0.1', ok));
  return { tmp, pasta, porta: s.http.address().port, fim: async () => { await s.fechar(); db.fechar(); fs.rmSync(tmp, { recursive: true, force: true }); } };
}
test('/audio: entrega o som pedido com o tipo certo e a lista do que existe', async () => {
  const S = await subirComSons(); try {
    const m = await cru(S.porta, '/audio/musicas/vila.mp3');
    assert.equal(m.status, 200); assert.equal(m.cab['content-type'], 'audio/mpeg'); assert.equal(m.corpo.toString(), 'ID3-musica-da-vila'); assert.equal(m.cab['x-content-type-options'], 'nosniff');
    const o = await cru(S.porta, '/audio/efeitos/porta.ogg'); assert.equal(o.status, 200); assert.equal(o.cab['content-type'], 'audio/ogg');
    const de = await cru(S.porta, '/audio/musicas/vila.mp3', { 'If-None-Match': m.cab.etag }); assert.equal(de.status, 304); assert.equal(de.corpo.length, 0);
    const i = await cru(S.porta, '/audio/indice.json'); assert.equal(i.status, 200);
    assert.deepEqual(JSON.parse(i.corpo.toString()), { ok: true, arquivos: ['efeitos/porta.ogg', 'musicas/vila.mp3'] }, 'só os sons de nome simples, nas pastas conhecidas');
    assert.equal((await cru(S.porta, '/audio/musicas/falta.mp3')).status, 404);
  } finally { await S.fim(); }
});
test('/audio: não dá para sair da pasta nem pedir o que não é som', async () => {
  const S = await subirComSons(); try {
    const tentativas = [
      '/audio/../segredo.txt', '/audio/../segredo.mp3', '/audio/musicas/../../segredo.mp3', '/audio/musicas/../../segredo.txt',
      '/audio/%2e%2e/segredo.mp3', '/audio/musicas/%2e%2e/%2e%2e/segredo.mp3', '/audio/musicas/..%2f..%2fsegredo.mp3', '/audio/musicas/..%5c..%5csegredo.mp3',
      '/audio/musicas/..\\..\\segredo.mp3', '/audio//segredo.mp3', '/audio/' + S.tmp.replace(/\\/g, '/') + '/segredo.mp3', '/audio/musicas//vila.mp3',
      '/audio/musicas/notas.txt', '/audio/musicas/.oculto.mp3', '/audio/musicas/Nome%20Com%20Espa%C3%A7o.mp3', '/audio/entrada/bruto.mp3', '/audio/segredos/x.mp3', '/audio/solto.mp3',
      '/audio/musicas/vila.mp3%00.txt', '/audio/musicas/vila.mp3/', '/audio/musicas/vila.mp3/..', '/audio/musicas', '/audio/', '/audio', '/audio/MUSICAS/VILA.MP3',
      '/audio/musicas/vila.mp3%2f..%2f..%2f..%2fsegredo.mp3', '/audio/....//segredo.mp3', '/audio/musicas/a/b/c.mp3',
    ];
    for (const c of tentativas) {
      const r = await cru(S.porta, c);
      assert.ok(r.status === 404 || r.status === 400, `${c} respondeu ${r.status}`);
      assert.ok(!r.corpo.toString().includes('SEGREDO'), `${c} vazou um arquivo`);
    }
    for (const metodo of ['POST', 'PUT', 'DELETE']) { const r = await new Promise(ok => { const q = http.request({ host: '127.0.0.1', port: S.porta, path: '/audio/musicas/vila.mp3', method: metodo }, res => { res.resume(); res.on('end', () => ok(res.statusCode)); }); q.end(); }); assert.ok(r >= 400, metodo); }
    assert.ok(fs.existsSync(path.join(S.pasta, 'musicas', 'vila.mp3')), 'nada foi apagado');
  } finally { await S.fim(); }
});
test('/audio: atalho (link) para fora da pasta não é entregue', async t => {
  const S = await subirComSons(); try {
    try { fs.symlinkSync(path.join(S.tmp, 'segredo.mp3'), path.join(S.pasta, 'musicas', 'atalho.mp3'), 'file'); } catch (e) { return t.skip('este sistema não deixa criar atalho sem permissão especial'); }
    const r = await cru(S.porta, '/audio/musicas/atalho.mp3'); assert.equal(r.status, 404); assert.ok(!r.corpo.toString().includes('SEGREDO'));
  } finally { await S.fim(); }
});
test('/audio: sem pasta de sons configurada a rota não existe, e o resto do servidor segue igual', async () => {
  const S = await subirComSons(false); try {
    assert.equal((await cru(S.porta, '/audio/indice.json')).status, 404);
    assert.equal((await cru(S.porta, '/audio/musicas/vila.mp3')).status, 404);
    assert.equal((await cru(S.porta, '/saude')).status, 200);
  } finally { await S.fim(); }
});
test('caminhoSeguro: aceita só "pasta conhecida/nome-simples.extensão de som"', () => {
  const base = path.join(os.tmpdir(), 'bw-audio-base');
  assert.equal(caminhoSeguro(base, 'musicas/vila.mp3'), path.join(base, 'musicas', 'vila.mp3'));
  assert.equal(caminhoSeguro(base, 'gritos/mulbi.ogg'), path.join(base, 'gritos', 'mulbi.ogg'));
  for (const ruim of ['../x.mp3', 'musicas/../x.mp3', 'musicas/x.txt', 'musicas/x', 'musicas/.x.mp3', 'x.mp3', 'outra/x.mp3', 'musicas/a/b.mp3', '/musicas/x.mp3', 'musicas\\x.mp3', 'musicas/x.mp3\0', 'musicas/X.mp3', 'musicas/x.MP3', '', null, undefined, 42, 'C:/x.mp3', 'musicas/x.mp3.exe', 'musicas/' + 'a'.repeat(80) + '.mp3'])
    assert.equal(caminhoSeguro(base, ruim), null, String(ruim));
});
