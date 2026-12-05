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
    cascata = os.path.join(cv2.data.haarcascades, "haarcascade_frontalface_default.xml")
    viso = cv2.CascadeClassifier(cascata) if os.path.exists(cascata) else None
    d = durata(video)
    migliore, voto = None, -1.0
    t = 0.6
    while t < max(1.0, d - 1.5):  # la chiusura (riepilogo/loop) non va in copertina
        im = fotogramma(video, t)
        t += 0.8
        if im is None:
            continue
        g = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2GRAY)
        nitido = cv2.Laplacian(g, cv2.CV_64F).var()
        area = 0
        if viso is not None:
            vv = viso.detectMultiScale(g, scaleFactor=1.1, minNeighbors=6, minSize=(140, 140))
            area = max((w * h for (x, y, w, h) in vv), default=0)
        v = (area / (W * H)) * 1000 + min(nitido, 400) / 400  # prima il viso, poi la nitidezza
        if v > voto:
            migliore, voto = im, v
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
