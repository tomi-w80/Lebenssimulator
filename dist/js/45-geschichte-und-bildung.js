'use strict';
/* Version 26, Etappe 4: Geschichte, alternative Geschichte, Bildung und Chroniken im historischen Modus.
 * - Historische Ereignisse mit Folgen für Staatenwelt und Spieler (Pest, Kriege, Reformation, Revolutionen …)
 * - Bekenntnisse ab der Reformation (vereinfacht, nur gut belegte Einführungsjahre) mit Wirkung auf Diplomatie
 *   und Heiraten; ab 1555 bestimmen Herrscher das Bekenntnis ihres Landes
 * - Alternativer Verlauf: statt der realen Ereignisse fiktive, deutlich gekennzeichnete Entwicklungen und
 *   neue Institutionen des Kaisers
 * - Bildung nach Epoche: Pfarr-, Kloster- und Domschulen, Universitäten nach Gründungsjahr, Frauenstudium,
 *   Lehre bei Zunftmeistern vor der Gewerbefreiheit
 * - Abdankung zugunsten des Erben, Firmengründungen in der Familienchronik
 * Alles gilt nur für historische Leben (s.hist26). */

// --- Historische Ereignisse ---
// y: Jahr, to: letztes Jahr (wiederkehrende Folgen), i: Symbol, t: Text, fx: Folgen je Jahr, at: betroffene Gebiete
const HIST_EVENTS26 = [
  { y: 1096, i: '✝️', t: 'Der Erste Kreuzzug beginnt (Aufruf von Papst Urban II. 1095 in Clermont).' },
  {
    y: 1122,
    i: '📜',
    t: 'Wormser Konkordat: Kaiser und Papst beenden den Investiturstreit.',
    fx: { inf: 3 },
    at: 'church',
  },
  {
    y: 1241,
    i: '⚓',
    t: 'Lübeck und Hamburg schließen ein Bündnis – ein Anfang der Hanse.',
    fx: { eco: 5 },
    at: ['luebeck', 'hamburg'],
  },
  {
    y: 1348,
    to: 1350,
    i: '☠️',
    k: 'plague',
    t: 'Die Pest („Schwarzer Tod“) erreicht das Reich. Ein großer Teil der Bevölkerung stirbt.',
    fx: { eco: -4, sat: -6, health: -8 },
  },
  {
    y: 1356,
    i: '📜',
    t: 'Die Goldene Bulle regelt die Königswahl durch sieben Kurfürsten.',
    fx: { inf: 3 },
    at: 'electors',
  },
  { y: 1415, i: '🔥', t: 'Auf dem Konzil von Konstanz wird Jan Hus als Ketzer verbrannt.' },
  {
    y: 1419,
    to: 1436,
    i: '⚔️',
    k: 'war',
    t: 'Die Hussitenkriege beginnen und erschüttern Böhmen und seine Nachbarn.',
    fx: { eco: -2, sat: -2, tr: -3 },
    at: ['bohemia', 'saxony', 'meissen', 'bavaria', 'austria'],
  },
  {
    y: 1495,
    i: '⚖️',
    t: 'Reichstag zu Worms: Ewiger Landfriede und Reichskammergericht.',
    fx: { sat: 2 },
  },
  {
    y: 1517,
    i: '📜',
    k: 'reformation',
    t: 'Martin Luther veröffentlicht in Wittenberg seine 95 Thesen – die Reformation beginnt.',
  },
  {
    y: 1524,
    to: 1525,
    i: '🔥',
    k: 'war',
    t: 'Der Bauernkrieg erfasst Süd- und Mitteldeutschland.',
    fx: { sat: -5, tr: -3, health: -2 },
  },
  {
    y: 1555,
    i: '🕊️',
    k: 'religion',
    t: 'Augsburger Religionsfrieden: Die Landesherren bestimmen das Bekenntnis ihres Landes.',
    fx: { sat: 3 },
  },
  {
    y: 1618,
    to: 1648,
    i: '⚔️',
    k: 'war',
    t: 'Prager Fenstersturz: Der Dreißigjährige Krieg beginnt.',
    fx: { eco: -2, sat: -3, tr: -3, health: -2, plunder: 0.12 },
  },
  {
    y: 1648,
    i: '🕊️',
    t: 'Westfälischer Friede in Münster und Osnabrück; auch das reformierte Bekenntnis wird anerkannt.',
    fx: { sat: 6, eco: 2 },
  },
  {
    y: 1683,
    i: '🛡️',
    t: 'Ein Entsatzheer beendet die osmanische Belagerung Wiens.',
    fx: { inf: 3 },
    at: ['austria'],
  },
  {
    y: 1685,
    i: '🏠',
    t: 'Edikt von Potsdam: Brandenburg nimmt aus Frankreich vertriebene Hugenotten auf.',
    fx: { eco: 3 },
    at: ['brandenburg'],
  },
  {
    y: 1740,
    to: 1748,
    i: '⚔️',
    k: 'war',
    t: 'Der Österreichische Erbfolgekrieg beginnt (mit den Schlesischen Kriegen).',
    fx: { eco: -2, tr: -3 },
    at: ['austria', 'brandenburg', 'bavaria', 'saxony'],
  },
  {
    y: 1756,
    to: 1763,
    i: '⚔️',
    k: 'war',
    t: 'Der Siebenjährige Krieg beginnt.',
    fx: { eco: -2, sat: -2, tr: -4, health: -1 },
    at: ['brandenburg', 'austria', 'saxony', 'hanover'],
  },
  { y: 1789, i: '🇫🇷', t: 'In Frankreich beginnt die Revolution.' },
  { y: 1813, i: '⚔️', t: 'Völkerschlacht bei Leipzig.', fx: { eco: -5, sat: -3 }, at: ['saxony'] },
  { y: 1834, i: '🛃', t: 'Der Deutsche Zollverein tritt in Kraft.', fx: { eco: 3 }, at: 'noaustria' },
  {
    y: 1848,
    i: '✊',
    t: 'Märzrevolution: In der Frankfurter Paulskirche tagt die Nationalversammlung.',
    fx: { sat: -4 },
  },
  {
    y: 1866,
    i: '⚔️',
    t: 'Deutscher Krieg zwischen Preußen und Österreich; der Deutsche Bund zerfällt.',
    fx: { tr: -3 },
  },
  {
    y: 1883,
    i: '🏥',
    t: 'Die gesetzliche Krankenversicherung wird eingeführt (Sozialgesetze bis 1889).',
    fx: { sat: 3 },
  },
  {
    y: 1914,
    to: 1918,
    i: '⚔️',
    k: 'war',
    t: 'Der Erste Weltkrieg beginnt.',
    fx: { eco: -3, sat: -4, tr: -5, health: -3 },
  },
  { y: 1933, i: '⚠️', t: 'Die NSDAP übernimmt die Macht; die Demokratie wird beseitigt.', fx: { sat: -3 } },
  {
    y: 1939,
    to: 1945,
    i: '⚔️',
    k: 'war',
    t: 'Mit dem deutschen Überfall auf Polen beginnt der Zweite Weltkrieg.',
    fx: { eco: -4, sat: -5, tr: -5, health: -3 },
  },
  { y: 1949, i: '🏛️', t: 'Gründung der Bundesrepublik Deutschland und der DDR.' },
  { y: 1961, i: '🧱', t: 'In Berlin wird die Mauer gebaut.' },
  { y: 1989, i: '🎉', t: 'Die Berliner Mauer fällt.', fx: { sat: 5 } },
  { y: 1990, i: '🇩🇪', t: 'Die beiden deutschen Staaten werden wiedervereinigt.', fx: { sat: 3 } },
];

// --- Bekenntnisse (vereinfacht; nur gut belegte Einführungsjahre, sonst „gemischt/ohne Angabe“) ---
const CONF_NAMES26 = { kath: 'Katholisch', luth: 'Lutherisch', ref: 'Reformiert' };
const CONF26 = {
  saxony: [[1539, 'luth']],
  thueringen: [[1525, 'luth']],
  sachsenweimar: [[1525, 'luth']],
  sachsengotha: [[1525, 'luth']],
  sachsenmeiningen: [[1525, 'luth']],
  sachsenaltenburg: [[1525, 'luth']],
  brandenburg: [[1539, 'luth']],
  pfalz: [
    [1556, 'luth'],
    [1563, 'ref'],
  ],
  hessenkassel: [
    [1526, 'luth'],
    [1605, 'ref'],
  ],
  hessendarmstadt: [[1526, 'luth']],
  wuerttemberg: [[1534, 'luth']],
  hanover: [[1527, 'luth']],
  braunschweig: [[1568, 'luth']],
  mecklenburg: [[1549, 'luth']],
  mecklenburgstrelitz: [[1549, 'luth']],
  pommern: [[1534, 'luth']],
  anhalt: [
    [1534, 'luth'],
    [1596, 'ref'],
  ],
  ansbach: [[1528, 'luth']],
  bayreuth: [[1528, 'luth']],
  lippe: [
    [1538, 'luth'],
    [1605, 'ref'],
  ],
  quedlinburg: [[1539, 'luth']],
  gandersheim: [[1568, 'luth']],
  nuernberg: [[1525, 'luth']],
  frankfurt: [[1533, 'luth']],
  ulm: [[1531, 'luth']],
  luebeck: [[1531, 'luth']],
  hamburg: [[1529, 'luth']],
  goslar: [[1528, 'luth']],
  regensburgstadt: [[1542, 'luth']],
  bohemia: [[1620, 'kath']],
  austria: [[1517, 'kath']],
  tirol: [[1517, 'kath']],
  steiermark: [[1517, 'kath']],
  kaernten: [[1517, 'kath']],
  bavaria: [[1517, 'kath']],
  liechtenstein: [[1517, 'kath']],
  hohenzollernsig: [[1517, 'kath']],
  koelnstadt: [[1517, 'kath']],
  aachen: [[1517, 'kath']],
  // Gemischt oder wechselnd: keine Angabe
  magdeburg: [],
  halberstadt: [],
  bremenstift: [],
  osnabrueck: [],
};
function confOf26(l, id) {
  const st = l.hist26.w.t[id],
    y = histYear26(l);
  if (y < 1517) return null;
  if (st?.conf26) return st.conf26;
  if (id in CONF26) return byYear(CONF26[id], y)?.[1] || null;
  const t = terrAt26(id, y);
  return t && typeOf26(t).group === 'church' ? 'kath' : null;
}
function myConf26(l) {
  if (histYear26(l) < 1517) return null;
  return l.hist26.conf26 || (l.hist26.terr ? confOf26(l, l.hist26.terr) : null);
}
// Gleiches Bekenntnis verbindet, ein anderes belastet – nur wenn beide bekannt sind.
function confBonus26(l, id) {
  const a = myConf26(l),
    b = confOf26(l, id);
  if (!a || !b) return 0;
  return a === b ? 1 : -1;
}

// --- Jahreslauf der Geschichte ---
function eventTargets26(l, at) {
  const y = histYear26(l),
    ids = Object.keys(l.hist26.w.t).filter((id) => terrAt26(id, y));
  if (!at) return ids;
  if (Array.isArray(at)) return ids.filter((id) => at.includes(id));
  if (at === 'church') return ids.filter((id) => typeOf26(terrAt26(id, y)).group === 'church');
  if (at === 'electors') return ids.filter((id) => isElector26(id, y));
  if (at === 'noaustria')
    return ids.filter((id) => !['austria', 'tirol', 'steiermark', 'kaernten', 'bohemia'].includes(id));
  return ids;
}
function applyEvent26(l, e, year) {
  const h = l.hist26,
    fx = e.fx || {},
    targets = eventTargets26(l, e.at),
    mine = new Set([h.terr, ...(h.unions26 || [])]);
  for (const id of targets) {
    const st = h.w.t[id];
    if (!st) continue;
    if (fx.eco) st.eco = clamp(st.eco + fx.eco);
    if (fx.sat) st.sat = clamp(st.sat + fx.sat);
    if (fx.inf) st.inf = clamp(st.inf + fx.inf);
    if (fx.tr && st.tr > 0) st.tr = Math.round(st.tr * (1 + fx.tr / 100));
  }
  // Der Spieler ist betroffen, wenn das Ereignis überall gilt oder sein Land trifft.
  const hit = !e.at || targets.some((id) => mine.has(id));
  if (!hit) return false;
  if (fx.health) {
    l.health = clamp(l.health + fx.health);
    for (const p of l.family) if (p.alive && p.age > 50) p.health = clamp((p.health ?? 80) + fx.health);
  }
  if (fx.plunder && !rulesAny26(l) && l.cash > 0 && Math.random() < fx.plunder) {
    const lost = round2(l.cash * 0.15);
    l.cash = round2(l.cash - lost);
    addLog(l, '🔥 Durchziehende Truppen plündern: Du verlierst ' + fmt(lost) + '.', 'Geschichte', 'bad');
  }
  return true;
}
function histEventsYear26(l, year) {
  const h = l.hist26,
    done = (h.ev26 ||= []);
  if (h.alt) return altYear26(l, year);
  for (const e of HIST_EVENTS26) {
    if (year < e.y || year > (e.to || e.y)) continue;
    const key = e.y + ':' + e.i;
    const first = year === e.y && !done.includes(key);
    if (first) {
      done.push(key);
      chron26(l, e.i, e.t);
      if (e.fx || e.k)
        addLog(l, e.i + ' ' + e.t, 'Geschichte', e.k === 'war' || e.k === 'plague' ? 'bad' : 'normal');
      if (e.k === 'reformation')
        chron26(
          l,
          '⛪',
          'Glaubensfragen spalten das Reich – Bekenntnisse beeinflussen nun Bündnisse und Ehen.',
        );
    }
    if (e.fx && (first || (e.to && year > e.y))) applyEvent26(l, e, year);
    if (e.to && year === e.to && year > e.y && !done.includes(key + ':end')) {
      done.push(key + ':end');
      chron26(
        l,
        '🕊️',
        e.k === 'plague' ? 'Die Pestwelle ist vorüber.' : 'Der Krieg ist zu Ende (' + e.to + ').',
      );
    }
  }
  if (done.length > 200) done.splice(0, done.length - 200);
}

// --- Alternativer Verlauf: fiktive, gekennzeichnete Entwicklungen ---
const FICTION26 = [
  (l, a) => ({
    t: shortName26(a.n) + ' erlebt einen wirtschaftlichen Aufschwung und gewinnt an Einfluss.',
    fx: { eco: 15, inf: 8 },
    id: a.id,
  }),
  (l, a) => ({ t: 'In ' + a.c + ' wird eine neue Universität gegründet.', fx: { eco: 3, sat: 4 }, id: a.id }),
  (l, a) => ({
    t: 'Missernte ' + inTerr26(a.n) + ': Die Bevölkerung leidet.',
    fx: { sat: -8, eco: -4 },
    id: a.id,
  }),
  (l, a, b) => ({
    t: 'Ein Grenzstreit zwischen ' + a.n + ' und ' + b.n + ' wird vor dem Reichstag beigelegt.',
    fx: { sat: 2 },
    id: a.id,
  }),
  (l, a) => ({
    t: 'Die Reichsstädte um ' + a.c + ' gründen einen neuen Handelsbund.',
    fx: { eco: 6 },
    id: a.id,
  }),
  (l, a) => ({
    t: 'Reformbewegung ' + inTerr26(a.n) + ': Eine Landesversammlung erhält mehr Rechte.',
    fx: { sat: 6, inf: -3 },
    id: a.id,
  }),
];
function altYear26(l, year) {
  const h = l.hist26,
    w = h.w,
    done = (h.ev26 ||= []);
  if (w.emp && year >= 1806 && h.start < 1806 && !done.includes('alt:1806')) {
    done.push('alt:1806');
    altChron26(l, '🦅', 'Das Heilige Römische Reich besteht über 1806 hinaus fort.');
  }
  if (Math.random() >= 0.1) return;
  const ids = Object.keys(w.t).filter((id) => terrAt26(id, histYear26(l)));
  if (ids.length < 2) return;
  const a = terrAt26(pick(ids), histYear26(l)),
    b = terrAt26(pick(ids.filter((x) => x !== a.id)), histYear26(l)),
    ev = pick(FICTION26)(l, a, b),
    st = w.t[ev.id];
  for (const [k, v] of Object.entries(ev.fx)) st[k] = clamp(st[k] + v);
  altChron26(l, '🎭', ev.t);
}
function altChron26(l, icon, text, own = false) {
  const t = 'Fiktiv: ' + text;
  chron26(l, icon, t, own);
  (l.hist26.alt26 ||= []).unshift({ y: eraYear(l), t: text });
  if (l.hist26.alt26.length > 100) l.hist26.alt26.length = 100;
}
const ALT_INSTITUTIONS26 = [
  {
    k: 'court',
    n: 'Ständiges Reichsgericht',
    d: 'Streitigkeiten zwischen Ständen werden schneller entschieden.',
    cost: 0.6,
    sup: 6,
  },
  { k: 'bank', n: 'Reichsbank', d: 'Eine gemeinsame Bank stützt die Reichsfinanzen.', cost: 0.8, fin: 1.2 },
  {
    k: 'parliament',
    n: 'Reichsparlament',
    d: 'Gewählte Vertreter beraten neben dem Reichstag.',
    cost: 0.5,
    sup: 10,
  },
  {
    k: 'academy',
    n: 'Reichsakademie der Wissenschaften',
    d: 'Gelehrte aus allen Ländern forschen gemeinsam.',
    cost: 0.4,
    rep: 6,
  },
  {
    k: 'school',
    n: 'Reichsschulordnung',
    d: 'Gemeinsame Regeln für Schulen im ganzen Reich.',
    cost: 0.5,
    sat: 4,
  },
];
function altInstitutions26() {
  const h = s.hist26;
  if (!h.alt || !amEmperor26(s)) return '';
  const e = h.w.emp,
    built = h.inst26 || [],
    inc = typeof reichIncome26 === 'function' ? reichIncome26(s) : 0;
  return (
    '<h3>🎭 Neue Institutionen (fiktiv)</h3><p class="small">Im alternativen Verlauf kannst du das Reich umbauen. Alles hier ist erfunden.</p><div class="list26">' +
    ALT_INSTITUTIONS26.map((x) =>
      btn(
        x.n + (built.includes(x.k) ? ' ✓' : ' · ' + money26(Math.round(inc * x.cost))),
        "altInstitution26('" + x.k + "')",
        'secondary',
        built.includes(x.k) || (e.fin || 0) < inc * x.cost || !!s.used.inst26,
      ),
    ).join('') +
    '</div>'
  );
}
function altInstitution26(k) {
  const h = s.hist26,
    x = ALT_INSTITUTIONS26.find((q) => q.k === k),
    e = h.w.emp;
  if (!x || !h.alt || !amEmperor26(s) || (h.inst26 || []).includes(k) || s.used.inst26) return;
  const cost = Math.round(reichIncome26(s) * x.cost);
  if ((e.fin || 0) < cost) return;
  e.fin = Math.round(e.fin - cost);
  if (x.sup) e.sup = clamp((e.sup || 50) + x.sup);
  if (x.rep) e.rep = clamp((e.rep || 50) + x.rep);
  if (x.sat) for (const st of Object.values(h.w.t)) st.sat = clamp(st.sat + x.sat);
  (h.inst26 ||= []).push(k);
  s.used.inst26 = true;
  altChron26(s, '🏛️', 'Gründung: ' + x.n + '. ' + x.d, true);
  (h.rt ||= []).unshift({
    y: eraYear(s),
    n: 'Fiktiv: ' + x.n,
    i: '🎭',
    ok: true,
    res: null,
    mine: null,
    by: true,
  });
  kaiserhofModal26();
  finish(x.n + ' gegründet.');
}
if (typeof kaiserhofModal26 === 'function') {
  const kaiserhofModalHist26 = kaiserhofModal26;
  kaiserhofModal26 = function () {
    const extra = altInstitutions26(),
      base = modal;
    if (!extra) return kaiserhofModalHist26();
    modal = function (title, content, opts) {
      const at = content.lastIndexOf('<div class="button-row">');
      return base(title, at >= 0 ? content.slice(0, at) + extra + content.slice(at) : content + extra, opts);
    };
    try {
      return kaiserhofModalHist26();
    } finally {
      modal = base;
    }
  };
}
function altModal26() {
  const h = s.hist26;
  if (!h.alt) return;
  const list = h.alt26 || [];
  modal(
    'Alternativer Verlauf',
    '<p class="era-note">🎭 Dieser Spielverlauf ist ab ' +
      h.start +
      ' fiktiv. Staaten und Staatsform bleiben beim Startjahr, deine Entscheidungen und erfundene Ereignisse verändern die Geschichte.</p>' +
      ((h.inst26 || []).length
        ? '<h3>Neue Institutionen</h3><p class="small">' +
          h.inst26.map((k) => esc(ALT_INSTITUTIONS26.find((x) => x.k === k)?.n || k)).join(', ') +
          '</p>'
        : '') +
      '<h3>Abweichungen von der Geschichte</h3>' +
      (list.length
        ? '<ol class="chron26">' +
          list
            .slice(0, 60)
            .map((e) => '<li><b>' + e.y + '</b> ' + esc(e.t) + '</li>')
            .join('') +
          '</ol>'
        : '<p class="small">Noch keine Abweichungen.</p>') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}

// --- Bekenntnis des eigenen Landes (ab 1555 durch den Landesherrn) ---
function confModal26() {
  const h = s.hist26,
    y = histYear26(s);
  if (y < 1517) return;
  const ruler = iRule26(s) && !underRegency26(s) && y >= 1555,
    cur = myConf26(s),
    land = h.terr ? confOf26(s, h.terr) : null;
  modal(
    'Bekenntnis',
    '<p>Dein Bekenntnis: <b>' +
      esc(CONF_NAMES26[cur] || 'ohne Angabe') +
      '</b>' +
      (h.terr ? ' · Land: ' + esc(CONF_NAMES26[land] || 'gemischt / ohne Angabe') : '') +
      '</p><p class="small">' +
      (ruler
        ? 'Seit dem Augsburger Religionsfrieden bestimmt der Landesherr das Bekenntnis seines Landes. Ein Wechsel belastet die Zufriedenheit und die Beziehungen zu Häusern des bisherigen Glaubens.'
        : y < 1555
          ? 'Das Bekenntnis des Landes bestimmt vorerst die Obrigkeit. Ab 1555 entscheidet der Landesherr.'
          : 'Das Bekenntnis bestimmt dein Landesherr.') +
      (y < 1648 ? ' Das reformierte Bekenntnis ist erst seit 1648 reichsrechtlich anerkannt.' : '') +
      '</p><p class="small">Gleiches Bekenntnis erleichtert Bündnisse und Ehen, ein anderes erschwert sie.</p><div class="list26">' +
      (ruler
        ? Object.entries(CONF_NAMES26)
            .map(([k, n]) =>
              btn(
                n + (cur === k ? ' ✓' : ''),
                "setConf26('" + k + "')",
                cur === k ? 'primary' : 'secondary',
                cur === k,
              ),
            )
            .join('')
        : '') +
      '</div><div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function setConf26(k) {
  const h = s.hist26,
    y = histYear26(s);
  if (!CONF_NAMES26[k] || !iRule26(s) || underRegency26(s) || y < 1555 || myConf26(s) === k) return;
  const before = myConf26(s),
    st = h.w.t[h.terr];
  st.conf26 = k;
  h.conf26 = k;
  if (before) {
    st.sat = clamp(st.sat - 10);
    for (const id of Object.keys(h.w.t)) {
      const c = confOf26(s, id);
      if (id !== h.terr && c === before) h.w.t[id].rel = clamp(h.w.t[id].rel - 6, -100, 100);
      if (id !== h.terr && c === k) h.w.t[id].rel = clamp(h.w.t[id].rel + 4, -100, 100);
    }
  }
  chron26(
    s,
    '⛪',
    'Bekenntniswechsel: ' + myTerr26(s).n + ' wird ' + CONF_NAMES26[k].toLowerCase() + '.',
    true,
  );
  confModal26();
  finish('Neues Bekenntnis: ' + CONF_NAMES26[k] + '.');
}
// Bekenntnis wirkt auf Heiratsaussichten und Diplomatie.
if (typeof matchCheck26 === 'function') {
  const matchCheckHist26 = matchCheck26;
  matchCheck26 = function (l, c) {
    const r = matchCheckHist26(l, c);
    if (!c.tid) return r;
    const b = confBonus26(l, c.tid);
    if (b) {
      r.checks.splice(4, 0, [
        'Bekenntnis',
        b > 0 ? 'gleiches Bekenntnis' : 'anderes Bekenntnis – erschwert die Ehe',
        b > 0 ? 'ok' : 'warn',
      ]);
      if (!r.blocked) r.chance = Math.round(clamp(r.chance + (b > 0 ? 5 : -15), 5, 95));
    }
    return r;
  };
}
if (typeof diplomacy26 === 'function') {
  const diplomacyHist26 = diplomacy26;
  diplomacy26 = function (tid, k, force) {
    const st = s.hist26?.w.t[tid],
      before = st?.rel;
    const r = diplomacyHist26(tid, k, force);
    if (st && st.rel !== before) st.rel = clamp(st.rel + confBonus26(s, tid) * 2, -100, 100);
    return r;
  };
}

// --- Abdankung ---
function abdicationHeir26(l) {
  const t = myTerr26(l);
  if (!t || !iRule26(l) || underRegency26(l) || !hereditary26(t)) return null;
  const law = lawOf26(l, t),
    kids = l.family.filter((p) => p.role === 'child' && p.alive && p.age >= 18).sort((a, b) => b.age - a.age);
  return kids.find((p) => p.gender === 'm') || (law === 'semi' ? kids[0] : null) || null;
}
function abdicateModal26() {
  const heir = abdicationHeir26(s),
    t = myTerr26(s);
  if (!heir) return toast('Abdanken kannst du nur zugunsten eines volljährigen, erbberechtigten Kindes.');
  modal(
    'Abdanken?',
    '<p>Du legst die Herrschaft über ' +
      esc(t.n) +
      ' nieder. ' +
      esc(heir.name) +
      ' wird ' +
      esc(rulerTitle26(t, heir.gender, histYear26(s))) +
      '. Dein Privatvermögen, deine Schlösser und Länder in Personalunion behältst du.</p>' +
      (amEmperor26(s)
        ? '<p class="small">Die Kaiserwürde ist nicht erblich: Es folgt eine Königswahl.</p>'
        : '') +
      '<div class="button-row">' +
      btn('Abdanken', 'abdicate26()', 'danger') +
      btn('Abbrechen', 'myRealmModal26()', 'secondary') +
      '</div>',
  );
}
function abdicate26() {
  const h = s.hist26,
    heir = abdicationHeir26(s),
    t = myTerr26(s);
  if (!heir || !t) return;
  const st = h.w.t[h.terr],
    title = rulerTitle26(t, s.gender, histYear26(s)),
    year = eraYear(s);
  st.r = {
    fam: heir.id,
    snap: { n: heir.name.split(' ')[0], g: heir.gender, b: year - heir.age, h: h.house },
  };
  st.since = year;
  heir.job = rulerTitle26(t, heir.gender, histYear26(s));
  h.role = 'subject';
  h.former = 'ehemals ' + title;
  h.abdicated26 = year;
  chron26(
    s,
    '👑',
    'Abdankung: ' + s.name + ' legt die Herrschaft nieder. ' + heir.name + ' folgt als ' + heir.job + '.',
    true,
  );
  if (typeof empCheck26 === 'function') empCheck26(s);
  forceClose();
  finish('Du hast abgedankt.');
}
if (typeof myRealmModal26 === 'function') {
  const myRealmModalHist26 = myRealmModal26;
  myRealmModal26 = function () {
    const base = modal,
      extra =
        '<h3>Thronfolge</h3><div class="button-row">' +
        btn('👑 Abdanken', 'abdicateModal26()', 'secondary', !abdicationHeir26(s)) +
        '</div>';
    modal = function (title, content, opts) {
      const at = content.lastIndexOf('<div class="button-row">');
      return base(title, at >= 0 ? content.slice(0, at) + extra + content.slice(at) : content + extra, opts);
    };
    try {
      return myRealmModalHist26();
    } finally {
      modal = base;
    }
  };
}
// Generationswechsel: Übernimmt man das Leben eines Kindes, das selbst schon regiert (z. B. nach einer
// Abdankung oder einer Erbschaft), regiert man dessen Länder nun selbst.
const continueChildGesch26 = continueChild;
continueChild = function (pid) {
  const old = s;
  const r = continueChildGesch26(pid);
  if (s === old || !s?.hist26?.w) return r;
  const h = s.hist26;
  for (const id of Object.keys(h.w.t)) {
    const st = h.w.t[id];
    if (st.r?.fam !== pid) continue;
    st.r = { me: true };
    if (id === h.terr || !h.terr || !myTerr26(s)) {
      h.terr = id;
      h.role = 'ruler';
      delete h.former;
    } else if (!(h.unions26 ||= []).includes(id)) h.unions26.push(id);
    if (s.age < 18 && st.rg) h.regent = { n: st.rg.n, until: st.rg.until };
    delete st.rg;
  }
  delete h.abdicated26;
  return r;
};

// --- Bildung nach Epoche ---
ERA_SCHOOLS.unshift({
  until: 1400,
  primary: 'Pfarr- oder Klosterschule',
  secondary: 'Dom- oder Stiftsschule',
  exam: 'Abschluss der Domschule',
});
// Ab wann Studiengänge in Deutschland üblich sind (vereinfacht).
Object.assign(STUDY_FROM, {
  teacher: 1810, // Prüfung für das höhere Lehramt in Preußen
  primary: 1920, // Volksschullehrer zuvor in Seminaren
  economy: 1898, // erste Handelshochschulen
  architecture: 1799, // Bauakademie Berlin
  music: 1843, // Konservatorium Leipzig
  acting: 1905,
  pharmacy: 1875,
  pharmacy23: 1875,
});
// [Name, gegründet, geschlossen]
const HIST_UNIS26 = [
  ['Prag', 1348],
  ['Wien', 1365],
  ['Heidelberg', 1386],
  ['Köln', 1388, 1798],
  ['Erfurt', 1392, 1816],
  ['Leipzig', 1409],
  ['Rostock', 1419],
  ['Greifswald', 1456],
  ['Freiburg', 1457],
  ['Basel', 1460],
  ['Ingolstadt', 1472, 1800],
  ['Trier', 1473, 1798],
  ['Mainz', 1477, 1798],
  ['Tübingen', 1477],
  ['Wittenberg', 1502, 1817],
  ['Frankfurt (Oder)', 1506, 1811],
  ['Marburg', 1527],
  ['Königsberg', 1544, 1945],
  ['Jena', 1558],
  ['Helmstedt', 1576, 1810],
  ['Würzburg', 1582],
  ['Gießen', 1607],
  ['Kiel', 1665],
  ['Halle', 1694],
  ['Breslau', 1702, 1945],
  ['Göttingen', 1737],
  ['Erlangen', 1743],
  ['Landshut', 1800, 1826],
  ['Berlin', 1810],
  ['Bonn', 1818],
  ['München', 1826],
  ['Straßburg', 1872, 1918],
  ['Frankfurt am Main', 1914],
  ['Hamburg', 1919],
  ['Köln', 1919],
  ['Mainz', 1946],
];
const FOREIGN_UNIS26 = [
  ['Bologna', 1088],
  ['Paris', 1200],
  ['Padua', 1222],
];
const histUniOn26 = (l) => isHist26(l) && histYear26(l) < 1950;
function unisAt26(y) {
  const home = HIST_UNIS26.filter(([, a, b]) => y >= a && (!b || y < b)).map(([n]) => n);
  return home.length ? home : FOREIGN_UNIS26.filter(([, a]) => y >= a).map(([n]) => n + ' (Ausland)');
}
const womenStudy26 = (l) => !isHist26(l) || l.gender !== 'w' || histYear26(l) >= 1900;
const universityReadyHist26 = universityReady;
universityReady = function () {
  if (histUniOn26(s) && (!womenStudy26(s) || !unisAt26(histYear26(s)).length)) return false;
  return universityReadyHist26();
};
const universityPageHist26 = universityPage;
universityPage = function () {
  const html = universityPageHist26();
  if (!histUniOn26(s)) return html;
  const y = histYear26(s),
    list = unisAt26(y),
    cur = s.hist26.uni26 && list.includes(s.hist26.uni26) ? s.hist26.uni26 : list[0];
  const card =
    '<div class="card"><h2>🏛️ Universitäten im Jahr ' +
    y +
    '</h2>' +
    (!list.length
      ? '<p>Es gibt noch keine Universität. Gelehrt wird an Dom- und Klosterschulen.</p>'
      : (list[0].includes('Ausland')
          ? '<p class="small">Im Reich gibt es noch keine Universität. Wer studieren will, geht ins Ausland.</p>'
          : '') +
        '<p class="small">Studienort wählen:</p>' +
        chips26x(
          list.map((n) => [n, n]),
          cur,
          'pickUni26',
        )) +
    (!womenStudy26(s)
      ? '<p class="era-note">Frauen werden erst ab 1900 an deutschen Universitäten zugelassen (zuerst in Baden, 1908 in Preußen).</p>'
      : '') +
    '<p class="small">Gründungsjahre nach historischen Daten; Studiengänge und Abschlüsse sind vereinfacht.</p></div>';
  const at = html.indexOf('<div class="card">');
  return at >= 0 ? html.slice(0, at) + card + html.slice(at) : card + html;
};
function pickUni26(name) {
  if (!histUniOn26(s) || !unisAt26(histYear26(s)).includes(name)) return;
  s.hist26.uni26 = name;
  finish('Studienort: ' + name.replace(' (Ausland)', ''));
}
// Im historischen Modus wählt man im Studiendialog nur Universitäten, die es im Spieljahr gibt.
const uniName26 = (n) => n.replace(' (Ausland)', '');
const uniCitiesHist26 = uniCities;
uniCities = function (l = s) {
  if (!histUniOn26(l)) return uniCitiesHist26(l);
  const list = unisAt26(histYear26(l)).map(uniName26),
    pick = l.hist26.uni26 && uniName26(l.hist26.uni26);
  return list.length ? [...new Set([...(list.includes(pick) ? [pick] : []), ...list])] : uniCitiesHist26(l);
};
// Der Hinweis auf heutige öffentliche Hochschulen passt nicht zu historischen Universitäten.
const studyModalHist26 = studyModal;
studyModal = function (jid, t) {
  const r = studyModalHist26(jid, t);
  const box = $('#dialogs');
  if (
    t === 'study' &&
    histUniOn26(s) &&
    box?.innerHTML.includes('Öffentliche Universität: Im deutschen Spielmodell')
  )
    box.innerHTML = box.innerHTML
      .split('Öffentliche Universität: Im deutschen Spielmodell')
      .join('Universität ' + histYear26(s) + ': Im Spielmodell');
  return r;
};
const startStudyHist26 = startStudy;
startStudy = function (jid, t) {
  const r = startStudyHist26(jid, t);
  const st = s.study;
  if (histUniOn26(s) && st?.kind === 'university' && /^Öffentliche Universität /.test(st.institution || '')) {
    const old = st.institution,
      list = uniCities(s),
      name = list.includes(st.universityCity) ? st.universityCity : list[0];
    st.universityCity = name;
    st.institution = 'Universität ' + name;
    const box = $('#dialogs');
    if (box?.innerHTML.includes(esc(old)))
      box.innerHTML = box.innerHTML.split(esc(old)).join(esc(st.institution));
    for (const e of s.log || [])
      if (e.text?.includes('immatrikuliert')) {
        e.text = e.text.replace(/Universität in [^.]+\./, 'Universität ' + name + '.');
        break;
      }
  }
  return r;
};
// Vor der Gewerbefreiheit (1869) lernt man ein Handwerk als Lehrling bei einem Zunftmeister.
const eraTextHist26 = eraText;
eraText = function (l, text) {
  let t = eraTextHist26(l, text);
  if (typeof t !== 'string' || !isHist26(l) || histYear26(l) >= 1869) return t;
  return t
    .replace(/\bAusbildungsplätze\b/g, 'Lehrstellen bei Zunftmeistern')
    .replace(/\bAuszubildende\/r\b/g, 'Lehrling')
    .replace(/^Ausbildung: /, 'Lehre: ');
};

// --- Chroniken: Firmengründungen ---
function chronicleYear26(l) {
  const h = l.hist26;
  if (l.company?.name && h.comp26 !== l.company.name) {
    h.comp26 = l.company.name;
    chron26(l, '🏭', 'Gründung eines Unternehmens: ' + l.company.name + '.', true);
  }
}

// --- Jahreswechsel ---
const histYearAdvanceGesch26 = histYearAdvance26;
histYearAdvance26 = function (l) {
  const h = l.hist26;
  if (!h?.w) return histYearAdvanceGesch26(l);
  const from = h.w.y;
  histYearAdvanceGesch26(l);
  for (let y = from + 1; y <= h.w.y; y++) histEventsYear26(l, y);
  if (h.w.y !== from) chronicleYear26(l);
};

// --- Oberfläche ---
const realmViewGesch26 = realmView26;
realmView26 = function () {
  const html = realmViewGesch26(),
    h = s.hist26,
    y = histYear26(s),
    items = [];
  if (y >= 1517)
    items.push(
      simpleItem('⛪', 'Bekenntnis', CONF_NAMES26[myConf26(s)] || 'gemischt / ohne Angabe', 'confModal26()'),
    );
  if (h.alt)
    items.push(
      simpleItem(
        '🎭',
        'Alternativer Verlauf',
        (h.alt26 || []).length + ' fiktive Abweichungen',
        'altModal26()',
      ),
    );
  if (!items.length) return html;
  const group = simpleGroup('Glaube und Geschichte', items.join('')),
    at = html.indexOf('<section class="simple-group"><h2>Staatenwelt');
  return at > 0 ? html.slice(0, at) + group + html.slice(at) : html + group;
};
const terrModalGesch26 = terrModal26;
terrModal26 = function (id) {
  const c = isHist26(s) ? confOf26(s, id) : null,
    base = modal;
  if (!isHist26(s) || histYear26(s) < 1517) return terrModalGesch26(id);
  modal = function (title, content, opts) {
    const note =
      '<p class="small">⛪ Bekenntnis (vereinfacht): ' +
      esc(CONF_NAMES26[c] || 'gemischt / ohne Angabe') +
      '</p>';
    const at = content.indexOf('<h3>');
    return base(title, at >= 0 ? content.slice(0, at) + note + content.slice(at) : content + note, opts);
  };
  try {
    return terrModalGesch26(id);
  } finally {
    modal = base;
  }
};
