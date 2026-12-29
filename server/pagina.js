// 0.29.0: a página em partes. dist/Lumorya.html continua sendo um arquivo só (serve para abrir sozinho); aqui o servidor separa as partes marcadas com data-p
// e entrega cada uma com o nome do próprio conteúdo (/j/cenario-1a2b3c.js). Nome igual = conteúdo igual, então o navegador guarda para sempre e, numa versão nova,
// só baixa o que mudou. A página em si nunca fica guardada: quem abre o jogo recebe sempre a lista mais nova.
import { createHash } from 'node:crypto';
import zlib from 'node:zlib';
const TIPO = { js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8' }, P = zlib.constants;
export function criarPagina(html) {
  let de = null, casca = '', soma = '', partes = new Map(), antigas = new Map();
  const guarda = (nome, ext, texto) => {
    const b = Buffer.from(texto), n = `${nome}-${createHash('sha256').update(b).digest('hex').slice(0, 12)}.${ext}`, p = partes.get(n) || antigas.get(n) || { b, tipo: TIPO[ext], br: null, gz: null };
    if (!p.br) { zlib.brotliCompress(b, { params: { [P.BROTLI_PARAM_QUALITY]: 9, [P.BROTLI_PARAM_LGWIN]: 22 } }, (e, r) => { if (!e) p.br = r; }); zlib.gzip(b, { level: 9 }, (e, r) => { if (!e) p.gz = r; }); }   // comprime uma vez só, fora da fila do jogo
    partes.set(n, p); return { n, tam: b.length };
  };
  function atual() {
    const h = html(); if (h === de) return; de = h; antigas = partes; partes = new Map(); let folha = '';   // as partes da versão anterior ainda saem: alguém pode estar no meio do download
    casca = h.replace(/<style data-p="([a-z]+)">([\s\S]*?)<\/style>/g, (_, nome, t) => { const g = guarda(nome, 'css', t); folha += `<link rel="stylesheet" href="/j/${g.n}">`; return ''; })
      .replace(/<script data-p="([a-z]+)">([\s\S]*?)<\/script>/g, (_, nome, t) => { const g = guarda(nome, 'js', t); return `<script defer src="/j/${g.n}" data-t="${g.tam}" onload="abriu(this)" onerror="falhou()"></script>`; })
      .replace('<!--folha-->', () => folha);
    soma = createHash('sha256').update(casca).digest('hex');
  }
  return {
    casca: () => { atual(); return casca; }, soma: () => { atual(); return soma; }, tamanho: () => { atual(); return Buffer.byteLength(casca); },
    servir(req, res, rota, cab) {
      if (!rota.startsWith('/j/')) return false; atual(); const p = partes.get(rota.slice(3)) || antigas.get(rota.slice(3));
      if (!p) { const b = '{"ok":false,"motivo":"Não encontrado."}'; res.writeHead(404, { ...cab, 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(b), 'Cache-Control': 'no-store' }); res.end(b); return true; }
      const quer = String(req.headers['accept-encoding'] || ''), enc = p.br && /\bbr\b/.test(quer) ? 'br' : p.gz && /\bgzip\b/.test(quer) ? 'gzip' : '', b = enc === 'br' ? p.br : enc ? p.gz : p.b;
      res.writeHead(200, { ...cab, 'Content-Type': p.tipo, 'Content-Length': b.length, 'Cache-Control': 'public, max-age=31536000, immutable', Vary: 'Accept-Encoding', ...(enc ? { 'Content-Encoding': enc } : {}) }); res.end(b); return true;
    },
  };
}
