# Lebenssimulator – Version 23

Browserbasierter Lebenssimulator (HTML, CSS und JavaScript), installierbar als Progressive Web App (PWA) auf Android. Nach dem ersten Aufruf läuft das Spiel auch ohne Internetverbindung.

## Auf dem eigenen Server (Docker)

Die App wird als Docker-Image `ghcr.io/tomi-w80/lebenssimulator` gebaut (GitHub Actions bei jeder Änderung auf `main`) und auf dem Server von Watchtower automatisch aktualisiert. Einrichtung: [`deploy/README.md`](deploy/README.md).

```sh
docker build -t lebenssimulator .
docker run --rm -p 8080:8080 lebenssimulator
```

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
- `dist/royal-succession-v22.js`: simultane Kronenübergabe bei Heirat zweier Thronerben, normale Thronfolge bei herzoglichen Ehen
- `dist/royal-union-v21.js`: Königliche Partnerwahl, Gemahlschaften, Personalunionen und gemeinsame Thronfolge (fiktive Spielregeln; 16 Wahlstimmen bleiben erhalten)
- `dist/family-v20.js`: Hochzeiten der Kinder, Enkelkinder und dynastische Thronfolge
- `Dockerfile`, `deploy/`: Docker-Image (nginx), Server-Compose mit Watchtower und optionalem Caddy (HTTPS)
- `.github/workflows/docker.yml`: Tests, Image bauen und nach ghcr.io veröffentlichen
- `dist/manifest.webmanifest`, `dist/sw.js`: PWA-Installation und Offline-Service-Worker (Netzwerk zuerst, Cache als Rückfall; speichert nur die eigenen Spieldateien)
- Weitere Skripte in `dist/` enthalten die zuvor integrierten Spielmodule.

## Offline-Modus

Beim ersten Besuch legt `dist/sw.js` alle Spieldateien im Browser-Cache ab. Online werden die Dateien weiterhin frisch geladen und die Offline-Kopie dabei aktualisiert; ohne Verbindung startet das Spiel aus dem Cache. **Wird eine neue Datei in `dist/` angelegt, muss sie in `APP_FILES` in `dist/sw.js` eingetragen werden** – `tests/offline-sw.cjs` schlägt sonst fehl.

Spielstände werden über Local Storage im jeweiligen Browser gespeichert. Sie sind nicht Bestandteil des Repositories. Das Repository enthält die Quelldateien des Spiels, keinen nativen Android-APK-Build.

## Automatisierte Spieltests

```sh
node tests/family-v20.cjs
node tests/royal-union-v21.cjs
node tests/royal-succession-v22.cjs
node tests/offline-sw.cjs
```
