# BIBBIA DI MONTAGGIO REEL & SPOT COMMERCIALI (MASTER RULES)

## 1. SPECIFICHE TECNICHE & SAFE ZONE
- **Risoluzione & FPS:** 1080x1920 px (9:16), 30fps (o 60fps per slow-motion fluido).
- **Safe Zone Assoluta:** Nessun testo, logo o soggetto principale deve trovarsi:
  - Nei primi **220 px** dall'alto.
  - Negli ultimi **420 px** dal basso.
  - Negli ultimi **140 px** a destra.
- **Griglia di composizione:** Centra sempre il soggetto principale (prodotto, occhi del soggetto, azione chiave) lungo l'asse centrale verticale (X = 540px) o sui punti di forza della regola dei terzi (Y = 640px o Y = 1280px).

---

## 2. LOGICA DI SELEZIONE E SCELTA DEI TAGLI (COME SCEGLIERE LE CLIP)
Quando analizzi le clip grezze (tramite estrazione frame/vision o metadati), scarta e seleziona secondo queste regole:

### Cosa SCARTARE sempre (Blacklist):
1. **Inizio/Fine morti:** Scarta i primi e gli ultimi 0.5-1.0 secondi di ogni clip grezza (dove l'operatore sta ancora prendendo la mira o sta fermando la registrazione).
2. **Mosso involontario:** Scarta frame con mosso eccessivo o fuori fuoco (tranne se è uno *whip-pan* voluto di transizione).
3. **Ripetizioni:** Se ci sono 3 take della stessa azione, scegli solo l'ultimo take (solitamente il migliore) o quello con l'azione più fluida e centrata.

### Cosa TENERE (Whitelist - Il "Cuore" dell'azione):
1. **Taglio sull'azione (Cut on Action):** Non tagliare mai a movimento finito. Taglia **mentre** il movimento sta avvenendo (es. mentre la mano afferra il prodotto, mentre il caffè cade nella tazzina, mentre la persona si gira) e attacca la clip successiva **nel mezzo** del movimento seguente.
2. **Variazione di Scala (Regola dei 3 Piani):** Non mettere mai due inquadrature simili una dopo l'altra. Alterna sempre:
   - *Totale / Ambientazione (Wide)* -> *Piano Medio / Azione (Medium)* -> *Dettaglio / Macro prodotto (Close-up)*.
3. **Progressione narrativa (Arco dello Spot):**
   - **0.0s - 2.5s (HOOK VISIVO):** Usa la clip più spettacolare, dinamica o esteticamente forte di tutto il girato. Mai partire con un'inquadratura statica o lenta.
   - **2.5s - 70% del video (SVILUPPO/DESIDERIO):** Alterna dettagli del prodotto/servizio, utilizzo reale, reazioni umane e dettagli tecnici.
   - **70% - 90% (CLIMAX / RISULTATO):** Il risultato finale, la trasformazione, l'impatto emotivo massimo.
   - **Ultimi 1.5s - 2.5s (PACKSHOT / CTA):** Inquadratura pulita del prodotto/brand con spazio negativo per logo e testo finale.

---

## 3. SINCRONIZZAZIONE MUSICALE (BEAT-SYNC - FONDAMENTALE SE NON C'È PARLATO)
Negli spot senza parlato, **la musica detta il 100% dei tagli**:
1. **Analisi della traccia:** Estrai i timestamp dei *Beat* (battiti principali/cassa), dei *Downbeat* (inizio battuta) e del *Drop* (esplosione musicale).
2. **Taglio sul Beat:** Ogni taglio tra una clip e l'altra deve cadere **esattamente sul beat musicale** (tolleranza ±30ms / 1 frame).
3. **Cambio di energia (Drop):** Quando la musica cambia intensità o entra il ritornello/drop, aumenta la frequenza dei tagli (es. passa da clip di 2.0s a clip rapide di 0.6s - 1.0s) oppure inserisci una transizione d'impatto.
4. **Silence Drop (Stop musicale):** Nei momenti di massima tensione prima del finale, taglia la musica per **0.3 - 0.5 secondi** lasciando solo un effetto sonoro (riser/impact) o una battuta vocale, poi fai ripartire tutto.

---

## 4. MOVIMENTI DI CAMERA VIRTUALI & SPEED RAMPING
Per dare dinamismo a clip girate su cavalletto o stabilizzatore:
1. **Zoom Lento (Push-in / Pull-out):** Applica un movimento continuo del **100% -> 108%** (per avvicinare lo spettatore al prodotto) o **108% -> 100%** (per rivelare l'ambiente). Mai lasciare una clip statica al 100% fisso.
2. **Punch-in (Zoom di enfasi):** Sui tagli a tempo di musica o sulle parole chiave del parlato, salta istantaneamente da **100% a 115%** (senza animazione intermedia).
3. **Speed Ramping (Velocità variabile):**
   - Usa lo **Slow Motion (50% o 40% velocità)** sui dettagli sensoriali (liquidi che versano, fumo, tessuti, sorrisi, sguardi).
   - Usa l'**Accelerazione (150% - 200%)** nei passaggi di transizione tra un luogo e l'altro o nella preparazione.
   - *Regola d'oro:* Transizione fluida (ease-in / ease-out) tra velocità normale e slow-motion, mai a scatto.

---

## 5. TRANSIZIONI (QUANDO E QUALI USARE)
- **85% Hard Cut (Taglio netto):** È lo standard professionale. Funziona sempre se rispetti il *Cut on Action* e il *Beat-Sync*.
- **10% Match Cut / Whip Pan:** Se una clip finisce con la camera che si sposta velocemente a destra, la clip successiva deve iniziare con la camera che si sposta da sinistra verso destra.
- **5% Transizioni grafiche/luce:** Usa *Light Leak / Flash bianco* (durata max **4-6 frame**) solo sul *Drop* della musica o per segnare un cambio netto di location/scena. **Vietate** transizioni amatoriali (stelline, cubi 3D, tendine lente).

---

## 6. REGOLE PER IL PARLATO (QUANDO PRESENTE)
- **Taglio silenzi:** Elimina ogni pausa > **0.18s**. Usa **J-Cut** (l'audio della clip successiva inizia 3 frame prima del cambio immagine) per rendere il discorso naturale.
- **Sottotitoli Spot:** Max 3-4 parole per blocco, font Sans-Serif pulito, posizionati a **Y = 65%**. Evidenzia con il colore primario del brand solo 1 parola chiave per frase.
- **Titoli / Hook Testuali:** Nei primi 2.5s inserisci un titolo d'impatto (max 4 parole) che riassume il beneficio o crea curiosità.

---

## 7. SOUND DESIGN & MIX AUDIO (IL SEGRETO DEGLI SPOT PRO)
Un video senza sound design sembra amatoriale. Applica sempre questi livelli:
- **Musica:** Normalizzata a **-14 LUFS** (se solo musica) oppure abbassata a **-26 dB** (ducking automatico con fade di 0.2s) quando entra una voce parlata.
- **Voce / Voiceover:** Normalizzata a **-12 LUFS** (picco max -1.5 dB), con leggero taglio delle basse frequenze sotto gli 80Hz per pulizia.
- **SFX (Effetti Sonori a -18 dB / -22 dB):**
  - *Whoosh:* Su ogni movimento veloce di camera, zoom rapido o ingresso di testo.
  - *Sub-Bass / Impact:* Sul primo frame del video (Hook) e sul Drop musicale.
  - *Suoni ambientali (Foley):* Se si vede un bicchiere ghiacciato, aggiungi il suono del ghiaccio; se si vede una porta chiudersi o una tastiera, aggiungi il suono reale sotto la musica.

---

## 8. MATRICE DEGLI STILI PER SETTORE (SCEGLI IN AUTOMATICO)
Analizza il contenuto delle clip e applica uno di questi 4 profili predefiniti:

| Profilo | Settori Target | Durata Media Clip | Ritmo & Tagli | Movimenti & Effetti | Color & Font |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **A. ADRENALINE / DYNAMIC** | Sport, Fitness, Streetwear, Eventi, Automotive, Fast Food | **0.6s – 1.4s** | Tagli ultra-rapidi su ogni beat. Speed ramp aggressivi. | Punch-in 115%, Whip-pan, Flash bianchi sul drop, SFX pesanti (bass/whoosh). | Contrasto alto, saturazione vivida. Font Bold/Italic maiuscolo. |
| **B. LUXURY / EDITORIAL** | Moda, Gioielli, Real Estate di lusso, Design, Hotel, Fine Dining | **2.2s – 3.8s** | Ritmo lento e ipnotico. Tagli morbidi sui downbeat. | Slow-motion (50%), Push-in lentissimi (100%->105%), 98% Hard Cut. | Toni caldi o desaturati, neri profondi. Font Serif elegante o Sans sottile spaziato. |
| **C. DIRECT RESPONSE / COMMERCIAL** | E-commerce, Tech, App, Servizi B2B, Corsi, Prodotti risolutivi | **1.5s – 2.5s** | Ritmo incalzante guidato dalla voce (Voiceover o parlato). | Zoom-in ogni 3s, B-roll dimostrativi ogni 4s, testi esplicativi a schermo. | Colori naturali e luminosi. Font Sans-Serif ultra-leggibile (Inter/Montserrat) con box evidenziati. |
| **D. EMOTIONAL / STORYTELLING** | Wedding, Lifestyle, Turismo, Artigianato, Brand Values | **1.8s – 3.0s** | Crescendo graduale: parte lento, accelera nel mezzo, rallenta nel finale. | J-Cut audio, sovrapposizioni ambientali, transizioni morbide, luce calda. | Look cinematografico morbido. Font pulito minimalista senza bordi pesanti. |
