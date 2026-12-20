/* V11 economic simulation. All rates are game mechanics, not real forecasts or legal/tax advice. */
const CYCLE_V11 = {
  recession: {
    name: 'Rezession',
    icon: '📉',
    demand: 0.83,
    growth: -0.025,
    infl: [0, 2],
    returns: -8,
    description: 'Schwache Nachfrage und geringeres Wachstum.',
  },
  recovery: {
    name: 'Erholung',
    icon: '🌤️',
    demand: 1.04,
    growth: 0.022,
    infl: [1, 3],
    returns: 5,
    description: 'Nachfrage und Beschäftigung erholen sich.',
  },
  normal: {
    name: 'Stabile Wirtschaft',
    icon: '⚖️',
    demand: 1,
    growth: 0.012,
    infl: [1, 3],
    returns: 2,
    description: 'Moderates Wachstum und moderate Inflation.',
  },
  boom: {
    name: 'Aufschwung',
    icon: '📈',
    demand: 1.14,
    growth: 0.038,
    infl: [2, 5],
    returns: 8,
    description: 'Höhere Nachfrage, aber steigende Preise.',
  },
  inflation: {
    name: 'Teuerungsphase',
    icon: '💸',
    demand: 0.94,
    growth: 0.005,
    infl: [4, 7],
    returns: -3,
    description: 'Höhere Lebenshaltungskosten und Zinsen.',
  },
};
const ensureEcoV11Base = ensureLife;
ensureLife = function (l) {
  ensureEcoV11Base(l);
  if (!l) return;
  const e = l.economy;
  e.cycle = CYCLE_V11[e.cycle] ? e.cycle : 'normal';
  e.savingsRate ??= 2.5;
  e.loanRate ??= 3.5;
  e.timeline ??= [];
  e.lastAge ??= -1;
};
function cycleV11(l) {
  return CYCLE_V11[l.economy?.cycle] || CYCLE_V11.normal;
}
function advanceEconomyV11(l) {
  const e = l.economy;
  if (!e || e.lastAge === l.age) return;
  e.lastAge = l.age;
  const transitions = {
    normal: ['normal', 'normal', 'normal', 'boom', 'recession', 'inflation'],
    boom: ['boom', 'normal', 'normal', 'inflation', 'recession'],
    recession: ['recession', 'recovery', 'recovery', 'normal'],
    recovery: ['recovery', 'normal', 'normal', 'boom'],
    inflation: ['inflation', 'normal', 'recession', 'recovery'],
  };
  const prev = e.cycle;
  e.cycle = pick(transitions[prev] || transitions.normal);
  const c = cycleV11(l),
    hard = l.difficulty === 'hard',
    easy = l.difficulty === 'easy';
  const inflation = clamp(rand(c.infl[0], c.infl[1]) + (hard ? 1 : easy ? -1 : 0), 0, 8);
  e.inflation = inflation;
  e.index = Math.round(Math.min(25, (e.index || 1) * (1 + inflation / 100)) * 10000) / 10000;
  e.years++;
  e.savingsRate = clamp(
    Math.round((0.8 + inflation * 0.55 + (e.cycle === 'boom' ? 0.45 : 0)) * 10) / 10,
    0.3,
    5.5,
  );
  e.loanRate = clamp(
    Math.round((e.savingsRate + 2.6 + (e.cycle === 'recession' ? 1.5 : 0)) * 10) / 10,
    2.5,
    10,
  );
  e.timeline.unshift({
    year: birthYear(l),
    cycle: e.cycle,
    inflation,
    savingsRate: e.savingsRate,
    loanRate: e.loanRate,
  });
  if (e.timeline.length > 30) e.timeline.length = 30;
  if (prev !== e.cycle)
    addLog(
      l,
      'Wirtschaftslage: ' + c.name + ' · Inflation ' + inflation + ' %, Sparzins ' + e.savingsRate + ' %.',
      'Finanzen',
      e.cycle === 'boom' ? 'good' : e.cycle === 'recession' ? 'bad' : 'normal',
    );
  // The existing rent quotation is nominal, so limited annual increases track inflation.
  if (l.rent > 0) l.rent = Math.round(l.rent * (1 + Math.min(inflation, 4) * 0.006));
  const p = currentPartner(l);
  if (p && p.age >= 18 && p.age < 67)
    p.income = Math.max(0, Math.round(p.income * (1 + Math.max(-0.02, c.growth) + inflation * 0.003)));
}
function savingsRateV11(l) {
  return (l.economy?.savingsRate ?? 2.5) / 100;
}
function loanRateV11(l) {
  return (l.economy?.loanRate ?? 3.5) / 100;
}
function taxRateV11(l, gross, kind = 'standard') {
  if (gross <= 0) return 0;
  if (kind === 'training') return 0.07;
  const scaled = gross / Math.max(0.00001, ctry(l).factor),
    base = ctry(l).tax,
    low =
      scaled <= 18000 ? 0.6 : scaled <= 40000 ? 0.82 : scaled <= 75000 ? 1 : scaled <= 150000 ? 1.12 : 1.26;
  // Gradual bands are interpolated to avoid a sudden tax cliff.
  const points = [
    [0, 0.6],
    [18000, 0.6],
    [40000, 0.82],
    [75000, 1],
    [150000, 1.12],
    [400000, 1.26],
  ];
  let multiplier = low;
  for (let i = 1; i < points.length; i++) {
    if (scaled <= points[i][0]) {
      const [a, x] = points[i - 1],
        [b, y] = points[i];
      multiplier = x + ((y - x) * (scaled - a)) / (b - a);
      break;
    }
  }
  return clamp(base * multiplier * (kind === 'pension' ? 0.65 : 1), 0.04, 0.49);
}
function jobTaxKindV11(l) {
  return l.retired
    ? 'pension'
    : l.study?.kind === 'training' || (l.parttime && !l.job && l.politics.rank < 2 && !l.politics.paid)
      ? 'training'
      : 'standard';
}
function netIncomeV11(l, gross, kind = 'standard') {
  return Math.max(0, Math.round(gross * (1 - taxRateV11(l, gross, kind))));
}
function partnerGrossV11(l, p) {
  return p.age >= 67 ? Math.max(price(l, 8000), p.income * 0.44) : p.income;
}
function partnerHouseholdV11(l) {
  return l.age >= 18 && l.married && l.jointAccount && currentPartner(l)
    ? price(l, l.housing === 'Elternhaus' ? 2400 : 4800)
    : 0;
}
function settleShortfallV11(l) {
  if (l.cash >= 0) return;
  const fromSavings = Math.min(l.bank, -l.cash);
  if (fromSavings > 0) {
    l.bank -= fromSavings;
    l.cash += fromSavings;
    addLog(l, money(l, fromSavings) + ' aus deinem Sparkonto decken deine laufenden Ausgaben.', 'Finanzen');
  }
  if (l.cash < 0) {
    const shortage = -l.cash;
    l.loan += shortage;
    l.cash = 0;
    addLog(
      l,
      'Deine Ausgaben übersteigen deine Einnahmen. Du hast ' + money(l, shortage) + ' zusätzliche Schulden.',
      'Finanzen',
      'bad',
    );
  }
}
function marketChangeV11(l, f) {
  const c = cycleV11(l),
    difficulty = l.difficulty === 'easy' ? 2 : l.difficulty === 'hard' ? -2 : 0,
    defensive = f.id === 'bonds',
    center = defensive ? Math.round((l.economy.savingsRate - 1) * 0.7) : c.returns,
    spread = defensive ? 4 : Math.max(4, Math.round((f.max - f.min) * 0.34));
  return clamp(center + rand(-spread, spread) + difficulty, defensive ? -7 : -45, defensive ? 12 : 55);
}
const oldEcoFinanceV11 = financeSnapshot;
financeSnapshot = function (l) {
  const f = oldEcoFinanceV11(l);
  const main = l.company ? l.company.ceoPay : grossPay(l),
    p = l.married && l.jointAccount ? currentPartner(l) : null,
    other = p ? partnerGrossV11(l, p) : 0;
  f.gross = Math.round(main + other);
  f.net =
    netIncomeV11(l, main, l.company ? 'standard' : jobTaxKindV11(l)) +
    (p ? netIncomeV11(l, other, p.age >= 67 ? 'pension' : 'standard') : 0);
  f.tax = f.gross > 0 ? (f.gross - f.net) / f.gross : 0;
  return f;
};
const oldModelTaxV11 = modeledTax;
modeledTax = function (l) {
  return taxRateV11(l, grossPay(l), jobTaxKindV11(l));
};
const oldMoneyV11 = moneyView;
moneyView = function () {
  const t = tab || 'overview';
  if (t === 'economy') return economyPageV11();
  let html = oldMoneyV11();
  if (['overview', 'budget', 'bank', 'exchange'].includes(t))
    html +=
      '<div class="card economy-card-v11"><div class="section-title"><h2>' +
      cycleV11(s).icon +
      ' ' +
      cycleV11(s).name +
      '</h2><span class="pill">Wirtschaft</span></div><div class="metric-grid">' +
      metric('Inflation', s.economy.inflation + ' %') +
      metric('Sparzins', s.economy.savingsRate + ' %') +
      metric('Kreditzins', s.economy.loanRate + ' %') +
      metric('Kaufkraft', Math.round(100 / s.economy.index) + ' %') +
      '</div><p class="small">' +
      cycleV11(s).description +
      '</p>' +
      btn('Konjunktur & Jahresvergleich', "go('money','economy')", 'primary') +
      '</div>';
  return html;
};
function economyPageV11() {
  const e = s.economy,
    cycle = cycleV11(s),
    f = financeSnapshot(s),
    interest = Math.round(s.bank * savingsRateV11(s)),
    debtInterest = Math.round(s.loan * loanRateV11(s));
  return (
    heading('Wirtschaft & Kaufkraft', 'Das Finanzsystem deiner fiktiven Spielwelt.') +
    btn('Zum Vermögen', "go('money','overview')") +
    '<div class="card"><h2>' +
    cycle.icon +
    ' ' +
    cycle.name +
    '</h2><p>' +
    cycle.description +
    '</p><div class="metric-grid">' +
    metric('Inflation', e.inflation + ' %') +
    metric('Sparzins / Jahr', e.savingsRate + ' %') +
    metric('Kreditzins / Jahr', e.loanRate + ' %') +
    metric('Realer Wert heute', fmt(netWorth(s) / e.index)) +
    metric('Erwartete Sparzinsen', fmt(interest)) +
    metric('Erwartete Kreditzinsen', fmt(debtInterest)) +
    '</div></div><div class="card"><h2>Dein Haushalt</h2><div class="metric-grid">' +
    metric('Jahresbrutto', fmt(f.gross)) +
    metric('Abgaben im Spiel', fmt(f.gross - f.net)) +
    metric('Jahresnetto', fmt(f.net)) +
    metric('Laufende Kosten / Monat', fmt(f.monthly)) +
    metric('Nettovermögen', fmt(f.netWorth)) +
    metric('Schulden', fmt(s.loan)) +
    '</div><p class="small">Die Abgaben steigen moderat mit dem Einkommen. Bei einer Ehe wird der Bedarf beider Erwachsenen berücksichtigt. Die Werte sind bewusst fiktive Spielregeln.</p></div><div class="card"><h2>Letzte Wirtschaftsjahre</h2>' +
    (e.timeline.length
      ? '<div class="econ-timeline">' +
        e.timeline
          .map(
            (v) =>
              '<div class="econ-year"><b>' +
              v.year +
              ' · ' +
              esc((CYCLE_V11[v.cycle] || CYCLE_V11.normal).name) +
              '</b><small>Inflation ' +
              v.inflation +
              '% · Sparzins ' +
              v.savingsRate +
              '% · Kredit ' +
              v.loanRate +
              '%</small></div>',
          )
          .join('') +
        '</div>'
      : '<p class="muted">Daten werden mit dem nächsten Lebensjahr gesammelt.</p>') +
    '</div>'
  );
}
function jointModeLabelV11(mode) {
  return (
    { equal: '50 / 50', earned: 'Nach Beiträgen', growth: 'Anfangseinlagen + geteilter Zuwachs' }[mode] ||
    '50 / 50'
  );
}
function jointModeOptionsV11(mode) {
  return [
    ['equal', '50 / 50'],
    ['earned', 'Nach Einlagen und Einkommen'],
    ['growth', 'Anfangseinlagen schützen, Zuwachs halbieren'],
  ]
    .map(
      ([key, label]) =>
        '<option value="' + key + '"' + (key === mode ? ' selected' : '') + '>' + label + '</option>',
    )
    .join('');
}
function jointGrowthPayoutV11(l) {
  const j = l.jointAccount,
    b = jointBalance(l),
    initial = Math.max(0, (j.firstSelf || 0) + (j.firstOther || 0));
  return initial === 0
    ? b * 0.5
    : b >= initial
      ? (j.firstOther || 0) + (b - initial) / 2
      : (b * (j.firstOther || 0)) / initial;
}
