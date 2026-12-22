/* Version 26 „Zeitalter der Kaiser und Dynastien“ – historischer Modus.
 *
 * Ein historisches Leben (`l.hist26`) ist ein eigener Spielmodus neben dem normalen Leben und den
 * fiktiven Königshäusern (`l.royal`, unverändert). Es nutzt den Epochen-Modus aus Version 25
 * (Kalender, Währung, Berufe, Erfindungen) und ergänzt:
 * - eine Staatenwelt aus historischen Territorien (Daten: js/41-reich-daten.js) mit Spielfiguren
 *   als Herrschern, eigener Staatskasse, Wirtschaft, Zufriedenheit und Thronfolge;
 * - Stände, Titel, Erbfolge und Regentschaft;
 * - eine eigene Herrschaft mit getrennter Staatskasse und Zivilliste;
 * - Hofchronik und Reichschronik;
 * - einen historisch orientierten Verlauf (Gebiete, Häuser und Staatsformen ändern sich mit den
 *   Jahreszahlen) oder einen alternativen, ausdrücklich fiktiven Verlauf (die Welt bleibt beim
 *   Startjahr stehen und verändert sich nur durch das Spiel).
 *
 * Alle Geldwerte der Staatenwelt sind in heutiger Kaufkraft gespeichert und werden mit `price`
 * in der Währung der Zeit angezeigt.
 */

let histCreating26 = null; // Startdaten während der Erstellung eines historischen Lebens

// --- Daten aufbereiten ---
const HIST_DEF26 = {};
for (const [id, w, lat, lon, o, rows] of HIST_TERRITORIES26) {
  let cur = {};
  const list = rows.map(([y, t, n, h, c]) => {
    if (t === 'gone') return { y, t: 'gone' };
    cur = { y, t: t ?? cur.t, n: n ?? cur.n, h: h ?? cur.h, c: c ?? cur.c };
    return cur;
  });
  HIST_DEF26[id] = { id, w, lat, lon, o: o || {}, rows: list };
}
// Herrschaftsübergänge, bei denen der Herrscher das neue Gebiet mitregiert (Vereinigung).
const HIST_UNION26 = new Set(['pfalz', 'meissen', 'thueringen']);
const HIST_BURGHERS26 = [
  'Becker',
  'Krämer',
  'Weber',
  'Hoffmann',
  'Wagner',
  'Richter',
  'Schäfer',
  'Koch',
  'Bauer',
  'Vogt',
  'Lange',
  'Brandt',
  'Seiler',
  'Gerber',
];

const isHist26 = (l) => !!l?.hist26;
const histYear26 = (l) => (l?.hist26?.alt ? Math.min(eraYear(l), l.hist26.start) : eraYear(l));
// "im Herzogtum …", "in der Grafschaft …", "in der Freien Reichsstadt …".
const FEM_TERR26 =
  /^(Mark|Pfalzgrafschaft|Kurpfalz|Grafschaft|Markgrafschaft|Landgrafschaft|Herrschaft|Reichsabtei|Reichsstadt|Freie)\b/;
const NEUT_TERR26 =
  /^(Herzogtum|Königreich|Erzherzogtum|Kurfürstentum|Erzstift|Großherzogtum|Fürstentum|Reichsstift|Hochstift|Fürststift|Reichsland|Kaiserreich|Bistum|Erzbistum)\b/;
function inTerr26(n) {
  if (NEUT_TERR26.test(n)) return 'im ' + n;
  if (FEM_TERR26.test(n)) return 'in der ' + n.replace(/^Freie /, 'Freien ');
  return 'in ' + n;
}
// Name eines Gebiets, auch wenn es im Jahr schon aufgelöst ist (letzter bekannter Name).
function terrName26(id, year) {
  const t = terrAt26(id, year);
  if (t) return t.n;
  const rows = HIST_DEF26[id]?.rows || [];
  return (rows.filter((r) => r.y <= year).pop() || rows[0])?.n || id;
}
function terrAt26(id, year) {
  const d = HIST_DEF26[id];
  if (!d) return null;
  if (d.o.end && year >= d.o.end[0]) return null;
  let row = null;
  for (const r of d.rows) if (r.y <= year) row = r;
  if (!row || row.t === 'gone') return null;
  return { ...row, id, w: d.w };
}
const activeTerrs26 = (year) => Object.keys(HIST_DEF26).filter((id) => terrAt26(id, year));
function electorsAt26(year) {
  return byYear(HIST_ELECTORS26, year)?.[1] || [];
}
const isElector26 = (id, year) => electorsAt26(year).includes(id);
const typeOf26 = (t) => HIST_TYPES26[t?.t] || HIST_TYPES26.county;
const hereditary26 = (t) => ['salic', 'semi'].includes(typeOf26(t).law);
const lawOf26 = (l, t) => {
  if (!hereditary26(t)) return typeOf26(t).law;
  const own = l?.hist26?.law30?.[t.id]; // V30: selbst erlassenes Erbfolgegesetz
  if (own) return own;
  if (l?.hist26?.alt) return 'semi'; // alternativer Verlauf: Töchter erben, wenn kein Sohn lebt
  return HIST_DEF26[t.id]?.o.law || typeOf26(t).law;
};

// V30: Reihenfolge der Erben nach Erbfolgegesetz (Liste: Älteste zuerst).
// salic: nur Söhne · semi: Söhne, dann Töchter · absolute: ältestes Kind, gleich ob Sohn oder Tochter.
function heirOrder30(list, law, g = (p) => p.gender ?? p.g) {
  if (law === 'absolute') return [...list];
  const m = list.filter((p) => g(p) === 'm');
  return law === 'semi' ? [...m, ...list.filter((p) => g(p) !== 'm')] : m;
}
const firstHeir30 = (list, law, g) => heirOrder30(list, law, g)[0] || null;

// „Kurfürstentum Sachsen“ → „Sachsen“, „Kurpfalz“ → „der Pfalz“.
function shortName26(name) {
  if (/^Kurpfalz-Bayern/.test(name)) return 'Pfalz-Bayern';
  if (/^Kurpfalz/.test(name) || /^Pfalzgrafschaft bei Rhein/.test(name)) return 'der Pfalz';
  if (/^Mark (Brandenburg|Meißen|Österreich)/.test(name)) return name.slice(5);
  return name.replace(
    /^(Freie und Hansestadt|Freie Hansestadt|Freie Reichsstadt|Freie Stadt|Reichsstadt|Reichsstift|Reichsabtei|Fürststift|Fürstabtei|Hochstift|Erzstift|Kurerzkanzlerstaat|Kurfürstentum|Königreich|Kaisertum|Erzherzogtum|Großherzogtum|Herzogtum|Markgrafschaft|Landgrafschaft|Fürstentum|Grafschaft|Herrschaft|Freistaat|Volksstaat|Republik|Reichsland|Land)\s+/,
    '',
  );
}
function rulerTitle26(t, g, year) {
  if (!t) return '';
  const k = g === 'w' ? 1 : 0,
    type = typeOf26(t);
  let title = type.title[k];
  if (t.id === 'brandenburg' && t.t === 'kingdom')
    return (k ? 'Königin' : 'König') + (year < 1772 ? ' in Preußen' : ' von Preußen');
  if (HIST_DEF26[t.id]?.o.fem && t.t === 'abbey') title = 'Fürstäbtissin';
  if (isElector26(t.id, year) && !['kingdom', 'empire'].includes(t.t) && type.group !== 'church')
    title = k ? 'Kurfürstin' : 'Kurfürst';
  if (isElector26(t.id, year) && type.group === 'church')
    title = t.t === 'archbishopric' ? 'Kurfürst und Erzbischof' : 'Kurfürst';
  return title + ' von ' + shortName26(t.n);
}
function heirTitle26(t, g, year) {
  const k = g === 'w' ? 1 : 0,
    type = typeOf26(t);
  if (!type.heir) return '';
  if (isElector26(t.id, year) && !['kingdom', 'empire'].includes(t.t))
    return (k ? 'Kurprinzessin' : 'Kurprinz') + ' von ' + shortName26(t.n);
  return type.heir[k] + ' von ' + shortName26(t.n);
}
function kidTitle26(t, g) {
  const type = typeOf26(t);
  return type.kid ? type.kid[g === 'w' ? 1 : 0] + ' von ' + shortName26(t.n) : '';
}
// Häuser als Geschlechtername im Plural („Wettiner“) oder als „Haus Lippe“.
const housePlural26 = (h) =>
  /^Grafen /.test(h) || (/(er|en|a)$/.test(h) && h !== 'Rheinfelden' && !/^Haus /.test(h));
const houseLabel26 = (h) => (!h ? '' : housePlural26(h) || /^Haus /.test(h) ? h : 'Haus ' + h);
const houseTo26 = (h) => (housePlural26(h) ? 'die ' : 'das ') + houseLabel26(h);

// --- Spielwerte: Bevölkerung, Einnahmen ---
const lerp26 = (points, year) => {
  if (year <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++)
    if (year <= points[i][0]) {
      const [y0, v0] = points[i - 1],
        [y1, v1] = points[i];
      return v0 + ((v1 - v0) * (year - y0)) / (y1 - y0);
    }
  return points.at(-1)[1];
};
const POP26 = [
  [1000, 2],
  [1300, 4],
  [1500, 5],
  [1620, 6],
  [1650, 4],
  [1700, 6],
  [1800, 9],
  [1871, 20],
  [1900, 28],
  [1950, 50],
  [2000, 55],
];
const PERCAP26 = [
  [1000, 15],
  [1500, 30],
  [1800, 60],
  [1871, 150],
  [1900, 250],
  [1950, 800],
  [2000, 3000],
];
const popOf26 = (w, year) => Math.round(w * lerp26(POP26, year) * 1000);
function terrIncome26(st, t, year) {
  const pop = popOf26(t.w, year),
    tax = [0.8, 1, 1.25][st.tax ?? 1];
  return Math.round(pop * lerp26(PERCAP26, year) * (0.5 + st.eco / 120) * tax);
}
const terrExpense26 = (st, t, year) =>
  Math.round(terrIncome26(st, t, year) * (st.cost ?? 0.95) + (st.debt || 0) * 0.06);

// --- Spielfiguren ---
// Vor 1920 bekommen alle neuen Figuren eines historischen Lebens Namen der Zeit (auch Kinder).
const NAMES_DE26 = NAMES.DE,
  NAMES_HIST26 = [
    HIST_NAMES26.w,
    HIST_NAMES26.m,
    [...HIST_BURGHERS26, 'Müller', 'Schmidt', 'Schneider', 'Fischer', 'Meyer', 'Wolf', 'Zimmermann'],
  ];
Object.defineProperty(NAMES, 'DE', {
  configurable: true,
  enumerable: true,
  get() {
    const l = histCreating26 ? { y: histCreating26.birth } : isHist26(s) ? { y: eraYear(s) } : null;
    return l && l.y < 1920 ? NAMES_HIST26 : NAMES_DE26;
  },
});
function npc26(g, born, house) {
  return { n: pick(HIST_NAMES26[g]), g, b: born, h: house || '' };
}
function housesAt26(year) {
  const set = new Set(HIST_NOBLE_FAMILIES26);
  for (const id of activeTerrs26(year)) {
    const h = terrAt26(id, year).h;
    if (h) set.add(h);
  }
  return [...set];
}
function makeRuler26(l, t, year, opts = {}) {
  const law = lawOf26(l, t),
    fem = HIST_DEF26[t.id]?.o.fem;
  if (law === 'elective') {
    const r = npc26(fem ? 'w' : 'm', year - rand(38, 66), pick(HIST_NOBLE_FAMILIES26));
    r.kind = 'church';
    return r;
  }
  if (law === 'council') {
    const g = year >= 1919 && rand(1, 10) === 1 ? 'w' : 'm',
      r = npc26(g, year - rand(40, 64), '');
    r.s = pick(HIST_BURGHERS26);
    r.kind = 'council';
    r.term = year + rand(3, 8);
    return r;
  }
  const g = opts.g || (law === 'salic' || rand(1, 12) > 1 ? 'm' : 'w'),
    age = opts.age ?? rand(20, 58),
    r = npc26(g, year - age, opts.house ?? t.h);
  r.k = [];
  if (age >= 19 && rand(1, 100) <= 85) {
    r.sp = npc26(
      g === 'm' ? 'w' : 'm',
      r.b + (g === 'm' ? rand(-2, 8) : rand(-8, 2)),
      pick(housesAt26(year)),
    );
    for (let a = 21; a <= Math.min(age, 42); a++)
      if (rand(1, 100) <= 18) r.k.push(npc26(pick(['m', 'w']), r.b + a));
  }
  return r;
}
function rulerName26(r) {
  if (!r) return 'unbesetzt';
  return r.n + (r.s ? ' ' + r.s : '') + (r.h ? ' (' + houseLabel26(r.h) + ')' : '');
}

// --- Welt anlegen ---
function histWorld26(l) {
  return l.hist26.w;
}
function newTerrState26(l, id, year, ruler) {
  const t = terrAt26(id, year),
    st = {
      r: ruler || makeRuler26(l, t, year),
      eco: clamp(35 + Math.round(t.w / 3) + rand(-8, 8)),
      sat: rand(45, 70),
      inf: clamp(t.w + rand(-5, 5)),
      rel: rand(-30, 40),
      since: year - rand(0, 12),
      tax: 1,
    };
  st.tr = Math.round((terrIncome26(st, t, year) * rand(30, 140)) / 100);
  return st;
}
function initHistWorld26(l) {
  const year = histYear26(l),
    w = { y: eraYear(l), t: {}, emp: null };
  for (const id of activeTerrs26(year)) w.t[id] = newTerrState26(l, id, year);
  l.hist26.w = w;
  const emp = byYear(HIST_EMPERORS26, year);
  if (emp?.[1]) {
    const home = emp[2] && w.t[emp[2]] && terrAt26(emp[2], year)?.h === emp[1] ? emp[2] : null;
    w.emp = { h: emp[1], tid: home, since: year - rand(0, 10) };
    if (!home) w.emp.p = makeRuler26(l, { id: 'reich', t: 'kingdom', h: emp[1], w: 90 }, year, { g: 'm' });
    else if (w.t[home].r?.g === 'w')
      w.t[home].r = makeRuler26(l, terrAt26(home, year), year, { g: 'm', house: emp[1] });
  }
  return w;
}

// --- Spieler: Rolle, Titel, Herrschaft ---
const myTerr26 = (l) => (l?.hist26?.terr ? terrAt26(l.hist26.terr, histYear26(l)) : null);
const iRule26 = (l) => l?.hist26?.role === 'ruler' && !!myTerr26(l);
const underRegency26 = (l) => iRule26(l) && !!l.hist26.regent;
function amEmperor26(l) {
  const e = l?.hist26?.w?.emp;
  return !!(e && e.tid && e.tid === l.hist26.terr && iRule26(l) && l.gender !== 'w');
}
// Die Kaiserwürde trugen im Reich nur Männer. Erbt eine Frau das Stammland des Kaisers, wird neu gewählt
// (wie 1740/42 nach dem Tod Karls VI.).
function checkEmperorSeat26(l, year) {
  const e = l.hist26.w.emp;
  if (e?.tid && rulerOf26(l, e.tid)?.g === 'w') emperorVacancy26(l, year);
}
function emperorTitle26(l, g) {
  const y = histYear26(l),
    k = g === 'w' ? 1 : 0;
  if (y >= 1871) return k ? 'Deutsche Kaiserin' : 'Deutscher Kaiser';
  return k ? 'Römisch-deutsche Kaiserin' : 'Römisch-deutscher Kaiser';
}
function myTitle26(l) {
  const h = l?.hist26;
  if (!h) return '';
  const t = myTerr26(l),
    y = histYear26(l);
  if (h.role === 'ruler' && t)
    return (amEmperor26(l) ? emperorTitle26(l, l.gender) + ', ' : '') + rulerTitle26(t, l.gender, y);
  if (h.role === 'heir' && t) return heirTitle26(t, l.gender, y);
  if (h.role === 'child' && t) return kidTitle26(t, l.gender);
  if (h.former) return h.former;
  if (h.estate === 'gentry') {
    if (y < 1450) return l.gender === 'w' ? 'Edelfrau' : l.age >= 18 ? 'Ritter' : 'Junker';
    return l.gender === 'w' ? (l.married ? 'Freifrau' : 'Freiin') : 'Freiherr';
  }
  return h.estate === 'burgher' ? 'Bürger' + (l.gender === 'w' ? 'in' : '') : '';
}
function rulerOf26(l, id) {
  const st = l.hist26.w.t[id];
  if (!st) return null;
  const y = eraYear(l);
  if (st.r?.me) return { name: l.name, g: l.gender, age: l.age, house: l.hist26.house, me: true };
  if (st.r?.fam) {
    const p = l.family.find((x) => x.id === st.r.fam);
    if (p) return { name: p.name, g: p.gender, age: p.age, house: l.hist26.house, fam: p, alive: p.alive };
  }
  const r = st.r;
  return r ? { name: rulerName26(r), g: r.g, age: y - r.b, house: r.h, npc: r } : null;
}
function chron26(l, icon, text, own = false) {
  const list = (l.hist26.chron ||= []);
  list.unshift({ y: eraYear(l), i: icon, t: text, own });
  if (list.length > 300) list.length = 300;
  if (own) addLog(l, icon + ' ' + text, 'Hof');
}

// Nur bedeutende Herrschaften (oder enge Beziehungen) landen in der Reichschronik.
function notable26(l, id) {
  const t = HIST_DEF26[id],
    st = l.hist26.w.t[id];
  return id === l.hist26.terr || t?.w >= 45 || isElector26(id, histYear26(l)) || Math.abs(st?.rel || 0) >= 60;
}

// --- Thronfolge ---
function heirOf26(l, t, r) {
  const law = lawOf26(l, t),
    kids = (r.k || []).filter((k) => !k.d).sort((a, b) => a.b - b.b);
  return kids.find((k) => k.g === 'm') || (law === 'semi' ? kids.find((k) => k.g === 'w') : null) || null;
}
function successor26(l, id, t, year, reason) {
  const st = l.hist26.w.t[id],
    old = st.r,
    law = lawOf26(l, t);
  let next, text;
  if (law === 'elective') {
    next = makeRuler26(l, t, year);
    text =
      'Neue Wahl ' +
      inTerr26(t.n) +
      ': ' +
      rulerName26(next) +
      ' wird ' +
      typeOf26(t).title[next.g === 'w' ? 1 : 0] +
      '.';
  } else if (law === 'council') {
    next = makeRuler26(l, t, year);
    text = t.n + ': ' + rulerName26(next) + ' übernimmt die Regierung.';
  } else {
    const heir = heirOf26(l, t, old || {});
    if (heir) {
      next = { ...heir, h: old.h, k: [] };
      text =
        rulerName26(old) + ' ist gestorben. ' + heir.n + ' folgt als ' + rulerTitle26(t, heir.g, year) + '.';
      if (year - heir.b < 18) {
        st.rg = {
          n: old.sp ? old.sp.n + ' (verwitwet)' : pick(HIST_NAMES26.m) + ' (Onkel)',
          until: heir.b + 18,
        };
        text += ' Bis zur Volljährigkeit führt eine Regentschaft die Geschäfte.';
      }
    } else {
      const extinct = l.hist26.alt && rand(1, 100) <= 30;
      next = makeRuler26(l, t, year, { age: rand(16, 45), house: extinct ? pick(housesAt26(year)) : old?.h });
      text = extinct
        ? 'Die herrschende Linie (' +
          houseLabel26(old?.h) +
          ') stirbt ' +
          inTerr26(t.n) +
          ' aus. Das Erbe fällt an ' +
          houseTo26(next.h) +
          '.'
        : rulerName26(old) +
          ' stirbt ohne erbberechtigte Kinder. Ein Verwandter, ' +
          next.n +
          ', folgt nach.';
    }
  }
  st.r = next;
  st.since = year;
  if (reason !== 'quiet' && notable26(l, t.id)) chron26(l, '⚱️', text);
  return next;
}

// --- Spieler erbt, verliert oder übernimmt eine Herrschaft ---
function becomeRuler26(l, reason) {
  const h = l.hist26,
    st = h.w.t[h.terr],
    t = myTerr26(l),
    y = eraYear(l);
  h.role = 'ruler';
  st.r = { me: true };
  st.since = y;
  delete st.rg;
  if (l.age < 18) {
    const mother = l.family.find((p) => p.role === (l.gender === 'w' ? 'father' : 'mother') && p.alive);
    h.regent = {
      n: mother ? mother.name : pick(HIST_NAMES26.m) + ' ' + shortName26(t.n) + ' (Onkel)',
      until: y + (18 - l.age),
    };
  } else delete h.regent;
  chron26(
    l,
    '👑',
    (reason || 'Du übernimmst die Herrschaft') +
      ': Du bist jetzt ' +
      rulerTitle26(t, l.gender, histYear26(l)) +
      '.' +
      (h.regent ? ' Bis zu deinem 18. Geburtstag regiert ' + h.regent.n + ' als Regent.' : ''),
    true,
  );
}
function loseRule26(l, text, before) {
  const h = l.hist26,
    t = before || terrAt26(h.terr, histYear26(l) - 1) || myTerr26(l);
  h.former = t ? 'ehemals ' + rulerTitle26(t, l.gender, histYear26(l) - 1) : '';
  h.role = 'subject';
  delete h.regent;
  chron26(l, '📜', text + ' Dein Privatvermögen bleibt dir erhalten.', true);
}

// Nach dem Tod eines Elternteils: Erbfolge in der eigenen Familie.
function checkFamilySuccession26(l) {
  const h = l.hist26,
    st = h.w.t[h.terr],
    t = myTerr26(l);
  if (!st || !t || !st.r?.fam) return;
  const ruler = l.family.find((p) => p.id === st.r.fam);
  if (ruler?.alive) return;
  const law = lawOf26(l, t),
    y = eraYear(l);
  chron26(l, '⚱️', (ruler?.name || 'Der Herrscher') + ' ist gestorben.', true);
  const sibs = l.family.filter((p) => p.role === 'sibling' && p.alive),
    first = firstHeir30(
      [{ me: true, gender: l.gender, age: l.age }, ...sibs].sort((a, b) => b.age - a.age || (a.me ? -1 : 1)),
      law,
    );
  if (first?.me) {
    becomeRuler26(l, 'Thronfolge');
    return;
  }
  const brother = first;
  if (brother) {
    st.r = { fam: brother.id };
    chron26(
      l,
      '👑',
      brother.name + ' folgt als ' + rulerTitle26(t, brother.gender, histYear26(l)) + '.',
      true,
    );
  } else {
    st.r = makeRuler26(l, t, y, { age: rand(20, 45), house: h.house });
    chron26(l, '👑', 'Ein Verwandter, ' + rulerName26(st.r) + ', erbt die Herrschaft.', true);
  }
  h.role = 'child';
  st.since = y;
}

// --- Jahreswechsel der Staatenwelt ---
function structuralChanges26(l, prevYear, year) {
  const h = l.hist26,
    w = h.w;
  for (const id of Object.keys(HIST_DEF26)) {
    const before = terrAt26(id, prevYear),
      after = terrAt26(id, year),
      mine = id === h.terr;
    if (!before && after) {
      w.t[id] = newTerrState26(l, id, year);
      w.t[id].since = year;
      chron26(l, '🆕', 'Neu in der Staatenwelt: ' + after.n + '.');
    } else if (before && !after) {
      const end = HIST_DEF26[id].o.end;
      chron26(l, '📜', before.n + ': ' + (end?.[2] || 'Die Herrschaft endet.'));
      if (mine) {
        const into = end?.[1] && terrAt26(end[1], year);
        if (h.role === 'ruler' && into && HIST_UNION26.has(id)) {
          h.terr = into.id;
          w.t[into.id].r = { me: true };
          chron26(l, '🤝', 'Du regierst nun ' + into.n + '.', true);
        } else if (h.role === 'ruler') loseRule26(l, 'Deine Herrschaft über ' + before.n + ' endet.', before);
        else if (into) h.terr = into.id;
        else h.role = h.role === 'subject' ? 'subject' : 'child';
      }
      delete w.t[id];
    } else if (before && after) {
      const st = w.t[id];
      if (!st) continue;
      const own = mine && (st.r?.me || st.r?.fam);
      if (before.t !== after.t) {
        const ended = hereditary26(before) && !hereditary26(after);
        chron26(
          l,
          ended ? '🗳️' : '👑',
          ended
            ? 'Ende der Monarchie: ' + before.n + ' wird ' + after.n + '.'
            : before.n + ' wird ' + after.n + '.',
        );
        if (ended) {
          if (own && h.role === 'ruler')
            loseRule26(l, 'Die Monarchie ist abgeschafft: ' + before.n + ' wird ' + after.n + '.', before);
          else if (own) h.role = 'subject';
          st.r = makeRuler26(l, after, year);
          continue;
        }
      }
      if (before.h !== after.h && !own) {
        st.r = makeRuler26(l, after, year, { house: after.h });
        st.since = year;
        if (after.h) chron26(l, '🔁', before.n + ' fällt an ' + houseTo26(after.h) + '.');
      }
    }
  }
  // Kaiserwürde nach den Daten (historischer Verlauf)
  const emp = byYear(HIST_EMPERORS26, year),
    prev = byYear(HIST_EMPERORS26, prevYear);
  if (emp !== prev) {
    if (!emp?.[1] && !(String(w.emp?.who || '').startsWith('me') && year < 1806)) {
      if (w.emp)
        chron26(
          l,
          '🦅',
          year >= 1918
            ? 'Das Deutsche Kaiserreich endet.'
            : year >= 1806
              ? 'Das Heilige Römische Reich endet.'
              : 'Interregnum: Es gibt keinen allgemein anerkannten König.',
        );
      w.emp = null;
    } else if (emp[1] !== w.emp?.h && !String(w.emp?.who || '').startsWith('me') && !w.el) {
      const home = emp[2] && w.t[emp[2]] ? emp[2] : null;
      w.emp = { h: emp[1], tid: home, since: year };
      if (!home) w.emp.p = makeRuler26(l, { id: 'reich', t: 'kingdom', h: emp[1], w: 90 }, year, { g: 'm' });
      const er = home ? rulerOf26(l, home) : null;
      if (er?.g === 'w') emperorVacancy26(l, year);
      else
        chron26(
          l,
          '🦅',
          (year >= 1871 ? 'Kaiserproklamation: ' : 'Königswahl: ') +
            (er ? (er.me ? l.name : er.name) : rulerName26(w.emp.p)) +
            ' trägt die Kaiserwürde.',
          !!er?.me,
        );
    }
  }
}
function npcYear26(l, id, year) {
  const w = l.hist26.w,
    st = w.t[id],
    t = terrAt26(id, histYear26(l));
  if (!st || !t) return;
  // Wirtschaft und Stimmung
  st.eco = clamp(st.eco + rand(-2, 2));
  st.sat = clamp(st.sat + rand(-3, 3) + (st.sat < 40 ? 1 : st.sat > 75 ? -1 : 0));
  st.inf = clamp(st.inf + rand(-1, 1));
  st.tr = Math.round(
    st.tr + terrIncome26(st, t, year) - terrExpense26(st, t, year) * (0.92 + rand(0, 12) / 100),
  );
  if (st.rg && year >= st.rg.until) {
    delete st.rg;
    if (notable26(l, id)) chron26(l, '🎓', t.n + ': Die Regentschaft endet, ' + st.r.n + ' regiert selbst.');
  }
  const r = st.r;
  if (!r || r.me || r.fam) return;
  const age = year - r.b;
  if (r.kind === 'council') {
    if (year >= r.term) successor26(l, id, t, year, 'quiet');
    return;
  }
  // Familie der Herrscher
  if (r.kind !== 'church') {
    if (!r.sp && age >= 18 && age <= 45 && rand(1, 100) <= 25)
      r.sp = npc26(r.g === 'm' ? 'w' : 'm', r.b + rand(-4, 6), pick(housesAt26(year)));
    const mother = r.g === 'w' ? age : r.sp ? year - r.sp.b : 99;
    if (r.sp && mother >= 18 && mother <= 42 && rand(1, 100) <= 20)
      (r.k ||= []).push(npc26(pick(['m', 'w']), year));
    for (const k of r.k || [])
      if (!k.d && year - k.b < 6 && rand(1, 100) <= (year < 1900 ? 4 : 1)) k.d = year;
  }
  const risk =
    (age < 40 ? 0.012 : age < 55 ? 0.025 : age < 65 ? 0.05 : age < 75 ? 0.1 : age < 85 ? 0.2 : 0.4) *
    (year < 1800 ? 1.3 : year < 1900 ? 1 : 0.6);
  if (Math.random() < risk) {
    const wasEmperor = w.emp?.tid === id;
    successor26(l, id, t, year);
    if (wasEmperor) emperorVacancy26(l, year);
  }
}
// Kaiserwahl (vereinfachte Fassung; die ausführliche Wahl folgt in Etappe 2).
function emperorVacancy26(l, year) {
  const w = l.hist26.w;
  if (!w.emp) return;
  const data = byYear(HIST_EMPERORS26, histYear26(l)),
    keep =
      !l.hist26.alt &&
      data?.[1] &&
      w.emp.tid &&
      w.t[w.emp.tid] &&
      terrAt26(w.emp.tid, histYear26(l))?.h === data[1] &&
      rulerOf26(l, w.emp.tid)?.g !== 'w';
  let tid = keep ? w.emp.tid : null;
  if (!tid) {
    const pool = (year >= 1356 ? electorsAt26(histYear26(l)) : activeTerrs26(histYear26(l)))
      .filter((id) => w.t[id] && hereditary26(terrAt26(id, histYear26(l))))
      .sort((a, b) => (w.t[b].inf || 0) - (w.t[a].inf || 0));
    tid = pool.find((id) => rulerOf26(l, id)?.g !== 'w') || null;
  }
  if (!tid || !w.t[tid]) {
    if (!w.emp.p) {
      const h = data?.[1] || w.emp.h;
      w.emp = {
        h,
        since: year,
        p: makeRuler26(l, { id: 'reich', t: 'kingdom', h, w: 90 }, year, { g: 'm' }),
      };
      chron26(
        l,
        '🗳️',
        'Königswahl: ' + rulerName26(w.emp.p) + ' wird zum König gewählt und trägt die Kaiserwürde.',
      );
    }
    return;
  }
  const r = rulerOf26(l, tid);
  w.emp = { h: r.house || terrAt26(tid, histYear26(l)).h, tid, since: year };
  chron26(l, '🗳️', 'Königswahl: ' + r.name + ' wird zum König gewählt und trägt die Kaiserwürde.', !!r.me);
}
function myRuleYear26(l, year) {
  const h = l.hist26,
    st = h.w.t[h.terr],
    t = myTerr26(l);
  if (!st || !t || h.role !== 'ruler') return;
  st.sat = clamp(st.sat + [2, 0, -3][st.tax ?? 1]);
  if (h.regent && year >= h.regent.until) {
    chron26(
      l,
      '🎓',
      'Du bist volljährig. Die Regentschaft von ' + h.regent.n + ' endet – du regierst selbst.',
      true,
    );
    delete h.regent;
  } else if (h.regent)
    addLog(
      l,
      '📨 Bericht des Regenten ' +
        h.regent.n +
        ': Staatskasse ' +
        fmt(price(l, st.tr)) +
        ', Zufriedenheit ' +
        st.sat +
        ' %.',
      'Hof',
    );
  // Zivilliste: festgelegter Anteil der Einnahmen für den Hof, ins Privatvermögen
  const civil = Math.round(terrIncome26(st, t, year) * 0.04);
  if (st.tr > civil) {
    st.tr -= civil;
    l.cash = round2(l.cash + price(l, civil));
  }
  if (st.debt) st.debt = Math.round(st.debt * 1.0);
}
function histYearAdvance26(l) {
  const h = l.hist26;
  if (!h?.w) return;
  const target = eraYear(l);
  while (h.w.y < target) {
    const year = ++h.w.y;
    if (!h.alt) structuralChanges26(l, year - 1, year);
    for (const id of Object.keys(h.w.t)) npcYear26(l, id, year);
    if (h.w.emp?.p) {
      const p = h.w.emp.p;
      if (Math.random() < (year - p.b > 60 ? 0.12 : 0.03)) {
        chron26(l, '⚱️', 'Der Kaiser, ' + rulerName26(p) + ', ist gestorben.');
        delete h.w.emp.p;
        emperorVacancy26(l, year);
      }
    }
    myRuleYear26(l, year);
    checkEmperorSeat26(l, year);
  }
  if (['heir', 'child'].includes(h.role)) checkFamilySuccession26(l);
  checkEmperorSeat26(l, target);
  if (amEmperor26(l) && !h.wasEmperor) {
    h.wasEmperor = true;
    chron26(l, '🦅', 'Du trägst die Kaiserwürde: ' + emperorTitle26(l, l.gender) + '.', true);
  }
}

// Alternativer Verlauf: Staat und Staatsform bleiben beim Startjahr (Währung und Technik laufen weiter).
const eraWorldHist26 = eraWorld;
eraWorld = function (l) {
  const w = eraWorldHist26(l);
  if (!l?.hist26?.alt) return w;
  const c = ERA_COUNTRIES[l.country],
    y0 = l.hist26.start,
    gov = byYear(c?.gov, y0);
  if (c) {
    w.state = byYear(c.names, y0)?.[1] || w.state;
    if (gov) [w.government, w.votes, w.monarchy] = [gov[1], gov[2], gov[3]];
  }
  return w;
};

// --- Spielstand ---
const ensureHistBase26 = ensureLife;
ensureLife = function (l) {
  ensureHistBase26(l);
  if (!l?.hist26) return;
  const h = l.hist26;
  h.chron ||= [];
  h.start ??= eraYear(l);
  if (!h.w) initHistWorld26(l);
  if (h.terr && !h.w.t[h.terr] && terrAt26(h.terr, histYear26(l)))
    h.w.t[h.terr] = newTerrState26(l, h.terr, histYear26(l));
};
const yearAdvanceHist26 = yearAdvance;
yearAdvance = function (l, opts) {
  const result = yearAdvanceHist26(l, opts);
  if (isHist26(l) && l.alive) histYearAdvance26(l);
  return result;
};
const statusHist26 = status;
status = function (l) {
  const t = isHist26(l) ? myTitle26(l) : '';
  return t
    ? t + (isHist26(l) && l.hist26.role === 'ruler' && l.hist26.regent ? ' · unter Regentschaft' : '')
    : statusHist26(l);
};

// --- Neues historisches Leben ---
const newLifeHist26 = newLife;
newLife = function (cfg) {
  const c = cfg.hist26 || histCreating26;
  if (!c) return newLifeHist26(cfg);
  const year = c.birth + (Number(cfg.age) || 0),
    l = newLifeHist26({ ...cfg, country: 'DE', startYear: year });
  const est = c.estate,
    t = c.terr ? terrAt26(c.terr, year) : null,
    female = l.gender === 'w';
  l.hist26 = {
    v: 1,
    alt: !!c.alt,
    estate: est,
    start: year,
    terr: c.terr || null,
    role: 'subject',
    house: c.house || '',
    chron: [],
  };
  initHistWorld26(l);
  // Familienname der Eltern und Geschwister: der volle Nachname („von Sachsen“)
  const parts = l.name.split(' '),
    surname = parts.slice(1).join(' ');
  if (parts.length > 2)
    for (const p of l.family)
      if (['father', 'mother', 'sibling'].includes(p.role) && p.name.endsWith(' ' + parts.at(-1)))
        p.name = p.name.split(' ')[0] + ' ' + surname;
  const st = c.terr ? l.hist26.w.t[c.terr] : null;
  const father = l.family.find((p) => p.role === 'father'),
    mother = l.family.find((p) => p.role === 'mother');
  const jobs = {
    peasant: ['Bauer', 'Bäuerin'],
    burgher: [
      pick(['Schmied', 'Bäcker', 'Kaufmann', 'Weber', 'Tuchhändler', 'Zimmermann']),
      'Hausfrau und Händlerin',
    ],
    gentry: ['Gutsherr', 'Gutsherrin'],
  };
  const cash = {
    peasant: [100, 1200],
    burgher: [4000, 50000],
    gentry: [60000, 400000],
    heir: [20000, 200000],
  }[est];
  if (jobs[est]) {
    if (father) father.job = jobs[est][0];
    if (mother) mother.job = jobs[est][1];
  }
  if (cash) l.cash = round2(price(l, rand(...cash)));
  if (est === 'heir' && t && st) {
    // Ältere Geschwister würden die Erbfolge verdrängen: Erbe ist das älteste Kind.
    l.family = l.family.filter((p) => p.role !== 'sibling' || p.age < l.age);
    const empSeat = l.hist26.w.emp?.tid === t.id,
      ruler = !empSeat && lawOf26(l, t) === 'semi' && mother && rand(1, 6) === 1 ? mother : father;
    if (ruler) {
      ruler.job = rulerTitle26(t, ruler.gender, year);
      ruler.wealth = Math.max(ruler.wealth, price(l, rand(500000, 5000000)));
      st.r = { fam: ruler.id };
      st.since = year - rand(1, 15);
    }
    const consort = ruler === father ? mother : father;
    if (consort) consort.job = (consort.gender === 'w' ? 'Gemahlin des ' : 'Gemahl der ') + 'Herrschers';
    const law = lawOf26(l, t);
    l.hist26.role = !female || law === 'semi' || law === 'absolute' ? 'heir' : 'child';
  }
  if (est === 'ruler' && t && st) {
    st.r = { me: true };
    st.since = year - rand(0, Math.max(0, l.age - 18));
    l.cash = round2(price(l, Math.round(rand(300000, 3000000) * (0.4 + t.w / 60))));
    if (father) {
      father.alive = false;
      father.deathAge = father.age;
    }
    l.hist26.role = 'ruler';
    checkEmperorSeat26(l, year);
  }
  const where = t ? t.n : 'dem Reich';
  chron26(
    l,
    '👶',
    'Geburt' +
      (l.hist26.role === 'heir' ? (female ? ' der Thronfolgerin' : ' des Thronfolgers') : '') +
      ': ' +
      l.name +
      ' kommt ' +
      c.birth +
      ' in ' +
      l.city +
      ' (' +
      where +
      ') zur Welt.',
    true,
  );
  if (l.hist26.role === 'ruler')
    chron26(l, '👑', 'Du regierst als ' + rulerTitle26(t, l.gender, year) + '.', true);
  if (l.hist26.alt)
    chron26(l, '🎭', 'Alternativer Geschichtsverlauf: Ab ' + year + ' ist alles Weitere fiktiv.', true);
  return l;
};

// Erben beim Generationswechsel
const continueChildHist26 = continueChild;
continueChild = function (pid) {
  const old = s,
    h = old?.hist26 ? JSON.parse(JSON.stringify(old.hist26)) : null,
    kid = old?.family?.find((p) => p.id === pid);
  const r = continueChildHist26(pid);
  if (!h || s === old || !s) return r;
  s.hist26 = { ...h, estate: h.estate, regent: null, wasEmperor: false };
  const t = myTerr26(s),
    st = t ? s.hist26.w.t[t.id] : null;
  if (h.role === 'ruler' && t && st) {
    const law = lawOf26(s, t),
      kids = old.family.filter((p) => p.role === 'child' && p.alive).sort((a, b) => b.age - a.age),
      heir = firstHeir30(kids, law);
    chron26(s, '⚱️', old.name + ', ' + rulerTitle26(t, old.gender, histYear26(s)) + ', ist gestorben.');
    if (heir?.id === pid || (!heir && kid)) becomeRuler26(s, 'Thronfolge nach dem Tod von ' + old.name);
    else if (heir) {
      st.r = { ...npc26(heir.gender, eraYear(s) - heir.age, h.house), n: heir.name.split(' ')[0], k: [] };
      s.hist26.role = 'child';
      chron26(s, '👑', heir.name + ' erbt die Herrschaft als ältestes erbberechtigtes Kind.', true);
    }
  } else if (['heir', 'child'].includes(h.role)) s.hist26.role = 'child';
  else s.hist26.role = 'subject';
  return r;
};

// --- Startdialog ---
const setupHist26 = setup;
setup = function () {
  setupHist26();
  const mode = $('#lifeMode'),
    form = $('#start-form');
  if (!mode?.insertAdjacentHTML || !form) return;
  mode.insertAdjacentHTML(
    'beforeend',
    '<option value="hist26">📜 Historisches Leben – Kaiser und Dynastien</option>',
  );
  mode
    .closest?.('.field')
    ?.insertAdjacentHTML(
      'afterend',
      '<div class="field hist-setup" id="hist26Field" hidden><div class="form-grid">' +
        '<div class="field"><label for="hist26Epoch">Epoche</label><select id="hist26Epoch" onchange="histEpochPick26()">' +
        HIST_EPOCHS26.map(
          (e) =>
            '<option value="' + e.year + '">' + e.icon + ' ' + e.year + ' – ' + esc(e.name) + '</option>',
        ).join('') +
        '</select></div>' +
        '<div class="field"><label for="hist26Birth">Geburtsjahr</label><input id="hist26Birth" type="number" min="' +
        HIST_MIN_YEAR26 +
        '" max="1950" value="1500" onchange="histSetupRefresh26()"></div>' +
        '<div class="field"><label for="hist26Estate">Stand</label><select id="hist26Estate" onchange="histSetupRefresh26()">' +
        HIST_ESTATES26.map(
          (e) => '<option value="' + e.id + '">' + e.icon + ' ' + esc(e.name) + '</option>',
        ).join('') +
        '</select></div>' +
        '<div class="field"><label for="hist26Terr">Land oder Territorium</label><select id="hist26Terr" onchange="histSetupRefresh26(true)"></select></div>' +
        '<div class="field"><label for="hist26House">Nachname</label><input id="hist26House" maxlength="40"></div>' +
        '<div class="field"><label for="hist26Alt">Geschichtsverlauf</label><select id="hist26Alt"><option value="">📚 Historisch orientiert</option><option value="1">🎭 Alternativ (fiktiv)</option></select></div>' +
        '</div><p class="small" id="hist26Hint"></p></div>',
    );
  const submit = form.onsubmit;
  form.onsubmit = function (e) {
    if ($('#lifeMode')?.value !== 'hist26') return submit.call(this, e);
    e?.preventDefault?.();
    const cfg = histSetupConfig26();
    if (!cfg) return;
    histCreating26 = cfg;
    try {
      s = newLife({
        name: cfg.name,
        country: 'DE',
        city: $('#city')?.value || 'Quedlinburg',
        cash: 0,
        age: $('#age')?.value,
        gender: setupGender,
      });
    } finally {
      histCreating26 = null;
    }
    view = 'home';
    tab = '';
    save();
    render();
  };
};
function histSetupConfig26() {
  const first = $('#name')?.value.trim(),
    last = $('#hist26House')?.value.trim(),
    estate = $('#hist26Estate')?.value || 'peasant',
    birth = clamp(Math.round(Number($('#hist26Birth')?.value) || 1500), HIST_MIN_YEAR26, 1950),
    age = Number($('#age')?.value) || 0,
    terr = $('#hist26Terr')?.value || null;
  if (!first) {
    toast('Bitte gib einen Vornamen ein.');
    return null;
  }
  const t = terr ? terrAt26(terr, birth + age) : null;
  if (HIST_ESTATES26.find((e) => e.id === estate)?.ruling && (!t || !hereditary26(t))) {
    toast('Diese Herrschaft gibt es im Jahr ' + (birth + age) + ' nicht als erbliche Herrschaft.');
    return null;
  }
  if (estate === 'ruler' && age < 18) {
    toast('Wer bereits regiert, beginnt mit mindestens 18 Jahren.');
    return null;
  }
  const defaultName = t ? 'von ' + shortName26(t.n) : '';
  let house = last || defaultName;
  if (HIST_ESTATES26.find((e) => e.id === estate)?.ruling && t)
    house = !last || last === defaultName ? t.h : last.replace(/^von\s+/, '');
  return {
    name: first + (last || defaultName ? ' ' + (last || defaultName) : ''),
    estate,
    birth,
    terr,
    house,
    alt: !!$('#hist26Alt')?.value,
  };
}
function histEpochPick26() {
  const y = Number($('#hist26Epoch')?.value) || 1500,
    b = $('#hist26Birth');
  if (b) b.value = y - (Number($('#age')?.value) || 0);
  histSetupRefresh26();
}
function histSetupRefresh26(keepName) {
  const box = $('#hist26Field');
  if (!box || box.hidden) return;
  const birth = clamp(Number($('#hist26Birth')?.value) || 1500, HIST_MIN_YEAR26, 1950),
    age = Number($('#age')?.value) || 0,
    year = birth + age,
    estate = $('#hist26Estate')?.value || 'peasant',
    info = HIST_ESTATES26.find((e) => e.id === estate),
    sel = $('#hist26Terr'),
    current = sel?.value;
  const list = activeTerrs26(year)
    .map((id) => terrAt26(id, year))
    .filter((t) => (info?.ruling ? hereditary26(t) : true))
    .sort((a, b) => b.w - a.w || a.n.localeCompare(b.n));
  if (sel) {
    sel.innerHTML = list.length
      ? list.map((t) => '<option value="' + t.id + '">' + esc(t.n) + '</option>').join('')
      : '<option value="">Keine passende Herrschaft</option>';
    if (list.some((t) => t.id === current)) sel.value = current;
  }
  const t = terrAt26(sel?.value, year),
    city = $('#city');
  if (city && t) {
    const c = t.c;
    city.innerHTML = [c, 'ein Dorf bei ' + c, 'ein Gut bei ' + c]
      .map((x) => '<option value="' + esc(x) + '">' + esc(x) + '</option>')
      .join('');
    city.value = estate === 'peasant' ? 'ein Dorf bei ' + c : estate === 'gentry' ? 'ein Gut bei ' + c : c;
  }
  const house = $('#hist26House');
  if (house && (!keepName || !house.value || /^von /.test(house.value)) && info?.ruling && t)
    house.value = 'von ' + shortName26(t.n);
  else if (house && info?.ruling === undefined && /^von /.test(house.value) && estate !== 'gentry')
    house.value = '';
  if (house) house.placeholder = estate === 'gentry' ? 'z. B. von Steinfeld' : 'z. B. Weber';
  const age18 = $('#age');
  if (age18?.options) for (const o of age18.options) o.disabled = estate === 'ruler' && Number(o.value) < 18;
  if (estate === 'ruler' && age < 18 && age18) {
    age18.value = '18';
    $('#hist26Birth').value = year - 18;
  }
  const epoch = byYear(
      HIST_EPOCHS26.map((e) => [e.year, e]),
      year,
    )?.[1],
    hint = $('#hist26Hint');
  if (hint) {
    const law = t && hereditary26(t) ? lawOf26({ hist26: { alt: !!$('#hist26Alt')?.value } }, t) : null;
    hint.textContent =
      (epoch ? epoch.name + ' (' + year + '): ' + epoch.text + ' ' : '') +
      (info ? info.text : '') +
      (info?.ruling && t
        ? ' Herrschaftsform: ' + typeOf26(t).label + (t.h ? ', ' + houseLabel26(t.h) : '') + '.'
        : '') +
      (info?.ruling && setupGender === 'w' && law === 'salic'
        ? ' Hier erben nach salischem Recht nur Söhne – als Tochter bist du Mitglied der Familie, aber nicht Thronfolgerin. Im alternativen Verlauf erben auch Töchter.'
        : '') +
      ' Personen, Staatskassen und Bevölkerung sind Spielwerte; Gebiete, Titel und Häuser folgen der Geschichte (vereinfacht).';
  }
}
const royalSetupModeHist26 = royalSetupMode;
royalSetupMode = function () {
  royalSetupModeHist26();
  const on = $('#lifeMode')?.value === 'hist26',
    box = $('#hist26Field'),
    country = $('#country'),
    label = document.querySelector?.('label[for="name"]'),
    era = $('#startEra')?.closest?.('.field'),
    age = $('#age');
  const show = (el, v) => el?.style && (el.style.display = v ? '' : 'none');
  if (box) box.hidden = !on;
  show(era, !on);
  show(country?.closest?.('.field'), !on);
  if (on && $('#royalSetupHint'))
    $('#royalSetupHint').textContent =
      'Ein eigenständiger Modus: historische Territorien, Stände, Titel und Thronfolge vom Mittelalter bis 1950. Normales Leben und fiktive Königshäuser bleiben unverändert.';
  if (on && $('#currency')) $('#currency').textContent = '(wird nach Stand ausgelost)';
  if (label) label.textContent = on ? 'Vorname' : 'Vollständiger Name';
  if (age?.options && on && ![...age.options].some((o) => o.value === '30')) {
    age.insertAdjacentHTML?.(
      'beforeend',
      '<option value="30">30 Jahre – Lebensmitte</option><option value="45">45 Jahre – erfahren</option>',
    );
  }
  if (on) histSetupRefresh26();
  else if (country) updateCities();
};
const selectGenderHist26 = selectGender;
selectGender = function (k, b) {
  selectGenderHist26(k, b);
  histSetupRefresh26(true);
};

// --- Seiten: Reich, Herrschaft, Staatenwelt, Karte, Chronik ---
const goHist26 = go;
go = function (v, t = '', scroll = true) {
  if (v !== 'realm') return goHist26(v, t, scroll);
  if (!isHist26(s) || (s.event && dialogLocked)) return;
  const old = view;
  view = 'realm';
  tab = t;
  render();
  if (scroll && old !== v) window.scrollTo({ top: 0, behavior: 'instant' });
};
const renderViewHist26 = renderView;
renderView = function () {
  if (view === 'realm' && isHist26(s)) {
    document.documentElement.dataset.simplePage = 'realm';
    return '<div class="simple-screen">' + realmView26() + '</div>';
  }
  if (view === 'realm') view = 'home';
  return renderViewHist26();
};
const mobileNavHist26 = mobileNavHTML;
mobileNavHTML = function () {
  const html = mobileNavHist26();
  if (!isHist26(s)) return html;
  const btn26 =
    '<button class="' +
    (view === 'realm' ? 'active' : '') +
    '" onclick="' +
    esc(simpleGo('realm')) +
    '"><span class="ico">🏰</span>Reich</button>';
  const i = html.indexOf('<button', html.indexOf('<button') + 1);
  return i > 0 ? html.slice(0, i) + btn26 + html.slice(i) : html + btn26;
};
const renderHist26 = render;
render = function () {
  const i = NAV.findIndex((x) => x[0] === 'realm');
  if (isHist26(s) && i < 0) NAV.splice(1, 0, ['realm', '🏰', 'Reich']);
  else if (!isHist26(s) && i >= 0) NAV.splice(i, 1);
  return renderHist26();
};
const portraitHist26 = portrait;
portrait = function (raw, age = 18, rank = null) {
  if (rank == null && typeof s !== 'undefined' && isHist26(s) && raw === s.appearance) rank = histCrown26(s);
  return portraitHist26(raw, age, rank);
};
function histCrown26(l) {
  const t = myTerr26(l),
    role = l.hist26.role;
  if (!t || !['ruler', 'heir', 'child'].includes(role) || !hereditary26(t)) return null;
  if (role === 'ruler')
    return amEmperor26(l) || ['kingdom', 'empire'].includes(t.t) ? 0 : t.t === 'county' ? 2 : 1;
  return role === 'heir' ? (['kingdom', 'empire'].includes(t.t) ? 1 : 2) : 2;
}

function relLabel26(v) {
  return v >= 60
    ? 'Verbündet'
    : v >= 25
      ? 'Freundlich'
      : v > -25
        ? 'Neutral'
        : v > -60
          ? 'Angespannt'
          : 'Rivalität';
}
function money26(v) {
  return fmt(price(s, v));
}
function histBadge26(l) {
  return l.hist26.alt
    ? '<span class="pill hist-alt">🎭 Alternativer Verlauf – fiktiv</span>'
    : '<span class="pill">📚 Historisch orientiert</span>';
}
function realmView26() {
  const h = s.hist26,
    y = histYear26(s),
    t = myTerr26(s),
    w = h.w,
    epoch = byYear(
      HIST_EPOCHS26.map((e) => [e.year, e]),
      y,
    )?.[1];
  const emp = w.emp ? (w.emp.tid ? rulerOf26(s, w.emp.tid) : { name: rulerName26(w.emp.p) }) : null;
  const title = myTitle26(s);
  return (
    simpleTop('Reich & Herrschaft', eraWorld(s).state + ' · ' + eraYear(s)) +
    '<section class="card hist-card">' +
    histBadge26(s) +
    '<h2>' +
    esc(title || s.name) +
    '</h2><p class="small">' +
    (t ? esc(t.n) + ' · Hauptstadt ' + esc(t.c) : 'Lebt in ' + esc(s.city)) +
    (h.house ? ' · ' + esc(houseLabel26(h.house)) : '') +
    '</p>' +
    (h.regent
      ? '<p class="era-note">🧑‍⚖️ Regentschaft: ' +
        esc(h.regent.n) +
        ' regiert bis ' +
        h.regent.until +
        ' für dich.</p>'
      : '') +
    (epoch
      ? '<p class="small">' +
        epoch.icon +
        ' ' +
        esc(epoch.name) +
        (h.alt ? ' (Startpunkt ' + h.start + ')' : '') +
        '</p>'
      : '') +
    '</section>' +
    simpleGroup(
      'Herrschaft',
      [
        h.role === 'ruler'
          ? simpleItem('👑', 'Meine Herrschaft', 'Staatskasse, Steuern und Förderungen', 'myRealmModal26()')
          : '',
        t
          ? simpleItem(
              '📋',
              'Profil: ' + t.n,
              'Herrscher, Finanzen, Thronfolge',
              "terrModal26('" + t.id + "')",
            )
          : '',
        simpleItem(
          '🦅',
          'Kaiser und Reich',
          emp ? emperorTitle26(s, 'm').replace('Kaiser', 'Kaiser:') + ' ' + emp.name : 'Derzeit kein Kaiser',
          'empireModal26()',
        ),
      ].join(''),
    ) +
    simpleGroup('Staatenwelt', [
      simpleItem(
        '🗺️',
        'Karte und Übersicht',
        Object.keys(w.t).length + ' Herrschaften im Jahr ' + y,
        'worldModal26()',
      ),
      simpleItem('📜', 'Hofchronik', 'Geburten, Thronfolgen, Krönungen und Wandel', 'chronicleModal26()'),
      simpleItem('⏳', 'Epoche', epoch ? epoch.fact : '', 'eraTimelineModal()'),
    ]) +
    '<p class="small hist-source">Gebiete, Titel, Häuser und Wahlordnung nach historischen Daten, stark vereinfacht. Personen, Bevölkerung und Geldbeträge sind Spielwerte.</p>'
  );
}
function terrModal26(id) {
  const y = histYear26(s),
    t = terrAt26(id, y),
    st = s.hist26.w.t[id];
  if (!t || !st) return toast('Diese Herrschaft gibt es im Jahr ' + y + ' nicht.');
  const r = rulerOf26(s, id),
    year = eraYear(s),
    inc = terrIncome26(st, t, year),
    exp = terrExpense26(st, t, year),
    heir = st.r && !st.r.me && !st.r.fam && hereditary26(t) ? heirOf26(s, t, st.r) : null,
    ruler = r ? (r.me ? 'Du' : r.name) : 'unbesetzt',
    mine = id === s.hist26.terr;
  const myHeirs = mine && s.hist26.role === 'ruler' ? myHeirs26(s, t) : [];
  modal(
    t.n,
    '<p class="small">' +
      esc(typeOf26(t).label) +
      (isElector26(id, y) ? ' · Kurfürstentum' : '') +
      (s.hist26.w.emp?.tid === id ? ' · Sitz des Kaisers' : '') +
      ' · Hauptstadt ' +
      esc(t.c) +
      '</p>' +
      '<p><b>' +
      esc(ruler) +
      '</b>' +
      (r && !r.me ? ', ' + r.age + ' Jahre' : '') +
      (r?.house ? ' · ' + esc(houseLabel26(r.house)) : '') +
      (r && !r.me && r.npc ? ' <span class="small">(Spielfigur)</span>' : '') +
      '<br><span class="small">' +
      esc(
        r
          ? r.npc?.kind === 'church' || r.npc?.kind === 'council'
            ? typeOf26(t).title[r.g === 'w' ? 1 : 0] + ' von ' + shortName26(t.n)
            : rulerTitle26(t, r.g, y)
          : '',
      ) +
      (st.rg ? ' · Regentschaft: ' + esc(st.rg.n) : '') +
      '</span></p>' +
      simpleMetrics([
        ['Bevölkerung (Spielwert)', 'ca. ' + popOf26(t.w, year).toLocaleString('de-DE')],
        ['Staatskasse', money26(st.tr)],
        ['Einnahmen/Jahr', money26(inc)],
        ['Ausgaben/Jahr', money26(exp)],
        ['Wirtschaftskraft', st.eco + ' %'],
        ['Zufriedenheit', st.sat + ' %'],
        ['Politischer Einfluss', st.inf + ' %'],
        ['Beziehung zu dir', mine ? '—' : relLabel26(st.rel) + ' (' + st.rel + ')'],
      ]) +
      '<h3>Thronfolge</h3><p class="small">' +
      esc(
        typeOf26(t).law === 'elective'
          ? 'Wahl durch das Domkapitel nach dem Tod des Amtsinhabers.'
          : typeOf26(t).law === 'council'
            ? 'Wahl durch Rat oder Parlament.'
            : (lawOf26(s, t) === 'absolute'
                ? 'Erbfolge: ältestes Kind, gleich ob Sohn oder Tochter. '
                : lawOf26(s, t) === 'semi'
                  ? 'Erbfolge: Söhne, ohne Sohn auch Töchter. '
                  : 'Erbfolge: nur Söhne (salisches Recht). ') +
              (heir
                ? 'Nächster Erbe: ' + heir.n + ' (' + (year - heir.b) + ' Jahre).'
                : mine
                  ? ''
                  : 'Kein direkter Erbe – ein Verwandter würde folgen.'),
      ) +
      (myHeirs.length
        ? '<br>Deine Erben: ' + esc(myHeirs.map((p) => p.name + ' (' + p.age + ')').join(', '))
        : '') +
      '</p><div class="button-row">' +
      btn('Karte', 'worldModal26()', 'secondary') +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function myHeirs26(l, t) {
  const law = lawOf26(l, t),
    kids = l.family.filter((p) => p.role === 'child' && p.alive).sort((a, b) => b.age - a.age);
  return heirOrder30(kids, law);
}
let worldFilter26 = 'all';
function worldModal26(filter) {
  if (filter) worldFilter26 = filter;
  const y = histYear26(s),
    w = s.hist26.w,
    groupOf = (t) => typeOf26(t).group;
  const all = Object.keys(w.t)
    .map((id) => terrAt26(id, y))
    .filter(Boolean);
  const pass = (t) => {
    const st = w.t[t.id];
    if (worldFilter26 === 'all') return true;
    if (worldFilter26 === 'elector') return isElector26(t.id, y);
    if (worldFilter26 === 'ally') return t.id !== s.hist26.terr && st.rel >= 60;
    if (worldFilter26 === 'rival') return st.rel <= -40;
    return groupOf(t) === worldFilter26;
  };
  const shown = all.filter(pass).sort((a, b) => b.w - a.w);
  const W = 320,
    H = 360,
    x = (lon) => ((lon - 5.5) / (17 - 5.5)) * (W - 20) + 10,
    yy = (lat) => ((55.2 - lat) / (55.2 - 46.2)) * (H - 20) + 10,
    color = {
      kingdom: '#d4a72c',
      duchy: '#4f8fd6',
      principality: '#5cb38a',
      county: '#9a7fd1',
      church: '#c96d5a',
      city: '#8aa0ad',
      land: '#6fb7c4',
    };
  const dots = all
    .map((t) => {
      const on = pass(t),
        mine = t.id === s.hist26.terr,
        r = 3 + Math.round(t.w / 18);
      return (
        '<g class="map-dot26' +
        (on ? '' : ' dim') +
        '" onclick="terrModal26(\'' +
        t.id +
        '\')"><circle cx="' +
        x(HIST_DEF26[t.id].lon).toFixed(1) +
        '" cy="' +
        yy(HIST_DEF26[t.id].lat).toFixed(1) +
        '" r="' +
        r +
        '" fill="' +
        color[groupOf(t)] +
        '"' +
        (mine ? ' stroke="#fff" stroke-width="2"' : '') +
        '><title>' +
        esc(t.n) +
        '</title></circle>' +
        (on && (t.w >= 55 || mine || worldFilter26 !== 'all')
          ? '<text x="' +
            (x(HIST_DEF26[t.id].lon) + r + 2).toFixed(1) +
            '" y="' +
            (yy(HIST_DEF26[t.id].lat) + 3).toFixed(1) +
            '">' +
            esc(shortName26(t.n)) +
            '</text>'
          : '') +
        '</g>'
      );
    })
    .join('');
  modal(
    'Staatenwelt ' + y,
    '<div class="chips26">' +
      HIST_FILTERS26.map(
        ([k, label]) =>
          '<button type="button" class="chip26' +
          (k === worldFilter26 ? ' on' : '') +
          '" onclick="worldModal26(\'' +
          k +
          '\')">' +
          esc(label) +
          '</button>',
      ).join('') +
      '</div><svg class="map26" viewBox="0 0 ' +
      W +
      ' ' +
      H +
      '" role="img" aria-label="Vereinfachte Karte der Hauptstädte">' +
      dots +
      '</svg><p class="small">Vereinfachte Karte: Die Punkte zeigen die Hauptstädte, keine Grenzen. Tippe auf einen Punkt oder einen Eintrag.</p><div class="simple-list">' +
      (shown.length
        ? shown
            .slice(0, 60)
            .map((t) => {
              const r = rulerOf26(s, t.id),
                st = w.t[t.id];
              return simpleItem(
                isElector26(t.id, y)
                  ? '🗳️'
                  : {
                      kingdom: '👑',
                      duchy: '🦁',
                      principality: '🏰',
                      county: '🛡️',
                      church: '⛪',
                      city: '🏙️',
                      land: '🏛️',
                    }[groupOf(t)],
                t.n,
                (r ? (r.me ? 'Du' : r.name) : '') + ' · ' + relLabel26(st.rel),
                "terrModal26('" + t.id + "')",
              );
            })
            .join('')
        : '<p class="small">Keine Herrschaft passt zu diesem Filter.</p>') +
      '</div>',
  );
}
function empireModal26() {
  const y = histYear26(s),
    w = s.hist26.w,
    e = w.emp,
    electors = electorsAt26(y);
  const er = e ? (e.tid ? rulerOf26(s, e.tid) : { name: rulerName26(e.p) }) : null;
  const order =
    y >= 1871 && y < 1918
      ? 'Die Kaiserwürde ist mit der preußischen Krone verbunden. Reichskanzler, Bundesrat (' +
        (y >= 1911 ? 61 : 58) +
        ' Stimmen, Preußen 17) und Reichstag.'
      : y >= 1806 && !(s.hist26.alt && w.emp)
        ? 'Es gibt kein römisch-deutsches Kaisertum mehr.'
        : y >= 1356
          ? 'Nach der Goldenen Bulle wählen die Kurfürsten den König; für die Mehrheit braucht es ' +
            (Math.floor(electors.length / 2) + 1) +
            ' von ' +
            electors.length +
            ' Stimmen.'
          : 'Vor der Goldenen Bulle (1356) war der Kreis der Königswähler nicht fest geregelt; das Spiel lässt die mächtigsten Fürsten wählen.';
  modal(
    'Kaiser und Reich',
    '<p><b>' +
      esc(er ? emperorTitle26(s, 'm') + ': ' + er.name : 'Derzeit kein Kaiser') +
      '</b>' +
      (e ? '<br><span class="small">' + esc(houseLabel26(e.h)) + ' · seit ' + e.since + '</span>' : '') +
      '</p><p class="small">' +
      esc(order) +
      '</p>' +
      (electors.length
        ? '<h3>Kurfürsten ' +
          y +
          '</h3><div class="simple-list">' +
          electors
            .filter((id) => w.t[id])
            .map((id) => {
              const t = terrAt26(id, y),
                r = rulerOf26(s, id);
              return simpleItem(
                '🗳️',
                rulerTitle26(t, r?.g || 'm', y),
                r ? (r.me ? 'Du' : r.name) : '',
                "terrModal26('" + id + "')",
              );
            })
            .join('') +
          '</div>'
        : '') +
      (y >= 1871 && y < 1918
        ? '<h3>Bundesrat</h3><p class="small">' +
          Object.entries(HIST_BUNDESRAT26)
            .filter(([id]) => w.t[id])
            .map(([id, v]) => esc(shortName26(terrName26(id, y))) + ' ' + v)
            .join(' · ') +
          ' · übrige Staaten je 1</p>'
        : '') +
      (typeof empireExtra26 === 'function' ? empireExtra26() : '') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
let chronicleOwn26 = true;
function chronicleModal26(own) {
  if (own !== undefined) chronicleOwn26 = own;
  const list = (s.hist26.chron || []).filter((e) => (chronicleOwn26 ? e.own : !e.own)).slice(0, 120);
  modal(
    'Hofchronik',
    '<div class="chips26"><button type="button" class="chip26' +
      (chronicleOwn26 ? ' on' : '') +
      '" onclick="chronicleModal26(true)">Familie & Hof</button><button type="button" class="chip26' +
      (chronicleOwn26 ? '' : ' on') +
      '" onclick="chronicleModal26(false)">Reich & Welt</button></div>' +
      (list.length
        ? '<ol class="chron26">' +
          list
            .map(
              (e) =>
                '<li><b>' + e.y + '</b> <span aria-hidden="true">' + e.i + '</span> ' + esc(e.t) + '</li>',
            )
            .join('') +
          '</ol>'
        : '<p class="small">Noch keine Einträge.</p>') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
const PROGRAMS26 = [
  ['trade', '⚖️', 'Handel und Märkte fördern', 0.15, { eco: 4 }],
  ['roads', '🛤️', 'Wege und Brücken ausbauen', 0.12, { eco: 2, sat: 2 }],
  ['schools', '📚', 'Schulen und Gelehrte fördern', 0.1, { inf: 2, sat: 1 }],
  ['poor', '🍞', 'Armenfürsorge und Vorräte', 0.1, { sat: 5 }],
];
function myRealmModal26() {
  const t = myTerr26(s),
    h = s.hist26,
    st = h.w.t[t?.id];
  if (!t || !st || h.role !== 'ruler') return toast('Du regierst derzeit keine Herrschaft.');
  const year = eraYear(s),
    inc = terrIncome26(st, t, year),
    exp = terrExpense26(st, t, year),
    locked = !!h.regent;
  modal(
    'Meine Herrschaft',
    '<p class="small">' +
      esc(rulerTitle26(t, s.gender, histYear26(s))) +
      ' · ' +
      esc(t.n) +
      '</p>' +
      (locked
        ? '<p class="era-note">Unter Regentschaft entscheidet ' +
          esc(h.regent.n) +
          '. Du erhältst jedes Jahr einen Bericht.</p>'
        : '') +
      simpleMetrics([
        ['Staatskasse', money26(st.tr)],
        ['Staatsschulden', money26(st.debt || 0)],
        ['Einnahmen/Jahr', money26(inc)],
        ['Ausgaben/Jahr', money26(exp)],
        ['Privatvermögen', fmt(s.cash)],
        ['Zivilliste/Jahr', money26(Math.round(inc * 0.04))],
        ...(typeof unitedRows27 === 'function' ? unitedRows27(s) : []),
        ...(typeof kammerEur27 === 'function' && kammerEur27(s)
          ? [['Kammergut/Jahr (privat)', money26(kammerEur27(s))]]
          : []),
        ['Zufriedenheit', st.sat + ' %'],
        ['Wirtschaftskraft', st.eco + ' %'],
      ]) +
      '<p class="small">Staatskasse und Privatvermögen sind getrennt: Der Hof erhält jährlich eine feste Zivilliste. Privatgeld kannst du jederzeit der Staatskasse schenken.' +
      (typeof kammerEur27 === 'function' && kammerEur27(s)
        ? ' Dazu gehören dir die Kammergüter – Domänen, Forste, Mühlen und Zehnt: ein Viertel der Einnahmen, getrennt von den Steuern.'
        : '') +
      '</p>' +
      '<h3>Steuern</h3><div class="button-row">' +
      ['Niedrig', 'Normal', 'Hoch']
        .map((n, i) =>
          btn(
            n + ((st.tax ?? 1) === i ? ' ✓' : ''),
            'histTax26(' + i + ')',
            (st.tax ?? 1) === i ? 'primary' : 'secondary',
            locked,
          ),
        )
        .join('') +
      '</div><h3>Förderungen (einmal pro Jahr)</h3><div class="simple-list">' +
      PROGRAMS26.map(([k, icon, name, share]) =>
        simpleItem(
          icon,
          name,
          'Kosten ' + money26(Math.round(inc * share)) + ' aus der Staatskasse',
          "histProgram26('" + k + "')",
          locked || !!s.used['p26' + k] || st.tr < inc * share,
        ),
      ).join('') +
      '</div><h3>Finanzen</h3><div class="button-row">' +
      btn('Kredit aufnehmen', 'histDebt26(1)', 'secondary', locked || (st.debt || 0) > inc * 3) +
      btn('Schulden tilgen', 'histDebt26(-1)', 'secondary', locked || !st.debt || st.tr <= 0) +
      btn('Privatgeld spenden', 'histDonate26()', 'secondary', s.cash < price(s, Math.round(inc * 0.05))) +
      '</div><div class="button-row">' +
      btn('Profil', "terrModal26('" + t.id + "')", 'secondary') +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function histTax26(i) {
  const st = s.hist26.w.t[s.hist26.terr];
  if (!st || !iRule26(s) || s.hist26.regent) return;
  st.tax = clamp(i, 0, 2);
  myRealmModal26();
  finish('Steuersatz: ' + ['niedrig', 'normal', 'hoch'][st.tax] + '.');
}
function histProgram26(k) {
  const p = PROGRAMS26.find((x) => x[0] === k),
    t = myTerr26(s),
    st = s.hist26.w.t[t?.id];
  if (!p || !st || !iRule26(s) || s.hist26.regent || s.used['p26' + k]) return;
  const cost = Math.round(terrIncome26(st, t, eraYear(s)) * p[3]);
  if (st.tr < cost) return toast('Die Staatskasse reicht dafür nicht.');
  st.tr -= cost;
  for (const [key, v] of Object.entries(p[4])) st[key] = clamp(st[key] + v);
  s.used['p26' + k] = true;
  chron26(s, p[1], p[2] + ' ' + inTerr26(t.n) + '.', true);
  myRealmModal26();
  finish(p[2] + ': beschlossen.');
}
function histDebt26(dir) {
  const t = myTerr26(s),
    st = s.hist26.w.t[t?.id];
  if (!st || !iRule26(s) || s.hist26.regent) return;
  const amount = Math.round(terrIncome26(st, t, eraYear(s)) * 0.5);
  if (dir > 0) {
    st.debt = (st.debt || 0) + amount;
    st.tr += amount;
  } else {
    const pay = Math.min(st.debt || 0, Math.max(0, st.tr), amount);
    st.debt -= pay;
    st.tr -= pay;
  }
  myRealmModal26();
  finish(dir > 0 ? 'Kredit aufgenommen (6 % Zinsen im Jahr).' : 'Schulden getilgt.');
}
function histDonate26() {
  const t = myTerr26(s),
    st = s.hist26.w.t[t?.id];
  if (!st || !iRule26(s)) return;
  const base = Math.round(terrIncome26(st, t, eraYear(s)) * 0.05),
    cost = price(s, base);
  if (s.cash < cost) return toast('Dein Privatvermögen reicht nicht.');
  s.cash = round2(s.cash - cost);
  st.tr += base;
  st.sat = clamp(st.sat + 1);
  myRealmModal26();
  finish('Du schenkst der Staatskasse ' + fmt(cost) + '.');
}

// Startseite: Hinweis auf das Reich
const simpleHomeHist26 = simpleHome;
simpleHome = function (...args) {
  const html = simpleHomeHist26(...args);
  if (!isHist26(s)) return html;
  const t = myTerr26(s),
    card =
      '<section class="card hist-card hist-home">' +
      histBadge26(s) +
      '<p><b>' +
      esc(myTitle26(s) || 'Untertan' + (s.gender === 'w' ? 'in' : '') + ' im Reich') +
      '</b>' +
      (t ? '<br><span class="small">' + esc(t.n) + '</span>' : '') +
      '</p>' +
      btn('🏰 Reich & Herrschaft', simpleGo('realm'), 'secondary') +
      '</section>';
  const i = html.indexOf('</header>');
  return i > 0 ? html.slice(0, i + 9) + card + html.slice(i + 9) : card + html;
};
