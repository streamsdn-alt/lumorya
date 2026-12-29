// Monta dist/Lumorya.html: um arquivo só, sem CDN. Uso: node tools/build.mjs
// A arte pesada sai em pedaços próprios (data-p): o servidor (server/pagina.js) entrega cada um separado, e o navegador guarda o que não mudou de uma versão para outra.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const PESADOS = { pessoas: 'client/sprites/treinador-dados.js', galeria: 'client/mundo/galeria-dados.js', pinturas: 'client/pinturas-dados.js', vistas: 'client/sprites/vistas-dados.js', cenario: 'client/mundo/cenario-dados.js' };
const base = { bundle: true, format: 'iife', write: false, minify: !process.env.LEGIVEL, legalComments: 'inline', target: 'es2020', charset: 'utf8' }, limpa = t => t.replace(/<\/script/g, '<\\/script').trim();
const nomes = {};
const separa = { name: 'separa', setup(b) { for (const [nome, f] of Object.entries(PESADOS)) b.onLoad({ filter: new RegExp(f.split('/').pop().replace('.', '\\.') + '$') }, () => ({ contents: `export const { ${nomes[nome].join(', ')} } = globalThis.LYD_${nome};`, loader: 'js' })); } };
const partes = await Promise.all(Object.entries(PESADOS).map(async ([nome, f]) => { const r = await build({ ...base, entryPoints: [f], globalName: 'LYD_' + nome }); nomes[nome] = Object.keys(await import('../' + f)); return [nome, limpa(r.outputFiles[0].text)]; }));
partes.push(['jogo', limpa((await build({ ...base, entryPoints: ['client/jogo.js'], plugins: [separa] })).outputFiles[0].text)]);
const css = ['estilo', 'interface', 'lobby', 'tema'].map(n => readFileSync(`client/${n}.css`, 'utf8')).join('\n');
const html = readFileSync('client/index.html', 'utf8').replace('/*CSS*/', () => css).replace('<!--partes-->', () => partes.map(([n, t]) => `<script data-p="${n}">${t}</script>`).join('\n'));
mkdirSync('dist', { recursive: true }); writeFileSync('dist/Lumorya.html', html);
console.log('dist/Lumorya.html', (html.length / 1024).toFixed(0) + ' KB', partes.map(([n, t]) => n + ' ' + (t.length / 1024).toFixed(0)).join(' · '));
