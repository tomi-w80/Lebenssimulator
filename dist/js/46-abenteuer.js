/* Version 27 – Abenteuermodus.
 *
 * Im Startbildschirm wählt man oben zwischen
 * - Normalmodus: alle bisherigen Startmöglichkeiten (normales Leben, Königshaus, historisches Leben) – unverändert;
 * - Abenteuermodus: feste Szenarien mit Ausgangslage, Zielen, Frist und einer Bewertung von bis zu drei Sternen.
 *
 * Zustand im Spielstand: l.adv27 = { id, y0, a0, done: { Ziel: Jahr }, end: null | { stars, y, why }, rep, st }
 * – st enthält szenarioeigene Werte (Stufe auf der Ständeleiter, Schiffe, Ratssitz, Vorräte …).
 * Bestwerte über alle Leben: localStorage ADV_KEY27 (wie die Erfolge).
 * Beträge im Code sind Spielwerte in heutigen Euro; price() rechnet sie in die Währung der Epoche um.
 */
const ADV_KEY27 = 'lebensmanager-abenteuer-v1';
const isAdv27 = (l) => !!l?.adv27;
const advMoney27 = (l, eur) => price(l, eur);
const advFmt27 = (l, eur) => fmt(price(l, eur));
const advYears27 = (l) => eraYear(l) - l.adv27.y0;
function advRep27(l, d, why) {
  const a = l.adv27;
  if (!a || a.end) return;
  const before = a.rep || 0;
  a.rep = clamp(before + d);
  if (why && a.rep !== before) addLog(l, '⭐ Ansehen ' + (d > 0 ? '+' : '') + d + ': ' + why, 'Abenteuer');
}
const advUsed27 = (k) => !!s.used?.['adv27_' + k];
const advUse27 = (k) => ((s.used ||= {})['adv27_' + k] = true);

// --- Szenario 1: Ständeleiter vom Bauernkind zum Reichsgrafen ---
const ADV_RUNGS27 = [
  {
    k: 'buerger',
    n: 'Bürgerrecht erwerben',
    i: '🏘️',
    cost: 2000,
    rep: 0,
    text: 'Du ziehst in die Stadt und wirst Bürger. Erst damit stehen dir Handel und Zünfte offen.',
  },
  {
    k: 'adel',
    n: 'Adelsbrief erbitten',
    i: '📜',
    cost: 40000,
    rep: 30,
    text: 'Der Kaiser erhebt verdiente Bürger gegen eine Taxe in den Adelsstand (Briefadel).',
  },
  {
    k: 'gut',
    n: 'Rittergut erwerben',
    i: '🏡',
    cost: 120000,
    rep: 30,
    text: 'Ein eigenes Gut mit Herrenhaus – Voraussetzung für einen höheren Adelsrang.',
  },
  {
    k: 'frei',
    n: 'Freiherrenstand',
    i: '🛡️',
    cost: 60000,
    rep: 50,
    text: 'Erhebung in den Freiherrenstand. Du brauchst ein eigenes Gut und gutes Ansehen.',
  },
  {
    k: 'graf',
    n: 'Reichsgrafenstand',
    i: '🎖️',
    cost: 120000,
    rep: 70,
    text: 'Der Kaiser erhebt dich zum Reichsgrafen. Zur Landesherrschaft fehlt dann nur noch eine eigene Grafschaft.',
  },
];
const advRung27 = (l) => l.adv27.st.rung || 0; // Anzahl erreichter Stufen
function advRungTitle27(l) {
  const r = advRung27(l),
    w = l.gender === 'w';
  if (r >= 5) return w ? 'Reichsgräfin' : 'Reichsgraf';
  if (r >= 4) return w ? (l.married ? 'Freifrau' : 'Freiin') : 'Freiherr';
  if (r >= 2) return w ? 'Edle' : 'Edler';
  return '';
}
// Grafschaften, die als Pfand oder durch Kauf zu haben sind: kleine Grafschaften einer anderen Familie.
function advCounties27(l) {
  const h = l.hist26,
    y = histYear26(l);
  return activeTerrs26(y)
    .map((id) => terrAt26(id, y))
    .filter((t) => t && t.t === 'county' && t.w <= 18 && h.w.t[t.id]?.r && !h.w.t[t.id].r.me)
    .map((t) => ({ t, cost: Math.max(250000, Math.round(terrIncome26(h.w.t[t.id], t, y) * 0.12)) }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, 4);
}
function advClimb27(k) {
  const l = s,
    i = ADV_RUNGS27.findIndex((x) => x.k === k),
    x = ADV_RUNGS27[i];
  if (!x || advRung27(l) !== i || l.adv27.end) return;
  if (k === 'buerger' && l.age < 16) return toast('Das Bürgerrecht gibt es erst ab 16 Jahren.');
  if ((l.adv27.rep || 0) < x.rep) return toast('Dafür brauchst du ' + x.rep + ' Ansehen.');
  const cost = advMoney27(l, x.cost);
  if (l.cash < cost) return toast('Dafür brauchst du ' + fmt(cost) + '.');
  l.cash = round2(l.cash - cost);
  l.adv27.st.rung = i + 1;
  const h = l.hist26,
    y = histYear26(l);
  if (k === 'buerger') {
    h.estate = 'burgher';
    const t = terrAt26(h.terr, y);
    if (t?.c) l.city = t.c;
  }
  if (k === 'adel') {
    h.estate = 'gentry';
    const last = l.name.split(' ').slice(1).join(' ');
    if (last && !/^von /.test(last)) l.name = l.name.split(' ')[0] + ' von ' + last;
  }
  if (k === 'gut') {
    const c = newCastle26(l, 'gutshaus', 'Rittergut ' + l.name.split(' ').slice(-1)[0]);
    c.cond = 60;
    c.v = x.cost;
    castlesOf26(l).push(c);
    h.res26 = c.id;
  }
  if (typeof chron26 === 'function') chron26(l, x.i, x.n + ': ' + l.name + ' (' + y + ').', true);
  addLog(l, x.i + ' ' + x.n + ' – ' + x.text, 'Abenteuer', 'good');
  advCheck27(l);
  advModal27();
  finish(x.n + ' geschafft!');
}
function advBuyCounty27(id) {
  const l = s;
  if (advRung27(l) < 5 || l.adv27.end) return;
  const o = advCounties27(l).find((x) => x.t.id === id);
  if (!o) return;
  const cost = advMoney27(l, o.cost);
  if (l.cash < cost) return toast('Dafür brauchst du ' + fmt(cost) + '.');
  l.cash = round2(l.cash - cost);
  const h = l.hist26,
    old = h.w.t[id].r;
  h.terr = id;
  h.house = l.name.split(' ').slice(-1)[0];
  becomeRuler26(l, 'Du erwirbst die ' + o.t.n);
  if (typeof chron26 === 'function')
    chron26(
      l,
      '🏰',
      l.name + ' erwirbt die ' + o.t.n + (old ? ' von ' + rulerName26(old) : '') + ' und wird Landesherr.',
      true,
    );
  addLog(l, '🏰 Du erwirbst die ' + o.t.n + ' und regierst nun selbst.', 'Abenteuer', 'good');
  advCheck27(l);
  advModal27();
  finish('Die ' + o.t.n + ' gehört dir!');
}

// --- Unternehmungen (Szenario 1 und 3): Einsatz mit Risiko, einmal pro Jahr je Art ---
const ADV_VENTURES27 = {
  bauer: [
    {
      k: 'kux',
      i: '⛏️',
      n: 'Bergbau-Anteile (Kuxe) im Harz',
      lo: -0.6,
      hi: 0.75,
      text: 'Silber und Kupfer: hohe Gewinne, aber Gruben können absaufen.',
    },
    {
      k: 'handel',
      i: '🛒',
      n: 'Handel auf den Messen',
      lo: -0.25,
      hi: 0.5,
      text: 'Tuch, Metall und Gewürze auf den Messen in Leipzig und Frankfurt.',
    },
  ],
  hanse: [
    {
      k: 'bergen',
      i: '🐟',
      n: 'Fahrt nach Bergen (Stockfisch)',
      lo: -0.15,
      hi: 0.35,
      text: 'Sicher, aber mäßig.',
    },
    {
      k: 'bruegge',
      i: '🧵',
      n: 'Fahrt nach Brügge (Tuch)',
      lo: -0.3,
      hi: 0.6,
      text: 'Gute Preise für Flandrisches Tuch.',
    },
    {
      k: 'nowgorod',
      i: '🦊',
      n: 'Fahrt nach Nowgorod (Pelze, Wachs)',
      lo: -0.7,
      hi: 1.1,
      text: 'Weit und gefährlich – aber Pelze bringen ein Vermögen.',
    },
  ],
};
function advVenture27(k, frac) {
  const l = s,
    v = (ADV_VENTURES27[l.adv27?.id] || []).find((x) => x.k === k);
  if (!v || advUsed27('v_' + k) || l.adv27.end || l.age < 16) return;
  if (l.adv27.id === 'bauer' && advRung27(l) < 1) return toast('Handel treiben dürfen nur Bürger.');
  const stake = round2(l.cash * clamp(frac, 0.1, 0.9));
  if (stake <= 0) return toast('Du hast kein Geld für diese Unternehmung.');
  advUse27('v_' + k);
  const skill = Math.min(0.15, (l.adv27.rep || 0) / 600 + (l.edu || 50) / 2000);
  const r = v.lo + Math.random() * (v.hi - v.lo) + skill,
    gain = round2(stake * r);
  l.cash = round2(l.cash + gain);
  if (r > 0.3) advRep27(l, 2, v.n + ' war ein großer Erfolg');
  addLog(
    l,
    v.i +
      ' ' +
      v.n +
      ': Einsatz ' +
      fmt(stake) +
      (gain >= 0 ? ', Gewinn ' + fmt(gain) : ', Verlust ' + fmt(-gain)) +
      '.',
    'Abenteuer',
    gain >= 0 ? 'good' : 'bad',
  );
  advCheck27(l);
  advModal27();
  finish(gain >= 0 ? 'Gewinn: ' + fmt(gain) : 'Verlust: ' + fmt(-gain));
}
// Eigenes Geschäft (Szenario 1 und 3): Kapital bringt jedes Jahr Gewinn, schlechte Jahre kosten Kapital.
const advCapName27 = (l) => (l.adv27.id === 'hanse' ? 'Kontor' : 'Werkstatt und Handel');
const advWealth27 = (l) => l.cash + (l.adv27?.st.cap || 0);
function advCapital27(dir) {
  const l = s,
    a = l.adv27;
  if (!a || a.end || l.age < 16) return;
  if (a.id === 'bauer' && advRung27(l) < 1) return toast('Ein eigenes Geschäft dürfen nur Bürger führen.');
  if (dir > 0) {
    const v = round2(l.cash * 0.5);
    if (v <= 0) return toast('Du hast kein Geld zum Anlegen.');
    l.cash = round2(l.cash - v);
    a.st.cap = round2((a.st.cap || 0) + v);
  } else {
    const v = round2((a.st.cap || 0) * 0.5);
    if (v <= 0) return;
    a.st.cap = round2(a.st.cap - v);
    l.cash = round2(l.cash + v);
  }
  advModal27();
  finish(advCapName27(l) + ': ' + fmt(a.st.cap || 0) + ' Kapital.');
}
function advCapYear27(l) {
  const a = l.adv27,
    cap = a.st.cap || 0;
  if (cap <= 0) return;
  if (Math.random() < 0.08) {
    const lost = round2(cap * 0.2);
    a.st.cap = round2(cap - lost);
    addLog(
      l,
      '📉 Ein schlechtes Jahr für ' + advCapName27(l) + ': ' + fmt(lost) + ' Kapital verloren.',
      'Abenteuer',
      'bad',
    );
    return;
  }
  const [lo, span] = a.id === 'hanse' ? [0.03, 0.1] : [0.06, 0.16],
    r = lo + Math.random() * span + Math.min(0.05, (a.rep || 0) / 1500),
    gain = round2(cap * r);
  l.cash = round2(l.cash + gain);
  addLog(l, '💼 ' + advCapName27(l) + ' bringt ' + fmt(gain) + ' Gewinn.', 'Abenteuer', 'good');
}
// Gesundheit (historische Szenarien): einmal im Jahr zum Bader oder Arzt.
function advHeal27() {
  const l = s;
  if (!l.adv27 || l.adv27.end || advUsed27('heal') || !isHist26(l)) return;
  const cost = advMoney27(l, 1500);
  if (l.cash < cost) return toast('Der Arzt kostet ' + fmt(cost) + '.');
  l.cash = round2(l.cash - cost);
  advUse27('heal');
  l.health = clamp((l.health ?? 80) + 12);
  advModal27();
  finish('Der Arzt verordnet Ruhe und gute Kost. Gesundheit ' + l.health + ' %.');
}
// Stiftungen für Kirche, Spital oder Stadt bringen Ansehen.
function advDonate27() {
  const l = s;
  if (advUsed27('don') || l.adv27.end) return;
  const cost = Math.max(advMoney27(l, 1500), round2(l.cash * 0.05));
  if (l.cash < cost) return toast('Dafür brauchst du ' + fmt(cost) + '.');
  l.cash = round2(l.cash - cost);
  advUse27('don');
  advRep27(l, 4, 'Stiftung für ' + pick(['die Kirche', 'das Spital', 'die Armen der Stadt', 'eine Schule']));
  advCheck27(l);
  advModal27();
  finish('Deine Stiftung wird in der ganzen Stadt gelobt.');
}
function advServe27() {
  const l = s;
  if (advUsed27('serve') || l.adv27.end || l.age < 16) return;
  advUse27('serve');
  const pay = advMoney27(l, 1500 + (l.adv27.rep || 0) * 60);
  l.cash = round2(l.cash + pay);
  advRep27(l, 2, l.adv27.id === 'hanse' ? 'Dienst für den Rat der Stadt' : 'Dienst für den Landesherrn');
  advModal27();
  finish('Für deinen Dienst erhältst du ' + fmt(pay) + '.');
}

// --- Szenario 2: Sanierung eines Fürstentums ---
const ADV_REFORMS27 = [
  {
    k: 'hof',
    i: '✂️',
    n: 'Hofstaat verkleinern',
    text: 'Senkt die laufenden Ausgaben. Der Hof murrt.',
    ok: (st) => (st.cost ?? 0.95) > 0.67,
    run: (st) => {
      st.cost = Math.round(((st.cost ?? 0.95) - 0.05) * 100) / 100;
      st.sat = clamp(st.sat - 1);
    },
  },
  {
    k: 'manu',
    i: '🏭',
    n: 'Manufaktur ansiedeln',
    text: 'Kostet ein Viertel der Jahreseinnahmen aus der Staatskasse, stärkt dauerhaft die Wirtschaft.',
    ok: (st, a, inc) => st.eco < 85 && st.tr >= inc * 0.25,
    run: (st, inc) => {
      st.tr -= Math.round(inc * 0.25);
      st.eco = clamp(st.eco + 6);
    },
  },
  {
    k: 'pacht',
    i: '🌾',
    n: 'Domänen verpachten',
    text: 'Bringt sofort Geld in die Kasse, schwächt aber die Wirtschaft etwas (höchstens dreimal).',
    ok: (st, a) => (a.st.pacht || 0) < 3,
    run: (st, inc, a) => {
      st.tr += Math.round(inc * 0.6);
      st.eco = clamp(st.eco - 2);
      a.st.pacht = (a.st.pacht || 0) + 1;
    },
  },
  {
    k: 'volk',
    i: '🍞',
    n: 'Armenfürsorge und Schulen',
    text: 'Kostet ein Zehntel der Einnahmen aus der Staatskasse, erhöht die Zufriedenheit deutlich.',
    ok: (st, a, inc) => st.sat < 100 && st.tr >= inc * 0.1,
    run: (st, inc) => {
      st.tr -= Math.round(inc * 0.1);
      st.sat = clamp(st.sat + 7);
    },
  },
];
function advReform27(k) {
  const l = s,
    x = ADV_REFORMS27.find((r) => r.k === k),
    t = myTerr26(l),
    st = l.hist26?.w.t[t?.id];
  const inc = st ? terrIncome26(st, t, eraYear(l)) : 0;
  if (!x || !st || !iRule26(l) || advUsed27('r_' + k) || l.adv27.end || !x.ok(st, l.adv27, inc)) return;
  advUse27('r_' + k);
  x.run(st, inc, l.adv27);
  if (typeof chron26 === 'function') chron26(l, x.i, x.n + ' ' + inTerr26(t.n) + '.', true);
  advCheck27(l);
  advModal27();
  finish(x.n + ' beschlossen.');
}

// --- Szenario 3: Hanse in Lübeck ---
function advShip27() {
  const l = s,
    cost = advMoney27(l, 50000);
  if (l.adv27.end || advUsed27('ship')) return;
  if (l.cash < cost) return toast('Ein Anteil an einer Kogge kostet ' + fmt(cost) + '.');
  l.cash = round2(l.cash - cost);
  advUse27('ship');
  l.adv27.st.ships = (l.adv27.st.ships || 0) + 1;
  addLog(l, '⛵ Du kaufst eine eigene Kogge. Sie bringt jedes Jahr Frachtgewinn.', 'Abenteuer', 'good');
  advCheck27(l);
  advModal27();
  finish('Deine Flotte: ' + l.adv27.st.ships + ' Kogge(n).');
}
function advCouncil27() {
  const l = s,
    a = l.adv27,
    y = eraYear(l);
  if (a.end) return;
  if (!a.st.rat) {
    if (l.age < 30 || (a.rep || 0) < 45 || advWealth27(l) < advMoney27(l, 200000))
      return toast('Ratsfähig wirst du mit 30 Jahren, 45 Ansehen und ' + advFmt27(l, 200000) + ' Vermögen.');
    a.st.rat = y;
    addLog(l, '🏛️ Du wirst in den Rat der Stadt Lübeck gewählt.', 'Abenteuer', 'good');
  } else if (!a.st.bm) {
    if (l.age < 40 || (a.rep || 0) < 80 || y - a.st.rat < 8)
      return toast('Bürgermeister wird man nach 8 Jahren im Rat, ab 40 Jahren und mit 80 Ansehen.');
    a.st.bm = y;
    addLog(l, '⚜️ Der Rat wählt dich zum Bürgermeister der Stadt Lübeck.', 'Abenteuer', 'good');
  }
  if (typeof chron26 === 'function')
    chron26(l, '🏛️', a.st.bm === y ? 'Bürgermeister von Lübeck: ' + l.name : 'Neu im Rat: ' + l.name, true);
  advCheck27(l);
  advModal27();
  finish(a.st.bm === y ? 'Du bist Bürgermeister!' : 'Willkommen im Rat!');
}

// --- Szenario 4: Dreißigjähriger Krieg ---
const ADV_WAR27 = [
  {
    k: 'food',
    i: '🥖',
    n: 'Vorräte anlegen',
    cost: 2500,
    text: 'Schützt deine Familie in diesem Jahr vor Hunger.',
  },
  {
    k: 'flee',
    i: '🏃',
    n: 'Mit der Familie aufs Land fliehen',
    cost: 4000,
    text: 'Weniger Seuchen und Plünderungen in diesem Jahr, aber kein Verdienst.',
  },
  {
    k: 'guard',
    i: '📃',
    n: 'Schutzbrief kaufen',
    cost: 6000,
    text: 'Ein Schutzbrief des Kommandanten halbiert das Risiko von Plünderungen.',
  },
];
function advWar27(k) {
  const l = s,
    x = ADV_WAR27.find((w) => w.k === k);
  if (!x || l.adv27.end || advUsed27('w_' + k)) return;
  const cost = advMoney27(l, x.cost);
  if (l.cash < cost) return toast('Dafür brauchst du ' + fmt(cost) + '.');
  l.cash = round2(l.cash - cost);
  advUse27('w_' + k);
  l.adv27.st['w_' + k] = eraYear(l) + 1; // gilt für das kommende Kriegsjahr
  advModal27();
  finish(x.n + ': erledigt.');
}
function advHide27(dir) {
  const l = s,
    a = l.adv27;
  if (a.end) return;
  if (dir > 0) {
    const v = round2(l.cash * 0.5);
    if (v <= 0) return;
    l.cash = round2(l.cash - v);
    a.st.hidden = round2((a.st.hidden || 0) + v);
    addLog(l, '🕳️ Du vergräbst ' + fmt(v) + ' im Keller.', 'Abenteuer');
  } else {
    l.cash = round2(l.cash + (a.st.hidden || 0));
    addLog(
      l,
      '💰 Du holst dein vergrabenes Geld (' + fmt(a.st.hidden || 0) + ') wieder hervor.',
      'Abenteuer',
    );
    a.st.hidden = 0;
  }
  advModal27();
  finish();
}
const advFamily27 = (l) =>
  l.family.filter((p) => p.alive && (p.role === 'partner' || (p.role === 'child' && p.adv27)));
function advWarYear27(l, year) {
  const a = l.adv27,
    st = a.st;
  if (year < 1618 || year > 1648) return;
  const heavy = year >= 1631 && year <= 1645,
    fled = st.w_flee === year,
    fed = st.w_food === year,
    guarded = st.w_guard === year;
  // Plünderung (zusätzlich zu den allgemeinen Kriegsfolgen): vergrabenes Geld bleibt sicher
  const pl = (heavy ? 0.3 : 0.12) * (guarded ? 0.5 : 1) * (fled ? 0.4 : 1);
  if (l.cash > 0 && Math.random() < pl) {
    const lost = round2(l.cash * 0.4);
    l.cash = round2(l.cash - lost);
    addLog(l, '🔥 Soldaten plündern dein Haus und nehmen ' + fmt(lost) + ' mit.', 'Abenteuer', 'bad');
  }
  if (fled) l.cash = round2(Math.max(0, l.cash - advMoney27(l, 1500)));
  const plague = Math.random() < (heavy ? 0.25 : 0.1);
  if (plague) addLog(l, '🦠 Eine Seuche geht um.', 'Abenteuer', 'bad');
  for (const p of advFamily27(l)) {
    const risk = (fed ? 0 : p.age < 10 ? 0.05 : 0.03) + (plague ? (fled ? 0.02 : 0.06) : 0);
    if (Math.random() < risk) {
      p.alive = false;
      p.deathAge = p.age;
      addLog(
        l,
        '⚱️ ' + p.name + ' stirbt ' + (plague ? 'an der Seuche' : 'an Hunger und Entbehrung') + '.',
        'Abenteuer',
        'bad',
      );
    }
  }
  if (!fed) l.health = clamp((l.health ?? 80) - (heavy ? 5 : 3));
  if (plague && !fled) l.health = clamp((l.health ?? 80) - 4);
}

// --- Szenarien ---
const ADV27 = [
  {
    id: 'bauer',
    lvl: 'schwer',
    i: '🌾',
    n: (g) => (g === 'w' ? 'Von der Bauerntochter zur Reichsgräfin' : 'Vom Bauernsohn zum Reichsgrafen'),
    when: '1495 · Grafschaft Stolberg im Harz',
    who: 'Bauernkind, 14 Jahre, kaum Besitz',
    last: 'Weber',
    teaser:
      'Arbeite dich Stufe für Stufe hoch: Bürgerrecht, Adelsbrief, Rittergut, Freiherr, Reichsgraf – und am Ende eine eigene Grafschaft. Vorbild sind Aufsteigerfamilien wie die Augsburger Fugger.',
    rep: true,
    start: (first, last, g) => ({
      hist: { birth: 1481, estate: 'peasant', terr: 'stolberg', house: '' },
      life: { name: first + ' ' + last, city: 'ein Dorf bei Stolberg (Harz)', cash: 300, age: 14, gender: g },
    }),
    setup: (l) => {
      l.adv27.rep = 5;
    },
    goals: [
      { id: 'adel', t: 'In den Adelsstand erhoben', main: true, ok: (l) => advRung27(l) >= 2 },
      {
        id: 'graf',
        t: 'Reichsgraf mit eigener Grafschaft',
        main: true,
        ok: (l) => advRung27(l) >= 5 && iRule26(l),
      },
      { id: 'jung', t: 'Bonus: Grafschaft vor dem 60. Geburtstag', ok: (l) => iRule26(l) && l.age < 60 },
      {
        id: 'reich',
        t: 'Bonus: Vermögen über 500.000 (heutiger Wert)',
        ok: (l) => advWealth27(l) >= advMoney27(l, 500000),
      },
    ],
    limit: { age: 75 },
  },
  {
    id: 'fuerst',
    lvl: 'schwer',
    i: '🏰',
    n: () => 'Rette das verschuldete Fürstentum',
    when: '1715 · Fürstentum Anhalt-Dessau',
    who: 'Regierender Fürst, 24 Jahre',
    last: null,
    teaser:
      'Dein Vorgänger hat prunkvoll gelebt: hohe Schulden, leere Kasse, unzufriedene Untertanen. Saniere das Land, ohne es zu ruinieren. (Ausgangslage ist ein Spielszenario.)',
    start: (first, last, g) => ({
      hist: { birth: 1691, estate: 'ruler', terr: 'anhalt', house: 'Askanier' },
      life: { name: first + ' von Anhalt-Dessau', city: 'Dessau', cash: 0, age: 24, gender: g },
    }),
    setup: (l) => {
      const t = myTerr26(l),
        st = l.hist26.w.t[t.id],
        inc = terrIncome26(st, t, eraYear(l));
      st.debt = Math.round(inc * 3.5);
      st.tr = Math.round(inc * 0.1);
      st.sat = 38;
      st.eco = 30;
      st.cost = 1;
      l.adv27.st.debt0 = st.debt;
    },
    goals: [
      {
        id: 'schulden',
        t: 'Alle Staatsschulden getilgt',
        main: true,
        ok: (l) => iRule26(l) && !(advState27(l).debt > 0),
      },
      {
        id: 'zufrieden',
        t: 'Zufriedenheit mindestens 65 %',
        main: true,
        ok: (l) => iRule26(l) && advState27(l).sat >= 65,
      },
      {
        id: 'schnell',
        t: 'Bonus: Ziele in höchstens 15 Jahren',
        ok: (l) => advMainDone27(l) && advYears27(l) <= 15,
      },
      {
        id: 'beliebt',
        t: 'Bonus: Zufriedenheit einmal über 85 %',
        ok: (l) => iRule26(l) && advState27(l).sat > 85,
      },
    ],
    limit: { years: 30 },
  },
  {
    id: 'hanse',
    lvl: 'leicht',
    i: '⚓',
    n: () => 'Ein Handelshaus der Hanse',
    when: '1440 · Freie Reichsstadt Lübeck',
    who: 'Kaufmannskind, 18 Jahre, kleines Erbe',
    last: 'Castorp',
    teaser:
      'Lübeck ist die Königin der Hanse. Riskiere Fahrten nach Bergen, Brügge und Nowgorod, kaufe Koggen, werde ratsfähig – und schließlich Bürgermeister.',
    rep: true,
    start: (first, last, g) => ({
      hist: { birth: 1422, estate: 'burgher', terr: 'luebeck', house: '' },
      life: { name: first + ' ' + last, city: 'Lübeck', cash: 0, age: 18, gender: g },
    }),
    setup: (l) => {
      l.cash = advMoney27(l, 20000);
      l.adv27.rep = 10;
    },
    goals: [
      {
        id: 'reich',
        t: 'Vermögen über 5 Mio. (heutiger Wert)',
        main: true,
        ok: (l) => advWealth27(l) >= advMoney27(l, 5e6),
      },
      { id: 'bm', t: 'Bürgermeister von Lübeck', main: true, ok: (l) => !!l.adv27.st.bm },
      { id: 'flotte', t: 'Bonus: vier eigene Koggen', ok: (l) => (l.adv27.st.ships || 0) >= 4 },
      { id: 'jung', t: 'Bonus: Ziele vor dem 50. Geburtstag', ok: (l) => advMainDone27(l) && l.age < 50 },
    ],
    limit: { age: 75 },
  },
  {
    id: 'krieg',
    lvl: 'mittel',
    i: '⚔️',
    n: () => 'Überlebe den Dreißigjährigen Krieg',
    when: '1618 · Kurfürstentum Sachsen',
    who: 'Bürger mit Familie, 28 Jahre',
    last: 'Hoffmann',
    teaser:
      'Dreißig Jahre Krieg, Plünderungen, Hunger und Seuchen. Bringe dich und deine Familie bis zum Westfälischen Frieden 1648 durch.',
    start: (first, last, g) => ({
      hist: { birth: 1590, estate: 'burgher', terr: 'saxony', house: '' },
      life: { name: first + ' ' + last, city: 'Leipzig', cash: 0, age: 28, gender: g },
    }),
    setup: (l) => {
      l.cash = advMoney27(l, 30000);
      l.adv27.st.cash0 = 30000;
      const last = l.name.split(' ').slice(-1)[0],
        pg = l.gender === 'w' ? 'm' : 'w';
      l.family.push(person(l, 'partner', pg, 26, pick(HIST_NAMES26[pg]) + ' ' + last, 0, { adv27: true }));
      l.married = true;
      for (const age of [6, 3])
        l.family.push(person(l, 'child', pick(['m', 'w']), age, '', 0, { adv27: true }));
      for (const p of l.family)
        if (p.adv27 && p.role === 'child') p.name = pick(HIST_NAMES26[p.gender || p.g || 'm']) + ' ' + last;
    },
    goals: [
      { id: 'frieden', t: 'Den Frieden 1648 erleben', main: true, ok: (l) => l.alive && eraYear(l) >= 1648 },
      {
        id: 'familie',
        t: 'Mindestens zwei Angehörige überleben mit dir',
        main: true,
        ok: (l) => l.alive && eraYear(l) >= 1648 && advFamily27(l).length >= 2,
      },
      {
        id: 'alle',
        t: 'Bonus: Die ganze Familie überlebt',
        ok: (l) => l.alive && eraYear(l) >= 1648 && advFamily27(l).length >= 3,
      },
      {
        id: 'geld',
        t: 'Bonus: Vermögen wie zu Kriegsbeginn',
        ok: (l) =>
          l.alive &&
          eraYear(l) >= 1648 &&
          l.cash + (l.adv27.st.hidden || 0) >= advMoney27(l, l.adv27.st.cash0),
      },
    ],
    limit: { year: 1648 },
  },
  {
    id: 'million',
    lvl: 'mittel',
    i: '💶',
    n: () => 'Vom Tellerwäscher zum Millionär',
    when: 'Gegenwart · Deutschland',
    who: '18 Jahre, kein Geld, kein Abschluss',
    last: 'Schneider',
    teaser:
      'Mit nichts in der Tasche nach Berlin. Mach Karriere oder gründe eine Firma – Hauptsache, am Ende stehst du mit einer Million da.',
    start: (first, last, g) => ({
      life: { name: first + ' ' + last, country: 'DE', city: 'Berlin', cash: 0, age: 18, gender: g },
    }),
    setup: () => {},
    goals: [
      { id: 'mio', t: 'Nettovermögen 1 Mio. €', main: true, ok: (l) => netWorth(l) >= 1e6 },
      {
        id: 'firma',
        t: 'Eine eigene Firma gegründet',
        main: true,
        ok: (l) => !!l.company || !!l.adv27.st.firma,
      },
      { id: 'haus', t: 'Bonus: eigenes Haus', ok: (l) => (l.assets || []).some((a) => a.kind === 'house') },
      { id: 'jung', t: 'Bonus: Ziele vor dem 40. Geburtstag', ok: (l) => advMainDone27(l) && l.age < 40 },
    ],
    limit: { age: 65 },
  },
];
const advScenario27 = (l) => ADV27.find((x) => x.id === (l?.adv27?.id || l));
const advState27 = (l) => (iRule26(l) ? l.hist26.w.t[myTerr26(l).id] : null);
const advMainDone27 = (l) =>
  advScenario27(l)
    .goals.filter((g) => g.main)
    .every((g) => l.adv27.done[g.id]);

// --- Bestwerte über alle Leben ---
function advBest27() {
  try {
    return JSON.parse(localStorage.getItem(ADV_KEY27)) || {};
  } catch (e) {
    return {};
  }
}
function advSaveBest27(l) {
  const best = advBest27(),
    old = best[l.adv27.id],
    e = l.adv27.end,
    yrs = e.y - l.adv27.y0;
  if (old && (old.stars > e.stars || (old.stars === e.stars && old.years <= yrs))) return;
  best[l.adv27.id] = { stars: e.stars, years: yrs, name: l.name };
  try {
    localStorage.setItem(ADV_KEY27, JSON.stringify(best));
  } catch (err) {}
}
const advStars27 = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

// --- Fortschritt prüfen ---
function advCheck27(l) {
  const a = l?.adv27;
  if (!a || a.end) return;
  const sc = advScenario27(l),
    y = eraYear(l);
  if (l.company) a.st.firma = true;
  // Hauptziele bleiben erreicht; Boni zählen erst, wenn alle Hauptziele geschafft sind (Zeitboni) bzw. sofort.
  for (const g of sc.goals) {
    if (a.done[g.id] || !g.ok(l)) continue;
    a.done[g.id] = y;
    addLog(
      l,
      (g.main ? '🎯 Ziel erreicht: ' : '🌟 Bonus erreicht: ') + g.t.replace(/^Bonus: /, ''),
      'Abenteuer',
      'good',
    );
    if (typeof toast === 'function') toast((g.main ? '🎯 ' : '🌟 ') + g.t.replace(/^Bonus: /, ''));
  }
  const lim = sc.limit,
    over =
      !l.alive ||
      (lim.age && l.age >= lim.age) ||
      (lim.years && advYears27(l) >= lim.years) ||
      (lim.year && y >= lim.year);
  if (advMainDone27(l) || over) advEnd27(l, advMainDone27(l) ? 'win' : !l.alive ? 'death' : 'time');
}
function advEnd27(l, why) {
  const a = l.adv27,
    sc = advScenario27(l);
  const main = advMainDone27(l),
    bonus = sc.goals.filter((g) => !g.main && a.done[g.id]).length;
  a.end = { stars: main ? 1 + Math.min(2, bonus) : 0, y: eraYear(l), why };
  advSaveBest27(l);
  addLog(
    l,
    (main ? '🏆 Abenteuer geschafft: ' : '📕 Abenteuer beendet: ') +
      sc.n(l.gender) +
      ' – ' +
      advStars27(a.end.stars),
    'Abenteuer',
    main ? 'good' : 'normal',
  );
  a.showEnd = true;
}
function advEndModal27() {
  const l = s,
    a = l?.adv27;
  if (!a?.end) return;
  a.showEnd = false;
  const sc = advScenario27(l),
    e = a.end,
    win = e.stars > 0;
  modal(
    win ? 'Abenteuer geschafft!' : 'Abenteuer beendet',
    '<div class="adv27-result"><div class="adv27-stars" aria-label="' +
      e.stars +
      ' von 3 Sternen">' +
      advStars27(e.stars) +
      '</div><h3>' +
      sc.i +
      ' ' +
      esc(sc.n(l.gender)) +
      '</h3><p>' +
      (win
        ? 'Nach ' + (e.y - a.y0) + ' Jahren hast du es geschafft.'
        : e.why === 'death'
          ? 'Dein Leben endete, bevor du alle Ziele erreicht hast.'
          : 'Die Zeit für dieses Abenteuer ist abgelaufen.') +
      '</p>' +
      advGoalsHTML27(l) +
      '<p class="small">Du kannst dieses Leben ganz normal weiterspielen. Unter Einstellungen → Neues Leben startest du ein neues Abenteuer.</p></div>' +
      '<div class="button-row">' +
      btn('Weiterspielen', 'closeModal()', 'primary') +
      '</div>',
  );
}

// --- Oberfläche ---
function advGoalsHTML27(l) {
  const a = l.adv27,
    sc = advScenario27(l);
  return (
    '<ul class="adv27-goals">' +
    sc.goals
      .map(
        (g) =>
          '<li class="' +
          (a.done[g.id] ? 'ok' : '') +
          (g.main ? '' : ' bonus') +
          '"><span aria-hidden="true">' +
          (a.done[g.id] ? '✅' : g.main ? '⬜' : '✩') +
          '</span>' +
          esc(g.t.replace(/^Bonus: /, '')) +
          (a.done[g.id] ? ' <i>(' + a.done[g.id] + ')</i>' : '') +
          '</li>',
      )
      .join('') +
    '</ul>'
  );
}
function advLimitText27(l) {
  const lim = advScenario27(l).limit;
  if (lim.year) return 'bis ' + lim.year;
  if (lim.years) return 'noch ' + Math.max(0, lim.years - advYears27(l)) + ' Jahre';
  return 'bis zum Alter von ' + lim.age;
}
function advCard27(l) {
  if (!isAdv27(l)) return '';
  const a = l.adv27,
    sc = advScenario27(l);
  return (
    '<section class="card adv27-card" aria-label="Abenteuer"><div class="adv27-head"><span class="adv27-icon" aria-hidden="true">' +
    sc.i +
    '</span><div><div class="eyebrow">Abenteuer' +
    (a.end ? ' · beendet ' + advStars27(a.end.stars) : ' · ' + advLimitText27(l)) +
    '</div><h2>' +
    esc(sc.n(l.gender)) +
    '</h2></div></div>' +
    advGoalsHTML27(l) +
    (sc.rep ? advRepBar27(l) : '') +
    '<div class="button-row">' +
    btn(
      a.end ? 'Ergebnis ansehen' : '⚔️ Abenteuer-Aktionen',
      a.end ? 'advEndModal27()' : 'advModal27()',
      'secondary',
    ) +
    '</div></section>'
  );
}
const advRepBar27 = (l) =>
  '<div class="adv27-rep"><span>⭐ Ansehen</span><div class="adv27-bar"><i style="width:' +
  (l.adv27.rep || 0) +
  '%"></i></div><b>' +
  (l.adv27.rep || 0) +
  '</b></div>';

function advActionsHTML27(l) {
  const a = l.adv27,
    id = a.id;
  const used = (k) => advUsed27(k);
  let html = '';
  if (id === 'bauer') {
    const r = advRung27(l);
    html +=
      '<h3 class="adv27-h">Ständeleiter</h3><ol class="adv27-ladder">' +
      ADV_RUNGS27.map((x, i) => {
        const cur = i === r;
        return (
          '<li class="' +
          (i < r ? 'ok' : cur ? 'cur' : '') +
          '"><b>' +
          x.i +
          ' ' +
          esc(x.n) +
          '</b><span class="small">' +
          (i < r
            ? 'erreicht'
            : advFmt27(l, x.cost) +
              (x.rep ? ' · ' + x.rep + ' Ansehen' : '') +
              (cur ? ' – ' + esc(x.text) : '')) +
          '</span>' +
          (cur ? btn('Jetzt', "advClimb27('" + x.k + "')", 'primary') : '') +
          '</li>'
        );
      }).join('') +
      '</ol>';
    if (r >= 5 && !iRule26(l)) {
      const list = advCounties27(l);
      html +=
        '<h3 class="adv27-h">Grafschaft erwerben</h3><p class="small">Kleine Grafschaften werden als Pfand oder durch Kauf von verschuldeten Häusern abgegeben.</p><div class="list26">' +
        (list.length
          ? list
              .map(
                (o) =>
                  '<div class="dip26"><b>' +
                  esc(o.t.n) +
                  '</b><span class="small">' +
                  esc(houseLabel26(o.t.h)) +
                  ' · ' +
                  advFmt27(l, o.cost) +
                  '</span>' +
                  btn(
                    'Erwerben',
                    "advBuyCounty27('" + o.t.id + "')",
                    'secondary',
                    l.cash < advMoney27(l, o.cost),
                  ) +
                  '</div>',
              )
              .join('')
          : '<p class="small">Im Moment steht keine Grafschaft zum Verkauf.</p>') +
        '</div>';
    }
  }
  if (id === 'bauer' || id === 'hanse') {
    html +=
      '<h3 class="adv27-h">' +
      (id === 'hanse' ? '🏬 ' : '🔨 ') +
      advCapName27(l) +
      '</h3><p class="small">Kapital: ' +
      fmt(a.st.cap || 0) +
      ' – bringt jedes Jahr ' +
      (id === 'hanse' ? 'etwa 3 bis 13 %' : 'etwa 6 bis 22 %') +
      ' Gewinn, in schlechten Jahren gehen 20 % verloren.</p><div class="button-row">' +
      btn(
        'Hälfte des Geldes anlegen',
        'advCapital27(1)',
        'secondary',
        l.age < 16 || (id === 'bauer' && advRung27(l) < 1),
      ) +
      btn('Hälfte entnehmen', 'advCapital27(-1)', 'secondary', !(a.st.cap > 0)) +
      '</div>' +
      '<h3 class="adv27-h">Unternehmungen</h3><p class="small">Jede Art einmal im Jahr. Du wählst, wie viel deines Geldes du einsetzt.</p>' +
      ADV_VENTURES27[id]
        .map(
          (v) =>
            '<div class="adv27-venture"><b>' +
            v.i +
            ' ' +
            esc(v.n) +
            '</b><span class="small">' +
            esc(v.text) +
            '</span><div class="button-row">' +
            [
              ['10 %', 0.1],
              ['30 %', 0.3],
              ['60 %', 0.6],
            ]
              .map(([t, f]) =>
                btn(
                  t,
                  "advVenture27('" + v.k + "'," + f + ')',
                  'secondary',
                  used('v_' + v.k) || l.age < 16 || (id === 'bauer' && advRung27(l) < 1),
                ),
              )
              .join('') +
            '</div></div>',
        )
        .join('') +
      '<h3 class="adv27-h">Ansehen</h3><div class="button-row">' +
      btn('🙏 Stiftung', 'advDonate27()', 'secondary', used('don')) +
      btn(
        id === 'hanse' ? '🏛️ Dem Rat dienen' : '🤝 Dem Landesherrn dienen',
        'advServe27()',
        'secondary',
        used('serve') || l.age < 16,
      ) +
      '</div>';
  }
  if (id === 'hanse') {
    const st = a.st;
    html +=
      '<h3 class="adv27-h">Flotte und Rat</h3><p class="small">Koggen: ' +
      (st.ships || 0) +
      ' · Rat: ' +
      (st.bm ? 'Bürgermeister seit ' + st.bm : st.rat ? 'Ratsherr seit ' + st.rat : 'noch nicht') +
      '</p><div class="button-row">' +
      btn('⛵ Kogge kaufen (' + advFmt27(l, 50000) + ')', 'advShip27()', 'secondary', used('ship')) +
      (!st.bm
        ? btn(
            st.rat ? '⚜️ Für das Bürgermeisteramt kandidieren' : '🏛️ Ratsfähig werden',
            'advCouncil27()',
            'primary',
          )
        : '') +
      '</div>';
  }
  if (id === 'fuerst') {
    const t = myTerr26(l),
      st = advState27(l);
    if (st) {
      const inc = terrIncome26(st, t, eraYear(l)),
        exp = terrExpense26(st, t, eraYear(l));
      html +=
        '<h3 class="adv27-h">Lage des Landes</h3><table class="table-simple"><tbody>' +
        [
          ['Staatsschulden', money26(st.debt || 0)],
          ['Staatskasse', money26(st.tr)],
          ['Einnahmen / Jahr', money26(inc)],
          ['Ausgaben / Jahr', money26(exp)],
          ['Wirtschaft', st.eco + ' %'],
          ['Zufriedenheit', st.sat + ' %'],
        ]
          .map(([k, v]) => '<tr><td>' + k + '</td><td>' + v + '</td></tr>')
          .join('') +
        '</tbody></table><h3>Maßnahmen (je einmal im Jahr)</h3>' +
        ADV_REFORMS27.map(
          (r) =>
            '<div class="adv27-venture"><b>' +
            r.i +
            ' ' +
            esc(r.n) +
            '</b><span class="small">' +
            esc(r.text) +
            '</span>' +
            btn(
              'Beschließen',
              "advReform27('" + r.k + "')",
              'secondary',
              used('r_' + r.k) || !r.ok(st, a, inc),
            ) +
            '</div>',
        ).join('') +
        '<p class="small">Steuern, Kredite und Tilgung findest du unter Reich → Meine Herrschaft.</p>' +
        '<div class="button-row">' +
        btn('🏰 Meine Herrschaft', 'closeModal();myRealmModal26()', 'secondary') +
        '</div>';
    }
  }
  if (id === 'krieg') {
    const y = eraYear(l);
    html +=
      '<h3 class="adv27-h">Vorsorge für das kommende Jahr</h3>' +
      (y >= 1648
        ? '<p class="small">Der Krieg ist vorbei.</p>'
        : ADV_WAR27.map(
            (w) =>
              '<div class="adv27-venture"><b>' +
              w.i +
              ' ' +
              esc(w.n) +
              ' · ' +
              advFmt27(l, w.cost) +
              '</b><span class="small">' +
              esc(w.text) +
              '</span>' +
              btn(
                used('w_' + w.k) ? 'Erledigt' : 'Ausführen',
                "advWar27('" + w.k + "')",
                'secondary',
                used('w_' + w.k),
              ) +
              '</div>',
          ).join('')) +
      '<h3 class="adv27-h">Ersparnisse</h3><p class="small">Vergraben: ' +
      fmt(a.st.hidden || 0) +
      ' – Plünderer finden vergrabenes Geld nicht.</p><div class="button-row">' +
      btn('🕳️ Hälfte vergraben', 'advHide27(1)', 'secondary', l.cash <= 0) +
      btn('💰 Ausgraben', 'advHide27(-1)', 'secondary', !(a.st.hidden > 0)) +
      '</div><h3>Familie</h3><p>' +
      (l.family
        .filter((p) => p.adv27)
        .map((p) => (p.alive ? '🙂 ' : '⚱️ ') + esc(p.name) + ' (' + p.age + ')')
        .join(' · ') || '–') +
      '</p>';
  }
  if (isHist26(l))
    html +=
      '<h3 class="adv27-h">Gesundheit</h3><p class="small">Gesundheit ' +
      l.health +
      ' %. Ein Besuch beim Arzt oder Bader kostet ' +
      advFmt27(l, 1500) +
      ' und bringt +12 %.</p><div class="button-row">' +
      btn('🩺 Zum Arzt', 'advHeal27()', 'secondary', used('heal')) +
      '</div>';
  if (id === 'million')
    html +=
      '<h3 class="adv27-h">Tipps</h3><ul class="small"><li>Eine Ausbildung oder ein Studium öffnet besser bezahlte Berufe.</li><li>Unter Beruf → Unternehmen gründest du eine Firma (ab 18, ohne Anstellung).</li><li>Unter Vermögen legst du Geld an und kaufst Immobilien.</li></ul>';
  return html;
}
function advModal27() {
  const l = s;
  if (!isAdv27(l)) return;
  const sc = advScenario27(l);
  modal(
    sc.i + ' ' + sc.n(l.gender),
    '<p class="small">' +
      esc(sc.when) +
      ' · ' +
      advLimitText27(l) +
      '</p>' +
      advGoalsHTML27(l) +
      (sc.rep ? advRepBar27(l) : '') +
      (l.adv27.end
        ? '<p>Das Abenteuer ist beendet: ' + advStars27(l.adv27.end.stars) + '</p>'
        : advActionsHTML27(l)) +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
function advIntro27() {
  const l = s,
    sc = advScenario27(l);
  modal(
    sc.i + ' ' + sc.n(l.gender),
    '<p><b>' +
      esc(sc.when) +
      '</b> · ' +
      esc(sc.who) +
      '</p><p>' +
      esc(sc.teaser) +
      '</p><h3>Deine Ziele</h3>' +
      advGoalsHTML27(l) +
      '<p class="small">Hauptziele bringen den ersten Stern, jeder Bonus einen weiteren. Frist: ' +
      advLimitText27(l) +
      '. Die Abenteuer-Aktionen findest du auf der Startseite.</p><div class="button-row">' +
      btn("Los geht's", 'closeModal()', 'primary') +
      '</div>',
  );
}

// --- Start eines Abenteuers ---
function advStart27(id, first, last, g = 'm') {
  const sc = advScenario27(id);
  if (!sc) return false;
  first = String(first || '').trim();
  if (!first) {
    toast('Bitte gib einen Vornamen ein.');
    return false;
  }
  const cfg = sc.start(first, String(last || sc.last || '').trim() || sc.last || '', g);
  if (cfg.hist) {
    histCreating26 = { ...cfg.hist, name: cfg.life.name, alt: false };
    try {
      s = newLife({ country: 'DE', ...cfg.life });
    } finally {
      histCreating26 = null;
    }
  } else s = newLife(cfg.life);
  ensureLife(s);
  s.adv27 = { id, y0: eraYear(s), a0: s.age, done: {}, end: null, rep: 0, st: {} };
  sc.setup(s);
  addLog(s, sc.i + ' Abenteuer beginnt: ' + sc.n(g) + '. ' + sc.teaser, 'Abenteuer');
  advCheck27(s);
  return true;
}

// Jahreswechsel: Szenario-Mechanik, Ansehen, Ziele
const yearAdvanceAdv27 = yearAdvance;
yearAdvance = function (l, ...args) {
  const a = l?.adv27,
    before = a ? eraYear(l) : 0;
  const r = yearAdvanceAdv27(l, ...args);
  if (!a || a.end) return r;
  const y = eraYear(l);
  for (let year = before + 1; year <= y; year++) {
    if (a.id === 'krieg') advWarYear27(l, year);
    if (a.id === 'hanse' && a.st.ships) {
      for (let i = 0; i < a.st.ships; i++)
        if (Math.random() < 0.08) {
          a.st.ships--;
          addLog(l, '🌊 Eine deiner Koggen geht im Sturm verloren.', 'Abenteuer', 'bad');
        }
      if (a.st.ships) l.cash = round2(l.cash + advMoney27(l, a.st.ships * rand(3000, 7000)));
    }
    if (a.id === 'bauer' || a.id === 'hanse') advCapYear27(l);
    if (a.id === 'hanse' && a.st.rat) advRep27(l, 2);
    if (sc27rep(a) && l.job) advRep27(l, 1);
  }
  advCheck27(l);
  return r;
};
const sc27rep = (a) => !!advScenario27(a.id)?.rep;

// Neues Leben als Kind: das Abenteuer endet mit dem Tod; das Kind spielt frei weiter.
const continueChildAdv27 = continueChild;
continueChild = function (pid) {
  const old = s?.adv27;
  if (old && !old.end) advEnd27(s, 'death');
  const r = continueChildAdv27(pid);
  if (s?.adv27) delete s.adv27;
  return r;
};

// Titel auf der Ständeleiter
const myTitleAdv27 = myTitle26;
myTitle26 = function (l) {
  const t = myTitleAdv27(l);
  if (l?.adv27?.id !== 'bauer' || iRule26(l)) return t;
  return advRungTitle27(l) || t;
};

// Startseite: Abenteuer-Karte oben, Ergebnis nach Ende einmal anzeigen
// Die Startseite zeichnet simpleHome (20-navigation.js); homeView ist nur der Rückfall.
const simpleHomeAdv27 = simpleHome;
simpleHome = function (...args) {
  return advCard27(s) + simpleHomeAdv27(...args);
};
const renderAdv27 = render;
render = function (...args) {
  const r = renderAdv27(...args);
  if (s?.adv27?.showEnd && s.alive && !$('#dialogs')?.innerHTML) advEndModal27();
  return r;
};
const deathViewAdv27 = deathView;
deathView = function (...args) {
  const html = deathViewAdv27(...args);
  if (!s?.adv27?.end) return html;
  const sc = advScenario27(s);
  return (
    '<section class="card adv27-card"><div class="eyebrow">Abenteuer</div><h2>' +
    sc.i +
    ' ' +
    esc(sc.n(s.gender)) +
    ' <span class="adv27-stars">' +
    advStars27(s.adv27.end.stars) +
    '</span></h2>' +
    advGoalsHTML27(s) +
    '</section>' +
    html
  );
};

// --- Startbildschirm: Normalmodus / Abenteuermodus ---
let setupMode27 = 'normal',
  advPick27 = 'bauer';
const setupAdv27 = setup;
setup = function () {
  setupAdv27();
  const form = $('#start-form');
  if (!form?.insertAdjacentHTML) return;
  form.insertAdjacentHTML(
    'afterbegin',
    '<div class="mode27" role="group" aria-label="Spielart">' +
      '<button type="button" class="mode27-b on" data-m="normal" onclick="setMode27(\'normal\')"><span class="mode27-i">🧭</span><b>Normalmodus</b><small>Alles frei wählbar</small></button>' +
      '<button type="button" class="mode27-b" data-m="adv" onclick="setMode27(\'adv\')"><span class="mode27-i">⚔️</span><b>Abenteuermodus</b><small>Szenarien mit Zielen</small></button></div>',
  );
  form.insertAdjacentHTML('beforeend', '<div class="adv27-box" id="adv27Box" hidden></div>');
  const submit = form.onsubmit;
  form.onsubmit = function (e) {
    if (setupMode27 !== 'adv') return submit?.call(this, e);
    e?.preventDefault?.();
    advSetupStart27();
  };
  setMode27(setupMode27);
};
function setMode27(m) {
  setupMode27 = m;
  const form = $('#start-form'),
    box = $('#adv27Box');
  if (!form || !box) return;
  form.classList?.toggle('adv27-on', m === 'adv');
  for (const b of form.querySelectorAll?.('.mode27-b') || []) b.classList.toggle('on', b.dataset.m === m);
  box.hidden = m !== 'adv';
  // Im Abenteuermodus sind die Pflichtfelder des normalen Formulars ausgeblendet.
  form.noValidate = m === 'adv';
  if (m === 'adv') advSetupRender27();
}
function advSetupRender27() {
  const box = $('#adv27Box');
  if (!box) return;
  const best = advBest27(),
    sc = advScenario27(advPick27),
    first = $('#adv27First')?.value || '',
    last = $('#adv27Last')?.value;
  box.innerHTML =
    '<div class="eyebrow">Abenteuer wählen</div><h1>Welche Geschichte erlebst du?</h1><div class="adv27-list">' +
    ADV27.map(
      (x) =>
        '<button type="button" class="adv27-pick' +
        (x.id === advPick27 ? ' on' : '') +
        '" onclick="advPickScenario27(\'' +
        x.id +
        '\')"><span class="adv27-icon" aria-hidden="true">' +
        x.i +
        '</span><span><b>' +
        esc(x.n(setupGender)) +
        '</b><span class="small">' +
        esc(x.when) +
        ' · ' +
        esc(x.who) +
        ' · Schwierigkeit: ' +
        x.lvl +
        '</span>' +
        (x.id === advPick27 ? '<span class="small adv27-teaser">' + esc(x.teaser) + '</span>' : '') +
        '</span><span class="adv27-stars" aria-label="Bestes Ergebnis">' +
        (best[x.id] ? advStars27(best[x.id].stars) : '') +
        '</span></button>',
    ).join('') +
    '</div><div class="form-grid"><div class="field"><label for="adv27First">Vorname</label><input id="adv27First" maxlength="30" placeholder="z. B. Jakob" value="' +
    esc(first) +
    '"></div>' +
    (sc.last
      ? '<div class="field"><label for="adv27Last">Familienname</label><input id="adv27Last" maxlength="30" value="' +
        esc(last ?? sc.last) +
        '"></div>'
      : '') +
    '</div><div class="field"><label>Geschlecht</label><div class="choices" style="margin:0">' +
    [
      ['m', '👦 Männlich'],
      ['w', '👧 Weiblich'],
    ]
      .map(
        ([k, t]) =>
          '<button type="button" class="choice ' +
          (setupGender === k ? 'selected' : '') +
          '" onclick="advGender27(\'' +
          k +
          '\')">' +
          t +
          '</button>',
      )
      .join('') +
    '</div></div><button class="primary start" type="button" onclick="advSetupStart27()">Abenteuer beginnen <span>⚔️</span></button>';
}
function advPickScenario27(id) {
  advPick27 = id;
  const last = $('#adv27Last');
  if (last) last.value = advScenario27(id).last || '';
  advSetupRender27();
}
function advGender27(k) {
  setupGender = k;
  advSetupRender27();
}
function advSetupStart27() {
  if (
    !advStart27(advPick27, $('#adv27First')?.value, $('#adv27Last')?.value, setupGender === 'w' ? 'w' : 'm')
  )
    return;
  view = 'home';
  tab = '';
  save();
  render();
  advIntro27();
}
