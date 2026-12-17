/* Timer */
lern.counted = Date.now();
// lern.counted liegt im Speicher, damit zwei Tabs dieselbe Lernzeit nicht doppelt zählen
addEventListener('storage', e => { if (e.key === 'fsm-lern' && e.newValue) try { Object.assign(lern, JSON.parse(e.newValue)); fixLern(); } catch (err) {} });
function beep(){ try { const a = new (window.AudioContext || window.webkitAudioContext)(); [0, 0.35].forEach(t => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(0.25, a.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t + 0.3); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.3); }); } catch (e) {} }
function tick(){
  const T = lern.timer, now = Date.now();
  if (T.end && T.mode === 'work'){ const d = dayRec(); d.sec += Math.max(0, Math.min(now, T.end) - (lern.counted || now)) / 1000; }
  if (T.end) lern.counted = now;
  if (T.end && now >= T.end){
    beep();
    if (T.mode === 'work'){ T.mode = 'break'; T.end = now + lern.brk * 60000; }
    else { T.mode = 'work'; T.end = null; T.left = null; }
    saveL();
  }
  const left = !isFinite(T.end || 0) ? 0 : T.end ? Math.max(0, Math.round((T.end - now) / 1000)) : (T.left != null ? T.left : (T.mode === 'work' ? lern.work : lern.brk) * 60);
  const txt = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
  const lbl = T.mode === 'work' ? 'Lernzeit' : 'Pause';
  if ($('#tclock')){
    $('#tclock').textContent = txt; $('#tmode').textContent = lbl + (T.end ? ' läuft' : ' (angehalten)');
    $('#tgo').textContent = T.end ? 'Pause' : (T.left != null ? 'Weiter' : 'Start');
    const m = Math.floor(dayRec().sec / 60); $('#tmin').textContent = m; $('#tbar').style.width = Math.min(100, m / lern.goal * 100) + '%';
  }
  const pill = $('#tpill');
  pill.hidden = !T.end || location.hash === '#lernen';
  pill.textContent = lbl + ' ' + txt;
  pill.classList.toggle('brk', T.mode === 'break');
  if (T.end) saveL();
  exTick();
}
setInterval(tick, 1000);
