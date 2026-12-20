# Aufbau des Lebenssimulators

Der Lebenssimulator ist eine Web-App aus reinem HTML, CSS und JavaScript. Es gibt keinen Build-Schritt
und kein Framework: `dist/` wird genau so ausgeliefert, wie es im Repository liegt.

## Verzeichnisse

```
dist/                     ← wird ausgeliefert (Docker-Image, Webserver)
  index.html              ← lädt die Skripte in fester Reihenfolge
  style.css
  sw.js                   ← Service Worker (Offline-Modus)
  manifest.webmanifest, icon-*.png
  js/01-…33-*.js          ← Spielcode, Nummer = Ladereihenfolge
tests/                    ← Node-Tests, laufen ohne Browser
deploy/                   ← Server-Betrieb (nginx, Docker Compose, Watchtower, Caddy)
.github/workflows/        ← Tests + Docker-Image bei jeder Änderung auf main
```

## Wie der Code zusammenspielt

Alle Skripte sind klassische `<script>`-Dateien und teilen sich einen gemeinsamen globalen Bereich.
Der Spielstand liegt in der globalen Variable `s`, gespeichert wird er im `localStorage`
(Schlüssel `lebenswege-v3`).

**Die Reihenfolge ist wichtig.** Spätere Dateien erweitern Funktionen früherer Dateien nach diesem Muster:

```js
const ensureBase22 = ensureLife; // bisherige Version merken
ensureLife = function (l) {
  ensureBase22(l); // bisheriges Verhalten ausführen
  syncCrown22(l); // und ergänzen
};
```

So entsteht für wichtige Funktionen eine Kette, die durch viele Dateien läuft – zum Beispiel
`ensureLife` (Spielstand ergänzen/migrieren), `yearAdvance` (ein Jahr simulieren),
`continueChild` (als Kind weiterspielen) oder die Seitenfunktionen wie `careerView`.
Manche Seitenfunktionen ergänzen das HTML der vorherigen Version per `html.replace(...)`.

Folgen für Änderungen:

- Eine Datei darf sich nur auf Funktionen aus Dateien **mit kleinerer Nummer** verlassen, wenn sie diese
  beim Laden direkt verwendet (z. B. `const xBase = x`). Innerhalb von Funktionskörpern gilt immer die
  zuletzt geladene Version.
- Dateien lassen sich deshalb **nicht beliebig umsortieren oder zusammenlegen**.
- Gespeicherte Spielstände müssen weiter funktionieren. Eigenschaften im Spielstand (z. B. `s.family20`,
  `retiredCrown22`) nie umbenennen – neue Felder in `ensureLife` mit Standardwerten ergänzen.
- Ein angehängter Versionsname an Funktionen (z. B. `royalPageV12`, `endReign16`) zeigt, aus welcher
  Ausbaustufe sie stammen. Viele davon werden in `onclick`-Texten aufgerufen; Umbenennen daher nur mit
  Suche über alle Dateien.

## Die Dateien

| Nr. | Datei                               | Inhalt                                                                                                                                                                                                                                                                                                                                                                                 |
| --- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01  | `grunddaten.js`                     | Länder, Namen, Berufe, Studiengänge, Aussehen – reine Daten                                                                                                                                                                                                                                                                                                                            |
| 02  | `simulation.js`                     | Kern der Simulation: neues Leben, Geld, Jahreswechsel (`yearAdvance`), Ereignisse, Wahlen                                                                                                                                                                                                                                                                                              |
| 03  | `oberflaeche.js`                    | Grundoberfläche: Start, Dialoge (`modal`), Knöpfe (`btn`), Seiten für Schule, Beruf, Familie, Geld, Politik                                                                                                                                                                                                                                                                            |
| 04  | `schule-und-alltag.js`              | Schulfächer, Noten, Klassenkameraden, Vereine; erste `ensureLife`-Migration                                                                                                                                                                                                                                                                                                            |
| 05  | `design-und-freizeit.js`            | Hell/Dunkel, Eigenschaften, Freizeit, soziale Medien, Ausflüge, Testament                                                                                                                                                                                                                                                                                                              |
| 06  | `beruf-und-zeitplan.js`             | Teilzeit, Nebenjobs, Stress, Wochenplan, Startseite                                                                                                                                                                                                                                                                                                                                    |
| 07  | `beziehungen.js`                    | Dating, Verlobung, Hochzeit, Familienplanung, Schwangerschaft                                                                                                                                                                                                                                                                                                                          |
| 08  | `studium.js`                        | Studiengänge mit Semestern, Prüfungen und passenden Berufen                                                                                                                                                                                                                                                                                                                            |
| 09  | `finanzen-und-kontakte.js`          | Finanzübersicht, Personenprofile und Aktionen mit Kontakten                                                                                                                                                                                                                                                                                                                            |
| 10  | `besitz-und-haustiere.js`           | Inventar, Einkaufen, Erbstücke, Haustiere                                                                                                                                                                                                                                                                                                                                              |
| 11  | `aussehen.js`                       | Charakter-Editor und Porträts                                                                                                                                                                                                                                                                                                                                                          |
| 12  | `installation.js`                   | App-Installation, Service Worker, Online/Offline-Hinweis                                                                                                                                                                                                                                                                                                                               |
| 13  | `unternehmen.js`                    | Eigene Firma: Produkte, Mitarbeitende, Buchhaltung                                                                                                                                                                                                                                                                                                                                     |
| 14  | `erbe-und-gemeinschaftskonto.js`    | Gemeinsames Konto, Ehevertrag, Erbe, nächste Generation, Investoren                                                                                                                                                                                                                                                                                                                    |
| 15  | `boerse-gesundheit-reisen.js`       | Börse, Vermietung, Haushaltsbudget, Versicherung, Gesundheit, Reisen                                                                                                                                                                                                                                                                                                                   |
| 16  | `portraits.js`                      | Gemalte Porträts (Canvas)                                                                                                                                                                                                                                                                                                                                                              |
| 17  | `ereignisse.js`                     | Situationsabhängige Ereignisse mit Folgen                                                                                                                                                                                                                                                                                                                                              |
| 18  | `wirtschaft.js`                     | Konjunktur, Zinsen, Steuern                                                                                                                                                                                                                                                                                                                                                            |
| 19  | `bildschirm-und-einstellungen.js`   | Stabile Bildschirmbereiche, `render`, Einstellungen, Sicherung, Export/Import, Lebenschronik                                                                                                                                                                                                                                                                                           |
| 20  | `navigation.js`                     | Vereinfachte Menüs der Bereiche                                                                                                                                                                                                                                                                                                                                                        |
| 21  | `koenigshaus.js`                    | Königshaus: Titel, Budget, Pflichten, Thronfolge                                                                                                                                                                                                                                                                                                                                       |
| 22  | `berufskatalog.js`                  | Erweiterter Berufskatalog                                                                                                                                                                                                                                                                                                                                                              |
| 23  | `koenigshaus-bildung-und-hof.js`    | Privatschule, Hofpersonal, Krönung                                                                                                                                                                                                                                                                                                                                                     |
| 24  | `kaiserreich-und-wahlen.js`         | Bund aus 16 Königreichen, Kaiserwahl, Regierung                                                                                                                                                                                                                                                                                                                                        |
| 25  | `kaiserreich-regierungsende.js`     | Ende einer Regentschaft als Ereignis                                                                                                                                                                                                                                                                                                                                                   |
| 26  | `thronfolge.js`                     | Bestimmung der Thronerben                                                                                                                                                                                                                                                                                                                                                              |
| 27  | `welt-und-diplomatie.js`            | Nachrichten, Diplomatie, Parteien, Schlösser, Abdankung                                                                                                                                                                                                                                                                                                                                |
| 28  | `familien-und-dynastien.js`         | Eigenständige Familien, Hochzeiten der Kinder, Enkel                                                                                                                                                                                                                                                                                                                                   |
| 29  | `koenigliche-ehen.js`               | Königliche Partnerwahl, Gemahlschaft, Personalunion                                                                                                                                                                                                                                                                                                                                    |
| 30  | `kronenuebergabe.js`                | Kronenübergabe bei Hochzeit, Herzogtümer                                                                                                                                                                                                                                                                                                                                               |
| 31  | `reichstag-und-regierung.js`        | Reichstag, Minister, Staatsverträge, Hofzeremonien                                                                                                                                                                                                                                                                                                                                     |
| 32  | `holding-und-firmen.js`             | Mehrere Firmen, Holding, getrennte Buchhaltung, Unternehmensnachfolge, Mietmodelle                                                                                                                                                                                                                                                                                                     |
| 33  | `familie-bildung-und-ereignisse.js` | Berufe, Schulen, Internate, Nachhilfe, Abitur, Stipendien, Familienbetreuung, Presse, Ereignisse                                                                                                                                                                                                                                                                                       |
| 34  | `erfolge.js`                        | Erfolge: Katalog, Prüfung nach jedem `render`, Einblendung, Übersicht, geräteweiter Speicher                                                                                                                                                                                                                                                                                           |
| 35  | `epochen-daten.js`                  | Nur Daten: Startjahre, Erfindungen, Staatsnamen, Währungen mit Kaufkraft, Staatsformen, Schulen, historische Berufe                                                                                                                                                                                                                                                                    |
| 36  | `epochen.js`                        | Historischer Modus: Kalenderjahr → Kurs, Währung, Kataloge, Wortschatz, Wahlrecht, Zeitleiste, Währungsreformen                                                                                                                                                                                                                                                                        |
| 37  | `lebensgeschichten.js`              | Eigenständige Lebensgeschichten aller Figuren (`p.story25`, `p.career25`), Profil-Karte, Übersicht; ersetzt `autonomous19`                                                                                                                                                                                                                                                             |
| 38  | `wirtschaft-und-finanzen.js`        | Kreditverträge und Sparpläne (`l.finance25`), Krisen (`CRISES25`, `l.crisis25`), Konkurrenz und Übernahmen (`company.rivals25`, `company.bid25`)                                                                                                                                                                                                                                       |
| 39  | `politik-und-koenigshaus.js`        | Regierung/Opposition (`gov.govt25`), Koalitionsverhandlungen (`gov.talks25`, `gov.contract25`), Regierungskrisen (`gov.crisis25`), Staatsbesuche (`l.visits25`), Hofämter (`royal.court25`), Regentschaft (`royal.regency25`), Abdankung                                                                                                                                               |
| 40  | `familie-beruf-und-rekorde.js`      | Weitere Berufe (`NEW_JOBS25`), Bewerbungs-/Beförderungsgespräche (`interview25`), Familienstammbaum (`familyTree25`), Familienunternehmen (`company.family25`), Staatsbürgerschaft (`l.citizen25`), Lebensrekorde (`lebensmanager-rekorde-v25`), Erfolge „Epochen & Welt“                                                                                                              |
| 41  | `reich-daten.js`                    | Nur Daten (Version 26): Epochen ab 1000, Typen und Titel, Territorien des Reiches mit Jahreszeilen (`HIST_TERRITORIES26`), Kurfürsten, Kaiserhäuser, Bundesrat, Stände, Namen; mittelalterliche Ergänzungen der Epochendaten                                                                                                                                                           |
| 42  | `historisches-reich.js`             | Historischer Modus (`l.hist26`): Startformular, Staatenwelt (`hist26.w`), Thronfolge, Regentschaft, Kaiserwürde, Epochenwechsel 1806/1918, alternativer Verlauf, Reich-Seite, Karte, Hofchronik, eigene Herrschaft                                                                                                                                                                     |
| 43  | `kaiserwahl-und-reichstag.js`       | Königswahl in neun Schritten (`hist26.w.el`), Krönung, Kaiserhof (`w.emp`: Reichsfinanzen, Ämter, Rangerhöhung), Reichstag mit drei Kollegien (`w.rt`, Reichschronik `hist26.rt`), Kaiserreich 1871 (Kanzler, Bundesrat, Laufbahn `hist26.kr`)                                                                                                                                         |
| 44  | `dynastie-hof-und-diplomatie.js`    | Prinzenerziehung (`hist26.edu26`), Heiratsverhandlungen mit Prüfungen, Erbansprüche (`claims26`) und Personalunion (`unions26`, getrennte Kassen), Herrscherliste der Familie (`rulers26`), Diplomatie (`dip26`, `pacts26`), Hofstaat (`court26`), Schlösser (`castles26`, `res26`)                                                                                                    |
| 45  | `geschichte-und-bildung.js`         | Historische Ereignisse (`HIST_EVENTS26`, `hist26.ev26`), Bekenntnisse (`CONF26`, `conf26`), alternativer Verlauf (`hist26.alt26`, `inst26`, stets „Fiktiv“), Universitäten nach Jahr (`HIST_UNIS26`), Lehre vor 1869, Abdankung, Firmen in der Hofchronik                                                                                                                              |
| 46  | `abenteuer.js`                      | Abenteuermodus: Modus-Schalter beim Start (`setMode27`), Szenarien (`ADV27`) mit Zielen, Sternen und Bestwerten (`advBest27`), Ständeleiter, Unternehmungen, Fürstentum-Reformen, Hanse, Krieg; Zustand in `s.adv27`                                                                                                                                                                   |
| 47  | `abenteuer-geschichten.js`          | Geschichten im Abenteuermodus: Figuren (`s.adv27.story.cast`, Freunde mit `ADV_TRAITS28`, Rivale mit Einfluss/Beweisen), Ereignisketten (`ADV_STARTS28`, `ADV_FOLLOW28`, fällig über `chains`), Intrigen (`advIntrigue28`), eigene Ereignisart `kind: "adv28"` mit Wirkungen in `ADV_FX28`; Beträge cent-genau über `advPay28`/`advGet28`                                              |
| 48  | `optik.js`                          | Optik in beiden Modi: Falten und Epochenkleidung im Porträt (`portraitExtrasV27`, Hook am Ende von `paintPortraitV11`; Schlüssel `portraitKeyV27` im Porträt-Zwischenspeicher), Lebensrückblick (`lifeReview27`, `reviewHighlights27`), Vorfahren mit Bild im Stammbaum (Dynastie-Eintrag um `app`, `g`, `title`, `dress`, `ruler` ergänzt)                                            |
| 49  | `spielmomente.js`                   | Spielmomente in beiden Modi: Szenen-Rahmen (`MOMENT29.cur`, `m29Start`/`m29Pick`/`m29Show`, Geld erst am Ende über `book`), Turnier (`tourney29`), Heiratsverhandlung (`weddingTalk29`, `s.negotiated29`), mündliche Prüfung (`exam29`), Verhör (Ereignis `kind: "moment29"`, `trial29`, `s.summons29Age`)                                                                             |
| 50  | `komfort.js`                        | Komfort im Abenteuermodus: Schnellvorlauf (`advFast29`, Auswahl `fastChoice29` mit Whitelist `FAST_KEYS29`, Sperre `fastLock29`, Ergebnis in `s.fast29`), Einführung (`advIntroPage29`, Seiten `introPages29`, gesehen-Merker `INTRO_KEY29` im `localStorage`), Knöpfe auf der Abenteuer-Karte (Hülle um `advCard27`)                                                                  |
| 51  | `grafenstand.js`                    | Grafenstand im Abenteuer (V27.1): Kammergut-Einkünfte für den regierenden Grafen (`kammerEur27`, Anteil `KAMMER_SHARE27` = 25 %, getrennt von der Staatskasse), Güter und Lehen ohne Grafschaft (`lehenEur27`), Merker `hist26.kammer27` (bleibt für die Erben), Titel der Kinder in `role()` (`childTitle27`)                                                                         |
| 52  | `einkommen.js`                      | Einkommensübersicht (V27.2, beide Modi): `incomeParts27` (Beruf über `grossPay`/`jobInfo`, Zivilliste, Kammergut, Lehen → `ownSum`; Partner über `partnerGrossV11` → `total`), Ansicht `incomeModal27`, Eintrag unter Vermögen (Hülle um `simpleMoney`), Zeile auf der Abenteuer-Karte, Summen im Finanzbericht                                                                        |
| 53  | `landesvereinigung.js`              | Länder durch Heirat vereinen (V27.3, nur Abenteuer): `unionOk27` (erblich, gleich groß/größer, kein Kurfürst), Kandidaten in `matchList26` (Herrscherkinder zuerst), Prüfzeile in `matchCheck26`, `uniteLands27` nach `marryMatch26` bzw. Heiratsbündnis in `diplomacy26`, gemeinsame Kasse `mergeTreasury27`, Titel `unitedTitle27`/`myTitle26`/`childTitle27`, Zeilen `unitedRows27` |

**Epochen:** Alles hängt nur vom Kalenderjahr (`birthYear(s)`) ab. Ab 2024 gilt der Kurs 1 mit der heutigen
Währung und allen Inhalten – Spielstände aus früheren Versionen ändern sich dadurch nicht. Davor rechnen
`price`/`salary` (`js/02`) mit `eraRate`, und `money` zeigt die Epochenwährung. Gefilterte Kataloge (`JOBS`,
`STUDIES` …) behalten alle Einträge in `all25`, damit Suchen per `find` weiter alles finden.

## Eine neue Funktion hinzufügen

1. Neue Datei `dist/js/54-thema.js` anlegen und in `dist/index.html` **am Ende** einbinden.
2. Die Datei in `APP_FILES` in `dist/sw.js` eintragen (sonst schlägt `tests/offline-modus.cjs` fehl).
3. Neue Felder im Spielstand über die `ensureLife`-Kette mit Standardwerten anlegen.
4. Soll die Funktion Erfolge freischalten, einen Eintrag in `ACHIEVEMENTS` (`js/34-erfolge.js`) ergänzen.
   Erfolge lesen nur den Spielstand und dürfen ihn nicht verändern.
5. `npm run format` und `npm test` ausführen. Für einen eigenen Test simuliert `tests/hilfen/geraet.cjs`
   ein Browser-Gerät mit allen Spielskripten (siehe `tests/erfolge.cjs`).

## Tests

```sh
npm test                                   # alle Tests
node tests/automatischer-spieler.cjs       # klickt sich durch tausende zufällige Spielzüge
```

Der **automatische Spieler** klickt mit festem Zufallsstartwert nur sichtbare, aktive Knöpfe und meldet
Fehler. Mit `--trace datei.txt` schreibt er ein Protokoll mit einer Prüfsumme über Spielstand und Bildschirm
pro Schritt. So lässt sich bei Umbauten nachweisen, dass sich nichts am Verhalten geändert hat:

```sh
node tests/automatischer-spieler.cjs --steps 6000 --seeds 1,2,3,4 --trace vorher.txt
# … Umbau …
node tests/automatischer-spieler.cjs --steps 6000 --seeds 1,2,3,4 --trace nachher.txt
cmp vorher.txt nachher.txt   # keine Ausgabe = identisches Verhalten
```
