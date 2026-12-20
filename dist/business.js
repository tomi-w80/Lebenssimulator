/* Business simulation — fictional prices, independent company accounting. */
const BUSINESS_INDUSTRIES = [
  {
    id: 'restaurant',
    name: 'Restaurant & Café',
    icon: '🍽️',
    min: 22000,
    site: 10000,
    wage: 30000,
    cap: 8000,
    unit: 'Gerichte',
    price: 16,
    cost: 5,
    products: ['Restaurantmenü', 'Frühstück', 'Dessert', 'Mittagsangebot', 'Café-Spezialität'],
  },
  {
    id: 'food',
    name: 'Lebensmittel',
    icon: '🥐',
    min: 18000,
    site: 8000,
    wage: 29000,
    cap: 24000,
    unit: 'Packungen',
    price: 5.5,
    cost: 1.9,
    products: ['Backwaren', 'Müsli', 'Schokolade', 'Fertiggerichte', 'Aufstrich'],
  },
  {
    id: 'brewery',
    name: 'Brauerei & Getränke',
    icon: '🏭',
    min: 55000,
    site: 30000,
    wage: 34000,
    cap: 65000,
    unit: 'Flaschen',
    price: 2.5,
    cost: 0.95,
    products: ['Pils', 'Hefeweizen', 'Lager', 'Apfelschorle', 'Alkoholfreies Bier', 'Limonade'],
  },
  {
    id: 'beauty',
    name: 'Kosmetik & Körperpflege',
    icon: '🧴',
    min: 26000,
    site: 12000,
    wage: 32000,
    cap: 18000,
    unit: 'Stück',
    price: 12,
    cost: 4,
    products: ['Shampoo', 'Seife', 'Hautcreme', 'Duschgel', 'Parfüm'],
  },
  {
    id: 'accessories',
    name: 'Schmuck & Accessoires',
    icon: '🎀',
    min: 15000,
    site: 6000,
    wage: 28000,
    cap: 17000,
    unit: 'Stück',
    price: 9,
    cost: 2.5,
    products: ['Haarspangen', 'Armbänder', 'Taschen', 'Haargummis', 'Modeschmuck'],
  },
  {
    id: 'fashion',
    name: 'Mode & Textilien',
    icon: '👕',
    min: 30000,
    site: 15000,
    wage: 32000,
    cap: 5000,
    unit: 'Stück',
    price: 38,
    cost: 12,
    products: ['T-Shirt', 'Jacke', 'Hose', 'Schuhe', 'Sportbekleidung'],
  },
  {
    id: 'tech',
    name: 'Software & IT',
    icon: '💻',
    min: 30000,
    site: 12000,
    wage: 52000,
    cap: 380,
    unit: 'Lizenzen',
    price: 360,
    cost: 30,
    products: ['Software-Abo', 'Lern-App', 'Bürosoftware', 'Cloud-Dienst', 'Software-Lizenz'],
  },
  {
    id: 'electronics',
    name: 'Elektronik',
    icon: '🔌',
    min: 80000,
    site: 45000,
    wage: 42000,
    cap: 2100,
    unit: 'Geräte',
    price: 145,
    cost: 75,
    products: ['Kopfhörer', 'Lautsprecher', 'Smartwatch', 'Computerzubehör', 'Smartphone'],
  },
  {
    id: 'logistics',
    name: 'Logistik & Transport',
    icon: '🚚',
    min: 55000,
    site: 28000,
    wage: 34000,
    cap: 3500,
    unit: 'Aufträge',
    price: 52,
    cost: 15,
    products: ['Paketversand', 'Expresslieferung', 'Umzugsservice', 'Lagerlogistik'],
  },
  {
    id: 'construction',
    name: 'Bau & Immobilien',
    icon: '🏗️',
    min: 90000,
    site: 45000,
    wage: 40000,
    cap: 90,
    unit: 'Aufträge',
    price: 2700,
    cost: 1100,
    products: ['Renovierung', 'Innenausbau', 'Gartenbau', 'Facility-Service'],
  },
  {
    id: 'energy',
    name: 'Energie & Umwelttechnik',
    icon: '☀️',
    min: 120000,
    site: 65000,
    wage: 45000,
    cap: 250,
    unit: 'Anlagen',
    price: 1400,
    cost: 600,
    products: ['Solarmodule', 'Energiemanagement', 'Wärmepumpen-Service', 'Speichertechnik'],
  },
  {
    id: 'gaming',
    name: 'Games & Medien',
    icon: '🎮',
    min: 20000,
    site: 9000,
    wage: 40000,
    cap: 14000,
    unit: 'Verkäufe',
    price: 14,
    cost: 2.5,
    products: ['Simulationsspiel', 'Puzzlespiel', 'Abenteuerspiel', 'Musik-App', 'Lernspiel'],
  },
];
const PREMIUM_JOBS = [
  {
    id: 'corporatelaw',
    name: 'Wirtschaftsanwalt/-anwältin',
    icon: '⚖️',
    salary: 125000,
    requires: ['law'],
    minYears: 3,
    levels: ['Associate', 'Senior Associate', 'Partner/in', 'Managing Partner'],
  },
  {
    id: 'investmentbank',
    name: 'Investmentbanker/in',
    icon: '📈',
    salary: 115000,
    requires: ['economy'],
    levels: ['Analyst/in', 'Associate', 'Direktor/in', 'Managing Director'],
  },
  {
    id: 'surgeon',
    name: 'Spezialisierte/r Chirurg/in',
    icon: '🩺',
    salary: 155000,
    requires: ['medicine'],
    minYears: 4,
    levels: ['Facharzt/-ärztin', 'Oberarzt/-ärztin', 'Chefarzt/-ärztin'],
  },
  {
    id: 'ailead',
    name: 'KI- und Softwarearchitekt/in',
    icon: '🖥️',
    salary: 115000,
    requires: ['cs'],
    minYears: 2,
    levels: ['Architekt/in', 'Leitung KI', 'Technische Direktion'],
  },
  {
    id: 'privateequity',
    name: 'Private-Equity-Manager/in',
    icon: '💼',
    salary: 190000,
    requires: ['economy'],
    minYears: 5,
    levels: ['Investment Manager', 'Direktion', 'Partner/in'],
  },
  {
    id: 'executive',
    name: 'Konzernvorstand',
    icon: '🏙️',
    salary: 280000,
    requires: ['economy', 'engineering', 'cs', 'law'],
    minYears: 8,
    levels: ['Vorstandsmitglied', 'CEO', 'Konzernleitung'],
  },
  {
    id: 'eliteathlete',
    name: 'Internationaler Profisport',
    icon: '🏆',
    salary: 320000,
    skill: 'sport',
    threshold: 85,
    levels: ['Liga-Star', 'Nationalteam', 'Internationaler Superstar'],
  },
  {
    id: 'filmstar',
    name: 'Internationale Filmkarriere',
    icon: '🎬',
    salary: 200000,
    skill: 'acting',
    threshold: 85,
    levels: ['Filmstar', 'Hauptrollen', 'Internationaler Superstar'],
  },
  {
    id: 'airlinepilot',
    name: 'Verkehrspilot/in',
    icon: '✈️',
    salary: 98000,
    requires: ['pilot'],
    levels: ['Erste/r Offizier/in', 'Kapitän/in', 'Langstreckenkapitän/in'],
  },
  {
    id: 'consultant',
    name: 'Strategieberater/in',
    icon: '📊',
    salary: 93000,
    requires: ['economy', 'engineering', 'cs'],
    levels: ['Consultant', 'Senior Consultant', 'Projektleitung', 'Partner/in'],
  },
];
JOBS.push(...PREMIUM_JOBS);
TRAINING.push({
  id: 'pilot',
  name: 'Pilotenausbildung',
  icon: '✈️',
  years: 3,
  desc: 'Verkehrsflugzeuge, Navigation und Flugbetrieb (vereinfachtes Spielmodell)',
});
const legacyBusinessJob = JOBS.find((j) => j.id === 'business');
if (legacyBusinessJob) {
  legacyBusinessJob.name = 'Geschäftsführung (angestellt)';
  legacyBusinessJob.investment = 0;
}
const hasQualificationBusiness = hasQualification;
hasQualification = function (l, j) {
  return hasQualificationBusiness(l, j) && l.workYears >= (j.minYears || 0);
};
const ensureBusinessBase = ensureLife;
ensureLife = function (l) {
  ensureBusinessBase(l);
  if (!l) return;
  l.company ??= null;
  l.companyArchive ??= [];
};
const businessStatusBase = status;
status = function (l) {
  return l.alive && l.company ? 'CEO · ' + l.company.name : businessStatusBase(l);
};
function industryOf(b) {
  return BUSINESS_INDUSTRIES.find((x) => x.id === b?.industry);
}
function companyValue(l) {
  const b = l.company,
    d = industryOf(b);
  if (!d) return 0;
  let recent = b.reports.slice(0, 3),
    avg = recent.length ? recent.reduce((n, r) => n + r.profit, 0) / recent.length : 0;
  return Math.max(0, Math.round(b.cash + b.sites * price(l, d.site) * 0.67 + Math.max(0, avg) * 4.5));
}
const netWorthBusinessBase = netWorth;
netWorth = function (l) {
  return netWorthBusinessBase(l) + (l.company ? Math.round((companyValue(l) * l.company.share) / 10000) : 0);
};
const financeBusinessBase = financeSnapshot;
financeSnapshot = function (l) {
  const f = financeBusinessBase(l);
  if (l.company) {
    const stake = Math.round((companyValue(l) * l.company.share) / 10000);
    f.total += stake;
    f.gross = l.company.ceoPay;
    f.net = Math.round(f.gross * (1 - ctry(l).tax));
    f.tax = ctry(l).tax;
  }
  return f;
};
const oldCampaignBusiness = campaignEligible;
campaignEligible = function (l, rank) {
  return l.company && rank >= 2
    ? 'Verkaufe vor dem hauptberuflichen Mandat dein Unternehmen.'
    : oldCampaignBusiness(l, rank);
};
const jobApplyBusiness = applyJob,
  jobModalBusiness = jobModal,
  studyBusiness = startStudy,
  partyBusiness = enterPaidParty,
  retireBusiness = retire,
  parttimeBusiness = canParttime;
function activeCompanyGuard() {
  if (s?.company) {
    toast('Du leitest derzeit dein Unternehmen. Verkaufe es zuerst oder beende deine CEO-Tätigkeit.');
    return true;
  }
  return false;
}
applyJob = function (jid, a) {
  if (!activeCompanyGuard()) jobApplyBusiness(jid, a);
};
jobModal = function (jid) {
  if (!activeCompanyGuard()) jobModalBusiness(jid);
};
startStudy = function (jid, t) {
  if (!activeCompanyGuard()) studyBusiness(jid, t);
};
enterPaidParty = function (pid) {
  if (!activeCompanyGuard()) partyBusiness(pid);
};
retire = function () {
  if (!activeCompanyGuard()) retireBusiness();
};
canParttime = function (l = s) {
  return !l.company && parttimeBusiness(l);
};
const formatQty = (n) => new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(n);
const unitMoney = (n) =>
  new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: ctry(s).currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
const scaleAmount = (l, n) => n * ctry(l).cost;
function companyAllowed() {
  return (
    s.age >= 18 &&
    s.alive &&
    !s.study &&
    !s.job &&
    !s.retired &&
    !s.politics.paid &&
    s.politics.rank < 2 &&
    !s.company
  );
}
function bizBtn(label, action, style = 'secondary', no = false) {
  return btn(label, action, style, no);
}
function bizNav(active = 'company') {
  return (
    '<div class="biz-nav">' +
    [
      ['company', 'Übersicht'],
      ['products', 'Produkte'],
      ['team', 'Team & Werke'],
      ['reports', 'Berichte'],
      ['capital', 'Kapital'],
    ]
      .map(
        ([k, t]) =>
          '<button class="' +
          (k === active ? 'active' : '') +
          "\" onclick=\"go('career','" +
          k +
          '\')">' +
          t +
          '</button>',
      )
      .join('') +
    '</div>'
  );
}
function companyEntry() {
  const b = s.company;
  return (
    '<div class="card biz-entry"><div class="section-title"><h2>' +
    (b ? 'Dein Unternehmen' : 'Selbstständig werden') +
    '</h2><span class="biz-entry-icon">🏢</span></div><p class="muted">' +
    (b
      ? esc(b.name) + ' · CEO · ' + fmt(companyValue(s)) + ' Unternehmenswert'
      : 'Gründe eine Firma, entwickle Produkte und gewinne Investoren.') +
    '</p><div class="button-row">' +
    bizBtn(b ? 'Unternehmen verwalten' : 'Unternehmen gründen', "go('career','company')", 'primary') +
    bizBtn('Top-Verdiener', "go('career','premiumjobs')") +
    '</div></div>'
  );
}
function founderMinimum(l, d) {
  return Math.ceil(price(l, d.min) * 0.25);
}
function companyStartPage() {
  return (
    heading('Dein eigenes Unternehmen', 'Wähle die Branche, in der du ein Geschäft aufbauen möchtest.') +
    '<div class="button-row">' +
    bizBtn('Zur Karriere', "go('career','current')") +
    '</div>' +
    (!companyAllowed()
      ? '<div class="card"><p class="muted">Gründen kannst du ab 18 Jahren ohne laufende Haupttätigkeit, Studium oder bezahltes politisches Amt. Beende gegebenenfalls deinen Job oder dein Studium.</p></div>'
      : '') +
    '<div class="biz-sector-grid">' +
    BUSINESS_INDUSTRIES.map(
      (d) =>
        '<article class="card biz-sector"><span class="biz-sector-icon">' +
        d.icon +
        '</span><h3>' +
        esc(d.name) +
        '</h3><div class="small">z. B. ' +
        esc(d.products.slice(0, 3).join(', ')) +
        '</div><b>' +
        fmt(price(s, d.min)) +
        '</b><small>Startkapital · Eigenanteil mit Investor ab ' +
        fmt(founderMinimum(s, d)) +
        '</small>' +
        bizBtn(
          'Auswählen',
          "foundingModal('" + d.id + "')",
          'primary',
          !companyAllowed() || s.cash < founderMinimum(s, d),
        ) +
        '</article>',
    ).join('') +
    '</div>'
  );
}
function foundingModal(i) {
  const d = BUSINESS_INDUSTRIES.find((x) => x.id === i);
  if (!d || !companyAllowed() || s.cash < founderMinimum(s, d)) return;
  modal(
    'Unternehmen gründen',
    '<div class="detail-card"><h3>' +
      d.icon +
      ' ' +
      esc(d.name) +
      '</h3><p>Du startest mit einem Standort, drei Angestellten und einem Produkt. Startkapital: mindestens ' +
      fmt(price(s, d.min)) +
      '. Mit Gründungsinvestor benötigst du nur ' +
      fmt(founderMinimum(s, d)) +
      ' eigenes Geld, gibst aber 60 % der Firma ab. Davon werden ' +
      fmt(price(s, d.site)) +
      ' für die Einrichtung aufgewendet.</p></div><div class="field"><label>Unternehmensname</label><input id="bizName" maxlength="45" value="' +
      esc(s.name.split(' ').pop() + ' ' + d.name.split(' ')[0]) +
      '"></div><div class="field"><label>Finanzierung</label><select id="bizFunding" onchange="updateFoundingCapital(\'' +
      i +
      '\')"><option value="own"' +
      (s.cash < price(s, d.min) ? ' disabled' : '') +
      '>Nur Eigenkapital (100 % Anteile)</option><option value="investor"' +
      (s.cash < price(s, d.min) ? ' selected' : '') +
      '>Gründungsinvestor (40 % deine Anteile)</option></select></div><div class="field"><label>Eigenes Startkapital aus deinem Privatkonto</label><input id="bizCapital" type="number" step="1" min="' +
      (s.cash < price(s, d.min) ? founderMinimum(s, d) : price(s, d.min)) +
      '" max="' +
      s.cash +
      '" value="' +
      (s.cash < price(s, d.min) ? founderMinimum(s, d) : price(s, d.min)) +
      '"></div><div class="field"><label>Erstes Produkt</label><select id="bizFirst">' +
      d.products.map((p, n) => '<option value="' + n + '">' + esc(p) + '</option>').join('') +
      '</select></div>' +
      bizBtn('Firma gründen', "foundCompany('" + i + "')", 'primary'),
  );
}
function updateFoundingCapital(i) {
  const d = BUSINESS_INDUSTRIES.find((x) => x.id === i);
  if (!d) return;
  const min = $('#bizFunding').value === 'investor' ? founderMinimum(s, d) : price(s, d.min),
    el = $('#bizCapital');
  el.min = min;
  el.value = min;
}
function newBusinessProduct(l, d, name, type) {
  const p = scaleAmount(l, d.price),
    cost = scaleAmount(l, d.cost);
  return {
    id: id(),
    name,
    type,
    base: p,
    price: Math.round(p * 100) / 100,
    cost: Math.round(cost * 100) / 100,
    marketing: Math.round(p * 0.04 * 100) / 100,
    plan: Math.round(d.cap * 2.7),
    customer: 68,
    quality: 74,
    supplier: pick(['Atlas Handel', 'Nordwerk Partner', 'Elara Supply', 'Kontur Lieferdienst']),
    sales: 0,
    revenue: 0,
    produced: 0,
    profit: 0,
    supplierAge: -1,
    searchCount: 0,
  };
}
function foundCompany(i) {
  const d = BUSINESS_INDUSTRIES.find((x) => x.id === i);
  if (!d || !companyAllowed()) return;
  const name = $('#bizName').value.trim().slice(0, 45),
    capital = Math.round(Number($('#bizCapital').value)),
    type = d.products[Number($('#bizFirst').value)],
    funded = $('#bizFunding').value === 'investor',
    minimum = funded ? founderMinimum(s, d) : price(s, d.min),
    external = funded ? price(s, d.min) - founderMinimum(s, d) : 0;
  if (!name || !type || !Number.isFinite(capital) || capital < minimum || capital > s.cash) {
    toast('Prüfe Namen und Startkapital.');
    return;
  }
  spend(s, capital, 'Eigenkapital ' + name);
  s.parttime = null;
  s.company = {
    id: id(),
    name,
    industry: i,
    cash: capital + external - price(s, d.site),
    sites: 1,
    employees: 3,
    wage: salary(s, d.wage),
    ceoPay: Math.min(salary(s, 36000), Math.round(capital * 0.4)),
    share: funded ? 4000 : 10000,
    morale: 75,
    performance: 68,
    demand: 72,
    products: [newBusinessProduct(s, d, type, type)],
    investors: funded ? [{ name: 'Gründungspartner', capital: external, share: 6000 }] : [],
    reports: [],
    years: 0,
    lastFundAge: funded ? s.age : -1,
    offerAge: -1,
    offers: [],
    teamAge: -1,
    bonusAge: -1,
    advisorAge: -1,
  };
  addLog(
    s,
    'Du gründest ' +
      name +
      ' in der Branche ' +
      d.name +
      ' mit ' +
      money(s, capital) +
      ' Eigenkapital' +
      (funded ? ' und ' + money(s, external) + ' Investorengeld' : '') +
      '.',
    'Unternehmen',
    'good',
  );
  forceClose();
  go('career', 'company');
  finish('Du bist jetzt CEO!');
}
function firmCapacity(b) {
  const d = industryOf(b);
  return Math.round(Math.min(b.employees, b.sites * 20) * d.cap * (0.75 + b.morale / 400));
}
function productPotential(b, p, market = 1) {
  const total = firmCapacity(b),
    target = Math.max(total / Math.max(1, b.products.length), p.plan * 0.7);
  return Math.max(
    0,
    Math.floor(
      target *
        (0.45 + b.demand / 130) *
        (0.55 + p.customer / 150) *
        (p.base / Math.max(p.base * 0.6, p.price)) ** 1.25 *
        (1 + Math.min(0.4, (p.marketing / p.base) * 1.5)) *
        market,
    ),
  );
}
function projectCompany(l, b, market = 1) {
  const d = industryOf(b),
    cap = firmCapacity(b),
    planned = b.products.reduce((n, p) => n + p.plan, 0),
    ratio = planned ? Math.min(1, cap / planned) : 0;
  let revenue = 0,
    variable = 0;
  const products = b.products.map((p) => {
    const made = Math.max(0, Math.floor(p.plan * ratio)),
      sold = Math.min(made, productPotential(b, p, market)),
      rev = Math.round(sold * p.price),
      cost = Math.round(made * (p.cost + p.marketing));
    revenue += rev;
    variable += cost;
    return { id: p.id, name: p.name, produced: made, sold, revenue: rev, cost, profit: rev - cost };
  });
  const payroll = b.employees * b.wage,
    facilities = b.sites * price(l, Math.round(d.site * 0.18 + 5000)),
    before = revenue - variable - payroll - facilities;
  const pay = Math.min(b.ceoPay, Math.max(0, b.cash + before));
  const preTax = before - pay,
    tax = Math.round(Math.max(0, preTax) * 0.23);
  return { products, revenue, variable, payroll, facilities, pay, tax, profit: preTax - tax, cap };
}
function runCompanyYear(l) {
  if (!l.alive || !l.company) return;
  const b = l.company;
  const market = (rand(86, 114) / 100) * cycleV11(l).demand;
  const f = projectCompany(l, b, market);
  b.cash += f.profit;
  b.years++;
  l.workYears++;
  if (f.pay > 0) earn(l, netIncomeV11(l, f.pay), 'CEO-Nettoeinkommen · ' + b.name);
  b.products.forEach((p) => {
    const r = f.products.find((r) => r.id === p.id);
    p.sales = r.sold;
    p.produced = r.produced;
    p.revenue = r.revenue;
    p.profit = r.profit;
    p.customer = clamp(
      Math.round(p.customer + rand(-4, 4) + (p.quality - 65) / 9 - (p.price > p.base * 1.6 ? 7 : 0)),
    );
  });
  b.morale = clamp(
    Math.round(
      b.morale +
        rand(-4, 3) +
        (b.wage >= salary(l, industryOf(b).wage) * 1.12
          ? 3
          : b.wage < salary(l, industryOf(b).wage) * 0.9
            ? -6
            : 0),
    ),
  );
  b.performance = clamp(b.performance + (f.profit > 0 ? 5 : -8));
  b.demand = clamp(b.demand + rand(-8, 8), 40, 95);
  const report = {
    ...f,
    year: birthYear(l),
    age: l.age,
    cash: b.cash,
    employees: b.employees,
    sites: b.sites,
  };
  b.reports.unshift(report);
  if (b.reports.length > 100) b.reports.length = 100;
  addLog(
    l,
    b.name +
      ' · Jahresumsatz ' +
      money(l, f.revenue) +
      ', ' +
      (f.profit >= 0 ? 'Gewinn ' : 'Verlust ') +
      money(l, Math.abs(f.profit)) +
      '.',
    'Unternehmen',
    f.profit >= 0 ? 'good' : 'bad',
  );
  if (b.cash < 0) {
    addLog(
      l,
      b.name +
        ' ist zahlungsunfähig geworden. Dein investiertes Kapital ist verloren, das private Konto bleibt getrennt.',
      'Unternehmen',
      'bad',
    );
    l.companyArchive.unshift({
      name: b.name,
      industry: b.industry,
      year: birthYear(l),
      outcome: 'Insolvenz',
      value: 0,
      reports: b.reports,
    });
    l.company = null;
  } else if (f.profit > 0) l.rep = clamp(l.rep + 2);
}
function companyHero(b) {
  const d = industryOf(b),
    r = b.reports[0];
  return (
    '<div class="card biz-hero"><div class="biz-hero-top"><div><span class="eyebrow">' +
    d.icon +
    ' ' +
    esc(d.name) +
    '</span><h2>' +
    esc(b.name) +
    '</h2><p>CEO · ' +
    b.years +
    ' Geschäftsjahre · ' +
    (b.share / 100).toFixed(1) +
    ' % deine Anteile</p></div><div class="biz-hero-value"><small>Firmenwert</small><strong>' +
    fmt(companyValue(s)) +
    '</strong></div></div><div class="metric-grid">' +
    metric('Firmenkasse', fmt(b.cash)) +
    metric('Jahresumsatz', fmt(r?.revenue || 0)) +
    metric('Jahresgewinn', fmt(r?.profit || 0)) +
    metric('Dein Anteilswert', fmt((companyValue(s) * b.share) / 10000)) +
    '</div>' +
    meter('CEO-Leistung', b.performance) +
    meter('Marktnachfrage', b.demand) +
    '</div>'
  );
}
function businessPage(t) {
  const b = s.company;
  if (!b) return companyStartPage();
  let body = '';
  if (t === 'products') body = productsPage(b);
  else if (t === 'team') body = teamPage(b);
  else if (t === 'reports') body = reportsPage(b);
  else if (t === 'capital') body = capitalPage(b);
  else {
    const p = projectCompany(s, b);
    body =
      '<div class="card"><h2>Vorausschau auf das nächste Geschäftsjahr</h2><div class="metric-grid">' +
      metric('Erwarteter Umsatz', fmt(p.revenue)) +
      metric('Erwarteter Gewinn', fmt(p.profit)) +
      metric('Kapazität', formatQty(p.cap) + ' ' + industryOf(b).unit) +
      metric('Standorte', b.sites) +
      '</div><p class="small">Prognose bei aktueller Nachfrage. Die tatsächlichen Verkäufe ändern sich mit dem nächsten Lebensjahr.</p></div><div class="card"><h2>Unternehmen führen</h2><div class="activity-menu">' +
      careerMenuBtn(
        '📦',
        'Produkte & Produktion',
        b.products.length + ' aktive Produkte',
        "go('career','products')",
      ) +
      careerMenuBtn(
        '👥',
        'Mitarbeiter & Standorte',
        b.employees + ' Mitarbeiter · ' + b.sites + ' Standorte',
        "go('career','team')",
      ) +
      careerMenuBtn('📊', 'Jahresberichte & Bilanz', 'Umsatz, Kosten und Gewinne', "go('career','reports')") +
      careerMenuBtn(
        '💰',
        'Kapital & Investoren',
        'Beteiligungen, Gehalt und Verkauf',
        "go('career','capital')",
      ) +
      careerMenuBtn('🧠', 'Unternehmensberatung', 'Eine individuelle Prognose erhalten', 'companyAdvice()') +
      '</div></div>';
  }
  return (
    heading('Unternehmen', 'Deine Firma, deine Entscheidungen.') +
    bizBtn('Zur Karriere', "go('career','current')") +
    companyHero(b) +
    bizNav(t) +
    body
  );
}
function productsPage(b) {
  const d = industryOf(b);
  return (
    '<div class="card"><div class="section-title"><h2>Produkte</h2><span class="pill">' +
    b.products.length +
    ' aktiv</span></div><div class="biz-product-list">' +
    b.products
      .map(
        (p) =>
          '<button class="biz-product-row" onclick="productPanel(\'' +
          p.id +
          '\')"><div><b>' +
          esc(p.name) +
          '</b><small>' +
          esc(p.type) +
          ' · ' +
          unitMoney(p.price) +
          ' / Einheit</small><small>' +
          formatQty(p.sales) +
          ' verkauft · ' +
          fmt(p.revenue) +
          ' Umsatz</small></div><span class="biz-rating">' +
          p.customer +
          '%</span></button>',
      )
      .join('') +
    '</div><div class="button-row">' +
    bizBtn('＋ Neues Produkt', 'addProductModal()', 'primary', b.products.length >= 12) +
    '</div><p class="small">Kapazität: ' +
    formatQty(firmCapacity(b)) +
    ' ' +
    d.unit +
    '. Die Gesamtproduktion aller Produkte teilt sich diese Kapazität.</p></div>'
  );
}
function productById(pid) {
  return s.company?.products.find((x) => x.id === pid);
}
function productPanel(pid) {
  const b = s.company,
    p = productById(pid);
  if (!p) return;
  const d = industryOf(b);
  modal(
    esc(p.name),
    '<div class="detail-card"><h3>' +
      esc(p.type) +
      '</h3><div class="metric-grid">' +
      metric('Letzter Umsatz', fmt(p.revenue)) +
      metric('Verkauft', formatQty(p.sales)) +
      metric('Herstellkosten / Einheit', unitMoney(p.cost)) +
      metric('Preis / Einheit', unitMoney(p.price)) +
      '</div>' +
      meter('Kundenbewertung', p.customer) +
      meter('Lieferantenqualität', p.quality) +
      '<p class="small">Lieferant: ' +
      esc(p.supplier) +
      '</p></div><div class="activity-menu">' +
      careerMenuBtn(
        '📋',
        'Produktionsplan',
        formatQty(p.plan) + ' ' + d.unit + ' geplant',
        "productionModal('" + pid + "')",
      ) +
      careerMenuBtn(
        '🔎',
        'Lieferanten vergleichen',
        'Verhandle neue Kosten und Qualität',
        "supplierModal('" + pid + "')",
      ) +
      careerMenuBtn(
        '✏️',
        'Produkt umbenennen',
        'Eigenen Markennamen wählen',
        "renameProductModal('" + pid + "')",
      ) +
      careerMenuBtn(
        '📦',
        'Produkt einstellen',
        'Aus dem Sortiment nehmen',
        "retireProductModal('" + pid + "')",
        b.products.length <= 1,
      ) +
      '</div>',
  );
}
function addProductModal() {
  const b = s.company;
  if (!b || b.products.length >= 12) return;
  const d = industryOf(b),
    fee = price(s, 3500 + 1000 * b.products.length);
  modal(
    'Neues Produkt entwickeln',
    '<p>Entwicklungsbudget: ' +
      fmt(fee) +
      '. Wähle eine Produktart deiner Branche.</p><div class="field"><label>Produktart</label><select id="prodType">' +
      d.products.map((p, i) => '<option value="' + i + '">' + esc(p) + '</option>').join('') +
      '</select></div><div class="field"><label>Marken- oder Produktname</label><input id="prodName" maxlength="45" placeholder="Dein Produkt"></div>' +
      bizBtn('Produkt entwickeln', 'addCompanyProduct()', 'primary', b.cash < fee),
  );
}
function addCompanyProduct() {
  const b = s.company;
  if (!b || b.products.length >= 12) return;
  const d = industryOf(b),
    type = d.products[Number($('#prodType').value)],
    name = $('#prodName').value.trim().slice(0, 45) || type,
    fee = price(s, 3500 + 1000 * b.products.length);
  if (!type || b.cash < fee) return;
  b.cash -= fee;
  const p = newBusinessProduct(s, d, name, type);
  p.plan = Math.max(1, Math.floor((firmCapacity(b) / (b.products.length + 1)) * 0.8));
  b.products.push(p);
  addLog(s, b.name + ' entwickelt das Produkt ' + p.name + '.', 'Unternehmen', 'good');
  forceClose();
  finish('Produkt hinzugefügt.');
}
function productionModal(pid) {
  const b = s.company,
    p = productById(pid);
  if (!p) return;
  const d = industryOf(b),
    max = Math.max(firmCapacity(b) * 2, p.plan),
    base = p.base;
  modal(
    'Produktionsplan · ' + esc(p.name),
    '<div class="biz-plan"><p>Zuletzt verkauft: <b>' +
      formatQty(p.sales) +
      ' ' +
      d.unit +
      '</b>. Prognose bei bisherigen Einstellungen: ' +
      formatQty(productPotential(b, p)) +
      ' Einheiten.</p><div class="field"><label>Verkaufspreis pro Einheit</label><input id="planPrice" type="number" min="' +
      (base * 0.6).toFixed(2) +
      '" max="' +
      (base * 3).toFixed(2) +
      '" step="0.01" value="' +
      p.price +
      '" oninput="previewProduction(\'' +
      pid +
      '\')"></div><div class="field"><label>Marketing pro produzierter Einheit</label><input id="planMarketing" type="number" min="0" max="' +
      (base * 0.6).toFixed(2) +
      '" step="0.01" value="' +
      p.marketing +
      '" oninput="previewProduction(\'' +
      pid +
      '\')"></div><div class="field"><label>Jährliche Produktion (' +
      d.unit +
      ')</label><input id="planQty" type="number" min="0" max="' +
      max +
      '" step="1" value="' +
      p.plan +
      '" oninput="previewProduction(\'' +
      pid +
      '\')"></div><div class="biz-plan-preview" id="bizPlanPreview"></div><p class="small">Herstellkosten je Einheit: ' +
      unitMoney(p.cost) +
      '. Unverkaufte Einheiten verursachen trotzdem Kosten.</p>' +
      bizBtn('Plan speichern', "saveProduction('" + pid + "')", 'primary') +
      '</div>',
  );
  previewProduction(pid);
}
function readPlan(p, b) {
  const pv = Number($('#planPrice').value),
    mv = Number($('#planMarketing').value),
    qv = Number($('#planQty').value);
  if (
    ![pv, mv, qv].every(Number.isFinite) ||
    pv < p.base * 0.6 - 0.011 ||
    pv > p.base * 3 + 0.011 ||
    mv < 0 ||
    mv > p.base * 0.6 + 0.011 ||
    qv < 0 ||
    qv > Math.max(firmCapacity(b) * 2, p.plan)
  )
    return null;
  return { price: Math.round(pv * 100) / 100, marketing: Math.round(mv * 100) / 100, plan: Math.round(qv) };
}
function previewProduction(pid) {
  const b = s.company,
    p = productById(pid);
  if (!p) return;
  const chosen = readPlan(p, b),
    el = $('#bizPlanPreview');
  if (!el) return;
  if (!chosen) {
    el.innerHTML = '<p>Bitte gültige Werte eingeben.</p>';
    return;
  }
  const temp = { ...b, products: b.products.map((x) => (x === p ? { ...p, ...chosen } : x)) },
    f = projectCompany(s, temp),
    r = f.products.find((x) => x.id === pid);
  el.innerHTML =
    '<div class="metric-grid">' +
    metric('Prod. nach Kapazität', formatQty(r.produced)) +
    metric('Verkauf laut Prognose', formatQty(r.sold)) +
    metric('Produktionskosten', fmt(r.cost)) +
    metric('Erwarteter Umsatz', fmt(r.revenue)) +
    '</div>';
}
function saveProduction(pid) {
  const p = productById(pid),
    b = s.company;
  if (!p) return;
  const values = readPlan(p, b);
  if (!values) {
    toast('Bitte gültige Werte wählen.');
    return;
  }
  Object.assign(p, values);
  forceClose();
  finish('Produktionsplan gespeichert.');
  productPanel(pid);
}
let supplierOffer = null;
function supplierModal(pid) {
  const b = s.company,
    p = productById(pid);
  if (!p) return;
  if (p.supplierAge !== s.age) {
    p.supplierAge = s.age;
    p.searchCount = 0;
  }
  if (p.searchCount >= 4) {
    toast('Für dieses Jahr hast du alle Lieferantenangebote geprüft.');
    return;
  }
  p.searchCount++;
  const quality = rand(48, 96),
    d = industryOf(b),
    cost = Math.round(scaleAmount(s, d.cost) * (0.65 + quality * 0.005 + rand(-10, 10) / 100) * 100) / 100;
  supplierOffer = {
    pid,
    name:
      pick(['Nova Rohstoffe', 'Hanse Partner', 'Vista Supply', 'Arco Direct', 'Nexa Handel']) +
      ' ' +
      rand(10, 99),
    cost,
    quality,
  };
  save();
  modal(
    'Neuer Lieferant',
    '<div class="detail-card"><div class="metric-grid">' +
      metric('Bisherige Kosten', unitMoney(p.cost)) +
      metric('Neue Kosten', unitMoney(cost)) +
      '</div>' +
      meter('Bisherige Qualität', p.quality) +
      meter('Neue Qualität', quality) +
      '<p>' +
      esc(supplierOffer.name) +
      '</p></div><p>Ein niedrigerer Stückpreis kann den Gewinn erhöhen. Gute Qualität stärkt langfristig die Nachfrage.</p><div class="button-row">' +
      bizBtn('Vertrag abschließen', "acceptSupplier('" + pid + "')", 'primary') +
      bizBtn('Weiter suchen', "supplierModal('" + pid + "')", 'secondary', p.searchCount >= 4) +
      bizBtn('Behalten', "productPanel('" + pid + "')") +
      '</div>',
  );
}
function acceptSupplier(pid) {
  const p = productById(pid);
  if (!p || supplierOffer?.pid !== pid) return;
  Object.assign(p, {
    supplier: supplierOffer.name,
    cost: supplierOffer.cost,
    quality: supplierOffer.quality,
  });
  supplierOffer = null;
  forceClose();
  finish('Lieferant gewechselt.');
  productPanel(pid);
}
function renameProductModal(pid) {
  const p = productById(pid);
  if (!p) return;
  modal(
    'Produkt umbenennen',
    '<div class="field"><label>Neuer Name</label><input id="newProdName" maxlength="45" value="' +
      esc(p.name) +
      '"></div>' +
      bizBtn('Speichern', "renameCompanyProduct('" + pid + "')", 'primary'),
  );
}
function renameCompanyProduct(pid) {
  const p = productById(pid),
    name = $('#newProdName')?.value.trim().slice(0, 45);
  if (!p || !name) return;
  p.name = name;
  forceClose();
  finish('Produkt umbenannt.');
  productPanel(pid);
}
function retireProductModal(pid) {
  const p = productById(pid),
    b = s.company;
  if (!p || b.products.length <= 1) return;
  modal(
    'Produkt einstellen?',
    '<p>' +
      esc(p.name) +
      ' wird aus dem Sortiment genommen. Der Produktionsplan gilt ab sofort nicht mehr.</p>' +
      bizBtn('Produkt einstellen', "retireCompanyProduct('" + pid + "')", 'danger') +
      bizBtn('Abbrechen', "productPanel('" + pid + "')"),
  );
}
function retireCompanyProduct(pid) {
  const b = s.company;
  if (!b || b.products.length <= 1) return;
  b.products = b.products.filter((p) => p.id !== pid);
  forceClose();
  finish('Produkt eingestellt.');
}
function teamPage(b) {
  const d = industryOf(b);
  return (
    '<div class="card"><h2>Personal & Produktion</h2><div class="metric-grid">' +
    metric('Mitarbeiter', b.employees) +
    metric('Standorte', b.sites) +
    metric('Lohn / Person / Jahr', fmt(b.wage)) +
    metric('Jährliche Lohnsumme', fmt(b.employees * b.wage)) +
    '</div>' +
    meter('Mitarbeitermoral', b.morale) +
    '<div class="button-row">' +
    bizBtn('Personal verwalten', 'teamModal()', 'primary') +
    bizBtn('Löhne festlegen', 'wageModal()') +
    bizBtn('Standort eröffnen', 'openSiteModal()', 'secondary', b.cash < price(s, d.site) || b.sites >= 500) +
    bizBtn('Teamaktivität', 'teamBuilding()', 'secondary', b.teamAge === s.age) +
    '</div><p class="small">Maximal ' +
    b.sites * 20 +
    ' Mitarbeiter an deinen aktuellen Standorten. Mehr Mitarbeiter erhöhen die Produktionskapazität.</p></div>'
  );
}
function teamModal() {
  const b = s.company;
  if (!b) return;
  modal(
    'Mitarbeiterzahl verwalten',
    '<p>Aktuell: ' +
      b.employees +
      ' Angestellte. Neue Einstellungen kosten einmalig ' +
      fmt(price(s, 700)) +
      ' pro Person. Entlassungen kosten ' +
      fmt(Math.round(b.wage * 0.12)) +
      ' pro Person und senken die Moral.</p><div class="field"><label>Gewünschte Anzahl (1–' +
      b.sites * 20 +
      ')</label><input id="newStaff" type="number" min="1" max="' +
      b.sites * 20 +
      '" value="' +
      b.employees +
      '"></div>' +
      bizBtn('Änderung übernehmen', 'setCompanyStaff()', 'primary'),
  );
}
function setCompanyStaff() {
  const b = s.company,
    n = Math.round(Number($('#newStaff').value));
  if (!b || !Number.isFinite(n) || n < 1 || n > b.sites * 20) return;
  const diff = n - b.employees,
    fee = diff > 0 ? diff * price(s, 700) : -diff * Math.round(b.wage * 0.12);
  if (b.cash < fee) {
    toast('Die Firmenkasse reicht dafür nicht.');
    return;
  }
  b.cash -= fee;
  b.employees = n;
  if (diff < 0) b.morale = clamp(b.morale - 15);
  addLog(s, b.name + ' passt die Mitarbeiterzahl auf ' + n + ' an.', 'Unternehmen');
  forceClose();
  finish('Personalplan gespeichert.');
}
function wageModal() {
  const b = s.company,
    d = industryOf(b);
  if (!b) return;
  modal(
    'Löhne festlegen',
    '<p>Eine faire Vergütung kann die Zufriedenheit und Produktivität verbessern.</p><div class="field"><label>Jahresbrutto pro Angestellten</label><input id="newWage" type="number" min="' +
      salary(s, d.wage * 0.75) +
      '" max="' +
      salary(s, d.wage * 2.5) +
      '" value="' +
      b.wage +
      '"></div>' +
      bizBtn('Lohn speichern', 'setCompanyWage()', 'primary'),
  );
}
function setCompanyWage() {
  const b = s.company,
    d = industryOf(b),
    v = Math.round(Number($('#newWage').value));
  if (!b || !Number.isFinite(v) || v < salary(s, d.wage * 0.75) || v > salary(s, d.wage * 2.5)) {
    toast('Lohn außerhalb der möglichen Spanne.');
    return;
  }
  b.wage = v;
  forceClose();
  finish('Löhne gespeichert.');
}
function openSiteModal() {
  const b = s.company,
    d = industryOf(b);
  if (!b || b.sites >= 500 || b.cash < price(s, d.site)) return;
  modal(
    'Neuen Standort eröffnen',
    '<p>Ein neuer Standort kostet ' +
      fmt(price(s, d.site)) +
      ' und schafft Platz für 20 zusätzliche Mitarbeiter. Jährliche Standortkosten steigen ebenfalls.</p>' +
      bizBtn('Standort eröffnen', 'openCompanySite()', 'primary'),
  );
}
function openCompanySite() {
  const b = s.company,
    d = industryOf(b),
    fee = price(s, d.site);
  if (!b || b.sites >= 500 || b.cash < fee) return;
  b.cash -= fee;
  b.sites++;
  addLog(s, b.name + ' eröffnet Standort Nr. ' + b.sites + '.', 'Unternehmen', 'good');
  forceClose();
  finish('Standort eröffnet.');
}
function teamBuilding() {
  const b = s.company;
  if (!b || b.teamAge === s.age) return;
  const fee = price(s, b.employees * 120);
  if (b.cash < fee) {
    toast('Zu wenig Firmenkapital.');
    return;
  }
  modal(
    'Teambuilding',
    '<p>Du planst einen gemeinsamen Teamtag für ' +
      fmt(fee) +
      '. Die Mitarbeitermoral steigt.</p>' +
      bizBtn('Teamtag finanzieren', 'confirmTeamBuilding()', 'primary'),
  );
}
function confirmTeamBuilding() {
  const b = s.company,
    fee = price(s, b.employees * 120);
  if (!b || b.teamAge === s.age || b.cash < fee) return;
  b.cash -= fee;
  b.morale = clamp(b.morale + 12);
  b.teamAge = s.age;
  forceClose();
  finish('Mitarbeitermoral +12%.');
}
function reportsPage(b) {
  const latest = b.reports[0];
  return (
    '<div class="card"><h2>Unternehmensbilanz</h2><div class="metric-grid">' +
    metric('Firmenkasse', fmt(b.cash)) +
    metric('Standorte (Spielwert)', fmt(b.sites * price(s, industryOf(b).site) * 0.67)) +
    metric('Geschätzter Firmenwert', fmt(companyValue(s))) +
    metric('Eigene Beteiligung', (b.share / 100).toFixed(1) + ' %') +
    '</div></div><div class="card"><h2>Jahresberichte</h2>' +
    (latest
      ? '<div class="biz-report-list">' +
        b.reports
          .map(
            (r, i) =>
              '<button class="biz-product-row" onclick="reportModal(' +
              i +
              ')"><div><b>Geschäftsjahr ' +
              r.year +
              '</b><small>Umsatz ' +
              fmt(r.revenue) +
              '</small></div><strong class="' +
              (r.profit >= 0 ? 'biz-positive' : 'biz-negative') +
              '">' +
              fmt(r.profit) +
              '</strong></button>',
          )
          .join('') +
        '</div>'
      : '<p class="muted">Der erste Bericht erscheint nach deinem nächsten Lebensjahr.</p>') +
    '</div>'
  );
}
function reportModal(i) {
  const r = s.company?.reports[i];
  if (!r) return;
  modal(
    'Jahresbericht ' + r.year,
    '<div class="finance-report-rows">' +
      [
        ['Umsatz', r.revenue],
        ['Herstellung & Marketing', -r.variable],
        ['Lohnkosten', -r.payroll],
        ['Standortkosten', -r.facilities],
        ['CEO-Gehalt brutto', -r.pay],
        ['Spiel-Steuern', -r.tax],
        ['Nettogewinn', r.profit],
        ['Firmenkasse am Jahresende', r.cash],
      ]
        .map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + fmt(v) + '</dd></div>')
        .join('') +
      '</div><h3>Produkte</h3>' +
      r.products
        .map(
          (p) =>
            '<div class="detail-card"><b>' +
            esc(p.name) +
            '</b><p>' +
            formatQty(p.sold) +
            ' von ' +
            formatQty(p.produced) +
            ' Einheiten verkauft</p><p>Umsatz: ' +
            fmt(p.revenue) +
            ' · Deckungsbeitrag: ' +
            fmt(p.profit) +
            '</p></div>',
        )
        .join('') +
      bizBtn('Schließen', 'closeModal()', 'primary'),
  );
}
function capitalPage(b) {
  return (
    '<div class="card"><h2>Kapital & Beteiligungen</h2><div class="metric-grid">' +
    metric('Firmenkasse', fmt(b.cash)) +
    metric('Firmenwert', fmt(companyValue(s))) +
    metric('Dein Anteil', (b.share / 100).toFixed(1) + '%') +
    metric('Dein Anteilswert', fmt((companyValue(s) * b.share) / 10000)) +
    '</div><div class="biz-ownership"><div style="width:' +
    b.share / 100 +
    '%"></div></div><p class="small">Eigene Beteiligung ' +
    (b.share / 100).toFixed(1) +
    '% · externe Investoren ' +
    ((10000 - b.share) / 100).toFixed(1) +
    '%</p><div class="activity-menu">' +
    careerMenuBtn('🏦', 'Eigenkapital einzahlen', 'Geld vom Privatkonto in die Firma', 'investOwnModal()') +
    careerMenuBtn(
      '🤝',
      'Investoren finden',
      'Finanzierungsrunde mit Anteilsverkauf',
      'findInvestorModal()',
      b.lastFundAge === s.age || b.share <= 1100,
    ) +
    careerMenuBtn('💵', 'CEO-Gehalt', fmt(b.ceoPay) + ' brutto / Jahr', 'ceoPayModal()') +
    careerMenuBtn(
      '💸',
      'Gewinn ausschütten',
      'Anteilige Dividende an Gesellschafter',
      'dividendModal()',
      b.bonusAge === s.age || !b.reports.length,
    ) +
    careerMenuBtn('📈', 'Firmenwert ermitteln', 'Unabhängige Spiel-Bewertung', 'valuationModal()') +
    careerMenuBtn(
      '🏷️',
      'Unternehmen verkaufen',
      'Verkaufe deine Anteile zum Angebotspreis',
      'sellCompanyModal()',
      b.years < 1,
    ) +
    '</div></div><div class="card"><h2>Investoren</h2>' +
    (b.investors.length
      ? b.investors
          .map(
            (x) =>
              '<div class="detail-card"><b>' +
              esc(x.name) +
              '</b><p>Investiert: ' +
              fmt(x.capital) +
              ' · Anteil: ' +
              (x.share / 100).toFixed(2) +
              ' %</p></div>',
          )
          .join('')
      : '<p class="muted">Bislang gehört die Firma ausschließlich dir.</p>') +
    '</div>'
  );
}
function investOwnModal() {
  const b = s.company;
  if (!b) return;
  modal(
    'Eigenes Geld investieren',
    '<p>Verfügbar auf deinem Privatkonto: ' +
      fmt(s.cash) +
      '. Die Einzahlung geht vollständig in die Firmenkasse.</p><div class="field"><label>Einzahlung</label><input id="ownCapital" type="number" min="1" max="' +
      s.cash +
      '" value="' +
      Math.min(s.cash, price(s, 10000)) +
      '"></div>' +
      bizBtn('Einzahlen', 'investOwn()', 'primary', s.cash <= 0),
  );
}
function investOwn() {
  const b = s.company,
    n = Math.round(Number($('#ownCapital').value));
  if (!b || !Number.isFinite(n) || n <= 0 || n > s.cash) return;
  spend(s, n, 'Kapitaleinlage · ' + b.name);
  b.cash += n;
  addLog(s, 'Du investierst ' + fmt(n) + ' eigenes Geld in ' + b.name + '.', 'Unternehmen');
  forceClose();
  finish('Kapital eingezahlt.');
}
function findInvestorModal() {
  const b = s.company;
  if (!b || b.lastFundAge === s.age || b.share <= 1100) return;
  if (b.offerAge !== s.age) {
    b.offerAge = s.age;
    let v = Math.max(price(s, 10000), companyValue(s)),
      score = clamp(
        Math.round(
          b.performance * 0.35 +
            b.morale * 0.15 +
            s.edu * 0.15 +
            s.rep * 0.15 +
            (b.reports[0]?.profit > 0 ? 25 : 5),
        ),
      );
    b.offers = [
      ['Gründerfonds Nord', 12, 0.85],
      ['Wachstumspartner', 20, 1.05],
      ['Vision Ventures', 30, 1.2],
    ]
      .map(([name, n, f]) => {
        let share = Math.min(n * 100, Math.floor(((b.share - 1000) * 10000) / b.share));
        let amount = Math.max(
          price(s, 5000),
          Math.round((((v * share) / (10000 - share)) * f * (0.65 + score / 140)) / 1000) * 1000,
        );
        return { name, share, amount, score };
      })
      .filter((x) => x.share >= 500);
    save();
  }
  modal(
    'Investoren gewinnen',
    '<p>Wähle ein Angebot. Die Finanzierung fließt direkt in die Firma und alle bisherigen Anteile werden proportional verwässert. Du behältst mindestens 10%.</p>' +
      (!b.offers.length
        ? '<p>Keine passenden Angebote dieses Jahr.</p>'
        : b.offers
            .map(
              (o, i) =>
                '<div class="detail-card"><h3>' +
                esc(o.name) +
                '</h3><div class="metric-grid">' +
                metric('Kapital', fmt(o.amount)) +
                metric('Neuer Investor', (o.share / 100).toFixed(1) + '%') +
                metric(
                  'Dein Anteil danach',
                  (Math.floor((b.share * (10000 - o.share)) / 10000) / 100).toFixed(1) + '%',
                ) +
                metric('Pitchbewertung', o.score + '%') +
                '</div>' +
                bizBtn('Angebot annehmen', 'acceptInvestor(' + i + ')', 'primary') +
                '</div>',
            )
            .join('')),
  );
}
function acceptInvestor(i) {
  const b = s.company,
    o = b?.offers[i];
  if (!o || b.lastFundAge === s.age || b.offerAge !== s.age) return;
  const after = Math.floor((b.share * (10000 - o.share)) / 10000);
  if (after < 1000) return;
  b.investors.forEach((x) => (x.share = Math.floor((x.share * (10000 - o.share)) / 10000)));
  b.investors.push({ name: o.name, capital: o.amount, share: o.share });
  b.share = 10000 - b.investors.reduce((n, x) => n + x.share, 0);
  b.cash += o.amount;
  b.lastFundAge = s.age;
  b.offers = [];
  addLog(
    s,
    o.name +
      ' investiert ' +
      fmt(o.amount) +
      ' in ' +
      b.name +
      '. Du hältst jetzt ' +
      (b.share / 100).toFixed(2) +
      ' % der Firma.',
    'Unternehmen',
    'good',
  );
  forceClose();
  finish('Finanzierungsrunde erfolgreich.');
}
function ceoPayModal() {
  const b = s.company;
  if (!b) return;
  modal(
    'CEO-Gehalt festlegen',
    '<p>Bruttogehalt aus der Firma. Es wird beim nächsten Jahreswechsel nur ausbezahlt, soweit das Unternehmen zahlungsfähig ist.</p><div class="field"><label>Jahresbrutto</label><input id="ceoPay" type="number" min="0" max="' +
      price(s, 2000000) +
      '" value="' +
      b.ceoPay +
      '"></div>' +
      bizBtn('Gehalt speichern', 'setCeoPay()', 'primary'),
  );
}
function setCeoPay() {
  const b = s.company,
    v = Math.round(Number($('#ceoPay').value));
  if (!b || !Number.isFinite(v) || v < 0 || v > price(s, 2000000)) return;
  b.ceoPay = v;
  forceClose();
  finish('CEO-Gehalt angepasst.');
}
function availableDividend(b) {
  return Math.max(0, Math.min(Math.floor(b.cash * 0.5), Math.max(0, b.reports[0]?.profit || 0)));
}
function dividendModal() {
  const b = s.company,
    max = availableDividend(b);
  if (!b || b.bonusAge === s.age || !max) {
    toast('Keine ausschüttbaren Gewinne verfügbar.');
    return;
  }
  modal(
    'Gewinn ausschütten',
    '<p>Maximal ' +
      fmt(max) +
      ' Gesamtausschüttung. Du bekommst ' +
      (b.share / 100).toFixed(2) +
      '% davon abzüglich modellierter Abgaben.</p><div class="field"><label>Gesamtausschüttung</label><input id="divAmount" type="number" min="1" max="' +
      max +
      '" value="' +
      max +
      '"></div>' +
      bizBtn('Ausschütten', 'payDividend()', 'primary'),
  );
}
function payDividend() {
  const b = s.company,
    n = Math.round(Number($('#divAmount').value));
  if (!b || b.bonusAge === s.age || !Number.isFinite(n) || n <= 0 || n > availableDividend(b)) return;
  b.cash -= n;
  b.bonusAge = s.age;
  const net = Math.round(((n * b.share) / 10000) * 0.75);
  earn(s, net, 'Gewinnausschüttung · ' + b.name);
  addLog(s, 'Du erhältst ' + fmt(net) + ' Netto-Gewinnausschüttung.', 'Unternehmen', 'good');
  forceClose();
  finish('Gewinn ausgeschüttet.');
}
function valuationModal() {
  const b = s.company;
  if (!b) return;
  modal(
    'Unternehmensbewertung',
    '<div class="metric-grid">' +
      metric('Unternehmenswert', fmt(companyValue(s))) +
      metric('Wert deiner Anteile', fmt((companyValue(s) * b.share) / 10000)) +
      '</div><p>Die Spiel-Bewertung berücksichtigt Firmenkasse, Standorte und die Gewinne der letzten Geschäftsjahre. Sie ist kein garantierter Verkaufspreis.</p>' +
      bizBtn('Schließen', 'closeModal()', 'primary'),
  );
}
function sellCompanyModal() {
  const b = s.company;
  if (!b || b.years < 1) return;
  const proceeds = Math.round(((companyValue(s) * b.share) / 10000) * 0.94);
  modal(
    'Unternehmen verkaufen?',
    '<p>Du erhältst ein vereinfachtes Kaufangebot für deine gesamten Anteile an ' +
      esc(b.name) +
      '.</p><div class="metric-grid">' +
      metric('Deine Beteiligung', (b.share / 100).toFixed(1) + '%') +
      metric('Netto-Verkaufserlös (Spiel)', fmt(proceeds)) +
      '</div><p>Die CEO-Tätigkeit und alle weiteren Firmengewinne enden.</p>' +
      bizBtn('Verkauf abschließen', 'sellCompany()', 'danger') +
      bizBtn('Behalten', 'closeModal()'),
  );
}
function sellCompany() {
  const b = s.company;
  if (!b || b.years < 1) return;
  const proceeds = Math.round(((companyValue(s) * b.share) / 10000) * 0.94);
  s.companyArchive.unshift({
    name: b.name,
    industry: b.industry,
    year: birthYear(s),
    outcome: 'Verkauft',
    value: proceeds,
    reports: b.reports,
  });
  s.company = null;
  earn(s, proceeds, 'Unternehmensverkauf · ' + b.name);
  addLog(s, 'Du verkaufst deine Anteile an ' + b.name + ' für ' + fmt(proceeds) + '.', 'Unternehmen', 'good');
  forceClose();
  go('career', 'current');
  finish('Unternehmen verkauft.');
}
function companyAdvice() {
  const b = s.company;
  if (!b) return;
  const f = projectCompany(s, b),
    unsold = f.products.reduce((n, p) => n + p.produced - p.sold, 0),
    planned = b.products.reduce((n, p) => n + p.plan, 0);
  modal(
    'Unternehmensberatung',
    '<div class="detail-card"><h3>Analyse deines Geschäfts</h3><p>' +
      (f.profit < 0
        ? 'Deine prognostizierten Ausgaben sind höher als die Einnahmen. Überprüfe Gehälter, Stückkosten und Preise.'
        : 'Bei aktuellen Plänen ist ein Gewinn möglich. Prüfe, ob Erweiterungen sinnvoll sind.') +
      '</p><p>' +
      (unsold > 0
        ? formatQty(unsold) + ' Einheiten bleiben voraussichtlich unverkauft. Passe die Produktion an.'
        : 'Die aktuelle Produktion ist voraussichtlich gut ausgelastet.') +
      '</p><p>' +
      (planned > f.cap
        ? 'Deine Belegschaft kann den gesamten Plan noch nicht herstellen. Stelle Personal ein oder reduziere Mengen.'
        : 'Die aktuelle Produktionskapazität reicht für deinen Plan.') +
      '</p></div>' +
      bizBtn('Verstanden', 'closeModal()', 'primary'),
  );
}
function premiumJobPage() {
  return (
    heading('Top-Verdiener', 'Diese Karrierewege ermöglichen hohe Gehälter im Spiel.') +
    bizBtn('Zur Karriere', "go('career','current')") +
    '<div class="card"><div class="biz-product-list">' +
    [...PREMIUM_JOBS]
      .sort((a, b) => b.salary - a.salary)
      .map((j) => {
        const ok =
            s.age >= 18 &&
            s.school.finished &&
            !s.study &&
            !s.retired &&
            !s.company &&
            !s.politics.paid &&
            s.politics.rank < 2 &&
            hasQualification(s, j),
          req = j.requires
            ? j.requires
                .map((id) => [...STUDIES, ...TRAINING].find((x) => x.id === id)?.name || id)
                .join(' oder ')
            : 'Talent ≥ ' + j.threshold + '%';
        return (
          '<div class="biz-job-row"><span>' +
          j.icon +
          '</span><div><h3>' +
          esc(j.name) +
          '</h3><small>' +
          esc(req) +
          (j.minYears ? ' · ' + j.minYears + ' Berufsjahre' : '') +
          '</small><b>' +
          fmt(netIncomeV11(s, salary(s, j.salary)) / 12) +
          ' netto / Monat (Einstieg)</b><small>' +
          fmt(salary(s, j.salary)) +
          ' brutto / Jahr</small></div>' +
          bizBtn(ok ? 'Bewerben' : 'Gesperrt', "jobModal('" + j.id + "')", 'primary', !ok) +
          '</div>'
        );
      })
      .join('') +
    '</div><p class="small">Fiktive und vereinfachte Spielgehälter, keine reale Gehaltsauskunft.</p></div>'
  );
}
const careerBusinessBase = careerView;
careerView = function () {
  const t = tab || 'current';
  if (t === 'premiumjobs') return premiumJobPage();
  if (['company', 'products', 'team', 'reports', 'capital'].includes(t)) return businessPage(t);
  if (s.company && t === 'current')
    return (
      heading('Karriere', 'Du leitest dein eigenes Unternehmen.') +
      companyEntry() +
      companyHero(s.company) +
      '<div class="card">' +
      bizBtn('Firma verwalten', "go('career','company')", 'primary') +
      '<p class="muted">Für eine andere Vollzeittätigkeit musst du zuerst deine Unternehmensanteile verkaufen.</p></div>'
    );
  let html = careerBusinessBase();
  if (['current', 'jobs', 'special'].includes(t)) {
    const i = html.indexOf('<div class="card');
    html = i >= 0 ? html.slice(0, i) + companyEntry() + html.slice(i) : html + companyEntry();
  }
  return html;
};
