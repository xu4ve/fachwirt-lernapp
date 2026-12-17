function renderGallery(){
  const secs = CHAPTERS.filter(c => figCount(c.h)).map(c => {
    const t = document.createElement('template'); t.innerHTML = c.h;
    const figs = [...t.content.querySelectorAll('figure')].map(f => f.outerHTML).join('');
    return `<h3><a href="#${c.id}">${c.i + 1}. ${esc(c.t)}</a> <span class="small">· ${figCount(c.h)} Zeichnungen</span></h3><div class="figs">${figs}</div>`;
  }).join('');
  $('#main').innerHTML = `<div class="crumb">Tabellenbuch</div><h2>Bildtafeln</h2><p class="lead">Alle Zeichnungen aus der Formelsammlung. Antippen vergrößert; die Überschrift führt zum Kapitel.</p><div class="doc gal">${secs}</div>`;
  // Muster-IDs eindeutig halten
  let n = 0; $('.gal').querySelectorAll('pattern[id]').forEach(p => { const o = p.id, k = o + '-g' + (n++); p.id = k; p.closest('svg').querySelectorAll('[fill="url(#' + o + ')"]').forEach(e => e.setAttribute('fill', 'url(#' + k + ')')); });
}

