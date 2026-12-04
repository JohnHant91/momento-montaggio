// RIUNIONI · Johnny parla solo con la Direttrice (Alba).
import { inviaPush } from './notifiche.js';
// 1) Ogni sua richiesta: Alba convoca i capireparto in SALA MEETING, discutono e preparano 2-3 proposte.
//    Johnny ne sceglie una (o la modifica) e solo allora partono gli uffici.
// 2) Ogni lunedì mattina: riunione operativa in DIREZIONE sull'andamento dell'agenzia, con report per Johnny.
import { all, one, run, J, ora, configurazione, log, intermedie, parti } from './db.js';
import { REGOLAMENTO, DURATA_MIN_REEL, regoleSettore } from './regolamento.js';
import * as S from './servizi.js';
import { SQUADRA, DELEGABILI, agId, cliente, eseguiPiano, HA_CLIP } from './agenzia.js';
import { GENERI } from './stili.js';
import { nuovoPianoAvatar, richiestaProfilo, claudeWeb } from './avatar.js';
import { STILI_REEL, stileDaTesto } from './stile_reel.js';
import { eRegolaReel, nuovaRegolaReel } from './regole_reel.js';
import { usaHeygen } from './heygen_montaggio.js';
import { chi } from './consumi.js';
import { nuovaSeriePost } from './post.js';

// capireparto: [ufficio, id agente, nome, ruolo]
export const CAPI = [
  ['direzione', 'capo', 'Alba', 'Direttrice'],
  ['marketing', 'stratega', 'Marco', 'capo Marketing'],
  ['social', 'smm', 'Chiara', 'Social media manager, capo Social'],
  ['video', 'regista', 'Rocco', 'regista e capo Video'],
  ['foto', 'ritocco', 'Teo', 'capo Foto'],
  ['web', 'web', 'Walter', 'capo Web & E-commerce'],
  ['booking', 'booking', 'Bea', 'capo Booking & WhatsApp'],
  ['gestionale', 'gestionale', 'Gino', 'capo Gestionale'],
  ['contabilita', 'contabile', 'Dora', 'capo Contabilità'],
];
const PER_RICHIESTA = ['capo', 'stratega', 'smm', 'regista', 'ritocco', 'web', 'booking'];
const SETTIMANALE = CAPI.map((c) => c[1]);
const NOME = Object.fromEntries(CAPI.map(([, id, n, r]) => [id, `${n} (${r})`]));
const DURATA_VISIVA = 150e3; // i capireparto restano in sala almeno 2 minuti e mezzo: arrivano, discutono, tornano

// lo schema si controlla UNA volta per istanza, non a ogni richiesta (erano decine di query in più per ogni pagina)
let _fattoRiunioni;
// un flag, MAI una promessa condivisa: una promessa nata in una richiesta non si chiude nelle altre (Error 1101)
export async function schemaRiunioni(env) { if (_fattoRiunioni === true) return; await _schemaRiunioni(env); _fattoRiunioni = true; }
async function _schemaRiunioni(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS riunioni (id INTEGER PRIMARY KEY AUTOINCREMENT, tipo TEXT NOT NULL, stato TEXT NOT NULL DEFAULT 'in_corso',
    richiesta TEXT, cliente_id INTEGER, partecipanti TEXT, titolo TEXT, verbale TEXT, proposte TEXT, consigliata INTEGER, messaggio TEXT, report TEXT,
    scelta INTEGER, modifica TEXT, esito TEXT, errore TEXT, tentativi INTEGER DEFAULT 0, blocco_fino TEXT, fine_visiva TEXT, creato TEXT, aggiornato TEXT)`).run();
  await env.DB.prepare('ALTER TABLE riunioni ADD COLUMN ricerca TEXT').run().catch(__att(() => {})); // lo studio di Sofia prima delle proposte
  await env.DB.prepare('ALTER TABLE riunioni ADD COLUMN domande TEXT').run().catch(__att(() => {})); // le domande di Claude prima di partire, con le risposte di Johnny
}

const squadraTesto = () => CAPI.map(([u, id, n, r]) => {
  const membri = Object.entries(SQUADRA).filter(([, A]) => A.u === u).map(([k, A]) => `${A.n} [${k}] ${A.r}`).join('; ');
  return `- ${n} [${id}], ${r}. Ufficio: ${membri || (u === 'video' ? 'comparto Reel (monta i reel dalle clip del cliente)' : '—')}`;
}).join('\n');

// ------------------------------------------------------------------ la richiesta di Johnny arriva alla Direttrice
// inizio della settimana (lunedì 00:00, ora di Roma) in ISO UTC
function inizioSettimana() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const dow = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday);
  const d = new Date(Date.UTC(+p.year, +p.month - 1, +p.day - dow, 0, 0) - 2 * 3600e3); // margine sul fuso (CET/CEST)
  return d.toISOString();
}
// la riunione operativa (report) si fa UNA volta a settimana: al primo comando di creazione contenuti della settimana
async function settimanaleSeServe(env) {
  if ((await configurazione(env)).RIUNIONE !== 'si') return; // processo snello (Johnny, 2 dic 2026): niente riunioni, solo lavoro
  const u = await one(env, "SELECT id FROM riunioni WHERE tipo='settimanale' AND creato >= ? LIMIT 1", inizioSettimana());
  if (!u) await convocaSettimanale(env);
}

// STILE DEI REEL (Johnny, 3 dic 2026): "chiedimelo tu lo stile quando devi fare i reel". Se la richiesta contiene reel e non dice lo stile,
// la richiesta resta in attesa e gli chiedo in chat "classico o cinetico?"; la sua risposta la fa ripartire con [STILE REEL: …].
const DOMANDA_STILE = 'Che stile di montaggio per i reel? «Classico» (tu a tutto schermo, riquadri con le icone, finestre per i passaggi), «cinetico» (le parole grandi che si muovono), «lista» (elenco numerato a destra e scheda col telefono per ogni voce: per i reel tipo "le 5 cose"), «studio» (sfondo blu, finestra che scrive quello che dici, tu nel riquadro sotto).';

export async function chiediDirettrice(env, testo, clienteId) {
  const attesa = J((await one(env, "SELECT valore FROM impostazioni WHERE chiave='REEL_ATTESA_STILE'").catch(__att(() => null)))?.valore, null);
  if (attesa?.testo && String(testo).trim().length < 60) {
    const scelto = ['cinetico', 'lista', 'studio', 'classico'].find((k) => STILI_REEL[k].test(testo)) || null;
    if (scelto) {
      await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'user', testo, ora());
      await run(env, "DELETE FROM impostazioni WHERE chiave='REEL_ATTESA_STILE'");
      await log(env, null, 'capo', `🎞️ stile dei reel scelto da Johnny: ${scelto}`);
      return chiediDirettrice(env, `${attesa.testo}\n[STILE REEL: ${scelto}]`, attesa.cliente_id || clienteId);
    }
  }
  // REGOLA SUI REEL ("gancio a tutti i reel", "d'ora in poi..."): diventa regola fissa per HeyGen + modifica dei reel già fatti
  if (eRegolaReel(testo)) {
    const cfgR = await configurazione(env);
    if (usaHeygen(cfgR)) {
      await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'user', testo, ora());
      const x = await nuovaRegolaReel(env, chi(cfgR, { area: 'riunioni', agente: 'capo' }), testo);
      const risposta = `Fatto: è una regola fissa per tutti i reel.\n\nRegola: ${x.regola.regola}\n\n${x.aggiornati ? `I ${x.aggiornati} reel già fatti e non ancora programmati li aggiorna HeyGen da solo con questa modifica (costa crediti HeyGen).` : 'Vale dai prossimi reel.'}`;
      await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'assistant', risposta, ora());
      return { risposta, incarichi: [] };
    }
  }
  const profSenzaArg = (() => { const x = richiestaProfilo(testo); return x && !x.argomento; })(); // prima Alba chiede l'argomento
  if (/\breel\b/i.test(testo) && !stileDaTesto(testo) && !/DECIDE L.AGENZIA/i.test(testo) && !profSenzaArg && !usaHeygen(await configurazione(env))) {
    await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'user', testo, ora());
    await run(env, "INSERT INTO impostazioni (chiave, valore) VALUES ('REEL_ATTESA_STILE', ?) ON CONFLICT(chiave) DO UPDATE SET valore=excluded.valore", JSON.stringify({ testo, cliente_id: clienteId || null, quando: ora() }));
    await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'assistant', DOMANDA_STILE, ora());
    return { risposta: DOMANDA_STILE, domanda_stile: true, incarichi: [] };
  }
  if (attesa?.testo) await run(env, "DELETE FROM impostazioni WHERE chiave='REEL_ATTESA_STILE'"); // nuova richiesta diversa: quella in attesa decade
  await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'user', testo.replace(/\n\[STILE REEL: \w+\]$/, ''), ora());
  await settimanaleSeServe(env);
  // contenuti per il profilo personale di Johnny: niente riunione preventiva, parte subito tutta la catena del Profilo IG
  // se Johnny dice di avere clip sue, niente scorciatoia dell'avatar: si passa dalla riunione e il reel si monta dal suo girato
  // richiesta generica ("decide l'agenzia"): niente scorciatoie, si fa la riunione e la squadra sceglie tipo e numero dei contenuti
  const libera = /DECIDE L.AGENZIA/i.test(testo);
  if (libera && !clienteId && richiestaProfilo(testo)) clienteId = Number((await configurazione(env)).IG_CLIENTE_ID) || null;
  const conClip = !libera && HA_CLIP.test(testo) && !/carosell|\bpost\b|grafich|slide/i.test(testo);
  const prof = conClip || libera ? null : richiestaProfilo(testo);
  if (conClip && !clienteId && richiestaProfilo(testo)) clienteId = Number((await configurazione(env)).IG_CLIENTE_ID) || null;
  // UN SOLO PERCORSO PER TUTTI: anche i contenuti del profilo di Johnny passano dalla ricerca (tipologie e stile migliore) e dal briefing della riunione.
  // La vecchia scorciatoia (subito al comparto, senza riunione) resta solo se nelle impostazioni c'è PROFILO_DIRETTO = si.
  const diretto = (await configurazione(env)).PROFILO_DIRETTO === 'si';
  if (prof && prof.argomento && !diretto) { if (!clienteId) clienteId = Number((await configurazione(env)).IG_CLIENTE_ID) || null; }
  else if (prof && !prof.argomento) {
    const cosa = /carosell|slide/i.test(testo) ? 'caroselli' : /\bpost\b|grafich/i.test(testo) ? 'post' : 'reel';
    const risposta = `Ok, ${prof.numero} ${cosa} per il tuo profilo. Su che argomento? Scrivimi per esempio: "per il mio profilo ${prof.numero} ${cosa} su come trovare clienti con Instagram".`;
    await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'assistant', risposta, ora());
    return { risposta, incarichi: [] };
  }
  if (prof && diretto && /carosell|\bpost\b|grafich|slide/i.test(testo)) { // caroselli/post per il profilo: comparto Post e caroselli
    const cfgP = await configurazione(env);
    const tipo = /carosell|slide/i.test(testo) ? 'carosello' : 'post';
    const pc = (testo.match(/https:\/\/\S*pcloud\S*code=\S+/) || [])[0] || null;
    // più di 10 contenuti: più lavori da 10 (un lavoro solo ne taglierebbe una parte), ognuno sa di essere una parte della serie
    const ids = await nuovaSeriePost(env, { cliente_id: Number(cfgP.IG_CLIENTE_ID) || null, cliente: 'Johnny · profilo Instagram', tipo, numero: prof.numero, brief: testo, pcloud: pc }), Pz = ids;
    const id = ids[0];
    const risposta = `Ricevuto: ${prof.numero} ${tipo === 'carosello' ? 'caroselli' : 'post'} per il tuo profilo su "${prof.argomento}"${Pz.length > 1 ? ` (divisi in ${Pz.length} lavori, li trovi tutti in In lavorazione)` : ''}. Ines e Tea cercano i più virali della nicchia, Iris li studia${pc ? ', Ada sceglie le tue foto' : ''}, Pietro e Giulia scrivono slide e caption. Te li porto da approvare in "Tocca a te", poi si impaginano su Canva e decidi tu quando pubblicarli.`;
    await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'assistant', risposta, ora());
    await log(env, null, 'capo', `🗂️ profilo IG di Johnny: ${ids.length === 1 ? 'lavoro post #' + id : 'lavori post #' + ids.join(', #')}, ${prof.numero} ${tipo} su "${prof.argomento.slice(0, 60)}"`);
    return { risposta, post: id, post_tutti: ids, incarichi: [] };
  }
  if (prof && diretto) {
    const Pz = parti(Math.min(31, prof.numero), 5), ids = [];
    for (const [k, n] of Pz.entries()) ids.push(await nuovoPianoAvatar(env, prof.argomento, n, (Pz.length > 1 ? `PARTE ${k + 1} DI ${Pz.length} di una serie: questi ${n} reel devono essere diversi da quelli delle altre parti (angoli, ganci e temi diversi). ` : '') + testo));
    const id = ids[0];
    const risposta = `Ricevuto: ${Math.min(31, prof.numero)} reel per il tuo profilo su "${prof.argomento}"${Pz.length > 1 ? ` (divisi in ${Pz.length} lavori)` : ''}. Parte subito la catena: Sofia si documenta, Zoe studia i video simili e i virali, Nora scrive i copioni (gancio → sviluppo → problema → sviluppo → risoluzione). Quando sono pronti te li porto in "Tocca a te" da approvare; poi Ava genera i video col tuo avatar, il comparto Reel li monta e tu decidi quando pubblicarli.`;
    await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'assistant', risposta, ora());
    await log(env, null, 'capo', `📱 profilo IG di Johnny: piano #${id}, ${prof.numero} reel su "${prof.argomento.slice(0, 60)}"`);
    return { risposta, avatar: id, incarichi: [] };
  }
  const cfgS = await configurazione(env);
  const r = await one(env, `INSERT INTO riunioni (tipo, stato, richiesta, cliente_id, partecipanti, titolo, creato, aggiornato) VALUES ('richiesta','in_corso',?,?,?,?,?,?) RETURNING id`,
    testo, (cfgS.SOLO_MIO !== 'no' && Number(cfgS.IG_CLIENTE_ID)) || clienteId || null, JSON.stringify(PER_RICHIESTA), testo.split('\n')[0].slice(0, 80), ora(), ora()); // solo il profilo di Johnny: ogni richiesta è sua
  const risposta = (await intermedie(env)) ? 'Ricevuto. Faccio la riunione operativa: tra un paio di minuti ti porto le 10 proposte e scegli tu.' : 'Ricevuto. Faccio la riunione con i capireparto, scelgo la proposta migliore e faccio partire gli uffici: ti avviso solo quando il lavoro è pronto da approvare.';
  await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'assistant', risposta, ora());
  await log(env, null, 'capo', `📨 richiesta #${r.id} ai reparti: ${testo.slice(0, 80)}`);
  return { risposta, riunione: r.id, incarichi: [] };
}

// idee già proposte o fatte (tutti i clienti): REGOLA N.1 di Johnny, ogni contenuto è diverso dagli altri
async function giaFatte(env) {
  const r = await all(env, "SELECT proposte, scelta FROM riunioni WHERE tipo='richiesta' AND stato='decisa' ORDER BY id DESC LIMIT 40").catch(__att(() => []));
  const t = r.map((x) => { const P = J(x.proposte, [])[x.scelta ?? 0]; return P ? `${P.titolo}${P.gancio ? ' — ' + P.gancio : ''}` : null; }).filter(Boolean);
  const l = await all(env, "SELECT substr(prompt,1,110) AS p FROM lavori ORDER BY id DESC LIMIT 20").catch(__att(() => []));
  return [...t, ...l.map((x) => x.p)].slice(0, 50);
}
const SCHEMA_PIANO = `{"cliente_id": numero o null, "nuovo_cliente": {"nome": "...", "nicchia": "..."} o null,
     "incarichi": [{"agente": "uno di: ${DELEGABILI.join(', ')}", "titolo": "...", "brief": "brief completo e autonomo", "dopo": null}],
     "reel": {"prompt": "descrizione completa del reel", "pcloud": "link o null"} o null,
     "copioni": {"argomenti": ["..."], "numero": 20, "mesi": 3} o null,
     "post": {"tipo": "carosello | post | misto", "numero": 3, "slide": 7, "brief": "il BRIEFING completo per l'ufficio (obiettivo, pubblico, stile scelto e perché, come si applica, piano dei contenuti, dati veri, da evitare)", "pcloud": "link della cartella foto o null"} o null (comparto Post e caroselli: Ines e Tea cercano i virali della nicchia, Iris li studia, Ada sceglie le foto, Pietro e Giulia scrivono, Johnny approva, si impaginano su Canva),
     "avatar": {"argomento": "...", "numero": 5, "note": "..."} o null (SOLO per i reel del PROFILO PERSONALE di Johnny fatti col suo avatar HeyGen: Sofia ricerca, Zoe studia i virali, Nora scrive i copioni, Ava genera, il comparto Reel monta),
     "note_gestionale": null}`;
const REGOLE_PIANO = `${REGOLAMENTO}

CAPIREPARTO PRESENTI E I LORO UFFICI:
${squadraTesto()}

STILI DI VIDEO CHE IL COMPARTO REEL SA MONTARE (nel "prompt" del reel scrivi il nome dello stile): ${Object.values(GENERI).map((g) => g.nome).join(', ')}.
Solo per i CLIENTI (mai per il profilo di Johnny, che usa l'avatar): per un "Talking head educativo con grafiche" la proposta include: copione di Nora (gancio, 3 punti numerati, limiti, CTA), set da preparare (luci colorate, scrivania, tazza col logo), elenco di screenshot/foto da caricare con il girato; Johnny gira, il comparto Reel monta.

REGOLE
- REEL DEI CLIENTI SENZA GIRATO: se il cliente non ha clip in Archivio o su pCloud, il reel si fa lo stesso: il montatore usa clip libere d'archivio (Pixabay) scelte sul tema. Non chiedere riprese al cliente e non togliere il reel.
- PROFILO PERSONALE DI JOHNNY: Johnny NON gira mai niente. Al suo posto parla il suo AVATAR. Per il suo profilo i reel vanno in "avatar" (mai "Johnny gira", mai set da preparare o liste di riprese). UNICA ECCEZIONE: se nella richiesta Johnny dice di avere clip sue (le mette in Archivio, o dà un link pCloud), allora usa "reel" e monta quelle clip; non chiedergliene altre.
- QUANTITÀ: in "numero" scrivi il totale VERO dei pezzi chiesti, contando giorni e settimane (5 reel a settimana per un mese = 20; 2 post al giorno più 4 caroselli a settimana per un mese = 62 + 16 = 78 con tipo "misto", e nel brief scrivi quanti post e quanti caroselli). Non ridurre le quantità: il sistema divide da solo il lavoro in più parti.
- CHI DECIDE COSA: il NUMERO di post, caroselli e reel lo decide Johnny e sta scritto nella richiesta: rispettalo alla lettera, non aggiungere e non togliere tipi o pezzi. Il MODUS OPERANDI lo decidete VOI, senza chiederlo a lui: quando la richiesta è generica (un obiettivo: far prenotare, vendere, promuovere qualcosa) costruite una CAMPAGNA con quei numeri, distribuita sul periodo indicato in "[CALENDARIO …]". Scegliete voi idee, taglio, ordine e ruolo di ogni contenuto: caroselli per spiegare (cosa è compreso, come funziona, domande frequenti, per chi è), post singoli per promemoria, urgenza ed emozione, reel per far vedere e far sentire. Nel brief scrivete l'obiettivo e l'elenco delle LEVE, una diversa per contenuto (risultato, cosa è compreso, come funziona, per chi è, dietro le quinte, domande frequenti, obiezione ribaltata, emozione, idea regalo, come prepararsi, posti che finiscono se è vero, prima e dopo, una scena concreta, ultimo richiamo). Tutti i contenuti portano alla stessa azione, nessuno è uguale a un altro.
- DATI DELL'EVENTO: se nella richiesta c'è "DATI DELL'EVENTO confermati da Johnny" o, dentro [STILE DEL LAVORO], "INFORMAZIONI SCRITTE SULLA COPERTINA", quelli sono i dati veri (date, orari, luogo, prezzo, come si prenota): ricopiali PARI PARI nel brief di "post", nelle note di "avatar" e nel prompt di "reel". Mai segnaposto tra parentesi quadre, mai dati inventati.
- COPERTINA O IMMAGINE CARICATA ("[STILE DEL LAVORO …]"): è lo stile (colori, atmosfera, tono), non il contenuto. I contenuti NON devono essere copie di quell'immagine: ognuno ha messaggio e composizione propri.
- Non creare incarichi che scrivono post, caroselli o reel come semplici testi di calendario quando esiste il comparto che li produce finiti ("post", "avatar", "reel"): i contenuti si producono, non si elencano.
- Il piano deve essere fattibile con gli agenti che esistono. Attiva SOLO i reparti che servono al comando.
- Se mancano informazioni, scegli tu la soluzione più ragionevole e scrivila in "domande"; non inventare dati del cliente.
- Se il cliente non ha la scheda, il primo incarico del piano è a "brand" e gli altri che ne hanno bisogno lo aspettano ("dopo").
- Gestionale e contabilità (Gino, Dora) li attivi solo se la richiesta lo riguarda: in quel caso nel piano scrivi cosa fare in "note_gestionale".`;

// PASSO 1: riunione operativa sul comando di Johnny → le 10 proposte migliori, tutte diverse. Sceglie lui.
async function svolgiRichiesta(env, cfg, R) {
  // PRIMA DI TUTTO CLAUDE LEGGE LA RICHIESTA E, SE HA DUBBI, CHIEDE (regola di Johnny, 1 dic 2026). Il reel di Natale è stato rifatto
  // quattro volte perché nessuno aveva chiesto l'obiettivo ("far prenotare"), il ritmo e la musica. Le domande si fanno UNA volta sola,
  // al massimo tre, e solo se la risposta cambia davvero il lavoro; se la richiesta è chiara si parte subito.
  if (S.zeroSpesa(cfg) && !R.domande) {
    const Cq = R.cliente_id ? await cliente(env, R.cliente_id).catch(__att(() => null)) : null;
    const q = await S.claude(cfg, `Sei Claude, il cervello di AGENZIA MOMENTO AI (l'agenzia social di Johnny, Momento Produzione). Johnny ti ha appena scritto una richiesta di contenuti. Prima di far lavorare l'agenzia decidi se hai tutto quello che serve per fare un lavoro che gli piaccia al primo colpo.`,
      `RICHIESTA DI JOHNNY:\n${String(R.richiesta || '').slice(0, 5000)}\n\nCLIENTE: ${Cq?.nome || 'non indicato (di solito Momento Produzione o un cliente nominato nel testo)'}${Cq?.nicchia ? ' · ' + Cq.nicchia : ''}

COSA DEVI SAPERE per non sbagliare (se nella richiesta c'è già, NON chiederlo):
1. OBIETTIVO: cosa deve ottenere il contenuto (far prenotare, far conoscere, vendere un prodotto, far scrivere in direct, intrattenere).
2. TONO E RITMO, solo per i video: veloce e allegro o lento ed emozionale; che musica.
3. MATERIALE: ci sono foto o clip vere da usare (e dove), oppure vanno cercate immagini d'archivio.
4. DATI VERI da mostrare: date, luogo, prezzo o offerta, come si prenota o si contatta.
5. Quanti contenuti e di che tipo, se non è scritto.
REGOLE: fai una domanda SOLO se la risposta cambia davvero il lavoro e non si può dedurre con buon senso dalla richiesta. Al massimo 3 domande, brevi, in italiano semplice, una cosa per domanda, con un esempio di risposta tra parentesi quando aiuta. Niente domande su dettagli che puoi decidere tu (font, colori, orari di pubblicazione). Se la richiesta è chiara non fare domande.
Rispondi SOLO JSON: {"chiara": true|false, "domande": ["...", "..."], "capito": "in una riga, cosa hai capito che vuole Johnny"}`, { maxTokens: 500 });
    const dd = (Array.isArray(q?.domande) ? q.domande : []).map((x) => String(x || '').trim()).filter((x) => x.length > 6).slice(0, 3);
    if (dd.length) {
      await run(env, "UPDATE riunioni SET stato='domande', domande=?, errore=NULL, blocco_fino=NULL, aggiornato=? WHERE id=?", JSON.stringify({ domande: dd, capito: String(q?.capito || '').slice(0, 300), risposte: null }), ora(), R.id);
      await inviaPush(env, '❓ Claude ha ' + (dd.length === 1 ? 'una domanda' : dd.length + ' domande'), `Prima di partire con "${String(R.richiesta || '').slice(0, 60)}": ${dd[0].slice(0, 80)}`, `#/riunione/${R.id}`).catch(__att(() => 0));
      await log(env, null, 'capo', `❓ richiesta #${R.id}: Claude chiede ${dd.length === 1 ? 'una cosa' : dd.length + ' cose'} a Johnny prima di partire`).catch(__att(() => 0));
      return;
    }
    R.domande = JSON.stringify({ domande: [], capito: String(q?.capito || '').slice(0, 300), risposte: [] });
    await run(env, 'UPDATE riunioni SET domande=? WHERE id=?', R.domande, R.id);
  }
  const clienti = await all(env, 'SELECT id, nome, nicchia, (scheda IS NOT NULL) AS ha_scheda FROM clienti ORDER BY nome');
  const C = R.cliente_id ? await cliente(env, R.cliente_id) : null;
  const precedente = J(R.esito, {})?.rifai_da;
  const fatte = await giaFatte(env);
  const auto = !(await intermedie(env));
  // PRIMA LA RICERCA: Johnny dà solo l'argomento, quindi le proposte devono nascere da problemi veri e da dati di settore, non da idee a tavolino.
  // Si fa una volta sola per riunione (resta salvata: se la riunione riparte non si ripaga) e le proposte arrivano al giro dopo.
  // Alba parte da sola con la proposta migliore: ne bastano 3 (quella scelta e due riserve). Dieci servono solo quando sceglie Johnny.
  const nProp = auto ? 3 : 10;
  // RICERCA RIUSATA: stesso cliente e stesso tema negli ultimi 30 giorni → si riprende lo studio già fatto, niente nuova ricerca web
  if (auto && !R.ricerca) {
    const tema = (t) => { const s = String(t || '').replace(/\[[^\]]*\]/g, ' ').replace(/DATI DELL.EVENTO[^\n]*/g, ' '); const a = (s.match(/ su ([^\n]+)/) || [])[1] || s.split('\n')[0];
      return new Set((a.toLowerCase().match(/[a-zàèéìòù]{5,}/g) || []).filter((w) => !['cliente', 'profilo', 'caroselli', 'carosello', 'storie', 'giorno', 'dobbiamo', 'contenuti', 'obiettivo', 'dicembre', 'gennaio'].includes(w))); };
    const mio = tema(R.richiesta);
    const prec = await all(env, 'SELECT id, richiesta, ricerca, creato FROM riunioni WHERE id<>? AND ricerca IS NOT NULL AND cliente_id IS ? AND creato > ? ORDER BY id DESC LIMIT 12', R.id, R.cliente_id || null, new Date(Date.now() - 30 * 86400e3).toISOString()).catch(__att(() => []));
    const simile = mio.size >= 3 && !/CAMPIONE BOCCIATO/.test(R.richiesta || '') ? prec.find((x) => { const b = tema(x.richiesta), comuni = [...mio].filter((w) => b.has(w)).length; return comuni >= 3 && comuni / Math.min(mio.size, b.size || 1) >= 0.6; }) : null;
    if (simile) {
      await run(env, 'UPDATE riunioni SET ricerca=?, blocco_fino=NULL, tentativi=0, aggiornato=? WHERE id=?', simile.ricerca, ora(), R.id);
      await log(env, null, 'ricerca', `♻️ riunione #${R.id}: stesso tema della riunione #${simile.id} del ${String(simile.creato).slice(0, 10)}, riuso quello studio (nessuna nuova ricerca web)`);
      return;
    }
  }
  // l'evento del gestionale entra nella richiesta prima della ricerca: Sofia e Alba lavorano sui dati veri
  if (!/dal gestionale di Johnny/.test(R.richiesta || '')) {
    const { eventiGestionale, eventoPerTesto, rigaEvento } = await import('./agenzia.js');
    const idE = (String(R.richiesta || '').match(/\[EVENTO DAL GESTIONALE: ([\w-]+)\]/) || [])[1];
    const E = idE ? (await eventiGestionale(env, { tutti: true, id: idE }).catch(__att(() => [])))[0] : !/DATI DELL.EVENTO/.test(R.richiesta || '') ? await eventoPerTesto(env, R.richiesta).catch(__att(() => null)) : null;
    if (E) { const k = String(R.richiesta).indexOf('\n['), riga = '\n' + rigaEvento(E) + (idE ? '' : `\n[EVENTO DAL GESTIONALE: ${E.id}]`);
      R.richiesta = k >= 0 ? R.richiesta.slice(0, k) + riga + R.richiesta.slice(k) : R.richiesta + riga;
      await run(env, 'UPDATE riunioni SET richiesta=? WHERE id=?', R.richiesta, R.id); }
  }
  if (auto && !R.ricerca) {
    // gli Shorts più visti sul tema dall'API ufficiale di YouTube (gratis): dati veri su cosa funziona, così la ricerca web costa meno
    let shorts = [];
    try {
      const S2 = await import('./servizi.js');
      const testa = String(R.richiesta || '').split('\n')[0].replace(/^Cliente: [^.]*\.\s*/, '').replace(/^\d+[^:]*?\bsu\s+/i, '');
      const parole = testa.split(/[^\p{L}\d]+/u).filter((w) => w.length > 3 && !/^(campagna|promuovere|contenuti|post|reel|caroselli|storie|ogni|deve|sulla|sulle|della|delle|degli|nella|nelle|questo|questa|anche|tutto)$/i.test(w));
      const q = [parole.slice(0, 3).join(' '), parole.slice(1, 4).join(' ')].filter(Boolean);
      if (q.length && cfg.YOUTUBE_API_KEY) shorts = ((await S2.youtube(cfg, q, 10)).video || []).sort((a, b) => S2.punteggio(b) - S2.punteggio(a)).slice(0, 12);
    } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _;}
    const { out: st, fonti } = await claudeWeb(cfg, `Sei Sofia, ricercatrice di AGENZIA MOMENTO AI. Prima della riunione studi l'argomento che Johnny ha dato, per contenuti social che devono FAR CRESCERE I FOLLOWER della pagina.
Studia l'argomento A TUTTO CAMPO, non solo i problemi: novità e notizie recenti, tendenze, studi e report di settore, dati, come funziona davvero, strumenti e tecniche, confronti, errori comuni, miti da smontare, curiosità che pochi conoscono, casi ed esempi reali, e anche i problemi e le domande che le persone hanno (forum, domande frequenti, ricerche più comuni).
Se la richiesta ha un obiettivo preciso (far prenotare, vendere, promuovere un evento o un servizio), l'obiettivo dello studio è QUELLO, non solo i follower.
Poi studia COME lo comunicano i migliori: cerca le TIPOLOGIE di contenuto e gli STILI che profili e attività dello stesso settore usano per questo tipo di lavoro (per esempio: conto alla rovescia, dietro le quinte, prima e dopo, testimonianze, carosello che spiega, locandina informativa, domande e risposte, scena emotiva, offerta a tempo, serie a puntate). Per ognuna: com'è fatta (grafica e testo), dove l'hai vista, perché funziona, quando non funziona.
Cerca sul web (italiano e inglese) fonti affidabili e recenti.
Se nell'argomento c'è "CAMPIONE BOCCIATO DA JOHNNY", un primo tentativo non gli è piaciuto: rifai lo studio da capo cercando tipologie, stili ed esempi DIVERSI da quelli bocciati, e tieni conto delle sue note.
Usa SOLO quello che trovi: niente numeri o fatti inventati. Un dato senza fonte non lo scrivi.`,
    `OGGI: ${new Date().toISOString().slice(0, 10)}
${C ? `PAGINA: ${C.nome}${C.nicchia ? ' (' + C.nicchia + ')' : ''}\n${(C.scheda || '').slice(0, 1500)}\n` : ''}ARGOMENTO DATO DA JOHNNY: ${R.richiesta}
${shorts.length ? `\nSHORTS PIÙ VISTI SUL TEMA (YouTube, dati veri dall'API ufficiale: titolo · canale · visualizzazioni · link). Usali per capire ganci, formati e stili che funzionano; citali come esempi:\n${shorts.map((v) => `- ${v.titolo} · ${v.autore} · ${v.views} views · ${v.url}`).join('\n')}\n` : ''}
Rispondi SOLO JSON:
{"sintesi": "5-8 frasi: il quadro completo dell'argomento oggi",
 "spunti": [{"tipo": "novita | tendenza | studio | come_funziona | strumento | tecnica | confronto | errore | mito | curiosita | caso_reale | problema | domanda", "cosa": "il fatto o l'idea, in una frase chiara", "perche_interessa": "perché chi scorre si ferma a guardarlo", "fonte": "url"}],
 "dati": [{"dato": "numero o risultato di uno studio o report di settore", "fonte": "url"}],
 "cosa_fa_crescere": ["cosa funziona oggi per far crescere una pagina su questo argomento (formati, ganci, tipi di contenuto), solo se trovato in una fonte"],
 "tipologie": [{"nome": "nome breve della tipologia o dello stile", "come_e_fatta": "grafica, struttura e tono, in 1-2 frasi", "perche_funziona": "1 frase", "limiti": "quando non conviene", "esempio": "chi la usa o dove l'hai vista", "fonte": "url"}]}
Da 12 a 18 spunti, di ALMENO 6 tipi diversi: i problemi sono solo uno dei tipi. Da 3 a 6 dati. Da 5 a 8 tipologie DAVVERO diverse tra loro.`, shorts.length >= 5 ? 4 : 6); // con gli Shorts di YouTube bastano meno ricerche web (si pagano)
    if (!st || !(st.spunti || []).length) throw new Error('la ricerca non ha trovato materiale su questo argomento');
    await run(env, 'UPDATE riunioni SET ricerca=?, blocco_fino=NULL, tentativi=0, aggiornato=? WHERE id=?', JSON.stringify({ ...st, shorts: shorts.map((v) => ({ url: v.url, titolo: v.titolo, autore: v.autore, views: v.views })), fonti: [...fonti.entries()].slice(0, 25).map(([u, t]) => ({ u, t })) }), ora(), R.id);
    await log(env, null, 'ricerca', `🔎 riunione #${R.id}: studio fatto${shorts.length ? ` (con ${shorts.length} Shorts di YouTube)` : ''}, ${(st.spunti || []).length} spunti (${[...new Set((st.spunti || []).map((x) => x.tipo))].length} tipi diversi) ${(st.dati || []).length} dati di settore e ${(st.tipologie || []).length} tipologie di contenuto (${(st.tipologie || []).map((x) => x.nome).filter(Boolean).slice(0, 8).join(', ')}) da ${fonti.size} fonti`);
    return;
  }
  const studio = J(R.ricerca, null);
  // PROCESSO SNELLO (Johnny, 2 dic 2026: "elimina i processi che mi fanno perdere token, come la riunione iniziale"). La riunione costava
  // una chiamata enorme e una fermata in attesa della sua scelta. Ora la richiesta È la proposta: si va dritti al piano di produzione
  // e Johnny approva solo il risultato finale. Le domande iniziali di Claude restano: sono quelle che evitano i rifacimenti. RIUNIONE=si la riaccende.
  if (cfg.RIUNIONE !== 'si') {
    const t = String(R.richiesta || ''), primo = t.split('\n')[0].replace(/^Cliente:[^.]*\.\s*/i, '').slice(0, 80) || 'Richiesta di Johnny';
    const formato = /carosell/i.test(t) ? 'carosello' : /\breel\b|video/i.test(t) ? 'reel' : /stor(y|ie)/i.test(t) ? 'storie' : /calendario|piano editoriale/i.test(t) ? 'calendario' : 'post';
    const unica = { titolo: primo, formato, gancio: '', sintesi: t.slice(0, 1500), passi: [], tipologia: '', spunto: studio?.sintesi ? String(studio.sintesi).slice(0, 300) : '' };
    await run(env, `UPDATE riunioni SET stato='avvio', titolo=?, verbale='[]', proposte=?, consigliata=0, messaggio=?, errore=NULL, blocco_fino=NULL, aggiornato=? WHERE id=?`,
      primo, JSON.stringify([unica]), 'Parto subito dalla tua richiesta, senza riunione.', ora(), R.id);
    await scegli(env, await one(env, 'SELECT * FROM riunioni WHERE id=?', R.id), 0, '');
    await log(env, null, 'capo', `🚀 richiesta #${R.id}: niente riunione, parto dalla richiesta con il piano di produzione (${formato}). Johnny approva solo il risultato finale`);
    return;
  }
  const out = await S.claude(cfg, `${REGOLAMENTO}

${regoleSettore(C?.nicchia, C?.nome, R.richiesta)}

Sei Alba, Direttrice di AGENZIA MOMENTO AI (agenzia di marketing, social media e creazione di contenuti). Johnny (il titolare) ti ha dato un comando.
Fai la riunione operativa con i capireparto su QUEL cliente e prepara le ${nProp} PROPOSTE MIGLIORI, dalla più forte alla più debole.${auto ? ` Johnny ti dà solo l'argomento e approva solo il contenuto finito: la proposta che indichi in "consigliata" PARTE DA SOLA, quindi sceglila con criterio.
OBIETTIVO: far crescere i follower della pagina. Ogni proposta nasce da uno SPUNTO della RICERCA qui sotto e lascia a chi guarda qualcosa di utile o sorprendente, così segue la pagina per averne altri.
Usa TUTTA la ricerca, non solo i problemi: le ${nProp} proposte partono da tipi di spunto diversi (novità, tendenze, studi, come funziona, strumenti, tecniche, confronti, errori, miti, curiosità, casi reali, problemi).
Ogni proposta indica lo spunto da cui nasce e la fonte (url della ricerca). Vietate le proposte che non partono dalla ricerca.
IL BINARIO: tutte le proposte e tutti i contenuti ruotano intorno a ciò che Johnny ha chiesto, con le sue parole. La ricerca serve a farlo meglio, non a cambiare argomento: uno spunto che non serve la richiesta si scarta. Se chiede di promuovere qualcosa, ogni contenuto parla di quella cosa.
Se nella richiesta c'è "CAMPIONE BOCCIATO DA JOHNNY": lo stile indicato lì è VIETATO, così come le idee dei contenuti scartati. Scegli uno stile diverso e correggi ciò che lui ha scritto nelle note.
SCELTA DELLO STILE: la ricerca porta le TIPOLOGIE di contenuto che si usano per questo tipo di lavoro. In riunione le confrontate TUTTE (nel confronto entrano tutte le tipologie trovate, anche quelle che non diventano una proposta): le ${nProp} proposte usano ${nProp} tipologie diverse (campo "tipologia") e ognuna dice perché quella tipologia serve all'obiettivo. "consigliata" è la proposta con lo stile MIGLIORE per l'obiettivo della richiesta (prenotazioni, vendite, crescita…), per questo cliente e per i mezzi che ha; in "stile_scelto" scrivi quale tipologia ha vinto, perché ha battuto le altre e come si applica. Se servono più contenuti, lo stile scelto può combinare 2-3 tipologie con un ruolo ciascuna.` : ' Sceglie lui: tu non fai partire niente.'}
REGOLA N.1: ogni proposta è un'idea DAVVERO diversa dalle altre (angolo, gancio, formato, struttura) e diversa da tutto ciò che l'agenzia ha già fatto, per questo cliente e per gli altri. Vietate le varianti della stessa idea.
REGOLA N.3: se il lavoro è per il PROFILO PERSONALE DI JOHNNY, lui non gira mai niente: nei reel parla il suo avatar. Nessuna proposta può chiedergli riprese, set o girato. Solo se nella richiesta dice di avere già clip sue, le proposte si costruiscono su quelle clip.
REGOLA N.2: niente fatti inventati. Le idee partono da ciò che è vero del cliente (scheda) e della sua nicchia; ciò che va verificato sul web lo scrivi in "da_verificare".
Se Johnny chiede UN contenuto (un reel, un post, un carosello) le ${nProp} proposte sono ${nProp} idee per quel contenuto. Se chiede PIÙ contenuti o un periodo, sono ${nProp} linee di calendario editoriale diverse (ognuna con i suoi contenuti in sintesi).`,
  `OGGI: ${new Date().toISOString().slice(0, 10)}
CLIENTI DELL'AGENZIA: ${clienti.map((c) => `#${c.id} ${c.nome}${c.nicchia ? ' (' + c.nicchia + ')' : ''}`).join('; ') || 'nessuno'}
${C ? `CLIENTE SELEZIONATO DA JOHNNY: #${C.id} ${C.nome}\n${(C.scheda || '').slice(0, 3000)}` : ''}
${fatte.length ? `\nGIÀ PROPOSTO O FATTO DALL'AGENZIA (vietato riproporre o fare cose simili):\n- ${fatte.join('\n- ')}` : ''}
${precedente ? `\nPROPOSTE PRECEDENTI (Johnny le ha rimandate indietro: portane di nuove):\n${precedente}` : ''}
${(() => { const sv = J(C?.stile_vincente, null); return sv?.tipologia ? `\nSTILE GIÀ SCELTO PER QUESTO PROFILO il ${String(sv.quando || '').slice(0, 10)}: ${sv.tipologia}. ${sv.come_si_applica || ''}\nSe la richiesta è di ROUTINE (contenuti normali, nessun evento, nessuna promozione, nessuna campagna) parti da questo stile senza rifare il confronto e scrivilo in "stile_scelto". Per eventi, promozioni e campagne il confronto tra tipologie si rifà da capo.` : ''; })()}
${studio ? `\nRICERCA DI SOFIA (web, verificata; usa SOLO questi fatti):\n${studio.sintesi || ''}\nSPUNTI:\n${(studio.spunti || []).map((x, i) => `${i + 1}. [${x.tipo || ''}] ${x.cosa || ''}${x.perche_interessa ? ' · interessa perché: ' + x.perche_interessa : ''} (${x.fonte || ''})`).join('\n')}\nDATI DI SETTORE:\n${(studio.dati || []).map((x) => `- ${x.dato} (${x.fonte || ''})`).join('\n')}\nCOSA FA CRESCERE:\n${(studio.cosa_fa_crescere || []).map((x) => '- ' + x).join('\n')}\nTIPOLOGIE DI CONTENUTO TROVATE (da confrontare per scegliere lo stile):\n${(studio.tipologie || []).map((x, i) => `${i + 1}. ${x.nome || ''}: ${x.come_e_fatta || ''} · funziona perché: ${x.perche_funziona || ''} · limiti: ${x.limiti || ''} · esempio: ${x.esempio || ''} (${x.fonte || ''})`).join('\n') || '(nessuna)'}` : ''}

RICHIESTA DI JOHNNY: ${R.richiesta}

Rispondi SOLO JSON:
{"titolo": "titolo breve del lavoro", "cliente_id": numero o null,
 "proposte": [{"titolo": "max 8 parole", "formato": "reel | carosello | post | calendario", "gancio": "la prima frase o immagine che ferma chi scorre", "sintesi": "2 frasi: cosa si vede e perché funziona per questa nicchia", "passi": ["3-4 passaggi del contenuto"], "tipologia": "la tipologia di contenuto su cui si basa (tra quelle della ricerca)", "spunto": "lo spunto della ricerca da cui nasce (se c'è la ricerca)", "tipo_spunto": "novita | tendenza | studio | ... | problema", "fonte": "url della ricerca su cui si basa, o null", "da_verificare": ["fatti da controllare sul web"]}],
 "consigliata": 0,
 "stile_scelto": {"tipologia": "quella che ha vinto (o le 2-3 combinate)", "perche": "perché batte le altre per questo obiettivo", "come_si_applica": "2-3 frasi operative: grafica, tono, struttura dei contenuti"},
 "messaggio": "1-2 frasi di Alba a Johnny"}
"proposte" ha ESATTAMENTE ${nProp} voci.`, { maxTokens: 9000 });
  // nella pagina: il formato come etichetta, il gancio dentro la sintesi
  const scelto = out.stile_scelto?.tipologia ? { tipologia: String(out.stile_scelto.tipologia).slice(0, 200), perche: String(out.stile_scelto.perche || '').slice(0, 500), come_si_applica: String(out.stile_scelto.come_si_applica || '').slice(0, 700) } : null;
  if (scelto) await log(env, null, 'capo', `🧭 riunione #${R.id}: stile scelto «${scelto.tipologia}». ${scelto.perche.slice(0, 180)}`);
  // lo stile che vince resta al cliente: i prossimi lavori di routine partono da lì
  const cidS = Number(out.cliente_id) || R.cliente_id || null;
  if (scelto && cidS) await run(env, 'UPDATE clienti SET stile_vincente=? WHERE id=?', JSON.stringify({ ...scelto, quando: ora(), riunione: R.id }), cidS).catch(__att(() => {}));
  const proposte = (out.proposte || []).slice(0, 10).map((x, k) => ({ ...x, ...(scelto && k === (Number(out.consigliata) || 0) ? { stile_scelto: scelto } : {}), tempi: x.formato || undefined, sintesi: `${x.tipologia ? 'Tipologia: ' + x.tipologia + '. ' : ''}${x.spunto ? 'Nasce da: ' + x.spunto + '. ' : ''}${x.gancio ? 'Gancio: “' + x.gancio + '”. ' : ''}${x.sintesi || ''}${x.fonte ? ' Fonte: ' + x.fonte : ''}` }));
  if (!proposte.length || (!auto && proposte.length < 2)) throw new Error('la riunione non ha prodotto abbastanza proposte');
  await run(env, `UPDATE riunioni SET stato='proposte', titolo=?, verbale=?, proposte=?, consigliata=?, messaggio=?, cliente_id=COALESCE(cliente_id, ?), errore=NULL, blocco_fino=NULL, fine_visiva=?, aggiornato=? WHERE id=?`,
    String(out.titolo || R.titolo).slice(0, 120), '[]', JSON.stringify(proposte), Number(out.consigliata) || 0, String(out.messaggio || ''), Number(out.cliente_id) || null, ora(), ora(), R.id);
  // Johnny approva SOLO il finale: Alba sceglie da sola la proposta che consiglia e fa partire gli uffici.
  // Se la partenza non riesce, le proposte restano lì e sceglie lui (come prima). Con APPROVAZIONI_INTERMEDIE = si torna la scelta a mano.
  // REGOLA DI JOHNNY: la proposta la approva lui (eventualmente scrivendo cosa vuole) prima che parta la produzione.
  // Alba parte da sola solo se Johnny lo imposta (PROPOSTA_AUTO = si).
  if (!(await intermedie(env)) && (await one(env, "SELECT valore FROM impostazioni WHERE chiave='PROPOSTA_AUTO'").catch(__att(() => null)))?.valore === 'si') {
    const k = proposte[Number(out.consigliata) || 0] ? Number(out.consigliata) || 0 : 0;
    try {
      await run(env, "UPDATE riunioni SET stato='avvio' WHERE id=?", R.id);
      const Rn = await one(env, 'SELECT * FROM riunioni WHERE id=?', R.id);
      await scegli(env, Rn, k, '');
      await log(env, null, 'capo', `🚀 riunione #${R.id} finita: Alba è partita da sola con "${String(proposte[k].titolo || '').slice(0, 80)}". Johnny approva solo il risultato finale`);
      await inviaPush(env, '🚀 Lavoro partito', `"${String(proposte[k].titolo || out.titolo || R.richiesta).slice(0, 70)}": ti avviso quando è pronto da approvare`, `#/riunione/${R.id}`).catch(__att(() => {}));
      return;
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; await run(env, "UPDATE riunioni SET stato='proposte' WHERE id=? AND stato='avvio'", R.id); await log(env, null, 'capo', `⚠️ riunione #${R.id}: non sono riuscita a partire da sola (${String(e?.message || e).slice(0, 160)}): scegli tu la proposta`, 'warn'); }
  }
  await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'assistant', `${out.messaggio || 'Riunione finita.'} Le ${proposte.length} proposte sono qui: #/riunione/${R.id}`, ora());
  await log(env, null, 'capo', `📋 riunione #${R.id} finita: ${proposte.length} proposte, approva tu quella da produrre (puoi scrivere cosa cambiare)`);
  await inviaPush(env, '📋 Proposte pronte', `"${String(out.titolo || R.titolo || R.richiesta).slice(0, 70)}": approva la proposta e parte la produzione`, `#/riunione/${R.id}`).catch(__att(() => {}));
  await inviaPush(env, '📋 Proposte pronte', `${proposte.length} idee per "${String(out.titolo || R.richiesta).slice(0, 60)}": scegline una`, `#/riunione/${R.id}`).catch(__att(() => {}));
}

// PASSO 2: Johnny ha scelto. Alba scrive il piano di produzione SOLO per quell'idea.
async function pianoPerScelta(env, R, P, modifica) {
  const cfg = chi(await configurazione(env), { area: 'riunioni', agente: 'capo', cliente_id: R.cliente_id });
  const C = R.cliente_id ? await cliente(env, R.cliente_id) : null;
  const out = await S.claude(cfg, `Sei Alba, Direttrice di AGENZIA MOMENTO AI. Johnny ha scelto UNA proposta della riunione: scrivi il piano di produzione per i reparti, solo per quell'idea.
ORDINE DI LAVORO OBBLIGATO: 1) ricerca sul web dei fatti veri (Sofia) e dei video/post di riferimento della nicchia e dello stile; 2) Nora scrive il copione dalla ricerca, senza inventare nulla e senza chiedere l'approvazione di Johnny; 3) produzione del contenuto (reel, carosello o post); 4) Johnny approva solo il risultato finale.
Nei brief scrivi sempre: "usa solo fatti trovati nella ricerca o nella scheda del cliente; niente numeri, prezzi, premi o date inventati" e "il contenuto deve essere diverso da quelli già fatti".

${REGOLE_PIANO}

${regoleSettore(C?.nicchia, C?.nome, R.richiesta)}`,
  `${C ? `CLIENTE: #${C.id} ${C.nome}\n${(C.scheda || '').slice(0, 3000)}\n` : ''}RICHIESTA ORIGINALE DI JOHNNY: ${R.richiesta}
PROPOSTA SCELTA: ${JSON.stringify(P)}${modifica ? `\nMODIFICHE DI JOHNNY (da rispettare alla lettera): ${modifica}` : ''}
${(() => { const st = J(R.ricerca, null); if (!st) return ''; const pb = (st.spunti || []).find((x) => P.fonte && x.fonte === P.fonte);
  return `\nRICERCA GIÀ FATTA DA SOFIA (mettila nei brief: obiettivo crescita dei follower, il contenuto sviluppa questo spunto citando solo questi fatti):\nQUADRO: ${st.sintesi || ''}\nSPUNTO: ${P.spunto || pb?.cosa || ''}\nPERCHÉ INTERESSA: ${pb?.perche_interessa || ''}\nFONTE: ${P.fonte || pb?.fonte || ''}\nDATI DI SETTORE: ${(st.dati || []).slice(0, 5).map((x) => x.dato + ' (' + (x.fonte || '') + ')').join('; ')}\nTIPOLOGIE CONFRONTATE IN RIUNIONE: ${(st.tipologie || []).map((x) => x.nome).filter(Boolean).join(', ')}`; })()}
${P.stile_scelto ? `STILE SCELTO IN RIUNIONE: ${P.stile_scelto.tipologia}. PERCHÉ: ${P.stile_scelto.perche} COME SI APPLICA: ${P.stile_scelto.come_si_applica}` : P.tipologia ? `STILE SCELTO IN RIUNIONE: ${P.tipologia}` : ''}
IL BRIEFING: dopo la scelta dello stile fate il briefing per gli uffici. Il "brief" di "post", le "note" di "avatar" e il "prompt" di "reel" sono quel briefing e hanno SEMPRE queste voci, in quest'ordine: OBIETTIVO (cosa deve fare chi guarda) · PUBBLICO (a chi parliamo) · STILE SCELTO E PERCHÉ (la tipologia vincente e le altre scartate in una riga) · COME SI APPLICA (grafica, tono, struttura) · PIANO DEI CONTENUTI (per ognuno: tipo, idea, leva; tutti diversi) · DATI VERI DA USARE (solo quelli della richiesta o della copertina) · DA EVITARE.

Rispondi SOLO JSON: {"piano": ${SCHEMA_PIANO}, "messaggio": "1 frase: cosa parte"}`, { maxTokens: 8000 });
  if (!out.piano) throw new Error('piano non prodotto');
  return out;
}

// ------------------------------------------------------------------ riunione operativa settimanale
async function numeri(env) {
  const da = new Date(Date.now() - 7 * 864e5).toISOString();
  const q = (sql, ...a) => all(env, sql, ...a).catch(__att(() => []));
  const [inc, perAg, cont, reel, piani, nuovi, errori, attesa, riu] = await Promise.all([
    q('SELECT stato, COUNT(*) AS n FROM incarichi WHERE aggiornato > ? GROUP BY stato', da),
    q("SELECT agente, COUNT(*) AS n FROM incarichi WHERE aggiornato > ? AND stato IN ('fatto','da_approvare','approvato') GROUP BY agente", da),
    q('SELECT stato, COUNT(*) AS n FROM contenuti WHERE aggiornato > ? GROUP BY stato', da),
    q('SELECT stato, COUNT(*) AS n FROM lavori WHERE aggiornato > ? GROUP BY stato', da),
    q('SELECT stato, COUNT(*) AS n FROM piani WHERE aggiornato > ? GROUP BY stato', da),
    q('SELECT nome, nicchia FROM clienti WHERE creato > ?', da),
    q("SELECT agente, messaggio FROM registro WHERE livello='errore' AND quando > ? ORDER BY id DESC LIMIT 15", da),
    q("SELECT i.agente, i.titolo, i.stato, k.nome AS cliente FROM incarichi i LEFT JOIN clienti k ON k.id=i.cliente_id WHERE i.stato IN ('in_coda','in_corso','errore','da_approvare') ORDER BY i.id LIMIT 30"),
    q("SELECT titolo, stato FROM riunioni WHERE tipo='richiesta' AND creato > ?", da),
  ]);
  const ufficio = (a) => SQUADRA[agId(a)]?.u || 'video';
  const perUfficio = {};
  for (const r of perAg) perUfficio[ufficio(r.agente)] = (perUfficio[ufficio(r.agente)] || 0) + r.n;
  return { periodo: `${da.slice(0, 10)} → ${new Date().toISOString().slice(0, 10)}`, incarichi: inc, fatti_per_ufficio: perUfficio, contenuti: cont, reel, piani, clienti_nuovi: nuovi, errori, in_sospeso: attesa, richieste_di_johnny: riu };
}

async function svolgiSettimanale(env, cfg, R) {
  const N = await numeri(env);
  const out = await S.claude(cfg, `Sei il verbale della RIUNIONE OPERATIVA SETTIMANALE dei capireparto di AGENZIA MOMENTO AI, in direzione, guidata dalla Direttrice Alba.
Si parla dell'andamento dell'agenzia nella settimana appena passata, usando SOLO i numeri forniti (non inventarne altri: se un dato manca, dillo).
CAPIREPARTO:
${squadraTesto()}
Ogni capo fa il punto del suo reparto (fatto, problemi, cosa farà la prossima settimana), poi si decidono priorità e cose da chiedere a Johnny.`,
  `NUMERI DELLA SETTIMANA (dal sistema): ${JSON.stringify(N)}

Rispondi SOLO JSON:
{"titolo": "Riunione operativa settimana ...",
 "sintesi": "3-4 frasi per Johnny: come è andata la settimana",
 "numeri": [{"etichetta": "...", "valore": "..."}],
 "reparti": [{"ufficio": "...", "capo": "nome", "fatto": "...", "problemi": "... o nessuno", "prossima_settimana": "..."}],
 "decisioni": ["..."], "priorita": ["le 3-5 priorità della settimana"], "per_johnny": ["cosa serve da Johnny: approvazioni, materiali, decisioni"],
 "verbale": [{"chi": "id del capo (${SETTIMANALE.join(', ')})", "testo": "intervento di 1-3 frasi"}],
 "messaggio": "messaggio di Alba a Johnny in 2 frasi"}`, { maxTokens: 10000 });
  const fine = ora(); // niente sala meeting
  await run(env, `UPDATE riunioni SET stato='report', titolo=?, verbale=?, report=?, messaggio=?, errore=NULL, blocco_fino=NULL, fine_visiva=?, aggiornato=? WHERE id=?`,
    String(out.titolo || 'Riunione operativa settimanale').slice(0, 120), JSON.stringify(out.verbale || []), JSON.stringify({ ...out, verbale: undefined, dati: N }), String(out.messaggio || ''), fine, ora(), R.id);
  await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'assistant', `${out.messaggio || 'Riunione operativa finita.'} Il report è qui: #/riunione/${R.id}`, ora());
  await log(env, null, 'capo', `📊 riunione operativa #${R.id} finita: report pronto`);
}

export async function convocaSettimanale(env, manuale = false) {
  const aperta = await one(env, "SELECT id FROM riunioni WHERE tipo='settimanale' AND stato='in_corso'");
  if (aperta) return aperta.id;
  const r = await one(env, `INSERT INTO riunioni (tipo, stato, partecipanti, titolo, creato, aggiornato) VALUES ('settimanale','in_corso',?,?,?,?) RETURNING id`,
    JSON.stringify(SETTIMANALE), 'Riunione operativa settimanale', ora(), ora());
  await log(env, null, 'capo', `🗓️ riunione operativa settimanale #${r.id} in direzione${manuale ? ' (convocata da Johnny)' : ''}`);
  return r.id;
}


// cron: svolge le riunioni aperte (la settimanale la apre il primo comando della settimana)
export async function avanzaRiunioni(env) {
  await schemaRiunioni(env);
  const adesso = ora();
  // una partenza automatica interrotta a metà (worker fermato) non lascia la riunione bloccata: torna alle proposte da scegliere
  await run(env, "UPDATE riunioni SET stato='proposte' WHERE stato='avvio' AND aggiornato < ?", new Date(Date.now() - 10 * 60e3).toISOString()).catch(__att(() => {}));
  // proposte approvate da Johnny: si producono qui, una alla volta, fuori dal clic
  // partenza interrotta (worker fermato a metà): se la serie dei post esiste già è partita, altrimenti si riprova
  for (const D of await all(env, "SELECT id FROM riunioni WHERE stato='produco' AND aggiornato < ?", new Date(Date.now() - 15 * 60e3).toISOString()).catch(__att(() => []))) {
    const fatto = await one(env, 'SELECT id FROM post_lavori WHERE riunione_id=? LIMIT 1', D.id).catch(__att(() => null));
    await run(env, "UPDATE riunioni SET stato=?, aggiornato=? WHERE id=? AND stato='produco'", fatto ? 'decisa' : 'da_avviare', ora(), D.id);
  }
  for (const D of await all(env, "SELECT * FROM riunioni WHERE stato='da_avviare' ORDER BY id LIMIT 2").catch(__att(() => []))) {
    // stato 'produco' mentre parte: le proposte NON ricompaiono in Approvazioni e un secondo clic non fa partire niente
    const Rd = await one(env, "UPDATE riunioni SET stato='produco', aggiornato=? WHERE id=? AND stato='da_avviare' RETURNING *", ora(), D.id);
    if (!Rd) continue;
    try { await scegli(env, Rd, Number(Rd.scelta) || 0, Rd.modifica || ''); }
    catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; await run(env, "UPDATE riunioni SET stato='da_avviare', errore=?, aggiornato=? WHERE id=?", String(e.message || e).slice(0, 300), ora(), D.id); await log(env, null, 'capo', `⚠️ produzione della richiesta #${D.id} non partita: ${String(e.message || e).slice(0, 200)} (riprovo)`, 'warn'); }
  }
  const aperte = await all(env, "SELECT * FROM riunioni WHERE stato='in_corso' AND (blocco_fino IS NULL OR blocco_fino < ?) ORDER BY id LIMIT 2", adesso);
  if (!aperte.length) return;
  const cfg = await configurazione(env);
  await Promise.allSettled(aperte.map(async (R0) => {
    const R = await one(env, "UPDATE riunioni SET blocco_fino=?, tentativi=tentativi+1, aggiornato=? WHERE id=? AND stato='in_corso' AND (blocco_fino IS NULL OR blocco_fino < ?) RETURNING *",
      new Date(Date.now() + 10 * 60e3).toISOString(), ora(), R0.id, adesso);
    if (!R) return;
    const cfgR = chi(cfg, { area: 'riunioni', agente: 'capo', cliente_id: R.cliente_id });
    try { if (R.tipo === 'settimanale') await svolgiSettimanale(env, cfgR, R); else await svolgiRichiesta(env, cfgR, R); }
    catch (e) {
      const msg = String(e?.message || e).slice(0, 400);
      const credito = /credit balance|billing|ATTESA_CERVELLO/i.test(msg);
      const stop = !credito && (R.tentativi >= 3 || /manca la chiave/.test(msg));
      await run(env, 'UPDATE riunioni SET stato=?, errore=?, blocco_fino=?, tentativi=?, aggiornato=? WHERE id=?', stop ? 'errore' : 'in_corso',
        /ATTESA_CERVELLO/.test(msg) ? 'In attesa del cervello (Claude in abbonamento)' : credito ? 'Credito Claude esaurito: la riunione riparte da sola quando lo ricarichi' : msg,
        stop ? null : new Date(Date.now() + (/ATTESA_CERVELLO/.test(msg) ? 0.6 : credito ? 10 : 2) * 60e3).toISOString(), credito ? 0 : R.tentativi, ora(), R.id);
      if (!/ATTESA_CERVELLO/.test(msg)) await log(env, null, 'capo', credito ? '⏸️ riunione in pausa: credito Claude esaurito' : `${stop ? '❌' : '⚠️'} riunione #${R.id}: ${msg}`, stop || credito ? 'errore' : 'warn');
    }
  }));
}

// ------------------------------------------------------------------ Johnny sceglie
async function scegli(env, R, indice, modifica) {
  const proposte = J(R.proposte, []);
  const P = proposte[indice];
  if (!P) throw new Error('proposta non trovata');
  let piano = P.piano || {}, messaggio = `Perfetto, parto con "${P.titolo}".`;
  if (!P.piano) { const o = await pianoPerScelta(env, R, P, modifica); piano = o.piano; messaggio = o.messaggio || messaggio; }
  else if (modifica) {
    const cfg = chi(await configurazione(env), { area: 'riunioni', agente: 'capo', cliente_id: R.cliente_id });
    const out = await S.claude(cfg, `Sei Alba, Direttrice di AGENZIA MOMENTO AI. Johnny ha scelto una proposta della riunione ma vuole delle modifiche. Aggiorna il piano rispettando ESATTAMENTE le sue modifiche e lo stesso formato. Agenti disponibili per gli incarichi: ${DELEGABILI.join(', ')}.`,
      `RICHIESTA ORIGINALE: ${R.richiesta}\nPROPOSTA SCELTA: ${JSON.stringify(P)}\nMODIFICHE DI JOHNNY: ${modifica}\n\nRispondi SOLO JSON: {"piano": {stesso formato del piano}, "messaggio": "conferma breve a Johnny di cosa parte"}`, { maxTokens: 10000 });
    piano = out.piano || piano; messaggio = out.messaggio || messaggio;
  }
  const origine = `Deciso nella riunione #${R.id} dei capireparto (proposta "${P.titolo}")${modifica ? '. Modifiche di Johnny: ' + modifica : ''}.`;
  const esito = await eseguiPiano(env, piano, R.richiesta, R.cliente_id, origine, R.id);
  await run(env, "UPDATE riunioni SET stato='decisa', scelta=?, modifica=?, esito=?, aggiornato=? WHERE id=?", indice, modifica || null, JSON.stringify({ ...esito, piano }), ora(), R.id);
  await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'assistant', messaggio, ora());
  if (piano.note_gestionale) await log(env, null, 'gestionale', '🗄️ dalla riunione: ' + String(piano.note_gestionale).slice(0, 200), 'warn');
  return { messaggio, ...esito };
}

// ------------------------------------------------------------------ API
export async function apiRiunioni(req, env, p, m, json) {
  await schemaRiunioni(env);
  const corpo = () => req.json().catch(__att(() => ({})));
  if (p === '/api/capo' && m === 'POST') {
    const d = await corpo();
    if (String(d.testo || '').trim().length < 3) return json({ errore: 'scrivi la richiesta' }, 400);
    return json(await chiediDirettrice(env, String(d.testo).trim().slice(0, 8000), Number(d.cliente_id) || null));
  }
  if (p === '/api/riunioni' && m === 'GET') {
    const adesso = ora();
    const L = await all(env, `SELECT r.id, r.tipo, r.stato, r.titolo, r.richiesta, r.partecipanti, r.messaggio, r.consigliata, r.scelta, r.errore, r.fine_visiva, r.creato, r.aggiornato, k.nome AS cliente
      FROM riunioni r LEFT JOIN clienti k ON k.id=r.cliente_id ORDER BY r.id DESC LIMIT 60`);
    return json(L.map((r) => ({ ...r, partecipanti: J(r.partecipanti, []), in_sala: r.stato === 'in_corso' || (r.fine_visiva && r.fine_visiva > adesso) })));
  }
  if (p === '/api/riunioni/settimanale' && m === 'POST') return json({ id: await convocaSettimanale(env, true) });
  const mm = p.match(/^\/api\/riunioni\/(\d+)(?:\/(scegli|rifai|rispondi))?$/);
  if (!mm) return null;
  const R = await one(env, 'SELECT r.*, k.nome AS cliente FROM riunioni r LEFT JOIN clienti k ON k.id=r.cliente_id WHERE r.id=?', mm[1]);
  if (!R) return json({ errore: 'riunione non trovata' }, 404);
  if (m === 'GET' && !mm[2]) return json({ ...R, partecipanti: J(R.partecipanti, []), verbale: J(R.verbale, []), proposte: J(R.proposte, []), report: J(R.report), esito: J(R.esito), domande: J(R.domande, null), nomi: NOME });
  // Johnny risponde alle domande di Claude (o dice di partire lo stesso): le risposte entrano nella richiesta e la riunione parte
  if (m === 'POST' && mm[2] === 'rispondi') {
    if (R.stato !== 'domande') return json({ errore: 'questa richiesta non aspetta risposte' }, 409);
    const d = await corpo(), D = J(R.domande, {}) || {};
    const risposte = (D.domande || []).map((_, i) => String((d.risposte || [])[i] || '').trim().slice(0, 600));
    const coppie = (D.domande || []).map((dom, i) => risposte[i] ? `- ${dom}\n  RISPOSTA DI JOHNNY: ${risposte[i]}` : null).filter(Boolean);
    const richiesta = String(R.richiesta || '') + (coppie.length ? `\n\nCHIARIMENTI DI JOHNNY (vincolanti, valgono più di ogni altra supposizione):\n${coppie.join('\n')}` : '\n\n(Johnny ha detto di partire senza rispondere alle domande: decidi tu con buon senso e scrivi nelle proposte cosa hai supposto.)');
    await run(env, "UPDATE riunioni SET stato='in_corso', richiesta=?, domande=?, errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?", richiesta.slice(0, 9000), JSON.stringify({ ...D, risposte }), ora(), R.id);
    return json({ ok: true });
  }
  if (m === 'POST' && mm[2] === 'scegli') {
    const d = await corpo(), idx = Number(d.indice) || 0;
    if (R.stato === 'avvio') return json({ errore: 'Alba sta facendo partire la proposta consigliata proprio adesso: tra qualche secondo puoi cambiarla da qui' }, 409);
    if (R.stato === 'decisa') {
      if (idx === R.scelta && !String(d.modifica || '').trim()) return json({ messaggio: 'È già questa la proposta partita.' });
      const es = J(R.esito, {}) || {};
      if (es.reel) { const L = await one(env, 'SELECT stato, fase FROM lavori WHERE id=?', es.reel).catch(__att(() => null)); if (L && !['errore', 'annullato'].includes(L.stato)) return json({ errore: 'Il reel di questa scelta è già in montaggio: annullalo da In lavorazione, poi scegli l’altra proposta' }, 400); }
      const P0 = await all(env, 'SELECT id, stato, contenuti FROM post_lavori WHERE riunione_id=?', R.id).catch(__att(() => []));
      const tocca = P0.filter((x) => !(J(x.contenuti, {})?.post || []).some((y) => y.finale === 'approvato' || y.ig_id));
      if (P0.length && tocca.length < P0.length) return json({ errore: 'Hai già approvato contenuti di questa scelta: per cambiare strada rilancia la richiesta da Nuovo' }, 400);
      for (const x of tocca) await run(env, 'DELETE FROM post_lavori WHERE id=?', x.id);
      if (es.piano) await run(env, "DELETE FROM avatar_piani WHERE id=? AND (video IS NULL OR video='[]' OR video='null')", es.piano).catch(__att(() => {}));
      for (const i of es.incarichi || []) await run(env, "UPDATE incarichi SET stato='annullato', aggiornato=? WHERE id=? AND stato<>'fatto'", ora(), i).catch(__att(() => {}));
      await run(env, "UPDATE riunioni SET stato='da_avviare', scelta=?, modifica=?, aggiornato=? WHERE id=?", idx, String(d.modifica || '').trim().slice(0, 3000) || null, ora(), R.id);
      await log(env, null, 'capo', `🔁 riunione #${R.id}: Johnny cambia proposta (da ${Number(R.scelta) + 1} a ${idx + 1}): fermati ${tocca.length} lavori della scelta precedente, parte la nuova`);
      return json({ ok: true, messaggio: 'Cambiata: la nuova produzione parte entro un minuto.' });
    }
    if (R.stato === 'da_avviare' || R.stato === 'produco') return json({ ok: true, messaggio: 'Approvata: la produzione sta partendo.' });
    if (R.stato !== 'proposte') return json({ errore: 'la riunione non è ancora finita' }, 400);
    // si registra la scelta e si risponde subito: la produzione parte in background (il giro successivo), mai due volte
    const ok = await one(env, "UPDATE riunioni SET stato='da_avviare', scelta=?, modifica=?, blocco_fino=NULL, aggiornato=? WHERE id=? AND stato='proposte' RETURNING id", idx, String(d.modifica || '').trim().slice(0, 3000) || null, ora(), R.id);
    if (ok) await log(env, null, 'capo', `✅ Johnny ha approvato la proposta ${idx + 1} della richiesta #${R.id}${d.modifica ? ' con le sue modifiche' : ''}: parte la produzione`);
    return json({ ok: true, messaggio: 'Approvata: la produzione parte entro un minuto.' });
  }
  if (m === 'POST' && mm[2] === 'rifai') {
    const d = await corpo();
    const prima = J(R.proposte, []).map((x, i) => `${i + 1}. ${x.titolo}: ${x.sintesi}`).join('\n');
    await run(env, "UPDATE riunioni SET stato='chiusa', aggiornato=? WHERE id=?", ora(), R.id);
    const nuova = await one(env, `INSERT INTO riunioni (tipo, stato, richiesta, cliente_id, partecipanti, titolo, esito, creato, aggiornato) VALUES ('richiesta','in_corso',?,?,?,?,?,?,?) RETURNING id`,
      R.richiesta + (d.nota ? `\n\nINDICAZIONI DI JOHNNY PER LA NUOVA RIUNIONE: ${String(d.nota).slice(0, 2000)}` : ''), R.cliente_id, JSON.stringify(PER_RICHIESTA), R.titolo, JSON.stringify({ rifai_da: prima }), ora(), ora());
    await run(env, 'INSERT INTO chat (canale, ruolo, testo, quando) VALUES (?,?,?,?)', 'capo', 'assistant', 'Va bene, riconvoco i capireparto con le tue indicazioni.', ora());
    return json({ id: nuova.id });
  }
  if (m === 'DELETE') { await run(env, 'DELETE FROM riunioni WHERE id=?', R.id); return json({ ok: true }); }
  return null;
}

// CAMPIONE BOCCIATO → SI RIPARTE DA SOLI. Johnny ha scartato tutti i contenuti di prova: nuova ricerca (stili diversi), nuova riunione, nuovo campione.
// Lui non deve rilanciare niente. Dopo 3 stili bocciati di fila ci si ferma e gli si chiede cosa non va: oltre sarebbe solo spesa.
export async function ripartiDaCampioneBocciato(env, P, Ct) {
  const Rv = P.riunione_id ? await one(env, 'SELECT * FROM riunioni WHERE id=?', P.riunione_id).catch(__att(() => null)) : null;
  const base = String(Rv?.richiesta || String(P.brief || '').replace(/^CAMPIONE DI STILE:[^.]*\.[^.]*\.[^.]*\.\s*/, '')).trim();
  const giri = (base.match(/CAMPIONE BOCCIATO DA JOHNNY/g) || []).length + 1;
  const attesa = await all(env, "SELECT id FROM post_lavori WHERE campione_di=? AND stato='attesa'", P.id).catch(__att(() => []));
  if (giri > 3) {
    await log(env, null, 'capo', `🛑 campione #${P.id}: terzo stile bocciato di fila. Mi fermo: serve una tua indicazione su cosa non va (scrivila in Nuovo insieme alla richiesta)`, 'warn');
    await inviaPush(env, '🛑 Tre stili bocciati', 'Mi fermo qui: dimmi cosa non va e riparto con le tue indicazioni', '#/lavorazione').catch(__att(() => {}));
    return null;
  }
  const C = P.cliente_id ? await cliente(env, P.cliente_id) : null, sv = J(C?.stile_vincente, null);
  const scartati = (Ct.post || []).map((y) => `«${String(y.titolo || '').slice(0, 70)}»`).join(', ');
  const note = [...(Ct.correzioni || []), ...(Ct.post || []).map((y) => y.nota_scarto).filter(Boolean)].map((x) => String(x).replace(/[\[\]\n]/g, ' ').slice(0, 300));
  // la nota va PRIMA dei blocchi tra parentesi (calendario, stile): così restano interi in fondo alla richiesta
  const nota = `\nCAMPIONE BOCCIATO DA JOHNNY (tentativo ${giri}): ha scartato tutti i contenuti di prova${sv?.tipologia ? `, fatti con lo stile «${String(sv.tipologia).replace(/[\[\]\n]/g, ' ').slice(0, 160)}»` : ''}. Idee scartate: ${scartati || 'tutte'}.${note.length ? ` Sue note: ${note.join(' / ')}.` : ''} Serve un'altra strada: nuova ricerca, stile diverso, idee diverse.`;
  const k = base.indexOf('\n['), richiesta = k >= 0 ? base.slice(0, k) + nota + base.slice(k) : base + nota;
  const r = await one(env, `INSERT INTO riunioni (tipo, stato, richiesta, cliente_id, partecipanti, titolo, creato, aggiornato) VALUES ('richiesta','in_corso',?,?,?,?,?,?) RETURNING id`,
    richiesta, P.cliente_id || Rv?.cliente_id || null, JSON.stringify(PER_RICHIESTA), ('Nuovo tentativo: ' + String(Rv?.titolo || base.split('\n')[0])).slice(0, 80), ora(), ora());
  // i blocchi fermi del vecchio tentativo non servono più: la nuova riunione ricrea campione e resto della serie
  for (const a of attesa) await run(env, 'DELETE FROM post_lavori WHERE id=? AND stato=\'attesa\' AND contenuti IS NULL', a.id);
  if (C?.id) await run(env, 'UPDATE clienti SET stile_vincente=NULL WHERE id=?', C.id).catch(__att(() => {}));
  await log(env, null, 'capo', `🔁 campione #${P.id} bocciato: riparto da sola con una nuova ricerca e un altro stile (riunione #${r.id}, tentativo ${giri} di 3)`);
  await inviaPush(env, '🔁 Riparto da capo', 'Campione scartato: nuova ricerca e nuovo stile, ti porto altri 3 contenuti di prova', '#/lavorazione').catch(__att(() => {}));
  return r.id;
}
