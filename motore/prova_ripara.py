"""Prova automatica del montatore (la usa il meccanico prima di mettere in funzione una correzione, workflow ripara.yml).
Compila e importa tutti gli stili, poi monta davvero 8 secondi finti in classico, cinetico, lista e studio."""
import os, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import formati, cinetiche, finestre, lista, studio, racconto, icone  # noqa: F401

tmp = tempfile.mkdtemp()
video = os.path.join(tmp, "v.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=s=1080x1920:r=30:d=8", "-c:v", "libx264", "-pix_fmt", "yuv420p", video], check=True)
broll = os.path.join(tmp, "b.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "mandelbrot=s=1080x1920:r=30", "-t", "3", "-c:v", "libx264", "-pix_fmt", "yuv420p", broll], check=True)
frase = "Il tuo drone fa video da turista? Colpa di un solo errore. Primo: la rivelazione. Secondo: la zenitale. Salvalo per la prossima uscita."
parole = [{"testo": t, "t0": round(i * 0.3, 2), "t1": round(i * 0.3 + 0.25, 2)} for i, t in enumerate(frase.split())]
br = [{"file": broll, "da": 2.0, "a": 4.0, "n": 1, "titolo": "Rivelazione"}, {"file": broll, "da": 4.5, "a": 6.0, "n": 2, "titolo": "Zenitale"}]
caps = [{"titolo": "Rivelazione", "file": broll}, {"titolo": "Zenitale", "file": broll}]
assert cinetiche.blocchi_da_parole(parole, set())
out, _ = formati.allinea_al_copione([dict(p, testo="x" if i == 3 else p["testo"]) for i, p in enumerate(parole)], frase)
assert len(out) == len(parole)
for mod in (finestre, cinetiche, lista, studio):
    o = os.path.join(tmp, mod.__name__ + ".mp4")
    mod.render(video, parole, 7.9, br, caps, set(), o, tmp, lambda *a: None)
    assert os.path.getsize(o) > 10000, mod.__name__
    print("ok", mod.__name__)
print("tutto ok")
# prova del meccanico 1796380389
