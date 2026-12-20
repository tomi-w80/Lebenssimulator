/* V23 | Family life, education, careers, fame and varied life events. */
const JOBS23 = [
  [
    'vet23',
    'Tierarzt/Tierärztin',
    '🐾',
    52000,
    ['vet23'],
    ['Praxisassistenz', 'Tierarzt/Tierärztin', 'Praxisleitung'],
  ],
  [
    'dentist23',
    'Zahnarzt/Zahnärztin',
    '🦷',
    78000,
    ['dentistry23'],
    ['Assistenz', 'Zahnarzt/Zahnärztin', 'Praxisleitung'],
  ],
  [
    'pharmacist23',
    'Apotheker/in',
    '💊',
    58000,
    ['pharmacy23'],
    ['Apotheker/in', 'Filialleitung', 'Apothekenleitung'],
  ],
  ['judge23', 'Richter/in', '⚖️', 68000, ['law'], ['Richter/in', 'Vorsitz', 'Gerichtsleitung']],
  [
    'diplomat23',
    'Diplomat/in',
    '🌐',
    58000,
    ['politics', 'law'],
    ['Referent/in', 'Botschaftsrat', 'Botschafter/in'],
  ],
  [
    'biologist23',
    'Biologe/Biologin',
    '🌱',
    45000,
    ['biology23'],
    ['Forschung', 'Projektleitung', 'Institutsleitung'],
  ],
  [
    'social23',
    'Sozialarbeiter/in',
    '🤝',
    41000,
    ['social23'],
    ['Fachkraft', 'Teamleitung', 'Einrichtungsleitung'],
  ],
  [
    'urban23',
    'Stadtplaner/in',
    '🏙️',
    48000,
    ['geography', 'architecture'],
    ['Planer/in', 'Projektleitung', 'Amtsleitung'],
  ],
  ['data23', 'Datenanalyst/in', '📊', 57000, ['cs', 'economy'], ['Analyst/in', 'Senior', 'Datenleitung']],
  [
    'train23',
    'Lokführer/in',
    '🚆',
    39000,
    ['train23'],
    ['Triebfahrzeugführer/in', 'Ausbilder/in', 'Betriebsleitung'],
  ],
  [
    'carpenter23',
    'Tischler/in',
    '🪚',
    33000,
    ['carpenter23'],
    ['Geselle/Gesellin', 'Fachkraft', 'Meister/in'],
  ],
  ['fire23', 'Feuerwehrkraft', '🚒', 42000, ['fire23'], ['Feuerwehrkraft', 'Gruppenleitung', 'Wachleitung']],
  [
    'hotel23',
    'Hotelmanagement',
    '🏨',
    42000,
    ['economy', 'hotel23'],
    ['Rezeption', 'Abteilungsleitung', 'Hoteldirektion'],
  ],
  ['garden23', 'Gärtner/in', '🌳', 29000, ['garden23'], ['Fachkraft', 'Meister/in', 'Betriebsleitung']],
];
for (const [id, name, icon, salary, requires, levels] of JOBS23)
  if (!JOBS.some((j) => j.id === id)) JOBS.push({ id, name, icon, salary, requires, levels });
for (const [id, name, icon, years, min] of [
  ['vet23', 'Tiermedizin', '🐾', 6, 70],
  ['dentistry23', 'Zahnmedizin', '🦷', 5, 73],
  ['pharmacy23', 'Pharmazie', '💊', 5, 65],
  ['biology23', 'Biologie', '🌱', 3, 50],
  ['social23', 'Soziale Arbeit', '🤝', 3, 44],
])
  STUDIES.push({ id, name, icon, years, min, desc: 'Studium mit Fachkursen, Praxis und Abschlussprüfung' });
for (const [id, name, icon, years] of [
  ['train23', 'Bahnbetrieb', '🚆', 3],
  ['carpenter23', 'Tischlerei', '🪚', 3],
  ['fire23', 'Feuerwehr-Ausbildung', '🚒', 3],
  ['hotel23', 'Hotelfach', '🏨', 3],
  ['garden23', 'Gartenbau', '🌳', 3],
])
  TRAINING.push({
    id,
    name,
    icon,
    years,
    desc: 'Berufspraxis und Abschlussprüfung im vereinfachten Spielmodell',
  });
function life23(l) {
  return (l.life23 ??= {
    familyEvents: [],
    custody: {},
    press: [],
    fans: 0,
    school: { type: '', fees: [], exam: null, scholarship: null },
    milestones: [],
  });
}
const LIFE_SCHOOL23 = [
  ['Öffentliches Gymnasium', 0],
  ['Privatschule', 12000],
  ['Internat', 26000],
  ['Musik- und Sportinternat', 30000],
];
function schoolOptions23() {
  const x = life23(s).school;
  modal(
    'Schulen, Internat & Abschluss',
    simpleMetrics([
      ['Schulform', x.type || s.school.schoolType || s.school.type],
      ['Notendurchschnitt', schoolAverage(s)],
      ['Abiturprüfung', x.exam ? x.exam.grade : 'Noch offen'],
      ['Stipendium', x.scholarship ? 'Bewilligt' : '—'],
    ]) +
      simpleGroup(
        'Schulwahl',
        LIFE_SCHOOL23.map((y, i) =>
          simpleItem(
            '🏫',
            y[0],
            y[1] ? 'Eltern / Familienstiftung: ' + fmt(price(s, y[1])) + ' pro Jahr' : 'Keine Schulgebühr',
            'switchSchool23(' + i + ')',
            !hasSchool() || !!s.used.transfer || (s.royal && i === 0),
          ),
        ),
      ) +
      simpleGroup('Leistungen', [
        simpleItem(
          '📚',
          'Nachhilfe',
          'Fach auswählen · verbessert Leistung',
          'tutorModal23()',
          !hasSchool() || !!s.used.tutor23,
        ),
        simpleItem(
          '📝',
          'Abiturprüfung',
          'Drei Fachfragen und Zeugnisnote',
          'examStart23()',
          s.age !== 17 || !!x.exam,
        ),
        simpleItem(
          '🎓',
          'Stipendium beantragen',
          'Für Studierende mit guten Noten',
          'scholarship23()',
          s.age < 18 || !!s.royal || !s.study || !!x.scholarship,
        ),
      ]) +
      btn('Schließen', 'closeModal()'),
  );
}
function familyFee23(l, amount, label) {
  let remaining = amount;
  const parents = l.family.filter((p) => p.alive && ['mother', 'father'].includes(p.role));
  for (const p of parents) {
    const pay = Math.min(remaining, Math.max(0, p.wealth));
    p.wealth -= pay;
    remaining -= pay;
  }
  addLog(
    l,
    label +
      ': ' +
      money(l, amount - remaining) +
      ' von den Eltern' +
      (remaining ? ' und ' + money(l, remaining) + ' aus dem fiktiven Förderfonds' : '') +
      '.',
    'Schule',
    'good',
  );
  return { amount, parentPaid: amount - remaining, fund: remaining, year: birthYear(l), age: l.age };
}
function chargeSchool23(l) {
  const x = life23(l).school,
    entry = LIFE_SCHOOL23.find((y) => y[0] === x.type);
  if (!l.alive || l.age < 6 || l.age >= 18 || !entry?.[1] || x.fees.some((y) => y.age === l.age)) return;
  const base = l.royal && l.school.private14 ? royalSchoolFeeV14(l) : 0,
    fee = Math.max(0, price(l, entry[1]) - base);
  if (fee) x.fees.push(familyFee23(l, fee, base ? 'Zusätzliche Internatsgebühr' : 'Schulgebühr'));
}
function switchSchool23(i) {
  const a = LIFE_SCHOOL23[i];
  if (!a || !hasSchool() || s.used.transfer || (s.royal && i === 0)) return;
  const x = life23(s).school;
  x.type = a[0];
  s.school.customName = a[0] + ' ' + s.city;
  s.school.schoolType = i === 0 ? 'Öffentlich' : 'Privat';
  s.schoolHistory.push({ age: s.age, name: s.school.customName, type: s.school.schoolType });
  s.used.transfer = 1;
  chargeSchool23(s);
  addLog(s, 'Du wechselst an ' + s.school.customName + '. Deine Noten bleiben erhalten.', 'Schule', 'good');
  forceClose();
  finish();
  schoolOptions23();
}
function tutorModal23() {
  if (!hasSchool() || s.used.tutor23) return;
  modal(
    'Nachhilfe',
    simpleGroup(
      'Fächer',
      subjectList().map((f) =>
        simpleItem(
          f.icon,
          f.name,
          'Ein Unterrichtspaket · ' + fmt(price(s, 450)),
          'tutor23(' + JSON.stringify(f.id) + ')',
        ),
      ),
    ) + btn('Zurück', 'schoolOptions23()'),
  );
}
function tutor23(fid) {
  if (!hasSchool() || !subjectList().some((f) => f.id === fid) || s.used.tutor23) return;
  s.used.tutor23 = 1;
  familyFee23(s, price(s, 450), 'Nachhilfe');
  setSubject(fid, 12);
  addLog(s, 'Nachhilfe verbessert ' + schoolSubject(fid).name + '.', 'Schule', 'good');
  forceClose();
  finish();
  schoolOptions23();
}
let exam23 = null;
function examStart23() {
  if (s.age !== 17 || life23(s).school.exam) return;
  const list = subjectList(s).slice();
  exam23 = {
    ids: Array.from({ length: 3 }, () => list.splice(rand(0, list.length - 1), 1)[0].id),
    answers: [],
  };
  examQuestion23();
}
function examQuestion23() {
  if (!exam23 || s.age !== 17) return;
  const i = exam23.answers.length,
    f = schoolSubject(exam23.ids[i]);
  if (!f) return;
  modal(
    'Abiturprüfung · ' + (i + 1) + ' / 3',
    '<p>' +
      esc(f.name) +
      '</p><h3>' +
      esc(f.q[0]) +
      '</h3>' +
      f.q[1]
        .map((x, j) => '<button class="option" onclick="examAnswer23(' + j + ')">' + esc(x) + '</button>')
        .join(''),
  );
}
function recordExam23(l, correct, total) {
  const score = clamp(Math.round(meanScore(l) * 0.7 + (correct / total) * 100 * 0.3)),
    grade = (1 + (100 - score) * 0.04).toFixed(2).replace('.', ',');
  life23(l).school.exam = { year: birthYear(l), grade, score, correct, total };
  l.edu = score;
  addLog(
    l,
    'Abiturprüfung: ' + correct + ' von ' + total + ' Fragen · Abschlussnote ' + grade + '.',
    'Bildung',
    'good',
  );
  return grade;
}
function examAnswer23(i) {
  if (!exam23 || s.age !== 17 || life23(s).school.exam) return;
  const f = schoolSubject(exam23.ids[exam23.answers.length]);
  if (!f || !Number.isInteger(i) || i < 0 || i >= f.q[1].length) return;
  exam23.answers.push(i === f.q[2] ? 1 : 0);
  if (exam23.answers.length < 3) {
    examQuestion23();
    return;
  }
  const grade = recordExam23(
    s,
    exam23.answers.reduce((n, x) => n + x, 0),
    3,
  );
  exam23 = null;
  forceClose();
  finish();
  modal(
    'Abiturprüfung',
    simpleMetrics([['Abschlussnote', grade]]) + btn('Schließen', 'closeModal()', 'primary'),
  );
}
function scholarship23() {
  const x = life23(s).school;
  if (s.age < 18 || s.royal || !s.study || x.scholarship || s.used.scholarship23) return;
  s.used.scholarship23 = 1;
  if ((x.exam?.score ?? s.edu) < 78) {
    toast('Für dieses Leistungsstipendium brauchst du mindestens 78 % Bildungsleistung.');
    return;
  }
  x.scholarship = { start: birthYear(s), study: s.study.id, annual: salary(s, 7200), paid: 0 };
  addLog(
    s,
    'Du erhältst ein Leistungsstipendium über ' + fmt(x.scholarship.annual) + ' pro Studienjahr.',
    'Bildung',
    'good',
  );
  forceClose();
  finish();
  schoolOptions23();
}
function familyCenter23() {
  const x = life23(s),
    kids = childList20(s),
    ex = s.family.filter((p) => p.alive && p.role === 'ex');
  modal(
    'Familienleben & Generationen',
    simpleMetrics([
      ['Kinder', kids.length],
      ['Enkelkinder', s.family.filter((p) => p.alive && p.role === 'grandchild').length],
      ['Familienereignisse', x.familyEvents.length],
    ]) +
      simpleGroup('Deine Familie', [
        simpleItem(
          '🎉',
          'Familientreffen organisieren',
          'Gemeinsames Fest mit Verwandten',
          'familyGather23()',
          !!s.used.familyGather23,
        ),
        simpleItem(
          '👶',
          'Familienplanung',
          'Geburt, Adoption und Kinderwunsch',
          'familyPlanningModal()',
          s.age < 18 || !adultsTogether(),
        ),
        simpleItem(
          '💍',
          'Hochzeiten & Enkelkinder',
          'Partner und Familien deiner Kinder',
          'familyHouseholdsModal20()',
        ),
      ]) +
      simpleGroup(
        'Kinder & Betreuung',
        kids.map((p) =>
          simpleItem(
            p.age < 18 ? '🧸' : '💼',
            p.name,
            (p.job || '') + ' · ' + p.age + ' Jahre' + (x.custody[p.id] ? ' · ' + x.custody[p.id].mode : ''),
            'childCareerModal23(' + JSON.stringify(p.id) + ')',
          ),
        ),
      ) +
      simpleGroup(
        'Familienchronik',
        x.familyEvents
          .slice(0, 12)
          .map((e) => '<div class="detail-card"><b>' + e.year + '</b><p>' + esc(e.title) + '</p></div>'),
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
function familyGather23() {
  if (!s.alive || s.used.familyGather23) return;
  const people = s.family.filter((p) => p.alive && p.role !== 'ex' && p.role !== 'friend');
  if (!people.length) return;
  const cost = s.age >= 18 ? price(s, Math.min(2000, people.length * 40)) : 0;
  if (s.cash < cost) return;
  s.used.familyGather23 = 1;
  if (cost) spend(s, cost, 'Familientreffen');
  for (const p of people) p.relation = clamp(p.relation + 12);
  s.happy = clamp(s.happy + 8);
  const msg = 'Du organisierst ein Familientreffen mit ' + people.length + ' Angehörigen.';
  life23(s).familyEvents.unshift({ year: birthYear(s), title: msg });
  addLog(s, msg, 'Familie', 'good');
  forceClose();
  finish();
  familyCenter23();
}
function childCareerModal23(pid) {
  const p = getPerson20(s, pid),
    x = life23(s);
  if (!p?.alive || p.role !== 'child') return;
  const c = x.custody[pid];
  modal(
    p.name,
    simpleMetrics([
      ['Alter', p.age + ' Jahre'],
      ['Ausbildung / Beruf', p.job || '—'],
      ['Jahreseinkommen', fmt(p.income || 0)],
      ['Vermögen', fmt(p.wealth || 0)],
    ]) +
      simpleGroup('Familienunterstützung', [
        simpleItem(
          '📚',
          'Ausbildung unterstützen',
          '1000 ' + currencyLabel(s) + ' aus dem eigenen Vermögen',
          'supportChild23(' + JSON.stringify(pid) + ')',
          s.age < 18 || p.age < 6 || p.age > 30 || s.cash < price(s, 1000) || !!s.used['support23' + pid],
        ),
        c && p.age < 18
          ? simpleItem(
              '🤝',
              'Betreuungsvereinbarung',
              c.mode + ' · gemeinsames Einverständnis',
              'custodyModal23(' + JSON.stringify(pid) + ')',
            )
          : '',
      ]) +
      btn('Zurück', 'familyCenter23()'),
  );
}
function supportChild23(pid) {
  const p = getPerson20(s, pid);
  if (
    !p?.alive ||
    p.role !== 'child' ||
    s.age < 18 ||
    p.age < 6 ||
    p.age > 30 ||
    s.used['support23' + pid] ||
    s.cash < price(s, 1000)
  )
    return;
  const a = price(s, 1000);
  spend(s, a, 'Ausbildungsunterstützung · ' + p.name);
  p.wealth += a;
  p.relation = clamp(p.relation + 10);
  p.education23 = clamp((p.education23 || 60) + 12);
  s.used['support23' + pid] = 1;
  addLog(s, 'Du unterstützt ' + p.name + ' bei der Ausbildung.', 'Familie', 'good');
  forceClose();
  finish();
  childCareerModal23(pid);
}
const CUSTODY23 = ['Gemeinsame Betreuung', 'Hauptwohnsitz bei dir', 'Hauptwohnsitz beim anderen Elternteil'];
function custodyModal23(pid) {
  const p = getPerson20(s, pid),
    c = life23(s).custody[pid];
  if (!p?.alive || p.age >= 18 || !c) return;
  modal(
    'Betreuung von ' + p.name,
    '<p>Fiktive einvernehmliche Familienregel. Der Kontakt zu beiden Eltern bleibt möglich.</p>' +
      simpleGroup(
        'Vereinbarung',
        CUSTODY23.map((m, i) =>
          simpleItem(
            '🤝',
            m,
            c.mode === m ? 'Aktuell' : 'Gemeinsam vereinbaren',
            'custodySet23(' + JSON.stringify(pid) + ',' + i + ')',
          ),
        ),
      ) +
      btn('Zurück', 'childCareerModal23(' + JSON.stringify(pid) + ')'),
  );
}
function custodySet23(pid, i) {
  const p = getPerson20(s, pid),
    c = life23(s).custody[pid];
  if (!p?.alive || p.age >= 18 || !c || !CUSTODY23[i]) return;
  c.mode = CUSTODY23[i];
  p.relation = clamp(p.relation + 2);
  addLog(s, 'Neue Betreuungsvereinbarung für ' + p.name + ': ' + c.mode + '.', 'Familie', 'good');
  forceClose();
  finish();
  childCareerModal23(pid);
}
const splitBase23 = breakUp;
breakUp = function () {
  const p = currentPartner(),
    was = s.married;
  splitBase23();
  if (was && p && !s.married) {
    const x = life23(s);
    for (const c of childList20(s).filter((c) => c.age < 18 && (!c.coParent || c.coParent === p.id)))
      x.custody[c.id] = { other: p.id, mode: CUSTODY23[0], year: birthYear(s) };
    finish();
  }
};
function careersFamily23(l) {
  for (const p of l.family.filter(
    (p) => p.alive && ['child', 'grandchild'].includes(p.role) && p.royalRank == null,
  )) {
    if (p.age < 6) {
      p.job = 'Kind';
      p.income = 0;
      continue;
    }
    if (p.age < 18) {
      p.job = 'Schüler/in';
      p.income = 0;
      p.education23 ??= rand(45, 90);
      continue;
    }
    if (!p.career23 && p.age >= 18 && p.age < 67) {
      const school = p.education23 ?? rand(45, 90),
        study = school >= 70 && rand(0, 100) < 65,
        job = pick(
          study
            ? JOBS.filter((j) => j.requires?.some((k) => STUDIES.some((d) => d.id === k)))
            : JOBS.filter((j) => !j.requires),
        );
      p.career23 = { job: job.id, studyUntil: p.age + (study ? 3 : 0), level: 0 };
    }
    const c = p.career23,
      j = JOBS.find((j) => j.id === c?.job);
    if (!j) continue;
    if (p.age < c.studyUntil) {
      p.job = 'Studium / Ausbildung';
      p.income = 0;
      continue;
    }
    if (p.age >= 67) {
      p.job = 'Im Ruhestand';
      p.income = Math.round(salary(l, j.salary) * 0.48);
      continue;
    }
    if (p.age > c.studyUntil && rand(0, 100) < 19 && c.level < j.levels.length - 1) {
      c.level++;
      addLog(l, p.name + ' wird befördert: ' + j.levels[c.level] + '.', 'Familie', 'good');
    }
    p.job = j.levels[c.level];
    p.income = salary(l, j.salary * (1 + c.level * 0.22));
  }
  for (const p of childList20(l)) {
    const c = life23(l).custody[p.id];
    if (!c || p.age >= 18) continue;
    const other = getPerson20(l, c.other);
    if (other?.alive && c.mode === CUSTODY23[1] && other.income > 0) {
      const support = Math.min(other.wealth, Math.max(0, Math.round(other.income * 0.07)));
      other.wealth -= support;
      earn(l, support, 'Familienbeitrag · ' + p.name);
    }
    if (c.mode === CUSTODY23[2]) spend(l, Math.min(l.cash, price(l, 1800)), 'Betreuungsbeitrag · ' + p.name);
  }
}
function twins23(l, first, preg) {
  const g = pick(['w', 'm']),
    p = person(l, 'child', g, 0, makeName(l.country, g, l.name.split(' ').pop()), 0, {
      relation: 95,
      health: 95,
      income: 0,
      job: 'Baby',
      coParent: preg.partner,
      twinOf23: first.id,
    });
  first.twinOf23 = p.id;
  l.family.push(p);
  spend(l, price(l, 550), 'Erstausstattung Zwilling');
  l.happy = clamp(l.happy + 7);
  l.familyPlanningHistory.push({
    age: l.age,
    outcome: 'Zwillingsgeburt',
    child: p.id,
    partner: preg.partner,
  });
  const msg = first.name + ' und ' + p.name + ' sind als Zwillinge geboren!';
  life23(l).familyEvents.unshift({ year: birthYear(l), title: msg });
  addLog(l, msg, 'Familie', 'good');
  return p;
}
function fameModal23() {
  const x = life23(s);
  modal(
    'Öffentlichkeit & Bekanntheit',
    simpleMetrics([
      ['Bekanntheit', s.fame + ' %'],
      ['Fans', x.fans.toLocaleString('de-DE')],
      ['Ansehen', s.rep + ' %'],
    ]) +
      simpleGroup('In der Öffentlichkeit', [
        simpleItem(
          '🎙️',
          'Interview geben',
          'Deine Antworten beeinflussen dein Ansehen',
          'interview23()',
          s.age < 12 || !!s.used.interview23,
        ),
        simpleItem(
          '🌟',
          'Fanclub-Treffen',
          'Beziehungen zu Fans pflegen',
          'fanMeeting23()',
          s.age < 12 || s.fame < 15 || !!s.used.fan23,
        ),
        simpleItem('📰', 'Zeitung', 'Schlagzeilen deiner Spielwelt', 'newsModal19()'),
      ]) +
      simpleGroup(
        'Presse',
        x.press
          .slice(0, 10)
          .map(
            (p) =>
              '<div class="detail-card"><b>' +
              esc(p.title) +
              '</b><p>' +
              p.year +
              ' · ' +
              esc(p.text) +
              '</p></div>',
          ),
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
function press23(l, title, txt) {
  life23(l).press.unshift({ year: birthYear(l), title, text: txt });
  life23(l).press = life23(l).press.slice(0, 35);
  newsAdd19(l, 'Presse', title, txt);
  addLog(l, title + ' · ' + txt, 'Öffentlichkeit');
}
function interview23() {
  if (s.age < 12 || s.used.interview23) return;
  modal(
    'Interview',
    '<p>Wie reagierst du auf kritische Fragen zu deinem öffentlichen Auftreten?</p>' +
      [
        'Ehrlich und respektvoll antworten',
        'Humorvoll und freundlich reagieren',
        'Die Fragen ausweichend abtun',
      ]
        .map((a, i) => '<button class="option" onclick="interviewAnswer23(' + i + ')">' + a + '</button>')
        .join(''),
  );
}
function interviewAnswer23(i) {
  if (s.age < 12 || s.used.interview23 || ![0, 1, 2].includes(i)) return;
  s.used.interview23 = 1;
  s.fame = clamp(s.fame + [6, 8, 2][i]);
  s.rep = clamp(s.rep + [8, 4, -5][i]);
  const x = life23(s);
  x.fans = Math.max(0, x.fans + [800, 1200, -200][i]);
  if (s.royal) publicChange16(s, 'Interview', [4, 3, -4][i], [6, 2, -5][i], [5, 4, -3][i]);
  press23(
    s,
    'Interview mit ' + s.name,
    [
      'Offene Antworten überzeugen das Publikum.',
      'Das Interview kommt gut an.',
      'Die Presse reagiert kritisch.',
    ][i],
  );
  forceClose();
  finish();
  fameModal23();
}
function fanMeeting23() {
  if (s.age < 12 || s.fame < 15 || s.used.fan23) return;
  s.used.fan23 = 1;
  const fee = s.age >= 18 ? price(s, 350) : 0;
  if (s.cash < fee) {
    delete s.used.fan23;
    return;
  }
  if (fee) spend(s, fee, 'Fanclub-Treffen');
  s.fame = clamp(s.fame + 4);
  s.happy = clamp(s.happy + 5);
  life23(s).fans += Math.max(30, s.fame * 25);
  press23(s, 'Fantreffen mit ' + s.name, 'Viele Fans sind zum Treffen gekommen.');
  forceClose();
  finish();
  fameModal23();
}
const eventsBase23 = makeEvent;
makeEvent = function (l) {
  const events = [
    {
      title: 'Familienjubiläum',
      text: 'Ein Familienmitglied feiert einen runden Geburtstag.',
      opts: [
        {
          label: 'Das Fest organisieren',
          rel: 10,
          happy: 6,
          desc: 'Das Familienjubiläum stärkt euren Zusammenhalt.',
        },
        { label: 'Glückwünsche überbringen', rel: 4, desc: 'Du gratulierst herzlich.' },
      ],
    },
    {
      title: 'Ein neues Kulturprojekt',
      text: 'Ein Verein sucht kreative Ideen.',
      opts: [
        {
          label: 'Mitmachen',
          skill: 'social',
          gain: 7,
          rep: 4,
          desc: 'Du engagierst dich im Kulturprojekt.',
        },
        { label: 'Zuschauen', happy: 4, desc: 'Du genießt die Kulturveranstaltung.' },
      ],
    },
  ];
  if (l.age >= 18) {
    events.push(
      {
        title: 'Überraschendes Erbe',
        text: 'Ein entfernter Verwandter hat im fiktiven Testament einen Geldbetrag für dich hinterlassen.',
        opts: [
          {
            label: 'Das Erbe annehmen',
            inherit23: price(l, rand(4000, 45000)),
            desc: 'Du hast den unerwarteten Nachlass erhalten.',
          },
          { label: 'Den Nachlass ausschlagen', desc: 'Du verzichtest auf das Erbe.' },
        ],
      },
      {
        title: 'Ein unerwarteter Bonus',
        text: 'Ein früheres Projekt bringt dir eine kleine Prämie.',
        opts: [
          {
            label: 'Geld entgegennehmen',
            cash: price(l, rand(400, 2200)),
            desc: 'Du erhältst eine unerwartete Prämie.',
          },
          { label: 'Dankbar ablehnen', rep: 4, desc: 'Du lehnst höflich ab.' },
        ],
      },
      {
        title: 'Wirtschaftskrise',
        text: 'Die Preise steigen und die Nachfrage sinkt.',
        opts: [
          {
            label: 'Finanzen ordnen und Rücklagen schützen',
            edu: 5,
            rep: 2,
            desc: 'Du überprüfst deine Ausgaben.',
          },
          { label: 'Freizeit genießen', happy: 4, desc: 'Du nimmst dir eine Auszeit.' },
        ],
      },
    );
  }
  if (l.royal && l.age >= 18)
    events.push({
      title: 'Thronstreit im Königshaus',
      text: 'Zwei Angehörige streiten sich über ihre Rolle in der Dynastie.',
      opts: [
        {
          label: 'Vermitteln und auf die Thronfolge verweisen',
          rel: 12,
          rep: 5,
          crownConflict23: 5,
          desc: 'Das Königshaus findet eine friedliche Einigung.',
        },
        {
          label: 'Das Gespräch vertagen',
          rel: -3,
          rep: -2,
          crownConflict23: -3,
          desc: 'Der Streit bleibt vorerst ungelöst.',
        },
      ],
    });
  return Math.random() < 0.48 ? pick(events) : eventsBase23(l);
};
const applyEventBase23 = applyEvent;
applyEvent = function (l, i) {
  const o = l.event?.opts?.[i];
  if (o?.inherit23) {
    earn(l, o.inherit23, 'Überraschender Nachlass');
    l.inherited += o.inherit23;
  }
  if (l.royal && o?.crownConflict23)
    publicChange16(l, 'Thronstreit', o.crownConflict23, o.crownConflict23, o.crownConflict23);
  return applyEventBase23(l, i);
};
const lifeYearBase23 = yearAdvance;
yearAdvance = function (l, opts = {}) {
  const age = l.age,
    preg = l.pregnancy?.state === 'expecting' ? { ...l.pregnancy } : null,
    oldIds = new Set(l.family.map((x) => x.id)),
    activeStudy = l.study?.id;
  lifeYearBase23(l, opts);
  if (!l.alive || l.age === age) return;
  if (preg) {
    const first = l.family.find(
      (p) => p.role === 'child' && p.age === 0 && !oldIds.has(p.id) && p.coParent === preg.partner,
    );
    if (first && Math.random() < 0.075) {
      const second = twins23(l, first, preg);
      if (opts.events !== false) {
        const notice = milestoneNotice('Familie', '🍼', 'Zwillinge!', 'Du hast zwei Kinder bekommen.', [
          ['Erstes Kind', first.name],
          ['Zweites Kind', second.name],
        ]);
        if (l.event) (l.eventQueue ??= []).push(notice);
        else l.event = notice;
      }
    }
  }
  chargeSchool23(l);
  const x = life23(l),
    exam = x.school.exam;
  if (age === 17 && l.age === 18) {
    if (!exam) recordExam23(l, clamp(Math.round((meanScore(l) / 100) * 3), 0, 3), 3);
    else {
      l.edu = exam.score;
      addLog(l, 'Dein endgültiger Abiturabschluss: ' + exam.grade + '.', 'Bildung', 'good');
    }
  }
  if (x.school.scholarship && !x.school.scholarship.completed && activeStudy === x.school.scholarship.study) {
    earn(l, x.school.scholarship.annual, 'Leistungsstipendium');
    x.school.scholarship.paid += x.school.scholarship.annual;
  }
  if (x.school.scholarship && l.study?.id !== x.school.scholarship.study)
    x.school.scholarship.completed = true;
  x.familyEvents = x.familyEvents.slice(0, 80);
  x.milestones = x.milestones.slice(-80);
  careersFamily23(l);
  x.fans = Math.max(0, x.fans + Math.round(l.fame * rand(5, 25)));
  if (l.fame >= 40 && Math.random() < 0.14) {
    l.rep = clamp(l.rep - 5);
    press23(l, 'Kritische Schlagzeile über ' + l.name, 'Ein öffentlicher Auftritt sorgt für Diskussionen.');
  }
  if (l.age >= 18 && l.age % 10 === 0) {
    const msg = l.age + '. Geburtstag: Ein neues Lebensjahrzehnt beginnt.';
    x.milestones.push({ year: birthYear(l), title: msg });
    addLog(l, msg, 'Meilenstein', 'good');
  }
  settleShortfallV11(l);
  const h = l.history.at(-1);
  if (h?.age === l.age) {
    h.cash = l.cash;
    h.wealth = netWorth(l);
  }
};
const schoolSimpleBase23 = simpleSchool;
simpleSchool = function () {
  return (
    schoolSimpleBase23() +
    simpleGroup(
      'Bildungswege',
      simpleItem(
        '🎓',
        'Internat, Nachhilfe & Abitur',
        'Schulformen und Abschlussprüfung',
        'schoolOptions23()',
        s.age < 6,
      ),
    )
  );
};
const schoolDetailBase23 = schoolView;
schoolView = function () {
  return (
    schoolDetailBase23() +
    simpleGroup(
      'Bildungswege',
      simpleItem(
        '🎓',
        'Internat, Nachhilfe & Abitur',
        'Schulformen und Abschlussprüfung',
        'schoolOptions23()',
        s.age < 6,
      ),
    )
  );
};
const eduCareerBase23 = simpleCareer;
simpleCareer = function () {
  return (
    eduCareerBase23() +
    (!s.royal
      ? simpleGroup(
          'Ausbildungsförderung',
          simpleItem('🎓', 'Stipendium & Abschluss', 'Bildungsleistung und Förderung', 'schoolOptions23()'),
        )
      : '')
  );
};
const familySimpleBase23 = simpleFamily;
simpleFamily = function () {
  return (
    familySimpleBase23() +
    simpleGroup(
      'Familienleben',
      simpleItem('👪', 'Familie & Betreuung', 'Kinder, Familientreffen und Betreuung', 'familyCenter23()'),
    )
  );
};
const familyDetailedBase23 = familyView;
familyView = function () {
  return (
    familyDetailedBase23() +
    (tab === 'profile'
      ? ''
      : simpleGroup(
          'Familienleben',
          simpleItem(
            '👪',
            'Familie & Betreuung',
            'Kinder, Familientreffen und Betreuung',
            'familyCenter23()',
          ),
        ))
  );
};
const fameActivityBase23 = simpleActivities;
simpleActivities = function () {
  return (
    fameActivityBase23() +
    simpleGroup(
      'Medien & Fans',
      simpleItem('🎙️', 'Interviews & Fanclubs', 'Bekanntheit und Presse', 'fameModal23()', s.age < 12),
    )
  );
};
const fameActivityDetail23 = activityView;
activityView = function () {
  return (
    fameActivityDetail23() +
    (!tab || tab === 'overview'
      ? simpleGroup(
          'Medien & Fans',
          simpleItem('🎙️', 'Interviews & Fanclubs', 'Bekanntheit und Presse', 'fameModal23()', s.age < 12),
        )
      : '')
  );
};
