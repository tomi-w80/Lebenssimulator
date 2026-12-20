/* V19 – additive simulation layer. Existing storage schema, profiles and game mechanics remain intact. */
const TRAITS19 = ['Ehrgeizig', 'Fürsorglich', 'Gesellig', 'Kreativ', 'Ruhig', 'Abenteuerlustig'];
const CROWNS19 = [
  ['👑', 'Klassische Goldkrone', '#d9ad47'],
  ['👑', 'Rubinkrone', '#c44962'],
  ['👑', 'Saphirkrone', '#526fcb'],
  ['👑', 'Silberkrone', '#a8b8c2'],
];
const OFFICES19 = [
  { key: 'mayor', name: 'Bürgermeister/in', rank: 1, min: 0, pay: 86000 },
  { key: 'minister', name: 'Ministerpräsident/in', rank: 2, min: 1, pay: 180000 },
];
const NEWS19 = [
  ['FR', 'Kulturfestival zieht Gäste aus aller Welt an.'],
  ['JP', 'Ein Forschungszentrum stellt neue Technik vor.'],
  ['PT', 'Neue Bahnverbindungen verbessern den Reiseverkehr.'],
  ['CA', 'Eine internationale Klimakonferenz beginnt.'],
  ['US', 'Neue Unternehmen schaffen Arbeitsplätze.'],
  ['AT', 'Ein Musikfestival feiert junge Talente.'],
  ['ES', 'Ein Bildungsprogramm fördert internationale Austauschprojekte.'],
];
const BASE_PARTIES19 = PARTIES.slice();
BUSINESS_INDUSTRIES.push(
  {
    id: 'bank19',
    name: 'Bank & Finanzdienstleistungen',
    icon: '🏦',
    min: 250000,
    site: 100000,
    wage: 54000,
    cap: 1600,
    unit: 'Verträge',
    price: 145,
    cost: 22,
    products: ['Kontoführung', 'Sparprodukte', 'Kundenberatung', 'Zahlungsservice'],
  },
  {
    id: 'hotel19',
    name: 'Hotelkette',
    icon: '🏨',
    min: 150000,
    site: 90000,
    wage: 33000,
    cap: 2200,
    unit: 'Übernachtungen',
    price: 110,
    cost: 27,
    products: ['Standardzimmer', 'Komfortzimmer', 'Suite', 'Tagungspaket'],
  },
  {
    id: 'school19',
    name: 'Privatschule & Bildung',
    icon: '🏫',
    min: 100000,
    site: 45000,
    wage: 44000,
    cap: 65,
    unit: 'Jahresplätze',
    price: 8500,
    cost: 1800,
    products: ['Gymnasium', 'Grundschule', 'Sprachkurse', 'Musikschule'],
  },
);
JOBS.push({
  id: 'professor19',
  name: 'Universitätsprofessor/in',
  icon: '🎓',
  salary: 78000,
  requires: STUDIES.map((x) => x.id),
  minYears: 5,
  levels: ['Wissenschaftliche Mitarbeit', 'Juniorprofessur', 'Professur', 'Lehrstuhlleitung'],
  sector: 'Weitere Berufe',
});
function trait19(p) {
  let hash = 0;
  for (const c of String(p.id || p.name)) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return TRAITS19[hash % TRAITS19.length];
}
function initWorld19(l) {
  if (!l) return;
  l.world19 ??= { news: [], awards: [], customParties: [], schools: [], dynasty: [], npcYears: 0 };
  const w = l.world19;
  w.news ??= [];
  w.awards ??= [];
  w.customParties ??= [];
  w.schools ??= [];
  w.dynasty ??= [];
  for (const p of l.family) {
    p.trait19 ??= trait19(p);
    p.lifeEvents19 ??= [];
  }
  if (l.royal) {
    const r = l.royal;
    initializePublic16(l);
    r.diplomacy19 ??= {};
    r.crown19 ??= 0;
    r.lowYears19 ??= 0;
    r.houseHistory19 ??= [];
    for (const [k] of KINGDOMS16) if (k !== region16(l)) r.diplomacy19[k] ??= { relation: 50, allied: false };
    for (const p of l.family)
      if (p.crown19 && p.alive) {
        p.royalRank = 0;
        p.job = p.age < 18 ? 'Königliche Regentschaft' : localTitle16(0, p.gender, p.crown19);
        p.region16 = p.crown19;
      }
  }
}
function syncParties19(l) {
  PARTIES.splice(0, PARTIES.length, ...BASE_PARTIES19, ...(l?.world19?.customParties || []));
}
const ensureBase19 = ensureLife;
ensureLife = function (l) {
  initWorld19(l);
  if (l === s) syncParties19(l);
  ensureBase19(l);
  initWorld19(l);
};
const newBase19 = newLife;
newLife = function (cfg) {
  const l = newBase19(cfg);
  initWorld19(l);
  return l;
};
function newsAdd19(l, kind, title, body = '') {
  initWorld19(l);
  const n = l.world19.news;
  n.unshift({ year: birthYear(l), kind, title, body });
  if (n.length > 100) n.length = 100;
}
function newsModal19() {
  initWorld19(s);
  const w = s.world19;
  modal(
    'Zeitung & Weltgeschehen',
    simpleMetrics([
      ['Jahr', birthYear(s)],
      ['Wirtschaft', cycleV11(s).name],
    ]) +
      (w.news.length
        ? w.news
            .slice(0, 35)
            .map(
              (n) =>
                '<article class="world-news19"><small>' +
                esc(n.kind) +
                ' · ' +
                n.year +
                '</small><h3>' +
                esc(n.title) +
                '</h3>' +
                (n.body ? '<p>' + esc(n.body) + '</p>' : '') +
                '</article>',
            )
            .join('')
        : '<p>Mit dem nächsten Lebensjahr erscheinen neue Meldungen.</p>') +
      btn('Schließen', 'closeModal()', 'primary'),
  );
}
function publicNews19(l, description) {
  if (!l.royal) return;
  const a = l.royal.public16;
  if (!a) return;
  newsAdd19(
    l,
    'Hofzeitung',
    royalTitle(l) + ' · ' + description,
    'Beliebtheit ' + a.popularity + ' % · Vertrauen ' + a.trust + ' % · Medienbild ' + a.press + ' %.',
  );
}
const publicBase19 = publicChange16;
publicChange16 = function (l, description, pop, trust, press) {
  publicBase19(l, description, pop, trust, press);
  if (l.royal && description !== 'Entwicklung im Jahresverlauf') publicNews19(l, description);
};
function diplomacyAvg19(l) {
  const list = Object.values(l.royal?.diplomacy19 || {});
  return list.length ? Math.round(list.reduce((n, x) => n + x.relation, 0) / list.length) : 50;
}
const publicModalBase19 = publicModal16;
publicModal16 = function () {
  publicModalBase19();
  const el = document.querySelector('.modal');
  if (el && s.royal)
    el.insertAdjacentHTML(
      'beforeend',
      simpleGroup('Königshäuser & Presse', [
        simpleItem(
          '🤝',
          'Vertrauen der Königshäuser',
          diplomacyAvg19(s) +
            ' % · ' +
            Object.values(s.royal.diplomacy19).filter((x) => x.allied).length +
            ' Bündnisse',
          'diplomacyModal19()',
        ),
        simpleItem('📰', 'Hofzeitung', 'Berichte über deine Entscheidungen', 'newsModal19()'),
      ]),
    );
};
function diplomacyModal19() {
  if (!s.royal) return;
  initWorld19(s);
  const r = s.royal;
  modal(
    'Diplomatie der Königshäuser',
    simpleMetrics([
      ['Durchschnittliches Vertrauen', diplomacyAvg19(s) + ' %'],
      ['Bündnisse', Object.values(r.diplomacy19).filter((x) => x.allied).length],
    ]) +
      simpleGroup(
        'Andere Königreiche',
        KINGDOMS16.filter(([k]) => k !== region16(s)).map(([k, n]) => {
          const d = r.diplomacy19[k];
          return simpleItem(
            '👑',
            n,
            d.relation +
              ' % · ' +
              (d.union19
                ? 'Dynastischer Bund'
                : d.allied
                  ? 'Bündnis'
                  : d.relation < 25
                    ? 'Rivalität'
                    : d.relation >= 75
                      ? 'Freundschaft'
                      : 'Diplomatische Beziehungen'),
            'diplomat19(' + JSON.stringify(k) + ')',
          );
        }),
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
function diplomat19(k) {
  const d = s.royal?.diplomacy19[k];
  if (!d) return;
  const p = s.royal.imperial?.rulers[k];
  modal(
    landName16(k),
    (p
      ? '<div class="imperial-ruler16"><span class="relationship-avatar">' +
        portraitFor(p) +
        '</span><div><b>' +
        esc(p.name) +
        '</b><small>' +
        esc(localTitle16(0, p.gender, k)) +
        '</small></div></div>'
      : '') +
      simpleMetrics([
        ['Beziehung', d.relation + ' %'],
        ['Bündnis', d.allied ? 'Ja' : 'Nein'],
      ]) +
      simpleGroup('Diplomatische Entscheidungen', [
        simpleItem(
          '🤝',
          'Staatsbesuch',
          'Vertrauen +12 · ' + fmt(price(s, 60000)),
          'diplomatAct19(' + JSON.stringify(k) + ',0)',
          s.age < 18 || !!s.used['dip19' + k] || s.cash < price(s, 60000),
        ),
        simpleItem(
          '🕊️',
          'Bündnis schließen',
          'Mindestens 70 % Vertrauen',
          'diplomatAct19(' + JSON.stringify(k) + ',1)',
          s.age < 18 || !!s.used['dip19' + k] || d.relation < 70 || d.allied,
        ),
        simpleItem(
          '📜',
          'Bündnis auflösen / kritisieren',
          'Vertrauen −18',
          'diplomatAct19(' + JSON.stringify(k) + ',2)',
          s.age < 18 || !!s.used['dip19' + k],
        ),
      ]) +
      btn('Zurück', 'diplomacyModal19()'),
  );
}
function diplomatAct19(k, i) {
  const d = s.royal?.diplomacy19[k];
  if (!s.alive || s.age < 18 || !d || s.used['dip19' + k] || ![0, 1, 2].includes(i)) return;
  if (i === 0) {
    const fee = price(s, 60000);
    if (s.cash < fee) return;
    spend(s, fee, 'Staatsbesuch');
    d.relation = clamp(d.relation + 12);
  }
  if (i === 1) {
    if (d.relation < 70 || d.allied) return;
    d.allied = true;
    d.relation = clamp(d.relation + 8);
  }
  if (i === 2) {
    d.allied = false;
    delete d.union19;
    d.relation = clamp(d.relation - 18);
  }
  s.used['dip19' + k] = 1;
  const t = ['Staatsbesuch in ', 'Bündnis mit ', 'Diplomatische Kritik an '][i] + landName16(k);
  addLog(s, t + '.', 'Königshaus', i === 2 ? 'bad' : 'good');
  publicChange16(s, t, i === 2 ? -3 : 3, i === 2 ? -2 : 3, i === 2 ? -2 : 2);
  forceClose();
  finish();
  diplomat19(k);
}
const candidateBase19 = electionCandidate16;
electionCandidate16 = function (l, k) {
  const c = candidateBase19(l, k);
  if (c.player) {
    initWorld19(l);
    c.respect = clamp(
      Math.round(
        c.respect * 0.8 +
          diplomacyAvg19(l) * 0.2 +
          Object.values(l.royal.diplomacy19).filter((d) => d.allied).length * 2,
      ),
    );
  }
  return c;
};
function crownModal19() {
  if (!s.royal) return;
  modal(
    'Kronjuwelen',
    simpleGroup(
      'Deine Krone',
      CROWNS19.map((a, i) =>
        simpleItem(
          a[0],
          a[1],
          s.royal.crown19 === i ? 'Aktuell getragen' : 'Krone auswählen',
          'chooseCrown19(' + i + ')',
          false,
          s.royal.crown19 === i ? 'Aktiv' : '',
        ),
      ),
    ) + btn('Schließen', 'closeModal()'),
  );
}
function chooseCrown19(i) {
  if (!s.alive || !s.royal || !CROWNS19[i]) return;
  s.royal.crown19 = i;
  forceClose();
  finish('Krone ausgewählt.');
}
function abdicationModal19() {
  if (!s?.alive || s.royal?.rank !== 0 || s.age < 18) return;
  const h = royalHeir(s);
  modal(
    'Freiwillige Abdankung',
    '<p>Du legst die regionale Krone nieder. ' +
      esc(h ? h.name + ' übernimmt den Thron.' : 'Ein neues Königshaus übernimmt den Thron.') +
      ' Dein Privatvermögen und dein Leben bleiben erhalten. Die Kaiserwürde wird im Fall deiner Abdankung neu gewählt.</p>' +
      btn('Abdankung bestätigen', 'abdicate19(false)', 'danger') +
      btn('Abbrechen', 'closeModal()'),
  );
}
function transferCrown19(l, revolt = false) {
  const r = l.royal;
  if (!r || r.rank !== 0) return false;
  const k = region16(l),
    h = revolt ? null : royalHeir(l),
    w = r.imperial,
    oldTitle = royalTitle(l);
  if (h) {
    h.crown19 = k;
    h.royalRank = 0;
    h.region16 = k;
  }
  r.houseHistory19.push({
    year: birthYear(l),
    title: oldTitle,
    successor: h?.name || 'Neues Königshaus',
    reason: revolt ? 'Revolution' : 'Abdankung',
  });
  r.rank = 1;
  r.address = royalDefaultAddress(1);
  r.succession = false;
  r.parentId = null;
  r.formerMonarch19 = true;
  delete r.heirId18;
  if (w) {
    w.rulers[w.state] = h
      ? { id: h.id, name: h.name, gender: h.gender, age: h.age, respect: 65, royalRank: 0, alive: true }
      : rulerNpc16(w.state);
    if (w.emperor?.player) {
      w.emperor = null;
      w.election = null;
      automaticElection16(l, revolt ? 'Neuwahl nach Revolution' : 'Neuwahl nach Abdankung');
    }
  }
  const title = revolt ? 'Revolution: Du verlierst die Krone' : 'Du dankst freiwillig ab';
  addLog(
    l,
    title + (h ? '. ' + h.name + ' übernimmt den Thron.' : '. Eine neue Dynastie übernimmt die Krone.'),
    'Königshaus',
    revolt ? 'bad' : 'normal',
  );
  newsAdd19(l, 'Hofzeitung', title, oldTitle);
  initWorld19(l);
  return true;
}
function abdicate19() {
  if (!s.alive || s.age < 18 || !transferCrown19(s, false)) return;
  forceClose();
  finish('Thron übergeben.');
}
function buildCastleModal19() {
  if (!s.royal || s.age < 18) return;
  const cost = price(s, 12000000);
  modal(
    'Eigenes Schloss bauen',
    '<p>Neubau in ' +
      esc(s.city) +
      ' · Baukosten ' +
      fmt(cost) +
      ' · sofortige Fertigstellung im Spiel.</p><div class="field"><label>Schlossname</label><input id="castleName19" maxlength="45" value="Schloss ' +
      esc(s.city) +
      '"></div>' +
      btn('Schloss errichten', 'buildCastle19()', 'primary', s.cash < cost) +
      btn('Abbrechen', 'closeModal()'),
  );
}
function buildCastle19() {
  const name = $('#castleName19')?.value.trim().slice(0, 45),
    cost = price(s, 12000000);
  if (!s.alive || !s.royal || s.age < 18 || !name || s.cash < cost) return;
  spend(s, cost, 'Schlossbau');
  s.assets.push({
    id: id(),
    kind: 'house',
    name,
    icon: '🏰',
    purchase: cost,
    value: cost,
    maintenance: price(s, 180000),
    royalCastle: 1000 + Date.now(),
  });
  addLog(s, 'Du lässt ' + name + ' errichten.', 'Besitz', 'good');
  forceClose();
  finish('Schloss fertiggestellt.');
}
const castlePage19 = royalCastlesPage;
royalCastlesPage = function () {
  return (
    castlePage19() +
    simpleGroup(
      'Schlossbau',
      simpleItem(
        '🏗️',
        'Eigenes Schloss errichten',
        'Baue eine neue Residenz mit eigenem Namen',
        'buildCastleModal19()',
        s.age < 18,
      ),
    )
  );
};
const castleProfile19 = royalCastleProfile;
royalCastleProfile = function (aid) {
  castleProfile19(aid);
  const a = s.assets.find((x) => x.id === aid && x.royalCastle),
    el = document.querySelector('.modal');
  if (a && el && s.age >= 18)
    el.insertAdjacentHTML(
      'beforeend',
      simpleGroup(
        'Modernisierung',
        simpleItem(
          '🛠️',
          'Schloss renovieren',
          'Kosten ' + fmt(Math.round(a.value * 0.04)) + ' · Wertsteigerung',
          'renovationModal(' + JSON.stringify(aid) + ')',
          a.renovatedAge === s.age || s.cash < Math.round(a.value * 0.04),
        ),
      ),
    );
};
const baseRoyalPage19 = royalPageV12;
royalPageV12 = function () {
  initWorld19(s);
  const r = s.royal,
    html = baseRoyalPage19();
  return html
    .replace(
      '</header>',
      '</header>' +
        simpleGroup('Dynastie & Diplomatie', [
          simpleItem(
            '🤝',
            'Königshäuser & Bündnisse',
            diplomacyAvg19(s) + ' % Vertrauen · Staatsbesuche und Rivalitäten',
            'diplomacyModal19()',
          ),
          simpleItem('👑', 'Krone auswählen', CROWNS19[r.crown19]?.[1] || 'Goldkrone', 'crownModal19()'),
          simpleItem('🌳', 'Dynastiechronik', 'Herrscher, Generationen und Nachfolge', 'dynastyModal19()'),
          r.rank === 0
            ? simpleItem('📜', 'Abdanken', 'Krone freiwillig übergeben', 'abdicationModal19()', s.age < 18)
            : '',
        ]),
    )
    .replace(
      '<section class="royal-banner">',
      '<section class="royal-banner" style="border-color:' + (CROWNS19[r.crown19]?.[2] || '#d9ad47') + '">',
    );
};
function dynastyModal19() {
  const w = s.world19,
    r = s.royal;
  modal(
    'Dynastiechronik',
    dynastyCard() +
      simpleGroup(
        'Königliche Chronik',
        [...(w.dynasty || []), ...(r?.houseHistory19 || [])]
          .slice()
          .reverse()
          .map(
            (x) =>
              '<article class="world-news19"><small>' +
              x.year +
              ' · ' +
              esc(x.reason || 'Thronfolge') +
              '</small><h3>' +
              esc(x.title || x.name) +
              '</h3><p>' +
              esc(x.successor ? 'Nachfolge: ' + x.successor : '') +
              '</p></article>',
          ),
      ) +
      btn('Familienstammbaum', 'forceClose();go("family","tree")', 'primary') +
      btn('Schließen', 'closeModal()'),
  );
}
const royalDate19 = showDatingOptions;
showDatingOptions = function () {
  royalDate19();
  if (s.royal && s.age >= 18 && !s.partner && !s.used.date && dates.length) {
    for (const p of dates) {
      const k = pick(KINGDOMS16.filter((x) => x[0] !== region16(s)))[0];
      p.originHouse19 = k;
      p.hobby = 'Königshaus ' + landName16(k);
      p.royalRank = 1;
    }
    const el = document.querySelector('.modal');
    if (el)
      el.insertAdjacentHTML(
        'beforeend',
        '<section class="world-news19"><h3>Königshäuser der Kandidaten</h3>' +
          dates.map((p) => '<p>' + esc(p.name) + ' · ' + esc(landName16(p.originHouse19)) + '</p>').join('') +
          '</section>',
      );
  }
};
const weddingBase19 = completeWedding;
completeWedding = function (i) {
  const p = currentPartner(),
    was = s.married;
  weddingBase19(i);
  if (!was && s.married && s.royal && p?.originHouse19) {
    initWorld19(s);
    const d = s.royal.diplomacy19[p.originHouse19];
    if (d) {
      d.relation = clamp(d.relation + 25);
      d.allied = true;
    }
    newsAdd19(
      s,
      'Hofzeitung',
      'Königliche Hochzeit verbindet zwei Häuser',
      s.name + ' und ' + p.name + ' · ' + landName16(p.originHouse19),
    );
    finish();
  }
};
/* Civil careers retain the existing party/election ladder. Local and state executive offices
   are additional ballots with the same five-question campaign and annual income system. */
let pendingOffice19 = null;
const rankBase19 = politicalRank;
politicalRank = function (l, r) {
  const o = OFFICES19.find((x) => x.key === (l.politics?.office19 || (l === s && pendingOffice19) || null));
  return o && r === o.rank ? o.name : rankBase19(l, r);
};
const grossBase19 = grossPay;
grossPay = function (l) {
  const o = OFFICES19.find((x) => x.key === l.politics?.office19);
  return o && l.politics.rank === o.rank && l.politics.paid ? salary(l, o.pay) : grossBase19(l);
};
function customPartyModal19() {
  if (s.age < 18 || s.royal || s.politics.party) return;
  modal(
    'Eigene Partei gründen',
    '<p>Gründe eine fiktive Partei und starte deine politische Laufbahn.</p><div class="field"><label>Parteiname</label><input id="partyName19" maxlength="40" placeholder="Bürger für die Zukunft"></div><div class="field"><label>Kürzel</label><input id="partyShort19" maxlength="5" placeholder="BZ"></div><div class="field"><label>Schwerpunkt</label><select id="partyGoal19"><option>Bildung und Soziales</option><option>Wirtschaft und Digitalisierung</option><option>Umwelt und Verkehr</option><option>Gemeinwohl und Reformen</option></select></div>' +
      btn('Partei gründen', 'createParty19()', 'primary'),
  );
}
function createParty19() {
  if (!s.alive || s.age < 18 || s.royal || s.politics.party || s.company) return;
  const name = $('#partyName19')?.value.trim(),
    short = $('#partyShort19')?.value.trim().toUpperCase(),
    desc = $('#partyGoal19')?.value;
  if (
    !name ||
    !/^[\p{L}\p{N} .-]{2,40}$/u.test(name) ||
    !/^[A-ZÄÖÜ0-9]{2,5}$/.test(short) ||
    PARTIES.some((p) => p.short === short || p.name === name)
  ) {
    toast('Bitte einen eindeutigen Namen und ein gültiges Kürzel angeben.');
    return;
  }
  initWorld19(s);
  if (s.world19.customParties.length >= 5) {
    toast('Du hast bereits fünf Parteien gegründet.');
    return;
  }
  const p = { id: 'party19' + id(), name, short, desc, color: '#346d8a' };
  s.world19.customParties.push(p);
  syncParties19(s);
  enterPaidParty(p.id);
  newsAdd19(s, 'Politik', 'Neue Partei: ' + name, desc);
  forceClose();
  finish('Partei gegründet.');
}
function officeEligible19(o) {
  if (
    !o ||
    s.country !== 'DE' ||
    s.royal ||
    s.company ||
    s.age < 18 ||
    !s.politics.party ||
    s.politics.rank < o.min ||
    s.politics.rank > o.rank ||
    s.politics.lastElectionAge === s.age ||
    (o.rank === 2 && s.politics.years < 2)
  )
    return false;
  return true;
}
function officeStart19(i) {
  const o = OFFICES19[i];
  if (!officeEligible19(o)) return;
  pendingOffice19 = o.key;
  politicalCampaign = { rank: o.rank, answers: [] };
  modal(
    'Kandidatur: ' + o.name,
    '<p>Die Bevölkerung entscheidet über deine Kandidatur. Beantworte fünf Fragen zum Wahlprogramm.</p>' +
      btn('Wahlkampf beginnen', 'campaignQuestion()', 'primary') +
      btn('Abbrechen', 'pendingOffice19=null;politicalCampaign=null;closeModal()'),
  );
}
const startCampaign19 = startCampaign;
startCampaign = function (rank) {
  pendingOffice19 = null;
  return startCampaign19(rank);
};
const electionApply19 = applyElection;
applyElection = function (l, answers, rank) {
  const previous = l.politics.office19,
    office = pendingOffice19;
  delete l.politics.office19;
  if (office) l.politics.office19 = office;
  const result = electionApply19(l, answers, rank);
  if (!result.won) {
    if (previous) l.politics.office19 = previous;
    else delete l.politics.office19;
  }
  pendingOffice19 = null;
  return result;
};
const baseEndCampaign19 = endCampaign;
endCampaign = function () {
  const office = pendingOffice19,
    old = s.politics.office19;
  baseEndCampaign19();
  if (office && s.politics.office19 === office && s.politics.record[0]?.won) {
    s.politics.record[0].office19 = office;
    s.job = null;
    s.parttime = null;
    s.study = null;
    s.retired = false;
    newsAdd19(s, 'Politik', s.name + ' gewinnt die Wahl zum ' + OFFICES19.find((x) => x.key === office).name);
    save();
  } else if (old && s.politics.rank === 0) delete s.politics.office19;
};
function taxModal19() {
  if (s.royal || s.politics.rank < 2 || !s.politics.paid) return;
  modal(
    'Steuerpolitik',
    simpleMetrics([
      ['Aktueller Spielsteuersatz', Math.round((s.world19.tax19 ?? ctry(s).tax) * 100) + ' %'],
      ['Wählerzustimmung', s.politics.support + ' %'],
    ]) +
      simpleGroup('Gesetzesvorschlag', [
        simpleItem(
          '📉',
          'Steuern senken',
          '−3 Prozentpunkte, Bürger und Wirtschaft entlasten',
          'taxVote19(-3)',
          !!s.used.tax19,
        ),
        simpleItem(
          '⚖️',
          'Steuern beibehalten',
          'Haushaltsplanung stabil halten',
          'taxVote19(0)',
          !!s.used.tax19,
        ),
        simpleItem(
          '🏛️',
          'Steuern erhöhen',
          '+3 Prozentpunkte, öffentliche Einnahmen erhöhen',
          'taxVote19(3)',
          !!s.used.tax19,
        ),
      ]) +
      btn('Schließen', 'closeModal()'),
  );
}
function taxVote19(delta) {
  if (s.royal || s.politics.rank < 2 || !s.politics.paid || s.used.tax19 || ![-3, 0, 3].includes(delta))
    return;
  s.used.tax19 = 1;
  const seats = ensureSeats(),
    g = s.gov,
    yes = Object.entries(seats).reduce(
      (n, [k, v]) =>
        n + Math.round(v * (k === s.politics.party ? 1 : g.coalition.includes(k) ? 0.8 : rand(20, 65) / 100)),
      0,
    );
  if (yes >= 51) {
    s.world19.tax19 = clamp((s.world19.tax19 ?? ctry(s).tax) + delta / 100, 0.1, 0.45);
    s.politics.support = clamp(s.politics.support + (delta < 0 ? 4 : delta > 0 ? -4 : 1));
  }
  const result = yes >= 51 ? 'Angenommen' : 'Abgelehnt';
  newsAdd19(s, 'Politik', 'Steuergesetz: ' + result, yes + ' Ja-Stimmen im Parlament.');
  addLog(
    s,
    'Steuergesetz: ' + result + ' (' + yes + ' Ja-Stimmen).',
    'Politik',
    yes >= 51 ? 'good' : 'normal',
  );
  forceClose();
  finish();
  modal(
    'Steuergesetz',
    simpleMetrics([
      ['Ja', yes],
      ['Nein', 100 - yes],
      ['Ergebnis', result],
      ['Steuern', Math.round((s.world19.tax19 ?? ctry(s).tax) * 100) + ' %'],
    ]) + btn('Schließen', 'closeModal()', 'primary'),
  );
}
const taxBase19 = taxRateV11;
taxRateV11 = function (l, gross, kind) {
  const base = taxBase19(l, gross, kind);
  return gross > 0 && kind !== 'training' && l.world19?.tax19 != null
    ? clamp(base + l.world19.tax19 - ctry(l).tax, 0.04, 0.49)
    : base;
};
const politicsBase19 = politicsView;
politicsView = function () {
  initWorld19(s);
  syncParties19(s);
  const p = s.politics;
  return (
    politicsBase19() +
    simpleGroup('Neue politische Wege', [
      !p.party
        ? simpleItem(
            '🏛️',
            'Eigene Partei gründen',
            'Name, Kürzel und Programm bestimmen',
            'customPartyModal19()',
            s.age < 18 || !!s.company,
          )
        : '',
      ...OFFICES19.map((o, i) =>
        simpleItem(
          '🗳️',
          o.name,
          fmt(salary(s, o.pay)) + ' brutto/Jahr · ' + (p.office19 === o.key ? 'Im Amt' : 'Kandidatur'),
          'officeStart19(' + i + ')',
          !officeEligible19(o),
        ),
      ),
      p.rank >= 2 ? simpleItem('💶', 'Steuergesetz', 'Steuern im Parlament verändern', 'taxModal19()') : '',
    ])
  );
};
function schoolPresidentModal19() {
  if (!hasSchool() || s.age < 10) return;
  const w = s.school.studentPresident19;
  if (w?.age === s.age) {
    modal(
      'Schülersprecherwahl',
      simpleMetrics([
        ['Dein Ergebnis', w.votes + ' / 100'],
        ['Mandat', w.won ? 'Gewonnen' : 'Nicht gewonnen'],
      ]) + btn('Schließen', 'closeModal()'),
    );
    return;
  }
  modal(
    'Schülersprecherwahl',
    '<p>Du trittst für die gesamte Schule an. Was ist dein Wahlversprechen?</p>' +
      [
        'Regelmäßige Schülerbefragungen und bessere Schul-AGs',
        'Mehr Schulfeste und Sportangebote',
        'Alles kostenlos, ohne zu erklären wie',
      ]
        .map((a, i) => '<button class="option" onclick="schoolPresidentVote19(' + i + ')">' + a + '</button>')
        .join(''),
  );
}
function schoolPresidentVote19(i) {
  if (!hasSchool() || s.age < 10 || s.school.studentPresident19?.age === s.age || ![0, 1, 2].includes(i))
    return;
  const votes = clamp(
      Math.round(
        s.school.reputation * 0.4 +
          s.skills.social * 0.25 +
          (s.school.election.won ? 15 : 0) +
          [28, 20, -8][i] +
          rand(-6, 6),
      ),
      0,
      100,
    ),
    won = votes >= 51;
  s.school.studentPresident19 = { age: s.age, votes, won };
  if (won) {
    s.rep = clamp(s.rep + 8);
    s.school.reputation = clamp(s.school.reputation + 10);
  }
  addLog(
    s,
    'Schülersprecherwahl: ' +
      votes +
      ' von 100 Stimmen. ' +
      (won ? 'Du wurdest gewählt!' : 'Du hast nicht gewonnen.'),
    'Schule',
    won ? 'good' : 'normal',
  );
  forceClose();
  finish();
  schoolPresidentModal19();
}
const schoolSimple19 = simpleSchool;
simpleSchool = function () {
  return (
    schoolSimple19() +
    (hasSchool() && s.age >= 10
      ? simpleGroup(
          'Schülermitbestimmung',
          simpleItem(
            '🗳️',
            'Schülersprecherwahl',
            s.school.studentPresident19?.age === s.age
              ? s.school.studentPresident19.won
                ? 'Du bist Schülersprecher/in'
                : 'Ergebnis ansehen'
              : 'Für die gesamte Schule kandidieren',
            'schoolPresidentModal19()',
          ),
        )
      : '')
  );
};
const schoolDetailed19 = schoolView;
schoolView = function () {
  return (
    schoolDetailed19() +
    (hasSchool() && s.age >= 10 && (!tab || tab === 'summary' || tab === 'election')
      ? simpleGroup(
          'Schülermitbestimmung',
          simpleItem(
            '🗳️',
            'Schülersprecherwahl',
            'Für die gesamte Schule kandidieren',
            'schoolPresidentModal19()',
          ),
        )
      : '')
  );
};
function awardsModal19() {
  initWorld19(s);
  const a = s.world19.awards;
  modal(
    'Auszeichnungen & Bekanntheit',
    simpleMetrics([
      ['Bekanntheit', s.fame + ' %'],
      ['Auszeichnungen', a.length],
    ]) +
      simpleGroup(
        'Deine Preise',
        a.map(
          (x) =>
            '<article class="world-news19"><h3>🏆 ' +
            esc(x.title) +
            '</h3><p>' +
            x.year +
            ' · ' +
            esc(x.category) +
            '</p></article>',
        ),
      ) +
      simpleGroup('Kultur & Film', [
        simpleItem(
          '🎤',
          'Großer öffentlicher Auftritt',
          'Bekanntheit als Sänger/in oder Schauspieler/in steigern',
          'perform()',
          !s.job || !jobInfo(s)?.skill || !!s.used.perform,
        ),
      ]) +
      btn('Schließen', 'closeModal()'),
  );
}
function addAward19(l, title, category) {
  const w = l.world19;
  if (w.awards.some((a) => a.title === title)) return;
  w.awards.push({ title, category, year: birthYear(l) });
  l.rep = clamp(l.rep + 6);
  addLog(l, 'Auszeichnung: ' + title + '!', 'Auszeichnungen', 'good');
  newsAdd19(l, 'Kultur', l.name + ' erhält ' + title, category);
}
const careerSimple19 = simpleCareer;
simpleCareer = function () {
  return (
    careerSimple19() +
    (!s.royal
      ? simpleGroup(
          'Erfolge',
          simpleItem(
            '🏆',
            'Auszeichnungen & Karriere',
            s.fame + ' % Bekanntheit · ' + s.world19.awards.length + ' Preise',
            'awardsModal19()',
          ),
        )
      : '')
  );
};
const activitySimple19 = simpleActivities;
simpleActivities = function () {
  return (
    activitySimple19() +
    simpleGroup('Welt & Erfolge', [
      simpleItem(
        '📰',
        'Zeitung & internationale Nachrichten',
        'Neuigkeiten aus deiner Spielwelt',
        'newsModal19()',
      ),
      simpleItem('🏆', 'Auszeichnungen', 'Preise und Bekanntheit', 'awardsModal19()'),
      simpleItem(
        '✈️',
        'Reisen und Auswandern',
        'Entdecke andere Länder',
        'forceClose();go("activity","travelplus")',
        s.age < 18,
      ),
    ])
  );
};
const homeSimple19 = simpleHome;
simpleHome = function () {
  const latest = s.world19.news[0];
  return homeSimple19().replace(
    '</header>',
    '</header>' +
      simpleGroup(
        'Zeitung',
        simpleItem(
          '📰',
          'Nachrichten',
          latest ? latest.title : 'Die Ereignisse deiner Spielwelt',
          'newsModal19()',
        ),
      ),
  );
};
const detailedHome19 = homeView;
homeView = function () {
  return (
    detailedHome19() +
    simpleGroup('Zeitung', simpleItem('📰', 'Nachrichten', 'Meldungen aus deiner Spielwelt', 'newsModal19()'))
  );
};
const familySimple19 = simpleFamily;
simpleFamily = function () {
  return (
    familySimple19() +
    simpleGroup(
      'Generationen',
      simpleItem('🌳', 'Dynastiechronik', 'Alle Generationen und königlichen Nachfolgen', 'dynastyModal19()'),
    )
  );
};
const personProfile19 = personModal;
personModal = function (pid) {
  personProfile19(pid);
  const p = s.family.find((x) => x.id === pid),
    el = document.querySelector('.modal');
  if (!p || !el) return;
  el.insertAdjacentHTML(
    'beforeend',
    '<section class="world-news19"><h3>Persönlichkeit: ' +
      esc(p.trait19 || trait19(p)) +
      '</h3>' +
      (p.lifeEvents19 || [])
        .slice(0, 5)
        .map((e) => '<p>' + e.year + ' · ' + esc(e.text) + '</p>')
        .join('') +
      '</section>',
  );
};
function autonomous19(l) {
  for (const p of l.family) {
    if (!p.alive || p.age < 18 || p.age >= 67 || p.royalRank != null || Math.random() > 0.13) continue;
    const trait = p.trait19;
    let text;
    if (trait === 'Ehrgeizig') {
      p.income = Math.round(p.income * 1.1);
      text = 'wurde befördert und verdient mehr.';
    } else if (trait === 'Kreativ') {
      p.job = pick([' Musiker/in', 'Künstler/in', 'Designer/in']).trim();
      p.income = Math.max(p.income, salary(l, 32000));
      text = 'beginnt eine kreative Berufslaufbahn.';
    } else if (trait === 'Abenteuerlustig') {
      p.home19 = pick(Object.keys(COUNTRIES).filter((k) => k !== l.country));
      text = 'verbringt ein Jahr in ' + COUNTRIES[p.home19].name + '.';
    } else if (trait === 'Fürsorglich') {
      p.relation = clamp(p.relation + 5);
      text = 'engagiert sich ehrenamtlich.';
    } else if (trait === 'Gesellig') {
      p.relation = clamp(p.relation + 4);
      text = 'organisiert ein Familientreffen.';
    } else {
      p.wealth = Math.round(p.wealth + salary(l, 1500));
      text = 'spart für die Zukunft.';
    }
    p.lifeEvents19.unshift({ year: birthYear(l), text });
    p.lifeEvents19 = p.lifeEvents19.slice(0, 12);
    addLog(l, p.name + ' ' + text, 'Familie');
  }
}
const yearOld19 = yearAdvance;
yearAdvance = function (l, opts) {
  initWorld19(l);
  const age = l.age,
    oldCompany = l.company?.name,
    wasRank = l.royal?.rank,
    oldOffice = l.politics.office19;
  yearOld19(l, opts);
  if (l.age === age) return;
  initWorld19(l);
  if (l.politics.rank === 0 && oldOffice) delete l.politics.office19;
  if (!l.alive) return;
  autonomous19(l);
  const headline = pick(NEWS19);
  newsAdd19(l, 'Welt', COUNTRIES[headline[0]].flag + ' ' + COUNTRIES[headline[0]].name + ' · ' + headline[1]);
  if (oldCompany && !l.company)
    newsAdd19(
      l,
      'Wirtschaft',
      oldCompany + ' hat den Betrieb eingestellt.',
      'Insolvenz oder Geschäftsaufgabe in der Simulation.',
    );
  if (cycleV11(l).name === 'Rezession')
    newsAdd19(
      l,
      'Wirtschaft',
      'Rezession belastet Unternehmen',
      'Schwächere Nachfrage und geringeres Wachstum.',
    );
  if (l.job?.id === 'singer' && l.fame >= 55) addAward19(l, 'Goldene Note', 'Musik');
  if (['actor', 'filmstar'].includes(l.job?.id) && l.fame >= 55)
    addAward19(l, 'Goldener Filmpreis', 'Schauspiel');
  if (l.fame >= 90) addAward19(l, 'Internationaler Starpreis', 'Kultur');
  if (l.job?.id === 'professor19' && l.job.level >= 2) addAward19(l, 'Forschungspreis', 'Wissenschaft');
  if (['teacher', 'primary'].includes(l.job?.id) && l.job.level === jobInfo(l)?.levels.length - 1)
    addAward19(l, 'Ehrenpreis für Bildung', 'Schulleitung');
  if (l.royal) {
    const r = l.royal;
    if (r.rank === 0) {
      r.lowYears19 = r.public16.popularity < 20 ? r.lowYears19 + 1 : 0;
      if (r.lowYears19 === 1) {
        addLog(l, 'Proteste gegen das Königshaus: Deine Beliebtheit ist unter 20 %.', 'Königshaus', 'bad');
        newsAdd19(
          l,
          'Hofzeitung',
          'Proteste fordern Reformen',
          'Bei einem weiteren Jahr unter 20 % droht der Thronverlust.',
        );
      }
      if (r.lowYears19 >= 2) transferCrown19(l, true);
    }
    if (wasRank !== r.rank && r.rank === 0)
      r.houseHistory19.push({ year: birthYear(l), title: royalTitle(l), reason: 'Thronbesteigung' });
    if (r.rank === 0 && r.respect >= 95 && r.duties >= 10) addAward19(l, 'Orden des Volkes', 'Königshaus');
  }
  const h = l.history.at(-1);
  if (h?.age === l.age) {
    h.cash = l.cash;
    h.wealth = netWorth(l);
  }
};
const childContinue19 = continueChild;
continueChild = function (pid) {
  const old = s;
  initWorld19(old);
  const prior = JSON.parse(JSON.stringify(old.world19)),
    r = old.royal;
  const oldTitle = r ? royalTitle(old) : status(old),
    oldHeir = r && royalHeir(old);
  childContinue19(pid);
  if (s === old) return;
  const newState = s.world19 || {};
  s.world19 = {
    ...newState,
    news: prior.news.slice(0, 40),
    dynasty: [
      ...prior.dynasty,
      ...(r?.houseHistory19 || []),
      {
        year: birthYear(old),
        title: oldTitle,
        name: old.name,
        successor: s.name,
        reason: 'Generationswechsel',
      },
    ],
    customParties: prior.customParties,
    awards: [],
    schools: [],
  };
  if (s.royal && r) {
    s.royal.diplomacy19 = JSON.parse(JSON.stringify(r.diplomacy19));
    s.royal.crown19 = r.crown19;
    if (r.formerMonarch19 && old.family.find((p) => p.id === pid)?.crown19) {
      s.royal.rank = 0;
      s.royal.region16 = old.family.find((p) => p.id === pid).crown19;
      s.royal.address = royalDefaultAddress(0);
      s.royal.succession = false;
      royalEnsureBudget(s);
    }
  }
  initWorld19(s);
  syncParties19(s);
  finish();
};
/* A voluntary union is a treaty: the 16 separate election votes never change. */
const diplomatBase19 = diplomat19;
diplomat19 = function (k) {
  diplomatBase19(k);
  const d = s.royal?.diplomacy19[k],
    el = document.querySelector('.modal');
  if (el && d)
    el.insertAdjacentHTML(
      'beforeend',
      simpleGroup(
        'Dynastischer Bund',
        d.union19
          ? simpleItem(
              '🏰',
              'Königreiche im Bund',
              'Gemeinsame Repräsentation · beide behalten ihre Wahlstimme',
              'unionEnd19(' + JSON.stringify(k) + ')',
            )
          : simpleItem(
              '🏰',
              'Königreiche vereinen',
              'Freiwilliger Königshausbund · Bündnis und 90 % Vertrauen erforderlich',
              'unionJoin19(' + JSON.stringify(k) + ')',
              s.royal.rank !== 0 || s.age < 18 || !d.allied || d.relation < 90,
            ),
      ),
    );
};
function unionJoin19(k) {
  const d = s.royal?.diplomacy19[k];
  if (!s.alive || s.age < 18 || s.royal.rank !== 0 || !d?.allied || d.relation < 90 || d.union19) return;
  d.union19 = true;
  const title = 'Dynastischer Bund mit ' + landName16(k);
  addLog(s, title + ' gegründet. Beide Königreiche behalten ihre Wahlstimme.', 'Königshaus', 'good');
  newsAdd19(s, 'Hofzeitung', title);
  forceClose();
  finish();
  diplomat19(k);
}
function unionEnd19(k) {
  const d = s.royal?.diplomacy19[k];
  if (!s.alive || !d?.union19) return;
  delete d.union19;
  addLog(s, 'Der Königshausbund mit ' + landName16(k) + ' wurde beendet.', 'Königshaus');
  forceClose();
  finish();
  diplomat19(k);
}

const moveBase19 = moveCountry;
moveCountry = function () {
  const old = s.country;
  moveBase19();
  if (s.country !== old) {
    delete s.world19.tax19;
    delete s.politics.office19;
    newsAdd19(s, 'Leben', s.name + ' zieht nach ' + ctry(s).name);
    finish();
  }
};
