const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (a) => a[rand(0, a.length - 1)];
const clamp = (v, min = 0, max = 100) => Math.max(min, Math.min(max, v));
const id = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const jobInfo = (s) => JOBS.find((j) => j.id === s.job?.id);
const studyInfo = (s) => [...STUDIES, ...TRAINING].find((j) => j.id === s.study?.id);
const ctry = (s) => COUNTRIES[s.country];
const nameSet = (c) => NAMES[c] || NAMES[{ AT: 'DE', CH: 'DE', CA: 'GB', AU: 'GB', NZ: 'GB' }[c]] || NAMES.DE;
const makeName = (c, g, last) => {
  const n = nameSet(c);
  return pick(n[g === 'w' ? 0 : 1]) + ' ' + (last || pick(n[2]));
};
// Epochen-Hooks: js/36-epochen.js ersetzt eraRate/eraCurrency für historische Jahre. Ohne Epoche
// (Kurs 1, keine Währung) verhalten sich price, salary und money genau wie zuvor.
function eraRate(s) {
  return 1;
}
function eraCurrency(s) {
  return null;
}
// In historischen Währungen sind Beträge oft klein – dort auf Hundertstel statt auf Ganze runden.
const eraRound = (r, x) => (r === 1 ? Math.round(x) : Math.round(x * 100) / 100);
const price = (s, v) => {
  const r = eraRate(s);
  return eraRound(r, v * ctry(s).cost * (s.economy?.index || 1) * r);
};
const salary = (s, v) => {
  const r = eraRate(s);
  return eraRound(r, v * ctry(s).factor * r);
};
function eraMoney(c, v) {
  const small = Math.abs(v) < 100 && Math.round(v) !== v;
  return (
    new Intl.NumberFormat('de-DE', {
      minimumFractionDigits: small ? 2 : 0,
      maximumFractionDigits: small ? 2 : 0,
    }).format(small ? v : Math.round(v)) +
    '\u00a0' +
    c.symbol
  );
}
const money = (s, v) => {
  const c = eraCurrency(s);
  if (c) return eraMoney(c, v);
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: ctry(s).currency,
    maximumFractionDigits: 0,
  }).format(Math.round(v));
};
// Name der Währung für Beschriftungen wie „Betrag (EUR)“.
const currencyLabel = (s) => eraCurrency(s)?.name || ctry(s).currency;
const birthYear = (s) => s.baseYear + s.age - s.startAge;
const relationLabel = {
  mother: 'Mutter',
  father: 'Vater',
  gmom: 'Oma',
  gdad: 'Opa',
  sibling: 'Geschwister',
  partner: 'Partner/in',
  child: 'Kind',
  grandchild: 'Enkelkind',
  friend: 'Freund/in',
  ex: 'Ex-Partner/in',
};
function person(s, role, g, age, name, wealth, extra = {}) {
  return {
    id: id(),
    role,
    gender: g,
    age,
    name: name || makeName(s.country, g),
    wealth: Math.round(wealth || 0),
    income: age < 18 ? 0 : salary(s, rand(26000, 60000)),
    relation: rand(66, 92),
    alive: true,
    health: rand(70, 98),
    job:
      age < 6
        ? 'Kind'
        : age < 18
          ? 'Schüler/in'
          : pick([
              'Angestellte/r',
              'Lehrkraft',
              'Handwerker/in',
              'Kaufmann/-frau',
              'IT-Fachkraft',
              'Pflegekraft',
              'Selbstständig',
            ]),
    ...extra,
  };
}
function addLog(s, text, type = 'Leben', tone = 'normal') {
  s.log.unshift({ id: id(), age: s.age, text, type, tone });
  if (s.log.length > 1600) s.log.length = 1600;
}
// Startjahr aus der Charaktererstellung (js/36-epochen.js); null = Gegenwart.
let eraStartChoice = null;
function newLife(cfg) {
  const age = Number(cfg.age) || 0,
    name = cfg.name.trim().slice(0, 55) || 'Alex Schneider',
    country = cfg.country,
    gender = cfg.gender;
  const s = {
    version: 3,
    name,
    gender,
    country,
    city: cfg.city,
    age,
    startAge: age,
    baseYear: Number(cfg.startYear) || eraStartChoice || 2026,
    alive: true,
    cash: Math.max(0, Math.round(Number(cfg.cash) || 0)),
    bank: 0,
    invest: 0,
    loan: 0,
    assets: [],
    health: rand(84, 98),
    happy: rand(78, 94),
    edu: age >= 18 ? rand(65, 84) : rand(48, 65),
    looks: rand(45, 90),
    rep: 10,
    skills: { singing: rand(3, 18), acting: rand(3, 18), sport: rand(3, 18), social: rand(5, 20) },
    school: {
      type:
        age >= 18 ? 'Abitur' : age >= 10 ? 'Gymnasium' : age >= 6 ? 'Grundschule' : 'Noch nicht eingeschult',
      finished: age >= 18,
    },
    study: null,
    degrees: [],
    job: null,
    parttime: null,
    retired: false,
    pension: 0,
    workYears: 0,
    fame: 0,
    family: [],
    partner: null,
    married: false,
    politics: {
      party: null,
      rank: -1,
      years: 0,
      support: 0,
      term: 0,
      lastElectionAge: -99,
      campaigns: 0,
      record: [],
      local: 0,
    },
    housing: 'Elternhaus',
    rent: 0,
    license: false,
    log: [],
    used: {},
    yearFinance: [],
    history: [],
    achievements: [],
    event: null,
    lifeStyle: 'normal',
    inherited: 0,
    totalEarned: 0,
    allTimeAssets: 0,
  };
  const surname = name.includes(' ') ? name.split(' ').pop() : pick(nameSet(country)[2]);
  const mom = person(
    s,
    'mother',
    'w',
    rand(24, 34) + age,
    makeName(country, 'w', surname),
    price(s, rand(22000, 95000)),
  );
  const dad = person(
    s,
    'father',
    'm',
    rand(25, 36) + age,
    makeName(country, 'm', surname),
    price(s, rand(24000, 115000)),
  );
  s.family.push(mom, dad);
  [mom, dad].forEach((p, i) => {
    const grandmother = person(s, 'gmom', 'w', p.age + rand(23, 31), null, price(s, rand(50000, 240000)), {
      side: i ? 'Väterlicherseits' : 'Mütterlicherseits',
      heir: p.id,
    });
    const grandfather = person(s, 'gdad', 'm', p.age + rand(26, 35), null, price(s, rand(55000, 275000)), {
      side: i ? 'Väterlicherseits' : 'Mütterlicherseits',
      heir: p.id,
    });
    s.family.push(grandmother, grandfather);
  });
  if (Math.random() < 0.66) {
    const siblingGender = pick(['m', 'w']);
    s.family.push(
      person(
        s,
        'sibling',
        siblingGender,
        Math.max(0, age + rand(-4, 5)),
        makeName(country, siblingGender, surname),
        0,
      ),
    );
  }
  if (age >= 18) {
    s.housing = 'Elternhaus';
    s.school.finished = true;
    addLog(
      s,
      'Du hast dein Abitur bereits abgeschlossen. Jetzt kannst du deinen eigenen Weg wählen.',
      'Bildung',
      'good',
    );
  } else if (age >= 6) addLog(s, 'Du startest in der ' + s.school.type + '.', 'Bildung', 'good');
  addLog(
    s,
    age === 0
      ? 'Du wurdest in ' + s.city + ', ' + ctry(s).name + ' geboren. Dein Leben beginnt!'
      : 'Dein neues Leben beginnt mit ' + age + ' Jahren in ' + s.city + '.',
    'Meilenstein',
    'good',
  );
  addLog(s, 'Deine Eltern heißen ' + mom.name + ' und ' + dad.name + '. Du hast vier Großeltern.', 'Familie');
  s.history.push({ age: s.age, wealth: netWorth(s), cash: s.cash });
  return s;
}
function netWorth(s) {
  return Math.round(s.cash + s.bank + s.invest + s.assets.reduce((a, b) => a + b.value, 0) - s.loan);
}
function earn(s, amount, reason) {
  s.cash += Math.round(amount);
  s.totalEarned += Math.max(0, Math.round(amount));
  if (reason) s.yearFinance.push({ label: reason, value: Math.round(amount) });
}
function spend(s, amount, reason) {
  s.cash -= Math.round(amount);
  if (reason) s.yearFinance.push({ label: reason, value: -Math.round(amount) });
}
function hasQualification(s, j) {
  return (
    (!j.requires || j.requires.some((r) => s.degrees.some((d) => d.id === r))) &&
    (!j.skill || s.skills[j.skill] >= j.threshold) &&
    (!j.investment || s.cash >= price(s, j.investment))
  );
}
const POL_PAY = [38400, 48000, 142000, 172000, 185000, 265000];
function studyAnnualCost(s, kind = 'university') {
  return kind === 'training' ? price(s, 200) : s.country === 'DE' ? 0 : price(s, 1100);
}
function grossPay(s) {
  if (s.politics.party && s.politics.rank >= 0 && (s.politics.paid || s.politics.rank >= 2))
    return salary(s, POL_PAY[s.politics.rank]);
  let base = s.job
    ? s.job.salary
    : s.study?.kind === 'training'
      ? salary(s, 14400 + 2400 * s.study.progress)
      : s.parttime
        ? salary(s, s.parttime.salary)
        : s.retired
          ? s.pension
          : 0;
  return base + (s.politics.rank === 1 ? salary(s, 1600) : 0);
}
function status(s) {
  if (!s.alive) return 'Verstorben';
  if (s.politics.party && (s.politics.paid || s.politics.rank >= 2)) return politicalRank(s, s.politics.rank);
  if (s.retired) return 'Im Ruhestand';
  if (s.job) return jobInfo(s)?.levels[s.job.level] || jobInfo(s)?.name;
  if (s.study) return (s.study.kind === 'training' ? 'Ausbildung: ' : 'Studium: ') + studyInfo(s)?.name;
  if (s.age < 6) return s.age === 0 ? 'Neugeboren' : 'Kindergartenalter';
  if (!s.school.finished) return s.school.type;
  return s.parttime ? 'Nebenjob: ' + s.parttime.name : 'Auf dem Weg ins Berufsleben';
}
function politicalRank(s, r) {
  return (
    [
      'Parteimitarbeiter/in',
      'Kommunalmandat (' + ctry(s).local + ')',
      'Abgeordnete/r (' + ctry(s).parliament + ')',
      'Fraktionsvorsitz',
      'Parteivorsitz',
      ctry(s).head,
    ][r] || 'Kein politisches Amt'
  );
}
function mortality(age, health) {
  if (age < 50) return 0;
  return Math.min(0.95, Math.max(0, age - 60) ** 2 / 8500 + (100 - health) * 0.0008);
}
function inherit(s, p) {
  p.alive = false;
  p.deathAge = p.age;
  const estate = Math.round(Math.max(0, p.wealth));
  p.estate = estate;
  p.wealth = 0;
  if (p.role === 'gmom' || p.role === 'gdad') {
    const heir = s.family.find((x) => x.id === p.heir && x.alive);
    if (heir) {
      heir.wealth += estate;
      s.happy = clamp(s.happy - 7);
      addLog(
        s,
        p.name + ' ist mit ' + p.age + ' Jahren gestorben. ' + heir.name + ' erbt ' + money(s, estate) + '.',
        'Familie',
        'bad',
      );
      return;
    }
  }
  if (['mother', 'father', 'gmom', 'gdad'].includes(p.role)) {
    const siblings = s.family.filter((x) => x.role === 'sibling' && x.alive);
    const other = s.family.find((x) => x.alive && ['mother', 'father'].includes(x.role));
    const partnerShare = ['mother', 'father'].includes(p.role) && other ? Math.round(estate * 0.25) : 0;
    if (other && partnerShare) other.wealth += partnerShare;
    const share = Math.floor((estate - partnerShare) / (siblings.length + 1));
    siblings.forEach((x) => (x.wealth += share));
    earn(s, share, 'Erbe von ' + p.name);
    s.inherited += share;
    addLog(
      s,
      p.name + ' ist mit ' + p.age + ' Jahren verstorben. Dein Erbanteil: ' + money(s, share) + '.',
      'Erbe',
      'bad',
    );
  } else if (p.role === 'partner' && s.married) {
    let share = Math.floor(estate / (s.family.filter((x) => x.role === 'child' && x.alive).length + 1));
    earn(s, share, 'Erbe von ' + p.name);
    s.inherited += share;
    s.family.filter((x) => x.role === 'child' && x.alive).forEach((x) => (x.wealth += share));
    s.partner = null;
    s.married = false;
    addLog(
      s,
      p.name +
        ' ist mit ' +
        p.age +
        ' Jahren verstorben. Du erhältst ' +
        money(s, share) +
        ' aus dem Nachlass.',
      'Familie',
      'bad',
    );
  } else {
    if (s.partner === p.id) {
      s.partner = null;
      s.married = false;
    }
    addLog(s, p.name + ' ist mit ' + p.age + ' Jahren verstorben.', 'Familie', 'bad');
  }
  s.happy = clamp(s.happy - 10);
}
function tickFamily(s) {
  const people = [...s.family];
  people.forEach((p) => {
    if (!p.alive) return;
    p.age++;
    if (p.age >= 18 && p.age < 67 && !(s.married && s.jointAccount?.partner === p.id))
      p.wealth += Math.round((p.income * rand(5, 17)) / 100);
    if (p.age >= 67) {
      if (!(s.married && s.jointAccount?.partner === p.id))
        p.wealth = Math.max(0, p.wealth + salary(s, rand(-4200, 1600)));
      p.health = clamp(p.health - rand(0, 3));
    }
    if (p.age === 6 && p.income === 0) p.job = 'Schüler/in';
    if (p.age === 18 && ['child', 'grandchild', 'sibling', 'friend', 'partner'].includes(p.role)) {
      p.job = 'Studium / Berufseinstieg';
      p.income = salary(s, rand(28000, 48000));
      addLog(s, p.name + ' ist volljährig und geht jetzt eigene Wege.', 'Familie', 'good');
    }
    if (
      p.role === 'sibling' &&
      !p.marriage20 &&
      p.age >= 23 &&
      p.age <= 38 &&
      (!p.kids || p.kids < 2) &&
      Math.random() < 0.075 &&
      s.family.length < 60
    ) {
      p.kids = (p.kids || 0) + 1;
      let sex = pick(['m', 'w']);
      const relation = p.role === 'child' ? 'grandchild' : 'friend';
      let baby = person(s, relation, sex, 0, makeName(s.country, sex, p.name.split(' ').pop()), 0, {
        parent: p.id,
        side: p.role === 'child' ? 'Kind von ' + p.name : 'Nichte/Neffe',
        job: 'Baby',
        income: 0,
      });
      s.family.push(baby);
      addLog(
        s,
        p.name +
          ' hat ein Kind bekommen: ' +
          baby.name +
          '.' +
          (p.role === 'child' ? ' Du bist jetzt Großelternteil!' : ''),
        'Familie',
        'good',
      );
    }
    if (Math.random() < mortality(p.age, p.health)) inherit(s, p);
  });
  if (
    s.age < 25 &&
    people.filter((p) => p.role === 'sibling').length < 3 &&
    s.age <= 12 &&
    Math.random() < 0.07 &&
    people.some((p) => p.role === 'mother' && p.alive && p.age < 43)
  ) {
    const g = pick(['m', 'w']),
      last = s.name.split(' ').pop();
    s.family.push(person(s, 'sibling', g, 0, makeName(s.country, g, last), 0, { job: 'Baby', income: 0 }));
    addLog(s, 'Du hast ein neues Geschwisterchen bekommen.', 'Familie', 'good');
  }
}
function checkMilestones(s) {
  if (s.age === 6) {
    s.school.type = 'Grundschule';
    addLog(s, 'Dein erster Schultag! Du wirst eingeschult.', 'Bildung', 'good');
  }
  if (s.age === 10) {
    s.school.type = 'Gymnasium';
    addLog(s, 'Du wechselst auf das Gymnasium.', 'Bildung', 'good');
  }
  if (s.age === 13 && !s.royal)
    addLog(
      s,
      'Im Spiel kannst du ab jetzt kleine Aufträge und passende Schülerjobs übernehmen.',
      'Leben',
      'good',
    );
  if (s.age === 18) {
    s.school.finished = true;
    s.school.type = 'Abitur';
    addLog(
      s,
      'Du hast die Schule mit Abitur abgeschlossen! Notenschnitt: ' + grade(s) + '.',
      'Bildung',
      'good',
    );
    addLog(
      s,
      s.royal
        ? 'Du bist volljährig. Königliche Pflichten, militärische Ausbildung und eigene Schlösser stehen dir jetzt offen.'
        : 'Du bist volljährig. Studium, Ausbildung, Führerschein, Wohnung und Politik stehen dir jetzt offen.',
      'Meilenstein',
      'good',
    );
  }
  if (s.age === 67 && !s.retired && !s.royal)
    addLog(
      s,
      'Du erreichst das reguläre Rentenalter im Spiel. Du kannst im Karrierebereich in Rente gehen.',
      'Beruf',
    );
}
function grade(s) {
  return (1 + ((100 - clamp(s.edu)) * 3) / 100).toFixed(1).replace('.', ',');
}
function yearAdvance(s, { events = true } = {}) {
  if (!s.alive) return;
  s.age++;
  s.used = {};
  s.yearFinance = [];
  tickFamily(s);
  checkMilestones(s);
  if (typeof advanceEconomyV11 === 'function') advanceEconomyV11(s);
  if (typeof runCompanyYear === 'function') runCompanyYear(s);
  if (typeof creditJointPartner === 'function') creditJointPartner(s);
  if (typeof runExpansionYear === 'function') runExpansionYear(s);
  let gross = grossPay(s);
  if (s.job) {
    s.workYears++;
    s.job.years++;
    const j = jobInfo(s);
    if (s.job.performance >= 72 && s.politics.rank < 2) {
      const raise = Math.round(
        s.job.salary * (1 + Math.min(0.075, Math.max(0.015, (s.job.performance - 65) / 700))) - s.job.salary,
      );
      s.job.salary += raise;
      addLog(
        s,
        'Deine gute Arbeitsleistung bringt eine Gehaltserhöhung von ' + money(s, raise) + ' pro Jahr.',
        'Beruf',
        'good',
      );
    }
    if (
      s.job.performance >= 84 &&
      s.job.years >= (s.job.level + 1) * 2 &&
      s.job.level < j.levels.length - 1 &&
      s.politics.rank < 2
    ) {
      s.job.level++;
      s.job.salary =
        j.id === 'teacher' && s.job.level === 1 ? salary(s, j.salary) : Math.round(s.job.salary * 1.17);
      s.job.performance = 66;
      addLog(
        s,
        'Du wirst befördert: ' +
          j.levels[s.job.level] +
          '! Neues Jahresbrutto: ' +
          money(s, s.job.salary) +
          '.',
        'Beruf',
        'good',
      );
    } else {
      s.job.performance = clamp(s.job.performance - rand(2, 7));
    }
    if (s.job.performance < 20) {
      addLog(s, 'Wegen dauerhaft schlechter Leistung verlierst du deinen Job.', 'Beruf', 'bad');
      s.job = null;
    }
    if (j.skill) {
      let gain = Math.round((s.job?.performance || 40) / 15) + rand(0, 5);
      s.fame = clamp(s.fame + gain);
      if (s.fame >= 60) earn(s, salary(s, Math.round(s.fame * s.fame * 7)), 'Kreative Zusatzeinnahmen');
    }
  }
  if (gross > 0) {
    const net = netIncomeV11(s, gross, jobTaxKindV11(s));
    earn(s, net, s.retired ? 'Rente' : 'Nettoeinkommen');
    addLog(s, 'Du erhältst ' + money(s, net) + ' Nettoeinkommen für dieses Jahr.', 'Finanzen', 'good');
  }
  if (s.study?.kind === 'university' && typeof advanceAcademicYear === 'function') {
    advanceAcademicYear(s);
  } else if (s.study) {
    const info = studyInfo(s);
    s.study.progress++;
    s.edu = clamp(s.edu + rand(2, 5));
    const expense = studyAnnualCost(s, s.study.kind);
    if (expense > 0) spend(s, expense, 'Bildungskosten');
    if (s.study.progress >= info.years) {
      s.degrees.push({
        id: info.id,
        name: info.name,
        year: birthYear(s),
        age: s.age,
        subjects: s.study.subjects || [],
      });
      if (info.skill) s.skills[info.skill] = clamp(s.skills[info.skill] + 30);
      addLog(
        s,
        'Du hast ' +
          info.name +
          (s.study.subjects?.length ? ' (' + s.study.subjects.join(' & ') + ')' : '') +
          ' erfolgreich abgeschlossen.',
        'Bildung',
        'good',
      );
      s.study = null;
    } else
      addLog(
        s,
        'Du hast das ' +
          s.study.progress +
          '. von ' +
          info.years +
          ' Ausbildungs-/Studienjahren abgeschlossen.',
        'Bildung',
      );
  }
  if (!s.royal && s.age >= 6 && s.age < 18) {
    let a = price(s, s.age < 10 ? 100 : s.age < 14 ? 270 : 650);
    earn(s, a, 'Taschengeld');
    s.edu = clamp(s.edu + rand(-1, 2));
  }
  if (
    !s.royal &&
    s.age >= 18 &&
    !s.job &&
    !s.company &&
    !s.retired &&
    s.politics.rank < 2 &&
    !s.politics.paid
  ) {
    const livingParents = s.family.filter((x) => ['mother', 'father'].includes(x.role) && x.alive);
    if (s.age <= 27 && livingParents.length && (!s.study || s.study.kind === 'university')) {
      let a = price(s, s.housing === 'Elternhaus' ? 4500 : 10900);
      earn(s, a, 'Unterstützung der Eltern');
    } else if (!s.study && !s.parttime) {
      // Version 34.3 (Spielbalance): deckt höchstens die Lebenskosten – ohne Arbeit wird man nicht reicher.
      // Vor 1883 (vor den Sozialversicherungen) helfen nur Verwandte und Gemeinde, und das knapper.
      const old = typeof isHist26 === 'function' && isHist26(s) && eraYear(s) < 1883;
      const need = (s.housing === 'Elternhaus' ? 3400 : 9000) * (old ? 0.75 : 1);
      earn(s, price(s, need), old ? 'Hilfe von Verwandten und Gemeinde' : 'Basisunterstützung im Spiel');
    }
  }
  if (s.age >= 18) {
    const base = price(s, s.housing === 'Elternhaus' ? 3600 : 9600);
    const partner = s.family.find((p) => p.id === s.partner && p.alive);
    const childCost = price(
      s,
      s.family.filter((p) => p.role === 'child' && p.alive && p.age < 18).length * 3000,
    );
    spend(
      s,
      Math.round(
        (base + s.rent + childCost + partnerHouseholdV11(s)) *
          (s.lifeStyle === 'sparsam' ? 0.76 : s.lifeStyle === 'luxus' ? 1.5 : 1),
      ),
      'Lebenshaltung und Wohnen',
    );
    if (partner && s.married && !s.jointAccount) {
      const shared = Math.min(price(s, 18000), Math.round(partner.income * 0.25));
      earn(s, shared, 'Haushaltsbeitrag');
    }
  }
  s.assets.forEach((a) => {
    spend(s, a.maintenance, 'Unterhalt ' + a.name);
    a.value = Math.max(
      Math.round(a.purchase * 0.12),
      Math.round(
        a.value *
          (a.kind === 'house'
            ? 1 +
              clamp(
                rand(-3, 5) + Math.round(cycleV11(s).growth * 100) + Math.round(s.economy.inflation * 0.5),
                -10,
                12,
              ) /
                100
            : 0.9),
      ),
    );
  });
  if (s.bank > 0) {
    let a = Math.round(s.bank * savingsRateV11(s));
    s.bank += a;
    s.yearFinance.push({ label: 'Sparzinsen', value: a });
  }
  if (s.invest > 0) {
    const a = Math.round((s.invest * rand(-14, 18)) / 100);
    s.invest += a;
    s.yearFinance.push({ label: 'Kapitalanlage (Wertänderung)', value: a });
  }
  if (s.loan > 0) {
    let a = Math.min(s.loan, Math.round(s.loan * 0.08) + price(s, 900));
    let interest = Math.round(s.loan * loanRateV11(s));
    s.loan -= a;
    spend(s, a + interest, 'Kreditrate inkl. Zinsen');
  }
  settleShortfallV11(s);
  if (s.politics.party) {
    s.politics.years++;
    if (s.politics.rank >= 1) {
      s.politics.term--;
      if (s.politics.term <= 0) {
        addLog(s, 'Deine Amtszeit ist abgelaufen. Stelle dich im Politikbereich zur Wiederwahl.', 'Politik');
        s.politics.formerRank = s.politics.rank;
        s.politics.rank = 0;
        s.politics.term = 0;
      } else {
        s.politics.support = clamp(s.politics.support + rand(-3, 3));
      }
    }
  }
  s.health = clamp(s.health + rand(s.age > 65 ? -5 : -2, s.age > 65 ? 1 : 2));
  s.happy = clamp(s.happy + rand(-3, 3) - (s.cash === 0 ? 2 : 0));
  s.rep = clamp(s.rep + rand(-1, 1));
  if (s.age > 50 && Math.random() < mortality(s.age, s.health)) {
    s.alive = false;
    addLog(
      s,
      'Dein Leben endet mit ' + s.age + ' Jahren. Dein Vermögen beträgt ' + money(s, netWorth(s)) + '.',
      'Lebensende',
      'bad',
    );
  }
  s.history.push({ age: s.age, wealth: netWorth(s), cash: s.cash });
  if (s.alive) {
    addLog(s, 'Du bist jetzt ' + s.age + ' Jahre alt.', 'Geburtstag');
    if (events && Math.random() < 0.52) s.event = makeEvent(s);
  }
}
function makeEvent(s) {
  const common = [
    {
      title: 'Ein freier Tag',
      text: 'Heute hast du Zeit für dich. Wie verbringst du sie?',
      opts: [
        {
          label: 'Zeit mit der Familie verbringen',
          happy: 5,
          rel: 5,
          desc: 'Du hast einen schönen Tag mit deiner Familie verbracht.',
        },
        { label: 'Lesen und Neues lernen', edu: 5, desc: 'Du hast etwas Neues gelernt.' },
        {
          label: 'In den Park gehen und dich bewegen',
          health: 4,
          happy: 3,
          desc: 'Du hast einen aktiven Tag im Freien verbracht.',
        },
      ],
    },
    {
      title: 'Eine neue Bekanntschaft',
      text: 'Jemand aus deiner Umgebung möchte sich mit dir anfreunden.',
      opts: [
        {
          label: 'Ein Treffen vereinbaren',
          friend: true,
          happy: 5,
          desc: 'Du hast einen neuen Freund gewonnen.',
        },
        { label: 'Freundlich ablehnen', desc: 'Ihr bleibt lockere Bekannte.' },
      ],
    },
  ];
  const kids = [
    {
      title: 'Das Schulfest',
      text: 'Deine Klasse plant einen Beitrag für das Schulfest.',
      opts: [
        {
          label: 'Mit dem Schulchor auftreten',
          skill: 'singing',
          gain: 9,
          happy: 4,
          desc: 'Du singst beim Schulfest.',
        },
        {
          label: 'Ein Theaterstück spielen',
          skill: 'acting',
          gain: 9,
          happy: 4,
          desc: 'Du stehst beim Schulfest auf der Bühne.',
        },
        {
          label: 'Bei der Organisation helfen',
          skill: 'social',
          gain: 8,
          rep: 3,
          desc: 'Du hilfst bei der Organisation.',
        },
      ],
    },
    {
      title: 'Eine schwierige Aufgabe',
      text: 'Du kannst dich besonders auf ein Schulprojekt vorbereiten.',
      opts: [
        { label: 'Mit viel Mühe vorbereiten', edu: 7, desc: 'Dein Schulprojekt wird sehr gut.' },
        { label: 'Mit Freunden zusammenarbeiten', edu: 4, happy: 4, desc: 'Ihr löst die Aufgabe gemeinsam.' },
        { label: 'Einfach improvisieren', edu: -2, desc: 'Du improvisierst und lernst aus der Erfahrung.' },
      ],
    },
  ];
  const adults = [
    {
      title: 'Eine Chance auf Weiterbildung',
      text: 'Ein Kurs könnte dir im Leben weiterhelfen.',
      opts: [
        {
          label: 'Kostenlosen Onlinekurs absolvieren',
          edu: 5,
          rep: 2,
          desc: 'Du hast eine Weiterbildung abgeschlossen.',
        },
        {
          label: 'Eine kreative Fähigkeit vertiefen',
          skill: pick(['singing', 'acting', 'social']),
          gain: 7,
          happy: 3,
          desc: 'Du hast dein Talent vertieft.',
        },
        { label: 'Dieses Jahr lieber erholen', happy: 7, health: 2, desc: 'Du hast dir Erholung gegönnt.' },
      ],
    },
    {
      title: 'Kleine Finanzentscheidung',
      text: 'Du hast die Möglichkeit, einen Bonus zu verdienen.',
      opts: [
        {
          label: 'Ein zusätzliches Projekt übernehmen',
          cash: price(s, 1200),
          rep: 2,
          happy: -3,
          desc: 'Du hast ein Zusatzprojekt abgeschlossen.',
        },
        { label: 'Die freie Zeit behalten', happy: 6, desc: 'Du hast deine Freizeit genossen.' },
      ],
    },
    {
      title: 'Ehrenamt im Viertel',
      text: 'Ein lokaler Verein sucht Unterstützung für eine Veranstaltung.',
      opts: [
        {
          label: 'Mitorganisieren',
          rep: 7,
          happy: 3,
          skill: 'social',
          gain: 4,
          desc: 'Du hast dich ehrenamtlich engagiert.',
        },
        { label: 'Nur als Gast teilnehmen', happy: 5, desc: 'Du genießt die Veranstaltung.' },
        { label: 'Absagen', desc: 'Du hast dich anderen Dingen gewidmet.' },
      ],
    },
  ];
  return pick(s.age >= 18 ? [...common, ...adults] : s.age >= 6 ? [...common, ...kids] : common);
}
function applyEvent(s, i) {
  const e = s.event,
    o = e?.opts[i];
  if (!o) return;
  ['happy', 'health', 'edu', 'rep'].forEach((k) => {
    if (o[k]) s[k] = clamp(s[k] + o[k]);
  });
  if (o.skill) s.skills[o.skill] = clamp(s.skills[o.skill] + o.gain);
  if (o.cash) earn(s, o.cash, 'Zusatzverdienst');
  if (o.rel)
    s.family
      .filter((p) => p.alive && ['mother', 'father', 'sibling', 'partner', 'child'].includes(p.role))
      .forEach((p) => (p.relation = clamp(p.relation + o.rel)));
  if (o.friend) {
    let g = pick(['m', 'w']);
    s.family.push(person(s, 'friend', g, Math.max(0, s.age + rand(-2, 2)), null, 0, { relation: 60 }));
  }
  addLog(s, o.desc, 'Entscheidung', 'good');
  s.event = null;
}
function electionScore(s, answers, rank) {
  let sum = 0;
  answers.forEach((v, i) => {
    const o = POL_QUESTIONS[i].opts[v];
    sum += o[1];
    if (o.slice(2).includes(s.politics.party)) sum += 4;
  });
  return clamp(
    Math.round(
      12 +
        sum * 0.62 +
        s.rep * 0.21 +
        s.politics.support * 0.14 +
        s.politics.years * 1.5 +
        Math.min(s.edu, 100) * 0.06 -
        rank * 3,
    ),
    0,
    99,
  );
}
function campaignEligible(s, target) {
  if (s.age < 18 || !s.politics.party) return 'Mitgliedschaft und Mindestalter 18 erforderlich';
  if (s.politics.lastElectionAge === s.age) return 'Nur eine Wahl pro Lebensjahr';
  if (target > s.politics.rank + 1 && target !== s.politics.formerRank)
    return 'Zuerst die vorherige Stufe erreichen';
  if (target >= 2 && s.politics.years < 2) return 'Mindestens zwei Jahre Parteimitgliedschaft';
  if (target >= 3 && s.rep < 30) return 'Mindestens 30 Ansehen erforderlich';
  if (target >= 4 && s.rep < 45) return 'Mindestens 45 Ansehen erforderlich';
  if (target >= 5 && s.rep < 60) return 'Mindestens 60 Ansehen erforderlich';
  return '';
}
function applyElection(s, answers, rank) {
  let score = electionScore(s, answers, rank),
    won = score >= 51;
  s.politics.lastElectionAge = s.age;
  s.politics.campaigns++;
  s.politics.support = score;
  if (won) {
    s.politics.paid = true;
    s.politics.rank = rank;
    s.politics.term = 4;
    s.politics.formerRank = null;
    s.rep = clamp(s.rep + 8);
    if (rank >= 2) {
      s.job = null;
      s.parttime = null;
      s.retired = false;
      s.study = null;
    }
    addLog(
      s,
      'Du gewinnst die Wahl zum ' + politicalRank(s, rank) + ' mit ' + score + ' % Zustimmung!',
      'Politik',
      'good',
    );
  } else {
    addLog(
      s,
      'Du verlierst die Wahl zum ' + politicalRank(s, rank) + ' mit ' + score + ' % Zustimmung.',
      'Politik',
      'bad',
    );
    s.rep = clamp(s.rep + 1);
  }
  s.politics.record.unshift({ age: s.age, rank, score, won });
  return { score, won };
}
