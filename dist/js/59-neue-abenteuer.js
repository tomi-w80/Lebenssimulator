/* Version 28, Etappe 4 – drei neue Abenteuer.
 *
 *  - „Vom Knappen zum Ritter“ (1480, Grafschaft Württemberg): Page → Knappe → Ritterschlag → eigenes Lehen.
 *    Übungen (Reiten, Waffen, Hof), Turniere (Spielmoment aus 49) und Kriegszüge im Dienst des Grafen.
 *  - „Der Erfinder“ (1790, Chemnitz im Kurfürstentum Sachsen): Tüfteln bis zur Erfindung, Privileg bzw. Patent,
 *    Werkstatt → Manufaktur → Fabrik, Leipziger Messe. Nachahmer kopieren ungeschützte Erfindungen.
 *  - „Auswanderung nach Amerika“ (1848, ein normales Leben in der Epoche): Überfahrt, Englisch, Farm oder Laden,
 *    Familie nachholen, Einbürgerung (über die Staatsbürgerschaft aus 40).
 *
 * Die Szenarien hängen sich in ADV27 (46-abenteuer.js) ein und nutzen dessen Ziele, Sterne, Ansehen und Karte.
 * Zustand: l.adv27.st (szenarioeigene Werte). Beträge im Code sind Spielwerte in heutigen Euro. */

const ADV_NEW28 = ['knappe', 'erfinder', 'amerika'];
const advSt28 = (l) => l?.adv27?.st || {};
const advLive59 = (l, id) => l?.adv27?.id === id && !l.adv27.end && l.alive;
// Eintrag in die Familienchronik ohne zweiten Eintrag im Lebenslauf (den schreibt die Aktion selbst)
function chronOwn28(l, icon, text) {
  if (typeof chron26 !== 'function' || !l?.hist26) return;
  chron26(l, icon, text, false);
  if (l.hist26.chron?.[0]) l.hist26.chron[0].own = true;
}

// --- Szenario: Vom Knappen zum Ritter ---
const KNIGHT_STAGES59 = [
  { k: 'page', m: 'Page', w: 'Edelfräulein' },
  { k: 'knappe', m: 'Knappe', w: 'Knappin' },
  { k: 'ritter', m: 'Ritter', w: 'Ritterin' },
];
const KNIGHT_DRILL59 = [
  { k: 'reiten', i: '🐎', n: 'Reiten und Pferdepflege', text: 'Sicher im Sattel – Grundlage jedes Ritters.' },
  {
    k: 'waffen',
    i: '🗡️',
    n: 'Waffenübung',
    text: 'Schwert, Lanze und Schild. Bringt viel, kann aber verletzen.',
  },
  { k: 'hof', i: '📜', n: 'Höfische Bildung', text: 'Lesen, Tanz und Etikette – bringt Ansehen bei Hof.' },
];
const KNIGHT_FIEFS59 = [
  'Gut Lindenhof',
  'Burg Falkeneck',
  'Gut Erlenbach',
  'Burg Rabenstein am Bach',
  'Gut Weidenau',
];
const knightStage59 = (l) => (l.adv27.st.ritter ? 2 : l.age >= 14 ? 1 : 0);
const knightTitle59 = (l) => {
  const st = KNIGHT_STAGES59[knightStage59(l)][l.gender === 'w' ? 'w' : 'm'];
  return l.adv27.st.lehen ? st + ' auf ' + l.adv27.st.lehen.n : st;
};
const KNIGHT_COST59 = 12000; // Rüstung, Schlachtross und Fest zum Ritterschlag
const KNIGHT_FIEF_INCOME59 = 120000;
function knightLock59(l) {
  const st = advSt28(l);
  if (st.ritter) return 'Schon zum Ritter geschlagen';
  if (l.age < 18) return 'Ab 18 Jahren';
  if ((st.skill || 0) < 60) return 'Ausbildung mindestens 60';
  if ((l.adv27.rep || 0) < 30) return 'Ansehen mindestens 30';
  if (l.cash < advMoney27(l, KNIGHT_COST59)) return 'Rüstung und Pferd kosten ' + advFmt27(l, KNIGHT_COST59);
  return '';
}
function knightDrill59(k) {
  const l = s,
    d = KNIGHT_DRILL59.find((x) => x.k === k);
  if (!d || !advLive59(l, 'knappe') || advUsed27('k_' + k)) return;
  advUse27('k_' + k);
  const st = advSt28(l);
  let msg;
  if (k === 'reiten') {
    const g = rand(4, 7);
    st.skill = clamp((st.skill || 0) + g);
    msg = 'Reitstunden: Ausbildung +' + g + '.';
  } else if (k === 'waffen') {
    const g = rand(5, 9);
    st.skill = clamp((st.skill || 0) + g);
    msg = 'Waffenübung: Ausbildung +' + g + '.';
    if (Math.random() < 0.2) {
      const hurt = rand(3, 8);
      l.health = clamp(l.health - hurt);
      msg += ' Du hast dich verletzt (−' + hurt + ' Gesundheit).';
    }
  } else {
    st.skill = clamp((st.skill || 0) + 2);
    l.edu = clamp((l.edu ?? 50) + 3);
    advRep27(l, 2, 'Höfisches Auftreten');
    msg = 'Höfische Bildung: Ausbildung +2, Bildung +3.';
  }
  if (l.skills) l.skills.sport = clamp((l.skills.sport || 0) + (k === 'hof' ? 0 : 1));
  addLog(l, d.i + ' ' + msg, 'Abenteuer');
  advCheck27(l);
  advModal27();
  finish(msg);
}
function knightDub59() {
  const l = s;
  if (!advLive59(l, 'knappe') || knightLock59(l)) return;
  const st = advSt28(l);
  advPay28(l, advMoney27(l, KNIGHT_COST59), 'Rüstung und Schlachtross');
  st.ritter = eraYear(l);
  st.ritterAge = l.age;
  advRep27(l, 8, 'Ritterschlag');
  const w = l.gender === 'w';
  addLog(
    l,
    '⚔️ Ritterschlag! Der Graf schlägt dich mit dem Schwert auf die Schulter – du bist jetzt ' +
      (w ? 'Ritterin' : 'Ritter') +
      '.',
    'Abenteuer',
    'good',
  );
  chronOwn28(l, '⚔️', l.name + ' wird zum Ritter geschlagen.');
  advCheck27(l);
  advModal27();
  finish('Du bist jetzt ' + (w ? 'Ritterin' : 'Ritter') + '!');
}
function knightGrant59(l, why) {
  const st = advSt28(l);
  st.lehen = { n: pick(KNIGHT_FIEFS59), y: eraYear(l) };
  advRep27(l, 6, 'Eigenes Lehen');
  addLog(
    l,
    '🏰 ' + why + ' Der Graf belehnt dich mit ' + st.lehen.n + '. Es bringt jedes Jahr feste Einkünfte.',
    'Abenteuer',
    'good',
  );
  chronOwn28(l, '🏰', l.name + ' erhält ' + st.lehen.n + ' als Lehen.');
}
function knightCampaign59() {
  const l = s;
  if (!advLive59(l, 'knappe') || advUsed27('k_zug') || l.age < 16) return;
  advUse27('k_zug');
  const st = advSt28(l),
    p = clamp(0.35 + (st.skill || 0) / 200 + (l.health - 60) / 400, 0.2, 0.9);
  if (Math.random() < 0.03) {
    l.health = clamp(l.health - rand(30, 45));
    addLog(l, '🩸 Auf dem Kriegszug wirst du schwer verwundet.', 'Abenteuer', 'bad');
    advModal27();
    return finish('Schwer verwundet. Du brauchst dringend Ruhe und einen Arzt.');
  }
  if (Math.random() < p) {
    const booty = advMoney27(l, rand(2000, 15000));
    advGet28(l, booty, 'Beute aus dem Kriegszug');
    st.skill = clamp((st.skill || 0) + 5);
    advRep27(l, 4, 'Tapferkeit auf dem Kriegszug');
    let msg = 'Der Kriegszug war erfolgreich: Beute ' + fmt(booty) + ', Ausbildung +5.';
    if (st.ritter && !st.lehen && (l.adv27.rep || 0) >= 45 && Math.random() < 0.35) {
      knightGrant59(l, 'Zum Dank für deine Tapferkeit:');
      msg += ' Zum Dank erhältst du ein Lehen!';
    }
    addLog(l, '⚔️ ' + msg, 'Abenteuer', 'good');
    advCheck27(l);
    advModal27();
    return finish(msg);
  }
  const hurt = rand(5, 15);
  l.health = clamp(l.health - hurt);
  advRep27(l, -2, 'Niederlage auf dem Kriegszug');
  addLog(
    l,
    '🛡️ Der Kriegszug scheitert. Du kehrst verletzt zurück (−' + hurt + ' Gesundheit).',
    'Abenteuer',
    'bad',
  );
  advModal27();
  finish('Der Kriegszug ist gescheitert.');
}
function knightAskFief59() {
  const l = s,
    st = advSt28(l);
  if (!advLive59(l, 'knappe') || advUsed27('k_lehen') || !st.ritter || st.lehen) return;
  advUse27('k_lehen');
  const p = clamp(0.15 + ((l.adv27.rep || 0) - 50) / 60, 0.05, 0.85);
  if (Math.random() < p) {
    knightGrant59(l, 'Deine Bitte wird erhört.');
    advCheck27(l);
    advModal27();
    return finish('Du hast ein eigenes Lehen!');
  }
  advRep27(l, -1);
  addLog(l, '🙇 Der Graf vertröstet dich: Im Moment ist kein Lehen frei.', 'Abenteuer');
  advModal27();
  finish('Noch kein Lehen. Mehr Ansehen erhöht die Aussicht.');
}
// Turniere aus den Spielmomenten zählen im Ritter-Abenteuer
const tourneyAdv59 = tourney29;
tourney29 = function (...args) {
  const r = tourneyAdv59(...args),
    c = MOMENT29.cur;
  if (c?.k === 'turnier' && advLive59(s, 'knappe') && !c.adv59) {
    const book = c.book;
    c.adv59 = true;
    c.book = (x) => {
      book?.(x);
      const st = advSt28(s);
      st.skill = clamp((st.skill || 0) + 3);
      if (x.wins === 3) st.tw = (st.tw || 0) + 1;
      advCheck27(s);
    };
  }
  return r;
};

// --- Szenario: Der Erfinder ---
const INVENT_STAGES59 = [
  { n: 'Werkstatt', i: '🔧', base: 25000 },
  { n: 'Manufaktur', i: '🏭', base: 150000, cost: 300000, need: 1 },
  { n: 'Fabrik mit Dampfmaschine', i: '⚙️', base: 500000, cost: 1500000, need: 2 },
];
const INVENTIONS59 = [
  'eine verbesserte Spinnmaschine',
  'einen schnelleren Webstuhl',
  'eine Strumpfwirkmaschine mit Doppelnadel',
  'eine Pumpe für Bergwerke',
  'eine Drehbank mit Leitspindel',
  'eine Maschine zum Bedrucken von Stoffen',
  'ein neues Färbeverfahren',
  'eine Papiermaschine',
];
const inventProtect59 = (l) => (eraYear(l) >= 1877 ? 'Reichspatent' : 'Privileg');
const inventStage59 = (l) => INVENT_STAGES59[advSt28(l).stage || 0];
function inventTinker59(big) {
  const l = s,
    st = advSt28(l);
  if (!advLive59(l, 'erfinder') || advUsed27('e_tuefteln')) return;
  const cost = advMoney27(l, big ? 12000 : 3000);
  if (l.cash < cost) return toast('Material und Werkzeug kosten ' + fmt(cost) + '.');
  advUse27('e_tuefteln');
  advPay28(l, cost, 'Versuche in der Werkstatt');
  const g = (big ? rand(20, 40) : rand(8, 20)) + Math.round(((l.edu ?? 50) - 50) / 10);
  st.idea = Math.max(0, (st.idea || 0) + g);
  let msg = 'Du tüftelst nächtelang: Fortschritt +' + g + ' (' + Math.min(100, st.idea) + ' von 100).';
  if (st.idea >= 100) {
    st.idea = 0;
    const left = INVENTIONS59.filter((n) => !(st.inv || []).some((x) => x.n === n)),
      n = pick(left.length ? left : INVENTIONS59);
    (st.inv ||= []).push({ n, y: eraYear(l), priv: false });
    advRep27(l, 5, 'Erfindung');
    msg =
      '💡 Durchbruch! Du hast ' +
      n +
      ' erfunden. Schütze sie mit einem ' +
      inventProtect59(l) +
      ', bevor sie jemand nachbaut.';
    addLog(l, msg, 'Abenteuer', 'good');
  } else addLog(l, '🔩 ' + msg, 'Abenteuer');
  advCheck27(l);
  advModal27();
  finish(msg);
}
function inventProtectApply59(i) {
  const l = s,
    st = advSt28(l),
    inv = st.inv?.[i];
  if (!advLive59(l, 'erfinder') || !inv || inv.priv || inv.copied || advUsed27('e_priv')) return;
  const cost = advMoney27(l, 8000);
  if (l.cash < cost) return toast('Der Antrag kostet ' + fmt(cost) + '.');
  advUse27('e_priv');
  advPay28(l, cost, 'Antrag auf ' + inventProtect59(l));
  const kind = inventProtect59(l),
    p = clamp(0.55 + (l.adv27.rep || 0) / 200, 0.4, 0.95);
  if (Math.random() < p) {
    inv.priv = eraYear(l);
    advRep27(l, 3, kind + ' erteilt');
    const msg =
      (kind === 'Privileg'
        ? 'Der Kurfürst erteilt dir ein Privileg'
        : 'Das Patentamt erteilt dir ein Patent') +
      ' für ' +
      inv.n +
      '. Niemand darf sie nun nachbauen.';
    addLog(l, '📜 ' + msg, 'Abenteuer', 'good');
    advCheck27(l);
    advModal27();
    return finish(msg);
  }
  addLog(
    l,
    '📜 Dein Antrag wird abgelehnt. Du kannst es im nächsten Jahr erneut versuchen.',
    'Abenteuer',
    'bad',
  );
  advModal27();
  finish('Antrag abgelehnt.');
}
function inventExpand59() {
  const l = s,
    st = advSt28(l),
    next = INVENT_STAGES59[(st.stage || 0) + 1];
  if (!advLive59(l, 'erfinder') || !next) return;
  const own = (st.inv || []).filter((x) => !x.copied).length;
  if (own < next.need) return toast('Dafür brauchst du ' + next.need + ' eigene Erfindung(en).');
  const cost = advMoney27(l, next.cost);
  if (l.cash < cost) return toast('Der Ausbau kostet ' + fmt(cost) + '.');
  advPay28(l, cost, 'Ausbau zur ' + next.n);
  st.stage = (st.stage || 0) + 1;
  advRep27(l, 5, 'Ausbau zur ' + next.n);
  const msg = next.i + ' Deine Werkstatt ist jetzt eine ' + next.n + '.';
  addLog(l, msg, 'Abenteuer', 'good');
  chronOwn28(l, next.i, l.name + ' gründet eine ' + next.n + '.');
  advCheck27(l);
  advModal27();
  finish(msg);
}
function inventFair59() {
  const l = s,
    st = advSt28(l);
  if (!advLive59(l, 'erfinder') || advUsed27('e_messe')) return;
  const cost = advMoney27(l, 2000);
  if (l.cash < cost) return toast('Der Stand kostet ' + fmt(cost) + '.');
  advUse27('e_messe');
  advPay28(l, cost, 'Stand auf der Leipziger Messe');
  const good = Math.random() < 0.6 + (st.inv || []).length * 0.05,
    gain = good ? advMoney27(l, inventStage59(l).base * (0.3 + Math.random() * 0.5)) : 0;
  if (good) {
    advGet28(l, gain, 'Aufträge von der Leipziger Messe');
    advRep27(l, 2, 'Erfolg auf der Leipziger Messe');
  }
  const msg = good
    ? 'Auf der Leipziger Messe kommen gute Aufträge herein: ' + fmt(gain) + '.'
    : 'Die Messe bringt diesmal kaum Kundschaft.';
  addLog(l, '🎪 ' + msg, 'Abenteuer', good ? 'good' : null);
  advModal27();
  finish(msg);
}
function inventYear59(l) {
  const st = advSt28(l),
    stage = inventStage59(l);
  // Nachahmer kopieren ungeschützte Erfindungen
  for (const x of st.inv || [])
    if (!x.priv && !x.copied && Math.random() < 0.15) {
      x.copied = eraYear(l);
      addLog(
        l,
        '🕵️ Ein Konkurrent baut ' + x.n + ' nach – ohne Schutz kannst du nichts dagegen tun.',
        'Abenteuer',
        'bad',
      );
    }
  if (Math.random() < 0.1) {
    addLog(l, '📉 Ein schlechtes Jahr für deine ' + stage.n + ': kaum Aufträge.', 'Abenteuer', 'bad');
    return;
  }
  const inv = st.inv || [],
    bonus = inv.filter((x) => x.priv).length * 0.25 + inv.filter((x) => !x.priv && !x.copied).length * 0.1,
    gain = advMoney27(l, stage.base * (1 + bonus) * (0.6 + Math.random() * 0.8));
  advGet28(l, gain, 'Gewinn ' + stage.n);
  addLog(l, stage.i + ' Deine ' + stage.n + ' bringt ' + fmt(gain) + ' Gewinn.', 'Abenteuer', 'good');
}

// --- Szenario: Auswanderung nach Amerika ---
const ADV_US_CITIES59 = ['New York', 'Chicago', 'Boston'];
const usArrived59 = (l) => l.country === 'US';
const usWealth59 = (l) => l.cash + (advSt28(l).shop || 0) + (advSt28(l).farm ? advMoney27(l, 60000) : 0);
function usCrossing59(city, cabin) {
  const l = s,
    st = advSt28(l);
  if (!advLive59(l, 'amerika') || usArrived59(l) || l.age < 18) return;
  if (!ADV_US_CITIES59.includes(city)) return;
  const extra = cabin ? advMoney27(l, 15000) : 0,
    fare = price(l, 5000);
  if (l.cash < fare + extra) return toast('Die Überfahrt kostet ' + fmt(fare + extra) + '.');
  if (extra) advPay28(l, extra, 'Kabine statt Zwischendeck');
  const country = $('#movecountry'),
    target = $('#movecity');
  if (!country || !target) return;
  country.value = 'US';
  target.value = city;
  moveCountry();
  if (!usArrived59(l)) return;
  st.arrived = eraYear(l);
  let msg = 'Nach Wochen auf See kommst du in ' + city + ' an.';
  if (!cabin && Math.random() < 0.25) {
    const sick = rand(8, 18);
    l.health = clamp(l.health - sick);
    msg += ' Im engen Zwischendeck bist du krank geworden (−' + sick + ' Gesundheit).';
  }
  advRep27(l, 3, 'Neuanfang in Amerika');
  addLog(l, '🚢 ' + msg, 'Abenteuer', 'good');
  advCheck27(l);
  forceClose();
  advModal27();
  finish(msg);
}
function usEnglish59() {
  const l = s,
    st = advSt28(l);
  if (!advLive59(l, 'amerika') || advUsed27('u_engl') || (st.engl || 0) >= 100) return;
  advUse27('u_engl');
  const g = usArrived59(l) ? rand(20, 35) : rand(8, 15);
  st.engl = Math.min(100, (st.engl || 0) + g);
  const msg = 'Du lernst Englisch: ' + st.engl + ' von 100.';
  addLog(l, '🗣️ ' + msg, 'Abenteuer');
  advModal27();
  finish(msg);
}
// Vor 1862 kauft man Land, danach gibt es Heimstätten: 5 Jahre bewirtschaften, dann gehört das Land dir.
const usHomestead59 = (l) => eraYear(l) >= 1862;
function usFarm59() {
  const l = s,
    st = advSt28(l);
  if (!advLive59(l, 'amerika') || !usArrived59(l) || st.farm || st.claim) return;
  const home = usHomestead59(l),
    cost = advMoney27(l, home ? 6000 : 60000);
  if (l.cash < cost) return toast((home ? 'Die Gebühr' : 'Das Land') + ' kostet ' + fmt(cost) + '.');
  advPay28(l, cost, home ? 'Gebühr für eine Heimstätte' : 'Kauf von 160 Acres Land');
  const msg = home
    ? 'Du meldest eine Heimstätte an: 160 Acres im Westen. Nach 5 Jahren Bewirtschaftung gehört das Land dir.'
    : 'Du kaufst 160 Acres Land im Westen und baust eine Farm auf.';
  if (home) st.claim = eraYear(l);
  else st.farm = eraYear(l);
  addLog(l, '🌽 ' + msg, 'Abenteuer', 'good');
  advCheck27(l);
  advModal27();
  finish(msg);
}
function usShop59(dir) {
  const l = s,
    st = advSt28(l);
  if (!advLive59(l, 'amerika') || !usArrived59(l)) return;
  if (dir > 0) {
    const min = advMoney27(l, 40000);
    if (!st.shop && l.cash < min)
      return toast('Für einen eigenen Laden brauchst du mindestens ' + fmt(min) + '.');
    const v = st.shop ? round2(l.cash * 0.5) : Math.max(min, round2(l.cash * 0.5));
    if (v <= 0) return toast('Du hast kein Geld zum Anlegen.');
    if (!st.shop) addLog(l, '🏪 Du eröffnest einen eigenen Laden.', 'Abenteuer', 'good');
    l.cash = round2(l.cash - v);
    st.shop = round2((st.shop || 0) + v);
    st.shopY ??= eraYear(l);
  } else {
    const v = round2((st.shop || 0) * 0.5);
    if (v <= 0) return;
    st.shop = round2(st.shop - v);
    l.cash = round2(l.cash + v);
  }
  advCheck27(l);
  advModal27();
  finish('Dein Laden: ' + fmt(st.shop || 0) + ' Kapital.');
}
const usRelatives59 = (l) =>
  (l.family || []).filter(
    (p) => p.alive && ['mother', 'father', 'sibling', 'gmom', 'gdad'].includes(p.role) && !p.us59,
  );
function usBringFamily59(id) {
  const l = s,
    st = advSt28(l),
    p = (l.family || []).find((x) => String(x.id) === String(id));
  if (!advLive59(l, 'amerika') || !usArrived59(l) || !p || p.us59 || !p.alive) return;
  const cost = advMoney27(l, 8000);
  if (l.cash < cost) return toast('Die Fahrkarte kostet ' + fmt(cost) + '.');
  advPay28(l, cost, 'Fahrkarte für ' + p.name);
  p.us59 = eraYear(l);
  st.fam = (st.fam || 0) + 1;
  advRep27(l, 2, 'Familie nachgeholt');
  const msg = p.name + ' kommt mit dem nächsten Schiff zu dir nach Amerika.';
  addLog(l, '👪 ' + msg, 'Abenteuer', 'good');
  advCheck27(l);
  advModal27();
  finish(msg);
}
function usYear59(l) {
  const st = advSt28(l);
  if (st.claim && eraYear(l) - st.claim >= 5 && !st.farm) {
    st.farm = eraYear(l);
    addLog(l, '📜 Nach fünf Jahren gehört dir deine Heimstätte nun ganz.', 'Abenteuer', 'good');
  }
  if (st.farm || st.claim) {
    if (Math.random() < 0.15)
      addLog(l, '🌪️ Dürre und Heuschrecken: Die Ernte auf deiner Farm fällt aus.', 'Abenteuer', 'bad');
    else {
      const gain = advMoney27(l, rand(15000, 40000));
      advGet28(l, gain, 'Ernte deiner Farm');
      addLog(l, '🌽 Deine Farm bringt ' + fmt(gain) + ' ein.', 'Abenteuer', 'good');
    }
  }
  const cap = st.shop || 0;
  if (cap > 0) {
    if (Math.random() < 0.1) {
      const lost = round2(cap * 0.2);
      st.shop = round2(cap - lost);
      addLog(
        l,
        '📉 Ein schlechtes Jahr für deinen Laden: ' + fmt(lost) + ' Kapital verloren.',
        'Abenteuer',
        'bad',
      );
    } else {
      const r = 0.05 + Math.random() * 0.15 + (st.engl || 0) / 1000,
        gain = round2(cap * r);
      advGet28(l, gain, 'Gewinn deines Ladens');
      addLog(l, '🏪 Dein Laden bringt ' + fmt(gain) + ' Gewinn.', 'Abenteuer', 'good');
    }
  }
}

// --- Szenarien in die Abenteuerliste ---
ADV27.push(
  {
    id: 'knappe',
    lvl: 'mittel',
    i: '🛡️',
    n: (g) => (g === 'w' ? 'Vom Edelfräulein zur Ritterin' : 'Vom Knappen zum Ritter'),
    when: '1480 · Grafschaft Württemberg',
    who: 'Kind des niederen Adels, 12 Jahre',
    last: 'von Hagenfels',
    teaser:
      'Als Page am Hof des Grafen beginnt deine Ausbildung. Übe Reiten und Waffen, bewähre dich auf Turnieren und Kriegszügen – bis zum Ritterschlag und einem eigenen Lehen. (Eine Ritterin ist eine Spielregel, keine historische Regel.)',
    rep: true,
    start: (first, last, g) => ({
      hist: { birth: 1468, estate: 'gentry', terr: 'wuerttemberg', house: '' },
      life: { name: first + ' ' + last, city: 'ein Gut bei Stuttgart', cash: 0, age: 12, gender: g },
    }),
    setup: (l) => {
      l.cash = advMoney27(l, 3000);
      l.adv27.rep = 10;
      l.adv27.st.skill = 10;
    },
    goals: [
      { id: 'ritter', t: 'Zum Ritter geschlagen', main: true, ok: (l) => !!l.adv27.st.ritter },
      { id: 'lehen', t: 'Ein eigenes Lehen erhalten', main: true, ok: (l) => !!l.adv27.st.lehen },
      { id: 'jung', t: 'Bonus: Ritterschlag vor dem 21. Geburtstag', ok: (l) => l.adv27.st.ritterAge < 21 },
      { id: 'turnier', t: 'Bonus: Drei Turniere gewonnen', ok: (l) => (l.adv27.st.tw || 0) >= 3 },
    ],
    limit: { age: 50 },
  },
  {
    id: 'erfinder',
    lvl: 'mittel',
    i: '💡',
    n: (g) => (g === 'w' ? 'Die Erfinderin' : 'Der Erfinder'),
    when: '1790 · Chemnitz im Kurfürstentum Sachsen',
    who: 'Mechaniker, 20 Jahre, kleine Werkstatt',
    last: 'Lindner',
    teaser:
      'In Sachsen beginnt die Industrialisierung. Tüftle an Maschinen, schütze deine Erfindungen vor Nachahmern und baue deine Werkstatt zur Manufaktur und schließlich zur Fabrik aus. (Die Erfindungen sind Spielinhalte.)',
    rep: true,
    start: (first, last, g) => ({
      hist: { birth: 1770, estate: 'burgher', terr: 'saxony', house: '' },
      life: { name: first + ' ' + last, city: 'Chemnitz', cash: 0, age: 20, gender: g },
    }),
    setup: (l) => {
      l.cash = advMoney27(l, 40000);
      l.adv27.rep = 5;
      Object.assign(l.adv27.st, { stage: 0, idea: 0, inv: [] });
    },
    goals: [
      {
        id: 'erfindung',
        t: 'Eine eigene Erfindung mit Privileg oder Patent',
        main: true,
        ok: (l) => (l.adv27.st.inv || []).some((x) => x.priv),
      },
      {
        id: 'fabrik',
        t: 'Über die Manufaktur zur Fabrik mit Dampfmaschine',
        main: true,
        ok: (l) => l.adv27.st.stage >= 2,
      },
      {
        id: 'jung',
        t: 'Bonus: Fabrik vor dem 45. Geburtstag',
        ok: (l) => l.adv27.st.stage >= 2 && l.age < 45,
      },
      {
        id: 'reich',
        t: 'Bonus: Vermögen über 3 Mio. (heutiger Wert)',
        ok: (l) => l.cash >= advMoney27(l, 3e6),
      },
    ],
    limit: { age: 70 },
  },
  {
    id: 'amerika',
    lvl: 'leicht',
    i: '🗽',
    n: () => 'Auswanderung nach Amerika',
    when: '1848 · Deutscher Bund → Vereinigte Staaten',
    who: '20 Jahre, ein kleines Erspartes',
    last: 'Becker',
    teaser:
      'Nach der gescheiterten Revolution von 1848 wandern Hunderttausende nach Amerika aus. Spare für die Überfahrt, lerne Englisch, gründe eine Farm oder einen Laden, hole deine Familie nach und werde Bürger der Vereinigten Staaten.',
    rep: true,
    start: (first, last, g) => ({
      life: { name: first + ' ' + last, country: 'DE', city: 'Hamburg', cash: 9000, age: 20, gender: g },
    }),
    setup: (l) => {
      l.adv27.rep = 5;
    },
    goals: [
      { id: 'ankunft', t: 'In Amerika angekommen', main: true, ok: (l) => !!l.adv27.st.arrived },
      {
        id: 'eigen',
        t: 'Eigene Farm oder eigener Laden',
        main: true,
        ok: (l) => !!(l.adv27.st.farm || l.adv27.st.shop > 0),
      },
      {
        id: 'buerger',
        t: 'Staatsbürger der Vereinigten Staaten',
        main: true,
        ok: (l) => !!l.citizen25?.list?.includes('US'),
      },
      { id: 'familie', t: 'Bonus: Familie nachgeholt', ok: (l) => (l.adv27.st.fam || 0) >= 1 },
      {
        id: 'reich',
        t: 'Bonus: Vermögen über 500.000 (heutiger Wert)',
        ok: (l) => usArrived59(l) && usWealth59(l) >= advMoney27(l, 500000),
      },
    ],
    limit: { age: 65 },
  },
);

// Auswanderung: ein normales Leben im Jahr 1848 (Startkapital in heutiger Kaufkraft)
const advStartNew59 = advStart27;
advStart27 = function (id, ...rest) {
  if (id !== 'amerika') return advStartNew59(id, ...rest);
  eraStartChoice = 1848;
  eraSetupStart25 = 1848;
  try {
    return advStartNew59(id, ...rest);
  } finally {
    eraStartChoice = null;
    eraSetupStart25 = null;
  }
};

// Titel auf der Ritterleiter
const myTitleNew59 = myTitle26;
myTitle26 = function (l) {
  const t = myTitleNew59(l);
  return l?.adv27?.id === 'knappe' && !iRule26(l) ? knightTitle59(l) : t;
};

// --- Oberfläche der neuen Szenarien ---
const advRow59 = (icon, title, text, button) =>
  '<div class="adv27-venture"><b>' +
  icon +
  ' ' +
  esc(title) +
  '</b><span class="small">' +
  text +
  '</span>' +
  button +
  '</div>';
function advKnightHTML59(l) {
  const st = advSt28(l),
    stage = knightStage59(l),
    used = advUsed27,
    lock = knightLock59(l);
  let html =
    '<h3 class="adv27-h">Ausbildung</h3><ol class="adv27-ladder">' +
    KNIGHT_STAGES59.map(
      (x, i) =>
        '<li class="' +
        (i < stage ? 'ok' : i === stage ? 'cur' : '') +
        '"><b>' +
        ['🧒', '🛡️', '⚔️'][i] +
        ' ' +
        x[l.gender === 'w' ? 'w' : 'm'] +
        '</b><span class="small">' +
        (i === 0 ? 'bis 14 Jahre' : i === 1 ? 'ab 14 Jahren' : 'Ritterschlag ab 18') +
        '</span></li>',
    ).join('') +
    '</ol><div class="adv27-rep"><span>🗡️ Ausbildung</span><div class="adv27-bar"><i style="width:' +
    (st.skill || 0) +
    '%"></i></div><b>' +
    (st.skill || 0) +
    '</b></div>' +
    KNIGHT_DRILL59.map((d) =>
      advRow59(
        d.i,
        d.n,
        esc(d.text),
        btn(
          used('k_' + d.k) ? 'Erledigt' : 'Üben',
          "knightDrill59('" + d.k + "')",
          'secondary',
          used('k_' + d.k),
        ),
      ),
    ).join('');
  if (!st.ritter)
    html += advRow59(
      '⚔️',
      'Ritterschlag',
      'Ab 18, Ausbildung 60 und Ansehen 30. Rüstung und Schlachtross: ' +
        advFmt27(l, KNIGHT_COST59) +
        '.' +
        (lock ? ' <i>' + esc(lock) + '</i>' : ''),
      btn('Ritterschlag empfangen', 'knightDub59()', 'primary', !!lock),
    );
  html +=
    '<h3 class="adv27-h">Bewährung</h3>' +
    advRow59(
      '🏇',
      'Turnier',
      'Drei Gänge gegen andere Ritter. Ein Sieg in allen Gängen zählt als Turniersieg (' +
        (st.tw || 0) +
        ' bisher).',
      btn('Zum Turnier', 'closeModal();tourney29()', 'secondary', !!tourneyLock29()),
    ) +
    advRow59(
      '⚔️',
      'Kriegszug für den Grafen',
      'Ab 16. Bringt Beute, Ausbildung und Ansehen – aber auch Wunden.' +
        (st.ritter && !st.lehen ? ' Mit Glück belohnt dich der Graf mit einem Lehen.' : ''),
      btn(
        used('k_zug') ? 'Erledigt' : 'Mitziehen',
        'knightCampaign59()',
        'secondary',
        used('k_zug') || l.age < 16,
      ),
    );
  if (st.ritter && !st.lehen)
    html += advRow59(
      '🏰',
      'Um ein Lehen bitten',
      'Je höher dein Ansehen, desto eher hat der Graf ein Gut für dich (ab etwa 50).',
      btn('Bitten', 'knightAskFief59()', 'secondary', used('k_lehen')),
    );
  if (st.lehen)
    html +=
      '<p class="small">🏰 Dein Lehen <b>' +
      esc(st.lehen.n) +
      '</b> bringt jedes Jahr etwa ' +
      advFmt27(l, KNIGHT_FIEF_INCOME59) +
      '.</p>';
  return (
    html +
    '<div class="button-row">' +
    btn('🙏 Stiftung', 'advDonate27()', 'secondary', used('don')) +
    '</div>'
  );
}
function advInventHTML59(l) {
  const st = advSt28(l),
    stage = inventStage59(l),
    next = INVENT_STAGES59[(st.stage || 0) + 1],
    used = advUsed27,
    kind = inventProtect59(l);
  return (
    '<h3 class="adv27-h">' +
    stage.i +
    ' Deine ' +
    stage.n +
    '</h3><p class="small">Grundgewinn etwa ' +
    advFmt27(l, stage.base) +
    ' im Jahr, mehr mit eigenen Erfindungen. In schlechten Jahren gibt es keine Aufträge.</p>' +
    '<div class="adv27-rep"><span>💡 Idee</span><div class="adv27-bar"><i style="width:' +
    Math.min(100, st.idea || 0) +
    '%"></i></div><b>' +
    Math.min(100, st.idea || 0) +
    '</b></div>' +
    advRow59(
      '🔩',
      'Tüfteln',
      'Bei 100 gelingt eine Erfindung. Einmal im Jahr.',
      '<div class="button-row">' +
        btn('Klein · ' + advFmt27(l, 3000), 'inventTinker59(false)', 'secondary', used('e_tuefteln')) +
        btn('Groß · ' + advFmt27(l, 12000), 'inventTinker59(true)', 'secondary', used('e_tuefteln')) +
        '</div>',
    ) +
    '<h3 class="adv27-h">Erfindungen</h3>' +
    ((st.inv || []).length
      ? (st.inv || [])
          .map((x, i) =>
            advRow59(
              x.priv ? '📜' : x.copied ? '🕵️' : '💡',
              x.n.replace(/^(einen|eine|ein) /, ''),
              x.priv
                ? kind + ' seit ' + x.priv
                : x.copied
                  ? 'Von Konkurrenten nachgebaut (' + x.copied + ')'
                  : 'Ungeschützt – Nachahmer drohen. ' + kind + ': ' + advFmt27(l, 8000),
              !x.priv && !x.copied
                ? btn(kind + ' beantragen', 'inventProtectApply59(' + i + ')', 'secondary', used('e_priv'))
                : '',
            ),
          )
          .join('')
      : '<p class="small">Noch keine Erfindung.</p>') +
    '<h3 class="adv27-h">Ausbau und Handel</h3>' +
    (next
      ? advRow59(
          next.i,
          'Ausbau zur ' + next.n,
          advFmt27(l, next.cost) + ' · braucht ' + next.need + ' eigene Erfindung(en)',
          btn('Ausbauen', 'inventExpand59()', 'primary', l.cash < advMoney27(l, next.cost)),
        )
      : '<p class="small">Deine Fabrik ist voll ausgebaut.</p>') +
    advRow59(
      '🎪',
      'Leipziger Messe',
      'Stand für ' + advFmt27(l, 2000) + ' – mit Glück kommen große Aufträge.',
      btn(used('e_messe') ? 'Erledigt' : 'Hinfahren', 'inventFair59()', 'secondary', used('e_messe')),
    ) +
    '<div class="button-row">' +
    btn('🙏 Stiftung', 'advDonate27()', 'secondary', used('don')) +
    '</div>'
  );
}
function advUsHTML59(l) {
  const st = advSt28(l),
    used = advUsed27,
    fare = price(l, 5000);
  const engl =
    '<div class="adv27-rep"><span>🗣️ Englisch</span><div class="adv27-bar"><i style="width:' +
    (st.engl || 0) +
    '%"></i></div><b>' +
    (st.engl || 0) +
    '</b></div>' +
    advRow59(
      '📖',
      'Englisch lernen',
      'Einmal im Jahr. In Amerika lernst du schneller. Bessere Sprache bringt deinem Laden mehr Kundschaft.',
      btn('Lernen', 'usEnglish59()', 'secondary', used('u_engl') || (st.engl || 0) >= 100),
    );
  if (!usArrived59(l))
    return (
      '<h3 class="adv27-h">🚢 Die Überfahrt</h3><p class="small">Arbeite und spare, bis du die Überfahrt bezahlen kannst (ab 18). Zwischendeck: ' +
      fmt(fare) +
      ' – eng und ungesund. Kabine: ' +
      fmt(fare + advMoney27(l, 15000)) +
      '.</p><select id="movecountry" hidden><option value="US" selected>US</option></select><select id="movecity" hidden>' +
      ADV_US_CITIES59.map((c) => '<option>' + c + '</option>').join('') +
      '</select>' +
      ADV_US_CITIES59.map((c) =>
        advRow59(
          '🗽',
          'Nach ' + c,
          c === 'New York'
            ? 'Der größte Hafen, viel Arbeit.'
            : c === 'Chicago'
              ? 'Die schnell wachsende Stadt im Westen.'
              : 'Alte Handelsstadt an der Ostküste.',
          '<div class="button-row">' +
            btn('Zwischendeck', "usCrossing59('" + c + "',false)", 'secondary', l.cash < fare || l.age < 18) +
            btn(
              'Kabine',
              "usCrossing59('" + c + "',true)",
              'secondary',
              l.cash < fare + advMoney27(l, 15000) || l.age < 18,
            ) +
            '</div>',
        ),
      ).join('') +
      engl
    );
  const home = usHomestead59(l),
    rel = usRelatives59(l),
    shopMin = advMoney27(l, 40000);
  return (
    '<h3 class="adv27-h">🗽 Neues Leben in ' +
    esc(l.city) +
    '</h3>' +
    advRow59(
      '🌽',
      'Farm im Westen',
      st.farm
        ? 'Deine Farm seit ' + st.farm + '.'
        : st.claim
          ? 'Heimstätte seit ' + st.claim + ' – gehört dir nach 5 Jahren.'
          : home
            ? 'Heimstätte: 160 Acres gegen eine kleine Gebühr (' + advFmt27(l, 6000) + ').'
            : '160 Acres Land im Westen kaufen: ' + advFmt27(l, 60000) + '.',
      st.farm || st.claim
        ? ''
        : btn(
            home ? 'Heimstätte anmelden' : 'Land kaufen',
            'usFarm59()',
            'secondary',
            l.cash < advMoney27(l, home ? 6000 : 60000),
          ),
    ) +
    advRow59(
      '🏪',
      'Eigener Laden',
      'Kapital: ' +
        fmt(st.shop || 0) +
        (st.shop ? '' : ' – Eröffnung ab ' + fmt(shopMin)) +
        '. Bringt etwa 5 bis 20 % im Jahr.',
      '<div class="button-row">' +
        btn(
          st.shop ? 'Hälfte des Geldes anlegen' : 'Laden eröffnen',
          'usShop59(1)',
          'secondary',
          st.shop ? l.cash <= 0 : l.cash < shopMin,
        ) +
        btn('Hälfte entnehmen', 'usShop59(-1)', 'secondary', !(st.shop > 0)) +
        '</div>',
    ) +
    engl +
    '<h3 class="adv27-h">👪 Familie nachholen</h3>' +
    (rel.length
      ? rel
          .map((p) =>
            advRow59(
              '✉️',
              p.name,
              role(p) + ' · Fahrkarte ' + advFmt27(l, 8000),
              btn('Nachholen', "usBringFamily59('" + p.id + "')", 'secondary', l.cash < advMoney27(l, 8000)),
            ),
          )
          .join('')
      : '<p class="small">' +
        (st.fam ? 'Deine Familie ist bei dir.' : 'Niemand aus deiner Familie ist mehr in der alten Heimat.') +
        '</p>') +
    '<h3 class="adv27-h">🛂 Staatsbürgerschaft</h3><p class="small">Nach ' +
    naturalYears25('US', eraYear(l)) +
    ' Jahren in Amerika kannst du dich einbürgern lassen (bisher ' +
    residentYears25(l) +
    ' Jahre).</p><div class="button-row">' +
    btn('🛂 Staatsbürgerschaft', 'closeModal();citizenshipModal25()', 'secondary') +
    btn('🙏 Stiftung', 'advDonate27()', 'secondary', used('don')) +
    '</div>'
  );
}
const advActionsNew59 = advActionsHTML27;
advActionsHTML27 = function (l) {
  const id = l?.adv27?.id;
  const extra =
    id === 'knappe'
      ? advKnightHTML59(l)
      : id === 'erfinder'
        ? advInventHTML59(l)
        : id === 'amerika'
          ? advUsHTML59(l)
          : '';
  // Gesundheit (historische Szenarien) bleibt am Ende
  return extra + advActionsNew59(l);
};

// Jahreswechsel: Lehen, Werkstatt, Farm und Laden
const yearAdvanceNew59 = yearAdvance;
yearAdvance = function (l, ...args) {
  const a = l?.adv27,
    id = a && !a.end && ADV_NEW28.includes(a.id) ? a.id : null,
    before = id ? eraYear(l) : 0;
  const r = yearAdvanceNew59(l, ...args);
  if (!id || !l.alive || !l.adv27) return r;
  const st = l.adv27.st;
  for (let y = before + 1; y <= eraYear(l); y++) {
    if (id === 'knappe') {
      if (l.age === 14 && !st.knappe) {
        st.knappe = eraYear(l);
        addLog(
          l,
          '🛡️ Mit 14 wirst du ' + (l.gender === 'w' ? 'Knappin' : 'Knappe') + ' und begleitest einen Ritter.',
          'Abenteuer',
        );
      }
      if (st.lehen)
        advGet28(
          l,
          advMoney27(l, KNIGHT_FIEF_INCOME59 * (0.8 + Math.random() * 0.4)),
          'Einkünfte aus ' + st.lehen.n,
        );
    }
    if (id === 'erfinder') inventYear59(l);
    if (id === 'amerika' && usArrived59(l)) usYear59(l);
  }
  // Das Abenteuer kann nach dem Basis-Jahreswechsel schon beendet sein; Ziele trotzdem nachprüfen
  if (!l.adv27.end) advCheck27(l);
  return r;
};

// Einbürgerung zählt sofort als Ziel (sonst erst beim nächsten Jahreswechsel)
const naturalizeNew59 = naturalize25;
naturalize25 = function (...args) {
  const r = naturalizeNew59(...args);
  if (s?.adv27 && !s.adv27.end) {
    advCheck27(s);
    if (s.adv27.showEnd) render();
  }
  return r;
};

// Tipps für die Einführung (50-komfort.js)
Object.assign(INTRO_TIPS29, {
  knappe: [
    'Übe jedes Jahr Reiten, Waffen und höfisches Benehmen – so wächst deine Ausbildung.',
    'Den Ritterschlag gibt es ab 18 mit Ausbildung 60 und Ansehen 30. Spare für Rüstung und Schlachtross.',
    'Turniere und Kriegszüge bringen Ansehen. Mit hohem Ansehen belehnt dich der Graf mit einem eigenen Gut.',
  ],
  erfinder: [
    'Tüftle jedes Jahr in der Werkstatt. Bei 100 Punkten gelingt eine Erfindung.',
    'Beantrage für jede Erfindung ein Privileg, bevor Konkurrenten sie nachbauen.',
    'Mit einer Erfindung baust du zur Manufaktur aus, mit zweien zur Fabrik. Die Leipziger Messe bringt Aufträge.',
  ],
  amerika: [
    'Spare zuerst für die Überfahrt. Die Kabine ist teurer, aber gesünder als das Zwischendeck.',
    'In Amerika kaufst du Land für eine Farm (ab 1862 als Heimstätte) oder eröffnest einen Laden.',
    'Nach fünf Jahren kannst du dich einbürgern lassen. Mit Geld holst du deine Familie nach.',
  ],
});
