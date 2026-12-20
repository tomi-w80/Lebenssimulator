/* V14 – private education, family-funded fees and additional court activities.
   All fees and royal institutions are fictional game mechanics. */
const ROYAL_STAFF_V14 = [
  { name: 'Keine zusätzlichen Bediensteten', cost: 0, n: 0 },
  { name: 'Kleiner Hofdienst', cost: 90000, n: 2 },
  { name: 'Schlossteam', cost: 250000, n: 6 },
  { name: 'Großer Hofstaat', cost: 600000, n: 14 },
];
const ROYAL_LESSONS_V14 = [
  { key: 'language', icon: '🌍', name: 'Sprachen', desc: 'Gespräche mit internationalen Gästen' },
  { key: 'etiquette', icon: '🤝', name: 'Etikette', desc: 'Höfische Umgangsformen' },
  { key: 'civics', icon: '📜', name: 'Staatskunde', desc: 'Geschichte und öffentliche Aufgaben' },
];
function initRoyalV14(l) {
  if (!l.royal) return;
  l.royal.academy ??= { language: 0, etiquette: 0, civics: 0 };
  l.royal.staff14 = clamp(Math.round(Number(l.royal.staff14) || 0), 0, 3);
}
function schoolRoyalEligibleV14(l) {
  return (
    !!l.royal &&
    l.age >= 6 &&
    l.age < 18 &&
    !l.school.finished &&
    (!!l.school.private14 ||
      l.cash + l.bank >= price(l, 150000) ||
      l.family.some(
        (p) => p.alive && ['mother', 'father'].includes(p.role) && p.wealth >= price(l, 150000),
      ) ||
      l.royal.rank === 0)
  );
}
function syncRoyalSchoolV14(l) {
  if (!schoolRoyalEligibleV14(l)) return false;
  const sch = l.school,
    stage = l.age < 10 ? 'primary' : 'secondary';
  sch.private14 ??= { stage: null, fees: [], lastFeeAge: -1 };
  const p = sch.private14;
  p.fees ??= [];
  p.lastFeeAge ??= -1;
  const name =
    (l.royal.rank <= 1 ? 'Königliche' : 'Adlige') +
    (stage === 'primary' ? ' Privatgrundschule ' : ' Privatschule (Gymnasium) ') +
    l.city;
  if (p.stage !== stage) {
    p.stage = stage;
    sch.name = name;
    delete sch.customName;
    (l.schoolHistory ??= []).push({ age: l.age, name, type: 'Privat' });
    addLog(l, 'Du besuchst die ' + name + '. Deine Familie übernimmt das Schulgeld.', 'Schule', 'good');
  }
  sch.schoolType = 'Privat';
  sch.name ||= name;
  if (sch.classmates)
    sch.classmates.slice(0, 4).forEach((p, i) => {
      p.royalRank ??= [1, 2, 2, 3][i];
      p.royalSchoolV14 = true;
    });
  return true;
}
function royalSchoolFeeV14(l) {
  return price(l, l.age < 10 ? 12000 : 22000);
}
function chargeRoyalSchoolV14(l) {
  if (!syncRoyalSchoolV14(l)) return;
  const rec = l.school.private14;
  if (rec.lastFeeAge === l.age) return;
  const fee = royalSchoolFeeV14(l),
    parents = l.family.filter((p) => p.alive && ['mother', 'father'].includes(p.role));
  let remaining = fee;
  const payers = [];
  const pay = (p, wanted) => {
    const amount = Math.min(remaining, Math.max(0, Math.floor(p.wealth || 0)), wanted);
    if (!amount) return;
    p.wealth -= amount;
    remaining -= amount;
    let item = payers.find((x) => x.name === p.name);
    if (item) item.amount += amount;
    else payers.push({ name: p.name, amount });
  };
  parents.forEach((p) => pay(p, Math.ceil(fee / parents.length)));
  parents.forEach((p) => pay(p, remaining));
  rec.lastFeeAge = l.age;
  rec.fees.push({
    age: l.age,
    year: birthYear(l),
    fee,
    parentPaid: fee - remaining,
    foundationPaid: remaining,
    payers,
  });
  if (rec.fees.length > 12) rec.fees = rec.fees.slice(-12);
  addLog(
    l,
    remaining === 0
      ? 'Deine Eltern übernehmen ' + money(l, fee) + ' Schulgeld für dieses Jahr.'
      : remaining === fee
        ? 'Die Stiftung deines Adelshauses übernimmt ' + money(l, fee) + ' Schulgeld.'
        : 'Deine Eltern und die Stiftung deines Adelshauses übernehmen zusammen ' +
          money(l, fee) +
          ' Schulgeld.',
    'Schule',
    'good',
  );
}
const newLifeV14Base = newLife;
newLife = function (cfg) {
  const l = newLifeV14Base(cfg);
  if (l.royal) {
    initRoyalV14(l);
    chargeRoyalSchoolV14(l);
  }
  return l;
};
const ensureV14Base = ensureLife;
ensureLife = function (l) {
  ensureV14Base(l);
  if (l?.royal) {
    initRoyalV14(l);
    syncRoyalSchoolV14(l);
  }
};
const continueV14Base = continueChild;
continueChild = function (pid) {
  const old = s;
  continueV14Base(pid);
  if (s !== old && s.royal) {
    ensureLife(s);
    chargeRoyalSchoolV14(s);
    finish();
  }
};
const yearV14Base = yearAdvance;
yearAdvance = function (l, opts) {
  const age = l.age;
  yearV14Base(l, opts);
  if (!l.royal || !l.alive || l.age === age) return;
  initRoyalV14(l);
  chargeRoyalSchoolV14(l);
  const r = l.royal,
    team = ROYAL_STAFF_V14[r.staff14];
  if (l.age >= 18 && team.cost) {
    const fee = price(l, team.cost);
    if (l.cash >= fee) {
      spend(l, fee, 'Zusätzliche Schlossbedienstete');
      l.happy = clamp(l.happy + r.staff14 * 2);
      r.respect = clamp(r.respect + (r.staff14 > 1 ? 2 : 1));
      addLog(l, team.name + ' betreut deine Residenz für ' + money(l, fee) + ' im Jahr.', 'Königshaus');
    } else {
      r.staff14 = 0;
      addLog(
        l,
        'Zusätzliche Bedienstete wurden nicht weiterbeschäftigt, da das verfügbare Geld nicht reicht.',
        'Königshaus',
        'bad',
      );
    }
  }
  const h = l.history.at(-1);
  if (h?.age === l.age) {
    h.cash = l.cash;
    h.wealth = netWorth(l);
  }
};
const financeV14Base = financeSnapshot;
financeSnapshot = function (l) {
  const f = financeV14Base(l);
  if (l.royal && l.age >= 18)
    f.monthly += Math.round(price(l, ROYAL_STAFF_V14[l.royal.staff14 || 0]?.cost || 0) / 12);
  return f;
};
function royalSchoolCardV14() {
  return (
    '<section class="royal-school-card"><div class="royal-school-icon">🎓</div><div><h2>Privatschule</h2><p>Schulgeld: ' +
    esc(fmt(royalSchoolFeeV14(s))) +
    ' pro Jahr · Dein Anteil: ' +
    esc(fmt(0)) +
    '</p><p>Deine Eltern zahlen. Bei Bedarf hilft die Familienstiftung.</p><button class="secondary" onclick="royalSchoolFeesModalV14()">Finanzierung ansehen</button></div></section>'
  );
}
function royalSchoolFeesModalV14() {
  const p = s.school.private14;
  if (!p) return;
  const entries = (p.fees || []).slice().reverse();
  modal(
    'Schulgeld & Finanzierung',
    '<p>Die Gebühren werden aus dem eigenständigen Vermögen deiner Eltern bezahlt. Wenn das nicht reicht, übernimmt die Stiftung deines Adelshauses die Differenz. Dein persönliches Konto bleibt unberührt.</p>' +
      simpleMetrics([
        ['Jahresgebühr', hasSchool() ? fmt(royalSchoolFeeV14(s)) : 'Abgeschlossen'],
        ['Dein Anteil', fmt(0)],
      ]) +
      (entries.length
        ? simpleGroup(
            'Zahlungsverlauf',
            entries.map(
              (e) =>
                '<div class="royal-fee-record"><b>' +
                e.year +
                ' · Alter ' +
                e.age +
                '</b><small>' +
                esc(fmt(e.fee)) +
                ' Schulgeld</small>' +
                e.payers
                  .map((p) => '<span>' + esc(p.name) + ' · ' + esc(fmt(p.amount)) + '</span>')
                  .join('') +
                (e.foundationPaid
                  ? '<span>Familienstiftung · ' + esc(fmt(e.foundationPaid)) + '</span>'
                  : '') +
                '</div>',
            ),
          )
        : '<p class="muted">Die erste Zahlung wird beim nächsten Schuljahr erfasst.</p>') +
      btn('Schließen', 'closeModal()', 'primary'),
  );
}
const simpleSchoolV14Base = simpleSchool;
simpleSchool = function () {
  const html = simpleSchoolV14Base();
  return s.school.private14 && hasSchool()
    ? html.replace('</header>', '</header>' + royalSchoolCardV14())
    : html;
};
const schoolViewV14Base = schoolView;
schoolView = function () {
  const html = schoolViewV14Base();
  return s.school.private14 && hasSchool() && (!tab || tab === 'summary' || tab === 'full')
    ? html + royalSchoolCardV14()
    : html;
};
function royalAcademyModalV14() {
  if (!s.royal || s.age < 6) return;
  initRoyalV14(s);
  modal(
    'Höfischer Unterricht',
    '<p>Deine Familie finanziert den Unterricht. Pro Jahr kannst du jedes Fach einmal belegen.</p>' +
      simpleGroup(
        'Deine Fächer',
        ROYAL_LESSONS_V14.map((a, i) =>
          simpleItem(
            a.icon,
            a.name,
            a.desc + ' · ' + s.royal.academy[a.key] + ' %',
            'royalLessonV14(' + i + ')',
            !!s.used['academy14' + a.key] || s.royal.academy[a.key] >= 100,
          ),
        ),
      ) +
      btn('Schließen', 'closeModal()', 'primary'),
  );
}
function royalLessonV14(i) {
  const a = ROYAL_LESSONS_V14[i];
  if (
    !s?.alive ||
    !s.royal ||
    s.age < 6 ||
    !a ||
    s.used['academy14' + a.key] ||
    s.royal.academy[a.key] >= 100
  )
    return;
  s.used['academy14' + a.key] = 1;
  const score = rand(5, 9);
  s.royal.academy[a.key] = clamp(s.royal.academy[a.key] + score);
  if (a.key === 'etiquette') s.skills.social = clamp(s.skills.social + 3);
  else if (hasSchool())
    setSubject(
      a.key === 'language' && s.age >= 10 ? 'en' : a.key === 'civics' && s.age >= 10 ? 'hist' : 'de',
      3,
    );
  else s.edu = clamp(s.edu + 2);
  addLog(s, 'Du hast höfischen Unterricht in ' + a.name + ' erhalten.', 'Königshaus', 'good');
  forceClose();
  finish('Unterricht abgeschlossen!');
}
function royalStaffModalV14() {
  if (!s.royal || s.age < 18) return;
  modal(
    'Schlossbedienstete',
    '<p>Zusätzliche Bedienstete kümmern sich um deine Residenz. Der Betrag wird ab dem nächsten Lebensjahr zusätzlich zu den bisherigen Hofkosten aus deinem Privatvermögen gezahlt.</p>' +
      simpleGroup(
        'Hofdienst',
        ROYAL_STAFF_V14.map((a, i) =>
          simpleItem(
            '🧑‍🍳',
            a.name,
            a.n + ' Personen · ' + fmt(price(s, a.cost)) + ' / Jahr',
            'royalSetStaffV14(' + i + ')',
            s.cash < price(s, a.cost),
            s.royal.staff14 === i ? 'Aktiv' : '',
          ),
        ),
      ) +
      btn('Schließen', 'closeModal()', 'primary'),
  );
}
function royalSetStaffV14(i) {
  const a = ROYAL_STAFF_V14[i];
  if (!s?.alive || !s.royal || s.age < 18 || !a || s.cash < price(s, a.cost)) return;
  s.royal.staff14 = i;
  addLog(s, 'Du hast deinen zusätzlichen Hofdienst festgelegt: ' + a.name + '.', 'Königshaus');
  forceClose();
  finish('Hofdienst gespeichert');
}
const CORONATIONS_V14 = [
  ['Schlichte Krönung', 120000, 5],
  ['Festliche Krönung', 850000, 9],
  ['Große Staatszeremonie', 3000000, 13],
];
function royalCoronationModalV14() {
  if (!s.royal || s.royal.rank !== 0 || s.age < 18) return;
  const c = s.royal.coronation14;
  if (c) {
    modal(
      'Deine Krönungsfeier',
      simpleMetrics([
        ['Jahr', c.year],
        ['Zeremonie', c.style],
        ['Ausgaben', fmt(c.cost)],
      ]),
    );
    return;
  }
  modal(
    'Krönungsfeier',
    '<p>Feiere deine Thronbesteigung mit Gästen und Bürgern. Die Zeremonie ist freiwillig und kann nur einmal stattfinden. Die Kosten trägst du aus dem Privatvermögen.</p>' +
      simpleGroup(
        'Art der Feier',
        CORONATIONS_V14.map((a, i) =>
          simpleItem(
            '👑',
            a[0],
            fmt(price(s, a[1])) + ' · Ansehen +' + a[2],
            'royalCoronateV14(' + i + ')',
            s.cash < price(s, a[1]),
          ),
        ),
      ),
  );
}
function royalCoronateV14(i) {
  const a = CORONATIONS_V14[i];
  if (!a || !s?.alive || s.royal?.rank !== 0 || s.age < 18 || s.royal.coronation14) return;
  const cost = price(s, a[1]);
  if (s.cash < cost) return;
  spend(s, cost, 'Krönungsfeier');
  s.royal.coronation14 = { year: birthYear(s), style: a[0], cost };
  s.royal.respect = clamp(s.royal.respect + a[2]);
  s.happy = clamp(s.happy + 5);
  addLog(s, 'Deine Krönung wurde mit einer ' + a[0] + ' gefeiert.', 'Königshaus', 'good');
  forceClose();
  finish('Die Krönung wurde gefeiert!');
}
const royalPageV14Base = royalPageV12;
royalPageV12 = function () {
  initRoyalV14(s);
  const r = s.royal,
    extra = simpleGroup('Leben am Hof', [
      r.rank === 0
        ? simpleItem(
            '👑',
            'Krönungsfeier',
            r.coronation14 ? 'Gefeiert im Jahr ' + r.coronation14.year : 'Wähle deine Zeremonie',
            'royalCoronationModalV14()',
            s.age < 18,
          )
        : '',
      simpleItem(
        '🧑‍🍳',
        'Schlossbedienstete',
        ROYAL_STAFF_V14[r.staff14].name,
        'royalStaffModalV14()',
        s.age < 18,
      ),
      simpleItem(
        '📚',
        'Höfischer Unterricht',
        'Sprachen, Etikette und Staatskunde',
        'royalAcademyModalV14()',
        s.age < 6,
      ),
      s.school.private14 && hasSchool()
        ? simpleItem('🎓', 'Privatschule', 'Eltern übernehmen die Gebühren', 'royalSchoolFeesModalV14()')
        : '',
    ]);
  return royalPageV14Base().replace(
    '<section class="simple-group"><h2>Öffentliche Pflichten</h2>',
    extra + '<section class="simple-group"><h2>Öffentliche Pflichten</h2>',
  );
};
