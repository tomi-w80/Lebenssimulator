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
 * (tests/offline-sw.cjs prüft das gegen index.html).
 */
const CACHE_PREFIX = 'lebensmanager-';
const CACHE = CACHE_PREFIX + 'offline-v1';

const APP_FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable.png',
  'data.js',
  'engine.js',
  'game.js',
  'enhancements.js',
  'experience.js',
  'lifeplus.js',
  'relationships.js',
  'university.js',
  'profiles.js',
  'collections.js',
  'appearance-studio.js',
  'install.js',
  'business.js',
  'dynasty.js',
  'expansion.js',
  'portrait-v11.js',
  'events-v11.js',
  'economy-v11.js',
  'polish.js',
  'simple-v12.js',
  'royal-v12.js',
  'jobs-v12.js',
  'royal-v14.js',
  'imperial-v16.js',
  'imperial-notice-v17.js',
  'succession-v18.js',
  'world-v19.js',
  'family-v20.js',
  'royal-union-v21.js',
  'royal-succession-v22.js',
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

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // cache: 'reload' umgeht den HTTP-Cache des Browsers, damit der Vorrat aktuell ist.
      await Promise.all(
        APP_FILES.filter((f) => f !== './').map(async (file) => {
          const response = await fetch(new Request(appUrl(file), { cache: 'reload' }));
          if (!response.ok) throw new Error('Offline-Vorrat unvollständig: ' + file);
          await cache.put(cacheKey(appUrl(file)), response);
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
