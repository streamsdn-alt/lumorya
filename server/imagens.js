// Rota /imagens: as pinturas grandes que não cabem dentro da página. Só saem os nomes desta lista.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const PASTA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'imagens');
export const IMAGENS = ['entrada-pc.webp', 'entrada-celular.webp'];

// responde a um GET /imagens/...; devolve false se a rota não for daqui
export function servirImagem(req, res, rota, cabecalhos) {
  if (!rota.startsWith('/imagens/')) return false;
  const nome = rota.slice(9); let st = null; if (IMAGENS.includes(nome)) try { st = fs.statSync(path.join(PASTA, nome)); } catch (e) { st = null; }
  if (!st) { const b = '{"ok":false,"motivo":"Não encontrado."}'; res.writeHead(404, { ...cabecalhos, 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(b), 'Cache-Control': 'no-store' }); res.end(b); return true; }
  const marca = `"${st.size}-${Math.round(st.mtimeMs)}"`, cab = { ...cabecalhos, 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400', ETag: marca };
  if (req.headers['if-none-match'] === marca) { res.writeHead(304, cab); res.end(); return true; }
  res.writeHead(200, { ...cab, 'Content-Length': st.size }); fs.createReadStream(path.join(PASTA, nome)).on('error', () => res.destroy()).pipe(res); return true;
}
