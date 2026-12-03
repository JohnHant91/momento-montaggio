# Reel drone · Modello A "Parole cinetiche" secondo il Regolamento v1.
import json, re, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import mediapipe as mp, math
from icone import ICONE
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision as V

W, H, FPS = 1080, 1920, 30
DUR = 55.9
FB = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
BIANCO = (255, 248, 240)
GRAD = {"arancio": ((255, 107, 26), (255, 176, 32)), "blu": ((47, 91, 255), (111, 160, 255))}
SAFE = (60, 180, 960, 1500)
ZONE = {"alto": (190, 560), "petto": (900, 1290), "basso": (1130, 1495)}

# ---------- parole (trascrizione) con apostrofi uniti
P = json.load(open("parole.json"))
T = []
for p in P:
    w = p["w"].strip()
    if w.startswith("'") and T:
        T[-1] = {"w": T[-1]["w"] + w, "a": T[-1]["a"], "b": p["b"]}
    else:
        T.append({"w": w, "a": p["a"], "b": p["b"]})
pulisci = lambda s: re.sub(r"[.,;:]+$", "", s).lower()

BLOCCHI = """il tuo *drone|fa video da *turista?|colpa di un solo *errore|e non è il *drone|voli in posti *bellissimi|ma quando riguardi le *riprese|sembrano *nervose|niente a che *vedere|con quelle dei *film|il *problema?|quasi tutti muovono gli *stick|a *scatti|partono di colpo *frenano|ruotano in *fretta|e *salgono|sempre più in *alto|sperando che *basti|perché non *funziona?|perché l'occhio sente ogni *strappo|al *cinema|la camera non corre *mai|il *ritmo|lo dà il *montaggio|non il *drone|e c'è una *cosa|che i *professionisti|scelgono prima ancora di *decollare|ecco le tre *mosse|*1|la *rivelazione|parti da un *dettaglio|e sali *piano|finché scopri tutto il *luogo|*2|la *zenitale|camera dritta verso il *basso|e una *spiaggia|diventa un *disegno|*3|l'ora *d'oro|vola dopo *l'alba|o prima del *tramonto|un comando alla *volta|lento e *costante|*salvalo per il prossimo volo|e se ti *serve|una ripresa *aerea|scrivimi in *direct""".split("|")

k = 0
blocchi = []
for spec in BLOCCHI:
    toks = spec.split()
    parole = []
    for tk in toks:
        big = tk.startswith("*"); tk = tk.lstrip("*")
        src = T[k]; k += 1
        assert pulisci(src["w"]).rstrip("?") == tk.rstrip("?"), (spec, src["w"], tk)
        parole.append({"w": tk, "a": src["a"], "b": src["b"], "big": big})
    blocchi.append(parole)
assert k == len(T), (k, len(T))

BROLL = [(5.08, 6.60, "W1.mp4"), (17.52, 19.70, "W2.mp4"), (35.06, 39.85, "W3.mp4"), (40.56, 45.20, "W4.mp4"), (45.90, 48.95, "W5.mp4")]
in_broll = lambda t: next((b for b in BROLL if b[0] <= t < b[1]), None)

# ---------- tempi dei blocchi
B = []
for i, par in enumerate(blocchi):
    a = par[0]["a"]
    nxt = blocchi[i + 1][0]["a"] if i + 1 < len(blocchi) else DUR
    fine = min(par[-1]["b"] + 0.6, nxt - 0.1)
    fine = max(fine, par[-1]["a"] + 0.25)
    B.append({"parole": par, "a": a, "fine": min(fine, DUR)})

# colori (alterna, CTA arancio), posizioni a rotazione, allineamento alternato
POS = ["petto", "alto", "basso"]
for i, b in enumerate(B):
    b["colore"] = "arancio" if i % 2 == 0 else "blu"
    b["pos"] = POS[i % 3]
    b["alline"] = "sx" if i % 2 == 0 else "dx"
    big = next(p["w"] for p in b["parole"] if p["big"])
    if big == "salvalo": b["colore"] = "arancio"
# niente 3 colori uguali di fila (dopo la forzatura del CTA)
for i in range(2, len(B)):
    if B[i]["colore"] == B[i-1]["colore"] == B[i-2]["colore"]:
        B[i-1]["colore"] = "blu" if B[i]["colore"] == "arancio" else "arancio"

# ---------- immagini dei testi
def gradiente(w, h, c1, c2):
    g = np.linspace(0, 1, w)[None, :, None]
    arr = (np.array(c1)[None, None, :] * (1 - g) + np.array(c2)[None, None, :] * g)
    arr = np.repeat(arr, h, axis=0).astype(np.uint8)
    return Image.fromarray(arr, "RGB")

def testo_img(s, size, colore=None):
    s = s.upper()
    f = ImageFont.truetype(FB, size)
    l, t, r, bt = f.getbbox(s)
    w, h = r - l + 24, bt - t + 24
    m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).text((12 - l, 12 - t), s, font=f, fill=255)
    if colore:
        im = gradiente(w, h, *GRAD[colore]).convert("RGBA")
        im.putalpha(m)
    else:
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((12 - l, 12 - t), s, font=f, fill=BIANCO + (255,), stroke_width=4, stroke_fill=(20, 33, 61, 255))
        m = im.getchannel("A")
    # ombra morbida per leggere sopra la maglietta chiara
    sh = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0))
    sm = Image.new("L", (w + 40, h + 40), 0); sm.paste(m, (20, 24))
    sh.putalpha(sm.filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * 0.7)))
    sh.alpha_composite(im, (20, 20))
    return sh

def prepara(b):
    big = next(p for p in b["parole"] if p["big"])
    piccole_prima = [p for p in b["parole"] if not p["big"] and p["a"] < big["a"]]
    piccole_dopo = [p for p in b["parole"] if not p["big"] and p["a"] > big["a"]]
    z0, z1 = b.get("zona") or ZONE[b["pos"]]
    hz = z1 - z0
    small = " ".join(p["w"] for p in piccole_prima + piccole_dopo)
    simg = None
    if small:
        fs = 66
        while True:
            simg = testo_img(small, fs)
            if simg.width - 40 <= 900 or fs <= 40: break
            fs -= 4
    sh = (simg.height - 40 - 15) if simg else 0
    size = 300
    while size > 60:
        bimg = testo_img(big["w"], size, b["colore"])
        if bimg.width - 40 <= 900 and (bimg.height - 40) + sh <= hz: break
        size -= 6
    b["big_img"], b["small_img"], b["big_t"] = bimg, simg, big["a"]
    b["small_t"] = (piccole_prima or piccole_dopo or [big])[0]["a"]
    b["small_sopra"] = bool(piccole_prima)
    # impaginazione dentro la zona
    bw, bh = bimg.width - 40, bimg.height - 40
    tot = bh + sh
    y0 = z0 + (hz - tot) // 2
    if b["small_sopra"]:
        ys, yb = y0, y0 + sh
    else:
        yb, ys = y0, y0 + bh - 15
    if b["alline"] == "sx":
        xb = 60; xs = 60
    else:
        xb = 960 - bw; xs = 960 - ((simg.width - 40) if simg else 0)
    b["xy_big"], b["xy_small"] = (xb - 20, yb - 20), (xs - 20, ys - 20)
    b["box"] = (min(xb, xs), min(yb, ys), max(xb + bw, xs + ((simg.width - 40) if simg else 0)), max(yb + bh, ys + sh))

# ---------- inquadrature (stacchi netti su inizio blocco, ogni 3-5 s)
cut_t, inq, last = [0.0], ["larga"], 0.0
for b in B[1:]:
    if b["a"] > 51.0: break  # dalla lista finale in poi resta la larga
    if b["a"] - last >= 3.0:
        cut_t.append(b["a"]); inq.append("stretta" if inq[-1] == "larga" else "larga"); last = b["a"]
def inquadra(fr, t):
    i = max(j for j, c in enumerate(cut_t) if c <= t)
    if inq[i] == "larga": return fr
    s = 1.3; cx, cy = 540, 560
    w2, h2 = int(W / s), int(H / s)
    x0 = int(min(max(cx - w2 / 2, 0), W - w2)); y0 = int(min(max(cy - h2 / 2, 0), H - h2))
    return cv2.resize(fr[y0:y0 + h2, x0:x0 + w2], (W, H), interpolation=cv2.INTER_LANCZOS4)

seg = V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(base_options=mpp.BaseOptions(model_asset_path="mod/selfie_segmenter.tflite"), output_confidence_masks=True))
fd = V.FaceDetector.create_from_options(V.FaceDetectorOptions(base_options=mpp.BaseOptions(model_asset_path="mod/face.tflite")))

def anim(img, t, t0, fine):
    if t < t0 or t >= fine: return None
    e = (t - t0) * FPS
    x = (fine - t) * FPS
    if e < 6:
        p = e / 6.0; p = 1 - (1 - p) ** 3
        blur, sc, op = 18 * (1 - p), 1.12 - 0.12 * p, p
    elif x < 4:
        q = x / 4.0
        blur, sc, op = 10 * (1 - q), 1.0, q
    else:
        return img, 1.0
    im = img
    if sc != 1.0:
        nw, nh = int(img.width * sc), int(img.height * sc)
        im = img.resize((nw, nh), Image.BICUBIC)
    if blur > 0.5: im = im.filter(ImageFilter.GaussianBlur(blur))
    if op < 1:
        a = im.getchannel("A").point(lambda v: int(v * op)); im = im.copy(); im.putalpha(a)
    return im, sc

cap0 = cv2.VideoCapture("avatar.mp4"); VOLTI = []
for n in range(int(DUR * FPS)):
    ok, src = cap0.read()
    if not ok: break
    t = n / FPS
    if in_broll(t): VOLTI.append(None); continue
    fr = inquadra(cv2.resize(src, (W, H)), t)
    d = fd.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))).detections
    VOLTI.append(None if not d else (d[0].bounding_box.origin_x - 40, d[0].bounding_box.origin_y - 40, d[0].bounding_box.origin_x + d[0].bounding_box.width + 40, d[0].bounding_box.origin_y + d[0].bounding_box.height + 40))
def tocca(bx, f): return f and not (bx[2] < f[0] or bx[0] > f[2] or bx[3] < f[1] or bx[1] > f[3])
def impagina(b, pos):
    b["pos"] = pos; prepara(b)
    if b.get("zona"): return True
    for n in range(int(b["a"] * FPS), min(int(b["fine"] * FPS) + 1, len(VOLTI))):
        if pos != "alto" and tocca(b["box"], VOLTI[n]): return False
    return True
T_LISTA = next(b["fine"] for b in B if any(p["big"] and p["w"] == "costante" for p in b["parole"]))
f0 = int(T_LISTA * FPS)
fondo_volto = int(np.percentile([v[3] for v in VOLTI[f0:] if v] or [860], 97))
LISTA_Y = 330; LISTA_H = 940
print("lista finale da", T_LISTA, "y", LISTA_Y, "-", LISTA_Y + LISTA_H)
for b in B:
    if b["a"] >= T_LISTA - 0.05: b["zona"] = (1290, 1495)
prec = None
for i, b in enumerate(B):
    su_ripresa = in_broll(b["a"]) is not None and in_broll(min(b["fine"], DUR) - 0.01) is not None
    cand = POS if su_ripresa else ["petto", "basso"]
    ordine = [cand[(i + j) % len(cand)] for j in range(len(cand))]
    ordine = [p for p in ordine if p != prec] + ([prec] if prec in ordine else [])
    if b.get("zona"): ordine = ["basso"]
    for p in ordine:
        if impagina(b, p): break
    else:
        impagina(b, "basso" if not su_ripresa else "alto")
    prec = b["pos"]
print("posizioni:", [b["pos"][0] for b in B])
# ---------- icone a tema sulla parola grande (prima volta che viene detta)
viste = {}
for b in B:
    big = next(p for p in b["parole"] if p["big"]); w = big["w"]
    rip = viste.get(w, 0); viste[w] = rip + 1
    f = ICONE.get((w, rip))
    b["icona"] = None
    if not f: continue
    ic = f(); n0, n1 = int(big["a"] * FPS), min(int(b["fine"] * FPS) + 1, len(VOLTI))
    xb, yb = b["xy_big"][0] + 20, b["xy_big"][1] + 20
    bw, bh = b["big_img"].width - 40, b["big_img"].height - 40
    cand = []
    if b["alline"] == "sx": cand.append((xb + bw + 24, yb + bh // 2 - 100))
    else: cand.append((xb - 224, yb + bh // 2 - 100))
    cand.append((b["box"][0] if b["alline"] == "sx" else b["box"][2] - 200, b["box"][1] - 224))
    cand.append((b["box"][0] if b["alline"] == "sx" else b["box"][2] - 200, b["box"][3] + 24))
    for x, y in cand:
        bx = (x, y, x + 200, y + 200)
        if bx[0] < 60 or bx[2] > 960 or bx[1] < 180 or bx[3] > 1500: continue
        if any(tocca(bx, VOLTI[n]) for n in range(n0, n1)): continue
        if b["fine"] > T_LISTA and tocca(bx, (60, LISTA_Y, 960, LISTA_Y + LISTA_H)): continue
        b["icona"] = (ic, (x - 20, y - 20), big["a"]); break
print("icone:", [(next(p["w"] for p in b["parole"] if p["big"]), round(b["a"],1)) for b in B if b.get("icona")])
# ---------- clip finale di riepilogo: scena a tutto schermo con le 3 mosse, ognuna con la sua ripresa
from icone import AR, BI
KCAP = [cv2.VideoCapture(f) for f in ("K1.mp4", "K2.mp4", "K3.mp4")]
NOMI = ["RIVELAZIONE", "ZENITALE", "L'ORA D'ORO"]
CARD_Y = [330, 650, 970]  # 900x300 ciascuna, x 90
def sfondo_finale():
    g = np.linspace(0, 1, H)[:, None, None]
    top, bot = np.array([20, 33, 61]), np.array([12, 20, 40])
    arr = (top * (1 - g) + bot * g).repeat(W, axis=1).astype(np.uint8)
    return Image.fromarray(arr, "RGB").convert("RGBA")
SFONDO = sfondo_finale()
ft = ImageFont.truetype(FB, 84); fl = ImageFont.truetype(FB, 44); fnum = ImageFont.truetype(FB, 40)
TITOLO = Image.new("RGBA", (900, 120), (0, 0, 0, 0)); dT = ImageDraw.Draw(TITOLO)
dT.text((0, 60), "LE ", font=ft, fill=BI, anchor="lm"); x3 = dT.textlength("LE ", font=ft)
dT.text((x3, 60), "3", font=ft, fill=AR, anchor="lm"); dT.text((x3 + dT.textlength("3", font=ft), 60), " MOSSE", font=ft, fill=BI, anchor="lm")
def scheda(k, fr):
    im = Image.fromarray(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)).convert("RGBA").resize((900, 300))
    m = Image.new("L", (900, 300), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 899, 299), 26, fill=255); im.putalpha(m)
    d = ImageDraw.Draw(im)
    w = d.textlength(NOMI[k], font=fl)
    d.rounded_rectangle((22, 214, 22 + 80 + w + 40, 278), 16, fill=(20, 33, 61, 235))
    d.rounded_rectangle((22, 214, 96, 278), 16, fill=AR); d.text((59, 246), f"0{k+1}", font=fnum, fill=BI, anchor="mm")
    d.text((116, 246), NOMI[k], font=fl, fill=BI, anchor="lm")
    d.rounded_rectangle((0, 0, 899, 299), 26, outline=AR, width=5)
    return im
def disegna_finale(t):
    fr = SFONDO.copy(); e = (t - T_LISTA) * FPS
    p = min(1.0, e / 6); p = 1 - (1 - p) ** 3
    tt = TITOLO.copy(); tt.putalpha(tt.getchannel("A").point(lambda v: int(v * p)))
    fr.alpha_composite(tt, (90, 190 + int(30 * (1 - p))))
    for k in range(3):
        ok, f = KCAP[k].read()
        q = min(1.0, max(0.0, (e - 4 - 5 * k) / 7)); q = 1 - (1 - q) ** 3
        if q <= 0 or not ok: continue
        sc = scheda(k, f)
        if q < 1: sc.putalpha(sc.getchannel("A").point(lambda v: int(v * q)))
        fr.alpha_composite(sc, (90, CARD_Y[k] + int(60 * (1 - q))))
    return fr
cap = cv2.VideoCapture("avatar.mp4")
caps = {f: cv2.VideoCapture(f) for _, _, f in BROLL}
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                       "-i", "avatar.mp4", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p",
                       "-c:a", "aac", "-b:a", "192k", "-t", str(DUR), "-movflags", "+faststart", "reel_drone_A.mp4"], stdin=subprocess.PIPE)
viol = []
N = int(DUR * FPS)
for n in range(N):
    t = n / FPS
    ok, src = cap.read()
    if not ok: break
    av = cv2.resize(src, (W, H), interpolation=cv2.INTER_LANCZOS4)
    br = in_broll(t)
    if br:
        ok2, bf = caps[br[2]].read()
        base = bf if ok2 else av
        persona = None
    else:
        base = inquadra(av, t)
        persona = base
    if t >= T_LISTA:
        frame = disegna_finale(t); persona = None
    else:
        frame = Image.fromarray(cv2.cvtColor(base, cv2.COLOR_BGR2RGB)).convert("RGBA")
    attivi = [b for b in B if b["a"] <= t < b["fine"]]
    serve_maschera = persona is not None and any(b["pos"] == "alto" for b in attivi)
    faccia = None
    if persona is not None and attivi:
        mi = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(persona, cv2.COLOR_BGR2RGB))
        d = fd.detect(mi).detections
        if d:
            bb = d[0].bounding_box; faccia = (bb.origin_x - 40, bb.origin_y - 40, bb.origin_x + bb.width + 40, bb.origin_y + bb.height + 40)
    strato = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for b in attivi:
        for img, t0, xy in ((b["small_img"], b["small_t"], b["xy_small"]), (b["big_img"], b["big_t"], b["xy_big"])):
            if img is None: continue
            r = anim(img, t, t0, b["fine"])
            if not r: continue
            im, sc = r
            x = xy[0] - (im.width - img.width) // 2; y = xy[1] - (im.height - img.height) // 2
            strato.alpha_composite(im, (max(0, x), max(0, y)))
        if b.get("icona"):
            ic, (ix, iy), t0 = b["icona"]
            if t0 <= t < b["fine"]:
                e = (t - t0) * FPS; x = (b["fine"] - t) * FPS
                sc = 0.5 + 0.6 * (e / 6) if e < 6 else (1.1 - 0.1 * ((e - 6) / 4) if e < 10 else 1.0)
                op = min(1.0, e / 4) * (min(1.0, x / 4))
                im = ic.resize((int(ic.width * sc), int(ic.height * sc)), Image.BICUBIC) if sc != 1.0 else ic
                if op < 1: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * op)))
                fy = int(6 * math.sin(2 * math.pi * 0.8 * (t - t0)))
                strato.alpha_composite(im, (ix - (im.width - ic.width) // 2, iy - (im.height - ic.height) // 2 + fy))
        bx = b["box"]
        if bx[0] < SAFE[0] - 1 or bx[1] < SAFE[1] - 1 or bx[2] > SAFE[2] + 1 or bx[3] > SAFE[3] + 1: viol.append((round(t, 2), "fuori zona", b["parole"][0]["w"]))
        if faccia and b["pos"] != "alto" and not (bx[2] < faccia[0] or bx[0] > faccia[2] or bx[3] < faccia[1] or bx[1] > faccia[3]):
            viol.append((round(t, 2), "sul volto", next(p["w"] for p in b["parole"] if p["big"])))
    frame.alpha_composite(strato)
    if serve_maschera:
        mi = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(persona, cv2.COLOR_BGR2RGB))
        m = seg.segment(mi).confidence_masks[0].numpy_view()[..., 0]
        m = cv2.GaussianBlur(m, (0, 0), 1.5)
        per = Image.fromarray(cv2.cvtColor(persona, cv2.COLOR_BGR2RGB)).convert("RGBA")
        per.putalpha(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)))
        # solo la parte alta (testa): sotto la zona alto la persona non copre niente di testo
        frame.alpha_composite(per)
    ff.stdin.write(frame.convert("RGB").tobytes())
ff.stdin.close(); ff.wait()
vs = sorted(set((v[1], v[2]) for v in viol))
print("violazioni:", vs)
print("stacchi:", list(zip([round(c, 2) for c in cut_t], inq)))
