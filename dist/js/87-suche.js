/* Version 34.6 – Suche: „Was möchtest du tun?“
 *
 * Viele Funktionen liegen in Untermenüs (Testament, Hofuniversität, Flagge, Kur …). Die Suche durchsucht alle
 * Bereiche des aktuellen Lebens und die Menüs dahinter und springt mit einem Tipp direkt hin.
 *
 * So entsteht der Suchindex: Jede Ansicht (Leben, Beruf, Vermögen …) wird unsichtbar gezeichnet und ihre
 * Einträge werden gesammelt. Für jeden Eintrag wird das Menü dahinter an einer Kopie des Spielstands geöffnet;
 * Dialog, Speichern, Meldungen und Zeichnen sind dabei abgeschaltet. Der echte Spielstand bleibt unberührt.
 */
const SEARCH_VIEWS35 = [
  ['home', 'Leben'],
  ['school', 'Schule'],
  ['career', 'Beruf'],
  ['money', 'Vermögen'],
  ['family', 'Beziehungen'],
  ['activity', 'Aktivitäten'],
  ['politics', 'Politik'],
  ['realm', 'Reich'],
];
// Wörter, unter denen man etwas auch sucht
const SEARCH_SYNONYMS35 = {
  geld: ['vermögen', 'konto', 'bank', 'einkommen', 'finanzen', 'staatskasse'],
  uni: ['universität', 'studium', 'hochschule'],
  studieren: ['universität', 'studium'],
  heiraten: ['hochzeit', 'heirat', 'partner', 'verlob'],
  hochzeit: ['heirat'],
  kinder: ['kind', 'erziehung'],
  speichern: ['meine leben', 'spielstand'],
  laden: ['meine leben', 'spielstand'],
  arzt: ['gesundheit', 'leibarzt', 'krankheit'],
  krank: ['gesundheit', 'arzt'],
  haus: ['immobilie', 'wohnung', 'schloss', 'residenz'],
  flagge: ['fahne', 'wappen'],
  wappen: ['flagge'],
  erbe: ['testament', 'thronfolge', 'nachlass', 'erbfolge'],
  krieg: ['heer', 'armee', 'truppen'],
  arbeit: ['beruf', 'job', 'karriere'],
  job: ['beruf', 'karriere'],
  karte: ['staatenwelt'],
};
let searchIdx35 = null,
  searchCapture35 = false;

const searchFold35 = (t) =>
  String(t || '')
    .toLocaleLowerCase('de-DE')
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/ae/g, 'a')
    .replace(/oe/g, 'o')
    .replace(/ue/g, 'u');
const searchUnesc35 = (t) =>
  String(t || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

// Einträge (simpleItem) aus einem HTML-Text lesen
function searchItems35(html) {
  const out = [],
    re =
      /<button type="button" class="simple-item" onclick="([^"]*)"( disabled)?[^>]*><span class="simple-icon" aria-hidden="true">([\s\S]*?)<\/span><span class="simple-copy"><b>([\s\S]*?)<\/b>(?:<small>([\s\S]*?)<\/small>)?/g;
  let m;
  while ((m = re.exec(String(html || '')))) {
    const action = searchUnesc35(m[1]).trim();
    if (!action || m[2]) continue;
    out.push({ action, icon: m[3], title: searchUnesc35(m[4]).trim(), desc: searchUnesc35(m[5]).trim() });
  }
  return out;
}
// Ansichten des aktuellen Lebens (Navigation unten)
function searchViews35() {
  let nav = '';
  try {
    nav = mobileNavHTML();
  } catch (e) {}
  const inNav = new Set([...String(nav).matchAll(/go\((?:&quot;|"|')([a-z]+)/g)].map((m) => m[1]));
  return SEARCH_VIEWS35.filter(([v]) => v === 'home' || inNav.has(v) || (v === 'school' && s?.school));
}

function searchBuild35() {
  const real = s,
    snap = JSON.stringify(s),
    keepView = view,
    keepTab = tab,
    hooks = { modal, save, toast, finish, render, forceClose, closeModal },
    store = typeof localStorage !== 'undefined' ? localStorage : null,
    // Im Browser die Methoden am Prototyp abschalten (eine Zuweisung an localStorage würde einen Eintrag anlegen)
    target = store && typeof Storage !== 'undefined' && store instanceof Storage ? Storage.prototype : store,
    setItem = target?.setItem,
    removeItem = target?.removeItem,
    items = [],
    seen = new Set();
  let captured = null;
  const add = (it, where, path, v) => {
    const key = it.title + '|' + where;
    if (seen.has(key) || /Jahr älter|Neues Leben/.test(it.title)) return;
    seen.add(key);
    items.push({ ...it, where, path, view: v });
  };
  searchCapture35 = true;
  modal = (t, c) => {
    captured = { t, c };
  };
  save = toast = finish = render = forceClose = closeModal = () => {};
  if (target) target.setItem = target.removeItem = () => {};
  try {
    for (const [v, label] of searchViews35()) {
      s = JSON.parse(snap);
      view = v;
      tab = '';
      let html = '';
      try {
        ensureLife(s);
        html = renderView();
      } catch (e) {
        continue;
      }
      for (const it of searchItems35(html)) {
        add(it, label, [it.action], v);
        captured = null;
        try {
          s = JSON.parse(snap);
          ensureLife(s);
          view = v;
          new Function(it.action)();
        } catch (e) {}
        // Lange Listen (z. B. alle Territorien) und Auswahllisten (dieselbe Funktion für viele Personen oder
        // Gebiete, z. B. Heiratskandidaten) sind Daten, keine Funktionen – die bleiben draußen
        const all = captured ? searchItems35(captured.c) : [],
          fn = (x) => (x.action.match(/^\s*([\w$]+)\s*\(/) || [])[1] || x.action,
          count = all.reduce((m, x) => m.set(fn(x), (m.get(fn(x)) || 0) + 1), new Map()),
          subs = all.filter((x) => count.get(fn(x)) < 3);
        if (subs.length <= 24)
          for (const sub of subs) add(sub, label + ' › ' + it.title, [it.action, sub.action], v);
      }
    }
  } finally {
    ({ modal, save, toast, finish, render, forceClose, closeModal } = hooks);
    if (target) {
      target.setItem = setItem;
      target.removeItem = removeItem;
    }
    searchCapture35 = false;
    s = real;
    view = keepView;
    tab = keepTab;
  }
  for (const [icon, title, desc, action, fn] of SEARCH_FIXED35)
    if (new Function('return typeof ' + fn)() === 'function')
      if (!seen.has(title + '|Kopfzeile'))
        items.push({ icon, title, desc, where: 'Kopfzeile', path: [action], view });
  return items;
}

// Knöpfe aus der Kopfzeile, die in keiner Ansicht als Eintrag stehen
const SEARCH_FIXED35 = [
  ['💾', 'Meine Leben', 'Spielstände speichern und laden', 'livesModal34()', 'livesModal34'],
  ['🏆', 'Erfolge', 'Alle Erfolge und Ziele', 'achievementsModal()', 'achievementsModal'],
  ['⚙️', 'Einstellungen', 'Design, Klänge, Musik, Abgleich, Spielstand', 'settingsModal()', 'settingsModal'],
  ['ⓘ', 'Spielhilfe', 'So funktioniert das Spiel', 'help()', 'help'],
];
function searchMatch35(q, idx = searchIdx35 || []) {
  const words = searchFold35(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const alts = words.map((w) => [w, ...(SEARCH_SYNONYMS35[w] || []).map(searchFold35)]);
  return idx
    .map((it) => {
      const title = searchFold35(it.title),
        hay = title + ' ' + searchFold35(it.desc + ' ' + it.where);
      let score = 0;
      for (const list of alts) {
        const best = Math.max(
          ...list.map((w) => (title.startsWith(w) ? 4 : title.includes(w) ? 3 : hay.includes(w) ? 1 : 0)),
        );
        if (!best) return null;
        score += best;
      }
      return { it, score: score - it.path.length * 0.1 };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 30)
    .map((x) => x.it);
}

function searchRows35(q) {
  if (!searchFold35(q).trim())
    return '<p class="muted search35-hint">Tippe ein, was du tun möchtest – z. B. „Universität“, „Testament“, „Flagge“, „heiraten“ oder „Geld“.</p>';
  const list = searchMatch35(q);
  if (!list.length) return '<p class="muted search35-hint">Nichts gefunden. Versuche ein anderes Wort.</p>';
  return (
    '<div class="simple-list search35-list">' +
    list
      .map((it) =>
        simpleItem(
          it.icon,
          it.title,
          it.where + (it.desc ? ' · ' + it.desc : ''),
          'searchGo35(' + searchIdx35.indexOf(it) + ')',
        ),
      )
      .join('') +
    '</div>'
  );
}
function searchModal35(q = '') {
  if (!s?.alive) return;
  searchIdx35 = searchBuild35();
  modal(
    '🔍 Was möchtest du tun?',
    '<div class="field search35-field"><input id="search35" type="search" enterkeyhint="search" autocomplete="off" placeholder="Suchen …" value="' +
      esc(q) +
      '" oninput="searchInput35(this.value)"></div><div id="search35Results">' +
      searchRows35(q) +
      '</div>',
  );
  setTimeout(() => $('#search35')?.focus?.(), 50);
}
function searchInput35(q) {
  const box = $('#search35Results');
  if (box) box.innerHTML = searchRows35(q);
}
function searchGo35(i) {
  const it = searchIdx35?.[i];
  if (!it) return;
  forceClose();
  if (view !== it.view) go(it.view, '', false);
  try {
    for (const a of it.path) new Function(a)();
  } catch (e) {
    toast('Das geht gerade nicht.');
  }
}

// Suchleiste oben auf der Startseite
function searchBar35() {
  return (
    '<button type="button" class="search35-bar" onclick="searchModal35()" aria-label="Suchen: Was möchtest du tun?">' +
    (typeof iconSVG34 === 'function' ? iconSVG34('search', 'sym34') : '🔍') +
    '<span>Was möchtest du tun?</span></button>'
  );
}
const renderViewSearch35 = renderView;
renderView = function (...args) {
  const html = renderViewSearch35(...args);
  if (searchCapture35 || view !== 'home' || !s?.alive || html.includes('search35-bar')) return html;
  const open = '<div class="simple-screen">';
  return html.startsWith(open) ? open + searchBar35() + html.slice(open.length) : searchBar35() + html;
};
if (typeof ICONS34 === 'object' && !ICONS34.search)
  ICONS34.search = '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>';
