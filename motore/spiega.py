"""STILE N.2 · "Spiego l'immagine" (rif. Dfm7yvkKUNO): titolo fisso in alto, un RIQUADRO sopra la testa con quello di cui si
parla (ripresa, schermata) che cambia a ogni passaggio, l'etichetta del passaggio (01, 02...), sottotitoli bianchi piccoli in
maiuscolo con la barra di avanzamento, la persona più piccola in basso. Quando non c'è niente da mostrare, nel riquadro
compaiono le parole cinetiche (parola grande). In chiusura la stessa clip di riepilogo dello stile n.1."""
import os, re, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import cinetiche as K
from icone import AR, BI

W, H, FPS = 1080, 1920, 30
SC = 0.62                      # persona: 62% (testa intorno a y 760, mento sopra i sottotitoli)
PX, PY = int((W - W * SC) / 2), H - int(H * SC)
CARD = (60, 340, 1020, 755)    # riquadro sopra la testa
SUB_Y, BAR_Y = 292, 1492        # sottotitoli SOPRA (sotto il titolo); in basso le animazioni
ANIM = (1295, 1462)             # zona animazioni sul petto: parola grande + icona a tema


def _font(n):
    return ImageFont.truetype(K.FB, n)


def titolo_img(testo):
    f = _font(40); testo = testo.upper()
    righe, cur = [], ""
    for w in testo.split():
        if _font(40).getlength((cur + " " + w).strip()) > 880 and cur: righe.append(cur); cur = w
        else: cur = (cur + " " + w).strip()
    righe.append(cur); righe = righe[:2]
    h = 36 + 54 * len(righe)
    im = Image.new("RGBA", (960, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, 959, h - 1), 26, fill=(20, 33, 61, 220))
    m = Image.new("L", (960, h), 0); dm = ImageDraw.Draw(m)
    for k, r in enumerate(righe):
        dm.text((480, 18 + 27 + 54 * k), r, font=f, fill=255, anchor="mm")
    g = K.gradiente(960, h, *K.GRAD["arancio"]).convert("RGBA"); g.putalpha(m)
    im.alpha_composite(g)
    return im


def sottotitolo_img(testo):
    f = _font(44); s = testo.upper()
    w = int(f.getlength(s)) + 30
    im = Image.new("RGBA", (w + 40, 90), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((20 + w // 2, 45), s, font=f, fill=K.BIANCO + (255,), anchor="mm", stroke_width=4, stroke_fill=(20, 33, 61, 255))
    return im


def etichetta_img(n, nome):
    f = _font(34); nome = nome.upper()[:22]
    w = int(f.getlength(nome)) + 120
    im = Image.new("RGBA", (w, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, 63), 16, fill=(20, 33, 61, 235))
    d.rounded_rectangle((0, 0, 70, 63), 16, fill=AR); d.text((35, 32), f"{n:02d}", font=f, fill=BI, anchor="mm")
    d.text((88, 32), nome, font=f, fill=BI, anchor="lm")
    return im


def render(video, parole, totale, broll, capitoli, evid, out_muto, tmp, avvisa=lambda *a: None, titolo=None, animazioni="sotto"):
    """broll: [{file(1080x1920), da, a, n?, titolo?}] -> nel riquadro; capitoli: [{titolo, file}] per il riepilogo."""
    rep = {"violazioni": [], "riepilogo": None}
    totale = float(totale)
    parole = [dict(w, t0=float(w["t0"]), t1=float(w["t1"])) for w in parole]
    brs = [dict(x, da=float(x["da"]), a=float(x["a"])) for x in broll]
    B = K.blocchi_da_parole(parole, evid)
    for i, b in enumerate(B):
        nxt = B[i + 1]["parole"][0]["a"] if i + 1 < len(B) else totale
        b["a"] = b["parole"][0]["a"]
        b["fine"] = min(max(min(b["parole"][-1]["b"] + 0.6, nxt - 0.1), b["parole"][-1]["a"] + 0.25), totale)
        b["colore"] = "arancio" if i % 2 == 0 else "blu"
        b["alline"] = "sx" if i % 2 == 0 else "dx"
        b["zona"] = ANIM if animazioni == "sotto" else (CARD[1] + 30, CARD[3] - 20)
        b["pos"] = "basso"; K.prepara(b)
    # icone a tema accanto alla parola grande (come lo stile n.1), una per tema, almeno 3,5 s tra due
    usati, ultima = set(), -9.0
    for b in B:
        b["icona"] = None
        big = next(p for p in b["parole"] if p["big"])
        tema, f = K.icona_per(big["w"])
        if not f or tema in usati or big["a"] - ultima < 3.5: continue
        xb = b["xy_big"][0] + 20; bw = b["big_img"].width - 40
        x = xb + bw + 20 if b["alline"] == "sx" else xb - 200
        if x < 60 or x + 180 > 960: continue
        ic = f().resize((180, 180))
        zc = b["zona"]
        b["icona"] = (ic, (x, zc[0] + (zc[1] - zc[0]) // 2 - 90), big["a"]); usati.add(tema); ultima = big["a"]
    # gancio = prima frase detta (fino al primo ? o .)
    if not titolo:
        frase = []
        for w in parole:
            frase.append(w["testo"])
            if re.search(r"[.?!]$", w["testo"]) or len(frase) >= 9: break
        titolo = " ".join(frase).rstrip(".")
    TIT = titolo_img(titolo)
    # sottotitoli: righe di max 4 parole, spezzate su punteggiatura/pause
    righe, cur = [], []
    for i, w in enumerate(parole):
        cur.append(w); nxt = parole[i + 1] if i + 1 < len(parole) else None
        if len(cur) >= 4 or re.search(r"[.?!,]$", w["testo"]) or not nxt or nxt["t0"] - w["t1"] > 0.3:
            righe.append({"a": cur[0]["t0"], "b": (nxt["t0"] if nxt and nxt["t0"] - cur[-1]["t1"] < 0.3 else cur[-1]["t1"] + 0.2),
                          "img": sottotitolo_img(" ".join(re.sub(r"[.,;:!]+$", "", x["testo"]) for x in cur))}); cur = []
    in_broll = lambda t: next((x for x in brs if x["da"] <= t < x["a"]), None)
    # riepilogo finale (come lo stile n.1)
    caps = [c for c in capitoli if c.get("file") and c.get("titolo")][:4]
    T_FIN = None
    if len(caps) >= 2:
        cta = next((b for b in B if b["a"] > totale - 8 and any(re.match(r"(salv|segu|scriv|comment)", p["w"]) for p in b["parole"])), None)
        T_FIN = (cta["a"] - 0.08) if cta else totale - 3.5
        rep["riepilogo"] = round(T_FIN, 2)
    # sfondo: la stessa inquadratura sfocata e scurita
    cap = cv2.VideoCapture(video)
    bcap = {x["file"]: cv2.VideoCapture(x["file"]) for x in brs}
    cw, ch = CARD[2] - CARD[0], CARD[3] - CARD[1]
    mask = Image.new("L", (cw, ch), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, cw - 1, ch - 1), 28, fill=255)
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out_muto], stdin=subprocess.PIPE)
    fin = None
    if T_FIN:
        import types
        fin = K._finale_factory(caps, T_FIN, tmp, parole) if hasattr(K, "_finale_factory") else None
    N = int(totale * FPS)
    ultimo_br = None
    for n in range(N):
        t = n / FPS
        ok, src = cap.read()
        if not ok: break
        if src.shape[1] != W: src = cv2.resize(src, (W, H))
        if fin and t >= T_FIN:
            frame = fin(t)
        else:
            sf = cv2.GaussianBlur(cv2.resize(src, (W // 8, H // 8)), (0, 0), 6)
            sf = (cv2.resize(sf, (W, H)) * 0.55).astype(np.uint8)
            frame = Image.fromarray(cv2.cvtColor(sf, cv2.COLOR_BGR2RGB)).convert("RGBA")
            per = cv2.resize(src, (int(W * SC), int(H * SC)), interpolation=cv2.INTER_AREA)
            pim = Image.fromarray(cv2.cvtColor(per, cv2.COLOR_BGR2RGB)).convert("RGBA")
            pm = Image.new("L", pim.size, 0); ImageDraw.Draw(pm).rounded_rectangle((0, 0, pim.width - 1, pim.height + 40), 36, fill=255)
            pim.putalpha(pm); frame.alpha_composite(pim, (PX, PY))
            frame.alpha_composite(TIT, (60, 90))
            br = in_broll(t)
            if br:
                ok2, bf = bcap[br["file"]].read()
                if ok2:
                    if bf.shape[1] != W: bf = cv2.resize(bf, (W, H))
                    y0 = (H - int(W * ch / cw)) // 2
                    crop = bf[y0:y0 + int(W * ch / cw), :]
                    cim = Image.fromarray(cv2.cvtColor(cv2.resize(crop, (cw, ch), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)).convert("RGBA")
                    e = (t - br["da"]) * FPS; q = 1 - (1 - min(1.0, e / 8)) ** 3
                    cim.putalpha(mask.point(lambda v: int(v * q)))
                    frame.alpha_composite(cim, (CARD[0], CARD[1] - int(40 * (1 - q))))
                    ImageDraw.Draw(frame).rounded_rectangle((CARD[0], CARD[1] - int(40 * (1 - q)), CARD[2], CARD[3] - int(40 * (1 - q))), 28, outline=AR, width=5)
                    if br.get("n") and br.get("titolo"):
                        frame.alpha_composite(etichetta_img(int(br["n"]), br["titolo"]), (CARD[0] + 20, CARD[3] - 84))
            # animazioni in basso: parola grande cinetica + icona a tema, sempre a tempo col parlato
            import math
            for b in (b for b in B if b["a"] <= t < b["fine"] and not (animazioni == "sopra" and br)):
                for img, t0, xy in ((b["small_img"], b["small_t"], b["xy_small"]), (b["big_img"], b["big_t"], b["xy_big"])):
                    if img is None: continue
                    im = K.anim(img, t, t0, b["fine"])
                    if im is not None:
                        frame.alpha_composite(im, (max(0, xy[0] - (im.width - img.width) // 2), max(0, xy[1] - (im.height - img.height) // 2)))
                if b.get("icona") and b["icona"][2] <= t:
                    ic, (ix, iy), t0 = b["icona"]
                    e, x = (t - t0) * FPS, (b["fine"] - t) * FPS
                    sc = 0.5 + 0.6 * (e / 6) if e < 6 else (1.1 - 0.1 * ((e - 6) / 4) if e < 10 else 1.0)
                    op = min(1.0, e / 4) * min(1.0, x / 4)
                    im = ic.resize((int(180 * sc), int(180 * sc))) if sc != 1 else ic
                    if op < 1: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * op)))
                    frame.alpha_composite(im, (int(ix - (im.width - 180) // 2), int(iy - (im.height - 180) // 2 + 5 * math.sin(2 * math.pi * 0.8 * (t - t0)))))
            sy, by = (SUB_Y, BAR_Y) if animazioni == "sotto" else (1400, 1452)
            r = next((r for r in righe if r["a"] <= t < r["b"]), None)
            if r: frame.alpha_composite(r["img"], ((W - r["img"].width) // 2, sy - 45))
            d = ImageDraw.Draw(frame)
            d.rounded_rectangle((240, by, 840, by + 8), 4, fill=(255, 248, 240, 70))
            d.rounded_rectangle((240, by, 240 + int(600 * min(1, t / totale)), by + 8), 4, fill=AR)
        ff.stdin.write(frame.convert("RGB").tobytes())
    ff.stdin.close(); ff.wait()
    return rep
