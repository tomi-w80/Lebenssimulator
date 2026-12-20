/* Each university degree has a curriculum, academic performance and a distinct career path. */
const ACADEMIC_TRACKS = {
  teacher: {
    name: 'Lehramt am Gymnasium',
    degree: 'Lehramtsabschluss',
    years: [
      ['Grundlagen der Pädagogik', 'Fachwissenschaft I', 'Schulpraktikum'],
      ['Fachdidaktik', 'Lernpsychologie', 'Fachwissenschaft II'],
      ['Unterrichtsplanung', 'Leistungsbewertung', 'Schulpraxis'],
      ['Vertiefung beider Fächer', 'Inklusion & Klassenleitung', 'Unterrichtspraktikum'],
      ['Abschlussarbeit', 'Mündliche Prüfung', 'Abschlussprüfung'],
    ],
    questions: [
      [
        'Ein Kind versteht die Aufgabe nicht. Wie reagierst du?',
        ['Die Lösung vorsagen', 'Die Aufgabe mit einem neuen Beispiel erklären', 'Das Kind ignorieren'],
        1,
      ],
      [
        'Wie stellst du fest, ob Lernende den Stoff verstanden haben?',
        [
          'Nur auf die Anwesenheit achten',
          'Eine Rückmeldung oder kurze Übung einplanen',
          'Keine Fragen zulassen',
        ],
        1,
      ],
      [
        'Was ist ein sinnvolles Lernziel?',
        [
          'Ein beobachtbares Können beschreiben',
          'Die Länge des Unterrichts festlegen',
          'Nur die Seitenzahl nennen',
        ],
        0,
      ],
      [
        'Wie bereitest du eine faire Bewertung vor?',
        [
          'Bewertungskriterien vorher festlegen',
          'Nach Sympathie bewerten',
          'Die Kriterien nachträglich ändern',
        ],
        0,
      ],
      [
        'Worauf achtest du bei einer Abschlussarbeit?',
        [
          'Nur auf die Seitenzahl',
          'Nachvollziehbare Quellen und Argumentation',
          'Möglichst viele Zitate ohne Kontext',
        ],
        1,
      ],
    ],
  },
  law: {
    name: 'Jura · Rechtswissenschaften',
    degree: 'Juristischer Hochschulabschluss',
    years: [
      ['Einführung in die Rechtswissenschaft', 'Zivilrecht', 'Staatsrecht'],
      ['Strafrecht', 'Verwaltungsrecht', 'Methodenlehre'],
      ['Vertragsrecht', 'Grundlagen des Prozessrechts', 'Fallbearbeitung'],
      ['Schwerpunktbereich', 'Juristisches Praktikum', 'Seminararbeit'],
      ['Examensvorbereitung', 'Abschlussklausuren', 'Mündliche Prüfung'],
    ],
    questions: [
      [
        'Was ist bei der juristischen Fallbearbeitung zuerst wichtig?',
        [
          'Den Sachverhalt sorgfältig erfassen',
          'Sofort eine Strafe festlegen',
          'Nur die eigene Meinung aufschreiben',
        ],
        0,
      ],
      [
        'Was kennzeichnet ein nachvollziehbares juristisches Gutachten?',
        [
          'Eine möglichst lange Wortwahl',
          'Prüfung der Voraussetzungen mit Begründung',
          'Eine Entscheidung ohne Argumente',
        ],
        1,
      ],
      [
        'Warum werden bei einer Falllösung Quellen angegeben?',
        [
          'Damit man die Begründung überprüfen kann',
          'Damit die Lösung länger wirkt',
          'Quellen sind grundsätzlich unwichtig',
        ],
        0,
      ],
      [
        'Wie gehst du mit einem widersprüchlichen Sachverhalt um?',
        [
          'Details ohne Prüfung erfinden',
          'Nur eine Meinung akzeptieren',
          'Unklarheiten erkennen und begründet abwägen',
        ],
        2,
      ],
      [
        'Was gehört zu einer überzeugenden Abschlussprüfung?',
        [
          'Strukturierte Argumentation und sorgfältige Prüfung',
          'Nur auswendig gelernte Begriffe',
          'Eine unbegründete Schlussfolgerung',
        ],
        0,
      ],
    ],
  },
  politics: {
    name: 'Politikwissenschaft',
    degree: 'Bachelor Politikwissenschaft',
    years: [
      ['Politische Theorie', 'Vergleich politischer Systeme', 'Methoden der Sozialforschung'],
      ['Internationale Beziehungen', 'Parlamentarismus', 'Politische Ökonomie'],
      ['Policy-Analyse', 'Forschungsprojekt', 'Bachelorarbeit'],
    ],
    questions: [
      [
        'Was ist bei einem Vergleich politischer Systeme sinnvoll?',
        ['Nur ein Land betrachten', 'Vergleichbare Kriterien festlegen', 'Nur Vorurteile sammeln'],
        1,
      ],
      [
        'Was macht eine empirische Untersuchung aussagekräftig?',
        ['Belege und nachvollziehbare Methoden', 'Nur ein Bauchgefühl', 'Die gewünschte Antwort vorgeben'],
        0,
      ],
      [
        'Wie beurteilst du eine politische Maßnahme wissenschaftlich?',
        [
          'Ausschließlich nach Sympathie',
          'Evidenz, Ziele und Folgen untersuchen',
          'Nur die Überschrift lesen',
        ],
        1,
      ],
    ],
  },
};
const ACADEMIC_JOBS = [
  {
    id: 'legal-advisor',
    name: 'Juristische/r Referent/in',
    icon: '📑',
    salary: 52500,
    requires: ['law'],
    levels: ['Referent/in', 'Senior-Referent/in', 'Leitung Rechtsabteilung'],
  },
  {
    id: 'political-scientist',
    name: 'Politikwissenschaftler/in',
    icon: '📊',
    salary: 46500,
    requires: ['politics'],
    levels: ['Wissenschaftliche/r Mitarbeiter/in', 'Projektleitung', 'Forschungsleitung'],
  },
  {
    id: 'parliament-assistant',
    name: 'Parlamentarische/r Mitarbeiter/in',
    icon: '🏛️',
    salary: 44000,
    requires: ['politics', 'law'],
    levels: ['Mitarbeiter/in', 'Fachreferent/in', 'Büroleitung'],
  },
  {
    id: 'public-administration',
    name: 'Referent/in öffentliche Verwaltung',
    icon: '🏢',
    salary: 47000,
    requires: ['politics', 'law'],
    levels: ['Referent/in', 'Senior-Referent/in', 'Referatsleitung'],
  },
];
for (const j of ACADEMIC_JOBS) if (!JOBS.some((x) => x.id === j.id)) JOBS.push(j);
function academicTrack(info) {
  return (
    ACADEMIC_TRACKS[info.id] || {
      name: info.name,
      degree: info.name + ' – Hochschulabschluss',
      years: Array.from({ length: info.years }, (_, i) =>
        i === info.years - 1
          ? ['Vertiefungsseminar', 'Abschlussarbeit', 'Abschlussprüfung']
          : ['Fachgrundlagen ' + (i + 1), 'Praxisseminar', 'Fachprüfung'],
      ),
      questions: [
        [
          'Wie bereitest du ein wissenschaftliches Referat vor?',
          [
            'Ungeprüfte Behauptungen übernehmen',
            'Verlässliche Quellen auswerten und Ergebnisse begründen',
            'Nur die Überschrift lesen',
          ],
          1,
        ],
      ],
    }
  );
}
function academicState(l) {
  const a = l.study;
  if (a?.kind !== 'university') return null;
  a.academic ??= {
    performance: clamp(Math.round(l.edu * 0.7 + 25)),
    records: [],
    credits: a.progress * 60,
    exams: [],
    practice: 0,
  };
  return a.academic;
}
const oldEnsureAcademic = ensureLife;
ensureLife = function (l) {
  oldEnsureAcademic(l);
  if (l?.study?.kind === 'university') academicState(l);
};
function academicGrade(n) {
  return (1 + ((100 - clamp(n)) * 3) / 55).toFixed(1).replace('.', ',');
}
function academicScore(l) {
  const a = academicState(l);
  return clamp(Math.round(a.performance * 0.7 + l.edu * 0.3));
}
function advanceAcademicYear(l) {
  const d = l.study,
    info = studyInfo(l),
    a = academicState(l);
  if (!info || !a) return;
  const score = academicScore(l),
    passed = score >= 45;
  const expense = studyAnnualCost(l, 'university');
  if (expense > 0) spend(l, expense, 'Bildungskosten');
  a.records.push({
    year: d.progress + 1,
    age: l.age,
    score,
    passed,
    credits: passed ? 60 : 0,
    exam: a.exams.find((e) => e.year === d.progress + 1 && e.age === l.age - 1)?.correct ?? null,
  });
  if (!passed) {
    a.performance = clamp(a.performance + 6);
    addLog(
      l,
      'Du hast die Anforderungen im ' +
        (d.progress + 1) +
        '. Studienjahr noch nicht erfüllt. Du kannst es wiederholen.',
      'Bildung',
      'bad',
    );
    return;
  }
  d.progress++;
  a.credits = d.progress * 60;
  l.edu = clamp(l.edu + 3);
  a.performance = clamp(a.performance - 4);
  addLog(
    l,
    'Du hast Studienjahr ' +
      d.progress +
      ' von ' +
      info.years +
      ' bestanden (60 Leistungspunkte, Note ' +
      academicGrade(score) +
      ').',
    'Bildung',
    'good',
  );
  if (d.progress >= info.years) {
    const successful = a.records.filter((r) => r.passed),
      avg = Math.round(successful.reduce((n, r) => n + r.score, 0) / successful.length);
    l.degrees.push({
      id: info.id,
      name: info.name,
      year: birthYear(l),
      age: l.age,
      subjects: d.subjects || [],
      grade: academicGrade(avg),
      institution: d.institution || 'Universität ' + l.city,
      credits: a.credits,
      qualification: academicTrack(info).degree,
    });
    if (info.skill) l.skills[info.skill] = clamp(l.skills[info.skill] + 30);
    addLog(
      l,
      'Du hast ' +
        info.name +
        (d.subjects?.length ? ' (' + d.subjects.join(' & ') + ')' : '') +
        ' mit der Abschlussnote ' +
        academicGrade(avg) +
        ' erfolgreich abgeschlossen. Passende Berufe sind jetzt freigeschaltet.',
      'Bildung',
      'good',
    );
    l.study = null;
  }
}
function universityReady() {
  return (
    s.age >= 18 &&
    s.school.finished &&
    !s.study &&
    !s.job &&
    !s.retired &&
    s.politics.rank < 2 &&
    !s.politics.paid
  );
}
function academicTabs() {
  return tabs(
    [
      ['current', 'Übersicht'],
      ['study', 'Universität'],
      ['campus', 'Campus'],
      ['graduatejobs', 'Fachberufe'],
      ['training', 'Ausbildung'],
      ['jobs', 'Stellenmarkt'],
    ],
    'current',
  );
}
function universityPage() {
  const ready = universityReady();
  return (
    heading('Universität', 'Wähle Studienort, Fachrichtung und deinen späteren Beruf.') +
    academicTabs() +
    (s.study?.kind === 'university'
      ? '<div class="card"><h2>Dein aktuelles Studium</h2>' +
        careerMenuBtn(
          '🎓',
          esc(studyInfo(s).name),
          'Zum Studienplan, zu Prüfungen und Praktika',
          "go('career','campus')",
        ) +
        '</div>'
      : '') +
    '<div class="card"><div class="section-title"><h2>Studienangebot</h2><span class="pill">' +
    STUDIES.length +
    ' Studiengänge</span></div><div class="tuition-banner"><b>' +
    fmt(studyAnnualCost(s)) +
    ' Studiengebühren pro Jahr im Spiel</b><span>Lebenshaltungskosten werden weiterhin berechnet.</span></div>' +
    (!ready
      ? '<p class="small">Für eine Bewerbung brauchst du einen Schulabschluss, ein Alter ab 18 und einen freien Vollzeit-Studienplatz ohne laufenden Beruf.</p>'
      : '') +
    '<div class="academic-programs">' +
    STUDIES.map((info) => {
      const tr = academicTrack(info),
        available = ready && s.edu >= (info.min || 0),
        jobs = JOBS.filter((j) => j.requires?.includes(info.id)).map((j) => j.name);
      return (
        '<article class="academic-program"><div class="club-heading"><span class="item-icon">' +
        info.icon +
        '</span><div><h3>' +
        esc(tr.name) +
        '</h3><p class="muted">' +
        info.years +
        ' Jahre · ' +
        esc(tr.degree) +
        '</p></div></div><p>' +
        esc(info.desc) +
        '</p>' +
        meter('Deine Bildung · Voraussetzung ' + info.min + '%', s.edu) +
        '<small>' +
        esc(jobs.slice(0, 3).join(' · ') || 'Künstlerische Karriere und passende Fachberufe') +
        '</small><div class="button-row">' +
        btn('Studienplan', "academicProgramModal('" + info.id + "')", 'secondary') +
        btn(
          available ? 'Bewerben' : 'Voraussetzungen prüfen',
          "studyModal('" + info.id + "','study')",
          'primary',
          !available,
        ) +
        '</div></article>'
      );
    }).join('') +
    '</div></div>'
  );
}
function academicProgramModal(id) {
  const info = STUDIES.find((x) => x.id === id);
  if (!info) return;
  const tr = academicTrack(info);
  modal(
    tr.name,
    '<div class="detail-card"><h3>' +
      esc(tr.degree) +
      '</h3><p>' +
      info.years +
      ' Studienjahre · ' +
      fmt(studyAnnualCost(s)) +
      ' / Jahr</p></div>' +
      tr.years
        .map(
          (modules, i) =>
            '<div class="academic-year"><b>' +
            (i + 1) +
            '. Studienjahr</b><span>' +
            esc(modules.join(' · ')) +
            '</span></div>',
        )
        .join('') +
      '<p class="small">Die Studiengänge und Berufswege sind für die Simulation vereinfacht.</p>' +
      btn(
        'Zur Bewerbung',
        "studyModal('" + id + "','study')",
        'primary',
        !universityReady() || s.edu < info.min,
      ),
  );
}
function campusPage() {
  if (s.study?.kind !== 'university')
    return (
      heading('Campus', 'Dein Studienalltag') +
      academicTabs() +
      '<div class="card"><p>Du bist noch nicht an einer Universität eingeschrieben.</p>' +
      btn('Studiengänge ansehen', "go('career','study')", 'primary') +
      '</div>'
    );
  const d = s.study,
    info = studyInfo(s),
    tr = academicTrack(info),
    a = academicState(s),
    score = academicScore(s),
    exam = a.exams.find((e) => e.year === d.progress + 1 && e.age === s.age);
  return (
    heading('Dein Campus', esc(d.institution || 'Universität ' + s.city)) +
    academicTabs() +
    '<div class="card academic-overview"><div class="section-title"><h2>' +
    info.icon +
    ' ' +
    esc(tr.name) +
    '</h2><span class="pill green">' +
    (d.progress + 1) +
    '. Studienjahr</span></div>' +
    (d.subjects?.length ? '<p>' + esc(d.subjects.join(' & ')) + '</p>' : '') +
    meter('Studienleistung', score) +
    meter('Studienfortschritt', Math.round((d.progress / info.years) * 100)) +
    '<div class="metric-grid">' +
    metric('Leistungspunkte', a.credits + ' / ' + info.years * 60) +
    metric('Aktuelle Note', score >= 45 ? academicGrade(score) : 'Nicht bestanden') +
    metric('Gebühren / Jahr', fmt(studyAnnualCost(s))) +
    metric('Reststudienzeit', info.years - d.progress + ' Jahre') +
    '</div></div>' +
    '<div class="card"><h2>Dein Studienalltag</h2><div class="activity-menu">' +
    careerMenuBtn(
      '📖',
      'Vorlesung & Lernen',
      'Studienleistung verbessern · max. 3× pro Jahr',
      "academicAction('learn')",
      (s.used.academicLearn || 0) >= 3,
    ) +
    careerMenuBtn(
      '👥',
      'Lerngruppe',
      'Gemeinsam lernen und Kontakte knüpfen',
      "academicAction('group')",
      !!s.used.academicGroup,
    ) +
    careerMenuBtn(
      '🧪',
      'Praktikum',
      'Praxiserfahrung und 700 € Spielvergütung',
      "academicAction('practice')",
      !!s.used.academicPractice,
    ) +
    careerMenuBtn(
      '📝',
      'Modulprüfung',
      exam
        ? (exam.correct ? 'Bestanden' : 'Nicht bestanden') + ' · ' + exam.score + '% Prüfungsleistung'
        : 'Bearbeite eine Frage zum aktuellen Studienjahr',
      'academicExam()',
      !!exam,
    ) +
    '</div><p class="small">Beim Jahreswechsel brauchst du mindestens 45 % Studienleistung. Sonst wiederholst du das Studienjahr.</p></div>' +
    '<div class="card"><h2>Studienplan</h2>' +
    tr.years
      .map(
        (mods, i) =>
          '<div class="academic-year ' +
          (i === d.progress ? 'academic-active' : '') +
          '"><b>' +
          (i < d.progress ? '✓ ' : i === d.progress ? '→ ' : '') +
          (i + 1) +
          '. Studienjahr</b><span>' +
          esc(mods.join(' · ')) +
          '</span></div>',
      )
      .join('') +
    (a.records.length
      ? '<h3 style="margin-top:16px">Zeugnisübersicht</h3>' +
        a.records
          .map(
            (r) =>
              '<div class="academic-year"><b>' +
              r.year +
              '. Jahr · Alter ' +
              r.age +
              '</b><span>' +
              (r.passed ? 'Bestanden · Note ' + academicGrade(r.score) : 'Wiederholung erforderlich') +
              '</span></div>',
          )
          .join('')
      : '') +
    btn('Studium abbrechen', 'quitStudyModal()', 'danger') +
    '</div>'
  );
}
function academicAction(k) {
  const a = academicState(s);
  if (!a) return;
  const key = { learn: 'academicLearn', group: 'academicGroup', practice: 'academicPractice' }[k],
    max = k === 'learn' ? 3 : 1;
  if (!key || (s.used[key] || 0) >= max) return;
  s.used[key] = (s.used[key] || 0) + 1;
  const gain = { learn: 8, group: 6, practice: 8 }[k];
  a.performance = clamp(a.performance + gain);
  s.edu = clamp(s.edu + 2);
  if (k === 'group') {
    s.skills.social = clamp(s.skills.social + 4);
    s.happy = clamp(s.happy + 3);
  }
  if (k === 'practice') {
    a.practice++;
    earn(s, price(s, 700), 'Studienpraktikum');
    s.rep = clamp(s.rep + 3);
  }
  addLog(
    s,
    {
      learn: 'Du hast Vorlesungen besucht und die Studieninhalte vertieft.',
      group: 'Du hast an einer Lerngruppe teilgenommen.',
      practice: 'Du hast ein fachbezogenes Praktikum absolviert.',
    }[k],
    'Bildung',
    'good',
  );
  finish('Studienleistung verbessert.');
}
function academicExam() {
  const a = academicState(s);
  if (!a || a.exams.some((e) => e.year === s.study.progress + 1 && e.age === s.age)) return;
  const q = academicTrack(studyInfo(s)).questions;
  const question = q[s.study.progress % q.length];
  modal(
    'Modulprüfung',
    '<div class="detail-card"><h3>' +
      esc(question[0]) +
      '</h3><p>Wähle deine Antwort.</p></div>' +
      question[1]
        .map(
          (x, i) => '<button class="option" onclick="academicExamResult(' + i + ')">' + esc(x) + '</button>',
        )
        .join(''),
  );
}
function academicExamResult(i) {
  const a = academicState(s);
  if (!a || a.exams.some((e) => e.year === s.study.progress + 1 && e.age === s.age)) return;
  const q = academicTrack(studyInfo(s)).questions,
    correct = i === q[s.study.progress % q.length][2];
  a.exams.push({ year: s.study.progress + 1, age: s.age, correct, score: correct ? 95 : 30 });
  a.performance = clamp(a.performance + (correct ? 12 : -8));
  addLog(
    s,
    correct
      ? 'Du hast die Modulprüfung bestanden!'
      : 'Du hast die Modulprüfung nicht bestanden. Du kannst weiter lernen.',
    'Bildung',
    correct ? 'good' : 'bad',
  );
  forceClose();
  finish(correct ? 'Prüfung bestanden!' : 'Weiterlernen lohnt sich.');
}
function qualifiedCareerPage() {
  const degrees = s.degrees.filter((d) => STUDIES.some((x) => x.id === d.id));
  return (
    heading('Berufe nach dem Studium', 'Bewerbe dich mit deinen erworbenen Qualifikationen.') +
    academicTabs() +
    (!degrees.length
      ? '<div class="card"><h2>Du hast noch keinen Hochschulabschluss.</h2><p class="muted">Schließe ein Studium ab, um Fachberufe freizuschalten.</p>' +
        btn('Universität', "go('career','study')", 'primary') +
        '</div>'
      : '') +
    degrees
      .map((d) => {
        const info = STUDIES.find((x) => x.id === d.id),
          tr = academicTrack(info),
          jobs = JOBS.filter(
            (j) =>
              (j.requires?.includes(d.id) ||
                (d.id === 'acting' && j.id === 'actor') ||
                (d.id === 'music' && j.id === 'singer')) &&
              hasQualification(s, j),
          );
        return (
          '<div class="card"><div class="section-title"><h2>' +
          info.icon +
          ' ' +
          esc(tr.name) +
          '</h2><span class="pill green">Abgeschlossen</span></div><p class="muted">' +
          esc(d.institution || 'Universität') +
          (d.grade ? ' · Note ' + d.grade : '') +
          (d.subjects?.length ? ' · ' + esc(d.subjects.join(' & ')) : '') +
          '</p><div class="activity-menu">' +
          jobs
            .map((j) =>
              careerMenuBtn(
                j.icon,
                esc(j.name),
                fmt(salary(s, j.id === 'teacher' ? 22000 : j.salary)) +
                  ' Jahresbrutto beim Einstieg · ' +
                  esc(j.levels[0]),
                "jobModal('" + j.id + "')",
                s.age < 18 || !!s.study || s.retired || s.politics.rank >= 2 || s.politics.paid,
              ),
            )
            .join('') +
          '</div>' +
          (d.id === 'politics'
            ? careerMenuBtn(
                '🏛️',
                'Politische Laufbahn',
                'Partei beitreten und für Mandate kandidieren',
                "go('politics')",
              )
            : '') +
          '<p class="small">Berufszugänge und Abschlüsse sind im Spiel vereinfacht.</p></div>'
        );
      })
      .join('')
  );
}
const oldCareerAcademic = careerView;
careerView = function () {
  const t = tab || 'current';
  if (t === 'study') return universityPage();
  if (t === 'campus') return campusPage();
  if (t === 'graduatejobs') return qualifiedCareerPage();
  let html = oldCareerAcademic();
  if (t === 'current' || t === 'jobs' || t === 'advice') {
    const block =
      (s.study?.kind === 'university'
        ? '<div class="card">' +
          careerMenuBtn(
            '🎓',
            'Mein Studium',
            'Studienleistung, Module, Prüfungen und Praktika',
            "go('career','campus')",
          ) +
          '</div>'
        : '') +
      (s.degrees.some((d) => STUDIES.some((x) => x.id === d.id))
        ? '<div class="card">' +
          careerMenuBtn(
            '🎓',
            'Stellen passend zu meinem Abschluss',
            'Abschlusszeugnis und freigeschaltete Berufe',
            "go('career','graduatejobs')",
          ) +
          '</div>'
        : '');
    if (block) {
      const i = html.indexOf('<div class="card');
      html = i >= 0 ? html.slice(0, i) + block + html.slice(i) : html + block;
    }
  }
  return html;
};
const priorAcademicJobModal = jobModal;
jobModal = function (jid) {
  const j = JOBS.find((x) => x.id === jid);
  if (!j || !j.requires?.some((id) => STUDIES.some((x) => x.id === id))) {
    priorAcademicJobModal(jid);
    return;
  }
  const d = s.degrees.find((d) => j.requires.includes(d.id));
  if (
    !d ||
    !hasQualification(s, j) ||
    s.study ||
    s.age < 18 ||
    s.retired ||
    s.politics.rank >= 2 ||
    s.politics.paid
  ) {
    toast('Für diese Stelle fehlt dir noch die passende Qualifikation oder Verfügbarkeit.');
    return;
  }
  const gross = salary(s, jid === 'teacher' ? 22000 : j.salary),
    net = netIncomeV11(s, gross);
  modal(
    'Bewerbung: ' + j.name,
    '<div class="detail-card"><h3>' +
      j.icon +
      ' ' +
      esc(j.name) +
      '</h3><p>Einstieg: ' +
      esc(j.levels[0]) +
      '</p><p>Qualifikation: ' +
      esc(d.name) +
      (d.subjects?.length ? ' · ' + esc(d.subjects.join(' & ')) : '') +
      '</p><div class="metric-grid">' +
      metric('Jahresbrutto', fmt(gross)) +
      metric('Monatsnetto (Spiel)', fmt(net / 12)) +
      '</div>' +
      (jid === 'teacher'
        ? '<p class="small">Du beginnst im Referendariat und kannst dich anschließend zur Lehrkraft und Schulleitung entwickeln.</p>'
        : '') +
      '</div><p>Wie bereitest du dich auf das Bewerbungsgespräch vor?</p>' +
      [
        'Ich informiere mich über den Arbeitgeber und bereite Beispiele vor.',
        'Ich spreche ehrlich über meine Stärken und Lernbereitschaft.',
        'Ich komme unvorbereitet und improvisiere.',
      ]
        .map(
          (l, i) => '<button class="option" onclick="applyJob(\'' + jid + "'," + i + ')">' + l + '</button>',
        )
        .join(''),
  );
};
