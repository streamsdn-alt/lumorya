# Arte das Galerias do Farol (arte/entrada/galerias → client/mundo/galeria-dados.js): python tools/arte/galerias.py [previa.png]
# Cada peça vira um webp sem perda com fundo transparente. Medidas em pontos: dois por pixel do mundo (o Guardião da batalha, um por ponto da cena).
import sys, os, io, base64
import numpy as np
from PIL import Image
from scipy import ndimage
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); ENT = os.path.join(RAIZ, 'arte', 'entrada', 'galerias'); SAIDA = os.path.join(RAIZ, 'client', 'mundo', 'galeria-dados.js')
FOLHAS = {
  'cristais-espelhos.png': [('cristal', 60), ('cristal_aceso', 60), ('espelho_d', 60), ('espelho_e', 60)],
  'porta-fogueira-grade.png': [('porta', 92), ('porta_aberta', 92), ('fogueira', 56), ('grade', 92)],
  'enfeites.png': [('coluna', 74), ('braseiro', 72), ('sol', 150), ('entulho', 46)],
}
def abre(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
def recorta(a, alto, vira=False, ref=None):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = ~((np.minimum(r, b) - g > 60) & (np.minimum(r, b) > 110))
    lab, q = ndimage.label(m, np.ones((3, 3))); tam = ndimage.sum(m, lab, range(1, q + 1)); m = np.isin(lab, [i + 1 for i, t in enumerate(tam) if t > 60])
    ys, xs = np.where(m); s = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); a, m = a[s].astype(float), m[s]
    sobra = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; perto = ndimage.binary_dilation(~m, iterations=6) & m; tira = np.where(perto & (sobra > 16), sobra * .95, 0); a[..., 0] -= tira; a[..., 2] -= tira
    H, W = m.shape; h = alto if ref is None else max(1, round(H * ref)); w = max(1, round(W * h / H)); f = lambda z: np.asarray(Image.fromarray(z.astype(np.float32)).resize((w, h), Image.BOX))
    peso = f(m * 1.); c = np.stack([f(a[..., k] * m) for k in range(3)], -1) / np.maximum(peso, .01)[..., None]; q = peso > .5
    suave = np.stack([ndimage.gaussian_filter(c[..., k], .8) for k in range(3)], -1); c = np.clip(c + (c - suave) * .5 * ndimage.binary_erosion(q)[..., None], 0, 255)
    o = np.dstack([c, q * 255.]).astype(np.uint8); o[~q] = 0; return Image.fromarray(o[:, ::-1] if vira else o, 'RGBA')
pecas = {}
for fl, L in FOLHAS.items():
    a = abre(os.path.join(ENT, fl))
    for i, (n, alto) in enumerate(L): x, y = i % 2 * 512, i // 2 * 512; pecas[n] = recorta(a[y:y + 512, x:x + 512], alto)
# piso e parede: texturas que se repetem, sem a linha rosa entre as quatro
a = abre(os.path.join(ENT, 'piso-parede.png'))
for n, x, y, lado in (('piso', 0, 0, 96), ('piso_ouro', 512, 0, 96), ('parede', 0, 512, 96), ('parede_nicho', 512, 512, 96)):
    q = a[y + 6:y + 506, x + 6:x + 504]; pecas[n] = Image.fromarray(q.astype(np.uint8)).resize((lado, lado), Image.LANCZOS).convert('RGBA')
# o Guardião, sempre na mesma escala; virado para a esquerda, para encarar quem luta com ele
for n, p in (('guardiao0', '../chefe/guardiao.png'), ('guardiao1', 'guardiao-apagado.png'), ('guardiao2', 'guardiao-furia.png')): pecas[n] = recorta(abre(os.path.join(ENT, p)), 0, True, 116 / 922)
with open(SAIDA, 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Gerado por tools/arte/galerias.py. Não editar à mão. [largura, altura, webp em base64]\nexport const PECAS = {\n')
    for n, im in pecas.items(): b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, method=6); f.write(f"  {n}: [{im.width}, {im.height}, '{base64.b64encode(b.getvalue()).decode()}'],\n")
    f.write('};\n')
print({n: im.size for n, im in pecas.items()}, os.path.getsize(SAIDA) // 1024, 'KB')
if len(sys.argv) > 1:
    o = Image.new('RGB', (620, 420), (60, 90, 70)); x = y = alto = 0
    for im in pecas.values():
        if x + im.width + 6 > 620: x, y, alto = 0, y + alto + 6, 0
        o.paste(im, (x + 3, y + 3), im); x += im.width + 6; alto = max(alto, im.height)
    o.resize((1240, 840), 0).save(sys.argv[1])
