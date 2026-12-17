# Baut die App: Kapitel aus der Formelsammlung (+ geprüfte Recherche-Kapitel) als JSON in die Vorlage einsetzen
import os, re, json, html, glob
W = os.getcwd()
SP = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(W, "formelsammlung_metall.html"), encoding="utf-8").read()
tpl = open(os.path.join(W, "app_template.html"), encoding="utf-8").read()
end = src.index('<div class="note" style="margin-top:14px">')
body = re.sub(r"<!--.*?-->", "", src[:end], flags=re.S)
KEYS = [["Einheiten", "Geometrie", "Zahlensysteme", "Physikalische", "Wärmelehre", "Festigkeitslehre", "Allgemeine Tabellen"],
        ["Fertigungstechnik", "Fügetechnik", "Umformen", "Schleifen", "Schweißen"],
        ["Technische Kommunikation", "CAD", "Technisches Zeichnen", "Bemaßung", "Senkungen", "Symbole"],
        ["ISO-System", "Toleranzangaben", "ISO-GPS", "Technische Oberflächen", "Messtechnik"],
        ["Werkstoffe", "Werkstoffnummern", "Wärmebehandlung", "Kunststoffe", "Halbzeuge", "Härtevergleich"],
        ["Maschinenelemente", "Normteile", "Lager", "Weitere Gewinde", "Welle-Nabe"],
        ["Fluidtechnik", "Elektrische Grundlagen", "Elektrische und elektronische", "CNC", "Pneumatikzylinder"],
        ["Arbeits- und Umweltschutz", "Instandhaltung", "Kostenrechnung"]]

def split(b, gfix=None):
    ms = list(re.finditer(r"<h2[^>]*>(.*?)</h2>", b, flags=re.S))
    out = []
    for i, m in enumerate(ms):
        title = html.unescape(re.sub("<[^>]+>", "", m.group(1))).strip()
        inner = b[m.end(): ms[i + 1].start() if i + 1 < len(ms) else len(b)].strip()
        g = next((gi for gi, ks in enumerate(KEYS) if any(title.startswith(k) for k in ks)), 7)
        if gfix is not None: g = gfix
        out.append({"t": title, "g": g, "h": inner})
    return out

chapters = split(body)
extra = sorted(glob.glob(os.path.join(SP, "*.html")), key=lambda f: [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", os.path.basename(f))])
for f in extra:
    m = re.match(r"([fmpwtqabv])\d+\.html$", os.path.basename(f))
    gfix = {"p": 0, "f": 1, "t": 2, "q": 3, "w": 4, "m": 5, "a": 6, "b": 7, "v": 8}[m.group(1)] if m else None
    chapters += split(open(f, encoding="utf-8-sig").read(), gfix)
chapters = sorted(chapters, key=lambda c: c["g"])  # stabil: neue Kapitel ans Ende ihres Registers
ef = os.path.join(SP, "formeln.js")
extra_f = ""
if os.path.exists(ef):
    extra_f = "," + open(ef, encoding="utf-8-sig").read().strip().rstrip(",")
ew = os.path.join(SP, "wissen.js")
extra_w = open(ew, encoding="utf-8-sig").read().strip().rstrip(",") if os.path.exists(ew) else ""
es = os.path.join(SP, "sachaufgaben.js")
extra_s = open(es, encoding="utf-8-sig").read().strip().rstrip(",") if os.path.exists(es) else ""
ea = os.path.join(SP, "fallaufgaben.js")
extra_a = open(ea, encoding="utf-8-sig").read().strip().rstrip(",") if os.path.exists(ea) else ""
# Prüfungen: bricht den Bau ab, bevor Fehler online gehen
def rows(x): return [json.loads(l.strip().rstrip(",")) for l in x.splitlines() if l.strip()[:1] in ("[", "{")]
basis_f = open(os.path.join(SP, "formeln_basis.js"), encoding="utf-8-sig").read().strip().rstrip(",")
ids = re.findall(r'^\s*\["(\w+)",', basis_f + "\n" + extra_f.lstrip(","), flags=re.M)
assert len(ids) > 600 and len(ids) == len(set(ids)), ("Formel-ID doppelt", sorted({i for i in ids if ids.count(i) > 1}))
fa = rows(extra_a)
assert len(fa) == len({a["titel"] for a in fa}), "Aufgabentitel doppelt"
for k in [w[0] for w in rows(extra_w)] + [k for a in fa for k in a.get("kap", [])]:
    assert any(c["t"].startswith(k) for c in chapters), ("Kapitel fehlt", k)
for x in rows(extra_s):
    assert x[0] in ids, ("Sachaufgabe ohne Formel", x[0])
data = json.dumps(chapters, ensure_ascii=False).replace("</", "<\\/")
# Logik-Module (src/logik) als normalen Code einsetzen; die Tests importieren dieselben Dateien als ES-Module
LOGIK = ["mathe", "zahlen", "solver", "suche", "punkteraster", "csv"]
logik = "\n".join(re.sub(r"^export ", "", open(os.path.join(W, "src", "logik", n + ".js"), encoding="utf-8").read(), flags=re.M) for n in LOGIK)
assert not re.search(r"^\s*(import|export)\b", logik, flags=re.M), "Modul nutzt import/export, das im Browser-Skript nicht geht"
# Ansichten: Textteile des Skripts im selben Block-Gültigkeitsbereich, Reihenfolge wie früher im Template (sie zählt: const, laufende Anweisungen)
ANSICHTEN = ["merkliste", "navigation", "rechner", "startseite", "bildtafeln", "kapitel", "suche", "aufgaben", "lernen", "pruefung",
             "lerntimer", "tutor", "situationen", "tutor-chat", "start"]
_vorhanden = sorted(f[:-3] for f in os.listdir(os.path.join(W, "src", "ansichten")) if f.endswith(".js"))
assert _vorhanden == sorted(ANSICHTEN), "src/ansichten und ANSICHTEN passen nicht zusammen: " + str(set(_vorhanden) ^ set(ANSICHTEN))
ansichten = "".join(open(os.path.join(W, "src", "ansichten", n + ".js"), encoding="utf-8").read() for n in ANSICHTEN).rstrip("\n")
out = tpl.replace("/*ANSICHTEN*/", ansichten).replace("/*LOGIK*/", logik).replace("/*FORMELN*/", basis_f).replace("/*CHAPTERS*/", data).replace("/*EXTRA_F*/", extra_f).replace("/*EXTRA_W*/", extra_w).replace("/*EXTRA_S*/", extra_s).replace("/*EXTRA_A*/", extra_a)
open(os.path.join(W, "metall_app.html"), "w", encoding="utf-8").write(out)
print(len(chapters), "Kapitel (", len(extra), "Zusatzdateien ),", round(len(out) / 1024), "KB")

# Standalone-Datei ohne Claude: ohne Google-Fonts-Nachladen (Datenschutz beim Hosten)
_s = open("metall_app.html", encoding="utf-8").read()
_t = re.sub(r'<link[^>]*fonts\.g(oogleapis|static)\.com[^>]*>\n?', "", _s)
assert "fonts.googleapis" not in _t
# CSP: die Seite darf nichts nachladen und nichts verschicken; nur ihr eigenes Inline-Skript und -CSS laufen
CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'"
_t = _t.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="' + CSP + '">', 1)
assert "Content-Security-Policy" in _t
open("Formelsammlung.html", "w", encoding="utf-8").write(_t)
