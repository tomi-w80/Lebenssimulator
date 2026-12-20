/* Version 25 · Etappe 3: Wirtschaft und Finanzen
   - Kreditverträge (Ratenkredit, Hypothek) mit festem Zins, Laufzeit, Annuität, Bonitätsprüfung,
     Sondertilgung, Zinsbindung; Sparpläne (Sparbuch, ab 1950 Fonds). Gespeichert in l.finance25.
     Der bisherige Kreditrahmen (l.loan) bleibt als flexibler Dispokredit bestehen.
   - Historische Wirtschaftskrisen je Land und Jahr, ab der Gegenwart zufällige Krisen.
     Laufende Krise in l.crisis25, Verlauf in l.crises25.
   - Benannte Konkurrenzunternehmen (company.rivals25), Preiskämpfe, Pleiten, eigene Übernahmen
     und Übernahmeangebote für dein Unternehmen (company.bid25).
   Alle Werte sind Spielmechaniken, keine Finanzberatung. */

const money25 = (l, v) => (eraRate(l) === 1 ? Math.round(v) : round2(v));
const year25 = (l) => eraYear(l);
const cap25 = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// --- Wirtschaftskrisen ---
// [Jahr, Länder ('*' = alle), Konjunktur, Titel, Beschreibung, Dauer in Jahren, Folgen]
// Folgen: market = Kursänderung in %, inflation = zusätzliche Teuerung pro Jahr,
// jobs = Risiko, die Stelle zu verlieren, bank = Anteil des Sparguthabens, der erhalten bleibt,
// hyper = Anteil von Bargeld, Ersparnissen UND Schulden, der nach einer Hyperinflation übrig bleibt.
const CRISES25 = [
  [
    1557,
    ['ES', 'PT', 'FR'],
    'recession',
    'Staatsbankrott',
    'Die spanische Krone kann ihre Schulden nicht bezahlen. Handelshäuser geraten ins Wanken.',
    2,
    { market: -20 },
  ],
  [
    1621,
    ['DE', 'AT', 'CH'],
    'inflation',
    'Kipper- und Wipperzeit',
    'Münzen werden mit immer weniger Silber geprägt. Die Preise steigen rasant.',
    2,
    { inflation: 6 },
  ],
  [
    1720,
    ['GB', 'FR'],
    'recession',
    'Spekulationsblase platzt',
    'Südsee- und Mississippi-Aktien stürzen ab. Viele Anleger verlieren ihr Vermögen.',
    2,
    { market: -60 },
  ],
  [
    1816,
    ['DE', 'AT', 'CH', 'FR', 'GB'],
    'inflation',
    'Jahr ohne Sommer',
    'Missernten nach einem Vulkanausbruch treiben die Brotpreise in die Höhe.',
    1,
    { inflation: 6 },
  ],
  [
    1846,
    ['DE', 'AT', 'FR', 'GB'],
    'recession',
    'Hungerkrise',
    'Kartoffelfäule und Missernten. Viele Familien wandern aus.',
    2,
    { inflation: 4 },
  ],
  [
    1857,
    '*',
    'recession',
    'Erste Weltwirtschaftskrise',
    'Eine Bankenkrise in New York breitet sich über Hamburg und London aus.',
    2,
    { market: -25, jobs: 0.06 },
  ],
  [
    1873,
    ['DE', 'AT', 'CH', 'US'],
    'recession',
    'Gründerkrach',
    'Nach dem Gründerboom bricht die Börse ein. Viele junge Firmen gehen pleite.',
    4,
    { market: -40, jobs: 0.08 },
  ],
  [
    1907,
    ['US', 'CA'],
    'recession',
    'Bankenpanik',
    'Kundinnen und Kunden stürmen die Banken.',
    1,
    { market: -30 },
  ],
  [
    1914,
    ['DE', 'AT', 'FR', 'GB'],
    'inflation',
    'Kriegswirtschaft',
    'Der Krieg verschlingt Rohstoffe, Lebensmittel werden rationiert.',
    4,
    { inflation: 7 },
  ],
  [
    1923,
    ['DE'],
    'inflation',
    'Hyperinflation',
    'Das Geld verliert stündlich an Wert. Ersparnisse sind wertlos – aber auch Schulden.',
    1,
    { hyper: 0.03 },
  ],
  [
    1929,
    '*',
    'recession',
    'Weltwirtschaftskrise',
    'Der Börsenkrach in New York stürzt die Welt in die Krise. Millionen verlieren ihre Arbeit.',
    4,
    { market: -45, jobs: 0.15 },
  ],
  [
    1931,
    ['DE', 'AT'],
    'recession',
    'Bankenkrise',
    'Große Banken brechen zusammen, die Schalter bleiben geschlossen.',
    1,
    { market: -20, bank: 0.8 },
  ],
  [
    1973,
    '*',
    'inflation',
    'Ölkrise',
    'Der Ölpreis vervierfacht sich, es gibt autofreie Sonntage.',
    2,
    { inflation: 5, jobs: 0.04 },
  ],
  [1979, '*', 'inflation', 'Zweite Ölkrise', 'Der Ölpreis steigt erneut stark an.', 2, { inflation: 4 }],
  [
    1987,
    '*',
    'normal',
    'Schwarzer Montag',
    'Die Börsen weltweit stürzen an einem einzigen Tag ab.',
    1,
    { market: -22 },
  ],
  [
    1990,
    ['JP'],
    'recession',
    'Platzen der Blase',
    'Aktien- und Immobilienpreise in Japan brechen ein.',
    3,
    { market: -40 },
  ],
  [
    2000,
    '*',
    'recession',
    'Dotcom-Blase',
    'Internetaktien verlieren den größten Teil ihres Werts.',
    2,
    { market: -35, jobs: 0.04 },
  ],
  [
    2008,
    '*',
    'recession',
    'Finanzkrise',
    'Nach dem Zusammenbruch einer US-Großbank wanken Banken weltweit.',
    2,
    { market: -40, jobs: 0.07 },
  ],
  [
    2020,
    '*',
    'recession',
    'Pandemie',
    'Geschäfte schließen, Kurzarbeit und Lieferengpässe.',
    1,
    { market: -15, jobs: 0.05 },
  ],
  [
    2022,
    '*',
    'inflation',
    'Energiekrise',
    'Energie und Lebensmittel werden deutlich teurer.',
    2,
    { inflation: 6 },
  ],
];
// Zufällige Krisen nach der Gegenwart (die Zukunft ist offen).
const FUTURE_CRISES25 = [
  [
    'recession',
    'Bankenkrise',
    'Eine große Bank gerät in Schieflage, Kredite werden knapp.',
    2,
    { market: -30, jobs: 0.05 },
  ],
  ['normal', 'Börsencrash', 'Überbewertete Technologieaktien stürzen ab.', 1, { market: -35 }],
  ['inflation', 'Rohstoffkrise', 'Knappe Rohstoffe treiben die Preise.', 2, { inflation: 5 }],
  [
    'recession',
    'Weltweite Rezession',
    'Handelskonflikte bremsen die Weltwirtschaft.',
    2,
    { market: -20, jobs: 0.06 },
  ],
];
const CRISIS_ICON25 = { recession: '📉', inflation: '💸', normal: '💥' };

function crisisList25(l) {
  l.crises25 ??= [];
  return l.crises25;
}
function crisisStart25(l, [kind, title, text, years, fx], year) {
  const icon = CRISIS_ICON25[kind] || '💥';
  crisisList25(l).unshift({ year, title, text, icon });
  if (l.crises25.length > 30) l.crises25.length = 30;
  l.crisis25 = { title, kind, until: year + years, inflation: fx.inflation || 0 };
  if (kind !== 'normal' && l.economy) l.economy.cycle = kind;
  addLog(l, icon + ' ' + title + ': ' + text, 'Finanzen', 'bad');
  if (typeof newsAdd19 === 'function') newsAdd19(l, 'Wirtschaft', title, text);
  const notes = [];
  if (fx.market) {
    const f = 1 + fx.market / 100;
    if (l.invest > 0) l.invest = money25(l, l.invest * f);
    if (l.market)
      Object.values(l.market).forEach((x) => typeof x.price === 'number' && (x.price = round2(x.price * f)));
    for (const p of fin25(l).plans) if (p.kind === 'fund') p.balance = money25(l, p.balance * f);
    notes.push('Kapitalanlagen ' + fx.market + ' %');
  }
  if (fx.bank && l.bank > 0) {
    const lost = money25(l, l.bank * (1 - fx.bank));
    l.bank = money25(l, l.bank - lost);
    notes.push('Verlust auf dem Sparkonto: ' + money(l, lost));
  }
  if (fx.hyper) {
    const h = fx.hyper,
      m = (o, k) => (o[k] = money25(l, (o[k] || 0) * h));
    ['cash', 'bank', 'loan'].forEach((k) => m(l, k));
    for (const x of fin25(l).loans) (m(x, 'balance'), m(x, 'payment'));
    for (const x of fin25(l).plans) (m(x, 'balance'), m(x, 'amount'));
    notes.push('Bargeld, Ersparnisse und Schulden sind praktisch wertlos geworden');
  }
  if (fx.jobs && l.job && !l.royal && (l.politics?.rank || 0) < 2 && Math.random() < fx.jobs) {
    addLog(
      l,
      'Dein Arbeitgeber muss in der Krise Stellen abbauen. Du verlierst deine Arbeit.',
      'Beruf',
      'bad',
    );
    l.job = null;
  }
  if (notes.length) addLog(l, 'Folgen für dich: ' + notes.join(' · ') + '.', 'Finanzen', 'bad');
}
function crisisYear25(l) {
  const year = year25(l),
    e = l.economy;
  if (!e) return;
  if (l.crisis25 && year < l.crisis25.until) {
    if (l.crisis25.kind !== 'normal') e.cycle = l.crisis25.kind;
    if (l.crisis25.inflation) {
      e.inflation = (e.inflation || 0) + l.crisis25.inflation;
      e.index = Math.round(Math.min(25, (e.index || 1) * (1 + l.crisis25.inflation / 100)) * 10000) / 10000;
    }
  } else if (l.crisis25) {
    addLog(
      l,
      '🌤️ Die ' + l.crisis25.title + ' ist überstanden. Die Wirtschaft erholt sich.',
      'Finanzen',
      'good',
    );
    if (l.crisis25.kind !== 'normal') e.cycle = 'recovery';
    l.crisis25 = null;
  }
  const seen = new Set(crisisList25(l).map((c) => c.year + c.title));
  const fixed = CRISES25.find(
    (c) => c[0] === year && (c[1] === '*' || c[1].includes(l.country)) && !seen.has(year + c[3]),
  );
  if (fixed) crisisStart25(l, fixed.slice(2), year);
  else if (year > PRESENT_YEAR && !l.crisis25 && Math.random() < 0.035)
    crisisStart25(l, pick(FUTURE_CRISES25), year);
}

// --- Kredite und Sparpläne ---
function fin25(l) {
  l.finance25 ??= { loans: [], plans: [], next: 1 };
  l.finance25.loans ??= [];
  l.finance25.plans ??= [];
  l.finance25.next ??= 1;
  return l.finance25;
}
// Zinsaufschlag früherer Zeiten (Kredit war knapp und riskant).
function eraPremium25(year) {
  return year < 1700 ? 6 : year < 1800 ? 4 : year < 1900 ? 2 : year < 1950 ? 1 : 0;
}
function offerRate25(l, kind) {
  const base = l.economy?.loanRate ?? 3.5,
    adj = kind === 'mortgage' ? -0.6 : 2.5;
  return Math.max(0.5, Math.round((base + adj + eraPremium25(year25(l))) * 10) / 10);
}
function loanName25(l, kind) {
  const y = year25(l);
  if (kind === 'mortgage') return y < 1770 ? 'Grundpfand-Darlehen' : 'Hypothek';
  return y < 1850 ? 'Privatdarlehen' : y < 1950 ? 'Darlehen' : 'Ratenkredit';
}
function lender25(l) {
  const y = year25(l);
  return y < 1700 ? 'Geldverleiher' : y < 1800 ? 'Bankhaus' : y < 1850 ? 'Sparkasse' : 'Bank';
}
const planAvailable25 = (l, kind) => year25(l) >= (kind === 'fund' ? 1950 : 1778);
function planName25(l, kind) {
  return kind === 'fund' ? 'Fondssparplan' : year25(l) < 1900 ? 'Sparkassenbuch' : 'Sparplan';
}
// Artikel: die Hypothek, der Ratenkredit/Sparplan, das Darlehen/Sparkassenbuch.
function art25(name, form) {
  const g = /Hypothek$/.test(name) ? 'f' : /(kredit|plan)$/i.test(name) ? 'm' : 'n';
  const forms = {
    ein: { m: 'einen', f: 'eine', n: 'ein' },
    dein: { m: 'dein', f: 'deine', n: 'dein' },
    deinen: { m: 'deinen', f: 'deine', n: 'dein' },
  };
  return forms[form][g] + ' ' + name;
}
function annuity25(amount, rate, years) {
  const r = rate / 100;
  if (years <= 0) return amount;
  return r === 0 ? amount / years : (amount * r) / (1 - Math.pow(1 + r, -years));
}
const loanPayments25 = (l) => fin25(l).loans.reduce((n, x) => n + (x.balance > 0 ? x.payment : 0), 0);
const loanDebt25 = (l) => fin25(l).loans.reduce((n, x) => n + Math.max(0, x.balance), 0);
const planAssets25 = (l) => fin25(l).plans.reduce((n, x) => n + Math.max(0, x.balance), 0);
function mortgageRoom25(l, asset) {
  if (!asset || asset.kind !== 'house') return 0;
  const used = fin25(l)
    .loans.filter((x) => x.asset === asset.id)
    .reduce((n, x) => n + x.balance, 0);
  return Math.max(0, Math.floor(asset.value * 0.8 - used));
}
// Bonitätsprüfung: Alle Raten zusammen höchstens 40 % des Nettoeinkommens.
function loanCheck25(l, kind, amount, years, assetId) {
  if (!l.alive || l.age < 18) return 'Kredite gibt es erst ab 18 Jahren.';
  if (!(amount > 0) || !(years > 0)) return 'Bitte Betrag und Laufzeit angeben.';
  const rate = offerRate25(l, kind),
    pay = annuity25(amount, rate, years),
    net = Math.max(0, financeSnapshot(l).net || 0),
    existing = loanPayments25(l) + (l.loan > 0 ? l.loan * 0.08 : 0);
  if (kind === 'mortgage') {
    const asset = l.assets.find((a) => a.id === assetId);
    if (!asset) return 'Eine Hypothek braucht eine eigene Immobilie als Sicherheit.';
    if (amount > mortgageRoom25(l, asset))
      return (
        'Höchstens 80 % des Immobilienwerts lassen sich beleihen (' +
        money(l, mortgageRoom25(l, asset)) +
        ' frei).'
      );
  } else if (amount > Math.max(price(l, 2000), net * 3))
    return 'So viel verleiht dir die ' + lender25(l) + ' ohne Sicherheit nicht.';
  if (existing + pay > net * 0.4)
    return (
      'Die ' +
      lender25(l) +
      ' lehnt ab: Die jährliche Rate von ' +
      money(l, pay) +
      ' wäre zu hoch für dein Einkommen.'
    );
  return null;
}
function takeLoan25(l, kind, amount, years, assetId = null, quiet = false) {
  amount = money25(l, amount);
  years = Math.round(years);
  const err = quiet ? null : loanCheck25(l, kind, amount, years, assetId);
  if (err) return err;
  const f = fin25(l),
    rate = offerRate25(l, kind),
    year = year25(l);
  const loan = {
    id: 'k' + f.next++,
    kind,
    name: loanName25(l, kind),
    principal: amount,
    balance: amount,
    rate,
    years,
    left: years,
    payment: money25(l, annuity25(amount, rate, years)),
    start: year,
    asset: assetId,
    fixUntil: kind === 'mortgage' ? year + Math.min(10, years) : year + years,
  };
  f.loans.push(loan);
  if (!quiet) {
    l.cash += amount;
    l.yearFinance?.push({ label: loan.name + ' (Auszahlung)', value: amount });
    addLog(
      l,
      'Du nimmst ' +
        art25(loan.name, 'ein') +
        ' über ' +
        money(l, amount) +
        ' auf: ' +
        String(rate).replace('.', ',') +
        ' % Zinsen, ' +
        years +
        ' Jahre, ' +
        money(l, loan.payment) +
        ' pro Jahr.',
      'Finanzen',
    );
  }
  return loan;
}
function repayLoan25(l, id, amount) {
  const x = fin25(l).loans.find((k) => k.id === id);
  if (!x) return 'Kredit nicht gefunden.';
  amount = money25(l, Math.min(amount, x.balance, l.cash));
  if (!(amount > 0)) return 'Kein Betrag verfügbar.';
  // Sondertilgung: bei Hypotheken während der Zinsbindung kostet sie eine kleine Vorfälligkeitsgebühr.
  const fee = x.kind === 'mortgage' && year25(l) < x.fixUntil ? money25(l, amount * 0.02) : 0;
  l.cash = money25(l, l.cash - amount - fee);
  l.yearFinance?.push({ label: 'Sondertilgung · ' + x.name, value: -(amount + fee) });
  x.balance = money25(l, x.balance - amount);
  if (x.balance <= 0.005) loanDone25(l, x);
  else x.payment = money25(l, Math.min(x.payment, annuity25(x.balance, x.rate, Math.max(1, x.left))));
  addLog(
    l,
    'Sondertilgung: ' +
      money(l, amount) +
      ' für ' +
      art25(x.name, 'deinen') +
      (fee ? ' (Gebühr ' + money(l, fee) + ')' : '') +
      '.',
    'Finanzen',
    'good',
  );
  return null;
}
function loanDone25(l, x) {
  x.balance = 0;
  fin25(l).loans = fin25(l).loans.filter((k) => k !== x);
  addLog(l, '🎉 ' + cap25(art25(x.name, 'dein')) + ' ist vollständig abbezahlt.', 'Finanzen', 'good');
}
function startPlan25(l, kind, amount, years) {
  if (!l.alive || l.age < 16) return 'Sparpläne gibt es ab 16 Jahren.';
  if (!planAvailable25(l, kind))
    return kind === 'fund' ? 'Fondssparpläne gibt es erst ab 1950.' : 'Sparkassen gibt es erst ab 1778.';
  amount = money25(l, amount);
  if (!(amount > 0) || !(years > 0)) return 'Bitte Betrag und Laufzeit angeben.';
  const f = fin25(l);
  const plan = {
    id: 's' + f.next++,
    kind,
    name: planName25(l, kind),
    amount,
    balance: 0,
    years: Math.round(years),
    paid: 0,
    start: year25(l),
  };
  f.plans.push(plan);
  addLog(
    l,
    'Du startest ' +
      art25(plan.name, 'ein') +
      ' über ' +
      money(l, amount) +
      ' pro Jahr für ' +
      plan.years +
      ' Jahre.',
    'Finanzen',
  );
  return plan;
}
function endPlan25(l, id, reason = 'gekündigt') {
  const f = fin25(l),
    p = f.plans.find((x) => x.id === id);
  if (!p) return 'Sparplan nicht gefunden.';
  l.bank = money25(l, l.bank + p.balance);
  f.plans = f.plans.filter((x) => x !== p);
  addLog(
    l,
    cap25(art25(p.name, 'dein')) +
      ' ist ' +
      reason +
      ': ' +
      money(l, p.balance) +
      ' gehen auf dein Sparkonto.',
    'Finanzen',
    'good',
  );
  return null;
}
function financeYear25(l) {
  const f = fin25(l),
    year = year25(l);
  for (const x of [...f.loans]) {
    if (x.balance <= 0) {
      loanDone25(l, x);
      continue;
    }
    if (year >= x.fixUntil && x.left > 0 && x.kind === 'mortgage') {
      const rate = offerRate25(l, 'mortgage');
      if (rate !== x.rate)
        addLog(
          l,
          'Die Zinsbindung für ' +
            art25(x.name, 'deinen') +
            ' endet. Neuer Zins: ' +
            String(rate).replace('.', ',') +
            ' %.',
          'Finanzen',
        );
      x.rate = rate;
      x.fixUntil = year + Math.min(10, x.left);
      x.payment = money25(l, annuity25(x.balance, x.rate, x.left));
    }
    const interest = money25(l, (x.balance * x.rate) / 100),
      pay = money25(l, Math.min(x.payment, x.balance + interest));
    x.balance = money25(l, x.balance + interest - pay);
    x.left = Math.max(0, x.left - 1);
    l.cash = money25(l, l.cash - pay);
    l.yearFinance?.push({ label: 'Rate · ' + x.name, value: -pay });
    if (x.balance <= 0.005) loanDone25(l, x);
    else if (x.left === 0) x.payment = money25(l, x.balance + (x.balance * x.rate) / 100);
  }
  for (const p of [...f.plans]) {
    if (p.balance > 0) {
      const growth =
        p.kind === 'fund' ? marketChangeV11(l, { id: 'plan25', min: -18, max: 24 }) / 100 : savingsRateV11(l);
      p.balance = money25(l, p.balance * (1 + growth));
    }
    if (l.cash >= p.amount) {
      l.cash = money25(l, l.cash - p.amount);
      l.yearFinance?.push({ label: 'Sparrate · ' + p.name, value: -p.amount });
      p.balance = money25(l, p.balance + p.amount);
      p.paid++;
    } else
      addLog(
        l,
        'Die Sparrate für ' +
          art25(p.name, 'deinen') +
          ' fällt dieses Jahr aus: zu wenig Geld auf dem Konto.',
        'Finanzen',
      );
    if (year - p.start >= p.years) endPlan25(l, p.id, 'ausgelaufen');
  }
  settleShortfallV11(l);
}

// Immobilienkauf mit Finanzierung: Der Kredit wird zur Hypothek mit fester Laufzeit.
const buyAssetFinance25 = buyAsset;
buyAsset = function (t, i, fin) {
  const loanBefore = s.loan,
    ids = new Set(s.assets.map((a) => a.id));
  const r = buyAssetFinance25(t, i, fin);
  const added = s.loan - loanBefore,
    asset = s.assets.find((a) => !ids.has(a.id));
  if (fin && t === 'shop' && added > 0 && asset) {
    s.loan = money25(s, s.loan - added);
    takeLoan25(s, 'mortgage', added, 25, asset.id, true);
    addLog(s, 'Die Finanzierung läuft als ' + loanName25(s, 'mortgage') + ' über 25 Jahre.', 'Finanzen');
    render();
  }
  return r;
};
// Verkauf einer belasteten Immobilie: Der Erlös löst die Hypothek ab.
const sellAssetFinance25 = sellAsset;
sellAsset = function (aid) {
  const tied = fin25(s).loans.filter((x) => x.asset === aid);
  const r = sellAssetFinance25(aid);
  if (tied.length && !s.assets.some((a) => a.id === aid)) {
    for (const x of tied) {
      const pay = money25(s, Math.min(x.balance, Math.max(0, s.cash)));
      s.cash = money25(s, s.cash - pay);
      s.loan = money25(s, s.loan + (x.balance - pay));
      addLog(
        s,
        'Der Verkaufserlös löst ' + art25(x.name, 'deinen') + ' ab (' + money(s, x.balance) + ').',
        'Finanzen',
      );
      x.balance = 0;
      fin25(s).loans = fin25(s).loans.filter((k) => k !== x);
    }
    render();
  }
  return r;
};
const netWorthFinance25 = netWorth;
netWorth = function (l) {
  return netWorthFinance25(l) + (l.finance25 ? planAssets25(l) - loanDebt25(l) : 0);
};
const financeSnapshotFinance25 = financeSnapshot;
financeSnapshot = function (l) {
  const f = financeSnapshotFinance25(l);
  if (!l.finance25) return f;
  f.total += planAssets25(l);
  f.debts = (f.debts || 0) + loanDebt25(l);
  f.netWorth = netWorth(l);
  f.monthly = Math.round((f.monthly || 0) + loanPayments25(l) / 12);
  return f;
};
// Währungsreform: Kreditverträge, Sparpläne werden mit umgestellt (Indexierung nicht – Schulden sind nominal).
const scaleMoneyFinance25 = scaleMoney25;
scaleMoney25 = function (l, f, all) {
  scaleMoneyFinance25(l, f, all);
  if (!all || !l.finance25 || !Number.isFinite(f) || f <= 0 || f === 1) return;
  for (const x of l.finance25.loans)
    ['principal', 'balance', 'payment'].forEach((k) => (x[k] = round2(x[k] * f)));
  for (const x of l.finance25.plans) ['amount', 'balance'].forEach((k) => (x[k] = round2(x[k] * f)));
};

// --- Konkurrenzunternehmen und Übernahmen ---
const RIVAL_PREFIX25 = [
  'Nord',
  'Süd',
  'Rhein',
  'Stadt',
  'Kontinental',
  'Union',
  'Alpen',
  'Hanse',
  'Ost',
  'West',
];
function rivalLegal25(l) {
  const y = year25(l),
    en = ['GB', 'US', 'CA', 'AU', 'NZ'].includes(l.country),
    de = ['DE', 'AT', 'CH'].includes(l.country);
  if (y < 1850) return pick(['& Co.', '& Söhne', 'Handelshaus']);
  if (en) return y < 1900 ? pick(['& Co.', 'Company']) : pick(['Ltd.', 'Inc.', 'Group']);
  if (de) return y < 1892 ? pick(['AG', '& Co.']) : pick(['GmbH', 'AG', 'GmbH & Co. KG']);
  return y < 1900 ? '& Cie' : pick(['S.A.', 'Gruppe']);
}
function newRival25(l, b) {
  const word = (industryOf(b)?.name || 'Handel').split(/[ &,]/)[0],
    family = pick(nameSet(l.country)[2]),
    legal = rivalLegal25(l);
  const name =
    legal === 'Handelshaus'
      ? 'Handelshaus ' + family
      : Math.random() < 0.5
        ? family + ' ' + word + ' ' + legal
        : pick(RIVAL_PREFIX25) + word.toLowerCase() + ' ' + legal;
  return {
    id: 'r' + Math.random().toString(36).slice(2, 8),
    name,
    power: rand(35, 75),
    sites: rand(1, Math.max(2, b.sites + 2)),
    since: year25(l),
  };
}
function rivals25(l) {
  const b = l.company;
  if (!b) return [];
  if (!b.rivals25) {
    b.rivals25 = [];
    for (let i = 0; i < 3; i++) b.rivals25.push(newRival25(l, b));
  }
  return b.rivals25;
}
function rivalValue25(l, b, r) {
  const d = industryOf(b);
  return money25(
    l,
    price(l, (d?.site || 50000) * r.sites * (0.6 + r.power / 100)) + salary(l, (d?.wage || 30000) * r.sites),
  );
}
function rivalsYear25(l) {
  const b = l.company;
  if (!b) return;
  const list = rivals25(l),
    cycle = l.economy?.cycle;
  for (const r of [...list]) {
    r.power = clamp(r.power + rand(-6, 6) + (cycle === 'boom' ? 2 : cycle === 'recession' ? -3 : 0), 5, 98);
    if (r.power > 70 && Math.random() < 0.25) r.sites++;
    if (r.power < 15 || (cycle === 'recession' && r.power < 30 && Math.random() < 0.3)) {
      b.rivals25 = b.rivals25.filter((x) => x !== r);
      b.demand = clamp(b.demand + 5, 40, 95);
      addLog(
        l,
        '🏚️ Konkurrent ' + r.name + ' ist pleite. Kundschaft wechselt zu ' + b.name + '.',
        'Unternehmen',
        'good',
      );
    }
  }
  if (b.rivals25.length < 3 && Math.random() < 0.25) {
    const r = newRival25(l, b);
    b.rivals25.push(r);
    addLog(l, '🏭 Neue Konkurrenz: ' + r.name + ' drängt auf den Markt.', 'Unternehmen');
  }
  const top = [...b.rivals25].sort((a, c) => c.power - a.power)[0];
  const avg = b.rivals25.length ? b.rivals25.reduce((n, r) => n + r.power, 0) / b.rivals25.length : 40;
  b.demand = clamp(Math.round(b.demand + (50 - avg) / 10), 40, 95);
  if (top && top.power > 60 && Math.random() < 0.06) {
    b.demand = clamp(b.demand - 6, 40, 95);
    addLog(
      l,
      '⚔️ ' + top.name + ' beginnt einen Preiskampf. Die Nachfrage nach deinen Produkten sinkt.',
      'Unternehmen',
      'bad',
    );
  }
  // Übernahmeangebote für dein Unternehmen
  if (b.bid25 && year25(l) > b.bid25.year) {
    addLog(l, 'Das Übernahmeangebot von ' + b.bid25.name + ' ist verfallen.', 'Unternehmen');
    b.bid25 = null;
  }
  const hostile = b.listed && b.share < 5000;
  if (!b.bid25 && top && top.power > 55 && b.years >= 3 && Math.random() < (hostile ? 0.12 : 0.04)) {
    const offer = money25(l, ((companyValue(l) * b.share) / 10000) * (rand(110, 135) / 100));
    if (offer > 0) {
      b.bid25 = { rival: top.id, name: top.name, price: offer, year: year25(l), hostile };
      addLog(
        l,
        '📨 ' +
          top.name +
          ' bietet ' +
          money(l, offer) +
          ' für deine Anteile an ' +
          b.name +
          '. Entscheide im Unternehmen.',
        'Unternehmen',
      );
    }
  }
}
function takeRival25(rid) {
  const b = s.company,
    r = b && rivals25(s).find((x) => x.id === rid);
  if (!b || !r || s.age < 18 || s.used.takeover) return;
  const cost = rivalValue25(s, b, r);
  if (b.cash < cost) return toast('Die Firmenkasse reicht dafür nicht.');
  b.cash = money25(s, b.cash - cost);
  b.sites = Math.min(500, b.sites + r.sites);
  b.employees = Math.min(b.sites * 20, b.employees + r.sites * 5);
  b.demand = clamp(b.demand + Math.round(r.power / 8), 40, 95);
  b.rivals25 = b.rivals25.filter((x) => x !== r);
  s.used.takeover = 1;
  addLog(
    s,
    '🤝 ' + b.name + ' übernimmt ' + r.name + ' für ' + money(s, cost) + ' (+' + r.sites + ' Standorte).',
    'Unternehmen',
    'good',
  );
  forceClose();
  finish('Übernahme abgeschlossen.');
}
function sellToRival25(l, reason) {
  const b = l.company,
    bid = b?.bid25;
  if (!bid) return;
  l.companyArchive.unshift({
    name: b.name,
    industry: b.industry,
    year: year25(l),
    outcome: 'Übernommen von ' + bid.name,
    value: bid.price,
    reports: b.reports,
  });
  l.company = null;
  earn(l, bid.price, 'Übernahme · ' + b.name);
  addLog(l, reason + ' ' + bid.name + ' zahlt dir ' + money(l, bid.price) + '.', 'Unternehmen', 'good');
}
function answerBid25(accept) {
  const b = s.company,
    bid = b?.bid25;
  if (!bid) return;
  if (accept) sellToRival25(s, 'Du verkaufst ' + b.name + '.');
  else if (bid.hostile && Math.random() < 0.4)
    sellToRival25(
      s,
      'Feindliche Übernahme: ' +
        bid.name +
        ' kauft an der Börse die Mehrheit von ' +
        b.name +
        ' gegen deinen Willen.',
    );
  else {
    b.bid25 = null;
    b.morale = clamp(b.morale + 3);
    addLog(
      s,
      'Du lehnst das Angebot von ' + bid.name + ' ab. ' + b.name + ' bleibt eigenständig.',
      'Unternehmen',
    );
  }
  forceClose();
  if (!s.company) go('career', 'current');
  finish();
}
function bidModal25() {
  const b = s.company,
    bid = b?.bid25;
  if (!bid) return;
  modal(
    'Übernahmeangebot',
    '<p><b>' +
      esc(bid.name) +
      '</b> möchte ' +
      esc(b.name) +
      ' kaufen.</p>' +
      simpleMetrics([
        ['Angebot für deine Anteile', fmt(bid.price)],
        ['Spiel-Bewertung deiner Anteile', fmt((companyValue(s) * b.share) / 10000)],
      ]) +
      (bid.hostile
        ? '<p class="small">Du hältst weniger als die Hälfte der Anteile. Lehnst du ab, kann der Konkurrent versuchen, die Mehrheit an der Börse zu kaufen.</p>'
        : '') +
      '<div class="button-row">' +
      btn('Verkaufen', 'answerBid25(true)', 'primary') +
      btn('Ablehnen', 'answerBid25(false)', 'secondary') +
      '</div>',
  );
}
function rivalModal25(rid) {
  const b = s.company,
    r = b && rivals25(s).find((x) => x.id === rid);
  if (!r) return;
  const cost = rivalValue25(s, b, r);
  modal(
    r.name,
    simpleMetrics([
      ['Marktstärke', r.power + ' %'],
      ['Standorte', String(r.sites)],
      ['Kaufpreis', fmt(cost)],
      ['Am Markt seit', String(r.since)],
    ]) +
      '<p>Eine Übernahme bringt dir die Standorte, Mitarbeitende und mehr Nachfrage. Einmal pro Jahr möglich, bezahlt aus der Firmenkasse.</p>' +
      '<div class="button-row">' +
      btn(
        'Übernehmen',
        'takeRival25(' + JSON.stringify(r.id) + ')',
        'primary',
        b.cash < cost || !!s.used.takeover || s.age < 18,
      ) +
      btn('Schließen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
function rivalGroup25() {
  const b = s.company;
  if (!b) return '';
  return simpleGroup(
    'Markt & Konkurrenz',
    (b.bid25
      ? [simpleItem('📨', 'Übernahmeangebot', b.bid25.name + ' bietet ' + fmt(b.bid25.price), 'bidModal25()')]
      : []
    ).concat(
      rivals25(s).map((r) =>
        simpleItem(
          '🏭',
          r.name,
          'Marktstärke ' + r.power + ' % · ' + r.sites + ' Standorte · ' + fmt(rivalValue25(s, b, r)),
          'rivalModal25(' + JSON.stringify(r.id) + ')',
        ),
      ),
    ),
  );
}
// Die alte, namenlose Übernahme zeigt jetzt die echten Konkurrenten.
takeoverModal = function () {
  const b = s.company;
  if (!b) return;
  modal('Konkurrent übernehmen', rivalGroup25() || '<p>Zurzeit gibt es keine Konkurrenz.</p>');
};
const simpleCompanyRivals25 = simpleCompany;
simpleCompany = function (...args) {
  const html = simpleCompanyRivals25(...args);
  return s.company && s.age >= 18 ? html + rivalGroup25() : html;
};
const runCompanyYearRivals25 = runCompanyYear;
runCompanyYear = function (l) {
  const r = runCompanyYearRivals25(l);
  if (l.company && l.alive) rivalsYear25(l);
  return r;
};

// --- Jahreswechsel ---
const yearAdvanceFinance25 = yearAdvance;
yearAdvance = function (l, opts) {
  const age = l.age;
  const r = yearAdvanceFinance25(l, opts);
  if (l.age !== age && l.alive) {
    crisisYear25(l);
    financeYear25(l);
  }
  return r;
};

// --- Anzeige ---
function creditPage25() {
  const f = fin25(s),
    y = year25(s);
  const houses = s.assets.filter((a) => a.kind === 'house' && mortgageRoom25(s, a) > 0);
  return (
    simpleTop('Kredite & Sparpläne', lender25(s) + ' · ' + y) +
    simpleMetrics([
      ['Kreditverträge', fmt(loanDebt25(s))],
      ['Raten pro Jahr', fmt(loanPayments25(s))],
      ['Sparpläne', fmt(planAssets25(s))],
      ['Dispo / Kreditrahmen', fmt(s.loan)],
    ]) +
    simpleGroup(
      'Deine Kredite',
      f.loans.length
        ? f.loans.map((x) =>
            simpleItem(
              x.kind === 'mortgage' ? '🏠' : '🧾',
              x.name,
              'Restschuld ' +
                fmt(x.balance) +
                ' · ' +
                String(x.rate).replace('.', ',') +
                ' % · noch ' +
                x.left +
                ' Jahre',
              'loanModal25(' + JSON.stringify(x.id) + ')',
            ),
          )
        : '<p class="muted simple-empty">Keine laufenden Kreditverträge.</p>',
    ) +
    simpleGroup(
      'Deine Sparpläne',
      f.plans.length
        ? f.plans.map((p) =>
            simpleItem(
              p.kind === 'fund' ? '📈' : '🐷',
              p.name,
              fmt(p.balance) + ' angespart · ' + fmt(p.amount) + ' pro Jahr · bis ' + (p.start + p.years),
              'planModal25(' + JSON.stringify(p.id) + ')',
            ),
          )
        : '<p class="muted simple-empty">Noch kein Sparplan.</p>',
    ) +
    simpleGroup('Neuer Vertrag', [
      simpleItem(
        '🧾',
        loanName25(s, 'credit') + ' beantragen',
        'Zins ab ' + String(offerRate25(s, 'credit')).replace('.', ',') + ' % · 1 bis 10 Jahre',
        'newLoanModal25("credit")',
        s.age < 18,
      ),
      simpleItem(
        '🏠',
        loanName25(s, 'mortgage') + ' auf eine Immobilie',
        houses.length
          ? 'Zins ab ' + String(offerRate25(s, 'mortgage')).replace('.', ',') + ' % · bis 80 % des Werts'
          : 'Braucht eine eigene, nicht voll belastete Immobilie',
        'newLoanModal25("mortgage")',
        s.age < 18 || !houses.length,
      ),
      simpleItem(
        '🐷',
        planName25(s, 'bank'),
        planAvailable25(s, 'bank')
          ? 'Jährlich sparen, ' + String(s.economy.savingsRate).replace('.', ',') + ' % Zinsen'
          : 'Sparkassen gibt es erst ab 1778',
        'newPlanModal25("bank")',
        s.age < 16 || !planAvailable25(s, 'bank'),
      ),
      simpleItem(
        '📈',
        'Fondssparplan',
        planAvailable25(s, 'fund') ? 'Chancen und Risiken der Börse' : 'Erst ab 1950',
        'newPlanModal25("fund")',
        s.age < 16 || !planAvailable25(s, 'fund'),
      ),
    ]) +
    '<p class="small">Die Bank prüft deine Bonität: Alle Raten zusammen dürfen höchstens 40 % deines Nettoeinkommens betragen. Werte und Zinsen sind Spielmechaniken.</p>'
  );
}
function numberField25(id, label, value, min, max, step = 1) {
  return (
    '<div class="field"><label for="' +
    id +
    '">' +
    esc(label) +
    '</label><input id="' +
    id +
    '" type="number" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    value +
    '" required></div>'
  );
}
function newLoanModal25(kind) {
  const houses = s.assets.filter((a) => a.kind === 'house' && mortgageRoom25(s, a) > 0);
  const mortgage = kind === 'mortgage';
  if (mortgage && !houses.length) return toast('Du brauchst eine eigene Immobilie als Sicherheit.');
  const net = Math.max(0, financeSnapshot(s).net || 0);
  modal(
    loanName25(s, kind),
    '<p>Angebot der ' +
      esc(lender25(s)) +
      ': <b>' +
      String(offerRate25(s, kind)).replace('.', ',') +
      ' %</b> Zinsen pro Jahr, fest für ' +
      (mortgage ? '10 Jahre' : 'die ganze Laufzeit') +
      '.</p><form id="loan25form">' +
      (mortgage
        ? '<div class="field"><label for="loan25asset">Sicherheit</label><select id="loan25asset">' +
          houses
            .map(
              (a) =>
                '<option value="' +
                esc(a.id) +
                '">' +
                esc(a.name) +
                ' · frei ' +
                esc(fmt(mortgageRoom25(s, a))) +
                '</option>',
            )
            .join('') +
          '</select></div>'
        : '') +
      numberField25(
        'loan25amount',
        'Betrag (' + currencyLabel(s) + ')',
        Math.max(1, Math.floor(mortgage ? mortgageRoom25(s, houses[0]) / 2 : Math.max(price(s, 1000), net))),
        1,
        1e12,
      ) +
      numberField25('loan25years', 'Laufzeit in Jahren', mortgage ? 20 : 5, 1, mortgage ? 30 : 10) +
      '<button class="primary" type="submit">Beantragen</button></form>',
  );
  $('#loan25form').onsubmit = (e) => {
    e.preventDefault();
    const res = takeLoan25(
      s,
      kind,
      +$('#loan25amount').value,
      +$('#loan25years').value,
      mortgage ? $('#loan25asset').value : null,
    );
    if (typeof res === 'string') return toast(res);
    forceClose();
    finish('Kredit ausgezahlt.');
  };
}
function newPlanModal25(kind) {
  modal(
    planName25(s, kind),
    '<p>' +
      (kind === 'fund' ? 'Der Wert schwankt mit der Börse.' : 'Sicher, mit dem aktuellen Sparzins.') +
      ' Die Rate wird einmal im Jahr von deinem Konto abgebucht. Am Ende geht alles auf dein Sparkonto.</p><form id="plan25form">' +
      numberField25(
        'plan25amount',
        'Sparrate pro Jahr (' + currencyLabel(s) + ')',
        Math.max(1, Math.floor(price(s, 1200))),
        1,
        1e12,
      ) +
      numberField25('plan25years', 'Laufzeit in Jahren', 10, 1, 40) +
      '<button class="primary" type="submit">Sparplan starten</button></form>',
  );
  $('#plan25form').onsubmit = (e) => {
    e.preventDefault();
    const res = startPlan25(s, kind, +$('#plan25amount').value, +$('#plan25years').value);
    if (typeof res === 'string') return toast(res);
    forceClose();
    finish('Sparplan gestartet.');
  };
}
function loanModal25(id) {
  const x = fin25(s).loans.find((k) => k.id === id);
  if (!x) return;
  modal(
    x.name,
    simpleMetrics([
      ['Restschuld', fmt(x.balance)],
      ['Zins', String(x.rate).replace('.', ',') + ' %'],
      ['Rate pro Jahr', fmt(x.payment)],
      ['Restlaufzeit', x.left + ' Jahre'],
    ]) +
      '<p>Aufgenommen ' +
      x.start +
      ' über ' +
      fmt(x.principal) +
      '.' +
      (x.kind === 'mortgage'
        ? ' Zinsbindung bis ' + x.fixUntil + '. Sondertilgungen kosten bis dahin 2 % Gebühr.'
        : '') +
      '</p><form id="repay25form">' +
      numberField25(
        'repay25amount',
        'Sondertilgung (' + currencyLabel(s) + ')',
        Math.max(1, Math.floor(Math.min(x.balance, s.cash))),
        1,
        Math.max(1, Math.ceil(x.balance)),
      ) +
      '<button class="primary" type="submit"' +
      (s.cash <= 0 ? ' disabled' : '') +
      '>Tilgen</button></form>',
  );
  $('#repay25form').onsubmit = (e) => {
    e.preventDefault();
    const res = repayLoan25(s, id, +$('#repay25amount').value);
    if (typeof res === 'string') return toast(res);
    forceClose();
    finish('Sondertilgung gebucht.');
  };
}
function planModal25(id) {
  const p = fin25(s).plans.find((x) => x.id === id);
  if (!p) return;
  modal(
    p.name,
    simpleMetrics([
      ['Angespart', fmt(p.balance)],
      ['Sparrate', fmt(p.amount) + ' / Jahr'],
      ['Eingezahlt', p.paid + ' Raten'],
      ['Läuft bis', String(p.start + p.years)],
    ]) +
      '<div class="button-row">' +
      btn(
        'Kündigen und auszahlen',
        'endPlan25(s,' + JSON.stringify(p.id) + ');forceClose();finish()',
        'secondary',
      ) +
      btn('Schließen', 'closeModal()', 'primary') +
      '</div>',
  );
}
function crisisCard25() {
  const list = crisisList25(s);
  if (!list.length && !s.crisis25) return '';
  return simpleGroup(
    'Krisen',
    (s.crisis25
      ? [simpleItem('⚠️', s.crisis25.title, 'Läuft noch bis ' + s.crisis25.until, "go('money','economy')")]
      : []
    ).concat(
      list
        .slice(0, 8)
        .map((c) => simpleItem(c.icon, c.title, c.year + ' · ' + c.text, "go('money','economy')")),
    ),
  );
}
const moneyViewFinance25 = moneyView;
moneyView = function () {
  if (tab === 'credit25') return creditPage25();
  const html = moneyViewFinance25();
  if (tab === 'economy') return html + crisisCard25();
  if (tab === 'bank')
    return (
      html +
      simpleGroup('Verträge', [
        simpleItem(
          '📑',
          'Kredite & Sparpläne',
          fin25(s).loans.length + ' Kredite · ' + fin25(s).plans.length + ' Sparpläne',
          "go('money','credit25')",
        ),
      ])
    );
  return html;
};
const simpleMoneyFinance25 = simpleMoney;
simpleMoney = function (...args) {
  const html = simpleMoneyFinance25(...args);
  const item = simpleItem(
    '📑',
    'Kredite & Sparpläne',
    fin25(s).loans.length || fin25(s).plans.length
      ? fin25(s).loans.length + ' Kredite · ' + fin25(s).plans.length + ' Sparpläne'
      : 'Ratenkredit, Hypothek, Sparplan',
    "go('money','credit25')",
  );
  // Direkt nach „Bank & Kredite“ einfügen.
  const marker = 'Sparen, Geld einzahlen und Darlehen</small></span>';
  const at = html.indexOf(marker);
  if (at < 0) return html + simpleGroup('Verträge', [item]);
  const end = html.indexOf('</button>', at) + '</button>'.length;
  return html.slice(0, end) + item + html.slice(end) + crisisCard25();
};
