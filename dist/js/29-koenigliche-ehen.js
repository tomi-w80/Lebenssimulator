/* V21: fictional royal marriages, consorts and personal unions.
   Each German realm keeps its own electoral vote; private marriage finances are unchanged. */
const realms21 = (l) =>
  Array.from(new Set([region16(l), ...(l?.royal?.crowns21 || [])].filter((k) => land16(k))));
const realmNames21 = (ks) => ks.map(landName16).join(' und ');
const crownTitle21 = (rank, g, ks) => nobleTitle(rank, g) + ' von ' + realmNames21(ks);
const marriage21 = (l) => l?.royal?.marriage21;
const courts21 = (l) => l.royal?.imperial?.rulers || l.family20?.courts;
const partnerRealm21 = (p) => p?.originHouse19;
const partnerRank21 = (p) => p?.originRank21 ?? p?.royalRank;
const royalMarriagePlayer21 = (l) =>
  !!(l?.royal && l.country === 'DE' && land16(region16(l)) && l.alive && l.age >= 18);
function unionRecord21(l, p, k) {
  const r = l.royal,
    home = region16(l),
    court = courts21(l);
  if (
    !royalMarriagePlayer21(l) ||
    !l.married ||
    !p?.alive ||
    p.age < 18 ||
    !land16(k) ||
    k === home ||
    realms21(l).includes(k) ||
    blockedRealm20(l, k, p)
  )
    return false;
  const rank = partnerRank21(p);
  if (![0, 1].includes(rank) || r.rank > 1) return false;
  const kind = r.rank === 1 && rank === 0 ? 'consort' : 'union';
  r.marriage21 = {
    kind,
    home,
    realm: k,
    partnerId: p.id,
    year: birthYear(l),
    originalRank: r.rank,
    previousRuler: court?.[k] ? { ...court[k] } : null,
  };
  if (kind === 'union') {
    r.crowns21 = [...realms21(l), k];
    const former = getPerson20(l, r.parentId);
    if (r.rank === 1 && former?.alive) {
      former.formerRuler21 = home;
      former.royalRank = 1;
      former.royalConsort = false;
    }
    r.rank = 0;
    r.succession = false;
    r.parentId = null;
    r.address = royalDefaultAddress(0);
    royalEnsureBudget(l);
    delete r.consort20;
    delete r.marriageClaim20;
    delete r.jointCrown20;
  } else {
    r.address = 'Eure Königliche Hoheit';
  }
  p.originRank21 = rank;
  p.originHouse19 = k;
  initWorld19(l);
  const d = r.diplomacy19[k];
  if (d) {
    d.allied = true;
    d.relation = clamp(Math.max(80, d.relation));
  }
  syncRoyal21(l);
  const msg =
    kind === 'union'
      ? 'Königliche Hochzeit: ' +
        realmNames21(realms21(l)) +
        ' sind nun in einer Personalunion vereint. Ihr regiert gemeinsam als ' +
        royalTitle(l) +
        ' und ' +
        crownTitle21(0, p.gender, realms21(l)) +
        '.'
      : 'Königliche Hochzeit: Du bist jetzt ' +
        royalTitle(l) +
        '. ' +
        p.name +
        ' bleibt regierendes Staatsoberhaupt von ' +
        landName16(k) +
        '.';
  addLog(l, msg, 'Königshaus', 'good');
  newsAdd19(
    l,
    'Hofzeitung',
    kind === 'union' ? 'Zwei Königreiche vereint' : 'Neue königliche Gemahlschaft',
    msg,
  );
  r.houseHistory19.push({ year: birthYear(l), title: royalTitle(l), reason: 'Königliche Hochzeit' });
  return true;
}
function syncRoyal21(l) {
  const r = l?.royal;
  if (!r || l.country !== 'DE') return;
  const m = marriage21(l),
    ks = realms21(l),
    court = courts21(l),
    p = m && getPerson20(l, m.partnerId);
  for (const c of l.family)
    if (c.alive && c.crowns21?.length > 1) {
      c.royalRank = 0;
      c.region16 = c.crowns21[0];
      c.job = crownTitle21(0, c.gender, c.crowns21);
      if (court)
        for (const k of c.crowns21)
          if (!l.alive || !ks.includes(k) || r.rank !== 0) court[k] = rulingRecord20(c);
    }
  if (m && p?.alive && l.married && l.partner === p.id) {
    p.region16 = m.realm;
    p.royalRank = 0;
    p.royalConsort = false;
    p.income = 0;
    p.job = m.kind === 'union' ? crownTitle21(0, p.gender, ks) : localTitle16(0, p.gender, m.realm);
  }
  if (l.alive && r.rank === 0 && ks.length > 1) {
    for (const k of ks) {
      if (!court) continue;
      if (k === region16(l) && r.imperial) court[k] = playerRuler16(l);
      else if (k !== region16(l))
        court[k] = m?.kind === 'union' && m.realm === k && p?.alive ? rulingRecord20(p) : playerRuler16(l);
    }
  } else if (l.alive && m?.kind === 'consort' && p?.alive && court && l.married && l.partner === p.id)
    court[m.realm] = rulingRecord20(p);
  const childRealms = ks.length > 1 ? ks : m?.kind === 'consort' ? [m.realm] : null;
  if (childRealms) {
    for (const c of childList20(l))
      if (!c.marriage20?.realm && !c.house20) {
        c.royalRank = 1;
        c.region16 = childRealms[0];
        c.job = c.age < 18 ? (c.age < 6 ? 'Kind' : 'Schüler/in') : crownTitle21(1, c.gender, childRealms);
      }
  }
}
const titleBase21 = royalTitle;
royalTitle = function (l) {
  const r = l?.royal;
  if (!r || l.country !== 'DE') return titleBase21(l);
  const m = marriage21(l),
    ks = realms21(l);
  if (r.rank === 0 && ks.length > 1)
    return (
      (emperor16(l) ? emperorTitle16(l.gender) + ' von Deutschland · ' : '') + crownTitle21(0, l.gender, ks)
    );
  if (m?.kind === 'consort' && l.married && currentPartner(l)?.id === m.partnerId)
    return consortTitle20(l.gender, m.realm);
  return titleBase21(l);
};
const roleBase21 = role;
role = function (p) {
  const l = s,
    r = l?.royal,
    m = marriage21(l),
    ks = realms21(l);
  if (r && p.crowns21?.length > 1) return kinLabel20(p) + ' · ' + crownTitle21(0, p.gender, p.crowns21);
  if (r && p.formerRuler21)
    return kinLabel20(p) + ' · Ehemaliges Staatsoberhaupt von ' + landName16(p.formerRuler21);
  if (r && p.id === l.partner && m && p.id === m.partnerId && l.married)
    return (
      kinLabel21(p) +
      ' · ' +
      (m.kind === 'union' ? crownTitle21(0, p.gender, ks) : localTitle16(0, p.gender, m.realm))
    );
  if (
    r &&
    p.role === 'child' &&
    !p.marriage20?.realm &&
    !p.house20 &&
    (ks.length > 1 || m?.kind === 'consort')
  )
    return (
      kinLabel20(p) +
      ' · ' +
      crownTitle21(1, p.gender, ks.length > 1 ? ks : [m.realm]) +
      (r.rank === 0 && p.alive && royalHeir(l)?.id === p.id ? ' · ' + heirLabel18(p) : '')
    );
  if (r && p.originRank21 != null && land16(partnerRealm21(p)) && p.role === 'partner' && !l.married)
    return kinLabel21(p) + ' · ' + localTitle16(p.originRank21, p.gender, partnerRealm21(p));
  return roleBase21(p);
};
function kinLabel21(p) {
  return s.married
    ? p.gender === 'w'
      ? 'Ehefrau'
      : p.gender === 'm'
        ? 'Ehemann'
        : 'Eheperson'
    : p.gender === 'w'
      ? 'Partnerin'
      : p.gender === 'm'
        ? 'Partner'
        : 'Partnerperson';
}
const heirCrownBase21 = heirCrown18;
heirCrown18 = function (l, p) {
  return realms21(l).length > 1 ? crownTitle21(0, p.gender, realms21(l)) : heirCrownBase21(l, p);
};
const ensureBase21 = ensureLife;
ensureLife = function (l) {
  ensureBase21(l);
  syncRoyal21(l);
};
const regionSyncBase21 = regionalSync16;
regionalSync16 = function (l) {
  regionSyncBase21(l);
  syncRoyal21(l);
};
const courtSyncBase21 = syncForeignCourts20;
syncForeignCourts20 = function (l) {
  courtSyncBase21(l);
  syncRoyal21(l);
};
const eligibleBase21 = foreignEligible20;
foreignEligible20 = function (l, p, k) {
  return (
    !realms21(l).includes(k) &&
    marriage21(l)?.realm !== k &&
    partnerRealm21(currentPartner(l)) !== k &&
    eligibleBase21(l, p, k)
  );
};
function royalDateAllowed21(l, k) {
  return (
    royalMarriagePlayer21(l) &&
    !l.partner &&
    !l.used.date &&
    land16(k) &&
    !realms21(l).includes(k) &&
    !blockedRealm20(l, k, null)
  );
}
function royalDateMenu21() {
  if (!royalMarriagePlayer21(s) || s.partner || s.used.date) return;
  modal(
    'Königliche Partnerwahl',
    '<p>Wähle ein Königreich und lerne dessen erwachsene Thronfolger oder regierende Monarchen kennen.</p>' +
      '<div class="field"><label>Wen möchtest du kennenlernen?</label><select id="royalGender21"><option value="w">Prinzessin / Königin</option><option value="m">Prinz / König</option><option value="any">Egal</option></select></div>' +
      simpleGroup(
        'Königreiche',
        KINGDOMS16.filter(([k]) => royalDateAllowed21(s, k)).map(([k, n]) =>
          simpleItem('👑', n, 'Königshaus kennenlernen', 'royalDateRealm21(' + JSON.stringify(k) + ')'),
        ),
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
let dateGender21 = 'w';
function royalDateRealm21(k) {
  if (!royalDateAllowed21(s, k)) return;
  const chosen = $('#royalGender21')?.value;
  if (['w', 'm', 'any'].includes(chosen)) dateGender21 = chosen;
  const ruler = courts21(s)?.[k],
    eligible =
      ruler?.alive &&
      ruler.age >= 18 &&
      (dateGender21 === 'any' || ruler.gender === dateGender21) &&
      !getPerson20(s, ruler.id);
  modal(
    'Königshaus ' + landName16(k),
    simpleGroup('Partnerwahl', [
      simpleItem(
        '👑',
        dateGender21 === 'm'
          ? 'Prinz / Thronfolger'
          : dateGender21 === 'w'
            ? 'Prinzessin / Thronfolgerin'
            : 'Thronfolgende Person',
        s.royal.rank <= 1 ? 'Hochzeit kann beide Kronen vereinen' : 'Adlige Ehe',
        'royalDateCandidates21(' + JSON.stringify(k) + ',1)',
      ),
      simpleItem(
        '🏰',
        eligible ? localTitle16(0, ruler.gender, k) + ' · ' + ruler.name : 'Regierendes Staatsoberhaupt',
        eligible
          ? s.royal.rank === 1
            ? 'Hochzeit führt zur königlichen Gemahlschaft'
            : 'Königliche Ehe'
          : 'Derzeit keine passende Person verfügbar',
        'royalDateCandidates21(' + JSON.stringify(k) + ',0)',
        !eligible,
      ),
      simpleItem(
        '🦁',
        'Herzog / Herzogin',
        'Adlige Ehe ohne gemeinsame Krone',
        'royalDateCandidates21(' + JSON.stringify(k) + ',2)',
      ),
    ]) + btn('Zurück', 'royalDateMenu21()'),
  );
}
function royalDateCandidates21(k, rank) {
  if (!royalDateAllowed21(s, k) || ![0, 1, 2].includes(rank)) return;
  const ruler = courts21(s)?.[k];
  if (
    rank === 0 &&
    (!ruler?.alive ||
      ruler.age < 18 ||
      (dateGender21 !== 'any' && ruler.gender !== dateGender21) ||
      getPerson20(s, ruler.id))
  )
    return;
  dates = Array.from({ length: rank === 0 ? 1 : 3 }, () => {
    const g = rank === 0 ? ruler.gender : dateGender21 === 'any' ? pick(['m', 'w']) : dateGender21,
      age = rank === 0 ? ruler.age : Math.max(18, s.age + rand(-4, 4));
    return person(s, 'partner', g, age, rank === 0 ? ruler.name : null, salary(s, rand(4000000, 20000000)), {
      ...(rank === 0 ? { id: ruler.id } : {}),
      royalRank: rank,
      originRank21: rank,
      originHouse19: k,
      region16: k,
      relation: 72,
      income: 0,
      job: localTitle16(rank, g, k),
      hobby: 'Königshaus ' + landName16(k) + ' · ' + pick(['Kunst', 'Reisen', 'Natur', 'Musik']),
    });
  });
  modal(
    'Bekanntschaften in ' + landName16(k),
    simpleGroup(
      'Zum Kennenlernen',
      dates.map((p, i) =>
        simpleItem(
          portraitFor(p),
          p.name,
          localTitle16(rank, p.gender, k) + ' · ' + p.age + ' Jahre',
          'datePerson(' + i + ')',
        ),
      ),
    ) + btn('Zurück', 'royalDateRealm21(' + JSON.stringify(k) + ')'),
  );
}
const datingBase21 = datingModal;
datingModal = function () {
  return royalMarriagePlayer21(s) ? royalDateMenu21() : datingBase21();
};
const datingOptionsBase21 = showDatingOptions;
showDatingOptions = function () {
  return royalMarriagePlayer21(s) ? royalDateMenu21() : datingOptionsBase21();
};
const confirmBase21 = confirmWedding;
confirmWedding = function (i) {
  confirmBase21(i);
  const p = currentPartner(),
    k = partnerRealm21(p),
    rank = partnerRank21(p),
    el = document.querySelector('.modal');
  if (
    el &&
    royalMarriagePlayer21(s) &&
    s.engaged &&
    !s.married &&
    land16(k) &&
    k !== region16(s) &&
    s.royal.rank <= 1 &&
    [0, 1].includes(rank) &&
    !realms21(s).includes(k)
  )
    el.insertAdjacentHTML(
      'beforeend',
      '<section class="world-news19"><h3>👑 Königliche Hochzeit</h3><p>' +
        esc(
          s.royal.rank === 1 && rank === 0
            ? 'Dein neuer Titel: ' + consortTitle20(s.gender, k)
            : 'Gemeinsam regieren: ' +
                crownTitle21(0, s.gender, [...realms21(s), k]) +
                ' und ' +
                crownTitle21(0, p.gender, [...realms21(s), k]),
        ) +
        '</p><p>Fiktive Spielregel. Die 16 Königreiche behalten jeweils ihre Stimme.</p></section>',
    );
};
const weddingBase21 = completeWedding;
completeWedding = function (i) {
  const p = currentPartner(),
    was = s.married,
    k = partnerRealm21(p),
    rank = partnerRank21(p);
  weddingBase21(i);
  if (!was && s.married && p && royalMarriagePlayer21(s) && land16(k)) {
    p.originRank21 = rank;
    if (unionRecord21(s, p, k)) {
      forceClose();
      finish('Königliche Hochzeit gefeiert!');
      royalMarriageModal21();
    }
  }
};
function releaseMarriage21(l, reason) {
  const r = l.royal,
    m = marriage21(l);
  if (!m) return;
  const p = getPerson20(l, m.partnerId),
    court = courts21(l);
  if (m.kind === 'union' && reason === 'Scheidung') {
    r.crowns21 = realms21(l).filter((k) => k !== m.realm);
    if (court) court[m.realm] = p?.alive ? rulingRecord20(p) : rulerNpc16(m.realm);
    if (p?.alive) {
      p.region16 = m.realm;
      p.royalRank = 0;
      p.royalConsort = false;
      p.job = localTitle16(0, p.gender, m.realm);
    }
  } else if (m.kind === 'consort') {
    if (court && reason !== 'Scheidung') {
      const h = homeHeirs20(l).sort((a, b) => b.age - a.age)[0];
      if (h) {
        h.house20 = m.realm;
        h.houseRank20 = 0;
        h.region16 = m.realm;
        court[m.realm] = rulingRecord20(h);
      } else court[m.realm] = rulerNpc16(m.realm);
    }
  }
  delete r.marriage21;
  if (!r.crowns21 || r.crowns21.length < 2) delete r.crowns21;
  r.address = emperor16(l) ? 'Eure Kaiserliche Majestät' : royalDefaultAddress(r.rank);
  addLog(
    l,
    reason +
      ': ' +
      (m.kind === 'union' && reason === 'Scheidung'
        ? 'Die gemeinsame Krone wird geteilt. Du behältst deine Heimatkrone.'
        : m.kind === 'union'
          ? 'Die vereinten Kronen bleiben bei dir.'
          : 'Die Gemahlschaft von ' + landName16(m.realm) + ' endet.'),
    'Königshaus',
  );
  syncRoyal21(l);
}
const breakBase21 = breakUp;
breakUp = function () {
  const old = marriage21(s),
    was = s.married;
  breakBase21();
  if (old && was && !s.married) {
    releaseMarriage21(s, 'Scheidung');
    finish();
  }
};
const inheritBase21 = inherit;
inherit = function (l, p) {
  const m = marriage21(l);
  inheritBase21(l, p);
  if (m && m.partnerId === p.id && !p.alive && l.alive) releaseMarriage21(l, 'Verwitwet');
};
const yearBase21 = yearAdvance;
yearAdvance = function (l, opts) {
  yearBase21(l, opts);
  const r = l.royal,
    m = marriage21(l);
  if (!r) return;
  if (
    l.alive &&
    m?.kind === 'consort' &&
    r.rank === 0 &&
    currentPartner(l)?.id === m.partnerId &&
    l.married
  ) {
    const k = m.realm,
      p = currentPartner(l);
    delete r.marriage21;
    p.originRank21 = 0;
    unionRecord21(l, p, k);
  }
  if (l.alive && m && !currentPartner(l) && marriage21(l)) releaseMarriage21(l, 'Verwitwet');
  syncRoyal21(l);
  if (!l.alive && r.rank === 0 && realms21(l).length > 1) {
    const h = royalHeir(l),
      court = courts21(l);
    for (const k of realms21(l)) if (court) court[k] = h ? rulingRecord20(h) : rulerNpc16(k);
  }
};
/* Preserve the imperial incumbent's identity if a royal wedding changes a regional court. */
const reignBase21 = endReign16;
endReign16 = function (l) {
  const w = l.royal?.imperial,
    e = w?.emperor,
    m = marriage21(l);
  if (
    e &&
    !e.player &&
    m?.realm === e.state &&
    w.rulers[e.state]?.name !== e.name &&
    m.previousRuler?.name === e.name
  )
    w.rulers[e.state] = { ...m.previousRuler };
  reignBase21(l);
  syncRoyal21(l);
};
const electionOpenBase21 = openElection16;
openElection16 = function (l, reason) {
  electionOpenBase21(l, reason);
  const e = l.royal?.imperial?.election;
  if (e?.phase === 'nomination' && realms21(l).length > 1) {
    const excluded = realms21(l),
      pool = KINGDOMS16.map((x) => x[0]).filter((k) => !excluded.includes(k));
    const valid = e.opponents.filter((k) => pool.includes(k));
    while (valid.length < 2) valid.push(pick(pool.filter((k) => !valid.includes(k))));
    e.opponents = valid;
  }
};
const continueBase21 = continueChild;
continueChild = function (pid) {
  const old = s,
    ks = realms21(old),
    h = old.royal && royalHeir(old),
    was = old.royal?.rank === 0,
    personal = getPerson20(old, pid)?.crowns21;
  continueBase21(pid);
  if (s === old || !s.royal) return;
  if (personal?.length > 1 && s.royal.rank === 0) {
    s.royal.crowns21 = personal;
    syncRoyal21(s);
    finish();
    return;
  }
  if (!was || ks.length < 2) return;
  const court = courts21(s);
  if (h?.id === pid) {
    s.royal.crowns21 = ks;
    s.royal.rank = 0;
    syncRoyal21(s);
    addLog(
      s,
      'Du erbst die vereinten Kronen von ' + realmNames21(ks) + '. Die Kaiserwürde bleibt ein Wahlamt.',
      'Königshaus',
      'good',
    );
  } else if (h) {
    const sibling = getPerson20(s, h.id);
    if (sibling) sibling.crowns21 = ks;
    if (court) for (const k of ks) court[k] = rulingRecord20(h);
    syncRoyal21(s);
  }
  finish();
};
const abdicateBase21 = transferCrown19;
transferCrown19 = function (l, revolt = false) {
  const ks = realms21(l),
    h = revolt ? null : royalHeir(l),
    result = abdicateBase21(l, revolt);
  if (result && ks.length > 1) {
    if (h) h.crowns21 = ks;
    const court = courts21(l);
    for (const k of ks) if (court) court[k] = h ? rulingRecord20(h) : rulerNpc16(k);
    delete l.royal.crowns21;
    delete l.royal.marriage21;
  }
  return result;
};
function royalMarriageModal21() {
  const r = s.royal,
    m = marriage21(s),
    ks = realms21(s),
    p = currentPartner();
  if (!r) return;
  modal(
    'Königliche Ehe & Kronen',
    simpleMetrics([
      ['Dein Titel', royalTitle(s)],
      ['Königreiche', realmNames21(ks)],
      ['Eheperson', p?.name || '—'],
    ]) +
      (ks.length > 1
        ? '<section class="world-news19"><h3>👑 Personalunion</h3><p>' +
          esc(realmNames21(ks)) +
          ' werden gemeinsam regiert. Die ausgewählte Thronfolge gilt für alle vereinten Kronen. Bei einer Scheidung bleibt die Heimatkrone erhalten.</p><p>Jedes Königreich behält seine eigene Kaiserwahlstimme; nur eine Kandidatur für die gemeinsame Krone.</p></section>'
        : m?.kind === 'consort'
          ? '<section class="world-news19"><h3>💍 Königliche Gemahlschaft</h3><p>' +
            esc(p?.name || 'Die Eheperson') +
            ' regiert ' +
            esc(landName16(m.realm)) +
            '. Du trägst den Titel ' +
            esc(royalTitle(s)) +
            ' und behältst deinen bisherigen Anspruch.</p></section>'
          : '<p>Bei einer Hochzeit zwischen zwei Thronfolgern können sich ihre Königreiche im Spiel vereinigen. Heiratet ein Prinz oder eine Prinzessin eine regierende Person, entsteht zunächst eine Gemahlschaft.</p>') +
      (!p
        ? btn('Königliche Partner kennenlernen', 'royalDateMenu21()', 'primary', s.age < 18 || !!s.used.date)
        : !s.married
          ? btn(
              s.engaged ? 'Hochzeit planen' : 'Verloben',
              s.engaged ? 'weddingModal()' : 'engagementModal()',
              'primary',
              s.age < 18,
            )
          : '') +
      btn('Schließen', 'closeModal()'),
  );
}
const royalPageBase21 = royalPageV12;
royalPageV12 = function () {
  const html = royalPageBase21();
  if (s.country !== 'DE' || !region16(s)) return html;
  return html.replace(
    '</header>',
    '</header>' +
      simpleGroup(
        'Königliche Partnerschaft',
        simpleItem(
          '💍',
          'Königliche Ehe & Kronen',
          realms21(s).length > 1
            ? 'Vereint: ' + realmNames21(realms21(s))
            : marriage21(s)?.kind === 'consort'
              ? royalTitle(s)
              : 'Partnerwahl, Gemahlschaft und Personalunion',
          'royalMarriageModal21()',
        ),
      ),
  );
};
const rulerModalBase21 = rulersModal16;
rulersModal16 = function () {
  rulerModalBase21();
  const el = document.querySelector('.modal'),
    ks = realms21(s);
  if (el && ks.length > 1)
    el.insertAdjacentHTML(
      'beforeend',
      '<section class="world-news19"><h3>👑 Vereinte Kronen</h3><p>' +
        esc(realmNames21(ks)) +
        ' · ' +
        esc(royalTitle(s)) +
        '</p><p>16 Königreiche, 16 Stimmen.</p></section>',
    );
};
