// Luz da 0.8.0: os valores ficam em content/luz.js; aqui só se confere que eles fazem sentido e que nada disso toca nas regras.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { BRILHO, ACESOS, COR_DA_HORA, COR_DA_REGIAO, FEIXE_DO_FAROL, FEIXE_DA_LUMBRA } from '../content/luz.js'; import { corDaHora, corDaRegiao } from '../client/mundo/cor.js'; import { CENARIO } from '../client/mundo/cenario-dados.js'; import { REGIOES } from '../content/regioes.js'; import { FAIXAS, faixaPara, PARECIDA } from '../content/sons.js';
test('cor por hora: o dia inteiro sem salto, meio-dia sem tinta e noite que ainda dá para ver', () => {
  let a = corDaHora(0); for (let h = 0; h <= 1.0001; h += 1 / 480) { const b = corDaHora(h); for (let k = 0; k < 2; k++) b[k].forEach((v, i) => assert.ok(Math.abs(v - a[k][i]) < (k ? 2 : 0.025), `salto às ${(h * 24).toFixed(1)}h`)); a = b; assert.ok((b[0][0] + b[0][1] + b[0][2]) / 3 > 0.5); }
  assert.ok(corDaHora(0.5)[0].every(v => v > 0.97)); assert.deepEqual(corDaHora(0), corDaHora(1)); COR_DA_HORA.forEach((l, i) => i && assert.ok(l[0] > COR_DA_HORA[i - 1][0]));
});
test('cor por região: toda região tem a sua, passa aos poucos no mesmo mapa e entra direto em outro', () => {
  for (const r of REGIOES) assert.ok(COR_DA_REGIAO[r.id], r.id); assert.equal(new Set(Object.values(COR_DA_REGIAO).map(String)).size, Object.keys(COR_DA_REGIAO).length);
  corDaRegiao('vila', 'x', 0); const meio = corDaRegiao('vulcao', 'x', 0.016)[0][1]; assert.ok(meio < COR_DA_REGIAO.vila[0][1] && meio > COR_DA_REGIAO.vulcao[0][1]); let c; for (let t = 0.05; t < 6; t += 0.05) c = corDaRegiao('vulcao', 'x', t); assert.ok(Math.abs(c[0][1] - COR_DA_REGIAO.vulcao[0][1]) < 0.002); assert.deepEqual(corDaRegiao('pico', 'y', 6.05), COR_DA_REGIAO.pico);
});
test('brilho: só peças que existem, com valores entre 0 e 1; a noite brilha mais que o dia', () => {
  for (const [k, A] of Object.entries(ACESOS)) { assert.ok(k in CENARIO, k); assert.ok(A.parte > 0 && A.parte < 0.6 && (A.forca ?? 1) <= 1, k); } assert.ok(BRILHO.dia < BRILHO.noite && BRILHO.noite <= 1); for (const f of [FEIXE_DO_FAROL, FEIXE_DA_LUMBRA]) assert.ok(f.forca <= 1 && f.longe > f.largo * 0.8);
});
test('luz é só desenho: o motor e o servidor não usam content/luz.js', () => { for (const d of ['engine', 'server']) for (const a of fs.readdirSync(d)) if (/\.m?js$/.test(a)) assert.ok(!/content\/luz|mundo\/(brilho|feixe|cor)\.js/.test(fs.readFileSync(`${d}/${a}`, 'utf8')), a); });
test('músicas: cada faixa nova tem prompt em docs, e sem o arquivo o jogo toca a parecida', () => {
  if (fs.existsSync('docs')) {   // a pasta docs não vai para o servidor
  const p = fs.readdirSync('docs/musicas-ace-step').map(a => [a.slice(3, -5), JSON.parse(fs.readFileSync('docs/musicas-ace-step/' + a, 'utf8'))]); assert.equal(p.length, 18);
  for (const [id, o] of p) { assert.ok(FAIXAS[id], id); assert.match(o.lyrics, /^\[Instrumental\]/); assert.ok(!/\bbpm\b/i.test(o.caption), id); assert.ok(o.bpm >= 60 && o.bpm <= 180 && o.duration >= 30 && o.duration <= 120, id); }
  }
  assert.equal(faixaPara({ batalha: 'lendario' }).faixa, 'lendario'); assert.equal(faixaPara({ batalha: 'lendario' }, n => n.endsWith('selvagem')).faixa, 'selvagem'); assert.equal(faixaPara({ abertura: true, regiao: 'vila' }).faixa, 'abertura'); assert.equal(faixaPara({ abertura: true }, n => n.endsWith('/vila')).faixa, 'vila'); assert.ok(PARECIDA.vitral.length);
});
