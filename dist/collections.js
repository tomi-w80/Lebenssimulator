/* A browsable personal inventory and named pets; all prices are simulation values. */
const ITEM_GROUPS = [
  ['all', 'Alle Gegenstände', '🎒'],
  ['clothes', 'Kleidung & Mode', '👕'],
  ['tech', 'Technik & Musik', '📱'],
  ['jewelry', 'Schmuck & Uhren', '💍'],
  ['art', 'Kunst', '🖼️'],
  ['antique', 'Antiquitäten', '🏺'],
  ['gem', 'Edelsteine', '💎'],
  ['heirloom', 'Familienerbstücke', '📜'],
  ['sport', 'Sport-Sammelobjekte', '🏅'],
  ['lucky', 'Glücksbringer', '🍀'],
];
const MORE_GOODS = [
  ['🧥', 'Vintage-Jacke', 80, 'clothes'],
  ['👟', 'Sneaker', 100, 'clothes'],
  ['🎮', 'Spielkonsole', 500, 'tech'],
  ['🎹', 'Digitalpiano', 750, 'tech'],
  ['💍', 'Silberring', 150, 'jewelry'],
  ['📿', 'Goldkette', 950, 'jewelry'],
  ['🖼️', 'Landschaftsgemälde', 1300, 'art'],
  ['🏺', 'Antike Vase', 750, 'antique'],
  ['🕰️', 'Historische Taschenuhr', 350, 'antique'],
  ['💎', 'Amethyst', 120, 'gem'],
  ['💎', 'Saphir', 1300, 'gem'],
  ['🏅', 'Signiertes Sporttrikot', 220, 'sport'],
  ['🏀', 'Sammler-Basketball', 150, 'sport'],
  ['🍀', 'Kleeblatt-Anhänger', 20, 'lucky'],
  ['🧸', 'Sammler-Teddybär', 50, 'lucky'],
];
for (const a of MORE_GOODS) if (!GOODS.some((g) => g[1] === a[1])) GOODS.push(a);
function itemGroup(a) {
  return (
    a.category ||
    GOODS.find((g) => g[1] === a.name)?.[3] ||
    {
      'Neue Kleidung': 'clothes',
      Smartphone: 'tech',
      Musikinstrument: 'tech',
      Laptop: 'tech',
      Luxusuhr: 'jewelry',
      Kunstsammlung: 'art',
    }[a.name] ||
    'tech'
  );
}
function itemValue(a) {
  return Math.max(
    0,
    Math.round(
      (a.price || 0) *
        (itemGroup(a) === 'heirloom'
          ? 0
          : ['art', 'antique', 'gem', 'jewelry', 'sport'].includes(itemGroup(a))
            ? 0.85
            : 0.6),
    ),
  );
}
function itemWealth(l) {
  return (l.items || []).reduce((n, a) => n + itemValue(a), 0);
}
const oldNetCollections = netWorth;
netWorth = function (l) {
  return oldNetCollections(l) + itemWealth(l);
};
const oldFinanceCollections = financeSnapshot;
financeSnapshot = function (l) {
  const f = oldFinanceCollections(l);
  f.items = itemWealth(l);
  f.total += f.items;
  return f;
};
const oldFinanceReportCollections = financialReport;
financialReport = function () {
  oldFinanceReportCollections();
  const el = document.querySelector('.finance-report-rows');
  if (el?.insertAdjacentHTML)
    el.insertAdjacentHTML(
      'beforeend',
      '<div><dt>Persönliche Gegenstände (Schätzwert)</dt><dd>' + fmt(itemWealth(s)) + '</dd></div>',
    );
};
let inventoryCategory = 'all',
  marketCategory = 'all';
function collectionNav() {
  return tabs(
    [
      ['overview', 'Übersicht'],
      ['assets', 'Immobilien & Fahrzeuge'],
      ['collections', 'Besitztümer'],
      ['shop', 'Immobilienmarkt'],
      ['cars', 'Fahrzeugmarkt'],
      ['bank', 'Bank'],
    ],
    'overview',
  );
}
function inventoryFilters(category, fn, excludeHeir = false) {
  return (
    '<div class="collection-filters">' +
    ITEM_GROUPS.filter((g) => !excludeHeir || g[0] !== 'heirloom')
      .map(
        (g) =>
          '<button class="' +
          (category === g[0] ? 'active' : '') +
          '" onclick="' +
          fn +
          "('" +
          g[0] +
          '\')">' +
          g[2] +
          ' ' +
          g[1] +
          '</button>',
      )
      .join('') +
    '</div>'
  );
}
function setInventoryCategory(k) {
  if (ITEM_GROUPS.some((g) => g[0] === k)) {
    inventoryCategory = k;
    render();
  }
}
function setMarketCategory(k) {
  if (ITEM_GROUPS.some((g) => g[0] === k)) {
    marketCategory = k;
    render();
  }
}
function inventoryPage() {
  const items = (s.items || []).filter(
      (a) => inventoryCategory === 'all' || itemGroup(a) === inventoryCategory,
    ),
    total = itemWealth(s);
  return (
    heading('Deine Besitztümer', 'Verwalte Einkäufe und Sammlungen.') +
    collectionNav() +
    '<div class="card"><div class="metric-grid">' +
    metric('Gegenstände', (s.items || []).length) +
    metric('Geschätzter Gesamtwert', fmt(total)) +
    '</div>' +
    inventoryFilters(inventoryCategory, 'setInventoryCategory') +
    '<div class="list">' +
    (items.length
      ? items
          .map((a) =>
            row(
              a.icon,
              esc(a.name),
              (ITEM_GROUPS.find((g) => g[0] === itemGroup(a))?.[1] || 'Besitz') + ' · ' + fmt(itemValue(a)),
              "itemDetail('" + a.id + "')",
              'Ansehen',
            ),
          )
          .join('')
      : '<div class="empty">In dieser Kategorie besitzt du noch nichts.</div>') +
    '</div><div class="button-row">' +
    btn('Einkaufen', "go('activity','shopping')", 'primary') +
    btn('Zum Immobilien- und Fahrzeugbesitz', "go('money','assets')") +
    (s.age >= 10 ? btn('Familienerbstück erfragen', 'heirloomModal()', 'secondary', !!s.used.heirloom) : '') +
    '</div></div>'
  );
}
const prevMoneyCollections = moneyView;
moneyView = function () {
  if (tab === 'collections') return inventoryPage();
  let html = prevMoneyCollections();
  const oldTabs = tabs(
    [
      ['overview', 'Übersicht'],
      ['assets', 'Eigentum'],
      ['shop', 'Immobilien'],
      ['cars', 'Fahrzeuge'],
      ['bank', 'Bank'],
    ],
    'overview',
  );
  html = html.replace(oldTabs, collectionNav());
  if (!tab || tab === 'overview' || tab === 'assets') {
    const card =
      '<div class="card"><h2>Besitz & Sammlung</h2><div class="activity-menu">' +
      careerMenuBtn(
        '🎒',
        'Persönliche Gegenstände',
        (s.items || []).length + ' Gegenstände · ' + fmt(itemWealth(s)) + ' Schätzwert',
        "go('money','collections')",
      ) +
      careerMenuBtn(
        '🛍️',
        'Markt & Sammlerstücke',
        'Kleidung, Schmuck, Kunst und Antiquitäten',
        "go('activity','shopping')",
      ) +
      careerMenuBtn('📱', 'Soziale Medien', 'Deine Reichweite und Beiträge', "go('activity','social')") +
      '</div></div>';
    html += card;
  }
  return html;
};
shoppingPage = function () {
  const goods = GOODS.map((g, i) => ({ g, i, cat: itemGroup({ name: g[1], category: g[3] }) })).filter(
    (x) => marketCategory === 'all' || marketCategory === x.cat,
  );
  return (
    '<div class="card"><div class="section-title"><h2>Marktplatz</h2><span class="pill">' +
    fmt(s.cash) +
    '</span></div>' +
    inventoryFilters(marketCategory, 'setMarketCategory', true) +
    '<div class="list">' +
    goods
      .map(({ g, i, cat }) =>
        row(
          g[0],
          g[1],
          fmt(price(s, g[2])) + ' · ' + (ITEM_GROUPS.find((x) => x[0] === cat)?.[1] || ''),
          'buyGoods(' + i + ')',
          'Ansehen',
          s.age < 10 || s.cash < price(s, g[2]) || (s.age < 18 && g[2] > 500),
        ),
      )
      .join('') +
    '</div><p class="small">Hochpreisige Sammlerstücke sind ab 18 verfügbar.</p><div class="button-row">' +
    btn('Meine Besitztümer', "go('money','collections')", 'primary') +
    '</div></div>'
  );
};
buyGoods = function (i) {
  const a = GOODS[i];
  if (!a || s.age < 10 || (s.age < 18 && a[2] > 500) || s.cash < price(s, a[2])) return;
  modal(
    'Kaufen · ' + a[1],
    '<div class="detail-card"><div class="item-icon">' +
      a[0] +
      '</div><h3>' +
      esc(a[1]) +
      '</h3><div class="metric-grid">' +
      metric('Kaufpreis', fmt(price(s, a[2]))) +
      metric('Kontostand danach', fmt(s.cash - price(s, a[2]))) +
      '</div></div>' +
      btn('Kauf bestätigen', 'confirmGoods(' + i + ')', 'primary'),
  );
};
confirmGoods = function (i) {
  const a = GOODS[i];
  if (!a || s.age < 10 || (s.age < 18 && a[2] > 500) || s.cash < price(s, a[2])) return;
  const fee = price(s, a[2]);
  spend(s, fee, a[1]);
  s.items.push({
    id: id(),
    icon: a[0],
    name: a[1],
    category: itemGroup({ name: a[1], category: a[3] }),
    price: fee,
    year: birthYear(s),
    condition: 100,
  });
  changeStat('happy', 4);
  addLog(s, 'Du hast ' + a[1] + ' gekauft.', 'Besitz', 'good');
  forceClose();
  finish('Gekauft.');
};
function itemDetail(i) {
  const a = s.items.find((x) => x.id === i);
  if (!a) return;
  modal(
    a.name,
    '<div class="detail-card"><div class="item-icon">' +
      a.icon +
      '</div><h3>' +
      esc(a.name) +
      '</h3><p>' +
      esc(ITEM_GROUPS.find((g) => g[0] === itemGroup(a))?.[1] || 'Gegenstand') +
      '</p><div class="metric-grid">' +
      metric('Kaufpreis', fmt(a.price)) +
      metric('Schätzwert', fmt(itemValue(a))) +
      metric('Erhalten im Jahr', a.year) +
      metric('Zustand', (a.condition ?? 100) + '%') +
      '</div></div>' +
      btn(
        'Verkaufen für ' + fmt(itemValue(a)),
        "sellPersonalItem('" + i + "')",
        'primary',
        itemGroup(a) === 'heirloom' || s.age < 10,
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
function sellPersonalItem(i) {
  const a = s.items.find((x) => x.id === i);
  if (!a || s.age < 10 || itemGroup(a) === 'heirloom') return;
  const amount = itemValue(a);
  earn(s, amount, 'Verkauf: ' + a.name);
  s.items = s.items.filter((x) => x.id !== i);
  addLog(s, 'Du hast ' + a.name + ' für ' + fmt(amount) + ' verkauft.', 'Besitz', 'good');
  forceClose();
  finish('Verkauft.');
}
function heirloomModal() {
  if (s.age < 10 || s.used.heirloom) return;
  const elders = s.family.filter(
    (p) =>
      p.alive &&
      ['gmom', 'gdad', 'mother', 'father'].includes(p.role) &&
      p.relation >= 70 &&
      !s.items.some((x) => x.heirFrom === p.id),
  );
  modal(
    'Ein Familienerbstück',
    '<p>Frage ein Familienmitglied nach einem Erinnerungsstück.</p><div class="list">' +
      elders
        .map((p) =>
          row(
            '📜',
            esc(p.name),
            'Ein Erinnerungsstück an eure Familie',
            "receiveHeirloom('" + p.id + "')",
            'Fragen',
          ),
        )
        .join('') +
      '</div>' +
      (elders.length
        ? ''
        : '<p>Aktuell kann dir niemand ein Erinnerungsstück übergeben. Pflege deine Familienbeziehungen.</p>'),
  );
}
function receiveHeirloom(pid) {
  const p = s.family.find(
    (p) => p.id === pid && p.alive && ['gmom', 'gdad', 'mother', 'father'].includes(p.role),
  );
  if (!p || s.age < 10 || s.used.heirloom || p.relation < 70 || s.items.some((x) => x.heirFrom === pid))
    return;
  s.used.heirloom = 1;
  s.items.push({
    id: id(),
    icon: '📜',
    name: 'Familienerinnerung von ' + p.name,
    price: 0,
    year: birthYear(s),
    category: 'heirloom',
    heirFrom: pid,
  });
  addLog(s, p.name + ' hat dir ein Familienerbstück übergeben.', 'Besitz', 'good');
  forceClose();
  finish('Ein Erinnerungsstück für dein Leben.');
}
/* Pet placement */
const PET_SOURCES = [
  ['shelter', 'Tierheim', '🐾', 'Tiere mit Namen und Vorgeschichte'],
  ['cats', 'Katzenzüchter', '🐈', 'Unterschiedliche Katzenrassen'],
  ['dogs', 'Hundezüchter', '🐕', 'Unterschiedliche Hunderassen'],
  ['shop', 'Tierfachgeschäft', '🐇', 'Kleintiere, Vögel und Fische'],
  ['ranch', 'Pferdehof', '🐎', 'Pferde und Ponys · ab 18'],
];
const PET_CATALOG = {
  cats: [
    ['Europäisch Kurzhaar', '🐈', 550, 850, 17],
    ['Maine Coon', '🐈', 1200, 1100, 15],
    ['Ragdoll', '🐈', 1100, 950, 16],
    ['Britisch Kurzhaar', '🐈', 1000, 900, 16],
    ['Abessinier', '🐈', 950, 900, 16],
    ['Birma', '🐈', 1150, 1000, 17],
    ['Siamkatze', '🐈', 950, 900, 17],
    ['Waldkatze', '🐈', 1150, 1000, 16],
  ],
  dogs: [
    ['Golden Retriever', '🐕', 1600, 1400, 13],
    ['Beagle', '🐕', 1200, 1200, 14],
    ['Labrador', '🐕', 1500, 1400, 13],
    ['Dackel', '🐕', 1200, 1000, 15],
    ['Havaneser', '🐕', 1400, 1000, 15],
    ['Pudel', '🐩', 1500, 1250, 15],
    ['Sibirischer Husky', '🐕', 1400, 1500, 13],
    ['Schäferhund', '🐕', 1400, 1400, 12],
    ['Mischling', '🐕', 750, 1200, 15],
  ],
  shop: [
    ['Zwergkaninchen', '🐇', 100, 600, 10],
    ['Kaninchen', '🐇', 90, 600, 10],
    ['Meerschweinchen', '🐹', 65, 380, 7],
    ['Wellensittich', '🐦', 80, 240, 9],
    ['Fisch', '🐠', 15, 250, 6],
    ['Hamster', '🐹', 35, 220, 3],
    ['Schildkröte', '🐢', 140, 500, 40],
  ],
  ranch: [
    ['Haflinger', '🐎', 6500, 4500, 28],
    ['Shetlandpony', '🐎', 3200, 3200, 28],
    ['Warmblut', '🐎', 9500, 5800, 27],
  ],
};
function petType(icon) {
  return (
    {
      '🐈': 'Katze',
      '🐕': 'Hund',
      '🐩': 'Hund',
      '🐇': 'Kaninchen',
      '🐹': 'Kleintier',
      '🐦': 'Vogel',
      '🐠': 'Fisch',
      '🐢': 'Schildkröte',
      '🐎': 'Pferd',
    }[icon] || 'Haustier'
  );
}
function availablePets(l, source) {
  l.petMarket ??= {};
  if (l.petMarket.age !== l.age) l.petMarket = { age: l.age };
  if (l.petMarket[source]) return l.petMarket[source];
  const catalog =
    source === 'shelter'
      ? [...PET_CATALOG.cats.slice(0, 3), ...PET_CATALOG.dogs.slice(0, 4), ...PET_CATALOG.shop.slice(0, 3)]
      : PET_CATALOG[source] || [];
  l.petMarket[source] = catalog.map(([breed, icon, fee, cost, maxAge], i) => {
    const age =
      source === 'shelter'
        ? rand(1, Math.max(1, Math.min(10, maxAge - 2)))
        : source === 'ranch'
          ? rand(3, 8)
          : source === 'shop'
            ? rand(0, 1)
            : 0;
    return {
      id: id(),
      name: pick([
        'Klopfer',
        'Milo',
        'Nala',
        'Flocke',
        'Luna',
        'Pünktchen',
        'Oskar',
        'Pepper',
        'Lotti',
        'Balu',
        'Maja',
        'Theo',
        'Keks',
        'Susi',
        'Sammy',
        'Finja',
      ]),
      breed,
      icon,
      type: petType(icon),
      age,
      fee: source === 'shelter' ? Math.min(300, Math.round(fee * 0.2)) : fee,
      cost,
      maxAge,
      health: rand(66, 98),
      happy: rand(55, 92),
      gender: pick(['männlich', 'weiblich']),
      source,
    };
  });
  if (l === s) save();
  return l.petMarket[source];
}
function petSourceAllowed(k) {
  return s.age >= (k === 'ranch' ? 18 : k === 'shelter' ? 6 : 10) && s.pets.filter((p) => p.alive).length < 8;
}
function petFee(a) {
  return s.age < 18 && a.source === 'shelter' ? 0 : price(s, a.fee);
}
let petVendor = 'shelter';
function petMarketPage(k) {
  const source = PET_SOURCES.find((x) => x[0] === k);
  if (!source) return;
  if (!petSourceAllowed(k)) {
    toast('Dieser Anbieter ist noch nicht verfügbar oder du hast bereits acht Haustiere.');
    return;
  }
  petVendor = k;
  go('activity', 'petmarket');
}
function petMarketContent() {
  const source = PET_SOURCES.find((x) => x[0] === petVendor) || PET_SOURCES[0],
    animals = availablePets(s, source[0]);
  return (
    heading(source[1], 'Tiere, die in diesem Lebensjahr ein Zuhause suchen.') +
    '<div class="button-row">' +
    btn('‹ Haustiere', "go('activity','pets')") +
    '</div><div class="card"><div class="list">' +
    (animals.length
      ? animals
          .map((p) =>
            row(
              p.icon,
              esc(p.name) + ' · ' + esc(p.breed),
              p.age === 0 ? 'Jungtier · ' + fmt(petFee(p)) : p.age + ' Jahre · ' + fmt(petFee(p)),
              "petCandidate('" + p.id + "')",
              'Profil',
              !petSourceAllowed(petVendor),
            ),
          )
          .join('')
      : '<div class="empty">In diesem Lebensjahr sind keine Tiere mehr verfügbar.</div>') +
    '</div></div>'
  );
}
function petCandidate(pid) {
  const a = availablePets(s, petVendor).find((x) => x.id === pid);
  if (!a || !petSourceAllowed(petVendor)) return;
  modal(
    a.name + ' · ' + a.breed,
    '<div class="detail-card"><span class="item-icon">' +
      a.icon +
      '</span><h3>' +
      esc(a.name) +
      '</h3><p>' +
      esc(a.breed) +
      ' · ' +
      a.gender +
      ' · ' +
      (a.age ? a.age + ' Jahre' : 'Jungtier') +
      '</p>' +
      meter('Gesundheit', a.health) +
      meter('Zufriedenheit', a.happy) +
      '<div class="metric-grid">' +
      metric('Vermittlungspreis', fmt(petFee(a))) +
      metric('Pflege / Jahr (Spiel)', fmt(price(s, a.cost))) +
      '</div></div><div class="field"><label>Name des Tieres</label><input id="newPetName" maxlength="35" value="' +
      esc(a.name) +
      '"></div><p class="small">' +
      (s.age < 18 ? 'Deine Familie übernimmt im Spiel die laufenden Unterhaltskosten. ' : '') +
      'Du übernimmst die Verantwortung für dein Tier.</p>' +
      btn('Tier aufnehmen', "purchaseNamedPet('" + pid + "')", 'primary', s.cash < petFee(a)),
  );
}
function purchaseNamedPet(pid) {
  const list = availablePets(s, petVendor),
    a = list.find((x) => x.id === pid);
  if (!a || !petSourceAllowed(petVendor) || s.cash < petFee(a)) return;
  const n = $('#newPetName')?.value.trim().slice(0, 35) || a.name,
    fee = petFee(a);
  if (fee) spend(s, fee, 'Haustier: ' + a.breed);
  s.pets.push({ ...a, id: id(), name: n, alive: true });
  s.petMarket[petVendor] = list.filter((p) => p.id !== pid);
  changeStat('happy', 8);
  addLog(s, 'Du hast ' + n + ' (' + a.breed + ') aufgenommen.', 'Haustier', 'good');
  forceClose();
  go('activity', 'pets');
  finish('Willkommen, ' + n + '!');
}
petModal = function () {
  go('activity', 'pets');
};
petPage = function () {
  const owned = s.pets || [];
  return (
    '<div class="card"><div class="section-title"><h2>Meine Haustiere</h2><span class="pill">' +
    owned.filter((p) => p.alive).length +
    ' / 8</span></div>' +
    (owned.length
      ? '<div class="list">' +
        owned
          .map(
            (p) =>
              '<div class="club-card"><div class="club-heading"><span class="item-icon">' +
              p.icon +
              '</span><div><h3>' +
              esc(p.name) +
              '</h3><p class="small">' +
              esc(p.breed || p.type) +
              ' · ' +
              p.age +
              ' Jahre · ' +
              (p.alive ? 'Lebt' : 'Verstorben') +
              '</p></div></div>' +
              meter('Gesundheit', p.health) +
              meter('Zufriedenheit', p.happy) +
              (p.alive
                ? '<div class="button-row">' +
                  btn(
                    'Füttern & pflegen',
                    "carePet('" + p.id + "',false)",
                    'primary',
                    !!s.used['care' + p.id],
                  ) +
                  btn('Spielen', "carePet('" + p.id + "',true)", 'secondary', !!s.used['play' + p.id]) +
                  btn(
                    'Tierarzt',
                    "petVet('" + p.id + "')",
                    'secondary',
                    !!s.used['vet' + p.id] || (s.age >= 18 && s.cash < price(s, 90)),
                  ) +
                  btn('Profil', "petOwnProfile('" + p.id + "')") +
                  '</div>'
                : '') +
              '</div>',
          )
          .join('') +
        '</div>'
      : '<div class="empty">Du besitzt noch keine Haustiere.</div>') +
    '</div><div class="card"><h2>Tiervermittlung & Anbieter</h2><div class="activity-menu">' +
    PET_SOURCES.map(([key, title, icon, desc]) =>
      careerMenuBtn(icon, title, desc, "petMarketPage('" + key + "')", !petSourceAllowed(key)),
    ).join('') +
    '</div><p class="small">Vermittlungsgebühren und Unterhaltskosten sind fiktive Spielwerte.</p></div>'
  );
};
function petOwnProfile(pid) {
  const p = s.pets.find((x) => x.id === pid);
  if (!p) return;
  modal(
    p.name,
    '<div class="detail-card"><div class="item-icon">' +
      p.icon +
      '</div><h3>' +
      esc(p.breed || p.type) +
      '</h3><p>' +
      p.age +
      ' Jahre · ' +
      esc(p.gender || '') +
      '</p>' +
      meter('Gesundheit', p.health) +
      meter('Zufriedenheit', p.happy) +
      '<div class="metric-grid">' +
      metric('Pflege / Jahr (Spiel)', fmt(price(s, p.cost))) +
      metric('Herkunft', esc(PET_SOURCES.find((x) => x[0] === p.source)?.[1] || 'Tiervermittlung')) +
      '</div></div>' +
      btn('Schließen', 'closeModal()', 'primary'),
  );
}
function petVet(pid) {
  const p = s.pets.find((x) => x.id === pid && x.alive);
  if (!p || s.used['vet' + pid]) return;
  const fee = s.age >= 18 ? price(s, 90) : 0;
  if (s.cash < fee) return;
  modal(
    'Tierarzt · ' + p.name,
    '<p>Eine Vorsorgeuntersuchung kostet im Spiel ' +
      fmt(fee) +
      '.</p>' +
      btn('Termin wahrnehmen', "completePetVet('" + pid + "')", 'primary'),
  );
}
function completePetVet(pid) {
  const p = s.pets.find((x) => x.id === pid && x.alive),
    fee = s.age >= 18 ? price(s, 90) : 0;
  if (!p || s.used['vet' + pid] || s.cash < fee) return;
  s.used['vet' + pid] = 1;
  if (fee) spend(s, fee, 'Tierarzt: ' + p.name);
  p.health = clamp(p.health + 20);
  p.happy = clamp(p.happy + 3);
  addLog(s, p.name + ' war beim Tierarzt.', 'Haustier', 'good');
  forceClose();
  finish('Gesundheit verbessert.');
}
const previousActivityCollections = activityView;
activityView = function () {
  if (tab === 'petmarket') return petMarketContent();
  return previousActivityCollections();
};
