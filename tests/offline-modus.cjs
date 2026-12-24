// Prüft den Offline-Service-Worker (dist/sw.js) mit einer nachgebildeten Browser-Umgebung.
const fs = require('fs'),
  vm = require('vm'),
  assert = require('assert'),
  path = require('path');
const dir = process.argv[2] || path.resolve(__dirname, '../dist');
const ORIGIN = 'https://spiel.example';

class Res {
  constructor(body, { status = 200, type = 'basic', etag = null } = {}) {
    this.body = body;
    this.status = status;
    this.ok = status >= 200 && status < 300;
    this.type = type;
    this.etag = etag;
    this.headers = { get: (h) => (/^etag$/i.test(h) ? this.etag : null) };
  }
  clone() {
    return new Res(this.body, { status: this.status, type: this.type, etag: this.etag });
  }
}
const stores = new Map();
const caches = {
  async open(name) {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    return {
      async put(k, r) {
        m.set(typeof k === 'string' ? k : k.url, r);
      },
      async match(k) {
        return m.get(typeof k === 'string' ? k : k.url);
      },
    };
  },
  async keys() {
    return [...stores.keys()];
  },
  async delete(name) {
    return stores.delete(name);
  },
};
let online = true;
const served = [];
async function fetch(req) {
  const url = typeof req === 'string' ? req : req.url;
  served.push(url);
  if (!online) throw new TypeError('Failed to fetch');
  const file = new URL(url).pathname.slice(1) || 'index.html';
  if (!fs.existsSync(path.join(dir, file))) return new Res('nicht gefunden', { status: 404 });
  if (etags) {
    // Server mit Inhalts-ETags: unveränderte Datei → 304 ohne Inhalt
    const etag = 'W/"' + (changed.has(file) ? 'neu' : 'alt') + ':' + file + '"';
    if (req.headers?.['If-None-Match'] === etag) return new Res('', { status: 304, etag });
    downloaded.push(file);
    return new Res((changed.has(file) ? 'neu' : 'alt') + ':' + file, { etag });
  }
  return new Res('v' + (online === 'v2' ? 2 : 1) + ':' + file);
}
let etags = false;
const changed = new Set(),
  downloaded = [];
const listeners = {};
const self = {
  location: new URL(ORIGIN + '/sw.js'),
  addEventListener: (t, fn) => (listeners[t] = fn),
  skipWaiting: async () => {},
  clients: { claim: async () => {} },
};
class Request {
  constructor(url, opts = {}) {
    this.url = url;
    this.method = opts.method || 'GET';
    this.mode = opts.mode || 'cors';
    this.headers = opts.headers;
  }
}
const loadSW = (src) =>
  vm.runInNewContext(src, { self, caches, fetch, Request, URL, Promise, Set, Error, TypeError });
loadSW(fs.readFileSync(path.join(dir, 'sw.js'), 'utf8'));

const lifecycle = async (type) => {
  let p;
  listeners[type]({ waitUntil: (x) => (p = x) });
  await p;
};
const request = async (url, opts) => {
  let p = null;
  listeners.fetch({ request: new Request(ORIGIN + url, opts), respondWith: (x) => (p = x) });
  return (
    p &&
    (await p.then(
      (r) => r,
      (e) => ({ error: e }),
    ))
  );
};

(async () => {
  // 1) Alle Skripte und Styles aus index.html stehen im Offline-Vorrat.
  const swSrc = fs.readFileSync(path.join(dir, 'sw.js'), 'utf8');
  const index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const referenced = [...index.matchAll(/(?:src|href)="([^"?#:]+)(?:\?[^"]*)?"/g)].map((m) => m[1]);
  for (const f of referenced) assert(swSrc.includes("'" + f + "'"), 'sw.js APP_FILES fehlt: ' + f);
  const distFiles = fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) =>
      path
        .relative(dir, path.join(e.parentPath ?? e.path, e.name))
        .split(path.sep)
        .join('/'),
    )
    .filter((f) => f !== 'sw.js');
  for (const f of distFiles)
    assert(swSrc.includes("'" + f + "'"), 'Datei in dist/ nicht im Offline-Vorrat: ' + f);

  // 2) Installation füllt den Cache, Aktivierung räumt alte Lebensmanager-Caches auf, fremde bleiben.
  stores.set('lebensmanager-alt', new Map());
  stores.set('fremd', new Map());
  await lifecycle('install');
  await lifecycle('activate');
  const names = await caches.keys();
  assert(!names.includes('lebensmanager-alt') && names.includes('fremd'));
  const own = names.find((n) => n.startsWith('lebensmanager-'));
  assert.equal(stores.get(own).size, distFiles.length);

  // 3) Online: frisch vom Netz, Kopie wird aktualisiert (auch mit ?v=-Parameter).
  online = 'v2';
  assert.equal((await request('/js/02-simulation.js?v=20')).body, 'v2:js/02-simulation.js');
  await new Promise((r) => setTimeout(r, 0));

  // 4) Offline: Spieldateien, Startseite und Navigation kommen aus dem Cache.
  online = false;
  assert.equal((await request('/js/02-simulation.js?v=99')).body, 'v2:js/02-simulation.js');
  assert.equal((await request('/style.css?v=19')).body, 'v1:style.css');
  assert.equal((await request('/', { mode: 'navigate' })).body, 'v1:index.html');
  assert.equal((await request('/?start=1', { mode: 'navigate' })).body, 'v1:index.html');

  // 5) Fremde Seiten, POST und Fehlerantworten werden nicht angefasst bzw. nicht gespeichert.
  assert.equal(await request('/konto/anmelden'), null);
  assert.equal(await request('/js/02-simulation.js', { method: 'POST' }), null);
  online = true;
  const before = stores.get(own).get(ORIGIN + '/js/03-oberflaeche.js').body;
  const notFoundCache = [...stores.get(own).keys()].length;
  await request('/fehlt.js'); // nicht in APP_FILES -> nicht abgefangen
  assert.equal([...stores.get(own).keys()].length, notFoundCache);
  assert.equal(stores.get(own).get(ORIGIN + '/js/03-oberflaeche.js').body, before);

  // 6) Update (Version 32): Nur geänderte Dateien werden neu heruntergeladen, unveränderte aus dem
  //    alten Vorrat übernommen (ETag → 304); danach ist der neue Vorrat vollständig und richtig.
  etags = true;
  stores.clear();
  await lifecycle('install');
  await lifecycle('activate');
  const first = [...stores.keys()].find((n) => n.startsWith('lebensmanager-'));
  assert.equal(downloaded.length, distFiles.length, 'erste Installation lädt alles');
  downloaded.length = 0;
  changed.add('js/02-simulation.js').add('index.html');
  const src = fs.readFileSync(path.join(dir, 'sw.js'), 'utf8');
  loadSW(src.replace(/(const CACHE = CACHE_PREFIX \+ ')([^']+)'/, "$1$2-test'"));
  await lifecycle('install');
  assert.deepEqual(downloaded.sort(), ['index.html', 'js/02-simulation.js'], 'nur geänderte Dateien geladen');
  await lifecycle('activate');
  const second = [...stores.keys()].find((n) => n.startsWith('lebensmanager-'));
  assert.notEqual(first, second);
  assert.ok(!stores.has(first), 'alter Vorrat entfernt');
  assert.equal(stores.get(second).size, distFiles.length, 'neuer Vorrat vollständig');
  assert.equal(stores.get(second).get(ORIGIN + '/js/02-simulation.js').body, 'neu:js/02-simulation.js');
  assert.equal(stores.get(second).get(ORIGIN + '/data/gebiete.json').body, 'alt:data/gebiete.json');
  // Antwortet der Server ohne 304 (z. B. alter Server), wird normal geladen
  const plainSrc = src.replace(/(const CACHE = CACHE_PREFIX \+ ')([^']+)'/, "$1$2-ohne'");
  changed.clear();
  etags = false;
  loadSW(plainSrc);
  await lifecycle('install');
  assert.ok([...stores.values()].some((m) => m.get(ORIGIN + '/style.css')?.body === 'v1:style.css'));

  console.log(
    'PASS: Offline-Service-Worker – Vorrat vollständig, alte Caches entfernt, online frisch, offline aus dem Cache, fremde Seiten unberührt, Updates laden nur geänderte Dateien.',
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
