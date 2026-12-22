/* V28 Etappe 2: Testament und Erziehung der Kinder (beide Modi).
   - Testament: Verteilung wählen (gleich, Haupterbe 70 %, Alleinerbe), Vorschau „Wer erbt was“ mit Beträgen,
     Firmennachfolge über das Familienunternehmen, Titel und Land nach Erbrecht. Im alternativen
     Geschichtsverlauf darf der Titelerbe frei bestimmt werden.
   - Erziehung: Für jedes minderjährige Kind einen Weg wählen – je nach Epoche Privatlehrer, Klosterschule,
     Pagen- und Knappendienst, Lehre, Lateinschule/Gymnasium, Internat, Nachhilfe. Kosten jährlich,
     Wirkung auf die Bildung, mit 18 ein passender Lebensweg (z. B. Ritter, Geistliche/r, Handwerk, Studium). */

const year28 = (l) => (typeof eraYear === 'function' ? eraYear(l) : new Date().getFullYear());
const kids28 = (l) => (l?.family || []).filter((p) => p.alive && p.role === 'child');

// ---------- Testament ----------
const WILL_MODES28 = [
  ['gleich', '⚖️ Zu gleichen Teilen', 'Alle Kinder erben gleich viel.'],
  [
    'haupt',
    '🥇 Haupterbe (70 %)',
    'Der Haupterbe erhält 70 %, der Rest wird unter den übrigen Kindern geteilt.',
  ],
  ['alles', '👑 Alleinerbe (100 %)', 'Ein Kind erbt das ganze Vermögen samt Besitz. Nur für Kinder möglich.'],
];
const willMode28 = (l) => {
  const m = l.will28?.mode,
    chosen = l.family.find((p) => p.id === l.will && p.alive);
  if (!chosen) return 'gleich';
  if (m === 'alles' && chosen.role === 'child') return 'alles';
  return 'haupt';
};

const inheritanceFractionBase28 = inheritanceFraction;
inheritanceFraction = function (l, pid) {
  if (willMode28(l) !== 'alles') return inheritanceFractionBase28(l, pid);
  if (!kids28(l).some((p) => p.id === pid)) return 0;
  return l.will === pid ? 1 : 0;
};

// Wer nach Erbrecht Titel und Land bekäme (historischer Modus, nur als Herrscher)
function titleLaw28(l) {
  const h = l.hist26;
  if (!h || h.role !== 'ruler' || typeof myTerr26 !== 'function') return null;
  const t = myTerr26(l);
  if (!t) return null;
  const law = lawOf26(l, t),
    kids = kids28(l).sort((a, b) => b.age - a.age),
    legal = law === 'elective' || law === 'council' ? null : firstHeir30(kids, law),
    chosen = h.alt ? kids.find((p) => p.id === l.will28?.title) : null;
  return { t, law, legal, heir: chosen || legal, free: !!h.alt, kids };
}

function willRows28(l) {
  const est = estateValue(l),
    cv = l.company ? (companyValue(l) * l.company.share) / 10000 : 0,
    rows = kids28(l).map((p) => [p, childInheritance(l, p.id)]),
    chosen = l.family.find((p) => p.id === l.will && p.alive && p.role !== 'child');
  if (chosen) rows.unshift([chosen, Math.max(0, Math.floor((est - cv) * 0.7))]);
  return rows;
}

function willModal() {
  if (s.age < 18) return;
  const mode = willMode28(s),
    heirs = s.family.filter(
      (p) => p.alive && ['child', 'partner', 'sibling', 'mother', 'father'].includes(p.role),
    ),
    rows = willRows28(s),
    firm = s.company?.family25,
    firmHeir = firm ? s.family.find((p) => p.id === firm.heir && p.alive) : null,
    tl = titleLaw28(s);
  modal(
    '📄 Testament',
    '<p class="small">Vereinfachte Spielregel: Dein Nachlass von <b>' +
      fmt(estateValue(s)) +
      '</b> wird nach deinem Testament verteilt.</p>' +
      '<h3>Wer erbt was</h3>' +
      (rows.length
        ? '<div class="list26">' +
          rows
            .map(
              ([p, v]) =>
                '<div class="detail-card"><b>' +
                esc(p.name) +
                '</b> <span class="muted">(' +
                esc(role(p)) +
                ')</span>' +
                (p.id === s.will ? ' · 🥇 Haupterbe' : '') +
                '<p>' +
                fmt(v) +
                '</p></div>',
            )
            .join('') +
          '</div>'
        : '<p class="muted">Noch keine Kinder: Ohne Testament geht dein Vermögen an die Familie zurück.</p>') +
      '<h3>Verteilung</h3><div class="field"><select id="will28Mode">' +
      WILL_MODES28.map(
        ([id, name]) => '<option value="' + id + '"' + checked(mode === id) + '>' + name + '</option>',
      ).join('') +
      '</select><p class="small">' +
      WILL_MODES28.map(([, n, d]) => '<b>' + n.slice(2) + ':</b> ' + d).join('<br>') +
      '</p></div><div class="field"><label for="heir">Haupterbe</label><select id="heir"><option value="">— niemand bestimmt —</option>' +
      heirs
        .map(
          (p) =>
            '<option value="' +
            p.id +
            '"' +
            checked(s.will === p.id) +
            '>' +
            esc(p.name) +
            ' (' +
            esc(role(p)) +
            ')</option>',
        )
        .join('') +
      '</select></div>' +
      (s.company
        ? '<h3>🏢 Firma</h3>' +
          (firm
            ? '<p>' +
              esc(s.company.name) +
              ': ' +
              (firmHeir
                ? '<b>' + esc(firmHeir.name) + '</b> übernimmt alle Anteile.'
                : 'noch kein Nachfolger bestimmt.') +
              '</p>' +
              btn('Nachfolge bestimmen', 'forceClose();successorModal25()', 'secondary')
            : '<p class="small">Nur ein Familienunternehmen kann geschlossen an ein Kind übergehen. Sonst werden die Anteile nach dem Erbteil aufgeteilt.</p>' +
              btn('Zum Familienunternehmen machen', 'forceClose();familyBusinessStart25()', 'secondary'))
        : '') +
      (tl
        ? '<h3>👑 Titel und Land</h3><p>' +
          esc(tl.t.n) +
          ': ' +
          (tl.law === 'elective'
            ? 'Der Nachfolger wird gewählt – ein Testament kann das nicht bestimmen.'
            : tl.law === 'council'
              ? 'Ein Rat bestimmt die Regierung – ein Testament kann das nicht bestimmen.'
              : tl.heir
                ? '<b>' +
                  esc(tl.heir.name) +
                  '</b> erbt die Herrschaft' +
                  (tl.heir === tl.legal ? ' nach Erbrecht.' : ' laut Testament.')
                : 'Es gibt noch keinen erbberechtigten Nachkommen.') +
          '</p>' +
          (tl.free && tl.law !== 'elective' && tl.law !== 'council' && tl.kids.length
            ? '<div class="field"><label for="will28Title">Titelerbe (alternativer Verlauf, fiktiv)</label><select id="will28Title"><option value="">Nach Erbrecht</option>' +
              tl.kids
                .map(
                  (p) =>
                    '<option value="' +
                    p.id +
                    '"' +
                    checked(s.will28?.title === p.id) +
                    '>' +
                    esc(p.name) +
                    ' (' +
                    p.age +
                    ')</option>',
                )
                .join('') +
              '</select></div>'
            : '<p class="small">Titel folgen dem Erbrecht des Landes (' +
              (tl.law === 'absolute'
                ? 'ältestes Kind, gleich ob Sohn oder Tochter'
                : 'ältester Sohn' + (tl.law === 'semi' ? ', sonst die älteste Tochter' : '')) +
              '). Nur im alternativen Geschichtsverlauf kannst du frei wählen.</p>')
        : '') +
      '<div class="button-row">' +
      btn('Testament speichern', 'saveWill()', 'primary') +
      '</div>',
  );
}
function saveWill() {
  const mode = $('#will28Mode')?.value || 'haupt',
    heir = $('#heir')?.value || null,
    p = s.family.find((x) => x.id === heir && x.alive),
    title = $('#will28Title') ? $('#will28Title').value || null : s.will28?.title || null;
  s.will28 = { ...(s.will28 || {}), mode, title };
  s.will = mode === 'gleich' ? null : heir;
  let note = '';
  if (mode === 'alles' && p && p.role !== 'child') {
    s.will28.mode = 'haupt';
    note = ' Alleinerbe kann nur ein Kind sein – ' + p.name + ' ist jetzt Haupterbe (70 %).';
  }
  if (mode !== 'gleich' && !p) note = ' Ohne Haupterben wird gleich verteilt.';
  addLog(s, 'Du hast dein Testament aktualisiert.' + note, 'Finanzen', 'good');
  forceClose();
  finish('Testament gespeichert.' + note);
}

// Titelerbe laut Testament im alternativen Verlauf
const continueChildWill28 = continueChild;
continueChild = function (pid) {
  const old = s,
    tl = old && !old.alive ? titleLaw28(old) : null;
  const r = continueChildWill28(pid);
  if (!tl || s === old || !s?.hist26 || !tl.free || !tl.heir || tl.heir === tl.legal) return r;
  const t = myTerr26(s),
    st = t ? s.hist26.w.t[t.id] : null;
  if (!st) return r;
  const chron = s.hist26.chron || [];
  // Die Meldung der gesetzlichen Erbfolge durch die Testamentsmeldung ersetzen
  if (/als ältestes erbberechtigtes Kind|^Thronfolge nach dem Tod/.test(chron[0]?.t || '')) chron.shift();
  if (tl.heir.id === pid) {
    if (s.hist26.role !== 'ruler') becomeRuler26(s, 'Laut Testament von ' + old.name);
  } else {
    const kid = tl.heir;
    st.r = { ...npc26(kid.gender, eraYear(s) - kid.age, s.hist26.house), n: kid.name.split(' ')[0], k: [] };
    s.hist26.role = 'child';
    delete s.hist26.regent;
    chron26(s, '📄', kid.name + ' erbt die Herrschaft laut Testament von ' + old.name + ' (fiktiv).', true);
  }
  return r;
};

const deathViewWill28 = deathView;
deathView = function () {
  const html = deathViewWill28(),
    p = s.family.find((x) => x.id === s.will && x.alive);
  if (!p) return html;
  return (
    html +
    '<div class="card"><h2>📄 Testament</h2><p>' +
    (willMode28(s) === 'alles' ? 'Alleinerbe: ' : 'Haupterbe: ') +
    '<b>' +
    esc(p.name) +
    '</b> (' +
    esc(role(p)) +
    ')</p></div>'
  );
};

// ---------- Erziehung der Kinder ----------
// Kosten in heutigen Euro: [vor 1900, ab 1900]; price() rechnet in die Währung der Epoche um.
const EDU28 = [
  {
    id: 'schule',
    icon: '🏫',
    name: (y) => (y < 1800 ? 'Zu Hause / Dorfschule' : 'Normale Schule'),
    cost: [0, 0],
    gain: 0,
    min: 6,
  },
  {
    id: 'privat',
    icon: '🧑‍🏫',
    name: () => 'Privatlehrer',
    cost: [40000, 12000],
    gain: 4,
    min: 6,
    out: 'studium',
  },
  {
    id: 'kloster',
    icon: '⛪',
    name: (y) => (y < 1500 ? 'Kloster- und Domschule' : 'Klosterschule'),
    cost: [12000, 0],
    gain: 3,
    min: 7,
    to: 1800,
    out: 'kloster',
  },
  {
    id: 'knappe',
    icon: '🛡️',
    name: () => 'Pagen- und Knappendienst',
    cost: [30000, 0],
    gain: 1,
    min: 7,
    to: 1600,
    g: 'm',
    out: 'ritter',
  },
  {
    id: 'lehre',
    icon: '🔨',
    name: (y) => (y < 1900 ? 'Lehre beim Meister' : 'Ausbildung im Betrieb'),
    cost: [10000, 0],
    gain: 1,
    min: 13,
    out: 'lehre',
  },
  {
    id: 'latein',
    icon: '📜',
    name: (y) => (y < 1800 ? 'Lateinschule' : 'Gymnasium'),
    cost: [8000, 0],
    gain: 3,
    min: 10,
    from: 1300,
    out: 'studium',
  },
  {
    id: 'internat',
    icon: '🏰',
    name: () => 'Internat',
    cost: [0, 25000],
    gain: 4,
    min: 10,
    from: 1900,
    out: 'studium',
  },
  { id: 'nachhilfe', icon: '✏️', name: () => 'Nachhilfe', cost: [0, 1500], gain: 2, min: 6, from: 1950 },
];
const OUT28 = {
  studium: 'gute Chancen auf ein Studium',
  kloster: 'oft ein geistlicher Weg (Mönch, Nonne, Kaplan)',
  ritter: 'mit 18 Ritterschlag',
  lehre: 'gleich ein Handwerk oder Beruf',
};
const edu28 = (id) => EDU28.find((e) => e.id === id) || EDU28[0];
const eduName28 = (l, e) => e.name(year28(l));
const eduCost28 = (l, e) => {
  const v = e.cost[year28(l) < 1900 ? 0 : 1];
  return v ? price(l, v) : 0;
};
function eduOpen28(l, p, e) {
  const y = year28(l);
  if (e.from && y < e.from) return false;
  if (e.to && y >= e.to) return false;
  if (e.g && p.gender !== e.g) return false;
  return true;
}
const minorKids28 = (l) => kids28(l).filter((p) => p.age < 18);

function eduModal28(pid) {
  const p = kids28(s).find((x) => x.id === pid);
  if (!p || p.age >= 18) return toast('Erziehung ist nur für minderjährige Kinder möglich.');
  if (p.age >= 6) p.education23 ??= rand(45, 90);
  const cur = edu28(p.edu28?.id);
  modal(
    '🎓 Erziehung: ' + p.name,
    '<p class="small">' +
      esc(p.name) +
      ', ' +
      p.age +
      ' Jahre · Bildung ' +
      (p.education23 ?? '—') +
      (p.education23 != null ? ' %' : '') +
      ' · Die Kosten zahlst du jedes Jahr.</p><div class="list26">' +
      EDU28.filter((e) => eduOpen28(s, p, e))
        .map((e) => {
          const c = eduCost28(s, e),
            lock = p.age < e.min - 1;
          return (
            '<div class="detail-card"><b>' +
            e.icon +
            ' ' +
            esc(eduName28(s, e)) +
            (cur.id === e.id ? ' ✓' : '') +
            '</b><p class="small">' +
            (c ? fmt(c) + ' pro Jahr' : 'kostenlos') +
            (e.gain ? ' · Bildung +' + e.gain + ' pro Jahr' : '') +
            (e.out ? ' · ' + OUT28[e.out] : '') +
            (lock ? ' · ab ' + (e.min - 1) + ' Jahren' : '') +
            '</p>' +
            (cur.id === e.id
              ? ''
              : btn('Wählen', "eduPick28('" + p.id + "','" + e.id + "')", 'secondary', lock || c > s.cash)) +
            '</div>'
          );
        })
        .join('') +
      '</div>',
  );
}
function eduPick28(pid, id) {
  const p = kids28(s).find((x) => x.id === pid),
    e = edu28(id);
  if (!p || p.age >= 18 || !eduOpen28(s, p, e) || p.age < e.min - 1) return;
  p.edu28 = e.id === 'schule' ? null : { id: e.id, since: year28(s) };
  addLog(s, p.name + ': ' + eduName28(s, e) + '.', 'Familie', 'good');
  forceClose();
  finish(p.name + ' – ' + eduName28(s, e) + '.');
}

// Ergebnis mit 18: passender Lebensweg
const VOC28 = {
  ritter: () => ({ job: 'Ritter', sal: 30000 }),
  kloster: (p) => ({ job: p.gender === 'w' ? 'Nonne' : pick(['Mönch', 'Kaplan']), sal: 9000 }),
};
function eduOutcome28(l, p) {
  const e = edu28(p.edu28?.id),
    done = (txt) => {
      p.edu28 = { ...p.edu28, done: true };
      addLog(l, p.name + ' ' + txt, 'Familie', 'good');
      if (typeof storyAdd25 === 'function') storyAdd25(l, p, e.icon, txt, true);
    };
  if (!e.out || p.edu28?.done) return;
  const avail = typeof JOBS !== 'undefined' ? JOBS : [];
  if ((e.out === 'kloster' && rand(0, 100) < 55) || e.out === 'ritter') {
    p.voc28 = VOC28[e.out](p);
    p.career23 = { job: 'voc28', studyUntil: 18, level: 0 };
    return done(e.out === 'ritter' ? 'empfängt den Ritterschlag.' : 'tritt in den geistlichen Stand ein.');
  }
  if (e.out === 'lehre') {
    const crafts = avail.filter((j) => ['smith25', 'weaver25', 'miller25', 'merchant25'].includes(j.id)),
      pool = crafts.length ? crafts : avail.filter((j) => !j.requires);
    const j = pool.length ? pick(pool) : null;
    if (!j) return;
    p.career23 = { job: j.id, studyUntil: 18, level: Math.min(1, j.levels.length - 1) };
    return done(
      'schließt die ' + eduName28(l, e) + ' ab und arbeitet als ' + j.levels[p.career23.level] + '.',
    );
  }
  if (e.out === 'studium' || e.out === 'kloster') {
    const studied = avail.filter((j) => j.requires?.some((k) => STUDIES.some((d) => d.id === k)));
    if (studied.length && (p.education23 ?? 0) >= 60 && rand(0, 100) < 85) {
      const j = pick(studied);
      p.career23 = { job: j.id, studyUntil: p.age + 3, level: 0 };
      return done('beginnt nach der ' + eduName28(l, e) + ' ein Studium.');
    }
    p.edu28 = { ...p.edu28, done: true };
  }
}
// Beruf nach geändertem Lebensweg sofort anzeigen (careersFamily23 lief in diesem Jahr schon)
function jobNow28(l, p) {
  if (p.voc28) return vocYear28(l, p);
  const c = p.career23,
    j = c && (typeof JOBS !== 'undefined' ? JOBS : []).find((x) => x.id === c.job);
  if (!j) return;
  if (p.age < c.studyUntil) {
    p.job = 'Studium / Ausbildung';
    p.income = 0;
  } else {
    p.job = j.levels[c.level];
    p.income = salary(l, j.salary * (1 + c.level * 0.22));
  }
}
function vocYear28(l, p) {
  if (!p.voc28 || !p.alive || p.age < 18) return;
  if (p.age >= 67) {
    p.job = 'Im Ruhestand';
    p.income = Math.round(salary(l, p.voc28.sal) * 0.48);
    return;
  }
  p.job = p.voc28.job;
  p.income = salary(l, p.voc28.sal);
}

const yearAdvanceEdu28 = yearAdvance;
yearAdvance = function (l, ...rest) {
  // Kosten und Bildung zu Beginn des Jahres (Kind ist noch minderjährig)
  for (const p of minorKids28(l)) {
    if (!p.edu28 || p.edu28.done) continue;
    const e = edu28(p.edu28.id),
      c = eduCost28(l, e);
    if (c > 0) {
      if (l.cash < c) {
        addLog(
          l,
          'Du kannst ' + eduName28(l, e) + ' für ' + p.name + ' nicht mehr bezahlen.',
          'Familie',
          'bad',
        );
        p.edu28 = null;
        continue;
      }
      spend(l, c, eduName28(l, e) + ' · ' + p.name);
    }
    p.education23 = Math.min(100, (p.education23 ?? rand(45, 90)) + e.gain + rand(0, 1));
  }
  const r = yearAdvanceEdu28(l, ...rest);
  for (const p of kids28(l)) {
    if (p.age >= 18 && p.edu28 && !p.edu28.done && p.royalRank == null) {
      eduOutcome28(l, p);
      jobNow28(l, p);
    } else vocYear28(l, p);
  }
  return r;
};

// Anzeige
function eduLabel28(l, p) {
  if (p.voc28 && p.age >= 18) return p.voc28.job;
  const e = p.edu28 ? edu28(p.edu28.id) : null;
  return e ? e.icon + ' ' + eduName28(l, e) : '🏫 ' + eduName28(l, EDU28[0]);
}
function eduGroup28() {
  if (!s?.alive || s.age < 18) return '';
  const list = minorKids28(s).filter((p) => p.age >= 3);
  if (!list.length) return '';
  return simpleGroup(
    'Erziehung der Kinder',
    list.map((p) =>
      simpleItem('🎓', p.name + ' (' + p.age + ')', eduLabel28(s, p), "eduModal28('" + p.id + "')"),
    ),
  );
}
const simpleFamilyEdu28 = simpleFamily;
simpleFamily = function (...args) {
  return simpleFamilyEdu28(...args) + eduGroup28();
};
const familyViewEdu28 = familyView;
familyView = function (...args) {
  const html = familyViewEdu28(...args);
  return tab === 'profile' || tab === 'tree' ? html : html + eduGroup28();
};
const contactPageEdu28 = contactPage;
contactPage = function () {
  const html = contactPageEdu28(),
    p = contactById(selectedContact);
  if (!p || p.role !== 'child' || !p.alive || !s.alive) return html;
  if (p.age < 18 && p.age >= 3 && s.age >= 18)
    return (
      html +
      '<div class="card"><h2>🎓 Erziehung</h2><p>' +
      esc(eduLabel28(s, p)) +
      '</p>' +
      btn('Erziehung wählen', "eduModal28('" + p.id + "')", 'secondary') +
      '</div>'
    );
  if (p.voc28 && p.age >= 18)
    return html + '<div class="card"><h2>🎓 Lebensweg</h2><p>' + esc(p.voc28.job) + '</p></div>';
  return html;
};
