# Quellen der Recherche-Kapitel

# Quellen

## halbzeuge.html – Halbzeuge und Stahlprofile

- **Rund-, Vierkant-, Sechskant-, Flachstahl, Bleche, Rohre:** selbst berechnet mit ρ = 7,85 kg/dm³ (m' = A·ρ), Python-Skript. Theoretische Massen, scharfkantig, ohne Toleranzen.
- Rohr-Außendurchmesser: gängige Reihe nach EN 10220 (Wanddicken als Beispielauswahl, Masse berechnet).
- **IPE, HEA, UPN:** Lagerlisten STAD (Stahlhändler), Werte nach EN 10365
  - https://www.stad.fr/de/stahl-trager-formstahl-lager-ipe
  - https://www.stad.fr/de/stahl-trager-formstahl-lager-he
  - https://www.stad.fr/de/stahl-trager-formstahl-lager-upn
  - Abgleich der Maße h, b, s, t: https://www.wermac.org/steel/dim_hea.html und https://www.wermac.org/steel/dim_unp_upe.html (Maße identisch, Massen dort ca. 2 % höher – ältere Tabellenbasis)
  - HEA 100/200 zusätzlich: engineeringtoolbox (HE-A Steel Beams), Montanstahl-Katalog (archiexpo), projectmaterials.com – 16,7 bzw. 42,3 kg/m bestätigt
- **Winkel L (EN 10056-1):**
  - Murray Steel Products, Equal Angles nach BS EN 10056-1: https://murraysteelproducts.com/offers/structural/equal-angles (50×50×6 bis 120×120×12)
  - L 50×50×5 = 3,77 kg/m laut EN-10056-1-Tabellenauszug (Suchergebnis)
  - Kleine Größen (20–40, 70×7) selbst berechnet: A = t·(2a − t) + (1 − π/4)·(r1² − 2·r2²) mit den üblichen Radien; die Formel reproduziert alle Händlerwerte ab 50×50 exakt (3,77 / 4,47 / 5,42 / 9,63 / 11,9 / 15,0 / 21,6 / 12,2).
  - Zum Vergleich wermac.org (https://www.wermac.org/steel/dim_angle_eq.html): Werte dort 1–3 % höher, nicht übernommen.

## haertevergleich.html – Härtevergleich und Festigkeit

- Umwertungstabelle: DIN EN ISO 18265, Tabelle A.1 (Auszug), in zwei voneinander unabhängigen Händlertabellen gegengeprüft:
  - W+S Stahl, Härtevergleichstabelle: https://ws-stahl.de/wp-content/uploads/2020/12/Haertevergleichstabelle-DE.pdf
  - Studer-Biennaform, Vergleichstabelle Zugfestigkeit–Härte (JAS-003, 2025): https://www.studersa.com/file/1855/Legierungen%20/%20Tech-Sheets/SBA%20-%20Tech%20Sheet%20/%20Werkstoffe/sba-003-vergleichstabelle-zugfestigkeit-haerte.pdf
  - Bibliografische Angaben zur Norm: https://www.iso.org/standard/53810.html (ISO 18265:2013, 2024 bestätigt)
- Faustformeln R<sub>m</sub> ≈ 3,3·HV / 3,5·HB: Vorgabe des Auftrags, an den Tabellenwerten nachgeprüft (Verhältnisse 3,20–3,26 bzw. 3,37–3,43).
- Formeln und Anwendungsgrenzen der Prüfverfahren: zusammengefasst nach DIN EN ISO 6506-1, 6507-1, 6508-1 (Fachwissen, nicht aus einer Online-Quelle wörtlich übernommen).


# Quellen

## gewindearten.html (Weitere Gewinde)
- ZIMM GmbH: Konstruktionshinweise Gewindetechnik (Formeln d3 = d − (P + 2·ac), D1 = d − P, D4 = d + 2·ac; Werte Tr 10×2) – https://de.zimm.com/wp-content/uploads/2018/10/konstruktionshinweise-gewindetechnik_1.pdf
- Händlertabellen Trapezgewinde (Tr 32×6, Tr 40×7 bestätigt), z. B. https://www.baustoffshop.de/infothek/gewindetabelle/
- DIN 103-3 / DIN 103-4 (Nennmaße, Toleranzen) – nur Titel/Inhaltsverzeichnis auf din.de, nicht der Normtext
- Gewindetabelle G (ISO 228) und Kernlochangaben (Herstellerdatenblätter Gewindebohrer): https://www.mikrocontroller.net/attachment/285927/Gewinde.pdf ; Hoffmann-Group-Datenblätter, z. B. https://cdn.hoffmann-group.com/dsh/de-DE/dsh_de-de_17202.pdf
- REMS Gewindetabellen (nur als Treffer, Abruf scheiterte): https://www.rems.de/dl/10_cat/deu-AUT/sections/Gewindetabellen-deu-AUT.pdf
- UNC/UNF-Bohrertabellen: https://www.zoro.com/resourcehub/tap-drill-size-chart/ ; https://faculty.etsu.edu/hemphill/tap_drill.htm ; https://medesign.seas.upenn.edu/index.php/Guides.TapDrillChart
- Eigene Berechnungen (Python): Trapez-Maße aus Formeln, G-Kern-Ø D1 = d − 1,2807·P, Zoll-Umrechnung, mm-Werte der Zollbohrer

## welle_nabe.html (Welle-Nabe, Gleitlager, Dichtungen)
- Gleitlager: norelem-Datenblatt Sinterbronze (v max 6 m/s, pv 2,45) – https://static.mercateo.com/d0/8bb0f47331e44f0d8d090790785a1049/pdf/doc_23761_Datasheet_16523_Gleitlager_Sinterbronze_mit_Bund--de.pdf ; Sinterbronze-Rohr (p max 35, pv 2,5) – https://static.mercateo.com/ac/9a5f0255457b4f298630c80399569d87/pdf/K43_500.pdf
- Metall-Polymer-Gleitlager: Schaeffler TPI 211 – https://www.schaeffler.com/remotemedien/media/_shared_media/08_media_library/01_publications/schaeffler_2/tpi/downloads_8/tpi_211_de_de.pdf ; Stahl-Sinterbronze-PTFE (SL) – https://cdn.techpilot.com/public/120700/documents/26efaf2c-645a-4b44-ae44-7b33d3d8aa67/slsp2-de.pdf ; GGB DX – https://ggbearings.com/sites/default/files/2024-07/GGB-DX-wartungsfreie-Metall-Polymer-Gleitlager.pdf
- O-Ringe: Parker O-Ring-Handbuch PTD5705-DE – https://www.parker.com/literature/Praedifa/Catalogs/Catalog_O-Ring-Handbook_PTD5705-DE.pdf ; norelem Technischer Hinweis O-Ringe – https://www.ludwigmeister.de/mediadata/datasheets/662b5f5f67d6-norelem-doc_23900_technischer_hinweis_o-ringe_de.pdf ; Hennlich Präzisions-O-Ringe ; E DIN ISO 3601-1:2022-08 (Inhaltsverzeichnis)
- Keilwelle: DIN ISO 14:1986-12 (nur Titel/Inhaltsverzeichnis auf din.de) – https://www.din.de/de/mitwirken/normenausschuesse/nam/veroeffentlichungen/wdc-beuth:din21:1330738/toc-2025827/download
- RWDR-Bauformen DIN 3760 / ISO 6194, Kupplungsarten, Welle-Nabe-Übersicht: allgemeines Fachwissen, eigene Formulierung
- Eigene Berechnungen (Python): O-Ring-Verpressung und Nutfüllung aus Nennmaßen

## Ungeprüft / nur eine Quelle
- Keilwellen-Tabelle ISO 14 (n × d × D, B): online nicht gefunden, Werte aus Fachwissen – vor Veröffentlichung an DIN ISO 14 oder Herstellerkatalog prüfen.
- O-Ring-Nutmaße: Online-Abrufe ohne vollständige Tabelle; Werte aus gängigen Herstellerhandbüchern (aus dem Gedächtnis), als Bereiche angegeben, durch Nachrechnen von Verpressung und Nutfüllung plausibel. Bitte an Parker-Handbuch prüfen.
- Gleitlager-Richtwerte für Zinnbronze, Weißmetall, Thermoplaste: keine Quelle gefunden, grobe Bereiche aus Fachwissen.
- G-Kernlochbohrer G 3/8, G 1/2, G 5/8, G 1 1/4, G 2 und einige UNC/UNF-mm-Werte: nicht an zweiter Quelle geprüft.


# Quellen

## schleifen_trennen.html
- DGUV Information 209-002 „Schleifen“ (PDF, Abruf über Unfallkasse Berlin): https://unfallkasse-berlin.de/fileadmin/user_data/service/broschueren/DGUV-Regelwerk/Informationen/Theater_und_Veranstaltungsstaetten/209-002__1_.pdf
  – Kurzzeichen für Schleifmittel/Bindung, Farbstreifen (Tab. 4), VE-Codes, Verfallsdatum 3 Jahre, Probelauf 30 s / 5 min, Spalte 5 mm / 3 mm, Flansche, Zwischenlagen, > 50 m/s geschlossener Arbeitsraum. Ausgabe vermutlich 2017; Neufassung 01.06.2023 vorhanden (nicht abgerufen).
- DGUV-Publikationsportal / Checkliste (Suchtreffer, Hinweis Probelauf, Öffnungswinkel): https://www.dguv.de/medien/fb-holzundmetall/sachgebiete/checklisten/a_4_format.docx
- DIN ISO 525:2022-01 (ISO 525:2020), Inhaltsangabe: https://www.dinmedia.de/de/norm/din-iso-525/345681970
- Trumpf, Technologievergleich Laser/Plasma/Brennschneiden: https://www.trumpf.com/en_CA/applications/laser-cutting/technologievergleich/
- Hypertherm, Vergleich Plasma/Laser/Wasserstrahl (PDF): https://hypertherm.com/contentassets/74784c29cfbd43878a873530592dada3/pvl-comparison-chart_de.pdf
- Kjellberg, Whitepaper Plasma-Laser-Vergleich: https://www.kjellberg.de/files/01_inhalte/whitepaper/Whitepaper-Plasma-Laser-Vergleich.pdf
- Drehzahltabelle: eigene Berechnung n = v·60000/(π·d).

## schweissen_ergaenzung.html
- DIN EN ISO 13920:2023-08, Inhaltsangabe (Tabellen 1–3, Klassen A–D, E–H): https://www.dinmedia.de/de/norm/din-en-iso-13920/369770591
- ISO 13920:2023, Normseite: https://www.iso.org/standard/86032.html
- DIN EN ISO 2560, Inhaltsangabe (Gliederung der Kurzzeichen): https://dinmedia.de/en/standard/din-en-iso-2560/337694328
- DIN EN ISO 14341:2020-12, Inhaltsangabe: https://www.dinmedia.de/de/norm/din-en-iso-14341/330118406
- TÜV SÜD, Vorwärmtemperatur (CEV vs. CET, Bereich 50–250 °C): https://www.tuvsud.com/de-de/indust-re/druckgeraete-info/schweissen/vorwaermtemperatur
- Dillinger, Modul Schweißen (CET nach EN 1011-2 / SEW 088): https://www.dillinger.de/app/uploads/2025/06/Modul_Schweissen_DI-MC_06_2025.pdf
- Rechenbeispiele CEV, CET, T_p: eigene Berechnung (Python).

## Offen / nicht gegengeprüft
- ISO 13920 Zahlenwerte (Längen A–D, Winkel, E–H): offen, keine freie Quelle nach 3 Abrufen.
- ISO 2560-A / ISO 14341-A Tabellenwerte (Festigkeit, Temperaturkennzeichen, Umhüllung, Ausbringung, Positionen, Drahtsorten): aus Fachwissen, Online nur Gliederung bestätigt.
- SEW-088-Formel T_p: aus Fachwissen, nicht online gegengeprüft.
- CEV-Vorwärmbänder (100–200 °C usw.): Lehrpraxis, nur Schwellen 0,45/0,60 durch eine Lernunterlage gestützt.
- Schneidverfahren: Dicken/Fugen nur Richtwerte, teils eine Quelle; Wasserstrahl-Fuge aus Fachwissen.


# Quellen – Paket d

## pneumatik_normteile.html – Pneumatikzylinder und Druckluftleitungen
- ISO 6432:2015, Rundzylinder Ø 8–25 mm, 10 bar (Anwendungsbereich): https://www.iso.org/standard/64054.html , Leseprobe https://cdn.standards.iteh.ai/samples/64054/56d734d742a6489d9ea5806fa9dd76b3/ISO-6432-2015.pdf
- Tameson, Übersicht ISO 6432 (Kolben-Ø 8, 10, 12, 16, 20, 25 mm): https://tameson.com/pages/iso-6432-pneumatic-cylinder
- DIN ISO 15552 / ISO 15552:2018, Normzylinder Ø 32–320 mm, 10 bar: https://www.dinmedia.de/de/norm/din-iso-15552/399370458 , https://committee.iso.org/standard/66921.html
- ISO 3320, Reihe der Kolben- und Stangendurchmesser: https://knowledge.bsigroup.com/products/fluid-power-systems-and-components-cylinder-bores-and-piston-rod-diameters-and-area-ratios-metric-series
- Fenitsa, Tabelle Kolben-/Stangen-Ø (bestätigt 32/12, 40/16, 200/40): https://fenitsa.com/en/pneumatic-cylinder-sizes/
- Hoffmann/Riegler Katalog Normzylinder ISO 15552 (Gewinde der Kolbenstangen Ø 32–125): https://cdn.hoffmann-group.com/derivatives/5106769/originalpdf/18-2-k.pdf
- Kräfte, Luftverbrauch und Volumenstrom je Nennweite selbst mit Python berechnet. Rohr-Innendurchmesser aus den Maßen für Gewinderohr nach EN 10255, mittlere Reihe (Fachwissen, in dieser Runde nicht erneut abgerufen).
- Strömungsgeschwindigkeiten, Druckverlust ≤ 0,1 bar, Wartungseinheit, ISO 8573-1: gängige Herstellerpraxis bzw. Fachwissen, in dieser Runde nicht an einer Quelle abgerufen.

## cnc_programmierung.html – CNC-Programmierung: Aufbau und Beispiel
- Beckhoff TwinCAT CNC, Schneidenlage P-TOOL-00002 (Kennzahl 1–9 je Lage der Drehschneide): https://infosys.beckhoff.com/content/1031/tf5200_tool_data/104773387.html
- Beckhoff TwinCAT CNC, Schneidenradiuskorrektur G40/G41/G42 (Versätze bis zur theoretischen Spitze P): https://infosys.beckhoff.com/content/1031/tf5200_programming_manual/208067083.html
- LinuxCNC Drehen, Benutzerhandbuch (Steuerpunkt = theoretische Spitze, Bedeutung der Anfahrbewegung bei der Radiuskorrektur): https://linuxcnc.org/docs/stable/html/lathe/lathe-user.html
- Siemens SCE-Lernunterlagen CNC (Schneidenlage, ShopTurn): https://www.automation.siemens.com/sce-static/learning-training-documents/additional/cnc/s02-sinutrain-shopturn-de.pdf
- DIN 66025 / ISO 6983 (Satzaufbau, G-/M-Funktionen): Fachwissen, abgestimmt auf das vorhandene Kapitel „CNC-Technik“.
- Beispielprogramm, SVG-Skizze und Formel für den Konturfehler ohne SRK (Δ = rε·(sin α + cos α − 1)) selbst erstellt und mit Python nachgerechnet.
