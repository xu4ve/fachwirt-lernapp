// CSV-Export der Lernergebnisse. Semikolon und Dezimalkomma, damit deutsches Excel die Datei direkt öffnet.
const KOPF = ['Typ', 'Datum', 'Bezeichnung', 'Erreicht', 'Möglich', 'Prozent', 'Minuten'];
// Zellen, die mit = + - @ beginnen, würde Excel als Formel ausführen; ein Apostroph davor verhindert das.
const zelle = v => {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s)) s = "'" + s;
  return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const pct = (a, b) => b ? Math.round(a / b * 100) : '';

export function lernCsv(lern) {
  const rows = [];
  for (const [d, x] of Object.entries(lern.days || {}).sort())
    rows.push(['Lernzeit', d, '', x.ok, x.tasks, pct(x.ok, x.tasks), Math.round((x.sec || 0) / 60)]);
  for (const [c, x] of Object.entries(lern.stats || {}))
    rows.push(['Übung', '', c, x.ok, x.n, pct(x.ok, x.n), '']);
  for (const x of lern.exams || [])
    rows.push(['Prüfung', x.d, x.code, x.got, x.tot, x.p, '']);
  for (const x of lern.situ || [])
    rows.push(['Situationsaufgabe', x.d, x.teil, '', '', x.p, '']);
  return [KOPF, ...rows].map(r => r.map(zelle).join(';')).join('\r\n') + '\r\n';
}
