# O corpo do Lumeiro (0.20.0): capuz de ponta caída com a gota de vidro, capa com barra de vitral, calça bufante e botas.
#   python tools/arte/corpo-da-luz.py [previa.png]
# Lê as folhas de arte/entrada/personagem/luz-*.jpg e escreve client/sprites/luz-dados.js, no mesmo formato em camadas de treinador-dados.js:
# cada ponto guarda a classe (1 pele, 2 tecido, 3 calça, 4 bota, 5 cabelo, 6 olho, 7 gota) e o tom; os demais têm cor própria (contorno, latão, vidros).
import os, sys, json, base64, zlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd
AQ = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(AQ, '..', '..'); ENT = os.path.join(R, 'arte', 'entrada', 'personagem')
S = 62 / 330; NIV = 12; PW, PH, CX, PE = 48, 64, 24, 61           # escala, tons, quadro, meio e linha dos pés (primeira linha livre)
ES = np.ones((3, 3)); lum = lambda a: a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11
def folha(n):
    a = np.asarray(Image.open(os.path.join(ENT, n + '.jpg')).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fundo = (np.minimum(r, b) - g > 100) & (abs(r - b) < 75) & (np.minimum(r, b) > 125); m = ~fundo
    for _ in range(3): m &= ~(nd.binary_dilation(~m) & (np.minimum(r, b) - g > 45) & (abs(r - b) < 80))
    return a, nd.binary_opening(m, ES)
def quadros(n, col, lin=2):
    a, m = folha(n); H, W = m.shape; out = []; lab, q = nd.label(m, ES); tam = nd.sum(m, lab, range(1, q + 1)); grandes = [i + 1 for i, t in enumerate(tam) if t > 4000]
    if len(grandes) != col * lin:   # vizinhos encostados: corta pela grade
        nuc = m & ~nd.binary_dilation(m & (lum(a) < 62) & (a[..., 2] > a[..., 0] - 12), ES, 1);   # o miolo de cada um, sem o contorno que os une
        ln, qn = nd.label(nuc, ES); dono = np.zeros(m.shape, int); tn = nd.sum(nuc, ln, range(1, qn + 1))
        for k, (y, x) in enumerate(nd.center_of_mass(nuc, ln, range(1, qn + 1))):
            if tn[k] > 60: dono[ln == k + 1] = 1 + int(y / H * lin) * col + min(col - 1, int(x / W * col))
        ix = nd.distance_transform_edt(dono == 0, return_distances=False, return_indices=True); perto = dono[ix[0], ix[1]]
        return [(a, m & (perto == k + 1)) for k in range(col * lin)]
    cs = nd.center_of_mass(m, lab, grandes); ordem = sorted(range(len(grandes)), key=lambda k: (int(cs[k][0] / H * lin), cs[k][1])); return [(a, lab == grandes[k]) for k in ordem]
def classes(a, m):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; L = lum(a); c = np.zeros(m.shape, int); esc = m & (L < 62) & (b > r - 12)
    verde = m & (g > r + 6) & (g > b + 12) & (r > 24); azul = m & (b > r + 34) & (b > g + 18) & (L >= 50) & (L < 150) & ~esc
    cinza = m & (abs(r - g) < 14) & (abs(b - g) < 26) & (L > 95) & (L < 215); pele = m & (r > 176) & (g > 104) & (g < 206) & (b > 74) & (r - b > 40) & (r - g > 30) & (g - b > 8) & (b > g * .62)
    latao = m & (r > 150) & (g > 95) & (b < g * .72) & ~pele & (r - b > 70) & (r - g < 100); marrom = m & (r > g + 10) & (g >= b - 8) & (r < 176) & ~latao & ~pele & ~esc & (L >= 26)
    for k, v in ((8, latao), (5, marrom), (3, azul), (2, verde), (9, cinza), (1, pele)): c[v] = k
    c[esc] = 10; c[(c == 0) & m] = 11; c[verde] = 2; return c                   # 10 contorno · 11 outra cor (vidro, branco) · 8 latão · 9 cinza das folhas de costas
def comps(m, minimo): lab, q = nd.label(m, ES); t = nd.sum(m, lab, range(1, q + 1)); return np.isin(lab, [i + 1 for i, v in enumerate(t) if v >= minimo])
def separa(a, m):   # pernas: calça e bota (os pedaços grandes), com o contorno que encosta nelas; o resto é a parte de cima
    c = classes(a, m); ys = np.where(m)[0]; y0, y1 = ys.min(), ys.max(); h = y1 - y0; Y = np.arange(m.shape[0])[:, None]
    azul = comps(c == 3, 260) & (Y > y0 + h * .52); base = Y > y0 + h * .74; bota = comps((c == 5) & (Y > y0 + h * .70), 150)
    ponta = (c == 8) & nd.binary_dilation(bota, ES, 12) & base; p = azul | bota | ponta; p = nd.binary_closing(p, ES, 2) & m & ((c != 2) & (c != 1) & (c != 9))
    tira = nd.binary_dilation(p, ES, 5) & (c == 10) & (Y > y0 + h * .62); p |= tira; p |= m & (Y > y0 + h * .86); return p, m & ~p, c
def reduz(a, m, c, x0, y1, espelha=False, dx=0, dy=0, mapa=None, cara=None):   # põe a parte no quadro 48×64: x0 é o meio, y1 a linha do chão
    o = np.zeros((PH, PW), int); cor = np.zeros((PH, PW, 3)); n = int(round(1 / S * 100)) / 100
    for Y in range(PH):
        ya, yb = y1 + (Y - PE) / S, y1 + (Y + 1 - PE) / S
        for X in range(PW):
            q = (PW - 1 - X) if espelha else X; xa, xb = x0 + (q - CX) / S, x0 + (q + 1 - CX) / S
            A, B, C, D = max(0, int(round(ya))), min(m.shape[0], int(round(yb))), max(0, int(round(xa))), min(m.shape[1], int(round(xb)))
            if A >= B or C >= D: continue
            z = m[A:B, C:D]
            if z.mean() <= .5: continue
            k = c[A:B, C:D][z]; v = a[A:B, C:D][z]; w = np.bincount(k, minlength=13).astype(float); w[6] *= 1.7; w[7] *= 1.5; w[12] *= 1.3; w[10] *= 1.9 if (w[6] or cara is not None and cara[0] < (A + B) / 2 < cara[1] and w[1] > 0) else 1.18; w[11] *= 1.25; w[8] *= 1.1; t = int(np.argmax(w)); o[Y, X] = t; u = v[k == t]; cor[Y, X] = np.median(u, 0) if t != 12 else np.median(u[np.argsort(u.max(1) - u.min(1))[-max(1, len(u) // 2):]], 0)
    if dx or dy: o = np.roll(o, (dy, dx), (0, 1)); cor = np.roll(cor, (dy, dx), (0, 1))
    if mapa: o = np.vectorize(lambda v: mapa.get(v, v))(o)
    return o, cor
MINHA = []                                                          # as cores próprias destas peças (até 190)
def tinta(v):
    v = tuple(int(min(255, round(k / 10) * 10)) for k in v)
    if v in MINHA: return 61 + MINHA.index(v)
    if len(MINHA) < 190: MINHA.append(v); return 60 + len(MINHA)
    return 61 + int(np.argmin((((np.array(MINHA) - v) * [1, 1.2, .9]) ** 2).sum(1)))
REF = {1: 196, 2: 142, 3: 104, 4: 84, 5: 58, 6: 150, 7: 222}      # a luz do tom principal de cada classe: vira a cor que a pessoa escolheu
CLASSE = {1: 1, 2: 2, 3: 3, 4: 4, 5: 5}
def codifica(o, cor, bota):   # devolve o byte de cada ponto (classe 1–5 em 1–60; 6 e 7 usam o 5 de outra peça; >60 cor própria)
    z = np.zeros(o.shape, int)
    for Y, X in zip(*np.where(o > 0)):
        t = o[Y, X]; v = cor[Y, X]
        if t in (1, 2, 3, 5, 6, 7): k = 4 if t == 5 and bota else t; f = float(lum(v)) / REF[k]; n = int(np.clip(round((f - .2) / 1.3 * (NIV - 1)), 0, NIV - 1)); z[Y, X] = ({6: 4, 7: 5}.get(k, k) - 1) * NIV + n + 1
        else: z[Y, X] = tinta(v if t != 10 else np.array([34, 22, 48]) + min(40, float(lum(v))) * np.array([.35, .3, .5]))
    return z
def achar(peso): return peso
ang, sem, sen = quadros('luz-angulos', 3), quadros('luz-sem-capuz', 3), quadros('luz-sentado', 3)
ORD = [0, 1, 2, 3, 4]                                              # frente, diagonal, lado, costas na diagonal, costas
ANDA = [('luz-anda-frente', False), ('luz-anda-diagonal', False), ('luz-anda-lado', False), ('luz-anda-costas-diagonal', True), ('luz-anda-costas', False)]
pecas = {}
def poe(nome, vista, q, z): pecas.setdefault(nome, {})[vista * 9 + q] = z
def gotas(a, m, c):   # a gota: o pedaço claro fora do corpo, com a argola
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; cl = m & (r > 150) & (g > 170) & (b > 145) & (g >= r - 6); lab, q = nd.label(cl, ES); return lab == 1 + int(np.argmax(nd.sum(cl, lab, range(1, q + 1)))) if q else cl
VIDROS = [cor_ for cor_ in ((226, 58, 58), (242, 128, 44), (250, 208, 64), (84, 200, 104), (64, 204, 220), (78, 120, 240), (164, 92, 232))]
de_cor = tinta
for v_ in VIDROS: tinta(v_)
def barra(fx, x0, y1, z):   # friso de latão em cima e embaixo e, no meio, um vidro de cada luz a cada três pontos
    alto, base = {}, {}
    for X in range(PW):
        A, B = max(0, int(x0 + (X - CX) / S)), min(fx.shape[1], int(x0 + (X + 1 - CX) / S)); q = fx[:, A:B] if B > A else fx[:, :0]; L = np.where(q.mean(1) > .5)[0] if q.size else []
        if len(L) > 6: base[X] = (L.max() + 1 - y1) * S + PE; alto[X] = (L.min() - y1) * S + PE
    XS = sorted(base)
    for i, X in enumerate(XS):
        viz = [base[k] for k in XS[max(0, i - 1):i + 2]]; b = int(round(np.median(viz))); k = (X - XS[0]) // 3; ouro, escuro = de_cor((236, 176, 64)), de_cor((150, 96, 40))
        for y in range(int(round(alto[X])), b): z[y, X] = de_cor(VIDROS[k % 7]) if z[y, X] or True else 0
        z[b - 1, X] = escuro if (X - XS[0]) % 3 == 2 else ouro; z[b - 4, X] = ouro; z[b - 3, X] = z[b - 2, X] = de_cor(VIDROS[k % 7]) if (X - XS[0]) % 3 < 2 else escuro
        for y in range(int(round(alto[X])), b - 4): z[y, X] = ouro
        if b < PH and not z[b, X]: z[b, X] = de_cor((40, 28, 60))
    return z
def cima(a, m, c, x0, y1, vista, nome, tira=None):
    cg = c.copy(); G = gotas(a, m, c); cg[G] = 7
    if vista < 3: am = m & (a[..., 0] > 170) & (a[..., 1] > 100) & (a[..., 2] < 95); ys = np.where(m)[0]; Y = np.arange(m.shape[0])[:, None]; H = ys.max() - ys.min(); cg[am & (Y > ys.min() + H * .2) & (Y < ys.min() + H * .55)] = 6
    # a barra de vitral: entre os dois frisos de latão, cada ponto fica com a cor viva do seu vidro
    ys = np.where(m)[0]; Y = np.arange(m.shape[0])[:, None]; H = ys.max() - ys.min(); lt = comps((c == 8) & (Y > ys.min() + H * .5), 20); faixa = nd.binary_closing(np.pad(lt, 20), ES, 7)[20:-20, 20:-20] & m & (c != 2) & (c != 1); cg[faixa & ~G] = 12
    # onde está a gota: ela sai da peça e ganha a própria, para balançar
    lab, q = nd.label(nd.binary_dilation(G, ES, 6)); g1 = np.zeros_like(m)
    if G.any(): yy, xx = np.where(G); g1 = np.zeros_like(m); g1[max(0, yy.min() - 14):yy.max() + 7, xx.min() - 6:xx.max() + 8] = 1; g1 &= m & (cg != 2) & (cg != 12) & (cg != 1)
    corpo = m & ~g1 if tira is None else m & ~g1 & ~tira
    if g1.any() and vista in (3, 4): corpo = corpo | (g1 & nd.binary_fill_holes(corpo)); cg2 = cg.copy(); cg2[g1 & corpo] = 2; ac = a.copy(); ac[g1 & corpo] = np.median(a[cg == 2], 0)
    else: cg2, ac = cg, a
    y00 = np.where(m)[0].min(); poe(nome, vista, 0, barra(faixa & ~G & (cg != 7), x0, y1, codifica(*reduz(ac, corpo, cg2, x0, y1, cara=(y00 + 92, y00 + 122) if vista < 3 and tira is None else None), False))); poe(nome + '_gota', vista, 0, codifica(*reduz(a, g1, cg, x0, y1), False))
info = {}
sentada = lambda a, m, c, x, y: codifica(*reduz(a, m, c, x, y), False)
for v in ORD:
    a, m = ang[v]; pe, up, c = separa(a, m); ys, xs = np.where(pe); y1 = np.where(m)[0].max() + 1; bx = np.where(pe & (np.arange(m.shape[0])[:, None] > y1 - 60))[1]; x0 = (bx.min() + bx.max() + 1) / 2; info[v] = (x0, y1)
    corpo = np.where((c == 2) | (c == 9)); hx = np.where((c == 2) & (np.arange(m.shape[0])[:, None] > y1 - 135) & (np.arange(m.shape[0])[:, None] < y1 - 90))[1]; cen = (hx.min() + hx.max()) / 2 - x0
    poe('luz_pernas', v, 0, codifica(*reduz(a, pe, c, x0, y1), True)); cima(a, up, c, x0, y1, v, 'luz_capuz')
    # os oito passos
    F = quadros(ANDA[v][0], 4); fl = ANDA[v][1]; quais = [0, 1, 2, 3] * 2 if v in (0, 4) else [0, 1, 2, 3, 4, 5, 6, 3] if v == 1 else list(range(8))
    for k, q in enumerate(quais):
        a2, m2 = F[q]; p2, u2, c2 = separa(a2, m2); yb = np.where(m2)[0].max() + 1; ty = np.where(p2)[0].min(); Y = np.arange(m2.shape[0])[:, None]; hx = np.where(((c2 == 2) | (c2 == 9)) & (Y > yb - 135) & (Y < yb - 90))[1]; meio = (hx.min() + hx.max()) / 2; esp = fl != (v in (0, 4) and k > 3)
        x2 = meio - (cen if not esp else -cen); z = codifica(*reduz(a2, p2, c2, x2, yb, esp), True)
        topo = np.where(z.any(1))[0].min()
        for s in range(1, 4): z[topo - s] = np.where(z[topo - s] == 0, z[topo], z[topo - s])   # a calça continua por baixo da capa
        poe('luz_pernas', v, k + 1, z)
    # sem capuz: a capa e a gola, sem a cabeça
    a3, m3 = sem[v]; p3, u3, c3 = separa(a3, m3); y3 = np.where(m3)[0].max() + 1; Y = np.arange(m3.shape[0])[:, None]; vy = np.where(comps(c3 == 2, 200))[0].min(); pano = comps(c3 == 2, 60) & (Y >= vy); perto = nd.binary_dilation(pano, ES, 5); cabeca = u3 & (((c3 == 5) | (c3 == 6)) | ((c3 == 1) & (Y < vy + 60)) | ((c3 == 10) & ~perto) | ((Y < vy - 5))) & ~(Y > vy + 75)
    bx = np.where(p3 & (Y > y3 - 60))[1]; cima(a3, u3, c3, (bx.min() + bx.max() + 1) / 2, y3, v, 'luz_capa', cabeca)
    cab = u3 & ((Y < vy + 60) & ~pano | cabeca) & ~nd.binary_dilation(pano & (Y > vy + 4), ES, 1); cab = comps(cab, 900); c6 = c3.copy(); yt = np.where(m3)[0].min(); r_, g_, b_ = a3[..., 0], a3[..., 1], a3[..., 2]; c6[cab & (r_ > 170) & (g_ > 100) & (b_ < 95) & (Y > yt + 70)] = 6
    poe('luz_cabeca', v, 0, codifica(*reduz(a3, cab, c6, (bx.min() + bx.max() + 1) / 2, y3, cara=(yt + 78, yt + 108) if v < 3 else None), False))
    # sentado
    a4, m4 = sen[v]; p4, u4, c4 = separa(a4, m4); y4 = np.where(m4)[0].max() + 1; ty = np.where(p4)[0].min(); Y = np.arange(m4.shape[0])[:, None]; g4 = np.where((c4 == 2) & (Y < np.where(m4)[0].min() + 150))[1]; g0 = np.where((c == 2) & (np.arange(m.shape[0])[:, None] < np.where(m)[0].min() + 150))[1]
    x4 = g4.max() - (g0.max() - x0); z = codifica(*reduz(a4, p4, c4, x4, y4), True); miolo = (z > 2 * NIV) & (z <= 4 * NIV); z = np.where(nd.binary_dilation(comps(miolo, 8), ES), z, 0)   # só a calça, a bota e o contorno delas
    if v > 2:
        for X in range(PW):
            L = np.where(z[:, X])[0]
            if len(L): z[max(0, L[0] - 5):L[0], X] = z[L[0] + (1 if len(L) > 1 else 0), X]
    poe('luz_senta', v, 0, z)
a5, m5 = sen[5]; p5, u5, c5 = separa(a5, m5); Y = np.arange(m5.shape[0])[:, None]; g5 = np.where((c5 == 2) & (Y < np.where(m5)[0].min() + 150))[1]; a, m = ang[0]; c = classes(a, m); g0 = np.where((c == 2) & (np.arange(m.shape[0])[:, None] < np.where(m)[0].min() + 150))[1]
poe('luz_monta', 0, 0, codifica(*reduz(a5, p5, c5, g5.max() - (g0.max() - info[0][0]), np.where(m5)[0].max() + 1), True))
# olhos fechados do capuz: pele por cima do olho e uma linha
for v in (0, 1, 2):
    z = pecas['luz_capuz'][v * 9]; am = (z >= 3 * NIV + 1) & (z <= 4 * NIV); lab, q = nd.label(nd.binary_dilation(am, ES)); f = np.zeros_like(z)
    for sy, sx in nd.find_objects(lab):
        f[sy.start:sy.stop, sx.start:sx.stop] = NIV - 4; f[sy.stop - 2, sx.start:sx.stop] = tinta((62, 28, 40))
    poe('luz_pisca', v, 0, np.where(z > 0, f, 0))
buf, IND = b'', {}
for n, qs in pecas.items():
    IND[n] = []
    for k, z in sorted(qs.items()):
        if not z.any(): continue
        ys, xs = np.where(z); y, x = ys.min(), xs.min(); q = z[y:ys.max() + 1, x:xs.max() + 1]; IND[n] += [k, len(buf), int(x - 8), int(y - 1), q.shape[1], q.shape[0]]; buf += q.astype(np.uint8).tobytes()
with open(os.path.join(R, 'client', 'sprites', 'luz-dados.js'), 'w', encoding='utf8', newline='\n') as f:
    f.write('// Gerado por tools/arte/corpo-da-luz.py a partir das folhas em arte/entrada/personagem/luz-*.jpg. Não edite à mão.\n// Mesmo formato de treinador-dados.js: [vista*9+quadro, posição, x, y, largura, altura] de cada peça.\n')
    f.write(f"export const PAL_LUZ = '{''.join('%02x%02x%02x' % c for c in MINHA)}';\nexport const TAM_LUZ = {len(buf)};\nexport const IND_LUZ = {json.dumps(IND, separators=(',', ':'))};\nexport const Z_LUZ = '{base64.b64encode(zlib.compress(buf, 9)[2:-4]).decode()}';\n")
print(len(buf), 'pontos;', os.path.getsize(os.path.join(R, 'client', 'sprites', 'luz-dados.js')) // 1024, 'KB;', {n: len(v) // 6 for n, v in IND.items()})
