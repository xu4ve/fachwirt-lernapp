# Formelsammlung Metall

[![CI](https://github.com/xu4ve/fachwirt-lernapp/actions/workflows/ci.yml/badge.svg)](https://github.com/xu4ve/fachwirt-lernapp/actions/workflows/ci.yml) [![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-blue.svg)](LICENSE)

Ich bereite mich gerade auf den Technischen Fachwirt vor und habe mir dafür eine Lern-App gebaut. Das Herzstück ist ein Formelrechner: Formel wählen, bekannte Werte eintragen, und die App stellt selbst nach der gesuchten Größe um. Dazu gibt es Übungsaufgaben, Prüfungssimulationen und Situationsaufgaben im Stil der Fachwirt-Prüfung.

Die App läuft im Browser, braucht kein Konto und speichert nichts außerhalb deines Geräts.

**[Ausprobieren](https://xu4ve.github.io/fachwirt-lernapp/)** · [Als Datei herunterladen](https://github.com/xu4ve/fachwirt-lernapp/releases/latest/download/Formelsammlung.html) (läuft auch offline)

![Startseite](docs/startseite.jpg)
![Formelrechner](docs/formelrechner.jpg)

## Was drin ist

- Tabellenbuch mit 141 Kapiteln und einer Suche, die auch Tippfehler versteht
- 700 Formeln, jede nach jeder Größe auflösbar
- Übungsaufgaben mit Zufallswerten
- Prüfungssimulation mit Timer und Note
- 97 Situationsaufgaben mit Punkteraster
- Lernstatistik; der Lernstand lässt sich als Datei sichern

## Wie es funktioniert

Die App ist eine einzige HTML-Datei ohne Abhängigkeiten. Kapitel, Formeln und Aufgaben liegen als Daten getrennt vom Code. Ein Python-Skript setzt alles zusammen und bricht ab, wenn etwas nicht zusammenpasst, zum Beispiel wenn eine Aufgabe auf ein Kapitel verweist, das es nicht gibt.

Statt jede Formel drei- bis fünfmal von Hand umzustellen, ist jede als Gleichung f(x) = 0 hinterlegt. Ein Newton-Verfahren sucht die Lösung, und wenn es nicht konvergiert, übernimmt eine Bisektion.

Getestet wird auf zwei Ebenen: Logiktests prüfen unter anderem, dass sich alle 700 Formeln nach jeder Größe lösen lassen. Oberflächentests mit Playwright klicken die fertige Seite durch. Beides läuft bei jedem Push in GitHub Actions, danach wird die Seite automatisch veröffentlicht.

## Fehler, die ich unterwegs gefunden habe

- Ein Link wie `#rechner-__proto__` hat die ganze App lahmgelegt (Prototype Pollution).
- Beschädigte Daten im Browser-Speicher führten zu Endlosschleifen und ließen sich sogar nutzen, um Code einzuschleusen. Jetzt wird beim Laden jeder Eintrag geprüft.
- Der Löser hat bei Formeln mit `e^x` Überlaufwerte als Lösung akzeptiert. Aufgefallen ist das erst durch den Test über alle Formeln.
- Ein kaputter Eintrag im Prüfungsverlauf ließ die Seite „Prüfung simulieren“ ohne Fehlermeldung ausfallen. Gefunden hat das ein Oberflächentest.
- „88 dB(A)“ wurde als falsche Antwort gewertet, weil die Einheit nicht erkannt wurde.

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

Inhalte, Aufbau und fachliche Prüfung kommen von mir, den Code habe ich zusammen mit Claude geschrieben.

## Hinweis

Alle Erklärungen und Aufgaben sind eigene Formulierungen. Das Projekt enthält keine Original-Prüfungsaufgaben der Kammern und keine Tabellen aus Fachbüchern. Ohne Gewähr: Für Prüfungen gelten die aktuellen Normen, Gesetze und Unterlagen der zuständigen Kammer.

## Lizenz

[MIT](LICENSE)
