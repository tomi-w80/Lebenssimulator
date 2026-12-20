/* V20: autonomous families and dynastic marriages.
   Marriages in the fictional kingdom simulation are consensual and never add election votes.
   New properties are optional; V19 local saves and all existing IDs stay compatible. */
const familyList20 = (l) => l?.family || [];
const childList20 = (l) => familyList20(l).filter((p) => p.role === 'child' && p.alive);
const getPerson20 = (l, pid) => familyList20(l).find((p) => p.id === pid) || null;
const marriagePartner20 = (l, p) => getPerson20(l, p?.marriage20?.spouseId || p?.spouseOf20);
const childrenOf20 = (l, pid) => familyList20(l).filter((p) => p.parent === pid || p.parent20 === pid);
const foreignMarriage20 = (p) => !!p?.marriage20?.realm;
const homeHeirs20 = (l) => childList20(l).filter((p) => !foreignMarriage20(p));
const consortTitle20 = (gender, k) =>
  (gender === 'w' ? 'Königsgemahlin' : gender === 'm' ? 'Königsgemahl' : 'Königliche Gemahlschaft') +
  ' von ' +
  landName16(k);
const princeTitle20 = (gender, k) => localTitle16(1, gender, k);
const heirTitle20 = (gender, k) =>
  (gender === 'w' ? 'Kronprinzessin' : gender === 'm' ? 'Kronprinz' : 'Thronfolgende Person') +
  ' von ' +
  landName16(k);
const foreignTitle20 = (p, m) =>
  m.phase === 'sovereign'
    ? localTitle16(0, p.gender, m.realm)
    : m.phase === 'consort'
      ? consortTitle20(p.gender, m.realm)
      : m.phase === 'widowed'
        ? (p.gender === 'w' ? 'Verwitwete ' : 'Verwitweter ') + consortTitle20(p.gender, m.realm)
        : m.phase === 'widowed-heir'
          ? princeTitle20(p.gender, m.realm)
          : heirTitle20(p.gender, m.realm);
function kinLabel20(p) {
  return p.role === 'child'
    ? p.gender === 'w'
      ? 'Tochter'
      : p.gender === 'm'
        ? 'Sohn'
        : 'Kind'
    : p.role === 'sibling'
      ? p.gender === 'w'
        ? 'Schwester'
        : p.gender === 'm'
          ? 'Bruder'
          : 'Geschwister'
      : p.role === 'grandchild'
        ? p.gender === 'w'
          ? 'Enkelin'
          : p.gender === 'm'
            ? 'Enkel'
            : 'Enkelkind'
        : p.role === 'inlaw'
          ? p.gender === 'w'
            ? 'Schwiegertochter'
            : p.gender === 'm'
              ? 'Schwiegersohn'
              : 'Schwiegerkind'
          : relationLabel[p.role] || p.role;
}
relationLabel.inlaw = 'Schwiegerkind';
function ensureFamily20(l) {
  if (!l) return;
  l.family20 ??= { marriageHistory: [] };
  l.family20.marriageHistory ??= [];
  l.family20.courts ??= {};
  for (const p of familyList20(l)) {
    // Previously born grandchildren remain in the family and count toward later births.
    if (p.role === 'child' || p.marriage20) {
      const count = childrenOf20(l, p.id).length;
      if (count) p.kids = Math.max(p.kids || 0, count);
    }
  }
  if (l.royal) {
    const r = l.royal;
    if (l.country === 'DE' && region16(l) && !r.imperial) {
      for (const [k] of KINGDOMS16)
        if (k !== region16(l)) l.family20.courts[k] ??= rulerNpc16(k, rand(24, 62));
    }
    if (r.heirId18 && !homeHeirs20(l).some((p) => p.id === r.heirId18)) delete r.heirId18;
    // Regional synchronization in older modules labels every child as a home prince.
    // Restore foreign titles last, solely from persistent marriage/house records.
    applyFamilyTitles20(l);
  }
}
function applyFamilyTitles20(l) {
  for (const p of familyList20(l)) {
    const m = p.marriage20,
      partner = marriagePartner20(l, p);
    if (m?.realm) {
      p.region16 = m.realm;
      p.royalRank = ['sovereign', 'consort', 'widowed'].includes(m.phase) ? 0 : 1;
      p.royalConsort = ['consort', 'widowed'].includes(m.phase);
      p.job = foreignTitle20(p, m);
      p.income = 0;
      if (partner && partner.role !== 'partner') {
        partner.region16 = m.realm;
        partner.royalRank = m.phase === 'pending' ? 1 : 0;
        partner.royalConsort = false;
        partner.job =
          m.phase === 'pending'
            ? heirTitle20(partner.gender, m.realm)
            : localTitle16(0, partner.gender, m.realm);
        partner.income = 0;
      }
    } else if (p.house20 && land16(p.house20)) {
      p.region16 = p.house20;
      p.royalRank = p.houseRank20 ?? 1;
      p.royalConsort = !!p.houseConsort20;
      if (p.age >= 18) {
        p.job = p.royalConsort
          ? consortTitle20(p.gender, p.house20)
          : localTitle16(p.royalRank, p.gender, p.house20);
        p.income = 0;
      }
    }
  }
  const partner = getPerson20(l, l.partner),
    r = l.royal,
    k = region16(l);
  if (partner?.alive && r && k && (r.consort20 || r.jointCrown20 || r.marriageClaim20)) {
    partner.region16 = k;
    partner.royalConsort = false;
    partner.royalRank = r.marriageClaim20 ? 1 : 0;
    partner.job = localTitle16(partner.royalRank, partner.gender, k);
    partner.income = 0;
  }
}
const ensureBase20 = ensureLife;
ensureLife = function (l) {
  ensureBase20(l);
  ensureFamily20(l);
};
const newLifeBase20 = newLife;
newLife = function (cfg) {
  const l = newLifeBase20(cfg);
  ensureFamily20(l);
  return l;
};
const oldRoyalHeir20 = royalHeir;
royalHeir = function (l) {
  if (!l?.royal) return oldRoyalHeir20(l);
  const eligible = heirChoices18(l);
  return eligible.find((p) => p.id === l.royal.heirId18) || eligible[0] || null;
};
heirChoices18 = function (l) {
  return homeHeirs20(l)
    .slice()
    .sort((a, b) => b.age - a.age || String(a.id).localeCompare(String(b.id)));
};
const roleBase20 = role;
role = function (p) {
  if (p.marriage20?.realm)
    return kinLabel20(p) + ' · ' + foreignTitle20(p, p.marriage20) + (p.alive ? '' : ' · Verstorben');
  if (p.role === 'inlaw') {
    const relative = getPerson20(s, p.spouseOf20),
      m = relative?.marriage20;
    const title = m?.realm
      ? m.phase === 'pending'
        ? heirTitle20(p.gender, m.realm)
        : localTitle16(0, p.gender, m.realm)
      : p.house20
        ? princeTitle20(p.gender, p.house20)
        : '';
    return (
      (relative?.role === 'sibling'
        ? p.gender === 'w'
          ? 'Schwägerin'
          : p.gender === 'm'
            ? 'Schwager'
            : 'Angeheiratetes Geschwister'
        : kinLabel20(p)) + (title ? ' · ' + title : '')
    );
  }
  if (p.house20 && p.role === 'grandchild')
    return kinLabel20(p) + ' · ' + localTitle16(p.houseRank20 ?? 1, p.gender, p.house20);
  return roleBase20(p);
};
const titleBase20 = royalTitle;
royalTitle = function (l) {
  if (l.royal?.consort20 && region16(l)) return consortTitle20(l.gender, region16(l));
  if (l.royal?.marriageClaim20?.phase === 'pending' && region16(l)) return heirTitle20(l.gender, region16(l));
  return titleBase20(l);
};
function ownRealm20(l) {
  return l.country === 'DE' && l.royal ? region16(l) : null;
}
function blockedRealm20(l, key, p) {
  return familyList20(l).some(
    (x) => x.id !== p?.id && x.marriage20?.realm === key && (x.alive || marriagePartner20(l, x)?.alive),
  );
}
function foreignEligible20(l, p, realm) {
  const k = ownRealm20(l);
  return !!(
    k &&
    land16(realm) &&
    realm !== k &&
    p?.role === 'child' &&
    p.alive &&
    p.age >= 18 &&
    !p.marriage20 &&
    royalHeir(l)?.id !== p.id &&
    homeHeirs20(l).length >= 2 &&
    !blockedRealm20(l, realm, p)
  );
}
const opposite20 = (g) => (g === 'm' ? 'w' : g === 'w' ? 'm' : pick(['m', 'w']));
function reigningMatch20(l, p, k) {
  const ruler = l.royal?.imperial?.rulers[k] || l.family20?.courts?.[k];
  if (
    !ruler ||
    !ruler.alive ||
    ruler.age < 18 ||
    Math.abs(ruler.age - p.age) > 25 ||
    (p.gender !== 'x' && ruler.gender === p.gender) ||
    getPerson20(l, ruler.id)
  )
    return null;
  return ruler;
}
function familyMarriage20(l, pid, realm = null, mode = 'normal') {
  const p = getPerson20(l, pid);
  if (!l.alive || !p || !p.alive || p.role !== 'child' || p.age < 18 || p.marriage20) return false;
  ensureFamily20(l);
  if (realm && (!foreignEligible20(l, p, realm) || !['co', 'consort'].includes(mode))) return false;
  if (!realm) mode = 'normal';
  const reigning = mode === 'consort' ? reigningMatch20(l, p, realm) : null;
  if (mode === 'consort' && !reigning) return false;
  const g = reigning?.gender || opposite20(p.gender),
    age = reigning?.age ?? Math.max(18, p.age + rand(-4, 4)),
    name = reigning?.name || makeName(l.country, g);
  const a = { relation: rand(65, 92), spouseOf20: p.id, trait19: pick(TRAITS19), lifeEvents19: [] };
  if (reigning) a.id = reigning.id;
  if (realm) {
    a.royalRank = mode === 'consort' ? 0 : 1;
    a.region16 = realm;
    a.income = 0;
  } else if (ownRealm20(l)) {
    a.royalRank = Math.max(1, p.royalRank ?? 1);
    a.house20 = region16(l);
    a.houseRank20 = a.royalRank;
    a.income = 0;
  }
  const spouse = person(
    l,
    'inlaw',
    g,
    age,
    name,
    realm ? salary(l, rand(3000000, 12000000)) : price(l, rand(3000, 35000)),
    a,
  );
  l.family.push(spouse);
  const year = birthYear(l);
  p.marriage20 = {
    spouseId: spouse.id,
    year,
    realm,
    mode,
    phase: mode === 'co' ? 'pending' : mode === 'consort' ? 'consort' : 'married',
    ...(mode === 'co' ? { coronationYear: year + rand(1, 4) } : {}),
  };
  l.family20.marriageHistory.push({ year, child: p.name, spouse: spouse.name, realm, mode });
  const msg =
    p.name +
    ' und ' +
    spouse.name +
    ' haben geheiratet.' +
    (realm ? ' Sie gehören nun zum Königshaus von ' + landName16(realm) + '.' : '');
  addLog(l, msg, 'Familie', 'good');
  if (realm) {
    newsAdd19(
      l,
      'Hofzeitung',
      msg,
      mode === 'co'
        ? 'Die gemeinsame Krone folgt bei der nächsten Thronübergabe.'
        : foreignTitle20(p, p.marriage20),
    );
    const d = l.royal.diplomacy19?.[realm];
    if (d) {
      d.relation = clamp(d.relation + 25);
      d.allied = true;
    }
  }
  l.happy = clamp(l.happy + 5);
  applyFamilyTitles20(l);
  syncForeignCourts20(l);
  return true;
}
function rulingRecord20(p) {
  return { id: p.id, name: p.name, gender: p.gender, age: p.age, respect: 70, royalRank: 0, alive: p.alive };
}
function syncForeignCourts20(l) {
  if (!l.royal) return;
  const w = l.royal.imperial,
    courts = w?.rulers || l.family20?.courts;
  if (!courts) return;
  const own = region16(l);
  function install(k, r) {
    if (!r?.alive || (k === own && l.royal.rank === 0)) return;
    if (w?.emperor?.state === k && courts[k]?.id !== r.id) return;
    courts[k] = rulingRecord20(r);
  }
  for (const p of familyList20(l)) {
    const m = p.marriage20;
    if (!m?.realm) continue;
    const partner = marriagePartner20(l, p),
      r =
        m.phase === 'sovereign'
          ? p.alive
            ? p
            : partner?.alive
              ? partner
              : null
          : m.phase === 'consort' && partner?.alive
            ? partner
            : null;
    if (r) install(m.realm, r);
  }
  for (const p of familyList20(l)) if (p.alive && p.house20 && p.houseRank20 === 0) install(p.house20, p);
  if (l.royal.consort20 && l.royal.rank !== 0) install(own, getPerson20(l, l.partner));
}
function familyCrownSuccession20(l, p, m) {
  if (m.successor20) return;
  const heir = childrenOf20(l, p.id)
    .filter((x) => x.alive)
    .sort((a, b) => b.age - a.age)[0];
  const w = l.royal?.imperial,
    courts = w?.rulers || l.family20?.courts;
  if (w?.emperor?.state === m.realm) return; // The imperial death must be resolved first.
  m.successor20 = heir?.id || 'new-dynasty';
  if (heir) {
    heir.house20 = m.realm;
    heir.houseRank20 = 0;
    heir.region16 = m.realm;
    heir.royalRank = 0;
    addLog(
      l,
      heir.name +
        ' übernimmt die Krone von ' +
        landName16(m.realm) +
        (heir.age < 18 ? ' unter einer Regentschaft.' : '.'),
      'Königshaus',
      'good',
    );
  } else if (courts) courts[m.realm] = rulerNpc16(m.realm);
}
function advanceForeignClaims20(l) {
  if (!l.royal) return;
  const w = l.royal.imperial,
    year = birthYear(l);
  for (const p of familyList20(l)) {
    const m = p.marriage20;
    if (!m?.realm) continue;
    const spouse = marriagePartner20(l, p);
    if (
      m.phase === 'pending' &&
      p.alive &&
      spouse?.alive &&
      year >= m.coronationYear &&
      w?.emperor?.state !== m.realm
    ) {
      m.phase = 'sovereign';
      m.crownedYear = year;
      const msg =
        p.name +
        ' und ' +
        spouse.name +
        ' übernehmen gemeinsam die Krone von ' +
        landName16(m.realm) +
        '. ' +
        p.name +
        ' trägt jetzt den Titel ' +
        localTitle16(0, p.gender, m.realm) +
        '.';
      addLog(l, msg, 'Königshaus', 'good');
      newsAdd19(l, 'Hofzeitung', msg);
    } else if (m.phase === 'consort' && p.alive && !spouse?.alive) {
      m.phase = 'widowed';
      familyCrownSuccession20(l, p, m);
      addLog(
        l,
        p.name + ' ist nun verwitwet. Die Krone von ' + landName16(m.realm) + ' wird separat weitergegeben.',
        'Königshaus',
      );
    } else if (m.phase === 'sovereign' && !p.alive && !spouse?.alive) {
      familyCrownSuccession20(l, p, m);
    } else if (
      (m.phase === 'widowed' || (m.phase === 'consort' && !p.alive && !spouse?.alive)) &&
      !m.successor20
    ) {
      familyCrownSuccession20(l, p, m);
    } else if (m.phase === 'pending' && p.alive && !spouse?.alive) {
      m.phase = 'widowed-heir';
      addLog(
        l,
        p.name + ' verliert durch den Tod der Eheperson den Anspruch auf die gemeinsame Krone.',
        'Königshaus',
      );
    }
  }
  const claim = l.royal.marriageClaim20;
  if (
    claim?.phase === 'pending' &&
    l.alive &&
    year >= claim.coronationYear &&
    w?.emperor?.state !== region16(l)
  ) {
    if (currentPartner(l)) {
      l.royal.rank = 0;
      l.royal.address = royalDefaultAddress(0);
      l.royal.jointCrown20 = true;
      delete l.royal.marriageClaim20;
      royalEnsureBudget(l);
      addLog(
        l,
        'Du übernimmst durch die gemeinsame Thronfolge die Krone von ' + landName16(region16(l)) + '.',
        'Königshaus',
        'good',
      );
      regionalSync16(l);
    } else delete l.royal.marriageClaim20;
  }
  applyFamilyTitles20(l);
  syncForeignCourts20(l);
}
function bornGrandchild20(l, p, spouse) {
  if (!p?.alive || !spouse?.alive || p.age < 18 || spouse.age < 18 || l.family.length >= 75) return false;
  const count = Math.max(p.kids || 0, childrenOf20(l, p.id).length);
  if (count >= 3) return false;
  const g = pick(['m', 'w']),
    role = p.role === 'child' ? 'grandchild' : 'friend',
    m = p.marriage20,
    k = m?.realm || ownRealm20(l);
  const baby = person(l, role, g, 0, makeName(l.country, g, p.name.split(' ').pop()), 0, {
    parent: p.id,
    parent20: spouse.id,
    side: role === 'grandchild' ? 'Kind von ' + p.name + ' und ' + spouse.name : 'Nichte/Neffe',
    income: 0,
    job: 'Baby',
    ...(k ? { house20: k, houseRank20: m?.realm ? 1 : 2, royalRank: m?.realm ? 1 : 2, region16: k } : {}),
  });
  l.family.push(baby);
  p.kids = count + 1;
  spouse.kids = (spouse.kids || 0) + 1;
  const msg =
    p.name +
    ' und ' +
    spouse.name +
    ' haben ein Kind bekommen: ' +
    baby.name +
    '.' +
    (p.role === 'child' ? ' Du bist jetzt Großelternteil!' : '');
  addLog(l, msg, 'Familie', 'good');
  if (k) newsAdd19(l, 'Hofzeitung', msg, 'Königshaus ' + landName16(k));
  l.happy = clamp(l.happy + 6);
  return true;
}
function advanceFamilies20(l) {
  for (const p of childList20(l)) {
    if (p.age < 21 || p.age > 50 || p.marriage20) continue;
    const probability = p.age >= 32 ? 0.32 : p.age >= 25 ? 0.24 : 0.12;
    if (Math.random() >= probability) continue;
    const realms = KINGDOMS16.map((x) => x[0]).filter((k) => foreignEligible20(l, p, k));
    const makeForeign = realms.length && Math.random() < 0.58;
    if (makeForeign) {
      const k = pick(realms),
        mode = reigningMatch20(l, p, k) && Math.random() < 0.4 ? 'consort' : 'co';
      familyMarriage20(l, p.id, k, mode);
    } else familyMarriage20(l, p.id);
  }
  for (const p of familyList20(l).slice()) {
    if (!p.alive || !p.marriage20 || !['child', 'sibling'].includes(p.role)) continue;
    const spouse = marriagePartner20(l, p);
    if (!spouse?.alive || p.age < 23 || p.age > 46 || spouse.age > 46 || birthYear(l) <= p.marriage20.year)
      continue;
    if (Math.random() < 0.24) bornGrandchild20(l, p, spouse);
  }
  advanceForeignClaims20(l);
}
const yearBase20 = yearAdvance;
yearAdvance = function (l, opts) {
  ensureFamily20(l);
  const age = l.age;
  yearBase20(l, opts);
  if (l.age === age) return;
  ensureFamily20(l);
  if (l.alive) {
    advanceFamilies20(l);
    // A family sovereign who dies before their scheduled imperial death triggers the genuine election event.
    const w = l.royal?.imperial,
      e = w?.emperor,
      r = e && !e.player ? w.rulers[e.state] : null,
      p = r && getPerson20(l, r.id);
    if (p && !p.alive) {
      endReign16(l);
      if (l.royal.rank === 0 && l.age >= 18) openElection16(l, 'Tod des amtierenden Kaisers');
      else automaticElection16(l, 'Tod des amtierenden Kaisers');
      if (opts?.events !== false) enqueueDeath17(l);
      syncForeignCourts20(l);
    }
  }
};
// If an NPC who was also a relative dies as emperor, mark that person dead in the same year.
const reignBase20 = endReign16;
endReign16 = function (l) {
  const w = l.royal?.imperial,
    e = w?.emperor,
    r = e && !e.player ? w.rulers[e.state] : null,
    p = r && getPerson20(l, r.id);
  reignBase20(l);
  if (p?.alive) inherit(l, p);
};
const imperialInitBase20 = imperialInit16;
imperialInit16 = function (l, k) {
  const answer = imperialInitBase20(l, k);
  if (answer) {
    const w = l.royal.imperial;
    for (const [key, p] of Object.entries(l.family20?.courts || {}))
      if (key !== w.state && key !== w.emperor?.state) w.rulers[key] = p;
    syncForeignCourts20(l);
  }
  return answer;
};
/* The family overview is available in both presentation modes, and each adult child
   can be introduced to a partner. The game simulates mutual agreement to the match. */
function childMaritalLabel20(l, p) {
  const spouse = marriagePartner20(l, p);
  if (!p.marriage20) return p.age < 18 ? 'Noch minderjährig' : 'Unverheiratet';
  return spouse?.alive
    ? 'Verheiratet mit ' + spouse.name
    : spouse
      ? 'Verwitwet · ' + spouse.name
      : 'Verheiratet';
}
function childFamilyDetails20(p) {
  const spouse = marriagePartner20(s, p),
    kids = childrenOf20(s, p.id).filter((x) => x.role === 'grandchild' || x.role === 'friend');
  return (
    '<section class="world-news19"><h3>' +
    esc(childMaritalLabel20(s, p)) +
    '</h3>' +
    (p.marriage20?.realm
      ? '<p>' +
        esc(foreignTitle20(p, p.marriage20)) +
        (p.marriage20.phase === 'pending' ? ' · Thronübergabe ab ' + p.marriage20.coronationYear : '') +
        '</p>'
      : '') +
    (spouse
      ? simpleItem(
          portraitFor(spouse),
          spouse.name,
          role(spouse) + ' · ' + spouse.age + ' Jahre',
          'forceClose();personModal(' + JSON.stringify(spouse.id) + ')',
        )
      : '') +
    simpleGroup(
      'Kinder von ' + p.name,
      kids.map((x) =>
        simpleItem(
          portraitFor(x),
          x.name,
          x.age + ' Jahre · ' + role(x),
          'forceClose();personModal(' + JSON.stringify(x.id) + ')',
        ),
      ),
    ) +
    (!p.marriage20 && p.alive && p.age >= 18
      ? simpleItem(
          '💍',
          'Partner kennenlernen & heiraten',
          'Eine freiwillige Heirat anbahnen',
          'familyMarriageModal20(' + JSON.stringify(p.id) + ')',
        )
      : !kids.length
        ? '<p class="small">Noch keine Kinder.</p>'
        : '') +
    '</section>'
  );
}
function familyHouseholdsModal20() {
  if (!s?.alive) return;
  const list = childList20(s),
    heir = s.royal ? royalHeir(s) : null;
  modal(
    'Familien deiner Kinder',
    simpleMetrics([
      ['Lebende Kinder', list.length],
      ['Enkelkinder', s.family.filter((p) => p.role === 'grandchild' && p.alive).length],
      ['Verheiratete Kinder', list.filter((p) => marriagePartner20(s, p)?.alive).length],
      ...(s.royal ? [['Reservierte Thronfolge', heir?.name || 'Noch kein Nachfolger']] : []),
    ]) +
      (list.length
        ? list
            .map(
              (p) =>
                '<section class="imperial-panel16"><div class="imperial-ruler16"><span class="relationship-avatar">' +
                portraitFor(p) +
                '</span><div><b>' +
                esc(p.name) +
                '</b><small>' +
                esc(role(p)) +
                ' · ' +
                p.age +
                ' Jahre</small></div></div>' +
                childFamilyDetails20(p) +
                '</section>',
            )
            .join('')
        : '<p>Du hast noch keine lebenden Kinder.</p>') +
      btn('Schließen', 'closeModal()', 'primary'),
  );
}
function familyMarriageModal20(pid) {
  const p = getPerson20(s, pid);
  if (!s?.alive || !p || !p.alive || p.role !== 'child' || p.age < 18 || p.marriage20) return;
  const home = ownRealm20(s),
    heir = home && royalHeir(s)?.id === pid,
    realms = home ? KINGDOMS16.filter(([k]) => foreignEligible20(s, p, k)) : [];
  modal(
    'Heirat für ' + p.name,
    '<p>Dein erwachsenes Kind entscheidet freiwillig über seine Beziehung. Du kannst einen Kontakt vorschlagen; das Spiel simuliert eine passende, einvernehmliche Hochzeit.</p>' +
      simpleGroup(home ? 'Heirat im eigenen Königshaus' : 'Heirat', [
        simpleItem(
          '💍',
          'Partner/in kennenlernen',
          home
            ? 'Das Kind bleibt im eigenen Königreich und behält seinen Anspruch.'
            : 'Ein gemeinsames Leben und eigene Kinder gründen.',
          'familyWedding20(' + JSON.stringify(pid) + ',null,"normal")',
        ),
      ]) +
      (home && heir
        ? '<p class="small">👑 ' +
          esc(p.name) +
          ' bleibt als reservierte Thronfolge im Königreich ' +
          esc(landName16(home)) +
          '. Du kannst im Königshaus einen anderen berechtigten Nachfolger bestimmen, falls du das möchtest.</p>'
        : '') +
      (realms.length
        ? simpleGroup(
            'Andere Königshäuser',
            realms.map(([k, n]) =>
              simpleItem(
                '🏰',
                'Königshaus ' + n,
                'Gemeinsame Krone oder Gemahlschaft',
                'foreignMatchModal20(' + JSON.stringify(pid) + ',' + JSON.stringify(k) + ')',
              ),
            ),
          )
        : '') +
      btn('Zurück', 'familyHouseholdsModal20()'),
  );
}
function foreignMatchModal20(pid, k) {
  const p = getPerson20(s, pid);
  if (!foreignEligible20(s, p, k)) return;
  const r = reigningMatch20(s, p, k);
  const gender = opposite20(p.gender),
    target = gender === 'w' ? 'Prinzessin' : 'Prinz';
  modal(
    'Königshaus ' + landName16(k),
    '<p>' +
      esc(p.name) +
      ' verlässt für diese Ehe die Thronfolge von ' +
      esc(landName16(ownRealm20(s))) +
      '. Ein anderes Kind bleibt als Nachfolger zu Hause.</p>' +
      simpleGroup('Mögliche Ehen', [
        simpleItem(
          '👑',
          'Mit ' + (gender === 'w' ? 'einer ' : 'einem ') + target + ' der Thronfolge',
          'Nach der Thronübergabe gemeinsam als ' + localTitle16(0, p.gender, k) + ' regieren.',
          'familyWedding20(' + JSON.stringify(pid) + ',' + JSON.stringify(k) + ',"co")',
        ),
        simpleItem(
          '💍',
          r
            ? 'Mit ' + (r.gender === 'w' ? 'Königin ' : 'König ') + r.name
            : 'Gemahlschaft mit regierendem Staatsoberhaupt',
          r
            ? 'Titel: ' + consortTitle20(p.gender, k)
            : 'Gerade kein passendes, unverheiratetes Staatsoberhaupt verfügbar.',
          'familyWedding20(' + JSON.stringify(pid) + ',' + JSON.stringify(k) + ',"consort")',
          !r,
        ),
      ]) +
      '<p class="small">Die gemeinsame Krone wird im Spiel bei der nächsten Thronübergabe vergeben, normalerweise in 1–4 Jahren. Jede Region behält genau eine Stimme bei der Kaiserwahl.</p>' +
      btn('Zurück', 'familyMarriageModal20(' + JSON.stringify(pid) + ')'),
  );
}
function familyWedding20(pid, k, mode) {
  if (!familyMarriage20(s, pid, k, mode)) {
    toast('Diese Heirat ist derzeit nicht möglich. Die Thronfolge muss gesichert bleiben.');
    return;
  }
  forceClose();
  finish('Die Hochzeit wurde gefeiert!');
  familyHouseholdsModal20();
}
function familyMenu20() {
  const kids = childList20(s),
    married = kids.filter((p) => marriagePartner20(s, p)?.alive).length;
  return simpleGroup(
    'Familienleben der Kinder',
    simpleItem(
      '💍',
      'Heiraten & Enkelkinder',
      kids.length +
        ' Kinder · ' +
        married +
        ' verheiratet · ' +
        s.family.filter((p) => p.role === 'grandchild' && p.alive).length +
        ' Enkelkinder',
      'familyHouseholdsModal20()',
    ),
  );
}
const simpleFamilyBase20 = simpleFamily;
simpleFamily = function () {
  return simpleFamilyBase20() + familyMenu20();
};
const familyViewBase20 = familyView;
familyView = function () {
  const html = familyViewBase20();
  if (tab === 'profile') return html;
  return (
    html +
    familyMenu20() +
    simpleGroup('Schwiegerkinder', s.family.filter((p) => p.role === 'inlaw' && p.alive).map(relationshipRow))
  );
};
const contactPageBase20 = contactPage;
contactPage = function () {
  const p = contactById(selectedContact),
    html = contactPageBase20();
  if (!p) return html;
  if (p.role === 'child') return html + simpleGroup('Ehe und eigene Familie', childFamilyDetails20(p));
  if (p.role === 'inlaw') {
    const relative = getPerson20(s, p.spouseOf20);
    return (
      html +
      (relative
        ? simpleGroup(
            'Ehe & Familie',
            simpleItem(
              portraitFor(relative),
              relative.name,
              childMaritalLabel20(s, relative),
              'personModal(' + JSON.stringify(relative.id) + ')',
            ) +
              simpleGroup(
                'Kinder',
                childrenOf20(s, relative.id).map((x) => relationshipRow(x)),
              ),
          )
        : '')
    );
  }
  if (p.role === 'grandchild') {
    const parents = [getPerson20(s, p.parent), getPerson20(s, p.parent20)].filter(Boolean);
    return html + simpleGroup('Eltern', parents.map(relationshipRow));
  }
  return html;
};
const royalPageBase20 = royalPageV12;
royalPageV12 = function () {
  const html = royalPageBase20(),
    heir = royalHeir(s);
  return html.replace(
    '</header>',
    '</header>' +
      simpleGroup('Königliche Familien', [
        simpleItem(
          '💍',
          'Königliche Ehen & Enkelkinder',
          childList20(s).length + ' Kinder · ' + (heir ? 'Thronfolge: ' + heir.name : 'Noch kein Nachfolger'),
          'familyHouseholdsModal20()',
        ),
      ]),
  );
};
const successionBase20 = royalSuccessionModal;
royalSuccessionModal = function () {
  successionBase20();
  const el = document.querySelector('.modal'),
    foreign = childList20(s).filter(foreignMarriage20);
  if (el && foreign.length && s.royal?.rank === 0)
    el.insertAdjacentHTML(
      'beforeend',
      simpleGroup(
        'Andere Königshäuser',
        foreign.map((p) =>
          simpleItem(
            portraitFor(p),
            p.name,
            foreignTitle20(p, p.marriage20) + ' · nicht in der heimischen Thronfolge',
            'forceClose();personModal(' + JSON.stringify(p.id) + ')',
          ),
        ),
      ),
    );
};
const rulersBase20 = rulersModal16;
rulersModal16 = function () {
  rulersBase20();
  const el = document.querySelector('.modal'),
    relatives = familyList20(s).filter((p) => p.alive && p.marriage20?.realm);
  if (el && relatives.length)
    el.insertAdjacentHTML(
      'beforeend',
      simpleGroup(
        'Mitglieder deiner Dynastie',
        relatives.map((p) =>
          simpleItem(
            portraitFor(p),
            p.name,
            foreignTitle20(p, p.marriage20),
            'forceClose();personModal(' + JSON.stringify(p.id) + ')',
          ),
        ),
      ),
    );
};
const deathBase20 = deathView;
deathView = function () {
  return deathBase20().replace(
    'Wenn du mit einem anderen Kind weiterspielst, bleibt dieses Prinz oder Prinzessin.',
    'Wenn du mit einem anderen Kind weiterspielst, behält es seinen bestehenden Titel, auch in einem anderen Königreich.',
  );
};
/* Continuing as one of your already married children does not erase their spouse or children. */
const continueBase20 = continueChild;
continueChild = function (pid) {
  const old = s,
    p = getPerson20(old, pid);
  if (old?.alive || !p?.alive || p.role !== 'child') return continueBase20(pid);
  const m = p.marriage20 ? JSON.parse(JSON.stringify(p.marriage20)) : null,
    spouse = marriagePartner20(old, p),
    priorFamily20 = old.family20 ? JSON.parse(JSON.stringify(old.family20)) : null,
    home = old.royal && region16(old),
    heir = old.royal && royalHeir(old),
    oldRealm = old.royal?.imperial?.state;
  const otherInlaws = old.family.filter((x) => x.role === 'inlaw' && x.id !== spouse?.id);
  continueBase20(pid);
  if (s === old) return;
  if (priorFamily20) s.family20 = priorFamily20;
  // Spouses of siblings remain available in the family tree; their existing IDs are preserved.
  for (const x of otherInlaws)
    if (!getPerson20(s, x.id) && getPerson20(s, x.spouseOf20)) s.family.push({ ...x });
  if (spouse?.alive) {
    const copy = { ...spouse, role: 'partner', relation: Math.max(75, spouse.relation || 75) };
    delete copy.spouseOf20;
    delete copy.side;
    s.family = s.family.filter((x) => x.id !== copy.id);
    s.family.push(copy);
    s.partner = copy.id;
    s.married = true;
    s.engaged = false;
    s.relationshipSince = Math.max(18, s.age - Math.max(0, birthYear(s) - m.year));
    s.wedding = { age: s.relationshipSince, year: m.year, style: 'Hochzeit', cost: 0, partner: copy.id };
    s.jointAccount = null;
    ensureJoint(s);
    addLog(
      s,
      'Du setzt das gemeinsame Leben mit ' + copy.name + ' und deinen Kindern fort.',
      'Familie',
      'good',
    );
  } else if (spouse && !getPerson20(s, spouse.id)) {
    s.family.push({ ...spouse, role: 'ex', side: 'Verstorbene Eheperson' });
  }
  if (s.royal && m?.realm) {
    const k = m.realm,
      r = s.royal,
      w = r.imperial;
    // The chosen home heir stays king even when we continue as a sibling in a foreign court.
    if (heir && heir.id !== pid) {
      const sibling = getPerson20(s, heir.id);
      if (sibling) {
        sibling.crown19 = home;
        sibling.house20 = home;
        sibling.houseRank20 = 0;
        sibling.royalRank = 0;
        sibling.region16 = home;
      }
      if (w && oldRealm) w.rulers[oldRealm] = rulingRecord20(heir);
    }
    r.region16 = k;
    r.succession = false;
    r.parentId = null;
    r.address = royalDefaultAddress(m.phase === 'sovereign' ? 0 : 1);
    r.rank = m.phase === 'sovereign' ? 0 : 1;
    delete r.heirId18;
    if (m.phase === 'consort' && spouse?.alive) r.consort20 = true;
    if (m.phase === 'sovereign' && spouse?.alive) r.jointCrown20 = true;
    if (m.phase === 'pending' && spouse?.alive) r.marriageClaim20 = { ...m };
    if (w) {
      w.state = k;
      if (m.phase === 'sovereign' && w.emperor?.state === k && w.emperor.name === p.name)
        w.emperor.player = true;
    }
    s.city = land16(k)[2];
    s.housing = 'Schloss';
    s.rent = 0;
    if (r.rank === 0) royalEnsureBudget(s);
    for (const x of s.family.filter((x) => x.role === 'child')) {
      x.house20 = k;
      x.houseRank20 = 1;
      x.region16 = k;
    }
    addLog(
      s,
      'Du führst die Dynastie in ' + landName16(k) + ' als ' + royalTitle(s) + ' weiter.',
      'Königshaus',
      'good',
    );
  }
  ensureLife(s);
  syncForeignCourts20(s);
  s.history = [{ age: s.age, cash: s.cash, wealth: netWorth(s) }];
  finish();
};
