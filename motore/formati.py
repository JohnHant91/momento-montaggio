#!/usr/bin/env python3
"""Formati di reel oltre al montaggio classico (motore/montatore.py).

  TalkingHead  → una persona che parla in camera: tolgo i silenzi, punch zoom a ogni frase, sottotitoli grandi con il
                 riquadro che scorre di parola in parola, la prima frase come gancio grande sopra la testa (con "boom"),
                 testi sempre fuori dal viso e dentro le zone sicure, b-roll sulle parole chiave, grade leggero, CTA.
  Carosello    → le slide di un carosello diventano un reel: ogni slide intera su una copia sfocata di se stessa, barre di
                 avanzamento in stile storie, push-in lento, transizioni a spinta con whoosh e tick, gancio e CTA.

Il Regista (Rocco) sceglie il formato nel piano: "formato": "montaggio" | "talking_head" | "carosello".
"""
import json, math, os, re, shutil, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

import numpy as np

from montatore import Montatore, W, H, FPS, X264_INT, PARALLELO

# zona sicura dei Reel (schema di Johnny): 220 px in alto, 450 px in basso, 35 px ai lati; in più la colonna dei pulsanti
# (cuore, commenti) entra nella zona in basso a destra: sotto SICURO_PULSANTI i testi larghi non ci vanno
SICURO_ALTO, SICURO_BASSO, SICURO_PULSANTI = 240, H - 450, 1220
FOTOGRAMMA = 1 / FPS


def a_griglia(t):
    """Tempi allineati ai fotogrammi: i pezzi si concatenano senza perdere sincronia tra audio e video."""
    return round(t * FPS) / FPS


def norm(w):
    return re.sub(r"[^\wàèéìòù']", "", str(w).lower())


class _Base(Montatore):
    def misura_font(self, famiglia, peso, dim_ass):
        """Larghezza delle parole come le disegna libass (serve per far scorrere il riquadro sotto la parola giusta)."""
        from PIL import ImageFont
        f = os.path.join(self.fontdir, re.sub(r"\W+", "", famiglia) + f"-{peso}.ttf")
        if not os.path.exists(f):
            cand = [os.path.join(self.fontdir, x) for x in sorted(os.listdir(self.fontdir)) if x.endswith(".ttf")]
            f = cand[0] if cand else os.environ.get("FONT_RISERVA", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
        prova = ImageFont.truetype(f, 200)
        asc, desc = prova.getmetrics()
        em = dim_ass * 200 / max(1, asc + desc)  # libass: dimensione = altezza della riga (ascendente + discendente)
        fnt = ImageFont.truetype(f, max(8, int(round(em))))
        return lambda testo: fnt.getlength(testo)

    @staticmethod
    def rettangolo(w, h, r=18):
        """Rettangolo arrotondato come disegno ASS (in pixel)."""
        r = min(r, w / 2, h / 2)
        k = r * 0.45
        return (f"m {r:.0f} 0 l {w - r:.0f} 0 b {w - k:.0f} 0 {w:.0f} {k:.0f} {w:.0f} {r:.0f} l {w:.0f} {h - r:.0f} "
                f"b {w:.0f} {h - k:.0f} {w - k:.0f} {h:.0f} {w - r:.0f} {h:.0f} l {r:.0f} {h:.0f} b {k:.0f} {h:.0f} 0 {h - k:.0f} 0 {h - r:.0f} "
                f"l 0 {r:.0f} b 0 {k:.0f} {k:.0f} 0 {r:.0f} 0")

    def intestazione_ass(self, stili):
        return ("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\n"
                "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
                + "".join(f"Style: {s}\n" for s in stili) + "\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n")

    def mix_sfx(self, base_wav, eventi, totale, out_wav, vol_base=1.0):
        """Mette gli effetti sonori sopra una traccia (voce o silenzio)."""
        args = ["-i", base_wav]
        filt = [f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={vol_base:.2f}[b]"]
        mix = ["[b]"]
        for n, (tipo, t, vol) in enumerate(eventi):
            args += ["-i", self.sfx(tipo)]
            ms = max(0, int(t * 1000))
            filt.append(f"[{n + 1}:a]volume={vol:.2f},adelay={ms}|{ms}[s{n}]")
            mix.append(f"[s{n}]")
        filt.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=first,apad,atrim=duration={totale:.3f}[a]")
        self.ff(args + ["-filter_complex", ";".join(filt), "-map", "[a]", "-c:a", "pcm_s16le", "-ar", "48000", out_wav], "effetti sonori")
        return out_wav

    def sfx(self, tipo):
        path = os.path.join(self.tmp, f"sfx_{tipo}.wav")
        if tipo in ("boom", "tick", "pop") and not os.path.exists(path):
            src, af = {
                "boom": ("sine=f=48:d=0.9", "afade=t=out:st=0.05:d=0.85,volume=1.1,aecho=0.7:0.5:60|120:0.35|0.2,lowpass=f=300"),
                "tick": ("sine=f=2400:d=0.05", "afade=t=out:st=0.005:d=0.045,volume=0.35"),
                "pop": ("sine=f=900:d=0.08", "afade=t=out:st=0.01:d=0.07,volume=0.25"),
            }[tipo]
            self.ff(["-f", "lavfi", "-i", src, "-af", af, "-ar", "48000", "-ac", "2", path], f"sfx {tipo}")
            return path
        return super().sfx(tipo)


# ====================================================================== GRAFICHE (Remotion)
GRAFICHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "grafiche")


def render_pannello(props, out, avvisa=None):
    """Pannello explainer animato (Remotion) con trasparenza: ProRes 4444 da sovrapporre al video."""
    if not os.path.isdir(os.path.join(GRAFICHE, "node_modules", "remotion")):
        if avvisa:
            avvisa("vfx", "preparo il motore grafico (Remotion), solo la prima volta")
        p = subprocess.run(["npm", "install", "--no-audit", "--no-fund", "--loglevel=error"], cwd=GRAFICHE, capture_output=True, text=True, timeout=900)
        if p.returncode != 0:
            raise RuntimeError("installazione Remotion non riuscita: " + p.stderr[-300:])
    pj = out + ".json"
    with open(pj, "w") as f:
        json.dump(props, f, ensure_ascii=False)
    p = subprocess.run(["npx", "remotion", "render", "src/index.ts", "Pannello", out, f"--props={pj}", "--codec=prores", "--prores-profile=4444",
                        "--pixel-format=yuva444p10le", "--image-format=png", "--log=error"], cwd=GRAFICHE, capture_output=True, text=True, timeout=1800)
    if p.returncode != 0 or not os.path.exists(out):
        raise RuntimeError("render del pannello non riuscito: " + (p.stderr or p.stdout)[-400:])
    return out


# ====================================================================== TALKING HEAD
class TalkingHead(_Base):
    ZOOM = [1.0, 1.14, 1.05, 1.19]  # un "punch" diverso a ogni frase: il taglio si sente e il viso resta incorniciato

    def parole_clip(self, s):
        """Parole (Whisper, con tempi) del tratto scelto dal Regista, sui tempi della clip."""
        from faster_whisper import WhisperModel
        if not hasattr(TalkingHead, "_mod"):
            TalkingHead._mod = WhisperModel(os.environ.get("WHISPER_MODELLO", "medium"), device="cpu", compute_type="int8")  # medium: con small uscivano parole sbagliate ("voli imposti")
        raw = os.path.join(self.tmp, f"voce_{s['_k']}.raw")
        if not (s.get("_info") or self.probe(s["file"])).get("audio"):
            return []
        self.ff(["-ss", f"{s['in']:.3f}", "-t", f"{s['durata']:.3f}", "-i", s["file"], "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", raw], "voce")
        y = np.fromfile(raw, dtype=np.int16).astype(np.float32) / 32768.0
        if len(y) < 8000:
            return []
        seg, info = TalkingHead._mod.transcribe(y, word_timestamps=True, vad_filter=True, language=self.p.get("lingua") or "it")
        out = []
        for x in seg:
            for w in x.words or []:
                tw = w.word.strip()
                if not tw:
                    continue
                # whisper spezza le elisioni ("l'occhio" -> "l" + "'occhio"): un frammento che inizia con l'apostrofo
                # va unito alla parola precedente, altrimenti nei sottotitoli esce "L 'OCCHIO", "C 'È".
                if tw[0] in "'’" and out:
                    out[-1]["testo"] += tw
                    out[-1]["a"] = s["in"] + w.end
                else:
                    out.append({"testo": tw, "da": s["in"] + w.start, "a": s["in"] + w.end, "seg": s["_k"]})
        return out

    def correggi(self, parole):
        corr = {norm(k): v for k, v in (self.p.get("correzioni") or {}).items() if norm(k)}
        for w in parole:
            if norm(w["testo"]) in corr:
                punt = re.findall(r"[.,!?;:]+$", w["testo"])
                w["testo"] = corr[norm(w["testo"])] + (punt[0] if punt else "")
        return parole

    @staticmethod
    def righe(parole, max_parole=3, max_car=16):
        """Righe brevi (1-3 parole): si leggono in un colpo d'occhio."""
        righe, cur = [], []
        for i, w in enumerate(parole):
            if cur:
                prima = cur[-1]
                spezza = (len(cur) >= max_parole or sum(len(x["testo"]) + 1 for x in cur) + len(w["testo"]) > max_car
                          or w["da"] - prima["a"] > 0.28 or re.search(r"[.!?;:,]$", prima["testo"]) or w["seg"] != prima["seg"])
                if spezza:
                    righe.append(cur)
                    cur = []
            cur.append(w)
        if cur:
            righe.append(cur)
        return righe

    def volto(self, s):
        """Posizione media del viso nel tratto (x, y centro e altezza, in frazioni della clip)."""
        quadri = self.fotogrammi(s["file"], s["in"], s["durata"], 6, 480)
        try:
            import cv2
            c = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
            if c.empty():
                raise RuntimeError
        except Exception:
            return None
        trovati = []
        for _, q in quadri:
            h, w, _ = q.shape
            v = c.detectMultiScale(cv2.cvtColor(q, cv2.COLOR_RGB2GRAY), 1.12, 5, minSize=(w // 12, w // 12))
            if len(v):
                x, y, fw, fh = max(v, key=lambda f: f[2] * f[3])
                trovati.append(((x + fw / 2) / w, (y + fh / 2) / h, fh / h))
        if not trovati:
            return None
        a = np.median(np.array(trovati), axis=0)
        return {"cx": float(a[0]), "cy": float(a[1]), "fh": float(a[2])}

    def finestra(self, s, z, fx=0.5):
        """Ritaglio 9:16 con zoom z: il viso resta al punto fx in orizzontale (0.5 = centro) e al ~36% dell'altezza (spazio per i testi)."""
        sw, sh = s["_info"]["w"] or W, s["_info"]["h"] or H
        cw0 = min(sw, sh * W / H)
        ch0 = cw0 * H / W
        cw, ch = cw0 / z, ch0 / z
        v = s.get("_volto") or {"cx": 0.5, "cy": 0.4}
        x = min(max(0, v["cx"] * sw - cw * fx), sw - cw)
        y = min(max(0, v["cy"] * sh - ch * 0.36), sh - ch)
        return int(cw) // 2 * 2, int(ch) // 2 * 2, int(x), int(y)

    # MULTICAM CINETICA (ispirata alla skill kinetic-multicam di aipauloshimas, MIT): da UNA ripresa dritta, più "camere"
    # virtuali ritagliate dalla stessa inquadratura. Il cambio camera avviene sull'inizio di una frase con una frustata
    # (whip) di ~0,2 s: l'inquadratura arriva scorrendo di lato con il mosso orizzontale e si ferma stabile.
    # Niente video generato: il viso, il labbiale e l'audio restano quelli veri.
    CAMERE = [("larga", 1.0, 0.5), ("media", 1.18, 0.5), ("terzo_dx", 1.24, 0.36), ("primo_piano", 1.4, 0.5), ("terzo_sx", 1.24, 0.64), ("media", 1.12, 0.5)]
    WHIP = 0.2

    def zoom_massimo(self, s):
        """Oltre questo zoom il ritaglio è più piccolo di ~1400 px di altezza e si vede la perdita di nitidezza."""
        sw, sh = s["_info"]["w"] or W, s["_info"]["h"] or H
        ch0 = min(sw, sh * W / H) * H / W
        return max(1.08, min(1.6, ch0 / 1400))

    def camere(self, tratti):
        """Assegna una camera virtuale a ogni frase: mai due uguali di fila, il gancio parte largo, zoom limitato dalla risoluzione."""
        prec = None
        if getattr(self, "NOME", "") == "parole_dietro":
            # reel avatar: stacco SECCO (niente frustata/mosso laterale), una camera tiene almeno 4 s, e le distanze sono
            # ben diverse (larga / media / primo piano) cosi il cambio si VEDE.
            # shortcut: zoom fino a 1.4 anche su sorgente 720p (un filo morbido), togliere quando HeyGen esce a 1080p
            giro, n, ultimo = [(1.0, 0.5), (1.25, 0.36), (1.0, 0.5), (1.25, 0.64), (1.4, 0.5)], 0, -9.0
            for k, p in enumerate(tratti):
                if k and p["reel_da"] - ultimo >= 4.0:
                    n, ultimo = n + 1, p["reel_da"]
                elif not k:
                    ultimo = p["reel_da"]
                (p["zoom"], p["fx"]), p["whip"], p["flash"] = giro[n % len(giro)], 0, False
            self.report.append(f"multicam: {n + 1} stacchi secchi tra centro / destra / sinistra / primo piano, niente frustata")
            return
        for k, p in enumerate(tratti):
            nome, z, fx = self.CAMERE[k % len(self.CAMERE)] if k else self.CAMERE[0]
            if getattr(self, "NOME", "") == "parole_dietro":
                fx = 0.5  # le parole giganti stanno dietro di lei: la persona resta al centro, cambia solo la distanza
            z = min(z, self.zoom_massimo(p["s"]))
            if prec and abs(prec[1] - z) < 0.04 and prec[2] == fx:
                z = min(self.zoom_massimo(p["s"]), z + 0.1)
            p["zoom"], p["fx"] = z, fx
            # frustata solo se la camera cambia rispetto alla frase prima (non sul primo pezzo)
            p["whip"] = 0 if not prec else (1 if fx < prec[2] else -1 if fx > prec[2] else (1 if k % 2 else -1))
            p["flash"] = False
            prec = (nome, z, fx)
        self.report.append("multicam: " + str(len(tratti)) + " frasi su " + str(len({(round(p["zoom"], 2), p["fx"]) for p in tratti})) + " camere virtuali, cambi con frustata")

    VUOTE = set("il lo la i gli le un uno una di a da in con su per tra fra e o ma se che chi non mi ti si ci vi ne è sono ho hai ha del della dei delle al alla ai alle dal dalla nel nella sul sulla questo questa quello quella come più anche poi molto tutto tutti cosa perché quando dove allora quindi però così io tu lui lei noi voi loro mio tuo suo the and to of a is it you that this".split())

    def supers(self, tratti):
        """KINETIC SUPERS: 2-3 parole chiave DETTE in ogni blocco di camera, grandi e animate quando si sentono.
        Al massimo una ogni ~1,7 s, nessuna sulle frasi di riempimento, il gancio lo gestisce già il titolo."""
        out, ultimo = [], -9.0
        for k, p in enumerate(tratti):
            if not k:
                continue
            parole = [w for w in p["riga"] if w["testo"].strip()]
            piene = [i for i, w in enumerate(parole) if len(norm(w["testo"])) > 3 and norm(w["testo"]) not in self.VUOTE]
            if not piene or parole[piene[0]]["t0"] - ultimo < 1.7:
                continue
            i = piene[0]
            pezzo = [parole[i]["testo"]]
            for w in parole[i + 1:i + 3]:
                if len(" ".join(pezzo + [w["testo"]])) > 22:
                    break
                pezzo.append(w["testo"])
            while len(pezzo) > 1 and norm(pezzo[-1]) in self.VUOTE:
                pezzo.pop()
            testo = re.sub(r"[.,;:!?…]+$", "", " ".join(pezzo))
            out.append({"testo": testo, "sulla_parola": parole[i]["testo"], "stile": "fascia", "durata": min(1.8, p["durata"]), "colore": None if len(out) % 2 else "rosa"})
            ultimo = parole[i]["t0"]
        self.report.append(f"kinetic supers: {len(out)} parole chiave animate sui cambi di camera")
        return out

    def tratto(self, i, p, lut):
        s = p["s"]
        cw, ch, x, y = self.finestra(s, p["zoom"], p.get("fx", 0.5))
        corr = s.get("_corr") or ""
        sw = s["_info"]["w"] or W
        if p.get("whip"):
            # arriva scorrendo di lato (curva che frena) col mosso orizzontale, poi resta ferma
            d, Tw = int(p["whip"]) * int(cw * 0.35), self.WHIP
            xe = f"'min(max(0,{x}+{d}*pow(max(0,1-t/{Tw}),2)),{sw - cw})'"
            filtri = [f"crop={cw}:{ch}:{xe}:{y}", f"scale={W}:{H}:flags=lanczos", f"fps={FPS}",
                      f"avgblur=sizeX=48:sizeY=1:enable='lt(t,{Tw * 0.55:.3f})'", f"avgblur=sizeX=18:sizeY=1:enable='between(t,{Tw * 0.55:.3f},{Tw:.3f})'"]
        else:
            filtri = [f"crop={cw}:{ch}:{x}:{y}", f"scale={W}:{H}:flags=lanczos", f"fps={FPS}"]
        if corr:
            filtri.append(corr)
        filtri.append(self.filtro_colore(lut))
        if p["flash"] and getattr(self, "FLASH_SUI_TAGLI", True):  # un fotogramma più luminoso sul salto: il jump cut diventa un accento voluto
            filtri.append(f"eq=brightness=0.18:contrast=1.05:enable='lt(t,{FOTOGRAMMA * 1.5:.3f})'")
        if "vignettatura" in set(self.p.get("effetti_globali") or []):
            filtri.append("vignette=PI/6")
        filtri.append(f"trim=duration={p['durata']:.4f},setpts=PTS-STARTPTS,setsar=1,format=yuv420p")
        out = os.path.join(self.tmp, f"th_{i:03d}.mkv")
        af = ("aformat=sample_rates=48000:channel_layouts=stereo,"
              + ("afade=t=in:d=0.012," if p.get("fade_in", True) else "")
              + ("" if p["contiguo"] else f"afade=t=out:st={max(0, p['durata'] - 0.015):.4f}:d=0.015,")
              + f"apad,atrim=duration={p['durata']:.4f}")
        self.ff(["-ss", f"{p['src_da']:.4f}", "-t", f"{p['durata'] + 0.1:.4f}", "-i", s["file"], "-vf", ",".join(filtri), "-af", af,
                 "-t", f"{p['durata']:.4f}"] + X264_INT + ["-c:a", "pcm_s16le", out], f"tratto {i + 1}")
        return out

    def parlato(self):
        """Trascrive, toglie i silenzi, monta le frasi (con punch zoom) e pulisce la voce: base comune dei formati parlati."""
        t0 = time.time()
        P = self.p
        # REEL AVATAR (4 dic, lavoro 43 uscito di 26 s su 48): il Regista metteva clip di stock AL POSTO di pezzi del video
        # avatar, e la voce di quei pezzi spariva. La voce dell'avatar resta SEMPRE intera, dall'inizio alla fine; lo stock
        # diventa b-roll sopra la voce, nel punto in cui il Regista lo voleva.
        av = [x for x in P["segmenti"] if re.match(r"avatar_\d+_\d+\.mp4$", str(x.get("nome") or ""))]
        if av and len({x.get("file") for x in av}) == 1 and (len(av) < len(P["segmenti"]) or len(av) > 1):
            sopra, attesa, fine_av = [], [], 0.0
            for x in P["segmenti"]:
                if x in av:
                    for p in attesa: sopra.append(dict(p, _da=fine_av, durata=min(float(p.get("durata") or 3), 4.0)))
                    attesa = []; fine_av = float(x.get("in", 0)) + float(x.get("durata", 0))
                else:
                    attesa.append(x)
            for p in attesa: sopra.append(dict(p, _da=fine_av, durata=min(float(p.get("durata") or 3), 4.0)))
            visti_f = set(); sopra = [p for p in sopra if not (p.get("file") in visti_f or visti_f.add(p.get("file")))]  # ogni ripresa una volta sola
            P["segmenti"] = [dict(av[0], **{"in": 0, "durata": 9999})]
            P["taglia_silenzi"] = False
            if sopra: P["broll"] = list(P.get("broll") or []) + sopra
            self.avvisa("editor", f"voce dell'avatar intera dall'inizio alla fine; {len(sopra)} riprese di stock messe sopra la voce")
        segmenti = [dict(s, _k=k) for k, s in enumerate(P["segmenti"])]
        for s in segmenti:
            s["_info"] = self.probe(s["file"])
            s["durata"] = min(float(s["durata"]), max(0.5, s["_info"]["dur"] - float(s.get("in", 0))))
            s["in"] = float(s.get("in", 0))
        # 4 dic (lavori 42, 55: "finisce a metà frase"): l'ultimo tratto arriva fino in fondo alla sua clip se ne mancano
        # pochi secondi (il Regista stima i tempi del copione; il video avatar vero dura un po' di più)
        if segmenti:
            u = segmenti[-1]; resto = u["_info"]["dur"] - u["in"] - u["durata"]
            if 0 < resto <= 4.0:
                u["durata"] = round(u["_info"]["dur"] - u["in"], 3)
                P["segmenti"][-1]["durata"] = u["durata"]
        # un tratto senza audio (es. una ripresa di stock messa per sbaglio dal Regista tra il parlato) non è parlato: si toglie
        # (4 dic 2026: "ffmpeg voce: Output file does not contain any stream")
        muti = [s for s in segmenti if not s["_info"].get("audio")]
        if muti and len(muti) < len(segmenti):
            segmenti = [s for s in segmenti if s["_info"].get("audio")]
            P["segmenti"] = [x for x in P["segmenti"] if self.probe(x["file"]).get("audio")]
            for k, s_ in enumerate(segmenti): s_["_k"] = k  # indici rinumerati: le parole puntano al tratto con "seg" (lavori 47/52/65/67: list index out of range)
            self.avvisa("editor", f"{len(muti)} tratti senza voce tolti dal parlato (erano riprese mute)")
        self.avvisa("sottotitoli", f"trascrivo parola per parola {len(segmenti)} tratti di parlato")
        parole = []
        for s in segmenti:
            parole += self.parole_clip(s)
        parole = self.correggi(parole)
        if len(parole) < 3:
            raise RuntimeError("nei tratti scelti non si sente parlare: il formato talking-head ha bisogno di una voce")
        righe = self.righe(parole)

        self.avvisa("editor", "tolgo i silenzi, trovo il viso e preparo un punch zoom a ogni frase")
        with ThreadPoolExecutor(PARALLELO) as ex:
            volti = list(ex.map(self.volto, segmenti))
        for s, v in zip(segmenti, volti):
            s["_volto"] = v
            q = self.fotogrammi(s["file"], s["in"], s["durata"], 4)
            s["_corr"] = self.correzione(q)
        if not any(volti):
            self.report.append("viso non riconosciuto: inquadratura e testi in posizione standard")

        # tratti: una frase ciascuno; le pause lunghe (oltre 0,6 s) spariscono. Margini larghi: i tempi delle parole di
        # Whisper sbagliano di qualche centesimo e un taglio stretto si mangia l'inizio o la fine delle parole.
        # Con "taglia_silenzi": false (es. avatar HeyGen, che non ha tempi morti) il parlato resta tutto intero.
        taglia = P.get("taglia_silenzi", True) is not False
        tratti, tagliati = [], 0.0
        for k, r in enumerate(righe):
            s = segmenti[r[0]["seg"]]
            da = r[0]["da"] - 0.14
            succ = righe[k + 1] if k + 1 < len(righe) else None
            contiguo = succ and succ[0]["seg"] == r[0]["seg"] and (not taglia or succ[0]["da"] - r[-1]["a"] < 0.6)
            a = (succ[0]["da"] - 0.14) if contiguo else r[-1]["a"] + (0.6 if succ is None else 0.28)
            if tratti and tratti[-1]["s"] is s and tratti[-1]["contiguo"]:
                da = tratti[-1]["src_a"]
            da = max(s["in"], da)
            a = min(s["in"] + s["durata"], a)
            if tratti and tratti[-1]["s"] is s and not tratti[-1]["contiguo"]:
                tagliati += max(0, da - tratti[-1]["src_a"])
            if a - da < 0.2:
                a = da + 0.2
            tratti.append({"s": s, "src_da": da, "src_a": a, "riga": r, "contiguo": bool(contiguo)})
        # tempi sul reel (allineati ai fotogrammi)
        t = 0.0
        for k, p in enumerate(tratti):
            if k and tratti[k - 1]["contiguo"]:  # attaccato al precedente: riparte esattamente da dove finiva (niente click)
                p["src_da"] = tratti[k - 1]["src_da"] + tratti[k - 1]["durata"]
            p["durata"] = max(FOTOGRAMMA * 4, a_griglia(p["src_a"] - p["src_da"]))
            p["fade_in"] = k == 0 or not tratti[k - 1]["contiguo"]
            p["reel_da"] = t
            t += p["durata"]
            p["zoom"] = self.ZOOM[k % len(self.ZOOM)]
            p["flash"] = k > 0 and not tratti[k - 1]["contiguo"]
            for w in p["riga"]:
                w["t0"] = p["reel_da"] + (w["da"] - p["src_da"])
                w["t1"] = p["reel_da"] + (w["a"] - p["src_da"])
        totale = t
        if (P.get("multicam") or getattr(self, "NOME", "") == "parole_dietro") and (self.ZOOM != [1.0] or getattr(self, "NOME", "") == "parole_dietro"):  # reel avatar: multicam sempre attiva
            self.avvisa("editor", "multicam: più camere virtuali dalla stessa ripresa, cambi con frustata sulle frasi")
            self.camere(tratti)
            if self.ZOOM != [1.0] and not P.get("cartelli"):
                P["cartelli"] = self.supers(tratti)
        self.report.append(f"talking-head: {len(tratti)} frasi, {tagliati:.1f} s di pause tolte")

        lut = self.crea_lut(P.get("look", "naturale_vivace"), min(0.75, float(P.get("intensita_look", 0.6))))
        self.avvisa("color", "grade leggero sul viso (pelle naturale) e bilanciamento del bianco")
        with ThreadPoolExecutor(PARALLELO) as ex:
            pezzi = list(ex.map(lambda a: self.tratto(a[0], a[1], lut), enumerate(tratti)))
        lista = os.path.join(self.tmp, "tratti.txt")
        with open(lista, "w") as f:
            f.write("".join(f"file '{x}'\n" for x in pezzi))
        unito = os.path.join(self.tmp, "parlato.mkv")
        self.ff(["-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", unito], "unisco le frasi")
        video = os.path.join(self.tmp, "parlato_v.mp4")
        voce = os.path.join(self.tmp, "voce.wav")
        self.ff(["-i", unito, "-map", "0:v", "-c:v", "copy", video], "video")
        self.ff(["-i", unito, "-map", "0:a", "-af", "highpass=f=80,afftdn=nf=-28,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2",
                 "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", voce], "pulizia voce")
        return t0, P, segmenti, righe, tratti, totale, video, voce, lut

    def monta(self, out_finale):
        t0, P, segmenti, righe, tratti, totale, video, voce, lut = self.parlato()

        # b-roll sulle parole chiave (il parlato continua sotto)
        tutte = [w for r in righe for w in r]
        broll = [b for b in (P.get("broll") or []) if b.get("file")]
        gancio_fine = self.fine_gancio(righe)
        eventi_sfx = [("boom", 0.0, 0.9)]
        self.pannello = None
        pan = P.get("pannello") or {}
        if pan.get("titolo") and (pan.get("punti") or pan.get("passi")):
            chiave = norm(pan.get("sulla_parola", ""))
            w = next((w for w in tutte if chiave and norm(w["testo"]).startswith(chiave) and w["t0"] >= gancio_fine), None)
            da = max(gancio_fine, (w["t0"] - 0.15) if w else gancio_fine)
            fine = totale - (2.4 if (P.get("cta") or {}).get("testo") else 0.2)
            a = min(fine, da + float(pan.get("durata") or 99))
            if a - da >= 2.5:
                self.pannello = (da, a)
            else:
                self.report.append("pannello non inserito: non c'è abbastanza parlato dopo il gancio")
        if broll:
            self.avvisa("vfx", f"inserisco {len(broll)} b-roll sulle parole chiave")
            usati, pos = [], 0
            for b in broll:
                chiave = norm(b.get("sulla_parola", ""))
                w = next((w for w in tutte[pos:] if chiave and norm(w["testo"]).startswith(chiave) and w["t0"] > gancio_fine), None)
                if not w:
                    self.report.append(f"b-roll non inserito: la parola \"{b.get('sulla_parola')}\" non si sente dopo il gancio")
                    continue
                pos = tutte.index(w) + 1
                da = max(gancio_fine, w["t0"] - 0.08)
                dur = min(float(b.get("durata", 2.0)), 3.5, totale - da - 0.3)
                if dur < 0.8 or any(da < u["a"] + 0.6 for u in usati):
                    continue
                if self.pannello and da < self.pannello[1] and da + dur > self.pannello[0]:
                    continue  # durante il pannello il b-roll coprirebbe il grafico
                b2 = dict(b, durata=dur, effetto=b.get("effetto") or "zoom_lento", rallenty=bool(b.get("rallenty")), _info=self.probe(b["file"]))
                usati.append({"da": da, "a": da + dur, "b": b2})
            if usati:
                with ThreadPoolExecutor(PARALLELO) as ex:
                    clip_b = list(ex.map(lambda a: self.pezzo(100 + a[0], a[1]["b"], lut, set()), enumerate(usati)))
                args, fc, prev = ["-i", video], [], "[0:v]"
                for k, (u, c) in enumerate(zip(usati, clip_b)):
                    args += ["-i", c]
                    fc.append(f"[{k + 1}:v]setpts=PTS+{u['da']:.3f}/TB[b{k}];{prev}[b{k}]overlay=eof_action=pass:enable='between(t,{u['da']:.3f},{u['a']:.3f})'[v{k}]")
                    prev = f"[v{k}]"
                    eventi_sfx.append(("whoosh", u["da"] - 0.18, 0.5))
                v2 = os.path.join(self.tmp, "parlato_broll.mp4")
                self.ff(args + ["-filter_complex", ";".join(fc), "-map", prev] + X264_INT + [v2], "b-roll")
                video = v2
                self.broll_usati = usati

        if self.pannello:
            video = self.con_pannello(video, pan, eventi_sfx)
        if P.get("schede"):
            video = self.con_schede(video, tutte, gancio_fine, totale, eventi_sfx)
        self.avvisa("sottotitoli", f"scrivo {len(righe)} righe di sottotitoli con il riquadro che segue la voce")
        ass = self.sottotitoli(righe, totale, segmenti)
        for k, p in enumerate(tratti[1:], 1):
            if p["flash"]:
                eventi_sfx.append(("pop", p["reel_da"], 0.6))
        mixwav = self.mix_sfx(voce, eventi_sfx, totale, os.path.join(self.tmp, "mix.wav"))
        self.avvisa("audio", "voce pulita (rumore, compressione), effetti sonori, volume a −14 LUFS")
        self.finale(video, ass, mixwav, totale, out_finale)
        rep = self.revisiona(out_finale)
        rep["secondi_di_lavoro"] = round(time.time() - t0)
        rep["formato"] = "talking_head"
        self.avvisa("revisore", f"controllo: {rep['durata']}s · {rep['lufs']} LUFS · {rep['mb']} MB" + (" · ⚠ " + "; ".join(rep["problemi"]) if rep["problemi"] else " · tutto ok"))
        return rep

    def con_pannello(self, video, pan, eventi_sfx):
        """Explainer: il pannello animato scende sulla metà alta, il viso si sposta nella metà bassa."""
        da, a = self.pannello
        col = self.p.get("colori") or {}
        props = {"chip": str(pan.get("chip") or "TIP")[:14], "titolo": str(pan["titolo"])[:70], "tipo": pan.get("tipo") or "line",
                 "punti": pan.get("punti") or [], "passi": pan.get("passi") or None, "unita": pan.get("unita") or "", "badge": pan.get("badge") or None,
                 "accento": col.get("accento") or "#D97757", "tema": pan.get("tema") or "dark", "durata": round(a - da, 2), "grafico_in": 0.6}
        self.avvisa("vfx", f"disegno il pannello animato \"{props['titolo']}\" ({props['tipo']}) con Remotion")
        mov = render_pannello(props, os.path.join(self.tmp, "pannello.mov"), self.avvisa)
        y0 = int(min(max(0, H * 0.36 - 200), H // 2))  # il viso (al 36% dell'altezza) finisce nella parte alta della metà bassa
        out = os.path.join(self.tmp, "parlato_pannello.mp4")
        fc = (f"[0:v]split[f][c];[c]crop={W}:{H // 2}:0:{y0}[cam];[f]crop={W}:{H // 2}:0:0,gblur=sigma=30,eq=brightness=-0.2[alto];"
              f"[alto][cam]vstack[div];[0:v][div]overlay=0:0:enable='between(t,{da:.3f},{a:.3f})'[v1];"
              f"[1:v]setpts=PTS+{da:.3f}/TB,format=yuva420p[p];[v1][p]overlay=0:0:eof_action=pass:format=auto:enable='between(t,{da:.3f},{a + 0.05:.3f})'[v]")
        self.ff(["-i", video, "-i", mov, "-filter_complex", fc, "-map", "[v]"] + X264_INT + [out], "pannello")
        eventi_sfx += [("whoosh", da - 0.15, 0.6), ("tick", da + 2.1, 0.7)]
        self.report.append(f"pannello {props['tipo']} da {da:.1f}s a {a:.1f}s")
        return out

    def scheda_png(self, k, sc):
        """Foto/screenshot come cartolina: bordo bianco, angoli tondi, ombra, leggermente ruotata, etichetta colorata sopra."""
        from PIL import Image, ImageDraw, ImageFilter, ImageFont
        im = Image.open(sc["file"]).convert("RGB")
        mw, mh = 330, 470
        r = min(mw / im.width, mh / im.height)
        im = im.resize((max(1, int(im.width * r)), max(1, int(im.height * r))), Image.LANCZOS)
        b = 12
        tela = Image.new("RGBA", (im.width + 2 * b, im.height + 2 * b), (255, 255, 255, 255))
        tela.paste(im, (b, b))
        m = Image.new("L", tela.size, 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, tela.width - 1, tela.height - 1], radius=16, fill=255)
        tela.putalpha(m)
        et = str(sc.get("etichetta") or "").strip()[:16]
        alto = 0
        if et:
            fp = self.font_file(800) if hasattr(self, "font_file") else None
            try:
                fnt = ImageFont.truetype(fp or os.environ.get("FONT_RISERVA", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"), 34)
            except Exception:
                fnt = ImageFont.load_default()
            tw = int(ImageDraw.Draw(tela).textlength(et, font=fnt)) + 34
            col = sc.get("colore") or ("#E8327A" if k % 2 == 0 else "#2F8CE0")
            chip = Image.new("RGBA", (tw, 52), (0, 0, 0, 0))
            ImageDraw.Draw(chip).rounded_rectangle([0, 0, tw - 1, 51], radius=12, fill=col)
            ImageDraw.Draw(chip).text((17, 6), et, font=fnt, fill="white")
            alto = 40
            nuova = Image.new("RGBA", (max(tela.width, tw + 20), tela.height + alto), (0, 0, 0, 0))
            nuova.paste(tela, (0, alto), tela)
            nuova.paste(chip, (nuova.width - tw - 6, 0), chip)
            tela = nuova
        ang = float(sc.get("rotazione", (-6 if sc.get("lato") == "sx" else 6)))
        tela = tela.rotate(ang, resample=Image.BICUBIC, expand=True)
        ombra = Image.new("RGBA", (tela.width + 60, tela.height + 60), (0, 0, 0, 0))
        sag = Image.new("L", tela.size, 0)
        sag.paste(tela.split()[3].point(lambda a: 120 if a > 0 else 0), (0, 0))
        ombra.paste((0, 0, 0, 255), (34, 42), sag)
        ombra = ombra.filter(ImageFilter.GaussianBlur(16))
        ombra.paste(tela, (30, 30), tela)
        out = os.path.join(self.tmp, f"scheda_{k:02d}.png")
        ombra.save(out)
        return out, ombra.width, ombra.height

    def con_schede(self, video, tutte, gancio_fine, totale, eventi_sfx):
        """Cartoline (foto, screenshot, prima/dopo) che entrano sulle parole chiave, ai lati della testa, sopra il parlato."""
        usate, pos = [], 0
        for k, sc in enumerate((self.p.get("schede") or [])[:8]):
            if not sc.get("file"):
                continue
            chiave = norm(sc.get("sulla_parola", ""))
            w = next((w for w in tutte[pos:] if chiave and norm(w["testo"]).startswith(chiave) and w["t0"] >= gancio_fine - 0.5), None)
            if not w:
                self.report.append(f"scheda non inserita: la parola \"{sc.get('sulla_parola')}\" non si sente")
                continue
            pos = tutte.index(w) + 1
            da = max(0.3, w["t0"] - 0.1)
            dur = min(float(sc.get("durata") or 2.6), 7.0, totale - da - 0.2)
            if dur < 0.8:
                continue
            png, pw, ph = self.scheda_png(k, sc)
            lato = sc.get("lato") or ("dx" if k % 2 == 0 else "sx")
            x = W - pw - 10 if lato == "dx" else 10
            y = int(SICURO_ALTO + 140)
            usate.append({"png": png, "da": da, "a": da + dur, "x": x, "y": y})
            eventi_sfx.append(("pop", da, 0.7))
        if not usate:
            return video
        self.avvisa("vfx", f"inserisco {len(usate)} cartoline (foto e screenshot) sulle parole chiave")
        args, fc, prev = ["-i", video], [], "[0:v]"
        for k, u in enumerate(usate):
            d = u["a"] - u["da"]
            args += ["-loop", "1", "-t", f"{d:.3f}", "-i", u["png"]]
            fc.append(f"[{k + 1}:v]format=rgba,fade=t=in:st=0:d=0.14:alpha=1,fade=t=out:st={max(0, d - 0.2):.3f}:d=0.2:alpha=1,setpts=PTS+{u['da']:.3f}/TB[s{k}];"
                      f"{prev}[s{k}]overlay={u['x']}:{u['y']}:eof_action=pass:enable='between(t,{u['da']:.3f},{u['a']:.3f})'[v{k}]")
            prev = f"[v{k}]"
        out = os.path.join(self.tmp, "parlato_schede.mp4")
        self.ff(args + ["-filter_complex", ";".join(fc), "-map", prev] + X264_INT + [out], "cartoline")
        self.report.append(f"{len(usate)} cartoline inserite")
        return out

    def fine_gancio(self, righe):
        g = self.p.get("gancio") or {}
        n = int(g.get("righe") or 0) if isinstance(g, dict) else 0
        if not n:  # di base: la prima frase (fino al primo punto o ~2,6 s, max 6 parole)
            parole, n = 0, 0
            for r in righe:
                n += 1
                parole += len(r)
                if re.search(r"[.!?]$", r[-1]["testo"]) or r[-1]["t1"] > 2.6 or parole >= 5:
                    break
        self._righe_gancio = max(1, min(n, len(righe)))
        return righe[self._righe_gancio - 1][-1]["t1"] + 0.15

    def sottotitoli(self, righe, totale, segmenti):
        P = self.p
        fnt = (P.get("font") or {})
        famiglia = self.font(fnt.get("testi") or "Montserrat", 800)
        col = P.get("colori") or {}
        bianco = self.ass_colore(col.get("testo", "#FFFFFF"))
        acc_hex = col.get("accento") or "#D97757"
        acc = self.ass_colore(acc_hex)
        giallo = self.ass_colore(col.get("evidenzia") or "#FFD84D")
        piccoli = (P.get("sottotitoli") or {}).get("stile") == "piccoli_alto"  # come nei video "talking head educativi": piccoli, in alto, i concetti nei cartelli
        DIM, DIM_G = (54 if piccoli else 84), 118
        largo = self.misura_font(famiglia, 800, DIM)
        largo_g = self.misura_font(famiglia, 800, DIM_G)
        # posizioni: sottotitoli sotto il mento, gancio sopra la testa, sempre nelle zone sicure
        v = next((s["_volto"] for s in segmenti if s.get("_volto")), None)
        if v:
            s0 = segmenti[0]
            cw, ch, x, y = self.finestra(s0, 1.0)
            sh = s0["_info"]["h"] or H
            alto_viso = ((v["cy"] - v["fh"] * 0.75) * sh - y) / ch * H
            mento = ((v["cy"] + v["fh"] * 0.62) * sh - y) / ch * H
            y_sub = int(min(max(mento + 150, 1100), SICURO_PULSANTI - 90))
            y_gancio = int(min(max(alto_viso - 130, SICURO_ALTO + 120), 760))
            if alto_viso - 130 < SICURO_ALTO + 60:  # testa troppo in alto: il gancio va sotto, al posto dei sottotitoli
                y_gancio = y_sub
        else:
            y_sub, y_gancio = 1330, 470
        pulisci = lambda t: str(t).replace("\\", "").replace("{", "(").replace("}", ")")
        evid = {norm(x) for x in (P.get("evidenzia") or []) + ((P.get("gancio") or {}).get("evidenzia") or []) if norm(x)}
        ev = []
        n_g = getattr(self, "_righe_gancio", 1)
        # gancio: le prime frasi grandi sopra la testa, parola per parola, con la parola chiave in giallo
        g_parole = [w for r in righe[:n_g] for w in r]
        testo_g = (P.get("gancio") or {}).get("testo")
        fine_g = g_parole[-1]["t1"] + 0.25
        if testo_g:  # testo scritto dal Copy (resta tutto insieme)
            ev.append(f"Dialogue: 4,{self.tempo_ass(0)},{self.tempo_ass(fine_g)},G,,0,0,0,,{{\\an5\\pos(540,{y_gancio})\\fscx60\\fscy60\\t(0,140,\\fscx106\\fscy106)\\t(140,240,\\fscx100\\fscy100)\\fad(0,180)}}{pulisci(testo_g).upper()}")
        else:
            righe_g, cur = [], []
            for w in g_parole:  # a capo entro 920 px
                if cur and largo_g(" ".join(x["testo"].upper() for x in cur + [w])) > 920:
                    righe_g.append(cur)
                    cur = []
                cur.append(w)
            if cur:
                righe_g.append(cur)
            for j, rg in enumerate(righe_g):
                yy = y_gancio + int((j - (len(righe_g) - 1) / 2) * DIM_G * 1.05)
                pezzi = []
                for w in rg:
                    t0 = max(0, int((w["t0"]) * 1000))
                    c = f"\\c{giallo}" if norm(w["testo"]) in evid else ""
                    pezzi.append(f"{{\\alpha&HFF&{c}\\t({t0},{t0 + 1},\\alpha&H00&)\\fscx55\\fscy55\\t({t0},{t0 + 130},\\fscx108\\fscy108)\\t({t0 + 130},{t0 + 220},\\fscx100\\fscy100)}}{pulisci(w['testo']).upper()}{{\\c{bianco}}}")
                ev.append(f"Dialogue: 4,{self.tempo_ass(0)},{self.tempo_ass(fine_g)},G,,0,0,0,,{{\\an5\\pos(540,{yy})\\fad(0,180)}}{' '.join(pezzi)}")
        # sottotitoli: una riga (1-3 parole) alla volta, il riquadro colorato scivola sotto la parola detta
        pad_x, alt_box = 18, int(DIM * 1.12)
        prec_box = None
        for k, r in enumerate(righe[n_g:], n_g):
            prossima = righe[k + 1][0]["t0"] if k + 1 < len(righe) else totale
            da, a = r[0]["t0"] - 0.02, min(prossima - 0.02, r[-1]["t1"] + 0.45, totale)
            parole_r = [pulisci(w["testo"]).upper() for w in r]
            larghe = [largo(p) for p in parole_r]
            spazio = largo(" ")
            tot = sum(larghe) + spazio * (len(r) - 1)
            x = 540 - tot / 2
            centri = []
            for lw in larghe:
                centri.append(x + lw / 2)
                x += lw + spazio
            testo = " ".join((f"{{\\c{giallo}}}{p}{{\\c{bianco}}}" if norm(w["testo"]) in evid else p) for p, w in zip(parole_r, r))
            pan = getattr(self, "pannello", None)
            y_r = (SICURO_PULSANTI - 90) if pan and pan[0] - 0.05 <= da < pan[1] else y_sub
            if piccoli:
                y_r = SICURO_ALTO + 30
                testo = " ".join((f"{{\\c{giallo}}}{pulisci(w['testo'])}{{\\c{bianco}}}" if norm(w["testo"]) in evid else pulisci(w["testo"])) for w in r)
                ev.append(f"Dialogue: 3,{self.tempo_ass(da)},{self.tempo_ass(a)},S,,0,0,0,,{{\\an5\\pos(540,{y_r})\\fad(60,0)}}{testo}")
                continue
            ev.append(f"Dialogue: 3,{self.tempo_ass(da)},{self.tempo_ass(a)},S,,0,0,0,,{{\\an5\\pos(540,{y_r})\\fscx86\\fscy86\\t(0,90,\\fscx100\\fscy100)}}{testo}")
            for j, w in enumerate(r):
                b0 = w["t0"]
                b1 = r[j + 1]["t0"] if j + 1 < len(r) else a
                bw, cx = larghe[j] + 2 * pad_x, centri[j]
                if j and prec_box:  # scivola dalla parola prima
                    (px, pw) = prec_box
                    sx = 100 * pw / bw
                    ev.append(f"Dialogue: 2,{self.tempo_ass(b0)},{self.tempo_ass(b1)},Box,,0,0,0,,{{\\an5\\move({px:.0f},{y_r},{cx:.0f},{y_r},0,90)\\fscx{sx:.0f}\\t(0,90,\\fscx100)\\c{acc}\\p1}}{self.rettangolo(bw, alt_box)}")
                else:
                    ev.append(f"Dialogue: 2,{self.tempo_ass(b0)},{self.tempo_ass(b1)},Box,,0,0,0,,{{\\an5\\pos({cx:.0f},{y_r})\\fscx70\\fscy70\\t(0,80,\\fscx100\\fscy100)\\c{acc}\\p1}}{self.rettangolo(bw, alt_box)}")
                prec_box = (cx, bw)
            prec_box = None
        # cartelli: 1-4 parole chiave grandi, su una fascia colorata inclinata, che entrano quando la parola si sente
        tutte_w = [w for r in righe for w in r]
        y_c = (SICURO_ALTO + 115) if piccoli else y_gancio
        cartelli, presi = [], set()
        for c in (P.get("cartelli") or [])[:12]:
            chiave = norm(c.get("sulla_parola", "")) or norm(str(c.get("testo", "")).split(" ")[0])
            w = next((w for w in tutte_w if chiave and id(w) not in presi and norm(w["testo"]).startswith(chiave) and w["t0"] >= fine_g - 0.3), None)
            if not w or not str(c.get("testo") or "").strip():
                self.report.append(f"cartello non inserito: la parola \"{c.get('sulla_parola')}\" non si sente")
                continue
            presi.add(id(w))
            cartelli.append((w["t0"] - 0.05, c))
        cartelli.sort(key=lambda x: x[0])
        for j, (da, c) in enumerate(cartelli):
            a = min(da + float(c.get("durata") or 1.7), cartelli[j + 1][0] - 0.05 if j + 1 < len(cartelli) else totale - 0.1)
            if a - da < 0.5:
                continue
            testo_c = pulisci(c["testo"])[:34]
            stile_c = c.get("stile") or "fascia"
            col_c = self.ass_colore({"blu": "#2F8CE0", "rosa": "#E8327A", "verde": "#22A55B"}.get(c.get("colore"), c.get("colore") if str(c.get("colore", "")).startswith("#") else acc_hex))
            rot = -3 if j % 2 == 0 else 2
            larg = self.misura_font(famiglia, 800, 92)(testo_c.upper()) + 56
            k = min(100, int(900 / max(1, larg) * 100))  # i cartelli lunghi si rimpiccioliscono per stare in 900 px
            entra = f"\\fscx{int(k * .4)}\\fscy{int(k * .4)}\\t(0,120,\\fscx{int(k * 1.08)}\\fscy{int(k * 1.08)})\\t(120,200,\\fscx{k}\\fscy{k})\\fad(0,120)"
            if stile_c == "fascia":
                ev.append(f"Dialogue: 6,{self.tempo_ass(da)},{self.tempo_ass(a)},Box,,0,0,0,,{{\\an5\\pos(540,{y_c})\\frz{rot}{entra}\\c{col_c}\\p1}}{self.rettangolo(larg, 118, 10)}")
            barrato = "\\s1" if stile_c == "barrato" else ""
            ev.append(f"Dialogue: 7,{self.tempo_ass(da)},{self.tempo_ass(a)},C,,0,0,0,,{{\\an5\\pos(540,{y_c})\\frz{rot}{barrato}{entra}}}{testo_c.upper()}")
        if cartelli:
            self.report.append(f"{len(cartelli)} cartelli con le parole chiave")
        # CTA finale
        cta = P.get("cta") or {}
        if cta.get("testo"):
            a = max(0.0, totale - float(cta.get("secondi", 2.2)))
            ev.append(f"Dialogue: 5,{self.tempo_ass(a)},{self.tempo_ass(totale)},CTA,,0,0,0,,{{\\an5\\pos(540,{SICURO_BASSO - 60})\\fscx70\\fscy70\\t(0,140,\\fscx100\\fscy100)\\fad(120,0)}}{pulisci(cta['testo'])}")
        stili = [f"G,{famiglia},{DIM_G},{bianco},{bianco},&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,7,4,5,60,60,0,1",
                 f"S,{famiglia},{DIM},{bianco},{bianco},&H00000000,&H78000000,-1,0,0,0,100,100,0,0,1,5,3,5,60,60,0,1",
                 f"Box,{famiglia},{DIM},{acc},{acc},&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1",
                 f"C,{famiglia},92,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,4,3,5,40,40,0,1",
                 f"CTA,{famiglia},64,&H00FFFFFF,&H00FFFFFF,{acc},{acc},-1,0,0,0,100,100,0,0,3,22,0,5,60,60,0,1"]
        path = os.path.join(self.tmp, "sottotitoli.ass")
        with open(path, "w", encoding="utf-8") as f:
            f.write(self.intestazione_ass(stili) + "\n".join(ev) + "\n")
        self.posizioni = {"sottotitoli_y": y_sub, "gancio_y": y_gancio}
        return path


# ====================================================================== CAROSELLO → REEL
class Carosello(_Base):
    senza_voce = True

    def slide_png(self, k, s):
        """Fotogramma completo della slide: sfondo sfocato e scurito + slide intera con ombra e angoli arrotondati."""
        from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
        im = Image.open(s["file"]).convert("RGB")
        sfondo = im.copy()
        r = max(W / sfondo.width, H / sfondo.height)
        sfondo = sfondo.resize((int(sfondo.width * r) + 1, int(sfondo.height * r) + 1), Image.LANCZOS)
        sfondo = sfondo.crop(((sfondo.width - W) // 2, (sfondo.height - H) // 2, (sfondo.width - W) // 2 + W, (sfondo.height - H) // 2 + H))
        sfondo = ImageEnhance.Brightness(sfondo.filter(ImageFilter.GaussianBlur(45))).enhance(0.55)
        # la slide resta intera, dentro la zona sicura (tra le barre in alto e la caption in basso)
        max_w, max_h = 960, SICURO_BASSO - SICURO_ALTO - 150
        r = min(max_w / im.width, max_h / im.height)
        fw, fh = int(im.width * r), int(im.height * r)
        fg = im.resize((fw, fh), Image.LANCZOS)
        cx, cy = W // 2, SICURO_ALTO + 60 + (SICURO_BASSO - SICURO_ALTO - 60) // 2
        x0, y0 = cx - fw // 2, cy - fh // 2
        ombra = Image.new("L", (W, H), 0)
        ImageDraw.Draw(ombra).rounded_rectangle([x0 + 6, y0 + 24, x0 + fw + 6, y0 + fh + 30], radius=28, fill=170)
        ombra = ombra.filter(ImageFilter.GaussianBlur(28))
        sfondo.paste(Image.new("RGB", (W, H), (0, 0, 0)), (0, 0), ombra)
        maschera = Image.new("L", (fw, fh), 0)
        ImageDraw.Draw(maschera).rounded_rectangle([0, 0, fw - 1, fh - 1], radius=24, fill=255)
        sfondo.paste(fg, (x0, y0), maschera)
        out = os.path.join(self.tmp, f"slide_{k:02d}.png")
        sfondo.save(out)
        return out

    def clip_slide(self, k, s, lut):
        png = self.slide_png(k, s)
        d = float(s["_dur"])
        n = int(round(d * FPS))
        out = os.path.join(self.tmp, f"slide_{k:02d}.mp4")
        filtri = [f"zoompan=z='1+0.045*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS}"]
        if lut:
            filtri.append(self.filtro_colore(lut))
        filtri.append(f"trim=duration={d:.3f},setsar=1,format=yuv420p")
        self.ff(["-loop", "1", "-framerate", str(FPS), "-t", f"{d:.3f}", "-i", png, "-vf", ",".join(filtri)] + X264_INT + [out], f"slide {k + 1}")
        return out

    def monta(self, out_finale):
        t0 = time.time()
        P = self.p
        slide = [dict(s) for s in P["slide"] if s.get("file")]
        if len(slide) < 2:
            raise RuntimeError("servono almeno 2 slide per un carosello")
        for s in slide:
            parole = len(str(s.get("testo_slide") or "").split())
            s["_dur"] = max(1.8, float(s.get("durata") or 2.2), parole / 8)
        lut = self.crea_lut(P["look"], float(P.get("intensita_look", 0.5))) if P.get("look") and P.get("look") != "nessuno" else None
        self.avvisa("vfx", f"preparo {len(slide)} slide: sfondo sfocato, ombra e push-in lento")
        with ThreadPoolExecutor(PARALLELO) as ex:
            clip = list(ex.map(lambda a: self.clip_slide(a[0], a[1], lut), enumerate(slide)))
        video, totale, inizi, _ = self.assembla(clip, [{}] + [{"transizione_in": "slide"}] * (len(slide) - 1))
        self.avvisa("sottotitoli", "barre di avanzamento, gancio e call to action")
        ass = self.grafiche(slide, inizi, totale)
        silenzio = os.path.join(self.tmp, "silenzio.wav")
        self.ff(["-f", "lavfi", "-t", f"{totale:.3f}", "-i", "anullsrc=r=48000:cl=stereo", "-c:a", "pcm_s16le", silenzio], "silenzio")
        eventi = []
        for t in inizi[1:]:
            eventi += [("whoosh", t - 0.15, 0.55), ("tick", t + 0.2, 0.8)]
        mixwav = self.mix_sfx(silenzio, eventi, totale, os.path.join(self.tmp, "mix.wav"))
        self.avvisa("audio", "whoosh e tick a ogni cambio slide (la musica la metti da Instagram)")
        self.finale(video, ass, mixwav, totale, out_finale, normalizza=False)
        rep = self.revisiona(out_finale)
        rep["secondi_di_lavoro"] = round(time.time() - t0)
        rep["formato"] = "carosello"
        self.avvisa("revisore", f"controllo: {rep['durata']}s · {rep['mb']} MB" + (" · ⚠ " + "; ".join(rep["problemi"]) if rep["problemi"] else " · tutto ok"))
        return rep

    def grafiche(self, slide, inizi, totale):
        P = self.p
        famiglia = self.font((P.get("font") or {}).get("testi") or "Montserrat", 800)
        acc = self.ass_colore((P.get("colori") or {}).get("accento") or "#D97757")
        n = len(slide)
        x0, x1, gap, y, hh = 60, 1020, 10, SICURO_ALTO + 30, 8
        bw = (x1 - x0 - gap * (n - 1)) / n
        ev = []
        fine = [inizi[k + 1] if k + 1 < n else totale for k in range(n)]
        for k in range(n):
            x = x0 + k * (bw + gap)
            ev.append(f"Dialogue: 1,{self.tempo_ass(0)},{self.tempo_ass(totale)},Barra,,0,0,0,,{{\\an7\\pos({x:.0f},{y})\\alpha&H99&\\p1}}{self.rettangolo(bw, hh, 4)}")
            if k > 0:  # piene dopo
                ev.append(f"Dialogue: 2,{self.tempo_ass(fine[k - 1] if k else 0)},{self.tempo_ass(totale)},Barra,,0,0,0,,{{\\an7\\pos({x0 + (k - 1) * (bw + gap):.0f},{y})\\p1}}{self.rettangolo(bw, hh, 4)}")
            dur = int((fine[k] - inizi[k]) * 1000)
            ev.append(f"Dialogue: 2,{self.tempo_ass(inizi[k])},{self.tempo_ass(fine[k])},Barra,,0,0,0,,{{\\an7\\pos({x:.0f},{y})\\fscx0\\t(0,{dur},\\fscx100)\\p1}}{self.rettangolo(bw, hh, 4)}")
        pulisci = lambda t: str(t).replace("\\", "").replace("{", "(").replace("}", ")")
        g = (P.get("gancio") or {}).get("testo")
        if g:
            ev.append(f"Dialogue: 5,{self.tempo_ass(0.1)},{self.tempo_ass(fine[0] - 0.1)},Pill,,0,0,0,,{{\\an5\\pos(540,{SICURO_BASSO - 50})\\fscx70\\fscy70\\t(0,140,\\fscx100\\fscy100)\\fad(100,120)}}{pulisci(g)}")
        cta = (P.get("cta") or {}).get("testo")
        if cta:
            ev.append(f"Dialogue: 5,{self.tempo_ass(inizi[-1] + 0.3)},{self.tempo_ass(totale)},CTA,,0,0,0,,{{\\an5\\pos(540,{SICURO_BASSO - 50})\\fscx70\\fscy70\\t(0,140,\\fscx100\\fscy100)\\fad(100,0)}}{pulisci(cta)}")
        stili = [f"Barra,{famiglia},20,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1",
                 f"Pill,{famiglia},60,&H00FFFFFF,&H00FFFFFF,&H40101010,&H40101010,-1,0,0,0,100,100,0,0,3,22,0,5,60,60,0,1",
                 f"CTA,{famiglia},62,&H00FFFFFF,&H00FFFFFF,{acc},{acc},-1,0,0,0,100,100,0,0,3,22,0,5,60,60,0,1"]
        path = os.path.join(self.tmp, "grafiche.ass")
        with open(path, "w", encoding="utf-8") as f:
            f.write(self.intestazione_ass(stili) + "\n".join(ev) + "\n")
        return path


# ====================================================================== SPLIT EDUCATIVO (grafiche animate sopra, persona sotto)
TIPI_SCENA = {"titolo", "numero", "sito", "terminale", "contatore", "lista", "confronto", "card", "chat", "barre", "riepilogo", "oggetto"}
EFFETTI_SPLIT = {"scrivi", "cornice", "cursore", "coriandoli", "fantasma", "icone", "lente", "successo", "scossa", "dietro", "esce", "adesivo"}
EFFETTI_ADDOSSO = {"dietro", "esce", "adesivo"}  # servono il ritaglio della persona
# effetti di base per tipo (uguali a grafiche/src/Effetti.tsx): servono anche qui per mettere i suoni giusti
EFFETTI_BASE = {"titolo": ["scrivi", "icone"], "numero": ["fantasma", "coriandoli", "icone"], "sito": ["cursore", "icone"], "terminale": ["icone", "successo"],
                "contatore": ["coriandoli", "scossa"], "lista": ["lente", "icone"], "confronto": ["cursore"], "card": ["cornice", "cursore", "icone"],
                "chat": ["icone"], "barre": ["scossa", "icone"], "riepilogo": ["coriandoli", "successo"], "oggetto": ["cornice", "icone"]}
PALETTE_BASE = {"fondo": "#F1EFEA", "inchiostro": "#17171A", "accento": "#0E9F9A", "secondario": "#CFE9E7", "tenue": "rgba(23,23,26,0.09)"}


def installa_grafiche(avvisa=None):
    if not os.path.isdir(os.path.join(GRAFICHE, "node_modules", "remotion")):
        if avvisa:
            avvisa("vfx", "preparo il motore grafico (Remotion), solo la prima volta")
        p = subprocess.run(["npm", "install", "--no-audit", "--no-fund", "--loglevel=error"], cwd=GRAFICHE, capture_output=True, text=True, timeout=900)
        if p.returncode != 0:
            raise RuntimeError("installazione Remotion non riuscita: " + p.stderr[-300:])


def screenshot_sito(url, out):
    """Schermata vera del sito citato (Chrome senza finestra del runner GitHub)."""
    for exe in ("google-chrome", "chromium-browser", "chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"):
        try:
            p = subprocess.run([exe, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--window-size=1280,900",
                                "--virtual-time-budget=6000", f"--screenshot={out}", url], capture_output=True, text=True, timeout=60)
            if os.path.exists(out) and os.path.getsize(out) > 5000:
                return True
        except Exception:
            continue
    return False


def ritaglia_persona(video, out_webm, avvisa=None):
    """Ritaglio della persona fotogramma per fotogramma (MediaPipe, gratis, su CPU): video con trasparenza (WebM VP9 + alfa)
    per gli effetti "addosso": scritta dietro, persona che esce dal riquadro, adesivo. Se qualcosa non va torna None
    e il reel si monta lo stesso senza questi effetti."""
    try:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "mediapipe==0.10.14"], capture_output=True, timeout=600)
        import mediapipe as mp
        import cv2
    except Exception as e:
        if avvisa:
            avvisa("vfx", f"ritaglio della persona non disponibile ({e}): niente effetti addosso")
        return None
    info = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate", "-of", "csv=p=0", video],
                          capture_output=True, text=True).stdout.strip().split(",")
    w, h = int(info[0]), int(info[1])
    fps = info[2] if len(info) > 2 else "30"
    sw, sh = 384, int(round(384 * h / w / 2) * 2)  # la maschera si calcola piccola (veloce) e poi si ingrandisce
    if avvisa:
        avvisa("vfx", "ritaglio la persona fotogramma per fotogramma (per gli effetti addosso)")
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={sw}:{sh}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    maschera = os.path.splitext(out_webm)[0] + "_maschera.mkv"
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{sw}x{sh}", "-r", fps, "-i", "-",
                            "-vf", f"scale={w}:{h}:flags=bicubic", "-c:v", "ffv1", maschera], stdin=subprocess.PIPE)
    seg = mp.solutions.selfie_segmentation.SelfieSegmentation(model_selection=0)
    prec = None
    try:
        while True:
            buf = dec.stdout.read(sw * sh * 3)
            if len(buf) < sw * sh * 3:
                break
            fr = np.frombuffer(buf, np.uint8).reshape(sh, sw, 3)
            m = seg.process(fr).segmentation_mask
            if m is None:
                m = np.zeros((sh, sw), np.float32)
            m = cv2.GaussianBlur(m, (5, 5), 0)
            if prec is not None:
                m = 0.6 * m + 0.4 * prec  # meno sfarfallio sui bordi
            prec = m
            a = np.clip((m - 0.35) / 0.3, 0, 1)  # bordo morbido ma deciso
            enc.stdin.write((a * 255).astype(np.uint8).tobytes())
    finally:
        enc.stdin.close(); enc.wait(); dec.wait()
    p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", maschera, "-filter_complex", "[0:v][1:v]alphamerge,format=yuva420p",
                        "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "34", "-deadline", "realtime", "-cpu-used", "8", "-row-mt", "1", out_webm],
                       capture_output=True, text=True, timeout=1800)
    if p.returncode != 0 or not os.path.exists(out_webm):
        if avvisa:
            avvisa("vfx", "ritaglio della persona non riuscito: niente effetti addosso")
        return None
    return out_webm


class SplitGrafico(TalkingHead):
    """Sopra: foglio color carta con le grafiche animate (Remotion) che seguono il discorso; al centro il sottotitolo a
    pillola nera; sotto la persona che parla. Colori e font arrivano dalla "palette" scelta dal Regista per l'argomento."""
    ZOOM = [1.0]  # niente punch: la persona sta ferma nel suo riquadro, il movimento lo fanno le grafiche
    COMPOSIZIONE = "Split"
    RITAGLIO_SEMPRE = False
    NOME = "split_grafico"

    def broll_dietro(self, P, righe, totale, lut, scene, pub, sigla):
        """B-roll a tutto schermo sulle parole che si possono MOSTRARE (le mosse, gli oggetti di cui si parla): mai nel gancio,
        mai sulla chiusura, almeno 1,5 s tra uno e l'altro, al massimo 6, senza zoom. Johnny resta in un cerchio piccolo in alto.
        Se cade su un capitolo (una mossa), sopra il b-roll compare il titolo grande della mossa."""
        tutte = [w for r in righe for w in r]
        gancio = self.fine_gancio(righe)
        fine = min([x["da"] for x in scene if x["tipo"] == "riepilogo"] + [totale]) - 0.4
        caps = [x for x in scene if x["pieno"] and x["tipo"] != "riepilogo"]
        out, pos = [], 0
        for b in [b for b in (P.get("broll") or []) if b.get("file")][:8]:
            chiave = norm(str(b.get("sulla_parola", "")).split(" ")[0])
            if b.get("_da") is not None:  # stock tolto dal parlato dell'avatar: va sopra la voce dove il Regista lo aveva messo
                w = next((w for w in tutte[pos:] if w["t0"] >= max(float(b["_da"]) - 0.2, 3.7) and w["t0"] > gancio), None)  # mai sotto il titolo del gancio
            else:
                w = next((w for w in tutte[pos:] if chiave and norm(w["testo"]).startswith(chiave) and w["t0"] > gancio), None)
            if not w:
                self.report.append(f"b-roll non inserito: \"{b.get('sulla_parola')}\" non si sente dopo il gancio")
                continue
            pos = tutte.index(w) + 1
            da = max(gancio, w["t0"] - 0.08)
            # la ripresa resta finche' Johnny la SPIEGA: su una mossa fino alla mossa dopo (si passa da una ripresa all'altra
            # senza tornare in camera), altrimenti fino a fine frase
            cap = next(((i, c) for i, c in enumerate(caps) if da - 0.6 <= c["da"] <= da + 1.5), None)
            if out and da < out[-1]["a"] - 0.05:
                continue
            if out and not cap and da < out[-1]["a"] + 1.5:  # fuori dalle mosse: 1,5 s di stacco
                continue
            if cap:
                dopo = [c["da"] - 0.08 for c in caps if c["da"] > cap[1]["da"] + 0.5] + [fine]
                spiega = dopo[0]
            else:
                k0 = tutte.index(w)
                spiega = next((x["t1"] for j, x in enumerate(tutte[k0:], k0)
                               if re.search(r"[.!?]$", x["testo"]) or (j + 1 < len(tutte) and tutte[j + 1]["t0"] - x["t1"] > 0.4)), fine)
            info = self.probe(b["file"])
            resta = max(0.0, float(info.get("dur") or 99) - float(b.get("in") or 0) - 0.1)
            dur = min(6.0, resta, fine - da, max(float(b.get("durata") or 2.5), spiega - da))
            if dur < 1.2 or len(out) >= 6:
                continue
            k = len(out)
            f = self.pezzo(200 + k, dict(b, durata=dur, effetto="nessuno", _info=info), lut, set())
            dest = os.path.join(pub, f"{sigla}_broll{k}.mp4")
            shutil.copy(f, dest)
            it = {"src": os.path.basename(dest), "da": round(da, 3), "a": round(da + dur, 3)}
            if cap:
                d = cap[1].get("dati") or {}
                it.update(n=cap[0] + 1, titolo=str(d.get("etichetta") or d.get("titolo") or d.get("testo") or "")[:22], sotto=str(d.get("sotto") or "")[:44])
            out.append(it)
        if out:
            self.avvisa("vfx", f"b-roll: {len(out)} inserti a tutto schermo sulle parole che si possono mostrare")
        return out

    def monta(self, out_finale):
        t0, P, segmenti, righe, tratti, totale, video, voce, lut = self.parlato()
        installa_grafiche(self.avvisa)
        parole, rr = [], []
        evid = {norm(x) for x in (P.get("evidenzia") or []) if norm(x)}
        # il Regista a volte scrive i titoli giganti come grafiche {"tipo":"titolo","dati":{"dietro":"PAROLA"}}: sono parole
        # chiave per il titolo dietro la testa, NON schedine (altrimenti escono cartellini minuscoli, tagliati e sovrapposti).
        for g in P.get("grafiche") or []:
            if g.get("tipo") == "titolo" and (g.get("dati") or {}).get("dietro"):
                # solo la parola chiave scritta dal Regista (dietro/accento), MAI la parola d'aggancio: era spesso "il", "ecco"...
                evid |= {norm(str(g["dati"].get("dietro") or "")), norm(str(g["dati"].get("accento") or ""))} - {""}
        ultima_big = -9.0  # fine dell'ultimo titolo gigante: così i titoli non si accavallano e restano dosati
        for n, r in enumerate(righe):
            idx = []
            for w in r:
                parole.append({"t": w["testo"], "da": round(w["t0"], 3), "a": round(w["t1"], 3), "k": norm(w["testo"]) in evid})
                idx.append(len(parole) - 1)
            da, a = round(r[0]["t0"], 3), round(r[-1]["t1"], 3)
            # Parole GIGANTI dietro la persona solo "a momenti", seguendo il parlato: la prima frase (gancio) e le frasi con
            # una parola evidenziata dal Regista (se non ne ha indicate, le frasi piene da >=4 parole), mai due attaccate
            # (almeno 2 s di stacco). I sottotitoli piccoli sul petto restano invece su tutte le righe (leggibilità senza audio).
            # il titolo GIGANTE dietro la testa compare sul GANCIO e sulle PAROLE CHIAVE evidenziate dal Regista, ma DOSATO:
            # almeno 4,5 s tra un titolo e l'altro, cosi e' un accento sulle parole che contano e non un secondo sottotitolo.
            forte = (n == 0) or any(parole[i]["k"] for i in idx)
            big = bool(forte and da - ultima_big >= 3.0)
            if big:
                ultima_big = a
            rr.append({"da": da, "a": a, "p": idx, "big": big})
        # scene sulle parole dette (in ordine), ognuna fino all'inizio della successiva
        scene, pos = [], 0
        pub = os.path.join(GRAFICHE, "public")
        os.makedirs(pub, exist_ok=True)
        sigla = f"r{int(time.time())}"
        for g in (P.get("grafiche") or [])[:40]:
            if g.get("tipo") not in TIPI_SCENA:
                continue
            if g.get("tipo") == "titolo" and not g.get("pieno") and (g.get("dati") or {}).get("dietro"):
                continue  # gia' usata sopra come parola chiave del titolo gigante
            chiave = norm(str(g.get("sulla_parola", "")).split(" ")[0])
            k = next((i for i in range(pos, len(parole)) if chiave and norm(parole[i]["t"]).startswith(chiave)), None)
            if k is None:
                if not scene and pos == 0:
                    k = 0  # la prima grafica parte comunque col gancio
                else:
                    self.report.append(f"grafica {g.get('tipo')} saltata: \"{g.get('sulla_parola')}\" non si sente")
                    continue
            pos = k + 1
            d = dict(g.get("dati") or {})
            if isinstance(d.get("voci"), list):  # voci come oggetti {"nome":..} -> testo (altrimenti a schermo esce "[object Object]")
                d["voci"] = [v if isinstance(v, str) else str((v or {}).get("nome") or (v or {}).get("testo") or (v or {}).get("titolo") or "") for v in d["voci"]]
            if g["tipo"] == "sito":
                url = d.get("url") or ""
                f = os.path.join(pub, f"{sigla}_sito{len(scene)}.png")
                if url.startswith("http") and screenshot_sito(url, f):
                    d["img"] = os.path.basename(f)
                    d.setdefault("indirizzo", re.sub(r"^https?://(www\.)?", "", url)[:60])
                else:
                    self.report.append(f"screenshot non riuscito per {url or '(nessun indirizzo)'}: uso la scheda senza immagine")
                    d.setdefault("titolo", re.sub(r"^https?://(www\.)?", "", url)[:40] or "sito")
            sc = {"da": max(0.0, parole[k]["da"] - 0.12), "tipo": g["tipo"], "pieno": bool(g.get("pieno")), "dati": d}
            eff = [e for e in (g.get("effetti") or []) if e in EFFETTI_SPLIT]
            if eff:
                sc["effetti"] = eff[:5]
            scene.append(sc)
        box = P.get("riquadro") == "box"
        if box:
            # REGOLE DEL BOX (dal reel di esempio "Casa smart?"): grafiche pulite, una idea alla volta, ognuna resta almeno 1,8 s,
            # la prima parte da 0 (il titolo c'è già sul gancio), niente effetti addosso, a tutto schermo al massimo 1 su 3 e mai la prima.
            PULITE = ("titolo", "numero", "lista", "card", "confronto", "barre", "riepilogo", "contatore", "oggetto")
            tenute, pieni = [], 0
            for sc in scene:
                if sc["tipo"] not in PULITE:
                    self.report.append(f"box: grafica {sc['tipo']} saltata (non è nello stile pulito)")
                    continue
                if tenute and sc["da"] - tenute[-1]["da"] < 1.8:
                    continue
                sc.pop("effetti", None)
                d0 = sc["dati"]
                if sc["tipo"] == "riepilogo":  # nel box la chiusura è una lista semplice
                    sc["tipo"], sc["dati"] = "lista", {"titolo": str(d0.get("titolo") or "")[:24], "voci": [str((v or {}).get("nome") if isinstance(v, dict) else v)[:28] for v in (d0.get("voci") or [])[:3]]}
                    d0 = sc["dati"]
                if sc["tipo"] == "lista" and isinstance(d0.get("voci"), list):
                    d0["voci"] = d0["voci"][:3]
                if sc["tipo"] == "numero" and len(str(d0.get("valore", ""))) > 3:  # "3 minuti" non sta nel cerchio: diventa un titolo
                    sc["tipo"], sc["dati"] = "titolo", {"testo": str(d0.get("valore"))[:24], "sotto": str(d0.get("etichetta") or d0.get("nome") or "")[:40]}
                if sc["pieno"] and (not tenute or pieni * 3 >= len(tenute)):
                    sc["pieno"] = False
                pieni += 1 if sc["pieno"] else 0
                tenute.append(sc)
            scene = tenute
            if scene:
                scene[0]["da"] = 0.0
                if totale - scene[-1]["da"] < 2.2 and len(scene) > 1:  # la chiusura (invito) si deve leggere: almeno 2,2 s
                    scene[-1]["da"] = max(scene[-2]["da"] + 1.8, totale - 2.2)
        for i, s in enumerate(scene):
            s["da"] = round(s["da"], 3)
            prossima = scene[i + 1]["da"] if i + 1 < len(scene) else totale
            fin = s["tipo"] == "riepilogo" or i == len(scene) - 1  # chiusura: resta fino alla fine
            if fin:
                s["a"] = round(prossima, 3)
            else:  # ogni grafica dura il suo tempo e poi SPARISCE: capitolo ~3 s, overlay ~2,6 s (niente "fino alla successiva")
                s["a"] = round(min(prossima, s["da"] + (3.0 if s["pieno"] else 2.6)), 3)
        scene = [s for s in scene if s["a"] - s["da"] >= 0.5]
        # REGOLAMENTO "respiro visivo": fra una grafica e l'altra almeno 3 s di solo parlato+sottotitoli; le grafiche
        # coprono al massimo il 45% del reel (il resto = soggetto pulito). La chiusura/lista finale è l'unica esente.
        CD, COP_MAX = 3.0, 0.45
        tenute, fine_prec, coperto = [], -9.0, 0.0
        for s in scene:
            # i capitoli (badge numerato della mossa) e la chiusura sono STRUTTURA: sempre tenuti, mai tolti dal respiro,
            # altrimenti salta la numerazione (es. "01 Rivelazione" sparisce e la 2a mossa diventa la 1a). Il respiro/copertura
            # vale solo per gli overlay hero sulla persona (numero, card, dato, oggetto, orbita...).
            if s["pieno"] or s["tipo"] == "riepilogo" or s["da"] >= totale - 4:
                tenute.append(s)
                continue
            if s["da"] - fine_prec < CD or coperto + (s["a"] - s["da"]) > COP_MAX * totale:
                self.report.append(f"grafica {s['tipo']} a {s['da']:.1f}s tolta: respiro/copertura (regolamento)")
                continue
            tenute.append(s)
            fine_prec, coperto = s["a"], coperto + (s["a"] - s["da"])
        scene = tenute
        if not scene:
            scene = [{"da": 0, "a": totale, "tipo": "titolo", "pieno": False, "dati": {"testo": (P.get("titolo") or " ".join(p["t"] for p in parole[:5]))[:40]}}]
        # barra 1/N: le voci della lista entrano sulle loro parole
        tracker = None
        tr = P.get("tracker") or {}
        if tr.get("voci"):
            voci, pos = [], 0
            for v in tr["voci"][:10]:
                chiave = norm(str(v.get("sulla_parola", "")).split(" ")[0])
                k = next((i for i in range(pos, len(parole)) if chiave and norm(parole[i]["t"]).startswith(chiave)), None)
                if k is not None:
                    voci.append({"da": parole[k]["da"], "etichetta": str(v.get("etichetta", ""))[:24]})
                    pos = k + 1
            if voci:
                tracker = {"totale": max(len(voci), int(tr.get("totale") or len(voci))), "voci": voci}
        pal = dict(PALETTE_BASE)
        if (P.get("colori") or {}).get("accento"):
            pal["accento"] = P["colori"]["accento"]  # palette vuota dal Regista: resta il colore del profilo, non il verde di base
        for k2, v in (P.get("palette") or {}).items():
            if k2 in pal and isinstance(v, str) and re.match(r"^(#[0-9a-fA-F]{6}|rgba?\([0-9., ]+\))$", v.strip()):
                pal[k2] = v.strip()
        base = os.path.join(pub, f"{sigla}_base.mp4")
        self.ff(["-i", video, "-an", "-c:v", "copy", base], "persona")
        rit = None
        if not box and (self.RITAGLIO_SEMPRE or any(set(s.get("effetti") or []) & EFFETTI_ADDOSSO for s in scene)):
            rit = ritaglia_persona(base, os.path.join(pub, f"{sigla}_ritaglio.webm"), self.avvisa)
        volto = segmenti[0].get("_volto") or {"cx": 0.5, "cy": 0.32}
        props = {"durata": round(totale, 3), "fps": FPS, "video": os.path.basename(base), "volto": {"cx": volto["cx"], "cy": volto["cy"]},
                 "palette": pal, "font": P.get("font_split") or {}, "parole": parole, "righe": rr, "scene": scene, "tracker": tracker, "broll": self.broll_dietro(P, righe, totale, lut, scene, pub, sigla),
                 "ritaglio": os.path.basename(rit) if rit else None,
                 "finale": (P.get("finale") or "bianco").lower(),  # chiusura con dissolvenza (bianco di base), mai troncata
                 "riquadro": "box" if P.get("riquadro") == "box" else "pieno",
                 "adesivi": []}  # niente adesivi (fuoco, stella...): capitavano a caso sulle parole e non c'entravano col contenuto
        pj = os.path.join(self.tmp, "split.json")
        with open(pj, "w") as f:
            json.dump(props, f, ensure_ascii=False)
        self.avvisa("vfx", f"animo {len(scene)} grafiche sopra la persona" + (f" con la barra {len(tracker['voci'])}/{tracker['totale']}" if tracker else "") + " (Remotion)")
        anim = os.path.join(self.tmp, "split.mp4")
        try:
            p = subprocess.run(["npx", "remotion", "render", "src/index.ts", self.COMPOSIZIONE, anim, f"--props={pj}", "--codec=h264", "--crf=16", "--muted",
                                "--concurrency=4", "--log=error"], cwd=GRAFICHE, capture_output=True, text=True, timeout=2400)
            if p.returncode != 0 or not os.path.exists(anim):
                raise RuntimeError("render delle grafiche non riuscito: " + (p.stderr or p.stdout)[-500:])
        finally:
            for x in os.listdir(pub):
                if x.startswith(sigla):
                    os.remove(os.path.join(pub, x))
        # suoni degli effetti: whoosh sui cambi, click del cursore, pop dei coriandoli e delle icone, tonfo dell'oggetto che atterra
        eventi_sfx = [("whoosh", s["da"] - 0.1, 0.35 if not s["pieno"] else 0.6) for s in scene[1:]]
        for s in scene:
            eff = s.get("effetti") or EFFETTI_BASE.get(s["tipo"], [])
            if "cursore" in eff:
                eventi_sfx.append(("tick", s["da"] + 0.95, 0.6))
            if "coriandoli" in eff:
                eventi_sfx += [("pop", s["da"] + 0.15 + 0.07 * j, 0.35) for j in range(4)]
            if s["tipo"] == "oggetto":
                eventi_sfx.append(("boom", s["da"] + 0.35, 0.5))
            if "scossa" in eff:
                eventi_sfx.append(("boom", s["da"] + 1.3, 0.35))
        for v in (tracker or {}).get("voci", []):
            eventi_sfx.append(("pop", v["da"] + 0.4, 0.6))
        mixwav = self.mix_sfx(voce, eventi_sfx, totale, os.path.join(self.tmp, "mix.wav"))
        ass = os.path.join(self.tmp, "vuoto.ass")
        with open(ass, "w", encoding="utf-8") as f:
            f.write(self.intestazione_ass(["Vuoto,Arial,20,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1"]))
        self.avvisa("audio", "voce pulita, whoosh sui cambi, click del cursore, pop di coriandoli e tracker, volume a −14 LUFS")
        self.fine_nero = 0.5  # l'audio sfuma insieme alla dissolvenza finale delle grafiche
        self.finale(anim, ass, mixwav, totale, out_finale)
        rep = self.revisiona(out_finale)
        rep["secondi_di_lavoro"] = round(time.time() - t0)
        rep["formato"] = self.NOME
        rep["grafiche"] = len(scene)
        self.avvisa("revisore", f"controllo: {rep['durata']}s · {len(scene)} grafiche · {rep['lufs']} LUFS" + (" · ⚠ " + "; ".join(rep["problemi"]) if rep["problemi"] else " · tutto ok"))
        return rep


def _adesivi(self, parole):
    """Adesivi (cuore, fuoco, like, logo…) sulle parole indicate dal Regista: [{"sulla_parola", "tipo"}]."""
    out, pos = [], 0
    for a in (self.p.get("adesivi") or [])[:8]:
        ch = re.sub(r"[^a-z0-9]", "", str(a.get("sulla_parola", "")).split(" ")[0].lower())
        k = next((i for i in range(pos, len(parole)) if ch and re.sub(r"[^a-z0-9]", "", parole[i]["t"].lower()).startswith(ch)), None)
        if k is not None:
            out.append({"da": parole[k]["da"], "tipo": str(a.get("tipo") or "ai")[:12]})
            pos = k + 1
    return out


SplitGrafico.adesivi = _adesivi


class ParoleDietro(SplitGrafico):
    """La persona a tutto schermo; le frasi diventano parole giganti e colorate DIETRO di lei (persona ritagliata),
    la parola detta piccola sul petto, adesivi che esplodono, schede di vetro ai lati, capitoli a tutto schermo.
    Ricavato dai reel di riferimento di Johnny per il profilo personale."""
    COMPOSIZIONE = "Dietro"
    RITAGLIO_SEMPRE = True
    NOME = "parole_dietro"



def allinea_al_copione(parole, copione):
    """Le parole di Whisper con il testo ESATTO del copione: i tempi restano quelli misurati, il testo diventa quello giusto.
    Dove Whisper ha sbagliato (parole diverse o spezzate), i tempi del tratto si dividono tra le parole del copione."""
    import difflib
    toks = copione.split()
    if not parole or not toks:
        return parole, 0
    nz = lambda x: re.sub(r"[^a-z0-9àèéìòù]", "", x.lower())
    a = [nz(w["testo"]) for w in parole]; b = [nz(t) for t in toks]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    if sm.ratio() < 0.6:
        return parole, 0  # copione e parlato troppo diversi: non tocco niente
    out, cambi = [], 0
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            for k in range(i2 - i1):
                out.append(dict(parole[i1 + k], testo=toks[j1 + k]))
        elif op in ("replace", "insert") and j2 > j1:
            if i2 > i1:
                t0, t1 = parole[i1]["t0"], parole[i2 - 1]["t1"]
            else:
                t0 = out[-1]["t1"] if out else (parole[i1]["t0"] if i1 < len(parole) else parole[-1]["t1"])
                t1 = parole[i1]["t0"] if i1 < len(parole) else t0 + 0.25 * (j2 - j1)
                t1 = max(t1, t0 + 0.12 * (j2 - j1))
            n = j2 - j1; pesi = [max(1, len(toks[j])) for j in range(j1, j2)]; tot = float(sum(pesi)); acc = t0
            for k, j in enumerate(range(j1, j2)):
                d = (t1 - t0) * pesi[k] / tot
                out.append({"testo": toks[j], "t0": acc, "t1": acc + d}); acc += d
            cambi += max(n, i2 - i1)
        # "delete": parole sentite da Whisper che nel copione non ci sono -> si tolgono
        elif op == "delete":
            cambi += i2 - i1
    return out, cambi


class ParoleCinetiche(TalkingHead):
    FLASH_SUI_TAGLI = False  # niente lampo bianco sui tagli: Johnny non lo vuole (cinetico e classico)
    """STILE APPROVATO N.1 (Johnny, 3 dic 2026): parole cinetiche in maiuscolo sopra di lui a tutto schermo, riprese a tutto
    schermo dove il discorso mostra qualcosa, icone a tema, stacchi netti larga/stretta, clip di riepilogo in chiusura.
    Il lavoro vero lo fa motore/cinetiche.py; qui si preparano parlato, riprese e capitoli dal piano del Regista."""
    ZOOM = [1.0]
    NOME = "parole_cinetiche"

    def monta(self, out_finale):
        import cinetiche
        self.p["intensita_look"] = 0  # niente grade: il volto dell'avatar va lasciato com'è (col grade usciva slavato)
        t0, P, segmenti, righe, tratti, totale, video, voce, lut = self.parlato()
        # il Regista, quando rimonta con le correzioni del revisore, a volte scrive grafiche/b-roll come semplici frasi:
        # si tengono solo gli oggetti veri (4 dic 2026: "'str' object has no attribute 'get'" su 4 reel)
        for chiave in ("grafiche", "broll"):
            if isinstance(P.get(chiave), list):
                P[chiave] = [g for g in P[chiave] if isinstance(g, dict)]
            elif P.get(chiave) is not None:
                P[chiave] = []
        P["evidenzia"] = [x for x in (P.get("evidenzia") or []) if isinstance(x, str)]
        tutte = [w for r in righe for w in r]
        evid = {norm(x) for x in (P.get("evidenzia") or []) if norm(x)}
        for g in P.get("grafiche") or []:
            d = g.get("dati") or {}
            if g.get("tipo") == "titolo" and d.get("dietro"):
                evid |= {norm(str(d.get("dietro") or "")), norm(str(d.get("accento") or ""))} - {""}
        # capitoli (le mosse/passaggi) dalle grafiche "pieno" del Regista, sulle parole dette
        scene, pos = [], 0
        for g in (P.get("grafiche") or [])[:40]:
            chiave = norm(str(g.get("sulla_parola", "")).split(" ")[0])
            k = next((i for i in range(pos, len(tutte)) if chiave and norm(tutte[i]["testo"]).startswith(chiave)), None)
            if k is None:
                continue
            pos = k + 1
            scene.append({"tipo": g.get("tipo"), "pieno": bool(g.get("pieno")) or g.get("tipo") == "riepilogo", "da": tutte[k]["t0"], "dati": g.get("dati") or {}})
        pub = os.path.join(self.tmp, "riprese"); os.makedirs(pub, exist_ok=True)
        br = self.broll_dietro(P, righe, totale, lut, scene, pub, "c") if P.get("broll") else []
        broll = [{"file": os.path.join(pub, x["src"]), "da": x["da"], "a": x["a"], "n": x.get("n"), "titolo": x.get("titolo")} for x in br]
        capitoli = [{"titolo": x.get("titolo"), "file": os.path.join(pub, x["src"])} for x in br if x.get("n") and x.get("titolo")]
        visti, caps = set(), []
        for c in capitoli:
            if c["titolo"].lower() not in visti:
                visti.add(c["titolo"].lower()); caps.append(c)
        parole = [{"testo": w["testo"], "t0": w["t0"], "t1": w["t1"]} for w in tutte]
        if P.get("testo_detto"):  # il copione vero corregge le parole sbagliate di Whisper ("REVI AL COLDRONE" -> "REVEAL COL DRONE")
            parole, cambi = allinea_al_copione(parole, str(P["testo_detto"]))
            if cambi:
                self.avvisa("sottotitoli", f"parole corrette col copione: {cambi}")
        mod = self.motore_stile()
        if hasattr(mod, "GANCIO_TESTO"):
            mod.GANCIO_TESTO = str(P.get("titolo_reel") or P.get("gancio_testo") or "").strip() or None
        muto = os.path.join(self.tmp, "cinetiche.mp4")
        if self.NOME == "parole_cinetiche": self.avvisa("vfx", "stile parole cinetiche: parole in maiuscolo, riprese, icone a tema e clip di riepilogo")
        rep_c = mod.render(video, parole, totale, broll, caps, evid, muto, self.tmp, self.avvisa)
        # (4 dic 2026) l'apertura a tutto schermo col titolo resta disponibile (self.apertura) ma è SPENTA:
        # Johnny vuole i reel esattamente come gli stili salvati, niente aggiunte.
        for v in rep_c["violazioni"]:
            self.report.append("controllo grafiche: " + v)
        ass = os.path.join(self.tmp, "vuoto.ass")
        with open(ass, "w", encoding="utf-8") as f:
            f.write(self.intestazione_ass(["Vuoto,Arial,20,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1"]))
        self.fine_nero = 0
        self.finale(muto, ass, voce, totale, out_finale)
        rep = self.revisiona(out_finale)
        rep["secondi_di_lavoro"] = round(time.time() - t0)
        rep["formato"] = self.NOME
        rep["cinetiche"] = {k: rep_c.get(k) for k in ("blocchi", "icone", "riepilogo")}
        rep["stacchi"] = rep_c.get("stacchi") or []  # al revisore: i fotogrammi campionati non sempre mostrano gli stacchi
        rep["passi"] = rep_c.get("passi") or []
        rep["icone_mostrate"] = [f"{w}@{t}" for w, t in (rep_c.get("icone") or [])]
        rep["parlato_fine"] = round(max([float(w["t1"]) for w in parole] or [0]), 1)
        if rep_c["violazioni"]:
            rep.setdefault("problemi", []).extend(rep_c["violazioni"][:3])
        self.avvisa("revisore", f"controllo: {rep['durata']}s · stile {self.NOME}" + (" · riepilogo finale" if rep_c.get("riepilogo") else "") + (" · ⚠ " + "; ".join(rep["problemi"]) if rep.get("problemi") else " · tutto ok"))
        return rep


def _apertura(self, muto, broll, parole, P):
    """APERTURA (4 dic 2026, il revisore: "nel primo secondo nessuna immagine forte, non si capisce di cosa parla"):
    nei primi 2-3 s, a tutto schermo, la ripresa più bella del tema con sopra il TITOLO del reel grande al centro
    (dal copione: "Titolo" del piano, o la frase del gancio). Poi stacco netto su Johnny. Vale per tutti gli stili avatar."""
    import finestre as F
    from PIL import Image, ImageDraw
    titolo = str(P.get("titolo_reel") or "").strip()
    if not titolo or len(titolo.split()) > 9:
        titolo = str(P.get("gancio_testo") or "").strip()
    if not titolo or len(titolo.split()) > 9:
        titolo = F.gancio_testo(parole, massimo=9)[0]
    titolo = re.sub(r"[.,;:!]+$", "", re.sub(r",\s*parte\s+\d+$", "", titolo, flags=re.I)).strip()
    def durata(f):
        try:
            return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True, timeout=30).stdout.strip() or 0)
        except Exception:
            return 0.0
    # la prima ripresa messa dal Regista sulle parole del tema (è quella più in tema), purché duri almeno 1 s
    cand = [(durata(b["file"]), b) for b in sorted(broll, key=lambda b: float(b.get("da") or 0)) if os.path.exists(b.get("file") or "")]
    clip = next((b for d, b in cand if d >= 1.0), None)
    if not titolo or clip is None:
        return muto
    fine_frase = next((w["t1"] for w in parole if re.search(r"[.?!]$", w["testo"].strip())), 2.4)
    T = round(min(3.0, max(1.8, float(fine_frase) + 0.2)), 2)
    # titolo grande, due righe, centrato; parola più lunga in arancio; ombra morbida per leggerlo su qualsiasi ripresa
    img = F.gancio_img(titolo, 118)
    if img is None:
        return muto
    tela = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    vel = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dv = ImageDraw.Draw(vel)
    for y in range(H):  # velatura blu notte al centro, così il titolo si legge sempre
        a = int(150 * max(0.0, 1 - abs(y - H * 0.45) / (H * 0.32)))
        dv.line((0, y, W, y), fill=(20, 33, 61, a))
    tela.alpha_composite(vel)
    tela.alpha_composite(img, ((W - img.width) // 2, int(H * 0.45 - img.height / 2)))
    png = os.path.join(self.tmp, "apertura_titolo.png"); tela.save(png)
    out = os.path.join(self.tmp, "cinetiche_apertura.mp4")
    fc = (f"[1:v]trim=0:{T},setpts=PTS-STARTPTS,scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},format=yuv420p[b];"
          f"[0:v][b]overlay=0:0:eof_action=pass:enable='lt(t,{T})'[v1];"
          f"[2:v]format=rgba,fade=t=in:st=0:d=0.2:alpha=1[t];"
          f"[v1][t]overlay=0:0:eof_action=pass:enable='lt(t,{T})'[v]")
    self.ff(["-i", muto, "-stream_loop", "-1", "-t", f"{T + 0.2:.2f}", "-i", clip["file"], "-loop", "1", "-t", f"{T:.2f}", "-i", png,
             "-filter_complex", fc, "-map", "[v]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p",
             "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-r", str(FPS), out], "apertura")
    self.avvisa("vfx", f"apertura: ripresa a tutto schermo con il titolo \"{titolo.upper()}\" per {T} s")
    return out


ParoleCinetiche.apertura = _apertura
ParoleCinetiche.broll_dietro = SplitGrafico.broll_dietro
ParoleCinetiche.motore_stile = lambda self: __import__("cinetiche")
# il volto dell'avatar va lasciato com'e' esce da HeyGen: niente LUT, niente correzione automatica dell'esposizione
ParoleCinetiche.filtro_colore = lambda self, lut: "null"
ParoleCinetiche.correzione = lambda self, q: ""


class StileClassico(ParoleCinetiche):
    """STILE CLASSICO (Johnny, 3 dic 2026: "bravo questo è lo stile classico"): tutorial a finestre come il riferimento
    Dfm7yvkKUNO — lui a tutto schermo senza sfocature, sul petto le tessere scure con le icone a linea (dosate), il telefono
    che registra, le finestre stile computer con le riprese dei passaggi e l'etichetta "01 NOME", l'interruttore col cursore,
    gli stacchi pieno/stretta, i sottotitoli in maiuscolo con la parola detta nel riquadro arancio, il riepilogo finale."""
    NOME = "classico"
    motore_stile = lambda self: __import__("finestre")
ParoleCinetiche.fine_gancio = TalkingHead.fine_gancio if hasattr(TalkingHead, "fine_gancio") else SplitGrafico.fine_gancio

class HyperTalking(TalkingHead):
    """Talking-head col motore HyperFrames (catalogo HeyGen): la persona a tutto schermo con punch zoom a ogni frase e grade,
    il gancio che sbatte sopra la testa, sottotitoli a pillola karaoke sotto il mento, numeri che scorrono, grana e
    vignettatura, CTA e dissolvenza al bianco. Ricetta della skill talking-head-reel, pezzi presi dal catalogo."""
    NOME = "hf_talking"

    def monta(self, out_finale):
        import hyperframes_reel as HF
        t0, P, segmenti, righe, tratti, totale, video, voce, lut = self.parlato()
        parole, rr = [], []
        for r in righe:
            idx = []
            for w in r:
                parole.append({"t": w["testo"], "da": w["t0"], "a": w["t1"]})
                idx.append(len(parole) - 1)
            rr.append(idx)
        volto = segmenti[0].get("_volto") or {"cx": 0.5, "cy": 0.32}
        progetto = os.path.join(self.tmp, "hf")
        dati = HF.costruisci(progetto, video, totale, parole, rr, volto, P)
        self.avvisa("vfx", f"gancio, sottotitoli karaoke, {len(dati['numeri'])} numeri, grana, CTA e dissolvenza al bianco (HyperFrames)")
        anim = os.path.join(self.tmp, "hf.mp4")
        HF.renderizza(progetto, anim, self.avvisa)
        # tavola di controllo: gancio, un sottotitolo, ogni numero, la CTA
        tempi = [min(1.0, dati["fineGancio"] - 0.2), dati["fineGancio"] + 1.5] + [n["da"] + 1.3 for n in dati["numeri"][:3]] + [totale * 0.6, totale - 1.6]
        os.makedirs("/tmp/tavole", exist_ok=True)
        HF.tavola(anim, f"/tmp/tavole/tavola_{self.p.get('_lavoro', 'reel')}.jpg", [t for t in tempi if 0 < t < totale])
        eventi_sfx = [("boom", 0.05, 0.8)] + [("pop", n["da"] + 0.05, 0.6) for n in dati["numeri"]] + [("whoosh", max(0, totale - 2.7), 0.5)]
        mixwav = self.mix_sfx(voce, eventi_sfx, totale, os.path.join(self.tmp, "mix.wav"))
        ass = os.path.join(self.tmp, "vuoto.ass")
        with open(ass, "w", encoding="utf-8") as f:
            f.write(self.intestazione_ass(["Vuoto,Arial,20,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1"]))
        self.avvisa("audio", "voce pulita, boom sul gancio, pop sui numeri, whoosh sulla chiusura, volume a −14 LUFS")
        self.fine_nero = 0.8
        self.finale(anim, ass, mixwav, totale, out_finale)
        rep = self.revisiona(out_finale)
        rep["secondi_di_lavoro"] = round(time.time() - t0)
        rep["formato"] = self.NOME
        self.avvisa("revisore", f"controllo: {rep['durata']}s · {rep['lufs']} LUFS" + (" · ⚠ " + "; ".join(rep["problemi"]) if rep["problemi"] else " · tutto ok"))
        return rep


def misura_camera(src, t_in, durata, info, ritaglio=None):
    """Movimento della camera nel tratto: tremolio (vibrazione), scatto (il salto più brusco tra due fotogrammi) e deriva.
    Un tratto è "lineare" se non trema e non ha scatti; una panoramica lenta e regolare va bene."""
    # misuro sulla parte che finirà nel reel (ritaglio verticale ed eventuale avvicinamento): un orizzontale tagliato in
    # verticale ingrandisce il tremolio ~3 volte, quindi va misurato lì e non sull'inquadratura intera
    w = 160
    vf = "fps=15"
    rw, rh = info.get("w") or 1080, info.get("h") or 1920
    if ritaglio:
        z = max(1.0, float(ritaglio.get("z") or 1))
        cw, ch = rw, rh
        if rw / max(1, rh) > 9 / 16:
            cw = rh * 9 / 16
        cw, ch = cw / z, ch / z
        cx, cy = float(ritaglio.get("cx", 0.5)), float(ritaglio.get("cy", 0.5))
        x0, y0 = min(max(0, cx * rw - cw / 2), rw - cw), min(max(0, cy * rh - ch / 2), rh - ch)
        vf += f",crop={int(cw) // 2 * 2}:{int(ch) // 2 * 2}:{int(x0)}:{int(y0)}"
        rw, rh = cw, ch
    h = int(round(w * rh / max(1, rw) / 2) * 2)
    p = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-ss", f"{t_in:.3f}", "-t", f"{max(durata, 0.3):.3f}", "-i", src,
                        "-vf", f"{vf},scale={w}:{h},format=gray", "-f", "rawvideo", "-"], capture_output=True)
    dati = np.frombuffer(p.stdout, dtype=np.uint8)
    nf = dati.size // (w * h)
    if nf < 4:
        return {"tremolio": 9.0, "scatto": 9.0, "deriva": 1.0, "salto_immagine": 0.0, "buio": True}
    g = list(dati[: nf * w * h].reshape(nf, h, w).astype(np.float32))
    fin = np.outer(np.hanning(h), np.hanning(w))
    spost = []
    for a, b in zip(g, g[1:]):
        A = np.fft.fft2((a - a.mean()) * fin)
        B = np.fft.fft2((b - b.mean()) * fin)
        R = A * np.conj(B)
        r = np.abs(np.fft.ifft2(R / (np.abs(R) + 1e-6)))
        y, x = np.unravel_index(np.argmax(r), r.shape)
        spost.append((x if x < w // 2 else x - w, y if y < h // 2 else y - h))
    sp = np.array(spost, dtype=np.float32)
    liscio = np.array([sp[max(0, k - 1):k + 2].mean(axis=0) for k in range(len(sp))])
    dev = np.abs(sp - liscio)
    # cambi di scena / scatti di luce dentro il tratto (es. qualcuno passa davanti): differenza media tra fotogrammi
    salti = [float(np.abs(a - b).mean()) for a, b in zip(g, g[1:])]
    return {"tremolio": float(dev.mean()), "scatto": float(dev.max()), "deriva": float(np.hypot(*sp.sum(axis=0)) / w),
            "salto_immagine": max(salti) if salti else 0.0, "buio": float(np.mean([x.mean() for x in g])) < 18}


def voto_tratto(m):
    """Più basso è meglio. Un tratto è buono sotto 0,5: niente vibrazioni, niente scatti, niente salti d'immagine."""
    return m["tremolio"] + 0.35 * m["scatto"] + 0.8 * max(0, m["deriva"] - 0.3) + (0.03 * max(0, m["salto_immagine"] - 45)) + (5 if m["buio"] else 0)


TRANSIZIONI_REMOTION = ["taglio", "dissolvenza", "zoom_blur", "whip_sx", "whip_dx", "whip_su", "glitch", "rgb_split", "flash_bianco",
                        "light_leak", "scorri_su", "zoom_in", "spin", "iris", "sfocatura", "flash_nero",
                        "tendina_sx", "tendina_dx", "tendina_su", "tendina_giu", "spingi_sx", "spingi_dx", "spingi_giu", "copri_sx", "copri_dx", "copri_su", "copri_giu", "cerchio_chiudi", "rombo", "rettangolo", "apri_verticale", "apri_orizzontale", "diagonale_sx", "diagonale_dx", "strisce_orizzontali", "strisce_verticali", "radiale", "schiaccia_o", "schiaccia_v", "grigio", "cubo_sx", "cubo_dx", "ribalta", "caduta", "zoom_out", "persiana"]
# nomi delle transizioni del vecchio montatore → nuove
VECCHIE_TR = {"taglio_netto": "taglio", "whip_pan": "whip_dx", "zoom": "zoom_blur", "fadenero": "flash_nero", "flash": "flash_bianco"}
STILI_TITOLO = ["anima", "blur", "sale", "rotazione", "numero", "evidenziatore", "macchina", "hyper", "scintille", "aurora", "impatto", "etichetta", "comic", "flip3d", "ombra"]
STILI_SOTTOTITOLI = ["karaoke", "box", "pop", "grassetto", "minimal", "neon", "chiave", "contorno", "macchina", "mano"]


class MontatoreCompleto(TalkingHead):
    """IL MONTATORE: le clip (pCloud, stock o generate) vengono raddrizzate, stabilizzate, rallentate e colorate dal
    motore (ffmpeg, in parallelo), poi UNA composizione Remotion monta tutto: tagli a tempo di musica, transizioni,
    movimenti di camera, titoli in motion graphics, sottotitoli animati, look (grana, vignetta, light leak, particelle),
    finale sfumato. L'audio (suono delle clip, musica, effetti sonori) lo mixa il motore a −14 LUFS.
    La faccia resta sempre libera: i titoli vanno sopra la testa o ai lati quando nella clip c'è una persona."""
    NOME = "montatore"

    BUONO = 0.5

    def impronta(self, s):
        """Impronta visiva di un pezzo (fotogramma centrale piccolo + colori): per riconoscere due inquadrature quasi uguali."""
        vel = 0.5 if s.get("rallenty") else float(s.get("velocita", 1) or 1)
        q = self.fotogrammi(s["file"], float(s.get("in", 0)), max(0.4, float(s["durata"]) * vel), 2, 96)
        if not q:
            return None
        a = np.mean([x.astype(np.float32) for _, x in q], axis=0)
        g = a.mean(axis=2)
        g = (g - g.mean()) / (g.std() + 1e-6)
        hist = np.concatenate([np.histogram(a[..., c], bins=16, range=(0, 255))[0] for c in range(3)]).astype(np.float32)
        return g, hist / (hist.sum() + 1e-6)

    @staticmethod
    def somiglianza(i1, i2):
        """0-1: 1 = stessa inquadratura. Media fra forma (correlazione dell'immagine) e colori."""
        if i1 is None or i2 is None or i1[0].shape != i2[0].shape:
            return 0.0
        forma = float((i1[0] * i2[0]).mean())
        colori = float(np.minimum(i1[1], i2[1]).sum())
        return max(0.0, 0.6 * forma + 0.4 * colori)

    def niente_doppioni(self, segmenti, riserve, migliore):
        """REGOLA DA MONTATORE: mai due pezzi di fila con la stessa inquadratura (jump cut / doppione). Il secondo si cambia
        con una ripresa di riserva diversa, altrimenti si scambia col pezzo dopo, altrimenti si toglie."""
        try:
            imp = [self.impronta(s) for s in segmenti]
        except Exception:
            return
        k = 1
        while k < len(segmenti):
            s, p = segmenti[k], segmenti[k - 1]
            sim = self.somiglianza(imp[k - 1], imp[k])
            if sim < 0.65 or s.get("in_bloccato") or s.get("_scarta") or p.get("_scarta"):
                k += 1
                continue
            vel = 0.5 if s.get("rallenty") else float(s.get("velocita", 1) or 1)
            serve = float(s["durata"]) * vel
            fatto = False
            for r in sorted(riserve, key=lambda r: abs((r.get("clip") or 0) - (s.get("clip") or 0)))[:6]:
                if r["_info"]["dur"] < serve + 0.05:
                    continue
                _, vr, tr = migliore(r["file"], r["_info"], serve, r["_info"]["dur"] / 2 - serve / 2)
                if vr > self.BUONO:
                    continue
                nuovo = dict(s, file=r["file"], _info=r["_info"], **{"in": tr}, nome=r.get("nome"), clip=r.get("clip"), in_preciso=True)
                ir = self.impronta(nuovo)
                if self.somiglianza(imp[k - 1], ir) < 0.55 and (k + 1 >= len(segmenti) or self.somiglianza(ir, imp[k + 1]) < 0.65):
                    self.report.append(f"pezzo {k + 1}: quasi uguale al pezzo prima ({sim:.2f}), cambiato con {r.get('nome') or 'una riserva'} a {tr:.1f}s")
                    segmenti[k] = nuovo
                    imp[k] = ir
                    riserve.remove(r)
                    fatto = True
                    break
            if not fatto and k + 1 < len(segmenti) and not segmenti[k + 1].get("in_bloccato") and self.somiglianza(imp[k - 1], imp[k + 1]) < 0.55:
                self.report.append(f"pezzo {k + 1}: quasi uguale al pezzo prima ({sim:.2f}), scambiato col pezzo dopo")
                segmenti[k], segmenti[k + 1] = segmenti[k + 1], segmenti[k]
                imp[k], imp[k + 1] = imp[k + 1], imp[k]
                fatto = True
            if not fatto and len([x for x in segmenti if not x.get("_scarta")]) > 5:
                self.report.append(f"pezzo {k + 1}: quasi uguale al pezzo prima ({sim:.2f}) e nessuna alternativa: tolto")
                s["_scarta"] = True
            k += 1

    def scegli_tratti_fermi(self, segmenti):
        """REGOLA DI JOHNNY: mai pezzi mossi o con scatti. Per ogni pezzo cerco nella clip il tratto più fermo (vicino a quello
        scelto dal regista); se la clip non ne ha, la sostituisco con una ripresa di riserva dello stesso girato (preferendo
        quella girata più vicino) che abbia un tratto fermo."""
        riserve = [dict(r, _info=self.probe(r["file"])) for r in (self.p.get("riserve") or []) if r.get("file")]
        usati = {}  # file -> intervalli già usati (per non montare due volte lo stesso tratto)
        # MONTAGGI SCARTATI DA JOHNNY: i tratti già usati nei reel eliminati/rimontati sono vietati (margine 2 s),
        # così il nuovo montaggio è diverso. Se una clip non ha altro di buono, solo per quel pezzo si ignora il divieto.
        per_nome = {x.get("nome"): x["file"] for x in segmenti + riserve if x.get("nome") and x.get("file")}
        vietati = {}
        for e in (self.p.get("evita") or []):
            f = per_nome.get(e.get("nome"))
            if f:
                a = float(e.get("in") or 0)
                vietati.setdefault(f, []).append((a - 2.0, a + float(e.get("dur") or 0) + 2.0))
        stato = {"divieto": bool(vietati)}

        def occupati(src):
            return usati.get(src, []) + (vietati.get(src, []) if stato["divieto"] else [])
        # L'OCCHIO DEL VIDEOMAKER (gratis, OpenCV): ogni clip guardata 10 volte al secondo -> camera, azione sul soggetto,
        # fuoco, luce. Così si sceglie il GESTO sul prodotto (intero) e non il tratto dove non succede niente.
        occhi = {}
        try:
            import occhio as OC
            # rimontaggio con i tagli di Johnny (tutti i pezzi bloccati): non c'è niente da scegliere, non riguardo il girato
            files = [] if segmenti and all(x.get("in_bloccato") for x in segmenti) else sorted({x["file"] for x in segmenti + riserve if x.get("file")})

            def guarda(f):
                try:
                    return f, OC.leggi_scheda(OC.guarda(f))
                except Exception:
                    return f, None
            with ThreadPoolExecutor(PARALLELO) as ex:
                occhi = {f: l for f, l in ex.map(guarda, files) if l}
            self.avvisa("editor", f"occhio del videomaker: {len(occhi)} clip guardate (azioni, camera, fuoco, luce)" if files else "pezzi scelti da te: salto la scelta dei tratti e rimonto subito")
        except Exception as e:
            self.avvisa("editor", f"occhio non disponibile ({str(e)[:60]}): scelgo col solo controllo del mosso", "warn")

        def con_occhio(src, serve, vicino, azione=True):
            """(ordinamento, voto stile vecchio: più basso = meglio, inizio, consiglio) oppure None."""
            le = occhi.get(src)
            if not le:
                return None
            r = OC.tratto_migliore(le, serve, vicino, preferisci_azione=azione)
            if not r:
                return None
            occ = occupati(src)
            if any(a - serve < r["in"] < b for a, b in occ):
                return None
            v = round(1 - r["voto"], 3)
            return (v, v, r["in"], r)

        def candidati(src, info, serve, vicino):
            fine = max(0.0, info["dur"] - serve - 0.05)
            passi = 6
            tt = sorted({round(min(fine, max(0.0, vicino)), 2)} | {round(fine * k / passi, 2) for k in range(passi + 1)})
            return [t for t in tt if t <= fine]

        def migliore(src, info, serve, vicino, zf=None, azione=True):
            oc = con_occhio(src, serve, vicino, azione)
            if oc and oc[1] <= self.BUONO * 0.8:
                return oc[:3]
            rit = {"z": (zf or {}).get("z", 1), "cx": (zf or {}).get("cx", 0.5), "cy": (zf or {}).get("cy", 0.5)}
            # velocità: se il tratto scelto dal Regista è già fermo lo tengo senza misurare tutta la clip
            fine = max(0.0, info["dur"] - serve - 0.05)
            t0 = round(min(fine, max(0.0, vicino)), 2)
            occ0 = occupati(src)
            if not any(a - serve < t0 < b for a, b in occ0):
                v0 = voto_tratto(misura_camera(src, t0, serve, info, rit))
                if v0 <= self.BUONO * 0.8:
                    return (v0, v0, t0)
            cand = candidati(src, info, serve, vicino)
            with ThreadPoolExecutor(PARALLELO) as ex:
                voti = list(ex.map(lambda t: (voto_tratto(misura_camera(src, t, serve, info, rit)), t), cand))
            occ = occupati(src)
            voti = [(v + 0.02 * abs(t - vicino), v, t) for v, t in voti if not any(a - serve < t < b for a, b in occ)]
            return min(voti) if voti else (99, 99, vicino)

        cambiati, spostati = 0, 0
        for s in segmenti:
            s.setdefault("_pianificata", float(s["durata"]))
        for k, s in enumerate(segmenti):
            vel = 0.5 if s.get("rallenty") else float(s.get("velocita", 1) or 1)
            serve = float(s["durata"]) * vel
            info = s["_info"]
            if info["dur"] < serve + 0.05:
                continue
            if s.get("in_bloccato"):  # punto scelto da Johnny: non si sposta e non si sostituisce
                usati.setdefault(s["file"], []).append((float(s["in"]), float(s["in"]) + serve))
                self.report.append(f"pezzo {k + 1}: tenuto da {float(s['in']):.1f}s come richiesto")
                continue
            # il Regista ha chiesto una pausa/inquadratura ferma? allora l'occhio non cerca l'azione
            azione = not re.search(r"pausa|ferm|statico|senza mani|still", str(s.get("motivo") or ""), re.I)
            _, voto, t = migliore(s["file"], info, serve, float(s.get("in", 0)), s.get("zoom_fisso"), azione)
            if voto > self.BUONO and s["file"] in vietati:  # fuori dai tratti scartati non c'è niente di buono: per questo pezzo riapro
                stato["divieto"] = False
                _, voto, t = migliore(s["file"], info, serve, float(s.get("in", 0)), s.get("zoom_fisso"), azione)
                stato["divieto"] = bool(vietati)
                if voto <= self.BUONO:
                    self.report.append(f"pezzo {k + 1}: {s.get('nome') or ''} ha un solo tratto buono, già usato in un montaggio scartato")
            if voto <= self.BUONO:
                oc = con_occhio(s["file"], serve, float(s.get("in", 0)), azione)
                if oc and abs(oc[2] - t) < 0.01:
                    c = oc[3]
                    self.report.append(f"pezzo {k + 1}: occhio -> {t:.1f}s, {c['motivo']}")
                    # inquadratura 9:16 centrata dove succede l'azione (se il Regista non ha già indicato un oggetto)
                    if c.get("centro_x") is not None and not s.get("zoom_fisso") and not s.get("centro_x"):
                        s["centro_x"] = c["centro_x"]
                    # TAGLIO SULL'AZIONE: il pezzo entra 0,3 s prima del gesto ed esce 0,4 s dopo; niente coda morta
                    g = c.get("gesto")
                    if g:
                        nin = max(0.0, g[0] - 0.3)
                        ndur = min(serve - (nin - t), g[1] + 0.4 - nin)
                        if ndur >= 1.8 and serve - ndur > 0.6 and nin >= t - 0.01:
                            self.report.append(f"pezzo {k + 1}: tagliato sul gesto {g[0]:.1f}-{g[1]:.1f}s ({serve:.1f}s -> {ndur:.1f}s)")
                            t = round(nin, 2)
                            s["durata"] = round(ndur / vel, 2)
                            serve = ndur
                elif abs(t - float(s.get("in", 0))) > 0.05:
                    self.report.append(f"pezzo {k + 1}: spostato a {t:.1f}s, tratto fermo (voto {voto:.2f})")
                if abs(t - float(s.get("in", 0))) > 0.05:
                    spostati += 1
                s["in"], s["in_preciso"] = t, True
            else:
                # sostituzione con una riserva: la più vicina nell'ordine di ripresa (nomi file in sequenza), poi la più ferma
                prova = sorted(riserve, key=lambda r: abs((r.get("clip") or 0) - (s.get("clip") or 0)))[:6]
                scelta = None
                for r in prova:
                    if r["_info"]["dur"] < serve + 0.05:
                        continue
                    _, vr, tr = migliore(r["file"], r["_info"], serve, r["_info"]["dur"] / 2 - serve / 2)
                    if vr <= self.BUONO and (scelta is None or vr < scelta[0]):
                        scelta = (vr, tr, r)
                    if scelta and scelta[0] < 0.3:
                        break
                if scelta:
                    vr, tr, r = scelta
                    self.report.append(f"pezzo {k + 1}: la clip {s.get('nome') or ''} era mossa (voto {voto:.2f}), sostituita con {r.get('nome') or 'una riserva'} a {tr:.1f}s")
                    s.update({"file": r["file"], "_info": r["_info"], "in": tr, "in_preciso": True, "nome": r.get("nome"), "clip": r.get("clip")})
                    cambiati += 1
                    riserve.remove(r)  # regola di Johnny: una riserva usata non si rimonta una seconda volta
                else:
                    # niente tratto fermo né riprese di riserva: il pezzo si toglie (meglio un reel più corto che un pezzo mosso)
                    s["_scarta"] = True
                    self.report.append(f"pezzo {k + 1}: {s.get('nome') or 'clip'} mossa in ogni tratto e nessuna ripresa ferma di quel momento: tolto")
                    continue
            # regola di Johnny: la stessa clip torna solo per un momento diverso, almeno 2 s lontano
            usati.setdefault(s["file"], []).append((float(s["in"]) - 2.0, float(s["in"]) + serve + 2.0))
        self.niente_doppioni(segmenti, riserve, migliore)
        if vietati:
            uguali = sum(1 for s in segmenti if not s.get("_scarta") and any(a < float(s["in"]) < b for a, b in vietati.get(s["file"], [])))
            self.avvisa("editor", f"diverso dai montaggi scartati: {len(segmenti) - uguali} pezzi nuovi su {len(segmenti)}")
        tolti = [s for s in segmenti if s.get("_scarta")]
        if tolti and len(segmenti) - len(tolti) >= 4:
            segmenti[:] = [s for s in segmenti if not s.get("_scarta")]
        elif tolti:  # troppo pochi pezzi rimasti: tengo i migliori tratti trovati e lo segnalo
            for s in tolti:
                s.pop("_scarta", None)
                self.qc.append(f"pezzo {s.get('nome') or ''} trema in ogni tratto: servono altre riprese")
            tolti = []
        self.avvisa("editor", f"controllo il girato: {spostati} pezzi spostati sul tratto fermo, {cambiati} clip mosse sostituite con altre riprese" + (f", {len(tolti)} pezzi mossi tolti" if tolti else ""))
        self._ctx_allunga = (riserve, usati, migliore)
        self.allunga_al_minimo(segmenti, riserve, usati, migliore)

    def allunga_al_minimo(self, segmenti, riserve, usati, migliore):
        """REGOLA 4 DI JOHNNY: il reel dura ALMENO durata_minima secondi (40). Se la scelta dei tratti ha tolto pezzi mossi o li ha
        accorciati sul gesto, il reel non può uscire da 22-28 s: 1) ogni pezzo torna alla durata decisa dal regista, se la clip lo
        permette; 2) i pezzi si allungano un poco ciascuno (massimo 6,5 s); 3) si aggiungono pezzi nuovi da momenti DIVERSI delle
        clip (riserve, poi altri tratti delle stesse clip, mai a meno di 2 s da un tratto già usato), prima della chiusura."""
        minimo = float(self.p.get("durata_minima") or 0)
        if self.p.get("clip_una_volta") and segmenti:
            # clip d'archivio, ognuna una volta sola: la durata la decide il numero di clip (circa 3,4 s l'una), non il minimo di 40 s
            minimo = min(minimo, max(12.0, round(len(segmenti) * 2.4, 1))) if minimo else 0
            for k, x in enumerate(segmenti):  # nessun pezzo oltre 3 s (l'ultimo 3,6: porta il cartello finale), anche se il regista lo aveva chiesto
                tetto_p = 3.6 if k == len(segmenti) - 1 else 3.0
                if float(x["durata"]) > tetto_p and not x.get("in_bloccato"):
                    x["durata"] = tetto_p
        if not minimo or not segmenti or all(x.get("in_bloccato") for x in segmenti):
            return
        tot = lambda: sum(float(x["durata"]) for x in segmenti)
        prima = tot()
        if prima >= minimo:
            return
        richiesto = minimo
        minimo += 3.0  # margine: il controllo finale può ancora togliere un pezzo doppio o che trema

        def vel(x):
            return 0.5 if x.get("rallenty") else float(x.get("velocita", 1) or 1)

        def spazio(x):
            """secondi di reel che il pezzo può ancora prendere dalla sua clip senza invadere un altro tratto usato"""
            if x.get("in_bloccato"):
                return 0.0
            v, a = vel(x), float(x.get("in", 0))
            fine = float(x["_info"]["dur"]) - 0.1
            dopo = [b0 + 2.0 for b0, _ in usati.get(x["file"], []) if b0 + 2.0 > a + float(x["durata"]) * v + 0.01]
            return max(0.0, (min([fine] + dopo) - a) / v - float(x["durata"]))

        def aggiungi(x, quanto):
            x["durata"] = round(float(x["durata"]) + quanto, 2)
        # 1) torna alla durata del regista
        for x in segmenti:
            manca = float(x.get("_pianificata", x["durata"])) - float(x["durata"])
            if manca > 0.05 and tot() < minimo:
                aggiungi(x, min(manca, spazio(x), minimo - tot()))
        # 2) un poco a tutti, a giri, mai oltre 6,5 s per pezzo
        for giro in range(10):  # prima fino a 6,5 s a pezzo; se non basta (clip AI corte, niente riserve) fino a 8 s
            if tot() >= minimo:
                break
            tetto = 6.5 if giro < 6 else 8.0
            if self.p.get("clip_una_volta"):
                tetto = 3.0  # clip d'archivio: ritmo veloce, un cambio ogni 2-3 secondi (regola di Johnny). Meglio un reel più corto
            mossi = False
            for x in segmenti:
                d = min(spazio(x), tetto - float(x["durata"]), 1.0, minimo - tot())
                if d > 0.15:
                    aggiungi(x, d)
                    mossi = True
            if not mossi and giro >= 6:
                break
        # 3) pezzi nuovi da momenti diversi (prima le riserve, poi altri tratti delle clip già montate)
        aggiunti = 0
        fonti = [(r["file"], r["_info"], r.get("nome"), r.get("clip")) for r in riserve] + \
                ([] if self.p.get("clip_una_volta") else [(x["file"], x["_info"], x.get("nome"), x.get("clip")) for x in segmenti if float(x["_info"]["dur"]) >= 15])  # una clip corta (scena AI da 8 s) è un'inquadratura sola: un altro tratto sarebbe un doppione
        visti = set()
        modello = {k: v for k, v in segmenti[max(0, len(segmenti) - 2)].items() if not k.startswith("_") and k not in (
            "testo", "effetto", "rallenty", "velocita", "zoom_fisso", "fuoco", "correzione", "ruota_extra", "specchia", "in_bloccato",
            "gesto", "audio", "in_preciso", "centro_x", "motivo", "transizione_in")}
        for f, info, nome, clip in fonti:
            if tot() >= minimo or aggiunti >= 8:
                break
            if f in visti:
                continue
            visti.add(f)
            serve = min(4.0, max(2.2, minimo - tot()))
            if float(info["dur"]) < serve + 0.2:
                continue
            _, voto, t = migliore(f, info, serve, float(info["dur"]) / 2 - serve / 2)
            if voto > self.BUONO * 1.3 or any(a0 - serve < t < b0 for a0, b0 in usati.get(f, [])):
                continue
            nuovo = dict(modello, file=f, _info=info, nome=nome, clip=clip, durata=round(serve, 2), _pianificata=round(serve, 2), in_preciso=True,
                         transizione_in="dissolvenza" if aggiunti % 2 else "taglio", motivo="pezzo aggiunto per arrivare alla durata minima")
            nuovo["in"] = t
            segmenti.insert(max(1, len(segmenti) - 1), nuovo)
            usati.setdefault(f, []).append((t - 2.0, t + serve + 2.0))
            aggiunti += 1
        dopo = tot()
        self.report.append(f"durata minima {richiesto:.0f}s: da {prima:.1f}s a {dopo:.1f}s" + (f" ({aggiunti} pezzi aggiunti da momenti diversi)" if aggiunti else ""))
        self.avvisa("editor", f"reel troppo corto dopo la scelta dei tratti ({prima:.0f} s): riallungato a {dopo:.0f} s" + (f" con {aggiunti} pezzi nuovi" if aggiunti else ""), "info" if dopo >= richiesto - 0.5 else "warn")
        if dopo < richiesto - 0.5:
            self.qc.append(f"il girato non basta per {richiesto:.0f} s: il reel dura {dopo:.0f} s")

    def monta(self, out_finale):
        t0 = time.time()
        P = self.p
        installa_grafiche(self.avvisa)
        segmenti = [dict(s) for s in P["segmenti"]]
        for s in segmenti:
            s["_info"] = self.probe(s["file"])
        self.aggancia_ai_battiti(segmenti)
        self.qc = []
        self.scegli_tratti_fermi(segmenti)
        self.tratti_usati = [{"nome": s.get("nome"), "in": round(float(s.get("in", 0)), 2), "dur": round(float(s["durata"]), 2)} for s in segmenti if s.get("nome")]
        self.avvisa("color", f"look {P.get('look', 'naturale_vivace')}: porto i {len(segmenti)} pezzi alla stessa luce")
        try:
            self.rif_colore = self.riferimento(segmenti)
        except Exception:
            self.rif_colore = None
        lut = self.crea_lut(P.get("look", "naturale_vivace"), float(P.get("intensita_look", 1.0)))
        # METODO DI JOHNNY: 1) esposizione automatica clip per clip 2) base neutra Rec.709 uguale per tutte 3) montaggio
        # 4) color finale UNA volta sul reel intero. Così neri e colori sono identici fra le clip. Se ci sono grafiche
        # (titoli, sottotitoli, logo) la color va sui pezzi, altrimenti tingerebbe anche le scritte.
        sott = (P.get("sottotitoli") or {}).get("usare")
        self.color_finale = not (P.get("titoli") or sott or P.get("logo") or P.get("cartelli") or P.get("schede") or P.get("grafiche"))
        self._lut_look = lut
        globali = set(P.get("effetti_globali") or [])
        self.avvisa("editor", f"preparo {len(segmenti)} pezzi in parallelo: reframe sul soggetto, stabilizzazione, rallenty")
        with ThreadPoolExecutor(PARALLELO) as ex:
            pezzi = list(ex.map(lambda a: self.pezzo(a[0], a[1], lut, globali), enumerate(segmenti)))
        segmenti, pezzi = self.togli_difetti(segmenti, pezzi)  # niente pezzi che tremano, niente doppioni di fila
        # il controllo finale può aver tolto pezzi (doppioni, mossi): se il reel è sceso sotto la durata minima si riallunga
        # e si preparano SOLO i pezzi nuovi o allungati (gli altri restano quelli già pronti)
        richiesto = float(P.get("durata_minima") or 0)
        if richiesto and getattr(self, "_ctx_allunga", None) and sum(float(x["durata"]) for x in segmenti) < richiesto - 0.3:
            prima = {id(x): (float(x["durata"]), pz) for x, pz in zip(segmenti, pezzi)}
            self.allunga_al_minimo(segmenti, *self._ctx_allunga)
            da_fare = [(k, x) for k, x in enumerate(segmenti) if id(x) not in prima or prima[id(x)][0] != float(x["durata"])]
            with ThreadPoolExecutor(PARALLELO) as ex:
                fatti = dict(zip([k for k, _ in da_fare], ex.map(lambda a: self.pezzo(200 + a[0], a[1], lut, globali), da_fare)))
            pezzi = [fatti[k] if k in fatti else prima[id(x)][1] for k, x in enumerate(segmenti)]
        pezzi = self.pareggia(pezzi)
        # CORREZIONI CHIESTE DA JOHNNY su un pezzo (più chiaro, più contrasto, specchiato...): dopo il pareggio, così non vengono annullate
        for k, (sg, pz) in enumerate(zip(segmenti, pezzi)):
            cz, fl = sg.get("correzione") or {}, []
            try:
                lum, con, sat = float(cz.get("luminosita") or 0), float(cz.get("contrasto") or 1), float(cz.get("saturazione") if cz.get("saturazione") is not None else 1)
                if abs(lum) > 0.005 or abs(con - 1) > 0.01 or abs(sat - 1) > 0.01:
                    fl.append(f"eq=brightness={max(-0.4, min(0.4, lum)):.3f}:contrast={max(0.6, min(1.6, con)):.3f}:saturation={max(0.0, min(2.0, sat)):.3f}")
                if sg.get("specchia"):
                    fl.append("hflip")
                if fl:
                    o2 = pz[:-4] + "_corr.mp4"
                    self.ff(["-i", pz, "-vf", ",".join(fl), "-an"] + X264_INT + [o2], f"correzione pezzo {k + 1}")
                    pezzi[k] = o2
                    self.report.append(f"pezzo {k + 1}: correzione chiesta da Johnny ({', '.join(fl)})")
            except Exception as e:
                self.avvisa("color", f"correzione del pezzo {k + 1} non riuscita: {str(e)[:80]}", "warn")
        with ThreadPoolExecutor(PARALLELO) as ex:
            volti = list(ex.map(self.volto, [dict(s, file=p, **{"in": 0}) for s, p in zip(segmenti, pezzi)]))

        # timeline: le transizioni sovrappongono le clip (la clip che entra parte prima della fine di quella che esce)
        pub = os.path.join(GRAFICHE, "public")
        os.makedirs(pub, exist_ok=True)
        sigla = f"m{int(time.time())}"
        clip, inizi, t = [], [], 0.0
        for k, (s, p, v) in enumerate(zip(segmenti, pezzi, volti)):
            dur = self.probe(p)["dur"]
            tr = VECCHIE_TR.get(s.get("transizione_in") or "", s.get("transizione_in") or "taglio") if k else None
            tr = tr if tr in TRANSIZIONI_REMOTION else "taglio"
            td = 0.0 if not k or tr == "taglio" else min(0.45 if tr not in ("dissolvenza", "light_leak") else 0.6, dur * 0.35, clip[-1]["durata"] * 0.35)
            inizio = max(0.0, t - td)
            nome = f"{sigla}_{k:02d}.mp4"
            shutil.copy(p, os.path.join(pub, nome))
            c = {"src": nome, "inizio": round(inizio, 3), "durata": round(dur, 3),
                 "movimento": s.get("movimento") or ("punch" if s.get("effetto") == "punch_in" else "push_in" if k % 3 == 0 else "ken_burns" if k % 3 == 1 else "push_out"),
                 "fuoco": {"x": (v or {}).get("cx", 0.5), "y": (v or {}).get("cy", 0.42)}}
            if k:
                c["ingresso"] = {"tipo": tr, "durata": round(td, 3)}
            clip.append(c)
            inizi.append(inizio)
            t = inizio + dur
        totale = round(t, 3)

        # sottotitoli dal parlato (se il regista li vuole) e titoli in motion graphics, lontani dalla faccia
        parole = []
        sott = P.get("sottotitoli") or {}
        if sott.get("usare"):
            self.avvisa("sottotitoli", "trascrivo il parlato con Whisper")
            parole = self.trascrivi_tratti(segmenti, inizi)
        evid = {norm(x) for x in (P.get("evidenzia") or []) if norm(x)}
        def clip_a(tt):
            return next((k for k in range(len(clip) - 1, -1, -1) if clip[k]["inizio"] <= tt), 0)
        titoli = []
        for x in (P.get("titoli") or P.get("testi") or [])[:14]:
            if not str(x.get("testo", "")).strip():
                continue
            da, a = float(x.get("da", 0)), float(x.get("a", 0)) or float(x.get("da", 0)) + 2.5
            k = clip_a(da)
            persona = bool(volti[k])
            pos = x.get("posizione") if x.get("posizione") in ("alto", "basso", "sx", "dx", "centro") else "alto"
            if persona and pos == "centro":
                pos = "alto"  # la faccia resta libera
            stile = x.get("stile") if x.get("stile") in STILI_TITOLO else "blur"
            ti = {"da": round(da, 3), "a": round(min(a, totale - 0.1), 3), "testo": str(x["testo"])[:80], "stile": stile, "posizione": pos,
                  "chiave": [w for w in str(x["testo"]).split() if norm(w) in evid] or x.get("evidenzia") or []}
            for campo in ("sotto", "parole", "numero", "animazione", "unita", "font"):
                if x.get(campo):
                    ti[campo] = x[campo]
            titoli.append(ti)
        for k, s in enumerate(segmenti):  # testo legato alla clip
            if s.get("testo") and s["testo"].get("testo"):
                x = s["testo"]
                titoli.append({"da": round(inizi[k] + 0.15, 3), "a": round(inizi[k] + clip[k]["durata"] - 0.1, 3), "testo": str(x["testo"])[:80],
                               "stile": x.get("stile") if x.get("stile") in STILI_TITOLO else "sale",
                               "posizione": "alto" if volti[k] else (x.get("posizione") if x.get("posizione") in ("alto", "basso", "centro") else "centro")})
        # i sottotitoli si nascondono quando un titolo sta in basso
        nascondi = [{"da": x["da"], "a": x["a"]} for x in titoli if x["posizione"] == "basso"]
        y_sott = 1330
        if any(volti):
            cy = max(v["cy"] for v in volti if v)
            y_sott = min(1430, max(1250, int((cy + 0.2) * 1920)))
        chiusura = P.get("chiusura") or {}
        if chiusura.get("testo"):
            # il cartello finale è l'unico punto in cui si dice cosa si promuove e come prenotare: dura almeno 3 s e ha la precedenza su tutto
            _dc = min(max(3.0, float(chiusura.get("durata") or 3)), max(2.4, totale * 0.2))
            titoli.append({"da": round(max(0, totale - _dc), 3), "a": round(totale - 0.05, 3), "testo": chiusura["testo"][:60], "stile": "impatto", "posizione": "centro" if not volti[-1] else "alto",
                           "sotto": chiusura.get("sottotesto") or None, "chiusura": True})
        # OGNI SCRITTA SULLA SUA IMMAGINE (reel 30, seconda versione: "Le risate." partiva sulla pallina e finiva sul papà, "Le mani." era
        # sulla nonna). Nei reel d'archivio un titolo vive dentro la clip in cui comincia: esce prima del taglio. Il gancio (da 0) resta libero.
        if P.get("clip_una_volta"):
            _fine = [inizi[k] + clip[k]["durata"] for k in range(len(clip))]
            for t in titoli:
                if t["da"] < 0.3 or t.get("chiusura"):
                    continue
                k = max([j for j in range(len(inizi)) if inizi[j] <= t["da"] + 0.25] or [0])
                if _fine[k] - t["da"] < 1.3 and k + 1 < len(inizi):  # comincia a fine clip: passa alla clip dopo
                    k += 1
                t["da"] = round(max(t["da"], inizi[k] + 0.15), 3)
                t["a"] = round(max(t["da"] + 1.2, min(t["a"], _fine[k] - 0.12)), 3)
        # UNA SCRITTA ALLA VOLTA (revisione di Claude sui reel 29 e 30, 1 dic 2026): i titoli arrivano da tre posti (titoli del regista,
        # testo legato alla clip, chiusura) e finivano uno sopra l'altro: lo stesso gancio scritto due volte, la chiusura sopra l'ultima frase.
        # Stessa frase due volte = se ne tiene una; due frasi insieme = la prima esce prima che entri la seconda.
        _frase = lambda t: re.sub(r"\W+", "", str(t.get("testo", "")).lower())
        titoli.sort(key=lambda t: t["da"])
        # il cartello finale non si tocca: gli altri titoli finiscono prima che cominci (1 dic 2026: la pulizia qui sotto lo aveva
        # cancellato, e il reel di Natale è uscito senza "Shooting di Natale" né invito a scrivere)
        _ch = next((t for t in titoli if t.get("chiusura")), None)
        if _ch:
            for t in titoli:
                if t is not _ch and t["a"] > _ch["da"] - 0.15:
                    t["a"] = round(_ch["da"] - 0.15, 3)
            titoli = [t for t in titoli if t is _ch or t["a"] - t["da"] >= 0.9]
        _puliti = []
        for t in titoli:
            if _puliti:
                pr = _puliti[-1]
                if t["da"] < pr["a"] + 0.4 and (_frase(pr) == _frase(t) or _frase(t) in _frase(pr) or _frase(pr) in _frase(t)):
                    if len(_frase(t)) > len(_frase(pr)):
                        pr["testo"] = t["testo"]
                    pr["a"] = max(pr["a"], t["a"])
                    continue
                if t["da"] < pr["a"] + 0.12:
                    pr["a"] = round(t["da"] - 0.15, 3)
                    if pr["a"] - pr["da"] < 0.9:
                        _puliti.pop()
            _puliti.append(t)
        titoli = _puliti
        stile_look = P.get("look_reel") or {}
        props = {
            "fps": FPS, "durata": totale, "clip": clip, "titoli": titoli,
            "sottotitoli": {"stile": sott.get("stile") if sott.get("stile") in STILI_SOTTOTITOLI else "box", "y": y_sott, "nascondi": nascondi,
                            "parole": [{"t": w["testo"], "da": round(w["t0"], 3), "a": round(w["t1"], 3), "k": norm(w["testo"]) in evid} for w in parole]} if parole else None,
            "look": {"grana": float(stile_look.get("grana", 0.06)), "vignetta": float(stile_look.get("vignetta", 0.32)), "bande": "bande_cinema" in globali,
                     "particelle": stile_look.get("particelle") if stile_look.get("particelle") in ("neve", "polvere", "coriandoli", "bokeh") else None,
                     "tinta": stile_look.get("tinta"), "tinta_forza": float(stile_look.get("tinta_forza", 0.2)),
                     "light_leaks": [round(inizi[k] - 0.3, 2) for k in range(1, len(clip)) if "light_leak" in globali and k % 3 == 1][:4]},
            "palette": {"accento": (P.get("palette") or {}).get("accento") or "#FFD43B"},
            "font": {"titoli": (P.get("font_reel") or {}).get("titoli") or "montserrat", "testo": (P.get("font_reel") or {}).get("testo") or "montserrat"},
            "finale": {"tipo": "bianco" if (P.get("finale") or "").lower() == "bianco" else "nero", "durata": 0.8},
        }
        # chiusura col logo del cliente: dopo il bianco il logo entra piano al centro (2,2 s in più)
        logo = (P.get("logo") or {}).get("file")
        if logo and os.path.exists(logo):
            nome_logo = f"{sigla}_logo{os.path.splitext(logo)[1] or '.png'}"
            shutil.copy(logo, os.path.join(pub, nome_logo))
            props["finale"] = {"tipo": "bianco", "durata": 0.8, "logo": nome_logo, "coda": 2.2}
            totale = round(totale + 2.2, 3)
            props["durata"] = totale
            self.report.append("chiusura: sfumato al bianco con il logo")
        # elementi grafici (frecce, cerchi, spunte, conto alla rovescia…) e barra di avanzamento chiesti dal Regista
        TIPI_EL = ("freccia", "freccia_curva", "cerchio", "riquadro", "sottolinea", "scarabocchio", "spunta", "croce", "scintille", "lente",
                   "conto_rovescia", "etichetta", "punto", "stelle")
        el = []
        for e in (P.get("elementi") or [])[:12]:
            if e.get("tipo") not in TIPI_EL:
                continue
            da = max(0.0, float(e.get("da", 0) or 0))
            a = min(totale - 0.05, float(e.get("a", 0) or 0) or da + 1.8)
            if a - da < 0.4:
                continue
            x = min(0.9, max(0.1, float(e.get("x", 0.5) or 0.5)))
            y = min(0.74, max(0.13, float(e.get("y", 0.5) or 0.5)))  # zona sicura dei Reel
            el.append({"tipo": e["tipo"], "da": round(da, 3), "a": round(a, 3), "x": x, "y": y, "dimensione": min(2.0, max(0.4, float(e.get("dimensione", 1) or 1))),
                       **({"colore": e["colore"]} if re.match(r"^#[0-9a-fA-F]{6}$", str(e.get("colore", ""))) else {}),
                       **({"testo": str(e["testo"])[:30]} if e.get("testo") else {}), **({"verso": e["verso"]} if e.get("verso") in ("sx", "dx", "su", "giu") else {}),
                       **({"numero": int(e["numero"])} if str(e.get("numero", "")).isdigit() else {})})
        if el:
            props["elementi"] = el
        if P.get("barra"):
            props["barra"] = True
        pj = os.path.join(self.tmp, "montaggio.json")
        with open(pj, "w") as f:
            json.dump(props, f, ensure_ascii=False)
        self.avvisa("vfx", f"monto con Remotion: {len(clip)} clip, {sum(1 for c in clip if c.get('ingresso', {}).get('tipo', 'taglio') != 'taglio')} transizioni, "
                           f"{len(titoli)} titoli animati" + (f", sottotitoli {props['sottotitoli']['stile']}" if parole else ""))
        anim = os.path.join(self.tmp, "montaggio.mp4")
        semplice = (not titoli and not parole and not props.get("elementi") and not props.get("barra") and not props["finale"].get("logo") and all(c.get("ingresso", {}).get("tipo", "taglio") == "taglio" for c in clip)
                    and not props["look"]["particelle"] and not props["look"]["light_leaks"] and not props["look"]["bande"] and not props["look"]["tinta"])
        if semplice:
            # nessuna grafica: unisco i pezzi con ffmpeg, fotogramma per fotogramma, e sfumo il finale
            # filtro concat (ogni pezzo decodificato per conto suo): il "concat demuxer" usava le intestazioni H.264 del
            # primo pezzo per tutti e gli altri uscivano a quadretti e sbavature
            dfin = float(props["finale"].get("durata", 0.8))
            colore = "white" if props["finale"]["tipo"] == "bianco" else "black"
            ingressi = []
            for c in clip:
                ingressi += ["-i", os.path.join(pub, c["src"])]
            # color finale sul reel intero (stessa LUT/look su tutte le clip, una volta sola), poi la sfumatura
            fin = ""
            if getattr(self, "color_finale", False):
                fc = [self.filtro_colore(self._lut_look)]
                nl = self.nero_lut()
                if nl:
                    fc.append(nl)
                fin = "," + ",".join(x for x in fc if x)
                self.report.append("color finale applicata una volta su tutto il reel (metodo di Johnny)")
            catena = "".join(f"[{k}:v]setsar=1,fps={FPS}[v{k}];" for k in range(len(clip))) + "".join(f"[v{k}]" for k in range(len(clip))) + \
                     f"concat=n={len(clip)}:v=1:a=0{fin},fade=t=out:st={max(0, totale - dfin):.3f}:d={dfin:.3f}:color={colore},format=yuv420p[out]"
            self.ff(ingressi + ["-filter_complex", catena, "-map", "[out]", "-an"] + X264_INT + [anim], "unisco i pezzi")
            for x in os.listdir(pub):
                if x.startswith(sigla):
                    os.remove(os.path.join(pub, x))
            self.report.append("unione diretta dei pezzi (nessuna grafica: Remotion non serve)")
        try:
            if semplice:
                raise StopIteration
            p = subprocess.run(["npx", "remotion", "render", "src/index.ts", "Montaggio", anim, f"--props={pj}", "--codec=h264", "--crf=16", "--muted",
                                "--concurrency=4", "--log=error"], cwd=GRAFICHE, capture_output=True, text=True, timeout=3000)
            if p.returncode != 0 or not os.path.exists(anim):
                raise RuntimeError("render del montaggio non riuscito: " + (p.stderr or p.stdout)[-600:])
        except StopIteration:
            pass
        finally:
            for x in os.listdir(pub):
                if x.startswith(sigla):
                    os.remove(os.path.join(pub, x))
        if getattr(self, "color_finale", False) and not semplice:
            # montato con transizioni/effetti ma senza scritte: la color finale va comunque sul reel intero
            fc = [x for x in [self.filtro_colore(self._lut_look), self.nero_lut()] if x]
            if fc:
                col = os.path.join(self.tmp, "montaggio_col.mp4")
                self.ff(["-i", anim, "-vf", ",".join(fc) + ",format=yuv420p", "-an"] + X264_INT + [col], "color finale sul reel")
                anim = col
                self.report.append("color finale applicata una volta su tutto il reel (metodo di Johnny)")
        # tavola di controllo cifrata (per vederla prima di consegnare)
        os.makedirs("/tmp/tavole", exist_ok=True)
        tempi = [min(totale - 0.2, c["inizio"] + c["durata"] * 0.5) for c in clip][:10]
        try:
            import hyperframes_reel as HF
            HF.tavola(anim, f"/tmp/tavole/tavola_{P.get('_lavoro', 'reel')}.jpg", tempi)
        except Exception:
            pass
        segmenti_mix = segmenti
        for s, pz in zip(segmenti_mix, pezzi):
            s.setdefault("_vel", float(s.get("velocita", 1) or 1) if not s.get("rallenty") else 0.5)
            s.setdefault("_in", float(s.get("in", 0)))
        tagli = [(inizi[k], (clip[k].get("ingresso") or {}).get("tipo", "taglio_netto")) for k in range(1, len(clip))]
        punch = [inizi[k] for k, s in enumerate(segmenti) if s.get("effetto") == "punch_in"]
        ass = os.path.join(self.tmp, "vuoto.ass")
        with open(ass, "w", encoding="utf-8") as f:
            f.write(self.intestazione_ass(["Vuoto,Arial,20,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1"]))
        if not (P.get("musica") or {}).get("file"):
            self.report.append("senza musica: la aggiungo in pubblicazione dalla libreria di Instagram (o mettila nella cartella Musica)")
        self.avvisa("audio", "mix: suono delle clip, " + ("musica a tempo, " if (P.get("musica") or {}).get("file") else "") + "whoosh sulle transizioni, −14 LUFS")
        self.fine_nero = 0.8
        self.mixa(anim, ass, totale, segmenti_mix, inizi, tagli, punch, out_finale)
        rep = self.revisiona(out_finale)
        rep["secondi_di_lavoro"] = round(time.time() - t0)
        rep["formato"] = self.NOME
        rep["problemi"] = [x for x in rep["problemi"] if "trema ancora" not in x] + [x for x in self.qc if "trema ancora" in x]
        self.avvisa("revisore", f"controllo: {rep['durata']}s · {len(titoli)} titoli · {rep['lufs']} LUFS" + (" · ⚠ " + "; ".join(rep["problemi"]) if rep["problemi"] else " · tutto ok"))
        return rep


FORMATI = {"talking_head": TalkingHead, "carosello": Carosello, "split_grafico": SplitGrafico, "parole_dietro": StileClassico, "classico": StileClassico, "parole_cinetiche": ParoleCinetiche, "parole_dietro_vecchio": ParoleDietro, "hf_talking": HyperTalking,
           "montatore": MontatoreCompleto}


# STILI CON IL NOME per i reel avatar: Johnny scrive "stile classico" / "stile cinetico" nella richiesta e l'agenzia lo passa
# nel piano come "stile_reel". Per aggiungere uno stile: classe qui + sinonimo in worker/src/avatar.js (stileReel).
class StileLista(ParoleCinetiche):
    """STILE LISTA (riferimenti DgSso8CThGm, DfcJIAlo1Hu): titolo "3 mosse in 55 secondi", elenco numerato a destra con la
    voce in corso in arancio, scheda-telefono sul petto con la ripresa della voce. Senza elenco detto -> stile classico."""
    NOME = "lista"
    motore_stile = lambda self: __import__("lista")


class StileStudio(ParoleCinetiche):
    """STILE STUDIO (riferimento DdXX4Llv8Pn): sfondo blu notte a grana, titolo col pallino arancio, finestra scura che
    scrive da sola il parlato (o mostra la ripresa del passaggio), Johnny nel riquadro sotto, riepilogo con le spunte."""
    NOME = "studio"
    motore_stile = lambda self: __import__("studio")


STILI_REEL = {"classico": StileClassico, "base": StileClassico, "cinetico": ParoleCinetiche, "lista": StileLista, "studio": StileStudio}


def montatore_per(piano):
    if piano.get("formato") == "parole_dietro" and piano.get("stile_reel") in STILI_REEL:
        return STILI_REEL[piano["stile_reel"]]
    return FORMATI.get(piano.get("formato"), Montatore)
