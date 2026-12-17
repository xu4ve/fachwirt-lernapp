// Wird beim Build in app_template.html eingesetzt ("export " wird dabei entfernt); Tests importieren die Datei direkt.

// Löst residuum(...werte) = 0 nach werte[k] auf.
// Erst Newton-Verfahren ab dem aktuellen Wert; findet das keine Lösung,
// Suche nach einem Vorzeichenwechsel zwischen 1e-9 und 1e12 und Bisektion.
export function solve(residuum, werte, k){
  const rest = x => { const a = werte.slice(); a[k] = x; return residuum(...a); };
  if ([1, 7.3, 1234.5].every(x => rest(x) === 0)) return NaN;          // gesuchte Größe kommt nicht vor

  // Fehlerschranken: relativ zur Steigung in der Umgebung und absolut zur Größe der übrigen Werte.
  // Beide Maßstäbe müssen endlich sein, sonst gälte bei 2^n oder e^x jeder Überlauf als Lösung.
  const groesse = 1 + Math.max(0, ...werte.filter((v, i) => i !== k && isFinite(v)).map(Math.abs));
  const istLoesung = x => {
    if (!isFinite(x) || Math.abs(x) >= 1e15) return false;
    const umgebung = 1 + Math.abs(rest(x * 1.5 + 1)) + Math.abs(rest(x * 0.5));
    return isFinite(umgebung) && Math.abs(rest(x)) <= 1e-9 * umgebung && Math.abs(rest(x)) <= 1e-6 * groesse;
  };

  let x = (isFinite(werte[k]) && werte[k] !== 0) ? werte[k] : 1;
  for (let schritt = 0; schritt < 80; schritt++){
    const h = Math.abs(x) * 1e-7 + 1e-10;
    const steigung = (rest(x + h) - rest(x - h)) / (2 * h), y = rest(x);
    if (!isFinite(steigung) || steigung === 0 || !isFinite(y)) break;
    const neu = x - y / steigung;
    if (Math.abs(neu - x) <= 1e-13 * Math.max(1, Math.abs(x))){ x = neu; break; }
    x = neu;
  }
  if (istLoesung(x)) return Math.abs(x) < 1e-9 && istLoesung(0) ? 0 : x;  // Rundungsrest wie 6e-16 ist 0

  for (let e = -9; e < 12; e += 0.05){
    let a = 10 ** e, b = 10 ** (e + 0.05), fa = rest(a);
    const fb = rest(b);
    if (!(isFinite(fa) && isFinite(fb) && fa * fb <= 0)) continue;
    const grenze = Math.max(Math.abs(fa), Math.abs(fb));
    for (let i = 0; i < 200; i++){ const m = (a + b) / 2, fm = rest(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
    const m = (a + b) / 2, fm = rest(m);
    if (isFinite(fm) && Math.abs(fm) <= grenze) return m;
  }
  return NaN;
}
