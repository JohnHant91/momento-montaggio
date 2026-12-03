"""STILE "STUDIO" — copia del riferimento di Johnny DdXX4Llv8Pn.
Sfondo pieno a grana (blu notte del profilo), in alto il titolo con il pallino arancio, sotto una finestra scura stile app
in cui si scrive da sola quello che Johnny dice (ora in arancio, testo bianco, parola detta in arancio) o gira la ripresa
del passaggio con l'etichetta "01 NOME"; sotto lui dentro un riquadro con gli angoli tondi. Stacchi netti larga/stretta
dentro il riquadro. In chiusura la finestra diventa la lista dei passaggi con le spunte."""
import os, re, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
import cinetiche as K
import racconto as R
import finestre as F

W, H, FPS = 1080, 1920, 30
AR = (255, 107, 26, 255)
BLU = (20, 33, 61)
WIN = (60, 250, 1020, 880)      # finestra: x0, y0, x1, y1
BOX = (30, 930, 1050, 1890)      # riquadro di Johnny
RIGHE_MAX = 8


def sfondo():
    rng = np.random.default_rng(7)
    base = np.zeros((H, W, 3), np.float32) + np.array(BLU, np.float32)
    macchie = cv2.GaussianBlur(rng.normal(0, 1, (H // 8, W // 8)).astype(np.float32), (0, 0), 6)
    macchie = cv2.resize(macchie, (W, H)) * 14
    grana = rng.normal(0, 6, (H, W)).astype(np.float32)
    img = base + (macchie + grana)[..., None]
    yy, xx = np.mgrid[0:H, 0:W]
    vig = 1 - 0.35 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / 2
    return Image.fromarray(np.clip(img * vig[..., None], 0, 255).astype(np.uint8)).convert("RGBA")


def titolo_img(testo):
    f = F._f(56); s = testo
    while f.getlength(s) > 880 and f.size > 34: f = F._f(f.size - 2)
    w = int(f.getlength(s)) + 70
    im = Image.new("RGBA", (w, 90), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse((4, 31, 32, 59), fill=AR)
    d.text((52, 45), s, font=f, fill=(255, 248, 240, 255), anchor="lm")
    return im


def cornice_finestra():
    w, h = WIN[2] - WIN[0], WIN[3] - WIN[1]
    ombra = Image.new("RGBA", (w + 60, h + 60), (0, 0, 0, 0))
    ImageDraw.Draw(ombra).rounded_rectangle((30, 40, w + 30, h + 40), 30, fill=(0, 0, 0, 120))
    ombra = ombra.filter(ImageFilter.GaussianBlur(16))
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 30, fill=(14, 20, 38, 250), outline=(52, 64, 96, 255), width=2)
    d.rounded_rectangle((w - 76, h - 76, w - 24, h - 24), 12, fill=AR)
    d.line([(w - 50, h - 38), (w - 50, h - 62)], fill=(255, 255, 255, 255), width=4)
    d.polygon([(w - 50, h - 66), (w - 60, h - 54), (w - 40, h - 54)], fill=(255, 255, 255, 255))
    return ombra, im


def frasi(parole):
    out, cur = [], []
    for i, w in enumerate(parole):
        cur.append(w); nxt = parole[i + 1] if i + 1 < len(parole) else None
        if re.search(r"[.?!]$", w["testo"].strip()) or not nxt or len(cur) >= 12:
            out.append(cur); cur = []
    return out


def riga_img(fr, t, f, larg):
    """Una riga della finestra: [mm:ss] in arancio + le parole già dette, quella in corso arancio, a capo se serve."""
    ts = f"{int(fr[0]['t0']) // 60:02d}:{int(fr[0]['t0']) % 60:02d}"
    dette = [w for w in fr if w["t0"] <= t]
    righe, x, cur = [], 0, []
    sp = f.getlength(" ")
    for w in dette:
        lw = f.getlength(w["testo"].strip())
        if cur and x + lw > larg:
            righe.append(cur); cur, x = [], 0
        cur.append(w); x += lw + sp
    if cur: righe.append(cur)
    h = max(1, len(righe)) * 46
    im = Image.new("RGBA", (larg + 120, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((0, 23), ts, font=f, fill=AR, anchor="lm")
    for k, rr in enumerate(righe):
        x = 110
        for w in rr:
            corr = w is dette[-1] and t < w["t1"] + 0.15
            d.text((x, 23 + 46 * k), w["testo"].strip(), font=f, fill=AR if corr else (240, 242, 246, 255), anchor="lm")
            x += f.getlength(w["testo"].strip()) + sp
    return im


def render(video, parole, totale, broll, capitoli, evid, out_muto, tmp, avvisa=lambda *a: None, titolo=None):
    rep = {"violazioni": [], "riepilogo": None}
    totale = float(totale)
    parole = [dict(w, t0=float(w["t0"]), t1=float(w["t1"])) for w in parole]
    brs = [dict(x, da=float(x["da"]), a=float(x["a"])) for x in broll]
    FR = frasi(parole)
    if titolo is None:
        titolo = " ".join(w["testo"] for w in FR[0]).strip() if FR else ""
        if len(titolo.split()) > 7: titolo = " ".join(titolo.split()[:7]) + "…"
    BG, TIT = sfondo(), titolo_img(titolo)
    OMBRA, CORNICE = cornice_finestra()
    BG.alpha_composite(OMBRA, (WIN[0] - 30, WIN[1] - 30)); BG.alpha_composite(TIT, ((W - TIT.width) // 2, 120))
    ww, wh = WIN[2] - WIN[0], WIN[3] - WIN[1]
    fnt = F._f(36)
    bw, bh = BOX[2] - BOX[0], BOX[3] - BOX[1]
    MK = Image.new("L", (bw, bh), 0); ImageDraw.Draw(MK).rounded_rectangle((0, 0, bw - 1, bh - 1), 40, fill=255)
    SCN = R.scene_da_parole(parole, totale)
    scambi, ultimo = [0.0], 0.0
    for sc in SCN[1:]:
        if sc["a"] - ultimo >= 4.0:
            scambi.append(sc["a"]); ultimo = sc["a"]
    caps = [c for c in capitoli if c.get("titolo")][:5]
    T_FIN = None
    if len(caps) >= 2:
        cta = next((w["t0"] for w in parole if w["t0"] > totale - 8 and re.match(r"(salv|segu|scriv|comment)", K.pulisci(w["testo"]))), None)
        T_FIN = (cta - 0.08) if cta else totale - 3.5
        rep["riepilogo"] = round(T_FIN, 2)
    cap = cv2.VideoCapture(video)
    bcap = {x["file"]: cv2.VideoCapture(x["file"]) for x in brs}
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p",
                           "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out_muto], stdin=subprocess.PIPE)
    avvisa("vfx", f"stile studio: finestra che scrive il parlato, {len(brs)} riprese, lui nel riquadro")
    cache = {}
    for n in range(int(totale * FPS)):
        t = n / FPS
        ok, src = cap.read()
        if not ok: break
        if src.shape[1] != W: src = cv2.resize(src, (W, H))
        frame = BG.copy()
        # Johnny nel riquadro: larga / stretta a stacchi netti
        k_ = max(i for i, c in enumerate(scambi) if c <= t)
        z = 1.0 if k_ % 2 == 0 else 1.18
        cw_ = int(W / z); ch_ = int(cw_ * bh / bw); x0 = (W - cw_) // 2; y0 = 0 if z == 1.0 else 50
        pers = cv2.resize(src[y0:y0 + ch_, x0:x0 + cw_], (bw, bh), interpolation=cv2.INTER_AREA)
        pi = Image.fromarray(cv2.cvtColor(pers, cv2.COLOR_BGR2RGB)).convert("RGBA"); pi.putalpha(MK)
        frame.alpha_composite(pi, (BOX[0], BOX[1]))
        # finestra
        win = CORNICE.copy()
        br = next((x for x in brs if x["da"] <= t < x["a"]), None)
        if T_FIN and t >= T_FIN:
            d = ImageDraw.Draw(win); e = (t - T_FIN) * FPS
            d.text((44, 60), "Riepilogo", font=F._f(40), fill=AR, anchor="lm")
            for k, c in enumerate(caps):
                ek = e - 4 - 5 * k
                if ek <= 0: continue
                y = 140 + 82 * k
                d.ellipse((44, y - 22, 88, y + 22), fill=AR)
                if ek > 4: d.line([(55, y), (63, y + 8), (78, y - 9)], fill=(255, 255, 255, 255), width=5)
                d.text((112, y), f"{k + 1:02d}  " + str(c["titolo"]), font=F._f(40), fill=(240, 242, 246, 255), anchor="lm")
        elif br:
            ok2, bf = bcap[br["file"]].read()
            if ok2:
                if bf.shape[1] != W: bf = cv2.resize(bf, (W, H))
                iw, ih = ww - 24, wh - 24
                hh = int(W * ih / iw); yy = max(0, (H - hh) // 2)
                cl = Image.fromarray(cv2.cvtColor(cv2.resize(bf[yy:yy + hh], (iw, ih), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)).convert("RGBA")
                m = Image.new("L", (iw, ih), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, iw - 1, ih - 1), 22, fill=255); cl.putalpha(m)
                win.alpha_composite(cl, (12, 12))
                if br.get("n") and br.get("titolo"):
                    win.alpha_composite(F.pillola_passo(int(br["n"]), br["titolo"]), (30, 30))
        else:
            # le frasi dette finora (quelle della scena), scritte mentre le dice
            dette = [fr for fr in FR if fr[0]["t0"] <= t]
            imgs = []
            for fr in dette[-RIGHE_MAX:]:
                fine = fr[-1]["t1"] < t - 0.2
                key = id(fr[0])
                if fine and key in cache: imgs.append(cache[key]); continue
                im = riga_img(fr, t, fnt, ww - 190)
                if fine: cache[key] = im
                imgs.append(im)
            y, sel = wh - 100, []
            for im in reversed(imgs):
                if y - im.height < 36: break
                y -= im.height + 14; sel.append((im, y))
            for im, yy in sel:
                win.alpha_composite(im, (40, yy))
        frame.alpha_composite(win, (WIN[0], WIN[1]))
        ff.stdin.write(frame.convert("RGB").tobytes())
    ff.stdin.close(); ff.wait()
    return rep
