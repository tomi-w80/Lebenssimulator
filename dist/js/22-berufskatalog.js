/* Broad profession catalog with fictional, country-scaled game salaries. */
COUNTRIES.DE.cities.push(
  ...[
    'Magdeburg',
    'Potsdam',
    'Schwerin',
    'Kiel',
    'Bremen',
    'Düsseldorf',
    'Wiesbaden',
    'Mainz',
    'Saarbrücken',
    'Stuttgart',
    'Erfurt',
  ].filter((x) => !COUNTRIES.DE.cities.includes(x)),
);
COUNTRIES.GB.cities.push('Cardiff', 'Belfast', 'Liverpool', 'Birmingham', 'York');
STUDIES.push(
  {
    id: 'dentistry',
    name: 'Zahnmedizin',
    icon: '🦷',
    years: 5,
    desc: 'Zähne, Diagnostik und Behandlung',
    min: 72,
  },
  {
    id: 'vetmed',
    name: 'Tiermedizin',
    icon: '🐾',
    years: 5,
    desc: 'Tiergesundheit und Veterinärmedizin',
    min: 70,
  },
  { id: 'pharmacy', name: 'Pharmazie', icon: '💊', years: 5, desc: 'Arzneimittelwissenschaft', min: 66 },
  {
    id: 'socialwork',
    name: 'Soziale Arbeit',
    icon: '🤝',
    years: 3,
    desc: 'Beratung und soziale Unterstützung',
    min: 45,
  },
  { id: 'biology', name: 'Biologie', icon: '🔬', years: 3, desc: 'Lebewesen, Umwelt und Forschung', min: 53 },
  {
    id: 'physics',
    name: 'Physik',
    icon: '🧪',
    years: 3,
    desc: 'Naturgesetze, Experimente und Technik',
    min: 60,
  },
  {
    id: 'history',
    name: 'Geschichte',
    icon: '📜',
    years: 3,
    desc: 'Gesellschaft, Quellen und Geschichte',
    min: 45,
  },
);
TRAINING.push(
  ...[
    ['plumber', 'Anlagenmechanik für Sanitär & Heizung', '🔧', 'Heizung, Wasser und Haustechnik'],
    ['carpenter', 'Tischlerei', '🪚', 'Holz, Möbel und Innenausbau'],
    ['baker', 'Bäckerei', '🥨', 'Backwaren und Lebensmittel'],
    ['rail', 'Eisenbahnverkehr', '🚆', 'Zugverkehr und Fahrbetrieb'],
    ['fire', 'Feuerwehrdienst', '🚒', 'Rettung, Brandschutz und Technik'],
    ['rescue', 'Notfallsanitäter/in', '🚑', 'Rettungsdienst und Versorgung'],
    ['hotel', 'Hotelfach', '🏨', 'Gästebetreuung und Hotelbetrieb'],
    ['garden', 'Garten- und Landschaftsbau', '🌱', 'Pflanzen, Gärten und Freiflächen'],
    ['administration', 'Verwaltungsfachangestellte/r', '📋', 'Verwaltung und öffentlicher Dienst'],
    ['media', 'Mediengestaltung', '🎨', 'Design, Gestaltung und Produktion'],
    ['logistics', 'Fachkraft für Lagerlogistik', '📦', 'Warenwirtschaft und Transport'],
    ['farmer', 'Landwirtschaft', '🚜', 'Pflanzenbau und Tierhaltung'],
    ['dentalass', 'Zahnmedizinische Assistenz', '🦷', 'Praxis und Patientenbetreuung'],
    ['optician', 'Augenoptik', '👓', 'Sehtests, Brillen und Kundenberatung'],
    ['hair', 'Friseurhandwerk', '💇', 'Haarschnitt und Styling'],
    ['banking', 'Bankkaufmann/-frau', '🏦', 'Bankwesen und Finanzen'],
    ['flightcrew', 'Flugbegleitung', '✈️', 'Service und Betreuung im Flugzeug'],
  ].map(([id, name, icon, desc]) => ({ id, name, icon, desc, years: 3 })),
);
const V12_JOB_SECTORS = [
  [
    'Gesundheit & Soziales',
    [
      ['dentist', 'Zahnarzt/Zahnärztin', '🦷', 76000, ['dentistry'], ['Zahnmedizin', 'Praxisleitung']],
      ['veterinarian', 'Tierarzt/Tierärztin', '🐾', 53000, ['vetmed'], ['Tierarzt/-ärztin', 'Praxisleitung']],
      ['pharmacist', 'Apotheker/in', '💊', 58200, ['pharmacy'], ['Apotheker/in', 'Leitung']],
      [
        'socialworker',
        'Sozialarbeiter/in',
        '🤝',
        42000,
        ['socialwork'],
        ['Soziale Beratung', 'Teamleitung', 'Fachbereichsleitung'],
      ],
      [
        'rescueworker',
        'Notfallsanitäter/in',
        '🚑',
        41000,
        ['rescue'],
        ['Rettungsdienst', 'Praxisanleitung', 'Wachenleitung'],
      ],
      [
        'dentalassistant',
        'Zahnmedizinische Fachangestellte/r',
        '🦷',
        32000,
        ['dentalass'],
        ['Assistenz', 'Praxisorganisation'],
      ],
      ['optics', 'Augenoptiker/in', '👓', 34000, ['optician'], ['Fachkraft', 'Geschäftsleitung']],
      ['carehelper', 'Pflegeassistenz', '🩹', 28800, null, ['Assistenz', 'Erfahrene Assistenz']],
    ],
  ],
  [
    'Handwerk, Bau & Technik',
    [
      [
        'plumberjob',
        'Anlagenmechaniker/in',
        '🔧',
        39000,
        ['plumber'],
        ['Geselle/Gesellin', 'Fachkraft', 'Betriebsleitung'],
      ],
      [
        'woodworker',
        'Tischler/in',
        '🪚',
        36000,
        ['carpenter'],
        ['Geselle/Gesellin', 'Meister/in', 'Werkstattleitung'],
      ],
      [
        'gardenjob',
        'Gärtner/in',
        '🌱',
        33000,
        ['garden'],
        ['Fachkraft', 'Vorarbeiter/in', 'Betriebsleitung'],
      ],
      [
        'solartech',
        'Solartechniker/in',
        '☀️',
        45000,
        ['electric', 'engineering'],
        ['Techniker/in', 'Projektleitung'],
      ],
      ['constructionhelper', 'Bauhelfer/in', '🧱', 32000, null, ['Bauhelfer/in', 'Vorarbeiter/in']],
      ['hairstylist', 'Friseur/in', '💇', 27000, ['hair'], ['Fachkraft', 'Salonleitung']],
    ],
  ],
  [
    'Verkehr, Sicherheit & Verwaltung',
    [
      [
        'trainoperator',
        'Lokführer/in',
        '🚆',
        45000,
        ['rail'],
        ['Triebfahrzeugführer/in', 'Ausbilder/in', 'Leitung'],
      ],
      [
        'firefighter',
        'Feuerwehrkraft',
        '🚒',
        42000,
        ['fire'],
        ['Einsatzkraft', 'Gruppenleitung', 'Wachenleitung'],
      ],
      [
        'civilservant',
        'Verwaltungsfachkraft',
        '📋',
        39000,
        ['administration'],
        ['Sachbearbeitung', 'Teamleitung', 'Amtsleitung'],
      ],
      [
        'customsofficer',
        'Zollverwaltung',
        '🛂',
        46000,
        ['administration', 'law'],
        ['Zollfachkraft', 'Sachgebietsleitung'],
      ],
      ['flightattendant', 'Flugbegleiter/in', '✈️', 33500, ['flightcrew'], ['Cabin Crew', 'Purser/in']],
      [
        'warehouse',
        'Lagerlogistik-Fachkraft',
        '📦',
        35000,
        ['logistics'],
        ['Fachkraft', 'Schichtleitung', 'Logistikleitung'],
      ],
      ['courier', 'Kurierfahrer/in', '🚐', 28000, null, ['Kurierdienst', 'Tourenleitung']],
      [
        'museumguide',
        'Museumsmitarbeiter/in',
        '🏛️',
        31000,
        ['history', 'administration'],
        ['Mitarbeiter/in', 'Sammlungsleitung'],
      ],
    ],
  ],
  [
    'Wissenschaft, Medien & Finanzen',
    [
      [
        'biologist',
        'Biologe/Biologin',
        '🔬',
        48000,
        ['biology'],
        ['Forschung', 'Projektleitung', 'Institutsleitung'],
      ],
      [
        'physicist',
        'Physiker/in',
        '🧪',
        57000,
        ['physics'],
        ['Forschung', 'Projektleitung', 'Institutsleitung'],
      ],
      [
        'meteorologist',
        'Meteorologe/Meteorologin',
        '🌦️',
        49000,
        ['physics', 'geography'],
        ['Analyse', 'Senior', 'Leitung'],
      ],
      [
        'urbanplanner',
        'Stadtplaner/in',
        '🏙️',
        47500,
        ['geography', 'architecture'],
        ['Stadtplanung', 'Projektleitung'],
      ],
      [
        'bankadvisor',
        'Bankberater/in',
        '🏦',
        43000,
        ['banking', 'economy'],
        ['Beratung', 'Filialleitung', 'Regionalleitung'],
      ],
      [
        'graphicdesigner',
        'Grafikdesigner/in',
        '🎨',
        37500,
        ['media'],
        ['Junior', 'Designer/in', 'Art Direction'],
      ],
      ['historian', 'Historiker/in', '📜', 42000, ['history'], ['Wissenschaft', 'Projektleitung']],
      [
        'dataanalyst',
        'Datenanalyst/in',
        '📊',
        54000,
        ['cs', 'physics', 'economy'],
        ['Analyst/in', 'Senior', 'Teamleitung'],
      ],
    ],
  ],
  [
    'Gastronomie, Handel & Landwirtschaft',
    [
      ['bakerjob', 'Bäcker/in', '🥨', 31000, ['baker'], ['Fachkraft', 'Meister/in', 'Backstubenleitung']],
      ['hoteljob', 'Hotelfachkraft', '🏨', 34000, ['hotel'], ['Service', 'Teamleitung', 'Hotelleitung']],
      ['farmerjob', 'Landwirt/in', '🚜', 36000, ['farmer'], ['Fachkraft', 'Betriebsleitung']],
      ['reception', 'Rezeptionist/in', '🛎️', 29500, null, ['Empfang', 'Teamleitung']],
      ['barista', 'Barista', '☕', 26000, null, ['Barista', 'Schichtleitung', 'Caféleitung']],
      ['customerservice', 'Kundenservice', '☎️', 32000, null, ['Kundenberatung', 'Teamleitung']],
    ],
  ],
];
for (const [sector, jobs] of V12_JOB_SECTORS) {
  for (const [id, name, icon, salary, requires, levels] of jobs)
    JOBS.push({ id, name, icon, salary, requires: requires || undefined, levels, sector });
}
const JOB_GROUPS_V12 = [
  ['Gesundheit & Soziales', ['doctor', 'nurse', 'care', 'psych', 'surgeon', 'primary', 'teacher']],
  ['Handwerk, Bau & Technik', ['engineer', 'architect', 'mechanic', 'electric', 'developer', 'ailead']],
  ['Verkehr, Sicherheit & Verwaltung', ['police', 'delivery', 'office', 'airlinepilot', 'policy']],
  [
    'Wissenschaft, Medien & Finanzen',
    [
      'geo',
      'journalist',
      'manager',
      'lawyer',
      'corporatelaw',
      'investmentbank',
      'privateequity',
      'executive',
      'consultant',
    ],
  ],
  ['Gastronomie, Handel & Landwirtschaft', ['cook', 'sales', 'waiter']],
  [
    'Kunst, Sport & Medien',
    ['actor', 'singer', 'athlete', 'creator', 'eliteathlete', 'filmstar', 'business'],
  ],
];
function jobsPageV12() {
  const available =
    s.age >= 18 &&
    s.school.finished &&
    !s.study &&
    !s.retired &&
    !s.company &&
    !s.royal &&
    !s.politics.paid &&
    s.politics.rank < 2;
  const list = JOBS.map((j) => ({
    j,
    sector: j.sector || JOB_GROUPS_V12.find((x) => x[1].includes(j.id))?.[0] || 'Weitere Berufe',
  }));
  return (
    simpleBack('career') +
    simpleTop(
      'Stellenangebote',
      ctry(s).flag + ' ' + ctry(s).name + ' · ' + JOBS.length + ' Berufe (Spielgehälter)',
    ) +
    JOB_GROUPS_V12.map(([sector]) =>
      simpleGroup(
        sector,
        list
          .filter((x) => x.sector === sector)
          .map(({ j }) => {
            const qualification =
              j.requires
                ?.map((id) => [...STUDIES, ...TRAINING].find((x) => x.id === id)?.name || id)
                .join(' / ') || (j.skill ? 'Talent ' + j.threshold + ' %' : 'Ohne speziellen Abschluss');
            return simpleItem(
              j.icon,
              j.name,
              fmt(salary(s, j.id === 'teacher' ? 22000 : j.salary)) + ' brutto/Jahr · ' + qualification,
              'jobModal(' + JSON.stringify(j.id) + ')',
              !available || !hasQualification(s, j) || s.job?.id === j.id,
            );
          }),
      ),
    ).join('') +
    simpleGroup(
      'Weitere Berufe',
      list
        .filter((x) => x.sector === 'Weitere Berufe')
        .map(({ j }) =>
          simpleItem(
            j.icon,
            j.name,
            fmt(salary(s, j.salary)) + ' brutto/Jahr',
            'jobModal(' + JSON.stringify(j.id) + ')',
            !available || !hasQualification(s, j),
          ),
        ),
    ) +
    simpleGroup(
      '',
      simpleItem('📋', 'Ausführlicher Stellenmarkt', 'Bisherige Ansicht', simpleGo('career', 'fulljobs')),
    )
  );
}
