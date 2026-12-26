// Sobe o servidor. Configuração só por variáveis de ambiente (arquivo .env fora do repositório):
//   LY_PORTA (padrão 8797) · LY_BANCO (padrão ./dados/lumorya.db) · LY_HTML (padrão ./dist/Lumorya.html) · LY_AUDIO (padrão ./audio) · LY_PROXY=1 se houver proxy reverso na frente
import fs from 'node:fs';
import path from 'node:path';
import { abrirBanco } from './db.js';
import { criarServidor } from './servidor.js';

const porta = Number(process.env.LY_PORTA || 8797), banco = process.env.LY_BANCO || './dados/lumorya.db', arquivo = process.env.LY_HTML || './dist/Lumorya.html';
fs.mkdirSync(path.dirname(banco), { recursive: true });
let cache = { t: 0, html: '' };
const html = () => { const t = fs.statSync(arquivo).mtimeMs; if (t !== cache.t) cache = { t, html: fs.readFileSync(arquivo, 'utf8') }; return cache.html; };   // publicar versão nova = trocar o arquivo
const db = abrirBanco(banco), s = criarServidor({ db, html, audio: process.env.LY_AUDIO || './audio', confiarProxy: process.env.LY_PROXY === '1' });
s.http.listen(porta, process.env.LY_HOST || '127.0.0.1', () => console.log(`Lumorya no ar em http://${process.env.LY_HOST || '127.0.0.1'}:${porta}`));
const parar = async () => { await s.fechar(); db.fechar(); process.exit(0); };
try { process.on('SIGUSR2', () => { console.log(`aviso de atualização para ${s.manutencao(60)} pessoa(s)`); }); } catch (e) { /* o Windows não tem este sinal */ }   // deploy/instalar.sh manda este sinal um minuto antes de reiniciar
process.on('SIGTERM', parar); process.on('SIGINT', parar);
