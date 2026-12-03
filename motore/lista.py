"""STILE "LISTA" (catalogo) — copia dei riferimenti di Johnny DgSso8CThGm e DfcJIAlo1Hu.
Lui a tutto schermo; in alto il titolo su due righe con i numeri in arancio ("3 mosse da film in 55 secondi");
a destra l'elenco numerato delle voci con quella in corso evidenziata in arancio e le fatte con la spunta;
sul petto una scheda a forma di telefono (bordo chiaro, angoli tondi) con dentro la ripresa della voce, il contatore
"02/03" e il nome della voce. Fuori dalle voci (gancio e chiusura) i sottotitoli in maiuscolo con la parola arancio."""
import os, re, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw
import cinetiche as K
import racconto as R
import finestre as F

W, H, FPS = 1080, 1920, 30
AR = (255, 107, 26, 255)
BLU = (20, 33, 61)
CARD_W, CARD_H, CARD_Y = 330, 600, 900          # scheda telefono sul petto (zona sicura fino a y 1500)
LISTA_X, LISTA_Y = 770, 330
SUB_Y = 1390
ORD = {"primo": 1, "prima": 1, "secondo": 2, "seconda": 2, "terzo": 3, "terza": 3, "quarto": 4, "quarta": 4, "quinto": 5, "quinta": 5}


def _pulito(s):
    return re.sub(r"[^\wàèéìòù']+", "", s.lower())


def voci_da_parole(parole, brs):
    """Le voci della lista: i numeri detti ("1.", "2." o "primo", "secondo") con le 1-2 parole che li seguono come nome;
    se non ci sono, le riprese numerate del Regista. Ogni voce dura fino all'inizio della successiva."""
    def numero(i, w, ordinali):
        p = _pulito(w["testo"])
        if re.fullmatch(r"\d{1,2}", p) and re.search(r"\d\.?$", w["testo"].strip()):
            return int(p)
        # "primo", "secondo"... valgono solo a inizio frase ("Primo: la rivelazione"), non dentro ("prima ancora di")
        if ordinali and p in ORD and (i == 0 or re.search(r"[.?!:]$", parole[i - 1]["testo"].strip())):
            return ORD[p]
        return None
    cifre = sum(1 for i, w in enumerate(parole) if numero(i, w, False))
    voci = []
    for i, w in enumerate(parole):
        n = numero(i, w, cifre < 2)
        if not n or n != len(voci) + 1:
            continue
        nome = []
        for x in parole[i + 1:i + 5]:
            q = K.pulisci(x["testo"]).strip("?")
            if q in K.VUOTE and not nome:
                continue
            if nome and x["testo"].strip()[:1].isupper():  # parola maiuscola = frase nuova ("La zenitale. Camera dritta...")
                break
            nome.append(re.sub(r"[.,;:!?]+$", "", x["testo"].strip()))
            if len(nome) >= 2 or re.search(r"[.,;:!?]$", x["testo"]):
                break
        voci.append({"n": n, "nome": " ".join(nome).strip() or f"Voce {n}", "da": w["t0"]})
    if len(voci) < 2:
        voci = [{"n": k + 1, "nome": b.get("titolo") or f"Voce {k + 1}", "da": b["da"]} for k, b in enumerate(sorted([b for b in brs if b.get("titolo")], key=lambda b: b["da"]))]
    for k, v in enumerate(voci):
        fine_frase = next((w["t1"] for w in parole if w["t0"] >= v["da"] and re.search(r"[.?!]$", w["testo"].strip()) and w["t0"] > v["da"] + 1.5), None)
        nxt = voci[k + 1]["da"] if k + 1 < len(voci) else None
        v["a"] = nxt if nxt else min((fine_frase or v["da"] + 4) + 3.0, max(w["t1"] for w in parole))
        v["clip"] = next((b for b in brs if b["da"] < v["a"] and b["a"] > v["da"]), None)
        v["icona"] = next((F.linea_per(x) for x in v["nome"].lower().replace("'", "' ").split() if F.linea_per(x)), "list-check")
    return voci


def titolo(parole, voci, totale):
    testo = " ".join(w["testo"] for w in parole).lower()
    m = re.search(r"\b(?:le|i|gli)\s+(due|tre|quattro|cinque|sei|sette|\d+)\s+([a-zàèéìòù']+)", testo)
    cat = m.group(2) if m else "cose da sapere"
    return [f"{len(voci)} {cat}", f"in {int(round(totale))} secondi"]


def titolo_img(righe):
    f = F._f(58)
    im = Image.new("RGBA", (W, 170), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for k, r in enumerate(righe):
        parti = re.split(r"(\d+)", r)
        lw = sum(f.getlength(p) for p in parti)
        x = (W - lw) / 2; y = 50 + 70 * k
        for p in parti:
            col = AR if p.isdigit() else (255, 255, 255, 255)
            d.text((x, y), p, font=f, fill=col, anchor="lm", stroke_width=5, stroke_fill=BLU + (255,))
            x += f.getlength(p)
    return im


def lista_img(voci, att):
    f, fb = F._f(26), F._f(30)
    righe = 36 + 44 * len(voci)
    im = Image.new("RGBA", (290, righe), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, 289, righe - 1), 20, fill=BLU + (170,))
    for k, v in enumerate(voci):
        y = 18 + 44 * k + 22
        nome = v["nome"].capitalize()
        if k == att:
            d.text((18, y), f"{v['n']:02d}", font=f, fill=AR, anchor="lm")
            ff = fb
            while ff.getlength(nome) > 210 and ff.size > 18: ff = F._f(ff.size - 2)
            d.text((60, y), nome, font=ff, fill=AR, anchor="lm")
        else:
            fatta = k < att
            col = (255, 255, 255, 150) if fatta else (255, 255, 255, 235)
            d.text((18, y), f"{v['n']:02d}", font=f, fill=col, anchor="lm")
            ff = f
            while ff.getlength(nome) > 200 and ff.size > 16: ff = F._f(ff.size - 2)
            d.text((60, y), nome, font=ff, fill=col, anchor="lm")
            if fatta:
                cx = 270; d.ellipse((cx - 11, y - 11, cx + 11, y + 11), fill=AR)
                d.line([(cx - 5, y), (cx - 1, y + 4), (cx + 6, y - 4)], fill=(255, 255, 255, 255), width=3)
    return im


def scheda(fr_bgr, v, tot, parola=None):
    """La scheda a forma di telefono: ripresa (o icona su blu notte), contatore in alto, nome della voce in basso."""
    im = Image.new("RGBA", (CARD_W, CARD_H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, CARD_W - 1, CARD_H - 1), 34, fill=(245, 240, 232, 255))
    sw, sh = CARD_W - 12, CARD_H - 12
    if fr_bgr is not None:
        ph, pw = fr_bgr.shape[:2]; cw = int(ph * sw / sh); x0 = max(0, (pw - cw) // 2)
        scr = Image.fromarray(cv2.cvtColor(cv2.resize(fr_bgr[:, x0:x0 + cw], (sw, sh), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)).convert("RGBA")
    else:
        scr = Image.new("RGBA", (sw, sh), BLU + (255,))
        ic = Image.open(os.path.join(F._LIN, v["icona"] + ".png")).convert("RGBA").resize((150, 150))
        scr.alpha_composite(ic, ((sw - 150) // 2, sh // 2 - 130))
    mk = Image.new("L", (sw, sh), 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, sw - 1, sh - 1), 28, fill=255); scr.putalpha(mk)
    im.alpha_composite(scr, (6, 6))
    # sfumatura scura in basso per leggere il nome
    g = Image.new("RGBA", (sw, 180), (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
    for y in range(180): gd.line((0, y, sw, y), fill=BLU + (int(200 * y / 179),))
    gm = Image.new("L", (sw, 180), 0); ImageDraw.Draw(gm).rounded_rectangle((0, -40, sw - 1, 179), 28, fill=255)
    g.putalpha(Image.fromarray(np.minimum(np.array(g.getchannel("A")), np.array(gm))))
    im.alpha_composite(g, (6, CARD_H - 186))
    d.rounded_rectangle((20, 20, 104, 52), 10, fill=BLU + (220,))
    d.text((62, 36), f"{v['n']:02d}/{tot:02d}", font=F._f(20), fill=(255, 255, 255, 255), anchor="mm")
    nome = v["nome"].upper()
    f = F._f(38)
    while f.getlength(nome) > CARD_W - 40 and f.size > 20: f = F._f(f.size - 2)
    d.text((CARD_W // 2, CARD_H - 70), nome, font=f, fill=(255, 255, 255, 255), anchor="mm")
    if parola:
        fp = F._f(26)
        d.text((CARD_W // 2, CARD_H - 30), parola.upper(), font=fp, fill=AR, anchor="mm")
    return im


def render(video, parole, totale, broll, capitoli, evid, out_muto, tmp, avvisa=lambda *a: None, titolo_fisso=None):
    rep = {"violazioni": [], "riepilogo": None, "voci": 0}
    totale = float(totale)
    parole = [dict(w, t0=float(w["t0"]), t1=float(w["t1"])) for w in parole]
    brs = [dict(x, da=float(x["da"]), a=float(x["a"])) for x in broll]
    voci = voci_da_parole(parole, brs)
    rep["voci"] = len(voci)
    if len(voci) < 2:  # niente elenco detto: la lista non ha senso, si monta nello stile classico
        avvisa("vfx", "stile lista: nel parlato non c'è un elenco numerato, monto nello stile classico")
        return F.render(video, parole, totale, broll, capitoli, evid, out_muto, tmp, avvisa)
    TIT = titolo_img(titolo_fisso or titolo(parole, voci, totale)) if voci else None
    LISTE = [lista_img(voci, k) for k in range(len(voci) + 1)]
    PRIMA = lista_img(voci, -1) if voci else None
    SCN = R.scene_da_parole(parole, totale)
    scambi, ultimo = [0.0], 0.0
    for sc in SCN[1:]:
        if sc["a"] - ultimo >= 4.0:
            scambi.append(sc["a"]); ultimo = sc["a"]
    righe, cur = [], []
    for i, w in enumerate(parole):
        cur.append(w); nxt = parole[i + 1] if i + 1 < len(parole) else None
        if len(cur) >= 4 or re.search(r"[.?!,]$", w["testo"]) or not nxt or nxt["t0"] - w["t1"] > 0.3:
            righe.append({"a": cur[0]["t0"], "b": (nxt["t0"] if nxt and nxt["t0"] - cur[-1]["t1"] < 0.3 else cur[-1]["t1"] + 0.2),
                          "parole": list(cur), "imgs": [F.sottotitolo_parole(cur, k) for k in range(len(cur))]}); cur = []
    cap = cv2.VideoCapture(video)
    bcap = {x["file"]: cv2.VideoCapture(x["file"]) for x in brs}
    bpos = {x["file"]: None for x in brs}
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p",
                           "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out_muto], stdin=subprocess.PIPE)
    avvisa("vfx", f"stile lista: {len(voci)} voci" + (" (" + ", ".join(v["nome"] for v in voci[:6]) + ")" if voci else " — nessun elenco detto, solo sottotitoli"))
    inizio = voci[0]["da"] if voci else 1e9
    fine = voci[-1]["a"] if voci else -1
    for n in range(int(totale * FPS)):
        t = n / FPS
        ok, src = cap.read()
        if not ok: break
        if src.shape[1] != W: src = cv2.resize(src, (W, H))
        k_ = max(i for i, c in enumerate(scambi) if c <= t)
        if k_ % 2 == 1:  # stacco netto sulla stretta, il mento resta sopra la scheda
            z = 1.12; cw_, ch_ = int(W / z), int(H / z); x0 = (W - cw_) // 2
            src = cv2.resize(src[60:60 + ch_, x0:x0 + cw_], (W, H), interpolation=cv2.INTER_LANCZOS4)
        frame = Image.fromarray(cv2.cvtColor(src, cv2.COLOR_BGR2RGB)).convert("RGBA")
        if TIT is not None:
            frame.alpha_composite(TIT, (0, 130))
        att = next((k for k, v in enumerate(voci) if v["da"] <= t < v["a"]), None)
        if voci:
            li = LISTE[att] if att is not None else (LISTE[len(voci)] if t >= fine else PRIMA)
            frame.alpha_composite(li, (LISTA_X, LISTA_Y))
        if att is not None:
            v = voci[att]
            bf = None
            if v["clip"]:
                b = v["clip"]; c_ = bcap[b["file"]]
                if bpos[b["file"]] is None:
                    bpos[b["file"]] = 0
                ok2, bf = c_.read()
                if not ok2:
                    c_.set(cv2.CAP_PROP_POS_FRAMES, 0); ok2, bf = c_.read()
                    if not ok2: bf = None
            parola = None
            r = next((r for r in righe if r["a"] <= t < r["b"]), None)
            if r:
                kk = max([i for i, w in enumerate(r["parole"]) if w["t0"] <= t] or [0])
                parola = re.sub(r"[.,;:!?]+$", "", r["parole"][kk]["testo"].strip())
            sc = scheda(bf, v, len(voci), parola)
            e = (t - v["da"]) * FPS
            q = 1 - (1 - min(1.0, e / 7)) ** 3 if att == 0 or e < 7 else 1.0
            s_ = 0.9 + 0.1 * q
            im = sc.resize((int(CARD_W * s_), int(CARD_H * s_)))
            if q < 1: im.putalpha(im.getchannel("A").point(lambda x: int(x * q)))
            frame.alpha_composite(im, ((W - im.width) // 2, CARD_Y + (CARD_H - im.height) // 2))
        else:
            r = next((r for r in righe if r["a"] <= t < r["b"]), None)
            if r:
                kk = max([i for i, w in enumerate(r["parole"]) if w["t0"] <= t] or [0])
                im = r["imgs"][kk]; frame.alpha_composite(im, ((W - im.width) // 2, SUB_Y - 50))
        ff.stdin.write(frame.convert("RGB").tobytes())
    ff.stdin.close(); ff.wait()
    return rep
