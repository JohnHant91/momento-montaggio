"""STILE N.2 · "Racconto con le icone" (rif. Dfm7yvkKUNO, DfcJIAlo1Hu, DgSso8CThGm): sopra la testa le cose che Johnny dice
diventano icone in riquadri di vetro che compaiono parola per parola (con le frecce quando sono una catena: parte -> frena
-> ruota), i numeri quando elenca, le riprese quando si possono mostrare; sotto i sottotitoli bianchi con la barra di
avanzamento; in chiusura la clip di riepilogo dello stile n.1."""
import math, re, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
import cinetiche as K
import os
from icone import AR, BI, drone
from PIL import Image as _I

# ICONE 3D (Microsoft Fluent Emoji 3D, licenza MIT: icone3d/LICENSE_fluentui_emoji_MIT.txt). Il drone non esiste nel set: e' disegnato.
_D3 = os.path.join(os.path.dirname(os.path.abspath(__file__)), "icone3d")
SCENE3D = [
    (("drone", "voli", "volo", "vola"), "DRONE"), (("decoll",), "airplane_departure"), (("turist",), "camera_with_flash"),
    (("foto", "fotocam", "scatto"), "camera"), (("video", "riprese", "ripresa", "reel"), "movie_camera"), (("film", "cinema"), "clapper_board"),
    (("errore", "sbagli"), "cross_mark"), (("problema", "attenzione"), "warning"), (("nervos", "scatt", "strapp", "fretta"), "high_voltage"),
    (("stick", "comand", "radiocom"), "joystick"), (("partono", "parti", "corre"), "rocket"), (("frenano", "fren", "ferm"), "stop_sign"),
    (("ruotano", "ruot", "gira"), "counterclockwise_arrows_button"), (("salgono", "sali", "alto"), "up_arrow"), (("basso", "zenital"), "down_arrow"),
    (("occhio", "vedere", "guardi", "riguardi"), "eye"), (("montaggio", "ritmo"), "film_frames"), (("professionist",), "glowing_star"),
    (("scelgono", "lista", "passi"), "clipboard"), (("rivelaz", "paesagg", "luogo", "posti", "dettaglio"), "snow_capped_mountain"),
    (("spiaggia", "mare"), "beach_with_umbrella"), (("d'oro", "oro", "alba"), "sunrise_over_mountains"), (("tramont", "sole"), "sunrise"),
    (("lento", "costante", "piano"), "snail"), (("salva",), "bookmark"), (("direct", "scrivi", "messagg"), "incoming_envelope"),
    (("idea", "trucco", "segreto"), "light_bulb"), (("tempo", "second", "minut"), "stopwatch"), (("soldi", "prezzo", "costa"), "money_bag"),
    (("telefono", "smartphone", "app"), "mobile_phone"), (("casa", "domotica"), "house"), (("ai", "intelligenza", "chatgpt", "claude"), "robot"),
    (("giusto", "funziona", "perfett"), "check_mark_button"), (("bellissim", "magia", "wow"), "sparkles"), (("crescita", "follower", "visual"), "chart_increasing"),
]


def _png(nome):
    if nome == "DRONE":
        return drone()
    return _I.open(os.path.join(_D3, nome + ".png")).convert("RGBA")


def scena_per(parola):
    p = parola.lower().strip("?!.,")
    for radici, nome in SCENE3D:
        if any(p == r or (len(r) >= 4 and p.startswith(r)) for r in radici):
            if nome == "DRONE" or os.path.exists(os.path.join(_D3, nome + ".png")):
                return nome, (lambda n=nome: _png(n))
    return None, None


def numero(n):
    f = os.path.join(_D3, f"keycap_{n}.png")
    return _I.open(f).convert("RGBA") if os.path.exists(f) else drone()

W, H, FPS = 1080, 1920, 30
SC = 0.62
PX, PY = int((W - W * SC) / 2), H - int(H * SC)
ZONA = (60, 330, 1020, 760)            # sopra la testa
SUB_Y, BAR_Y = 1400, 1452
NUM = {"due": 2, "tre": 3, "quattro": 4, "cinque": 5}
TILE = 290
AZIONI = {"rocket", "stop_sign", "counterclockwise_arrows_button", "up_arrow", "DRONE", "airplane_departure"}


def _f(n):
    return ImageFont.truetype(K.FB, n)


def tessera(icona, etichetta):
    im = Image.new("RGBA", (TILE + 40, TILE + 110), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((20, 10, 20 + TILE, 10 + TILE), 40, fill=(20, 33, 61, 215), outline=(255, 248, 240, 110), width=3)
    ic = icona.resize((220, 220))
    im.alpha_composite(ic, (20 + (TILE - 220) // 2, 10 + (TILE - 220) // 2))
    if etichetta:
        s = etichetta.upper()[:14]; f = _f(34)
        while f.getlength(s) > TILE + 30 and f.size > 22: f = _f(f.size - 2)
        d.text((20 + TILE // 2, TILE + 58), s, font=f, fill=K.BIANCO + (255,), anchor="mm", stroke_width=4, stroke_fill=(20, 33, 61, 255))
    return im


def freccia():
    im = Image.new("RGBA", (60, 60), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.line([(14, 8), (44, 30), (14, 52)], fill=AR, width=10, joint="curve")
    return im


def sottotitolo_img(testo):
    f = _f(44); s = testo.upper()
    w = int(f.getlength(s)) + 30
    im = Image.new("RGBA", (w + 40, 90), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((20 + w // 2, 45), s, font=f, fill=K.BIANCO + (255,), anchor="mm", stroke_width=4, stroke_fill=(20, 33, 61, 255))
    return im


def scene_da_parole(parole, totale):
    """Una scena per frase: le parole che si possono disegnare diventano tessere (max 3, temi diversi), nell'ordine in cui
    sono dette; i numeri ("ecco le tre mosse") diventano tessere numerate; una frase senza niente da disegnare tiene la
    parola chiave scritta grande in un riquadro di vetro."""
    frasi, cur = [], []
    for i, w in enumerate(parole):
        cur.append(w)
        if re.search(r"[.?!]$", w["testo"].strip()) or i == len(parole) - 1:
            frasi.append(cur); cur = []
    out = []
    for k, fr in enumerate(frasi):
        a = fr[0]["t0"]
        nxt = frasi[k + 1][0]["t0"] if k + 1 < len(frasi) else totale
        fine = min(fr[-1]["t1"] + 0.5, nxt - 0.05)
        tess, temi = [], set()
        testi = [K.pulisci(w["testo"]).strip("?") for w in fr]
        for j, w in enumerate(fr):
            p = testi[j]
            if p in NUM and len(fr) <= 7:  # elenco annunciato: tessere numerate una dopo l'altra
                for n in range(1, NUM[p] + 1):
                    tess.append({"t": w["t0"] + 0.18 * (n - 1), "img": tessera(numero(n), ""), "freccia": False})
                temi.add("numeri"); continue
            if re.fullmatch(r"\d", p) and len(fr) == 1:
                tess.append({"t": w["t0"], "img": tessera(numero(int(p)), ""), "freccia": False}); continue
            tema, f = scena_per(p)
            if f and tema not in temi and len(tess) < 3:
                temi.add(tema)
                tess.append({"t": w["t0"], "img": tessera(f(), p), "freccia": tema in AZIONI})
        catena = len(tess) >= 2 and all(x["freccia"] for x in tess)
        for x in tess:
            x["freccia"] = x["freccia"] and catena
        out.append({"a": a, "fine": fine, "tessere": tess[:5], "parole": fr})
    return out


def render(video, parole, totale, broll, capitoli, evid, out_muto, tmp, avvisa=lambda *a: None, titolo=None):
    rep = {"violazioni": [], "riepilogo": None, "scene": 0, "tessere": 0}
    totale = float(totale)
    parole = [dict(w, t0=float(w["t0"]), t1=float(w["t1"])) for w in parole]
    brs = [dict(x, da=float(x["da"]), a=float(x["a"])) for x in broll]
    SCN = scene_da_parole(parole, totale)
    rep["scene"] = len(SCN); rep["tessere"] = sum(len(s["tessere"]) for s in SCN)
    # frasi senza tessere: parola chiave grande (cinetica) nella zona alta
    B = K.blocchi_da_parole(parole, evid)
    for i, b in enumerate(B):
        nxt = B[i + 1]["parole"][0]["a"] if i + 1 < len(B) else totale
        b["a"] = b["parole"][0]["a"]
        b["fine"] = min(max(min(b["parole"][-1]["b"] + 0.6, nxt - 0.1), b["parole"][-1]["a"] + 0.25), totale)
        b["colore"] = "arancio" if i % 2 == 0 else "blu"; b["alline"] = "sx" if i % 2 == 0 else "dx"
        b["zona"] = (ZONA[1] + 60, ZONA[3] - 40); b["pos"] = "alto"; K.prepara(b)
    TIT = None
    if titolo is None:
        frase = []
        for w in parole:
            frase.append(w["testo"])
            if re.search(r"[.?!]$", w["testo"]) or len(frase) >= 9: break
        titolo = " ".join(frase).rstrip(".")
    if titolo:
        from spiega import titolo_img
        TIT = titolo_img(titolo)
    righe, cur = [], []
    for i, w in enumerate(parole):
        cur.append(w); nxt = parole[i + 1] if i + 1 < len(parole) else None
        if len(cur) >= 4 or re.search(r"[.?!,]$", w["testo"]) or not nxt or nxt["t0"] - w["t1"] > 0.3:
            righe.append({"a": cur[0]["t0"], "b": (nxt["t0"] if nxt and nxt["t0"] - cur[-1]["t1"] < 0.3 else cur[-1]["t1"] + 0.2),
                          "img": sottotitolo_img(" ".join(re.sub(r"[.,;:!]+$", "", x["testo"]) for x in cur))}); cur = []
    in_broll = lambda t: next((x for x in brs if x["da"] <= t < x["a"]), None)
    caps = [c for c in capitoli if c.get("file") and c.get("titolo")][:4]
    T_FIN, fin = None, None
    if len(caps) >= 2:
        cta = next((b for b in B if b["a"] > totale - 8 and any(re.match(r"(salv|segu|scriv|comment)", p["w"]) for p in b["parole"])), None)
        T_FIN = (cta["a"] - 0.08) if cta else totale - 3.5
        fin = K._finale_factory(caps, T_FIN, tmp, parole); rep["riepilogo"] = round(T_FIN, 2)
    FRE = freccia()
    cw, ch = ZONA[2] - ZONA[0], ZONA[3] - ZONA[1]
    mask = Image.new("L", (cw, ch), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, cw - 1, ch - 1), 28, fill=255)
    cap = cv2.VideoCapture(video)
    bcap = {x["file"]: cv2.VideoCapture(x["file"]) for x in brs}
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out_muto], stdin=subprocess.PIPE)
    avvisa("vfx", f"racconto con le icone: {rep['scene']} scene, {rep['tessere']} tessere, {len(brs)} riprese")
    for n in range(int(totale * FPS)):
        t = n / FPS
        ok, src = cap.read()
        if not ok: break
        if src.shape[1] != W: src = cv2.resize(src, (W, H))
        if fin and t >= T_FIN:
            ff.stdin.write(fin(t).convert("RGB").tobytes()); continue
        sf = cv2.GaussianBlur(cv2.resize(src, (W // 8, H // 8)), (0, 0), 6)
        sf = (cv2.resize(sf, (W, H)) * 0.55).astype(np.uint8)
        frame = Image.fromarray(cv2.cvtColor(sf, cv2.COLOR_BGR2RGB)).convert("RGBA")
        per = cv2.resize(src, (int(W * SC), int(H * SC)), interpolation=cv2.INTER_AREA)
        pim = Image.fromarray(cv2.cvtColor(per, cv2.COLOR_BGR2RGB)).convert("RGBA")
        pm = Image.new("L", pim.size, 0); ImageDraw.Draw(pm).rounded_rectangle((0, 0, pim.width - 1, pim.height + 40), 36, fill=255)
        pim.putalpha(pm); frame.alpha_composite(pim, (PX, PY))
        if TIT: frame.alpha_composite(TIT, (60, 120))
        br = in_broll(t)
        if br:
            ok2, bf = bcap[br["file"]].read()
            if ok2:
                if bf.shape[1] != W: bf = cv2.resize(bf, (W, H))
                hh = int(W * ch / cw); y0 = (H - hh) // 2
                cim = Image.fromarray(cv2.cvtColor(cv2.resize(bf[y0:y0 + hh], (cw, ch), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)).convert("RGBA")
                q = 1 - (1 - min(1.0, (t - br["da"]) * FPS / 8)) ** 3
                cim.putalpha(mask.point(lambda v: int(v * q)))
                dy = int(40 * (1 - q))
                frame.alpha_composite(cim, (ZONA[0], ZONA[1] - dy))
                ImageDraw.Draw(frame).rounded_rectangle((ZONA[0], ZONA[1] - dy, ZONA[2], ZONA[3] - dy), 28, outline=AR, width=5)
                if br.get("n") and br.get("titolo"):
                    from spiega import etichetta_img
                    frame.alpha_composite(etichetta_img(int(br["n"]), br["titolo"]), (ZONA[0] + 20, ZONA[3] - 84 - dy))
        else:
            sc_ = next((s for s in SCN if s["a"] <= t < s["fine"]), None)
            vis = [x for x in (sc_["tessere"] if sc_ else []) if x["t"] <= t]
            if sc_ and sc_["tessere"]:
                tot = len(sc_["tessere"]); sp = 330 if tot <= 3 else 205
                scala = 1.0 if tot <= 3 else 0.72
                x0 = W // 2 - (sp * (tot - 1)) // 2
                uscita = min(1.0, (sc_["fine"] - t) * FPS / 5)
                for k, x in enumerate(vis):
                    e = (t - x["t"]) * FPS
                    s = (0.6 + 0.48 * e / 6 if e < 6 else (1.08 - 0.08 * (e - 6) / 4 if e < 10 else 1.0)) * scala
                    op = min(1.0, e / 4) * uscita
                    im = x["img"].resize((max(1, int(x["img"].width * s)), max(1, int(x["img"].height * s))))
                    if op < 1: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * op)))
                    cx = x0 + k * sp; cy = (ZONA[1] + ZONA[3]) // 2 + int(6 * math.sin(2 * math.pi * 0.6 * (t - x["t"]) + k))
                    frame.alpha_composite(im, (int(cx - im.width // 2), int(cy - im.height // 2 + 20)))
                    if k and x["freccia"] and sc_["tessere"][k - 1]["freccia"]:
                        f2 = FRE.copy(); f2.putalpha(f2.getchannel("A").point(lambda v: int(v * op)))
                        frame.alpha_composite(f2, (int(cx - sp // 2 - 30), int(cy - 30 - 30 * scala)))
            else:
                for b in (b for b in B if b["a"] <= t < b["fine"]):
                    for img, t0, xy in ((b["small_img"], b["small_t"], b["xy_small"]), (b["big_img"], b["big_t"], b["xy_big"])):
                        if img is None: continue
                        im = K.anim(img, t, t0, b["fine"])
                        if im is not None:
                            frame.alpha_composite(im, (max(0, xy[0] - (im.width - img.width) // 2), max(0, xy[1] - (im.height - img.height) // 2)))
        r = next((r for r in righe if r["a"] <= t < r["b"]), None)
        if r: frame.alpha_composite(r["img"], ((W - r["img"].width) // 2, SUB_Y - 45))
        d = ImageDraw.Draw(frame)
        d.rounded_rectangle((240, BAR_Y, 840, BAR_Y + 8), 4, fill=(255, 248, 240, 70))
        d.rounded_rectangle((240, BAR_Y, 240 + int(600 * min(1, t / totale)), BAR_Y + 8), 4, fill=AR)
        ff.stdin.write(frame.convert("RGB").tobytes())
    ff.stdin.close(); ff.wait()
    return rep
