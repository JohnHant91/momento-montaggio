# Icone a tema (disegnate in codice, colori del profilo), 4x supercampionate.
from PIL import Image, ImageDraw, ImageFilter
import math

AR = (255, 107, 26, 255); GI = (255, 176, 32, 255); BI = (255, 248, 240, 255); BL = (20, 33, 61, 255)
S = 4  # supercampionamento


def _tela(n=200):
    return Image.new("RGBA", (n * S, n * S), (0, 0, 0, 0))


def _fine(im, n=200):
    im = im.resize((n, n), Image.LANCZOS)
    out = Image.new("RGBA", (n + 40, n + 40), (0, 0, 0, 0))
    sh = Image.new("L", out.size, 0); sh.paste(im.getchannel("A"), (20, 26))
    ombra = Image.new("RGBA", out.size, (0, 0, 0, 0)); ombra.putalpha(sh.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * 0.6)))
    out.alpha_composite(ombra); out.alpha_composite(im, (20, 20))
    return out


def drone(su=False):
    im = _tela(); d = ImageDraw.Draw(im); c = 100 * S; w = 14 * S
    for dx, dy in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        x, y = c + dx * 52 * S, c + dy * 40 * S
        d.line((c, c, x, y), fill=BI, width=w)
        d.ellipse((x - 34 * S, y - 10 * S, x + 34 * S, y + 10 * S), outline=AR, width=8 * S)
        d.ellipse((x - 8 * S, y - 8 * S, x + 8 * S, y + 8 * S), fill=BI)
    d.rounded_rectangle((c - 30 * S, c - 20 * S, c + 30 * S, c + 20 * S), 10 * S, fill=BI)
    d.ellipse((c - 11 * S, c + 14 * S, c + 11 * S, c + 36 * S), fill=AR)
    if su:
        d.polygon([(c, 8 * S), (c - 22 * S, 34 * S), (c + 22 * S, 34 * S)], fill=AR)
    return _fine(im)


def zigzag():
    im = _tela(); d = ImageDraw.Draw(im)
    pts = [(14, 120), (44, 60), (70, 140), (98, 50), (124, 150), (152, 70), (186, 110)]
    d.line([(x * S, y * S) for x, y in pts], fill=AR, width=16 * S, joint="curve")
    return _fine(im)


def freccia_su():
    im = _tela(); d = ImageDraw.Draw(im)
    d.rectangle((84 * S, 70 * S, 116 * S, 188 * S), fill=BI)
    d.polygon([(100 * S, 8 * S), (40 * S, 84 * S), (160 * S, 84 * S)], fill=AR)
    return _fine(im)


def ciak():
    im = _tela(); d = ImageDraw.Draw(im)
    d.rounded_rectangle((20 * S, 78 * S, 180 * S, 184 * S), 12 * S, fill=BI)
    # asticella inclinata a strisce
    bar = Image.new("RGBA", (170 * S, 40 * S), (0, 0, 0, 0)); bd = ImageDraw.Draw(bar)
    bd.rectangle((0, 0, 170 * S, 40 * S), fill=BI)
    for k in range(-1, 6):
        x = k * 34 * S
        bd.polygon([(x, 40 * S), (x + 17 * S, 40 * S), (x + 34 * S, 0), (x + 17 * S, 0)], fill=AR)
    bar = bar.rotate(14, expand=True, resample=Image.BICUBIC)
    im.alpha_composite(bar, (14 * S, 22 * S))
    d.rectangle((20 * S, 78 * S, 180 * S, 92 * S), fill=AR)
    return _fine(im)


def rivelazione():
    im = _tela(); d = ImageDraw.Draw(im)
    d.polygon([(10 * S, 180 * S), (70 * S, 90 * S), (110 * S, 140 * S), (140 * S, 105 * S), (190 * S, 180 * S)], fill=BI)
    d.polygon([(70 * S, 90 * S), (58 * S, 108 * S), (82 * S, 108 * S)], fill=AR)
    d.rectangle((92 * S, 30 * S, 108 * S, 80 * S), fill=AR)
    d.polygon([(100 * S, 6 * S), (76 * S, 38 * S), (124 * S, 38 * S)], fill=AR)
    return _fine(im)


def zenitale():
    im = _tela(); d = ImageDraw.Draw(im); w = 12 * S; L = 46 * S
    for x, y, sx, sy in ((14, 14, 1, 1), (186, 14, -1, 1), (14, 186, 1, -1), (186, 186, -1, -1)):
        X, Y = x * S, y * S
        d.line((X, Y, X + sx * L, Y), fill=BI, width=w); d.line((X, Y, X, Y + sy * L), fill=BI, width=w)
    d.rectangle((92 * S, 52 * S, 108 * S, 112 * S), fill=AR)
    d.polygon([(100 * S, 150 * S), (70 * S, 106 * S), (130 * S, 106 * S)], fill=AR)
    return _fine(im)


def sole():
    im = _tela(); d = ImageDraw.Draw(im); c = (100 * S, 124 * S)
    for k in range(9):
        a = math.pi + k * math.pi / 8
        x0, y0 = c[0] + math.cos(a) * 64 * S, c[1] + math.sin(a) * 64 * S
        x1, y1 = c[0] + math.cos(a) * 92 * S, c[1] + math.sin(a) * 92 * S
        d.line((x0, y0, x1, y1), fill=GI, width=11 * S)
    d.pieslice((c[0] - 52 * S, c[1] - 52 * S, c[0] + 52 * S, c[1] + 52 * S), 180, 360, fill=AR)
    d.rectangle((10 * S, 130 * S, 190 * S, 144 * S), fill=BI)
    d.rectangle((40 * S, 158 * S, 160 * S, 168 * S), fill=BI)
    return _fine(im)


def segnalibro():
    im = _tela(); d = ImageDraw.Draw(im)
    d.polygon([(46 * S, 14 * S), (154 * S, 14 * S), (154 * S, 188 * S), (100 * S, 140 * S), (46 * S, 188 * S)], fill=AR)
    d.polygon([(62 * S, 30 * S), (138 * S, 30 * S), (138 * S, 152 * S), (100 * S, 118 * S), (62 * S, 152 * S)], fill=BI)
    return _fine(im)


def aeroplanino():
    im = _tela(); d = ImageDraw.Draw(im)
    d.polygon([(12 * S, 92 * S), (188 * S, 14 * S), (128 * S, 186 * S), (96 * S, 112 * S)], fill=BI)
    d.polygon([(96 * S, 112 * S), (188 * S, 14 * S), (110 * S, 140 * S)], fill=AR)
    return _fine(im)


# parola grande (minuscola, come nel copione dei blocchi) -> icona, ripetizione della parola (0 = prima volta)
ICONE = {
    ("drone", 0): drone, ("nervose", 0): zigzag, ("scatti", 0): zigzag, ("alto", 0): freccia_su,
    ("cinema", 0): ciak, ("decollare", 0): lambda: drone(su=True), ("rivelazione", 0): rivelazione,
    ("zenitale", 0): zenitale, ("d'oro", 0): sole, ("salvalo", 0): segnalibro, ("direct", 0): aeroplanino,
}

if __name__ == "__main__":
    fogli = [f() for f in ICONE.values()]
    tav = Image.new("RGBA", (240 * len(fogli), 240), (60, 60, 70, 255))
    for i, f in enumerate(fogli): tav.alpha_composite(f, (i * 240, 0))
    tav.convert("RGB").save("icone.jpg")
