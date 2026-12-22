/* Version 30, Etappe 2 – Thronfolge und Familie (historischer Modus).
 *  2a Erbfolgegesetz erlassen: im historischen Verlauf nur, was es gab (salisches Recht, Töchter ohne Sohn –
 *     wie die Pragmatische Sanktion 1713); das gleichberechtigte Erbe des ältesten Kindes gibt es erst ab 1980
 *     (Schweden) oder im alternativen Verlauf. Die Erbenwahl selbst liegt in heirOrder30 (Modul 42).
 *  2b Regentschaft: Der Regent hat Fähigkeit und Treue, regiert gut oder schlecht, schickt Berichte;
 *     ab 16 kann man die vorzeitige Volljährigkeit beantragen.
 *  2c Heiratsberater auch für Enkel (Modul 66).
 *  2d Ehevertrag beim Heiratsbündnis: Mitgift in Gold, ein Landstrich, ein Erbvertrag oder ohne Bedingungen.
 *  2e Familienrat: Geschwister, Kinder, Enkel, Neffen und Nichten bekommen Ämter am Hof (ohne Streit ums Land).
 *  2f Beinamen in der Ahnengalerie: „der Reiche“, „die Baumeisterin“, „der Große“ …
 */

const y30b = (l) => eraYear(l);

// ---------- 2a Erbfolgegesetz ----------
const LAWS30 = [
  { k: 'salic', i: '♂️', n: 'Salisches Recht', d: 'Nur Söhne erben, der älteste zuerst.' },
  { k: 'semi', i: '⚖️', n: 'Töchter ohne Sohn', d: 'Erst die Söhne, gibt es keinen, die älteste Tochter.' },
  { k: 'absolute', i: '👑', n: 'Ältestes Kind', d: 'Das älteste Kind erbt – gleich ob Sohn oder Tochter.' },
];
const lawName30 = (k) => LAWS30.find((x) => x.k === k)?.n || k;
function lawAllowed30(l, k) {
  if (k === 'salic' || k === 'semi') return true;
  return !!l.hist26?.alt || y30b(l) >= 1980;
}
function lawLands30(l) {
  const y = histYear26(l);
  return myLands26(l).filter((id) => {
    const t = terrAt26(id, y);
    return t && hereditary26(t);
  });
}
function lawModal30() {
  const l = s,
    h = l.hist26,
    t = myTerr26(l);
  if (!t || !iRule26(l)) return toast('Ein Erbfolgegesetz erlässt nur, wer selbst regiert.');
  if (!hereditary26(t)) return toast(t.n + ' wird nicht vererbt – hier wählt ein Kapitel oder Rat.');
  const cur = lawOf26(l, t),
    gov = canGovern26(l),
    wait = h.lawy30 != null && y30b(l) - h.lawy30 < 10,
    heirs = myHeirs26(l, t);
  modal(
    '📜 Erbfolgegesetz',
    '<p class="small">Wer erbt deine Länder? Ein neues Gesetz gilt für alle deine erblichen Länder. Die Stände müssen zustimmen – das kostet Einfluss, und höchstens alle zehn Jahre.' +
      (h.alt
        ? ' Im alternativen Verlauf stehen alle Regeln offen (fiktiv).'
        : ' Im historischen Verlauf gibt es nur Regeln, die es in der Zeit gab.') +
      '</p><p><b>Heute:</b> ' +
      esc(lawName30(cur)) +
      (heirs[0]
        ? ' · Nächster Erbe: ' + esc(heirs[0].name) + ' (' + heirs[0].age + ')'
        : ' · noch kein Erbe') +
      '</p>' +
      LAWS30.map((x) => {
        const ok = lawAllowed30(l, x.k);
        return (
          '<div class="adv27-venture"><b>' +
          x.i +
          ' ' +
          esc(x.n) +
          (x.k === cur ? ' ✓' : '') +
          '</b><span class="small">' +
          esc(x.d) +
          (ok ? '' : ' Erst ab 1980 (Schweden) oder im alternativen Verlauf.') +
          '</span>' +
          (x.k === cur ? '' : btn('Erlassen', "setLaw30('" + x.k + "')", 'secondary', !gov || !ok || wait)) +
          '</div>'
        );
      }).join('') +
      (wait ? '<p class="small">⏳ Das nächste Gesetz frühestens ' + (h.lawy30 + 10) + '.</p>' : '') +
      (!gov ? '<p class="small">⏳ Erst wenn du selbst regierst (nicht unter Regentschaft).</p>' : '') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function setLaw30(k) {
  const l = s,
    h = l.hist26,
    t = myTerr26(l),
    st = h.w.t[h.terr];
  if (!t || !st || !canGovern26(l) || !LAWS30.some((x) => x.k === k) || !lawAllowed30(l, k)) return;
  if (h.lawy30 != null && y30b(l) - h.lawy30 < 10) return toast('Höchstens alle zehn Jahre.');
  const law = (h.law30 ||= {});
  for (const id of lawLands30(l)) law[id] = k;
  h.lawy30 = y30b(l);
  st.inf = clamp(st.inf - 5);
  chron26(l, '📜', 'Neues Erbfolgegesetz: ' + lawName30(k) + '. ' + LAWS30.find((x) => x.k === k).d, true);
  lawModal30();
  finish('Erbfolgegesetz erlassen: ' + lawName30(k) + '.');
}

// ---------- 2b Regentschaft ----------
function regent30(l) {
  const r = l.hist26?.regent;
  if (!r) return null;
  if (r.skill == null) {
    r.skill = rand(30, 90);
    r.loy = rand(40, 95);
  }
  return r;
}
const becomeRulerRegent30 = becomeRuler26;
becomeRuler26 = function (l, reason) {
  const r = becomeRulerRegent30(l, reason);
  regent30(l);
  return r;
};
function regencyYear30(l) {
  const h = l.hist26,
    r = regent30(l),
    st = h.w.t[h.terr],
    t = myTerr26(l);
  if (!r || !st || !t) return;
  const inc = terrIncome26(st, t, y30b(l)),
    rep = { y: y30b(l), notes: [] };
  if (r.skill >= 65) {
    st.eco = clamp(st.eco + 1);
    st.tr = Math.round(st.tr + inc * 0.01);
    rep.notes.push('Der Regent wirtschaftet umsichtig.');
  } else if (r.skill < 45) {
    st.sat = clamp(st.sat - 1);
    rep.notes.push('Der Regent regiert ungeschickt – das Volk murrt.');
  }
  if (r.loy < 50 && Math.random() < 0.5) {
    const lost = Math.round(Math.min(Math.max(0, st.tr), inc * 0.03));
    st.tr -= lost;
    if (lost) rep.notes.push('Gerüchte: Der Regent bereichert sich (' + money26(lost) + ' fehlen).');
  }
  r.loy = clamp(r.loy + rand(-2, 2));
  rep.tr = Math.round(st.tr);
  rep.sat = st.sat;
  rep.eco = st.eco;
  r.rep = rep;
}
function regencyModal30() {
  const l = s,
    h = l.hist26,
    r = regent30(l),
    st = h?.w?.t?.[h.terr];
  if (!r || !st) return toast('Es gibt keine Regentschaft.');
  const y = y30b(l),
    can = l.age >= 16 && h.venia30 !== y;
  modal(
    '🧑‍⚖️ Regentschaft',
    '<p class="small">Bis du volljährig bist, regiert ' +
      esc(r.n) +
      ' für dich. Dein Titel, dein Anspruch und dein Privatvermögen bleiben dir. Jedes Jahr kommt ein Bericht.</p>' +
      simpleMetrics([
        ['Regent', r.n],
        ['Bis', String(r.until)],
        ['Fähigkeit', stars30(r.skill)],
        ['Treue', stars30(r.loy)],
        ['Staatskasse', money26(st.tr)],
        ['Zufriedenheit', st.sat + ' %'],
      ]) +
      (r.rep?.notes?.length
        ? '<h3>Letzter Bericht (' + r.rep.y + ')</h3><p class="small">' + esc(r.rep.notes.join(' ')) + '</p>'
        : '') +
      '<h3>Vorzeitig volljährig</h3><p class="small">Ab 16 kannst du bei Kaiser und Ständen beantragen, früher selbst zu regieren. Es klappt eher, wenn du klug und angesehen bist; ein Versuch im Jahr.</p>' +
      '<div class="button-row">' +
      btn('Volljährigkeit beantragen', 'venia30()', 'primary', !can) +
      btn('Schließen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
function veniaChance30(l) {
  return clamp(
    25 + Math.round((l.smarts || 50) / 3) + Math.round((l.rep || 0) / 4) + (l.age - 16) * 10,
    5,
    90,
  );
}
function venia30() {
  const l = s,
    h = l.hist26,
    r = regent30(l);
  if (!r || l.age < 16 || h.venia30 === y30b(l)) return;
  h.venia30 = y30b(l);
  forceClose();
  if (rand(1, 100) <= veniaChance30(l)) {
    chron26(
      l,
      '🎓',
      'Vorzeitig für volljährig erklärt: Die Regentschaft von ' + r.n + ' endet – du regierst selbst.',
      true,
    );
    delete h.regent;
    return finish('Du bist vorzeitig volljährig und regierst selbst!');
  }
  addLog(l, '🧑‍⚖️ Dein Antrag auf vorzeitige Volljährigkeit wird abgelehnt.', 'Herrschaft');
  finish('Abgelehnt – versuch es nächstes Jahr wieder.');
}

// ---------- 2d Ehevertrag ----------
const CONTRACTS30 = [
  {
    k: 'gold',
    i: '💰',
    n: 'Mitgift in Gold',
    d: 'Die andere Seite zahlt eine Mitgift in deine Staatskasse.',
  },
  {
    k: 'land',
    i: '🌾',
    n: 'Ein Landstrich als Mitgift',
    d: 'Dörfer an der Grenze: dauerhaft +2 % Einnahmen. Die andere Seite gibt ungern Land her.',
  },
  { k: 'erb', i: '📜', n: 'Erbvertrag', d: 'Stirbt ihr Haus ohne Erben aus, fällt das Land an dich.' },
  {
    k: 'love',
    i: '❤️',
    n: 'Ohne Bedingungen',
    d: 'Ein Zeichen des Vertrauens: deutlich bessere Beziehungen.',
  },
];
function dowry30(l, tid) {
  const st = l.hist26.w.t[tid],
    t = terrAt26(tid, histYear26(l));
  return st && t ? Math.round(terrIncome26(st, t, y30b(l)) * 0.12) : 0;
}
let contract30 = null;
function contractModal30(tid, cid, ki) {
  const l = s,
    st = l.hist26.w.t[tid],
    t = terrAt26(tid, histYear26(l));
  if (!st || !t) return;
  if (cid != null)
    matchPick292 = { tid, cid: l.family.find((p) => String(p.id) === String(cid))?.id, ki: Number(ki) };
  let m;
  try {
    m = myMatchKid26(l, tid);
    const why = diploState26(
      l,
      tid,
      DIPLO26.find((a) => a.k === 'marriage'),
    );
    if (why) return toast(why);
  } finally {
    matchPick292 = null;
  }
  if (!m) return toast('Gerade gibt es keine passende Partie.');
  const k = st.r.k[m.i],
    partner = k.n + ' von ' + shortName26(t.n),
    unite = typeof unionOk27 === 'function' && unionOk27(l, { key: 'k:' + tid, tid });
  modal(
    '💍 Ehevertrag',
    '<p><b>' +
      esc(m.c.name) +
      '</b> ⚭ <b>' +
      esc(partner) +
      '</b>, ' +
      (y30b(l) - k.b) +
      ' Jahre</p><p class="small">Bevor die Ehe geschlossen wird, verhandeln die Gesandten den Ehevertrag.' +
      (unite ? ' Die Heirat vereint außerdem die Länder.' : '') +
      '</p>' +
      CONTRACTS30.filter((c) => !(unite && c.k === 'erb'))
        .map(
          (c) =>
            '<button class="option adv28-opt" onclick="marry30(\'' +
            tid +
            "','" +
            m.c.id +
            "'," +
            m.i +
            ",'" +
            c.k +
            '\')"><b>' +
            c.i +
            ' ' +
            esc(c.n) +
            '</b><small>' +
            esc(c.k === 'gold' ? money26(dowry30(l, tid)) + ' · ' + c.d : c.d) +
            '</small></button>',
        )
        .join('') +
      '<div class="button-row">' +
      btn('Abbrechen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
function marry30(tid, cid, ki, kind) {
  const l = s,
    c = l.family.find((p) => String(p.id) === String(cid));
  if (!c || !CONTRACTS30.some((x) => x.k === kind)) return;
  const gold = dowry30(l, tid);
  matchPick292 = { tid, cid: c.id, ki: Number(ki) };
  contract30 = kind;
  try {
    forceClose();
    diplomacy26(tid, 'marriage');
  } finally {
    matchPick292 = null;
    contract30 = null;
  }
  if (c.married26?.tid !== tid) return;
  const h = l.hist26,
    st = h.w.t[tid],
    main = h.w.t[h.terr],
    t = terrAt26(tid, histYear26(l));
  let note = '';
  if (kind === 'gold' && main) {
    main.tr = Math.round(main.tr + gold);
    note = 'Mitgift: ' + money26(gold) + ' für die Staatskasse.';
  } else if (kind === 'land' && main) {
    main.dow30 = Math.round(((main.dow30 || 0) + 0.02) * 100) / 100;
    if (st) st.rel = clamp(st.rel - 3, -100, 100);
    note = 'Ein Landstrich an der Grenze kommt als Mitgift zu deinem Land.';
  } else if (kind === 'erb' && st?.r && !st.r.me) {
    const e = (h.erb30 ||= []);
    if (!e.includes(tid)) e.push(tid);
    note = 'Erbvertrag mit ' + (t ? t.n : 'dem Haus') + ': Stirbt das Haus aus, erbst du das Land.';
  } else if (kind === 'love') {
    if (st) st.rel = clamp(st.rel + 6, -100, 100);
    c.relation = clamp((c.relation || 50) + 5);
    note = 'Ohne Bedingungen – die Häuser vertrauen einander.';
  }
  c.contract30 = kind;
  chron26(l, '💍', 'Ehevertrag für ' + c.name + ': ' + note, true);
  forceClose();
  finish('Heiratsbündnis geschlossen. ' + note);
}
// Heiratsberater und Diplomatie-Knopf führen über den Ehevertrag
advisorMarry292 = function (tid, cid, ki) {
  contractModal30(tid, cid, ki);
};
const diploHTMLContract30 = diploHTML26;
diploHTML26 = function (tid) {
  return diploHTMLContract30(tid).replace(
    "diplomacy26('" + tid + "','marriage')",
    "contractModal30('" + tid + "')",
  );
};
// Enkel: Ehe auch in ihrer Lebensgeschichte vermerken (für Profil und Stammbaum)
const diplomacyGrand30 = diplomacy26;
diplomacy26 = function (tid, k, force) {
  const l = s,
    m = k === 'marriage' && l?.hist26 ? myMatchKid26(l, tid) : null,
    r = diplomacyGrand30(tid, k, force);
  if (m && m.c.role === 'grandchild' && m.c.married26?.tid === tid && typeof story25 === 'function') {
    const st = story25(m.c);
    if (!st.spouse || st.spouse.gone) {
      st.spouse = { name: spouseName27(l, m.c), y: m.c.married26.y ?? y30b(l) };
      delete st.dating;
      if (typeof storyAdd25 === 'function')
        storyAdd25(l, m.c, '💍', 'heiratet ' + st.spouse.name + ' (Heiratsbündnis).', true);
    }
  }
  return r;
};
// Landstrich als Mitgift: dauerhaft mehr Einnahmen
const terrIncomeDowry30 = terrIncome26;
terrIncome26 = function (st, t, year) {
  const v = terrIncomeDowry30(st, t, year);
  return st?.dow30 ? Math.round(v * (1 + st.dow30)) : v;
};
// Erbvertrag: Stirbt das andere Haus ohne Kinder aus, fällt das Land an dich
function inheritYear30(l) {
  const h = l.hist26,
    y = histYear26(l);
  for (const tid of [...(h.erb30 || [])]) {
    const st = h.w.t[tid],
      t = terrAt26(tid, y);
    if (!st?.r || !t || st.r.me || st.r.fam || myLands26(l).includes(tid)) {
      h.erb30 = h.erb30.filter((x) => x !== tid);
      continue;
    }
    if (st.r.k?.some((k) => !k.d) || Math.random() >= 0.06) continue;
    h.erb30 = h.erb30.filter((x) => x !== tid);
    const before = rulerName26(st.r);
    chron26(
      l,
      '⚱️',
      'Mit ' + before + ' stirbt das Haus ohne Erben aus. Der Erbvertrag tritt in Kraft.',
      true,
    );
    if (typeof unionOk27 === 'function' && unionOk27(l, { key: 'k:' + tid, tid })) {
      uniteLands27(l, tid, null, null);
      queueNote30(l, '📜 Erbvertrag', t.n + ' fällt durch den Erbvertrag an dich!');
    } else {
      st.rel = clamp(st.rel + 10, -100, 100);
      addLog(
        l,
        '📜 ' + t.n + ' fällt an einen Verwandten – dein Erbvertrag bringt dir dort großes Ansehen.',
        'Herrschaft',
      );
    }
  }
}
function queueNote30(l, title, text) {
  addLog(l, title + ': ' + text, 'Herrschaft', 'good');
}

// ---------- 2e Familienrat ----------
const FAMOFF30 = [
  {
    k: 'hofmeister',
    t: 'Hofamt',
    i: '🏰',
    n: (g) => (g === 'w' ? 'Oberhofmeisterin' : 'Hofmeister'),
    d: 'Führt den Hof – das Land ist zufriedener',
  },
  {
    k: 'gesandter',
    t: 'Gesandtschaft',
    i: '🕊️',
    n: (g) => (g === 'w' ? 'Gesandtin' : 'Gesandter'),
    w: 1918,
    d: 'Pflegt die Bündnisse – bessere Beziehungen zu Verbündeten',
  },
  {
    k: 'kirche',
    t: 'Geistliches Amt',
    i: '⛪',
    n: (g, y) => (g === 'w' ? 'Äbtissin' : y < 1803 ? 'Domherr' : 'Oberhofprediger'),
    d: 'Ein geistliches Amt – mehr Einfluss',
  },
  {
    k: 'kammer',
    t: 'Kammer',
    i: '💰',
    n: (g) => (g === 'w' ? 'Kammerrätin' : 'Kammerrat'),
    w: 1919,
    d: 'Hilft in der Kammer – mehr Geld für die Staatskasse',
  },
  {
    k: 'feldherr',
    t: 'Heerführung',
    i: '🛡️',
    n: (g, y) => (y < 1650 ? 'Feldhauptmann' : g === 'w' ? 'Generalin' : 'General'),
    w: 1990,
    d: 'Sorgt für Ruhe im Land, wenn es unruhig wird',
  },
];
const famRoles30 = ['sibling', 'child', 'grandchild', 'nephew'];
function famPeople30(l) {
  return l.family.filter((p) => famRoles30.includes(p.role) && p.alive && p.age >= 18);
}
const offOk30 = (o, p, y) => p.gender !== 'w' || !o.w || y >= o.w;
const relWord30 = (p) =>
  ({
    sibling: p.gender === 'w' ? 'Schwester' : 'Bruder',
    child: p.gender === 'w' ? 'Tochter' : 'Sohn',
    grandchild: p.gender === 'w' ? 'Enkelin' : 'Enkel',
    nephew: p.gender === 'w' ? 'Nichte' : 'Neffe',
  })[p.role] || '';
function famOffices30(l) {
  const f = (l.hist26.fam30 ||= {});
  for (const k of Object.keys(f)) if (!l.family.some((p) => p.id === f[k] && p.alive)) delete f[k];
  return f;
}
function familyCouncil30() {
  const l = s;
  if (!isHist26(l) || !myTerr26(l) || !iRule26(l))
    return toast('Den Familienrat beruft, wer selbst regiert.');
  const y = y30b(l),
    f = famOffices30(l),
    gov = canGovern26(l),
    people = famPeople30(l),
    st = l.hist26.w.t[l.hist26.terr],
    cost = Math.round(terrIncome26(st, myTerr26(l), y) * 0.005);
  modal(
    '👨‍👩‍👧 Familienrat',
    '<p class="small">Vergib Ämter an erwachsene Verwandte. Jedes Amt hilft dem Land ein wenig und kostet ' +
      money26(cost) +
      ' im Jahr aus der Staatskasse. Wer ein Amt bekommt, freut sich – niemand streitet dir dein Land ab.</p>' +
      FAMOFF30.map((o) => {
        const p = l.family.find((x) => x.id === f[o.k]);
        return (
          '<div class="min30"><b>' +
          o.i +
          ' ' +
          esc(o.t) +
          '</b><span class="small">' +
          esc(o.d) +
          '</span>' +
          (p
            ? '<p>' +
              esc(p.name) +
              ' (' +
              esc(relWord30(p)) +
              ', ' +
              p.age +
              ') als ' +
              esc(o.n(p.gender, y)) +
              '</p><div class="button-row">' +
              btn('Amt entziehen', "famFree30('" + o.k + "')", 'secondary', !gov) +
              '</div>'
            : '<div class="button-row">' +
              people
                .filter((q) => offOk30(o, q, y) && !Object.values(f).includes(q.id))
                .slice(0, 6)
                .map((q) =>
                  btn(
                    q.name.split(' ')[0] + ' (' + relWord30(q) + ')',
                    "famGive30('" + o.k + "','" + q.id + "')",
                    'secondary',
                    !gov,
                  ),
                )
                .join('') +
              '</div>') +
          '</div>'
        );
      }).join('') +
      (people.length ? '' : '<p class="small">Noch keine erwachsenen Verwandten.</p>') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function famGive30(k, pid) {
  const l = s,
    o = FAMOFF30.find((x) => x.k === k),
    p = l.family.find((x) => String(x.id) === String(pid));
  if (!o || !p || !canGovern26(l) || !famPeople30(l).includes(p) || !offOk30(o, p, y30b(l))) return;
  const f = famOffices30(l);
  if (f[k] || Object.values(f).includes(p.id)) return;
  f[k] = p.id;
  p.relation = clamp((p.relation || 50) + 8);
  chron26(l, o.i, p.name + ' wird ' + o.n(p.gender, y30b(l)) + '.', true);
  familyCouncil30();
  finish(p.name + ' ist jetzt ' + o.n(p.gender, y30b(l)) + '.');
}
function famFree30(k) {
  const l = s,
    f = famOffices30(l),
    p = l.family.find((x) => x.id === f[k]);
  if (!p || !canGovern26(l)) return;
  delete f[k];
  p.relation = clamp((p.relation || 50) - 5);
  familyCouncil30();
  finish(p.name + ' hat kein Amt mehr.');
}
function famYear30(l) {
  const h = l.hist26,
    st = h.w.t[h.terr],
    t = myTerr26(l);
  if (!st || !t || h.role !== 'ruler') return;
  const f = famOffices30(l),
    inc = terrIncome26(st, t, y30b(l));
  for (const k of Object.keys(f)) {
    st.tr = Math.round(st.tr - inc * 0.005);
    if (k === 'hofmeister') st.sat = clamp(st.sat + 1);
    if (k === 'kirche') st.inf = clamp(st.inf + 1);
    if (k === 'kammer') st.tr = Math.round(st.tr + inc * 0.015);
    if (k === 'feldherr' && st.sat < 40) st.sat = clamp(st.sat + 1);
    if (k === 'gesandter')
      for (const id of h.allies26 || []) if (h.w.t[id]) h.w.t[id].rel = clamp(h.w.t[id].rel + 2, -100, 100);
  }
}

// ---------- 2f Beinamen ----------
function epithet30(l) {
  if (!isHist26(l)) return null;
  const h = l.hist26,
    w = l.gender === 'w',
    a = (m, f) => (w ? f : m),
    lands = h.role === 'ruler' ? myLands26(l).length : 0,
    built =
      h.role === 'ruler'
        ? myLands26(l).reduce((n, id) => n + Object.keys(h.w.t[id]?.pj30 || {}).length, 0)
        : 0,
    st = h.w?.t?.[h.terr],
    reign = h.role === 'ruler' && st?.since != null ? y30b(l) - st.since : 0,
    rich = (l.cash || 0) + (typeof estateValue === 'function' ? estateValue(l) : 0);
  if (lands >= 3) return a('der Große', 'die Große');
  if (built >= 4) return a('der Baumeister', 'die Baumeisterin');
  if ((h.pious30 || 0) >= 3) return a('der Fromme', 'die Fromme');
  if ((h.just30 || 0) >= 3) return a('der Gerechte', 'die Gerechte');
  if (rich >= price(l, 50000000)) return a('der Reiche', 'die Reiche');
  if (h.role === 'ruler' && st && st.sat >= 75 && reign >= 10) return a('der Gute', 'die Gute');
  if ((l.smarts || 0) >= 85) return a('der Weise', 'die Weise');
  if ((h.audn30 || 0) >= 15) return a('der Leutselige', 'die Leutselige');
  if (reign >= 40) return a('der Alte', 'die Alte');
  return null;
}
function galleryModal30() {
  const l = s,
    list = l.dynasty || [],
    now = epithet30(l);
  modal(
    '🖼️ Ahnengalerie',
    '<p class="small">Große Herrscher bekommen einen Beinamen – je nachdem, wofür man sich an sie erinnert: Land, Bauten, Frömmigkeit, Gerechtigkeit, Reichtum, Güte oder Weisheit.</p>' +
      '<div class="budget30">' +
      list
        .map(
          (d) =>
            '<div class="budget30-row"><span>' +
            esc(d.generation + '. ' + d.name + (d.ep ? ' ' + d.ep : '')) +
            '</span><b>' +
            (Number.isFinite(d.year) ? esc(d.year - (d.age || 0) + '–' + d.year) : '') +
            '</b></div>',
        )
        .join('') +
      '<div class="budget30-row sum"><span>' +
      esc((l.generation || 1) + '. ' + l.name) +
      '</span><b>heute</b></div></div>' +
      '<p>' +
      (now
        ? 'Würde man sich heute an dich erinnern, hießest du <b>' + esc(l.name + ' ' + now) + '</b>.'
        : 'Noch hast du dir keinen Beinamen verdient. Baue, regiere gerecht, vereine Länder – oder werde reich.') +
      '</p><div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
const continueChildEpithet30 = continueChild;
continueChild = function (pid, ...args) {
  const old = s,
    ep = old ? epithet30(old) : null,
    r = continueChildEpithet30(pid, ...args);
  if (s && s !== old && ep && Array.isArray(s.dynasty) && s.dynasty.length) {
    const d = s.dynasty.at(-1);
    if (d && d.name === old.name) {
      d.ep = ep;
      if (typeof treeSync293 === 'function') treeSync293(s);
    }
  }
  return r;
};

// ---------- Jahreswechsel ----------
const yearAdvanceFamily30 = yearAdvance;
yearAdvance = function (l, ...args) {
  const r = yearAdvanceFamily30(l, ...args);
  try {
    if (l?.alive && isHist26(l) && l.hist26?.w?.t) {
      if (underRegency26(l)) regencyYear30(l);
      else if (l.hist26.role === 'ruler') famYear30(l);
      inheritYear30(l);
    }
  } catch (e) {
    console.error(e);
  }
  return r;
};

// ---------- Reich → Hof und Dynastie ----------
const dynHofItems30 = dynHofItems26;
dynHofItems26 = function () {
  let html = dynHofItems30();
  const l = s;
  if (!isHist26(l)) return html;
  const t = myTerr26(l);
  if (underRegency26(l)) {
    const r = regent30(l);
    html = simpleItem('🧑‍⚖️', 'Regentschaft', r.n + ' regiert bis ' + r.until, 'regencyModal30()') + html;
  }
  if (t && iRule26(l) && hereditary26(t))
    html += simpleItem('📜', 'Erbfolgegesetz', lawName30(lawOf26(l, t)), 'lawModal30()');
  if (t && iRule26(l)) {
    const n = Object.keys(famOffices30(l)).length;
    html += simpleItem(
      '👨‍👩‍👧',
      'Familienrat',
      n ? n + ' Ämter in der Familie' : 'Ämter an Verwandte vergeben',
      'familyCouncil30()',
    );
  }
  html += simpleItem('🖼️', 'Ahnengalerie', 'Beinamen deiner Vorfahren', 'galleryModal30()');
  return html;
};
