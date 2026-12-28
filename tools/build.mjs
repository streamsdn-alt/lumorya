// Monta dist/Lumorya.html: um arquivo só, sem CDN, com o código legível (sem minificar). Uso: node tools/build.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const r = await build({ entryPoints: ['client/jogo.js'], bundle: true, format: 'iife', write: false, minify: true, legalComments: 'inline', target: 'es2020', charset: 'utf8' });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = readFileSync('client/index.html', 'utf8').replace('/*CSS*/', () => ['estilo', 'interface', 'lobby', 'tema'].map(n => readFileSync(`client/${n}.css`, 'utf8')).join('\n')).replace('/*JS*/', () => js);
mkdirSync('dist', { recursive: true }); writeFileSync('dist/Lumorya.html', html);
console.log('dist/Lumorya.html', (html.length / 1024).toFixed(0) + ' KB');
