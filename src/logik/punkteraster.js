// Wird beim Build in app_template.html eingesetzt ("export " wird dabei entfernt); Tests importieren die Datei direkt.

// shortcut: Raster wird aus Operator, Zahlwort und Punkten abgeleitet, kein amtlicher Schlüssel;
// bei Bedarf je Aufgabe ein eigenes Feld "ras" in fallaufgaben.js ergänzen.
export const NW = { zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6 };

// Punkteraster (Richtwert) für eine offene Teilaufgabe {f: Aufgabentext, p: Punkte, l: Lösungshinweis}.
// Leer, wenn der Lösungshinweis schon ein Raster enthält oder die Aufgabe gerechnet wird.
export function raster(aufgabe){
  if (aufgabe.typ === 'calc' || /\d\s*Punkt/.test(aufgabe.l)) return '';
  const text = aufgabe.f, punkte = aufgabe.p;
  const p = x => String(Math.round(x * 100) / 100).replace('.', ',');
  const zahlwort = text.match(/\b(zwei|drei|vier|fünf|sechs)\b/i);
  const anzahl = zahlwort ? NW[zahlwort[1].toLowerCase()] : /^Unterscheiden/i.test(text) ? 2 : 0;
  const mitErlaeuterung = /erläuter|beschreib|erklär|begründ|unterscheid|beurteil|bewert/i.test(text);

  if (anzahl && punkte >= anzahl){
    const je = punkte / anzahl, nur = `Gewertet werden nur die ersten ${anzahl}.`;
    return mitErlaeuterung && je >= 2
      ? `je Punkt ${p(je)} P: ${p(je / 2)} für die Nennung, ${p(je / 2)} für die Erläuterung mit Bezug zur Situation. ${nur}`
      : `je richtige Nennung ${p(je)} P. ${nur}`;
  }
  if (/^(Beurteilen|Bewerten|Entscheiden)|Empfehlung/i.test(text) && punkte > 1)
    return `${p(punkte - 1)} P für fachlich richtige Argumente, 1 P für ein begründetes Urteil mit Bezug zur Situation.`;
  if (/^(Nennen|Geben)/i.test(text)) return `${p(punkte)} P, wenn die Angabe fachlich richtig und vollständig ist.`;
  if (punkte < 2) return `${p(punkte)} P für eine fachlich richtige Antwort.`;
  const kern = Math.ceil(punkte / 2);
  return `${kern} P für den fachlich richtigen Kern, ${p(punkte - kern)} P für Begründung und Bezug zur Situation.`;
}
