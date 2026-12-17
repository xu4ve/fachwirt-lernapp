/* ===== Prüfungsgenerator ===== */
const EXP = { T: ['Technik', ['Fertigung', 'Maschinenelemente', 'Mechanik', 'Festigkeit', 'Werkstoffe', 'Geometrie', 'Fluidtechnik', 'Wärme', 'Elektrotechnik', 'Automatisierung', 'Bildfragen', 'Wissensfragen', 'Wissensfragen'], 'Technischer Fachwirt: technische Qualifikationen'],
  W: ['Wirtschaft', ['Betrieb', 'Qualität, Kosten', 'Wissensfragen', 'Wissensfragen'], 'Technischer Fachwirt: Kosten, Kalkulation, Recht, Führung, Betrieb'],
  G: ['Gemischt', null, 'Alle Themen der Sammlung'] };
const EXD = { 30: 8, 60: 15, 90: 22, 120: 30 };
let exam = null, exSel = { p: 'T', m: 60 };
try { exam = JSON.parse(localStorage.getItem('fsm-exam') || 'null'); } catch (e) {}
const okQ = q => q && typeof q === 'object' && +q.pts > 0 && (q.got == null || isFinite(q.got)) && (q.type === 'calc' ? !!FM[q.fid] && Array.isArray(q.vals) : q.type === 'wis' ? Array.isArray(q.w) && Array.isArray(q.opts) : q.type === 'fig' && Array.isArray(q.opts) && figPool().some(f => f.svg === q.svg));
if (exam && !(exam && typeof exam === 'object' && Array.isArray(exam.qs) && exam.qs.length && EXP[exam.pk] && exam.qs.every(okQ))) exam = null;
const saveE = () => { try { localStorage.setItem('fsm-exam', JSON.stringify(exam)); } catch (e) {} };
const noteOf = p => p >= 92 ? 'sehr gut' : p >= 81 ? 'gut' : p >= 67 ? 'befriedigend' : p >= 50 ? 'ausreichend' : p >= 30 ? 'mangelhaft' : 'ungenügend';
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function genExam(code){
  const m = /^([TWG])(30|60|90|120)-(\d{1,6})$/.exec(code); if (!m) return null;
  const pk = m[1], mins = +m[2], n = EXD[mins];
  const cats = (EXP[pk][1] || ALL_CATS).filter(c => ALL_CATS.includes(c));
  const R = Math.random; Math.random = mulberry(+m[3] * 7919 + mins);
  const qs = [], used = new Set();
  try {
    const order = shuffle(cats.slice());
    for (let s = order.length - 1; s > 0; s--){ if (order[s] === order[s - 1]){ const j = order.findIndex(o => o !== order[s]); if (j >= 0) [order[s], order[j]] = [order[j], order[s]]; } }
    for (let k = 0; qs.length < n && k < n * 30; k++){
      const c = order[k % order.length];
      if (c === 'Wissensfragen'){ const q = genWissen(pk === 'T' ? CHAPTERS.filter(c => c.g <= 6).map(c => c.i) : pk === 'W' ? CHAPTERS.filter(c => c.g >= 7).map(c => c.i) : null, true); if (!q || used.has('w:' + q.w[2])) continue; used.add('w:' + q.w[2]); qs.push({ type: 'wis', cat: c, w: q.w, c: q.c, opts: q.opts, cap: q.cap, pts: 2, ans: null }); }
      else if (c === 'Bildfragen'){ const q = genFig(); if (!q || used.has('fig:' + q.q.cap)) continue; used.add('fig:' + q.q.cap); qs.push({ type: 'fig', cat: c, cap: q.q.cap, c: q.q.c, svg: q.q.svg, opts: q.opts, pts: 2, ans: null }); }
      else { const q = genCalc([c]); if (!q || used.has(q.f[0])) continue; used.add(q.f[0]); qs.push({ type: 'calc', cat: q.cat, fid: q.f[0], ti: q.ti, vals: q.vals, r: q.r, sa: q.sa, pts: 2 + (q.f[3].length >= 4 ? 1 : 0) + (q.ti > 0 ? 1 : 0) + (q.sa != null ? 1 : 0), ans: null }); }
    }
  } finally { Math.random = R; }
  if (!qs.length) return null;
  return { code, pk, mins, qs, t0: Date.now(), end: Date.now() + mins * 60000, done: false };
}
function startExam(code){ const e = genExam(code); if (!e) return false; exam = e; saveE(); if (location.hash === '#pruefung') renderPruefung(); else location.hash = 'pruefung'; window.scrollTo(0, 0); return true; }
function submitExam(){
  if (!exam || exam.done) return;
  exam.qs.forEach(q => {
    if (q.type === 'calc'){ const d = q.ans == null ? Infinity : Math.abs(q.ans - q.r) / Math.max(Math.abs(q.r), 1e-12); q.got = d <= 0.01 ? q.pts : d <= 0.03 ? q.pts / 2 : 0; }
    else q.got = q.ans === q.cap ? q.pts : 0;
    record({ cat: q.cat }, q.got === q.pts);
  });
  exam.done = true; exam.used = Math.min(exam.mins, Math.max(1, Math.round((Date.now() - exam.t0) / 60000)));
  const tot = exam.qs.reduce((s, q) => s + q.pts, 0), got = exam.qs.reduce((s, q) => s + q.got, 0), p = Math.round(got / tot * 100);
  lern.exams = (lern.exams || []).concat([{ d: today(), code: exam.code, p, got, tot }]).slice(-20); saveL(); saveE();
  if (location.hash === '#pruefung') renderPruefung(); else location.hash = 'pruefung';
  window.scrollTo(0, 0);
}
function exTick(){
  if (!exam || exam.done) return;
  const left = Math.max(0, Math.round((exam.end - Date.now()) / 1000));
  const el = $('#exclock'); if (el){ el.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); el.classList.toggle('low', left < 300); }
  if (left <= 0) submitExam();
}
function solHtml(q, f){
  const [, , , vars, , forms] = f, tv = vars[q.ti];
  return `<ol><li>Grundformel: <b>${forms[vars[0][0]]}</b></li>${vars[0][0] !== tv[0] ? `<li>Nach ${tv[1]} umstellen: <b>${forms[tv[0]]}</b></li>` : ''}<li>Ergebnis: <b>${tv[1]} = ${esc(fmt(q.r))} ${esc(unitOf(tv))}</b>${q.ans != null && q.got < q.pts ? ` (deine Antwort: ${esc(fmt(q.ans))})` : ''}</li></ol>`;
}
function renderPruefung(){
  const head = `<div class="crumb">Lernen · Prüfung</div>`;
  if (exam && !exam.done){
    const tot = exam.qs.reduce((s, q) => s + q.pts, 0);
    $('#main').innerHTML = head + `<div class="exbar"><div><b>Prüfung Nr. ${esc(exam.code)}</b><span>${EXP[exam.pk][0]} · ${exam.qs.length} Aufgaben · ${tot} Punkte</span></div><div class="exclock" id="exclock">--:--</div><button class="btn" id="exsub">Abgeben</button></div>
     <p class="note2">Wie in der Prüfung: kein Tipp und keine Rückmeldung bis zur Abgabe. Formelsammlung und Rechner dürfen genutzt werden. Ergebnisse auf mindestens 3 gültige Stellen angeben; bis 1 % Abweichung volle, bis 3 % halbe Punktzahl. Antworten werden gespeichert, bei Zeitablauf wird automatisch abgegeben.</p>
     <ol class="exlist">${exam.qs.map((q, i) => {
       const top = `<div class="qtop"><span>Aufgabe ${i + 1} · ${esc(q.cat)}</span><span>${q.pts} Punkte</span></div>`;
       if (q.type === 'calc'){ const f = FM[q.fid]; if (!f) return ''; const vars = f[3], tv = vars[q.ti];
         const sa = saOf({ sa: q.sa, f });
         return `<li class="card exq">${top}${sa ? `<div class="qmeta">Sachaufgabe</div><p class="qtxt sm">${saFill(sa, f, q.vals)}</p><p class="small">Gesucht: <b>${tv[1]}</b>${unitOf(tv) ? ' in ' + esc(unitOf(tv)) : ''}</p>` : `<div class="qmeta">${f[1]}</div><p class="qtxt">Berechne <b>${tv[1]}</b>${unitOf(tv) ? ' in ' + esc(unitOf(tv)) : ''}.</p>
          <div class="given">${vars.map((v, j) => j === q.ti ? '' : `<span>${v[1]} = ${esc(fmt(q.vals[j]))} ${esc(unitOf(v))}</span>`).join('')}</div>`}
          <div class="ans"><label class="lbl2" style="margin:0" for="ea${i}">${tv[1]} =</label><div class="u"><input id="ea${i}" data-i="${i}" inputmode="decimal" autocomplete="off" value="${q.ans != null ? esc(String(q.ans).replace('.', ',')) : ''}"><span>${esc(unitOf(tv))}</span></div></div></li>`; }
       if (q.type === 'wis') return `<li class="card exq">${top}<div class="qmeta">${esc(CHAPTERS[q.c] ? CHAPTERS[q.c].t : '')}</div><p class="qtxt sm">${esc(q.w[2])}</p><div class="opts one">${q.opts.map((o, k) => `<button data-i="${i}" data-k="${k}" aria-pressed="${q.ans === o}">${esc(o)}</button>`).join('')}</div></li>`;
       return `<li class="card exq">${top}<p class="qtxt">Was zeigt diese Zeichnung?</p><div class="qfig">${q.svg}</div><div class="opts">${q.opts.map((o, k) => `<button data-i="${i}" data-k="${k}" aria-pressed="${q.ans === o}">${esc(o)}</button>`).join('')}</div></li>`;
     }).join('')}</ol>
     <div class="row2" style="margin-top:16px"><button class="btn" id="exsub2">Prüfung abgeben</button><button class="chip" id="exabort">Abbrechen ohne Wertung</button></div>`;
    document.querySelectorAll('.exq input[data-i]').forEach(inp => inp.addEventListener('input', () => { const a = num(inp.value); exam.qs[+inp.dataset.i].ans = isFinite(a) ? a : null; saveE(); }));
    document.querySelectorAll('.exq .opts button').forEach(b => b.onclick = () => { const q = exam.qs[+b.dataset.i]; q.ans = q.opts[+b.dataset.k]; saveE(); b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    const sub = () => { const open = exam.qs.filter(q => q.ans == null).length; if (open && !confirm(`${open} Aufgabe(n) ohne Antwort. Trotzdem abgeben?`)) return; submitExam(); };
    $('#exsub').onclick = sub; $('#exsub2').onclick = sub;
    $('#exabort').onclick = () => { if (confirm('Prüfung abbrechen? Die Antworten werden nicht gewertet.')){ exam = null; saveE(); renderPruefung(); } };
    exTick(); return;
  }
  if (exam && exam.done){
    const qs = exam.qs, tot = qs.reduce((s, q) => s + q.pts, 0), got = qs.reduce((s, q) => s + q.got, 0), p = Math.round(got / tot * 100);
    const by = {}; qs.forEach(q => { by[q.cat] = by[q.cat] || [0, 0]; by[q.cat][1] += q.pts; by[q.cat][0] += q.got; });
    const wrong = qs.filter(q => q.got < q.pts && (q.type !== 'calc' || FM[q.fid]));
    $('#main').innerHTML = head + `<h2>${String(got).replace('.', ',')} von ${tot} Punkten · ${p} %</h2>
     <p class="lead">Note nach dem Punkteschlüssel: <b>${noteOf(p)}</b> – ${p >= 50 ? 'bestanden' : 'nicht bestanden (unter 50 Punkten)'}. Prüfung Nr. ${esc(exam.code)}, ${EXP[exam.pk][0]}, bearbeitet in ${exam.used} von ${exam.mins} min.</p>
     <div class="lgrid"><section class="card"><h3>Punkte nach Thema</h3>${Object.entries(by).map(([c, [a, b]]) => `<div class="statrow"><span>${esc(c)}</span><div class="bar"><i style="width:${a / b * 100}%;background:${a / b >= 0.8 ? '#228c40' : a / b >= 0.5 ? '#e0a800' : '#bf1f26'}"></i></div><span class="small">${String(a).replace('.', ',')}/${b}</span></div>`).join('')}</section>
     <section class="card"><h3>Wie weiter?</h3><div class="row2" style="flex-direction:column;align-items:stretch">
      ${wrong.length ? `<button class="btn" id="exwrong">Fehler als Übung wiederholen (${wrong.length})</button>` : ''}
      <button class="btn ${wrong.length ? 'ghost' : ''}" id="exagain">Gleiche Prüfung noch einmal</button>
      <button class="btn ghost" id="exnew">Neue Prüfung erstellen</button></div></section></div>
     <h3 style="margin-top:22px">Lösungen</h3>
     <ol class="exlist">${qs.map((q, i) => {
       const cls = q.got === q.pts ? 'okq' : q.got > 0 ? 'halfq' : 'noq';
       const top = `<div class="qtop"><span>Aufgabe ${i + 1} · ${esc(q.cat)}</span><span>${String(q.got).replace('.', ',')} / ${q.pts} Punkte</span></div>`;
       if (q.type === 'calc'){ const f = FM[q.fid]; if (!f) return ''; const vars = f[3], tv = vars[q.ti]; const ch = chOf(f);
         return `<li class="card exq ${cls}">${top}<div class="qmeta">${f[1]}</div>${saOf({ sa: q.sa, f }) ? `<p class="qtxt sm">${saFill(saOf({ sa: q.sa, f }), f, q.vals)}</p>` : ''}<p class="qtxt">Berechne <b>${tv[1]}</b>.</p><div class="given">${vars.map((v, j) => j === q.ti ? '' : `<span>${v[1]} = ${esc(fmt(q.vals[j]))} ${esc(unitOf(v))}</span>`).join('')}</div>${q.ans == null ? '<p class="small">Keine Antwort.</p>' : ''}${solHtml(q, f)}<a href="#rechner-${f[0]}">Im Rechner öffnen</a>${ch ? ` · <a href="#${ch.id}">Kapitel ${ch.i + 1}</a>` : ''}</li>`; }
       if (q.type === 'wis') return `<li class="card exq ${cls}">${top}<p class="qtxt sm">${esc(q.w[2])}</p><p>Richtig: <b>${esc(q.cap)}</b>${q.ans && q.ans !== q.cap ? ` · deine Antwort: ${esc(q.ans)}` : q.ans ? '' : ' · keine Antwort'}</p><p class="small">${esc(q.w[5])}</p><a href="#${CHAPTERS[q.c].id}">Im Kapitel nachsehen</a></li>`;
       return `<li class="card exq ${cls}">${top}<div class="qfig">${q.svg}</div><p>Richtig: <b>${esc(q.cap)}</b>${q.ans && q.ans !== q.cap ? ` · deine Antwort: ${esc(q.ans)}` : q.ans ? '' : ' · keine Antwort'}</p><a href="#${CHAPTERS[q.c].id}">Im Kapitel nachsehen</a></li>`;
     }).join('')}</ol>`;
    if ($('#exwrong')) $('#exwrong').onclick = () => startSession([], 0, wrong.map(q => q.type === 'calc' ? { type: 'calc', cat: q.cat, f: FM[q.fid], ti: q.ti, vals: q.vals, r: q.r, sa: q.sa } : q.type === 'wis' ? { type: 'wis', cat: q.cat, w: q.w, c: q.c, opts: q.opts, cap: q.cap } : { type: 'fig', cat: q.cat, q: { svg: q.svg, cap: q.cap, c: q.c }, opts: q.opts }));
    $('#exagain').onclick = () => startExam(exam.code);
    $('#exnew').onclick = () => { exam = null; saveE(); renderPruefung(); };
    return;
  }
  const hist = (lern.exams || []).slice().reverse();
  $('#main').innerHTML = head + `<h2>Prüfung simulieren</h2>
   <p class="lead">Eine zufällig erstellte Prüfung mit Zeitlimit und Punkten, ausgewertet nach dem Punkteschlüssel (ab 50 von 100 Punkten bestanden). Alle Aufgaben stehen auf einer Seite, Lösungen gibt es erst nach der Abgabe.</p>
   <div class="lgrid"><section class="card"><h3>Neue Prüfung</h3>
    <div class="lbl2">Prüfungsteil</div>
    <div class="prof" id="exprof">${Object.entries(EXP).map(([k, [t, , d]]) => `<button data-p="${k}" aria-pressed="${k === exSel.p}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>
    <div class="lbl2">Bearbeitungszeit</div>
    <div class="chiprow" id="exmin">${Object.entries(EXD).map(([m, n]) => `<button class="chip" data-m="${m}" aria-pressed="${+m === exSel.m}">${m} min · ${n} Aufgaben</button>`).join('')}</div>
    <div class="row2"><button class="btn" id="exstart">Prüfung starten</button></div>
   </section>
   <section class="card"><h3>Prüfung wiederholen</h3>
    <p class="small">Jede Prüfung hat eine Nummer, z. B. T60-48213. Mit derselben Nummer und demselben App-Stand entstehen dieselben Aufgaben, auch zum Vergleichen in der Lerngruppe.</p>
    <div class="ans"><div class="u"><input id="excode" placeholder="T60-48213" autocomplete="off" style="text-align:left"></div><button class="btn ghost" id="exload">Laden</button></div>
    <h3 style="margin-top:18px">Bisherige Prüfungen</h3>
    ${hist.length ? `<table class="exhist"><tr><th>Datum</th><th>Nr.</th><th>Punkte</th><th>Note</th></tr>${hist.map(h => `<tr><td>${esc(h.d.split('-').reverse().join('.'))}</td><td>${esc(h.code)}</td><td>${h.p} %</td><td>${noteOf(h.p)}</td></tr>`).join('')}</table>` : '<p class="small">Noch keine Prüfung abgelegt.</p>'}
   </section></div>`;
  document.querySelectorAll('#exprof button').forEach(b => b.onclick = () => { exSel.p = b.dataset.p; document.querySelectorAll('#exprof button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
  document.querySelectorAll('#exmin .chip').forEach(b => b.onclick = () => { exSel.m = +b.dataset.m; document.querySelectorAll('#exmin .chip').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
  $('#exstart').onclick = () => startExam(exSel.p + exSel.m + '-' + (10000 + Math.floor(Math.random() * 90000)));
  const load = () => { const c = $('#excode').value.trim().toUpperCase().replace(/\s/g, ''); if (!startExam(c)){ const i = $('#excode'); i.setCustomValidity('Format: T60-48213 (T, W oder G; 30, 60, 90 oder 120; Nummer)'); i.reportValidity(); } };
  $('#exload').onclick = load; $('#excode').addEventListener('keydown', e => { if (e.key === 'Enter') load(); });
  $('#excode').addEventListener('input', e => e.target.setCustomValidity(''));
}

