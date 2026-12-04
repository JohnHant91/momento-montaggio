#!/usr/bin/env python3
"""Motore "occhi" di Momento Reel (gira su GitHub Actions). Niente Gemini.

Per ogni video da guardare (reel di riferimento o clip grezza da pCloud):
  1. lo scarica (pCloud, link mp4 di TikTok/IG via Apify, YouTube con yt-dlp)
  2. lo MISURA qui, gratis: tagli esatti (ffmpeg), durata inquadrature, nitidezza, esposizione,
     movimento, BPM della musica, parlato trascritto (Whisper)
  3. estrae i fotogrammi chiave (gancio + uno per inquadratura) in due tavole JPEG con i tempi
  4. manda misure + tavole alla regia (Cloudflare), che le fa guardare a Claude

Qui non c'è nessuna chiave: il motore si presenta con l'identità OIDC firmata da GitHub
e ogni lavoro ha un lasciapassare usa-e-getta.
"""
import base64, hashlib, io, json, math, os, re, shutil, subprocess, sys, tempfile, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
CACHE_CLIP = os.environ.get("CACHE_CLIP") or "/tmp/cache_clip"  # cache cifrata del girato fra un giro e l'altro dello stesso lavoro (actions/cache)

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

REGIA = os.environ.get("REGIA", "https://momento-reel.gestionalelcl.workers.dev").rstrip("/")
PCLOUD_HOSTS = os.environ.get("PCLOUD_HOSTS")  # solo per i test
DURATA_MAX = int(os.environ.get("DURATA_MAX_MIN", "50")) * 60
PARALLELO = int(os.environ.get("PARALLELO", "2"))
WHISPER_MODELLO = os.environ.get("WHISPER_MODELLO", "medium")  # medium: timestamp parola-per-parola piu' precisi (sync grafiche a tempo)
UA = "momento-montaggio/2.0"
INIZIO = time.time()
LAVORO = (os.environ.get("LAVORO") or "").strip()  # motore dedicato a un solo reel (lanciato dalla regia): in parallelo con gli altri
FERMO = {"motivo": None}
_whisper = {"m": None}
import threading
_lock_whisper = threading.Lock()


def log(*a):
    print(f"[motore {time.strftime('%H:%M:%S')}]", *a, flush=True)


# ------------------------------------------------------------------ comunicazione con la regia
def http(url, data=None, headers=None, method=None, timeout=600):
    req = urllib.request.Request(url, data=data, method=method or ("POST" if data is not None else "GET"))
    req.add_header("user-agent", UA)
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    return urllib.request.urlopen(req, timeout=timeout)


def token_github():
    if os.environ.get("TOKEN_PROVA"):
        return os.environ["TOKEN_PROVA"]
    url, tok = os.environ.get("ACTIONS_ID_TOKEN_REQUEST_URL"), os.environ.get("ACTIONS_ID_TOKEN_REQUEST_TOKEN")
    if not url or not tok:
        sys.exit("manca l'identità OIDC di GitHub (serve 'permissions: id-token: write')")
    with http(url + "&audience=momento-reel", headers={"authorization": "bearer " + tok}) as r:
        return json.load(r)["value"]


def prossimo():
    try:
        q = f"?lavoro={LAVORO}" if LAVORO else ""
        with http(REGIA + "/api/motore/prossimo" + q, data=b"", headers={"authorization": "Bearer " + token_github()}) as r:
            return None if r.status == 204 else json.load(r)
    except urllib.error.HTTPError as e:
        log("la regia ha risposto", e.code, e.read()[:300])
        return None


def regia(lavoro, azione, indice=None, corpo=None, timeout=900):
    q = f"?i={indice}&tipo={lavoro['tipo']}" if indice is not None else f"?tipo={lavoro['tipo']}"
    data = json.dumps(corpo or {}).encode()
    with http(f"{REGIA}/api/motore/{lavoro['id']}/{azione}{q}", data=data, timeout=timeout,
              headers={"x-pass": lavoro["pass"], "content-type": "application/json"}) as r:
        return json.loads(r.read() or b"{}")


# ------------------------------------------------------------------ download
def link_pcloud(lavoro, fileid):
    hosts = PCLOUD_HOSTS.split(",") if PCLOUD_HOSTS else (
        ["https://eapi.pcloud.com", "https://api.pcloud.com"] if lavoro.get("pcloud_eu") else ["https://api.pcloud.com", "https://eapi.pcloud.com"])
    ultimo = None
    for h in hosts:
        q = urllib.parse.urlencode({"code": lavoro["pcloud_code"], "fileid": fileid})
        with http(f"{h}/getpublinkdownload?{q}", timeout=60) as r:
            d = json.load(r)
        if d.get("result") == 0:
            return ("" if d["hosts"][0].startswith("http") else "https://") + d["hosts"][0] + d["path"]
        ultimo = d
    raise RuntimeError(f"pCloud: {ultimo.get('error') or ultimo}")


def scarica_url(url, dest):
    try:
        with http(url, timeout=900, headers={"user-agent": "Mozilla/5.0"}) as r, open(dest, "wb") as f:
            atteso = int(r.headers.get("content-length") or 0)
            shutil.copyfileobj(r, f, 1 << 22)
        if atteso and os.path.getsize(dest) != atteso:  # connessione caduta a metà: il file è troncato
            raise RuntimeError(f"download troncato ({os.path.getsize(dest) // 1048576} di {atteso // 1048576} MB)")
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"download non riuscito (HTTP {e.code}): link scaduto o non pubblico")


# ------------------------------------------------------------------ girato storto o con le bande nere
TRASP = {90: "transpose=1", -90: "transpose=2", 270: "transpose=2", 180: "hflip,vflip"}


def bande_nere(path, durata, immagine):
    """Bande nere fisse (letterbox/pillarbox) in tutto il girato: ritaglio da togliere, o None.
    Prudente: le bande devono essere simmetriche e uguali in 3 punti della clip (un fondo scuro non le sostituisce)."""
    punti = [0] if immagine else [max(0, durata * f - 1) for f in (0.2, 0.5, 0.8)]
    scatole = []
    for t in punti:
        cmd = ["ffmpeg", "-hide_banner", "-ss", f"{t:.2f}", "-i", path] + (["-frames:v", "1"] if immagine else ["-t", "2"]) + \
              ["-vf", "cropdetect=limit=20:round=2:reset=0", "-f", "null", "-"]
        trovati = re.findall(r"crop=(\d+):(\d+):(\d+):(\d+)", esegui(cmd, 300).stderr)
        if not trovati:
            return None
        scatole.append(tuple(map(int, trovati[-1])))
    if len(set(scatole)) > 1 and max(abs(a[k] - b[k]) for a in scatole for b in scatole for k in range(4)) > 8:
        return None
    w, h, x, y = scatole[-1]
    t = tecnico(path)
    W, H = (int(v) for v in t["risoluzione"].split("x"))
    if w < W * 0.5 or h < H * 0.5 or (w >= W * 0.97 and h >= H * 0.97):
        return None
    if abs(x - (W - w - x)) > 10 or abs(y - (H - h - y)) > 10:
        return None
    return f"crop={w}:{h}:{x}:{y}"


def verso_clip(lavoro, file_per_k):
    """{chiave: gradi} per le clip coricate o capovolte. Un fotogramma piccolo per clip, tutte in una chiamata sola."""
    voci = []
    for k, f in file_per_k.items():
        t = tecnico(f)
        if t.get("codec") in ("mjpeg", "png", "webp") or not t.get("durata_sec"):
            continue
        p = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{(t['durata_sec'] or 1) * 0.4:.2f}", "-i", f, "-frames:v", "1",
                            "-vf", "scale=512:512:force_original_aspect_ratio=decrease", "-q:v", "4", "-f", "image2", "-"], capture_output=True, timeout=120)
        if p.stdout:
            voci.append((k, base64.b64encode(p.stdout).decode()))
    if not voci:
        return {}
    r = regia(lavoro, "verso", corpo={"immagini": [j for _, j in voci]}, timeout=300)
    if r.get("errore") or len(r.get("gradi") or []) != len(voci):
        raise RuntimeError(r.get("errore") or "risposta incompleta")
    out = {}
    for i, g in enumerate(r.get("gradi") or []):
        if i < len(voci) and g in (90, -90, 180):
            out[voci[i][0]] = g
    return out


def raddrizza(path, ruota, avvisa=None):
    """Gira il girato nel verso giusto (se Iris l'ha visto storto) e toglie le bande nere zoomando dentro l'immagine.
    Il file corretto sostituisce quello scaricato, così tutto il montaggio lavora già sul girato dritto."""
    try:
        t = tecnico(path)
        immagine = t.get("codec") in ("mjpeg", "png", "webp", "bmp", "tiff") or (t.get("durata_sec") or 0) < 0.2
        filtri = []
        taglio = bande_nere(path, t.get("durata_sec") or 0, immagine)
        if taglio:
            filtri.append(taglio)
        W, H = (int(v) for v in t["risoluzione"].split("x"))
        if ruota == "auto":  # piani vecchi: le orizzontali restano orizzontali
            r = 0
        else:
            try:
                r = int(ruota or 0)
            except (TypeError, ValueError):
                r = 0
        if r in TRASP:
            filtri.append(TRASP[r])
        if not filtri:
            return path
        out = path + (".dritta.jpg" if immagine else ".dritta.mp4")
        cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", path, "-vf", ",".join(filtri)]
        cmd += (["-frames:v", "1", "-q:v", "2"] if immagine else ["-map", "0:v:0", "-map", "0:a?", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart"])
        p = esegui(cmd + [out], 1800)
        if p.returncode != 0 or not os.path.exists(out) or os.path.getsize(out) < 1000:
            return path
        os.replace(out, path)
        if avvisa:
            cosa = ([{90: "girata di 90° in senso orario", -90: "girata di 90° in senso antiorario", 270: "girata di 90° in senso antiorario", 180: "capovolta"}[r]] if r in TRASP else []) + (["tolte le bande nere"] if taglio else [])
            avvisa("motore", f"{os.path.basename(path)[-24:]}: " + " e ".join(cosa))
        return path
    except Exception:
        return path


def inquadra_su(lavoro, path, t, oggetto, durata=0):
    """Dove tagliare il 9:16 perché l'oggetto (es. "la scatola") stia al centro: Claude lo trova sul fotogramma INTERO
    (l'orizzontale resta orizzontale), il montatore sposta lì il ritaglio e, se l'oggetto è piccolo, stringe un po'."""
    # tre fotogrammi del pezzo (inizio, metà, fine): l'oggetto si muove, il riquadro deve contenerlo per tutta la durata
    foto = []
    for tt in ([t] if not durata else [t - durata * 0.35, t, t + durata * 0.35]):
        p = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, tt):.2f}", "-i", path, "-frames:v", "1",
                            "-vf", "scale=768:768:force_original_aspect_ratio=decrease", "-q:v", "5", "-f", "image2", "-"],
                           capture_output=True, timeout=120)
        if p.stdout:
            foto.append(base64.b64encode(p.stdout).decode())
    if not foto:
        return None
    r = regia(lavoro, "fuoco", corpo={"jpeg": foto[len(foto) // 2], "fotogrammi": foto, "oggetto": oggetto}, timeout=180)
    if not r.get("trovato"):
        if r.get("errore"):  # non è "non c'è": è la ricerca che non ha funzionato. Va detto, altrimenti sembra colpa del girato
            raise RuntimeError("ricerca dell'oggetto non riuscita: " + str(r["errore"])[:140])
        return None
    tt = tecnico(path)
    sw, sh = (int(v) for v in tt["risoluzione"].split("x"))
    W, H = 1080, 1920
    out = {}
    if sw / sh > W / H + 0.02:  # orizzontale: il ritaglio 9:16 si sposta sull'oggetto
        cw = sh * W / H
        x0 = min(max(0, r["x"] * sw - cw / 2), sw - cw)
        out["centro_x"] = round(r["x"], 3)
        wx, ww = (r["x"] * sw - x0) / cw, r["w"] * sw / cw
    else:
        wx, ww = r["x"], r["w"]
    z = min(2.2, 0.5 / max(0.05, ww, r["h"] * 0.9))  # stringo solo se l'oggetto è piccolo (deve prendere ~metà schermo)
    if z > 1.1:
        # l'oggetto va al centro della ZONA SICURA del Reel (220-1470 px → 44% dell'altezza), non al centro dello schermo
        out["zoom_fisso"] = {"z": round(z, 2), "cx": round(min(1, max(0, wx)), 3), "cy": round(min(1, max(0, r["y"] + 0.06 / z)), 3)}
    return out or None


def scarica(lavoro, el, cartella):
    dest = os.path.join(cartella, f"v_{el['indice']}")
    if el.get("fileid"):
        scarica_url(link_pcloud(lavoro, el["fileid"]), dest)
    elif el.get("video_url"):
        scarica_url(el["video_url"], dest)
    elif el.get("url"):
        if not shutil.which("yt-dlp"):
            raise RuntimeError("yt-dlp non installato")
        p = subprocess.run(["yt-dlp", "-q", "--no-playlist", "-f", "b[height<=1080][ext=mp4]/b[height<=1080]/b", "-o", dest + ".%(ext)s", el["url"]],
                           capture_output=True, text=True, timeout=600)
        trovati = [f for f in os.listdir(cartella) if f.startswith(f"v_{el['indice']}.")]
        if p.returncode != 0 or not trovati:
            raise RuntimeError("il sito non ha lasciato scaricare il video: " + (p.stderr.strip().splitlines() or ["?"])[-1][:200])
        os.replace(os.path.join(cartella, trovati[0]), dest)
    else:
        raise RuntimeError("nessun video scaricabile")
    return dest


# ------------------------------------------------------------------ misure
def esegui(cmd, timeout=900):
    return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)


def tecnico(path):
    d = json.loads(esegui(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", path], 120).stdout or "{}")
    v = next((s for s in d.get("streams", []) if s.get("codec_type") == "video"), {})
    num, _, den = (v.get("avg_frame_rate") or v.get("r_frame_rate") or "0/1").partition("/")
    fps = round(float(num) / float(den), 2) if float(den or 0) else 0
    w, h = int(v.get("width") or 0), int(v.get("height") or 0)
    for sd in v.get("side_data_list", []) or []:
        if abs(int(sd.get("rotation", 0) or 0)) in (90, 270):
            w, h = h, w
    return {
        "durata_sec": round(float(d.get("format", {}).get("duration") or 0), 2),
        "risoluzione": f"{w}x{h}", "fps": fps, "codec": v.get("codec_name"),
        "orientamento": "verticale" if h > w else "orizzontale" if w > h else "quadrato",
        "audio": any(s.get("codec_type") == "audio" for s in d.get("streams", [])),
        "rallenty_possibile": fps >= 48,
    }


def tagli(path, soglia):
    """Tempi esatti dei cambi d'inquadratura (rilevamento scene di ffmpeg)."""
    p = esegui(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-an", "-vf",
                f"scale=320:-2,select='gt(scene,{soglia})',showinfo", "-f", "null", "-"])
    t = [float(m) for m in re.findall(r"pts_time:([\d.]+)", p.stderr)]
    pul = []
    for x in t:  # due "tagli" a meno di 0,25 s sono lo stesso taglio (flash, transizioni)
        if not pul or x - pul[-1] > 0.25:
            pul.append(round(x, 2))
    return pul


def fotogramma(path, t, larghezza=None):
    vf = ["-vf", f"scale={larghezza}:-2"] if larghezza else []
    p = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-ss", f"{max(t, 0):.3f}", "-i", path, "-frames:v", "1", *vf,
                        "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True, timeout=120)
    if p.returncode != 0 or not p.stdout:
        return None
    return Image.open(io.BytesIO(p.stdout)).convert("RGB")


def qualita(img):
    """Nitidezza (varianza del laplaciano), luminosità, % bruciato/chiuso su un fotogramma piccolo."""
    g = np.asarray(img.convert("L").resize((480, int(480 * img.height / img.width))), dtype=np.float32)
    lap = -4 * g[1:-1, 1:-1] + g[:-2, 1:-1] + g[2:, 1:-1] + g[1:-1, :-2] + g[1:-1, 2:]
    return {"nitidezza": round(float(lap.var()), 1), "luminosita": round(float(g.mean()), 1),
            "bruciato_pct": round(float((g > 250).mean() * 100), 1), "chiuso_pct": round(float((g < 8).mean() * 100), 1)}, g


def audio_wav(path, dest, sr=16000):
    p = esegui(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", path, "-vn", "-ac", "1", "-ar", str(sr), "-f", "s16le", dest], 600)
    if p.returncode != 0 or not os.path.exists(dest) or os.path.getsize(dest) < sr:
        return None
    return np.fromfile(dest, dtype=np.int16).astype(np.float32) / 32768.0


def bpm(y, sr=16000):
    """Stima del tempo: forza degli attacchi + autocorrelazione (60-180 BPM)."""
    if y is None or len(y) < sr * 4:
        return None, 0.0
    # Bibbia di montaggio: i battiti si misurano con librosa quando è installato (più preciso sul tempo); altrimenti il metodo di casa
    try:
        import librosa
        tempo, battiti = librosa.beat.beat_track(y=np.asarray(y, dtype=np.float32), sr=sr)
        tempo = float(np.atleast_1d(tempo)[0])
        if 50 <= tempo <= 200 and len(battiti) >= 8:
            t = librosa.frames_to_time(battiti, sr=sr)
            passo = np.diff(t)
            regolare = 1.0 - min(1.0, float(np.std(passo) / (np.mean(passo) + 1e-9)) * 4)
            return round(tempo, 1), round(max(0.2, regolare), 2)
    except Exception:
        pass
    hop, win = 256, 1024
    n = 1 + (len(y) - win) // hop
    if n < 50:
        return None, 0.0
    idx = np.arange(win)[None, :] + hop * np.arange(n)[:, None]
    spec = np.abs(np.fft.rfft(y[idx] * np.hanning(win), axis=1))
    flux = np.maximum(0, np.diff(np.log1p(spec), axis=0)).sum(axis=1)
    flux = flux - flux.mean()
    if not flux.any():
        return None, 0.0
    ac = np.correlate(flux, flux, mode="full")[len(flux) - 1:]
    fr = sr / hop
    lag = np.arange(len(ac)) / fr
    ok = (lag >= 60 / 180) & (lag <= 60 / 60)
    if not ok.any():
        return None, 0.0
    i = np.argmax(ac * ok)
    forza = float(ac[i] / (ac[0] + 1e-9))
    return round(60 / lag[i], 1), round(forza, 2)


def volume(path):
    p = esegui(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-vn", "-af", "ebur128", "-f", "null", "-"], 600)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", p.stderr)
    return float(m[-1]) if m else None


def trascrivi(y):
    """Trascrizione da audio già decodificato (16 kHz mono): niente decodifica di faster-whisper/PyAV."""
    if y is None or len(y) < 16000:
        return {"presente": False}
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        return {"presente": None, "nota": "Whisper non installato"}
    with _lock_whisper:  # un solo modello in memoria, una trascrizione alla volta
        if _whisper["m"] is None:
            _whisper["m"] = WhisperModel(WHISPER_MODELLO, device="cpu", compute_type="int8")
        seg, info = _whisper["m"].transcribe(y, vad_filter=True, beam_size=1)
        righe = [{"da": round(s.start, 2), "a": round(s.end, 2), "testo": s.text.strip()} for s in seg if s.text.strip()]
    return {"presente": bool(righe), "lingua": info.language if righe else None, "trascrizione": righe[:80]}


# ------------------------------------------------------------------ tavole di fotogrammi
def font(dim):
    for f in (os.environ.get("FONT_RISERVA", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"), "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"):
        if os.path.exists(f):
            return ImageFont.truetype(f, dim)
    return ImageFont.load_default()


def tavola(quadri, colonne, lato_max=1560):
    """Griglia di fotogrammi con il tempo scritto sopra, lato lungo ≤ 1560 px (ottimo per Claude)."""
    quadri = [(t, im) for t, im in quadri if im is not None]
    if not quadri:
        return None
    w0, h0 = quadri[0][1].size
    colonne = max(1, min(colonne, len(quadri)))
    righe = math.ceil(len(quadri) / colonne)
    cella_w = int(min(lato_max / colonne, lato_max / righe * w0 / h0))
    cella_h = int(cella_w * h0 / w0)
    out = Image.new("RGB", (cella_w * colonne, cella_h * righe), (12, 12, 12))
    f = font(max(14, cella_w // 11))
    d = ImageDraw.Draw(out)
    for k, (t, im) in enumerate(quadri):
        x, y = (k % colonne) * cella_w, (k // colonne) * cella_h
        out.paste(im.resize((cella_w - 4, cella_h - 4)), (x + 2, y + 2))
        etichetta = f"{t:.1f}s" if isinstance(t, (int, float)) else str(t)
        b = d.textbbox((0, 0), etichetta, font=f)
        d.rectangle([x + 4, y + 4, x + 12 + b[2], y + 10 + b[3]], fill=(0, 0, 0))
        d.text((x + 8, y + 6), etichetta, font=f, fill=(255, 220, 0))
    buf = io.BytesIO()
    out.save(buf, "JPEG", quality=82)
    return base64.b64encode(buf.getvalue()).decode()


# ------------------------------------------------------------------ analisi di un video
def analizza(lavoro, el, cartella):
    t0 = time.time()
    path = scarica(lavoro, el, cartella)
    mb = os.path.getsize(path) / 1048576
    rif = lavoro["tipo"] == "riferimenti"
    if not rif and (el.get("tipo") == "immagine" or re.search(r"\.(jpe?g|png|webp|heic)$", el.get("nome", ""), re.I)):
        return analizza_immagine(el, path, mb, t0)
    if not rif and (el.get("tipo") == "musica" or re.search(r"\.(mp3|m4a|wav|aac|flac|ogg)$", el.get("nome", ""), re.I)):
        return analizza_musica(el, path, t0)
    tec = tecnico(path)
    durata = tec["durata_sec"] or 1

    cuts = tagli(path, 0.30 if rif else 0.45)
    bordi = [0.0] + [c for c in cuts if 0 < c < durata] + [durata]
    shots = [(bordi[i], bordi[i + 1]) for i in range(len(bordi) - 1) if bordi[i + 1] - bordi[i] > 0.05]
    durate = [b - a for a, b in shots] or [durata]

    # fotogrammi: per i riferimenti uno al centro di ogni inquadratura, per le clip uno ogni ~2 s
    if rif:
        punti = [(a + b) / 2 for a, b in shots]
        if len(punti) > 16:
            punti = [punti[round(i * (len(punti) - 1) / 15)] for i in range(16)]
    else:
        n = int(min(12, max(4, durata // 2)))
        punti = [durata * (i + 0.5) / n for i in range(n)]
    larg = 480
    quadri = [(t, fotogramma(path, t, larg)) for t in punti]
    misure_q, grigi = [], []
    for t, im in quadri:
        if im is not None:
            q, g = qualita(im)
            misure_q.append({"t": round(t, 2), **q})
            grigi.append(g)
    movimento = [round(float(np.abs(grigi[i + 1] - grigi[i]).mean()), 1) for i in range(len(grigi) - 1)
                 if grigi[i].shape == grigi[i + 1].shape]

    immagini = []
    gancio = [(t, fotogramma(path, t, 540)) for t in [0, 0.5, 1.0, 1.5, 2.0, 2.8] if t < durata]
    if rif:
        immagini.append({"cosa": "primi 3 secondi (il gancio)", "jpeg": tavola(gancio, 3)})
    immagini.append({"cosa": "un fotogramma per inquadratura" if rif else "fotogrammi in ordine di tempo",
                     "jpeg": tavola(quadri, 4)})

    wav = os.path.join(cartella, f"a_{el['indice']}.raw")
    y = audio_wav(path, wav) if tec["audio"] else None
    tempo, forza_beat = bpm(y)
    # i tagli cadono sul beat? (distanza media dalla griglia del tempo stimato)
    sul_beat = None
    if tempo and len(cuts) >= 3:
        periodo = 60 / tempo
        scarti = [min((c % periodo), periodo - (c % periodo)) / periodo for c in cuts]
        sul_beat = round(1 - 2 * float(np.mean(scarti)), 2)  # 1 = perfettamente sul beat, ~0 = a caso
    try:
        parlato = trascrivi(y) if tec["audio"] else {"presente": False}
    except Exception as e:  # la trascrizione non deve mai bloccare l'analisi
        parlato = {"presente": None, "nota": f"trascrizione non riuscita: {str(e)[:120]}"}

    misure = {
        "tecnico": tec, "dimensione_mb": round(mb, 1),
        "tagli_sec": cuts[:120], "numero_tagli": len(cuts), "numero_inquadrature": len(shots),
        "durata_media_inquadratura_sec": round(float(np.mean(durate)), 2),
        "inquadratura_piu_breve_sec": round(min(durate), 2), "inquadratura_piu_lunga_sec": round(max(durate), 2),
        "qualita_fotogrammi": misure_q, "movimento_tra_fotogrammi": movimento,
        "volume_lufs": volume(path) if tec["audio"] else None,
        "bpm_stimato": tempo, "regolarita_beat": forza_beat, "tagli_sul_beat_indice": sul_beat,
        "parlato": parlato,
    }
    if not rif:
        # occhio del videomaker (gratis): quando succedono i gesti e dove la camera trema/è sfocata. Le posizioni no:
        # la clip qui non è ancora raddrizzata, sinistra/destra sarebbero sbagliate
        try:
            import occhio as OC
            le = OC.leggi_scheda(OC.guarda(path))
            misure["occhio"] = OC.scheda_breve(le, posizioni=False)[:600]
        except Exception as e:
            log(f"occhio non riuscito: {str(e)[:80]}")
    for f in (path, wav):
        if os.path.exists(f):
            os.remove(f)
    log(f"{el['nome'][:50]}: {mb:.0f} MB · {tec['risoluzione']} {tec['fps']}fps · {len(cuts)} tagli · "
        f"BPM {tempo} · parlato {'sì' if parlato.get('presente') else 'no'} · {time.time() - t0:.0f}s")
    return {"misure": misure, "immagini": [i for i in immagini if i["jpeg"]]}


def analizza_musica(el, path, t0):
    """Brano: durata, tempo (BPM), griglia dei battiti, dove entra la parte forte, picchi. Serve al Regista per tagliare a tempo."""
    raw = path + ".raw"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", path, "-ac", "1", "-ar", "22050", "-f", "s16le", raw], check=True)
    y = np.fromfile(raw, dtype=np.int16).astype(np.float32) / 32768.0
    os.remove(raw)
    sr, hop, n = 22050, 512, 1024
    durata = len(y) / sr
    fr = np.lib.stride_tricks.sliding_window_view(y, n)[::hop] * np.hanning(n)
    S = np.log1p(np.abs(np.fft.rfft(fr, axis=1)))
    flux = np.maximum(0, np.diff(S, axis=0)).sum(1)
    flux = (flux - flux.mean()) / (flux.std() + 1e-9)
    fps = sr / hop
    ac = np.correlate(flux, flux, "full")[len(flux) - 1:]
    lo, hi = int(fps * 60 / 180), int(fps * 60 / 70)
    lag = lo + int(np.argmax(ac[lo:hi]))
    bpm = 60 * fps / lag
    # fase della griglia: lo spostamento che allinea meglio i battiti ai picchi
    fasi = [flux[int(f)::lag].sum() for f in range(lag)]
    primo = int(np.argmax(fasi)) / fps
    battiti = [round(primo + i * 60 / bpm, 3) for i in range(int((durata - primo) * bpm / 60) + 1)]
    sec = int(durata)
    db = [round(20 * math.log10(math.sqrt(float((y[i * sr:(i + 1) * sr] ** 2).mean())) + 1e-9), 1) for i in range(sec)]
    base = float(np.median(db[:4])) if len(db) > 4 else (db[0] if db else -30)
    entrata = next((i for i, v in enumerate(db) if v > base + 4), None)
    picchi = [round(i / fps, 2) for i in range(1, len(flux) - 1) if flux[i] > 3 and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1]][:80]
    log(f"{el['nome'][:50]}: musica {durata:.1f}s · {bpm:.0f} BPM · parte forte a {entrata}s · {time.time() - t0:.0f}s")
    os.remove(path)
    return {"misure": {"tecnico": {"tipo": "musica", "durata_sec": round(durata, 2)},
                       "musica": {"bpm": round(bpm, 1), "battuta_sec": round(60 / bpm, 3), "primo_battito": round(primo, 3), "battiti": battiti[:200],
                                  "entrata": entrata, "volume_al_secondo_db": db, "picchi": picchi}}, "immagini": []}


def analizza_immagine(el, path, mb, t0):
    """Foto o slide di carosello: niente tempi né audio, solo l'immagine e le sue misure."""
    try:
        im = Image.open(path).convert("RGB")
    except Exception:
        im = fotogramma(path, 0)
    if im is None:
        raise RuntimeError("immagine non leggibile")
    q, _ = qualita(im)
    w, h = im.size
    misure = {"tecnico": {"tipo": "immagine", "risoluzione": f"{w}x{h}", "orientamento": "verticale" if h > w else "orizzontale" if w > h else "quadrato",
                          "durata_sec": 0, "audio": False}, "dimensione_mb": round(mb, 1), "qualita": q, "parlato": {"presente": False}}
    im.thumbnail((1400, 1400))
    os.remove(path)
    log(f"{el['nome'][:50]}: immagine {w}x{h} · {time.time() - t0:.0f}s")
    return {"misure": misure, "immagini": [{"cosa": "l'immagine (foto o slide di carosello)", "jpeg": tavola([("foto", im)], 1)}]}


def lavora_elemento(lavoro, el, cartella):
    if FERMO["motivo"]:
        return
    try:
        dati = analizza(lavoro, el, cartella)
        regia(lavoro, "elemento", el["indice"], dati)
        log(f"{el['nome'][:50]}: analizzato da Claude")
    except urllib.error.HTTPError as e:
        corpo = e.read()[:300]
        if e.code == 429:
            FERMO["motivo"] = "credito/limite Claude"
            log("Claude ha rifiutato per limite o credito: mi fermo, riprovo al prossimo giro")
        else:
            log(f"{el['nome'][:50]}: la regia ha risposto {e.code} {corpo!r}")
    except Exception as e:
        log(f"{el['nome'][:50]}: ERRORE {e}")
        try:
            regia(lavoro, "errore", el["indice"], {"errore": str(e)[:300]})
        except Exception as e2:
            log("errore non comunicato:", e2)


PARTE = 20 * 1024 * 1024  # l'archivio tiene max 25 MB a voce: i master di qualità vanno a pezzi


def invia_file(lavoro, azione, path, tipo_mime):
    tot = os.path.getsize(path)
    if tot > PARTE:
        n = -(-tot // PARTE)
        esito = {}
        with open(path, "rb") as f:
            for k in range(n):
                blocco = f.read(PARTE)
                with http(f"{REGIA}/api/motore/{lavoro['id']}/{azione}?parte={k}&parti={n}&totale={tot}", data=blocco, timeout=900, headers={
                        "x-pass": lavoro["pass"], "content-type": tipo_mime, "content-length": str(len(blocco))}) as r:
                    esito = json.loads(r.read() or b"{}")
        return esito
    with open(path, "rb") as f:
        with http(f"{REGIA}/api/motore/{lavoro['id']}/{azione}", data=f, timeout=900, headers={
                "x-pass": lavoro["pass"], "content-type": tipo_mime, "content-length": str(os.path.getsize(path))}) as r:
            return json.loads(r.read() or b"{}")


def monta(lavoro):
    """Scarica le clip del piano da pCloud e monta il reel con il montatore."""
    # CODICE SEMPRE AGGIORNATO (3 dic 2026): il motore resta acceso a lungo e montava con il codice di quando era partito.
    # Prima di ogni montaggio prende l'ultima versione del repository e ricarica i moduli degli stili.
    try:
        import importlib, sys as _s
        qui = os.path.dirname(os.path.abspath(__file__))
        subprocess.run(["git", "-C", qui, "pull", "-q", "--ff-only"], capture_output=True, timeout=60)
        for nome in ("icone", "iconetema", "cinetiche", "racconto", "spiega", "finestre", "lista", "studio", "montatore", "formati"):
            if nome in _s.modules:
                importlib.reload(_s.modules[nome])
    except Exception:
        pass
    from montatore import anteprima, copertina
    from formati import montatore_per
    cartella = tempfile.mkdtemp(prefix="monta_")
    piano = dict(lavoro["piano"])

    def avvisa(agente, msg, livello="info"):
        log(f"[{agente}] {msg}")
        try:
            regia(lavoro, "log", corpo={"agente": agente, "messaggio": msg, "livello": livello})
        except Exception:
            pass
    try:
        chiave = lambda s: str(s.get("fileid") or s.get("url"))
        cop = piano.get("copertina") or {}
        voci = {chiave(s): s for s in (piano.get("segmenti") or []) + (piano.get("broll") or []) + (piano.get("slide") or []) + (piano.get("schede") or []) + (piano.get("riserve") or []) + ([piano["musica"]] if piano.get("musica") else [])
                if s.get("fileid") or s.get("url")}
        if cop.get("fileid") or cop.get("url"):
            voci.setdefault(chiave(cop), cop)
        avvisa("motore", f"scarico {len(voci)} clip")

        # CACHE DELLE CLIP (cifrata): rimontare lo stesso lavoro non riscarica niente. Identità della clip = percorso
        # nell'Archivio senza la firma del link (che cambia a ogni giro) oppure l'id pCloud.
        ck = lavoro.get("cache_key")
        os.makedirs(CACHE_CLIP, exist_ok=True)
        usati_cache = set()

        def ident(s):
            if s.get("fileid"):
                return hashlib.sha256(("pcloud:" + str(s["fileid"])).encode()).hexdigest()[:32]
            # link firmati dell'Archivio: il file è nel parametro p (il percorso dell'URL è uguale per tutti!), la firma s/f cambia ogni giorno
            u = urllib.parse.urlsplit(s["url"])
            q = [(k, v) for k, v in urllib.parse.parse_qsl(u.query) if k not in ("s", "f")]
            return hashlib.sha256(("v2:" + u.netloc + u.path + "?" + urllib.parse.urlencode(sorted(q))).encode()).hexdigest()[:32]

        def integro(path, nome=""):
            """il file si apre ed è completo? (un download troncato dà 'moov atom not found' a metà montaggio)"""
            if not os.path.exists(path) or os.path.getsize(path) == 0:
                return False
            if re.search(r"\.(mp3|m4a|wav|aac|flac|ogg|jpe?g|png|webp|heic)$", nome or "", re.I):
                return True
            r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True, timeout=120)
            try:
                return r.returncode == 0 and float(r.stdout.strip() or 0) > 0
            except ValueError:
                return False

        def prendi(k):
            s = voci[k]
            dest = os.path.join(cartella, "src_" + re.sub(r"\W+", "_", k)[-40:])
            cf = os.path.join(CACHE_CLIP, ident(s) + ".enc")
            usati_cache.add(os.path.basename(cf))
            segno = cf[:-4] + ".dritta"  # il file in cache è già raddrizzato così: non si rifà a ogni rimontaggio
            usati_cache.add(os.path.basename(segno))
            if ck and os.path.exists(cf):
                r = subprocess.run(["openssl", "enc", "-d", "-aes-256-ctr", "-pbkdf2", "-iter", "1000", "-in", cf, "-out", dest, "-pass", "env:CCK"],
                                   env=dict(os.environ, CCK=ck), capture_output=True)
                if r.returncode == 0 and integro(dest, s.get("nome")):
                    return k, dest, True
                os.remove(cf)  # copia in cache rovinata: la butto e riscarico
                avvisa("motore", "una clip in cache era rovinata: la riscarico", "warn")
            for tentativo in range(3):
                try:
                    scarica_url(link_pcloud(lavoro, s["fileid"]) if s.get("fileid") else s["url"], dest)
                except RuntimeError as e:
                    if "troncato" not in str(e) or tentativo == 2:
                        raise
                if integro(dest, s.get("nome")):
                    break
                avvisa("motore", f"download incompleto ({os.path.getsize(dest) // 1048576} MB): riprovo", "warn")
            else:
                raise RuntimeError(f"la clip {s.get('nome') or ''} arriva sempre incompleta")
            if ck:
                subprocess.run(["openssl", "enc", "-aes-256-ctr", "-pbkdf2", "-iter", "1000", "-in", dest, "-out", cf, "-pass", "env:CCK"],
                               env=dict(os.environ, CCK=ck), capture_output=True)
            return k, dest, False
        file_per_id = {}
        t_dl, da_cache = time.time(), 0
        with ThreadPoolExecutor(6) as ex:
            for k, dest, cache in ex.map(prendi, list(voci)):
                file_per_id[k] = dest
                da_cache += cache
        for x in os.listdir(CACHE_CLIP):  # in cache resta solo il girato di questo lavoro
            if x not in usati_cache and x != "fuochi.json":
                os.remove(os.path.join(CACHE_CLIP, x))
        avvisa("motore", f"clip pronte in {time.time() - t_dl:.0f} s ({da_cache} dalla cache, {len(voci) - da_cache} scaricate)")
        # verso del girato: le clip orizzontali girate con la camera in verticale escono coricate. Claude guarda un
        # fotogramma di ognuna (una sola chiamata) e dice di quanto girarle; quelle dritte restano orizzontali
        # Le clip già sistemate in un giro prima (segno ".dritta" in cache) non si riguardano né si rigirano.
        def segno_di(k):
            return os.path.join(CACHE_CLIP, ident(voci[k]) + ".dritta")
        def stato(k):
            """None = clip mai sistemata. Altrimenti {"j": rotazione chiesta da Johnny già applicata al file in cache}."""
            f = segno_di(k)
            if not (ck and os.path.exists(f) and os.path.exists(f[:-7] + ".enc")):
                return None
            try:
                d = json.load(open(f))
                if isinstance(d, dict):
                    return d
            except Exception:
                pass
            return {"j": int(voci[k].get("ruota_extra") or 0) % 360}  # segno del formato vecchio: il file è già come lo voleva Johnny
        def salva(k, j):
            if not ck:
                return
            try:
                f = segno_di(k)
                subprocess.run(["openssl", "enc", "-aes-256-ctr", "-pbkdf2", "-iter", "1000", "-in", file_per_id[k], "-out", f[:-7] + ".enc", "-pass", "env:CCK"],
                               env=dict(os.environ, CCK=ck), capture_output=True, check=True)
                json.dump({"j": j}, open(f, "w"))
            except Exception:
                pass
        clip_k = [k for k in voci if voci[k] is not piano.get("musica")]
        prime = {k: stato(k) for k in clip_k}
        nuove = [k for k in clip_k if prime[k] is None]
        try:
            # le clip con il verso già deciso dall'analisi non si ricontrollano
            # le clip d'archivio (Pixabay, Coverr, Pexels) sono già dritte: controllarle costava 2-4 minuti a reel e il 1 dic 2026
            # ha girato di 90° una clip verticale che era a posto. Il verso si controlla solo sul girato vero.
            da_controllare = {k: file_per_id[k] for k in nuove if "ruota" not in voci[k] and not re.match(r"^(pixabay|coverr|pexels)_", str(voci[k].get("nome") or ""))}
            versi = verso_clip(lavoro, da_controllare) if da_controllare else {}
        except Exception as e:
            versi = {}
            avvisa("motore", f"controllo del verso non riuscito: {str(e)[:100]}", "warn")
        def sistema(k):
            raddrizza(file_per_id[k], versi.get(k, voci[k].get("ruota")), avvisa)  # girato storto o con bande nere: lo raddrizzo e zoommo prima di montare
        with ThreadPoolExecutor(3) as ex:
            list(ex.map(sistema, nuove))
        # SECONDO SGUARDO: chi guarda un'immagine coricata sbaglia spesso il senso (orario/antiorario) e la clip esce capovolta.
        # Riguardo solo quelle appena girate: se una è ancora storta la sistemo adesso, non nel reel di Johnny.
        girate = [k for k in nuove if versi.get(k, voci[k].get("ruota")) in (90, -90, 180, 270)]
        if girate:
            try:
                for k, g in (verso_clip(lavoro, {k: file_per_id[k] for k in girate}) or {}).items():
                    raddrizza(file_per_id[k], g, None)
                    avvisa("motore", f"{os.path.basename(file_per_id[k])[-24:]}: al secondo controllo era ancora storta, corretta")
            except Exception as e:
                avvisa("motore", f"secondo controllo del verso non riuscito: {str(e)[:100]}", "warn")
        # ROTAZIONE CHIESTA DA JOHNNY ("girala", "è capovolta"): è rispetto a come la vede lui, quindi si somma a quella automatica
        def di_johnny(k):
            voluto = int(voci[k].get("ruota_extra") or 0) % 360
            fatto = int((prime[k] or {}).get("j") or 0) % 360
            delta = (voluto - fatto) % 360
            if delta:
                raddrizza(file_per_id[k], {90: 90, 180: 180, 270: -90}[delta], avvisa)
            if delta or prime[k] is None or "j" not in (prime[k] or {}):
                salva(k, voluto)
        with ThreadPoolExecutor(3) as ex:
            list(ex.map(di_johnny, clip_k))
        gia = len(clip_k) - len(nuove)
        if gia:
            avvisa("motore", f"{gia} clip già raddrizzate dal giro prima: non le rifaccio")
        if (piano.get("logo") or {}).get("kv") or (piano.get("logo") or {}).get("archivio"):
            try:
                dest = os.path.join(cartella, "logo.png")
                scarica_url(f"{REGIA}/api/motore/{lavoro['id']}/logo?pass={lavoro['pass']}", dest)
                piano["logo"]["file"] = dest
            except Exception as e:
                avvisa("motore", f"logo non scaricato: {e}", "warn")
        if piano.get("musica") and chiave(piano["musica"]) in file_per_id:
            piano["musica"]["file"] = file_per_id[chiave(piano["musica"])]
        for campo in ("segmenti", "broll", "slide", "schede", "riserve"):
            if piano.get(campo):
                piano[campo] = [dict(s, file=file_per_id[chiave(s)]) for s in piano[campo] if chiave(s) in file_per_id]
        # attenzione su un oggetto (es. "la scatola"): lo cerco nel pezzo già raddrizzato e ci sposto e stringo l'inquadratura
        fuochi_f = os.path.join(CACHE_CLIP, "fuochi.json")  # dove sta l'oggetto in ogni pezzo: trovato una volta, vale per i rimontaggi (solo numeri)
        try:
            fuochi = json.load(open(fuochi_f)) if ck and os.path.exists(fuochi_f) else {}
        except Exception:
            fuochi = {}
        for s in piano.get("segmenti") or []:
            if s.get("fuoco") and s.get("file") and not s.get("zoom_fisso"):
                try:
                    kf = hashlib.sha256(f"{ident(s)}|{float(s.get('in', 0)):.1f}|{float(s.get('durata', 1)):.1f}|{s['fuoco']}|v3".encode()).hexdigest()[:24]
                    if kf in fuochi:
                        if fuochi[kf]:
                            s.update(fuochi[kf])
                        continue
                    inq = inquadra_su(lavoro, s["file"], float(s.get("in", 0)) + float(s.get("durata", 1)) / 2, s["fuoco"], float(s.get("durata", 1)))
                    fuochi[kf] = inq or None
                    if inq:
                        s.update(inq)
                        avvisa("editor", f"{s.get('nome') or 'pezzo'}: inquadratura spostata su {s['fuoco']}" + (f" e stretta {inq['zoom_fisso']['z']:.1f}x" if inq.get("zoom_fisso") else ""))
                    else:
                        avvisa("editor", f"{s.get('nome') or 'pezzo'}: {s['fuoco']} non trovato nell'immagine, lascio l'inquadratura piena", "warn")
                except Exception as e:
                    avvisa("editor", f"fuoco su {s['fuoco']} non riuscito: {str(e)[:80]}", "warn")
        if ck:
            try:
                json.dump(fuochi, open(fuochi_f, "w"))
            except Exception:
                pass
        # fotogrammi al secondo del reel = quelli del girato (25 in Italia): montare a 30 un girato a 25 ripete
        # un fotogramma ogni cinque e l'immagine scatta
        try:
            import montatore as MT, formati as FM
            fs = sorted(tecnico(s["file"]).get("fps") or 0 for s in (piano.get("segmenti") or [])[:12] if s.get("file"))
            fs = [f for f in fs if f]
            if fs:
                f0 = fs[len(fs) // 2]
                fr = 25 if 23 < f0 < 26.5 or 47 < f0 < 51 else 24 if 23 < f0 <= 24.1 else 30
                MT.FPS = FM.FPS = fr
                FM.FOTOGRAMMA = 1 / fr
                MT.X264_INT[MT.X264_INT.index("-r") + 1] = str(fr)
                avvisa("motore", f"girato a {f0:g} fps: monto a {fr} fotogrammi al secondo")
        except Exception as e:
            avvisa("motore", f"fps del girato non letti: {str(e)[:80]}", "warn")
        out = os.path.join(cartella, "reel.mp4")
        piano["_lavoro"] = lavoro.get("id") if isinstance(lavoro, dict) else lavoro
        Classe = montatore_per(piano)
        avvisa("motore", f"formato: {piano.get('formato') or 'montaggio'}")
        m = Classe(piano, os.path.join(cartella, "lavoro"), avvisa=avvisa)
        rep = m.monta(out)
        # foglio per il REVISORE: un fotogramma al secondo del reel finito, così la regia controlla il racconto prima di Johnny
        try:
            dur = float(rep.get("durata") or 0)
            n = int(min(24, max(8, dur)))
            rep["foglio"] = tavola([(dur * (i + 0.5) / n, fotogramma(out, dur * (i + 0.5) / n, 360)) for i in range(n)], 6)
        except Exception as e:
            avvisa("revisore", f"foglio di controllo non fatto: {str(e)[:80]}", "warn")
        prev = anteprima(out, os.path.join(cartella, "anteprima.jpg"))
        invia_file(lavoro, "video", out, "video/mp4")
        invia_file(lavoro, "anteprima", prev, "image/jpeg")
        cop_ok = False
        try:
            sorg = file_per_id.get(chiave(cop)) if (cop.get("fileid") or cop.get("url")) else out
            immagine = False
            if not sorg and piano.get("slide"):
                sorg, immagine = piano["slide"][0]["file"], True
            sorg = sorg or out
            sec = 0 if immagine else (float(cop.get("secondo", 0.6)) if sorg != out else 0.6)
            try:  # copertina moderna (soggetto scontornato, titolo con parola chiave); se qualcosa va storto quella semplice
                from copertina import copertina_moderna, copertina_ricetta
                if cop.get("stile") == "cliente":  # clienti: lo stile ricavato dai loro esempi (o quello pulito di base)
                    c = copertina_ricetta(sorg, sec, cop.get("testo") or "", os.path.join(cartella, "copertina.jpg"), cop.get("ricetta"),
                                          logo=(piano.get("logo") or {}).get("file"), font_dir=m.fontdir, evidenzia=cop.get("evidenzia"), immagine=immagine)
                else:
                  c = copertina_moderna(sorg, sec, cop.get("testo") or "", os.path.join(cartella, "copertina.jpg"), font_dir=m.fontdir,
                                        evidenzia=cop.get("evidenzia"), accento=cop.get("colore") or "#FFD60A", secondario=(piano.get("look_reel") or {}).get("tinta") or "#12A3A4", immagine=immagine)
            except Exception as e:
                avvisa("caroselli", f"copertina moderna non riuscita ({str(e)[:80]}): uso quella semplice", "warn")
                c = copertina(sorg, sec, cop.get("testo") or "", os.path.join(cartella, "copertina.jpg"), m.fontdir)
            invia_file(lavoro, "copertina", c, "image/jpeg")
            cop_ok = True
            avvisa("caroselli", f"🎨 Pietro: copertina pronta{': ' + cop['testo'] if cop.get('testo') else ''}")
        except Exception as e:
            avvisa("caroselli", f"copertina non riuscita: {str(e)[:120]}", "warn")
        # copie leggere (540 px, già raddrizzate) delle clip di ogni pezzo: Johnny le guarda dal telefono e taglia lui se serve
        try:
            per_nome = {x.get("nome"): x["file"] for x in (piano.get("segmenti") or []) + (piano.get("riserve") or []) if x.get("nome") and x.get("file")}

            def proxy(a):
                k, t = a
                f = per_nome.get(t.get("nome"))
                if not f or not os.path.exists(f):
                    return False
                o = os.path.join(cartella, f"proxy-{k}.mp4")
                subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", f, "-an", "-vf", "fps=25,scale=480:-2", "-c:v", "libx264", "-preset", "veryfast", "-g", "12", "-keyint_min", "12",
                                "-crf", "31", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-fs", "19M", o], check=True, timeout=300)
                invia_file(lavoro, f"proxy-{k}", o, "video/mp4")
                return True
            with ThreadPoolExecutor(3) as ex:
                fatti = sum(ex.map(proxy, list(enumerate(rep.get("tratti") or []))[:20]))
            rep["proxy"] = fatti == len(rep.get("tratti") or []) and fatti > 0
        except Exception as e:
            avvisa("editor", f"copie per il taglio dal telefono non fatte: {str(e)[:80]}", "warn")
        regia(lavoro, "esito", corpo={"revisore": rep, "copertina": cop_ok})
        avvisa("motore", f"🎬 reel consegnato: {rep['durata']} s, {rep['mb']} MB")
    except Exception as e:
        log("montaggio non riuscito:", e)
        import traceback  # nel log pubblico solo file/riga/funzione, niente dati dei clienti
        log("dove:", " > ".join(f"{os.path.basename(f.filename)}:{f.lineno}:{f.name}" for f in traceback.extract_tb(e.__traceback__)[-4:]))
        try:
            dove = " > ".join(f"{os.path.basename(f.filename)}:{f.lineno}:{f.name}" for f in traceback.extract_tb(e.__traceback__)[-3:])
            regia(lavoro, "esito", corpo={"errore": (str(e)[:380] + " [" + dove + "]")[:500]})
        except Exception as e2:
            log("esito non comunicato:", e2)
    finally:
        shutil.rmtree(cartella, ignore_errors=True)


ATTESA_MAX = int(os.environ.get("ATTESA_MAX", "240" if os.environ.get("LAVORO") else "720"))  # motore di un solo reel: 4 minuti senza lavoro e chiude (le fasi degli agenti nel mezzo durano 1-3 minuti); giro generale: 12


def risveglia():
    """Prima di chiudere per limite di tempo, se c'è ancora lavoro rilancio il motore (workflow_dispatch con GITHUB_TOKEN)."""
    tok, repo = os.environ.get("GITHUB_TOKEN"), os.environ.get("GITHUB_REPOSITORY")
    if not tok or not repo:
        return
    try:
        with http(f"https://api.github.com/repos/{repo}/actions/workflows/analizza.yml/dispatches", data=json.dumps({"ref": "main", "inputs": {"lavoro": LAVORO}} if LAVORO else {"ref": "main"}).encode(),
                  headers={"authorization": f"Bearer {tok}", "accept": "application/vnd.github+json", "content-type": "application/json"}, method="POST"):
            log("lavoro ancora in coda: rilancio il motore")
    except Exception as e:
        log("rilancio non riuscito:", e)


def main():
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg mancante")
    giri, tentativi, ultimo = 0, {}, time.time()
    while time.time() - INIZIO < DURATA_MAX:
        lavoro = prossimo()
        if not lavoro:
            if time.time() - ultimo > ATTESA_MAX or FERMO["motivo"]:
                log("niente da guardare" if not giri else "finito: nessun nuovo lavoro")
                return
            time.sleep(15)  # gli agenti stanno pensando (scheda, regia): aspetto la fase dopo
            continue
        # se la regia cambia il piano (es. dopo una correzione) i tentativi ripartono da zero
        chiave = (lavoro["id"], lavoro["tipo"], hash(json.dumps(lavoro.get("piano"), sort_keys=True)) if lavoro.get("piano") else 0)
        tentativi[chiave] = tentativi.get(chiave, 0) + 1
        if tentativi[chiave] > 2 or FERMO["motivo"]:  # da riprovare: lo riprende il prossimo giro
            regia(lavoro, "fine", corpo={"silenzioso": True})
            log(f"lavoro #{lavoro['id']}: restano elementi da riprovare al prossimo giro")
            if FERMO["motivo"]:
                return
            time.sleep(60)
            continue
        ultimo = time.time()
        giri += 1
        if lavoro["tipo"] == "montaggio":
            log(f"lavoro #{lavoro['id']} · montaggio: {len(lavoro['piano']['segmenti'])} pezzi")
            monta(lavoro)
            ultimo = time.time()
            continue
        log(f"lavoro #{lavoro['id']} · {lavoro['tipo']}: {len(lavoro['elementi'])} video")
        cartella = tempfile.mkdtemp(prefix="occhi_")
        try:
            with ThreadPoolExecutor(PARALLELO) as ex:
                list(ex.map(lambda el: lavora_elemento(lavoro, el, cartella), lavoro["elementi"]))
        finally:
            shutil.rmtree(cartella, ignore_errors=True)
            try:
                regia(lavoro, "fine")
            except Exception as e:
                log("fine non comunicata:", e)
        ultimo = time.time()
    risveglia()


if __name__ == "__main__":
    main()
