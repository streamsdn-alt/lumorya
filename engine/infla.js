// Descompacta "deflate" na hora, sem esperar (o navegador só tem a versão que demora): é assim que as camadas do lumeiro cabem no arquivo único.
const BL = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], XL = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const BD = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], ORDEM = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
function arvore(tam) { const n = new Uint16Array(16), de = new Uint16Array(16), s = new Uint16Array(tam.length); for (const t of tam) n[t]++; n[0] = 0; for (let i = 1; i < 16; i++) de[i] = de[i - 1] + n[i - 1]; tam.forEach((t, i) => { if (t) s[de[t]++] = i; }); return { n, s }; }
export function infla(b, total) {
  const out = new Uint8Array(total); let p = 0, bit = 0, o = 0, fim = 0;
  const le = n => { let v = 0; for (let i = 0; i < n; i++) { v |= ((b[p] >> bit) & 1) << i; if (++bit === 8) { bit = 0; p++; } } return v; };
  const simbolo = a => { let c = 0, k = 0, i = 0; for (let t = 1; t < 16; t++) { c |= (b[p] >> bit) & 1; if (++bit === 8) { bit = 0; p++; } const n = a.n[t]; if (c - n < k) return a.s[i + c - k]; i += n; k = (k + n) << 1; c <<= 1; } throw new Error('pacote de desenhos quebrado'); };
  while (!fim) {
    fim = le(1); const tipo = le(2);
    if (tipo === 0) { if (bit) { bit = 0; p++; } const n = b[p] | (b[p + 1] << 8); p += 4; out.set(b.subarray(p, p + n), o); p += n; o += n; continue; }
    let L, D;
    if (tipo === 1) { L = arvore(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); D = arvore(Array(30).fill(5)); }
    else { const nl = le(5) + 257, nd = le(5) + 1, nc = le(4) + 4, c = Array(19).fill(0); for (let i = 0; i < nc; i++) c[ORDEM[i]] = le(3); const C = arvore(c), t = []; while (t.length < nl + nd) { const s = simbolo(C); if (s < 16) t.push(s); else { const v = s === 16 ? t[t.length - 1] : 0; for (let n = s === 16 ? 3 + le(2) : s === 17 ? 3 + le(3) : 11 + le(7); n--;) t.push(v); } } L = arvore(t.slice(0, nl)); D = arvore(t.slice(nl)); }
    for (;;) { const s = simbolo(L); if (s < 256) out[o++] = s; else if (s === 256) break; else { const n = BL[s - 257] + le(XL[s - 257]), d = simbolo(D), v = BD[d] + le(d < 4 ? 0 : (d >> 1) - 1); for (let i = 0; i < n; i++, o++) out[o] = out[o - v]; } }
  }
  return out;
}
