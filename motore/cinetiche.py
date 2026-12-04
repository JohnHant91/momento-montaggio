"""STILE APPROVATO N.1 · "Parole cinetiche" (Johnny, 3 dic 2026: "uno stile di video è questo!").

Le parole dette diventano la grafica: riga piccola bianca + parola grande in sfumatura arancio/blu, TUTTO MAIUSCOLO, entrata
sfocata sulla parola, posizioni a rotazione fuori dal volto; riprese a tutto schermo dove il discorso mostra qualcosa
(le parole continuano sopra); icone a tema sulle parole chiave; stacchi netti larga/stretta; in chiusura una CLIP DI
RIEPILOGO a tutto schermo con una scheda (e la sua ripresa) per ogni consiglio. Regole e misure: regolamento REGOLE_REEL.
"""
import os, re, subprocess, math
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

from icone import icona_per, AR, BI
from iconetema import linea_per as linea_tema, badge
_linea_tema = linea_tema

W, H, FPS = 1080, 1920, 30
GANCIO_TESTO = None  # lo imposta formati.py: titolo del gancio a tutta pagina nei primi ~3 s (4 dic)
QUI = os.path.dirname(os.path.abspath(__file__))
FB = next((f for f in (os.path.join(QUI, "font", "Poppins-Bold.ttf"), "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf") if os.path.exists(f)), None)
BIANCO = (255, 248, 240)
GRAD = {"arancio": ((255, 107, 26), (255, 176, 32)), "blu": ((47, 91, 255), (111, 160, 255))}
SAFE = (60, 180, 960, 1500)
ZONE = {"alto": (190, 560), "petto": (900, 1290), "basso": (1130, 1495)}
VUOTE = set("il lo la i gli le un uno una di a da in con su per tra fra e o ma che non è ed ad al allo alla ai agli alle del dello della dei degli delle "
            "nel nello nella nei negli nelle sul sulla sui sugli sulle col mi ti si ci vi ne se poi più già anche come quando perché quasi tutti "
            "tutto ogni sono hai ha ho c'è l' d' dà fa".split())
DEBOLI = set("davvero subito già quasi sempre mai poco tanto tanta molto molti ancora proprio anche bene male così solo soltanto "
             "tutto tutti tutte fare fai fa essere sei vuole vuoi può puoi devi deve serve servono dipendono dipende sembra sembrano "
             "cosa cose modo volta volte questo questa quello quella questi queste quelli quelle ecco dove qui lì là adesso ora "
             "prima dopo invece magari tipo niente nulla qualcosa".split())
NUMERI = {"uno": "1", "due": "2", "tre": "3", "quattro": "4", "cinque": "5", "sei": "6", "sette": "7"}


def pulisci(s):
    return re.sub(r"[.,;:!]+$", "", s.strip()).lower()


# ------------------------------------------------------------------ rilevamento del volto (MediaPipe se c'è, altrimenti OpenCV)
class Volti:
    def __init__(self):
        self.f = None
        try:
            try:
                import mediapipe as mp
            except ImportError:
                import sys
                subprocess.run([sys.executable, "-m", "pip", "install", "-q", "mediapipe==0.10.14"], capture_output=True, timeout=600)
                import mediapipe as mp
            if hasattr(mp, "solutions"):
                d = mp.solutions.face_detection.FaceDetection(model_selection=0, min_detection_confidence=0.5)
                def f(img):
                    r = d.process(cv2.cvtColor(img, cv2.COLOR_BGR2RGB)).detections
                    if not r: return None
                    b = r[0].location_data.relative_bounding_box
                    return (b.xmin * W, b.ymin * H, (b.xmin + b.width) * W, (b.ymin + b.height) * H)
                self.f = f
            else:
                from mediapipe.tasks import python as mpp
                from mediapipe.tasks.python import vision as V
                mod = os.environ.get("MP_FACE_MODEL") or os.path.join(QUI, "modelli", "face.tflite")
                if os.path.exists(mod):
                    d = V.FaceDetector.create_from_options(V.FaceDetectorOptions(base_options=mpp.BaseOptions(model_asset_path=mod)))
                    def f(img):
                        r = d.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(img, cv2.COLOR_BGR2RGB))).detections
                        if not r: return None
                        b = r[0].bounding_box
                        return (b.origin_x, b.origin_y, b.origin_x + b.width, b.origin_y + b.height)
                    self.f = f
        except Exception:
            self.f = None
        cc = None
        if self.f is None and hasattr(cv2, "CascadeClassifier") and hasattr(cv2, "data"):
            try:
                cc = cv2.CascadeClassifier(os.path.join(cv2.data.haarcascades, "haarcascade_frontalface_default.xml"))
            except Exception:
                cc = None
        if self.f is None and cc is not None and not cc.empty():
            def f(img):
                g = cv2.cvtColor(cv2.resize(img, (W // 3, H // 3)), cv2.COLOR_BGR2GRAY)
                r = cc.detectMultiScale(g, 1.15, 5, minSize=(60, 60))
                if len(r) == 0: return None
                x, y, w, h = max(r, key=lambda q: q[2] * q[3])
                return (x * 3, y * 3, (x + w) * 3, (y + h) * 3)
            self.f = f
        if self.f is None:  # nessun rilevatore: zona del volto prudente (primo piano dell'avatar), le scritte restano sotto
            self.f = lambda img: (300, 120, 780, 880)

    def __call__(self, img):
        b = self.f(img)
        return None if b is None else (b[0] - 40, b[1] - 40, b[2] + 40, b[3] + 40)


def tocca(bx, f):
    return bool(f) and not (bx[2] < f[0] or bx[0] > f[2] or bx[3] < f[1] or bx[1] > f[3])


# ------------------------------------------------------------------ blocchi di parole
def blocchi_da_parole(parole, evid):
    """2-5 parole per blocco, spezzate sulla punteggiatura o sulle pause oltre 0,15 s; i numeri dei passaggi da soli.
    La parola grande: quella evidenziata dal Regista se c'è, altrimenti la parola piena più lunga (mai articoli ecc.)."""
    def e_numero(w):
        p = pulisci(w["testo"])
        return bool(re.fullmatch(r"\d+", p)) and w["testo"].strip().endswith(".")
    out, cur = [], []
    for i, w in enumerate(parole):
        if e_numero(w):
            if cur: out.append(cur); cur = []
            out.append([w]); continue
        cur.append(w)
        nxt = parole[i + 1] if i + 1 < len(parole) else None
        fine = (re.search(r"[.?!,;:]$", w["testo"].strip()) or (nxt and nxt["t0"] - w["t1"] > 0.15) or len(cur) >= 5 or nxt is None)
        if fine and (len(cur) >= 2 or re.search(r"[.?!]$", w["testo"].strip()) or nxt is None or pulisci(w["testo"]) not in VUOTE):
            out.append(cur); cur = []
    if cur: out.append(cur)
    B = []
    coda = list(out)
    while coda:
        par = coda.pop(0)
        cand = [w for w in par if pulisci(w["testo"]).strip("?") not in VUOTE]
        ev = [w for w in par if pulisci(w["testo"]).strip("?") in evid]
        cta = [w for w in par if re.match(r"(salv|segu|scriv|comment|condivid)", pulisci(w["testo"]))]
        piene = [w for w in cand if len(re.sub(r"[^a-zàèéìòù]", "", pulisci(w["testo"]))) >= 3]
        forti = [w for w in piene if pulisci(w["testo"]).strip("?!") not in DEBOLI]
        piene = forti or piene  # 4 dic: "DAVVERO", "SUBITO", "GIÀ" non sono parole da mettere giganti
        # la parola grande: evidenziata dal Regista > invito (salvalo, seguimi...) > l'ULTIMA parola piena del blocco
        # (in italiano la parola che conta chiude la frase, e cosi la riga piccola si legge prima, nell'ordine giusto)
        lunghe = [w for w in piene if len(re.sub(r"[^a-zàèéìòù]", "", pulisci(w["testo"]))) >= 5]
        ultima_piena = [par[-1]] if piene and par[-1] is piene[-1] else []  # la parola che chiude la frase vince
        # 4 dic: dopo evidenziate e inviti, la parola che ha un'icona a tema (drone, obiettivo, batteria...) batte le parole vuote ("VUOLE", "SEMPRE")
        a_tema = [w for w in piene if _linea_tema(pulisci(w["testo"]).strip("?!"))]
        big = (ev or cta or a_tema[-1:] or ultima_piena or lunghe[-1:] or piene[-1:] or cand[-1:] or par[-1:])[-1]
        if len(par) == 1 and e_numero(par[0]):
            big = par[0]
        # la parola grande chiude sempre il blocco: se sta in mezzo, il blocco si spezza dopo di lei
        # (4 dic 2026: "PERCHÉ LE TUE DI / FOTO" si leggeva nell'ordine sbagliato)
        k_big = par.index(big)
        if k_big < len(par) - 1:
            resto = par[k_big + 1:]; par = par[:k_big + 1]
            if coda and len(resto) + len(coda[0]) <= 6 and coda[0] and not e_numero(coda[0][0]) and not re.search(r"[.?!]$", resto[-1]["testo"].strip()):
                coda[0] = resto + coda[0]  # le parole rimaste si attaccano al blocco dopo, mai da sole
            else:
                coda.insert(0, resto)
        B.append({"parole": [{"w": pulisci(w["testo"]) if w is not big else re.sub(r"[.,;:!]+$", "", w["testo"].strip()).lower(),
                              "a": w["t0"], "b": w["t1"], "big": w is big} for w in par]})
    return B


def gradiente(w, h, c1, c2):
    g = np.linspace(0, 1, w)[None, :, None]
    arr = (np.array(c1)[None, None, :] * (1 - g) + np.array(c2)[None, None, :] * g)
    return Image.fromarray(np.repeat(arr, h, axis=0).astype(np.uint8), "RGB")


def testo_img(s, size, colore=None):
    s = s.upper()
    f = ImageFont.truetype(FB, size)
    l, t, r, bt = f.getbbox(s)
    w, h = r - l + 24, bt - t + 24
    if colore:
        m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).text((12 - l, 12 - t), s, font=f, fill=255)
        im = gradiente(w, h, *GRAD[colore]).convert("RGBA"); im.putalpha(m)
        # contorno blu notte sotto la parola colorata: sulla maglia chiara si leggeva poco (revisore, 4 dic 2026)
        bordo = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(bordo).text((12 - l, 12 - t), s, font=f, fill=(20, 33, 61, 255), stroke_width=max(3, size // 28), stroke_fill=(20, 33, 61, 255))
        bordo.alpha_composite(im); im = bordo; m = im.getchannel("A")
    else:
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((12 - l, 12 - t), s, font=f, fill=BIANCO + (255,), stroke_width=4, stroke_fill=(20, 33, 61, 255))
        m = im.getchannel("A")
    sh = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0))
    sm = Image.new("L", (w + 40, h + 40), 0); sm.paste(m, (20, 24))
    sh.putalpha(sm.filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * 0.7)))
    sh.alpha_composite(im, (20, 20))
    return sh


def prepara(b):
    big = next(p for p in b["parole"] if p["big"])
    prima = [p for p in b["parole"] if not p["big"] and p["a"] < big["a"]]
    dopo = [p for p in b["parole"] if not p["big"] and p["a"] > big["a"]]
    z0, z1 = b.get("zona") or ZONE[b["pos"]]; hz = z1 - z0
    small = " ".join(p["w"] for p in prima + dopo)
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
    b["small_t"] = (prima or dopo or [big])[0]["a"]
    b["big_t"] = b["small_t"]  # 4 dic: il blocco entra intero (riga piccola + parola grande): mai una riga piccola da sola
    bw, bh = bimg.width - 40, bimg.height - 40
    y0 = z0 + (hz - (bh + sh)) // 2
    yb, ys = (y0 + sh, y0) if prima else (y0, y0 + bh - 15)
    sw = (simg.width - 40) if simg else 0
    if b["alline"] == "sx": xb = xs = 60
    else: xb, xs = 960 - bw, 960 - sw
    b["xy_big"], b["xy_small"] = (xb - 20, yb - 20), (xs - 20, ys - 20)
    b["box"] = (min(xb, xs), min(yb, ys), max(xb + bw, xs + sw), max(yb + bh, ys + sh))


def anim(img, t, t0, fine):
    if t < t0 or t >= fine: return None
    e, x = (t - t0) * FPS, (fine - t) * FPS
    if e < 4:  # entrata netta e piena (il revisore segnava parole semitrasparenti); uscita a taglio, senza dissolvenza
        p = 1 - (1 - e / 4.0) ** 3; blur, sc, op = 8 * (1 - p), 1.12 - 0.12 * p, min(1.0, 0.35 + p)
    else:
        return img
    im = img.resize((int(img.width * sc), int(img.height * sc)), Image.BICUBIC) if sc != 1.0 else img
    if blur > 0.5: im = im.filter(ImageFilter.GaussianBlur(float(blur)))
    if op < 1:
        im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * op)))
    return im


# ------------------------------------------------------------------ render
def render(*a, **k):
    import traceback
    try:
        return _render(*a, **k)
    except Exception as e:
        tb = traceback.extract_tb(e.__traceback__)
        dove = "; ".join(f"riga {f.lineno} {f.line}" for f in tb[-3:])
        raise RuntimeError(f"parole cinetiche: {e} [{dove}]"[:600])


def _render(video, parole, totale, broll, capitoli, evid, out_muto, tmp, avvisa=lambda *a: None):
    """video: parlato 1080x1920; parole: [{testo,t0,t1}]; broll: [{file(1080x1920), da, a}]; capitoli: [{titolo, file}] per la
    clip di riepilogo. Scrive out_muto (senza audio) e torna il resoconto dei controlli."""
    rep = {"violazioni": [], "icone": [], "riepilogo": None}
    # i tempi di Whisper arrivano come numpy.float32: con Pillow (GaussianBlur) e i confronti danno "truth value of an array"
    totale = float(totale)
    parole = sorted([dict(w, t0=float(w["t0"]), t1=float(w["t1"])) for w in parole], key=lambda w: w["t0"])  # mai parole fuori ordine
    broll = [dict(x, da=float(x["da"]), a=float(x["a"])) for x in broll]
    B = blocchi_da_parole(parole, evid)
    # GANCIO: nei primi ~3 s il titolo grande (2 righe maiuscole, parola chiave arancio) al posto delle prime parole piccole
    GI, T_G = None, 0.0
    if GANCIO_TESTO:
        import finestre as _F
        GI = _F.gancio_img(_F.titolo_corto(GANCIO_TESTO), 112)  # grande: il revisore lo voleva più grosso nel cinetico
        fine_g = next((w["t1"] for w in parole if re.search(r"[.?!]$", w["testo"].strip())), 2.6)
        T_G = min(3.6, max(3.0, float(fine_g) + 0.3))
        # sotto il titolo niente blocchi; un blocco che finisce dopo il titolo resta e parte quando il titolo esce (niente buco)
        B = [b for b in B if b["parole"][-1]["b"] > T_G + 0.3] or B
        if B and 0 < B[0]["parole"][0]["a"] - T_G < 1.2: T_G = B[0]["parole"][0]["a"]
        avvisa("vfx", f"titolo del gancio: \"{GANCIO_TESTO.upper()}\" per {T_G:.1f} s")
    for i, b in enumerate(B):
        nxt = B[i + 1]["parole"][0]["a"] if i + 1 < len(B) else totale
        b["a"] = b["parole"][0]["a"]
        # il blocco resta fino al prossimo (niente schermo vuoto tra due frasi, il revisore segnava i buchi), mai due blocchi insieme
        b["fine"] = min(totale, nxt) if i + 1 < len(B) and nxt - b["parole"][-1]["b"] <= 2.5 else min(totale, b["parole"][-1]["b"] + 1.2, nxt - 1.0 / FPS if i + 1 < len(B) else totale)
        b["colore"] = "arancio" if (i % 2 == 0 or any(p["big"] and re.match(r"(salv|segu|scriv|comment)", p["w"]) for p in b["parole"])) else "blu"
        b["alline"] = "sx" if i % 2 == 0 else "dx"
        if GI is not None and b["a"] < T_G: b["a"] = T_G
    brs = [dict(x) for x in broll]
    in_broll = lambda t: next((x for x in brs if x["da"] <= t < x["a"]), None)

    # clip di riepilogo: parte sull'invito finale (salva/segui/scrivimi/commenta) negli ultimi 8 s, se ci sono >= 2 capitoli con ripresa
    caps = [c for c in capitoli if c.get("file") and c.get("titolo")][:4]
    T_FIN = None
    if len(caps) >= 2:
        cta = next((b for b in B if b["a"] > totale - 8 and any(re.match(r"(salv|segu|scriv|comment|condivid)", p["w"]) for p in b["parole"])), None)
        T_FIN = (cta["a"] - 0.08) if cta else max(totale - 3.5, 0)
        testo = " ".join(w["testo"] for w in parole).lower()
        m = re.search(r"\b(?:le|i|gli)\s+(due|tre|quattro|cinque|\d)\s+([a-zàèéìòù']+)", testo)
        titolo = f"LE {NUMERI.get(m.group(1), m.group(1))} {m.group(2).upper()}" if m else None
        rep["riepilogo"] = {"da": round(T_FIN, 2), "titolo": titolo, "voci": [c["titolo"] for c in caps]}
        for b in B:
            if b["a"] >= T_FIN - 0.05: b["zona"] = (1290, 1495)
        brs = [x for x in brs if x["da"] < T_FIN]
        for x in brs: x["a"] = min(x["a"], T_FIN)

    # inquadrature: stacchi netti larga/stretta sull'inizio di un blocco, ogni >= 3 s (dal riepilogo in poi niente stacchi)
    cut_t, inq, last = [0.0], ["larga"], 0.0
    for b in B[1:]:
        if T_FIN and b["a"] >= T_FIN: break
        if b["a"] - last >= 3.0:
            cut_t.append(b["a"]); inq.append("stretta" if inq[-1] == "larga" else "larga"); last = b["a"]
    rep["stacchi"] = [round(x, 1) for x in cut_t[1:]]
    volti = Volti()
    # primo passaggio: volto per fotogramma (inquadratura larga) -> centro per la stretta
    cap0 = cv2.VideoCapture(video); N = int(totale * FPS); V0 = []
    for n in range(N):
        ok, fr = cap0.read()
        if not ok: break
        if fr.shape[1] != W: fr = cv2.resize(fr, (W, H))
        V0.append(volti(fr) if n % 10 == 0 else None)
    cap0.release()
    centri = [((v[0] + v[2]) / 2, (v[1] + v[3]) / 2) for v in V0 if v]
    cx, cy = (float(np.median([c[0] for c in centri])), float(np.median([c[1] for c in centri]))) if centri else (540, 600)

    def inquadra(fr, t):
        i = max(j for j, c in enumerate(cut_t) if c <= t)
        if inq[i] == "larga": return fr
        s = 1.3; w2, h2 = int(W / s), int(H / s)
        x0 = int(min(max(cx - w2 / 2, 0), W - w2)); y0 = int(min(max(cy - h2 / 2 + 60, 0), H - h2))
        return cv2.resize(fr[y0:y0 + h2, x0:x0 + w2], (W, H), interpolation=cv2.INTER_LANCZOS4)

    # volto per fotogramma nell'inquadratura che va in onda (per impaginare e controllare)
    cap0 = cv2.VideoCapture(video); VOLTI = []
    for n in range(N):
        ok, fr = cap0.read()
        if not ok: break
        t = n / FPS
        if fr.shape[1] != W: fr = cv2.resize(fr, (W, H))
        if in_broll(t) or (T_FIN and t >= T_FIN): VOLTI.append(None)
        elif n % 3 and VOLTI and VOLTI[-1] is not None and max(c for c in cut_t if c <= t) <= t - 1 / FPS: VOLTI.append(VOLTI[-1])  # veloce: 1 rilevamento ogni 3 fotogrammi
        else: VOLTI.append(volti(inquadra(fr, t)))
    cap0.release()
    while len(VOLTI) < N: VOLTI.append(None)

    def impagina(b, pos):
        b["pos"] = pos; prepara(b)
        if b.get("zona"): return True
        return not any(pos != "alto" and tocca(b["box"], VOLTI[n]) for n in range(int(b["a"] * FPS), min(int(b["fine"] * FPS) + 1, N)))
    POS, prec = ["petto", "alto", "basso"], None
    for i, b in enumerate(B):
        su_ripresa = in_broll(b["a"]) is not None and in_broll(min(b["fine"], totale) - 0.01) is not None
        cand = POS if su_ripresa else ["petto", "basso"]
        ordine = [cand[(i + j) % len(cand)] for j in range(len(cand))]
        ordine = [p for p in ordine if p != prec] + ([prec] if prec in ordine else [])
        if b.get("zona"): ordine = ["basso"]
        for p in ordine:
            if impagina(b, p): break
        else:
            impagina(b, "alto" if su_ripresa else "basso")
        prec = b["pos"]

    # icone a tema: sulla parola grande, ogni tema una volta, almeno 3,5 s tra due icone
    usati, ultima = set(), -9.0
    for b in B:
        b["icona"] = None
        big = next(p for p in b["parole"] if p["big"])
        tema = linea_tema(big["w"])  # icona a linea specifica per la parola (4 dic: varie e in tema)
        f = (lambda n=tema: badge(n)) if tema else None
        if not f: tema, f = icona_per(big["w"])
        if not f or tema in usati or big["a"] - ultima < 3.5: continue
        ic = f(); n0, n1 = int(big["a"] * FPS), min(int(b["fine"] * FPS) + 1, N)
        xb, yb = b["xy_big"][0] + 20, b["xy_big"][1] + 20
        bw, bh = b["big_img"].width - 40, b["big_img"].height - 40
        cand = [(xb + bw + 24, yb + bh // 2 - 100) if b["alline"] == "sx" else (xb - 224, yb + bh // 2 - 100),
                (b["box"][0] if b["alline"] == "sx" else b["box"][2] - 200, b["box"][1] - 224),
                (b["box"][0] if b["alline"] == "sx" else b["box"][2] - 200, b["box"][3] + 24)]
        for x, y in cand:
            bx = (x, y, x + 200, y + 200)
            if bx[0] < 60 or bx[2] > 960 or bx[1] < 180 or bx[3] > 1500: continue
            if any(tocca(bx, VOLTI[n]) for n in range(n0, n1)): continue
            if any(o is not b and o["a"] < b["fine"] and o["fine"] > big["a"] and tocca(bx, o["box"]) for o in B): continue
            if T_FIN and b["fine"] > T_FIN: continue
            b["icona"] = (ic, (x - 20, y - 20), big["a"]); usati.add(tema); ultima = big["a"]
            rep["icone"].append((big["w"], round(big["a"], 1))); break

    # clip di riepilogo
    if T_FIN:
        kfile = []
        for k, c in enumerate(caps):
            o = os.path.join(tmp, f"riep_{k}.mp4")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", c["file"], "-an", "-vf", "crop=1080:360:0:780,scale=900:300,fps=30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", o], check=False)
            kfile.append(cv2.VideoCapture(o))
        g = np.linspace(0, 1, H)[:, None, None]
        SF = Image.fromarray((np.array([20, 33, 61]) * (1 - g) + np.array([12, 20, 40]) * g).repeat(W, axis=1).astype(np.uint8), "RGB").convert("RGBA")
        ft, fl, fn = ImageFont.truetype(FB, 84), ImageFont.truetype(FB, 44), ImageFont.truetype(FB, 40)
        TIT = None
        if rep["riepilogo"]["titolo"]:
            TIT = Image.new("RGBA", (900, 120), (0, 0, 0, 0)); d = ImageDraw.Draw(TIT); x = 0
            for pz in re.split(r"(\d)", rep["riepilogo"]["titolo"]):
                if not pz: continue
                d.text((x, 60), pz, font=ft, fill=AR if pz.isdigit() else BI, anchor="lm"); x += d.textlength(pz, font=ft)
        n_caps = len(caps); ch_ = 300 if n_caps <= 3 else 230; gap = 20
        top = 330 if TIT else 240
        CY = [top + k * (ch_ + gap) for k in range(n_caps)]

        def scheda(k, fr):
            im = Image.fromarray(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)).convert("RGBA").resize((900, ch_))
            m = Image.new("L", (900, ch_), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 899, ch_ - 1), 26, fill=255); im.putalpha(m)
            d = ImageDraw.Draw(im); nome = str(caps[k]["titolo"]).upper()[:24]; w = d.textlength(nome, font=fl)
            d.rounded_rectangle((22, ch_ - 86, 22 + 80 + w + 40, ch_ - 22), 16, fill=(20, 33, 61, 235))
            d.rounded_rectangle((22, ch_ - 86, 96, ch_ - 22), 16, fill=AR); d.text((59, ch_ - 54), f"0{k + 1}", font=fn, fill=BI, anchor="mm")
            d.text((116, ch_ - 54), nome, font=fl, fill=BI, anchor="lm")
            d.rounded_rectangle((0, 0, 899, ch_ - 1), 26, outline=AR, width=5)
            return im

        def finale(t):
            fr = SF.copy(); e = (t - T_FIN) * FPS
            p = 1 - (1 - min(1.0, e / 6)) ** 3
            if TIT:
                tt = TIT.copy(); tt.putalpha(tt.getchannel("A").point(lambda v: int(v * p))); fr.alpha_composite(tt, (90, 190 + int(30 * (1 - p))))
            for k in range(n_caps):
                ok, f = kfile[k].read()
                if not ok:
                    kfile[k].set(cv2.CAP_PROP_POS_FRAMES, 0); ok, f = kfile[k].read()
                q = 1 - (1 - min(1.0, max(0.0, (e - 4 - 5 * k) / 7))) ** 3
                if q <= 0 or not ok: continue
                sc = scheda(k, f)
                if q < 1: sc.putalpha(sc.getchannel("A").point(lambda v: int(v * q)))
                fr.alpha_composite(sc, (90, CY[k] + int(60 * (1 - q))))
            return fr

    # composizione fotogramma per fotogramma
    cap = cv2.VideoCapture(video)
    bcap = {x["file"]: cv2.VideoCapture(x["file"]) for x in brs}
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out_muto], stdin=subprocess.PIPE)
    avvisa("vfx", f"parole cinetiche: {len(B)} blocchi, {len(brs)} riprese, {len(rep['icone'])} icone" + (", clip di riepilogo" if T_FIN else ""))
    for n in range(N):
        t = n / FPS
        ok, src = cap.read()
        if not ok: break
        if src.shape[1] != W: src = cv2.resize(src, (W, H), interpolation=cv2.INTER_LANCZOS4)
        if T_FIN and t >= T_FIN:
            frame = finale(t)
        else:
            br = in_broll(t)
            base = src
            if br:
                ok2, bf = bcap[br["file"]].read()
                if ok2: base = bf if bf.shape[1] == W else cv2.resize(bf, (W, H))
            else:
                base = inquadra(src, t)
            frame = Image.fromarray(cv2.cvtColor(base, cv2.COLOR_BGR2RGB)).convert("RGBA")
        strato = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        if GI is not None and t < T_G:
            q = 1 - (1 - min(1.0, t * FPS / 5)) ** 3; s_ = 0.86 + 0.14 * q
            gi = GI.resize((int(GI.width * s_), int(GI.height * s_)))
            if q < 1: gi.putalpha(gi.getchannel("A").point(lambda v: int(v * (0.35 + 0.65 * q))))
            gy = int(min(1250, max(900, cy + 430)))  # sul petto, sotto il mento
            strato.alpha_composite(gi, ((W - gi.width) // 2, gy - gi.height // 2))
        for b in (b for b in B if b["a"] <= t < b["fine"]):
            for img, t0, xy in ((b["small_img"], b["small_t"], b["xy_small"]), (b["big_img"], b["big_t"], b["xy_big"])):
                if img is None: continue
                im = anim(img, t, t0, b["fine"])
                if im is None: continue
                strato.alpha_composite(im, (max(0, xy[0] - (im.width - img.width) // 2), max(0, xy[1] - (im.height - img.height) // 2)))
            if b.get("icona"):
                ic, (ix, iy), t0 = b["icona"]
                if t0 <= t < b["fine"]:
                    e, x = (t - t0) * FPS, (b["fine"] - t) * FPS
                    sc = 0.5 + 0.6 * (e / 6) if e < 6 else (1.1 - 0.1 * ((e - 6) / 4) if e < 10 else 1.0)
                    op = min(1.0, 0.35 + e / 3)
                    im = ic.resize((int(ic.width * sc), int(ic.height * sc)), Image.BICUBIC) if sc != 1.0 else ic
                    if op < 1: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * op)))
                    strato.alpha_composite(im, (int(ix - (im.width - ic.width) // 2), int(iy - (im.height - ic.height) // 2 + int(6 * math.sin(2 * math.pi * 0.8 * (t - t0))))))
            bx = b["box"]
            if bx[0] < SAFE[0] - 1 or bx[1] < SAFE[1] - 1 or bx[2] > SAFE[2] + 1 or bx[3] > SAFE[3] + 1:
                rep["violazioni"].append(f"{t:.1f}s fuori zona sicura")
            if n < len(VOLTI) and b["pos"] != "alto" and tocca(bx, VOLTI[n]):
                rep["violazioni"].append(f"{t:.1f}s testo sul volto")
        frame.alpha_composite(strato)
        ff.stdin.write(frame.convert("RGB").tobytes())
    ff.stdin.close(); ff.wait()
    rep["violazioni"] = sorted(set(rep["violazioni"]))[:12]
    rep["blocchi"] = len(B)
    return rep


def _finale_factory(caps, T_FIN, tmp, parole):
    """Clip di riepilogo riusabile dagli altri stili: torna finale(t) -> fotogramma PIL."""
    kfile = []
    for k, c in enumerate(caps):
        o = os.path.join(tmp, f"riepF_{k}.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", c["file"], "-an", "-vf", "crop=1080:360:0:780,scale=900:300,fps=30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", o], check=False)
        kfile.append(cv2.VideoCapture(o))
    g = np.linspace(0, 1, H)[:, None, None]
    SF = Image.fromarray((np.array([20, 33, 61]) * (1 - g) + np.array([12, 20, 40]) * g).repeat(W, axis=1).astype(np.uint8), "RGB").convert("RGBA")
    ft, fl, fn = ImageFont.truetype(FB, 84), ImageFont.truetype(FB, 44), ImageFont.truetype(FB, 40)
    testo = " ".join(w["testo"] for w in parole).lower()
    m = re.search(r"\b(?:le|i|gli)\s+(due|tre|quattro|cinque|\d)\s+([a-zàèéìòù']+)", testo)
    titolo = f"LE {NUMERI.get(m.group(1), m.group(1))} {m.group(2).upper()}" if m else None
    TIT = None
    if titolo:
        TIT = Image.new("RGBA", (900, 120), (0, 0, 0, 0)); d = ImageDraw.Draw(TIT); x = 0
        for pz in re.split(r"(\d)", titolo):
            if not pz: continue
            d.text((x, 60), pz, font=ft, fill=AR if pz.isdigit() else BI, anchor="lm"); x += d.textlength(pz, font=ft)
    n_caps = len(caps); ch_ = 300 if n_caps <= 3 else 230
    CY = [(330 if TIT else 240) + k * (ch_ + 20) for k in range(n_caps)]

    def scheda(k, fr):
        im = Image.fromarray(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)).convert("RGBA").resize((900, ch_))
        mm = Image.new("L", (900, ch_), 0); ImageDraw.Draw(mm).rounded_rectangle((0, 0, 899, ch_ - 1), 26, fill=255); im.putalpha(mm)
        d = ImageDraw.Draw(im); nome = str(caps[k]["titolo"]).upper()[:24]; w = d.textlength(nome, font=fl)
        d.rounded_rectangle((22, ch_ - 86, 22 + 80 + w + 40, ch_ - 22), 16, fill=(20, 33, 61, 235))
        d.rounded_rectangle((22, ch_ - 86, 96, ch_ - 22), 16, fill=AR); d.text((59, ch_ - 54), f"0{k + 1}", font=fn, fill=BI, anchor="mm")
        d.text((116, ch_ - 54), nome, font=fl, fill=BI, anchor="lm")
        d.rounded_rectangle((0, 0, 899, ch_ - 1), 26, outline=AR, width=5)
        return im

    def finale(t):
        fr = SF.copy(); e = (t - T_FIN) * FPS
        p = 1 - (1 - min(1.0, e / 6)) ** 3
        if TIT:
            tt = TIT.copy(); tt.putalpha(tt.getchannel("A").point(lambda v: int(v * p))); fr.alpha_composite(tt, (90, 190 + int(30 * (1 - p))))
        for k in range(n_caps):
            ok, f = kfile[k].read()
            if not ok:
                kfile[k].set(cv2.CAP_PROP_POS_FRAMES, 0); ok, f = kfile[k].read()
            q = 1 - (1 - min(1.0, max(0.0, (e - 4 - 5 * k) / 7))) ** 3
            if q <= 0 or not ok: continue
            sc = scheda(k, f)
            if q < 1: sc.putalpha(sc.getchannel("A").point(lambda v: int(v * q)))
            fr.alpha_composite(sc, (90, CY[k] + int(60 * (1 - q))))
        return fr
    return finale
