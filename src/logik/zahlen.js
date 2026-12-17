// Wird beim Build in app_template.html eingesetzt ("export " wird dabei entfernt); Tests importieren die Datei direkt.

// Einheit am Ende einer Antwort, z. B. "mm", "1/min", "%", "dB(A)", "–".
const EINHEIT = /^([-+]?\d[\d .,]*(?:e[-+]?\d+)?)\s*(?!e[-+]?\d)(?:[a-zäöüµ€%°Ω–]|1\/)[a-zäöüµΩ€²³\/·.\s()–-]*\d?$/i;

// Liest eine Zahl im deutschen Format. Mit Komma sind Punkte Tausendertrenner;
// ohne Komma gilt "36.000" als Tausender, "2.5" und "0.500" als Dezimalzahl.
export const num = eingabe => {
  let t = String(eingabe).trim().replace(EINHEIT, '$1').replace(/\s/g, '');
  if (/,.*[.,]/.test(t)) return NaN;                                   // zwei Kommas oder Punkt nach Komma
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return t === '' ? NaN : Number(t);
};

// Gibt eine Zahl gerundet im deutschen Format aus, sehr große und kleine wissenschaftlich.
export const fmt = wert => {
  if (!isFinite(wert)) return '–';
  const betrag = Math.abs(wert);
  const wissenschaftlich = betrag !== 0 && (betrag < 0.001 || betrag >= 1e7);
  return wert.toLocaleString('de-DE', wissenschaftlich
    ? { maximumSignificantDigits: 4, notation: 'scientific' }
    : { maximumSignificantDigits: betrag >= 1000 ? 6 : 4 });
};
