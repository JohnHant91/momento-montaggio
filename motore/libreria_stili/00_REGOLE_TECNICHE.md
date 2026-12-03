# 01. REGOLE TECNICHE INDEROGABILI (TUTTI I SETTORI)

## 1. SPECIFICHE & SAFE ZONE
- **Risoluzione & FPS:** `1080x1920 px` (9:16), `30fps` (o `60fps` per sport/azione/gaming).
- **Safe Zone Assoluta:** Mai posizionare testi, loghi o il soggetto principale:
  - Nei primi **220 px** dall'alto.
  - Negli ultimi **420 px** dal basso.
  - Negli ultimi **140 px** a destra e **60 px** a sinistra.
- **Face & Object Tracking:** Nel ritaglio da 16:9 a 9:16, mantieni gli occhi del soggetto o il prodotto sempre sull'asse verticale (X = 540px) o sul terzo superiore (Y = 640px).

## 2. LOGICA DI TAGLIO E CONTINUITÀ CINEMATOGRAFICA
- **Cut on Action:** Taglia sempre *durante* un movimento (mano che afferra, liquido che versa, passo, sguardo) e attacca la clip successiva *nel mezzo* del movimento seguente. Mai tagliare su azioni statiche già concluse.
- **Variazione di Scala (Regola dei 3 Piani):** Non accostare mai due inquadrature con la stessa distanza focalizzata. Alterna sempre `Wide` -> `Medium` -> `Close-Up`.
- **Regola dei 30°:** Non tagliare mai tra due clip dello stesso soggetto se l'angolo di ripresa non cambia di almeno 30° o lo zoom di almeno il 15%.
- **Continuità Direzionale:** Mantieni coerente la direzione del movimento (es. se il soggetto esce a destra, nella clip seguente entra da sinistra).
- **Arco Narrativo dello Spot:**
  - `0.0s - 2.5s (HOOK)`: Usa la clip più spettacolare/dinamica in assoluto + titolo visivo breve (max 4 parole).
  - `2.5s - 75% (BODY)`: Alterna azione, dettagli prodotto, benefici e reazioni umane.
  - `75% - 90% (CLIMAX)`: Il risultato finale o il momento di massima intensità emotiva/musicale.
  - `Ultimi 1.5s - 2.0s (PACKSHOT/CTA)`: Sfoca/scurisci leggermente lo sfondo (Blur 10px, -30% luce) e fai entrare il Logo del brand al centro con eventuale CTA.

## 3. RITMO, BEAT-SYNC E MOVIMENTI VIRTUALI
- **Sync Musicale (Senza parlato):** Ogni taglio deve cadere esattamente sul `Beat` o `Downbeat` musicale (tolleranza ±30ms). Sul `Drop` musicale aumenta la frequenza dei tagli o inserisci una transizione d'impatto.
- **Taglio Silenzi (Con parlato):** Elimina ogni pausa > `0.18s`. Usa `J-Cut` (audio della clip successiva anticipato di 3 frame).
- **Movimento Continuo:** Nessuna clip deve restare fissa al 100%. Applica sempre un lento `Push-In` (100% -> 107%) o `Pull-Out` (107% -> 100%).
- **Punch-In:** Sui tagli energici o sulle parole chiave del parlato, alterna scala `100%` e `115%` (taglio secco).

## 4. AUDIO MIX & SOUND DESIGN
- **Voce / Voiceover:** Normalizzata a `-12 LUFS` (picco max `-1.5 dB`, filtro passa-alto a 80Hz).
- **Musica:** Normalizzata a `-14 LUFS` negli spot solo musicali; abbassata automaticamente a `-27 dB` (ducking con fade 0.2s) sotto il parlato.
- **SFX (Effetti Sonori a -18 dB / -22 dB):** Inserisci *Whoosh* su movimenti rapidi/ingressi testo, *Sub-Bass/Impact* sull'Hook iniziale e sul Drop musicale, *Foley* ambientali coerenti con le immagini.

## 5. COLOR & EXPORT ANTI-COMPRESSIONE
- **Color Matching:** Converti eventuali profili Log in Rec.709. Bilancia esposizione (bianchi < 95 IRE, neri > 5 IRE) e temperatura colore affinché tutte le clip abbiano la stessa resa cromatica.
- **Export Finale FFmpeg:** `.mp4`, Codec `H.264 (libx264)`, Profilo `High`, Livello `4.2`, Bitrate `16-18 Mbps` (CRF 18), Spazio Colore `bt709`, Pixel Format `yuv420p`, Audio `AAC-LC 320 kbps 48kHz`. Zero frame neri, picco massimo `-1.0 dBTP`.