# Lebenssimulator – Version 23

Browserbasierter Lebenssimulator (HTML, CSS und JavaScript), installierbar als Progressive Web App (PWA) auf Android.

## Lokal starten

```sh
python3 -m http.server 8000 --directory dist
```

Anschließend http://localhost:8000 im Browser öffnen. Es sind keine zusätzlichen Pakete erforderlich.

## Projektstruktur

- `dist/index.html`: Einstieg und Skriptreihenfolge
- `dist/style.css`: Layout und Darstellungsstile
- `dist/game.js`, `dist/engine.js`, `dist/data.js`: Spielmechanik und Grunddaten
- `dist/world-v19.js`: Erweiterungen in Version 19
- `dist/government-v23.js`: Reichstag, Minister, Staatsverträge und Hofzeremonien
- `dist/holding-v23.js`: Mehrere Firmen, Holding, getrennte Buchhaltung, Unternehmensnachfolge, Mietmodelle
- `dist/life-v23.js`: Berufe, Schulen, Internate, Nachhilfe, Abitur, Stipendien, Familienbetreuung, Presse und Ereignisse
- `dist/royal-succession-v22.js`: simultane Kronenübergabe bei Heirat zweier Thronerben, normale Thronfolge bei herzoglichen Ehen
- `dist/royal-union-v21.js`: Königliche Partnerwahl, Gemahlschaften, Personalunionen und gemeinsame Thronfolge (fiktive Spielregeln; 16 Wahlstimmen bleiben erhalten)
- `dist/family-v20.js`: Hochzeiten der Kinder, Enkelkinder und dynastische Thronfolge
- `dist/manifest.webmanifest`, `dist/sw.js`: PWA-Installation und Service Worker
- Weitere Skripte in `dist/` enthalten die zuvor integrierten Spielmodule.

Spielstände werden über Local Storage im jeweiligen Browser gespeichert. Sie sind nicht Bestandteil des Repositories. Das Repository enthält die Quelldateien des Spiels, keinen nativen Android-APK-Build.

## Automatisierte Spieltests

```sh
node tests/family-v20.cjs
node tests/royal-union-v21.cjs
node tests/royal-succession-v22.cjs
node tests/features-v23.cjs
```

Alle Wirtschafts-, Bildungs-, Familien- und Staatsregeln sind vereinfachte, fiktive Spielmechaniken.
