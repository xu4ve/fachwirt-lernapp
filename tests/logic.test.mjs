// Tests für die Kernlogik der App. Die Module in src/logik werden beim Build ins HTML eingesetzt;
// hier werden dieselben Dateien direkt importiert. Start: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sq, PI, rad, deg } from '../src/logik/mathe.js';
import { num, fmt } from '../src/logik/zahlen.js';
import { solve } from '../src/logik/solver.js';
import { lev } from '../src/logik/suche.js';
import { raster } from '../src/logik/punkteraster.js';

const read = f => readFileSync(new URL('../app_inhalte/' + f, import.meta.url), 'utf8').trim().replace(/,$/, '');
// Formeln sind Datenzeilen [id, Name, Bereich, Größen, Residuum, Umstellungen, Ziel, Kapitel] mit Rechenfunktionen.
const F = new Function('sq', 'PI', 'rad', 'deg', `return [${read('formeln_basis.js')},${read('formeln.js')}];`)(sq, PI, rad, deg);
const fa = read('fallaufgaben.js').split('\n').filter(l => l.trim().startsWith('{')).map(l => JSON.parse(l.trim().replace(/,$/, '')));

test('Antworten werden mit Einheit, Tausenderpunkt und Dezimalkomma gelesen', () => {
  const cases = [['1.194', 1194], ['1.194,5', 1194.5], ['2.5', 2.5], ['0,8', 0.8], ['9.090 1/min', 9090],
    ['300 Stück', 300], ['85 %', 85], ['88 dB(A)', 88], ['10 –', 10], ['−5', NaN], ['-5 mm', -5], ['1,2,3', NaN], ['', NaN], ['abc', NaN]];
  for (const [s, want] of cases) assert.ok(Object.is(num(s), want) || num(s) === want, `${s} → ${num(s)}, erwartet ${want}`);
});

test('Zahlenausgabe im deutschen Format', () => {
  assert.equal(fmt(1193.662), '1.193,66');
  assert.equal(fmt(0.5), '0,5');
  assert.equal(fmt(NaN), '–');
});

test('Tippfehler-Abstand (Damerau-Levenshtein)', () => {
  assert.equal(lev('drehzal', 'drehzahl'), 1);
  assert.equal(lev('ab', 'ba'), 1);
  assert.equal(lev('', 'abc'), 3);
});

test(`alle ${'Formeln'} sind mit ihren Beispielwerten stimmig und nach jeder Größe lösbar`, () => {
  assert.ok(F.length > 600, 'zu wenige Formeln: ' + F.length);
  const fails = [];
  for (const f of F){
    const vars = f[3], g = f[4], v = vars.map(x => x[3]);
    const scale = 1 + Math.max(...v.map(Math.abs));
    if (!(Math.abs(g(...v)) <= 2e-2 * scale)) { fails.push(`${f[0]}: Beispielwerte passen nicht (Rest ${g(...v)})`); continue; }
    vars.forEach((x, k) => {
      const start = v.slice(); start[k] = v[k] * 1.7 + 1;
      const r = solve(g, start, k), a = v.slice(); a[k] = r;
      if (!Number.isFinite(r) || Math.abs(g(...a)) > 1e-6 * scale) fails.push(`${f[0]}.${x[0]}: ${r}`);
    });
  }
  assert.deepEqual(fails, []);
});

test('Löser meldet „keine Lösung“, wenn die gesuchte Größe nicht vorkommt', () => {
  const f = F.find(f => f[0] === 'schnitt');
  assert.ok(Number.isNaN(solve(f[4], [0, 0, 1], 2)));
});

test('Punkteraster geht bei allen offenen Teilaufgaben in der Punktzahl auf', () => {
  const open = fa.flatMap(d => d.a).filter(a => a.typ !== 'calc');
  assert.ok(open.length > 200);
  for (const a of open){
    const r = raster(a);
    if (!r) { assert.match(a.l, /\d\s*Punkt/, 'kein Raster und keins im Lösungshinweis: ' + a.f); continue; }
    assert.doesNotMatch(r, /NaN|undefined/);
    const p = [...r.matchAll(/(\d+(?:,\d+)?) P\b/g)].map(m => +m[1].replace(',', '.'));
    const n = +(r.match(/ersten (\d)/) || [])[1];
    const sum = n ? p[0] * n : p.length === 2 ? p[0] + p[1] : p[0];
    assert.ok(Math.abs(sum - a.p) < 0.05, `${a.p} P, Raster ergibt ${sum}: ${r}`);
  }
});

test('Situationsaufgaben haben gültige Punkte und Lösungen', () => {
  for (const d of fa){
    assert.ok(d.titel && d.sit && d.a.length, d.titel);
    if (d.teil === 'Situationsaufgabe') assert.equal(d.a.reduce((s, a) => s + a.p, 0), 100, d.titel);
    for (const a of d.a){
      assert.ok(a.p > 0 && a.f && a.l, d.titel);
      if (a.typ === 'calc') assert.ok(Number.isFinite(a.r), `${d.titel}: ${a.f}`);
    }
  }
});
