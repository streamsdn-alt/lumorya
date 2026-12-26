// SHA-256 em JavaScript puro, para conferir a integridade da atualização baixada mesmo em página http (onde crypto.subtle não existe).
const K = new Uint32Array(64); { let n = 0; const primo = x => { for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; }; for (let x = 2; n < 64; x++) if (primo(x)) K[n++] = (Math.cbrt(x) % 1) * 2 ** 32; }
export function sha256(bytes) {
  const H = new Uint32Array(8); { let n = 0; const primo = x => { for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; }; for (let x = 2; n < 8; x++) if (primo(x)) H[n++] = (Math.sqrt(x) % 1) * 2 ** 32; }
  const l = bytes.length, total = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(total); m.set(bytes); m[l] = 0x80;
  const dv = new DataView(m.buffer); dv.setUint32(total - 8, Math.floor(l / 2 ** 29)); dv.setUint32(total - 4, (l << 3) >>> 0);
  const w = new Uint32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) { const a = w[i - 15], b = w[i - 2]; w[i] = (w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(b, 17) ^ r(b, 19) ^ (b >>> 10))) >>> 0; }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) { const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0; h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0; }
    H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
  }
  return [...H].map(x => x.toString(16).padStart(8, '0')).join('');
}
