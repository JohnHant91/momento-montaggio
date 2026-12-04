// Momento Reel · servizi esterni: Claude (cervello), Gemini (occhi), YouTube, Apify (TikTok/IG), pCloud.
// Tutto via fetch: nessuna libreria, gira interamente su Cloudflare Workers.

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// TETTO DI SPESA API (4 dic 2026: 36 $ in mezza giornata, Johnny furioso). Oltre il tetto del giorno (default 3 $, impostazione
// TETTO_API_GIORNO) ogni chiamata a pagamento si ferma con un errore chiaro: il lavoro va in pausa invece di spendere.
let _tetto = { t: 0, speso: 0, max: 3 };
export async function controllaTetto(cfg) {
  const env = cfg?._rec; if (!env?.DB) return;
  if (Date.now() - _tetto.t > 60e3) {
    const oggi = new Date().toISOString().slice(0, 10);
    const r = await env.DB.prepare("SELECT COALESCE(SUM(costo),0) AS s FROM consumi WHERE quando >= ? AND servizio != 'heygen'").bind(oggi).first().catch(() => null);
    const m = await env.DB.prepare("SELECT valore FROM impostazioni WHERE chiave='TETTO_API_GIORNO'").first().catch(() => null);
    _tetto = { t: Date.now(), speso: Number(r?.s) || 0, max: Number(m?.valore) || 3 };
  }
  if (_tetto.speso >= _tetto.max) throw new Error(`tetto di spesa API del giorno raggiunto (${_tetto.speso.toFixed(2)} $ su ${_tetto.max} $): riprendo domani o quando Johnny alza il tetto`);
}

// a capo e tabulazioni non protetti dentro le stringhe (capita con le risposte spezzate dalle citazioni)
function riparaJson(t) {
  let out = '', dentro = false, esc = false;
  for (const ch of t) {
    if (dentro && !esc && (ch === '\n' || ch === '\r' || ch === '\t')) { out += ch === '\t' ? '\\t' : ch === '\n' ? '\\n' : ''; continue; }
    if (ch === '"' && !esc) dentro = !dentro;
    esc = ch === '\\' && !esc;
    out += ch;
  }
  return out;
}

export function estraiJson(testo) {
  if (testo && typeof testo === 'object') return testo;
  let t = String(testo || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  t = t.replace(/<cite[^>]*>/g, '').replace(/<\/cite>/g, ''); // tag di citazione scritti nel testo: non servono nel JSON
  try { return JSON.parse(t); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt;}
  for (const [a, c] of [['{', '}'], ['[', ']']]) {
    const i = t.indexOf(a), j = t.lastIndexOf(c);
    if (i !== -1 && j > i) {
      try { return JSON.parse(t.slice(i, j + 1)); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt;}
      try { return JSON.parse(riparaJson(t.slice(i, j + 1))); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt;}
    }
  }
  throw new Error('risposta non in JSON: ' + t.slice(0, 300));
}

// fetch con ripetizione su limiti di traffico / errori temporanei
export async function richiesta(url, opts = {}, tentativi = 4) {
  let ultimo;
  for (let n = 0; n < tentativi; n++) {
    try {
      const r = await fetch(url, opts);
      if ([429, 500, 502, 503, 504, 529].includes(r.status)) {
        ultimo = new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
        await sleep(4000 * (n + 1) * (r.status === 429 ? 3 : 1));
        continue;
      }
      return r;
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e;
      ultimo = e;
      if (opts.body && typeof opts.body !== 'string') break; // uno stream non si può rimandare
      await sleep(3000 * (n + 1));
    }
  }
  throw new Error(`richiesta fallita (${String(url).split('?')[0]}): ${ultimo?.message || ultimo}`);
}

// ------------------------------------------------------------------ Claude
import { registra, daUsage } from './consumi.js';
// l'attesa del cervello (Claude in abbonamento) non va mai trattata come un errore da aggirare con un ripiego: passa sempre al gestore dei tentativi
globalThis.__att ??= (f) => (e) => { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; return f(e); };
// I modelli 5.x "pensano" da soli prima di rispondere: quel ragionamento si paga come testo scritto e consuma max_tokens
// (era la causa delle risposte troncate e di 2/3 del costo del Regista). Per i nostri compiti, che chiedono un JSON, lo spegniamo.
export const senzaPensiero = (modello) => /sonnet-5-5/.test(modello || '') ? { thinking: { type: 'between_tools' } }
  : /haiku-5-5|sonnet-5(?!-)|opus-5(?!-)/.test(modello || '') ? { thinking: { type: 'disabled' } } : {};

// ZERO SPESA (dic 2026, decisione di Johnny: "non spenderò più 1 euro"). Di base TUTTO il lavoro dell'agenzia gira su servizi
// gratuiti: i testi e la visione li fa Gemini (piano gratuito, senza fatturazione), niente Claude a pagamento, niente HeyGen,
// niente Apify, niente ricerche web a pagamento. Si torna ai servizi a pagamento solo mettendo ZERO_SPESA = no in Impostazioni.
export const zeroSpesa = (cfg) => String(cfg?.ZERO_SPESA ?? 'si') !== 'no';

// IL CERVELLO È CLAUDE IN ABBONAMENTO (decisione di Johnny, 1 dic 2026: "voglio evitare le API, il cervello deve essere il tuo").
// Ogni decisione dell'agenzia (testi, piani, scelte, voti alle clip) NON chiama un'AI a consumo: finisce in coda nella tabella
// "cervello". Una sessione programmata di Claude (abbonamento di Johnny, nessuna API) legge la coda, risponde e scrive la risposta.
// Chi ha chiesto riceve ATTESA_CERVELLO, aspetta senza bruciare tentativi e al giro dopo trova la risposta (stessa domanda = stessa chiave).
export async function cervello(cfg, tipo, sistema, messaggio, immagini = [], json = true) {
  const env = cfg._rec;
  if (!env?.DB) throw new Error('cervello: manca il database');
  const impronta = tipo + '\n' + sistema + '\n' + messaggio + '\n' + immagini.map((x) => x.cosa).join(',');
  const chiave = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(impronta)))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
  const r = await env.DB.prepare('SELECT stato, risposta FROM cervello WHERE chiave=?').bind(chiave).first();
  if (r?.stato === 'fatto') {
    await registra(cfg, 'cervello', 'claude-abbonamento', {}, 0);
    if (!json) return r.risposta;
    try { const o = estraiJson(r.risposta); if (o && typeof o === 'object' && !Array.isArray(o)) Object.defineProperty(o, '_chiave', { value: chiave, enumerable: false }); return o; } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; // risposta non leggibile: torna in coda con la nota, Claude la riscrive
      await env.DB.prepare("UPDATE cervello SET stato='attesa', nota=? WHERE chiave=?").bind('La risposta precedente non era JSON valido: ' + String(e.message).slice(0, 200), chiave).run();
    }
  } else if (!r) {
    await env.DB.prepare("INSERT OR IGNORE INTO cervello (chiave, tipo, agente, sistema, messaggio, immagini, json, stato, creato) VALUES (?,?,?,?,?,?,?,'attesa',?)")
      .bind(chiave, tipo, String(cfg._chi?.agente || cfg._chi?.area || ''), sistema, messaggio, JSON.stringify(immagini.map((x) => ({ cosa: x.cosa, url: x.url || null }))), json ? 1 : 0, new Date().toISOString()).run();
  }
  throw new Error('ATTESA_CERVELLO: decisione in coda per Claude (abbonamento), riparto da solo appena risponde');
}

// una risposta del cervello che non vale (es. voti dati senza guardare) torna in coda con il motivo
export async function cervelloRifai(cfg, chiave, nota) {
  if (!chiave || !cfg?._rec?.DB) return false;
  const r = await cfg._rec.DB.prepare("UPDATE cervello SET stato='attesa', nota=? WHERE chiave=? AND (nota IS NULL OR nota NOT LIKE 'Hai dato lo stesso voto%')").bind(String(nota).slice(0, 400), chiave).run();
  return !!r?.meta?.changes; // una sola volta per domanda: se anche la seconda risposta è finta non si resta in un giro infinito
}

export async function claude(cfg, sistema, messaggio, { maxTokens = 8000, json = true } = {}) {
  if (zeroSpesa(cfg)) return cervello(cfg, 'testo', sistema, messaggio, [], json);
  if (!cfg.ANTHROPIC_API_KEY) throw new Error('manca la chiave Claude (Impostazioni)');
  await controllaTetto(cfg);
  // in streaming (le risposte lunghe non vanno in timeout). Se la risposta non ci sta NON si ricomincia da capo
  // (si ripagava tutto lo scritto): Claude continua da dove si era fermato, fino a 2 volte.
  let testo = '';
  for (let giro = 0; giro < 3; giro++) {
    const messages = [{ role: 'user', content: messaggio }];
    // il modello non accetta il prefill: il pezzo già scritto va come messaggio dell'assistente e si chiede di continuare
    if (testo) messages.push({ role: 'assistant', content: testo.replace(/\s+$/, '') }, { role: 'user', content: 'Ti sei interrotto. Continua ESATTAMENTE dal punto in cui ti sei fermato, senza ripetere niente e senza commenti: solo il seguito del testo.' });
    const r = await richiesta('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': cfg.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: cfg.CLAUDE_MODEL, max_tokens: maxTokens, stream: true, system: sistema, messages, ...senzaPensiero(cfg.CLAUDE_MODEL) }),
    });
    if (r.status !== 200) throw new Error(`Claude ${r.status}: ${(await r.text()).slice(0, 400)}`);
    if (testo) testo = testo.replace(/\s+$/, '');
    let stop = null, resto = '';
    const uso = { in: 0, out: 0, cache_r: 0, cache_w: 0, ricerche: 0 };
    const dec = new TextDecoder();
    for await (const chunk of r.body) {
      resto += dec.decode(chunk, { stream: true });
      const righe = resto.split('\n');
      resto = righe.pop();
      for (const riga of righe) {
        if (!riga.startsWith('data:')) continue;
        let ev;
        try { ev = JSON.parse(riga.slice(5)); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt; continue; }
        if (ev.type === 'message_start' && ev.message?.usage) Object.assign(uso, daUsage(ev.message.usage));
        if (ev.type === 'message_delta' && ev.usage) { uso.out = ev.usage.output_tokens || uso.out; uso.ricerche = ev.usage.server_tool_use?.web_search_requests || uso.ricerche; }
        if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') testo += ev.delta.text;
        else if (ev.type === 'message_delta' && ev.delta?.stop_reason) stop = ev.delta.stop_reason;
        else if (ev.type === 'error') throw new Error('Claude: ' + (ev.error?.message || 'errore nello streaming'));
      }
    }
    await registra(cfg, 'claude', cfg.CLAUDE_MODEL, uso);
    if (stop !== 'max_tokens') return json ? estraiJson(testo) : testo;
  }
  throw new Error('risposta di Claude troncata (troppo lunga anche continuando)');
}

// Claude con immagini (tavole di fotogrammi preparate dal motore GitHub)
// Gemini con immagini: per i REEL DI RIFERIMENTO (video pubblici, non materiale dei clienti) → piano gratuito, costo zero.
export async function geminiVisione(cfg, sistema, testo, immagini) {
  const parti = [{ text: sistema }];
  for (const im of immagini) parti.push({ text: `Immagine: ${im.cosa}` }, { inline_data: { mime_type: im.tipo || 'image/jpeg', data: im.jpeg } });
  parti.push({ text: testo });
  const out = await geminiGenera(cfg, parti);
  await registra(cfg, 'gemini', cfg.GEMINI_MODELS[0] || 'gemini', {}, 0);
  return out;
}

export async function claudeVisione(cfg, modello, sistema, testo, immagini, maxTokens = 4000) {
  if (zeroSpesa(cfg)) return geminiVisione(cfg, sistema, testo, immagini);
  if (!cfg.ANTHROPIC_API_KEY) throw new Error('manca la chiave Claude (Impostazioni)');
  await controllaTetto(cfg);
  const content = [];
  for (const im of immagini) {
    content.push({ type: 'text', text: `Immagine: ${im.cosa}` });
    content.push({ type: 'image', source: { type: 'base64', media_type: im.tipo || 'image/jpeg', data: im.jpeg } });
  }
  content.push({ type: 'text', text: testo });
  const r = await richiesta('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': cfg.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: modello, max_tokens: maxTokens, system: sistema, messages: [{ role: 'user', content }], ...senzaPensiero(modello) }),
  });
  const t = await r.text();
  if (r.status !== 200) {
    // credito finito o limite: non è colpa del video, lo segnalo a parte
    if (r.status === 429 || /credit balance|billing/i.test(t)) throw new Error('LIMITE_CLAUDE: ' + t.slice(0, 200));
    throw new Error(`Claude ${r.status}: ${t.slice(0, 300)}`);
  }
  const d = JSON.parse(t);
  await registra(cfg, 'claude', modello, daUsage(d.usage));
  if (d.stop_reason === 'max_tokens') throw new Error('risposta di Claude troncata');
  const out = estraiJson((d.content || []).filter((b) => b.type === 'text').map((b) => b.text).join(''));
  out._uso = d.usage ? { in: d.usage.input_tokens, out: d.usage.output_tokens, modello } : undefined;
  return out;
}

// ------------------------------------------------------------------ Gemini (non più usato: lasciato per eventuale ritorno)
const GBASE = 'https://generativelanguage.googleapis.com';

async function geminiGenera(cfg, parti, { bassa = false, testo: soloTesto = false } = {}) {
  if (!cfg.GEMINI_API_KEY) throw new Error('manca la chiave Gemini (Impostazioni)');
  // bassa risoluzione: ~4 volte meno "token" per fotogramma → più veloce e consuma meno quota (basta per le clip grezze)
  const generationConfig = soloTesto ? { temperature: 0.4 } : { responseMimeType: 'application/json', temperature: 0.2 };
  if (bassa) generationConfig.mediaResolution = 'MEDIA_RESOLUTION_LOW';
  const corpo = JSON.stringify({ contents: [{ role: 'user', parts: parti }], generationConfig });
  const errori = [];
  let quota = 0;
  // quota del giorno finita: per 30 minuti non si riprova (ogni tentativo a vuoto costava 20-40 secondi, e il montaggio ne fa uno per clip)
  if (await cfg._rec?.VIDEO?.get('gemini-senza-quota').catch(() => null)) throw new Error('QUOTA_GEMINI: quota gratuita di Gemini esaurita (controllo sospeso per 30 minuti)');
  for (const modello of cfg.GEMINI_MODELS) {
    let r;
    try {
      r = await richiesta(`${GBASE}/v1beta/models/${modello}:generateContent`, {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg.GEMINI_API_KEY }, body: corpo,
      }, 2);
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e;
      // quota del piano gratuito finita su questo modello: provo il prossimo (ogni modello ha la sua quota)
      if (/HTTP 429/.test(e.message)) { quota++; errori.push(modello + ': quota'); continue; }
      // modello sovraccarico o momentaneamente giù (503/500/504): non mi fermo, provo il modello successivo
      const g = e.message.match(/HTTP (5\d\d)/);
      if (g) { errori.push(modello + ': ' + g[1]); continue; }
      throw e;
    }
    const t = await r.text();
    if (r.status === 200) {
      const d = JSON.parse(t);
      const testo = (d.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
      if (!testo) throw new Error('Gemini senza risposta: ' + t.slice(0, 300));
      return soloTesto ? testo : estraiJson(testo);
    }
    if ((r.status === 404 || r.status === 400) && /not found|not supported|is not available/i.test(t)) { errori.push(modello); continue; }
    throw new Error(`Gemini ${r.status} (${modello}): ${t.slice(0, 400)}`);
  }
  if (quota && quota >= errori.length) await cfg._rec?.VIDEO?.put('gemini-senza-quota', '1', { expirationTtl: 1800 }).catch(() => null);
  if (quota) throw new Error('QUOTA_GEMINI: quota gratuita di Gemini esaurita (' + errori.join(', ') + '). Attiva la fatturazione su aistudio.google.com o aspetta il reset giornaliero');
  throw new Error('nessun modello Gemini ha risposto: ' + errori.join(', '));
}

// diagnosi: per ogni modello una domanda di testo e la visione di un video YouTube corto
export async function diagnosiGemini(cfg) {
  if (!cfg.GEMINI_API_KEY) return { errore: 'manca la chiave Gemini' };
  const out = [];
  for (const modello of cfg.GEMINI_MODELS) {
    for (const [prova, parti] of [['testo', [{ text: 'Rispondi solo con {"ok":true}' }]], ['youtube', [{ fileData: { fileUri: 'https://www.youtube.com/watch?v=jNQXAC9IVRw' } }, { text: 'Descrivi il video in 5 parole. Rispondi in JSON {"descrizione":"..."}' }]]]) {
      const t0 = Date.now();
      try {
        const r = await fetch(`${GBASE}/v1beta/models/${modello}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg.GEMINI_API_KEY },
          body: JSON.stringify({ contents: [{ role: 'user', parts: parti }], generationConfig: { responseMimeType: 'application/json' } }) });
        out.push({ modello, prova, stato: r.status, secondi: Math.round((Date.now() - t0) / 100) / 10, risposta: (await r.text()).slice(0, 300) });
      } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; out.push({ modello, prova, errore: e.message }); }
    }
  }
  return out;
}

export function guardaYoutube(cfg, url, istruzioni, fps) {
  return geminiGenera(cfg, [
    { fileData: { fileUri: url }, videoMetadata: { fps: fps || cfg.FPS_ANALISI } },
    { text: istruzioni },
  ]);
}

// Scarica un video da un link e lo passa a Gemini in streaming (non resta niente su Cloudflare).
export async function caricaSuGemini(cfg, srcUrl, nome, headers = {}) {
  const src = await richiesta(srcUrl, { headers: { 'user-agent': 'Mozilla/5.0', ...headers } });
  if (!src.ok) throw new Error(`download non riuscito (HTTP ${src.status}): link scaduto o non pubblico`);
  let mime = (src.headers.get('content-type') || '').split(';')[0];
  if (!mime.startsWith('video/')) mime = 'video/mp4';
  let lunghezza = Number(src.headers.get('content-length') || 0);
  let corpo;
  if (lunghezza > 0) {
    const { readable, writable } = new FixedLengthStream(lunghezza);
    src.body.pipeTo(writable).catch(__att(() => {}));
    corpo = readable;
  } else {
    const buf = await src.arrayBuffer();
    if (buf.byteLength > 95 * 1024 * 1024) throw new Error('video senza dimensione dichiarata e troppo grande');
    lunghezza = buf.byteLength;
    corpo = buf;
  }
  return caricaFlusso(cfg, corpo, lunghezza, mime, nome);
}

async function caricaFlusso(cfg, corpo, lunghezza, mime, nome) {
  if (lunghezza > 1900 * 1024 * 1024) throw new Error('video oltre 1,9 GB: troppo grande per Gemini');
  const avvio = await richiesta(`${GBASE}/upload/v1beta/files`, {
    method: 'POST',
    headers: {
      'x-goog-api-key': cfg.GEMINI_API_KEY,
      'X-Goog-Upload-Protocol': 'resumable', 'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': String(lunghezza), 'X-Goog-Upload-Header-Content-Type': mime,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ file: { display_name: String(nome).slice(0, 120) } }),
  });
  const urlUpload = avvio.headers.get('x-goog-upload-url');
  if (!urlUpload) throw new Error(`upload Gemini non avviato (${avvio.status}): ${(await avvio.text()).slice(0, 200)}`);
  const fine = await richiesta(urlUpload, {
    method: 'POST',
    headers: { 'Content-Length': String(lunghezza), 'X-Goog-Upload-Offset': '0', 'X-Goog-Upload-Command': 'upload, finalize' },
    body: corpo,
  }, 1);
  let file = (await fine.json()).file;
  if (!file?.name) throw new Error('upload Gemini fallito');
  for (let i = 0; i < 90; i++) {
    if (file.state === 'ACTIVE') return { uri: file.uri, mime };
    if (file.state === 'FAILED') throw new Error('Gemini non è riuscito a leggere il video');
    await sleep(5000);
    file = await (await richiesta(`${GBASE}/v1beta/${file.name}`, { headers: { 'x-goog-api-key': cfg.GEMINI_API_KEY } })).json();
  }
  throw new Error('Gemini: tempo scaduto in elaborazione video');
}

// Carica su Gemini un video che arriva come flusso con lunghezza nota (dal motore GitHub) e lo fa guardare

export async function guardaCorpo(cfg, corpo, lunghezza, nome, istruzioni, fps) {
  if (!cfg.GEMINI_API_KEY) throw new Error('manca la chiave Gemini (Impostazioni)');
  const { uri, mime } = await caricaFlusso(cfg, corpo, lunghezza, 'video/mp4', nome);
  return geminiGenera(cfg, [
    { fileData: { fileUri: uri, mimeType: mime }, videoMetadata: { fps: fps || cfg.FPS_ANALISI } },
    { text: istruzioni },
  ], { bassa: true });
}

export async function guardaUrlVideo(cfg, srcUrl, nome, istruzioni, fps, headers) {
  const { uri, mime } = await caricaSuGemini(cfg, srcUrl, nome, headers);
  return geminiGenera(cfg, [
    { fileData: { fileUri: uri, mimeType: mime }, videoMetadata: { fps: fps || cfg.FPS_ANALISI } },
    { text: istruzioni },
  ]);
}

// ------------------------------------------------------------------ YouTube Shorts
const durataIso = (iso) => {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '');
  return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
};

// Senza chiave YouTube: Claude cerca sul web gli Shorts del settore (solo link reali presi dai risultati)
export async function youtubeDaWeb(cfg, queries) {
  if (zeroSpesa(cfg)) return [];
  await controllaTetto(cfg);
  const r = await richiesta('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': cfg.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: cfg.CLAUDE_MODEL, max_tokens: 3000,
      tools: [{ type: cfg.WEB_SEARCH_TOOL, name: 'web_search', max_uses: 6 }],
      messages: [{ role: 'user', content: `Cerca su YouTube Shorts (anche con site:youtube.com/shorts) i video brevi più visti e apprezzati per queste ricerche: ${queries.join(' | ')}.
Voglio esempi reali di montaggio da cui imparare (stile, ritmo, gancio), pubblicati negli ultimi 2 anni, preferibilmente sotto i 90 secondi.
Alla fine elenca SOLO i link YouTube trovati nei risultati (massimo 10), uno per riga, con il titolo dopo " | ". Non inventare link.` }],
    }),
  });
  if (r.status !== 200) throw new Error(`ricerca web ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  await registra(cfg, 'claude', cfg.CLAUDE_MODEL, daUsage(d.usage));
  const visti = new Map();
  const aggiungi = (url, titolo) => {
    const m = /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(url || '');
    if (m && !visti.has(m[1])) visti.set(m[1], titolo || '');
  };
  for (const b of d.content || []) {
    if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) b.content.forEach((x) => aggiungi(x.url, x.title));
  }
  // dal testo finale tiene solo i link che compaiono anche nei risultati della ricerca (niente link inventati)
  const testo = (d.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
  const ordine = [...testo.matchAll(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/g)].map((m) => m[1]).filter((id) => visti.has(id));
  const ids = [...new Set([...ordine, ...visti.keys()])].slice(0, 12);
  return {
    video: ids.map((id, i) => ({
      piattaforma: 'youtube', id, url: `https://www.youtube.com/watch?v=${id}`, video_url: null, titolo: visti.get(id) || '',
      autore: '', views: 0, likes: 0, commenti: 0, condivisioni: 0, durata: 0, data: '', ordine_web: i,
    })),
    nota: ids.length ? null : 'la ricerca web non ha trovato Shorts',
  };
}

export async function youtube(cfg, queries, perQuery = 15, opz = {}) {
  if (!cfg.YOUTUBE_API_KEY) return youtubeDaWeb(cfg, queries);
  const dopo = new Date(Date.now() - cfg.MESI_RICERCA * 30 * 864e5).toISOString().replace(/\.\d+Z$/, 'Z');
  let ids = [];
  for (const q of queries) {
    const u = new URL('https://www.googleapis.com/youtube/v3/search');
    Object.entries({ part: 'id', q, type: 'video', videoDuration: 'short', order: 'viewCount', ...(opz.senzaData ? {} : { publishedAfter: dopo }), maxResults: perQuery, key: cfg.YOUTUBE_API_KEY })
      .forEach(([k, v]) => u.searchParams.set(k, v));
    const r = await richiesta(u.toString());
    if (r.status !== 200) throw new Error(`YouTube ${r.status}: ${(await r.text()).slice(0, 200)}`);
    ids.push(...((await r.json()).items || []).map((i) => i.id?.videoId).filter(Boolean));
  }
  ids = [...new Set(ids)];
  let video = await youtubeDettagli(cfg, ids, cfg.DURATA_MAX);
  // ricerche troppo lunghe o troppo recenti non trovano niente: si riprova con le parole chiave essenziali (gratis, API ufficiale)
  if (video.length < 3 && !opz.secondo) {
    const corte = [...new Set(queries.map((q) => String(q).replace(/#/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !/^(no|with|and|the|text|overlay|voiceover|edit|cinematic|reel|style)$/i.test(w)).slice(0, 3).join(' ')).filter(Boolean))].slice(0, 4);
    const altri = (await youtube(cfg, corte.map((q) => q + ' shorts'), perQuery, { secondo: true, senzaData: true }).catch(__att(() => ({ video: [] })))).video;
    const visti = new Set(video.map((v) => v.id)); video = [...video, ...altri.filter((v) => !visti.has(v.id))];
  }
  return { video };
}

export async function youtubeDettagli(cfg, ids, durataMax = 9999) {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) {
    const u = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails,status&id=${ids.slice(i, i + 50).join(',')}&key=${cfg.YOUTUBE_API_KEY}`;
    const r = await richiesta(u);
    if (r.status !== 200) continue;
    for (const v of (await r.json()).items || []) {
      const st = v.statistics || {}, sn = v.snippet || {};
      const durata = durataIso(v.contentDetails?.duration);
      if (!durata || durata > durataMax) continue;
      out.push({
        piattaforma: 'youtube', id: v.id, url: `https://www.youtube.com/watch?v=${v.id}`, video_url: null,
        titolo: sn.title || '', autore: sn.channelTitle || '', views: +st.viewCount || 0, likes: +st.likeCount || 0,
        commenti: +st.commentCount || 0, condivisioni: 0, durata, data: sn.publishedAt || '', canale: sn.channelId || '',
        categoria: sn.categoryId || '', bambini: !!v.status?.madeForKids, senza_like: st.likeCount === undefined,
      });
    }
  }
  // REGOLA DI JOHNNY (1 dic 2026): si studiano SOLO Shorts di profili grandi, sopra i 60.000 iscritti (ISCRITTI_MIN). Un video con tante
  // visualizzazioni su un canale piccolo è spesso un caso o un contenuto fuori settore: non è un modello di montaggio.
  const minimo = Number(cfg.ISCRITTI_MIN ?? 60000) || 0;
  if (!minimo || !out.length) return out;
  const iscritti = new Map(), canali = [...new Set(out.map((v) => v.canale).filter(Boolean))];
  for (let i = 0; i < canali.length; i += 50) {
    const r = await richiesta(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${canali.slice(i, i + 50).join(',')}&key=${cfg.YOUTUBE_API_KEY}`);
    if (r.status !== 200) return out; // il controllo non è riuscito: meglio i video non filtrati che nessun riferimento
    for (const c of (await r.json()).items || []) iscritti.set(c.id, c.statistics?.hiddenSubscriberCount ? 0 : +c.statistics?.subscriberCount || 0);
  }
  for (const v of out) v.iscritti = iscritti.get(v.canale) || 0;
  return out.filter((v) => v.iscritti >= minimo).filter((v) => modelloValido(cfg, v));
}

// ------------------------------------------------------------------ Apify (TikTok / Instagram)
export async function apify(cfg, actor, input) {
  if (zeroSpesa(cfg)) return [];
  const u = `https://api.apify.com/v2/acts/${actor.replace('/', '~')}/run-sync-get-dataset-items?token=${cfg.APIFY_TOKEN}&timeout=280`;
  const r = await richiesta(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input) }, 2);
  if (r.status !== 200 && r.status !== 201) throw new Error(`Apify ${actor} ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  return Array.isArray(d) ? d : [];
}

export const primo = (d, ...chiavi) => {
  for (const k of chiavi) {
    let v = d;
    for (const p of k.split('.')) v = v == null ? undefined : Array.isArray(v) && /^\d+$/.test(p) ? v[+p] : v[p];
    if (v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length)) return v;
  }
  return undefined;
};
const num = (v) => Math.round(Number(v) || 0);

function normTiktok(it) {
  return {
    piattaforma: 'tiktok', id: String(primo(it, 'id', 'video_id') || ''),
    url: primo(it, 'webVideoUrl', 'url', 'detail_url') || '',
    video_url: primo(it, 'mediaUrls.0', 'videoMeta.downloadAddr', 'videoMeta.originalDownloadAddr', 'video_url_720p', 'videoUrl') || null,
    titolo: String(primo(it, 'text', 'desc', 'ad_title') || '').slice(0, 200),
    autore: primo(it, 'authorMeta.name', 'author', 'brand_name') || '',
    views: num(primo(it, 'playCount', 'views')), likes: num(primo(it, 'diggCount', 'likes')),
    commenti: num(primo(it, 'commentCount', 'comments')), condivisioni: num(primo(it, 'shareCount', 'shares')),
    durata: num(primo(it, 'videoMeta.duration', 'duration_sec', 'duration')), data: primo(it, 'createTimeISO') || '',
  };
}

function normInstagram(it) {
  return {
    piattaforma: 'instagram', id: String(primo(it, 'shortCode', 'id') || ''),
    url: primo(it, 'url', 'reelURL') || '', video_url: primo(it, 'videoUrl', 'video_url') || null,
    titolo: String(primo(it, 'caption') || '').slice(0, 200), autore: primo(it, 'ownerUsername') || '',
    views: num(primo(it, 'videoPlayCount', 'videoViewCount', 'views')), likes: num(primo(it, 'likesCount', 'likes')),
    commenti: num(primo(it, 'commentsCount', 'comments')), condivisioni: 0,
    durata: num(primo(it, 'videoDuration', 'duration')), data: primo(it, 'timestamp') || '',
    _video: !!primo(it, 'videoUrl') || /video|clips/i.test(String(primo(it, 'type', 'productType') || '')),
  };
}

export async function tiktok(cfg, queries, hashtags, perVoce = 10) {
  if (!cfg.APIFY_TOKEN) return { video: [], nota: 'TikTok saltato: manca il token Apify' };
  const items = await apify(cfg, cfg.APIFY_TIKTOK_ACTOR, {
    searchQueries: queries, hashtags: hashtags.map((h) => h.replace(/^#/, '')), searchSection: '/video',
    resultsPerPage: perVoce, shouldDownloadVideos: true, shouldDownloadCovers: false,
    shouldDownloadSubtitles: false, shouldDownloadSlideshowImages: false,
  });
  return { video: items.map(normTiktok).filter((v) => v.id && (!v.durata || v.durata <= cfg.DURATA_MAX)) };
}

// Instagram con l'API ufficiale (gratis) tramite il modulo momento-instagram: ricerca per hashtag sul tuo account business
async function instagramUfficiale(cfg, hashtags, perVoce) {
  const env = cfg._rec;
  if (!env?.IG || !env?.IG_INTERNO_KEY) return null;
  const out = [], note = [];
  // Meta: max 30 hashtag diversi ogni 7 giorni → UN hashtag a reel (il più preciso, il primo); il secondo solo se il primo trova meno di 5 reel
  for (const h of hashtags.slice(0, 2)) {
    if (out.length >= 5) break;
    try {
      // stesso cliente, stesso hashtag nella settimana (3 reel): riuso i risultati per 7 giorni, niente nuova ricerca
      const chiave = 'IG_TAG_' + h.replace(/^#/, '').toLowerCase().slice(0, 60);
      let d = null;
      try {
        const c = await env.DB.prepare('SELECT valore FROM impostazioni WHERE chiave=?').bind(chiave).first();
        const v = c && JSON.parse(c.valore);
        if (v && Date.now() - v.t < 7 * 864e5) d = v.d;
      } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _; /* cache facoltativa */ }
      if (!d) {
        const r = await env.IG.fetch(`https://momento-instagram/hashtag?tag=${encodeURIComponent(h.replace(/^#/, ''))}&n=${perVoce}`, { headers: { 'x-admin-key': env.IG_INTERNO_KEY } });
        d = await r.json();
        if (!d.errore) await env.DB.prepare('INSERT OR REPLACE INTO impostazioni (chiave, valore) VALUES (?, ?)').bind(chiave, JSON.stringify({ t: Date.now(), d })).run().catch(__att(() => {}));
      }
      if (d.errore) { note.push(`#${h}: ${String(d.errore).slice(0, 80)}`); continue; }
      for (const x of d.media || []) out.push({
        piattaforma: 'instagram', id: String(x.id), url: x.permalink || '', video_url: x.media_url || null,
        titolo: String(x.caption || '').slice(0, 200), autore: '', views: 0, likes: num(x.like_count), commenti: num(x.comments_count),
        condivisioni: 0, durata: 0, data: x.timestamp || '',
      });
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; note.push(`#${h}: ${String(e.message).slice(0, 80)}`); }
  }
  return { video: out.filter((v) => v.id), nota: note.length ? 'Instagram (API ufficiale): ' + note.join('; ') : undefined };
}

export async function instagram(cfg, hashtags, perVoce = 15) {
  const uff = await instagramUfficiale(cfg, hashtags, perVoce);
  if (uff && uff.video.length) return uff;
  if (!cfg.APIFY_TOKEN) return uff || { video: [], nota: 'Instagram saltato: manca il token Apify' };
  const items = await apify(cfg, cfg.APIFY_INSTAGRAM_ACTOR, {
    directUrls: hashtags.map((h) => `https://www.instagram.com/explore/tags/${h.replace(/^#/, '')}/`),
    resultsType: 'posts', resultsLimit: perVoce, addParentData: false,
  });
  return { video: items.map(normInstagram).filter((v) => v.id && v._video && (!v.durata || v.durata <= cfg.DURATA_MAX)) };
}

// PROFILI MODELLO (Johnny, 2 dic 2026): invece della ricerca larga, i reel dei profili Instagram che sceglie lui. Lettura con l'API
// ufficiale collegata al suo profilo (business_discovery, sola lettura): reel con visualizzazioni, like, commenti e copertina.
export async function instagramProfili(cfg, profili, perProfilo = 15) {
  const env = cfg._rec, out = [], note = [];
  if (!env?.IG || !env?.IG_INTERNO_KEY) return { video: [], nota: 'profili modello: il collegamento Instagram non è configurato' };
  for (const u of [...new Set(profili.map((x) => String(x).replace(/^@/, '').trim().toLowerCase()).filter(Boolean))].slice(0, 12)) {
    try {
      const r = await env.IG.fetch(`https://momento-instagram/profilo?u=${encodeURIComponent(u)}&n=${perProfilo}`, { headers: { 'x-admin-key': env.IG_INTERNO_KEY } });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.errore) { note.push(`@${u}: ${String(d.errore || r.status).slice(0, 120)}`); continue; }
      for (const m of d.media || []) {
        if (m.media_type !== 'VIDEO') continue; // solo reel: i caroselli non sono modelli di montaggio
        out.push({ piattaforma: 'instagram', id: String(m.id), url: m.permalink || '', video_url: m.media_url || null, anteprima: m.thumbnail_url || null,
          titolo: String(m.caption || '').replace(/\s+/g, ' ').slice(0, 200), autore: d.profilo || u, views: +m.view_count || 0, likes: +m.like_count || 0,
          commenti: +m.comments_count || 0, condivisioni: 0, durata: 0, data: m.timestamp || '', iscritti: +d.follower || 0, profilo_modello: true });
      }
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; note.push(`@${u}: ${String(e.message || e).slice(0, 120)}`); }
  }
  return { video: out, nota: note.length ? 'profili modello non letti → ' + note.join(' · ') : null };
}

// link incollati da Johnny (YouTube / TikTok / Instagram)
export async function linkDiretti(cfg, links) {
  const yt = [], tt = [], ig = [], altri = [];
  for (const l of links) {
    const y = /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(l);
    if (y) yt.push(y[1]);
    else if (/tiktok\.com/.test(l) && cfg.APIFY_TOKEN) tt.push(l);
    else if (/instagram\.com/.test(l) && cfg.APIFY_TOKEN) ig.push(l);
    else altri.push(l); // Pinterest, Vimeo, TikTok/Instagram senza Apify...: li scarica il motore con yt-dlp
  }
  const out = altri.map((url, i) => ({ piattaforma: (/pinterest|pin\.it/.test(url) ? 'pinterest' : /tiktok/.test(url) ? 'tiktok' : /instagram/.test(url) ? 'instagram' : /vimeo/.test(url) ? 'vimeo' : 'web'),
    id: 'link' + i + '_' + url.replace(/\W+/g, '').slice(-24), url, titolo: '', autore: '', views: 0, likes: 0, commenti: 0, condivisioni: 0, durata: 0 }));
  if (yt.length) {
    if (cfg.YOUTUBE_API_KEY) out.push(...await youtubeDettagli(cfg, yt));
    else out.push(...yt.map((id) => ({ piattaforma: 'youtube', id, url: `https://www.youtube.com/watch?v=${id}`, titolo: '', autore: '', views: 0, likes: 0, commenti: 0, condivisioni: 0, durata: 0 })));
  }
  if (tt.length && cfg.APIFY_TOKEN) out.push(...(await apify(cfg, cfg.APIFY_TIKTOK_ACTOR, { postURLs: tt, shouldDownloadVideos: true, resultsPerPage: 1 })).map(normTiktok));
  if (ig.length && cfg.APIFY_TOKEN) out.push(...(await apify(cfg, cfg.APIFY_INSTAGRAM_ACTOR, { directUrls: ig, resultsType: 'posts', resultsLimit: 1 })).map(normInstagram));
  return { video: out.map((v) => ({ ...v, scelto_da_johnny: true })), nota: out.nota };
}

// UN VIDEO DA PRENDERE A MODELLO (Johnny, 2 dic 2026: "trovi lo Short di turno che fa schifo e lo prendi come esempio"). Prima bastava
// comparire nella ricerca: ora deve essere andato DAVVERO bene (tante visualizzazioni e gente che ha messo like) e non essere roba
// che non insegna niente sul montaggio di un reel (videogiochi, musica, cartoni, comicità, video per bambini, raccolte, meme).
const ROBA_INUTILE = /compilation|compilat|\bmeme|funny|prank|gameplay|fortnite|minecraft|roblox|cartoon|cartoni|asmr|satisfying|lyrics|karaoke|trailer|full (movie|episode)|\bedit\b.*(anime|football|calcio)|#anime|tik ?tok mashup/i;
export function modelloValido(cfg, v) {
  if (v.piattaforma !== 'youtube' || v.scelto_da_johnny) return true;
  if (v.bambini || ['1', '10', '20', '23'].includes(String(v.categoria || ''))) return false; // film e animazione, musica, videogiochi, comicità
  if (ROBA_INUTILE.test(v.titolo || '')) return false;
  if ((v.durata || 0) < 8) return false; // sotto gli 8 secondi è una gag, non un montaggio
  if ((v.views || 0) < (Number(cfg?.VISTE_MIN ?? 100000) || 0)) return false;
  if (!v.senza_like && v.views && (v.likes || 0) / v.views < 0.01) return false; // visto ma non piaciuto: spinto, non virale
  return true;
}

// Il voto di un riferimento: quanto è andato OLTRE il solito del suo canale (visualizzazioni rispetto agli iscritti) conta più dei numeri
// assoluti, perché è quello che dice "questo video ha funzionato", insieme a quanta gente ha reagito.
export function punteggio(v) {
  if (!v.views && v.ordine_web !== undefined) return 10 - v.ordine_web * 0.1;
  const views = Math.max(v.views || 0, 1);
  const coinv = ((v.likes || 0) + 2 * (v.commenti || 0) + 3 * (v.condivisioni || 0)) / views;
  const oltre = v.iscritti ? Math.min(2, Math.log10(1 + views / v.iscritti)) : 0; // 10 volte gli iscritti = +1, 100 volte = +2
  return Math.round((Math.log10(views + 1) + oltre * 2 + Math.min(coinv, 0.3) * 10) * 1000) / 1000;
}

// ------------------------------------------------------------------ pCloud (link pubblico della cartella)
const VIDEO_EXT = /\.(mp4|mov|m4v|mkv|avi|mts|mxf|webm)$/i;
const FOTO_EXT = /\.(jpe?g|png|webp)$/i;
const AUDIO_EXT = /\.(mp3|m4a|wav|aac|flac|ogg)$/i;

function codicePcloud(link) {
  try { return new URL(link).searchParams.get('code'); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt; return null; }
}

export async function pcloudApi(link, metodo, params) {
  const code = codicePcloud(link);
  if (!code) throw new Error('link pCloud non valido: deve contenere "code=" (link pubblico della cartella)');
  const host = /(^|\/\/)e\.|eapi/.test(link) ? ['eapi', 'api'] : ['api', 'eapi'];
  let ultimo;
  for (const h of host) {
    const u = new URL(`https://${h}.pcloud.com/${metodo}`);
    u.searchParams.set('code', code);
    Object.entries(params || {}).forEach(([k, v]) => u.searchParams.set(k, v));
    const d = await (await richiesta(u.toString())).json();
    if (d.result === 0) return d;
    ultimo = d;
  }
  throw new Error(`pCloud: ${ultimo?.error || 'errore ' + ultimo?.result}`);
}

export async function pcloudClip(link) {
  const d = await pcloudApi(link, 'showpublink', {});
  const out = [];
  const visita = (m, cartella = '') => {
    if (m.isfolder) (m.contents || []).forEach((c) => visita(c, cartella ? `${cartella}/${m.name}` : m.name));
    else if (AUDIO_EXT.test(m.name)) {
      // brano musicale (con licenza) messo nella cartella: diventa la musica del reel
      out.push({ fileid: m.fileid, nome: m.name, cartella, dimensione: m.size, hash: String(m.hash || m.fileid), tipo: 'musica', tecnico: { tipo: 'musica' } });
    } else if ((m.category === 1 || FOTO_EXT.test(m.name)) && FOTO_EXT.test(m.name)) {
      // foto e slide di carosello (per il formato carosello e come immagini nel montaggio)
      out.push({ fileid: m.fileid, nome: m.name, cartella, dimensione: m.size, hash: String(m.hash || m.fileid), tipo: 'immagine',
        tecnico: { tipo: 'immagine', durata_sec: 0, risoluzione: m.width ? `${m.width}x${m.height}` : null, orientamento: m.width ? (m.height > m.width ? 'verticale' : m.width > m.height ? 'orizzontale' : 'quadrato') : null } });
    } else if (m.category === 2 || VIDEO_EXT.test(m.name)) {
      out.push({
        fileid: m.fileid, nome: m.name, cartella, dimensione: m.size, hash: String(m.hash || m.fileid),
        tecnico: { durata_sec: m.duration ? Number(m.duration) : null, risoluzione: m.width ? `${m.width}x${m.height}` : null, fps: m.fps ? Number(m.fps) : null, orientamento: m.width ? (m.height > m.width ? 'verticale' : m.width > m.height ? 'orizzontale' : 'quadrato') : null, rallenty_possibile: m.fps ? Number(m.fps) >= 48 : null },
      });
    }
  };
  visita(d.metadata);
  return out;
}

export async function pcloudLinkDownload(link, fileid) {
  const d = await pcloudApi(link, 'getpublinkdownload', { fileid });
  return `https://${d.hosts[0]}${d.path}`;
}

// VISIONE A RISPARMIO: per guardare e scartare foto o clip basta Gemini (gratuito); Claude solo se Gemini non risponde.
export async function visioneEconomica(cfg, sistema, testo, immagini, maxTokens = 3000) {
  // con le anteprime raggiungibili da un indirizzo le guarda Claude in abbonamento (il motore gratuito bocciava tutto o non rispondeva)
  if (zeroSpesa(cfg)) return immagini.length && immagini.every((x) => x.url) ? cervello(cfg, 'visione', sistema, testo, immagini, true) : geminiVisione(cfg, sistema, testo, immagini);
  if (cfg.GEMINI_API_KEY) { try { return await geminiVisione(cfg, sistema, testo, immagini); } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _; /* quota o errore: ripiego su Claude */ } }
  return claudeVisione(cfg, cfg.CLAUDE_MODEL, sistema, testo, immagini, maxTokens);
}
