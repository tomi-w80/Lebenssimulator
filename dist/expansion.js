/* V10 — additional life systems. All currency, markets, medical and legal events are fictional simulation values. */
const MARKET_FUNDS = [
  { id: 'world', name: 'Welt-ETF', icon: '🌍', risk: 'Ausgewogen', min: -14, max: 20, div: 0.018 },
  { id: 'tech', name: 'Nova Technologie', icon: '💻', risk: 'Hoch', min: -34, max: 45, div: 0.008 },
  { id: 'consumer', name: 'Atlas Konsumgüter', icon: '🛒', risk: 'Mittel', min: -17, max: 25, div: 0.025 },
  { id: 'green', name: 'Horizon Energie', icon: '☀️', risk: 'Hoch', min: -30, max: 42, div: 0.012 },
  { id: 'bonds', name: 'Stabilitätsfonds', icon: '🏦', risk: 'Niedrig', min: -4, max: 9, div: 0.025 },
];
const CONDITIONS = [
  { id: 'cold', name: 'Erkältung', severity: 8, fee: 55 },
  { id: 'stress', name: 'Erschöpfung', severity: 13, fee: 100 },
  { id: 'injury', name: 'Sportverletzung', severity: 12, fee: 180 },
  { id: 'migraine', name: 'Kopfschmerzen', severity: 9, fee: 70 },
  { id: 'joint', name: 'Gelenkbeschwerden', severity: 14, fee: 250 },
];
const expEnsureBase = ensureLife;
ensureLife = function (l) {
  expEnsureBase(l);
  if (!l) return;
  l.economy ??= { index: 1, inflation: 0, years: 0 };
  l.market ??= {};
  l.portfolio ??= {};
  l.conditions ??= [];
  l.insurance ??= false;
  l.difficulty ??= 'normal';
  l.trips ??= [];
  l.schoolHistory ??= [];
  l.gov ??= { coalition: [], laws: [], crises: 0, stability: 70, seatYear: -1 };
  l.familyEvents ??= [];
  for (const a of MARKET_FUNDS) {
    l.market[a.id] ??= { price: Math.round(salary(l, 100) * 100) / 100, change: 0 };
    l.portfolio[a.id] ??= 0;
  }
};
function portfolioValue(l) {
  return MARKET_FUNDS.reduce(
    (n, f) => n + Math.round((l.portfolio?.[f.id] || 0) * (l.market?.[f.id]?.price || 0)),
    0,
  );
}
const worthExpansionBase = netWorth;
netWorth = function (l) {
  return worthExpansionBase(l) + portfolioValue(l);
};
const snapshotExpansionBase = financeSnapshot;
financeSnapshot = function (l) {
  const f = snapshotExpansionBase(l),
    value = portfolioValue(l);
  f.invest += value;
  f.total += value;
  return f;
};
function runExpansionYear(l) {
  if (!l.economy) return;
  const hard = l.difficulty === 'hard',
    easy = l.difficulty === 'easy';
  for (const f of MARKET_FUNDS) {
    const m = l.market[f.id],
      pct = marketChangeV11(l, f);
    m.change = pct;
    m.price = Math.max(0.5, Math.round(m.price * (1 + pct / 100) * 100) / 100);
    const dividend = Math.round((l.portfolio[f.id] || 0) * m.price * f.div * 0.75);
    if (dividend > 0) earn(l, dividend, 'Netto-Ausschüttung · ' + f.name);
  }
  for (const a of l.assets) {
    if (a.kind === 'house' && a.rental && l.homeAsset !== a.id) {
      const revenue = Math.round(((a.value * 0.043 * rand(70, 103)) / 100) * cycleV11(l).demand);
      earn(l, revenue, 'Mieteinnahmen · ' + a.name);
      a.lastRent = revenue;
    }
  }
  if (l.insurance) spend(l, price(l, 950), 'Versicherungspaket');
  if (l.age >= 18 && l.job && l.job.performance >= 72 && l.job.years >= 1) {
    const bonus = Math.round(netIncomeV11(l, l.job.salary) * (l.job.performance >= 90 ? 0.1 : 0.045));
    earn(l, bonus, 'Jahresbonus');
    addLog(l, 'Du bekommst ' + money(l, bonus) + ' Netto-Jahresbonus für deine Arbeit.', 'Beruf', 'good');
  }
  l.conditions = l.conditions.filter((c) => {
    if (c.until <= l.age) {
      addLog(l, c.name + ' ist im Spiel wieder abgeklungen.', 'Gesundheit', 'good');
      return false;
    }
    return true;
  });
  if (
    l.age >= 5 &&
    l.conditions.length < 2 &&
    Math.random() < (hard ? 0.22 : easy ? 0.07 : 0.13) + (l.health < 45 ? 0.12 : 0)
  ) {
    const pool = CONDITIONS.filter((c) => !l.conditions.some((x) => x.id === c.id)),
      d = pick(pool);
    if (d) {
      l.conditions.push({ ...d, until: l.age + rand(1, 2) });
      l.health = clamp(l.health - d.severity);
      addLog(
        l,
        'Du hast ' + d.name + ' bekommen. Ein Arztbesuch oder Erholung ist im Gesundheitsbereich möglich.',
        'Gesundheit',
        'bad',
      );
    }
  }
  const p = currentPartner(l);
  if (p) {
    p.trust ??= 70;
    p.trust = clamp(p.trust + rand(-3, 4));
    p.relation = clamp(p.relation + rand(-4, 2));
    if (l.age >= 18 && p.relation < 40 && Math.random() < 0.3) {
      l.happy = clamp(l.happy - 5);
      addLog(
        l,
        'In deiner Partnerschaft gibt es gerade Spannungen. Sprecht miteinander oder sucht Beratung.',
        'Beziehungen',
        'bad',
      );
    }
  }
  if (l.politics.rank >= 2 && l.gov.coalition.length) {
    l.gov.stability = clamp(l.gov.stability + rand(-12, 5));
    if (l.gov.stability < 35) {
      l.gov.crises++;
      addLog(
        l,
        'Deine Regierungskoalition gerät unter Druck. Suche im Politikbereich eine Lösung.',
        'Politik',
        'bad',
      );
    }
  }
}
const moneyExpansionBase = moneyView;
moneyView = function () {
  const t = tab || 'overview';
  if (t === 'exchange') return exchangePage();
  if (t === 'rentals') return rentalsPage();
  if (t === 'budget') return budgetPage();
  const html = moneyExpansionBase();
  if (['overview', 'bank', 'assets'].includes(t))
    return (
      html +
      jointAccountBlock() +
      '<div class="card"><h2>Vermögen aufbauen</h2><div class="activity-menu">' +
      careerMenuBtn(
        '📈',
        'Börse & Fonds',
        'Aktien, Fonds, Kurse und Ausschüttungen',
        "go('money','exchange')",
        s.age < 18,
      ) +
      careerMenuBtn(
        '🏘️',
        'Immobilien vermieten',
        'Vermietung und Renovierung',
        "go('money','rentals')",
        s.age < 18,
      ) +
      careerMenuBtn(
        '🧾',
        'Haushaltsbudget & Versicherungen',
        'Einkommen, Inflation, laufende Ausgaben',
        "go('money','budget')",
      ) +
      '</div></div>'
    );
  return html;
};
function exchangePage() {
  return (
    heading('Börse & Fonds', 'Fiktive Wertpapiere mit jährlicher Kursentwicklung.') +
    btn('Zum Vermögen', "go('money','overview')") +
    '<div class="card"><div class="metric-grid">' +
    metric('Depotwert', fmt(portfolioValue(s))) +
    metric('Verfügbar', fmt(s.cash)) +
    '</div><p class="small">Kurse können steigen und fallen. Dies sind ausschließlich simulierte Anlagen.</p></div><div class="card"><h2>Wertpapiere</h2>' +
    MARKET_FUNDS.map((f) => {
      const m = s.market[f.id],
        v = s.portfolio[f.id];
      return (
        '<div class="biz-product-row"><div><b>' +
        f.icon +
        ' ' +
        esc(f.name) +
        '</b><small>' +
        f.risk +
        ' · Kurs ' +
        unitMoney(m.price) +
        ' · ' +
        (m.change > 0 ? '+' : '') +
        m.change +
        '%</small><small>Bestand ' +
        v.toFixed(3) +
        ' Anteile · ' +
        fmt(v * m.price) +
        '</small></div>' +
        btn('Handeln', "tradeModal('" + f.id + "')", 'primary', s.age < 18) +
        '</div>'
      );
    }).join('') +
    '</div>'
  );
}
function tradeModal(fid) {
  const f = MARKET_FUNDS.find((x) => x.id === fid),
    m = s.market[fid];
  if (!f || !m || s.age < 18) return;
  const v = s.portfolio[fid];
  modal(
    'Handeln · ' + f.name,
    '<div class="metric-grid">' +
      metric('Kurs', unitMoney(m.price)) +
      metric('Dein Bestand', fmt(v * m.price)) +
      '</div><p>Verfügbar: ' +
      fmt(s.cash) +
      '. Keine echte Wertpapiertransaktion.</p><div class="field"><label>Betrag</label><input id="tradeAmount" type="number" step="1" min="1" value="' +
      Math.max(1, Math.min(1000, s.cash)) +
      '"></div>' +
      btn('Kaufen', "tradeFund('" + fid + "',false)", 'primary', s.cash < 1) +
      btn('Verkaufen', "tradeFund('" + fid + "',true)", 'secondary', Math.floor(v * m.price) < 1),
  );
}
function tradeFund(fid, sell) {
  const f = MARKET_FUNDS.find((x) => x.id === fid),
    m = s.market[fid],
    amount = Math.floor(Number($('#tradeAmount').value));
  if (!f || !m || s.age < 18 || !Number.isFinite(amount) || amount < 1) return;
  if (sell) {
    if (amount > Math.floor(s.portfolio[fid] * m.price)) {
      toast('Nicht genügend Anteile.');
      return;
    }
    s.portfolio[fid] = Math.max(0, s.portfolio[fid] - amount / m.price);
    s.cash += amount;
  } else {
    if (amount > s.cash) return;
    s.cash -= amount;
    s.portfolio[fid] += amount / m.price;
  }
  addLog(
    s,
    'Du hast ' + fmt(amount) + ' in ' + f.name + (sell ? ' verkauft.' : ' angelegt.'),
    'Finanzen',
    'good',
  );
  forceClose();
  finish('Depot aktualisiert.');
}
function rentalsPage() {
  const houses = s.assets.filter((a) => a.kind === 'house');
  return (
    heading('Immobilien verwalten', 'Erziele Mieteinnahmen oder renoviere dein Eigentum.') +
    btn('Zum Vermögen', "go('money','overview')") +
    '<div class="card"><h2>Deine Immobilien</h2>' +
    (houses.length
      ? houses
          .map(
            (a) =>
              '<div class="detail-card"><h3>' +
              esc(a.name) +
              '</h3><div class="metric-grid">' +
              metric('Wert', fmt(a.value)) +
              metric('Vermietung', s.homeAsset === a.id ? 'Eigenbedarf' : a.rental ? 'Vermietet' : 'Frei') +
              metric('Letzte Jahresmiete', fmt(a.lastRent || 0)) +
              metric('Unterhalt', fmt(a.maintenance)) +
              '</div><div class="button-row">' +
              btn(
                a.rental ? 'Mietvertrag beenden' : 'Vermieten',
                "toggleRental('" + a.id + "')",
                'primary',
                s.age < 18 || s.homeAsset === a.id,
              ) +
              btn(
                'Renovieren',
                "renovationModal('" + a.id + "')",
                'secondary',
                s.age < 18 || a.renovatedAge === s.age,
              ) +
              '</div></div>',
          )
          .join('')
      : '<p>Du besitzt noch keine Immobilien.</p>' +
        btn('Immobilienmarkt', "go('money','shop')", 'primary')) +
    '</div>'
  );
}
function toggleRental(aid) {
  const a = s.assets.find((x) => x.id === aid && x.kind === 'house');
  if (!a || s.age < 18 || s.homeAsset === aid) return;
  a.rental = !a.rental;
  addLog(s, a.name + (a.rental ? ' wird vermietet.' : ' steht wieder frei.'), 'Besitz');
  finish();
}
function renovationModal(aid) {
  const a = s.assets.find((x) => x.id === aid && x.kind === 'house');
  if (!a || s.age < 18 || a.renovatedAge === s.age) return;
  const fee = Math.round(a.value * 0.04);
  modal(
    'Immobilie renovieren',
    '<p>Die Renovierung kostet ' +
      fmt(fee) +
      '. Der Immobilienwert steigt im Spiel um ' +
      fmt(Math.round(fee * 0.85)) +
      '.</p>' +
      btn('Renovieren', "renovateHouse('" + aid + "')", 'primary', s.cash < fee),
  );
}
function renovateHouse(aid) {
  const a = s.assets.find((x) => x.id === aid && x.kind === 'house');
  if (!a || s.age < 18 || a.renovatedAge === s.age) return;
  const fee = Math.round(a.value * 0.04);
  if (s.cash < fee) return;
  spend(s, fee, 'Renovierung · ' + a.name);
  a.value += Math.round(fee * 0.85);
  a.renovatedAge = s.age;
  forceClose();
  finish('Immobilie renoviert.');
}
const liveInExpansionBase = liveIn;
liveIn = function (aid) {
  const a = s.assets.find((x) => x.id === aid);
  if (a) a.rental = false;
  liveInExpansionBase(aid);
};
function budgetPage() {
  const f = financeSnapshot(s),
    expenses = recurringOutflow(s);
  return (
    heading('Haushaltsbudget', 'Plane deine laufenden Finanzen.') +
    btn('Zum Vermögen', "go('money','overview')") +
    '<div class="card"><div class="metric-grid">' +
    metric('Monatsnetto (Plan)', fmt(f.net / 12)) +
    metric('Laufende Kosten', fmt(expenses / 12)) +
    metric('Monatlicher Überschuss', fmt((f.net - expenses) / 12)) +
    metric('Inflation zuletzt', s.economy.inflation + '%') +
    metric('Preisindex', Math.round(s.economy.index * 100)) +
    metric('Schulden', fmt(s.loan)) +
    '</div>' +
    btn('Finanzbericht', 'financialReport()', 'primary') +
    '</div><div class="card"><h2>Versicherungspaket</h2><p>Im Spiel reduziert das Paket die Kosten deiner Arztbesuche um 70%. Jahresbeitrag: ' +
    fmt(price(s, 950)) +
    '.</p>' +
    btn(
      s.insurance ? 'Versicherung kündigen' : 'Versicherung abschließen',
      'toggleInsurance()',
      'primary',
      s.age < 18,
    ) +
    '</div>'
  );
}
function toggleInsurance() {
  if (s.age < 18) return;
  s.insurance = !s.insurance;
  addLog(
    s,
    s.insurance
      ? 'Du hast eine Spielversicherung abgeschlossen.'
      : 'Du hast deine Spielversicherung gekündigt.',
    'Finanzen',
  );
  finish();
}
const oldBankMoveExpansion = bankMove;
bankMove = function (k, a) {
  if (!Number.isFinite(a) || a <= 0) return;
  const max = {
    save: s.cash,
    withdraw: s.bank,
    invest: s.cash,
    sell: s.invest,
    loan: Math.max(0, salary(s, Math.max(10000, (grossPay(s) / ctry(s).factor) * 2)) - s.loan),
    repay: Math.min(s.loan, s.cash),
  }[k];
  if (a > max || !Number.isFinite(max)) {
    toast('Dieser Betrag ist nicht verfügbar.');
    return;
  }
  oldBankMoveExpansion(k, Math.round(a));
};
const actExpansionBase = activityView;
activityView = function () {
  if (tab === 'health') return healthPage();
  if (tab === 'travelplus') return travelPage();
  if (tab === 'pettraining') return petTrainingPage();
  const html = actExpansionBase();
  if (!tab || tab === 'menu' || tab === 'skills' || tab === 'pets')
    return (
      html +
      '<div class="card"><h2>Dein Alltag</h2><div class="activity-menu">' +
      careerMenuBtn(
        '🏥',
        'Gesundheitszentrum',
        s.conditions.length ? s.conditions.length + ' Beschwerden im Spiel' : 'Vorsorge und Erholung',
        "go('activity','health')",
      ) +
      careerMenuBtn('🌍', 'Reisebüro', 'Reisen und Auswanderung', "go('activity','travelplus')", s.age < 18) +
      careerMenuBtn(
        '🐾',
        'Haustiertraining',
        'Lerne den Charakter deiner Tiere kennen',
        "go('activity','pettraining')",
        !(s.pets || []).some((p) => p.alive),
      ) +
      '</div></div>'
    );
  return html;
};
function healthPage() {
  return (
    heading('Gesundheitszentrum', 'Fiktive Gesundheitssimulation, keine medizinische Beratung.') +
    btn('Zurück', "go('activity','menu')") +
    '<div class="card">' +
    meter('Gesundheit', s.health) +
    '<div class="metric-grid">' +
    metric('Beschwerden', s.conditions.length) +
    metric('Versicherung', s.insurance ? 'Aktiv' : 'Keine') +
    '</div>' +
    (s.conditions.length
      ? s.conditions
          .map(
            (c) =>
              '<div class="detail-card"><h3>' +
              esc(c.name) +
              '</h3><p>Gesundheit im Spiel belastet · Behandlungskosten ' +
              fmt(healthFee(c)) +
              '</p>' +
              btn(
                'Arzttermin',
                "doctorGameModal('" + c.id + "')",
                'primary',
                s.cash < healthFee(c) || !!s.used['doctor' + c.id],
              ) +
              '</div>',
          )
          .join('')
      : '<p class="muted">Du bist zurzeit ohne Beschwerden.</p>') +
    '<div class="button-row">' +
    btn('Erholung', "leisure('rest')", 'primary', !!s.used.lrest) +
    btn('Vorsorge', "leisure('doctor')", 'secondary', !!s.used.ldoctor) +
    '</div></div>'
  );
}
function healthFee(c) {
  return s.age < 18 ? 0 : Math.round(price(s, c.fee) * (s.insurance ? 0.3 : 1));
}
function doctorGameModal(cid) {
  const c = s.conditions.find((x) => x.id === cid);
  if (!c || s.used['doctor' + cid] || s.cash < healthFee(c)) return;
  modal(
    'Arzttermin im Spiel',
    '<p>Du lässt deine simulierten Beschwerden von einer Ärztin untersuchen. Kosten: ' +
      fmt(healthFee(c)) +
      '.</p>' +
      btn('Termin wahrnehmen', "treatGameCondition('" + cid + "')", 'primary'),
  );
}
function treatGameCondition(cid) {
  const c = s.conditions.find((x) => x.id === cid);
  if (!c || s.used['doctor' + cid] || s.cash < healthFee(c)) return;
  s.used['doctor' + cid] = 1;
  spend(s, healthFee(c), 'Arzttermin');
  s.conditions = s.conditions.filter((x) => x.id !== cid);
  s.health = clamp(s.health + Math.round(c.severity * 0.8));
  addLog(s, 'Du hast ' + c.name + ' im Spiel behandeln lassen.', 'Gesundheit', 'good');
  forceClose();
  finish('Arzttermin abgeschlossen.');
}
function travelPage() {
  return (
    heading('Reisebüro', 'Entdecke die Welt alleine oder mit deiner Familie.') +
    btn('Zurück', "go('activity','menu')") +
    '<div class="card"><h2>Urlaub buchen</h2><div class="button-row">' +
    btn('Reise planen', 'vacationModal()', 'primary', s.age < 18 || !!s.used.vacation) +
    btn('Auswandern', 'moveModal()', 'secondary', s.age < 18 || !!s.company) +
    '</div><p class="small">Aktueller Wohnort: ' +
    esc(s.city) +
    ' · ' +
    esc(ctry(s).name) +
    '. Eine laufende Firma muss vor dem Auswandern verkauft werden.</p></div><div class="card"><h2>Deine Reisen</h2>' +
    (s.trips.length
      ? s.trips
          .slice()
          .reverse()
          .map(
            (t) =>
              '<div class="detail-card"><b>' +
              esc(t.destination) +
              '</b><p>' +
              t.year +
              ' · ' +
              esc(t.style) +
              ' · ' +
              t.people +
              ' Person(en) · ' +
              fmt(t.cost) +
              '</p></div>',
          )
          .join('')
      : '<p class="muted">Du hast noch keine Reise gebucht.</p>') +
    '</div>'
  );
}
const TRIP_LEVELS = [
  ['Sparurlaub', 550, 7],
  ['Komfortreise', 1600, 12],
  ['Luxusurlaub', 6000, 20],
];
vacationModal = function () {
  if (s.age < 18 || s.used.vacation) return;
  modal(
    'Reise planen',
    '<div class="field"><label>Reiseziel</label><select id="vacdest" onchange="previewTrip()">' +
      Object.entries(COUNTRIES)
        .map(([k, c]) => '<option value="' + k + '">' + c.flag + ' ' + esc(c.name) + '</option>')
        .join('') +
      '</select></div><div class="field"><label>Reisestil</label><select id="tripLevel" onchange="previewTrip()">' +
      TRIP_LEVELS.map((a, i) => '<option value="' + i + '">' + a[0] + '</option>').join('') +
      '</select></div><div class="field"><label>Reisende</label><select id="tripGroup" onchange="previewTrip()"><option value="alone">Alleine</option>' +
      (currentPartner() ? '<option value="couple">Mit Partner/in</option>' : '') +
      (s.family.some((p) => p.role === 'child' && p.alive)
        ? '<option value="family">Mit Kindern und Partner/in</option>'
        : '') +
      '</select></div><div id="tripPreview"></div>' +
      btn('Buchen', 'bookTrip()', 'primary'),
  );
  previewTrip();
};
function tripPlan() {
  const dest = COUNTRIES[$('#vacdest')?.value],
    lv = TRIP_LEVELS[Number($('#tripLevel')?.value)],
    group = $('#tripGroup')?.value;
  if (!dest || !lv || !['alone', 'couple', 'family'].includes(group)) return null;
  const persons =
    1 +
    (group !== 'alone' && currentPartner() ? 1 : 0) +
    (group === 'family' ? s.family.filter((p) => p.role === 'child' && p.alive).length : 0);
  return { dest, lv, group, persons, cost: Math.round(price(s, lv[1]) * persons * clamp(dest.cost, 0.5, 2)) };
}
function previewTrip() {
  const p = tripPlan();
  if (p && $('#tripPreview'))
    $('#tripPreview').innerHTML =
      '<div class="metric-grid">' + metric('Kosten', fmt(p.cost)) + metric('Reisende', p.persons) + '</div>';
}
function bookTrip() {
  const p = tripPlan();
  if (!p || s.age < 18 || s.used.vacation || s.cash < p.cost) {
    toast('Reise nicht verfügbar oder zu teuer.');
    return;
  }
  s.used.vacation = 1;
  spend(s, p.cost, 'Urlaub');
  s.happy = clamp(s.happy + p.lv[2]);
  if (p.group !== 'alone' && currentPartner())
    currentPartner().relation = clamp(currentPartner().relation + 10);
  if (p.group === 'family')
    s.family
      .filter((x) => x.alive && x.role === 'child')
      .forEach((x) => (x.relation = clamp(x.relation + 8)));
  s.trips.push({
    year: birthYear(s),
    destination: p.dest.name,
    style: p.lv[0],
    people: p.persons,
    cost: p.cost,
  });
  addLog(
    s,
    'Du machst ' + p.lv[0] + ' in ' + p.dest.name + ' mit ' + p.persons + ' Reisenden.',
    'Reise',
    'good',
  );
  forceClose();
  finish('Schönen Urlaub!');
}
const moveExpBase = moveCountry;
moveCountry = function () {
  if (s.company) {
    toast('Verkaufe vor dem Auswandern deine Firma.');
    return;
  }
  const before = s.country,
    old = ctry(s);
  moveExpBase();
  if (s.country !== before) {
    const ratio = ctry(s).factor / old.factor;
    s.market &&
      Object.values(s.market).forEach(
        (m) => (m.price = Math.max(0.5, Math.round(m.price * ratio * 100) / 100)),
      );
    if (s.jointAccount)
      for (const k of ['self', 'other', 'firstSelf', 'firstOther'])
        s.jointAccount[k] = Math.round(s.jointAccount[k] * ratio);
    finish();
  }
};
function petTrainingPage() {
  const pets = s.pets.filter((p) => p.alive);
  return (
    heading('Haustiertraining', 'Spiele mit deinem Tier und fördere sein Vertrauen.') +
    btn('Zu den Haustieren', "go('activity','pets')") +
    (pets.length
      ? pets
          .map((p) => {
            p.temperament ??= pick(['Verspielt', 'Neugierig', 'Ruhig', 'Vorsichtig']);
            p.training ??= 15;
            return (
              '<div class="card"><h2>' +
              p.icon +
              ' ' +
              esc(p.name) +
              '</h2><p>' +
              esc(p.temperament) +
              '</p>' +
              meter('Training & Vertrauen', p.training) +
              meter('Zufriedenheit', p.happy) +
              btn('Positiv trainieren', "trainPet('" + p.id + "')", 'primary', !!s.used['train' + p.id]) +
              btn('Tierarzt', "petVet('" + p.id + "')", 'secondary', !!s.used['vet' + p.id]) +
              '</div>'
            );
          })
          .join('')
      : '<div class="card"><p>Du hast noch kein Haustier.</p></div>')
  );
}
function trainPet(pid) {
  const p = s.pets.find((x) => x.id === pid && x.alive);
  if (!p || s.used['train' + pid]) return;
  s.used['train' + pid] = 1;
  p.training = clamp((p.training || 15) + rand(5, 12));
  p.happy = clamp(p.happy + 8);
  addLog(s, 'Du hast mit ' + p.name + ' trainiert.', 'Haustier', 'good');
  finish('Training abgeschlossen.');
}
/* Extra family, career, school, government and save management screens. */
const familyExpBase = familyView;
familyView = function () {
  let html = familyExpBase();
  const p = currentPartner();
  if ((!tab || tab === 'family' || (tab === 'profile' && selectedContact === s.partner)) && p) {
    p.trust ??= 70;
    html +=
      '<div class="card"><h2>💗 Zusammen wachsen</h2>' +
      meter('Vertrauen', p.trust) +
      meter('Beziehung', p.relation) +
      btn('Gemeinsamer Ausflug', 'familyOutingModal()', 'primary', !!s.used.familyOuting) +
      '</div>';
  }
  if (!tab || tab === 'family')
    html +=
      '<div class="card"><h2>👨‍👩‍👧 Familienzeit</h2>' +
      btn('Familienausflug planen', 'familyOutingModal()', 'primary', !!s.used.familyOuting) +
      '</div>';
  return html;
};
function familyOutingModal() {
  if (!s.alive || s.used.familyOuting) return;
  modal(
    'Gemeinsam etwas erleben',
    '<p>Verbringe Zeit mit deinem Partner und deiner Familie. Das stärkt eure Bindung.</p>' +
      [
        ['Picknick im Park', 0],
        ['Ausflug in die Natur', 35],
        ['Familienessen', 90],
      ]
        .map(
          ([n, c], i) =>
            '<div class="detail-card"><b>' +
            n +
            '</b><p>' +
            fmt(price(s, c)) +
            '</p>' +
            btn('Auswählen', 'familyOuting(' + i + ')', 'primary', s.cash < price(s, c)) +
            '</div>',
        )
        .join(''),
  );
}
function familyOuting(i) {
  const c = [0, 35, 90][i];
  if (c === undefined || s.used.familyOuting || s.cash < price(s, c)) return;
  const people = s.family.filter(
    (p) => p.alive && ['partner', 'child', 'mother', 'father', 'sibling'].includes(p.role),
  );
  if (!people.length) {
    toast('Du hast keine erreichbaren Angehörigen.');
    return;
  }
  spend(s, price(s, c), 'Familienausflug');
  s.used.familyOuting = 1;
  for (const p of people) {
    p.relation = clamp(p.relation + rand(4, 9));
    p.trust = clamp((p.trust ?? 70) + 7);
  }
  s.happy = clamp(s.happy + 8);
  s.familyEvents.unshift({ age: s.age, event: ['Picknick', 'Naturausflug', 'Familienessen'][i] });
  addLog(s, 'Du hast einen schönen Tag mit ' + people.length + ' Angehörigen verbracht.', 'Familie', 'good');
  forceClose();
  finish('Familienbindung gestärkt.');
}
const schoolExpBase = schoolView;
schoolView = function () {
  let html = schoolExpBase();
  if (hasSchool() && (!tab || tab === 'summary'))
    html +=
      '<div class="card"><h2>🎒 Schulleben</h2><p class="muted">Klasse ' +
      classLevel() +
      ' · ' +
      esc(s.school.customName || 'Deine Schule') +
      '</p><div class="button-row">' +
      btn('Lehrergespräch', 'schoolExtra(0)', 'secondary', !!s.used.teacherTalk) +
      btn('Klassenfahrt', 'schoolExtra(1)', 'secondary', !!s.used.classTrip) +
      btn('Schule wechseln', 'schoolTransferModal()', 'secondary', !!s.used.transfer) +
      '</div></div>';
  return html;
};
function schoolExtra(i) {
  if (!hasSchool()) return;
  const k = i === 0 ? 'teacherTalk' : 'classTrip';
  if (s.used[k]) return;
  s.used[k] = 1;
  if (i === 0) {
    const subjects = subjectList();
    if (subjects.length) setSubject(pick(subjects).id, 5);
    s.happy = clamp(s.happy + 3);
  } else {
    s.happy = clamp(s.happy + 8);
    s.rep = clamp(s.rep + 3);
  }
  addLog(
    s,
    i === 0
      ? 'Dein Lehrergespräch hat dir beim Lernen geholfen.'
      : 'Du warst mit deiner Klasse auf Klassenfahrt.',
    'Schule',
    'good',
  );
  finish();
}
function schoolTransferModal() {
  if (!hasSchool() || s.used.transfer) return;
  modal(
    'Schule wechseln',
    '<p>Wähle einen neuen fiktiven Schulstandort. Deine bisherigen Noten bleiben erhalten.</p><div class="field"><label>Schulname</label><input id="transferName" maxlength="60" placeholder="z. B. Stadtgymnasium"></div>' +
      btn('Wechseln', 'schoolTransfer()', 'primary'),
  );
}
function schoolTransfer() {
  const name = $('#transferName')?.value.trim().slice(0, 60);
  if (!name || !hasSchool() || s.used.transfer) return;
  s.school.customName = name;
  s.schoolHistory.push({ age: s.age, name });
  s.used.transfer = 1;
  addLog(s, 'Du wechselst an die Schule ' + name + '.', 'Schule');
  forceClose();
  finish();
}
const careerExpBase = careerView;
careerView = function () {
  const html = careerExpBase();
  if (s.job && !s.company && (!tab || tab === 'current'))
    return (
      html +
      '<div class="card"><h2>📄 Arbeitsvertrag</h2><div class="metric-grid">' +
      metric('Jahresbrutto', fmt(s.job.salary)) +
      metric('Erfolgsbonus', 'Bis 10% netto') +
      '</div><p class="small">Bei hoher Leistung kann ein Jahresbonus ausgezahlt werden.</p>' +
      btn('Gehalt verhandeln', "workAction('raise')", 'primary', !!s.used.raise) +
      '</div>'
    );
  return html;
};
const businessExpBase = businessPage;
businessPage = function (t) {
  const html = businessExpBase(t),
    b = s.company;
  if (!b || s.age < 18 || !['company', 'capital'].includes(t)) return html;
  const competition = 100 - b.demand;
  return (
    html +
    '<div class="card"><h2>📈 Strategisches Wachstum</h2>' +
    meter('Wettbewerbsdruck', competition) +
    metric('Rechtsform', b.listed ? 'Börsennotierte AG' : 'Privates Unternehmen') +
    '<div class="button-row">' +
    btn(
      'Konkurrent übernehmen',
      'takeoverModal()',
      'primary',
      b.sites >= 500 || b.cash < takeoverCost(b) || !!s.used.takeover,
    ) +
    btn(
      'Börsengang prüfen',
      'ipoModal()',
      'secondary',
      b.listed || b.years < 3 || b.share < 1250 || b.lastFundAge === s.age,
    ) +
    '</div><p class="small">Übernahmen kosten Firmenkapital; ein Börsengang gibt neue Anteile aus und verwässert bestehende Beteiligungen.</p></div>'
  );
};
function takeoverCost(b) {
  return price(s, Math.round(industryOf(b).site * 1.35 + salary(s, industryOf(b).wage) * 3));
}
function takeoverModal() {
  const b = s.company;
  if (!b || s.age < 18 || b.sites >= 500 || b.cash < takeoverCost(b) || s.used.takeover) return;
  modal(
    'Firmenübernahme',
    '<p>Übernimm einen kleineren fiktiven Wettbewerber derselben Branche. Du erhältst einen Standort, drei zusätzliche Mitarbeiter und einen Nachfragevorteil.</p>' +
      metric('Kaufpreis', fmt(takeoverCost(b))) +
      btn('Übernehmen', 'takeover()', 'primary'),
  );
}
function takeover() {
  const b = s.company;
  if (!b || s.age < 18 || b.sites >= 500 || b.cash < takeoverCost(b) || s.used.takeover) return;
  b.cash -= takeoverCost(b);
  b.sites++;
  b.employees = Math.min(b.sites * 20, b.employees + 3);
  b.demand = clamp(b.demand + 7, 40, 95);
  s.used.takeover = 1;
  addLog(s, b.name + ' übernimmt einen Wettbewerber.', 'Unternehmen', 'good');
  forceClose();
  finish('Übernahme abgeschlossen.');
}
function ipoModal() {
  const b = s.company;
  if (!b || s.age < 18 || b.listed || b.years < 3 || b.lastFundAge === s.age || b.share < 1250) return;
  const offers = investorQuote(b, 20);
  if (!offers) {
    toast('Nicht genügend freie Anteile.');
    return;
  }
  const o = offers[1];
  b.offers = [{ ...o, name: 'Öffentliche Anteilseigner' }];
  b.offerAge = s.age;
  modal(
    'Börsengang · Aktiengesellschaft',
    '<p>Im Spiel werden 20% der Firma als neue Aktien ausgegeben. Die Kapitaleinlage bleibt im Unternehmen. Alle bisherigen Anteile werden verwässert.</p>' +
      metric('Neues Firmenkapital', fmt(o.amount)) +
      metric('Dein Anteil danach', ((b.share * 0.8) / 100).toFixed(1) + '%') +
      btn('Börsengang bestätigen', 'completeIPO()', 'primary'),
  );
}
function completeIPO() {
  const b = s.company;
  if (
    !b ||
    s.age < 18 ||
    b.listed ||
    b.lastFundAge === s.age ||
    b.offerAge !== s.age ||
    b.offers[0]?.name !== 'Öffentliche Anteilseigner' ||
    b.share < 1250 ||
    b.years < 3
  )
    return;
  acceptInvestor(0);
  if (b.lastFundAge === s.age) {
    b.listed = true;
    addLog(s, b.name + ' wird zur börsennotierten Aktiengesellschaft.', 'Unternehmen', 'good');
    finish('Börsengang abgeschlossen.');
  }
}
const BASE_POL = politicsView;
const GAME_LAWS = [
  'Bildung ausbauen',
  'Öffentlichen Nahverkehr stärken',
  'Digitalisierung fördern',
  'Wohnungsbau unterstützen',
  'Umweltschutz verbessern',
];
function ensureSeats() {
  const g = s.gov;
  if (g.seatParty !== s.politics.party || g.seatRank !== s.politics.rank || !g.seats) {
    const total = 100,
      own = clamp(Math.round(s.politics.support * 0.55 + 10), 22, 48);
    let rest = total - own;
    g.seats = {};
    let others = PARTIES.filter((p) => p.id !== s.politics.party);
    others.forEach((p, i) => {
      const count =
        i === others.length - 1 ? rest : Math.max(1, Math.floor(rest / (others.length - i)) + rand(-3, 3));
      g.seats[p.id] = count;
      rest -= count;
    });
    g.seats[s.politics.party] = own;
    g.seatParty = s.politics.party;
    g.seatRank = s.politics.rank;
    g.coalition = [];
  }
  return g.seats;
}
politicsView = function () {
  if (tab === 'govern' && s.politics.rank >= 2) return governmentPage();
  const html = BASE_POL();
  return s.politics.rank >= 2
    ? html +
        '<div class="card"><h2>🏛️ Parlament & Regierung</h2>' +
        btn('Parlament öffnen', "go('politics','govern')", 'primary') +
        '</div>'
    : html;
};
function governmentPage() {
  const seats = ensureSeats(),
    g = s.gov;
  const sum = g.coalition.reduce((n, id) => n + (seats[id] || 0), 0);
  return (
    heading('Parlament', 'Fiktive Parteien und Abstimmungen im Spiel.') +
    btn('Zur Politik', "go('politics')") +
    '<div class="card"><h2>Sitzverteilung · 100 Sitze</h2>' +
    PARTIES.map((p) => meter(p.name + ' · ' + (seats[p.id] || 0) + ' Sitze', seats[p.id] || 0)).join('') +
    '<p>Koalition: ' +
    (g.coalition.map((id) => PARTIES.find((p) => p.id === id)?.short).join(' + ') || 'Noch keine') +
    ' · ' +
    sum +
    ' Sitze</p>' +
    btn('Koalition verhandeln', 'coalitionModal()', 'primary', s.politics.rank < 4 || !!s.used.coalition) +
    meter('Politische Stabilität', g.stability) +
    btn('Krise durch Gespräche lösen', 'resolveCrisis()', 'secondary', g.stability >= 75 || !!s.used.crisis) +
    '</div><div class="card"><h2>Gesetzesvorschläge</h2>' +
    GAME_LAWS.map(
      (law, i) =>
        '<div class="detail-card"><b>' +
        law +
        '</b>' +
        btn(
          'Abstimmen',
          'voteGameLaw(' + i + ')',
          'primary',
          !!s.used['law' + i] || g.laws.some((l) => l.i === i && l.passed),
        ) +
        '</div>',
    ).join('') +
    '</div><div class="card"><h2>Abstimmungsverlauf</h2>' +
    (g.laws.length
      ? g.laws
          .slice(0, 20)
          .map(
            (l) =>
              '<p>' +
              esc(GAME_LAWS[l.i]) +
              ' · ' +
              l.yes +
              ' Ja / ' +
              (100 - l.yes) +
              ' Nein · ' +
              (l.passed ? 'Angenommen' : 'Abgelehnt') +
              '</p>',
          )
          .join('')
      : '<p>Noch keine Abstimmungen.</p>') +
    '</div>'
  );
}
function coalitionModal() {
  if (s.politics.rank < 4 || s.used.coalition) return;
  const seats = ensureSeats();
  modal(
    'Koalition bilden',
    '<p>Wähle zusätzliche Parteien, um mindestens 51 der 100 Sitze zu vereinen.</p><p>Deine Partei: ' +
      seats[s.politics.party] +
      ' Sitze</p>' +
      PARTIES.filter((p) => p.id !== s.politics.party)
        .map(
          (p) =>
            '<label class="coalition-option"><input id="coal-' +
            p.id +
            '" type="checkbox"> ' +
            p.name +
            ' (' +
            seats[p.id] +
            ')</label>',
        )
        .join('') +
      btn('Verhandlungen abschließen', 'makeCoalition()', 'primary'),
  );
}
function makeCoalition() {
  if (s.politics.rank < 4 || s.used.coalition) return;
  const seats = ensureSeats(),
    ids = [
      s.politics.party,
      ...PARTIES.filter((p) => p.id !== s.politics.party && $('#coal-' + p.id)?.checked).map((p) => p.id),
    ],
    total = ids.reduce((n, id) => n + seats[id], 0);
  if (total < 51) {
    toast('Es fehlen Sitze für die Mehrheit.');
    return;
  }
  s.gov.coalition = ids;
  s.gov.stability = clamp(88 - (ids.length - 2) * 12);
  s.used.coalition = 1;
  addLog(s, 'Du bildest eine Koalition mit ' + total + ' Parlamentssitzen.', 'Politik', 'good');
  forceClose();
  finish('Koalition gebildet.');
}
function voteGameLaw(i) {
  if (
    s.politics.rank < 2 ||
    !GAME_LAWS[i] ||
    s.used['law' + i] ||
    s.gov.laws.some((l) => l.i === i && l.passed)
  )
    return;
  const seats = ensureSeats(),
    g = s.gov;
  let yes = 0;
  for (const p of PARTIES) {
    const support =
      p.id === s.politics.party ? 1 : g.coalition.includes(p.id) ? g.stability / 100 : rand(5, 70) / 100;
    yes += Math.round(seats[p.id] * support);
  }
  const passed = yes >= 51;
  g.laws.unshift({ i, yes, passed, year: birthYear(s) });
  s.used['law' + i] = 1;
  s.politics.support = clamp(s.politics.support + (passed ? 3 : -2));
  addLog(
    s,
    GAME_LAWS[i] + ': ' + yes + ' Ja-Stimmen · ' + (passed ? 'Gesetz angenommen' : 'Gesetz abgelehnt') + '.',
    'Politik',
    passed ? 'good' : 'bad',
  );
  finish();
  modal(
    'Abstimmungsergebnis',
    metric('Ja', yes) +
      metric('Nein', 100 - yes) +
      '<p>' +
      (passed ? 'Das Gesetz wurde angenommen.' : 'Der Antrag fand keine Mehrheit.') +
      '</p>' +
      btn('Weiter', 'closeModal()', 'primary'),
  );
}
function resolveCrisis() {
  if (s.politics.rank < 2 || s.used.crisis) return;
  s.used.crisis = 1;
  s.gov.stability = clamp(s.gov.stability + 20);
  addLog(s, 'Du stabilisierst die politische Zusammenarbeit durch Verhandlungen.', 'Politik', 'good');
  finish();
}
const SLOT_KEY = 'lebensmanager-slots-v10';
function readSlots() {
  try {
    const arr = JSON.parse(localStorage.getItem(SLOT_KEY));
    return Array.isArray(arr) ? Array.from({ length: 3 }, (_, i) => arr[i] || null) : [null, null, null];
  } catch (e) {
    return [null, null, null];
  }
}
function slotModal() {
  const slots = readSlots();
  modal(
    'Spielstände',
    '<p>Dein aktives Leben speichert sich weiterhin automatisch. Hier kannst du drei zusätzliche manuelle Spielstände anlegen und jederzeit laden.</p>' +
      slots
        .map(
          (b, i) =>
            '<div class="detail-card"><h3>Spielstand ' +
            (i + 1) +
            '</h3><p>' +
            (b ? esc(b.name) + ' · ' + b.age + ' Jahre · Generation ' + (b.generation || 1) : 'Noch leer') +
            '</p><div class="button-row">' +
            btn(b ? 'Überschreiben' : 'Aktives Leben speichern', 'confirmSlot(' + i + ')', 'primary', !s) +
            btn('Laden', 'confirmLoadSlot(' + i + ')', 'secondary', !b) +
            '</div></div>',
        )
        .join('') +
      btn('Zurück', 'settingsModal()'),
  );
}
function confirmSlot(i) {
  if (!s || i < 0 || i > 2) return;
  const slots = readSlots();
  if (!slots[i]) {
    saveSlot(i);
    return;
  }
  modal(
    'Spielstand ersetzen?',
    '<p>Spielstand ' +
      (i + 1) +
      ' wird durch dein aktuelles Leben ersetzt.</p>' +
      btn('Überschreiben', 'saveSlot(' + i + ')', 'danger') +
      btn('Abbrechen', 'slotModal()'),
  );
}
function saveSlot(i) {
  if (!s || i < 0 || i > 2) return;
  try {
    const slots = readSlots();
    slots[i] = s;
    localStorage.setItem(SLOT_KEY, JSON.stringify(slots));
    toast('Spielstand gespeichert.');
    slotModal();
  } catch (e) {
    toast('Speichern fehlgeschlagen.');
  }
}
function confirmLoadSlot(i) {
  const b = readSlots()[i];
  if (!b) return;
  modal(
    'Spielstand laden?',
    '<p>' +
      esc(b.name) +
      ' · ' +
      b.age +
      ' Jahre. Dein aktives Leben wird vor dem Wechsel als Sicherung gespeichert.</p>' +
      btn('Laden', 'loadSlot(' + i + ')', 'primary') +
      btn('Abbrechen', 'slotModal()'),
  );
}
function loadSlot(i) {
  try {
    const b = readSlots()[i];
    if (!b || b.version !== 3 || !COUNTRIES[b.country] || !Array.isArray(b.family)) return;
    if (s) localStorage.setItem(BACKUP_KEY, JSON.stringify(s));
    ensureLife(b);
    s = b;
    view = 'home';
    tab = '';
    shellMounted = false;
    journalLimit = 45;
    journalFilter = 'all';
    forceClose();
    finish('Spielstand geladen.');
  } catch (e) {
    toast('Spielstand konnte nicht geladen werden.');
  }
}
function difficultyModal() {
  modal(
    'Schwierigkeit',
    '<p>Beeinflusst die Schwankungen der fiktiven Börse, Inflation und zufällige Gesundheitsereignisse.</p>' +
      [
        ['easy', 'Entspannt'],
        ['normal', 'Normal'],
        ['hard', 'Anspruchsvoll'],
      ]
        .map(([k, n]) =>
          btn(
            n + (s.difficulty === k ? ' ✓' : ''),
            "setDifficulty('" + k + "')",
            s.difficulty === k ? 'primary' : 'secondary',
          ),
        )
        .join('') +
      btn('Zurück', 'settingsModal()'),
  );
}
function setDifficulty(k) {
  if (!['easy', 'normal', 'hard'].includes(k)) return;
  s.difficulty = k;
  save();
  toast('Schwierigkeit gespeichert.');
  difficultyModal();
}
