/* A compact, dark-first presentation and expanded leisure options. */
let colorMode = 'dark';
try {
  colorMode = localStorage.getItem('lebenswege-theme') || 'dark';
} catch (e) {}
function setTheme(mode) {
  colorMode = mode === 'light' ? 'light' : 'dark';
  if (document.documentElement) document.documentElement.dataset.theme = colorMode;
  try {
    localStorage.setItem('lebenswege-theme', colorMode);
  } catch (e) {}
}
setTheme(colorMode);
function toggleTheme() {
  setTheme(colorMode === 'dark' ? 'light' : 'dark');
}
const originalSetup = setup;
let specialTalent = 'none',
  setupAttributes = null;
setup = function () {
  originalSetup();
  const panel = document.querySelector('.setup-form .form-grid');
  if (panel?.insertAdjacentHTML)
    panel.insertAdjacentHTML(
      'beforebegin',
      '<div class="setting-row"><div class="field"><label for="specialTalent">Besonderes Talent</label><select id="specialTalent" onchange="specialTalent=this.value"><option value="none">Keines · Zufällig</option>' +
        Object.entries(skillNames)
          .map(([v, n]) => '<option value="' + v + '"' + checked(specialTalent === v) + '>' + n + '</option>')
          .join('') +
        '</select></div>' +
        btn('Attribute einstellen', 'attributesModal()', 'secondary') +
        '</div>',
    );
  const h = document.querySelector('.setup-hero .logo');
  if (h?.insertAdjacentHTML)
    h.insertAdjacentHTML(
      'beforeend',
      '<button class="theme-switch" type="button" onclick="toggleTheme()" aria-label="Hell/Dunkel umschalten">☀</button>',
    );
};
function attributesModal() {
  let attrs = setupAttributes || { health: 85, happy: 80, edu: 65, looks: 70, rep: 10 };
  const labels = {
    health: 'Gesundheit',
    happy: 'Zufriedenheit',
    edu: 'Bildung',
    looks: 'Auftreten',
    rep: 'Ansehen',
  };
  modal(
    'Startattribute einstellen',
    '<p>Lege die Anfangswerte deines Charakters fest.</p>' +
      Object.entries(attrs)
        .map(
          ([key, v]) =>
            '<label class="attribute-slider"><span>' +
            labels[key] +
            '</span><b id="attrValue-' +
            key +
            '">' +
            v +
            '%</b><input type="range" min="0" max="100" step="1" value="' +
            v +
            '" id="attr-' +
            key +
            '" oninput="document.getElementById(\'attrValue-' +
            key +
            "').textContent=this.value+'%'\"></label>",
        )
        .join('') +
      '<div class="button-row">' +
      btn('Übernehmen', 'saveAttributes()', 'primary') +
      btn('Zufällig', 'setupAttributes=null;forceClose()') +
      '</div>',
  );
}
function saveAttributes() {
  setupAttributes = {};
  for (const k of ['health', 'happy', 'edu', 'looks', 'rep'])
    setupAttributes[k] = clamp(Number($('#attr-' + k).value));
  forceClose();
  toast('Startattribute ausgewählt.');
}
const createLife2 = newLife;
newLife = function (cfg) {
  const l = createLife2(cfg);
  if (setupAttributes) {
    Object.assign(l, setupAttributes);
    for (const k of Object.keys(l.school.scores)) l.school.scores[k] = clamp(l.edu + rand(-9, 9));
  }
  if (specialTalent !== 'none' && l.skills[specialTalent] !== undefined) l.skills[specialTalent] = 65;
  l.pets ??= [];
  l.social ??= { active: false, followers: 0, posts: 0 };
  l.items ??= [];
  ensureLife(l);
  return l;
};
const oldEnsure = ensureLife;
ensureLife = function (l) {
  oldEnsure(l);
  if (!l) return;
  l.pets ??= [];
  l.social ??= { active: false, followers: 0, posts: 0 };
  l.items ??= [];
  l.will ??= null;
  if (l.politics.party && l.politics.paid === undefined)
    l.politics.paid = l.politics.rank >= 2 || (!l.job && !l.study && !l.retired);
  if (!l.politics.party) l.politics.paid = false;
};
const originalReset = resetGame;
resetGame = function () {
  specialTalent = 'none';
  setupAttributes = null;
  originalReset();
};
function joinParty(pid) {
  if (s.age < 18 || s.politics.party) return;
  const p = PARTIES.find((x) => x.id === pid);
  if (!p) return;
  modal(
    'Eintritt · ' + p.name,
    '<div class="detail-card"><div class="club-heading"><span class="party-color" style="background:' +
      p.color +
      '">' +
      p.short +
      '</span><div><h3>' +
      p.name +
      '</h3><p class="small">' +
      p.desc +
      '</p></div></div><p>Du startest als hauptamtliche/r Parteimitarbeiter/in.</p><div class="metric-grid">' +
      metric('Brutto / Jahr', fmt(salary(s, POL_PAY[0]))) +
      metric('Netto / Monat', fmt(netIncomeV11(s, salary(s, POL_PAY[0])) / 12)) +
      '</div></div>' +
      (s.job || s.study
        ? '<p>Deine bisherige Haupttätigkeit endet, wenn du den politischen Beruf beginnst.</p>'
        : '') +
      btn('Partei beitreten & Stelle antreten', "enterPaidParty('" + pid + "')", 'primary'),
  );
}
function enterPaidParty(pid) {
  if (s.age < 18 || s.politics.party) return;
  const p = PARTIES.find((x) => x.id === pid);
  if (!p) return;
  s.job = null;
  s.study = null;
  s.parttime = null;
  s.retired = false;
  s.politics.party = pid;
  s.politics.rank = 0;
  s.politics.paid = true;
  s.politics.years = 0;
  s.politics.support = 15;
  addLog(
    s,
    'Du trittst der ' + p.name + ' bei und arbeitest hauptamtlich. Jahresbrutto: ' + fmt(grossPay(s)) + '.',
    'Politik',
    'good',
  );
  forceClose();
  finish('Deine politische Karriere beginnt!');
}
function paidPartyJob() {
  if (!s.politics.party || s.politics.paid) return;
  s.job = null;
  s.study = null;
  s.parttime = null;
  s.retired = false;
  s.politics.paid = true;
  addLog(s, 'Du wechselst in die hauptamtliche Parteiarbeit.', 'Politik', 'good');
  finish('Hauptamtliche Parteistelle angetreten.');
}
const basePoliticsV = politicsView;
politicsView = function () {
  let html = basePoliticsV();
  if (!s.politics.party) return html;
  const p = s.politics,
    r = p.rank,
    net = netIncomeV11(s, grossPay(s));
  const extra =
    '<div class="card politics-pay"><div class="section-title"><h2>Politisches Gehalt</h2><span class="pill green">' +
    (p.paid ? 'Hauptamtlich' : 'Mitglied') +
    '</span></div><div class="metric-grid">' +
    metric('Festes Netto / Monat', p.paid ? fmt(net / 12) : '–') +
    metric('Netto / Jahr', p.paid ? fmt(net) : '–') +
    metric('Brutto / Monat', p.paid ? fmt(grossPay(s) / 12) : '–') +
    metric('Brutto / Jahr', p.paid ? fmt(grossPay(s)) : '–') +
    '</div>' +
    (p.paid
      ? '<p class="small">Die modellierten Bezüge werden jedes Lebensjahr automatisch gutgeschrieben.</p>'
      : btn('Hauptamtlich arbeiten', 'paidPartyJob()', 'primary')) +
    '</div>';
  const start = html.indexOf('<div class="card">');
  return start >= 0 ? html.slice(0, start) + extra + html.slice(start) : html;
};
const oldAdvance2 = yearAdvance;
yearAdvance = function (l, opts = {}) {
  ensureLife(l);
  oldAdvance2(l, opts);
  if (!l.alive) return;
  if (l.pets.length)
    l.pets.forEach((p) => {
      if (p.alive) {
        p.age++;
        p.health = clamp(p.health + rand(-5, 2));
        p.happy = clamp(p.happy + rand(-5, 0));
        const fee = price(l, p.cost);
        if (l.age >= 18) {
          spend(l, fee, 'Haustierpflege: ' + p.name);
          settleShortfallV11(l);
        }
        if (p.age >= p.maxAge) {
          p.alive = false;
          addLog(l, p.name + ' ist im Alter von ' + p.age + ' Jahren gestorben.', 'Haustier', 'bad');
          l.happy = clamp(l.happy - 7);
        }
      }
    });
  if (l.social.active) {
    l.social.followers = Math.max(0, l.social.followers + Math.round(l.social.followers * 0.035));
    if (l.social.followers >= 5000 && l.age >= 18) {
      let a = salary(l, Math.min(80000, l.social.followers * 0.25));
      earn(l, a, 'Social-Media-Einnahmen');
    }
  }
};
const PET_TYPES = [
  ['🐇', 'Kaninchen', 160, 600, 10],
  ['🐈', 'Katze', 250, 850, 17],
  ['🐕', 'Hund', 380, 1200, 14],
  ['🐦', 'Wellensittich', 80, 240, 9],
  ['🐠', 'Fische', 90, 250, 6],
];
function petPage() {
  return (
    '<div class="card"><div class="section-title"><h2>Haustiere</h2><span class="pill">' +
    s.pets.filter((p) => p.alive).length +
    ' Tiere</span></div><p class="muted" style="margin-bottom:15px">Adoptiere ein Haustier und kümmere dich darum. Tiere werden mit dir älter.</p>' +
    (s.pets.length
      ? '<div class="list">' +
        s.pets
          .map(
            (p) =>
              '<div class="club-card"><div class="club-heading"><span class="item-icon">' +
              p.icon +
              '</span><div><h3>' +
              esc(p.name) +
              '</h3><p class="small">' +
              p.type +
              ' · ' +
              p.age +
              ' Jahre · ' +
              (p.alive ? 'Lebt' : 'Verstorben') +
              '</p></div></div>' +
              meter('Gesundheit', p.health) +
              meter('Zufriedenheit', p.happy) +
              (p.alive
                ? '<div class="button-row">' +
                  btn('Pflegen', "carePet('" + p.id + "',false)", 'primary', !!s.used['care' + p.id]) +
                  btn('Spielen', "carePet('" + p.id + "',true)", 'secondary', !!s.used['play' + p.id]) +
                  '</div>'
                : '') +
              '</div>',
          )
          .join('') +
        '</div>'
      : '<div class="empty">Du hast noch keine Haustiere.</div>') +
    '<div class="button-row" style="margin-top:15px">' +
    btn(
      'Haustier adoptieren',
      'petModal()',
      'primary',
      s.age < 6 || s.pets.filter((x) => x.alive).length >= 5,
    ) +
    '</div></div>'
  );
}
function petModal() {
  modal(
    'Tierheim & Tiervermittlung',
    '<p>Wähle ein Haustier aus.</p><div class="list">' +
      PET_TYPES.map(([icon, name, fee, cost], i) =>
        row(
          icon,
          name,
          'Adoptionsgebühr ' + fmt(price(s, fee)) + ' · Pflege ' + fmt(price(s, cost)) + '/Jahr',
          'adoptPetModal(' + i + ')',
          'Ansehen',
          s.age >= 18 && s.cash < price(s, fee),
        ),
      ).join('') +
      '</div><p class="small">Unter 18 übernehmen deine Eltern die modellierten Kosten.</p>',
  );
}
function adoptPetModal(i) {
  const a = PET_TYPES[i];
  if (!a) return;
  modal(
    'Adoption · ' + a[1],
    '<div class="field"><label>Name</label><input id="petname" maxlength="35" placeholder="Name des Tieres"></div><p>Du übernimmst die Verantwortung für dein Haustier.</p>' +
      btn('Adoptieren', 'adoptPet(' + i + ')', 'primary'),
  );
}
function adoptPet(i) {
  const a = PET_TYPES[i];
  if (!a || s.age < 6 || s.pets.filter((p) => p.alive).length >= 5) return;
  const fee = price(s, a[2]);
  if (s.age >= 18 && s.cash < fee) return;
  const n = $('#petname').value.trim().slice(0, 35) || pick(['Milo', 'Nala', 'Flocke', 'Luna', 'Klopfer']);
  if (s.age >= 18) spend(s, fee, 'Haustieradoption');
  s.pets.push({
    id: id(),
    name: n,
    type: a[1],
    icon: a[0],
    age: 0,
    health: 93,
    happy: 87,
    alive: true,
    cost: a[3],
    maxAge: a[4] + rand(-2, 2),
  });
  changeStat('happy', 8);
  addLog(s, 'Du hast ein Haustier adoptiert: ' + n + ' (' + a[1] + ').', 'Haustier', 'good');
  forceClose();
  finish('Willkommen, ' + n + '!');
}
function carePet(pid, play) {
  const key = (play ? 'play' : 'care') + pid,
    p = s.pets.find((x) => x.id === pid && x.alive);
  if (!p || s.used[key]) return;
  s.used[key] = 1;
  p.happy = clamp(p.happy + (play ? 15 : 7));
  p.health = clamp(p.health + (play ? 2 : 10));
  changeStat('happy', 5);
  addLog(s, 'Du hast dich um ' + p.name + ' gekümmert.', 'Haustier', 'good');
  finish('Dein Haustier freut sich.');
}
function socialPage() {
  const x = s.social;
  return (
    '<div class="card"><h2>Soziale Medien</h2><p class="muted" style="margin:8px 0 15px">Baue eine fiktive Online-Präsenz auf, teile Inhalte und sammle Follower.</p>' +
    (x.active
      ? '<div class="metric-grid">' +
        metric('Follower', x.followers.toLocaleString('de-DE')) +
        metric('Beiträge', x.posts) +
        '</div>' +
        meter('Reichweite', Math.min(100, Math.round(x.followers / 100))) +
        row(
          '📱',
          'Beitrag veröffentlichen',
          'Wähle einen Inhalt, den du teilen möchtest.',
          'socialPostModal()',
          'Posten',
          (s.used.post || 0) >= 3,
        ) +
        row(
          '👥',
          'Mit Followern interagieren',
          'Stärke die Community.',
          'socialEngage()',
          'Antworten',
          !!s.used.engage,
        )
      : btn('Profil erstellen', 'socialCreate()', 'primary', s.age < 13)) +
    '</div>'
  );
}
function socialCreate() {
  if (s.age < 13 || s.social.active) return;
  s.social.active = true;
  s.social.followers = 12;
  addLog(s, 'Du hast ein virtuelles Social-Media-Profil erstellt.', 'Aktivität', 'good');
  finish('Profil erstellt.');
}
function socialPostModal() {
  if (!s.social.active) return;
  modal(
    'Neuer Beitrag',
    '<p>Welche Art von Inhalt möchtest du veröffentlichen?</p>' +
      [
        'Ein selbst gemachtes Foto / kreativer Beitrag',
        'Ein Musik-, Sport- oder Schauspielvideo',
        'Eine kurze informative Geschichte',
      ]
        .map((a, i) => '<button class="option" onclick="socialPost(' + i + ')">' + a + '</button>')
        .join(''),
  );
}
function socialPost(i) {
  if (!s.social.active || (s.used.post || 0) >= 3) return;
  s.used.post = (s.used.post || 0) + 1;
  let gain = Math.round(
    20 +
      s.edu * 0.4 +
      s.rep * 0.85 +
      (i === 1 ? Math.max(s.skills.singing, s.skills.sport, s.skills.acting) * 1.3 : 0) +
      s.social.followers * 0.08,
  );
  s.social.followers += gain;
  s.social.posts++;
  s.fame = clamp(s.fame + 2);
  addLog(s, 'Du hast einen Beitrag veröffentlicht und ' + gain + ' Follower gewonnen.', 'Aktivität', 'good');
  forceClose();
  finish('+' + gain + ' Follower');
}
function socialEngage() {
  if (!s.social.active || s.used.engage) return;
  s.used.engage = 1;
  s.social.followers += Math.max(3, Math.round(s.social.followers * 0.06));
  changeStat('rep', 3);
  addLog(s, 'Du hast mit deiner Online-Community gesprochen.', 'Aktivität', 'good');
  finish();
}
const OUTINGS = [
  ['🎬', 'Kino', 13, 'Einen Film ansehen', 7],
  ['🦓', 'Zoo besuchen', 22, 'Tiere beobachten', 7],
  ['🌲', 'Wanderung', 0, 'Zeit in der Natur', 6],
  ['🎼', 'Konzert besuchen', 65, 'Musik live erleben', 10],
  ['🏛️', 'Museum besuchen', 14, 'Kultur und Geschichte', 6],
  ['💆', 'Salon & Wellness', 45, 'Entspannung und Pflege', 8],
  ['🎡', 'Freizeitpark', 45, 'Spaß mit Freunden oder Familie', 9],
];
function outingPage() {
  return (
    '<div class="card"><h2>Ausflüge & Entspannung</h2><div class="list" style="margin-top:15px">' +
    OUTINGS.map(([icon, name, cost, desc], i) =>
      row(
        icon,
        name,
        desc + ' · ' + fmt(s.age < 18 ? 0 : price(s, cost)),
        'outingModal(' + i + ')',
        'Öffnen',
        s.age < 4 || !!s.used['outing' + i] || (s.age >= 18 && s.cash < price(s, cost)),
      ),
    ).join('') +
    '</div></div>'
  );
}
function outingModal(i) {
  const a = OUTINGS[i];
  if (!a || s.used['outing' + i]) return;
  modal(
    a[1],
    '<p>Wie möchtest du deinen Ausflug verbringen?</p>' +
      ['Mit der Familie', 'Mit Freundinnen und Freunden', 'Zeit für mich allein']
        .map((n, j) => '<button class="option" onclick=" outing(' + i + ',' + j + ')">' + n + '</button>')
        .join(''),
  );
}
function outing(i, j) {
  const a = OUTINGS[i];
  if (!a || s.used['outing' + i]) return;
  const cost = s.age < 18 ? 0 : price(s, a[2]);
  if (s.cash < cost) return;
  s.used['outing' + i] = 1;
  spend(s, cost, a[1]);
  changeStat('happy', a[4]);
  if (i === 2) changeStat('health', 5);
  if (i === 4) changeStat('edu', 4);
  if (j === 0)
    s.family
      .filter((p) => p.alive && ['mother', 'father', 'partner', 'child', 'sibling'].includes(p.role))
      .forEach((p) => (p.relation = clamp(p.relation + 4)));
  addLog(
    s,
    'Du hast ' + a[1] + ' ' + ['mit deiner Familie', 'mit Freunden', 'allein'][j] + ' unternommen.',
    'Aktivität',
    'good',
  );
  forceClose();
  finish('Zufriedenheit +' + a[4] + '%');
}
const GOODS = [
  ['👕', 'Neue Kleidung', 120],
  ['📱', 'Smartphone', 650],
  ['🎸', 'Musikinstrument', 480],
  ['💻', 'Laptop', 1100],
  ['⌚', 'Luxusuhr', 6500],
  ['🖼️', 'Kunstsammlung', 12500],
];
function shoppingPage() {
  return (
    '<div class="card"><h2>Einkaufen</h2><div class="list" style="margin-top:15px">' +
    GOODS.map(([ico, n, val], i) =>
      row(ico, n, fmt(price(s, val)), 'buyGoods(' + i + ')', 'Kaufen', s.age < 10 || s.cash < price(s, val)),
    ).join('') +
    '</div></div><div class="card"><h2>Deine Gegenstände</h2>' +
    (s.items.length
      ? '<div class="list" style="margin-top:15px">' +
        s.items.map((a) => row(a.icon, esc(a.name), fmt(a.price) + ' · ' + a.year)).join('') +
        '</div>'
      : '<div class="empty">Noch keine Gegenstände.</div>') +
    '</div>'
  );
}
function buyGoods(i) {
  const a = GOODS[i];
  if (!a || s.age < 10 || s.cash < price(s, a[2])) return;
  modal(
    'Kaufen · ' + a[1],
    '<p>Preis: ' +
      fmt(price(s, a[2])) +
      '</p>' +
      btn('Kauf bestätigen', 'confirmGoods(' + i + ')', 'primary'),
  );
}
function confirmGoods(i) {
  const a = GOODS[i],
    fee = price(s, a[2]);
  if (s.cash < fee) return;
  spend(s, fee, a[1]);
  s.items.push({ id: id(), icon: a[0], name: a[1], price: fee, year: birthYear(s) });
  changeStat('happy', 4);
  addLog(s, 'Du hast ' + a[1] + ' gekauft.', 'Besitz', 'good');
  forceClose();
  finish('Gekauft.');
}
function childInheritance(l, pid) {
  const children = l.family.filter((p) => p.alive && p.role === 'child'),
    estate = Math.max(0, netWorth(l)),
    chosen = l.family.find((p) => p.id === l.will && p.alive);
  if (!children.length) return 0;
  if (!chosen) return Math.round(estate / children.length);
  if (chosen.role === 'child' && children.length === 1) return estate;
  if (chosen.id === pid) return Math.round(estate * 0.7);
  return Math.round((estate * 0.3) / Math.max(1, children.length - (chosen.role === 'child' ? 1 : 0)));
}
function willModal() {
  if (s.age < 18) return;
  const heirs = s.family.filter(
    (p) => p.alive && ['child', 'partner', 'sibling', 'mother', 'father'].includes(p.role),
  );
  modal(
    'Testament verwalten',
    '<p>Wähle im Spiel einen bevorzugten Erben (70 %). Der übrige Nachlass geht zu gleichen Teilen an die Kinder. Dies ist eine vereinfachte Spielregel.</p><div class="field"><label>Erbe</label><select id="heir"><option value="">Gesetzliche Spielverteilung</option>' +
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
      btn('Testament speichern', 'saveWill()', 'primary'),
  );
}
function saveWill() {
  s.will = $('#heir').value || null;
  addLog(s, 'Du hast dein Testament aktualisiert.', 'Finanzen', 'good');
  forceClose();
  finish('Testament gespeichert.');
}
const baseAct2 = activityView;
activityView = function () {
  ensureLife(s);
  let t = tab || 'menu';
  if (t === 'skills')
    return (
      heading('Aktivitäten', 'Talente und Freizeit.') +
      activityNav() +
      baseAct2().slice(baseAct2().indexOf('<div class="card">'))
    );
  if (t === 'pets') return heading('Haustiere', 'Deine tierischen Begleiter.') + activityNav() + petPage();
  if (t === 'social')
    return heading('Soziale Medien', 'Deine virtuelle Online-Präsenz.') + activityNav() + socialPage();
  if (t === 'outings') return heading('Freizeit', 'Entdecke neue Erlebnisse.') + activityNav() + outingPage();
  if (t === 'shopping')
    return heading('Einkaufen', 'Deine Wünsche und Gegenstände.') + activityNav() + shoppingPage();
  const menu = [
    ['🎨', 'Aussehen & Identität', 'Dein Avatar und deine Merkmale', 'appearanceModal()'],
    ['🌿', 'Talente & Wohlbefinden', 'Üben, Fitness und Gesundheit', "go('activity','skills')"],
    ['🎬', 'Ausflüge & Kultur', 'Kino, Zoo, Konzerte und Museum', "go('activity','outings')"],
    ['🐾', 'Haustiere', 'Adoptieren und versorgen', "go('activity','pets')"],
    ['📱', 'Soziale Medien', 'Beiträge und Bekanntheit', "go('activity','social')"],
    ['🛍️', 'Einkaufen', 'Kleidung, Technik und Luxus', "go('activity','shopping')"],
    ['💬', 'Beziehungen', 'Liebe, Familie und Freunde', "go('family')"],
    ['🚗', 'Lizenzen', 'Führerschein und Mobilität', "go('activity','skills')"],
    ['🌍', 'Reisen & Auswandern', 'Besuche oder wechsle Länder', "go('activity','skills')"],
    ['📄', 'Testament', 'Verwalte deinen späteren Nachlass', 'willModal()', s.age < 18],
  ];
  if (hasSchool())
    menu.unshift(['🏫', 'Schul-AGs', 'Schulchor, Theater-AG, Sport und mehr', "go('school','clubs')"]);
  return (
    heading('Aktivitäten', 'Was möchtest du heute machen?') +
    '<div class="activity-menu">' +
    menu
      .map(
        ([icon, title, desc, action, lock]) =>
          '<button class="activity-entry" onclick="' +
          action +
          '"' +
          disabled(!!lock) +
          '><span class="activity-icon">' +
          icon +
          '</span><span class="activity-text"><b>' +
          title +
          '</b><small>' +
          desc +
          '</small></span><span class="activity-open">' +
          (lock ? '🔒' : 'Öffnen') +
          '</span></button>',
      )
      .join('') +
    '</div>'
  );
};
function activityNav() {
  return (
    '<div class="button-row" style="margin-bottom:15px">' +
    btn('‹ Alle Aktivitäten', "go('activity','menu')", 'secondary') +
    '</div>'
  );
}
const oldRender3 = render;
render = function () {
  oldRender3();
  if (!s) return;
  const head = document.querySelector('.topbar .right');
  if (head?.insertAdjacentHTML)
    head.insertAdjacentHTML(
      'beforeend',
      '<button class="ghost theme-switch" onclick="toggleTheme()" aria-label="Hell/Dunkel umschalten">☀</button>',
    );
  const profile = document.querySelector('.profile');
  if (profile?.insertAdjacentHTML)
    profile.insertAdjacentHTML(
      'afterend',
      '<div class="mobile-stats">' +
        [
          ['❤️', 'Gesundheit', s.health],
          ['☺', 'Glück', s.happy],
          ['📖', 'Bildung', s.edu],
          ['✨', 'Aussehen', s.looks],
        ]
          .map(
            ([ico, lab, v]) =>
              '<div class="mobile-stat"><span>' +
              ico +
              ' ' +
              lab +
              '</span><strong>' +
              v +
              '%</strong><div class="progress color-meter ' +
              gradeColor(v) +
              '"><i style="width:' +
              v +
              '%"></i></div></div>',
          )
          .join('') +
        '</div>',
    );
};
