/* Version 34.4 – Speichersystem „Meine Leben“
 *
 * Statt drei fester Plätze: beliebig viele benannte Spielstände (bis zu MAX_LIVES34).
 *  - „Aktuelles Leben speichern“ mit eigenem Namen, jederzeit wieder laden
 *  - umbenennen, als Datei herunterladen, löschen
 *  - automatische Sicherung am Lebensende (die letzten 5) und vor jedem Laden
 *  - die drei alten Speicherplätze werden einmalig übernommen
 *  - Spielstände werden gepackt (LZW), damit viele Leben in den Browserspeicher passen
 *  - alles liegt in einem Speicherfeld und wird mit dem Server-Abgleich (js/67-abgleich.js) übertragen
 */
const LIVES_KEY34 = 'lebensmanager-leben34';
const MAX_LIVES34 = 40;
const MAX_AUTO34 = 5;

// ---------- Packen (LZW über UTF-8, in Blöcken, nur gültige UTF-16-Zeichen) ----------
const PACK_BLOCK34 = 50000;
function packBlock34(bytes) {
  const dict = new Map();
  for (let i = 0; i < 256; i++) dict.set(String.fromCharCode(i), i);
  let next = 256,
    w = '',
    out = '';
  for (let i = 0; i < bytes.length; i++) {
    const c = bytes[i],
      wc = w + c;
    if (dict.has(wc)) w = wc;
    else {
      out += String.fromCharCode(dict.get(w) + 32);
      dict.set(wc, next++);
      w = c;
    }
  }
  if (w) out += String.fromCharCode(dict.get(w) + 32);
  return out;
}
function unpackBlock34(str) {
  const dict = [];
  for (let i = 0; i < 256; i++) dict[i] = String.fromCharCode(i);
  let w = String.fromCharCode(str.charCodeAt(0) - 32),
    out = w;
  for (let i = 1; i < str.length; i++) {
    const k = str.charCodeAt(i) - 32;
    const entry = k < dict.length ? dict[k] : k === dict.length ? w + w[0] : null;
    if (entry == null) throw new Error('beschädigt');
    out += entry;
    dict.push(w + entry[0]);
    w = entry;
  }
  return out;
}
function pack34(text) {
  const bytes = unescape(encodeURIComponent(text));
  const parts = [];
  for (let i = 0; i < bytes.length; i += PACK_BLOCK34)
    parts.push(packBlock34(bytes.slice(i, i + PACK_BLOCK34)));
  return 'L34:' + parts.join('\x1f');
}
function unpack34(str) {
  if (typeof str !== 'string') return null;
  if (!str.startsWith('L34:')) return str; // ungepackt
  const bytes = str
    .slice(4)
    .split('\x1f')
    .map((b) => (b ? unpackBlock34(b) : ''))
    .join('');
  return decodeURIComponent(escape(bytes));
}

// ---------- Bibliothek ----------
function readLives34() {
  try {
    const v = JSON.parse(localStorage.getItem(LIVES_KEY34));
    if (v && Array.isArray(v.list) && v.data && typeof v.data === 'object') return v;
  } catch (e) {}
  return { list: [], data: {} };
}
function writeLives34(lib) {
  localStorage.setItem(LIVES_KEY34, JSON.stringify(lib));
}
function livesList34() {
  return readLives34().list;
}
function lifeMeta34(l, kind, label) {
  let year = '',
    mode = 'Normal',
    title = '';
  try {
    year = typeof eraYear === 'function' ? eraYear(l) : '';
  } catch (e) {}
  if (typeof isAdv27 === 'function' && isAdv27(l)) mode = 'Abenteuer';
  else if (typeof isHist26 === 'function' && isHist26(l)) mode = 'Historisch';
  else if (l.royal) mode = 'Königshaus';
  try {
    const sv = s;
    s = l;
    title = status(l);
    s = sv;
  } catch (e) {}
  return {
    id: 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    label: String(label || '').slice(0, 60),
    name: l.name,
    age: l.age,
    alive: l.alive !== false,
    year,
    mode,
    title: String(title || '').slice(0, 80),
    gen: l.generation || 1,
    app: l.appearance || null,
    rank: l.royal?.rank || null,
    kind,
    t: Date.now(),
  };
}
function validLife34(b) {
  return !!(
    b &&
    b.version === 3 &&
    typeof COUNTRIES !== 'undefined' &&
    COUNTRIES[b.country] &&
    Array.isArray(b.family)
  );
}
// Speichert ein Leben in der Bibliothek. kind: 'hand' | 'ende' | 'vorher' | 'alt'
function storeLife34(l, kind = 'hand', label = '') {
  if (!l) return null;
  const lib = readLives34();
  const meta = lifeMeta34(l, kind, label);
  let packed;
  try {
    packed = pack34(JSON.stringify(l));
  } catch (e) {
    return null;
  }
  meta.size = packed.length;
  lib.list.unshift(meta);
  lib.data[meta.id] = packed;
  // Automatische Sicherungen begrenzen, dann die Gesamtzahl
  const trim = (pred, max) => {
    const own = lib.list.filter(pred);
    own.slice(max).forEach((m) => {
      lib.list = lib.list.filter((x) => x.id !== m.id);
      delete lib.data[m.id];
    });
  };
  trim((m) => m.kind === 'ende', MAX_AUTO34);
  trim((m) => m.kind === 'vorher', 1);
  if (lib.list.length > MAX_LIVES34) trim(() => true, MAX_LIVES34);
  // Ist der Speicher voll, fallen die ältesten automatischen Sicherungen weg
  for (;;) {
    try {
      writeLives34(lib);
      return meta;
    } catch (e) {
      const auto = [...lib.list].reverse().find((m) => m.kind !== 'hand' && m.id !== meta.id);
      if (!auto) {
        lib.list = lib.list.filter((x) => x.id !== meta.id);
        delete lib.data[meta.id];
        return null;
      }
      lib.list = lib.list.filter((x) => x.id !== auto.id);
      delete lib.data[auto.id];
    }
  }
}
function lifeData34(id) {
  const lib = readLives34();
  try {
    const b = JSON.parse(unpack34(lib.data[id]));
    return validLife34(b) ? b : null;
  } catch (e) {
    return null;
  }
}
function usedKB34() {
  try {
    return Math.round(((localStorage.getItem(LIVES_KEY34) || '').length * 2) / 1024);
  } catch (e) {
    return 0;
  }
}

// Die drei alten Speicherplätze einmalig übernehmen
function migrateSlots34() {
  try {
    if (localStorage.getItem(LIVES_KEY34 + '-alt') === '1') return;
    const old = typeof readSlots === 'function' ? readSlots() : [];
    old.forEach((b, i) => {
      if (validLife34(b)) storeLife34(b, 'alt', 'Alter Spielstand ' + (i + 1));
    });
    localStorage.setItem(LIVES_KEY34 + '-alt', '1');
  } catch (e) {}
}

// ---------- Aktionen ----------
function saveCurrent34(label) {
  if (!s) return;
  const name = String(label ?? $('#lifeLabel34')?.value ?? '').trim();
  const m = storeLife34(s, 'hand', name);
  if (!m) {
    toast(
      'Speichern fehlgeschlagen – der Speicher ist voll. Lösche alte Spielstände oder lade sie als Datei herunter.',
    );
    return;
  }
  if (typeof sound34 === 'function') sound34('coin');
  toast('Leben gespeichert' + (name ? ': ' + name : '') + '.');
  livesModal34();
}
function loadLife34(id) {
  const b = lifeData34(id);
  if (!b) {
    toast('Dieser Spielstand konnte nicht geladen werden.');
    return;
  }
  try {
    if (s) {
      storeLife34(s, 'vorher', 'Vor dem Laden');
      localStorage.setItem(BACKUP_KEY, JSON.stringify(s));
    }
  } catch (e) {}
  ensureLife(b);
  s = b;
  view = 'home';
  tab = '';
  shellMounted = false;
  journalLimit = 45;
  journalFilter = 'all';
  forceClose();
  if (typeof save === 'function') save();
  finish('Leben geladen: ' + b.name + ', ' + b.age + ' Jahre.');
}
function confirmLoad34(id) {
  const m = livesList34().find((x) => x.id === id);
  if (!m) return;
  modal(
    'Leben laden?',
    '<p><b>' +
      esc(m.label || m.name) +
      '</b> · ' +
      esc(m.name) +
      ', ' +
      m.age +
      ' Jahre' +
      (m.year ? ' · ' + m.year : '') +
      '</p><p class="small">' +
      (s
        ? 'Dein aktuelles Leben wird vorher automatisch als „Vor dem Laden“ gesichert – du kannst jederzeit zurück.'
        : '') +
      '</p><div class="button-row">' +
      btn('Laden', "loadLife34('" + id + "')", 'primary') +
      btn('Abbrechen', 'livesModal34()', 'secondary') +
      '</div>',
  );
}
function renameLife34(id) {
  const m = livesList34().find((x) => x.id === id);
  if (!m) return;
  modal(
    'Spielstand umbenennen',
    '<div class="field"><label for="lifeRename34">Name</label><input id="lifeRename34" maxlength="60" value="' +
      esc(m.label || '') +
      '" placeholder="' +
      esc(m.name + ', ' + m.age + ' Jahre') +
      '"></div><div class="button-row">' +
      btn('Speichern', "renameLifeApply34('" + id + "')", 'primary') +
      btn('Abbrechen', 'livesModal34()', 'secondary') +
      '</div>',
  );
}
function renameLifeApply34(id, label) {
  const lib = readLives34(),
    m = lib.list.find((x) => x.id === id);
  if (!m) return;
  m.label = String(label ?? $('#lifeRename34')?.value ?? '')
    .trim()
    .slice(0, 60);
  if (m.kind !== 'hand') m.kind = 'hand'; // umbenannte Sicherungen werden behalten
  try {
    writeLives34(lib);
  } catch (e) {}
  livesModal34();
}
function deleteLife34(id) {
  const m = livesList34().find((x) => x.id === id);
  if (!m) return;
  modal(
    'Spielstand löschen?',
    '<p><b>' +
      esc(m.label || m.name) +
      '</b> wird endgültig gelöscht.</p><div class="button-row">' +
      btn('Löschen', "deleteLifeApply34('" + id + "')", 'danger') +
      btn('Abbrechen', 'livesModal34()', 'secondary') +
      '</div>',
  );
}
function deleteLifeApply34(id) {
  const lib = readLives34();
  lib.list = lib.list.filter((x) => x.id !== id);
  delete lib.data[id];
  try {
    writeLives34(lib);
  } catch (e) {}
  toast('Spielstand gelöscht.');
  livesModal34();
}
function downloadSaved34(id) {
  const b = lifeData34(id),
    m = livesList34().find((x) => x.id === id);
  if (!b) return;
  try {
    const file = new Blob([JSON.stringify(b, null, 2)], { type: 'application/json' }),
      url = URL.createObjectURL(file),
      a = document.createElement('a');
    a.href = url;
    a.download =
      'Lebensmanager-' +
      String(m?.label || b.name)
        .replace(/[^\wäöüÄÖÜß -]/g, '')
        .trim()
        .replace(/\s+/g, '-') +
      '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Spielstand als Datei heruntergeladen.');
  } catch (e) {
    toast('Der Export ist auf diesem Gerät nicht verfügbar.');
  }
}
function lifeMenu34(id) {
  const m = livesList34().find((x) => x.id === id);
  if (!m) return;
  modal(
    esc(m.label || m.name),
    '<div class="button-row lives34-menu">' +
      btn('Laden', "confirmLoad34('" + id + "')", 'primary') +
      btn('Umbenennen', "renameLife34('" + id + "')", 'secondary') +
      btn('Als Datei herunterladen', "downloadSaved34('" + id + "')", 'secondary') +
      btn('Löschen', "deleteLife34('" + id + "')", 'danger') +
      btn('Zurück', 'livesModal34()', 'secondary') +
      '</div>',
  );
}

// ---------- Ansicht ----------
const KIND34 = { hand: '', ende: 'Lebensende', vorher: 'Vor dem Laden', alt: 'Alter Spielstand' };
function when34(t) {
  try {
    const d = new Date(t);
    return (
      d.toLocaleDateString('de-DE') +
      ' ' +
      d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
    );
  } catch (e) {
    return '';
  }
}
// Porträts aus dem jeweiligen Spielstand (Epoche, Stand, Geschlecht) – zwischengespeichert
const lifePics34 = new Map();
function lifePic34(m) {
  if (lifePics34.has(m.id)) return lifePics34.get(m.id);
  let pic = '';
  const keep = s;
  try {
    const b = lifeData34(m.id);
    if (b && typeof portrait === 'function') {
      s = b;
      pic = portrait(b.appearance, b.age, b.royal?.rank);
    }
  } catch (e) {
    pic = '';
  } finally {
    s = keep;
  }
  lifePics34.set(m.id, pic);
  return pic;
}
function lifeCard34(m) {
  const pic = lifePic34(m);
  return (
    '<div class="lives34-card' +
    (m.alive ? '' : ' dead') +
    '"><div class="lives34-pic">' +
    pic +
    '</div><div class="lives34-copy"><b>' +
    esc(m.label || m.name) +
    '</b><small>' +
    esc(m.label ? m.name + ' · ' : '') +
    m.age +
    ' Jahre' +
    (m.alive ? '' : ' · †') +
    (m.year ? ' · ' + m.year : '') +
    ' · ' +
    esc(m.mode) +
    (m.gen > 1 ? ' · ' + m.gen + '. Generation' : '') +
    '</small><small>' +
    esc(m.title) +
    '</small><small class="lives34-when">' +
    (KIND34[m.kind] ? '<span class="lives34-tag">' + KIND34[m.kind] + '</span> ' : '') +
    when34(m.t) +
    '</small></div><div class="lives34-actions">' +
    btn('Laden', "confirmLoad34('" + m.id + "')", 'primary') +
    '<button type="button" class="ghost lives34-more" onclick="lifeMenu34(\'' +
    m.id +
    '\')" aria-label="Weitere Aktionen">⋯</button></div></div>'
  );
}
function livesModal34() {
  migrateSlots34();
  const list = livesList34();
  const hand = list.filter((m) => m.kind === 'hand' || m.kind === 'alt'),
    auto = list.filter((m) => m.kind === 'ende' || m.kind === 'vorher');
  modal(
    '💾 Meine Leben',
    (s
      ? '<section class="detail-card lives34-save"><h3>Aktuelles Leben speichern</h3><p class="small">' +
        esc(s.name) +
        ', ' +
        s.age +
        ' Jahre. Dein aktives Leben speichert sich weiter automatisch – hier legst du zusätzlich Spielstände an, zu denen du jederzeit zurückkehren kannst.</p><div class="field"><label for="lifeLabel34">Name (freiwillig)</label><input id="lifeLabel34" maxlength="60" placeholder="z. B. Vor der Kaiserwahl"></div>' +
        btn('Speichern', 'saveCurrent34()', 'primary') +
        '</section>'
      : '') +
      '<h3 class="lives34-h">Gespeicherte Leben (' +
      hand.length +
      ')</h3>' +
      (hand.length ? hand.map(lifeCard34).join('') : '<p class="small">Noch keine gespeicherten Leben.</p>') +
      (auto.length
        ? '<h3 class="lives34-h">Automatische Sicherungen</h3><p class="small">Am Ende jedes Lebens und vor jedem Laden sichert das Spiel automatisch (die letzten ' +
          MAX_AUTO34 +
          ').</p>' +
          auto.map(lifeCard34).join('')
        : '') +
      '<p class="small lives34-usage">Belegt: ' +
      usedKB34() +
      ' KB · Spielstände werden gepackt gespeichert. Mit dem Abgleich (Einstellungen) kommen sie auch auf deine anderen Geräte.</p>' +
      '<div class="button-row">' +
      btn('Datei importieren', 'importLifeChooser()', 'secondary') +
      btn('Schließen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
// Die alten drei Plätze führen jetzt in „Meine Leben“
slotModal = livesModal34;

// Automatische Sicherung am Lebensende
const renderLives34 = render;
render = function (...args) {
  if (s && s.alive === false && !s.endSaved34 && validLife34(s)) {
    s.endSaved34 = 1;
    storeLife34(s, 'ende', s.name + ' – Lebensende');
  }
  return renderLives34(...args);
};

// Kopfzeile: Knopf „Meine Leben“
if (typeof ICONS34 !== 'undefined')
  ICONS34.save =
    '<path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>';
if (typeof EMOJI_ICON34 !== 'undefined') EMOJI_ICON34['💾'] = 'save';
const headerPanelLives34 = headerPanel;
headerPanel = function (...args) {
  const h = headerPanelLives34(...args);
  if (typeof h !== 'string' || h.includes('livesModal34')) return h;
  const icon =
    typeof sym34 === 'function' && sym34() && typeof iconSVG34 === 'function'
      ? iconSVG34('save', 'sym34 sym34-head')
      : '💾';
  return h.replace(
    '<button class="ghost settings-trigger"',
    '<button class="ghost lives34-btn" onclick="livesModal34()" aria-label="Meine Leben" title="Meine Leben">' +
      icon +
      '</button><button class="ghost settings-trigger"',
  );
};

// Einstellungen: Knopf heißt jetzt „Meine Leben“
const settingsModalLives34 = settingsModal;
settingsModal = function (...args) {
  const r = settingsModalLives34(...args);
  if (typeof $ !== 'function') return r;
  const d = $('#dialogs');
  if (d?.innerHTML?.includes('Spielstände wechseln'))
    d.innerHTML = d.innerHTML.replace('Spielstände wechseln', '💾 Meine Leben');
  return r;
};

// Startbildschirm: gespeicherte Leben weiterspielen
const setupLives34 = setup;
setup = function (...args) {
  const r = setupLives34(...args);
  try {
    migrateSlots34();
    const n = livesList34().length;
    const form = typeof document !== 'undefined' ? document.querySelector?.('.setup-form') : null;
    if (n && form?.insertAdjacentHTML && !String(form.innerHTML || '').includes('lives34-start'))
      form.insertAdjacentHTML(
        'afterbegin',
        '<div class="lives34-start"><span>💾 ' +
          n +
          (n === 1 ? ' gespeichertes Leben' : ' gespeicherte Leben') +
          '</span>' +
          btn('Weiterspielen', 'livesModal34()', 'secondary') +
          '</div>',
      );
  } catch (e) {}
  return r;
};
