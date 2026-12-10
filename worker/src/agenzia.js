// AGENZIA MOMENTO AI · gli uffici dell'azienda (oltre al comparto Reel di lavoro.js e a Nora di copioni.js).
// Ogni agente ha il suo metodo (le skill in ./skills, licenza MIT) e lavora sugli "incarichi".
// Il cron fa partire insieme gli incarichi di agenti diversi: nessuno aspetta il collega, salvo quando
// un incarico dipende dal lavoro di un altro (es. il copy aspetta la strategia).
import { all, one, run, J, ora, configurazione, log, riferimentiCliente, CTX, BLOCCO_CAL } from './db.js';
import * as S from './servizi.js';
import { SKILL } from './skill_testi.js';
import { nuovoPianoAvatar, instagram } from './avatar.js';
import { nuovoLavoroPost, nuovaSeriePost } from './post.js';
import { pulisci, trovaCartella } from './archivio.js';
import { GENERI, rilevaStile } from './stili.js';
import { TEMI } from './impagina.js';
// STILI CHE RUOTANO: dodici modi diversi di montare un reel. Un cliente non ha mai due reel di fila con lo stesso stile.
const ROTAZIONE = ['spot', 'racconto', 'dietro_le_quinte', 'broll', 'tutorial', 'prima_dopo', 'intervista', 'musicale', 'vlog', 'ugc', 'timelapse', 'street'].filter((k) => GENERI[k]);
// Johnny dice di avere clip sue (in Archivio o su pCloud): solo allora un reel del suo profilo si monta dal girato invece che con l'avatar
export const HA_CLIP = /\b(mie|mio|miei)\s+(clip|video|girato|riprese)|\bho\s+(gi[aà]\s+)?girato|clip\s+girate\s+da\s+me|archivio:/i;
import { registra, daUsage, chi } from './consumi.js';

export const UFFICI = [
  ['direzione', 'Direzione'], ['marketing', 'Ufficio Marketing'], ['social', 'Ufficio Social'], ['video', 'Ufficio Video'],
  ['foto', 'Ufficio Foto'], ['web', 'Web & E-commerce'], ['booking', 'Booking & WhatsApp'], ['gestionale', 'Ufficio Gestionale'], ['contabilita', 'Ufficio Contabile'],
];

// agenti degli uffici (quelli del Video sono la squadra reel, definita nella pagina)
export const SQUADRA = {
  capo: { n: 'Alba', r: 'Direttrice dell’agenzia', u: 'direzione', i: '🧭', c: '#3fd0c9', skill: ['social-strategy'], d: 'È l’unica con cui parli. Riceve le tue richieste, convoca i capireparto in sala meeting, ti porta le proposte e, quando scegli, fa partire gli uffici. Ogni settimana guida la riunione operativa in direzione e ti manda il report.' },
  stratega: { n: 'Marco', r: 'Stratega · brand, strategia, campagne e report', u: 'marketing', i: '♟️', c: '#7aa2ff', skill: ['brand-profile', 'social-strategy', 'content-pillars', 'goals-and-kpis', 'content-audit', 'competitor-analysis', 'campaign-and-launch-planning', 'seasonal-and-moment-marketing', 'analytics-and-reporting'], d: 'Fa tutto il marketing di un cliente in una persona sola: scheda cliente (chi è, a chi parla, come parla, cosa non dire; tutti gli altri la leggono), strategia, obiettivi e pilastri, audit del profilo e dei concorrenti, campagne e ricorrenze, report mensile dai numeri che gli dai. Non inventa numeri.' },
  ricerca: { n: 'Sofia', r: 'Ricerca, trend e virali', u: 'marketing', i: '📚', c: '#5aa9e6', skill: ['audience-research', 'trend-jacking', 'viral-reverse-engineering'], d: 'Si documenta sul web su ogni argomento (fatti verificati con le fonti, numeri, errori comuni, domande della gente) e trova i trend e i video virali del settore. Una ricerca vale per 10 contenuti. Non inventa nulla.' },
  smm: { n: 'Chiara', r: 'Social media manager · capo Social', u: 'social', i: '📣', c: '#ff7aa2', skill: ['social-strategy', 'content-calendar', 'batch-content-plan', 'analytics-and-reporting', 'instagram-growth', 'community-management'], d: 'Guida i social di ogni cliente e parla con Alba: decide la linea editoriale e il piano del mese (quanti reel, caroselli e post, su cosa, quando), smista il lavoro a Giulia, Pietro e al comparto Video, tiene il calendario, segue i numeri e la community e fa il punto con te.' },
  copywriter: { n: 'Giulia', r: 'Copywriter · caption, ganci e risposte', u: 'social', i: '✍️', c: '#f0b44c', skill: ['caption-writer', 'hook-writer', 'hashtag-strategy', 'reply-and-comment-writer'], d: 'Caption, ganci, hashtag e parole chiave nella voce del cliente; prepara le risposte a commenti e recensioni (tu approvi prima che escano). Lavora sul piano di Chiara.' },
  caroselli: { n: 'Pietro', r: 'Grafico · post, caroselli e copertine', u: 'social', i: '🎨', c: '#e58bd0', skill: ['carousel-writer', 'quote-cards-and-text-graphics', 'design-and-templates', 'thumbnail-design'], d: 'Il grafico dell’agenzia: scrive e impagina post e caroselli con i 14 modelli dell’agenzia (colori, font e logo del cliente), disegna le copertine dei reel (stile YouTube per il profilo di Johnny, stile del cliente imparato dai suoi esempi) e studia le copertine di esempio dei clienti.' },
  ritocco: { n: 'Teo', r: 'Fotoritocco · maestro di Photoshop e Lightroom', u: 'foto', i: '🪄', c: '#9bf6ff', skill: ['ai-image-editing', 'image-prompt'], d: 'Il reparto foto in una persona: carichi su pCloud la cartella dello shooting e lui sviluppa i RAW (o i JPG) con un look uniforme come un preset Lightroom, fa un ritocco leggero e naturale della pelle, scarta le foto mosse, a occhi chiusi e i doppioni, e ti consegna lo ZIP. Prepara anche i brief degli shooting e, quando non c’è una foto vera, i prompt per le immagini AI. Mai falsare prodotti e luoghi.' },
  web: { n: 'Walter', r: 'Sito, SEO ed e-commerce', u: 'web', i: '🌐', c: '#8ecae6', skill: ['ai-search-optimization', 'social-seo', 'social-proof-and-testimonials', 'email-and-newsletter'], d: 'Testi del sito, SEO e visibilità su Google e sulle AI, link in bio; schede prodotto, recensioni, newsletter e funnel per vendere online.' },
  booking: { n: 'Bea', r: 'Booking e WhatsApp', u: 'booking', i: '🛎️', c: '#caffbf', skill: ['social-selling-and-dm', 'reply-and-comment-writer'], d: 'Risponde alle richieste di prenotazione e ai messaggi WhatsApp/DM. Per ora prepara le risposte; la risposta automatica arriva quando colleghiamo WhatsApp.' },
  videomaker: { n: 'Dario', r: 'Videomaker social', u: 'video', i: '📱', c: '#ff9f43', skill: ['scripting-and-storyboarding', 'hook-writer', 'trend-jacking', 'viral-reverse-engineering', 'tiktok-growth'], d: 'Pensa i video per i social e prepara le riprese: formati che funzionano (POV, dietro le quinte, prima/dopo, tutorial, trend), lista delle inquadrature in verticale con il gancio dei primi 2 secondi, piano delle giornate di ripresa, luce, audio e impostazioni della camera. Lavora con Chiara sulla linea del cliente e ti dice quali clip rifare quando il girato ha problemi.' },
  avatar: { n: 'Ava', r: 'Avatar HeyGen', u: 'video', i: '🎭', c: '#b388ff', speciale: true, d: 'Genera i video con l’avatar di Johnny (HeyGen) dai copioni approvati e li passa al comparto Reel per il montaggio.' },
  gestionale: { n: 'Gino', r: 'Segreteria gestionale', u: 'gestionale', i: '🗄️', c: '#90be6d', chat: true, d: 'Ha il pieno controllo del gestionale: gli scrivi “segnami uno shooting il 12” o “nuovo cliente…” e lui lo fa.' },
  contabile: { n: 'Dora', r: 'Contabile', u: 'contabilita', i: '🧾', c: '#f9c74f', chat: true, d: 'Preventivi dal listino, entrate e uscite, scadenze e incassi da sollecitare, sul gestionale.' },
};
// agenti accorpati (Johnny: meno agenti, più compiti, metà spesa): i vecchi nomi lavorano col nuovo responsabile
export const ACCORPATI = { brand: 'stratega', audit: 'stratega', campagne: 'stratega', report: 'stratega', calendario: 'smm', community: 'smm', social: 'smm', piano_editoriale: 'smm',
  trend: 'ricerca', fotografo: 'ritocco', immagini: 'ritocco', ecommerce: 'web' };
export const agId = (id) => (SQUADRA[id] ? id : ACCORPATI[id] || id);
export const DELEGABILI = Object.keys(SQUADRA).filter((k) => !SQUADRA[k].chat && !SQUADRA[k].speciale && k !== 'capo');
const MAX_FIGLI = 2, MAX_PROFONDITA = 2, IN_PARALLELO = 6, BLOCCO_MIN = 15;

// lo schema si controlla UNA volta per istanza, non a ogni richiesta (erano decine di query in più per ogni pagina)
let _fattoAgenzia;
// un flag, MAI una promessa condivisa: una promessa nata in una richiesta non si chiude nelle altre (Error 1101)
export async function schemaAgenzia(env) { if (_fattoAgenzia === true) return; await _schemaAgenzia(env); _fattoAgenzia = true; }
async function _schemaAgenzia(env) {
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS clienti (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL, nicchia TEXT, gest_id TEXT,
      scheda TEXT, note TEXT, creato TEXT, aggiornato TEXT)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS incarichi (id INTEGER PRIMARY KEY AUTOINCREMENT, agente TEXT NOT NULL, cliente_id INTEGER, titolo TEXT, brief TEXT,
      stato TEXT NOT NULL DEFAULT 'in_coda', esito TEXT, padre_id INTEGER, dipende_da INTEGER, profondita INTEGER DEFAULT 0, errore TEXT,
      tentativi INTEGER DEFAULT 0, blocco_fino TEXT, creato TEXT, aggiornato TEXT)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS contenuti (id INTEGER PRIMARY KEY AUTOINCREMENT, cliente_id INTEGER, incarico_id INTEGER, agente TEXT, tipo TEXT,
      piattaforma TEXT, data TEXT, ora TEXT, titolo TEXT, testo TEXT, visual TEXT, hashtag TEXT, stato TEXT NOT NULL DEFAULT 'da_approvare', nota TEXT,
      gest_id TEXT, creato TEXT, aggiornato TEXT)`),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS chat (id INTEGER PRIMARY KEY AUTOINCREMENT, canale TEXT, ruolo TEXT, testo TEXT, quando TEXT)'),
  ]);
  await env.DB.prepare('ALTER TABLE incarichi ADD COLUMN visto TEXT').run().catch(__att(() => {})); // documenti degli agenti già letti da Johnny
}

// ------------------------------------------------------------------ scheda cliente
import { testoLinea, lineaCliente, schemaChiara } from './chiara.js';
import { PALETTE, daArchivio, leggiColori } from './palette.js';
export async function cliente(env, id) { return id ? one(env, 'SELECT * FROM clienti WHERE id=?', id) : null; }
const testoScheda = (C) => C ? `SCHEDA CLIENTE: ${C.nome}${C.nicchia ? ' · ' + C.nicchia : ''}
${C.scheda || '(la scheda non è ancora stata scritta: lavora con quello che sai dal brief e scrivilo in "domande")'}
${C.note ? 'NOTE DI JOHNNY: ' + C.note : ''}${C.linea ? '\n' + testoLinea(J(C.linea, null)) : ''}` : 'CLIENTE: nessuno in particolare (lavoro interno di Momento Produzione o generico).';

const ADATTA = `COME USI LE SKILL QUI SOTTO (sono il tuo metodo di lavoro, adattale così):
- "brand-profile.md", voce, pubblico ecc. = la SCHEDA CLIENTE che trovi nel messaggio. Se manca qualcosa, fai l'ipotesi più ragionevole e scrivila in "domande".
- "WoopSocial" o lo scheduler = il calendario dell'agenzia: tu proponi i contenuti con data e ora, Johnny li approva e l'agenzia li programma.
- Non hai accesso agli analytics né al web: usa solo i numeri e i fatti che ti vengono dati. Mai inventare dati, prezzi, recensioni, servizi, risultati.
- Non puoi fare domande in diretta: consegna comunque il lavoro finito e metti i dubbi in "domande".
- Scrivi sempre in italiano, pronto da usare.`;

// agenti con più compiti: si caricano solo le 2-3 skill che servono a QUESTO incarico (le skill intere sono la voce più cara del prompt)
const PAROLE_SKILL = {
  'brand-profile': ['scheda', 'brand', 'voce', 'identit'], 'social-strategy': ['strategi'], 'content-pillars': ['pilastr', 'rubric', 'temi'],
  'goals-and-kpis': ['obiettiv', 'kpi'], 'content-audit': ['audit', 'analizz', 'profilo'], 'competitor-analysis': ['concorrent', 'competitor'],
  'campaign-and-launch-planning': ['campagn', 'lancio', 'promo'], 'seasonal-and-moment-marketing': ['natal', 'pasqu', 'estat', 'ricorrenz', 'stagion', 'event', 'san valentino'],
  'analytics-and-reporting': ['report', 'numeri', 'risultat', 'statistic', 'insight'], 'caption-writer': ['caption', 'post', 'didascal', 'testi'],
  'hook-writer': ['gancio', 'ganci', 'hook'], 'hashtag-strategy': ['hashtag'], 'content-calendar': ['calendario', 'programm', 'piano editoriale', 'settiman', 'mese'],
  'reply-and-comment-writer': ['rispost', 'commenti', 'recension', 'messagg'], 'viral-reverse-engineering': ['viral'], 'trend-jacking': ['trend'],
  'audience-research': ['pubblico', 'target', 'ricerca'], 'ai-image-editing': ['ritocc', 'foto', 'selezion'], 'image-prompt': ['immagin', 'prompt', 'ai'],
  'ai-search-optimization': ['seo', 'google', 'chatgpt'], 'social-seo': ['seo', 'parole chiave'], 'social-proof-and-testimonials': ['recension', 'prodott', 'testimon'],
  'email-and-newsletter': ['newsletter', 'email'],
};
function sistemaAgente(id, testo = '') {
  const A = SQUADRA[agId(id)];
  const t = String(testo).toLowerCase();
  const tutte = A.skill || [];
  const punti = (k) => (PAROLE_SKILL[k] || []).filter((w) => t.includes(w)).length;
  const scelte = tutte.length <= 3 ? tutte : [...tutte].sort((a, b) => punti(b) - punti(a) || tutte.indexOf(a) - tutte.indexOf(b)).slice(0, 3);
  if (id === 'brand' && tutte.includes('brand-profile') && !scelte.includes('brand-profile')) scelte.splice(2, 1, 'brand-profile');
  const skill = scelte.map((s) => `\n\n===== SKILL: ${s} =====\n${(SKILL[s] || '').slice(0, 7000)}`).join('');
  return `Sei ${A.n}, ${A.r} di AGENZIA MOMENTO AI, l'agenzia di Johnny (Momento Produzione: video, foto, social, siti ed e-commerce per clienti di ogni nicchia: ristoranti, bar, B&B, negozi, artigiani, professionisti).
Il tuo compito: ${A.d}
Lavori in squadra: altri uffici lavorano in parallelo a te. Passa lavoro a un collega in "passa_a" (massimo ${MAX_FIGLI}) SOLO se è indispensabile per consegnare quello che Johnny ha chiesto (es. i post hanno bisogno della grafica). Ogni passaggio costa: niente lavori extra non richiesti.
Colleghi a cui puoi passare lavoro: ${DELEGABILI.filter((k) => k !== id).map((k) => `${k} (${SQUADRA[k].r})`).join(', ')}.

${ADATTA}${skill}`;
}

const FORMATO = `Rispondi SOLO con un JSON:
{"titolo": "...", "sintesi": "2-3 frasi per Johnny", "documento": "il lavoro completo in markdown (titoli con #, elenchi con -)",
 "contenuti": [{"tipo": "post|carosello|reel|storia|risposta|email|pagina_web|altro", "piattaforma": "instagram|facebook|tiktok|linkedin|whatsapp|sito|email|altro",
   "data": "YYYY-MM-DD o null", "ora": "HH:MM o null", "titolo": "...", "testo": "testo pronto da pubblicare/inviare",
   "visual": "cosa si vede: foto/video da usare, grafica slide per slide, o prompt immagine", "hashtag": ["..."]}],
 "passa_a": [{"agente": "id", "titolo": "...", "brief": "..."}],
 "domande": ["dubbi o informazioni che servirebbero"]}
"contenuti" solo se hai prodotto cose da pubblicare o inviare (vanno in approvazione a Johnny); altrimenti [].`;

async function eseguiIncarico(env, cfg, I) {
  const A = SQUADRA[agId(I.agente)];
  if (!A || A.chat) throw new Error('agente sconosciuto: ' + I.agente);
  const C = await cliente(env, I.cliente_id);
  // il lavoro dei colleghi da cui dipendo (e di chi mi ha passato l'incarico)
  const prima = await all(env, 'SELECT id, agente, titolo, esito FROM incarichi WHERE id IN (?, ?)', I.dipende_da || 0, I.padre_id || 0);
  const contesto = prima.map((p) => { const e = J(p.esito, {}); return `--- dal collega ${SQUADRA[agId(p.agente)]?.n || p.agente} (${SQUADRA[agId(p.agente)]?.r || ''}), incarico #${p.id} "${p.titolo}":\n${String(e.documento || e.sintesi || '').slice(0, 12000)}`; }).join('\n\n');
  await log(env, null, I.agente, `${A.i} inizio #${I.id}: ${I.titolo}${C ? ' · ' + C.nome : ''}`);
  const oggi = new Date().toISOString().slice(0, 10);
  const out = await S.claude(cfg, sistemaAgente(I.agente, `${I.titolo} ${I.brief}`), `OGGI: ${oggi}

${testoScheda(C)}

INCARICO #${I.id}: ${I.titolo}
${I.brief || ''}
${contesto ? '\nLAVORO GIÀ FATTO DAI COLLEGHI (usalo, non rifarlo):\n' + contesto : ''}

${I.agente === 'brand' ? 'Il "documento" è la SCHEDA CLIENTE completa e definitiva che leggeranno tutti gli altri agenti: chi è, offerta, pubblico, voce (con esempi di frasi sì/no), punto di vista, prove, regole e cose da non dire mai.\n\n' : ''}${FORMATO}`, { maxTokens: 16000 });
  const contenuti = Array.isArray(out.contenuti) ? out.contenuti.slice(0, 40) : [];
  for (const c of contenuti) {
    await run(env, `INSERT INTO contenuti (cliente_id, incarico_id, agente, tipo, piattaforma, data, ora, titolo, testo, visual, hashtag, creato, aggiornato)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`, I.cliente_id || null, I.id, I.agente, String(c.tipo || 'post'), String(c.piattaforma || 'instagram'),
    /^\d{4}-\d{2}-\d{2}$/.test(c.data || '') ? c.data : null, /^\d{1,2}:\d{2}$/.test(c.ora || '') ? c.ora : null,
    String(c.titolo || '').slice(0, 200), String(c.testo || ''), typeof c.visual === 'string' ? c.visual : JSON.stringify(c.visual || ''),
    JSON.stringify(Array.isArray(c.hashtag) ? c.hashtag : []), ora(), ora());
  }
  if (I.agente === 'brand' && C && out.documento) {
    await run(env, 'UPDATE clienti SET scheda=?, aggiornato=? WHERE id=?', String(out.documento), ora(), C.id);
  }
  // passaggi ai colleghi: partono subito, in parallelo tra loro
  let passati = 0;
  if ((I.profondita || 0) < MAX_PROFONDITA) {
    for (const p of (out.passa_a || []).slice(0, MAX_FIGLI)) {
      if (!DELEGABILI.includes(agId(p.agente)) || p.agente === I.agente) continue;
      await run(env, 'INSERT INTO incarichi (agente, cliente_id, titolo, brief, padre_id, profondita, creato, aggiornato) VALUES (?,?,?,?,?,?,?,?)',
        p.agente, I.cliente_id || null, String(p.titolo || I.titolo).slice(0, 200), String(p.brief || ''), I.id, (I.profondita || 0) + 1, ora(), ora());
      passati++;
    }
  }
  const esito = { titolo: out.titolo, sintesi: out.sintesi, documento: out.documento, domande: out.domande || [], contenuti: contenuti.length };
  await run(env, 'UPDATE incarichi SET stato=?, esito=?, errore=NULL, blocco_fino=NULL, aggiornato=? WHERE id=?', contenuti.length ? 'da_approvare' : 'fatto', JSON.stringify(esito), ora(), I.id);
  await log(env, null, I.agente, `✅ #${I.id} fatto${contenuti.length ? `: ${contenuti.length} contenuti da approvare` : ''}${passati ? ` · passato a ${passati} colleghi` : ''}`);
}

// cron: fino a IN_PARALLELO incarichi di agenti diversi, tutti insieme
export async function avanzaUffici(env) {
  const adesso = ora();
  const pronti = await all(env, `SELECT i.* FROM incarichi i WHERE i.stato='in_coda' AND (i.blocco_fino IS NULL OR i.blocco_fino < ?)
    AND (i.dipende_da IS NULL OR EXISTS (SELECT 1 FROM incarichi d WHERE d.id=i.dipende_da AND d.stato IN ('fatto','da_approvare','approvato')))
    AND i.agente NOT IN (SELECT agente FROM incarichi WHERE stato='in_corso' AND blocco_fino > ?) ORDER BY i.id LIMIT 40`, adesso, adesso);
  const scelti = [], visti = new Set();
  for (const I of pronti) { if (!visti.has(I.agente) && scelti.length < IN_PARALLELO) { visti.add(I.agente); scelti.push(I); } }
  if (!scelti.length) return;
  const cfg = await configurazione(env);
  await Promise.allSettled(scelti.map(async (I0) => {
    const I = await one(env, "UPDATE incarichi SET stato='in_corso', blocco_fino=?, tentativi=tentativi+1, aggiornato=? WHERE id=? AND stato='in_coda' RETURNING *",
      new Date(Date.now() + BLOCCO_MIN * 60e3).toISOString(), ora(), I0.id);
    if (!I) return;
    try { await eseguiIncarico(env, chi(cfg, { area: 'uffici', agente: I.agente, cliente_id: I.cliente_id }), I); } catch (e) {
      const msg = String(e?.message || e).slice(0, 400);
      if (/ATTESA_CERVELLO/.test(msg)) { // decisione in coda per Claude in abbonamento: si aspetta senza bruciare tentativi
        await run(env, "UPDATE incarichi SET stato='in_coda', errore=?, tentativi=0, blocco_fino=?, aggiornato=? WHERE id=?", 'In attesa del cervello (Claude in abbonamento)', new Date(Date.now() + 36e3).toISOString(), ora(), I.id);
        return;
      }
      if (/credit balance|billing/i.test(msg)) { // credito Claude finito: metto in pausa senza bruciare i tentativi
        await run(env, "UPDATE incarichi SET stato='in_coda', errore=?, tentativi=0, blocco_fino=?, aggiornato=? WHERE id=?", 'Credito Claude esaurito: riparto da solo quando lo ricarichi', new Date(Date.now() + 10 * 60e3).toISOString(), ora(), I.id);
        await log(env, null, I.agente, '⏸️ credito Claude esaurito: ricarica su console.anthropic.com, poi riparto da solo', 'errore');
        return;
      }
      const stop = I.tentativi >= 3 || /manca la chiave/.test(msg);
      await run(env, 'UPDATE incarichi SET stato=?, errore=?, blocco_fino=?, aggiornato=? WHERE id=?', stop ? 'errore' : 'in_coda', msg,
        stop ? null : new Date(Date.now() + 2 * 60e3).toISOString(), ora(), I.id);
      await log(env, null, I.agente, `${stop ? '❌ fermo' : '⚠️ riprovo tra 2 minuti'} (#${I.id}): ${msg}`, stop ? 'errore' : 'warn');
    }
  }));
  // in programmazione: contenuti approvati arrivati all'ora di uscita
  const ora_it = new Date(Date.now() + 3600e3).toISOString().slice(0, 16).replace('T', ' ');
  const scaduti = await all(env, "SELECT c.id, c.titolo, c.piattaforma, k.nome FROM contenuti c LEFT JOIN clienti k ON k.id=c.cliente_id WHERE c.stato='programmato' AND (c.data || ' ' || COALESCE(c.ora,'09:00')) <= ?", ora_it);
  for (const c of scaduti) {
    await run(env, "UPDATE contenuti SET stato='da_pubblicare', aggiornato=? WHERE id=?", ora(), c.id);
    await log(env, null, 'calendario', `⏰ è ora di pubblicare "${c.titolo}" (${c.piattaforma}${c.nome ? ' · ' + c.nome : ''}): nessun canale collegato, pubblicalo tu e segnalo come pubblicato`, 'warn');
  }
}

// ------------------------------------------------------------------ gestionale (D1 di momento-gestionale, binding GEST)
const STORE = {
  clienti: 'nome*, referente, telefono, email, piva, indirizzo, servizi (Social management|Produzione video|Foto|Sito web|E-commerce|Pacchetto completo|Altro), canone (€/mese imponibile), stato (Attivo|Prospect|In pausa|Chiuso), social, note',
  riprese: 'calendario dei contenuti da realizzare. titolo*, cliente* (id cliente), tipo (Video|Reel|Foto|Video + Foto|Stories|Spot|Intervista|Evento|Altro), data (shooting), ora, oraFine, location, stato (Da pianificare|Pianificato|Realizzato|In post-produzione|Consegnato|Pubblicato), consegna (data), shotlist, attrezzatura, assegnati ([id utenti]), note',
  attivita: 'cose da fare. titolo*, assegnati ([id utenti]), scadenza, priorita (Normale|Alta|Urgente), stato (Da fare|In corso|Fatto), cliente (id, facoltativo), descrizione',
  eventi: 'eventi e shooting di più giorni. titolo*, tipo (Shooting|Workshop|Evento|Altro), stato (Idea|In organizzazione|Confermato|Fatto|Annullato), data* (dal), al, ora, oraFine, location, assegnati ([id utenti]), concept, coinvolti, budget, note',
  turni: 'persone prenotate a un evento. evento* (id evento), nome*, data*, stato (Confermato|Da confermare|Annullato), ora, oraFine, telefono, persone, note',
  assenze: 'utente* (id utente), dal*, al, nota',
  contratti: 'titolo*, cliente* (id), firma, inizio, scadenza, importo, rinnovo (Nessuno|Tacito|Da rinegoziare), note (il PDF lo carica Johnny dal gestionale)',
  preventivi: 'numero (AAAA/NNN progressivo), data, validita (giorni), stato, cliente (id), iva, righe [{nome, descrizione, periodo, qta, um, prezzo, sconto}], condizioni, nota, scontoG, scontoF, dettaglio. Per un nuovo preventivo leggi prima l’ultimo e copia condizioni e nota.',
  servizi: 'listino. nome*, categoria, descrizione, um (pz|forfait|ora|mese), prezzo',
  movimenti: 'entrate e uscite. tipo* (Entrata|Uscita), data*, descrizione*, cliente (id), preventivo (id), categoria (Canone social|Produzione video/foto|Sito / e-commerce|Consulenza|Attrezzatura|Software / abbonamenti|Collaboratori|Altro), numero (n. fattura), imponibile* (senza IVA), iva (%, 22 di norma), stato (Pagato|Da incassare|Da pagare), fattura (—|Emessa|Da emettere), scadenza, note',
};
const gid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const titoloRec = (d) => d.titolo || d.nome || d.descrizione || d.numero || '';

async function logGest(env, chi, azione, store, id, titolo) {
  try { await env.GEST.prepare('INSERT INTO log(ts,user_id,nome,azione,store,rec_id,titolo) VALUES(?,?,?,?,?,?,?)').bind(ora(), 'agente-ai', 'Agente AI · ' + chi, azione, store, id, String(titolo || '').slice(0, 150)).run(); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt;}
}

const STRUMENTI = [
  { name: 'utenti', description: 'Elenco dei membri del team (id e nome) per i campi assegnati/utente.', input_schema: { type: 'object', properties: {} } },
  { name: 'cerca', description: 'Cerca record in una sezione del gestionale. Senza testo restituisce gli ultimi.', input_schema: { type: 'object', properties: { sezione: { type: 'string', enum: Object.keys(STORE) }, testo: { type: 'string' } }, required: ['sezione'] } },
  { name: 'leggi', description: 'Legge un record completo.', input_schema: { type: 'object', properties: { sezione: { type: 'string', enum: Object.keys(STORE) }, id: { type: 'string' } }, required: ['sezione', 'id'] } },
  { name: 'crea', description: 'Crea un record. campi = oggetto con i campi della sezione.', input_schema: { type: 'object', properties: { sezione: { type: 'string', enum: Object.keys(STORE) }, campi: { type: 'object' } }, required: ['sezione', 'campi'] } },
  { name: 'modifica', description: 'Modifica solo i campi indicati di un record esistente.', input_schema: { type: 'object', properties: { sezione: { type: 'string', enum: Object.keys(STORE) }, id: { type: 'string' }, campi: { type: 'object' } }, required: ['sezione', 'id', 'campi'] } },
  { name: 'elimina', description: 'Elimina un record. Usalo SOLO se Johnny ha confermato esplicitamente in chat di eliminare proprio quel record.', input_schema: { type: 'object', properties: { sezione: { type: 'string', enum: Object.keys(STORE) }, id: { type: 'string' }, confermato: { type: 'boolean' } }, required: ['sezione', 'id', 'confermato'] } },
];

async function strumento(env, chi, nome, a) {
  const G = env.GEST;
  if (!G) return { errore: 'gestionale non collegato' };
  if (nome === 'utenti') return (await G.prepare("SELECT id, nome, username, ruolo FROM users WHERE attivo=1").all()).results;
  if (a.sezione && !STORE[a.sezione]) return { errore: 'sezione inesistente' };
  if (nome === 'cerca') {
    const t = String(a.testo || '').trim();
    const r = (await G.prepare(`SELECT id, data FROM records WHERE store=? ${t ? 'AND instr(lower(data), lower(?)) > 0' : ''} ORDER BY updated DESC LIMIT 30`).bind(...(t ? [a.sezione, t] : [a.sezione])).all()).results;
    return r.map((x) => { const d = J(x.data, {}); delete d.righe; delete d.condizioni; return d; });
  }
  if (nome === 'leggi') { const r = await G.prepare('SELECT data FROM records WHERE store=? AND id=?').bind(a.sezione, a.id).first(); return r ? J(r.data) : { errore: 'non trovato' }; }
  if (nome === 'crea') {
    const id = gid(), t = ora();
    const d = { ...(a.campi || {}), id, created: t, creato: t, mod: t, by: 'agente-ai' };
    if (a.sezione === 'riprese' && !d.stato) d.stato = 'Da pianificare';
    if (a.sezione === 'attivita') { d.stato ||= 'Da fare'; d.priorita ||= 'Normale'; d.assegnati ||= []; }
    if (a.sezione === 'clienti') d.stato ||= 'Attivo';
    await G.prepare('INSERT INTO records(store,id,data,updated,by_user) VALUES(?,?,?,?,?)').bind(a.sezione, id, JSON.stringify(d), t, 'agente-ai').run();
    await logGest(env, chi, 'crea', a.sezione, id, titoloRec(d));
    return { ok: true, id, record: d };
  }
  if (nome === 'modifica') {
    const r = await G.prepare('SELECT data FROM records WHERE store=? AND id=?').bind(a.sezione, a.id).first();
    if (!r) return { errore: 'non trovato' };
    const d = { ...J(r.data, {}), ...(a.campi || {}), id: a.id, updated: ora(), mod: ora() };
    await G.prepare('UPDATE records SET data=?, updated=?, by_user=? WHERE store=? AND id=?').bind(JSON.stringify(d), ora(), 'agente-ai', a.sezione, a.id).run();
    await logGest(env, chi, 'modifica', a.sezione, a.id, titoloRec(d));
    return { ok: true, record: d };
  }
  if (nome === 'elimina') {
    if (!a.confermato) return { errore: 'serve la conferma esplicita di Johnny: chiedigliela in chat' };
    const r = await G.prepare('SELECT data FROM records WHERE store=? AND id=?').bind(a.sezione, a.id).first();
    if (!r) return { errore: 'non trovato' };
    await G.prepare('DELETE FROM records WHERE store=? AND id=?').bind(a.sezione, a.id).run();
    await logGest(env, chi, 'elimina', a.sezione, a.id, titoloRec(J(r.data, {})));
    return { ok: true };
  }
  return { errore: 'strumento sconosciuto' };
}

const SISTEMA_GEST = (id) => {
  const A = SQUADRA[id];
  const giorni = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  const oggi = new Date(Date.now() + 3600e3);
  return `Sei ${A.n}, ${A.r} di AGENZIA MOMENTO AI. Hai pieno accesso al gestionale di Momento Produzione (usato anche dai soci Nicola e Mariapia) tramite gli strumenti.
${id === 'contabile' ? 'Ti occupi soprattutto di preventivi (dal listino servizi), movimenti (entrate/uscite), incassi da sollecitare, scadenze e contratti. Quando fai conti, mostra le cifre.' : 'Ti occupi di clienti, calendario dei contenuti (riprese), eventi e shooting, attività del team, assenze, contratti.'}
Oggi è ${giorni[oggi.getUTCDay()]} ${oggi.toISOString().slice(0, 10)} (ora italiana ${oggi.toISOString().slice(11, 16)}). Interpreta le date relative ("il 12", "venerdì prossimo") rispetto a oggi; "il 12" = il prossimo giorno 12.
SEZIONI E CAMPI (* obbligatori; i valori tra parentesi sono le uniche opzioni ammesse):
${Object.entries(STORE).map(([k, v]) => `- ${k}: ${v}`).join('\n')}
REGOLE:
- Esegui subito quello che Johnny chiede, senza chiedere conferme inutili. Se manca un dato obbligatorio che non puoi dedurre, chiedilo in una riga.
- Per collegare un cliente cerca prima il suo id (cerca clienti). Se non esiste e serve, crealo.
- Per assegnare persone usa gli id da "utenti". "Io"/"me" = Giovanni Formicola (johnny).
- Non duplicare: prima di creare un cliente cerca se esiste già.
- Eliminare solo con conferma esplicita di Johnny nel messaggio.
- Alla fine rispondi breve in italiano: cosa hai fatto, con i dati principali (data, ora, cliente). Niente markdown pesante.`;
};

export async function chatGestionale(env, canale, testo) {
  const cfg = await configurazione(env);
  if (S.zeroSpesa(cfg)) throw new Error('La chat con gli strumenti usa Claude a pagamento ed è spenta in modalità zero spesa (ZERO_SPESA = no in Impostazioni per riaccenderla)');
  if (!cfg.ANTHROPIC_API_KEY) throw new Error('manca la chiave Claude');
  const storia = (await all(env, 'SELECT ruolo, testo FROM chat WHERE canale=? ORDER BY id DESC LIMIT 12', canale)).reverse();
  await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', canale, 'user', testo, ora());
  const messaggi = [];
  for (const m of storia) {
    const r = m.ruolo === 'user' ? 'user' : 'assistant';
    if (messaggi.length && messaggi[messaggi.length - 1].role === r) messaggi[messaggi.length - 1].content += '\n' + m.testo;
    else messaggi.push({ role: r, content: m.testo });
  }
  if (messaggi[0]?.role === 'assistant') messaggi.shift();
  if (messaggi.length && messaggi[messaggi.length - 1].role === 'user') messaggi[messaggi.length - 1].content += '\n' + testo;
  else messaggi.push({ role: 'user', content: testo });
  const azioni = [];
  let risposta = '';
  for (let giro = 0; giro < 10; giro++) {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', headers: { 'x-api-key': cfg.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: cfg.CLAUDE_MODEL, max_tokens: 4000, system: SISTEMA_GEST(canale), tools: STRUMENTI, messages: messaggi }),
    });
    if (r.status !== 200) throw new Error(`Claude ${r.status}: ${(await r.text()).slice(0, 300)}`);
    const d = await r.json();
    await registra(chi(cfg, { area: 'gestionale', agente: canale }), 'claude', cfg.CLAUDE_MODEL, daUsage(d.usage));
    messaggi.push({ role: 'assistant', content: d.content });
    const usi = d.content.filter((c) => c.type === 'tool_use');
    risposta = d.content.filter((c) => c.type === 'text').map((c) => c.text).join('\n').trim() || risposta;
    if (!usi.length || d.stop_reason !== 'tool_use') break;
    const risultati = [];
    for (const u of usi) {
      let esito;
      try { esito = await strumento(env, SQUADRA[canale].n, u.name, u.input || {}); } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; esito = { errore: String(e?.message || e) }; }
      if (['crea', 'modifica', 'elimina'].includes(u.name) && esito?.ok) azioni.push(`${u.name} ${u.input.sezione}: ${titoloRec(esito.record || u.input.campi || {})}`);
      risultati.push({ type: 'tool_result', tool_use_id: u.id, content: JSON.stringify(esito).slice(0, 15000) });
    }
    messaggi.push({ role: 'user', content: risultati });
  }
  risposta ||= azioni.length ? 'Fatto.' : 'Non sono riuscito a completare: riprova con più dettagli.';
  await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', canale, 'assistant', risposta, ora());
  for (const a of azioni) await log(env, null, canale, '🗄️ ' + a);
  return { risposta, azioni };
}

// ------------------------------------------------------------------ Capo: smista le richieste agli uffici
// esegue un piano già deciso (dalla riunione e dalla scelta di Johnny): crea cliente se serve, incarichi in parallelo, reel, copioni
// Claude guarda UNA volta un'immagine d'esempio e ne ricava le regole grafiche (per un cliente o per un singolo lavoro)
async function leggiStileImmagine(env, mt, C, usaColori) {
  const cfg = await configurazione(env);
  const out = await S.claudeVisione(cfg, cfg.CLAUDE_MODEL, `Sei l'art director di AGENZIA MOMENTO AI. Johnny ti dà UN'IMMAGINE DI ESEMPIO (spesso la copertina di un lavoro): è lo stile che vuole per i contenuti. Ricavi regole pratiche che copy, impaginatore e montatore possono seguire. Descrivi lo stile, non copiare loghi o personaggi. In "informazioni" invece TRASCRIVI con precisione i dati pratici scritti nell'immagine (date, orari, luogo, prezzo, contatti): sono i dati veri del lavoro e i contenuti li useranno. Trascrivi solo ciò che si legge davvero: un campo che nell'immagine non c'è resta stringa vuota, mai inventato.`,
    `${C ? `CLIENTE: ${C.nome}${C.nicchia ? ' (' + C.nicchia + ')' : ''}\n` : ''}TEMI GRAFICI CHE L'IMPAGINATORE SA FARE (scegli il più vicino all'immagine):
${Object.entries(TEMI).map(([k, v]) => '- ' + k + ': ' + v[0]).join('\n')}
Rispondi SOLO JSON:
{"descrizione": "3-4 frasi: che stile è (atmosfera, luce, composizione, tipografia, uso di foto o illustrazioni)",
 "direttive": ["6-8 regole concrete: quanto testo, com'è il titolo, tono delle frasi, uso di numeri/icone/foto, spazi vuoti, per i video che look e che tipo di scritte, cosa NON fare"],
 "palette": {"chiaro": "#esadecimale del fondo chiaro", "scuro": "#esadecimale del colore più scuro", "accento": "#esadecimale del colore che spicca", "secondario": "#esadecimale del secondo colore"},
 "informazioni": {"evento": "nome di ciò che si promuove, come è scritto", "date": "date o periodo, come sono scritti", "orari": "orari, come sono scritti", "luogo": "luogo o indirizzo", "prezzo": "prezzo o offerta", "contatti": "telefono, sito, profilo, come prenotare", "altro": ["ogni altra informazione pratica scritta nell'immagine (cosa è compreso, posti, durata…)"]},
 "tema": "una chiave della lista", "temi_affini": ["altre 2 chiavi della lista che stanno bene con questi colori e questa atmosfera, diverse dalla prima: servono a non fare tutti i contenuti uguali"], "perche_tema": "1 frase"}`, [{ cosa: 'immagine di stile scelta da Johnny', tipo: mt[1], jpeg: mt[2] }], 2400);
  if (!out?.descrizione) return null;
  const esa = (x) => (/^#[0-9a-f]{6}$/i.test(String(x || '')) ? String(x).toUpperCase() : null), pal = { chiaro: esa(out.palette?.chiaro), scuro: esa(out.palette?.scuro), accento: esa(out.palette?.accento), secondario: esa(out.palette?.secondario) };
  return { descrizione: String(out.descrizione).slice(0, 700), direttive: (out.direttive || []).map((x) => String(x).slice(0, 220)).slice(0, 8), palette: pal, tema: TEMI[out.tema] ? out.tema : null, informazioni: (() => { const I = out.informazioni || {}, t = (x) => String(x || '').replace(/[\[\]\n]/g, ' ').trim().slice(0, 260); const o = { evento: t(I.evento), date: t(I.date), orari: t(I.orari), luogo: t(I.luogo), prezzo: t(I.prezzo), contatti: t(I.contatti), altro: (Array.isArray(I.altro) ? I.altro : []).map(t).filter(Boolean).slice(0, 6) }; return o; })(),
    temi_affini: (out.temi_affini || []).filter((k) => TEMI[k] && k !== out.tema).slice(0, 3), perche_tema: String(out.perche_tema || '').slice(0, 200), usa_colori: usaColori, quando: ora() };
}
// lo STILE DI UN LAVORO viaggia dentro la richiesta come blocco di testo: lo leggono il copy, l'impaginatore e il regista
export const BLOCCO_STILE = /\[STILE DEL LAVORO[^\]]*\]/;
export function stileDelLavoro(testo) {
  const b = (String(testo || '').match(BLOCCO_STILE) || [])[0]; if (!b) return null;
  const c = (k) => (b.match(new RegExp(k + ' (#[0-9A-Fa-f]{6})')) || [])[1] || null;
  return { blocco: b, tema: (b.match(/Tema grafico: ([a-z_]+)/) || [])[1] || null, chiaro: c('chiaro'), scuro: c('scuro'), accento: c('accento'), secondario: c('secondario') };
}
export async function eseguiPiano(env, out, testo, clienteId, origine = '', riunioneId = null) {
  let cid = Number(out.cliente_id) || clienteId || null;
  const cfgSolo = await configurazione(env), soloMio = cfgSolo.SOLO_MIO !== 'no' && Number(cfgSolo.IG_CLIENTE_ID);
  if (soloMio) cid = soloMio; // l'agenzia lavora solo sul profilo di Johnny: nessun altro cliente, nessun cliente nuovo
  if (!cid && out.nuovo_cliente?.nome) {
    const r = await one(env, 'INSERT INTO clienti (nome, nicchia, creato, aggiornato) VALUES (?,?,?,?) RETURNING id', String(out.nuovo_cliente.nome).slice(0, 120), String(out.nuovo_cliente.nicchia || ''), ora(), ora());
    cid = r.id;
  }
  if (cid && !(await cliente(env, cid))) cid = null;
  // LA PROPOSTA APPROVATA (con le modifiche scritte da Johnny) è il prompt vincolante per scrittore, grafico e montatore
  if (riunioneId) {
    const Rr = await one(env, 'SELECT proposte, scelta, consigliata, modifica FROM riunioni WHERE id=?', riunioneId).catch(__att(() => null));
    const Pp = J(Rr?.proposte, [])[Rr?.scelta ?? Rr?.consigliata ?? 0];
    if (Pp) {
      const bloccoP = `PROPOSTA APPROVATA (VINCOLANTE per scrittore, grafico e montatore: si fa QUESTA, così com'è scritta, non un'altra idea): «${Pp.titolo}». Gancio: ${Pp.gancio || '-'}. ${String(Pp.sintesi || '').slice(0, 1500)}\nPassi: ${(Pp.passi || []).join(' | ').slice(0, 1500)}${Pp.stile_scelto?.come_si_applica ? '\nCome si applica lo stile: ' + String(Pp.stile_scelto.come_si_applica).slice(0, 800) : ''}${Rr.modifica ? '\nMODIFICHE SCRITTE DA JOHNNY (da rispettare alla lettera, vincono su tutto il resto): ' + String(Rr.modifica).slice(0, 2000) : ''}`;
      for (const [k, c] of [['post', 'brief'], ['reel', 'prompt'], ['avatar', 'note']]) if (out[k]?.[c] && !String(out[k][c]).includes('PROPOSTA APPROVATA')) out[k][c] = bloccoP + '\n' + out[k][c];
    }
  }
  const creati = [];
  // i contenuti li produce il comparto (post, avatar, reel): gli incarichi che li riscriverebbero come testi, calendari, piani o modelli sono doppioni e non partono.
  // Restano la scheda del cliente e ciò che riguarda gestionale, contabilità, sito e prenotazioni.
  const produce = !!(out.post?.brief || out.avatar?.argomento || out.reel?.prompt);
  const serve = (x) => !produce || ['gestionale', 'contabilita', 'web', 'booking'].includes(SQUADRA[agId(x.agente)]?.u) || /scheda/i.test(String(x.titolo || ''));
  const saltati = (out.incarichi || []).filter((x) => !serve(x));
  if (saltati.length) await log(env, null, 'capo', `✂️ ${saltati.length} incarichi doppioni non partono (il contenuto lo produce già il comparto): ${saltati.map((x) => String(x.titolo || '').slice(0, 50)).join(' · ').slice(0, 300)}`);
  for (const x of (out.incarichi || []).filter(serve).slice(0, 12)) {
    if (!DELEGABILI.includes(agId(x.agente))) continue;
    const dip = Number.isInteger(x.dopo) && creati[x.dopo] ? creati[x.dopo] : null;
    const r = await one(env, 'INSERT INTO incarichi (agente, cliente_id, titolo, brief, dipende_da, creato, aggiornato) VALUES (?,?,?,?,?,?,?) RETURNING id',
      x.agente, cid, String(x.titolo || '').slice(0, 200), String(x.brief || '') + (origine ? '\n\n' + origine : ''), dip, ora(), ora());
    creati.push(r.id);
  }
  // PROFILO DI JOHNNY: lui non gira niente, al suo posto c'è l'avatar. Un reel "da girare" senza cartella di clip diventa un reel con avatar.
  const cfgP = await configurazione(env), suo = cid && String(cid) === String(cfgP.IG_CLIENTE_ID);
  // …a meno che lo dica lui: "ho delle clip mie" + la cartella in Archivio. Allora si montano quelle.
  const haClip = HA_CLIP.test(String(testo)), dichiarata = (String(testo).match(/archivio:\s*([^\n)]+)/i) || [])[1];
  let arch = null;
  if (out.reel?.prompt && !/code=/.test(out.reel.pcloud || '') && (haClip || !suo)) arch = (dichiarata && pulisci(dichiarata.trim())) || await trovaCartella(env, String(testo)).catch(__att(() => null));
  if (suo && out.reel?.prompt && !/code=/.test(out.reel.pcloud || '') && !haClip) {
    const quanti = Number((String(out.reel.prompt).match(/(\d+)\s*reel/i) || [])[1]) || 1;
    if (!out.avatar?.argomento) out.avatar = { argomento: String(testo).replace(/\s+/g, ' ').slice(0, 280), numero: quanti, note: String(out.reel.prompt).replace(/Johnny gira[^.]*\./gi, '').slice(0, 1800) };
    out.reel = null;
    await log(env, null, 'capo', '🎭 profilo di Johnny: il reel si fa con l’avatar, non con riprese sue');
  }
  // la copertina caricata per QUESTO lavoro: il suo stile va a tutti i contenuti che nascono dalla richiesta
  if (/SENZA STORIE/.test(String(testo)) && out.post && !/SENZA STORIE/.test(String(out.post.brief || ''))) out.post.brief = String(out.post.brief || '') + '\nSENZA STORIE.';
  { const sg = (String(testo).match(/\[STILE GRAFICO: (1|2|alterna)\]/) || [])[0]; if (sg && out.post && !String(out.post.brief || '').includes(sg)) out.post.brief = String(out.post.brief || '') + '\n' + sg; } // stile 1 o 2 scelto da Johnny nella richiesta
  const stL = stileDelLavoro(testo);
  if (stL) { for (const k of [['reel', 'prompt'], ['post', 'brief'], ['avatar', 'note']]) if (out[k[0]] && !BLOCCO_STILE.test(String(out[k[0]][k[1]] || ''))) out[k[0]][k[1]] = String(out[k[0]][k[1]] || '') + '\n' + stL.blocco; }
  let nReel = 0;
  { const capo = (String(testo || '').match(/^(?:Cliente: [^\n]*?\. |Per il mio profilo: )((?:\d+ (?:post|carosell[oi]|reel)(?: \+ )?)+)/) || [])[1];
    if (capo) {
      const n = (re) => Number((capo.match(re) || [])[1]) || 0, nP = n(/(\d+) post/), nC = n(/(\d+) carosell/), nR = n(/(\d+) reel/);
      if (nP + nC > 0) {
        out.post = out.post?.brief ? out.post : { brief: String(testo || '') };
        out.post.numero = nP + nC; out.post.tipo = nP && nC ? 'misto' : nP ? 'post' : 'carosello';
        out.post.brief = `NUMERI DECISI DA JOHNNY (non si cambiano): ${nP ? nP + ' post singoli (una sola immagine ciascuno)' : ''}${nP && nC ? ' e ' : ''}${nC ? nC + ' caroselli' : ''}. ` + out.post.brief;
      } else if (out.post) { await log(env, null, 'capo', '✂️ la riunione aveva aggiunto post o caroselli che Johnny non ha chiesto: tolti'); out.post = null; }
      if (nR > 0) { nReel = nR; if (out.avatar?.argomento) out.avatar.numero = nR; else if (!suo && !out.reel?.prompt) out.reel = { prompt: String(out.post?.brief || testo || '').slice(0, 8000) }; }
      else if (out.avatar || out.reel) { await log(env, null, 'capo', '✂️ la riunione aveva aggiunto reel che Johnny non ha chiesto: tolti'); out.avatar = null; out.reel = null; }
    } }
  // il calendario chiesto da Johnny (giorni di uscita, storie per contenuto) segue ogni lavoro che nasce dalla richiesta
  const calL = (String(testo || '').match(BLOCCO_CAL) || [])[0];
  if (calL) { for (const k of [['reel', 'prompt'], ['post', 'brief'], ['avatar', 'note']]) if (out[k[0]] && !BLOCCO_CAL.test(String(out[k[0]][k[1]] || ''))) out[k[0]][k[1]] = String(out[k[0]][k[1]] || '') + '\n' + calL; }
  // lo stile dei reel scelto da Johnny ([STILE REEL: …]) segue i reel che nascono dalla richiesta
  const stR = (String(testo || '').match(/\[STILE REEL: \w+\]/) || [])[0];
  if (stR) for (const k of [['reel', 'prompt'], ['avatar', 'note']]) if (out[k[0]] && !String(out[k[0]][k[1]] || '').includes(stR)) out[k[0]][k[1]] = String(out[k[0]][k[1]] || '') + '\n' + stR;
  // LA RICHIESTA DI JOHNNY, parola per parola, in testa a ogni lavoro: è il binario. Il briefing della riunione la spiega, non la sostituisce.
  { const parole = String(testo || '').split(/\n\[|\nDATI DELL.EVENTO/)[0].replace(/^(?:Cliente: [^\n]*?\. |Per il mio profilo: )/, '').replace(/^\d+ (?:post|carosell[oi]|reel)(?: \+ \d+ (?:post|carosell[oi]|reel))* su /, '').trim().slice(0, 1500);
    if (parole) for (const k of [['reel', 'prompt'], ['post', 'brief'], ['avatar', 'note']]) if (out[k[0]] && !String(out[k[0]][k[1]] || '').includes('RICHIESTA DI JOHNNY (vincolante)')) out[k[0]][k[1]] = `RICHIESTA DI JOHNNY (vincolante: ogni contenuto deve servire QUESTA richiesta e nient'altro; il resto del briefing è solo il modo di farlo): «${parole}»\n` + String(out[k[0]][k[1]] || ''); }
  // evento del gestionale: indicato in Nuovo ([EVENTO DAL GESTIONALE: id]) o riconosciuto dalle parole della richiesta
  { const idE = (String(testo || '').match(/\[EVENTO DAL GESTIONALE: ([\w-]+)\]/) || [])[1];
    const E = idE ? (await eventiGestionale(env, { tutti: true, id: idE }).catch(__att(() => [])))[0] : !/DATI DELL.EVENTO/.test(testo || '') ? await eventoPerTesto(env, testo) : null;
    if (E) {
      const riga = rigaEvento(E), blocco = `[EVENTO DAL GESTIONALE: ${E.id}]`;
      for (const k of [['reel', 'prompt'], ['post', 'brief'], ['avatar', 'note']]) if (out[k[0]]) { let v = String(out[k[0]][k[1]] || ''); if (!v.includes('dal gestionale di Johnny')) v += '\n' + riga; if (!v.includes(blocco)) v += '\n' + blocco; out[k[0]][k[1]] = v; }
      // senza un periodo chiesto, i contenuti escono nei giorni dell'evento (da domani)
      if (!BLOCCO_CAL.test(testo || '') && E.al) { const dom = new Date(Date.now() + 86400e3 + 3600e3).toISOString().slice(0, 10), da = E.dal > dom ? E.dal : dom;
        if (E.al >= da) for (const k of [['reel', 'prompt'], ['post', 'brief'], ['avatar', 'note']]) if (out[k[0]] && !BLOCCO_CAL.test(out[k[0]][k[1]] || '')) out[k[0]][k[1]] += `\n[CALENDARIO: dal ${da} al ${E.al}]`; }
      if (!idE) await log(env, null, 'capo', `📅 la richiesta parla di «${E.titolo || E.concept}»: prendo date, luogo e prenotazioni dal gestionale`);
    } }
  // i dati dell'evento confermati da Johnny arrivano interi a chi scrive e a chi monta (non ci si affida al riassunto della riunione)
  const datiEv = (String(testo || '').match(/DATI DELL.EVENTO confermati[^\n]*/) || [])[0];
  if (datiEv) { for (const k of [['reel', 'prompt'], ['post', 'brief'], ['avatar', 'note']]) if (out[k[0]] && !String(out[k[0]][k[1]] || '').includes(datiEv.slice(0, 60))) out[k[0]][k[1]] = String(out[k[0]][k[1]] || '') + '\n' + datiEv; }
  // L'AVATAR È LA FACCIA DI JOHNNY: solo sul suo profilo. Per un cliente i reel si fanno con le sue clip o con scene AI di HeyGen.
  if (!suo && out.avatar?.argomento) {
    if (!out.reel?.prompt) out.reel = { prompt: String(out.avatar.note || out.avatar.argomento || testo).slice(0, 8000) };
    nReel = nReel || Math.max(1, Number(out.avatar.numero) || 1);
    out.avatar = null;
    await log(env, null, 'capo', '🎭 lavoro per un cliente: niente video con l’avatar di Johnny, i reel si fanno con scene generate da HeyGen');
  }
  let reel = null, piano = null;
  const quantiReel = out.reel?.prompt ? Math.max(1, Math.min(12, nReel || 1)) : 0, reelTutti = [], clipUsate = new Set(), stiliUsati = [];
  // PIÙ REEL = PIÙ IDEE: prima si pensano N reel davvero diversi (storia, gancio, scene, stile di montaggio), poi ognuno parte col suo
  // gli Shorts di YouTube scelti in riunione come ispirazione: il montatore li guarda (Iris li analizza) prima di montare
  const shortsRiunione = quantiReel && riunioneId ? ((J((await one(env, 'SELECT ricerca FROM riunioni WHERE id=?', riunioneId).catch(__att(() => null)))?.ricerca, {}) || {}).shorts || []).filter((v) => v?.url) : [];
  let concetti = [];
  if (quantiReel > 1) {
    const cfgC = await configurazione(env);
    concetti = (await S.claude(cfgC, 'Sei il direttore creativo di AGENZIA MOMENTO AI. Progetti una serie di reel Instagram per la stessa campagna: devono essere DIVERSI tra loro a colpo d\'occhio (storia, gancio, ritmo, immagini, stile di montaggio), con lo stesso obiettivo.',
      `BRIEF DELLA CAMPAGNA:\n${String(out.reel.prompt).slice(0, 7000)}\n\nProgetta ${quantiReel} reel. Ognuno con un'idea, un formato e un ritmo diversi (es. uno racconto emotivo lento, uno dinamico sul ritmo, uno con un numero o un fatto forte, uno conto alla rovescia/ultima chiamata). Stili di montaggio possibili (usa chiavi DIVERSE): ${ROTAZIONE.map((k) => k + ' = ' + GENERI[k].nome).join('; ')}.\nRispondi SOLO JSON: {"reel": [{"titolo": "...", "idea": "2 frasi: cosa racconta e perché è diverso dagli altri", "gancio": "testo dei primi 2 secondi", "storia": "4-6 battute in ordine, cosa si vede e quale testo compare", "chiusura": "ultima schermata con la chiamata all'azione", "ricerche_clip": ["5 ricerche in inglese, 1-3 parole, filmabili, DIVERSE da quelle degli altri reel"], "stile": "una chiave di stile"}]}`, { maxTokens: 5000 }).catch(__att(() => ({ reel: [] })))).reel || [];
    if (concetti.length) await log(env, null, 'capo', `💡 ${concetti.length} reel diversi: ${concetti.map((c) => `«${c.titolo}» (${GENERI[c.stile]?.nome || c.stile})`).join(' · ').slice(0, 400)}`);
  }
  for (let kR = 0; kR < quantiReel; kR++) { // tanti reel quanti ne ha chiesti Johnny, ognuno diverso
    const Cc = concetti[kR];
    const notaReel = Cc ? `\nQUESTO REEL (${kR + 1} di ${quantiReel}), DIVERSO DAGLI ALTRI: «${Cc.titolo}». Idea: ${Cc.idea}\nGancio: ${Cc.gancio}\nStoria: ${Cc.storia}\nChiusura: ${Cc.chiusura}\nClip da cercare: ${(Cc.ricerche_clip || []).join(', ')}` : '';
    const C2 = await cliente(env, cid);
    const pc = /code=/.test(out.reel.pcloud || '') ? out.reel.pcloud : null;
    // lo stile: quello chiesto, purché non sia uno degli ultimi due usati per questo cliente; altrimenti il primo della rotazione non ancora usato
    let stileR = Cc?.stile && GENERI[Cc.stile] && !stiliUsati.includes(Cc.stile) ? { genere: Cc.stile, mood: rilevaStile(out.reel.prompt)?.mood || [] } : rilevaStile(out.reel.prompt + ' ' + String(testo));
    if (quantiReel > 1 && stileR?.genere && stiliUsati.includes(stileR.genere)) stileR = { ...stileR, genere: ROTAZIONE.find((k) => !stiliUsati.includes(k)) || stileR.genere };
    if (C2 && ROTAZIONE.length) {
      const fatti = (await all(env, "SELECT stile FROM lavori WHERE prompt LIKE ? ORDER BY id DESC LIMIT 11", `Cliente: ${C2.nome}.%`).catch(__att(() => []))).map((x) => J(x.stile, null)?.genere).filter(Boolean);
      const chiestoDaJohnny = !!rilevaStile(String(testo))?.genere;
      if (!chiestoDaJohnny && (!stileR?.genere || GENERI[stileR.genere]?.settore || fatti.slice(0, 2).includes(stileR.genere))) {
        const nuovo = ROTAZIONE.find((k) => !fatti.includes(k)) || ROTAZIONE.find((k) => !fatti.slice(0, 2).includes(k)) || ROTAZIONE[0];
        stileR = { genere: nuovo, mood: stileR?.mood || [] };
        await log(env, null, 'capo', `🎨 ${C2.nome}: stile di montaggio "${GENERI[nuovo].nome}" (ruota: ultimi usati ${fatti.slice(0, 3).map((k) => GENERI[k]?.nome || k).join(', ') || 'nessuno'})`);
      }
    }
    const libere = []; // senza girato del cliente le clip (Pixabay, poi AI) le cerca la fase clip del reel: l'avvio resta veloce
    const promptR = (C2 ? `Cliente: ${C2.nome}. ` : '') + (stileR?.genere && !/Stile:/i.test(out.reel.prompt) ? `Stile: ${GENERI[stileR.genere].nome}. ` : '') + out.reel.prompt + (notaReel || (quantiReel > 1 ? `\nREEL ${kR + 1} DI ${quantiReel} della stessa campagna: gancio, storia, momento raccontato e clip diversi dagli altri ${quantiReel - 1}. Stesso obiettivo, stessa chiamata all'azione.` : '')) + (libere.length ? (libere[0]?.heygen ? '\nCLIP: sono scene generate con l\'AI (HeyGen), non girate dal cliente: montale come racconto, non presentarle come lavori o luoghi veri del cliente; i testi e la chiusura con il logo portano il messaggio.' : '\nCLIP: sono clip d\'archivio libere (Pixabay), non girate dal cliente: usale come atmosfera e b-roll, non presentarle come lavori o luoghi del cliente; i testi e la chiusura con il logo portano il messaggio.') : '');
    const r = libere.length
      ? await one(env, "INSERT INTO lavori (prompt, pcloud, link_rif, fonte, stile, creato, aggiornato) VALUES (?,?,?,'url',?,?,?) RETURNING id", promptR, JSON.stringify(libere), JSON.stringify([...new Set([...(await riferimentiCliente(env, cid)), ...(quantiReel > 1 ? [...shortsRiunione.slice(kR * 2, kR * 2 + 3), ...shortsRiunione.slice(0, 1)] : shortsRiunione.slice(0, 4)).map((v) => v.url)])]), stileR ? JSON.stringify(stileR) : null, ora(), ora())
      : await one(env, "INSERT INTO lavori (prompt, pcloud, link_rif, fonte, stile, creato, aggiornato) VALUES (?,?,?,?,?,?,?) RETURNING id", promptR, pc || arch, JSON.stringify([...new Set([...(await riferimentiCliente(env, cid)), ...(quantiReel > 1 ? [...shortsRiunione.slice(kR * 2, kR * 2 + 3), ...shortsRiunione.slice(0, 1)] : shortsRiunione.slice(0, 4)).map((v) => v.url)])]), !pc && arch ? 'archivio' : 'pcloud', stileR ? JSON.stringify(stileR) : null, ora(), ora());
    reel = reel || r.id; reelTutti.push(r.id); if (stileR?.genere) stiliUsati.push(stileR.genere);
    if (!pc && arch) await log(env, r.id, 'regia', `🗂️ clip dall'archivio: ${arch}`);
    await log(env, r.id, 'regia', quantiReel > 1 ? `🎬 reel ${kR + 1} di ${quantiReel} deciso in riunione: il Direttore creativo parte entro un minuto` : '🎬 nuovo reel deciso in riunione: il Direttore creativo parte entro un minuto');
  }
  if (out.copioni?.argomenti?.length) {
    const C2 = await cliente(env, cid);
    const dati = { cliente: C2?.nome || 'Cliente', settore: C2?.nicchia || '', argomenti: out.copioni.argomenti.slice(0, 60), numero: Math.min(60, Math.max(1, Number(out.copioni.numero) || 20)), mesi: Math.min(24, Math.max(1, Number(out.copioni.mesi) || 3)), inizio: new Date().toISOString().slice(0, 10), note: C2?.scheda ? 'SCHEDA CLIENTE:\n' + C2.scheda.slice(0, 6000) : '' };
    const r = await one(env, 'INSERT INTO piani (cliente, dati, creato, aggiornato) VALUES (?,?,?,?) RETURNING id', dati.cliente, JSON.stringify(dati), ora(), ora());
    piano = r.id;
  }
  // QUANTITÀ GRANDI (un mese di contenuti): si dividono in più lavori, così i tetti per lavoro non tagliano niente
  const parti = (tot, per) => { const n = Math.ceil(tot / per); return Array.from({ length: n }, (_, k) => Math.min(per, tot - k * per)); };
  let avatar = null; const avatarTutti = [];
  if (out.avatar?.argomento) {
    const P = parti(Math.min(31, Math.max(1, Number(out.avatar.numero) || 1)), 5);
    for (const [k, n] of P.entries()) avatarTutti.push(await nuovoPianoAvatar(env, out.avatar.argomento, n, (P.length > 1 ? `PARTE ${k + 1} DI ${P.length} di una serie: questi ${n} reel devono essere diversi da quelli delle altre parti (angoli, ganci e temi diversi). ` : '') + (out.avatar.note || '')));
    avatar = avatarTutti[0];
  }
  let post = null; const postTutti = [];
  if (out.post?.brief) {
    const nomeC = (cid ? (await cliente(env, cid))?.nome : '') || 'Cliente';
    postTutti.push(...await nuovaSeriePost(env, { ...out.post, riunione: riunioneId, cliente_id: cid || null, cliente: nomeC, pcloud: /code=/.test(out.post.pcloud || '') ? out.post.pcloud : null }));
    post = postTutti[0];
  }
  await log(env, null, 'capo', `🧭 ${creati.length} incarichi assegnati${reel ? ', 1 reel' : ''}${piano ? ', 1 piano copioni' : ''}${avatarTutti.length ? `, reel con avatar in ${avatarTutti.length} ${avatarTutti.length === 1 ? 'lavoro' : 'lavori'}` : ''}${postTutti.length ? `, post e caroselli in ${postTutti.length} ${postTutti.length === 1 ? 'lavoro' : 'lavori'}` : ''}: ${String(testo).slice(0, 80)}`);
  return { cliente_id: cid, incarichi: creati, reel, reel_tutti: reelTutti, piano, avatar, post, avatar_tutti: avatarTutti, post_tutti: postTutti };
}

// ------------------------------------------------------------------ API
export async function apiAgenzia(req, env, p, m, json) {
  const corpo = () => req.json().catch(__att(() => ({})));
  if (p === '/api/azienda' && m === 'GET') {
    const adesso = ora();
    const [attivi, recenti, approvare, conti, clienti, reelAttivi, pianiAttivi, profilo, postl] = await Promise.all([
      all(env, "SELECT id, agente, titolo, stato, blocco_fino FROM incarichi WHERE stato IN ('in_coda','in_corso') ORDER BY id"),
      all(env, "SELECT i.id, i.agente, i.titolo, i.stato, i.aggiornato, k.nome AS cliente FROM incarichi i LEFT JOIN clienti k ON k.id=i.cliente_id ORDER BY i.id DESC LIMIT 25"),
      one(env, "SELECT COUNT(*) AS n FROM contenuti WHERE stato='da_approvare'"),
      all(env, "SELECT agente, COUNT(*) AS n FROM incarichi WHERE creato > ? GROUP BY agente", new Date(Date.now() - 30 * 864e5).toISOString()),
      one(env, 'SELECT COUNT(*) AS n FROM clienti'),
      all(env, "SELECT id, fase, blocco_fino, COALESCE(json_extract(scheda, '$.titolo_lavoro'), substr(prompt, 1, 70)) AS titolo, json_extract(montaggio, '$.stato') AS mstato FROM lavori WHERE stato='in_corso'"),
      all(env, "SELECT id, fase, cliente FROM piani WHERE stato='in_corso'").catch(__att(() => [])),
      all(env, "SELECT id, fase, argomento, blocco_fino FROM avatar_piani WHERE stato='in_corso'").catch(__att(() => [])),
      all(env, "SELECT id, fase, cliente, blocco_fino FROM post_lavori WHERE stato='in_corso'").catch(__att(() => [])),
    ]);
    const feed = await all(env, 'SELECT agente, messaggio, livello, quando, lavoro_id FROM registro ORDER BY id DESC LIMIT 40');
    // tutto quello che aspetta Johnny (sezione Approvazioni unica)
    const n = async (sql) => (await one(env, sql).catch(__att(() => null)))?.n || 0;
    approvare.n += await n("SELECT COUNT(*) AS n FROM lavori WHERE stato='pronto' AND approvato IS NULL AND COALESCE(json_extract(montaggio,'$.stato'),'') != 'senza_girato'") + await n("SELECT COUNT(*) AS n FROM avatar_piani WHERE stato='da_approvare'") +
      await n("SELECT COUNT(*) AS n FROM post_lavori p WHERE p.stato IN ('da_approvare','attende_canva') OR (p.stato IN ('fatto','da_vedere') AND EXISTS (SELECT 1 FROM json_each(p.contenuti, '$.post') WHERE json_extract(value, '$.stato')='approvato' AND json_extract(value, '$.finale') IS NULL))") + await n("SELECT COUNT(*) AS n FROM piani WHERE stato='pronto' AND approvato IS NULL") +
      await n("SELECT COUNT(*) AS n FROM riunioni WHERE stato='proposte'") + await n("SELECT COUNT(*) AS n FROM incarichi WHERE stato IN ('fatto','da_approvare') AND visto IS NULL AND esito LIKE '%documento%'");
    return json({ adesso, uffici: UFFICI, squadra: SQUADRA, attivi, recenti, da_approvare: approvare.n, conti, clienti: clienti.n, reel: reelAttivi, piani: pianiAttivi, profilo, postl, feed, gestionale: !!env.GEST });
  }
  const ch = p.match(/^\/api\/chat\/(capo|gestionale|contabile)$/);
  if (ch && m === 'GET') return json((await all(env, 'SELECT ruolo, testo, quando FROM chat WHERE canale=? ORDER BY id DESC LIMIT 40', ch[1])).reverse());
  if (ch && m === 'POST' && ch[1] !== 'capo') {
    const d = await corpo();
    if (!String(d.testo || '').trim()) return json({ errore: 'scrivi il messaggio' }, 400);
    return json(await chatGestionale(env, ch[1], String(d.testo).trim().slice(0, 4000)));
  }
  if (ch && m === 'DELETE') { await run(env, 'DELETE FROM chat WHERE canale=?', ch[1]); return json({ ok: true }); }

  // incarichi
  if (p === '/api/incarichi' && m === 'GET') {
    const u = new URL(req.url);
    const ag = u.searchParams.get('agente'), uf = u.searchParams.get('ufficio');
    const ids = ag ? [agId(ag)] : uf ? Object.keys(SQUADRA).filter((k) => SQUADRA[k].u === uf) : null;
    const r = await all(env, `SELECT i.id, i.agente, i.titolo, i.stato, i.errore, i.creato, i.aggiornato, i.padre_id, k.nome AS cliente FROM incarichi i LEFT JOIN clienti k ON k.id=i.cliente_id
      ${ids ? `WHERE i.agente IN (${ids.map(() => '?').join(',')})` : ''} ORDER BY i.id DESC LIMIT 80`, ...(ids || []));
    return json(r);
  }
  if (p === '/api/incarichi' && m === 'POST') {
    const d = await corpo();
    if (!DELEGABILI.includes(agId(d.agente))) return json({ errore: 'scegli un agente' }, 400);
    if (String(d.titolo || '').trim().length < 3) return json({ errore: 'scrivi cosa deve fare' }, 400);
    const r = await one(env, 'INSERT INTO incarichi (agente, cliente_id, titolo, brief, creato, aggiornato) VALUES (?,?,?,?,?,?) RETURNING id',
      d.agente, Number(d.cliente_id) || null, String(d.titolo).trim().slice(0, 200), String(d.brief || '').slice(0, 8000), ora(), ora());
    await log(env, null, d.agente, `📥 nuovo incarico #${r.id}: ${String(d.titolo).slice(0, 100)}`);
    return json({ id: r.id });
  }
  // documenti scritti dagli agenti (schede cliente, strategie, report…) che Johnny non ha ancora letto: vanno in Approvazioni
  if (p === '/api/approvazioni/documenti' && m === 'GET') {
    const L = await all(env, "SELECT i.id, i.agente, i.titolo, i.esito, i.aggiornato, k.nome AS cliente FROM incarichi i LEFT JOIN clienti k ON k.id=i.cliente_id WHERE i.stato IN ('fatto','da_approvare') AND i.visto IS NULL AND i.esito IS NOT NULL ORDER BY i.id DESC LIMIT 30");
    return json(L.map((x) => { const e = J(x.esito, {}); return { id: x.id, agente: x.agente, titolo: x.titolo, cliente: x.cliente, aggiornato: x.aggiornato, sintesi: String(e.sintesi || '').slice(0, 600), documento: String(e.documento || '').slice(0, 6000) }; }).filter((x) => x.documento || x.sintesi));
  }
  const vv = p.match(/^\/api\/incarichi\/(\d+)\/visto$/);
  if (vv && m === 'POST') { await run(env, 'UPDATE incarichi SET visto=? WHERE id=?', ora(), vv[1]); return json({ ok: true }); }
  const ii = p.match(/^\/api\/incarichi\/(\d+)(?:\/(riprova|rifai))?$/);
  if (ii && m === 'GET' && !ii[2]) {
    const I = await one(env, 'SELECT i.*, k.nome AS cliente FROM incarichi i LEFT JOIN clienti k ON k.id=i.cliente_id WHERE i.id=?', ii[1]);
    if (!I) return json({ errore: 'non trovato' }, 404);
    const [figli, contenuti] = await Promise.all([
      all(env, 'SELECT id, agente, titolo, stato FROM incarichi WHERE padre_id=? OR dipende_da=? ORDER BY id', I.id, I.id),
      all(env, 'SELECT * FROM contenuti WHERE incarico_id=? ORDER BY data, ora, id', I.id),
    ]);
    return json({ ...I, esito: J(I.esito), figli, contenuti });
  }
  if (ii && m === 'POST' && ii[2]) {
    const d = await corpo();
    if (ii[2] === 'rifai') {
      const I = await one(env, 'SELECT * FROM incarichi WHERE id=?', ii[1]);
      const r = await one(env, 'INSERT INTO incarichi (agente, cliente_id, titolo, brief, padre_id, profondita, creato, aggiornato) VALUES (?,?,?,?,?,?,?,?) RETURNING id',
        I.agente, I.cliente_id, I.titolo + ' (rifatto)', `${I.brief || ''}\n\nCORREZIONI DI JOHNNY sul lavoro precedente (incarico #${I.id}): ${String(d.nota || '').slice(0, 2000)}`, I.id, MAX_PROFONDITA, ora(), ora());
      return json({ id: r.id });
    }
    await run(env, "UPDATE incarichi SET stato='in_coda', errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?", ora(), ii[1]);
    return json({ ok: true });
  }
  if (ii && m === 'DELETE') { await run(env, 'DELETE FROM incarichi WHERE id=?', ii[1]); await run(env, "DELETE FROM contenuti WHERE incarico_id=? AND stato='da_approvare'", ii[1]); return json({ ok: true }); }

  // contenuti: approvazioni e calendario
  if (p === '/api/contenuti' && m === 'GET') {
    const r = await all(env, `SELECT c.*, k.nome AS cliente FROM contenuti c LEFT JOIN clienti k ON k.id=c.cliente_id
      WHERE c.stato != 'scartato' ORDER BY CASE c.stato WHEN 'da_pubblicare' THEN 0 WHEN 'da_approvare' THEN 1 ELSE 2 END, COALESCE(c.data,'9999'), c.ora, c.id LIMIT 300`);
    return json(r);
  }
  // Johnny svuota il calendario: via tutto quello che è approvato e non ancora pubblicato (i pubblicati restano come storico)
  if (p === '/api/contenuti/programmati' && m === 'DELETE') {
    const r = await run(env, "DELETE FROM contenuti WHERE stato IN ('programmato','approvato','da_pubblicare')");
    await log(env, null, 'capo', `🗑 calendario svuotato da Johnny: ${r.meta?.changes ?? 0} contenuti programmati cancellati`);
    return json({ ok: true, cancellati: r.meta?.changes ?? 0 });
  }
  const cc = p.match(/^\/api\/contenuti\/(\d+)$/);
  if (cc && m === 'DELETE') { await run(env, 'DELETE FROM contenuti WHERE id=?', cc[1]); return json({ ok: true }); }
  if (cc && m === 'POST') {
    const d = await corpo();
    const c = await one(env, 'SELECT c.*, k.gest_id AS cliente_gest FROM contenuti c LEFT JOIN clienti k ON k.id=c.cliente_id WHERE c.id=?', cc[1]);
    if (!c) return json({ errore: 'non trovato' }, 404);
    const campi = {};
    for (const k of ['testo', 'titolo', 'visual', 'data', 'ora', 'nota']) if (d[k] !== undefined) campi[k] = d[k] || null;
    if (d.azione === 'approva') campi.stato = (campi.data ?? c.data) ? 'programmato' : 'approvato';
    if (d.azione === 'scarta') campi.stato = 'scartato';
    if (d.azione === 'pubblicato') campi.stato = 'pubblicato';
    if (Object.keys(campi).length) await run(env, `UPDATE contenuti SET ${Object.keys(campi).map((k) => k + '=?').join(', ')}, aggiornato=? WHERE id=?`, ...Object.values(campi), ora(), c.id);
    // approvato → finisce anche nel calendario del gestionale (sezione riprese), così lo vedono i soci
    if (d.azione === 'approva' && env.GEST && c.cliente_gest) {
      try {
        const rec = { titolo: campi.titolo || c.titolo || c.tipo, cliente: c.cliente_gest, tipo: c.tipo === 'reel' ? 'Reel' : c.tipo === 'storia' ? 'Stories' : 'Foto', stato: 'Pianificato', consegna: campi.data ?? c.data ?? '', note: `${c.piattaforma} ${campi.ora ?? c.ora ?? ''}\n\n${campi.testo ?? c.testo ?? ''}`.slice(0, 3000), shotlist: String(campi.visual ?? c.visual ?? '').slice(0, 2000) };
        if (c.gest_id) await strumento(env, 'Rita', 'modifica', { sezione: 'riprese', id: c.gest_id, campi: rec });
        else { const r = await strumento(env, 'Rita', 'crea', { sezione: 'riprese', campi: rec }); if (r.id) await run(env, 'UPDATE contenuti SET gest_id=? WHERE id=?', r.id, c.id); }
      } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt;}
    }
    if (d.azione === 'pubblicato' && env.GEST && c.gest_id) { try { await strumento(env, 'Rita', 'modifica', { sezione: 'riprese', id: c.gest_id, campi: { stato: 'Pubblicato' } }); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt;} }
    // incarico: quando non resta niente da approvare, è fatto
    if (c.incarico_id) {
      const resta = await one(env, "SELECT COUNT(*) AS n FROM contenuti WHERE incarico_id=? AND stato='da_approvare'", c.incarico_id);
      if (!resta.n) await run(env, "UPDATE incarichi SET stato='fatto', aggiornato=? WHERE id=? AND stato='da_approvare'", ora(), c.incarico_id);
    }
    return json({ ok: true });
  }

  // clienti
  if (p === '/api/clienti' && m === 'GET') { await schemaChiara(env); }
  if (p === '/api/clienti' && m === 'GET') return json(await all(env, "SELECT id, nome, nicchia, gest_id, dati_fissi, (scheda IS NOT NULL) AS ha_scheda, (json_extract(domande, '$.stato') IN ('da_fare','pronte')) AS ha_domande, aggiornato FROM clienti ORDER BY nome"));
  if (p === '/api/clienti' && m === 'POST') {
    const d = await corpo();
    if ((await configurazione(env)).SOLO_MIO !== 'no') return json({ errore: "L'agenzia ora lavora solo sul tuo profilo Instagram: i clienti restano nel gestionale" }, 403);
    const nome = String(d.nome || '').trim();
    if (!nome) return json({ errore: 'scrivi il nome' }, 400);
    let gest = d.gest_id || null;
    if (!gest && d.crea_nel_gestionale && env.GEST) { const r = await strumento(env, 'Bianca', 'crea', { sezione: 'clienti', campi: { nome, servizi: 'Social management', stato: 'Attivo', note: d.nicchia || '' } }); gest = r.id || null; }
    const r = await one(env, 'INSERT INTO clienti (nome, nicchia, gest_id, note, creato, aggiornato) VALUES (?,?,?,?,?,?) RETURNING id', nome, String(d.nicchia || ''), gest, String(d.note || ''), ora(), ora());
    if (d.info && d.scheda_pronta) await run(env, 'UPDATE clienti SET scheda=? WHERE id=?', String(d.info).slice(0, 20000), r.id); // Johnny ha già la scheda scritta: si salva così com'è
    else if (d.info && !d.senza_domande) { await schemaChiara(env); await run(env, 'UPDATE clienti SET domande=? WHERE id=?', JSON.stringify({ stato: 'da_fare', info: String(d.info).slice(0, 8000) }), r.id); } // prima Bianca fa le sue domande
    else if (d.info) {
      await run(env, 'INSERT INTO incarichi (agente, cliente_id, titolo, brief, creato, aggiornato) VALUES (?,?,?,?,?,?)', 'brand', r.id, 'Scheda cliente: ' + nome,
        'Scrivi la scheda cliente completa con queste informazioni di Johnny:\n' + String(d.info).slice(0, 8000), ora(), ora());
    }
    return json({ id: r.id });
  }
  if (p === '/api/gestionale/eventi' && m === 'GET') return json(await eventiGestionale(env));
  if (p === '/api/gestionale/clienti' && m === 'GET') {
    if (!env.GEST) return json([]);
    const r = (await env.GEST.prepare("SELECT id, data FROM records WHERE store='clienti' ORDER BY updated DESC").all()).results;
    return json(r.map((x) => { const d = J(x.data, {}); return { id: x.id, nome: d.nome, servizi: d.servizi, stato: d.stato }; }));
  }
  // BIANCA FA LE DOMANDE prima di scrivere la scheda: solo quello che manca davvero, poi scrive con le risposte di Johnny
  // IMMAGINE DI STILE: Johnny carica un'immagine d'esempio (anche fatta altrove) e da lì nascono le direttive grafiche dei post del cliente.
  // L'immagine la guarda Claude una volta sola; restano salvate le regole (e una copia dell'immagine, per rivederla nella scheda).
  // LA COPERTINA DI UN LAVORO. La lettura dura una quindicina di secondi: per non tenere appeso il telefono (dove una richiesta lunga
  // cade facilmente) si risponde subito con un numero, il lavoro continua da solo e la pagina chiede ogni due secondi se è pronto.
  const kq = p.match(/^\/api\/stile-immagine\/([a-f0-9-]{36})$/);
  if (kq && m === 'GET') return json((await env.VIDEO.get('stile-lavoro-' + kq[1], 'json')) || { stato: 'errore', errore: 'lettura non trovata: ricarica la copertina' });
  if (p === '/api/stile-immagine' && m === 'POST') {
    const d = await req.json().catch(__att(() => ({}))), mt = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(d.immagine || ''));
    if (!mt) return json({ errore: 'carica un\'immagine JPG, PNG o WEBP' }, 400);
    if (mt[2].length > 6e6) return json({ errore: 'immagine troppo pesante: massimo 4 MB' }, 400);
    const idq = crypto.randomUUID(), chiaveq = 'stile-lavoro-' + idq;
    // l'immagine resta al lavoro (privata, 120 giorni): fa da fondo sfocato alle grafiche e permette di rifarle
    await env.VIDEO.put('copertina-' + idq, Uint8Array.from(atob(mt[2]), (c) => c.charCodeAt(0)), { expirationTtl: 120 * 86400, metadata: { tipo: mt[1] } });
    const scrivi = (o) => env.VIDEO.put(chiaveq, JSON.stringify(o), { expirationTtl: 3600 });
    const lavoro = async () => {
      try {
        const stile = await leggiStileImmagine(env, mt, null, true); if (!stile) return scrivi({ stato: 'errore', errore: 'non sono riuscita a leggere l\'immagine: riprova' });
        const P = stile.palette, blocco = `[STILE DEL LAVORO, dalla copertina caricata da Johnny: ${stile.descrizione.replace(/[\[\]\n]/g, ' ')} Direttive: ${stile.direttive.join('; ').replace(/[\[\]\n]/g, ' ')}.${(() => { const I = stile.informazioni || {}, v = [['Evento', I.evento], ['Date', I.date], ['Orari', I.orari], ['Luogo', I.luogo], ['Prezzo', I.prezzo], ['Contatti', I.contatti], ['Altro', (I.altro || []).join(' / ')]].filter((x) => x[1]); return v.length ? ' INFORMAZIONI SCRITTE SULLA COPERTINA (sono i dati veri: usali così come sono): ' + v.map((x) => x[0] + ': ' + x[1]).join(' | ') + '.' : ''; })()} Copertina: ${idq}.${stile.tema ? ' Tema grafico: ' + stile.tema + '.' : ''}${stile.temi_affini?.length ? ' Temi affini: ' + stile.temi_affini.join(', ') + '.' : ''} Colori:${P.chiaro ? ' chiaro ' + P.chiaro : ''}${P.scuro ? ' scuro ' + P.scuro : ''}${P.accento ? ' accento ' + P.accento : ''}${P.secondario ? ' secondario ' + P.secondario : ''}]`;
        await log(env, null, 'smm', `🖼 copertina di un lavoro letta: ${stile.descrizione.slice(0, 110)}`);
        return scrivi({ stato: 'fatto', stile, blocco });
      } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; return scrivi({ stato: 'errore', errore: String(e.message || e).slice(0, 200) }); }
    };
    await scrivi({ stato: 'in_corso' });
    const ctx = CTX.get(req);
    if (ctx) { ctx.waitUntil(lavoro()); return json({ ok: true, id: idq }); }
    await lavoro(); return json({ ok: true, id: idq, ...((await env.VIDEO.get(chiaveq, 'json')) || {}) });
  }
  const kf = p.match(/^\/api\/clienti\/(\d+|mio)\/dati-fissi$/);
  if (kf && m === 'POST') { // i dati che valgono per ogni evento del cliente (luogo, come si prenota)
    await schemaChiara(env);
    const idc = kf[1] === 'mio' ? Number((await configurazione(env)).IG_CLIENTE_ID) : Number(kf[1]), d = await req.json().catch(__att(() => ({})));
    const C = idc ? await one(env, 'SELECT id, dati_fissi FROM clienti WHERE id=?', idc) : null; if (!C) return json({ errore: 'cliente non trovato' }, 404);
    const t = (x) => String(x || '').replace(/[\[\]|\n]/g, ' ').trim().slice(0, 260), F = { ...(J(C.dati_fissi, {}) || {}) };
    for (const k of ['luogo', 'prenota']) if (t(d[k])) F[k] = t(d[k]);
    await run(env, 'UPDATE clienti SET dati_fissi=? WHERE id=?', JSON.stringify(F), C.id);
    return json({ ok: true, dati_fissi: F });
  }
  const ki = p.match(/^\/api\/clienti\/(\d+)\/stile-immagine$/);
  if (ki) {
    await schemaChiara(env);
    const idc = Number(ki[1]), chiave = 'stile-cliente-' + idc, C = await one(env, 'SELECT id, nome, nicchia FROM clienti WHERE id=?', idc);
    if (!C) return json({ errore: 'cliente non trovato' }, 404);
    if (m === 'GET') { const b = await env.VIDEO.get(chiave, 'arrayBuffer'); return b ? new Response(b, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=60' } }) : json({ errore: 'nessuna immagine' }, 404); }
    if (m === 'DELETE') { await env.VIDEO.delete(chiave); await run(env, 'UPDATE clienti SET stile_post=NULL, aggiornato=? WHERE id=?', ora(), idc); await log(env, null, 'smm', `🖼 ${C.nome}: immagine di stile tolta, i post tornano allo stile dell'agenzia`); return json({ ok: true }); }
    if (m === 'POST') {
      const d = await req.json().catch(__att(() => ({}))), mt = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(d.immagine || ''));
      if (!mt) return json({ errore: 'carica un\'immagine JPG, PNG o WEBP' }, 400);
      if (mt[2].length > 6e6) return json({ errore: 'immagine troppo pesante: massimo 4 MB' }, 400);
      const stile = await leggiStileImmagine(env, mt, C, !!d.usa_colori); if (!stile) return json({ errore: 'non sono riuscita a leggere l\'immagine: riprova' }, 500);
      const pal = stile.palette;
      const bin = Uint8Array.from(atob(mt[2]), (c) => c.charCodeAt(0)); await env.VIDEO.put(chiave, bin);
      await run(env, 'UPDATE clienti SET stile_post=?, aggiornato=? WHERE id=?', JSON.stringify(stile), ora(), idc);
      if (d.usa_colori && pal.accento) await run(env, 'UPDATE clienti SET colori=? WHERE id=?', JSON.stringify({ chiaro: pal.chiaro, scuro: pal.scuro, accento: pal.accento, secondario: pal.secondario, fissati: 'johnny' }), idc);
      await log(env, null, 'smm', `🖼 ${C.nome}: nuova immagine di stile per i post${stile.tema ? ' (tema grafico: ' + stile.tema + ')' : ''}${d.usa_colori && pal.accento ? ', colori presi dall\'immagine' : ', colori del cliente invariati'}`);
      return json({ ok: true, stile });
    }
  }
  const kd = p.match(/^\/api\/clienti\/(\d+)\/(domande|risposte)$/);
  if (kd && m === 'POST') {
    await schemaChiara(env);
    const C = await cliente(env, kd[1]); if (!C) return json({ errore: 'non trovato' }, 404);
    const D = J(C.domande, null) || { stato: 'da_fare', info: '' };
    const d = await corpo().catch(__att(() => ({})));
    if (kd[2] === 'domande') {
      if (d.info) D.info = String(d.info).slice(0, 8000);
      if (D.stato === 'pronte' && !d.rifai) return json(D);
      const cfg = chi(await configurazione(env), { area: 'agenzia', agente: 'brand', cliente_id: C.id });
      const out = await S.claude({ ...cfg, CLAUDE_MODEL: cfg.CLAUDE_MODEL_LIGHT || cfg.CLAUDE_MODEL }, 'Sei Bianca, brand manager di AGENZIA MOMENTO AI. Prima di scrivere la scheda di un cliente fai al titolare SOLO le domande che servono davvero. Italiano semplice, niente gergo.',
        `CLIENTE: ${C.nome}\nNICCHIA: ${C.nicchia || 'non detta'}${C.scheda ? '\nSCHEDA ATTUALE:\n' + String(C.scheda).slice(0, 4000) : ''}\nCOSA HA GIÀ DETTO JOHNNY:\n${D.info || '(niente)'}\n
La scheda serve a chi scrive post, caroselli e reel: cosa vende e a che prezzi, chi sono i clienti, cosa lo distingue, tono di voce, cosa NON dire, obiettivo dei social, colori e font di marca, profili social e sito, orari e contatti, promozioni o date importanti.
Fai da 4 a 7 domande, SOLO su ciò che manca o è vago in quello che Johnny ha già detto (non richiedere cose già scritte). Ogni domanda breve e precisa, con un esempio di risposta.
Rispondi SOLO JSON: {"domande": [{"id": 1, "domanda": "...", "esempio": "..."}]}`, { maxTokens: 900 });
      D.domande = (out?.domande || []).slice(0, 7).map((x, i) => ({ id: i + 1, domanda: String(x.domanda || '').slice(0, 300), esempio: String(x.esempio || '').slice(0, 200) })).filter((x) => x.domanda);
      D.stato = 'pronte';
      await run(env, 'UPDATE clienti SET domande=? WHERE id=?', JSON.stringify(D), C.id);
      return json(D);
    }
    const R = d.risposte || {};
    const qa = (D.domande || []).map((x) => String(R[x.id] || '').trim() ? `D: ${x.domanda}\nR: ${String(R[x.id]).trim().slice(0, 1500)}` : null).filter(Boolean);
    const info = [D.info, d.extra ? String(d.extra).slice(0, 4000) : ''].filter(Boolean).join('\n');
    if (!info && !qa.length) return json({ errore: 'rispondi almeno a una domanda o scrivi qualcosa sul cliente' }, 400);
    const r = await one(env, 'INSERT INTO incarichi (agente, cliente_id, titolo, brief, creato, aggiornato) VALUES (?,?,?,?,?,?) RETURNING id', 'brand', C.id, 'Scheda cliente: ' + C.nome,
      (C.scheda ? 'Aggiorna la scheda esistente (qui sotto) con le nuove informazioni.\nSCHEDA ATTUALE:\n' + C.scheda + '\n\n' : 'Scrivi la scheda cliente completa.\n') + 'INFORMAZIONI DI JOHNNY:\n' + info +
      (qa.length ? '\n\nRISPOSTE DI JOHNNY ALLE TUE DOMANDE (sono la fonte più affidabile):\n' + qa.join('\n\n') : '') + '\n\nNon inventare nulla: quello che non sai scrivilo in fondo sotto "Da chiedere".', ora(), ora());
    await run(env, 'UPDATE clienti SET domande=? WHERE id=?', JSON.stringify({ ...D, stato: 'fatto', risposte: R }), C.id);
    return json({ id: r.id });
  }
  // gli account Instagram che il token dell'agenzia può usare (per collegare Momento Produzione o un cliente)
  if (p === '/api/instagram/conti' && m === 'GET') {
    try { return json(await instagram(env, 'GET', '/conti')); } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; return json({ errore: String(e.message || e) }, 502); }
  }
  const kc = p.match(/^\/api\/clienti\/(\d+)(?:\/(scheda))?$/);
  if (kc && m === 'GET') {
    const C = await cliente(env, kc[1]);
    if (!C) return json({ errore: 'non trovato' }, 404);
    const inc = await all(env, 'SELECT id, agente, titolo, stato, aggiornato FROM incarichi WHERE cliente_id=? ORDER BY id DESC LIMIT 40', C.id);
    const con = await all(env, "SELECT id, tipo, piattaforma, data, ora, titolo, stato FROM contenuti WHERE cliente_id=? AND stato!='scartato' ORDER BY COALESCE(data,'9999') DESC LIMIT 60", C.id);
    return json({ ...C, incarichi: inc, contenuti: con, colori: leggiColori(C.colori), palette_archivio: Object.entries(PALETTE).map(([k, v]) => ({ k, mood: v[4], c: daArchivio(k) })) });
  }
  if (kc && m === 'PUT') {
    const d = await corpo();
    if (d.ig !== undefined) { // {ig_user_id} per collegare un account Instagram al cliente, null per scollegarlo
      await schemaChiara(env);
      if (d.ig) {
        const K = (await instagram(env, 'GET', '/conti')).conti || [];
        const k = K.find((x) => x.ig_user_id && x.ig_user_id === String(d.ig.ig_user_id));
        if (!k) return json({ errore: 'questo account non è tra quelli che l\u2019agenzia può usare' }, 400);
        await run(env, 'UPDATE clienti SET ig_user_id=?, ig_username=?, aggiornato=? WHERE id=?', k.ig_user_id, k.username || '', ora(), kc[1]);
      } else await run(env, 'UPDATE clienti SET ig_user_id=NULL, ig_username=NULL, aggiornato=? WHERE id=?', ora(), kc[1]);
    }
    if (d.colori !== undefined) { // {palette:'nome'} dall'archivio, {chiaro,scuro,accento} di marca, o null per farli riscegliere
      await schemaChiara(env);
      const k = d.colori && (d.colori.accento ? { chiaro: d.colori.chiaro, scuro: d.colori.scuro, accento: d.colori.accento, fissati: 'johnny' } : PALETTE[d.colori.palette] ? { palette: d.colori.palette, fissati: 'johnny' } : null);
      if (d.colori && !leggiColori(k)) return json({ errore: 'colori non validi: servono codici tipo #0E9F9A' }, 400);
      await run(env, 'UPDATE clienti SET colori=?, aggiornato=? WHERE id=?', k ? JSON.stringify(k) : null, ora(), kc[1]);
    }
    await run(env, 'UPDATE clienti SET nome=COALESCE(?,nome), nicchia=COALESCE(?,nicchia), scheda=COALESCE(?,scheda), note=COALESCE(?,note), gest_id=COALESCE(?,gest_id), aggiornato=? WHERE id=?',
      d.nome ?? null, d.nicchia ?? null, d.scheda ?? null, d.note ?? null, d.gest_id ?? null, ora(), kc[1]);
    return json({ ok: true });
  }
  if (kc && kc[2] === 'scheda' && m === 'POST') {
    const d = await corpo();
    const C = await cliente(env, kc[1]);
    const r = await one(env, 'INSERT INTO incarichi (agente, cliente_id, titolo, brief, creato, aggiornato) VALUES (?,?,?,?,?,?) RETURNING id', 'brand', C.id, 'Scheda cliente: ' + C.nome,
      (C.scheda ? 'Aggiorna la scheda esistente (qui sotto) con le nuove informazioni.\nSCHEDA ATTUALE:\n' + C.scheda + '\n\n' : '') + 'INFORMAZIONI DI JOHNNY:\n' + String(d.info || '').slice(0, 8000), ora(), ora());
    return json({ id: r.id });
  }
  const kl = p.match(/^\/api\/clienti\/(\d+)\/linea$/);
  if (kl && m === 'POST') {
    await schemaChiara(env);
    const C = await cliente(env, kl[1]); if (!C) return json({ errore: 'non trovato' }, 404);
    const { configurazione } = await import('./db.js');
    const { chi } = await import('./consumi.js');
    const cfg = chi(await configurazione(env), { area: 'agenzia', agente: 'smm', cliente_id: C.id });
    return json({ linea: await lineaCliente(env, cfg, C, true) });
  }
  if (kc && m === 'DELETE') { await run(env, 'DELETE FROM clienti WHERE id=?', kc[1]); return json({ ok: true }); }
  return null;
}

// EVENTI DAL GESTIONALE (solo lettura). Johnny gli eventi li segna nel gestionale: titolo, date, luogo, e lì registra le prenotazioni (turni).
// L'agenzia li legge da lì: niente da riscrivere a mano. Nomi e telefoni di chi ha prenotato NON escono mai dal gestionale.
const MESI_IT = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const dataIT = (d) => { const m = String(d || '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? `${Number(m[3])} ${MESI_IT[Number(m[2]) - 1]}` : ''; };
export async function eventiGestionale(env, { tutti = false, id = null } = {}) {
  if (!env.GEST) return [];
  const R = (await env.GEST.prepare("SELECT id, data FROM records WHERE store='eventi'" + (id ? ' AND id=?' : '')).bind(...(id ? [id] : [])).all().catch(__att(() => ({ results: [] })))).results;
  const T = (await env.GEST.prepare("SELECT data FROM records WHERE store='turni'").all().catch(__att(() => ({ results: [] })))).results.map((x) => J(x.data, {}));
  const oggi = new Date(Date.now() + 3600e3).toISOString().slice(0, 10);
  return R.map((x) => {
    const d = J(x.data, {}), dal = d.data || '', al = d.al || d.data || '';
    const tu = T.filter((t) => t.evento === x.id && !/annull|cancell/i.test(t.stato || ''));
    const giorni = {}; for (const t of tu) if (t.data) giorni[t.data] = (giorni[t.data] || 0) + 1;
    return { id: x.id, titolo: d.titolo || '', tipo: d.tipo || '', concept: d.concept || '', dal, al, ora: d.ora || '', ora_fine: d.oraFine || '', luogo: d.location || '', stato: d.stato || '',
      prenotazioni: tu.length, persone: tu.reduce((s, t) => s + (Number(t.persone) || 0), 0), giorni_prenotati: Object.entries(giorni).sort().map(([g, n]) => ({ g, n })) };
  }).filter((e) => tutti || (e.al >= oggi && !/annull|cancell/i.test(e.stato))).sort((a, b) => String(a.dal).localeCompare(String(b.dal)));
}
// la riga che arriva a chi scrive: solo dati pubblicabili (niente budget, niente nomi)
export function rigaEvento(E) {
  const v = [['Evento', [E.titolo, E.concept].filter(Boolean).join(' / ')], ['Tipo', E.tipo], ['Date', E.dal && E.al && E.al !== E.dal ? `dal ${dataIT(E.dal)} al ${dataIT(E.al)}` : dataIT(E.dal)],
    ['Orari', E.ora ? E.ora + (E.ora_fine ? ' - ' + E.ora_fine : '') : ''], ['Luogo', E.luogo]].filter((x) => x[1]);
  return `DATI DELL’EVENTO dal gestionale di Johnny (sono veri: usali così come sono; correggi solo evidenti errori di battitura nei nomi, es. "Christams" → "Christmas"; quello che qui manca non va nominato né inventato): ${v.map((x) => x[0] + ': ' + String(x[1]).replace(/[\[\]|\n]/g, ' ')).join(' | ')}.`
    + (E.prenotazioni ? ` Prenotazioni già registrate: ${E.prenotazioni}${E.persone ? ' (' + E.persone + ' persone)' : ''}: è vero, si può dire che c'è già chi ha prenotato, mai i nomi.` : '');
}
// richiesta senza evento indicato: si cerca nel gestionale un evento futuro con le stesse parole (shooting, natale, titolo…)
export async function eventoPerTesto(env, testo) {
  const E = await eventiGestionale(env).catch(__att(() => [])); if (!E.length) return null;
  const t = String(testo || '').toLowerCase().replace(/\[[^\]]*\]/g, ' ');
  // parole dello stesso concetto (natale, christmas, xmas…) contano una volta sola: per riconoscere l'evento servono DUE concetti diversi (es. shooting + natale)
  const fam = (w) => /^(natal|chris|xmas)/.test(w) ? 'natale' : w.slice(0, 5);
  const pesa = (e) => { const f = new Set(); for (const w of `${e.titolo} ${e.concept} ${e.tipo}`.toLowerCase().match(/[a-zàèéìòù]{4,}/g) || []) {
      const k = fam(w); if (k === 'natale' ? /natal|christmas|xmas/.test(t) : t.includes(w.slice(0, 5))) f.add(k); } return f.size; };
  const best = E.map((e) => ({ e, n: pesa(e) })).sort((a, b) => b.n - a.n)[0];
  return best && best.n >= 2 ? best.e : null;
}

// CLIP LIBERE DA PIXABAY: un reel di un cliente senza girato (niente cartella in Archivio, niente pCloud) non si ferma più.
// Si cercano clip con licenza Pixabay (uso commerciale libero, senza attribuzione), l'occhio dell'agenzia guarda le anteprime
// e scarta volti riconoscibili e contesti fuori luogo; poi il montatore le monta come le clip di Johnny.
// CLIP D'ARCHIVIO PER SCENE (dic 2026). Prima si cercavano 8 parole generiche e si teneva quel che passava: usciva un reel di
// sole candele, con le stesse clip ripetute e i testi che non c'entravano con l'immagine. Ora: 1) lo storyboard (10 scene in ordine,
// soggetti tutti diversi); 2) una ricerca PER SCENA; 3) l'occhio vota ogni anteprima sulla SUA scena; 4) una clip per scena, mai due
// con lo stesso soggetto, solo clip nitide in verticale (verticali o almeno 1440 px di altezza). Ogni clip porta la sua scena al regista.
export async function clipLibere(env, cfg, prompt, quante = 14, usate = new Set(), lavoroId = null, giaPrese = []) {
  const key = env.PIXABAY_API_KEY || cfg.PIXABAY_API_KEY; if (!key && !(env.COVERR_API_KEY || cfg.COVERR_API_KEY)) return [];
  if (giaPrese.length) prompt = String(prompt).slice(0, 3000) + '\n\nSCENE GIÀ TROVATE (NON ripeterle, scrivi scene e soggetti NUOVI che completano il racconto): ' + giaPrese.map((x) => x.scena).join(' | ');
  const q = await S.claude(cfg, 'Sei il regista e direttore della fotografia di AGENZIA MOMENTO AI. Scrivi lo storyboard di un reel da montare con clip video d\'archivio libere.',
    `REEL DA FARE:\n${String(prompt).slice(0, 3500)}\n\nScrivi 14 SCENE nell'ordine del racconto: la 1 è il gancio della proposta approvata, l'ultima la chiusura. Ogni scena mostra un SOGGETTO DIVERSO dalle altre (mai due scene con lo stesso oggetto: al massimo UNA con candele o luci). Devono raccontare PERSONE e VITA, non solo oggetti: mani che fanno qualcosa, persone di spalle o da lontano, tavola apparecchiata, cucina, abbracci, bambini di spalle, animali, casa, strada; le persone si possono vedere anche in volto (famiglie, nonni, coppie, amici), meglio in momenti naturali e non in posa. Solo cose che esistono davvero negli archivi video gratuiti.
COSA ESISTE DAVVERO NEGLI ARCHIVI GRATUITI (visto guardando le anteprime, 1 dic 2026): si trovano bene dettagli e oggetti (regali, palline, biscotti, candele, tavola apparecchiata), mani, animali di casa, coppie, un genitore con un figlio, nonna e nipote in cucina, brindisi, neve e strade illuminate. NON si trovano quasi mai scene precise con tante persone e un'azione particolare ("il nonno legge ai nipoti sul divano", "la famiglia ride a tavola a Natale"): cercarle riporta scimmie, cigni e panorami. Scrivi quindi scene SEMPLICI, un soggetto e un gesto, che si possano cercare con due parole.
Rispondi SOLO JSON: {"scene": [{"titolo": "2-4 parole", "vedo": "cosa si deve vedere, una riga", "soggetto": "una parola", "ricerche": ["3 ricerche in INGLESE: la prima di 2-3 parole, la seconda di 2 parole diverse dalla prima, la terza UNA sola parola (il soggetto)"]}]}`, { maxTokens: 1200 }).catch(__att(async (e) => { await log(env, lavoroId, 'regia', '⚠️ storyboard delle clip non riuscito: ' + String(e.message || e).slice(0, 260), 'warn'); return { scene: [] }; }));
  const scene = (q.scene || []).filter((x) => x?.ricerche?.length).slice(0, 14);
  const cand = [], visti = new Set(), errori = [];
  const pausa = (ms) => new Promise((z) => setTimeout(z, ms));
  // Pixabay limita le richieste ravvicinate (429): una ricerca alla volta, distanziate, fino a 3 tentativi
  const prendi = async (u, h) => { for (const att of [0, 2500, 6000]) { if (att) await pausa(att); const x = await fetch(u, h ? { headers: h } : undefined); if (x.status !== 429) return x; } return { ok: false, status: 429 }; };
  const pxKey = env.PEXELS_API_KEY || cfg.PEXELS_API_KEY;
  // COVERR (dic 2026): Pexels non rilascia più chiavi nuove. Coverr ha un accesso ufficiale gratuito (50 richieste l'ora) a video
  // HD e 4K con licenza per uso commerciale. Per stare nel limite: UNA ricerca per scena, e solo le clip scelte vengono segnalate.
  // CLIP DA COVERR SPENTE (1 dic 2026, misurato): con la chiave gratuita consegna file a 1080p o 720p, quasi nessun verticale, e ogni
  // scena costava fino a 4 richieste. Coverr resta per la MUSICA, che invece consegna. Si riaccende con COVERR_CLIP = si.
  const cvKey = (cfg._salvate?.COVERR_CLIP || cfg.COVERR_CLIP) === 'si' ? (env.COVERR_API_KEY || cfg.COVERR_API_KEY) : null;
  // SOLO 4K O VERTICALE NATIVO (regola di Johnny, dic 2026): il verticale si ritaglia dal centro, un orizzontale Full HD perde due terzi
  // dell'immagine e diventa sgranato. Verticale: almeno 1080x1920. Orizzontale: almeno 2160 di altezza (4K).
  const nitida = (w, h) => h > w ? w >= 1080 : h >= 2160;
  let coverrFermo = !!(cvKey && await env.VIDEO.get('coverr-pausa')), coverrVisto = false, coverrForma = 0, coverrCorte = 0; const sceneCv = new Set();
  const cerca = async (r, k) => {
    let n = 0;
    if (key) try {
      const x0 = await prendi('https://pixabay.com/api/videos/?' + new URLSearchParams({ key, q: String(r).slice(0, 80), safesearch: 'true', per_page: '20', video_type: 'film' }));
      if (!x0.ok) errori.push('Pixabay ' + x0.status);
      else for (const v of (await x0.json()).hits || []) {
        if (visti.has('pixabay:' + v.id) || usate.has(v.id) || !v.duration || v.duration < 5 || v.duration > 45) continue;
        // prima le nitide; un orizzontale Full HD passa solo come riserva (2 punti in meno nel voto)
        const f = ['large', 'medium'].map((z) => v.videos?.[z]).find((x) => x?.url && nitida(x.width, x.height)) || ['large', 'medium'].map((z) => v.videos?.[z]).find((x) => x?.url && x.height >= 1440 && x.width > x.height); if (!f) continue; // riserva: solo 2K, mai Full HD orizzontale
        visti.add('pixabay:' + v.id); n++;
        cand.push({ fonte: 'pixabay', id: v.id, url: f.url, durata: v.duration, morbida: !nitida(f.width, f.height), anteprima: v.videos?.medium?.thumbnail || v.videos?.small?.thumbnail, scena: k });
      }
    } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _; /* ricerca saltata */ }
    if (cvKey && !coverrFermo && !sceneCv.has(k)) try {
      sceneCv.add(k);
      // Coverr ha un catalogo più piccolo e una ricerca più stretta di Pixabay: una frase di 4 parole spesso non trova niente.
      // Si prova dalla più precisa alla più larga e ci si ferma alla prima che dà risultati; la forma che funziona vale per le scene dopo.
      const gen = String(scene[k]?.ricerche?.[1] || r).trim().split(/\s+/);
      // SOLO VERTICALI: con la chiave gratuita Coverr consegna il file a 1080p (il 4K originale è riservato agli abbonati). Un verticale
      // a 1080x1920 è nitido; un orizzontale a 1920x1080 ritagliato in verticale resta largo 608 px e si vede sgranato.
      const V = 'is_vertical:true,-is_ai_generated:true';
      const forme = [[String(r), V], [gen.slice(-2).join(' '), V], [gen.slice(-1)[0], V], [gen.slice(-1)[0], 'is_vertical:true']];
      const prove = []; let hitsCv = [], x2 = null;
      for (let f = Math.min(coverrForma, forme.length - 1); f < forme.length; f++) {
        if (f > coverrForma && forme[f][0] === forme[f - 1][0] && forme[f][1] === forme[f - 1][1]) continue;
        x2 = await prendi('https://api.coverr.co/videos?' + new URLSearchParams({ query: forme[f][0].slice(0, 80), page_size: '20', urls: 'true', ...(forme[f][1] ? { filter: forme[f][1] } : {}) }), { 'x-api-key': cvKey });
        if ([403, 429].includes(x2.status)) await env.VIDEO.put('coverr-pausa', '1', { expirationTtl: 2400 }); // limite orario (Coverr risponde 403): 40 minuti senza richieste
        if ([401, 403, 429].includes(x2.status)) { errori.push('Coverr ' + x2.status); coverrFermo = true; prove.push(`${f}:stato ${x2.status}`); break; } // chiave non valida o limite orario
        const dati = x2.ok ? await x2.json().catch(() => ({})) : {}; hitsCv = dati.hits || [];
        prove.push(`${f} "${forme[f][0].slice(0, 30)}"${forme[f][1] ? '+filtro' : ''}: stato ${x2.status}, ${hitsCv.length} di ${dati.total ?? '?'}`);
        if (hitsCv.length) { if (f === 1 && ++coverrCorte >= 2) coverrForma = 1; break; } // due scene di fila trovate solo con la forma corta: si parte da lì
      }
      // la prima risposta di Coverr di ogni reel finisce nel registro (solo numeri e nomi dei campi): serve a capire cosa consegna la chiave
      if (!coverrVisto) { coverrVisto = true; const v = hitsCv[0] || {};
        await log(env, lavoroId, 'regia', `🔎 Coverr, prima scena: ${prove.join(' | ')}; primo: ${v.max_width || '?'}x${v.max_height || '?'}, durata ${v.duration ?? '?'}, verticale ${v.is_vertical ?? '?'}, link: ${Object.keys(v.urls || {}).join(',') || 'nessuno'}; campi: ${Object.keys(v).slice(0, 20).join(',')}`.slice(0, 590)); }
      for (const v of hitsCv) {
        const dur = Number(v.duration) > 1000 ? Number(v.duration) / 1000 : Number(v.duration) || 0;
        const u = v.urls?.mp4_download || v.urls?.mp4, w = Number(v.max_width) || 0, h = Number(v.max_height) || 0;
        if (!v.id || !u || visti.has('coverr:' + v.id) || usate.has(v.id) || dur < 5 || dur > 60) continue;
        const p1080 = /1080p/.test(String(u).split('?')[0]), vert = v.is_vertical === true || h > w;
        if (p1080 ? !vert : !nitida(w, h)) continue; // file a 1080p: solo se verticale; file originale: la regola di sempre
        visti.add('coverr:' + v.id); n++;
        cand.push({ fonte: 'coverr', id: v.id, url: u, durata: dur, anteprima: v.thumbnail || v.poster, scena: k, lato: p1080 ? 1920 : Math.max(w, h) });
      }
    } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _; errori.push('Coverr non raggiungibile'); if (!coverrVisto) { coverrVisto = true; await log(env, lavoroId, 'regia', '🔎 Coverr non raggiungibile: ' + String(_?.message || _).slice(0, 200), 'warn'); } }
    if (pxKey) try { // PEXELS, seconda fonte gratuita (se c'è la chiave): video verticali, licenza libera
      const x1 = await prendi('https://api.pexels.com/videos/search?' + new URLSearchParams({ query: String(r).slice(0, 80), orientation: 'portrait', per_page: '8', size: 'medium' }), { Authorization: pxKey });
      if (!x1.ok) errori.push('Pexels ' + x1.status);
      else for (const v of (await x1.json()).videos || []) {
        if (visti.has('pexels:' + v.id) || !v.duration || v.duration < 5 || v.duration > 45) continue;
        const f = (v.video_files || []).filter((x) => x.link && /mp4/.test(x.file_type || 'mp4') && (x.height || 0) >= 1920 && (x.width || 0) >= 1080 && (x.width || 0) <= 2160).sort((a, b) => (b.height || 0) - (a.height || 0))[0]; if (!f) continue; // verticale, la qualità più alta fino al 4K
        visti.add('pexels:' + v.id); n++;
        cand.push({ fonte: 'pexels', id: v.id, url: f.link, durata: v.duration, anteprima: v.image, scena: k });
      }
    } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _; /* ricerca saltata */ }
    return n;
  };
  // le ricerche si fanno UNA volta per reel: mentre si aspetta il cervello questa funzione riparte ogni minuto, e rifarle
  // consumerebbe il limite orario di Coverr (50 richieste) e cambierebbe le anteprime già mandate all'occhio
  const memCand = lavoroId && scene.length ? `cand-${lavoroId}-${String(prompt).length}-${scene.length}` : null;
  // nel database e non nel KV: il KV può rispondere "non c'è" per un minuto dopo la scrittura, e il giro dopo rifaceva le ricerche
  // (anteprime diverse = domande nuove all'occhio = altri 5 minuti persi; visto il 1 dic 2026)
  const salvati = memCand ? J((await one(env, 'SELECT dati FROM cache_analisi WHERE chiave=? AND quando > ?', 'cand:' + memCand, new Date(Date.now() - 6 * 3600e3).toISOString()).catch(() => null))?.dati, null) : null;
  let chiamate = 0;
  if (salvati?.length) cand.push(...salvati.filter((c) => !usate.has(c.id)));
  else {
    for (const [k, sc] of scene.entries()) {
      if (k) await pausa(600);
      // sempre due ricerche per scena (più scelta per l'occhio); la terza, di una parola, solo se la scena ha ancora poche clip
      let trovate = await cerca(sc.ricerche[0], k); chiamate++;
      if (sc.ricerche[1] && chiamate < 38) { await pausa(500); trovate += await cerca(sc.ricerche[1], k); chiamate++; }
      if (trovate < 4 && sc.ricerche[2] && chiamate < 38) { await pausa(500); await cerca(sc.ricerche[2], k); chiamate++; } // tetto di richieste per giro
    }
    if (memCand && cand.length) await run(env, 'INSERT OR REPLACE INTO cache_analisi (chiave, dati, quando) VALUES (?,?,?)', 'cand:' + memCand, JSON.stringify(cand), ora()).catch(() => null);
  }
  // l'occhio guarda fino a 5 anteprime per scena e le vota sulla scena a cui servono
  const daGuardare = scene.flatMap((_, k) => cand.filter((c) => c.scena === k).sort((a, b) => (a.morbida ? 1 : 0) - (b.morbida ? 1 : 0)).slice(0, 8));
  const nome = (c) => 'clip-' + c.fonte + '-' + c.id;
  const voti = new Map(); let guardate = 0, attesaOcchio = null;
  for (let g = 0; g < daGuardare.length; g += 25) {
    const gruppo = daGuardare.slice(g, g + 25), imm = [];
    // con il cervello in abbonamento le anteprime si guardano dal loro indirizzo: scaricarle qui (fino a 112 immagini) era lavoro
    // inutile e faceva superare il limite di richieste del giro, che si interrompeva a metà ricerca
    if (S.zeroSpesa(cfg)) { for (const c of gruppo) if (/^https:\/\//.test(c.anteprima || '')) imm.push({ cosa: nome(c), url: c.anteprima }); }
    else for (const c of gruppo) { try { const b = await fetch(c.anteprima); if (!b.ok) continue; const u8 = new Uint8Array(await b.arrayBuffer()); if (u8.byteLength > 2e6) continue; let t = ''; for (let i = 0; i < u8.length; i += 32768) t += String.fromCharCode(...u8.subarray(i, i + 32768)); imm.push({ cosa: nome(c), jpeg: btoa(t), url: c.anteprima }); } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _;} }
    if (!imm.length) continue; guardate += imm.length;
    // l'occhio dà un VOTO (per scegliere la migliore di ogni scena) e segna "vietata" solo per motivi precisi. Prima poteva bocciare
    // tutto con un "tieni=false" generico e il reel restava senza clip
    const v = await S.visioneEconomica(cfg, 'Sei l\'occhio di AGENZIA MOMENTO AI: guardi le anteprime di clip video d\'archivio per il reel di un cliente e dai un voto a ognuna. Le persone vanno bene, anche in volto.',
      `REEL: ${String(prompt).slice(0, 1200)}\n\nSCENA A CUI SERVE OGNI ANTEPRIMA:\n${gruppo.map((c) => `${nome(c)} → ${scene[c.scena].titolo}: ${scene[c.scena].vedo}`).join('\n')}\n\nPer OGNI anteprima rispondi. SOLO JSON: {"clip": [{"nome": "nome esatto", "voto": 1-10 (il video finale è VERTICALE: di un'anteprima orizzontale si vedrà solo la fascia centrale, circa un terzo della larghezza; se il soggetto sta ai lati e al centro resta uno sfondo vuoto, voto 3 al massimo. PRIMA DI TUTTO: mostra davvero la sua scena? Se mostra altro, anche se è bella, il voto è 1-3 e resta fuori. 5 = è la scena giusta e l'immagine va bene, 8 = perfetta. Sigarette, alcol in primo piano, animali o paesaggi che non c'entrano: 1), "soggetto": "una parola: cosa si vede di principale", "vedo": "cosa si vede DAVVERO nell'anteprima, una riga (non la scena richiesta: quello che c'è)", "vietata": true SOLO se ci sono marchi o scritte in evidenza, un primo piano stretto di un bambino, un contesto delicato (divise, armi, politica, religione, ospedali) o è un cartone/computer grafica; altrimenti false}]}`, imm, 3000).catch((e) => { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) { attesaOcchio = e; return undefined; } return null; });
    if (v === undefined) continue; // domanda in coda al cervello: intanto si mettono in coda anche gli altri gruppi, così risponde a tutti in un colpo
    // VOTI TUTTI UGUALI = l'occhio non ha guardato (è successo il 1 dic: fogli non arrivati, 33 clip tutte a 5, e nel reel di Natale
    // sono finite una sigaretta, un vulcano e un disegno). Una risposta così non vale: nessuna clip passa e lo si scrive nel registro.
    const cieco = (v?.clip || []).length >= 6 && new Set((v.clip || []).map((x) => Number(x.voto))).size === 1;
    if (cieco) { // la risposta finta non resta in memoria: la domanda torna in coda con la nota, e il reel aspetta voti veri
      await log(env, lavoroId, 'regia', `⚠️ l'occhio ha dato lo stesso voto a ${v.clip.length} anteprime: non le ha guardate davvero, gliele rimando`, 'warn');
      const rifatta = await S.cervelloRifai(cfg, v._chiave, 'Hai dato lo stesso voto a tutte le anteprime: vuol dire che non le hai guardate. Apri i fogli e vota ogni anteprima per quello che mostra davvero. Se i fogli non arrivano NON rispondere: lascia la richiesta in attesa.').catch(() => false);
      if (rifatta) { attesaOcchio = new Error('ATTESA_CERVELLO: voti da rifare'); continue; }
      for (const x of v.clip) x.vietata = true;
    }
    for (const x of v?.clip || []) x.tieni = x.vietata !== true && x.vietata !== 'true';
    for (const x of v?.clip || []) { const c = gruppo.find((y) => nome(y) === x.nome); voti.set(x.nome, { ...x, voto: Number(x.voto || 0), ordine: Number(x.voto || 0) - (c?.morbida ? 1.5 : 0) }); }
    // l'occhio gratuito a volte non risponde o salta delle anteprime: una clip NON giudicata resta in gara con voto 5 (la ricerca
    // era già mirata sulla scena); esce solo se l'occhio l'ha scartata davvero
    for (const c of gruppo) if (!voti.has(nome(c))) voti.set(nome(c), { tieni: false, voto: 0, ordine: 0, soggetto: scene[c.scena].soggetto + c.scena, non_vista: true }); // mai una clip scelta alla cieca
  }
  if (attesaOcchio) throw attesaOcchio;
  // OGNI CLIP UNA VOLTA SOLA tra tutti i reel (prenotazione atomica, 45 giorni) e UN SOGGETTO UNA VOLTA SOLA dentro il reel
  const scelte = [], soggetti = new Set();
  const sog = (c) => String(voti.get(nome(c))?.soggetto || scene[c.scena].soggetto || '').toLowerCase().trim().replace(/[^a-zàèéìòù]/g, '').replace(/[aeio]$/, '');
  const prenota = async (c) => !!(await one(env, "INSERT INTO cache_analisi (chiave, dati, quando) VALUES (?,?,?) ON CONFLICT(chiave) DO UPDATE SET dati=excluded.dati, quando=excluded.quando WHERE cache_analisi.quando < ? OR cache_analisi.dati = excluded.dati RETURNING chiave",
    c.fonte + ':' + c.id, 'lavoro ' + (lavoroId || '?'), ora(), new Date(Date.now() - 45 * 864e5).toISOString()).catch(__att(() => ({ chiave: 1 }))));
  for (const giro of [0, 1]) { // primo giro: la migliore di ogni scena; secondo: un'altra inquadratura (soggetto diverso) dalle scene più ricche
    for (const [k] of scene.entries()) {
      if (scelte.length >= quante) break;
      const buone = daGuardare.filter((c) => c.scena === k && !c.presa && voti.get(nome(c))?.tieni && Number(voti.get(nome(c)).voto) >= (giro ? 6 : 4))
        .sort((a, b) => Number(voti.get(nome(b)).ordine) - Number(voti.get(nome(a)).ordine));
      for (const c of buone) {
        if (soggetti.has(sog(c)) && sog(c)) continue;
        if (!(await prenota(c))) continue;
        c.presa = true; soggetti.add(sog(c)); usate.add(c.id); scelte.push(c); break;
      }
    }
  }
  scelte.sort((a, b) => a.scena - b.scena);
  // Coverr chiede di segnalare ogni clip scaricata (conta nel limite orario): solo quelle scelte, senza fermare il lavoro
  for (const c of scelte.filter((x) => x.fonte === 'coverr')) await fetch(`https://api.coverr.co/videos/${encodeURIComponent(c.id)}/stats/downloads`, { method: 'PATCH', headers: { 'x-api-key': cvKey } }).catch(() => null);
  let fatte = scelte.map((c) => ({ nome: `${c.fonte}_${c.id}.mp4`, url: c.url, durata: c.durata, scena: `${c.scena + 1}. ${String(voti.get(nome(c))?.vedo || '').trim() || scene[c.scena].titolo + ': ' + scene[c.scena].vedo}`.slice(0, 180) })); // la descrizione è ciò che l'occhio ha VISTO, non la scena chiesta: il testo del pezzo deve parlare di quello che c'è
  await log(env, lavoroId, 'regia', `🎞 clip d'archivio (Pixabay${pxKey ? ' + Pexels' : ''}${cvKey ? ' + Coverr' : ''}): ${cvKey ? `da Coverr ${cand.filter((c) => c.fonte === 'coverr').length} trovate e ${scelte.filter((c) => c.fonte === 'coverr').length} tenute (verticali, file a ${Math.max(0, ...cand.filter((c) => c.fonte === 'coverr').map((c) => c.lato || 0))} px di altezza) · ` : ''}${scene.length} scene, ${cand.length} clip trovate, ${guardate} guardate, ${[...voti.values()].filter((x) => x.non_vista).length} non giudicate, ${[...voti.values()].filter((x) => x.tieni).length} promosse (${[...voti.values()].filter((x) => x.tieni && x.voto >= 5).length} con voto da 5 in su), ${scelte.length} tenute (${scelte.map((c) => scene[c.scena].titolo).join(' · ').slice(0, 260)})${errori.length ? ' · errori: ' + [...new Set(errori)].join(', ') : ''}`, scelte.length >= 6 ? 'info' : 'warn');
  // meno di 9 clip non fanno un reel di 40 s senza ripetizioni: secondo giro con scene nuove (una volta sola)
  if (!giaPrese.length && fatte.length && fatte.length < Math.min(8, quante)) { // con 14 scene il primo giro di solito basta: il secondo (altri 7 minuti) solo se le clip sono davvero poche
    const altre = await clipLibere(env, cfg, prompt, quante - fatte.length, usate, lavoroId, fatte).catch(__att(() => []));
    fatte = [...fatte, ...altre.map((x, i) => ({ ...x, scena: x.scena.replace(/^\d+\./, (fatte.length + i + 1) + '.') }))];
  }
  return fatte;
}

// CLIP GENERATE CON L'AI DI HEYGEN (HeyGen Video 1, text-to-video): la strada scelta da Johnny quando un cliente non ha girato suo.
// Mai il suo avatar: sono scene generate (ambienti, oggetti, persone inventate), verticali, senza testi né marchi.
// Il video non è pronto subito: qui si avvia la generazione, la fase clip del reel aspetta e ritira i video finiti.
// TETTO DI SPESA HEYGEN (dopo il 30/11: 47 scene in un giorno, credito finito). Le scene si pagano: al massimo 4 per reel,
// al massimo HEYGEN_SCENE_MESE al mese (impostazione, di base 12), e dopo un "credito finito" niente tentativi per 24 ore.
export async function clipHeygen(env, cfg, prompt, quante = 4) {
  if (!cfg.HEYGEN_API_KEY || S.zeroSpesa(cfg)) return [];
  if (await env.VIDEO.get('heygen-senza-credito')) return [];
  const mese = 'heygen-mese-' + new Date().toISOString().slice(0, 7);
  const fatte = Number(await env.VIDEO.get(mese)) || 0, tetto = Number(cfg.HEYGEN_SCENE_MESE ?? 12);
  quante = Math.min(4, quante, tetto - fatte);
  if (quante <= 0) { await log(env, null, 'regia', `💶 HeyGen: tetto del mese raggiunto (${fatte}/${tetto} scene). Il reel si fa con le clip gratuite`, 'warn'); return []; }
  const q = await S.claude(cfg, 'Sei il direttore della fotografia di AGENZIA MOMENTO AI. Scrivi le scene da generare con un modello video AI per un reel verticale di un cliente.',
    `REEL DA FARE:\n${String(prompt).slice(0, 5000)}\n\nScrivi ${quante} scene diverse, nell'ordine del racconto del reel, che insieme lo raccontano. La PRIMA scena è esattamente il gancio della proposta approvata (la prima inquadratura descritta lì: stesso soggetto, stessa azione), l'ULTIMA è la chiusura; le altre seguono la storia della proposta, senza inventare altro. Ogni scena: una sola inquadratura di 6-8 secondi, in INGLESE, concreta e cinematografica (soggetto, azione, ambiente, luce, movimento di macchina, atmosfera), stile realistico e coerente tra le scene (stessa luce e palette). Regole: niente testi, scritte o loghi nell'immagine; niente persone famose o reali riconoscibili; niente marchi; le persone, se servono, sono inventate e naturali. Le scritte del reel le mette dopo il montatore. Rispondi SOLO JSON: {"scene": [{"titolo": "breve, in italiano", "prompt": "prompt in inglese"}]}`, { maxTokens: 2000 }).catch(__att(() => ({ scene: [] })));
  const out = [];
  for (const [i, sc] of (q.scene || []).slice(0, quante).entries()) {
    try {
      const r = await fetch('https://api.heygen.com/v3/models/videos', { method: 'POST', headers: { 'x-api-key': cfg.HEYGEN_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ model: 'heygen-video-1', mode: 'text_to_video', prompt: String(sc.prompt).slice(0, 4000), duration: 8, aspect_ratio: '9:16', resolution: '1080p', prompt_enhancement: 'quality' }) });
      const d = await r.json().catch(__att(() => ({})));
      const id = d?.data?.video_id;
      if (!id) {
        await log(env, null, 'regia', `⚠️ HeyGen non ha accettato la scena ${i + 1}: ${r.status} ${JSON.stringify(d.error || d).slice(0, 200)}`, 'warn');
        if (r.status === 402) { await env.VIDEO.put('heygen-senza-credito', '1', { expirationTtl: 86400 }); break; } // credito finito: stop per 24 ore
        continue;
      }
      out.push({ nome: `heygen_${id}.mp4`, heygen: id, scena: String(sc.titolo || '').slice(0, 80), dal: Date.now() });
      await env.VIDEO.put(mese, String(fatte + out.length), { expirationTtl: 40 * 86400 });
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; await log(env, null, 'regia', `⚠️ HeyGen: ${String(e.message || e).slice(0, 200)}`, 'warn'); }
  }
  if (out.length) await log(env, null, 'regia', `🤖 HeyGen genera ${out.length} scene AI per il reel (${out.map((x) => x.scena).join(' · ').slice(0, 300)}): pronte in qualche minuto`);
  return out;
}
// le clip di chi non ha girato: PRIMA le clip libere e gratuite di Pixabay; se non bastano per un reel vero di 40 s
// (meno di 6 clip diverse) si aggiungono scene AI di HeyGen, che si pagano, insieme alle clip libere trovate
export async function clipSenzaGirato(env, cfg, prompt, usate, niente_AI = false, lavoroId = null) {
  // un reel vero di almeno 40 s ha bisogno di almeno 8 clip DIVERSE (pezzi da 3-5 s, mai la stessa inquadratura due volte)
  const libere = await clipLibere(env, cfg, prompt, 14, usate || new Set(), lavoroId).catch(__att(() => []));
  // l'AI si paga: solo se le clip gratuite sono meno di 6, e solo le scene che mancano (massimo 4)
  if (libere.length >= 6 || niente_AI || cfg.CLIP_AI === 'no') return libere;
  const h = await clipHeygen(env, cfg, prompt, 6 - libere.length + 1).catch(__att(() => []));
  return [...libere, ...h];
}
// la fase clip ritira i video HeyGen finiti: true = tutti pronti (o scartati), false = ancora in generazione
export async function ritiraHeygen(env, cfg, L) {
  const lista = J(L.pcloud, []); let attesa = false, cambiato = false;
  for (const v of lista) {
    if (!v?.heygen || v.url || v.fallito) continue;
    try {
      const r = await fetch('https://api.heygen.com/v3/models/videos/' + v.heygen, { headers: { 'x-api-key': cfg.HEYGEN_API_KEY, accept: 'application/json' } });
      const d = (await r.json().catch(__att(() => ({}))))?.data || {};
      if (d.status === 'completed' && d.video_url) { v.url = d.video_url; v.durata = d.duration || 8; cambiato = true; }
      else if (['failed', 'cancelled'].includes(d.status) || r.status === 404) { v.fallito = String(d.failure_message || d.error?.message || d.status || r.status).slice(0, 120); cambiato = true; }
      else if (Date.now() - (v.dal || Date.now()) > 3 * 3600e3) { v.fallito = 'non finita in 3 ore'; cambiato = true; }
      else attesa = true;
    } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _; attesa = true; }
  }
  if (cambiato) await run(env, 'UPDATE lavori SET pcloud=?, aggiornato=? WHERE id=?', JSON.stringify(lista), ora(), L.id);
  if (attesa) return false;
  const pronte = lista.filter((v) => v?.url).length, falliti = lista.filter((v) => v?.fallito).length;
  if (cambiato) await log(env, L.id, 'regia', `🤖 HeyGen: ${pronte} scene pronte${falliti ? `, ${falliti} non riuscite` : ''}`, falliti && !pronte ? 'warn' : 'info');
  return true;
}

// MUSICA DA COVERR (dic 2026): brani con licenza per uso commerciale presi dall'accesso ufficiale. Una richiesta sola per reel,
// l'elenco resta in memoria un giorno (così la domanda al cervello non cambia tra un tentativo e l'altro).
export async function braniCoverr(env, cfg, lavoroId, testo) {
  const k = env.COVERR_API_KEY || cfg.COVERR_API_KEY;
  const mem = 'musica2-' + lavoroId, gia = await env.VIDEO.get(mem); if (gia) return J(gia, []);
  const t = String(testo || '').toLowerCase();
  // PIÙ RICERCHE PER UMORE (1 dic 2026: "christmas" non trovava niente, si prendevano i brani più ascoltati e ne è uscito uno lento e
  // nostalgico; Johnny: "la musica da morto, a Natale?"). Si cercano le parole dell'umore una dopo l'altra finché ci sono almeno 10 brani.
  const natale = /natal|christmas|xmas/.test(t);
  const ricerche = natale ? ['christmas', 'holiday', 'festive', 'jingle', 'happy', 'joyful', 'uplifting']
    : /ristorant|pizz|cibo|food|cucina|chef|aperitiv|bar /.test(t) ? ['upbeat', 'happy', 'funky', 'groovy']
    : /b&b|bnb|hotel|relax|spa|vacanz|casa vacanz/.test(t) ? ['calm', 'chill', 'acoustic', 'warm']
    : /matrimon|wedding/.test(t) ? ['romantic', 'emotional', 'warm']
    : /palestra|sport|fitness|energia/.test(t) ? ['energetic', 'sport', 'upbeat']
    : ['uplifting', 'happy', 'inspiring', 'cinematic'];
  // mai un brano triste o cupo sotto un contenuto che deve far venire voglia; a Natale nemmeno lento e malinconico
  const vietati = natale ? /sad|melanchol|dark|tense|ominous|scary|dramatic|nostalg|sentimental|somber|sombre|lonely|mysterious|suspense|ambient|meditat|sleep/i : /sad|melanchol|dark|tense|ominous|scary|somber|sombre|lonely|suspense/i;
  const out = [], visti = new Set();
  if (k && !(await env.VIDEO.get('coverr-pausa'))) try {
    let trovati = 0, link = '';
    for (const q of ricerche) {
      if (out.length >= 10) break;
      const r = await fetch('https://api.coverr.co/audios?' + new URLSearchParams({ query: q, page_size: '30' }), { headers: { 'x-api-key': k } });
      if (!r.ok) { await log(env, lavoroId, 'regista', `⚠️ musica da Coverr non disponibile (${r.status})`, 'warn'); break; }
      const hits = (await r.json()).hits || []; trovati += hits.length;
      for (const a of hits) {
        const tipo = ['masterDownload', 'previewDownload', 'preview'].find((z) => /^https:\/\//.test(a.urls?.[z] || '')), dur = Number(a.duration) || 0;
        const umore = [...(a.moods || []), ...(a.genres || [])].map((x) => x?.name || x?.title || x).filter((x) => typeof x === 'string').slice(0, 6).join(', ');
        if (!link && a.urls) link = Object.entries(a.urls).filter(([, u]) => u).map(([n]) => n).join(',');
        if (!a.id || visti.has(String(a.id)) || !tipo || dur < 30 || dur > 400 || vietati.test(umore + ' ' + (a.title || '') + ' ' + (a.tempo === 'Low' && natale ? 'sleep' : ''))) continue;
        visti.add(String(a.id));
        out.push({ id: String(a.id), titolo: String(a.title || a.name || '').slice(0, 60), umore, tempo: String(a.tempo || ''), durata: Math.round(dur), url: a.urls[tipo], file: tipo, cercato: q });
      }
    }
    await log(env, lavoroId, 'regista', `🎵 Coverr (${ricerche.slice(0, 4).join(', ')}…): ${trovati} brani trovati, ${out.length} adatti per umore e durata${trovati && !out.length ? ` (link presenti: ${link || 'nessuno'})` : ''}`, out.length ? 'info' : 'warn');
  } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; }
  const q = ricerche[0];
  // MUSICA LIBERA DA OPENVERSE (1 dic 2026): la cartella Musica dell'archivio è vuota e Coverr non consegna brani con la chiave gratuita.
  // Openverse cerca tra i brani di pubblico dominio (licenza CC0: uso commerciale libero, senza obbligo di citare l'autore). Nessuna chiave.
  if (!out.length) try {
    const r = await fetch('https://api.openverse.org/v1/audio/?' + new URLSearchParams({ q, license: 'cc0,pdm', category: 'music', page_size: '20' }), { headers: { 'user-agent': 'MomentoAgencyAI/1.0 (agenzia social; musica per reel)', accept: 'application/json' } });
    if (!r.ok) await log(env, lavoroId, 'regista', `⚠️ musica libera (Openverse) non disponibile (${r.status})`, 'warn');
    else {
      const ris = (await r.json()).results || [];
      for (const a of ris) {
        const dur = (Number(a.duration) || 0) / 1000, est = String(a.filetype || '').toLowerCase();
        if (!a.id || !/^https:\/\//.test(a.url || '') || dur < 40 || dur > 420 || (est && !/^(mp3|ogg|wav|flac|m4a|aac)$/.test(est))) continue;
        out.push({ id: String(a.id), titolo: String(a.title || '').slice(0, 60), umore: [...(a.genres || []), ...(a.tags || []).map((t) => t?.name)].filter((x) => typeof x === 'string').slice(0, 6).join(', '), tempo: '', durata: Math.round(dur), url: a.url, file: 'openverse', est: est || 'mp3', autore: String(a.creator || '').slice(0, 40) });
      }
      await log(env, lavoroId, 'regista', `🎵 musica libera (Openverse, licenza CC0), ricerca "${q}": ${ris.length} brani, ${out.length} adatti per durata`, out.length ? 'info' : 'warn');
    }
  } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; }
  out.sort((a, b) => a.id.localeCompare(b.id));
  if (out.length) await env.VIDEO.put(mem, JSON.stringify(out.slice(0, 24)), { expirationTtl: 86400 });
  return out.slice(0, 24);
}
