# Icone a tema (disegnate in codice, colori del profilo), 4x supercampionate.
from PIL import Image, ImageDraw, ImageFilter
import math, os
from PIL import ImageFont
_FB = next((f for f in (os.path.join(os.path.dirname(os.path.abspath(__file__)), "font", "Poppins-Bold.ttf"), "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf") if os.path.exists(f)), None)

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




def fotocamera():
    im = _tela(); d = ImageDraw.Draw(im)
    d.rounded_rectangle((16 * S, 58 * S, 184 * S, 176 * S), 18 * S, fill=BI)
    d.rounded_rectangle((60 * S, 36 * S, 120 * S, 64 * S), 8 * S, fill=BI)
    d.ellipse((62 * S, 78 * S, 138 * S, 154 * S), fill=AR)
    d.ellipse((80 * S, 96 * S, 120 * S, 136 * S), fill=BI)
    d.ellipse((150 * S, 70 * S, 166 * S, 86 * S), fill=AR)
    return _fine(im)


def play():
    im = _tela(); d = ImageDraw.Draw(im)
    d.rounded_rectangle((10 * S, 36 * S, 190 * S, 164 * S), 30 * S, fill=AR)
    d.polygon([(80 * S, 66 * S), (80 * S, 134 * S), (136 * S, 100 * S)], fill=BI)
    return _fine(im)


def croce():
    im = _tela(); d = ImageDraw.Draw(im)
    d.ellipse((14 * S, 14 * S, 186 * S, 186 * S), fill=AR)
    d.line((64 * S, 64 * S, 136 * S, 136 * S), fill=BI, width=22 * S); d.line((136 * S, 64 * S, 64 * S, 136 * S), fill=BI, width=22 * S)
    return _fine(im)


def orologio():
    im = _tela(); d = ImageDraw.Draw(im)
    d.ellipse((16 * S, 16 * S, 184 * S, 184 * S), fill=BI)
    d.ellipse((30 * S, 30 * S, 170 * S, 170 * S), outline=AR, width=10 * S)
    d.line((100 * S, 100 * S, 100 * S, 52 * S), fill=AR, width=12 * S); d.line((100 * S, 100 * S, 136 * S, 118 * S), fill=AR, width=12 * S)
    return _fine(im)


def spunta():
    im = _tela(); d = ImageDraw.Draw(im)
    d.ellipse((14 * S, 14 * S, 186 * S, 186 * S), fill=AR)
    d.line([(56 * S, 104 * S), (88 * S, 136 * S), (146 * S, 70 * S)], fill=BI, width=22 * S, joint="curve")
    return _fine(im)


# radice della parola grande -> icona (la prima che combacia; ogni icona una volta sola per video)
TEMI = [
    (("drone",), drone), (("decoll",), lambda: drone(su=True)),
    (("nervos", "scatt", "strapp", "trem", "mossa"), zigzag),
    (("alto", "salgon", "salire", "sali", "su"), freccia_su),
    (("cinema", "film", "montaggio", "ciak"), ciak),
    (("rivelaz", "panoram", "paesagg", "luogo"), rivelazione),
    (("zenital", "basso", "dall'alto"), zenitale),
    (("d'oro", "oro", "alba", "tramont", "sole", "luce"), sole),
    (("salva",), segnalibro), (("direct", "scrivi", "messagg", "dm"), aeroplanino),
    (("foto", "fotocam", "obiett", "scatto"), fotocamera), (("video", "riprese", "ripresa", "reel"), play),
    (("errore", "sbagli", "problema", "mai"), croce), (("tempo", "minut", "second", "ore"), orologio),
    (("giusto", "funziona", "perfett", "costante"), spunta),
]


def icona_per(parola):
    p = parola.lower().strip("?!.,")
    for radici, f in TEMI:
        if any(p == r or (len(r) >= 4 and p.startswith(r)) for r in radici):
            return radici[0], f
    return None, None


# ---------------------------------------------------------------- icone per le scene "racconto" (stile n.2)
def occhio():
    im = _tela(); d = ImageDraw.Draw(im)
    d.ellipse((10 * S, 50 * S, 190 * S, 150 * S), fill=BI)
    d.ellipse((66 * S, 66 * S, 134 * S, 134 * S), fill=AR); d.ellipse((88 * S, 88 * S, 112 * S, 112 * S), fill=BL)
    return _fine(im)


def radiocomando():
    im = _tela(); d = ImageDraw.Draw(im)
    d.rounded_rectangle((10 * S, 70 * S, 190 * S, 170 * S), 40 * S, fill=BI)
    for cx in (60, 140):
        d.ellipse(((cx - 26) * S, 94 * S, (cx + 26) * S, 146 * S), fill=BL); d.ellipse(((cx - 10) * S, 110 * S, (cx + 10) * S, 130 * S), fill=AR)
    d.line((100 * S, 70 * S, 100 * S, 20 * S), fill=BI, width=8 * S); d.ellipse((90 * S, 12 * S, 110 * S, 32 * S), fill=AR)
    return _fine(im)


def stop():
    im = _tela(); d = ImageDraw.Draw(im)
    pts = [(100 * S + 88 * S * math.cos(math.pi / 8 + k * math.pi / 4), 100 * S + 88 * S * math.sin(math.pi / 8 + k * math.pi / 4)) for k in range(8)]
    d.polygon(pts, fill=AR); d.rectangle((52 * S, 88 * S, 148 * S, 112 * S), fill=BI)
    return _fine(im)


def ruota():
    im = _tela(); d = ImageDraw.Draw(im)
    d.arc((24 * S, 24 * S, 176 * S, 176 * S), 30, 300, fill=BI, width=20 * S)
    d.polygon([(150 * S, 30 * S), (186 * S, 74 * S), (128 * S, 82 * S)], fill=AR)
    return _fine(im)


def freccia_dx():
    im = _tela(); d = ImageDraw.Draw(im)
    d.rectangle((14 * S, 84 * S, 120 * S, 116 * S), fill=BI)
    d.polygon([(190 * S, 100 * S), (112 * S, 40 * S), (112 * S, 160 * S)], fill=AR)
    return _fine(im)


def timeline():
    im = _tela(); d = ImageDraw.Draw(im)
    d.rounded_rectangle((10 * S, 30 * S, 190 * S, 170 * S), 18 * S, fill=(20, 33, 61, 255), outline=BI, width=6 * S)
    for k, (x0, x1, c) in enumerate([(26, 110, AR), (60, 170, GI), (30, 140, BI)]):
        d.rounded_rectangle((x0 * S, (52 + k * 36) * S, x1 * S, (76 + k * 36) * S), 8 * S, fill=c)
    d.line((96 * S, 40 * S, 96 * S, 160 * S), fill=AR, width=6 * S)
    return _fine(im)


def lista():
    im = _tela(); d = ImageDraw.Draw(im)
    d.rounded_rectangle((26 * S, 10 * S, 174 * S, 190 * S), 18 * S, fill=BI)
    for k in range(3):
        y = (50 + k * 46) * S
        d.line([(46 * S, y), (58 * S, y + 12 * S), (78 * S, y - 12 * S)], fill=AR, width=8 * S)
        d.rounded_rectangle((92 * S, y - 8 * S, 156 * S, y + 8 * S), 6 * S, fill=(20, 33, 61, 255))
    return _fine(im)


def stella():
    im = _tela(); d = ImageDraw.Draw(im)
    pts = [(100 * S + (90 if k % 2 == 0 else 38) * S * math.cos(-math.pi / 2 + k * math.pi / 5), 104 * S + (90 if k % 2 == 0 else 38) * S * math.sin(-math.pi / 2 + k * math.pi / 5)) for k in range(10)]
    d.polygon(pts, fill=GI)
    return _fine(im)


def onda():
    im = _tela(); d = ImageDraw.Draw(im)
    pts = [(x * S, (100 + 34 * math.sin(x / 190 * 2 * math.pi)) * S) for x in range(10, 191, 4)]
    d.line(pts, fill=AR, width=16 * S, joint="curve")
    return _fine(im)


def spiaggia():
    im = _tela(); d = ImageDraw.Draw(im)
    d.ellipse((120 * S, 20 * S, 176 * S, 76 * S), fill=GI)
    for k in range(3):
        pts = [(x * S, (110 + k * 26 + 10 * math.sin(x / 40)) * S) for x in range(10, 191, 4)]
        d.line(pts, fill=BI if k < 2 else AR, width=10 * S)
    return _fine(im)


def numero(n):
    im = _tela(); d = ImageDraw.Draw(im)
    f = ImageFont.truetype(_FB, 150 * S)
    d.text((100 * S, 104 * S), str(n), font=f, fill=AR, anchor="mm")
    return _fine(im)


SCENE = [
    (("drone", "decoll", "volo", "voli", "vola"), drone), (("turist",), fotocamera), (("video", "riprese", "ripresa", "film"), play),
    (("errore", "sbagli", "problema"), croce), (("nervos", "scatt", "strapp", "fretta"), zigzag), (("stick", "comand", "radiocom"), radiocomando),
    (("partono", "parti", "corre"), freccia_dx), (("frenano", "fren", "ferm"), stop), (("ruotano", "ruot", "gira"), ruota),
    (("salgono", "sali", "alto", "su"), freccia_su), (("occhio", "vedere", "guardi", "riguardi"), occhio), (("cinema",), ciak),
    (("montaggio", "ritmo"), timeline), (("professionist",), stella), (("scelgono", "lista", "passi"), lista),
    (("rivelaz", "luogo", "posti", "dettaglio"), rivelazione), (("zenital", "basso"), zenitale), (("spiaggia", "mare"), spiaggia),
    (("d'oro", "oro", "alba", "tramont", "sole"), sole), (("lento", "costante", "piano"), onda), (("salva",), segnalibro),
    (("direct", "scrivi", "messagg"), aeroplanino),
]


def scena_per(parola):
    p = parola.lower().strip("?!.,")
    for radici, f in SCENE:
        if any(p == r or (len(r) >= 4 and p.startswith(r)) for r in radici):
            return radici[0], f
    return None, None
