/* Fictional dynasties. Royal funds, titles and estates are game rules, not real monarchy law. */
const ROYAL_RANKS = [
  ['König', 'Königin', 'Königliche Majestät'],
  ['Prinz', 'Prinzessin', 'Königliche Hoheit'],
  ['Herzog', 'Herzogin', 'Herzogliche Hoheit'],
  ['Graf', 'Gräfin', 'Gräfliche Hoheit'],
  ['Baron', 'Baronin', 'Baronale Hoheit'],
];
const ROYAL_ADDRESSES = [
  'Eure Majestät',
  'Eure Königliche Hoheit',
  'Eure Hoheit',
  'Eure Durchlaucht',
  'Euer Gnaden',
  'Mit meinem Namen',
];
const CASTLES_V12 = [
  ['🏰', 'Schloss Sonnenhain', 3200000, 85000],
  ['🏯', 'Burg Falkenstein (fiktiv)', 4800000, 110000],
  ['🏛️', 'Residenz am See', 7800000, 180000],
  ['🏰', 'Schloss Eichenhof', 12500000, 260000],
  ['🏰', 'Palast Rosenkrone', 28000000, 420000],
  ['🏰', 'Küstenburg Silberfels', 69000000, 750000],
];
function nobleTitle(rank, gender) {
  const titles = ROYAL_RANKS[clamp(Math.round(rank), 0, 4)];
  return titles[gender === 'w' ? 1 : gender === 'x' ? 2 : 0];
}
function royalTitle(l) {
  return nobleTitle(l.royal.rank, l.gender);
}
function royalDefaultAddress(rank) {
  return rank === 0 ? ROYAL_ADDRESSES[0] : rank === 1 ? ROYAL_ADDRESSES[1] : ROYAL_ADDRESSES[2];
}
function royalHeir(l) {
  return l.family.filter((p) => p.alive && p.role === 'child').sort((a, b) => b.age - a.age)[0] || null;
}
/* V13: Game-balanced fictional starting fortunes in base currency, not claims about real royals. */
function royalRandomMoney(l, min, max, step = 50000) {
  return salary(l, rand(Math.ceil(min / step), Math.floor(max / step)) * step);
}
function royalAllowance(l) {
  const rank = l.royal.rank;
  return salary(
    l,
    l.age < 18
      ? [1500000, 350000, 280000, 135000, 80000][rank]
      : [12000000, 2400000, 850000, 360000, 180000][rank],
  );
}
function royalCourtCost(l) {
  return salary(
    l,
    l.age < 18
      ? [200000, 55000, 45000, 22000, 12000][l.royal.rank]
      : [950000, 340000, 125000, 65000, 35000][l.royal.rank],
  );
}
function royalStartEstate(l, index) {
  const a = CASTLES_V12[index],
    value = price(l, a[2]);
  return {
    id: id(),
    kind: 'house',
    name: a[1],
    icon: a[0],
    purchase: value,
    value,
    maintenance: price(l, a[3]),
    royalCastle: index + 1,
  };
}
function royalPickEstates(l, pool, count) {
  const list = pool.slice();
  for (let i = 0; i < count && list.length; i++) {
    const j = rand(0, list.length - 1);
    l.assets.push(royalStartEstate(l, list.splice(j, 1)[0]));
  }
  return l.assets.filter((a) => a.royalCastle);
}
function royalStartingFortune(l) {
  const r = l.royal,
    minor = l.age < 18,
    rank = r.rank;
  let range,
    bankRange,
    estates = [];
  if (rank === 0) {
    range = [100000000, 350000000];
    bankRange = [20000000, 100000000];
    estates = royalPickEstates(l, [0, 1, 2, 3, 4, 5], rand(3, 4));
  } else if (rank === 1 && !minor) {
    range = [5000000, 30000000];
    bankRange = [1000000, 6000000];
    estates = royalPickEstates(l, [0, 1, 2, 3], rand(1, 2));
  } else if (rank === 1) {
    range = [500000, 3000000];
    bankRange = [100000, 1000000];
    r.residence = 'Kronenschloss der Eltern';
  } else if (minor) {
    range = [800000, 5000000];
    bankRange = [200000, 1500000];
    estates = royalPickEstates(l, [0, 1], 1);
  } else {
    range = [3000000, 18000000];
    bankRange = [500000, 4500000];
    estates = royalPickEstates(l, [0, 1, 2], rand(1, 2));
  }
  l.cash = royalRandomMoney(l, ...range);
  l.bank = royalRandomMoney(l, ...bankRange);
  if (estates.length) {
    r.residence = estates.slice().sort((a, b) => b.value - a.value)[0].name;
  }
  r.startingFortune = {
    cash: l.cash,
    bank: l.bank,
    estates: estates.length,
    estateValue: estates.reduce((n, a) => n + a.value, 0),
    total: netWorth(l),
  };
  if (rank === 0) {
    r.crownBudget = royalRandomMoney(l, 60000000, 180000000, 1000000);
    r.crownAnnual = royalRandomMoney(l, 25000000, 70000000, 1000000);
    r.crownHistory = [];
  }
}
function royalEnsureBudget(l) {
  const r = l.royal;
  if (r.rank !== 0) return;
  r.crownBudget ??= salary(l, 90000000);
  r.crownAnnual ??= salary(l, 40000000);
  r.crownHistory ??= [];
}

function royalSync(l) {
  if (!l.royal) return;
  const r = l.royal;
  r.respect = clamp(Number(r.respect ?? 70));
  r.rank = clamp(Number(r.rank) || 0, 0, 4);
  r.military ??= { state: 'none', years: 0 };
  r.address ??= royalDefaultAddress(r.rank);
  r.residence ??= 'Kronenschloss';
  r.duties ??= 0;
  royalEnsureBudget(l);
  for (const p of l.family) {
    if (p.role === 'child') {
      p.royalRank = Math.min(4, r.rank + 1);
    }
    if (p.role === 'grandchild') {
      p.royalRank = Math.min(4, r.rank + 2);
    }
    if (p.role === 'sibling' && p.royalRank == null) p.royalRank = Math.max(1, r.rank);
    if (
      p.role === 'friend' &&
      p.parent &&
      l.family.some((x) => x.id === p.parent && x.royalRank != null) &&
      p.royalRank == null
    )
      p.royalRank = Math.min(4, l.family.find((x) => x.id === p.parent).royalRank + 1);
    if (p.id === l.partner && l.married) {
      p.royalRank = r.rank;
      p.royalConsort = true;
    }
    if (p.royalRank != null && p.alive) {
      p.income = 0;
      p.job =
        p.age < 6
          ? 'Kind'
          : p.age < 18
            ? 'Schüler/in'
            : p.royalConsort && p.royalRank === 0
              ? 'Königliche Gemahlschaft'
              : nobleTitle(p.royalRank, p.gender);
    }
  }
}
let royalStartSelection = 'normal';
const setupRoyalBase = setup;
setup = function () {
  setupRoyalBase();
  const form = $('#start-form'),
    node = form?.querySelector('.form-grid');
  if (node?.insertAdjacentHTML)
    node.insertAdjacentHTML(
      'beforebegin',
      '<div class="field royal-start"><label for="lifeMode">Spielmodus</label><select id="lifeMode" onchange="royalSetupMode()"><option value="normal">🌱 Normales Leben</option><option value="heir">👑 Königshaus – Thronerbe/Thronerbin</option><option value="monarch">🏰 Königshaus – Monarch/in</option><option value="duke">🦁 Adel – Herzog/in</option></select><p class="small" id="royalSetupHint">Ein normaler Lebenslauf mit Schule, Beruf und Familie.</p></div>',
    );
  if (form) {
    const submit = form.onsubmit;
    form.onsubmit = function (e) {
      royalStartSelection = $('#lifeMode')?.value || 'normal';
      try {
        return submit.call(this, e);
      } finally {
        royalStartSelection = 'normal';
      }
    };
  }
};
function royalSetupMode() {
  const k = $('#lifeMode')?.value || 'normal',
    p = $('#royalSetupHint'),
    age = $('#age'),
    cash = $('#cash');
  if (age?.options) {
    for (const option of age.options) option.disabled = k === 'monarch' && Number(option.value) < 18;
    if (k === 'monarch' && Number(age.value) < 18) age.value = '18';
  }
  if (p)
    p.textContent =
      k === 'normal'
        ? 'Ein normaler Lebenslauf mit Schule, Beruf und Familie.'
        : k === 'monarch'
          ? 'Ab 18 direkt regieren. Zufälliges Millionenvermögen, drei bis vier eigene Schlösser und ein separates Kronratsbudget.'
          : k === 'heir'
            ? 'Zufälliges Familienvermögen. Minderjährige wohnen im Schloss der Eltern und warten auf ihre Thronfolge; volljährige Thronerben können eigene Schlösser besitzen.'
            : 'Zufälliges Vermögen, mindestens ein eigenes Schloss oder eine Burg und adlige Pflichten. Verwalte deine Güter ab 18.';
  if (cash) {
    if (k !== 'normal') {
      if (!cash.disabled) cash.dataset.normalCash = cash.value;
      cash.value = '';
      cash.placeholder = 'Wird ausgelost';
      cash.disabled = true;
    } else {
      if (cash.disabled) cash.value = cash.dataset.normalCash || '0';
      cash.disabled = false;
      cash.placeholder = '';
    }
  }
  const mini = document.querySelector('.appearance-launch .mini-portrait');
  if (mini)
    mini.innerHTML = portrait(setupAppearance, Math.max(0, Number(age?.value) || 0), setupCrownRankV14());
}
const newLifeRoyalBase = newLife;
newLife = function (cfg) {
  const mode = cfg.royalMode || royalStartSelection;
  const l = newLifeRoyalBase(mode === 'monarch' ? { ...cfg, age: Math.max(18, Number(cfg.age) || 0) } : cfg);
  if (!['heir', 'monarch', 'duke'].includes(mode)) return l;
  const rank = mode === 'monarch' ? 0 : mode === 'duke' ? 2 : 1,
    monarch = l.family.find((p) => p.role === 'father') || l.family.find((p) => p.role === 'mother');
  l.royal = {
    rank,
    royalHouse: 'Haus ' + l.name.split(' ').pop(),
    address: royalDefaultAddress(rank),
    respect: 75,
    succession: mode === 'heir',
    parentId: mode === 'heir' ? monarch?.id : null,
    residence: rank === 2 ? 'Herzogliches Schloss' : 'Kronenschloss',
    military: { state: 'none', years: 0 },
    duties: 0,
  };
  royalStartingFortune(l);
  l.housing = 'Schloss';
  l.rent = 0;
  l.rep = rand(68, 86);
  l.royal.respect = l.rep;
  l.lifeStyle = 'luxus';
  for (const p of l.family) {
    if (['mother', 'father'].includes(p.role)) {
      p.royalRank = Math.max(0, rank - 1);
      p.royalConsort = mode === 'heir' && p.id !== monarch?.id;
      p.wealth = royalRandomMoney(
        l,
        ...(p.id === monarch?.id ? [50000000, 180000000] : [12000000, 55000000]),
      );
    } else if (p.role === 'sibling') {
      p.royalRank = rank === 0 ? 1 : rank;
      p.wealth = royalRandomMoney(l, 500000, 9000000);
    } else if (['gmom', 'gdad'].includes(p.role)) {
      p.royalRank = Math.max(0, rank - 2);
      p.wealth = royalRandomMoney(l, 3000000, 35000000);
    }
  }
  // The oldest sibling is not automatically ahead of the designated heir in this fictional succession.
  if (rank === 0) {
    for (const p of l.family.filter((p) => ['mother', 'father'].includes(p.role))) p.royalRank = 1;
  }
  royalSync(l);
  addLog(
    l,
    'Du gehörst zum ' +
      l.royal.royalHouse +
      ' und lebst im ' +
      l.royal.residence +
      '. Dein Titel: ' +
      royalTitle(l) +
      '.',
    'Königshaus',
    'good',
  );
  addLog(
    l,
    'Dein ausgelostes Startvermögen: ' +
      money(l, l.royal.startingFortune.total) +
      ' einschließlich ' +
      l.royal.startingFortune.estates +
      ' eigener Schlösser und Burgen.',
    'Finanzen',
    'good',
  );
  if (mode === 'heir')
    addLog(
      l,
      'Du bist designierte/r Thronerbe/in. Nach dem Tod von ' + monarch.name + ' übernimmst du die Krone.',
      'Königshaus',
    );
  l.history = [{ age: l.age, cash: l.cash, wealth: netWorth(l) }];
  return l;
};
const ensureRoyalBase = ensureLife;
ensureLife = function (l) {
  ensureRoyalBase(l);
  if (l?.royal) royalSync(l);
};
const statusRoyalBase = status;
status = function (l) {
  return l.alive && l.royal ? royalTitle(l) + ' · ' + l.royal.respect + ' % Ansehen' : statusRoyalBase(l);
};
const roleRoyalBase = role;
role = function (p) {
  const a = roleRoyalBase(p);
  return p.royalRank == null
    ? a
    : a +
        ' · ' +
        (p.royalConsort && p.royalRank === 0
          ? p.gender === 'w'
            ? 'Königsgemahlin'
            : 'Königsgemahl'
          : nobleTitle(p.royalRank, p.gender));
};
function royalNoWork() {
  if (!s?.royal) return false;
  toast('Im Adelsmodus übernimmst du königliche Aufgaben statt normaler Berufe.');
  return true;
}
const royalJobModalBase = jobModal;
jobModal = function (...args) {
  if (!royalNoWork()) return royalJobModalBase(...args);
};
const royalApplyBase = applyJob;
applyJob = function (...args) {
  if (!royalNoWork()) return royalApplyBase(...args);
};
const royalStudyBase = startStudy;
startStudy = function (...args) {
  if (!royalNoWork()) return royalStudyBase(...args);
};
const royalStudyModalBase = studyModal;
studyModal = function (...args) {
  if (!royalNoWork()) return royalStudyModalBase(...args);
};
const royalPTBase = canParttime;
canParttime = function (l = s) {
  return !l.royal && royalPTBase(l);
};
const royalGigBase = eligibleGig;
eligibleGig = function (j, l = s) {
  return l.royal ? 'Im Adelsmodus nicht verfügbar' : royalGigBase(j, l);
};
const companyRoyalBase = companyAllowed;
companyAllowed = function () {
  return !s.royal && companyRoyalBase();
};
const partyRoyalBase = joinParty;
joinParty = function (...args) {
  if (!royalNoWork()) return partyRoyalBase(...args);
};
const campaignRoyalBase = campaignEligible;
campaignEligible = function (l, t) {
  return l.royal ? 'Königliches Amt statt Parteipolitik' : campaignRoyalBase(l, t);
};
const financeRoyalBase = financeSnapshot;
financeSnapshot = function (l) {
  const f = financeRoyalBase(l);
  if (l.royal) {
    f.gross = royalAllowance(l);
    f.net = f.gross;
    f.tax = 0;
    f.monthly += Math.round(royalCourtCost(l) / 12);
  }
  return f;
};
const royalMoveBase = moveModal;
moveModal = function (...args) {
  if (s.royal) {
    toast('Dein Amt ist an dein Königreich gebunden. Urlaubsreisen bleiben möglich.');
    return;
  }
  return royalMoveBase(...args);
};
const royalHousingBase = changeHousing;
changeHousing = function (...args) {
  if (s.royal) {
    toast('Du wohnst in deiner königlichen Residenz.');
    return;
  }
  return royalHousingBase(...args);
};
const royalDatingBase = showDatingOptions;
showDatingOptions = function () {
  if (!s.royal || s.age < 18) return royalDatingBase();
  if (s.partner || s.used.date) return;
  const chosen = $('#datePreference')?.value || 'any';
  dates = Array.from({ length: 3 }, (_, i) => {
    const gender = chosen === 'any' ? pick(['m', 'w']) : chosen,
      age = Math.max(18, s.age + rand(-4, 4)),
      rank = i === 0 ? 1 : i === 1 ? 2 : 3;
    return person(s, 'partner', gender, age, null, salary(s, rand(4000000, 20000000)), {
      royalRank: rank,
      relation: 72,
      income: 0,
      job: nobleTitle(rank, gender),
      hobby: nobleTitle(rank, gender) + ' · ' + pick(['Kunst', 'Reisen', 'Natur', 'Musik']),
    });
  });
  modal(
    'Adlige kennenlernen',
    '<p>Fiktive Angehörige anderer Adelshäuser.</p><div class="simple-list">' +
      dates
        .map(
          (p, i) =>
            '<button class="relationship-row" onclick="datePerson(' +
            i +
            ')"><span class="relationship-avatar">' +
            portraitFor(p) +
            '</span><span class="relationship-content"><strong>' +
            esc(nobleTitle(p.royalRank, p.gender) + ' ' + p.name) +
            '</strong><small>' +
            p.age +
            ' Jahre · ' +
            esc(p.hobby) +
            '</small></span><span class="relationship-open">Treffen</span></button>',
        )
        .join('') +
      '</div>',
  );
};
WEDDINGS.push({
  name: 'Königliche Hochzeit',
  icon: '👑',
  cost: 850000,
  desc: 'Schlosskapelle, Festzug und großer Empfang',
  royalOnly: true,
});
const royalWeddingBase = weddingModal;
weddingModal = function () {
  if (!s.royal) {
    const last = WEDDINGS.pop();
    try {
      return royalWeddingBase();
    } finally {
      WEDDINGS.push(last);
    }
  }
  return royalWeddingBase();
};
const royalWeddingConfirm = confirmWedding;
confirmWedding = function (i) {
  if (WEDDINGS[i]?.royalOnly && !s.royal) return;
  return royalWeddingConfirm(i);
};
const royalWeddingComplete = completeWedding;
completeWedding = function (i) {
  if (WEDDINGS[i]?.royalOnly && !s.royal) return;
  const p = currentPartner(),
    was = s.married;
  royalWeddingComplete(i);
  if (s.royal && !was && s.married && p) {
    royalSync(s);
    addLog(
      s,
      p.name +
        ' ist nun Teil des ' +
        s.royal.royalHouse +
        ' und trägt den Titel ' +
        nobleTitle(s.royal.rank, p.gender) +
        '.',
      'Königshaus',
      'good',
    );
    finish();
  }
};
const royalBreakupBase = breakUp;
breakUp = function () {
  const p = currentPartner();
  royalBreakupBase();
  if (s.royal && p && p.id !== s.partner && p.royalConsort) {
    delete p.royalConsort;
    p.royalRank = Math.min(4, Math.max(1, p.royalRank));
    finish();
  }
};
const royalYearBase = yearAdvance;
yearAdvance = function (l, opts) {
  const age = l.age;
  royalYearBase(l, opts);
  if (!l.royal || l.age === age) return;
  const r = l.royal,
    monarch = l.family.find((p) => p.id === r.parentId);
  if (r.succession && r.rank === 1 && monarch && !monarch.alive) {
    r.rank = 0;
    r.succession = false;
    r.address = royalDefaultAddress(0);
    if (r.residence === 'Kronenschloss der Eltern') r.residence = 'Kronenschloss';
    r.respect = clamp(r.respect + 10);
    addLog(
      l,
      'Nach dem Tod von ' +
        monarch.name +
        ' trittst du die Thronfolge an. Du bist jetzt ' +
        royalTitle(l) +
        '.',
      'Königshaus',
      'good',
    );
    if (l.alive && opts?.events !== false) {
      const notice = milestoneNotice(
        'Königshaus',
        '👑',
        'Die Krone geht an dich',
        'Du übernimmst als ' + royalTitle(l) + ' die Krone deines fiktiven Königreiches.',
        [['Titel', royalTitle(l)]],
      );
      if (l.event) (l.eventQueue ??= []).push(notice);
      else l.event = notice;
    }
  }
  if (l.alive) {
    const fund = royalAllowance(l);
    earn(l, fund, 'Königliche Apanage (Spiel)');
    addLog(
      l,
      'Das Königshaus stellt dir ' + money(l, fund) + ' für dieses Jahr zur Verfügung.',
      'Königshaus',
      'good',
    );
    const expenses = royalCourtCost(l);
    spend(l, expenses, 'Hofstaat und Residenz');
    if (r.military.state === 'active') {
      r.military.years++;
      l.edu = clamp(l.edu + 2);
      l.rep = clamp(l.rep + 3);
      r.respect = clamp(r.respect + 3);
      if (r.military.years >= 3) {
        r.military.state = 'complete';
        addLog(
          l,
          'Du hast deine dreijährige militärische Ausbildung im Königshaus erfolgreich beendet.',
          'Königshaus',
          'good',
        );
      } else
        addLog(
          l,
          'Militärische Ausbildung: Jahr ' + r.military.years + ' von 3 abgeschlossen.',
          'Königshaus',
        );
    }
    if (r.rank === 0) {
      royalEnsureBudget(l);
      r.crownBudget = Math.min(salary(l, 1000000000), r.crownBudget + r.crownAnnual);
    }
    r.respect = clamp(r.respect + rand(-1, 1));
    settleShortfallV11(l);
  }
  royalSync(l);
  const h = l.history.at(-1);
  if (h?.age === l.age) {
    h.cash = l.cash;
    h.wealth = netWorth(l);
  }
};
const royalContinueBase = continueChild;
continueChild = function (pid) {
  const old = s,
    p = old.family.find((x) => x.id === pid && x.alive && x.role === 'child'),
    heir = old.royal ? royalHeir(old) : null;
  if (!old.royal || !p || old.alive) return royalContinueBase(pid);
  const wasRank = old.royal.rank,
    inheritClaim =
      old.royal.succession &&
      heir?.id === pid &&
      old.family.some((x) => x.id === old.royal.parentId && x.alive),
    newRank = wasRank === 0 && heir?.id === pid ? 0 : inheritClaim ? 1 : Math.min(4, wasRank + 1);
  royalContinueBase(pid);
  if (s === old) return;
  s.royal = {
    rank: newRank,
    royalHouse: old.royal.royalHouse,
    address: royalDefaultAddress(newRank),
    respect: old.royal.respect,
    succession: !!inheritClaim,
    parentId: inheritClaim ? old.royal.parentId : null,
    residence: newRank === 0 ? 'Kronenschloss' : 'Familienschloss',
    military: { state: 'none', years: 0 },
    duties: 0,
  };
  if (s.assets.some((a) => a.royalCastle)) {
    s.royal.residence = s.assets.filter((a) => a.royalCastle).sort((a, b) => b.value - a.value)[0].name;
  }
  if (newRank === 0 && wasRank === 0) {
    s.royal.crownBudget = old.royal.crownBudget;
    s.royal.crownAnnual = old.royal.crownAnnual;
    s.royal.crownHistory = old.royal.crownHistory || [];
  }
  s.housing = 'Schloss';
  s.rent = 0;
  s.job = null;
  s.parttime = null;
  s.study = null;
  s.retired = false;
  s.pension = 0;
  royalSync(s);
  addLog(
    s,
    'Du setzt das Königshaus als ' +
      royalTitle(s) +
      ' fort. Das Familienvermögen wurde nach den Erbregeln übertragen.',
    'Königshaus',
    'good',
  );
  finish('Willkommen in der nächsten Generation!');
};
function royalPageV12() {
  const r = s.royal,
    monarch = s.family.find((p) => p.id === r.parentId && p.alive),
    heir = royalHeir(s);
  return (
    simpleTop('Königshaus', r.royalHouse + ' · ' + ctry(s).name + ' (fiktiver Modus)') +
    '<section class="royal-banner"><span aria-hidden="true">👑</span><div><h2>' +
    esc(royalTitle(s)) +
    '</h2><p>' +
    esc(r.address) +
    ' · ' +
    esc(r.residence) +
    (r.rank === 0 && s.age < 18 ? ' · Regentschaft bis 18' : '') +
    '</p></div></section>' +
    simpleMetrics([
      ['Ansehen', r.respect + ' %'],
      ['Jahreszuwendung', fmt(royalAllowance(s))],
      ['Privatvermögen', fmt(netWorth(s))],
      ['Eigene Schlösser', s.assets.filter((a) => a.royalCastle).length],
    ]) +
    (r.rank === 0
      ? simpleGroup('Regierung', [
          simpleItem(
            '⚖️',
            'Kronrat',
            s.age < 18 ? 'Regentschaft bis 18 Jahre' : fmt(r.crownBudget) + ' öffentliches Budget',
            'royalCouncilModal()',
            s.age < 18,
          ),
        ])
      : r.rank >= 2
        ? simpleGroup('Adelspflichten', [
            simpleItem(
              '📜',
              'Adelsgüter verwalten',
              'Entscheide über deine Region und Güter',
              'royalEstateCouncilModal()',
              s.age < 18,
            ),
          ])
        : '') +
    simpleGroup('Hof & Thronfolge', [
      simpleItem(
        '👑',
        'Thronfolge',
        r.succession && monarch
          ? 'Nächster Thron: ' + monarch.name
          : heir
            ? 'Ältestes lebendes Kind: ' + heir.name
            : 'Informationen zu deinem Adelstitel',
        'royalSuccessionModal()',
      ),
      simpleItem('🏰', 'Schlösser & Burgen', r.residence, simpleGo('career', 'royalcastles')),
      simpleItem('📜', 'Anrede wählen', r.address, 'royalAddressModal()'),
      simpleItem('❤️', 'Königliche Familie', 'Verwandte, Verlobung und Ehe', simpleGo('family')),
      s.age >= 6 && hasSchool()
        ? simpleItem('🏫', 'Schulbildung', 'Klasse ' + classLevel(), simpleGo('school'))
        : '',
    ]) +
    simpleGroup('Öffentliche Pflichten', [
      simpleItem(
        '🏥',
        'Kinderklinik besuchen',
        'Unterstütze Kinder und Familien',
        'royalDutyModal(0)',
        s.age < 6 || !!s.used.royalDuty0,
      ),
      simpleItem(
        '🎓',
        'Schule oder Stiftung besuchen',
        'Fördere Bildung und Kultur',
        'royalDutyModal(1)',
        s.age < 6 || !!s.used.royalDuty1,
      ),
      simpleItem(
        '🤝',
        'Wohltätigkeitsprojekt fördern',
        'Spende aus deinem Vermögen',
        'royalDutyModal(2)',
        s.age < 18 || !!s.used.royalDuty2,
      ),
      simpleItem(
        '🎤',
        'Öffentliche Ansprache',
        'Repräsentiere dein Königshaus',
        'royalDutyModal(3)',
        s.age < 14 || !!s.used.royalDuty3,
      ),
      simpleItem(
        '🎖️',
        'Militärische Ausbildung',
        r.military.state === 'complete'
          ? 'Abgeschlossen'
          : r.military.state === 'active'
            ? 'Jahr ' + r.military.years + ' / 3'
            : 'Drei Jahre; ab 18, vor der Thronbesteigung',
        'royalMilitaryModal()',
        s.age < 18 || (r.rank === 0 && r.military.state === 'none'),
      ),
      simpleItem(
        '🕊️',
        'Königlicher Empfang',
        'Treffe Gäste und repräsentiere dein Land',
        'royalDutyModal(4)',
        s.age < 18 || !!s.used.royalDuty4,
      ),
    ]) +
    simpleGroup('Privates Leben', [
      simpleItem('💰', 'Privatvermögen', 'Konten und persönliche Besitztümer', simpleGo('money')),
      simpleItem('🎯', 'Freizeit', 'Hobbys, Reisen und Haustiere', simpleGo('activity')),
    ])
  );
}
function royalSuccessionModal() {
  const r = s.royal,
    monarch = s.family.find((p) => p.id === r.parentId),
    heir = royalHeir(s);
  modal(
    'Thronfolge',
    '<p>Die Thronfolge folgt den eigenen Regeln dieses fiktiven Königshauses.</p>' +
      simpleMetrics([
        ['Dein Titel', royalTitle(s)],
        [
          'Regierendes Familienmitglied',
          r.rank === 0 ? s.name : r.succession && monarch?.alive ? monarch.name : 'Andere Linie',
        ],
        ['Dein ältestes Kind', heir ? heir.name : 'Keines'],
      ]) +
      '<p class="small">Designierte Thronerben übernehmen nach dem Tod des regierenden Elternteils die Krone. Beim eigenen Tod folgt das älteste lebende Kind auf den Thron; andere Kinder behalten niedrigere Adelstitel. Du kannst als jedes lebende Kind weiterspielen.</p>' +
      btn('Schließen', 'closeModal()', 'primary'),
  );
}
function royalAddressModal() {
  modal(
    'Deine Anrede',
    '<div class="simple-list">' +
      ROYAL_ADDRESSES.map((a, i) =>
        simpleItem('📜', a, '', 'royalSetAddress(' + i + ')', false, s.royal.address === a ? 'Aktiv' : ''),
      ).join('') +
      '</div>',
  );
}
function royalSetAddress(i) {
  if (!s.royal || !ROYAL_ADDRESSES[i]) return;
  s.royal.address = ROYAL_ADDRESSES[i];
  forceClose();
  finish('Anrede gespeichert.');
}
const DUTIES_V12 = [
  ['Kinderklinik besuchen', 0, 8],
  ['Bildungsprojekt besuchen', 0, 5],
  ['Wohltätigkeitsprojekt fördern', 250000, 14],
  ['Öffentliche Ansprache', 0, 4],
  ['Königlicher Empfang', 45000, 7],
];
function royalDutyModal(i) {
  const d = DUTIES_V12[i];
  if (!s.royal || !d || s.used['royalDuty' + i] || s.age < [6, 6, 18, 14, 18][i]) return;
  modal(
    d[0],
    '<p>Du vertrittst dein Königshaus und setzt dich für andere Menschen ein.</p>' +
      (d[1] ? '<p>Kosten: ' + fmt(price(s, d[1])) + '</p>' : '') +
      btn('Teilnehmen', 'royalDuty(' + i + ')', 'primary', s.cash < price(s, d[1])) +
      btn('Abbrechen', 'closeModal()'),
  );
}
function royalDuty(i) {
  const d = DUTIES_V12[i],
    r = s.royal;
  if (!r || !d || s.used['royalDuty' + i] || s.age < [6, 6, 18, 14, 18][i] || s.cash < price(s, d[1])) return;
  if (d[1]) spend(s, price(s, d[1]), d[0]);
  s.used['royalDuty' + i] = 1;
  r.duties++;
  r.respect = clamp(r.respect + d[2]);
  s.rep = clamp(s.rep + Math.ceil(d[2] / 2));
  s.happy = clamp(s.happy + 3);
  addLog(s, 'Du nimmst an „' + d[0] + '“ teil. Dein königliches Ansehen wächst.', 'Königshaus', 'good');
  forceClose();
  finish('Königliches Ansehen gestiegen.');
}
function royalMilitaryModal() {
  const r = s.royal;
  if (!r || s.age < 18) return;
  if (r.military.state !== 'none') {
    modal(
      'Militärische Ausbildung',
      '<p>' +
        r.military.years +
        ' von 3 Jahren · ' +
        (r.military.state === 'complete' ? 'Abgeschlossen' : 'Läuft') +
        '</p>' +
        btn('Schließen', 'closeModal()'),
    );
    return;
  }
  if (r.rank === 0) return;
  modal(
    'Militärische Ausbildung',
    '<p>Drei Jahre allgemeine Ausbildung in Teamarbeit, Disziplin und Führung. Die Zeit läuft mit den Lebensjahren. Es gibt keine Kampfeinsätze oder normale Berufstätigkeit.</p>' +
      btn('Ausbildung beginnen', 'royalMilitaryStart()', 'primary'),
  );
}
function royalMilitaryStart() {
  const r = s.royal;
  if (!r || s.age < 18 || r.rank === 0 || r.military.state !== 'none') return;
  r.military.state = 'active';
  addLog(s, 'Du beginnst eine dreijährige militärische Ausbildung.', 'Königshaus');
  forceClose();
  finish('Ausbildung begonnen.');
}
function royalCastlesPage() {
  const r = s.royal;
  return (
    simpleBack('career') +
    simpleTop('Schlösser & Burgen') +
    simpleGroup(
      'Deine Residenz',
      simpleItem('🏰', r.residence, 'Aktueller Wohnsitz des Königshauses', 'royalResidenceModal()'),
    ) +
    simpleGroup(
      'Eigene Schlösser',
      s.assets
        .filter((a) => a.royalCastle)
        .map((a) =>
          simpleItem(
            '🏰',
            a.name,
            fmt(a.value) + ' Wert · ' + fmt(a.maintenance) + ' Unterhalt/Jahr',
            'royalCastleProfile(' + JSON.stringify(a.id) + ')',
          ),
        ),
    ) +
    simpleGroup(
      'Angebote',
      CASTLES_V12.map(([i, n, p, m], j) =>
        simpleItem(
          i,
          n,
          fmt(price(s, p)) + ' · ' + fmt(price(s, m)) + '/Jahr',
          'royalCastleOffer(' + j + ')',
          s.age < 18 || s.cash < price(s, p) || s.assets.some((a) => a.royalCastle === j + 1),
        ),
      ),
    )
  );
}
function royalResidenceModal() {
  const a = s.assets.find((a) => a.royalCastle && a.name === s.royal.residence);
  modal(
    'Dein Wohnsitz',
    '<p>' +
      esc(s.royal.residence) +
      ' ist deine aktuelle Residenz.' +
      (a
        ? ' Das Schloss gehört zu deinem Privatvermögen.'
        : ' Das Familienschloss steht dir als Hofresidenz zur Verfügung und zählt nicht zu deinem persönlichen Vermögen.') +
      '</p>' +
      (a
        ? simpleMetrics([
            ['Wert', fmt(a.value)],
            ['Unterhalt / Jahr', fmt(a.maintenance)],
          ])
        : '') +
      btn('Schließen', 'closeModal()'),
  );
}
function royalCastleOffer(i) {
  const a = CASTLES_V12[i];
  if (
    !s.royal ||
    s.age < 18 ||
    !a ||
    s.cash < price(s, a[2]) ||
    s.assets.some((x) => x.royalCastle === i + 1)
  )
    return;
  modal(
    a[1],
    simpleMetrics([
      ['Kaufpreis', fmt(price(s, a[2]))],
      ['Unterhalt / Jahr', fmt(price(s, a[3]))],
    ]) +
      btn('Schloss kaufen', 'royalBuyCastle(' + i + ')', 'primary') +
      btn('Abbrechen', 'closeModal()'),
  );
}
function royalBuyCastle(i) {
  const a = CASTLES_V12[i];
  if (
    !s.royal ||
    s.age < 18 ||
    !a ||
    s.cash < price(s, a[2]) ||
    s.assets.some((x) => x.royalCastle === i + 1)
  )
    return;
  const cost = price(s, a[2]);
  spend(s, cost, 'Kauf: ' + a[1]);
  s.assets.push({
    id: id(),
    kind: 'house',
    name: a[1],
    icon: a[0],
    purchase: cost,
    value: cost,
    maintenance: price(s, a[3]),
    royalCastle: i + 1,
  });
  addLog(s, 'Du hast ' + a[1] + ' für ' + fmt(cost) + ' gekauft.', 'Besitz', 'good');
  forceClose();
  finish('Schloss erworben.');
}
function royalCastleProfile(aid) {
  const a = s.assets.find((x) => x.id === aid && x.royalCastle);
  if (!a) return;
  modal(
    a.name,
    simpleMetrics([
      ['Wert', fmt(a.value)],
      ['Unterhalt / Jahr', fmt(a.maintenance)],
    ]) +
      (s.age < 18
        ? '<p>Deine Güter werden bis zur Volljährigkeit vom Königshaus verwaltet.</p>'
        : simpleItem(
            '🏰',
            'Zur Residenz machen',
            'Verlege deinen Wohnsitz',
            'royalResidenceSet(' + JSON.stringify(aid) + ')',
            false,
            s.royal.residence === a.name ? 'Aktiv' : '',
          ) +
          simpleItem(
            '📜',
            'Eigentumsprofil',
            'Dein Schloss verwalten',
            'assetModal(' + JSON.stringify(aid) + ')',
          )),
  );
}
function royalResidenceSet(aid) {
  const a = s.assets.find((x) => x.id === aid && x.royalCastle);
  if (!s.royal || !a || s.age < 18) return;
  s.royal.residence = a.name;
  s.housing = 'Schloss';
  forceClose();
  finish('Neue Residenz bezogen.');
}
const royalSellAssetBase = sellAsset;
sellAsset = function (aid) {
  const a = s.assets.find((x) => x.id === aid);
  if (s.royal && a?.royalCastle && s.age < 18) {
    toast('Du kannst Adelsgüter erst ab 18 selbst verkaufen.');
    return;
  }
  royalSellAssetBase(aid);
  if (s.royal && a?.royalCastle && !s.assets.some((x) => x.id === aid) && s.royal.residence === a.name) {
    s.royal.residence = 'Familienschloss';
    s.housing = 'Schloss';
    finish();
  }
};

/* V13: The fictional Crown Council uses public funds, never private savings.
   The player may select one substantial policy per year. */
const ROYAL_POLICIES = [
  ['🏥', 'Krankenhäuser modernisieren', 'Gesundheitsversorgung und Kinderkliniken fördern', 18000000, 9],
  ['📚', 'Bildung stärken', 'Schulen und Ausbildungsangebote verbessern', 12000000, 7],
  ['🚆', 'Verkehr und Infrastruktur', 'Straßen, Brücken und Bahnverbindungen erneuern', 24000000, 8],
  ['🌳', 'Natur und Denkmäler schützen', 'Parks, Naturschutz und historische Gebäude fördern', 8000000, 5],
  ['🎭', 'Kultur fördern', 'Museen, Musik und kulturelle Projekte unterstützen', 5000000, 4],
];
function royalCouncilModal() {
  const r = s.royal;
  if (!r || r.rank !== 0 || s.age < 18) return;
  royalEnsureBudget(s);
  const last = r.crownHistory.slice(-3).reverse();
  modal(
    'Kronrat – Regierungsgeschäfte',
    simpleMetrics([
      ['Öffentliches Budget', fmt(r.crownBudget)],
      ['Jährlicher Etat', fmt(r.crownAnnual)],
    ]) +
      '<p class="small">Du kannst pro Lebensjahr ein größeres Regierungsprojekt fördern. Die öffentlichen Mittel werden getrennt von deinem Privatkonto verwaltet.</p>' +
      simpleGroup(
        'Regierungsentscheidungen',
        ROYAL_POLICIES.map(([i, n, d, c], j) =>
          simpleItem(
            i,
            n,
            d + ' · ' + fmt(price(s, c)),
            'royalPolicyConfirm(' + j + ')',
            !!s.used.royalPolicy || r.crownBudget < price(s, c),
          ),
        ),
      ) +
      (last.length
        ? simpleGroup(
            'Letzte Beschlüsse',
            '<div style="padding:12px">' +
              last
                .map(
                  (x) =>
                    '<p style="margin:6px 0">' + x.year + ' · ' + esc(x.title) + ' · ' + fmt(x.cost) + '</p>',
                )
                .join('') +
              '</div>',
          )
        : '') +
      btn('Schließen', 'closeModal()'),
  );
}
function royalPolicyConfirm(j) {
  const r = s.royal,
    p = ROYAL_POLICIES[j];
  if (!r || r.rank !== 0 || s.age < 18 || !p || s.used.royalPolicy || r.crownBudget < price(s, p[3])) return;
  modal(
    p[1],
    '<p>' +
      esc(p[2]) +
      '</p>' +
      simpleMetrics([
        ['Projektbudget', fmt(price(s, p[3]))],
        ['Verbleibender Etat', fmt(r.crownBudget - price(s, p[3]))],
      ]) +
      btn('Beschluss verabschieden', 'royalPolicyApply(' + j + ')', 'primary') +
      btn('Zurück', 'royalCouncilModal()'),
  );
}
function royalPolicyApply(j) {
  const r = s.royal,
    p = ROYAL_POLICIES[j];
  if (!r || r.rank !== 0 || s.age < 18 || !p || s.used.royalPolicy || r.crownBudget < price(s, p[3])) return;
  const cost = price(s, p[3]);
  r.crownBudget -= cost;
  s.used.royalPolicy = 1;
  r.respect = clamp(r.respect + p[4]);
  r.crownHistory.push({ year: birthYear(s), title: p[1], cost });
  r.crownHistory = r.crownHistory.slice(-50);
  addLog(
    s,
    'Du hast im Kronrat beschlossen: ' + p[1] + '. Kosten aus dem öffentlichen Etat: ' + fmt(cost) + '.',
    'Königshaus',
    'good',
  );
  forceClose();
  finish('Regierungsbeschluss umgesetzt.');
}
const ROYAL_ESTATE_PROJECTS = [
  ['🏰', 'Schlosspark erneuern', 'Ein historisches Gut pflegen', 150000, 5],
  ['🏫', 'Örtliche Schule unterstützen', 'Bildungsprojekt aus Privatvermögen fördern', 80000, 7],
  ['🎨', 'Kulturfest ausrichten', 'Ein Fest für die Region organisieren', 35000, 4],
];
function royalEstateCouncilModal() {
  if (!s.royal || s.royal.rank < 2 || s.age < 18) return;
  modal(
    'Adelsgüter verwalten',
    '<p>Fördere einmal pro Jahr ein Projekt in deiner Region aus deinem Privatvermögen.</p>' +
      simpleGroup(
        'Vorhaben',
        ROYAL_ESTATE_PROJECTS.map(([i, n, d, c], j) =>
          simpleItem(
            i,
            n,
            d + ' · ' + fmt(price(s, c)),
            'royalEstateConfirm(' + j + ')',
            !!s.used.royalEstate || s.cash < price(s, c),
          ),
        ),
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
function royalEstateConfirm(j) {
  const p = ROYAL_ESTATE_PROJECTS[j];
  if (!s.royal || s.royal.rank < 2 || s.age < 18 || !p || s.used.royalEstate || s.cash < price(s, p[3]))
    return;
  modal(
    p[1],
    '<p>Das Projekt kostet ' +
      fmt(price(s, p[3])) +
      ' aus deinem Privatvermögen.</p>' +
      btn('Projekt finanzieren', 'royalEstateApply(' + j + ')', 'primary') +
      btn('Zurück', 'royalEstateCouncilModal()'),
  );
}
function royalEstateApply(j) {
  const r = s.royal,
    p = ROYAL_ESTATE_PROJECTS[j];
  if (!r || r.rank < 2 || s.age < 18 || !p || s.used.royalEstate || s.cash < price(s, p[3])) return;
  spend(s, price(s, p[3]), p[1]);
  s.used.royalEstate = 1;
  r.respect = clamp(r.respect + p[4]);
  addLog(s, 'Du hast in deinem Adelsgut ein Projekt gefördert: ' + p[1] + '.', 'Königshaus', 'good');
  forceClose();
  finish('Adelsprojekt umgesetzt.');
}
const royalLiveInBase = liveIn;
liveIn = function (aid) {
  const a = s.assets.find((x) => x.id === aid);
  if (s.royal && a?.royalCastle) {
    return royalResidenceSet(aid);
  }
  return royalLiveInBase(aid);
};
