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
ZONA = (70, 300, 1010, 650)            # dove vivono le finestre
SUB_Y, BAR_Y = 1420, 1468
VERDE = (46, 204, 113, 255)
FIN_BG, FIN_BORDO = (28, 31, 38, 240), (70, 76, 90, 255)
TITOLO_GRAD = ((236, 64, 160), (255, 107, 26))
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
    f = _f(30); s = nome.upper()[:20]
    w = int(f.getlength(s)) + 96
    im = Image.new("RGBA", (w, 52), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, 51), 26, fill=(18, 20, 28, 230))
    d.ellipse((8, 8, 44, 44), fill=VERDE); d.text((26, 26), f"{n:02d}", font=_f(20), fill=(10, 30, 20, 255), anchor="mm")
    d.text((58, 26), s, font=f, fill=(240, 242, 246, 255), anchor="lm")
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


def render(video, parole, totale, broll, capitoli, evid, out_muto, tmp, avvisa=lambda *a: None, titolo=None):
    rep = {"violazioni": [], "riepilogo": None}
    totale = float(totale)
    parole = [dict(w, t0=float(w["t0"]), t1=float(w["t1"])) for w in parole]
    brs = [dict(x, da=float(x["da"]), a=float(x["a"])) for x in broll]
    SCN = R.scene_da_parole(parole, totale)
    # finestre "impostazione": frasi all'imperativo (vola dopo l'alba, un comando alla volta...) senza ripresa -> interruttore che si accende
    for s in SCN:
        testi = [K.pulisci(w["testo"]) for w in s["parole"]]
        s["impost"] = None
        if testi and (testi[0] in IMPERATIVI or "comando" in testi) and not any(x["da"] <= s["a"] < x["a"] for x in brs):
            etich = " ".join(w["testo"] for w in s["parole"]).rstrip(".,!?").upper()
            s["impost"] = {"testo": etich[:30], "t_on": s["parole"][min(len(s["parole"]) - 1, 1)]["t0"] + 0.4}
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
                          "img": R.sottotitolo_img(" ".join(re.sub(r"[.,;:!]+$", "", x["testo"]) for x in cur))}); cur = []
    in_broll = lambda t: next((x for x in brs if x["da"] <= t < x["a"]), None)
    caps = [c for c in capitoli if c.get("file") and c.get("titolo")][:4]
    T_FIN, fin = None, None
    if len(caps) >= 2:
        B = K.blocchi_da_parole(parole, evid)
        cta = next((b["parole"][0]["a"] for b in B if b["parole"][0]["a"] > totale - 8 and any(re.match(r"(salv|segu|scriv|comment)", p["w"]) for p in b["parole"])), None)
        T_FIN = (cta - 0.08) if cta else totale - 3.5
        fin = K._finale_factory(caps, T_FIN, tmp, parole); rep["riepilogo"] = round(T_FIN, 2)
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
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p", out_muto], stdin=subprocess.PIPE)
    avvisa("vfx", f"tutorial a finestre: {len(SCN)} scene, {len(brs)} riprese")
    prec_win = None
    for n in range(int(totale * FPS)):
        t = n / FPS
        ok, src = cap.read()
        if not ok: break
        if src.shape[1] != W: src = cv2.resize(src, (W, H))
        if fin and t >= T_FIN:
            ff.stdin.write(fin(t).convert("RGB").tobytes()); continue
        # sfondo: la stanza allargata (stessa ripresa, piu' grande e sfocata), sopra la persona all'80% con i bordi sfumati
        big = cv2.resize(src, (int(W * 1.25), int(H * 1.25)))
        y0 = 0; x0 = (big.shape[1] - W) // 2
        sf = cv2.GaussianBlur(big[y0:y0 + H, x0:x0 + W], (0, 0), 18)
        frame = Image.fromarray(cv2.cvtColor(sf, cv2.COLOR_BGR2RGB)).convert("RGBA")
        per = Image.fromarray(cv2.cvtColor(cv2.resize(src, (pw, ph), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)).convert("RGBA")
        per.putalpha(PM); frame.alpha_composite(per, ((W - pw) // 2, OY))
        frame.alpha_composite(TIT, ((W - TIT.width) // 2, 130))
        br = in_broll(t)
        sc_ = next((s for s in SCN if s["a"] <= t < s["fine"]), None)
        if br:
            # finestra con la ripresa (e l'etichetta del passaggio sopra)
            ok2, bf = bcap[br["file"]].read()
            if ok2:
                if bf.shape[1] != W: bf = cv2.resize(bf, (W, H))
                hh = int(W * fh / fw); yy = (H - hh) // 2
                win = finestra(fw, fh + 50, (br.get("titolo") or "Ripresa") + " · drone")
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
        elif sc_ and sc_["tessere"]:
            vis = [x for x in sc_["tessere"] if x["t"] <= t]
            tot = len(sc_["tessere"]); sp = 300 if tot <= 3 else 200; scala = 0.85 if tot <= 3 else 0.62
            x0c = W // 2 - (sp * (tot - 1)) // 2
            uscita = min(1.0, (sc_["fine"] - t) * FPS / 5)
            for k, x in enumerate(vis):
                e = (t - x["t"]) * FPS
                s_ = (0.6 + 0.48 * e / 6 if e < 6 else (1.08 - 0.08 * (e - 6) / 4 if e < 10 else 1.0)) * scala
                op = min(1.0, e / 4) * uscita
                im = x["img"].resize((max(1, int(x["img"].width * s_)), max(1, int(x["img"].height * s_))))
                if op < 1: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * op)))
                cx = x0c + k * sp; cy = (ZONA[1] + ZONA[3]) // 2 + int(5 * math.sin(2 * math.pi * 0.6 * (t - x["t"]) + k))
                frame.alpha_composite(im, (int(cx - im.width // 2), int(cy - im.height // 2)))
                if k and x["freccia"] and sc_["tessere"][k - 1]["freccia"]:
                    f2 = FRE.copy(); f2.putalpha(f2.getchannel("A").point(lambda v: int(v * op)))
                    frame.alpha_composite(f2, (int(cx - sp // 2 - 30), int(cy - 60)))
        r = next((r for r in righe if r["a"] <= t < r["b"]), None)
        if r: frame.alpha_composite(r["img"], ((W - r["img"].width) // 2, SUB_Y - 45))
        d = ImageDraw.Draw(frame)
        d.rounded_rectangle((300, BAR_Y, 780, BAR_Y + 6), 3, fill=(255, 255, 255, 60))
        d.rounded_rectangle((300, BAR_Y, 300 + int(480 * min(1, t / totale)), BAR_Y + 6), 3, fill=VERDE)
        ff.stdin.write(frame.convert("RGB").tobytes())
    ff.stdin.close(); ff.wait()
    return rep
