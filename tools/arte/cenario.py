# Põe peças novas de cenário e ícones em client/mundo/cenario-dados.js, sem mexer nas que já existem:
#   python tools/arte/cenario.py [previa.png]
# Cada folha de arte/entrada/cenario tem fundo magenta e uma peça por casa. Rodar de novo troca a peça de mesmo nome.
import sys, os, re, base64, zlib
import numpy as np
from PIL import Image
from scipy import ndimage
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); ENT = os.path.join(RAIZ, 'arte', 'entrada', 'cenario'); SAIDA = os.path.join(RAIZ, 'client', 'mundo', 'cenario-dados.js')
# folha: (colunas, [(nome, altura em pontos) ou None]). Casa e farol: um ponto por pixel do mundo. O resto: dois pontos por pixel.
FOLHAS = {
  'farol': (2, [('farol', 142), None, None, None]),
  'cidade': (2, [('oficina', 90), ('loja', 88), ('mercado', 90), None]),
  'campos': (3, [('arvore_ouro', 88), ('arvore_laranja', 76), ('moita_ouro', 42), ('trigo', 34), ('girassois', 34), ('flores_ouro', 20), ('pedra_clara', 34), ('cristal_ouro', 42), ('poste', 73)]),
  'bosque': (3, [('arvore_mata', 96), ('arvore_alta', 96), ('moita_mata', 40), ('samambaia_mata', 30), ('cogumelo_luz', 34), ('flor_branca', 26), ('tronco_mata', 42), ('runa_mata', 46), ('cristal_mata', 40)]),
  'lago': (3, [('chorao', 90), ('arvore_azul', 78), ('moita_azul', 40), ('juncos_azuis', 38), ('lirio_azul', 30), ('conchas', 22), ('pedra_azul', 32), ('poste_lago', 62), ('cristal_lago', 42)]),
  'vulcao': (3, [('arvore_fogo', 88), ('arvore_carvao', 84), ('rocha_lava', 64), ('pedra_carvao', 34), ('flor_brasa', 28), ('capim_brasa', 32), ('monte_brasa', 34), ('coluna_negra', 62), ('cristal_fogo', 42)]),
  'vilas': (2, [('casa_copa', 184), ('casa_palafita', 160), ('barraca_pesca', 158), ('forja', 164)]),
  'vilas-pecas': (3, [('bigorna', 40), ('braseiro', 42), ('varal_peixe', 50), ('rede_pesca', 34), ('cesto_peixe', 32), ('canoa_azul', 48), ('escada_corda', 48), ('cesto_fruta', 38), ('tear', 48)]),
  'canion': (3, [('arvore_ambar', 86), ('cacto', 78), ('moita_caramelo', 40), ('paredao', 66), ('rocha_canion', 44), ('capim_dourado', 36), ('cacto_flor', 34), ('pote', 38), ('cristal_ambar', 42)]),
  'pico': (3, [('pinheiro_neve', 94), ('pinheiro_escuro', 80), ('moita_neve', 40), ('rocha_neve', 52), ('estalagmite', 52), ('flor_neve', 32), ('tronco_neve', 40), ('boneco_neve', 48), ('cristal_boreal', 44)]),
  'ruinas': (3, [('arvore_roxa', 92), ('arvore_lilas', 88), ('moita_roxa', 40), ('coluna_quebrada', 74), ('arco_ruina', 90), ('pedra_simbolo', 52), ('flor_violeta', 34), ('blocos', 44), ('cristal_violeta', 44)]),
  'ilhotas': (3, [('rocha_sombria', 58), ('cristal_apagado', 58), ('arvore_seca', 80), ('rachadura', 50), ('caveira', 64), ('coluna_branca', 76), ('altar', 66), ('cristal_pedestal', 74), ('flor_altar', 34)]),
  'vitral': (2, [('vitral_rosacea', 170), ('vitral_torre', 184), ('vitral_oficina', 172), ('vitral_hera', 178)]),
  'vitral-pecas': (3, [('poste_violeta', 74), ('fonte_vitral', 66), ('banco_vitral', 44), ('vaso_vitral', 54), ('estatua', 84), ('parede_vitral', 72), ('barraca_vitral', 88), ('escadinha', 46), ('moita_vitral', 42)]),
  'cristal': (1, [('cristal_vitral', 172)]),
  'barco': (1, [('vagalume', 150)]),
  'gestos': (4, [None] * 4 + [('g_oi', 42), ('g_riso', 42), ('g_apaixonado', 42), ('g_pisca', 42), ('g_uau', 42), ('g_triste', 42), ('g_bravo', 46), ('g_sono', 42)]),
  'estrelas': (2, [None, ('luminaria_lua', 68), ('tapete_estrelas', 60), ('globo_estrelas', 54)]),
  'itens': (4, [None, None, None, ('i_pilha_cobre', 36), ('i_pilha_prata', 36), ('i_pilha_ouro', 36), ('i_pocao', 36), ('i_pocao_grande', 36), ('i_elixir', 38), ('i_tonico', 36), ('i_reanimador', 36), ('i_fragmento', 36), ('i_fagulha', 36), ('i_ouro', 36), ('i_mochila', 38), ('i_prisma', 32)]),
  '../interface/simbolos1.jpg': (4, [(n, 40) for n in 'i_pata i_mochila i_mapa i_livro i_diario i_perfil i_engrenagem i_fechar i_balao i_bandeira i_trofeu i_relogio i_lua i_sol i_poente i_nuvem'.split()]),
  '../interface/simbolos2.jpg': (4, [(n, 40) for n in 'i_chuva i_neve i_vento i_trovao i_coracao i_espada i_escudo i_velocidade i_energia i_estrela i_cadeado i_certo i_exclama i_lupa i_som i_mao'.split()]),
  '../interface/simbolos3.jpg': (4, [(n, 40) for n in 'i_onda i_asa i_troca i_presente i_casa i_portal i_pessoas i_coroa i_medalha i_bussola i_sobe i_chefe i_sacola i_pena i_petisco i_sino'.split()]),
  '../interface/luzes.jpg': (4, [(n, 40) for n in 'i_luz_rubra i_luz_ambar i_luz_dourada i_luz_verdante i_luz_boreal i_luz_anil i_luz_violeta i_luz_todas i_impacto i_proteger i_espinho i_espiral i_corrente i_explosao i_cura i_garra'.split()]),
  'prisma': (2, [('prisma_base', 44), ('prisma_energia', 88), ('prisma_apagado', 88), ('cristais_prisma', 40)]),
  'marcos1': (2, [('moinho', 190), None, ('barco_abrigo', 150), ('chamine', 200)]),
  'arvore-oca': (1, [('arvore_oca', 236)]),
  'marcos2': (2, [('arco_ambar', 184), ('observatorio', 172), ('relogio_sol', 124), ('torre_afundada', 216)]),
  'torre': (2, [('bacia_torre', 56), ('vigia_pedra', 104), None, None]),
}
ILHA2 = {'canion', 'pico', 'ruinas', 'ilhotas', 'vitral', 'vitral-pecas', 'cristal', 'barco'}   # nestas o roxo e o rosa fazem parte do desenho: so o magenta puro e fundo
HALO = {'poste_violeta', 'estatua', 'coluna_branca', 'cristal_pedestal', 'flor_altar'}
VIDRO = {'i_pocao', 'i_pocao_grande', 'i_elixir', 'i_tonico', 'i_reanimador'}
def peca(a, m, nome, alto):
    lab, q = ndimage.label(m, np.ones((3, 3))); tam = ndimage.sum(m, lab, range(1, q + 1)); m = np.isin(lab, [i + 1 for i, t in enumerate(tam) if t > 60])
    if nome == 'poste_lago': r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = m & ~((r > g + 28) & (b > r + 20) & (r > 90))   # o halo da lanterna sobre o fundo rosa
    if nome in HALO: r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = m & ~(((np.minimum(r, b) - g > 45) & (r > 150)) | ((r > 200) & (b > g - 25) & (r > g + 60)))
    if nome == 'cristal_vitral': m = ndimage.binary_fill_holes(m)
    if nome in VIDRO: cheio = ndimage.binary_fill_holes(m); a = a.copy(); a[cheio & ~m] = [214, 232, 244]; m = cheio
    if nome == 'i_lumbra10': m = m | (ndimage.binary_fill_holes(m) & False)
    ys, xs = np.where(m); s = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); a, m = a[s].astype(float), m[s]
    sobra = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; perto = ndimage.binary_dilation(~m, iterations=5) & m; tira = np.where(perto & (sobra > 24), sobra * .9, 0); a[..., 0] -= tira; a[..., 2] -= tira   # a franja do fundo
    H, W = m.shape; h, w = alto, max(1, round(W * alto / H)); f = lambda z: np.asarray(Image.fromarray(z.astype(np.float32)).resize((w, h), Image.BOX))
    peso = f(m * 1.); c = np.stack([f(a[..., k] * m) for k in range(3)], -1) / np.maximum(peso, .01)[..., None]; q = peso > .5
    c = np.where(q[..., None], c, 0); suave = np.stack([ndimage.gaussian_filter(c[..., k], .8) for k in range(3)], -1); c = np.clip(c + (c - suave) * .55 * ndimage.binary_erosion(q)[..., None], 0, 255).astype(np.uint8)   # devolve o corte do ponto
    im = Image.fromarray(c[q][None]).quantize(56, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE); idx = np.asarray(im)[0]; pal = np.array(im.getpalette()[:168]).reshape(-1, 3)[:int(idx.max()) + 1]
    z = np.zeros(q.shape, np.uint8); z[q] = idx + 1; return z, pal
def ler():
    t = open(SAIDA, encoding='utf8').read(); L = [(n, int(w), int(h), p) for n, w, h, p in re.findall(r"^  (\w+): \[(\d+),(\d+),'([0-9a-f]*)'\]", t, re.M)]; b = zlib.decompress(base64.b64decode(re.search(r"PONTOS = '([^']+)'", t)[1]), -15); o, i = {}, 0
    for n, w, h, p in L: o[n] = np.frombuffer(b[i:i + w * h], np.uint8).reshape(h, w), np.array([[int(p[k + j:k + j + 2], 16) for j in (0, 2, 4)] for k in range(0, len(p), 6)]); i += w * h
    return o
tudo = ler(); novas = []
for fl, (k, casas) in FOLHAS.items():
    a = np.asarray(Image.open(os.path.join(ENT, fl if '.' in fl else fl + '.png')).convert('RGB')).astype(int); a = a[:min(a.shape[:2]), :min(a.shape[:2])]; r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = ~((np.minimum(r, b) - g > 95) & (np.minimum(r, b) > 120) & (abs(r - b) < 70)); N = a.shape[0] / k
    if fl in ILHA2: m = ~((np.minimum(r, b) - g > 150) & (abs(r - b) < 60))
    if fl == 'cristal': vao = ~m & (r < 205); a = a.copy(); a[vao] = [22, 18, 40]; m = m | vao; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lab, q = ndimage.label(m, np.ones((3, 3))); cel = {}
    for n, (sy, sx) in enumerate(ndimage.find_objects(lab), 1): j = min(k - 1, int((sy.start + sy.stop) / 2 / N)) * k + min(k - 1, int((sx.start + sx.stop) / 2 / N)); cel.setdefault(j, []).append(n)
    for j, d in enumerate(casas):
        if d: tudo[d[0]] = peca(a, np.isin(lab, cel[j]), *d); novas.append(d[0])
# ---------- a Lumbra: lanterna de mão com visor. O ciano do visor e da lente vira a cor da pilha no jogo ----------
def magenta(a): r, g, b = a[..., 0], a[..., 1], a[..., 2]; return (np.minimum(r, b) - g > 95) & (np.minimum(r, b) > 120) & (abs(r - b) < 70)
a = np.asarray(Image.open(os.path.join(ENT, 'lanterna.png')).convert('RGB')).astype(int)
for k, n in enumerate(['', '5', '10']):
    y = slice(int(k * 293), int((k + 1) * 293)); c = a[y]; m = ~magenta(c); tudo['lumbra' + n] = peca(c, m, 'lumbra', 30); novas.append('lumbra' + n)
    im = Image.fromarray(np.dstack([np.where(m[..., None], c, [255, 0, 255]).astype(np.uint8)])).rotate(32, Image.NEAREST, expand=True, fillcolor=(255, 0, 255)); q = np.asarray(im).astype(int); tudo['i_lumbra' + n] = peca(q, ~magenta(q), 'i_lumbra', 36); novas.append('i_lumbra' + n)
# ---------- os portões: um arco para cada lado, com o cristal da luz da região. As folhas abrem SEMPRE para fora da cidade ----------
c = np.asarray(Image.open(os.path.join(ENT, 'cidade.png')).convert('RGB')).astype(int)[455:880, 460:860]; M = ~magenta(c); H, W = M.shape
folhaE, folhaD = (102, 171), (232, 304)   # colunas das duas folhas no desenho
def tira(x0, x1):   # as folhas saem do arco: madeira e ferro entre as colunas
    return x0, x1
arco = c.copy(); mA = M.copy()
lab, q = ndimage.label(M & (np.arange(W)[None] > 88) & (np.arange(W)[None] < 318) & (np.arange(H)[:, None] > 128), np.ones((3, 3)))
def coluna(x): ys = np.where(M[130:, x])[0]; return (ys.min() + 130, ys.max() + 131) if len(ys) else None
FE = {x: coluna(x) for x in range(108, 172)}; FD = {x: coluna(x) for x in range(232, 298)}
for D in (FE, FD):
    for x, v in D.items():
        if v: mA[v[0]:v[1], x] = False
mA[128:, 96:304] = False
def reta(D, larg, alto):   # a folha vista de frente: cada coluna esticada para a mesma altura
    xs = [x for x, v in D.items() if v and v[1] - v[0] > 120]; o = np.zeros((alto, larg, 3), int)
    for i in range(larg): x = xs[int(i * len(xs) / larg)]; y0, y1 = D[x]; o[:, i] = c[np.clip((y0 + 2 + np.arange(alto) * (y1 - y0 - 4) / alto).astype(int), 0, H - 1), x]
    o[magenta(o) | ((np.minimum(o[..., 0], o[..., 2]) - o[..., 1]) > 40)] = [58, 52, 70]; o[:5] = o[-5:] = [30, 26, 38]; o[:, :4] = o[:, -4:] = [30, 26, 38]; return o
def tinta(img, m, cor):   # o cristal troca de cor
    r, g, b = img[..., 0], img[..., 1], img[..., 2]; yy = (r - b > 70) & (g - b > 30) & (r > 150) & (np.arange(img.shape[0])[:, None] < 140) & (np.arange(img.shape[1])[None] > 145) & (np.arange(img.shape[1])[None] < 255) & m
    l = (0.3 * r + 0.59 * g + 0.11 * b) / 190; o = img.copy(); o[yy] = np.clip(np.array(cor)[None] * l[yy][:, None] + np.clip(l[yy] - 1, 0, 1)[:, None] * 255, 0, 255); return o
CRISTAL = {'norte': (86, 200, 96), 'sul': (70, 150, 240), 'leste': None, 'oeste': (236, 72, 62)}
def monta(aberta):   # aberta: 'fundo' (para longe de quem olha), 'frente' (para perto) ou None (fechada)
    alto = H + 70; o = np.zeros((alto, W, 3), int); m = np.zeros((alto, W), bool)
    def cola(img, x, y, mk=None): h, w = img.shape[:2]; mk = np.ones((h, w), bool) if mk is None else mk; o[y:y + h, x:x + w][mk] = img[mk]; m[y:y + h, x:x + w] |= mk
    if aberta == 'fundo':
        for D in (FE, FD):
            for x, v in D.items():
                if v: cola(c[v[0]:v[1], x:x + 1], x, v[0])
    if aberta is None: cola(reta(FE, 104, 262), 96, H - 268); cola(reta(FD, 104, 262), 200, H - 268)
    cola(c, 0, 0, mA)
    if aberta == 'frente':   # a ponta solta vem para perto: desce e cresce
        for D, solta in ((FE, 1), (FD, 0)):
            f = reta(D, 72, 250)
            for i in range(72): q = (i / 71) if solta else 1 - i / 71; cola(np.repeat(f[:, i:i + 1], 1, 1), (98 if solta else 230) + i, H - 262 + int(q * 62))
    m[magenta(o) | ((np.minimum(o[..., 0], o[..., 2]) - o[..., 1]) > 60)] = False; return o, m   # sobra de rosa do fundo
pecas = {}
for lado, jeito in (('norte', 'fundo'), ('sul', 'frente')):
    for f in ('', '_f'): o, m = monta(None if f else jeito); pecas[f'portao_{lado}{f}'] = (tinta(o, m, CRISTAL[lado]), m)
# portões dos lados: um pilar em cima e outro embaixo; cada folha encosta no muro, para fora
pil = c[190:425, 318:400]; mp = mA[190:425, 318:400]; cr = c[8:140, 158:242]; mc = M[8:140, 158:242] & ((c[8:140, 158:242, 0] - c[8:140, 158:242, 2]) > 40); lb, qq = ndimage.label(mc); mc = lb == (1 + np.argmax(ndimage.sum(mc, lb, range(1, qq + 1)))); mc = ndimage.binary_dilation(ndimage.binary_fill_holes(mc), iterations=5)
for lado in ('leste', 'oeste'):
    dirr = lado == 'leste'
    for parte in ('', '2', '2_f'):
        o = np.zeros((380, 330, 3), int); m = np.zeros((380, 330), bool); X = 124
        if not parte.endswith('_f'):
            f = reta(FE if dirr else FD, 118, 212); x = X + 70 if dirr else X - 106; y = 150; o[y:y + 212, x:x + 118] = f; m[y:y + 212, x:x + 118] = True
        o[130:365, X:X + 82][mp] = pil[mp]; m[130:365, X:X + 82] |= mp
        k = cr.copy(); 
        if CRISTAL[lado]: l = (k @ [0.3, 0.59, 0.11]) / 190; k = np.clip(np.array(CRISTAL[lado])[None, None] * l[..., None] + np.clip(l - 1, 0, 1)[..., None] * 255, 0, 255).astype(int)
        o[10:142, X - 1:X + 83][mc] = k[mc]; m[10:142, X - 1:X + 83] |= mc
        pecas[f'portao_{lado}{parte}'] = (o, m)
f = reta(FE, 60, 262); pecas['portao_folha'] = (np.pad(f, ((6, 6), (6, 6), (0, 0))), np.pad(np.ones(f.shape[:2], bool), 6))   # a folha fechada, vista de lado
for n, (o, m) in pecas.items(): ys, xs = np.where(m); tudo[n] = peca(o, m, n, round((ys.max() - ys.min() + 1) * 74 / 425)); novas.append(n)
tx = np.asarray(Image.open(os.path.join(ENT, 'torre.png')).convert('RGB')).astype(int)   # as texturas da Torre Afundada: a folha tem 4 pontos por ponto
for n, x in (('piso_torre', 0), ('parede_torre', 512)): o = tx[514:1022, x + 2:x + 510]; tudo[n] = peca(o, np.ones(o.shape[:2], bool), n, 128); novas.append(n)
tudo.pop('portao', None)
px = base64.b64encode(zlib.compress(b''.join(z.tobytes() for z, _ in tudo.values()), 9)[2:-4]).decode()
with open(SAIDA, 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Objetos do cenário, casas, móveis e ícones. As peças novas entram por tools/arte/cenario.py. Não editar à mão.\n// nome: [largura, altura, cores]; os pontos vêm em seguida, um objeto depois do outro (0 = vazio).\nexport const CENARIO = {\n')
    for n, (z, pal) in tudo.items(): f.write(f"  {n}: [{z.shape[1]},{z.shape[0]},'{''.join('%02x%02x%02x' % tuple(int(v) for v in c) for c in pal)}'],\n")
    f.write(f"}};\nexport const PONTOS = '{px}';\n")
print(len(tudo), 'peças;', os.path.getsize(SAIDA) // 1024, 'KB;', {n: tudo[n][0].shape[::-1] for n in novas})
if len(sys.argv) > 1:
    im = Image.new('RGB', (760, 2400), (124, 178, 90)); x = y = alto = 0
    for n in novas:
        z, pal = tudo[n]; h, w = z.shape
        if x + w + 6 > 760: x, y, alto = 0, y + alto + 6, 0
        im.paste(Image.fromarray(np.vstack([[0, 0, 0], pal]).astype(np.uint8)[z]), (x + 3, y + 3), Image.fromarray(((z > 0) * 255).astype(np.uint8))); x += w + 6; alto = max(alto, h)
    im.crop((0, 0, 760, y + alto + 6)).resize((1520, (y + alto + 6) * 2), 0).save(sys.argv[1])
