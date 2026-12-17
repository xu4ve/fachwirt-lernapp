/* ===== Situationsaufgaben (Situationsaufgaben im Prüfungsschema) ===== */
const FA = [/*EXTRA_A*/];
let situ = null; try { situ = JSON.parse((localStorage.getItem('fsm-situ') || localStorage.getItem('fsm-' + ALT)) || 'null'); if (situ){ situ.ts = situ.ts.map(t => typeof t === 'number' ? t : FA.findIndex(a => a.titel === t)); if (!situ.ts.length || !situ.ts.every(i => FA[i])) situ = null; else { situ.teil = FA[situ.ts[0]].teil; if (situ.mode !== 'pruef') situ.mode = 'ueben'; } if (situ) ['ans', 'self', 'shown'].forEach(n => { if (!situ[n] || typeof situ[n] !== 'object') situ[n] = {}; }); } } catch (e) { situ = null; }
const saveI = () => { try { localStorage.setItem('fsm-situ', JSON.stringify(situ && { ...situ, ts: situ.ts.map(i => FA[i].titel) })); } catch (e) {} };
const SITU_WQ = /Volks|Betriebswirtschaft|Rechnungswesen|Recht|Steuer|Unternehmensführung/;
const SITU_T = { 'Volks- und Betriebswirtschaft': 60, 'Rechnungswesen': 90, 'Recht und Steuern': 60, 'Unternehmensführung': 90, 'Naturwissenschaftliche und technische Grundlagen': 60, 'Technische Kommunikation und Werkstofftechnologie': 90, 'Fertigungs- und Betriebstechnik': 120, 'Situationsaufgabe': 240 };
const situMin = t => SITU_T[t] || (SITU_WQ.test(t) ? 75 : 90);
const situTeile = () => { const m = {}; FA.forEach((a, i) => { (m[a.teil] = m[a.teil] || []).push(i); }); return Object.entries(m).sort((a, b) => (SITU_WQ.test(a[0]) - SITU_WQ.test(b[0])) || a[0].localeCompare(b[0], 'de')); };
const faPts = i => FA[i].a.reduce((s, x) => s + x.p, 0);
const BL = 'abcdefghijklmnopqrstuvwxyz';
function situSet(teil){
  const idx = FA.map((a, i) => i).filter(i => FA[i].teil === teil); let best = [], bs = -1;
  for (let k = 0; k < 3000; k++){ const sh = shuffle(idx.slice()); let s = 0; const pick = []; for (const i of sh){ if (s + faPts(i) <= 100){ pick.push(i); s += faPts(i); } } if (s > bs){ bs = s; best = pick; } if (s === 100) break; }
  return best;
}
function startSitu(mode, teil, ts){ situ = { mode, teil, ts, ans: {}, self: {}, shown: {}, done: false, t0: Date.now(), end: mode === 'pruef' ? Date.now() + situMin(teil) * 60000 : null }; saveI(); if (location.hash === '#situ-auf') renderSituAuf(); else location.hash = 'situ-auf'; window.scrollTo(0, 0); }
function situGot(ti, si){
  const a = FA[situ.ts[ti]].a[si], k = ti + '.' + si;
  if (a.typ === 'calc'){ const v = situ.ans[k]; if (v == null || !isFinite(v)) return 0; const d = Math.abs(v - a.r) / Math.max(Math.abs(a.r), 1e-9) * 100, tol = a.tol || 1; return d <= tol ? a.p : d <= 3 * tol ? a.p / 2 : 0; }
  return situ.self[k] || 0;
}
function situSum(){ let got = 0, tot = 0, open = 0; situ.ts.forEach((i, ti) => FA[i].a.forEach((a, si) => { tot += a.p; got += situGot(ti, si); if (a.typ !== 'calc' && situ.self[ti + '.' + si] == null) open++; })); return { got, tot, open, p: tot ? Math.round(got / tot * 100) : 0 }; }
function submitSitu(){ if (!situ || situ.done) return; situ.done = true; situ.used = Math.max(1, Math.round((Date.now() - situ.t0) / 60000)); saveI(); renderSituAuf(); window.scrollTo(0, 0); }
function situTick(){ if (!situ || situ.done || situ.mode !== 'pruef') return; const left = Math.max(0, Math.round((situ.end - Date.now()) / 1000)); const el = $('#situclock'); if (el){ el.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); el.classList.toggle('low', left < 300); } if (left <= 0 && location.hash === '#situ-auf') submitSitu(); }
setInterval(situTick, 1000);
const lhHtml = l => l.includes(' · ') ? `<ul>${l.split(' · ').map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : `<p style="margin:6px 0">${esc(l)}</p>`;
const situMayDrop = () => !situ || situ.done || situ.mode !== 'pruef' || confirm('Die laufende Prüfung wird verworfen. Fortfahren?');
function renderSitu(){
  const T = situTeile(), hist = (lern.situ || []).slice(-8).reverse();
  $('#main').innerHTML = `<div class="crumb">Lernen · Situationsaufgaben</div><h2>Situationsaufgaben im Prüfungsschema</h2>
   <p class="lead">Situationsaufgaben mit Teilaufgaben a, b, c … und möglicher Punktzahl wie in der Fortbildungsprüfung. Rechenergebnisse prüft die App, offene Antworten vergleichst du mit dem Lösungshinweis und vergibst die Punkte selbst<span class="ai"> oder lässt den KI-Tutor bewerten</span>. Alle Aufgaben sind eigene Übungsaufgaben nach dem Muster der Prüfung, keine Originalaufgaben.</p>
   ${situ && !situ.done ? `<p class="note2"><a href="#situ-auf">${situ.mode === 'pruef' ? 'Laufende Prüfung' : 'Laufende Übung'} fortsetzen: ${esc(situ.teil)}</a></p>` : ''}
   ${T.length ? `<div class="lgrid">${T.map(([t, ix]) => `<section class="card"><h3>${esc(t)}</h3><p class="small">${ix.length} Aufgaben · Prüfungsteil ${situMin(t)} min, 100 Punkte</p>
     <div class="row2"><button class="btn" data-ip="${esc(t)}">Prüfungsteil simulieren</button><button class="btn ghost" data-iu="${esc(t)}">Einzelaufgabe üben</button></div>
     <details class="chsel"><summary>Aufgabe auswählen</summary>${ix.map(i => `<button class="chip" data-ia="${i}">${esc(FA[i].titel)} <span>${faPts(i)} P.</span></button>`).join('')}</details></section>`).join('')}</div>` : '<p>Noch keine Aufgaben vorhanden.</p>'}
   ${hist.length ? `<h3 style="margin-top:22px">Letzte Ergebnisse</h3>${hist.map(r => `<div class="statrow"><span>${esc(r.d)} · ${esc(r.teil)}</span><div class="bar"><i style="width:${r.p}%;background:${r.p >= 80 ? '#228c40' : r.p >= 50 ? '#e0a800' : '#bf1f26'}"></i></div><span class="small">${r.p} %</span></div>`).join('')}` : ''}`;
  document.querySelectorAll('[data-ip]').forEach(b => b.onclick = () => { if (!situMayDrop()) return; startSitu('pruef', b.dataset.ip, situSet(b.dataset.ip)); });
  document.querySelectorAll('[data-iu]').forEach(b => b.onclick = () => { if (!situMayDrop()) return; const ix = FA.map((a, i) => i).filter(i => FA[i].teil === b.dataset.iu); startSitu('ueben', b.dataset.iu, [pick(ix)]); });
  document.querySelectorAll('[data-ia]').forEach(b => b.onclick = () => { if (!situMayDrop()) return; const i = +b.dataset.ia; startSitu('ueben', FA[i].teil, [i]); });
}
function renderSituAuf(){
  if (!situ){ history.replaceState(null, '', '#situ'); renderSitu(); return; }
  const P = situ.mode === 'pruef', D = situ.done, S = situSum();
  const chap = t => t && CHAPTERS.find(c => c.t.startsWith(t));
  if (D && !S.open && !situ.counted){
    lern.miss = lern.miss || {};
    situ.ts.forEach((i, ti) => FA[i].a.forEach((a, si) => { const c = chap(a.k || (FA[i].kap || [])[0]); if (!c) return; const m = lern.miss[c.id] = lern.miss[c.id] || { got: 0, tot: 0 }; m.got += situGot(ti, si); m.tot += a.p; }));
    situ.counted = true; saveL(); saveI();
  }
  const sub = (ti, si) => { const a = FA[situ.ts[ti]].a[si], k = ti + '.' + si, sh = D || (!P && situ.shown[k]), g = situGot(ti, si);
    const inp = a.typ === 'calc'
      ? `<div class="ans"><div class="u"><input aria-label="Antwort ${BL[si]}" data-k="${k}" inputmode="decimal" autocomplete="off" ${sh ? 'disabled' : ''} value="${situ.ans[k] != null ? esc(String(situ.ans[k]).replace('.', ',')) : ''}"><span>${esc(a.e || '')}</span></div></div>`
      : `<textarea aria-label="Antwort ${BL[si]}" class="wtxt" data-k="${k}" placeholder="Deine Antwort …" ${D ? 'disabled' : ''}>${esc(situ.ans[k] || '')}</textarea>`;
    const sol = !sh ? (P ? '' : `<div class="row2"><button class="chip" data-show="${k}">Lösungshinweis zeigen</button>${a.typ === 'calc' ? '' : ''}<button class="chip" data-ask="situhint" data-f="${k}">Hinweis vom Tutor</button></div>`)
      : `<div class="fb ${a.typ === 'calc' ? (g === a.p ? 'ok' : g > 0 ? 'mus' : 'no') : 'mus'}"><b>${a.typ === 'calc' ? `Ergebnis: ${esc(fmt(a.r))} ${esc(a.e || '')} · ${String(g).replace('.', ',')} von ${a.p} Punkten` : 'Lösungshinweis'}</b>${lhHtml(a.l)}${raster(a) ? `<p class="small" style="margin:8px 0 0"><b>Punkteraster (Richtwert):</b> ${esc(raster(a))}</p>` : ''}
         ${a.typ === 'calc' ? '' : `<div class="row2"><span class="small">Deine Punkte:</span>${[...Array(a.p + 1).keys()].map(n => `<button class="chip" data-self="${k}" data-n="${n}" aria-pressed="${situ.self[k] === n}">${n}</button>`).join('')}${(situ.ans[k] || '').trim() ? `<button class="chip" data-ask="situjudge" data-f="${k}">KI bewerten lassen</button>` : ''}</div>`}</div>`;
    return `<div class="situs"><div class="situh"><span class="situl">${BL[si]}</span><b>Mögliche Punktzahl: ${a.p}</b></div><p class="situf">${esc(a.f)}</p>${inp}${sol}${D && g < a.p && chap(a.k) ? `<p class="small">Nachlesen: <a href="#${chap(a.k).id}">${esc(chap(a.k).t)}</a></p>` : ''}</div>`; };
  const tasks = situ.ts.map((i, ti) => { const f = FA[i], ks = (f.kap || []).map(t => CHAPTERS.find(c => c.t.startsWith(t))).filter(Boolean);
    return `<section class="card situt"><div class="qtop"><span>Aufgabe ${ti + 1} · ${esc(f.titel)}</span><span>${faPts(i)} Punkte</span></div><p class="situsit">${esc(f.sit)}</p>${f.a.map((a, si) => sub(ti, si)).join('')}
      ${(D || !P) && ks.length ? `<p class="small">Nachlesen: ${ks.map(c => `<a href="#${c.id}">Kapitel ${c.i + 1} ${esc(c.t)}</a>`).join(' · ')}</p>` : ''}</section>`; }).join('');
  const head = P && !D ? `<div class="exbar"><div><b>${esc(situ.teil)}</b><span>${situ.ts.length} Aufgabe${situ.ts.length > 1 ? 'n' : ''} · ${S.tot} Punkte · ${situMin(situ.teil)} min</span></div><div class="exclock" id="situclock">--:--</div><button class="btn" id="situsub">Abgeben</button></div><p class="note2">Wie in der Prüfung: keine Lösungen bis zur Abgabe. Rechenwege nachvollziehbar notieren; Rechenergebnisse bis zur angegebenen Toleranz volle, bis zur dreifachen Toleranz halbe Punktzahl. Bei „Nennen Sie drei …“ zählen nur die ersten drei Nennungen.</p>`
    : D || !P ? `<div class="exbar"><div><b>${esc(situ.teil)}</b><span>${D ? `${String(S.got).replace('.', ',')} von ${S.tot} Punkten · ${S.open ? 'vorläufig' : S.p + ' % · Note ' + noteOf(S.p)}` : 'Übung · Lösungshinweise je Teilaufgabe aufdeckbar'}</span></div>${D && S.open ? `<span class="small">${S.open} offene Teilaufgabe(n) noch selbst bewerten</span>` : ''}</div>` : '';
  $('#main').innerHTML = `<div class="crumb">Lernen · Situationsaufgaben · ${P ? 'Prüfung' : 'Übung'}</div>${head}${tasks}
    <div class="row2" style="margin-top:16px">${P && !D ? '<button class="btn" id="situsub2">Prüfungsteil abgeben</button><button class="chip" id="situabort">Abbrechen</button>' : `${!P ? '<button class="btn" id="situnext">Nächste Aufgabe</button>' : ''}${D ? `<button class="btn ghost" id="situsave" ${situ.saved || S.open ? 'disabled' : ''}>${situ.saved ? 'Gespeichert' : 'Ergebnis speichern'}</button>` : ''}<a class="btn ghost" href="#situ" style="text-decoration:none;display:flex;align-items:center">Zur Übersicht</a>`}</div>`;
  document.querySelectorAll('#main [data-k]').forEach(el => el.addEventListener('input', () => { const k = el.dataset.k, a = FA[situ.ts[+k.split('.')[0]]].a[+k.split('.')[1]]; if (a.typ === 'calc'){ const v = num(el.value); situ.ans[k] = isFinite(v) ? v : null; } else situ.ans[k] = el.value; saveI(); }));
  document.querySelectorAll('#main [data-k]').forEach(el => el.addEventListener('focus', () => { situ.focus = el.dataset.k; }));
  document.querySelectorAll('[data-show]').forEach(b => b.onclick = () => { situ.focus = b.dataset.show; situ.shown[b.dataset.show] = true; saveI(); renderSituAuf(); });
  document.querySelectorAll('[data-self]').forEach(b => b.onclick = () => { situ.focus = b.dataset.self; situ.self[b.dataset.self] = +b.dataset.n; saveI(); renderSituAuf(); });
  document.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { situ.focus = b.dataset.f; }, true));
  const sub2 = () => { const n = situ.ts.reduce((s, i, ti) => s + FA[i].a.filter((a, si) => { const v = situ.ans[ti + '.' + si]; return v == null || v === ''; }).length, 0); if (n && !confirm(`${n} Teilaufgabe(n) ohne Antwort. Trotzdem abgeben?`)) return; submitSitu(); };
  if ($('#situsub')) $('#situsub').onclick = sub2; if ($('#situsub2')) $('#situsub2').onclick = sub2;
  if ($('#situabort')) $('#situabort').onclick = () => { if (confirm('Prüfungsteil abbrechen? Es wird nichts gewertet.')){ situ = null; saveI(); location.hash = 'situ'; } };
  if ($('#situnext')) $('#situnext').onclick = () => { const ix = FA.map((a, i) => i).filter(i => FA[i].teil === situ.teil && !situ.ts.includes(i)); startSitu('ueben', situ.teil, [ix.length ? pick(ix) : situ.ts[0]]); };
  if ($('#situsave')) $('#situsave').onclick = () => { const s = situSum(); lern.situ = (lern.situ || []).concat([{ d: today(), teil: situ.teil, p: s.p }]).slice(-30); saveL(); situ.saved = true; saveI(); $('#situsave').textContent = 'Gespeichert'; $('#situsave').disabled = true; };
  situTick();
}
function situCtx(){
  if (!situ) return null;
  if (situ.mode === 'pruef' && !situ.done) return ['Prüfung läuft', 'Der Nutzer schreibt gerade einen simulierten Prüfungsteil. Hilf NICHT bei den Aufgaben und nenne keine Ergebnisse; weise freundlich darauf hin, dass er nach der Abgabe fragen kann.'];
  const k = situ.focus || '0.0', ti = +k.split('.')[0], si = +k.split('.')[1], f = FA[situ.ts[ti]], a = f && f.a[si]; if (!a) return null;
  const sh = situ.done || situ.shown[k];
  return [`Situationsaufgabe: ${f.titel}`, `Der Nutzer bearbeitet eine Situationsaufgabe im Prüfungsschema (Prüfungsteil „${f.teil}“). Situation: ${f.sit} Teilaufgabe ${BL[si]} (${a.p} Punkte): ${a.f} ` + (a.typ === 'calc' ? `Rechenaufgabe, Einheit ${a.e || '–'}. ` : '') + (situ.ans[k] != null && situ.ans[k] !== '' ? `Antwort des Nutzers: ${situ.ans[k]}. ` : 'Noch keine Antwort. ') + (sh ? `Lösungshinweis: ${a.l}${a.typ === 'calc' ? ' Ergebnis: ' + fmt(a.r) + ' ' + (a.e || '') : ''}.` : 'Lösungshinweis noch NICHT aufgedeckt: verrate keine Lösung und kein Ergebnis, gib nur Hinweise.') + (si ? ' Frühere Teilaufgaben: ' + f.a.slice(0, si).map((x, i) => BL[i] + ') ' + x.f).join(' ') : '') + ' Meint die Frage eine andere Teilaufgabe, frage nach und verrate dort keine Lösung.'];
}

