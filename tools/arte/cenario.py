# Põe peças novas de cenário e ícones em client/mundo/cenario-dados.js, sem mexer nas que já existem:
#   python tools/arte/cenario.py [previa.png]
# Cada folha de arte/entrada/cenario tem fundo magenta e uma peça por casa. Rodar de novo troca a peça de mesmo nome.
import sys, os, re, base64, zlib
import numpy as np
from PIL import Image, ImageDraw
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
  'ilhotas': (3, [('rocha_sombria', 58), ('cristal_apagado', 58), ('arvore_seca', 80), ('rachadura', 50), ('caveira', 64), ('coluna_branca', 76), None, ('cristal_pedestal', 74), ('flor_altar', 34)]),
  'vitral-pecas': (3, [None, None, None, None, ('estatua', 84), ('parede_vitral', 72), ('barraca_vitral', 88), ('escadinha', 46), ('moita_vitral', 42)]),
  'barco': (1, [('vagalume', 150)]),
  'gestos': (4, [None] * 4 + [('g_oi', 42), ('g_riso', 42), ('g_apaixonado', 42), ('g_pisca', 42), ('g_uau', 42), ('g_triste', 42), ('g_bravo', 46), ('g_sono', 42)]),
  'estrelas': (2, [None, ('luminaria_lua', 68), ('tapete_estrelas', 60), ('globo_estrelas', 54)]),
  'itens': (4, [None, None, None, ('i_pilha_cobre', 36), ('i_pilha_prata', 36), ('i_pilha_ouro', 36), ('i_pocao', 36), ('i_pocao_grande', 36), ('i_elixir', 38), ('i_tonico', 36), ('i_reanimador', 36), ('i_fragmento', 36), ('i_fagulha', 36), ('i_ouro', 36), ('i_mochila', 38), None]),
  '../interface/simbolos1.jpg': (4, [(n, 40) for n in 'i_pata i_mochila i_mapa i_livro i_diario i_perfil i_engrenagem i_fechar i_balao i_bandeira i_trofeu i_relogio i_lua i_sol i_poente i_nuvem'.split()]),
  '../interface/simbolos2.jpg': (4, [(n, 40) for n in 'i_chuva i_neve i_vento i_trovao i_coracao i_espada i_escudo i_velocidade i_energia i_estrela i_cadeado i_certo i_exclama i_lupa i_som i_mao'.split()]),
  '../interface/simbolos3.jpg': (4, [(n, 40) for n in 'i_onda i_asa i_troca i_presente i_casa i_portal i_pessoas i_coroa i_medalha i_bussola i_sobe i_chefe i_sacola i_pena i_petisco i_sino'.split()]),
  '../interface/time-icone.jpg': (2, [('i_time', 40), None, None, None]),
  '../interface/luzes.jpg': (4, [(n, 40) for n in 'i_luz_rubra i_luz_ambar i_luz_dourada i_luz_verdante i_luz_boreal i_luz_anil i_luz_violeta i_luz_todas i_impacto i_proteger i_espinho i_espiral i_corrente i_explosao i_cura i_garra'.split()]),
  'prismas.jpg': (3, [('i_prisma_rubra', 30), ('i_prisma_ambar', 30), ('i_prisma_dourada', 30), ('i_prisma_verdante', 30), ('i_prisma_boreal', 30), ('i_prisma_anil', 30), ('i_prisma_violeta', 32), ('i_prisma_lendario', 32), ('i_prisma', 22)]),
  'prisma': (2, [('prisma_base', 44), ('prisma_energia', 88), ('prisma_apagado', 88), ('cristais_prisma', 40)]),
  'marcos1': (2, [('moinho', 190), None, ('barco_abrigo', 150), ('chamine', 200)]),
  'arvore-oca': (1, [('arvore_oca', 236)]),
  'marcos2': (2, [('arco_ambar', 184), ('observatorio', 172), ('relogio_sol', 124), ('torre_afundada', 216)]),
  'presentes.jpg': (3, [('presente_vermelho', 24), ('presente_azul', 24), ('presente_roxo', 25), ('presente_verde', 25), ('presente_aberto', 32), ('presente_saco', 27), ('conchas', 26), ('perola', 30), ('estrela_concha', 26)]),
  'miudos.jpg': (3, [('flor_rosa', 27), ('flor_azul', 27), ('capim', 24), ('gelinhos', 28), ('seixos', 20), ('pedrinhas', 26), ('tufo_seco', 30), ('blocos', 46), ('vitoria', 24)]),
  # a cidade da luz (0.20.0): pedra clara, telhado índigo, latão e um vidro aceso em cada casa
  'luz-tenda.png': (1, [('tenda', 112)]), 'luz-tenda-icone.png': (1, [('i_tenda', 32)]),   # a loja de rua dos jogadores (0.20.0)
  'luz-lojas.jpg': (2, [('loja', 91), ('mercado', 92), ('oficina', 91), ('atelie', 91)]),
  'luz-casas.jpg': (2, [('moveis', 92), ('casinha', 75), ('casona', 87), ('torre_azul', 102)]),
  'luz-farol-cheio.jpg': (1, [('farol', 193)]),
  'luz-portao.jpg': (2, [('portao_arco', 160), ('portao_pilar', 128), ('moinho', 176), ('moinho_pas', 176)]),
  'luz-pecas.jpg': (3, [('poste', 84), ('mural', 72), ('fonte', 53), ('banco', 72), ('banco_costas', 60), ('mesa_redonda', 58), ('banquinho_redondo', 28), ('jardineira', 40), ('vaso_bola', 64)]),
  # 0.21.0: folhas deitadas (colunas, linhas). larg: a medida é a largura, para peças da mesma folha saírem na mesma escala
  'v21-casas.jpg': ((2, 2), [('vitral_rosacea', -256), ('vitral_torre', -256), ('vitral_oficina', -256), ('vitral_hera', -256)]),
  'v21-cristal.jpg': ((1, 1), [('cristal_vitral', 196)]),
  'v21-bonde.jpg': ((2, 1), [('parada', -152), ('bonde', -168)]),
  'v21-natal.jpg': ((2, 1), [('arvore_natal', 176), None]),
  'v21-rua.jpg': ((4, 2), [('poste_violeta', 88), ('banco_pedra', -92), ('banco_pedra_costas', -92), ('vaso_vitral', 50), ('fonte_vitral', 62), ('barraca_roxa', 76), ('barraca_coral', 76), ('pedestal_luz', 44)]),
  'v21-ruinas.jpg': ((4, 2), [('ru_arco', 100), ('ru_vitral', 100), ('ru_rosacea', 98), ('ru_muro', 52), ('ru_coluna', 98), ('ru_meia', 80), ('ru_caida', 46), ('ru_blocos', 52)]),
  'v21-jardim.jpg': ((4, 2), [('sebe', 40), ('sebe_curta', 40), ('poda_bola', 48), ('poda_cone', 72), ('canteiro_flores', 48), ('canteiro_redondo', 46), ('arco_rosas', 82), ('arvore_poda', 92)]),
  'v21-prismas.jpg': ((7, 1), [('pf_rubra', 60), ('pf_ambar', 60), ('pf_dourada', 60), ('pf_verdante', 60), ('pf_boreal', 60), ('pf_anil', 60), ('pf_violeta', 60)]),
  'v21-porto.jpg': ((4, 2), [('caixas_porto', 68), ('barril_porto', 50), ('bote', 48), ('mural_porto', 74), ('poco', 78), ('carroca_flores', 46), ('cerca_porto', 44), ('placa_dupla', 68)]),
  '../interface/v21-icones-a.jpg': ((6, 4), [('l_' + n, 22) for n in 'mochila mapa bandeira balao pessoas loja lampiao espadas escudo frasco fruta engrenagem moeda pilha livro casa asa onda presente trofeu estrela cadeado agenda bigorna'.split()]),
  '../interface/v21-icones-b.jpg': ((6, 4), [('l_' + n, 22) for n in 'pata ovo fogo folha gota monte raio lua sol gema coracao relogio carta lupa camera nota martelo camisa pergaminho chave bussola barco sobe certo'.split()]),
  # 0.25.0: as três peças grandes dos lugares de longe
  'v25-altar.png': ((1, 1), [('altar_celeste', -240)]), 'v25-trono.png': ((1, 1), [('trono_partido', -150)]), 'v25-esqueleto.png': ((1, 1), [('esqueleto', -336)]),
  # 0.32.0: o que floresce na região depois da Fagulha
  'passagem_farol.png': ((1, 1), [('passagem_farol', 63)]),
  'volta_plantas.png': ((7, 1), [('fl_dourada', 34), ('fl_verdante', 32), ('fl_anil', 34), ('fl_rubra', 30), ('fl_ambar', 32), ('fl_boreal', 32), ('fl_violeta', 38)]),
  'torre': (2, [('bacia_torre', 56), ('vigia_pedra', 104), None, None]),
}
ILHA2 = {'canion', 'pico', 'ruinas', 'ilhotas', 'vitral', 'vitral-pecas', 'cristal', 'barco', 'presentes.jpg', 'miudos.jpg', 'prismas.jpg', 'luz-lojas.jpg', 'luz-casas.jpg', 'luz-farol-cheio.jpg', 'luz-portao.jpg', 'luz-pecas.jpg', 'luz-tenda.png', 'luz-tenda-icone.png'} | {f for f in FOLHAS if 'v21-' in f or 'v25-' in f}   # nestas o roxo e o rosa fazem parte do desenho: so o magenta puro e fundo
HALO = {'poste_violeta', 'estatua', 'coluna_branca', 'cristal_pedestal', 'flor_altar'}
GRANDES = {'altar_celeste', 'trono_partido', 'esqueleto'}
VIDRO = {'i_pocao', 'i_pocao_grande', 'i_elixir', 'i_tonico', 'i_reanimador'}
def peca(a, m, nome, alto, inteira=False):   # inteira: o quadro já vem do tamanho certo, nada é aparado
    if not inteira: lab, q = ndimage.label(m, np.ones((3, 3))); tam = ndimage.sum(m, lab, range(1, q + 1)); m = np.isin(lab, [i + 1 for i, t in enumerate(tam) if t > 60])
    if nome == 'poste_lago': r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = m & ~((r > g + 28) & (b > r + 20) & (r > 90))   # o halo da lanterna sobre o fundo rosa
    if nome in HALO: r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = m & ~(((np.minimum(r, b) - g > 45) & (r > 150)) | ((r > 200) & (b > g - 25) & (r > g + 60)))
    if nome in ('presente_aberto', 'presente_saco'): r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = m & ~((r > 190) & (b > g + 25) & (b > 70))   # a luz amarela em cima do fundo rosa
    if nome in VIDRO: cheio = ndimage.binary_fill_holes(m); a = a.copy(); a[cheio & ~m] = [214, 232, 244]; m = cheio
    if nome == 'esqueleto': r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = m & ~((np.minimum(r, b) - g > 70) & (r > 110) & (b < r + 40))   # os vãos fininhos entre os ossos
    if nome == 'i_lumbra10': m = m | (ndimage.binary_fill_holes(m) & False)
    ys, xs = np.where(m); s = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); a, m = a[s].astype(float), m[s]
    sobra = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; perto = ndimage.binary_dilation(~m, iterations=5) & m; tira = np.where(perto & (sobra > 24), sobra * .9, 0); a[..., 0] -= tira; a[..., 2] -= tira   # a franja do fundo
    H, W = m.shape
    if alto < 0: alto = max(1, round(-alto * H / W))
    h, w = alto, max(1, round(W * alto / H)); f = lambda z: np.asarray(Image.fromarray(z.astype(np.float32)).resize((w, h), Image.BOX))
    peso = f(m * 1.); c = np.stack([f(a[..., k] * m) for k in range(3)], -1) / np.maximum(peso, .01)[..., None]; q = peso > .5
    c = np.where(q[..., None], c, 0); suave = np.stack([ndimage.gaussian_filter(c[..., k], .8) for k in range(3)], -1); c = np.clip(c + (c - suave) * .55 * ndimage.binary_erosion(q)[..., None], 0, 255).astype(np.uint8)   # devolve o corte do ponto
    if nome in GRANDES:   # 0.25.0: as cores vivas (gemas, cristais, flores) têm paleta só delas, senão somem no meio da pedra
        L = c[q].astype(int); viva = np.ptp(L, axis=1) > 80; cores, idx = np.zeros((0, 3), int), np.zeros(len(L), int)
        for g in (viva, ~viva):
            if g.any(): im = Image.fromarray(L[g].astype(np.uint8)[None]).quantize(70, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE); k = np.asarray(im)[0]; idx[g] = k + len(cores); cores = np.vstack([cores, np.array(im.getpalette()[:210]).reshape(-1, 3)[:int(k.max()) + 1]])
        z = np.zeros(q.shape, np.uint8); z[q] = idx + 1; return z, cores
    im = Image.fromarray(c[q][None]).quantize(56, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE); idx = np.asarray(im)[0]; pal = np.array(im.getpalette()[:168]).reshape(-1, 3)[:int(idx.max()) + 1]
    z = np.zeros(q.shape, np.uint8); z[q] = idx + 1; return z, pal
def sem_listra(z, pal):   # o farol na paleta das casas: as listras vermelhas viram o azul-índigo dos telhados. Só os vidros do friso continuam coloridos (são manchas pequenas)
    P = np.vstack([[0, 0, 0], pal]).astype(int); c = P[z]; quente = (c[..., 0] > c[..., 1] + 38) & (c[..., 0] > c[..., 2] + 14) & (z > 0) & (c[..., 1] < c[..., 2] + 34); y, _ = np.mgrid[0:z.shape[0], 0:z.shape[1]]; quente &= (y > 66) & (y < 156)
    lab, q = ndimage.label(quente); t = ndimage.sum(quente, lab, range(1, q + 1)); m = np.isin(lab, [i + 1 for i, v in enumerate(t) if v > 60]); m |= ndimage.binary_dilation(m, iterations=1) & (c[..., 0] > c[..., 1] + 16) & (c[..., 0] > c[..., 2]) & (y > 66) & (y < 156) & (c.sum(-1) < 560)
    luz = c @ np.array([.3, .59, .11]); r = np.array([[34, 32, 74], [58, 56, 118], [82, 80, 158], [118, 116, 198]], float); k = np.clip((luz - 56) / 150, 0, 1) * 3; i = np.minimum(k.astype(int), 2); novo = (r[i] * (1 - (k - i))[..., None] + r[i + 1] * (k - i)[..., None]).astype(int) // 8 * 8 + 4
    c = np.where(m[..., None], novo, c); cores, idx = np.unique(c[z > 0], axis=0, return_inverse=True); s = np.zeros_like(z); s[z > 0] = idx.reshape(-1) + 1; return s, cores
MAIS = 36   # 0.24.0: quanto o telhado de Vitral cresce para trás, em pontos
def telhado_fundo(z, pal):   # as casas de Vitral ganham a profundidade que faltava: mais fileiras de telha até um cume mais longe e o telhado da empena, com as suas duas águas, entrando no telhado grande
    P = np.vstack([[0, 0, 0], pal]).astype(int); H, W = z.shape; o = np.dstack([P[z], (z > 0) * 255]).astype(int); quente = lambda c: (c[..., 0] > c[..., 2] + 30) & (c[..., 3] > 0)
    y0 = next(y for y in range(30) if quente(o[y, 24:32]).all()); y1 = y0
    while quente(o[y1, 24:32]).all(): y1 += 1
    beira = next(y for y in range(y1 + 40, H) if o[y, 20, :3].sum() > 380) - 3; ax = W // 2; e = [int(np.argmax(o[y, :, 3] > 0)) for y in range(H)]; d = [W - 1 - int(np.argmax(o[y, ::-1, 3] > 0)) for y in range(H)]
    ya, yb = y1 + 4, beira - 6; ie, idd = (e[yb] - e[ya]) / (yb - ya), (d[yb] - d[ya]) / (yb - ya); M = MAIS; n = np.zeros((H + M, W, 4), int); n[M:] = o
    ch = None
    if y0 > 8: ch = o[:y0 + 24, 31:54].copy(); ch[:, :1, 3] = 0
    topo = y0; fila = 6; base = y1 + 1
    sorte = np.random.RandomState(7); desl = [int(sorte.randint(0, 40)) for _ in range(40)]
    for y in range(M, M + ya + 2):   # as pontas do cume velho saem
        n[y, :max(0, round(e[ya] + (y - M - ya) * ie)), 3] = 0; n[y, round(d[ya] + (y - M - ya) * idd) + 1:, 3] = 0
    for y in range(topo, M + (40 if ch is not None else y1 + 2)):   # as fileiras novas, com a telha da própria casa
        k = (y - (base + M)) // fila; r = (y - (base + M)) % fila; ye = base + 18 + ((k * 7) % 4) * fila + r; x0 = round(e[ya] + (y - M - ya) * ie); x1 = round(d[ya] + (y - M - ya) * idd); a, b = (56, 78) if y0 > 8 else (16, 66); fonte = o[ye, a:b, :3]
        for x in range(x0, x1 + 1):
            if y >= y1 + M + 2 and not 30 <= x <= 62: continue
            if y >= M + y0 and abs(x - ax) <= max(3, (y - M - y0) * .98 + 2): continue
            t = (x + desl[k % 40]) % (2 * (b - a)); t = t if t < b - a else 2 * (b - a) - 1 - t; n[y, x] = [*(fonte[t] * (1.16 - .16 * (y - topo) / (M + 6))).astype(int), 255]
        if y < y1 + M + 2: n[y, x0] = n[y, x1] = [26, 18, 52, 255]
    barra = o[y0 - 1:y1 + 1, 30:31]; x0 = round(e[ya] + (topo - M - ya) * ie); x1 = round(d[ya] + (topo - M - ya) * idd)
    for x in range(x0 - 1, x1 + 2): n[topo - 1:topo - 1 + len(barra), x] = barra[:, 0]
    # o telhado da empena: do bico até o cume, uma água clara e uma escura
    bico, cimo, fim = M + y0 + 2, topo + 5, M + beira; larg = 58
    for y in range(cimo, fim - 1):
        v = (y - cimo) / (fim - cimo) * larg; g = max(0, (y - bico) / (fim - bico) * larg)
        for lado in (-1, 1):
            for q in range(int(g) + (3 if y > bico - 2 else 0), int(v) + 1):
                x = ax + lado * q; f1 = q // 7; junta = (y + (f1 % 2) * 5 + f1 * 3) % 11 == 0; c = np.array([104, 78, 132] if lado < 0 else [58, 40, 88]) * (1 - .10 * (f1 % 2)); c = c * .62 if q % 7 == 6 or junta else c * 1.14 if q % 7 == 0 else c
                if q >= int(v): c = np.array([30, 20, 58])
                n[y, x] = [*np.clip(c, 0, 255).astype(int), 255]
    for y in range(topo + 3, bico + 1):
        for x, c in ((-3, (30, 20, 58)), (-2, (226, 178, 112)), (-1, (190, 138, 84)), (0, (170, 118, 74)), (1, (130, 84, 62)), (2, (30, 20, 58))): n[y, ax + x] = [*c, 255]
    if ch is not None: h = len(ch); m = ch[..., 3] > 0; n[:h, 31:54][m] = ch[m]
    # sombra da beira na parede das alas e da empena na ala da direita
    for y in range(M + beira + 2, M + beira + 9):
        k = .74 + .035 * (y - M - beira - 2)
        for x in list(range(8, ax - larg + 14)) + list(range(ax + larg - 14, W - 8)): n[y, x, :3] = (n[y, x, :3] * [k, k, min(1, k + .08)]).astype(int)
    for x in range(ax + 56, ax + 66): k = .70 + .03 * (x - ax - 56); n[M + beira + 9:M + H - 20, x, :3] = (n[M + beira + 9:M + H - 20, x, :3] * [k, k, min(1, k + .08)]).astype(int)
    n[..., :3] = np.clip(n[..., :3], 0, 255) // 6 * 6; m = n[..., 3] > 0; cores, idx = np.unique(n[m][:, :3], axis=0, return_inverse=True)
    if len(cores) > 200: im = Image.fromarray(n[m][:, :3][None].astype(np.uint8)).quantize(120, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE); idx = np.asarray(im)[0]; cores = np.array(im.getpalette()[:360]).reshape(-1, 3)[:int(idx.max()) + 1]
    r = np.zeros(m.shape, np.uint8); r[m] = idx.reshape(-1) + 1; return r, cores
def ler():
    t = open(SAIDA, encoding='utf8').read(); L = [(n, int(w), int(h), p) for n, w, h, p in re.findall(r"^  (\w+): \[(\d+),(\d+),'([0-9a-f]*)'\]", t, re.M)]; b = zlib.decompress(base64.b64decode(re.search(r"PONTOS = '([^']+)'", t)[1]), -15); o, i = {}, 0
    for n, w, h, p in L: o[n] = np.frombuffer(b[i:i + w * h], np.uint8).reshape(h, w), np.array([[int(p[k + j:k + j + 2], 16) for j in (0, 2, 4)] for k in range(0, len(p), 6)]); i += w * h
    return o
tudo = ler(); novas = []
SO = os.environ.get('SO', '').split(',')   # SO=marcos2,v21-porto.jpg refaz só essas folhas
for fl, (k, casas) in FOLHAS.items():
    if SO[0] and fl not in SO: continue
    folha = Image.open(os.path.join(ENT, fl if '.' in fl else fl + '.png')).convert('RGB')
    if fl == 'marcos2': W2, H2 = folha.size; q = folha.crop((W2 // 2, H2 // 2, W2, H2)); folha.paste(q.rotate(14, Image.BICUBIC, fillcolor=q.getpixel((4, 4))), (W2 // 2, H2 // 2))   # 0.24.0: a torre em pé, com a porta reta
    if fl == 'v21-cristal.jpg':   # 0.24.0: a porta do Cristal maior que uma pessoa, assentada no mesmo degrau
        q = folha.crop((640, 634, 738, 750)); fu = np.asarray(q).astype(int); ve = 1.85; g = q.resize((round(q.width * ve), round(q.height * ve)), Image.NEAREST); ma = Image.new('L', g.size, 0); ds = ImageDraw.Draw(ma); L, A = g.size; ds.pieslice((0, 0, L - 1, L * .98), 180, 360, fill=255); ds.rectangle((0, L * .48, L, A), fill=255); folha.paste(g, (689 - L // 2, 750 - A), ma)
    a = np.asarray(folha).astype(int); v21 = isinstance(k, tuple); a = a if v21 else a[:min(a.shape[:2]), :min(a.shape[:2])]; kx, ky = k if v21 else (k, k); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = ~((np.minimum(r, b) - g > 95) & (np.minimum(r, b) > 120) & (abs(r - b) < 70)); NY, NX = a.shape[0] / ky, a.shape[1] / kx
    if fl in ILHA2: m = ~((np.minimum(r, b) - g > 150) & (abs(r - b) < 60))
    if v21:   # a sombra pintada em roxo escuro no fundo não entra (o jogo faz a dele); a franja rosada da beira também sai
        if 'rua' in fl or 'porto' in fl or 'ruinas' in fl: m = m & ~((g < 34) & (np.minimum(r, b) > 62) & (abs(r - b) < 60) & (np.minimum(r, b) - g > 52))
        if 'jardim' in fl: m = m & ~((g < 40) & (b > 66) & (b - g > 44) & (r < 90))
        for _ in range(60 if 'altar' in fl else 3): m = m & ~(ndimage.binary_dilation(~m) & (np.minimum(r, b) - g > 70) & (abs(r - b) < 80))
    if fl == 'cristal': vao = ~m & (r < 205); a = a.copy(); a[vao] = [22, 18, 40]; m = m | vao; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    if fl.startswith('luz-'):   # o vidro roxo parecido com o fundo volta a ser vidro; a franja rosada da beira sai
        fu, qf = ndimage.label(~m); tf = ndimage.sum(~m, fu, range(1, qf + 1)); m = m | np.isin(fu, [i + 1 for i, v in enumerate(tf) if v < (160 if fl == 'luz-lojas.jpg' or fl == 'luz-portao.jpg' else 12)])
        for _ in range(4): m = m & ~(ndimage.binary_dilation(~m) & (np.minimum(r, b) - g > 55) & (abs(r - b) < 70))
    lab, q = ndimage.label(m, np.ones((3, 3))); cel = {}
    for n, (sy, sx) in enumerate(ndimage.find_objects(lab), 1): j = min(ky - 1, int((sy.start + sy.stop) / 2 / NY)) * kx + min(kx - 1, int((sx.start + sx.stop) / 2 / NX)); cel.setdefault(j, []).append(n)
    for j, d in enumerate(casas):
        if d: tudo[d[0]] = peca(a, np.isin(lab, cel[j]), *d); novas.append(d[0])
        if d and d[0].startswith('vitral_') and fl == 'v21-casas.jpg': tudo[d[0]] = telhado_fundo(*tudo[d[0]])
        if d and d[0] == 'farol': tudo['farol'] = sem_listra(*tudo['farol'])
# ---------- 0.31.0: os pares das lembranças. Cada folha traz a mesma peça apagada e acesa: as duas saem no mesmo quadro, alinhadas, para nada pular quando a luz chega ----------
PARES = {   # folha: (nome, pontos por pixel da folha, casas na folha, casas do par)
  'mem_espantalho': [('mem_espantalho', .15, 2, (0, 1))], 'mem_raiz': [('mem_raiz', .18, 2, (0, 1))], 'mem_barco': [('mem_barco', .2, 2, (0, 1))], 'mem_forja': [('mem_forja', .2, 2, (0, 1))], 'mem_jarro': [('mem_jarro', .125, 2, (0, 1))],
  'mem_gelo': [('mem_gelo', .145, 2, (0, 1))], 'mem_livro': [('mem_livro', .135, 2, (0, 1))], 'mem_poco': [('mem_poco', .16, 2, (0, 1))], 'mem_jardim': [('mem_jardim', .22, 2, (0, 1))], 'mem_janela': [('mem_janela', .2, 2, (0, 1))],
  'mem_estatuas': [('mem_vigia', .135, 4, (0, 1)), ('mem_filhote', .135, 4, (2, 3))],
  # 0.32.0: o lugar de quem voltou, antes e depois da Fagulha
  'volta_forno': [('volta_forno', .2, 2, (0, 1))], 'volta_flautas': [('volta_flautas', .19, 2, (0, 1))], 'volta_rede': [('volta_rede', .165, 2, (0, 1))], 'volta_tina': [('volta_tina', .17, 2, (0, 1))],
  'volta_tear': [('volta_tear', .19, 2, (0, 1))], 'volta_treno': [('volta_treno', .15, 2, (0, 1))], 'volta_escola': [('volta_escola', .2, 2, (0, 1))],
}
def recorta(a):   # o fundo entra só pela beira: o contorno escuro segura, e o vidro roxo de dentro fica
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; so = np.minimum(r, b) - g; fundo = (so > 120) & (np.minimum(r, b) > 150); lab, _ = ndimage.label(fundo); t = np.bincount(lab.ravel()); t[0] = 0; pe = np.abs(a - np.median(a[:8, :8].reshape(-1, 3), 0)).sum(-1); perto = np.bincount(lab.ravel(), pe.ravel()) / np.maximum(np.bincount(lab.ravel()), 1); f = np.isin(lab, np.flatnonzero((t > 40) & (perto < 60)))
    f = ndimage.binary_dilation(f, iterations=40, mask=f | ((so > 34) & (r > 120)))
    m = ~f; lab, q = ndimage.label(m, np.ones((3, 3))); return np.isin(lab, [i + 1 for i, v in enumerate(ndimage.sum(m, lab, range(1, q + 1))) if v > 700])
def beiras(a, m): c = np.where(m, a.sum(-1), 0).astype(float); return np.hypot(ndimage.sobel(c, 0), ndimage.sobel(c, 1)).clip(0, 400)
for fl, L in PARES.items():
    if (SO[0] and fl not in SO) or not os.path.exists(os.path.join(ENT, fl + '.png')): continue
    folha = np.asarray(Image.open(os.path.join(ENT, fl + '.png')).convert('RGB')).astype(int); M = recorta(folha); H, W = M.shape
    if fl.startswith('volta_'):   # o vapor, a fumaça e o halo pintados em cima do fundo saem: no jogo eles se mexem
        r, g, b = folha[..., 0], folha[..., 1], folha[..., 2]; M = M & ~((np.minimum(r, b) - g > (90 if fl == 'volta_escola' else 48)) & (r > (190 if fl == 'volta_escola' else 118)))
        if fl == 'volta_treno': cx = np.zeros_like(M); cx[150:360, 1180:] = True; halo = cx & (b > 222) & (r + g + b > 430); lh, _ = ndimage.label(halo | (~M & cx)); fora = np.unique(lh[~M & cx]); M = M & ~(np.isin(lh, fora[fora > 0]) & halo)
        lb, qb = ndimage.label(M, np.ones((3, 3))); M = np.isin(lb, [i + 1 for i, v in enumerate(ndimage.sum(M, lb, range(1, qb + 1))) if v > 120])
    lab, q = ndimage.label(M, np.ones((3, 3))); caixas = ndimage.find_objects(lab)
    for nome, f, casas, par in L:
        Q = []
        for c in par:   # cada estado sozinho num quadro largo, para poder deslizar
            m = np.isin(lab, [n for n, (sy, sx) in enumerate(caixas, 1) if min(casas - 1, int((sx.start + sx.stop) / 2 / (W / casas))) == c]); xs = np.where(m.any(0))[0]; x0 = xs.min(); L2 = xs.max() + 1 - x0; A = np.zeros((H, 900, 3), int); K = np.zeros((H, 900), bool); A[:, 100:100 + L2] = folha[:, x0:x0 + L2]; K[:, 100:100 + L2] = m[:, x0:x0 + L2]; Q.append((A, K))
        F = [np.fft.rfft2(beiras(*q)) for q in Q]; cor = np.fft.irfft2(F[0] * np.conj(F[1]), (H, 900)); D = np.full_like(cor, -1); R = 95; D[:R, :R], D[:R, -R:], D[-R:, :R], D[-R:, -R:] = cor[:R, :R], cor[:R, -R:], cor[-R:, :R], cor[-R:, -R:]
        dy, dx = np.unravel_index(D.argmax(), D.shape); dy = dy - H if dy > H / 2 else dy; dx = dx - 900 if dx > 450 else dx
        def quadro(A, K, dy, dx): B = np.zeros((H + 200, 1100, 3), int); N = np.zeros((H + 200, 1100), bool); B[100 + dy:100 + dy + H, 100 + dx:1000 + dx] = A; N[100 + dy:100 + dy + H, 100 + dx:1000 + dx] = K; return B, N
        q0, q1 = quadro(*Q[0], 0, 0), quadro(*Q[1], dy, dx); u = q0[1] | q1[1]; ys, xs = np.where(u); s = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); print(nome, 'desvio', dy, dx)
        for n, (B, N) in ((nome, q0), (nome + '1', q1)):
            b2, n2 = B[s].astype(float), N[s]; h, w = max(1, round(n2.shape[0] * f)), max(1, round(n2.shape[1] * f)); sobra = np.minimum(b2[..., 0], b2[..., 2]) - b2[..., 1]; tira = np.where(ndimage.binary_dilation(~n2, iterations=5) & n2 & (sobra > 24), sobra * .9, 0); b2[..., 0] -= tira; b2[..., 2] -= tira
            z = lambda v: np.asarray(Image.fromarray(v.astype(np.float32)).resize((w, h), Image.BOX)); peso = z(n2 * 1.); c = np.stack([z(b2[..., k] * n2) for k in range(3)], -1) / np.maximum(peso, .01)[..., None]; ok = peso > .5; c = np.where(ok[..., None], c, 0)
            suave = np.stack([ndimage.gaussian_filter(c[..., k], .8) for k in range(3)], -1); c = np.clip(c + (c - suave) * .55 * ndimage.binary_erosion(ok)[..., None], 0, 255).astype(np.uint8)
            im = Image.fromarray(c[ok][None]).quantize(64, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE); idx = np.asarray(im)[0]; o = np.zeros(ok.shape, np.uint8); o[ok] = idx + 1; tudo[n] = o, np.array(im.getpalette()[:192]).reshape(-1, 3)[:int(idx.max()) + 1]; novas.append(n)
# ---------- 0.32.0: o mirante do Farol. O arco e as duas ilhas, cada um com a sua máscara: a cor da máscara diz de que luz é o ponto (vermelho = luz x 30) e, no arco, onde fica o símbolo (verde) ----------
LUZ_N = {'rubra': 1, 'ambar': 2, 'dourada': 3, 'verdante': 4, 'boreal': 5, 'anil': 6, 'violeta': 7}
def reduz(a, m, w, h):
    z = lambda v: np.asarray(Image.fromarray(v.astype(np.float32)).resize((w, h), Image.BOX)); peso = z(m * 1.); c = np.stack([z(a[..., k] * m) for k in range(3)], -1) / np.maximum(peso, .01)[..., None]; ok = peso > .5
    suave = np.stack([ndimage.gaussian_filter(c[..., k], .8) for k in range(3)], -1); c = np.clip(c + (c - suave) * .5 * ndimage.binary_erosion(ok)[..., None], 0, 255); c = np.where(ok[..., None], c, 0).astype(np.uint8)
    im = Image.fromarray(c[ok][None]).quantize(110, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE); idx = np.asarray(im)[0]; o = np.zeros(ok.shape, np.uint8); o[ok] = idx + 1; return (o, np.array(im.getpalette()[:330]).reshape(-1, 3)[:int(idx.max()) + 1]), ok, c
def mascara(n, s=None): s = np.zeros_like(n) if s is None else s; o = np.where(n > 0, n + 7 * s, 0).astype(np.uint8); return o, np.array([[k * 30, 0, 0] for k in range(1, 8)] + [[k * 30, 255, 0] for k in range(1, 8)])
if not SO[0] or 'mirante' in SO:
    def folha_m(n): a = np.asarray(Image.open(os.path.join(ENT, n + '.png')).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; return a, ~((np.minimum(r, b) - g > 110) & (np.minimum(r, b) > 150))
    a, m = folha_m('mirante_arco'); roxo = m & (a[..., 0] - a[..., 1] > 45) & (a[..., 2] - a[..., 1] > 45) & (a[..., 1] < 60); a[roxo] = (34, 24, 62); tudo['mi_arco'], ok, c = reduz(a, m, 192, 344); novas.append('mi_arco')
    P = [((72, 366), (330, 366)), ((106, 238), (340, 330)), ((200, 126), (348, 318)), ((323, 70), (372, 316)), ((445, 70), (396, 316)), ((569, 126), (420, 318)), ((663, 238), (428, 330)), ((696, 366), (438, 366))]
    n = np.zeros((344, 192), int); yy, xx = np.mgrid[0:344, 0:192]; X, Y = xx * 4 + 2, yy * 4 + 2; raio = np.hypot(X - 384, (Y - 372)); dentro = (raio < 312) & (raio > 58) & (Y < 362)
    for k in range(7): (ax, ay), (bx, by) = P[k]; (dx, dy), (ex, ey) = P[k + 1]; im = Image.new('L', (192, 344), 0); ds = ImageDraw.Draw(im); ds.polygon([(ax / 4 + (ax - bx) / 4, ay / 4 + (ay - by) / 4), (bx / 4, by / 4), (ex / 4, ey / 4), (dx / 4 + (dx - ex) / 4, dy / 4 + (dy - ey) / 4)], fill=1); n[(np.asarray(im) > 0) & dentro] = k + 1
    chumbo = (c[..., 0].astype(int) - c[..., 2] > 45); n[chumbo] = 0; escuro = c.sum(-1) < 235; beira = ndimage.binary_dilation(n == 0, iterations=3); tudo['mi_vidros'] = mascara(n, (escuro & ~beira & (n > 0)).astype(int)); novas.append('mi_vidros')
    def ilha(nome, saida, w, regra):
        a, m = folha_m(nome); lab, q = ndimage.label(m); t = ndimage.sum(m, lab, range(1, q + 1)); m = lab == int(np.argmax(t)) + 1; m = ndimage.binary_fill_holes(m); ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; h = round((y1 - y0) * w / (x1 - x0))
        tudo[saida], ok, _ = reduz(a[y0:y1, x0:x1], m[y0:y1, x0:x1], w, h); yy, xx = np.mgrid[0:h, 0:w]; e = (x1 - x0) / w; n = np.where(ok, regra(xx * e + x0, yy * e + y0, a), 0); tudo[saida + '_r'] = mascara(n.astype(int)); novas.extend([saida, saida + '_r'])
    def r1(X, Y, a):
        an = np.arctan2(Y - 362, X - 692); q = lambda x, y: np.arctan2(y - 362, x - 692); A, B, D, E = q(410, 188), q(968, 188), q(950, 528), q(428, 528)
        n = np.where((an >= A) & (an < B), 4, np.where((an >= B) & (an < D), 3, np.where((an >= D) & (an < E), 6, 1))); return np.where(((X - 692) / 100) ** 2 + ((Y - 365) / 66) ** 2 < 1, 0, n)
    def r2(X, Y, a):
        im = Image.new('L', (1376, 768), 0); ds = ImageDraw.Draw(im); ds.polygon([(560, 455), (615, 505), (575, 560), (580, 660), (650, 768), (760, 768), (800, 580), (815, 500), (822, 478), (770, 430), (690, 440)], fill=1); v = np.asarray(im)[Y.astype(int).clip(0, 767), X.astype(int).clip(0, 1375)]
        esq = 208 + (X - 388) * (315 - 208) / (575 - 388); dirr = 215 + (988 - X) * (318 - 215) / (988 - 803); pico = np.where(X < 690, Y < np.minimum(esq, 330), Y < np.minimum(dirr, 330)); n = np.where(pico, 5, np.where(X < 690, 2, 7)); return np.where((v > 0) | (((X - 692) / 124) ** 2 + ((Y - 372) / 80) ** 2 < 1), 0, n)
    ilha('mirante_ilha1', 'mi_ilha1', 156, r1); ilha('mirante_ilha2', 'mi_ilha2', 112, r2)
# ---------- a Lumbra: lanterna de mão com visor. O ciano do visor e da lente vira a cor da pilha no jogo ----------
def magenta(a): r, g, b = a[..., 0], a[..., 1], a[..., 2]; return (np.minimum(r, b) - g > 95) & (np.minimum(r, b) > 120) & (abs(r - b) < 70)
a = np.asarray(Image.open(os.path.join(ENT, 'lanterna.png')).convert('RGB')).astype(int)
for k, n in enumerate(['', '5', '10']):
    y = slice(int(k * 293), int((k + 1) * 293)); c = a[y]; m = ~magenta(c); tudo['lumbra' + n] = peca(c, m, 'lumbra', 30); novas.append('lumbra' + n)
    im = Image.fromarray(np.dstack([np.where(m[..., None], c, [255, 0, 255]).astype(np.uint8)])).rotate(32, Image.NEAREST, expand=True, fillcolor=(255, 0, 255)); q = np.asarray(im).astype(int); tudo['i_lumbra' + n] = peca(q, ~magenta(q), 'i_lumbra', 36); novas.append('i_lumbra' + n)
for velha in ('portao_norte', 'portao_sul', 'portao_leste', 'portao_oeste'): tudo.pop(velha, None)   # os portões de antes da 0.20.0
tx = np.asarray(Image.open(os.path.join(ENT, 'torre.png')).convert('RGB')).astype(int)   # as texturas da Torre Afundada: a folha tem 4 pontos por ponto
for n, x in (('piso_torre', 0), ('parede_torre', 512)): o = tx[514:1022, x + 2:x + 510]; tudo[n] = peca(o, np.ones(o.shape[:2], bool), n, 128); novas.append(n)
tudo.pop('portao', None)
tx = np.asarray(Image.open(os.path.join(ENT, 'luz-texturas.jpg')).convert('RGB')).astype(int)   # o muro (com um vidro de cada luz), o passeio de cima dele, a pedra da rua e a laje
for n, (y0, y1, x1, alto) in {'tx_muro': (1, 148, 714, 40), 'tx_passeio': (224, 308, 448, 26), 'tx_pedra': (359, 535, 357, 106), 'tx_laje': (536, 714, 357, 108)}.items(): o = tx[y0:y1, 0:x1]; tudo[n] = peca(o, np.ones(o.shape[:2], bool), n, alto); novas.append(n)
tx = np.asarray(Image.open(os.path.join(ENT, 'v21-texturas.jpg')).convert('RGB')).astype(int)   # Vitral: o tijolo lilás e a telha ameixa, para os lados e as costas das casas
for n, x in (('tx_tijolo', 0), ('tx_telha', 688)): o = tx[2:382, x + 2:x + 684]; tudo[n] = peca(o, np.ones(o.shape[:2], bool), n, 106); novas.append(n)
# ---------- 0.25.0: quem tem desenho próprio (a guardiã e o vigia). Folha 4 x 2: frente, lado direito, costas, diagonal e quatro gestos ----------
CAIXA, PE, ESC = (84, 84), 82, 64 / 322   # o tamanho de cada quadro e a linha dos pés, em pontos. ESC: a folha tem uns 322 pontos de altura por pessoa
for quem, rostos in (('guardia', ((0, 0), (7, 1))), ('vigia', ((0, 0), (7, 1)))):
    for nome in [f'{quem}{k}' for k in range(8)] + [f'{quem}_rosto{k}' for k in range(2)]: tudo.pop(nome, None)
    a = np.asarray(Image.open(os.path.join(ENT, '..', 'personagem', f'v25-{quem}.png')).convert('RGB')).astype(int); m = ~magenta(a); lab, q = ndimage.label(m, np.ones((3, 3))); fat = ndimage.find_objects(lab); dono = {}
    for i in range(1, q + 1):
        ys, xs = np.where(lab[fat[i - 1]] == i)
        if len(ys) > 60: dono.setdefault(int((ys.mean() + fat[i - 1][0].start) // 384) * 4 + int((xs.mean() + fat[i - 1][1].start) // 344), []).append(i)
    for k in range(8):
        g = np.isin(lab, dono[k]); ys, xs = np.where(g); y1 = ys.max(); base = xs[(ys > y1 - 26)]; pes = base if quem == 'vigia' else xs[(ys > y1 - 110) & (ys < y1 - 80)]
        c0 = [172, 516, 860, 1204][k % 4]; pes = pes[abs(pes - c0) < 95]; cx = (np.percentile(pes, 2) + np.percentile(pes, 98)) / 2   # o meio do corpo, sem a vara
        L, A = round(CAIXA[0] / ESC), round(CAIXA[1] / ESC); x0, y0 = round(cx - L / 2), y1 + 1 - round(PE / ESC); cel = np.zeros((A, L, 3), int); cm = np.zeros((A, L), bool)
        sy, sx = slice(max(0, y0), min(a.shape[0], y0 + A)), slice(max(0, x0), min(a.shape[1], x0 + L)); dy, dx = slice(sy.start - y0, sy.stop - y0), slice(sx.start - x0, sx.stop - x0); cel[dy, dx] = a[sy, sx]; cm[dy, dx] = g[sy, sx]
        cm[0, 0] = cm[-1, -1] = cm[0, -1] = cm[-1, 0] = True; z, pal = peca(cel, cm, f'{quem}{k}', CAIXA[1], True); tudo[f'{quem}{k}'] = (z, pal); novas.append(f'{quem}{k}')
        for i, f in rostos:
            if i == k: corpo = abs(xs - cx) < 100; ty = ys[corpo].min(); alto = corpo & (ys < ty + 60); rx = round((xs[alto].min() + xs[alto].max()) / 2); ry = max(0, ty - 6); r = a[ry:ry + 200, rx - 100:rx + 100]; rm = g[ry:ry + 200, rx - 100:rx + 100].copy(); rm[0, 0] = rm[-1, -1] = rm[0, -1] = rm[-1, 0] = True; tudo[f'{quem}_rosto{f}'] = peca(r, rm, 'rosto', 64, True); novas.append(f'{quem}_rosto{f}')
# 0.23.0: desenhos que nenhum mapa, menu ou sala usa mais
for n in 'lago_gelado enfermaria_arca estacao mourao bandeirolas cristaleira pilha_caixas tapete_oval brinquedos placa_lisa cerca_canto amarra i_remedio i_essencia i_pergaminho pedra_baixa pilha_menor f_arvore banco_vitral altar escada_farol'.split(): tudo.pop(n, None)
px = base64.b64encode(zlib.compress(b''.join(z.tobytes() for z, _ in tudo.values()), 9)[2:-4]).decode()
with open(SAIDA, 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Objetos do cenário, casas, móveis e ícones. As peças novas entram por tools/arte/cenario.py. Não editar à mão.\n// nome: [largura, altura, cores]; os pontos vêm em seguida, um objeto depois do outro (0 = vazio).\nexport const CENARIO = {\n')
    for n, (z, pal) in tudo.items(): f.write(f"  {n}: [{z.shape[1]},{z.shape[0]},'{''.join('%02x%02x%02x' % tuple(int(v) for v in c) for c in pal)}'],\n")
    f.write(f"}};\nexport const PONTOS = '{px}';\n")
print(len(tudo), 'peças;', os.path.getsize(SAIDA) // 1024, 'KB;', {n: tudo[n][0].shape[::-1] for n in novas if n in tudo})
if len(sys.argv) > 1:
    im = Image.new('RGB', (760, 2400), (124, 178, 90)); x = y = alto = 0
    for n in (q for q in novas if q in tudo):
        z, pal = tudo[n]; h, w = z.shape
        if x + w + 6 > 760: x, y, alto = 0, y + alto + 6, 0
        im.paste(Image.fromarray(np.vstack([[0, 0, 0], pal]).astype(np.uint8)[z]), (x + 3, y + 3), Image.fromarray(((z > 0) * 255).astype(np.uint8))); x += w + 6; alto = max(alto, h)
    im.crop((0, 0, 760, y + alto + 6)).resize((1520, (y + alto + 6) * 2), 0).save(sys.argv[1])
