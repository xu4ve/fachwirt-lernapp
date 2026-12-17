function renderCalc(){
  const f = FM[cur.f] || F[0], [id, name, cat, vars, g, forms] = f;
  const st = store[id] || {}; const target = forms[st._t] ? st._t : f[6];
  const vals = vars.map(v => st[v[0]] !== undefined ? st[v[0]] : v[3]);
  const ti = vars.findIndex(v => v[0] === target);
  const ch = chOf(f);
  const sib = F.filter(x => x[2] === cat && x[0] !== id).slice(0, 6);
  $('#main').innerHTML = `<div class="crumb"><i style="background:${CAT_COL[cat] || '#1240e0'}"></i>Rechner · ${esc(cat)}</div><div class="h2row"><h2>${name}</h2>${starBtn('rechner-' + id)}</div>
   <section class="sheet" aria-live="polite">
    <div class="vars"><span class="lbl">Gesucht:</span>${vars.map(v => `<button class="var" data-t="${v[0]}" aria-pressed="${v[0] === target}">${v[1]}</button>`).join('')}</div>
    <div class="eq"><div class="lbl">Automatisch umgestellt nach ${vars[ti][1]}</div><div class="big">${forms[target]}</div><div class="base">Grundformel: <b>${forms[vars[0][0]]}</b></div></div>
    <div class="io">
     <div class="inputs">${vars.map((v, i) => i === ti ? '' : `<div class="inp"><label for="in-${v[0]}"><b>${v[1]}</b></label><div class="u"><input id="in-${v[0]}" data-k="${v[0]}" inputmode="decimal" value="${esc(String(isFinite(vals[i]) ? +Number(vals[i]).toPrecision(10) : vals[i]).replace('.', ','))}"><span>${v[2]}</span></div>${rngOf(v, vals[i])}</div>`).join('')}
      <button class="chip" id="reset" style="justify-self:start;margin-top:4px">Beispielwerte</button></div>
     <div class="out"><div class="k">${vars[ti][1]} =</div><div class="v" id="ov">–</div><div id="oe"></div><div class="row"><button id="copy">Ergebnis kopieren</button><button id="take">Als Startwert übernehmen</button><button data-ask="calc">Erklären lassen</button></div></div>
    </div>
    <div class="steps" id="steps"></div>
   </section>
   ${ch ? `<div class="rel" style="margin-top:16px"><b>Im Tabellenbuch:</b><a href="#${ch.id}">${ch.i + 1}. ${esc(ch.t)}</a></div>` : ''}
   ${sib.length ? `<div class="rel"><b>Weitere Formeln · ${esc(cat)}:</b>${sib.map(x => `<a href="#rechner-${x[0]}">${x[1]}</a>`).join('')}</div>` : ''}
  <p class="note2">Klick auf eine Größe unter „Gesucht“ stellt die Formel danach um. Konstanten: g = 9,81 m/s², π. Einheiten wie angegeben eingeben; Dezimalkomma; ein Punkt vor genau drei Ziffern gilt als Tausenderpunkt. Ergebnisse sind gerundet. Eingaben werden in diesem Browser gespeichert.</p>`;
  const compute = () => {
    const v = vars.map((x, i) => i === ti ? vals[i] : num($('#in-' + x[0]).value));
    const bad = vars.filter((x, i) => i !== ti && !isFinite(v[i]));
    let r = NaN; if (!bad.length) r = solve(g, v, ti);
    const unit = vars[ti][2] === '–' ? '' : vars[ti][2];
    { const ov = $('#ov'), nv = isFinite(r) ? `${esc(fmt(r))}<small>${esc(unit)}</small>` : '–'; if (ov.innerHTML !== nv){ ov.innerHTML = nv; ov.classList.remove('tick'); void ov.offsetWidth; ov.classList.add('tick'); } }
    $('#oe').innerHTML = bad.length ? `<div class="err">Bitte eine Zahl eingeben für: ${bad.map(x => x[1]).join(', ')}</div>` : (!isFinite(r) ? '<div class="err">Mit diesen Werten gibt es keine Lösung (z. B. Division durch null oder Wurzel aus negativer Zahl).</div>' : (r < 0 || v.some((x, i) => i !== ti && x < 0)) ? '<div class="err">Negativer Wert: Vorzeichen prüfen, Drehzahlen, Längen und Massen sind nie negativ.</div>' : '');
    $('#steps').innerHTML = isFinite(r) ? `Gegeben: ${vars.map((x, i) => i === ti ? '' : `<code>${x[1]} = ${esc(fmt(v[i]))} ${esc(x[2] === '–' ? '' : x[2])}</code>`).filter(Boolean).join(' · ')} → gesucht <code>${vars[ti][1]} = ${esc(fmt(r))} ${esc(unit)}</code>` : '';
    return r;
  };
  let last = compute();
  document.querySelectorAll('.inp input[data-k]').forEach(inp => inp.addEventListener('input', e => {
    store[id] = store[id] || {}; const n = num(inp.value); if (isFinite(n)) store[id][inp.dataset.k] = n; store[id]._t = target; save(); last = compute();
    const r = $('#rg-' + inp.dataset.k); if (r && e.isTrusted && isFinite(n)) r.value = n;
  }));
  document.querySelectorAll('.rng').forEach(r => r.addEventListener('input', () => {
    const inp = $('#in-' + r.dataset.r), p = 10 ** (Math.floor(Math.log10(+r.max - +r.min)) - 2); inp.value = String(+(Math.round(+r.value / p) * p).toPrecision(6)).replace('.', ','); inp.dispatchEvent(new Event('input'));
  }));
  document.querySelectorAll('.var').forEach(b => b.onclick = () => {
    store[id] = store[id] || {}; if (isFinite(last)) store[id][target] = last; store[id]._t = b.dataset.t; save(); renderCalc(); const first = document.querySelector('.inp input'); if (first) first.focus();
  });
  $('#reset').onclick = () => { delete store[id]; save(); renderCalc(); };
  $('#copy').onclick = async e => { try { await navigator.clipboard.writeText(fmt(last) + ' ' + (vars[ti][2] === '–' ? '' : vars[ti][2])); e.target.textContent = 'Kopiert'; } catch (err) { e.target.textContent = 'Kopieren nicht möglich'; } };
  $('#take').onclick = () => { if (!isFinite(last)) return; store[id] = store[id] || {}; store[id][target] = last; save(); };
}

