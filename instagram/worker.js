// momento-instagram — modulo di pubblicazione Instagram per Agenzia Momento AI
// Coda in KV (binding CODA). Cron ogni 5 minuti: crea il contenitore, aspetta l'elaborazione, pubblica.
// Secret richiesti: IG_TOKEN, ADMIN_KEY. Variabile: IG_USER_ID (il profilo di Johnny, quello predefinito).
// PIÙ ACCOUNT: Meta dà un token per ogni account Instagram. Per aggiungerne uno (Momento Produzione, un cliente) si crea
// il secret IG_TOKEN_<id dell'account> (il numero che Meta mostra sotto il nome). Ogni richiesta può portare "ig_user_id";
// senza, vale il profilo predefinito. GET /conti elenca gli account collegati.

const GRAPH = "https://graph.facebook.com";

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

// l'account su cui lavorare: quello chiesto (solo cifre) o quello predefinito
const conto = (env, id) => (/^\d{5,25}$/.test(String(id || "")) ? String(id) : env.IG_USER_ID);

async function graph(env, method, path, params = {}, io) {
  const url = new URL(`${GRAPH}/${path}`);
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    if (method === "GET") url.searchParams.set(k, String(v));
    else body.set(k, String(v));
  }
  const headers = { Authorization: `Bearer ${(io && env["IG_TOKEN_" + io]) || env.IG_TOKEN}` }; // il token dell'account, o quello predefinito
  const res = await fetch(url, method === "GET" ? { headers } : { method, headers, body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    const msg = data.error ? `${data.error.message} (code ${data.error.code})` : `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

// ---------- coda ----------
async function listaCoda(env) {
  const out = [];
  let cursor;
  do {
    const page = await env.CODA.list({ prefix: "post:", cursor });
    for (const k of page.keys) {
      const v = await env.CODA.get(k.name, "json");
      if (v) out.push(v);
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return out.sort((a, b) => a.publish_at.localeCompare(b.publish_at));
}

async function salva(env, item) {
  item.updated_at = new Date().toISOString();
  await env.CODA.put(`post:${item.id}`, JSON.stringify(item));
}

async function log(env, testo) {
  const k = `log:${Date.now()}`;
  await env.CODA.put(k, testo, { expirationTtl: 60 * 60 * 24 * 30 });
}

// ---------- pubblicazione ----------
async function creaContenitore(env, item) {
  const io = conto(env, item.ig_user_id);
  const params = { caption: item.caption || "" };
  if (item.ai_generated) params.is_ai_generated = true;
  if (item.type === "reel") {
    params.media_type = "REELS";
    params.video_url = item.media_url;
    params.share_to_feed = true;
    if (item.cover_url) params.cover_url = item.cover_url;
    // musica nativa Instagram: il montatore sceglie un brano dall'Audio API e lo passa come audio_id.
    // Il video va caricato SENZA musica nel file: la mette Instagram in pubblicazione (con licenza, attribuita).
    if (item.audio_id) {
      params.audio_configuration = JSON.stringify({
        audio_id: String(item.audio_id),
        audio_volume: item.audio_volume ?? 100,
        video_volume: item.video_volume ?? 100,
      });
    }
  } else if (item.type === "story") {
    params.media_type = "STORIES";
    if (/\.(mp4|mov)(\?|$)/i.test(item.media_url)) params.video_url = item.media_url;
    else params.image_url = item.media_url;
  } else if (item.type === "carousel") {
    // carosello: prima un contenitore per ogni slide (solo JPEG), poi il contenitore padre con i figli
    const figli = [];
    for (const u of item.media_urls || []) {
      const f = /\.(mp4|mov)(\?|$)/i.test(u)
        ? await graph(env, "POST", `${io}/media`, { media_type: "VIDEO", video_url: u, is_carousel_item: true }, io)
        : await graph(env, "POST", `${io}/media`, { image_url: u, is_carousel_item: true }, io);
      figli.push(f.id);
    }
    params.media_type = "CAROUSEL";
    params.children = figli.join(",");
  } else {
    params.image_url = item.media_url; // solo JPEG
  }
  const r = await graph(env, "POST", `${io}/media`, params, io);
  return r.id;
}

async function avanza(env, item) {
  const io = conto(env, item.ig_user_id);
  try {
    if (!item.container_id) {
      item.container_id = await creaContenitore(env, item);
      item.stato = "in_elaborazione";
      await salva(env, item);
    }
    let st = await graph(env, "GET", item.container_id, { fields: "status_code,status" }, io);
    // Instagram di solito elabora in pochi secondi: aspetto un po' qui invece di rimandare al giro dopo (5 minuti)
    for (let k = 0; k < 5 && st.status_code === "IN_PROGRESS"; k++) {
      await new Promise((r) => setTimeout(r, 4000));
      st = await graph(env, "GET", item.container_id, { fields: "status_code,status" }, io);
    }
    if (st.status_code === "IN_PROGRESS") {
      item.tentativi = (item.tentativi || 0) + 1;
      if (item.tentativi > 24) throw new Error("Elaborazione oltre 2 ore, annullato");
      await salva(env, item);
      return;
    }
    if (st.status_code === "ERROR" || st.status_code === "EXPIRED") {
      throw new Error(`Contenitore ${st.status_code}: ${st.status || ""}`);
    }
    if (st.status_code === "FINISHED") {
      const pub = await graph(env, "POST", `${io}/media_publish`, {
        creation_id: item.container_id,
      }, io);
      item.media_id = pub.id;
      try {
        const m = await graph(env, "GET", pub.id, { fields: "permalink" }, io);
        item.permalink = m.permalink;
      } catch (_) {}
      item.stato = "pubblicato";
      item.pubblicato_at = new Date().toISOString();
      await salva(env, item);
      await log(env, `Pubblicato ${item.id} → ${item.permalink || item.media_id}`);
    }
  } catch (e) {
    item.stato = "errore";
    item.errore = String(e.message || e);
    await salva(env, item);
    await log(env, `Errore ${item.id}: ${item.errore}`);
  }
}

async function eseguiCoda(env) {
  if (!env.IG_TOKEN || !env.IG_USER_ID) return { saltato: "IG_TOKEN o IG_USER_ID mancanti" };
  const ora = new Date().toISOString();
  const coda = await listaCoda(env);
  const daFare = coda.filter(
    (i) => (i.stato === "programmato" && i.publish_at <= ora) || i.stato === "in_elaborazione"
  );
  for (const item of daFare) await avanza(env, item);
  return { elaborati: daFare.length };
}

async function controlloToken(env) {
  try {
    const p = await graph(env, "GET", env.IG_USER_ID, { fields: "username,followers_count" });
    await env.CODA.put("stato:token", JSON.stringify({ ok: true, verificato: new Date().toISOString(), username: p.username }));
  } catch (e) {
    await env.CODA.put("stato:token", JSON.stringify({ ok: false, verificato: new Date().toISOString(), errore: String(e.message) }));
    await log(env, `TOKEN NON VALIDO: ${e.message}`);
  }
}

// gli account Instagram collegati: quello predefinito e uno per ogni secret IG_TOKEN_<id>
async function conti(env) {
  const out = [];
  const ids = [String(env.IG_USER_ID), ...Object.keys(env).map((k) => (k.match(/^IG_TOKEN_(\d{5,25})$/) || [])[1]).filter(Boolean)];
  for (const id of [...new Set(ids)]) {
    try {
      const p = await graph(env, "GET", id, { fields: "username" }, id);
      out.push({ ig_user_id: id, username: p.username, predefinito: id === String(env.IG_USER_ID) });
    } catch (e) {
      out.push({ ig_user_id: id, errore: String(e.message), predefinito: id === String(env.IG_USER_ID) });
    }
  }
  return out;
}

// ---------- HTTP ----------
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/") {
      return json({ servizio: "momento-instagram", endpoint: ["GET /stato", "GET /conti", "GET /coda", "GET /audio?q=", "POST /coda (type: reel | image | story | carousel)", "DELETE /coda/:id", "POST /esegui"] });
    }
    if (url.pathname === "/salute") {
      // ?ig_user_id=<numero> controlla un altro account collegato (es. Momento Produzione) con il suo token
      const io = conto(env, url.searchParams.get("ig_user_id"));
      const out = { ig_user_id: io, token_configurato: !!(env["IG_TOKEN_" + io] || env.IG_TOKEN), admin_key_configurata: !!env.ADMIN_KEY };
      try {
        const p = await graph(env, "GET", io, { fields: "username" }, io);
        out.instagram = `ok (@${p.username})`;
      } catch (e) {
        out.instagram = `errore: ${e.message}`;
      }
      // controllo dei permessi del token (solo su richiesta: /salute?permessi=1). Non mostra dati, solo sì/no.
      if (url.searchParams.has("permessi")) {
        try { await graph(env, "GET", "v27.0/ig_audio", { audio_type: "music", user_id: io, q: "inspiring", limit: 1 }, io); out.audio = "ok"; } catch (e) { out.audio = "errore: " + e.message; }
        try { const pr = await graph(env, "GET", "me/permissions", {}, io); out.permessi = (pr.data || []).filter((x) => x.status === "granted").map((x) => x.permission); } catch (e) { out.permessi = `errore: ${e.message}`; }
        try { await graph(env, "GET", `${io}/insights`, { metric: "online_followers", period: "lifetime" }, io); out.insight_orari = "ok"; } catch (e) { out.insight_orari = `errore: ${e.message}`; }
        try { await graph(env, "GET", `${io}/insights`, { metric: "reach", period: "day" }, io); out.insight = "ok"; } catch (e) { out.insight = `errore: ${e.message}`; }
        try { const m = await graph(env, "GET", `${io}/media`, { fields: "id", limit: 1 }, io); const id = m.data?.[0]?.id; if (id) { await graph(env, "GET", `${id}/insights`, { metric: "reach" }, io); out.insight_post = "ok"; } } catch (e) { out.insight_post = `errore: ${e.message}`; }
      }
      return json(out);
    }
    // accesso: chiave admin di Johnny oppure chiave interna dell'agenzia (momento-reel, tramite service binding)
    const chiave = request.headers.get("x-admin-key");
    if (!((env.ADMIN_KEY && chiave === env.ADMIN_KEY) || (env.INTERNO_KEY && chiave === env.INTERNO_KEY))) {
      return json({ errore: "Non autorizzato" }, 401);
    }

    if (url.pathname === "/stato" && request.method === "GET") {
      const io = conto(env, url.searchParams.get("ig_user_id"));
      const out = { ig_user_id: io, token_configurato: !!env.IG_TOKEN };
      try {
        out.profilo = await graph(env, "GET", io, { fields: "username,followers_count,media_count" }, io);
        out.limite_pubblicazione = await graph(env, "GET", `${io}/content_publishing_limit`, { fields: "config,quota_usage" }, io);
      } catch (e) {
        out.errore = String(e.message);
      }
      out.ultimo_controllo_token = await env.CODA.get("stato:token", "json");
      return json(out);
    }

    // AUDIO: cerca brani nel catalogo Instagram aperto alle API (solo brani autorizzati a terze parti). Solo lettura.
    if (url.pathname === "/audio" && request.method === "GET") {
      const io = conto(env, url.searchParams.get("ig_user_id"));
      const q = String(url.searchParams.get("q") || "").trim();
      const tipo = url.searchParams.get("tipo") === "original_sound" ? "original_sound" : "music";
      const n = Math.min(30, Math.max(1, Number(url.searchParams.get("n")) || 15));
      try {
        const r = await graph(env, "GET", "v27.0/ig_audio", { audio_type: tipo, user_id: io, q: q || undefined, limit: n }, io);
        const brani = (r.data || []).map((a) => ({ audio_id: a.audio_id, titolo: a.title, artista: a.display_artist, durata_ms: a.duration_in_ms, tipo: a.audio_type, per_ads: a.is_ads_eligible, anteprima: a.on_platform_audio_preview_link, copertina: a.cover_artwork_thumbnail_uri }));
        return json({ cercato: q, tipo, trovati: brani.length, brani });
      } catch (e) {
        return json({ errore: String(e.message) }, 502);
      }
    }

    // INSIGHT: gli ultimi contenuti con i loro numeri veri e le ore in cui i follower sono online. Solo lettura.
    if (url.pathname === "/insight" && request.method === "GET") {
      const io = conto(env, url.searchParams.get("ig_user_id"));
      const out = { ig_user_id: io, media: [], orari: [], follower: null, nota: null };
      try { out.follower = (await graph(env, "GET", io, { fields: "followers_count" }, io)).followers_count ?? null; } catch (e) {}
      const lista = await graph(env, "GET", `${io}/media`, { fields: "id,media_type,media_product_type,timestamp,caption,like_count,comments_count", limit: 30 }, io);
      for (const m of lista.data || []) {
        const tipo = m.media_product_type === "REELS" ? "reel" : m.media_type === "CAROUSEL_ALBUM" ? "carosello" : m.media_type === "VIDEO" ? "reel" : "post";
        const x = { tipo, quando: m.timestamp, testo: String(m.caption || "").slice(0, 80), mi_piace: m.like_count ?? 0, commenti: m.comments_count ?? 0, copertura: null, salvati: null, condivisioni: null, interazioni: (m.like_count ?? 0) + (m.comments_count ?? 0) };
        try {
          const ins = await graph(env, "GET", `${m.id}/insights`, { metric: "reach,saved,shares,total_interactions" }, io);
          for (const v of ins.data || []) { const n = v.values?.[0]?.value ?? v.total_value?.value ?? null; if (v.name === "reach") x.copertura = n; if (v.name === "saved") x.salvati = n; if (v.name === "shares") x.condivisioni = n; if (v.name === "total_interactions" && n != null) x.interazioni = n; }
        } catch (e) { x.errore = String(e.message).slice(0, 80); }
        // i segnali che decidono la distribuzione (Johnny, 2 dic 2026): visualizzazioni, tempo medio di visione dei reel e quanta
        // copertura arriva da chi NON segue. Ognuno in una richiesta a parte: se Instagram ne rifiuta uno, gli altri restano.
        const uno = async (params) => { try { return (await graph(env, "GET", `v27.0/${m.id}/insights`, params, io)).data || []; } catch (e) { return []; } };
        // shortcut: solo sui 7 contenuti più recenti (2 richieste l'uno), per restare sotto le 50 richieste a chiamata del piano gratuito di Cloudflare; con il piano a pagamento si può estendere a tutti
        const recente = out.media.length < 7;
        for (const v of recente ? await uno({ metric: tipo === "reel" ? "views,ig_reels_avg_watch_time" : "views" }) : []) { const n = v.values?.[0]?.value ?? v.total_value?.value ?? null;
          if (v.name === "views") x.visualizzazioni = n; if (v.name === "ig_reels_avg_watch_time" && n != null) x.visione_media_s = Math.round((n / 1000) * 10) / 10; }
        for (const v of recente ? await uno({ metric: "reach", breakdown: "follow_type" }) : []) {
          for (const r of v.total_value?.breakdowns?.[0]?.results || []) { const k = String(r.dimension_values?.[0] || ""); if (/NON_FOLLOWER/i.test(k)) x.da_non_follower = r.value; else if (/FOLLOWER/i.test(k)) x.da_follower = r.value; }
        }
        out.media.push(x);
      }
      try {
        const of = await graph(env, "GET", `${io}/insights`, { metric: "online_followers", period: "lifetime" }, io);
        const somma = {};
        for (const g of of.data?.[0]?.values || []) for (const [h, n] of Object.entries(g.value || {})) somma[h] = (somma[h] || 0) + Number(n || 0);
        // Instagram dà le ore in orario del Pacifico (UTC-8): le porto in ora italiana
        const rif = new Date(), diff = Math.round((new Date(rif.toLocaleString("en-US", { timeZone: "Europe/Rome" })) - new Date(rif.toLocaleString("en-US", { timeZone: "America/Los_Angeles" }))) / 3600e3);
        out.orari = Object.entries(somma).map(([h, n]) => ({ ora: (Number(h) + diff + 24) % 24, n })).filter((x) => x.n > 0);
        if (!out.orari.length) out.nota = "Instagram non ha restituito gli orari dei follower";
      } catch (e) { out.nota = "orari dei follower non disponibili: " + String(e.message).slice(0, 100); }
      return json(out);
    }
    if (url.pathname === "/conti" && request.method === "GET") {
      try {
        return json({ conti: await conti(env) });
      } catch (e) {
        return json({ errore: String(e.message) }, 502);
      }
    }

    if (url.pathname === "/hashtag" && request.method === "GET") {
      // ricerca reel per hashtag con l'API ufficiale (gratis): top media dell'hashtag, solo video
      const tag = String(url.searchParams.get("tag") || "").replace(/^#/, "").trim().toLowerCase();
      if (!tag) return json({ errore: "manca tag" }, 400);
      try {
        const h = await graph(env, "GET", "ig_hashtag_search", { user_id: env.IG_USER_ID, q: tag });
        const hid = h.data && h.data[0] && h.data[0].id;
        if (!hid) return json({ tag, media: [] });
        const out = [];
        for (const tipo of ["top_media", "recent_media"]) {
          const m = await graph(env, "GET", hid + "/" + tipo, { user_id: env.IG_USER_ID, fields: "id,media_type,media_product_type,media_url,permalink,like_count,comments_count,caption,timestamp", limit: 50 });
          for (const x of m.data || []) if (x.media_type === "VIDEO" && !out.some((y) => y.id === x.id)) out.push(x);
          if (out.length >= Number(url.searchParams.get("n") || 15)) break;
        }
        return json({ tag, media: out });
      } catch (e) {
        return json({ errore: String(e.message) }, 502);
      }
    }

    if (url.pathname === "/profilo" && request.method === "GET") {
      // i contenuti pubblici più recenti di un profilo Business/Creator scelto da Johnny come modello (API ufficiale: business_discovery).
      // Solo lettura. Danno like, commenti, visualizzazioni dei reel e l'immagine di copertina; il file video dei reel Meta non lo dà.
      const u = String(url.searchParams.get("u") || "").replace(/^@/, "").trim().toLowerCase();
      if (!/^[a-z0-9._]{1,30}$/.test(u)) return json({ errore: "nome del profilo non valido" }, 400);
      const n = Math.min(30, Math.max(1, Number(url.searchParams.get("n")) || 15));
      try {
        const r = await graph(env, "GET", "v27.0/" + env.IG_USER_ID, { fields: `business_discovery.username(${u}){username,followers_count,media_count,media.limit(${n}){id,media_type,media_product_type,like_count,comments_count,view_count,permalink,timestamp,thumbnail_url,media_url,caption}}` });
        const b = r.business_discovery || {};
        return json({ profilo: b.username || u, follower: b.followers_count || 0, contenuti: b.media_count || 0, media: (b.media && b.media.data) || [] });
      } catch (e) {
        return json({ errore: String(e.message) }, 502);
      }
    }

    if (url.pathname === "/coda" && request.method === "GET") {
      return json(await listaCoda(env));
    }

    if (url.pathname === "/coda" && request.method === "POST") {
      const b = await request.json().catch(() => null);
      const type = (b && b.type) || "reel";
      if (!["reel", "image", "story", "carousel"].includes(type)) return json({ errore: "type: reel | image | story | carousel" }, 400);
      if (type === "carousel") {
        if (!Array.isArray(b.media_urls) || b.media_urls.length < 2 || b.media_urls.length > 10) return json({ errore: "Il carosello vuole media_urls con 2-10 immagini JPEG" }, 400);
      } else if (!b || !b.media_url) return json({ errore: "Serve almeno media_url" }, 400);
      const publish_at = b.publish_at ? new Date(b.publish_at) : new Date();
      if (isNaN(publish_at)) return json({ errore: "publish_at non valido (usa ISO, es. 2026-11-20T18:30:00+01:00)" }, 400);
      if (b.caption && b.caption.length > 2200) return json({ errore: "Didascalia oltre 2200 caratteri" }, 400);
      if (b.ig_user_id && !/^\d{5,25}$/.test(String(b.ig_user_id))) return json({ errore: "ig_user_id non valido" }, 400);
      if (b.audio_id != null && !/^\d{5,25}$/.test(String(b.audio_id))) return json({ errore: "audio_id non valido (cercalo con GET /audio)" }, 400);
      const item = {
        id: crypto.randomUUID(),
        type,
        ig_user_id: b.ig_user_id ? String(b.ig_user_id) : undefined, // vuoto = profilo predefinito
        media_url: type === "carousel" ? b.media_urls[0] : b.media_url,
        media_urls: type === "carousel" ? b.media_urls : undefined,
        cover_url: b.cover_url,
        caption: b.caption || "",
        ai_generated: !!b.ai_generated,
        audio_id: type === "reel" && b.audio_id ? String(b.audio_id) : undefined,
        audio_volume: b.audio_volume,
        video_volume: b.video_volume,
        publish_at: publish_at.toISOString(),
        stato: "programmato",
        creato_at: new Date().toISOString(),
      };
      await salva(env, item);
      return json(item, 201);
    }

    const del = url.pathname.match(/^\/coda\/([\w-]+)$/);
    if (del && request.method === "DELETE") {
      const item = await env.CODA.get(`post:${del[1]}`, "json");
      if (!item) return json({ errore: "Non trovato" }, 404);
      if (item.stato === "pubblicato") return json({ errore: "Già pubblicato: va cancellato da Instagram" }, 409);
      await env.CODA.delete(`post:${del[1]}`);
      return json({ eliminato: del[1] });
    }

    if (url.pathname === "/esegui" && request.method === "POST") {
      return json(await eseguiCoda(env));
    }

    return json({ errore: "Endpoint non trovato" }, 404);
  },

  async scheduled(event, env, ctx) {
    if (event.cron === "0 7 * * *") ctx.waitUntil(controlloToken(env));
    else ctx.waitUntil(eseguiCoda(env));
  },
};
