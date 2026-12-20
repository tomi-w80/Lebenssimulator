/* V10: joint accounts, estate accounting, next generation and flexible equity rounds. */
const dynEnsureBase = ensureLife;
function ensureJoint(l, mode = 'equal') {
  if (!l.married || !l.partner) return;
  const p = l.family.find((x) => x.id === l.partner && x.alive);
  if (!p) return;
  if (l.jointAccount?.partner === p.id) return;
  const own = Math.max(0, l.cash + l.bank),
    other = Math.max(0, Math.round(p.wealth || 0));
  l.jointAccount = {
    partner: p.id,
    mode: ['earned', 'growth'].includes(mode) ? mode : 'equal',
    startedAge: l.age,
    self: own,
    other,
    firstSelf: own,
    firstOther: other,
  };
  l.cash += other;
  p.wealth = 0;
  addLog(
    l,
    'Euer Gemeinschaftskonto wird eröffnet. Eingebracht: ' + money(l, own) + ' und ' + money(l, other) + '.',
    'Familie',
    'good',
  );
}
ensureLife = function (l) {
  dynEnsureBase(l);
  if (!l) return;
  l.generation ??= 1;
  l.dynasty ??= [];
  l.jointAccount ??= null;
  l.marriageHistory ??= [];
  if (l.married && l.partner) ensureJoint(l);
  else if (l.jointAccount) {
    l.marriageHistory.push({ ...l.jointAccount, endedAge: l.age, outcome: 'Ehe beendet' });
    l.jointAccount = null;
  }
};
function jointShare(l) {
  const j = l.jointAccount;
  if (!j) return 0.5;
  if (j.mode === 'growth')
    return jointBalance(l) > 0 ? clamp(jointGrowthPayoutV11(l) / jointBalance(l), 0, 1) : 0.5;
  if (j.mode !== 'earned') return 0.5;
  return j.self + j.other > 0 ? clamp(j.other / (j.self + j.other), 0, 1) : 0.5;
}
function jointBalance(l) {
  return Math.max(0, Math.round(l.cash + l.bank));
}
function jointPartnerPayout(l) {
  return Math.round(jointBalance(l) * jointShare(l));
}
const earnDynBase = earn;
earn = function (l, amount, reason) {
  earnDynBase(l, amount, reason);
  if (l.jointAccount && l.married && amount > 0) {
    const target = String(reason || '').startsWith('Partner-Nettoeinkommen') ? 'other' : 'self';
    l.jointAccount[target] += Math.round(amount);
  }
};
function creditJointPartner(l) {
  const j = l.jointAccount,
    p = l.family.find((x) => x.id === j?.partner && x.alive);
  if (!l.married || !p || !j) return;
  const net = netIncomeV11(l, partnerGrossV11(l, p), p.age >= 67 ? 'pension' : 'standard');
  if (net > 0) earn(l, net, 'Partner-Nettoeinkommen · ' + p.name);
  // Any small direct gifts or outside receipts to the spouse become shared on the next year.
  if (p.wealth > 0) {
    let a = Math.round(p.wealth);
    p.wealth = 0;
    earn(l, a, 'Partner-Nettoeinkommen · sonstige Einlage');
  }
}
function jointAccountBlock(l = s) {
  const j = l.jointAccount,
    p = l.family.find((x) => x.id === j?.partner && x.alive);
  if (!j || !p) return '';
  return (
    '<div class="card joint-card"><div class="section-title"><h2>💞 Gemeinschaftskonto</h2><span class="pill green">Verheiratet</span></div><div class="dyn-big">' +
    money(l, jointBalance(l)) +
    '</div><p class="muted">Gemeinsam mit ' +
    esc(p.name) +
    ' · ' +
    jointModeLabelV11(j.mode) +
    '</p><div class="metric-grid">' +
    metric('Deine Beiträge', money(l, j.self)) +
    metric('Beiträge Partner/in', money(l, j.other)) +
    '</div>' +
    btn('Gemeinsame Finanzen', 'jointAccountModal()', 'primary') +
    '</div>'
  );
}
function jointAccountModal() {
  const j = s.jointAccount,
    p = currentPartner();
  if (!j || !p) return;
  const q = jointShare(s);
  modal(
    'Eure gemeinsamen Finanzen',
    '<div class="detail-card"><h3>' +
      esc(s.name) +
      ' & ' +
      esc(p.name) +
      '</h3><div class="dyn-big">' +
      fmt(jointBalance(s)) +
      '</div><p>Giro- und Sparkonto werden gemeinsam geführt. Beide Nettoeinkommen fließen in diese Konten.</p></div><div class="metric-grid">' +
      metric('Deine Einlagen & Einnahmen', fmt(j.self)) +
      metric('Partner-Einlagen & Einnahmen', fmt(j.other)) +
      metric('Dein Anteil bei Trennung', ((1 - q) * 100).toFixed(1) + '%') +
      metric('Partner-Anteil bei Trennung', (q * 100).toFixed(1) + '%') +
      '</div><p class="small">Ehevertrag im Spiel: ' +
      jointModeLabelV11(j.mode) +
      '. Immobilien, Firmenanteile und Anlagen bleiben außerhalb dieser vereinfachten Kontoteilung.</p>' +
      btn('Vermögensaufteilung vereinbaren', 'agreementModal()') +
      btn('Schließen', 'closeModal()', 'primary'),
  );
}
function agreementModal() {
  if (!s.jointAccount || !adultsTogether()) return;
  modal(
    'Ehevereinbarung',
    '<p>Ihr könnt einvernehmlich die Spielregel für eure Gemeinschaftskonten festlegen.</p><div class="field"><label>Aufteilung bei einer Trennung</label><select id="jointAgreement">' +
      jointModeOptionsV11(s.jointAccount.mode) +
      '</select></div>' +
      btn('Gemeinsam vereinbaren', 'saveAgreement()', 'primary') +
      '<p class="small">Vereinfachte fiktive Spielregel; keine Aussage über echtes Eherecht.</p>',
  );
}
function saveAgreement() {
  const j = s.jointAccount,
    p = currentPartner(),
    v = $('#jointAgreement').value;
  if (!j || !p || !['equal', 'earned', 'growth'].includes(v)) return;
  if (p.relation < 55) {
    toast(esc(p.name) + ' möchte das gerade nicht vereinbaren.');
    return;
  }
  j.mode = v;
  addLog(s, 'Ihr habt eure Ehevereinbarung gemeinsam angepasst.', 'Familie', 'good');
  forceClose();
  finish('Vereinbarung gespeichert.');
}
confirmWedding = function (i) {
  const w = WEDDINGS[i],
    p = currentPartner();
  if (!w || !adultsTogether() || !s.engaged || s.married || s.cash < price(s, w.cost) || p.relation < 74)
    return;
  modal(
    'Hochzeit und Ehevereinbarung',
    '<div class="detail-card"><h3>' +
      w.icon +
      ' ' +
      esc(w.name) +
      '</h3><div class="metric-grid">' +
      metric('Hochzeitskosten', fmt(price(s, w.cost))) +
      metric('Gemeinsames Guthaben danach', fmt(s.cash - price(s, w.cost) + s.bank + p.wealth)) +
      '</div></div><p>Ihr führt nach der Hochzeit eure Konten gemeinsam und wählt einvernehmlich eine Aufteilungsregel.</p><div class="field"><label>Ehevereinbarung</label><select id="jointAgreement">' +
      jointModeOptionsV11('equal') +
      '</select></div>' +
      btn('Trauung feiern', 'completeWedding(' + i + ')', 'primary') +
      btn('Zurück', 'weddingModal()') +
      '<p class="small">Bei geschützten Anfangseinlagen wird ein späterer Überschuss halbiert; ist weniger Geld vorhanden, werden Anfangseinlagen verhältnismäßig aufgeteilt. Die Regel gilt nur für die gemeinsamen Geldkonten (Spielmodell).</p>',
  );
};
completeWedding = function (i) {
  const w = WEDDINGS[i],
    p = currentPartner();
  if (!w || !adultsTogether() || !s.engaged || s.married || p.relation < 74 || s.cash < price(s, w.cost))
    return;
  const mode = ['earned', 'growth'].includes($('#jointAgreement')?.value)
      ? $('#jointAgreement').value
      : 'equal',
    cost = price(s, w.cost);
  spend(s, cost, 'Hochzeitsfeier');
  s.wedding = { age: s.age, year: birthYear(s), style: w.name, cost, partner: p.id };
  s.engaged = false;
  s.married = true;
  ensureJoint(s, mode);
  p.relation = clamp(p.relation + 12);
  changeStat('happy', 14);
  addLog(s, 'Du hast ' + p.name + ' geheiratet. Eure Konten sind zusammengeführt.', 'Familie', 'good');
  forceClose();
  finish('Herzlichen Glückwunsch!');
  jointAccountModal();
};
marriageInfo = function () {
  if (!s.married) return;
  jointAccountModal();
};
const breakupDynBase = breakUp;
breakUpModal = function () {
  const p = currentPartner();
  if (!p) return;
  if (!s.married) {
    modal(
      'Beziehung beenden?',
      '<p>Möchtest du dich von ' +
        esc(p.name) +
        ' trennen?</p>' +
        btn('Trennen', 'breakUp()', 'danger') +
        btn('Abbrechen', 'closeModal()'),
    );
    return;
  }
  ensureJoint(s);
  modal(
    'Scheidung im Spiel',
    '<p>Ihr löst euer Gemeinschaftskonto entsprechend eurer Ehevereinbarung auf.</p><div class="metric-grid">' +
      metric('Gemeinsames Geld', fmt(jointBalance(s))) +
      metric('Dein Restguthaben', fmt(jointBalance(s) - jointPartnerPayout(s))) +
      metric('Auszahlung an ' + esc(p.name), fmt(jointPartnerPayout(s))) +
      metric('Regel', jointModeLabelV11(s.jointAccount.mode)) +
      '</div><p class="small">Immobilien, Firmenanteile und Anlagen bleiben in diesem Spiel getrennt.</p>' +
      btn('Scheidung bestätigen', 'breakUp()', 'danger') +
      btn('Abbrechen', 'closeModal()'),
  );
};
function withdrawJoint(l, amount) {
  let cash = Math.min(Math.max(0, l.cash), amount);
  l.cash -= cash;
  l.bank -= Math.min(Math.max(0, l.bank), amount - cash);
}
breakUp = function () {
  const p = currentPartner();
  if (!p) return;
  if (!s.married) {
    breakupDynBase();
    return;
  }
  ensureJoint(s);
  const pay = jointPartnerPayout(s);
  withdrawJoint(s, pay);
  p.wealth += pay;
  s.marriageHistory.push({ ...s.jointAccount, endedAge: s.age, outcome: 'Scheidung', payout: pay });
  s.jointAccount = null;
  p.role = 'ex';
  p.relation = 30;
  s.partner = null;
  s.married = false;
  s.engaged = false;
  s.engagedAge = null;
  s.relationshipSince = null;
  changeStat('happy', -12);
  addLog(
    s,
    'Du und ' + p.name + ' habt euch getrennt. Auszahlung aus dem Gemeinschaftskonto: ' + fmt(pay) + '.',
    'Beziehungen',
    'bad',
  );
  forceClose();
  finish('Konten aufgeteilt.');
};
const familyDynBase = familyView;
familyView = function () {
  const html = familyDynBase();
  if (tab === 'tree') return html + dynastyCard();
  if (
    s.married &&
    s.jointAccount &&
    (tab === 'family' || !tab || (tab === 'profile' && selectedContact === s.partner))
  )
    return html + jointAccountBlock();
  return html;
};
const snapshotDynBase = financeSnapshot;
financeSnapshot = function (l) {
  const f = snapshotDynBase(l);
  if (l.jointAccount && l.married) {
    const p = l.family.find((x) => x.id === l.jointAccount.partner && x.alive);
    if (p) {
      const gross = p.age >= 67 ? p.income * 0.44 : p.income;
      f.gross += Math.round(gross);
      f.net += Math.round(gross * (p.age >= 67 ? 1 : 1 - ctry(l).tax));
    }
  }
  return f;
};
function estateValue(l) {
  return Math.max(0, netWorth(l) - (l.married && l.jointAccount ? jointPartnerPayout(l) : 0));
}
function inheritanceFraction(l, pid) {
  const children = l.family.filter((p) => p.role === 'child' && p.alive),
    chosen = l.family.find((p) => p.id === l.will && p.alive);
  if (!children.some((p) => p.id === pid)) return 0;
  if (!chosen) return 1 / children.length;
  if (chosen.role === 'child' && children.length === 1) return 1;
  if (chosen.id === pid) return 0.7;
  return 0.3 / Math.max(1, children.length - (chosen.role === 'child' ? 1 : 0));
}
childInheritance = function (l, pid) {
  return Math.floor(estateValue(l) * inheritanceFraction(l, pid));
};
function dynastyCard() {
  const list = s.dynasty || [];
  return (
    '<div class="card"><div class="section-title"><h2>👑 Deine Familiendynastie</h2><span class="pill">Generation ' +
    s.generation +
    '</span></div>' +
    (list.length
      ? list
          .map(
            (a) =>
              '<div class="detail-card"><b>' +
              esc(a.name) +
              '</b><p>Generation ' +
              a.generation +
              ' · ' +
              a.age +
              ' Jahre · Nachlass ' +
              fmt(a.estate) +
              '</p>' +
              (a.company ? '<p>Unternehmen: ' + esc(a.company) + '</p>' : '') +
              '</div>',
          )
          .join('')
      : '<p class="muted">Dein Charakter begründet die erste Generation. Nach seinem Tod kannst du als eines deiner Kinder weiterspielen.</p>') +
    '</div>'
  );
}
const deathDynBase = deathView;
deathView = function () {
  return (
    deathDynBase() +
    dynastyCard() +
    '<div class="card"><h2>Nachlass</h2><p>Verteilbares Vermögen nach gemeinsamer Kontoteilung: <b>' +
    fmt(estateValue(s)) +
    '</b>. Eine geerbte Firma wird als Beteiligung übertragen statt doppelt bar ausgezahlt.</p></div>'
  );
};
function nextCompanyShare(old, pid, amount) {
  if (!old.company) return 0;
  const cv = companyValue(old);
  if (cv <= 0) return 0;
  return Math.max(
    0,
    Math.min(
      Math.floor(old.company.share * inheritanceFraction(old, pid)),
      Math.floor((amount * 10000) / cv),
    ),
  );
}
continueChild = function (pid) {
  if (s.alive) return;
  const p = s.family.find((x) => x.id === pid && x.alive && x.role === 'child');
  if (!p) return;
  const old = s,
    amount = childInheritance(old, pid),
    fraction = inheritanceFraction(old, pid),
    estate = estateValue(old),
    cv = companyValue(old),
    share = nextCompanyShare(old, pid, amount);
  const inheritedCompany = share > 0 ? JSON.parse(JSON.stringify(old.company)) : null;
  let valueOfShare = Math.round((cv * share) / 10000);
  valueOfShare = Math.min(amount, valueOfShare);
  if (inheritedCompany) {
    const others = inheritedCompany.share - share;
    inheritedCompany.share = share;
    if (others > 0)
      inheritedCompany.investors.push({ name: 'Erbengemeinschaft der Familie', capital: 0, share: others });
    inheritedCompany.lastFundAge = p.age;
    inheritedCompany.offerAge = -1;
    inheritedCompany.offers = [];
    inheritedCompany.bonusAge = -1;
    inheritedCompany.teamAge = -1;
    if (p.age < 18) inheritedCompany.trust = true;
  }
  const survivingPartner = old.family.find((x) => x.id === old.partner && x.alive);
  if (survivingPartner && old.married && old.jointAccount) survivingPartner.wealth += jointPartnerPayout(old);
  // Preserve relatives' liquid inheritance without simultaneously counting the inherited business shares as cash.
  for (const sibling of old.family.filter((x) => x.role === 'child' && x.alive && x.id !== pid)) {
    const part = Math.floor(estate * inheritanceFraction(old, sibling.id)),
      stake = nextCompanyShare(old, sibling.id, part);
    sibling.wealth += Math.max(0, part - Math.round((cv * stake) / 10000));
  }
  const chosen = old.family.find((x) => x.id === old.will && x.alive && x.role !== 'child');
  if (chosen) {
    chosen.wealth += Math.max(
      0,
      Math.floor((estate - (old.company ? (cv * old.company.share) / 10000 : 0)) * 0.7),
    );
  }
  const heirAssets = fraction >= 0.999 ? old.assets.filter((a) => a.value <= amount - valueOfShare) : [];
  let assetSum = 0,
    assets = [];
  for (const a of heirAssets) {
    if (assetSum + a.value <= amount - valueOfShare) {
      assets.push(JSON.parse(JSON.stringify(a)));
      assetSum += a.value;
    }
  }
  const cash = Math.max(0, Math.round(amount - valueOfShare - assetSum + p.wealth)),
    parentRole = old.gender === 'w' ? 'mother' : 'father';
  const next = newLife({
    name: p.name,
    gender: p.gender,
    age: p.age,
    country: old.country,
    city: old.city,
    cash,
  });
  next.baseYear = birthYear(old);
  next.economy = { ...(old.economy || { index: 1, inflation: 0, years: 0 }) };
  next.market = JSON.parse(JSON.stringify(old.market || {}));
  next.difficulty = old.difficulty || 'normal';
  next.family = [];
  next.generation = (old.generation || 1) + 1;
  next.dynasty = [
    ...(old.dynasty || []),
    {
      name: old.name,
      generation: old.generation || 1,
      age: old.age,
      estate,
      company: old.company?.name || null,
      year: birthYear(old),
    },
  ];
  next.family.push(
    person(next, parentRole, old.gender, old.age, old.name, 0, {
      id: 'ancestor' + id(),
      alive: false,
      deathAge: old.age,
      estate,
    }),
  );
  old.family
    .filter((x) => x.id !== pid && ['partner', 'child', 'grandchild', 'mother', 'father'].includes(x.role))
    .forEach((x) => {
      const role =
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
      next.family.push({ ...x, role });
    });
  next.company = inheritedCompany;
  next.companyArchive = old.companyArchive || [];
  next.assets = assets;
  next.inherited = amount;
  next.health = p.health;
  next.happy = clamp(p.relation || 75);
  if (p.appearance) next.appearance = JSON.parse(JSON.stringify(p.appearance));
  s = next;
  ensureLife(s);
  if (inheritedCompany && p.age < 18)
    addLog(
      s,
      'Deine Unternehmensanteile bleiben bis zu deinem 18. Geburtstag in einer Familientreuhand.',
      'Generation',
      'good',
    );
  addLog(
    s,
    'Generation ' +
      s.generation +
      ': Du übernimmst das Leben von ' +
      p.name +
      '. Erbteil: ' +
      fmt(amount) +
      '.',
    'Generation',
    'good',
  );
  s.history = [{ age: s.age, cash: s.cash, wealth: netWorth(s) }];
  view = 'home';
  tab = '';
  forceClose();
  finish('Willkommen in Generation ' + s.generation + '!');
};
const statusDynBase = status;
status = function (l) {
  return l.company && l.age < 18 && l.alive
    ? (l.age < 6 ? 'Kindheit' : 'Schüler/in') + ' · Unternehmens-Erbe'
    : statusDynBase(l);
};
const bizYearTrustBase = runCompanyYear;
runCompanyYear = function (l) {
  if (l.company && l.age < 18) {
    const b = l.company,
      original = b.ceoPay,
      w = l.workYears;
    b.ceoPay = 0;
    bizYearTrustBase(l);
    if (l.company === b) b.ceoPay = original;
    l.workYears = w;
    return;
  }
  if (l.company?.trust && l.age >= 18) {
    l.company.trust = false;
    addLog(l, 'Du übernimmst die Leitung deines geerbten Unternehmens.', 'Generation', 'good');
  }
  bizYearTrustBase(l);
};
const bizViewTrustBase = careerView;
careerView = function () {
  if (s.company && s.age < 18) {
    if (['company', 'products', 'team', 'reports', 'capital'].includes(tab))
      return (
        heading(
          'Dein Unternehmens-Erbe',
          'Die Familientreuhand verwaltet die Firma bis zu deinem 18. Geburtstag.',
        ) +
        companyHero(s.company) +
        btn('Zur Schule', "go('school')", 'primary')
      );
    if (tab === 'current') return schoolView() + jointAccountBlock();
  }
  return bizViewTrustBase();
};
function investorQuote(b, pct) {
  const equity = Math.round(pct * 100),
    max = Math.floor(((b.share - 1000) * 10000) / b.share);
  if (equity < 500 || equity > Math.min(4500, max)) return null;
  const v = Math.max(price(s, 10000), companyValue(s)),
    score = clamp(
      Math.round(
        b.performance * 0.35 +
          b.morale * 0.15 +
          s.edu * 0.15 +
          s.rep * 0.15 +
          (b.reports[0]?.profit > 0 ? 25 : 5),
      ),
    );
  return ['Gründerfonds Nord', 'Wachstumspartner', 'Vision Ventures'].map((name, i) => ({
    name,
    share: equity,
    amount: Math.max(
      price(s, 2500),
      Math.round((((v * equity) / (10000 - equity)) * [0.85, 1.05, 1.2][i] * (0.65 + score / 140)) / 1000) *
        1000,
    ),
    score: clamp(score + [3, 0, -4][i]),
  }));
}
findInvestorModal = function () {
  const b = s.company;
  if (!b || s.age < 18 || b.lastFundAge === s.age || b.share <= 1100) return;
  const max = Math.floor(Math.min(4500, ((b.share - 1000) * 10000) / b.share) / 100);
  if (max < 5) {
    toast('Du hast nicht genügend frei veräußerbare Anteile.');
    return;
  }
  modal(
    'Investor suchen',
    '<p>Wähle, wie viel Prozent deiner Firma du gegen neues Firmenkapital anbieten möchtest.</p><div class="field"><label>Beteiligung in Prozent</label><input id="investorPct" type="number" step="1" min="5" max="' +
      max +
      '" value="' +
      Math.min(15, max) +
      '"></div><p class="small">Der Investor erhält diesen Anteil am Unternehmen und bei Ausschüttungen denselben Anteil am Gewinn – nicht am gesamten Umsatz. Die Firma bekommt dafür Kapital auf ihr eigenes Konto.</p>' +
      btn('Investorenangebote finden', 'showFlexibleOffers()', 'primary'),
  );
};
function showFlexibleOffers() {
  const b = s.company,
    pct = Number($('#investorPct').value);
  if (!b || s.age < 18 || b.lastFundAge === s.age || !Number.isInteger(pct)) return;
  const offers = investorQuote(b, pct);
  if (!offers) {
    toast('Wähle einen gültigen Beteiligungsprozentsatz.');
    return;
  }
  b.offers = offers;
  b.offerAge = s.age;
  save();
  modal(
    'Finanzierungsangebote',
    '<p>' +
      pct +
      '% Beteiligung · Du musst das neue Kapital nicht aus deinem Privatkonto zahlen.</p>' +
      offers
        .map(
          (o, i) =>
            '<div class="detail-card"><h3>' +
            esc(o.name) +
            '</h3><div class="metric-grid">' +
            metric('Investition', fmt(o.amount)) +
            metric('Neue Beteiligung', (o.share / 100).toFixed(1) + '%') +
            metric('Deine Beteiligung danach', ((b.share * (10000 - o.share)) / 1000000).toFixed(1) + '%') +
            '</div>' +
            btn('Angebot annehmen', 'acceptInvestor(' + i + ')', 'primary') +
            '</div>',
        )
        .join('') +
      btn('Anderen Prozentsatz wählen', 'findInvestorModal()'),
  );
}
const businessPageDynBase = businessPage;
businessPage = function (t) {
  const html = businessPageDynBase(t);
  if (s.company && t === 'company' && s.age >= 18)
    return (
      html +
      '<div class="card"><h2>🤝 Investor suchen</h2><p>Verkauf z. B. 10% oder 15% deiner Firma gegen eine Kapitaleinlage.</p>' +
      btn(
        'Investor suchen',
        'findInvestorModal()',
        'primary',
        s.company.lastFundAge === s.age || s.company.share <= 1100,
      ) +
      '</div>'
    );
  return html;
};

const inheritJointBase = inherit;
inherit = function (l, p) {
  if (l.married && l.jointAccount?.partner === p.id && p.alive) {
    const payout = jointPartnerPayout(l);
    withdrawJoint(l, payout);
    p.wealth = (p.wealth || 0) + payout;
    l.marriageHistory.push({ ...l.jointAccount, endedAge: l.age, outcome: 'Verwitwet', payout });
    l.jointAccount = null;
  }
  inheritJointBase(l, p);
};
