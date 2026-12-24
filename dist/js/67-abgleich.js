/* Version 29.2 – Spielstand zwischen Handy und PC abgleichen (über den eigenen Server).
 *
 * Ein Gerät schaltet den Abgleich ein und bekommt einen geheimen Abgleich-Code (20 Zeichen). Auf dem anderen
 * Gerät gibt man denselben Code ein. Danach lädt die App ihren Stand nach jedem Spieljahr (gebündelt) auf den
 * Server und holt beim Start einen neueren Stand vom Server.
 * Abgeglichen werden: aktuelles Leben, Spielstand-Plätze, Erfolge, Rekorde und Abenteuer-Fortschritt.
 * Nicht abgeglichen: Darstellung, Einführung und die lokale Sicherung.
 * Wurde auf beiden Geräten weitergespielt, fragt die App, welcher Stand gelten soll; der andere landet als
 * Sicherung auf dem Gerät („Sicherung laden“).
 * Zustand (nur auf dem Gerät): localStorage[SYNC_KEY292] = { key, rev, hash, at, device }
 */
const SYNC_KEY292 = 'lebensmanager-abgleich-v1';
const SYNC_DATA_KEYS292 = () => [
  STORE,
  SLOT_KEY,
  ACHIEVEMENT_KEY,
  RECORD_KEY25,
  ADV_KEY27,
  // Version 34.4: „Meine Leben“ (js/85-meine-leben.js)
  ...(typeof LIVES_KEY34 === 'string' ? [LIVES_KEY34] : []),
];
const SYNC_ALPHA292 = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SYNC_DELAY292 = 15000;
let syncBusy292 = false,
  syncTimer292 = null,
  syncState292 = { msg: '', ok: true, persistent: true };

function syncCfg292() {
  try {
    const c = JSON.parse(localStorage.getItem(SYNC_KEY292));
    if (c && typeof c === 'object' && syncKeyOk292(c.key)) return c;
  } catch (e) {}
  return null;
}
function syncSetCfg292(c) {
  try {
    if (c) localStorage.setItem(SYNC_KEY292, JSON.stringify(c));
    else localStorage.removeItem(SYNC_KEY292);
  } catch (e) {}
}
const syncNorm292 = (k) =>
  String(k || '')
    .toUpperCase()
    .replace(/[\s-]/g, '');
const syncKeyOk292 = (k) => /^[A-HJ-NP-Z2-9]{20}$/.test(String(k || ''));
const syncShow292 = (k) => String(k || '').replace(/(.{4})(?=.)/g, '$1-');
function syncNewKey292() {
  const bytes = new Uint8Array(20);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < 20; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => SYNC_ALPHA292[b % 32]).join('');
}
function syncDevice292() {
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  if (/Android/i.test(ua)) return /Mobile/i.test(ua) ? 'Android-Handy' : 'Android-Tablet';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Windows/i.test(ua)) return 'Windows-PC';
  if (/Macintosh/i.test(ua)) return 'Mac';
  if (/Linux/i.test(ua)) return 'Linux-PC';
  return 'Gerät';
}
// Alle abzugleichenden Einträge
function syncBundle292() {
  const keys = {};
  for (const k of SYNC_DATA_KEYS292()) {
    try {
      keys[k] = localStorage.getItem(k);
    } catch (e) {
      keys[k] = null;
    }
  }
  return { v: 1, keys };
}
function syncHash292(bundle) {
  let h = 2166136261;
  const str = JSON.stringify(bundle);
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
  return h.toString(16) + ':' + str.length;
}
function syncSummary292() {
  if (!s) return { name: 'Kein aktives Leben' };
  return {
    name: s.name,
    age: s.age,
    year: typeof eraYear === 'function' ? eraYear(s) : null,
    gen: s.generation || 1,
    alive: s.alive ? 1 : 0,
  };
}
const syncSumText292 = (sum) =>
  !sum || !sum.name
    ? 'unbekannter Stand'
    : sum.name +
      (sum.age != null ? ', ' + sum.age + ' Jahre' : '') +
      (sum.year ? ' (' + sum.year + ')' : '') +
      (sum.gen > 1 ? ' · Generation ' + sum.gen : '');
const syncTime292 = (iso) => {
  const d = new Date(iso);
  return isNaN(d)
    ? ''
    : d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) +
        ' ' +
        d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
};

// --- Server ---
async function syncFetch292(path, opts = {}, key) {
  if (typeof fetch !== 'function') throw new Error('offline');
  const res = await fetch('/api/sync' + path, {
    ...opts,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(key ? { 'X-Sync-Key': key } : {}),
      ...(opts.headers || {}),
    },
  });
  let body = null;
  try {
    body = await res.json();
  } catch (e) {}
  return { status: res.status, body: body || {} };
}
async function syncPush292(cfg, force = false) {
  const bundle = syncBundle292(),
    hash = syncHash292(bundle);
  const r = await syncFetch292(
    force ? '?force=1' : '',
    {
      method: 'PUT',
      body: JSON.stringify({
        base: cfg.rev || 0,
        device: cfg.device || syncDevice292(),
        summary: syncSummary292(),
        data: bundle,
      }),
    },
    cfg.key,
  );
  if (r.status === 200) {
    syncSetCfg292({ ...cfg, rev: r.body.rev, hash, at: r.body.at });
    syncState292 = { ...syncState292, msg: 'Hochgeladen ' + syncTime292(r.body.at), ok: true };
    return 'pushed';
  }
  if (r.status === 409) return { conflict: r.body };
  throw new Error(r.body.error || 'Fehler ' + r.status);
}
// Server-Stand übernehmen; der Stand auf diesem Gerät kommt vorher in die Sicherung
async function syncPull292(cfg) {
  const r = await syncFetch292('', { method: 'GET' }, cfg.key);
  if (r.status !== 200 || !r.body.data?.keys) throw new Error(r.body.error || 'Kein Stand auf dem Server.');
  syncApply292(r.body.data);
  syncSetCfg292({ ...cfg, rev: r.body.rev, hash: syncHash292(syncBundle292()), at: r.body.at });
  syncState292 = { ...syncState292, msg: 'Geladen ' + syncTime292(r.body.at), ok: true };
  syncReload292();
  return 'pulled';
}
function syncApply292(data) {
  try {
    if (s) localStorage.setItem(BACKUP_KEY, JSON.stringify(s));
  } catch (e) {}
  for (const k of SYNC_DATA_KEYS292()) {
    const v = data.keys[k];
    try {
      if (typeof v === 'string') localStorage.setItem(k, v);
      else localStorage.removeItem(k);
    } catch (e) {}
  }
}
// Nach dem Laden die App neu starten, damit alle Module den neuen Stand lesen
let syncReload292 = () => {
  if (typeof location !== 'undefined' && location.reload) location.reload();
};

// Hauptablauf: prüfen, hoch- oder herunterladen, bei Konflikt fragen
async function syncNow292(opts = {}) {
  const cfg = syncCfg292();
  if (!cfg || syncBusy292) return 'off';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    syncState292 = { ...syncState292, msg: 'Offline – wird später abgeglichen', ok: true };
    return 'offline';
  }
  syncBusy292 = true;
  try {
    if (typeof save === 'function') save();
    const m = await syncFetch292('/meta', { method: 'GET' }, cfg.key);
    const dirty = syncHash292(syncBundle292()) !== cfg.hash;
    if (m.status === 404) return await syncPush292({ ...cfg, rev: 0 });
    if (m.status !== 200) throw new Error(m.body.error || 'Fehler ' + m.status);
    if (m.body.rev === cfg.rev) {
      if (!dirty) {
        syncState292 = { ...syncState292, msg: 'Aktuell · Stand ' + cfg.rev, ok: true };
        return 'same';
      }
      const r = await syncPush292(cfg);
      if (r.conflict) return syncConflict292(r.conflict, opts);
      return r;
    }
    if (!dirty) return await syncPull292(cfg);
    return syncConflict292(m.body, opts);
  } catch (e) {
    syncState292 = { ...syncState292, msg: 'Abgleich fehlgeschlagen: ' + (e.message || e), ok: false };
    if (opts.loud) toast('Abgleich fehlgeschlagen: ' + (e.message || e));
    return 'error';
  } finally {
    syncBusy292 = false;
  }
}
function syncConflict292(remote, opts = {}) {
  syncState292 = { ...syncState292, msg: 'Zwei verschiedene Stände – bitte wählen', ok: false };
  if (opts.silent) return 'conflict';
  modal(
    '🔄 Welcher Spielstand soll gelten?',
    '<p class="small">Auf diesem Gerät und auf einem anderen Gerät wurde weitergespielt. Wähle, welcher Stand gelten soll. Der andere wird als Sicherung auf diesem Gerät abgelegt.</p>' +
      '<div class="dip26"><b>📱 Dieses Gerät</b><span class="small">' +
      esc(syncSumText292(syncSummary292())) +
      '</span></div>' +
      '<div class="dip26"><b>☁️ Server' +
      (remote.device ? ' (zuletzt von ' + esc(remote.device) + ')' : '') +
      '</b><span class="small">' +
      esc(syncSumText292(remote.summary)) +
      (remote.at ? ' · ' + esc(syncTime292(remote.at)) : '') +
      '</span></div>' +
      '<div class="button-row">' +
      btn('Server-Stand laden', 'syncResolve292("pull")', 'primary') +
      btn('Diesen Stand hochladen', 'syncResolve292("push")', 'secondary') +
      btn('Später entscheiden', 'closeModal()', 'secondary') +
      '</div>',
  );
  return 'conflict';
}
async function syncResolve292(which) {
  const cfg = syncCfg292();
  if (!cfg) return;
  forceClose();
  try {
    if (which === 'pull') await syncPull292(cfg);
    else {
      // Der Server-Stand kommt vorher in die Sicherung
      const r = await syncFetch292('', { method: 'GET' }, cfg.key);
      if (r.status === 200 && r.body.data?.keys?.[STORE])
        try {
          localStorage.setItem(BACKUP_KEY, r.body.data.keys[STORE]);
        } catch (e) {}
      await syncPush292(cfg, true);
      toast('Dieser Stand ist jetzt auf dem Server.');
    }
  } catch (e) {
    toast('Abgleich fehlgeschlagen: ' + (e.message || e));
  }
}
// Nach dem Speichern gebündelt hochladen
function syncSchedule292() {
  if (!syncCfg292()) return;
  if (syncTimer292) clearTimeout(syncTimer292);
  syncTimer292 = setTimeout(() => {
    syncTimer292 = null;
    syncNow292({ silent: true });
  }, SYNC_DELAY292);
}
const saveSync292 = save;
save = function (...args) {
  const before = lastSaved;
  const r = saveSync292(...args);
  if (r && lastSaved !== before) syncSchedule292();
  return r;
};

// --- Einstellungen ---
async function syncStatus292() {
  try {
    const r = await syncFetch292('/status', { method: 'GET' });
    syncState292 = { ...syncState292, persistent: r.body.persistent !== false, server: r.status === 200 };
  } catch (e) {
    syncState292 = { ...syncState292, server: false };
  }
  return syncState292;
}
function syncModal292() {
  const cfg = syncCfg292(),
    st = syncState292;
  const warn =
    st.server === false
      ? '<p class="small">⚠️ Der Abgleich-Dienst ist nicht erreichbar. Er läuft nur auf deinem eigenen Server (nicht bei geöffneter Datei oder ohne Internet).</p>'
      : st.persistent === false
        ? '<p class="small">⚠️ Der Server speichert Abgleich-Daten noch nicht dauerhaft. Bitte auf dem Server einmal <b>update.sh</b> ausführen.</p>'
        : '';
  modal(
    '🔄 Spielstand abgleichen',
    cfg
      ? '<p class="small">Der Abgleich ist eingeschaltet. Dein Spielstand wird nach dem Spielen automatisch auf deinen Server geladen und beim Start auf anderen Geräten geholt.</p>' +
          '<div class="dip26"><b>Dein Abgleich-Code</b><span class="sync292-code" style="font-family:monospace;font-size:1.15em;letter-spacing:1px;user-select:all">' +
          esc(syncShow292(cfg.key)) +
          '</span><span class="small">Gib diesen Code auf deinem anderen Gerät ein: Einstellungen → 🔄 Abgleich → „Code eingeben“. Halte ihn geheim – wer ihn kennt, kann deinen Spielstand laden.</span></div>' +
          '<p class="small">' +
          esc(st.msg || (cfg.at ? 'Zuletzt abgeglichen ' + syncTime292(cfg.at) : 'Noch nicht abgeglichen')) +
          (cfg.rev ? ' · Stand ' + cfg.rev : '') +
          '</p>' +
          warn +
          '<div class="button-row">' +
          btn('Jetzt abgleichen', 'syncNowUI292()', 'primary') +
          btn('Code kopieren', 'syncCopy292()', 'secondary') +
          '</div><div class="button-row">' +
          btn('Abgleich ausschalten', 'syncOff292()', 'secondary') +
          btn('Daten auf dem Server löschen', 'syncWipe292()', 'danger') +
          '</div>'
      : '<p class="small">Spiele dasselbe Leben auf Handy und PC weiter. Dein Spielstand liegt dafür zusätzlich auf deinem eigenen Server – geschützt durch einen geheimen Code.</p>' +
          warn +
          '<div class="button-row">' +
          btn('Abgleich einschalten (neuer Code)', 'syncStart292()', 'primary') +
          '</div>' +
          '<div class="field"><label for="sync292in">Code vom anderen Gerät</label><input id="sync292in" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="30" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX"></div>' +
          '<div class="button-row">' +
          btn('Code eingeben', 'syncJoin292()', 'secondary') +
          btn('Schließen', 'closeModal()', 'secondary') +
          '</div>',
  );
  if (st.server === undefined) syncStatus292().then(() => syncRefresh292());
}
function syncRefresh292() {
  if (typeof $ === 'function' && $('#dialogs')?.innerHTML?.includes('Spielstand abgleichen')) syncModal292();
}
async function syncNowUI292() {
  const r = await syncNow292({ loud: true });
  if (r === 'same') toast('Alles aktuell.');
  if (r === 'pushed') toast('Spielstand hochgeladen.');
  if (r !== 'conflict' && r !== 'pulled') syncRefresh292();
}
async function syncStart292() {
  const cfg = { key: syncNewKey292(), rev: 0, hash: null, device: syncDevice292() };
  syncSetCfg292(cfg);
  try {
    if (typeof save === 'function') saveSync292();
    const r = await syncPush292(cfg);
    if (r.conflict) throw new Error('Code bereits vergeben – bitte erneut versuchen.');
    toast('Abgleich eingeschaltet.');
  } catch (e) {
    syncSetCfg292(null);
    toast('Abgleich konnte nicht eingeschaltet werden: ' + (e.message || e));
  }
  syncModal292();
}
async function syncJoin292(value) {
  const key = syncNorm292(value ?? (typeof $ === 'function' ? $('#sync292in')?.value : ''));
  if (!syncKeyOk292(key)) return toast('Der Code hat 20 Zeichen, z. B. ABCD-EFGH-JKLM-NPQR-STUV.');
  let m;
  try {
    m = await syncFetch292('', { method: 'GET' }, key);
  } catch (e) {
    return toast('Server nicht erreichbar.');
  }
  if (m.status === 404) return toast('Zu diesem Code liegt kein Spielstand auf dem Server.');
  if (m.status !== 200) return toast(m.body.error || 'Fehler ' + m.status);
  syncSetCfg292({ key, rev: 0, hash: null, device: syncDevice292() });
  modal(
    '🔄 Spielstand vom Server laden?',
    '<div class="dip26"><b>☁️ Auf dem Server' +
      (m.body.device ? ' (von ' + esc(m.body.device) + ')' : '') +
      '</b><span class="small">' +
      esc(syncSumText292(m.body.summary)) +
      '</span></div>' +
      '<div class="dip26"><b>📱 Auf diesem Gerät</b><span class="small">' +
      esc(syncSumText292(syncSummary292())) +
      '</span></div>' +
      '<p class="small">Meist willst du den Stand vom Server laden. Der Stand auf diesem Gerät bleibt als Sicherung erhalten.</p><div class="button-row">' +
      btn('Server-Stand laden', 'syncResolve292("pull")', 'primary') +
      btn('Diesen Stand hochladen', 'syncResolve292("push")', 'secondary') +
      '</div>',
  );
}
function syncCopy292() {
  const cfg = syncCfg292();
  if (!cfg) return;
  const text = syncShow292(cfg.key);
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText)
    navigator.clipboard.writeText(text).then(
      () => toast('Code kopiert.'),
      () => toast(text),
    );
  else toast(text);
}
function syncOff292() {
  syncSetCfg292(null);
  syncState292 = { msg: '', ok: true, persistent: syncState292.persistent, server: syncState292.server };
  toast('Abgleich auf diesem Gerät ausgeschaltet. Der Stand auf dem Server bleibt erhalten.');
  syncModal292();
}
async function syncWipe292(sure) {
  const cfg = syncCfg292();
  if (!cfg) return;
  if (!sure)
    return modal(
      'Daten auf dem Server löschen?',
      '<p class="small">Der Spielstand zu diesem Code wird vom Server gelöscht und der Abgleich auf diesem Gerät ausgeschaltet. Die Spielstände auf deinen Geräten bleiben.</p><div class="button-row">' +
        btn('Löschen', 'syncWipe292(true)', 'danger') +
        btn('Abbrechen', 'syncModal292()', 'secondary') +
        '</div>',
    );
  try {
    await syncFetch292('', { method: 'DELETE' }, cfg.key);
  } catch (e) {
    return toast('Server nicht erreichbar.');
  }
  syncSetCfg292(null);
  toast('Daten auf dem Server gelöscht.');
  syncModal292();
}
// Knopf in den Einstellungen
const settingsModalSync292 = settingsModal;
settingsModal = function (...args) {
  const r = settingsModalSync292(...args);
  if (typeof $ !== 'function') return r;
  const d = $('#dialogs');
  if (!d?.innerHTML?.includes('importLifeChooser()')) return r;
  const cfg = syncCfg292();
  d.innerHTML = d.innerHTML.replace(
    /(onclick="importLifeChooser\(\)"[^>]*>[^<]*<\/button>)/,
    '$1' + btn(cfg ? '🔄 Abgleich (an)' : '🔄 Abgleich Handy ↔ PC', 'syncModal292()', 'secondary'),
  );
  return r;
};
// Beim Start, beim Zurückkehren in die App und wenn das Netz wieder da ist
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('online', () => syncNow292({ silent: false }));
  if (typeof document !== 'undefined' && document.addEventListener)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') syncNow292();
      else if (syncTimer292) {
        clearTimeout(syncTimer292);
        syncTimer292 = null;
        syncNow292({ silent: true });
      }
    });
  if (syncCfg292()) setTimeout(() => syncNow292(), 1500);
}
