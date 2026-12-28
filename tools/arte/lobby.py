# O cenário do lobby (a varanda no alto do farol): reduz a pintura à metade, limpa os tons e grava em client/lobby.css, dentro da página.
#   python tools/arte/lobby.py
import os, io, base64
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); s = '/* gerado por tools/arte/lobby.py */\n:root{\n'
for n in ('celular', 'pc'):
    im = Image.open(os.path.join(R, 'arte/entrada/interface/lobby-' + n + '.jpg')).convert('RGB'); im = im.resize((im.width // 2, im.height // 2), Image.BOX).quantize(160, Image.MAXCOVERAGE, dither=0).convert('RGB')
    b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, method=6); print(n, im.size, len(b.getvalue()) // 1024, 'KB'); s += '--w-lobby-' + n + ':url(data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + ');\n'
open(os.path.join(R, 'client/lobby.css'), 'w', encoding='utf8', newline='\n').write(s + '}\n')
