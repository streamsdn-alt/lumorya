# Aviva as cores das criaturas que ficaram barrentas (0.23.0). O contorno, os olhos e o que já é vivo não mudam. Uso: python tools/arte/avivar.py [especie=matiz ...]
import re, sys, colorsys
ARQ = 'client/sprites/vistas-dados.js'; ALVO = {'bhorum': 0.31, 'karkub': 0.09, 'lhumbe': 0.33}   # matiz para onde o barro caminha: verde-folha, casca quente, cipó
for a in sys.argv[1:]: k, v = a.split('='); ALVO[k] = float(v)
def aviva(h, alvo):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)); H, S, V = colorsys.rgb_to_hsv(r, g, b)
    if V < 0.26 or S < 0.1 or S > 0.72: return h
    if 0.1 < H < 0.45 or abs(H - alvo) < 0.12: H += (alvo - H) * (0.35 if 0.02 < alvo < 0.2 and H > 0.22 else 0.55) * (0 if alvo < 0.2 and H > 0.25 else 1)
    r, g, b = colorsys.hsv_to_rgb(H % 1, min(0.82, S * 1.45), min(1, V * 1.16)); return '%02x%02x%02x' % tuple(round(q * 255) for q in (r, g, b))
s = open(ARQ, encoding='utf8').read(); n = 0
def linha(m):
    global n; sp = m.group(1)
    if sp not in ALVO: return m.group(0)
    n += 1; c = m.group(3); return m.group(0).replace('"' + c + '"', '"' + ''.join(aviva(c[i:i + 6], ALVO[sp]) for i in range(0, len(c), 6)) + '"', 1)
s = re.sub(r"'(\w+):(\d)': \[\[[\d,]+\],\"([0-9a-f]+)\"", linha, s); open(ARQ, 'w', encoding='utf8', newline='\n').write(s); print(n, 'formas avivadas')
