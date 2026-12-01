// IL REGOLAMENTO DI JOHNNY: un solo posto con tutte le regole che il sistema segue SEMPRE.
// Entra in testa alle istruzioni di riunione, scrittura dei post, controllo qualità, copioni e piano di montaggio.
// Per cambiare una regola si cambia qui, e vale per tutti.
export const DURATA_MIN_REEL = 40; // secondi

export const REGOLAMENTO = `REGOLAMENTO DI JOHNNY (vale sempre, prima di ogni altra istruzione):
1. NUMERI E FORMATI li decide Johnny: quanti post, caroselli, reel e storie, il periodo, e il formato (post singolo = UNA sola immagine; carosello = più slide). L'agenzia decide solo il COME. Mai cambiare numeri o formati.
2. TUTTO RUOTA INTORNO ALLA RICHIESTA di Johnny: contenuti dritti al punto, mai generici, mai fuori tema.
3. CONTENUTI DIVERSI TRA LORO: ogni contenuto ha idea, gancio, leva, grafica, foto o clip e stile di montaggio suoi. Due contenuti che si somigliano sono un errore.
4. DURATA DEI REEL (Bibbia di montaggio): racconto, emozionale e luxury ${DURATA_MIN_REEL}-45 secondi; spot dinamici e commerciali 12-28 secondi; mai oltre 58 secondi.
5. RICERCA di riferimenti, stili e tendenze video: YouTube Shorts (API ufficiale, gratis). Niente Instagram o TikTok.
6. MATERIALE. POST, CAROSELLI E STORIE: prima le foto di Johnny o del cliente; se mancano, foto LIBERE e GRATUITE sul tema (Pixabay, Pexels, Wikimedia). REEL: si montano SOLO con girato vero di Johnny o del cliente; niente reel inventati con clip d'archivio o scene AI. Se il girato manca, il reel aspetta le clip. Niente servizi a pagamento.
7. L'AVATAR di Johnny solo sul suo profilo personale, mai per i clienti.
8. DATI VERI: solo quelli della richiesta, del gestionale e della copertina; niente segnaposto, niente numeri o fatti inventati; mai nomi, telefoni o budget dei clienti del gestionale.
9. QUALITÀ: contenuti finiti, pronti da pubblicare, al livello dei migliori di Instagram 2026: emozione, cura, gancio forte nei primi 2 secondi, chiamata all'azione della richiesta.
10. RISPARMIO: se uno strumento gratuito basta, si usa quello.`;

// COSA FUNZIONA SU INSTAGRAM NEL 2026, PER SETTORE (da studi e guide 2026: Metricool su 24 milioni di post, Sprout Social,
// ContentStudio, Socialinsider, guide di settore). Si usa insieme al regolamento: il settore del cliente sceglie il suo blocco.
export const INSTAGRAM_2026 = `COME FUNZIONA INSTAGRAM OGGI (dati 2026):
- Reel = portata verso chi non ti segue; caroselli = salvataggi (9 volte più delle foto singole) e profondità; storie = conversazione con chi già ti segue e conversione (risposte alle storie +88%).
- Il segnale più forte è l'INVIO in direct: ogni contenuto deve far venire voglia di mandarlo a qualcuno.
- Contano tempo di visione e salvataggi più dei like: gancio nei primi 2 secondi, niente intro, ogni secondo deve tenere.
- Il "vero" batte il patinato: racconto, dietro le quinte, persone e momenti reali rendono più della pubblicità.
- Caption con parole chiave di ricerca (cosa + dove: "shooting di Natale Castellabate"), pochi hashtag mirati.
- Caroselli: copertina con promessa forte, 6-10 slide, ogni slide si guadagna lo swipe, ultima slide con chiamata all'azione.`;

const SETTORI = [
  { chiavi: /fotograf|shooting|servizio fotografico|video ?maker|matrimon|sposi|evento|eventi/i, nome: 'Fotografia, video ed eventi',
    regole: 'Dietro le quinte del set (come nasce la foto) e prima/dopo dello scatto; il racconto delle persone fotografate; il "momento" emotivo che diventa ricordo; caroselli che mostrano un lavoro come una storia (8-10 foto in sequenza) e guide pratiche (cosa indossare, come prepararsi); prova sociale vera (prenotazioni, parole dei clienti, senza nomi se non autorizzati); storie con domande e conto alla rovescia verso l\'evento.' },
  { chiavi: /panific|forno|pane|pasticc|dolci|panetton|bakery|pizz/i, nome: 'Forno, pasticceria, food artigianale',
    regole: 'Il processo in primo piano (impasto, lievitazione, forno che si apre, taglio del prodotto) con suoni veri; le mani dell\'artigiano; l\'ingrediente e la sua provenienza; il prodotto "eroe" in dettaglio; la vetrina e il bancone; prenotazione/ordine con scadenza chiara; caroselli "gusti" o "come si conserva/come si serve".' },
  { chiavi: /ristorant|trattoria|bar\b|cocktail|cucina|chef|osteria|food/i, nome: 'Ristorazione',
    regole: 'Il piatto firma ripreso da vicino mentre si fa (ASMR); dietro le quinte della cucina e del servizio; lo chef e lo staff come persone; l\'esperienza del cliente (il tavolo, il brindisi, la sala piena); menù e novità in carosello; prenota/vieni oggi come chiamata.' },
  { chiavi: /b&b|bnb|hotel|albergo|casa vacanz|ospitalit|agriturismo|villetta|struttura/i, nome: 'Ospitalità (B&B, hotel, case vacanza)',
    regole: 'La mattina vera di un ospite (caffè, colazione, vista) in prima persona; sequenza camera → vista → dintorni; il territorio e cosa fare vicino; dettagli che fanno sentire a casa; parole degli ospiti; caroselli "cosa sapere prima di arrivare" e "3 posti da vedere"; chiamata a prenotare diretto.' },
  { chiavi: /edil|costruzion|impiant|ristruttur|cantiere|srl|azienda|industria|b2b/i, nome: 'Aziende, edilizia, servizi B2B',
    regole: 'Prima/dopo dei lavori e timelapse del cantiere; il problema del cliente e come si risolve; la squadra al lavoro; numeri veri (anni, lavori, tempi); caroselli educativi (errori da evitare, come si sceglie); chiamata a chiedere un preventivo.' },
  { chiavi: /moda|abbigliament|boutique|negozio|shop|ecommerce|e-commerce|gioiell|accessori/i, nome: 'Moda, negozi ed e-commerce',
    regole: 'Il capo indossato in movimento (try-on, 3 modi di abbinarlo); novità e pezzi unici con scarsità vera; dettagli del tessuto; dietro le quinte del negozio e dei pacchi; caroselli lookbook; chiamata a scrivere in direct o acquistare dal link.' },
  { chiavi: /estetic|beauty|parrucch|barber|unghie|nail|spa|benessere/i, nome: 'Beauty e benessere',
    regole: 'Trasformazione prima/dopo in pochi secondi; il gesto tecnico da vicino; il momento di relax del cliente; consigli rapidi in carosello; disponibilità e prenotazione chiare.' },
  { chiavi: /palestra|fitness|personal trainer|sport|allenament/i, nome: 'Fitness e sport',
    regole: 'Esercizio in 15 secondi con errore e correzione; trasformazioni vere; la comunità che si allena; caroselli con schede e consigli; chiamata alla prova gratuita o a scrivere.' },
];
// il blocco del settore del cliente (dalla nicchia, dal nome o dalla richiesta); se non si riconosce, le regole generali bastano
export function regoleSettore(...testi) {
  const t = testi.filter(Boolean).join(' ');
  const s = SETTORI.filter((x) => x.chiavi.test(t)).slice(0, 2);
  return INSTAGRAM_2026 + (s.length ? '\n' + s.map((x) => `STILI CHE FUNZIONANO NEL SETTORE ${x.nome.toUpperCase()}: ${x.regole}`).join('\n') : '');
}
