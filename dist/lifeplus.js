/* Expanded jobs, schedule, transition notices and social relationships. */
const GIGS = [
  {
    id: 'garden',
    icon: '🌿',
    name: 'Gartenhilfe',
    detail: 'Pflanzen gießen und kleine Gartenarbeiten',
    rate: 12,
    minAge: 13,
    hours: [1, 6],
    skill: 'sport',
  },
  {
    id: 'dog',
    icon: '🐕',
    name: 'Hund ausführen',
    detail: 'Spaziergänge mit einem Hund',
    rate: 10,
    minAge: 13,
    hours: [1, 4],
    skill: 'social',
  },
  {
    id: 'pets',
    icon: '🐾',
    name: 'Haustiere betreuen',
    detail: 'Füttern und versorgen',
    rate: 11,
    minAge: 13,
    hours: [1, 5],
    skill: 'social',
  },
  {
    id: 'tutor',
    icon: '📚',
    name: 'Nachhilfe geben',
    detail: 'Jüngeren Schülern beim Lernen helfen',
    rate: 15,
    minAge: 14,
    hours: [1, 4],
    skill: 'education',
  },
  {
    id: 'sitter',
    icon: '🧸',
    name: 'Babysitten',
    detail: 'Verantwortungsvolle Kinderbetreuung',
    rate: 13,
    minAge: 16,
    hours: [1, 5],
    skill: 'social',
  },
  {
    id: 'music',
    icon: '🎵',
    name: 'Kleiner Musikauftritt',
    detail: 'Bei einer Veranstaltung auftreten',
    rate: 21,
    minAge: 15,
    hours: [1, 3],
    skill: 'singing',
    minSkill: 30,
  },
  {
    id: 'tech',
    icon: '💻',
    name: 'Computerhilfe',
    detail: 'Bei einfachen digitalen Aufgaben helfen',
    rate: 18,
    minAge: 16,
    hours: [1, 4],
    skill: 'education',
  },
  {
    id: 'photo',
    icon: '📸',
    name: 'Fotografie',
    detail: 'Fotos für eine Feier oder Veranstaltung erstellen',
    rate: 22,
    minAge: 16,
    hours: [2, 5],
    skill: 'acting',
  },
  {
    id: 'design',
    icon: '🎨',
    name: 'Grafikgestaltung',
    detail: 'Ein kleines Designprojekt übernehmen',
    rate: 24,
    minAge: 18,
    hours: [2, 8],
    skill: 'education',
  },
  {
    id: 'moving',
    icon: '📦',
    name: 'Umzugshilfe',
    detail: 'Beim sicheren Transport leichter Gegenstände helfen',
    rate: 17,
    minAge: 18,
    hours: [2, 7],
    skill: 'sport',
  },
];
const PARTTIME_JOBS = [
  {
    id: 'paper',
    name: 'Zeitungen austragen',
    icon: '📰',
    company: 'Stadtzeitung',
    rate: 12,
    minAge: 13,
    minEdu: 0,
  },
  {
    id: 'petcare',
    name: 'Tierbetreuung',
    icon: '🐾',
    company: 'Haustier-Service',
    rate: 12,
    minAge: 14,
    minEdu: 0,
  },
  { id: 'tutoring', name: 'Nachhilfe', icon: '📚', company: 'Lernzentrum', rate: 17, minAge: 14, minEdu: 65 },
  {
    id: 'cafe',
    name: 'Café-Aushilfe',
    icon: '☕',
    company: 'Café am Markt',
    rate: 15,
    minAge: 16,
    minEdu: 0,
  },
  { id: 'retail', name: 'Regalservice', icon: '🛒', company: 'Supermarkt', rate: 15, minAge: 16, minEdu: 0 },
  {
    id: 'cinema',
    name: 'Kinomitarbeiter/in',
    icon: '🎬',
    company: 'Lichtspielhaus',
    rate: 14,
    minAge: 16,
    minEdu: 0,
  },
  {
    id: 'office',
    name: 'Büroassistenz',
    icon: '📋',
    company: 'Dienstleistungsbetrieb',
    rate: 16,
    minAge: 16,
    minEdu: 50,
  },
  {
    id: 'library',
    name: 'Bibliotheksassistenz',
    icon: '📖',
    company: 'Stadtbibliothek',
    rate: 16,
    minAge: 16,
    minEdu: 50,
  },
  {
    id: 'museum',
    name: 'Museumsassistenz',
    icon: '🏛️',
    company: 'Stadtmuseum',
    rate: 16,
    minAge: 16,
    minEdu: 45,
  },
  {
    id: 'campus',
    name: 'Studentische Hilfskraft',
    icon: '🎓',
    company: 'Universität',
    rate: 17,
    minAge: 18,
    minEdu: 55,
    student: true,
  },
  { id: 'service', name: 'Servicekraft', icon: '🍽️', company: 'Restaurant', rate: 16, minAge: 18, minEdu: 0 },
  {
    id: 'web',
    name: 'Webassistenz',
    icon: '💻',
    company: 'Digitalagentur',
    rate: 19,
    minAge: 18,
    minEdu: 65,
  },
  {
    id: 'guide',
    name: 'Stadtführung',
    icon: '🗺️',
    company: 'Tourismusbüro',
    rate: 19,
    minAge: 18,
    minEdu: 55,
  },
  {
    id: 'editor',
    name: 'Redaktionsassistenz',
    icon: '✍️',
    company: 'Medienhaus',
    rate: 18,
    minAge: 18,
    minEdu: 60,
  },
];
const skillValue = (l, k) => (k === 'education' ? l.edu : l.skills[k] || 0);
const previousEnsure = ensureLife;
ensureLife = function (l) {
  previousEnsure(l);
  if (!l) return;
  l.gigHistory ??= [];
  l.gigReputation ??= 45;
  l.stress ??= 18;
  l.schedule ??= { effort: 'normal', freeTime: 'normal' };
  if (l.parttime) {
    l.parttime.hours ??= 5;
    l.parttime.rate ??= Math.max(1, Math.round(l.parttime.salary / Math.max(1, l.parttime.hours * 46)));
    l.parttime.performance ??= 60;
    l.parttime.years ??= 0;
    l.parttime.company ??= 'Nebenberuf';
  }
  l.bestFriend ??= null;
  l.school.name ??= (l.age >= 10 ? 'Gymnasium ' : 'Grundschule ') + l.city;
  l.school.schoolType ??= 'Öffentlich';
};
function canParttime(l = s) {
  return (
    l.age >= 13 &&
    !l.job &&
    !l.retired &&
    !l.politics.paid &&
    l.politics.rank < 2 &&
    l.study?.kind !== 'training'
  );
}
function eligiblePT(j, l = s) {
  if (!canParttime(l)) return 'Keine freie Zeit für einen Nebenjob';
  if (l.age < j.minAge) return 'Ab ' + j.minAge + ' Jahren';
  if (l.edu < j.minEdu) return 'Bildung mindestens ' + j.minEdu + '%';
  if (j.student && !l.study) return 'Nur während des Studiums';
  return '';
}
function eligibleGig(j, l = s) {
  if (l.age < j.minAge) return 'Ab ' + j.minAge + ' Jahren';
  if (j.minSkill && skillValue(l, j.skill) < j.minSkill) return 'Talent mindestens ' + j.minSkill + '%';
  return '';
}
function maxPartHours(l = s) {
  return l.age < 16 ? 5 : l.age < 18 ? 10 : l.study ? 16 : 30;
}
function hoursOptions(l = s) {
  const max = maxPartHours(l);
  return [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 30].filter((x) => x <= max && x >= 2);
}
function stressLevel(l = s) {
  return clamp(Math.round(l.stress ?? 18));
}
function stressMeter(l = s) {
  const v = stressLevel(l);
  return (
    '<div class="labeled-meter"><div><b>Stress</b><strong>' +
    v +
    '%</strong></div><div class="progress color-meter ' +
    (v > 72 ? 'weak' : v > 48 ? 'warning' : 'strong') +
    '"><i style="width:' +
    v +
    '%"></i></div></div>'
  );
}
function workload(l = s) {
  const main =
    l.age >= 6 && l.age < 18 ? (l.age < 10 ? 22 : 30) : l.study ? 32 : l.job || l.politics.paid ? 40 : 0;
  const effort = { relaxed: 0, normal: 3, high: 8 }[l.schedule.effort] ?? 3;
  const work = Number(l.parttime?.hours || 0);
  const clubs =
    l.age >= 6 && l.age < 18 ? Object.values(l.school.clubs).filter((x) => x.member).length * 2 : 0;
  return { main, effort, work, clubs, total: main + effort + work + clubs };
}
function adjustStress(delta, l = s) {
  l.stress = clamp(stressLevel(l) + delta);
}
function schedulePage() {
  const w = workload(),
    stress = stressLevel();
  return (
    '<div class="card"><div class="section-title"><h2>Dein Wochenplan</h2><span class="pill ' +
    (stress < 50 ? 'green' : stress > 72 ? 'gold' : '') +
    '">' +
    (stress < 30
      ? 'Entspannt'
      : stress < 60
        ? 'Ausgeglichen'
        : stress < 80
          ? 'Viel um die Ohren'
          : 'Hohe Belastung') +
    '</span></div>' +
    stressMeter() +
    '<div class="metric-grid">' +
    metric('Schule / Haupttätigkeit', w.main + ' Std.') +
    metric('Nebenjob', w.work + ' Std.') +
    metric('Lernen & Vorbereiten', w.effort + ' Std.') +
    metric('AGs', w.clubs + ' Std.') +
    '</div><div class="detail-card"><div class="section-title"><h3>Verplante Zeit</h3><b>' +
    w.total +
    ' Std. / Woche</b></div><div class="schedule-bar">' +
    [
      ['Schule/Beruf', w.main, '#78b3cf'],
      ['Lernen', w.effort, '#c9ad6b'],
      ['Nebenjob', w.work, '#af95c8'],
      ['AGs', w.clubs, '#68bd92'],
    ]
      .filter((x) => x[1])
      .map(
        ([a, b, c]) =>
          '<i style="width:' +
          (b / Math.max(70, w.total)) * 100 +
          '%;background:' +
          c +
          '" title="' +
          a +
          ': ' +
          b +
          ' Stunden"></i>',
      )
      .join('') +
    '</div><p class="small">Arbeits- und Lernstunden sind vereinfachte Spielwerte.</p></div><h3>Dein Einsatz</h3><div class="schedule-choices">' +
    [
      ['relaxed', 'Gelassen', 'Weniger Stress, langsamerer Leistungsanstieg.'],
      ['normal', 'Ausgeglichen', 'Normale Belastung und Lernfortschritt.'],
      ['high', 'Ehrgeizig', 'Mehr Leistung, aber mehr Stress.'],
    ]
      .map(
        ([k, n, d]) =>
          '<button class="option ' +
          (s.schedule.effort === k ? 'selected' : '') +
          '" onclick="scheduleEffort(\'' +
          k +
          '\')"><b>' +
          n +
          '</b><small>' +
          d +
          '</small></button>',
      )
      .join('') +
    '</div><h3 style="margin-top:17px">Freizeit & Erholung</h3><div class="schedule-choices">' +
    [
      ['reduced', 'Wenig Freizeit'],
      ['normal', 'Normale Freizeit'],
      ['extra', 'Extra Erholung'],
    ]
      .map(
        ([k, n]) =>
          '<button class="choice ' +
          (s.schedule.freeTime === k ? 'selected' : '') +
          '" onclick="scheduleFree(\'' +
          k +
          '\')">' +
          n +
          '</button>',
      )
      .join('') +
    '</div><div class="button-row" style="margin-top:15px">' +
    btn('Heute erholen', 'recoverStress()', 'primary', !!s.used.stressRest) +
    (s.parttime ? btn('Nebenjobstunden ändern', 'changePTHoursModal()') : '') +
    '</div></div>'
  );
}
function scheduleEffort(k) {
  if (!['relaxed', 'normal', 'high'].includes(k)) return;
  s.schedule.effort = k;
  finish('Wochenplan angepasst.');
}
function scheduleFree(k) {
  if (!['reduced', 'normal', 'extra'].includes(k)) return;
  s.schedule.freeTime = k;
  finish('Freizeit angepasst.');
}
function recoverStress() {
  if (s.used.stressRest) return;
  s.used.stressRest = 1;
  adjustStress(-18);
  changeStat('happy', 5);
  addLog(s, 'Du hast dir bewusst eine Auszeit genommen.', 'Zeitplan', 'good');
  finish('Stress reduziert.');
}
function careerMenuBtn(icon, title, desc, action, locked = false) {
  return (
    '<button class="activity-entry ' +
    (locked ? 'career-locked' : '') +
    '" onclick="' +
    action +
    '"' +
    disabled(locked) +
    '><span class="activity-icon">' +
    icon +
    '</span><span class="activity-text"><b>' +
    title +
    '</b><small>' +
    desc +
    '</small></span><span class="activity-open">' +
    (locked ? 'Gesperrt' : 'Öffnen') +
    '</span></button>'
  );
}
const previousCareer = careerView;
careerView = function () {
  let t = tab || 'current';
  const customTabs = [
    ['current', 'Übersicht'],
    ['jobs', 'Vollzeit'],
    ['parttime', 'Teilzeit'],
    ['gigs', 'Aufträge'],
    ['schedule', 'Zeitplan'],
    ['study', 'Universität'],
    ['training', 'Ausbildung'],
    ['special', 'Spezialkarrieren'],
  ];
  if (['parttime', 'gigs', 'schedule', 'special', 'advice'].includes(t)) {
    let body =
      t === 'parttime'
        ? partTimePage()
        : t === 'gigs'
          ? gigPage()
          : t === 'schedule'
            ? schedulePage()
            : t === 'special'
              ? specialCareerPage()
              : advicePage();
    return (
      heading(
        t === 'parttime'
          ? 'Teilzeitstellen'
          : t === 'gigs'
            ? 'Kleine Aufträge'
            : t === 'schedule'
              ? 'Zeitplan'
              : t === 'special'
                ? 'Besondere Karrieren'
                : 'Berufsberatung',
        t === 'gigs'
          ? 'Bestimme deinen Preis und verdiene direkt Geld.'
          : t === 'parttime'
            ? 'Arbeite stundenweise neben deiner Ausbildung oder Schule.'
            : t === 'schedule'
              ? 'Teile deine Zeit bewusst ein.'
              : 'Finde deinen eigenen beruflichen Weg.',
      ) +
      tabs(customTabs, 'current') +
      body
    );
  }
  const html = previousCareer();
  if (t === 'current') {
    const menu =
      '<div class="card career-hub"><div class="section-title"><h2>Beruf & Alltag</h2><span class="pill">' +
      esc(status(s)) +
      '</span></div>' +
      stressMeter() +
      '<div class="activity-menu">' +
      (hasSchool()
        ? careerMenuBtn(
            '🏫',
            esc(s.school.name),
            'Noten · Ø ' + schoolAverage() + ' · Klasse ' + classLevel(),
            "go('school')",
          )
        : '') +
      careerMenuBtn(
        '📅',
        'Zeitplan',
        'Stress: ' + stressLevel() + '% · Wochenstunden anpassen',
        "go('career','schedule')",
        s.age < 6,
      ) +
      careerMenuBtn(
        '🧰',
        'Kleine Aufträge',
        'Preis bestimmen, Kundschaft finden, sofort verdienen',
        "go('career','gigs')",
        s.age < 13,
      ) +
      careerMenuBtn(
        '🕒',
        'Teilzeitstellen',
        s.parttime
          ? esc(s.parttime.name) + ' · ' + s.parttime.hours + ' Std./Woche'
          : 'Stundenlohn und Arbeitszeit selbst wählen',
        "go('career','parttime')",
        s.age < 13,
      ) +
      careerMenuBtn(
        '🎓',
        'Universität & Studium',
        s.country === 'DE' ? 'Öffentliche Hochschule · 0 Studiengebühren' : 'Studienangebote und Abschlüsse',
        "go('career','study')",
        s.age < 18,
      ) +
      careerMenuBtn(
        '🛠️',
        'Berufsausbildung',
        'Ausbildung mit Vergütung',
        "go('career','training')",
        s.age < 18,
      ) +
      careerMenuBtn(
        '💼',
        'Vollzeitstellen',
        'Stellenangebote und Bewerbungen',
        "go('career','jobs')",
        s.age < 18,
      ) +
      careerMenuBtn(
        '🌟',
        'Besondere Karrieren',
        'Musik, Film, Sport, Politik und mehr',
        "go('career','special')",
      ) +
      careerMenuBtn(
        '🧭',
        'Berufsberatung',
        'Passende Berufe entdecken',
        "go('career','advice')",
        s.age < 13,
      ) +
      '</div></div>';
    const start = html.indexOf('<div class="card">');
    return start >= 0 ? html.slice(0, start) + menu + html.slice(start) : html + menu;
  }
  if (t === 'study' && s.country === 'DE')
    return html
      .replace('<h2>Studiengänge</h2>', '<h2>Studiengänge</h2>')
      .replace(
        '<div class="section-title"><h2>Studiengänge</h2>',
        '<div class="section-title"><h2>Studiengänge</h2>',
      )
      .replace(
        '<div class="list">',
        '<div class="tuition-banner"><b>🇩🇪 Öffentliche Hochschulen</b><span>0 € Studiengebühren im Spiel. Wohnen und Alltag werden weiterhin berechnet.</span></div><div class="list">',
      );
  return html;
};
function partTimePage() {
  const p = s.parttime,
    valid = canParttime();
  const current = p
    ? '<div class="card"><div class="section-title"><h2>Dein Nebenjob</h2><span class="pill green">Aktiv</span></div><h3>' +
      esc(p.name) +
      '</h3><p class="muted">' +
      esc(p.company) +
      '</p><div class="metric-grid">' +
      metric('Stundenlohn', fmt(salary(s, p.rate))) +
      metric('Wochenstunden', p.hours + ' Std.') +
      metric('Brutto / Jahr', fmt(salary(s, p.salary))) +
      metric('Netto / Monat (Spiel)', fmt((salary(s, p.salary) * 0.93) / 12)) +
      '</div>' +
      meter('Arbeitsleistung', p.performance) +
      stressMeter() +
      '<div class="button-row">' +
      btn('Engagiert arbeiten', 'partWork()', 'primary', (s.used.partWork || 0) >= 3) +
      btn('Stunden ändern', 'changePTHoursModal()') +
      btn('Lohn verhandeln', 'partRaise()', 'secondary', !!s.used.partRaise || p.performance < 70) +
      btn('Kündigen', 'partQuitModal()', 'danger') +
      '</div></div>'
    : '';
  return (
    current +
    '<div class="card"><div class="section-title"><h2>Teilzeitangebote</h2><span class="pill">' +
    PARTTIME_JOBS.length +
    ' Stellen</span></div>' +
    (!valid
      ? '<p class="detail-card small">Nebenstellen sind mit passender Freizeit ab dem Spielalter 13 verfügbar.</p>'
      : '') +
    '<div class="activity-menu">' +
    PARTTIME_JOBS.map((j) => {
      const reason = eligiblePT(j);
      return careerMenuBtn(
        j.icon,
        esc(j.name),
        esc(j.company) + ' · ' + fmt(salary(s, j.rate)) + ' pro Std.' + (reason ? ' · ' + esc(reason) : ''),
        "partApplyModal('" + j.id + "')",
        !!reason || p?.id === j.id,
      );
    }).join('') +
    '</div></div>'
  );
}
function parttimeModal() {
  go('career', 'parttime');
}
function partApplyModal(jid) {
  const j = PARTTIME_JOBS.find((x) => x.id === jid);
  if (!j || eligiblePT(j)) return;
  let opts = hoursOptions();
  modal(
    'Bewerbung · ' + j.name,
    '<div class="detail-card"><div class="club-heading"><span class="item-icon">' +
      j.icon +
      '</span><div><h3>' +
      esc(j.name) +
      '</h3><p>' +
      esc(j.company) +
      '</p></div></div><p>Stundenlohn: <b>' +
      fmt(salary(s, j.rate)) +
      '</b></p></div><div class="field"><label>Arbeitszeit pro Woche</label><select id="ptHours" onchange="previewPT(\'' +
      j.id +
      '\',this.value)">' +
      opts
        .map(
          (x) =>
            '<option value="' +
            x +
            '"' +
            checked(x === Math.min(5, maxPartHours())) +
            '>' +
            x +
            ' Stunden</option>',
        )
        .join('') +
      '</select></div><div class="metric-grid" id="ptPreview">' +
      metric('Jahresbrutto', fmt(salary(s, j.rate * 5 * 46))) +
      metric('Netto / Monat (Spiel)', fmt((salary(s, j.rate * 5 * 46) * 0.93) / 12)) +
      '</div>' +
      (s.parttime ? '<p class="small">Beim Wechsel endet dein bisheriger Nebenjob.</p>' : '') +
      btn('Zum Vorstellungsgespräch', "partInterview('" + jid + "')", 'primary'),
  );
}
function previewPT(jid, h) {
  const j = PARTTIME_JOBS.find((x) => x.id === jid);
  if (!j) return;
  const total = salary(s, j.rate * Number(h) * 46);
  $('#ptPreview').innerHTML =
    metric('Jahresbrutto', fmt(total)) + metric('Netto / Monat (Spiel)', fmt((total * 0.93) / 12));
}
let pendingPT = null;
function partInterview(jid) {
  const j = PARTTIME_JOBS.find((x) => x.id === jid),
    h = Number($('#ptHours').value);
  if (!j || eligiblePT(j) || !hoursOptions().includes(h)) return;
  pendingPT = { id: jid, h };
  modal(
    'Vorstellungsgespräch',
    '<p>Warum bist du die richtige Person für diese Stelle?</p>' +
      [
        'Ich bin zuverlässig, halte Absprachen ein und lerne gerne dazu.',
        'Ich interessiere mich für die Aufgaben und kann gut im Team arbeiten.',
        'Ich möchte nur Geld verdienen und komme, wenn ich Lust habe.',
      ]
        .map((a, i) => '<button class="option" onclick="partInterviewResult(' + i + ')">' + a + '</button>')
        .join(''),
    { locked: true },
  );
}
function partInterviewResult(i) {
  if (!pendingPT) return;
  const j = PARTTIME_JOBS.find((x) => x.id === pendingPT.id),
    h = pendingPT.h;
  pendingPT = null;
  if (!j || eligiblePT(j)) return;
  let score = clamp(Math.round(s.edu * 0.3 + s.skills.social * 0.22 + s.rep * 0.1 + [45, 38, -8][i]));
  if (i < 2 && score >= 50) {
    s.parttime = {
      id: j.id,
      name: j.name,
      company: j.company,
      rate: j.rate,
      hours: h,
      salary: j.rate * h * 46,
      performance: score,
      years: 0,
    };
    addLog(
      s,
      'Du hast bei ' +
        j.company +
        ' einen Nebenjob als ' +
        j.name +
        ' angenommen. Stundenlohn: ' +
        fmt(salary(s, j.rate)) +
        '.',
      'Beruf',
      'good',
    );
    adjustStress(Math.round(h / 3));
    forceClose();
    finish('Nebenjob angenommen!');
    modal(
      'Du hast den Nebenjob!',
      '<div class="election-result"><strong>' +
        score +
        '%</strong><p>Bewerbungsergebnis</p></div><div class="metric-grid">' +
        metric('Stundenlohn', fmt(salary(s, j.rate))) +
        metric('Wochenstunden', h + ' Std.') +
        metric('Jahresbrutto', fmt(salary(s, s.parttime.salary))) +
        metric('Netto / Monat', fmt((salary(s, s.parttime.salary) * 0.93) / 12)) +
        '</div>' +
        btn('Weiter', 'closeModal()', 'primary'),
    );
  } else {
    addLog(s, 'Deine Teilzeitbewerbung als ' + j.name + ' wurde abgelehnt.', 'Beruf', 'normal');
    forceClose();
    finish();
    modal(
      'Bewerbung abgelehnt',
      '<p>Bewirb dich erneut, wenn du besser vorbereitet bist.</p>' +
        meter('Bewerbungsleistung', score) +
        btn('Weiter', 'closeModal()', 'primary'),
    );
  }
}
function partWork() {
  if (!s.parttime || (s.used.partWork || 0) >= 3) return;
  s.used.partWork = (s.used.partWork || 0) + 1;
  s.parttime.performance = clamp(s.parttime.performance + 10);
  adjustStress(4);
  addLog(s, 'Du hast in deinem Nebenjob besonders engagiert gearbeitet.', 'Beruf', 'good');
  finish('Nebenjobleistung +10%');
}
function changePTHoursModal() {
  const p = s.parttime;
  if (!p) return;
  modal(
    'Arbeitszeit anpassen',
    '<div class="field"><label>Stunden pro Woche</label><select id="newPTHours">' +
      hoursOptions()
        .map((x) => '<option value="' + x + '"' + checked(x === p.hours) + '>' + x + ' Stunden</option>')
        .join('') +
      '</select></div><p>Dein Jahresgehalt wird an die Arbeitszeit angepasst.</p>' +
      btn('Arbeitszeit übernehmen', 'changePTHours()', 'primary'),
  );
}
function changePTHours() {
  const p = s.parttime,
    h = Number($('#newPTHours').value);
  if (!p || !hoursOptions().includes(h)) return;
  const old = p.hours;
  p.hours = h;
  p.salary = p.rate * h * 46;
  adjustStress(Math.round((h - old) / 2));
  addLog(s, 'Du hast deine Arbeitszeit im Nebenjob auf ' + h + ' Stunden pro Woche geändert.', 'Beruf');
  forceClose();
  finish('Arbeitszeit angepasst.');
}
function partRaise() {
  const p = s.parttime;
  if (!p || p.performance < 70 || s.used.partRaise) return;
  s.used.partRaise = 1;
  const old = p.rate;
  p.rate = Math.round(p.rate * 1.07 * 100) / 100;
  p.salary = Math.round(p.rate * p.hours * 46);
  addLog(
    s,
    'Dein Stundenlohn ist von ' + fmt(salary(s, old)) + ' auf ' + fmt(salary(s, p.rate)) + ' gestiegen.',
    'Beruf',
    'good',
  );
  finish('Gehaltsverhandlung erfolgreich.');
}
function partQuitModal() {
  modal(
    'Nebenjob kündigen?',
    '<p>Dein regelmäßiges Teilzeiteinkommen entfällt.</p><div class="button-row">' +
      btn('Kündigen', 'forceClose();endParttime()', 'danger') +
      btn('Bleiben', 'closeModal()') +
      '</div>',
  );
}
function gigPage() {
  const done = s.gigHistory.filter((g) => g.age === s.age),
    n = done.filter((g) => g.accepted).length,
    limit = s.age < 18 ? 5 : 8;
  return (
    '<div class="card"><div class="section-title"><h2>Auftragskonto</h2><span class="pill green">' +
    n +
    ' / ' +
    limit +
    ' Aufträge</span></div>' +
    meter('Zuverlässigkeit', s.gigReputation) +
    stressMeter() +
    '<div class="metric-grid">' +
    metric('Verdienst dieses Jahr', fmt(done.reduce((a, b) => a + (b.payout || 0), 0))) +
    metric('Aufträge insgesamt', s.gigHistory.filter((g) => g.accepted).length) +
    '</div></div><div class="card"><h2>Freie Aufträge</h2><div class="activity-menu" style="margin-top:12px">' +
    GIGS.map((g) => {
      const reason = eligibleGig(g);
      return careerMenuBtn(
        g.icon,
        esc(g.name),
        fmt(salary(s, g.rate)) + ' / Std. · ' + g.detail + (reason ? ' · ' + reason : ''),
        "gigModal('" + g.id + "')",
        !!reason || n >= limit || done.length >= limit + 5,
      );
    }).join('') +
    '</div></div>' +
    (s.gigHistory.length
      ? '<div class="card"><h2>Letzte Aufträge</h2><div class="list" style="margin-top:12px">' +
        s.gigHistory
          .slice(0, 12)
          .map((g) =>
            row(
              g.accepted ? '✅' : '📋',
              esc(g.name),
              g.age +
                ' Jahre · ' +
                (g.accepted ? g.hours + ' Std. · ' + fmt(g.hourly) + '/Std.' : 'Kein Auftrag') +
                (g.client ? ' · ' + esc(g.client) : ''),
              '',
              '',
              false,
              g.accepted ? fmt(g.payout) : '',
            ),
          )
          .join('') +
        '</div></div>'
      : '')
  );
}
function gigModal(gid) {
  const g = GIGS.find((x) => x.id === gid);
  if (!g || eligibleGig(g)) return;
  const rate = salary(s, g.rate),
    prices = [0.7, 0.85, 1, 1.15, 1.35, 1.6, 2]
      .map((x) => Math.max(1, Math.round(rate * x)))
      .filter((x, i, a) => a.indexOf(x) === i);
  modal(
    'Auftrag · ' + g.name,
    '<div class="detail-card"><div class="club-heading"><span class="item-icon">' +
      g.icon +
      '</span><div><h3>' +
      g.name +
      '</h3><p>' +
      g.detail +
      '</p></div></div><p>Üblicher Spielpreis: <b>' +
      fmt(rate) +
      '/Std.</b></p>' +
      meter('Zuverlässigkeit', s.gigReputation) +
      '</div><div class="field"><label>Dein Stundenpreis</label><select id="gigRate">' +
      prices
        .map((v) => '<option value="' + v + '"' + checked(v === rate) + '>' + fmt(v) + ' / Stunde</option>')
        .join('') +
      '</select></div><p class="small">Je höher der Preis, desto schwieriger ist es, einen Auftrag zu bekommen. Erfahrung erhöht deine Chancen.</p>' +
      btn('Angebot veröffentlichen', "postGig('" + gid + "')", 'primary'),
  );
}
function postGig(gid) {
  const g = GIGS.find((x) => x.id === gid),
    rate = Number($('#gigRate').value),
    done = s.gigHistory.filter((x) => x.age === s.age),
    limit = s.age < 18 ? 5 : 8;
  if (
    !g ||
    eligibleGig(g) ||
    done.filter((x) => x.accepted).length >= limit ||
    done.length >= limit + 5 ||
    rate <= 0 ||
    rate > salary(s, g.rate) * 2 + 1
  )
    return;
  const base = salary(s, g.rate),
    skill = skillValue(s, g.skill),
    ratio = rate / base;
  const chance = clamp(Math.round(84 + s.gigReputation * 0.2 + skill * 0.12 - (ratio - 1) * 76), 8, 99);
  const accept = rand(1, 100) <= chance;
  if (!accept) {
    s.gigHistory.unshift({ id: id(), name: g.name, age: s.age, accepted: false, payout: 0, hourly: rate });
    addLog(s, 'Du hast für ' + g.name + ' bei ' + fmt(rate) + '/Std. keinen Auftrag erhalten.', 'Beruf');
    forceClose();
    finish();
    modal(
      'Kein Auftrag gefunden',
      '<p>Dein Angebot zu ' +
        fmt(rate) +
        ' pro Stunde wurde bisher nicht angenommen. Probiere einen anderen Preis.</p>' +
        btn('Weiter', 'closeModal()', 'primary'),
    );
    return;
  }
  const hours = rand(g.hours[0], g.hours[1]),
    sex = pick(['m', 'w']),
    client = makeName(s.country, sex),
    payout = hours * rate;
  s.gigHistory.unshift({
    id: id(),
    name: g.name,
    age: s.age,
    accepted: true,
    hours,
    hourly: rate,
    payout,
    client,
  });
  earn(s, payout, 'Auftrag: ' + g.name);
  s.gigReputation = clamp(s.gigReputation + 4);
  adjustStress(Math.ceil(hours / 2));
  addLog(
    s,
    client +
      ' hat dich für ' +
      hours +
      ' Stunden als ' +
      g.name +
      ' engagiert. Verdienst: ' +
      fmt(payout) +
      '.',
    'Beruf',
    'good',
  );
  forceClose();
  finish();
  modal(
    'Auftrag abgeschlossen!',
    '<div class="gig-result"><span class="item-icon">' +
      g.icon +
      '</span><strong>+' +
      fmt(payout) +
      '</strong><p>' +
      esc(client) +
      ' hat dich gebucht.</p></div><table class="table-simple"><tbody><tr><td>Verdienst</td><td>' +
      fmt(payout) +
      '</td></tr><tr><td>Arbeitszeit</td><td>' +
      hours +
      ' Std.</td></tr><tr><td>Stundenpreis</td><td>' +
      fmt(rate) +
      '</td></tr></tbody></table><div class="button-row">' +
      btn('Weiter', 'closeModal()', 'primary') +
      '</div>',
  );
}
function specialCareerPage() {
  const jobs = JOBS.filter((j) => j.skill || j.id === 'business');
  return (
    '<div class="card"><h2>Besondere Karrierewege</h2><div class="activity-menu" style="margin-top:12px">' +
    careerMenuBtn(
      '🏛️',
      'Politische Karriere',
      'Partei beitreten und Mandate gewinnen',
      "go('politics')",
      s.age < 18,
    ) +
    jobs
      .map((j) =>
        careerMenuBtn(
          j.icon,
          esc(j.name),
          j.skill
            ? skillNames[j.skill] + ' ' + skillValue(s, j.skill) + '% · Voraussetzung ' + j.threshold + '%'
            : 'Unternehmen gründen',
          "jobModal('" + j.id + "')",
          s.age < 18 || !hasQualification(s, j) || !!s.study || s.politics.paid || s.retired,
        ),
      )
      .join('') +
    '</div></div><div class="card"><h2>Talente vorbereiten</h2><div class="button-row">' +
    btn('Zu deinen Fähigkeiten', "go('activity','skills')", 'primary') +
    '</div></div>'
  );
}
function advicePage() {
  const choices = JOBS.filter((j) => hasQualification(s, j))
    .sort((a, b) => b.salary - a.salary)
    .slice(0, 6);
  return (
    '<div class="card"><h2>Passende Berufe</h2><p class="muted" style="margin:8px 0 12px">Auf Grundlage deiner Fähigkeiten und Abschlüsse passen diese Stellen derzeit besonders gut.</p><div class="list">' +
    choices
      .map((j) =>
        row(
          j.icon,
          esc(j.name),
          fmt(salary(s, j.salary)) + ' Jahresbrutto',
          "jobModal('" + j.id + "')",
          'Bewerben',
          s.age < 18 || !!s.study || s.politics.paid || s.retired,
        ),
      )
      .join('') +
    '</div></div>'
  );
}
/* Public universities and degree milestones */
const UNI_DE = [
  'Halle (Saale)',
  'Magdeburg',
  'Leipzig',
  'Berlin',
  'Dresden',
  'Jena',
  'Göttingen',
  'Hamburg',
  'München',
  'Bremen',
  'Potsdam',
  'Köln',
  'Frankfurt am Main',
  'Heidelberg',
  'Rostock',
  'Erfurt',
];
function uniCities(l = s) {
  return [...new Set([l.city, ...(l.country === 'DE' ? UNI_DE : ctry(l).cities)])];
}
const oldStudyModal4 = studyModal;
studyModal = function (jid, t) {
  if (t !== 'study') {
    oldStudyModal4(jid, t);
    return;
  }
  const info = STUDIES.find((x) => x.id === jid);
  if (!info) return;
  modal(
    'Studienbewerbung · ' + info.name,
    '<div class="detail-card"><div class="club-heading"><span class="item-icon">' +
      info.icon +
      '</span><div><h3>' +
      info.name +
      '</h3><p>' +
      info.years +
      ' Jahre · ' +
      info.desc +
      '</p></div></div><div class="metric-grid">' +
      metric('Studiengebühren / Jahr', fmt(studyAnnualCost(s))) +
      metric('Voraussetzung', info.min + '% Bildung') +
      '</div><p>' +
      (s.country === 'DE'
        ? 'Öffentliche Universität: Im deutschen Spielmodell werden keine Studiengebühren berechnet. Lebenshaltungskosten bleiben bestehen.'
        : 'Vereinfachte Studienkosten für dieses Land.') +
      '</p></div><div class="field"><label>Hochschulort</label><select id="uniCity">' +
      options(uniCities(), s.city) +
      '</select></div>' +
      (jid === 'teacher'
        ? '<div class="form-grid"><div class="field"><label>Erstes Unterrichtsfach</label><select id="sub1">' +
          options(SUBJECTS, 'Geografie') +
          '</select></div><div class="field"><label>Zweites Unterrichtsfach</label><select id="sub2">' +
          options(SUBJECTS, 'Geschichte') +
          '</select></div></div>'
        : '') +
      '<div class="button-row">' +
      btn('Bewerbung einreichen', "startStudy('" + jid + "','" + t + "')", 'primary') +
      '</div>',
  );
};
const previousStartStudy = startStudy;
startStudy = function (jid, t) {
  const city = t === 'study' ? $('#uniCity')?.value : null;
  const prior = s.study;
  previousStartStudy(jid, t);
  if (!prior && s.study?.id === jid && t === 'study') {
    s.study.institution = 'Öffentliche Universität ' + (uniCities().includes(city) ? city : s.city);
    s.study.universityCity = uniCities().includes(city) ? city : s.city;
    addLog(
      s,
      'Du wirst an der Universität in ' +
        s.study.universityCity +
        ' immatrikuliert. Studiengebühren: ' +
        fmt(studyAnnualCost(s)) +
        ' pro Jahr.',
      'Bildung',
      'good',
    );
    save();
    render();
    modal(
      'Du wurdest angenommen!',
      '<div class="milestone-box"><span class="milestone-icon">🎓</span><h3>' +
        esc(studyInfo(s).name) +
        '</h3><p>' +
        esc(s.study.institution) +
        '</p></div><table class="table-simple"><tbody><tr><td>Studienzeit</td><td>' +
        studyInfo(s).years +
        ' Jahre</td></tr><tr><td>Studiengebühren</td><td>' +
        fmt(studyAnnualCost(s)) +
        ' / Jahr</td></tr>' +
        (s.study.subjects.length
          ? '<tr><td>Unterrichtsfächer</td><td>' + esc(s.study.subjects.join(' & ')) + '</td></tr>'
          : '') +
        '</tbody></table><div class="button-row">' +
        btn('Studium beginnen', 'closeModal()', 'primary') +
        '</div>',
    );
  }
};
const careerWithMenu = careerView;
careerView = function () {
  let html = careerWithMenu();
  if (s.study?.institution && (!tab || tab === 'current')) {
    const j = studyInfo(s);
    html +=
      '<div class="card"><h2>Deine Hochschule</h2><p class="muted" style="margin-top:5px">' +
      esc(s.study.institution) +
      '</p><div class="metric-grid">' +
      metric('Studiengebühren', fmt(studyAnnualCost(s)) + ' / J.') +
      metric('Studienfortschritt', s.study.progress + ' / ' + j.years + ' Jahre') +
      '</div>' +
      (s.study.subjects.length ? '<p>' + esc(s.study.subjects.join(' & ')) + '</p>' : '') +
      '</div>';
  }
  return html;
};
/* Relationship lists: distinct character portraits, visible relationship meters and best friends. */
function portraitFor(p) {
  let hash = 0;
  for (const ch of p.id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const a = {
    skin: APPEARANCE.skin[hash % APPEARANCE.skin.length][0],
    hair: APPEARANCE.hair[p.age >= 65 ? 4 : (hash >>> 3) % 4][0],
    eyes: APPEARANCE.eyes[(hash >>> 7) % APPEARANCE.eyes.length][0],
    styles:
      p.gender === 'w'
        ? ['long', 'curl', 'swept'][hash % 3]
        : ['swept', 'short', 'curl', 'buzz'][(hash >>> 10) % 4],
    clothes: APPEARANCE.clothes[(hash >>> 12) % APPEARANCE.clothes.length][0],
  };
  return p.alive ? portrait(a, p.age) : '🕊️';
}
const previousRole = role;
role = function (p) {
  if (p.role === 'friend' && !p.side) {
    if (s.bestFriend === p.id && p.alive)
      return p.gender === 'w' ? 'Beste Freundin' : p.gender === 'm' ? 'Bester Freund' : 'Beste Freundschaft';
    return p.gender === 'w' ? 'Freundin' : p.gender === 'm' ? 'Freund' : 'Freundschaft';
  }
  return previousRole(p);
};
function relationshipRow(p) {
  return (
    '<button class="relationship-row" onclick="personModal(\'' +
    p.id +
    '\')"><span class="relationship-avatar">' +
    portraitFor(p) +
    '</span><span class="relationship-content"><strong>' +
    esc(p.name) +
    ' <span>' +
    esc(role(p)) +
    '</span></strong><small>' +
    p.age +
    ' Jahre' +
    (p.side ? ' · ' + esc(p.side) : '') +
    '</small>' +
    (p.alive
      ? '<span class="relationship-meter"><span>Beziehung</span><span class="progress color-meter ' +
        gradeColor(p.relation) +
        '"><i style="width:' +
        p.relation +
        '%"></i></span><b>' +
        p.relation +
        '%</b></span>'
      : '<small>Verstorben</small>') +
    '</span><span class="relationship-open">Profil</span></button>'
  );
}
function groupRelationships(title, people) {
  return people.length
    ? '<section class="relationship-section"><div class="relationship-group-title"><h2>' +
        title +
        '</h2><span>' +
        people.length +
        '</span></div>' +
        people.map(relationshipRow).join('') +
        '</section>'
    : '';
}
familyView = function () {
  const t = tab || 'family',
    all = s.family,
    filter = (roles) => all.filter((p) => roles.includes(p.role)),
    best = all.find((p) => p.id === s.bestFriend && p.alive);
  let sections =
    t === 'friends'
      ? [
          ['Freundeskreis', filter(['friend'])],
          ['Ehemalige Partnerschaften', filter(['ex'])],
        ]
      : t === 'tree'
        ? [
            ['Großeltern', filter(['gmom', 'gdad'])],
            ['Eltern', filter(['mother', 'father'])],
            ['Deine Generation', filter(['sibling', 'partner', 'ex'])],
            ['Kinder', filter(['child'])],
            ['Enkelkinder', filter(['grandchild'])],
          ]
        : [
            ['Eltern', filter(['mother', 'father'])],
            ['Geschwister', filter(['sibling'])],
            ['Großeltern', filter(['gmom', 'gdad'])],
            ['Partnerschaft', filter(['partner', 'ex'])],
            ['Kinder & Enkel', filter(['child', 'grandchild'])],
            ['Freunde', filter(['friend'])],
          ];
  const top =
    t === 'tree'
      ? ''
      : '<div class="card relationship-controls"><div class="section-title"><h2>' +
        (t === 'friends' ? 'Dein Freundeskreis' : 'Dein soziales Leben') +
        '</h2><span class="pill">' +
        all.filter((p) => p.alive).length +
        ' Kontakte</span></div><div class="button-row">' +
        btn('Neue Bekanntschaft', 'newFriend()', 'primary', s.age < 4 || (s.used.newFriend || 0) >= 2) +
        (s.age >= 18 && t !== 'friends'
          ? s.partner
            ? btn(
                s.married ? 'Familienplanung' : s.engaged ? 'Hochzeit planen' : 'Heiratsantrag',
                'partnerAction()',
              )
            : btn('Partner/in kennenlernen', 'datingModal()', 'secondary', !!s.used.date)
          : '') +
        (t !== 'friends' && s.age >= 18
          ? btn('Kind adoptieren', 'childModal(true)', 'secondary', !!s.used.child)
          : '') +
        '</div>' +
        (best
          ? '<p class="small" style="margin-top:10px">Beste Freundschaft: ' + esc(best.name) + '</p>'
          : '') +
        '</div>';
  return (
    heading('Beziehungen', 'Deine Familie, Freunde und die Menschen in deinem Leben.') +
    tabs(
      [
        ['family', 'Alle'],
        ['friends', 'Freunde'],
        ['tree', 'Generationen'],
      ],
      'family',
    ) +
    top +
    '<div class="relationship-sections">' +
    sections.map(([title, list]) => groupRelationships(title, list)).join('') +
    (!sections.some((x) => x[1].length) ? '<div class="empty">Hier erscheinen deine Kontakte.</div>' : '') +
    '</div>'
  );
};
const previousPersonModal4 = personModal;
personModal = function (pid) {
  previousPersonModal4(pid);
  const p = s.family.find((x) => x.id === pid && x.alive),
    el = document.querySelector('.modal');
  if (!p || p.role !== 'friend' || p.side || !el?.insertAdjacentHTML) return;
  el.insertAdjacentHTML(
    'beforeend',
    '<div class="divider"></div><h3>Freundschaft</h3><div style="margin:10px 0">' +
      meter('Beziehung', p.relation) +
      '</div><div class="button-row">' +
      (s.bestFriend === p.id
        ? '<span class="pill green">⭐ Beste Freundschaft</span>'
        : btn(
            'Beste Freunde werden',
            "askBestFriend('" + pid + "')",
            'primary',
            p.relation < 72 || !!s.used['best' + pid],
          )) +
      btn(
        'Gemeinsam etwas erleben',
        "friendOuting('" + pid + "')",
        'secondary',
        !!s.used['friendOut' + pid],
      ) +
      '</div>',
  );
};
function askBestFriend(pid) {
  const p = s.family.find((x) => x.id === pid && x.alive && x.role === 'friend');
  if (!p || p.relation < 72 || s.bestFriend === pid || s.used['best' + pid]) return;
  modal(
    'Beste Freunde werden?',
    '<div class="detail-card"><div class="club-heading"><span class="relationship-avatar">' +
      portraitFor(p) +
      '</span><div><h3>' +
      esc(p.name) +
      '</h3><p>Beziehung: ' +
      p.relation +
      '%</p></div></div><p>' +
      esc(p.name) +
      ' bedeutet dir viel. Möchtest du eure Freundschaft noch enger machen?</p></div>' +
      ['Ich möchte mit dir beste Freunde sein!', 'Ich möchte lieber alles so lassen, wie es ist.']
        .map(
          (a, i) =>
            '<button class="option" onclick="bestFriendResult(\'' + pid + "'," + i + ')">' + a + '</button>',
        )
        .join(''),
  );
}
function bestFriendResult(pid, i) {
  const p = s.family.find((x) => x.id === pid && x.alive);
  if (!p || p.relation < 72) return;
  s.used['best' + pid] = 1;
  if (i === 0) {
    s.bestFriend = pid;
    p.relation = clamp(p.relation + 12);
    changeStat('happy', 8);
    addLog(s, 'Du und ' + p.name + ' seid jetzt beste Freunde.', 'Beziehungen', 'good');
    forceClose();
    finish('Beste Freunde!');
  } else {
    forceClose();
    finish();
  }
}
function friendOuting(pid) {
  const p = s.family.find((x) => x.id === pid && x.alive);
  if (!p || s.used['friendOut' + pid]) return;
  modal(
    'Zeit mit ' + p.name,
    '<p>Was unternehmt ihr gemeinsam?</p>' +
      [
        'Gemeinsam einen Spaziergang machen',
        'Musik hören oder ein gemeinsames Hobby ausprobieren',
        'Ein Brettspiel oder einen Spieleabend machen',
      ]
        .map(
          (a, i) =>
            '<button class="option" onclick="friendOutingResult(\'' +
            pid +
            "'," +
            i +
            ')">' +
            a +
            '</button>',
        )
        .join(''),
  );
}
function friendOutingResult(pid, i) {
  const p = s.family.find((x) => x.id === pid && x.alive);
  if (!p || s.used['friendOut' + pid]) return;
  s.used['friendOut' + pid] = 1;
  p.relation = clamp(p.relation + (s.bestFriend === pid ? 13 : 10));
  changeStat('happy', [5, 7, 6][i]);
  adjustStress(-5);
  addLog(s, 'Du hast mit ' + p.name + ' einen schönen Nachmittag verbracht.', 'Beziehungen', 'good');
  forceClose();
  finish('Beziehung gestärkt.');
}
/* Notices join the existing yearly decision queue; each is persisted until acknowledged. */
function milestoneNotice(category, icon, title, text, details) {
  return { kind: 'notice', category, icon, title, text, details, opts: [{ label: 'Weiter' }] };
}
const previousYear4 = yearAdvance;
yearAdvance = function (l, opts = {}) {
  ensureLife(l);
  const before = l.age,
    prevDegree = l.degrees.length,
    oldRank = l.job?.level,
    oldJob = l.job?.id;
  const oldBest = l.bestFriend;
  const prevNames = new Set(l.family.map((x) => x.id)),
    priorPart = l.parttime;
  const w = workload(l);
  const effort = l.schedule.effort,
    workedHard = !!l.used.partWork;
  if (before >= 6) {
    const recovery = { reduced: 0, normal: 9, extra: 18 }[l.schedule.freeTime] ?? 9;
    const newStress = clamp(
      Math.round(
        l.stress * 0.48 +
          Math.max(0, w.total - 24) * 1.35 +
          (effort === 'high' ? 13 : effort === 'relaxed' ? -8 : 2) +
          10 -
          recovery +
          (l.used.stressRest ? -4 : 0),
      ),
    );
    l.stress = newStress;
    if (effort === 'high') {
      if (before < 18) {
        subjectList(l).forEach((f) => {
          l.school.scores[f.id] = clamp(l.school.scores[f.id] + 2);
        });
        l.edu = meanScore(l);
      }
      if (l.job) l.job.performance = clamp(l.job.performance + 6);
      if (l.study) l.edu = clamp(l.edu + 3);
    }
    if (effort === 'relaxed') l.happy = clamp(l.happy + 3);
  }
  previousYear4(l, opts);
  ensureLife(l);
  if (!l.alive) return;
  if (l.age === 6 || l.age === 10) {
    if (typeof syncRoyalSchoolV14 === 'function' && (l.royal || l.school.private14)) syncRoyalSchoolV14(l);
    if (l.school.schoolType !== 'Privat') {
      l.school.name = (l.age === 6 ? 'Grundschule ' : 'Gymnasium ') + l.city;
      l.school.schoolType = 'Öffentlich';
    }
  }
  if (priorPart && l.parttime === priorPart) {
    l.parttime.years++;
    l.parttime.performance = clamp(l.parttime.performance - (workedHard ? 1 : 3));
  }
  if (l.stress >= 78) {
    l.health = clamp(l.health - 4);
    l.happy = clamp(l.happy - 5);
    addLog(
      l,
      'Ein sehr voller Zeitplan belastet dich. Plane bei Bedarf mehr Erholung ein.',
      'Zeitplan',
      'bad',
    );
  }
  if (oldBest && !l.family.some((p) => p.id === oldBest && p.alive)) l.bestFriend = null;
  const notices = [];
  if (l.age === 6)
    notices.push(
      milestoneNotice(
        'Bildung',
        '🏫',
        'Dein erster Schultag',
        'Du wirst eingeschult und beginnst ein neues Kapitel.',
        [
          ['Schule', l.school.name],
          ['Schulart', l.school.schoolType === 'Privat' ? 'Privat – Eltern zahlen' : 'Öffentlich'],
          ['Stufe', '1. Klasse'],
          ['Dauer', '4 Spieljahre'],
        ],
      ),
    );
  if (l.age === 10)
    notices.push(
      milestoneNotice(
        'Bildung',
        '🎒',
        'Willkommen am Gymnasium',
        'Du wechselst auf die weiterführende Schule und lernst eine neue Klasse kennen.',
        [
          ['Schule', l.school.name],
          ['Klasse', '5'],
          ['Ziel', 'Abitur'],
        ],
      ),
    );
  if (l.age === 18)
    notices.push(
      milestoneNotice(
        'Bildung',
        '🎓',
        'Abitur bestanden!',
        l.royal
          ? 'Du bist volljährig und kannst nun die Aufgaben des Königshauses übernehmen.'
          : 'Du bist volljährig und kannst jetzt studieren, eine Ausbildung beginnen oder arbeiten.',
        [
          ['Abschluss', 'Abitur'],
          ['Notenschnitt', schoolAverage(l)],
          [
            'Studiengebühren in Deutschland',
            l.country === 'DE' ? '0 € (öffentlich, im Spiel)' : 'Landesspezifisch',
          ],
        ],
      ),
    );
  if (l.degrees.length > prevDegree) {
    const degree = l.degrees[l.degrees.length - 1];
    notices.push(
      milestoneNotice(
        'Ausbildung',
        '🎓',
        'Abschluss geschafft!',
        degree.name + ' liegt erfolgreich hinter dir.',
        [
          ['Abschluss', degree.name],
          ['Alter', l.age + ' Jahre'],
          ['Fächer', degree.subjects?.join(' & ') || '–'],
        ],
      ),
    );
  }
  if (l.job && l.job.id === oldJob && l.job.level > oldRank) {
    notices.push(
      milestoneNotice(
        'Beruf',
        '💼',
        'Du wurdest befördert!',
        jobInfo(l).levels[l.job.level] + ' ist deine neue Position.',
        [
          ['Arbeitgeber', l.job.employer],
          ['Jahresbrutto', money(l, l.job.salary)],
        ],
      ),
    );
  }
  for (const p of l.family.filter((x) => !prevNames.has(x.id) && x.role === 'sibling').slice(0, 1)) {
    notices.push(
      milestoneNotice(
        'Familie',
        '👶',
        'Ein neues Geschwisterchen!',
        p.name + ' ist jetzt Teil deiner Familie.',
        [
          ['Name', p.name],
          ['Beziehung', p.gender === 'w' ? 'Schwester' : 'Bruder'],
        ],
      ),
    );
  }
  if (opts.events !== false && notices.length) {
    const prior = [l.event, ...l.eventQueue].filter(Boolean);
    l.event = notices.shift();
    l.eventQueue = [...notices, ...prior];
  }
};
const oldApply4 = applyEvent;
applyEvent = function (l, i) {
  if (l.event?.kind === 'notice') {
    l.event = l.eventQueue?.shift() || null;
    return;
  }
  oldApply4(l, i);
};
const oldEventModal4 = eventModal;
eventModal = function () {
  const e = s?.event;
  if (!e || e.kind !== 'notice') {
    oldEventModal4();
    return;
  }
  modal(
    e.title,
    '<span class="pill gold">' +
      esc(e.category) +
      ' · ' +
      s.age +
      ' Jahre</span><div class="milestone-box"><span class="milestone-icon">' +
      e.icon +
      '</span><h3>' +
      esc(e.title) +
      '</h3><p>' +
      esc(e.text) +
      '</p></div><table class="table-simple milestone-table"><tbody>' +
      e.details.map(([k, v]) => '<tr><td>' + esc(k) + '</td><td>' + esc(v) + '</td></tr>').join('') +
      '</tbody></table><div class="button-row milestone-confirm">' +
      btn('Weiter', 'resolveEvent(0)', 'primary') +
      '</div>',
    { locked: true },
  );
};
const oldSchoolView4 = schoolView;
schoolView = function () {
  const html = oldSchoolView4();
  if (!hasSchool() || (tab && tab !== 'summary')) return html;
  const idx = html.indexOf('<div class="card">');
  return idx >= 0
    ? html.slice(0, idx) +
        '<div class="school-actions-compact"><button class="activity-entry" onclick="go(\'career\',\'schedule\')"><span class="activity-icon">📅</span><span class="activity-text"><b>Zeitplan</b><small>Stress: ' +
        stressLevel() +
        '% · ' +
        workload().total +
        ' Std. pro Woche</small></span><span class="activity-open">Öffnen</span></button>' +
        (s.age >= 13
          ? careerMenuBtn('💰', 'Schülerjobs', 'Kleine Aufträge & Teilzeitstellen', "go('career','gigs')")
          : '') +
        '</div>' +
        html.slice(idx)
    : html;
};
/* Chronological journal and a focused compact home page. */
timeline = function () {
  const grouped = {};
  let data = showAllLog ? [...s.log] : s.log.slice(0, 55);
  data.reverse().forEach((e) => {
    (grouped[e.age] ??= []).push(e);
  });
  return (
    '<div class="journal-scroll" id="journalScroll" tabindex="0" aria-label="Lebenschronik">' +
    Object.keys(grouped)
      .sort((a, b) => a - b)
      .map(
        (a) =>
          '<section class="journal-year ' +
          (Number(a) === s.age ? 'current-year' : '') +
          '"><div class="journal-year-header"><span class="journal-age">Alter ' +
          a +
          (a === '1' ? ' Jahr' : ' Jahre') +
          '</span><span class="small">' +
          (s.baseYear + Number(a) - s.startAge) +
          '</span></div>' +
          grouped[a]
            .map(
              (e) =>
                '<div class="journal-entry ' +
                e.tone +
                '"><span class="journal-dot"></span><div>' +
                esc(e.text) +
                '<span class="journal-category">' +
                esc(e.type) +
                '</span></div></div>',
            )
            .join('') +
          '</section>',
      )
      .join('') +
    '</div>'
  );
};
homeView = function () {
  const ph = phase();
  return (
    '<div class="card life-journal"><div class="section-title"><div><div class="eyebrow">' +
    birthYear(s) +
    ' · Dein Lebensweg</div><h2>Deine Lebenschronik</h2></div><span class="pill green">' +
    s.age +
    ' Jahre</span></div>' +
    timeline() +
    (s.log.length > 55
      ? '<div style="text-align:center;margin-top:12px">' +
        btn(showAllLog ? 'Letzte Ereignisse' : 'Ganze Chronik', 'showAllLog=!showAllLog;render()') +
        '</div>'
      : '') +
    '</div><div class="phase-strip"><div><h3>' +
    ph[0] +
    '</h3><p>' +
    ph[1] +
    '</p></div>' +
    btn(ph[3], "go('" + ph[2] + "')", 'primary') +
    '</div><div class="quick-grid">' +
    (s.age >= 6 && s.age < 18
      ? quick('🏫', 'Schule', 'Noten, Mitschüler & AGs', 'school')
      : quick('🎓', 'Karriere', 'Studium & Arbeit', 'career')) +
    quick('👥', 'Beziehungen', 'Freunde & Familie', 'family') +
    quick('💰', 'Vermögen', 'Immobilien, Autos & Geld', 'money') +
    '</div>'
  );
};
const oldRender4 = render;
render = function () {
  oldRender4();
  if (!s) return;
  const j = $('#journalScroll');
  if (j && typeof j.scrollHeight === 'number') j.scrollTop = j.scrollHeight;
};
