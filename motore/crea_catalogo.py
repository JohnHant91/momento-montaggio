"""CATALOGO DEL MONTATORE (Johnny, 4 dic 2026): tutte le icone, le motion graphics e gli elementi grafici che il montatore
può usare, divisi per tipologia di video. Genera motore/catalogo/ (PNG, MP4 di anteprima, catalogo.json) dagli stessi
disegnatori che usa il montaggio: quello che è nel catalogo è esattamente quello che esce nei reel.
Uso: python3 crea_catalogo.py  (rigenera tutto; si lancia dopo ogni nuova icona o grafica)."""
import json, os, shutil, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw

QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI)
import iconetema as IT, finestre as F, icone as IC

OUT = os.path.join(QUI, "catalogo")
BLU, CREMA = (20, 33, 61, 255), (251, 246, 238, 255)
NOMI_CAT = {"drone": "Droni", "foto": "Fotografia", "video": "Video e montaggio", "attrezzatura": "Attrezzatura e acquisti", "discorso": "Discorso e social"}


def _salva(im, rel, fondo=BLU):
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    t = Image.new("RGBA", (im.width + 40, im.height + 40), fondo); t.alpha_composite(im, (20, 20)); t.convert("RGB").save(p, quality=92)
    return rel


def _clip(frames_fn, rel, n=60, size=(1080, 1080)):
    """Anteprima animata (2 s a 30 fps) su blu notte."""
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{size[0]}x{size[1]}", "-r", "30", "-i", "-",
                           "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "veryfast", p], stdin=subprocess.PIPE)
    for k in range(n):
        tela = Image.new("RGBA", size, BLU); frames_fn(tela, k / 30.0); ff.stdin.write(tela.convert("RGB").tobytes())
    ff.stdin.close(); ff.wait()
    return rel


def _ease(x): x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3


def _schermo_prova():
    g = np.linspace(0, 1, 1080)[None, :, None]; v = np.linspace(0, 1, 1920)[:, None, None]
    im = (np.array([60, 110, 200]) * (1 - v) + np.array([40, 140, 255]) * v * (0.6 + 0.4 * g)).astype(np.uint8)
    im[1100:] = (np.array([60, 90, 50]) * np.ones((820, 1080, 1))).astype(np.uint8)
    return im


def crea():
    if os.path.isdir(OUT): shutil.rmtree(OUT)
    os.makedirs(OUT)
    cat = {"versione": 1, "nota": "Generato da crea_catalogo.py: ogni elemento è disegnato dalle stesse funzioni del montaggio.",
           "colori": {"arancio": "#FF6B1A", "blu_notte": "#14213D", "bianco_caldo": "#FBF6EE"}, "tipologie": {}, "stili": {}}

    # 1) ICONE A TEMA, per tipologia di video: parola detta -> icona (classico: tessera scura; cinetico: tondo arancio)
    for k, voci in IT.CATEGORIE.items():
        el, viste = [], set()
        for radici, nome in voci:
            if nome in viste or not os.path.exists(os.path.join(IT.LINEE_DIR, nome + ".png")):
                for e in el:
                    if e["icona"] == nome: e["parole"] += list(radici)
                continue
            viste.add(nome)
            el.append({"icona": nome, "parole": list(radici),
                       "cinetico": _salva(IT.badge(nome, 200), f"icone/{k}/{nome}_cinetico.jpg"),
                       "classico": _salva(F.tessera_linea(nome, radici[0]), f"icone/{k}/{nome}_classico.jpg")})
        cat["tipologie"][k] = {"nome": NOMI_CAT[k], "icone": el}
        # tavola riassuntiva della tipologia
        col = 6; righe = (len(el) + col - 1) // col
        tav = Image.new("RGBA", (col * 180 + 40, righe * 210 + 100), BLU); d = ImageDraw.Draw(tav)
        d.text((20, 30), NOMI_CAT[k].upper(), font=F._f(40), fill=CREMA)
        for i, e in enumerate(el):
            x, y = 20 + (i % col) * 180, 90 + (i // col) * 210
            tav.alpha_composite(IT.badge(e["icona"], 140), (x + 10, y))
            lab = next((p for p in e["parole"] if p[-1] in "aeiouàèéìòù" or p.isdigit()), e["parole"][0] + "…")
            d.text((x + 80, y + 165), lab[:14], font=F._f(20), fill=CREMA, anchor="mm")
        cat["tipologie"][k]["tavola"] = _salva(tav, f"icone/{k}/_tavola.jpg")

    # 2) CORNICI DELLE RIPRESE: la ripresa dentro l'oggetto dell'argomento (mai il telefono se non si parla di telefoni)
    fr = _schermo_prova()
    usi = {"drone": "reel sui droni: la ripresa nello schermo del radiocomando", "foto": "reel di fotografia: retro della fotocamera con griglia dei terzi e messa a fuoco",
           "video": "reel di video e montaggio: monitor da set con REC e timecode"}
    for k in ("drone", "foto", "video"):
        cat["tipologie"][k]["cornice"] = {"file": _salva(F.cornice(fr, k, 1.0), f"cornici/{k}.jpg", CREMA), "uso": usi[k],
                                          "animazione": _clip(lambda tela, t, k=k: _anima_cornice(tela, fr, k, t), f"motion/cornice_{k}.mp4")}

    # 3) ELEMENTI GRAFICI COMUNI (stile classico)
    gen = []
    gen.append({"nome": "Titolo del gancio", "uso": "primi secondi, sul petto: due righe maiuscole, la parola lunga in arancio",
                "file": _salva(F.gancio_img("3 movimenti da film col drone"), "grafiche/gancio.jpg")})
    gen.append({"nome": "Titolo a sfumatura", "uso": "titolo di sezione", "file": _salva(F.titolo_img("Le 3 mosse che fanno la differenza"), "grafiche/titolo.jpg")})
    gen.append({"nome": "Finestra", "uso": "contenitore delle riprese numerate e delle liste", "file": _salva(F.finestra(700, 360, "Rivelazione · drone"), "grafiche/finestra.jpg")})
    gen.append({"nome": "Pillola del passo", "uso": "etichetta 01/02/03 sopra la ripresa di ogni passaggio", "file": _salva(F.pillola_passo(1, "Rivelazione"), "grafiche/pillola_passo.jpg")})
    gen.append({"nome": "Tessera numero", "uso": "elenco numerato (\"3 mosse\"): le tessere si accendono una alla volta", "file": _salva(F.tessera_numero(2), "grafiche/tessera_numero.jpg")})
    gen.append({"nome": "Interruttore", "uso": "frasi all'imperativo (\"imposta...\", \"usa...\"): si accende", "file": _salva(F.interruttore(True), "grafiche/interruttore.jpg")})
    gen.append({"nome": "Chip", "uso": "etichetta breve", "file": _salva(F.chip("Ora d'oro"), "grafiche/chip.jpg")})
    gen.append({"nome": "Badge cinetico", "uso": "stile cinetico: icona accanto alla parola grande", "file": _salva(IT.badge("drone", 200), "grafiche/badge.jpg")})
    cat["stili"]["classico"] = {"elementi": gen, "motion": [
        {"nome": "Ingresso tessera con spunta", "file": _clip(_anima_tessera, "motion/tessera.mp4")},
        {"nome": "Ingresso titolo del gancio", "file": _clip(_anima_gancio, "motion/gancio.mp4")},
        {"nome": "Elenco numerato", "file": _clip(_anima_elenco, "motion/elenco.mp4")}]}
    cat["stili"]["cinetico"] = {"motion": [{"nome": "Comparsa del badge a tema", "file": _clip(_anima_badge, "motion/badge.mp4")}],
                                "illustrazioni": []}
    for nome in ("drone", "zigzag", "freccia_su", "ciak", "rivelazione", "zenitale", "sole", "segnalibro", "aeroplanino", "fotocamera", "play", "croce",
                 "orologio", "spunta", "occhio", "radiocomando", "stop", "ruota", "timeline", "lista", "stella", "onda", "spiaggia"):
        f = getattr(IC, nome, None)
        if f: cat["stili"]["cinetico"]["illustrazioni"].append({"nome": nome, "file": _salva(f(), f"illustrazioni/{nome}.jpg")})

    json.dump(cat, open(os.path.join(OUT, "catalogo.json"), "w"), ensure_ascii=False, indent=1)
    n = sum(len(fs) for _, _, fs in os.walk(OUT))
    print("catalogo:", n, "file in", OUT)
    return cat


def _anima_cornice(tela, fr, k, t):
    c = F.cornice(fr, k, t); q = _ease(t / 0.3); s = 0.92 + 0.08 * q
    c = c.resize((int(c.width * s), int(c.height * s))); c.putalpha(c.getchannel("A").point(lambda v: int(v * q)))
    tela.alpha_composite(c, ((tela.width - c.width) // 2, (tela.height - c.height) // 2 + int(30 * (1 - q))))


def _anima_tessera(tela, t):
    for i, n in enumerate(("drone", "camera", "video")):
        q = _ease((t - i * 0.25) / 0.3)
        if q <= 0: continue
        im = F.tessera_linea(n, ("drone", "foto", "video")[i], check=max(0.0, min(1.0, (t - i * 0.25 - 0.3) / 0.2)))
        im.putalpha(im.getchannel("A").point(lambda v: int(v * q)))
        tela.alpha_composite(im, (150 + i * 280, 420 + int(40 * (1 - q))))


def _anima_gancio(tela, t):
    g = F.gancio_img("3 movimenti da film col drone"); q = _ease(t / 0.25); s = 0.86 + 0.14 * q
    g = g.resize((int(g.width * s), int(g.height * s))); g.putalpha(g.getchannel("A").point(lambda v: int(v * q)))
    tela.alpha_composite(g, ((tela.width - g.width) // 2, (tela.height - g.height) // 2))


def _anima_elenco(tela, t):
    for i in range(3):
        q = _ease((t - i * 0.18) / 0.3)
        if q <= 0: continue
        im = F.tessera_numero(i + 1, check=max(0.0, min(1.0, (t - i * 0.18 - 0.3) / 0.2)))
        im.putalpha(im.getchannel("A").point(lambda v: int(v * q)))
        tela.alpha_composite(im, (150 + i * 280, 420 + int(40 * (1 - q))))


def _anima_badge(tela, t):
    for i, n in enumerate(("drone", "aperture", "cut")):
        q = _ease((t - i * 0.3) / 0.25)
        if q <= 0: continue
        b = IT.badge(n, int(200 * (0.6 + 0.4 * q))); b.putalpha(b.getchannel("A").point(lambda v: int(v * q)))
        tela.alpha_composite(b, (240 + i * 300 - b.width // 2, 540 - b.height // 2))


if __name__ == "__main__":
    crea()
