// CHIARA · INSIGHT E CALENDARIO
// Chiara legge i numeri veri del profilo Instagram (una volta a settimana) e decide QUANDO deve uscire ogni contenuto approvato.
// Non pubblica da sola: scrive la data proposta su ogni contenuto; in "Pronti" Johnny conferma con un clic (o cambia la data).
import { all, one, run, J, ora, configurazione, log } from './db.js';
import { instagram } from './avatar.js';
import { clientePerNome } from './chiara.js';

// ora italiana (con l'ora legale giusta) → istante UTC
export function romaISO(y, m, d, hh, mm) {
  const t = Date.UTC(y, m - 1, d, hh, mm);
  const loc = new Date(new Date(t).toLocaleString('en-US', { timeZone: 'Europe/Rome' }));
  const utc = new Date(new Date(t).toLocaleString('en-US', { timeZone: 'UTC' }));
  return new Date(t - (loc - utc)).toISOString();
}
const oggiRoma = () => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number); return { y: p[0], m: p[1], d: p[2] }; };

// orari di base (quando gli insight non danno gli orari dei follower): mattina e sera per i post, tardo pomeriggio per i caroselli, pranzo per i reel
const BASE = { post: ['08:00', '20:30'], carosello: ['18:30'], reel: ['12:30'] };

// gli orari di uscita del cliente: dagli insight se ci sono (le ore con più follower online), altrimenti quelli di base
export function orariCliente(insight) {
  const ore = (insight?.orari || []).filter((x) => Number.isFinite(x.ora)).sort((a, b) => b.n - a.n).map((x) => x.ora);
  if (ore.length < 4) return BASE;
  const hh = (o) => String(o).padStart(2, '0') + ':00';
  const mattina = ore.find((o) => o >= 6 && o <= 10), pranzo = ore.find((o) => o >= 11 && o <= 14), pome = ore.find((o) => o >= 17 && o <= 19), sera = ore.find((o) => o >= 20 && o <= 22);
  return { post: [hh(mattina ?? 8), hh(sera ?? 20)], carosello: [hh(pome ?? 18)], reel: [hh(pranzo ?? ore[0])] };
}

// tutto ciò che per questo cliente ha già una data (proposta o programmata): "tipo|istante"
async function occupati(env, C) {
  const out = new Set();
  const P = await all(env, 'SELECT contenuti FROM post_lavori WHERE cliente_id=? ORDER BY id DESC LIMIT 60', C.id).catch(__att(() => []));
  for (const r of P) for (const x of (J(r.contenuti, {}).post || [])) { const q = x.ig_quando || x.data_proposta; if (q && !isNaN(new Date(q))) out.add((x.tipo === 'post' ? 'post' : 'carosello') + '|' + new Date(q).toISOString().slice(0, 16)); }
  const cfg = await configurazione(env), suo = String(C.id) === String(cfg.IG_CLIENTE_ID);
  const L = await all(env, "SELECT data_proposta, pubblicazione, stile, prompt FROM lavori WHERE data_proposta IS NOT NULL OR pubblicazione IS NOT NULL ORDER BY id DESC LIMIT 200").catch(__att(() => []));
  for (const l of L) {
    const mio = !!J(l.stile, null)?.avatar;
    if (suo ? !mio : !String(l.prompt || '').startsWith('Cliente: ' + C.nome)) continue;
    const q = J(l.pubblicazione, null)?.ig_quando || l.data_proposta; if (q && !isNaN(new Date(q))) out.add('reel|' + new Date(q).toISOString().slice(0, 16));
  }
  return out;
}

// il primo posto libero per questo tipo di contenuto, da domani: 2 post al giorno, 1 carosello e 1 reel al giorno dal lunedì al venerdì (5 a settimana)
export async function prossimoSlot(env, C, tipo, giorni = null) {
  if (!C) return null;
  const t = tipo === 'post' ? 'post' : tipo === 'reel' ? 'reel' : 'carosello';
  const orari = orariCliente(J(C.insight, null))[t], occ = await occupati(env, C), o = oggiRoma();
  // Johnny ha chiesto giorni precisi (calendario del lavoro): si esce in quei giorni, all'ora migliore libera. Finiti quelli, si torna alla regola normale
  if (giorni?.length) {
    const ore = [...orari, ...['12:30', '15:00', '17:30', '19:00', '22:00'].filter((x) => !orari.includes(x))];
    for (const g of [...new Set(giorni)]) {
      const [y, m, d] = String(g).split('-').map(Number); if (!y || !m || !d) continue;
      // in quel giorno escono tanti contenuti quante volte il giorno compare nel calendario: non di più
      const slot = ore.map((hm) => { const [hh, mm] = hm.split(':').map(Number); return romaISO(y, m, d, hh, mm); });
      if (slot.filter((iso) => occ.has(t + '|' + iso.slice(0, 16))).length >= giorni.filter((x) => x === g).length) continue;
      const libero = slot.find((iso) => new Date(iso).getTime() > Date.now() + 20 * 60e3 && !occ.has(t + '|' + iso.slice(0, 16)));
      if (libero) return libero;
    }
  }
  for (let g = 1; g <= 90; g++) {
    const d = new Date(Date.UTC(o.y, o.m - 1, o.d + g)), giorno = d.getUTCDay();
    if (t !== 'post' && (giorno === 0 || giorno === 6)) continue;
    for (const hm of orari) { const [hh, mm] = hm.split(':').map(Number); const iso = romaISO(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), hh, mm); if (!occ.has(t + '|' + iso.slice(0, 16))) return iso; }
  }
  return null;
}

// il cliente di un reel: il profilo di Johnny per i reel con avatar, altrimenti quello scritto nella richiesta
export async function clienteDelReel(env, L) {
  const cfg = await configurazione(env);
  if (J(L.stile, null)?.avatar) return one(env, 'SELECT * FROM clienti WHERE id=?', cfg.IG_CLIENTE_ID).catch(__att(() => null));
  const nome = (/^Cliente: ([^.·\n]+)/.exec(L.prompt || '') || [])[1];
  return nome ? clientePerNome(env, nome.trim()).catch(__att(() => null)) : null;
}

// lettura settimanale degli insight per ogni cliente con Instagram collegato (e per il profilo di Johnny)
export async function aggiornaInsight(env, forza = false) {
  const cfg = await configurazione(env);
  const ultimo = (await one(env, "SELECT valore FROM impostazioni WHERE chiave='INSIGHT_LETTI'").catch(__att(() => null)))?.valore;
  if (!forza && ultimo && Date.now() - new Date(ultimo).getTime() < 7 * 86400e3) return;
  await run(env, "INSERT INTO impostazioni (chiave, valore) VALUES ('INSIGHT_LETTI', ?) ON CONFLICT(chiave) DO UPDATE SET valore=excluded.valore", ora());
  const clienti = await all(env, 'SELECT id, nome, ig_user_id FROM clienti WHERE ig_user_id IS NOT NULL OR id=?', cfg.IG_CLIENTE_ID).catch(__att(() => []));
  for (const C of clienti) {
    try {
      const suo = String(C.id) === String(cfg.IG_CLIENTE_ID);
      const d = await instagram(env, 'GET', '/insight' + (suo ? '' : '?ig_user_id=' + C.ig_user_id));
      const M = d.media || [], per = {};
      for (const x of M) { const k = x.tipo; (per[k] ||= { n: 0, copertura: 0, interazioni: 0, salvati: 0, invii: 0, viste: 0, nv: 0, visione: 0, nt: 0, nonf: 0, conf: 0 }); per[k].n++; per[k].copertura += x.copertura || 0; per[k].interazioni += x.interazioni || 0; per[k].salvati += x.salvati || 0;
        per[k].invii += x.condivisioni || 0; if (x.visualizzazioni != null) { per[k].viste += x.visualizzazioni; per[k].nv++; } if (x.visione_media_s) { per[k].visione += x.visione_media_s; per[k].nt++; }
        if (x.da_non_follower != null || x.da_follower != null) { per[k].nonf += x.da_non_follower || 0; per[k].conf += x.da_follower || 0; } }
      const d1 = (n) => Math.round(n * 10) / 10;
      // i segnali che contano per la distribuzione: invii, visualizzazioni, tempo di visione, quota di copertura da chi non segue
      const formati = Object.fromEntries(Object.entries(per).map(([k, v]) => [k, { n: v.n, copertura_media: Math.round(v.copertura / v.n), interazioni_medie: Math.round(v.interazioni / v.n), salvati_medi: d1(v.salvati / v.n), invii_medi: d1(v.invii / v.n),
        invii_ogni_1000_raggiunti: v.copertura ? d1((v.invii / v.copertura) * 1000) : null, visualizzazioni_medie: v.nv ? Math.round(v.viste / v.nv) : null, visione_media_secondi: v.nt ? d1(v.visione / v.nt) : null,
        quota_non_follower: v.nonf + v.conf ? Math.round((v.nonf / (v.nonf + v.conf)) * 100) : null }]));
      const migliori = [...M].sort((a, b) => (b.copertura || 0) - (a.copertura || 0)).slice(0, 5).map((x) => ({ tipo: x.tipo, quando: x.quando, copertura: x.copertura, interazioni: x.interazioni, invii: x.condivisioni ?? null, salvati: x.salvati ?? null, visualizzazioni: x.visualizzazioni ?? null, visione_media_s: x.visione_media_s ?? null, testo: x.testo }));
      const insight = { quando: ora(), follower: d.follower || null, orari: d.orari || [], formati, migliori, nota: d.nota || null };
      await run(env, 'UPDATE clienti SET insight=? WHERE id=?', JSON.stringify(insight), C.id);
      const O = orariCliente(insight), top = Object.entries(formati).sort((a, b) => b[1].copertura_media - a[1].copertura_media)[0];
      await log(env, null, 'smm', `📊 Chiara ha letto gli insight di ${C.nome}: ${M.length} contenuti${top ? `, rende di più il formato ${top[0]} (copertura media ${top[1].copertura_media})` : ''}; orari di uscita: post ${O.post.join(' e ')}, caroselli ${O.carosello[0]}, reel ${O.reel[0]}${(d.orari || []).length ? '' : ' (orari di base: Instagram non ha dato quelli dei follower)'}`);
    } catch (e) { if (/ATTESA_CERVELLO/.test(String(e?.message || e))) throw e; await log(env, null, 'smm', `⚠️ Chiara non è riuscita a leggere gli insight di ${C.nome}: ${String(e.message || e).slice(0, 160)}`, 'warn'); }
  }
}
