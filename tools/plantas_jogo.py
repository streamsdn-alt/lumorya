# Leva as plantas aprovadas para dentro do jogo: python tools/plantas_jogo.py [1]  →  content/mapas/ilha1.js
# Um caractere por tile. Quem lê é engine/mundo.js. Mudou a planta? Rode isto de novo e depois os testes.
import sys, os, zlib, base64, json
sys.argv, ARGS = sys.argv[:1], sys.argv[1:]
import importlib.util
_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'plantas.py'); sp = importlib.util.spec_from_file_location('plantas', _p); P = importlib.util.module_from_spec(sp); sp.loader.exec_module(P)
np, nd = P.np, P.nd
# chão: b base da região · m mar · a água · l lava · g gelo · s areia · t trilha · d rota difícil · c atalho · p ponte · v tábuas · f penhasco · h alto do platô · k banco de areia da maré
# u rachadura de luz (não se nada) · q o outro chão da região (neve, areia, pedra)
# parede: . livre · b barreira entre regiões · c crista de dentro do bioma · x obstáculo que se abre · n atalho que abre pelo outro lado
def tile(m): return m[1::2, 1::2]
INTERNO = dict(cidade='vila', campos='campo', floresta='bosque', altas='ruinas', fundas='ruinas2')   # as chaves que o motor usa; na tela aparece o nome de content/regioes.js
nome_ = lambda r: INTERNO.get(r, r)
def exporta(k):
    I = P.ILHAS[k](); P.planta(I); J = I['jogo']; W, H = I['tam']; ids = list(I['regioes']); t = {n: tile(v) for n, v in J.items()}
    yy, xx = np.mgrid[0:H, 0:W] + .5; terra = t['terra'] & ~t['canal']; ch = np.full((H, W), 'm'); ch[terra] = 'b'
    ch[terra & t['margem']] = 's'; ch[t['terra'] & (t['cm'] < 1.6)] = 's'; ch[t['gelo'] & terra] = 'g'; ch[t['agua'] & terra] = 'a'; ch[t['lava'] & terra] = 'l'
    luz = 'luz' in I['barreiras'].values(); racha = t['bar'] & ~t['aberto'] & terra
    if luz:
        ch[(ch == 'a') & racha] = 'u'; g = np.random.default_rng(5).random((H, W))
        for x, y, a, b, _ in I.get('chao', []): e = np.hypot((xx - x) / a, (yy - y) / b); ch[(ch == 'b') & (e + (g - .5) * .16 < 1)] = 'q'
    ch[t['alto']] = 'h'; ch[t['beira']] = 'f'; vivo = t['trilha'] | t['dura'] | t['atalho']
    liq = np.isin(ch, list('malu')); perto = nd.distance_transform_edt(~vivo)
    ch[t['atalho'] & ~liq] = 'c'; ch[t['dura'] & ~liq] = 'd'; ch[t['trilha'] & ~liq] = 't'
    ponte = liq & t['terra'] & (perto < 1.6) & ~((ch == 'm') & ~t['terra']); ch[ponte & (nd.distance_transform_edt(~(t['aberto'] | t['bar'])) < 9)] = 'p'
    ch[t['tabua'] & np.isin(ch, list('amsb'))] = 'v'
    for x, y, a, b in I.get('bancos', []): ch[(np.hypot((xx - x) / a, (yy - y) / b) < 1) & (ch == 'm')] = 'k'
    for a, b, balsa in I.get('pontes', []):
        if balsa: continue
        a, b = np.array(a, float), np.array(b, float); u = (b - a) / np.hypot(*(b - a)); q = (xx - a[0]) * u[0] + (yy - a[1]) * u[1]; d = abs(-(xx - a[0]) * u[1] + (yy - a[1]) * u[0]); ch[(d < 1.5) & (q > -2) & (q < np.hypot(*(b - a)) + 2) & (ch == 'm')] = 'p'
    pa = np.full((H, W), '.'); seco = ~np.isin(ch, list('malupvk')); pa[t['bar'] & ~t['aberto'] & seco] = 'b'
    cr = t['crista'] & seco & (perto > 1.4) & (pa == '.'); pa[cr] = 'c'
    for x, y, r, ang, tipo, obst in I.get('tocas', []):   # anel fechado, com uma entrada de três tiles
        e = np.hypot(xx - x, (yy - y) / .8); anel = (e > r - .8) & (e < r + .9) & seco; pa[anel & (pa == '.')] = 'c'; px, py = x + r * np.cos(ang), y + r * .8 * np.sin(ang); lado = abs(np.cos(ang)) > .7; m = (abs(yy - py) < 1.5 if lado else abs(xx - px) < 1.5) & (np.hypot(xx - px, yy - py) < 2.6) & anel; pa[m] = 'x'
        pa[(e <= r - .8)] = '.'; fora = (np.hypot(xx - px - np.cos(ang) * 2.4, yy - py - np.sin(ang) * 2.4) < 2); pa[fora & (pa == 'c')] = '.'
    for p in I['passagens']:
        if p['tipo'] == 'depois': x, y = p['q']; pa[(np.hypot(xx - x, yy - y) < 5) & t['aberto'] & (abs(yy - y) < 1) & (t['bar'] | t['atalho'])] = 'n'
    if k == '1':   # a muralha redonda é desenhada pelo jogo; aqui só o vão
        pa[(t['reg'] == 0) & (pa != '.')] = '.'; d = np.hypot((xx - 160) / 35, (yy - 150) / 30); pa[(d < 1.16) & (pa == 'b')] = '.'
    reg = np.where(t['reg'] < 0, ids.index('arena2') if 'arena2' in ids and False else 63, t['reg']); reg[(ch == 'm') | (ch == 'k')] = 63
    if 'arena2' in ids: a = np.hypot(xx - 128, (yy - 116) * 1.2) < 21; reg[(ch == 'p') & (t['reg'] < 0) & (xx < 153)] = ids.index('arena2'); reg[(ch == 'p') & (t['reg'] < 0) & (xx >= 153)] = ids.index('baia')
    for x, y, a, b in I.get('bancos', []): m = ch == 'k'; m &= np.hypot((xx - x) / a, (yy - y) / b) < 1.1; q = [l for l in I['lugares'] if l['tipo'] == 'mare' and np.hypot(l['x'] - x, l['y'] - y) < 8][0]; reg[m] = ids.index(q['reg'])
    txt = ''.join(''.join(r) for r in ch) + ''.join(''.join(r) for r in pa) + ''.join(chr(48 + v) for v in reg.ravel())
    c = zlib.compressobj(9, zlib.DEFLATED, -15); z = base64.b64encode(c.compress(txt.encode()) + c.flush()).decode()
    lug = [dict(n=l['n'], x=l['x'], y=l['y'], como=l['tipo'], regiao=nome_(l['reg']), nome=l['nome'], pecas=[[p[0], round(l['x'] + p[1], 1), round(l['y'] + p[2], 1)] for p in l['pecas']]) for l in I['lugares']]
    D = dict(w=W, h=H, regioes=[nome_(q) for q in ids], passagens=[dict(n=p['n'], a=nome_(p['a']), b=nome_(p['b']), x=p['q'][0], y=p['q'][1], tipo=p['tipo'], nome=p['t'].split(':')[0].split(' (')[0]) for p in I['passagens']], lugares=lug, achados=[[round(a, 1), round(b, 1)] for a, b in I['achados']], encontros=[list(e) for e in I['encontros']], ninhos=[list(e) for e in I['ninhos']], portais=[list(e) for e in I['portais']], tocas=[[c_[0], c_[1], c_[2], round(c_[3], 2), c_[5][2:]] for c_ in I.get('tocas', [])], marcos=[list(m[:3]) for m in I['marcos']])
    n = 'ilha' + k; os.makedirs(os.path.join(P.RAIZ, 'content/mapas'), exist_ok=True)
    with open(os.path.join(P.RAIZ, 'content/mapas', n + '.js'), 'w', encoding='utf-8', newline='\n') as f: f.write(f"// Gerado por tools/plantas_jogo.py a partir da planta aprovada. Não edite à mão: mude a planta e rode a ferramenta.\nexport const PLANTA = {json.dumps(D, ensure_ascii=False)};\n// chão, parede e região, um caractere por tile (deflate em base64)\nexport const GRADE = '{z}';\n")
    print(n, len(z), 'letras; paredes', int((pa != '.').sum()))
    cores = dict(u=(190, 160, 255), q=(240, 230, 220), b=(150, 200, 120), m=(46, 104, 180), a=(92, 170, 236), l=(240, 104, 40), g=(180, 220, 240), s=(240, 220, 158), t=(226, 192, 130), d=(196, 128, 92), c=(214, 170, 240), p=(150, 96, 50), v=(180, 130, 80), f=(90, 74, 72), h=(235, 235, 200), k=(200, 190, 140))
    im = np.zeros((H, W, 3), np.uint8)
    for q, v in cores.items(): im[ch == q] = v
    b = ch == 'b'; im[b] = np.array([I['regioes'][i]['cor'] for i in ids] + [[0, 0, 0]] * 60)[np.minimum(reg, len(ids))][b]
    for q, v in dict(b=(30, 60, 30), c=(60, 40, 60), x=(255, 0, 0), n=(255, 0, 255)).items(): im[pa == q] = v
    P.Image.fromarray(im).resize((W * 4, H * 4), P.Image.NEAREST).save(os.path.join(os.environ.get('TEMP', '.'), f'grade-{n}.png'))
for k in ARGS or ['1']: exporta(k)
