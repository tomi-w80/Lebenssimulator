/* V23 | A portfolio of actual businesses, independent accounts and inheritance. */
BUSINESS_INDUSTRIES.push({
  id: 'property23',
  name: 'Immobiliengesellschaft',
  icon: '🏘️',
  min: 100000,
  site: 35000,
  wage: 35000,
  cap: 160,
  unit: 'Verträge',
  price: 1800,
  cost: 420,
  products: ['Hausverwaltung', 'Vermietungsservice', 'Immobilienvermittlung', 'Sanierungsservice'],
});
function holding23(l) {
  return (l.holding23 ??= { name: '', companies: [], history: [] });
}
const companies23 = (l) => [...(l.company ? [l.company] : []), ...(l.holding23?.companies || [])];
const valueCompany23 = (l, b) => companyValue({ ...l, company: b });
const stake23 = (l, b) => Math.max(0, Math.round((valueCompany23(l, b) * b.share) / 10000));
const holdingValue23 = (l) => (l.holding23?.companies || []).reduce((n, b) => n + stake23(l, b), 0);
const netBase23 = netWorth;
netWorth = function (l) {
  return netBase23(l) + holdingValue23(l);
};
const financeBase23 = financeSnapshot;
financeSnapshot = function (l) {
  const f = financeBase23(l);
  f.total += holdingValue23(l);
  f.netWorth = netWorth(l);
  return f;
};
const holdingEnsureBase23 = ensureLife;
ensureLife = function (l) {
  holdingEnsureBase23(l);
  if (l) holding23(l);
};
function canFound23(l) {
  return !!(l?.alive && l.age >= 18 && !l.royal && companies23(l).length < 10);
}
function canManage23(l) {
  return !!(
    l?.alive &&
    l.age >= 18 &&
    !l.royal &&
    !l.job &&
    !l.study &&
    !l.retired &&
    !l.politics.paid &&
    l.politics.rank < 2
  );
}
function holdingMenu23() {
  const h = holding23(s),
    list = companies23(s),
    total = list.reduce((n, b) => n + stake23(s, b), 0);
  modal(
    'Unternehmen & Holding',
    simpleMetrics([
      ['Firmen', list.length + ' / 10'],
      ['Dein Anteilsvermögen', fmt(total)],
      ['Konzernname', h.name || 'Einzelbeteiligungen'],
      ['Jahresumsatz', fmt(list.reduce((n, b) => n + (b.reports[0]?.revenue || 0), 0))],
    ]) +
      simpleGroup(
        'Unternehmen',
        list.map((b) =>
          simpleItem(
            industryOf(b).icon,
            b.name,
            (b === s.company ? 'Aktiv geleitet' : 'Geschäftsführung angestellt') +
              ' · ' +
              fmt(stake23(s, b)) +
              ' Anteilswert',
            'holdingFirm23(' + JSON.stringify(b.id) + ')',
          ),
        ),
      ) +
      simpleGroup('Konzernverwaltung', [
        simpleItem(
          '➕',
          'Weitere Firma gründen',
          'Neue Tochterfirma mit eigener Kasse und Produkten',
          'holdingSector23()',
          !canFound23(s),
        ),
        simpleItem(
          '🏢',
          'Holding benennen',
          'Bündele deine Beteiligungen unter einem Konzernnamen',
          'holdingNameModal23()',
          s.age < 18 || !list.length,
        ),
        simpleItem(
          '🏘️',
          'Immobilienportfolio',
          'Mietverträge und Rendite',
          'rentalPortfolio23()',
          s.age < 18,
        ),
      ]) +
      btn('Schließen', 'closeModal()'),
  );
}
function holdingNameModal23() {
  if (s.age < 18 || !companies23(s).length) return;
  modal(
    'Konzernname',
    '<div class="field"><label>Name der Holding</label><input id="holdingName23" maxlength="45" value="' +
      esc(holding23(s).name || s.name.split(' ').pop() + ' Holding') +
      '"></div>' +
      btn('Speichern', 'saveHoldingName23()', 'primary'),
  );
}
function saveHoldingName23() {
  const n = $('#holdingName23')?.value.trim().slice(0, 45);
  if (!s.alive || s.age < 18 || !n || !companies23(s).length) return;
  holding23(s).name = n;
  addLog(s, 'Du gründest die Unternehmensgruppe ' + n + '.', 'Unternehmen', 'good');
  forceClose();
  finish();
  holdingMenu23();
}
function holdingSector23() {
  if (!canFound23(s)) return;
  modal(
    'Weitere Firma gründen',
    simpleGroup(
      'Branchen',
      BUSINESS_INDUSTRIES.map((d) =>
        simpleItem(
          d.icon,
          d.name,
          fmt(price(s, d.min)) + ' Startkapital · ' + d.products.slice(0, 2).join(', '),
          'holdingFoundModal23(' + JSON.stringify(d.id) + ')',
          s.cash < price(s, d.min),
        ),
      ),
    ) + btn('Zurück', 'holdingMenu23()'),
  );
}
function holdingFoundModal23(k) {
  const d = BUSINESS_INDUSTRIES.find((x) => x.id === k);
  if (!d || !canFound23(s)) return;
  const min = price(s, d.min);
  modal(
    'Gründung: ' + d.name,
    '<div class="field"><label>Firmenname</label><input id="holdingFirmName23" maxlength="45" value="' +
      esc(s.name.split(' ').pop() + ' ' + d.name.split(' ')[0]) +
      '"></div><div class="field"><label>Eigenkapital (mindestens ' +
      fmt(min) +
      ')</label><input id="holdingCapital23" type="number" min="' +
      min +
      '" value="' +
      Math.min(s.cash, min * 2) +
      '"></div><p>Die Firma wird mit einem Standort, einem Produkt und drei Mitarbeitenden gegründet. Der Betrieb läuft jedes Jahr; Verluste können zur Insolvenz führen.</p>' +
      btn('Firma gründen', 'holdingFoundClick23(' + JSON.stringify(k) + ')', 'primary', s.cash < min),
  );
}
function holdingFound23(l, k, name, capital) {
  const d = BUSINESS_INDUSTRIES.find((x) => x.id === k);
  capital = Math.round(Number(capital));
  name = String(name || '')
    .trim()
    .slice(0, 45);
  if (
    !canFound23(l) ||
    !d ||
    !name ||
    !Number.isFinite(capital) ||
    capital < price(l, d.min) ||
    capital > l.cash ||
    companies23(l).some((b) => b.name === name)
  )
    return false;
  spend(l, capital, 'Eigenkapital · ' + name);
  const b = {
    id: id(),
    name,
    industry: k,
    cash: capital - price(l, d.site),
    sites: 1,
    employees: 3,
    wage: salary(l, d.wage),
    ceoPay: Math.min(salary(l, 36000), Math.round(capital * 0.4)),
    share: 10000,
    morale: 75,
    performance: 68,
    demand: 72,
    products: [newBusinessProduct(l, d, d.products[0], d.products[0])],
    investors: [],
    reports: [],
    years: 0,
    lastFundAge: -1,
    offerAge: -1,
    offers: [],
    teamAge: -1,
    bonusAge: -1,
    advisorAge: -1,
  };
  holding23(l).companies.push(b);
  addLog(l, 'Du gründest ' + name + ' als weitere Firma.', 'Unternehmen', 'good');
  return b;
}
function holdingFoundClick23(k) {
  if (!holdingFound23(s, k, $('#holdingFirmName23')?.value, $('#holdingCapital23')?.value)) {
    toast('Prüfe den Namen und das Startkapital.');
    return;
  }
  forceClose();
  finish('Firma gegründet.');
  holdingMenu23();
}
function holdingFirm23(bid) {
  const b = companies23(s).find((x) => x.id === bid);
  if (!b) return;
  modal(
    b.name,
    simpleMetrics([
      ['Firmenkasse', fmt(b.cash)],
      ['Eigener Anteil', b.share / 100 + ' %'],
      ['Firmenwert', fmt(valueCompany23(s, b))],
      ['Letzter Gewinn', fmt(b.reports[0]?.profit || 0)],
      ['Mitarbeiter', b.employees],
      ['Standorte', b.sites],
    ]) +
      simpleGroup('Verwaltung', [
        simpleItem(
          '💼',
          'Firma aktiv verwalten',
          'Wechsle zu Produkten, Team, Kapital & Investoren',
          'activateFirm23(' + JSON.stringify(b.id) + ')',
          !canManage23(s),
        ),
        simpleItem(
          '💶',
          'Gewinnausschüttung',
          'Ausschüttbare Gewinne auf das Privatkonto',
          'holdingDividend23(' + JSON.stringify(b.id) + ')',
          s.age < 18 || b.bonusAge === s.age || !availableDividend(b),
        ),
        simpleItem(
          '📜',
          'Jahresberichte',
          'Umsatz, Gewinn und Firmenkasse',
          'holdingReports23(' + JSON.stringify(b.id) + ')',
        ),
        simpleItem(
          '💰',
          'Anteile verkaufen',
          'Verkauf zum geschätzten Anteilswert abzüglich Spielgebühr',
          'holdingSellConfirm23(' + JSON.stringify(b.id) + ')',
          s.age < 18 || b.years < 1,
        ),
      ]) +
      btn('Zurück', 'holdingMenu23()'),
  );
}
function activateFirm23(bid) {
  if (!canManage23(s)) return;
  const h = holding23(s);
  if (s.company?.id !== bid) {
    const i = h.companies.findIndex((b) => b.id === bid);
    if (i < 0) return;
    const b = h.companies.splice(i, 1)[0];
    if (s.company) h.companies.push(s.company);
    s.company = b;
  }
  forceClose();
  go('career', 'company');
  finish();
}
function holdingDividend23(bid) {
  const b = companies23(s).find((x) => x.id === bid);
  if (!b || !s.alive || s.age < 18 || b.bonusAge === s.age) return;
  const n = availableDividend(b);
  if (!n) return;
  b.cash -= n;
  b.bonusAge = s.age;
  earn(s, Math.round(((n * b.share) / 10000) * 0.75), 'Gewinnausschüttung · ' + b.name);
  forceClose();
  finish();
  holdingFirm23(bid);
}
function holdingReports23(bid) {
  const b = companies23(s).find((x) => x.id === bid);
  if (!b) return;
  modal(
    'Jahresberichte · ' + b.name,
    simpleGroup(
      '',
      b.reports
        .slice(0, 15)
        .map(
          (r) =>
            '<div class="detail-card"><b>' +
            r.year +
            '</b><p>Umsatz ' +
            fmt(r.revenue) +
            ' · Gewinn ' +
            fmt(r.profit) +
            ' · Kasse ' +
            fmt(r.cash) +
            '</p></div>',
        ),
    ) + btn('Zurück', 'holdingFirm23(' + JSON.stringify(bid) + ')'),
  );
}
function holdingSellConfirm23(bid) {
  const b = companies23(s).find((x) => x.id === bid);
  if (!b || s.age < 18 || b.years < 1) return;
  modal(
    'Anteile verkaufen?',
    '<p>Du erhältst ' +
      fmt(Math.round(stake23(s, b) * 0.94)) +
      '. Die Firma wird aus deinem Portfolio entfernt.</p>' +
      btn('Verkaufen', 'holdingSell23(' + JSON.stringify(bid) + ')', 'danger') +
      btn('Abbrechen', 'holdingFirm23(' + JSON.stringify(bid) + ')'),
  );
}
function holdingSell23(bid) {
  const b = companies23(s).find((x) => x.id === bid);
  if (!b || s.age < 18 || b.years < 1 || !s.alive) return;
  const value = Math.round(stake23(s, b) * 0.94);
  if (s.company === b) s.company = null;
  else holding23(s).companies = holding23(s).companies.filter((x) => x !== b);
  earn(s, value, 'Unternehmensverkauf · ' + b.name);
  s.companyArchive.unshift({
    name: b.name,
    industry: b.industry,
    year: birthYear(s),
    outcome: 'Verkauft',
    value,
    reports: b.reports,
  });
  forceClose();
  finish();
  holdingMenu23();
}
function passiveYear23(l) {
  const h = holding23(l),
    survivors = [];
  for (const b of h.companies) {
    const f = projectCompany(l, b, (rand(87, 113) / 100) * cycleV11(l).demand);
    b.cash += f.profit;
    b.years++;
    b.performance = clamp(b.performance + (f.profit > 0 ? 4 : -6));
    b.morale = clamp(b.morale + rand(-3, 4));
    b.demand = clamp(b.demand + rand(-6, 6), 40, 95);
    b.products.forEach((p) => {
      const x = f.products.find((r) => r.id === p.id);
      p.sales = x.sold;
      p.produced = x.produced;
      p.revenue = x.revenue;
      p.profit = x.profit;
      p.customer = clamp(p.customer + rand(-3, 3));
    });
    b.reports.unshift({
      ...f,
      year: birthYear(l),
      age: l.age,
      cash: b.cash,
      employees: b.employees,
      sites: b.sites,
    });
    b.reports = b.reports.slice(0, 80);
    if (b.cash < 0) {
      l.companyArchive.unshift({
        name: b.name,
        industry: b.industry,
        year: birthYear(l),
        outcome: 'Insolvenz',
        value: 0,
        reports: b.reports,
      });
      addLog(l, b.name + ' ist insolvent. Dein Privatvermögen haftet im Spiel nicht.', 'Unternehmen', 'bad');
    } else {
      survivors.push(b);
      addLog(
        l,
        b.name + ' · Jahresumsatz ' + money(l, f.revenue) + ' · Ergebnis ' + money(l, f.profit) + '.',
        'Unternehmen',
        f.profit >= 0 ? 'good' : 'bad',
      );
    }
  }
  h.companies = survivors;
}
function rentalPortfolio23() {
  const houses = s.assets.filter((a) => a.kind === 'house'),
    leased = houses.filter((a) => a.rental && s.homeAsset !== a.id);
  modal(
    'Immobilienportfolio',
    simpleMetrics([
      ['Immobilien', houses.length],
      ['Vermietet', leased.length],
      ['Jahresmiete', fmt(leased.reduce((n, a) => n + (a.lastRent || 0), 0))],
      ['Immobilienwert', fmt(houses.reduce((n, a) => n + a.value, 0))],
    ]) +
      simpleGroup(
        'Objekte',
        houses.map((a) =>
          simpleItem(
            '🏠',
            a.name,
            (a.rental ? 'Vermietet' : 'Frei') +
              ' · ' +
              (a.rentalStrategy23 === 'premium'
                ? 'Premium'
                : a.rentalStrategy23 === 'stable'
                  ? 'Langfristig'
                  : 'Standard') +
              ' · ' +
              fmt(a.value),
            'rentalObject23(' + JSON.stringify(a.id) + ')',
          ),
        ),
      ) +
      btn('Immobilien kaufen', 'forceClose();go("money","shop")', 'primary', s.age < 18) +
      btn('Schließen', 'closeModal()'),
  );
}
function rentalObject23(aid) {
  const a = s.assets.find((x) => x.id === aid && x.kind === 'house');
  if (!a) return;
  modal(
    a.name,
    simpleGroup('Vermietung & Sanierung', [
      simpleItem(
        '🔑',
        a.rental ? 'Mietvertrag beenden' : 'Vermieten',
        'Mietstatus ändern',
        'rentalToggle23(' + JSON.stringify(aid) + ')',
        s.age < 18 || s.homeAsset === aid,
      ),
      simpleItem(
        '🛠️',
        'Renovieren',
        'Wertsteigerung und Instandhaltung',
        'renovationModal(' + JSON.stringify(aid) + ')',
        s.age < 18 || a.renovatedAge === s.age,
      ),
      ...['stable', 'standard', 'premium'].map((k, i) =>
        simpleItem(
          '📊',
          ['Langfristig vermieten', 'Standardvermietung', 'Premiumvermietung'][i],
          [
            'Weniger Miete, dafür geringerer Leerstand',
            'Ausgewogenes Mietmodell',
            'Höhere Miete, höheres Leerstandsrisiko',
          ][i],
          'rentalStrategy23(' + JSON.stringify(aid) + ',' + JSON.stringify(k) + ')',
          s.age < 18 || !a.rental,
        ),
      ),
    ]) + btn('Zurück', 'rentalPortfolio23()'),
  );
}
function rentalToggle23(aid) {
  toggleRental(aid);
  rentalObject23(aid);
}
function rentalStrategy23(aid, k) {
  const a = s.assets.find((x) => x.id === aid && x.kind === 'house');
  if (!a || s.age < 18 || !a.rental || !['stable', 'standard', 'premium'].includes(k)) return;
  a.rentalStrategy23 = k;
  save();
  rentalObject23(aid);
}
function rentalAdjust23(l) {
  for (const a of l.assets) {
    if (
      !a.rental ||
      a.kind !== 'house' ||
      l.homeAsset === a.id ||
      !a.lastRent ||
      !a.rentalStrategy23 ||
      a.rentalStrategy23 === 'standard'
    )
      continue;
    const multiplier = a.rentalStrategy23 === 'stable' ? 0.94 : rand(0, 100) < 24 ? 0.45 : 1.28;
    const next = Math.round(a.lastRent * multiplier),
      difference = next - a.lastRent;
    if (difference > 0) earn(l, difference, 'Mietanpassung · ' + a.name);
    else if (difference < 0) spend(l, -difference, 'Leerstand / Mietnachlass · ' + a.name);
    a.lastRent = next;
  }
}
const holdingYearBase23 = yearAdvance;
yearAdvance = function (l, opts) {
  const age = l.age;
  holdingYearBase23(l, opts);
  if (l.alive && age < l.age) {
    passiveYear23(l);
    rentalAdjust23(l);
    settleShortfallV11(l);
    const h = l.history.at(-1);
    if (h?.age === l.age) {
      h.cash = l.cash;
      h.wealth = netWorth(l);
    }
  }
};
const holdingContinueBase23 = continueChild;
continueChild = function (pid) {
  const old = s,
    f = old && !old.alive ? inheritanceFraction(old, pid) : 0,
    companies = old?.holding23?.companies || [],
    name = old?.holding23?.name || '';
  holdingContinueBase23(pid);
  if (s === old || !f || !companies.length) return;
  const h = holding23(s);
  h.name = name;
  for (const b of companies) {
    const v = valueCompany23(old, b);
    if (v <= 0) continue;
    const share = Math.max(0, Math.min(Math.floor(b.share * f), Math.floor((s.cash * 10000) / v)));
    if (!share) continue;
    const copy = JSON.parse(JSON.stringify(b));
    const other = copy.share - share;
    copy.share = share;
    if (other) copy.investors.push({ name: 'Erbengemeinschaft', capital: 0, share: other });
    copy.bonusAge = -1;
    copy.offerAge = -1;
    copy.offers = [];
    copy.lastFundAge = s.age;
    s.cash -= Math.round((v * share) / 10000);
    h.companies.push(copy);
  }
  addLog(
    s,
    'Du übernimmst Beteiligungen aus ' + (name || 'dem Familienunternehmen') + '.',
    'Generation',
    'good',
  );
  s.history = [{ age: s.age, cash: s.cash, wealth: netWorth(s) }];
  finish();
};
const holdingCareerBase23 = simpleCareer;
simpleCareer = function () {
  return (
    holdingCareerBase23() +
    (!s.royal || companies23(s).length
      ? simpleGroup(
          'Unternehmensgruppe',
          simpleItem(
            '🏢',
            'Unternehmen & Holding',
            companies23(s).length + ' Firmen · ' + fmt(companies23(s).reduce((n, b) => n + stake23(s, b), 0)),
            'holdingMenu23()',
            s.age < 18 && !companies23(s).length,
          ),
        )
      : '')
  );
};
const holdingMoneyBase23 = simpleMoney;
simpleMoney = function () {
  return (
    holdingMoneyBase23() +
    simpleGroup('Portfolio', [
      simpleItem(
        '🏢',
        'Unternehmen & Holding',
        companies23(s).length + ' Firmen',
        'holdingMenu23()',
        s.age < 18 && !companies23(s).length,
      ),
      simpleItem(
        '🏘️',
        'Immobilienportfolio',
        'Mietmodelle, Objekte und jährliche Einnahmen',
        'rentalPortfolio23()',
        s.age < 18,
      ),
    ])
  );
};
const holdingMoneyDetail23 = moneyView;
moneyView = function () {
  return (
    holdingMoneyDetail23() +
    (!tab || ['overview', 'rentals', 'assets'].includes(tab)
      ? simpleGroup('Portfolio', [
          simpleItem('🏢', 'Unternehmen & Holding', 'Alle Beteiligungen verwalten', 'holdingMenu23()'),
          simpleItem('🏘️', 'Immobilienportfolio', 'Mietobjekte verwalten', 'rentalPortfolio23()'),
        ])
      : '')
  );
};
const holdingCareerDetail23 = careerView;
careerView = function () {
  return (
    holdingCareerDetail23() +
    (!tab || ['current', 'company'].includes(tab)
      ? simpleGroup(
          'Unternehmensgruppe',
          simpleItem(
            '🏢',
            'Unternehmen & Holding',
            'Mehrere Firmen verwalten',
            'holdingMenu23()',
            s.age < 18 && !companies23(s).length,
          ),
        )
      : '')
  );
};
