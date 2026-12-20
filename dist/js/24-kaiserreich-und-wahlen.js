/* Fictional German federation of 16 elective kingdoms. No claim about present-day German law or historical finances. */
const KINGDOMS16 = [
  ['BW', 'Baden-Württemberg', 'Stuttgart', 'Freiburg', 'Karlsruhe', 'Mannheim', 'Heidelberg', 'Ulm'],
  ['BY', 'Bayern', 'München', 'Nürnberg', 'Augsburg', 'Regensburg', 'Würzburg', 'Passau'],
  ['BE', 'Berlin', 'Berlin'],
  ['BB', 'Brandenburg', 'Potsdam', 'Cottbus', 'Brandenburg an der Havel'],
  ['HB', 'Bremen', 'Bremen', 'Bremerhaven'],
  ['HH', 'Hamburg', 'Hamburg'],
  ['HE', 'Hessen', 'Wiesbaden', 'Frankfurt am Main', 'Kassel', 'Darmstadt'],
  ['MV', 'Mecklenburg-Vorpommern', 'Schwerin', 'Rostock', 'Greifswald', 'Stralsund'],
  ['NI', 'Niedersachsen', 'Hannover', 'Braunschweig', 'Göttingen', 'Oldenburg', 'Osnabrück'],
  ['NW', 'Nordrhein-Westfalen', 'Düsseldorf', 'Köln', 'Dortmund', 'Essen', 'Bonn', 'Münster', 'Aachen'],
  ['RP', 'Rheinland-Pfalz', 'Mainz', 'Trier', 'Koblenz', 'Ludwigshafen'],
  ['SL', 'Saarland', 'Saarbrücken'],
  ['SN', 'Sachsen', 'Dresden', 'Leipzig', 'Chemnitz'],
  [
    'ST',
    'Sachsen-Anhalt',
    'Magdeburg',
    'Quedlinburg',
    'Halle (Saale)',
    'Stendal',
    'Halberstadt',
    'Wernigerode',
    'Dessau-Roßlau',
  ],
  ['SH', 'Schleswig-Holstein', 'Kiel', 'Lübeck', 'Flensburg'],
  ['TH', 'Thüringen', 'Erfurt', 'Weimar', 'Jena', 'Gera'],
];
const land16 = (k) => KINGDOMS16.find((x) => x[0] === k);
const landName16 = (k) => land16(k)?.[1] || 'Deutschland';
const cityKey16 = (city) =>
  KINGDOMS16.find((x) =>
    x.slice(2).some(
      (c) =>
        c.toLocaleLowerCase('de-DE') ===
        String(city || '')
          .trim()
          .toLocaleLowerCase('de-DE'),
    ),
  )?.[0] || null;
COUNTRIES.DE.cities = [...new Set([...COUNTRIES.DE.cities, ...KINGDOMS16.flatMap((x) => x.slice(2))])];
const region16 = (l) =>
  l?.royal?.imperial?.state || l?.royal?.region16 || (l?.country === 'DE' ? cityKey16(l.city) : null);
const localTitle16 = (rank, g, k) => nobleTitle(rank, g) + (k ? ' von ' + landName16(k) : '');
const emperorTitle16 = (g) => (g === 'w' ? 'Kaiserin' : g === 'x' ? 'Kaiserliche Majestät' : 'Kaiser');
const emperor16 = (l) => !!(l?.royal?.imperial?.emperor?.player && l.alive);
const imperialAward16 = 100000000,
  imperialAnnual16 = 100000000;
let imperialMode16 = null,
  imperialCreating16 = false;
const landOptions16 = (k) =>
  KINGDOMS16.map(
    ([v, n, c]) =>
      '<option value="' + v + '"' + checked(v === k) + '>' + esc(n) + ' · ' + esc(c) + '</option>',
  ).join('');
const baseSetup16 = setup;
setup = function () {
  baseSetup16();
  const mode = $('#lifeMode'),
    form = $('#start-form');
  if (!mode?.insertAdjacentHTML || !form) return;
  mode.insertAdjacentHTML(
    'beforeend',
    '<option value="imperial">👑 Kaiserwahl – 16 deutsche Königreiche</option>',
  );
  mode
    .closest?.('.field')
    ?.insertAdjacentHTML(
      'afterend',
      '<div class="field" id="imperialLandField" hidden><label for="imperialLand">Dein Königreich</label><select id="imperialLand" onchange="imperialSetupLocation16()">' +
        landOptions16('ST') +
        '</select><p class="small">Einheitliches Startkapital: 200 Mio. € plus Bankguthaben und Schlösser.</p></div>',
    );
  const submit = form.onsubmit;
  form.onsubmit = function (e) {
    imperialMode16 = mode.value === 'imperial' ? $('#imperialLand')?.value || 'ST' : null;
    try {
      return submit.call(this, e);
    } finally {
      imperialMode16 = null;
    }
  };
};
function imperialSetupLocation16() {
  if ($('#lifeMode')?.value !== 'imperial') return;
  const k = land16($('#imperialLand')?.value) || land16('ST'),
    country = $('#country'),
    city = $('#city');
  if (country) {
    country.value = 'DE';
    country.disabled = true;
  }
  if (city) {
    city.innerHTML = k
      .slice(2)
      .map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>')
      .join('');
    city.value = k[2];
    city.disabled = false;
  }
  const cur = $('#currency');
  if (cur) cur.textContent = '(EUR)';
}
const baseSetupMode16 = royalSetupMode;
royalSetupMode = function () {
  const mode = $('#lifeMode')?.value,
    age = $('#age'),
    country = $('#country'),
    city = $('#city'),
    box = $('#imperialLandField'),
    hint = $('#royalSetupHint');
  baseSetupMode16();
  if (box) box.hidden = mode !== 'imperial';
  if (mode === 'imperial') {
    if (country && !country.disabled) {
      country.dataset.beforeImperial = country.value;
      if (city) city.dataset.beforeImperial = city.value;
    }
    imperialSetupLocation16();
    if (age?.options) {
      for (const x of age.options) x.disabled = Number(x.value) < 18;
      age.value = '18';
    }
    if (hint)
      hint.textContent =
        'Regiere eines von 16 Königreichen. Bei der Kaiserwahl hat jedes Land genau eine Stimme.';
  } else if (country?.disabled) {
    country.disabled = false;
    country.value = country.dataset.beforeImperial || 'DE';
    updateCities();
    if (city && [...city.options].some((x) => x.value === city.dataset.beforeImperial))
      city.value = city.dataset.beforeImperial;
  }
  const mini = document.querySelector('.appearance-launch .mini-portrait');
  if (mini)
    mini.innerHTML = portrait(setupAppearance, Math.max(0, Number(age?.value) || 0), setupCrownRankV14());
};
const baseSetupCrown16 = setupCrownRankV14;
setupCrownRankV14 = function () {
  return $('#lifeMode')?.value === 'imperial' ? 0 : baseSetupCrown16();
};
const baseFortune16 = royalStartingFortune;
royalStartingFortune = function (l) {
  if (!imperialCreating16) return baseFortune16(l);
  l.cash = 200000000;
  l.bank = 50000000;
  const estates = [0, 1, 2].map((i) => royalStartEstate(l, i));
  l.assets.push(...estates);
  const r = l.royal;
  r.residence = estates[0].name;
  r.startingFortune = {
    cash: l.cash,
    bank: l.bank,
    estates: 3,
    estateValue: estates.reduce((a, x) => a + x.value, 0),
    total: netWorth(l),
  };
  r.crownBudget = 90000000;
  r.crownAnnual = 40000000;
  r.crownHistory = [];
};
function rulerNpc16(k, age = rand(32, 69)) {
  const gender = pick(['m', 'w']);
  return {
    id: 'ruler-' + k + '-' + id(),
    name: makeName('DE', gender),
    gender,
    age,
    respect: rand(55, 84),
    royalRank: 0,
    alive: true,
  };
}
function playerRuler16(l) {
  return {
    id: 'ruler-player',
    name: l.name,
    gender: l.gender,
    age: l.age,
    respect: l.royal.respect,
    royalRank: 0,
    alive: l.alive,
  };
}
function initializePublic16(l) {
  const r = l.royal;
  if (!r) return;
  const value = clamp(Number(r.respect) || 70);
  r.public16 ??= { popularity: value, trust: value, press: value, history: [], years: [] };
}
function publicChange16(l, description, pop, trust, press) {
  if (!l.royal) return;
  initializePublic16(l);
  const a = l.royal.public16;
  a.popularity = clamp(a.popularity + pop);
  a.trust = clamp(a.trust + trust);
  a.press = clamp(a.press + press);
  l.royal.respect = Math.round((a.popularity + a.trust + a.press) / 3);
  a.history.unshift({ year: birthYear(l), description, pop, trust, press, score: l.royal.respect });
  a.history = a.history.slice(0, 70);
}
function regionalSync16(l) {
  const r = l.royal;
  if (!r) return;
  if (l.country === 'DE') r.region16 = r.imperial?.state || r.region16 || cityKey16(l.city);
  const k = region16(l);
  if (k) {
    for (const p of l.family)
      if (
        p.royalRank != null &&
        (['child', 'grandchild', 'sibling', 'mother', 'father', 'gmom', 'gdad'].includes(p.role) ||
          (p.id === l.partner && l.married))
      )
        p.region16 = k;
  }
  initializePublic16(l);
  const w = r.imperial;
  if (w && l.alive && r.rank === 0) w.rulers[w.state] = playerRuler16(l);
  if (emperor16(l)) {
    w.emperor.name = l.name;
    w.emperor.gender = l.gender;
  }
}
function imperialInit16(l, k) {
  if (!land16(k) || l.country !== 'DE' || l.royal?.rank !== 0 || l.age < 18 || l.royal.imperial) return false;
  const rulers = Object.fromEntries(KINGDOMS16.map(([k]) => [k, rulerNpc16(k)]));
  rulers[k] = playerRuler16(l);
  const other = pick(KINGDOMS16.filter((x) => x[0] !== k))[0];
  const p = rulers[other];
  p.age = rand(77, 88);
  l.royal.imperial = {
    state: k,
    rulers,
    emperor: {
      state: other,
      name: p.name,
      gender: p.gender,
      player: false,
      since: birthYear(l) - rand(5, 16),
      until: birthYear(l) + rand(1, 3),
    },
    election: null,
    history: [],
  };
  l.royal.region16 = k;
  regionalSync16(l);
  addLog(
    l,
    'Du bist ' +
      localTitle16(0, l.gender, k) +
      '. Im fiktiven Kaiserreich wählen alle 16 Landeskönige den Kaiser auf Lebenszeit.',
    'Kaiserreich',
    'good',
  );
  addLog(
    l,
    'Derzeit regiert ' +
      emperorTitle16(p.gender) +
      ' ' +
      p.name +
      ' aus ' +
      landName16(other) +
      '. Nach seinem Tod findet die nächste Kaiserwahl statt.',
    'Kaiserreich',
  );
  return true;
}
const baseLife16 = newLife;
newLife = function (cfg) {
  const k = cfg.imperialState || imperialMode16;
  let l;
  if (land16(k)) {
    imperialCreating16 = true;
    try {
      const choices = land16(k).slice(2);
      l = baseLife16({
        ...cfg,
        royalMode: 'monarch',
        age: Math.max(18, Number(cfg.age) || 0),
        country: 'DE',
        city: choices.includes(cfg.city) ? cfg.city : choices[0],
      });
    } finally {
      imperialCreating16 = false;
    }
    imperialInit16(l, k);
    const log = l.log.find((x) => x.text.startsWith('Dein ausgelostes Startvermögen:'));
    if (log) log.text = log.text.replace('Dein ausgelostes Startvermögen:', 'Einheitliches Startvermögen:');
  } else l = baseLife16(cfg);
  if (l.royal) {
    regionalSync16(l);
    const entry = l.log.find((x) => x.text.includes('Dein Titel:'));
    if (entry) entry.text = entry.text.split('Dein Titel:')[0] + 'Dein Titel: ' + royalTitle(l) + '.';
  }
  return l;
};
const baseEnsure16 = ensureLife;
ensureLife = function (l) {
  baseEnsure16(l);
  if (l?.royal) regionalSync16(l);
};
const baseTitle16 = royalTitle;
royalTitle = function (l) {
  const k = region16(l);
  if (!k) return baseTitle16(l);
  const t = localTitle16(l.royal.rank, l.gender, k);
  return emperor16(l) ? emperorTitle16(l.gender) + ' von Deutschland · ' + t : t;
};
const baseRole16 = role;
role = function (p) {
  const label = baseRole16(p);
  return p.region16 && p.royalRank != null ? label + ' von ' + landName16(p.region16) : label;
};
const baseDuty16 = royalDuty;
royalDuty = function (i) {
  const before = s?.used?.['royalDuty' + i];
  baseDuty16(i);
  if (s?.royal && !before && s.used['royalDuty' + i]) {
    const n = DUTIES_V12[i][2];
    publicChange16(s, DUTIES_V12[i][0], Math.max(2, n), Math.ceil(n * 0.7), Math.ceil(n * 0.5));
    finish();
  }
};
const basePolicy16 = royalPolicyApply;
royalPolicyApply = function (i) {
  const before = s?.used?.royalPolicy;
  basePolicy16(i);
  if (s?.royal && !before && s.used.royalPolicy) {
    publicChange16(s, 'Öffentliches Projekt beschlossen', 4, 7, 3);
    finish();
  }
};
const baseEstate16 = royalEstateApply;
royalEstateApply = function (i) {
  const before = s?.used?.royalEstate;
  baseEstate16(i);
  if (s?.royal && !before && s.used.royalEstate) {
    publicChange16(s, 'Adelsprojekt gefördert', 5, 5, 3);
    finish();
  }
};
const baseCoronate16 = royalCoronateV14;
royalCoronateV14 = function (i) {
  const before = s?.royal?.coronation14;
  baseCoronate16(i);
  if (s?.royal && !before && s.royal.coronation14) {
    publicChange16(s, 'Krönungsfeier', 5, 3, 7);
    finish();
  }
};
const PUBLIC_CASES16 = [
  [
    'Eine Zeitung fragt nach den Kosten deines Hofes.',
    [
      ['Ausgaben transparent erklären', 3, 8, 6],
      ['Eine kurze sachliche Antwort geben', 1, 3, 2],
      ['Die Frage unbeantwortet lassen', -2, -6, -5],
    ],
  ],
  [
    'Bürgerinnen und Bürger wünschen sich mehr Kontakt zum Königshaus.',
    [
      ['Eine öffentliche Bürgersprechstunde anbieten', 8, 5, 4],
      ['Einen öffentlichen Brief schreiben', 3, 3, 2],
      ['Das Anliegen ignorieren', -6, -3, -4],
    ],
  ],
  [
    'Ein örtlicher Verein bittet dich um Unterstützung.',
    [
      ['Den Verein persönlich besuchen', 7, 4, 5],
      ['Eine ermutigende Nachricht senden', 3, 2, 2],
      ['Das Thema öffentlich abwerten', -8, -4, -7],
    ],
  ],
];
function publicModal16() {
  const a = s.royal?.public16;
  if (!a) return;
  modal(
    'Öffentliches Ansehen',
    simpleMetrics([
      ['Beliebtheit bei Bürgern', a.popularity + ' %'],
      ['Vertrauen', a.trust + ' %'],
      ['Medienbild', a.press + ' %'],
      ['Gesamtansehen', s.royal.respect + ' %'],
    ]) +
      '<p>Besuche, gemeinnützige Projekte und glaubwürdige Antworten verbessern dein Ansehen. Wer öffentliche Pflichten vernachlässigt, verliert langfristig Vertrauen. Das Gesamtansehen beeinflusst die Kaiserwahl.</p>' +
      (s.age >= 14
        ? simpleGroup(
            'Öffentlichkeit',
            simpleItem(
              '🎤',
              'Bürgerdialog & Presse',
              'Einmal pro Jahr auf ein öffentliches Anliegen reagieren',
              'publicCaseModal16()',
              !!s.used.public16,
            ),
          )
        : '') +
      (a.history.length
        ? simpleGroup(
            'Letzte Veränderungen',
            a.history
              .slice(0, 8)
              .map(
                (x) =>
                  '<div class="imperial-history16"><b>' +
                  esc(x.description) +
                  '</b><small>' +
                  x.year +
                  ' · Ansehen danach: ' +
                  x.score +
                  ' %</small></div>',
              ),
          )
        : '') +
      btn('Schließen', 'closeModal()'),
  );
}
function publicCaseModal16() {
  if (!s?.alive || !s.royal || s.age < 14 || s.used.public16) return;
  const i =
    s.royal.public16.caseAge === s.age ? s.royal.public16.caseIndex : rand(0, PUBLIC_CASES16.length - 1);
  s.royal.public16.caseAge = s.age;
  s.royal.public16.caseIndex = i;
  save();
  const c = PUBLIC_CASES16[i];
  modal(
    'Öffentliches Anliegen',
    '<h3>' +
      esc(c[0]) +
      '</h3>' +
      c[1]
        .map(
          (x, j) =>
            '<button class="option" onclick="publicAnswer16(' + i + ',' + j + ')">' + esc(x[0]) + '</button>',
        )
        .join(''),
  );
}
function publicAnswer16(i, j) {
  const x = PUBLIC_CASES16[i]?.[1]?.[j],
    a = s?.royal?.public16;
  if (!x || !a || !s.alive || s.age < 14 || s.used.public16 || a.caseAge !== s.age || a.caseIndex !== i)
    return;
  s.used.public16 = 1;
  publicChange16(s, x[0], x[1], x[2], x[3]);
  addLog(
    s,
    'Öffentlichkeit: ' + x[0] + '. Dein Ansehen liegt bei ' + s.royal.respect + ' %.',
    'Königshaus',
    x[2] >= 0 ? 'good' : 'bad',
  );
  forceClose();
  finish('Deine öffentliche Wahrnehmung hat sich verändert.');
}
const electionQuestions16 = [
  [
    'Sollen alle Königreiche das gleiche Stimmrecht behalten?',
    [
      ['Ja, jedes hat eine Stimme.', 3],
      ['Nur große Königreiche sollen entscheiden.', 0],
      ['Ein zusätzlicher beratender Rat wäre sinnvoll.', 2],
    ],
  ],
  [
    'Eine schwere Überschwemmung trifft mehrere Regionen. Wie hilfst du?',
    [
      ['Jedes Land muss alleine zahlen.', 0],
      ['Gemeinsamer Hilfsfonds für betroffene Regionen.', 3],
      ['Ich koordiniere freiwillige Spenden.', 2],
    ],
  ],
  [
    'Wie stärkst du die Wirtschaft des Reichs?',
    [
      ['Vor allem mein eigenes Land fördern.', 0],
      ['Gemeinsam Infrastruktur und Bildung finanzieren.', 3],
      ['Keine gemeinsamen Projekte.', 1],
    ],
  ],
  [
    'Zwei Königreiche streiten. Wie schlichtest du?',
    [
      ['Ich entscheide allein zugunsten eines Landes.', 0],
      ['Vermitteln und einen neutralen Rat anhören.', 3],
      ['Ich biete Hilfe an, lasse ihnen aber die Entscheidung.', 2],
    ],
  ],
];
function electionCandidate16(l, k) {
  const w = l.royal.imperial,
    player = k === w.state && l.alive && l.royal.rank === 0,
    p = player ? playerRuler16(l) : w.rulers[k];
  return { state: k, name: p.name, gender: p.gender, respect: p.respect, player };
}
function openElection16(l, reason) {
  const w = l.royal.imperial;
  if (w.emperor || w.election) return;
  const pool = KINGDOMS16.map((x) => x[0]).filter((k) => k !== w.state);
  const opponents = Array.from({ length: 2 }, () => pool.splice(rand(0, pool.length - 1), 1)[0]);
  w.election = {
    year: birthYear(l),
    reason,
    phase: 'nomination',
    opponents,
    candidates: [],
    answers: [],
    question: 0,
  };
  addLog(
    l,
    'Die 16 Königreiche versammeln sich zur Kaiserwahl. Zwei Kandidaten treten gegeneinander an.',
    'Kaiserreich',
    'good',
  );
}
function nominate16(l, run) {
  const w = l.royal.imperial,
    e = w.election;
  if (e?.phase !== 'nomination' || (run && (!l.alive || l.age < 18 || l.royal.rank !== 0))) return false;
  e.candidates = (run ? [w.state, e.opponents[0]] : e.opponents).map((k) => electionCandidate16(l, k));
  e.phase = run ? 'questions' : 'ballot';
  return true;
}
function finishElection16(l, ballot = null) {
  const w = l.royal.imperial,
    e = w.election;
  if (
    !e ||
    e.candidates.length !== 2 ||
    (e.phase === 'questions' && e.question !== electionQuestions16.length) ||
    !['questions', 'ballot'].includes(e.phase)
  )
    return null;
  const pair = e.candidates,
    answers = e.answers.reduce((n, a) => n + a, 0),
    scores = pair.map((p) =>
      p.player ? (p.respect - 65) * 0.34 + answers * 2.7 - 12 : (p.respect - 65) * 0.27 + rand(0, 12),
    );
  const votes = KINGDOMS16.map(([k]) => {
    const own = pair.findIndex((p) => p.state === k);
    if (own >= 0) return { state: k, vote: own, forced: true, margin: 999 };
    if (k === w.state && l.alive && l.age >= 18 && l.royal.rank === 0 && [0, 1].includes(ballot))
      return { state: k, vote: ballot, forced: true, margin: 999 };
    const d = l.royal.diplomacy19?.[k],
      bias = d ? (d.relation - 50) * 0.32 + (d.allied ? 9 : 0) + (d.union19 ? 4 : 0) : 0;
    const m = scores[0] - scores[1] + (pair[0].player ? bias : pair[1].player ? -bias : 0) + rand(-26, 26);
    return { state: k, vote: m >= 0 ? 0 : 1, forced: false, margin: Math.abs(m) };
  });
  const tally = () => [votes.filter((x) => x.vote === 0).length, votes.filter((x) => x.vote === 1).length];
  const first = tally();
  let runoff = null;
  if (first[0] === first[1]) {
    const swing = votes.filter((x) => !x.forced).sort((a, b) => a.margin - b.margin)[0];
    if (swing) {
      swing.vote = 1 - swing.vote;
      runoff = swing.state;
    }
  }
  const count = tally(),
    winner = count[0] > count[1] ? 0 : 1,
    c = pair[winner],
    rec = {
      year: e.year,
      candidates: pair,
      votes: votes.map(({ state, vote }) => ({ state, vote })),
      first,
      count,
      winner,
      runoff,
      reason: e.reason,
    };
  w.history.push(rec);
  w.history = w.history.slice(-40);
  w.election = null;
  w.emperor = {
    state: c.state,
    name: c.name,
    gender: c.gender,
    player: c.player && l.alive,
    since: birthYear(l),
    until: c.player && l.alive ? null : birthYear(l) + rand(5, 16),
  };
  if (w.emperor.player) {
    earn(l, imperialAward16, 'Einmalige Kaiserwahl-Zuwendung');
    l.royal.address = 'Eure Kaiserliche Majestät';
    publicChange16(l, 'Kaiserwahl gewonnen', 8, 8, 8);
    l.happy = clamp(l.happy + 8);
    addLog(
      l,
      'Du wurdest mit ' +
        count[winner] +
        ' von 16 Stimmen zum ' +
        emperorTitle16(l.gender) +
        ' gewählt! Einmalig ' +
        money(l, imperialAward16) +
        ' und jährlich ' +
        money(l, imperialAnnual16) +
        ' zusätzlich.',
      'Kaiserreich',
      'good',
    );
  } else
    addLog(
      l,
      emperorTitle16(c.gender) +
        ' ' +
        c.name +
        ' aus ' +
        landName16(c.state) +
        ' gewinnt mit ' +
        count[winner] +
        ' von 16 Stimmen.',
      'Kaiserreich',
    );
  const h = l.history.at(-1);
  if (h?.age === l.age) {
    h.cash = l.cash;
    h.wealth = netWorth(l);
  }
  return rec;
}
function automaticElection16(l, reason) {
  const w = l.royal.imperial;
  if (w.emperor) return;
  w.election = null;
  openElection16(l, reason);
  nominate16(l, false);
  finishElection16(l);
}
function endReign16(l) {
  const w = l.royal.imperial,
    old = w.emperor;
  if (!old) return;
  w.emperor = null;
  if (old.player)
    addLog(
      l,
      'Mit deinem Tod endet deine Kaiserwürde. Sie wird nicht vererbt; die 16 Königreiche wählen neu.',
      'Kaiserreich',
    );
  else {
    addLog(
      l,
      emperorTitle16(old.gender) + ' ' + old.name + ' ist verstorben. Eine Kaiserwahl wird einberufen.',
      'Kaiserreich',
    );
    w.rulers[old.state] = rulerNpc16(old.state, rand(24, 56));
  }
}
const yearBase16 = yearAdvance;
yearAdvance = function (l, opts) {
  const age = l.age,
    wasEmperor = emperor16(l),
    oldRespect = l.royal?.respect,
    participated = Object.keys(l.used || {}).some(
      (k) =>
        (k.startsWith('royalDuty') || ['royalPolicy', 'royalEstate', 'public16'].includes(k)) && l.used[k],
    );
  yearBase16(l, opts);
  if (!l.royal || l.age === age) return;
  const r = l.royal,
    w = r.imperial;
  if (l.alive) {
    regionalSync16(l);
    const delta = r.respect - oldRespect;
    if (delta) publicChange16(l, 'Entwicklung im Jahresverlauf', delta, delta, delta);
    if (age >= 14 && !participated) {
      publicChange16(l, 'Wenig öffentliche Präsenz', -3, -2, -2);
      addLog(
        l,
        'Du warst wenig in der Öffentlichkeit präsent. Dein Ansehen ist leicht gesunken.',
        'Königshaus',
      );
    }
    const a = r.public16;
    a.years.push({ year: birthYear(l), score: r.respect });
    a.years = a.years.slice(-50);
  }
  if (!w) return;
  for (const k of Object.keys(w.rulers))
    if (k !== w.state || r.rank !== 0) {
      w.rulers[k].age++;
      if (w.rulers[k].age >= 95 && k !== w.emperor?.state) w.rulers[k] = rulerNpc16(k, rand(24, 56));
    }
  if (!l.alive) {
    if (r.rank === 0) {
      const h = royalHeir(l);
      w.rulers[w.state] = h
        ? { id: h.id, name: h.name, gender: h.gender, age: h.age, respect: 65, royalRank: 0, alive: true }
        : rulerNpc16(w.state);
    }
    if (w.emperor?.player) endReign16(l);
    if (!w.emperor) automaticElection16(l, 'Neuwahl nach dem Tod');
    return;
  }
  if (wasEmperor) {
    earn(l, imperialAnnual16, 'Kaiserliche Jahreszuwendung');
    addLog(
      l,
      'Als ' + emperorTitle16(l.gender) + ' erhältst du zusätzlich ' + money(l, imperialAnnual16) + '.',
      'Kaiserreich',
      'good',
    );
  }
  if (w.emperor && !w.emperor.player && birthYear(l) >= w.emperor.until) {
    endReign16(l);
    if (r.rank === 0 && l.age >= 18) openElection16(l, 'Tod des amtierenden Kaisers');
    else automaticElection16(l, 'Tod des amtierenden Kaisers');
  }
  if (!w.emperor && !w.election) automaticElection16(l, 'Neuwahl');
  const h = l.history.at(-1);
  if (h?.age === l.age) {
    h.cash = l.cash;
    h.wealth = netWorth(l);
  }
};
const financeBase16 = financeSnapshot;
financeSnapshot = function (l) {
  const f = financeBase16(l);
  if (emperor16(l)) {
    f.gross += imperialAnnual16;
    f.net += imperialAnnual16;
  }
  return f;
};
const continueBase16 = continueChild;
continueChild = function (pid) {
  const old = s,
    r = old?.royal,
    w = r?.imperial;
  if (!r || old.alive) return continueBase16(pid);
  if (w?.emperor?.player) {
    endReign16(old);
    automaticElection16(old, 'Neuwahl nach dem Tod des Kaisers');
  }
  continueBase16(pid);
  if (s === old || !s.royal) return;
  s.royal.region16 = region16(old);
  if (w) {
    s.royal.imperial = JSON.parse(JSON.stringify(w));
    if (s.royal.imperial.emperor) s.royal.imperial.emperor.player = false;
  }
  regionalSync16(s);
  if (w)
    addLog(
      s,
      'Du spielst als ' + royalTitle(s) + ' weiter. Die Kaiserwürde wurde nicht vererbt.',
      'Kaiserreich',
      'good',
    );
  finish();
};
function imperialActivateModal16() {
  if (!s?.alive || s.country !== 'DE' || s.royal?.rank !== 0 || s.age < 18 || s.royal.imperial) return;
  modal(
    'Kaiserwahl-Modus',
    '<p>Du kannst mit deinem bestehenden Königreich der fiktiven Wahlmonarchie beitreten. Dein Vermögen, deine Familie und deine Schlösser bleiben erhalten.</p><div class="field"><label for="activateKingdom16">Dein Königreich</label><select id="activateKingdom16">' +
      landOptions16(region16(s) || 'ST') +
      '</select></div>' +
      btn('Königreich bestätigen', 'imperialActivate16()', 'primary') +
      btn('Abbrechen', 'closeModal()'),
  );
}
function imperialActivate16() {
  const k = $('#activateKingdom16')?.value;
  if (!s?.alive || !imperialInit16(s, k)) return;
  forceClose();
  finish('Kaiserwahl-Modus aktiviert.');
}
function rulersModal16() {
  const w = s.royal?.imperial;
  if (!w) return;
  modal(
    'Versammlung der 16 Könige',
    '<p>Jedes Königreich hat bei der Kaiserwahl genau eine Stimme.</p>' +
      simpleGroup(
        '',
        KINGDOMS16.map(([k, n]) => {
          const p = w.rulers[k];
          return (
            '<div class="imperial-ruler16"><span class="relationship-avatar">' +
            portraitFor(p) +
            '</span><div><b>' +
            esc(n) +
            '</b><small>' +
            esc(localTitle16(0, p.gender, k) + ' · ' + p.name) +
            '</small></div>' +
            (w.emperor?.state === k
              ? '<span class="pill gold">' + esc(emperorTitle16(w.emperor.gender)) + '</span>'
              : k === w.state && s.royal.rank === 0
                ? '<span class="pill">Du</span>'
                : '') +
            '</div>'
          );
        }),
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
function electionModal16() {
  const w = s?.royal?.imperial,
    e = w?.election;
  if (!e || !s.alive) return;
  if (e.phase === 'nomination') {
    const p = w.rulers[e.opponents[0]];
    modal(
      'Kaiserwahl · ' + e.year,
      '<p>' +
        esc(e.reason) +
        '. Möchtest du kandidieren?</p><div class="imperial-ruler16"><span class="relationship-avatar">' +
        portraitFor(p) +
        '</span><div><b>' +
        esc(p.name) +
        '</b><small>Gegenkandidat: ' +
        esc(localTitle16(0, p.gender, e.opponents[0])) +
        '</small></div></div><div class="button-row">' +
        btn(
          'Als Kaiser kandidieren',
          'chooseNomination16(true)',
          'primary',
          s.age < 18 || s.royal.rank !== 0,
        ) +
        btn('Nicht kandidieren', 'chooseNomination16(false)') +
        '</div>',
    );
    return;
  }
  if (e.phase === 'questions') {
    const q = electionQuestions16[e.question];
    if (!q) {
      revealElection16();
      return;
    }
    modal(
      'Kaiserwahl · Frage ' + (e.question + 1) + ' / ' + electionQuestions16.length,
      '<p>Deine Antworten beeinflussen die Stimmen der anderen Königreiche.</p><h3>' +
        esc(q[0]) +
        '</h3>' +
        q[1]
          .map(
            (a, i) =>
              '<button class="option" onclick="answerElection16(' + i + ')">' + esc(a[0]) + '</button>',
          )
          .join(''),
    );
    return;
  }
  if (e.phase === 'ballot')
    modal(
      'Deine Stimme',
      '<p>Wähle einen der beiden Kandidaten.</p>' +
        simpleGroup(
          'Kandidaten',
          e.candidates.map((c, i) =>
            simpleItem('👑', c.name, localTitle16(0, c.gender, c.state), 'castElection16(' + i + ')'),
          ),
        ),
    );
}
function chooseNomination16(run) {
  if (!s?.alive || !s.royal?.imperial || !nominate16(s, run)) return;
  save();
  electionModal16();
}
function answerElection16(i) {
  const e = s?.royal?.imperial?.election,
    q = e && electionQuestions16[e.question];
  if (!s?.alive || e?.phase !== 'questions' || !q?.[1]?.[i]) return;
  e.answers.push(q[1][i][1]);
  e.question++;
  save();
  electionModal16();
}
function revealElection16() {
  if (!s?.alive) return;
  const result = finishElection16(s);
  if (!result) return;
  forceClose();
  finish();
  electionResult16(s.royal.imperial.history.length - 1);
}
function castElection16(i) {
  if (!s?.alive || ![0, 1].includes(i) || s.royal?.imperial?.election?.phase !== 'ballot') return;
  const rec = finishElection16(s, i);
  if (rec) {
    forceClose();
    finish();
    electionResult16(s.royal.imperial.history.length - 1);
  }
}
function electionResult16(i) {
  const rec = s.royal?.imperial?.history[i];
  if (!rec) return;
  const w = rec.candidates[rec.winner];
  modal(
    'Wahlergebnis · ' + rec.year,
    '<div class="imperial-victory16"><span>👑</span><h2>' +
      esc(emperorTitle16(w.gender) + ' ' + w.name) +
      '</h2><p>' +
      esc(landName16(w.state)) +
      ' · ' +
      rec.count[rec.winner] +
      ' von 16 Stimmen</p></div>' +
      rec.candidates
        .map(
          (c, j) =>
            '<div class="imperial-tally16"><b>' +
            esc(landName16(c.state) + ' · ' + c.name) +
            '</b><strong>' +
            rec.count[j] +
            ' / 16</strong></div><div class="progress color-meter ' +
            (j === rec.winner ? 'green' : '') +
            '"><i style="width:' +
            (rec.count[j] / 16) * 100 +
            '%"></i></div>',
        )
        .join('') +
      (rec.runoff
        ? '<p class="small">Erster Wahlgang: 8 zu 8. In der Stichwahl wechselte ' +
          esc(landName16(rec.runoff)) +
          ' die Stimme.</p>'
        : '') +
      (w.player
        ? '<p class="imperial-prize16">Einmalige Zuwendung: ' +
          fmt(imperialAward16) +
          ' · jährlich zusätzlich ' +
          fmt(imperialAnnual16) +
          '</p>'
        : '') +
      '<h3>Stimmen der Königreiche</h3><div class="imperial-votes16">' +
      rec.votes
        .map(
          (v) =>
            '<div><span>' +
            esc(landName16(v.state)) +
            '</span><b>' +
            esc(landName16(rec.candidates[v.vote].state)) +
            '</b></div>',
        )
        .join('') +
      '</div>' +
      btn('Schließen', 'closeModal()', 'primary'),
  );
}
function electionHistory16() {
  const w = s.royal?.imperial;
  if (!w) return;
  modal(
    'Wahlgeschichte',
    w.history.length
      ? simpleGroup(
          '',
          w.history
            .map((r, i) =>
              simpleItem(
                '🗳️',
                String(r.year),
                emperorTitle16(r.candidates[r.winner].gender) +
                  ' ' +
                  r.candidates[r.winner].name +
                  ' · ' +
                  r.count[r.winner] +
                  ' Stimmen',
                'electionResult16(' + i + ')',
              ),
            )
            .reverse(),
        )
      : '<p>Die erste Wahl hat noch nicht stattgefunden.</p>',
  );
}
function imperialPanel16() {
  const w = s.royal.imperial;
  if (!w)
    return s.country === 'DE' && s.royal.rank === 0 && s.age >= 18
      ? simpleGroup(
          'Kaiserreich',
          simpleItem(
            '🗳️',
            'Kaiserwahl-Modus',
            'Dein bestehendes Königreich beitreten lassen',
            'imperialActivateModal16()',
          ),
        )
      : '';
  const em = w.emperor,
    own = emperor16(s);
  return (
    '<section class="imperial-panel16"><h2>👑 Deutsches Kaiserreich</h2><p class="small">Fiktive Wahlmonarchie · ' +
    esc(landName16(w.state)) +
    '</p>' +
    simpleMetrics([
      [
        'Staatsoberhaupt',
        em
          ? own
            ? 'Du · ' + emperorTitle16(s.gender)
            : emperorTitle16(em.gender) + ' ' + em.name
          : 'Kaiserwahl läuft',
      ],
      ['Wahlstimmen', '16 · eine je Königreich'],
      ['Dein Königreich', landName16(w.state)],
      ['Kaiserliche Zuwendung', own ? fmt(imperialAnnual16) + ' / Jahr' : 'Auf Lebenszeit gewählt'],
    ]) +
    (w.election
      ? '<button class="primary imperial-action16" onclick="electionModal16()">🗳️ Zur Kaiserwahl</button>'
      : '<p class="small">' +
        (own
          ? 'Deine Kaiserwürde ist nicht erblich.'
          : 'Die nächste Wahl findet nach dem Tod des Kaisers statt.') +
        '</p>') +
    simpleGroup('', [
      simpleItem('👑', 'Versammlung der Könige', 'Alle 16 Königreiche und ihre Herrscher', 'rulersModal16()'),
      simpleItem('📜', 'Wahlgeschichte', w.history.length + ' abgeschlossene Wahlen', 'electionHistory16()'),
    ]) +
    '</section>'
  );
}
const pageBase16 = royalPageV12;
royalPageV12 = function () {
  regionalSync16(s);
  const k = region16(s),
    a = s.royal.public16,
    html = pageBase16();
  const publicRow = simpleGroup(
    'Öffentliche Wahrnehmung',
    simpleItem(
      '📊',
      'Ansehen & Bevölkerung',
      'Beliebtheit ' + a.popularity + ' % · Vertrauen ' + a.trust + ' % · Medienbild ' + a.press + ' %',
      'publicModal16()',
    ),
  );
  return html.replace('</header>', '</header>' + imperialPanel16() + publicRow);
};
const homeBase16 = simpleHome;
simpleHome = function () {
  const html = homeBase16();
  return s.royal?.imperial?.election
    ? html.replace(
        '</header>',
        '</header>' +
          simpleGroup(
            'Kaiserwahl',
            simpleItem(
              '🗳️',
              'Die Könige sind versammelt',
              'Nimm an der Kaiserwahl teil',
              'electionModal16()',
            ),
          ),
      )
    : html;
};
const nextBase16 = nextYear;
nextYear = function () {
  if (s?.alive && !s.event && s.royal?.imperial?.election) {
    electionModal16();
    return;
  }
  return nextBase16();
};
const successionBase16 = royalSuccessionModal;
royalSuccessionModal = function () {
  const w = s.royal?.imperial;
  if (!w) return successionBase16();
  const h = royalHeir(s);
  modal(
    'Thronfolge & Kaiserwürde',
    '<p>Die regionale Krone bleibt in deiner Familie. Die Kaiserwürde wird dagegen gewählt und niemals vererbt.</p>' +
      simpleMetrics([
        ['Königreich', landName16(w.state)],
        ['Dein Titel', royalTitle(s)],
        ['Ältestes lebendes Kind', h ? h.name : 'Keines'],
        ['Kaiserwahl', '16 Königreiche'],
      ]) +
      '<p>Deine Kinder sind Prinzen und Prinzessinnen. Das älteste lebende Kind kann nach deinem Tod die Landeskönigswürde erben. Der neue Kaiser wird separat gewählt.</p>' +
      btn('Schließen', 'closeModal()', 'primary'),
  );
};
