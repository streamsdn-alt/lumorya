# Assa as folhas das criaturas (3 fases x 5 vistas, fundo magenta) para client/sprites/vistas-dados.js
#   python tools/arte/criaturas.py [previa.png]
# Vistas: F frente, D diagonal, L lado, E diagonal de costas, C costas. No jogo todas olham para a ESQUERDA; ESPELHA diz quais sairam olhando para a direita na folha.
import sys, os, base64, zlib
import numpy as np
from PIL import Image
from scipy import ndimage
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); FOLHAS = os.path.join(RAIZ, 'arte/entrada/criaturas')
N, CORES, V = 78, 31, 'FDLEC'
DIR = 'DLE'
# por especie: as vistas de cada fase que precisam ser espelhadas
ESPELHA = {'quibo': ['D', 'D', 'DL'], 'mulbi': ['DL', 'DL', 'DLE'], 'lelumo': [DIR] * 3, 'zefiko': ['DL', 'DL', 'DLE'], 'mofru': ['DL', 'DL', 'DL'], 'trizo': ['', '', ''], 'ogalu': ['DLE', 'DLE', 'DLE'], 'vizu': ['DLE', 'DLE', 'DL'],
           'orek': [DIR, DIR, 'DL'], 'hesvi': ['DLE', 'DLE', 'DLE'], 'dalquo': ['DLE', 'DLE', 'D'], 'auken': [DIR, 'DL', 'DL'], 'nubru': ['DLE', 'DL', 'DL'], 'fliku': ['DLE', 'DLE', 'DLE'], 'plibo': ['', '', 'DLE'], 'ezuvi': [DIR, DIR, DIR], 'sorvhael': [''],
           'fizco': ['DLE', 'DLE', 'DLE'], 'yurzo': ['', '', ''], 'vimbo': ['DL', 'DL', 'DL'], 'ozen': ['D', 'DL', 'DL'], 'druvo': ['D', 'DL', 'D'], 'gombu': ['DLE', 'DLE', 'DL'], 'kezun': ['DLE', 'DLE', 'DLE'], 'suvra': ['', 'D', 'DL'], 'obrox': ['DL', 'DL', 'DL'], 'varkhendu': ['E'],
           'lhumbe': ['E', '', ''], 'fopi': ['DLE', 'DLE', 'DLE'], 'glyvu': ['DLE', 'DL', 'DL'], 'yulmi': ['LE', 'DLE', 'DLE'], 'karkub': ['LE', 'DL', 'DL'], 'dhoskel': ['', '', 'D'], 'trundi': ['E', '', ''], 'ulvane': ['DLE', 'DL', 'DL'], 'bhorum': ['', 'DLE', 'DLE'], 'ioruamel': ['DLE'],
           'gludo': ['L', 'DL', 'DL'], 'xufi': ['DL', 'DL', 'DL'], 'lhozi': ['', '', 'DL'], 'barug': ['DLE', 'DLE', 'DLE'], 'ghunko': ['DLE', 'E', 'DL'], 'bipru': ['DLE', 'DLE', 'DLE'], 'uivro': ['DLE', 'DLE', 'DL'], 'caziro': ['DLE', 'DLE', 'D'], 'vorgu': ['', 'D', 'DL'], 'naluve': ['DLE'],
           'duxi': ['DL', '', 'DL'], 'tobrun': ['DL', 'DL', 'DL'], 'nhoko': ['DL', 'DL', 'DL'], 'hargo': ['DLE', 'DLE', 'DLE'], 'ivivi': ['', '', 'DLE'], 'pazelo': ['DLE', 'DL', 'D'], 'uzhelo': ['', '', 'D'], 'wezi': ['', 'DL', ''], 'ubrak': ['', 'D', 'DL'], 'othumare': [''],
           'nipro': ['', 'DL', 'DL'], 'qizu': ['DLE', 'DLE', 'DL'], 'huomi': ['DL', 'DL', 'DL'], 'pufru': ['DLE', 'DLE', 'DL'], 'umolo': ['DLE', 'DLE', 'DL'], 'zuivo': ['', '', 'E'], 'eilhume': ['DL', 'DLE', 'DLE'], 'zondru': ['DLE', 'DLE', 'DLE'], 'gromval': ['DLE', 'DLE', 'DLE'], 'yelune': ['DL'],
           'razhi': ['DL', 'DL', 'DL'], 'pimfu': ['D', 'D', ''], 'dobrak': ['DL', 'DL', 'L'], 'unkelo': ['', 'D', 'DL'], 'okhu': ['', '', ''], 'trive': ['DL', 'DL', 'DL'], 'zhuma': ['DL', 'DL', 'DL'], 'loyru': ['D', 'DLE', 'DL'], 'zeptu': ['D', 'D', 'DLE'], 'kuzael': ['DLE'], 'aurivael': [''], 'nolumei': ['E'], 'vesperuon': ['']}
TROCA = {('nipro', 2): {'L': 'D'}, ('unkelo', 1): {'L': 'D'}}      # (especie, fase): {vista: vista usada no lugar}
LENDA = {'sorvhael': dict(F=(0, 0, 340, 300), D=(355, 0, 612, 300), L=(630, 0, 880, 300), E=(0, 305, 325, 590), C=(285, 590, 600, 880)),
         'varkhendu': dict(F=(0, 0, 312, 440), D=(312, 0, 610, 440), L=(620, 0, 880, 440), E=(0, 440, 293, 880), C=(293, 440, 600, 880)),
         'naluve': dict(F=(0, 0, 290, 440), D=(290, 0, 575, 440), L=(575, 0, 880, 440), E=(0, 440, 295, 880), C=(300, 440, 600, 880)),
         'ioruamel': dict(F=(0, 0, 300, 445), D=(300, 0, 580, 445), L=(590, 0, 880, 445), E=(0, 445, 280, 880), C=(285, 445, 600, 880)),
         'yelune': dict(F=(0, 0, 300, 438), D=(300, 0, 590, 438), L=(590, 0, 880, 438), E=(0, 438, 297, 880), C=(297, 438, 600, 880)),
         'kuzael': dict(F=(0, 0, 270, 447), D=(270, 0, 553, 447), L=(553, 0, 880, 447), E=(0, 447, 300, 880), C=(300, 447, 600, 880)),
         'othumare': dict(F=(0, 0, 265, 441), D=(265, 0, 580, 441), L=(580, 0, 880, 441), E=(0, 441, 315, 880), C=(315, 441, 600, 880))}
# os celestiais: aqui vale o meio de cada desenho, porque as caixas se cruzam na folha; as cinco vistas ficam na mesma escala
ASTROS = {'aurivael': dict(F=(0, 0, 330, 440), D=(330, 0, 880, 270), L=(330, 270, 880, 470), E=(0, 460, 335, 880), C=(335, 470, 640, 880)),
          'nolumei': dict(F=(0, 0, 290, 435), D=(290, 0, 583, 435), L=(583, 0, 880, 435), E=(0, 435, 315, 880), C=(315, 435, 640, 880)),
          'vesperuon': dict(F=(0, 0, 265, 435), D=(265, 0, 545, 435), L=(545, 0, 880, 435), E=(0, 435, 360, 880), C=(360, 435, 640, 880))}
# desenhos que se encostam na folha: (coluna, de, ate); APAGA: linhas que sobram (de, ate)
CORTES = {'xufi': [(186, 600, 880), (354, 600, 880), (531, 600, 880), (704, 600, 880)], 'okhu': [(582, 680, 814), (568, 814, 880)] + [(x, 812, 817) for x in range(567, 584, 3)]}
APAGA = {'eilhume': [(205, 350)], 'dalquo': [(352, 531)], 'ulvane': [(357, 512)], 'uzhelo': [(364, 592)], 'pimfu': [(359, 506)], 'huomi': [(197, 318), (524, 685)]}   # folhas que saíram com linhas a mais: ficam só três fases
PRISMA = 0.42   # quanto a roda de cores gira na versao prismatica
def mascara(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.minimum(r, b) - g
    return ~((m > 88) & (abs(r - b) < 48) & (np.minimum(r, b) > 110) & (g < 90))
def pedacos(nome):
    a = np.asarray(Image.open(os.path.join(FOLHAS, nome + '.png')).convert('RGB')).astype(int); m = mascara(a)
    if nome == 'unkelo': m = ~((np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 150) & (a[..., 0] > 190))   # a capa roxa nao e fundo
    if nome == 'ivivi': m &= ~((a[..., 0] > 190) & (a[..., 2] > a[..., 1] + 8) & (a[..., 2] > 90))   # o clarao do sol sobre o rosa
    H, W = m.shape
    for y in range(545, 880) if nome == 'zefiko' else []:   # as caudas da terceira fase se encostam na folha
        x = int(np.interp(y, [545, 600, 680, 760, 880], [303, 306, 341, 336, 345])); m[y, x - 1:x + 2] = False; m[y, 549:552] = False
    for x, y0, y1 in CORTES.get(nome, []): m[y0:y1, x - 1:x + 2] = False
    for y0, y1 in APAGA.get(nome, []): m[y0:y1] = False
    if nome == 'eilhume':   # as pontas das caudas da linha que saiu
        lab, q = ndimage.label(m, np.ones((3, 3)))
        for n, z in enumerate(ndimage.find_objects(lab), 1):
            if z[0].start == APAGA[nome][0][1] and (lab[z] == n).sum() < 2500 and z[0].stop < 385: m[lab == n] = False
    if nome in LENDA: return a, [{v: (lambda z, c=c: (z.__setitem__((slice(c[1], c[3]), slice(c[0], c[2])), m[c[1]:c[3], c[0]:c[2]]), z)[1])(np.zeros_like(m)) for v, c in LENDA[nome].items()}]
    if nome in ASTROS:
        lab, q = ndimage.label(m, np.ones((3, 3))); d = {v: np.zeros_like(m) for v in V}
        for n, (sy, sx) in enumerate(ndimage.find_objects(lab), 1):
            y, x = (sy.start + sy.stop) / 2, (sx.start + sx.stop) / 2
            for v, c in ASTROS[nome].items():
                if c[0] <= x < c[2] and c[1] <= y < c[3] and (lab[sy, sx] == n).sum() > 60: d[v] |= lab == n
        return a, [d]
    lab, q = ndimage.label(m, np.ones((3, 3))); ob = ndimage.find_objects(lab); tam = ndimage.sum(m, lab, range(1, q + 1))
    # as linhas: agrupa os corpos grandes pela altura do pe
    corpos = [(n + 1, s) for n, s in enumerate(ob) if tam[n] > 2500]; fases = [[], [], []]; pes = sorted((s[0].stop, n) for n, s in corpos)
    cortes = sorted(range(1, len(pes)), key=lambda i: pes[i - 1][0] - pes[i][0])[:2]; cortes = sorted(cortes); k = 0; donos = {}
    for i, (y, n) in enumerate(pes):
        while k < 2 and i >= cortes[k]: k += 1
        fases[k].append(n)
    saida = []
    for f in fases:
        f.sort(key=lambda n: ob[n - 1][1].start + ob[n - 1][1].stop); d = {}
        for n in f:
            s = ob[n - 1][1]; col = min(4, int((s.start + s.stop) / 2 / (W / 5))); d.setdefault(col, []).append(n)
        saida.append({V[c]: np.isin(lab, L) for c, L in d.items()})
    for n, s in enumerate(ob):   # pedaco pequeno (chama, coroa): vai com o corpo mais perto
        if tam[n] > 2500 or tam[n] < 70: continue
        y, x = (s[0].start + s[0].stop) // 2, (s[1].start + s[1].stop) // 2; mel = None
        for d in saida:
            for v, z in d.items():
                ys, xs = np.where(z); e = max(0, xs.min() - x, x - xs.max()) + max(0, ys.min() - y, y - ys.max())
                if mel is None or e < mel[0]: mel = (e, z)
        if mel and mel[0] < 26: mel[1][lab == n + 1] = True
    return a, saida
TOM = dict(razhi='violeta', plibo='anil', gludo='anil', vorgu='anil', ghunko='anil', caziro='anil', nipro='boreal', zuivo='boreal', qizu='boreal', umolo='boreal', trundi='verdante', glyvu='verdante', trizo='dourada', hesvi='dourada')
def corta(a, m, k, espelha, tom=None):
    ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; k = max(k, (x1 - x0) / N, (y1 - y0) / N); L, A = max(1, round((x1 - x0) / k)), max(1, round((y1 - y0) / k)); fx, fy = (x1 - x0) / L, (y1 - y0) / A; o = np.zeros((A, L, 4), np.uint8)
    for y in range(A):
        for x in range(L):
            s = (slice(int(round(y0 + y * fy)), max(int(round(y0 + y * fy)) + 1, int(round(y0 + (y + 1) * fy)))), slice(int(round(x0 + x * fx)), max(int(round(x0 + x * fx)) + 1, int(round(x0 + (x + 1) * fx))))); mm = m[s]
            if mm.sum() * 2 < mm.size: continue
            p = a[s][mm]; med = np.sort(p, 0)[len(p) // 2]; c = p[np.argmin(((p - med) ** 2).sum(1))]; o[y, x] = [*np.clip(c, 0, 255), 255]
    q = np.pad(o[..., 3] > 0, 1); borda = (o[..., 3] > 0) & ~(q[:-2, 1:-1] & q[2:, 1:-1] & q[1:-1, :-2] & q[1:-1, 2:]); f = o.astype(int); sobra = np.minimum(f[..., 0], f[..., 2]) - f[..., 1]
    if tom:   # luz fina (anel, runa, gota) misturada com o fundo: volta para a cor da luz da criatura em vez de virar contorno
        fina = borda & (sobra > 12) & (f[..., 1] > 92); g = f[..., 1]
        if tom == 'violeta': o[fina, :3] = [224, 194, 255]
        else: o[..., 0] = np.where(fina, np.minimum(f[..., 0], g if tom == 'dourada' else g * (0.7 if tom == 'verdante' else 0.8)), o[..., 0]); o[..., 2] = np.where(fina, np.minimum(f[..., 2], g * 0.75), o[..., 2]) if tom in ('dourada', 'verdante') else o[..., 2]
        borda &= ~fina
    mau = borda & (sobra > 50); o[mau, :3] = [27, 20, 48]   # franja do fundo vira contorno
    return o[:, ::-1] if espelha else o
def gira(c):   # prismatico: outra cor, a mesma luz
    import colorsys
    h, s, v = colorsys.rgb_to_hsv(*(np.array(c) / 255)); return [round(t * 255) for t in colorsys.hsv_to_rgb((h + PRISMA) % 1, min(1, s * 1.05), v)] if s > 0.12 and v > 0.2 else list(map(int, c))
def assa(nome):
    a, fases = pedacos(nome); saida = []
    for i, d in enumerate(fases):
        falta = [v for v in V if v not in d]
        if falta: print('  falta', nome, i, falta)
        Q = []; unica = max(max(np.ptp(np.where(z)[0]), np.ptp(np.where(z)[1])) + 1 for z in d.values()) / N if nome in ASTROS else 0
        for v in V:
            w = TROCA.get((nome, i), {}).get(v, v)
            if w not in d: w = {'E': 'C', 'D': 'F', 'L': 'D', 'C': 'E', 'F': 'D'}[w]
            Q.append(corta(a, d[w], unica or (4.35 if nome in LENDA else 4 if (nome, i, v) == ('mofru', 0, 'F') else 5), w in ESPELHA[nome][i], TOM.get(nome)))
        T = np.concatenate([q[q[..., 3] > 0][:, :3] for q in Q]); im = Image.fromarray(T[None]).quantize(CORES, method=Image.Quantize.MAXCOVERAGE, kmeans=4, dither=Image.Dither.NONE); pal = np.array(im.getpalette()[:CORES * 3], int).reshape(-1, 3); idx = np.asarray(im)[0] + 1
        sh = np.array([gira(c) for c in pal]); med, bruto, n = [], [], 0
        for q in Q:
            A, L = q.shape[:2]; o = q[..., 3] > 0; z = np.zeros((A, L), np.uint8); z[o] = idx[n:n + o.sum()]; n += int(o.sum()); bruto.append(z); meio = o[:, max(0, L // 2 - 7):L // 2 + 7].mean(1); cheio = [y for y in range(A - 3) if meio[y:y + 4].mean() > .8]; med += [L, A, int(cheio[0] if cheio else A // 3)]
        hexa = lambda P: ''.join('%02x%02x%02x' % tuple(int(t) for t in c) for c in P)
        saida.append((f'{nome}:{i}', [med, hexa(pal), hexa(sh), base64.b64encode(zlib.compress(b''.join(z.tobytes() for z in bruto), 9)[2:-4]).decode()], (bruto, pal, sh)))
    return saida
if __name__ == '__main__':
    import json
    from multiprocessing import Pool
    ativas = open(os.path.join(RAIZ, 'tools/dados.mjs'), encoding='utf8').read().split('const ATIVAS')[1].split(']')[0].lower()   # so vao para o jogo as que ja aparecem nele
    with Pool(6) as P: T = [x for l in P.map(assa, [n for n in ESPELHA if f"'{n}'" in ativas or n in ASTROS]) for x in l]
    with open(os.path.join(RAIZ, 'client/sprites/vistas-dados.js'), 'w', encoding='utf8', newline='\n') as f: f.write('// Gerado por tools/arte/criaturas.py: as cinco vistas de cada criatura. Não editar à mão.\n// forma: [largura, altura e linha das costas de cada vista (F, D, L, E, C), cores, cores do prismático, pontos]\nexport const VISTAS_DADOS = {\n' + '\n'.join(f"  '{k}': {json.dumps(d, separators=(',', ':'))}," for k, d, _ in T) + '\n};\n')
    print(len(T), 'formas')
    if len(sys.argv) > 1:
        T = T[int(sys.argv[2]) if len(sys.argv) > 2 else 0:][:51]; por = 17; W = Image.new('RGB', (80 * 6 * 3 + 20, 80 * por), (120, 180, 110))
        for n, (k, d, (br, pal, sh)) in enumerate(T):
            for v in range(6):
                z = br[min(v, 2) if v == 5 else v]; P = sh if v == 5 else pal; A, L = z.shape; r = np.zeros((A, L, 4), np.uint8); r[z > 0, :3] = P[z[z > 0] - 1]; r[z > 0, 3] = 255; e = Image.fromarray(r); W.paste(e, (n // por * 490 + v * 80 + (80 - L) // 2, n % por * 80 + 79 - A), e)
        W.save(sys.argv[1])
