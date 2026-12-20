/* Version 25 · Etappe 4: Politik und Königshaus
   - Regierung und Opposition: Nach jeder Sitzverteilung bildet sich eine Regierung (s.gov.govt25).
     Ist deine Partei nicht beteiligt, bist du in der Opposition: Anfragen, Gegenentwürfe, Misstrauensvotum.
   - Koalitionsverhandlungen: Partner stellen Forderungen (Gesetz + Ministerium). Zusagen landen im
     Koalitionsvertrag (s.gov.contract25); gebrochene Zusagen kosten Stabilität.
   - Regierungskrisen: Bei niedriger Stabilität beginnt eine Krise (s.gov.crisis25). Hält sie an, zerbricht
     die Koalition: Minderheitsregierung oder Neuwahl. Als Regierungschef: Vertrauensfrage, Minister entlassen.
   - Staatsbesuche im Ausland (l.visits25) für Monarchen, Kaiser und Regierungschefs, mit Gegenbesuchen.
     Die Gastländer sind historische Staaten der jeweiligen Epoche, dein eigenes Königshaus bleibt fiktiv.
   - Hofämter (royal.court25): einzelne Personen mit Können, Loyalität und Gehalt; manche nur in ihrer Zeit.
   - Regentschaft (royal.regency25): Minderjährige Monarchen regieren mit einem Regenten bis 18.
   - Abdankung zugunsten eines gewählten Kindes, mit Begründung; Thronverzicht für Thronfolger. */

// --- Politik: Parteien und Regierung ---
// Politische Ausrichtung 0 (links) … 1 (rechts); eigene Parteien liegen in der Mitte.
const PARTY_POS25 = { sb: 0.25, fp: 0.4, zg: 0.35, fm: 0.65, bu: 0.8 };
// Forderungen: Gesetz (Index in GAME_LAWS) und Ministerium (CABINET23).
const PARTY_WISH25 = {
  bu: [3, 'Inneres'],
  sb: [0, 'Bildung'],
  zg: [4, 'Gesundheit'],
  fm: [2, 'Wirtschaft'],
  fp: [1, 'Finanzen'],
};
const CRISIS_KINDS25 = [
  ['⚔️', 'Koalitionsstreit', 'Die Regierungsparteien streiten öffentlich über den Kurs.'],
  ['🕵️', 'Ministerskandal', 'Ein Regierungsmitglied gerät wegen einer Affäre unter Druck.'],
  ['💸', 'Haushaltskrise', 'Im Haushalt fehlt Geld. Die Partner können sich nicht einigen.'],
  ['📣', 'Proteste', 'Große Demonstrationen fordern einen Kurswechsel.'],
];
const partyPos25 = (id) => PARTY_POS25[id] ?? 0.5;
const partyName25 = (id) => PARTIES.find((p) => p.id === id)?.name || 'Unbekannte Partei';
const partyShort25 = (id) => PARTIES.find((p) => p.id === id)?.short || '?';
const seatSum25 = (seats, ids) => ids.reduce((n, id) => n + (seats[id] || 0), 0);
const headTitle25 = (l) => politicalRank(l, 5);
const polActive25 = (l) => l === s && !!l?.alive && l.politics?.rank >= 2 && !!l.politics.party && !!l.gov;

// Ensure a government exists for the current seat distribution.
const ensureSeatsBase25 = ensureSeats;
ensureSeats = function () {
  const before = s.gov.seats,
    seats = ensureSeatsBase25();
  if (seats !== before) {
    s.gov.govt25 = null;
    delete s.gov.talks25;
    delete s.gov.contract25;
    delete s.gov.crisis25;
    delete s.gov.minority25;
  }
  if (!s.gov.govt25) formGovernment25(s);
  return seats;
};

// The largest party forms a coalition with the closest partners. If that is your party and you
// lead it, you negotiate yourself (no government yet).
function formGovernment25(l, quiet = true) {
  const g = l.gov,
    seats = g.seats;
  if (!seats) return null;
  const order = Object.keys(seats).sort((a, b) => seats[b] - seats[a]),
    lead = order[0];
  if (l.politics.rank >= 4 && (g.coalition.length || lead === l.politics.party)) {
    g.govt25 = { parties: g.coalition.length ? [...g.coalition] : [], lead, player: true, since: eraYear(l) };
    if (!g.coalition.length) g.govt25.forming = true;
    return g.govt25;
  }
  const parties = [lead];
  const rest = order
    .slice(1)
    .sort((a, b) => Math.abs(partyPos25(a) - partyPos25(lead)) - Math.abs(partyPos25(b) - partyPos25(lead)));
  for (const id of rest) {
    if (seatSum25(seats, parties) >= 51) break;
    parties.push(id);
  }
  g.govt25 = {
    parties,
    lead,
    player: false,
    head: makeName(l.country, pick(['m', 'w'])),
    since: eraYear(l),
  };
  g.stability = clamp(80 - (parties.length - 1) * 10 + rand(-5, 5));
  if (!quiet)
    addLog(
      l,
      'Neue Regierung: ' +
        parties.map(partyShort25).join(' + ') +
        ' unter ' +
        g.govt25.head +
        '. ' +
        (parties.includes(l.politics.party)
          ? 'Deine Partei regiert mit.'
          : 'Deine Partei geht in die Opposition.'),
      'Politik',
    );
  return g.govt25;
}
const inGov25 = (l) => !!l.gov?.govt25?.parties.includes(l.politics.party);
const opposition25 = (l) => polActive25(l) && !!l.gov.govt25 && !l.gov.govt25.forming && !inGov25(l);
const playerLeads25 = (l) => polActive25(l) && l.politics.rank >= 4 && l.gov.coalition.length > 0;

// --- Koalitionsverhandlungen ---
function partnerWill25(l, id) {
  const seats = l.gov.seats,
    distance = Math.abs(partyPos25(id) - partyPos25(l.politics.party));
  return clamp(Math.round(70 - distance * 60 + (l.politics.support - 50) / 4 - (seats[id] || 0) / 5), 10, 90);
}
coalitionModal = function () {
  if (s.politics.rank < 4 || s.used.coalition) return;
  const seats = ensureSeats(),
    t = s.gov.talks25;
  if (t) return talksModal25();
  modal(
    'Koalitionsverhandlungen',
    '<p>Wähle Partner, mit denen du verhandeln möchtest. Zusammen braucht ihr mindestens 51 von 100 Sitzen.</p><p>Deine Partei: ' +
      seats[s.politics.party] +
      ' Sitze</p>' +
      PARTIES.filter((p) => p.id !== s.politics.party)
        .map(
          (p) =>
            '<label class="coalition-option"><input id="coal-' +
            p.id +
            '" type="checkbox"> ' +
            esc(p.name) +
            ' (' +
            (seats[p.id] || 0) +
            ' Sitze · Bereitschaft ' +
            partnerWill25(s, p.id) +
            ' %)</label>',
        )
        .join('') +
      btn('Verhandlungen beginnen', 'startTalks25()', 'primary') +
      btn('Abbrechen', 'closeModal()'),
  );
};
function startTalks25() {
  if (s.politics.rank < 4 || s.used.coalition) return;
  const seats = ensureSeats(),
    ids = PARTIES.filter((p) => p.id !== s.politics.party && $('#coal-' + p.id)?.checked).map((p) => p.id);
  if (!ids.length || seatSum25(seats, [s.politics.party, ...ids]) < 51) {
    toast('Es fehlen Sitze für die Mehrheit.');
    return;
  }
  s.gov.talks25 = {
    partners: ids.map((id) => {
      const wish = PARTY_WISH25[id] || [rand(0, GAME_LAWS.length - 1), pick(CABINET23)];
      return { id, will: partnerWill25(s, id), law: wish[0], ministry: wish[1], answer: null };
    }),
  };
  talksModal25();
}
function talksModal25() {
  const t = s.gov.talks25;
  if (!t) return;
  const open = t.partners.some((p) => p.answer === null);
  modal(
    'Koalitionsverhandlungen',
    '<p>Jede Partei stellt eine Forderung. Zusagen erhöhen ihre Bereitschaft, landen aber im Koalitionsvertrag und müssen eingelöst werden.</p>' +
      t.partners
        .map(
          (p, i) =>
            '<div class="detail-card talks25"><b>' +
            esc(partyName25(p.id)) +
            '</b><p class="small">Bereitschaft ' +
            talkWill25(p) +
            ' % · fordert: „' +
            esc(GAME_LAWS[p.law]) +
            '“ und das Ministerium ' +
            esc(p.ministry) +
            '</p>' +
            (p.answer === null
              ? btn('Zusagen', 'talkAnswer25(' + i + ',true)', 'primary') +
                btn('Ablehnen', 'talkAnswer25(' + i + ',false)', 'secondary')
              : '<p class="small">' + (p.answer ? '✅ Zugesagt' : '❌ Abgelehnt') + '</p>') +
            '</div>',
        )
        .join('') +
      btn('Koalitionsvertrag unterzeichnen', 'concludeTalks25()', 'primary', open) +
      btn('Verhandlungen abbrechen', 'cancelTalks25()', 'secondary'),
  );
}
const talkWill25 = (p) => clamp(p.will + (p.answer === true ? 25 : p.answer === false ? -20 : 0));
function talkAnswer25(i, yes) {
  const p = s.gov.talks25?.partners[i];
  if (!p || p.answer !== null) return;
  p.answer = !!yes;
  talksModal25();
}
function cancelTalks25() {
  delete s.gov.talks25;
  forceClose();
}
function concludeTalks25() {
  const t = s.gov.talks25;
  if (!t || s.used.coalition || t.partners.some((p) => p.answer === null)) return;
  const seats = ensureSeats(),
    yes = t.partners.filter((p) => talkWill25(p) >= 50),
    no = t.partners.filter((p) => talkWill25(p) < 50),
    ids = [s.politics.party, ...yes.map((p) => p.id)],
    total = seatSum25(seats, ids);
  delete s.gov.talks25;
  s.used.coalition = 1;
  forceClose();
  if (total < 51) {
    addLog(
      s,
      'Die Koalitionsverhandlungen sind gescheitert' +
        (no.length ? ': ' + no.map((p) => partyName25(p.id)).join(', ') + ' lehnt ab.' : '.'),
      'Politik',
      'bad',
    );
    newsAdd19(
      s,
      'Politik',
      'Koalitionsverhandlungen gescheitert',
      total + ' Sitze reichen nicht für eine Mehrheit.',
    );
    finish('Keine Mehrheit.');
    return;
  }
  const g = s.gov,
    happy = yes.reduce((n, p) => n + talkWill25(p), 0) / Math.max(1, yes.length);
  g.coalition = ids;
  g.stability = clamp(Math.round(55 + happy / 3 - (ids.length - 2) * 8));
  g.contract25 = {
    year: eraYear(s),
    promises: yes.filter((p) => p.answer).map((p) => ({ law: p.law, party: p.id, since: eraYear(s) })),
    ministries: Object.fromEntries(yes.filter((p) => p.answer).map((p) => [p.ministry, p.id])),
  };
  g.govt25 = { parties: ids, lead: s.politics.party, player: true, since: eraYear(s) };
  delete g.crisis25;
  delete g.minority25;
  addLog(
    s,
    'Koalitionsvertrag unterzeichnet: ' +
      ids.map(partyShort25).join(' + ') +
      ' mit ' +
      total +
      ' Sitzen.' +
      (g.contract25.promises.length ? ' ' + g.contract25.promises.length + ' Zusagen im Vertrag.' : ''),
    'Politik',
    'good',
  );
  newsAdd19(s, 'Politik', 'Neue Koalition', ids.map(partyName25).join(', ') + ' regieren gemeinsam.');
  finish('Koalition gebildet.');
}
// Fulfilling a promised law stabilises the coalition.
const voteGameLawBase25 = voteGameLaw;
voteGameLaw = function (i) {
  const before = s.gov.laws.length;
  voteGameLawBase25(i);
  const c = s.gov.contract25,
    vote = s.gov.laws[0];
  if (s.gov.laws.length > before && vote?.passed && c?.promises.some((p) => p.law === i && !p.done)) {
    c.promises.filter((p) => p.law === i).forEach((p) => (p.done = true));
    s.gov.stability = clamp(s.gov.stability + 6);
    addLog(s, 'Zusage aus dem Koalitionsvertrag eingelöst: ' + GAME_LAWS[i] + '.', 'Politik', 'good');
  }
};

// The quick path from older versions also forms a government.
const makeCoalitionBase25 = makeCoalition;
makeCoalition = function () {
  makeCoalitionBase25();
  const g = s.gov;
  if (g.coalition.length && s.used.coalition)
    g.govt25 = { parties: [...g.coalition], lead: s.politics.party, player: true, since: eraYear(s) };
};

// --- Regierungskrisen, Misstrauensvotum, Neuwahl ---
function startCrisis25(l) {
  const k = pick(CRISIS_KINDS25);
  l.gov.crisis25 = { kind: k[1], icon: k[0], text: k[2], year: eraYear(l) };
  addLog(l, 'Regierungskrise: ' + k[1] + '. ' + k[2], 'Politik', 'bad');
  newsAdd19(l, 'Politik', 'Regierungskrise: ' + k[1], k[2]);
}
function snapElection25(l, reason) {
  const g = l.gov,
    p = l.politics;
  const own = clamp(Math.round(p.support * 0.55 + 10 + rand(-6, 6)), 8, 55);
  let rest = 100 - own;
  const others = PARTIES.filter((x) => x.id !== p.party);
  const seats = {};
  others.forEach((x, i) => {
    const n =
      i === others.length - 1 ? rest : Math.max(1, Math.floor(rest / (others.length - i)) + rand(-5, 5));
    seats[x.id] = n;
    rest -= n;
  });
  seats[p.party] = own;
  g.seats = seats;
  g.coalition = [];
  g.govt25 = null;
  delete g.crisis25;
  delete g.minority25;
  delete g.contract25;
  delete g.talks25;
  g.stability = 70;
  g.elections25 = [...(g.elections25 || []), { year: eraYear(l), reason, own }].slice(-12);
  addLog(
    l,
    reason + ': Deine Partei erhält ' + own + ' von 100 Sitzen.',
    'Politik',
    own >= 30 ? 'good' : 'normal',
  );
  newsAdd19(l, 'Politik', reason, partyName25(p.party) + ': ' + own + ' Sitze.');
  // Wer sein Mandat behält, beginnt eine neue Wahlperiode.
  if (p.rank >= 2) {
    if (p.support >= 25 || own >= 15) p.term = 4;
    else {
      addLog(l, 'Bei der Neuwahl verlierst du dein Mandat.', 'Politik', 'bad');
      p.formerRank = p.rank;
      p.rank = 0;
      p.term = 0;
      return;
    }
  }
  formGovernment25(l, false);
}
function coalitionBreak25(l) {
  const g = l.gov,
    seats = g.seats,
    partners = g.coalition.filter((id) => id !== l.politics.party);
  if (!partners.length || g.minority25) {
    snapElection25(l, 'Neuwahl nach Regierungskrise');
    return;
  }
  const leaving = pick(partners);
  g.coalition = g.coalition.filter((id) => id !== leaving);
  g.govt25 = { ...(g.govt25 || {}), parties: [...g.coalition] };
  if (g.contract25) g.contract25.promises = g.contract25.promises.filter((p) => p.party !== leaving);
  delete g.crisis25;
  if (seatSum25(seats, g.coalition) >= 51) {
    g.stability = 45;
    addLog(l, partyName25(leaving) + ' verlässt die Koalition. Die Mehrheit hält knapp.', 'Politik', 'bad');
  } else {
    g.minority25 = true;
    g.stability = 30;
    addLog(
      l,
      partyName25(leaving) + ' verlässt die Koalition. Du führst jetzt eine Minderheitsregierung.',
      'Politik',
      'bad',
    );
  }
  newsAdd19(l, 'Politik', 'Koalitionsbruch', partyName25(leaving) + ' verlässt die Regierung.');
}
function politicsYear25(l) {
  if (!polActive25(l) || voteBlock(l) || !l.gov.seats) return;
  const g = l.gov;
  if (!g.govt25) formGovernment25(l, false);
  const gv = g.govt25;
  if (!gv || gv.forming) return;
  if (!gv.player) g.stability = clamp(g.stability + rand(-8, 5) - (l.crisis25 ? 5 : 0));
  else if (l.crisis25) g.stability = clamp(g.stability - 3);
  const c = g.contract25;
  if (gv.player && c)
    for (const p of c.promises)
      if (!p.done && eraYear(l) - p.since >= 2) {
        g.stability = clamp(g.stability - 3);
        if (eraYear(l) - p.since === 2)
          addLog(
            l,
            partyName25(p.party) + ' mahnt die Zusage „' + GAME_LAWS[p.law] + '“ an.',
            'Politik',
            'bad',
          );
      }
  if (!g.crisis25 && g.stability < 35) startCrisis25(l);
  else if (g.crisis25 && g.stability >= 50) {
    addLog(l, 'Die Regierungskrise (' + g.crisis25.kind + ') ist beigelegt.', 'Politik', 'good');
    delete g.crisis25;
  } else if (g.crisis25 && g.stability < 20 && eraYear(l) > g.crisis25.year) {
    if (gv.player) coalitionBreak25(l);
    else snapElection25(l, 'Neuwahl nach Regierungskrise');
  }
}
// Opposition
function oppAction25(kind) {
  if (!opposition25(s) || s.used['opp25' + kind]) return;
  const g = s.gov,
    p = s.politics;
  s.used['opp25' + kind] = 1;
  if (kind === 'a') {
    g.stability = clamp(g.stability - 6);
    p.support = clamp(p.support + 3);
    addLog(s, 'Deine Große Anfrage bringt die Regierung in Erklärungsnot.', 'Politik', 'good');
  }
  if (kind === 'b') {
    p.support = clamp(p.support + 2);
    s.rep = clamp(s.rep + 1);
    addLog(s, 'Du legst einen eigenen Gesetzentwurf vor. Die Presse berichtet positiv.', 'Politik', 'good');
  }
  forceClose();
  finish();
}
function noConfidence25() {
  if (!opposition25(s) || s.politics.rank < 3 || s.used.opp25c || s.gov.stability >= 50) return;
  s.used.opp25c = 1;
  const g = s.gov,
    seats = g.seats,
    gov = seatSum25(seats, g.govt25.parties),
    defect = clamp((50 - g.stability) / 100, 0, 0.4),
    yes = 100 - gov + Math.round(gov * defect * (rand(60, 140) / 100)),
    ok = yes >= 51;
  forceClose();
  addLog(
    s,
    'Misstrauensvotum: ' +
      yes +
      ' Ja-Stimmen · ' +
      (ok ? 'Die Regierung ist gestürzt.' : 'Die Regierung bleibt im Amt.'),
    'Politik',
    ok ? 'good' : 'bad',
  );
  if (ok) snapElection25(s, 'Neuwahl nach Misstrauensvotum');
  else {
    g.stability = clamp(g.stability + 10);
    s.politics.support = clamp(s.politics.support - 2);
  }
  finish();
  modal(
    'Misstrauensvotum',
    simpleMetrics([
      ['Ja', yes],
      ['Nein', 100 - yes],
      ['Ergebnis', ok ? 'Angenommen' : 'Abgelehnt'],
    ]) + btn('Schließen', 'closeModal()', 'primary'),
  );
}
// Regierungschef
function confidenceVote25() {
  if (!playerLeads25(s) || s.used.trust25) return;
  s.used.trust25 = 1;
  const g = s.gov,
    own = seatSum25(g.seats, g.coalition),
    yes = Math.round(own * clamp(g.stability / 100 + 0.35, 0, 1)) + rand(0, 6),
    ok = yes >= 51;
  forceClose();
  if (ok) {
    g.stability = clamp(g.stability + 20);
    delete g.crisis25;
    addLog(s, 'Du gewinnst die Vertrauensfrage mit ' + yes + ' Stimmen.', 'Politik', 'good');
  } else {
    addLog(s, 'Du verlierst die Vertrauensfrage (' + yes + ' Stimmen).', 'Politik', 'bad');
    snapElection25(s, 'Neuwahl nach verlorener Vertrauensfrage');
  }
  finish();
}
function dismissMinister25() {
  const c = cabinet23(s);
  if (!playerLeads25(s) || !s.gov.crisis25 || s.used.dismiss25 || !c) return;
  const worst = Object.entries(c).sort((a, b) => a[1].skill - b[1].skill)[0];
  if (!worst) return;
  s.used.dismiss25 = 1;
  delete c[worst[0]];
  s.gov.stability = clamp(s.gov.stability + 8);
  addLog(s, worst[1].name + ' muss als Minister/in für ' + worst[0] + ' zurücktreten.', 'Politik');
  forceClose();
  finish();
}
function govtCard25() {
  const g = s.gov,
    gv = g.govt25;
  if (!gv) return '';
  const seats = g.seats,
    c = g.crisis25,
    opp = opposition25(s),
    lead = playerLeads25(s),
    open = (g.contract25?.promises || []).filter((p) => !p.done);
  return simpleGroup('Regierung & Opposition', [
    simpleItem(
      '🏛️',
      gv.forming
        ? 'Regierungsbildung läuft'
        : 'Regierung: ' +
            gv.parties.map(partyShort25).join(' + ') +
            ' (' +
            seatSum25(seats, gv.parties) +
            ' Sitze)',
      gv.forming
        ? s.used.coalition
          ? 'Neue Verhandlungen sind im nächsten Jahr möglich.'
          : 'Deine Partei ist stärkste Kraft. Verhandle eine Koalition.'
        : (gv.player ? headTitle25(s) + ': Du' : headTitle25(s) + ': ' + gv.head) +
            (g.minority25 ? ' · Minderheitsregierung' : '') +
            ' · Stabilität ' +
            g.stability +
            ' %',
      gv.forming ? 'coalitionModal()' : '',
      gv.forming && (s.politics.rank < 4 || !!s.used.coalition),
    ),
    c ? simpleItem(c.icon, 'Regierungskrise: ' + c.kind, c.text, '') : '',
    open.length
      ? simpleItem(
          '📄',
          'Koalitionsvertrag',
          open.length + ' offene Zusage(n): ' + open.map((p) => GAME_LAWS[p.law]).join(', '),
          '',
        )
      : '',
    opp
      ? simpleItem(
          '❓',
          'Große Anfrage stellen',
          'Regierung unter Druck setzen · Stabilität −6',
          "oppAction25('a')",
          !!s.used.opp25a,
        )
      : '',
    opp
      ? simpleItem(
          '📝',
          'Gegenentwurf vorlegen',
          'Eigene Ideen zeigen · Zustimmung +2',
          "oppAction25('b')",
          !!s.used.opp25b,
        )
      : '',
    opp
      ? simpleItem(
          '🗳️',
          'Misstrauensvotum beantragen',
          s.politics.rank < 3
            ? 'Ab Fraktionsvorsitz'
            : g.stability >= 50
              ? 'Erst bei Stabilität unter 50 %'
              : 'Regierung stürzen und Neuwahl erzwingen',
          'noConfidence25()',
          s.politics.rank < 3 || g.stability >= 50 || !!s.used.opp25c,
        )
      : '',
    lead
      ? simpleItem(
          '🤝',
          'Vertrauensfrage stellen',
          'Gewinnen: Stabilität +20 · Verlieren: Neuwahl',
          'confidenceVote25()',
          !!s.used.trust25,
        )
      : '',
    lead && c
      ? simpleItem(
          '🚪',
          'Minister entlassen',
          'Das schwächste Kabinettsmitglied tritt zurück · Stabilität +8',
          'dismissMinister25()',
          !!s.used.dismiss25 || !Object.keys(cabinet23(s) || {}).length,
        )
      : '',
  ]);
}
const governmentPageBase25 = governmentPage;
governmentPage = function () {
  const html = governmentPageBase25();
  return html.replace(
    '<div class="card"><h2>Sitzverteilung',
    govtCard25() + '<div class="card"><h2>Sitzverteilung',
  );
};

// --- Staatsbesuche im Ausland ---
const canVisit25 = (l) =>
  !!(
    l?.alive &&
    l.age >= 18 &&
    (l.royal?.rank === 0 || emperor16(l) || (l.politics?.rank === 5 && l.politics.paid))
  );
function visits25(l) {
  return (l.visits25 ??= { rel: {}, log: [], incoming: null });
}
function foreignStates25(l) {
  const y = eraYear(l);
  return Object.keys(COUNTRIES).filter((k) => k !== l.country && (ERA_COUNTRIES[k]?.founded || 0) <= y);
}
function stateHost25(l, k) {
  const gov = ERA_COUNTRIES[k] ? byYear(ERA_COUNTRIES[k].gov, eraYear(l)) : null;
  const tag = eraYear(l) < PRESENT_YEAR ? ' (historisch)' : ' (real)';
  return gov?.[3] ? 'Monarchie: ' + gov[3] + tag : (gov?.[1] || 'Regierung') + tag;
}
const relation25 = (l, k) => (visits25(l).rel[k] ??= 50);
// Programme: [Symbol, Name, Beschreibung, Kosten (heutige Kaufkraft), Beziehung, Ansehen, ab Jahr]
const VISIT_PROGRAMS25 = [
  ['🍽️', 'Staatsbankett', 'Festliches Essen mit dem Gastgeber', 90000, 10, 2, -Infinity],
  ['🎭', 'Kulturprogramm', 'Oper, Museen und Kirchen', 60000, 8, 1, -Infinity],
  ['⚓', 'Handelsdelegation', 'Kaufleute und Verträge im Gepäck', 70000, 6, 1, -Infinity],
  ['🏭', 'Wirtschaftsforum', 'Unternehmen und Investitionen', 80000, 7, 2, 1950],
];
const visitPrograms25 = (l) => VISIT_PROGRAMS25.filter((p) => p[6] <= eraYear(l));
function faux25(l) {
  const a = l.royal?.academy;
  const skill = a ? (a.etiquette + a.language) / 2 : 40;
  return clamp(Math.round(22 - skill / 6), 4, 22);
}
function visitsModal25() {
  if (!canVisit25(s)) return;
  const v = visits25(s),
    w = eraWorld(s);
  modal(
    'Staatsbesuche',
    '<p class="small">Reise mit ' +
      esc(w.transport.icon + ' ' + w.transport.name) +
      (w.year < PRESENT_YEAR
        ? '. Die Gastländer sind historische Staaten des Jahres ' + w.year
        : '. Die Gastländer sind reale Staaten') +
      ', dein eigenes Haus und deine Partei sind fiktiv.</p>' +
      (v.incoming ? incomingCard25() : '') +
      simpleGroup(
        'Länder',
        foreignStates25(s).map((k) =>
          simpleItem(
            COUNTRIES[k].flag || '🌍',
            stateName25(k, eraYear(s)),
            relation25(s, k) + ' % Beziehung · ' + stateHost25(s, k),
            'visitModal25(' + JSON.stringify(k) + ')',
            !!s.used.visit25,
            v.log.some((x) => x.k === k && x.year === eraYear(s)) ? 'Besucht' : '',
          ),
        ),
      ) +
      (v.log.length
        ? simpleGroup(
            'Bisherige Besuche',
            v.log
              .slice(-8)
              .reverse()
              .map((x) => simpleItem(x.out ? '✈️' : '🤝', x.title, x.year + ' · ' + x.note, '')),
          )
        : '') +
      btn('Schließen', 'closeModal()'),
  );
}
function visitModal25(k) {
  if (!canVisit25(s) || !COUNTRIES[k] || s.used.visit25) return;
  modal(
    'Staatsbesuch: ' + stateName25(k, eraYear(s)),
    simpleMetrics([
      ['Beziehung', relation25(s, k) + ' %'],
      ['Gastgeber', stateHost25(s, k)],
      ['Risiko eines Fauxpas', faux25(s) + ' %'],
    ]) +
      simpleGroup(
        'Programm wählen',
        visitPrograms25(s).map((p, i) =>
          simpleItem(
            p[0],
            p[1],
            p[2] + ' · ' + fmt(price(s, p[3])) + ' · Beziehung +' + p[4],
            'stateVisit25(' + JSON.stringify(k) + ',' + i + ')',
            s.cash < price(s, p[3]),
          ),
        ),
      ) +
      btn('Zurück', 'visitsModal25()'),
  );
}
function stateVisit25(k, i) {
  const p = visitPrograms25(s)[i];
  if (!canVisit25(s) || !COUNTRIES[k] || !p || s.used.visit25) return;
  const cost = price(s, p[3]);
  if (s.cash < cost) return;
  spend(s, cost, 'Staatsbesuch');
  s.used.visit25 = 1;
  const v = visits25(s),
    name = stateName25(k, eraYear(s)),
    oops = Math.random() * 100 < faux25(s);
  v.rel[k] = clamp(relation25(s, k) + (oops ? -6 : p[4]));
  const note = oops ? 'Ein Fauxpas beim Empfang sorgt für Schlagzeilen.' : p[1] + ' war ein Erfolg.';
  v.log = [...v.log, { k, year: eraYear(s), out: true, title: 'Besuch in ' + name, note }].slice(-30);
  if (s.royal) publicChange16(s, 'Staatsbesuch in ' + name, oops ? -3 : p[5], oops ? -1 : 1, oops ? -4 : 2);
  else s.politics.support = clamp(s.politics.support + (oops ? -2 : p[5]));
  if (p[1] === 'Handelsdelegation' || p[1] === 'Wirtschaftsforum') {
    if (s.royal?.rank === 0 && s.royal.crownBudget != null) s.royal.crownBudget += price(s, 150000);
  }
  addLog(
    s,
    'Staatsbesuch in ' + name + ': ' + note,
    s.royal ? 'Königshaus' : 'Politik',
    oops ? 'bad' : 'good',
  );
  newsAdd19(s, s.royal ? 'Hofzeitung' : 'Politik', 'Staatsbesuch in ' + name, note);
  forceClose();
  finish();
}
function incomingCard25() {
  const v = visits25(s).incoming;
  if (!v) return '';
  const name = stateName25(v.k, eraYear(s));
  return simpleGroup('Gegenbesuch', [
    simpleItem(
      '🎺',
      'Gäste aus ' + name,
      'Empfang mit allen Ehren · ' + fmt(price(s, 60000)),
      'receiveVisit25(2)',
      s.cash < price(s, 60000),
    ),
    simpleItem('🤝', 'Schlichter Empfang', 'Kostenlos · Beziehung +3', 'receiveVisit25(1)'),
    simpleItem('✋', 'Besuch absagen', 'Beziehung −10', 'receiveVisit25(0)'),
  ]);
}
function receiveVisit25(level) {
  const v = visits25(s),
    inc = v.incoming;
  if (!inc || ![0, 1, 2].includes(level)) return;
  if (level === 2) {
    const fee = price(s, 60000);
    if (s.cash < fee) return;
    spend(s, fee, 'Staatsempfang');
  }
  const name = stateName25(inc.k, eraYear(s));
  v.rel[inc.k] = clamp(relation25(s, inc.k) + [-10, 3, 8][level]);
  v.incoming = null;
  const note = ['Der Besuch wurde abgesagt.', 'Schlichter Empfang.', 'Empfang mit allen Ehren.'][level];
  v.log = [...v.log, { k: inc.k, year: eraYear(s), out: false, title: 'Gäste aus ' + name, note }].slice(-30);
  if (s.royal)
    publicChange16(s, 'Staatsempfang für ' + name, [-2, 1, 3][level], [-2, 1, 2][level], [-3, 0, 2][level]);
  addLog(s, 'Gäste aus ' + name + ': ' + note, s.royal ? 'Königshaus' : 'Politik', level ? 'good' : 'bad');
  forceClose();
  finish();
}
function visitsYear25(l) {
  if (!canVisit25(l)) return;
  const v = visits25(l);
  if (v.incoming && v.incoming.year < eraYear(l)) {
    v.rel[v.incoming.k] = clamp(relation25(l, v.incoming.k) - 4);
    addLog(
      l,
      'Die Gäste aus ' + stateName25(v.incoming.k, eraYear(l)) + ' wurden nicht empfangen.',
      'Politik',
      'bad',
    );
    v.incoming = null;
  }
  const list = foreignStates25(l);
  if (!v.incoming && list.length && Math.random() < 0.25) {
    const k = pick(list);
    v.incoming = { k, year: eraYear(l) };
    addLog(
      l,
      'Eine Delegation aus ' + stateName25(k, eraYear(l)) + ' kündigt einen Staatsbesuch an.',
      'Politik',
    );
  }
  const rels = Object.values(v.rel);
  if (rels.length >= 3 && rels.reduce((n, x) => n + x, 0) / rels.length >= 70) {
    if (l.royal) l.royal.respect = clamp(l.royal.respect + 1);
    else l.politics.support = clamp(l.politics.support + 1);
  }
}

// --- Hofämter ---
// [Schlüssel, Symbol, Amt, Gehalt (heutige Kaufkraft), Wirkung, ab Jahr, bis Jahr]
const COURT_OFFICES25 = [
  ['marshal', '🎩', 'Hofmarschall/Hofmarschallin', 85000, 'Ansehen +1 pro Jahr', -Infinity, Infinity],
  ['secretary', '✒️', 'Privatsekretär/in', 70000, 'Mehr Staatsbudget, weniger Fehler', -Infinity, Infinity],
  ['physician', '⚕️', 'Leibarzt/Leibärztin', 95000, 'Gesundheit +2 pro Jahr', -Infinity, Infinity],
  ['chef', '👨‍🍳', 'Hofkoch/Hofköchin', 45000, 'Zufriedenheit +2 pro Jahr', -Infinity, Infinity],
  ['guard', '🛡️', 'Kommandant/in der Leibgarde', 80000, 'Schützt vor Skandalen am Hof', -Infinity, Infinity],
  ['tutor', '📚', 'Prinzenerzieher/in', 55000, 'Bildung +2 pro Jahr bis 25', -Infinity, Infinity],
  ['jester', '🃏', 'Hofnarr/Hofnärrin', 20000, 'Zufriedenheit +3, manchmal Ärger', -Infinity, 1790],
  ['music', '🎻', 'Hofkapellmeister/in', 50000, 'Kultur: Ansehen und Zufriedenheit', 1600, Infinity],
  ['press', '📰', 'Pressesprecher/in', 75000, 'Medienbild +2 pro Jahr', 1900, Infinity],
];
const courtOffices25 = (l) => COURT_OFFICES25.filter((o) => o[5] <= eraYear(l) && eraYear(l) <= o[6]);
const court25 = (l) => (l.royal.court25 ??= {});
const canCourt25 = (l) => !!(l?.alive && l.royal && l.age >= 16);
let courtCandidates25 = [];
function courtModal25() {
  if (!canCourt25(s)) return;
  const c = court25(s);
  modal(
    'Hofämter',
    '<p class="small">Jedes Amt hat eine Person mit Können und Loyalität. Gehälter zahlst du jährlich aus deinem Privatvermögen. Illoyales Personal plaudert Geheimnisse aus.</p>' +
      simpleGroup(
        'Ämter am Hof',
        courtOffices25(s).map((o) => {
          const p = c[o[0]];
          return simpleItem(
            o[1],
            o[2],
            p
              ? p.name +
                  ' · Können ' +
                  p.skill +
                  ' % · Loyalität ' +
                  p.loyalty +
                  ' % · ' +
                  fmt(p.pay) +
                  '/Jahr'
              : 'Unbesetzt · ' + o[4],
            p ? 'courtPerson25(' + JSON.stringify(o[0]) + ')' : 'courtHire25(' + JSON.stringify(o[0]) + ')',
          );
        }),
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
function courtHire25(key) {
  const o = courtOffices25(s).find((x) => x[0] === key);
  if (!canCourt25(s) || !o || court25(s)[key]) return;
  courtCandidates25 = Array.from({ length: 3 }, () => {
    const skill = rand(40, 95);
    return {
      name: makeName(s.country, pick(['m', 'w'])),
      skill,
      loyalty: rand(55, 90),
      pay: salary(s, Math.round(o[3] * (0.75 + skill / 200))),
    };
  });
  modal(
    o[2],
    '<p class="small">' +
      esc(o[4]) +
      '</p>' +
      simpleGroup(
        'Bewerbungen',
        courtCandidates25.map((p, i) =>
          simpleItem(
            '👤',
            p.name,
            'Können ' + p.skill + ' % · Loyalität ' + p.loyalty + ' % · ' + fmt(p.pay) + '/Jahr',
            'courtAppoint25(' + JSON.stringify(key) + ',' + i + ')',
            s.cash < p.pay,
          ),
        ),
      ) +
      btn('Zurück', 'courtModal25()'),
  );
}
function courtAppoint25(key, i) {
  const o = courtOffices25(s).find((x) => x[0] === key),
    p = courtCandidates25[i];
  if (!canCourt25(s) || !o || !p || court25(s)[key] || s.cash < p.pay) return;
  court25(s)[key] = { ...p, since: eraYear(s) };
  courtCandidates25 = [];
  addLog(s, p.name + ' wird ' + o[2] + ' am Hof.', 'Königshaus', 'good');
  forceClose();
  finish('Hofamt besetzt.');
  courtModal25();
}
function courtPerson25(key) {
  const o = COURT_OFFICES25.find((x) => x[0] === key),
    p = court25(s)[key];
  if (!o || !p) return;
  modal(
    o[2],
    simpleMetrics([
      ['Name', p.name],
      ['Im Dienst seit', p.since],
      ['Können', p.skill + ' %'],
      ['Loyalität', p.loyalty + ' %'],
      ['Gehalt', fmt(p.pay) + '/Jahr'],
    ]) +
      simpleGroup('Entscheidungen', [
        simpleItem(
          '🎁',
          'Belohnen',
          'Bonus ' + fmt(Math.round(p.pay / 5)) + ' · Loyalität +15',
          'courtReward25(' + JSON.stringify(key) + ')',
          !!s.used['court25' + key] || s.cash < Math.round(p.pay / 5),
        ),
        simpleItem('🚪', 'Entlassen', 'Das Amt wird frei', 'courtDismiss25(' + JSON.stringify(key) + ')'),
      ]) +
      btn('Zurück', 'courtModal25()'),
  );
}
function courtReward25(key) {
  const p = court25(s)[key],
    bonus = p ? Math.round(p.pay / 5) : 0;
  if (!p || s.used['court25' + key] || s.cash < bonus) return;
  spend(s, bonus, 'Bonus für Hofpersonal');
  p.loyalty = clamp(p.loyalty + 15);
  s.used['court25' + key] = 1;
  forceClose();
  finish('Belohnt.');
  courtPerson25(key);
}
function courtDismiss25(key) {
  const p = court25(s)[key];
  if (!p) return;
  delete court25(s)[key];
  addLog(s, p.name + ' wird aus dem Hofdienst entlassen.', 'Königshaus');
  forceClose();
  finish();
  courtModal25();
}
function courtYear25(l) {
  if (!l.royal?.court25) return;
  const c = l.royal.court25,
    eff = { pop: 0, trust: 0, press: 0 };
  for (const [key, p] of Object.entries(c)) {
    const o = COURT_OFFICES25.find((x) => x[0] === key);
    if (!o) {
      delete c[key];
      continue;
    }
    if (l.cash < p.pay) {
      delete c[key];
      addLog(
        l,
        p.name + ' verlässt den Hof, weil das Gehalt nicht gezahlt werden kann.',
        'Königshaus',
        'bad',
      );
      continue;
    }
    spend(l, p.pay, 'Hofamt: ' + o[2]);
    p.loyalty = clamp(p.loyalty + rand(-4, 3));
    const q = p.skill / 100;
    if (key === 'marshal') eff.trust += Math.round(2 * q);
    if (key === 'secretary' && l.royal.rank === 0 && l.royal.crownBudget != null)
      l.royal.crownBudget += Math.round(price(l, 200000) * q);
    if (key === 'physician') l.health = clamp(l.health + Math.round(3 * q));
    if (key === 'chef') l.happy = clamp(l.happy + Math.round(3 * q));
    if (key === 'tutor' && l.age < 25) l.edu = clamp(l.edu + Math.round(3 * q));
    if (key === 'jester') {
      l.happy = clamp(l.happy + 3);
      if (Math.random() < 0.15) {
        eff.press -= 3;
        addLog(
          l,
          p.name + ' verspottet einen hohen Gast. Der Hof ist peinlich berührt.',
          'Königshaus',
          'bad',
        );
      }
    }
    if (key === 'music') {
      eff.pop += 1;
      l.happy = clamp(l.happy + 1);
    }
    if (key === 'press') eff.press += Math.round(3 * q);
    if (p.loyalty < 30 && Math.random() < (c.guard ? 0.12 : 0.3)) {
      eff.press -= 6;
      eff.trust -= 3;
      delete c[key];
      const what =
        eraYear(l) >= 1850
          ? 'verkauft Hofgeheimnisse an die Boulevardpresse'
          : 'verbreitet Gerüchte über den Hof';
      addLog(l, p.name + ' (' + o[2] + ') ' + what + ' und verlässt den Dienst.', 'Königshaus', 'bad');
      newsAdd19(l, 'Hofzeitung', 'Skandal am Hof', p.name + ' ' + what + '.');
      continue;
    }
    if (eraYear(l) - p.since >= 30) {
      delete c[key];
      addLog(
        l,
        p.name + ' geht nach ' + (eraYear(l) - p.since) + ' Jahren als ' + o[2] + ' in den Ruhestand.',
        'Königshaus',
      );
    }
  }
  if (eff.pop || eff.trust || eff.press)
    publicChange16(l, 'Entwicklung im Jahresverlauf', eff.pop, eff.trust, eff.press);
}

// --- Regentschaft ---
function chooseRegent25(l) {
  const fam = l.family.filter((p) => p.alive && p.age >= 21);
  const by = (roles) => fam.filter((p) => roles.includes(p.role)).sort((a, b) => b.age - a.age)[0];
  const p = by(['mother', 'father']) || by(['gmom', 'gdad']) || by(['sibling']) || by(['aunt', 'uncle']);
  return p
    ? { name: p.name, id: p.id, role: p.role }
    : { name: 'Regentschaftsrat', id: null, role: 'council' };
}
function regency25(l) {
  const r = l.royal;
  if (!r || r.rank !== 0 || l.age >= 18 || !l.alive) return null;
  if (!r.regency25) {
    const who = chooseRegent25(l);
    r.regency25 = { ...who, skill: rand(40, 90), loyalty: rand(45, 95), since: eraYear(l), talks: 0 };
    addLog(
      l,
      'Bis zu deinem 18. Geburtstag regiert ' +
        (who.id ? who.name + ' als Regent/in' : 'ein Regentschaftsrat') +
        ' für dich.',
      'Königshaus',
    );
  }
  return r.regency25;
}
function regencyYear25(l) {
  const r = l.royal;
  if (!r) return;
  if (r.regency25 && (r.rank !== 0 || l.age >= 18)) {
    const g = r.regency25;
    r.regencies25 = [...(r.regencies25 || []), { name: g.name, from: g.since, to: eraYear(l) }];
    delete r.regency25;
    if (r.rank === 0) {
      addLog(l, 'Die Regentschaft von ' + g.name + ' endet. Du regierst jetzt selbst.', 'Königshaus', 'good');
      r.houseHistory19?.push({
        year: eraYear(l),
        title: royalTitle(l),
        reason: 'Ende der Regentschaft',
        successor: '',
      });
      newsAdd19(l, 'Hofzeitung', 'Volljährigkeit', royalTitle(l) + ' übernimmt die Regierungsgeschäfte.');
    }
    return;
  }
  const g = regency25(l);
  if (!g) return;
  g.loyalty = clamp(g.loyalty + rand(-5, 3));
  if (r.crownBudget != null) r.crownBudget += Math.round(price(l, 400000) * ((g.skill - 55) / 40));
  r.respect = clamp(r.respect + (g.skill >= 70 ? 1 : g.skill < 50 ? -1 : 0));
  if (g.loyalty < 35 && Math.random() < 0.35 && r.crownBudget != null) {
    const lost = Math.round(r.crownBudget * 0.05);
    r.crownBudget -= lost;
    addLog(
      l,
      'Gerüchte: ' + g.name + ' zweigt Geld aus dem Staatsschatz ab (' + money(l, lost) + ').',
      'Königshaus',
      'bad',
    );
  }
}
function regencyCard25() {
  const g = s.royal?.regency25;
  if (!g) return '';
  return simpleGroup('Regentschaft', [
    simpleItem(
      '🧓',
      g.id ? 'Regent/in: ' + g.name : 'Regentschaftsrat',
      'Seit ' + g.since + ' · Können ' + g.skill + ' % · Loyalität ' + g.loyalty + ' % · endet mit 18',
      '',
    ),
    simpleItem(
      '💬',
      'Mit der Regentschaft sprechen',
      'Loyalität +8 · einmal im Jahr',
      'regentTalk25()',
      s.age < 10 || !!s.used.regent25,
    ),
    simpleItem(
      '🔁',
      'Regentschaft ersetzen',
      'Ab 14 Jahren und mit 50 % Ansehen · ein Rat übernimmt',
      'regentReplace25()',
      s.age < 14 || s.royal.respect < 50 || !g.id || !!s.used.regent25,
    ),
  ]);
}
function regentTalk25() {
  const g = s.royal?.regency25;
  if (!g || s.age < 10 || s.used.regent25) return;
  s.used.regent25 = 1;
  g.loyalty = clamp(g.loyalty + 8);
  g.talks++;
  addLog(s, 'Du sprichst mit ' + g.name + ' über die Regierungsgeschäfte.', 'Königshaus');
  finish();
}
function regentReplace25() {
  const g = s.royal?.regency25;
  if (!g || !g.id || s.age < 14 || s.royal.respect < 50 || s.used.regent25) return;
  s.used.regent25 = 1;
  s.royal.regency25 = {
    name: 'Regentschaftsrat',
    id: null,
    role: 'council',
    skill: rand(55, 85),
    loyalty: rand(60, 90),
    since: eraYear(s),
    talks: 0,
  };
  addLog(s, g.name + ' wird als Regent/in abgelöst. Ein Regentschaftsrat übernimmt.', 'Königshaus');
  finish();
}

// --- Abdankung und Thronverzicht ---
let abdicationHeir25 = null;
const royalHeirBase25 = royalHeir;
royalHeir = function (l) {
  if (abdicationHeir25) {
    const p = l.family.find((x) => x.id === abdicationHeir25 && x.alive && x.role === 'child');
    if (p) return p;
  }
  return royalHeirBase25(l);
};
const ABDICATION_REASONS25 = [
  ['Alter und Gesundheit', 1, 2, 1],
  ['Platz für die nächste Generation', 3, 3, 2],
  ['Persönliche Gründe', -2, -1, -3],
];
abdicationModal19 = function () {
  if (!s?.alive || s.royal?.rank !== 0 || s.age < 18) return;
  const kids = s.family.filter((p) => p.alive && p.role === 'child').sort((a, b) => b.age - a.age);
  modal(
    'Abdankung',
    '<p>Du legst die Krone nieder. Dein Privatvermögen und dein Leben bleiben erhalten. ' +
      (s.royal.imperial?.emperor?.player ? 'Die Kaiserwürde wird neu gewählt. ' : '') +
      '</p>' +
      '<div class="field"><label for="abd25heir">Nachfolge</label><select id="abd25heir">' +
      (kids.length
        ? kids
            .map(
              (p) =>
                '<option value="' +
                esc(p.id) +
                '">' +
                esc(p.name + ' (' + p.age + ' Jahre' + (p.age < 18 ? ', mit Regentschaft' : '') + ')') +
                '</option>',
            )
            .join('')
        : '<option value="">Ein neues Königshaus</option>') +
      '</select></div><div class="field"><label for="abd25why">Begründung</label><select id="abd25why">' +
      ABDICATION_REASONS25.map((x, i) => '<option value="' + i + '">' + esc(x[0]) + '</option>').join('') +
      '</select></div>' +
      btn('Abdankung bestätigen', 'abdicate25()', 'danger') +
      btn('Abbrechen', 'closeModal()'),
  );
};
function abdicate25() {
  if (!s?.alive || s.royal?.rank !== 0 || s.age < 18) return;
  const id = $('#abd25heir')?.value || '',
    why = ABDICATION_REASONS25[Number($('#abd25why')?.value) || 0];
  abdicationHeir25 = id || null;
  const h = royalHeir(s);
  let ok = false;
  try {
    ok = transferCrown19(s, false);
  } finally {
    abdicationHeir25 = null;
  }
  if (!ok) return;
  s.royal.abdication25 = { year: eraYear(s), heir: h?.name || null, reason: why[0] };
  if (h?.age < 18) h.job = 'Königliche Regentschaft';
  publicChange16(s, 'Abdankung: ' + why[0], why[1], why[2], why[3]);
  addLog(s, 'Begründung der Abdankung: ' + why[0] + '.', 'Königshaus');
  forceClose();
  finish('Thron übergeben.');
}
function renounce25() {
  const r = s.royal;
  if (!s.alive || !r || r.rank !== 1 || !r.succession || s.age < 18) return;
  r.succession = false;
  r.parentId = null;
  r.renounced25 = eraYear(s);
  addLog(s, 'Du verzichtest öffentlich auf deinen Anspruch auf den Thron.', 'Königshaus');
  publicChange16(s, 'Thronverzicht', -1, 1, 2);
  forceClose();
  finish('Thronverzicht erklärt.');
}
function renounceModal25() {
  if (!s.royal?.succession || s.age < 18) return;
  modal(
    'Thronverzicht',
    '<p>Du verzichtest auf die Thronfolge. Dein Titel und dein Vermögen bleiben, die Krone geht an andere Familienmitglieder.</p>' +
      btn('Verzicht erklären', 'renounce25()', 'danger') +
      btn('Abbrechen', 'closeModal()'),
  );
}

// --- Einbindung in Seiten und Jahreswechsel ---
const royalPagePolitics25 = royalPageV12;
royalPageV12 = function (...args) {
  const r = s.royal,
    html = royalPagePolitics25(...args);
  const group = simpleGroup('Hof & Ausland', [
    canVisit25(s)
      ? simpleItem(
          '🌍',
          'Staatsbesuche',
          (visits25(s).incoming ? 'Gäste angekündigt · ' : '') + 'Reisen zu den Staaten der Zeit',
          'visitsModal25()',
        )
      : '',
    simpleItem(
      '🎩',
      'Hofämter',
      Object.keys(r.court25 || {}).length + ' besetzt',
      'courtModal25()',
      s.age < 16,
    ),
    r.rank === 1 && r.succession
      ? simpleItem('📜', 'Thronverzicht', 'Auf die Thronfolge verzichten', 'renounceModal25()', s.age < 18)
      : '',
  ]);
  const marker = '<section class="simple-group"><h2>Öffentliche Pflichten</h2>';
  const extra = regencyCard25() + group;
  return html.includes(marker) ? html.replace(marker, extra + marker) : html + extra;
};
const politicsViewVisits25 = politicsView;
politicsView = function () {
  const html = politicsViewVisits25();
  if (s.royal || !canVisit25(s) || tab === 'govern') return html;
  return (
    html +
    simpleGroup(
      'Außenpolitik',
      simpleItem(
        '🌍',
        'Staatsbesuche',
        (visits25(s).incoming ? 'Gäste angekündigt · ' : '') +
          'Als ' +
          headTitle25(s) +
          ' ins Ausland reisen',
        'visitsModal25()',
      ),
    )
  );
};
const yearAdvancePolitics25 = yearAdvance;
yearAdvance = function (l, opts) {
  const age = l.age;
  const res = yearAdvancePolitics25(l, opts);
  if (l.age !== age && l.alive) {
    politicsYear25(l);
    visitsYear25(l);
    if (l.royal) {
      courtYear25(l);
      regencyYear25(l);
    }
  }
  return res;
};
const ensureLifePolitics25 = ensureLife;
ensureLife = function (l) {
  ensureLifePolitics25(l);
  if (l?.royal?.rank === 0 && l.age < 18 && l.alive) regency25(l);
};
