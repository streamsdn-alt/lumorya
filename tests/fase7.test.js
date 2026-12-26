// Fase 7 (batalha): o efeito de cada golpe, o impacto, a tensão da captura, a opção de reduzir tremor e flashes,
// a fala de entrada dos mestres e a vida que a tela mostra durante o turno. O que é só desenho é conferido em tools/fotos-fase7.mjs.
import test from 'node:test';
import { ELEMENTOS, STATUS } from '../content/regras.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HABILIDADES, VISUAL_DO_ELEMENTO, GOLPES_DE_RAIO } from '../content/habilidades.js';
import { DESAFIADORES } from '../content/desafios.js';
import { CAVALEIRO } from '../content/segredos.js';
import { REGIOES } from '../content/regioes.js';
import { VISUAIS, FX, lancar, impacto, estrelas, passoEfeitos, tremorAgora, zerarEfeitos, calmoDe, tensaoDaCaixa, desenharEfeitos, duracaoDoGolpe, carga, batida, poeira,
  CONDICOES, desenharCondicao, desenharEscudo, desenharCansaco, pulsoDaCondicao, sinalDeAtributo, sinalDeCura, sinalDeEscudo } from '../client/batalha/efeitos.js';
import { criarBatalha, resolverTurno, acaoIA, ativo, vidaAntes, substituir } from '../engine/combate.js';
import { criar } from '../engine/criatura.js';
import { criarRng } from '../engine/rng.js';

// uma tela de mentira, que só conta o que foi pintado (os desenhos são feitos de retângulos)
const telaFalsa = () => { const c = { n: 0, cores: new Set(), fillStyle: '', globalAlpha: 1, fillRect(x, y, w, h) { assert.ok([x, y, w, h].every(Number.isFinite), 'retângulo com número de verdade'); if (w > 0 && h > 0) { c.n++; c.cores.add(c.fillStyle); } }, save() {}, restore() {}, translate() {} }; return c; };

test('batalha: cada golpe aponta para o efeito do seu tipo — os dez tipos têm desenho próprio, Luta inclusive (1.16)', () => {
  assert.deepEqual(VISUAIS, ['labareda', 'onda', 'folhas', 'pedras', 'gelo', 'raio', 'vento', 'sombra', 'metal', 'luta']);
  const usados = new Set();
  for (const [id, h] of Object.entries(HABILIDADES)) {
    if (!h.el) { assert.equal(h.visual, null, `${id}: golpe sem elemento não tem efeito de elemento`); continue; }
    assert.ok(VISUAIS.includes(h.visual), `${id} aponta para "${h.visual}"`); usados.add(h.visual);
    assert.equal(h.visual, GOLPES_DE_RAIO.includes(id) ? 'raio' : VISUAL_DO_ELEMENTO[h.el], id);
  }
  assert.deepEqual([...usados].sort(), [...VISUAIS].sort(), 'os dez efeitos são usados por algum golpe');
  for (const id of GOLPES_DE_RAIO) { assert.ok(HABILIDADES[id], id); assert.ok(['raio', 'vento'].includes(HABILIDADES[id].el), `${id}: raio é golpe de Raio (ou de Vento)`); }
  for (const el of Object.keys(ELEMENTOS)) assert.ok(VISUAIS.includes(VISUAL_DO_ELEMENTO[el]), el + ': todo tipo sabe que efeito usa');
  assert.equal(new Set(Object.values(VISUAL_DO_ELEMENTO)).size, Object.keys(ELEMENTOS).length, 'nenhum tipo reaproveita o desenho de outro');
  assert.equal(VISUAL_DO_ELEMENTO.luta, 'luta'); assert.equal(HABILIDADES.soquinho.visual, 'luta');
});

test('batalha: no acerto a cena congela 60 ms e a câmera treme 3 px; no crítico, o dobro', () => {
  zerarEfeitos(); FX.calmo = false;
  impacto(false); assert.equal(FX.pare, 0.06); assert.equal(FX.forca, 3); assert.ok(FX.tremor > 0);
  let maior = 0; for (let t = 0; t < 1; t += 0.007) { const [x, y] = tremorAgora(t); assert.ok(Number.isInteger(x) && Number.isInteger(y), 'pixel inteiro'); maior = Math.max(maior, Math.abs(x), Math.abs(y)); }
  assert.ok(maior <= 3 && maior >= 2, `tremor de até 3 px (deu ${maior})`);
  impacto(true); assert.equal(FX.pare, 0.12); assert.equal(FX.forca, 6);
  maior = 0; for (let t = 0; t < 1; t += 0.007) maior = Math.max(maior, ...tremorAgora(t).map(Math.abs)); assert.ok(maior <= 6 && maior >= 5, `no crítico, até 6 px (deu ${maior})`);
  // o congelamento acaba sozinho, contando o tempo de verdade, e o tremor também
  for (let i = 0; i < 8; i++) passoEfeitos(0, 0.016); assert.equal(FX.pare, 0);
  for (let i = 0; i < 30; i++) passoEfeitos(0.016, 0.016); assert.equal(FX.tremor, 0); assert.deepEqual(tremorAgora(0.3), [0, 0]);
  // 1.16: o golpe forte (supremo) pesa mais que o crítico: congela um pouco mais e treme até 8 px; com a opção de reduzir, não treme
  impacto(false, true); assert.equal(FX.pare, 0.14); assert.equal(FX.forca, 8); assert.ok(FX.tremor > 0.34);
  maior = 0; for (let t = 0; t < 1; t += 0.007) maior = Math.max(maior, ...tremorAgora(t).map(Math.abs)); assert.ok(maior <= 8 && maior >= 7, `no golpe forte, até 8 px (deu ${maior})`);
  zerarEfeitos(); FX.calmo = true; impacto(false, true); assert.equal(FX.forca, 0); assert.equal(FX.tremor, 0); FX.calmo = false;
});

test('batalha: com "reduzir tremor e flashes" a câmera não treme e o clarão do raio não acende', async () => {
  zerarEfeitos(); FX.calmo = true;
  impacto(true); assert.equal(FX.forca, 0); assert.equal(FX.tremor, 0); assert.deepEqual(tremorAgora(0.1), [0, 0]); assert.equal(FX.pare, 0.12, 'o acerto continua congelando a cena');
  const p = lancar('raio', { x: 50, y: 150 }, { x: 150, y: 90 }); for (let i = 0; i < 60; i++) passoEfeitos(0.016, 0.016); await p; assert.equal(FX.clarao, 0);
  zerarEfeitos(); FX.calmo = false; const q = lancar('raio', { x: 50, y: 150 }, { x: 150, y: 90 }); let viu = 0; for (let i = 0; i < 40; i++) { passoEfeitos(0.016, 0.016); viu = Math.max(viu, FX.clarao); } await q; assert.ok(viu > 0.2, 'sem a opção, o raio acende a tela');
  // a escolha guardada vale mais que o aparelho; sem escolha, vale o que o aparelho pede
  assert.equal(calmoDe({ calmo: true }, false), true); assert.equal(calmoDe({ calmo: false }, true), false);
  assert.equal(calmoDe({}, true), true); assert.equal(calmoDe({}, false), false); assert.equal(calmoDe(null, undefined), false); assert.equal(calmoDe({ calmo: 'sim' }, false), false);
});

test('batalha: os dez efeitos saem, chegam ao alvo e somem; enquanto a cena está congelada, eles não andam', async () => {
  for (const tipo of VISUAIS) {
    zerarEfeitos(); FX.calmo = false; let chegou = false; const p = lancar(tipo, { x: 60, y: 160 }, { x: 150, y: 80 }).then(() => { chegou = true; });
    assert.equal(FX.lista.length, 1, tipo);
    for (let i = 0; i < 10; i++) passoEfeitos(0, 0.016); await Promise.resolve(); assert.equal(chegou, false, `${tipo}: parado, não chega`); assert.equal(FX.lista[0].t, 0);
    let passos = 0; while (FX.lista.length && passos < 100) { passoEfeitos(0.016, 0.016); passos++; } await p;
    assert.ok(chegou && passos * 16 >= 300 && passos * 16 <= 500, `${tipo}: chega em ${passos * 16} ms`);
    assert.ok(FX.parts.length >= 8, `${tipo}: estoura em partículas (${FX.parts.length})`);
    assert.ok(FX.marcas.length >= 4, `${tipo}: o acerto deixa a estrela, o anel e o rastro do tipo (${FX.marcas.length} marcas)`);
    const c = telaFalsa(); desenharEfeitos(c, 0.3); assert.ok(c.n > 20, `${tipo}: o acerto se desenha`);
    for (let i = 0; i < 90; i++) passoEfeitos(0.016, 0.016); assert.equal(FX.parts.length, 0, `${tipo}: as partículas somem`); assert.equal(FX.marcas.length, 0, `${tipo}: as marcas somem`);
  }
  // cada tipo tem um rastro só dele no alvo, e o disparo de cada um se desenha do começo ao fim (físico e mágico)
  const rastros = new Set();
  for (const tipo of VISUAIS) {
    zerarEfeitos(); FX.calmo = false; const p = lancar(tipo, { x: 60, y: 160 }, { x: 150, y: 80 }); let pintou = 0;
    while (FX.lista.length) { passoEfeitos(0.016, 0.016); const c = telaFalsa(); desenharEfeitos(c, FX.lista.length ? FX.lista[0].t : 0.4); pintou += c.n; } await p;
    assert.ok(pintou > 60, `${tipo}: o disparo aparece (${pintou} retângulos)`);
    const proprio = FX.marcas.map(m => m.tipo).filter(t => !['estrela', 'anel', 'corte'].includes(t)); assert.ok(proprio.length >= 1, `${tipo}: deixa um rastro próprio`); rastros.add(proprio[proprio.length - 1]);
    zerarEfeitos(); const f = lancar(tipo, { x: 150, y: 80 }, { x: 60, y: 160 }, true); assert.ok(Math.abs(FX.lista[0].dur - duracaoDoGolpe(tipo, true)) < 1e-9 && duracaoDoGolpe(tipo, true) < duracaoDoGolpe(tipo, false));
    for (let i = 0; i < 30; i++) { passoEfeitos(0.016, 0.016); desenharEfeitos(telaFalsa(), i * 0.016); } await f;
  }
  assert.equal(rastros.size, VISUAIS.length, 'dez rastros diferentes: ' + [...rastros].join(', ')); assert.equal(duracaoDoGolpe(null, true), 0);
  // golpe físico: o efeito é curto, junto do alvo
  zerarEfeitos(); const f = lancar('pedras', { x: 60, y: 160 }, { x: 150, y: 80 }, true); assert.ok(FX.lista[0].dur < 0.3 && FX.lista[0].de.x > 100); for (let i = 0; i < 30; i++) passoEfeitos(0.016, 0.016); await f;
  // golpe sem efeito (de corpo) não trava a batalha
  zerarEfeitos(); await lancar(null, { x: 0, y: 0 }, { x: 1, y: 1 }); assert.equal(FX.lista.length, 0);
});

test('batalha: nunca há mais de 90 partículas de efeito, mesmo com golpes sem parar (celular simples)', () => {
  zerarEfeitos(); FX.calmo = false; let maior = 0, marcas = 0;
  for (let i = 0; i < 600; i++) { if (i % 4 === 0) lancar(VISUAIS[(i / 4) % VISUAIS.length], { x: 60, y: 160 }, { x: 150, y: 80 }, i % 8 === 0, (i / 4) % 3); if (i % 20 === 0) pulsoDaCondicao(Object.keys(STATUS)[(i / 20) % 6], 150, 80); passoEfeitos(0.016, 0.016); maior = Math.max(maior, FX.parts.length); marcas = Math.max(marcas, FX.marcas.length); }
  assert.ok(maior <= 90, `máximo visto: ${maior}`); assert.ok(marcas <= 28, `no máximo 28 marcas ao mesmo tempo (deu ${marcas})`);
  // 1.16: com "reduzir tremor e flashes" o teto de partículas cai pela metade
  zerarEfeitos(); FX.calmo = true; maior = 0;
  for (let i = 0; i < 300; i++) { if (i % 4 === 0) lancar(VISUAIS[(i / 4) % VISUAIS.length], { x: 60, y: 160 }, { x: 150, y: 80 }, false, 2); passoEfeitos(0.016, 0.016); maior = Math.max(maior, FX.parts.length); }
  assert.ok(maior <= 45, `no modo calmo, máximo visto: ${maior}`); FX.calmo = false;
  zerarEfeitos(); assert.equal(FX.lista.length + FX.parts.length, 0);
});

test('golpe forte: três disparos de uma vez, explosão e pilar de luz no acerto, e o dobro de estilhaços; no modo calmo, sem o pilar', async () => {
  const marcasDe = async (grau, calmo) => { zerarEfeitos(); FX.calmo = calmo; const p = lancar('labareda', { x: 60, y: 160 }, { x: 150, y: 80 }, false, grau); let pintou = 0; while (FX.lista.length) { const c = telaFalsa(); desenharEfeitos(c, FX.lista[0].t); pintou = Math.max(pintou, c.n); passoEfeitos(0.016, 0.016); } await p; return { tipos: FX.marcas.map(m => m.tipo), partes: FX.parts.length, pintou }; };
  const comum = await marcasDe(0, false), forte = await marcasDe(2, false), calmo = await marcasDe(2, true);
  assert.ok(!comum.tipos.includes('explosao') && !comum.tipos.includes('pilar'));
  assert.ok(forte.tipos.includes('explosao') && forte.tipos.includes('pilar') && forte.tipos.length > comum.tipos.length, forte.tipos.join());
  assert.ok(forte.partes > comum.partes, `mais estilhaços (${forte.partes} contra ${comum.partes})`); assert.ok(forte.pintou > comum.pintou * 1.25, `o disparo forte é maior na tela (${forte.pintou} contra ${comum.pintou})`);
  assert.ok(calmo.tipos.includes('explosao') && !calmo.tipos.includes('pilar'), 'reduzir tremor e flashes tira o pilar de luz'); FX.calmo = false;
  // a preparação do golpe forte é maior que a do comum, e os sinais curtos (corte, poeira, setas, cura, escudo) aparecem e somem sozinhos
  for (const [nome, faz] of [['carga', () => carga('gelo', 60, 140, 0.2, 0)], ['carga forte', () => carga('gelo', 60, 140, 0.4, 2)], ['batida', () => batida(150, 80, 1)], ['poeira', () => poeira(60, 160)], ['sobe', () => sinalDeAtributo(60, 140, true)], ['cai', () => sinalDeAtributo(60, 140, false)], ['cura', () => sinalDeCura(60, 140)], ['escudo', () => sinalDeEscudo(60, 140)]]) {
    zerarEfeitos(); faz(); assert.ok(FX.marcas.length >= 1, nome); let pintou = 0; for (let i = 0; i < 70 && FX.marcas.length; i++) { const c = telaFalsa(); desenharEfeitos(c, i * 0.016); pintou += c.n; passoEfeitos(0.016, 0.016); }
    assert.ok(pintou > 20, `${nome}: aparece (${pintou})`); assert.equal(FX.marcas.length, 0, `${nome}: some sozinho`);
  }
});

// um corpo de mentira na tela, como o que a cena calcula do contorno do desenho
const corpoFalso = lado => ({ x: 100, y0: 60, y1: 100, esq: 82, dir: 118, chao: 100, lado, topo: [84, 89, 94, 100, 106, 111, 116].map((x, i) => [x, 62 + Math.abs(i - 3) * 3]), lados: [[84, 72], [116, 72], [82, 81], [118, 81], [85, 90], [115, 90]] });
test('condições: toda condição das regras tem a sua marca na criatura, dos dois lados, viva no tempo e mais contida no modo calmo', () => {
  assert.deepEqual(Object.keys(CONDICOES).sort(), Object.keys(STATUS).sort(), 'uma marca para cada condição, e nenhuma sobrando');
  const figuras = new Set();
  for (const id of Object.keys(STATUS)) for (const lado of [-1, 1]) {
    const quadros = new Set(); let total = 0, calmo = 0; const cores = new Set();
    for (let i = 0; i < 40; i++) { const c = telaFalsa(), b = corpoFalso(lado), regs = []; c.fillRect = (x, y, w, h) => { assert.ok([x, y, w, h].every(Number.isFinite), `${id}: número de verdade`); assert.ok(Number.isInteger(x) && Number.isInteger(y) && Number.isInteger(w) && Number.isInteger(h), `${id}: pixel inteiro (${x}, ${y}, ${w}, ${h})`); if (w > 0 && h > 0) { regs.push([x, y, w, h].join()); cores.add(c.fillStyle); assert.ok(x > 40 && x < 160 && y > 10 && y < 112, `${id}: o sinal fica junto do corpo (${x}, ${y})`); } };
      desenharCondicao(c, id, b, i * 0.11, false, false); desenharCondicao(c, id, b, i * 0.11, true, false); total += regs.length; quadros.add(regs.join(';'));
      const k = telaFalsa(); desenharCondicao(k, id, b, i * 0.11, false, true); desenharCondicao(k, id, b, i * 0.11, true, true); calmo += k.n; assert.equal(c.globalAlpha, 1, `${id}: devolve a tela opaca`); }
    assert.ok(total / 40 >= 12, `${id}: dá para ver (${Math.round(total / 40)} retângulos por quadro)`); assert.ok(quadros.size >= (id === 'sangramento' ? 6 : 12), `${id}: se mexe (${quadros.size} quadros diferentes em 40)`);   // o sangramento é o sinal simples: riscos parados e uma gota
    assert.ok(cores.size >= 2, `${id}: mais de uma cor`); assert.ok(calmo > 0 && calmo <= total, `${id}: no modo calmo continua aparecendo, com as mesmas peças ou menos`);
    if (lado > 0) figuras.add([...cores].sort().join());
  }
  assert.equal(figuras.size, Object.keys(STATUS).length, 'cada condição com as suas cores: não dá para confundir uma com a outra');
  // veneno e gelo tingem o corpo; gelo para de respirar; sono respira devagar; atordoamento balança
  assert.ok(CONDICOES.veneno.tom && CONDICOES.congelamento.tom && !CONDICOES.queimadura.tom); assert.ok(CONDICOES.congelamento.parada && CONDICOES.sono.lenta && CONDICOES.atordoamento.bamba);
  // condição desconhecida não derruba o desenho
  desenharCondicao(telaFalsa(), 'nao_existe', corpoFalso(1), 1, true);
  for (const lado of [-1, 1]) { const c = telaFalsa(); desenharEscudo(c, corpoFalso(lado), 0.5); assert.ok(c.n >= 8, 'protegido: o arco do escudo'); let suor = 0; for (let i = 0; i < 20; i++) { const k = telaFalsa(); desenharCansaco(k, corpoFalso(lado), i * 0.1); suor += k.n; } assert.ok(suor > 10, 'vida baixa: a gota de suor'); }
});

test('condições: cada uma tem o seu pulso (quando pega, quando dói, quando trava), que some sozinho e não passa do teto', () => {
  const assinaturas = new Set();
  for (const id of Object.keys(STATUS)) {
    zerarEfeitos(); FX.calmo = false; pulsoDaCondicao(id, 100, 80, 102, 1); assert.ok(FX.marcas.length + FX.parts.length > 0, `${id}: o pulso aparece`); assinaturas.add(FX.marcas.map(m => m.tipo).join() + '|' + FX.parts.slice(0, 2).map(p => p.cor).join());
    let pintou = 0; for (let i = 0; i < 60; i++) { const c = telaFalsa(); desenharEfeitos(c, i * 0.016); pintou += c.n; passoEfeitos(0.016, 0.016); }
    assert.ok(pintou > 30, `${id}: o pulso se desenha (${pintou})`); assert.equal(FX.marcas.length + FX.parts.length, 0, `${id}: some em menos de um segundo`);
  }
  assert.equal(assinaturas.size, Object.keys(STATUS).length, 'seis pulsos diferentes');
  zerarEfeitos(); for (let i = 0; i < 60; i++) for (const id of Object.keys(STATUS)) pulsoDaCondicao(id, 100, 80); assert.ok(FX.parts.length <= 90 && FX.marcas.length <= 28); zerarEfeitos();
});

test('condições na cena: a marca anda com os eventos do turno e não vaza (o fluxo liga em "status" e desliga em "passou", "acordou", "desmaiou" e "troca")', () => {
  const fluxo = fs.readFileSync(new URL('../client/batalha/fluxo.js', import.meta.url), 'utf8'), cena = fs.readFileSync(new URL('../client/batalha/cena.js', import.meta.url), 'utf8');
  const bloco = t => { const i = fluxo.indexOf(`e.t === '${t}'`); assert.ok(i > 0, t); return fluxo.slice(i, fluxo.indexOf('\n    else if', i + 10)); };
  assert.match(bloco('status'), /a\.cond = e\.id/); assert.match(bloco('status'), /pulsoDaCondicao\(e\.id/); assert.match(bloco('sofre'), /pulsoDaCondicao\(e\.id/); assert.match(bloco('travado'), /pulsoDaCondicao\(e\.id/);
  assert.match(bloco('passou'), /a\.cond = null/); assert.match(bloco('passou'), /e\.t === 'acordou'/); assert.match(bloco('desmaiou'), /semSinais\(a\)/); assert.match(bloco('troca'), /semSinais\(a\)/); assert.match(bloco('protege'), /a\.escudo = true/);
  assert.match(fluxo, /const semSinais = a => \{ a\.cond = null; a\.escudo = false; \};/);
  assert.match(fluxo, /function montar\(o\) \{[^]*?resetCena\(\);[^]*?sinais\(\);/, 'batalha nova começa com os sinais do estado novo');
  assert.match(cena, /const novo = \(\) => \(\{[^}]*cond: null, escudo: false, fraca: false \}\)/, 'a cena zerada não guarda condição');
  assert.match(cena, /export function resetCena\(\) \{ Object\.assign\(A\.meu, novo\(\)/);
});

test('captura: a cada tremida o som fica mais agudo e a tela mais escura, sem nunca apagar de vez; no sucesso, estrelas', () => {
  const t = [0, 1, 2].map(tensaoDaCaixa);
  assert.equal(t[0].tom, 1); assert.ok(t[0].tom < t[1].tom && t[1].tom < t[2].tom); assert.ok(t[2].tom <= 1.4);
  assert.ok(t[0].escuro < t[1].escuro && t[1].escuro < t[2].escuro); assert.ok(t[0].escuro >= 0.2 && t[2].escuro <= 0.72);
  assert.ok(tensaoDaCaixa(9).escuro <= 0.72);
  zerarEfeitos(); estrelas(100, 100); assert.equal(FX.parts.filter(p => p.estrela).length, 14);
  FX.escuroAlvo = 0.66; for (let i = 0; i < 60; i++) passoEfeitos(0.016, 0.016); assert.ok(Math.abs(FX.escuro - 0.66) < 0.01);
  FX.escuroAlvo = 0; for (let i = 0; i < 60; i++) passoEfeitos(0.016, 0.016); assert.ok(FX.escuro < 0.01, 'a tela volta a clarear');
});

test('mestres: cada um tem a fala curta da faixa de entrada, e o Cavaleiro também', () => {
  for (const d of [...DESAFIADORES, CAVALEIRO]) { assert.equal(typeof d.entrada, 'string', d.id); assert.ok(d.entrada.length >= 6 && d.entrada.length <= 30, `${d.id}: "${d.entrada}"`); }
  assert.equal(new Set(DESAFIADORES.map(d => d.entrada)).size, DESAFIADORES.length, 'falas diferentes');
  for (const d of DESAFIADORES) assert.ok(d.visual && d.visual.pele, `${d.id} tem retrato`);
});

test('batalha: a vida mostrada volta ao começo do turno e chega à vida de verdade evento por evento', () => {
  let turnos = 0, comTroca = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const rng = criarRng(seed), s = criarBatalha('npc', [criar('lumis', 12, { id: 'a' }), criar('gotal', 12, { id: 'b' })], [criar('cascal', 12, { id: 'c' }), criar('nimbu', 12, { id: 'd' })]);
    for (let n = 0; n < 60 && !s.fim; n++) {
      if (s.pendente.length) { for (const l of [...s.pendente]) substituir(s, l, s.lados[l].time.findIndex(m => m.hp > 0)); continue; }
      const antes = [0, 1].map(l => ativo(s, l).hp), quem = [0, 1].map(l => ativo(s, l).id);
      const acoes = [0, 1].map(l => { const outro = s.lados[l].time.findIndex((m, i) => m.hp > 0 && i !== s.lados[l].ativo); return n % 7 === 3 && l === 0 && outro >= 0 ? { t: 'troca', i: outro } : acaoIA(s, l, rng, 1); });
      const ev = resolverTurno(s, acoes, rng), ver = vidaAntes(s, ev);
      const trocou = [0, 1].map(l => ev.some(e => e.t === 'troca' && e.lado === l));
      for (const l of [0, 1]) if (!trocou[l]) assert.equal(ver[l], antes[l], `semente ${seed}, turno ${n}, lado ${l}: começa na vida de antes do turno`); else { comTroca++; assert.equal(ativo(s, l).id !== quem[l], true); }
      // andando evento por evento, a vida mostrada nunca fica negativa e termina igual à de verdade
      const anda = [...ver]; let depoisDaTroca = [!trocou[0], !trocou[1]];
      for (const e of ev) { if (e.t === 'troca') depoisDaTroca[e.lado] = true; else if (e.t === 'dano' && depoisDaTroca[e.lado]) anda[e.lado] -= e.v; else if (e.t === 'cura' && depoisDaTroca[e.lado]) anda[e.lado] += e.v; assert.ok(anda[0] >= 0 && anda[1] >= 0); }
      for (const l of [0, 1]) assert.equal(anda[l], ativo(s, l).hp, `semente ${seed}, turno ${n}, lado ${l}: termina na vida de verdade`);
      turnos++;
    }
  }
  assert.ok(turnos > 150 && comTroca > 10, `${turnos} turnos, ${comTroca} com troca`);
  // não muda o estado
  const s = criarBatalha('npc', [criar('lumis', 9, { id: 'a' })], [criar('cascal', 9, { id: 'c' })]), ev = resolverTurno(s, [acaoIA(s, 0, criarRng(3), 1), acaoIA(s, 1, criarRng(4), 1)], criarRng(5)), foto = JSON.stringify(s.lados);
  vidaAntes(s, ev); assert.equal(JSON.stringify(s.lados), foto);
});

test('fundo da batalha: toda região tem cores e algo voando na frente; cinzas no Vulcão, neve no Pico e folhas na Floresta', async () => {
  const { FUNDO, PERTO } = await import('../client/batalha/fundo.js');
  for (const r of REGIOES) { assert.ok(FUNDO[r.id], `fundo de ${r.id}`); assert.equal(FUNDO[r.id].length, 5); assert.ok(PERTO[r.id] && PERTO[r.id].n >= 6 && PERTO[r.id].n <= 30, `partículas de ${r.id}`); }
  assert.ok(FUNDO.arena && PERTO.arena);
  assert.equal(PERTO.vulcao.nome, 'cinzas'); assert.equal(PERTO.pico.nome, 'neve'); assert.equal(PERTO.bosque.nome, 'folhas');
  const cores = new Set(Object.values(FUNDO).flat().concat(Object.values(PERTO).flatMap(p => p.cores))); assert.ok(cores.size > 20);
  for (const id of Object.keys(FUNDO)) assert.ok(new Set([...FUNDO[id], ...PERTO[id].cores]).size <= 32, `${id}: até 32 cores por conjunto`);
});

test('fase 7 não mexe em progresso: os arquivos de efeito e de fundo não importam a Sessao nem o jogador', () => {
  for (const arq of ['client/batalha/efeitos.js', 'client/batalha/fundo.js', 'client/batalha/entrada.js', 'client/batalha/cena.js']) {
    const t = fs.readFileSync(new URL('../' + arq, import.meta.url), 'utf8');
    assert.ok(!/engine\/sessao|engine\/jogador|J\.pedir|\.caixotas|localStorage\.setItem/.test(t), arq);
  }
});
