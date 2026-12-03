// l'attesa del cervello (Claude in abbonamento) non va mai trattata come un errore da aggirare con un ripiego: passa sempre al gestore dei tentativi
globalThis.__att ??= (f) => (e) => { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; return f(e); };
// D1: tabelle, impostazioni e registro attività.
export const ora = () => new Date().toISOString();
export const J = (s, d = null) => { try { return s == null ? d : JSON.parse(s); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt; return d; } };

export const all = async (env, sql, ...a) => (await env.DB.prepare(sql).bind(...a).all()).results || [];
export const one = (env, sql, ...a) => env.DB.prepare(sql).bind(...a).first();
export const run = (env, sql, ...a) => env.DB.prepare(sql).bind(...a).run();

let pronto = false;
// lo schema si controlla UNA volta per istanza, non a ogni richiesta (erano decine di query in più per ogni pagina)
let _fatto;
// un flag, MAI una promessa condivisa: una promessa nata in una richiesta non si chiude nelle altre (Error 1101)
export async function schema(env) { if (_fatto === true) return; await _schema(env); _fatto = true; }
async function _schema(env) {
  if (pronto) return;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS impostazioni (chiave TEXT PRIMARY KEY, valore TEXT)'),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS lavori (
      id INTEGER PRIMARY KEY AUTOINCREMENT, prompt TEXT NOT NULL, pcloud TEXT, link_rif TEXT,
      stato TEXT NOT NULL DEFAULT 'in_corso', fase TEXT NOT NULL DEFAULT 'piano',
      piano TEXT, candidati TEXT, riferimenti TEXT, clip TEXT, scheda TEXT, errore TEXT,
      tentativi INTEGER DEFAULT 0, blocco_fino TEXT, creato TEXT, aggiornato TEXT)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS registro (
      id INTEGER PRIMARY KEY AUTOINCREMENT, lavoro_id INTEGER, agente TEXT, messaggio TEXT, livello TEXT, quando TEXT)`),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS registro_lavoro ON registro(lavoro_id, id)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS registro_agente ON registro(agente, id)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS registro_quando ON registro(quando)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS cache_analisi (chiave TEXT PRIMARY KEY, dati TEXT, quando TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS cervello (chiave TEXT PRIMARY KEY, tipo TEXT, agente TEXT, sistema TEXT, messaggio TEXT, immagini TEXT, json INTEGER, stato TEXT, risposta TEXT, nota TEXT, creato TEXT, risposto TEXT)'),
  ]);
  // colonne aggiunte dopo (motore GitHub): se esistono già l'errore si ignora
  for (const c of ['motore_pass TEXT', 'motore_fino TEXT', 'motore_visto TEXT', 'motore_svegliato INTEGER', 'montaggio TEXT', "fonte TEXT DEFAULT 'pcloud'", 'stile TEXT', 'approvato TEXT', 'pubblicazione TEXT', 'data_proposta TEXT']) {
    try { await env.DB.prepare(`ALTER TABLE lavori ADD COLUMN ${c}`).run(); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt;}
  }
  pronto = true;
}

export async function log(env, lavoroId, agente, messaggio, livello = 'info') {
  // gli avvisi di pausa (credito finito) si ripetono a ogni giro: li scrivo una volta ogni ora per agente
  if (String(messaggio).startsWith('⏸️')) {
    const r = await env.DB.prepare('SELECT 1 FROM registro WHERE agente=? AND messaggio=? AND quando > ? LIMIT 1').bind(agente, String(messaggio).slice(0, 600), new Date(Date.now() - 3600e3).toISOString()).first().catch(__att(() => null));
    if (r) return;
  }
  await run(env, 'INSERT INTO registro (lavoro_id, agente, messaggio, livello, quando) VALUES (?,?,?,?,?)',
    lavoroId, agente, String(messaggio).slice(0, 600), livello, ora());
}

export const CHIAVI_SEGRETE = ['ANTHROPIC_API_KEY', 'GEMINI_API_KEY', 'YOUTUBE_API_KEY', 'APIFY_TOKEN', 'GITHUB_TOKEN', 'HEYGEN_API_KEY', 'PEXELS_API_KEY', 'PIXABAY_API_KEY', 'COVERR_API_KEY'];
export const CHIAVI_OPZIONI = ['CLAUDE_MODEL', 'CLAUDE_MODEL_LIGHT', 'APIFY_TIKTOK_ACTOR', 'APIFY_INSTAGRAM_ACTOR', 'NUM_RIFERIMENTI', 'DURATA_MAX', 'MESI_RICERCA', 'HEYGEN_AVATAR', 'HEYGEN_VOCE', 'HEYGEN_DOLLARI_MINUTO', 'HEYGEN_SCENE_MESE', 'ZERO_SPESA', 'ISCRITTI_MIN', 'VISTE_MIN', 'PROFILI_MODELLO', 'TEMA_CAROSELLI', 'COSTI_FISSI', 'CAMBIO_USD_EUR', 'IG_CLIENTE_ID'];

// configurazione: i segreti di Cloudflare hanno la precedenza su quelli salvati dalla pagina Impostazioni
export async function configurazione(env) {
  const salvate = Object.fromEntries((await all(env, 'SELECT chiave, valore FROM impostazioni')).map((r) => [r.chiave, r.valore]));
  const v = (k, d) => env[k] || salvate[k] || d;
  return {
    ANTHROPIC_API_KEY: v('ANTHROPIC_API_KEY'), GEMINI_API_KEY: v('GEMINI_API_KEY'),
    YOUTUBE_API_KEY: v('YOUTUBE_API_KEY'), APIFY_TOKEN: v('APIFY_TOKEN'), GITHUB_TOKEN: v('GITHUB_TOKEN'),
    HEYGEN_API_KEY: v('HEYGEN_API_KEY'), HEYGEN_AVATAR: v('HEYGEN_AVATAR', '789cba3ed8ce45e98b0695720f3b8966'), HEYGEN_VOCE: v('HEYGEN_VOCE', 'e0a308623c8c4a3c99c8f66a900faccd'),
    CLAUDE_MODEL: v('CLAUDE_MODEL', 'claude-sonnet-5-5'), CLAUDE_MODEL_LIGHT: v('CLAUDE_MODEL_LIGHT', 'claude-haiku-5-5'), WEB_SEARCH_TOOL: v('WEB_SEARCH_TOOL', 'web_search_20250305'),
    GEMINI_MODELS: String(v('GEMINI_MODELS', 'gemini-3.6-flash,gemini-3-flash-preview')).split(',').map((s) => s.trim()).filter(Boolean),
    APIFY_TIKTOK_ACTOR: v('APIFY_TIKTOK_ACTOR', 'clockworks/tiktok-scraper'),
    APIFY_INSTAGRAM_ACTOR: v('APIFY_INSTAGRAM_ACTOR', 'apify/instagram-scraper'),
    NUM_RIFERIMENTI: Number(v('NUM_RIFERIMENTI', 9)), DURATA_MAX: Number(v('DURATA_MAX', 90)), ISCRITTI_MIN: Number(v('ISCRITTI_MIN', 60000)), RIUNIONE: v('RIUNIONE', 'no'), // 'si' riaccende la riunione con le proposte e la riunione settimanale
    PROFILI_MODELLO: v('PROFILI_MODELLO', ''), // profili Instagram scelti da Johnny come modelli di montaggio, separati da virgola
    SOLO_MIO: v('SOLO_MIO', 'si'), // dal 2 dic 2026 l'agenzia lavora SOLO sul profilo Instagram di Johnny: niente clienti ("no" li riapre)
    VISTE_MIN: Number(v('VISTE_MIN', 100000)), TEMA_CAROSELLI: v('TEMA_CAROSELLI', 'notizie'),
    MESI_RICERCA: Number(v('MESI_RICERCA', 18)), FPS_ANALISI: Number(v('FPS_ANALISI', 4)),
    HEYGEN_DOLLARI_MINUTO: v('HEYGEN_DOLLARI_MINUTO', '1'), HEYGEN_SCENE_MESE: v('HEYGEN_SCENE_MESE', '12'), ZERO_SPESA: v('ZERO_SPESA', 'si'), COSTI_FISSI: v('COSTI_FISSI', 'Cloudflare Workers Paid:5,Apify (piano gratuito):0'), CAMBIO_USD_EUR: v('CAMBIO_USD_EUR', '0.86'), IG_CLIENTE_ID: v('IG_CLIENTE_ID', '3'), FORMATO_FEED: v('FORMATO_FEED', '4:5'), AUTO_PROGRAMMA: v('AUTO_PROGRAMMA', 'si'), PROFILO_DIRETTO: v('PROFILO_DIRETTO', 'no'),
    _rec: env, _salvate: salvate, _env: Object.fromEntries(CHIAVI_SEGRETE.map((k) => [k, !!env[k]])),
  };
}

// Johnny approva SOLO il risultato finale: copioni e testi passano da soli alla produzione.
// Per rimettere le approvazioni intermedie: impostazione APPROVAZIONI_INTERMEDIE = si
// REEL DI RIFERIMENTO FISSI di un cliente: i link che Johnny indica come "il livello da raggiungere". Entrano in ogni suo reel
// come riferimenti diretti: il motore li guarda (una volta, poi restano in memoria) e il montaggio prende ritmo e stile da lì.
// il contesto della richiesta in corso (serve a far continuare un lavoro dopo aver già risposto al telefono)
export const CTX = new WeakMap();
export async function riferimentiCliente(env, id) {
  if (!id) return [];
  const r = await one(env, 'SELECT riferimenti FROM clienti WHERE id=?', id).catch(__att(() => null));
  return (J(r?.riferimenti, []) || []).filter((l) => /^https?:\/\//.test(l)).slice(0, 5);
}
export async function intermedie(env) {
  return (await one(env, "SELECT valore FROM impostazioni WHERE chiave='APPROVAZIONI_INTERMEDIE'").catch(__att(() => null)))?.valore === 'si';
}

// IL CALENDARIO DEL LAVORO: quando Johnny chiede contenuti "al giorno" in un periodo, la richiesta porta un blocco
// [CALENDARIO: dal 2026-12-01 al 2026-12-23; post 1 al giorno; storie 2 per contenuto]. Da qui: i giorni di uscita per tipo e quante storie.
export const BLOCCO_CAL = /\[CALENDARIO:[^\]]*\]/;
export function calendarioDelLavoro(testo) {
  const b = (String(testo || '').match(BLOCCO_CAL) || [])[0]; if (!b) return null;
  const p = b.match(/dal (\d{4})-(\d\d)-(\d\d) al (\d{4})-(\d\d)-(\d\d)/), giorni = [];
  if (p) { const a = Date.UTC(+p[1], p[2] - 1, +p[3]), z = Date.UTC(+p[4], p[5] - 1, +p[6]); for (let t = a; t <= z && giorni.length < 93; t += 86400e3) giorni.push(new Date(t).toISOString().slice(0, 10)); }
  const out = { blocco: b, giorni, storie: null };
  for (const k of ['post', 'carosello', 'reel']) {
    const m = b.match(new RegExp(k + ' (\\d+) (al giorno|in tutto)')); if (!m || !giorni.length) continue;
    const n = Math.max(1, +m[1]);
    out[k] = m[2] === 'al giorno' ? giorni.flatMap((g) => Array(n).fill(g)) : Array.from({ length: n }, (_, i) => giorni[Math.min(giorni.length - 1, Math.floor(i * giorni.length / n))]);
  }
  const st = b.match(/storie (\d+) per contenuto/); if (st) out.storie = Math.min(5, Math.max(1, +st[1]));
  return out;
}
// divide una quantità grande in più lavori (i tetti per lavoro non tagliano niente)
export const parti = (tot, per) => { const n = Math.ceil(tot / per); return Array.from({ length: n }, (_, k) => Math.min(per, tot - k * per)); };
