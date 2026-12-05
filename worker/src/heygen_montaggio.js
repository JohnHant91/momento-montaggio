// MONTAGGIO CON HEYGEN (Johnny, 4 dic 2026: "il collegamento all'agenzia sul montaggio lo fa HeyGen").
// I reel con l'avatar di Johnny non passano più da montatore e revisore: il Video Agent di HeyGen fa avatar + montaggio
// in un colpo solo, nello stile del reel di riferimento scelto da Johnny (etichette a pillola, scene grafiche blu notte
// e bianco caldo, parole cinetiche, sottotitoli in pillola), coi colori del profilo. Il video finito entra nell'app come
// un reel montato e va in Approvazioni. Niente chiamate a Claude: costa solo crediti HeyGen.
import { J, log, one, ora, run } from './db.js';
import { regoleReel } from './regole_reel.js';
import { REGOLE_SMM } from './regolamento.js';

const API = 'https://api.heygen.com';
export const usaHeygen = (cfg) => String(cfg.MONTAGGIO_HEYGEN || 'si') !== 'no' && !!cfg.HEYGEN_API_KEY;

const STILE = `STILE DEL MONTAGGIO (copialo fedelmente, è un reel educativo da creator italiano, ~35 secondi, 9:16):
1) APERTURA (0-4 s): l'avatar a mezzo busto parla in camera; sul petto compaiono, una sotto l'altra, 2-3 etichette a pillola: la prima grande con sfondo ARANCIONE #FF6B1A e testo blu notte in maiuscolo (il titolo del reel), sotto pillole bianco caldo #FBF6EE con bordo blu notte e testo blu notte (sottotitoli brevi del tema).
2) ALTERNANZA: il video alterna l'avatar (con pillole/etichette che compaiono sopra di lui) a SCENE GRAFICHE A TUTTO SCHERMO in motion graphics:
   - scene su sfondo BLU NOTTE #14213D con griglia di puntini sottile: titolo a pillola arancione in alto, schede/riquadri con elenchi numerati (pallini arancioni con il numero), icone a linea, schemi semplici che spiegano il concetto;
   - scene su sfondo BIANCO CALDO #FBF6EE con cerchi colorati pieni (arancione e blu) e PAROLE CINETICHE GIGANTI in maiuscolo arancione con contorno blu notte che entrano a scatto, con una pillola blu notte sotto con la frase chiave.
   Un cambio visivo ogni 2-3 secondi.
3) SOTTOTITOLI: in basso, in carattere monospazio, minuscolo, bianco dentro una pillola blu notte, poche parole per volta sincronizzate col parlato.
4) Quando dice numeri, passi o valori mostrali grandi a schermo in una pillola arancione.
5) Chiusura: scena grafica con il riepilogo dei punti e l'invito detto nel testo.
OBIETTIVO: il reel deve andare virale e far crescere il profilo. Quindi: il primo fotogramma ha già il titolo grande leggibile senza audio (niente intro, niente saluti), il gancio si capisce entro 1,5 secondi, mai più di 2-3 secondi senza un cambio visivo, l'ultima scena chiude netta e si ricollega all'inizio (loop) così chi guarda lo rivede, e l'invito finale detto nel testo compare anche scritto.
REGOLE FISSE DI QUALITÀ (Johnny, 4 dic 2026, dopo i primi reel):
- SOTTOTITOLI SEMPRE ACCESI dall'inizio alla fine, anche sopra le scene grafiche: pillola blu notte con testo bianco leggibile da telefono, 2-4 parole per volta, posizionati tra il 68% e l'80% dell'altezza (mai nel 20% in basso).
- TITOLO DEL GANCIO GRANDE dal primo fotogramma: 2 righe in maiuscolo che occupano circa i due terzi della larghezza, leggibili subito.
- ZONE SICURE di Instagram: nessuna scritta nel 15% in alto, nel 20% in basso e a meno del 8% dai bordi laterali; nessuna scritta tagliata dal bordo.
- MAI due scritte sovrapposte, mai testo doppio o "fantasma" dietro un altro testo.
- Ogni scena grafica ILLUSTRA la frase detta in quel momento (schema, icona, numero, oggetto): niente forme astratte o scene vuote senza significato.
- Testi a schermo mai più piccoli di quelli dei sottotitoli.
- Ultima scena: riepilogo dei punti + invito scritto grande, e chiusura che si ricollega al titolo iniziale (loop).
Regole: tutto in ITALIANO, niente testi in inglese, niente loghi, niente watermark, mai il nero come colore principale. Grafiche sempre in tema con quello che si dice.
TESTO: l'avatar dice una versione di 30-35 secondi (75-85 parole) del testo qui sotto: mantieni il gancio iniziale, i passi/numeri e la chiusura, togli le ripetizioni, NON aggiungere informazioni nuove o numeri inventati. Italiano naturale e parlato.`;

export function promptHeygen(titolo, testo, regole = []) {
  const extra = (regole || []).map((r) => r.regola).filter(Boolean);
  const droni = /\bdron/i.test(`${titolo} ${testo}`);
  return `Instagram Reel verticale 9:16 in italiano, con il mio avatar (digital twin) come presentatore. Titolo del reel: "${String(titolo || '').toUpperCase()}".\n\n${REGOLE_SMM}\n\n${STILE}${droni ? '\nNiente smartphone nelle immagini: si parla di droni.' : ''}${extra.length ? '\nREGOLE FISSE DATE DA JOHNNY (valgono per ogni reel):\n- ' + extra.join('\n- ') : ''}\n\nTesto di partenza: "${String(testo || '').slice(0, 6000)}"`;
}

async function hg(cfg, metodo, percorso, corpo) {
  const r = await fetch(API + percorso, { method: metodo, headers: { 'x-api-key': cfg.HEYGEN_API_KEY, accept: 'application/json', ...(corpo ? { 'content-type': 'application/json' } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`HeyGen ${r.status}: ${String(d?.error?.message || d?.message || JSON.stringify(d)).slice(0, 200)}`);
  return d?.data ?? d;
}

// true = reel pronto (montaggio fatto); false = ancora in lavorazione su HeyGen
// crediti HeyGen finiti: il reel aspetta il rinnovo del piano (il 19 del mese, o HEYGEN_RINNOVO) e riparte da solo
function rinnovo(cfg) {
  if (cfg.HEYGEN_RINNOVO) return new Date(cfg.HEYGEN_RINNOVO).toISOString();
  const d = new Date(); const r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + (d.getUTCDate() >= 19 ? 1 : 0), 19, 6));
  return r.toISOString();
}
const senzaCrediti = (e) => /402|credit|insufficient|quota|balance|crediti/i.test(String(e?.message || e));

export async function faseHeygen(env, cfg, L) {
  try { return await _faseHeygen(env, cfg, L); } catch (e) {
    if (!senzaCrediti(e)) throw e;
    const m = J(L.montaggio, null) || {};
    if (!m.heygen?.video_url) m.heygen = {}; // reel non ancora fatto: si riparte; reel da modificare: si tiene e si modifica dopo il rinnovo
    m.stato = 'heygen';
    const quando = rinnovo(cfg);
    await run(env, 'UPDATE lavori SET montaggio=?, blocco_fino=?, aggiornato=? WHERE id=?', JSON.stringify(m), quando, ora(), L.id);
    await log(env, L.id, 'editor', `⏸️ crediti HeyGen finiti: il reel riparte da solo il ${quando.slice(0, 10)} col rinnovo del piano`, 'warn');
    return 'crediti';
  }
}

async function _faseHeygen(env, cfg, L) {
  const m = J(L.montaggio, null) || {};
  const h = m.heygen || {};
  const salva = () => run(env, 'UPDATE lavori SET montaggio=?, aggiornato=? WHERE id=?', JSON.stringify(m), ora(), L.id);
  if (!h.session) {
    const pr = String(L.prompt || '');
    const titolo = (pr.match(/Titolo: (.*?)\. Gancio:/) || pr.match(/Titolo: ([^\n]*)/) || [])[1] || '';
    const testo = (pr.match(/Testo detto: ([^\n]*)/) || [])[1] || '';
    if (!testo) throw new Error('reel HeyGen senza "Testo detto" nel prompt');
    const d = await hg(cfg, 'POST', '/v3/video-agents', { prompt: promptHeygen(titolo, testo, await regoleReel(env)), mode: 'generate', avatar_id: cfg.HEYGEN_AVATAR || undefined, voice_id: cfg.HEYGEN_VOCE || undefined, orientation: 'portrait' });
    m.heygen = { session: d.session_id, video_id: d.video_id || null, creato: ora() };
    m.stato = 'heygen';
    await salva();
    await log(env, L.id, 'editor', `🎬 montaggio affidato a HeyGen (Video Agent): "${titolo}"`);
    return false;
  }
  if (!h.video_url) {
    const s = await hg(cfg, 'GET', `/v3/video-agents/${h.session}`);
    if (s.status === 'failed') throw new Error(`HeyGen: generazione fallita${s.error ? ' (' + String(s.error?.message || s.error).slice(0, 150) + ')' : ''}`);
    h.video_id = s.video_id || h.video_id;
    if (!h.video_id) return false;
    const v = await hg(cfg, 'GET', `/v3/videos/${h.video_id}`);
    if (v.status === 'failed') throw new Error(`HeyGen: video fallito${v.failure_message ? ' (' + String(v.failure_message).slice(0, 150) + ')' : ''}`);
    if (v.status !== 'completed' || !v.video_url) { m.heygen = h; await salva(); return false; }
    Object.assign(h, { video_url: v.video_url, thumbnail_url: v.thumbnail_url || null, durata: v.duration || null });
    m.heygen = h;
  }
  // MODIFICHE CHIESTE DA JOHNNY (regole nuove): prima di importare si manda il prompt di modifica alla stessa sessione HeyGen
  if (h.modifiche?.length) {
    const d = await hg(cfg, 'POST', `/v3/video-agents/${h.session}`, { message: h.modifiche.join('\n\n') });
    Object.assign(h, { video_id: d.video_id || null, video_url: null, thumbnail_url: null, modifiche: [], modificato: ora() });
    m.heygen = h; m.stato = 'heygen';
    await salva();
    await log(env, L.id, 'editor', '✏️ modifiche mandate a HeyGen: il reel si aggiorna da solo');
    return false;
  }
  // il video finito entra nell'archivio dei reel (a pezzi da 20 MB, come quelli del montatore)
  const r = await fetch(h.video_url);
  if (!r.ok) throw new Error(`download del video HeyGen: ${r.status}`);
  const b = new Uint8Array(await r.arrayBuffer());
  const P = 20 * 1024 * 1024, parti = Math.max(1, Math.ceil(b.length / P)), chiave = `lavoro-${L.id}/reel.mp4`;
  for (let k = 0; k < parti; k++) {
    await env.VIDEO.put(k ? `${chiave}#${k}` : chiave, b.slice(k * P, (k + 1) * P), { metadata: k ? { tipo: 'video/mp4' } : { tipo: 'video/mp4', parti, totale: b.length, parte_mb: 20 } });
  }
  let anteprima = null;
  if (h.thumbnail_url) {
    const t = await fetch(h.thumbnail_url).catch(() => null);
    if (t?.ok) {
      const img = await t.arrayBuffer();
      await env.VIDEO.put(`lavoro-${L.id}/anteprima.jpg`, img, { metadata: { tipo: 'image/jpeg' } });
      anteprima = true;
    }
  }
  Object.assign(m, { stato: 'fatto', salta_qa: true, qa: undefined, video: chiave, anteprima: anteprima ? `lavoro-${L.id}/anteprima.jpg` : null, copertina: null, copertina_ok: false, copertina_tentativi: 0, // la copertina vera (JPEG col titolo) la fa GitHub: la miniatura HeyGen è un WebP qualunque
    versione: (m.versione || 0) + 1, finito: ora(), revisore: { durata: h.durata, mb: Math.round(b.length / 1048576), formato: 'heygen' } });
  await salva();
  await svegliaCopertine(env, cfg).catch(() => {});
  await log(env, L.id, 'editor', `✅ reel montato da HeyGen (${h.durata ? Math.round(h.durata) + ' s, ' : ''}${Math.round(b.length / 1048576)} MB): è in Approvazioni`);
  return true;
}

// COPERTINE (5 dic 2026): la fa il workflow copertine.yml su GitHub (gratis): fotogramma col viso di Johnny + titolo, palette del profilo, JPEG.
// Il workflow gira anche da solo ogni ora: questa chiamata serve solo a non aspettare.
export async function svegliaCopertine(env, cfg) {
  if (!cfg.GITHUB_TOKEN) return false;
  const r = await fetch('https://api.github.com/repos/JohnHant91/momento-montaggio/actions/workflows/copertine.yml/dispatches', {
    method: 'POST', body: JSON.stringify({ ref: 'main' }),
    headers: { authorization: `Bearer ${cfg.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'content-type': 'application/json', 'user-agent': 'momento-reel', 'x-github-api-version': '2022-11-28' },
  });
  return r.status === 204;
}

// testo della copertina: quello scritto da Nora, se no il titolo accorciato (prima dei due punti, massimo 6 parole)
export function testoCopertina(piano, titolo) {
  const c = piano?.copertina;
  if (c?.testo) return { testo: c.testo, chiave: c.chiave || '' };
  let t = String(titolo || '').split(/[:?]/)[0].trim();
  const w = t.split(/\s+/);
  if (w.length > 6) t = w.slice(0, 6).join(' ');
  return { testo: t, chiave: '' };
}

// MODIFICHE STANDARD (Johnny, 4 dic 2026): il prompt da mandare a una sessione HeyGen per correggere un reel già fatto,
// con le stesse regole fisse che ora valgono per tutti i reel nuovi
export const MODIFICHE_STANDARD = `Modifica questo reel mantenendo avatar, voce, testo detto, durata, colori e stile. Applica queste correzioni:
1) Aggiungi i SOTTOTITOLI per tutta la durata, anche sopra le scene grafiche: pillola blu notte #14213D, testo bianco leggibile da telefono, 2-4 parole per volta sincronizzate col parlato, tra il 68% e l'80% dell'altezza.
2) Rendi il TITOLO del gancio grande dal primo fotogramma: 2 righe in maiuscolo, circa due terzi della larghezza, pillola arancione #FF6B1A.
3) Sposta dentro le zone sicure ogni scritta che sta nel 15% in alto, nel 20% in basso o troppo vicina ai bordi laterali; nessuna scritta tagliata.
4) Elimina le scritte sovrapposte o doppie ("fantasma").
5) Sostituisci le scene grafiche astratte o vuote con uno schema, un'icona o un numero che illustri la frase detta in quel momento.
6) Ingrandisci le scritte più piccole dei sottotitoli.
7) Nell'ultima scena: riepilogo dei punti e invito scritto grande, che richiami il titolo iniziale.`;
