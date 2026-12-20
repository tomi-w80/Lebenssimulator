/* Version 25 „Eine lebendige Welt“ – Epochen-Modus.
 *
 * Grundidee: Alles hängt nur vom Kalenderjahr ab (`birthYear(l)` liefert trotz des Namens das
 * aktuelle Jahr). Spielstände aus der Gegenwart (Jahr ≥ 2024) bleiben dadurch unverändert:
 * Kurs 1, heutige Währung, alle Inhalte verfügbar.
 *
 * - Geld: In historischen Jahren läuft die ganze Wirtschaft in der Währung der Zeit
 *   (`eraRate`/`eraCurrency`, Hooks in js/02). Bei einer Währungsreform werden alle Beträge
 *   umgerechnet, jährlich steigen Löhne und Preise mit der Teuerung.
 * - Inhalte: Kataloge werden je Jahr gefiltert (Berufe, Studium, Ausbildungen, Nebenjobs) oder
 *   in der Epoche passend benannt (Fahrzeuge, Immobilien, Waren, Ausflüge, Börse, Branchen).
 * - Welt: Staatsname, Staatsform, Wahlrecht, historische Monarchien, Erfindungen, Verkehr.
 * Daten: js/35-epochen-daten.js.
 */
const PRESENT_YEAR = 2024;
const eraYear = (l) => {
  const y = l ? birthYear(l) : NaN;
  return Number.isFinite(y) ? y : PRESENT_YEAR;
};
const isHistoric = (l) => eraYear(l) < PRESENT_YEAR;
const byYear = (list, year, at = 0) => {
  let hit = null;
  for (const e of list || []) if (e[at] <= year) hit = e;
  return hit;
};

// --- Währung und Kurs ---
const eraPointCache = new Map();
function eraPoint(l) {
  if (!l) return null;
  const year = eraYear(l),
    key = l.country + ':' + year;
  if (eraPointCache.has(key)) return eraPointCache.get(key);
  let point = null;
  const list = ERA_COUNTRIES[l.country]?.money;
  if (list && year < PRESENT_YEAR) {
    let i = 0;
    while (i + 1 < list.length && list[i + 1][0] <= year) i++;
    const [from, id, name, symbol, rate] = list[i],
      next = list[i + 1];
    let r = rate;
    if (next && next[1] === id && year > from)
      r = rate + ((next[4] - rate) * (year - from)) / (next[0] - from);
    point = { id, name, symbol, rate: r, reform: list[i][5] };
  }
  eraPointCache.set(key, point);
  return point;
}
eraRate = (l) => eraPoint(l)?.rate || 1;
eraCurrency = (l) => eraPoint(l);
const currencyId = (l) => eraPoint(l)?.id || 'modern';
const round2 = (v) => Math.round((Number(v) || 0) * 100) / 100;

// Alle Geldbeträge eines Lebens mit Faktor f umrechnen. `all`: auch Guthaben und Schulden
// (Währungsreform); sonst nur Einkommen, Preise und Sachwerte (jährliche Teuerung).
function scaleMoney25(l, f, all) {
  if (!Number.isFinite(f) || f <= 0 || f === 1) return;
  const m = (o, k) => {
    if (o && typeof o[k] === 'number') o[k] = round2(o[k] * f);
  };
  if (all) {
    ['cash', 'bank', 'invest', 'loan', 'inherited', 'totalEarned', 'allTimeAssets'].forEach((k) => m(l, k));
    (l.history || []).forEach((h) => (m(h, 'wealth'), m(h, 'cash')));
    (l.yearFinance || []).forEach((x) => m(x, 'value'));
    if (l.jointAccount) ['self', 'other', 'firstSelf', 'firstOther'].forEach((k) => m(l.jointAccount, k));
    if (l.company) m(l.company, 'cash');
    if (l.royal) ['startingFortune', 'crownBudget'].forEach((k) => m(l.royal, k));
    (l.assets || []).forEach((a) => m(a, 'purchase'));
  }
  ['pension', 'rent'].forEach((k) => m(l, k));
  if (l.job) m(l.job, 'salary');
  (l.assets || []).forEach((a) => (m(a, 'value'), m(a, 'maintenance')));
  (l.family || []).forEach((p) => (m(p, 'wealth'), m(p, 'income'), m(p, 'estate')));
  if (l.company) ['wage', 'ceoPay'].forEach((k) => m(l.company, k));
  if (l.market) Object.values(l.market).forEach((x) => m(x, 'price'));
  if (l.royal) m(l.royal, 'crownAnnual');
}

// --- Welt: Staat, Staatsform, Wahlrecht, Verkehr, Erfindungen ---
function eraWorld(l) {
  const year = eraYear(l),
    c = ERA_COUNTRIES[l?.country];
  const gov = c ? byYear(c.gov, year) : null;
  return {
    year,
    period:
      byYear(
        ERA_PERIODS.map((p) => [p.from, p]),
        year,
      )?.[1] || ERA_PERIODS.at(-1),
    state: (c && byYear(c.names, year)?.[1]) || ctry(l).name,
    government: gov?.[1] || 'Parlamentarische Demokratie',
    votes: gov?.[2] || 'free',
    monarchy: gov ? gov[3] : null,
    women: c?.women || 1900,
    transport: ERA_TRANSPORT.filter((t) => t.from <= year).at(-1),
    currency: eraCurrency(l)?.name || ctry(l).currency,
    known: INVENTIONS.filter((i) => i.year <= year),
    upcoming: INVENTIONS.filter((i) => i.year > year),
  };
}
const hasTech = (l, key) => !(key in INVENTION_YEAR) || eraYear(l) >= INVENTION_YEAR[key];
const voteBlock = (l) => {
  const w = eraWorld(l);
  if (w.votes === 'none') return w.government + ': In dieser Zeit gibt es keine freien Wahlen.';
  if (l.gender === 'w' && w.year < w.women)
    return 'Frauen dürfen hier erst ab ' + w.women + ' wählen und gewählt werden.';
  return '';
};

// --- Kataloge: filtern (mit vollständigem `find`) oder je Epoche umbenennen ---
const STUDY_FROM = {
  cs: 1960,
  psychology: 1890,
  journalism: 1900,
  socialwork: 1920,
  social23: 1920,
  dentistry: 1850,
  dentistry23: 1850,
  vetmed: 1770,
  vet23: 1770,
  engineering: 1820,
  biology: 1850,
  biology23: 1850,
  physics: 1800,
  geography: 1800,
  economy: 1800,
  politics: 1900,
  history: 1800,
};
const TRAINING_FROM = {
  it: 1965,
  electric: 1890,
  mechanic: 1890,
  police: 1830,
  pilot: 1920,
  rescue: 1970,
  flightcrew: 1930,
  media: 1950,
  logistics: 1950,
  dentalass: 1950,
  optician: 1850,
  banking: 1850,
  rail: 1835,
  train23: 1835,
  fire: 1850,
  fire23: 1850,
  educator: 1850,
  administration: 1800,
  hotel: 1850,
  hotel23: 1850,
  nurse: 1860,
};
const PARTTIME_FROM = {
  web: 1995,
  cinema: 1895,
  campus: 1950,
  service: 1950,
  editor: 1650,
  library: 1700,
  museum: 1850,
  office: 1880,
  petcare: 1900,
  paper: 1650,
  cafe: 1700,
  retail: 1850,
  guide: 1850,
};
function filterCatalog25(arr, available, keep) {
  if (!Array.isArray(arr)) return;
  if (!arr.all25) {
    Object.defineProperty(arr, 'all25', { value: arr.slice(), enumerable: false });
    // Nachschlagen per ID findet auch Einträge anderer Epochen (laufender Beruf, alter Abschluss).
    Object.defineProperty(arr, 'find', {
      value: (fn) => Array.prototype.find.call(arr.all25, fn),
      enumerable: false,
      writable: true,
    });
  }
  const list = arr.all25.filter((x) => available(x) || keep.has(x.id));
  arr.splice(0, arr.length, ...list);
}
const SKINS25 = {
  VEHICLES: [
    [
      [1900, 'Reitpferd', '🐴'],
      [1950, 'Gebrauchtes Motorrad', '🏍️'],
    ],
    [
      [1900, 'Einspänner-Kutsche', '🛞'],
      [1930, 'Automobil', '🚙'],
    ],
    [
      [1900, 'Zweispänner-Kutsche', '🐎'],
      [2010, 'Mittelklassewagen', '🚘'],
    ],
    [
      [1900, 'Reisekutsche', '🐎'],
      [1990, 'Kombi', '🚙'],
    ],
    [
      [1900, 'Prunkkutsche', '👑'],
      [1950, 'Luxusautomobil', '🏎️'],
    ],
    [
      [1900, 'Segelschiff', '⛵'],
      [1950, 'Dampfjacht', '🛥️'],
    ],
  ],
  PROPERTIES: [
    [[1850, 'Kleine Kate', '🛖']],
    [[1850, 'Wohnung im Bürgerhaus', '🏘️']],
    [[1850, 'Handwerkerhaus', '🏚️']],
    [[1850, 'Bauernhof', '🏡']],
    [[1850, 'Bürgerhaus', '🏛️']],
    [[1850, 'Herrenhaus', '🏰']],
    [[1850, 'Landgut am Meer', '🌊']],
  ],
  GOODS: {
    Smartphone: [
      [1876, 'Taschenuhr', '⌚'],
      [1996, 'Telefonapparat', '☎️'],
      [2007, 'Handy', '📟'],
    ],
    Laptop: [
      [1870, 'Schreibpult', '🪶'],
      [1981, 'Schreibmaschine', '⌨️'],
      [1995, 'Personal Computer', '🖥️'],
    ],
    Spielkonsole: [
      [1890, 'Brettspiel', '♟️'],
      [1975, 'Modelleisenbahn', '🚂'],
    ],
    Digitalpiano: [
      [1700, 'Laute', '🪕'],
      [1980, 'Klavier', '🎹'],
    ],
    Sneaker: [[1920, 'Lederstiefel', '👢']],
    'Vintage-Jacke': [[1950, 'Wollmantel', '🧥']],
    'Signiertes Sporttrikot': [[1900, 'Signierter Kupferstich', '🖼️']],
    'Sammler-Basketball': [[1891, 'Lederball', '⚽']],
    'Sammler-Teddybär': [[1903, 'Holzpuppe', '🪆']],
  },
  OUTINGS: {
    Kino: [[1895, 'Theater', '🎭', 'Ein Schauspiel ansehen']],
    'Zoo besuchen': [[1828, 'Tiermenagerie', '🦁', 'Exotische Tiere bestaunen']],
    'Museum besuchen': [[1750, 'Kunstkammer', '🏺', 'Raritäten bestaunen']],
    'Salon & Wellness': [[1900, 'Badehaus', '🛁', 'Baden und entspannen']],
    Freizeitpark: [[1955, 'Jahrmarkt', '🎡', 'Karussell und Gaukler']],
  },
  MARKET_FUNDS: {
    world: [[1970, 'Handelskompanien', '🚢']],
    tech: [
      [1835, 'Manufakturen', '🏭'],
      [1960, 'Eisenbahn & Industrie', '🚂'],
      [1990, 'Elektro & Chemie', '⚗️'],
    ],
    consumer: [[1900, 'Kolonialwaren', '☕']],
    green: [[1990, 'Landwirtschaft & Forst', '🌾']],
    bonds: [[1900, 'Staatsanleihen', '📜']],
  },
  BUSINESS_INDUSTRIES: {
    tech: [
      [1950, 'Feinmechanik', '⚙️'],
      [1980, 'Elektronik', '🔌'],
    ],
    electronics: [
      [1880, 'Uhrmacherei', '🕰️'],
      [1950, 'Radio- und Gerätebau', '📻'],
    ],
    gaming: [[1975, 'Spielwaren', '🧸']],
    energy: [[1880, 'Mühlenbetrieb', '🌬️']],
    logistics: [[1900, 'Fuhrunternehmen', '🐎']],
    beauty: [[1900, 'Barbierstube', '💈']],
    restaurant: [[1800, 'Wirtshaus', '🍺']],
    hotel19: [[1850, 'Gasthof', '🛏️']],
    fashion: [[1850, 'Schneiderei', '🧵']],
    accessories: [[1850, 'Goldschmiede', '💍']],
  },
};
// Ein Eintrag [bis Jahr, Name, Symbol, Text?] gilt, solange das Jahr kleiner als „bis“ ist.
const skinFor = (rules, year) => (rules || []).find((r) => year < r[0]) || null;
function skin25(entry, rules, year, fields) {
  if (!entry) return;
  if (!entry.orig25)
    Object.defineProperty(entry, 'orig25', {
      value: fields.map((f) => entry[f]),
      enumerable: false,
    });
  const r = skinFor(rules, year);
  fields.forEach((f, i) => (entry[f] = r && r[i + 1] !== undefined ? r[i + 1] : entry.orig25[i]));
}
let catalogKey25 = '';
let historicJobsAdded25 = false;
function syncEraCatalogs(l) {
  const year = eraYear(l),
    key = year + ':' + (l?.job?.id || '') + ':' + (l?.study?.id || '');
  if (key === catalogKey25) return;
  catalogKey25 = key;
  const inUse = new Set(
    [l?.job?.id, l?.study?.id, ...(l?.degrees || []).map((d) => d.id || d)].filter(Boolean),
  );
  if (!historicJobsAdded25) {
    // Historische Berufe einmalig in den Gesamtkatalog aufnehmen.
    filterCatalog25(JOBS, () => true, new Set());
    for (const [id, name, icon, sal, requires, levels, from, to] of HISTORIC_JOBS)
      if (!JOBS.all25.some((j) => j.id === id))
        JOBS.all25.push({
          id,
          name,
          icon,
          salary: sal,
          // Ohne Voraussetzung kein leeres Array: hasQualification() würde sonst nie zutreffen.
          ...(requires.length ? { requires } : {}),
          levels,
          from25: from,
          to25: to,
          sector: 'Historische Berufe',
        });
    historicJobsAdded25 = true;
  }
  filterCatalog25(
    JOBS,
    (j) => year >= (j.from25 ?? JOB_FROM[j.id] ?? -Infinity) && year < (j.to25 ?? Infinity),
    inUse,
  );
  filterCatalog25(STUDIES, (x) => year >= (STUDY_FROM[x.id] ?? -Infinity), inUse);
  filterCatalog25(TRAINING, (x) => year >= (TRAINING_FROM[x.id] ?? -Infinity), inUse);
  filterCatalog25(
    PARTTIME_JOBS,
    (x) => year >= (PARTTIME_FROM[x.id] ?? -Infinity),
    new Set([l?.parttime?.id]),
  );
  VEHICLES.forEach((v, i) => skin25(v, SKINS25.VEHICLES[i], year, ['name', 'icon']));
  PROPERTIES.forEach((v, i) => skin25(v, SKINS25.PROPERTIES[i], year, ['name', 'icon']));
  for (const list of [GOODS, typeof MORE_GOODS !== 'undefined' ? MORE_GOODS : []])
    list.forEach((g) => {
      const rules = SKINS25.GOODS[g.orig25 ? g.orig25[1] : g[1]];
      if (rules)
        skin25(
          g,
          rules.map((r) => [r[0], r[2], r[1]]),
          year,
          [0, 1],
        );
    });
  OUTINGS.forEach((o) => {
    const rules = SKINS25.OUTINGS[o.orig25 ? o.orig25[1] : o[1]];
    if (rules)
      skin25(
        o,
        rules.map((r) => [r[0], r[2], r[1], r[3]]),
        year,
        [0, 1, 3],
      );
  });
  MARKET_FUNDS.forEach((f) => skin25(f, SKINS25.MARKET_FUNDS[f.id], year, ['name', 'icon']));
  BUSINESS_INDUSTRIES.forEach((b) => skin25(b, SKINS25.BUSINESS_INDUSTRIES[b.id], year, ['name', 'icon']));
}

// --- Sprache der Epoche (Schulnamen, Führerschein, Adelstitel) ---
function eraText(l, text) {
  if (typeof text !== 'string' || !l || !isHistoric(l)) return text;
  const year = eraYear(l);
  let t = text;
  const school = ERA_SCHOOLS.find((x) => year < x.until);
  if (school)
    t = t
      .replace(/\bGrundschule\b/g, school.primary)
      .replace(/\bGymnasium\b/g, school.secondary)
      .replace(
        /\bdein Abitur\b/g,
        (/abschluss/i.test(school.exam) ? 'deinen ' : /prüfung$/.test(school.exam) ? 'deine ' : 'dein ') +
          school.exam,
      )
      .replace(/\bAbitur\b/g, school.exam);
  if (!hasTech(l, 'car'))
    t = t
      .replace(/\bFührerscheins?\b/g, 'Reitunterricht')
      .replace(/\bFahrzeuge\b/g, 'Reittiere und Kutschen');
  if (['DE', 'AT', 'CH'].includes(l.country) && year < 1919)
    t = t.replace(/\bBaronin\b/g, 'Freifrau').replace(/\bBaron\b/g, 'Freiherr');
  return t;
}
const addLogBase25 = addLog;
addLog = function (l, text, ...rest) {
  return addLogBase25(l, eraText(l, text), ...rest);
};
const updateRegionBase25 = updateRegion;
updateRegion = function (name, html) {
  return updateRegionBase25(name, eraText(s, html));
};
const modalBase25 = modal;
modal = function (title, content, options) {
  return modalBase25(eraText(s, title), eraText(s, content), options);
};

// --- Lebenserwartung: früher war das Leben gefährlicher ---
const mortalityBase25 = mortality;
mortality = function (age, health) {
  const y = eraYear(s),
    f = y < 1700 ? 1.8 : y < 1800 ? 1.6 : y < 1900 ? 1.4 : y < 1950 ? 1.2 : 1;
  return Math.min(0.95, mortalityBase25(age, health) * f);
};

// --- Spielstand: Epochen-Zustand anlegen, Kataloge passend halten ---
const ensureEraBase25 = ensureLife;
ensureLife = function (l) {
  ensureEraBase25(l);
  if (!l.era25 || typeof l.era25 !== 'object') l.era25 = {};
  l.era25.cur ??= currencyId(l);
  l.era25.year ??= eraYear(l);
  l.era25.start ??= eraYear(l) - (l.age - l.startAge);
  if (l === s) syncEraCatalogs(l);
};

// --- Jahreswechsel: Währungsreform, Teuerung, Erfindungen, neue Staatsform ---
const yearAdvanceEraBase25 = yearAdvance;
yearAdvance = function (l, opts) {
  const before = {
    year: eraYear(l),
    rate: eraRate(l),
    cur: l.era25?.cur || currencyId(l),
    world: eraWorld(l),
  };
  const result = yearAdvanceEraBase25(l, opts);
  eraYearChange25(l, before);
  return result;
};
function eraYearChange25(l, before) {
  if (!l.era25) l.era25 = {};
  const year = eraYear(l),
    point = eraPoint(l),
    cur = currencyId(l),
    rate = eraRate(l);
  if (cur !== before.cur) {
    const f = point?.reform && cur === point.id ? point.reform : rate / before.rate;
    scaleMoney25(l, f, true);
    addLog(
      l,
      'Währungsreform: Ab jetzt zahlst du in ' +
        (point?.name || ctry(l).currency) +
        '. Alle Guthaben wurden umgerechnet' +
        (point?.reform ? ' – Ersparnisse verlieren dabei stark an Wert.' : '.'),
      'Wirtschaft',
      point?.reform ? 'bad' : 'good',
    );
  } else if (rate !== before.rate) scaleMoney25(l, rate / before.rate, false);
  for (const inv of INVENTIONS)
    if (inv.year > before.year && inv.year <= year)
      addLog(l, inv.icon + ' Neue Erfindung: ' + inv.name + '. ' + inv.text, 'Zeitgeschehen', 'good');
  const now = eraWorld(l);
  if (now.state !== before.world.state)
    addLog(l, '🏛️ Neuer Staat: Du lebst jetzt in ' + now.state + '.', 'Zeitgeschehen');
  if (now.government !== before.world.government)
    addLog(
      l,
      '📜 Neue Staatsform: ' +
        now.government +
        (now.votes === 'none' ? ' – freie Wahlen gibt es nicht.' : '.'),
      'Zeitgeschehen',
      now.votes === 'none' ? 'bad' : 'good',
    );
  if (l.gender === 'w' && before.year < now.women && year >= now.women && now.votes !== 'none')
    addLog(l, '🗳️ Frauenwahlrecht: Du darfst jetzt wählen und gewählt werden.', 'Zeitgeschehen', 'good');
  l.era25.cur = cur;
  l.era25.year = year;
}

// --- Auswandern: zusätzlich in die Währung der Zeit umrechnen ---
const moveCountryEraBase25 = moveCountry;
moveCountry = function () {
  const before = s.country,
    rate = eraRate(s),
    year = eraYear(s);
  const target = $('#movecountry')?.value;
  if (target && target !== before && (ERA_COUNTRIES[target]?.founded || 0) > year) {
    toast('Dieses Land gibt es im Jahr ' + year + ' noch nicht.');
    return;
  }
  moveCountryEraBase25();
  if (s.country !== before) {
    scaleMoney25(s, eraRate(s) / rate, true);
    s.era25.cur = currencyId(s);
    catalogKey25 = '';
    finish();
  }
};

// --- Charaktererstellung: Startjahr wählen ---
let eraSetupStart25 = null;
const setupEraBase25 = setup;
setup = function () {
  setupEraBase25();
  const form = $('#start-form'),
    anchor = $('#lifeMode')?.closest?.('.field') || $('#country')?.closest?.('.field');
  if (!form || !anchor?.insertAdjacentHTML) return;
  anchor.insertAdjacentHTML(
    'beforebegin',
    '<div class="field era-field"><label for="startEra">Startjahr</label><select id="startEra" onchange="eraSetupChange25()">' +
      ERA_STARTS.map(
        (e) =>
          '<option value="' +
          (e.year || '') +
          '"' +
          (e.year ? '' : ' selected') +
          '>' +
          e.icon +
          ' ' +
          (e.year ? e.year + ' – ' : '') +
          esc(e.name) +
          '</option>',
      ).join('') +
      '</select><p class="small" id="startEraHint">Die Welt entwickelt sich mit jedem Lebensjahr weiter.</p></div>',
  );
  const submit = form.onsubmit;
  form.onsubmit = function (e) {
    const year = Number($('#startEra')?.value) || null;
    eraStartChoice = year;
    eraSetupStart25 = year;
    try {
      return submit.call(this, e);
    } finally {
      eraStartChoice = null;
      eraSetupStart25 = null;
    }
  };
};
function eraSetupChange25() {
  const year = Number($('#startEra')?.value) || null,
    sel = $('#country');
  if (!sel || sel.disabled) return;
  const current = sel.value;
  const ok = Object.entries(COUNTRIES).filter(([k]) => !year || (ERA_COUNTRIES[k]?.founded || 0) <= year);
  sel.innerHTML = ok
    .map(([k, v]) => '<option value="' + k + '">' + v.flag + ' ' + esc(v.name) + '</option>')
    .join('');
  sel.value = ok.some(([k]) => k === current) ? current : ok[0][0];
  if (sel.value !== current) updateCities();
  const hint = $('#startEraHint'),
    cur = $('#currency');
  const era = ERA_STARTS.find((e) => e.year === year);
  if (hint)
    hint.textContent = year
      ? era.name +
        ': Berufe, Preise, Währung und Staatsform wie um ' +
        year +
        '. Startkapital in heutiger Kaufkraft.'
      : 'Die Welt entwickelt sich mit jedem Lebensjahr weiter.';
  if (cur) cur.textContent = '(' + COUNTRIES[sel.value].currency + (year ? ', heutige Kaufkraft' : '') + ')';
}
const newLifeEraBase25 = newLife;
newLife = function (cfg) {
  const l = newLifeEraBase25(cfg);
  // Startkapital aus der Erstellung ist in heutiger Kaufkraft angegeben.
  if (eraSetupStart25 && eraRate(l) !== 1) l.cash = round2(l.cash * eraRate(l));
  l.era25 = { cur: currencyId(l), year: eraYear(l), start: eraYear(l) - (l.age - l.startAge) };
  if (isHistoric(l))
    addLog(
      l,
      '📜 ' +
        eraWorld(l).state +
        ', ' +
        eraYear(l) +
        ': ' +
        eraWorld(l).period.name +
        '. Es gilt die Währung ' +
        eraWorld(l).currency +
        '.',
      'Zeitgeschehen',
    );
  return l;
};
// Erben übernehmen das laufende Kalenderjahr schon beim Anlegen (Preise der richtigen Zeit).
const continueChildEraBase25 = continueChild;
continueChild = function (...args) {
  const year = s ? eraYear(s) : null;
  eraStartChoice = year && year < PRESENT_YEAR ? year : null;
  try {
    return continueChildEraBase25(...args);
  } finally {
    eraStartChoice = null;
    catalogKey25 = '';
  }
};

// --- Politik: Wahlrecht der Epoche ---
const campaignEligibleEraBase25 = campaignEligible;
campaignEligible = function (...args) {
  return !voteBlock(s) && campaignEligibleEraBase25(...args);
};
const politicsViewEraBase25 = politicsView;
politicsView = function () {
  const block = voteBlock(s);
  if (!block || s.politics?.rank >= 2) return politicsViewEraBase25();
  const w = eraWorld(s);
  return (
    heading('Politik', w.state + ' · ' + w.year) +
    '<section class="card era-card"><span class="pill">' +
    esc(w.government) +
    '</span><h2>Keine Kandidatur möglich</h2><p>' +
    esc(block) +
    '</p>' +
    (w.monarchy ? '<p class="small">Herrschaft: ' + esc(w.monarchy) + ' (historisch)</p>' : '') +
    '<p class="small">Du kannst die Politik trotzdem verfolgen. Sobald sich die Staatsform ändert, steht dir der Weg offen.</p>' +
    btn('Zeitleiste ansehen', 'eraTimelineModal()', 'secondary') +
    '</section>'
  );
};

// --- Königshaus: historische und fiktive Monarchien klar trennen ---
function monarchyNote25(l) {
  const w = eraWorld(l);
  return (
    '<div class="era-note"><b>🎭 Fiktives Königshaus.</b> Dein Haus und seine Titel sind erfunden. ' +
    (w.monarchy
      ? 'Historisch regiert in ' + esc(w.state) + ' ' + w.year + ': <b>' + esc(w.monarchy) + '</b>.'
      : 'In ' + esc(w.state) + ' gibt es ' + w.year + ' keine regierende Monarchie (historisch).') +
    (['DE', 'AT'].includes(l.country) && w.year >= 1919 ? ' Der Adel ist seit 1919 abgeschafft.' : '') +
    '</div>'
  );
}
const royalPageEraBase25 = royalPageV12;
royalPageV12 = function (...args) {
  return monarchyNote25(s) + royalPageEraBase25(...args);
};

// --- Börse und soziale Medien erst ab ihrer Zeit ---
const exchangePageEraBase25 = exchangePage;
exchangePage = function (...args) {
  if (eraYear(s) >= 1602) return exchangePageEraBase25(...args);
  return eraClosed25('Börse', 'Die erste Börse mit Aktienhandel öffnet 1602 in Amsterdam.');
};
const socialPageEraBase25 = socialPage;
socialPage = function (...args) {
  if (hasTech(s, 'social')) return socialPageEraBase25(...args);
  return eraClosed25('Soziale Medien', 'Soziale Netzwerke gibt es erst ab ' + INVENTION_YEAR.social + '.');
};
function eraClosed25(title, text) {
  return (
    heading(title, eraWorld(s).year + ' · ' + eraWorld(s).period.name) +
    '<section class="card era-card"><h2>Noch nicht erfunden</h2><p>' +
    esc(text) +
    '</p>' +
    btn('Zeitleiste ansehen', 'eraTimelineModal()', 'secondary') +
    '</section>'
  );
}

// --- Startseite: Zeitgeschehen ---
function eraCard25(l) {
  if (!l || !isHistoric(l)) return '';
  const w = eraWorld(l),
    last = w.known.at(-1),
    next = w.upcoming[0];
  return (
    '<section class="card era-card" aria-label="Zeitgeschehen"><div class="era-head"><span class="era-year">' +
    w.year +
    '</span><span><b>' +
    esc(w.period.name) +
    '</b><span class="small">' +
    esc(w.state) +
    '</span></span></div><div class="era-facts">' +
    '<span>🏛️ ' +
    esc(w.government) +
    '</span><span>' +
    (w.monarchy
      ? '👑 ' + esc(w.monarchy) + ' <i>(historisch)</i>'
      : '🗳️ ' +
        { none: 'Keine Wahlen', limited: 'Eingeschränktes Wahlrecht', free: 'Freie Wahlen' }[w.votes]) +
    '</span><span>💰 ' +
    esc(w.currency) +
    '</span><span>' +
    w.transport.icon +
    ' ' +
    esc(w.transport.name) +
    '</span>' +
    (last ? '<span>' + last.icon + ' Neueste Erfindung: ' + esc(last.name) + '</span>' : '') +
    (next ? '<span>🔮 Als Nächstes: ' + esc(next.name) + ' (' + next.year + ')</span>' : '') +
    '</div>' +
    btn('Zeitleiste', 'eraTimelineModal()', 'secondary') +
    '</section>'
  );
}
function eraTimelineModal() {
  if (!s) return;
  const w = eraWorld(s),
    c = ERA_COUNTRIES[s.country];
  const row = (y, icon, text, done) =>
    '<li class="' +
    (done ? 'done' : '') +
    '"><b>' +
    y +
    '</b><span>' +
    icon +
    ' ' +
    esc(text) +
    '</span></li>';
  const items = [
    ...INVENTIONS.map((i) => [i.year, i.icon, i.name]),
    ...(c?.names || []).map((n) => [n[0], '🏛️', n[1]]),
    ...(c?.gov || []).map((g) => [g[0], '📜', g[1] + (g[3] ? ' · ' + g[3] : '')]),
    ...(c?.money || [])
      .filter((m, i, a) => !i || a[i - 1][1] !== m[1])
      .map((m) => [m[0], '💰', 'Währung: ' + m[2]]),
    [c?.women || 1918, '🗳️', 'Frauenwahlrecht'],
  ]
    .filter((x) => x[0] >= (s.era25?.start || w.year) - 60)
    .sort((a, b) => a[0] - b[0]);
  modal(
    'Zeitleiste',
    '<p>' +
      esc(w.state) +
      ' · ' +
      w.year +
      ' · ' +
      esc(w.period.name) +
      '. Vergangenes ist abgehakt, Künftiges wartet auf deine Familie.</p><ul class="era-timeline">' +
      items.map((x) => row(x[0], x[1], x[2], x[0] <= w.year)).join('') +
      '</ul><div class="button-row">' +
      btn('Schließen', 'closeModal()', 'primary') +
      '</div>',
  );
}
const simpleHomeEraBase25 = simpleHome;
simpleHome = function (...args) {
  return eraCard25(s) + simpleHomeEraBase25(...args);
};
const homeViewEraBase25 = homeView;
homeView = function (...args) {
  return eraCard25(s) + homeViewEraBase25(...args);
};
