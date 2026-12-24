/* Release 7: stable screen regions, durable settings, journal pagination and consistency checks. */
const PREFS_KEY = 'lebenswege-settings-v1',
  BACKUP_KEY = 'lebenswege-backup-v1';
const DEFAULT_PREFS = {
  theme: colorMode || 'dark',
  text: 'normal',
  motion: 'normal',
  density: 'normal',
  events: 'many',
  confirmAge: false,
  interface: 'simple',
};
let preferences = { ...DEFAULT_PREFS },
  lastSaved = null,
  lastSaveError = false,
  shellMounted = false,
  renderedRegions = {},
  journalLimit = 45,
  journalFilter = 'all',
  journalPosition = null,
  ageBusy = false,
  ageLastClick = 0;
try {
  const p = JSON.parse(localStorage.getItem(PREFS_KEY));
  if (p && typeof p === 'object') preferences = { ...DEFAULT_PREFS, ...p };
  lastSaved = localStorage.getItem(STORE);
} catch (e) {}
function setScreenPrefs() {
  setTheme(preferences.theme === 'light' ? 'light' : 'dark');
  const d = document.documentElement.dataset;
  d.textSize = preferences.text === 'large' ? 'large' : 'normal';
  d.motion = preferences.motion === 'reduced' ? 'reduced' : 'normal';
  d.density = preferences.density === 'compact' ? 'compact' : 'normal';
  d.interface = preferences.interface === 'detailed' ? 'detailed' : 'simple';
}
setScreenPrefs();
function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(preferences));
  } catch (e) {
    toast('Einstellungen konnten nicht gespeichert werden.');
  }
}
function save() {
  if (!s) return false;
  try {
    const data = JSON.stringify(s);
    if (data !== lastSaved || lastSaveError) {
      localStorage.setItem(STORE, data);
      lastSaved = data;
    }
    lastSaveError = false;
    return true;
  } catch (e) {
    lastSaveError = true;
    return false;
  }
}
const previousEnsurePolish = ensureLife;
ensureLife = function (l) {
  if (!l) return;
  previousEnsurePolish(l);
  for (const p of l.family) {
    if (p.age < 18) {
      p.income = 0;
      p.job = p.age < 6 ? 'Kind' : 'Schüler/in';
    }
    if (!Number.isFinite(p.relation)) p.relation = 50;
  }
  // Validate state transitions and preserve older saves.
  if (l.study && !studyInfo(l)) {
    l.study = null;
    addLog(l, 'Ein ungültiger alter Studieneintrag wurde entfernt.', 'Bildung');
  }
  if (l.job && !jobInfo(l)) {
    l.job = null;
    addLog(l, 'Ein ungültiger alter Berufseintrag wurde entfernt.', 'Beruf');
  }
  if (!l.alive) {
    l.event = null;
    l.eventQueue = [];
  }
  if (l.pregnancy?.state === 'decision' && !l.family.some((p) => p.id === l.pregnancy.partner && p.alive))
    l.pregnancy = null;
};
function actualSaveIndicator() {
  return (
    '<span class="save ' +
    (lastSaveError ? 'save-error' : '') +
    '" title="' +
    (lastSaveError ? 'Lokaler Speicher ist voll oder gesperrt' : 'Auf diesem Gerät gespeichert') +
    '">' +
    (lastSaveError ? '⚠ Nicht gespeichert' : '● Gespeichert') +
    '</span>'
  );
}
function updateRegion(name, html) {
  const el = $('#' + name);
  if (!el) return;
  if (renderedRegions[name] !== html) {
    el.innerHTML = html;
    renderedRegions[name] = html;
  }
}
const setupBeforePolish = setup;
setup = function () {
  shellMounted = false;
  renderedRegions = {};
  setupBeforePolish();
  const h = document.querySelector('.setup-hero .logo');
  if (h?.insertAdjacentHTML)
    h.insertAdjacentHTML(
      'beforeend',
      '<button class="theme-switch" type="button" onclick="settingsModal()" aria-label="Einstellungen">⚙️</button><button class="theme-switch install-shortcut" type="button" onclick="installLifeApp()" aria-label="App installieren" title="App installieren">📲</button>',
    );
};
const oldResetPolish = resetGame;
resetGame = function () {
  if (s) {
    try {
      localStorage.setItem(BACKUP_KEY, JSON.stringify(s));
    } catch (e) {
      toast('Sicherung konnte nicht erstellt werden. Neustart abgebrochen.');
      return;
    }
  }
  lastSaved = null;
  shellMounted = false;
  renderedRegions = {};
  journalLimit = 45;
  journalFilter = 'all';
  oldResetPolish();
};
function mobileNavHTML() {
  const work =
    s.age < 6
      ? ['career', '👶', 'Kindheit']
      : s.age < 18
        ? ['school', '🏫', 'Schule']
        : ['career', s.company ? '🏢' : '💼', 'Karriere'];
  const entries = [
    ['home', '🏠', 'Leben'],
    work,
    ['money', '💰', 'Vermögen'],
    ['family', '❤️', 'Beziehungen'],
    ['activity', '🎯', 'Aktivitäten'],
    ['politics', '🏛️', 'Politik'],
  ];
  return entries
    .map(
      ([k, ico, title]) =>
        '<button class="' +
        (view === k || (view === 'career' && k === 'school') ? 'active' : '') +
        '" onclick="go(\'' +
        k +
        '\')" aria-label="' +
        title +
        '"><span class="ico" aria-hidden="true">' +
        ico +
        '</span>' +
        title +
        '</button>',
    )
    .join('');
}
function profilePanel() {
  const c = ctry(s),
    degree = status(s);
  return (
    '<div class="profile profile-v7"><button class="avatar avatar-button" onclick="appearanceModal()" title="Aussehen bearbeiten" aria-label="Aussehen bearbeiten">' +
    portrait(s.appearance, s.age, s.royal?.rank) +
    '</button><div class="profile-info"><h2>' +
    esc(s.name) +
    '</h2><p class="profile-country">' +
    c.flag +
    ' ' +
    esc(s.city) +
    ' · ' +
    esc(c.name) +
    '</p><p class="profile-status">' +
    esc(degree) +
    '</p></div><div class="profile-balance"><div class="small">Kontostand</div><button class="balance-button" onclick="financialReport()" title="Finanzbericht öffnen">' +
    fmt(s.cash) +
    '</button><div class="profile-age">' +
    s.age +
    ' Jahre · ' +
    birthYear(s) +
    '</div></div><div class="desktop-age">' +
    ageButton() +
    '</div></div>'
  );
}
function quickStats() {
  const values = [
    ['☺', 'Glück', s.happy],
    ['♥', 'Gesundheit', s.health],
    ['✦', 'Bildung', s.edu],
    ['◉', 'Aussehen', s.looks],
  ];
  return (
    '<div class="mobile-stats stats-v7">' +
    values
      .map(
        ([ico, lab, v]) =>
          '<div class="mobile-stat"><span class="stat-label"><span aria-hidden="true">' +
          ico +
          '</span> ' +
          lab +
          '</span><strong>' +
          v +
          '%</strong><div class="progress color-meter ' +
          gradeColor(v) +
          '"><i style="width:' +
          v +
          '%"></i></div></div>',
      )
      .join('') +
    '</div>'
  );
}
function headerPanel() {
  const title = NAV.find((x) => x[0] === view)?.[2] || 'Übersicht';
  return (
    '<div class="topbar"><div class="desktop-title"><div class="eyebrow">Dein Leben</div><strong>' +
    esc(title) +
    '</strong></div><div class="mobile-brand">' +
    logo() +
    '</div><div class="right">' +
    actualSaveIndicator() +
    (typeof achievementButton === 'function' ? achievementButton() : '') + // aus js/34-erfolge.js
    '<button class="ghost settings-trigger" onclick="settingsModal()" aria-label="Einstellungen" title="Einstellungen">⚙</button><button class="ghost" onclick="help()" aria-label="Spielhilfe">ⓘ</button></div></div>' +
    profilePanel()
  );
}
function render() {
  if (!s) {
    shellMounted = false;
    setup();
    return;
  }
  ensureLife(s);
  const app = $('#app');
  if (!app) return;
  if (!shellMounted) {
    app.innerHTML =
      '<div class="shell shell-v7"><aside class="sidebar">' +
      logo() +
      '<div><div class="nav-label">Dein Leben</div><nav id="deskNavigation" class="nav"></nav></div><div class="sidebar-footer"><div class="small">Spielstand auf diesem Gerät</div><button class="ghost" onclick="settingsModal()">⚙ Einstellungen</button><button class="ghost" onclick="help()">ⓘ Spielhilfe</button><button class="ghost" onclick="newGameModal()">＋ Neues Leben</button></div></aside><main class="main"><div id="gameHeader"></div><div id="gameStats"></div><div class="layout"><div id="gameContent" class="left"></div><div id="gameAside"></div></div></main></div><div class="mobile-age" id="mobileAgeSlot"></div><nav class="mobile-nav nav-v7" id="mobileNavSlot"></nav>';
    shellMounted = true;
    renderedRegions = {};
  }
  const oldJournal = $('#journalScroll');
  const oldY = oldJournal?.scrollTop || 0,
    wasAtBottom = !oldJournal || (oldJournal.scrollHeight || 0) - (oldJournal.clientHeight || 0) - oldY < 45,
    oldHeight = oldJournal?.scrollHeight || 0;
  const newContent = s.alive ? renderView() : deathView();
  const changed = renderedRegions.gameContent !== newContent;
  updateRegion('gameContent', newContent);
  updateRegion('gameAside', rightbar());
  updateRegion('gameStats', quickStats());
  updateRegion('deskNavigation', navHTML());
  updateRegion('mobileAgeSlot', ageButton());
  updateRegion('mobileNavSlot', mobileNavHTML());
  save();
  updateRegion('gameHeader', headerPanel());
  const j = $('#journalScroll');
  if (j && changed) {
    if (journalPosition === 'older') {
      j.scrollTop = Math.max(0, (j.scrollHeight || 0) - oldHeight + oldY);
    } else j.scrollTop = wasAtBottom ? j.scrollHeight || 0 : oldY;
    journalPosition = null;
  }
  if (s.event && s.alive) {
    const dialog = $('#dialogs');
    if (!dialog?.innerHTML || !dialogLocked) eventModal();
  }
}
function finish(msg) {
  render();
  if (msg) toast(msg);
  else if (lastSaveError) toast('Achtung: Dein Spielstand konnte nicht gespeichert werden.');
}
function go(v, t = '', scroll = true) {
  if (!['home', 'school', 'career', 'family', 'money', 'politics', 'activity'].includes(v)) return;
  if (s?.event && dialogLocked) return;
  const old = view,
    oldtab = tab;
  view = v;
  tab = t;
  render();
  if (scroll && (old !== v || oldtab !== t)) window.scrollTo({ top: 0, behavior: 'instant' });
}
const oldSelectGenderPolish = selectGender;
selectGender = function (k, b) {
  const previous = setupGender;
  oldSelectGenderPolish(k, b);
  if (setupAppearance && setupAppearance.styles === (previous === 'w' ? 'long' : 'swept'))
    setupAppearance.styles = k === 'w' ? 'long' : 'swept';
  const el = document.querySelector('.appearance-launch .mini-portrait');
  if (el) el.innerHTML = portrait(setupAppearance, 18, setupCrownRankV14());
};
function ageButton() {
  return (
    '<button class="age-button age-v7" onclick="nextYear()" ' +
    disabled(!s.alive || !!s.event || ageBusy) +
    ' aria-label="Ein Jahr älter werden"><span class="age-plus">+</span><span><b>Ein Jahr älter</b><small>' +
    s.age +
    ' → ' +
    (s.age + 1) +
    ' Jahre</small></span></button>'
  );
}
function nextYear() {
  if (!s?.alive || ageBusy) return;
  if (s.event) {
    eventModal();
    return;
  }
  if (s.pregnancy?.state === 'decision' && s.age >= 18) {
    pregnancyDecisionModal();
    return;
  }
  if (preferences.confirmAge) {
    modal(
      'Ein Jahr älter werden?',
      '<p>Du wirst ' +
        (s.age + 1) +
        ' Jahre alt. Einkommen, Kosten und neue Ereignisse werden berechnet.</p><div class="button-row">' +
        btn('Weiter', 'advanceYearNow()', 'primary') +
        btn('Abbrechen', 'closeModal()') +
        '</div>',
    );
    return;
  }
  advanceYearNow();
}
function advanceYearNow() {
  if (!s?.alive || s.event || ageBusy || Date.now() - ageLastClick < 400 || s.pregnancy?.state === 'decision')
    return;
  ageBusy = true;
  ageLastClick = Date.now();
  forceClose();
  const before = s.age;
  try {
    yearAdvance(s);
    if (preferences.events === 'few') {
      const all = [s.event, ...(s.eventQueue || [])].filter(Boolean),
        notices = all.filter((x) => x.kind === 'notice'),
        ordinary = all.filter((x) => x.kind !== 'notice').slice(0, 1);
      const combined = [...notices, ...ordinary];
      s.event = combined.shift() || null;
      s.eventQueue = combined;
    }
  } finally {
    ageBusy = false;
    render();
  }
  if (s.age !== before && !s.event) toast('Du bist jetzt ' + s.age + ' Jahre alt.');
}
const priorResolvePolish = resolveEvent;
resolveEvent = function (i) {
  if (!s?.event || !Number.isInteger(i) || i < 0 || i >= s.event.opts.length) return;
  priorResolvePolish(i);
};
function toggleTheme() {
  preferences.theme = preferences.theme === 'dark' ? 'light' : 'dark';
  setScreenPrefs();
  savePrefs();
  if (s) render();
}
function changePreference(k, v) {
  const allowed = {
    theme: ['dark', 'light'],
    text: ['normal', 'large'],
    motion: ['normal', 'reduced'],
    density: ['normal', 'compact'],
    interface: ['simple', 'detailed'],
    events: ['many', 'few'],
    confirmAge: [true, false],
  };
  if (!allowed[k]?.includes(v)) return;
  preferences[k] = v;
  setScreenPrefs();
  savePrefs();
  if (s) render();
  settingsModal();
}
function preferenceRow(title, key, options) {
  return (
    '<div class="settings-row"><div><b>' +
    title +
    '</b></div><div class="settings-options">' +
    options
      .map(
        ([value, label]) =>
          '<button class="' +
          (preferences[key] === value ? 'selected' : '') +
          '" onclick="changePreference(\'' +
          key +
          "'," +
          JSON.stringify(value).replace(/"/g, '&quot;') +
          ')" aria-pressed="' +
          (preferences[key] === value) +
          '">' +
          label +
          '</button>',
      )
      .join('') +
    '</div></div>'
  );
}
function settingsModal() {
  if (s?.event) {
    eventModal();
    return;
  }
  let backup = null;
  try {
    backup = JSON.parse(localStorage.getItem(BACKUP_KEY));
  } catch (e) {}
  modal(
    'Einstellungen',
    '<section class="settings-section"><h3>Darstellung</h3>' +
      preferenceRow('Menüansicht', 'interface', [
        ['simple', 'Einfach'],
        ['detailed', 'Ausführlich'],
      ]) +
      preferenceRow('Farbschema', 'theme', [
        ['dark', 'Dunkel'],
        ['light', 'Hell'],
      ]) +
      preferenceRow('Schriftgröße', 'text', [
        ['normal', 'Normal'],
        ['large', 'Groß'],
      ]) +
      preferenceRow('Animationen', 'motion', [
        ['normal', 'Normal'],
        ['reduced', 'Reduziert'],
      ]) +
      preferenceRow('Abstände', 'density', [
        ['normal', 'Normal'],
        ['compact', 'Kompakt'],
      ]) +
      '</section><section class="settings-section"><h3>Spielablauf</h3>' +
      preferenceRow('Entscheidungen pro Jahr', 'events', [
        ['many', 'Mehr'],
        ['few', 'Weniger'],
      ]) +
      preferenceRow('Alter bestätigen', 'confirmAge', [
        [false, 'Aus'],
        [true, 'An'],
      ]) +
      '</section><section class="settings-section"><h3>App installieren</h3><p class="small">Lebensmanager auf deinem Android-Startbildschirm öffnen.</p><div class="button-row">' +
      btn('Auf dem Gerät installieren', 'installLifeApp()', 'primary') +
      '</div></section><section class="settings-section"><h3>Spielstand</h3><div class="settings-storage"><b>' +
      (s ? esc(s.name) + ' · ' + s.age + ' Jahre' : 'Kein aktives Leben') +
      '</b><p class="small">' +
      (lastSaveError
        ? 'Speicherfehler: Bitte erstelle eine Sicherung.'
        : 'Spielstände werden auf diesem Gerät gespeichert.') +
      '</p></div><div class="button-row">' +
      btn('Sicherung erstellen', 'backupCurrentLife()', 'secondary', !s) +
      btn('Datei herunterladen', 'downloadLife()', 'secondary', !s) +
      btn('Datei importieren', 'importLifeChooser()', 'secondary') +
      (backup ? btn('Sicherung laden', 'restoreBackupModal()', 'secondary') : '') +
      btn('Spielstände wechseln', 'slotModal()', 'secondary') +
      btn('🏆 Erfolge', 'achievementsModal()', 'secondary') +
      btn('Schwierigkeit', 'difficultyModal()', 'secondary', !s) +
      btn('Neues Leben', 'newGameModal()', 'danger', !s) +
      '</div></section><div class="button-row">' +
      btn('Fertig', 'closeModal()', 'primary') +
      '</div><p class="small">Lebensmanager · Version 32.4</p>',
  );
}
function newGameModal() {
  modal(
    'Neues Leben beginnen?',
    '<p>Vor dem Neustart wird dein bisheriges Leben als lokale Sicherung gespeichert.</p><div class="button-row">' +
      btn('Abbrechen', 'closeModal()') +
      btn('Neues Leben', 'resetGame()', 'danger') +
      '</div>',
  );
}
const yearBeforePolish = yearAdvance;
yearAdvance = function (l, options) {
  const before = l.age;
  yearBeforePolish(l, options);
  if (l.age !== before && l.history.length) {
    const h = l.history[l.history.length - 1];
    if (h.age === l.age) {
      h.cash = l.cash;
      h.wealth = netWorth(l);
    }
  }
};
function backupCurrentLife() {
  if (!s) return;
  try {
    localStorage.setItem(BACKUP_KEY, JSON.stringify(s));
    toast('Sicherung gespeichert.');
    settingsModal();
  } catch (e) {
    toast('Sicherung fehlgeschlagen.');
  }
}
function restoreBackupModal() {
  let b = null;
  try {
    b = JSON.parse(localStorage.getItem(BACKUP_KEY));
  } catch (e) {}
  if (!b || b.version !== 3 || !Array.isArray(b.family) || !COUNTRIES[b.country]) {
    toast('Sicherung ist nicht verfügbar.');
    return;
  }
  modal(
    'Sicherung wiederherstellen?',
    '<p>' +
      esc(b.name) +
      ' · ' +
      b.age +
      ' Jahre</p><p>Dein aktives Leben wird durch die gespeicherte Sicherung ersetzt.</p><div class="button-row">' +
      btn('Wiederherstellen', 'restoreBackup()', 'primary') +
      btn('Abbrechen', 'settingsModal()') +
      '</div>',
  );
}
function restoreBackup() {
  try {
    const b = JSON.parse(localStorage.getItem(BACKUP_KEY));
    if (!b || b.version !== 3 || !Array.isArray(b.family) || !COUNTRIES[b.country] || !Array.isArray(b.log))
      return;
    ensureLife(b);
    s = b;
    view = 'home';
    tab = '';
    journalLimit = 45;
    journalFilter = 'all';
    shellMounted = false;
    forceClose();
    finish('Sicherung wiederhergestellt.');
  } catch (e) {
    toast('Die Sicherung konnte nicht geladen werden.');
  }
}
function downloadLife() {
  if (!s) return;
  try {
    const file = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' }),
      url = URL.createObjectURL(file),
      a = document.createElement('a');
    a.href = url;
    a.download = 'Lebensmanager-Spielstand.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Spielstand als Datei exportiert.');
  } catch (e) {
    toast('Der Export ist auf diesem Gerät nicht verfügbar.');
  }
}
// --- Spielstand aus einer Datei importieren (Gegenstück zu downloadLife) ---
const IMPORT_MAX_BYTES = 25 * 1024 * 1024;
let importPending = null;

// Prüft, ob die Daten ein Lebensmanager-Spielstand sind, und bringt sie mit ensureLife auf den
// aktuellen Stand. Gibt den fertigen Spielstand zurück oder null.
function importableLife(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  if (data.version !== 3 || !COUNTRIES[data.country]) return null;
  if (!Array.isArray(data.family) || !Array.isArray(data.log)) return null;
  if (typeof data.name !== 'string' || !Number.isFinite(data.age)) return null;
  try {
    ensureLife(data);
  } catch (e) {
    return null;
  }
  return data;
}
function importLifeChooser() {
  try {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.hidden = true;
    input.onchange = () => {
      const file = input.files && input.files[0];
      input.remove();
      if (!file) return;
      if (file.size > IMPORT_MAX_BYTES) {
        toast('Die Datei ist zu groß für einen Spielstand.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => importLifeText(String(reader.result || ''));
      reader.onerror = () => toast('Die Datei konnte nicht gelesen werden.');
      reader.readAsText(file);
    };
    document.body.appendChild(input);
    input.click();
  } catch (e) {
    toast('Der Import ist auf diesem Gerät nicht verfügbar.');
  }
}
function importLifeText(text) {
  let life = null;
  try {
    life = importableLife(JSON.parse(text));
  } catch (e) {}
  if (!life) {
    importPending = null;
    toast('Diese Datei ist kein gültiger Lebensmanager-Spielstand.');
    return false;
  }
  importPending = life;
  const c = COUNTRIES[life.country];
  modal(
    'Spielstand importieren?',
    '<p><b>' +
      esc(life.name) +
      '</b> · ' +
      life.age +
      ' Jahre · ' +
      c.flag +
      ' ' +
      esc(c.name) +
      (life.alive ? '' : ' · verstorben') +
      '</p><p>' +
      (s
        ? 'Dein aktives Leben (' +
          esc(s.name) +
          ', ' +
          s.age +
          ' Jahre) wird vorher als Sicherung gespeichert und dann ersetzt.'
        : 'Der Spielstand wird auf diesem Gerät gespeichert.') +
      '</p><div class="button-row">' +
      btn('Importieren', 'confirmImportLife()', 'primary') +
      btn('Abbrechen', 'importPending=null;settingsModal()') +
      '</div>',
  );
  return true;
}
function confirmImportLife() {
  const life = importPending;
  importPending = null;
  if (!life) return;
  if (s) {
    try {
      localStorage.setItem(BACKUP_KEY, JSON.stringify(s));
    } catch (e) {
      toast('Sicherung des aktiven Lebens fehlgeschlagen. Import abgebrochen.');
      return;
    }
  }
  s = life;
  view = 'home';
  tab = '';
  journalLimit = 45;
  journalFilter = 'all';
  shellMounted = false;
  forceClose();
  render(); // speichert den importierten Spielstand
  toast(
    lastSaveError
      ? 'Achtung: Der importierte Spielstand konnte nicht gespeichert werden.'
      : 'Spielstand importiert.',
  );
}
const JOURNAL_FILTERS = [
  ['all', 'Alle'],
  ['education', 'Schule & Beruf'],
  ['family', 'Familie'],
  ['finance', 'Finanzen'],
  ['other', 'Sonstiges'],
];
function journalMatches(e) {
  const t = e.type;
  if (journalFilter === 'all') return true;
  if (journalFilter === 'education')
    return ['Schule', 'Bildung', 'Beruf', 'Ausbildung', 'Politik', 'Zeitplan', 'Unternehmen'].includes(t);
  if (journalFilter === 'family') return ['Familie', 'Beziehungen', 'Erbe', 'Haustier'].includes(t);
  if (journalFilter === 'finance') return ['Finanzen', 'Besitz'].includes(t);
  return ![
    'Schule',
    'Bildung',
    'Beruf',
    'Ausbildung',
    'Politik',
    'Zeitplan',
    'Unternehmen',
    'Familie',
    'Beziehungen',
    'Erbe',
    'Haustier',
    'Finanzen',
    'Besitz',
  ].includes(t);
}
function changeJournalFilter(k) {
  if (!JOURNAL_FILTERS.some((x) => x[0] === k)) return;
  journalFilter = k;
  journalLimit = 45;
  render();
  const e = $('#journalScroll');
  if (e) e.scrollTop = e.scrollHeight;
}
function olderJournal() {
  journalPosition = 'older';
  journalLimit += 45;
  render();
}
function timeline() {
  const filtered = s.log.filter(journalMatches),
    data = filtered.slice(0, journalLimit).reverse(),
    grouped = {};
  for (const e of data) (grouped[e.age] ??= []).push(e);
  return (
    '<div class="journal-scroll" id="journalScroll" tabindex="0" aria-label="Lebenschronik">' +
    (filtered.length > data.length
      ? '<div class="journal-older">' +
        btn('Ältere Ereignisse laden', 'olderJournal()', 'secondary') +
        '</div>'
      : '') +
    Object.keys(grouped)
      .sort((a, b) => a - b)
      .map(
        (a) =>
          '<section class="journal-year ' +
          (Number(a) === s.age ? 'current-year' : '') +
          '"><div class="journal-year-header"><span class="journal-age">Alter ' +
          a +
          (a === '1' ? ' Jahr' : ' Jahre') +
          '</span><span class="small">' +
          (s.baseYear + Number(a) - s.startAge) +
          '</span></div>' +
          grouped[a]
            .map(
              (e) =>
                '<div class="journal-entry ' +
                (e.tone === 'good' ? 'good' : e.tone === 'bad' ? 'bad' : 'normal') +
                '"><span class="journal-dot"></span><div>' +
                esc(e.text) +
                '</div></div>',
            )
            .join('') +
          '</section>',
      )
      .join('') +
    (!data.length ? '<p class="empty">Keine Ereignisse in dieser Kategorie.</p>' : '') +
    '</div>'
  );
}
function homeView() {
  const ph = phase(),
    entries = s.log.filter(journalMatches).length;
  return (
    '<section class="card life-journal journal-v7"><div class="journal-top"><div><h2>Lebenschronik</h2><p class="muted small">' +
    entries +
    ' Ereignisse · ' +
    birthYear(s) +
    '</p></div><span class="journal-live">' +
    s.age +
    ' Jahre</span></div><div class="journal-filters">' +
    JOURNAL_FILTERS.map(
      ([id, label]) =>
        '<button class="' +
        (journalFilter === id ? 'active' : '') +
        '" onclick="changeJournalFilter(\'' +
        id +
        '\')">' +
        label +
        '</button>',
    ).join('') +
    '</div>' +
    timeline() +
    '</section><div class="phase-strip phase-v7"><div><h3>' +
    ph[0] +
    '</h3><p>' +
    ph[1] +
    '</p></div>' +
    btn(ph[3], "go('" + ph[2] + "')", 'primary') +
    '</div>'
  );
}
const originalModalPolish = modal;
modal = function (title, content, options = {}) {
  if (s?.event && dialogLocked && !options.locked) return;
  originalModalPolish(title, content, options);
};
document.addEventListener?.('keydown', (e) => {
  if (e.key === 'Escape' && !dialogLocked && $('#dialogs')?.innerHTML) closeModal();
});
render();
