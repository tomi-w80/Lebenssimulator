/* Version 30, Etappe 1 – Reich regieren (historischer Modus, Normal- und Abenteuermodus, sobald man selbst regiert).
 *  1a Haushalt: Einnahmen und Ausgaben nach Posten, Verlauf der letzten Jahre.
 *  1b Steuern einzeln: Grundsteuer, Zölle und Zehnt (ab 1850 Verbrauchssteuer) in drei Stufen.
 *  1c Bauprojekte im ganzen Land: dauern mehrere Jahre, bringen danach jedes Jahr Ertrag; je nach Epoche.
 *  1d Audienz: Bittsteller mit Anliegen, jedes Jahr (oder selbst einberufen).
 *  1e Minister und Räte: Kanzler, Kämmerer und Marschall mit Fähigkeit, Treue und Gehalt.
 *  1f Unruhen: Ist das Volk lange unzufrieden, kommt es zu Bittschriften, Aufständen oder Steuerverweigerung.
 * Geldwerte sind Spielwerte (Staatskasse in Euro-Spielwerten, Anzeige mit money26 in der Währung der Epoche). */

const gov30 = (l) => typeof canGovern26 === 'function' && isHist26(l) && canGovern26(l);
const main30 = (l) => (typeof mainState60 === 'function' ? mainState60(l) : null);
const y30 = (l) => eraYear(l);
const TAXF30 = [0.8, 1, 1.25];
const LEVELS30 = ['Niedrig', 'Normal', 'Hoch'];

// ---------- 1b Steuern ----------
const TAXES30 = [
  {
    k: 'grund',
    i: '🌾',
    n: () => 'Grundsteuer',
    w: 0.5,
    d: 'Auf Land und Höfe – drückt hoch auf die Stimmung der Bauern.',
    sat: [1, 0, -2],
    eco: [0, 0, 0],
  },
  {
    k: 'zoll',
    i: '⚖️',
    n: (y) => (y < 1834 ? 'Zölle und Akzise' : 'Zölle'),
    w: 0.3,
    d: 'Auf Waren und Handel – hoch bremst sie die Wirtschaft.',
    sat: [0, 0, 0],
    eco: [1, 0, -1],
  },
  {
    k: 'zehnt',
    i: '🧺',
    n: (y) => (y < 1850 ? 'Zehnt' : 'Verbrauchssteuer'),
    w: 0.2,
    d: 'Auf Ernte und Verbrauch – trifft alle ein wenig.',
    sat: [1, 0, -1],
    eco: [0, 0, 0],
  },
];
function taxes30(st) {
  if (!st.tx30) {
    const v = st.tax ?? 1;
    st.tx30 = { grund: v, zoll: v, zehnt: v };
    st.tax = 1;
  }
  return st.tx30;
}
const taxMult30 = (st) =>
  st?.tx30 ? TAXES30.reduce((sum, t) => sum + t.w * TAXF30[st.tx30[t.k] ?? 1], 0) : TAXF30[st?.tax ?? 1];

// ---------- 1c Bauprojekte ----------
const PROJ30 = [
  { k: 'fernstrasse', i: '🛤️', n: () => 'Fernstraßen', cost: 0.6, yrs: 2, inc: 0.03, eco: 3, sat: 1 },
  {
    k: 'markt',
    i: '🏪',
    n: (y) => (y < 1800 ? 'Marktflecken und Messe' : 'Markthallen und Messe'),
    cost: 0.4,
    yrs: 1,
    inc: 0.04,
    eco: 2,
  },
  { k: 'muehle', i: '⚙️', n: () => 'Mühlen und Wehre', to: 1900, cost: 0.3, yrs: 1, inc: 0.02, sat: 1 },
  { k: 'deich', i: '🌊', n: () => 'Deiche und Entwässerung', cost: 0.7, yrs: 3, inc: 0.03, sat: 2 },
  { k: 'bergwerk', i: '⛏️', n: () => 'Bergwerk', from: 1100, cost: 0.9, yrs: 3, inc: 0.06, eco: 2 },
  { k: 'hafen', i: '⚓', n: () => 'Hafen und Lagerhäuser', cost: 1, yrs: 3, inc: 0.06, eco: 3 },
  {
    k: 'universitaet',
    i: '🎓',
    n: () => 'Landesuniversität',
    from: 1350,
    cost: 1.5,
    yrs: 4,
    inc: 0.02,
    inf: 5,
    sat: 2,
  },
  {
    k: 'dorfschulen',
    i: '🏫',
    n: () => 'Dorfschulen im ganzen Land',
    from: 1600,
    cost: 0.6,
    yrs: 2,
    inc: 0.02,
    sat: 3,
  },
  { k: 'kanal', i: '🚤', n: () => 'Kanal', from: 1650, cost: 1.4, yrs: 4, inc: 0.06, eco: 3 },
  {
    k: 'chaussee',
    i: '🛣️',
    n: () => 'Chausseen',
    from: 1750,
    to: 1930,
    cost: 0.8,
    yrs: 3,
    inc: 0.04,
    eco: 2,
  },
  { k: 'eisenbahn', i: '🚂', n: () => 'Eisenbahnlinie', from: 1835, cost: 2, yrs: 4, inc: 0.1, eco: 5 },
  {
    k: 'telegraf',
    i: '📡',
    n: (y) => (y < 1900 ? 'Telegrafenlinie' : 'Telefonnetz'),
    from: 1850,
    cost: 0.7,
    yrs: 2,
    inc: 0.03,
    inf: 2,
  },
  {
    k: 'kraftwerk',
    i: '⚡',
    n: () => 'Elektrizitätswerk',
    from: 1885,
    cost: 1.5,
    yrs: 3,
    inc: 0.08,
    eco: 3,
    sat: 2,
  },
  { k: 'autobahn', i: '🛣️', n: () => 'Autobahn', from: 1932, cost: 2.5, yrs: 4, inc: 0.08, eco: 4 },
  { k: 'datennetz', i: '🌐', n: () => 'Glasfasernetz', from: 1995, cost: 1.5, yrs: 3, inc: 0.07, eco: 3 },
];
const projOpen30 = (p, y) => y >= (p.from ?? 0) && y < (p.to ?? 99999);
const projBonus30 = (st) => (st?.pj30 ? PROJ30.reduce((sum, p) => sum + (st.pj30[p.k] ? p.inc : 0), 0) : 0);
const MAX_BUILDS30 = 2;

// Einnahmen: Steuern einzeln, Bauprojekte, Kämmerer, Steuerverweigerung
const terrIncomeBase30 = terrIncome26;
terrIncome26 = function (st, t, year) {
  let v = terrIncomeBase30(st, t, year);
  if (!st) return v;
  if (st.tx30) v = (v / TAXF30[st.tax ?? 1]) * taxMult30(st);
  const b = projBonus30(st);
  if (b) v *= 1 + b;
  const l = s;
  if (l?.hist26?.w?.t && st === main30(l)) {
    const k = l.hist26.min30?.kaemmerer;
    if (k) v *= 1 + k.skill / 1000;
  }
  if (st.ref30 === year) v *= 0.8;
  return Math.round(v);
};
// Die Verwaltung kostet einen Anteil der Einnahmen OHNE Steuer-, Projekt- und Kämmerer-Gewinne –
// sonst würde jeder Mehrertrag sofort wieder von den Ausgaben aufgefressen.
const adminCost30 = (st, t, y) => Math.round(terrIncomeBase30(st, t, y) * (st.cost ?? 0.95));
const extraGain30 = (st, t, y) => terrIncome26(st, t, y) - terrIncomeBase30(st, t, y);
// Baukosten nach den Einnahmen ohne eigene Projekte
function projCost30(l, tid, p) {
  const st = l.hist26.w.t[tid],
    t = terrAt26(tid, histYear26(l));
  return Math.round(terrIncomeBase30(st, t, y30(l)) * p.cost);
}

// ---------- 1e Minister ----------
const OFFICES30 = [
  {
    k: 'kanzler',
    i: '📜',
    n: (y) => (y < 1450 ? 'Kanzler (Hofkanzler)' : 'Kanzler'),
    d: 'Ordnung und Ansehen; dämpft Unruhen',
  },
  {
    k: 'kaemmerer',
    i: '💰',
    n: (y) => (y < 1600 ? 'Kämmerer' : y < 1850 ? 'Kammerpräsident' : 'Finanzminister'),
    d: 'Mehr Einnahmen – ein untreuer Kämmerer unterschlägt',
  },
  {
    k: 'marschall',
    i: '🛡️',
    n: (y) => (y < 1700 ? 'Marschall' : y < 1850 ? 'Kriegsrat' : 'Kriegsminister'),
    d: 'Ruhe im Land; hilft, wenn Strenge nötig ist',
  },
];
const offName30 = (k, y) => OFFICES30.find((o) => o.k === k).n(y);
function minSalary30(l, m) {
  const st = main30(l),
    t = myTerr26(l);
  if (!st || !t) return 0;
  return Math.round(terrIncomeBase30(st, t, y30(l)) * (0.006 + m.skill / 15000));
}
function minCands30(l, k) {
  const h = l.hist26,
    y = y30(l);
  const c = (h.cand30 ||= {});
  if (c[k]?.y === y) return c[k].list;
  const list = [];
  for (let i = 0; i < 3; i++) {
    const g = y >= 1919 && rand(1, 4) === 1 ? 'w' : 'm',
      noble = rand(1, 3) > 1 || y < 1500;
    list.push({
      id: 'm' + id(),
      n:
        pick(HIST_NAMES26[g]) +
        ' ' +
        (noble && y < 1919 ? 'von ' + pick(HIST_NOBLE_FAMILIES26) : pick(HIST_BURGHERS26)),
      g,
      b: y - rand(32, 62),
      skill: rand(35, 95),
      loy: rand(30, 95),
    });
  }
  c[k] = { y, list };
  return list;
}
const minAge30 = (l, m) => y30(l) - m.b;
const stars30 = (v) =>
  '★'.repeat(Math.max(1, Math.round(v / 20))) + '☆'.repeat(5 - Math.max(1, Math.round(v / 20)));

// ---------- 1d/1f Entscheidungs-Ereignisse ----------
const PETITIONS30 = [
  {
    k: 'ernte',
    i: '🌾',
    who: 'Eine Abordnung der Bauern',
    ask: 'Die Ernte war schlecht. Sie bitten um einen Nachlass der Abgaben für dieses Jahr.',
    opts: [
      {
        label: 'Nachlass gewähren',
        desc: 'Kostet die Staatskasse, die Bauern danken es',
        state: 0.05,
        fx: { sat: 6 },
      },
      {
        label: 'Saatgut verteilen',
        desc: 'Günstiger, hilft im nächsten Jahr',
        state: 0.02,
        fx: { sat: 3, eco: 1 },
      },
      { label: 'Ablehnen', desc: 'Die Kasse bleibt voll, die Stimmung sinkt', fx: { sat: -4 } },
    ],
  },
  {
    k: 'marktrecht',
    i: '🏘️',
    who: (y) => (y < 1800 ? 'Der Rat einer Landstadt' : 'Der Bürgermeister einer Kleinstadt'),
    ask: (y) =>
      y < 1800
        ? 'Die Stadt bittet um das Marktrecht, um jede Woche Markt halten zu dürfen.'
        : 'Die Stadt bittet um Geld für eine neue Markthalle.',
    opts: [
      { label: 'Gewähren', desc: 'Handel blüht auf', fx: { eco: 3, sat: 1 } },
      {
        label: 'Gegen eine Gebühr gewähren',
        desc: 'Bringt Geld in die Staatskasse',
        gain: 0.03,
        fx: { eco: 1 },
      },
      { label: 'Ablehnen', desc: 'Alles bleibt, wie es ist', fx: { sat: -1 } },
    ],
  },
  {
    k: 'erfinder',
    i: '💡',
    who: (y) => (y < 1650 ? 'Ein Alchemist' : y < 1900 ? 'Ein Erfinder' : 'Eine Ingenieurin'),
    ask: (y) =>
      y < 1650
        ? 'Er verspricht, aus einfachen Stoffen Kostbares zu machen – wenn du seine Werkstatt bezahlst.'
        : 'Er (oder sie) braucht Geld für eine neue Maschine, die dem Land nutzen soll.',
    opts: [
      { label: 'Fördern', desc: 'Ein Wagnis – vielleicht ein großer Gewinn', state: 0.04, fx: { gamble: 1 } },
      { label: 'Ablehnen', desc: 'Kein Risiko', fx: {} },
    ],
  },
  {
    k: 'zoll',
    i: '🧳',
    who: (y) => (y < 1500 ? 'Die Kaufleute der Fernhandelsstraßen' : 'Die Kaufmannsgilde'),
    ask: 'Sie klagen über hohe Zölle und bitten, sie zu senken.',
    opts: [
      { label: 'Zölle senken', desc: 'Weniger Einnahmen, mehr Handel', fx: { zoll: -1, eco: 2 } },
      {
        label: 'Ein Handelsprivileg verleihen',
        desc: 'Ein Kompromiss gegen eine Abgabe',
        gain: 0.02,
        fx: { eco: 1 },
      },
      { label: 'Ablehnen', desc: 'Die Zölle bleiben', fx: { eco: -1 } },
    ],
  },
  {
    k: 'witwe',
    i: '🕯️',
    who: 'Eine Witwe mit drei Kindern',
    ask: 'Ihr Mann ist im Dienst des Landes gestorben. Sie bittet um Hilfe.',
    opts: [
      {
        label: 'Aus eigener Tasche helfen',
        desc: 'Dein Privatgeld – das spricht sich herum',
        cash: 1500,
        fx: { sat: 2, fame: 1 },
      },
      {
        label: 'Eine Rente aus der Staatskasse',
        desc: 'Eine kleine jährliche Hilfe',
        state: 0.005,
        fx: { sat: 2 },
      },
      { label: 'Ablehnen', desc: 'Hart, aber billig', fx: { sat: -1 } },
    ],
  },
  {
    k: 'streit',
    i: '⚖️',
    who: 'Zwei Landadelige',
    ask: 'Sie streiten seit Jahren um ein Waldstück und bitten dich, zu richten.',
    opts: [
      {
        label: 'Einen Vergleich vermitteln',
        desc: 'Kostet etwas, beide sind zufrieden',
        state: 0.01,
        fx: { inf: 2, sat: 1 },
      },
      {
        label: 'Für den Älteren entscheiden',
        desc: 'Schnell entschieden, einer ist verärgert',
        fx: { inf: 1 },
      },
      {
        label: 'Das Waldstück einziehen',
        desc: 'Das Land gewinnt, der Adel murrt',
        gain: 0.02,
        fx: { inf: -2 },
      },
    ],
  },
  {
    k: 'kirche',
    i: '⛪',
    who: (y) => (y < 1800 ? 'Der Abt eines Klosters' : 'Der Pfarrer einer Gemeinde'),
    ask: 'Das Dach der Kirche ist eingestürzt. Er bittet um eine Spende.',
    opts: [
      { label: 'Großzügig spenden', desc: 'Aus der Staatskasse', state: 0.03, fx: { sat: 3 } },
      { label: 'Aus eigener Tasche spenden', desc: 'Dein Privatgeld', cash: 2500, fx: { sat: 2, fame: 1 } },
      { label: 'Ablehnen', desc: 'Die Gläubigen sind enttäuscht', fx: { sat: -2 } },
    ],
  },
  {
    k: 'zunft',
    i: '🔨',
    to: 1870,
    who: 'Die Meister der Handwerkszünfte',
    ask: 'Fremde Handwerker arbeiten billiger. Die Zünfte wollen sie verbieten lassen.',
    opts: [
      {
        label: 'Die Zünfte schützen',
        desc: 'Die Meister sind zufrieden, der Handel leidet',
        fx: { sat: 2, eco: -1 },
      },
      { label: 'Gewerbefreiheit gewähren', desc: 'Mehr Handel, die Zünfte murren', fx: { eco: 3, sat: -2 } },
    ],
  },
  {
    k: 'veteranen',
    i: '🎖️',
    from: 1600,
    who: 'Alte Soldaten',
    ask: 'Sie haben dem Land gedient und fordern ausstehenden Sold.',
    opts: [
      { label: 'Den Sold zahlen', desc: 'Aus der Staatskasse', state: 0.03, fx: { sat: 2, inf: 1 } },
      {
        label: 'Ihnen Land zum Siedeln geben',
        desc: 'Kostet nichts, bringt neue Höfe',
        fx: { eco: 1, sat: 1 },
      },
      { label: 'Ablehnen', desc: 'Sie ziehen verärgert ab', fx: { sat: -3 } },
    ],
  },
  {
    k: 'wasser',
    i: '🚰',
    who: 'Die Bürger der Hauptstadt',
    ask: (y) =>
      y < 1850
        ? 'Die Brunnen sind verschmutzt. Sie bitten um neue Brunnen.'
        : 'Sie bitten um eine Wasserleitung und Kanalisation.',
    opts: [
      { label: 'Bauen lassen', desc: 'Gesündere Stadt', state: 0.04, fx: { sat: 4 } },
      {
        label: 'Die Bürger sollen selbst zahlen',
        desc: 'Kostet nichts, sie sind unzufrieden',
        fx: { sat: -2 },
      },
    ],
  },
];
const petitionOpen30 = (p, y) => y >= (p.from ?? 0) && y < (p.to ?? 99999);
const txt30 = (v, y) => (typeof v === 'function' ? v(y) : v);

function decIncome30(l) {
  const st = main30(l),
    t = myTerr26(l);
  return st && t ? terrIncomeBase30(st, t, y30(l)) : 0;
}
function petitionEvent30(l, k) {
  const y = y30(l),
    list = PETITIONS30.filter((p) => petitionOpen30(p, y)),
    p = (k && list.find((x) => x.k === k)) || pick(list),
    inc = decIncome30(l);
  return {
    kind: 'dec30',
    k: 'aud',
    p: p.k,
    icon: p.i,
    title: 'Audienz: ' + txt30(p.who, y),
    text: txt30(p.who, y) + ' bittet um Gehör. ' + txt30(p.ask, y),
    opts: p.opts.map((o) => ({
      label: o.label,
      desc: o.desc,
      state: o.state ? Math.round(inc * o.state) : undefined,
      gain: o.gain ? Math.round(inc * o.gain) : undefined,
      cost: o.cash ? price(l, o.cash) : undefined,
      fx: o.fx,
    })),
  };
}
function unrestEvent30(l) {
  const y = y30(l),
    st = main30(l),
    inc = decIncome30(l),
    kind =
      st.sat < 18 ? (y < 1850 ? 'aufstand' : 'streik') : rand(1, 2) === 1 ? 'verweigerung' : 'bittschrift',
    names = {
      aufstand: [
        '🔥',
        'Aufstand der Bauern',
        'Bauern haben sich zusammengerottet und ziehen vor die Amtshäuser. Sie fordern geringere Lasten.',
      ],
      streik: [
        '✊',
        'Streik im ganzen Land',
        'Arbeiter legen Fabriken und Bahnen still. Sie fordern Entlastung.',
      ],
      verweigerung: [
        '🚫',
        'Steuerverweigerung',
        'Mehrere Ämter melden: Die Untertanen zahlen ihre Steuern nicht mehr.',
      ],
      bittschrift: [
        '📜',
        'Bittschrift des Landes',
        'Hunderte haben eine Bittschrift unterschrieben. Sie klagen über Not und Lasten.',
      ],
    }[kind];
  const ms = l.hist26.min30?.marschall;
  return {
    kind: 'dec30',
    k: 'unrest',
    u: kind,
    icon: names[0],
    title: names[1],
    text: names[2] + ' Die Zufriedenheit liegt bei ' + st.sat + ' %. Was tust du?',
    opts: [
      { label: 'Zugeständnisse machen', desc: 'Alle Steuern eine Stufe senken', fx: { lower: 1, sat: 12 } },
      {
        label: 'Verhandeln und entschädigen',
        desc: 'Aus der Staatskasse',
        state: Math.round(inc * 0.08),
        fx: { sat: 8 },
      },
      {
        label: 'Mit Strenge durchgreifen',
        desc: ms
          ? 'Dein ' + offName30('marschall', y) + ' ' + ms.n + ' sorgt für Ordnung'
          : 'Ohne Marschall riskant',
        fx: { strict: 1 },
      },
    ],
  };
}
function embezzleEvent30(l, amount) {
  const k = l.hist26.min30.kaemmerer;
  return {
    kind: 'dec30',
    k: 'embezzle',
    icon: '🕵️',
    title: 'Unterschlagung in der Kammer',
    text:
      'In den Büchern fehlt Geld: ' +
      money26(amount) +
      '. Alles deutet auf deinen ' +
      offName30('kaemmerer', y30(l)) +
      ' ' +
      k.n +
      '.',
    amount,
    opts: [
      { label: 'Entlassen', desc: 'Das Amt wird frei', fx: { fire: 1 } },
      { label: 'Verwarnen', desc: 'Er bleibt – seine Treue steigt etwas', fx: { warn: 1 } },
      { label: 'Zurückfordern', desc: 'Vielleicht kommt ein Teil zurück', fx: { reclaim: 1 } },
    ],
  };
}
const decOk30 = (l, o) =>
  (o.state == null || (main30(l)?.tr ?? 0) >= o.state) && (!o.cost || l.cash >= o.cost);

function applyDec30(l, e, o) {
  const st = main30(l),
    t = myTerr26(l),
    f = o.fx || {},
    y = y30(l);
  if (!st || !t) return 'Die Angelegenheit erledigt sich von selbst.';
  if (o.state) st.tr = Math.round(st.tr - o.state);
  if (o.gain) st.tr = Math.round(st.tr + o.gain);
  if (o.cost) spend(l, o.cost, e.title);
  for (const k of ['sat', 'eco', 'inf']) if (f[k]) st[k] = clamp(st[k] + f[k]);
  if (f.fame && l.age >= 18) l.fame = clamp((l.fame || 0) + f.fame);
  let text = '';
  if (f.zoll) {
    const tx = taxes30(st);
    tx.zoll = clamp(tx.zoll + f.zoll, 0, 2);
  }
  if (f.gamble) {
    if (Math.random() < 0.4) {
      st.eco = clamp(st.eco + 5);
      st.inf = clamp(st.inf + 2);
      text = 'Die Förderung zahlt sich aus – die Neuerung bringt dem Land Wohlstand.';
      chron26(l, '💡', 'Eine geförderte Neuerung ' + inTerr26(t.n) + ' bringt dem Land Wohlstand.', true);
    } else text = 'Das Geld ist ausgegeben – ohne Ergebnis.';
  }
  if (f.lower) {
    const tx = taxes30(st);
    for (const k of Object.keys(tx)) tx[k] = Math.max(0, tx[k] - 1);
    text = 'Die Steuern sinken. Die Lage beruhigt sich.';
  }
  if (f.strict) {
    const ms = l.hist26.min30?.marschall,
      chance = 0.35 + (ms ? ms.skill / 200 : 0);
    if (Math.random() < chance) {
      st.inf = clamp(st.inf + 2);
      st.sat = clamp(st.sat - 3);
      text = 'Die Ordnung ist wiederhergestellt – aber die Stimmung bleibt gedrückt.';
    } else {
      st.sat = clamp(st.sat - 8);
      st.ref30 = y;
      text = 'Die Strenge facht den Unmut weiter an. In diesem Jahr fehlen Steuern.';
    }
  }
  if (e.k === 'embezzle') {
    const m = l.hist26.min30;
    if (f.fire) {
      text = m.kaemmerer.n + ' wird entlassen.';
      delete m.kaemmerer;
    } else if (f.warn) {
      m.kaemmerer.loy = clamp(m.kaemmerer.loy + 15);
      text = m.kaemmerer.n + ' gelobt Besserung.';
    } else if (f.reclaim) {
      const back = Math.random() < 0.5 ? Math.round(e.amount * 0.6) : 0;
      st.tr += back;
      m.kaemmerer.loy = clamp(m.kaemmerer.loy - 10);
      text = back
        ? 'Ein Teil des Geldes kommt zurück: ' + money26(back) + '.'
        : 'Das Geld bleibt verschwunden.';
    }
  }
  if (e.k === 'unrest') {
    st.un30 = 0;
    st.calm30 = y;
    chron26(l, e.icon, e.title + ' ' + inTerr26(t.n) + ': ' + o.label + '.', true);
  } else if (e.k === 'aud') {
    l.hist26.aud30 = y;
    // Für Beinamen (Etappe 2): Audienzen, Spenden an die Kirche, gerechte Urteile
    l.hist26.audn30 = (l.hist26.audn30 || 0) + 1;
    if (e.p === 'kirche' && (o.state || o.cost)) l.hist26.pious30 = (l.hist26.pious30 || 0) + 1;
    if (e.p === 'streit' && f.sat > 0) l.hist26.just30 = (l.hist26.just30 || 0) + 1;
    addLog(l, e.icon + ' ' + e.title + ': ' + o.label + '.', 'Herrschaft');
  } else chron26(l, e.icon, e.title + ': ' + o.label + '.', true);
  return text || o.label + ': entschieden.';
}
function queueDec30(l, e) {
  if (!l.event) l.event = e;
  else (l.eventQueue ||= []).push(e);
}

const applyEventDec30 = applyEvent;
applyEvent = function (l, i) {
  const e = l?.event;
  if (e?.kind !== 'dec30') return applyEventDec30(l, i);
  const o = e.opts?.[i];
  if (!o || !decOk30(l, o)) return;
  e.result30 = applyDec30(l, e, o);
  l.event = l.eventQueue?.shift() || null;
};
const resolveEventDec30 = resolveEvent;
resolveEvent = function (i) {
  const e = s?.event;
  if (e?.kind !== 'dec30') return resolveEventDec30(i);
  const o = e.opts?.[i];
  if (!o || !decOk30(s, o))
    return toast(o?.state != null ? 'Die Staatskasse reicht nicht.' : 'Dafür fehlt dir das Geld.');
  applyEvent(s, i);
  forceClose();
  finish(e.result30 || 'Deine Entscheidung wurde festgehalten.');
};
const eventModalDec30 = eventModal;
eventModal = function () {
  const e = s?.event;
  if (e?.kind !== 'dec30') return eventModalDec30();
  modal(
    e.icon + ' ' + e.title,
    '<div class="event-kicker"><span class="pill">' +
      (e.k === 'aud' ? 'Audienz' : e.k === 'unrest' ? 'Unruhe' : 'Hof') +
      ' · ' +
      y30(s) +
      '</span><span class="small">' +
      (s.eventQueue?.length ? s.eventQueue.length + ' weitere' : '') +
      '</span></div><p class="event-story">' +
      esc(e.text) +
      '</p><div class="event-choices">' +
      e.opts
        .map((o, i) => {
          const ok = decOk30(s, o),
            c =
              o.state != null
                ? money26(o.state) + ' aus der Staatskasse · '
                : o.gain
                  ? '+' + money26(o.gain) + ' für die Staatskasse · '
                  : o.cost
                    ? fmt(o.cost) + ' privat · '
                    : '';
          return (
            '<button class="option adv28-opt" onclick="resolveEvent(' +
            i +
            ')"' +
            disabled(!ok) +
            '><b>' +
            esc(o.label) +
            '</b><small>' +
            esc(c) +
            esc(ok ? o.desc : o.state != null ? 'Die Staatskasse reicht nicht' : 'Nicht genug Geld') +
            '</small></button>'
          );
        })
        .join('') +
      '</div>',
    { locked: true },
  );
};

// ---------- Jahreswechsel ----------
function budgetRecord30(l, st, t) {
  const h = l.hist26,
    y = y30(l),
    list = (h.bud30 ||= []);
  if (list.length && list.at(-1).y === y) list.pop();
  const inc = terrIncome26(st, t, y),
    exp =
      adminCost30(st, t, y) + Math.round((st.debt || 0) * 0.06) + Math.round(inc * 0.04) + extraCosts30(l);
  list.push({ y, inc, exp, tr: Math.round(st.tr) });
  if (list.length > 12) list.splice(0, list.length - 12);
}
function extraCosts30(l) {
  const m = l.hist26.min30 || {};
  let sum = 0;
  for (const k of Object.keys(m)) sum += minSalary30(l, m[k]);
  for (const tid of myLands26(l)) {
    const st = l.hist26.w.t[tid];
    for (const p of PROJ30) if (st?.pj30?.[p.k]) sum += Math.round(projCost30(l, tid, p) * 0.01);
  }
  return sum;
}
function reignYear30(l) {
  const h = l.hist26,
    st = main30(l),
    t = myTerr26(l),
    y = y30(l);
  if (!st || !t || h.role !== 'ruler') return;
  // Gehälter und Unterhalt
  st.tr = Math.round(st.tr - extraCosts30(l));
  // Mehrertrag aus Steuern, Projekten und Kämmerer: die Weltrechnung hat davon 95 % als Ausgaben abgezogen
  for (const tid of myLands26(l)) {
    const ls = h.w.t[tid],
      lt = terrAt26(tid, histYear26(l));
    if (!ls || !lt) continue;
    const gain = extraGain30(ls, lt, y);
    if (gain) ls.tr = Math.round(ls.tr + gain * (ls.cost ?? 0.95));
  }
  // Bauprojekte
  for (const b of [...(h.bq30 || [])]) {
    if (y < b.until) continue;
    const ls = h.w.t[b.tid],
      lt = terrAt26(b.tid, histYear26(l)),
      p = PROJ30.find((x) => x.k === b.k);
    h.bq30 = h.bq30.filter((x) => x !== b);
    if (!ls || !lt || !p || !myLands26(l).includes(b.tid)) continue;
    (ls.pj30 ||= {})[p.k] = y;
    for (const k of ['eco', 'sat', 'inf']) if (p[k]) ls[k] = clamp(ls[k] + p[k]);
    chron26(l, p.i, p.n(y) + ' ' + inTerr26(lt.n) + ' ist fertig.', true);
  }
  // Steuern einzeln
  if (st.tx30)
    for (const tx of TAXES30) {
      const v = st.tx30[tx.k] ?? 1;
      st.sat = clamp(st.sat + tx.sat[v]);
      st.eco = clamp(st.eco + tx.eco[v]);
    }
  // Minister
  const m = (h.min30 ||= {});
  for (const k of Object.keys(m)) {
    const p = m[k];
    if (minAge30(l, p) >= 72 && Math.random() < 0.25) {
      addLog(l, '🧓 ' + offName30(k, y) + ' ' + p.n + ' tritt aus Altersgründen zurück.', 'Herrschaft');
      delete m[k];
      continue;
    }
    p.loy = clamp(p.loy + rand(-3, 3) + (st.sat > 60 ? 1 : 0));
  }
  if (m.kanzler) {
    if (m.kanzler.skill >= 60 && st.inf < 90) st.inf = clamp(st.inf + 1);
    if (m.kanzler.skill >= 75 && st.sat < 70) st.sat = clamp(st.sat + 1);
  }
  if (m.marschall && m.marschall.skill >= 70 && st.sat < 35) st.sat = clamp(st.sat + 1);
  // Unruhen
  const limit = m.kanzler ? 25 : 30;
  st.un30 = st.sat < limit ? (st.un30 || 0) + 1 : 0;
  if (!gov30(l) || l.age < 16) return budgetRecord30(l, st, t);
  if (st.un30 >= 2 && y - (st.calm30 ?? -99) >= 3) queueDec30(l, unrestEvent30(l));
  // Unterschlagung
  if (m.kaemmerer && m.kaemmerer.loy < 35 && Math.random() < 0.3) {
    const amount = Math.min(Math.max(0, st.tr), Math.round(decIncome30(l) * 0.06));
    if (amount > 0) {
      st.tr -= amount;
      queueDec30(l, embezzleEvent30(l, amount));
    }
  }
  // Audienz
  if (h.aud30 !== y && Math.random() < 0.55) queueDec30(l, petitionEvent30(l));
  budgetRecord30(l, st, t);
}
const yearAdvanceReign30 = yearAdvance;
yearAdvance = function (l, ...args) {
  const r = yearAdvanceReign30(l, ...args);
  try {
    if (l?.alive && isHist26(l) && args[0]?.events !== false) reignYear30(l);
  } catch (e) {
    console.error(e);
  }
  return r;
};

// ---------- Oberfläche ----------
function bar30(v, max, cls) {
  const w = max > 0 ? Math.max(2, Math.round((Math.abs(v) / max) * 100)) : 0;
  return '<span class="bar30 ' + cls + '" style="width:' + w + '%"></span>';
}
function budgetModal30() {
  const l = s,
    st = main30(l),
    t = myTerr26(l);
  if (!st || !t) return toast('Du regierst derzeit keine Herrschaft.');
  const y = y30(l),
    inc = terrIncome26(st, t, y),
    tx = st.tx30 || { grund: st.tax ?? 1, zoll: st.tax ?? 1, zehnt: st.tax ?? 1 },
    taxPart = TAXES30.map((x) => [x, x.w * TAXF30[tx[x.k] ?? 1]]),
    taxSum = taxPart.reduce((a, b) => a + b[1], 0),
    proj = projBonus30(st),
    taxInc = Math.round(inc / (1 + proj)),
    m = l.hist26.min30 || {},
    sal = Object.keys(m).reduce((sum, k) => sum + minSalary30(l, m[k]), 0),
    maint = extraCosts30(l) - sal,
    interest = Math.round((st.debt || 0) * 0.06),
    exp = adminCost30(st, t, y) + interest,
    civil = Math.round(inc * 0.04),
    rows = [
      ...taxPart.map(([x, v]) => [
        '+',
        x.i + ' ' + x.n(y) + ' (' + LEVELS30[tx[x.k] ?? 1].toLowerCase() + ')',
        Math.round((taxInc * v) / taxSum),
      ]),
      ...(proj ? [['+', '🏗️ Ertrag der Bauprojekte', inc - taxInc]] : []),
      ['-', '🏛️ Verwaltung, Gerichte, Ämter', exp - interest],
      ...(interest ? [['-', '🏦 Zinsen (6 % auf ' + money26(st.debt) + ')', interest]] : []),
      ['-', '👑 Zivilliste für den Hof', civil],
      ...(sal ? [['-', '🎩 Gehälter der Minister', sal]] : []),
      ...(maint ? [['-', '🔧 Unterhalt der Bauprojekte', maint]] : []),
    ],
    out = exp + civil + sal + maint,
    hist = l.hist26.bud30 || [],
    maxBal = Math.max(1, ...hist.map((b) => Math.abs(b.inc - b.exp)));
  modal(
    '📊 Haushalt ' + esc(shortName26(t.n)),
    '<p class="small">Einnahmen und Ausgaben der Staatskasse im Jahr ' +
      y +
      ' (Spielwerte). Das Privatvermögen ist getrennt.</p>' +
      '<div class="budget30">' +
      rows
        .map(
          ([sign, n, v]) =>
            '<div class="budget30-row ' +
            (sign === '+' ? 'in' : 'out') +
            '"><span>' +
            esc(n) +
            '</span><b>' +
            sign +
            ' ' +
            money26(v) +
            '</b></div>',
        )
        .join('') +
      '<div class="budget30-row sum"><span>Überschuss im Jahr</span><b>' +
      (inc - out >= 0 ? '+ ' : '− ') +
      money26(Math.abs(inc - out)) +
      '</b></div></div>' +
      simpleMetrics([
        ['Staatskasse', money26(st.tr)],
        ['Schulden', money26(st.debt || 0)],
        ['Zufriedenheit', st.sat + ' %'],
        ['Wirtschaftskraft', st.eco + ' %'],
      ]) +
      (hist.length > 1
        ? '<h3>Verlauf</h3><div class="budget30-hist">' +
          hist
            .map(
              (b) =>
                '<div class="budget30-y"><span>' +
                b.y +
                '</span>' +
                bar30(b.inc - b.exp, maxBal, b.inc >= b.exp ? 'pos' : 'neg') +
                '<small>' +
                (b.inc >= b.exp ? '+' : '−') +
                money26(Math.abs(b.inc - b.exp)) +
                '</small></div>',
            )
            .join('') +
          '</div>'
        : '<p class="small">Der Verlauf füllt sich mit jedem Jahr.</p>') +
      '<div class="button-row">' +
      btn('Steuern und Zölle', 'taxModal30()', 'secondary') +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function taxModal30() {
  const l = s,
    st = main30(l),
    t = myTerr26(l);
  if (!st || !t) return toast('Du regierst derzeit keine Herrschaft.');
  const y = y30(l),
    gov = gov30(l),
    tx = st.tx30 || { grund: st.tax ?? 1, zoll: st.tax ?? 1, zehnt: st.tax ?? 1 };
  modal(
    '💰 Steuern und Zölle',
    '<p class="small">Jede Abgabe einzeln festlegen. Hohe Steuern füllen die Kasse, kosten aber Zufriedenheit oder Handel.' +
      (gov ? '' : ' Ändern kannst du sie erst, wenn du selbst regierst.') +
      '</p>' +
      TAXES30.map(
        (x) =>
          '<div class="tax30"><b>' +
          x.i +
          ' ' +
          esc(x.n(y)) +
          '</b><span class="small">' +
          esc(x.d) +
          '</span><div class="button-row">' +
          LEVELS30.map((n, i) =>
            btn(
              n + ((tx[x.k] ?? 1) === i ? ' ✓' : ''),
              "setTax30('" + x.k + "'," + i + ')',
              (tx[x.k] ?? 1) === i ? 'primary' : 'secondary',
              !gov,
            ),
          ).join('') +
          '</div></div>',
      ).join('') +
      simpleMetrics([
        ['Einnahmen/Jahr', money26(terrIncome26(st, t, y))],
        ['Zufriedenheit', st.sat + ' %'],
        ['Wirtschaftskraft', st.eco + ' %'],
      ]) +
      '<div class="button-row">' +
      btn('Haushalt', 'budgetModal30()', 'secondary') +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function setTax30(k, v) {
  const st = main30(s);
  if (!st || !gov30(s) || !TAXES30.some((x) => x.k === k)) return;
  taxes30(st)[k] = clamp(Number(v) || 0, 0, 2);
  taxModal30();
  finish(TAXES30.find((x) => x.k === k).n(y30(s)) + ': ' + LEVELS30[st.tx30[k]].toLowerCase() + '.');
}
// Der alte Steuer-Knopf stellt alle drei Abgaben gleich
const histTaxBase30 = histTax26;
histTax26 = function (i) {
  const st = main30(s);
  if (st?.tx30 && gov30(s)) {
    const v = clamp(i, 0, 2);
    st.tx30 = { grund: v, zoll: v, zehnt: v };
    st.tax = 1;
    myRealmModal26();
    return finish('Alle Steuern: ' + LEVELS30[v].toLowerCase() + '.');
  }
  return histTaxBase30(i);
};

function projModal30(tid) {
  const l = s,
    lands = typeof myLands26 === 'function' ? myLands26(l) : [];
  if (!main30(l) || !lands.length) return toast('Du regierst derzeit keine Herrschaft.');
  tid = lands.includes(tid) ? tid : lands[0];
  const y = y30(l),
    hy = histYear26(l),
    st = l.hist26.w.t[tid],
    t = terrAt26(tid, hy),
    main = main30(l),
    gov = gov30(l),
    queue = l.hist26.bq30 || [],
    full = queue.length >= MAX_BUILDS30;
  modal(
    '🏗️ Bauprojekte im Land',
    '<p class="small">Große Vorhaben dauern mehrere Jahre und werden aus der Staatskasse bezahlt. Fertig bringen sie jedes Jahr mehr Einnahmen, Handel oder Zufriedenheit. Höchstens ' +
      MAX_BUILDS30 +
      ' Baustellen gleichzeitig.' +
      (gov ? '' : ' Bauen kannst du erst, wenn du selbst regierst.') +
      '</p>' +
      (lands.length > 1
        ? '<div class="button-row">' +
          lands
            .map((id) =>
              btn(
                shortName26(terrAt26(id, hy).n),
                "projModal30('" + id + "')",
                id === tid ? 'primary' : 'secondary',
              ),
            )
            .join('') +
          '</div>'
        : '') +
      simpleMetrics([
        ['Staatskasse', money26(main.tr)],
        ['Einnahmen ' + shortName26(t.n), money26(terrIncome26(st, t, y))],
        ['Bonus durch Projekte', '+' + Math.round(projBonus30(st) * 100) + ' %'],
        ['Baustellen', queue.length + ' / ' + MAX_BUILDS30],
      ]) +
      PROJ30.filter((p) => projOpen30(p, y) || st.pj30?.[p.k])
        .map((p) => {
          const done = st.pj30?.[p.k],
            q = queue.find((b) => b.tid === tid && b.k === p.k),
            cost = projCost30(l, tid, p),
            eff = [
              p.inc ? '+' + Math.round(p.inc * 100) + ' % Einnahmen' : '',
              p.eco ? '+' + p.eco + ' Wirtschaft' : '',
              p.sat ? '+' + p.sat + ' Zufriedenheit' : '',
              p.inf ? '+' + p.inf + ' Einfluss' : '',
            ]
              .filter(Boolean)
              .join(', ');
          return (
            '<div class="adv27-venture"><b>' +
            p.i +
            ' ' +
            esc(p.n(y)) +
            '</b><span class="small">' +
            (done
              ? '✅ Fertig ' + done + ' · ' + eff
              : q
                ? '🚧 Im Bau, fertig ' + q.until
                : money26(cost) + ' · ' + p.yrs + (p.yrs > 1 ? ' Jahre' : ' Jahr') + ' · ' + eff) +
            '</span>' +
            (done || q
              ? ''
              : btn(
                  'Bauen',
                  "buildProj30('" + tid + "','" + p.k + "')",
                  'secondary',
                  !gov || full || main.tr < cost,
                )) +
            '</div>'
          );
        })
        .join('') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function buildProj30(tid, k) {
  const l = s,
    p = PROJ30.find((x) => x.k === k),
    main = main30(l),
    y = y30(l);
  if (!p || !main || !gov30(l) || !myLands26(l).includes(tid) || !projOpen30(p, y)) return;
  const st = l.hist26.w.t[tid],
    q = (l.hist26.bq30 ||= []);
  if (st.pj30?.[k] || q.some((b) => b.tid === tid && b.k === k)) return;
  if (q.length >= MAX_BUILDS30) return toast('Es laufen schon ' + MAX_BUILDS30 + ' Baustellen.');
  const cost = projCost30(l, tid, p);
  if (main.tr < cost) return toast('Die Staatskasse reicht nicht.');
  main.tr = Math.round(main.tr - cost);
  q.push({ tid, k, until: y + p.yrs });
  const t = terrAt26(tid, histYear26(l));
  chron26(l, '🏗️', 'Baubeginn ' + inTerr26(t.n) + ': ' + p.n(y) + ' (fertig ' + (y + p.yrs) + ').', true);
  projModal30(tid);
  finish(p.n(y) + ': Der Bau beginnt.');
}

function ministersModal30() {
  const l = s,
    st = main30(l);
  if (!st) return toast('Du regierst derzeit keine Herrschaft.');
  const y = y30(l),
    gov = gov30(l),
    m = (l.hist26.min30 ||= {});
  modal(
    '🎩 Minister und Räte',
    '<p class="small">Gute Räte machen das Regieren leichter. Fähigkeit bestimmt die Wirkung, Treue, ob sie dir ehrlich dienen. Das Gehalt zahlt die Staatskasse.' +
      (gov ? '' : ' Ernennen kannst du erst, wenn du selbst regierst.') +
      '</p>' +
      OFFICES30.map((o) => {
        const p = m[o.k];
        return (
          '<div class="min30"><b>' +
          o.i +
          ' ' +
          esc(o.n(y)) +
          '</b><span class="small">' +
          esc(o.d) +
          '</span>' +
          (p
            ? '<p>' +
              esc(p.n) +
              ', ' +
              minAge30(l, p) +
              ' Jahre<br><small>Fähigkeit ' +
              stars30(p.skill) +
              ' · Treue ' +
              stars30(p.loy) +
              ' · Gehalt ' +
              money26(minSalary30(l, p)) +
              '/Jahr</small></p><div class="button-row">' +
              btn('Entlassen', "fireMin30('" + o.k + "')", 'secondary', !gov) +
              btn('Andere Kandidaten', "candModal30('" + o.k + "')", 'secondary', !gov) +
              '</div>'
            : '<p class="small">Unbesetzt.</p><div class="button-row">' +
              btn('Jemanden ernennen', "candModal30('" + o.k + "')", 'secondary', !gov) +
              '</div>') +
          '</div>'
        );
      }).join('') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function candModal30(k) {
  const l = s,
    o = OFFICES30.find((x) => x.k === k);
  if (!o || !main30(l)) return;
  const y = y30(l),
    list = minCands30(l, k);
  modal(
    esc(o.i + ' ' + o.n(y)) + ': Kandidaten',
    '<p class="small">Drei Bewerber stehen bereit (jedes Jahr neue).</p>' +
      list
        .map(
          (p, i) =>
            '<div class="adv27-venture"><b>' +
            esc(p.n) +
            ', ' +
            minAge30(l, p) +
            '</b><span class="small">Fähigkeit ' +
            stars30(p.skill) +
            ' · Treue ' +
            stars30(p.loy) +
            ' · ' +
            money26(minSalary30(l, p)) +
            '/Jahr</span>' +
            btn('Ernennen', "hireMin30('" + k + "'," + i + ')', 'secondary', !gov30(l)) +
            '</div>',
        )
        .join('') +
      '<div class="button-row">' +
      btn('Zurück', 'ministersModal30()', 'secondary') +
      '</div>',
  );
}
function hireMin30(k, i) {
  const l = s;
  if (!gov30(l) || !OFFICES30.some((x) => x.k === k)) return;
  const list = minCands30(l, k),
    p = list[i];
  if (!p) return;
  const m = (l.hist26.min30 ||= {});
  m[k] = { n: p.n, g: p.g, b: p.b, skill: p.skill, loy: p.loy, since: y30(l) };
  list.splice(i, 1);
  addLog(l, '🎩 ' + p.n + ' wird ' + offName30(k, y30(l)) + '.', 'Herrschaft', 'good');
  ministersModal30();
  finish(p.n + ' ist jetzt ' + offName30(k, y30(l)) + '.');
}
function fireMin30(k) {
  const l = s,
    m = l.hist26.min30 || {};
  if (!gov30(l) || !m[k]) return;
  const n = m[k].n;
  delete m[k];
  addLog(l, '🎩 ' + n + ' wird als ' + offName30(k, y30(l)) + ' entlassen.', 'Herrschaft');
  ministersModal30();
  finish(n + ' ist entlassen.');
}
function holdAudience30() {
  const l = s;
  if (!gov30(l)) return toast('Audienzen hältst du, sobald du selbst regierst.');
  if (l.hist26.aud30 === y30(l)) return toast('In diesem Jahr hast du schon Audienz gehalten.');
  queueDec30(l, petitionEvent30(l));
  forceClose();
  if (l.event) eventModal();
}

// Reich → neue Gruppe „Regierung“
const realmViewReign30 = realmView26;
realmView26 = function () {
  const html = realmViewReign30();
  const l = s,
    st = main30(l),
    t = myTerr26(l);
  if (!st || !t) return html;
  const y = y30(l),
    q = l.hist26.bq30 || [],
    m = l.hist26.min30 || {},
    inc = terrIncome26(st, t, y),
    items = [
      simpleItem(
        '📊',
        'Haushalt',
        'Einnahmen ' + money26(inc) + ' · Kasse ' + money26(st.tr),
        'budgetModal30()',
      ),
      simpleItem(
        '💰',
        'Steuern und Zölle',
        st.tx30
          ? TAXES30.map((x) => x.n(y) + ' ' + LEVELS30[st.tx30[x.k] ?? 1].toLowerCase()).join(' · ')
          : 'Grundsteuer, Zölle und ' + TAXES30[2].n(y) + ' einzeln festlegen',
        'taxModal30()',
      ),
      simpleItem(
        '🏗️',
        'Bauprojekte im Land',
        q.length
          ? q.length +
              ' Baustelle' +
              (q.length > 1 ? 'n' : '') +
              ' · fertig ' +
              Math.min(...q.map((b) => b.until))
          : 'Straßen, Märkte, Universität und mehr',
        'projModal30()',
      ),
      simpleItem(
        '🎩',
        'Minister und Räte',
        OFFICES30.filter((o) => m[o.k]).length + ' von ' + OFFICES30.length + ' Ämtern besetzt',
        'ministersModal30()',
      ),
      simpleItem(
        '🙇',
        'Audienz halten',
        l.hist26.aud30 === y ? 'In diesem Jahr schon gehalten' : 'Bittsteller anhören',
        'holdAudience30()',
        l.hist26.aud30 === y || !gov30(l),
      ),
    ];
  if ((st.un30 || 0) >= 1)
    items.unshift(
      '<p class="era-note">⚠️ Das Volk ist unzufrieden (' + st.sat + ' %). Hält das an, drohen Unruhen.</p>',
    );
  const group = simpleGroup('Regierung', items.join('')),
    at = html.indexOf('<section class="simple-group"><h2>Staatenwelt');
  return at > 0 ? html.slice(0, at) + group + html.slice(at) : html + group;
};
