// POST E CAROSELLI: un comparto come quello dei Reel, ma per le immagini.
//  1. Ines (Instagram) e Tea (TikTok) cercano i post e i caroselli più virali della nicchia (via Apify; senza, Claude sul web).
//  2. Iris guarda le copertine e le slide dei migliori e ricava cosa funziona: ganci, struttura, stile grafico.
//  3. Ada guarda le foto che Johnny ha scattato (cartella pCloud) e sceglie le migliori, con lo spazio per i testi.
//  4. Pietro scrive i caroselli slide per slide (con la foto di ogni slide), Giulia caption e hashtag. Johnny approva.
//  5. Canva: i caroselli si impaginano su Canva (li crea Claude con Canva collegato) e tornano qui come PNG + link modificabile.
import { all, one, run, J, ora, configurazione, log, intermedie, calendarioDelLavoro, parti } from './db.js';
import { INSTAGRAM_2026, REGOLAMENTO, DURATA_MIN_REEL, regoleSettore } from './regolamento.js';
import * as S from './servizi.js';
import { SKILL } from './skill_testi.js';
import { chi } from './consumi.js';
import { cliente } from './agenzia.js';
import { instagram, firmaPubblica, annullaInstagram } from './avatar.js';
import { prossimoSlot } from './calendario_chiara.js';
import { MODELLI, descriviTemi, svegliaImpagina } from './impagina.js';
import { fileSotto } from './archivio.js';
import { clientePerNome, lineaCliente, testoLinea, ripassoChiara } from './chiara.js';

const BLOCCO_MIN = 12;
export const FASI_POST = [['ricerca', 'Post virali'], ['studio', 'Studio'], ['foto', 'Foto'], ['contenuti', 'Testi'], ['approvazione', 'Approvazione'], ['impagina', 'Impaginazione'], ['fatto', 'Pronto']];
const AGENTE_FASE = { ricerca: 'scout_ig', studio: 'occhi', foto: 'analista', contenuti: 'caroselli', scarica: 'caroselli' };

// lo schema si controlla UNA volta per istanza, non a ogni richiesta (erano decine di query in più per ogni pagina)
let _fattoPost;
// un flag, MAI una promessa condivisa: una promessa nata in una richiesta non si chiude nelle altre (Error 1101)
export async function schemaPost(env) { if (_fattoPost === true) return; await _schemaPost(env); _fattoPost = true; }
async function _schemaPost(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS post_lavori (id INTEGER PRIMARY KEY AUTOINCREMENT, cliente_id INTEGER, cliente TEXT, nicchia TEXT, tipo TEXT DEFAULT 'carosello',
    numero INTEGER DEFAULT 3, slide INTEGER DEFAULT 7, brief TEXT, pcloud TEXT, esempi TEXT, note TEXT, fase TEXT NOT NULL DEFAULT 'ricerca', stato TEXT NOT NULL DEFAULT 'in_corso',
    virali TEXT, studio TEXT, foto TEXT, contenuti TEXT, canva TEXT, slide_file TEXT, errore TEXT, tentativi INTEGER DEFAULT 0, blocco_fino TEXT, riunione_id INTEGER, creato TEXT, aggiornato TEXT)`).run();
  await env.DB.prepare('ALTER TABLE post_lavori ADD COLUMN campione_di INTEGER').run().catch(__att(() => {})); // il lavoro aspetta che Johnny approvi il campione (un altro lavoro, di 3 contenuti)
}

export async function nuovoLavoroPost(env, d) {
  await schemaPost(env);
  const C = d.cliente_id ? await cliente(env, d.cliente_id) : null;
  const r = await one(env, `INSERT INTO post_lavori (cliente_id, cliente, nicchia, tipo, numero, slide, brief, pcloud, esempi, note, riunione_id, creato, aggiornato)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id`, C?.id || Number(d.cliente_id) || null, String(C?.nome || d.cliente || '').slice(0, 120), String(d.nicchia || C?.nicchia || '').slice(0, 200),
    ['carosello', 'post', 'misto'].includes(d.tipo) ? d.tipo : 'carosello', Math.min(12, Math.max(1, Number(d.numero) || 3)), Math.min(10, Math.max(2, Number(d.slide) || 7)),
    String(d.brief || '').slice(0, 12000), String(d.pcloud || '').trim() || null, JSON.stringify((d.esempi || []).filter((x) => /^https:\/\//.test(x)).slice(0, 10)),
    String(d.note || '').slice(0, 2000), d.riunione || null, ora(), ora());
  if (d.campione_di) { // il resto della serie: fermo finché Johnny non approva il campione
    await run(env, "UPDATE post_lavori SET stato='attesa', campione_di=? WHERE id=?", Number(d.campione_di), r.id);
    await log(env, null, 'scout_ig', `⏸ lavoro post #${r.id} per ${C?.nome || d.cliente || 'cliente'}: ${d.numero} contenuti in attesa del campione (#${d.campione_di})`);
    return r.id;
  }
  await log(env, null, 'scout_ig', `🗂️ nuovo lavoro post #${r.id} per ${C?.nome || d.cliente || 'cliente'}: ${d.numero || 3} ${d.tipo || 'carosello'}, cerco i più virali della nicchia`);
  return r.id;
}

// UNA SERIE DI POST: sopra i 4 contenuti prima parte un CAMPIONE di 3. Johnny lo guarda: se va bene, il resto (blocchi da 10) parte con quello stile.
// Così uno stile sbagliato costa 3 contenuti da rifare, non tutta la serie.
export async function nuovaSeriePost(env, d) {
  const tot = Math.min(100, Math.max(1, Number(d.numero) || 3));
  const P = tot > 4 ? [3, ...parti(tot - 3, 10)] : [tot], ids = [];
  for (const [k, n] of P.entries()) {
    const testa = P.length === 1 ? '' : k === 0 ? `CAMPIONE DI STILE: questi ${n} contenuti sono la prova di una serie di ${tot}. Johnny li guarda e, se vanno bene, il resto della serie prende questo stile. Fai ${n} contenuti diversi tra loro per idea e composizione${d.tipo === 'misto' ? ' (almeno un post e un carosello)' : ''}, curati al massimo. `
      : `PARTE ${k} DI ${P.length - 1} del resto di una serie di ${tot} (dopo un campione di 3 già approvato): questi ${n} contenuti devono essere diversi dal campione e da quelli delle altre parti (idee, ganci, leve). `;
    ids.push(await nuovoLavoroPost(env, { ...d, numero: n, brief: testa + String(d.brief || ''), campione_di: k > 0 ? ids[0] : null }));
  }
  return ids;
}

// ------------------------------------------------------------------ 1. post e caroselli virali
const num = (v) => Math.round(Number(v) || 0);
function normIg(it) {
  const figli = it.childPosts || it.images || [];
  return {
    piattaforma: 'instagram', url: S.primo(it, 'url') || '', autore: S.primo(it, 'ownerUsername') || '', caption: String(S.primo(it, 'caption') || '').slice(0, 600),
    likes: num(S.primo(it, 'likesCount')), commenti: num(S.primo(it, 'commentsCount')), data: S.primo(it, 'timestamp') || '',
    carosello: /sidecar/i.test(it.type || '') || figli.length > 1, slide: Math.max(1, figli.length || 1),
    immagini: [S.primo(it, 'displayUrl'), ...figli.map((f) => (typeof f === 'string' ? f : f.displayUrl))].filter(Boolean).slice(0, 4),
    _video: /video/i.test(it.type || '') || !!it.videoUrl,
  };
}
function normTt(it) {
  const imm = (it.imagePost?.images || it.slideshowImageLinks || []).map((x) => x?.imageURL?.urlList?.[0] || x?.downloadLink || x?.tiktokLink || x).filter((x) => typeof x === 'string');
  return {
    piattaforma: 'tiktok', url: S.primo(it, 'webVideoUrl', 'url') || '', autore: S.primo(it, 'authorMeta.name') || '', caption: String(S.primo(it, 'text') || '').slice(0, 600),
    likes: num(S.primo(it, 'diggCount')), commenti: num(S.primo(it, 'commentCount')), condivisioni: num(S.primo(it, 'shareCount')), views: num(S.primo(it, 'playCount')),
    data: S.primo(it, 'createTimeISO') || '', carosello: imm.length > 1, slide: imm.length || 1, immagini: [S.primo(it, 'videoMeta.coverUrl', 'covers.0'), ...imm].filter(Boolean).slice(0, 4),
    _video: !imm.length,
  };
}
const forza = (p) => Math.log10(1 + (p.likes || 0) + 3 * (p.commenti || 0) + 4 * (p.condivisioni || 0)) + (p.carosello ? 0.3 : 0);

async function faseRicerca(env, cfg, P) {
  if (cfg._salvate?.RICERCA_SOCIAL !== 'si') { // regola 5: niente ricerca su Instagram e TikTok (la ricerca la fa Sofia in riunione, con gli Shorts di YouTube)
    await run(env, "UPDATE post_lavori SET virali=?, fase='studio', errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?", JSON.stringify({ hashtag: [], post: [] }), ora(), P.id);
    return;
  }
  const C = P.cliente_id ? await cliente(env, P.cliente_id) : null;
  const q = await S.claude({ ...cfg, CLAUDE_MODEL: cfg.CLAUDE_MODEL_LIGHT }, 'Prepari le ricerche per trovare i post e i caroselli Instagram/TikTok più virali di una nicchia.',
    `NICCHIA: ${P.nicchia || C?.nicchia || ''}\nCLIENTE: ${P.cliente}\nBRIEF: ${P.brief}\nRispondi SOLO JSON: {"hashtag": ["5 hashtag instagram senza #, di nicchia ma con volume"], "tiktok": ["3 ricerche brevi per caroselli/foto su TikTok"]}`, { maxTokens: 600 });
  const lista = [];
  const esempi = J(P.esempi, []);
  if (cfg.APIFY_TOKEN) {
    const [ig, tt, miei] = await Promise.allSettled([
      S.apify(cfg, cfg.APIFY_INSTAGRAM_ACTOR, { directUrls: (q.hashtag || []).slice(0, 5).map((h) => `https://www.instagram.com/explore/tags/${String(h).replace(/^#/, '')}/`), resultsType: 'posts', resultsLimit: 25, addParentData: false }),
      cfg._salvate?.TIKTOK_POST !== 'si' ? Promise.resolve([]) : S.apify(cfg, cfg.APIFY_TIKTOK_ACTOR, { searchQueries: (q.tiktok || []).slice(0, 3), resultsPerPage: 15, searchSection: '/photo', shouldDownloadVideos: false, shouldDownloadCovers: false, shouldDownloadSlideshowImages: false }),
      esempi.length ? S.apify(cfg, cfg.APIFY_INSTAGRAM_ACTOR, { directUrls: esempi.filter((u) => /instagram/.test(u)), resultsType: 'posts', resultsLimit: 1 }) : Promise.resolve([]),
    ]);
    if (ig.status === 'fulfilled') lista.push(...ig.value.map(normIg));
    else await log(env, null, 'scout_ig', `Instagram non risponde: ${String(ig.reason?.message || ig.reason).slice(0, 120)}`, 'warn');
    if (tt.status === 'fulfilled') lista.push(...tt.value.map(normTt));
    else await log(env, null, 'scout_tt', `TikTok non risponde: ${String(tt.reason?.message || tt.reason).slice(0, 120)}`, 'warn');
    if (miei.status === 'fulfilled') lista.push(...miei.value.map((x) => ({ ...normIg(x), scelto_da_johnny: true })));
  } else {
    await log(env, null, 'scout_ig', 'senza token Apify cerco esempi sul web (niente numeri di like)', 'warn');
    const w = await S.claude(cfg, 'Sei uno scout di contenuti social. Usa solo link reali che trovi.', `Cerca esempi di caroselli Instagram/TikTok di successo nella nicchia "${P.nicchia || P.cliente}" (${(q.hashtag || []).join(', ')}). Rispondi SOLO JSON: {"esempi": [{"url": "...", "autore": "...", "perche": "..."}]}`, { maxTokens: 2000 }).catch(__att(() => ({ esempi: [] })));
    lista.push(...(w.esempi || []).map((x) => ({ piattaforma: /tiktok/.test(x.url) ? 'tiktok' : 'instagram', url: x.url, autore: x.autore || '', caption: x.perche || '', likes: 0, commenti: 0, carosello: true, slide: 0, immagini: [] })));
  }
  const visti = new Set();
  const top = lista.filter((p) => p.url && !p._video && !visti.has(p.url) && visti.add(p.url))
    .map((p) => ({ ...p, forza: Math.round(forza(p) * 100) / 100 })).sort((a, b) => (b.scelto_da_johnny ? 99 : b.forza) - (a.scelto_da_johnny ? 99 : a.forza)).slice(0, 12);
  await run(env, "UPDATE post_lavori SET virali=?, fase='studio', errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?", JSON.stringify({ hashtag: q.hashtag || [], post: top }), ora(), P.id);
  await log(env, null, 'scout_ig', `🔥 post #${P.id}: ${lista.length} post trovati, tengo i ${top.length} più forti (${top.filter((p) => p.carosello).length} caroselli). Li passo a Iris`);
}

// ------------------------------------------------------------------ 2. Iris studia le slide dei migliori
async function immagineBase64(url) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!r.ok || !/image/.test(r.headers.get('content-type') || '')) return null;
    const b = new Uint8Array(await r.arrayBuffer());
    if (b.byteLength > 3.5e6) return null;
    let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return { jpeg: btoa(s), tipo: (r.headers.get('content-type') || 'image/jpeg').split(';')[0] };
  } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _; return null; }
}

async function faseStudio(env, cfg, P) {
  const V = J(P.virali, {}), post = V.post || [];
  if (!post.length) { // nessun post virale trovato (es. credito Apify finito): niente studio a vuoto, si risparmia una chiamata
    await run(env, "UPDATE post_lavori SET studio=?, fase='foto', errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?", JSON.stringify({ sintesi: '', immagini_viste: 0 }), ora(), P.id);
    await log(env, null, 'occhi', `👁️ post #${P.id}: nessun post virale da studiare, si va avanti con la ricerca della riunione`);
    return;
  }
  const immagini = [];
  for (const [i, p] of post.slice(0, 6).entries()) for (const u of (p.immagini || []).slice(0, 2)) {
    const b = await immagineBase64(u);
    if (b && b.tipo === 'image/jpeg') immagini.push({ cosa: `esempio ${i + 1} (${p.piattaforma}, @${p.autore}, ${p.likes} like, ${p.commenti} commenti) · slide ${immagini.filter((x) => x.cosa.startsWith(`esempio ${i + 1} `)).length + 1}`, jpeg: b.jpeg });
    if (immagini.length >= 10) break;
  }
  const sistema = `Sei Iris, occhi di AGENZIA MOMENTO AI. Studi i caroselli e i post più virali di una nicchia e ricavi regole pratiche per crearne di nuovi, senza copiarli.
===== SKILL: carousel-writer =====
${(SKILL['carousel-writer'] || '').slice(0, 5000)}`;
  const domanda = `NICCHIA: ${P.nicchia || P.cliente}\nCAPTION E NUMERI DEI MIGLIORI:\n${post.map((p, i) => `${i + 1}. ${p.piattaforma} @${p.autore} · ${p.carosello ? p.slide + ' slide' : 'foto singola'} · ${p.likes} like · ${p.commenti} commenti · ${p.url}\n   ${p.caption.slice(0, 300)}`).join('\n')}
${immagini.length ? 'Ti allego le copertine e alcune slide.' : 'Le immagini non sono disponibili: lavora su caption e numeri.'}
Rispondi SOLO JSON:
{"sintesi": "3 frasi: cosa hanno in comune quelli che vanno meglio",
 "copertine": ["come sono fatte le copertine che fermano lo scroll: testo, dimensione, foto, contrasto"],
 "struttura": ["come si sviluppano slide dopo slide, quante slide, dove sta la CTA"],
 "stile_grafico": {"colori": "...", "font": "...", "layout": "...", "foto_o_grafica": "..."},
 "testo_per_slide": "quante parole al massimo per slide",
 "ganci": ["5 formule di gancio per la copertina che funzionano in questa nicchia"],
 "da_evitare": ["..."],
 "per_esempio": [{"n": 1, "perche_funziona": "..."}]}`;
  const out = immagini.length ? await S.claudeVisione(cfg, cfg.CLAUDE_MODEL, sistema, domanda, immagini, 5000) : await S.claude(cfg, sistema, domanda, { maxTokens: 5000 });
  delete out._uso;
  await run(env, "UPDATE post_lavori SET studio=?, fase='foto', errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?", JSON.stringify({ ...out, immagini_viste: immagini.length }), ora(), P.id);
  await log(env, null, 'occhi', `👁️ post #${P.id}: ho studiato ${post.length} post virali (${immagini.length} slide guardate). ${String(out.sintesi || '').slice(0, 140)}`);
}

// ------------------------------------------------------------------ 3. Ada sceglie le foto di Johnny
// FOTO DAL WEB: senza una cartella del cliente, Ada cerca foto adatte su Openverse, SOLO con licenza CC0 o pubblico dominio
// (usabili anche per scopi commerciali, senza obbligo di citare l'autore). Mai foto prese a caso da Google o da altri profili.
async function fotoDalWeb(env, cfg, P) {
  const q = await S.claude(cfg, 'Sei Ada, photo editor. Scegli le parole per cercare foto d\'archivio libere da usare come immagini di sfondo e di atmosfera nei post di un cliente.',
    `CLIENTE: ${P.cliente} · NICCHIA: ${P.nicchia || ''}\nBRIEF: ${String(P.brief || '').slice(0, 3000)}\n\nRispondi SOLO JSON: {"ricerche": ["5 ricerche in INGLESE, 2-3 parole ciascuna, concrete e fotografabili (es. 'family christmas tree', 'christmas lights bokeh'): soggetti e atmosfere che servono a QUESTI contenuti. Niente marchi, niente persone famose"]}`, { maxTokens: 400 }).catch(__att(() => ({ ricerche: [] })));
  // tre fonti, tutte con licenze che permettono l'uso commerciale: Pexels (se c'è la chiave gratuita), Openverse e Wikimedia Commons (solo CC0 e pubblico dominio)
  const cand = [], visti = new Set(), errori = [], UA = { 'user-agent': 'MomentoAgencyAI/1.0 (https://momentoproduzione.it; agenzia@momentoproduzione.it)' };
  const pexels = env.PEXELS_API_KEY || cfg.PEXELS_API_KEY, pixabay = env.PIXABAY_API_KEY || cfg.PIXABAY_API_KEY;
  for (const r of (q.ricerche || []).slice(0, 5)) {
    const query = String(r).slice(0, 60);
    // Pixabay (licenza Pixabay: uso commerciale libero, senza attribuzione): la fonte principale quando c'è la chiave gratuita
    if (pixabay) try {
      const uP = 'https://pixabay.com/api/?' + new URLSearchParams({ key: pixabay, q: query, image_type: 'photo', safesearch: 'true', per_page: '8', min_width: '1080' });
      let x0 = await fetch(uP); if (x0.status === 429) { await new Promise((z) => setTimeout(z, 2500)); x0 = await fetch(uP); } // troppe richieste: si riprova una volta
      if (!x0.ok) throw new Error('Pixabay ' + x0.status);
      for (const x of (await x0.json()).hits || []) { const k = 'pb' + x.id; if (visti.has(k)) continue; visti.add(k);
        cand.push({ nome: 'web-pb' + x.id + '.jpg', web: x.largeImageURL, miniatura: x.webformatURL, fonte: x.pageURL, licenza: 'Pixabay', autore: x.user || '', ricerca: r }); }
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; errori.push(String(e.message || e)); }
    if (pexels) try {
      const x0 = await fetch('https://api.pexels.com/v1/search?' + new URLSearchParams({ query, per_page: '8', orientation: 'portrait' }), { headers: { Authorization: pexels } });
      if (!x0.ok) throw new Error('Pexels ' + x0.status);
      for (const x of (await x0.json()).photos || []) { const k = 'px' + x.id; if (visti.has(k)) continue; visti.add(k);
        cand.push({ nome: 'web-px' + x.id + '.jpg', web: x.src?.large2x || x.src?.original, miniatura: x.src?.medium, fonte: x.url, licenza: 'Pexels', autore: x.photographer || '', ricerca: r }); }
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; errori.push(String(e.message || e)); }
    // Openverse blocca le richieste che arrivano da Cloudflare (verifica anti-bot): non si usa
    try {
      const x0 = await fetch('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: 'filetype:bitmap ' + query, gsrnamespace: '6', gsrlimit: '40', prop: 'imageinfo', iiprop: 'url|extmetadata|size', iiurlwidth: '1280', format: 'json', origin: '*' }), { headers: UA });
      if (!x0.ok) throw new Error('Commons ' + x0.status);
      for (const pg of Object.values((await x0.json()).query?.pages || {})) {
        const ii = pg.imageinfo?.[0]; if (!ii?.thumburl || (ii.width && ii.width < 900)) continue;
        const lic = String(ii.extmetadata?.LicenseShortName?.value || ''); if (!/^(CC0|Public domain|PD\b|No restrictions)/i.test(lic)) continue; // solo foto senza obblighi: niente attribuzione da mettere nei post del cliente
        const k = 'wm' + pg.pageid; if (visti.has(k)) continue; visti.add(k);
        cand.push({ nome: 'web-wm' + pg.pageid + '.jpg', web: ii.thumburl, miniatura: ii.thumburl, fonte: ii.descriptionurl, licenza: lic, autore: String(ii.extmetadata?.Artist?.value || '').replace(/<[^>]+>/g, '').slice(0, 80), ricerca: r }); }
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; errori.push(String(e.message || e)); }
  }
  if (!pixabay && !pexels) errori.push('manca la chiave gratuita PIXABAY_API_KEY');
  if (!cand.length && errori.length) await log(env, null, 'analista', `📷 post #${P.id}: le fonti di foto libere non rispondono (${[...new Set(errori)].slice(0, 4).join(', ')})`, 'warn');
  // un po' da ogni ricerca, non tutte dalla prima
  const perR = {}; for (const c of cand) (perR[c.ricerca] = perR[c.ricerca] || []).push(c);
  const lotto = [], code = Object.values(perR); for (let k = 0; lotto.length < 14 && code.some((x) => x.length); k = (k + 1) % code.length) { const c = code[k].shift(); if (c) lotto.push(c); }
  const immagini = [];
  for (const f of lotto) { const b = await immagineBase64(f.miniatura); if (b) immagini.push({ cosa: f.nome, jpeg: b.jpeg, f, url: /^https?:/.test(String(f.miniatura || '')) ? f.miniatura : undefined }); }
  // Ada guarda le foto a gruppi di 5 (un gruppo che non risponde non blocca gli altri)
  let viste = [], scartiVisti = 0, erroriVis = 0;
  for (let k = 0; k < immagini.length; k += 5) {
    const gr = immagini.slice(k, k + 5);
    const out = await S.visioneEconomica(cfg, 'Sei Ada, photo editor di AGENZIA MOMENTO AI. Scegli foto d\'archivio libere da usare nei post Instagram di un cliente. Scarta foto brutte, sgranate, fuori tema, con scritte o marchi. Scarta le foto con un volto riconoscibile in primo piano (non abbiamo la liberatoria) e quelle con contesti estranei o delicati (divise, armi, politica, religione, ospedali, notizie). Vanno bene dettagli, oggetti, luci, mani, persone di spalle, sfocate o lontane, ambienti.',
      `CLIENTE: ${P.cliente}\nBRIEF: ${String(P.brief || '').slice(0, 2500)}\nPer ogni foto rispondi SOLO JSON: {"foto": [{"nome": "nome esatto", "descrizione": "cosa si vede", "qualita": 1-10, "spazio_testo": "alto/basso/sinistra/nessuno", "uso": "copertina | slide | sfondo | scarta", "motivo_scarto": "se scarta"}]}`, gr.map(({ cosa, jpeg, url }) => ({ cosa, jpeg, url })), 2500).catch(__att(() => null));
    if (!out) { erroriVis++; continue; }
    for (const x of out.foto || []) { const f = lotto.find((l) => l.nome === x.nome); if (!f) continue; if (x.uso !== 'scarta' && (x.qualita || 0) >= 5) viste.push({ ...x, web: f.web, fonte: f.fonte, licenza: f.licenza, autore: f.autore }); else scartiVisti++; }
  }
  if (erroriVis) errori.push(`${erroriVis} gruppi di foto non guardati`);
  // le foto scelte si salvano nel nostro archivio: i link di Pixabay scadono dopo un giorno e un "rifai" deve ritrovarle
  for (const v of viste) {
    try { const b = await fetch(v.web); if (!b.ok) continue; const buf = await b.arrayBuffer(); if (buf.byteLength > 8e6) continue;
      await env.VIDEO.put(`webfoto-${P.id}-${v.nome}`, buf, { expirationTtl: 120 * 86400, metadata: { tipo: b.headers.get('content-type') || 'image/jpeg' } }); v.kv = true; } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _;}
  }
  await log(env, null, 'analista', `📷 post #${P.id}: foto dal web: ${(q.ricerche || []).length} ricerche, ${cand.length} trovate, ${immagini.length} guardate, ${viste.length} scelte, ${scartiVisti} scartate${errori.length ? ' · errori: ' + [...new Set(errori)].slice(0, 3).join(', ') : ''}`, viste.length ? 'info' : 'warn');
  return viste;
}

// FOTO PER OGNI SLIDE (stile 2 del profilo): per ogni slide e storia senza foto si cerca su Pixabay la sua "cerca_foto"
// (foto libere per uso commerciale, gratis, nessun cervello a pagamento). Mai la stessa foto due volte nel lavoro.
// Le foto si salvano nel nostro archivio (i link di Pixabay scadono) e si aggiungono all'elenco del lavoro.
async function fotoPerSlide(env, cfg, P, contenuti) {
  const chiave = env.PIXABAY_API_KEY || cfg.PIXABAY_API_KEY;
  if (!chiave || !contenuti.length) return [];
  const usate = new Set((J(P.foto, {})?.foto || []).map((f) => f.nome)), nuove = [], cache = {};
  for (const s of contenuti.flatMap((x) => [...(x.slide || []), ...(x.storie || [])])) if (s.foto) usate.add(s.foto);
  const cerca = async (q, verticale) => {
    const k = q + (verticale ? '|v' : '');
    if (!cache[k]) {
      const u = 'https://pixabay.com/api/?' + new URLSearchParams({ key: chiave, q: q.slice(0, 90), image_type: 'photo', safesearch: 'true', per_page: '20', min_width: '1080', ...(verticale ? { orientation: 'vertical' } : {}) });
      let r = await fetch(u); if (r.status === 429) { await new Promise((z) => setTimeout(z, 2500)); r = await fetch(u); }
      cache[k] = r.ok ? ((await r.json()).hits || []) : [];
      if (!cache[k].length && q.split(/\s+/).length > 2) cache[k] = await cerca(q.split(/\s+/).slice(0, 2).join(' '), verticale); // troppo preciso: si allarga
    }
    return cache[k];
  };
  for (const x of contenuti) {
    const fogli = [...(x.slide || []).map((s, i) => ({ s, v: false, cta: x.slide.length > 1 && i === x.slide.length - 1 })), ...(x.storie || []).map((s, j) => ({ s, v: true, cta: j === (x.storie || []).length - 1 }))];
    for (const { s, v, cta } of fogli) {
      if (s.foto || cta) continue; // l'ultima slide e l'ultima storia (la chiamata all'azione) restano grafiche
      const q = String(s.cerca_foto || x.titolo || '').trim(); if (!q) continue;
      const h = (await cerca(q, v).catch(() => [])).find((z) => !usate.has('web-pb' + z.id + '.jpg'));
      if (!h) continue;
      const nome = 'web-pb' + h.id + '.jpg'; usate.add(nome);
      try {
        const b = await fetch(h.largeImageURL); if (!b.ok) continue; const buf = await b.arrayBuffer(); if (buf.byteLength > 8e6) continue;
        await env.VIDEO.put(`webfoto-${P.id}-${nome}`, buf, { expirationTtl: 120 * 86400, metadata: { tipo: b.headers.get('content-type') || 'image/jpeg' } });
        nuove.push({ nome, web: h.largeImageURL, kv: true, fonte: h.pageURL, licenza: 'Pixabay', autore: h.user || '', descrizione: q, uso: 'slide', qualita: 7 });
        s.foto = nome;
        if (!s.modello || !['cta', 'scheda_info'].includes(s.modello)) s.modello = v ? s.modello : (s === x.slide[0] ? 'copertina_foto' : 'foto_testo');
      } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; }
    }
  }
  await log(env, null, 'analista', `📷 post #${P.id}: stile 2, ${nuove.length} foto prese per slide e storie di ${contenuti.length} contenuti`);
  return nuove;
}

// FOTO GENERATE CON L'AI (Gemini immagini) quando il cliente non ha caricato foto sue: scene su misura per il lavoro,
// senza testi né loghi, persone inventate. Salvate nel nostro archivio come le foto dal web. Se l'AI non risponde si va sul web.
async function fotoAI(env, cfg, P, quante = 6) {
  if (!cfg.GEMINI_API_KEY || cfg.FOTO_AI === 'no') return [];
  const q = await S.claude(cfg, 'Sei il direttore della fotografia di AGENZIA MOMENTO AI. Scrivi le foto da generare con un modello di immagini AI per i post Instagram di un cliente.',
    `CLIENTE: ${P.cliente}\nBRIEF: ${String(P.brief || '').slice(0, 5000)}\n\nScrivi ${quante} foto diverse che servono a QUESTI post (scene, momenti, dettagli, ambienti del tema). In INGLESE, fotografiche e realistiche, verticali 4:5, con spazio libero per il testo (dillo nel prompt: "negative space at top" o simile), stessa luce e palette tra loro. Regole: niente testi, scritte o loghi nell'immagine; niente persone famose o reali; le persone, se servono, inventate e naturali. Rispondi SOLO JSON: {"foto": [{"descrizione": "cosa si vede, in italiano", "uso": "copertina | slide | sfondo", "spazio_testo": "alto | basso | sinistra | nessuno", "prompt": "prompt in inglese"}]}`, { maxTokens: 2500 }).catch(__att(() => ({ foto: [] })));
  const modelli = String(cfg.GEMINI_IMMAGINE || 'gemini-3-pro-image-preview,gemini-2.5-flash-image').split(',').map((s) => s.trim()).filter(Boolean);
  const out = [], errori = [];
  for (const [k, f] of (q.foto || []).slice(0, quante).entries()) {
    let fatta = false;
    for (const m of modelli) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg.GEMINI_API_KEY },
          body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: String(f.prompt).slice(0, 3000) }] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '4:5' } } }) });
        if (!r.ok) { errori.push(`${m} ${r.status}`); continue; }
        const d = await r.json();
        const im = (d.candidates?.[0]?.content?.parts || []).find((x) => x.inlineData?.data || x.inline_data?.data);
        const dati = im?.inlineData?.data || im?.inline_data?.data; if (!dati) { errori.push(m + ' senza immagine'); continue; }
        const tipo = im.inlineData?.mimeType || im.inline_data?.mime_type || 'image/png';
        const nome = `web-ai${k + 1}.jpg`;
        await env.VIDEO.put(`webfoto-${P.id}-${nome}`, Uint8Array.from(atob(dati), (c) => c.charCodeAt(0)), { expirationTtl: 120 * 86400, metadata: { tipo } });
        out.push({ nome, descrizione: String(f.descrizione || '').slice(0, 300), qualita: 8, spazio_testo: f.spazio_testo || 'alto', uso: f.uso || 'slide', kv: true, ai: true, licenza: 'generata con AI', fonte: 'AI ' + m });
        fatta = true; break;
      } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; errori.push(String(e.message || e).slice(0, 60)); }
    }
    if (!fatta && out.length === 0 && k >= 1) break; // l'AI non risponde: inutile insistere, si va sul web
  }
  await log(env, null, 'analista', `🖼 post #${P.id}: foto generate con l'AI: ${out.length} su ${(q.foto || []).length}${errori.length ? ' · errori: ' + [...new Set(errori)].slice(0, 3).join(', ') : ''}`, out.length ? 'info' : 'warn');
  return out;
}

async function fasefoto(env, cfg, P) {
  if (!P.pcloud) {
    // PRIMA le foto libere e gratuite dal web; solo se sono poche (meno di 3) si generano con l'AI, che si paga
    const web = cfg.FOTO_WEB === 'no' ? [] : await fotoDalWeb(env, cfg, P).catch(__att(() => []));
    const viste = [...web, ...(web.length >= 3 ? [] : await fotoAI(env, cfg, P, 6 - web.length).catch(__att(() => [])))];
    await run(env, "UPDATE post_lavori SET foto=?, fase='contenuti', errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?", JSON.stringify(viste.length ? { web: true, totale: viste.length, foto: viste } : { nessuna: true, foto: [] }), ora(), P.id);
    await log(env, null, 'analista', viste.length ? `📷 post #${P.id}: nessuna cartella del cliente: ${viste.filter((x) => x.ai).length} foto generate con l'AI e ${viste.filter((x) => !x.ai).length} foto libere dal web` : `post #${P.id}: nessuna cartella di foto e nessuna foto libera adatta sul web, i contenuti saranno grafici`);
    return;
  }
  const daArchivio = !/code=/.test(P.pcloud);
  const tutte = daArchivio
    ? (await fileSotto(env, P.pcloud)).filter((f) => f.tipo === 'immagine' && !/^logo/i.test(f.nome) && /\.(jpe?g|png|webp)$/i.test(f.nome)).slice(0, 40).map((f) => ({ nome: f.nome, percorso: f.percorso, dimensione: f.dimensione, tipo: 'immagine', tecnico: {} }))
    : (await S.pcloudClip(P.pcloud)).filter((f) => f.tipo === 'immagine').slice(0, 40);
  if (!tutte.length) throw new Error('nella cartella pCloud non ci sono foto (jpg, png, webp)');
  const viste = J(P.foto, {})?.foto || [];
  const fatte = new Set(viste.map((f) => f.nome));
  const lotto = tutte.filter((f) => !fatte.has(f.nome)).slice(0, daArchivio ? 4 : 8);
  const immagini = [];
  for (const f of lotto) {
    try {
      if (daArchivio) { // dall'archivio: Claude vede le foto fino a ~4 MB (le più grandi le sceglie dal nome)
        if (!env.ARCHIVIO || f.dimensione > 3 * 1048576 || !/\.jpe?g$/i.test(f.nome)) continue;
        const o = await env.ARCHIVIO.get(f.percorso); if (!o) continue;
        const u8 = new Uint8Array(await o.arrayBuffer()); let bin = ''; for (let k = 0; k < u8.length; k += 32768) bin += String.fromCharCode(...u8.subarray(k, k + 32768));
        immagini.push({ cosa: f.nome, jpeg: btoa(bin), f }); continue;
      }
      const t = await S.pcloudApi(P.pcloud, 'getpubthumblink', { fileid: f.fileid, size: '640x640' });
      const b = await immagineBase64(`https://${t.hosts[0]}${t.path}`);
      if (b) immagini.push({ cosa: f.nome, jpeg: b.jpeg, f });
    } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _; /* se una miniatura non arriva la salto */ }
  }
  if (immagini.length) {
    const out = await S.claudeVisione(cfg, cfg.CLAUDE_MODEL, 'Sei Ada, analista di AGENZIA MOMENTO AI. Valuti foto scattate da un fotografo per usarle nei caroselli Instagram di un cliente.',
      `CLIENTE: ${P.cliente} · NICCHIA: ${P.nicchia}\nBRIEF: ${P.brief}\nPer ogni foto allegata rispondi SOLO JSON: {"foto": [{"nome": "nome file esatto", "descrizione": "cosa si vede", "qualita": 1-10, "problemi": "mosso, buio... o vuoto", "spazio_testo": "dove si può mettere il testo (alto/basso/sinistra/nessuno)", "uso": "copertina | slide | sfondo | scarta"}]}`,
      immagini.map(({ cosa, jpeg }) => ({ cosa, jpeg })), 4000);
    for (const x of out.foto || []) { const f = lotto.find((l) => l.nome === x.nome); if (f) viste.push({ ...x, fileid: f.fileid, percorso: f.percorso, risoluzione: f.tecnico?.risoluzione, orientamento: f.tecnico?.orientamento }); }
  }
  for (const f of lotto) if (!viste.some((v) => v.nome === f.nome)) viste.push(f.percorso ? { nome: f.nome, percorso: f.percorso, uso: 'contenuto', qualita: 6, descrizione: 'foto grande non vista (scelta dal nome)' } : { nome: f.nome, fileid: f.fileid, uso: 'scarta', problemi: 'miniatura non disponibile' });
  const finite = viste.length >= tutte.length;
  await run(env, 'UPDATE post_lavori SET foto=?, fase=?, errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?', JSON.stringify({ totale: tutte.length, foto: viste }), finite ? 'contenuti' : 'foto', ora(), P.id);
  await log(env, null, 'analista', `🔎 post #${P.id}: ${viste.length}/${tutte.length} foto guardate${finite ? `, ${viste.filter((v) => v.uso !== 'scarta').length} buone` : ''}`);
}

// SUL BINARIO: prima di impaginare, Chiara confronta ogni contenuto con la richiesta di Johnny (le sue parole).
// Quello che è generico, vago o parla d'altro si riscrive da solo, fino a 2 volte. A Johnny arriva solo ciò che è in tema.
async function sulBinario(env, cfg, P, lista) {
  const richiesta = ((String(P.brief || '').match(/RICHIESTA DI JOHNNY \(vincolante[^»]*«([^»]*)»/) || [])[1] || String(P.brief || '').slice(0, 1200)) + ((String(P.brief || '').match(/PROPOSTA APPROVATA[^\n]*(?:\n(?:Passi|Come si applica|MODIFICHE SCRITTE)[^\n]*)*/) || [])[0] ? '\n' + String(P.brief).match(/PROPOSTA APPROVATA[^\n]*(?:\n(?:Passi|Come si applica|MODIFICHE SCRITTE)[^\n]*)*/)[0].slice(0, 3000) : '');
  const dati = (String(P.brief || '').match(/DATI DELL.EVENTO[^\n]*/g) || []).join('\n');
  let datiPlus = dati; { const idE = (String(P.brief || '').match(/\[EVENTO DAL GESTIONALE: ([\w-]+)\]/) || [])[1];
    if (idE) { const { eventiGestionale } = await import('./agenzia.js'); const E = (await eventiGestionale(env, { tutti: true, id: idE }).catch(__att(() => [])))[0]; if (E) datiPlus += `\nPRENOTAZIONI VERE dal gestionale, aggiornate adesso: ${E.prenotazioni} prenotazioni (${E.persone} persone). Si possono citare.`; } }
  for (let giro = 1; giro <= 2 && lista.length; giro++) {
    const sint = lista.map((x, i) => ({ i, tipo: x.tipo, titolo: x.titolo, slide: (x.slide || []).map((s) => [s.occhiello, s.titolo, s.testo].filter(Boolean).join(' · ')), caption: String(x.caption || '').slice(0, 500) }));
    const v = await S.claude(cfg, REGOLAMENTO + '\n\nSei Chiara, social media manager e controllo qualità di AGENZIA MOMENTO AI. Sei severa: Johnny vuole contenuti che stanno sulla sua richiesta, concreti e dritti al punto.',
      `RICHIESTA DI JOHNNY: «${richiesta}»\n${datiPlus}\n\nCONTENUTI SCRITTI:\n${JSON.stringify(sint)}\n\nPer ogni contenuto decidi se è IN TEMA: parla esplicitamente di ciò che Johnny ha chiesto (se chiede di promuovere qualcosa, quella cosa è nominata nella prima slide o nel titolo e la caption dice come agire), è concreto (niente riflessioni generiche, niente frasi vaghe), non inventa dati. Il TITOLO della prima slide non può essere una domanda di riflessione o una frase che varrebbe per qualsiasi cosa ("Quante foto non riguardi mai?"): deve contenere il soggetto della richiesta o il beneficio concreto per chi prenota. Rispondi SOLO JSON: {"verdetti": [{"i": 0, "in_tema": true, "perche": "1 frase se false"}]}`, { maxTokens: 1500 }).catch(__att(() => null));
    const fuori = (v?.verdetti || []).filter((x) => x && x.in_tema === false && lista[x.i]);
    if (!fuori.length) { if (giro > 1) await log(env, null, 'smm', `✅ post #${P.id}: dopo la correzione tutti i contenuti sono sulla richiesta`); return lista; }
    await log(env, null, 'smm', `🎯 post #${P.id}: ${fuori.length} ${fuori.length === 1 ? 'contenuto era fuori tema' : 'contenuti erano fuori tema'} (${fuori.map((x) => String(x.perche || '').slice(0, 70)).join(' · ').slice(0, 220)}): li riscrivo`);
    const nuovi = await S.claude(cfg, REGOLAMENTO + '\n\nSei Pietro con Giulia di AGENZIA MOMENTO AI. Riscrivi i contenuti bocciati dal controllo qualità perché stiano sulla richiesta di Johnny: stesso formato JSON di ogni contenuto (stessi campi: tipo, tema, titolo, slide con modello/titolo/occhiello/enfasi/testo/foto, storie, caption, hashtag, alt), stesso numero di slide e di storie.',
      `RICHIESTA DI JOHNNY: «${richiesta}»\n${datiPlus}\nBRIEFING COMPLETO:\n${String(P.brief || '').slice(0, 6000)}\n\nDA RISCRIVERE (con il motivo della bocciatura):\n${JSON.stringify(fuori.map((x) => ({ motivo: x.perche, contenuto: lista[x.i] })))}\n\nRegole: il soggetto è ciò che Johnny ha chiesto, nominato chiaramente; concreto e dritto al punto; usa solo i dati veri; idee diverse dagli altri contenuti della serie (${lista.map((x) => '«' + String(x.titolo || '').slice(0, 50) + '»').join(', ')}). Rispondi SOLO JSON: {"post": [i contenuti riscritti, nello stesso ordine]}`, { maxTokens: 12000 }).catch(__att(() => null));
    (nuovi?.post || []).forEach((np, k) => { const f = fuori[k]; if (f && np && (np.slide || []).length) lista[f.i] = { ...lista[f.i], ...np }; });
  }
  return lista;
}

// ------------------------------------------------------------------ 4. Pietro scrive i caroselli, Giulia caption e hashtag
async function faseContenuti(env, cfg, P) {
  const C = P.cliente_id ? await cliente(env, P.cliente_id) : await clientePerNome(env, P.cliente).catch(__att(() => null));
  const linea = C ? await lineaCliente(env, cfg, C).catch(__att(() => null)) : null;
  if (linea) await log(env, null, 'smm', `📣 Chiara passa a Pietro e Giulia la linea editoriale di ${C.nome}`);
  const St = J(P.studio, {}), F = (J(P.foto, {})?.foto || []).filter((f) => f.uso !== 'scarta').sort((a, b) => (b.qualita || 0) - (a.qualita || 0));
  const out = await S.claude(cfg, `Sei Pietro (caroselli e grafiche) con Giulia (copywriter) di AGENZIA MOMENTO AI. Scrivi post e caroselli Instagram pronti da impaginare con i modelli dell'agenzia.
TEMI GRAFICI (uno per ogni post, nel campo "tema": scegli in base allo stile del cliente e della nicchia; post diversi = temi DIVERSI):
${descriviTemi()}

MODELLI DI SLIDE (scegli per ogni slide quello giusto, la copertina con foto se c'è una foto buona):
${Object.entries(MODELLI).map(([k, v]) => '- ' + k + ': ' + v).join('\n')}
CAMPAGNA CON UN OBIETTIVO: quando la richiesta chiede un risultato (far prenotare, vendere, far chiamare, riempire dei posti, far iscrivere), i contenuti sono una CAMPAGNA. Tutti portano alla stessa azione, ma ognuno ci arriva da una LEVA diversa. Leve tra cui scegliere (mai la stessa due volte finché non le hai usate tutte): 1) il risultato che la persona si porta a casa; 2) cosa è compreso, punto per punto; 3) come funziona, passo dopo passo; 4) per chi è perfetto (famiglie, coppie, bambini, animali…); 5) dietro le quinte e cura dei dettagli; 6) domande frequenti e dubbi sciolti; 7) l'obiezione più comune ribaltata; 8) l'emozione e il ricordo che resta; 9) idea regalo; 10) errori da evitare o come prepararsi; 11) posti e tempo che finiscono (solo se è vero dalla richiesta); 12) prima e dopo, o confronto con il fai da te; 13) una storia o una scena concreta; 14) ultimo richiamo. La chiamata all'azione è sempre quella dell'obiettivo, detta ogni volta con parole diverse. Non inventare prezzi, date, numeri di posti o recensioni: usa solo quello che c'è nella richiesta o nella scheda.
STILE DEL LAVORO: se nella richiesta c'è "[STILE DEL LAVORO …]" è la copertina che Johnny ha caricato. Vale per COLORI, ATMOSFERA e TONO. NON è un modello da ricopiare: non riscrivere i suoi testi, non ripetere la sua struttura (titolo, date, orari, bottone) in ogni contenuto. Ogni contenuto ha un suo messaggio, una sua composizione e un suo modello di slide; la locandina con tutte le informazioni pratiche compare al massimo una volta.
${await (async () => { const idE = (String(P.brief || '').match(/\[EVENTO DAL GESTIONALE: ([\w-]+)\]/) || [])[1]; if (!idE) return ''; const { eventiGestionale } = await import('./agenzia.js'); const E = (await eventiGestionale(env, { tutti: true, id: idE }).catch(__att(() => [])))[0];
  return E ? `PRENOTAZIONI AGGIORNATE ADESSO dal gestionale: ${E.prenotazioni} prenotazioni${E.persone ? ', ' + E.persone + ' persone' : ''}${E.giorni_prenotati.length ? '; giorni con più richieste: ' + E.giorni_prenotati.sort((a, b) => b.n - a.n).slice(0, 3).map((x) => x.g + ' (' + x.n + ')').join(', ') : ''}. Puoi dire che c'è già chi ha prenotato e quali giorni si stanno riempiendo; non dire "ultimi posti" o "posti esauriti" se Johnny non l'ha scritto.\n` : ''; })()}${/DATI DELL.EVENTO|prenot|vendere|promuov|offert/i.test(P.brief || '') ? `DRITTI AL PUNTO (regola che vale più del tono emozionale): ogni contenuto parla dell'EVENTO o del SERVIZIO da prenotare, non di ricordi in generale. Il titolo della prima slide nomina l'evento (es. "Shooting di Natale") oppure dice in modo concreto cosa ottiene chi prenota. L'emozione si usa come gancio di UNA riga e porta subito all'offerta. Vietate le domande di riflessione generiche ("Ti ricordi…?", "Quante foto non riguardi mai?") senza l'evento nella stessa slide. La prima riga della caption dice cosa, dove e quando; la seconda come si prenota. Niente giri di parole, niente frasi da diario, niente citazioni di studi.\n` : ''}DATI VERI: date, orari, luogo, prezzo, contatti e modo di prenotare li prendi, in quest'ordine, da "DATI DELL'EVENTO" (confermati da Johnny o dal suo gestionale) nella richiesta, da "INFORMAZIONI SCRITTE SULLA COPERTINA" dentro [STILE DEL LAVORO], dal resto della richiesta o dalla scheda del cliente. VIETATI i segnaposto tra parentesi quadre ([DATA], [LUOGO], [ORARI], [PREZZO]…): se un dato non c'è, non lo nomini e scrivi la frase in un altro modo.
GRAFICA RICCA (quando c'è [STILE DEL LAVORO]): le slide non sono testo su fondo piatto. Per ogni slide e ogni storia puoi dare "occhiello" (2-4 parole, vanno su un nastro sopra il titolo: es. "Shooting di Natale", "Ultimi posti") e "enfasi" (le ULTIME una o due parole del titolo, copiate IDENTICHE, che vanno in corsivo calligrafico grande: costruisci il titolo in modo che la parola emotiva sia in fondo, es. titolo "Un ricordo da tenere", enfasi "da tenere"). Niente numeri d'ordine nel titolo ("1.", "2."): il passo o la domanda vanno nell'occhiello. Dai sempre un'icona alle slide di testo, lista e numero. Titoli corti (massimo 7 parole), testo di massimo 22 parole. Usa il modello "scheda_info" quando servono i dati pratici: nel testo una riga per dato ("Date: …", "Orari: …", "Luogo: …", "Prezzo: …", "Prenota: …"), solo con dati veri; non in più di un contenuto su tre.
Se la richiesta dice "SENZA STORIE", lascia "storie" vuoto in ogni contenuto.
${(() => { const cal = calendarioDelLavoro(P.brief); if (!cal) return ''; return (cal.giorni.length ? `CALENDARIO DI QUESTO LAVORO: i contenuti escono uno dopo l'altro nei giorni dal ${cal.giorni[0]} al ${cal.giorni[cal.giorni.length - 1]} (vedi [CALENDARIO] nella richiesta). È una serie: ogni contenuto ha un'idea, un gancio e una chiamata all'azione DIVERSI dagli altri, e insieme accompagnano il periodo dall'inizio alla fine (apertura, giorni centrali, ultimi giorni). Non scrivere date precise nei testi se la richiesta non le dà.\n` : '') + (cal.storie ? `STORIE DI QUESTO LAVORO: Johnny ne vuole ESATTAMENTE ${cal.storie} per ogni contenuto (vale questo numero, non 5 e non 3).${cal.storie === 1 ? ' L\'unica storia dice che il contenuto è uscito e chiude con la chiamata all\'azione.' : cal.storie === 2 ? ' La prima apre la curiosità prima dell\'uscita, la seconda dice che è uscito e chiude con la chiamata all\'azione.' : ''}\n` : ''); })()}STORIE: per ogni contenuto scrivi anche le STORIE Instagram che lo accompagnano nel giorno in cui esce (campo "storie"): 5 per un carosello, 3 per un post. Hanno un solo scopo: far andare le persone a vedere quel contenuto nel feed.
Sequenza per un carosello: 1) gancio o domanda che apre la curiosità senza svelare la risposta; 2) anteprima: un pezzo vero del contenuto, lasciato a metà; 3) "è uscito adesso": dice che il contenuto è nel feed; 4) un valore in più o una curiosità che NEL post non c'è; 5) chiamata all'azione finale. Per un post: gancio, "è uscito adesso", chiamata all'azione.
Un "post" singolo è UNA sola immagine: titolo, eventuale occhiello e una riga; la chiamata all'azione va nella caption. Solo i caroselli hanno più slide.
Le storie escono in automatico, quindi NON esistono adesivi, sondaggi né link da toccare: la chiamata all'azione è scritta nel testo ("Lo trovi adesso nel mio feed: tocca la foto profilo", "Rispondi a questa storia con una parola", "Salvalo: ti serve"). Ogni storia una sola idea, titolo di massimo 8 parole, testo di massimo 18, niente emoji, mai la stessa formula su due contenuti diversi.
REGOLE: ogni slide ha UNA idea; copertina con gancio forte e corto; testi brevi (rispetta il massimo di parole per slide); l'ultima slide chiude con una CTA chiara;
niente emoji nei testi delle slide (le icone vanno nel campo icona); usa SOLO le foto dell'elenco (nome file esatto) quando ci sono, la migliore come copertina, mai la stessa foto due volte nello stesso carosello; niente dati inventati sul cliente.
===== SKILL: carousel-writer =====
${(SKILL['carousel-writer'] || '').slice(0, 6000)}
===== SKILL: caption-writer =====
${(SKILL['caption-writer'] || '').slice(0, 3000)}`,
  `CLIENTE: ${P.cliente}${C?.scheda ? '\nSCHEDA DEL CLIENTE:\n' + String(C.scheda).slice(0, 3000) : ''}${linea ? '\n' + testoLinea(linea) : ''}${(() => { const st = J(C?.stile_post, null); return st?.descrizione ? `\nSTILE DEI POST VOLUTO DA JOHNNY (ricavato da un'immagine di esempio che ha caricato: seguilo in ogni post e carosello):\n${st.descrizione}\n${(st.direttive || []).map((x) => '- ' + x).join('\n')}${st.tema ? `\nTema grafico da usare: "${st.tema}" per tutti i post.` : ''}` : ''; })()}
NICCHIA: ${P.nicchia}
${REGOLAMENTO}\n${INSTAGRAM_2026}\nPROPOSTA E PIANO VINCOLANTI: se il briefing contiene la PROPOSTA APPROVATA, le MODIFICHE SCRITTE DA JOHNNY e il PIANO DEI CONTENUTI giorno per giorno, si scrive ESATTAMENTE quello: ogni contenuto è quello previsto per il suo giorno, con quel gancio e quella leva. Niente idee proprie al posto del piano.\n${regoleSettore(P.nicchia, P.cliente, String(P.brief || '').slice(0, 1500))}\nVARIETÀ OBBLIGATORIA: i contenuti di questo lavoro devono essere DIVERSI tra loro a colpo d'occhio: ognuno con un'idea, un gancio, una leva e un MODELLO grafico diversi (mai due copertine con lo stesso modello di fila), una FOTO diversa (mai la stessa foto in due contenuti) e storie con modelli diversi da quelle degli altri contenuti. Se due contenuti si somigliano, uno è sbagliato.
COSA VUOLE JOHNNY: ${P.numero} ${P.tipo === 'post' ? 'post a foto singola' : P.tipo === 'misto' ? 'contenuti tra caroselli e post singoli' : 'caroselli'} da ${P.slide} slide circa.${P.tipo === 'post' ? ' FORMATO DECISO DA JOHNNY, non si cambia: ogni contenuto è UNA sola immagine (tipo "post"), niente caroselli. Se lo stile scelto in riunione parla di caroselli, applica quello stile e quel tono a una sola immagine: titolo, testo breve e chiamata all\'azione stanno tutti nella stessa slide, il resto va nella caption.' : P.tipo === 'carosello' ? ' FORMATO DECISO DA JOHNNY, non si cambia: ogni contenuto è un carosello (tipo "carosello").' : ''}
BRIEF: ${P.brief}${P.note ? '\nNOTE: ' + P.note : ''}
COSA HA IMPARATO IRIS DAI VIRALI: ${JSON.stringify(St).slice(0, 5000)}
FOTO DISPONIBILI (${J(P.foto, {})?.web ? 'foto libere prese dal web: sono di ATMOSFERA, non sono foto vere del cliente o del suo evento; non scrivere mai che ritraggono il cliente o i suoi lavori' : 'scattate da Johnny'}): ${F.length ? F.map((f) => `${f.nome} · ${f.descrizione || ''} · qualità ${f.qualita || '?'} · testo: ${f.spazio_testo || '?'} · ${f.orientamento || ''}`).join('\n') : 'nessuna: carosello grafico (tipografia, forme, colori del brand)'}

Rispondi SOLO JSON:
{"stile": {"palette": ["#hex", "#hex", "#hex"], "font_titoli": "...", "font_testo": "...", "mood": "...", "regole": "indicazioni grafiche per tutto il set"},
 "post": [{"n": 1, "tipo": "${P.tipo === 'post' ? 'post' : P.tipo === 'carosello' ? 'carosello' : 'carosello | post'}", "titolo": "titolo interno", "obiettivo": "salvataggi | condivisioni | commenti | contatti",
   "tema": "uno dei TEMI GRAFICI",
   "data_proposta": "SOLO se il brief chiede un calendario editoriale o delle date: giorno e ora consigliati, formato 2026-12-03T19:00 (ora italiana), altrimenti null. È una proposta: decide Johnny quando approva",
   "slide": [{"n": 1, "ruolo": "copertina | contenuto | cta", "modello": "uno dei MODELLI", "titolo": "testo grande", "occhiello": "nei caroselli SEMPRE: etichetta di 1-4 parole sopra il titolo (argomento · data, es. \"Droni · novità\")", "enfasi": "facoltativo; in copertina la parola da evidenziare, copiata identica dal titolo", "testo": "testo piccolo o vuoto (per lista: un punto per riga)", "marchio": "se la slide parla di una piattaforma, app o marca nota (Facebook, Instagram, TikTok, YouTube, DJI, Canva…) scrivi qui il nome: accanto all'etichetta compare il suo logo e in copertina la fila dei loghi", "nota": "nei caroselli: una riga pratica sotto l'immagine (per chi vale, dove, quando); in copertina il periodo o il sottotitolo breve", "fonte": "solo se VERA e verificata nella ricerca: nome della fonte e data; altrimenti ometti", "invito": "solo ultima slide: l'invito breve (es. Salva il post per ritrovarlo.)", "foto": "nome file o null", "cerca_foto": "SEMPRE: 2-4 parole in INGLESE per cercare una foto d'archivio che illustra ESATTAMENTE questa slide (oggetto concreto e fotografabile, es. 'drone propeller closeup', 'camera nd filter', 'sunset landscape photographer'); niente marchi, niente persone famose", "altre_foto": ["solo per collage"], "icona": "facoltativa: icona Iconify del set Phosphor per testo, lista e numero (es. ph:coffee-bold, ph:fire-bold, ph:clock-bold, ph:map-pin-bold, ph:heart-bold) — mai emoji"}],
   "storie": [{"ruolo": "gancio | anteprima | uscito | valore | cta", "modello": "copertina_titolo | testo | lista | numero | citazione | cta | scheda_info", "titolo": "testo grande", "occhiello": "facoltativo", "enfasi": "facoltativo", "testo": "testo piccolo o vuoto", "cerca_foto": "SEMPRE: 2-4 parole in INGLESE per una foto verticale d'archivio adatta a questa storia"}],
   "caption": "caption completa con gancio e CTA", "hashtag": ["8-12 hashtag senza #"], "alt": "testo alternativo"}]}`, { maxTokens: 22000 });
  const senzaStorie = /SENZA STORIE/.test(String(P.brief || '')); // Johnny ha tolto la spunta delle storie per questo lavoro
  const nStorie = calendarioDelLavoro(P.brief)?.storie; // quante storie per contenuto ha chiesto Johnny (se l'ha detto)
  // nessun segnaposto arriva a Johnny: se chi scrive ne lascia uno ("[LUOGO]"), sparisce insieme ai separatori rimasti soli
  const pulito = (s) => typeof s !== 'string' ? s : s.replace(/\[[^\]\n]{2,40}\]/g, '').replace(/\s*[·|•]\s*(?=[·|•]|$)/gm, '').replace(/^\s*[·|•]\s*/gm, '').replace(/:\s*(?=[.·|]|$)/gm, '').replace(/[ \t]{2,}/g, ' ').replace(/ +([.,;:!?])/g, '$1').trim();
  let tolti = 0;
  for (const x of out.post || []) { const prima = JSON.stringify(x); x.caption = pulito(x.caption); for (const s of [...(x.slide || []), ...(x.storie || [])]) { s.titolo = pulito(s.titolo); s.testo = pulito(s.testo); } if (JSON.stringify(x) !== prima) tolti++; }
  if (tolti) await log(env, null, 'caroselli', `🧹 post #${P.id}: tolti i segnaposto da ${tolti} contenuti (dati che non erano né nella richiesta né nella copertina)`, 'warn');
  out.post = await sulBinario(env, cfg, P, out.post || []);
  if (P.tipo === 'post' || P.tipo === 'carosello') for (const p of out.post || []) p.tipo = P.tipo; // il formato lo decide Johnny, non chi scrive
  { // VARIETÀ: mai la stessa foto in due contenuti, mai lo stesso modello di copertina o di storia di fila (si scambia con uno della stessa famiglia)
    const fotoTutte = (J(P.foto, {})?.foto || []).map((f) => f.nome), usate = new Set();
    const FAM = [['copertina_foto', 'foto_testo', 'editoriale'], ['citazione', 'numero', 'nota', 'testo'], ['copertina_titolo', 'testo', 'citazione', 'numero']];
    const cambia = (m, gia) => { const f = FAM.find((x) => x.includes(m)); return f ? (f.find((x) => !gia.includes(x)) || m) : m; };
    const copertine = [], storie = [];
    for (const x of out.post || []) {
      for (const s of x.slide || []) { if (s.foto && usate.has(s.foto)) s.foto = fotoTutte.find((n) => !usate.has(n)) || s.foto; if (s.foto) usate.add(s.foto); }
      const s0 = (x.slide || [])[0]; if (s0) { if (copertine.slice(-2).includes(s0.modello)) s0.modello = cambia(s0.modello, copertine.slice(-2)); copertine.push(s0.modello); }
      for (const z of x.storie || []) { if (z.modello !== 'cta' && z.modello !== 'scheda_info' && storie.slice(-3).includes(z.modello)) z.modello = cambia(z.modello, storie.slice(-3)); storie.push(z.modello); }
    }
  }
  for (const p of out.post || []) if (p.tipo === 'post' && (p.slide || []).length > 1) p.slide = [{ ...p.slide[0], testo: p.slide[0].testo || p.slide[p.slide.length - 1].testo }]; // un post singolo è UNA immagine
  if (!/profilo instagram/i.test(P.cliente || '')) for (const p of out.post || []) for (const s of p.storie || []) for (const k of ['titolo', 'testo']) if (s[k]) s[k] = String(s[k]).replace(/\bnel mio feed\b/gi, 'nel nostro feed').replace(/\bmio profilo\b/gi, 'nostro profilo');
  const post = (out.post || []).slice(0, P.numero).map((p, i) => ({ ...p, ...(senzaStorie ? { storie: [] } : nStorie ? { storie: (p.storie || []).slice(0, nStorie) } : {}), n: i + 1, stato: 'da_approvare' }));
  // STILE 2 DEL PROFILO DI JOHNNY (10 dic 2026): contenuti con una foto in ogni slide e in ogni storia (tema "scatto").
  // Si sceglie nella richiesta (menu "Stile grafico"): 1 = schede, 2 = foto, alternati. Senza scelta: stile 1
  if (/profilo instagram/i.test(P.cliente || '') || String(P.cliente_id || '') === String(cfg.IG_CLIENTE_ID || '-')) {
    const scelta = (String(P.brief || '').match(/\[STILE GRAFICO: (1|2|alterna)\]/) || [])[1] || String(cfg.STILE_POST || '1'); // scelto da Johnny nella richiesta; senza scelta resta lo stile 1
    for (const x of post) x.stile_profilo = scelta === '2' ? 2 : scelta === '1' ? 1 : ((P.id + x.n) % 2 ? 2 : 1);
    const nuove = await fotoPerSlide(env, cfg, P, post.filter((x) => x.stile_profilo === 2)).catch(__att((e) => { log(env, null, 'analista', `📷 post #${P.id}: foto per lo stile 2 non trovate (${String(e?.message || e).slice(0, 120)})`, 'warn'); return []; }));
    if (nuove.length) { const fo = J(P.foto, {}) || {}; fo.foto = [...(fo.foto || []), ...nuove]; fo.web = true; P.foto = JSON.stringify(fo); await run(env, 'UPDATE post_lavori SET foto=? WHERE id=?', P.foto, P.id); }
  }
  // Chiara ripassa ogni post prima che arrivi a Johnny
  for (const x of post) x.nota_chiara = await ripassoChiara(env, cfg, C, x.tipo || 'carosello', { titolo: x.titolo, slide: (x.slide || []).map((s) => [s.titolo, s.testo].filter(Boolean).join(' — ')), caption: x.caption });
  if (post.some((x) => x.nota_chiara)) await log(env, null, 'smm', `📣 Chiara ha ripassato ${post.length} contenuti di ${P.cliente}: le sue note sono in Approvazioni`);
  // i testi non passano più da Johnny: si impaginano subito e lui approva le grafiche finite
  if (!(await intermedie(env))) {
    post.forEach((x) => { x.stato = 'approvato'; });
    await run(env, "UPDATE post_lavori SET contenuti=?, canva=NULL, slide_file=NULL, fase='impagina', stato='in_corso', errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?", JSON.stringify({ stile: out.stile || {}, post }), ora(), P.id);
    await log(env, null, 'caroselli', `🎨 post #${P.id}: ${post.length} ${P.tipo === 'post' ? 'post' : 'caroselli'} scritti, li impagino subito (approvi il risultato finito)`);
    return;
  }
  await run(env, "UPDATE post_lavori SET contenuti=?, fase='approvazione', stato='da_approvare', errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?", JSON.stringify({ stile: out.stile || {}, post }), ora(), P.id);
  await log(env, null, 'caroselli', `🗂️ post #${P.id}: ${post.length} ${P.tipo === 'post' ? 'post' : 'caroselli'} scritti (${post.reduce((s, p) => s + (p.slide || []).length, 0)} slide). Johnny, tocca a te approvarli`);
}

// ------------------------------------------------------------------ 6. le slide fatte su Canva tornano qui (PNG nell'archivio)
async function faseScarica(env, cfg, P) {
  const cv = J(P.canva, {}), file = J(P.slide_file, {}) || {};
  let fatti = 0, mancano = 0;
  for (const d of cv.post || []) for (const [k, u] of (d.png || []).entries()) {
    const chiave = `post-${P.id}/${d.n}-${k + 1}.png`;
    if (file[chiave]) continue;
    if (fatti >= 12) { mancano++; continue; }
    const r = await fetch(u);
    if (!r.ok) throw new Error(`slide ${d.n}.${k + 1} non scaricabile da Canva (${r.status}): rifai l'esportazione`);
    await env.VIDEO.put(chiave, await r.arrayBuffer(), { metadata: { tipo: r.headers.get('content-type') || 'image/png' } });
    file[chiave] = true; fatti++;
  }
  const finito = !mancano;
  await run(env, 'UPDATE post_lavori SET slide_file=?, fase=?, stato=?, errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?', JSON.stringify(file), finito ? 'fatto' : 'scarica', finito ? 'fatto' : 'in_corso', ora(), P.id);
  if (finito) await log(env, null, 'caroselli', `✅ post #${P.id}: ${Object.keys(file).length} slide pronte, caption e hashtag inclusi`);
}

// ------------------------------------------------------------------ cron
export async function avanzaPost(env) {
  await schemaPost(env);
  const adesso = ora();
  const L = await all(env, "SELECT * FROM post_lavori WHERE stato='in_corso' AND fase IN ('ricerca','studio','foto','contenuti','scarica','impagina') AND (blocco_fino IS NULL OR blocco_fino < ?) ORDER BY id LIMIT 2", adesso);
  if (!L.length) return;
  const cfg0 = await configurazione(env);
  for (const P0 of L) {
    const P = await one(env, 'UPDATE post_lavori SET blocco_fino=?, tentativi=tentativi+1 WHERE id=? AND (blocco_fino IS NULL OR blocco_fino < ?) RETURNING *', new Date(Date.now() + BLOCCO_MIN * 60e3).toISOString(), P0.id, adesso);
    if (!P) continue;
    const cfg = chi(cfg0, { area: 'post', agente: AGENTE_FASE[P.fase] || 'caroselli', cliente_id: P.cliente_id });
    try {
      if (P.fase === 'ricerca') await faseRicerca(env, cfg, P);
      else if (P.fase === 'studio') await faseStudio(env, cfg, P);
      else if (P.fase === 'foto') await fasefoto(env, cfg, P);
      else if (P.fase === 'contenuti') await faseContenuti(env, cfg, P);
      else if (P.fase === 'scarica') await faseScarica(env, cfg, P);
      else if (P.fase === 'impagina') {
        // chiamo il motore GitHub; se dopo 20 minuti non ha consegnato lo richiamo
        const cv = J(P.canva, {}) || {};
        if (!cv.svegliato || Date.now() - new Date(cv.svegliato) > 20 * 60e3) {
          const ok = await svegliaImpagina(env, P.id);
          await run(env, "UPDATE post_lavori SET canva=json_set(COALESCE(canva,'{}'), '$.svegliato', ?), tentativi=0, blocco_fino=? WHERE id=?", ora(), new Date(Date.now() + 5 * 60e3).toISOString(), P.id);
          if (!ok) throw new Error('GitHub non risponde: controlla il token GitHub in Impostazioni');
          await log(env, null, 'caroselli', `🎨 post #${P.id}: il motore impagina le slide`);
        } else await run(env, 'UPDATE post_lavori SET tentativi=0 WHERE id=?', P.id);
      }
    } catch (e) {
      const msg = String(e?.message || e).slice(0, 400);
      const credito = /credit balance|billing|ATTESA_CERVELLO/i.test(msg);
      const stop = !credito && P.tentativi >= 3;
      await run(env, 'UPDATE post_lavori SET stato=?, errore=?, tentativi=?, blocco_fino=?, aggiornato=? WHERE id=?', stop ? 'errore' : 'in_corso',
        /ATTESA_CERVELLO/.test(msg) ? 'In attesa del cervello (Claude in abbonamento)' : credito ? 'Credito Claude esaurito: riparto da solo quando lo ricarichi' : msg, credito ? 0 : P.tentativi, stop ? null : new Date(Date.now() + (/ATTESA_CERVELLO/.test(msg) ? 0.6 : credito ? 10 : 3) * 60e3).toISOString(), ora(), P.id);
      if (!/ATTESA_CERVELLO/.test(msg)) await log(env, null, AGENTE_FASE[P.fase] || 'caroselli', credito ? '⏸️ credito Claude esaurito: riparto quando lo ricarichi' : `${stop ? '❌' : '⚠️'} post #${P.id} (${P.fase}): ${msg}`, stop || credito ? 'errore' : 'warn');
    }
  }
}

// ------------------------------------------------------------------ API
const IMG_OK = /(^|\.)(cdninstagram\.com|fbcdn\.net|tiktokcdn\.com|tiktokcdn-us\.com|ibyteimg\.com|muscdn\.com)$/;
export async function apiPost(req, env, p, m, json) {
  await schemaPost(env);
  const corpo = () => req.json().catch(__att(() => ({})));
  if (p === '/api/post' && m === 'GET') return json(await all(env, "SELECT p.id, p.cliente, p.tipo, p.numero, p.fase, p.stato, p.errore, p.creato, p.aggiornato, json_extract(p.contenuti, '$.post[0].titolo') AS titolo, (SELECT COUNT(*) FROM json_each(p.contenuti, '$.post') WHERE json_extract(value, '$.stato')='approvato' AND json_extract(value, '$.finale') IS NULL) AS da_finale, (SELECT COUNT(*) FROM json_each(p.contenuti, '$.post') WHERE json_extract(value, '$.finale')='approvato') AS approvati FROM post_lavori p ORDER BY p.id DESC LIMIT 60"));
  if (p === '/api/post' && m === 'POST') {
    const d = await corpo();
    if (d.profilo) { d.cliente = 'Johnny · profilo Instagram'; d.cliente_id = Number((await configurazione(env)).IG_CLIENTE_ID) || null; } // il profilo personale di Johnny
    if (!d.cliente_id && String(d.cliente || '').trim().length < 2) return json({ errore: 'scegli o scrivi il cliente' }, 400);
    if (String(d.brief || '').trim().length < 10) return json({ errore: 'scrivi di cosa devono parlare (almeno una frase)' }, 400);
    if (d.pcloud && /^https?:/.test(d.pcloud) && !/code=/.test(d.pcloud)) return json({ errore: 'il link pCloud deve essere il link pubblico della cartella (contiene "code=")' }, 400);
    return json({ id: await nuovoLavoroPost(env, d) });
  }
  // anteprime delle immagini dei post virali (Instagram e TikTok non si lasciano incorporare da altri siti)
  if (p === '/api/post/img' && m === 'GET') {
    const u = new URL(req.url).searchParams.get('u') || '';
    let h; try { h = new URL(u); } catch (eAtt) { if (/ATTESA_CERVELLO/.test(String(eAtt?.message || eAtt))) throw eAtt; return json({ errore: 'indirizzo non valido' }, 400); }
    if (h.protocol !== 'https:' || !IMG_OK.test(h.hostname)) return json({ errore: 'sorgente non ammessa' }, 400);
    const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!r.ok || !/image/.test(r.headers.get('content-type') || '')) return json({ errore: 'immagine non disponibile' }, 404);
    return new Response(r.body, { headers: { 'content-type': r.headers.get('content-type'), 'cache-control': 'private, max-age=86400' } });
  }
  const sl = p.match(/^\/api\/post\/(\d+)\/slide\/(\d+)-(\d+)\.png$/);
  if (sl && m === 'GET') {
    const { value, metadata } = await env.VIDEO.getWithMetadata(`post-${sl[1]}/${sl[2]}-${sl[3]}.png`, { type: 'arrayBuffer' });
    if (!value) return json({ errore: 'non pronta' }, 404);
    const h = { 'content-type': metadata?.tipo || 'image/png', 'cache-control': 'private, max-age=3600' };
    if (new URL(req.url).searchParams.get('scarica')) h['content-disposition'] = `attachment; filename="post${sl[1]}-${sl[2]}-slide${sl[3]}.png"`;
    return new Response(value, { headers: h });
  }
  const mm = p.match(/^\/api\/post\/(\d+)(?:\/(approva|riprova|canva|pubblica|finale|annulla))?$/);
  if (!mm) return null;
  const P = await one(env, 'SELECT * FROM post_lavori WHERE id=?', mm[1]);
  if (!P) return json({ errore: 'non trovato' }, 404);
  if (m === 'GET' && !mm[2]) {
    const file = Object.keys(J(P.slide_file, {}) || {});
    const cfg = await configurazione(env);
    const Ct = J(P.contenuti);
    if (Ct?.post?.some((x) => x.ig_id)) try { const coda = await instagram(env, 'GET', '/coda'); for (const x of Ct.post) { const q = coda.find((c) => c.id === x.ig_id); if (q) Object.assign(x, { ig_stato: q.stato, ig_link: q.permalink || null, ig_errore: q.errore || null }); } } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _;}
    const tipi = {}; for (const k of file) { const v = await env.VIDEO.getWithMetadata(k, { type: 'stream' }); tipi[k] = v.metadata?.tipo || ''; v.value?.cancel?.(); }
    return json({ ...P, esempi: J(P.esempi, []), virali: J(P.virali), studio: J(P.studio), foto: J(P.foto), contenuti: Ct, canva: J(P.canva), slide_file: file, slide_tipi: tipi, fasi: FASI_POST,
      instagram: { collegato: !!(env.IG && env.IG_INTERNO_KEY), suo_profilo: String(P.cliente_id || '') === String(cfg.IG_CLIENTE_ID) || !!(P.cliente_id && (await cliente(env, P.cliente_id))?.ig_user_id) } });
  }
  if (m === 'POST' && mm[2] === 'approva') { // {n:[approvati], modifiche:{n: {slide:[...], caption}}}
    const d = await corpo();
    const ok = new Set((d.n || []).map(Number));
    const Ct = J(P.contenuti, {});
    Ct.post = (Ct.post || []).map((x) => { const mod = d.modifiche?.[x.n] || {}; return { ...x, slide: Array.isArray(mod.slide) ? mod.slide : x.slide, caption: typeof mod.caption === 'string' ? mod.caption.slice(0, 2200) : x.caption, stato: ok.has(x.n) ? 'approvato' : 'scartato' }; });
    if (!Ct.post.some((x) => x.stato === 'approvato')) return json({ errore: 'approva almeno un post' }, 400);
    for (const k of Object.keys(J(P.slide_file, {}) || {})) await env.VIDEO.delete(k);
    await run(env, "UPDATE post_lavori SET contenuti=?, canva=NULL, slide_file=NULL, fase='impagina', stato='in_corso', blocco_fino=NULL, tentativi=0, aggiornato=? WHERE id=?", JSON.stringify(Ct), ora(), P.id);
    await log(env, null, 'caroselli', `🎨 post #${P.id}: ${ok.size} approvati da Johnny, li impagino`);
    return json({ ok: true });
  }
  // APPROVAZIONE FINALE: Johnny guarda le slide impaginate e, post per post, approva, scarta o chiede modifiche
  if (m === 'POST' && mm[2] === 'finale') { // {n, azione: approva|scarta|rifai, nota}
    const d = await corpo();
    const Ct = J(P.contenuti, {});
    const x = (Ct.post || []).find((y) => Number(y.n) === Number(d.n));
    if (!x) return json({ errore: 'post non trovato' }, 404);
    // il testo (didascalia e hashtag) lo può correggere Johnny a mano: vale con qualunque azione, o da solo con azione "testo"
    if (typeof d.caption === 'string') x.caption = d.caption.slice(0, 2200);
    if (Array.isArray(d.hashtag)) x.hashtag = d.hashtag.map((h) => String(h).replace(/^#/, '').trim()).filter(Boolean).slice(0, 30);
    if (d.azione === 'testo') { await run(env, 'UPDATE post_lavori SET contenuti=?, aggiornato=? WHERE id=?', JSON.stringify(Ct), ora(), P.id); return json({ ok: true }); }
    if (d.azione === 'modifica') { // MODIFICA A MANO di Johnny: testi, modello, foto e regolazioni della foto di ogni slide e storia, ordine e slide tolte. Niente AI: si reimpagina così com'è
      const fotoOk = new Set((J(P.foto, {})?.foto || []).map((f) => f.nome));
      const pulisci = (s, vecchia) => { if (!s || typeof s !== 'object') return null;
        const o = { ...(vecchia || {}) };
        for (const k of ['titolo', 'occhiello', 'enfasi', 'testo', 'nota', 'fonte', 'invito', 'marchio']) if (typeof s[k] === 'string') o[k] = s[k].slice(0, 600);
        if (s.modello && MODELLI[s.modello]) o.modello = s.modello;
        if ('foto' in s) { if (!s.foto) delete o.foto; else if (fotoOk.has(s.foto) || s.foto === (vecchia || {}).foto) o.foto = s.foto; }
        if (s.regola_foto && typeof s.regola_foto === 'object') o.regola_foto = { zoom: Number(s.regola_foto.zoom) || 1, x: Number(s.regola_foto.x ?? 50), y: Number(s.regola_foto.y ?? 50), ruota: Number(s.regola_foto.ruota) || 0, specchia: !!s.regola_foto.specchia, luce: Number(s.regola_foto.luce ?? 1), contrasto: Number(s.regola_foto.contrasto ?? 1), saturazione: Number(s.regola_foto.saturazione ?? 1) };
        return o; };
      const nuovo = d.post || {};
      if (Array.isArray(nuovo.slide)) { const sl = nuovo.slide.map((s) => pulisci(s, (x.slide || [])[Number(s?.da)] || null)).filter(Boolean); if (sl.length) x.slide = x.tipo === 'post' ? sl.slice(0, 1) : sl.slice(0, 20); }
      if (Array.isArray(nuovo.storie)) x.storie = nuovo.storie.map((s) => pulisci(s, (x.storie || [])[Number(s?.da)] || null)).filter(Boolean).slice(0, 5);
      if (typeof nuovo.titolo === 'string') x.titolo = nuovo.titolo.slice(0, 200);
      if (nuovo.tema && typeof nuovo.tema === 'string') x.tema = nuovo.tema.slice(0, 30);
      x.stato = 'approvato'; delete x.finale;
      for (const k of Object.keys(J(P.slide_file, {}) || {})) await env.VIDEO.delete(k).catch(__att(() => {}));
      await run(env, "UPDATE post_lavori SET contenuti=?, canva=NULL, slide_file=NULL, fase='impagina', stato='in_corso', errore=NULL, blocco_fino=NULL, tentativi=0, aggiornato=? WHERE id=?", JSON.stringify(Ct), ora(), P.id);
      await log(env, null, 'caroselli', `✏️ post #${P.id}.${x.n}: modificato a mano da Johnny, lo reimpagino`);
      return json({ ok: true, rifatto: true });
    }
    if (d.azione === 'approva') { x.finale = 'approvato'; x.approvato_il = ora();
      // Chiara gli assegna il primo posto libero del calendario; se c'era già una data futura (dal piano) resta quella
      if (!(x.data_proposta && new Date(x.data_proposta) > new Date())) { try { const Cq = P.cliente_id ? await one(env, 'SELECT * FROM clienti WHERE id=?', P.cliente_id) : null; if (Cq) { await run(env, 'UPDATE post_lavori SET contenuti=? WHERE id=?', JSON.stringify(Ct), P.id); const tq = x.tipo === 'post' ? 'post' : 'carosello'; const q = await prossimoSlot(env, Cq, tq, (() => { const cal = calendarioDelLavoro(P.brief); return cal?.[tq] || (cal?.giorni?.length ? cal.giorni : null); })()); if (q) x.data_proposta = q; } } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; console.log('slot post', e.message); } } }
    else if (d.azione === 'scarta') x.finale = 'scartato';
    else if (d.azione === 'rifai') {
      const nota = String(d.nota || '').trim().slice(0, 1500);
      if (nota.length < 3) return json({ errore: 'scrivi cosa cambiare' }, 400);
      Ct.correzioni = [...(Ct.correzioni || []), nota].slice(-8); // servono al resto della serie, se questo lavoro è un campione
      const cfg = chi(await configurazione(env), { area: 'post', agente: 'caroselli', cliente_id: P.cliente_id });
      const { nota_chiara, finale, approvato_il, ...pulito } = x;
      const out = await S.claude(cfg, `Sei il copy dei caroselli di AGENZIA MOMENTO AI. Johnny ha visto il post impaginato e chiede modifiche: applicale ESATTAMENTE, il resto resta com'è. Stesso formato JSON del post (stessi campi, stessi nomi dei modelli di slide: ${Object.keys(MODELLI).join(', ')}). Solo fatti veri già presenti nel post o detti da Johnny.`,
        `POST ATTUALE: ${JSON.stringify(pulito).slice(0, 9000)}\n\nMODIFICHE DI JOHNNY: ${nota}\n\nRispondi SOLO JSON: {"post": {il post riscritto}}`, { maxTokens: 6000 });
      if (!out.post?.slide?.length) return json({ errore: 'non sono riuscito a riscriverlo: riprova' }, 500);
      Object.assign(x, out.post, { n: x.n, stato: 'approvato', nota_johnny: nota }); delete x.finale;
      for (const k of Object.keys(J(P.slide_file, {}) || {})) await env.VIDEO.delete(k);
      await run(env, "UPDATE post_lavori SET contenuti=?, canva=NULL, slide_file=NULL, fase='impagina', stato='in_corso', errore=NULL, blocco_fino=NULL, tentativi=0, aggiornato=? WHERE id=?", JSON.stringify(Ct), ora(), P.id);
      await log(env, null, 'caroselli', `✏️ post #${P.id}.${x.n}: riscritto con le modifiche di Johnny, lo reimpagino`);
      return json({ ok: true, rifatto: true });
    } else return json({ errore: 'azione non valida' }, 400);
    const restano = (Ct.post || []).some((y) => y.stato === 'approvato' && !y.finale); // quando hai deciso tutto il lavoro è chiuso: niente più "da guardare"
    await run(env, 'UPDATE post_lavori SET contenuti=?, stato=CASE WHEN ? = 0 AND stato=\'da_vedere\' THEN \'fatto\' ELSE stato END, aggiornato=? WHERE id=?', JSON.stringify(Ct), restano ? 1 : 0, ora(), P.id);
    await log(env, null, 'caroselli', `${x.finale === 'approvato' ? '✅' : '🗑'} post #${P.id}.${x.n} ${x.finale} da Johnny`);
    if (!restano) { // questo lavoro era un campione? Deciso tutto: il resto della serie parte, con ciò che Johnny ha approvato, scartato e corretto
      const att = await all(env, "SELECT id, numero FROM post_lavori WHERE campione_di=? AND stato='attesa'", P.id).catch(__att(() => []));
      if (att.length) {
        const si = (Ct.post || []).filter((y) => y.finale === 'approvato'), no = (Ct.post || []).filter((y) => y.finale === 'scartato');
        if (si.length) {
          const nota = `\nCAMPIONE APPROVATO DA JOHNNY: questo è lo stile giusto (stesso tono, stessa cura, stessa ricchezza grafica). Idee già usate, da NON ripetere: ${si.map((y) => `«${String(y.titolo || '').slice(0, 80)}» (${y.tipo || 'post'})`).join('; ')}.${no.length ? ` SCARTATI DA JOHNNY, non fare contenuti così: ${no.map((y) => `«${String(y.titolo || '').slice(0, 80)}»`).join('; ')}.` : ''}${(Ct.correzioni || []).length ? ` CORREZIONI CHE JOHNNY HA CHIESTO SUL CAMPIONE, da applicare a tutti: ${Ct.correzioni.map((c) => String(c).replace(/[\[\]\n]/g, ' ')).join(' / ')}.` : ''}`;
          for (const a of att) await run(env, "UPDATE post_lavori SET stato='in_corso', brief=brief || ?, aggiornato=? WHERE id=?", nota, ora(), a.id);
          await log(env, null, 'caroselli', `▶️ campione #${P.id} approvato (${si.length} su ${(Ct.post || []).length}): parte il resto della serie, ${att.reduce((s, a) => s + (a.numero || 0), 0)} contenuti in ${att.length} ${att.length === 1 ? 'lavoro' : 'lavori'}`);
        } else await (await import('./riunioni.js')).ripartiDaCampioneBocciato(env, P, Ct); // tutto scartato: nuova ricerca, nuovo stile, nuovo campione, senza che Johnny rilanci niente
      }
      if (!(att.length && !(Ct.post || []).some((y) => y.finale === 'approvato')) && (Ct.post || []).some((y) => y.finale === 'scartato' && !y.rimpiazzato)) {
        // Johnny ha chiesto un numero preciso di contenuti: quelli che scarta si rifanno da soli (idea nuova), così il totale non cala
        const buchi = (Ct.post || []).filter((y) => y.finale === 'scartato' && !y.rimpiazzato), giro = (String(P.brief || '').match(/RIMPIAZZO \(giro (\d)\)/) || [])[1] || 0;
        if (Number(giro) < 2) {
          const pulito = String(P.brief || '').replace(/^(?:RIMPIAZZO \(giro \d\)[^\n]*\n)/, '').replace(/^CAMPIONE DI STILE:[^.]*\.[^.]*\.[^.]*\.\s*/, '');
          const idn = await nuovoLavoroPost(env, { cliente_id: P.cliente_id, cliente: P.cliente, nicchia: P.nicchia, tipo: buchi.every((y) => y.tipo === 'post') ? 'post' : buchi.every((y) => y.tipo !== 'post') ? 'carosello' : 'misto', numero: buchi.length, slide: P.slide, pcloud: P.pcloud, riunione: P.riunione_id,
            brief: `RIMPIAZZO (giro ${Number(giro) + 1}): ${buchi.length} contenuti al posto di quelli che Johnny ha scartato (${buchi.map((y) => `«${String(y.titolo || '').slice(0, 60)}», ${y.tipo || 'post'}`).join('; ')}). Stesso tipo, idee DIVERSE da quelle scartate e da quelle già approvate (${(Ct.post || []).filter((y) => y.finale === 'approvato').map((y) => `«${String(y.titolo || '').slice(0, 50)}»`).join(', ') || 'nessuna'}).\n` + pulito });
          for (const y of buchi) y.rimpiazzato = idn;
          await run(env, 'UPDATE post_lavori SET contenuti=? WHERE id=?', JSON.stringify(Ct), P.id);
          await log(env, null, 'caroselli', `♻️ post #${P.id}: ${buchi.length} ${buchi.length === 1 ? 'contenuto scartato, lo rifaccio' : 'contenuti scartati, li rifaccio'} con idee nuove (lavoro #${idn})`);
        }
      }
    }
    // DECISIONE DI JOHNNY: l'approvazione basta. Chiara programma subito l'uscita su Instagram alla data che ha scelto (storie comprese).
    // Se Instagram non è collegato o qualcosa va storto, il contenuto resta in Pronti da programmare a mano.
    let programmato = null;
    if (x.finale === 'approvato' && !x.ig_id && x.data_proposta && new Date(x.data_proposta) > new Date() && (await configurazione(env)).AUTO_PROGRAMMA !== 'no') {
      try {
        const r = await apiPost(new Request(req.url.replace(/\/finale(\?.*)?$/, '/pubblica'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ n: [x.n], subito: false, quando: { [x.n]: x.data_proposta } }) }), env, p.replace(/\/finale$/, '/pubblica'), 'POST', json);
        const o = r ? await r.json().catch(__att(() => ({}))) : {}, ko = (o.fatti || []).find((f) => f.errore)?.errore || o.errore;
        if (ko) await log(env, null, 'smm', `⚠️ Chiara non ha potuto programmare il post #${P.id}.${x.n}: ${String(ko).slice(0, 140)}. Resta in Pronti`, 'warn');
        else { programmato = x.data_proposta; await log(env, null, 'smm', `🗓 Chiara ha programmato il post #${P.id}.${x.n} per ${new Date(x.data_proposta).toLocaleString('it-IT', { timeZone: 'Europe/Rome', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}`); }
      } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; await log(env, null, 'smm', `⚠️ Chiara non ha potuto programmare il post #${P.id}.${x.n}: ${String(e.message || e).slice(0, 140)}. Resta in Pronti`, 'warn'); }
    }
    return json({ ok: true, programmato });
  }
  if (m === 'POST' && mm[2] === 'canva') { // {post:[{n, design_id, link, png:[url…]}]} le slide fatte su Canva
    const d = await corpo();
    const post = (d.post || []).map((x) => ({ n: Number(x.n), design_id: String(x.design_id || ''), link: /^https:\/\//.test(x.link || '') ? x.link : null, png: (x.png || []).filter((u) => /^https:\/\//.test(u)).slice(0, 20) })).filter((x) => x.png.length);
    if (!post.length) return json({ errore: 'servono le immagini esportate da Canva' }, 400);
    // nuova esportazione (es. rifatta in JPG): le slide vecchie si buttano, altrimenti resterebbero quelle
    for (const k of Object.keys(J(P.slide_file, {}) || {})) await env.VIDEO.delete(k);
    await run(env, "UPDATE post_lavori SET canva=?, slide_file=NULL, fase='scarica', stato='in_corso', blocco_fino=NULL, tentativi=0, aggiornato=? WHERE id=?", JSON.stringify({ post, quando: ora() }), ora(), P.id);
    return json({ ok: true });
  }
  if (m === 'POST' && mm[2] === 'annulla') { // {n:[numeri]} → toglie dalla coda le programmazioni non ancora uscite; il post resta approvato
    const d = await corpo(), Ct = J(P.contenuti, {}), fatti = [];
    for (const x of (Ct.post || []).filter((y) => (d.n || []).map(Number).includes(y.n) && y.ig_id)) {
      try { await annullaInstagram(env, x.ig_id); delete x.ig_id; delete x.ig_quando;
        for (const sto of x.ig_storie || []) await annullaInstagram(env, sto.id).catch(__att(() => {})); // via anche le sue storie non ancora uscite
        delete x.ig_storie; fatti.push({ n: x.n, ok: true }); }
      catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; fatti.push({ n: x.n, errore: String(e.message || e) }); }
    }
    await run(env, 'UPDATE post_lavori SET contenuti=?, aggiornato=? WHERE id=?', JSON.stringify(Ct), ora(), P.id);
    const ok = fatti.filter((f) => f.ok);
    if (ok.length) await log(env, null, 'social', `🗓 ${ok.length === 1 ? 'programmazione annullata' : ok.length + ' programmazioni annullate'} su Instagram da Johnny`);
    return json({ ok: ok.length > 0, fatti });
  }
  if (m === 'POST' && mm[2] === 'pubblica') { // {n:[numeri], quando:{n: ISO}} → in coda sul profilo Instagram collegato (solo dopo l'ok di Johnny)
    const cfg = await configurazione(env);
    const Cig = P.cliente_id ? await cliente(env, P.cliente_id) : null;
    const mioProfilo = String(P.cliente_id || '') === String(cfg.IG_CLIENTE_ID);
    if (!mioProfilo && !Cig?.ig_user_id) return json({ errore: 'per questo cliente non c\'è un account Instagram collegato: collegalo dalla sua scheda cliente' }, 400);
    const igConto = mioProfilo ? {} : { ig_user_id: Cig.ig_user_id }; // il tuo profilo è quello predefinito del modulo
    const d = await corpo();
    const Ct = J(P.contenuti, {}), file = J(P.slide_file, {}) || {}, cv = J(P.canva, {});
    const origine = new URL(req.url).origin, fatti = [];
    for (const x of (Ct.post || []).filter((y) => (d.n || []).map(Number).includes(y.n))) {
      if (x.finale !== 'approvato') { fatti.push({ n: x.n, errore: 'prima va approvato il contenuto finito' }); continue; }
      if (x.ig_id && !d.di_nuovo) { fatti.push({ n: x.n, errore: 'già programmato' }); continue; }
      const nSlide = ((cv.post || []).find((c) => c.n === x.n)?.png || []).length;
      const chiavi = Array.from({ length: nSlide }, (_, k) => `${x.n}-${k + 1}`).filter((k) => file[`post-${P.id}/${k}.png`]);
      if (!chiavi.length) { fatti.push({ n: x.n, errore: 'slide non ancora pronte' }); continue; }
      const tipi = await Promise.all(chiavi.map(async (k) => (await env.VIDEO.getWithMetadata(`post-${P.id}/${k}.png`, { type: 'stream' })).metadata?.tipo || ''));
      if (tipi.some((t) => !/jpe?g/i.test(t))) { fatti.push({ n: x.n, errore: 'Instagram accetta solo JPG: riesporta le slide da Canva in JPG' }); continue; }
      const link = await Promise.all(chiavi.slice(0, 10).map(async (k) => `${origine}/pubblico/post/${P.id}/${k}.jpg?f=${await firmaPubblica(env, 'post' + P.id, k)}`));
      const quando = d.subito ? new Date().toISOString() : d.quando?.[x.n] && !isNaN(new Date(d.quando[x.n])) ? new Date(d.quando[x.n]).toISOString() : new Date(Date.now() + 3600e3).toISOString();
      const caption = [x.caption || '', (x.hashtag || []).map((h) => '#' + String(h).replace(/^#/, '')).join(' ')].filter(Boolean).join('\n\n').slice(0, 2200);
      try {
        const it = await instagram(env, 'POST', '/coda', link.length > 1 ? { type: 'carousel', media_urls: link, caption, publish_at: quando, ...igConto } : { type: 'image', media_url: link[0], caption, publish_at: quando, ...igConto });
        Object.assign(x, { ig_id: it.id, ig_quando: it.publish_at }); fatti.push({ n: x.n, quando: it.publish_at });
        // le storie del contenuto escono lo stesso giorno, attorno all'ora del post: prima per creare attesa, poi per mandare al feed
        const ks = [101, 102, 103, 104, 105].map((j) => `${x.n}-${j}`).filter((k) => file[`post-${P.id}/${k}.png`]);
        const MIN = { 1: [10], 2: [-120, 180], 3: [-120, 10, 240], 4: [-180, -60, 10, 240] }[ks.length] || [-180, -60, 10, 180, 360];
        x.ig_storie = [];
        for (const [j, k] of ks.entries()) {
          const t = new Date(Math.max(Date.now() + 60e3, new Date(it.publish_at).getTime() + MIN[j] * 60e3)).toISOString();
          try { const sto = await instagram(env, 'POST', '/coda', { type: 'story', media_url: `${origine}/pubblico/post/${P.id}/${k}.jpg?f=${await firmaPubblica(env, 'post' + P.id, k)}`, publish_at: t, ...igConto }); x.ig_storie.push({ id: sto.id, quando: sto.publish_at }); } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; await log(env, null, 'social', `⚠️ storia ${j + 1} del post #${x.n} non programmata: ${String(e.message || e).slice(0, 120)}`, 'warn'); }
        }
      } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; fatti.push({ n: x.n, errore: String(e.message || e) }); }
    }
    await run(env, 'UPDATE post_lavori SET contenuti=?, aggiornato=? WHERE id=?', JSON.stringify(Ct), ora(), P.id);
    const ok = fatti.filter((f) => f.quando);
    if (d.subito && ok.length) await Promise.race([instagram(env, 'POST', '/esegui').catch(__att(() => {})), new Promise((r) => setTimeout(r, 25000))]); // parte adesso, senza aspettare il giro dei 5 minuti
    if (ok.length) { // il nome giusto per ogni contenuto: post singolo o carosello, più le storie che escono con lui
      const tipoDi = (n) => { const x = (Ct.post || []).find((y) => y.n === n); return ((J(P.canva, {}).post || []).find((c) => c.n === n)?.png || []).filter((u, k) => k < 100).length > 1 || x?.tipo === 'carosello' ? 'carosello' : 'post'; };
      const nSto = (Ct.post || []).filter((y) => ok.some((f) => f.n === y.n)).reduce((a, y) => a + (y.ig_storie || []).length, 0);
      await log(env, null, 'social', `📲 programmato su Instagram: ${ok.map((f) => `${tipoDi(f.n)} #${f.n} ${f.quando.slice(0, 16).replace('T', ' ')}`).join(', ')}${nSto ? ` + ${nSto} storie` : ''}`);
    }
    return json({ ok: ok.length > 0, fatti });
  }
  if (m === 'POST' && mm[2] === 'riprova') { await run(env, "UPDATE post_lavori SET stato='in_corso', fase=CASE WHEN fase IN ('canva','fatto') AND contenuti IS NOT NULL THEN 'impagina' ELSE fase END, canva=CASE WHEN fase IN ('canva','fatto','impagina') THEN NULL ELSE canva END, errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?", ora(), P.id); return json({ ok: true }); }
  if (m === 'DELETE') {
    for (const k of Object.keys(J(P.slide_file, {}) || {})) await env.VIDEO.delete(k);
    await run(env, 'DELETE FROM post_lavori WHERE id=?', P.id); return json({ ok: true });
  }
  return null;
}
