# Põe as pinturas de batalha em client/pinturas-dados.js, sem mexer nas que já existem:
#   python tools/arte/pinturas.py campo=arte/entrada/cenario/batalha-campos2.png
# Só ficam as pinturas de FICA; o que não é usado no Lumorya sai do arquivo.
import sys, os, re, io, base64
from PIL import Image
from farol_azul import farol_azul, ONDE
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); SAIDA = os.path.join(RAIZ, 'client', 'pinturas-dados.js'); FICA = ['campo', 'bosque', 'lago', 'vulcao', 'canion', 'pico', 'ruinas', 'fenda', 'altar', 'galeria', 'salao', 'torre']
t = open(SAIDA, encoding='utf-8').read(); B = dict(re.findall(r"^  ([a-z_0-9]+): '([^']+)'", t[t.index('export const BATALHAS'):], re.M)); G = re.search(r"export const GOLPES = '([^']+)'", t).group(1)
for a in sys.argv[1:]:
    k, p = a.split('=', 1); n = os.path.basename(p)[:-4]; im = Image.open(os.path.join(RAIZ, p)).convert('RGB'); im = (farol_azul(im, n) if n in ONDE else im).resize((560, 560), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=80, method=6); B[k] = base64.b64encode(b.getvalue()).decode()
with open(SAIDA, 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Gerado por tools/arte/pinturas.py. Não editar à mão. Imagens em webp (base64).\nexport const ARENAS = {};\nexport const BATALHAS = {\n')
    for k in FICA: f.write(f"  {k}: '{B[k]}',\n")
    f.write(f"}};\nexport const GOLPES = '{G}';   // 10 desenhos (linhas) × 4 quadros\n")
print({k: len(v) // 1024 for k, v in B.items() if k in FICA}, os.path.getsize(SAIDA) // 1024, 'KB')
