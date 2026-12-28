# 0.19.1: clareia as criaturas escuras até o tom das outras da mesma luz. Contorno, olhos e riscos finos continuam escuros; só o corpo sobe.
# Lê os desenhos como estavam no commit de origem, então rodar de novo dá sempre o mesmo resultado. Uso: python tools/arte/clarear.py [folha.png]
import re, json, sys, subprocess, base64, zlib, numpy as np
from PIL import Image
from scipy import ndimage as nd
ORIGEM, ARQ = '6ee7701', 'client/sprites/vistas-dados.js'
BRASA = {'quibo': .5, 'razhi': .47, 'kezun': .52}         # corpo de carvão com peito aceso: sobe um pouco menos, para a brasa continuar mandando
FICA = {'aurivael', 'nolumei', 'vesperuon'}                 # os celestiais o dono olha um por um
txt = subprocess.run(['git', 'show', f'{ORIGEM}:{ARQ}'], capture_output=True).stdout.decode('utf8')
el = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {ESPECIES as E} from './content/especies.js'; console.log(JSON.stringify(Object.fromEntries(Object.entries(E).map(([k,v])=>[k,v.el]))))"], capture_output=True).stdout)
def lab(c):
    c = np.asarray(c, float) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    l = np.cbrt(c @ np.array([[.4122214708, .2119034982, .0883024619], [.5363325363, .6806995451, .2817188376], [.0514459929, .1073969566, .6299787005]]))
    return l @ np.array([[.2104542553, 1.9779984951, .0259040371], [.793617785, -2.428592205, .7827717662], [-.0040720468, .4505937099, -.808675766]])
def rgb(q):
    l = q @ np.array([[1, 1, 1], [.3963377774, -.1055613458, -.0894841775], [.2158037573, -.0638541728, -1.291485548]]); c = l ** 3 @ np.array([[4.0767416621, -1.2684380046, -.0041960863], [-3.3077115913, 2.6097574011, -.7034186147], [.2309699292, -.3413193965, 1.707614701]])
    c = np.clip(c, 0, 1); return np.clip(np.round(np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055) * 255), 0, 255).astype(int)
h2 = lambda s: np.array([int(s[i:i + 2], 16) for i in range(0, len(s), 2)]).reshape(-1, 3)
F = {}
for m in re.finditer(r'"?(\w+:\d)"?\'?:\s*(\[\[.*?\]),\s*"(\w+)",\s*"(\w+)",\s*"([^"]+)"\]', txt.replace("'", '"')):
    k, med, c, s, z = m.groups(); med = json.loads(med[1:]); raw = np.frombuffer(zlib.decompress(base64.b64decode(z), -15), np.uint8); v = []; i = 0
    for q in range(5): L, A = med[q * 3], med[q * 3 + 1]; v.append(raw[i:i + L * A].reshape(A, L)); i += L * A
    F[k] = dict(med=med, c=h2(c), s=h2(s), v=v)
def classes(P, cor):                                         # 0 vazio · 1 contorno · 2 risco fino ou olho · 3 corpo
    op = np.pad(P, 3) > 0; L = np.concatenate([[1.], lab(cor)[:, 0]])[np.pad(P, 3)]; k = np.where(op, 3, 0); beira = op & ~nd.binary_erosion(op, nd.generate_binary_structure(2, 1))
    M = np.where(op, L, 0); fecha = nd.grey_closing(M, size=(4, 4)); k[op & (fecha - L > .13) & (L < .42)] = 2; k[beira & (L < .42)] = 1; return k[3:-3, 3:-3]
def corpo(f, cor):
    q = lab(cor); P = f['v'][0]; k = classes(P, f['c']); return q[P[k == 3].astype(int) - 1]
med = {}; crom = {}; tomL = {}; PUXA = {'rubra': .85}; ALVO = {'rubra': .565}   # o vermelho claro demais vira rosa: sobe menos e volta para a cor de brasa
for k, f in F.items():
    q = corpo(f, f['c']); f['m'] = np.median(q[:, 0]); med.setdefault(el[k.split(':')[0]], []).append(f['m'])
alvo = {e: ALVO.get(e) or max(.62, float(np.percentile(v, 60))) for e, v in med.items()}
for e in med:
    q = np.concatenate([corpo(f, f['c']) for k, f in F.items() if el[k.split(':')[0]] == e and f['m'] > alvo[e] - .1]); c = np.hypot(q[:, 1], q[:, 2]); crom[e] = float(np.median(c)); d = q[c > np.median(c)][:, 1:].mean(0); tomL[e] = d / np.hypot(*d)
print({e: round(v, 2) for e, v in alvo.items()})
def sobe(cor, usados, alvoL, e, k):                            # devolve as cores de cada classe
    q = lab(cor); L = q[:, 0]; corpoL = L[usados]; lo, m, hi = np.percentile(corpoL, 4), np.median(corpoL), max(.93, corpoL.max()); piso = min(.47, lo + .24) if lo < .47 else lo
    u = np.clip((L - lo) / (hi - lo), 0, 1); um = max(.02, (m - lo) / (hi - lo)); g = np.clip(np.log(max(.05, (alvoL - piso) / (hi - piso))) / np.log(um), .3, 1); N = piso + (hi - piso) * u ** g; N = np.maximum(N, L)
    C = np.hypot(q[:, 1], q[:, 2]); dirc = q[:, 1:] / np.maximum(C, 1e-4)[:, None]; r = N / np.maximum(L, .08); C2 = np.minimum(C * r ** .9, np.maximum(C, .19)); falta = np.clip((crom[e] * .62 - C2) / (crom[e] * .62), 0, 1) * np.clip((r - 1) * 1.4, 0, 1)
    v = dirc * C2[:, None] * (1 - falta)[:, None] + tomL[e] * (crom[e] * .62 * falta)[:, None]
    if e in PUXA:
        w = PUXA[e] * np.clip((r - 1) * 1.6, 0, 1); Cn = np.maximum(np.hypot(v[:, 0], v[:, 1]), .15 * np.clip((r - 1) * 1.6, 0, 1) * np.clip(1.6 - N, .6, 1)); d = v / np.maximum(np.hypot(v[:, 0], v[:, 1]), 1e-4)[:, None]; d = d * (1 - w)[:, None] + np.array([.83, .56]) * w[:, None]; v = d / np.maximum(np.hypot(d[:, 0], d[:, 1]), 1e-4)[:, None] * Cn[:, None]
    corpoN = np.column_stack([N, v]); risco = q.copy(); risco[:, 0] = np.clip(L, .24, .34); risco[:, 1:] = v * .55
    return corpoN, risco
mudou = []; saida = txt
for k, f in F.items():
    sp = k.split(':')[0]; e = el[sp]; f['n'] = (f['c'], f['s'], f['v'])
    if sp in FICA or f['m'] >= alvo[e] - .06: continue
    ks = [classes(P, f['c']) for P in f['v']]; us = np.concatenate([P[c == 3] for P, c in zip(f['v'], ks)]).astype(int) - 1
    A = sobe(f['c'], us, BRASA.get(sp, alvo[e]), e, k); B = sobe(f['s'], us, max(alvo[e], .66), e, k) if np.median(lab(f['s'])[us][:, 0]) < .56 else (lab(f['s']), lab(f['s']))
    pares = sorted({(int(p), 3 if c == 3 else 2) for P, cc in zip(f['v'], ks) for p, c in zip(P.ravel(), cc.ravel()) if p}); assert len(pares) < 255; ix = {p: i + 1 for i, p in enumerate(pares)}
    nv = [np.array([[ix[(int(p), 3 if c == 3 else 2)] if p else 0 for p, c in zip(a, b)] for a, b in zip(P, cc)], np.uint8) for P, cc in zip(f['v'], ks)]
    f['n'] = (rgb(np.array([A[0 if t == 3 else 1][p - 1] for p, t in pares])), rgb(np.array([B[0 if t == 3 else 1][p - 1] for p, t in pares])), nv); mudou.append(k)
    co = zlib.compressobj(9, zlib.DEFLATED, -15); z = base64.b64encode(co.compress(b''.join(x.tobytes() for x in nv)) + co.flush()).decode(); hx = lambda c: ''.join('%02x%02x%02x' % tuple(x) for x in c)
    saida, n = re.subn(r"""(['"]?%s['"]?:\s*\[\[[^\]]*\],)[^\]]*\]""" % re.escape(k), lambda m: m.group(1) + json.dumps(hx(f['n'][0])) + ',' + json.dumps(hx(f['n'][1])) + ',' + json.dumps(z) + ']', saida, count=1); assert n == 1, k
open(ARQ, 'w', encoding='utf8', newline='\n').write(saida); print(len(F), 'formas;', len(mudou), 'clareadas:', ' '.join(mudou))
if len(sys.argv) > 1:                                        # antes em cima, depois embaixo
    por = 14; lin = -(-len(mudou) // por); T = Image.new('RGB', (por * 92, lin * 190), (238, 234, 244))
    for i, k in enumerate(mudou):
        for j, (c, P) in enumerate([(F[k]['c'], F[k]['v'][0]), (F[k]['n'][0], F[k]['n'][2][0])]):
            im = np.zeros((*P.shape, 4), np.uint8); im[P > 0, :3] = c[P[P > 0].astype(int) - 1]; im[P > 0, 3] = 255; im = Image.fromarray(im); T.paste(im, (i % por * 92 + 46 - im.width // 2, i // por * 190 + 92 * (j + 1) - im.height), im)
    T.resize((T.width * 3 // 2, T.height * 3 // 2), 0).save(sys.argv[1])
