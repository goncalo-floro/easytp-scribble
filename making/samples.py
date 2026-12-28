"""Desenha os exemplos dos testes, com tipos de letra que o leitor nunca viu. Uso: python making/samples.py PASTA_DOS_TIPOS_DE_LETRA"""
import json, math, os, random, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
FONTS = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "samples")
def font(name, size): return ImageFont.truetype(f"{FONTS}/{name}/files/{name}-latin-400-normal.woff2", size)
random.seed(5); np.random.seed(5)
def wobble(points, shake=2.2, step=9):
    out = []
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / step)); out += [(x0 + (x1 - x0) * i / n + random.gauss(0, shake), y0 + (y1 - y0) * i / n + random.gauss(0, shake)) for i in range(n)]
    return out + [points[-1]]
def line(d, points, color, width=5, shake=1.2): p = wobble(points, shake); d.line(p, fill=color, width=width, joint="curve"); [d.ellipse((x - width / 2, y - width / 2, x + width / 2, y + width / 2), fill=color) for x, y in p]
def rect(d, x, y, w, h, color, fill=None, **k):
    if fill: d.polygon(wobble([(x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y)], 1), fill=fill)
    line(d, [(x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y)], color, **k)
def ring(d, x, y, r, color, fill=None, **k):
    p = [(x + r * math.cos(a / 16 * math.pi), y + r * math.sin(a / 16 * math.pi)) for a in range(33)]
    if fill: d.polygon(p, fill=fill)
    line(d, p, color, shake=.6, **k)
def spikes(d, x, y, n, s, color, **k): line(d, [(x + i * s / 2, y - (s if i % 2 else 0)) for i in range(n * 2 + 1)], color, shake=.8, **k)
want = {}

# 1. Feito no Paint: cores cheias, com o nome escrito ao lado de um de cada
im = Image.new("RGB", (1280, 640), "white"); d = ImageDraw.Draw(im); f = font("patrick-hand-sc", 34)
d.rectangle((0, 560, 700, 640), fill="#3f9b4b"); d.rectangle((830, 560, 1280, 640), fill="#3f9b4b")
for x, y, w in ((260, 420, 180), (560, 330, 160), (900, 380, 200)): d.rectangle((x, y, x + w, y + 24), fill="#8a5a2b")
for x, y in ((300, 370), (350, 370), (400, 370), (600, 280), (650, 280), (960, 330)): d.ellipse((x - 14, y - 14, x + 14, y + 14), fill="#f4c430")
d.rectangle((60, 500, 100, 560), fill="#2f62c4"); d.rectangle((1190, 470, 1230, 560), fill="#7a3ea8")
for x in (520, 1040): d.ellipse((x, 515, x + 50, 560), fill="#d63a3a")
for t, x, y in (("jogador", 30, 450), ("moeda", 420, 340), ("plataforma", 250, 455), ("inimigo", 480, 470), ("saída", 1175, 420), ("chão", 330, 578)): d.text((x, y), t, font=f, fill="black")
im.save(f"{OUT}/paint.png"); want["paint.png"] = {"jogador": 1, "moeda": 6, "plataforma": 3, "inimigo": 2, "saída": 1, "chão": 2}

# 2. Fotografia de um papel: caneta preta e lápis de cor, luz desigual, torta
im = Image.new("RGB", (1500, 1000), "#f3efe4"); d = ImageDraw.Draw(im); f = font("mynerve", 46); ink = "#23232b"
rect(d, 60, 860, 760, 90, ink, "#6fb56a"); rect(d, 1000, 860, 430, 90, ink, "#6fb56a")
for x, y, w in ((330, 640, 230), (720, 500, 220), (1060, 600, 240)): rect(d, x, y, w, 34, ink, "#b98552")
for x, y in ((380, 570), (450, 570), (520, 570), (790, 430), (860, 430)): ring(d, x, y, 24, ink, "#f0c33c")
rect(d, 110, 760, 60, 98, "#2b50b0", "#7fa0e6"); ring(d, 640, 812, 44, ink, "#dc5048"); ring(d, 1180, 552, 44, ink, "#dc5048"); spikes(d, 840, 940, 3, 52, ink, width=6); rect(d, 1330, 740, 70, 116, ink, "#9a63c4")
for t, x, y in (("jogador", 70, 690), ("moeda", 560, 540), ("plataforma", 350, 685), ("inimigo", 610, 700), ("espinhos", 820, 950), ("saída", 1310, 670), ("chão", 300, 880)): d.text((x, y), t, font=f, fill=ink)
a = np.asarray(im).astype("f4"); h, w = a.shape[:2]; M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32([[18, 26], [w - 30, 8], [w - 8, h - 20], [30, h - 6]])); a = cv2.warpPerspective(a, M, (w, h), borderValue=(228, 224, 212))
Y, X = np.mgrid[0:h, 0:w]; a *= (.62 + .38 * X / w - .16 * (Y / h) ** 2)[..., None]; a = cv2.GaussianBlur(a, (0, 0), 1.1) + np.random.randn(h, w, 1) * 4
cv2.imwrite(f"{OUT}/papel.jpg", np.clip(a, 0, 255).astype("u1")[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 82]); want["papel.jpg"] = {"jogador": 1, "moeda": 5, "plataforma": 3, "inimigo": 2, "espinhos": 1, "saída": 1, "chão": 2}

# 3. Com legenda, e fundo escuro
im = Image.new("RGB", (1200, 700), "#1d2333"); d = ImageDraw.Draw(im); f = font("darumadrop-one", 32)
d.rectangle((0, 620, 1200, 700), fill="#5d7a3a")
for x, y, w in ((120, 470, 220), (480, 380, 200)): d.rectangle((x, y, x + w, y + 26), fill="#c98b4a")
for x, y in ((160, 420), (220, 420), (280, 420), (520, 330), (590, 330), (650, 330)): d.ellipse((x - 13, y - 13, x + 13, y + 13), fill="#ffd75e")
for x in (420, 640): d.polygon([(x, 620), (x + 25, 570), (x + 50, 620)], fill="#e25555")
d.rectangle((60, 560, 96, 620), fill="#6fb7ff")
for i, (t, c) in enumerate((("chão", "#5d7a3a"), ("plataforma", "#c98b4a"), ("moeda", "#ffd75e"), ("espinho", "#e25555"), ("herói", "#6fb7ff"))):
    y = 60 + i * 56; b = (900, y, 936, y + 30)
    if t == "moeda": d.ellipse((905, y, 931, y + 26), fill=c)
    elif t == "espinho": d.polygon([(900, y + 34), (922, y - 4), (944, y + 34)], fill=c)
    elif t == "plataforma": d.rectangle((890, y + 4, 944, y + 26), fill=c)
    else: d.rectangle(b, fill=c)
    d.text((965, y - 8), t, font=f, fill="white")
im.save(f"{OUT}/legenda.png"); want["legenda.png"] = {"chão": 1, "plataforma": 2, "moeda": 6, "espinho": 2, "herói": 1}

# 4. O esboço de um site: contornos com o nome lá dentro
im = Image.new("RGB", (1000, 1200), "white"); d = ImageDraw.Draw(im); f = font("caveat-brush", 44); ink = "#222222"
for t, x, y, w, h in (("menu", 60, 50, 880, 80), ("título", 60, 170, 420, 200), ("imagem", 540, 170, 400, 300), ("botão", 60, 400, 200, 70), ("cartão", 60, 540, 270, 260), ("galeria", 365, 540, 575, 260), ("rodapé", 60, 1050, 880, 90)): rect(d, x, y, w, h, ink, width=4); d.text((x + 24, y + (h - 50) / 2), t, font=f, fill=ink)
rect(d, 60, 850, 420, 150, ink, width=4); rect(d, 520, 850, 420, 150, ink, width=4); im.save(f"{OUT}/site.png"); want["site.png"] = {"menu": 1, "título": 1, "imagem": 1, "botão": 1, "cartão": 1, "galeria": 1, "rodapé": 1}
json.dump(want, open(f"{OUT}/want.json", "w"), ensure_ascii=False, indent=1)
