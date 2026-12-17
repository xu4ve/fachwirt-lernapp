let spy = null;
function renderChapter(c, term){
  const [gname, col] = GROUPS[c.g] || ['', '#888'];
  const prev = CHAPTERS[c.i - 1], next = CHAPTERS[c.i + 1];
  const rel = F.filter(f => chOf(f) === c);
  $('#main').innerHTML = `<div class="crumb"><i style="background:${col}"></i>Tabellenbuch · ${esc(gname)}</div><div class="h2row"><h2>${c.i + 1}. ${esc(c.t)}</h2>${starBtn(c.id)}</div>
   <div class="jump" id="jump"></div>
   ${tabCount(c.h) ? '<p class="thelp">Tipp: In Tabellen markiert der Mauszeiger Zeile und Spalte; ein Klick hält die Zeile fest.</p>' : ''}
   ${rel.length || chCount(c.i)[1] || chCount(c.i)[2] ? `<div class="row2" style="margin:0 0 10px"><button class="chip" id="chpr">▶ Aufgaben zu diesem Kapitel üben</button><button class="chip" data-ask="chap">Fragen zu diesem Kapitel</button></div>` : `<div class="row2" style="margin:0 0 10px"><button class="chip" data-ask="chap">Fragen zu diesem Kapitel</button></div>`}
   ${rel.length ? `<div class="rel"><b>Rechner zu diesem Kapitel:</b>${rel.map(f => `<a href="#rechner-${f[0]}">${f[1]}</a>`).join('')}</div>` : ''}
   <div class="doc">${c.h}</div>
   <div class="pager">${prev ? `<a href="#${prev.id}"><small>Zurück</small>${prev.i + 1}. ${esc(prev.t)}</a>` : '<span></span>'}${next ? `<a href="#${next.id}" style="text-align:right"><small>Weiter</small>${next.i + 1}. ${esc(next.t)}</a>` : ''}</div>`;
  if ($('#chpr')) $('#chpr').onclick = () => { const s0 = sess; startSession([], lern.n || 10, null, [c.i]); if (sess === s0) toast('Für dieses Kapitel gibt es noch keine Übungsaufgaben.'); };
  const doc = $('.doc');
  doc.querySelectorAll('table').forEach(t => { if (t.classList.contains('tf') || t.parentElement.classList.contains('scroll')) return; const w = document.createElement('div'); w.className = 'scroll'; t.before(w); w.appendChild(t); });
  const hs = [...doc.querySelectorAll('h3')]; hs.forEach((h, i) => h.id = c.id + '-' + i);
  $('#jump').innerHTML = hs.length > 1 ? hs.map((h, i) => `<button data-j="${i}">${esc(h.textContent.trim())}</button>`).join('') : '';
  $('#jump').querySelectorAll('button').forEach(b => b.onclick = () => hs[+b.dataset.j].scrollIntoView({ behavior: 'smooth' }));
  doc.style.setProperty('--tabc', col);
  if (spy) spy.disconnect();
  if (hs.length > 1 && 'IntersectionObserver' in window){
    const vis = new Set();
    spy = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target));
      const top = hs.find(h => vis.has(h)); if (!top) return; const i = hs.indexOf(top);
      $('#jump').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
      const b = $('#jump').children[i]; if (b) $('#jump').scrollTo({ left: b.offsetLeft - 40, behavior: 'smooth' }); }, { rootMargin: '-120px 0px -55% 0px' });
    hs.forEach(h => spy.observe(h));
  }
  if (term) highlight(doc, term, hs[pendingH]);
}

function highlight(root, term, head){
  const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,script') || (rx.lastIndex = 0, !rx.test(n.nodeValue)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => { rx.lastIndex = 0; const frag = document.createDocumentFragment(); let last = 0, m; const s = n.nodeValue;
    while ((m = rx.exec(s))){ frag.append(s.slice(last, m.index)); const mk = document.createElement('mark'); mk.textContent = m[0]; frag.append(mk); last = m.index + m[0].length; }
    frag.append(s.slice(last)); n.replaceWith(frag); });
  const first = [...root.querySelectorAll('mark')].find(m => !head || head.compareDocumentPosition(m) & 4) || head; if (first) first.scrollIntoView({ block: 'center' });
}

/* Suchindex: Abschnitte je Kapitel */
