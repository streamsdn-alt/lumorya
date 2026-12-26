// Rota /audio: entrega as músicas e os efeitos que estão na pasta audio/ do projeto, e a lista do que existe.
// Só sai arquivo de som, só das pastas conhecidas e só com nome simples: não há como pedir nada de fora dela.
import fs from 'node:fs';
import path from 'node:path';
import { PASTAS, FORMATOS } from '../content/sons.js';

const TIPO = { mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav' };
const NOME = new RegExp(`^(${PASTAS.join('|')})/[a-z0-9][a-z0-9_-]{0,60}\\.(${FORMATOS.join('|')})$`);
const MAX = 12 * 1024 * 1024;   // nenhum som do jogo chega perto disso

// O caminho no disco de um pedido como "musicas/vila.mp3", ou null se o pedido não for exatamente um som de uma pasta conhecida.
export function caminhoSeguro(base, pedido) {
  if (typeof pedido !== 'string' || !NOME.test(pedido)) return null;
  const raiz = path.resolve(base), alvo = path.resolve(raiz, pedido);
  return alvo.startsWith(raiz + path.sep) ? alvo : null;
}

export function criarAudio(base) {
  let lista = { t: 0, arquivos: [] };
  // o que existe agora (olha a pasta de novo no máximo a cada 15 segundos: publicar um som novo é só pôr o arquivo lá)
  const arquivos = () => {
    if (Date.now() - lista.t < 15000) return lista.arquivos;
    const out = [];
    for (const p of PASTAS) { let nomes = []; try { nomes = fs.readdirSync(path.join(base, p)); } catch (e) { continue; } for (const n of nomes) if (caminhoSeguro(base, `${p}/${n}`)) out.push(`${p}/${n}`); }
    lista = { t: Date.now(), arquivos: out.sort() }; return lista.arquivos;
  };
  // responde a um GET /audio/...; devolve false se a rota não for daqui
  function servir(req, res, rota, cabecalhos) {
    if (!rota.startsWith('/audio/')) return false;
    const pedido = rota.slice(7), nao = () => { const b = '{"ok":false,"motivo":"Não encontrado."}'; res.writeHead(404, { ...cabecalhos, 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(b), 'Cache-Control': 'no-store' }); res.end(b); };
    if (pedido === 'indice.json') { const b = JSON.stringify({ ok: true, arquivos: arquivos() }); res.writeHead(200, { ...cabecalhos, 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(b), 'Cache-Control': 'no-store' }); res.end(b); return true; }
    const alvo = caminhoSeguro(base, pedido); let st = null;
    try { st = alvo && fs.lstatSync(alvo); } catch (e) { st = null; }
    if (!st || !st.isFile() || st.size > MAX) { nao(); return true; }   // lstat: atalho para fora da pasta não vale
    const marca = `"${st.size}-${Math.round(st.mtimeMs)}"`, cab = { ...cabecalhos, 'Content-Type': TIPO[pedido.split('.').pop()], 'Cache-Control': 'public, max-age=3600', ETag: marca };
    if (req.headers['if-none-match'] === marca) { res.writeHead(304, cab); res.end(); return true; }
    res.writeHead(200, { ...cab, 'Content-Length': st.size });
    fs.createReadStream(alvo).on('error', () => res.destroy()).pipe(res);
    return true;
  }
  return { arquivos, servir };
}
