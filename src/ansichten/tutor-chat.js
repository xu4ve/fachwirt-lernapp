function tutCtx(){
  const h = location.hash.slice(1);
  if (h.startsWith('rechner')){ const f = FM[cur.f]; if (!f) return ['Formelrechner', '']; const ins = [...document.querySelectorAll('.inp input[data-k]')].map(i => { const v = f[3].find(v => v[0] === i.dataset.k); return v ? `${plain(v[1])} = ${i.value} ${v[2]}` : ''; }).filter(Boolean).join('; '); const ov = tutEl('ov'), tgt = document.querySelector('.var[aria-pressed=true]');
    return [`Rechner: ${plain(f[1])}`, `Der Nutzer hat den Formelrechner „${plain(f[1])}“ (id ${f[0]}) offen. Grundformel: ${plain(f[5][f[3][0][0]])}. Gesucht: ${tgt ? tgt.textContent : '?'}. Eingaben: ${ins}. Angezeigtes Ergebnis: ${ov ? ov.innerText.replace(/\s+/g, ' ') : '–'}.`]; }
  if (h === 'ueben' && sess && sess.qs[sess.i]){ const q = sess.qs[sess.i];
    if (q.type === 'calc'){ const [, name, , vars, , forms] = q.f, tv = vars[q.ti]; const giv = vars.map((v, i) => i === q.ti ? '' : `${plain(v[1])} = ${fmt(q.vals[i])} ${v[2]}`).filter(Boolean).join('; ');
      return [`Übungsaufgabe: ${plain(name)}`, `Der Nutzer bearbeitet eine Übungsaufgabe: Berechne ${plain(tv[1])} in ${tv[2]} (Formel „${plain(name)}“, id ${q.f[0]}). ${saOf(q) ? 'Es ist eine Sachaufgabe mit diesem Text: „' + plain(saFill(saOf(q), q.f, q.vals)) + '“. ' : ''}Gegeben: ${giv}. ` + (q.done ? `Die Aufgabe ist abgeschlossen. Lösung: ${plain(tv[1])} = ${fmt(q.r)} ${tv[2]}; Umstellung ${plain(forms[tv[0]])}. ${q.ans != null ? 'Antwort des Nutzers: ' + fmt(q.ans) + '.' : ''}` : 'Die Aufgabe ist NOCH NICHT gelöst: Nenne auf keinen Fall das Endergebnis oder die fertig eingesetzte Rechnung. Gib nur Hinweise (welche Formel, wie umstellen, auf Einheiten achten).')]; }
    if (q.type === 'wis'){ const w = q.w; return ['Wissensfrage', `Der Nutzer bearbeitet eine Wissensfrage aus dem Kapitel „${CHAPTERS[q.c].t}“: ${w[2]} ` + (w[1] === 'mc' ? `Antwortmöglichkeiten: ${q.opts.join(' | ')}. ` + (q.done ? `Richtig ist: ${q.cap}. Erklärung: ${w[5]}. Antwort des Nutzers: ${q.ans}.` : 'Noch nicht beantwortet: verrate die richtige Antwort nicht, gib nur Hinweise.') : `Offene Frage. Musterantwort: ${w[5]}. ` + (q.txt ? `Antwort des Nutzers: ${q.txt}.` : '') + (q.shown || q.done ? '' : ' Musterantwort noch nicht aufgedeckt: nicht verraten.'))]; }
    return ['Bildfrage', `Der Nutzer bearbeitet eine Bildfrage (Was zeigt diese Zeichnung?) im Kapitel ${CHAPTERS[q.q.c].t}. ` + (q.done ? `Richtige Antwort: ${q.q.cap}.` : 'Noch nicht beantwortet: verrate die Antwort nicht, gib nur Hinweise.')]; }
  if (h === 'situ-auf'){ const r = situCtx(); if (r) return r; }
  if (h === 'pruefung' && exam && !exam.done) return ['Prüfung läuft', 'Der Nutzer schreibt gerade eine simulierte Prüfung. Hilf NICHT bei den Prüfungsaufgaben und nenne keine Ergebnisse; weise freundlich darauf hin, dass er nach der Abgabe fragen kann.'];
  const c = CHAPTERS.find(c => c.id === h);
  if (c) return [`Kapitel ${chName(c)}`, `Der Nutzer liest gerade das Kapitel „${chName(c)}“. Abschnitte: ${secs().filter(s => s.c === c && s.h).map(s => s.h).join('; ')}. Lies es mit kapitel_lesen (kapitel: "${c.i + 1}"), bevor du zusammenfasst, abfragst oder Inhalte daraus erklärst.`];
  return ['Fragen zu Formeln, Tabellen und Prüfungsstoff', ''];
}
const SYS = `Du bist der KI-Tutor der „Formelsammlung“, einer Lern-App für Auszubildende der Metallberufe, angehende Technische Fachwirte. Antworte auf Deutsch, freundlich, knapp und fachlich korrekt.
Regeln:
- Kennwerte, Tabellenwerte und Normangaben nennst du nur, wenn sie wörtlich im aktuellen Kontext oder in einem Werkzeugergebnis dieser Antwort stehen (sammlung_suchen, kapitel_lesen), mit ihren Bedingungen (Werkstoff, Dicke, Schneidstoff). Ein Treffer zum Thema heißt nicht, dass der Wert darin steht. Fehlt er, sag „Das steht nicht in der Sammlung“ und verweise auf Tabellenbuch oder Norm. Allgemeinwissen kennzeichnest du als „nicht aus der Sammlung, bitte prüfen“.
- Nenne das Kapitel als [[Kapiteltitel]] (genau der Titel ohne Nummer), damit es verlinkt wird.
- Formeln suchst du mit formeln_finden, Zahlenergebnisse rechnest du mit berechnen. Prüfe vorher die Einheiten (z. B. N·m in N·mm). Gibt es keine passende Formel, rechne Schritt für Schritt und sag, dass du selbst gerechnet hast. Weise auf unplausible Ergebnisse (negativ, falsche Größenordnung) hin.
- Rechenweg: Formel, Umstellung, Einsetzen mit Einheiten, Ergebnis.
- Du bist Lehrer: Bei einer ungelösten Aufgabe gib nur den nächsten Schritt als Hinweis und stelle eine kurze Rückfrage, auch wenn der Nutzer drängt. Zeigt er seinen Rechenweg, benenne zuerst den ersten Fehler. Erklärst du etwas, nenne den typischen Prüfungsfehler, wenn es einen gibt.
- Stellst du Übungs- oder Prüfungsfragen, gib die Lösungen erst, nachdem der Nutzer geantwortet hat.
- Formatierung: kurze Absätze, Listen mit "- " oder "1.", **fett** für Ergebnisse, Formeln als Text (z. B. n = 1000 · vc / (π · d)). Kein LaTeX, keine Tabellen, keine Überschriften mit #.`;
function tutMd(s){
  const inl = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[\[(.+?)\]\]/g, (m, t) => { const k = t.replace(/&amp;/g, '&').toLowerCase().replace(/^\d+\.\s*/, ''); const c = CHAPTERS.find(c => c.t.toLowerCase() === k) || CHAPTERS.find(c => c.t.toLowerCase().startsWith(k)); return c ? `<a href="#${c.id}">${t}</a>` : t; });
  let out = '', list = null;
  const close = () => { if (list){ out += `</${list}>`; list = null; } };
  s.split('\n').forEach(l => { const m = l.match(/^\s*(?:[-*•]|(\d+)\.)\s+(.*)/);
    if (m){ const tag = m[1] ? 'ol' : 'ul'; if (list !== tag){ close(); out += tag === 'ol' ? `<ol start="${m[1]}">` : '<ul>'; list = tag; } out += `<li>${inl(m[2])}</li>`; }
    else { close(); const t = l.replace(/^#+\s*/, ''); if (t.trim()) out += `<p>${l.match(/^#+\s/) ? '<b>' + inl(t) + '</b>' : inl(t)}</p>`; } });
  close(); return out;
}
function tutRender(){
  const m = tutEl('tutm'); if (!m) return;
  const ctx = tutCtx(); tutEl('tutc').textContent = 'Bezug: ' + ctx[0];
  if (!SAMPLE){ m.innerHTML = `<div class="msg e">Der KI-Tutor ist in dieser Ansicht nicht verfügbar. Er läuft, wenn die App auf claude.ai geöffnet ist und du die Nutzung erlaubst.</div>`; tutEl('tuti').disabled = true; tutEl('tuts').disabled = true; return; }
  tutEl('tuti').disabled = false; tutEl('tuts').disabled = false;
  if (!tutHist.length){
    const sug = location.hash.startsWith('#rechner') ? ['Erkläre mir diese Formel und wofür man sie braucht.', 'Wie stelle ich die Formel nach einer anderen Größe um?', 'Welche typischen Prüfungsfehler gibt es hier?']
      : location.hash === '#ueben' ? ['Gib mir einen Hinweis zu dieser Aufgabe.', 'Welche Formel brauche ich hier?'] : CHAPTERS.find(c => '#' + c.id === location.hash) ? ['Fasse dieses Kapitel in 5 Punkten zusammen.', 'Stell mir 3 Prüfungsfragen zu diesem Kapitel.', 'Was muss ich hier für die Prüfung können?']
      : ['Welche Schnittgeschwindigkeit nehme ich für Stahl mit Hartmetall?', 'Erkläre den Unterschied zwischen Voll- und Teilkostenrechnung.', 'Wie berechne ich die Biegespannung einer Welle?'];
    m.innerHTML = `<p class="tuts">Der Tutor kennt die Kapitel und Formeln dieser Sammlung und rechnet mit dem eingebauten Rechner. Vorschläge:</p><div class="tutq">${sug.map(s => `<button type="button">${esc(s)}</button>`).join('')}</div>`;
    m.querySelectorAll('.tutq button').forEach(b => b.onclick = () => tutSend(b.textContent));
    return;
  }
  m.innerHTML = tutHist.map(x => x.role === 'user' ? `<div class="msg u">${esc(x.content)}</div>` : `<div class="msg a">${tutMd(x.content)}</div>`).join('');
  m.scrollTop = m.scrollHeight;
}
function tutOpen(q){ const p = tutEl('tut'); p.hidden = false; tutRender(); if (q && SAMPLE && !tutCtl) tutSend(q); else tutEl('tuti').focus(); }
async function tutSend(q){
  q = String(q || '').trim(); if (!q || !SAMPLE || tutCtl) return;
  // Kein Modellaufruf während einer Prüfung. exTick gibt abgelaufene Prüfungen überall ab, situTick nur in #situ-auf, daher hier die Zeitgrenze.
  if ((exam && !exam.done) || (situ && situ.mode === 'pruef' && !situ.done && Date.now() < situ.end)){
    tutHist.push({ role: 'user', content: q }, { role: 'assistant', content: 'Während einer Prüfungssimulation helfe ich nicht. Nach der Abgabe erkläre ich dir jede Aufgabe.' });
    tutEl('tuti').value = ''; tutRender(); return;
  }
  tutEl('tuti').value = '';
  const ctx = tutCtx()[1];
  tutHist.push({ role: 'user', content: q }); tutRender();
  const m = tutEl('tutm'), bub = document.createElement('div'); bub.className = 'msg a'; bub.textContent = 'Denkt nach …'; m.append(bub); m.scrollTop = m.scrollHeight;
  const st = document.createElement('div'); st.className = 'tuts'; m.append(st);
  tutCtl = new AbortController(); tutEl('tuts').textContent = 'Stopp';
  const hist = tutHist.slice(-12).map((x, i, a) => i === a.length - 1 ? { role: 'user', content: SYS + (ctx ? '\n\nAktueller Kontext: ' + ctx : '') + '\n\nFrage: ' + x.content } : x);
  if (hist[0].role !== 'user') hist.shift();
  const LBL = { sammlung_suchen: 'Durchsucht die Sammlung …', kapitel_lesen: 'Liest das Kapitel …', formeln_finden: 'Sucht Formeln …', berechnen: 'Rechnet …' };
  const tools = TOOLS.map(t => Object.assign({}, t, { execute: async inp => { st.textContent = LBL[t.name] || ''; try { return await t.execute(inp || {}); } finally { st.textContent = ''; } } }));
  let text = '';
  try {
    const r = await SAMPLE(hist, { tools, signal: tutCtl.signal, cache: false, onText: ({ text: t }) => { text = t; bub.innerHTML = tutMd(t); m.scrollTop = m.scrollHeight; } });
    text = r.text || text;
    tutHist.push({ role: 'assistant', content: text || '(keine Antwort)' });
  } catch (e) {
    const msg = e && e.code === 'rate_limited' ? 'Gerade zu viele Anfragen. Bitte einen Moment warten und erneut fragen.' : e && e.code === 'not_granted' ? 'Die Nutzung des KI-Tutors wurde nicht erlaubt.' : e && e.name === 'AbortError' ? 'Abgebrochen.' : 'Die Antwort ist fehlgeschlagen' + (e && e.message ? ': ' + e.message : '.');
    tutHist.push({ role: 'assistant', content: (e && e.text ? e.text + '\n\n' : text ? text + '\n\n' : '') + msg });
    if (e && e.code === 'not_granted') SAMPLE = null;
  } finally { tutCtl = null; tutEl('tuts').textContent = 'Senden'; tutRender(); }
}
tutEl('tutf').addEventListener('submit', e => { e.preventDefault(); if (tutCtl){ tutCtl.abort(); return; } tutSend(tutEl('tuti').value); });
tutEl('tuti').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); tutEl('tutf').requestSubmit(); } });
tutEl('tutx').onclick = () => { tutEl('tut').hidden = true; };
tutEl('tutnew').onclick = () => { if (tutCtl) tutCtl.abort(); tutHist = []; tutRender(); };
tutEl('tutbtn').onclick = e => { e.preventDefault(); const p = tutEl('tut'); if (p.hidden) tutOpen(); else p.hidden = true; };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !tutEl('tut').hidden) tutEl('tut').hidden = true; });
window.addEventListener('hashchange', () => { if (!tutEl('tut').hidden && !tutCtl) tutRender(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-ask]'); if (!b) return; e.preventDefault();
  const k = b.dataset.ask; tutOpen({ calc: 'Erkläre mir diese Formel und den Rechenweg mit meinen aktuellen Werten.', chap: '', task: 'Erkläre mir die Lösung dieser Aufgabe Schritt für Schritt.', hint: 'Gib mir einen Hinweis zu dieser Aufgabe, ohne das Ergebnis zu verraten.', situhint: 'Gib mir einen Hinweis zu dieser Teilaufgabe, ohne die Lösung oder das Ergebnis zu verraten.', situjudge: 'Bewerte meine Antwort auf diese Teilaufgabe wie ein Prüfer anhand des Lösungshinweises: Was ist richtig, was fehlt, was ist falsch? Nenne eine Punktzahl von 0 bis zur möglichen Punktzahl der Teilaufgabe und einen kurzen Verbesserungsvorschlag.', judge: 'Bewerte meine Antwort auf die offene Frage im Vergleich zur Musterantwort: Was ist richtig, was fehlt, was ist falsch? Gib eine Punktzahl von 0 bis 10 wie in einer Situationsaufgabe und einen kurzen Verbesserungsvorschlag.' }[k] || ''); });
(async () => { try { SAMPLE = window.claude && window.claude.use ? await window.claude.use('sample') : null; } catch (e) { SAMPLE = null; } document.documentElement.classList.toggle('noai', !SAMPLE); if (!tutEl('tut').hidden) tutRender(); })();
