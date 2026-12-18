function renderHome(){
  const toc = GROUPS.map(([g, col], gi) => {
    const cs = CHAPTERS.filter(c => c.g === gi); if (!cs.length) return '';
    return `<section style="--c:${col}"><h3>${esc(g)}</h3>${cs.map(c => `<a href="#${c.id}"><b>${c.i + 1}</b>${esc(c.t)}</a>`).join('')}</section>`;
  }).join('');
  const lt = Object.values((lern && lern.stats) || {}).reduce((s, x) => s + (x.n || 0), 0);
  const GD = ['Einheiten, Geometrie, Mechanik, Wärme', 'Spanen, Fügen, Umformen, Schnittdaten', 'Zeichnen, Bemaßen, Normteile', 'Passungen, Oberflächen, Messen', 'Stähle, Guss, Kunststoffe, Prüfung', 'Gewinde, Lager, Zahnräder, Federn', 'Pneumatik, SPS, Regelung, Elektrik', 'Planung, Logistik, Qualität, Umwelt', 'Kosten, Recht, Steuern, Führung'];
  const tiles = GROUPS.map(([g, col], gi) => { const cs = CHAPTERS.filter(c => c.g === gi); if (!cs.length) return '';
    const fc = cs.find(c => /<svg/.test(c.h)), svg = fc ? (fc.h.match(/<svg[\s\S]*?<\/svg>/) || [''])[0] : '', nf = F.filter(f => { const c = chOf(f); return c && c.g === gi; }).length;
    return `<a class="tile" href="#${cs[0].id}" style="--c:${col}"><div class="tart" aria-hidden="true">${svg}</div><h3>${esc(g)}</h3><div class="tags"><span>${cs.length} Kapitel</span>${nf ? `<span>${nf} Formeln</span>` : ''}</div><p>${GD[gi] || ''}</p><i class="tgo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></a>`; }).join('');
  $('#main').innerHTML = `<section class="hero">
    <div><h2>Formelsammlung und Lernhilfe für Metallberufe.</h2>
     <p>${CHAPTERS.length} Kapitel, ${F.length} umstellbare Formeln und ${FIGN} Zeichnungen. Mit Übungen und Prüfungen mit Punkten und Noten.</p>
     <div class="hbtns"><a class="btn" href="#rechner">Formelrechner öffnen</a><a class="btn ghost" href="#lernen">${lt ? 'Weiter üben' : 'Lernen starten'}</a><a class="btn ghost" href="#bilder">Bildtafeln</a></div></div>
    <div class="gauge" aria-live="polite"><h3>Drehzahl n = 1000 · v<sub>c</sub> / <span class="nw">(π · d)</span></h3>
     <div class="gval" id="gval">–</div>
     <div class="gin"><label for="gvc"><span>v<sub>c</sub><em> Schnittgeschwindigkeit</em></span><input id="gvc" type="range" min="10" max="400" step="5" value="${ui.hero.vc}"><output id="gvco"></output></label>
      <label for="gd"><span>d<em> Durchmesser</em></span><input id="gd" type="range" min="2" max="200" step="1" value="${ui.hero.d}"><output id="gdo"></output></label>
      <a href="#rechner-schnitt">Im Formelrechner weiterrechnen</a></div></div>
   </section>
   ${ui.rec.length || ui.fav.length ? `<section class="cont">
    <div><h3>Zuletzt geöffnet</h3><div class="ilist">${ilist(ui.rec)}</div></div>
    <div><h3>Merkliste</h3>${ui.fav.length ? `<div class="ilist">${ilist(ui.fav)}</div>` : '<p class="hint">Mit dem Stern neben einer Überschrift legst du Kapitel und Formeln hier ab.</p>'}</div>
   </section>` : ''}
   <h2 class="tilesh">Alle Fachbereiche</h2><div class="tiles">${tiles}</div>
   <div class="toc">${toc}</div>`;
  const vc = $('#gvc'), d = $('#gd');
  const upd = () => { const n = 1000 * +vc.value / (Math.PI * +d.value);
    $('#gval').innerHTML = `${esc(Math.round(n).toLocaleString('de-DE'))}<small>1/min</small>`;
    $('#gvco').textContent = vc.value + ' m/min'; $('#gdo').textContent = d.value + ' mm'; ui.hero = { vc: +vc.value, d: +d.value }; };
  [vc, d].forEach(x => x.addEventListener('input', () => { upd(); saveU(); }));
  $('.gin a').onclick = () => { store.schnitt = { vc: +vc.value, d: +d.value, _t: 'n' }; save(); };
  upd();
}

