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

### 3. Zugang zum Image (das Repository ist privat)
Auf GitHub unter *Settings → Developer settings → Personal access tokens → Tokens (classic)*
einen Token mit **nur** dem Recht `read:packages` erstellen. Dann auf dem Server als root:

```sh
docker login ghcr.io -u tomi-w80
```

Als Passwort den Token eingeben. Die Zugangsdaten landen in `/root/.docker/config.json`,
die Watchtower zum Herunterladen neuer Versionen benutzt. (Liegt die Datei woanders,
in einer `.env` neben der Compose-Datei `DOCKER_CONFIG_FILE=/pfad/zur/config.json` setzen.)

### 4. Dateien auf den Server
`docker-compose.yml` und `Caddyfile` (bzw. `docker-compose.npm.yml` für Nginx Proxy Manager) aus diesem Ordner nach z. B. `/opt/lebenssimulator/` kopieren
(per `scp` oder `git clone`).

### 5. Starten

**Variante A – auf dem Server läuft noch nichts auf Port 80/443:**
Caddy übernimmt HTTPS inklusive Let's-Encrypt-Zertifikat automatisch.

```sh
cd /opt/lebenssimulator
docker compose --profile https up -d
```

**Variante B – Nginx Proxy Manager (läuft selbst in Docker):**

Nginx Proxy Manager erreicht `127.0.0.1` des Servers nicht – dort ist er selbst gemeint. Deshalb kommt der
Lebenssimulator mit in das Docker-Netzwerk von Nginx Proxy Manager. Netzwerknamen herausfinden:

```sh
docker ps --format '{{.Names}}\t{{.Image}}\t{{.Networks}}' | grep -i proxy
```

Den Namen aus der letzten Spalte (z. B. `npm_default`) eintragen und starten – mit `docker-compose.npm.yml`
statt `docker-compose.yml`:

```sh
cd /opt/lebenssimulator
echo "PROXY_NETWORK=npm_default" > .env
docker compose -f docker-compose.npm.yml up -d
```

In Nginx Proxy Manager unter *Hosts → Proxy Hosts → Add Proxy Host*:

- **Details:** Domain `lebenssimulator.warnecke.cloud`, Scheme `http`, Forward Hostname `lebenssimulator`,
  Forward Port `8088`, „Block Common Exploits“ an
- **SSL:** „Request a new SSL Certificate“, „Force SSL“ und „HTTP/2 Support“ an

**Variante C – anderer Reverse-Proxy direkt auf dem Server (nginx, Caddy, Traefik ohne Docker):**

```sh
cd /opt/lebenssimulator
docker compose up -d
```

Im Proxy `lebenssimulator.warnecke.cloud` mit HTTPS auf `http://127.0.0.1:8088` weiterleiten.
(Anderer Port: z. B. `APP_PORT=8090` in eine `.env` neben der Compose-Datei.)

HTTPS ist Pflicht – ohne HTTPS lässt sich die App nicht installieren und der Offline-Modus funktioniert nicht.

### 6. Prüfen

```sh
docker ps --filter name=lebenssimulator  # lebenssimulator sollte "healthy" sein
curl -s http://127.0.0.1:8088/healthz  # ok
docker logs lebenssimulator-watchtower
```

## Updates

Nichts zu tun: Sobald eine Änderung auf `main` landet, baut GitHub Actions das Image
(ca. 2–3 Minuten), Watchtower holt es innerhalb von 5 Minuten und startet die App neu.
Sofort aktualisieren statt warten:

```sh
docker pull ghcr.io/tomi-w80/lebenssimulator:latest && docker compose -f <compose-datei> up -d lebenssimulator
```

Bestimmte Version festhalten: In `docker-compose.yml` statt `:latest` den Tag `:sha-<commit>`
eintragen (Tags stehen unter *Packages* im GitHub-Repository).

## Auf dem Handy

1. In Chrome `https://lebenssimulator.warnecke.cloud` öffnen.
2. ⋮ → **App installieren**.
3. Ab jetzt aktualisiert sich die App bei jedem Start mit Internet von selbst und läuft auch offline.

**Achtung Spielstände:** Spielstände liegen im Browser und gehören zur jeweiligen Webadresse.
Lief die App bisher unter einer anderen Adresse, startet sie unter der neuen Adresse ohne die alten Spielstände.
Die alte App erst deinstallieren, wenn die Spielstände nicht mehr gebraucht werden. In den Einstellungen
lässt sich ein Spielstand als Datei herunterladen; ein Import dieser Datei ist noch nicht eingebaut.
