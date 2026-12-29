// 0.30.0: levar uma imagem do jogo para fora: compartilhar pelo aparelho, quando ele deixa, ou guardar o arquivo. Nada passa pelo servidor.
export const arquivo = async (cv, nome) => new File([await new Promise(r => cv.toBlob(r, 'image/png'))], nome, { type: 'image/png' });
export const podeCompartilhar = arq => { try { return !!(navigator.canShare && navigator.canShare({ files: [arq] })); } catch (e) { return false; } };
export function guardar(arq) { const u = URL.createObjectURL(arq), a = Object.assign(document.createElement('a'), { href: u, download: arq.name }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
// devolve 'foi', 'desistiu' ou 'nao' (o aparelho não deixou)
export async function compartilhar(arq) { if (!podeCompartilhar(arq)) return 'nao'; try { await navigator.share({ files: [arq], title: 'Lumorya' }); return 'foi'; } catch (e) { return e.name === 'AbortError' ? 'desistiu' : 'nao'; } }
