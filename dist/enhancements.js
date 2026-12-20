/* Extended character, school and everyday choices. Existing version-three saves are migrated in place. */
const APPEARANCE = {
  skin: [
    ['#f5d2b6', 'Hell'],
    ['#e3b18a', 'Warm'],
    ['#bd815c', 'Mittel'],
    ['#8d563b', 'Dunkel'],
    ['#573725', 'Tief'],
  ],
  hair: [
    ['#583725', 'Braun'],
    ['#261f22', 'Schwarz'],
    ['#d5a649', 'Blond'],
    ['#a04c2d', 'Rot'],
    ['#a6a6a6', 'Grau'],
    ['#e0d9ce', 'Weiß'],
  ],
  eyes: [
    ['#55392b', 'Braun'],
    ['#548ca3', 'Blau'],
    ['#648d52', 'Grün'],
    ['#8b8b8b', 'Grau'],
  ],
  styles: [
    ['short', 'Kurz'],
    ['swept', 'Seitenscheitel'],
    ['curl', 'Lockig'],
    ['long', 'Lang'],
    ['buzz', 'Sehr kurz'],
    ['bald', 'Glatze'],
  ],
  clothes: [
    ['#2b765d', 'Grün'],
    ['#3877ab', 'Blau'],
    ['#bb5d52', 'Rot'],
    ['#373f4d', 'Dunkel'],
    ['#b28b42', 'Gelb'],
    ['#9b69a9', 'Violett'],
  ],
};
const defaultAppearance = (gender = 'm') => ({
  skin: '#e3b18a',
  hair: '#583725',
  eyes: '#55392b',
  styles: gender === 'w' ? 'long' : 'swept',
  clothes: '#2b765d',
});
let setupAppearance = null,
  appearanceDraft = null;
function validAppearance(a, gender = 'm') {
  const def = defaultAppearance(gender);
  for (const k in APPEARANCE) {
    if (!APPEARANCE[k].some((x) => x[0] === a?.[k])) continue;
    def[k] = a[k];
  }
  return def;
}
function portrait(a, age = 18) {
  a = validAppearance(a);
  let style = age < 2 ? 'buzz' : a.styles;
  return (
    '<span class="portrait ' +
    style +
    (age < 6 ? ' little' : '') +
    '" style="--skin:' +
    a.skin +
    ';--hair:' +
    a.hair +
    ';--eye:' +
    a.eyes +
    ';--shirt:' +
    a.clothes +
    '"><span class="portrait-backhair"></span><span class="portrait-body"></span><span class="portrait-neck"></span><span class="portrait-ear l"></span><span class="portrait-ear r"></span><span class="portrait-head"><i class="portrait-eye l"></i><i class="portrait-eye r"></i><i class="portrait-nose"></i><i class="portrait-mouth"></i></span><span class="portrait-hair"></span></span>'
  );
}
const baseSetup = setup;
setup = function () {
  baseSetup();
  const panel = document.querySelector('.setup-form .form-grid');
  if (!setupAppearance) setupAppearance = defaultAppearance(setupGender);
  if (panel?.insertAdjacentHTML)
    panel.insertAdjacentHTML(
      'beforebegin',
      '<button type="button" class="appearance-launch" onclick="appearanceModal(true)"><span class="mini-portrait">' +
        portrait(setupAppearance, 18) +
        '</span><span><b>Dein Aussehen gestalten</b><small>Haare, Augen, Haut und Kleidung</small></span><span class="pill green">Bearbeiten</span></button>',
    );
};
const baseGender = selectGender;
selectGender = function (k, b) {
  baseGender(k, b);
  if (!setupAppearance) setupAppearance = defaultAppearance(k);
};
const baseNewLife = newLife;
newLife = function (cfg) {
  const life = baseNewLife(cfg);
  life.appearance = validAppearance(setupAppearance, cfg.gender);
  ensureLife(life);
  return life;
};
function appearanceModal(isSetup = false) {
  appearanceDraft = {
    ...validAppearance(isSetup ? setupAppearance : s?.appearance, isSetup ? setupGender : s?.gender),
  };
  const labels = {
    skin: 'Hautfarbe',
    hair: 'Haarfarbe',
    styles: 'Frisur',
    eyes: 'Augenfarbe',
    clothes: 'Kleidung',
  };
  modal(
    'Aussehen gestalten',
    '<div class="appearance-preview"><span id="appearancePreview">' +
      portrait(appearanceDraft, isSetup ? 18 : s.age) +
      '</span><div><h3>Dein Avatar</h3><p>Wähle die Merkmale, die dir gefallen.</p></div></div><div class="appearance-fields">' +
      Object.entries(APPEARANCE)
        .map(
          ([k, arr]) =>
            '<div class="appearance-field"><label>' +
            labels[k] +
            '</label><div class="swatches">' +
            arr
              .map(
                ([v, n]) =>
                  '<button type="button" title="' +
                  n +
                  '" aria-label="' +
                  labels[k] +
                  ': ' +
                  n +
                  '" class="swatch ' +
                  (k === 'styles' ? 'swatch-text' : '') +
                  (appearanceDraft[k] === v ? ' selected' : '') +
                  '" data-key="' +
                  k +
                  '" data-val="' +
                  v +
                  '" onclick="chooseAppearance(\'' +
                  k +
                  "','" +
                  v +
                  "'," +
                  isSetup +
                  ')">' +
                  (k === 'styles' ? n : '<i style="background:' + v + '"></i>') +
                  '</button>',
              )
              .join('') +
            '</div></div>',
        )
        .join('') +
      '</div>' +
      (isSetup
        ? ''
        : '<div class="field"><label>Auftritt (Spielwert)</label><input id="lookScore" type="range" min="0" max="100" step="1" value="' +
          s.looks +
          '" oninput="document.getElementById(\'lookValue\').textContent=this.value+\'%\'"><span class="small" id="lookValue">' +
          s.looks +
          '%</span></div>') +
      '<div class="button-row">' +
      btn('Übernehmen', 'applyAppearance(' + isSetup + ')', 'primary') +
      '</div>',
  );
}
function chooseAppearance(k, v, isSetup) {
  if (!APPEARANCE[k]?.some((x) => x[0] === v)) return;
  appearanceDraft[k] = v;
  $('#appearancePreview').innerHTML = portrait(appearanceDraft, isSetup ? 18 : s.age);
  document
    .querySelectorAll('.swatch[data-key="' + k + '"]')
    .forEach((el) => el.classList.toggle('selected', el.dataset.val === v));
}
function applyAppearance(isSetup) {
  if (isSetup) {
    setupAppearance = { ...appearanceDraft };
    const el = document.querySelector('.appearance-launch .mini-portrait');
    if (el) el.innerHTML = portrait(setupAppearance, 18);
    forceClose();
    toast('Avatar gespeichert.');
  } else {
    s.appearance = { ...appearanceDraft };
    s.looks = clamp(Number($('#lookScore').value) || 0);
    forceClose();
    finish('Aussehen angepasst.');
  }
}
const SCHOOL_SUBJECTS = [
  {
    id: 'de',
    name: 'Deutsch',
    icon: '📖',
    min: 6,
    q: ['Welche Wortart bezeichnet eine Tätigkeit?', ['Verb', 'Artikel', 'Adjektiv'], 0],
  },
  { id: 'ma', name: 'Mathematik', icon: '➗', min: 6, q: ['Was ergibt 7 × 8?', ['54', '56', '64'], 1] },
  {
    id: 'en',
    name: 'Englisch',
    icon: '🇬🇧',
    min: 10,
    q: ['Welche Form ist die richtige Vergangenheit von „go“?', ['goed', 'gone', 'went'], 2],
  },
  {
    id: 'geo',
    name: 'Geografie',
    icon: '🌍',
    min: 10,
    q: ['Welcher Kontinent ist flächenmäßig der größte?', ['Asien', 'Afrika', 'Europa'], 0],
  },
  {
    id: 'hist',
    name: 'Geschichte',
    icon: '🏛️',
    min: 10,
    q: [
      'Was untersuchen Historiker unter anderem?',
      ['Nur zukünftige Ereignisse', 'Historische Quellen', 'Nur mathematische Formeln'],
      1,
    ],
  },
  {
    id: 'bio',
    name: 'Biologie',
    icon: '🌱',
    min: 10,
    q: [
      'Was benötigen Pflanzen für die Fotosynthese?',
      ['Licht', 'Nur Salz', 'Keinen Sauerstoff und kein Wasser'],
      0,
    ],
  },
  {
    id: 'chem',
    name: 'Chemie',
    icon: '🧪',
    min: 13,
    q: ['Wie lautet die Formel für Wasser?', ['CO₂', 'H₂O', 'O₂'], 1],
  },
  {
    id: 'phy',
    name: 'Physik',
    icon: '🔬',
    min: 12,
    q: ['In welcher Einheit wird die Kraft angegeben?', ['Watt', 'Liter', 'Newton'], 2],
  },
  {
    id: 'fr',
    name: 'Französisch',
    icon: '🇫🇷',
    min: 12,
    q: ['Was bedeutet „Bonjour“ auf Deutsch?', ['Guten Tag', 'Auf Wiedersehen', 'Danke'], 0],
  },
  {
    id: 'music',
    name: 'Musik',
    icon: '🎵',
    min: 6,
    q: ['Wie viele Viertelnoten ergeben eine ganze Note?', ['Zwei', 'Vier', 'Acht'], 1],
  },
  {
    id: 'art',
    name: 'Kunst',
    icon: '🎨',
    min: 6,
    q: [
      'Welche Mischung ergibt beim Mischen von Malfarbe meistens Grün?',
      ['Rot und Gelb', 'Rot und Blau', 'Blau und Gelb'],
      2,
    ],
  },
  {
    id: 'sp',
    name: 'Sport',
    icon: '⚽',
    min: 6,
    q: [
      'Was ist vor sportlicher Anstrengung besonders sinnvoll?',
      ['Aufwärmen', 'Direkt Höchstleistung', 'Nichts trinken'],
      0,
    ],
  },
  {
    id: 'eth',
    name: 'Ethik',
    icon: '💬',
    min: 10,
    q: [
      'Was bedeutet respektvoller Umgang?',
      ['Andere ausreden lassen', 'Andere beleidigen', 'Alle Meinungen verbieten'],
      0,
    ],
  },
  {
    id: 'it',
    name: 'Informatik',
    icon: '💻',
    min: 12,
    q: ['Wofür steht eine Datei-Endung wie .jpg?', ['Dateiformat', 'Bildschirmgröße', 'Passwort'], 0],
  },
  {
    id: 'soc',
    name: 'Sachunterricht',
    icon: '📗',
    min: 6,
    max: 9,
    q: ['Welches Tier ist ein Säugetier?', ['Frosch', 'Amsel', 'Katze'], 2],
  },
  {
    id: 'pol',
    name: 'Sozialkunde',
    icon: '⚖️',
    min: 14,
    q: [
      'Was ist ein Merkmal demokratischer Wahlen?',
      ['Geheime Stimmabgabe', 'Eine einzige erlaubte Stimme für einen Kandidaten', 'Keine Wahlmöglichkeit'],
      0,
    ],
  },
];
const CLUBS = [
  {
    id: 'choir',
    name: 'Schulchor',
    icon: '🎶',
    skill: 'singing',
    desc: 'Gesang, Proben und Schulkonzerte',
    question: 'Bei einer Probe sollst du ein neues Lied vorsingen. Wie gehst du es an?',
    answers: [
      ['Ich übe das Lied, höre auf die anderen und singe konzentriert.', 38],
      ['Ich versuche es spontan und nehme Rückmeldungen an.', 22],
      ['Ich möchte nicht proben, sondern nur bei Konzerten auftreten.', -2],
    ],
  },
  {
    id: 'theater',
    name: 'Theater-AG',
    icon: '🎭',
    skill: 'acting',
    desc: 'Rollen, Bühnenarbeit und Aufführungen',
    question: 'Beim Vorsprechen sollst du eine kurze Szene spielen.',
    answers: [
      ['Ich lerne den Text, probiere Ausdruck und Stimme aus.', 38],
      ['Ich improvisiere eine Szene mit eigenen Ideen.', 24],
      ['Ich lehne die Probe ab.', -3],
    ],
  },
  {
    id: 'band',
    name: 'Schulband',
    icon: '🎸',
    skill: 'singing',
    desc: 'Instrumente, Musik und gemeinsame Auftritte',
    question: 'Wie bereitest du dich auf die Bandprobe vor?',
    answers: [
      ['Rhythmus, Einsätze und Stück sorgfältig üben.', 38],
      ['Ich übe den Refrain und lerne den Rest zusammen.', 24],
      ['Ich komme ohne Vorbereitung.', 0],
    ],
  },
  {
    id: 'sports',
    name: 'Sport-AG',
    icon: '🏐',
    skill: 'sport',
    desc: 'Training, Teamwork und Wettkämpfe',
    question: 'Was machst du beim Probetraining?',
    answers: [
      ['Aufwärmen, fair spielen und konzentriert trainieren.', 38],
      ['Ich versuche mein Bestes und bitte um Tipps.', 25],
      ['Ich achte nur darauf, selbst zu gewinnen.', 1],
    ],
  },
  {
    id: 'debate',
    name: 'Debattierclub',
    icon: '🗣️',
    skill: 'social',
    desc: 'Argumentieren und freies Sprechen',
    question: 'Jemand widerspricht deiner Meinung.',
    answers: [
      ['Ich lasse die Person ausreden und antworte mit Argumenten.', 38],
      ['Ich erkläre meine Meinung noch einmal freundlich.', 25],
      ['Ich unterbreche die Person.', -5],
    ],
  },
  {
    id: 'paper',
    name: 'Schülerzeitung',
    icon: '📰',
    skill: 'social',
    desc: 'Artikel, Interviews und Schulnachrichten',
    question: 'Du möchtest einen Artikel veröffentlichen.',
    answers: [
      ['Ich recherchiere, prüfe Aussagen und interviewe Beteiligte.', 38],
      ['Ich schreibe einen Entwurf und bitte um Feedback.', 24],
      ['Ich veröffentliche unüberprüfte Gerüchte.', -6],
    ],
  },
  {
    id: 'coding',
    name: 'Computer-AG',
    icon: '💻',
    skill: 'social',
    desc: 'Programmieren und Technikprojekte',
    question: 'Dein Programm enthält einen Fehler. Was machst du?',
    answers: [
      ['Ich prüfe die Fehlermeldung und teste schrittweise.', 38],
      ['Ich frage jemanden nach einem Tipp.', 23],
      ['Ich gebe auf und lösche alles.', 0],
    ],
  },
  {
    id: 'art',
    name: 'Kunst-AG',
    icon: '🎨',
    skill: 'acting',
    desc: 'Kreative Projekte und Ausstellungen',
    question: 'Ein gemeinsames Werk soll ausgestellt werden.',
    answers: [
      ['Ich gestalte sorgfältig und bespreche Entwürfe mit der Gruppe.', 38],
      ['Ich zeichne frei und lasse mich inspirieren.', 25],
      ['Ich helfe bei der Umsetzung nicht mit.', 0],
    ],
  },
];
const teacherSurnames = [
  'Wagner',
  'Richter',
  'Weber',
  'Schulze',
  'Fischer',
  'Neumann',
  'Hoffmann',
  'Meyer',
  'Schneider',
  'Becker',
  'Krause',
  'Bauer',
  'Krüger',
  'Peters',
  'Schmidt',
];
function subjectList(life = s, age = life.age) {
  return SCHOOL_SUBJECTS.filter((x) => age >= x.min && (!x.max || age <= x.max));
}
function schoolGrade(v) {
  return v >= 92 ? 1 : v >= 78 ? 2 : v >= 62 ? 3 : v >= 45 ? 4 : v >= 25 ? 5 : 6;
}
function gradeColor(v) {
  return v >= 78 ? 'strong' : v >= 62 ? 'medium' : v >= 45 ? 'warning' : 'weak';
}
function classLevel(life = s) {
  return clamp(life.age - 5, 1, 12);
}
function meanScore(life = s) {
  const list = subjectList(life, Math.min(17, life.age));
  return list.length
    ? Math.round(list.reduce((a, x) => a + (life.school.scores[x.id] ?? life.edu), 0) / list.length)
    : life.edu;
}
function schoolAverage(life = s) {
  const list = subjectList(life, Math.min(17, life.age));
  return (
    list.length
      ? list.reduce((a, x) => a + schoolGrade(life.school.scores[x.id] ?? life.edu), 0) / list.length
      : 0
  )
    .toFixed(2)
    .replace('.', ',');
}
function createClassmates(life) {
  const names = nameSet(life.country);
  return Array.from({ length: 11 }, (_, i) => {
    const gender = i % 2 ? 'w' : 'm';
    return {
      id: id(),
      name:
        names[gender === 'w' ? 0 : 1][i % names[gender === 'w' ? 0 : 1].length] +
        ' ' +
        names[2][(i * 3 + rand(0, 2)) % names[2].length],
      gender,
      relation: rand(34, 66),
      friend: false,
      quality: rand(40, 85),
      age: life.age,
    };
  });
}
function ensureLife(life) {
  if (!life) return;
  life.appearance = validAppearance(life.appearance, life.gender);
  const sch = life.school || (life.school = { type: 'Grundschule', finished: false });
  if (!sch.scores) {
    sch.scores = {};
    SCHOOL_SUBJECTS.forEach(
      (f, i) =>
        (sch.scores[f.id] = clamp(
          life.edu + rand(-14, 14) + (f.id === 'music' ? Math.round(life.skills.singing / 5) : 0),
          18,
          97,
        )),
    );
  }
  if (!sch.teachers)
    sch.teachers = SCHOOL_SUBJECTS.map((f, i) => {
      const g = i % 3 === 0 ? 'm' : 'w';
      return {
        id: f.id,
        name: (g === 'm' ? 'Herr ' : 'Frau ') + teacherSurnames[i % teacherSurnames.length],
        gender: g,
        relation: rand(48, 72),
      };
    });
  if (!sch.classmates) sch.classmates = createClassmates(life);
  sch.clubs ??= {};
  sch.reports ??= [];
  sch.tests ??= {};
  sch.election ??= { won: false, lastAge: -99, votes: 0, years: 0, history: [] };
  sch.reputation ??= 45;
  sch.sessions ??= 0;
  life.eventQueue ??= [];
  life.workContacts ??= [];
  life.fame ??= 0;
  if (life.job) ensureWorkContacts(life);
  // Correct mismatched generated names in old saves, but never override a name edited by the user.
  const n = nameSet(life.country);
  life.family.forEach((p) => {
    if (p.role === 'sibling' && !p.customName) {
      const first = p.name.split(' ')[0];
      if (n[0].includes(first) && !n[1].includes(first)) p.gender = 'w';
      if (n[1].includes(first) && !n[0].includes(first)) p.gender = 'm';
    }
  });
}
function hasSchool() {
  return s.age >= 6 && s.age < 18 && !s.school.finished;
}
function schoolSubject(id) {
  return SCHOOL_SUBJECTS.find((x) => x.id === id);
}
function setSubject(id, delta) {
  const old = s.school.scores[id] ?? s.edu;
  s.school.scores[id] = clamp(old + delta);
  if (hasSchool()) s.edu = meanScore(s);
}
function tabHeading(t, d) {
  return heading(t, d);
}
function meter(label, value, cls = gradeColor(value)) {
  return (
    '<div class="labeled-meter"><div><b>' +
    label +
    '</b><strong>' +
    Math.round(value) +
    '%</strong></div><div class="progress color-meter ' +
    cls +
    '"><i style="width:' +
    clamp(value) +
    '%"></i></div></div>'
  );
}
function schoolView() {
  ensureLife(s);
  const active = hasSchool(),
    t = tab || 'summary';
  if (s.age < 6)
    return (
      heading('Schule', 'Deine Schulzeit beginnt mit sechs Jahren.') +
      '<div class="card"><h2>Kindergarten & Kindheit</h2><p class="muted" style="margin-top:8px">Du wirst mit sechs eingeschult. Bis dahin kannst du deine Talente in den Aktivitäten und deine Familie kennenlernen.</p><div class="button-row" style="margin-top:12px">' +
      btn('Aktivitäten', "go('activity')", 'primary') +
      '</div></div>'
    );
  let body = '';
  if (t === 'summary') {
    const current = subjectList(s, Math.min(17, s.age)),
      best = [...current].sort((a, b) => s.school.scores[b.id] - s.school.scores[a.id])[0];
    body =
      '<div class="school-banner"><div><span class="pill green">' +
      (active
        ? 'Klasse ' +
          classLevel() +
          ' · ' +
          esc(s.school.schoolType === 'Privat' ? 'Privatschule' : s.school.type)
        : 'Schulabschluss') +
      '</span><h2>' +
      esc(
        active
          ? s.school.customName || s.school.name || (s.age < 10 ? 'Grundschule ' : 'Gymnasium ') + s.city
          : 'Dein Abitur',
      ) +
      '</h2><p>' +
      (active
        ? 'Deine Noten, Klassenkameraden und Schulleben.'
        : 'Deine Schulzeit ist abgeschlossen. Deine Zeugnisse bleiben erhalten.') +
      '</p></div><div class="grade-badge"><strong>' +
      schoolAverage() +
      '</strong><span>Notenschnitt</span></div></div><div class="card"><div class="section-title"><h2>Schulübersicht</h2><span class="pill">' +
      (active ? 'Schuljahr ' + birthYear(s) : 'Archiv') +
      '</span></div>' +
      meter('Gesamtleistung', meanScore(s)) +
      meter('Ansehen in der Klasse', s.school.reputation) +
      '<div class="metric-grid">' +
      metric('Bestes Fach', esc(best?.name || '–')) +
      metric('AGs', Object.values(s.school.clubs).filter((x) => x.member).length) +
      metric('Klassenamt', s.school.election.won ? 'Klassensprecher/in' : 'Kein Amt') +
      metric('Freunde', s.school.classmates.filter((x) => x.friend).length) +
      '</div>' +
      (active
        ? '<div class="button-row">' +
          btn(
            '📚 Für die Schule lernen',
            'generalSchoolLearn()',
            'primary',
            (s.used.generalStudy || 0) >= 4,
          ) +
          btn('Zeugnis ansehen', "go('school','grades')") +
          '</div>'
        : '') +
      '</div><div class="quick-grid">' +
      quick('📝', 'Noten', 'Fächer & Tests', 'school', 'grades') +
      quick('🎵', 'AGs', 'Bewerben & mitmachen', 'school', 'clubs') +
      quick('👥', 'Klasse', 'Lehrer & Mitschüler', 'school', 'people') +
      '</div>' +
      (active
        ? '<div class="card"><h2>Klassensprecherwahl</h2><p class="muted" style="margin:8px 0 15px">Tritt in deiner Klasse zur Wahl an und vertrete die Anliegen deiner Mitschüler.</p>' +
          btn('Zur Wahl', "go('school','election')", 'primary') +
          '</div>'
        : '');
  } else if (t === 'grades') {
    body =
      '<div class="card"><div class="section-title"><h2>' +
      (active ? 'Deine Noten' : 'Letzter Notenstand') +
      '</h2><span class="pill green">Ø ' +
      schoolAverage() +
      '</span></div><div class="subject-list">' +
      subjectList(s, Math.min(17, s.age))
        .map((f) => {
          let v = s.school.scores[f.id];
          return (
            '<div class="subject-row"><span class="item-icon">' +
            f.icon +
            '</span><div class="subject-main"><h3>' +
            f.name +
            '</h3>' +
            meter('', v) +
            '<p class="small">' +
            esc(s.school.teachers.find((x) => x.id === f.id)?.name || '') +
            '</p></div><button class="school-note ' +
            gradeColor(v) +
            '" onclick="subjectModal(\'' +
            f.id +
            '\')" aria-label="' +
            f.name +
            ' Note ' +
            schoolGrade(v) +
            '">' +
            schoolGrade(v) +
            '</button></div>'
          );
        })
        .join('') +
      '</div></div>';
    if (s.school.reports.length)
      body +=
        '<div class="card"><h2>Zeugnisse</h2><div class="list" style="margin-top:12px">' +
        [...s.school.reports]
          .reverse()
          .map((r, i) =>
            row(
              '📋',
              'Klasse ' + r.grade + ' · ' + r.year,
              'Durchschnitt: ' + r.average,
              'reportModal(' + (s.school.reports.length - 1 - i) + ')',
              'Ansehen',
            ),
          )
          .join('') +
        '</div></div>';
  } else if (t === 'people') {
    body =
      '<div class="card"><div class="section-title"><h2>Klassenkameraden</h2><span class="pill">' +
      s.school.classmates.length +
      ' Kontakte</span></div><div class="list">' +
      s.school.classmates.map((p) => schoolPersonRow(p, 'classmate')).join('') +
      '</div></div><div class="card"><h2>Lehrkräfte</h2><div class="list" style="margin-top:12px">' +
      subjectList(s, Math.min(17, s.age))
        .map((f) =>
          schoolPersonRow(
            s.school.teachers.find((x) => x.id === f.id),
            'teacher',
            f.name,
          ),
        )
        .join('') +
      '</div></div>';
  } else if (t === 'clubs') {
    body =
      '<div class="card"><div class="section-title"><h2>Schul-AGs</h2><span class="pill">' +
      Object.values(s.school.clubs).filter((x) => x.member).length +
      ' Mitgliedschaften</span></div><p class="muted" style="margin-bottom:13px">Bei jeder AG gibt es eine Bewerbung oder ein Probetraining. Deine Fähigkeiten und Antworten entscheiden über die Aufnahme.</p><div class="list">' +
      CLUBS.map((c) => {
        const state = s.school.clubs[c.id];
        let val = state?.member
          ? state.performance
          : Math.min(100, Math.round(s.skills[c.skill] * 0.7 + s.edu * 0.25 + 8));
        return (
          '<div class="club-card"><div class="club-heading"><span class="item-icon">' +
          c.icon +
          '</span><div><h3>' +
          c.name +
          '</h3><p class="small">' +
          c.desc +
          '</p></div><span class="pill ' +
          (state?.member ? 'green' : '') +
          '">' +
          (state?.member ? 'Mitglied' : state?.appliedAge === s.age ? 'Bewerbung erfolgt' : 'Offen') +
          '</span></div>' +
          meter(state?.member ? 'AG-Leistung' : 'Vorbereitung', val) +
          '<div class="button-row">' +
          btn(
            state?.member ? 'AG öffnen' : 'Bewerben',
            "clubModal('" + c.id + "')",
            state?.member ? 'secondary' : 'primary',
            !active || (!state?.member && state?.appliedAge === s.age),
          ) +
          '</div></div>'
        );
      }).join('') +
      '</div></div>';
  } else if (t === 'election') {
    const e = s.school.election;
    body =
      '<div class="card"><div class="section-title"><h2>Klassensprecher/in</h2><span class="pill ' +
      (e.won ? 'green' : '') +
      '">' +
      (e.won ? 'Gewählt' : 'Kein Mandat') +
      '</span></div><p class="muted" style="margin-bottom:15px">Du kannst jedes Schuljahr kandidieren. Die Wahl ist fair berechnet: deine Antworten, dein Ansehen und deine Beziehungen zur Klasse bestimmen die Stimmen.</p>' +
      meter('Ansehen bei der Klasse', s.school.reputation) +
      meter('Kommunikation', s.skills.social) +
      '<div class="metric-grid">' +
      metric('Letztes Ergebnis', e.lastAge === -99 ? '–' : e.votes + ' / 24 Stimmen') +
      metric('Amtsjahre', e.years) +
      '</div><div class="button-row">' +
      btn('Kandidieren', 'startClassElection()', 'primary', !active || e.lastAge === s.age) +
      (e.won ? btn('Klassenrat leiten', 'classCouncil()', 'secondary', !!s.used.classCouncil) : '') +
      '</div></div>' +
      (e.history.length
        ? '<div class="card"><h2>Wahlergebnisse</h2><div class="list" style="margin-top:12px">' +
          [...e.history]
            .reverse()
            .map((x) =>
              row(
                x.won ? '✅' : '🗳️',
                'Klasse ' + x.grade,
                x.year + ' · ' + x.votes + ' von 24 Stimmen · ' + (x.won ? 'Gewählt' : 'Nicht gewählt'),
              ),
            )
            .join('') +
          '</div></div>'
        : '');
  }
  return (
    heading('Schule', 'Lerne, knüpfe Kontakte und gestalte deinen Schulalltag.') +
    tabs(
      [
        ['summary', 'Übersicht'],
        ['grades', 'Noten'],
        ['people', 'Klasse & Lehrer'],
        ['clubs', 'AGs & Aktivitäten'],
        ['election', 'Klassensprecher'],
      ],
      'summary',
    ) +
    body
  );
}
function schoolPersonRow(p, kind, subject = '') {
  if (!p) return '';
  const label =
    kind === 'teacher'
      ? subject
      : 'Klasse ' +
        classLevel() +
        (p.royalRank != null && typeof nobleTitle === 'function'
          ? ' · ' + nobleTitle(p.royalRank, p.gender)
          : '') +
        (p.friend ? ' · Freund/in' : '');
  return (
    '<button class="school-person" onclick="schoolPersonModal(\'' +
    kind +
    "','" +
    p.id +
    '\')"><span class="item-icon">' +
    (p.royalRank != null && typeof npcAppearance === 'function'
      ? portrait(npcAppearance(p), p.age ?? s.age, p.royalRank)
      : p.gender === 'w'
        ? '👩'
        : kind === 'teacher'
          ? '👨‍🏫'
          : '👦') +
    '</span><div><h3>' +
    esc(p.name) +
    '</h3><p class="small">' +
    esc(label) +
    '</p>' +
    meter('Beziehung', p.relation) +
    '</div><span class="pill">Ansehen</span></button>'
  );
}
function generalSchoolLearn() {
  if (!hasSchool() || (s.used.generalStudy || 0) >= 4) return;
  s.used.generalStudy = (s.used.generalStudy || 0) + 1;
  subjectList().forEach((x) => setSubject(x.id, 2));
  changeStat('happy', -1);
  addLog(s, 'Du hast für mehrere Schulfächer gelernt.', 'Schule', 'good');
  finish('Alle Fächer +2%');
}
function subjectModal(fid) {
  const f = schoolSubject(fid);
  if (!f) return;
  const v = s.school.scores[fid],
    test = s.school.tests[fid];
  modal(
    f.name,
    '<div class="subject-hero"><span class="item-icon">' +
      f.icon +
      '</span><div><h3>Aktuelle Note: ' +
      schoolGrade(v) +
      '</h3><p>' +
      esc(s.school.teachers.find((x) => x.id === fid)?.name || '') +
      '</p></div><span class="school-note ' +
      gradeColor(v) +
      '">' +
      schoolGrade(v) +
      '</span></div>' +
      meter('Fachleistung', v) +
      '<div class="metric-grid">' +
      metric('Lernstunden dieses Jahr', s.used['sub' + fid] || 0) +
      metric('Letzter Test', test ? test.grade + ' · ' + test.year : 'Noch keiner') +
      '</div>' +
      (hasSchool()
        ? '<div class="list">' +
          row(
            '📚',
            'Für das Fach lernen',
            'Verbessert deine Fachleistung um 7%.',
            "learnSubject('" + fid + "')",
            'Lernen',
            (s.used['sub' + fid] || 0) >= 5,
          ) +
          row(
            '📝',
            'Kurztest schreiben',
            'Beantworte eine Frage zu diesem Fach.',
            "subjectTest('" + fid + "')",
            'Testen',
            test?.age === s.age,
          ) +
          row(
            '👩‍🏫',
            'Lehrkraft ansprechen',
            'Um Feedback bitten oder Unterrichtsfragen stellen.',
            "schoolPersonModal('teacher','" + fid + "')",
            'Gespräch',
          ) +
          '</div>'
        : '<p class="small">Deine Schulzeit ist abgeschlossen.</p>'),
  );
}
function learnSubject(fid) {
  if (!hasSchool() || !schoolSubject(fid) || (s.used['sub' + fid] || 0) >= 5) return;
  s.used['sub' + fid] = (s.used['sub' + fid] || 0) + 1;
  setSubject(fid, 7);
  changeStat('happy', -1);
  addLog(s, 'Du hast ' + schoolSubject(fid).name + ' gelernt.', 'Schule', 'good');
  save();
  render();
  subjectModal(fid);
  toast('Fachleistung +7%');
}
function subjectTest(fid) {
  const f = schoolSubject(fid);
  if (!hasSchool() || !f || s.school.tests[fid]?.age === s.age) return;
  const q = f.q;
  modal(
    'Kurztest · ' + f.name,
    '<p class="eyebrow">Teste dein Wissen</p><h3 style="margin:10px 0 16px">' +
      esc(q[0]) +
      '</h3>' +
      q[1]
        .map(
          (a, i) =>
            '<button class="option" onclick="finishTest(\'' + fid + "'," + i + ')">' + esc(a) + '</button>',
        )
        .join(''),
    { locked: true },
  );
}
function finishTest(fid, i) {
  const f = schoolSubject(fid);
  if (!f || !hasSchool() || s.school.tests[fid]?.age === s.age) return;
  const correct = i === f.q[2],
    ng = correct ? 1 : 4;
  setSubject(fid, correct ? 7 : -3);
  s.school.tests[fid] = { age: s.age, year: birthYear(s), grade: ng };
  addLog(s, 'Dein Kurztest in ' + f.name + ': Note ' + ng + '.', 'Schule', correct ? 'good' : 'normal');
  forceClose();
  save();
  render();
  modal(
    'Testergebnis: Note ' + ng,
    '<div class="election-result"><strong>' +
      ng +
      '</strong><p>' +
      (correct ? 'Richtig beantwortet!' : 'Das war leider nicht richtig.') +
      '</p></div><p>Richtige Antwort: ' +
      esc(f.q[1][f.q[2]]) +
      '</p>' +
      btn('Zurück zum Fach', "subjectModal('" + fid + "')", 'primary'),
  );
}
function reportModal(i) {
  const r = s.school.reports[i];
  if (!r) return;
  modal(
    'Jahreszeugnis ' + r.year,
    '<div class="detail-card"><h3>' +
      esc(r.school) +
      ' · Klasse ' +
      r.grade +
      '</h3><p>Notendurchschnitt: <b>' +
      r.average +
      '</b></p></div><table class="table-simple"><thead><tr><th>Fach</th><th>Note</th></tr></thead><tbody>' +
      r.subjects
        .map(
          (x) =>
            '<tr><td>' +
            esc(x.name) +
            '</td><td><span class="small-grade ' +
            gradeColor(x.score) +
            '">' +
            x.grade +
            '</span></td></tr>',
        )
        .join('') +
      '</tbody></table>',
  );
}
function schoolPersonModal(kind, pid) {
  const p = (kind === 'teacher' ? s.school.teachers : s.school.classmates).find((x) => x.id === pid);
  if (!p) return;
  modal(
    p.name,
    '<div class="detail-card"><div class="club-heading"><span class="item-icon">' +
      (p.royalRank != null && typeof npcAppearance === 'function'
        ? portrait(npcAppearance(p), p.age ?? s.age, p.royalRank)
        : p.gender === 'w'
          ? '👩'
          : kind === 'teacher'
            ? '👨‍🏫'
            : '👦') +
      '</span><div><h3>' +
      esc(kind === 'teacher' ? schoolSubject(p.id)?.name || 'Lehrkraft' : 'Klassenkamerad/in') +
      '</h3><p class="small">' +
      (p.friend ? 'Freundschaft' : 'Schule · Klasse ' + classLevel()) +
      '</p></div></div>' +
      meter('Beziehung', p.relation) +
      '</div>' +
      (hasSchool()
        ? '<div class="list">' +
          (kind === 'teacher'
            ? row(
                '💬',
                'Um Feedback bitten',
                'Verbessere deine Beziehung und dein Verständnis.',
                "schoolTalk('teacher','" + pid + "','feedback')",
                'Reden',
                !!s.used['talk' + pid + 'feedback'],
              ) +
              row(
                '📖',
                'Zusätzliche Hilfe erbitten',
                'Stelle Fragen zur letzten Unterrichtsstunde.',
                "schoolTalk('teacher','" + pid + "','help')",
                'Fragen',
                !!s.used['talk' + pid + 'help'],
              ) +
              row(
                '🤝',
                'Bei einem Projekt unterstützen',
                'Sammle Ansehen und Vertrauen.',
                "schoolTalk('teacher','" + pid + "','project')",
                'Helfen',
                !!s.used['talk' + pid + 'project'],
              )
            : row(
                '💬',
                'In der Pause unterhalten',
                'Lerne deinen Klassenkameraden besser kennen.',
                "schoolTalk('classmate','" + pid + "','talk')",
                'Reden',
                !!s.used['talk' + pid + 'talk'],
              ) +
              row(
                '📚',
                'Zusammen lernen',
                'Bearbeitet eine Aufgabe gemeinsam.',
                "schoolTalk('classmate','" + pid + "','learn')",
                'Lernen',
                !!s.used['talk' + pid + 'learn'],
              ) +
              row(
                '🎲',
                'Freizeit verbringen',
                'Trefft euch nach der Schule.',
                "schoolTalk('classmate','" + pid + "','hang')",
                'Treffen',
                !!s.used['talk' + pid + 'hang'],
              ) +
              row(
                '🤝',
                p.friend ? 'Ihr seid befreundet' : 'Freundschaft anbieten',
                'Ab 70% Beziehung könnt ihr beste Freunde werden.',
                "schoolTalk('classmate','" + pid + "','friend')",
                'Freunde',
                p.friend || p.relation < 70,
              )) +
          '</div>'
        : '<p class="small">Ehemaliger Schulkontakt.</p>'),
  );
}
function schoolTalk(kind, pid, k) {
  if (!hasSchool()) return;
  const p = (kind === 'teacher' ? s.school.teachers : s.school.classmates).find((x) => x.id === pid);
  if (!p || s.used['talk' + pid + k]) return;
  s.used['talk' + pid + k] = 1;
  let choices;
  if (k === 'friend') {
    p.friend = true;
    p.relation = clamp(p.relation + 12);
    if (!s.family.some((x) => x.schoolContact === p.id))
      s.family.push(
        person(s, 'friend', p.gender, s.age, p.name, 0, {
          relation: p.relation,
          schoolContact: p.id,
          ...(p.royalRank != null ? { royalRank: p.royalRank } : {}),
        }),
      );
    addLog(s, 'Du und ' + p.name + ' seid jetzt Freunde.', 'Schule', 'good');
    forceClose();
    finish('Neue Freundschaft!');
    return;
  }
  if (kind === 'teacher') {
    choices =
      k === 'feedback'
        ? [
            ['Höflich nach Stärken und Verbesserungsmöglichkeiten fragen.', 12, 5, 3],
            ['Nur nach der Note fragen.', 4, 1, 0],
            ['Sich über die Bewertung beschweren, ohne zuzuhören.', -7, -1, -2],
          ]
        : k === 'help'
          ? [
              ['Eine konkrete Frage stellen und die Erklärung notieren.', 10, 7, 2],
              ['Um zusätzliche Übungsaufgaben bitten.', 8, 5, 2],
              ['Die Aufgabe von der Lehrkraft lösen lassen.', -4, 0, -1],
            ]
          : [
              ['Freiwillig bei Vorbereitung und Teamarbeit helfen.', 12, 4, 5],
              ['Eine kleine Aufgabe zuverlässig übernehmen.', 7, 2, 3],
              ['Versprechen machen und nichts erledigen.', -8, -2, -3],
            ];
  } else {
    choices =
      k === 'learn'
        ? [
            ['Gegenseitig Fragen stellen und Lösungen erklären.', 12, 5, 3],
            ['Gemeinsam Hausaufgaben vergleichen.', 8, 3, 2],
            ['Nur abschreiben.', -4, -2, -2],
          ]
        : k === 'hang'
          ? [
              ['Etwas unternehmen, das ihr beide mögt.', 14, 0, 4],
              ['Ein gemeinsames Hobby ausprobieren.', 11, 1, 3],
              ['Nur über dich selbst reden.', -3, 0, -1],
            ]
          : [
              ['Zuhören, nach Interessen fragen und erzählen.', 11, 0, 3],
              ['Über ein gemeinsames Schulthema reden.', 7, 2, 2],
              ['Sich über andere lustig machen.', -7, 0, -4],
            ];
  }
  modal(
    'Gespräch mit ' + p.name,
    '<p>Wie verhältst du dich?</p>' +
      choices
        .map(
          (o, i) =>
            '<button class="option" onclick="resolveSchoolTalk(\'' +
            kind +
            "','" +
            pid +
            "','" +
            k +
            "'," +
            i +
            ')">' +
            esc(o[0]) +
            '</button>',
        )
        .join(''),
    { locked: true },
  );
  pendingTalk = choices;
}
let pendingTalk = null;
function resolveSchoolTalk(kind, pid, k, i) {
  const p = (kind === 'teacher' ? s.school.teachers : s.school.classmates).find((x) => x.id === pid),
    o = pendingTalk?.[i];
  if (!p || !o) return;
  p.relation = clamp(p.relation + o[1]);
  if (kind === 'teacher') setSubject(pid, o[2]);
  else {
    if (o[2]) {
      const f = pick(subjectList());
      setSubject(f.id, o[2]);
    }
    changeStat('happy', o[3]);
  }
  s.school.reputation = clamp(s.school.reputation + o[3]);
  s.skills.social = clamp(s.skills.social + Math.max(0, o[3]));
  const linked = s.family.find((x) => x.schoolContact === p.id);
  if (linked) linked.relation = p.relation;
  addLog(s, 'Du hast mit ' + p.name + ' gesprochen. ' + o[0], 'Schule', o[1] > 0 ? 'good' : 'bad');
  pendingTalk = null;
  forceClose();
  finish('Beziehung ' + (o[1] > 0 ? '+' : '') + o[1] + '%');
  schoolPersonModal(kind, pid);
}
function clubModal(cid) {
  const c = CLUBS.find((x) => x.id === cid);
  if (!c || !hasSchool()) return;
  const st = s.school.clubs[cid];
  if (st?.member) {
    modal(
      c.name,
      '<div class="detail-card"><span class="pill green">Mitglied seit ' +
        st.joinYear +
        '</span><p>' +
        esc(c.desc) +
        '</p>' +
        meter('Deine AG-Leistung', st.performance) +
        meter('Talent: ' + skillNames[c.skill], s.skills[c.skill]) +
        '</div><div class="metric-grid">' +
        metric('Proben/Training', st.practices) +
        metric('Auftritte/Erfolge', st.shows) +
        '</div><div class="list">' +
        row(
          c.icon,
          'Zur Probe gehen',
          'Leistung und Fähigkeit verbessern.',
          "clubPractice('" + cid + "')",
          'Mitmachen',
          (s.used['club' + cid] || 0) >= 4,
        ) +
        row(
          '🌟',
          'Auftritt / Wettbewerb',
          'Zeige dein Können und verdiene Anerkennung.',
          "clubShow('" + cid + "')",
          'Teilnehmen',
          !!s.used['show' + cid] || st.performance < 55,
        ) +
        row(
          '📋',
          'AG verlassen',
          'Du kannst dich in einem späteren Jahr neu bewerben.',
          "leaveClub('" + cid + "')",
          'Austreten',
        ) +
        '</div>',
    );
    return;
  }
  if (st?.appliedAge === s.age) {
    toast('Du kannst dich im nächsten Schuljahr erneut bewerben.');
    return;
  }
  const prep = Math.round(s.skills[c.skill] * 0.7 + s.edu * 0.25 + 8);
  modal(
    'Bewerbung · ' + c.name,
    '<div class="detail-card"><p>' +
      esc(c.desc) +
      '</p>' +
      meter('Deine Vorbereitung', prep) +
      meter('Talent: ' + skillNames[c.skill], s.skills[c.skill]) +
      '</div><p>Die AG-Leitung bewertet dein Können und deine Antwort beim Probetraining. Du brauchst mindestens 55% Gesamtleistung.</p><h3 style="margin:15px 0 10px">' +
      esc(c.question) +
      '</h3>' +
      c.answers
        .map(
          (o, i) =>
            '<button class="option" onclick="applyClub(\'' + cid + "'," + i + ')">' + esc(o[0]) + '</button>',
        )
        .join(''),
  );
}
function applyClub(cid, i) {
  if (!hasSchool()) return;
  const c = CLUBS.find((x) => x.id === cid),
    v = c?.answers[i];
  if (!v) return;
  const old = s.school.clubs[cid];
  if (old?.member || old?.appliedAge === s.age) return;
  const score = clamp(
    Math.round(s.skills[c.skill] * 0.42 + s.edu * 0.21 + s.school.reputation * 0.12 + v[1]),
  );
  const accepted = score >= 55;
  s.school.clubs[cid] = {
    member: accepted,
    performance: score,
    appliedAge: s.age,
    joinYear: accepted ? birthYear(s) : null,
    practices: old?.practices || 0,
    shows: old?.shows || 0,
    lastResult: score,
  };
  addLog(
    s,
    accepted
      ? 'Du wurdest in die AG „' + c.name + '“ aufgenommen (' + score + '% Leistung).'
      : 'Deine Bewerbung für „' + c.name + '“ wurde abgelehnt (' + score + '%). Du kannst weiter üben.',
    'Schule',
    accepted ? 'good' : 'normal',
  );
  if (accepted) {
    changeStat('happy', 5);
    s.skills[c.skill] = clamp(s.skills[c.skill] + 3);
  }
  forceClose();
  save();
  render();
  modal(
    accepted ? 'Du wurdest aufgenommen!' : 'Leider keine Aufnahme',
    '<div class="election-result ' +
      (accepted ? '' : 'result-bad') +
      '"><strong>' +
      score +
      '%</strong><p>Aufnahmeleistung · Benötigt: 55%</p></div>' +
      meter('Deine Leistung', score) +
      '<p>' +
      (accepted
        ? 'Du bist jetzt Mitglied im ' +
          esc(c.name) +
          '. Nimm an Proben und Auftritten teil, um besser zu werden.'
        : 'Übe dein Talent und verbessere deine Schulleistung. Bewirb dich im nächsten Schuljahr erneut.') +
      '</p>' +
      btn('Weiter', 'closeModal()', 'primary'),
  );
}
function clubPractice(cid) {
  const c = CLUBS.find((x) => x.id === cid),
    st = s.school.clubs[cid];
  if (!hasSchool() || !st?.member || (s.used['club' + cid] || 0) >= 4) return;
  s.used['club' + cid] = (s.used['club' + cid] || 0) + 1;
  st.practices++;
  st.performance = clamp(st.performance + 8);
  s.skills[c.skill] = clamp(s.skills[c.skill] + 6);
  changeStat('happy', 3);
  if (c.id === 'choir' || c.id === 'band') setSubject('music', 3);
  if (c.id === 'sports') setSubject('sp', 3);
  addLog(s, 'Du hast an einer Probe/einem Training in der ' + c.name + ' teilgenommen.', 'AG', 'good');
  save();
  render();
  clubModal(cid);
  toast('AG-Leistung +8%, Talent +6%');
}
function clubShow(cid) {
  const c = CLUBS.find((x) => x.id === cid),
    st = s.school.clubs[cid];
  if (!hasSchool() || !st?.member || s.used['show' + cid] || st.performance < 55) return;
  modal(
    'Auftritt · ' + c.name,
    '<p>Es ist Zeit, dein Können zu zeigen. Wie bereitest du dich vor?</p>' +
      [
        'Gemeinsam mit der Gruppe proben, konzentrieren und auftreten.',
        'Ich improvisiere und nutze, was ich gelernt habe.',
        'Ich gehe unvorbereitet hin.',
      ]
        .map(
          (x, i) =>
            '<button class="option" onclick="resolveClubShow(\'' + cid + "'," + i + ')">' + x + '</button>',
        )
        .join(''),
  );
}
function resolveClubShow(cid, i) {
  const c = CLUBS.find((x) => x.id === cid),
    st = s.school.clubs[cid];
  if (!st?.member || s.used['show' + cid]) return;
  s.used['show' + cid] = 1;
  st.shows++;
  const score = clamp(st.performance + [13, 3, -16][i]);
  st.performance = score;
  s.school.reputation = clamp(s.school.reputation + Math.max(0, Math.round(score / 13)));
  changeStat('rep', Math.max(1, Math.round(score / 20)));
  changeStat('happy', 4);
  addLog(
    s,
    'Dein Auftritt in der ' + c.name + ' wurde mit ' + score + '% bewertet.',
    'AG',
    score >= 65 ? 'good' : 'normal',
  );
  forceClose();
  finish('Auftritt: ' + score + '%');
  clubModal(cid);
}
function leaveClub(cid) {
  const st = s.school.clubs[cid];
  if (!st?.member) return;
  st.member = false;
  st.appliedAge = s.age;
  addLog(s, 'Du hast die ' + CLUBS.find((x) => x.id === cid).name + ' verlassen.', 'AG');
  forceClose();
  finish('AG verlassen.');
}
const CLASS_QUESTIONS = [
  {
    q: 'Was würdest du als Klassensprecher/in zuerst tun?',
    a: [
      ['Die Klasse nach ihren Wünschen fragen und gemeinsame Ziele festlegen.', 16],
      ['Meine eigenen Ideen vorstellen und um Rückmeldung bitten.', 8],
      ['Nur die Interessen meiner Freunde vertreten.', -8],
    ],
  },
  {
    q: 'Zwei Mitschüler streiten sich. Wie reagierst du?',
    a: [
      ['Beiden zuhören und gemeinsam eine faire Lösung suchen.', 16],
      ['Eine Lehrkraft bitten, gemeinsam mit uns zu helfen.', 12],
      ['Eine Seite sofort beschuldigen.', -8],
    ],
  },
  {
    q: 'Die Klasse wünscht sich einen Ausflug, aber das Budget ist klein.',
    a: [
      ['Vorschläge sammeln, Kosten vergleichen und abstimmen lassen.', 16],
      ['Mit der Lehrkraft über eine günstige Möglichkeit sprechen.', 12],
      ['Ein teures Ziel versprechen, ohne die Kosten zu prüfen.', -7],
    ],
  },
  {
    q: 'Einige Schüler fühlen sich nicht gehört. Was machst du?',
    a: [
      ['Anonyme Vorschläge ermöglichen und alle zu Wort kommen lassen.', 16],
      ['In der nächsten Stunde darüber sprechen.', 9],
      ['Nur die lautesten Stimmen beachten.', -9],
    ],
  },
];
let classCampaign = null;
function startClassElection() {
  if (!hasSchool() || s.school.election.lastAge === s.age) return;
  classCampaign = { answers: [] };
  classElectionQ();
}
function classElectionQ() {
  const i = classCampaign?.answers.length;
  if (i === undefined) return;
  const q = CLASS_QUESTIONS[i];
  if (!q) {
    finishClassElection();
    return;
  }
  modal(
    'Klassensprecherwahl · ' + (i + 1) + '/' + CLASS_QUESTIONS.length,
    '<div class="progress color-meter"><i style="width:' +
      (i / CLASS_QUESTIONS.length) * 100 +
      '%"></i></div><h3 style="margin:18px 0 10px">' +
      q.q +
      '</h3>' +
      q.a
        .map((a, j) => '<button class="option" onclick="classVoteAnswer(' + j + ')">' + a[0] + '</button>')
        .join(''),
    { locked: true },
  );
}
function classVoteAnswer(j) {
  if (!classCampaign) return;
  classCampaign.answers.push(j);
  classElectionQ();
}
function finishClassElection() {
  const e = s.school.election;
  const bonus = classCampaign.answers.reduce((n, x, i) => n + CLASS_QUESTIONS[i].a[x][1], 0),
    relation = s.school.classmates.reduce((n, p) => n + p.relation, 0) / s.school.classmates.length;
  let support = clamp(
      Math.round(bonus * 0.72 + s.school.reputation * 0.23 + relation * 0.15 + s.skills.social * 0.16),
      0,
      100,
    ),
    votes = clamp(Math.round(support * 0.24), 0, 24),
    won = votes >= 13;
  e.lastAge = s.age;
  e.votes = votes;
  e.won = won;
  if (won) {
    e.years++;
    changeStat('rep', 7);
    s.school.reputation = clamp(s.school.reputation + 10);
  }
  e.history.push({ year: birthYear(s), grade: classLevel(), votes, won });
  addLog(
    s,
    won
      ? 'Du wurdest mit ' + votes + ' von 24 Stimmen zum Klassensprecher gewählt.'
      : 'Du hast bei der Klassensprecherwahl ' + votes + ' von 24 Stimmen erhalten.',
    'Schule',
    won ? 'good' : 'normal',
  );
  classCampaign = null;
  forceClose();
  save();
  render();
  modal(
    won ? 'Du bist Klassensprecher/in!' : 'Wahl nicht gewonnen',
    '<div class="election-result ' +
      (won ? '' : 'result-bad') +
      '"><strong>' +
      votes +
      ' / 24</strong><p>Stimmen · Mehrheit 13</p></div>' +
      meter('Zustimmung', Math.round((votes / 24) * 100)) +
      '<p>' +
      (won
        ? 'Du kannst jetzt den Klassenrat leiten und Aufgaben übernehmen.'
        : 'Steigere dein Ansehen und deine Beziehungen. Nächstes Schuljahr kannst du wieder antreten.') +
      '</p>' +
      btn('Weiter', 'closeModal()', 'primary'),
  );
}
function classCouncil() {
  if (!s.school.election.won || s.used.classCouncil) return;
  modal(
    'Klassenrat leiten',
    '<p>Die Klasse möchte das nächste Klassenfest planen. Wie gehst du vor?</p>' +
      [
        'Alle Vorschläge sammeln und demokratisch abstimmen.',
        'Ein kleines Komitee mit Freiwilligen bilden.',
        'Alle Entscheidungen allein treffen.',
      ]
        .map((x, i) => '<button class="option" onclick="resolveCouncil(' + i + ')">' + x + '</button>')
        .join(''),
  );
}
function resolveCouncil(i) {
  if (!s.school.election.won || s.used.classCouncil) return;
  s.used.classCouncil = 1;
  s.school.reputation = clamp(s.school.reputation + [12, 7, -4][i]);
  s.skills.social = clamp(s.skills.social + [8, 5, 0][i]);
  changeStat('rep', [6, 3, -1][i]);
  addLog(s, 'Du hast als Klassensprecher/in den Klassenrat geleitet.', 'Schule', 'good');
  forceClose();
  finish('Klassenrat abgeschlossen.');
}
/* More consequential yearly decision scenes for each life stage. */
const baseYearAdvance = yearAdvance;
yearAdvance = function (life, opts = {}) {
  if (!life.alive) return;
  ensureLife(life);
  const previousAge = life.age,
    wasSchool = previousAge >= 6 && previousAge < 18 && !life.school.finished;
  if (wasSchool) {
    const list = subjectList(life, previousAge);
    const report = {
      year: birthYear(life),
      grade: classLevel(life),
      school: life.school.customName || life.school.name || life.school.type,
      average: schoolAverage(life),
      subjects: list.map((f) => ({
        name: f.name,
        score: life.school.scores[f.id],
        grade: schoolGrade(life.school.scores[f.id]),
      })),
    };
    life.school.reports.push(report);
    addLog(
      life,
      'Dein Jahreszeugnis der Klasse ' + report.grade + ': Durchschnitt ' + report.average + '.',
      'Schule',
      'good',
    );
    life.school.election.won = false;
    for (const [cid, st] of Object.entries(life.school.clubs)) {
      if (st.member) {
        st.performance = clamp(st.performance + (life.used['club' + cid] ? 2 : -4));
        if (previousAge === 17) {
          st.member = false;
          st.graduated = true;
        }
      }
    }
    life.edu = meanScore(life);
  }
  baseYearAdvance(life, { events: false });
  ensureLife(life);
  if (wasSchool && life.age < 18) {
    const list = subjectList(life);
    list.forEach((f) => {
      life.school.scores[f.id] = clamp(life.school.scores[f.id] + rand(-2, 3));
    });
    life.school.classmates.forEach((p) => {
      p.age = life.age;
      p.relation = clamp(p.relation + rand(-2, 2));
    });
    life.edu = meanScore(life);
  }
  if (life.age === 10) {
    life.school.classmates = createClassmates(life);
    addLog(life, 'Du lernst deine neue Klasse am Gymnasium kennen.', 'Schule');
  }
  if (life.job) ensureWorkContacts(life);
  if (life.alive && opts.events !== false) {
    let choices = stageEvents(life);
    const first = pick(choices),
      rest = choices.filter((x) => x.title !== first.title);
    let second = life.age >= 6 ? pick(rest.length ? rest : [makeEvent(life)]) : null;
    life.event = first;
    life.eventQueue = second ? [second] : [];
  }
};
function stageEvents(life) {
  const early = [
    {
      title: 'Spielzeit',
      text: 'Heute kannst du entscheiden, womit du dich beschäftigen möchtest.',
      opts: [
        { label: 'Mit Bausteinen spielen', edu: 3, desc: 'Du hast mit Bausteinen gespielt.' },
        {
          label: 'Mit deinen Eltern Geschichten lesen',
          rel: 3,
          edu: 4,
          desc: 'Du hast eine Geschichte gehört.',
        },
        { label: 'Draußen spielen', health: 3, happy: 4, desc: 'Du warst an der frischen Luft.' },
      ],
    },
    {
      title: 'Familiennachmittag',
      text: 'Deine Familie hat Zeit für dich.',
      opts: [
        { label: 'Gemeinsam etwas basteln', happy: 5, rel: 4, desc: 'Ihr habt gebastelt.' },
        { label: 'Auf den Spielplatz gehen', health: 4, happy: 3, desc: 'Du warst auf dem Spielplatz.' },
      ],
    },
  ];
  if (life.age < 6) return early;
  const commons = [
    {
      title: 'Ein Freund braucht Hilfe',
      text: 'Ein Freund erzählt dir, dass er einen schlechten Tag hatte.',
      opts: [
        {
          label: 'Zuhören und Unterstützung anbieten',
          happy: 3,
          rep: 4,
          skill: 'social',
          gain: 4,
          desc: 'Du hast zugehört und geholfen.',
        },
        {
          label: 'Eine gemeinsame Aktivität vorschlagen',
          happy: 5,
          skill: 'social',
          gain: 2,
          desc: 'Ihr habt etwas zusammen unternommen.',
        },
        {
          label: 'Freundlich sagen, dass du heute Ruhe brauchst',
          happy: 2,
          desc: 'Du hast dir etwas Zeit genommen.',
        },
      ],
    },
    {
      title: 'Eine neue Idee',
      text: 'Du könntest dir dieses Jahr ein neues Hobby suchen.',
      opts: [
        {
          label: 'Singen oder ein Instrument üben',
          skill: 'singing',
          gain: 8,
          happy: 3,
          desc: 'Du hast Musik gemacht.',
        },
        { label: 'Theater spielen', skill: 'acting', gain: 8, happy: 3, desc: 'Du hast Schauspiel geübt.' },
        { label: 'Sport machen', skill: 'sport', gain: 7, health: 4, desc: 'Du hast Sport gemacht.' },
      ],
    },
    {
      title: 'Ein Tag mit der Familie',
      text: 'Deine Angehörigen schlagen ein gemeinsames Treffen vor.',
      opts: [
        {
          label: 'Alle zu einem gemeinsamen Essen einladen',
          rel: 6,
          happy: 5,
          desc: 'Du hast einen schönen Tag mit deiner Familie verbracht.',
        },
        {
          label: 'Einen Ausflug vorschlagen',
          rel: 4,
          health: 2,
          happy: 4,
          desc: 'Ihr habt einen gemeinsamen Ausflug gemacht.',
        },
        { label: 'Ein anderes Mal treffen', happy: 1, desc: 'Du hast einen ruhigen Tag verbracht.' },
      ],
    },
  ];
  if (life.age < 18) {
    const f = pick(subjectList(life)),
      teacher = life.school.teachers.find((x) => x.id === f.id),
      club = Object.entries(life.school.clubs).find(([_, x]) => x.member),
      classmate = pick(life.school.classmates);
    const items = [
      {
        title: 'Gruppenarbeit in ' + f.name,
        text:
          'Deine Klasse hat ein gemeinsames Projekt. ' +
          teacher.name +
          ' beobachtet, wie ihr zusammenarbeitet.',
        opts: [
          {
            label: 'Aufgaben fair verteilen und mitarbeiten',
            sub: f.id,
            delta: 6,
            schoolRep: 5,
            teacher: teacher.id,
            relationship: 5,
            desc: 'Deine Gruppenarbeit ist gelungen.',
          },
          {
            label: 'Einen Teil selbstständig erledigen',
            sub: f.id,
            delta: 4,
            schoolRep: 2,
            desc: 'Du hast deinen Teil gut bearbeitet.',
          },
          {
            label: 'Die anderen machen lassen',
            sub: f.id,
            delta: -4,
            schoolRep: -5,
            desc: 'Dein Team war enttäuscht.',
          },
        ],
      },
      {
        title: 'Gespräch mit ' + teacher.name,
        text: 'Du erhältst Feedback zu deinen Leistungen in ' + f.name + '.',
        opts: [
          {
            label: 'Aufmerksam zuhören und Verbesserungsvorschläge umsetzen',
            sub: f.id,
            delta: 7,
            teacher: teacher.id,
            relationship: 8,
            desc: 'Du hast dir Feedback zu Herzen genommen.',
          },
          {
            label: 'Nach zusätzlichen Übungsaufgaben fragen',
            sub: f.id,
            delta: 5,
            teacher: teacher.id,
            relationship: 5,
            desc: 'Du hast zusätzliche Übungen erhalten.',
          },
          {
            label: 'Das Feedback ignorieren',
            sub: f.id,
            delta: -3,
            teacher: teacher.id,
            relationship: -5,
            desc: 'Du hast das Feedback nicht genutzt.',
          },
        ],
      },
      {
        title: 'Ein neuer Sitzplatz',
        text: classmate.name + ' fragt, ob ihr zusammen sitzen möchtet.',
        opts: [
          {
            label: 'Gerne, wir können zusammen lernen',
            mate: classmate.id,
            relationship: 10,
            schoolRep: 3,
            happy: 4,
            desc: 'Ihr habt euch besser kennengelernt.',
          },
          {
            label: 'Lieber alleine sitzen, aber in der Pause reden',
            mate: classmate.id,
            relationship: 3,
            happy: 1,
            desc: 'Du hast einen Kompromiss gefunden.',
          },
        ],
      },
      {
        title: 'Klassenfest planen',
        text: 'In der Klasse werden Ideen für das Klassenfest gesammelt.',
        opts: [
          {
            label: 'Vorschläge sammeln und mitorganisieren',
            schoolRep: 9,
            skill: 'social',
            gain: 6,
            desc: 'Du hast das Klassenfest mitgestaltet.',
          },
          { label: 'Beim Aufbau helfen', schoolRep: 5, happy: 3, desc: 'Du hast beim Aufbau geholfen.' },
          { label: 'Als Gast teilnehmen', happy: 4, desc: 'Du hast das Klassenfest genossen.' },
        ],
      },
      {
        title: 'Überraschungstest',
        text: 'Du musst in ' + f.name + ' einen Test schreiben.',
        opts: [
          {
            label: 'Dich konzentrieren und die Aufgaben sorgfältig bearbeiten',
            sub: f.id,
            delta: 6,
            desc: 'Dein Test ist gut gelaufen.',
          },
          {
            label: 'Erst einfache Aufgaben lösen und dann schwierige',
            sub: f.id,
            delta: 4,
            desc: 'Du bist strukturiert vorgegangen.',
          },
          {
            label: 'Alles schnell und ungeprüft abgeben',
            sub: f.id,
            delta: -4,
            desc: 'Du hast aus Flüchtigkeitsfehlern gelernt.',
          },
        ],
      },
    ];
    if (club) {
      const c = CLUBS.find((x) => x.id === club[0]);
      items.unshift({
        title: 'Besondere Probe · ' + c.name,
        text: 'Die Leitung plant einen wichtigen Auftritt.',
        opts: [
          {
            label: 'Zusätzliche Probe mit der Gruppe besuchen',
            club: c.id,
            clubDelta: 10,
            skill: c.skill,
            gain: 6,
            desc: 'Du hast dich intensiv auf den Auftritt vorbereitet.',
          },
          {
            label: 'Zu Hause üben',
            club: c.id,
            clubDelta: 6,
            skill: c.skill,
            gain: 4,
            desc: 'Du hast selbstständig geübt.',
          },
          { label: 'Die Probe auslassen', club: c.id, clubDelta: -6, desc: 'Du hast eine Probe verpasst.' },
        ],
      });
    }
    return items;
  }
  const adult = [
    ...commons,
    {
      title: 'Deine Finanzen planen',
      text: 'Du möchtest deine Einnahmen und Ausgaben im Blick behalten.',
      opts: [
        {
          label: 'Ein Budget machen und unnötige Kosten reduzieren',
          happy: 2,
          rep: 2,
          desc: 'Du hast deinen persönlichen Haushalt geplant.',
        },
        { label: 'Zeit in eine Weiterbildung investieren', edu: 5, desc: 'Du hast dich weitergebildet.' },
        { label: 'Heute entspannen und später planen', happy: 5, desc: 'Du hast eine Pause gemacht.' },
      ],
    },
    {
      title: 'Eine ehrenamtliche Gelegenheit',
      text: 'Ein örtlicher Verein braucht Unterstützung.',
      opts: [
        {
          label: 'Bei Organisation und Planung helfen',
          rep: 7,
          skill: 'social',
          gain: 4,
          desc: 'Du hast dich ehrenamtlich engagiert.',
        },
        {
          label: 'Bei der Veranstaltung mithelfen',
          rep: 4,
          happy: 4,
          desc: 'Du hast Freiwilligenarbeit geleistet.',
        },
        { label: 'Freundlich absagen', happy: 1, desc: 'Du hast die Einladung freundlich abgelehnt.' },
      ],
    },
  ];
  if (life.job) {
    adult.unshift(
      {
        title: 'Feedback im Job',
        text: 'Deine Führungskraft lädt dich zum Jahresgespräch ein.',
        opts: [
          {
            label: 'Erfolge vorstellen und konkrete Ziele für das nächste Jahr vereinbaren',
            jobPerformance: 12,
            rep: 4,
            desc: 'Du hast ein erfolgreiches Jahresgespräch geführt.',
          },
          {
            label: 'Um Unterstützung bei schwierigen Aufgaben bitten',
            jobPerformance: 7,
            rep: 2,
            desc: 'Du hast konstruktives Feedback eingeholt.',
          },
          {
            label: 'Dich nicht auf das Gespräch vorbereiten',
            jobPerformance: -9,
            desc: 'Dein Jahresgespräch lief nicht gut.',
          },
        ],
      },
      {
        title: 'Teamprojekt',
        text: 'Dein Team steht vor einer schwierigen Aufgabe.',
        opts: [
          {
            label: 'Die Arbeit fair verteilen und das Team unterstützen',
            jobPerformance: 10,
            rep: 5,
            skill: 'social',
            gain: 4,
            desc: 'Du hast dein Team erfolgreich unterstützt.',
          },
          {
            label: 'Deinen Teil gründlich erledigen',
            jobPerformance: 7,
            desc: 'Deine Aufgabe wurde sorgfältig erledigt.',
          },
          {
            label: 'Andere ohne Absprache arbeiten lassen',
            jobPerformance: -7,
            desc: 'Die Zusammenarbeit war schwierig.',
          },
        ],
      },
    );
  }
  if (life.study)
    adult.unshift({
      title: 'Seminarprojekt an der Hochschule',
      text: 'Du erhältst ein anspruchsvolles Projekt in deinem Studiengang.',
      opts: [
        {
          label: 'Recherche betreiben und frühzeitig beginnen',
          edu: 8,
          studyPerformance: 12,
          desc: 'Dein Projekt wurde sehr gut bewertet.',
        },
        {
          label: 'Mit einer Lerngruppe zusammenarbeiten',
          edu: 5,
          studyPerformance: 8,
          skill: 'social',
          gain: 3,
          desc: 'Ihr habt das Projekt erfolgreich abgeschlossen.',
        },
        {
          label: 'Alles in letzter Minute fertigstellen',
          edu: -2,
          studyPerformance: -5,
          desc: 'Dein Projekt lief nicht optimal.',
        },
      ],
    });
  if (life.politics.party)
    adult.unshift({
      title: 'Bürgersprechstunde',
      text: 'Bürger fragen dich nach einem politischen Vorhaben.',
      opts: [
        {
          label: 'Zuhören und konkrete, nachvollziehbare Vorschläge machen',
          rep: 7,
          politicalSupport: 9,
          desc: 'Die Bürgersprechstunde kam gut an.',
        },
        {
          label: 'Weitere Gespräche und Recherche zusagen',
          rep: 4,
          politicalSupport: 5,
          desc: 'Du hast eine Sachprüfung angestoßen.',
        },
        {
          label: 'Die Fragen ignorieren',
          rep: -4,
          politicalSupport: -6,
          desc: 'Deine Zustimmung ist gesunken.',
        },
      ],
    });
  return adult;
}
const oldApplyEvent = applyEvent;
applyEvent = function (life, i) {
  const o = life.event?.opts[i];
  if (!o) return;
  oldApplyEvent(life, i);
  if (o.sub) {
    life.school.scores[o.sub] = clamp(life.school.scores[o.sub] + o.delta);
    life.edu = meanScore(life);
  }
  if (o.schoolRep) life.school.reputation = clamp(life.school.reputation + o.schoolRep);
  if (o.teacher) {
    const p = life.school.teachers.find((x) => x.id === o.teacher);
    if (p) p.relation = clamp(p.relation + o.relationship);
  }
  if (o.mate) {
    const p = life.school.classmates.find((x) => x.id === o.mate);
    if (p) p.relation = clamp(p.relation + o.relationship);
  }
  if (o.club && life.school.clubs[o.club])
    life.school.clubs[o.club].performance = clamp(life.school.clubs[o.club].performance + o.clubDelta);
  if (o.jobPerformance && life.job) life.job.performance = clamp(life.job.performance + o.jobPerformance);
  if (o.studyPerformance && life.study)
    life.study.performance = clamp((life.study.performance ?? life.edu) + o.studyPerformance);
  if (o.politicalSupport) life.politics.support = clamp(life.politics.support + o.politicalSupport);
  life.event = life.eventQueue?.shift() || null;
};
eventModal = function () {
  const e = s.event;
  if (!e) return;
  modal(
    e.title,
    '<span class="pill green">Entscheidung · ' +
      s.age +
      ' Jahre' +
      (s.eventQueue?.length ? ' · Noch ' + s.eventQueue.length + ' danach' : '') +
      '</span><p>' +
      esc(e.text) +
      '</p><div>' +
      e.opts
        .map(
          (o, i) => '<button class="option" onclick="resolveEvent(' + i + ')">' + esc(o.label) + '</button>',
        )
        .join('') +
      '</div>',
    { locked: true },
  );
};
/* Expanded work relationships and performance actions. */
function ensureWorkContacts(life) {
  if (!life.job) return;
  if (life.workEmployer !== life.job.employer) {
    life.workEmployer = life.job.employer;
    life.workContacts = [];
  }
  if (life.workContacts.length) return;
  life.workContacts = Array.from({ length: 6 }, (_, i) => {
    const gender = i % 2 ? 'w' : 'm';
    return {
      id: id(),
      name: makeName(life.country, gender),
      gender,
      role: i === 0 ? 'Vorgesetzte/r' : 'Kollege/Kollegin',
      age: Math.max(20, life.age + rand(-6, 13)),
      relation: rand(42, 72),
    };
  });
}
const oldCareerView = careerView;
careerView = function () {
  ensureLife(s);
  if (s.job && tab === 'people') {
    return (
      heading('Arbeitsplatz', 'Deine Leistung und deine Beziehungen im Betrieb.') +
      tabs(
        [
          ['current', 'Arbeit'],
          ['people', 'Kollegen'],
          ['jobs', 'Stellenmarkt'],
          ['study', 'Universität'],
          ['training', 'Ausbildung'],
        ],
        'current',
      ) +
      '<div class="card"><h2>Dein Team</h2><p class="muted" style="margin:5px 0 15px">' +
      esc(s.job.employer) +
      '</p><div class="list">' +
      s.workContacts
        .map(
          (p) =>
            '<button class="school-person" onclick="workPersonModal(\'' +
            p.id +
            '\')"><span class="item-icon">' +
            (p.gender === 'w' ? '👩' : '👨') +
            '</span><div><h3>' +
            esc(p.name) +
            '</h3><p class="small">' +
            esc(p.role) +
            ' · ' +
            p.age +
            ' Jahre</p>' +
            meter('Beziehung', p.relation) +
            '</div><span class="pill">Ansehen</span></button>',
        )
        .join('') +
      '</div></div>'
    );
  }
  let html = oldCareerView();
  if ((!tab || tab === 'current') && s.age >= 6 && s.age < 18) {
    html =
      heading('Karriere & Bildung', 'Plane deine Zukunft.') +
      tabs(
        [
          ['current', 'Aktuell'],
          ['study', 'Universität'],
          ['training', 'Ausbildung'],
          ['jobs', 'Stellenmarkt'],
        ],
        'current',
      ) +
      '<div class="card"><h2>Deine Schulzeit</h2><p class="muted" style="margin:8px 0 15px">Dein Schulbereich wurde erweitert. Dort findest du Noten, Klassenkameraden, Lehrer, AGs und Klassensprecherwahlen.</p>' +
      btn('🏫 Schule öffnen', "go('school')", 'primary') +
      '</div>';
  }
  if ((!tab || tab === 'current') && s.job) {
    const j = jobInfo(s);
    html +=
      '<div class="card"><div class="section-title"><h2>Dein Arbeitsplatz</h2><span class="pill">' +
      esc(s.job.employer) +
      '</span></div>' +
      meter('Arbeitsleistung', s.job.performance) +
      meter('Beziehung zur Führungskraft', s.workContacts[0]?.relation ?? 50) +
      '<div class="metric-grid">' +
      metric('Berufserfahrung', s.job.years + ' Jahre') +
      metric('Nächste Stufe', esc(j.levels[s.job.level + 1] || 'Höchste Stufe')) +
      '</div><div class="list">' +
      row(
        '👥',
        'Kollegen & Vorgesetzte',
        'Beziehungen aufbauen und mit deinem Team arbeiten.',
        "go('career','people')",
        'Öffnen',
      ) +
      row(
        '📋',
        'Ein Projekt übernehmen',
        'Du entscheidest, wie du die Arbeit organisierst.',
        'workScenario()',
        'Beginnen',
        !!s.used.workScenario,
      ) +
      row(
        '💬',
        'Mitarbeitergespräch',
        'Feedback einholen und Ziele vereinbaren.',
        "workPersonModal('" + s.workContacts[0]?.id + "')",
        'Gespräch',
      ) +
      '</div></div>';
  }
  if ((!tab || tab === 'current') && s.study) {
    s.study.performance ??= s.edu;
    html +=
      '<div class="card"><h2>Studien- und Ausbildungsalltag</h2><div style="margin:14px 0">' +
      meter('Leistung', s.study.performance) +
      meter('Fortschritt', Math.round((s.study.progress / studyInfo(s).years) * 100)) +
      '</div>' +
      row(
        '📚',
        'Prüfung vorbereiten',
        'Entscheide, wie du eine Prüfung angehst.',
        'studyScenario()',
        'Beginnen',
        !!s.used.studyScenario,
      ) +
      '</div>';
  }
  return html;
};
function workPersonModal(pid) {
  const p = s.workContacts.find((x) => x.id === pid);
  if (!p || !s.job) return;
  modal(
    p.name,
    '<div class="detail-card"><h3>' +
      esc(p.role) +
      '</h3><p>' +
      esc(s.job.employer) +
      '</p>' +
      meter('Beziehung', p.relation) +
      '</div><div class="list">' +
      row(
        '💬',
        'Gespräch führen',
        'Stärke die Zusammenarbeit.',
        "workTalk('" + pid + "','talk')",
        'Reden',
        !!s.used['worktalk' + pid],
      ) +
      row(
        '🤝',
        'Gemeinsame Aufgabe',
        'Teilt die Arbeit sinnvoll auf.',
        "workTalk('" + pid + "','task')",
        'Arbeiten',
        !!s.used['worktask' + pid],
      ) +
      row(
        '📋',
        'Feedback einholen',
        'Verbessere deine Arbeitsleistung.',
        "workTalk('" + pid + "','feedback')",
        'Fragen',
        !!s.used['workfeedback' + pid],
      ) +
      '</div>',
  );
}
function workTalk(pid, k) {
  const p = s.workContacts.find((x) => x.id === pid);
  if (!p || !s.job || s.used['work' + k + pid]) return;
  const prompts = {
    talk: [
      'Aktiv zuhören und gemeinsame Themen finden.',
      'Freundlich über die Arbeit sprechen.',
      'Das Gespräch ohne Rücksicht dominieren.',
    ],
    task: [
      'Aufgaben abstimmen, zuverlässig erledigen und Hilfe anbieten.',
      'Jeder übernimmt einen klaren Teil.',
      'Die Arbeit komplett anderen überlassen.',
    ],
    feedback: [
      'Konkrete Rückmeldung einholen und umsetzen.',
      'Nach Ideen zur Verbesserung fragen.',
      'Kritik persönlich nehmen und abblocken.',
    ],
  };
  modal(
    'Gespräch · ' + p.name,
    '<p>Was möchtest du tun?</p>' +
      prompts[k]
        .map(
          (x, i) =>
            '<button class="option" onclick="resolveWorkTalk(\'' +
            pid +
            "','" +
            k +
            "'," +
            i +
            ')">' +
            x +
            '</button>',
        )
        .join(''),
  );
}
function resolveWorkTalk(pid, k, i) {
  const p = s.workContacts.find((x) => x.id === pid);
  if (!p || !s.job || s.used['work' + k + pid]) return;
  s.used['work' + k + pid] = 1;
  p.relation = clamp(p.relation + [12, 7, -8][i]);
  s.job.performance = clamp(s.job.performance + (k === 'talk' ? [3, 1, -1][i] : [10, 6, -5][i]));
  changeStat('rep', [3, 1, -2][i]);
  addLog(
    s,
    'Du hast mit ' + p.name + ' am Arbeitsplatz zusammengearbeitet.',
    'Beruf',
    i < 2 ? 'good' : 'normal',
  );
  forceClose();
  finish('Beziehung ' + ([12, 7, -8][i] > 0 ? '+' : '') + [12, 7, -8][i] + '%');
  workPersonModal(pid);
}
function workScenario() {
  if (!s.job || s.used.workScenario) return;
  modal(
    'Ein wichtiges Projekt',
    '<p>Du bekommst eine Aufgabe mit einer Deadline. Wie organisierst du das Projekt?</p>' +
      [
        'Planung erstellen, Meilensteine setzen und das Team einbeziehen.',
        'Direkt mit der Arbeit beginnen und den Fortschritt prüfen.',
        'Ohne Absprache alles bis zum letzten Tag aufschieben.',
      ]
        .map((a, i) => '<button class="option" onclick="resolveWorkScenario(' + i + ')">' + a + '</button>')
        .join(''),
  );
}
function resolveWorkScenario(i) {
  if (!s.job || s.used.workScenario) return;
  s.used.workScenario = 1;
  s.job.performance = clamp(s.job.performance + [15, 8, -10][i]);
  if (i === 0 && s.job.performance >= 80) {
    const bonus = Math.round(s.job.salary * 0.025);
    earn(s, bonus, 'Projektbonus');
    addLog(s, 'Du hast einen Projektbonus von ' + fmt(bonus) + ' erhalten.', 'Beruf', 'good');
  }
  changeStat('rep', [6, 3, -2][i]);
  addLog(s, 'Du hast ein Arbeitsprojekt bearbeitet.', 'Beruf', i < 2 ? 'good' : 'bad');
  forceClose();
  finish('Projekt abgeschlossen.');
}
function studyScenario() {
  if (!s.study || s.used.studyScenario) return;
  modal(
    'Prüfung vorbereiten',
    '<p>Eine wichtige Prüfung steht an. Wie lernst du?</p>' +
      [
        'Lernplan erstellen, Übungsaufgaben und Zusammenfassung einarbeiten.',
        'Mit Kommilitonen oder Auszubildenden gemeinsam lernen.',
        'Erst am Abend vor der Prüfung beginnen.',
      ]
        .map((a, i) => '<button class="option" onclick="resolveStudyScenario(' + i + ')">' + a + '</button>')
        .join(''),
  );
}
function resolveStudyScenario(i) {
  if (!s.study || s.used.studyScenario) return;
  s.used.studyScenario = 1;
  s.study.performance = clamp((s.study.performance ?? s.edu) + [15, 9, -7][i]);
  changeStat('edu', [6, 4, -2][i]);
  addLog(
    s,
    'Du hast eine Prüfung vorbereitet. Leistungsstand: ' + s.study.performance + '%.',
    'Bildung',
    i < 2 ? 'good' : 'normal',
  );
  forceClose();
  finish('Prüfung bearbeitet.');
}
const basePersonModal = personModal;
personModal = function (pid) {
  basePersonModal(pid);
  const p = s.family.find((x) => x.id === pid);
  if (!p) return;
  const m = document.querySelector('.modal');
  if (!m?.insertAdjacentHTML) return;
  m.insertAdjacentHTML(
    'beforeend',
    '<div class="divider"></div><div class="button-row">' +
      (p.alive
        ? btn('Gespräch führen', "familyConversation('" + pid + "')", 'primary', !!s.used['familytalk' + pid])
        : '') +
      btn('Name & Geschlecht ändern', "editFamilyPerson('" + pid + "')", 'secondary') +
      '</div>',
  );
};
function editFamilyPerson(pid) {
  const p = s.family.find((x) => x.id === pid);
  if (!p) return;
  modal(
    'Familienprofil bearbeiten',
    '<p>Passe den Namen oder das Geschlecht der fiktiven Person an.</p><div class="field"><label>Name</label><input id="editPersonName" maxlength="60" value="' +
      esc(p.name) +
      '"></div><div class="field"><label>Geschlecht</label><select id="editPersonGender"><option value="m"' +
      checked(p.gender === 'm') +
      '>Männlich</option><option value="w"' +
      checked(p.gender === 'w') +
      '>Weiblich</option><option value="x"' +
      checked(p.gender === 'x') +
      '>Divers</option></select></div>' +
      btn('Speichern', "saveFamilyPerson('" + pid + "')", 'primary'),
  );
}
function saveFamilyPerson(pid) {
  let p = s.family.find((x) => x.id === pid);
  if (!p) return;
  let n = $('#editPersonName').value.trim(),
    g = $('#editPersonGender').value;
  if (!n || !['m', 'w', 'x'].includes(g)) {
    toast('Bitte einen gültigen Namen eingeben.');
    return;
  }
  p.name = n;
  p.gender = g;
  p.customName = true;
  forceClose();
  finish('Familienprofil angepasst.');
  personModal(pid);
}
function familyConversation(pid) {
  const p = s.family.find((x) => x.id === pid && x.alive);
  if (!p || s.used['familytalk' + pid]) return;
  modal(
    'Gespräch mit ' + p.name,
    '<p>' +
      esc(p.name) +
      ' möchte wissen, wie es dir geht und was du in nächster Zeit vorhast.</p>' +
      [
        'Offen erzählen und auch nach den Gefühlen der anderen Person fragen.',
        'Über schöne gemeinsame Erinnerungen sprechen.',
        'Kurz antworten, weil du heute Ruhe brauchst.',
      ]
        .map(
          (x, i) =>
            '<button class="option" onclick="resolveFamilyConversation(\'' +
            pid +
            "'," +
            i +
            ')">' +
            x +
            '</button>',
        )
        .join(''),
  );
}
function resolveFamilyConversation(pid, i) {
  const p = s.family.find((x) => x.id === pid && x.alive);
  if (!p || s.used['familytalk' + pid]) return;
  s.used['familytalk' + pid] = 1;
  p.relation = clamp(p.relation + [13, 9, 2][i]);
  changeStat('happy', [6, 5, 1][i]);
  addLog(s, 'Du hast ein persönliches Gespräch mit ' + p.name + ' geführt.', 'Familie', 'good');
  forceClose();
  finish('Beziehung gestärkt.');
  personModal(pid);
}
const originalBuyModal = buyModal;
buyModal = function (t, i) {
  originalBuyModal(t, i);
  const a = (t === 'shop' ? PROPERTIES : VEHICLES)[i],
    m = document.querySelector('.modal');
  if (!a || s.age < 18 || !m?.insertAdjacentHTML) return;
  if (t === 'cars' && !s.license && i !== 5) return;
  m.insertAdjacentHTML(
    'beforeend',
    '<div class="divider"></div><p class="small">Du kannst vor dem Kauf das Angebot besichtigen und verhandeln.</p>' +
      btn('Angebot prüfen', "negotiateAsset('" + t + "'," + i + ')', 'secondary'),
  );
};
function negotiateAsset(t, i) {
  const a = (t === 'shop' ? PROPERTIES : VEHICLES)[i];
  if (!a) return;
  modal(
    'Besichtigung · ' + a.name,
    '<div class="detail-card">' +
      meter('Zustand', 88) +
      '<p>Listenpreis: ' +
      fmt(price(s, a.price)) +
      '</p></div><p>Wie möchtest du über den Preis verhandeln?</p>' +
      [
        'Vergleichspreise ansprechen und höflich einen Nachlass vorschlagen.',
        'Den Listenpreis akzeptieren.',
        'Einen extrem niedrigen Preis ohne Begründung fordern.',
      ]
        .map(
          (x, j) =>
            '<button class="option" onclick="assetOffer(\'' +
            t +
            "'," +
            i +
            ',' +
            j +
            ')">' +
            x +
            '</button>',
        )
        .join(''),
  );
}
function assetOffer(t, i, j) {
  const a = (t === 'shop' ? PROPERTIES : VEHICLES)[i];
  if (!a) return;
  if (j === 2) {
    modal(
      'Verhandlung gescheitert',
      '<p>Der Verkäufer hat deinen Vorschlag abgelehnt.</p>' +
        btn('Zum Angebot', "buyModal('" + t + "'," + i + ')'),
    );
    return;
  }
  const discount = j === 0 ? 0.05 : 0,
    full = Math.round(price(s, a.price) * (1 - discount));
  modal(
    'Neues Angebot',
    '<div class="metric-grid">' +
      metric('Listenpreis', fmt(price(s, a.price))) +
      metric('Dein Kaufpreis', fmt(full)) +
      '</div><p>' +
      (discount ? 'Der Verkäufer akzeptiert 5% Nachlass.' : 'Der Verkäufer bleibt beim Listenpreis.') +
      '</p>' +
      btn('Angebot annehmen', "confirmOffer('" + t + "'," + i + ',' + j + ')', 'primary', s.cash < full),
  );
}
function confirmOffer(t, i, j) {
  const a = (t === 'shop' ? PROPERTIES : VEHICLES)[i];
  if (!a || s.age < 18 || (t === 'cars' && !s.license && i !== 5)) return;
  const value = Math.round(price(s, a.price) * (j === 0 ? 0.95 : 1));
  if (s.cash < value) return;
  spend(s, value, 'Kauf ' + a.name);
  s.assets.push({
    id: id(),
    name: a.name,
    icon: a.icon,
    kind: t === 'shop' ? 'house' : 'car',
    purchase: value,
    value: price(s, a.price),
    maintenance: price(s, a.maintenance),
    city: s.city,
    age: 0,
  });
  s.allTimeAssets++;
  changeStat('happy', 4);
  addLog(
    s,
    'Du hast ' + a.name + ' nach einer Verhandlung für ' + fmt(value) + ' gekauft.',
    'Besitz',
    'good',
  );
  forceClose();
  go('money', 'assets');
  finish('Kauf abgeschlossen.');
}
const baseActivityView = activityView;
activityView = function () {
  const html = baseActivityView();
  if (!hasSchool()) return html;
  const clubCard =
    '<div class="card"><div class="section-title"><h2>Schul-AGs & Aktivitäten</h2><span class="pill green">' +
    Object.values(s.school.clubs).filter((x) => x.member).length +
    ' AGs</span></div><p class="muted" style="margin:5px 0 15px">Tritt dem Schulchor, der Theater-AG, dem Sportverein oder einer anderen AG bei. Bewerbungen, Proben und Auftritte werden bewertet.</p>' +
    btn('Schul-AGs öffnen', "go('school','clubs')", 'primary') +
    '</div>';
  const start = html.indexOf('<div class="card">');
  return start >= 0 ? html.slice(0, start) + clubCard + html.slice(start) : html;
};
const baseGrade = grade;
grade = function (life) {
  return life.school?.scores && life.age >= 6 ? schoolAverage(life) : baseGrade(life);
};
const baseResetGame = resetGame;
resetGame = function () {
  setupAppearance = null;
  baseResetGame();
};
const baseRender = render;
render = function () {
  if (s) {
    ensureLife(s);
    save();
  }
  baseRender();
};
if (s) ensureLife(s);
