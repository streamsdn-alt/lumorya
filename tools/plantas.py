# Plantas das ilhas de Lumorya: python tools/plantas.py [1 2]  →  docs/plantas/
# As peças deste rascunho são provisórias (arte/provisorio); a arte final sai do Flow. Posições em quadrados, norte em cima.
import re, sys, os, base64, zlib, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); S = 8; G = 2; Q = S // G
src = open(os.path.join(RAIZ, 'arte/provisorio/pecas-de-rascunho.js'), encoding='utf-8').read()
CEN = {m[1]: (int(m[2]), int(m[3]), m[4]) for m in re.finditer(r"^  (\w+): \[(\d+),(\d+),'([0-9a-f]*)'\]", src, re.M)}
PTS = np.frombuffer(zlib.decompress(base64.b64decode(re.search(r"PONTOS = '([^']+)'", src)[1]), -15), np.uint8); ONDE = {}; n = 0
for k, (w, h, _) in CEN.items(): ONDE[k] = n; n += w * h
CACHE = {}
def peca(nome, larg=None, cor=None):   # larg em tiles
    ch = (nome, larg, cor)
    if ch in CACHE: return CACHE[ch]
    base = 'cristal_gelo' if nome == 'vitral' else nome; w, h, c = CEN[base]; pal = np.array([[0, 0, 0, 0]] + [[int(c[i + k:i + k + 2], 16) for k in (0, 2, 4)] + [255] for i in range(0, len(c), 6)], np.uint8)
    a = pal[PTS[ONDE[base]:ONDE[base] + w * h].reshape(h, w)]
    if cor:   # muda a cor da folhagem, para os biomas que ainda não têm arte
        f = a.astype(float); lum = f[..., :3] @ [.3, .59, .11]; m = (a[..., 3] > 0) & (f[..., 1] > f[..., 0] - 4) if cor[0] == 'v' else a[..., 3] > 0; alvo = np.array(cor[1:]) ; f[..., :3][m] = np.clip(alvo * (0.25 + lum[m] / 120)[:, None], 0, 255); a = f.astype(np.uint8)
    if nome == 'vitral':
        L = np.array([[229,56,59],[232,137,43],[242,194,48],[63,169,91],[127,208,234],[58,107,224],[154,91,224]], float); f = a.astype(float); lum = f[..., :3] @ [.3, .59, .11]; yy, xx = np.mgrid[0:h, 0:w]; q = np.clip((xx / w * .75 + yy / h * .25) * 6.99, 0, 6).astype(int); m = (a[..., 3] > 0) & (lum > 70); f[..., :3][m] = np.clip(L[q][m] * .8 + (lum[m] - 150)[:, None] * .9 + 40, 0, 255); a = f.astype(np.uint8)
    im = Image.fromarray(a); W = round((larg or w / 32 * 1.25) * S); CACHE[ch] = im = im.resize((max(1, W), max(1, round(h * W / w))), Image.LANCZOS if W < w else Image.NEAREST); return im
F = lambda t, b=True: ImageFont.truetype('C:/Windows/Fonts/' + ('trebucbd.ttf' if b else 'trebuc.ttf'), t)
def ruido(H, W, passo, rng): return nd.zoom(rng.random((H // passo + 3, W // passo + 3)), passo, order=3)[:H, :W] * 2 - 1
def curva(p, n=26):   # curva suave que passa por todos os pontos
    p = [p[0]] + list(p) + [p[-1]]; o = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        a, b, c, d = map(np.array, (a, b, c, d))
        for t in np.linspace(0, 1, n): o.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o)
TIPOS = {'pe': ('#ffe08a', 'Lugar a pé'), 'nadar': ('#7cc4ff', 'Só nadando'), 'voar': ('#d9c8ff', 'Só voando'), 'quebrar': ('#ffa878', 'Abrir caminho'), 'mare': ('#8fe0c4', 'Só na maré baixa')}
MARR = '#2a1c33'; CREME = '#fff4dc'
def planta(I):
    W, H = I['tam']; rng = np.random.default_rng(I['semente']); gw, gh = W * G, H * G; yy, xx = np.mgrid[0:gh, 0:gw] / G
    ux = xx + ruido(gh, gw, 28, rng) * I.get('onda', 5) + ruido(gh, gw, 10, rng) * I.get('onda', 5) * .26; uy = yy + ruido(gh, gw, 28, rng) * I.get('onda', 5) + ruido(gh, gw, 10, rng) * I.get('onda', 5) * .26
    terra = I['terra'](ux, uy); R = I['regioes']; ids = list(R)
    d = np.stack([np.min([np.hypot(ux - x, uy - y) for x, y in R[k]['c']], 0) - R[k].get('f', 0) for k in ids]); reg = d.argmin(0)
    for i, k in enumerate(ids):
        if 'caixa' in R[k]: x, y, w, h = R[k]['caixa']; m = R[k]['mask'](xx, yy) if 'mask' in R[k] else (abs(xx - x) < w / 2) & (abs(yy - y) < h / 2); reg[m] = i; terra |= m; reg[(reg == i) & ~m] = np.delete(d, i, 0).argmin(0)[(reg == i) & ~m] + (np.delete(d, i, 0).argmin(0)[(reg == i) & ~m] >= i)
    reg = np.where(terra, reg, -1); dist = np.stack([nd.distance_transform_edt(reg != i) / G for i in range(len(ids))]); cm = nd.distance_transform_edt(terra) / G
    cor = np.zeros((gh, gw, 3)); fora = nd.distance_transform_edt(~terra) / G; cor[:] = [46, 104, 180]; cor[fora < 7] = [58, 126, 204]; cor[fora < 3] = [92, 164, 228]
    for i, k in enumerate(ids): cor[reg == i] = R[k]['cor']
    for x, y, a, b, c in I.get('chao', []): e = ((ux - x) / a) ** 2 + ((uy - y) / b) ** 2; m = terra & (e < 1) & (reg != 0); v = np.clip((1 - e) * 5, 0, 1)[..., None]; g = v > rng.random((gh, gw, 1)) * .9; cor = np.where(m[..., None] & g, np.array(c, float), cor)
    cor[terra & (cm < 2.2)] = [240, 220, 158]; cor += (rng.random((gh, gw, 1)) - .5) * 9 * terra[..., None]
    # barreiras: a faixa em volta de cada divisa, do tipo combinado para aquele par
    ordem = dist.argsort(0); viz = np.where(reg >= 0, ordem[1], -1); dv = np.take_along_axis(dist, ordem[1:2], 0)[0]; bar = terra & (dv < 1.7); canal = np.zeros((gh, gw), bool)
    for (a, b), v in I['barreiras'].items():   # canal de mar entre dois biomas: separa em ilhas, só se cruza por ponte ou nadando
        if v == 'mar': i, j = ids.index(a), ids.index(b); m = terra & (((reg == i) & (viz == j)) | ((reg == j) & (viz == i))); canal |= m & (dv < 3.6); cor[m & (dv < 5.4)] = [240, 220, 158]
    bar |= canal
    def passagem(P):   # encosta o ponto na divisa entre as duas regiões
        a, b = ids.index(P['a']), ids.index(P['b']); m = ((reg == a) & (dist[b] < 1)) | ((reg == b) & (dist[a] < 1)); q = np.where(m, np.hypot(xx - P['p'][0], yy - P['p'][1]), 1e9); y, x = np.unravel_index(q.argmin(), q.shape)
        if q.min() > 14: print('  AVISO: passagem', P['n'], 'longe da divisa:', round(q.min(), 1))
        return x / G, y / G
    for P in I['passagens']: P['q'] = passagem(P)
    aberto = np.zeros((gh, gw), bool)
    for P in I['passagens']: aberto |= np.hypot(xx - P['q'][0], yy - P['q'][1]) < 2.7
    for x, y in I.get('vaos', []): aberto |= np.hypot(xx - x, yy - y) < 4
    pontos = {P['n']: P['q'] for P in I['passagens']}
    ax_, ay_ = xx + (ux - xx) * .3, yy + (uy - yy) * .3   # lagoas pouco tortas, para a ilhota ficar no meio
    for l in I.get('agua', []):
        x, y, a, b = l; ux_, uy_ = (ux, uy) if a > 20 else (ax_, ay_); e = ((ux_ - x) / a) ** 2 + ((uy_ - y) / b) ** 2; cor[terra & (e < 1.35)] = [236, 216, 150]; cor[terra & (e < 1)] = [92, 170, 236]
    for x, y, a, b in I.get('lavas', []): e = ((ax_ - x) / a) ** 2 + ((ay_ - y) / b) ** 2; cor[terra & (e < 1.3)] = [58, 40, 44]; cor[terra & (e < 1)] = [240, 104, 40]
    for x, y, a, b in I.get('gelos', []): e = ((ux - x) / a) ** 2 + ((uy - y) / b) ** 2; cor[terra & (e < 1.2)] = [250, 253, 255]; cor[terra & (e < 1)] = [168, 214, 240]
    for x, y, a, b in I.get('ilhotas', []): e = ((xx - x) / a) ** 2 + ((yy - y) / b) ** 2; m = terra & (e < 1); cor[terra & (e < 1.5)] = [236, 216, 150]; cor[m] = np.array([R[ids[i]]['cor'] for i in np.where(reg < 0, 0, reg)[m]])
    agua = (np.abs(cor - [92, 170, 236]).sum(-1) < 20) | (np.abs(cor - [240, 104, 40]).sum(-1) < 20); beira = np.zeros((gh, gw), bool); alto = beira.copy(); tabua = beira.copy()
    parece = lambda c: np.abs(cor - c).sum(-1) < 20
    lava_, gelo_, margem_ = parece([240, 104, 40]) & terra, parece([168, 214, 240]) & terra, parece([236, 216, 150]) & terra
    for l in I.get('tabuas', []):   # passarela de tábuas sobre a água, dá para andar
        m = np.ones((gh, gw), bool); c = curva(l, 60); c = np.concatenate([np.linspace(c[i], c[i + 1], 3) for i in range(len(c) - 1)]); ci = np.clip((c * G).astype(int), 0, [gw - 1, gh - 1]); m[ci[:, 1], ci[:, 0]] = False; m = nd.distance_transform_edt(m) / G < 1.1; agua &= ~m; tabua |= m; cor[m] = [186, 134, 80]; cor[m & (((xx * 2).astype(int) + (yy * 2).astype(int)) % 3 == 0)] = [128, 84, 52]
    for x, y, a, b in I.get('bancos', []):   # banco de areia que só aparece na maré baixa
        e = np.hypot((ux - x) / a, (uy - y) / b); m = ~terra | canal; cor[m & (e < 1.25)] = [150, 200, 232]; cor[m & (e < 1)] = [232, 214, 164]; cor[m & (e < 1) & (((xx + yy) * 2).astype(int) % 5 == 0)] = [206, 190, 150]
    for x, y, a, b in I.get('pracas', []): e = np.hypot((xx - x) / a, (yy - y) / b); cor[e < 1] = [226, 212, 186]; cor[(e > .8) & (e < 1)] = [198, 146, 112]
    for x, y, a, b in I.get('platos', []):   # parte alta, cercada de paredão
        e = np.hypot((xx - x) / a, (yy - y) / b); m = e < 1; borda = (e >= 1) & (np.hypot((xx - x) / (a + 1.6), (yy - y - 1) / (b + 2.2)) < 1); beira |= borda; alto |= m; cor[m] = cor[m] * .72 + 255 * .28; cor[borda] = [112, 94, 92]; cor[borda & (yy > y) & ((xx * 2).astype(int) % 3 == 0)] = [86, 70, 74]
    trilha = np.zeros((gh, gw), bool); atalho = np.zeros((gh, gw), bool); dura = np.zeros((gh, gw), bool)
    for T in I['trilhas']:
        c = curva([pontos[p] if isinstance(p, int) else p for p in T['p']]); m = np.zeros((gh, gw), bool)
        ci = np.clip((c * G).astype(int), 0, [gw - 1, gh - 1]); m[ci[:, 1], ci[:, 0]] = True; dd = nd.distance_transform_edt(~m) / G; (atalho if T.get('depois') else dura if T.get('dura') else trilha)[dd < (.9 if T.get('dura') else 1.15)] = True
    for x, y, a, b in I.get('rua_anel', []): trilha |= abs(np.hypot((xx - x) / a, (yy - y) / b) - 1) < .055
    for P in I['passagens']: aberto |= (trilha | atalho | dura) & (np.hypot(xx - P['q'][0], yy - P['q'][1]) < 8)
    fura = (trilha | atalho | dura) & bar & ~aberto
    if fura.any(): lab, q = nd.label(nd.binary_dilation(fura, iterations=2)); print('  AVISO: trilha cruza barreira em', [tuple(int(v / G) for v in c[::-1]) for c in nd.center_of_mass(fura, lab, range(1, q + 1))])
    for x, y, a, b in I.get('clareiras', []): e = ((ux - x) / a) ** 2 + ((uy - y) / b) ** 2; m = terra & (e < 1) & ~bar & ~agua; cor[m] = cor[m] * .8 + 255 * .2
    cor[bar & ~aberto] *= .62; liquido = {}
    for i, a in enumerate(ids):
        for j, b in enumerate(ids):
            t = I['barreiras'].get((a, b)) or I['barreiras'].get((b, a)); m = bar & (reg == i) & (viz == j)
            if t == 'mar': cor[m & canal] = [92, 164, 228]
            if t in ('rio', 'lava'): cor[m] = [92, 170, 236] if t == 'rio' else [240, 104, 40]
            if t == 'luz': cor[m] = np.where((dv[m] < .9)[:, None], [236, 226, 255], [142, 108, 226])
            if i < j: liquido[a, b] = t
    cor[dura & ~trilha & ~agua & ~beira] = [196, 128, 92]
    larga = trilha | dura; ripa = ((xx * 2).astype(int) + (yy * 2).astype(int)) % 3 == 0
    cor[trilha & ~agua] = [226, 192, 130]; cor[atalho & ~trilha & ~agua & ((xx + yy) % 4 < 2.4)] = [214, 170, 240]
    cor[larga & canal] = [186, 134, 80]; cor[larga & canal & ripa] = [128, 84, 52]
    im = Image.fromarray(np.clip(cor, 0, 255).astype(np.uint8)).resize((W * S, H * S), Image.NEAREST).convert('RGBA'); objs = []
    por = lambda nome, x, y, larg=None, c=None: objs.append((y, x, peca(nome, larg, c)))
    crista = np.zeros((gh, gw), bool); filas = []; soltos = []   # paredes de dentro do bioma: abrem sozinhas onde passa trilha
    for tipo, pts in I.get('cristas', []) + [(T[4], [(T[0] + T[2] * np.cos(T[3] + g), T[1] + T[2] * .8 * np.sin(T[3] + g)) for g in np.linspace(.62, 2 * np.pi - .62, 14)]) for T in I.get('tocas', [])]:
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            n = max(1, int(np.hypot(bx - ax, by - ay) / .4))
            for q in range(n + 1): filas.append((ax + (bx - ax) * q / n, ay + (by - ay) * q / n, tipo))
    vivo = trilha | dura | atalho; perto = nd.distance_transform_edt(~vivo) / G; ult = None
    for x, y, tipo in filas:
        gy, gx = min(gh - 1, max(0, int(y * G))), min(gw - 1, max(0, int(x * G)))
        if perto[gy, gx] < 2 or agua[gy, gx] or not terra[gy, gx] or aberto[gy, gx]: continue
        crista[max(0, gy - 1):gy + 2, max(0, gx - 1):gx + 2] = True
        if ult and np.hypot(x - ult[0], y - ult[1]) < 1.45: continue
        ult = (x, y); nome, larg, c = tipo[rng.integers(len(tipo))]; soltos.append((nome, x, y + .8, larg * .8, c))
    for q in soltos: por(*q)
    porta = np.zeros((gh, gw), bool)
    for T in I.get('tocas', []): x, y = T[0] + T[2] * np.cos(T[3]), T[1] + T[2] * .8 * np.sin(T[3]); por(T[5], x, y + .9, 2.6); porta |= np.hypot(xx - x, yy - y) < 2.6
    for l in I.get('lugares', []):
        for nome, dx, dy, larg in l.get('pecas', []): por(nome, l['x'] + dx, l['y'] + dy, larg)
    ar = I.get('arena_img'); ocup = nd.binary_dilation(trilha | atalho | dura | aberto | agua | beira | crista, iterations=2)
    for x, y, *_ in [(*v[1:3],) for v in I['marcos']]: ocup |= np.hypot(xx - x, yy - y + 2) < 5
    for k in ids: ocup |= (abs(xx - R[k]['nome'][0]) < len(R[k]['t']) * 1.35 + 2) & (abs(yy - R[k]['nome'][1]) < 4.4)
    if ar: ocup |= np.hypot(xx - ar[1], yy - ar[2]) < ar[3] / 2 + 1
    for l in I.get('lugares', []): ocup |= np.hypot(xx - l['x'], yy - l['y']) < 4
    agua_ = agua & ~lava_
    for i, a in enumerate(ids):
        for j, b in enumerate(ids):
            m = bar & (reg == i) & (viz == j); t = I['barreiras'].get((a, b)) or I['barreiras'].get((b, a)); agua_ |= m & (t in ('rio', 'luz')); lava_ |= m & (t == 'lava')
    I['jogo'] = dict(terra=terra, canal=canal, bar=bar, aberto=aberto, agua=agua_, lava=lava_, gelo=gelo_, margem=margem_, beira=beira, alto=alto, tabua=tabua, trilha=trilha, dura=dura, atalho=atalho, crista=crista, cm=cm, reg=reg)
    I['nav'] = dict(livre=terra & ~agua & ~(bar & ~aberto) & ~crista & ~beira, porta=porta, reg=reg, terra=terra, vivo=vivo, bar=bar, agua=agua, xx=xx, yy=yy)
    if 'casa' in I:   # praças de encontro, placas nas entradas e achados onde o mapa ficaria vazio
        for x, y in I['encontros']: [por(n_, x + a_, y + b_, l_) for n_, a_, b_, l_ in I.get('encontro_pecas', [('fogueira', 3.4, 1, 2), ('banco', 3.4, 4, 1.9)])]; ocup |= np.hypot(xx - x, yy - y) < 6
        for P in I['passagens']: por('placa', P['q'][0] + 3.6, P['q'][1] + 3.4, 1.4)
        N = I['nav']; chega = np.isfinite(andar(N['livre'] & ~porta, I['casa'])); d_ = np.min([np.hypot(xx - x, yy - y) for x, y in [(l['x'], l['y']) for l in I['lugares']] + I['ninhos'] + I['encontros'] + [(m[1], m[2]) for m in I['marcos']] + [I['casa']]], 0); I['achados'] = []; caixas = [R[k]['caixa'] for k in ids if 'caixa' in R[k]]
        serve = chega & (dv > 3.5) & (cm > 3) & ~vivo
        for x, y, w, h in caixas: serve &= ~((abs(xx - x) < w / 2 + 2) & (abs(yy - y) < h / 2 + 2))
        if ar: serve &= np.hypot(xx - ar[1], yy - ar[2]) > ar[3] / 2 + 3
        while len(I['achados']) < 40:
            v = np.where(serve, d_, 0); q = np.unravel_index(v.argmax(), v.shape)
            if v[q] < 18: break
            x, y = q[1] / G, q[0] / G; I['achados'].append((x, y)); d_ = np.minimum(d_, np.hypot(xx - x, yy - y)); por(I.get('achado_pecas', ('bau_fechado', 'tenda', 'banco', 'tronco_oco', 'poco'))[len(I['achados']) % 5], x, y - .6, 2); ocup |= np.hypot(xx - x, yy - y) < 3.5
    # fila de peças da barreira
    feito = np.zeros((gh, gw), bool); ys, xs = np.where(bar & ~aberto & (dv < .8)); o = rng.permutation(len(ys))
    for q in o:
        y, x = ys[q], xs[q]; t = I['barreiras'].get((ids[reg[y, x]], ids[viz[y, x]])) or I['barreiras'].get((ids[viz[y, x]], ids[reg[y, x]]))
        if t in (None, 'rio', 'lava', 'muro', 'mar', 'luz'): continue
        r = 3; 
        if feito[max(0, y - r):y + r + 1, max(0, x - r):x + r + 1].any(): continue
        feito[y, x] = True; nome, larg, c = t[rng.integers(len(t))]; por(nome, x / G, y / G + .8, larg, c)
    # mato espalhado dentro das regiões
    for i, k in enumerate(ids):
        for nome, larg, c, qt in R[k].get('mato', []):
            ys, xs = np.where((reg == i) & (dv > 3) & (cm > 3) & ~ocup)
            for _ in range(qt * 6):
                if not len(ys) or qt <= 0: break
                q = rng.integers(len(ys)); y, x = ys[q], xs[q]
                if ocup[y, x]: continue
                ocup[max(0, y - 3):y + 4, max(0, x - 3):x + 4] = True; por(nome, x / G, y / G, larg, c); qt -= 1
    for m in I['marcos']: por(m[0], m[1], m[2], m[3], m[4] if len(m) > 4 else None)
    n0 = len(objs); I['cidade'](por); casas = objs[n0:]
    dr = ImageDraw.Draw(im)
    for m in I.get('muros', []):   # muro com ameias, vão nos portões
        x, y, w, h, vaos = m; pc, es = (150, 142, 134), (92, 84, 92)
        for ax, ay, bx, by in [(x, y, x + w, y), (x, y + h, x + w, y + h), (x, y, x, y + h), (x + w, y, x + w, y + h)]:
            n = int(max(bx - ax, by - ay))
            for t in range(n + 1):
                px, py = ax + (t if bx > ax else 0), ay + (t if by > ay else 0)
                if any(np.hypot(px - gx, py - gy) < 2.8 for gx, gy in vaos): continue
                dr.rectangle([px * S - 7, py * S - 11, px * S + 7, py * S + 7], fill=es); dr.rectangle([px * S - 6, py * S - 10, px * S + 6, py * S - 2], fill=pc if t % 2 else (176, 168, 158))
        for gx, gy in vaos:
            for s in (-1, 1): ox, oy = (s * 3, 0) if gy in (y, y + h) else (0, s * 3); dr.rectangle([(gx + ox) * S - 10, (gy + oy) * S - 20, (gx + ox) * S + 10, (gy + oy) * S + 8], fill=es); dr.rectangle([(gx + ox) * S - 8, (gy + oy) * S - 18, (gx + ox) * S + 8, (gy + oy) * S - 2], fill=(196, 188, 176))
    for x, y, a, b, vaos in I.get('anel', []):   # cerca viva baixa em volta da cidade
        for q, g in enumerate(np.linspace(0, 2 * np.pi, int(2 * np.pi * max(a, b) / 1.5), endpoint=False)):
            px, py = x + a * np.cos(g), y + b * np.sin(g)
            if all(np.hypot(px - gx, py - gy) > 4 for gx, gy in vaos): por('cerca_viva' if q % 5 else 'roseira', px, py + 1, 2)
    for x, y, a, b, vaos, torres in I.get('muralhas', []):   # muralha redonda, com torres e vãos nos portões
        n = int(2 * np.pi * max(a, b)); pts = sorted([(x + a * np.cos(g), y + b * np.sin(g), q) for q, g in enumerate(np.linspace(0, 2 * np.pi, n, endpoint=False))], key=lambda v: v[1])
        for px, py, q in pts:
            if any(np.hypot(px - gx, py - gy) < 3 for gx, gy in vaos): continue
            dr.rectangle([px * S - 7, py * S - 13, px * S + 7, py * S + 7], fill=(92, 84, 92)); dr.rectangle([px * S - 6, py * S - 12, px * S + 6, py * S - 3], fill=(150, 142, 134) if q % 2 else (176, 168, 158))
        for g in torres: px, py = (x + a * np.cos(g)) * S, (y + b * np.sin(g)) * S; dr.ellipse([px - 17, py - 26, px + 17, py + 10], fill=(92, 84, 92)); dr.ellipse([px - 14, py - 24, px + 14, py - 2], fill=(196, 188, 176)); dr.ellipse([px - 8, py - 19, px + 8, py - 7], fill=(150, 142, 134))
        for gx, gy in vaos:
            for d_ in (-1, 1): ox, oy = (d_ * 3, 0) if abs(gx - x) < 2 else (0, d_ * 3); X, Y = (gx + ox) * S, (gy + oy) * S; dr.rectangle([X - 10, Y - 22, X + 10, Y + 8], fill=(92, 84, 92)); dr.rectangle([X - 8, Y - 20, X + 8, Y - 3], fill=(214, 170, 110))
    for ax, ay, bx, by in I.get('esteiras', []):   # esteira rolante
        dr.line([(ax * S, ay * S), (bx * S, by * S)], fill=(48, 44, 56), width=20); dr.line([(ax * S, ay * S), (bx * S, by * S)], fill=(104, 100, 112), width=14); n = max(1, int(np.hypot(bx - ax, by - ay) / 2)); u = np.array([bx - ax, by - ay]) / np.hypot(bx - ax, by - ay); v = np.array([-u[1], u[0]])
        for q in range(n): c = np.array([ax, ay]) * S + u * (q + .6) * 2 * S; dr.line([tuple(c - u * 4 + v * 5), tuple(c + u * 3), tuple(c - u * 4 - v * 5)], fill='#ffc93c', width=3)
    for l in I.get('pontes', []):   # ponte ou píer sobre a água; balsa = linha tracejada
        a, b, balsa = l; a, b = np.array(a) * S, np.array(b) * S; n = int(np.hypot(*(b - a)) / (26 if balsa else 9)); u = (b - a) / np.hypot(*(b - a)); v = np.array([-u[1], u[0]])
        for q in range(n + 1):
            c = a + (b - a) * q / n
            if balsa: dr.line([tuple(c), tuple(c + u * 14)], fill='#e6d4ff', width=6)
            else: dr.line([tuple(c - v * 12), tuple(c + v * 12)], fill='#5e3a22', width=9); dr.line([tuple(c - v * 10), tuple(c + v * 10)], fill='#b98650', width=6)
    for y, x, s in sorted(objs, key=lambda q: q[0]): im.alpha_composite(s, (max(0, min(W * S - s.width, int(x * S - s.width / 2))), max(0, min(H * S - s.height, int(y * S - s.height)))))
    if 'arena_img' in I:   # a arena nova em miniatura, no lugar dela
        nome, ax, ay, aw = I['arena_img']; w = int(aw * S); q = Image.open(os.path.join(RAIZ, 'arte/provisorio', nome + '.png')).resize((w, w), Image.LANCZOS)
        gy, gx = np.mgrid[0:w, 0:w] / w - .5; m = np.clip((.5 - np.hypot(gx, gy * 1.06)) * 14, 0, 1); im.paste(q, (int(ax * S - w / 2), int(ay * S - w / 2)), Image.fromarray((m * 255).astype(np.uint8)))
    limpo = im.copy(); limpo.putalpha(Image.fromarray(((terra | (nd.distance_transform_edt(~terra) < 5)) * 255).astype(np.uint8)).resize(im.size, Image.NEAREST))
    dr = ImageDraw.Draw(im); custo = np.zeros((gh, gw)); custo[trilha | atalho | dura] = 1.2
    def pesa(x, y, r, v): custo[np.hypot(xx - x, yy - y) < r] += v
    for P in I['passagens']: pesa(*P['q'], 3.6, 30)
    for x, y in I['portais'] + I['ninhos'] + I.get('mestres', []) + [(l['x'], l['y']) for l in I.get('lugares', [])]: pesa(x, y, 3.2, 20)
    for m in I['marcos']: pesa(m[1], m[2] - 2.5, 3.6, 8)
    if 'arena_img' in I: pesa(I['arena_img'][1], I['arena_img'][2], I['arena_img'][3] / 2, 3)
    for y, x, s in casas: custo[(abs(xx - x) < s.width / S / 2) & (yy < y) & (yy > y - s.height / S)] += 4
    def placa(x, y, t, sub, f1=31, f2=22, livre=0, k=None):
        a, b = F(f1), F(f2); w = max(dr.textlength(t, a), dr.textlength(sub, b)) + 28; h = f1 + (f2 + 6 if sub else 0) + 18
        if livre:   # procura perto dali o lugar que menos cobre passagem, portal, casa e trilha
            best = None
            for dy in range(-livre, livre + 1):
                for dx in range(-livre, livre + 1):
                    A, B, C, D = [int(v * G) for v in (x + dx - w / S / 2 - .6, x + dx + w / S / 2 + .6, y + dy - h / S / 2 - .6, y + dy + h / S / 2 + .8)]
                    if A < 0 or C < 0 or B >= gw or D >= gh: continue
                    v = custo[C:D, A:B].sum() + (reg[C:D, A:B] != ids.index(k)).sum() * (1.5 if k else 0) + np.hypot(dx, dy) * .6
                    if best is None or v < best[0]: best = (v, dx, dy)
            x += best[1]; y += best[2]
        custo[int(max(0, (y - h / S / 2) * G)):int((y + h / S / 2) * G) + 1, int(max(0, (x - w / S / 2) * G)):int((x + w / S / 2) * G) + 1] += 40
        X, Y = min(max(x * S - w / 2, 6), W * S - w - 6), y * S - h / 2
        dr.rounded_rectangle([X - 3, Y - 3, X + w + 3, Y + h + 5], 14, fill=MARR); dr.rounded_rectangle([X, Y, X + w, Y + h], 12, fill=CREME); dr.text((X + w / 2, Y + 7), t, MARR, a, 'ma')
        if sub: dr.text((X + w / 2, Y + f1 + 12), sub, '#c8402e', b, 'ma')
    for x, y in I.get('achados', []): pesa(x, y, 2, 12); dr.ellipse([x * S - 9, y * S - 1, x * S + 9, y * S + 17], fill=MARR); dr.ellipse([x * S - 5, y * S + 3, x * S + 5, y * S + 13], fill='#ff8fb4')
    for t, x, y in I.get('letreiros', []): placa(x, y, t, '', 21)
    for k in ids: placa(*R[k]['nome'], R[k]['t'], R[k]['n'], *((24, 18) if 'caixa' in R[k] else (31, 22)), livre=0 if 'fixo' in R[k] else 9 if 'caixa' in R[k] else 14, k=k)
    for x, y in I['portais']: dr.polygon([(x * S, y * S - 19), (x * S + 19, y * S + 13), (x * S - 19, y * S + 13)], fill=MARR); dr.polygon([(x * S, y * S - 12), (x * S + 13, y * S + 9), (x * S - 13, y * S + 9)], fill='#5fdcff')
    for x, y in I['ninhos']: 
        p = [(x * S + r * np.cos(a), y * S + r * np.sin(a)) for a, r in zip(np.arange(10) * np.pi / 5 - np.pi / 2, [22, 10] * 5)]; dr.polygon(p, fill='#ffc93c', outline=MARR, width=4)
    for x, y in I.get('mestres', []): X, Y = x * S, y * S; dr.polygon([(X, Y - 26), (X + 26, Y), (X, Y + 26), (X - 26, Y)], fill=MARR); dr.polygon([(X, Y - 20), (X + 20, Y), (X, Y + 20), (X - 20, Y)], fill='#ff6a4a'); dr.text((X, Y), 'M', 'white', F(22), 'mm')
    for P in I['passagens']:
        x, y = P['q']; X, Y = x * S, y * S; dr.ellipse([X - 23, Y - 23, X + 23, Y + 23], fill=MARR); dr.ellipse([X - 19, Y - 19, X + 19, Y + 19], fill={'livre': '#57c65a', 'guarda': '#ff6a4a', 'depois': '#c48cf4'}[P['tipo']]); dr.text((X, Y), str(P['n']), 'white' if P['tipo'] != 'livre' else '#12301a', F(25), 'mm')
    # cabeçalho e legenda
    for a, b in I.get('tuneis', []):   # passagem secreta
        a, b = np.array(a) * S, np.array(b) * S; n = int(np.hypot(*(b - a)) / 22)
        for q in range(1, n): c = a + (b - a) * q / n; dr.ellipse([c[0] - 5, c[1] - 5, c[0] + 5, c[1] + 5], fill='#ffffff', outline=MARR, width=2)
    # os lugares
    for l in I.get('lugares', []):   # marcador de lugar: cor diz como se chega, número leva ao guia
        X, Y = l['x'] * S, l['y'] * S; dr.rounded_rectangle([X - 21, Y - 19, X + 21, Y + 19], 9, fill=MARR); dr.rounded_rectangle([X - 17, Y - 15, X + 17, Y + 15], 6, fill=TIPOS[l['tipo']][0]); dr.text((X, Y), str(l['n']), MARR, F(24), 'mm')
    I['img'] = im.convert('RGB')
    LP = I['passagens']; lin = (len(LP) + 1) // 2; topo, base = 118, 178 + lin * 45 + (48 if I.get('lugares') else 0); L = W * S; o = Image.new('RGB', (L, topo + H * S + base), '#1b1430'); o.paste(im.convert('RGB'), (0, topo)); d2 = ImageDraw.Draw(o)
    d2.text((36, 18), I['titulo'], '#ffc93c', F(50)); d2.text((38, 76), I['sub'], '#d8cfe8', F(26, False)); y = topo + H * S + 24; x = 36
    fl, gl = (25, 38) if L > 1700 else (21, 22)
    for forma, c, t in [('o', '#57c65a', 'Passagem livre'), ('o', '#c48cf4', 'Atalho: abre pelo outro lado'), ('m', '#ff6a4a', 'Mestre'), ('t', '#5fdcff', 'Farolete (viagem rápida)'), ('e', '#ffc93c', 'Lugar possível de lendário')]:
        if forma == 'o': d2.ellipse([x, y + 2, x + 28, y + 30], fill=c)
        elif forma == 'm': d2.rectangle([x + 3, y + 5, x + 25, y + 27], fill=c)
        elif forma == 't': d2.polygon([(x + 14, y), (x + 29, y + 28), (x - 1, y + 28)], fill=c)
        else: d2.polygon([(x + 14 + r * np.cos(a), y + 16 + r * np.sin(a)) for a, r in zip(np.arange(10) * np.pi / 5 - np.pi / 2, [17, 7] * 5)], fill=c)
        d2.text((x + 38, y), t, 'white', F(fl, False)); x += 38 + d2.textlength(t, F(fl, False)) + gl
    if I.get('lugares'):
        x = 36; y += 48
        for t_, (c, n_) in TIPOS.items():
            if t_ not in {l['tipo'] for l in I['lugares']}: continue
            d2.rounded_rectangle([x, y + 3, x + 28, y + 29], 6, fill=c); d2.text((x + 38, y), n_, 'white', F(fl, False)); x += 38 + d2.textlength(n_, F(fl, False)) + gl
        d2.line([(x, y + 16), (x + 46, y + 16)], fill=(196, 128, 92), width=12); d2.text((x + 56, y), 'Rota difícil', 'white', F(fl, False)); x += 56 + d2.textlength('Rota difícil', F(fl, False)) + gl
        if 'casa' in I:
            d2.ellipse([x, y + 4, x + 24, y + 28], fill='#ff8fb4'); d2.text((x + 34, y), 'Achado', 'white', F(fl, False)); x += 34 + d2.textlength('Achado', F(fl, False)) + gl
            if I.get('tuneis'):
              for q in range(3): d2.ellipse([x + q * 16, y + 11, x + q * 16 + 10, y + 21], fill='white')
              d2.text((x + 56, y), 'Túnel secreto', 'white', F(fl, False))
            elif I.get('barcos'): d2.line([(x, y + 16), (x + 20, y + 16)], fill='#e6d4ff', width=6); d2.line([(x + 28, y + 16), (x + 48, y + 16)], fill='#e6d4ff', width=6); d2.text((x + 58, y), 'Barco', 'white', F(fl, False))
    d2.text((36, y + 50), 'Passagens', '#ffc93c', F(32))
    for q, P in enumerate(LP): d2.text((36 + (q // lin) * (L // 2), y + 98 + (q % lin) * 45), f"{P['n']}  {P['t']}", '#efe8f8', F(25, False))
    os.makedirs(os.path.join(RAIZ, 'docs/plantas'), exist_ok=True); o.save(os.path.join(RAIZ, 'docs/plantas', I['arq'])); print(I['arq'], o.size)
    return limpo
for _a in ('plantas_ilhas.py',): exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), _a), encoding='utf-8').read())
if __name__ == '__main__':
    for k in (sys.argv[1:] or ILHAS): I = ILHAS[k](); planta(I); medidas(I, I['casa'], I['mestre_final'], I['titulo']); guia(I, f'ilha-{k}-lugares.png', f'ILHA {k} · POR DENTRO')
