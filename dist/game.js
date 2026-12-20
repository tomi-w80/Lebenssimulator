const $ = (q) => document.querySelector(q);
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
  );
const STORE = 'lebenswege-v3';
let s = null,
  view = 'home',
  tab = '',
  setupGender = 'm',
  setupAge = 0,
  dialogLocked = false,
  toastTimer,
  showAllLog = false,
  politicalCampaign = null;
try {
  const saved = JSON.parse(localStorage.getItem(STORE));
  if (saved?.version === 3 && saved.family && saved.log) s = saved;
} catch (e) {}
function save() {
  try {
    if (s) localStorage.setItem(STORE, JSON.stringify(s));
  } catch (e) {
    toast('Lokales Speichern ist nicht verfügbar.');
  }
}
const NAV = [
  ['home', '🏠', 'Übersicht'],
  ['school', '🏫', 'Schule'],
  ['career', '💼', 'Karriere'],
  ['family', '❤️', 'Beziehungen'],
  ['money', '💰', 'Vermögen'],
  ['politics', '🏛️', 'Politik'],
  ['activity', '🎯', 'Aktivitäten'],
];
const logo = () => '<div class="logo"><span class="logo-mark">↗</span>Lebensmanager</div>';
const checked = (cond) => (cond ? ' selected' : '');
const disabled = (cond) => (cond ? ' disabled' : '');
function btn(label, action, style = 'secondary', isDisabled = false) {
  return (
    '<button type="button" class="' +
    style +
    '" onclick="' +
    action +
    '"' +
    disabled(isDisabled) +
    '>' +
    label +
    '</button>'
  );
}
const navHTML = () =>
  NAV.map(
    ([k, ico, l]) =>
      '<button class="' +
      (view === k ? 'active' : '') +
      '" onclick="go(\'' +
      k +
      '\')"><span class="ico">' +
      ico +
      '</span>' +
      l +
      '</button>',
  ).join('');
const options = (arr, selected) =>
  arr
    .map((x) => '<option value="' + esc(x) + '"' + checked(x === selected) + '>' + esc(x) + '</option>')
    .join('');
const skillNames = { singing: 'Gesang', acting: 'Schauspiel', sport: 'Sport', social: 'Kommunikation' };
function setup() {
  $('#app').innerHTML =
    '<div class="setup"><div class="setup-hero">' +
    logo() +
    '<div><div class="eyebrow" style="color:#94d4b8;margin-bottom:12px">Ein Leben voller Möglichkeiten</div><h1>Dein Leben.<br><em>Deine Entscheidungen.</em></h1><p>Von der Geburt bis ins hohe Alter. Entscheide, wer du wirst – und hinterlasse deine eigene Geschichte.</p><div class="pathway"><div><b>🎓</b>Bildung</div><div><b>💼</b>Karriere</div><div><b>🏡</b>Familie & Besitz</div><div><b>🏛️</b>Politik</div></div></div><div class="hero-bottom small" style="color:#a5c3b6">Strategie · Rollenspiel · Lebensgeschichte</div><div class="hero-glow"></div></div><form class="setup-form" id="start-form"><div class="eyebrow">Charakter erstellen</div><h1>Ein neues Leben beginnt.</h1><p class="muted">Wähle deine Herkunft und das Startkapital.</p><div class="field"><label for="name">Vollständiger Name</label><input id="name" maxlength="55" placeholder="z. B. Karl Schneider" value="" required></div><div class="field"><label>Geschlecht</label><div class="choices" style="margin:0">' +
    [
      ['m', '👦 Männlich'],
      ['w', '👧 Weiblich'],
      ['x', '🧑 Divers'],
    ]
      .map(
        ([k, l]) =>
          '<button type="button" class="choice ' +
          (setupGender === k ? 'selected' : '') +
          '" onclick="selectGender(\'' +
          k +
          '\',this)">' +
          l +
          '</button>',
      )
      .join('') +
    '</div></div><div class="form-grid"><div class="field"><label for="country">Land</label><select id="country" onchange="updateCities()">' +
    Object.entries(COUNTRIES)
      .map(([k, v]) => '<option value="' + k + '">' + v.flag + ' ' + v.name + '</option>')
      .join('') +
    '</select></div><div class="field"><label for="city">Geburtsort</label><select id="city">' +
    options(COUNTRIES.DE.cities, 'Quedlinburg') +
    '</select></div><div class="field"><label for="cash">Startkapital <span id="currency" class="small">(EUR)</span></label><input id="cash" type="number" step="1" min="0" max="1000000000000" value="0" required></div><div class="field"><label for="age">Startalter</label><select id="age"><option value="0">0 Jahre – Geburt</option><option value="6">6 Jahre – Schulbeginn</option><option value="14">14 Jahre – Jugend</option><option value="18">18 Jahre – Abitur</option></select></div></div><button class="primary start" type="submit">Leben beginnen <span>✦</span></button><div class="setup-details small">Dein Fortschritt wird automatisch auf diesem Gerät gespeichert.</div></form></div>';
  $('#start-form').onsubmit = (e) => {
    e.preventDefault();
    const n = $('#name').value.trim();
    if (!n) {
      toast('Bitte gib einen Namen ein.');
      return;
    }
    s = newLife({
      name: n,
      country: $('#country').value,
      city: $('#city').value,
      cash: $('#cash').value,
      age: $('#age').value,
      gender: setupGender,
    });
    view = 'home';
    tab = '';
    save();
    render();
  };
}
function selectGender(k, b) {
  setupGender = k;
  b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('selected', x === b));
}
function updateCities() {
  const c = COUNTRIES[$('#country').value];
  $('#city').innerHTML = options(c.cities, c.cities[0]);
  $('#currency').textContent = '(' + c.currency + ')';
}
function fmt(v) {
  return money(s, v);
}
function toast(t) {
  const el = $('#toast');
  el.className = 'toast show';
  el.textContent = t;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}
function go(v, t = '', scroll = true) {
  view = v;
  tab = t;
  render();
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
}
function finish(msg) {
  save();
  render();
  if (msg) toast(msg);
}
function modal(title, content, { locked = false } = {}) {
  dialogLocked = locked;
  $('#dialogs').innerHTML =
    '<div class="modal-overlay" onclick="if(event.target===this&&!dialogLocked)closeModal()"><section class="modal" role="dialog" aria-modal="true" aria-label="' +
    esc(title) +
    '"><div class="modal-head"><h2>' +
    esc(title) +
    '</h2>' +
    (!locked ? '<button class="close" aria-label="Schließen" onclick="closeModal()">×</button>' : '') +
    '</div>' +
    content +
    '</section></div>';
}
function closeModal() {
  if (dialogLocked) return;
  $('#dialogs').innerHTML = '';
}
function forceClose() {
  dialogLocked = false;
  $('#dialogs').innerHTML = '';
}
function changeStat(k, n) {
  s[k] = clamp(s[k] + n);
}
function ageIcon() {
  if (s.age < 2) return '👶';
  if (s.age < 12) return s.gender === 'w' ? '👧' : '👦';
  if (s.age >= 65) return s.gender === 'w' ? '👵' : '👴';
  return s.gender === 'w' ? '👩' : s.gender === 'x' ? '🧑' : '👨';
}
function face(p) {
  return p.alive
    ? p.age <= 2
      ? '👶'
      : p.age < 13
        ? p.gender === 'w'
          ? '👧'
          : '👦'
        : p.age >= 65
          ? p.gender === 'w'
            ? '👵'
            : '👴'
          : p.gender === 'w'
            ? '👩'
            : '👨'
    : '🕊️';
}
function role(p) {
  if (p.role === 'sibling')
    return p.gender === 'w' ? 'Schwester' : p.gender === 'm' ? 'Bruder' : 'Geschwister';
  if (p.role === 'child') return p.gender === 'w' ? 'Tochter' : p.gender === 'm' ? 'Sohn' : 'Kind';
  if (p.role === 'grandchild') return p.gender === 'w' ? 'Enkelin' : 'Enkel';
  if (p.role === 'partner')
    return s.married
      ? p.gender === 'w'
        ? 'Ehefrau'
        : 'Ehemann'
      : p.gender === 'w'
        ? 'Partnerin'
        : 'Partner';
  if (p.role === 'friend' && p.side) return p.side;
  return relationLabel[p.role] || p.role;
}
function ageButton() {
  return (
    '<button class="age-button" onclick="nextYear()"' +
    disabled(!s.alive || !!s.event) +
    '><b>+</b> 1 Jahr</button>'
  );
}
function stat(label, value, cls = '') {
  return (
    '<div class="stat-row"><span>' +
    label +
    '</span><span>' +
    value +
    '%</span><div class="progress"><i class="' +
    cls +
    '" style="width:' +
    clamp(value) +
    '%"></i></div></div>'
  );
}
function metric(label, value, sub = '') {
  return (
    '<div class="metric"><small>' +
    label +
    '</small><div class="value">' +
    value +
    '</div>' +
    (sub ? '<small>' + sub + '</small>' : '') +
    '</div>'
  );
}
function miniPerson(p) {
  return (
    '<button class="person-mini" onclick="personModal(\'' +
    p.id +
    '\')"><div class="face">' +
    face(p) +
    '</div><div class="meta"><b>' +
    esc(p.name) +
    '</b><small>' +
    esc(role(p)) +
    ' · ' +
    p.age +
    ' J.</small></div><span class="rel ' +
    (!p.alive ? 'dead' : '') +
    '">' +
    (p.alive ? p.relation + '%' : '†') +
    '</span></button>'
  );
}
function familySummary() {
  const list = s.family
    .filter((p) => ['mother', 'father', 'partner', 'child', 'sibling'].includes(p.role) && p.alive)
    .slice(0, 5);
  return (
    '<div class="card"><div class="section-title"><h2>Deine Familie</h2><button class="ghost" style="min-height:0;padding:4px" onclick="go(\'family\')">Alle</button></div>' +
    (list.length
      ? list.map(miniPerson).join('')
      : '<p class="small">Keine lebenden Familienmitglieder in dieser Übersicht.</p>') +
    '</div>'
  );
}
function rightbar() {
  return (
    '<aside class="rightbar"><div class="card"><div class="section-title"><h2>Deine Werte</h2><span class="pill green">' +
    (s.alive ? 'Aktiv' : 'Erinnerung') +
    '</span></div>' +
    stat('❤️ Gesundheit', s.health, 'health') +
    stat('😊 Zufriedenheit', s.happy, 'happy') +
    stat('📖 Bildung', s.edu, 'edu') +
    stat('⭐ Ansehen', s.rep, 'rep') +
    stat('✨ Auftreten', s.looks) +
    '</div>' +
    familySummary() +
    '<div class="card"><div class="section-title"><h2>Lebensbilanz</h2></div><div class="stat-row"><span>Nettovermögen</span><span>' +
    fmt(netWorth(s)) +
    '</span></div><div class="divider"></div><div class="stat-row"><span>Geboren</span><span>' +
    (s.baseYear - s.startAge) +
    '</span></div><div class="stat-row"><span>Abschlüsse</span><span>' +
    s.degrees.length +
    '</span></div><div class="stat-row"><span>Besitztümer</span><span>' +
    s.assets.length +
    '</span></div><div class="stat-row"><span>Kinder</span><span>' +
    s.family.filter((p) => p.role === 'child').length +
    '</span></div></div></aside>'
  );
}
function render() {
  if (!s) {
    setup();
    return;
  }
  const c = ctry(s),
    title = NAV.find((x) => x[0] === view)?.[2] || 'Übersicht';
  $('#app').innerHTML =
    '<div class="shell"><aside class="sidebar">' +
    logo() +
    '<div><div class="nav-label">Dein Leben</div><nav class="nav">' +
    navHTML() +
    '</nav></div><div class="sidebar-footer"><div class="small">Spielstand auf diesem Gerät</div><button class="ghost" onclick="newGameModal()">＋ Neues Leben</button><button class="ghost" onclick="help()">ⓘ Spielhilfe</button></div></aside><main class="main"><div class="topbar"><div class="desktop-title"><div class="eyebrow">Lebenssimulation</div><strong>' +
    esc(title) +
    '</strong></div><div class="mobile-brand">' +
    logo() +
    '</div><div class="right"><span class="save">● Gespeichert</span><button class="ghost" onclick="help()" aria-label="Spielhilfe">ⓘ</button><button class="ghost" onclick="newGameModal()" aria-label="Neues Leben">⚙️</button></div></div><div class="profile"><button class="avatar avatar-button" onclick="appearanceModal()" title="Aussehen bearbeiten">' +
    portrait(s.appearance, s.age, s.royal?.rank) +
    '</button><div class="profile-info"><h2>' +
    esc(s.name) +
    '</h2><p>' +
    c.flag +
    ' ' +
    esc(s.city) +
    ', ' +
    c.name +
    ' · ' +
    esc(status(s)) +
    '</p></div><div class="profile-metrics"><div class="metric-a"><div class="small">Alter</div><div class="value">' +
    s.age +
    ' Jahre</div></div><div><div class="small">' +
    s.age +
    ' Jahre · Kontostand</div><div class="value" style="color:var(--green)">' +
    fmt(s.cash) +
    '</div></div></div>' +
    ageButton() +
    '</div><div class="layout"><div class="left">' +
    (s.alive ? renderView() : deathView()) +
    '</div>' +
    rightbar() +
    '</div></main></div><div class="mobile-age">' +
    ageButton() +
    '</div><nav class="mobile-nav">' +
    navHTML() +
    '</nav>';
  if (s.event && s.alive) eventModal();
}
function renderView() {
  return (
    {
      home: homeView,
      school: schoolView,
      career: careerView,
      family: familyView,
      money: moneyView,
      politics: politicsView,
      activity: activityView,
    }[view] || homeView
  )();
}
function heading(title, desc) {
  return '<div class="heading-row"><div><h1>' + title + '</h1><p class="muted">' + desc + '</p></div></div>';
}
function tabs(list, def) {
  const t = tab || def;
  return (
    '<div class="tabs">' +
    list
      .map(
        ([k, l]) =>
          '<button class="' +
          (k === t ? 'active' : '') +
          '" onclick="go(\'' +
          view +
          "','" +
          k +
          '\',false)">' +
          l +
          '</button>',
      )
      .join('') +
    '</div>'
  );
}
function row(icon, title, desc, action = '', button = 'Öffnen', isDisabled = false, amount = '') {
  return (
    '<div class="row-item"><span class="item-icon">' +
    icon +
    '</span><div class="meta"><h3>' +
    title +
    '</h3><p>' +
    desc +
    '</p>' +
    (amount ? '<span class="amount">' + amount + '</span>' : '') +
    '</div>' +
    (action ? btn(button, action, 'secondary', isDisabled) : '') +
    '</div>'
  );
}
function quick(icon, title, desc, v, t = '') {
  return (
    '<button class="quick" onclick="go(\'' +
    v +
    "','" +
    t +
    '\')"><span>' +
    icon +
    '</span><b>' +
    title +
    '</b><small>' +
    desc +
    '</small></button>'
  );
}
function phase() {
  if (s.age < 6)
    return [
      'Die ersten Jahre',
      'Entdecke die Welt und verbringe Zeit mit deiner Familie.',
      'family',
      'Familie besuchen',
    ];
  if (s.age < 18)
    return [
      'Deine Schulzeit',
      'Lerne, entdecke deine Talente und lege den Grundstein für deine Zukunft.',
      'school',
      'Zur Schule',
    ];
  if (s.politics.party && (s.politics.paid || s.politics.rank >= 2))
    return [
      'Dein politisches Mandat',
      'Führe deine politische Karriere fort und arbeite für deine nächste Wahl.',
      'politics',
      'Zum Politikbereich',
    ];
  if (s.study)
    return [
      'Auf dem Weg zum Abschluss',
      studyInfo(s).name + ' · Jahr ' + (s.study.progress + 1) + ' von ' + studyInfo(s).years,
      'career',
      'Zum Studium',
    ];
  if (s.job)
    return [
      'Deine berufliche Zukunft',
      'Deine Leistung, Erfahrung und Entscheidungen bestimmen deinen Aufstieg.',
      'career',
      'Zur Arbeit',
    ];
  if (s.retired)
    return [
      'Dein Ruhestand',
      'Genieße deine Zeit, Familie, Reisen und Erinnerungen.',
      'activity',
      'Aktivitäten',
    ];
  return [
    'Was möchtest du werden?',
    'Studium, Ausbildung, eine Karriere oder der Weg in die Politik – du entscheidest.',
    'career',
    'Berufliche Zukunft',
  ];
}
function timeline() {
  const grouped = {};
  let data = showAllLog ? s.log : s.log.slice(0, 36);
  data.forEach((e) => {
    (grouped[e.age] ??= []).push(e);
  });
  return (
    '<div class="timeline">' +
    Object.keys(grouped)
      .sort((a, b) => b - a)
      .map(
        (a) =>
          '<div class="timeline-group"><div class="timeline-age ' +
          (Number(a) === s.age ? 'last-year' : '') +
          '">' +
          a +
          ' Jahre</div><div class="timeline-events">' +
          grouped[a]
            .map(
              (e) =>
                '<div class="timeline-event ' +
                e.tone +
                '">' +
                esc(e.text) +
                '<div class="event-type">' +
                esc(e.type) +
                '</div></div>',
            )
            .join('') +
          '</div></div>',
      )
      .join('') +
    '</div>'
  );
}
function homeView() {
  const ph = phase();
  return (
    '<div class="hero-panel"><div class="eyebrow">' +
    birthYear(s) +
    ' · Dein Lebensweg</div><h2>' +
    ph[0] +
    '</h2><p>' +
    ph[1] +
    '</p><div class="button-row">' +
    btn(ph[3], "go('" + ph[2] + "')", 'primary') +
    '</div><span class="year-big">' +
    s.age +
    '</span></div><div class="quick-grid">' +
    (s.age >= 6 && s.age < 18
      ? quick('🏫', 'Schule', 'Noten, Mitschüler & AGs', 'school')
      : quick('🎓', 'Karriere', 'Studium & Arbeit', 'career')) +
    quick('💬', 'Beziehungen', 'Freunde & Familie', 'family') +
    quick('🏡', 'Besitz', 'Immobilien, Autos & Geld', 'money') +
    '</div><div class="card"><div class="section-title"><h2>Lebenschronik</h2><span class="pill">' +
    s.log.length +
    ' Einträge</span></div>' +
    timeline() +
    (s.log.length > 36
      ? '<div style="text-align:center;margin-top:16px">' +
        btn(showAllLog ? 'Weniger anzeigen' : 'Ganze Chronik', 'showAllLog=!showAllLog;render()') +
        '</div>'
      : '') +
    '</div>'
  );
}
function nextYear() {
  if (!s?.alive) return;
  if (s.event) {
    eventModal();
    return;
  }
  yearAdvance(s);
  save();
  render();
  if (!s.event) toast('Du bist jetzt ' + s.age + ' Jahre alt.');
}
function eventModal() {
  const e = s.event;
  if (!e) return;
  modal(
    e.title,
    '<span class="pill green">Entscheidung · ' +
      s.age +
      ' Jahre</span><p>' +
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
}
function resolveEvent(i) {
  applyEvent(s, i);
  forceClose();
  finish('Deine Entscheidung wurde festgehalten.');
}
function help() {
  modal(
    'So spielst du',
    '<div class="list"><div class="detail-card"><b>+ 1 Jahr</b><p>Du alterst, erhältst Einkommen, deine Familie entwickelt sich und neue Ereignisse treten auf. Aktionen kannst du zwischen den Jahren ausführen.</p></div><div class="detail-card"><b>Karriere</b><p>Lernen verbessert dein Abitur. Bewerbungen brauchen passende Abschlüsse oder Talente. Leistung im Job bringt Gehaltserhöhungen und Beförderungen.</p></div><div class="detail-card"><b>Politik</b><p>Du beantwortest Wahlkampffragen. Ansehen, Parteiarbeit und Antworten entscheiden über dein Ergebnis. Die Politik und Gehälter sind fiktiv und an Deutschland angelehnt.</p></div><div class="detail-card"><b>Vermögen & Familie</b><p>Kontostand, jährliche Netto-Einnahmen, Lebenshaltung und Wertänderungen werden berechnet. Großeltern vererben Vermögen an deine Eltern, danach gegebenenfalls an dich. Der Spielstand ist lokal gespeichert.</p></div></div>',
  );
}
function newGameModal() {
  modal(
    'Neues Leben beginnen?',
    '<p>Dein bisheriger Spielstand wird gelöscht. Möchtest du wirklich erneut von vorn anfangen?</p><div class="button-row">' +
      btn('Abbrechen', 'closeModal()') +
      btn('Neues Leben', 'resetGame()', 'danger') +
      '</div>',
  );
}
function resetGame() {
  forceClose();
  try {
    localStorage.removeItem(STORE);
  } catch (e) {}
  s = null;
  view = 'home';
  tab = '';
  showAllLog = false;
  setup();
}
function deathView() {
  const heirs = s.family.filter((p) => p.role === 'child' && p.alive);
  return (
    '<div class="dead-banner"><h1>In Erinnerung an ' +
    esc(s.name) +
    '</h1><p>Du hast ' +
    s.age +
    ' Jahre gelebt. Dein Leben endet, deine Geschichte bleibt.</p><div class="metric-grid">' +
    metric('Vermögen', fmt(netWorth(s))) +
    metric('Gesamteinkommen', fmt(s.totalEarned)) +
    metric('Kinder', s.family.filter((p) => p.role === 'child').length) +
    metric('Enkel', s.family.filter((p) => p.role === 'grandchild').length) +
    '</div>' +
    (heirs.length
      ? '<h3>Spiele als eines deiner Kinder weiter</h3>' +
        heirs
          .map((p) =>
            row(
              face(p),
              esc(p.name),
              p.age + ' Jahre · Erbanteil ' + fmt(childInheritance(s, p.id)),
              "continueChild('" + p.id + "')",
              'Weiter',
            ),
          )
          .join('')
      : '') +
    '<div class="button-row">' +
    btn('Neues Leben', 'newGameModal()', 'primary') +
    '</div></div><div class="card"><h2>Lebenschronik</h2><div class="divider"></div>' +
    timeline() +
    '</div>'
  );
}
function continueChild(pid) {
  const p = s.family.find((x) => x.id === pid && x.alive && x.role === 'child');
  if (!p) return;
  const num = s.family.filter((x) => x.role === 'child' && x.alive).length;
  const old = s;
  let childCash = Math.max(0, childInheritance(old, p.id) + p.wealth);
  s = newLife({
    name: p.name,
    gender: p.gender,
    age: p.age,
    country: old.country,
    city: old.city,
    cash: childCash,
  });
  s.baseYear = birthYear(old);
  s.family = s.family.filter((x) => !['mother', 'father', 'gmom', 'gdad'].includes(x.role));
  const parentRole = old.gender === 'w' ? 'mother' : 'father';
  s.family.unshift(
    person(s, parentRole, old.gender, old.age, old.name, 0, {
      alive: false,
      deathAge: old.age,
      estate: netWorth(old),
    }),
  );
  old.family
    .filter((x) => x.id !== pid && ['partner', 'child', 'grandchild', 'mother', 'father'].includes(x.role))
    .forEach((x) => {
      let role =
        x.role === 'partner'
          ? parentRole === 'mother'
            ? 'father'
            : 'mother'
          : x.role === 'child'
            ? 'sibling'
            : x.role === 'grandchild' && x.parent === pid
              ? 'child'
              : ['mother', 'father'].includes(x.role)
                ? x.gender === 'w'
                  ? 'gmom'
                  : 'gdad'
                : 'friend';
      s.family.push({ ...x, role });
    });
  addLog(s, 'Du setzt das Leben deiner Familie als ' + p.name + ' fort.', 'Generation', 'good');
  view = 'home';
  tab = '';
  finish();
}
function careerView() {
  let t = tab || 'current';
  let body = '';
  if (t === 'current') {
    if (s.age < 6) {
      body =
        '<div class="card"><h2>Kindheit</h2><p class="muted" style="margin-top:8px">Mit sechs beginnt deine Schulzeit. Du kannst bis dahin spielen und deine Familie kennenlernen.</p></div>';
    } else if (!s.school.finished) {
      body =
        '<div class="card"><span class="pill green">Schüler/in</span><h2 style="margin-top:10px">' +
        esc(s.school.type) +
        '</h2><div class="metric-grid">' +
        metric('Notendurchschnitt', grade(s)) +
        metric('Schulalter', s.age + ' Jahre') +
        '</div>' +
        stat('Lernleistung', s.edu, 'edu') +
        '<div class="button-row" style="margin-top:15px">' +
        btn('Intensiv lernen', "schoolAction('learn')", 'primary', (s.used.learn || 0) >= 3) +
        btn('Hausaufgaben machen', "schoolAction('homework')", 'secondary', !!s.used.homework) +
        '</div><p class="small" style="margin-top:12px">Dein Abschluss hängt von deiner Lernleistung ab. Verbesserst du deine Noten, stehen dir mehr Studiengänge offen.</p></div><div class="card"><h2>Schulalltag</h2><div class="list" style="margin-top:12px">' +
        row(
          '🎵',
          'Schulchor',
          'Gesang trainieren und mit anderen musizieren.',
          "practice('singing')",
          'Mitmachen',
          (s.used.singing || 0) >= 3,
        ) +
        row(
          '🎭',
          'Theater-AG',
          'Schauspiel und Bühnenerfahrung sammeln.',
          "practice('acting')",
          'Mitmachen',
          (s.used.acting || 0) >= 3,
        ) +
        row(
          '🏃',
          'Sportverein',
          'Fitness und sportliches Talent aufbauen.',
          "practice('sport')",
          'Trainieren',
          (s.used.sport || 0) >= 3,
        ) +
        row(
          '👥',
          'Schülersprecher/in',
          'Kommunikation und Ansehen steigern.',
          "schoolAction('speaker')",
          'Engagieren',
          !!s.used.speaker,
        ) +
        '</div></div>';
    } else if (s.study) {
      const info = studyInfo(s);
      body =
        '<div class="card"><span class="pill green">' +
        (s.study.kind === 'training' ? 'Auszubildende/r' : 'Studierende/r') +
        '</span><h2 style="margin-top:8px">' +
        info.icon +
        ' ' +
        esc(info.name) +
        '</h2>' +
        (s.study.subjects?.length ? '<p class="muted">' + esc(s.study.subjects.join(' & ')) + '</p>' : '') +
        '<div class="metric-grid">' +
        metric('Fortschritt', s.study.progress + ' / ' + info.years + ' J.') +
        metric('Vorauss. Abschluss', birthYear(s) + (info.years - s.study.progress)) +
        '</div>' +
        stat('Studienleistung', s.edu, 'edu') +
        '<div class="button-row" style="margin-top:15px">' +
        btn('Für Prüfungen lernen', "schoolAction('learn')", 'primary', (s.used.learn || 0) >= 3) +
        btn('Praktikum machen', 'studyIntern()', 'secondary', !!s.used.intern) +
        btn('Abbrechen', 'quitStudyModal()', 'danger') +
        '</div><p class="small" style="margin-top:12px">Mit jedem Lebensjahr schließt du ein Studien- oder Ausbildungsjahr ab.</p></div>';
    } else if (s.job) {
      const j = jobInfo(s);
      body =
        '<div class="card"><span class="pill green">Festanstellung</span><h2 style="margin-top:9px">' +
        j.icon +
        ' ' +
        esc(j.name) +
        '</h2><p class="tagline">' +
        esc(j.levels[s.job.level]) +
        ' · ' +
        esc(s.job.employer) +
        ' · ' +
        s.job.years +
        ' Jahre im Betrieb</p><div class="metric-grid">' +
        metric('Brutto / Jahr', fmt(s.job.salary)) +
        metric('Brutto / Monat', fmt(s.job.salary / 12)) +
        metric('Netto / Jahr (Spiel)', fmt(netIncomeV11(s, s.job.salary))) +
        metric('Beförderungsstufe', s.job.level + 1 + ' / ' + j.levels.length) +
        '</div>' +
        stat('Arbeitsleistung', s.job.performance, 'health') +
        '<div class="button-row" style="margin-top:16px">' +
        btn('💼 Hart arbeiten', "workAction('work')", 'primary', (s.used.work || 0) >= 3) +
        btn('Gehalt verhandeln', "workAction('raise')", 'secondary', !!s.used.raise) +
        btn('Beförderung beantragen', "workAction('promote')", 'secondary', !!s.used.promote) +
        btn('Weiterbildung', "workAction('course')", 'secondary', !!s.used.course) +
        btn('Urlaub nehmen', "workAction('holiday')", 'secondary', !!s.used.holiday) +
        btn('Kündigen', 'quitJobModal()', 'danger') +
        '</div><div class="divider"></div><h3>Dein Aufstiegsweg</h3><div class="career-path">' +
        j.levels
          .map(
            (l, i) =>
              '<span class="' +
              (i < s.job.level ? 'done' : i === s.job.level ? 'current done' : '') +
              '">' +
              esc(l) +
              '</span>',
          )
          .join('') +
        '</div><p class="small">Hohe Leistung führt jährlich zu Gehaltserhöhungen; Beförderungen setzen Leistung und Erfahrung voraus.</p></div>';
    } else if (s.retired) {
      body =
        '<div class="card"><span class="pill green">Ruhestand</span><h2 style="margin-top:8px">Deine Rente</h2><div class="metric-grid">' +
        metric('Jährliche Rente', fmt(s.pension)) +
        metric('Berufsjahre', s.workYears) +
        '</div></div>';
    } else if (s.politics.paid || s.politics.rank >= 2) {
      body =
        '<div class="card"><h2>Politisches Mandat</h2><p class="muted">Du bist hauptberuflich in der Politik tätig.</p><div class="metric-grid">' +
        metric('Amt', esc(politicalRank(s, s.politics.rank))) +
        metric('Jahresbrutto', fmt(grossPay(s))) +
        '</div>' +
        btn('Politische Arbeit', "go('politics')", 'primary') +
        '</div>';
    } else {
      body =
        '<div class="card"><h2>Dein nächster Schritt</h2><p class="muted" style="margin-top:6px">Du hast derzeit keinen Hauptberuf. Wähle eine Ausbildung, ein Studium oder bewirb dich auf eine freie Stelle.</p><div class="button-row" style="margin-top:15px">' +
        btn('Studiengänge', "go('career','study')", 'primary') +
        btn('Ausbildungsplätze', "go('career','training')") +
        btn('Stellenangebote', "go('career','jobs')") +
        '</div></div>';
    }
    if (s.age >= 13 && !s.job && !s.retired && s.politics.rank < 2 && !s.politics.paid) {
      body +=
        '<div class="card"><h2>Nebenjob</h2>' +
        (s.parttime
          ? '<div class="detail-card"><b>' +
            esc(s.parttime.name) +
            '</b><p>Jahresbrutto: ' +
            fmt(salary(s, s.parttime.salary)) +
            '</p>' +
            btn('Kündigen', 'endParttime()', 'danger') +
            '</div>'
          : '<p class="muted" style="margin:8px 0 12px">Verdiene zusätzlich Geld neben Schule oder Studium.</p>' +
            btn('Nebenjob suchen', 'parttimeModal()', 'secondary')) +
        '</div>';
    }
    if (s.age >= 60 && !s.retired && s.workYears >= 8)
      body +=
        '<div class="card"><h2>Rente</h2><p class="muted">Nach ' +
        s.workYears +
        ' Arbeitsjahren kannst du in den Ruhestand gehen.</p><div style="margin-top:12px">' +
        btn('Ruhestand beantragen', 'retireModal()', 'secondary') +
        '</div></div>';
    if (s.degrees.length)
      body +=
        '<div class="card"><h2>Deine Abschlüsse</h2><div class="list" style="margin-top:12px">' +
        s.degrees
          .map((d) =>
            row(
              '🎓',
              esc(d.name),
              d.year +
                ' · ' +
                d.age +
                ' Jahre alt' +
                (d.subjects.length ? ' · ' + esc(d.subjects.join(' & ')) : ''),
            ),
          )
          .join('') +
        '</div></div>';
  } else if (t === 'study' || t === 'training') {
    const list = t === 'study' ? STUDIES : TRAINING,
      valid =
        s.school.finished &&
        s.age >= 18 &&
        !s.study &&
        !s.job &&
        !s.retired &&
        s.politics.rank < 2 &&
        !s.politics.paid;
    body =
      '<div class="card"><div class="section-title"><h2>' +
      (t === 'study' ? 'Studiengänge' : 'Ausbildungsberufe') +
      '</h2><span class="pill">' +
      list.length +
      ' Angebote</span></div>' +
      (!valid
        ? '<p class="detail-card small">Antritt ab 18 mit Schulabschluss und ohne laufende Haupttätigkeit.</p>'
        : '') +
      '<div class="list">' +
      list
        .map((j) => {
          let eligible = valid && s.edu >= (j.min || 0) && !s.degrees.some((d) => d.id === j.id);
          return row(
            j.icon,
            esc(j.name),
            j.years + ' Jahre · ' + esc(j.desc) + (t === 'study' ? ' · Bildung ≥ ' + j.min + '%' : '') + '',
            "studyModal('" + j.id + "','" + t + "')",
            eligible ? 'Bewerben' : 'Gesperrt',
            !eligible,
          );
        })
        .join('') +
      '</div></div>';
  } else if (t === 'jobs') {
    const valid =
      s.age >= 18 && s.school.finished && !s.study && !s.retired && s.politics.rank < 2 && !s.politics.paid;
    body =
      '<div class="card"><div class="section-title"><h2>Stellenangebote</h2><span class="pill">' +
      JOBS.length +
      ' Berufe</span></div>' +
      (!valid
        ? '<p class="detail-card small">Vollzeitstellen sind ab 18 Jahren und nach Abschluss einer laufenden Ausbildung verfügbar.</p>'
        : '') +
      '<div class="tabs">' +
      btn('Alle Berufe', "document.querySelectorAll('.job-row').forEach(x=>x.hidden=false)", 'ghost') +
      btn(
        'Nur passende',
        "document.querySelectorAll('.job-row').forEach(x=>x.hidden=x.dataset.eligible!=='yes')",
        'ghost',
      ) +
      '</div><div class="list">' +
      JOBS.map((j) => {
        let ok = valid && hasQualification(s, j);
        let desc = j.requires
          ? 'Abschluss: ' +
            j.requires.map((r) => [...STUDIES, ...TRAINING].find((x) => x.id === r)?.name || r).join(' / ')
          : j.skill
            ? skillNames[j.skill] + ' ≥ ' + j.threshold + '%'
            : j.investment
              ? 'Startinvestition ' + fmt(price(s, j.investment))
              : 'Keine spezielle Qualifikation';
        return (
          '<div class="job-row" data-eligible="' +
          (ok ? 'yes' : 'no') +
          '">' +
          row(
            j.icon,
            esc(j.name),
            esc(desc),
            "jobModal('" + j.id + "')",
            ok ? 'Bewerben' : 'Gesperrt',
            !ok,
            fmt(salary(s, j.salary)) + ' / Jahr',
          ) +
          '</div>'
        );
      }).join('') +
      '</div></div>';
  }
  return (
    heading('Karriere & Bildung', 'Wähle deinen eigenen Weg.') +
    tabs(
      [
        ['current', 'Aktuell'],
        ['study', 'Universität'],
        ['training', 'Ausbildung'],
        ['jobs', 'Stellenmarkt'],
      ],
      'current',
    ) +
    body
  );
}
function schoolAction(k) {
  if (!s.alive) return;
  let n = s.used[k] || 0,
    max = k === 'learn' ? 3 : 1;
  if (n >= max) return;
  s.used[k] = n + 1;
  let gain = k === 'learn' ? 5 : k === 'homework' ? 4 : 2;
  changeStat('edu', gain);
  if (k === 'speaker') {
    changeStat('rep', 6);
    s.skills.social = clamp(s.skills.social + 6);
  } else changeStat('happy', -1);
  addLog(
    s,
    k === 'learn'
      ? 'Du hast intensiv gelernt.'
      : k === 'homework'
        ? 'Du hast deine Hausaufgaben sorgfältig erledigt.'
        : 'Du engagierst dich als Schülersprecher/in.',
    'Bildung',
    'good',
  );
  finish('Bildung +' + gain + '%');
}
function studyModal(jid, t) {
  let info = (t === 'study' ? STUDIES : TRAINING).find((x) => x.id === jid);
  if (!info) return;
  modal(
    'Bewerbung: ' + info.name,
    '<div class="detail-card"><b>' +
      info.icon +
      ' ' +
      esc(info.name) +
      '</b><p>' +
      info.years +
      ' Jahre · ' +
      esc(info.desc) +
      '</p><p>' +
      (t === 'study'
        ? 'Modellierte Studienkosten: ' + fmt(studyAnnualCost(s, 'university')) + ' / Jahr'
        : 'Vergütung ab ' + fmt(salary(s, 14400)) + ' brutto / Jahr') +
      '</p></div>' +
      (jid === 'teacher'
        ? '<div class="form-grid"><div class="field"><label>Erstes Fach</label><select id="sub1">' +
          options(SUBJECTS, 'Geografie') +
          '</select></div><div class="field"><label>Zweites Fach</label><select id="sub2">' +
          options(SUBJECTS, 'Geschichte') +
          '</select></div></div>'
        : '') +
      '<div class="button-row">' +
      btn('Bewerbung einreichen', "startStudy('" + jid + "','" + t + "')", 'primary') +
      '</div>',
  );
}
function startStudy(jid, t) {
  const info = (t === 'study' ? STUDIES : TRAINING).find((x) => x.id === jid);
  if (
    !info ||
    !s.school.finished ||
    s.age < 18 ||
    s.study ||
    s.job ||
    s.edu < (info.min || 0) ||
    s.retired ||
    s.politics.rank >= 2 ||
    s.politics.paid
  )
    return;
  let subjects = [];
  if (jid === 'teacher') {
    subjects = [$('#sub1').value, $('#sub2').value];
    if (subjects[0] === subjects[1]) {
      toast('Wähle zwei unterschiedliche Fächer.');
      return;
    }
  }
  s.study = { id: jid, kind: t === 'study' ? 'university' : 'training', progress: 0, subjects };
  addLog(
    s,
    'Du wurdest für ' +
      info.name +
      (subjects.length ? ' (' + subjects.join(' und ') + ')' : '') +
      ' angenommen.',
    'Bildung',
    'good',
  );
  forceClose();
  go('career', 'current');
  finish('Bewerbung erfolgreich!');
}
function studyIntern() {
  if (!s.study || s.used.intern) return;
  s.used.intern = 1;
  changeStat('edu', 3);
  changeStat('rep', 5);
  earn(s, price(s, 700), 'Praktikum');
  addLog(s, 'Du hast ein Praktikum absolviert.', 'Bildung', 'good');
  finish('Praktikum abgeschlossen.');
}
function quitStudyModal() {
  modal(
    'Bildung abbrechen?',
    '<p>Du erhältst keinen Abschluss für diese Ausbildung.</p><div class="button-row">' +
      btn('Abbrechen der Ausbildung', 'quitStudy()', 'danger') +
      btn('Weitermachen', 'closeModal()') +
      '</div>',
  );
}
function quitStudy() {
  if (!s.study) return;
  addLog(s, 'Du hast ' + studyInfo(s).name + ' abgebrochen.', 'Bildung', 'bad');
  s.study = null;
  forceClose();
  finish();
}
function jobModal(jid) {
  let j = JOBS.find((x) => x.id === jid);
  if (!j) return;
  modal(
    'Bewerbung: ' + j.name,
    '<div class="detail-card"><h3>' +
      j.icon +
      ' ' +
      esc(j.name) +
      '</h3><p>Einstieg: ' +
      esc(j.levels[0]) +
      '</p><p>Jahresbrutto: <b>' +
      fmt(salary(s, j.salary)) +
      '</b></p><p>Monatsbrutto: ' +
      fmt(salary(s, j.salary) / 12) +
      '</p></div><p>Wie bereitest du dich auf das Bewerbungsgespräch vor?</p>' +
      [
        ['0', 'Ich informiere mich über den Arbeitgeber und bereite Beispiele vor.'],
        ['1', 'Ich spreche ehrlich über meine Stärken und Lernbereitschaft.'],
        ['2', 'Ich komme unvorbereitet und improvisiere.'],
      ]
        .map(
          ([i, l]) =>
            '<button class="option" onclick="applyJob(\'' + jid + "'," + i + ')">' + l + '</button>',
        )
        .join(''),
  );
}
function applyJob(jid, answer) {
  const j = JOBS.find((x) => x.id === jid);
  if (
    !j ||
    !hasQualification(s, j) ||
    s.study ||
    s.age < 18 ||
    s.politics.rank >= 2 ||
    s.politics.paid ||
    s.retired
  )
    return;
  if (answer === 2) {
    forceClose();
    addLog(s, 'Deine Bewerbung als ' + j.name + ' war nicht erfolgreich.', 'Beruf', 'bad');
    finish('Absage: Vorbereitung hätte geholfen.');
    return;
  }
  if (j.investment) spend(s, price(s, j.investment), 'Unternehmensgründung');
  s.job = {
    id: jid,
    level: 0,
    performance: answer === 0 ? 62 : 55,
    salary: salary(s, jid === 'teacher' ? 22000 : j.salary),
    years: 0,
    employer:
      jid === 'teacher'
        ? 'Gymnasium ' + s.city
        : jid === 'singer' || jid === 'actor'
          ? 'Freie Künstleragentur'
          : jid === 'business'
            ? s.name.split(' ').pop() + ' Unternehmensgruppe'
            : s.city + ' ' + pick(['Partner', 'Gruppe', 'Betriebe', 'Services', 'Zentrum']),
  };
  s.parttime = null;
  addLog(
    s,
    'Du wurdest als ' + j.name + ' eingestellt. Jahresbrutto: ' + fmt(s.job.salary) + '.',
    'Beruf',
    'good',
  );
  forceClose();
  go('career', 'current');
  finish('Du hast den Job!');
}
function workAction(k) {
  if (!s.job) return;
  const j = jobInfo(s),
    n = s.used[k] || 0;
  if (n >= (k === 'work' ? 3 : 1)) return;
  s.used[k] = n + 1;
  if (k === 'work') {
    s.job.performance = clamp(s.job.performance + 12);
    changeStat('happy', -2);
    changeStat('rep', 2);
    if (j.skill) s.skills[j.skill] = clamp(s.skills[j.skill] + 4);
    addLog(s, 'Du hast besonders engagiert gearbeitet.', 'Beruf', 'good');
    finish('Arbeitsleistung +12%');
  }
  if (k === 'raise') {
    if (s.job.performance >= 72) {
      let a = Math.round(s.job.salary * 0.065);
      s.job.salary += a;
      addLog(s, 'Deine Gehaltsverhandlung war erfolgreich: +' + fmt(a) + ' im Jahr.', 'Beruf', 'good');
      finish('Gehalt erhöht: ' + fmt(s.job.salary));
    } else finish('Abgelehnt. Verbessere zuerst deine Arbeitsleistung.');
  }
  if (k === 'promote') {
    if (
      s.job.performance >= 80 &&
      s.job.years >= Math.max(1, s.job.level * 2) &&
      s.job.level < j.levels.length - 1
    ) {
      s.job.level++;
      s.job.salary = Math.round(s.job.salary * (j.id === 'teacher' && s.job.level === 1 ? 2.45 : 1.19));
      s.job.performance = 70;
      addLog(s, 'Du wurdest befördert: ' + j.levels[s.job.level] + '.', 'Beruf', 'good');
      finish('Beförderung erfolgreich!');
    } else finish('Mehr Berufserfahrung und Leistung von mindestens 80% erforderlich.');
  }
  if (k === 'course') {
    if (s.cash < price(s, 350)) {
      s.used.course = 0;
      toast('Nicht genug Geld.');
      return;
    }
    spend(s, price(s, 350), 'Weiterbildung');
    changeStat('edu', 4);
    s.job.performance = clamp(s.job.performance + 8);
    addLog(s, 'Du hast eine berufliche Weiterbildung abgeschlossen.', 'Beruf', 'good');
    finish('Weiterbildung abgeschlossen.');
  }
  if (k === 'holiday') {
    changeStat('happy', 8);
    changeStat('health', 5);
    addLog(s, 'Du hast Urlaub genommen und dich erholt.', 'Beruf');
    finish('Du bist erholt.');
  }
}
function quitJobModal() {
  modal(
    'Job kündigen?',
    '<p>Du verlierst dein regelmäßiges Gehalt und kannst dich anschließend auf eine andere Stelle bewerben.</p><div class="button-row">' +
      btn('Kündigen', 'quitJob()', 'danger') +
      btn('Bleiben', 'closeModal()') +
      '</div>',
  );
}
function quitJob() {
  if (!s.job) return;
  addLog(s, 'Du hast deinen Job als ' + jobInfo(s).name + ' gekündigt.', 'Beruf');
  s.job = null;
  forceClose();
  finish();
}
function parttimeModal() {
  modal(
    'Nebenjob aussuchen',
    '<div class="list">' +
      [
        ['Tutoring / Nachhilfe', 2400],
        ['Zeitungen austragen', 1600],
        ['Aushilfe im Café', 4200],
        ['Supermarkt-Aushilfe', 5500],
        ['Studentische Hilfskraft', 6500],
      ]
        .map(([n, a], i) =>
          row('💼', n, fmt(salary(s, a)) + ' brutto / Jahr', 'takeParttime(' + i + ')', 'Starten'),
        )
        .join('') +
      '</div>',
  );
}
function takeParttime(i) {
  const a = [
    ['Nachhilfe', 2400],
    ['Zeitungen austragen', 1600],
    ['Café-Aushilfe', 4200],
    ['Supermarkt-Aushilfe', 5500],
    ['Studentische Hilfskraft', 6500],
  ][i];
  if (!a || s.job || s.parttime || s.age < 16) return;
  s.parttime = { name: a[0], salary: a[1] };
  addLog(s, 'Du beginnst deinen Nebenjob: ' + a[0] + '.', 'Beruf', 'good');
  forceClose();
  finish();
}
function endParttime() {
  s.parttime = null;
  addLog(s, 'Du hast deinen Nebenjob beendet.', 'Beruf');
  finish();
}
function retireModal() {
  modal(
    'In den Ruhestand gehen',
    '<p>Du erhältst eine jährliche Spielrente von ' +
      fmt(salary(s, Math.min(45000, 9000 + s.workYears * 700))) +
      '. Dein Hauptberuf endet.</p><div class="button-row">' +
      btn('In Rente gehen', 'retire()', 'primary') +
      btn('Später', 'closeModal()') +
      '</div>',
  );
}
function retire() {
  s.pension = salary(s, Math.min(45000, 9000 + s.workYears * 700));
  s.job = null;
  s.parttime = null;
  s.politics.paid = false;
  if (s.politics.rank >= 1) {
    s.politics.rank = 0;
    s.politics.term = 0;
  }
  s.retired = true;
  addLog(s, 'Du bist in den Ruhestand gegangen.', 'Beruf', 'good');
  forceClose();
  finish();
}
function familyView() {
  const t = tab || 'family',
    groups =
      t === 'friends'
        ? [['Freunde & Bekannte', s.family.filter((p) => p.role === 'friend' || p.role === 'ex')]]
        : t === 'tree'
          ? [
              ['Großeltern', s.family.filter((p) => ['gmom', 'gdad'].includes(p.role))],
              ['Eltern', s.family.filter((p) => ['mother', 'father'].includes(p.role))],
              ['Deine Generation', s.family.filter((p) => ['sibling', 'partner', 'ex'].includes(p.role))],
              ['Kinder', s.family.filter((p) => p.role === 'child')],
              ['Enkelkinder', s.family.filter((p) => p.role === 'grandchild')],
            ]
          : [
              ['Eltern', s.family.filter((p) => ['mother', 'father'].includes(p.role))],
              ['Großeltern', s.family.filter((p) => ['gmom', 'gdad'].includes(p.role))],
              ['Geschwister', s.family.filter((p) => p.role === 'sibling')],
              ['Partnerschaft', s.family.filter((p) => p.role === 'partner' || p.role === 'ex')],
              ['Kinder & Enkel', s.family.filter((p) => ['child', 'grandchild'].includes(p.role))],
            ];
  let body = '';
  if (t === 'family' || t === 'friends') {
    body =
      '<div class="card"><h2>' +
      (t === 'friends' ? 'Dein Freundeskreis' : 'Dein Familienleben') +
      '</h2><p class="muted" style="margin-top:5px">' +
      (t === 'friends'
        ? 'Lerne neue Leute kennen und pflege deine Freundschaften.'
        : 'Führe Beziehungen, heirate und gründe eine Familie.') +
      '</p><div class="button-row" style="margin-top:15px">' +
      (t === 'friends'
        ? btn('Neue Bekanntschaft', 'newFriend()', 'primary', (s.used.newFriend || 0) >= 2)
        : s.age >= 18
          ? s.partner
            ? btn(s.married ? 'Ein Kind bekommen' : 'Heiratsantrag', 'partnerAction()', 'primary')
            : btn('Partner/in kennenlernen', 'datingModal()', 'primary', !!s.used.date)
          : '<span class="pill">Partnerschaften ab 18</span>') +
      (t === 'family' && s.age >= 18
        ? btn('Kind adoptieren', 'childModal(true)', 'secondary', !!s.used.child)
        : '') +
      '</div></div>';
  }
  groups.forEach(([g, people]) => {
    if (!people.length && t !== 'tree' && g !== 'Partnerschaft' && g !== 'Kinder & Enkel' && t !== 'friends')
      return;
    body +=
      '<div class="card"><div class="section-title"><h2>' +
      g +
      '</h2><span class="pill">' +
      people.length +
      '</span></div>' +
      (people.length
        ? '<div class="list">' +
          people
            .map((p) =>
              row(
                face(p),
                esc(p.name) + ' ' + (!p.alive ? '<span class="small">†</span>' : ''),
                esc(role(p)) +
                  ' · ' +
                  p.age +
                  ' Jahre · ' +
                  (p.alive ? 'Beziehung ' + p.relation + '%' : 'Verstorben') +
                  (p.side ? ' · ' + esc(p.side) : ''),
                "personModal('" + p.id + "')",
                'Ansehen',
              ),
            )
            .join('') +
          '</div>'
        : '<div class="empty">Noch keine Einträge.</div>') +
      '</div>';
  });
  return (
    heading('Familie & Beziehungen', 'Menschen begleiten dich ein Leben lang.') +
    tabs(
      [
        ['family', 'Familie'],
        ['friends', 'Freunde'],
        ['tree', 'Generationen'],
      ],
      'family',
    ) +
    body
  );
}
function personModal(pid) {
  const p = s.family.find((x) => x.id === pid);
  if (!p) return;
  modal(
    p.name,
    '<div style="display:flex;align-items:center;gap:12px"><div class="avatar" style="width:60px;height:60px">' +
      face(p) +
      '</div><div><h3>' +
      esc(role(p)) +
      '</h3><p style="margin:3px 0">' +
      p.age +
      ' Jahre · ' +
      (p.alive ? 'Lebt' : 'Verstorben') +
      '</p></div></div><div class="metric-grid">' +
      metric(p.alive ? 'Vermögen' : 'Nachlass', fmt(p.alive ? p.wealth : p.estate || 0)) +
      metric('Gesundheit', p.health + '%') +
      '</div>' +
      (p.alive ? stat('Beziehung', p.relation) : '') +
      (p.alive
        ? '<div class="divider"></div><p>Beruf: ' +
          esc(p.age < 6 ? 'Kind' : p.age < 18 ? 'Schüler/in' : p.age >= 67 ? 'Ruhestand' : p.job) +
          ' · ' +
          (p.age >= 18 && p.age < 67 ? fmt(p.income) + ' Jahresbrutto' : '') +
          '</p><div class="list">' +
          row(
            '💬',
            'Zeit verbringen',
            'Beziehung stärken und gemeinsam etwas unternehmen.',
            "personAction('" + pid + "','time')",
            'Besuchen',
            (s.used[pid + 'time'] || 0) >= 2,
          ) +
          row(
            '🎁',
            'Geschenk geben',
            'Für ' + fmt(price(s, 50)) + ' eine Freude machen.',
            "personAction('" + pid + "','gift')",
            'Schenken',
            s.age < 6 || s.cash < price(s, 50) || !!s.used[pid + 'gift'],
          ) +
          (s.age >= 18 && ['mother', 'father', 'gmom', 'gdad'].includes(p.role)
            ? row(
                '🤝',
                'Um Unterstützung bitten',
                'Bei einer guten Beziehung können Angehörige dich unterstützen.',
                "personAction('" + pid + "','ask')",
                'Fragen',
                !!s.used[pid + 'ask'],
              )
            : '') +
          (p.role === 'partner'
            ? row('💔', 'Beziehung beenden', 'Trennung oder Scheidung.', 'breakUpModal()', 'Trennen')
            : '') +
          '</div>'
        : '<p>Du erinnerst dich an eure gemeinsame Zeit.</p>'),
  );
}
function personAction(pid, k) {
  const p = s.family.find((x) => x.id === pid && x.alive);
  if (!p) return;
  let key = pid + k;
  if ((s.used[key] || 0) >= (k === 'time' ? 2 : 1)) return;
  s.used[key] = (s.used[key] || 0) + 1;
  if (k === 'time') {
    p.relation = clamp(p.relation + 12);
    changeStat('happy', 4);
    addLog(s, 'Du hast Zeit mit ' + p.name + ' verbracht.', 'Familie', 'good');
  }
  if (k === 'gift') {
    let a = price(s, 50);
    if (s.cash < a) return;
    spend(s, a, 'Geschenk');
    p.relation = clamp(p.relation + 15);
    changeStat('happy', 2);
    addLog(s, 'Du hast ' + p.name + ' ein Geschenk gemacht.', 'Familie', 'good');
  }
  if (k === 'ask') {
    if (p.relation >= 65 && p.wealth >= price(s, 1500)) {
      const a = Math.min(price(s, 2000), Math.floor(p.wealth * 0.07));
      p.wealth -= a;
      s.cash += a;
      p.relation = clamp(p.relation - 4);
      addLog(s, p.name + ' unterstützt dich mit ' + fmt(a) + '.', 'Familie', 'good');
    } else toast('Dein Familienmitglied kann dich gerade nicht unterstützen.');
  }
  save();
  render();
  if (!s.event) personModal(pid);
}
function newFriend() {
  if ((s.used.newFriend || 0) >= 2) return;
  s.used.newFriend = (s.used.newFriend || 0) + 1;
  let g = pick(['m', 'w']);
  let p = person(s, 'friend', g, Math.max(0, s.age + rand(-2, 3)), null, price(s, rand(300, 12000)), {
    relation: 62,
  });
  s.family.push(p);
  changeStat('happy', 4);
  addLog(s, 'Du hast ' + p.name + ' kennengelernt.', 'Beziehungen', 'good');
  finish('Neue Bekanntschaft: ' + p.name);
}
let dates = [];
function datingModal() {
  if (s.age < 18 || s.partner || s.used.date) return;
  dates = Array.from({ length: 3 }, () => {
    let sex = pick(['m', 'w']);
    return person(s, 'partner', sex, Math.max(18, s.age + rand(-4, 4)), null, price(s, rand(2000, 45000)), {
      relation: 65,
    });
  });
  modal(
    'Eine Beziehung beginnen',
    '<p>Wen möchtest du näher kennenlernen?</p><div class="list">' +
      dates
        .map((p, i) =>
          row(
            face(p),
            esc(p.name),
            p.age + ' Jahre · ' + esc(p.job),
            'datePerson(' + i + ')',
            'Kennenlernen',
          ),
        )
        .join('') +
      '</div><p class="small">Die Personen sind fiktiv.</p>',
  );
}
function datePerson(i) {
  const p = dates[i];
  if (!p || s.partner || s.age < 18) return;
  s.used.date = 1;
  s.family.push(p);
  s.partner = p.id;
  changeStat('happy', 10);
  addLog(s, 'Du bist mit ' + p.name + ' zusammengekommen.', 'Beziehungen', 'good');
  forceClose();
  finish('Ihr seid jetzt ein Paar!');
}
function partnerAction() {
  const p = s.family.find((x) => x.id === s.partner && x.alive);
  if (!p) return;
  if (s.married) {
    childModal(false);
    return;
  }
  modal(
    'Heiratsantrag',
    '<p>Möchtest du ' +
      esc(p.name) +
      ' heiraten?</p><div class="detail-card">' +
      stat('Beziehung', p.relation) +
      '<p>Hochzeit im Spiel: ' +
      fmt(price(s, 3500)) +
      '</p></div>' +
      btn('Heiratsantrag machen', 'marry()', 'primary', p.relation < 72 || s.cash < price(s, 3500)) +
      (p.relation < 72 ? '<p class="small">Du benötigst mindestens 72% Beziehung.</p>' : '') +
      (s.cash < price(s, 3500) ? '<p class="small">Du hast nicht genug Geld für die Hochzeit.</p>' : ''),
  );
}
function marry() {
  let p = s.family.find((x) => x.id === s.partner && x.alive);
  if (!p || p.relation < 72 || s.married || s.cash < price(s, 3500)) return;
  spend(s, price(s, 3500), 'Hochzeit');
  s.married = true;
  p.relation = clamp(p.relation + 12);
  changeStat('happy', 12);
  addLog(s, 'Du hast ' + p.name + ' geheiratet. Herzlichen Glückwunsch!', 'Familie', 'good');
  forceClose();
  finish('Ihr seid verheiratet!');
}
function childModal(adopt) {
  if (s.age < 18 || s.used.child) return;
  const p = s.family.find((x) => x.alive && x.id === s.partner);
  if (!adopt && !p) {
    toast('Du benötigst eine Partnerschaft.');
    return;
  }
  const fee = price(s, adopt ? 2200 : 750);
  if (s.cash < fee) {
    toast('Du benötigst ' + fmt(fee) + ' für die ersten Ausgaben.');
    return;
  }
  modal(
    adopt ? 'Ein Kind adoptieren' : 'Familie vergrößern',
    '<p>' +
      (adopt ? 'Du möchtest ein Kind adoptieren.' : 'Ihr möchtet ein Kind bekommen.') +
      ' Die ersten Ausgaben betragen ' +
      fmt(fee) +
      '.</p><div class="field"><label>Name des Kindes</label><input id="childname" maxlength="50" placeholder="Vorname (optional)"></div><div class="field"><label>Geschlecht</label><select id="childgender"><option value="random">Zufällig</option><option value="m">Junge</option><option value="w">Mädchen</option></select></div>' +
      btn(adopt ? 'Adoption abschließen' : 'Kind bekommen', 'haveChild(' + adopt + ')', 'primary'),
  );
}
function haveChild(adopt) {
  if (s.age < 18 || s.used.child || (!adopt && !s.partner)) return;
  let cost = price(s, adopt ? 2200 : 750);
  if (s.cash < cost) return;
  let g = $('#childgender').value;
  if (g === 'random') g = pick(['m', 'w']);
  let n = $('#childname').value.trim(),
    last = s.name.split(' ').pop();
  let p = person(s, 'child', g, 0, n ? n + ' ' + last : makeName(s.country, g, last), 0, {
    relation: 95,
    health: 96,
    income: 0,
    job: 'Baby',
  });
  s.family.push(p);
  spend(s, cost, adopt ? 'Adoption' : 'Erstausstattung');
  s.used.child = 1;
  changeStat('happy', 10);
  addLog(
    s,
    (adopt ? 'Du hast ' : 'Du hast ein Kind bekommen: ') + p.name + (adopt ? ' adoptiert.' : '.'),
    'Familie',
    'good',
  );
  forceClose();
  finish('Willkommen, ' + p.name + '!');
}
function breakUpModal() {
  modal(
    s.married ? 'Scheidung einreichen?' : 'Beziehung beenden?',
    '<p>Diese Entscheidung beendet eure Partnerschaft. Bei einer Scheidung wird ein Teil deines verfügbaren Vermögens geteilt.</p><div class="button-row">' +
      btn('Beziehung beenden', 'breakUp()', 'danger') +
      btn('Abbrechen', 'closeModal()') +
      '</div>',
  );
}
function breakUp() {
  let p = s.family.find((x) => x.id === s.partner && x.alive);
  if (!p) return;
  if (s.married) {
    const a = Math.round(s.cash * 0.25);
    s.cash -= a;
    p.wealth += a;
  }
  p.role = 'ex';
  p.relation = 30;
  s.partner = null;
  s.married = false;
  changeStat('happy', -10);
  addLog(s, 'Du hast dich von ' + p.name + ' getrennt.', 'Beziehungen', 'bad');
  forceClose();
  finish();
}
function moneyView() {
  let t = tab || 'overview',
    body = '';
  if (t === 'overview') {
    let gross = grossPay(s),
      last = s.yearFinance || [],
      income = last.filter((x) => x.value > 0).reduce((a, b) => a + b.value, 0),
      expense = -last.filter((x) => x.value < 0).reduce((a, b) => a + b.value, 0);
    body =
      '<div class="card"><div class="section-title"><h2>Vermögen</h2><span class="pill green">' +
      ctry(s).currency +
      '</span></div><div class="metric-grid">' +
      metric('Girokonto', fmt(s.cash)) +
      metric('Nettovermögen', fmt(netWorth(s))) +
      metric('Sparguthaben', fmt(s.bank)) +
      metric('Anlagenwert', fmt(s.invest)) +
      metric('Besitzwert', fmt(s.assets.reduce((a, b) => a + b.value, 0))) +
      metric('Schulden', fmt(s.loan)) +
      '</div><div class="button-row">' +
      btn('Sparen / Anlegen', "go('money','bank')", 'primary') +
      btn('Besitz kaufen', "go('money','shop')") +
      '</div></div><div class="card"><h2>Jahresübersicht</h2><div class="metric-grid">' +
      metric('Jahresbrutto', fmt(gross)) +
      metric('Monatsbrutto', fmt(gross / 12)) +
      metric('Einnahmen letztes Jahr', fmt(income)) +
      metric('Ausgaben letztes Jahr', fmt(expense)) +
      '</div>' +
      (last.length
        ? '<table class="table-simple"><thead><tr><th>Buchung</th><th>Betrag</th></tr></thead><tbody>' +
          last
            .map(
              (l) =>
                '<tr><td>' +
                esc(l.label) +
                '</td><td style="color:' +
                (l.value < 0 ? 'var(--red)' : 'var(--green)') +
                '">' +
                (l.value > 0 ? '+' : '') +
                fmt(l.value) +
                '</td></tr>',
            )
            .join('') +
          '</tbody></table>'
        : '<p class="small">Nach dem ersten Jahreswechsel erscheinen hier Einnahmen und Ausgaben.</p>') +
      '</div><div class="card"><h2>Wohnen & Lebensstil</h2><div class="detail-card"><b>' +
      esc(s.housing) +
      '</b><p>Jährliche Miete: ' +
      fmt(s.rent) +
      '</p>' +
      btn('Wohnsituation ändern', 'housingModal()', 'secondary', s.age < 18) +
      '</div><div class="field"><label>Lebensstandard</label><select onchange="setLifestyle(this.value)">' +
      [
        ['sparsam', 'Sparsam – geringere laufende Kosten'],
        ['normal', 'Normal – ausgewogen'],
        ['luxus', 'Komfort – höhere laufende Kosten'],
      ]
        .map(([k, l]) => '<option value="' + k + '"' + checked(s.lifeStyle === k) + '>' + l + '</option>')
        .join('') +
      '</select></div></div>';
  } else if (t === 'assets') {
    body =
      '<div class="card"><div class="section-title"><h2>Dein Eigentum</h2><span class="pill">' +
      s.assets.length +
      '</span></div>' +
      (s.assets.length
        ? '<div class="list">' +
          s.assets
            .map((a) =>
              row(
                a.icon,
                esc(a.name),
                esc(a.city || s.city) + ' · Unterhalt ' + fmt(a.maintenance) + '/Jahr',
                "assetModal('" + a.id + "')",
                'Ansehen',
                false,
                fmt(a.value),
              ),
            )
            .join('') +
          '</div>'
        : '<div class="empty">Du besitzt noch keine Immobilien oder Fahrzeuge.</div>') +
      '<div style="margin-top:15px">' +
      btn('Zum Marktplatz', "go('money','shop')", 'primary') +
      '</div></div>';
  } else if (t === 'shop' || t === 'cars') {
    const list = t === 'shop' ? PROPERTIES : VEHICLES;
    body =
      '<div class="card"><div class="section-title"><h2>' +
      (t === 'shop' ? 'Immobilienmarkt' : 'Fahrzeugmarkt') +
      '</h2><span class="pill">' +
      esc(s.city) +
      '</span></div>' +
      (s.age < 18 ? '<p class="detail-card small">Käufe sind ab 18 möglich.</p>' : '') +
      '<div class="list">' +
      list
        .map((a, i) =>
          row(
            a.icon,
            a.name,
            'Unterhalt ' + fmt(price(s, a.maintenance)) + ' / Jahr',
            "buyModal('" + t + "'," + i + ')',
            'Ansehen',
            s.age < 18,
            fmt(price(s, a.price)),
          ),
        )
        .join('') +
      '</div></div>';
  } else if (t === 'bank') {
    body =
      '<div class="card"><h2>Bank & Anlagen</h2><div class="metric-grid">' +
      metric('Girokonto', fmt(s.cash)) +
      metric(
        'Sparguthaben',
        fmt(s.bank),
        String(s.economy.savingsRate).replace('.', ',') + ' % Zinsen pro Jahr im Spiel',
      ) +
      metric('Kapitalanlage', fmt(s.invest), 'Schwankender Wert je Jahr') +
      metric(
        'Kredit',
        fmt(s.loan),
        String(s.economy.loanRate).replace('.', ',') + ' % jährliche Zinsen im Spiel',
      ) +
      '</div><div class="list">' +
      row(
        '🏦',
        'Sparguthaben einzahlen',
        'Sicheres virtuelles Sparen.',
        "bankModal('save')",
        'Einzahlen',
        s.cash <= 0,
      ) +
      row(
        '💳',
        'Sparguthaben auszahlen',
        'Geld zurück auf dein Girokonto.',
        "bankModal('withdraw')",
        'Auszahlen',
        s.bank <= 0,
      ) +
      row(
        '📊',
        'Kapitalanlage kaufen',
        'Virtuelle Kursgewinne oder -verluste.',
        "bankModal('invest')",
        'Anlegen',
        s.age < 18 || s.cash <= 0,
      ) +
      row(
        '📉',
        'Kapitalanlage verkaufen',
        'Geld zum aktuellen Wert auszahlen.',
        "bankModal('sell')",
        'Verkaufen',
        s.invest <= 0,
      ) +
      row(
        '🏦',
        'Kredit aufnehmen',
        'Bis zu einer modellierten Kreditgrenze.',
        "bankModal('loan')",
        'Beantragen',
        s.age < 18,
      ) +
      row(
        '🧾',
        'Kredit tilgen',
        'Schulden direkt zurückzahlen.',
        "bankModal('repay')",
        'Tilgen',
        s.loan <= 0 || s.cash <= 0,
      ) +
      '</div><p class="small" style="margin-top:15px">Die Werte und Zinsen sind ausschließlich fiktive Spielmechaniken.</p></div>';
  }
  return (
    heading('Finanzen & Besitz', 'Verdiene, spare und baue Vermögen auf.') +
    tabs(
      [
        ['overview', 'Übersicht'],
        ['assets', 'Eigentum'],
        ['shop', 'Immobilien'],
        ['cars', 'Fahrzeuge'],
        ['bank', 'Bank'],
      ],
      'overview',
    ) +
    body
  );
}
function setLifestyle(k) {
  if (['normal', 'sparsam', 'luxus'].includes(k)) {
    s.lifeStyle = k;
    finish('Lebensstil angepasst.');
  }
}
function housingModal() {
  modal(
    'Dein Zuhause',
    '<div class="list">' +
      row('🏠', 'Bei der Familie wohnen', 'Keine jährliche Mietzahlung.', 'changeHousing(0)', 'Einziehen') +
      row('🏢', 'Mietwohnung', 'Miete ' + fmt(price(s, 7200)) + ' pro Jahr.', 'changeHousing(1)', 'Mieten') +
      row(
        '🏙️',
        'Große Stadtwohnung',
        'Miete ' + fmt(price(s, 16000)) + ' pro Jahr.',
        'changeHousing(2)',
        'Mieten',
      ) +
      s.assets
        .filter((a) => a.kind === 'house')
        .map((a) =>
          row(a.icon, esc(a.name), 'Eigene Immobilie, keine Miete.', "liveIn('" + a.id + "')", 'Einziehen'),
        )
        .join('') +
      '</div>',
  );
}
function changeHousing(i) {
  if (s.age < 18) return;
  const a = [
    ['Elternhaus', 0],
    ['Mietwohnung', 7200],
    ['Große Stadtwohnung', 16000],
  ][i];
  if (!a) return;
  s.housing = a[0];
  s.rent = price(s, a[1]);
  s.homeAsset = null;
  addLog(s, 'Du wohnst jetzt: ' + a[0] + '.', 'Besitz', 'good');
  forceClose();
  finish();
}
function liveIn(aid) {
  const a = s.assets.find((x) => x.id === aid && x.kind === 'house');
  if (!a) return;
  s.housing = a.name;
  s.homeAsset = aid;
  s.rent = 0;
  addLog(s, 'Du bist in deine Immobilie eingezogen: ' + a.name + '.', 'Besitz', 'good');
  forceClose();
  finish();
}
function buyModal(t, i) {
  const a = (t === 'shop' ? PROPERTIES : VEHICLES)[i];
  if (!a || s.age < 18) return;
  let cost = price(s, a.price),
    down = Math.round(cost * 0.2);
  modal(
    'Kaufen: ' + a.name,
    '<div class="detail-card"><div style="font-size:52px">' +
      a.icon +
      '</div><div class="metric-grid">' +
      metric('Kaufpreis', fmt(cost)) +
      metric('Unterhalt / Jahr', fmt(price(s, a.maintenance))) +
      '</div><p>Dein Kontostand: ' +
      fmt(s.cash) +
      '</p></div>' +
      (t === 'cars' && !s.license && i !== 5
        ? '<p>Für Fahrzeuge benötigst du einen Führerschein.</p>' +
          btn('Führerschein machen', "forceClose();go('activity')", 'primary')
        : '<div class="button-row">' +
          btn('Direkt kaufen', "buyAsset('" + t + "'," + i + ',false)', 'primary', s.cash < cost) +
          (t === 'shop'
            ? btn(
                'Finanzieren: ' + fmt(down) + ' Anzahlung',
                "buyAsset('" + t + "'," + i + ',true)',
                'secondary',
                s.cash < down ||
                  s.loan + cost - down > salary(s, Math.max(150000, (grossPay(s) / ctry(s).factor) * 7)),
              )
            : '') +
          '</div><p class="small">Finanzierungen erhöhen deine Schulden. Der Kredit wird jährlich automatisch getilgt.</p>'),
  );
}
function buyAsset(t, i, fin) {
  let a = (t === 'shop' ? PROPERTIES : VEHICLES)[i];
  if (!a || s.age < 18 || (t === 'cars' && !s.license && i !== 5)) return;
  const full = price(s, a.price),
    amt = fin ? Math.round(full * 0.2) : full;
  if (s.cash < amt || (fin && t !== 'shop')) return;
  if (fin && s.loan + full - amt > salary(s, Math.max(150000, (grossPay(s) / ctry(s).factor) * 7))) return;
  spend(s, amt, 'Kauf ' + a.name);
  if (fin) s.loan += full - amt;
  let asset = {
    id: id(),
    name: a.name,
    icon: a.icon,
    kind: t === 'shop' ? 'house' : 'car',
    purchase: full,
    value: full,
    maintenance: price(s, a.maintenance),
    city: s.city,
    age: 0,
  };
  s.assets.push(asset);
  s.allTimeAssets++;
  addLog(
    s,
    'Du hast ' + a.name + ' für ' + fmt(full) + ' gekauft.' + (fin ? ' Mit Finanzierung.' : ''),
    'Besitz',
    'good',
  );
  changeStat('happy', 4);
  forceClose();
  go('money', 'assets');
  finish('Kauf erfolgreich!');
}
function assetModal(aid) {
  let a = s.assets.find((x) => x.id === aid);
  if (!a) return;
  modal(
    a.name,
    '<div style="font-size:58px">' +
      a.icon +
      '</div><div class="metric-grid">' +
      metric('Heutiger Wert', fmt(a.value)) +
      metric('Kaufpreis', fmt(a.purchase)) +
      metric('Unterhalt', fmt(a.maintenance)) +
      '</div><div class="button-row">' +
      (a.kind === 'house' ? btn('Einziehen', "liveIn('" + aid + "')", 'primary') : '') +
      btn('Verkaufen für ' + fmt(Math.round(a.value * 0.96)), "sellAsset('" + aid + "')", 'secondary') +
      '</div><p class="small">Beim Verkauf fallen 4% Spielgebühren an. Ein bestehender Kredit bleibt bestehen.</p>',
  );
}
function sellAsset(aid) {
  let a = s.assets.find((x) => x.id === aid);
  if (!a) return;
  let value = Math.round(a.value * 0.96);
  s.cash += value;
  s.assets = s.assets.filter((x) => x.id !== aid);
  if (s.homeAsset === aid) {
    s.housing = 'Mietwohnung';
    s.homeAsset = null;
    s.rent = price(s, 7200);
  }
  addLog(s, 'Du hast ' + a.name + ' für ' + fmt(value) + ' verkauft.', 'Finanzen', 'good');
  forceClose();
  finish('Verkauft.');
}
function bankModal(k) {
  const max = {
    save: s.cash,
    withdraw: s.bank,
    invest: s.cash,
    sell: s.invest,
    loan: Math.max(0, salary(s, Math.max(10000, (grossPay(s) / ctry(s).factor) * 2)) - s.loan),
    repay: Math.min(s.loan, s.cash),
  }[k];
  const labels = {
    save: 'Sparen',
    withdraw: 'Sparguthaben auszahlen',
    invest: 'Anlegen',
    sell: 'Anlage verkaufen',
    loan: 'Kredit aufnehmen',
    repay: 'Kredit tilgen',
  };
  if (!max || max < 1) {
    toast('Kein verfügbarer Betrag.');
    return;
  }
  modal(
    labels[k],
    '<p>Verfügbarer Betrag: ' +
      fmt(max) +
      '</p><form id="bankform"><div class="field"><label>Betrag (' +
      ctry(s).currency +
      ')</label><input id="bankamount" type="number" min="1" max="' +
      Math.floor(max) +
      '" value="' +
      Math.min(Math.floor(max), 1000) +
      '" required></div><button class="primary" type="submit">Bestätigen</button></form>',
  );
  $('#bankform').onsubmit = (e) => {
    e.preventDefault();
    let a = Math.round(+$('#bankamount').value);
    if (a < 1 || a > max) return;
    bankMove(k, a);
  };
}
function bankMove(k, a) {
  if (k === 'save') {
    s.cash -= a;
    s.bank += a;
  } else if (k === 'withdraw') {
    s.bank -= a;
    s.cash += a;
  } else if (k === 'invest') {
    s.cash -= a;
    s.invest += a;
  } else if (k === 'sell') {
    s.invest -= a;
    s.cash += a;
  } else if (k === 'loan') {
    s.loan += a;
    s.cash += a;
  } else if (k === 'repay') {
    s.loan -= a;
    s.cash -= a;
  }
  addLog(
    s,
    'Du hast ' +
      fmt(a) +
      ' ' +
      {
        save: 'gespart.',
        withdraw: 'vom Sparkonto abgehoben.',
        invest: 'angelegt.',
        sell: 'aus deiner Anlage ausgezahlt.',
        loan: 'als Kredit aufgenommen.',
        repay: 'an Schulden getilgt.',
      }[k],
    'Finanzen',
    'good',
  );
  forceClose();
  finish('Buchung abgeschlossen.');
}
function politicsView() {
  const p = s.politics,
    party = PARTIES.find((x) => x.id === p.party);
  let body = '';
  if (s.age < 18)
    return (
      heading('Politik', 'Dein Weg in die Regierung.') +
      '<div class="card"><h2>Politische Karriere</h2><p class="muted" style="margin-top:8px">Ab 18 kannst du einer Partei beitreten und dich ehrenamtlich engagieren. Baue bis dahin Bildung, Ansehen und deine Kommunikationsfähigkeit auf.</p><div class="career-path">' +
      Array.from({ length: 6 }, (_, i) => '<span>' + esc(politicalRank(s, i)) + '</span>').join('') +
      '</div></div>'
    );
  if (!party) {
    body =
      '<div class="card"><div class="section-title"><h2>Wähle deine Partei</h2><span class="pill">Fiktive Parteien</span></div><p class="muted" style="margin-bottom:15px">Tritt einer Partei bei, arbeite an deinem Ansehen und starte später einen Wahlkampf.</p><div class="list">' +
      PARTIES.map(
        (x) =>
          '<div class="row-item"><span class="party-color" style="background:' +
          x.color +
          '">' +
          x.short +
          '</span><div class="meta"><h3>' +
          x.name +
          '</h3><p>' +
          x.desc +
          '</p></div>' +
          btn('Beitreten', "joinParty('" + x.id + "')") +
          '</div>',
      ).join('') +
      '</div></div>';
  } else {
    let next = p.rank < 5 ? p.rank + 1 : 5;
    let eligible = campaignEligible(s, next);
    const actions =
      '<div class="list">' +
      row(
        '🤝',
        'Parteiarbeit',
        'Mitglieder betreuen und lokale Arbeit leisten. +5 Ansehen',
        "polAction('party')",
        'Engagieren',
        (s.used.polparty || 0) >= 2,
      ) +
      row(
        '🗣️',
        'Bürgergespräch',
        'Kommunikation und Zustimmung verbessern.',
        "polAction('citizen')",
        'Gespräch',
        !!s.used.polcitizen,
      ) +
      row(
        '📋',
        'Ein politisches Konzept ausarbeiten',
        'Bildung, Ansehen und Unterstützung aufbauen.',
        "polAction('plan')",
        'Erarbeiten',
        !!s.used.polplan,
      ) +
      (p.rank >= 1
        ? row(
            '🏛️',
            'Mandatsarbeit',
            'Im Parlament oder Gremium arbeiten. +7 Ansehen',
            "polAction('mandate')",
            'Arbeiten',
            !!s.used.polmandate,
          )
        : '') +
      '</div>';
    body =
      '<div class="card"><div class="section-title"><div style="display:flex;align-items:center;gap:12px"><span class="party-color" style="background:' +
      party.color +
      '">' +
      party.short +
      '</span><div><h2>' +
      party.name +
      '</h2><p class="small">' +
      esc(politicalRank(s, p.rank)) +
      '</p></div></div><span class="pill green">' +
      p.years +
      ' J. Mitglied</span></div><div class="metric-grid">' +
      metric('Politisches Amt', esc(politicalRank(s, p.rank))) +
      metric('Jahresbrutto', fmt(p.paid || p.rank >= 2 ? salary(s, POL_PAY[p.rank]) : 0)) +
      metric('Amtszeit', p.rank >= 1 ? p.term + ' J.' : 'Kein Mandat') +
      metric('Wahlen gewonnen', p.record.filter((r) => r.won).length) +
      '</div>' +
      stat('Politische Zustimmung', p.support) +
      stat('Öffentliches Ansehen', s.rep, 'rep') +
      '<div style="margin-top:15px">' +
      btn('Partei verlassen', 'leavePartyModal()', 'ghost') +
      '</div></div><div class="card"><h2>Dein politischer Aufstieg</h2><p class="small" style="margin:5px 0 15px">Jede neue Stufe erfordert eine Wahl. Du beantwortest fünf Fragen; das Ergebnis wird aus deinen Antworten, Ansehen und Erfahrung berechnet.</p><div class="list">' +
      [0, 1, 2, 3, 4, 5]
        .map((i) => {
          let current = i === p.rank,
            was = i === p.formerRank,
            can = i >= 1 && (i === next || was || i === p.rank) && !campaignEligible(s, i);
          return row(
            current ? '⭐' : i < p.rank ? '✓' : i === 5 ? '🏛️' : '🗳️',
            esc(politicalRank(s, i)),
            current
              ? 'Deine aktuelle Stufe'
              : i === 0
                ? 'Grundlage deiner politischen Arbeit'
                : was
                  ? 'Dein früheres Amt – Wiederwahl möglich'
                  : can
                    ? 'Bereit für deine Kandidatur'
                    : i === next
                      ? esc(eligible || 'Bereit für Kandidatur')
                      : i < p.rank
                        ? 'Bereits erreicht'
                        : 'Spätere Karrierestufe',
            i >= 1 ? 'startCampaign(' + i + ')' : '',
            i === p.rank || was ? 'Wiederwahl' : 'Kandidieren',
            !can,
          );
        })
        .join('') +
      '</div></div><div class="card"><h2>Politische Arbeit</h2><div style="margin-top:13px">' +
      actions +
      '</div></div>';
    if (p.record.length)
      body +=
        '<div class="card"><h2>Wahlergebnisse</h2><div class="list" style="margin-top:12px">' +
        p.record
          .map((r) =>
            row(
              r.won ? '✅' : '🗳️',
              esc(politicalRank(s, r.rank)),
              r.age + ' Jahre · ' + (r.won ? 'Gewonnen' : 'Verloren') + ' · ' + r.score + '% Zustimmung',
            ),
          )
          .join('') +
        '</div></div>';
  }
  return (
    heading('Politik & Regierung', 'Arbeite dich von der Parteibasis bis zur Regierungsführung hoch.') + body
  );
}
function joinParty(pid) {
  if (s.age < 18 || s.politics.party) return;
  const p = PARTIES.find((x) => x.id === pid);
  if (!p) return;
  s.politics.party = pid;
  s.politics.rank = 0;
  s.politics.years = 0;
  s.politics.support = 15;
  addLog(s, 'Du bist der Partei ' + p.name + ' beigetreten.', 'Politik', 'good');
  finish('Willkommen in der ' + p.name + '!');
}
function leavePartyModal() {
  modal(
    'Partei verlassen?',
    '<p>Du legst deine politischen Ämter nieder und verlierst deine parteiinterne Erfahrung.</p><div class="button-row">' +
      btn('Austreten', 'leaveParty()', 'danger') +
      btn('Bleiben', 'closeModal()') +
      '</div>',
  );
}
function leaveParty() {
  s.politics = {
    party: null,
    rank: -1,
    years: 0,
    support: 0,
    term: 0,
    lastElectionAge: -99,
    campaigns: s.politics.campaigns,
    record: s.politics.record,
    local: 0,
  };
  addLog(s, 'Du bist aus deiner Partei ausgetreten.', 'Politik');
  forceClose();
  finish();
}
function polAction(k) {
  if (!s.politics.party) return;
  let key = 'pol' + k;
  if ((s.used[key] || 0) >= (k === 'party' ? 2 : 1)) return;
  s.used[key] = (s.used[key] || 0) + 1;
  let gains = { party: [5, 5, 3], citizen: [3, 7, 5], plan: [5, 6, 2], mandate: [7, 7, 2] }[k];
  changeStat('rep', gains[0]);
  s.politics.support = clamp(s.politics.support + gains[1]);
  s.skills.social = clamp(s.skills.social + gains[2]);
  if (k === 'plan') changeStat('edu', 3);
  addLog(
    s,
    {
      party: 'Du hast aktive Parteiarbeit geleistet.',
      citizen: 'Du hast Bürgergespräche geführt.',
      plan: 'Du hast ein politisches Konzept ausgearbeitet.',
      mandate: 'Du hast dein Mandat aktiv wahrgenommen.',
    }[k],
    'Politik',
    'good',
  );
  finish('Ansehen +' + gains[0] + '%, Zustimmung +' + gains[1] + '%');
}
function startCampaign(rank) {
  if (campaignEligible(s, rank)) {
    toast(campaignEligible(s, rank));
    return;
  }
  if (rank < 1 || rank > 5) return;
  politicalCampaign = { rank, answers: [] };
  modal(
    'Kandidatur: ' + politicalRank(s, rank),
    '<p>Beantworte fünf Fragen zu deinem Programm, deiner Finanzierung, deinem Auftreten und deiner Zusammenarbeit.</p><div class="detail-card"><b>Wahlsystem</b><p>Die Mindestzustimmung liegt bei 51 %. Antworten, Ansehen, Parteiarbeit und Erfahrung zählen. Es gibt keinen Zufallswurf.</p><p>' +
      (rank === 5 && s.country === 'DE'
        ? 'Als Kanzlerkandidat/in stellst du dich im Spiel nach Koalitionsgesprächen der Wahl durch die Abgeordneten des Bundestages.'
        : 'Die Zustimmung wird im jeweiligen Gremium simuliert.') +
      '</p></div>' +
      btn('Wahlkampf beginnen', 'campaignQuestion()', 'primary'),
  );
}
function campaignQuestion() {
  if (!politicalCampaign) return;
  let i = politicalCampaign.answers.length,
    q = POL_QUESTIONS[i];
  if (!q) {
    endCampaign();
    return;
  }
  modal(
    'Wahlkampf · Frage ' + (i + 1) + ' von ' + POL_QUESTIONS.length,
    '<div class="progress"><i style="width:' +
      (i / POL_QUESTIONS.length) * 100 +
      '%"></i></div><h3 style="margin:18px 0 10px">' +
      esc(q.q) +
      '</h3>' +
      q.opts
        .map(
          (o, j) => '<button class="option" onclick="campaignAnswer(' + j + ')">' + esc(o[0]) + '</button>',
        )
        .join(''),
    { locked: true },
  );
}
function campaignAnswer(i) {
  if (!politicalCampaign) return;
  politicalCampaign.answers.push(i);
  if (politicalCampaign.answers.length === POL_QUESTIONS.length) endCampaign();
  else campaignQuestion();
}
function endCampaign() {
  if (!politicalCampaign) return;
  const { rank, answers } = politicalCampaign,
    result = applyElection(s, answers, rank);
  politicalCampaign = null;
  forceClose();
  save();
  render();
  modal(
    result.won ? 'Du hast die Wahl gewonnen!' : 'Die Wahl ist verloren',
    '<div class="election-result"><span class="pill green">' +
      (rank === 5 && s.country === 'DE' ? 'Bundestagsabstimmung' : 'Wahlergebnis') +
      '</span><strong>' +
      result.score +
      '%</strong><p>Zustimmung · Mehrheit ab 51%</p></div><p>' +
      (result.won
        ? 'Herzlichen Glückwunsch! Dein neues Amt: ' +
          esc(politicalRank(s, rank)) +
          '. Du bist für vier Spieljahre gewählt.'
        : 'Verbessere dein Ansehen und deine Unterstützung. Du kannst im nächsten Jahr erneut kandidieren.') +
      '</p>' +
      btn('Weiter', 'closeModal()', 'primary'),
  );
}
function activityView() {
  return (
    heading('Aktivitäten & Fähigkeiten', 'Gestalte dein Leben abseits von Schule und Beruf.') +
    '<div class="card"><h2>Talente entwickeln</h2><p class="muted" style="margin:5px 0 16px">Trainiere deine Fähigkeiten. Sie öffnen dir später neue berufliche Chancen.</p><div class="list">' +
    Object.entries(skillNames)
      .map(
        ([k, n]) =>
          '<div class="detail-card"><div class="section-title"><h3>' +
          { singing: '🎤', acting: '🎭', sport: '🏆', social: '🗣️' }[k] +
          ' ' +
          n +
          '</h3><span class="pill green">' +
          s.skills[k] +
          '%</span></div><div class="progress"><i style="width:' +
          s.skills[k] +
          '%"></i></div><div style="margin-top:12px">' +
          btn(
            'Üben (' + (3 - (s.used[k] || 0)) + ' übrig)',
            "practice('" + k + "')",
            'secondary',
            (s.used[k] || 0) >= 3,
          ) +
          '</div></div>',
      )
      .join('') +
    '</div>' +
    (s.job && jobInfo(s).skill
      ? '<div class="divider"></div>' +
        stat('Bekanntheit', s.fame, 'rep') +
        btn('Öffentlich auftreten', 'perform()', 'primary', !!s.used.perform)
      : '') +
    '</div><div class="card"><h2>Freizeit & Alltag</h2><div class="list" style="margin-top:12px">' +
    row(
      '🏃',
      'Sport machen',
      'Gesundheit verbessern und Stress abbauen.',
      "leisure('sport')",
      'Trainieren',
      !!s.used.lsport,
    ) +
    row('📚', 'Buch lesen', 'Bildung verbessern.', "leisure('read')", 'Lesen', !!s.used.lread) +
    row(
      '🌿',
      'Erholung',
      'Zeit nehmen und Zufriedenheit verbessern.',
      "leisure('rest')",
      'Erholen',
      !!s.used.lrest,
    ) +
    row(
      '🩺',
      'Vorsorge',
      'Gesundheit fördern. Kosten ' + fmt(price(s, 100)) + '.',
      "leisure('doctor')",
      'Besuchen',
      !!s.used.ldoctor || s.cash < price(s, 100),
    ) +
    row(
      '✈️',
      'Urlaub buchen',
      'Reise und Erholung. Kosten ' + fmt(price(s, 900)) + '.',
      'vacationModal()',
      'Reisen',
      s.age < 18 || s.cash < price(s, 900) || !!s.used.vacation,
    ) +
    row(
      '🚗',
      'Führerschein',
      'Preis ' + fmt(price(s, 2500)) + ' · ab 18.',
      'getLicense()',
      s.license ? 'Bestanden' : 'Machen',
      s.license || s.age < 18 || s.cash < price(s, 2500),
    ) +
    row(
      '🌍',
      'Auswandern',
      'Ein neues Zuhause in einem anderen Land.',
      'moveModal()',
      'Umziehen',
      s.age < 18,
    ) +
    '</div></div>'
  );
}
function practice(k) {
  if (!skillNames[k] || (s.used[k] || 0) >= 3) return;
  s.used[k] = (s.used[k] || 0) + 1;
  s.skills[k] = clamp(s.skills[k] + 8);
  changeStat('happy', 2);
  if (k === 'sport') changeStat('health', 3);
  addLog(s, 'Du hast ' + skillNames[k] + ' geübt.', 'Aktivität', 'good');
  finish(skillNames[k] + ' +8%');
}
function leisure(k) {
  if (s.used['l' + k]) return;
  if (k === 'doctor' && s.cash < price(s, 100)) return;
  s.used['l' + k] = 1;
  if (k === 'sport') {
    changeStat('health', 6);
    s.skills.sport = clamp(s.skills.sport + 6);
  }
  if (k === 'read') changeStat('edu', 5);
  if (k === 'rest') {
    changeStat('happy', 7);
    changeStat('health', 2);
  }
  if (k === 'doctor') {
    spend(s, price(s, 100), 'Vorsorge');
    changeStat('health', 8);
  }
  addLog(
    s,
    {
      sport: 'Du hast Sport gemacht.',
      read: 'Du hast ein Buch gelesen.',
      rest: 'Du hast dir Zeit zur Erholung genommen.',
      doctor: 'Du warst bei der Vorsorge.',
    }[k],
    'Aktivität',
    'good',
  );
  finish('Aktivität abgeschlossen.');
}
function perform() {
  if (s.used.perform || !s.job || !jobInfo(s).skill) return;
  s.used.perform = 1;
  s.fame = clamp(s.fame + 9);
  changeStat('rep', 5);
  const a = salary(s, 500 + s.fame * 35);
  earn(s, a, 'Öffentlicher Auftritt');
  addLog(s, 'Dein öffentlicher Auftritt war ein Erfolg. Verdienst: ' + fmt(a) + '.', 'Karriere', 'good');
  finish('Bekanntheit +9%');
}
function getLicense() {
  if (s.age < 18 || s.license || s.cash < price(s, 2500)) return;
  spend(s, price(s, 2500), 'Führerschein');
  s.license = true;
  addLog(s, 'Du hast deine Fahrprüfung bestanden!', 'Meilenstein', 'good');
  finish('Führerschein erhalten!');
}
function vacationModal() {
  modal(
    'Urlaubsreise buchen',
    '<div class="field"><label>Reiseziel</label><select id="vacdest">' +
      Object.entries(COUNTRIES)
        .map(([k, c]) => '<option value="' + k + '">' + c.flag + ' ' + c.name + '</option>')
        .join('') +
      '</select></div><p>Kosten: ' +
      fmt(price(s, 900)) +
      '</p>' +
      btn('Reise buchen', 'vacation()', 'primary'),
  );
}
function vacation() {
  if (s.age < 18 || s.cash < price(s, 900) || s.used.vacation) return;
  const c = COUNTRIES[$('#vacdest').value];
  spend(s, price(s, 900), 'Urlaub');
  s.used.vacation = 1;
  changeStat('happy', 12);
  changeStat('health', 4);
  addLog(s, 'Du hast Urlaub in ' + c.name + ' gemacht.', 'Reise', 'good');
  forceClose();
  finish('Schönen Urlaub!');
}
function moveModal() {
  if (s.age < 18) return;
  modal(
    'In ein anderes Land ziehen',
    '<p>Ein Umzug kostet ' +
      fmt(price(s, 5000)) +
      '. Beruf, Studium und politische Ämter enden. Vermögen wird zum vereinfachten Spielwechselkurs umgerechnet.</p><div class="field"><label>Neues Land</label><select id="movecountry" onchange="moveCities()">' +
      Object.entries(COUNTRIES)
        .filter(([k]) => k !== s.country)
        .map(([k, c]) => '<option value="' + k + '">' + c.flag + ' ' + c.name + '</option>')
        .join('') +
      '</select></div><div class="field"><label>Stadt</label><select id="movecity"></select></div>' +
      btn('Auswandern', 'moveCountry()', 'primary', s.cash < price(s, 5000)),
  );
  moveCities();
}
function moveCities() {
  $('#movecity').innerHTML = options(COUNTRIES[$('#movecountry').value].cities, '');
}
function moveCountry() {
  if (s.age < 18 || s.cash < price(s, 5000)) return;
  const old = ctry(s),
    k = $('#movecountry').value,
    c = COUNTRIES[k],
    city = $('#movecity').value;
  if (!c || k === s.country) return;
  spend(s, price(s, 5000), 'Auswanderung');
  const ratio = c.factor / old.factor,
    convert = (v) => Math.round(v * ratio);
  ['cash', 'bank', 'invest', 'loan', 'pension', 'inherited', 'totalEarned'].forEach(
    (x) => (s[x] = convert(s[x])),
  );
  s.assets.forEach((a) => {
    a.value = convert(a.value);
    a.purchase = convert(a.purchase);
    a.maintenance = convert(a.maintenance);
  });
  s.family.forEach((p) => {
    p.wealth = convert(p.wealth);
    p.income = convert(p.income);
    if (p.estate) p.estate = convert(p.estate);
  });
  s.history.forEach((h) => {
    h.wealth = convert(h.wealth);
    h.cash = convert(h.cash);
  });
  s.yearFinance.forEach((f) => (f.value = convert(f.value)));
  s.country = k;
  s.city = city;
  s.job = null;
  s.study = null;
  s.parttime = null;
  s.politics.party = null;
  s.politics.rank = -1;
  s.politics.paid = false;
  s.politics.years = 0;
  s.politics.term = 0;
  s.politics.support = 0;
  s.politics.formerRank = null;
  s.homeAsset = null;
  s.housing = 'Mietwohnung';
  s.rent = price(s, 7200);
  addLog(s, 'Du bist nach ' + city + ', ' + c.name + ' ausgewandert.', 'Reise', 'good');
  forceClose();
  finish('Du bist umgezogen.');
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !dialogLocked) closeModal();
});
