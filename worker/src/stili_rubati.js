// STILI DI MONTAGGIO "RUBATI" AI MIGLIORI SHORTS DI YOUTUBE, SETTORE PER SETTORE.
// Il motore non inventa lo stile: per ogni settore cerca gli Shorts più visti (API ufficiale di YouTube, gratis), li fa
// guardare a Gemini (gratis) e ne ricava la ricetta di montaggio (ritmo, durata dei pezzi, gancio, struttura, transizioni,
// movimenti, colore, testi, musica, finale). La libreria si riempie da sola (un settore ogni ora) e cresce con ogni reel:
// gli Shorts guardati per un lavoro si aggiungono alla ricetta del suo settore. Il regista la applica a ogni montaggio.
import { one, run, J, ora, log, configurazione } from './db.js';
import * as S from './servizi.js';

export const SETTORI_STILE = [
  { k: 'fotografia', n: 'Fotografia, shooting e videomaker', re: /fotograf|shooting|servizio fotografico|video ?maker|videograf/i, q: ['photoshoot behind the scenes shorts', 'family photoshoot reel'] },
  { k: 'matrimoni', n: 'Matrimoni e cerimonie', re: /matrimon|sposi|wedding|cerimoni|battesim|comunion/i, q: ['wedding highlight reel shorts', 'wedding videographer shorts'] },
  { k: 'natale', n: 'Natale e feste', re: /natal|christmas|xmas|feste|capodanno|vigilia/i, q: ['christmas cinematic reel shorts', 'christmas family moments shorts'] },
  { k: 'ristorazione', n: 'Ristoranti e trattorie', re: /ristorant|trattoria|osteria|chef|cucina/i, q: ['restaurant reel cinematic shorts', 'chef plating asmr shorts'] },
  { k: 'pizzeria', n: 'Pizzerie', re: /pizz/i, q: ['pizza making reel shorts', 'neapolitan pizza asmr shorts'] },
  { k: 'bar', n: 'Bar, caffetterie e cocktail', re: /\bbar\b|caff|cocktail|aperitiv|barista/i, q: ['coffee shop cinematic reel shorts', 'cocktail making asmr shorts'] },
  { k: 'forno', n: 'Forni, pasticcerie e panifici', re: /forno|panific|pasticc|dolci|panetton|bakery|pane\b/i, q: ['bakery asmr shorts', 'pastry making satisfying shorts'] },
  { k: 'food', n: 'Prodotti alimentari e gastronomia', re: /gastronom|salum|formagg|olio|conserv|prodotti tipici|food/i, q: ['food product commercial shorts', 'artisan food asmr shorts'] },
  { k: 'vino', n: 'Cantine, vino e agricoltura', re: /vino|cantin|vigna|agricol|frantoio|azienda agricola/i, q: ['winery cinematic shorts', 'farm to table reel shorts'] },
  { k: 'ospitalita', n: 'Hotel, B&B e case vacanza', re: /b&b|bnb|hotel|albergo|casa vacanz|ospitalit|agriturismo|resort|villetta/i, q: ['boutique hotel reel shorts', 'airbnb tour cinematic shorts'] },
  { k: 'viaggi', n: 'Turismo, viaggi e territorio', re: /turism|viagg|territorio|borgo|escursion|tour\b|mare|spiaggia/i, q: ['travel cinematic reel shorts', 'italy travel shorts'] },
  { k: 'immobiliare', n: 'Immobiliare', re: /immobil|agenzia casa|vendita casa|affitt|appartament|villa in vendita/i, q: ['real estate reel shorts', 'house tour cinematic shorts'] },
  { k: 'edilizia', n: 'Edilizia, ristrutturazioni e impianti', re: /edil|costruzion|ristruttur|cantiere|impiant|idraulic|elettric|serrament/i, q: ['renovation before after shorts', 'construction timelapse shorts'] },
  { k: 'arredamento', n: 'Arredamento e interior design', re: /arred|interior|mobili|design d.interni|cucine su misura/i, q: ['interior design reel shorts', 'home makeover shorts'] },
  { k: 'auto', n: 'Auto, moto e officine', re: /\bauto\b|moto\b|officin|carrozz|concessionar|detailing/i, q: ['car detailing satisfying shorts', 'car cinematic reel shorts'] },
  { k: 'moda', n: 'Moda e abbigliamento', re: /moda|abbigliam|boutique|outfit|vestit|fashion/i, q: ['fashion brand reel shorts', 'outfit transition shorts'] },
  { k: 'gioielli', n: 'Gioielli e accessori', re: /gioiell|orolog|accessori|oreficer/i, q: ['jewelry commercial shorts', 'jewelry product reel shorts'] },
  { k: 'beauty', n: 'Estetica e beauty', re: /estetic|beauty|unghie|nail|make ?up|trucco|skincare|spa\b/i, q: ['beauty salon reel shorts', 'nail art satisfying shorts'] },
  { k: 'capelli', n: 'Parrucchieri e barbieri', re: /parrucch|barbier|barber|capelli|hair/i, q: ['barber transformation shorts', 'hair salon transformation shorts'] },
  { k: 'fitness', n: 'Palestre, fitness e sport', re: /palestra|fitness|personal trainer|allenament|crossfit|yoga|pilates|sport/i, q: ['gym promo reel shorts', 'fitness transformation shorts'] },
  { k: 'salute', n: 'Salute, studi medici e dentisti', re: /medic|dentist|studio dentist|fisioterap|clinica|salute|farmaci/i, q: ['dental clinic reel shorts', 'physiotherapy clinic shorts'] },
  { k: 'professionisti', n: 'Professionisti e consulenza', re: /avvocat|commercialist|consulen|notai|architett|ingegner|professionist/i, q: ['consultant talking head reel shorts', 'architect project reel shorts'] },
  { k: 'aziende', n: 'Aziende, industria e B2B', re: /aziend|industri|b2b|produzione|fabbrica|srl\b|spa\b/i, q: ['corporate brand video shorts', 'factory process satisfying shorts'] },
  { k: 'tecnologia', n: 'Tecnologia, software e AI', re: /tecnolog|software|app\b|\bai\b|intelligenza artificiale|digital|informatic/i, q: ['tech product reel shorts', 'ai tools explained shorts'] },
  { k: 'negozi', n: 'Negozi e commercio locale', re: /negozio|shop|commerc|bottega|emporio|ferramenta|cartoleria/i, q: ['small business reel shorts', 'shop owner day in the life shorts'] },
  { k: 'ecommerce', n: 'E-commerce e prodotti', re: /e-?commerce|prodott|unboxing|spedizion/i, q: ['product commercial shorts', 'unboxing asmr shorts'] },
  { k: 'artigiani', n: 'Artigiani e lavorazioni', re: /artigian|laborator|falegnam|ceramic|sartor|lavorazione|fatto a mano/i, q: ['craftsman process shorts', 'handmade satisfying shorts'] },
  { k: 'eventi', n: 'Eventi, locali e discoteche', re: /evento|eventi|discotec|locale notturno|festa|concert|serata|dj\b/i, q: ['event aftermovie shorts', 'party recap reel shorts'] },
  { k: 'musica', n: 'Musica e artisti', re: /musica|cantant|band|artista|rapper|music/i, q: ['music artist promo shorts', 'singer reel shorts'] },
  { k: 'formazione', n: 'Formazione, scuole e corsi', re: /formazion|scuola|corso|corsi|accademia|lezion|insegn/i, q: ['course promo reel shorts', 'educational reel shorts'] },
  { k: 'animali', n: 'Animali e pet', re: /animal|cane|gatto|pet\b|veterinar|toelettatur/i, q: ['dog grooming satisfying shorts', 'pet shop reel shorts'] },
  { k: 'creator', n: 'Creator e personal brand', re: /profilo instagram|personal brand|creator|influencer|johnny/i, q: ['personal brand talking head shorts', 'creator edit captions shorts'] },
];

export function chiaveSettore(...testi) {
  const t = testi.filter(Boolean).join(' ');
  return (SETTORI_STILE.find((s) => s.re.test(t)) || null)?.k || null;
}

const GUARDA = `Sei un montatore video senior. Guarda questo Short come se dovessi rifarne il montaggio identico con altre clip.
Misura e descrivi SOLO quello che vedi e senti. Rispondi SOLO JSON:
{"durata_sec": n, "numero_tagli": n, "durata_media_inquadratura_sec": n,
 "gancio": "cosa succede nei primi 2 secondi e come trattiene",
 "struttura": ["fasi in ordine con i secondi, es. 0-2 gancio: ...", "..."],
 "transizioni": ["tipi usati: taglio netto, dissolvenza, whip, zoom, flash, match cut..."],
 "movimenti": ["movimenti di camera e zoom: dolly, slider, punch-in, mano, fermo..."],
 "velocita": "rallenty, accelerazioni, speed ramp: dove e quanto",
 "colore": "look e color grading",
 "testi": {"ci_sono": true, "stile": "font, colori, animazione", "posizione": "...", "parole_per_testo": n, "quanti": n},
 "sottotitoli": "sì/no e come",
 "musica": {"genere": "...", "bpm": n, "tagli_sul_beat": true},
 "finale": "come chiude e la chiamata all'azione",
 "perche_funziona": "2 frasi"}`;

const SINTESI = `Sei il capo montatore di un'agenzia. Da queste analisi di Shorts di successo dello stesso settore ricava la RICETTA DI MONTAGGIO comune, da copiare nel linguaggio (non nei contenuti). Solo quello che hanno in comune o che fa funzionare i migliori; niente invenzioni.
Rispondi SOLO JSON: {"ritmo": "1 frase", "durata_totale_sec": [min, max], "durata_pezzi_sec": [min, max], "gancio": "come aprono", "struttura": ["fasi tipiche in ordine"], "transizioni": ["le più usate"], "movimenti": ["..."], "velocita": "...", "look": "colore", "testi": "stile, posizione, quante parole, quanti", "sottotitoli": "...", "musica": "genere, bpm, tagli sul beat", "finale": "come chiudono e CTA", "da_evitare": ["..."]}`;

const chiaveDb = (k) => 'STILE_RUBATO:' + k;
export async function stileRubato(env, k) {
  if (!k) return null;
  return J((await one(env, 'SELECT valore FROM impostazioni WHERE chiave=?', chiaveDb(k)).catch(__att(() => null)))?.valore, null);
}

async function salva(env, cfg, k, analisi, fonti) {
  const prima = await stileRubato(env, k);
  const tutte = [...analisi, ...((prima?.analisi) || [])].slice(0, 8);
  if (!tutte.length) return null;
  const ricetta = await S.geminiVisione(cfg, SINTESI, `SETTORE: ${(SETTORI_STILE.find((s) => s.k === k) || {}).n || k}\nANALISI:\n${JSON.stringify(tutte).slice(0, 30000)}`, []).catch(__att(() => null))
    || await S.claude({ ...cfg, CLAUDE_MODEL: cfg.CLAUDE_MODEL_LIGHT || cfg.CLAUDE_MODEL }, SINTESI, `SETTORE: ${k}\nANALISI:\n${JSON.stringify(tutte).slice(0, 20000)}`, { maxTokens: 2500 }).catch(__att(() => null));
  if (!ricetta || typeof ricetta !== 'object') return null;
  delete ricetta._uso;
  const voce = { k, nome: (SETTORI_STILE.find((s) => s.k === k) || {}).n || k, quando: ora(), fonti: [...new Set([...fonti, ...((prima?.fonti) || [])])].slice(0, 12), analisi: tutte, ricetta };
  await run(env, 'INSERT INTO impostazioni (chiave, valore) VALUES (?, ?) ON CONFLICT(chiave) DO UPDATE SET valore=excluded.valore', chiaveDb(k), JSON.stringify(voce));
  return voce;
}

// Shorts di un lavoro già guardati: entrano nella ricetta del settore
export async function aggiungiAnalisi(env, cfg, k, rif) {
  if (!k) return;
  const ok = (rif || []).filter((r) => r.stato === 'fatto' && r.analisi && r.video?.url);
  if (!ok.length) return;
  const v = await salva(env, cfg, k, ok.map((r) => ({ ...r.analisi, _views: r.video.views })), ok.map((r) => r.video.url)).catch(__att(() => null));
  if (v) await log(env, null, 'occhi', `📚 stile di montaggio del settore "${v.nome}" aggiornato con ${ok.length} Shorts appena guardati`);
}

// RIEMPIMENTO AUTOMATICO: un settore ogni ora (prima quelli mai studiati, poi quelli più vecchi di 45 giorni)
export async function riempiStili(env) {
  const cfg = await configurazione(env);
  if (!cfg.YOUTUBE_API_KEY || !cfg.GEMINI_API_KEY || cfg._salvate?.STILI_RUBATI === 'no') return;
  if (cfg.SOLO_MIO !== 'no' && cfg._salvate?.STILI_RUBATI !== 'si') return; // solo il profilo di Johnny: niente libreria di stili per i settori dei clienti
  const ultimo = (await one(env, "SELECT valore FROM impostazioni WHERE chiave='STILI_RUBATI_ULTIMO'").catch(__att(() => null)))?.valore;
  if (ultimo && Date.now() - new Date(ultimo).getTime() < 3600e3) return; // un settore ogni ora: in un giorno e mezzo la libreria è completa
  await run(env, "INSERT INTO impostazioni (chiave, valore) VALUES ('STILI_RUBATI_ULTIMO', ?) ON CONFLICT(chiave) DO UPDATE SET valore=excluded.valore", ora());
  let scelto = null;
  for (const s of SETTORI_STILE) { const v = await stileRubato(env, s.k); if (!v) { scelto = s; break; } if (!scelto || new Date(v.quando) < new Date(scelto._q || 9e15)) scelto = { ...s, _q: v.quando }; }
  if (!scelto || (scelto._q && Date.now() - new Date(scelto._q).getTime() < 45 * 86400e3)) return;
  const video = ((await S.youtube(cfg, scelto.q, 10).catch(__att(() => ({ video: [] })))).video || []).filter((v) => v.durata && v.durata <= 90).sort((a, b) => S.punteggio(b) - S.punteggio(a)).slice(0, 3);
  const analisi = [], fonti = [];
  for (const v of video) { try { const a = await S.guardaYoutube(cfg, v.url, GUARDA); if (a && typeof a === 'object') { analisi.push({ ...a, _views: v.views }); fonti.push(v.url); } } catch (_) { if (/ATTESA_CERVELLO/.test(String(_?.message || _))) throw _;} }
  const voce = analisi.length ? await salva(env, cfg, scelto.k, analisi, fonti) : null;
  await log(env, null, 'occhi', voce ? `📚 stile di montaggio "${voce.nome}" preso da ${analisi.length} Shorts tra i più visti (${video.map((v) => Math.round(v.views / 1000) + 'k').join(', ')} views)` : `📚 stile "${scelto.n}": nessuno Short leggibile, riprovo più avanti`, voce ? 'info' : 'warn');
}

// testo per il regista: la ricetta del settore del lavoro
export async function testoStileRubato(env, ...testi) {
  const k = chiaveSettore(...testi);
  const v = await stileRubato(env, k);
  if (!v?.ricetta) return '';
  return `\n\nSTILE DI MONTAGGIO DEL SETTORE "${v.nome}", PRESO DAI MIGLIORI SHORTS DI YOUTUBE (${v.fonti.length} video veri, aggiornato ${String(v.quando).slice(0, 10)}): copia questo linguaggio di montaggio (ritmo, durata dei pezzi, gancio, struttura, transizioni, movimenti, colore, testi, musica, finale) sulle clip di questo reel. Non inventare uno stile diverso.\n${JSON.stringify(v.ricetta)}`;
}
