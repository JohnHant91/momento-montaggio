// FORMATO "PAROLE DIETRO" — ricavato dai reel di riferimento di Johnny (profilo personale):
// la persona a tutto schermo, le frasi diventano parole GIGANTI e colorate DIETRO di lei (persona ritagliata davanti),
// la parola detta in piccolo davanti sul petto, adesivi che esplodono (cuore, fuoco, like, logo), schede di vetro che
// fluttuano ai lati, capitoli a tutto schermo col numero enorme, lampi di luce e push-in sulla persona.
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { interpolate } from "./sicuro";
import { loadFont as sansMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as serifInstrument } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as serifPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as condAnton } from "@remotion/google-fonts/Anton";
import { ease, molle } from "./theme";
import { Grana, Lampo, Coriandoli } from "./Effetti";
import type { Parola, Riga, Scena, Palette } from "./Split";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SANS = sansMontserrat("normal", { weights: ["800", "900"] }).fontFamily;
const SERIF: Record<string, string> = { "Instrument Serif": serifInstrument().fontFamily, "Playfair Display": serifPlayfair("italic").fontFamily };

const COND = condAnton().fontFamily;
export type Adesivo = { da: number; tipo: string; lato?: "sx" | "dx" };
export type DietroProps = {
  durata: number; fps: number; video: string; volto: { cx: number; cy: number };
  palette: Palette; font?: { titoli?: string };
  parole: Parola[]; righe: Riga[]; scene: Scena[]; adesivi?: Adesivo[];
  ritaglio?: string | null; finale?: string;
  broll?: { src: string; da: number; a: number; n?: number; titolo?: string; sotto?: string }[]; // inserti a tutto schermo sulle parole che si possono mostrare
  stile?: "cinetico" | "classico"; // cinetico (di serie dal 1 dic 2026): titolo a due righe sopra la testa, parole a riquadro, etichetta del capitolo, elementi in orbita
};

// ================================================================== STILE "CINETICO" (riferimento scelto da Johnny il 1 dic 2026)
// Titolo sopra la testa, DIETRO la persona: una riga piccola bianca + la parola chiave enorme, stretta, nel colore d'accento.
const pulita = (w: string) => w.replace(/[.,!?;:«»"]/g, "");
const TitoloCinetico: React.FC<{ parole: Parola[]; idx: number[]; t1: number; t0: number; pal: Palette; y: number; maxH: number }> = ({ parole, idx, t0, t1, pal, y, maxH }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.round((t1 - t0) * fps);
  const s = spring({ frame: f, fps, config: { damping: 11, stiffness: 190, mass: 0.7 } });
  const s2 = spring({ frame: f - 3, fps, config: { damping: 9, stiffness: 210, mass: 0.6 } });
  const usc = interpolate(f, [dur - 5, dur], [0, 1], { ...clamp, easing: ease.in });
  // la parola grande: la parola chiave della frase (o la più lunga); la riga piccola: fino a 3 parole che la precedono (o la seguono)
  let kPos = idx.findIndex((i) => parole[i].k);
  if (kPos < 0) kPos = idx.reduce((m, i, n) => (pulita(parole[i].t).length > pulita(parole[idx[m]].t).length ? n : m), 0);
  const grande = pulita(parole[idx[kPos]].t).toUpperCase();
  const prima = idx.slice(Math.max(0, kPos - 3), kPos), dopo = idx.slice(kPos + 1, kPos + 3);
  const piccola = (prima.length ? prima : dopo).map((i) => pulita(parole[i].t)).join(" ").toLowerCase();
  const base = Math.min(300, 930 / (0.5 * Math.max(4, grande.length)));
  const fit = Math.max(0.55, Math.min(1, maxH / (base * 0.98 + 84)));
  const size = base * fit;
  const ombra = `color-mix(in srgb, ${pal.accento} 55%, #000)`;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - usc, filter: `blur(${usc * 8}px)`, transform: `scale(${1 + usc * 0.12})` }}>
      {piccola ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 62 * fit, color: "#fff", lineHeight: 1.05, opacity: s, transform: `translateY(${(1 - s) * 30}px)`,
        textShadow: "0 4px 0 rgba(0,0,0,.35), 0 10px 30px rgba(0,0,0,.5)", whiteSpace: "nowrap" }}>{piccola}</div> : null}
      <div style={{ fontFamily: COND, fontSize: size, lineHeight: 0.98, color: pal.accento, letterSpacing: 1, whiteSpace: "nowrap", opacity: interpolate(f, [2, 6], [0, 1], clamp),
        transform: `scale(${1.6 - 0.6 * s2}) rotate(${(1 - s2) * -4}deg)`, textShadow: `0 7px 0 ${ombra}, 0 20px 44px rgba(0,0,0,.5)` }}>{grande}</div>
    </div>
  );
};

// Le parole dette, tre alla volta, MAIUSCOLE: quella che si sta dicendo è dentro un riquadro del colore d'accento.
const ParoleBox: React.FC<{ parole: Parola[]; righe: Riga[]; t: number; pal: Palette; top: number }> = ({ parole, righe, t, pal, top }) => {
  const { fps } = useVideoConfig();
  const r = righe.find((q) => t >= q.da && t < q.a + 0.12);
  if (!r) return null;
  let pos = r.p.findIndex((i) => t < parole[i].a + 0.04);
  if (pos < 0) pos = r.p.length - 1;
  const g0 = Math.floor(pos / 3) * 3, gruppo = r.p.slice(g0, g0 + 3);
  const entrato = spring({ frame: Math.round((t - parole[gruppo[0]].da) * fps), fps, config: { damping: 14, stiffness: 220, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px 16px", transform: `scale(${0.9 + 0.1 * entrato})`, opacity: Math.min(1, entrato * 1.4) }}>
      {gruppo.map((i) => { const ora = r.p[pos] === i; return (
        <span key={i} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.15, color: "#fff", padding: "2px 16px 4px", borderRadius: 14, background: ora ? pal.accento : "transparent",
          textShadow: ora ? "none" : "0 0 10px rgba(0,0,0,.9), 0 3px 0 rgba(0,0,0,.7)", transform: `scale(${ora ? 1.06 : 1})` }}>{pulita(parole[i].t).toUpperCase()}</span>); })}
    </div>
  );
};

// Etichetta del capitolo: numero nel riquadro d'accento + nome, a sinistra, resta fino al capitolo dopo.
// B-ROLL: la ripresa che MOSTRA quello che si dice, a tutto schermo per 2-3 s, senza zoom. Se cade su una mossa, sopra c'è il suo titolo.
// Durante il b-roll Johnny resta visibile in un CERCHIO piccolo in alto a destra (dentro la zona sicura di Instagram):
// il parlato continua, i sottotitoli restano in basso, il titolo della mossa sta a sinistra e non tocca il cerchio.
const D_CERCHIO = 300;
const BRoll: React.FC<{ b: NonNullable<DietroProps["broll"]>[number]; pal: Palette; video: string; volto: { cx: number; cy: number } }> = ({ b, pal, video, volto }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.round((b.a - b.da) * fps);
  const op = interpolate(f, [0, 3, dur - 3, dur], [0, 1, 1, 0], clamp);
  const s = spring({ frame: f - 2, fps, config: { damping: 12, stiffness: 180, mass: 0.7 } });
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <OffthreadVideo src={staticFile(b.src)} muted style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover" }} />
      <div style={{ position: "absolute", top: 250, right: 160, width: D_CERCHIO, height: D_CERCHIO, borderRadius: "50%", overflow: "hidden", border: `7px solid ${pal.accento}`,
        boxShadow: "0 14px 40px rgba(0,0,0,.45)", transform: `scale(${0.6 + 0.4 * s})`, opacity: s }}>
        <OffthreadVideo src={staticFile(video)} muted startFrom={Math.round(b.da * fps)} style={{ position: "absolute", width: 600, height: 1067,
          left: D_CERCHIO / 2 - volto.cx * 600, top: D_CERCHIO / 2 - volto.cy * 1067 + 40 }} />
      </div>
      {b.titolo ? <>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 45%)" }} />
        <div style={{ position: "absolute", left: 70, right: 160 + D_CERCHIO + 30, top: 260, transform: `translateY(${(1 - s) * 40}px)`, opacity: s }}>
          <div style={{ fontFamily: COND, fontSize: 64, color: pal.accento, letterSpacing: 2 }}>{String(b.n || "").padStart(2, "0")}</div>
          <div style={{ fontFamily: COND, fontSize: Math.min(150, 560 / (0.46 * Math.max(4, (b.titolo || "").length))), lineHeight: 0.95, color: "#fff", textTransform: "uppercase", textShadow: "0 8px 30px rgba(0,0,0,.5)" }}>{b.titolo}</div>
          {b.sotto ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 42, color: "#fff", marginTop: 14, textShadow: "0 3px 14px rgba(0,0,0,.7)" }}>{b.sotto}</div> : null}
        </div>
      </> : null}
    </AbsoluteFill>
  );
};

const EtichettaCapitolo: React.FC<{ n: number; testo: string; pal: Palette; top: number }> = ({ n, testo, pal, top }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: molle.snappy });
  return (
    <div style={{ position: "absolute", left: 44, top, display: "flex", alignItems: "center", gap: 0, transform: `translateX(${(1 - s) * -220}px)`, opacity: s, filter: "drop-shadow(0 8px 16px rgba(0,0,0,.45))" }}>
      <div style={{ fontFamily: COND, fontSize: 46, color: "#fff", background: pal.accento, padding: "4px 16px 6px", borderRadius: "12px 0 0 12px" }}>{String(n).padStart(2, "0")}</div>
      <div style={{ fontFamily: COND, fontSize: 46, color: "#fff", background: "rgba(8,12,28,.88)", padding: "4px 22px 6px 18px", borderRadius: "0 12px 12px 0", letterSpacing: 1.5, textTransform: "uppercase", maxWidth: 560, whiteSpace: "nowrap", overflow: "hidden" }}>{testo}</div>
    </div>
  );
};

// Elementi che girano intorno alla persona: metà del giro passano DIETRO (prima del ritaglio), metà DAVANTI.
const Orbita: React.FC<{ voci: string[]; pal: Palette; cx: number; cy: number; davanti: boolean }> = ({ voci, pal, cx, cy, davanti }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const t = f / fps, N = Math.max(1, voci.length);
  const vita = Math.min(spring({ frame: f, fps, config: molle.snappy }), interpolate(f, [dur - 8, dur], [1, 0], clamp));
  return (
    <>
      {voci.map((v, k) => {
        const a = (k / N) * Math.PI * 2 + t * 1.5, z = Math.sin(a);
        if ((z >= 0) !== davanti) return null;
        const x = cx + 360 * Math.cos(a), y = cy + 120 * Math.sin(a) + (k % 2 ? 60 : -40), sc = (0.9 + 0.24 * (z + 1) / 2) * vita;
        const pieno = k % 2 === 0;
        return <div key={k} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${sc})`, fontFamily: COND, fontSize: 54, letterSpacing: 1.5, textTransform: "uppercase", whiteSpace: "nowrap",
          color: "#fff", background: pieno ? pal.accento : "rgba(8,12,28,.9)", border: `3px solid ${pieno ? "#fff" : pal.accento}`, borderRadius: 14, padding: "6px 22px 8px", opacity: davanti ? 1 : 0.85,
          boxShadow: "0 14px 30px -8px rgba(0,0,0,.55)" }}>{String(v).slice(0, 16)}</div>;
      })}
    </>
  );
};

// colori "da social" per le righe dietro: bianco, accento, un blu/arancio acceso, alternati
const viva = (pal: Palette) => ["#FFFFFF", pal.accento, "#3FA9F5", "#FF8A1F"];

// ------------------------------------------------------------------ la frase gigante dietro la persona
const FraseDietro: React.FC<{ parole: Parola[]; idx: number[]; t0: number; t1: number; pal: Palette; serif: string; y: number; n: number; maxH?: number }> = ({ parole, idx, t0, t1, pal, serif, y, n, maxH = 9999 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.round((t1 - t0) * fps);
  const usc = interpolate(f, [dur - 5, dur], [0, 1], { ...clamp, easing: ease.in });
  // righe da max ~11 caratteri: l'ultima parola chiave va da sola, più grande
  const righe: number[][] = [];
  let cur: number[] = [], len = 0;
  for (const i of idx) {
    const w = parole[i].t.replace(/[.,!?;:]/g, "");
    if (cur.length && (len + w.length > 11 || parole[i].k)) { righe.push(cur); cur = []; len = 0; }
    cur.push(i); len += w.length + 1;
    if (parole[i].k) { righe.push(cur); cur = []; len = 0; }
  }
  if (cur.length) righe.push(cur);
  const colori = viva(pal);
  // le righe devono stare nella fascia libera sopra la testa: se non ci stanno, si rimpicciolisce tutto il blocco
  const altezza = righe.reduce((a, r, ri) => a + (r.some((i) => parole[i].k) ? 210 : (ri + n) % 3 === 1 ? 120 : 130) * 0.92, 0);
  const fit = Math.max(0.5, Math.min(1, maxH / Math.max(1, altezza)));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", gap: 0, opacity: 1 - usc,
      transform: `scale(${1 + usc * 0.15})`, filter: `blur(${usc * 6}px)` }}>
      {righe.map((r, ri) => {
        const chiave = r.some((i) => parole[i].k);
        const stile = (ri + n) % 3; // 0: sans nero-bianco maiuscolo, 1: serif corsivo, 2: sans colorato
        const col = chiave ? colori[1 + ((n + ri) % 3)] : stile === 1 ? "#FFFFFF" : colori[(ri + n) % 2 === 0 ? 0 : 2];
        const size = (chiave ? 210 : stile === 1 ? 120 : 130) * fit;
        return (
          <div key={ri} style={{ display: "flex", gap: 22, lineHeight: 0.92, whiteSpace: "nowrap" }}>
            {r.map((i, wi) => {
              const k = Math.round((parole[i].da - t0) * fps);
              const s = spring({ frame: f - k + 2, fps, config: molle.bouncy });
              const testo = parole[i].t.replace(/[.,!?;:]/g, "");
              const estruso = chiave ? Array.from({ length: 8 }).map((_, z) => `${z + 1}px ${z + 1}px 0 color-mix(in srgb, ${col} 45%, #000)`).join(",") : "0 8px 24px rgba(0,0,0,.35)";
              return <span key={wi} style={{ fontFamily: stile === 1 && !chiave ? serif : SANS, fontStyle: stile === 1 && !chiave ? "italic" : "normal", fontWeight: 900,
                fontSize: size, color: col, textTransform: stile === 1 && !chiave ? "none" : "uppercase", letterSpacing: chiave ? -4 : -2, textShadow: estruso,
                opacity: interpolate(s, [0, 0.35], [0, 1], clamp), transform: `translateY(${(1 - s) * 70}px) scale(${0.6 + 0.4 * s})`, filter: `blur(${(1 - Math.min(1, s)) * 8}px)` }}>{testo}</span>;
            })}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ adesivi: icone che esplodono con anelli (dietro la persona)
const ICONE: Record<string, (c: string) => React.ReactNode> = {
  cuore: () => <svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill="#E53935" /><path d="M50 74 L28 52 A12 12 0 0 1 50 34 A12 12 0 0 1 72 52 Z" fill="#fff" /></svg>,
  like: () => <svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill="#1877F2" /><path d="M32 46h10v26H32zM46 72V46l10-16c4 0 6 3 5 7l-2 9h12c4 0 6 3 5 7l-4 14c-1 3-3 5-6 5z" fill="#fff" /></svg>,
  fuoco: () => <svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M50 6c6 18 26 26 26 50a26 26 0 0 1-52 0c0-14 8-20 12-30 4 10 8 12 10 16 2-12 0-24 4-36z" fill="#FF7A00" /><path d="M50 50c3 8 12 12 12 22a12 12 0 0 1-24 0c0-7 6-10 8-16 2 4 3 5 4-6z" fill="#FFD23F" /></svg>,
  stella: () => <svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M50 6l13 28 30 3-23 20 7 30-27-16-27 16 7-30L7 37l30-3z" fill="#FFC107" /></svg>,
  soldi: () => <svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill="#1F9D55" /><text x="50" y="68" textAnchor="middle" fontSize="54" fontWeight="900" fill="#fff" fontFamily="Arial">€</text></svg>,
  razzo: () => <svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill="#5B5BF0" /><path d="M50 18c12 10 16 26 12 42H38c-4-16 0-32 12-42z" fill="#fff" /><circle cx="50" cy="40" r="6" fill="#5B5BF0" /><path d="M40 60l-8 12h12zM60 60l8 12H56z" fill="#FFD23F" /></svg>,
  check: () => <svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill="#22A55B" /><path d="M28 52l14 14 30-32" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  instagram: () => <svg viewBox="0 0 100 100" width="100%" height="100%"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FEDA75" /><stop offset=".35" stopColor="#FA7E1E" /><stop offset=".6" stopColor="#D62976" /><stop offset="1" stopColor="#4F5BD5" /></linearGradient></defs><rect x="4" y="4" width="92" height="92" rx="26" fill="url(#ig)" /><rect x="24" y="24" width="52" height="52" rx="16" fill="none" stroke="#fff" strokeWidth="7" /><circle cx="50" cy="50" r="12" fill="none" stroke="#fff" strokeWidth="7" /><circle cx="68" cy="32" r="4" fill="#fff" /></svg>,
  ai: (c) => <svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill={c} /><path d="M50 18l7 21 21 7-21 7-7 21-7-21-21-7 21-7z" fill="#fff" /></svg>,
};
const Adesivo: React.FC<{ tipo: string; lato: "sx" | "dx"; pal: Palette }> = ({ tipo, lato, pal }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const s = spring({ frame: f, fps, config: molle.bouncy });
  const usc = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const onda = interpolate(f, [0, 16], [0, 1], { ...clamp, easing: ease.out });
  const x = lato === "sx" ? 40 : 720, y = 800; // ai lati del busto, sotto la fascia delle parole
  return (
    <div style={{ position: "absolute", left: x, top: y + Math.sin(f / 10) * 8, width: 320, height: 320, transform: `scale(${s * usc}) rotate(${(1 - s) * -40 + Math.sin(f / 14) * 5}deg)` }}>
      {[0, 1].map((i) => <div key={i} style={{ position: "absolute", inset: -80 * onda - i * 40, borderRadius: "50%", border: `${10 - i * 4}px solid ${pal.accento}`, opacity: (1 - onda) * 0.8 }} />)}
      <div style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 20px 30px rgba(0,0,0,.35))" }}>{(ICONE[tipo] || ICONE.ai)(pal.accento)}</div>
    </div>
  );
};

// ------------------------------------------------------------------ scheda di vetro che fluttua di lato (davanti)
const Vetro: React.FC<{ d: any; lato: "sx" | "dx"; serif: string; top?: number }> = ({ d, lato, serif, top = 1200 }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const s = spring({ frame: f, fps, config: molle.snappy });
  const usc = interpolate(f, [dur - 10, dur], [0, 1], clamp);
  const ry = (lato === "sx" ? 22 : -22) + Math.sin(f / 30) * 3;
  return (
    <div style={{ position: "absolute", top: top + Math.sin(f / 18) * 10, [lato === "sx" ? "left" : "right"]: 50, width: 430, perspective: 900, opacity: s * (1 - usc) } as React.CSSProperties}>
      <div style={{ transform: `rotateY(${ry}deg) translateX(${(1 - s) * (lato === "sx" ? -300 : 300)}px)`, background: "rgba(255,255,255,.22)", backdropFilter: "blur(14px)",
        border: "2px solid rgba(255,255,255,.55)", borderRadius: 28, padding: "26px 28px", boxShadow: "0 30px 60px -20px rgba(0,0,0,.45)", color: "#fff" }}>
        {d.etichetta ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 2, textTransform: "uppercase", opacity: 0.85 }}>{d.etichetta}</div> : null}
        <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 58, lineHeight: 1.02, marginTop: 6, textShadow: "0 4px 16px rgba(0,0,0,.35)" }}>{d.titolo || d.testo}</div>
        {d.titolo && d.testo ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, marginTop: 10, opacity: 0.9 }}>{d.testo}</div> : null}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ capitolo a tutto schermo: numero enorme + titolo (come "1 font pairing")
const Capitolo: React.FC<{ d: any; pal: Palette; serif: string }> = ({ d, pal, serif }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const s = spring({ frame: f, fps, config: molle.smooth });
  const t = spring({ frame: f - 5, fps, config: molle.snappy });
  const usc = interpolate(f, [dur - 10, dur], [0, 1], clamp);
  const ent = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }); // dissolvenza dalla persona, mai taglio secco
  const fondo = `color-mix(in srgb, ${pal.accento} 55%, #10140f)`;
  return (
    <AbsoluteFill style={{ background: fondo, alignItems: "center", justifyContent: "center", opacity: Math.min(ent, 1 - usc) }}>
      <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 560, lineHeight: 0.8, color: "#F4EFE6", transform: `translateY(${(1 - s) * 80}px) scale(${0.8 + 0.2 * s})`, opacity: s }}>{d.valore ?? d.numero ?? ""}</div>
      <div style={{ fontFamily: serif, fontSize: 96, color: "#F4EFE6", marginTop: 10, textAlign: "center", padding: "0 80px", opacity: t, transform: `translateY(${(1 - t) * 40}px)` }}>{d.etichetta || d.titolo || ""}</div>
    </AbsoluteFill>
  );
};

// Dato vero: scheda scura in alto con il numero che sale (contatore) o che entra di colpo (numero) e la sua etichetta.
const Dato: React.FC<{ d: any; conta: boolean; pal: Palette }> = ({ d, conta, pal }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const s = spring({ frame: f, fps, config: molle.snappy });
  const usc = interpolate(f, [dur - 8, dur], [0, 1], clamp);
  const p = interpolate(f, [6, Math.min(dur - 12, fps * 1.6)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const da = Number(d.da) || 0, a = Number(d.a);
  const testo = conta && Number.isFinite(a) ? (d.prefisso || "") + Math.round(da + (a - da) * p).toLocaleString("it-IT") + (d.suffisso || "") : String(d.valore ?? d.a ?? "");
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 190, borderRadius: 34, background: "rgba(8,12,28,.93)", border: `2px solid color-mix(in srgb, ${pal.accento} 60%, transparent)`, padding: "30px 44px 38px",
      transform: `translateY(${(1 - s) * -260}px) scale(${1 - usc * 0.08})`, opacity: s * (1 - usc), boxShadow: "0 30px 60px -20px rgba(0,0,0,.6)" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "rgba(255,255,255,.7)" }}>{String(d.etichetta || d.titolo || "").slice(0, 40)}</div>
      <div style={{ fontFamily: COND, fontSize: testo.length > 8 ? 150 : 200, lineHeight: 1, color: "#fff", fontVariantNumeric: "tabular-nums", transform: conta ? "none" : `scale(${1.5 - 0.5 * s})`, transformOrigin: "0 50%" }}>{testo}</div>
      <div style={{ height: 10, borderRadius: 5, background: pal.accento, width: `${(conta ? p : s) * 100}%`, marginTop: 12 }} />
    </div>
  );
};

// Finestra del codice in alto: il comando e le righe si scrivono da sole.
const Codice: React.FC<{ d: any; pal: Palette }> = ({ d, pal }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const s = spring({ frame: f, fps, config: molle.snappy });
  const usc = interpolate(f, [dur - 8, dur], [0, 1], clamp);
  const righe: string[] = [d.comando, ...(d.righe || [])].filter(Boolean).map((x: any) => String(x).slice(0, 40)).slice(0, 6);
  const tot = righe.join("").length, scritti = Math.floor(interpolate(f, [6, Math.max(20, Math.min(dur - 14, tot * 1.1))], [0, tot], clamp));
  let resto = scritti;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, background: "rgba(10,12,22,.96)", padding: "26px 40px 34px", transform: `translateY(${(1 - s) * -420}px)`, opacity: 1 - usc, borderBottom: `4px solid ${pal.accento}` }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <i key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}</div>
      {righe.map((r, i) => { const n = Math.max(0, Math.min(r.length, resto)); resto -= n; return (
        <div key={i} style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 38, lineHeight: 1.5, color: i === 0 ? pal.accento : "#E8ECF4", whiteSpace: "pre", minHeight: 48 }}>{r.slice(0, n)}{n > 0 && n < r.length ? "▍" : ""}</div>); })}
    </div>
  );
};

// Scheda finale a tutto schermo: domanda in grande, voci numerate che entrano una dopo l'altra, invito a seguire.
const Chiusura: React.FC<{ d: any; pal: Palette }> = ({ d, pal }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ent = interpolate(f, [0, 10], [0, 1], clamp);
  const voci: string[] = (d.voci || []).map((x: any) => String(x).slice(0, 26)).slice(0, 5);
  const parti = String(d.titolo || d.testo || "").split(/\s+/), meta = Math.ceil(parti.length / 2);
  const t1 = spring({ frame: f - 4, fps, config: molle.snappy });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 22%, color-mix(in srgb, ${pal.accento} 38%, #0A1024) 0%, #0A1024 62%)`, opacity: ent, alignItems: "center", paddingTop: 250 }}>
      <div style={{ fontFamily: COND, fontSize: 118, lineHeight: 1.02, textAlign: "center", textTransform: "uppercase", padding: "0 70px", transform: `scale(${0.8 + 0.2 * t1})`, opacity: t1 }}>
        <div style={{ color: "#fff" }}>{parti.slice(0, meta).join(" ")}</div><div style={{ color: pal.accento }}>{parti.slice(meta).join(" ")}</div></div>
      <div style={{ marginTop: 70, width: 760, display: "flex", flexDirection: "column", gap: 20 }}>
        {voci.map((v, i) => { const sv = spring({ frame: f - 14 - i * 7, fps, config: molle.snappy }); return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, background: "rgba(255,255,255,.07)", border: "2px solid rgba(255,255,255,.22)", borderRadius: 18, padding: "16px 30px", opacity: sv, transform: `translateX(${(1 - sv) * 120}px)` }}>
            <span style={{ fontFamily: COND, fontSize: 58, color: pal.accento, width: 50 }}>{i + 1}</span><span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: "#fff" }}>{v}</span></div>); })}
      </div>
      {d.sotto || d.invito ? <div style={{ marginTop: 60, fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff", background: pal.accento, borderRadius: 60, padding: "18px 50px",
        opacity: spring({ frame: f - 20 - voci.length * 7, fps, config: molle.snappy }) }}>{String(d.sotto || d.invito).slice(0, 34)}</div> : null}
    </AbsoluteFill>
  );
};

// Pulsante "Segui" negli ultimi secondi: si preme da solo e diventa "Seguito".
const Segui: React.FC<{ pal: Palette }> = ({ pal }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: molle.bouncy });
  const premuto = f > fps * 1.1, colpo = spring({ frame: f - Math.round(fps * 1.1), fps, config: { damping: 8, stiffness: 240, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", transform: `scale(${s * (premuto ? 0.9 + 0.1 * colpo : 1)})` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, borderRadius: 80, padding: "22px 64px", background: premuto ? "#fff" : pal.accento, color: premuto ? "#0A1024" : "#fff", boxShadow: "0 20px 40px -10px rgba(0,0,0,.55)" }}>{premuto ? "Seguito ✓" : "+ Segui"}</div>
    </div>
  );
};

// ------------------------------------------------------------------ composizione
export const Dietro: React.FC<DietroProps> = (P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const serif = SERIF[P.font?.titoli || ""] || SERIF["Instrument Serif"];
  const cy = Math.min(0.45, Math.max(0.2, P.volto?.cy ?? 0.3));
  const scala = 1; // niente push-in: il video non deve avere zoom (il movimento lo danno i cambi di camera della multicam)
  const punch = 1; // niente punch-zoom sulle parole chiave: video senza effetti di zoom
  const stileV: React.CSSProperties = { position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover" };
  const cin = P.stile !== "classico";
  const capitoli = P.scene.filter((s) => s.pieno && (P.stile === "classico" || s.tipo !== "riepilogo"));
  const inCapitolo = !cin && capitoli.some((s) => t >= s.da && t < s.a);
  const orbite = cin ? P.scene.filter((s) => !s.pieno && s.tipo === "lista" && (s.dati?.voci || []).length >= 2) : [];
  const dati = cin ? P.scene.filter((s) => !s.pieno && (s.tipo === "contatore" || s.tipo === "numero" || s.tipo === "terminale")) : [];
  const chiusure = cin ? P.scene.filter((s) => s.tipo === "riepilogo") : [];
  const seguiDa = cin && !chiusure.some((s) => s.a > P.durata - 4) ? Math.max(0, P.durata - 3.6) : null;
  const occupato = (q: number) => dati.some((s) => q >= s.da - 0.2 && q < s.a) || chiusure.some((s) => q >= s.da - 0.2 && q < s.a) || (seguiDa !== null && q >= seguiDa - 0.3);
  const capOra = cin ? capitoli.map((s, i) => ({ s, i })).filter(({ s }) => t >= s.da).pop() : null;
  // Le parole giganti devono LEGGERSI: se la testa arriva in alto, la persona (video + ritaglio) scende e la fascia
  // sopra la testa resta libera per le frasi; la testa ne copre solo il bordo basso ("dietro", non "coperte").
  const testa = Math.max(0, (cy - 0.17) * 1920); // dove inizia la testa (capelli) nel fotogramma
  const giu = Math.min(480, Math.max(0, 560 - testa)); // quanto scende la persona: senza, i titoli finiscono nascosti dietro la testa
  const yFrase = 210; // sotto l'interfaccia di Instagram
  const hFrase = Math.max(110, testa + giu + 90 - yFrase); // spazio per il titolo sopra la testa (la testa ne copre al massimo il bordo basso)
  const parolaOra = P.parole.find((p) => t >= p.da && t < p.a + 0.08);
  // durante (e subito intorno a) un b-roll niente altre grafiche che ripetono la stessa cosa: titolo gigante ed etichetta tacciono
  const inBroll = (a: number, b: number) => (P.broll || []).some((x) => a < x.a + 1.2 && b > x.da - 0.3);
  const brollTitolo = (P.broll || []).some((x) => x.titolo && t >= x.da - 0.1 && t < x.a + 0.1);
  const strato = (contenuto: React.ReactNode) => <div style={{ position: "absolute", inset: 0, transform: `translateY(${giu}px) scale(${scala * punch})`, transformOrigin: `50% ${cy * 100}%` }}>{contenuto}</div>;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {giu > 0 ? <OffthreadVideo src={staticFile(P.video)} muted style={{ ...stileV, transform: "scale(1.35)", transformOrigin: "50% 0%", filter: "blur(40px) brightness(0.75) saturate(1.2)" }} /> : null}
      {strato(<OffthreadVideo src={staticFile(P.video)} style={stileV} />)}
      {/* adesivi: dietro la persona */}
      {(P.adesivi || []).map((a, i) => (
        <Sequence key={"a" + i} from={Math.round(a.da * fps)} durationInFrames={Math.round(fps * 1.6)} layout="none">
          <Adesivo tipo={a.tipo} lato={a.lato || (i % 2 ? "dx" : "sx")} pal={P.palette} />
        </Sequence>
      ))}
      {/* frasi giganti: dietro la persona */}
      {P.righe.map((r, i) => (
        <Sequence key={"r" + i} from={Math.round(r.da * fps) - 2} durationInFrames={Math.max(6, Math.round((r.a - r.da) * fps) + 6 + (r.big ? Math.round(fps) : 0))} layout="none">
          {cin ? (r.big && !occupato(r.da) && !inBroll(r.da, r.a + 1.15) ? <TitoloCinetico parole={P.parole} idx={r.p} t0={r.da} t1={r.a + 1.15} pal={P.palette} y={yFrase} maxH={hFrase} /> : null)
            : <FraseDietro parole={P.parole} idx={r.p} t0={r.da} t1={r.a + 0.15} pal={P.palette} serif={serif} y={yFrase} n={i} maxH={hFrase} />}
        </Sequence>
      ))}
      {/* cinetico: elementi in orbita, la metà dietro la persona */}
      {orbite.map((o, i) => (
        <Sequence key={"ob" + i} from={Math.round(o.da * fps)} durationInFrames={Math.max(10, Math.round((o.a - o.da) * fps))} layout="none">
          <Orbita voci={o.dati.voci} pal={P.palette} cx={540} cy={cy * 1920 + giu + 300} davanti={false} />
        </Sequence>
      ))}
      {/* la persona ritagliata davanti alle scritte */}
      {P.ritaglio ? strato(<OffthreadVideo src={staticFile(P.ritaglio)} transparent style={stileV} />) : null}
      {/* b-roll sopra la persona, sotto sottotitoli ed etichette */}
      {(P.broll || []).map((b, i) => (
        <Sequence key={"br" + i} from={Math.round(b.da * fps)} durationInFrames={Math.max(6, Math.round((b.a - b.da) * fps))} layout="none"><BRoll b={b} pal={P.palette} video={P.video} volto={P.volto} /></Sequence>
      ))}
      {/* la parola detta, piccola, sul petto */}
      {cin ? <>
        {orbite.map((o, i) => (
          <Sequence key={"of" + i} from={Math.round(o.da * fps)} durationInFrames={Math.max(10, Math.round((o.a - o.da) * fps))} layout="none">
            <Orbita voci={o.dati.voci} pal={P.palette} cx={540} cy={cy * 1920 + giu + 300} davanti />
          </Sequence>
        ))}
        {chiusure.some((c) => t >= c.da && t < c.a) ? null : <ParoleBox parole={P.parole} righe={P.righe} t={t} pal={P.palette} top={Math.min(1400, cy * 1920 + giu + 640)} />}
        {capOra && !brollTitolo ? <Sequence key={"et" + capOra.i} from={Math.round(capOra.s.da * fps)} layout="none">
          <EtichettaCapitolo n={capOra.i + 1} testo={String(capOra.s.dati?.etichetta || capOra.s.dati?.titolo || capOra.s.dati?.testo || "").slice(0, 22)} pal={P.palette} top={Math.min(1290, cy * 1920 + giu + 530)} />
        </Sequence> : null}
        {dati.map((d, i) => (
          <Sequence key={"dt" + i} from={Math.round(d.da * fps)} durationInFrames={Math.max(12, Math.round((d.a - d.da) * fps))} layout="none">
            {d.tipo === "terminale" ? <Codice d={d.dati || {}} pal={P.palette} /> : <Dato d={d.dati || {}} conta={d.tipo === "contatore"} pal={P.palette} />}
          </Sequence>
        ))}
        {seguiDa !== null ? <Sequence from={Math.round(seguiDa * fps)} layout="none"><Segui pal={P.palette} /></Sequence> : null}
        {capitoli.map((c, i) => <Sequence key={"lp" + i} from={Math.round(c.da * fps)} durationInFrames={Math.round(fps * 0.5)} layout="none"><Lampo pal={P.palette} /></Sequence>)}
      </> : null}
      {!cin && parolaOra && !inCapitolo ? <div style={{ position: "absolute", left: 0, right: 0, top: Math.min(1500, cy * 1920 + 520 + giu), textAlign: "center", fontFamily: SANS, fontWeight: 800,
        fontSize: 54, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,.6)" }}>{parolaOra.t.replace(/[.,!?;:]/g, "").toLowerCase()}</div> : null}
      {/* schede di vetro (davanti) */}
      {P.scene.filter((s) => !s.pieno && (s.tipo === "card" || s.tipo === "titolo" || (s.tipo === "lista" && !orbite.includes(s)))).map((s, i) => (
        <Sequence key={"v" + i} from={Math.round(s.da * fps)} durationInFrames={Math.max(8, Math.min(Math.round((s.a - s.da) * fps), Math.round(fps * 3.2)))} layout="none">
          <Vetro d={s.tipo === "lista" ? { titolo: s.dati?.titolo, testo: (s.dati?.voci || []).join(" · ") } : s.tipo === "titolo" ? { titolo: s.dati?.testo, testo: s.dati?.sotto } : s.dati || {}} lato={i % 2 ? "dx" : "sx"} serif={serif} top={Math.min(1420, cy * 1920 + giu + 380)} />
        </Sequence>
      ))}
      {/* capitoli a tutto schermo */}
      {(cin ? [] : capitoli).map((s, i) => (
        <Sequence key={"c" + i} from={Math.round(s.da * fps)} durationInFrames={Math.max(8, Math.round((s.a - s.da) * fps))} layout="none">
          <Capitolo d={s.dati || {}} pal={P.palette} serif={serif} />
          <Lampo pal={P.palette} />
        </Sequence>
      ))}
      {chiusure.map((c, i) => (
        <Sequence key={"ch" + i} from={Math.round(c.da * fps)} durationInFrames={Math.max(12, Math.round((c.a - c.da) * fps))} layout="none"><Chiusura d={c.dati || {}} pal={P.palette} /></Sequence>
      ))}
      {/* coriandoli sulle scene che li chiedono */}
      {P.scene.filter((s) => (s.effetti || []).includes("coriandoli")).map((s, i) => (
        <Sequence key={"k" + i} from={Math.round(s.da * fps) + 3} durationInFrames={Math.round(fps * 1.8)} layout="none"><Coriandoli pal={P.palette} x={540} y={700} seme={i} /></Sequence>
      ))}
      <Grana />
      {P.finale === "bianco" || P.finale === "nero" ? <AbsoluteFill style={{ background: P.finale === "nero" ? "#000" : "#fff",
        opacity: interpolate(t, [P.durata - 0.6, P.durata - 0.05], [0, 1], { ...clamp, easing: ease.inOut }) }} /> : null}
    </AbsoluteFill>
  );
};
