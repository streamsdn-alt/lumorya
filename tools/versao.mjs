// Troca a versão do jogo em todos os lugares de uma vez e registra as novidades que aparecem para o jogador.
//   node tools/versao.mjs 1.4.0 "Primeira novidade" "Segunda novidade"
import fs from 'node:fs';
const [nova, ...itens] = process.argv.slice(2); if (!/^\d+\.\d+\.\d+$/.test(nova || '') || !itens.length) { console.error('uso: node tools/versao.mjs 1.4.0 "novidade" ["novidade" …]'); process.exit(1); }
const ed = (arq, f) => { const t = fs.readFileSync(arq, 'utf8'), n = f(t); if (n === t) throw new Error('nada mudou em ' + arq); fs.writeFileSync(arq, n); };
const velha = fs.readFileSync('content/versao.js', 'utf8').match(/VERSAO_JOGO = '([\d.]+)'/)[1], hoje = new Date().toISOString().slice(0, 10);
ed('content/versao.js', t => t.replace(`VERSAO_JOGO = '${velha}'`, `VERSAO_JOGO = '${nova}'`).replace('export const NOVIDADES = [\n', `export const NOVIDADES = [\n  { versao: '${nova}', data: '${hoje}', itens: ${JSON.stringify(itens).replace(/"/g, "'").replace(/','/g, "', '")} },\n`));
ed('content/regras.js', t => t.replace(`VERSAO = '${velha}'`, `VERSAO = '${nova}'`));
ed('package.json', t => t.replace(`"version": "${velha}"`, `"version": "${nova}"`));
ed('package-lock.json', t => { let n = 0; return t.replace(new RegExp(`"version": "${velha.replace(/\./g, '\\.')}"`, 'g'), m => n++ < 2 ? `"version": "${nova}"` : m); });
ed('README.md', t => t.replace(`# Lumorya ${velha}`, `# Lumorya ${nova}`));
console.log(velha, '→', nova);
