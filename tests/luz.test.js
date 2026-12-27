// Luz da 0.8.0: os valores ficam em content/luz.js; aqui só se confere que eles fazem sentido e que nada disso toca nas regras.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { BRILHO, ACESOS, COR_DA_HORA, COR_DA_REGIAO, FEIXE_DO_FAROL } from '../content/luz.js'; import { corDaHora, corDaRegiao } from '../client/mundo/cor.js'; import { CENARIO } from '../client/mundo/cenario-dados.js'; import { REGIOES } from '../content/regioes.js'; import { FAIXAS, faixaPara, PARECIDA } from '../content/sons.js';
test('cor por hora: o dia inteiro sem salto, meio-dia sem tinta e noite que ainda dá para ver', () => {
  let a = corDaHora(0); for (let h = 0; h <= 1.0001; h += 1 / 480) { const b = corDaHora(h); for (let k = 0; k < 2; k++) b[k].forEach((v, i) => assert.ok(Math.abs(v - a[k][i]) < (k ? 2 : 0.025), `salto às ${(h * 24).toFixed(1)}h`)); a = b; assert.ok((b[0][0] + b[0][1] + b[0][2]) / 3 > 0.5); }
  assert.ok(corDaHora(0.5)[0].every(v => v > 0.97)); assert.deepEqual(corDaHora(0), corDaHora(1)); COR_DA_HORA.forEach((l, i) => i && assert.ok(l[0] > COR_DA_HORA[i - 1][0]));
});
test('cor por região: toda região tem a sua, passa aos poucos no mesmo mapa e entra direto em outro', () => {
  for (const r of REGIOES) assert.ok(COR_DA_REGIAO[r.id], r.id); assert.equal(new Set(Object.values(COR_DA_REGIAO).map(String)).size, Object.keys(COR_DA_REGIAO).length);
  corDaRegiao('vila', 'x', 0); const meio = corDaRegiao('vulcao', 'x', 0.016)[0][1]; assert.ok(meio < COR_DA_REGIAO.vila[0][1] && meio > COR_DA_REGIAO.vulcao[0][1]); let c; for (let t = 0.05; t < 6; t += 0.05) c = corDaRegiao('vulcao', 'x', t); assert.ok(Math.abs(c[0][1] - COR_DA_REGIAO.vulcao[0][1]) < 0.002); assert.deepEqual(corDaRegiao('pico', 'y', 6.05), COR_DA_REGIAO.pico);
});
test('brilho: só peças que existem, com valores entre 0 e 1; a noite brilha mais que o dia', () => {
  for (const [k, A] of Object.entries(ACESOS)) { assert.ok(k in CENARIO, k); assert.ok(A.parte > 0 && A.parte < 0.6 && (A.forca ?? 1) <= 1, k); } assert.ok(BRILHO.dia < BRILHO.noite && BRILHO.noite <= 1); for (const f of [FEIXE_DO_FAROL]) assert.ok(f.forca <= 1 && f.longe > f.largo * 0.8);
});
test('luz é só desenho: o motor e o servidor não usam content/luz.js', () => { for (const d of ['engine', 'server']) for (const a of fs.readdirSync(d)) if (/\.m?js$/.test(a)) assert.ok(!/content\/luz|mundo\/(brilho|feixe|cor)\.js/.test(fs.readFileSync(`${d}/${a}`, 'utf8')), a); });
test('músicas: cada faixa nova tem prompt em docs, e sem o arquivo o jogo toca a parecida', () => {
  if (fs.existsSync('docs')) {   // a pasta docs não vai para o servidor
  const p = fs.readdirSync('docs/musicas-ace-step').map(a => [a.slice(3, -5), JSON.parse(fs.readFileSync('docs/musicas-ace-step/' + a, 'utf8'))]); assert.equal(p.length, 18);
  for (const [id, o] of p) { assert.ok(FAIXAS[id], id); assert.match(o.lyrics, /^\[Instrumental\]/); assert.ok(!/\bbpm\b/i.test(o.caption), id); assert.ok(o.bpm >= 60 && o.bpm <= 180 && o.duration >= 30 && o.duration <= 120, id); }
  }
  assert.equal(faixaPara({ batalha: 'lendario' }).faixa, 'lendario'); assert.equal(faixaPara({ batalha: 'lendario' }, n => n.endsWith('selvagem')).faixa, 'selvagem'); assert.equal(faixaPara({ abertura: true, regiao: 'vila' }).faixa, 'abertura'); assert.equal(faixaPara({ abertura: true }, n => n.endsWith('/vila')).faixa, 'vila'); assert.ok(PARECIDA.vitral.length);
});

test('0.12.0: toda criatura tem pontos claros em cada vista de frente e de lado, para a luz aparecer à noite', async () => {
  const { ESPECIES } = await import('../content/especies.js'), { pontosDaVista, pontosDoQuadro } = await import('../client/sprites/criaturas.js'), claro = (r, g, b) => (r * 0.3 + g * 0.59 + b * 0.11) / 255 * 0.8 + Math.max(r, g, b) / 255 * 0.2;
  for (const [id, e] of Object.entries(ESPECIES)) for (let i = 0; i < e.formas.length; i++) for (const v of 'FDL') {
    const c = pontosDaVista(id, i, v).cores, n = []; for (const q of pontosDoQuadro(id, i, 0, null, v)) if (q) n.push(claro(c[q * 3 - 3], c[q * 3 - 2], c[q * 3 - 1])); n.sort((a, b) => b - a);
    assert.ok(n[Math.floor(n.length * 0.01)] >= 0.42, `${id} ${i} ${v}`); }
});
test('0.12.0: os textos novos das criaturas não mexem em número, efeito nem identificador', { skip: !fs.existsSync('docs/origem/lumorya-dados.json') && 'o documento de origem não vai para o servidor' }, async () => {
  const D = JSON.parse(fs.readFileSync('docs/origem/lumorya-dados.json', 'utf8')), { CRIATURAS } = await import('../content/dados.js'), { RETOQUES } = await import('../tools/retoques.mjs');
  for (const nome of Object.keys(RETOQUES)) { const o = D.criaturas.find(c => c.nome === nome), c = CRIATURAS.find(q => q.id === nome.toLowerCase()); assert.ok(o && c, nome); assert.equal(c.fases.length, o.fases.length); assert.equal(c.visual.length, o.fases.length, nome);
    assert.deepEqual(c.base, Object.values(o.atributos_base_luz_plena).slice(0, 4)); assert.deepEqual(c.golpes.map(g => [g.slot, g.energia, g.nivel, g.efeito, g.codigo]), o.golpes.map(g => [g.slot, g.energia, g.nivel_minimo, g.efeito, g.codigo])); }
});
test('0.13.0: a noite é clara, dura o que o relógio diz e a tela nunca fica escura', async () => {
  const { escuridao, periodoDe, ehNoite, horaDoJogo } = await import('../engine/jogador.js'), { CICLO } = await import('../content/segredos.js'), { CLIMA } = await import('../content/clima.js');
  assert.equal(CICLO.minutosPorDia, 12); assert.equal(CLIMA.janelaMin * 2, CICLO.minutosPorDia); assert.ok(Math.abs(horaDoJogo(6 * 60000) - 0.5) < 1e-9);
  for (let i = 0; i < 1440; i++) { const h = (i + 0.5) / 1440, [v] = corDaHora(h), p = periodoDe(h); assert.ok(0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2] > 0.74, `escuro às ${(h * 24).toFixed(1)}h`); assert.equal(ehNoite(h), p === 1, `${h}`); const e = escuridao(h); assert.ok(e >= 0 && e <= 1); if (h > 0.28 && h < 0.72) assert.equal(e, 0); if (h < 0.22 || h > 0.78) assert.equal(e, 1); }
});
test('0.15.0: luz na água só perto da margem, e toda flor acesa existe', async () => {
  const { aguaAbaixo } = await import('../client/mundo/agua.js'), { AGUA, HALO_LARGO, CENARIO_ACESO } = await import('../content/luz.js'), { CHAO } = await import('../engine/mundo.js');
  const m = { w: 3, h: 12, chao: new Uint8Array(36).fill(CHAO.indexOf('grama')) }; for (let i = 6 * 3; i < 36; i++) m.chao[i] = CHAO.indexOf('agua');
  assert.equal(aguaAbaixo(m, 1, 5), 6); assert.equal(aguaAbaixo(m, 1, 6 - AGUA.alcance), 6); assert.equal(aguaAbaixo(m, 1, 5 - AGUA.alcance), -1); assert.equal(aguaAbaixo(m, 9, 5), -1);
  for (const n of ['lirio_azul', 'flor_violeta', 'flor_neve', 'cacto_flor', 'flores_ouro']) assert.ok(CENARIO[n] && ACESOS[n], n); for (const v of [AGUA.forca, AGUA.brilho, AGUA.quantos, HALO_LARGO.forca, HALO_LARGO.forcaCriatura, CENARIO_ACESO]) assert.ok(v > 0 && v <= 1);
});
