import { firmaSorgenti, linkFirmato, servi } from './archivio.js';
import { motoreImporta } from './importa.js';
import { motoreImpagina } from './impagina.js';
// Motore "occhi" su GitHub Actions (repo johnhant91/momento-montaggio). Si presenta con l'identità OIDC firmata da GitHub,
// prende i video da guardare (reel di riferimento o clip pCloud), li misura (ffmpeg, Whisper) ed estrae i fotogrammi chiave.
// La regia manda misure + fotogrammi a Claude (la chiave resta su Cloudflare: su GitHub non c'è nessuna chiave).
import { J, all, log, one, ora, run, configurazione } from './db.js';
import { analisiClip, analisiRiferimento, chiaveClip, chiaveRif } from './lavoro.js';
import * as S from './servizi.js';
import { chi } from './consumi.js';
import { testoCopertina } from './heygen_montaggio.js';

const REPO = 'johnhant91/momento-montaggio';
const AUD = 'momento-reel';
const COLONNA = { riferimenti: 'riferimenti', clip: 'clip' };
const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));

async function identitaGitHub(auth) {
  const tok = String(auth || '').replace(/^Bearer\s+/i, '').trim();
  const parti = tok.split('.');
  if (parti.length !== 3) return null;
  let hdr, pl;
  try { hdr = JSON.parse(new TextDecoder().decode(b64u(parti[0]))); pl = JSON.parse(new TextDecoder().decode(b64u(parti[1]))); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt; return null; }
  const aud = Array.isArray(pl.aud) ? pl.aud : [pl.aud];
  if (pl.iss !== 'https://token.actions.githubusercontent.com' || !aud.includes(AUD)) return null;
  if (String(pl.repository || '').toLowerCase() !== REPO || !pl.exp || pl.exp * 1000 < Date.now()) return null;
  const jwks = await (await fetch('https://token.actions.githubusercontent.com/.well-known/jwks', { cf: { cacheTtl: 3600, cacheEverything: true } })).json();
  const jwk = (jwks.keys || []).find((k) => k.kid === hdr.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(parti[2]), new TextEncoder().encode(parti[0] + '.' + parti[1]));
  return ok ? pl : null;
}

const codice = (link) => { try { return new URL(link).searchParams.get('code'); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt; return String(link || '').match(/code=([\w-]+)/)?.[1] || null; } }; // anche dentro l'elenco JSON dei video da link

// aggiorna UN elemento dentro l'elenco (json_set è atomico: le risposte in parallelo non si pestano i piedi)
async function aggiorna(env, id, colonna, indice, el) {
  await run(env, `UPDATE lavori SET ${colonna}=json_set(${colonna}, ?, json(?)), motore_visto=? WHERE id=?`, `$[${Math.trunc(indice)}]`, JSON.stringify(el), ora(), id);
}

const PENDENTE = (col) => `EXISTS (SELECT 1 FROM json_each(lavori.${col}) WHERE json_extract(value, '$.stato')='da_guardare')`;

// verso del girato: Claude guarda i fotogrammi (a lotti di 10) e dice di quanto girare quelli coricati
const PROMPT_VERSO = `Controlli il verso dei fotogrammi di un girato. Per ogni immagine guarda se è DRITTA: persone in piedi
con la testa in alto, tavoli, banchi e pavimento in basso, oggetti appoggiati sotto, scritte leggibili da sinistra a destra.
Se la camera era tenuta in verticale l'immagine esce CORICATA: persone sdraiate di lato, piano del tavolo in verticale, scritte che
corrono dall'alto in basso. Rispondi SOLO JSON: {"gradi": [n, n, ...]} uno per immagine nell'ordine:
0 se è dritta, 90 se va girata di 90° in senso ORARIO per diventare dritta, -90 se in senso ANTIORARIO, 180 se è capovolta.
Guarda bene la gravità: liquidi che colano, impasto che cade, oggetti appoggiati. Un'inquadratura orizzontale dritta è 0.`;
async function chiediVerso(cfg, immagini) {
  const gradi = [];
  for (let k = 0; k < immagini.length; k += 10) {
    const lotto = immagini.slice(k, k + 10);
    const out = await S.claudeVisione(cfg, cfg.CLAUDE_MODEL, PROMPT_VERSO, `Immagini: ${lotto.length}.`, lotto.map((j, n) => ({ cosa: `fotogramma ${n + 1}`, jpeg: j })), 2000);
    for (let n = 0; n < lotto.length; n++) { const g = Number(out?.gradi?.[n]); gradi.push([90, -90, 180].includes(g) ? g : 0); }
  }
  return gradi;
}

export async function motoreApi(req, env, url) {
  const p = url.pathname, m = req.method;
  if (p.startsWith('/api/motore/verso-prova/') && m === 'POST') {
    if (!(await identitaGitHub(req.headers.get('authorization')))) return json({ errore: 'motore non riconosciuto' }, 401);
    if (p.endsWith('/prendi')) {
      const c = (await one(env, "SELECT valore FROM impostazioni WHERE chiave='PROVA_VERSO'"))?.valore || 'Clienti/PANIFICIO NONNO ENRICO';
      const F = await all(env, "SELECT percorso, nome, dimensione FROM archivio WHERE tipo='video' AND percorso >= ? AND percorso < ? ORDER BY percorso", c + '/', c + '0');
      const o = new URL(req.url).origin;
      return json({ cartella: c, file: await Promise.all(F.map(async (f) => ({ nome: f.nome, url: await linkFirmato(env, o, f.percorso) }))) });
    }
    // IL FOGLIO DEL REEL FINITO PER IL REVISORE (Claude in abbonamento, 1 dic 2026). Esce da qui SOLO cifrato (AES-256): finisce su un ramo
    // pubblico di GitHub, quindi senza chiave è illeggibile. La chiave resta nel KV privato di Cloudflare, dove la legge solo il cervello.
    if (p.endsWith('/qa')) {
      const id = Number(new URL(req.url).searchParams.get('id')) || 0;
      const img = await env.VIDEO.get(`lavoro-${id}/qa.jpg`, 'arrayBuffer');
      if (!img) return json({ errore: 'non trovato' }, 404);
      const hex = (u) => [...u].map((b) => b.toString(16).padStart(2, '0')).join(''), bin = (h) => Uint8Array.from(h.match(/../g).map((x) => parseInt(x, 16)));
      let c = J(await env.VIDEO.get(`qa-chiave-${id}`), null);
      if (!/^[0-9a-f]{64}$/.test(c?.k || '') || !/^[0-9a-f]{32}$/.test(c?.iv || '')) c = { k: hex(crypto.getRandomValues(new Uint8Array(32))), iv: hex(crypto.getRandomValues(new Uint8Array(16))) };
      await env.VIDEO.put(`qa-chiave-${id}`, JSON.stringify(c), { expirationTtl: 3 * 86400 });
      const chiave = await crypto.subtle.importKey('raw', bin(c.k), 'AES-CBC', false, ['encrypt']);
      const cifrato = await crypto.subtle.encrypt({ name: 'AES-CBC', iv: bin(c.iv) }, chiave, img);
      return new Response(cifrato, { headers: { 'content-type': 'application/octet-stream' } });
    }
    // COPERTINE DEI REEL HEYGEN (5 dic 2026): quali mancano, e la copertina JPEG fatta da GitHub
    if (p.endsWith('/copertine-lista')) {
      const R = await all(env, `SELECT id, prompt, piano FROM lavori WHERE stile LIKE '%"heygen":true%' AND json_extract(montaggio,'$.stato')='fatto'
        AND COALESCE(json_extract(montaggio,'$.copertina_ok'),0) IN (0,'false') AND COALESCE(json_extract(montaggio,'$.copertina_tentativi'),0) < 3 ORDER BY id LIMIT 30`);
      return json(R.map((L) => ({ id: L.id, ...testoCopertina(J(L.piano, {}), (String(L.prompt || '').match(/Titolo: (.*?)\. Gancio:/) || [])[1]) })));
    }
    if (p.endsWith('/copertina-su')) {
      const id = Number(new URL(req.url).searchParams.get('id')) || 0;
      const L = await one(env, 'SELECT id, montaggio FROM lavori WHERE id=?', id);
      if (!L) return json({ errore: 'non trovato' }, 404);
      const mo = J(L.montaggio, {}) || {};
      if (new URL(req.url).searchParams.get('errore')) {
        mo.copertina_tentativi = (mo.copertina_tentativi || 0) + 1;
        await run(env, 'UPDATE lavori SET montaggio=? WHERE id=?', JSON.stringify(mo), id);
        if (mo.copertina_tentativi >= 3) await log(env, id, 'editor', '⚠️ copertina non riuscita dopo 3 tentativi: il reel esce col fotogramma scelto da Instagram', 'warn');
        return json({ ok: true });
      }
      const img = await req.arrayBuffer();
      const b = new Uint8Array(img.slice(0, 3));
      if (img.byteLength < 5000 || img.byteLength > 8 * 1048576 || b[0] !== 0xff || b[1] !== 0xd8) return json({ errore: 'serve un JPEG' }, 400);
      await env.VIDEO.put(`lavoro-${id}/copertina.jpg`, img, { metadata: { tipo: 'image/jpeg' } });
      Object.assign(mo, { copertina: `lavoro-${id}/copertina.jpg`, copertina_ok: true });
      await run(env, 'UPDATE lavori SET montaggio=?, aggiornato=? WHERE id=?', JSON.stringify(mo), ora(), id);
      await log(env, id, 'editor', '🖼️ copertina pronta (titolo + viso, colori del profilo)');
      return json({ ok: true });
    }
    // ALLENAMENTO DEL MONTATORE (4 dic 2026): il piano di un reel, per rimontarlo su GitHub senza toccare il lavoro e senza spendere API
    if (p.endsWith('/piano')) {
      const id = Number(new URL(req.url).searchParams.get('id')) || 0;
      const L = await one(env, 'SELECT id, montaggio FROM lavori WHERE id=?', id);
      const piano = J(L?.montaggio, {})?.piano;
      if (!piano) return json({ errore: 'non trovato' }, 404);
      return json({ id, tipo: 'montaggio', pass: '', piano: await firmaSorgenti(env, new URL(req.url).origin, piano) });
    }
    // il reel finito (a pezzi da 20 MB nel KV), per controllarlo cifrato dallo studio
    if (p.endsWith('/reel')) {
      const id = Number(new URL(req.url).searchParams.get('id')) || 0;
      const n = Number(new URL(req.url).searchParams.get('n')) || 0;
      const kk = new URL(req.url).searchParams.get('k') || '';
      const base = /^(lavoro-\d+|backup\/lavoro-\d+-v\d+)\/reel\.mp4$|^post-\d+\/\d+-\d+\.png$/.test(kk) ? kk : `lavoro-${id}/reel.mp4`;
      const chiave = base + (n ? '#' + n : '');
      const { value, metadata } = await env.VIDEO.getWithMetadata(chiave, { type: 'arrayBuffer' });
      if (!value) return json({ errore: 'non trovato' }, 404);
      return new Response(value, { headers: { 'content-type': 'application/octet-stream', 'x-parti': String(metadata?.parti || 1) } });
    }
    // il reel montato a mano da Johnny (link pCloud salvato nelle impostazioni, mai nei log pubblici).
    // pCloud lega il link di download all'IP di chi lo chiede: il file passa da qui
    if (p.endsWith('/umano')) {
      const link = (await one(env, "SELECT valore FROM impostazioni WHERE chiave='PROVA_UMANO'"))?.valore;
      if (!link) return json({});
      const F = (await S.pcloudClip(link)).filter((f) => f.tipo !== 'musica' && f.tipo !== 'immagine');
      if (!F.length) return json({ errore: 'nessun video nel link' });
      const r = await fetch(await S.pcloudLinkDownload(link, F[0].fileid));
      return new Response(r.body, { status: r.status, headers: { 'content-type': 'application/octet-stream', 'x-nome': encodeURIComponent(F[0].nome) } });
    }
    // copie leggere per il taglio dal telefono di un reel già montato
    if (p.endsWith('/proxy-lista')) {
      const id = Number(new URL(req.url).searchParams.get('id')) || 0;
      const L = await one(env, 'SELECT id, montaggio, clip FROM lavori WHERE id=?', id);
      if (!L) return json({ errore: 'non trovato' }, 404);
      const tutte = J(L.clip, []) || [], m = J(L.montaggio, {});
      const segs = [...(m.piano?.segmenti || []), ...(m.piano?.riserve || [])];
      const o = new URL(req.url).origin;
      const out = [];
      for (const [k, t] of (m.revisore?.tratti || []).entries()) {
        const c = tutte.find((x) => x.nome === t.nome);
        if (c?.sorgente?.tipo !== 'archivio') continue;
        const seg = segs.find((x) => x.nome === t.nome) || {};
        out.push({ k, nome: t.nome, url: await linkFirmato(env, o, c.sorgente.percorso), ruota: Number(seg.ruota ?? c.analisi?.rotazione ?? 0) || 0 });
      }
      return json({ pezzi: out });
    }
    if (p.endsWith('/proxy-su')) {
      const q = new URL(req.url).searchParams, id = Number(q.get('id')) || 0, k = Number(q.get('k'));
      if (!(k >= 0 && k < 40)) return json({ errore: 'pezzo' }, 400);
      await env.VIDEO.put(`lavoro-${id}/proxy-${k}.mp4`, await req.arrayBuffer(), { metadata: { tipo: 'video/mp4' } });
      return json({ ok: true });
    }
    if (p.endsWith('/proxy-fatto')) {
      const id = Number(new URL(req.url).searchParams.get('id')) || 0;
      await run(env, "UPDATE lavori SET montaggio=json_set(montaggio,'$.revisore.proxy',json('true')) WHERE id=?", id);
      return json({ ok: true });
    }
    if (p.endsWith('/esito')) {
      const d = await req.json().catch(__att(() => ({})));
      const cfg = chi(await configurazione(env), { area: 'reel', agente: 'occhi' });
      let gradi;
      try { gradi = await chiediVerso(cfg, (d.immagini || []).slice(0, 200)); } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; return json({ errore: String(e?.message || e).slice(0, 300) }, 500); }
      await run(env, 'INSERT OR REPLACE INTO impostazioni (chiave, valore) VALUES (?,?)', 'PROVA_VERSO_ESITO', JSON.stringify({ quando: ora(), nomi: d.nomi || [], gradi }));
      return json({ gradi });
    }
  }
  if (p.startsWith('/api/motore/importa')) return motoreImporta(req, env, p, m, json, identitaGitHub);
  if (p.startsWith('/api/motore/impagina')) return motoreImpagina(req, env, p, m, json, identitaGitHub, linkFirmato);

  // 0) c'è qualcosa da guardare? (solo sì/no, senza dettagli: serve al motore per non installare niente se non serve)
  if (p === '/api/motore/coda' && m === 'GET') {
    const solo = Number(url.searchParams.get('lavoro')) || 0; // motore dedicato a un reel
    const r = await one(env, `SELECT COUNT(*) AS n FROM lavori WHERE stato='in_corso' AND (?=0 OR id=?) AND (
      (fase='riferimenti' AND riferimenti IS NOT NULL AND ${PENDENTE('riferimenti')}) OR (fase='clip' AND clip IS NOT NULL AND ${PENDENTE('clip')}) OR
      (fase='montaggio' AND json_extract(montaggio, '$.stato')='da_fare'))`, solo, solo);
    return json({ lavoro: (r?.n || 0) > 0 });
  }

  // 1) il motore chiede lavoro
  if (p === '/api/motore/prossimo' && m === 'POST') {
    const chiE = await identitaGitHub(req.headers.get('authorization'));
    if (!chiE) return json({ errore: 'motore non riconosciuto' }, 401);
    const DOVE = chiE.runner_environment === 'self-hosted' ? 'il tuo Mac' : 'motore GitHub'; // dove sta girando davvero
    const adesso = ora();
    const solo = Number(url.searchParams.get('lavoro')) || 0; // motore dedicato a un reel: prende solo quello
    const pass = [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const L = await one(env, `UPDATE lavori SET motore_pass=?, motore_fino=?, motore_visto=? WHERE id = (
        SELECT id FROM lavori WHERE stato='in_corso' AND (motore_fino IS NULL OR motore_fino < ?) AND (?=0 OR id=?) AND (
          (fase='riferimenti' AND riferimenti IS NOT NULL AND ${PENDENTE('riferimenti')}) OR
          (fase='clip' AND clip IS NOT NULL AND ${PENDENTE('clip')}) OR
          (fase='montaggio' AND json_extract(montaggio, '$.stato')='da_fare'))
        ORDER BY CASE WHEN fase='montaggio' THEN 0 ELSE 1 END, id LIMIT 1)
      RETURNING id, fase, pcloud, riferimenti, clip, montaggio`, pass, new Date(Date.now() + 55 * 60e3).toISOString(), adesso, adesso, solo, solo);
    if (!L) return new Response(null, { status: 204 });
    // il Mac ha preso questo lavoro: è acceso, quindi anche la fase dopo (es. il montaggio dopo le misure) va chiesta a lui e non
    // alle macchine di GitHub, molto più lente (1 dic 2026: misure 2 minuti sul Mac contro 16 su GitHub)
    if (chiE.runner_environment === 'self-hosted') await run(env, 'DELETE FROM impostazioni WHERE chiave=?', 'MAC_PROVATO_' + L.id).catch(() => {});
    const tipo = L.fase;
    if (tipo === 'montaggio') {
      const m = J(L.montaggio, {});
      await log(env, L.id, 'motore', `⚙️ ${DOVE} al lavoro: scarico ${new Set([...(m.piano.segmenti || []), ...(m.piano.broll || []), ...(m.piano.slide || [])].map((s) => s.fileid || s.url)).size} file e monto il reel (${m.piano.formato || 'montaggio'})`);
      // chiave per cifrare la cache delle clip sul motore (repo pubblico: le clip dei clienti in cache sono sempre cifrate)
      let cache_key = null;
      if (env.IG_INTERNO_KEY) {
        const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.IG_INTERNO_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
        cache_key = [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('clipcache-v1')))].map((b) => b.toString(16).padStart(2, '0')).join('');
      }
      return json({ id: L.id, tipo, pass, cache_key, pcloud_code: codice(L.pcloud), pcloud_eu: /(^|\/\/)e\.|eapi/.test(L.pcloud || ''), piano: await firmaSorgenti(env, url.origin, m.piano) });
    }
    const elenco = J(tipo === 'riferimenti' ? L.riferimenti : L.clip, []);
    const elementi = await Promise.all(elenco.map((x, i) => [x, i]).filter(([x]) => x.stato === 'da_guardare').map(async ([x, i]) => tipo === 'riferimenti'
      ? { indice: i, nome: `${x.video.piattaforma} · ${(x.video.titolo || x.video.url || '').slice(0, 60)}`, url: x.video.url,
          // i file di Apify li scarica la regia (ha il token), il motore passa da qui
          video_url: x.video.video_url ? (x.video.video_url.includes('api.apify.com') ? `${url.origin}/api/motore/${L.id}/scarica?i=${i}&tipo=riferimenti&pass=${pass}` : x.video.video_url) : null }
      : { indice: i, nome: x.nome, tipo: x.tipo || x.tecnico?.tipo || 'video', fileid: x.sorgente?.tipo === 'pcloud' || !x.sorgente ? x.fileid : null, video_url: x.sorgente?.tipo === 'url' ? x.sorgente.url : x.sorgente?.tipo === 'archivio' ? await linkFirmato(env, url.origin, x.sorgente.percorso) : null, dimensione: x.dimensione }));
    await log(env, L.id, 'motore', `⚙️ ${DOVE} al lavoro: ${elementi.length} ${tipo === 'riferimenti' ? 'reel da scaricare e misurare' : 'clip da scaricare e misurare'}`);
    return json({ id: L.id, tipo, pass, pcloud_code: codice(L.pcloud), pcloud_eu: /(^|\/\/)e\.|eapi/.test(L.pcloud || ''), elementi });
  }

  const mm = p.match(/^\/api\/motore\/(\d+)\/(elemento|errore|fine|scarica|log|video|anteprima|copertina|esito|logo|fuoco|verso|proxy-\d{1,2})$/);
  if (!mm) return json({ errore: 'non trovato' }, 404);
  const id = Number(mm[1]);
  const L = await one(env, 'SELECT id, prompt, piano, fase, riferimenti, clip, montaggio, motore_pass, pcloud FROM lavori WHERE id=?', id);
  const pass = req.headers.get('x-pass') || url.searchParams.get('pass') || '';
  if (!L || !L.motore_pass || pass.length < 32 || pass !== L.motore_pass) return json({ errore: 'lasciapassare non valido' }, 403);
  const tipo = COLONNA[url.searchParams.get('tipo')] || (L.fase === 'riferimenti' ? 'riferimenti' : 'clip');
  const elenco = J(L[tipo], []);
  const indice = Number(url.searchParams.get('i'));
  const el = elenco[indice];
  const nome = (x) => (tipo === 'riferimenti' ? `${x.video.piattaforma} ${x.video.id}` : x.nome);

  // ---- montaggio: avanzamento dei reparti, video, anteprima, esito del revisore
  // il montatore chiede dove sta nell'immagine l'oggetto su cui va l'attenzione (es. "la scatola")
  // il montatore chiede se il girato è coricato (camera tenuta in verticale): un fotogramma per clip, una sola chiamata
  if (mm[2] === 'verso' && m === 'POST') {
    const d = await req.json().catch(__att(() => ({})));
    const im = (d.immagini || []).slice(0, 60);
    if (!im.length) return json({ gradi: [] });
    const cfg = chi(await configurazione(env), { area: 'reel', lavoro_id: Number(id) || null, agente: 'occhi' });
    try { return json({ gradi: await chiediVerso(cfg, im) }); } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; return json({ gradi: [], errore: String(e?.message || e).slice(0, 200) }); }
  }
  if (mm[2] === 'fuoco' && m === 'POST') {
    const d = await req.json().catch(__att(() => ({})));
    if (!d.jpeg || !d.oggetto) return json({ errore: 'dati mancanti' }, 400);
    const cfg = chi(await configurazione(env), { area: 'reel', lavoro_id: Number(id) || null, agente: 'editor' });
    // VELOCITÀ (1 dic 2026): questa ricerca passa dall'occhio gratuito, che quando è carico risponde dopo 2 minuti o non risponde: con
    // 10 clip il montaggio durava 20 minuti invece di 6. Ora ha 12 secondi; se non ce la fa, per 20 minuti non si chiede più e
    // l'inquadratura resta piena (centrata), che per una clip d'archivio va bene.
    if (S.zeroSpesa(cfg) && await env.VIDEO.get('occhio-lento').catch(() => null)) return json({ trovato: false, errore: 'occhio gratuito sospeso' });
    try {
      const foto = (Array.isArray(d.fotogrammi) && d.fotogrammi.length ? d.fotogrammi : [d.jpeg]).slice(0, 3);
      const conTempo = (pr) => S.zeroSpesa(cfg) ? Promise.race([pr, new Promise((_, no) => setTimeout(() => no(new Error('TEMPO_SCADUTO: occhio gratuito troppo lento')), 12000))]) : pr;
      const out = await conTempo(S.claudeVisione(cfg, cfg.CLAUDE_MODEL_LIGHT, `Sei l'operatore che decide dove stringere l'inquadratura di un pezzo di video. Ricevi ${foto.length > 1 ? foto.length + ' fotogrammi dello STESSO pezzo (inizio, metà, fine)' : 'un fotogramma'} e il nome di un oggetto.
Trova l'oggetto. Se l'oggetto esatto non si vede o si chiama in un altro modo, NON arrenderti: scegli il SOGGETTO PRINCIPALE dell'azione, cioè quello che l'occhio guarda (le mani che lavorano, il prodotto, il piatto, il viso).
Dai UN riquadro che contenga il soggetto in TUTTI i fotogrammi (se si sposta, il riquadro copre tutto il percorso). Rispondi SOLO JSON:
{"trovato": bool, "esatto": bool, "x": centro orizzontale 0-1, "y": centro verticale 0-1, "w": larghezza 0-1, "h": altezza 0-1}
Le misure sono frazioni dell'immagine (0,0 = in alto a sinistra). "trovato": false SOLO se l'immagine è vuota, nera o senza un soggetto riconoscibile.`,
        `Oggetto da trovare: ${String(d.oggetto).slice(0, 60)}`, foto.map((j, k) => ({ cosa: 'fotogramma ' + (k + 1), jpeg: j })), 900));
      const n = (v) => Math.min(1, Math.max(0, Number(v)));
      return json(out?.trovato ? { trovato: true, x: n(out.x), y: n(out.y), w: n(out.w), h: n(out.h) } : { trovato: false });
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e;
      if (S.zeroSpesa(cfg)) await env.VIDEO.put('occhio-lento', '1', { expirationTtl: 1200 }).catch(() => null);
      return json({ trovato: false, errore: String(e?.message || e).slice(0, 200) }); }
  }
  if (mm[2] === 'log' && m === 'POST') {
    const d = await req.json().catch(__att(() => ({})));
    const ag = ['editor', 'vfx', 'color', 'audio', 'sottotitoli', 'revisore', 'motore', 'caroselli'].includes(d.agente) ? d.agente : 'motore';
    await log(env, id, ag, String(d.messaggio || '').slice(0, 300), d.livello === 'warn' ? 'warn' : 'info');
    await run(env, 'UPDATE lavori SET motore_visto=? WHERE id=?', ora(), id);
    return json({ ok: true });
  }
  if ((mm[2] === 'video' || mm[2] === 'anteprima' || mm[2] === 'copertina' || /^proxy-\d+$/.test(mm[2])) && m === 'POST') {
    if (!env.VIDEO) return json({ errore: 'archivio video non collegato' }, 500);
    const lunghezza = Number(req.headers.get('content-length') || 0);
    // archivio: KV (max 25 MB a file: un reel a 1080p di 30-60 s sta sui 10-20 MB)
    if (!lunghezza || lunghezza > 25 * 1024 * 1024) return json({ errore: `file di ${Math.round(lunghezza / 1048576)} MB: oltre il limite di 25 MB` }, 400);
    const chiave = `lavoro-${id}/${mm[2] === 'video' ? 'reel.mp4' : mm[2].startsWith('proxy-') ? mm[2] + '.mp4' : mm[2] + '.jpg'}`;
    const tipo = mm[2] === 'video' || mm[2].startsWith('proxy-') ? 'video/mp4' : 'image/jpeg';
    // master oltre 20 MB: arriva a pezzi (parte 0 = chiave principale con i dati del file intero)
    const parte = Number(url.searchParams.get('parte') || 0), parti = Number(url.searchParams.get('parti') || 1);
    const k = parte ? `${chiave}#${parte}` : chiave;
    await env.VIDEO.put(k, await req.arrayBuffer(), { metadata: parte ? { tipo } : { tipo, parti, totale: Number(url.searchParams.get('totale') || lunghezza), parte_mb: 20 } });
    return json({ ok: true, chiave, parte, parti });
  }
  if (mm[2] === 'esito' && m === 'POST') {
    const d = await req.json().catch(__att(() => ({})));
    const mont = J(L.montaggio, {});
    if (d.errore) {
      mont.tentativi = (mont.tentativi || 0) + 1;
      mont.errore = String(d.errore).slice(0, 500);
      mont.stato = mont.tentativi < 2 ? 'da_fare' : 'errore';
      await log(env, id, 'editor', `montaggio non riuscito: ${mont.errore.slice(0, 200)}${mont.stato === 'da_fare' ? ' — riprovo' : ''}`, 'warn');
    } else {
      const foglio = d.revisore?.foglio;
      if (d.revisore) delete d.revisore.foglio;
      if (foglio && env.VIDEO) await env.VIDEO.put(`lavoro-${id}/qa.jpg`, Uint8Array.from(atob(foglio), (c) => c.charCodeAt(0)), { metadata: { tipo: 'image/jpeg' } }).catch(__att(() => {}));
      Object.assign(mont, { stato: 'fatto', qa: undefined, foglio: !!foglio, revisore: d.revisore || {}, video: `lavoro-${id}/reel.mp4`, anteprima: `lavoro-${id}/anteprima.jpg`, copertina: d.copertina ? `lavoro-${id}/copertina.jpg` : null, finito: ora() });
      delete mont.indicazioni_rimonta;
    }
    await run(env, 'UPDATE lavori SET montaggio=?, motore_pass=NULL, motore_fino=NULL, motore_visto=? WHERE id=?', JSON.stringify(mont), ora(), id);
    return json({ ok: true });
  }

  // logo del cliente per la chiusura (salvato nell'archivio dalla Regia)
  if (mm[2] === 'logo' && m === 'GET') {
    const lg = J(L.montaggio, {})?.piano?.logo || {};
    if (lg.archivio && env.ARCHIVIO) return servi(env, req, lg.archivio);
    const chiave = lg.kv;
    const dati = chiave ? await env.VIDEO.get(chiave, 'arrayBuffer') : null;
    if (!dati) return json({ errore: 'logo non trovato' }, 404);
    return new Response(dati, { headers: { 'content-type': 'image/png' } });
  }

  // scaricamento dei video Apify (servono il token, che resta qui)
  if (mm[2] === 'scarica' && m === 'GET') {
    if (!el?.video?.video_url) return json({ errore: 'niente da scaricare' }, 404);
    const cfg = await configurazione(env);
    const r = await fetch(el.video.video_url, { headers: { authorization: `Bearer ${cfg.APIFY_TOKEN}` } });
    return new Response(r.body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'video/mp4', ...(r.headers.get('content-length') ? { 'content-length': r.headers.get('content-length') } : {}) } });
  }

  // 2) arrivano misure + fotogrammi: Claude li guarda e scrive l'analisi
  if (mm[2] === 'elemento' && m === 'POST') {
    if (!el) return json({ errore: 'elemento sconosciuto' }, 400);
    const d = await req.json().catch(__att(() => null));
    if (d?.misure?.tecnico?.tipo === 'musica' && tipo === 'clip') {
      const mis = d.misure;
      const analisi = { descrizione: `musica: ${Math.round(mis.tecnico.durata_sec)} s, ${mis.bpm || '?'} BPM`, musica: mis.musica, misure: {} };
      Object.assign(el, { stato: 'fatto', analisi, tecnico: { ...(el.tecnico || {}), ...mis.tecnico }, errore: undefined });
      await env.DB.prepare('INSERT OR REPLACE INTO cache_analisi (chiave, dati, quando) VALUES (?,?,?)').bind(chiaveClip(el), JSON.stringify({ analisi, tecnico: el.tecnico }), ora()).run();
      await aggiorna(env, id, tipo, indice, el);
      await log(env, id, 'audio', `🎵 musica ascoltata: ${el.nome} — ${Math.round(mis.tecnico.durata_sec)} s, ${mis.musica?.bpm || '?'} BPM, la parte forte entra a ${mis.musica?.entrata ?? '?'} s`);
      return json({ ok: true });
    }
    if (!d?.misure || !Array.isArray(d.immagini) || !d.immagini.length) return json({ errore: 'dati mancanti' }, 400);
    const rif = tipo === 'riferimenti';
    const agente = rif ? 'occhi' : 'analista';
    const cfg = chi(await configurazione(env), { area: 'reel', lavoro_id: Number(id) || null, agente });
    const mis = d.misure;
    await log(env, id, agente, `sto guardando ${rif ? el.video.piattaforma + ' · ' + (el.video.titolo || el.video.url).slice(0, 50) : el.nome} (${mis.tecnico?.tipo === 'immagine' ? 'foto ' + (mis.tecnico?.risoluzione || '') : `${mis.tecnico?.risoluzione || '?'} · ${mis.tecnico?.fps || '?'} fps · ${mis.numero_tagli} tagli${mis.bpm_stimato ? ' · ' + mis.bpm_stimato + ' BPM' : ''}`})`);
    try {
      const sistema = rif ? analisiRiferimento(J(L.piano, {}).settore || '') : analisiClip(L.prompt);
      const testo = `MISURE ESATTE (ffmpeg + Whisper):\n${JSON.stringify(mis)}\n\nRispondi SOLO con il JSON richiesto.`;
      // reel di riferimento = video pubblici: li guarda Gemini col piano gratuito (zero costi); Claude solo se Gemini non risponde.
      // Le clip dei CLIENTI restano a Claude: il piano gratuito di Gemini usa i dati per addestrarsi.
      let analisi = null;
      // CLIP DELL'AVATAR (il parlato di Johnny fatto da HeyGen): non serve l'occhio. È sempre lui a mezzo busto che parla in camera,
      // e il parlato lo misura Whisper sul motore. Niente chiamata all'AI: così 27 reel insieme non bruciano la quota di Gemini
      // (4 dic 2026: tutti i reel del piano di dicembre fermi perché l'occhio di Gemini era esaurito sui video dell'avatar).
      if (!rif && /^avatar_\d+_\d+\.mp4$/.test(el.nome || '')) {
        const dur = Number(mis.tecnico?.durata_sec) || 30;
        const cosa = 'Johnny (avatar) a mezzo busto, frontale, parla in camera alla scrivania';
        const testoParlato = String(mis.parlato?.testo || mis.parlato?.trascrizione || (Array.isArray(mis.parlato?.parole) ? mis.parlato.parole.map((w) => w.w || w.testo || '').join(' ') : '')).slice(0, 400);
        analisi = { descrizione: cosa, luogo_luce: 'interno, luce morbida', momenti: [{ da: 0, a: Math.round(dur * 10) / 10, cosa_succede: cosa, inquadratura: 'mezzo_busto', piano: 'medium', movimento_camera: 'statico', direzione_movimento: 'statico' }],
          problemi: [], parlato: { presente: true, sintesi: testoParlato || null }, adatta_al_verticale: 'si', rotazione: 0, note_montaggio: 'clip dell\'avatar: analisi fissa senza AI, il parlato lo misura Whisper' };
        await log(env, id, agente, `${el.nome}: è il parlato dell'avatar, lo preparo senza occhio AI (${Math.round(dur)} s)`);
      }
      if (!analisi && rif && cfg.GEMINI_API_KEY) {
        try { analisi = await S.geminiVisione(cfg, sistema, testo, d.immagini.slice(0, 3)); } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; await log(env, id, agente, 'Gemini gratuito non disponibile (' + String(e.message).slice(0, 80) + '): uso Claude', 'warn'); }
      }
      if (!analisi) {
        try { analisi = await S.claudeVisione(cfg, rif ? cfg.CLAUDE_MODEL : cfg.CLAUDE_MODEL_LIGHT, sistema, testo, d.immagini.slice(0, 3), rif ? 7000 : 7000); }
        catch (e) {
          // CLIP D'ARCHIVIO E OCCHIO GRATUITO FERMO (quota del giorno finita): la clip è già stata scelta dall'occhio sull'anteprima e ha la
          // sua scena scritta nello storyboard. Invece di saltarla (e lasciare il reel senza immagini) si usa quella descrizione con le misure vere.
          const voce = (J(L.pcloud, []) || []).find((v) => v?.nome === el.nome);
          if (/ATTESA_CERVELLO/.test(String(e?.message || e)) || rif || !S.zeroSpesa(cfg) || !voce?.scena || !/^(pixabay|coverr|pexels)_/.test(el.nome || '')) throw e;
          const dur = Number(mis.tecnico?.durata_sec) || Number(voce.durata) || 8, cosa = String(voce.scena).replace(/^\d+\.\s*/, '');
          const [lw, lh] = String(mis.tecnico?.risoluzione || '').split('x').map(Number);
          analisi = { descrizione: cosa, luogo_luce: '', momenti: [{ da: 0.3, a: Math.max(1.5, Math.round((dur - 0.3) * 10) / 10), cosa_succede: cosa, inquadratura: 'piano_medio', piano: 'medium', movimento_camera: 'statico', direzione_movimento: 'statico', estetica: 7, soggetti: [], qualita: 4, uso_consigliato: 'sviluppo', perche: 'clip scelta dall\'occhio sull\'anteprima per questa scena' }],
            problemi: [], parlato: { presente: false, sintesi: null }, adatta_al_verticale: lh > lw ? 'si' : 'serve_reframe', rotazione: 0, note_montaggio: 'descrizione presa dallo storyboard: l\'occhio gratuito non era disponibile per guardare i fotogrammi', testo_nell_immagine: null, da_storyboard: true };
          await log(env, id, agente, `${el.nome}: occhio gratuito non disponibile, uso la descrizione della scena scelta sull'anteprima`, 'warn');
        }
      }
      if (rif) { // i numeri misurati vincono sempre sulle stime
        Object.assign(analisi, { numero_tagli: mis.numero_tagli, durata_media_inquadratura_sec: mis.durata_media_inquadratura_sec, durata_sec: mis.tecnico?.durata_sec });
        analisi.audio = { ...(analisi.audio || {}), bpm_stimato: mis.bpm_stimato ?? analisi.audio?.bpm_stimato ?? null, volume_lufs: mis.volume_lufs };
        analisi.misure = { tagli_sec: mis.tagli_sec, piu_breve: mis.inquadratura_piu_breve_sec, piu_lunga: mis.inquadratura_piu_lunga_sec, tagli_sul_beat_indice: mis.tagli_sul_beat_indice, parlato: mis.parlato };
        Object.assign(el, { stato: 'fatto', analisi, errore: undefined });
        await env.DB.prepare('INSERT OR REPLACE INTO cache_analisi (chiave, dati, quando) VALUES (?,?,?)').bind(chiaveRif(el.video), JSON.stringify(analisi), ora()).run();
      } else {
        analisi.misure = { qualita: mis.qualita_fotogrammi, movimento: mis.movimento_tra_fotogrammi, tagli_interni_sec: mis.tagli_sec, volume_lufs: mis.volume_lufs, parlato: mis.parlato, occhio: mis.occhio };
        Object.assign(el, { stato: 'fatto', analisi, tecnico: { ...(el.tecnico || {}), ...mis.tecnico }, errore: undefined });
        await env.DB.prepare('INSERT OR REPLACE INTO cache_analisi (chiave, dati, quando) VALUES (?,?,?)').bind(chiaveClip(el), JSON.stringify({ analisi, tecnico: el.tecnico }), ora()).run();
      }
      await aggiorna(env, id, tipo, indice, el);
      await log(env, id, agente, `guardato: ${rif ? el.video.piattaforma : el.nome} — ${String(rif ? analisi.perche_funziona || analisi.gancio?.cosa_succede : analisi.descrizione || '').slice(0, 130)}`);
      return json({ ok: true, uso: analisi._uso });
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e;
      const errore = String(e?.message || e).slice(0, 300);
      if (errore.startsWith('LIMITE_CLAUDE')) { // non è colpa del video: resta da guardare e il motore si ferma
        await log(env, id, agente, '⏸ Claude ha rifiutato per limite o credito esaurito: riprendo più tardi. ' + errore.slice(15, 160), 'warn');
        return json({ errore }, 429);
      }
      el.tentativi = (el.tentativi || 0) + 1;
      el.errore = errore;
      el.stato = el.tentativi < 3 ? 'da_guardare' : 'saltato';
      await aggiorna(env, id, tipo, indice, el);
      await log(env, id, agente, `${nome(el)}: ${errore}${el.stato === 'saltato' ? ' — saltato' : ` — riprovo (${el.tentativi}/3)`}`, 'warn');
      return json({ errore }, 502);
    }
  }

  // 3) il motore non è riuscito a scaricare/misurare un video
  if (mm[2] === 'errore' && m === 'POST') {
    if (!el) return json({ errore: 'elemento sconosciuto' }, 400);
    const d = await req.json().catch(__att(() => ({})));
    el.tentativi = (el.tentativi || 0) + 1;
    el.errore = String(d.errore || 'errore del motore').slice(0, 300);
    // un video che non si scarica (es. YouTube che blocca) è inutile riprovarlo 3 volte
    el.stato = el.tentativi < 3 && !/YouTube non ha lasciato|HTTP 4\d\d/.test(el.errore) ? 'da_guardare' : 'saltato';
    await aggiorna(env, id, tipo, indice, el);
    await log(env, id, 'motore', `${nome(el)}: ${el.errore}${el.stato === 'saltato' ? ' — saltato' : ' — riprovo'}`, 'warn');
    return json({ ok: true });
  }

  // 4) giro finito: libera il lavoro (se restano elementi da riprovare, il prossimo giro li riprende)
  if (mm[2] === 'fine' && m === 'POST') {
    if ((await req.json().catch(__att(() => ({})))).silenzioso) {
      // il motore ci ha già provato due volte in questo giro: il lavoro aspetta 20 minuti (così non blocca la coda degli
      // altri), gli elementi ancora da guardare contano un tentativo e al terzo vengono saltati
      let saltati = 0;
      for (const [i, x] of elenco.entries()) {
        if (x.stato !== 'da_guardare') continue;
        x.tentativi = (x.tentativi || 0) + 1;
        if (x.tentativi >= 3) { x.stato = 'saltato'; x.errore = x.errore || 'il motore non riesce a leggerlo (file danneggiato o troppo grande)'; saltati++; }
        await aggiorna(env, id, tipo, i, x);
      }
      await run(env, 'UPDATE lavori SET motore_pass=NULL, motore_fino=?, motore_visto=? WHERE id=?', new Date(Date.now() + 20 * 60e3).toISOString(), ora(), id);
      if (saltati) await log(env, id, 'motore', `${saltati} ${tipo === 'riferimenti' ? 'reel' : 'clip'} saltati: il motore non riesce a leggerli dopo 3 tentativi`, 'warn');
      return json({ ok: true });
    }
    await run(env, 'UPDATE lavori SET motore_pass=NULL, motore_fino=NULL, motore_visto=? WHERE id=?', ora(), id);
    const fatti = elenco.filter((x) => x.stato === 'fatto').length;
    await log(env, id, 'motore', `giro del motore finito: ${fatti}/${elenco.length} ${tipo === 'riferimenti' ? 'reel' : 'clip'} analizzati`);
    return json({ ok: true });
  }
  return json({ errore: 'metodo non consentito' }, 405);
}
