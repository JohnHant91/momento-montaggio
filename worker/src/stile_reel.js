// Gli stili dei reel di Johnny, con il nome che usa lui (3 dic 2026). Nuovi stili: qui, in avatar.js e in motore/formati.py (STILI_REEL).
export const STILI_REEL = { classico: /\b(classic\w*|base)\b/i, cinetico: /\b(cinetic\w*|parole)\b/i, lista: /\b(lista|elenco|catalogo)\b/i, studio: /\b(studio|finestra)\b/i };
export function stileDaTesto(t) {
  const m = String(t || '').match(/\[STILE REEL: (\w+)\]/); if (m) return m[1];
  const s = String(t || '').match(/stile\s+(classic\w*|base|cinetic\w*|parole|lista|elenco|catalogo|studio)/i);
  if (s) return /cinetic|parole/i.test(s[1]) ? 'cinetico' : /lista|elenco|catalogo/i.test(s[1]) ? 'lista' : /studio/i.test(s[1]) ? 'studio' : 'classico';
  return null;
}
