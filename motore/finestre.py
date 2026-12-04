"""STILE N.2 · "Tutorial a finestre" — copia del riferimento di Johnny (Dfm7yvkKUNO).
Lui a figura intera con spazio sopra la testa; in alto il titolo fisso in una pillola scura con il testo sfumato; sopra la testa
le FINESTRE stile computer (tre pallini e titolo) con dentro quello che spiega (la ripresa, l'impostazione che si accende col
cursore che clicca), le icone collegate dalle frecce, l'etichetta del passaggio "01 NOME"; sotto i sottotitoli bianchi in
maiuscolo con la barra sottile che avanza. In chiusura la clip di riepilogo dello stile n.1."""
import math, os, re, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import cinetiche as K
import racconto as R
from icone import AR, BI

W, H, FPS = 1080, 1920, 30
SC, OY = 0.8, 640                      # persona all'80%, testa intorno a y 680: sopra resta lo spazio delle finestre
ZONA = (70, 300, 1010, 650)            # dove vivono le finestre (cambia con lo scambio)
ZONA_SOPRA, ZONA_SOTTO = (70, 300, 1010, 650), (70, 1000, 1010, 1340)
ZONA_PETTO = (70, 975, 1010, 1330)    # avatar in primo piano: grafiche sul petto, sotto il mento
VOLTO_CY = 520
OY_SOTTO, OY_SOPRA = 640, 190          # persona in basso (grafiche sopra) / persona in alto (grafiche sotto)
SUB_Y, BAR_Y = 1420, 1468
VERDE = (255, 107, 26, 255)   # accento: arancio del profilo (prima verde come il riferimento)
FIN_BG, FIN_BORDO = (28, 31, 38, 240), (70, 76, 90, 255)
TITOLO_GRAD = ((236, 64, 160), (255, 107, 26))
_LIN = os.path.join(os.path.dirname(os.path.abspath(__file__)), "linee")
from iconetema import linea_per, tema_da_parole  # icone a tema (4 dic): una sola mappa per classico e cinetico


def tessera_linea(nome, etichetta, check=1.0):
    """Tessera scura come nel riferimento: icona a linea bianca, nome sotto, spunta verde in alto a destra."""
    T = 190
    im = Image.new("RGBA", (T + 30, T + 30), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 22, T - 1, 22 + T - 1), 26, fill=(30, 33, 40, 240), outline=(70, 76, 90, 255), width=2)
    ic = Image.open(os.path.join(_LIN, nome + ".png")).convert("RGBA").resize((92, 92))
    im.alpha_composite(ic, ((T - 92) // 2, 22 + 34))
    s = re.sub(r"^(?:l|un|dell|all|d)'", "", str(etichetta), flags=re.I).strip("?!.,")
    if len(s) > 14: s = s.split()[0]
    f = _f(26); s = s[:14].capitalize()
    while f.getlength(s) > T - 20 and f.size > 16: f = _f(f.size - 2)
    d.text((T // 2, 22 + T - 34), s, font=f, fill=(230, 232, 238, 255), anchor="mm")
    if check > 0:
        r = int(19 * min(1.0, check))
        cx, cy = T - 6, 26
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=VERDE)
        if check >= 1: d.line([(cx - 8, cy), (cx - 2, cy + 6), (cx + 9, cy - 6)], fill=(255, 255, 255, 255), width=4)
    return im


def chip(testo):
    f = _f(34); w = int(f.getlength(testo)) + 60
    im = Image.new("RGBA", (w, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, 63), 14, fill=(30, 33, 40, 235)); d.text((w // 2, 32), testo, font=f, fill=(240, 242, 246, 255), anchor="mm")
    return im


def _schermo(fr_bgr, sw, sh, raggio=14):
    ph, pw = fr_bgr.shape[:2]
    if pw / ph > sw / sh: cw = int(ph * sw / sh); x0 = (pw - cw) // 2; crop = fr_bgr[:, x0:x0 + cw]
    else: ch = int(pw * sh / sw); y0 = (ph - ch) // 2; crop = fr_bgr[y0:y0 + ch]
    scr = Image.fromarray(cv2.cvtColor(cv2.resize(crop, (sw, sh), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)).convert("RGBA")
    mk = Image.new("L", (sw, sh), 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, sw - 1, sh - 1), raggio, fill=255); scr.putalpha(mk)
    return scr


def _rec(d, x, y, t):
    if int(t * 2) % 2 == 0: d.ellipse((x, y, x + 14, y + 14), fill=(255, 60, 60, 255))
    d.text((x + 22, y + 7), "REC", font=_f(18), fill=(255, 255, 255, 255), anchor="lm")


def cornice(fr_bgr, tema, t=0.0, alto=360):
    """La ripresa dentro l'oggetto dell'argomento (Johnny, 4 dic: 'se parliamo di droni non posso vedere uno smartphone').
    drone -> radiocomando con lo schermo e i due stick; foto -> retro della fotocamera con griglia e messa a fuoco; video -> monitor con REC e timecode."""
    BL, BO, AR_ = (20, 33, 61, 255), (74, 111, 165, 255), (255, 107, 26, 255)
    if tema == "drone":
        w = int(alto * 2.0); im = Image.new("RGBA", (w, alto), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        for ax in (int(w * 0.12), int(w * 0.88)):  # antenne
            d.rounded_rectangle((ax - 9, 0, ax + 9, 70), 9, fill=BL, outline=BO, width=2)
        d.rounded_rectangle((0, 50, w - 1, alto - 1), 70, fill=BL, outline=BO, width=3)
        sw, sh = int(w * 0.52), int(w * 0.52 * 9 / 16); sx, sy = (w - sw) // 2, 72
        d.rounded_rectangle((sx - 8, sy - 8, sx + sw + 8, sy + sh + 8), 18, fill=(10, 14, 26, 255))
        im.alpha_composite(_schermo(fr_bgr, sw, sh), (sx, sy)); d = ImageDraw.Draw(im)
        _rec(d, sx + 14, sy + 12, t)
        for cx in (int(w * 0.13), int(w * 0.87)):  # stick
            cy = int(alto * 0.62)
            d.ellipse((cx - 52, cy - 52, cx + 52, cy + 52), fill=(12, 18, 34, 255), outline=BO, width=3)
            d.ellipse((cx - 22, cy - 22, cx + 22, cy + 22), fill=AR_)
        return im
    if tema == "foto":
        w = int(alto * 1.75); im = Image.new("RGBA", (w, alto), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.rounded_rectangle((0, 0, w - 1, alto - 1), 40, fill=BL, outline=BO, width=3)
        sh = alto - 70; sw = int(sh * 3 / 2); sx, sy = 34, 35
        im.alpha_composite(_schermo(fr_bgr, sw, sh, 10), (sx, sy)); d = ImageDraw.Draw(im)
        for k in (1, 2):  # regola dei terzi
            d.line((sx + sw * k // 3, sy, sx + sw * k // 3, sy + sh), fill=(255, 255, 255, 110), width=2)
            d.line((sx, sy + sh * k // 3, sx + sw, sy + sh * k // 3), fill=(255, 255, 255, 110), width=2)
        cx, cy, q = sx + sw // 2, sy + sh // 2, 34  # riquadro di messa a fuoco
        for dx, dy in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
            d.line((cx + dx * q, cy + dy * q, cx + dx * (q - 14), cy + dy * q), fill=AR_, width=4)
            d.line((cx + dx * q, cy + dy * q, cx + dx * q, cy + dy * (q - 14)), fill=AR_, width=4)
        bx = sx + sw + (w - sx - sw) // 2
        d.ellipse((bx - 34, alto // 2 - 34, bx + 34, alto // 2 + 34), outline=BO, width=4); d.ellipse((bx - 12, alto // 2 - 12, bx + 12, alto // 2 + 12), fill=BO)
        for by in (60, alto - 60): d.rounded_rectangle((bx - 26, by - 12, bx + 26, by + 12), 10, fill=(12, 18, 34, 255), outline=BO, width=2)
        return im
    # video: monitor da set
    w = int(alto * 1.78) + 20; im = Image.new("RGBA", (w, alto), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, alto - 1), 22, fill=BL, outline=BO, width=3)
    sw, sh = w - 36, alto - 70; im.alpha_composite(_schermo(fr_bgr, sw, sh, 8), (18, 18)); d = ImageDraw.Draw(im)
    m = 26; d.rectangle((18 + m, 18 + m, 18 + sw - m, 18 + sh - m), outline=(255, 255, 255, 90), width=2)  # area di sicurezza
    _rec(d, 58, 56, t)
    tc = f"00:00:{int(t) % 60:02d}:{int(t * 25) % 25:02d}"
    d.text((w // 2, alto - 26), tc, font=_f(22), fill=(240, 242, 246, 255), anchor="mm")
    d.ellipse((w - 60, alto - 38, w - 36, alto - 14), fill=AR_)
    return im


IMPERATIVI = ("vola", "parti", "sali", "usa", "attiva", "imposta", "metti", "scegli", "apri", "tieni", "punta")


def _f(n):
    return ImageFont.truetype(K.FB, n)


def titolo_img(testo):
    f = _f(42); testo = testo.upper()
    righe, cur = [], ""
    for w in testo.split():
        if f.getlength((cur + " " + w).strip()) > 860 and cur: righe.append(cur); cur = w
        else: cur = (cur + " " + w).strip()
    righe.append(cur); righe = righe[:2]
    h = 34 + 56 * len(righe)
    im = Image.new("RGBA", (940, h), (0, 0, 0, 0)); ImageDraw.Draw(im).rounded_rectangle((0, 0, 939, h - 1), 18, fill=(18, 20, 28, 225))
    m = Image.new("L", (940, h), 0); dm = ImageDraw.Draw(m)
    for k, r in enumerate(righe):
        dm.text((470, 17 + 28 + 56 * k), r, font=f, fill=255, anchor="mm")
    g = np.linspace(0, 1, 940)[None, :, None]
    c1, c2 = np.array(TITOLO_GRAD[0]), np.array(TITOLO_GRAD[1])
    gr = Image.fromarray((c1 * (1 - g) + c2 * g).repeat(h, axis=0).astype(np.uint8), "RGB").convert("RGBA"); gr.putalpha(m)
    im.alpha_composite(gr)
    return im


def finestra(w, h, titolo):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 22, fill=FIN_BG, outline=FIN_BORDO, width=2)
    for k, c in enumerate(((255, 95, 86), (255, 189, 46), (39, 201, 63))):
        d.ellipse((20 + k * 26, 16, 36 + k * 26, 32), fill=c + (255,))
    d.text((110, 24), titolo, font=_f(26), fill=(230, 232, 238, 255), anchor="lm")
    d.line((0, 48, w, 48), fill=FIN_BORDO, width=1)
    return im


def pillola_passo(n, nome):
    f = _f(30); s = nome.upper()
    while len(s) > 22 and " " in s: s = s.rsplit(" ", 1)[0]  # si taglia tra le parole, mai a metà
    w = int(f.getlength(s)) + 96
    im = Image.new("RGBA", (w, 52), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, 51), 26, fill=(18, 20, 28, 230))
    d.ellipse((8, 8, 44, 44), fill=VERDE); d.text((26, 26), f"{n:02d}", font=_f(20), fill=(255, 255, 255, 255), anchor="mm")
    d.text((58, 26), s, font=f, fill=(240, 242, 246, 255), anchor="lm")
    return im


def tessera_numero(n, check=1.0):
    T = 190
    im = Image.new("RGBA", (T + 30, T + 30), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 22, T - 1, 22 + T - 1), 26, fill=(30, 33, 40, 240), outline=(70, 76, 90, 255), width=2)
    d.text((T // 2, 22 + T // 2), str(n), font=_f(96), fill=(255, 255, 255, 255), anchor="mm")
    if check > 0:
        r = int(19 * min(1.0, check)); cx, cy = T - 6, 26
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=VERDE)
        if check >= 1: d.line([(cx - 8, cy), (cx - 2, cy + 6), (cx + 9, cy - 6)], fill=(255, 255, 255, 255), width=4)
    return im


def _att(riga, k):
    """parola evidenziata: l'ultima parola VERA già detta (mai "A", "IL", "UNA" in arancio); -1 = nessuna"""
    for j in range(k, -1, -1):
        p = K.pulisci(riga[j]["testo"]).strip("?!")
        if p not in K.VUOTE and len(re.sub(r"[^a-zàèéìòù0-9]", "", p)) >= 3: return j
    return -1


def sottotitolo_parole(parole_riga, attiva):
    """Riga in maiuscolo: parola che sta dicendo dentro il riquadro arancio #FF6B1A, le altre bianche con contorno blu notte."""
    f = _f(50); gap = 18
    testi = [re.sub(r"[.,;:!]+$", "", w["testo"]).upper() for w in parole_riga]
    lw = [int(f.getlength(x)) for x in testi]
    w = sum(lw) + gap * (len(testi) - 1) + 60
    im = Image.new("RGBA", (w, 100), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    x = 30
    for k, (tx, l) in enumerate(zip(testi, lw)):
        if k == attiva:
            d.rounded_rectangle((x - 12, 18, x + l + 12, 84), 14, fill=AR)
            d.text((x, 51), tx, font=f, fill=(255, 255, 255, 255), anchor="lm")
        else:
            d.text((x, 51), tx, font=f, fill=K.BIANCO + (255,), anchor="lm", stroke_width=5, stroke_fill=(20, 33, 61, 255))
        x += l + gap
    return im


def cursore():
    im = Image.new("RGBA", (44, 60), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    pts = [(4, 2), (4, 46), (15, 36), (23, 56), (31, 52), (23, 33), (38, 33)]
    d.polygon(pts, fill=(255, 255, 255, 255), outline=(0, 0, 0, 255)); return im


def interruttore(on, p=1.0):
    im = Image.new("RGBA", (96, 54), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    col = tuple(int(a + (b - a) * (p if on else 0)) for a, b in zip((80, 84, 96), VERDE[:3])) + (255,)
    d.rounded_rectangle((0, 0, 95, 53), 27, fill=col)
    x = 4 + int(42 * (p if on else 0)); d.ellipse((x, 4, x + 46, 50), fill=(255, 255, 255, 255)); return im


GANCIO_TESTO = None  # lo imposta formati.py dal copione (testo esatto del gancio)


def gancio_testo(parole, massimo=7):
    """Il titolo del gancio = la prima frase detta (fino al punto o al punto di domanda), al massimo 7 parole."""
    out = []
    for w in parole:
        out.append(w["testo"].strip())
        if re.search(r"[.?!]$", w["testo"].strip()) or len(out) >= massimo:
            break
    t = " ".join(out).strip()
    return re.sub(r"[.,;:!]+$", "", t), (parole[len(out) - 1]["t1"] if out else 2.5)


def titolo_corto(testo, massimo=8):
    """Titolo del reel per il gancio: se è lungo si taglia su una pausa naturale (\"Time-lapse o hyperlapse col drone per il primo
    tramonto del 2027\" -> \"Time-lapse o hyperlapse col drone\"), mai a metà di un concetto, mai su una preposizione."""
    t = re.sub(r"[.,;:!]+$", "", re.sub(r",\s*parte\s+\d+$", "", str(testo or "").strip(), flags=re.I))
    w = t.split()
    if len(w) <= massimo: return t
    for k in range(min(massimo, len(w) - 1), 2, -1):
        if re.search(r"[:?,]$", w[k - 1]) or w[k].lower() in ("per", "nel", "nella", "con", "quando", "che", "senza", "in", "dal", "dalla", "a", "al", "alla"):
            return re.sub(r"[:,]$", "", " ".join(w[:k]))
    return " ".join(w[:massimo])


def gancio_img(testo, corpo=84):
    """TITOLO DEL GANCIO (4 dic 2026, il revisore bocciava tutti i reel: "nel primo secondo non si capisce di cosa parla").
    Due righe in MAIUSCOLO sul petto (sotto il mento, dove sullo sfondo chiaro si legge bene), bianco con contorno blu notte,
    la parola più lunga in arancio. Il testo viene dal copione (esatto), non da Whisper."""
    parole_t = testo.upper().split()
    if not parole_t:
        return None
    chiave = max(parole_t, key=lambda x: len(re.sub(r"[^\wÀ-Ü]", "", x)))
    meta = (len(parole_t) + 1) // 2
    righe = [parole_t[:meta], parole_t[meta:]] if len(parole_t) > 3 else [parole_t]
    f = _f(corpo)
    while max(f.getlength(" ".join(r)) for r in righe) > 1000 and f.size > 44:
        f = _f(f.size - 4)
    h = 30 + len(righe) * (f.size + 16)
    im = Image.new("RGBA", (W, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for k, r in enumerate(righe):
        larg = sum(f.getlength(p) for p in r) + f.getlength(" ") * (len(r) - 1)
        x = (W - larg) / 2; y = 15 + k * (f.size + 16) + f.size / 2
        for p in r:
            col = VERDE if p == chiave else (255, 255, 255, 255)
            d.text((x, y), p, font=f, fill=col, anchor="lm", stroke_width=7, stroke_fill=(20, 33, 61, 255))
            x += f.getlength(p + " ")
    return im


def render(video, parole, totale, broll, capitoli, evid, out_muto, tmp, avvisa=lambda *a: None, titolo=None):
    rep = {"violazioni": [], "riepilogo": None}
    totale = float(totale)
    parole = [dict(w, t0=float(w["t0"]), t1=float(w["t1"])) for w in parole]
    brs = [dict(x, da=float(x["da"]), a=float(x["a"])) for x in broll]
    SCN = R.scene_da_parole(parole, totale)
    TEMA = tema_da_parole(parole, (titolo or "") + " " + (GANCIO_TESTO or ""))  # drone / foto / video: decide la cornice delle riprese e l'etichetta delle finestre
    for sc in SCN:  # ricostruisco le tessere con le icone a linea (niente emoji)
        tess, visti = [], set()
        for w in sc["parole"]:
            p = K.pulisci(w["testo"]).strip("?")
            if p in R.NUM and len(sc["parole"]) <= 7:
                for n in range(1, R.NUM[p] + 1):
                    tess.append({"t": w["t0"] + 0.18 * (n - 1), "nome": None, "num": n, "lab": f"Mossa {n}"})
                visti.add("num"); continue
            nome = linea_per(p)
            if nome and nome not in visti and len(tess) < 3:
                visti.add(nome); tess.append({"t": w["t0"], "nome": nome, "lab": p})
        sc["tessere"] = tess
    # DOSAGGIO (Johnny: "troppe icone"): le tessere solo sui momenti che contano — il gancio, l'elenco numerato, le catene
    # di almeno 2 cose — e mai a meno di 7 s l'una dall'altra; le frasi con una sola icona restano pulite
    ultima = -99.0
    for k, sc in enumerate(SCN):
        t_ = sc["tessere"]
        conta = bool(t_)  # 4 dic: le icone ora sono tutte a tema, quindi una basta; un cambio visivo ogni ~4 s
        if not conta or sc["a"] - ultima < 3.0:
            sc["tessere"] = []
        else:
            ultima = sc["a"]
    rep["icone"] = [(x["lab"], round(x["t"], 1)) for sc in SCN for x in sc["tessere"] if x.get("nome")]
    # finestre "impostazione": frasi all'imperativo (vola dopo l'alba, un comando alla volta...) senza ripresa -> interruttore che si accende
    for s in SCN:
        testi = [K.pulisci(w["testo"]) for w in s["parole"]]
        s["impost"] = None
        if False and testi and (testi[0] in IMPERATIVI or "comando" in testi) and not any(x["da"] <= s["a"] < x["a"] for x in brs):
            etich = " ".join(w["testo"] for w in s["parole"]).rstrip(".,!?").upper()
            corto, fnt_i = [], _f(34)
            for p_ in etich.split():  # entra nella riga della finestra: si taglia tra le parole, mai a metà
                if fnt_i.getlength(" ".join(corto + [p_])) > (ZONA_PETTO[2] - ZONA_PETTO[0]) - 210: break
                corto.append(p_)
            while len(corto) > 2 and re.sub(r"[^A-ZÀ-Ü]", "", corto[-1]) in {"DI", "DEL", "DELLA", "IL", "LA", "LO", "UN", "UNA", "E", "A", "DA", "IN", "CON", "PER", "SU", "AL", "ALLA", "CHE", "I", "GLI", "LE"}:
                corto.pop()  # non finisce con una preposizione o un articolo
            s["impost"] = {"testo": " ".join(corto) or etich[:24], "t_on": s["parole"][min(len(s["parole"]) - 1, 1)]["t0"] + 0.4}
    # SCAMBI per tenere l'attenzione: ogni >= 4 s, su un cambio di scena, grafiche sopra <-> sotto (stacco netto);
    # dentro ogni tratto la persona si avvicina piano (zoom leggero 0,80 -> 0,85)
    # 4 dic 2026 (revisore: "dal secondo 3 al 47 sempre la stessa inquadratura"): gli stacchi non dipendono più dalle scene,
    # cadono sulle pause tra le frasi almeno ogni 2,8 s, e comunque su una parola entro 4,5 s
    scambi, ultimo = [0.0], 0.0
    for i, w in enumerate(parole[1:], 1):
        prima = parole[i - 1]
        pausa = re.search(r"[.?!,;:]$", prima["testo"].strip()) or w["t0"] - prima["t1"] > 0.15
        if (w["t0"] - ultimo >= 3.2 and pausa) or w["t0"] - ultimo >= 4.0:
            scambi.append(w["t0"]); ultimo = w["t0"]
    rep["stacchi"] = [round(x, 1) for x in scambi[1:]]
    def disposizione(t):
        k = max(i for i, c in enumerate(scambi) if c <= t)
        fine = scambi[k + 1] if k + 1 < len(scambi) else totale
        return ("sopra" if k % 2 == 0 else "sotto"), (t - scambi[k]) / max(0.5, fine - scambi[k])
    if titolo is None:
        frase = []
        for w in parole:
            frase.append(w["testo"])
            if re.search(r"[.?!]$", w["testo"]) or len(frase) >= 9: break
        titolo = " ".join(frase).rstrip(".")
    TIT = titolo_img(titolo)
    righe, cur = [], []
    for i, w in enumerate(parole):
        cur.append(w); nxt = parole[i + 1] if i + 1 < len(parole) else None
        if len(cur) >= 4 or re.search(r"[.?!,]$", w["testo"]) or not nxt or nxt["t0"] - w["t1"] > 0.3:
            righe.append({"a": cur[0]["t0"], "b": (nxt["t0"] if nxt and nxt["t0"] - cur[-1]["t1"] < 0.3 else cur[-1]["t1"] + 0.2),
                          "parole": list(cur), "imgs": [sottotitolo_parole(cur, _att(cur, k)) for k in range(len(cur))]}); cur = []
    in_broll = lambda t: next((x for x in brs if x["da"] <= t < x["a"]), None)
    # PASSI DETTI ("Primo: il reveal. Secondo: l'orbita lenta. Terzo: il dronie"): il nome del passo scritto sul petto (4 dic: il
    # revisore segnava "i nomi delle tre tecniche non sono scritti da nessuna parte") e lo stesso elenco nel riepilogo
    ORD = {"primo": 1, "prima": 1, "secondo": 2, "seconda": 2, "terzo": 3, "terza": 3, "quarto": 4, "quarta": 4, "quinto": 5, "quinta": 5, "1": 1, "2": 2, "3": 3, "4": 4, "5": 5}
    PASSI = []
    for i, w in enumerate(parole):
        n_ = ORD.get(K.pulisci(w["testo"]).strip(":,."))
        inizio_frase = i == 0 or re.search(r"[.!?:]$", parole[i - 1]["testo"].strip())
        if not n_ or n_ != len(PASSI) + 1 or not (re.search(r"[:,]$", w["testo"].strip()) or inizio_frase): continue
        nome = []
        for x in parole[i + 1:i + 6]:
            p = K.pulisci(x["testo"]).strip(".,:;!?")
            if not nome and (p in K.VUOTE or p in ("l'", "un'")): continue
            nome.append(re.sub(r"^(?:l|un|dell|all)'", "", x["testo"].strip(".,:;!?")))
            if re.search(r"[.,:;!?]$", x["testo"].strip()) or len(nome) >= 3: break
        while len(nome) > 1 and K.pulisci(nome[-1]) in K.VUOTE: nome.pop()  # "passaggio sopra la" -> "passaggio sopra"
        if nome: PASSI.append({"n": n_, "nome": " ".join(nome), "da": w["t0"]})
    if len(PASSI) >= 2:
        for k, p_ in enumerate(PASSI):
            fine_p = PASSI[k + 1]["da"] - 0.05 if k + 1 < len(PASSI) else min(totale, p_["da"] + 7.0)
            p_["a"] = fine_p
            p_["ic"] = next((linea_per(x) for x in p_["nome"].lower().split() if linea_per(x)), None)
        rep["passi"] = [p_["nome"] for p_ in PASSI]
    else:
        PASSI = []
    # NUMERI DETTI (4 dic, revisore: "1/60 e 1/120 spiegati solo a parole"): il valore grande in arancio sul petto per 2 s
    FRAZ = {"sessantesimo": "1/60", "centoventesimo": "1/120", "cinquantesimo": "1/50", "centesimo": "1/100", "duecentocinquantesimo": "1/250",
            "cinquecentesimo": "1/500", "millesimo": "1/1000", "trentesimo": "1/30", "venticinquesimo": "1/25"}
    UNITA = r"^(fps|grammi|g|metri|m|mm|km|iso|k|euro|€|secondi|minuti|gradi|%|mah|mbps|gb|tb|ore)$"
    NUMERI_D = []
    for i, w in enumerate(parole):
        p = K.pulisci(w["testo"]).strip(".,:;!?")
        val = FRAZ.get(p)
        if not val and re.match(r"^\d+([.,/]\d+)?$", p) and i + 1 < len(parole) and re.match(UNITA, K.pulisci(parole[i + 1]["testo"]).strip(".,:;!?")):
            val = p + " " + K.pulisci(parole[i + 1]["testo"]).strip(".,:;!?").upper()
        if not val and re.match(r"^\d+/\d+$", p): val = p
        if val and not any(abs(w["t0"] - n["da"]) < 2.5 for n in NUMERI_D):
            NUMERI_D.append({"val": val, "da": w["t0"], "a": min(totale, w["t0"] + 2.2)})
    rep["numeri"] = [n["val"] for n in NUMERI_D]
    caps = [c for c in capitoli if c.get("titolo")][:4]
    if len(caps) < 2 and PASSI:
        caps = [{"titolo": p_["nome"].capitalize(), "_icona": p_["ic"] or "check"} for p_ in PASSI][:4]
    if len(caps) < 2:  # 4 dic: il riepilogo con le spunte c'è sempre (il revisore lo chiedeva): senza mosse numerate, i concetti delle icone mostrate
        viste_r = []
        for s_ in SCN:
            for x in s_.get("tessere", []):
                if x.get("nome") and x["nome"] not in ("bookmark", "send", "message-circle", "x", "alert-triangle", "help") and x["nome"] not in [v[0] for v in viste_r]: viste_r.append((x["nome"], x["lab"]))
        if len(viste_r) >= 2:
            caps = [{"titolo": lab.strip("?!.,").capitalize(), "_icona": nome} for nome, lab in viste_r[-3:]]
    T_FIN, fin = None, None
    if len(caps) >= 2:
        B = K.blocchi_da_parole(parole, evid)
        cta = next((b["parole"][0]["a"] for b in B if b["parole"][0]["a"] > totale - 8 and any(re.match(r"(salv|segu|scriv|comment)", p["w"]) for p in b["parole"])), None)
        T_FIN = (cta - 0.08) if cta else totale - 3.5
        rep["riepilogo"] = round(T_FIN, 2)
        testo = " ".join(w["testo"] for w in parole).lower()
        m = None
        for src_ in (str(GANCIO_TESTO or "") + " " + str(titolo or ""),) if not PASSI else (str(GANCIO_TESTO or "") + " " + str(titolo or ""), testo):  # "3 movimenti da film" > "i tre da provare"
            for m_ in re.finditer(r"\b(due|tre|quattro|cinque|\d)\s+([a-zàèéìòù']+)", src_.lower()):
                if m_.group(2) not in K.VUOTE and len(m_.group(2)) >= 4: m = m_; break
            if m: break
        art = ("I" if m and m.group(2).endswith("i") else "Le") if m else ""
        RIEP_T = chip(f"{art} {K.NUMERI.get(m.group(1), m.group(1))} {m.group(2)}." if m else "Riepilogo.")
        RIEP = []
        for c in caps:
            nome = c.get("_icona") or next((linea_per(w) for w in str(c["titolo"]).lower().replace("'", "' ").split() if linea_per(w)), "check")
            RIEP.append((nome, str(c["titolo"])))
        cta_w = [w for w in parole if w["t0"] >= T_FIN and re.match(r"(salv|segu|scriv|comment)", K.pulisci(w["testo"]))]
        CTA = chip(cta_w[0]["testo"].strip(",.").capitalize() + ".") if cta_w else None
    CUR, FRE = cursore(), R.freccia()
    fw, fh = ZONA[2] - ZONA[0], ZONA[3] - ZONA[1] - 50
    # sfumatura dei bordi della persona (si fonde con lo sfondo)
    pw, ph = int(W * SC), int(H * SC)
    pm = np.ones((ph, pw), np.float32)
    for k in range(90):
        a = k / 90.0
        pm[k, :] *= a; pm[:, k] *= a; pm[:, pw - 1 - k] *= a
    PM = Image.fromarray((pm * 255).astype(np.uint8))
    cap = cv2.VideoCapture(video)
    bcap = {x["file"]: cv2.VideoCapture(x["file"]) for x in brs}
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out_muto], stdin=subprocess.PIPE)
    avvisa("vfx", f"tutorial a finestre: {len(SCN)} scene, {len(brs)} riprese")
    g_txt, g_fine = gancio_testo(parole)
    if GANCIO_TESTO:
        g_txt = titolo_corto(GANCIO_TESTO)
    GANCIO = gancio_img(g_txt)  # titolo del gancio sul petto nei primi 2-3 s (stesso carattere dei sottotitoli)
    T_GANCIO = min(3.6, max(3.0, float(g_fine) + 0.4))  # il revisore: il titolo del gancio deve restare almeno 3 s
    if GANCIO is not None:
        avvisa("vfx", f"titolo del gancio: \"{g_txt.upper()}\" per {T_GANCIO:.1f} s")
    prec_win = None
    for n in range(int(totale * FPS)):
        t = n / FPS
        ok, src = cap.read()
        if not ok: break
        if src.shape[1] != W: src = cv2.resize(src, (W, H))
        # NIENTE sfocatura (Johnny 3 dic): lui a tutto schermo; gli scambi sono stacchi netti tra inquadratura piena e stretta
        # (zoom leggero 1,00 / 1,12 sul viso), le grafiche stanno sul petto sotto il mento
        lay, prog = disposizione(t)
        if T_FIN and t >= T_FIN: lay, prog = "sopra", 0.0
        # tre inquadrature a rotazione: larga, stretta al centro, stretta di lato (destra/sinistra alternate), stacco netto
        # inquadrature dello stile salvato: larga (1,00) e stretta (1,12), stacco netto, leggero avvicinamento dentro il tratto
        z = (1.0 if lay == "sopra" else 1.2) + 0.03 * prog
        lato = 0
        if z > 1.001:
            cw_, ch_ = int(W / z), int(H / z)
            x0 = max(0, min(W - cw_, (W - cw_) // 2 + lato)); y0 = 80  # il mento resta sopra le grafiche
            src = cv2.resize(src[y0:y0 + ch_, x0:x0 + cw_], (W, H), interpolation=cv2.INTER_LANCZOS4)
        frame = Image.fromarray(cv2.cvtColor(src, cv2.COLOR_BGR2RGB)).convert("RGBA")
        globals()["ZONA"] = ZONA_PETTO
        if T_FIN and t >= T_FIN:
            e = (t - T_FIN) * FPS; q = 1 - (1 - min(1.0, e / 6)) ** 3
            rt = RIEP_T.copy(); rt.putalpha(rt.getchannel("A").point(lambda v: int(v * q)))
            frame.alpha_composite(rt, ((W - rt.width) // 2, ZONA_PETTO[1] - 40))
            tot = len(RIEP); sp = 230; x0c = W // 2 - (sp * (tot - 1)) // 2; cyc = ZONA_PETTO[1] + 140
            for k, (nome, lab) in enumerate(RIEP):
                ek = e - 5 - 6 * k
                if ek <= 0: continue
                img = tessera_linea(nome, lab, min(1.0, max(0.0, (ek - 6) / 4)))
                s_ = 0.7 + 0.3 * min(1.0, ek / 6); im = img.resize((int(img.width * s_), int(img.height * s_)))
                if ek < 4: im.putalpha(im.getchannel("A").point(lambda v: int(v * ek / 4)))
                frame.alpha_composite(im, (int(x0c + k * sp - im.width // 2 + 12), int(cyc - im.height // 2)))
            p_ = min(1.0, max(0.0, (e - 5) / (6 * tot + 6)))
            xa, xb = x0c - 90, x0c + sp * (tot - 1) + 90; xe = int(xa + (xb - xa) * p_); yl = cyc + 130
            d0 = ImageDraw.Draw(frame); d0.line((xa, yl, xe, yl), fill=VERDE, width=6)
            if p_ >= 1: d0.polygon([(xb + 14, yl), (xb - 10, yl - 14), (xb - 10, yl + 14)], fill=VERDE)
            if CTA is not None and t >= cta_w[0]["t0"]:
                frame.alpha_composite(CTA, ((W - CTA.width) - 70, ZONA_PETTO[1] - 40))
            r = next((r for r in righe if r["a"] <= t < r["b"]), None)
            if r:
                k = max([i for i, w in enumerate(r["parole"]) if w["t0"] <= t] or [0])
                im = r["imgs"][k]; frame.alpha_composite(im, ((W - im.width) // 2, SUB_Y - 50))
            ff.stdin.write(frame.convert("RGB").tobytes()); continue
        if GANCIO is not None and t < T_GANCIO:
            # GANCIO (primi 2-3 s): titolo grande sul petto, niente altre grafiche, sottotitoli sotto
            e = t * FPS; q = 1 - (1 - min(1.0, e / 6)) ** 3
            usc = 1.0  # uscita a taglio: niente titolo mezzo trasparente
            s_ = 0.86 + 0.14 * q
            gi = GANCIO.resize((int(GANCIO.width * s_), int(GANCIO.height * s_)))
            a_ = min(q, usc)
            if a_ < 1: gi.putalpha(gi.getchannel("A").point(lambda v: int(v * a_)))
            frame.alpha_composite(gi, ((W - gi.width) // 2, ZONA_PETTO[1] + 20 + (GANCIO.height - gi.height) // 2))
            # niente sottotitoli sotto il titolo del gancio: dicono le stesse parole (il revisore lo segnava come testo doppio)
            ff.stdin.write(frame.convert("RGB").tobytes()); continue
        br = in_broll(t)
        sc_ = next((s for s in SCN if s["a"] <= t < s["fine"]), None)
        if br:
            # finestra con la ripresa (e l'etichetta del passaggio sopra)
            ok2, bf = bcap[br["file"]].read()
            if ok2 and not br.get("n"):
                if bf.shape[1] != W: bf = cv2.resize(bf, (W, H))
                ph_ = cornice(bf, TEMA, t - br["da"])
                e = (t - br["da"]) * FPS; q = 1 - (1 - min(1.0, e / 8)) ** 3
                ph_.putalpha(ph_.getchannel("A").point(lambda v: int(v * q)))
                frame.alpha_composite(ph_, ((W - ph_.width) // 2, (ZONA[1] + ZONA[3]) // 2 - ph_.height // 2 + int(30 * (1 - q))))
                ok2 = False
            if ok2:
                if bf.shape[1] != W: bf = cv2.resize(bf, (W, H))
                hh = int(W * fh / fw); yy = (H - hh) // 2
                win = finestra(fw, fh + 50, (br.get("titolo") or "Ripresa") + " · " + {"drone": "drone", "foto": "foto", "video": "video"}[TEMA])
                clip = Image.fromarray(cv2.cvtColor(cv2.resize(bf[yy:yy + hh], (fw - 16, fh - 8), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)).convert("RGBA")
                mk = Image.new("L", clip.size, 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, clip.width - 1, clip.height - 1), 14, fill=255); clip.putalpha(mk)
                win.alpha_composite(clip, (8, 50))
                e = (t - br["da"]) * FPS; q = 1 - (1 - min(1.0, e / 8)) ** 3
                s_ = 0.92 + 0.08 * q; im = win.resize((int(win.width * s_), int(win.height * s_)))
                im.putalpha(im.getchannel("A").point(lambda v: int(v * q)))
                frame.alpha_composite(im, ((W - im.width) // 2, ZONA[1] + int(30 * (1 - q))))
                if br.get("n") and br.get("titolo"):
                    pl = pillola_passo(int(br["n"]), br["titolo"]); pl.putalpha(pl.getchannel("A").point(lambda v: int(v * q)))
                    frame.alpha_composite(pl, (ZONA[0], ZONA[1] - 56))
        elif sc_ and sc_.get("impost"):
            # finestra impostazioni: la riga con l'interruttore, il cursore arriva e clicca, l'interruttore si accende
            ip = sc_["impost"]; e = (t - sc_["a"]) * FPS; q = 1 - (1 - min(1.0, e / 8)) ** 3
            win = finestra(fw, 230, "Impostazioni · volo"); d = ImageDraw.Draw(win)
            d.text((36, 128), ip["testo"], font=_f(34), fill=(240, 242, 246, 255), anchor="lm")
            on_p = min(1.0, max(0.0, (t - ip["t_on"]) * FPS / 6))
            win.alpha_composite(interruttore(True, on_p), (fw - 140, 101))
            uscita = min(1.0, (sc_["fine"] - t) * FPS / 5)
            win.putalpha(win.getchannel("A").point(lambda v: int(v * q * uscita)))
            wx, wy = (W - fw) // 2, ZONA[1] + 40 + int(30 * (1 - q))
            frame.alpha_composite(win, (wx, wy))
            # cursore: parte da sotto a destra e arriva sull'interruttore poco prima del click
            k = min(1.0, max(0.0, (t - (ip["t_on"] - 0.6)) / 0.6)); k = 1 - (1 - k) ** 3
            cx = int(wx + fw - 60 + 160 * (1 - k)); cy = int(wy + 140 + 180 * (1 - k))
            if t >= ip["t_on"] - 0.8: frame.alpha_composite(CUR, (cx, cy))
        elif any(n["da"] <= t < n["a"] for n in NUMERI_D):
            n = next(n for n in NUMERI_D if n["da"] <= t < n["a"])
            e = (t - n["da"]) * FPS; q = 1 - (1 - min(1.0, e / 5)) ** 3
            fN = _f(120); tw = int(fN.getlength(n["val"])) + 120
            card = Image.new("RGBA", (tw, 190), (0, 0, 0, 0)); dN = ImageDraw.Draw(card)
            dN.rounded_rectangle((0, 0, tw - 1, 189), 34, fill=(20, 33, 61, 235), outline=VERDE, width=4)
            dN.text((tw // 2, 95), n["val"], font=fN, fill=VERDE, anchor="mm")
            s_ = 0.8 + 0.2 * q; card = card.resize((int(card.width * s_), int(card.height * s_)))
            if q < 1: card.putalpha(card.getchannel("A").point(lambda v: int(v * (0.35 + 0.65 * q))))
            frame.alpha_composite(card, ((W - card.width) // 2, (ZONA[1] + ZONA[3]) // 2 - 30 - card.height // 2))
        elif any(p_["da"] <= t < p_["a"] for p_ in PASSI):
            p_ = next(p_ for p_ in PASSI if p_["da"] <= t < p_["a"])
            e = (t - p_["da"]) * FPS; q = 1 - (1 - min(1.0, e / 6)) ** 3
            uscita = min(1.0, (p_["a"] - t) * FPS / 4)
            cyc = (ZONA[1] + ZONA[3]) // 2 - 30
            tl = tessera_linea(p_["ic"] or "check", p_["nome"], min(1.0, max(0.0, (e - 6) / 4)))
            pl = pillola_passo(p_["n"], p_["nome"]); pl = pl.resize((int(pl.width * 1.35), int(pl.height * 1.35)))
            for im_, y_ in ((tl, cyc - 150), (pl, cyc + 95)):
                s_ = 0.8 + 0.2 * q; im_ = im_.resize((int(im_.width * s_), int(im_.height * s_)))
                im_.putalpha(im_.getchannel("A").point(lambda v: int(v * min(q, uscita))))
                frame.alpha_composite(im_, ((W - im_.width) // 2, int(y_ - im_.height // 2 + 30 * (1 - q))))
        elif sc_ and sc_["tessere"]:
            tot = len(sc_["tessere"]); sp = 230
            x0c = W // 2 - (sp * (tot - 1)) // 2
            uscita = min(1.0, (sc_["fine"] - t) * FPS / 2)
            cyc = (ZONA[1] + ZONA[3]) // 2 - 30
            for k, x in enumerate([x for x in sc_["tessere"] if x["t"] <= t]):
                e = (t - x["t"]) * FPS
                if x.get("num"):
                    img = tessera_numero(x["num"], min(1.0, max(0.0, (e - 6) / 4)))
                else:
                    img = tessera_linea(x["nome"], x["lab"], min(1.0, max(0.0, (e - 6) / 4)))
                s_ = 0.7 + 0.3 * min(1.0, e / 6); op = min(1.0, e / 4) * uscita
                im = img.resize((int(img.width * s_), int(img.height * s_)))
                if op < 1: im.putalpha(im.getchannel("A").point(lambda v: int(v * op)))
                cx = x0c + k * sp
                frame.alpha_composite(im, (int(cx - im.width // 2 + 12), int(cyc - im.height // 2)))
            # freccia verde sotto la catena, che si allunga mentre compaiono le tessere
            if tot >= 2:
                ultimo = sc_["tessere"][-1]["t"]; primo = sc_["tessere"][0]["t"]
                p_ = min(1.0, max(0.0, (t - primo) / max(0.3, ultimo - primo + 0.4)))
                xa, xb = x0c - 90, x0c + sp * (tot - 1) + 90
                xe = int(xa + (xb - xa) * p_); yl = cyc + 130
                d0 = ImageDraw.Draw(frame)
                op = uscita
                col = (255, 107, 26, int(255 * op))
                d0.line((xa, yl, xe, yl), fill=col, width=6)
                if p_ >= 1: d0.polygon([(xb + 14, yl), (xb - 10, yl - 14), (xb - 10, yl + 14)], fill=col)
        r = next((r for r in righe if r["a"] <= t < r["b"]), None)
        if r:
            k = max([i for i, w in enumerate(r["parole"]) if w["t0"] <= t] or [0])
            im = r["imgs"][k]; frame.alpha_composite(im, ((W - im.width) // 2, SUB_Y - 50))
        ff.stdin.write(frame.convert("RGB").tobytes())
    ff.stdin.close(); ff.wait()
    return rep
