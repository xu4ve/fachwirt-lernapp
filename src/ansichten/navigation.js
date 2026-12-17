function renderNav(){
  const h0 = location.hash.slice(1), calc = h0.startsWith('rechner'), lm = h0 === 'lernen' || h0 === 'ueben' || h0 === 'pruefung' || h0 === 'situ' || h0 === 'situ-auf';
  const mode = calc ? 'rechner' : lm ? 'lernen' : 'buch';
  document.querySelectorAll('.seg a').forEach(a => a.setAttribute('aria-current', String(a.dataset.m === mode)));
  if (calc) return navCalc();
  $('#menu').textContent = '☰ Kapitel';
  let h = lm ? `<a href="#lernen" class="calc" ${h0 === 'lernen' ? 'aria-current="true"' : ''}>Lern-Übersicht</a>${sess ? `<a href="#ueben" class="calc" ${h0 === 'ueben' ? 'aria-current="true"' : ''}>Laufende Übung</a>` : ''}<a href="#pruefung" class="calc" ${h0 === 'pruefung' ? 'aria-current="true"' : ''}>${exam && !exam.done ? 'Laufende Prüfung' : 'Prüfung simulieren'}</a>${FA.length ? `<a href="#situ" class="calc" ${h0 === 'situ' || h0 === 'situ-auf' ? 'aria-current="true"' : ''}>Situationsaufgaben</a>` : ''}<div class="gh" style="margin-top:10px">Nachschlagen</div>` : '';
  h += `<a href="#buch" class="calc" ${h0 === '' || h0 === 'buch' ? 'aria-current="true"' : ''}>Übersicht</a><a href="#bilder" class="calc" ${h0 === 'bilder' ? 'aria-current="true"' : ''}>Bildtafeln · ${FIGN} Zeichnungen</a>`;
  GROUPS.forEach(([g, col], gi) => {
    const cs = CHAPTERS.filter(c => c.g === gi); if (!cs.length) return;
    h += `<div class="grp"><div class="gh"><i style="background:${col}"></i>${esc(g)}</div>` + cs.map(c => `<a href="#${c.id}" style="--tab:${col}" ${h0 === c.id ? 'aria-current="true"' : ''}>${c.i + 1}. ${esc(c.t)}</a>`).join('') + `</div>`;
  });
  const n = $('#nav'); n.innerHTML = h;
  // Aktiven Eintrag sichtbar halten; die Liste behält sonst die alte Scrollposition
  const a = n.querySelector('a[aria-current="true"]'), d = a ? a.getBoundingClientRect().top - n.getBoundingClientRect().top : 0;
  if (!a) n.scrollTop = 0; else if (d < 0 || d > n.clientHeight - 40) n.scrollTop += d - n.clientHeight / 3;
}

function navCalc(){
  const fl = cur.filter.toLowerCase();
  const list = F.filter(x => !fl || (x[1] + ' ' + x[2] + ' ' + x[3].map(v => plain(v[1])).join(' ')).toLowerCase().includes(fl));
  const cats = [...new Set(F.map(f => f[2]))];
  const groups = cats.map(c => `<div class="grp"><div class="gh"><i style="background:${CAT_COL[c] || '#1240e0'}"></i>${esc(c)}<span>${list.filter(x => x[2] === c).length}</span></div>` + list.filter(x => x[2] === c).map(x => `<a href="#rechner-${x[0]}" style="--tab:${CAT_COL[c] || '#1240e0'}" ${x[0] === cur.f ? 'aria-current="true"' : ''}>${x[1]}</a>`).join('') + `</div>`).filter((_, i) => list.some(x => x[2] === cats[i])).join('');
  $('#menu').textContent = '☰ Formeln';
  if (!$('#ff')){
    $('#nav').innerHTML = `<div class="navtools"><input id="ff" type="search" placeholder="${F.length} Formeln filtern …" aria-label="Formeln filtern"></div><div id="fgroups"></div>`;
    $('#ff').oninput = e => { cur.filter = e.target.value; navCalc(); };
  }
  $('#ff').value = cur.filter;
  $('#fgroups').innerHTML = groups || '<p class="note2" style="padding:0 14px">Keine Formel gefunden.</p>';
}

