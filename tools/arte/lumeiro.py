# As quatro poses do Lumeiro com a lanterna (folha 2x2 do Flow, de costas em diagonal):  python tools/arte/lumeiro.py
# erguendo, apontando, puxando e comemorando. Cada pose vira 48 de altura do corpo, no mesmo tamanho de ponto do personagem do jogo.
import sys, os, json
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); a = np.asarray(Image.open(os.path.join(R, 'arte/entrada/personagem/aponta-lanterna.jpg')).convert('RGB')).astype(int)[:888, :889]
m = ~((np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 110) & (np.minimum(a[..., 0], a[..., 2]) > 150)); T = []
for q in range(4):
    x0, y0 = (q % 2) * 444, (q // 2) * 444 + (0 if q < 2 else 12); s = np.s_[y0:y0 + 444, x0:x0 + 444]; A, M = a[s], m[s]; ys, xs = np.where(M); melhor = None
    for P in np.arange(8.1, 8.45, 0.05):
        for fx in np.arange(0, P, 1):
            # quanto as bordas da figura caem nas linhas da grade
            g = np.abs(np.diff(A.sum(2), axis=1)).sum(0); k = np.arange(fx, 440, P).astype(int); gx = g[np.clip(k, 0, len(g) - 1)].sum()
            if melhor is None or gx > melhor[0]: melhor = (gx, P, fx)
    P, fx = melhor[1], melhor[2]; g = np.abs(np.diff(A.sum(2), axis=0)).sum(1); fy = max(np.arange(0, P, 1), key=lambda f: g[np.clip(np.arange(f, 440, P).astype(int), 0, len(g) - 1)].sum())
    n = int(444 / P); o = np.zeros((n, n, 4), np.uint8)
    for y in range(n):
        for x in range(n):
            t = np.s_[int(fy + y * P + 2):int(fy + (y + 1) * P - 1), int(fx + x * P + 2):int(fx + (x + 1) * P - 1)]
            if M[t].size and M[t].mean() > 0.55: o[y, x] = [*np.median(A[t][M[t]], 0), 255]
    ys, xs = np.where(o[..., 3] > 0); T.append(o[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
# ---------- classes: K contorno · a b c pele · 1 2 3 roupa · 4 5 6 calça · 7 8 sapato · x y z lanterna · G vidro (minúsculo/menor = mais claro)
def classe(p):
    r, g, b = [int(v) for v in p[:3]]; l = 0.3 * r + 0.59 * g + 0.11 * b
    if p[3] == 0: return '.'
    if b > 190 and g > 170 and r < 130: return 'G'
    if r > 120 and r - g > 95 and b < 95: return '1' if r > 195 else '2'
    if r > 95 and r - g > 70 and b < 70: return '3'
    if b > 95 and b - r > 45 and b - g > 30: return '4' if b > 165 else '5'
    if g > 75 and g - r > 30 and g - b > 20: return '7' if g > 140 else '8'
    if r > 135 and g > 95 and r > b + 18: return 'a' if l > 190 else 'b' if l > 150 else 'c'
    if g > 70 and abs(g - b) < 40 and r <= g + 6: return 'x' if l > 112 else 'y'
    if b > 60 and g > 38 and r < g + 12: return 'z' if g > 52 else 'K'
    return 'K'
L = [[''.join(classe(p) for p in lin) for lin in t] for t in T]
L[3] = L[3][:40] + [L[3][39]] + L[3][40:46]   # a última saiu com a perna um ponto mais curta
open(os.path.join(R, 'client/sprites/lumeiro-dados.js'), 'w', encoding='utf-8', newline='\n').write('// Gerado por tools/arte/lumeiro.py: as quatro poses com a lanterna, uma letra por ponto. Não edite à mão.\nexport const POSES = ' + json.dumps(L, separators=(',', ':')) + ';\n')
