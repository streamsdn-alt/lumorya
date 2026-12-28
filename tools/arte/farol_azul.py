# O farol das pinturas de entrada na mesma paleta das casas (0.20.0): o vermelho das listras, do telhado e do varandim vira índigo.
import numpy as np
from PIL import Image
from scipy import ndimage
ONDE = {'entrada-pc': (1156, 222, 1206, 393, 1189, 360), 'entrada-celular': (486, 876, 553, 1126, 531, 1074), 'batalha-campos2': (490, 154, 524, 204, 999, 999)}   # caixa do farol e, depois, o canto da casinha, que fica como está
def farol_azul(im, nome):
    x0, y0, x1, y1, cx, cy = ONDE[nome]; a = np.asarray(im.convert('RGB')).astype(float); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    caixa = (x >= x0) & (x < x1) & (y >= y0) & (y < y1) & ~((x >= cx) & (y >= cy)); m = caixa & (r > g + 14) & (r > b + 6) & (g < r * .66); m |= caixa & ndimage.binary_dilation(m, iterations=2) & (r > g + 5) & (r > b - 4) & (g < r * .82) & (r < 236); luz = a @ np.array([.3, .59, .11])
    rosa = caixa & ~m & ndimage.binary_dilation(m, iterations=2) & (r > g + 5) & (b > 110); a = np.where(rosa[..., None], luz[..., None] * np.array([.97, .97, 1.08]), a).clip(0, 255)   # a beirada rosada da listra antiga
    t = np.array([[26, 24, 58], [62, 60, 128], [96, 94, 178], [140, 138, 214]], float); k = np.clip((luz - 24) / 125, 0, .999) * 3; i = k.astype(int); f = (k - i)[..., None]
    return Image.fromarray(np.where(m[..., None], t[i] * (1 - f) + t[np.minimum(i + 1, 3)] * f, a).astype(np.uint8))
