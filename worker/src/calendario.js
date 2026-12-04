// CALENDARIO "Cosa esce": i contenuti pronti (reel e caroselli) si trascinano su un giorno; si vedono la settimana e la prossima.
import { J, all, one, ora, run } from './db.js';

// lo schema si controlla UNA volta per istanza, non a ogni richiesta (erano decine di query in più per ogni pagina)
let _fattoCalendario;
// un flag, MAI una promessa condivisa: una promessa nata in una richiesta non si chiude nelle altre (Error 1101)
export async function schemaCalendario(env) { if (_fattoCalendario === true) return; await _schemaCalendario(env); _fattoCalendario = true; }
async function _schemaCalendario(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS uscite (id INTEGER PRIMARY KEY AUTOINCREMENT, tipo TEXT NOT NULL, rif INTEGER NOT NULL, n INTEGER DEFAULT 0,
    data TEXT NOT NULL, ora TEXT, creato TEXT, UNIQUE(tipo, rif, n))`).run();
}

export async function apiCalendario(req, env, p, m, json) {
  if (!p.startsWith('/api/calendario')) return null;
  await schemaCalendario(env);
  if (p === '/api/calendario' && m === 'GET') {
    const U = await all(env, 'SELECT * FROM uscite');
    const fissata = (tipo, rif, n = 0) => U.find((u) => u.tipo === tipo && u.rif === rif && (u.n || 0) === n) || null;
    const voci = [];
    // reel
    const R = await all(env, "SELECT id, prompt, stato, fase, approvato, aggiornato, data_proposta, json_extract(scheda, '$.titolo_lavoro') AS titolo, json_extract(montaggio, '$.copertina') AS copertina, json_extract(montaggio, '$.stato') AS mstato FROM lavori ORDER BY id DESC LIMIT 80");
    for (const l of R) {
      const pronto = l.stato === 'pronto';
      const u = fissata('reel', l.id);
      const titoloPrompt = (String(l.prompt || '').match(/\nTitolo: ([^\n]*?)\. Gancio:/) || [])[1];
      voci.push({ tipo: 'reel', rif: l.id, n: 0, titolo: l.titolo || titoloPrompt || String(l.prompt || '').slice(0, 60), link: '#/lavoro/' + l.id,
        img: l.copertina ? `/api/lavori/${l.id}/copertina.jpg` : null, stato: pronto ? (l.approvato ? 'approvato' : 'da_approvare') : l.stato === 'errore' ? 'errore' : l.stato === 'pausa' ? 'pausa' : 'in_lavorazione',
        fase: l.fase, data: u?.data || (l.data_proposta ? String(l.data_proposta).slice(0, 10) : null), ora: u?.ora || (l.data_proposta ? String(l.data_proposta).slice(11, 16) || null : null), previsto: !u && !!l.data_proposta });
    }
    // caroselli e post (uno per contenuto)
    const P = await all(env, "SELECT id, cliente, stato, fase, contenuti, slide_file FROM post_lavori ORDER BY id DESC LIMIT 40").catch(__att(() => []));
    for (const q of P) {
      const Ct = J(q.contenuti, {}), file = J(q.slide_file, {}) || {};
      const post = (Ct.post || []).filter((x) => x.stato !== 'scartato');
      if (!post.length) { voci.push({ tipo: 'post', rif: q.id, n: 0, titolo: (q.cliente || 'Caroselli') + ' · in lavorazione', link: '#/post/' + q.id, img: null, stato: 'in_lavorazione', data: null }); continue; }
      for (const x of post) {
        const u = fissata('post', q.id, x.n);
        const pronta = file[`post-${q.id}/${x.n}-1.png`];
        const quando = u?.data ? null : (x.ig_quando || x.data_proposta || null);
        const dataV = u?.data || (quando ? String(quando).slice(0, 10) : null), oraV = u?.ora || (quando && String(quando).length > 10 ? String(quando).slice(11, 16) : null);
        const statoV = x.ig_id ? 'programmato' : pronta ? (q.stato === 'da_vedere' ? 'da_approvare' : 'approvato') : q.stato === 'da_approvare' ? 'da_approvare' : 'in_lavorazione';
        voci.push({ tipo: 'post', formato: x.tipo === 'post' ? 'post' : 'carosello', rif: q.id, n: x.n, titolo: x.titolo || (x.tipo === 'post' ? 'Post' : 'Carosello'), cliente: q.cliente, link: '#/post/' + q.id, img: pronta ? `/api/post/${q.id}/slide/${x.n}-1.png` : null,
          stato: statoV, data: dataV, ora: oraV, previsto: !u && !x.ig_id && !!x.data_proposta });
        // le storie del contenuto escono lo stesso giorno: si vedono nel calendario come voce a parte
        const nSt = (x.ig_storie || []).length || (Array.isArray(x.storie) ? x.storie.length : 0);
        if (nSt && dataV) voci.push({ tipo: 'storie', rif: q.id, n: x.n, titolo: `${nSt} storie · ${x.titolo || ''}`.slice(0, 70), cliente: q.cliente, link: '#/post/' + q.id, img: null, stato: x.ig_storie?.length ? 'programmato' : statoV, data: dataV, ora: null, fisso: true });
      }
    }
    // contenuti del calendario dell'agenzia (post scritti dagli agenti con una data)
    const C = await all(env, "SELECT c.id, c.titolo, c.tipo, c.data, c.ora, c.stato, k.nome AS cliente FROM contenuti c LEFT JOIN clienti k ON k.id=c.cliente_id WHERE c.stato != 'scartato' AND c.data IS NOT NULL ORDER BY c.data DESC LIMIT 80").catch(__att(() => []));
    for (const c of C) voci.push({ tipo: 'contenuto', rif: c.id, n: 0, titolo: c.titolo || c.tipo, cliente: c.cliente, link: '#/approvazioni', img: null, stato: c.stato, data: c.data, ora: c.ora, fisso: true });
    return json({ oggi: ora().slice(0, 10), voci });
  }
  if (p === '/api/calendario' && m === 'POST') { // {tipo, rif, n, data|null, ora}
    const d = await req.json().catch(__att(() => ({})));
    if (!['reel', 'post'].includes(d.tipo) || !Number(d.rif)) return json({ errore: 'contenuto non valido' }, 400);
    if (!d.data) { await run(env, 'DELETE FROM uscite WHERE tipo=? AND rif=? AND n=?', d.tipo, Number(d.rif), Number(d.n) || 0); return json({ ok: true }); }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.data)) return json({ errore: 'data non valida' }, 400);
    await run(env, `INSERT INTO uscite (tipo, rif, n, data, ora, creato) VALUES (?,?,?,?,?,?) ON CONFLICT(tipo, rif, n) DO UPDATE SET data=excluded.data, ora=excluded.ora`,
      d.tipo, Number(d.rif), Number(d.n) || 0, d.data, /^\d{2}:\d{2}$/.test(d.ora || '') ? d.ora : null, ora());
    return json({ ok: true });
  }
  return null;
}
