/* ===== KI-Tutor ===== */
let SAMPLE = null, SECS = null, tutHist = [], tutCtl = null;
const tutEl = id => document.getElementById(id);
function secs(){
  if (SECS) return SECS; SECS = [];
  const txt = n => { const cl = n.cloneNode(true); if (cl.querySelectorAll){ cl.querySelectorAll('svg').forEach(s => s.remove()); cl.querySelectorAll('tr').forEach(tr => { tr.querySelectorAll('td,th').forEach(td => td.append(' | ')); tr.append('\n'); }); } return cl.textContent; };
  CHAPTERS.forEach(c => { const tp = document.createElement('template'); tp.innerHTML = c.h; let cur = { c, h: '', t: '' }; SECS.push(cur);
    [...tp.content.childNodes].forEach(n => { if (n.nodeName === 'H3'){ cur = { c, h: n.textContent.trim(), t: '' }; SECS.push(cur); } else cur.t += txt(n) + '\n'; }); });
  SECS.forEach(s => { s.t = s.t.replace(/[ \t ]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim(); s.lc = (s.c.t + ' ' + s.h + ' ' + s.t).toLowerCase(); });
  return SECS;
}
const chName = c => `${c.i + 1}. ${c.t}`;
const fPlain = f => ({ id: f[0], name: plain(f[1]), kategorie: f[2], groessen: f[3].map(v => ({ key: v[0], zeichen: plain(v[1]), einheit: v[2] })), formel: plain(f[5][f[3][0][0]] || ''), umstellungen: Object.fromEntries(Object.entries(f[5]).map(([k, v]) => [k, plain(v)])), kapitel: chOf(f) ? chName(chOf(f)) : null });
const TOOLS = [
  { name: 'sammlung_suchen', description: 'Volltextsuche in den Kapiteln der Formelsammlung (Tabellen, Kennwerte, Erklärungen). Liefert die passendsten Abschnitte mit Text. Immer nutzen, bevor Kennwerte, Normangaben oder Tabellenwerte genannt werden. Passt kein Treffer, mit anderem Fachwort erneut suchen (z. B. "Anziehdrehmoment" statt "Anzugsmoment").', inputSchema: { type: 'object', properties: { suchbegriffe: { type: 'string', description: 'Stichwörter, z. B. "Schnittgeschwindigkeit Stahl HM"' } }, required: ['suchbegriffe'] },
    execute: ({ suchbegriffe }) => { const ws = String(suchbegriffe).toLowerCase().split(/[^a-zäöüß0-9.]+/).map(w => w.replace(/^\.+|\.+$/g, '')).filter(w => w.length >= 2 && !/^(in|im|an|am|zu|um|bei|mit|von|der|die|das|und|für)$/.test(w)); if (!ws.length) return [];
      // Kurze Begriffe (Ra, M8, H7) zählen nur als ganzes Wort
      const cnt = (t, w) => w.length > 2 ? t.split(w).length - 1 : (t.match(new RegExp('(^|[^a-zäöüß0-9])' + w + '(?![a-zäöüß0-9])', 'g')) || []).length; return secs().map(s => { let sc = 0, hit = 0; const hd = (s.c.t + ' ' + s.h).toLowerCase(); ws.forEach(w => { const k = cnt(s.lc, w); if (k) hit++; sc += Math.min(k, 8) + (cnt(hd, w) ? 6 : 0); }); return [sc * hit * hit, s]; }).filter(a => a[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 5).map(([, s]) => ({ kapitel: chName(s.c), abschnitt: s.h || '(Einleitung)', text: s.t.slice(0, 3500) })); } },
  { name: 'kapitel_lesen', description: 'Liest ein Kapitel der Sammlung (Titel oder Nummer). Gibt Abschnitte und Text zurück. Unter nicht_enthalten genannte Abschnitte mit dem Parameter abschnitt nachladen.', inputSchema: { type: 'object', properties: { kapitel: { type: 'string' }, abschnitt: { type: 'string' } }, required: ['kapitel'] },
    execute: ({ kapitel, abschnitt }) => { const k = String(kapitel).toLowerCase().trim(), m = k.match(/^(?:kapitel\s*)?(\d+)(?:\.(?:\s.*)?)?$/);
      const c = m ? CHAPTERS[m[1] - 1] : k.length > 2 && (CHAPTERS.find(c => c.t.toLowerCase() === k) || CHAPTERS.find(c => c.t.toLowerCase().includes(k)));
      if (!c) throw new Error('Kapitel nicht gefunden');
      let ss = secs().filter(s => s.c === c);
      if (abschnitt){ ss = ss.filter(s => s.h.toLowerCase().includes(String(abschnitt).toLowerCase())); if (!ss.length) throw new Error('Abschnitt nicht gefunden'); }
      let text = ''; const rest = [];
      ss.forEach(s => { const b = (s.h ? '## ' + s.h + '\n' : '') + s.t + '\n'; if (!rest.length && (!text || text.length + b.length <= 9000)) text += b; else rest.push(s.h); });
      return { kapitel: chName(c), text, ...(rest.length && { nicht_enthalten: rest }) }; } },
  { name: 'formeln_finden', description: 'Sucht Rechnerformeln der Sammlung nach Name oder Stichwort. Liefert id, Größen mit Einheiten, Grundformel und alle Umstellungen.', inputSchema: { type: 'object', properties: { suche: { type: 'string' } }, required: ['suche'] },
    execute: ({ suche }) => { const ws = String(suche).toLowerCase().split(/\s+/).filter(w => w.length > 1 && !/^(aus|bei|mit|von|der|die|das|und|für|einer)$/.test(w));
      return F.map(f => { const s = (f[0] + ' ' + plain(f[1]) + ' ' + f[2]).toLowerCase(); return [ws.filter(w => s.includes(w)).length, f]; }).filter(a => a[0]).sort((a, b) => b[0] - a[0]).slice(0, 8).map(a => fPlain(a[1])); } },
  { name: 'berechnen', description: 'Rechnet eine Formel der Sammlung exakt aus (numerisch gelöst). werte: alle bekannten Größen als {key: Zahl} in den Einheiten der Formel; gesucht: key der gesuchten Größe. Für jedes Zahlenergebnis verwenden statt selbst zu rechnen.', inputSchema: { type: 'object', properties: { id: { type: 'string' }, werte: { type: 'object' }, gesucht: { type: 'string' } }, required: ['id', 'werte', 'gesucht'] },
    execute: ({ id, werte, gesucht }) => { const f = FM[id]; if (!f) throw new Error('Unbekannte Formel-id'); const vars = f[3], k = vars.findIndex(v => v[0] === gesucht); if (k < 0) throw new Error('Unbekannte gesuchte Größe'); const w = werte || {};
      // Komma-Strings nach deutscher Schreibweise, Punkt-Strings bleiben Dezimalzahlen; null und "" sind keine 0
      const z = x => String(x ?? '').includes(',') ? num(x) : String(x ?? '').trim() ? Number(x) : NaN;
      const vals = vars.map((v, i) => i === k ? v[3] : z(w[v[0]]));
      const miss = vars.filter((v, i) => i !== k && !isFinite(vals[i])).map(v => v[0] + ' [' + v[2] + ']'); if (miss.length) throw new Error('Es fehlen Zahlen für: ' + miss.join(', '));
      const r = solve(f[4], vals, k); if (!isFinite(r)) throw new Error('Keine Lösung gefunden'); return { ergebnis: +r.toPrecision(6), einheit: vars[k][2], umgestellt: plain(f[5][gesucht] || '') }; } }
];

