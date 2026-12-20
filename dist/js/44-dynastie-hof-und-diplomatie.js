'use strict';
/* Version 26, Etappe 3: Dynastie, Hof und Diplomatie im historischen Modus.
 * - Erziehung von Prinzen und Prinzessinnen (Privatlehrer, Sprachen, Staatskunde, Kavalierstour)
 * - Heiratsverhandlungen mit Prüfung von Rang, Herkunft, Verwandtschaft, Beziehungen und Einverständnis
 * - Erbansprüche und Personalunion: mehrere Herrschaften in einer Hand, jede mit eigener Kasse
 * - Dynastie: Herrscherliste der Familie über alle Generationen
 * - Diplomatie mit jeder Herrschaft, Hofstaat mit Kompetenz, Loyalität und Gehalt, Schlösser und Residenz
 * Alles gilt nur für historische Leben (s.hist26). Die fiktive Monarchie bleibt unberührt.
 * Geldwerte sind Spielwerte in heutigen Euro und werden mit price() in die Währung der Epoche umgerechnet. */

function chips26x(list, cur, fn) {
  return (
    '<div class="chips26">' +
    list
      .map(
        ([k, n]) =>
          '<button type="button" class="chip26' +
          (k === cur ? ' on' : '') +
          '" onclick="' +
          fn +
          "('" +
          k +
          '\')">' +
          esc(n) +
          '</button>',
      )
      .join('') +
    '</div>'
  );
}

// --- Rang ---
const RANK26 = {
  empire: 100,
  kingdom: 90,
  archduchy: 85,
  grandduchy: 80,
  duchy: 72,
  margraviate: 66,
  landgraviate: 66,
  palatinate: 66,
  principality: 60,
  county: 45,
};
function terrRank26(tid, year) {
  const t = terrAt26(tid, year);
  if (!t) return 0;
  const r = RANK26[t.t] || 0;
  return r && isElector26(tid, year) ? Math.max(r, 80) : r;
}
function myRank26(l) {
  const h = l.hist26,
    y = histYear26(l),
    own = [h.terr, ...(h.unions26 || [])].filter((id) => id && terrAt26(id, y));
  if (amEmperor26(l)) return 100;
  if (['ruler', 'heir', 'child'].includes(h.role) && own.length)
    return Math.max(...own.map((id) => terrRank26(id, y))) - (h.role === 'child' ? 6 : 0);
  if ((h.unions26 || []).length) return Math.max(...own.map((id) => terrRank26(id, y)));
  if (h.former) return 50;
  return { gentry: 30, burgher: 12, peasant: 4 }[h.estate] ?? 30;
}
const noble26 = (l) => isHist26(l) && myRank26(l) >= 30;

// Herrschaften, die man selbst regiert (Haupt- und Nebenland in Personalunion).
const myLands26 = (l) =>
  [l.hist26.role === 'ruler' ? l.hist26.terr : null, ...(l.hist26.unions26 || [])].filter(
    (id) => id && l.hist26.w.t[id]?.r?.me && terrAt26(id, histYear26(l)),
  );
const rulesAny26 = (l) => isHist26(l) && myLands26(l).length > 0;
const canGovern26 = (l) => rulesAny26(l) && !underRegency26(l) && l.age >= 16;
function myTreasury26(l) {
  const id = myLands26(l)[0];
  return id ? l.hist26.w.t[id] : null;
}

// --- Erziehung ---
const EDU_SUBJECTS26 = [
  { k: 'lang', i: '🗣️', n: 'Sprachen', d: 'Latein und die Sprachen der Höfe' },
  { k: 'hist', i: '📚', n: 'Geschichte', d: 'Herkunft der Häuser, Recht und Glauben' },
  { k: 'dipl', i: '🤝', n: 'Diplomatie und Staatskunde', d: 'Verhandeln, Verwalten, Regieren' },
  { k: 'mil', i: '⚔️', n: 'Militärische Ausbildung', d: 'Reiten, Fechten, Kriegskunst', from: 12 },
  { k: 'court', i: '🎼', n: 'Höfische Ausbildung', d: 'Etikette, Tanz, Musik, Jagd' },
];
function eduLangs26(y) {
  if (y < 1650) return ['Latein', 'Italienisch', 'Spanisch'];
  if (y < 1900) return ['Latein', 'Französisch', 'Italienisch', 'Englisch'];
  return ['Englisch', 'Französisch', 'Latein'];
}
function edu26(l) {
  return (l.hist26.edu26 ||= { lang: 0, hist: 0, dipl: 0, mil: 0, court: 0, langs: [] });
}
const diplSkill26 = (l) => {
  const e = l.hist26.edu26,
    adv = court26(l).adviser;
  return Math.round((e ? e.dipl * 0.7 + e.court * 0.2 + e.lang * 0.1 : 0) + (adv ? adv.c / 5 : 0));
};
const inEducation26 = (l) => noble26(l) && l.age >= 6 && l.age <= 20;
function tutorAt26(l) {
  if (court26(l).tutor) return court26(l).tutor;
  // Eltern mit eigenem Hof: Privatlehrer sind am Hof selbstverständlich.
  return ['heir', 'child'].includes(l.hist26.role) ? { c: 60 } : null;
}
function eduYear26(l) {
  if (!inEducation26(l)) return;
  const e = edu26(l),
    focus = l.hist26.eduFocus26,
    tutor = tutorAt26(l),
    y = histYear26(l);
  for (const sub of EDU_SUBJECTS26) {
    if (sub.from && l.age < sub.from) continue;
    e[sub.k] = clamp(
      e[sub.k] + rand(1, 3) + (focus === sub.k ? 6 : 0) + (tutor ? Math.round(tutor.c / 40) : 0),
    );
  }
  const langs = eduLangs26(y),
    next = langs.find((x) => !e.langs.includes(x));
  if (next && e.lang >= [15, 40, 65, 85][e.langs.length]) {
    e.langs.push(next);
    addLog(l, '🗣️ Du sprichst jetzt ' + next + '.', 'Hof', 'good');
  }
  if (focus === 'hist' || focus === 'lang') l.edu = clamp(l.edu + 1);
  if (focus === 'mil') l.health = clamp(l.health + 1);
  if (focus === 'court') l.looks = clamp(l.looks + 1);
  // Die Eltern tragen die Kosten für Erziehung und Unterhalt.
  if (l.age < 18) {
    const parent = l.family.find((p) => ['father', 'mother'].includes(p.role) && p.alive && p.wealth > 0);
    if (parent) parent.wealth = Math.max(0, round2(parent.wealth - price(l, 6000)));
  }
  if (e.mil >= 60 && !e.knight && l.age >= 18 && l.gender === 'm') {
    e.knight = true;
    chron26(
      l,
      '⚔️',
      y < 1500
        ? 'Ritterschlag: ' + l.name + ' wird zum Ritter geschlagen.'
        : l.name + ' erhält ein Offizierspatent.',
      true,
    );
  }
}
function eduModal26() {
  if (!inEducation26(s)) return toast('Die höfische Erziehung ist nur für junge Adelige möglich.');
  const e = edu26(s),
    y = histYear26(s),
    f = s.hist26.eduFocus26,
    tutor = tutorAt26(s),
    used = s.used.edu26;
  modal(
    'Erziehung am Hof',
    '<p class="small">' +
      (tutor ? 'Privatlehrer unterrichten dich' : 'Du lernst ohne eigenen Privatlehrer') +
      (s.age < 18 ? ' · Die Kosten tragen deine Eltern.' : ' · Du zahlst deine Ausbildung selbst.') +
      '</p>' +
      simpleMetrics([
        ...EDU_SUBJECTS26.map((x) => [x.i + ' ' + x.n, e[x.k] + ' %']),
        ['Sprachen', e.langs.length ? e.langs.join(', ') : '—'],
      ]) +
      '<h3>Schwerpunkt für dieses Jahr</h3><div class="list26">' +
      EDU_SUBJECTS26.map((x) =>
        btn(
          x.i + ' ' + x.n + (f === x.k ? ' ✓' : ''),
          "eduFocus26('" + x.k + "')",
          f === x.k ? 'primary' : 'secondary',
          !!(x.from && s.age < x.from),
        ),
      ).join('') +
      '</div><h3>Reisen und Begegnungen</h3><div class="button-row">' +
      btn('🏰 Einen anderen Hof besuchen', 'courtVisit26()', 'secondary', used || s.age < 10) +
      (y >= 1600
        ? btn('🧳 Kavalierstour', 'grandTour26()', 'secondary', !!e.tour || s.age < 16 || s.age > 24)
        : '') +
      btn('Schließen', 'closeModal()') +
      '</div>' +
      '<p class="small">Hofbesuche bringen Kontakte zu anderen Adelsfamilien. ' +
      (y >= 1600 ? 'Die Kavalierstour führt mit 16 bis 24 Jahren an die großen Höfe Europas.' : '') +
      '</p>',
  );
}
function eduFocus26(k) {
  const sub = EDU_SUBJECTS26.find((x) => x.k === k);
  if (!sub || !inEducation26(s) || (sub.from && s.age < sub.from)) return;
  s.hist26.eduFocus26 = k;
  eduModal26();
  finish('Schwerpunkt: ' + sub.n);
}
function courtVisit26() {
  if (!inEducation26(s) || s.used.edu26 || s.age < 10) return;
  const y = histYear26(s),
    mine = myRank26(s),
    list = Object.keys(s.hist26.w.t).filter(
      (id) => id !== s.hist26.terr && terrRank26(id, y) && Math.abs(terrRank26(id, y) - mine) <= 30,
    ),
    id = pick(list.length ? list : Object.keys(s.hist26.w.t));
  const st = s.hist26.w.t[id],
    t = terrAt26(id, y);
  if (!st || !t) return;
  s.used.edu26 = true;
  st.rel = Math.min(100, st.rel + rand(4, 9));
  const met = (s.hist26.met26 ||= []);
  if (!met.includes(id)) met.push(id);
  edu26(s).court = clamp(edu26(s).court + 3);
  chron26(
    s,
    '🏰',
    'Besuch am Hof von ' + t.n + ' in ' + t.c + '. Du lernst die Familie des Hauses kennen.',
    true,
  );
  eduModal26();
  finish('Besuch in ' + t.c + '.');
}
function grandTourCost26(l) {
  return price(l, 120000 + myRank26(l) * 2000);
}
function grandTour26() {
  const e = edu26(s),
    y = histYear26(s);
  if (!inEducation26(s) || e.tour || y < 1600 || s.age < 16 || s.age > 24) return;
  const cost = grandTourCost26(s),
    parent = s.family.find((p) => ['father', 'mother'].includes(p.role) && p.alive && p.wealth >= cost);
  if (s.age < 18 && parent) parent.wealth = round2(parent.wealth - cost);
  else if (s.cash >= cost) spend(s, cost, 'Kavalierstour');
  else return toast('Die Kavalierstour kostet ' + fmt(cost) + '.');
  e.tour = y;
  e.dipl = clamp(e.dipl + 15);
  e.lang = clamp(e.lang + 10);
  e.court = clamp(e.court + 10);
  const cities = y < 1800 ? 'Paris, Rom und Venedig' : 'Paris, Rom und London';
  const big = Object.keys(s.hist26.w.t)
    .filter((id) => terrRank26(id, y) >= 66)
    .slice(0, 3);
  for (const id of big) s.hist26.w.t[id].rel = Math.min(100, s.hist26.w.t[id].rel + 5);
  chron26(
    s,
    '🧳',
    'Kavalierstour über ' + cities + ': Du lernst Sprachen, Diplomatie und höfische Sitten.',
    true,
  );
  eduModal26();
  finish('Kavalierstour abgeschlossen.');
}

// --- Heiratsverhandlungen ---
function matchList26(l) {
  const h = l.hist26,
    y = histYear26(l),
    year = eraYear(l),
    want = l.gender === 'w' ? 'm' : 'w',
    out = [];
  for (const id of Object.keys(h.w.t)) {
    const t = terrAt26(id, y),
      st = h.w.t[id],
      r = st?.r;
    if (!t || !r || r.me || r.fam || !hereditary26(t) || id === h.terr) continue;
    const rank = terrRank26(id, y);
    if (!r.sp && r.g === want && year - r.b >= 18 && year - r.b <= 50 && !(r.k || []).some((k) => !k.d))
      out.push({ key: 'r:' + id, tid: id, n: r.n, g: r.g, b: r.b, h: r.h, rank, ruler: true });
    (r.k || []).forEach((k, i) => {
      const age = year - k.b;
      if (!k.d && !k.mar && k.g === want && age >= 18 && age <= 36)
        out.push({ key: 'k:' + id + ':' + i, tid: id, n: k.n, g: k.g, b: k.b, h: r.h, rank: rank - 6 });
    });
  }
  // Niederer Adel: wechselt jedes Jahr.
  if (h.low26?.y !== year)
    h.low26 = {
      y: year,
      list: [0, 1, 2].map(() => ({
        n: pick(HIST_NAMES26[want]),
        g: want,
        b: year - (l.age + rand(-6, 4)),
        h: pick(HIST_NOBLE_FAMILIES26),
      })),
    };
  h.low26.list.forEach((p, i) => {
    if (!p.mar && year - p.b >= 18) out.push({ key: 'n:' + i, tid: null, ...p, rank: 30 });
  });
  // Vorne: ebenbürtige Häuser, gute Beziehungen und Familien, die man bei Hofbesuchen kennengelernt hat.
  const mine = myRank26(l),
    score = (c) =>
      Math.abs(c.rank - mine) - (h.w.t[c.tid]?.rel || 0) / 5 - ((h.met26 || []).includes(c.tid) ? 10 : 0);
  return out.sort((a, b) => score(a) - score(b)).slice(0, 9);
}
function matchByKey26(l, key) {
  return matchList26(l).find((c) => c.key === key) || null;
}
function matchName26(c, y) {
  const t = c.tid ? terrAt26(c.tid, y) : null;
  return c.n + ' ' + (t ? 'von ' + shortName26(t.n) : 'von ' + c.h);
}
function matchTitle26(c, y) {
  const t = c.tid ? terrAt26(c.tid, y) : null;
  if (c.ruler && t) return rulerTitle26(t, c.g, y);
  if (t) return kidTitle26(t, c.g) || (c.g === 'w' ? 'Edelfrau' : 'Edelmann');
  return y < 1450 ? (c.g === 'w' ? 'Edelfrau' : 'Ritter') : c.g === 'w' ? 'Freiin' : 'Freiherr';
}
function matchCheck26(l, c) {
  const h = l.hist26,
    y = histYear26(l),
    year = eraYear(l),
    st = c.tid ? h.w.t[c.tid] : null,
    mine = myRank26(l),
    diff = c.rank - mine,
    t = c.tid ? terrAt26(c.tid, y) : null;
  const kin = !!(c.h && h.house && c.h === h.house);
  const rel = st ? st.rel : 20;
  const heir =
    t && st?.r && (c.ruler || (heirOf26(l, t, st.r)?.n === c.n && heirOf26(l, t, st.r)?.b === c.b));
  const morg = mine >= 60 && c.rank < 40;
  const checks = [
    [
      'Rang',
      Math.abs(diff) <= 20
        ? 'ebenbürtig'
        : diff > 20
          ? 'höherer Rang – schwerer zu gewinnen'
          : morg
            ? 'nicht standesgemäß'
            : 'niedrigerer Rang',
      Math.abs(diff) <= 20 ? 'ok' : morg ? 'warn' : 'info',
    ],
    ['Herkunft', t ? t.n + ' (' + typeOf26(t).label + ')' : 'Niederer Adel, ' + houseLabel26(c.h), 'info'],
    [
      'Verwandtschaft',
      kin ? 'zu nah verwandt – nicht möglich' : 'keine nahe Verwandtschaft',
      kin ? 'no' : 'ok',
    ],
    [
      'Beziehung der Häuser',
      st ? relLabel26(rel) + ' (' + rel + ')' : 'unbelastet',
      rel < -25 ? 'no' : rel >= 25 ? 'ok' : 'info',
    ],
    [
      'Erbansprüche',
      heir ? 'Erbanspruch auf ' + t.n + ' möglich' : t ? 'kein direkter Erbanspruch' : 'keine Herrschaft',
      heir ? 'ok' : 'info',
    ],
    [
      'Einverständnis',
      l.age >= 18 && year - c.b >= 18
        ? 'Beide sind erwachsen und müssen zustimmen'
        : 'Beide müssen volljährig sein',
      l.age >= 18 && year - c.b >= 18 ? 'ok' : 'no',
    ],
  ];
  const blocked = kin || rel < -25 || l.age < 18 || year - c.b < 18;
  const met = c.tid && (h.met26 || []).includes(c.tid) ? 10 : 0;
  const chance = blocked
    ? 0
    : Math.round(
        clamp(
          45 +
            rel * 0.35 +
            (prestige26(l) - 25) * 0.3 +
            diplSkill26(l) * 0.15 -
            Math.max(0, diff) * 0.9 +
            met +
            (l.looks - 60) * 0.1,
          5,
          95,
        ),
      );
  return { checks, blocked, chance, heir, morg };
}
const weddingCost26 = (l, c) => price(l, 25000 + c.rank * 3500);
function canMarry26(l) {
  return isHist26(l) && noble26(l) && l.age >= 18 && !l.married && !currentPartner(l);
}
function marriageModal26() {
  if (!isHist26(s)) return;
  const y = histYear26(s);
  if (s.married || currentPartner(s))
    return toast('Heiratsverhandlungen sind nur ohne bestehende Ehe oder Partnerschaft möglich.');
  if (s.age < 18) return toast('Heiratsverhandlungen führst du ab 18 Jahren.');
  const list = matchList26(s);
  modal(
    'Heiratsverhandlungen',
    '<p class="small">Passende Kandidatinnen und Kandidaten aus Herrscherhäusern und dem niederen Adel. Tippe auf eine Person, um Rang, Herkunft, Verwandtschaft, Beziehungen und Erbansprüche zu prüfen.</p>' +
      (list.length
        ? list
            .map((c) =>
              simpleItem(
                c.g === 'w' ? '👸' : '🤴',
                matchName26(c, y),
                matchTitle26(c, y) + ' · ' + (eraYear(s) - c.b) + ' Jahre',
                "matchModal26('" + c.key + "')",
              ),
            )
            .join('')
        : '<p>Derzeit gibt es keine passenden Kandidaten. Versuche es nächstes Jahr wieder.</p>') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function matchModal26(key) {
  const c = matchByKey26(s, key);
  if (!c) return marriageModal26();
  const y = histYear26(s),
    m = matchCheck26(s, c),
    cost = weddingCost26(s, c),
    tried = (s.hist26.tried26 || {})[key] === eraYear(s);
  modal(
    matchName26(c, y),
    '<p><b>' +
      esc(matchTitle26(c, y)) +
      '</b>, ' +
      (eraYear(s) - c.b) +
      ' Jahre' +
      (c.h ? ' · ' + esc(houseLabel26(c.h)) : '') +
      ' <span class="small">(Spielfigur)</span></p><ul class="checks26">' +
      m.checks
        .map(([a, b, k]) => '<li class="' + k + '"><b>' + esc(a) + ':</b> ' + esc(b) + '</li>')
        .join('') +
      '</ul>' +
      (m.morg
        ? '<p class="small">Eine nicht standesgemäße Ehe bringt keine Erbansprüche und keinen Titel für den Ehepartner.</p>'
        : '') +
      simpleMetrics([
        ['Aussicht auf Zustimmung', m.blocked ? '—' : m.chance + ' %'],
        ['Kosten der Hochzeit', fmt(cost)],
      ]) +
      '<div class="button-row">' +
      btn(
        tried ? 'Dieses Jahr schon angefragt' : '💍 Um die Hand anhalten',
        "proposeMatch26('" + key + "')",
        'primary',
        m.blocked || tried || s.cash < cost || !canMarry26(s),
      ) +
      btn('Zurück', 'marriageModal26()', 'secondary') +
      '</div>',
  );
}
function proposeMatch26(key, force) {
  const c = matchByKey26(s, key);
  if (!c || !canMarry26(s)) return;
  const h = s.hist26,
    y = histYear26(s),
    m = matchCheck26(s, c),
    cost = weddingCost26(s, c),
    st = c.tid ? h.w.t[c.tid] : null;
  if (m.blocked || s.cash < cost || (h.tried26 || {})[key] === eraYear(s)) return;
  (h.tried26 ||= {})[key] = eraYear(s);
  const yes = force ?? rand(1, 100) <= m.chance;
  if (!yes) {
    if (st) st.rel = Math.max(-100, st.rel - 4);
    chron26(s, '💔', matchName26(c, y) + ' lehnt den Heiratsantrag ab.', true);
    matchModal26(key);
    return finish('Der Antrag wurde abgelehnt.');
  }
  marryMatch26(s, c, m, cost);
  forceClose();
  finish('Hochzeit mit ' + c.n + '!');
}
function marryMatch26(l, c, m, cost) {
  const h = l.hist26,
    y = histYear26(l),
    year = eraYear(l),
    st = c.tid ? h.w.t[c.tid] : null,
    t = c.tid ? terrAt26(c.tid, y) : null,
    title = matchTitle26(c, y);
  spend(l, cost, 'Hochzeit');
  const p = person(
    l,
    'partner',
    c.g,
    year - c.b,
    matchName26(c, y),
    price(l, rand(20000, 80000) + c.rank * 1500),
    {
      job: title,
      relation: rand(62, 84),
      house26: c.h || '',
      tid26: c.tid || null,
      morg26: !!m.morg,
    },
  );
  l.family.push(p);
  l.partner = p.id;
  l.engaged = false;
  l.married = true;
  l.wedding = { age: l.age, year, style: 'Fürstliche Hochzeit', cost, partner: p.id };
  ensureJoint(l);
  l.happy = clamp(l.happy + 10);
  l.rep = clamp(l.rep + Math.round(c.rank / 15));
  if (c.key.startsWith('r:') && st) {
    // Heirat mit einer regierenden Person: Sie regiert ihr Land weiter (keine Verschmelzung).
    st.r = { fam: p.id, snap: { n: c.n, g: c.g, b: c.b, h: c.h } };
  } else if (c.key.startsWith('k:') && st) {
    const k = st.r.k[Number(c.key.split(':')[2])];
    if (k) {
      k.mar = 'me';
      k.pid = p.id;
    }
  } else if (c.key.startsWith('n:')) h.low26.list[Number(c.key.split(':')[1])].mar = true;
  if (st) {
    st.rel = Math.min(100, st.rel + 25);
    const allies = (h.allies26 ||= []);
    if (!allies.includes(c.tid)) allies.push(c.tid);
    if (m.heir && !m.morg && c.key.startsWith('k:'))
      (h.claims26 ||= {})[c.tid] = { via: p.id, n: c.n, y: year };
  }
  (h.marr26 ||= []).unshift({ y: year, a: l.name, b: p.name, tid: c.tid || null, t: title });
  chron26(
    l,
    '💒',
    'Hochzeit: ' +
      l.name +
      ' heiratet ' +
      p.name +
      ', ' +
      title +
      '.' +
      (st ? ' Die Häuser schließen ein Familienbündnis.' : '') +
      (m.heir && !m.morg ? ' Daraus entsteht ein Erbanspruch auf ' + t.n + '.' : ''),
    true,
  );
}

// Herrschaften, die über die Ehe an die Familie fallen (Erbanspruch wird wirksam).
const successorDyn26 = successor26;
successor26 = function (l, id, t, year, reason) {
  const next = successorDyn26(l, id, t, year, reason);
  if (next?.pid) {
    const p = l.family.find((x) => x.id === next.pid && x.alive);
    if (p) {
      const st = l.hist26.w.t[id];
      st.r = { fam: p.id, snap: { n: next.n, g: next.g, b: next.b, h: next.h } };
      p.job = rulerTitle26(t, p.gender, histYear26(l));
      if (l.hist26.claims26) delete l.hist26.claims26[id];
      chron26(
        l,
        '👑',
        'Erbfall: ' +
          p.name +
          ' erbt ' +
          t.n +
          ' und regiert dort als ' +
          p.job +
          '. Die Länder bleiben getrennt.',
        true,
      );
    }
  }
  return next;
};

// Familienmitglieder (Ehepartner, Kinder, Geschwister), die eine Herrschaft innehaben.
const rulerOfDyn26 = rulerOf26;
rulerOf26 = function (l, id) {
  const r = rulerOfDyn26(l, id),
    st = l.hist26.w.t[id];
  if (r?.fam && r.fam.house26 != null && r.fam.role === 'partner') r.house = r.fam.house26 || r.house;
  if (!r && st?.r?.fam && st.r.snap)
    return { name: st.r.snap.n, g: st.r.snap.g, age: eraYear(l) - st.r.snap.b, house: st.r.snap.h };
  if (r && st?.r?.fam && !l.family.some((x) => x.id === st.r.fam) && st.r.snap)
    return { name: st.r.snap.n, g: st.r.snap.g, age: eraYear(l) - st.r.snap.b, house: st.r.snap.h };
  return r;
};
function heirsForFam26(l, dead, t) {
  const law = lawOf26(l, t),
    ok = (g) => g === 'm' || law === 'semi',
    order = (list) => [
      ...list.filter((p) => p.gender === 'm'),
      ...list.filter((p) => p.gender !== 'm' && ok(p.gender)),
    ];
  let list = [];
  if (dead && ['partner', 'ex'].includes(dead.role))
    list = l.family.filter((p) => p.role === 'child' && p.alive).sort((a, b) => b.age - a.age);
  else if (dead && ['father', 'mother'].includes(dead.role))
    list = [
      { id: 'me', gender: l.gender, age: l.age, name: l.name },
      ...l.family.filter((p) => p.role === 'sibling' && p.alive),
    ].sort((a, b) => b.age - a.age);
  else if (dead && dead.role === 'child')
    list = l.family
      .filter((p) => p.role === 'grandchild' && p.parent === dead.id && p.alive)
      .sort((a, b) => b.age - a.age);
  else if (dead && dead.role === 'sibling')
    list = l.family.filter((p) => p.role === 'nephew' && p.alive).sort((a, b) => b.age - a.age);
  return order(list);
}
function famLandsYear26(l) {
  const h = l.hist26,
    y = histYear26(l),
    year = eraYear(l);
  for (const id of Object.keys(h.w.t)) {
    const st = h.w.t[id],
      t = terrAt26(id, y);
    if (!t || !st?.r?.fam || (id === h.terr && ['heir', 'child'].includes(h.role))) continue;
    const p = l.family.find((x) => x.id === st.r.fam);
    if (p?.alive) continue;
    const snap = st.r.snap || {
      n: p?.name?.split(' ')[0] || 'Unbekannt',
      g: p?.gender || 'm',
      b: year - (p?.age || 50),
      h: p?.house26 || h.house,
    };
    if (!p) {
      // Person nicht mehr in der Familie (z. B. Scheidung): regiert als eigene Spielfigur weiter.
      st.r = { ...npc26(snap.g, snap.b, snap.h), n: snap.n, k: [] };
      continue;
    }
    chron26(l, '⚱️', p.name + ', ' + rulerTitle26(t, p.gender, y) + ', ist gestorben.', true);
    const heir = hereditary26(t) ? heirsForFam26(l, p, t)[0] : null;
    st.since = year;
    if (heir?.id === 'me') {
      st.r = { me: true };
      const u = (h.unions26 ||= []);
      if (!u.includes(id)) u.push(id);
      if (!h.terr || !terrAt26(h.terr, y)) h.terr = id;
      if (h.role !== 'ruler' && h.terr === id) h.role = 'ruler';
      chron26(
        l,
        '👑',
        'Erbfall: Du erbst ' +
          t.n +
          ' und bist jetzt ' +
          rulerTitle26(t, l.gender, y) +
          '.' +
          (u.length && h.terr !== id ? ' Personalunion: Die Länder bleiben getrennt.' : ''),
        true,
      );
    } else if (heir) {
      st.r = {
        fam: heir.id,
        snap: { n: heir.name.split(' ')[0], g: heir.gender, b: year - heir.age, h: h.house },
      };
      if (heir.age < 18)
        st.rg = { n: (currentPartner(l)?.name || l.name) + ' (Regentschaft)', until: year + 18 - heir.age };
      heir.job = rulerTitle26(t, heir.gender, y);
      chron26(l, '👑', heir.name + ' erbt ' + t.n + ' und wird ' + heir.job + '.', true);
    } else {
      st.r = makeRuler26(l, t, year, { age: rand(18, 45), house: snap.h });
      chron26(l, '👑', t.n + ' fällt an einen Verwandten: ' + rulerName26(st.r) + '.', true);
    }
  }
  // Personalunion bereinigen (z. B. nach Mediatisierung oder 1918).
  if (h.unions26) h.unions26 = h.unions26.filter((id) => h.w.t[id]?.r?.me && id !== h.terr);
}
function unionYear26(l, year) {
  const h = l.hist26;
  for (const id of h.unions26 || []) {
    const st = h.w.t[id],
      t = terrAt26(id, histYear26(l));
    if (!st || !t) continue;
    st.sat = clamp(st.sat + [2, 0, -3][st.tax ?? 1]);
    const civil = Math.round(terrIncome26(st, t, year) * 0.04);
    if (st.tr > civil) {
      st.tr -= civil;
      l.cash = round2(l.cash + price(l, civil));
    }
  }
}

// --- Dynastie: Herrscher der Familie über alle Generationen ---
function lineageYear26(l) {
  const h = l.hist26,
    y = histYear26(l),
    year = eraYear(l),
    list = (h.rulers26 ||= []),
    now = new Set();
  for (const id of Object.keys(h.w.t)) {
    const st = h.w.t[id],
      t = terrAt26(id, y),
      r = st?.r;
    if (!t || !r) continue;
    const family = r.me || r.fam || (h.house && r.h === h.house && !r.kind);
    if (!family) continue;
    const key = id + '|' + personKey26(l, id);
    now.add(key);
    if (!list.some((e) => e.k === key && e.y1 == null)) {
      const info = rulerOf26(l, id);
      list.unshift({
        k: key,
        n: r.me ? l.name : info?.name || '?',
        t: rulerTitle26(t, r.me ? l.gender : info?.g, y),
        y0: Math.min(year, st.since || year),
        me: !!r.me,
        gen: l.generation || 1,
      });
    }
  }
  if (amEmperor26(l)) {
    const key = 'emp|' + l.name + ':' + (year - l.age);
    now.add(key);
    if (!list.some((e) => e.k === key && e.y1 == null))
      list.unshift({
        k: key,
        n: l.name,
        t: emperorTitle26(l, l.gender),
        y0: year,
        me: true,
        emp: true,
        gen: l.generation || 1,
      });
  }
  for (const e of list) if (e.y1 == null && !now.has(e.k)) e.y1 = year;
  if (list.length > 200) list.length = 200;
}
function dynastyModal26() {
  const h = s.hist26,
    y = histYear26(s),
    list = (h.rulers26 || []).slice().sort((a, b) => b.y0 - a.y0),
    lands = Object.keys(h.w.t).filter((id) => {
      const r = h.w.t[id].r;
      return terrAt26(id, y) && r && (r.me || r.fam || (h.house && r.h === h.house && !r.kind));
    }),
    partner = currentPartner(s);
  const head = iRule26(s)
    ? s.name
    : (() => {
        const st = h.w.t[h.terr];
        return st?.r?.fam ? rulerOf26(s, h.terr)?.name : s.name;
      })();
  modal(
    h.house ? houseLabel26(h.house) : 'Familie ' + s.name.split(' ').slice(1).join(' '),
    simpleMetrics([
      ['Oberhaupt', head || s.name],
      ['Generation', String(s.generation || 1)],
      ['Herrschaften der Familie', String(lands.length)],
      ['Ansehen des Hauses', prestige26(s) + ' Punkte'],
    ]) +
      (lands.length
        ? '<h3>Herrschaften</h3>' +
          lands
            .map((id) => {
              const t = terrAt26(id, y),
                r = rulerOf26(s, id);
              return simpleItem(
                h.w.t[id].r.me ? '👑' : '🏰',
                t.n,
                (r?.me ? 'Du' : r?.name || '') +
                  (id !== h.terr && h.w.t[id].r.me ? ' · Personalunion, eigene Kasse' : ''),
                "terrModal26('" + id + "')",
              );
            })
            .join('')
        : '') +
      (partner?.tid26 || partner?.house26
        ? '<p class="small">💍 Ehe mit ' +
          esc(partner.name) +
          (partner.house26 ? ' aus ' + esc(houseLabel26(partner.house26)) : '') +
          '</p>'
        : '') +
      (Object.keys(h.claims26 || {}).length
        ? '<h3>Erbansprüche</h3><p class="small">' +
          Object.entries(h.claims26)
            .filter(([id]) => terrAt26(id, y))
            .map(([id, c]) => esc(terrName26(id, y)) + ' (über ' + esc(c.n) + ')')
            .join(', ') +
          '</p>'
        : '') +
      ((h.allies26 || []).length
        ? '<h3>Familienbündnisse</h3><p class="small">' +
          h.allies26
            .filter((id) => terrAt26(id, y))
            .map((id) => esc(terrName26(id, y)))
            .join(', ') +
          '</p>'
        : '') +
      '<h3>Herrscher der Familie</h3>' +
      (list.length
        ? '<ul class="lineage26">' +
          list
            .slice(0, 40)
            .map(
              (e) =>
                '<li' +
                (e.emp ? ' class="emp"' : '') +
                '><b>' +
                esc(e.n) +
                '</b> – ' +
                esc(e.t) +
                ' <span class="small">(' +
                e.y0 +
                '–' +
                (e.y1 ?? 'heute') +
                (e.gen ? ', Gen. ' + e.gen : '') +
                ')</span></li>',
            )
            .join('') +
          '</ul>'
        : '<p class="small">Noch hat kein Mitglied der Familie eine Herrschaft innegehabt.</p>') +
      ((h.marr26 || []).length
        ? '<h3>Hochzeiten</h3><ul class="lineage26">' +
          h.marr26
            .slice(0, 20)
            .map((m) => '<li>' + m.y + ': ' + esc(m.a) + ' ⚭ ' + esc(m.b) + '</li>')
            .join('') +
          '</ul>'
        : '') +
      '<div class="button-row">' +
      (typeof familyTree25 === 'function' ? btn('🌳 Stammbaum', 'familyTree25()', 'secondary') : '') +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}

// --- Diplomatie ---
function projectName26(y) {
  return y < 1750
    ? 'Handelsstraße'
    : y < 1835
      ? 'Chaussee und Brücke'
      : y < 1920
        ? 'Eisenbahnlinie'
        : 'Autobahn';
}
const DIPLO26 = [
  {
    k: 'visit',
    i: '🚩',
    n: 'Staatsbesuch',
    d: 'Persönlicher Besuch am fremden Hof',
    p: 15000,
    rel: [8, 14],
    rep: 2,
  },
  {
    k: 'banquet',
    i: '🍷',
    n: 'Einladung zum Bankett',
    d: 'Gäste werden an deinem Hof bewirtet',
    p: 30000,
    rel: [10, 16],
    rep: 3,
  },
  {
    k: 'trade',
    i: '⚖️',
    n: 'Handelsabkommen',
    d: 'Mehr Handel, höhere Wirtschaftskraft auf beiden Seiten',
    minRel: 20,
    rel: [4, 8],
  },
  {
    k: 'culture',
    i: '🎻',
    n: 'Kultureller Austausch',
    d: 'Künstler und Gelehrte reisen zwischen den Höfen',
    t: 20000,
    rel: [6, 10],
  },
  {
    k: 'mediate',
    i: '🕊️',
    n: 'Vermittlung eines Konflikts',
    d: 'Einen Streit mit einem Nachbarn schlichten',
    rel: [10, 16],
    rep: 4,
  },
  {
    k: 'marriage',
    i: '💍',
    n: 'Heiratsbündnis',
    d: 'Ein Kind deiner Familie heiratet in dieses Haus',
    minRel: 0,
    rel: [15, 22],
  },
  {
    k: 'vote',
    i: '🗳️',
    n: 'Unterstützung bei Wahlen',
    d: 'Gegenseitige Zusage bei der nächsten Königswahl',
    minRel: 25,
    rel: [3, 6],
  },
  {
    k: 'project',
    i: '🌉',
    n: 'Gemeinsames Projekt',
    d: 'Ein gemeinsames Bauprojekt',
    t: 60000,
    rel: [6, 10],
  },
];
function myMatchKid26(l, tid) {
  const st = l.hist26.w.t[tid],
    year = eraYear(l);
  if (!st?.r || st.r.me || st.r.fam || !st.r.k) return null;
  for (const c of l.family.filter(
    (p) => p.role === 'child' && p.alive && p.age >= 18 && !p.married26 && !p.spouse,
  )) {
    const i = st.r.k.findIndex(
      (k) => !k.d && !k.mar && k.g !== c.gender && year - k.b >= 18 && year - k.b <= 40,
    );
    if (i >= 0) return { c, i };
  }
  return null;
}
function diploState26(l, tid, a) {
  const h = l.hist26,
    st = h.w.t[tid],
    y = histYear26(l),
    used = l.used || {};
  if (!canGovern26(l))
    return 'Diplomatie führen nur regierende Herrscher (nicht während einer Regentschaft).';
  if (!st || myLands26(l).includes(tid)) return 'Nicht möglich.';
  if ((used.dip26 || 0) >= 3) return 'Höchstens drei diplomatische Aktionen pro Jahr.';
  if (used['dip26_' + tid]) return 'Mit diesem Hof hast du dieses Jahr schon verhandelt.';
  if (a.minRel != null && st.rel < a.minRel) return 'Die Beziehung ist dafür zu schwach.';
  if (a.k === 'trade' && st.trade26) return 'Es gibt bereits ein Handelsabkommen.';
  if (a.k === 'marriage' && !myMatchKid26(l, tid))
    return 'Kein passendes erwachsenes, lediges Kind auf beiden Seiten.';
  if (
    a.k === 'vote' &&
    !(typeof elective26 === 'function' && elective26(l) && (isElector26(tid, y) || isElector26(h.terr, y)))
  )
    return 'Nur zwischen Kurfürsten im Wahlreich möglich.';
  if (a.k === 'vote' && h.pacts26?.[tid]) return 'Die Zusage besteht bereits.';
  const cost = (a.p ? price(l, a.p) : 0) * (a.k === 'banquet' && court26(l).cook ? 0.85 : 1);
  if (cost && l.cash < cost) return 'Dafür fehlt dir das Geld (' + fmt(cost) + ').';
  const tr = myTreasury26(l);
  if (a.t && (!tr || tr.tr < a.t)) return 'Dafür reicht die Staatskasse nicht.';
  return '';
}
function diploHTML26(tid) {
  if (!isHist26(s) || !canGovern26(s) || myLands26(s).includes(tid)) return '';
  const st = s.hist26.w.t[tid];
  if (!st?.r || st.r.fam) return '';
  return (
    '<h3>Diplomatie</h3><p class="small">' +
    ((s.hist26.allies26 || []).includes(tid) ? 'Familienbündnis · ' : '') +
    (st.trade26 ? 'Handelsabkommen · ' : '') +
    (s.hist26.pacts26?.[tid] ? 'Wahlzusage · ' : '') +
    'Diplomatisches Geschick: ' +
    diplSkill26(s) +
    '</p><div class="list26">' +
    DIPLO26.map((a) => {
      const why = diploState26(s, tid, a),
        cost = a.p
          ? ' · ' + fmt(price(s, a.p)) + ' privat'
          : a.t
            ? ' · ' + money26(a.t) + ' Staatskasse'
            : '';
      return (
        '<button class="secondary dip26"' +
        (why ? ' disabled title="' + esc(why) + '"' : '') +
        ' onclick="diplomacy26(\'' +
        tid +
        "','" +
        a.k +
        '\')"><b>' +
        a.i +
        ' ' +
        esc(a.k === 'project' ? a.n + ': ' + projectName26(histYear26(s)) : a.n) +
        '</b><span class="small">' +
        esc(why || a.d + cost) +
        '</span></button>'
      );
    }).join('') +
    '</div>'
  );
}
function diplomacy26(tid, k, force) {
  const a = DIPLO26.find((x) => x.k === k),
    h = s.hist26,
    st = h.w.t[tid],
    y = histYear26(s),
    t = terrAt26(tid, y);
  if (!a || !t || diploState26(s, tid, a)) return;
  s.used.dip26 = (s.used.dip26 || 0) + 1;
  s.used['dip26_' + tid] = true;
  const mine = myTreasury26(s);
  if (a.p) spend(s, price(s, a.p) * (a.k === 'banquet' && court26(s).cook ? 0.85 : 1), a.n);
  if (a.t) mine.tr = Math.round(mine.tr - a.t);
  let gain =
      rand(...a.rel) + Math.round(diplSkill26(s) / 20) + (a.k === 'banquet' && court26(s).cook ? 3 : 0),
    msg = a.n + ' mit ' + t.n + '.';
  const dip = (h.dip26 ||= {});
  dip[tid] = eraYear(s);
  if (a.k === 'trade') {
    st.trade26 = true;
    st.eco = clamp(st.eco + 3);
    mine.eco = clamp(mine.eco + 3);
    (h.trade26 ||= []).push(tid);
    msg = 'Handelsabkommen mit ' + t.n + ' geschlossen.';
  } else if (a.k === 'culture') {
    mine.sat = clamp(mine.sat + 2);
    s.rep = clamp(s.rep + 1);
  } else if (a.k === 'mediate') {
    const ok = force ?? rand(1, 100) <= 45 + diplSkill26(s) / 2;
    if (!ok) {
      gain = -3;
      msg = 'Die Vermittlung mit ' + t.n + ' scheitert.';
    } else msg = 'Du vermittelst erfolgreich im Streit von ' + t.n + ' mit einem Nachbarn.';
  } else if (a.k === 'marriage') {
    const m = myMatchKid26(s, tid),
      k = st.r.k[m.i];
    k.mar = 'kid';
    m.c.married26 = { n: k.n + ' von ' + shortName26(t.n), tid, y: eraYear(s) };
    m.c.relation = clamp(m.c.relation + 5);
    const allies = (h.allies26 ||= []);
    if (!allies.includes(tid)) allies.push(tid);
    (h.marr26 ||= []).unshift({ y: eraYear(s), a: m.c.name, b: m.c.married26.n, tid });
    msg = 'Heiratsbündnis: ' + m.c.name + ' heiratet ' + m.c.married26.n + '.';
  } else if (a.k === 'vote') {
    (h.pacts26 ||= {})[tid] = eraYear(s);
    msg = 'Gegenseitige Wahlzusage mit ' + t.n + '.';
  } else if (a.k === 'project') {
    st.eco = clamp(st.eco + 3);
    mine.eco = clamp(mine.eco + 3);
    msg = 'Gemeinsames Projekt mit ' + t.n + ': ' + projectName26(y) + '.';
  }
  st.rel = clamp(st.rel + gain, -100, 100);
  if (a.rep && gain > 0) s.rep = clamp(s.rep + a.rep);
  chron26(s, '🤝', msg, true);
  terrModal26(tid);
  finish(msg + ' Beziehung ' + (gain >= 0 ? '+' : '') + gain + '.');
}
function diploYear26(l) {
  const h = l.hist26;
  for (const id of Object.keys(h.dip26 || {})) {
    const st = h.w.t[id];
    if (!st) continue;
    // Beziehungen ohne Pflege kühlen langsam ab; Familienbündnisse halten länger.
    const floor = (h.allies26 || []).includes(id) ? 40 : 20;
    if (st.rel > floor && eraYear(l) - h.dip26[id] > 3) st.rel -= 1;
  }
  for (const id of h.trade26 || []) {
    const st = h.w.t[id],
      mine = myTreasury26(l);
    if (st && mine)
      mine.tr = Math.round(
        mine.tr + terrIncome26(st, terrAt26(id, histYear26(l)) || { w: 10 }, eraYear(l)) * 0.01,
      );
  }
}
function diplomacyModal26(filter) {
  const h = s.hist26,
    y = histYear26(s),
    f = filter || 'all';
  const ids = Object.keys(h.w.t)
    .filter((id) => terrAt26(id, y) && !myLands26(s).includes(id) && h.w.t[id].r && !h.w.t[id].r.fam)
    .filter((id) =>
      f === 'allies'
        ? h.w.t[id].rel >= 60 || (h.allies26 || []).includes(id)
        : f === 'rivals'
          ? h.w.t[id].rel <= -25
          : true,
    )
    .sort((a, b) => terrRank26(b, y) + h.w.t[b].rel / 4 - (terrRank26(a, y) + h.w.t[a].rel / 4))
    .slice(0, 40);
  modal(
    'Diplomatie',
    '<p class="small">' +
      (canGovern26(s)
        ? 'Aktionen dieses Jahr: ' +
          (s.used.dip26 || 0) +
          ' von 3 · Diplomatisches Geschick ' +
          diplSkill26(s)
        : 'Diplomatische Aktionen führen nur regierende Herrscher. Du kannst die Beziehungen hier einsehen.') +
      '</p>' +
      chips26x(
        [
          ['all', 'Alle'],
          ['allies', 'Verbündete'],
          ['rivals', 'Rivalen'],
        ],
        f,
        'diplomacyModal26',
      ) +
      (ids.length
        ? ids
            .map((id) => {
              const t = terrAt26(id, y),
                st = h.w.t[id];
              return simpleItem(
                st.rel >= 60 ? '💚' : st.rel <= -25 ? '⚡' : '🏳️',
                t.n,
                relLabel26(st.rel) +
                  ' (' +
                  st.rel +
                  ')' +
                  ((h.allies26 || []).includes(id) ? ' · Familienbündnis' : '') +
                  (st.trade26 ? ' · Handel' : ''),
                "terrModal26('" + id + "')",
              );
            })
            .join('')
        : '<p class="small">Keine Herrschaften in dieser Auswahl.</p>') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
const terrModalDyn26 = terrModal26;
terrModal26 = function (id) {
  const extra = diploHTML26(id),
    base = modal;
  if (!extra) return terrModalDyn26(id);
  modal = function (title, content, opts) {
    const at = content.lastIndexOf('<div class="button-row">');
    return base(title, at >= 0 ? content.slice(0, at) + extra + content.slice(at) : content + extra, opts);
  };
  try {
    return terrModalDyn26(id);
  } finally {
    modal = base;
  }
};
// Wahlzusagen und Bündnisse wirken in der Königswahl.
if (typeof electionScore26 === 'function') {
  const electionScoreDyn26 = electionScore26;
  electionScore26 = function (l, el, v, c) {
    let sc = electionScoreDyn26(l, el, v, c);
    if (c.me && c.tid !== v) {
      if (l.hist26.pacts26?.[v]) sc += 15;
      if ((l.hist26.allies26 || []).includes(v)) sc += 6;
      sc += diplSkill26(l) * 0.08;
    }
    return sc;
  };
}

// --- Hofstaat ---
const COURT26 = [
  {
    k: 'marshal',
    n: (y) => (y < 1500 ? 'Marschall' : 'Hofmarschall'),
    i: '🎖️',
    pay: 30000,
    d: 'Zeremoniell und Ansehen des Hofes',
  },
  {
    k: 'treasurer',
    n: (y) => (y < 1500 ? 'Kämmerer' : 'Schatzmeister'),
    i: '💰',
    pay: 28000,
    d: 'Bessere Einnahmen der Staatskasse',
  },
  {
    k: 'tutor',
    n: (y) => (y < 1500 ? 'Hofkaplan als Lehrer' : 'Privatlehrer'),
    i: '📖',
    pay: 18000,
    d: 'Unterricht für dich und deine Kinder',
  },
  {
    k: 'adviser',
    n: (y) => (y < 1550 ? 'Rat' : y < 1850 ? 'Geheimer Rat' : 'Berater'),
    i: '🧭',
    pay: 26000,
    d: 'Diplomatisches Geschick',
  },
  {
    k: 'cook',
    n: (y) => (y < 1600 ? 'Küchenmeister' : 'Mundkoch'),
    i: '🍲',
    pay: 12000,
    d: 'Zufriedenheit, günstigere Bankette',
  },
  { k: 'gardener', n: () => 'Hofgärtner', i: '🌳', pay: 10000, d: 'Pflegt den Schlossgarten' },
  { k: 'stable', n: () => 'Stallmeister', i: '🐎', pay: 14000, d: 'Pferde, Reiten, Gesundheit' },
  {
    k: 'servant',
    n: () => 'Kammerdiener',
    i: '🛎️',
    pay: 8000,
    d: 'Komfort und weniger Verschleiß im Schloss',
  },
  {
    k: 'steward',
    n: (y) => (y < 1500 ? 'Burgvogt' : 'Schlossverwalter'),
    i: '🗝️',
    pay: 20000,
    d: 'Weniger Unterhaltskosten und Verfall',
  },
];
function court26(l) {
  return l?.hist26 ? (l.hist26.court26 ||= {}) : {};
}
const canKeepCourt26 = (l) => isHist26(l) && l.age >= 18 && (rulesAny26(l) || myRank26(l) >= 30);
function hireList26(l, k) {
  const h = l.hist26,
    year = eraYear(l),
    role = COURT26.find((x) => x.k === k);
  if (!h.hire26 || h.hire26.y !== year) h.hire26 = { y: year, list: {} };
  return (h.hire26.list[k] ||= [0, 1, 2].map(() => {
    const c = rand(35, 95),
      g = k === 'servant' || k === 'stable' || year < 1850 ? 'm' : pick(['m', 'w']);
    return {
      n:
        pick(HIST_NAMES26[g]) +
        ' ' +
        (k === 'marshal' || k === 'adviser' ? 'von ' + pick(HIST_NOBLE_FAMILIES26) : pick(HIST_BURGHERS26)),
      c,
      l: rand(45, 85),
      pay: Math.round((role.pay * (0.6 + c / 100)) / 100) * 100,
    };
  }));
}
function courtModal26(open) {
  if (!canKeepCourt26(s))
    return toast('Einen eigenen Hofstaat können Herrscher und volljährige Adelige halten.');
  const c = court26(s),
    y = histYear26(s),
    total = Object.values(c).reduce((n, p) => n + p.pay, 0);
  modal(
    'Hofstaat',
    simpleMetrics([
      ['Bedienstete', String(Object.keys(c).length) + ' von ' + COURT26.length],
      ['Gehälter pro Jahr (privat)', fmt(price(s, total))],
    ]) +
      COURT26.map((r) => {
        const p = c[r.k];
        let html =
          '<div class="court26"><div><b>' +
          r.i +
          ' ' +
          esc(r.n(y)) +
          '</b><span class="small">' +
          (p
            ? esc(p.n) +
              ' · Kompetenz ' +
              p.c +
              ' · Loyalität ' +
              p.l +
              ' · ' +
              fmt(price(s, p.pay)) +
              '/Jahr'
            : esc(r.d)) +
          '</span></div>' +
          (p
            ? btn('Entlassen', "courtFire26('" + r.k + "')", 'secondary')
            : btn('Einstellen', "courtModal26('" + r.k + "')", open === r.k ? 'primary' : 'secondary')) +
          '</div>';
        if (open === r.k && !p)
          html +=
            '<div class="court26-hire">' +
            hireList26(s, r.k)
              .map((x, i) =>
                btn(
                  esc(x.n) +
                    ' – Kompetenz ' +
                    x.c +
                    ', Loyalität ' +
                    x.l +
                    ', ' +
                    fmt(price(s, x.pay)) +
                    '/Jahr',
                  "courtHire26('" + r.k + "'," + i + ')',
                  'secondary',
                ),
              )
              .join('') +
            '</div>';
        return html;
      }).join('') +
      '<p class="small">Gehälter werden jedes Jahr aus deinem Privatvermögen gezahlt. Unbezahlte oder illoyale Bedienstete kündigen.</p><div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function courtHire26(k, i) {
  if (!canKeepCourt26(s) || court26(s)[k]) return;
  const x = hireList26(s, k)[i],
    r = COURT26.find((q) => q.k === k);
  if (!x || !r) return;
  court26(s)[k] = { ...x, since: eraYear(s) };
  s.hist26.hire26.list[k].splice(i, 1);
  courtModal26();
  finish(x.n + ' ist jetzt ' + r.n(histYear26(s)) + '.');
}
function courtFire26(k) {
  const c = court26(s),
    p = c[k];
  if (!p) return;
  delete c[k];
  courtModal26();
  finish(p.n + ' wurde entlassen.');
}
function courtYear26(l) {
  const c = court26(l),
    keys = Object.keys(c);
  if (!keys.length) return;
  const y = histYear26(l),
    total = price(
      l,
      keys.reduce((n, k) => n + c[k].pay, 0),
    );
  const paid = l.cash >= total;
  if (paid) spend(l, total, 'Hofstaat');
  for (const k of keys) {
    const p = c[k];
    p.l = clamp(p.l + (paid ? rand(0, 2) : -12));
    if (p.l < 20) {
      delete c[k];
      chron26(l, '🚪', p.n + ' (' + COURT26.find((r) => r.k === k).n(y) + ') verlässt den Hof.', true);
    }
  }
  if (!paid) {
    addLog(
      l,
      '⚠️ Die Gehälter des Hofstaats konnten nicht bezahlt werden. Die Loyalität sinkt.',
      'Hof',
      'bad',
    );
    return;
  }
  const st = myTreasury26(l),
    t = st ? terrAt26(myLands26(l)[0], y) : null;
  if (c.marshal) l.rep = clamp(l.rep + (c.marshal.c > 60 ? 1 : 0));
  if (c.treasurer && st && t) {
    const inc = terrIncome26(st, t, eraYear(l));
    if (c.treasurer.l < 35 && rand(1, 100) <= 30) {
      st.tr = Math.round(st.tr - inc * 0.05);
      addLog(
        l,
        '🕵️ Es fehlen Gelder in der Staatskasse – der ' + COURT26[1].n(y) + ' ist verdächtig.',
        'Hof',
        'bad',
      );
    } else st.tr = Math.round(st.tr + inc * 0.03 * (c.treasurer.c / 100));
  }
  if (c.cook) l.happy = clamp(l.happy + 1);
  if (c.servant) l.happy = clamp(l.happy + 1);
  if (c.stable) {
    l.health = clamp(l.health + 1);
    if (inEducation26(l)) edu26(l).mil = clamp(edu26(l).mil + 1);
  }
}

// --- Schlösser und Residenz ---
const CASTLE_TYPES26 = [
  { k: 'burg', n: 'Burg', from: 900, to: 1600, price: [800000, 3000000], pres: 30, cap: 30, up: 40000 },
  {
    k: 'wasser',
    n: 'Wasserburg',
    from: 1150,
    to: 1650,
    price: [900000, 2500000],
    pres: 28,
    cap: 25,
    up: 35000,
  },
  {
    k: 'renaissance',
    n: 'Renaissanceschloss',
    from: 1500,
    to: 1720,
    price: [2000000, 6000000],
    pres: 45,
    cap: 60,
    up: 80000,
  },
  {
    k: 'barock',
    n: 'Barockschloss',
    from: 1680,
    to: 1800,
    price: [4000000, 12000000],
    pres: 60,
    cap: 120,
    up: 150000,
  },
  {
    k: 'klassizismus',
    n: 'Klassizistisches Schloss',
    from: 1780,
    to: 1870,
    price: [3000000, 9000000],
    pres: 55,
    cap: 90,
    up: 110000,
  },
  {
    k: 'historismus',
    n: 'Schloss im Stil des Historismus',
    from: 1850,
    to: 1930,
    price: [3000000, 10000000],
    pres: 55,
    cap: 80,
    up: 120000,
  },
  {
    k: 'gutshaus',
    n: 'Gutshaus',
    from: 1450,
    to: 3000,
    price: [300000, 1200000],
    pres: 14,
    cap: 20,
    up: 15000,
  },
  { k: 'villa', n: 'Villa', from: 1850, to: 3000, price: [1000000, 4000000], pres: 20, cap: 20, up: 25000 },
];
const CASTLE_BUILD26 = [
  {
    k: 'garden',
    n: (y) =>
      y < 1500
        ? 'Burggarten'
        : y < 1650
          ? 'Renaissancegarten'
          : y < 1780
            ? 'Barockgarten'
            : 'Landschaftspark',
    cost: 150000,
    pres: 8,
    up: 12000,
  },
  { k: 'chapel', n: () => 'Schlosskapelle', cost: 200000, pres: 5, up: 5000 },
  { k: 'library', n: () => 'Bibliothek', from: 1450, cost: 250000, pres: 6, up: 6000 },
  { k: 'stable', n: () => 'Marstall', cost: 300000, pres: 6, up: 15000 },
  { k: 'hall', n: () => 'Festsaal', cost: 350000, pres: 7, up: 8000 },
  { k: 'orangery', n: () => 'Orangerie', from: 1650, cost: 400000, pres: 8, up: 15000 },
  { k: 'theater', n: () => 'Schlosstheater', from: 1650, cost: 600000, pres: 10, up: 25000 },
];
const CASTLE_NAMES26 = [
  'Falkenstein',
  'Rabenau',
  'Lindenhof',
  'Eichberg',
  'Rosenau',
  'Hohenfels',
  'Waldeck',
  'Sonnenberg',
  'Greifenstein',
  'Birkenau',
  'Wolfsegg',
  'Schwanenburg',
];
const castleType26 = (k) => CASTLE_TYPES26.find((x) => x.k === k) || CASTLE_TYPES26[0];
const castlesOf26 = (l) => (l.hist26.castles26 ||= []);
function newCastle26(l, k, name) {
  const t = castleType26(k);
  return { id: 'c' + rand(100000, 999999), n: name, k, cond: rand(55, 85), b: [], v: rand(...t.price) };
}
function eraCastleType26(y, big) {
  const list = CASTLE_TYPES26.filter(
    (x) => y >= x.from && y < x.to && (big ? !['gutshaus', 'villa'].includes(x.k) : true),
  );
  return list.at(-1) || CASTLE_TYPES26[0];
}
function castlePres26(c) {
  const t = castleType26(c.k);
  return Math.round(
    ((t.pres + c.b.reduce((n, k) => n + (CASTLE_BUILD26.find((x) => x.k === k)?.pres || 0), 0)) * c.cond) /
      100,
  );
}
function castleUpkeep26(l, c) {
  const t = castleType26(c.k);
  return (
    (t.up + c.b.reduce((n, k) => n + (CASTLE_BUILD26.find((x) => x.k === k)?.up || 0), 0)) *
    (court26(l).steward ? 0.85 : 1)
  );
}
const residence26 = (l) => castlesOf26(l).find((c) => c.id === l.hist26.res26) || castlesOf26(l)[0] || null;
function prestige26(l) {
  if (!isHist26(l)) return 0;
  const r = residence26(l),
    c = court26(l);
  return (
    (r ? castlePres26(r) : 0) + (c.marshal ? Math.round(c.marshal.c / 10) : 0) + Math.round((l.rep || 0) / 5)
  );
}
// Herrscher besitzen ihre Residenz, Landadel ein Gut oder eine Burg.
function ensureSeat26(l) {
  if (!isHist26(l) || castlesOf26(l).length) return;
  const y = histYear26(l),
    lands = myLands26(l);
  if (lands.length) {
    const t = terrAt26(lands[0], y),
      type = eraCastleType26(y, true),
      c = newCastle26(l, type.k, 'Residenz ' + t.c);
    c.cond = rand(70, 90);
    c.v = type.price[1];
    if (y >= 1500) c.b.push('chapel');
    castlesOf26(l).push(c);
    l.hist26.res26 = c.id;
  } else if (l.hist26.estate === 'gentry' && l.age >= 18) {
    const type = y < 1450 ? castleType26('burg') : castleType26('gutshaus'),
      c = newCastle26(l, type.k, (type.k === 'burg' ? 'Burg ' : 'Gut ') + pick(CASTLE_NAMES26));
    c.v = type.price[0];
    castlesOf26(l).push(c);
    l.hist26.res26 = c.id;
  }
}
function castleMarket26(l) {
  const h = l.hist26,
    year = eraYear(l),
    y = histYear26(l);
  if (h.market26?.y === year) return h.market26.list;
  const types = CASTLE_TYPES26.filter((x) => y >= x.from && y < x.to);
  h.market26 = {
    y: year,
    list: [0, 1, 2].map(() => {
      const t = pick(types),
        c = newCastle26(
          l,
          t.k,
          (t.k === 'burg' || t.k === 'wasser'
            ? 'Burg '
            : t.k === 'gutshaus'
              ? 'Gut '
              : t.k === 'villa'
                ? 'Villa '
                : 'Schloss ') + pick(CASTLE_NAMES26),
        );
      c.cond = rand(35, 90);
      return c;
    }),
  };
  return h.market26.list;
}
const castlePrice26 = (l, c) => price(l, Math.round(c.v * (0.5 + c.cond / 200)));
const renovateCost26 = (l, c) => price(l, Math.round(c.v * 0.006 * (100 - c.cond)));
function castlesModal26(tab) {
  if (!isHist26(s)) return;
  ensureSeat26(s);
  const y = histYear26(s),
    list = castlesOf26(s),
    res = residence26(s),
    family = 1 + s.family.filter((p) => p.alive && ['partner', 'child'].includes(p.role)).length;
  let html = chips26x(
    [['', 'Meine Schlösser'], ...(s.age >= 18 ? [['buy', 'Zum Kauf']] : [])],
    tab || '',
    'castlesModal26',
  );
  if (tab === 'buy') {
    html += castleMarket26(s)
      .map((c, i) => {
        const t = castleType26(c.k),
          p = castlePrice26(s, c);
        return (
          '<div class="castle26"><b>🏰 ' +
          esc(c.n) +
          '</b><span class="small">' +
          esc(t.n) +
          ' · Zustand ' +
          c.cond +
          ' % · Prestige ' +
          castlePres26(c) +
          ' · Platz für ' +
          t.cap +
          ' · Unterhalt ' +
          fmt(price(s, t.up)) +
          '/Jahr</span>' +
          btn('Kaufen für ' + fmt(p), 'castleBuy26(' + i + ')', 'secondary', s.cash < p) +
          '</div>'
        );
      })
      .join('');
  } else if (!list.length) {
    html +=
      '<p>' +
      (['heir', 'child'].includes(s.hist26.role)
        ? 'Du lebst in der Residenz deiner Eltern.'
        : 'Du besitzt noch kein Schloss und keine Burg.') +
      '</p>';
  } else {
    html += list
      .map((c) => {
        const t = castleType26(c.k),
          isRes = res?.id === c.id,
          builds = CASTLE_BUILD26.filter((b) => !c.b.includes(b.k) && (!b.from || y >= b.from));
        return (
          '<div class="castle26' +
          (isRes ? ' res' : '') +
          '"><b>' +
          (isRes ? '👑 ' : '🏰 ') +
          esc(c.n) +
          (isRes ? ' (Residenz)' : '') +
          '</b><span class="small">' +
          esc(t.n) +
          ' · Zustand ' +
          c.cond +
          ' % · Prestige ' +
          castlePres26(c) +
          ' · Platz für ' +
          t.cap +
          (isRes ? ' (Familie: ' + family + ')' : '') +
          ' · Unterhalt ' +
          fmt(price(s, castleUpkeep26(s, c))) +
          '/Jahr' +
          (c.b.length
            ? '<br>Anlagen: ' +
              c.b.map((k) => esc(CASTLE_BUILD26.find((x) => x.k === k)?.n(y) || k)).join(', ')
            : '') +
          '</span><div class="button-row">' +
          (!isRes ? btn('Als Residenz', "castleResidence26('" + c.id + "')", 'secondary') : '') +
          btn(
            'Renovieren (' + fmt(renovateCost26(s, c)) + ')',
            "castleRenovate26('" + c.id + "')",
            'secondary',
            c.cond >= 95 || s.cash < renovateCost26(s, c),
          ) +
          (!isRes ? btn('Verkaufen', "castleSell26('" + c.id + "')", 'secondary') : '') +
          '</div>' +
          (builds.length
            ? '<details><summary>Neue Anlagen errichten</summary><div class="list26">' +
              builds
                .map((b) =>
                  btn(
                    b.n(y) + ' · ' + fmt(price(s, b.cost)) + ' · Prestige +' + b.pres,
                    "castleBuild26('" + c.id + "','" + b.k + "')",
                    'secondary',
                    s.cash < price(s, b.cost),
                  ),
                )
                .join('') +
              '</div></details>'
            : '') +
          '</div>'
        );
      })
      .join('');
  }
  modal(
    'Schlösser und Residenz',
    html +
      '<p class="small">Preise, Unterhalt und Prestige sind Spielwerte. Das Prestige deiner Residenz stärkt Ansehen, Heiratsaussichten und Diplomatie.</p><div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
const findCastle26 = (id) => castlesOf26(s).find((c) => c.id === id);
function castleBuy26(i) {
  const c = castleMarket26(s)[i];
  if (!c || s.age < 18) return;
  const p = castlePrice26(s, c);
  if (s.cash < p) return;
  spend(s, p, 'Kauf: ' + c.n);
  s.hist26.market26.list.splice(i, 1);
  castlesOf26(s).push(c);
  if (!s.hist26.res26) s.hist26.res26 = c.id;
  chron26(s, '🏰', 'Du erwirbst ' + c.n + ' (' + castleType26(c.k).n + ').', true);
  castlesModal26();
  finish(c.n + ' gehört jetzt dir.');
}
function castleResidence26(id) {
  const c = findCastle26(id);
  if (!c) return;
  s.hist26.res26 = id;
  chron26(s, '👑', 'Der Hof zieht nach ' + c.n + '.', true);
  castlesModal26();
  finish(c.n + ' ist jetzt deine Residenz.');
}
function castleRenovate26(id) {
  const c = findCastle26(id);
  if (!c || c.cond >= 95) return;
  const cost = renovateCost26(s, c);
  if (s.cash < cost) return;
  spend(s, cost, 'Renovierung');
  c.cond = 100;
  castlesModal26();
  finish(c.n + ' ist renoviert.');
}
function castleBuild26(id, k) {
  const c = findCastle26(id),
    b = CASTLE_BUILD26.find((x) => x.k === k),
    y = histYear26(s);
  if (!c || !b || c.b.includes(k) || (b.from && y < b.from)) return;
  const cost = price(s, b.cost);
  if (s.cash < cost) return;
  spend(s, cost, b.n(y));
  c.b.push(k);
  c.v += b.cost;
  chron26(s, '🏗️', b.n(y) + ' in ' + c.n + ' fertiggestellt.', true);
  castlesModal26();
  finish(b.n(y) + ' errichtet.');
}
function castleSell26(id) {
  const list = castlesOf26(s),
    i = list.findIndex((c) => c.id === id);
  if (i < 0 || s.hist26.res26 === id) return;
  const c = list[i],
    p = Math.round(castlePrice26(s, c) * 0.8);
  list.splice(i, 1);
  s.cash = round2(s.cash + p);
  castlesModal26();
  finish(c.n + ' verkauft für ' + fmt(p) + '.');
}
function castleYear26(l) {
  const list = castlesOf26(l);
  if (!list.length) return;
  const c = court26(l);
  let total = 0;
  for (const x of list) {
    const decay = rand(1, 3) - (c.steward ? 1 : 0) - (c.servant ? 0.5 : 0);
    x.cond = clamp(Math.round(x.cond - Math.max(0, decay)));
    if (x.b.includes('garden') && !c.gardener && rand(1, 100) <= 15) {
      x.b = x.b.filter((k) => k !== 'garden');
      addLog(l, '🌿 Ohne Hofgärtner verwildert der Garten von ' + x.n + '.', 'Hof', 'bad');
    }
    total += castleUpkeep26(l, x);
  }
  total = price(l, total);
  if (l.cash >= total) spend(l, total, 'Unterhalt der Schlösser');
  else {
    for (const x of list) x.cond = clamp(x.cond - 4);
    addLog(
      l,
      '⚠️ Der Unterhalt der Schlösser konnte nicht bezahlt werden. Sie verfallen schneller.',
      'Hof',
      'bad',
    );
  }
  const res = residence26(l);
  if (res && res.cond < 30) l.happy = clamp(l.happy - 2);
}

// --- Jahreswechsel ---
const histYearAdvanceDyn26 = histYearAdvance26;
histYearAdvance26 = function (l) {
  const h = l.hist26;
  if (!h?.w) return histYearAdvanceDyn26(l);
  const from = h.w.y;
  histYearAdvanceDyn26(l);
  if (h.w.y === from) return;
  famLandsYear26(l);
  unionYear26(l, h.w.y);
  diploYear26(l);
  eduYear26(l);
  ensureSeat26(l);
  courtYear26(l);
  castleYear26(l);
  lineageYear26(l);
};
const becomeRulerDyn26 = becomeRuler26;
becomeRuler26 = function (l, reason) {
  const r = becomeRulerDyn26(l, reason);
  ensureSeat26(l);
  lineageYear26(l);
  return r;
};
const ensureLifeDyn26 = ensureLife;
ensureLife = function (l) {
  const r = ensureLifeDyn26(l);
  if (isHist26(l) && l.hist26.w) {
    ensureSeat26(l);
    if (!l.hist26.rulers26) lineageYear26(l);
  }
  return r;
};

// Generationswechsel: Personalunion folgt dem Erbrecht jedes einzelnen Landes.
const continueChildDyn26 = continueChild;
continueChild = function (pid) {
  const old = s,
    h = old?.hist26,
    unions = h ? [...(h.unions26 || [])] : [],
    kids = old?.family?.filter((p) => p.role === 'child' && p.alive).sort((a, b) => b.age - a.age) || [];
  const r = continueChildDyn26(pid);
  if (!h || s === old || !s?.hist26) return r;
  const nh = s.hist26,
    y = histYear26(s),
    year = eraYear(s);
  nh.unions26 = [];
  for (const id of unions) {
    const st = nh.w.t[id],
      t = terrAt26(id, y);
    if (!st || !t) continue;
    const law = lawOf26(s, t),
      heir = kids.find((p) => p.gender === 'm') || (law === 'semi' ? kids[0] : null);
    if (heir?.id === pid) {
      st.r = { me: true };
      if (id !== nh.terr) nh.unions26.push(id);
      chron26(s, '👑', 'Du erbst auch ' + t.n + ' (Personalunion).', true);
    } else if (heir) {
      st.r = {
        fam: heir.id,
        snap: { n: heir.name.split(' ')[0], g: heir.gender, b: year - heir.age, h: nh.house },
      };
      if (heir.age < 18) st.rg = { n: 'Regentschaft', until: year + 18 - heir.age };
      chron26(s, '👑', heir.name + ' erbt ' + t.n + '.', true);
    } else {
      st.r = makeRuler26(s, t, year, { age: rand(18, 45), house: nh.house });
      chron26(s, '👑', t.n + ' fällt an einen Verwandten: ' + rulerName26(st.r) + '.', true);
    }
    st.since = year;
  }
  // Der Hofstaat dient dem neuen Oberhaupt nur, wenn es selbst regiert oder volljährig ist.
  if (s.age < 18) nh.court26 = {};
  nh.eduFocus26 = null;
  nh.edu26 = null;
  nh.hire26 = null;
  nh.market26 = null;
  nh.low26 = null;
  nh.tried26 = {};
  nh.dip26 = {};
  nh.pacts26 = {};
  lineageYear26(s);
  return r;
};

// Titel: Gemahl/in und Personalunion.
const myTitleDyn26 = myTitle26;
myTitle26 = function (l) {
  let title = myTitleDyn26(l);
  const h = l?.hist26;
  if (!h) return title;
  const y = histYear26(l),
    extra = (h.unions26 || [])
      .filter((id) => h.w.t[id]?.r?.me && id !== h.terr)
      .map((id) => terrAt26(id, y))
      .filter(Boolean);
  if (extra.length) {
    const names = extra.map((t) => rulerTitle26(t, l.gender, y));
    title = title && h.role === 'ruler' ? title + ' und ' + names.join(' und ') : names.join(' und ');
  }
  const p = currentPartner(l);
  if (l.married && p && !p.morg26 && h.role !== 'ruler' && !extra.length) {
    const tid = Object.keys(h.w.t).find((id) => h.w.t[id]?.r?.fam === p.id);
    const t = tid ? terrAt26(tid, y) : null;
    if (t) return l.gender === 'w' ? rulerTitle26(t, 'w', y) : 'Gemahl der ' + rulerTitle26(t, 'w', y);
    const pt = p.tid26 ? terrAt26(p.tid26, y) : null;
    if (pt && l.gender === 'w' && !['heir', 'child'].includes(h.role) && kidTitle26(pt, 'w'))
      return kidTitle26(pt, 'w');
  }
  return title;
};

// --- Oberfläche ---
function dynHofItems26() {
  const h = s.hist26,
    items = [];
  if (inEducation26(s))
    items.push(
      simpleItem('🎓', 'Erziehung am Hof', 'Privatlehrer, Sprachen, Staatskunde, Reisen', 'eduModal26()'),
    );
  if (noble26(s) && s.age >= 18 && !s.married && !currentPartner(s))
    items.push(
      simpleItem(
        '💍',
        'Heiratsverhandlungen',
        'Passende Ehe mit einem anderen Haus suchen',
        'marriageModal26()',
      ),
    );
  items.push(
    simpleItem(
      '🌳',
      'Dynastie',
      (h.rulers26 || []).length
        ? (h.rulers26 || []).length + ' Herrschaften in der Familienchronik'
        : 'Haus, Herrscher und Bündnisse',
      'dynastyModal26()',
    ),
  );
  items.push(
    simpleItem(
      '🤝',
      'Diplomatie',
      canGovern26(s)
        ? 'Aktionen dieses Jahr: ' + (s.used.dip26 || 0) + ' von 3'
        : 'Beziehungen zu anderen Höfen',
      'diplomacyModal26()',
    ),
  );
  if (canKeepCourt26(s))
    items.push(
      simpleItem('🎖️', 'Hofstaat', Object.keys(court26(s)).length + ' Bedienstete', 'courtModal26()'),
    );
  if (castlesOf26(s).length || canKeepCourt26(s)) {
    const r = residence26(s);
    items.push(
      simpleItem(
        '🏰',
        'Schlösser und Residenz',
        r ? r.n + ' · Zustand ' + r.cond + ' %' : 'Schloss kaufen',
        'castlesModal26()',
      ),
    );
  }
  return items.join('');
}
const realmViewDyn26 = realmView26;
realmView26 = function () {
  const html = realmViewDyn26();
  ensureSeat26(s);
  const group = simpleGroup('Hof und Dynastie', dynHofItems26()),
    at = html.indexOf('<section class="simple-group"><h2>Staatenwelt');
  return at > 0 ? html.slice(0, at) + group + html.slice(at) : html + group;
};
