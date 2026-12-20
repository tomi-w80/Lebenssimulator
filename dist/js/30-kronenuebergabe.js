/* V22: fictional wedding-triggered crown handovers; ducal weddings do not
   accelerate succession. Both royal houses retire their previous rulers alive. */
const isHomeParent22 = (p) => ['mother', 'father'].includes(p.role) && p.alive && p.royalRank === 0;
function retiredTitle22(p, k, consort = false) {
  return 'Ehem. ' + (consort ? consortTitle20(p.gender, k) : localTitle16(0, p.gender, k));
}
function retirePerson22(p, k, consort = false) {
  p.retiredCrown22 = { realm: k, title: retiredTitle22(p, k, consort) };
  p.formerRuler21 = k;
  p.royalRank = 1;
  p.royalConsort = false;
  p.income = 0;
  p.job = p.retiredCrown22.title;
}
function retireForeignCourt22(l, k, previous, spouse) {
  if (!previous || !previous.alive || previous.id === spouse.id) return;
  let p = getPerson20(l, previous.id);
  if (!p) {
    p = person(l, 'friend', previous.gender, Math.max(previous.age, spouse.age + 18), previous.name, 0, {
      id: previous.id,
      side: 'Ehemaliges Staatsoberhaupt',
      parentOfRoyal22: spouse.id,
      region16: k,
      royalRank: 1,
      income: 0,
    });
    l.family.push(p);
  }
  retirePerson22(p, k, false);
  return p;
}
function describeHandover22(l, home, foreign, oldParents, oldRuler, spouse) {
  const info = {
    year: birthYear(l),
    home,
    foreign,
    homeParents: oldParents.map((p) => ({ id: p.id, name: p.name })),
    foreignParent: oldRuler ? { id: oldRuler.id, name: oldRuler.name } : null,
  };
  l.royal.handover22 = info;
  const msg =
    'Bei der Hochzeit übergeben die bisherigen Herrscher' +
    (oldParents.length
      ? ' von ' + landName16(home) + ' und ' + landName16(foreign)
      : ' von ' + landName16(foreign)) +
    ' freiwillig ihre Kronen. Die Personalunion wird sofort gekrönt; die bisherigen Herrscher bleiben am Leben.';
  addLog(l, msg, 'Königshaus', 'good');
  newsAdd19(l, 'Hofzeitung', 'Hochzeit und Krönung am selben Tag', msg);
  return info;
}
const oldUnion22 = unionRecord21;
unionRecord21 = function (l, p, k) {
  const r = l.royal,
    home = region16(l),
    rank = partnerRank21(p),
    oldRank = r.rank,
    parents = l.family.filter(isHomeParent22).map((x) => ({ p: x, consort: !!x.royalConsort })),
    previous = courts21(l)?.[k] ? { ...courts21(l)[k] } : null;
  const result = oldUnion22(l, p, k);
  if (!result || marriage21(l)?.kind !== 'union' || rank !== 1) return result;
  if (oldRank === 1) for (const { p: x, consort } of parents) retirePerson22(x, home, consort);
  retireForeignCourt22(l, k, previous, p);
  describeHandover22(l, home, k, oldRank === 1 ? parents.map((x) => x.p) : [], previous, p);
  syncCrown22(l);
  return true;
};
/* The estate title stays ducal until actual accession; marrying does not
   change the reigning parent, rank, public budget or regional rulers. */
function duchessTitle22(p) {
  return nobleTitle(2, p.gender) + ' von ' + (p.ducalPlace22 || landName16(partnerRealm21(p)));
}
function syncCrown22(l) {
  if (!l?.royal || l.country !== 'DE') return;
  const r = l.royal,
    p = currentPartner(l),
    k = region16(l);
  for (const x of l.family)
    if (x.alive && x.retiredCrown22) {
      x.royalRank = 1;
      x.royalConsort = false;
      x.income = 0;
      x.job = x.retiredCrown22.title;
    }
  if (p?.alive && l.married && partnerRank21(p) === 2 && land16(partnerRealm21(p)) && !marriage21(l)) {
    p.income = 0;
    if (r.rank === 0) {
      p.royalRank = 0;
      p.royalConsort = true;
      p.region16 = k;
      p.job = consortTitle20(p.gender, k);
    } else {
      p.royalRank = 2;
      p.royalConsort = false;
      p.region16 = partnerRealm21(p);
      p.job = duchessTitle22(p);
    }
  }
  const court = courts21(l);
  for (const child of l.family.filter(
    (x) => x.alive && ['child', 'sibling'].includes(x.role) && x.weddingCrowns22,
  )) {
    const m = child.weddingCrowns22,
      spouse = marriagePartner20(l, child);
    child.crowns21 = m.regions;
    child.royalRank = 0;
    child.job = crownTitle21(0, child.gender, m.regions);
    if (spouse?.alive) {
      spouse.crowns21 = m.regions;
      spouse.royalRank = 0;
      spouse.royalConsort = false;
      spouse.job = crownTitle21(0, spouse.gender, m.regions);
    }
    if (court && r.rank !== 0) {
      for (const realm of m.regions)
        court[realm] = realm === m.foreign && spouse?.alive ? rulingRecord20(spouse) : rulingRecord20(child);
    }
    for (const g of childrenOf20(l, child.id)) {
      g.descendantCrowns22 = m.regions;
      g.royalRank = 1;
      g.region16 = m.home;
      g.job = g.age < 18 ? (g.age < 6 ? 'Kind' : 'Schüler/in') : crownTitle21(1, g.gender, m.regions);
    }
  }
}
const ensureBase22 = ensureLife;
ensureLife = function (l) {
  ensureBase22(l);
  syncCrown22(l);
};
const regionalBase22 = regionalSync16;
regionalSync16 = function (l) {
  regionalBase22(l);
  syncCrown22(l);
};
const syncBase22 = syncForeignCourts20;
syncForeignCourts20 = function (l) {
  syncBase22(l);
  syncCrown22(l);
};
const yearBase22 = yearAdvance;
yearAdvance = function (l, opts) {
  yearBase22(l, opts);
  syncCrown22(l);
};
const roleBase22 = role;
role = function (p) {
  if (p.retiredCrown22)
    return (
      (p.parentOfRoyal22 ? 'Ehemalige Herrscherfamilie' : kinLabel20(p)) + ' · ' + p.retiredCrown22.title
    );
  if (s?.royal && p.id === s.partner && partnerRank21(p) === 2 && land16(partnerRealm21(p)) && !marriage21(s))
    return (
      kinLabel21(p) +
      ' · ' +
      (s.married && s.royal.rank === 0 ? consortTitle20(p.gender, region16(s)) : duchessTitle22(p))
    );
  if (p.descendantCrowns22?.length > 1)
    return kinLabel20(p) + ' · ' + crownTitle21(1, p.gender, p.descendantCrowns22);
  return roleBase22(p);
};
const titleBase22 = royalTitle;
royalTitle = function (l) {
  const r = l?.royal;
  return r?.formerCrown22 && r.rank !== 0 ? 'Ehem. ' + r.formerCrown22 : titleBase22(l);
};
/* Home duchies are selectable as well as foreign royal houses. */
const dateMenuBase22 = royalDateMenu21;
royalDateMenu21 = function () {
  dateMenuBase22();
  if (!royalMarriagePlayer21(s) || s.partner || s.used.date) return;
  const el = document.querySelector('.modal');
  if (el)
    el.insertAdjacentHTML(
      'beforeend',
      simpleGroup(
        'Adel im eigenen Königreich',
        simpleItem(
          '🦁',
          'Herzoginnen & Herzöge',
          'Herzogtümer deiner Region · normale Thronfolge',
          'duchyMenu22()',
        ),
      ),
    );
};
function duchyMenu22() {
  if (!royalMarriagePlayer21(s) || s.partner || s.used.date) return;
  const chosen = $('#royalGender21')?.value;
  if (['w', 'm', 'any'].includes(chosen)) dateGender21 = chosen;
  const k = region16(s),
    cities = land16(k).slice(2);
  modal(
    'Adel in ' + landName16(k),
    simpleGroup(
      'Herzogtümer',
      cities.map((city) =>
        simpleItem(
          '🦁',
          'Herzogtum ' + city,
          'Heirat ohne sofortigen Kronwechsel',
          'duchyCandidates22(' + JSON.stringify(city) + ')',
        ),
      ),
    ) + btn('Zurück', 'royalDateMenu21()'),
  );
}
function duchyCandidates22(city) {
  if (!royalMarriagePlayer21(s) || s.partner || s.used.date) return;
  const k = region16(s);
  if (!land16(k).slice(2).includes(city)) return;
  dates = Array.from({ length: 3 }, () => {
    const g = dateGender21 === 'any' ? pick(['m', 'w']) : dateGender21;
    return person(
      s,
      'partner',
      g,
      Math.max(18, s.age + rand(-4, 4)),
      null,
      salary(s, rand(4000000, 15000000)),
      {
        royalRank: 2,
        originRank21: 2,
        originHouse19: k,
        region16: k,
        ducalPlace22: city,
        relation: 72,
        income: 0,
        job: nobleTitle(2, g) + ' von ' + city,
        hobby: 'Adelshaus ' + city,
      },
    );
  });
  modal(
    'Herzogtum ' + city,
    simpleGroup(
      'Bekanntschaften',
      dates.map((p, i) =>
        simpleItem(
          portraitFor(p),
          p.name,
          duchessTitle22(p) + ' · ' + p.age + ' Jahre',
          'datePerson(' + i + ')',
        ),
      ),
    ) + btn('Zurück', 'duchyMenu22()'),
  );
}
const confirmBase22 = confirmWedding;
confirmWedding = function (i) {
  confirmBase22(i);
  const p = currentPartner(),
    el = document.querySelector('.modal'),
    k = partnerRealm21(p),
    rank = partnerRank21(p),
    r = s.royal;
  if (!el || !r || !royalMarriagePlayer21(s) || !s.engaged || s.married || !land16(k)) return;
  let msg = '';
  if (r.rank === 1 && rank === 1 && k !== region16(s))
    msg =
      'Beide Königshäuser übergeben am Hochzeitstag freiwillig ihre Kronen. Die Eltern bleiben am Leben und ihr werdet sofort gemeinsam gekrönt.';
  else if (rank === 2 && r.rank === 1)
    msg =
      'Die Ehe allein ändert den Thron nicht. Du bleibst ' +
      royalTitle(s) +
      (r.succession
        ? '; erst beim Tod des regierenden Elternteils trittst du die bestehende Thronfolge an.'
        : '. Eine Krone wird dadurch nicht übertragen.');
  if (msg)
    el.insertAdjacentHTML(
      'beforeend',
      '<section class="world-news19"><h3>Thronfolge bei der Hochzeit</h3><p>' + esc(msg) + '</p></section>',
    );
};
const weddingBase22 = completeWedding;
completeWedding = function (i) {
  const p = currentPartner(),
    was = s.married,
    rank = partnerRank21(p);
  weddingBase22(i);
  if (!was && s.married && s.royal && p && rank === 2 && land16(partnerRealm21(p))) {
    syncCrown22(s);
    if (s.royal.rank === 1) {
      const msg =
        'Du heiratest ' +
        duchessTitle22(p) +
        '. Die regierenden Eltern behalten ihre Krone. Du bleibst ' +
        royalTitle(s) +
        (s.royal.succession ? ' bis zur normalen Thronfolge.' : '.');
      addLog(s, msg, 'Königshaus', 'good');
      newsAdd19(s, 'Hofzeitung', 'Adlige Hochzeit ohne Thronwechsel', msg);
    }
    finish();
  }
};
const marriageModalBase22 = royalMarriageModal21;
royalMarriageModal21 = function () {
  marriageModalBase22();
  const r = s.royal,
    p = currentPartner(),
    el = document.querySelector('.modal');
  if (!el || !r) return;
  if (r.handover22) {
    const t = r.handover22;
    el.insertAdjacentHTML(
      'beforeend',
      '<section class="world-news19"><h3>Krönung bei der Hochzeit · ' +
        t.year +
        '</h3><p>' +
        esc(realmNames21([t.home, t.foreign])) +
        ' – die vorherigen Herrscher übergaben ihre Kronen gleichzeitig.</p></section>',
    );
  } else if (r.rank === 1 && r.succession && p && partnerRank21(p) === 2 && !marriage21(s))
    el.insertAdjacentHTML(
      'beforeend',
      '<section class="world-news19"><h3>Normale Thronfolge</h3><p>Deine Ehe mit ' +
        esc(duchessTitle22(p)) +
        ' ändert deine Thronfolge nicht. Die Krone bleibt beim regierenden Elternteil bis zu seinem Tod.</p></section>',
    );
};
/* A currently reigning player can also arrange their designated adult heir's
   foreign royal marriage: the player's abdication and foreign abdication
   take place at the wedding, not after a random delay. */
function childUnionEligible22(l, p, k) {
  return !!(
    royalMarriagePlayer21(l) &&
    l.royal.rank === 0 &&
    p?.role === 'child' &&
    p.alive &&
    p.age >= 18 &&
    !p.marriage20 &&
    royalHeir(l)?.id === p.id &&
    land16(k) &&
    !realms21(l).includes(k) &&
    !blockedRealm20(l, k, p) &&
    partnerRealm21(currentPartner(l)) !== k
  );
}
const familyMarriageModalBase22 = familyMarriageModal20;
familyMarriageModal20 = function (pid) {
  familyMarriageModalBase22(pid);
  const p = getPerson20(s, pid),
    ks = KINGDOMS16.filter(([k]) => childUnionEligible22(s, p, k)),
    el = document.querySelector('.modal');
  if (el && ks.length)
    el.insertAdjacentHTML(
      'beforeend',
      simpleGroup(
        'Kronenübergabe bei der Hochzeit',
        ks.map(([k, n]) =>
          simpleItem(
            '👑',
            'Thronerbe/in von ' + n,
            'Dein Kind übernimmt beide Kronen; du dankst freiwillig ab.',
            'childUnionConfirm22(' + JSON.stringify(pid) + ',' + JSON.stringify(k) + ')',
          ),
        ),
      ),
    );
};
function childUnionConfirm22(pid, k) {
  const p = getPerson20(s, pid);
  if (!childUnionEligible22(s, p, k)) return;
  modal(
    'Hochzeit & doppelte Krönung',
    '<p>' +
      esc(p.name) +
      ' heiratet freiwillig eine thronfolgende Person von ' +
      esc(landName16(k)) +
      '. Beide Elternhäuser geben ihre Kronen noch bei der Hochzeit ab.</p><p>Du legst dein Amt als ' +
      esc(royalTitle(s)) +
      ' nieder und behältst dein Privatvermögen. Dein Kind und die Eheperson regieren ' +
      esc(realmNames21([...realms21(s), k])) +
      ' gemeinsam. Die Kaiserwürde bleibt ein Wahlamt.</p>' +
      btn(
        'Hochzeit und Thronübergabe feiern',
        'childUnionWedding22(' + JSON.stringify(pid) + ',' + JSON.stringify(k) + ')',
        'primary',
      ) +
      btn('Zurück', 'familyMarriageModal20(' + JSON.stringify(pid) + ')'),
  );
}
function childUnion22(l, pid, k) {
  const p = getPerson20(l, pid);
  if (!childUnionEligible22(l, p, k)) return false;
  const r = l.royal,
    home = region16(l),
    ks = [...realms21(l), k],
    title = royalTitle(l),
    prior = courts21(l)?.[k] ? { ...courts21(l)[k] } : null;
  if (!familyMarriage20(l, pid, null, 'normal')) return false;
  const spouse = marriagePartner20(l, p);
  if (!transferCrown19(l, false)) return false;
  r.formerCrown22 = title.split(' · ').at(-1);
  p.weddingCrowns22 = { home, foreign: k, regions: ks, year: birthYear(l), previousRuler: prior };
  p.crown19 = home;
  p.crowns21 = ks;
  spouse.crowns21 = ks;
  spouse.originHouse19 = k;
  spouse.originRank21 = 1;
  spouse.house20 = k;
  spouse.houseRank20 = 0;
  retireForeignCourt22(l, k, prior, spouse);
  const partner = currentPartner(l);
  if (partner?.royalRank === 0) retirePerson22(partner, home, !!partner.royalConsort);
  syncCrown22(l);
  const msg =
    p.name +
    ' und ' +
    spouse.name +
    ' werden bei ihrer Hochzeit gemeinsam zu ' +
    crownTitle21(0, p.gender, ks) +
    ' und ' +
    crownTitle21(0, spouse.gender, ks) +
    ' gekrönt. Beide bisherigen Königshäuser übergeben die Krone; du lebst als ehemaliges Staatsoberhaupt weiter.';
  addLog(l, msg, 'Königshaus', 'good');
  newsAdd19(l, 'Hofzeitung', 'Hochzeit und gemeinsame Krönung', msg);
  return true;
}
function childUnionWedding22(pid, k) {
  if (!childUnion22(s, pid, k)) {
    toast('Die gemeinsame Krönung ist gerade nicht möglich.');
    return;
  }
  forceClose();
  finish('Hochzeit und Kronenübergabe gefeiert!');
  familyHouseholdsModal20();
}
const continueBase22 = continueChild;
continueChild = function (pid) {
  const old = s,
    p = getPerson20(old, pid),
    m = p?.weddingCrowns22 ? JSON.parse(JSON.stringify(p.weddingCrowns22)) : null;
  continueBase22(pid);
  if (s === old || !s.royal || !m) return;
  s.royal.rank = 0;
  s.royal.region16 = m.home;
  s.royal.crowns21 = m.regions;
  s.royal.succession = false;
  s.royal.parentId = null;
  s.royal.address = royalDefaultAddress(0);
  if (s.royal.imperial) s.royal.imperial.state = m.home;
  const spouse = currentPartner(s);
  if (spouse) {
    s.royal.marriage21 = {
      kind: 'union',
      home: m.home,
      realm: m.foreign,
      partnerId: spouse.id,
      year: m.year,
      originalRank: 1,
      previousRuler: m.previousRuler,
    };
    delete spouse.crowns21;
  }
  royalEnsureBudget(s);
  syncRoyal21(s);
  syncCrown22(s);
  finish();
};
const endReignBase22 = endReign16;
endReign16 = function (l) {
  const w = l.royal?.imperial,
    e = w?.emperor;
  if (e && !e.player && w.rulers[e.state]?.name !== e.name) {
    const child = l.family.find(
      (x) => x.weddingCrowns22?.foreign === e.state && x.weddingCrowns22.previousRuler?.name === e.name,
    );
    if (child) w.rulers[e.state] = { ...child.weddingCrowns22.previousRuler };
  }
  endReignBase22(l);
  syncCrown22(l);
};
