/* Age-appropriate dating and separate adult engagement, wedding and family planning. */
const relationshipEnsure = ensureLife;
ensureLife = function (l) {
  relationshipEnsure(l);
  if (!l) return;
  l.engaged ??= false;
  l.engagedAge ??= null;
  l.ringCost ??= 0;
  l.relationshipSince ??= l.partner ? l.age : null;
  l.wedding ??= null;
  l.pregnancy ??= null;
  l.familyPlanningHistory ??= [];
  if (!l.partner || l.married) l.engaged = false;
  if (l.married && !l.wedding) l.wedding = { age: l.age, style: 'Hochzeit', cost: 0 };
  if (l.partner && !l.family.some((p) => p.id === l.partner && p.alive)) {
    l.partner = null;
    l.engaged = false;
    l.married = false;
    l.relationshipSince = null;
  }
};
function currentPartner(l = s) {
  return l?.family.find((p) => p.id === l.partner && p.alive) || null;
}
function adultsTogether(l = s) {
  const p = currentPartner(l);
  return !!p && l.age >= 18 && p.age >= 18;
}
function partnerStatus(l = s) {
  return l.married ? 'Verheiratet' : l.engaged ? 'Verlobt' : 'Zusammen';
}
function partnerTerm(p) {
  return p.gender === 'w' ? 'Freundin' : p.gender === 'm' ? 'Freund' : 'Partner/in';
}
const priorRoleRelationship = role;
role = function (p) {
  if (p.role === 'partner' && p.id === s.partner) {
    if (s.married) return p.gender === 'w' ? 'Ehefrau' : p.gender === 'm' ? 'Ehemann' : 'Ehepartner/in';
    if (s.engaged) return p.gender === 'w' ? 'Verlobte' : p.gender === 'm' ? 'Verlobter' : 'Verlobt';
    return partnerTerm(p);
  }
  return priorRoleRelationship(p);
};
function relationshipActions() {
  const p = currentPartner();
  if (s.age < 14)
    return '<div class="card relationship-feature"><div class="section-title"><h2>Partnerschaften</h2><span class="pill">Ab 14</span></div><p class="muted">Lerne in deiner Jugend gleichaltrige Freundinnen und Freunde kennen. Partnerschaften werden mit 14 freigeschaltet.</p></div>';
  if (!p)
    return (
      '<div class="card relationship-feature"><div class="section-title"><h2>Liebe & Partnerschaft</h2><span class="pill green">Single</span></div><p class="muted">Lerne eine passende Person kennen und baue eine Beziehung auf.</p><div class="button-row" style="margin-top:12px">' +
      btn('Person kennenlernen', 'datingModal()', 'primary', !!s.used.date) +
      '</div></div>'
    );
  const relationshipYears = Math.max(0, s.age - (s.relationshipSince ?? s.age));
  let html =
    '<div class="card relationship-feature"><div class="section-title"><h2>Deine Partnerschaft</h2><span class="pill green">' +
    partnerStatus() +
    '</span></div><div class="partner-feature-heading"><span class="relationship-avatar">' +
    portraitFor(p) +
    '</span><div><h3>' +
    esc(p.name) +
    '</h3><span class="small">' +
    p.age +
    ' Jahre · ' +
    esc(role(p)) +
    (relationshipYears ? ' · ' + relationshipYears + ' J. zusammen' : '') +
    '</span></div></div>' +
    meter('Beziehung', p.relation) +
    '<div class="activity-menu">' +
    careerMenuBtn(
      '💬',
      'Gemeinsame Zeit',
      'Ein Treffen oder ein Gespräch',
      'partnerDateModal()',
      !!s.used.partnerDate,
    ) +
    (adultsTogether() && !s.married && !s.engaged
      ? careerMenuBtn('💍', 'Verloben', 'Einen Antrag machen und einen Ring wählen', 'engagementModal()')
      : adultsTogether() && s.engaged
        ? careerMenuBtn('💒', 'Hochzeit planen', 'Stil und Kosten aussuchen', 'weddingModal()')
        : s.married
          ? careerMenuBtn('💒', 'Ehe', 'Eure Hochzeit und gemeinsames Leben ansehen', 'marriageInfo()')
          : '') +
    (adultsTogether()
      ? careerMenuBtn(
          '🍼',
          'Familienplanung',
          s.pregnancy ? 'Schwangerschaft im Spiel verwalten' : 'Gemeinsam über Kinder entscheiden',
          'familyPlanningModal()',
        )
      : '<div class="adult-lock"><span>🔒</span> Verlobung, Hochzeit und Familienplanung ab 18 für beide Figuren.</div>') +
    '</div>';
  if (s.pregnancy) {
    html +=
      '<div class="pregnancy-status"><b>🍼 ' +
      (s.pregnancy.state === 'decision' ? 'Entscheidung offen' : 'Ihr erwartet ein Kind') +
      '</b><p>' +
      (s.pregnancy.state === 'decision'
        ? 'Besprecht gemeinsam, wie es weitergehen soll.'
        : 'Die Geburt erfolgt beim nächsten Jahreswechsel.') +
      '</p>' +
      (s.pregnancy.state === 'decision'
        ? btn('Gespräch fortsetzen', 'pregnancyDecisionModal()', 'primary')
        : '') +
      '</div>';
  }
  return html + '</div>';
}
const priorFamilyViewR = familyView;
familyView = function () {
  let html = priorFamilyViewR();
  if (tab === 'friends' || tab === 'tree') return html;
  const idx = html.indexOf('<div class="relationship-sections">');
  const feature = relationshipActions();
  return idx >= 0 ? html.slice(0, idx) + feature + html.slice(idx) : html + feature;
};
const priorPersonModalR = personModal;
personModal = function (pid) {
  priorPersonModalR(pid);
  const p = currentPartner(),
    el = document.querySelector('.modal');
  if (p?.id !== pid || !el?.insertAdjacentHTML) return;
  el.insertAdjacentHTML(
    'beforeend',
    '<div class="divider"></div><h3>Partnerschaft · ' +
      partnerStatus() +
      '</h3><div class="button-row" style="margin-top:11px">' +
      btn('Gemeinsame Zeit', 'partnerDateModal()', 'primary', !!s.used.partnerDate) +
      (adultsTogether() && !s.married && !s.engaged
        ? btn('Verloben', 'engagementModal()')
        : adultsTogether() && s.engaged
          ? btn('Hochzeit planen', 'weddingModal()')
          : s.married
            ? btn('Ehe ansehen', 'marriageInfo()')
            : '') +
      (adultsTogether() ? btn('Familienplanung', 'familyPlanningModal()') : '') +
      '</div>',
  );
};
let datingPreference = 'w';
datingModal = function () {
  if (s.age < 14 || s.partner || s.used.date) return;
  modal(
    'Jemanden kennenlernen',
    '<p>' +
      (s.age < 18
        ? 'Du lernst gleichaltrige Jugendliche kennen. Trefft euch und entdeckt gemeinsame Interessen.'
        : 'Wähle, wen du kennenlernen möchtest.') +
      '</p><div class="field"><label>Wen möchtest du kennenlernen?</label><select id="datePreference"><option value="w">Mädchen / Frau</option><option value="m">Junge / Mann</option><option value="any">Egal</option></select></div>' +
      btn('Personen entdecken', 'showDatingOptions()', 'primary'),
  );
};
function showDatingOptions() {
  if (s.age < 14 || s.partner || s.used.date) return;
  const chosen = $('#datePreference')?.value || datingPreference;
  datingPreference = ['m', 'w', 'any'].includes(chosen) ? chosen : 'w';
  dates = Array.from({ length: 3 }, () => {
    const gender = datingPreference === 'any' ? pick(['m', 'w']) : datingPreference;
    const age = s.age < 18 ? s.age : Math.max(18, s.age + rand(-4, 4));
    return person(s, 'partner', gender, age, null, s.age < 18 ? 0 : price(s, rand(2000, 45000)), {
      relation: 65,
      job:
        age < 18
          ? 'Schüler/in'
          : pick(['Angestellte/r', 'Studierende/r', 'Lehrkraft', 'Handwerker/in', 'IT-Fachkraft']),
      income: age < 18 ? 0 : salary(s, rand(28000, 52000)),
      hobby: pick(['Musik', 'Sport', 'Lesen', 'Natur', 'Kunst', 'Reisen', 'Filme']),
    });
  });
  modal(
    'Neue Bekanntschaften',
    '<p>Wen möchtest du bei einem Treffen kennenlernen?</p><div class="relationship-sections">' +
      dates
        .map(
          (p, i) =>
            '<button class="relationship-row" onclick="datePerson(' +
            i +
            ')"><span class="relationship-avatar">' +
            portraitFor(p) +
            '</span><span class="relationship-content"><strong>' +
            esc(p.name) +
            '</strong><small>' +
            p.age +
            ' Jahre · ' +
            esc(p.hobby) +
            '</small></span><span class="relationship-open">Treffen</span></button>',
        )
        .join('') +
      '</div>',
  );
}
datePerson = function (i) {
  const p = dates[i];
  if (!p || s.partner || s.used.date || s.age < 14) return;
  if (s.age < 18 && p.age !== s.age) return;
  if (s.age >= 18 && p.age < 18) return;
  modal(
    'Ein erstes Treffen',
    '<div class="partner-feature-heading"><span class="relationship-avatar">' +
      portraitFor(p) +
      '</span><div><h3>' +
      esc(p.name) +
      '</h3><p>' +
      p.age +
      ' Jahre · Interesse: ' +
      esc(p.hobby) +
      '</p></div></div><p>Wie möchtest du das erste Treffen gestalten?</p>' +
      [
        'Gemeinsam spazieren gehen und einander zuhören.',
        'Über gemeinsame Interessen sprechen und etwas unternehmen.',
        'Freundlich sagen, dass du lieber befreundet bleiben möchtest.',
      ]
        .map((a, j) => '<button class="option" onclick="dateResult(' + i + ',' + j + ')">' + a + '</button>')
        .join(''),
  );
};
function dateResult(i, j) {
  const p = dates[i];
  if (
    !p ||
    s.partner ||
    s.used.date ||
    s.age < 14 ||
    (s.age < 18 && p.age !== s.age) ||
    (s.age >= 18 && p.age < 18)
  )
    return;
  s.used.date = 1;
  dates = [];
  if (j === 2) {
    p.role = 'friend';
    p.relation = 65;
    s.family.push(p);
    addLog(s, 'Du hast ' + p.name + ' kennengelernt und ihr bleibt befreundet.', 'Beziehungen', 'good');
    forceClose();
    finish('Neue Freundschaft!');
    return;
  }
  p.relation = clamp(p.relation + (j === 0 ? 8 : 5));
  s.family.push(p);
  s.partner = p.id;
  s.engaged = false;
  s.married = false;
  s.relationshipSince = s.age;
  s.wedding = null;
  s.ringCost = 0;
  changeStat('happy', 10);
  addLog(s, 'Du und ' + p.name + ' seid jetzt ein Paar.', 'Beziehungen', 'good');
  forceClose();
  finish('Ihr seid jetzt zusammen!');
}
function partnerDateModal() {
  const p = currentPartner();
  if (!p || s.used.partnerDate) return;
  modal(
    'Zeit zu zweit',
    '<p>Was möchtest du mit ' +
      esc(p.name) +
      ' unternehmen?</p>' +
      [
        'Spazieren gehen und miteinander reden.',
        'Zusammen Musik hören oder ein gemeinsames Hobby machen.',
        'Ein gemeinsames Café- oder Kinotreffen planen.',
      ]
        .map(
          (text, i) => '<button class="option" onclick="partnerDateResult(' + i + ')">' + text + '</button>',
        )
        .join(''),
  );
}
function partnerDateResult(i) {
  const p = currentPartner();
  if (!p || s.used.partnerDate || i < 0 || i > 2) return;
  s.used.partnerDate = 1;
  const fee = i === 2 ? price(s, 15) : 0;
  if (s.cash < fee) {
    toast('Du hast nicht genug Geld für das Treffen.');
    s.used.partnerDate = 0;
    return;
  }
  if (fee) spend(s, fee, 'Gemeinsames Treffen');
  p.relation = clamp(p.relation + [12, 10, 14][i]);
  changeStat('happy', [5, 5, 7][i]);
  adjustStress(-5);
  addLog(s, 'Du hast eine schöne Zeit mit ' + p.name + ' verbracht.', 'Beziehungen', 'good');
  forceClose();
  finish('Beziehung gestärkt.');
}
const ENGAGEMENT_RINGS = [
  { name: 'Schlichter Ring', cost: 150, icon: '💍' },
  { name: 'Klassischer Ring', cost: 800, icon: '💍' },
  { name: 'Besonderer Ring', cost: 2500, icon: '✨' },
];
function engagementModal() {
  const p = currentPartner();
  if (!adultsTogether() || s.engaged || s.married || !p) return;
  modal(
    'Verlobung',
    '<div class="detail-card"><div class="partner-feature-heading"><span class="relationship-avatar">' +
      portraitFor(p) +
      '</span><div><h3>' +
      esc(p.name) +
      '</h3><p>' +
      p.age +
      ' Jahre · ' +
      esc(partnerTerm(p)) +
      '</p></div></div>' +
      meter('Beziehung', p.relation) +
      '</div><p>Wähle einen Ring und frage, ob ihr euch verloben möchtet.</p><div class="list">' +
      ENGAGEMENT_RINGS.map((r, i) =>
        row(
          r.icon,
          r.name,
          'Kosten: ' + fmt(price(s, r.cost)),
          'proposeEngagement(' + i + ')',
          'Antrag',
          s.cash < price(s, r.cost) || p.relation < 72,
        ),
      ).join('') +
      '</div>' +
      (p.relation < 72 ? '<p class="small">Stärke zunächst eure Beziehung auf mindestens 72%.</p>' : ''),
  );
}
function proposeEngagement(i) {
  const p = currentPartner(),
    r = ENGAGEMENT_RINGS[i];
  if (!r || !adultsTogether() || s.engaged || s.married || p.relation < 72 || s.cash < price(s, r.cost))
    return;
  const cost = price(s, r.cost);
  spend(s, cost, 'Verlobungsring');
  s.engaged = true;
  s.engagedAge = s.age;
  s.ringCost = cost;
  p.relation = clamp(p.relation + 10);
  changeStat('happy', 10);
  addLog(
    s,
    p.name + ' hat deinen Antrag angenommen. Ihr seid verlobt! Der Ring kostet ' + fmt(cost) + '.',
    'Familie',
    'good',
  );
  forceClose();
  finish();
  modal(
    'Ihr seid verlobt!',
    '<div class="milestone-box"><span class="milestone-icon">💍</span><h3>' +
      esc(s.name) +
      ' & ' +
      esc(p.name) +
      '</h3><p>Ihr möchtet gemeinsam heiraten.</p></div><div class="metric-grid">' +
      metric('Verlobung', birthYear(s)) +
      metric('Ringkosten', fmt(cost)) +
      '</div>' +
      btn('Freuen', 'closeModal()', 'primary'),
  );
}
const WEDDINGS = [
  {
    name: 'Standesamt im kleinen Kreis',
    icon: '📋',
    cost: 300,
    desc: 'Eine ruhige Trauung im engsten Kreis',
  },
  { name: 'Kleine Hochzeitsfeier', icon: '🌿', cost: 3500, desc: 'Familie und wenige Gäste' },
  { name: 'Große Hochzeitsfeier', icon: '💐', cost: 10000, desc: 'Festsaal, Musik und viele Gäste' },
  { name: 'Luxushochzeit', icon: '🏰', cost: 25000, desc: 'Exklusive Location und großes Fest' },
];
function weddingModal() {
  const p = currentPartner();
  if (!adultsTogether() || !s.engaged || s.married || !p) return;
  modal(
    'Hochzeit planen',
    '<div class="detail-card">' +
      meter('Beziehung', p.relation) +
      '<p>Kontostand: <b>' +
      fmt(s.cash) +
      '</b></p></div><p>Welche Art von Hochzeit möchtet ihr feiern?</p><div class="list">' +
      WEDDINGS.map((w, i) =>
        row(
          w.icon,
          w.name,
          w.desc + ' · ' + fmt(price(s, w.cost)),
          'confirmWedding(' + i + ')',
          'Auswählen',
          s.cash < price(s, w.cost) || p.relation < 74,
        ),
      ).join('') +
      '</div>',
  );
}
function confirmWedding(i) {
  const w = WEDDINGS[i],
    p = currentPartner();
  if (!w || !adultsTogether() || !s.engaged || s.married || s.cash < price(s, w.cost) || p.relation < 74)
    return;
  modal(
    'Hochzeit bestätigen',
    '<div class="milestone-box"><span class="milestone-icon">' +
      w.icon +
      '</span><h3>' +
      esc(w.name) +
      '</h3><p>' +
      esc(s.name) +
      ' & ' +
      esc(p.name) +
      '</p></div><div class="metric-grid">' +
      metric('Hochzeitskosten', fmt(price(s, w.cost))) +
      metric('Danach auf dem Konto', fmt(s.cash - price(s, w.cost))) +
      '</div><p>Ihr habt euch beide für die Hochzeit entschieden.</p>' +
      btn('Trauung feiern', 'completeWedding(' + i + ')', 'primary') +
      ' ' +
      btn('Zurück', 'weddingModal()'),
  );
}
function completeWedding(i) {
  const w = WEDDINGS[i],
    p = currentPartner();
  if (!w || !adultsTogether() || !s.engaged || s.married || p.relation < 74 || s.cash < price(s, w.cost))
    return;
  const cost = price(s, w.cost);
  spend(s, cost, 'Hochzeitsfeier');
  s.wedding = { age: s.age, year: birthYear(s), style: w.name, cost, partner: p.id };
  s.engaged = false;
  s.married = true;
  p.relation = clamp(p.relation + 12);
  changeStat('happy', 14);
  addLog(s, 'Du hast ' + p.name + ' geheiratet. Eure Hochzeit kostet ' + fmt(cost) + '.', 'Familie', 'good');
  forceClose();
  finish();
  modal(
    'Herzlichen Glückwunsch!',
    '<div class="milestone-box"><span class="milestone-icon">💒</span><h3>Ihr seid verheiratet!</h3><p>' +
      esc(s.name) +
      ' & ' +
      esc(p.name) +
      '</p></div><div class="metric-grid">' +
      metric('Hochzeitskosten', fmt(cost)) +
      metric('Jahr', birthYear(s)) +
      '</div>' +
      btn('Weiter', 'closeModal()', 'primary'),
  );
}
function marriageInfo() {
  const p = currentPartner();
  if (!p || !s.married) return;
  modal(
    'Eure Ehe',
    '<div class="partner-feature-heading"><span class="relationship-avatar">' +
      portraitFor(p) +
      '</span><div><h3>' +
      esc(p.name) +
      '</h3><p>Ehe · ' +
      Math.max(0, s.age - (s.wedding?.age ?? s.age)) +
      ' Jahre</p></div></div>' +
      meter('Beziehung', p.relation) +
      '<div class="metric-grid">' +
      metric('Hochzeit', esc(s.wedding?.style || '–')) +
      metric('Hochzeitskosten', fmt(s.wedding?.cost || 0)) +
      '</div>' +
      btn('Familienplanung', 'familyPlanningModal()', 'primary', !adultsTogether()),
  );
}
partnerAction = function () {
  if (!currentPartner()) return;
  if (!adultsTogether()) {
    partnerDateModal();
    return;
  }
  if (s.married) {
    familyPlanningModal();
    return;
  }
  if (s.engaged) {
    weddingModal();
    return;
  }
  engagementModal();
};
marry = function () {
  if (!adultsTogether()) return;
  s.engaged ? weddingModal() : engagementModal();
};
const priorBreakUpR = breakUp;
breakUp = function () {
  s.engaged = false;
  s.engagedAge = null;
  s.relationshipSince = null;
  priorBreakUpR();
};
/* Non-explicit, adult-only family planning. Decisions are made with the pregnant adult character. */
function eligiblePregnancy() {
  const p = currentPartner();
  return (
    adultsTogether() &&
    p &&
    ((s.gender === 'm' && p.gender === 'w') || (s.gender === 'w' && p.gender === 'm'))
  );
}
function familyPlanningModal() {
  if (!adultsTogether()) return;
  const p = currentPartner();
  if (s.pregnancy?.state === 'decision') {
    pregnancyDecisionModal();
    return;
  }
  if (s.pregnancy?.state === 'expecting') {
    modal(
      'Ihr erwartet ein Kind',
      '<div class="milestone-box"><span class="milestone-icon">🍼</span><h3>Ein neues Familienmitglied</h3><p>Die Geburt erfolgt beim nächsten Jahreswechsel.</p></div><div class="metric-grid">' +
        metric('Voraussichtliches Geburtsjahr', birthYear(s) + 1) +
        metric('Erstausstattung', fmt(price(s, 750))) +
        '</div>' +
        btn('Namen vorbereiten', 'babyNameModal()', 'primary'),
    );
    return;
  }
  modal(
    'Gemeinsamer Kinderwunsch',
    '<div class="detail-card"><div class="partner-feature-heading"><span class="relationship-avatar">' +
      portraitFor(p) +
      '</span><div><h3>' +
      esc(p.name) +
      '</h3><p>' +
      p.age +
      ' Jahre · ' +
      partnerStatus() +
      '</p></div></div>' +
      meter('Beziehung', p.relation) +
      '</div><p>Besprecht gemeinsam, ob ihr eine Familie gründen möchtet. Eine Schwangerschaft ist ausschließlich bei volljährigen Figuren Teil des Spiels.</p><div class="button-row">' +
      btn(
        'Kinderwunsch besprechen',
        'planBaby()',
        'primary',
        !eligiblePregnancy() || s.used.familyPlan || s.used.child || p.relation < 70,
      ) +
      btn('Adoption planen', 'childModal(true)', 'secondary', !!s.used.child) +
      '</div>' +
      (p.relation < 70 ? '<p class="small">Stärkt eure Beziehung auf mindestens 70%.</p>' : ''),
  );
}
function planBaby() {
  const p = currentPartner();
  if (!eligiblePregnancy() || s.pregnancy || s.used.familyPlan || s.used.child || p.relation < 70) return;
  modal(
    'Über die Zukunft sprechen',
    '<p>' +
      esc(p.name) +
      ' und du sprecht über den Wunsch nach einem Kind.</p><button class="option" onclick="beginPregnancy()">Wir möchten beide eine Familie gründen.</button><button class="option" onclick="forceClose();finish(\'Ihr möchtet noch warten.\')">Wir möchten noch warten.</button>',
  );
}
function beginPregnancy() {
  const p = currentPartner();
  if (!eligiblePregnancy() || s.pregnancy || s.used.familyPlan || s.used.child || p.relation < 70) return;
  s.used.familyPlan = 1;
  s.pregnancy = {
    state: 'decision',
    partner: p.id,
    startedAge: s.age,
    pregnant: s.gender === 'w' ? 'self' : p.id,
    plannedName: '',
    gender: 'random',
  };
  addLog(
    s,
    'Ihr habt gemeinsam über euren Kinderwunsch gesprochen. Eine Schwangerschaft steht an.',
    'Familie',
  );
  forceClose();
  save();
  render();
  pregnancyDecisionModal();
}
function pregnancyDecisionModal() {
  const pr = s.pregnancy;
  if (!pr || pr.state !== 'decision' || s.age < 18) return;
  const p = s.family.find((x) => x.id === pr.partner && x.age >= 18);
  if (!p) return;
  let who = pr.pregnant === 'self' ? 'Du erwartest ein Kind.' : esc(p.name) + ' erwartet ein Kind.';
  modal(
    'Familienentscheidung',
    '<div class="milestone-box"><span class="milestone-icon">🍼</span><h3>' +
      who +
      '</h3><p>Ihr nehmt euch Zeit für ein gemeinsames Gespräch. Die Entscheidung setzt das Einverständnis der schwangeren erwachsenen Figur voraus.</p></div><div class="list"><button class="option" onclick="pregnancyDecision(true)">Im Einvernehmen: Schwangerschaft fortsetzen</button><button class="option" onclick="pregnancyDecision(false)">Im Einvernehmen: Schwangerschaft nicht fortsetzen</button></div><div class="button-row">' +
      btn('Noch nachdenken', 'closeModal()') +
      '</div>',
  );
}
function pregnancyDecision(keep) {
  const pr = s.pregnancy;
  if (
    !pr ||
    pr.state !== 'decision' ||
    s.age < 18 ||
    !s.family.some((x) => x.id === pr.partner && x.age >= 18)
  )
    return;
  if (keep) {
    pr.state = 'expecting';
    pr.dueAge = s.age + 1;
    addLog(s, 'Ihr habt euch im Einvernehmen entschieden, das Kind zu bekommen.', 'Familie', 'good');
    forceClose();
    finish('Ihr erwartet ein Kind.');
    babyNameModal();
  } else {
    s.familyPlanningHistory.push({
      age: s.age,
      outcome: 'Schwangerschaft nicht fortgesetzt',
      partner: pr.partner,
    });
    s.pregnancy = null;
    addLog(
      s,
      'Ihr habt euch im Einvernehmen entschieden, die Schwangerschaft nicht fortzusetzen.',
      'Familie',
    );
    forceClose();
    finish('Die Entscheidung wurde gespeichert.');
  }
}
function babyNameModal() {
  const p = s.pregnancy;
  if (!p || p.state !== 'expecting' || s.age < 18) return;
  modal(
    'Kind vorbereiten',
    '<p>Du kannst jetzt einen Namen und ein gewünschtes Geschlecht für das Kind im Spiel auswählen oder beides dem Zufall überlassen.</p><div class="field"><label>Vorname (optional)</label><input id="futureBabyName" maxlength="50" value="' +
      esc(p.plannedName) +
      '" placeholder="Vorname"></div><div class="field"><label>Geschlecht im Spiel</label><select id="futureBabyGender"><option value="random"' +
      checked(p.gender === 'random') +
      '>Zufällig</option><option value="m"' +
      checked(p.gender === 'm') +
      '>Junge</option><option value="w"' +
      checked(p.gender === 'w') +
      '>Mädchen</option></select></div>' +
      btn('Vorbereitung speichern', 'saveBabyName()', 'primary'),
  );
}
function saveBabyName() {
  const p = s.pregnancy;
  if (!p || p.state !== 'expecting') return;
  p.plannedName = $('#futureBabyName').value.trim().slice(0, 50);
  p.gender = ['m', 'w'].includes($('#futureBabyGender').value) ? $('#futureBabyGender').value : 'random';
  forceClose();
  finish('Vorbereitung gespeichert.');
}
const adoptionModalR = childModal,
  adoptionCompleteR = haveChild;
childModal = function (adopt) {
  if (adopt) {
    if (s.age >= 18) adoptionModalR(true);
    return;
  }
  familyPlanningModal();
};
haveChild = function (adopt) {
  if (adopt && s.age >= 18) adoptionCompleteR(true);
};
const priorYearR = yearAdvance;
yearAdvance = function (l, opts = {}) {
  ensureLife(l);
  if (l.pregnancy?.state === 'decision' && l.age >= 18) return;
  const expecting = l.pregnancy?.state === 'expecting' ? { ...l.pregnancy } : null;
  const teen = currentPartner(l);
  const wasTeen = teen?.age < 18;
  priorYearR(l, opts);
  ensureLife(l);
  if (!l.alive) return;
  if (wasTeen && teen.age >= 18 && teen.alive) {
    teen.job = 'Studium / Berufseinstieg';
    teen.income = salary(l, rand(28000, 48000));
  }
  if (expecting && l.age >= expecting.dueAge && l.age >= 18) {
    const coParent = l.family.find((p) => p.id === expecting.partner && p.age >= 18);
    const pregnantAlive = expecting.pregnant === 'self' ? l.alive : coParent?.alive;
    if (!pregnantAlive) {
      l.pregnancy = null;
      l.familyPlanningHistory.push({
        age: l.age,
        outcome: 'Schwangerschaft beendet',
        partner: expecting.partner,
      });
      return;
    }
    const sex = expecting.gender === 'random' ? pick(['m', 'w']) : expecting.gender;
    const last = l.name.split(' ').pop();
    const name = expecting.plannedName ? expecting.plannedName + ' ' + last : makeName(l.country, sex, last);
    const p = person(l, 'child', sex, 0, name, 0, {
      relation: 95,
      health: 96,
      income: 0,
      job: 'Baby',
      coParent: expecting.partner,
    });
    l.family.push(p);
    const fee = price(l, 750);
    spend(l, fee, 'Erstausstattung Baby');
    settleShortfallV11(l);
    l.happy = clamp(l.happy + 12);
    l.used.child = 1;
    l.pregnancy = null;
    l.familyPlanningHistory.push({ age: l.age, outcome: 'Geburt', child: p.id, partner: expecting.partner });
    addLog(
      l,
      'Euer Kind ' + p.name + ' ist geboren! Erstausstattung: ' + money(l, fee) + '.',
      'Familie',
      'good',
    );
    if (opts.events !== false) {
      const prev = [l.event, ...l.eventQueue].filter(Boolean);
      l.event = milestoneNotice(
        'Familie',
        '🍼',
        'Willkommen, ' + p.name + '!',
        'Euer neues Familienmitglied ist geboren.',
        [
          ['Name', p.name],
          ['Alter', '0 Jahre'],
          ['Erstausstattung', money(l, fee)],
        ],
      );
      l.eventQueue = prev;
    }
  }
};
const priorNextR = nextYear;
nextYear = function () {
  if (s?.pregnancy?.state === 'decision' && s.age >= 18) {
    pregnancyDecisionModal();
    return;
  }
  priorNextR();
};
