/* Offline-Service-Worker für Lebensmanager.
 *
 * Strategie: Netzwerk zuerst, Cache als Rückfall.
 * - Online kommen alle Dateien frisch vom Server (keine Versionsmischung nach Updates).
 *   Jede erfolgreiche Antwort aktualisiert die Offline-Kopie.
 * - Offline liefert der Worker die zuletzt gespeicherten Dateien aus.
 * - Gespeichert werden ausschließlich die eigenen Spieldateien aus APP_FILES,
 *   niemals andere Seiten oder Antworten (z. B. Anmeldungen) unter derselben Domain.
 *
 * Neue Dateien in dist/ müssen in APP_FILES eingetragen werden
 * (tests/offline-modus.cjs prüft das gegen index.html).
 */
const CACHE_PREFIX = 'lebensmanager-';
const CACHE = CACHE_PREFIX + 'offline-v59';

const APP_FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable.png',
  'js/01-grunddaten.js',
  'js/02-simulation.js',
  'js/03-oberflaeche.js',
  'js/04-schule-und-alltag.js',
  'js/05-design-und-freizeit.js',
  'js/06-beruf-und-zeitplan.js',
  'js/07-beziehungen.js',
  'js/08-studium.js',
  'js/09-finanzen-und-kontakte.js',
  'js/10-besitz-und-haustiere.js',
  'js/11-aussehen.js',
  'js/12-installation.js',
  'js/13-unternehmen.js',
  'js/14-erbe-und-gemeinschaftskonto.js',
  'js/15-boerse-gesundheit-reisen.js',
  'js/16-portraits.js',
  'js/17-ereignisse.js',
  'js/18-wirtschaft.js',
  'js/19-bildschirm-und-einstellungen.js',
  'js/20-navigation.js',
  'js/21-koenigshaus.js',
  'js/22-berufskatalog.js',
  'js/23-koenigshaus-bildung-und-hof.js',
  'js/24-kaiserreich-und-wahlen.js',
  'js/25-kaiserreich-regierungsende.js',
  'js/26-thronfolge.js',
  'js/27-welt-und-diplomatie.js',
  'js/28-familien-und-dynastien.js',
  'js/29-koenigliche-ehen.js',
  'js/30-kronenuebergabe.js',
  'js/31-reichstag-und-regierung.js',
  'js/32-holding-und-firmen.js',
  'js/33-familie-bildung-und-ereignisse.js',
  'js/34-erfolge.js',
  'js/35-epochen-daten.js',
  'js/36-epochen.js',
  'js/37-lebensgeschichten.js',
  'js/38-wirtschaft-und-finanzen.js',
  'js/39-politik-und-koenigshaus.js',
  'js/40-familie-beruf-und-rekorde.js',
  'js/41-reich-daten.js',
  'js/42-historisches-reich.js',
  'js/43-kaiserwahl-und-reichstag.js',
  'js/44-dynastie-hof-und-diplomatie.js',
  'js/45-geschichte-und-bildung.js',
  'js/46-abenteuer.js',
  'js/47-abenteuer-geschichten.js',
  'js/48-optik.js',
  'js/49-spielmomente.js',
  'js/50-komfort.js',
  'js/51-grafenstand.js',
  'js/52-einkommen.js',
  'js/53-landesvereinigung.js',
  'js/54-startbildschirm-hinweise.js',
  'js/55-schwiegerkinder.js',
  'js/56-lebenserwartung.js',
  'js/57-testament-und-erziehung.js',
  'js/58-feste-und-krisen.js',
  'js/59-neue-abenteuer.js',
  'js/60-erbfolge-brautwerbung-residenz.js',
  'js/61-reich-benennen.js',
  'js/62-statthalter-und-residenz.js',
  'js/63-kaiserreich-und-wappen.js',
  'js/64-geburtsort.js',
  'js/65-flagge-und-wappen.js',
  'js/66-kroenung-rangliste-heiratsberater.js',
  'js/67-abgleich.js',
  'js/68-stammbaum.js',
  'js/69-reich-regieren.js',
  'js/70-thronfolge-und-familie.js',
  'js/71-karte.js',
  'js/72-heer-und-diplomatie.js',
  'js/73-welt-und-inhalte.js',
  'js/74-abenteuer-30.js',
  'js/75-wappenbilder-daten.js',
  'js/76-grafik.js',
  'js/77-kronen-flaggen-haare.js',
  'js/78-portraets-epoche.js',
  'js/79-portraets-v33.js',
  'js/80-flaggen-v33.js',
  'js/81-bilder-v34.js',
  'js/82-briefe-berater-wetter.js',
  'js/83-uni-bauwerke-jagd.js',
  'js/84-symbole-klaenge.js',
  'js/85-meine-leben.js',
  'js/86-koenigreich-wahl.js',
  'js/87-suche.js',
  'js/88-kronen-abgeben.js',
  'data/karten.json',
  'data/gebiete.json',
  'data/gebiete-lizenz.txt',
  'data/wappenbilder-lizenz.txt',
  'data/karten-lizenz.txt',
];

const appUrl = (file) => new URL(file, self.location).href;
const APP_URLS = new Set(APP_FILES.map(appUrl));
const INDEX_URL = appUrl('index.html');

// Cache-Schlüssel ohne Suchparameter: "engine.js?v=20" und "engine.js" teilen sich einen Eintrag.
// Die Startseite ("./") wird unter index.html abgelegt.
function cacheKey(url) {
  const u = new URL(url);
  u.search = '';
  u.hash = '';
  const href = u.href;
  return href === appUrl('./') ? INDEX_URL : href;
}

const isAppFile = (url) => APP_URLS.has(cacheKey(url));

// Vorräte älterer Versionen (zum Wiederverwenden unveränderter Dateien beim Update)
async function previousCaches() {
  const names = (await caches.keys()).filter((n) => n.startsWith(CACHE_PREFIX) && n !== CACHE);
  return Promise.all(names.map((n) => caches.open(n)));
}
async function matchIn(list, key) {
  for (const c of list) {
    const r = await c.match(key);
    if (r) return r;
  }
  return undefined;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const previous = await previousCaches();
      // cache: 'reload' umgeht den HTTP-Cache des Browsers, damit der Vorrat aktuell ist.
      // Version 32: Liegt die Datei schon im Vorrat der alten Version, fragt der Worker mit ihrem
      // ETag (Inhaltsprüfsumme des Servers) nach; bei „unverändert“ (304) wird die alte Kopie
      // übernommen, statt sie neu herunterzuladen – Updates laden nur noch geänderte Dateien.
      await Promise.all(
        APP_FILES.filter((f) => f !== './').map(async (file) => {
          const key = cacheKey(appUrl(file));
          const old = await matchIn(previous, key);
          const etag = old?.headers?.get?.('ETag');
          let response = await fetch(
            new Request(
              appUrl(file),
              etag ? { cache: 'reload', headers: { 'If-None-Match': etag } } : { cache: 'reload' },
            ),
          );
          if (response.status === 304 && old) response = old;
          if (!response.ok) throw new Error('Offline-Vorrat unvollständig: ' + file);
          await cache.put(key, response);
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

async function networkFirst(request) {
  const key = cacheKey(request.url);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches
        .open(CACHE)
        .then((cache) => cache.put(key, copy))
        .catch(() => {});
    }
    return response;
  } catch (error) {
    const cache = await caches.open(CACHE);
    const cached =
      (await cache.match(key)) || (request.mode === 'navigate' && (await cache.match(INDEX_URL)));
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Nur eigene Spieldateien; alles andere geht unverändert ans Netz.
  if (!isAppFile(request.url)) return;
  event.respondWith(networkFirst(request));
});
