import { test, expect } from '@playwright/test';

const APP = '/Formelsammlung.html';

// Sammelt Konsolenfehler, Skriptfehler und CSP-Verstöße einer Seite
function fehler(page){
  const liste = [];
  page.on('console', m => { if (m.type() === 'error') liste.push(m.text()); });
  page.on('pageerror', e => liste.push(e.message));
  return liste;
}

test('Startseite lädt ohne Fehler in der Konsole', async ({ page }) => {
  const f = fehler(page);
  await page.goto(APP);
  await expect(page.getByRole('heading', { name: 'Formelsammlung und Lernhilfe für Metallberufe.' })).toBeVisible();
  await expect(page.locator('.tile').first()).toBeVisible();
  expect(f).toEqual([]);
});

test('Rechner: vc = 150 m/min und d = 40 mm ergeben n = 1.193,66 1/min', async ({ page }) => {
  await page.goto(APP + '#rechner-schnitt');
  await page.getByRole('button', { name: 'n', exact: true }).click();
  await page.locator('#in-vc').fill('150');
  await page.locator('#in-d').fill('40');
  await expect(page.locator('#ov')).toContainText('1.193,66');
});

test('Prüfung starten, abgeben und Note sehen', async ({ page }) => {
  page.on('dialog', d => d.accept()); // "Aufgaben ohne Antwort. Trotzdem abgeben?"
  await page.goto(APP + '#pruefung');
  await page.locator('#exstart').click();
  await expect(page.locator('.exq').first()).toBeVisible();
  await page.locator('#exsub').click();
  await expect(page.getByText('Note nach dem Punkteschlüssel')).toBeVisible();
  await expect(page.locator('#main h2')).toContainText('von');
  // Das Ergebnis übersteht ein Neuladen und steht im Verlauf
  await page.locator('#exnew').click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Prüfung simulieren', exact: true })).toBeVisible();
  await expect(page.getByText('Noch keine Prüfung abgelegt.')).toHaveCount(0);
});

test('Suche findet „Drehzahl“ trotz Tippfehler „Drehzal“', async ({ page }) => {
  await page.goto(APP);
  await page.locator('#q').fill('Drehzal');
  await expect(page.locator('#res')).toContainText('Drehzahl');
});

test('Kaputter localStorage legt die App nicht lahm', async ({ page }) => {
  await page.addInitScript(() => {
    for (const k of ['fsm-lern', 'fsm-exam', 'fsm-situ', 'fsm-ui']) localStorage.setItem(k, '{kaputt');
    localStorage.setItem('fsm-lern', JSON.stringify({ stats: 'x', days: 5, exams: [{ p: '<img src=x onerror=alert(1)>' }], goal: 'NaN' }));
  });
  const f = fehler(page);
  page.on('dialog', d => { f.push('Dialog: ' + d.message()); d.dismiss(); });
  await page.goto(APP);
  await expect(page.getByRole('heading', { name: 'Formelsammlung und Lernhilfe für Metallberufe.' })).toBeVisible();
  for (const [h, titel] of [['lernen', 'Lernen und Üben'], ['pruefung', 'Prüfung simulieren'], ['situ', 'Situationsaufgaben im Prüfungsschema']]){
    await page.goto(APP + '#' + h);
    await expect(page.getByRole('heading', { name: titel, exact: true })).toBeVisible();
  }
  expect(f).toEqual([]);
});

test('Lern-Übersicht: Ergebnisse als CSV herunterladen', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('fsm-lern', JSON.stringify({ exams: [{ d: '2026-12-02', code: 'T-1', p: 71, got: 35, tot: 49 }] })));
  await page.goto(APP + '#lernen');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Ergebnisse als CSV' }).click()]);
  expect(dl.suggestedFilename()).toMatch(/^lernergebnisse-\d{4}-\d{2}-\d{2}\.csv$/);
  const text = (await import('node:fs')).readFileSync(await dl.path(), 'utf8');
  expect(text).toContain('Typ;Datum;Bezeichnung;Erreicht;Möglich;Prozent;Minuten');
  expect(text).toContain('Prüfung;2026-12-02;T-1;35;49;71;');
});
