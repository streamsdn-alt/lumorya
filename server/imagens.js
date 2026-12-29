// Rota /imagens: as pinturas grandes que não cabem dentro da página. Só saem os nomes desta lista.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const PASTA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'imagens');
export const IMAGENS = ['entrada-pc.webp', 'entrada-celular.webp', 'icone-512.png', 'icone-192.png', 'icone-180.png', 'icone-48.png', 'icone-cheio-512.png'];
// 0.30.0: o cartão do jogo para o celular: nome, ícone e tela cheia. Não há nada guardado no aparelho além dele: cada abertura busca a página no servidor.
const icone = (nome, n, purpose) => ({ src: `/imagens/${nome}.png?1`, sizes: `${n}x${n}`, type: 'image/png', purpose });
export const CARTAO = { id: '/', name: 'Lumorya', short_name: 'Lumorya', description: 'Explore, batalhe e reacenda as luzes de Lumorya.', lang: 'pt-BR', start_url: '/', scope: '/', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], orientation: 'any', background_color: '#0b1430', theme_color: '#0b1430', categories: ['games'], icons: [icone('icone-192', 192, 'any'), icone('icone-512', 512, 'any'), icone('icone-cheio-512', 512, 'maskable')] };

// responde a um GET /imagens/...; devolve false se a rota não for daqui
export function servirImagem(req, res, rota, cabecalhos) {
  if (!rota.startsWith('/imagens/')) return false;
  const nome = rota.slice(9); let st = null; if (IMAGENS.includes(nome)) try { st = fs.statSync(path.join(PASTA, nome)); } catch (e) { st = null; }
  if (!st) { const b = '{"ok":false,"motivo":"Não encontrado."}'; res.writeHead(404, { ...cabecalhos, 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(b), 'Cache-Control': 'no-store' }); res.end(b); return true; }
  const marca = `"${st.size}-${Math.round(st.mtimeMs)}"`, cab = { ...cabecalhos, 'Content-Type': nome.endsWith('.png') ? 'image/png' : 'image/webp', 'Cache-Control': 'public, max-age=86400', ETag: marca };
  if (req.headers['if-none-match'] === marca) { res.writeHead(304, cab); res.end(); return true; }
  res.writeHead(200, { ...cab, 'Content-Length': st.size }); fs.createReadStream(path.join(PASTA, nome)).on('error', () => res.destroy()).pipe(res); return true;
}
