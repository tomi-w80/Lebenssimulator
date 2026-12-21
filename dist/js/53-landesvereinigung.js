/* Version 27.3 – Länder durch Heirat vereinen (Abenteuer „Vom Bauernsohn zum Reichsgrafen“ und ab 27.4 Normalmodus).
 *
 * Wer als Graf/Gräfin regiert und eine regierende Person oder ein Kind eines Herrscherhauses heiratet – oder
 * eines seiner Kinder per Heiratsbündnis in ein solches Haus verheiratet –, vereint beide Länder, wenn das andere Land gleich groß oder größer ist (Rang nach RANK26; keine Kurfürstentümer,
 * Königreiche oder geistlichen Herrschaften). Der bisherige Herrscher überlässt das Land dem Brautpaar.
 * Danach:
 * - ein gemeinsamer Titel nach dem ranghöchsten Land: „Herzog von Lothringen und Henneberg“;
 * - eine gemeinsame Staatskasse (Kassen und Schulden werden jedes Jahr zusammengeführt);
 * - Kammergut und Zivilliste aus allen vereinten Ländern; Kinder tragen die Titel des ranghöchsten Landes.
 * Das ist ein fiktiver Spielverlauf und wird so in der Chronik vermerkt.
 * Version 27.4: gilt auch im historischen Normalmodus, wenn man ein Land von der Grafschaft bis zum
 * Erzherzogtum regiert (Königreiche und geistliche Länder bleiben bei der bisherigen Personalunion).
 * Version 27.6: Auch Königreiche und Kurfürstentümer lassen sich durch Heirat vereinen (z. B. Böhmen). Ist das
 * neue Land ranghöher, wird es zum Hauptland: Man wird König bzw. Kurfürst und stimmt bei Wahlen mit. Bei
 * jedem Heiratsbündnis der Kinder steht die Ehepartnerin bzw. der Ehepartner im Profil des Kindes
 * („Verheiratet mit Ludmila, Prinzessin von Böhmen“). Ältere Spielstände werden einmalig nachgetragen.
 * Version 28.1: Auch kleinere Länder werden vereint (z. B. Österreich mit dem Königreich Böhmen). Der Titel nennt
 * jedes Land mit seinem Rang („König von Böhmen, Erzherzog von Österreich, Herzog von Bayern und Graf von
 * Wernigerode“). Wer viele Länder hat, kann dem Reich einen eigenen Namen geben (l.hist26.realm28, Modul 61):
 * dann heißt es z. B. „König von Osten“ und „Kronprinz von Osten“.
 * Zustand: l.hist26.united27 = [Territorium-IDs], die durch Heirat vereint wurden (ohne das Hauptland).
 */
const UNION_TYPES27 = [...GRAF_TYPES27, 'kingdom'];

function unionOk27(l, c) {
  if (!c?.tid || !grafLine27(l) || !iRule26(l) || !/^[rk]:/.test(c.key || '')) return false;
  const h = l.hist26,
    y = histYear26(l),
    t = terrAt26(c.tid, y);
  if (!t || !UNION_TYPES27.includes(t.t) || !hereditary26(t)) return false;
  if (c.tid === h.terr || myLands26(l).includes(c.tid)) return false;
  const own = terrAt26(h.terr, y);
  return !!own && UNION_TYPES27.includes(own.t) && hereditary26(own);
}
const unitedLands27 = (l) => {
  const y = histYear26(l);
  return myLands26(l)
    .map((id) => terrAt26(id, y))
    .filter(Boolean)
    .sort((a, b) => terrRank26(b.id, y) - terrRank26(a.id, y));
};
const isUnited27 = (l) => grafLine27(l) && (l.hist26.united27 || []).some((id) => myLands26(l).includes(id));
const joinNames27 = (names) =>
  names.length < 2 ? names[0] || '' : names.slice(0, -1).join(', ') + ' und ' + names.at(-1);
const unitedNames27 = (l) => joinNames27(unitedLands27(l).map((t) => shortName26(t.n)));
// Eigener Name des Reichs (Modul 61) oder alle Ländernamen: „Kronprinz von Osten“
const realmName28 = (l) => (isUnited27(l) && l.hist26.realm28) || unitedNames27(l);
// „König von Böhmen, Erzherzog von Österreich, Herzog von Bayern und Lothringen und Graf von Wernigerode“:
// jedes Land mit seinem eigenen Rang; mit eigenem Reichsnamen „König von Osten“.
function unitedTitle27(l, g) {
  const lands = unitedLands27(l),
    y = histYear26(l);
  if (!lands.length) return '';
  const word = (t) => rulerTitle26(t, g, y).split(' von ')[0].split(' in ')[0];
  // Ausgerufenes Kaiserreich (Version 29): „Kaiser von Osten“
  const top = l.hist26.emp29 && lands.length > 1 ? (g === 'w' ? 'Kaiserin' : 'Kaiser') : word(lands[0]);
  if (l.hist26.realm28 && lands.length > 1) return top + ' von ' + l.hist26.realm28;
  const groups = [];
  for (const t of lands) {
    const w = word(t),
      grp = groups.find((x) => x.w === w);
    if (grp) grp.n.push(shortName26(t.n));
    else groups.push({ w, n: [shortName26(t.n)] });
  }
  return joinNames27(groups.map((x) => x.w + ' von ' + joinNames27(x.n)));
}

// Heiratsliste: Wer ein Land regiert, sieht alle Personen, deren Land sich vereinen ließe, vorne – auch Töchter und
// Söhne bis 8 Jahre älter als man selbst (die normale Liste endet bei 36 Jahren und zeigt nur neun Personen).
const matchListUnion27 = matchList26;
matchList26 = function (l) {
  const out = matchListUnion27(l);
  if (!grafLine27(l) || !iRule26(l)) return out;
  const h = l.hist26,
    y = histYear26(l),
    year = eraYear(l),
    want = l.gender === 'w' ? 'm' : 'w',
    maxAge = Math.max(36, Math.min(50, l.age + 8)),
    extra = [];
  for (const id of Object.keys(h.w.t)) {
    const t = terrAt26(id, y),
      r = h.w.t[id]?.r;
    if (!t || !r || r.me || r.fam || !hereditary26(t) || id === h.terr) continue;
    const rank = terrRank26(id, y);
    if (!r.sp && r.g === want && year - r.b >= 18 && year - r.b <= 50 && !(r.k || []).some((k) => !k.d))
      extra.push({ key: 'r:' + id, tid: id, n: r.n, g: r.g, b: r.b, h: r.h, rank, ruler: true });
    (r.k || []).forEach((k, i) => {
      const age = year - k.b;
      if (!k.d && !k.mar && k.g === want && age >= 18 && age <= maxAge)
        extra.push({ key: 'k:' + id + ':' + i, tid: id, n: k.n, g: k.g, b: k.b, h: r.h, rank: rank - 6 });
    });
  }
  const union = extra.filter((c) => unionOk27(l, c));
  return [...union, ...out.filter((c) => !union.some((u) => u.key === c.key))];
};

// Prüfung zeigt die Vereinigung vorab
const matchCheckUnion27 = matchCheck26;
matchCheck26 = function (l, c) {
  const m = matchCheckUnion27(l, c);
  if (!unionOk27(l, c) || m.morg) return m;
  const t = terrAt26(c.tid, histYear26(l));
  m.union27 = true;
  m.checks.push([
    'Vereinigung',
    t.n + ' wird mit deinem Land vereint: gemeinsamer Titel, gemeinsame Staatskasse (fiktiver Spielverlauf)',
    'ok',
  ]);
  return m;
};

const marryMatchUnion27 = marryMatch26;
marryMatch26 = function (l, c, m, cost) {
  const unite = unionOk27(l, c) && !m.morg,
    st = c.tid ? l.hist26.w.t[c.tid] : null,
    before = st?.r && !st.r.fam && !st.r.me ? rulerName26(st.r) : null;
  const r = marryMatchUnion27(l, c, m, cost);
  if (unite) uniteLands27(l, c.tid, currentPartner(l), before);
  return r;
};

function uniteLands27(l, tid, p, before) {
  const h = l.hist26,
    y = histYear26(l),
    year = eraYear(l),
    st = h.w.t[tid],
    t = terrAt26(tid, y),
    main = h.w.t[h.terr];
  if (!st || !t || !main) return;
  st.r = { me: true, co: p?.id || null };
  st.since = year;
  delete st.rg;
  const u = (h.unions26 ||= []);
  if (!u.includes(tid)) u.push(tid);
  const un = (h.united27 ||= []);
  if (!un.includes(tid)) un.push(tid);
  if (h.claims26) delete h.claims26[tid];
  if (terrRank26(tid, y) > terrRank26(h.terr, y)) switchMain27(l, tid);
  mergeTreasury27(l);
  st.rel = 100;
  if (p) p.job = unitedTitle27(l, p.gender);
  if (before)
    chron26(
      l,
      '📜',
      before + ' überlässt ' + t.n + ' dem Brautpaar und zieht sich vom Regieren zurück.',
      true,
    );
  chron26(
    l,
    '🤝',
    'Vereinigung durch Heirat: ' +
      unitedLands27(l)
        .map((x) => x.n)
        .join(' und ') +
      ' bilden nun ein Land mit gemeinsamer Staatskasse. Du bist jetzt ' +
      unitedTitle27(l, l.gender) +
      '. (Fiktiver Spielverlauf.)',
    true,
  );
  addLog(
    l,
    '🤝 Eure Länder sind vereint: ' + unitedTitle27(l, l.gender) + '.',
    l.adv27 ? 'Abenteuer' : 'Herrschaft',
    'good',
  );
}
// Das ranghöhere Land wird Hauptland (Titel, Kurstimme, Staatskasse); das bisherige zählt zu den vereinten
function switchMain27(l, tid) {
  const h = l.hist26,
    old = h.terr;
  if (!old || old === tid) return;
  if (h.w?.emp?.tid === old) h.w.emp.tid = tid;
  h.terr = tid;
  h.unions26 = (h.unions26 || []).filter((id) => id !== tid);
  if (!h.unions26.includes(old)) h.unions26.push(old);
  h.united27 = (h.united27 || []).filter((id) => id !== tid);
  if (!h.united27.includes(old)) h.united27.push(old);
}
// Gemeinsame Staatskasse: Kassen und Schulden der vereinten Länder fließen in die Hauptkasse
function mergeTreasury27(l) {
  const h = l.hist26,
    main = h.w.t[h.terr];
  if (!main) return;
  for (const id of h.united27 || []) {
    const st = h.w.t[id];
    if (!st || id === h.terr || !st.r?.me) continue;
    main.tr = Math.round((main.tr || 0) + (st.tr || 0));
    main.debt = Math.round((main.debt || 0) + (st.debt || 0));
    st.tr = 0;
    st.debt = 0;
  }
}
const yearAdvanceUnion27 = yearAdvance;
yearAdvance = function (l, ...args) {
  const r = yearAdvanceUnion27(l, ...args);
  if (l?.hist26?.united27?.length) mergeTreasury27(l);
  return r;
};

// Titel
const myTitleUnion27 = myTitle26;
myTitle26 = function (l) {
  if (!(l?.hist26 && isUnited27(l) && iRule26(l))) return myTitleUnion27(l);
  // 28.2: Kaiser- bzw. Königswürde des Reichs und Reichsämter bleiben vor dem Ländertitel stehen
  let t = unitedTitle27(l, l.gender);
  if (amEmperor26(l)) {
    const e = l.hist26.w.emp,
      head =
        e.crowned === false && histYear26(l) < 1871
          ? l.gender === 'w'
            ? 'Römisch-deutsche Königin'
            : 'Römisch-deutscher König'
          : emperorTitle26(l, l.gender);
    t = head + ', ' + t;
  }
  const office = typeof krOffice26 === 'function' ? krOffice26(l) : '';
  return office ? t + ', ' + office : t;
};
const childTitleUnion27 = childTitle27;
childTitle27 = function (l, p) {
  if (p.role !== 'child' || !isUnited27(l) || !iRule26(l)) return childTitleUnion27(l, p);
  const top = unitedLands27(l)[0],
    type = typeOf26(top),
    by = ' von ' + realmName28(l),
    k = p.gender === 'w' ? 1 : 0,
    heir = myHeirs26(l, top)[0];
  if (p.alive && heir?.id === p.id && type.heir) return type.heir[k] + by;
  if (top.t === 'county') return countKid27(p, by);
  return (type.kid ? type.kid[k] : k ? 'Prinzessin' : 'Prinz') + by;
};
const roleUnion27 = role;
role = function (p) {
  const base = roleUnion27(p);
  if (!s || p.role !== 'partner' || p.id !== s.partner || !s.married || !s.hist26 || !isUnited27(s))
    return base;
  const t = unitedTitle27(s, p.gender);
  return base.includes(t) ? base : base + ' · ' + t;
};

// Herrschafts-Ansicht: vereinte Länder und gemeinsame Einnahmen
function unitedRows27(l) {
  if (!isUnited27(l)) return [];
  const year = eraYear(l),
    inc = unitedLands27(l).reduce((n, t) => n + terrIncome26(l.hist26.w.t[t.id], t, year), 0);
  return [
    ['Vereinte Länder', unitedLands27(l).length + ' · ' + unitedNames27(l)],
    ['Einnahmen aller Länder/Jahr', money26(inc)],
  ];
}

// Heiratsbündnis der Kinder (Diplomatie): auch das vereint die Länder
const diplomacyUnion27 = diplomacy26;
diplomacy26 = function (tid, k, force) {
  const l = s,
    st = l?.hist26?.w.t[tid],
    marry = k === 'marriage' && st?.r,
    unite = marry && unionOk27(l, { key: 'k:' + tid, tid }),
    before = unite && !st.r.fam && !st.r.me ? rulerName26(st.r) : null,
    m = marry ? myMatchKid26(l, tid) : null;
  const r = diplomacyUnion27(tid, k, force);
  if (m && m.c.married26?.tid === tid) {
    spouseStory27(l, m.c, true);
    if (unite) {
      uniteLands27(l, tid, null, before);
      forceClose();
      finish('Heiratsbündnis: Die Länder sind vereint!');
    }
  }
  return r;
};
// Ehepartner aus einem Heiratsbündnis im Profil des Kindes: „Ludmila, Prinzessin von Böhmen“
function spouseName27(l, c) {
  const m = c.married26,
    t = m?.tid ? terrAt26(m.tid, histYear26(l)) : null,
    first = String(m?.n || '').split(' von ')[0],
    g = c.gender === 'w' ? 'm' : 'w',
    title = t ? kidTitle26(t, g) : '';
  return title ? first + ', ' + title : m?.n || '';
}
function spouseStory27(l, c, log) {
  if (!c.married26 || typeof story25 !== 'function') return;
  const st = story25(c);
  if (st.spouse && !st.spouse.gone) return;
  st.spouse = { name: spouseName27(l, c), y: c.married26.y ?? storyYear25(l) };
  delete st.dating;
  if (log) storyAdd25(l, c, '💍', 'heiratet ' + st.spouse.name + ' (Heiratsbündnis).', true);
}
// Kinder, die schon (in ihrer eigenen Lebensgeschichte) verheiratet sind, stehen nicht mehr zur Wahl
myMatchKid26 = function (l, tid) {
  const st = l.hist26.w.t[tid],
    year = eraYear(l);
  if (!st?.r || st.r.me || st.r.fam || !st.r.k) return null;
  for (const c of l.family.filter(
    (p) =>
      p.role === 'child' &&
      p.alive &&
      p.age >= 18 &&
      !p.married26 &&
      !p.spouse &&
      !(p.story25?.spouse && !p.story25.spouse.gone),
  )) {
    const i = st.r.k.findIndex(
      (k) => !k.d && !k.mar && k.g !== c.gender && year - k.b >= 18 && year - k.b <= 40,
    );
    if (i >= 0) return { c, i };
  }
  return null;
};
// Kurstimme eines vereinten Landes gibt der Spieler selbst ab
const electionPickUnion27 = electionPick26;
electionPick26 = function (l, el, v, among) {
  const h = l.hist26;
  if (v !== h.terr && iRule26(l) && myLands26(l).includes(v))
    return electionPickUnion27(l, el, h.terr, among);
  return electionPickUnion27(l, el, v, among);
};
// Einmalig für ältere Spielstände: Ehepartner nachtragen, Heiratsbündnisse mit Königreichen/Kurfürstentümern vereinen
const ensureLifeUnion27 = ensureLife;
ensureLife = function (l, ...args) {
  const r = ensureLifeUnion27(l, ...args);
  const h = l?.hist26;
  if (h?.w?.t && !h.fix276 && Array.isArray(l.family)) {
    h.fix276 = true;
    for (const c of l.family.filter((p) => p.role === 'child' && p.married26)) spouseStory27(l, c, false);
    if (iRule26(l))
      for (const c of l.family.filter((p) => p.role === 'child' && p.alive && p.married26?.tid)) {
        const tid = c.married26.tid,
          st = h.w.t[tid];
        if (st?.r && !st.r.me && !st.r.fam && unionOk27(l, { key: 'k:' + tid, tid }))
          uniteLands27(l, tid, null, rulerName26(st.r));
      }
  }
  return r;
};
const diploHTMLUnion27 = diploHTML26;
diploHTML26 = function (tid) {
  const html = diploHTMLUnion27(tid);
  if (!html || !s || !unionOk27(s, { key: 'k:' + tid, tid })) return html;
  return html.replace(
    '<div class="list26">',
    '<p class="era-note">Ein Heiratsbündnis mit diesem Haus vereint das Land mit deinem (gemeinsamer Titel, gemeinsame Staatskasse).</p><div class="list26">',
  );
};
