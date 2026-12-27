"""Impactos pintados: arte/efeitos/*.json (spritefx) -> client/batalha/impactos-dados.js
Uso, na pasta do jogo: .claude/skills/spritefx/.venv/Scripts/python tools/arte/impactos.py
O spritefx confere cada efeito (piscar, saltos, leitura) e para com erro se houver falha. Precisa da pasta .claude/skills/spritefx, que não vai no repositório."""
import base64, io, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
RAIZ = os.getcwd(); FX = os.path.join(RAIZ, '.claude/skills/spritefx'); SAI = os.path.join(RAIZ, 'fotos/fx')
# elemento -> (efeito, quantos quadros usar). Fogo e gelo foram testados e perderam para o acerto pintado; do raio fica a queda, sem a fumaça do fim
PECAS = {'raio': ('raio_dourado', 9)}
def faz(n):
    r = subprocess.run([sys.executable, '-m', 'fx', 'build', os.path.join(RAIZ, f'arte/efeitos/{n}.json'), '--out', SAI], cwd=FX, capture_output=True, text=True)
    if r.returncode: sys.exit(r.stdout + r.stderr)
with ThreadPoolExecutor(4) as p: list(p.map(faz, [n for n, _ in PECAS.values()]))
out = {}
for t, (n, usa) in PECAS.items():
    base = f'{SAI}/{n}/sheets/{n}'; j = json.load(open(base + '.json')); im = Image.open(base + '.png').convert('RGBA'); W, H = j['frame_size']; F = j['frames'][:usa]; im = im.crop((0, 0, W * usa, H))
    assert [(f['x'], f['y']) for f in F] == [(i * W, 0) for i in range(len(F))], n
    b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6)
    out[t] = {'w': W, 'h': H, 'ax': j['anchor'][0], 'ay': j['anchor'][1], 'n': len(F), 'ms': sum(f['duration'] for f in F), 'img': base64.b64encode(b.getvalue()).decode()}
open('client/batalha/impactos-dados.js', 'w', encoding='utf-8', newline='\n').write('// Gerado por tools/arte/impactos.py a partir de arte/efeitos/*.json. Tiras de quadros dos impactos pintados.\nexport const IMPACTOS = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print({t: (o['n'], o['ms'], len(o['img'])) for t, o in out.items()})
