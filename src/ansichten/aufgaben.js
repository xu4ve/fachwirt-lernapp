/* ===== Lernen: Aufgaben, Übung, Timer, Fortschritt ===== */
const INT_UNITS = ['Zähne', 'Schnitte', 'Scherflächen', 'Stück', 'Tage', 'Hübe/min'];
let lern = { stats: {}, days: {}, goal: 60, work: 25, brk: 5, cats: null, n: 10, timer: { mode: 'work', end: null, left: null } };
const LDEF = { goal: 60, work: 25, brk: 5, n: 10 };
// Name des Bereichs in älteren Versionen; nur, um dort gespeicherte Lernstände zu übernehmen
const ALT = 'ihk';
function fixLern(){
  if (lern[ALT] && !lern.situ) lern.situ = lern[ALT]; delete lern[ALT];
  ['stats', 'days', 'miss'].forEach(n => { if (!lern[n] || typeof lern[n] !== 'object' || Array.isArray(lern[n])) lern[n] = {}; });
  for (const n of ['stats', 'days', 'miss']) for (const k in lern[n]) if (!lern[n][k] || typeof lern[n][k] !== 'object') delete lern[n][k];
  // Einträge so prüfen, wie die Verlaufslisten sie anzeigen: Datum als Text, Prozent als Zahl
  const OK = { exams: x => typeof x.code === 'string', situ: x => typeof x.teil === 'string' };
  ['exams', 'situ'].forEach(n => { lern[n] = Array.isArray(lern[n]) ? lern[n].filter(x => x && typeof x.d === 'string' && Number.isFinite(x.p) && OK[n](x)) : []; });
  for (const n in LDEF) lern[n] = +lern[n] > 0 ? +lern[n] : LDEF[n];
  const T = lern.timer; if (!T || typeof T !== 'object' || (T.end != null && !isFinite(T.end))) lern.timer = { mode: 'work', end: null, left: null };
}
try { Object.assign(lern, JSON.parse(localStorage.getItem('fsm-lern') || '{}')); } catch (e) {}
fixLern();
const saveL = () => { try { localStorage.setItem('fsm-lern', JSON.stringify(lern)); } catch (e) {} };
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dayRec = () => (lern.days[today()] = lern.days[today()] || { sec: 0, tasks: 0, ok: 0 });
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sig3 = v => { if (!v) return 0; const p = Math.pow(10, 2 - Math.floor(Math.log10(Math.abs(v)))); return Math.round(v * p) / p; };
const unitOf = v => v[2] === '–' ? '' : v[2];
const CALC_CATS = [...new Set(F.map(f => f[2]))];
const WQ = [/*EXTRA_W*/];
const SA = [/*EXTRA_S*/];
let SAI = null;
const sai = () => SAI || (SAI = SA.reduce((m, s, i) => { if (FM[s[0]]) (m[s[0]] = m[s[0]] || []).push(i); return m; }, {}));
const saOf = q => q.sa != null && SA[q.sa] && SA[q.sa][0] === q.f[0] ? SA[q.sa] : null;
function saFill(s, f, vals){ return esc(s[2]).replace(/\{(\w+)\}/g, (m, k) => { const j = f[3].findIndex(v => v[0] === k); return j < 0 ? m : '<b>' + esc(fmt(vals[j])) + '</b>'; }); }
function genSa(f){
  const L = sai()[f[0]]; if (!L) return null;
  for (let t = 0; t < 25; t++){
    const si = pick(L), s = SA[si], vars = f[3], ti = vars.findIndex(v => v[0] === s[1]); if (ti < 0) return null;
    const vals = vars.map((v, i) => { const rg = s[3][v[0]]; if (i === ti || !rg) return v[3]; const [a, b, st] = rg; return +(a + Math.round(Math.random() * (b - a) / st) * st).toPrecision(10); });
    const r = solve(f[4], vals, ti);
    if (!isFinite(r) || (r <= 0 && vars[ti][3] > 0)) continue;
    if (INT_UNITS.includes(vars[ti][2]) && Math.abs(r - Math.round(r)) > 0.05) continue;
    return { type: 'calc', cat: f[2], f, ti, vals, r, sa: si };
  }
  return null;
}
let WCH = null;
const wch = () => WCH || (WCH = WQ.map(w => { const c = CHAPTERS.find(c => c.t.startsWith(w[0])); return c ? c.i : -1; }));
const ALL_CATS = [...CALC_CATS, 'Bildfragen', ...(WQ.length ? ['Wissensfragen'] : [])];

let FIGS = null;
function figPool(){
  if (FIGS) return FIGS;
  FIGS = [];
  CHAPTERS.forEach(c => {
    const t = document.createElement('template'); t.innerHTML = c.h;
    t.content.querySelectorAll('figure').forEach(f => {
      const svg = f.querySelector('svg'); if (!svg) return;
      const fc = f.cloneNode(true); fc.querySelectorAll('svg').forEach(x => x.remove()); const cap = fc.textContent.replace(/\s+/g, ' ').trim().split(':')[0].replace(/\s*\(.*?\)\s*/g, ' ').trim();
      if (!cap || cap.length > 60 || /^Beispiel/.test(cap)) return;
      FIGS.push({ svg: svg.outerHTML, cap, c: c.i });
    });
  });
  return FIGS;
}
let FCH = null;
const fch = () => FCH || (FCH = Object.fromEntries(F.map(f => { const c = chOf(f); return [f[0], c ? c.i : -1]; })));
const chCount = i => [F.filter(f => fch()[f[0]] === i).length, figPool().filter(x => x.c === i).length, wch().filter(c => c === i).length];
function genWissen(chs, mcOnly){
  const idx = WQ.map((w, i) => i).filter(i => wch()[i] >= 0 && (!chs || !chs.length || chs.includes(wch()[i])) && (!mcOnly || WQ[i][1] === 'mc'));
  if (!idx.length) return null;
  const w = WQ[pick(idx)], c = wch()[WQ.indexOf(w)];
  if (w[1] === 'mc'){ const cap = w[3][w[4]]; const opts = shuffle(w[3].slice()); return { type: 'wis', cat: 'Wissensfragen', w, c, opts, cap }; }
  return { type: 'wis', cat: 'Wissensfragen', w, c, opts: null, cap: null };
}
function genFig(chs){
  const all = figPool(); if (all.length < 4) return null;
  const pool = chs && chs.length ? all.filter(x => chs.includes(x.c)) : all; if (!pool.length) return null;
  const q = pick(pool); const ppool = all;
  const same = ppool.filter(x => x.c === q.c && x.cap !== q.cap);
  const others = (same.length >= 3 ? same : ppool.filter(x => x.cap !== q.cap));
  const opts = [q.cap];
  for (let k = 0; k < 50 && opts.length < 4; k++){ const o = pick(others).cap; if (!opts.includes(o)) opts.push(o); }
  shuffle(opts);
  return { type: 'fig', cat: 'Bildfragen', q, opts };
}
function genCalc(cats, chs){
  const pool = chs && chs.length ? F.filter(f => chs.includes(fch()[f[0]])) : F.filter(f => cats.includes(f[2])); if (!pool.length) return null;
  for (let t = 0; t < 60; t++){
    const f = pick(pool), vars = f[3], g = f[4];
    if (sai()[f[0]] && Math.random() < 0.6){ const q = genSa(f); if (q) return q; }
    const ti = Math.floor(Math.random() * vars.length);
    if (vars[ti][2] === '–' && Math.random() < 0.5) continue;
    const vals = vars.map((v, i) => {
      const s = v[3];
      if (i === ti || v[2] === '–') return s;
      if (INT_UNITS.includes(v[2])) return Math.max(1, Math.round(s * rnd(0.6, 1.6)));
      if (v[2] === '°') return Math.round(s * rnd(0.7, 1.3) * 10) / 10;
      return sig3(s * rnd(0.6, 1.6));
    });
    const r = solve(g, vals, ti);
    if (!isFinite(r) || r <= 0) continue;
    if (INT_UNITS.includes(vars[ti][2]) && Math.abs(r - Math.round(r)) > 0.05) continue;
    return { type: 'calc', cat: f[2], f, ti, vals, r };
  }
  return null;
}

let sess = null;
function startSession(cats, n, list, chs){
  chs = chs && chs.length ? chs : null;
  const cc = cats.filter(c => c !== 'Bildfragen' && c !== 'Wissensfragen'), src = [];
  if (chs){ const [nf, ng, nw] = chs.map(chCount).reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [0, 0, 0]);
    if (nf) src.push([nf, () => genCalc(['*'], chs)]); if (ng) src.push([nf ? Math.min(ng, nf * 0.5) : ng, () => genFig(chs)]); if (nw) src.push([nw, () => genWissen(chs)]); }
  else { if (cc.length) src.push([cc.length, () => genCalc(cc)]); if (cats.includes('Bildfragen')) src.push([cc.length ? cc.length * 0.43 : 1, () => genFig()]); if (cats.includes('Wissensfragen')) src.push([cc.length ? Math.max(2, cc.length * 0.5) : 1, () => genWissen()]); }
  const tot = src.reduce((s, a) => s + a[0], 0);
  const gen = () => { let r = Math.random() * tot; for (const [wt, fn] of src){ if ((r -= wt) < 0) return fn(); } return src.length ? src[src.length - 1][1]() : null; };
  const qs = list ? list.map(q => Object.assign({}, q, { done: false, okk: false, ans: null, hint: false, shown: false, txt: '' })) : [];
  const key = q => q.type === 'calc' ? q.f[0] + ':' + q.ti : q.type === 'wis' ? q.w[2] : q.q.cap, seen = new Set();
  for (let k = 0; !list && qs.length < n && k < n * 12; k++){
    const q = gen();
    if (!q) continue;
    if (seen.has(key(q)) && k < n * 8) continue;
    seen.add(key(q)); qs.push(q);
  }
  if (!qs.length) return;
  sess = { qs, i: 0, t0: Date.now(), cats, chs };
  if (location.hash === '#ueben') route(); else location.hash = 'ueben';
}
function record(q, ok){
  const s = lern.stats[q.cat] = lern.stats[q.cat] || { n: 0, ok: 0 };
  s.n++; if (ok) s.ok++;
  const d = dayRec(); d.tasks++; if (ok) d.ok++;
  saveL();
}

