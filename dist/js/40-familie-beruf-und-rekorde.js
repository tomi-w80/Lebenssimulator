/* Version 25 · Etappe 5: Familie, Beruf, Auswanderung und Rekorde
   - Weitere Berufe, die wie die historischen nur in ihrer Zeit erscheinen (HISTORIC_JOBS).
   - Bewerbungsgespräche mit drei Fragen (teils epochenabhängig) statt einer; Beförderungsgespräche mit
     Konkurrenz aus dem Kollegium.
   - Interaktiver Stammbaum (Tab „Generationen“): Vorfahren, Großeltern bis Enkel; jede Person öffnet ihr Profil.
   - Familienunternehmen (company.family25): Familie einstellen, Nachfolge bestimmen (erhält alle Anteile),
     Generationen zählen.
   - Staatsbürgerschaften (l.citizen25) und Einbürgerung nach Aufenthaltsjahren, Doppelpass je nach Land und Zeit.
     Ohne Staatsbürgerschaft keine Kandidatur.
   - Persönliche Lebensrekorde (l.records25) und geräteweite Bestwerte (RECORD_KEY25), Geld in heutiger Kaufkraft.
   - Neue Erfolge der Gruppe „Epochen & Welt“. */

// --- Weitere Berufe ---
const NEW_JOBS25 = [
  [
    'photographer25',
    'Fotograf/in',
    '📷',
    32000,
    [],
    ['Assistenz', 'Fotograf/in', 'Studioleitung'],
    1850,
    Infinity,
  ],
  [
    'watchmaker25',
    'Uhrmacher/in',
    '⌚',
    30000,
    [],
    ['Geselle/Gesellin', 'Uhrmacher/in', 'Uhrmachermeister/in'],
    1500,
    Infinity,
  ],
  [
    'printer25',
    'Buchdrucker/in',
    '🖨️',
    28000,
    [],
    ['Setzer/in', 'Buchdrucker/in', 'Druckereimeister/in'],
    1450,
    1990,
  ],
  [
    'midwife25',
    'Hebamme/Entbindungspfleger',
    '👶',
    36000,
    [],
    ['In Ausbildung', 'Hebamme/Entbindungspfleger', 'Leitende Hebamme'],
    1400,
    Infinity,
  ],
  [
    'sailor25',
    'Seemann/Seefrau',
    '⚓',
    24000,
    [],
    ['Matrose/Matrosin', 'Bootsmann/Bootsfrau', 'Kapitän/in'],
    1400,
    Infinity,
  ],
  [
    'radio25',
    'Rundfunksprecher/in',
    '📻',
    38000,
    [],
    ['Volontär/in', 'Sprecher/in', 'Chefsprecher/in'],
    1923,
    Infinity,
  ],
  [
    'gamedev25',
    'Spieleentwickler/in',
    '🎮',
    52000,
    [],
    ['Junior-Entwickler/in', 'Spieleentwickler/in', 'Lead Game Designer/in'],
    1980,
    Infinity,
  ],
  [
    'cyber25',
    'IT-Sicherheitsfachkraft',
    '🔐',
    62000,
    ['cs'],
    ['Analyst/in', 'Sicherheitsexpert/in', 'Sicherheitschef/in'],
    1990,
    Infinity,
  ],
  [
    'climate25',
    'Klimaberater/in',
    '🌍',
    48000,
    [],
    ['Junior-Berater/in', 'Klimaberater/in', 'Leitung Nachhaltigkeit'],
    2005,
    Infinity,
  ],
];
HISTORIC_JOBS.push(...NEW_JOBS25);
const NEW_JOB_IDS25 = new Set(NEW_JOBS25.map((j) => j[0]));
const syncEraCatalogsJobs25 = syncEraCatalogs;
syncEraCatalogs = function (...args) {
  const r = syncEraCatalogsJobs25(...args);
  for (const j of JOBS.all25 || []) if (NEW_JOB_IDS25.has(j.id)) j.sector = 'Weitere Berufe';
  return r;
};

// --- Bewerbungsgespräche ---
// [Frage, [Antwort, Punkte] × 3, ab Jahr, bis Jahr]
const INTERVIEW_Q25 = [
  [
    'Warum möchten Sie gerade bei uns arbeiten?',
    [
      ['Ich kenne Ihre Arbeit und möchte genau das lernen.', 3],
      ['Ich suche eine sichere Stelle.', 1],
      ['Ehrlich gesagt wegen des Lohns.', 0],
    ],
    -Infinity,
    Infinity,
  ],
  [
    'Was ist Ihre größte Schwäche?',
    [
      ['Ich bin manchmal ungeduldig und arbeite daran.', 3],
      ['Ich bin zu perfektionistisch.', 1],
      ['Ich habe keine.', 0],
    ],
    -Infinity,
    Infinity,
  ],
  [
    'Erzählen Sie von einem Fehler, den Sie gemacht haben.',
    [
      ['Ich habe ihn offen zugegeben und behoben.', 3],
      ['Das war nicht meine Schuld.', 0],
      ['Mir fällt gerade keiner ein.', 1],
    ],
    -Infinity,
    Infinity,
  ],
  [
    'Wo sehen Sie sich in fünf Jahren?',
    [
      ['Mit mehr Verantwortung in diesem Betrieb.', 3],
      ['Das lasse ich auf mich zukommen.', 1],
      ['In Ihrem Sessel.', 0],
    ],
    -Infinity,
    Infinity,
  ],
  [
    'Wer kann für Sie bürgen?',
    [
      ['Mein Lehrmeister und der Pfarrer.', 3],
      ['Meine Familie.', 2],
      ['Niemand.', 0],
    ],
    -Infinity,
    1900,
  ],
  [
    'Können Sie lesen, schreiben und rechnen?',
    [
      ['Ja, und ich führe Buch.', 3],
      ['Ein wenig.', 1],
      ['Nein.', 0],
    ],
    -Infinity,
    1880,
  ],
  [
    'Wie gehen Sie mit Druck um?',
    [
      ['Ich plane und setze Prioritäten.', 3],
      ['Ich arbeite einfach länger.', 2],
      ['Druck mag ich gar nicht.', 0],
    ],
    1900,
    Infinity,
  ],
  [
    'Wie halten Sie sich fachlich auf dem Laufenden?',
    [
      ['Mit Kursen und Fachliteratur.', 3],
      ['Durch meine Kolleginnen und Kollegen.', 2],
      ['Gar nicht.', 0],
    ],
    1950,
    Infinity,
  ],
];
let interview25 = null;
function interviewQuestions25(l, n = 3) {
  const y = eraYear(l),
    pool = INTERVIEW_Q25.filter((q) => q[2] <= y && y < q[3]);
  const out = [];
  while (out.length < n && pool.length) out.push(pool.splice(rand(0, pool.length - 1), 1)[0]);
  return out;
}
function interviewBonus25(l) {
  const years = l.workYears || 0;
  return Math.round(Math.min(l.edu, 100) / 25 + l.rep / 30 + Math.min(years, 10) / 4);
}
const jobModalInterview25 = jobModal;
jobModal = function (jid) {
  const j = JOBS.find((x) => x.id === jid);
  if (
    !j ||
    s.royal ||
    s.company ||
    !hasQualification(s, j) ||
    s.study ||
    s.age < 18 ||
    s.retired ||
    s.politics.rank >= 2 ||
    s.politics.paid
  )
    return jobModalInterview25(jid);
  if (s.used['iv25' + jid]) {
    toast('Bei diesem Arbeitgeber hast du dich dieses Jahr schon vorgestellt.');
    return;
  }
  interview25 = { jid, q: interviewQuestions25(s), step: 0, points: 0 };
  interviewStep25();
};
function interviewStep25() {
  const iv = interview25,
    j = iv && JOBS.find((x) => x.id === iv.jid);
  if (!j) return;
  const q = iv.q[iv.step];
  modal(
    'Bewerbungsgespräch: ' + j.name,
    '<p class="small">Frage ' +
      (iv.step + 1) +
      ' von ' +
      iv.q.length +
      ' · Einstieg als ' +
      esc(j.levels[0]) +
      ' · ' +
      fmt(salary(s, j.salary)) +
      ' brutto im Jahr</p><h3>„' +
      esc(q[0]) +
      '“</h3>' +
      q[1]
        .map(
          (a, i) =>
            '<button class="option" onclick="interviewAnswer25(' + i + ')">' + esc(a[0]) + '</button>',
        )
        .join(''),
  );
}
function interviewAnswer25(i) {
  const iv = interview25,
    a = iv?.q[iv.step]?.[1][i];
  if (!a) return;
  iv.points += a[1];
  iv.step++;
  if (iv.step < iv.q.length) return interviewStep25();
  const score = iv.points + interviewBonus25(s) + rand(-2, 2),
    jid = iv.jid;
  interview25 = null;
  s.used['iv25' + jid] = 1;
  s.interviews25 = (s.interviews25 || 0) + 1;
  // Gute Gespräche bringen einen besseren Start (applyJob: Antwort 0 = 62 % Leistung, 1 = 55 %, 2 = Absage).
  applyJob(jid, score >= 10 ? 0 : score >= 6 ? 1 : 2);
}

// --- Beförderungsgespräche ---
const workActionPromotion25 = workAction;
workAction = function (k) {
  const j = s.job && jobInfo(s);
  if (
    k !== 'promote' ||
    !j ||
    s.used.promote ||
    !(
      s.job.performance >= 80 &&
      s.job.years >= Math.max(1, s.job.level * 2) &&
      s.job.level < j.levels.length - 1
    )
  )
    return workActionPromotion25(k);
  const rival = makeName(s.country, pick(['m', 'w'])),
    next = j.levels[s.job.level + 1];
  modal(
    'Beförderungsgespräch',
    '<p>Für die Stelle als <b>' +
      esc(next) +
      '</b> bewirbt sich auch ' +
      esc(rival) +
      ' aus deinem Team. Was sagst du der Leitung?</p>' +
      [
        ['Ich zeige, was ich im letzten Jahr erreicht habe.', 3],
        ['Ich erkläre, wie ich das Team weiterbringen will.', 3],
        ['Ich erwähne die Fehler von ' + rival + '.', -2],
      ]
        .map(
          (a, i) =>
            '<button class="option" onclick="promotionAnswer25(' +
            a[1] +
            ',' +
            JSON.stringify(rival).replace(/"/g, '&quot;') +
            ')">' +
            esc(a[0]) +
            '</button>',
        )
        .join(''),
  );
};
function promotionAnswer25(points, rival) {
  if (!s.job || s.used.promote || ![3, -2].includes(points)) return;
  const own = s.job.performance + points * 4 + Math.min(s.edu, 100) / 10 + rand(-10, 10),
    other = rand(70, 98);
  forceClose();
  if (own >= other) return workActionPromotion25('promote');
  s.used.promote = 1;
  s.job.performance = clamp(s.job.performance - 5);
  addLog(s, 'Die Beförderung geht an ' + rival + '. Nächstes Jahr hast du eine neue Chance.', 'Beruf', 'bad');
  finish('Diesmal nicht befördert.');
}

// --- Interaktiver Stammbaum ---
const TREE_ROWS25 = [
  ['Großeltern', ['gmom', 'gdad']],
  ['Eltern', ['mother', 'father']],
  ['Deine Generation', ['sibling', 'self', 'partner']],
  ['Kinder', ['child']],
  ['Enkelkinder', ['grandchild']],
];
const TREE_LABEL25 = {
  gmom: 'Großmutter',
  gdad: 'Großvater',
  mother: 'Mutter',
  father: 'Vater',
  sibling: 'Geschwister',
  partner: 'Partner/in',
  child: 'Kind',
  grandchild: 'Enkelkind',
};
function treeNode25(p) {
  const me = p === 'self',
    person = me ? s : p,
    dead = !me && !p.alive;
  const label = me ? 'Du' : TREE_LABEL25[p.role] || '';
  const sub = dead ? '† ' + (p.deathAge ?? p.age) + ' J.' : person.age + ' J.';
  const job = me ? s.job && jobInfo(s)?.name : typeof storyJob25 === 'function' ? storyJob25(p) : p.job;
  return (
    '<button type="button" class="tree-node25' +
    (me ? ' me' : '') +
    (dead ? ' dead' : '') +
    '"' +
    (me ? '' : ' onclick="personModal(' + JSON.stringify(p.id).replace(/"/g, '&quot;') + ')"') +
    '><span class="tree-avatar25">' +
    (typeof portraitFor === 'function' ? portraitFor(person) : '👤') +
    '</span><b>' +
    esc(person.name) +
    '</b><small>' +
    esc(label + ' · ' + sub) +
    '</small>' +
    (job && job !== '–' ? '<small class="tree-job25">' + esc(job) + '</small>' : '') +
    '</button>'
  );
}
function familyTree25() {
  const fam = s.family,
    rows = TREE_ROWS25.map(([title, roles]) => {
      const list = roles.flatMap((r) => (r === 'self' ? ['self'] : fam.filter((p) => p.role === r)));
      return [title, list];
    }).filter(([, list]) => list.length);
  const anc = (s.dynasty || []).slice(-6);
  return (
    heading('Stammbaum', 'Generation ' + (s.generation || 1) + ' · tippe auf eine Person für ihr Profil.') +
    tabs(
      [
        ['family', 'Alle'],
        ['friends', 'Freunde'],
        ['tree', 'Generationen'],
      ],
      'family',
    ) +
    '<div class="tree25">' +
    (anc.length
      ? '<section class="tree-row25"><h3>Vorfahren</h3><div class="tree-people25">' +
        anc
          .map(
            (a) =>
              '<div class="tree-node25 dead ancestor"><span class="tree-avatar25">📜</span><b>' +
              esc(a.name) +
              '</b><small>Generation ' +
              a.generation +
              (a.year ? ' · † ' + a.year : '') +
              ' · ' +
              a.age +
              ' J.</small>' +
              (a.company ? '<small class="tree-job25">🏢 ' + esc(a.company) + '</small>' : '') +
              '</div>',
          )
          .join('') +
        '</div></section>'
      : '') +
    rows
      .map(
        ([title, list]) =>
          '<section class="tree-row25"><h3>' +
          esc(title) +
          '</h3><div class="tree-people25">' +
          list.map(treeNode25).join('') +
          '</div></section>',
      )
      .join('') +
    '</div>' +
    (s.company?.family25 ? familyBusinessSummary25() : '') +
    (typeof dynastyCard === 'function' ? dynastyCard() : '')
  );
}
const familyViewTree25 = familyView;
familyView = function (...args) {
  if (tab === 'tree') return familyTree25();
  return familyViewTree25(...args);
};

// --- Familienunternehmen ---
const fb25 = (l) => l.company?.family25 || null;
const familyAdults25 = (l) =>
  l.family.filter(
    (p) => p.alive && p.age >= 18 && ['child', 'sibling', 'partner', 'grandchild'].includes(p.role),
  );
function familyBusinessSummary25() {
  const f = fb25(s),
    heir = s.family.find((p) => p.id === f.heir && p.alive);
  return (
    '<section class="card"><h2>🏢 Familienunternehmen ' +
    esc(s.company.name) +
    '</h2><p class="small">Seit ' +
    f.since +
    ' · ' +
    f.generation +
    '. Generation · ' +
    f.members.length +
    ' Familienmitglied(er) im Betrieb · Nachfolge: ' +
    esc(heir ? heir.name : 'noch offen') +
    '</p></section>'
  );
}
function familyBusinessGroup25() {
  if (!s.company || s.age < 18) return '';
  const f = fb25(s);
  if (!f)
    return simpleGroup(
      'Familienunternehmen',
      simpleItem(
        '👨‍👩‍👧',
        'Zum Familienunternehmen machen',
        'Familie einbinden und Nachfolge planen',
        'familyBusinessStart25()',
      ),
    );
  const heir = s.family.find((p) => p.id === f.heir && p.alive);
  return simpleGroup('Familienunternehmen', [
    simpleItem('🏢', 'In ' + f.generation + '. Generation', 'Seit ' + f.since + ' in Familienhand', ''),
    simpleItem(
      '🧑‍💼',
      'Familie im Betrieb',
      f.members.length + ' Person(en) · Moral und Ansehen steigen',
      'familyStaffModal25()',
    ),
    simpleItem(
      '👑',
      'Nachfolge',
      heir ? heir.name + ' übernimmt alle Anteile' : 'Noch niemand bestimmt',
      'successorModal25()',
    ),
  ]);
}
function familyBusinessStart25() {
  if (!s.company || fb25(s) || s.age < 18) return;
  s.company.family25 = { since: eraYear(s), founder: s.name, generation: 1, members: [], heir: null };
  addLog(s, s.company.name + ' wird zum Familienunternehmen.', 'Unternehmen', 'good');
  finish('Familienunternehmen gegründet.');
}
function familyStaffModal25() {
  const f = fb25(s);
  if (!f) return;
  modal(
    'Familie im Betrieb',
    '<p class="small">Familienmitglieder erhalten ein Gehalt aus der Firmenkasse und stärken Moral und Leistung.</p>' +
      simpleGroup(
        'Erwachsene Familienmitglieder',
        familyAdults25(s).map((p) => {
          const inside = f.members.includes(p.id);
          return simpleItem(
            inside ? '✅' : '➕',
            p.name,
            (TREE_LABEL25[p.role] || '') +
              ' · ' +
              p.age +
              ' J. · ' +
              (inside ? 'arbeitet im Betrieb' : storyJob25(p)),
            'familyStaffToggle25(' + JSON.stringify(p.id).replace(/"/g, '&quot;') + ')',
          );
        }),
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
function familyStaffToggle25(pid) {
  const f = fb25(s),
    p = s.family.find((x) => x.id === pid && x.alive && x.age >= 18);
  if (!f || !p) return;
  if (f.members.includes(pid)) {
    f.members = f.members.filter((x) => x !== pid);
    p.job = '–';
    addLog(s, p.name + ' verlässt das Familienunternehmen.', 'Unternehmen');
  } else {
    f.members.push(pid);
    p.job = 'Familienunternehmen ' + s.company.name;
    if (typeof storyAdd25 === 'function')
      storyAdd25(s, p, '🏢', 'steigt ins Familienunternehmen ' + s.company.name + ' ein', true);
    addLog(s, p.name + ' arbeitet jetzt im Familienunternehmen mit.', 'Unternehmen', 'good');
  }
  forceClose();
  finish();
  familyStaffModal25();
}
function successorModal25() {
  const f = fb25(s);
  if (!f) return;
  const kids = s.family.filter((p) => p.alive && p.role === 'child');
  modal(
    'Nachfolge im Familienunternehmen',
    '<p class="small">Wer die Nachfolge antritt, erbt beim Generationswechsel alle Firmenanteile. Die übrigen Erben werden aus dem restlichen Vermögen bedacht.</p>' +
      simpleGroup(
        'Deine Kinder',
        kids.length
          ? kids.map((p) =>
              simpleItem(
                f.heir === p.id ? '👑' : '👤',
                p.name,
                p.age + ' Jahre' + (f.members.includes(p.id) ? ' · arbeitet im Betrieb' : ''),
                'setSuccessor25(' + JSON.stringify(p.id).replace(/"/g, '&quot;') + ')',
                false,
                f.heir === p.id ? 'Gewählt' : '',
              ),
            )
          : ['<p class="small">Noch keine Kinder.</p>'],
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
function setSuccessor25(pid) {
  const f = fb25(s),
    p = s.family.find((x) => x.id === pid && x.alive && x.role === 'child');
  if (!f || !p) return;
  f.heir = pid;
  addLog(s, p.name + ' soll das Familienunternehmen einmal übernehmen.', 'Unternehmen', 'good');
  forceClose();
  finish('Nachfolge bestimmt.');
}
const nextCompanyShareFamily25 = nextCompanyShare;
nextCompanyShare = function (old, pid, amount) {
  if (old.company?.family25?.heir === pid) return old.company.share;
  return nextCompanyShareFamily25(old, pid, amount);
};
function familyBusinessYear25(l) {
  const f = fb25(l);
  if (!f) return;
  const b = l.company;
  f.members = f.members.filter((id) => {
    const p = l.family.find((x) => x.id === id);
    if (!p?.alive || p.career25?.retired) return false;
    p.job = 'Familienunternehmen ' + b.name;
    return true;
  });
  if (!f.members.length) return;
  const pay = salary(l, 30000) * f.members.length;
  b.cash -= pay;
  b.morale = clamp(b.morale + Math.min(6, f.members.length * 2));
  b.performance = clamp(b.performance + f.members.length);
}
const simpleCompanyFamily25 = simpleCompany;
simpleCompany = function (...args) {
  return simpleCompanyFamily25(...args) + familyBusinessGroup25();
};

// --- Staatsbürgerschaft und Einbürgerung ---
// Jahre Aufenthalt bis zur Einbürgerung (vereinfacht): [ab Jahr, Jahre]
const NATURAL_YEARS25 = {
  DE: [
    [-Infinity, 10],
    [2000, 8],
    [2024, 5],
  ],
  AT: [[-Infinity, 10]],
  CH: [
    [-Infinity, 12],
    [2018, 10],
  ],
  US: [[-Infinity, 5]],
  CA: [[-Infinity, 3]],
  AU: [[-Infinity, 4]],
  NZ: [[-Infinity, 5]],
  GB: [[-Infinity, 5]],
  FR: [[-Infinity, 5]],
  JP: [[-Infinity, 5]],
};
// Geburtsortprinzip: Kinder werden Staatsbürger des Geburtslands.
const JUS_SOLI25 = {
  US: -Infinity,
  CA: -Infinity,
  AU: [1949, 1986],
  NZ: [-Infinity, 2006],
  GB: [-Infinity, 1983],
  DE: [2000, Infinity],
};
const naturalYears25 = (k, y) => byYear(NATURAL_YEARS25[k] || [[-Infinity, 8]], y)?.[1] ?? 8;
function dualAllowed25(k, y) {
  if (k === 'DE') return y >= 2024;
  if (k === 'AT' || k === 'JP') return false;
  return y >= 1967;
}
function jusSoli25(k, y) {
  const r = JUS_SOLI25[k];
  if (r == null) return false;
  if (!Array.isArray(r)) return y >= r;
  return y >= r[0] && y < r[1];
}
function citizen25(l) {
  l.citizen25 ??= { list: [l.country], residence: { k: l.country, since: eraYear(l) }, history: [] };
  return l.citizen25;
}
const isCitizen25 = (l) => citizen25(l).list.includes(l.country);
const residentYears25 = (l) => Math.max(0, eraYear(l) - (citizen25(l).residence?.since ?? eraYear(l)));
const countryLabel25 = (k, y) =>
  typeof stateName25 === 'function' ? stateName25(k, y) : COUNTRIES[k]?.name || k;
const moveCountryCitizen25 = moveCountry;
moveCountry = function (...args) {
  const before = s.country;
  moveCountryCitizen25(...args);
  if (s.country === before) return;
  const c = citizen25(s);
  c.residence = { k: s.country, since: eraYear(s) };
  c.countries = [...new Set([...(c.countries || [before]), s.country])];
  if (!c.list.includes(s.country))
    addLog(
      s,
      'Du lebst jetzt als Ausländer/in in ' +
        countryLabel25(s.country, eraYear(s)) +
        '. Einbürgerung frühestens nach ' +
        naturalYears25(s.country, eraYear(s)) +
        ' Jahren.',
      'Leben',
    );
};
function citizenshipModal25() {
  const c = citizen25(s),
    y = eraYear(s),
    need = naturalYears25(s.country, y),
    have = residentYears25(s),
    can = !isCitizen25(s) && have >= need && s.age >= 18,
    fee = price(s, 1200);
  modal(
    'Staatsbürgerschaft',
    simpleMetrics([
      ['Pässe', c.list.map((k) => (COUNTRIES[k]?.flag || '') + ' ' + countryLabel25(k, y)).join(', ')],
      ['Wohnort', countryLabel25(s.country, y)],
      ['Aufenthalt', have + ' Jahre'],
      ['Doppelpass', dualAllowed25(s.country, y) ? 'erlaubt' : 'nicht erlaubt'],
    ]) +
      (isCitizen25(s)
        ? '<p>Du besitzt die Staatsbürgerschaft deines Wohnlands und darfst wählen und kandidieren.</p>'
        : '<p>Ohne Staatsbürgerschaft darfst du hier nicht kandidieren. Einbürgerung nach ' +
          need +
          ' Jahren Aufenthalt (vereinfachte Spielregel).' +
          (dualAllowed25(s.country, y) ? '' : ' Deine bisherige Staatsbürgerschaft gibst du dabei ab.') +
          '</p>' +
          btn(
            'Einbürgerung beantragen · ' + fmt(fee),
            'naturalizeModal25()',
            'primary',
            !can || s.cash < fee,
          )) +
      (c.history.length
        ? simpleGroup(
            'Verlauf',
            c.history.slice(-6).map((h) => simpleItem('🛂', h.text, String(h.year), '')),
          )
        : '') +
      btn('Schließen', 'closeModal()'),
  );
}
function naturalizeModal25() {
  const y = eraYear(s),
    w = eraWorld(s),
    wrong = [
      'Absolute Monarchie',
      'Parlamentarische Demokratie',
      'Präsidialrepublik',
      'Kaiserreich',
      'Direkte Demokratie',
    ].filter((x) => x !== w.government);
  const options = [w.government, ...wrong.slice(0, 2)].sort(() => Math.random() - 0.5);
  modal(
    'Einbürgerungsgespräch',
    '<p>Die Behörde stellt eine Frage zum Land:</p><h3>„Welche Staatsform hat ' +
      esc(w.state) +
      ' im Jahr ' +
      y +
      '?“</h3>' +
      options
        .map(
          (o) =>
            '<button class="option" onclick="naturalize25(' +
            JSON.stringify(o === w.government).replace(/"/g, '&quot;') +
            ')">' +
            esc(o) +
            '</button>',
        )
        .join(''),
  );
}
function naturalize25(correct) {
  const c = citizen25(s),
    y = eraYear(s),
    fee = price(s, 1200);
  if (isCitizen25(s) || residentYears25(s) < naturalYears25(s.country, y) || s.age < 18 || s.cash < fee)
    return;
  spend(s, fee, 'Einbürgerung');
  forceClose();
  if (!correct) {
    addLog(s, 'Dein Einbürgerungsantrag wurde abgelehnt. Bereite dich besser vor.', 'Leben', 'bad');
    finish('Antrag abgelehnt.');
    return;
  }
  const name = countryLabel25(s.country, y);
  if (!dualAllowed25(s.country, y)) c.list = [];
  c.list.push(s.country);
  c.history.push({ year: y, text: 'Eingebürgert in ' + name });
  s.naturalized25 = (s.naturalized25 || 0) + 1;
  addLog(s, 'Du bist jetzt Staatsbürger/in von ' + name + '.', 'Leben', 'good');
  finish('Eingebürgert!');
}
const campaignEligibleCitizen25 = campaignEligible;
campaignEligible = function (l, ...rest) {
  const r = campaignEligibleCitizen25(l, ...rest);
  if (r) return r;
  return l?.citizen25 && !isCitizen25(l) ? 'Nur mit Staatsbürgerschaft des Landes' : '';
};
if (typeof officeEligible19 === 'function') {
  const officeEligibleCitizen25 = officeEligible19;
  officeEligible19 = function (...args) {
    return officeEligibleCitizen25(...args) && (!s?.citizen25 || isCitizen25(s));
  };
}

// --- Lebensrekorde ---
const RECORD_KEY25 = 'lebensmanager-rekorde-v25';
// [Schlüssel, Symbol, Titel, Wert aus dem Spielstand, Anzeige]
const today25 = (l, v) => Math.round(v / (eraRate(l) || 1));
const RECORDS25 = [
  ['wealth', '💰', 'Höchstes Vermögen', (l) => today25(l, netWorth(l)), (v) => fmtToday25(v)],
  [
    'income',
    '💼',
    'Höchstes Jahresgehalt',
    (l) => (l.job ? today25(l, l.job.salary) : 0),
    (v) => fmtToday25(v),
  ],
  ['age', '🎂', 'Höchstes Alter', (l) => l.age, (v) => v + ' Jahre'],
  ['kids', '👶', 'Meiste Kinder', (l) => l.family.filter((p) => p.role === 'child').length, (v) => v],
  ['grand', '🧸', 'Meiste Enkel', (l) => l.family.filter((p) => p.role === 'grandchild').length, (v) => v],
  ['countries', '🧳', 'Meiste Länder', (l) => citizen25(l).countries?.length || 1, (v) => v],
  ['generation', '🌳', 'Längste Dynastie', (l) => l.generation || 1, (v) => v + '. Generation'],
  ['happy', '😊', 'Höchste Zufriedenheit', (l) => l.happy, (v) => v + ' %'],
];
function fmtToday25(v) {
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(v) + ' (heutige Kaufkraft)';
}
function readRecords25() {
  try {
    const d = JSON.parse(localStorage.getItem(RECORD_KEY25));
    if (d && typeof d === 'object' && !Array.isArray(d)) return d;
  } catch (e) {}
  return {};
}
function recordsYear25(l, quiet = false) {
  if (!l?.alive || !Array.isArray(l.family)) return [];
  l.records25 ??= {};
  const life = (l.lifeKey25 ??= id()),
    all = readRecords25(),
    broken = [];
  for (const [key, icon, title, get] of RECORDS25) {
    let v = 0;
    try {
      v = Number(get(l)) || 0;
    } catch (e) {}
    const mine = l.records25[key];
    if (!mine || v > mine.v) l.records25[key] = { v, age: l.age, year: eraYear(l) };
    const best = all[key];
    if (v > 0 && (!best || v > best.v)) {
      if (best && best.life !== life) broken.push([icon, title]);
      all[key] = { v, name: l.name, age: l.age, year: eraYear(l), life };
    }
  }
  try {
    localStorage.setItem(RECORD_KEY25, JSON.stringify(all));
  } catch (e) {}
  if (broken.length && !quiet)
    addLog(
      l,
      '🏅 Neuer Bestwert auf diesem Gerät: ' + broken.map((b) => b[1]).join(', ') + '.',
      'Leben',
      'good',
    );
  return broken;
}
function recordsModal25() {
  if (!s) return;
  recordsYear25(s, true);
  const all = readRecords25(),
    mine = s.records25 || {};
  modal(
    'Lebensrekorde',
    '<p class="small">Geld wird in heutige Kaufkraft umgerechnet, damit Leben aus verschiedenen Epochen vergleichbar sind.</p>' +
      '<div class="records25">' +
      RECORDS25.map(([key, icon, title, , show]) => {
        const m = mine[key],
          b = all[key];
        return (
          '<div class="record25"><span aria-hidden="true">' +
          icon +
          '</span><div><b>' +
          esc(title) +
          '</b><small>Dieses Leben: ' +
          esc(m ? show(m.v) + ' (mit ' + m.age + ')' : '–') +
          '</small><small>Bestwert: ' +
          esc(b ? show(b.v) + ' · ' + b.name + ', ' + b.year : '–') +
          '</small></div></div>'
        );
      }).join('') +
      '</div>' +
      btn('Schließen', 'closeModal()', 'primary'),
  );
}
const achievementsModalRecords25 = achievementsModal;
achievementsModal = function (...args) {
  achievementsModalRecords25(...args);
  document
    .querySelector('.modal')
    ?.insertAdjacentHTML?.('beforeend', btn('🏅 Lebensrekorde', 'recordsModal25()', 'secondary'));
};

// --- Neue Erfolge: Epochen & Welt ---
ACHIEVEMENT_GROUPS.push('Epochen & Welt');
const NEW_ACHIEVEMENTS25 = [
  ['early25', '🕯️', 'Zeitreise', 'Beginne ein Leben vor 1800.', (l) => birthYear(l) - l.age < 1800],
  [
    'steam25',
    '🚂',
    'Unter Dampf',
    'Erlebe die Eisenbahn als Erwachsene/r (ab 1835).',
    (l) => birthYear(l) >= 1835 && birthYear(l) - l.age + 18 <= 1835,
  ],
  [
    'eras25',
    '⏳',
    'Durch die Zeiten',
    'Führe deine Familie durch drei Epochen.',
    (l) => {
      const years = [...(l.dynasty || []).map((d) => d.year).filter(Boolean), birthYear(l)];
      return (
        new Set(
          years.map(
            (y) =>
              byYear(
                ERA_PERIODS.map((p) => [p.from, p.name]),
                y,
              )?.[1],
          ),
        ).size >= 3
      );
    },
  ],
  [
    'citizen25',
    '🛂',
    'Neue Heimat',
    'Lass dich in einem anderen Land einbürgern.',
    (l) => (l.naturalized25 || 0) >= 1,
  ],
  [
    'travel25',
    '🧳',
    'Weltenbummler',
    'Lebe in drei verschiedenen Ländern.',
    (l) => (l.citizen25?.countries?.length || 1) >= 3,
  ],
  [
    'coalition25',
    '🤝',
    'Koalitionsvertrag',
    'Unterzeichne einen Koalitionsvertrag.',
    (l) => !!l.gov?.contract25,
  ],
  [
    'guest25',
    '🌍',
    'Staatsgast',
    'Unternimm drei Staatsbesuche.',
    (l) => (l.visits25?.log || []).filter((x) => x.out).length >= 3,
  ],
  [
    'regency25',
    '🧒',
    'Kindkönig',
    'Regiere nach einer Regentschaft selbst.',
    (l) => (l.royal?.regencies25 || []).length >= 1 && l.age >= 18,
  ],
  [
    'familyfirm25',
    '🏢',
    'Tradition',
    'Führe ein Familienunternehmen in der 2. Generation.',
    (l) => (l.company?.family25?.generation || 0) >= 2,
  ],
  [
    'interview25',
    '🤵',
    'Bewerbungsprofi',
    'Führe fünf Bewerbungsgespräche.',
    (l) => (l.interviews25 || 0) >= 5,
  ],
];
for (const [id, icon, title, desc, test] of NEW_ACHIEVEMENTS25) {
  const a = { id, group: 'Epochen & Welt', icon, title, desc, test };
  ACHIEVEMENTS.push(a);
  ACHIEVEMENT_BY_ID[id] = a;
}

// --- Generationswechsel, Jahreswechsel, Seiten ---
const continueChildFamily25 = continueChild;
continueChild = function (pid) {
  const old = s,
    oldCit = old?.citizen25 ? JSON.parse(JSON.stringify(old.citizen25)) : null,
    firm = old?.company?.family25 ? { ...old.company.family25 } : null,
    heirTakes = firm?.heir === pid;
  const r = continueChildFamily25(pid);
  if (s === old || !s) return r;
  const y = eraYear(s);
  if (oldCit) {
    const list = [...oldCit.list];
    if (jusSoli25(s.country, y - s.age) && !list.includes(s.country)) list.push(s.country);
    s.citizen25 = {
      list: list.length ? list : [s.country],
      residence: { k: s.country, since: y - s.age },
      history: [],
      countries: [s.country],
    };
  }
  if (s.company && firm) {
    s.company.family25 = { ...firm, generation: (firm.generation || 1) + 1, members: [], heir: null };
    addLog(
      s,
      (heirTakes ? 'Wie geplant übernimmst du ' : 'Du übernimmst Anteile an ') +
        s.company.name +
        ' – das Familienunternehmen geht in die ' +
        s.company.family25.generation +
        '. Generation.',
      'Unternehmen',
      'good',
    );
  }
  return r;
};
const yearAdvanceFamily25 = yearAdvance;
yearAdvance = function (l, opts) {
  const age = l.age;
  const res = yearAdvanceFamily25(l, opts);
  if (l.age !== age && l.alive) {
    familyBusinessYear25(l);
    if (l === s) recordsYear25(l);
  }
  return res;
};
const ensureLifeFamily25 = ensureLife;
ensureLife = function (l) {
  ensureLifeFamily25(l);
  if (l && !l.citizen25) citizen25(l);
};
// Einstieg: Staatsbürgerschaft in der Familien- und Lebensübersicht, Rekorde am Lebensende.
const simpleFamilyCitizen25 = simpleFamily;
simpleFamily = function (...args) {
  const c = s ? citizen25(s) : null;
  return (
    simpleFamilyCitizen25(...args) +
    (c
      ? simpleGroup('Herkunft', [
          simpleItem(
            '🛂',
            'Staatsbürgerschaft',
            c.list.map((k) => COUNTRIES[k]?.flag || k).join(' ') +
              (isCitizen25(s) ? '' : ' · Ausländer/in im Wohnland'),
            'citizenshipModal25()',
          ),
          simpleItem('🏅', 'Lebensrekorde', 'Deine Bestwerte über alle Leben', 'recordsModal25()'),
        ])
      : '')
  );
};
const deathViewRecords25 = deathView;
deathView = function (...args) {
  const html = deathViewRecords25(...args);
  return s
    ? html + '<div class="button-row">' + btn('🏅 Lebensrekorde', 'recordsModal25()', 'secondary') + '</div>'
    : html;
};
