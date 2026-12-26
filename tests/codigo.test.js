// Guardas sobre o próprio código-fonte (não sobre as regras do jogo).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const arquivos = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? arquivos(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);

// O código do jogo é escrito em linhas longas, com vários comandos por linha. Um comentário "//" no meio de uma dessas linhas desliga, sem erro nenhum,
// tudo o que vem depois. Foi assim que a 1.13.0 foi ao ar com os atalhos de Time e Itens do mapa sem função. Comentário vai no fim da linha.
test('código: nenhum comentário no meio da linha engole comandos', () => {
  const engole = /[;})] +\/\/ .*(\$\('#[A-Za-z]+'\)\.|[A-Za-z_.]+ = \(?[a-z]*\)? =>|; (await|return|if \(|const |let |for \()|\); [A-Za-z_$.]+\()/, achados = [];
  for (const f of ['client', 'engine', 'server', 'content'].flatMap(arquivos)) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (engole.test(l)) achados.push(`${f}:${i + 1}`); });
  assert.deepEqual(achados, []);
  assert.ok(engole.test("  $('#a').onclick = () => f();   // nota $('#b').onclick = () => g();"), 'a guarda reconhece o defeito que já aconteceu');
});
