/* Version 34.3 – Einheitliche Symbole, Musik und Klänge
 *
 * 1. Gezeichnete Symbole: Menü, Kopfzeile und Menüpunkte zeigen statt bunter Emojis
 *    einheitliche Strichzeichnungen im Stil der Wappen. Unbekannte Emojis bleiben, wie sie sind.
 *    Einstellung „Symbole: Gezeichnet / Emoji“.
 * 2. Klänge: kurze Töne beim Jahreswechsel, bei Erfolgen, Hochzeiten, Krönungen, Geburten,
 *    Todesfällen und neuen Briefen. Alles wird im Spiel mit WebAudio erzeugt – keine fremden Dateien.
 * 3. Musik: leise Hintergrundmusik passend zur Epoche (Mittelalter, Renaissance/Barock,
 *    19. Jahrhundert, Moderne), ebenfalls im Spiel erzeugt. Standardmäßig aus.
 */

// ---------- 1. Symbole ----------
const SYMBOL_KEY34 = 'lebensmanager-symbole';
function sym34() {
  try {
    return localStorage.getItem(SYMBOL_KEY34) !== 'emoji';
  } catch (e) {
    return true;
  }
}
function setSym34(on) {
  try {
    localStorage.setItem(SYMBOL_KEY34, on ? 'gezeichnet' : 'emoji');
  } catch (e) {}
}
const R34 = (x, y, w, h, r = 1) =>
  '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"/>';
const C34 = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
const P34 = (d) => '<path d="' + d + '"/>';
// Strichzeichnungen auf 24×24, gezeichnet mit der Textfarbe
const ICONS34 = {
  home: P34('M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-6h4v6'),
  work: R34(3, 7, 18, 13, 2) + P34('M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18M11 13v2h2v-2'),
  toy: C34(12, 9, 4) + C34(7.8, 5.6, 1.7) + C34(16.2, 5.6, 1.7) + P34('M7 17a5 4 0 1 0 10 0a5 4 0 1 0-10 0'),
  school: P34('M3 21h18M5 21V10l7-5 7 5v11M10 21v-5h4v5M12 5V2l3 1-3 1M9 11h.01M15 11h.01'),
  crown: P34('M3 8l4.5 4L12 5l4.5 7L21 8l-1.6 10H4.6zM5 21h14') + C34(12, 5, 0.6),
  money: P34(
    'M9 3.5h6l-1.8 3.2h-2.4zM8.5 6.7C4.6 9.6 3.6 13.5 4.4 16.4 5.3 19.5 8 20.5 12 20.5s6.7-1 7.6-4.1c.8-2.9-.2-6.8-4.1-9.7M12 10.5v7M10.2 12.2c0-.9.8-1.4 1.8-1.4s1.8.5 1.8 1.3c0 1.7-3.6 1-3.6 2.8 0 .8.8 1.3 1.8 1.3s1.8-.5 1.8-1.4',
  ),
  heart: P34('M12 20s-7.2-4.4-9-9a4.6 4.6 0 0 1 9-2.7A4.6 4.6 0 0 1 21 11c-1.8 4.6-9 9-9 9z'),
  target: C34(12, 12, 9) + C34(12, 12, 5) + C34(12, 12, 1.4),
  columns: P34('M3 9l9-5 9 5zM5.5 9v9M9.8 9v9M14.2 9v9M18.5 9v9M3 20.5h18'),
  castle: P34('M4 21V8h3v2h2.5V8h5v2H17V8h3v13zM10 21v-4a2 2 0 0 1 4 0v4M8 13h.01M16 13h.01'),
  scroll: P34(
    'M7 4h11a2 2 0 0 1 0 4H7M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M9 12h6M9 15.5h6',
  ),
  cap: P34('M2 9l10-5 10 5-10 5zM6 11v5c3.2 2 8.8 2 12 0v-5M22 9v6'),
  hand: P34('M2 11.5l4-3.5 4 2 3-2 3 .8 6 3.2M2 11.5l5 5 2-1 2 2 2-1 2 1 5-5M9.2 13.6l2 2M12.4 12.6l2 2'),
  news: R34(3, 5, 15, 14, 1) + P34('M18 9h3v8a2 2 0 0 1-2 2M6 9h9M6 12h9M6 15h6'),
  hat: P34('M7 16V5.5h10V16M3 18c3 1.6 15 1.6 18 0M7 13h10'),
  ballot: R34(4, 11, 16, 9, 1) + P34('M8 11V4h8v7M10 7h4M8 15.5h8'),
  book: P34(
    'M3.5 5.5A2 2 0 0 1 5.5 4H11v16H5.5a2 2 0 0 0-2 1.3zM20.5 5.5A2 2 0 0 0 18.5 4H13v16h5.5a2 2 0 0 1 2 1.3z',
  ),
  people: C34(9, 8, 3) + C34(17, 9, 2.4) + P34('M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15.5 14.5c2.7 0 4.8 2 4.8 5'),
  office: R34(5, 3, 14, 18, 1) + P34('M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3'),
  palette:
    P34('M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2s-1-1.6-1-2.5S14 15 15 15h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z') +
    C34(7.5, 11, 1) +
    C34(9.6, 7, 1) +
    C34(14.4, 7, 1) +
    C34(17, 10.5, 1),
  mic: R34(9, 3, 6, 11, 3) + P34('M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6'),
  medal:
    P34('M8 3l4 6 4-6') +
    C34(12, 15, 5) +
    P34('M12 12.6l.9 1.7 1.9.3-1.4 1.3.3 1.9-1.7-.9-1.7.9.3-1.9-1.4-1.3 1.9-.3z'),
  tree: P34(
    'M12 21v-6M12 15c-4 0-7-2-7-5.5C5 7 7 5.6 8.5 5.6 9 3.6 10.5 3 12 3s3 .6 3.5 2.6C17 5.6 19 7 19 9.5 19 13 16 15 12 15zM9 21h6',
  ),
  church: P34('M12 2v4M10 4h4M5 21v-9l7-5 7 5v9zM10 21v-4a2 2 0 0 1 4 0v4M3 21h18'),
  gear:
    C34(12, 12, 3) +
    P34(
      'M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1',
    ) +
    C34(12, 12, 6.5),
  trophy: P34('M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 17h6v4H9zM7 21h10'),
  letter: R34(3, 5, 18, 14, 2) + P34('M3 7.5l9 6 9-6'),
  frame: R34(3, 4, 18, 16, 1) + R34(6, 7, 12, 10, 0) + P34('M6 15l4-4 3 3 2-2 3 3'),
  crane: P34('M6 21V4M6 4h14l-3 3M6 4l4 4M16 4v6M14 10h4v3h-4zM3 21h7'),
  compass: C34(12, 12, 9) + P34('M15.5 8.5l-2 5-5 2 2-5z'),
  baby: C34(12, 12, 7) + P34('M9.5 11h.01M14.5 11h.01M10 14.5c1 .9 3 .9 4 0M12 5c0-1.5 1-2.2 2.2-2'),
  chart: P34('M4 20h16M7 20v-6M12 20V8M17 20V11'),
  rise: P34('M4 20h16M4 16l5-5 4 3 7-8M16 6h4v4'),
  globe: C34(12, 12, 9) + P34('M3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18'),
  calendar: R34(3, 5, 18, 16, 2) + P34('M3 10h18M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01'),
  passport: R34(6, 3, 12, 18, 1.5) + C34(12, 10, 3) + P34('M9 16h6'),
  clipboard: R34(5, 5, 14, 16, 1) + P34('M9 3h6v4H9zM8 11h8M8 15h6'),
  swords: P34(
    'M4 4l10 10M4 4h3M4 4v3M20 4L10 14M20 4h-3M20 4v3M12.5 17.5l5-5M6.5 12.5l5 5M17 15l3 3M7 15l-3 3',
  ),
  ring: C34(12, 15, 6) + P34('M9 5l3-3 3 3-3 3z'),
  note: R34(3, 7, 18, 10, 1) + C34(12, 12, 2.5) + P34('M6 10v4M18 10v4'),
  info: C34(12, 12, 9) + P34('M12 11v6M12 7.5v.01'),
  shield: P34('M12 3l8 3v6c0 4.6-3.4 7.9-8 9-4.6-1.1-8-4.4-8-9V6zM12 3v18M4 11h16'),
  health: P34('M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z'),
  travel: P34('M3 15l18-7-2 4-7 2-3 5-1-4-5-1zM10.5 13l2.5 5'),
  bag: P34('M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2'),
  star: P34('M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z'),
  deer: P34(
    'M8 3v3l-2 2M8 6l2 1M16 3v3l2 2M16 6l-2 1M9 8c-1 3 0 5 3 6 3-1 4-3 3-6M10 14l-1 7M14 14l1 7M12 11h.01',
  ),
};
// Emoji → Symbol (Variantenzeichen werden beim Vergleich entfernt)
const EMOJI_ICON34 = {
  '🏠': 'home',
  '🏡': 'home',
  '💼': 'work',
  '🧸': 'toy',
  '🏫': 'school',
  '👑': 'crown',
  '💰': 'money',
  '❤': 'heart',
  '🎯': 'target',
  '🏛': 'columns',
  '🏰': 'castle',
  '📜': 'scroll',
  '🎓': 'cap',
  '🤝': 'hand',
  '📰': 'news',
  '🎩': 'hat',
  '🗳': 'ballot',
  '📖': 'book',
  '👥': 'people',
  '👪': 'people',
  '🏢': 'office',
  '🎨': 'palette',
  '🎙': 'mic',
  '🎖': 'medal',
  '🏅': 'medal',
  '🌳': 'tree',
  '⛪': 'church',
  '⚙': 'gear',
  '🏆': 'trophy',
  '✉': 'letter',
  '📨': 'letter',
  '🖼': 'frame',
  '🏗': 'crane',
  '🧭': 'compass',
  '👶': 'baby',
  '📊': 'chart',
  '📈': 'rise',
  '🌍': 'globe',
  '📅': 'calendar',
  '🛂': 'passport',
  '📋': 'clipboard',
  '⚔': 'swords',
  '💍': 'ring',
  '💶': 'note',
  '💵': 'note',
  'ⓘ': 'info',
  '🛡': 'shield',
  '🩺': 'health',
  '🏥': 'health',
  '✈': 'travel',
  '🛍': 'bag',
  '⭐': 'star',
  '🦌': 'deer',
};
function iconName34(emoji) {
  const k = String(emoji || '')
    .replace(/[\uFE0E\uFE0F]/g, '')
    .trim();
  return EMOJI_ICON34[k] || null;
}
function iconSVG34(name, cls = 'sym34') {
  const g = ICONS34[name];
  if (!g) return '';
  return (
    '<svg class="' +
    cls +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    g +
    '</svg>'
  );
}
function symbolize34(emoji) {
  if (!sym34()) return emoji;
  const n = iconName34(emoji);
  return n ? iconSVG34(n) : emoji;
}
// Ersetzt Emojis in den Symbol-Feldern eines fertigen HTML-Abschnitts
function symbolizeHTML34(html) {
  if (!sym34() || typeof html !== 'string') return html;
  return html
    .replace(
      /(<span class="ico"(?: aria-hidden="true")?>)([^<]{1,8})(<\/span>)/g,
      (m, a, e, b) => a + symbolize34(e) + b,
    )
    .replace(
      /(<span class="simple-icon" aria-hidden="true">)([^<]{1,8})(<\/span>)/g,
      (m, a, e, b) => a + symbolize34(e) + b,
    );
}
// Menüpunkte
const simpleItemSym34 = simpleItem;
simpleItem = function (icon, ...rest) {
  return simpleItemSym34(symbolize34(icon), ...rest);
};
// Untere Leiste (Handy) und Seitenleiste (Desktop)
const mobileNavSym34 = mobileNavHTML;
mobileNavHTML = function (...args) {
  return symbolizeHTML34(mobileNavSym34(...args));
};
if (typeof desktopNavHTML === 'function') {
  const desktopNavSym34 = desktopNavHTML;
  desktopNavHTML = function (...args) {
    return symbolizeHTML34(desktopNavSym34(...args));
  };
}
// Kopfzeile: Briefe, Erfolge, Einstellungen, Hilfe
const headerPanelSym34 = headerPanel;
headerPanel = function (...args) {
  const h = headerPanelSym34(...args);
  if (!sym34() || typeof h !== 'string') return h;
  return h
    .replace(
      /(<button class="ghost settings-trigger"[^>]*>)⚙(<\/button>)/,
      (m, a, b) => a + iconSVG34('gear', 'sym34 sym34-head') + b,
    )
    .replace(
      /(<button class="ghost" onclick="help\(\)" aria-label="Spielhilfe">)ⓘ(<\/button>)/,
      (m, a, b) => a + iconSVG34('info', 'sym34 sym34-head') + b,
    )
    .replace(/(<button[^>]*letters34[^>]*>)\s*✉️?/, (m, a) => a + iconSVG34('letter', 'sym34 sym34-head'))
    .replace(/(<button[^>]*achievement[^>]*>)\s*🏆/, (m, a) => a + iconSVG34('trophy', 'sym34 sym34-head'));
};

// ---------- 2. Klänge ----------
const SOUND_KEY34 = 'lebensmanager-klaenge';
const MUSIC_KEY34 = 'lebensmanager-musik';
function soundOn34() {
  try {
    return localStorage.getItem(SOUND_KEY34) !== 'aus';
  } catch (e) {
    return false;
  }
}
function musicOn34() {
  try {
    return localStorage.getItem(MUSIC_KEY34) === 'an';
  } catch (e) {
    return false;
  }
}
let audio34 = null,
  master34 = null;
function audioCtx34() {
  if (audio34) {
    if (audio34.state === 'suspended') audio34.resume?.();
    return audio34;
  }
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (typeof AC !== 'function') return null;
  try {
    audio34 = new AC();
    master34 = audio34.createGain();
    master34.gain.value = 0.5;
    master34.connect(audio34.destination);
  } catch (e) {
    audio34 = null;
  }
  return audio34;
}
// Ein Ton: Frequenz, Start (s), Dauer (s), Wellenform, Lautstärke
function tone34(freq, at, dur, type = 'sine', vol = 0.2, out) {
  const ac = audioCtx34();
  if (!ac) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(out || master34);
  o.start(t);
  o.stop(t + dur + 0.05);
}
// Glocke: Grundton mit unharmonischen Obertönen
function bell34(freq, at, vol = 0.16) {
  [1, 2.01, 2.76, 4.07].forEach((m, i) => tone34(freq * m, at, 2.2 - i * 0.4, 'sine', vol / (i + 1)));
}
const SOUNDS34 = {
  year: () => {
    tone34(784, 0, 0.35, 'sine', 0.1);
    tone34(1175, 0.08, 0.5, 'sine', 0.07);
  },
  achievement: () => [523, 659, 784, 1047].forEach((f, i) => tone34(f, i * 0.09, 0.45, 'triangle', 0.14)),
  fanfare: () => {
    [392, 523, 659, 784].forEach((f, i) => tone34(f, i * 0.16, 0.5, 'square', 0.05));
    tone34(1047, 0.64, 1.1, 'square', 0.05);
    bell34(523, 0.64, 0.1);
  },
  wedding: () => [0, 0.5, 1.0].forEach((t, i) => bell34([659, 523, 784][i], t, 0.14)),
  birth: () => [880, 1109, 1319].forEach((f, i) => tone34(f, i * 0.12, 0.6, 'sine', 0.09)),
  death: () => [392, 349, 311, 262].forEach((f, i) => tone34(f, i * 0.42, 0.9, 'triangle', 0.08)),
  letter: () => {
    tone34(1319, 0, 0.12, 'sine', 0.08);
    tone34(1760, 0.1, 0.25, 'sine', 0.07);
  },
  coin: () => {
    tone34(1568, 0, 0.12, 'square', 0.04);
    tone34(2093, 0.07, 0.3, 'square', 0.04);
  },
};
let lastSound34 = null;
function sound34(kind) {
  lastSound34 = kind;
  if (!soundOn34() || !SOUNDS34[kind]) return false;
  if (!audioCtx34()) return false;
  try {
    SOUNDS34[kind]();
  } catch (e) {
    return false;
  }
  return true;
}
// Welche Klänge zu welchem Ereignisbild gehören (Ereignisarten aus js/81-bilder-v34.js)
const EVENT_SOUND34 = {
  hochzeit: 'wedding',
  kroenung: 'fanfare',
  geburt: 'birth',
  tod: 'death',
  fest: 'coin',
};
if (typeof modal === 'function') {
  const modalSound34 = modal;
  modal = function (title, content, options = {}) {
    if (options?.locked && typeof content === 'string' && typeof eventKind34 === 'function') {
      const m = /eventart34-([a-z]+)/.exec(content);
      const kind = m ? m[1] : eventKind34(title + ' ' + content.replace(/<[^>]*>/g, ' '));
      if (EVENT_SOUND34[kind]) sound34(EVENT_SOUND34[kind]);
    }
    return modalSound34(title, content, options);
  };
}
if (typeof showNextAchievement === 'function') {
  const showNextAchievementSound34 = showNextAchievement;
  showNextAchievement = function (...args) {
    const r = showNextAchievementSound34(...args);
    sound34('achievement');
    return r;
  };
}
// Jahreswechsel und neue Briefe
let sndAge34 = null,
  sndLife34 = null,
  sndUnread34 = 0;
const renderSound34 = render;
render = function (...args) {
  const r = renderSound34(...args);
  if (s?.alive && sndLife34 === s && sndAge34 != null && s.age === sndAge34 + 1) {
    const u = typeof unread34 === 'function' ? unread34(s) : 0;
    sound34(u > sndUnread34 ? 'letter' : 'year');
    musicFollow34();
  }
  sndAge34 = s?.age ?? null;
  sndLife34 = s || null;
  sndUnread34 = s && typeof unread34 === 'function' ? unread34(s) : 0;
  return r;
};

// ---------- 3. Musik ----------
// Vier Stile; jeder Takt wird aus Tonleiter, Akkordfolge und Rhythmus neu gewürfelt.
const MUSIC34 = {
  mittelalter: {
    name: 'Mittelalter – Laute und Bordun',
    bpm: 66,
    scale: [0, 2, 3, 5, 7, 9, 10],
    root: 146.83,
    chords: [0, 0, 6, 0],
    lead: 'triangle',
    drone: true,
    beats: 4,
  },
  barock: {
    name: 'Renaissance und Barock – Cembalo',
    bpm: 92,
    scale: [0, 2, 4, 5, 7, 9, 11],
    root: 196,
    chords: [0, 3, 4, 0],
    lead: 'sawtooth',
    drone: false,
    beats: 4,
  },
  romantik: {
    name: '19. Jahrhundert – Walzer',
    bpm: 132,
    scale: [0, 2, 4, 5, 7, 9, 11],
    root: 174.61,
    chords: [0, 4, 0, 3],
    lead: 'sine',
    drone: false,
    beats: 3,
  },
  moderne: {
    name: 'Moderne – ruhige Flächen',
    bpm: 72,
    scale: [0, 2, 4, 7, 9],
    root: 220,
    chords: [0, 5, 3, 4],
    lead: 'sine',
    drone: false,
    beats: 4,
    pad: true,
  },
};
function musicStyle34(l = s) {
  const y = l && typeof eraYear === 'function' ? eraYear(l) : new Date().getFullYear();
  if (y < 1500) return 'mittelalter';
  if (y < 1790) return 'barock';
  if (y < 1920) return 'romantik';
  return 'moderne';
}
const music34 = { timer: null, style: null, bar: 0, bus: null };
function noteFreq34(st, deg, oct = 0) {
  const sc = st.scale,
    n = sc.length;
  const d = ((deg % n) + n) % n,
    o = Math.floor(deg / n) + oct;
  return st.root * Math.pow(2, (sc[d] + 12 * o) / 12);
}
function playBar34() {
  const ac = audioCtx34();
  if (!ac || !music34.style) return;
  const st = MUSIC34[music34.style];
  const beat = 60 / st.bpm,
    chord = st.chords[music34.bar % st.chords.length];
  const bus = music34.bus;
  // Begleitung
  if (st.drone) {
    tone34(st.root / 2, 0, beat * st.beats, 'triangle', 0.05, bus);
    tone34((st.root * 3) / 4, 0, beat * st.beats, 'sine', 0.035, bus);
  } else if (st.pad) {
    [0, 2, 4].forEach((k) =>
      tone34(noteFreq34(st, chord + k, -1), 0, beat * st.beats * 1.1, 'sine', 0.035, bus),
    );
  } else if (st.beats === 3) {
    tone34(noteFreq34(st, chord, -2), 0, beat * 0.9, 'triangle', 0.07, bus);
    [1, 2].forEach((b) => {
      tone34(noteFreq34(st, chord + 2, -1), b * beat, beat * 0.5, 'sine', 0.035, bus);
      tone34(noteFreq34(st, chord + 4, -1), b * beat, beat * 0.5, 'sine', 0.035, bus);
    });
  } else {
    for (let b = 0; b < st.beats * 2; b++)
      tone34(
        noteFreq34(st, chord + [0, 2, 4, 2][b % 4], -1),
        (b * beat) / 2,
        beat * 0.45,
        'triangle',
        0.04,
        bus,
      );
  }
  // Melodie: kleine Schritte auf der Tonleiter, Ruhe auf dem Akkordton
  let deg = chord + [0, 2, 4][Math.floor(Math.random() * 3)];
  const steps = st.pad ? 2 : st.beats;
  for (let b = 0; b < steps; b++) {
    if (Math.random() < 0.2 && b > 0) continue;
    const dur = st.pad ? beat * 2 : beat * (Math.random() < 0.3 ? 0.5 : 0.9);
    tone34(
      noteFreq34(st, deg, 1),
      b * beat * (st.pad ? 2 : 1),
      dur,
      st.lead,
      st.lead === 'sawtooth' ? 0.025 : 0.05,
      bus,
    );
    if (!st.pad && Math.random() < 0.35)
      tone34(noteFreq34(st, deg + 1, 1), b * beat + beat * 0.5, beat * 0.4, st.lead, 0.03, bus);
    deg += [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)];
  }
  music34.bar++;
}
function startMusic34() {
  if (!musicOn34() || music34.timer || typeof setInterval !== 'function') return false;
  const ac = audioCtx34();
  if (!ac) return false;
  music34.style = musicStyle34();
  music34.bus = ac.createGain();
  music34.bus.gain.value = 0.55;
  music34.bus.connect(master34);
  music34.bar = 0;
  const st = MUSIC34[music34.style];
  playBar34();
  music34.timer = setInterval(
    () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      playBar34();
    },
    (60 / st.bpm) * st.beats * 1000,
  );
  return true;
}
function stopMusic34() {
  if (music34.timer && typeof clearInterval === 'function') clearInterval(music34.timer);
  music34.timer = null;
  try {
    music34.bus?.disconnect?.();
  } catch (e) {}
  music34.bus = null;
}
// Neue Epoche oder neues Leben: Stil wechseln
function musicFollow34() {
  if (!music34.timer) return;
  if (musicStyle34() !== music34.style) {
    stopMusic34();
    startMusic34();
  }
}
// Browser spielen Ton erst nach einer Berührung ab – Musik startet beim ersten Tippen
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  const wake34 = () => {
    if (musicOn34()) startMusic34();
  };
  document.addEventListener('pointerdown', wake34, { once: true });
  document.addEventListener('keydown', wake34, { once: true });
}

// ---------- Einstellungen ----------
function setSound34(on) {
  try {
    localStorage.setItem(SOUND_KEY34, on ? 'an' : 'aus');
  } catch (e) {}
  if (on) sound34('achievement');
}
function setMusic34(on) {
  try {
    localStorage.setItem(MUSIC_KEY34, on ? 'an' : 'aus');
  } catch (e) {}
  if (on) startMusic34();
  else stopMusic34();
}
function prefsRow34() {
  const so = soundOn34(),
    mu = musicOn34(),
    sy = sym34();
  const pair = (label, on, fn) =>
    '<div class="prefs34-row"><span>' +
    label +
    '</span><div class="button-row">' +
    btn((on ? '✓ ' : '') + 'An', fn + '(true);prefsRefresh34()', on ? 'primary' : 'secondary') +
    btn((on ? '' : '✓ ') + 'Aus', fn + '(false);prefsRefresh34()', on ? 'secondary' : 'primary') +
    '</div></div>';
  return (
    '<section class="detail-card prefs34"><h3>Klänge, Musik und Symbole</h3><p class="small">Alle Töne entstehen im Spiel selbst. Musik passt sich der Epoche an' +
    (s ? ' – gerade: ' + esc(MUSIC34[musicStyle34()].name) : '') +
    '.</p>' +
    pair('Klänge', so, 'setSound34') +
    pair('Musik', mu, 'setMusic34') +
    '<div class="prefs34-row"><span>Symbole</span><div class="button-row">' +
    btn((sy ? '✓ ' : '') + 'Gezeichnet', 'setSym34(true);prefsRefresh34()', sy ? 'primary' : 'secondary') +
    btn((sy ? '' : '✓ ') + 'Emoji', 'setSym34(false);prefsRefresh34()', sy ? 'secondary' : 'primary') +
    '</div></div></section>'
  );
}
function prefsRefresh34() {
  forceClose();
  render();
  if (typeof settingsModal === 'function') settingsModal();
}
const settingsModalPrefs34 = settingsModal;
settingsModal = function (...args) {
  const r = settingsModalPrefs34(...args);
  if (typeof $ !== 'function') return r;
  const d = $('#dialogs');
  if (!d?.innerHTML || d.innerHTML.includes('prefs34')) return r;
  d.innerHTML = d.innerHTML.replace(/<\/section><\/div>\s*$/, prefsRow34() + '</section></div>');
  return r;
};

// ---------- 4. Spielbalance (Version 34.3) ----------
// Automatisch gespielte Leben zeigten: Im historischen Modus besaßen Eltern und Großeltern
// unabhängig vom Stand so viel wie heutige Familien – Bauern erbten oft mehr als Landadel.
// Neue historische Leben bekommen deshalb ein Familienvermögen passend zum Stand.
const ESTATE_WEALTH34 = {
  peasant: { w: 0.12, i: 0.5 },
  burgher: { w: 0.55, i: 0.85 },
  gentry: { w: 2.5, i: 1.5 },
};
function estateBalance34(l, estate) {
  const f = ESTATE_WEALTH34[estate];
  if (!l || !f || l.balance34) return l;
  (l.family || []).forEach((p) => {
    if (!['mother', 'father', 'gmom', 'gdad', 'sibling'].includes(p.role)) return;
    p.wealth = Math.round((p.wealth || 0) * f.w);
    if (p.income) p.income = Math.round(p.income * f.i);
  });
  l.balance34 = estate;
  return l;
}
const newLifeBal34 = newLife;
newLife = function (...args) {
  const estate = typeof histCreating26 !== 'undefined' && histCreating26 ? histCreating26.estate : null;
  const l = newLifeBal34(...args);
  return estate ? estateBalance34(l, estate) : l;
};
