const IDX = [];
CHAPTERS.forEach(c => {
  const t = document.createElement('template'); t.innerHTML = c.h;
  let head = c.t, hi = -1, buf = '';
  const push = () => { if (buf.trim()) IDX.push({ c: c.i, hi, head, text: buf.replace(/\s+/g, ' ').trim() }); };
  [...t.content.childNodes].forEach(n => {
    if (n.nodeName === 'H3'){ push(); hi++; head = n.textContent.trim(); buf = ''; }
    else if (n.nodeType === 1) buf += ' ' + n.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    else buf += ' ' + (n.textContent || '');
  });
  push();
});
let selIdx = 0, hits = [], term = '';
const STOP = new Set('wie was wo ich man der die das den dem ein eine einen und oder für mit bei zum zur von im in ist mache macht berechne berechnen rechnen finde finden'.split(' '));
const SYN = [[/wie schnell( (muss|soll) ich)?( (drehen|fräsen|bohren))?/, 'drehzahl'], [/gewindebohr(er|en)|gewinde schneiden bohrer/, 'kernloch'], [/formeln? um(stellen|formen)/, 'formelrechner'], [/lernzeit|stoppuhr|wecker/, 'lerntimer'], [/prüfung(en)? (üben|simulieren)/, 'prüfung']];
const APP = [['Lerntimer', 'lernen', 'lerntimer timer pomodoro'], ['Übungen starten', 'lernen', 'übung üben aufgaben quiz lernen'], ['Prüfung simulieren', 'pruefung', 'prüfung klausur test'], ['Situationsaufgaben', 'situ', 'prüfung situationsaufgabe fachwirt'], ['Formelrechner', 'rechner', 'formelrechner rechner umstellen']];
let VOC = null;
function fixTypo(w){
  if (!VOC){ const all = (IDX.map(e => e.head + ' ' + e.text).join(' ') + ' ' + F.map(f => f[1]).join(' ')).toLowerCase(); VOC = { all, m: new Map() }; (all.match(/[a-zäöüß]{4,}/g) || []).forEach(v => VOC.m.set(v, (VOC.m.get(v) || 0) + 1)); }
  if (w.length < 4 || /[^a-zäöüß]/.test(w) || VOC.all.includes(w)) return w;
  let best = w, bd = w.length >= 8 ? 3 : 2, bn = 0;
  VOC.m.forEach((n, v) => { if (Math.abs(v.length - w.length) >= 3) return; const d = lev(w, v); if (d < bd || (d === bd && bn && n > bn)){ best = v; bd = d; bn = n; } });
  return best;
}
function search(q){
  const box = $('#res'); q = q.trim();
  if (q.length < 2){ box.classList.remove('on'); return; }
  let low = q.toLowerCase(); SYN.forEach(([rx, to]) => low = low.replace(rx, to));
  let words = low.split(/\s+/).filter(Boolean); const core = words.filter(w => !STOP.has(w)); if (core.length) words = core;
  const typed = words.join(' '); words = words.slice(0, 6).map(fixTypo); term = words[0];
  const ah = APP.filter(a => { const hay = (a[0] + ' ' + a[2]).toLowerCase(), toks = hay.split(' '); const hit = w => w.length > 3 && (hay.includes(w) || toks.some(t => t.length > 3 && w.startsWith(t))); return words.every(hit) || typed.split(' ').every(hit); }).map(a => ({ type: 'a', a }));
  const rank = f => (f[0] === 'schnitt' && /drehzahl|schnittgeschw/.test(words.join(' ')) ? -100 : 0) + (f[1].toLowerCase().startsWith(words[0]) ? -20 : f[1].toLowerCase().includes(words[0]) ? -10 : 0) + f[1].length / 100;
  const fh = F.filter(f => (f[0] === 'schnitt' && /drehzahl|schnittgeschw/.test(words.join(' '))) || words.every(w => (f[1] + ' ' + f[2] + ' ' + f[3].map(v => v[1].replace(/<[^>]+>/g, '')).join(' ')).toLowerCase().includes(w))).sort((a, b) => rank(a) - rank(b)).slice(0, 5).map(f => ({ type: 'f', f }));
  const sh = [];
  IDX.forEach(e => {
    const hay = (e.head + ' ' + e.text).toLowerCase();
    if (!words.every(w => hay.includes(w))) return;
    const score = (CHAPTERS[e.c].t.toLowerCase().includes(words[0]) ? 4 : 0) + (e.head.toLowerCase().includes(words[0]) ? 3 : 0) + (hay.split(words[0]).length - 1) * 0.1;
    sh.push({ type: 's', e, score });
  });
  sh.sort((a, b) => b.score - a.score);
  hits = [...ah, ...fh, ...sh.slice(0, 25)]; selIdx = 0;
  const snip = t => { const i = t.toLowerCase().indexOf(words[0]); const s = t.slice(Math.max(0, i - 50), i + 90); return esc((i > 50 ? '… ' : '') + s + ' …').replace(new RegExp(words[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`); };
  const note = words.join(' ') !== typed ? `<div class="empty">Ergebnisse für „${esc(words.join(' '))}“</div>` : '';
  box.innerHTML = hits.length ? note + hits.map((h, i) => h.type === 'a' ? `<button data-i="${i}" class="${i === 0 ? 'sel' : ''}"><div class="meta">Funktion der App</div><b>${h.a[0]}</b></button>` : h.type === 'f'
    ? `<button data-i="${i}" class="${i === 0 ? 'sel' : ''}"><div class="meta">Formelrechner · ${esc(h.f[2])}</div><b>${h.f[1]}</b></button>`
    : `<button data-i="${i}" class="${i === 0 ? 'sel' : ''}"><div class="meta">${CHAPTERS[h.e.c].i + 1}. ${esc(CHAPTERS[h.e.c].t)}</div><b>${esc(h.e.head)}</b><div class="sn">${snip(h.e.text)}</div></button>`).join('')
    : `<div class="empty">Nichts gefunden für „${esc(q)}“. Andere Schreibweise probieren, z. B. „Passung“ statt „Passungen“.</div>`;
  box.classList.add('on');
  box.querySelectorAll('button').forEach(b => b.onclick = () => openHit(+b.dataset.i));
}
function openHit(i){
  const h = hits[i]; if (!h) return; const q = term;
  $('#res').classList.remove('on');
  if (h.type === 'a'){ location.hash = h.a[1]; return; }
  if (h.type === 'f'){ cur.f = h.f[0]; cur.filter = ''; location.hash = 'rechner-' + h.f[0]; return; }
  const c = CHAPTERS[h.e.c]; pendingTerm = q; pendingH = h.e.hi;
  if (location.hash.slice(1) === c.id) route(); else location.hash = c.id;
}
let pendingTerm = null, pendingH = -1;
const q = $('#q');
q.addEventListener('input', () => search(q.value));
q.addEventListener('keydown', e => {
  const btns = [...$('#res').querySelectorAll('button')];
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); if (!btns.length) return; selIdx = (selIdx + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length; btns.forEach((b, i) => b.classList.toggle('sel', i === selIdx)); btns[selIdx].scrollIntoView({ block: 'nearest' }); }
  else if (e.key === 'Enter'){ e.preventDefault(); openHit(selIdx); }
  else if (e.key === 'Escape'){ $('#res').classList.remove('on'); }
});
document.addEventListener('click', e => { if (!e.target.closest('.sbox')) $('#res').classList.remove('on'); if (!e.target.closest('nav') && !e.target.closest('#menu')) $('#nav').classList.remove('open'); });
document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== q && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)){ e.preventDefault(); q.focus(); } });
