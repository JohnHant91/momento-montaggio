// CATALOGO DEL MONTATORE (Johnny, 4 dic 2026): icone, motion graphics ed elementi grafici per tipologia di video.
// Li genera motore/crea_catalogo.py nel repo; qui il worker li copia nell'Archivio, cartella "Catalogo montatore",
// così si vedono nell'app e il montatore (e il Regista) sanno cosa c'è. Si aggiorna da solo quando il catalogo cambia:
// controllo ogni ora, copia a blocchi di 40 file per giro.
import { one, run } from './db.js';
import { creaCartella, registraFile, schemaArchivio } from './archivio.js';

const RAW = 'https://raw.githubusercontent.com/JohnHant91/momento-montaggio/main/motore/catalogo/';
export const CARTELLA_CATALOGO = 'Catalogo montatore';
const NOMI = { drone: 'Droni', foto: 'Fotografia', video: 'Video e montaggio', attrezzatura: 'Attrezzatura e acquisti', discorso: 'Discorso e social' };

// percorso nel repo -> percorso leggibile nell'Archivio
function destinazione(rel) {
  let m;
  if (/^icone\/[^/]+\/_tavola\.jpg$/.test(rel)) { const k = rel.split('/')[1]; return `${NOMI[k] || k}/Tutte le icone.jpg`; }
  if ((m = rel.match(/^icone\/([^/]+)\/(.+)_(cinetico|classico)\.jpg$/))) return `${NOMI[m[1]] || m[1]}/Icone stile ${m[3]}/${m[2]}.jpg`;
  if ((m = rel.match(/^cornici\/(.+)\.jpg$/))) return `${NOMI[m[1]] || m[1]}/Cornice delle riprese.jpg`;
  if ((m = rel.match(/^motion\/cornice_(.+)\.mp4$/))) return `${NOMI[m[1]] || m[1]}/Cornice delle riprese (animata).mp4`;
  if ((m = rel.match(/^motion\/(.+)$/))) return `Motion graphics/${m[1]}`;
  if ((m = rel.match(/^grafiche\/(.+)$/))) return `Elementi grafici/${m[1]}`;
  if ((m = rel.match(/^illustrazioni\/(.+)$/))) return `Illustrazioni stile cinetico/${m[1]}`;
  return rel;
}

function fileDelCatalogo(cat) {
  const out = new Set(['catalogo.json']);
  const giro = (x) => { if (typeof x === 'string') { if (/\.(jpg|mp4)$/.test(x)) out.add(x); } else if (x && typeof x === 'object') Object.values(x).forEach(giro); };
  giro(cat);
  return [...out];
}

export async function sincronizzaCatalogo(env, forza = false) {
  if (!env.ARCHIVIO) return;
  await schemaArchivio(env);
  const st = JSON.parse((await one(env, "SELECT valore FROM impostazioni WHERE chiave='CATALOGO_STATO'").catch(() => null))?.valore || '{}');
  if (!forza && st.fatto && Date.now() - (st.visto || 0) < 3600e3) return;
  const r = await fetch(RAW + 'catalogo.json', { cf: { cacheTtl: 60 } });
  if (!r.ok) return;
  const testo = await r.text();
  const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(testo)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (st.hash === hash && st.fatto) { st.visto = Date.now(); await salva(env, st); return; }
  const elenco = fileDelCatalogo(JSON.parse(testo));
  const da = st.hash === hash ? (st.da || 0) : 0;
  for (const rel of elenco.slice(da, da + 40)) {
    const dest = rel === 'catalogo.json' ? `${CARTELLA_CATALOGO}/catalogo.json` : `${CARTELLA_CATALOGO}/${destinazione(rel)}`;
    const b = rel === 'catalogo.json' ? testo : await fetch(RAW + rel).then((x) => (x.ok ? x.arrayBuffer() : null)).catch(() => null);
    if (!b) continue;
    await creaCartella(env, dest.split('/').slice(0, -1).join('/'));
    const mime = rel.endsWith('.mp4') ? 'video/mp4' : rel.endsWith('.json') ? 'application/json' : 'image/jpeg';
    const o = await env.ARCHIVIO.put(dest, b, { httpMetadata: { contentType: mime } });
    await registraFile(env, dest, o, mime);
  }
  const nuovo = { hash, da: da + 40, fatto: da + 40 >= elenco.length, visto: Date.now(), file: elenco.length };
  await salva(env, nuovo);
}

const salva = (env, st) => run(env, 'INSERT OR REPLACE INTO impostazioni (chiave, valore) VALUES (?, ?)', 'CATALOGO_STATO', JSON.stringify(st));

// riassunto per il Regista: quali icone e grafiche esistono per la tipologia del reel
export async function riassuntoCatalogo() {
  try {
    const cat = await fetch(RAW + 'catalogo.json', { cf: { cacheTtl: 600 } }).then((r) => r.json());
    return Object.entries(cat.tipologie || {}).map(([k, v]) => `${v.nome}: icone per ${v.icone.map((i) => i.parole[0]).join(', ')}${v.cornice ? '; cornice: ' + v.cornice.uso : ''}`).join('\n');
  } catch { return ''; }
}
