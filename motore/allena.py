"""ALLENAMENTO DEL MONTATORE (4 dic 2026, dopo 36 $ di API bruciati in prove): rimonta su GitHub i reel veri con il codice
di oggi, SENZA toccare i lavori e SENZA chiamate a pagamento. Il piano arriva dalla regia (endpoint di sola lettura), le clip
si scaricano, il montatore monta, e reel + foglio escono solo cifrati con la chiave dello studio.
Uso: LAVORI="42 55 61" python3 allena.py  -> /tmp/allena/<id>.mp4, <id>_foglio.jpg, <id>.json"""
import base64, json, os, shutil, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import analizza as A

OUT = "/tmp/allena"
os.makedirs(OUT, exist_ok=True)
ESITI = {}


def regia_finta(lavoro, azione, indice=None, corpo=None, timeout=900):
    if azione == "log":
        return {}
    if azione == "verso":  # niente Claude per il verso: le clip avatar e d'archivio sono già dritte
        return {"gradi": [0] * len((corpo or {}).get("immagini") or [])}
    if azione == "esito":
        ESITI[lavoro["id"]] = corpo
    return {}


def invia_finto(lavoro, azione, path, tipo_mime):
    if azione == "video":
        shutil.copy(path, os.path.join(OUT, f"{lavoro['id']}.mp4"))


A.regia = regia_finta
A.invia_file = invia_finto


def piano_di(i):
    with A.http(f"{A.REGIA}/api/motore/verso-prova/piano?id={i}", data=b"", headers={"authorization": "Bearer " + A.token_github()}) as r:
        return json.load(r)


for i in os.environ.get("LAVORI", "").split():
    t0 = time.time()
    try:
        lav = piano_di(int(i))
        lav["cache_key"] = None
        A.monta(lav)
        e = ESITI.get(lav["id"]) or {}
        rep = e.get("revisore") or {}
        f = rep.pop("foglio", None)
        if f:
            open(os.path.join(OUT, f"{i}_foglio.jpg"), "wb").write(base64.b64decode(f) if isinstance(f, str) else f)
        json.dump({"errore": e.get("errore"), "rep": rep, "stile": lav["piano"].get("stile_reel"), "titolo": lav["piano"].get("titolo_reel"),
                   "testo": lav["piano"].get("testo_detto")}, open(os.path.join(OUT, f"{i}.json"), "w"), ensure_ascii=False, default=str)
        print(f"lavoro {i}: {'ERRORE ' + str(e.get('errore'))[:200] if e.get('errore') else 'ok'} in {time.time() - t0:.0f} s", flush=True)
    except Exception as ex:
        print(f"lavoro {i}: errore {str(ex)[:200]}", flush=True)
