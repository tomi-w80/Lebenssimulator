// Version 29.2: Abgleich in der App (js/67-abgleich.js) – zwei Geräte gegen den echten Server (server/server.js).
const assert = require('assert');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { device } = require('./hilfen/geraet.cjs');

const data = fs.mkdtempSync(path.join(os.tmpdir(), 'lm-sync-app-'));
const port = 20000 + Math.floor(Math.random() * 2000);

function start() {
  const p = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: data, SYNC_PERSISTENT: '1' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  return new Promise((resolve, reject) => {
    p.stdout.once('data', () => resolve(p));
    p.once('exit', (c) => reject(new Error('Server beendet: ' + c)));
  });
}
// Ein Gerät: eigener Speicher, fetch geht an den Test-Server, „Neu laden“ wird mitgezählt
function phone(storage = new Map(), ua = 'Mozilla/5.0 (Linux; Android 14) Mobile') {
  const D = device(storage);
  D.ctx.fetch = (url, opts) => fetch('http://127.0.0.1:' + port + url, opts);
  D.ctx.navigator.userAgent = ua;
  D.ctx.navigator.onLine = true;
  D.reloads = 0;
  D.ctx.__reload = () => D.reloads++;
  D.run('syncReload292=()=>__reload()');
  return D;
}
const newLife = (D, name, age) =>
  D.run(
    `s=newLife(${JSON.stringify({ name, country: 'DE', city: 'Berlin', cash: 1000, age, gender: 'm' })});ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose();save();`,
  );
const cfg = (D) => JSON.parse(D.run('JSON.stringify(syncCfg292())'));
const serverMeta = async (key) => {
  const r = await fetch('http://127.0.0.1:' + port + '/api/sync/meta', { headers: { 'X-Sync-Key': key } });
  return { status: r.status, body: r.status === 200 ? await r.json() : null };
};

(async () => {
  const srv = await start();
  try {
    // --- 1. Handy schaltet den Abgleich ein ---
    const storeA = new Map(),
      A = phone(storeA);
    newLife(A, 'Karl Abgleich', 30);
    A.run('settingsModal()');
    assert.match(A.run('$("#dialogs").innerHTML'), /syncModal292\(\)/, 'Knopf in den Einstellungen');
    await A.run('syncStart292()');
    const c = cfg(A);
    assert.match(c.key, /^[A-HJ-NP-Z2-9]{20}$/, 'Code mit 20 Zeichen');
    assert.equal(c.rev, 1);
    assert.equal(c.device, 'Android-Handy');
    assert.match(
      A.run('$("#dialogs").innerHTML'),
      new RegExp(A.run('syncShow292(syncCfg292().key)')),
      'Code wird angezeigt',
    );
    let m = await serverMeta(c.key);
    assert.equal(m.body.rev, 1);
    assert.equal(m.body.summary.name, 'Karl Abgleich');
    // Zwei Codes sind nie gleich
    assert.notEqual(A.run('syncNewKey292()'), A.run('syncNewKey292()'));

    // --- 2. PC gibt den Code ein und lädt den Stand ---
    const storeB = new Map(),
      B = phone(storeB, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
    newLife(B, 'Alter PC-Stand', 50);
    await B.run(`syncJoin292('${c.key.toLowerCase().replace(/(.{4})/g, '$1-')}')`);
    assert.match(B.run('$("#dialogs").innerHTML'), /Karl Abgleich, 30 Jahre/, 'Vorschau des Server-Stands');
    await B.run('syncResolve292("pull")');
    assert.equal(B.reloads, 1, 'App startet neu');
    assert.equal(JSON.parse(storeB.get('lebenswege-v3')).name, 'Karl Abgleich');
    assert.equal(
      JSON.parse(storeB.get('lebenswege-backup-v1')).name,
      'Alter PC-Stand',
      'alter Stand als Sicherung',
    );
    let B2 = phone(storeB, 'Windows');
    assert.equal(B2.run('s.name'), 'Karl Abgleich', 'nach dem Neustart das Handy-Leben');
    assert.equal(cfg(B2).rev, 1);
    assert.equal(await B2.run('syncNow292()'), 'same', 'nichts zu tun');

    // --- 3. Weiterspielen auf dem Handy → PC holt den neuen Stand ---
    A.run('if(syncTimer292){clearTimeout(syncTimer292);syncTimer292=null}');
    A.run('s.age=31;s.cash=4321;save()');
    assert.equal(A.run('syncTimer292!==null'), true, 'Hochladen ist nach dem Speichern eingeplant');
    assert.equal(await A.run('syncNow292()'), 'pushed');
    assert.equal(cfg(A).rev, 2);
    assert.equal(await B2.run('syncNow292()'), 'pulled');
    let B3 = phone(storeB, 'Windows');
    assert.equal(B3.run('s.age'), 31);
    assert.equal(B3.run('s.cash'), 4321);

    // --- 4. Auf beiden Geräten weitergespielt → Nachfrage ---
    A.run('s.age=40;save()');
    assert.equal(await A.run('syncNow292()'), 'pushed');
    B3.run('s.age=35;s.name="Karl PC";save()');
    assert.equal(await B3.run('syncNow292()'), 'conflict');
    const dlg = B3.run('$("#dialogs").innerHTML');
    assert.match(dlg, /Welcher Spielstand soll gelten/);
    assert.match(dlg, /Karl PC, 35 Jahre/);
    assert.match(dlg, /Karl Abgleich, 40 Jahre/);
    assert.match(dlg, /Android-Handy/);
    // „Später entscheiden“ ändert nichts
    assert.equal((await serverMeta(c.key)).body.rev, 3);
    await B3.run('syncResolve292("push")');
    m = await serverMeta(c.key);
    assert.equal(m.body.rev, 4);
    assert.equal(m.body.summary.name, 'Karl PC', 'PC-Stand gilt');
    assert.equal(JSON.parse(storeB.get('lebenswege-backup-v1')).age, 40, 'Handy-Stand als Sicherung');
    // Das Handy hatte nichts Neues → holt den PC-Stand ohne Nachfrage
    assert.equal(await A.run('syncNow292()'), 'pulled');
    assert.equal(JSON.parse(storeA.get('lebenswege-v3')).name, 'Karl PC');
    // Konflikt, Lösung „Server-Stand laden“
    const A2 = phone(storeA);
    A2.run('s.age=41;save()');
    B3.run('s.age=36;save()');
    assert.equal(await B3.run('syncNow292()'), 'pushed');
    assert.equal(await A2.run('syncNow292()'), 'conflict');
    await A2.run('syncResolve292("pull")');
    assert.equal(JSON.parse(storeA.get('lebenswege-v3')).age, 36);
    assert.equal(JSON.parse(storeA.get('lebenswege-backup-v1')).age, 41, 'eigener Stand als Sicherung');

    // --- 5. Erfolge und Spielstand-Plätze werden mit abgeglichen, Einstellungen nicht ---
    const A3 = phone(storeA);
    A3.run(
      'localStorage.setItem(ACHIEVEMENT_KEY,JSON.stringify({x:1}));localStorage.setItem(PREFS_KEY,JSON.stringify({theme:"light"}));s.age=37;save()',
    );
    assert.equal(await A3.run('syncNow292()'), 'pushed');
    const B4 = phone(storeB, 'Windows');
    assert.equal(await B4.run('syncNow292()'), 'pulled');
    assert.equal(storeB.get('lebensmanager-erfolge-v1'), '{"x":1}');
    assert.notEqual(storeB.get('lebenswege-settings-v1'), '{"theme":"light"}', 'Darstellung bleibt je Gerät');

    // --- 6. Offline, Fehler, falscher Code ---
    const B5 = phone(storeB, 'Windows');
    B5.ctx.navigator.onLine = false;
    assert.equal(await B5.run('syncNow292()'), 'offline');
    B5.ctx.navigator.onLine = true;
    B5.ctx.fetch = () => Promise.reject(new Error('Netzwerk weg'));
    assert.equal(await B5.run('syncNow292()'), 'error');
    assert.match(B5.run('syncState292.msg'), /fehlgeschlagen/);
    const C = phone();
    await C.run(`syncJoin292('KURZ')`);
    assert.match(C.toasts.at(-1), /20 Zeichen/);
    await C.run(`syncJoin292('ZZZZ-ZZZZ-ZZZZ-ZZZZ-ZZZZ')`);
    assert.match(C.toasts.at(-1), /kein Spielstand/);
    assert.equal(C.run('syncCfg292()'), null, 'falscher Code wird nicht gespeichert');
    // Ohne Abgleich passiert nichts
    assert.equal(await C.run('syncNow292()'), 'off');

    // --- 7. Ausschalten und Löschen ---
    const B6 = phone(storeB, 'Windows');
    B6.run('syncOff292()');
    assert.equal(B6.run('syncCfg292()'), null);
    assert.equal((await serverMeta(c.key)).status, 200, 'Ausschalten löscht nichts auf dem Server');
    const A4 = phone(storeA);
    await A4.run('syncWipe292(true)');
    assert.equal((await serverMeta(c.key)).status, 404, 'Löschen entfernt den Stand');
    assert.equal(A4.run('syncCfg292()'), null);
    console.log('Abgleich in der App: alle Prüfungen bestanden');
  } finally {
    srv.kill();
    fs.rmSync(data, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
