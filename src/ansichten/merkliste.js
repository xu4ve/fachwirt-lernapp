/* ===== UI: Merkliste, Verlauf, Toast ===== */
let ui = { fav: [], rec: [], hero: { vc: 150, d: 40 } };
try { ui = Object.assign(ui, JSON.parse(localStorage.getItem('fsm-ui') || '{}')); } catch (e) {}
const saveU = () => { try { localStorage.setItem('fsm-ui', JSON.stringify(ui)); } catch (e) {} };
const itemOf = k => {
  if (k.startsWith('rechner-')){ const f = FM[k.slice(8)]; return f && { k, t: plain(f[1]).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), sub: 'Rechner', col: CAT_COL[f[2]] || '#1240e0' }; }
  const c = CHAPTERS.find(c => c.id === k); return c && { k, t: (c.i + 1) + '. ' + c.t, sub: 'Kapitel', col: (GROUPS[c.g] || ['', '#888'])[1] };
};
['fav', 'rec'].forEach(n => { ui[n] = Array.isArray(ui[n]) ? ui[n].filter(k => typeof k === 'string' && itemOf(k)) : []; });
ui.hero = { vc: +(ui.hero && ui.hero.vc) || 150, d: +(ui.hero && ui.hero.d) || 40 };
const pushRec = k => { ui.rec = [k, ...ui.rec.filter(x => x !== k)].slice(0, 6); saveU(); };
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
const starBtn = k => `<button class="star" data-fav="${k}" aria-pressed="${ui.fav.includes(k)}" aria-label="Merken" title="Merken">${STAR}</button>`;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 1700); };
const rngOf = (v, val) => { const s = v[3]; if (!isFinite(s)) return ''; const mn = s > 0 ? s / 20 : s < 0 ? s * 3 : 0, mx = s > 0 ? s * 3 : s < 0 ? s / 20 : 10;
  const x = Math.min(mx, Math.max(mn, isFinite(val) ? val : s)); return `<input type="range" class="rng" id="rg-${v[0]}" data-r="${v[0]}" min="${mn}" max="${mx}" step="${(mx - mn) / 400}" value="${x}" aria-label="${plain(v[1])} schieben">`; };
const ilist = ks => ks.map(itemOf).filter(Boolean).map(x => `<a href="#${x.k}"><i style="background:${x.col}"></i>${esc(x.t)}<span>${x.sub}</span></a>`).join('');

