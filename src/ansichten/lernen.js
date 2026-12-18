function renderLernen(){
  const sel = lern.cats || ALL_CATS;
  const chs = (lern.chs || []).map(id => CHAPTERS.findIndex(c => c.id === id)).filter(i => i >= 0);
  const chList = GROUPS.map(([g], gi) => { const cs = CHAPTERS.filter(c => c.g === gi).map(c => [c, chCount(c.i)]).filter(([, n]) => n[0] + n[1] + n[2] > 0); if (!cs.length) return '';
    return `<div class="chgrp"><b>${esc(g)}</b>${cs.map(([c, n]) => `<button class="chip" data-ch="${c.i}" aria-pressed="${chs.includes(c.i)}">${c.i + 1}. ${esc(c.t)}<span>${[n[0] ? n[0] + ' Formeln' : '', n[1] ? n[1] + ' Bilder' : '', n[2] ? n[2] + ' Fragen' : ''].filter(Boolean).join(' · ')}</span></button>`).join('')}</div>`; }).join('');
  const weak = ALL_CATS.filter(c => lern.stats[c] && lern.stats[c].n >= 3 && lern.stats[c].ok / lern.stats[c].n < 0.7);
  const d = dayRec(), mins = Math.floor(d.sec / 60);
  const week = [...Array(7)].map((_, k) => { const x = new Date(); x.setDate(x.getDate() - 6 + k); const key = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); return [x.toLocaleDateString('de-DE', { weekday: 'short' }), Math.floor(((lern.days[key] || {}).sec || 0) / 60)]; });
  const wmax = Math.max(lern.goal, ...week.map(w => w[1]));
  let streak = 0; for (let k = 0; k < 400; k++){ const x = new Date(); x.setDate(x.getDate() - k); const key = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); const r = lern.days[key]; if (r && (r.tasks || r.sec >= 60)) streak++; else if (k > 0) break; }
  $('#main').innerHTML = `<div class="crumb">Lernen</div><h2>Lernen und Üben</h2>
  <p class="lead">Zufällige Aufgaben aus den ${F.length} Rechner-Formeln und den Zeichnungen der Sammlung, mit Lösungsweg. Der Timer zählt deine Lernzeit; Fortschritt und Schwächen werden in diesem Browser gespeichert.</p>
  <div class="lgrid">
   <section class="card"><h3>Übung starten</h3>
    <div class="lbl2">Themen</div>
    <div class="chiprow ${chs.length ? 'off' : ''}" id="lcats">${ALL_CATS.map(c => `<button class="chip" data-c="${esc(c)}" aria-pressed="${sel.includes(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="chiprow"><button class="chip" id="lall">Alle</button><button class="chip" id="lnone">Keine</button></div>
    <div class="lbl2">Oder genauer: nach Kapitel</div>
    <details class="chsel" id="lchd" ${chs.length ? 'open' : ''}><summary id="lchs">${chs.length ? chs.length + ' Kapitel gewählt' : 'Kapitel auswählen'}</summary>
     <p class="chnote" id="lchn">${chs.length ? 'Die Kapitel-Auswahl ist aktiv, die Themen oben werden dafür nicht verwendet.' : 'Wählst du Kapitel, kommen die Aufgaben nur aus diesen Kapiteln.'}</p>
     <input class="chq" id="lchq" placeholder="Kapitel suchen, z. B. Zahnrad, Kosten …" autocomplete="off">
     <div id="lchl">${chList}</div>
     <div class="chiprow" style="margin-top:8px"><button class="chip" id="lchclr">Kapitelauswahl leeren</button></div>
    </details>
    <div class="lbl2">Anzahl Aufgaben</div>
    <div class="chiprow" id="lnum">${[5, 10, 20, 30].map(n => `<button class="chip" data-n="${n}" aria-pressed="${n === lern.n}">${n}</button>`).join('')}</div>
    <div class="row2"><button class="btn" id="lstart">Übung starten</button>${weak.length ? `<button class="btn ghost" id="lweak">Schwächen üben (${weak.length})</button>` : ''}</div>
    <div class="row2"><a class="btn ghost" href="#pruefung" style="display:flex;align-items:center;justify-content:center;text-decoration:none">${exam && !exam.done ? 'Laufende Prüfung fortsetzen' : 'Prüfung simulieren (Punkteschlüssel)'}</a></div>
    ${FA.length ? `<div class="row2"><a class="btn ghost" href="#situ" style="display:flex;align-items:center;justify-content:center;text-decoration:none">Situationsaufgaben im Prüfungsschema (${FA.length})</a></div>` : ''}
    ${(() => { const m = Object.entries(lern.miss || {}).map(([id, v]) => [CHAPTERS.find(c => c.id === id), v.got / v.tot]).filter(x => x[0] && x[1] < 0.7).sort((a, b) => a[1] - b[1]).slice(0, 5); return m.length ? `<p class="note2">Aus Situationsaufgaben wiederholen: ${m.map(([c, p]) => `<a href="#${c.id}">${esc(c.t)} (${Math.round(p * 100)} %)</a>`).join(' · ')}</p>` : ''; })()}
    ${sess && sess.i < sess.qs.length ? `<p class="note2"><a href="#ueben">Laufende Übung fortsetzen (Aufgabe ${sess.i + 1} von ${sess.qs.length})</a></p>` : ''}
   </section>
   <section class="card"><h3>Lerntimer</h3>
    <div class="tmode" id="tmode"></div>
    <div class="clock" id="tclock">25:00</div>
    <div class="row2 c"><button class="btn" id="tgo">Start</button><button class="btn ghost" id="treset">Zurücksetzen</button></div>
    <div class="lbl2">Rhythmus (Lernen / Pause in Minuten)</div>
    <div class="chiprow" id="tpre">${[[25, 5], [45, 10], [15, 3], [50, 10]].map(([w, b]) => `<button class="chip" data-w="${w}" data-b="${b}" aria-pressed="${w === lern.work && b === lern.brk}">${w} / ${b}</button>`).join('')}</div>
    <div class="lbl2">Heute: <b id="tmin">${mins}</b> von ${lern.goal} min Tagesziel</div>
    <div class="bar"><i id="tbar" style="width:${Math.min(100, mins / lern.goal * 100)}%"></i></div>
    <div class="chiprow" id="tgoal" style="margin-top:8px">${[30, 60, 90, 120].map(g => `<button class="chip" data-g="${g}" aria-pressed="${g === lern.goal}">Ziel ${g} min</button>`).join('')}</div>
   </section>
   <section class="card"><h3>Fortschritt</h3>
    <div class="kpis"><div><b>${streak}</b><span>Tage in Folge</span></div><div><b>${d.tasks}</b><span>Aufgaben heute</span></div><div><b>${d.tasks ? Math.round(d.ok / d.tasks * 100) + ' %' : '–'}</b><span>richtig heute</span></div></div>
    <div class="lbl2">Lernzeit der letzten 7 Tage</div>
    <div class="week">${week.map(w => `<div><i style="height:${Math.max(2, w[1] / wmax * 100)}%" title="${w[1]} min"></i><span>${esc(w[0])}</span></div>`).join('')}</div>
    <div class="lbl2" style="margin-top:12px">Trefferquote nach Thema</div>
    ${ALL_CATS.map(c => { const s = lern.stats[c]; const p = s && s.n ? Math.round(s.ok / s.n * 100) : null; return `<div class="statrow"><span>${esc(c)}</span><div class="bar"><i style="width:${p || 0}%;background:${p === null ? 'transparent' : p >= 80 ? '#228c40' : p >= 60 ? '#e0a800' : '#bf1f26'}"></i></div><span class="small">${p === null ? '–' : p + ' %'}</span></div>`; }).join('')}
    <button class="chip" id="lcsv" style="margin-top:10px">Ergebnisse als CSV</button> <button class="chip" id="ljson" style="margin-top:10px">Sicherung speichern</button> <label class="chip" style="margin-top:10px;cursor:pointer">Sicherung laden<input type="file" id="limp" accept="application/json,.json" hidden></label> <button class="chip" id="lclear" style="margin-top:10px">Fortschritt löschen</button>
   </section>
  </div>`;
  const cats = () => [...document.querySelectorAll('#lcats .chip')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.c);
  document.querySelectorAll('#lcats .chip').forEach(b => b.onclick = () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); lern.cats = cats(); saveL(); });
  $('#lall').onclick = () => { lern.cats = ALL_CATS.slice(); saveL(); renderLernen(); };
  $('#lnone').onclick = () => { lern.cats = []; saveL(); renderLernen(); };
  document.querySelectorAll('#lnum .chip').forEach(b => b.onclick = () => { lern.n = +b.dataset.n; saveL(); document.querySelectorAll('#lnum .chip').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
  const chUpd = () => { const n = lern.chs.length; $('#lchs').textContent = n ? n + ' Kapitel gewählt' : 'Kapitel auswählen'; $('#lcats').classList.toggle('off', n > 0); $('#lchn').textContent = n ? 'Die Kapitel-Auswahl ist aktiv, die Themen oben werden dafür nicht verwendet.' : 'Wählst du Kapitel, kommen die Aufgaben nur aus diesen Kapiteln.'; };
  lern.chs = chs.map(i => CHAPTERS[i].id);
  document.querySelectorAll('#lchl .chip').forEach(b => b.onclick = () => { const i = +b.dataset.ch, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); const id = CHAPTERS[i].id; lern.chs = on ? [...new Set(lern.chs.concat(id))] : lern.chs.filter(x => x !== id); saveL(); chUpd(); });
  $('#lchclr').onclick = () => { lern.chs = []; saveL(); document.querySelectorAll('#lchl .chip').forEach(b => b.setAttribute('aria-pressed', 'false')); chUpd(); };
  $('#lchq').addEventListener('input', e => { const v = e.target.value.trim().toLowerCase(); document.querySelectorAll('#lchl .chgrp').forEach(g => { let any = false; g.querySelectorAll('.chip').forEach(b => { const m = !v || b.textContent.toLowerCase().includes(v); b.hidden = !m; any = any || m; }); g.hidden = !any; }); });
  $('#lstart').onclick = () => { if (lern.chs.length) return startSession([], lern.n, null, lern.chs.map(id => CHAPTERS.findIndex(c => c.id === id))); const c = cats(); if (!c.length){ $('#lstart').textContent = 'Bitte mindestens ein Thema wählen'; return; } startSession(c, lern.n); };
  if ($('#lweak')) $('#lweak').onclick = () => startSession(weak, lern.n);
  $('#lcsv').onclick = () => { const u = URL.createObjectURL(new Blob(['\ufeff' + lernCsv(lern)], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = 'lernergebnisse-' + today() + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
  $('#ljson').onclick = () => { const u = URL.createObjectURL(new Blob([JSON.stringify({ fsm: 1, lern, fav: ui.fav })], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'lernstand-' + today() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
  $('#limp').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    // Datei ist fremde Eingabe: Größe begrenzen, __proto__ entfernen, danach läuft dieselbe Prüfung wie beim Laden aus dem Browser (fixLern)
    f.size > 1e6 ? toast('Datei zu groß') : f.text().then(t => { let o; try { o = JSON.parse(t, (k, v) => k === '__proto__' ? undefined : v); } catch (x) {}
      if (!o || o.fsm !== 1 || !o.lern || typeof o.lern !== 'object' || Array.isArray(o.lern)) return toast('Datei nicht erkannt');
      if (!confirm('Aktuellen Lernstand durch die Sicherung ersetzen?')) return;
      lern = { stats: {}, days: {}, goal: 60, work: 25, brk: 5, cats: null, n: 10, timer: { mode: 'work', end: null, left: null } };
      Object.assign(lern, o.lern); lern.timer = { mode: 'work', end: null, left: null }; fixLern(); saveL();
      ui.fav = (Array.isArray(o.fav) ? o.fav : []).filter(k => typeof k === 'string' && itemOf(k)); saveU(); renderLernen(); toast('Lernstand geladen'); }); };
  $('#lclear').onclick = () => { if (confirm('Gesamten Lernfortschritt in diesem Browser löschen?')){ lern.stats = {}; lern.days = {}; lern.exams = []; lern.situ = []; saveL(); renderLernen(); } };
  document.querySelectorAll('#tpre .chip').forEach(b => b.onclick = () => { lern.work = +b.dataset.w; lern.brk = +b.dataset.b; if (!lern.timer.end){ lern.timer = { mode: 'work', end: null, left: null }; } saveL(); renderLernen(); });
  document.querySelectorAll('#tgoal .chip').forEach(b => b.onclick = () => { lern.goal = +b.dataset.g; saveL(); renderLernen(); });
  $('#tgo').onclick = () => { const T = lern.timer; if (T.end){ T.left = Math.max(0, Math.round((T.end - Date.now()) / 1000)); T.end = null; } else { T.end = Date.now() + 1000 * (T.left != null ? T.left : (T.mode === 'work' ? lern.work : lern.brk) * 60); T.left = null; lern.counted = Date.now(); } saveL(); tick(); };
  $('#treset').onclick = () => { lern.timer = { mode: 'work', end: null, left: null }; saveL(); tick(); };
  tick();
}

function renderUeben(){
  if (!sess){ location.hash = 'lernen'; return; }
  if (sess.i >= sess.qs.length) return renderErgebnis();
  const q = sess.qs[sess.i], n = sess.qs.length, okc = sess.qs.filter(x => x.done && x.okk).length;
  let body = '';
  if (q.type === 'calc'){
    const [id, name, cat, vars, g, forms] = q.f, tv = vars[q.ti], sa = saOf(q);
    body = `<div class="qmeta">${esc(cat)} · ${sa ? 'Sachaufgabe' + (q.done ? ' · ' + name : '') : name}</div>
     ${sa ? `<p class="qtxt sm">${saFill(sa, q.f, q.vals)}</p><p class="small">Gesucht: <b>${tv[1]}</b>${unitOf(tv) ? ' in ' + esc(unitOf(tv)) : ''}</p>` : `<p class="qtxt">Berechne <b>${tv[1]}</b>${unitOf(tv) ? ' in ' + esc(unitOf(tv)) : ''}.</p>`}
     <div class="given" ${sa && !q.hint && !q.done ? 'hidden' : ''}>${vars.map((v, i) => i === q.ti ? '' : `<span>${v[1]} = ${esc(fmt(q.vals[i]))} ${esc(unitOf(v))}</span>`).join('')}</div>
     ${q.hint || q.done ? `<div class="hintbox">Formel: <b>${forms[vars[0][0]]}</b> → umgestellt: <b>${forms[tv[0]]}</b></div>` : ''}
     <div class="ans"><label for="qa" class="lbl2" style="margin:0">${tv[1]} =</label><div class="u"><input id="qa" inputmode="decimal" autocomplete="off" ${q.done ? 'disabled' : ''} value="${q.ans != null ? esc(String(q.ans).replace('.', ',')) : ''}"><span>${esc(unitOf(tv))}</span></div>
      ${q.done ? '' : `<button class="btn" id="qcheck">Prüfen</button><button class="btn ghost" data-ask="hint">Hinweis vom Tutor</button>${q.hint ? '' : `<button class="btn ghost" id="qhint">${sa ? 'Tipp: Formel und Werte zeigen' : 'Tipp: Formel zeigen'}</button>`}<button class="chip" id="qskip">Lösung zeigen</button>`}</div>
     ${q.done ? `<div class="fb ${q.okk ? 'ok' : 'no'}"><b>${q.okk ? 'Richtig!' : (q.ans == null ? 'Lösung' : 'Leider nicht richtig.')}</b>
       <ol><li>Grundformel: <b>${forms[vars[0][0]]}</b></li>${vars[0][0] !== tv[0] ? `<li>Nach ${tv[1]} umstellen: <b>${forms[tv[0]]}</b></li>` : ''}<li>Werte einsetzen: ${vars.map((v, i) => i === q.ti ? '' : `${v[1]} = ${esc(fmt(q.vals[i]))} ${esc(unitOf(v))}`).filter(Boolean).join('; ')}</li><li>Ergebnis: <b>${tv[1]} = ${esc(fmt(q.r))} ${esc(unitOf(tv))}</b>${q.ans != null && !q.okk ? ` (deine Antwort: ${esc(fmt(q.ans))})` : ''}</li></ol>
       <a href="#rechner-${id}" id="qopen">Im Rechner nachvollziehen</a> · <a href="#" data-ask="task">Tutor fragen</a>${chOf(q.f) ? ` · <a href="#${chOf(q.f).id}">Kapitel ${chOf(q.f).i + 1} öffnen</a>` : ''}</div>` : ''}`;
  } else if (q.type === 'wis'){
    const w = q.w, ch = CHAPTERS[q.c];
    body = `<div class="qmeta">Wissensfragen · ${esc(ch.t)}</div><p class="qtxt sm">${esc(w[2])}</p>` + (w[1] === 'mc'
      ? `<div class="opts one">${q.opts.map((o, k) => `<button data-k="${k}" ${q.done ? 'disabled' : ''} class="${q.done ? (o === q.cap ? 'right' : (q.ans === o ? 'wrong' : '')) : ''}">${esc(o)}</button>`).join('')}</div>
        ${q.done ? `<div class="fb ${q.okk ? 'ok' : 'no'}"><b>${q.okk ? 'Richtig!' : 'Richtig wäre: ' + esc(q.cap)}</b><p style="margin:6px 0">${esc(w[5])}</p><a href="#${ch.id}">Im Kapitel nachsehen</a> · <a href="#" data-ask="task">Tutor fragen</a></div>` : ''}`
      : `<textarea class="wtxt" id="wtxt" placeholder="Deine Antwort in Stichpunkten (optional) …" ${q.done ? 'disabled' : ''}>${esc(q.txt || '')}</textarea>
        ${q.shown || q.done ? `<div class="fb ${q.done ? (q.okk ? 'ok' : 'no') : 'mus'}"><b>Musterantwort</b><ul>${w[5].split(' · ').map(s => `<li>${esc(s)}</li>`).join('')}</ul>${q.done ? `<a href="#${ch.id}">Im Kapitel nachsehen</a>` : `<div class="row2"><span class="small">Hast du das gewusst?</span><button class="btn" id="wyes">Gewusst</button><button class="btn ghost" id="wno">Nicht gewusst</button>${(q.txt || '').trim() ? '<button class="chip" data-ask="judge">Antwort von der KI bewerten lassen</button>' : ''}</div>`}</div>`
          : `<div class="row2"><button class="btn" id="wshow">Musterantwort zeigen</button></div>`}`);
  } else {
    body = `<div class="qmeta">Bildfragen · ${esc(CHAPTERS[q.q.c].t)}</div><p class="qtxt">Was zeigt diese Zeichnung?</p>
     <div class="qfig">${q.q.svg}</div>
     <div class="opts">${q.opts.map((o, k) => `<button data-k="${k}" ${q.done ? 'disabled' : ''} class="${q.done ? (o === q.q.cap ? 'right' : (q.ans === o ? 'wrong' : '')) : ''}">${esc(o)}</button>`).join('')}</div>
     ${q.done ? `<div class="fb ${q.okk ? 'ok' : 'no'}"><b>${q.okk ? 'Richtig!' : 'Richtig wäre: ' + esc(q.q.cap)}</b> · <a href="#${CHAPTERS[q.q.c].id}">Im Kapitel nachsehen</a></div>` : ''}`;
  }
  $('#main').innerHTML = `<div class="crumb">Lernen · Übung</div>
   <div class="qcard card">
    <div class="qtop"><span>Aufgabe ${sess.i + 1} von ${n}</span><span>${okc} richtig</span></div><div class="segs" aria-hidden="true">${sess.qs.map((x, j) => `<i class="${x.done ? (x.okk ? 'y' : 'n') : j === sess.i ? 'c' : ''}"></i>`).join('')}</div>
    <div class="bar" style="margin-bottom:14px"><i style="width:${sess.i / n * 100}%"></i></div>
    ${body}
    <div class="row2" style="margin-top:16px">${q.done ? `<button class="btn" id="qnext">${sess.i + 1 < n ? 'Nächste Aufgabe' : 'Auswertung'}</button>` : ''}<button class="chip" id="qquit">Übung beenden</button></div>
   </div>`;
  const finish = (ok, ans) => { q.done = true; q.okk = ok; q.ans = ans; record(q, ok); renderUeben(); const nx = $('#qnext'); if (nx) nx.focus(); };
  if (q.type === 'calc' && !q.done){
    const inp = $('#qa'); inp.focus();
    const check = () => { const a = num(inp.value); if (!isFinite(a)){ inp.setCustomValidity('Bitte eine Zahl eingeben'); inp.reportValidity(); return; } finish(Math.abs(a - q.r) <= Math.max(0.01 * Math.abs(q.r), 1e-9), a); };
    $('#qcheck').onclick = check;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    if ($('#qhint')) $('#qhint').onclick = () => { q.hint = true; q.ans = num(inp.value); if (!isFinite(q.ans)) q.ans = null; renderUeben(); };
    $('#qskip').onclick = () => finish(false, null);
  }
  if (q.type === 'wis' && !q.done){
    if (q.w[1] === 'mc') document.querySelectorAll('.opts button').forEach(b => b.onclick = () => { const o = q.opts[+b.dataset.k]; finish(o === q.cap, o); });
    else { const ta = $('#wtxt'); ta.addEventListener('input', () => { q.txt = ta.value; }); if (!q.shown) ta.focus();
      if ($('#wshow')) $('#wshow').onclick = () => { q.txt = ta.value; q.shown = true; renderUeben(); };
      if ($('#wyes')) $('#wyes').onclick = () => finish(true, q.txt || '');
      if ($('#wno')) $('#wno').onclick = () => finish(false, q.txt || ''); }
  }
  if (q.type === 'fig' && !q.done) document.querySelectorAll('.opts button').forEach(b => b.onclick = () => { const o = q.opts[+b.dataset.k]; finish(o === q.q.cap, o); });
  if ($('#qopen')) $('#qopen').onclick = () => { const vars = q.f[3]; store[q.f[0]] = Object.fromEntries(vars.map((v, i) => [v[0], i === q.ti ? q.r : q.vals[i]])); store[q.f[0]]._t = vars[q.ti][0]; save(); };
  if ($('#qnext')) $('#qnext').onclick = () => { sess.i++; renderUeben(); window.scrollTo(0, 0); };
  $('#qquit').onclick = () => { sess.qs = sess.qs.filter(x => x.done); if (!sess.qs.length){ sess = null; location.hash = 'lernen'; return; } sess.i = sess.qs.length; renderUeben(); };
}
function renderErgebnis(){
  const qs = sess.qs, ok = qs.filter(q => q.okk).length, p = Math.round(ok / qs.length * 100), min = Math.max(1, Math.round((Date.now() - sess.t0) / 60000));
  const by = {}; qs.forEach(q => { by[q.cat] = by[q.cat] || [0, 0]; by[q.cat][1]++; if (q.okk) by[q.cat][0]++; });
  const wrong = qs.filter(q => !q.okk);
  const note = noteOf(p);
  $('#main').innerHTML = `<div class="crumb">Lernen · Auswertung</div><h2>${p} % richtig</h2>
   <p class="lead">${ok} von ${qs.length} Aufgaben richtig in etwa ${min} min. Nach dem Punkteschlüssel wäre das „${note}“.</p>
   <div class="lgrid"><section class="card"><h3>Nach Thema</h3>${Object.entries(by).map(([c, [a, b]]) => `<div class="statrow"><span>${esc(c)}</span><div class="bar"><i style="width:${a / b * 100}%;background:${a / b >= 0.8 ? '#228c40' : a / b >= 0.6 ? '#e0a800' : '#bf1f26'}"></i></div><span class="small">${a}/${b}</span></div>`).join('')}</section>
   <section class="card"><h3>Wie weiter?</h3><div class="row2" style="flex-direction:column;align-items:stretch">
    ${wrong.length ? `<button class="btn" id="rwrong">Falsche Aufgaben wiederholen (${wrong.length})</button>` : ''}
    <button class="btn ${wrong.length ? 'ghost' : ''}" id="rnew">Neue Übung mit gleichen Themen</button>
    <a class="btn ghost" href="#lernen" style="display:flex;align-items:center;justify-content:center;text-decoration:none">Zur Lern-Übersicht</a></div></section></div>`;
  const cats = [...new Set(qs.map(q => q.cat))];
  if ($('#rwrong')) $('#rwrong').onclick = () => startSession(cats, wrong.length, wrong);
  $('#rnew').onclick = () => startSession(sess.cats && sess.cats.length ? sess.cats : cats, qs.length, null, sess.chs);
}

