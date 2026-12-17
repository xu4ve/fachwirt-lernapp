$('#tpill').onclick = () => { location.hash = 'lernen'; };

const setMenu = on => { $('#nav').classList.toggle('open', on); $('#menu').setAttribute('aria-expanded', on); };
$('#menu').onclick = () => setMenu(!$('#nav').classList.contains('open'));
new MutationObserver(() => $('#menu').setAttribute('aria-expanded', $('#nav').classList.contains('open'))).observe($('#nav'), { attributes: true, attributeFilter: ['class'] });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#nav').classList.contains('open')){ setMenu(false); $('#menu').focus(); } });
document.addEventListener('click', e => { const f = e.target.closest('.doc figure'); if (!f) return; $('#lbc').innerHTML = f.outerHTML.replace(/<figure[^>]*>/, '<figure>'); $('#lb').showModal(); });
$('#lbx').onclick = () => $('#lb').close();
$('#lb').addEventListener('click', e => { if (e.target.id === 'lb') $('#lb').close(); });

/* Merken, Tastatur, Scroll, Tabellen-Fadenkreuz */
document.addEventListener('click', e => { const b = e.target.closest('[data-fav]'); if (!b) return; const k = b.dataset.fav, on = !ui.fav.includes(k);
  ui.fav = on ? [k, ...ui.fav] : ui.fav.filter(x => x !== k); saveU(); b.setAttribute('aria-pressed', String(on)); toast(on ? 'In der Merkliste' : 'Aus der Merkliste entfernt'); });
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); q.focus(); q.select(); } });
const onScroll = () => { const m = document.documentElement.scrollHeight - innerHeight; $('#prog').style.width = (m > 200 ? Math.min(100, scrollY / m * 100) : 0) + '%'; $('#totop').classList.toggle('on', scrollY > 900); };
addEventListener('scroll', onScroll, { passive: true });
$('#totop').onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
const hdrObs = new ResizeObserver(() => document.documentElement.style.setProperty('--hh', (getComputedStyle($('.top')).position === 'sticky' ? $('.top').offsetHeight : 0) + 'px')); hdrObs.observe($('.top')); addEventListener('resize', () => document.documentElement.style.setProperty('--hh', (getComputedStyle($('.top')).position === 'sticky' ? $('.top').offsetHeight : 0) + 'px'));
const colAt = (tr, cell) => { let i = 0; for (const c of tr.cells){ if (c === cell) return i; i += c.colSpan; } return -1; };
const clearX = () => document.querySelectorAll('.doc .xc,.doc .xr').forEach(el => el.classList.remove('xc', 'xr'));
$('#main').addEventListener('mouseover', e => { const cell = e.target.closest('.doc td,.doc th'); if (!cell) return; const t = cell.closest('table'); if (!t || t.classList.contains('tf') || t.closest('.tf')) return;
  clearX(); const tr = cell.parentElement, ci = colAt(tr, cell); if (cell.tagName === 'TD') tr.classList.add('xr');
  for (const r of t.rows){ let i = 0; for (const c of r.cells){ if (i <= ci && ci < i + c.colSpan){ c.classList.add('xc'); break; } i += c.colSpan; } } });
$('#main').addEventListener('mouseleave', clearX);
$('#main').addEventListener('mouseout', e => { if (e.target.closest('.doc table') && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.doc table'))) clearX(); });
$('#main').addEventListener('click', e => { const td = e.target.closest('.doc td'); if (!td || td.closest('.tf') || td.closest('figure')) return; td.parentElement.classList.toggle('pin'); });

function route(){
  const h = location.hash.slice(1);
  if (h === ALT || h.startsWith(ALT + '-')){ location.replace('#situ' + h.slice(ALT.length)); return; }
  $('#nav').classList.remove('open');
  document.body.classList.toggle('home', !h || h === 'buch');
  if (h.startsWith('kapitel-') || /^rechner-./.test(h)) pushRec(h.startsWith('rechner-') && !FM[h.slice(8)] ? 'rechner-schnitt' : h);
  if (h.startsWith('rechner')){
    const fid = h.split('rechner-')[1]; if (fid && FM[fid]) cur.f = fid;
    const wasCalc = !!$('#ff'); renderCalc(); if (!wasCalc) $('#nav').innerHTML = ''; renderNav(); window.scrollTo(0, 0);
    const a = $('#nav a[aria-current="true"]'); if (a) a.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (h === 'lernen') renderLernen();
  else if (h === 'ueben') renderUeben();
  else if (h === 'pruefung') renderPruefung();
  else if (h === 'situ') renderSitu();
  else if (h === 'situ-auf') renderSituAuf();
  else if (!h || h === 'buch') renderHome();
  else if (h === 'bilder') renderGallery();
  else { const c = CHAPTERS.find(x => x.id === h); if (c){ renderChapter(c, pendingTerm); if (!pendingTerm) window.scrollTo(0, 0); if (pendingH >= 0 && !pendingTerm){ const el = document.getElementById(c.id + '-' + pendingH); if (el) el.scrollIntoView(); } pendingTerm = null; pendingH = -1; } else renderHome(); }
  if (!h || h === 'buch' || h === 'bilder' || h === 'lernen' || h === 'ueben' || h === 'pruefung' || h === 'situ') window.scrollTo(0, 0);
  tick();
  renderNav();
  requestAnimationFrame(fitSvgs);
}
function fitSvgs(){
  document.querySelectorAll('#main svg[viewBox]:not([data-fit])').forEach(svg => {
    const vb = svg.viewBox.baseVal; if (!vb || vb.width < 60) return;
    let b; try { b = svg.getBBox(); } catch (e) { return; } if (!b.width) return;
    const x0 = Math.min(vb.x, b.x - 2), y0 = Math.min(vb.y, b.y - 2), x1 = Math.max(vb.x + vb.width, b.x + b.width + 2), y1 = Math.max(vb.y + vb.height, b.y + b.height + 2);
    if (x0 < vb.x || y0 < vb.y || x1 > vb.x + vb.width || y1 > vb.y + vb.height) svg.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
    svg.dataset.fit = 1;
  });
}
document.addEventListener('toggle', () => requestAnimationFrame(fitSvgs), true);
const RM = matchMedia('(prefers-reduced-motion: reduce)');
window.addEventListener('hashchange', () => { if (document.startViewTransition && !RM.matches && !h0calc() && !document.hidden){ const vt = document.startViewTransition(() => { route(); onScroll(); }); vt.ready.catch(() => {}); vt.finished.catch(() => {}); vt.updateCallbackDone.catch(() => {}); } else { route(); onScroll(); } });
function h0calc(){ return location.hash.startsWith('#rechner-') && !!$('#ff'); }
route(); onScroll();
function fitH2(){ document.querySelectorAll('.h2row h2,.hero h2').forEach(h => { h.style.fontSize = ''; h.style.overflowWrap = 'normal'; let s = parseFloat(getComputedStyle(h).fontSize); while (h.scrollWidth > h.clientWidth + 1 && s > 18){ s -= 1; h.style.fontSize = s + 'px'; } h.style.overflowWrap = ''; }); }
const mainObs = new ResizeObserver(fitH2); mainObs.observe($('#main'));
