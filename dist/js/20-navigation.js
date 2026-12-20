/* V12: navigation layer; the existing game state and detailed views are retained. */
const simpleOriginalView = renderView,
  simpleOriginalProfile = profilePanel,
  simpleOriginalNav = mobileNavHTML,
  simpleOriginalStats = quickStats,
  simpleOriginalAside = rightbar,
  simpleOriginalRow = row;
let simpleLogLimit = 24;
const simp = () => preferences.interface !== 'detailed';
function simpleGo(v, t = '') {
  return 'go(' + JSON.stringify(v) + ',' + JSON.stringify(t) + ')';
}
function simpleItem(icon, title, desc, action, lock = false, extra = '') {
  return (
    '<button type="button" class="simple-item" onclick="' +
    esc(action) +
    '"' +
    disabled(lock) +
    '><span class="simple-icon" aria-hidden="true">' +
    icon +
    '</span><span class="simple-copy"><b>' +
    esc(title) +
    '</b>' +
    (desc ? '<small>' + esc(desc) + '</small>' : '') +
    '</span>' +
    (lock || extra ? '<span class="simple-extra">' + esc(lock ? 'Gesperrt' : extra) + '</span>' : '') +
    '</button>'
  );
}
function simpleGroup(title, rows) {
  const content = Array.isArray(rows) ? rows.join('') : rows;
  return content
    ? '<section class="simple-group">' +
        (title ? '<h2>' + esc(title) + '</h2>' : '') +
        '<div class="simple-list">' +
        content +
        '</div></section>'
    : '';
}
function simpleTop(title, subtitle = '') {
  return (
    '<header class="simple-heading"><h1>' +
    esc(title) +
    '</h1>' +
    (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') +
    '</header>'
  );
}
function simpleFull(v) {
  return simpleGroup(
    '',
    simpleItem('⚙️', 'Ausführliche Übersicht', 'Weitere Details und Einstellungen', simpleGo(v, 'full')),
  );
}
function simpleBack(v, t = '', label = 'Zurück') {
  return '<button class="simple-back" onclick="' + esc(simpleGo(v, t)) + '">‹ ' + esc(label) + '</button>';
}
function simpleMetrics(pairs) {
  return (
    '<div class="simple-metrics">' +
    pairs
      .map(([label, value]) => '<div><small>' + esc(label) + '</small><b>' + esc(value) + '</b></div>')
      .join('') +
    '</div>'
  );
}
function simpleMore() {
  simpleLogLimit += 24;
  render();
}
function simpleHome() {
  const list = s.log.slice(0, simpleLogLimit),
    groups = new Map();
  list.forEach((e) => {
    if (!groups.has(e.age)) groups.set(e.age, []);
    groups.get(e.age).push(e);
  });
  return (
    simpleTop('Lebenschronik', birthYear(s) + ' · ' + s.age + ' Jahre') +
    '<section class="simple-journal">' +
    Array.from(
      groups,
      ([age, entries]) =>
        '<section class="simple-year"><h2>Alter ' +
        age +
        ' ' +
        (age === 1 ? 'Jahr' : 'Jahre') +
        '</h2>' +
        entries
          .map(
            (e) =>
              '<p class="simple-entry ' +
              (e.tone === 'good' ? 'positive' : e.tone === 'bad' ? 'negative' : '') +
              '">' +
              esc(e.text) +
              '</p>',
          )
          .join('') +
        '</section>',
    ).join('') +
    (!list.length ? '<p class="empty">Deine Geschichte beginnt.</p>' : '') +
    (s.log.length > list.length
      ? '<button class="simple-back" onclick="simpleMore()">Ältere Ereignisse laden</button>'
      : '') +
    '</section>'
  );
}
function simpleSchool() {
  if (s.age < 6)
    return (
      simpleTop('Kindheit', 'Deine Schulzeit beginnt mit 6 Jahren.') +
      simpleGroup('Dein Alltag', [
        simpleItem('🎨', 'Aktivitäten', 'Spielen, lesen und Talente entdecken', simpleGo('activity')),
        simpleItem('❤️', 'Familie', 'Zeit mit deinen Eltern und Geschwistern', simpleGo('family')),
      ])
    );
  const active = hasSchool();
  return (
    simpleTop(
      active ? 'Schule' : 'Schulabschluss',
      active
        ? (s.school.customName || s.school.name || s.school.type) + ' · Klasse ' + classLevel()
        : 'Deine Schulzeit ist abgeschlossen',
    ) +
    simpleMetrics([
      ['Notendurchschnitt', schoolAverage()],
      ['Bildung', s.edu + ' %'],
    ]) +
    simpleGroup('Schulalltag', [
      simpleItem(
        '📚',
        'Für die Schule lernen',
        active ? 'Alle Fächer verbessern' : 'Schule abgeschlossen',
        'generalSchoolLearn()',
        !active || (s.used.generalStudy || 0) >= 4,
      ),
      simpleItem('📝', 'Noten & Zeugnisse', 'Deine Schulfächer und Leistungen', simpleGo('school', 'grades')),
      simpleItem(
        '👥',
        'Klasse & Lehrer',
        'Deine Mitschüler und Lehrkräfte',
        simpleGo('school', 'people'),
        !active,
      ),
      simpleItem(
        '🎭',
        'Arbeitsgemeinschaften',
        'Chor, Sport, Theater und mehr',
        simpleGo('school', 'clubs'),
        !active,
      ),
      simpleItem('🗳️', 'Klassensprecher', 'Kandidatur und Wahl', simpleGo('school', 'election'), !active),
      simpleItem(
        '💬',
        'Lehrergespräch',
        'Mit einer Lehrkraft sprechen',
        'schoolExtra(0)',
        !active || !!s.used.teacherTalk,
      ),
      simpleItem(
        '🚌',
        'Klassenfahrt',
        'Gemeinsam mit der Klasse reisen',
        'schoolExtra(1)',
        !active || !!s.used.classTrip,
      ),
      simpleItem(
        '🏫',
        'Schule wechseln',
        'Eine andere Schule auswählen',
        'schoolTransferModal()',
        !active || !!s.used.transfer,
      ),
      simpleItem('📅', 'Zeitplan', 'Lernen, Freizeit und Stress', simpleGo('career', 'schedule'), !active),
    ]) +
    (!s.royal && s.age >= 13
      ? simpleGroup('Nebenverdienst', [
          simpleItem('💵', 'Kleine Aufträge', 'Selbst Geld verdienen', simpleGo('career', 'gigs')),
          simpleItem(
            '🕒',
            'Teilzeit & Schülerjobs',
            'Stundenlohn und Arbeitszeit',
            simpleGo('career', 'parttime'),
          ),
        ])
      : '') +
    (s.royal
      ? simpleGroup(
          'Königshaus',
          simpleItem('👑', 'Königliche Aufgaben', 'Deine Familie und Pflichten', simpleGo('career')),
        )
      : '') +
    simpleFull('school')
  );
}
function simpleCareer() {
  if (s.royal) return royalPageV12();
  if (s.age < 6) return simpleSchool();
  const r = (i, t, d, k, l = false) => simpleItem(i, t, d, simpleGo('career', k), l);
  return (
    simpleTop('Beruf & Bildung', status(s)) +
    simpleGroup('Dein aktueller Weg', [
      s.company ? r('🏢', s.company.name, 'Firma verwalten', 'company') : '',
      s.job ? r('💼', jobInfo(s)?.name || 'Dein Job', fmt(s.job.salary) + ' brutto / Jahr', 'full') : '',
      s.study
        ? r(
            '🎓',
            studyInfo(s)?.name || 'Deine Ausbildung',
            'Fortschritt, Lernen und Prüfungen',
            s.study.kind === 'university' ? 'campus' : 'full',
          )
        : '',
      hasSchool()
        ? simpleItem('🏫', 'Schule', 'Klasse ' + classLevel() + ' · Ø ' + schoolAverage(), simpleGo('school'))
        : '',
      s.retired ? r('🌿', 'Ruhestand', 'Rente und Lebenslauf', 'full') : '',
    ]) +
    simpleGroup('Arbeit', [
      r('💼', 'Stellenangebote', 'Vollzeitstellen und Bewerbungen', 'jobs', s.age < 18),
      r('💸', 'Top-Verdiener', 'Berufe mit hohen Einkommenschancen', 'premiumjobs', s.age < 18),
      r(
        '🕒',
        'Teilzeitstellen',
        s.parttime ? s.parttime.name : 'Flexible Arbeitszeiten',
        'parttime',
        s.age < 13,
      ),
      r('🧰', 'Kleine Aufträge', 'Geld durch einzelne Aufträge verdienen', 'gigs', s.age < 13),
      r('🌟', 'Besondere Karrieren', 'Musik, Sport, Film und mehr', 'special'),
      r('📅', 'Zeitplan', 'Wochenstunden und Stress', 'schedule', s.age < 6),
    ]) +
    simpleGroup('Ausbildung & Studium', [
      r('🎓', 'Studiengänge', 'Lehramt, Jura, Politik, Medizin und mehr', 'study', s.age < 18),
      r('🛠️', 'Berufsausbildung', 'Berufe praktisch erlernen', 'training', s.age < 18),
      r(
        '📜',
        'Berufe nach Abschluss',
        'Passende Stellen für deine Abschlüsse',
        'graduatejobs',
        !s.degrees.length,
      ),
      r('🧭', 'Berufsberatung', 'Passende Berufe entdecken', 'advice', s.age < 13),
      simpleItem(
        '📖',
        'Schulzeugnisse',
        'Noten und bisherige Abschlüsse',
        simpleGo('school', 'grades'),
        s.age < 6,
      ),
    ]) +
    simpleGroup('Weitere Laufbahnen', [
      r(
        '🏭',
        s.company ? 'Unternehmen verwalten' : 'Unternehmen gründen',
        'Branche, Investoren, Produkte und Mitarbeiter',
        'company',
        s.age < 18,
      ),
      simpleItem('🏛️', 'Politik', 'Parteien, Wahlen und öffentliche Ämter', simpleGo('politics')),
    ]) +
    simpleFull('career')
  );
}
function simpleMoney() {
  const f = financeSnapshot(s),
    r = (i, t, d, k, l = false) => simpleItem(i, t, d, simpleGo('money', k), l);
  return (
    simpleTop('Vermögen') +
    simpleMetrics([
      ['Kontostand', fmt(s.cash)],
      ['Nettovermögen', fmt(f.netWorth)],
    ]) +
    simpleGroup('Finanzen', [
      simpleItem('💰', 'Finanzbericht', 'Einkommen, Ausgaben und Vermögen', 'financialReport()'),
      r('🏦', 'Bank & Kredite', 'Sparen, Geld einzahlen und Darlehen', 'bank'),
      r('📈', 'Börse & Anlagen', 'Aktien und Fonds', 'exchange', s.age < 18),
      r('🧾', 'Haushaltsbudget', 'Laufende Kosten und Versicherungen', 'budget'),
      r('📊', 'Wirtschaft', 'Inflation, Zinsen und Jahresvergleich', 'economy'),
      s.married
        ? simpleItem('🤝', 'Gemeinschaftskonto', 'Ehevermögen und Kontoverteilung', 'jointAccountModal()')
        : '',
    ]) +
    simpleGroup('Besitz', [
      r('🏠', 'Immobilien', 'Häuser und Wohnungen kaufen', 'shop', s.age < 18),
      r('🚗', 'Fahrzeuge', 'Autos kaufen und verwalten', 'cars', s.age < 18),
      r('🔑', 'Mein Eigentum', s.assets.length + ' Immobilien & Fahrzeuge', 'assets'),
      r('🏘️', 'Vermietung', 'Immobilien als Einnahmequelle', 'rentals', s.age < 18),
      r('🎒', 'Gegenstände & Sammlungen', s.items.length + ' Gegenstände', 'collections'),
      s.royal
        ? simpleItem(
            '🏰',
            'Schlösser & Burgen',
            'Residenzen erwerben und verwalten',
            simpleGo('career', 'royalcastles'),
          )
        : '',
      simpleItem('🛍️', 'Einkaufen', 'Kleidung, Schmuck, Technik und mehr', simpleGo('activity', 'shopping')),
    ]) +
    simpleGroup('Haushalt', [
      simpleItem('🏡', 'Wohnsituation', s.housing, 'housingModal()', s.age < 18 || !!s.royal),
      simpleItem(
        '🧺',
        'Lebensstandard',
        s.lifeStyle === 'luxus' ? 'Luxuriös' : s.lifeStyle === 'sparsam' ? 'Sparsam' : 'Normal',
        'simpleLifestyle()',
        s.age < 18,
      ),
    ]) +
    simpleFull('money')
  );
}
function simpleLifestyle() {
  modal(
    'Lebensstandard',
    '<div class="simple-list">' +
      [
        ['🌿', 'Sparsam', 'sparsam'],
        ['🏡', 'Normal', 'normal'],
        ['💎', 'Luxuriös', 'luxus'],
      ]
        .map(([i, n, k]) => simpleItem(i, n, '', 'simpleSetLife(' + JSON.stringify(k) + ')'))
        .join('') +
      '</div>',
  );
}
function simpleSetLife(k) {
  forceClose();
  setLifestyle(k);
}
function simpleFamily() {
  const alive = s.family.filter((p) => p.alive),
    dead = s.family.filter((p) => !p.alive),
    roles = [
      ['Partnerschaft', ['partner']],
      ['Kinder', ['child']],
      ['Eltern', ['mother', 'father']],
      ['Geschwister', ['sibling']],
      ['Großeltern', ['gmom', 'gdad']],
      ['Enkelkinder', ['grandchild']],
      ['Schwiegerkinder', ['inlaw']],
      ['Freunde', ['friend']],
      ['Frühere Partnerschaften', ['ex']],
    ];
  const included = roles.flatMap((x) => x[1]);
  return (
    simpleTop('Beziehungen') +
    roles
      .map(([t, rs]) => simpleGroup(t, alive.filter((p) => rs.includes(p.role)).map(relationshipRow)))
      .join('') +
    simpleGroup('Weitere Kontakte', alive.filter((p) => !included.includes(p.role)).map(relationshipRow)) +
    simpleGroup('Kontakte & Familie', [
      simpleItem(
        '🤝',
        'Neue Freundschaft',
        'Lerne jemanden kennen',
        'newFriend()',
        s.age < 4 || (s.used.newFriend || 0) >= 2,
      ),
      !s.partner
        ? simpleItem(
            s.royal && s.age >= 18 ? '👑' : '💞',
            s.royal && s.age >= 18 ? 'Adlige kennenlernen' : 'Partner/in kennenlernen',
            'Entdecke neue Bekanntschaften',
            'datingModal()',
            s.age < 14 || !!s.used.date,
          )
        : '',
      simpleItem(
        '👶',
        'Kind adoptieren',
        'Familie vergrößern',
        'childModal(true)',
        s.age < 18 || !!s.used.child,
      ),
      simpleItem(
        '🧺',
        'Familienausflug',
        'Gemeinsame Erinnerungen schaffen',
        'familyOutingModal()',
        !!s.used.familyOuting,
      ),
      simpleItem(
        '🌳',
        'Stammbaum & Generationen',
        'Familiengeschichte und Nachlass',
        simpleGo('family', 'tree'),
      ),
    ]) +
    (dead.length
      ? '<details class="simple-memories"><summary>Verstorbene Angehörige (' +
        dead.length +
        ')</summary>' +
        simpleGroup('', dead.map(relationshipRow)) +
        '</details>'
      : '') +
    simpleFull('family')
  );
}
function simpleActivities() {
  const r = (i, t, d, k, l = false) => simpleItem(i, t, d, simpleGo('activity', k), l);
  return (
    simpleTop('Aktivitäten') +
    simpleGroup('Alltag', [
      r('🏥', 'Gesundheit', 'Arzt, Vorsorge und Erholung', 'health'),
      r('🎵', 'Talente & Hobbys', 'Musik, Sport, Schauspiel, Lesen', 'skills'),
      r('🎬', 'Freizeit & Kultur', 'Kino, Konzerte und Ausflüge', 'outings'),
      r('🐾', 'Haustiere', 'Tiere adoptieren und versorgen', 'pets'),
      r('🛍️', 'Einkaufen', 'Gegenstände und Kleidung', 'shopping'),
      r('📱', 'Soziale Medien', 'Beiträge und Bekanntheit', 'social'),
      simpleItem('🎨', 'Aussehen', 'Haare, Augen und Gesicht ändern', 'appearanceModal()'),
    ]) +
    simpleGroup('Besondere Aufgaben', [
      r('✈️', 'Reisen', 'Urlaub und Auslandsaufenthalte', 'travelplus', s.age < 18),
      r('🚗', 'Führerschein', 'Mobilität und weitere Fähigkeiten', 'skills', s.age < 18),
      hasSchool() ? simpleItem('🏫', 'Schul-AGs', 'Deine Schulaktivitäten', simpleGo('school', 'clubs')) : '',
      simpleItem('📄', 'Testament', 'Verteile deinen Nachlass', 'willModal()', s.age < 18),
      s.royal
        ? simpleItem('👑', 'Königshaus', 'Thronfolge und öffentliche Auftritte', simpleGo('career'))
        : simpleItem('🏛️', 'Politik', 'Engagiere dich in der Gesellschaft', simpleGo('politics')),
    ]) +
    simpleFull('activity')
  );
}
function simplePets() {
  const live = s.pets.filter((p) => p.alive);
  return (
    simpleTop('Haustiere') +
    simpleGroup(
      'Meine Tiere',
      live.map((p) =>
        simpleItem(
          p.icon,
          p.name,
          (p.breed || p.type) + ' · ' + p.age + ' Jahre',
          'simplePetOptions(' + JSON.stringify(p.id) + ')',
          false,
          p.health + ' %',
        ),
      ),
    ) +
    simpleGroup(
      'Ein Tier finden',
      PET_SOURCES.map(([key, title, icon, desc]) =>
        simpleItem(icon, title, desc, 'petMarketPage(' + JSON.stringify(key) + ')', !petSourceAllowed(key)),
      ),
    ) +
    simpleGroup(
      'Pflege',
      simpleItem(
        '🎾',
        'Haustiertraining',
        'Spielen und Vertrauen fördern',
        simpleGo('activity', 'pettraining'),
        !live.length,
      ),
    ) +
    simpleGroup(
      '',
      simpleItem(
        '📋',
        'Ausführliche Tierübersicht',
        'Weitere Pflegeaktionen',
        simpleGo('activity', 'fullpets'),
      ),
    )
  );
}
function simplePetOptions(pid) {
  const p = s.pets.find((x) => x.id === pid && x.alive);
  if (!p) return;
  modal(
    p.name,
    '<div class="simple-list">' +
      simpleItem(p.icon, 'Tierprofil', p.breed || p.type, 'petOwnProfile(' + JSON.stringify(pid) + ')') +
      simpleItem(
        '🩺',
        'Tierarzt',
        'Gesundheit fördern',
        'petVet(' + JSON.stringify(pid) + ')',
        !!s.used['vet' + pid],
      ) +
      simpleItem(
        '🎾',
        'Training & Spielen',
        'Beschäftige dein Tier',
        'forceClose();go("activity","pettraining")',
      ) +
      simpleItem(
        '📋',
        'Weitere Pflege',
        'Öffne die Tierübersicht',
        'forceClose();go("activity","fullpets")',
      ) +
      '</div>',
  );
}
function simpleCompany() {
  const b = s.company;
  if (!b) {
    return (
      simpleBack('career') +
      simpleTop(
        'Unternehmen gründen',
        companyAllowed()
          ? 'Wähle deine Branche. Investoren können Kapital beisteuern.'
          : 'Ab 18 ohne laufende Haupttätigkeit.',
      ) +
      simpleGroup(
        'Branchen',
        BUSINESS_INDUSTRIES.map((d) =>
          simpleItem(
            d.icon,
            d.name,
            'Eigenkapital ab ' + fmt(founderMinimum(s, d)),
            'foundingModal(' + JSON.stringify(d.id) + ')',
            !companyAllowed() || s.cash < founderMinimum(s, d),
          ),
        ),
      )
    );
  }
  if (s.age < 18) return simpleOriginalView();
  const r = b.reports[0];
  return (
    simpleBack('career') +
    simpleTop(b.name, industryOf(b).name + ' · Geschäftsführung') +
    simpleMetrics([
      ['Firmenkasse', fmt(b.cash)],
      ['Jahresumsatz', fmt(r?.revenue || 0)],
      ['Jahresgewinn', fmt(r?.profit || 0)],
      ['Dein Anteil', (b.share / 100).toFixed(1) + ' %'],
    ]) +
    simpleGroup(
      'Produkte',
      b.products
        .map((p) =>
          simpleItem(
            '📦',
            p.name,
            p.type + ' · ' + fmt(p.revenue) + ' Jahresumsatz',
            'productPanel(' + JSON.stringify(p.id) + ')',
          ),
        )
        .concat(
          simpleItem(
            '💡',
            'Neues Produkt',
            'Entwickle ein zusätzliches Produkt',
            'addProductModal()',
            b.products.length >= 12,
          ),
        ),
    ) +
    simpleGroup('Unternehmen führen', [
      simpleItem('📊', 'Jahresberichte', 'Umsatz, Kosten und Gewinne', simpleGo('career', 'reports')),
      simpleItem(
        '👥',
        'Mitarbeiter & Standorte',
        b.employees + ' Mitarbeiter · ' + b.sites + ' Standorte',
        simpleGo('career', 'team'),
      ),
      simpleItem(
        '🤝',
        'Investor suchen',
        'Kapital gegen Unternehmensanteile',
        'findInvestorModal()',
        b.lastFundAge === s.age || b.share <= 1100,
      ),
      simpleItem(
        '🏦',
        'Finanzen & Beteiligungen',
        'Kapital, Anteile und Ausschüttungen',
        simpleGo('career', 'capital'),
      ),
      simpleItem(
        '💶',
        'Eigenkapital einzahlen',
        'Privates Geld in die Firma investieren',
        'investOwnModal()',
        s.cash <= 0,
      ),
      simpleItem('💼', 'CEO-Gehalt', 'Dein Gehalt einstellen', 'ceoPayModal()'),
      simpleItem(
        '💸',
        'Gewinn ausschütten',
        'Gewinne an Eigentümer auszahlen',
        'dividendModal()',
        b.bonusAge === s.age || availableDividend(b) <= 0,
      ),
      simpleItem('🧑‍💼', 'Unternehmensberatung', 'Prognose und Empfehlungen', 'companyAdvice()'),
      simpleItem('📈', 'Unternehmensbewertung', 'Wert der Firma und deiner Anteile', 'valuationModal()'),
      simpleItem(
        '🏙️',
        'Börsengang',
        'Neue Anteile an der Börse ausgeben',
        'ipoModal()',
        b.listed || b.years < 3 || b.lastFundAge === s.age || b.share < 1250,
      ),
      simpleItem(
        '🏗️',
        'Firma übernehmen',
        'Kaufe einen Wettbewerber',
        'takeoverModal()',
        b.sites >= 500 || b.cash < takeoverCost(b) || !!s.used.takeover,
      ),
      simpleItem('🏷️', 'Unternehmen verkaufen', 'Deine Anteile verkaufen', 'sellCompanyModal()', b.years < 1),
      simpleItem(
        '📋',
        'Ausführliche Firmenübersicht',
        'Planung und Kennzahlen',
        simpleGo('career', 'fullcompany'),
      ),
    ])
  );
}
const simpleRootTabs = {
  school: 'summary',
  career: 'current',
  money: 'overview',
  family: 'family',
  activity: 'menu',
};
renderView = function () {
  document.documentElement.dataset.simplePage = view;
  if (s.royal && (view === 'politics' || (view === 'career' && tab !== 'schedule')))
    return (
      '<div class="simple-screen">' +
      (tab === 'royalcastles' ? royalCastlesPage() : royalPageV12()) +
      '</div>'
    );
  if (!simp()) return simpleOriginalView();
  const root = simpleRootTabs[view],
    t = tab || root;
  let content;
  if (view === 'home') content = simpleHome();
  else if (view === 'career' && t === 'jobs') content = jobsPageV12();
  else if (t === root) {
    const fn = {
      school: simpleSchool,
      career: simpleCareer,
      money: simpleMoney,
      family: simpleFamily,
      activity: simpleActivities,
    }[view];
    if (fn) content = fn();
  } else if (view === 'career' && t === 'company') content = simpleCompany();
  else if (view === 'activity' && t === 'pets') content = simpleBack('activity') + simplePets();
  if (content !== undefined) return '<div class="simple-screen">' + content + '</div>';
  const alias =
    t === 'full'
      ? root
      : t === 'fullcompany'
        ? 'company'
        : t === 'fullpets'
          ? 'pets'
          : t === 'fulljobs'
            ? 'jobs'
            : null;
  const old = tab;
  if (alias) tab = alias;
  try {
    const back =
      view === 'career' && ['products', 'team', 'reports', 'capital', 'company'].includes(tab)
        ? simpleBack('career', 'company', 'Unternehmen')
        : (view === 'family' && tab === 'profile') ||
            (view === 'activity' &&
              ['petmarket', 'skills', 'social', 'outings', 'shopping', 'pets'].includes(tab))
          ? ''
          : simpleBack(view === 'politics' ? 'career' : view, '', 'Zum Menü');
    return '<div class="simple-detail">' + back + simpleOriginalView() + '</div>';
  } finally {
    if (alias) tab = old;
  }
};
mobileNavHTML = function () {
  if (!simp() && !s.royal) return simpleOriginalNav();
  const work = s.royal
    ? ['career', '👑', 'Königshaus']
    : s.age < 6
      ? ['career', '🧸', 'Kindheit']
      : s.age < 18
        ? ['school', '🏫', 'Schule']
        : ['career', '💼', 'Beruf'];
  return [
    ['home', '🏠', 'Leben'],
    work,
    ['money', '💰', 'Vermögen'],
    ['family', '❤️', 'Beziehungen'],
    ['activity', '🎯', 'Aktivitäten'],
  ]
    .map(
      ([k, i, l]) =>
        '<button class="' +
        (view === k || (k === work[0] && ['career', 'school', 'politics'].includes(view)) ? 'active' : '') +
        '" onclick="' +
        esc(simpleGo(k)) +
        '"><span class="ico">' +
        i +
        '</span>' +
        l +
        '</button>',
    )
    .join('');
};
profilePanel = function () {
  if (!simp()) return simpleOriginalProfile();
  const c = ctry(s);
  return (
    '<div class="profile profile-v7 simple-profile"><button class="avatar avatar-button" onclick="appearanceModal()" aria-label="Aussehen bearbeiten">' +
    portrait(s.appearance, s.age, s.royal?.rank) +
    '</button><div class="profile-info"><h2>' +
    esc(s.name) +
    '</h2><p class="profile-country">' +
    c.flag +
    ' ' +
    esc(s.city) +
    '</p><p class="profile-status">' +
    esc(status(s)) +
    '</p></div><div class="profile-balance"><div class="small">Kontostand</div><button class="balance-button" onclick="financialReport()">' +
    fmt(s.cash) +
    '</button><div class="profile-age">' +
    s.age +
    ' Jahre</div></div><div class="desktop-age">' +
    ageButton() +
    '</div></div>'
  );
};
quickStats = function () {
  if (!simp()) return simpleOriginalStats();
  if (view !== 'home' || !s.alive) return '';
  return (
    '<div class="simple-stats">' +
    [
      ['😊', 'Glück', s.happy],
      ['❤️', 'Gesundheit', s.health],
      ['📚', 'Bildung', s.edu],
      ['✨', 'Aussehen', s.looks],
    ]
      .map(
        ([i, t, v]) =>
          '<div><span>' +
          i +
          ' ' +
          t +
          '</span><b>' +
          v +
          ' %</b><div class="progress color-meter ' +
          gradeColor(v) +
          '"><i style="width:' +
          v +
          '%"></i></div></div>',
      )
      .join('') +
    '</div>'
  );
};
rightbar = function () {
  return simp() ? '' : simpleOriginalAside();
};
row = function (icon, title, desc, action = '', button = 'Öffnen', isDisabled = false, amount = '') {
  if (!simp() || !action) return simpleOriginalRow(icon, title, desc, action, button, isDisabled, amount);
  return (
    '<button type="button" class="simple-item simple-detail-item" onclick="' +
    esc(action) +
    '"' +
    disabled(isDisabled) +
    '><span class="simple-icon">' +
    icon +
    '</span><span class="simple-copy"><b>' +
    title +
    '</b><small>' +
    desc +
    '</small>' +
    (amount ? '<small class="amount">' + amount + '</small>' : '') +
    '</span><span class="simple-extra">' +
    (isDisabled ? 'Gesperrt' : esc(button)) +
    '</span></button>'
  );
};
