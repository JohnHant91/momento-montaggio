// IL MECCANICO (4 dic 2026, Johnny: "il sistema deve essere autonomo in tutto"). Quando un lavoro si ferma per un errore,
// prima di fermarsi davvero il meccanico prova a ripararlo da solo, a scalini:
//   1) PIANO: Claude (API) legge l'errore e il piano del Regista e toglie/corregge la parte che lo rompe (clip muta, grafica
//      scritta male, campo mancante). Il lavoro riparte.
//   2) CODICE: se l'errore è un difetto del montatore (file e riga nel motore), Claude scrive la correzione, va su un ramo
//      "ripara-*" di GitHub; il workflow ripara.yml la prova (compila + test) e SOLO se passa la porta su main. Il motore
//      (Mac o GitHub) prende il codice nuovo al lavoro dopo e il reel riparte da solo.
//   3) SEMPLICE: se non basta, rimonta il reel nello stesso stile ma senza riprese e grafiche extra.
// Johnny vede l'errore solo se falliscono tutti e tre. Ogni passo finisce nel registro.
import { J, log, ora, run } from './db.js';
import * as S from './servizi.js';

const REPO = 'JohnHant91/momento-montaggio';
const MAX_RIPARAZIONI = 3;

const SISTEMA_MECCANICO = `Sei il meccanico del montatore video automatico di Johnny (Python + ffmpeg, motore/*.py).
Un reel si è fermato con un errore. Decidi la riparazione più piccola e sicura.
- Se l'errore viene da un DATO del piano del Regista (una clip senza audio o rotta, una grafica o un b-roll scritto male, un campo con
  il tipo sbagliato, un indice che non esiste) rispondi con tipo "piano" e le modifiche al piano.
- Se l'errore è un DIFETTO DEL CODICE (eccezione Python dentro motore/*.py che succederebbe con qualsiasi piano simile) rispondi
  con tipo "codice": il codice te lo mando dopo.
- Se non è riparabile (file mancanti, servizio esterno giù) rispondi "nessuna".
Rispondi SOLO JSON: {"tipo":"piano|codice|nessuna","spiegazione":"una frase in italiano semplice","modifiche":[
 {"op":"togli","campo":"segmenti|broll|grafiche|evidenzia|titoli|cartelli|schede","indice":0},
 {"op":"imposta","percorso":"campo.sottocampo","valore":...}]}`;

const SISTEMA_CODICE = `Sei un ingegnere Python senior. Correggi il difetto nel codice del montatore video (motore/*.py) che ha causato l'errore.
Regole: correzione MINIMA e difensiva (gestisci il caso che rompe, non riscrivere), nessun cambiamento allo stile grafico o al
comportamento normale, niente nuove dipendenze, niente cancellazione di file. Ogni "vecchio" deve essere copiato ESATTAMENTE
dal codice che ti mando (stesse spaziature) ed essere unico nel file. Massimo 3 modifiche.
Rispondi SOLO JSON: {"spiegazione":"una frase in italiano semplice","modifiche":[{"file":"motore/formati.py","vecchio":"...","nuovo":"..."}]}`;

const gh = (cfg, path, opts = {}) => fetch('https://api.github.com/repos/' + REPO + path, {
  ...opts, headers: { authorization: `Bearer ${cfg.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'momento-meccanico', ...(opts.body ? { 'content-type': 'application/json' } : {}) },
});
const b64 = (s) => { const u = new TextEncoder().encode(s); let b = ''; for (let i = 0; i < u.length; i += 0x8000) b += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(b); };
const deb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(String(s).replace(/\n/g, '')), (c) => c.charCodeAt(0)));

// il piano senza i campi lunghi che non servono a capire l'errore
function pianoCorto(piano) {
  const p = JSON.parse(JSON.stringify(piano || {}));
  for (const k of ['testo_detto', 'caption', 'hashtag', 'musica_da_mettere', 'ganci_alternativi', 'note', 'copertina']) if (p[k] && String(JSON.stringify(p[k])).length > 300) p[k] = '(omesso)';
  for (const k of ['segmenti', 'broll']) if (Array.isArray(p[k])) p[k] = p[k].map((x) => (x && typeof x === 'object' ? { ...x, url: x.url ? '(url)' : undefined, fileid: undefined } : x));
  return JSON.stringify(p).slice(0, 14000);
}

function applica(piano, modifiche) {
  const fatte = [];
  // gli "togli" dall'indice più alto, così gli altri indici non scorrono
  const togli = modifiche.filter((x) => x?.op === 'togli' && Array.isArray(piano[x.campo]) && Number.isInteger(x.indice)).sort((a, b) => b.indice - a.indice);
  for (const x of togli) if (x.indice >= 0 && x.indice < piano[x.campo].length) { piano[x.campo].splice(x.indice, 1); fatte.push(`tolto ${x.campo}[${x.indice}]`); }
  for (const x of modifiche.filter((y) => y?.op === 'imposta' && typeof y.percorso === 'string' && !/__proto__|constructor|prototype/.test(y.percorso))) {
    const parti = x.percorso.split('.'); let o = piano;
    for (const k of parti.slice(0, -1)) { if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }
    o[parti.at(-1)] = x.valore; fatte.push(`impostato ${x.percorso}`);
  }
  return fatte;
}

// file e righe del motore citati nell'errore: "[formati.py:311:parlato > montatore.py:38:ff]"
const puntiNelCodice = (errore) => [...String(errore || '').matchAll(/([a-z_]+\.py):(\d+)/g)].map((m) => ({ file: 'motore/' + m[1], riga: Number(m[2]) }));

async function leggiFile(cfg, file, ref = 'main') {
  const r = await gh(cfg, `/contents/${file}?ref=${ref}`);
  if (!r.ok) throw new Error(`GitHub non mi fa leggere ${file} (${r.status})`);
  const d = await r.json();
  return { testo: deb64(d.content), sha: d.sha };
}

async function ripara_codice(env, cfg, L, m) {
  if (!cfg.GITHUB_TOKEN) return null;
  const punti = puntiNelCodice(m.errore).filter((p) => /^motore\/[a-z_]+\.py$/.test(p.file));
  if (!punti.length) return null;
  const files = {};
  for (const p of punti) if (!files[p.file]) files[p.file] = await leggiFile(cfg, p.file);
  const estratti = punti.map((p) => { const r = files[p.file].testo.split('\n'); const a = Math.max(0, p.riga - 70), b = Math.min(r.length, p.riga + 40);
    return `### ${p.file} (righe ${a + 1}-${b}, l'errore passa dalla riga ${p.riga})\n` + r.slice(a, b).join('\n'); }).join('\n\n');
  const q = await S.claude(cfg, SISTEMA_CODICE, `ERRORE DEL MONTAGGIO:\n${m.errore}\n\nCODICE:\n${estratti.slice(0, 40000)}`, { maxTokens: 6000 });
  const mod = (q?.modifiche || []).filter((x) => files[x.file] && typeof x.vecchio === 'string' && typeof x.nuovo === 'string' && x.vecchio && x.vecchio !== x.nuovo).slice(0, 3);
  if (!mod.length) return null;
  const nuovi = {};
  for (const x of mod) {
    const t = nuovi[x.file] ?? files[x.file].testo;
    if (t.split(x.vecchio).length !== 2) return null; // il pezzo da cambiare deve esserci una volta sola
    nuovi[x.file] = t.replace(x.vecchio, () => x.nuovo);
  }
  // ramo nuovo da main, un commit per file
  const base = await (await gh(cfg, '/git/ref/heads/main')).json();
  const ramo = `ripara-${L.id}-${Date.now().toString(36)}`;
  const cr = await gh(cfg, '/git/refs', { method: 'POST', body: JSON.stringify({ ref: 'refs/heads/' + ramo, sha: base.object.sha }) });
  if (!cr.ok) throw new Error(`GitHub non mi fa creare il ramo di riparazione (${cr.status}): serve un token con permesso di scrittura sul codice`);
  for (const [file, testo] of Object.entries(nuovi)) {
    const pr = await gh(cfg, `/contents/${file}`, { method: 'PUT', body: JSON.stringify({ message: `Meccanico: ${String(q.spiegazione || 'correzione automatica').slice(0, 120)} (reel #${L.id})`, content: b64(testo), sha: files[file].sha, branch: ramo }) });
    if (!pr.ok) throw new Error(`GitHub non ha accettato la correzione di ${file} (${pr.status})`);
  }
  return { ramo, spiegazione: String(q.spiegazione || '').slice(0, 200), file: Object.keys(nuovi) };
}

// Chiamato quando il montaggio è in errore. true = il lavoro riparte (o aspetta la riparazione), false = niente da fare.
export async function ripara(env, cfg, L, m) {
  const n = m.riparazioni || 0;
  if (n >= MAX_RIPARAZIONI || S.zeroSpesa(cfg) || !cfg.ANTHROPIC_API_KEY) return false;
  m.riparazioni = n + 1;
  const errore = String(m.errore || '').slice(0, 1500);
  await log(env, L.id, 'meccanico', `🔧 il montaggio si è fermato: provo a ripararlo da solo (tentativo ${n + 1} di ${MAX_RIPARAZIONI})`);
  let d = null;
  try {
    d = await S.claude(cfg, SISTEMA_MECCANICO, `ERRORE:\n${errore}\n\nPIANO DEL REGISTA:\n${pianoCorto(m.piano)}`, { maxTokens: 3000 });
  } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; await log(env, L.id, 'meccanico', `non riesco a chiedere a Claude: ${String(e.message || e).slice(0, 120)}`, 'warn'); }
  const riparti = async (cosa) => {
    m.stato = 'da_fare'; m.versione = (m.versione || 1) + 1;
    for (const k of ['errore', 'tentativi', 'video', 'anteprima', 'revisore', 'foglio']) delete m[k];
    await run(env, "UPDATE lavori SET montaggio=?, stato='in_corso', fase='montaggio', errore=NULL, tentativi=0, blocco_fino=NULL, motore_visto=NULL, motore_fino=NULL, motore_pass=NULL, aggiornato=? WHERE id=?", JSON.stringify(m), ora(), L.id);
    await log(env, L.id, 'meccanico', `✅ ${cosa}: rimonto il reel`);
    return true;
  };
  // 1) piano
  if (d?.tipo === 'piano' && Array.isArray(d.modifiche) && d.modifiche.length) {
    const fatte = applica(m.piano || (m.piano = {}), d.modifiche);
    if (fatte.length) return riparti(`${d.spiegazione || 'piano corretto'} (${fatte.join(', ').slice(0, 160)})`);
  }
  // 2) codice
  if (d?.tipo === 'codice' || puntiNelCodice(errore).length) {
    try {
      const c = await ripara_codice(env, cfg, L, m);
      if (c) {
        m.stato = 'riparazione'; m.riparazione = { ramo: c.ramo, quando: ora(), spiegazione: c.spiegazione };
        await run(env, "UPDATE lavori SET montaggio=?, stato='in_corso', fase='montaggio', errore=NULL, tentativi=0, aggiornato=? WHERE id=?", JSON.stringify(m), ora(), L.id);
        await log(env, L.id, 'meccanico', `🛠 difetto nel montatore: ${c.spiegazione}. Correzione su ${c.file.join(', ')}, la provo su GitHub (ramo ${c.ramo}) e se passa i test la metto in funzione`);
        return true;
      }
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; await log(env, L.id, 'meccanico', `correzione del codice non riuscita: ${String(e.message || e).slice(0, 160)}`, 'warn'); }
  }
  // 3) versione semplice nello stesso stile: niente b-roll e grafiche extra, solo parlato, sottotitoli e grafiche base
  if (!m.semplificato && m.piano) {
    m.semplificato = true;
    m.piano.broll = []; m.piano.grafiche = (m.piano.grafiche || []).filter((g) => g && typeof g === 'object' && g.tipo === 'riepilogo');
    return riparti('versione semplice dello stesso stile (senza riprese e grafiche extra)');
  }
  await log(env, L.id, 'meccanico', `⛔ non sono riuscito a ripararlo da solo: ${d?.spiegazione || errore.slice(0, 160)}`, 'warn');
  return false;
}

// Il lavoro aspetta che il workflow "ripara" provi la correzione. Se è arrivata su main il reel riparte, se è fallita si torna all'errore.
export async function controllaRiparazione(env, cfg, L, m) {
  const R = m.riparazione || {};
  const passati = (Date.now() - new Date(R.quando || 0).getTime()) / 60000;
  try {
    const cmp = await (await gh(cfg, `/compare/main...${R.ramo}`)).json();
    // "behind" o "identical": tutto quello che c'è sul ramo è già su main → la correzione è in funzione
    if (cmp?.status === 'behind' || cmp?.status === 'identical') {
      await gh(cfg, `/git/refs/heads/${R.ramo}`, { method: 'DELETE' }).catch(() => 0);
      m.riparazione = { ...R, esito: 'in funzione' };
      m.stato = 'da_fare'; m.versione = (m.versione || 1) + 1;
      for (const k of ['errore', 'tentativi', 'video', 'anteprima', 'revisore', 'foglio']) delete m[k];
      await run(env, "UPDATE lavori SET montaggio=?, aggiornato=? WHERE id=?", JSON.stringify(m), ora(), L.id);
      await log(env, L.id, 'meccanico', `✅ correzione provata e messa in funzione (${R.spiegazione || ''}): rimonto il reel`);
      return false;
    }
    const runs = await (await gh(cfg, `/actions/runs?branch=${encodeURIComponent(R.ramo)}&per_page=3`)).json();
    const ko = (runs?.workflow_runs || []).find((x) => x.status === 'completed' && x.conclusion !== 'success');
    if (ko || passati > 25) {
      m.stato = 'errore'; m.errore = `la correzione automatica non ha passato i test (${R.spiegazione || ''})`;
      await run(env, "UPDATE lavori SET montaggio=?, aggiornato=? WHERE id=?", JSON.stringify(m), ora(), L.id);
      await log(env, L.id, 'meccanico', `❌ la correzione non ha passato i test: non la metto in funzione`, 'warn');
      return false;
    }
  } catch (e) { if (passati > 25) { m.stato = 'errore'; await run(env, "UPDATE lavori SET montaggio=?, aggiornato=? WHERE id=?", JSON.stringify(m), ora(), L.id); } }
  return false; // si riguarda al giro dopo
}
