// Lebenssimulator-Server: liefert die App aus (wie bisher nginx) und speichert Spielstände für den
// Abgleich zwischen Geräten. Keine Abhängigkeiten – nur Node.js.
//
//   node server/server.js                   # Port 8088, App aus ./dist, Daten in ./data
//   PORT=8090 DATA_DIR=/tmp/x node server/server.js
//
// Abgleich: Jeder Spielstand liegt unter einem geheimen Abgleich-Code (20 Zeichen, ca. 100 Bit Zufall),
// den nur die Geräte des Spielers kennen. Der Code wird im Kopf „X-Sync-Key“ übertragen (nicht in der
// Adresse, damit er nicht in Protokollen von Proxys landet) und auf dem Server nur als SHA-256-Prüfsumme
// gespeichert.
//
//   GET    /api/sync/status  → { ok, persistent }
//   GET    /api/sync/meta    → { rev, at, device, summary }        (404: noch nichts gespeichert)
//   GET    /api/sync         → { rev, at, device, summary, data }
//   PUT    /api/sync         ← { base, device, summary, data }      (409 bei neuerem Stand; ?force=1 überschreibt)
//   DELETE /api/sync         → Daten löschen
'use strict';
const http = require('http');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 8088;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = path.resolve(process.env.APP_ROOT || path.join(__dirname, '..', 'dist'));
const DATA = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
const MAX_BODY = Number(process.env.SYNC_MAX_BYTES) || 8 * 1024 * 1024;
const MAX_KEYS = Number(process.env.SYNC_MAX_KEYS) || 100;
const MAX_NEW_KEYS_PER_DAY = 20;
const MAX_WRITES_PER_HOUR = 1200;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};
const COMPRESS = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.svg', '.txt']);
const BASE_HEADERS = {
  'Cache-Control': 'no-cache',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'X-Frame-Options': 'SAMEORIGIN',
};

function send(res, status, body, headers = {}) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body ?? ''));
  res.writeHead(status, { ...BASE_HEADERS, 'Content-Length': buf.length, ...headers });
  res.end(res.req.method === 'HEAD' ? undefined : buf);
}
const json = (res, status, obj) =>
  send(res, status, JSON.stringify(obj), {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });

// --- App ausliefern ---
const gzCache = new Map();
// ETag aus dem Inhalt (nicht aus dem Änderungsdatum): Nach einem neuen Image bleibt das ETag
// unveränderter Dateien gleich, und die App lädt beim Update nur geänderte Dateien (sw.js).
const etagCache = new Map();
async function etagOf(file, st) {
  const k = st.size + ':' + st.mtimeMs;
  const hit = etagCache.get(file);
  if (hit && hit.k === k) return hit.etag;
  const sum = crypto
    .createHash('sha1')
    .update(await fsp.readFile(file))
    .digest('base64url');
  const etag = 'W/"' + sum.slice(0, 27) + '"';
  etagCache.set(file, { k, etag });
  return etag;
}
async function serveStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD')
    return send(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
  if (pathname === '/healthz') return send(res, 200, 'ok\n', { 'Content-Type': 'text/plain; charset=utf-8' });
  let rel;
  try {
    rel = decodeURIComponent(pathname);
  } catch {
    return send(res, 400, 'Bad Request');
  }
  if (rel.includes('\0')) return send(res, 400, 'Bad Request');
  let file = path.join(ROOT, path.normalize(rel));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return send(res, 404, 'Not Found');
  let st;
  try {
    st = await fsp.stat(file);
    if (st.isDirectory()) {
      file = path.join(file, 'index.html');
      st = await fsp.stat(file);
    }
  } catch {
    return send(res, 404, 'Not Found', { 'Content-Type': 'text/plain; charset=utf-8' });
  }
  if (!st.isFile()) return send(res, 404, 'Not Found');
  const ext = path.extname(file).toLowerCase(),
    etag = await etagOf(file, st),
    headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      ETag: etag,
      Vary: 'Accept-Encoding',
    };
  if ((req.headers['if-none-match'] || '').split(/\s*,\s*/).includes(etag)) {
    res.writeHead(304, { ...BASE_HEADERS, ETag: etag });
    return res.end();
  }
  const gzip = COMPRESS.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  if (gzip) {
    let hit = gzCache.get(file);
    if (!hit || hit.etag !== etag) {
      hit = { etag, buf: zlib.gzipSync(await fsp.readFile(file)) };
      gzCache.set(file, hit);
    }
    return send(res, 200, hit.buf, { ...headers, 'Content-Encoding': 'gzip' });
  }
  return send(res, 200, await fsp.readFile(file), headers);
}

// --- Abgleich ---
const KEY_RE = /^[A-HJ-NP-Z2-9]{20}$/;
const normKey = (k) =>
  String(k || '')
    .toUpperCase()
    .replace(/[\s-]/g, '');
const keyFile = (key) =>
  path.join(DATA, 'sync', crypto.createHash('sha256').update(key).digest('hex') + '.json');
let writes = [],
  newKeys = [];
const recent = (list, ms) => list.filter((t) => Date.now() - t < ms);

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    // Zu große Daten werden weitergelesen, aber verworfen – so bekommt das Gerät eine saubere Antwort (413)
    req.on('data', (c) => {
      size += c.length;
      if (size <= MAX_BODY) chunks.push(c);
      else if (size > MAX_BODY * 4) req.destroy();
    });
    req.on('end', () =>
      size > MAX_BODY
        ? reject(Object.assign(new Error('too large'), { status: 413 }))
        : resolve(Buffer.concat(chunks).toString('utf8')),
    );
    req.on('error', reject);
  });
}
async function readEntry(key) {
  try {
    return JSON.parse(await fsp.readFile(keyFile(key), 'utf8'));
  } catch {
    return null;
  }
}
async function writeEntry(key, entry) {
  const file = keyFile(key),
    tmp = file + '.' + process.pid + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
  await fsp.mkdir(path.dirname(file), { recursive: true });
  await fsp.writeFile(tmp, JSON.stringify(entry));
  await fsp.rename(tmp, file);
}
async function keyCount() {
  try {
    return (await fsp.readdir(path.join(DATA, 'sync'))).filter((f) => f.endsWith('.json')).length;
  } catch {
    return 0;
  }
}
const clean = (v, max) => String(v ?? '').slice(0, max);
function cleanSummary(sum) {
  if (!sum || typeof sum !== 'object') return {};
  const out = {};
  for (const [k, v] of Object.entries(sum).slice(0, 12))
    out[clean(k, 20)] = typeof v === 'number' && Number.isFinite(v) ? v : clean(v, 80);
  return out;
}
// Liegt /data auf einem eingehängten Datenträger (Docker-Volume)? Sonst geht der Stand beim Update verloren.
function persistent() {
  if (process.env.SYNC_PERSISTENT) return process.env.SYNC_PERSISTENT === '1';
  try {
    return fs
      .readFileSync('/proc/self/mountinfo', 'utf8')
      .split('\n')
      .some((line) => line.split(' ')[4] === DATA);
  } catch {
    return true;
  }
}
const meta = (e) => ({ rev: e.rev, at: e.at, device: e.device, summary: e.summary });

async function handleSync(req, res, pathname, query) {
  if (pathname === '/api/sync/status') return json(res, 200, { ok: true, persistent: persistent() });
  if (pathname !== '/api/sync' && pathname !== '/api/sync/meta')
    return json(res, 404, { error: 'not found' });
  const key = normKey(req.headers['x-sync-key']);
  if (!KEY_RE.test(key)) return json(res, 400, { error: 'Ungültiger Abgleich-Code.' });
  if (pathname === '/api/sync/meta') {
    if (req.method !== 'GET') return json(res, 405, { error: 'method' });
    const e = await readEntry(key);
    return e ? json(res, 200, meta(e)) : json(res, 404, { error: 'empty' });
  }
  if (req.method === 'GET') {
    const e = await readEntry(key);
    return e ? json(res, 200, { ...meta(e), data: e.data }) : json(res, 404, { error: 'empty' });
  }
  if (req.method === 'DELETE') {
    await fsp.rm(keyFile(key), { force: true });
    return json(res, 200, { ok: true });
  }
  if (req.method !== 'PUT') return json(res, 405, { error: 'method' });
  writes = recent(writes, 3600e3);
  if (writes.length >= MAX_WRITES_PER_HOUR)
    return json(res, 429, { error: 'Zu viele Speicherungen – bitte später.' });
  let body;
  try {
    body = JSON.parse(await readBody(req));
  } catch (e) {
    return json(res, e.status || 400, {
      error: e.status === 413 ? 'Spielstand zu groß.' : 'Ungültige Daten.',
    });
  }
  if (!body || typeof body !== 'object' || !body.data || typeof body.data !== 'object')
    return json(res, 400, { error: 'Ungültige Daten.' });
  const old = await readEntry(key);
  if (!old) {
    newKeys = recent(newKeys, 86400e3);
    if (newKeys.length >= MAX_NEW_KEYS_PER_DAY || (await keyCount()) >= MAX_KEYS)
      return json(res, 429, { error: 'Der Server nimmt derzeit keine neuen Abgleich-Codes an.' });
  }
  const rev = old?.rev || 0;
  if (query.get('force') !== '1' && Number(body.base) !== rev)
    return json(res, 409, old ? meta(old) : { rev: 0 });
  const entry = {
    rev: rev + 1,
    at: new Date().toISOString(),
    device: clean(body.device, 40),
    summary: cleanSummary(body.summary),
    data: body.data,
  };
  await writeEntry(key, entry);
  writes.push(Date.now());
  if (!old) newKeys.push(Date.now());
  return json(res, 200, { rev: entry.rev, at: entry.at });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) return await handleSync(req, res, url.pathname, url.searchParams);
    return await serveStatic(req, res, url.pathname);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { error: 'Serverfehler' });
    else res.destroy();
  }
});
server.requestTimeout = 60e3;
server.headersTimeout = 20e3;
if (require.main === module) {
  fs.mkdirSync(path.join(DATA, 'sync'), { recursive: true });
  server.listen(PORT, HOST, () =>
    console.log('Lebenssimulator läuft auf Port ' + PORT + ' (Daten: ' + DATA + ')'),
  );
  const stop = () => server.close(() => process.exit(0));
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}
module.exports = { server };
