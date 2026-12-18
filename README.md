# Formelsammlung – Lern-App für Metallberufe und Technische Fachwirte

[![CI](https://github.com/xu4ve/fachwirt-lernapp/actions/workflows/ci.yml/badge.svg)](https://github.com/xu4ve/fachwirt-lernapp/actions/workflows/ci.yml) [![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-blue.svg)](LICENSE) [![Live-Demo](https://img.shields.io/badge/Live--Demo-GitHub%20Pages-brightgreen.svg)](https://xu4ve.github.io/fachwirt-lernapp/)

Eine Web-App zur Prüfungsvorbereitung: digitale Formelsammlung mit umstellbarem Formelrechner, zufällig erzeugten Übungsaufgaben, simulierten Prüfungen mit Noten und Situationsaufgaben nach dem Muster der Fachwirt-Prüfung. Läuft komplett im Browser, ohne Server, ohne Konto, offline-fähig als einzelne HTML-Datei.

**Live:** [xu4ve.github.io/fachwirt-lernapp](https://xu4ve.github.io/fachwirt-lernapp/) *(wird von GitHub Pages bei jedem Push auf `main` neu gebaut)*

**Download:** [Formelsammlung.html](https://github.com/xu4ve/fachwirt-lernapp/releases/latest/download/Formelsammlung.html), eine Datei, im Browser öffnen, läuft offline.

![Startseite](docs/startseite.jpg)
![Formelrechner](docs/formelrechner.jpg)

## Funktionen

| | |
|---|---|
| **Tabellenbuch** | 141 Kapitel, 147 technische Zeichnungen (SVG), Volltextsuche mit Tippfehler-Korrektur und Synonymen |
| **Formelrechner** | 700 Formeln, nach jeder Größe umstellbar; numerischer Löser statt 700 × n handgeschriebener Umstellungen |
| **Üben** | Aufgaben mit Zufallswerten, Auswertung mit Toleranz, Einheiten und deutschem Zahlenformat („9.090 1/min“) |
| **Prüfung simulieren** | Zufällige Prüfung nach Bereich und Dauer, Timer, Punkte, Note nach dem üblichen 100-Punkte-Schlüssel |
| **Situationsaufgaben** | 97 Aufgaben, davon 6 große 240-Minuten-Aufgaben mit Anlagen; Punkteraster für offene Antworten |
| **Lernen** | Lerntimer (Pomodoro), Tagesziel, Wochenstatistik, Liste schwacher Kapitel aus den Prüfungsergebnissen, Export aller Ergebnisse als CSV (Excel-tauglich) sowie Sicherung des Lernstands als JSON-Datei zum Speichern und Wiederladen, beides lokal erzeugt |

## Technik und Entscheidungen

- **Eine Datei, keine Abhängigkeiten.** Vanilla JavaScript, HTML, CSS. Kein Framework, kein Bundler; die App selbst braucht kein `npm install` (nur die Oberflächentests nutzen Playwright). Die fertige App ist eine HTML-Datei, die man auch per USB-Stick weitergeben kann.
- **Logik als Module.** Rechenkern (`src/logik/`: Löser, Zahlenformat, Suche, Punkteraster) liegt in ES-Modulen. Der Build setzt sie ins HTML ein, die Tests importieren sie direkt. Die Ansichten (`src/ansichten/`) sind dagegen reine Textteile ohne `import`/`export`, siehe „Bekannte Schwächen“. So bleibt die App eine einzige Datei, und die Tests prüfen genau den ausgelieferten Code.
- **Inhalte getrennt vom Code.** Kapitel (`app_inhalte/*.html`), Formeln (`formeln_basis.js`, `formeln.js`), Aufgaben (`fallaufgaben.js`, `sachaufgaben.js`) und Wissensfragen (`wissen.js`) sind Daten. `app_inhalte/build_app.py` setzt sie in `app_template.html` ein.
- **Der Build prüft die Daten** und bricht ab, bevor Fehler online gehen: doppelte Formel-IDs, Aufgaben mit Verweis auf fehlende Kapitel, Sachaufgaben ohne Formel.
- **Formeln als Gleichung `f(x) = 0`.** Jede Formel ist eine Residuenfunktion; ein Newton-Verfahren mit Bisektions-Fallback löst nach jeder Größe auf.
- **Robust gegen kaputte Daten.** Fortschritt liegt im `localStorage`. Beim Laden wird jeder Eintrag geprüft und Ungültiges verworfen, damit manipulierte oder beschädigte Daten die App weder einfrieren noch Code einschleusen.
- **Barrierearm.** Tastaturbedienung, Sprunglink, ARIA-Beschriftungen, 44-px-Tippflächen auf Touch-Geräten, `prefers-reduced-motion`, Hell- und Dunkelmodus.
- **Datenschutz.** Keine Tracker, keine Cookies; nichts verlässt den Browser. Die veröffentlichte Fassung (`Formelsammlung.html`, GitHub Pages) lädt auch keine externen Schriften; nur die Variante für claude.ai (`metall_app.html`) bindet Google Fonts ein. Eine Content Security Policy in `Formelsammlung.html` (`default-src 'none'`, `connect-src 'none'`) erzwingt das: Der Browser blockiert jede Verbindung nach außen.

## Qualitätssicherung

- **Automatische Tests** (`tests/logic.test.mjs`, Node-Testrunner, ohne Abhängigkeiten): Zahlen- und Einheitenparser, Tippfehler-Distanz, alle 700 Formeln nach jeder Größe gelöst, Punkteraster aller offenen Aufgaben, Konsistenz der Situationsaufgaben (je 100 Punkte).
- **Oberflächentests** (`e2e/app.spec.mjs`, Playwright, Chromium) gegen die gebaute Datei mit CSP: Startseite ohne Konsolenfehler, Rechner (vc = 150, d = 40 → n = 1.193,66), Prüfung starten, abgeben und benoten, Suche mit Tippfehler, beschädigter `localStorage`, CSV-Download, Sicherung speichern und laden, Rechner auf dem Handy.
- **CI** (`.github/workflows/ci.yml`): Bei jedem Push und Pull Request laufen Build, Logik- und Oberflächentests; danach wird die Seite auf GitHub Pages veröffentlicht.
- **Audits in mehreren Runden** zu Sicherheit, Design, Funktion und fachlicher Richtigkeit. Gefundene und behobene Fehler, unter anderem:
  - Prototype-Pollution: Ein Link wie `#rechner-__proto__` legte die App lahm → Nachschlagetabelle ohne Prototyp.
  - Beschädigter `localStorage` führte zu Endlosschleifen und gespeichertem XSS → Validierung jedes Feldes beim Laden und beim Abgleich zwischen Tabs.
  - Suche blockierte bei 300 eingefügten Wörtern 8 Sekunden → Tippfehler-Korrektur auf die ersten Wörter begrenzt.
  - Der Formel-Löser akzeptierte bei Formeln mit `2^n` oder `e^x` Überlauf-Werte als Lösung (gefunden durch den Test über alle Formeln) → endliche, absolute Fehlerschranke.
  - Ungültige Einträge im Prüfungsverlauf ließen die Seite „Prüfung simulieren“ stumm ausfallen (gefunden durch den Oberflächentest) → Verlaufseinträge werden beim Laden einzeln geprüft.
  - Richtige Antworten wie „88 dB(A)“ bekamen 0 Punkte → Einheitenerkennung erweitert.

## Lokal starten

```bash
python app_inhalte/build_app.py   # erzeugt metall_app.html und Formelsammlung.html
node --test tests/*.test.mjs      # Logiktests (Node 22+)
npm ci && npx playwright install chromium && npx playwright test   # Oberflächentests
python -m http.server 8765        # dann http://localhost:8765/Formelsammlung.html
```

## Projektaufbau

```
app_template.html          Seitengerüst: HTML, CSS, gemeinsame Grundlagen (rund 400 Zeilen)
src/ansichten/             Eine Datei je Ansicht (Rechner, Prüfung, Lernen, Suche …), Reihenfolge in build_app.py
src/logik/                 Rechenkern als ES-Module (Löser, Zahlen, Suche, Punkteraster)
formelsammlung_metall.html Grundkapitel des Tabellenbuchs
app_inhalte/
  build_app.py             Build und Datenprüfung
  formeln_basis.js         Grundformeln (eine Zeile je Formel)
  [fmpwtqabv]NN.html       weitere Kapitel (Buchstabe = Fachbereich)
  formeln.js               zusätzliche Formeln
  fallaufgaben.js          Situationsaufgaben (eine JSON-Zeile je Aufgabe)
  sachaufgaben.js          Textaufgaben zu Formeln
  wissen.js                Wissensfragen
tests/logic.test.mjs       Tests
.github/workflows/ci.yml   Build, Tests, Deployment
```

### Formelformat

Eine Formel ist eine Zeile `[id, Name, Bereich, Größen, Residuum, Umstellungen, Standardziel, Kapitel]`, z. B.

```js
["schnitt", "Schnittgeschwindigkeit", "Fertigung",
 [["vc", "v<sub>c</sub>", "m/min", 150], ["d", "d", "mm", 40], ["n", "n", "1/min", 1194]],  // [Schlüssel, Zeichen, Einheit, Beispielwert]
 (vc, d, n) => vc - PI * d * n / 1000,                                                     // Residuum: 0, wenn die Gleichung stimmt
 { vc: "v<sub>c</sub> = π · d · n / 1000", ... }, "n"]
```

Das Zeilenformat ist bewusst kompakt: 700 Formeln bleiben je eine Zeile und lassen sich gut vergleichen und ergänzen.

## Bekannte Schwächen

- Die Ansichten in `src/ansichten/` sind nur auf Dateien verteilt, keine echten Module: Der Build setzt sie in fester Reihenfolge in einen gemeinsamen Gültigkeitsbereich ein, und sie teilen sich den Zustand (`lern`, `exam`, `situ` …). Das ist bewusst der kleinste Schritt; das Ergebnis ist byte-identisch zur Datei vor der Aufteilung. Nächster Schritt wäre, den Zustand in ein eigenes Modul zu legen und die Ansichten per `import` daran zu binden.
- Viele Zeilen in der Oberfläche sind lang, weil HTML-Vorlagen als Template-Strings im Code stehen.

## Entstehung

Konzept, Auswahl und Gliederung der Inhalte, fachliche Prüfung und Abnahme: von mir. Umgesetzt mit Claude (Anthropic) als KI-Programmier- und Recherchewerkzeug; jede Änderung habe ich geprüft, getestet und freigegeben.

## Hinweis

Alle Erklärungen und Aufgaben sind eigene Formulierungen. Das Projekt enthält keine Original-Prüfungsaufgaben der Kammern und keine Tabellen aus Fachbüchern. Ohne Gewähr: Für Prüfungen gelten die aktuellen Normen, Gesetze und Unterlagen der zuständigen Kammer.

## Lizenz

[MIT](LICENSE)
