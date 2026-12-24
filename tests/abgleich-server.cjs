// Version 29.2: Server (server/server.js) – App ausliefern wie bisher nginx, Abgleich-Speicher mit Konfliktprüfung.
const assert = require('assert');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const zlib = require('zlib');

const KEY = 'ABCDEFGHJKLMNPQRSTUV',
  KEY2 = 'WXYZ23456789ABCDEFGH';
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'lm-sync-'));

function start(port, env = {}) {
  const p = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], {
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      DATA_DIR: data,
      SYNC_PERSISTENT: '1',
      ...env,
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  return new Promise((resolve, reject) => {
    p.stdout.once('data', () => resolve(p));
    p.once('exit', (c) => reject(new Error('Server beendet: ' + c)));
  });
}
function req(port, method, url, { headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: url, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        let json = null;
        try {
          json = JSON.parse(buf.toString());
        } catch {}
        resolve({ status: res.statusCode, headers: res.headers, buf, text: buf.toString(), json });
      });
    });
    r.on('error', reject);
    if (body !== undefined) r.write(typeof body === 'string' ? body : JSON.stringify(body));
    r.end();
  });
}
const sync = (port, method, url, key, body) =>
  req(port, method, '/api/sync' + url, {
    headers: { 'X-Sync-Key': key, 'Content-Type': 'application/json' },
    body,
  });

(async () => {
  const port = 18000 + Math.floor(Math.random() * 2000);
  let srv = await start(port);
  try {
    // --- App ausliefern ---
    const idx = await req(port, 'GET', '/');
    assert.equal(idx.status, 200);
    assert.match(idx.headers['content-type'], /text\/html/);
    assert.match(idx.text, /Lebensmanager/);
    assert.equal(idx.headers['cache-control'], 'no-cache', 'Updates kommen sofort an');
    assert.equal(idx.headers['x-content-type-options'], 'nosniff');
    assert.equal(idx.headers['x-frame-options'], 'SAMEORIGIN');
    const js = await req(port, 'GET', '/js/67-abgleich.js');
    assert.equal(js.status, 200);
    assert.match(js.headers['content-type'], /application\/javascript/);
    const sw = await req(port, 'GET', '/sw.js');
    assert.equal(sw.status, 200);
    const man = await req(port, 'GET', '/manifest.webmanifest');
    assert.match(man.headers['content-type'], /application\/manifest\+json/);
    assert.equal((await req(port, 'GET', '/healthz')).text, 'ok\n');
    // ETag → 304
    const again = await req(port, 'GET', '/sw.js', { headers: { 'If-None-Match': sw.headers.etag } });
    assert.equal(again.status, 304);
    // Version 32: ETag aus dem Inhalt – nach einem neuen Image (neues Änderungsdatum) bleibt es gleich
    const sum = require('crypto')
      .createHash('sha1')
      .update(fs.readFileSync(path.join(__dirname, '..', 'dist', 'sw.js')))
      .digest('base64url');
    assert.equal(sw.headers.etag, 'W/"' + sum.slice(0, 27) + '"', 'ETag aus dem Inhalt');
    assert.equal(
      (await req(port, 'GET', '/sw.js', { headers: { 'If-None-Match': 'W/"x", ' + sw.headers.etag } }))
        .status,
      304,
      'Liste von ETags',
    );
    assert.equal((await req(port, 'GET', '/sw.js', { headers: { 'If-None-Match': 'W/"x"' } })).status, 200);
    // gzip
    const gz = await req(port, 'GET', '/js/67-abgleich.js', { headers: { 'Accept-Encoding': 'gzip' } });
    assert.equal(gz.headers['content-encoding'], 'gzip');
    assert.equal(zlib.gunzipSync(gz.buf).toString(), js.text);
    // Nichts außerhalb von dist
    for (const bad of [
      '/../package.json',
      '/%2e%2e/package.json',
      '/..%2fpackage.json',
      '/js/../../server/server.js',
    ])
      assert.equal((await req(port, 'GET', bad)).status, 404, bad);
    assert.equal((await req(port, 'GET', '/%E0%A4%A')).status, 400);
    assert.equal((await req(port, 'GET', '/gibtsnicht.js')).status, 404);
    assert.equal((await req(port, 'POST', '/index.html')).status, 405);

    // --- Abgleich ---
    assert.deepEqual((await req(port, 'GET', '/api/sync/status')).json, { ok: true, persistent: true });
    assert.equal((await sync(port, 'GET', '/meta', 'kurz')).status, 400, 'ungültiger Code');
    assert.equal(
      (await sync(port, 'GET', '/meta', 'ABCDEFGHJKLMNPQRSTU0')).status,
      400,
      '0 gehört nicht ins Alphabet',
    );
    assert.equal((await sync(port, 'GET', '/meta', KEY)).status, 404, 'noch leer');
    const d1 = { v: 1, keys: { 'lebenswege-v3': '{"name":"Karl"}' } };
    let r = await sync(port, 'PUT', '', KEY, {
      base: 0,
      device: 'Android-Handy',
      summary: { name: 'Karl', age: 40 },
      data: d1,
    });
    assert.equal(r.status, 200);
    assert.equal(r.json.rev, 1);
    // Code mit Bindestrichen und Kleinbuchstaben gilt als derselbe
    r = await sync(port, 'GET', '/meta', 'abcd-efgh-jklm-npqr-stuv');
    assert.equal(r.status, 200);
    assert.equal(r.json.rev, 1);
    assert.equal(r.json.device, 'Android-Handy');
    assert.deepEqual(r.json.summary, { name: 'Karl', age: 40 });
    assert.equal(r.json.data, undefined, 'meta ohne Spielstand');
    // Veralteter Stand → 409 mit dem Stand auf dem Server
    r = await sync(port, 'PUT', '', KEY, {
      base: 0,
      device: 'Windows-PC',
      summary: { name: 'Anna' },
      data: d1,
    });
    assert.equal(r.status, 409);
    assert.equal(r.json.rev, 1);
    assert.equal(r.json.device, 'Android-Handy');
    r = await sync(port, 'PUT', '', KEY, {
      base: 1,
      device: 'Windows-PC',
      summary: { name: 'Karl', age: 41 },
      data: d1,
    });
    assert.equal(r.json.rev, 2);
    r = await sync(port, 'PUT', '?force=1', KEY, {
      base: 0,
      device: 'Windows-PC',
      summary: { name: 'Neu' },
      data: { v: 1, keys: { x: '1' } },
    });
    assert.equal(r.status, 200, 'force überschreibt');
    assert.equal(r.json.rev, 3);
    r = await sync(port, 'GET', '', KEY);
    assert.deepEqual(r.json.data, { v: 1, keys: { x: '1' } });
    assert.equal(r.headers['cache-control'], 'no-store');
    // Andere Codes sind getrennt
    assert.equal((await sync(port, 'GET', '', KEY2)).status, 404);
    // Ungültige Daten, zu groß
    assert.equal((await sync(port, 'PUT', '', KEY2, '{kaputt')).status, 400);
    assert.equal((await sync(port, 'PUT', '', KEY2, { base: 0 })).status, 400);
    const big = { base: 0, data: { v: 1, keys: { a: 'x'.repeat(9 * 1024 * 1024) } } };
    assert.equal((await sync(port, 'PUT', '', KEY2, big)).status, 413);
    // Zusammenfassung wird begrenzt
    r = await sync(port, 'PUT', '', KEY2, {
      base: 0,
      device: 'x'.repeat(200),
      summary: { name: 'y'.repeat(500), n: 5, o: { a: 1 } },
      data: d1,
    });
    r = await sync(port, 'GET', '/meta', KEY2);
    assert.equal(r.json.device.length, 40);
    assert.equal(r.json.summary.name.length, 80);
    assert.equal(r.json.summary.n, 5);
    // Der Code steht nicht im Klartext auf der Platte
    const files = fs.readdirSync(path.join(data, 'sync'));
    assert.equal(files.length, 2);
    assert.ok(
      files.every((f) => /^[0-9a-f]{64}\.json$/.test(f)),
      'nur Prüfsummen als Dateinamen',
    );
    assert.ok(!fs.readFileSync(path.join(data, 'sync', files[0]), 'utf8').includes(KEY));
    // Neustart (Update): Daten bleiben
    srv.kill();
    await new Promise((r) => srv.once('exit', r));
    srv = await start(port);
    r = await sync(port, 'GET', '/meta', KEY);
    assert.equal(r.json.rev, 3, 'nach Neustart noch da');
    // Löschen
    assert.equal((await sync(port, 'DELETE', '', KEY)).status, 200);
    assert.equal((await sync(port, 'GET', '/meta', KEY)).status, 404);
    // Höchstzahl an Codes
    srv.kill();
    await new Promise((r) => srv.once('exit', r));
    srv = await start(port, { SYNC_MAX_KEYS: '1', SYNC_PERSISTENT: '0' });
    assert.equal((await req(port, 'GET', '/api/sync/status')).json.persistent, false);
    r = await sync(port, 'PUT', '', KEY, { base: 0, data: d1 });
    assert.equal(r.status, 429, 'keine neuen Codes über der Höchstzahl');
    r = await sync(port, 'PUT', '', KEY2, { base: 1, data: d1 });
    assert.equal(r.status, 200, 'bestehende Codes funktionieren weiter');
    console.log('Abgleich-Server: alle Prüfungen bestanden');
  } finally {
    srv.kill();
    fs.rmSync(data, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
