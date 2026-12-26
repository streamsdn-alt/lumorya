# Junta fotos numa folha: python tools/folha.py saida.jpg colunas largura foto1 foto2 ...
import sys; from PIL import Image
s, c, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); I = [Image.open(x).convert('RGB') for x in sys.argv[4:]]; I = [i.resize((w, w * i.height // i.width), Image.LANCZOS) for i in I]; h = max(i.height for i in I)
o = Image.new('RGB', (c * (w + 6), ((len(I) - 1) // c + 1) * (h + 6)))
for k, i in enumerate(I): o.paste(i, (k % c * (w + 6), k // c * (h + 6)))
o.save(s, quality=88)
