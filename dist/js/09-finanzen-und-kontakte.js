/* Extended finance and individual relationship pages. */
function recurringOutflow(l) {
  const children = l.family.filter((p) => p.role === 'child' && p.alive && p.age < 18).length;
  const living =
    l.age >= 18
      ? Math.round(
          (price(l, l.housing === 'Elternhaus' ? 3600 : 9600) +
            l.rent +
            price(l, children * 3000) +
            partnerHouseholdV11(l)) *
            (l.lifeStyle === 'sparsam' ? 0.76 : l.lifeStyle === 'luxus' ? 1.5 : 1),
        )
      : 0;
  return (
    living +
    l.assets.reduce((n, a) => n + (a.maintenance || 0), 0) +
    (l.age >= 18 ? (l.pets || []).filter((p) => p.alive).reduce((n, p) => n + price(l, p.cost), 0) : 0) +
    (l.loan > 0
      ? Math.min(l.loan, Math.round(l.loan * 0.08) + price(l, 900)) + Math.round(l.loan * loanRateV11(l))
      : 0) +
    (l.study ? studyAnnualCost(l, l.study.kind) : 0) +
    (l.insurance ? price(l, 950) : 0)
  );
}
function financeSnapshot(l) {
  const gross = grossPay(l),
    tax = gross > 0 ? modeledTax(l) : 0,
    assets = l.assets.reduce((n, a) => n + a.value, 0),
    ledger = (l.yearFinance || []).filter((e) => e.label !== 'Kapitalanlage (Wertänderung)');
  return {
    cash: l.cash,
    bank: l.bank,
    invest: l.invest,
    gross,
    net: Math.round(gross * (1 - tax)),
    tax,
    assets,
    total: l.cash + l.bank + l.invest + assets,
    debts: l.loan,
    netWorth: netWorth(l),
    monthly: Math.round(recurringOutflow(l) / 12),
    inflow: ledger.filter((e) => e.value > 0).reduce((n, e) => n + e.value, 0),
    outflow: -ledger.filter((e) => e.value < 0).reduce((n, e) => n + e.value, 0),
  };
}
function financialReport() {
  if (!s) return;
  const f = financeSnapshot(s),
    rows = [
      ['Girokonto', fmt(f.cash)],
      ['Sparkonto', fmt(f.bank)],
      ['Investitionsportfolio', fmt(f.invest)],
      ['Immobilien & Fahrzeuge', fmt(f.assets)],
      ['Jahresbrutto', fmt(f.gross)],
      ...(f.totalGross27 !== undefined
        ? [
            ['Dein Jahresbrutto gesamt (mit Herrschaft)', fmt(f.ownGross27)],
            ['Jahres-Gesamtbrutto Haushalt', fmt(f.totalGross27)],
          ]
        : []),
      ['Geschätztes Jahresnetto', fmt(f.net)],
      ['Geschätztes Monatsnetto', fmt(f.net / 12)],
      ['Abgabensatz im Spiel', Math.round(f.tax * 1000) / 10 + ' %'],
      ['Einnahmen im aktuellen Lebensjahr', fmt(f.inflow)],
      ['Ausgaben im aktuellen Lebensjahr', fmt(f.outflow)],
      ['Monatliche laufende Ausgaben (Planwert)', fmt(f.monthly)],
      ...(s.company
        ? [['Unternehmensanteile (Spielwert)', fmt((companyValue(s) * s.company.share) / 10000)]]
        : []),
      ['Gesamtvermögen', fmt(f.total)],
      ['Verbindlichkeiten', fmt(f.debts)],
    ];
  modal(
    'Dein Finanzbericht',
    '<div class="finance-report-hero"><div class="finance-person">' +
      portrait(s.appearance || {}, s.age, s.royal?.rank) +
      '<div><b>' +
      esc(s.name) +
      '</b><small>' +
      s.age +
      ' Jahre · ' +
      esc(ctry(s).name) +
      '</small></div></div><div class="finance-report-net"><small>Nettovermögen</small><strong>' +
      fmt(f.netWorth) +
      '</strong></div></div><dl class="finance-report-rows">' +
      rows.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') +
      '</dl><div class="finance-report-summary"><span>Nettovermögen</span><strong>' +
      fmt(f.netWorth) +
      '</strong></div><p class="small">Vereinfachte Spielwerte. Laufende Ausgaben berücksichtigen Wohnen, Unterhalt, Bildung und Kredite; einzelne Einkäufe stehen im Jahresprotokoll.</p><div class="button-row">' +
      btn('Bank & Anlagen', "forceClose();go('money','bank')", 'secondary') +
      btn('Schließen', 'closeModal()', 'primary') +
      '</div>',
  );
}
const oldMoneyProfile = moneyView;
moneyView = function () {
  let html = oldMoneyProfile();
  if (tab && tab !== 'overview') return html;
  const f = financeSnapshot(s),
    card =
      '<div class="card finance-entry"><div class="finance-entry-top"><div><span class="eyebrow">Deine Bilanz</span><h2>' +
      fmt(f.netWorth) +
      '</h2><p class="muted">Nettovermögen</p></div><span class="finance-entry-icon">💰</span></div><div class="metric-grid">' +
      metric('Bankguthaben', fmt(f.cash + f.bank)) +
      metric('Monatsnetto (Spiel)', fmt(f.net / 12)) +
      metric('Laufende Kosten / Monat', fmt(f.monthly)) +
      metric('Schulden', fmt(f.debts)) +
      '</div>' +
      btn('Finanzbericht öffnen', 'financialReport()', 'primary') +
      '</div>';
  const start = html.indexOf('<div class="card');
  return start >= 0 ? html.slice(0, start) + card + html.slice(start) : html + card;
};
let selectedContact = null,
  contactReturn = 'family';
function contactById(pid) {
  return s?.family.find((p) => p.id === pid) || null;
}
function activeContact(pid) {
  const p = contactById(pid);
  return p?.alive && s.alive ? p : null;
}
function contactKey(pid, k) {
  return 'contact:' + pid + ':' + k;
}
function usedContact(pid, k, max = 1) {
  return (s.used[contactKey(pid, k)] || 0) >= max;
}
function markContact(pid, k) {
  const key = contactKey(pid, k);
  s.used[key] = (s.used[key] || 0) + 1;
}
function contactMoneyLimit(p) {
  return Math.floor(price(s, s.age < 18 || p.age < 18 ? 50 : 5000));
}
const oldPersonProfile = personModal;
personModal = function (pid) {
  const p = contactById(pid);
  if (!p) return;
  if (!p.alive) {
    oldPersonProfile(pid);
    return;
  }
  if (view === 'family' && tab !== 'profile') contactReturn = tab || 'family';
  selectedContact = pid;
  forceClose();
  go('family', 'profile');
};
function returnContact(pid, msg) {
  forceClose();
  finish(msg);
  personModal(pid);
}
function profileAction(icon, title, desc, action, locked = false) {
  return careerMenuBtn(icon, title, desc, action, locked || !s.alive);
}
function contactPage() {
  const p = contactById(selectedContact);
  if (!p || !p.alive) {
    selectedContact = null;
    tab = contactReturn;
    return previousFamilyProfiles();
  }
  const pid = p.id,
    q = "'" + pid + "'",
    isPartner = p.id === s.partner && p.role === 'partner',
    adultCouple = isPartner && adultsTogether(),
    career = p.age < 6 ? 'Kind' : p.age < 18 ? 'Schüler/in' : p.age >= 67 ? 'Ruhestand' : p.job;
  const a = (icon, title, desc, fn, lock = false) => profileAction(icon, title, desc, fn, lock);
  const rows = [
    a(
      '💬',
      'Gespräch',
      'Über Gefühle, Pläne und Alltag sprechen',
      'familyConversation(' + q + ')',
      !!s.used['familytalk' + pid],
    ),
    a(
      '🌟',
      'Kompliment',
      'Eine persönliche Anerkennung aussprechen',
      'contactChoice(' + q + ",'compliment')",
      s.age < 4 || usedContact(pid, 'compliment', 2),
    ),
    a(
      '🕰️',
      'Zeit verbringen',
      'Wähle eine gemeinsame Unternehmung',
      'contactChoice(' + q + ",'time')",
      usedContact(pid, 'time', 2),
    ),
    a(
      '🎁',
      'Geschenk',
      'Eine Karte, Blumen oder etwas anderes schenken',
      'contactGift(' + q + ')',
      s.age < 6 || usedContact(pid, 'gift'),
    ),
    a(
      '🍿',
      'Kino',
      'Filmauswahl und Ticketkosten',
      'contactCinema(' + q + ')',
      s.age < 6 || p.age < 6 || usedContact(pid, 'cinema'),
    ),
    a(
      '💶',
      'Geld schenken',
      'Überweise einen selbst gewählten Betrag',
      'contactMoney(' + q + ',false)',
      s.age < 6 || s.cash < 1 || usedContact(pid, 'give'),
    ),
    a(
      '🤝',
      'Um Geld bitten',
      'Die Person entscheidet anhand der Beziehung und ihrer Mittel',
      'contactMoney(' + q + ',true)',
      s.age < 10 || p.age < 14 || usedContact(pid, 'ask'),
    ),
    a(
      '🛍️',
      'Etwas verkaufen',
      'Biete einen Gegenstand aus deinen Einkäufen an',
      'contactSale(' + q + ')',
      s.age < 10 || p.age < 14 || !(s.items || []).length || usedContact(pid, 'sale'),
    ),
    a(
      '🗣️',
      'Meinungsverschiedenheit',
      'Wie möchtest du mit einem Konflikt umgehen?',
      'contactChoice(' + q + ",'conflict')",
      s.age < 6 || usedContact(pid, 'conflict'),
    ),
  ];
  if (isPartner) {
    rows.push(
      a(
        '💞',
        'Gemeinsame Grenzen',
        'Was ist euch in einer respektvollen Beziehung wichtig?',
        'contactChoice(' + q + ",'boundaries')",
        usedContact(pid, 'boundaries'),
      ),
    );
    if (!s.married && !s.engaged)
      rows.push(
        a(
          '💍',
          'Heiratsantrag',
          adultCouple ? 'Ring auswählen und euch verloben' : 'Ab 18 für beide Figuren',
          'engagementModal()',
          !adultCouple,
        ),
      );
    if (s.engaged)
      rows.push(
        a('💒', 'Hochzeit planen', 'Wählt eure Feier und das Budget', 'weddingModal()', !adultCouple),
      );
    if (s.married) rows.push(a('💒', 'Ehe ansehen', 'Hochzeit und gemeinsames Leben', 'marriageInfo()'));
    rows.push(
      a(
        '🍼',
        'Familienplanung',
        adultCouple ? 'Gemeinsam über Kinder entscheiden' : 'Ab 18 für beide Figuren',
        'familyPlanningModal()',
        !adultCouple,
      ),
      a(
        '🛋️',
        'Beziehungsberatung',
        'Gemeinsam über Probleme sprechen · ' + fmt(price(s, 120)),
        'contactCounsel(' + q + ')',
        !adultCouple || usedContact(pid, 'counsel') || s.cash < price(s, 120),
      ),
      a('💔', s.married ? 'Scheidung' : 'Beziehung beenden', 'Trennung bestätigen', 'breakUpModal()'),
    );
  }
  if (p.role === 'friend' && !p.side)
    rows.push(
      a(
        '⭐',
        s.bestFriend === pid ? 'Beste Freundschaft' : 'Beste Freunde werden',
        'Vertieft eure Freundschaft',
        'askBestFriend(' + q + ')',
        s.bestFriend === pid || p.relation < 72 || !!s.used['best' + pid],
      ),
    );
  const duration =
    isPartner && s.relationshipSince != null
      ? ' · ' + Math.max(0, s.age - s.relationshipSince) + ' Jahre zusammen'
      : '';
  return (
    '<div class="contact-header"><button class="secondary" onclick="go(\'family\',contactReturn)">‹ Beziehungen</button><span class="pill">' +
    esc(role(p)) +
    '</span></div><section class="card contact-profile"><div class="contact-person-head"><span class="contact-portrait">' +
    portraitFor(p) +
    '</span><div><h1>' +
    esc(p.name) +
    '</h1><p class="muted">' +
    p.age +
    ' Jahre · ' +
    esc(role(p)) +
    duration +
    '</p><p>' +
    esc(career) +
    '</p></div></div>' +
    meter('Beziehung', p.relation) +
    '<div class="metric-grid">' +
    metric('Gesundheit', p.health + '%') +
    metric('Vermögen', fmt(p.wealth)) +
    (p.age >= 18 && p.age < 67 ? metric('Jahresbrutto', fmt(p.income)) : metric('Alter', p.age + ' Jahre')) +
    '</div>' +
    btn('Profil bearbeiten', 'editFamilyPerson(' + q + ')', 'secondary') +
    '</section><div class="card"><h2>Aktivitäten mit ' +
    esc(p.name.split(' ')[0]) +
    '</h2><div class="activity-menu contact-menu">' +
    rows.join('') +
    '</div></div>'
  );
}
const previousFamilyProfiles = familyView;
familyView = function () {
  if (tab === 'profile') return contactPage();
  let html = previousFamilyProfiles();
  const p = currentPartner();
  if (p && tab !== 'tree' && tab !== 'friends') {
    const i = html.indexOf('<div class="card relationship-feature">');
    if (i >= 0)
      html =
        html.slice(0, i) +
        '<div class="card contact-profile-link">' +
        profileAction(
          '💞',
          'Profil von ' + esc(p.name),
          'Alle Aktivitäten, Geschenke und Gespräche',
          "personModal('" + p.id + "')",
        ) +
        '</div>' +
        html.slice(i);
  }
  return html;
};
const CONTACT_CHOICES = {
  compliment: {
    title: 'Ein Kompliment machen',
    intro: 'Was möchtest du sagen?',
    options: [
      ['Ich finde toll, wie aufmerksam du bist.', 9, 4],
      ['Ich schätze, dass du immer für mich da bist.', 12, 5],
      ['Dein Stil gefällt mir.', 6, 3],
    ],
  },
  time: {
    title: 'Gemeinsam Zeit verbringen',
    intro: 'Was unternehmt ihr?',
    options: [
      ['Spazieren gehen und reden', 10, 5],
      ['Musik hören oder ein gemeinsames Hobby', 11, 5],
      ['Einen Spieleabend machen', 8, 4],
    ],
  },
  conflict: {
    title: 'Eine Meinungsverschiedenheit',
    intro: 'Ihr seid unterschiedlicher Meinung. Wie gehst du damit um?',
    options: [
      ['Ich höre zu und suche einen Kompromiss.', 12, 4],
      ['Ich schlage vor, später in Ruhe zu reden.', 6, 1],
      ['Ich bestehe auf meinem Standpunkt.', -12, -5],
    ],
  },
  boundaries: {
    title: 'Über Wünsche und Grenzen sprechen',
    intro: 'Ihr sprecht darüber, was euch in eurer Beziehung wichtig ist.',
    options: [
      ['Ich frage nach deinen Wünschen und respektiere ein Nein.', 12, 6],
      ['Wir achten darauf, dass wir beide Zeit für Freunde und Hobbys haben.', 11, 5],
      ['Ich möchte in Ruhe überlegen und später darüber reden.', 4, 1],
    ],
  },
};
function contactChoice(pid, k) {
  const p = activeContact(pid),
    c = CONTACT_CHOICES[k];
  if (
    !p ||
    !c ||
    usedContact(pid, k, ['time', 'compliment'].includes(k) ? 2 : 1) ||
    (k === 'boundaries' && p.id !== s.partner)
  )
    return;
  modal(
    c.title,
    '<p>' +
      esc(c.intro) +
      '</p>' +
      c.options
        .map(
          ([label], i) =>
            '<button class="option" onclick="resolveContactChoice(\'' +
            pid +
            "','" +
            k +
            "'," +
            i +
            ')">' +
            esc(label) +
            '</button>',
        )
        .join(''),
  );
}
function resolveContactChoice(pid, k, i) {
  const p = activeContact(pid),
    c = CONTACT_CHOICES[k],
    o = c?.options[i];
  if (
    !p ||
    !o ||
    usedContact(pid, k, ['time', 'compliment'].includes(k) ? 2 : 1) ||
    (k === 'boundaries' && p.id !== s.partner)
  )
    return;
  markContact(pid, k);
  p.relation = clamp(p.relation + o[1]);
  s.happy = clamp(s.happy + o[2]);
  addLog(
    s,
    'Mit ' + p.name + ': ' + c.title + '. Deine Entscheidung: ' + o[0],
    'Beziehungen',
    o[1] > 0 ? 'good' : 'bad',
  );
  returnContact(pid, o[1] > 0 ? 'Beziehung +' + o[1] + ' %' : 'Beziehung ' + o[1] + ' %');
}
const CONTACT_GIFTS = [
  ['💌', 'Eine selbstgeschriebene Karte', 0, 8],
  ['🍫', 'Schokolade', 5, 9],
  ['💐', 'Blumenstrauß', 25, 12],
  ['📖', 'Ein Buch', 18, 12],
  ['🎧', 'Kopfhörer', 60, 15],
  ['💎', 'Schmuckstück', 180, 18],
];
function contactGift(pid) {
  const p = activeContact(pid);
  if (!p || s.age < 6 || usedContact(pid, 'gift')) return;
  modal(
    'Geschenk für ' + p.name,
    '<div class="list">' +
      CONTACT_GIFTS.map((g, i) =>
        row(
          g[0],
          g[1],
          fmt(price(s, g[2])),
          "resolveContactGift('" + pid + "'," + i + ')',
          'Schenken',
          s.cash < price(s, g[2]) || (s.age < 18 && g[2] > 50),
        ),
      ).join('') +
      '</div><p class="small">Kontostand: ' +
      fmt(s.cash) +
      '</p>',
  );
}
function resolveContactGift(pid, i) {
  const p = activeContact(pid),
    g = CONTACT_GIFTS[i];
  if (
    !p ||
    !g ||
    s.age < 6 ||
    usedContact(pid, 'gift') ||
    s.cash < price(s, g[2]) ||
    (s.age < 18 && g[2] > 50)
  )
    return;
  markContact(pid, 'gift');
  const fee = price(s, g[2]);
  if (fee) spend(s, fee, 'Geschenk für ' + p.name);
  p.relation = clamp(p.relation + g[3]);
  s.happy = clamp(s.happy + 3);
  addLog(
    s,
    'Du hast ' + p.name + ' ' + g[1] + ' geschenkt.' + (fee ? ' Kosten: ' + fmt(fee) + '.' : ''),
    'Beziehungen',
    'good',
  );
  returnContact(pid, 'Geschenk angekommen!');
}
const CONTACT_FILMS = [
  ['🎬', 'Abenteuerfilm', 20, 10],
  ['🤣', 'Komödie', 18, 12],
  ['🎥', 'Naturdokumentation', 15, 9],
  ['🎵', 'Musikfilm', 22, 13],
];
function contactCinema(pid) {
  const p = activeContact(pid);
  if (!p || s.age < 6 || p.age < 6 || usedContact(pid, 'cinema')) return;
  modal(
    'Kino mit ' + p.name,
    '<p>Was möchtet ihr zusammen sehen? Die Preise gelten für zwei Tickets.</p><div class="list">' +
      CONTACT_FILMS.map((f, i) =>
        row(
          f[0],
          f[1],
          fmt(price(s, f[2])),
          "resolveContactCinema('" + pid + "'," + i + ')',
          'Tickets kaufen',
          s.cash < price(s, f[2]),
        ),
      ).join('') +
      '</div>',
  );
}
function resolveContactCinema(pid, i) {
  const p = activeContact(pid),
    f = CONTACT_FILMS[i];
  if (!p || !f || s.age < 6 || p.age < 6 || usedContact(pid, 'cinema') || s.cash < price(s, f[2])) return;
  markContact(pid, 'cinema');
  spend(s, price(s, f[2]), 'Kino mit ' + p.name);
  p.relation = clamp(p.relation + f[3]);
  s.happy = clamp(s.happy + 6);
  addLog(
    s,
    'Du und ' + p.name + ' habt einen ' + f[1] + ' im Kino gesehen. Kosten: ' + fmt(price(s, f[2])) + '.',
    'Beziehungen',
    'good',
  );
  returnContact(pid, 'Ihr hattet einen schönen Kinobesuch.');
}
function contactMoney(pid, ask) {
  const p = activeContact(pid),
    k = ask ? 'ask' : 'give';
  if (!p || s.age < (ask ? 10 : 6) || (ask && p.age < 14) || usedContact(pid, k)) return;
  const max = ask ? contactMoneyLimit(p) : Math.min(contactMoneyLimit(p), s.cash);
  if (max < 1) return;
  modal(
    ask ? 'Um Geld bitten' : 'Geld schenken',
    '<p>' +
      (ask
        ? 'Du möchtest ' +
          esc(p.name) +
          ' um einen selbst gewählten Betrag bitten. Eine Zusage hängt von der Beziehung und dem verfügbaren Vermögen ab.'
        : 'Wie viel möchtest du ' + esc(p.name) + ' schenken?') +
      '</p><div class="field"><label>Betrag (' +
      currencyLabel(s) +
      ')</label><input id="contactAmount" type="number" min="1" max="' +
      max +
      '" step="1" value="' +
      Math.min(max, price(s, 20)) +
      '"></div>' +
      btn(ask ? 'Anfragen' : 'Übergeben', "resolveContactMoney('" + pid + "'," + ask + ')', 'primary'),
  );
}
function resolveContactMoney(pid, ask) {
  const p = activeContact(pid),
    k = ask ? 'ask' : 'give',
    amt = Math.round(Number($('#contactAmount')?.value));
  if (
    !p ||
    s.age < (ask ? 10 : 6) ||
    (ask && p.age < 14) ||
    usedContact(pid, k) ||
    !Number.isFinite(amt) ||
    amt < 1 ||
    amt > contactMoneyLimit(p) ||
    (!ask && amt > s.cash)
  ) {
    toast('Bitte überprüfe den Betrag.');
    return;
  }
  markContact(pid, k);
  if (ask) {
    if (p.relation < 65 || p.wealth < amt || amt > Math.max(price(s, 10), Math.floor(p.wealth * 0.1))) {
      addLog(s, p.name + ' hat deine Bitte um ' + fmt(amt) + ' freundlich abgelehnt.', 'Beziehungen');
      returnContact(pid, 'Die Bitte wurde abgelehnt.');
      return;
    }
    p.wealth -= amt;
    earn(s, amt, 'Geldgeschenk von ' + p.name);
    p.relation = clamp(p.relation - 2);
    addLog(s, p.name + ' hat dir ' + fmt(amt) + ' geschenkt.', 'Finanzen', 'good');
    returnContact(pid, 'Du hast ' + fmt(amt) + ' bekommen.');
  } else {
    spend(s, amt, 'Geldgeschenk für ' + p.name);
    p.wealth += amt;
    p.relation = clamp(p.relation + 5);
    addLog(s, 'Du hast ' + p.name + ' ' + fmt(amt) + ' geschenkt.', 'Finanzen', 'good');
    returnContact(pid, 'Geldgeschenk übergeben.');
  }
}
function contactCounsel(pid) {
  const p = activeContact(pid);
  if (!p || p.id !== s.partner || !adultsTogether() || s.cash < price(s, 120) || usedContact(pid, 'counsel'))
    return;
  modal(
    'Beziehungsberatung',
    '<p>Ihr bucht gemeinsam ein Beratungsgespräch für ' +
      fmt(price(s, 120)) +
      '. Ihr könnt euch über Wünsche, Konflikte und gemeinsame Ziele austauschen.</p>' +
      btn('Termin wahrnehmen', "resolveContactCounsel('" + pid + "')", 'primary'),
  );
}
function resolveContactCounsel(pid) {
  const p = activeContact(pid);
  if (!p || p.id !== s.partner || !adultsTogether() || s.cash < price(s, 120) || usedContact(pid, 'counsel'))
    return;
  markContact(pid, 'counsel');
  spend(s, price(s, 120), 'Beziehungsberatung');
  p.relation = clamp(p.relation + 18);
  s.happy = clamp(s.happy + 5);
  addLog(s, 'Du und ' + p.name + ' habt eine gemeinsame Beratung besucht.', 'Beziehungen', 'good');
  returnContact(pid, 'Ihr versteht euch besser.');
}
function contactSale(pid) {
  const p = activeContact(pid);
  if (!p || s.age < 10 || p.age < 14 || usedContact(pid, 'sale')) return;
  const items = (s.items || []).filter((x) => x.category !== 'heirloom');
  modal(
    'Gegenstand anbieten',
    '<p>Wähle etwas aus deinem Besitz aus, das du verkaufen möchtest.</p><div class="list">' +
      items
        .map((item) =>
          row(
            item.icon || '📦',
            esc(item.name),
            'Gebrauchtpreis: ' + fmt(Math.max(1, Math.round(item.price * 0.6))),
            "resolveContactSale('" + pid + "','" + item.id + "')",
            'Anbieten',
          ),
        )
        .join('') +
      '</div>' +
      (items.length ? '' : '<p>Du hast keine gekauften Gegenstände zum Verkaufen.</p>'),
  );
}
function resolveContactSale(pid, itemId) {
  const p = activeContact(pid),
    it = (s.items || []).find((x) => x.id === itemId);
  if (!p || !it || it.category === 'heirloom' || s.age < 10 || p.age < 14 || usedContact(pid, 'sale')) return;
  const cost = Math.max(1, Math.round(it.price * 0.6));
  markContact(pid, 'sale');
  if (p.wealth < cost || p.relation < 50) {
    returnContact(pid, 'Die Person möchte den Gegenstand nicht kaufen.');
    return;
  }
  p.wealth -= cost;
  s.items = s.items.filter((x) => x.id !== itemId);
  earn(s, cost, 'Gebrauchter Gegenstand verkauft');
  addLog(s, 'Du hast ' + it.name + ' für ' + fmt(cost) + ' an ' + p.name + ' verkauft.', 'Finanzen', 'good');
  returnContact(pid, 'Verkauft für ' + fmt(cost));
}
