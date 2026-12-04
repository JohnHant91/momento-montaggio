"""ICONE A TEMA per i reel di Johnny (classico e cinetico), 4 dic 2026: "le icone devono essere varie e in tema con l'argomento,
se parliamo di droni non posso vedere uno smartphone". Icone a linea Tabler (MIT) in motore/linee, scelte dalla parola detta.
Un'icona compare solo se la parola ha un'icona SPECIFICA: niente icone generiche messe per riempire."""
import os, re
from PIL import Image, ImageDraw

LINEE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "linee")
AR, BLU, BI = (255, 107, 26, 255), (20, 33, 61, 255), (251, 246, 238, 255)

# (radici, icona): le più specifiche prima. "parola == radice" oppure "parola comincia con radice" (radici di almeno 4 lettere)
CATEGORIE = {
    "drone": [
        (("drone", "droni", "dji", "quadricott"), "drone"), (("decoll", "atterr"), "plane"), (("elica", "eliche"), "rotate-360"),
        (("batteri", "autonomia"), "battery"), (("carica", "ricarica", "caricabatt"), "battery-charging"), (("vento", "raffic"), "wind"),
        (("freddo", "inverno", "gelo", "neve"), "snowflake"), (("caldo", "calda", "riscaldam"), "temperature"), (("condensa", "umidità", "appannat", "goccia", "gocce", "bagnat"), "droplet"), (("vetro", "finestra"), "window"), (("temperatur", "gradi"), "temperature"), (("gps", "satellit"), "satellite"),
        (("mappa", "zona", "zone", "spazio aereo"), "map-pin"), (("orbita", "orbitale", "giro"), "rotate-360"), (("inseguim", "segue", "insegui"), "route"),
        (("patentin", "attestat", "licenz", "easa", "enac", "d-flight", "registr", "legge", "norma", "regole", "regola"), "license"),
        (("assicuraz",), "shield-check"), (("grammi", "peso", "pesa", "250"), "scale"), (("radiocom", "stick", "controller", "comandi"), "device-gamepad-2"),
        (("antenna", "segnale"), "antenna"), (("microfon", "audio", "voce"), "microphone"), (("supporto", "treppied", "cavallett"), "camera-plus"), (("kit",), "package"), (("pioggia", "piove"), "cloud-rain"), (("nuvol", "meteo", "cielo"), "cloud"),
        (("quota", "altezza", "metri", "salgono", "salire", "sali", "alto"), "arrow-up"), (("zenital", "basso", "top-down"), "arrow-down"),
        (("reveal", "rivelaz"), "mountain"),
    ],
    "foto": [
        (("fotocamer", "reflex", "mirrorless"), "camera"), (("foto", "fotograf", "scatt", "scatto", "scatti"), "camera"),
        (("obiettiv", "lente", "lenti", "focale", "grandangol", "teleobiett"), "aperture"), (("diaframm", "apertura"), "aperture"),
        (("fuoco", "nitid", "messa"), "focus-centered"), (("sfocat", "sfocatura", "bokeh", "sfondo"), "blur"), (("iso", "rumore", "grana"), "adjustments-horizontal"),
        (("otturat", "shutter", "esposiz", "sessantesimo", "centoventesimo"), "clock"), (("notte", "notturn", "stelle", "buio"), "moon-stars"),
        (("luna",), "moon"), (("flash",), "bolt"), (("bilanciam", "bianco", "tonalit"), "palette"), (("contrasto",), "contrast"),
        (("filtro", "filtri", "nd"), "color-filter"), (("composiz", "terzi", "inquadratur", "inquadra"), "frame"),
        (("verticale", "orizzontal", "formato", "proporz"), "aspect-ratio"), (("raw", "ritocc", "lightroom", "photoshop", "editing"), "photo-edit"),
        (("zoom",), "zoom-in"), (("scheda", "schede", "memoria", "sd"), "device-sd-card"), (("backup", "cloud"), "cloud-upload"),
        (("disco", "archivio", "hard"), "database"), (("copia", "copie", "3-2-1"), "copy"), (("ritratt", "persona", "persone", "volto", "volti"), "user"),
        (("paesagg", "montagn", "panoram"), "mountain"), (("natale", "albero"), "christmas-tree"), (("regal",), "gift"),
        (("capodanno", "fuochi", "botti"), "sparkles"), (("lampad", "lucine", "luci"), "lamp"), (("sfarfall", "flicker"), "wave-square"),
        (("sole", "luce", "luminos", "controluce"), "sun"), (("alba", "d'oro", "oro"), "sunrise"), (("tramont",), "sunset"),
    ],
    "video": [
        (("film", "cinema", "cinematic", "cinematografic"), "movie"), (("video", "riprese", "ripresa", "reel", "girare", "girato"), "video"),
        (("montaggio", "tagli", "taglio", "montare", "monta"), "cut"), (("timeline",), "timeline"), (("audio", "voce", "microfon"), "microphone"),
        (("musica", "canzone", "brano"), "music"), (("cuffie",), "headphones"), (("volume",), "volume"), (("stabilizz", "gimbal"), "arrows-move"),
        (("mosso", "trema", "tremol", "nervos", "strapp"), "activity"), (("rallenty", "slow"), "hourglass"),
        (("timelapse", "time-lapse", "hyperlapse"), "clock-hour-4"), (("fps", "fotogramm"), "slideshow"), (("4k", "risoluz"), "frame"),
        (("registra", "rec"), "player-record"), (("loop", "ripet"), "repeat"), (("transiz",), "arrows-maximize"),
        (("grading", "lut", "colore", "colori"), "palette"), (("computer", "pc", "laptop", "portatile"), "device-laptop"),
        (("telefono", "smartphone", "iphone", "cellulare"), "device-mobile"), (("tv", "televis", "schermo", "monitor"), "device-tv"),
    ],
    "attrezzatura": [
        (("compra", "comprare", "acquist", "carrello"), "shopping-cart"), (("prezzo", "euro", "costo", "costa", "budget", "soldi", "spendere"), "coin"),
        (("accessori", "kit", "zaino", "borsa", "custodia"), "package"), (("attrezzat", "strumenti"), "tools"), (("treppied", "cavallett"), "camera-plus"),
    ],
    "discorso": [
        (("errore", "errori", "sbagli", "sbagliato"), "x"), (("problema", "attenzione", "rischi", "rischio"), "alert-triangle"),
        (("consiglio", "trucco", "idea", "segreto"), "bulb"), (("salva", "salvalo", "salvatelo"), "bookmark"), (("condividi", "manda", "mandalo", "invia"), "send"),
        (("commenta", "scrivi", "scrivimi", "direct", "messagg"), "message-circle"),
        (("vietato", "proibit"), "ban"), (("sicur", "sicurezza"), "shield"), (("veloce", "rapido", "velocità"), "rocket"), (("lento", "lentamente", "costante", "fluido"), "wave-sine"),
        (("miglior", "premio", "top"), "trophy"), (("follower", "crescita", "visual"), "trending-up"), (("instagram",), "brand-instagram"),
        (("youtube",), "brand-youtube"), (("tiktok",), "brand-tiktok"), (("tempo", "minuti", "secondi", "ore"), "clock"),
        (("occhio", "vedere", "guardi", "riguardi", "notare"), "eye"), (("frenano", "frena", "fermati", "fermo"), "hand-stop"),
        (("partono", "parti", "decolla"), "rocket"), (("lista", "elenco"), "list-check"), (("spiaggia", "mare"), "beach"),
        (("professionist",), "star"), (("bellissim", "magia", "wow"), "sparkles"), (("impostaz", "imposta", "settaggi"), "settings"),
        (("ruota", "ruotano", "rotazione"), "rotate-clockwise"), (("ritmo",), "timeline"),
        (("calendario", "giorno", "giorni"), "calendar"), (("casa", "domotica"), "home"), (("intelligenza", "chatgpt"), "robot"),
    ],
}
MAPPA = [x for v in CATEGORIE.values() for x in v]
_VUOTE = {"il", "lo", "la", "i", "gli", "le", "un", "una", "di", "a", "da", "in", "con", "su", "per", "tra", "fra", "e", "o", "ma", "che", "non", "più"}


def linea_per(parola):
    p = re.sub(r"[^\wàèéìòù'\-]", "", str(parola).lower())
    p = re.sub(r"^(?:l|un|dell|all|dall|nell|sull|d|c|quest|quell)'", "", p)  # l'orbita, l'audio, dell'obiettivo
    if not p or p in _VUOTE:
        return None
    for radici, nome in MAPPA:
        for r in radici:
            if p == r or (len(r) >= 4 and p.startswith(r)):
                return nome if os.path.exists(os.path.join(LINEE_DIR, nome + ".png")) else None
    return None


def tema_da_parole(parole, titolo=""):
    """Argomento del reel: drone, foto o video (serve a scegliere la cornice delle riprese: mai un telefono se non si parla di telefoni)."""
    conta = {"drone": 0, "foto": 0, "video": 0}
    parole = list(parole) + str(titolo or "").split() * 4  # il titolo del reel pesa come quattro volte il parlato
    for w in parole:
        n = linea_per(w["testo"] if isinstance(w, dict) else w)
        if n in ("drone", "plane", "device-gamepad-2", "license", "battery", "wind", "satellite", "scale"): conta["drone"] += 2  # chi parla di droni parla anche di riprese: il drone vince
        elif n in ("camera", "aperture", "focus-centered", "blur", "adjustments-horizontal", "photo-edit", "device-sd-card", "moon-stars"): conta["foto"] += 1
        elif n in ("video", "movie", "cut", "microphone", "music", "arrows-move", "slideshow", "player-record", "timeline"): conta["video"] += 1
    if conta["drone"] and not any("dron" in str(w.get("testo", w) if isinstance(w, dict) else w).lower() for w in parole):
        conta["drone"] = 0  # radiocomando solo se si dice davvero "drone" (lavoro 44: regola dei 180 gradi, era uscito il radiocomando)
    return max(conta, key=lambda k: (conta[k], k == "video"))


def icona(nome, lato=170, colore=BI):
    im = Image.open(os.path.join(LINEE_DIR, nome + ".png")).convert("RGBA").resize((lato, lato), Image.LANCZOS)
    if colore != BI:
        tinta = Image.new("RGBA", im.size, colore); tinta.putalpha(im.getchannel("A")); im = tinta
    return im


def badge(nome, lato=200):
    """Icona per lo stile cinetico: cerchio arancio con l'icona a linea bianca e un bordo blu notte (si legge su ogni sfondo)."""
    im = Image.new("RGBA", (lato, lato), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse((4, 4, lato - 5, lato - 5), fill=AR, outline=BLU, width=6)
    ic = icona(nome, int(lato * 0.56)); im.alpha_composite(ic, ((lato - ic.width) // 2, (lato - ic.height) // 2))
    return im
