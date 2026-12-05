"""Copertine dei reel HeyGen del profilo di Johnny (5 dic 2026).
HeyGen dà solo una miniatura WebP qualunque: Instagram vuole un JPEG e una copertina vera.
Per ogni reel che la regia segnala: scarico il video, cerco il fotogramma col viso di Johnny più grande e nitido,
e faccio la copertina col titolo (palette fissa del profilo: arancione, blu notte, bianco caldo, mai nero).
Mi presento con l'identità firmata da GitHub (OIDC): nessuna chiave salvata qui."""
import io, json, os, subprocess, sys, urllib.request

sys.path.insert(0, os.path.dirname(__file__))
W, H = 1080, 1920

REGIA = os.environ.get("REGIA", "https://momento-reel.gestionalelcl.workers.dev")
ACCENTO, BLU = "#FF6B1A", "#14213D"


def token():
    u = os.environ["ACTIONS_ID_TOKEN_REQUEST_URL"] + "&audience=momento-reel"
    r = urllib.request.Request(u, headers={"authorization": "bearer " + os.environ["ACTIONS_ID_TOKEN_REQUEST_TOKEN"]})
    return json.load(urllib.request.urlopen(r, timeout=30))["value"]


def chiama(percorso, dati=b"", tipo="application/json"):
    r = urllib.request.Request(REGIA + "/api/motore/verso-prova/" + percorso, data=dati, method="POST",
                               headers={"authorization": "Bearer " + token(), "content-type": tipo, "user-agent": "momento-copertine/1.0"})
    with urllib.request.urlopen(r, timeout=300) as x:
        return x.read(), dict(x.headers)


def scarica_reel(i, dest):
    corpo, h = chiama(f"reel?id={i}")
    parti = int(h.get("x-parti") or h.get("X-Parti") or 1)
    with open(dest, "wb") as f:
        f.write(corpo)
        for n in range(1, parti):
            f.write(chiama(f"reel?id={i}&n={n}")[0])


def fotogramma(video, t):
    from PIL import Image
    p = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", video, "-frames:v", "1",
                        "-vf", f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}", "-f", "image2pipe", "-vcodec", "png", "-"],
                       capture_output=True)
    return Image.open(io.BytesIO(p.stdout)).convert("RGB") if p.stdout else None


def durata(video):
    p = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", video], capture_output=True, text=True)
    try:
        return float(p.stdout.strip())
    except ValueError:
        return 30.0


def miglior_viso(video):
    """Il fotogramma con Johnny in camera: viso grande, frontale, nitido. Le scene a tutto schermo senza di lui si scartano."""
    import cv2
    import numpy as np
    cascata = os.path.join(getattr(cv2, "data", None) and cv2.data.haarcascades or "", "haarcascade_frontalface_default.xml")
    if not os.path.exists(cascata):  # alcune build di opencv non hanno i modelli: lo prendo dal repo ufficiale
        cascata = "/tmp/haar_viso.xml"
        if not os.path.exists(cascata):
            urllib.request.urlretrieve("https://raw.githubusercontent.com/opencv/opencv/4.x/data/haarcascades/haarcascade_frontalface_default.xml", cascata)
    viso = cv2.CascadeClassifier(cascata) if hasattr(cv2, "CascadeClassifier") else None
    if viso is not None and viso.empty():
        viso = None
    persona = None
    if viso is None:  # senza Haar: la sagoma della persona (rembg, solo persone) su un'immagine piccola
        try:
            from rembg import new_session, remove
            sess = new_session("u2net_human_seg")
            persona = lambda im: np.array(remove(im.resize((270, 480)), session=sess, only_mask=True).convert("L"))
        except Exception as e:
            print("  rembg non disponibile:", str(e)[:100])
    print("  riconoscimento:", "viso" if viso is not None else "sagoma" if persona else "solo nitidezza")
    d = durata(video)
    migliore, voto = None, -1.0
    t, quando, passo = 0.5, None, (1.0 if viso is None else 0.5)
    while t < max(1.0, d - 1.5):  # la chiusura (riepilogo/loop) non va in copertina
        im = fotogramma(video, t)
        t += passo
        if im is None:
            continue
        g = cv2.equalizeHist(cv2.cvtColor(np.array(im), cv2.COLOR_RGB2GRAY))
        nitido = cv2.Laplacian(g, cv2.CV_64F).var()
        v = min(nitido, 400) / 4000  # senza viso conta solo la nitidezza (massimo 0.1)
        hsv = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2HSV)
        # le pillole arancioni del montaggio sopra Johnny: in copertina doppierebbero il titolo, meglio un fotogramma pulito
        arancio = float(((hsv[..., 0] >= 5) & (hsv[..., 0] <= 18) & (hsv[..., 1] > 170) & (hsv[..., 2] > 170)).mean())
        if persona is not None:
            m = persona(im) > 128
            area = float(m.mean())
            if 0.12 < area < 0.85:  # Johnny in camera (le scene grafiche non hanno persone)
                xs = np.where(m.any(axis=0))[0]
                centro = 1 - abs((xs.min() + xs.max()) / 2 - 135) / 135
                v = max(v, area * (0.5 + centro) * (1 - min(0.9, arancio * 8)) + min(nitido, 400) / 4000)
        if viso is not None:
            for (x, y, w, h) in viso.detectMultiScale(g, scaleFactor=1.05, minNeighbors=5, minSize=(90, 90)):
                centro = 1 - abs((x + w / 2) - W / 2) / (W / 2)  # viso al centro = Johnny in camera, non in un riquadro
                v = max(v, (w * h / (W * H)) * 100 * (0.5 + centro) * (1 - min(0.9, arancio * 8)) + min(nitido, 400) / 4000)
        if v > voto:
            migliore, voto, quando = im, v, t - passo
    print(f"  fotogramma scelto a {quando}s, punteggio {voto:.2f}")
    return migliore


def main():
    elenco = json.loads(chiama("copertine-lista")[0] or b"[]")
    print("copertine da fare:", len(elenco))
    if "--conta" in sys.argv:
        with open(os.environ.get("GITHUB_OUTPUT", "/dev/null"), "a") as f:
            f.write(f"da_fare={'si' if elenco else 'no'}\n")
        return
    from copertina import copertina_moderna
    for L in elenco:
        i = L["id"]
        try:
            os.makedirs("/tmp/cop", exist_ok=True)
            v = f"/tmp/cop/{i}.mp4"
            scarica_reel(i, v)
            base = miglior_viso(v) or fotogramma(v, 1.0)
            base.save(f"/tmp/cop/{i}_base.jpg", quality=80)
            dest = f"/tmp/cop/{i}.jpg"
            copertina_moderna(v, 1.0, L.get("testo") or "", dest, evidenzia=L.get("chiave") or None,
                              accento=ACCENTO, secondario=BLU, scuro=(20, 33, 61), base=base)
            chiama(f"copertina-su?id={i}", open(dest, "rb").read(), "image/jpeg")
            print(f"lavoro {i}: copertina fatta ({os.path.getsize(dest) // 1024} KB)")
        except Exception as e:  # un reel che non va non ferma gli altri
            print(f"lavoro {i}: errore {str(e)[:200]}")
            try:
                chiama(f"copertina-su?id={i}&errore=1", json.dumps({"errore": str(e)[:300]}).encode())
            except Exception:
                pass


if __name__ == "__main__":
    main()
