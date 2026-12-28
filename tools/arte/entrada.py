# A pintura da tela de entrada em 4K: um ponto da arte vira 3x3 pontos da tela, sem borrar.
#   python tools/arte/entrada.py   ->  imagens/entrada-pc.webp (4128x2304) e imagens/entrada-celular.webp (2304x4128)
import os
from PIL import Image, ImageFilter
from farol_azul import farol_azul
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); os.makedirs(os.path.join(R, 'imagens'), exist_ok=True)
for n in ('entrada-pc', 'entrada-celular'):
    im = farol_azul(Image.open(os.path.join(R, 'arte/entrada/interface', n + '.png')), n).filter(ImageFilter.UnsharpMask(1.0, 90, 2))
    im = im.resize((im.width * 3, im.height * 3), Image.NEAREST); f = os.path.join(R, 'imagens', n + '.webp'); im.save(f, 'WEBP', quality=82, method=6); print(n, im.size, os.path.getsize(f) // 1024, 'KB')
