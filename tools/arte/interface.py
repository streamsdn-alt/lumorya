# Interface: molduras, papéis de parede e símbolos pintados no Flow (arte/entrada/interface).
#   python tools/arte/interface.py   ->  client/interface.css (variáveis com as imagens). Os símbolos entram por tools/arte/cenario.py.
import os, io, base64
import numpy as np
from PIL import Image
from farol_azul import farol_azul
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); ENT = os.path.join(RAIZ, 'arte/entrada/interface')
url = lambda im, fmt, **k: (lambda b: im.save(b, fmt, **k) or f"url(data:image/{fmt.lower()};base64,{base64.b64encode(b.getvalue()).decode()})")(io.BytesIO())
saida = []
for n in ('time', 'mochila', 'mapa', 'diario', 'colecao', 'perfil', 'opcoes', 'entrada'):
    im = farol_azul(Image.open(os.path.join(ENT, 'entrada-celular.png')), 'entrada-celular') if n == 'entrada' else Image.open(os.path.join(ENT, n + '.jpg')).convert('RGB').crop((0, 0, 529, 949))   # a entrada em 4K vai à parte (entrada.py); esta é a miniatura
    im = im.resize((286, 512), Image.LANCZOS); saida.append(f'--w-{n}:{url(im, "WEBP", quality=74, method=6)}')
PX = 889 / 104   # um ponto da folha de molduras, em pixels da captura
a = np.asarray(Image.open(os.path.join(ENT, 'molduras.jpg')).convert('RGB')).astype(int)[:889]
# de noite (0.13.0): o dourado vira prata e o azul-marinho vira roxo, com a mesma luz em cada ponto
def noturna(o):
    c = o[..., :3].astype(float); r, g, b = c[..., 0], c[..., 1], c[..., 2]; l = (.3 * r + .59 * g + .11 * b)[..., None] / 255; ouro = (r - b > 14)[..., None]
    prata = np.clip(np.array([196, 208, 255]) * (l * 1.3 + .08), 0, 255); roxo = np.clip(np.array([70, 58, 140]) * (l * 2.6 + .24), 0, 255)
    return np.dstack([np.where(ouro, prata, roxo).astype(np.uint8), o[..., 3]])
NOITE = {'painel', 'quadro', 'ouro', 'noite', 'titulo', 'casa'}; escuras = []
P = dict(painel=(26, 36, 285, 294), papel=(311, 36, 578, 294), quadro=(604, 36, 863, 294), ouro=(26, 373, 285, 516), azul=(311, 373, 578, 516), noite=(604, 373, 863, 516), balao=(26, 595, 285, 862), titulo=(311, 595, 863, 685), casa=(729, 720, 863, 862))
prev = Image.new('RGB', (620, 330), (90, 140, 80)); x = 4
for n, (x0, y0, x1, y1) in P.items():
    W, H = round((x1 - x0) / PX), round((y1 - y0) / PX); o = np.zeros((H, W, 4), np.uint8)
    for j in range(H):
        for i in range(W):
            cx, cy = x0 + (i + .5) * (x1 - x0) / W, y0 + (j + .5) * (y1 - y0) / H; b = a[int(cy - 1.5):int(cy + 2.5), int(cx - 1.5):int(cx + 2.5)].reshape(-1, 3); c = np.median(b, 0); m = min(c[0], c[2]) - c[1]
            if m < 70: o[j, i] = [*c, 255]
    im = Image.fromarray(o); print(n, im.size); im4 = im.resize((W * 3, H * 3), 0); saida.append(f'--m-{n}:{url(im4, "PNG", optimize=True)}')
    if n in NOITE: escuras.append(f'--m-{n}:{url(Image.fromarray(noturna(o)).resize((W * 3, H * 3), 0), "PNG", optimize=True)}')
    e = im.resize((W * 3, H * 3), 0); prev.paste(e, (x % 600, 4 + 110 * (x // 600)), e); x += W * 3 + 8
prev.save(os.path.join(RAIZ, 'fotos/molduras.png'))
open(os.path.join(RAIZ, 'client/interface.css'), 'w', encoding='utf-8', newline='\n').write('/* Gerado por tools/arte/interface.py. Não editar à mão. */\n:root{\n' + ';\n'.join(saida) + '}\n:root.noite{\n' + ';\n'.join(escuras) + '}\n'); print(os.path.getsize(os.path.join(RAIZ, 'client/interface.css')) // 1024, 'KB')
