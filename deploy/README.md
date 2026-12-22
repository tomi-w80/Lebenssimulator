# Lebenssimulator auf dem eigenen Server (Docker)

Ziel: Die App läuft unter **https://lebenssimulator.warnecke.cloud** und aktualisiert sich selbst.

```
Änderung auf main ──► GitHub Actions: Tests + Image bauen ──► ghcr.io/tomi-w80/lebenssimulator:latest
                                                                   │
Server: Watchtower prüft alle 5 Minuten ◄──────────────────────────┘
        └─► startet den Container mit dem neuen Image neu
Handy:  nächster Start der App mit Internet lädt die neue Version
```

## Einmalige Einrichtung

### 1. DNS
Beim Domain-Anbieter einen **A-Record** (und ggf. AAAA für IPv6) anlegen:
`lebenssimulator.warnecke.cloud` → IP-Adresse des Servers.

### 2. Docker
Docker Engine mit Compose-Plugin muss installiert sein (`docker compose version` funktioniert).

### 3. Dateien auf den Server
Das Image `ghcr.io/tomi-w80/lebenssimulator` ist öffentlich, eine Anmeldung ist nicht nötig.
Die Dienste liegen unter `/root/docker/<dienst>`; die Compose-Datei direkt aus dem Repository holen:

```sh
mkdir -p /root/docker/lebenssimulator && cd /root/docker/lebenssimulator
# Variante A, C und D:
curl -fsSL -o docker-compose.yml https://raw.githubusercontent.com/tomi-w80/Lebenssimulator/main/deploy/docker-compose.yml
curl -fsSLO https://raw.githubusercontent.com/tomi-w80/Lebenssimulator/main/deploy/Caddyfile
# Variante B (Nginx Proxy Manager):
curl -fsSL -o docker-compose.yml https://raw.githubusercontent.com/tomi-w80/Lebenssimulator/main/deploy/docker-compose.npm.yml
```

### 4. Starten

**Variante A – auf dem Server läuft noch nichts auf Port 80/443:**
Caddy übernimmt HTTPS inklusive Let's-Encrypt-Zertifikat automatisch.

```sh
cd /root/docker/lebenssimulator
docker compose --profile https up -d
```

**Variante B – Nginx Proxy Manager (läuft selbst in Docker):**

Nginx Proxy Manager erreicht `127.0.0.1` des Servers nicht – dort ist er selbst gemeint. Deshalb kommt der
Lebenssimulator mit in das Docker-Netzwerk von Nginx Proxy Manager. Netzwerknamen herausfinden:

```sh
docker ps --format '{{.Names}}\t{{.Image}}\t{{.Networks}}' | grep -i proxy
```

Den Namen aus der letzten Spalte (z. B. `npm_default`) eintragen und starten:

```sh
cd /root/docker/lebenssimulator
echo "PROXY_NETWORK=npm_default" > .env
docker compose up -d
```

In Nginx Proxy Manager unter *Hosts → Proxy Hosts → Add Proxy Host*:

- **Details:** Domain `lebenssimulator.warnecke.cloud`, Scheme `http`, Forward Hostname `lebenssimulator`,
  Forward Port `8088`, „Block Common Exploits“ an
- **SSL:** „Request a new SSL Certificate“, „Force SSL“ und „HTTP/2 Support“ an

**Variante C – Reverse-Proxy auf einem anderen Rechner im Netz (z. B. 192.168.0.1 → 192.168.0.13:8088):**

Die App muss dann auf der Netzwerkadresse des Docker-Servers lauschen, nicht nur auf `127.0.0.1`:

```sh
cd /root/docker/lebenssimulator
echo "APP_BIND=192.168.0.13" > .env
docker compose up -d
```

Im Reverse-Proxy `lebenssimulator.warnecke.cloud` mit HTTPS auf `http://192.168.0.13:8088` weiterleiten.
Der Docker-Server sollte eine feste IP-Adresse haben; ändert sie sich, startet der Container nicht mehr
(dann `APP_BIND=0.0.0.0` – lauscht auf allen Adressen des Servers).

**Variante D – anderer Reverse-Proxy direkt auf dem Docker-Server (nginx, Caddy, Traefik ohne Docker):**

```sh
cd /root/docker/lebenssimulator
docker compose up -d
```

Im Proxy `lebenssimulator.warnecke.cloud` mit HTTPS auf `http://127.0.0.1:8088` weiterleiten.
(Anderer Port: z. B. `APP_PORT=8090` in eine `.env` neben der Compose-Datei.)

HTTPS ist Pflicht – ohne HTTPS lässt sich die App nicht installieren und der Offline-Modus funktioniert nicht.

### 5. Prüfen

```sh
docker ps --filter name=lebenssimulator  # lebenssimulator sollte "healthy" sein
curl -s http://127.0.0.1:8088/healthz  # ok
docker logs lebenssimulator-watchtower
```

## Updates

Nichts zu tun: Sobald eine Änderung auf `main` landet, baut GitHub Actions das Image
(ca. 2–3 Minuten), Watchtower holt es innerhalb von 5 Minuten und startet die App neu.

**Sofort aktualisieren** – oder wenn sich die Compose-Datei im Repository geändert hat
(die aktualisiert Watchtower nicht): `update.sh` holt die aktuelle Compose-Datei (die `.env` bleibt),
lädt die neuesten Images, startet neu und prüft, ob die App antwortet.

```sh
cd /root/docker/lebenssimulator
curl -fsSLO https://raw.githubusercontent.com/tomi-w80/Lebenssimulator/main/deploy/update.sh && chmod +x update.sh
./update.sh
```

Bei der Nginx-Proxy-Manager-Variante zusätzlich in die `.env`:
`COMPOSE_URL=https://raw.githubusercontent.com/tomi-w80/Lebenssimulator/main/deploy/docker-compose.npm.yml`

Bestimmte Version festhalten: In `docker-compose.yml` statt `:latest` den Tag `:sha-<commit>`
eintragen (Tags stehen unter *Packages* im GitHub-Repository). `update.sh` dann nicht verwenden –
es ersetzt die Compose-Datei durch die aktuelle Version aus dem Repository.

## Abgleich Handy ↔ PC (seit Version 29.2)

Das Image enthält einen kleinen Node.js-Server, der die App ausliefert und Spielstände für den Abgleich speichert.
Die Spielstände liegen im Docker-Volume `spielstaende` (in der Compose-Datei) und bleiben bei Updates erhalten.

**Einmalig nach dem Update auf 29.2:** `./update.sh` ausführen – damit kommt die Compose-Datei mit dem Volume auf den
Server. Ohne das funktioniert der Abgleich zwar, die App warnt aber, dass der Server ihn nicht dauerhaft speichert.

- Gespeichert wird nur unter einem geheimen Abgleich-Code (20 Zeichen); auf dem Server liegt davon nur eine
  Prüfsumme. Der Code wird im Kopf `X-Sync-Key` übertragen, nicht in der Adresse.
- Grenzen: höchstens 8 MB je Spielstand, 100 Codes, 20 neue Codes am Tag.
- Sichern: `docker run --rm -v lebenssimulator_spielstaende:/data -v "$PWD":/out alpine tar czf /out/spielstaende.tgz -C /data .`
  (der Volume-Name beginnt mit dem Ordnernamen, prüfen mit `docker volume ls`).

## Auf dem Handy

1. In Chrome `https://lebenssimulator.warnecke.cloud` öffnen.
2. ⋮ → **App installieren**.
3. Ab jetzt aktualisiert sich die App bei jedem Start mit Internet von selbst und läuft auch offline.

**Achtung Spielstände:** Spielstände liegen im Browser und gehören zur jeweiligen Webadresse.
Lief die App bisher unter einer anderen Adresse, startet sie unter der neuen Adresse ohne die alten Spielstände.
Spielstände umziehen: In der alten App unter ⚙️ Einstellungen → **Datei herunterladen**, in der neuen App
unter ⚙️ Einstellungen → **Datei importieren** und die Datei auswählen. Ein dort laufendes Leben wird vorher als
Sicherung abgelegt (Einstellungen → **Sicherung laden**). Die alte App erst deinstallieren, wenn alle
Spielstände übertragen sind.
