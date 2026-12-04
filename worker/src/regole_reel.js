// REGOLE DEI REEL (Johnny, 4 dic 2026): "quando chiedo qualcosa, es. 'gancio a tutti i reel', devi scrivere un prompt generale
// come regola fissa". Una richiesta di Johnny sui reel in generale diventa:
//  1) una REGOLA FISSA aggiunta al prompt che l'agenzia manda a HeyGen per ogni reel nuovo;
//  2) un PROMPT DI MODIFICA mandato a HeyGen per i reel già fatti e non ancora programmati (si aggiornano da soli).
import { J, log, one, ora, run, all } from './db.js';
import * as S from './servizi.js';

export const CHIAVE_REGOLE = 'REGOLE_REEL';
// è una regola sui reel in generale, non una richiesta di nuovi contenuti
export const eRegolaReel = (t) => /\b(reel|video)\b/i.test(t) && /(tutti i (miei )?(reel|video)|a ogni (reel|video)|ogni (reel|video)|in tutti i|regola( fissa)?|d.ora in poi|da (ora|adesso|oggi) in poi|sempre)/i.test(t) && !/\b(fammi|crea|prepara|voglio)\s+\d+\s+reel/i.test(t);

export async function regoleReel(env) {
  return J((await one(env, `SELECT valore FROM impostazioni WHERE chiave='${CHIAVE_REGOLE}'`).catch(() => null))?.valore, []) || [];
}

export async function nuovaRegolaReel(env, cfg, testo) {
  const out = await S.claude(cfg, `Sei Chiara, social media manager di AGENZIA MOMENTO AI ed esperta dell'algoritmo di Instagram. Johnny ha dato un'indicazione che vale per TUTTI i suoi reel (fatti col suo avatar e montati da HeyGen Video Agent, stile: etichette a pillola su di lui, scene grafiche blu notte e bianco caldo, parole cinetiche, colori arancione #FF6B1A, blu notte #14213D, bianco caldo #FBF6EE). Trasformala in istruzioni precise per HeyGen, in italiano, senza aggiungere cose che lui non ha chiesto.`,
    `INDICAZIONE DI JOHNNY: ${testo}\n\nRispondi SOLO JSON: {"regola": "la regola fissa da aggiungere al prompt di OGNI reel nuovo, 1-4 frasi operative e misurabili (cosa, dove, quando, quanto grande)", "modifica": "il prompt da mandare a HeyGen per correggere un reel GIÀ FATTO: inizia con 'Modifica questo reel mantenendo avatar, voce, testo detto, durata, colori e stile.' e poi la correzione precisa", "titolo": "nome breve della regola, 2-5 parole"}`, { maxTokens: 1200 });
  if (!out?.regola || !out?.modifica) throw new Error('regola non scritta');
  const regole = await regoleReel(env);
  regole.push({ titolo: String(out.titolo || '').slice(0, 60), regola: String(out.regola).slice(0, 1200), modifica: String(out.modifica).slice(0, 2000), richiesta: String(testo).slice(0, 500), quando: ora() });
  await run(env, `INSERT INTO impostazioni (chiave, valore) VALUES ('${CHIAVE_REGOLE}', ?) ON CONFLICT(chiave) DO UPDATE SET valore=excluded.valore`, JSON.stringify(regole));
  // reel già fatti da HeyGen e non ancora programmati su Instagram: ricevono la modifica e si aggiornano da soli
  const L = await all(env, "SELECT id, montaggio, pubblicazione FROM lavori WHERE stile LIKE '%\"heygen\":true%' AND stato IN ('pronto','in_corso')");
  let n = 0;
  for (const x of L) {
    if (J(x.pubblicazione, null)?.ig_id) continue; // già in coda su Instagram: non si tocca
    const m = J(x.montaggio, null) || {};
    if (!m.heygen?.session) continue; // non ancora partito: avrà la regola nel prompt
    m.heygen.modifiche = [...(m.heygen.modifiche || []), out.modifica];
    if (m.stato === 'fatto') m.stato = 'heygen';
    await run(env, "UPDATE lavori SET montaggio=?, fase='montaggio', stato='in_corso', errore=NULL, tentativi=0, blocco_fino=NULL, aggiornato=? WHERE id=?", JSON.stringify(m), ora(), x.id);
    n++;
  }
  await log(env, null, 'capo', `📌 nuova regola per tutti i reel: ${out.titolo || out.regola.slice(0, 60)} · ${n} reel già fatti vengono aggiornati da HeyGen`);
  return { regola: out, aggiornati: n };
}
