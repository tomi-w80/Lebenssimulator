/* Version 30, Etappe 4 (4d) – vier neue Abenteuer.
 *
 *  - „Der Kaufmann der Hanse“ (1380): vom Lehrjungen im Kontor in Bergen über den Faktor zum eigenen
 *    Handelshaus und zum Gesandten auf dem Hansetag. Reisen zu den vier Kontoren Bergen, Brügge, London, Nowgorod.
 *  - „Die Äbtissin“ / „Der Fürstabt“ (1470): Eintritt in das Reichsstift Quedlinburg bzw. die Reichsabtei Corvey,
 *    Studium, Schreibstube und Güterverwaltung – bis der Konvent dich wählt und du das Stift regierst.
 *  - „Vom Landsknecht zum Feldherrn“ (1515): Landsknecht → Doppelsöldner → Fähnrich → Hauptmann → Oberst.
 *  - „Die Erbin ohne Land“ (1695): Prozess vor dem Reichskammergericht in Wetzlar, Fürsprecher, Hofdienst –
 *    bis du wieder über ein Land herrschst. Die Familiengeschichte ist erfunden.
 *
 * Die Szenarien hängen sich in ADV27 (46-abenteuer.js) ein. Zustand: l.adv27.st. Beträge: heutige Euro. */

const ADV_NEW30 = ['kontor', 'aebtissin', 'landsknecht', 'erbin'];
const advLive30 = (l, id) => l?.adv27?.id === id && !l.adv27.end && l.alive;
const st30a = (l) => l.adv27.st;
const fem30 = (l, m, w) => (l.gender === 'w' ? w : m);

// --- Der Kaufmann der Hanse ---
const KONTOR_STAGES30 = [
  ['Lehrjunge', 'Lehrmädchen'],
  ['Geselle', 'Gesellin'],
  ['Faktor', 'Faktorin'],
  ['Kaufherr', 'Kauffrau'],
];
const KONTORE30 = [
  {
    k: 'bergen',
    n: 'Bergen',
    i: '🐟',
    ware: 'Stockfisch gegen Getreide und Bier',
    inv: 20000,
    hi: 0.45,
    risk: 0.1,
  },
  {
    k: 'bruegge',
    n: 'Brügge',
    i: '🧵',
    ware: 'Pelze und Wachs gegen flämisches Tuch',
    inv: 35000,
    hi: 0.55,
    risk: 0.08,
  },
  {
    k: 'london',
    n: 'London',
    i: '🐑',
    ware: 'Englische Wolle gegen Salz und Wein',
    inv: 30000,
    hi: 0.5,
    risk: 0.1,
  },
  {
    k: 'nowgorod',
    n: 'Nowgorod',
    i: '🦊',
    ware: 'Pelze und Wachs gegen Tuch und Silber',
    inv: 45000,
    hi: 0.75,
    risk: 0.16,
  },
];
const KONTOR_HOUSES30 = [
  ['luebeck', 'Lübeck'],
  ['hamburg', 'Hamburg'],
  ['bremen', 'Bremen'],
];
const KONTOR_HOUSE_COST30 = 250000;
const kontorTitle30 = (l) => KONTOR_STAGES30[st30a(l).stufe || 0][l.gender === 'w' ? 1 : 0];
function kontorLearn30() {
  const l = s;
  if (!advLive30(l, 'kontor') || advUsed27('ko_lern')) return;
  advUse27('ko_lern');
  const st = st30a(l),
    g = rand(5, 9);
  st.kenntnis = clamp((st.kenntnis || 0) + g);
  l.edu = clamp((l.edu ?? 50) + 1);
  let msg = 'Im Kontor gelernt: Rechnen, Waren und Sprachen. Kenntnis +' + g + '.';
  const up = kontorPromote30(l);
  if (up) msg += ' ' + up;
  addLog(l, '📒 ' + msg, 'Abenteuer');
  advCheck27(l);
  advModal27();
  finish(msg);
}
function kontorPromote30(l) {
  const st = st30a(l);
  if ((st.stufe || 0) === 0 && l.age >= 19 && st.kenntnis >= 30) {
    st.stufe = 1;
    advRep27(l, 3, 'Freigesprochen');
    return 'Du bist jetzt ' + fem30(l, 'Geselle', 'Gesellin') + ' und darfst selbst Handel treiben.';
  }
  if (st.stufe === 1 && st.kenntnis >= 60 && (l.adv27.rep || 0) >= 25) {
    st.stufe = 2;
    advRep27(l, 4, 'Faktor eines Handelshauses');
    return 'Ein Lübecker Handelshaus macht dich zum ' + fem30(l, 'Faktor', 'Faktorin') + '.';
  }
  return '';
}
function kontorTrip30(k) {
  const l = s,
    st = st30a(l),
    r = KONTORE30.find((x) => x.k === k);
  if (!r || !advLive30(l, 'kontor') || (st.stufe || 0) < 1 || advUsed27('ko_fahrt')) return;
  const inv = advMoney27(l, r.inv);
  if (l.cash < inv) return toast('Für die Ware brauchst du ' + fmt(inv) + '.');
  advUse27('ko_fahrt');
  advPay28(l, inv, 'Ware für ' + r.n);
  (st.kontore ||= []).includes(k) || st.kontore.push(k);
  let msg;
  if (Math.random() < r.risk) {
    msg = 'Sturm und Seeräuber: Die Ladung für ' + r.n + ' ist verloren.';
    addLog(l, '🌊 ' + msg, 'Abenteuer', 'bad');
  } else {
    const share = 0.05 + Math.random() * r.hi + (st.stufe >= 2 ? 0.1 : 0) + (st.kenntnis || 0) / 500;
    const back = round2(inv * (1 + share));
    advGet28(l, back, 'Erlös aus ' + r.n);
    advRep27(l, 2, 'Erfolgreiche Fahrt nach ' + r.n);
    msg = r.i + ' ' + r.ware + ': ' + fmt(back) + ' zurück (+' + Math.round(share * 100) + ' %).';
    addLog(l, msg, 'Abenteuer', 'good');
  }
  const up = kontorPromote30(l);
  if (up) addLog(l, '📒 ' + up, 'Abenteuer', 'good');
  advCheck27(l);
  advModal27();
  finish(msg);
}
function kontorFound30(tid) {
  const l = s,
    st = st30a(l),
    c = KONTOR_HOUSES30.find((x) => x[0] === tid),
    cost = advMoney27(l, KONTOR_HOUSE_COST30);
  if (!c || !advLive30(l, 'kontor') || st.stufe !== 2) return;
  if (l.cash < cost) return toast('Dafür brauchst du ' + fmt(cost) + '.');
  advPay28(l, cost, 'Gründung des Handelshauses');
  st.stufe = 3;
  st.haus = c[1];
  l.city = c[1];
  if (l.hist26 && terrAt26(tid, histYear26(l))) l.hist26.terr = tid;
  advRep27(l, 8, 'Eigenes Handelshaus');
  chronOwn28(l, '🏛️', l.name + ' gründet ein eigenes Handelshaus in ' + c[1] + '.');
  addLog(l, '🏛️ Du gründest dein eigenes Handelshaus in ' + c[1] + '.', 'Abenteuer', 'good');
  advCheck27(l);
  advModal27();
  finish('Dein Handelshaus in ' + c[1] + ' steht!');
}
function kontorLock30(l) {
  const st = st30a(l);
  if (st.hansetag) return 'Schon geschehen';
  if (st.stufe !== 3) return 'Erst ein eigenes Handelshaus';
  if (l.age < 35) return 'Ab 35 Jahren';
  if ((l.adv27.rep || 0) < 60) return 'Ansehen mindestens 60';
  return '';
}
function kontorHansetag30() {
  const l = s;
  if (!advLive30(l, 'kontor') || kontorLock30(l)) return;
  const st = st30a(l);
  st.hansetag = eraYear(l);
  advRep27(l, 10, 'Gesandter auf dem Hansetag');
  chronOwn28(l, '⚓', l.name + ' vertritt ' + st.haus + ' auf dem Hansetag in Lübeck.');
  addLog(l, '⚓ Deine Stadt schickt dich als Gesandten zum Hansetag nach Lübeck.', 'Abenteuer', 'good');
  advCheck27(l);
  advModal27();
  finish('Du vertrittst deine Stadt auf dem Hansetag!');
}
function advKontorHTML30(l) {
  const st = st30a(l),
    stufe = st.stufe || 0,
    used = advUsed27;
  let html =
    '<h3 class="adv27-h">Laufbahn</h3><ol class="adv27-ladder">' +
    KONTOR_STAGES30.map(
      (x, i) =>
        '<li class="' +
        (i < stufe ? 'ok' : i === stufe ? 'cur' : '') +
        '"><b>' +
        ['🧒', '📒', '🧾', '🏛️'][i] +
        ' ' +
        x[l.gender === 'w' ? 1 : 0] +
        '</b><span class="small">' +
        ['im Kontor in Bergen', 'ab 19, Kenntnis 30', 'Kenntnis 60, Ansehen 25', 'eigenes Handelshaus'][i] +
        '</span></li>',
    ).join('') +
    '</ol><div class="adv27-rep"><span>📒 Kenntnis</span><div class="adv27-bar"><i style="width:' +
    (st.kenntnis || 0) +
    '%"></i></div><b>' +
    (st.kenntnis || 0) +
    '</b></div>' +
    advRow59(
      '📒',
      'Lernen im Kontor',
      'Rechnen, Warenkunde und Sprachen – einmal im Jahr.',
      btn(used('ko_lern') ? 'Erledigt' : 'Lernen', 'kontorLearn30()', 'secondary', used('ko_lern')),
    ) +
    '<h3 class="adv27-h">Handelsfahrten (eine pro Jahr)</h3>' +
    KONTORE30.map((r) =>
      advRow59(
        r.i,
        r.n + ((st.kontore || []).includes(r.k) ? ' ✓' : ''),
        esc(r.ware) + ' · Ware ' + advFmt27(l, r.inv),
        btn(
          stufe < 1 ? 'Ab Geselle' : 'Fahren',
          "kontorTrip30('" + r.k + "')",
          'secondary',
          stufe < 1 || used('ko_fahrt') || l.cash < advMoney27(l, r.inv),
        ),
      ),
    ).join('');
  if (stufe === 2)
    html +=
      '<h3 class="adv27-h">🏛️ Eigenes Handelshaus (' +
      advFmt27(l, KONTOR_HOUSE_COST30) +
      ')</h3><div class="button-row">' +
      KONTOR_HOUSES30.map((c) =>
        btn(c[1], "kontorFound30('" + c[0] + "')", 'secondary', l.cash < advMoney27(l, KONTOR_HOUSE_COST30)),
      ).join('') +
      '</div>';
  const lock = kontorLock30(l);
  html += advRow59(
    '⚓',
    'Hansetag',
    'Als Gesandte/r deiner Stadt nach Lübeck. Ab 35, Ansehen 60.' + (lock ? ' <i>' + esc(lock) + '</i>' : ''),
    btn('Zum Hansetag', 'kontorHansetag30()', 'primary', !!lock),
  );
  return html;
}

// --- Die Äbtissin / Der Fürstabt ---
const abbeyHome30 = (l) => (l.gender === 'w' ? 'quedlinburg' : 'corvey');
function abbeyAct30(k) {
  const l = s;
  if (!advLive30(l, 'aebtissin') || advUsed27('ab_' + k) || iRule26(l)) return;
  if (k === 'gueter' && l.age < 18) return toast('Die Güter verwaltet man ab 18 Jahren.');
  advUse27('ab_' + k);
  const st = st30a(l);
  let msg;
  if (k === 'studium') {
    const g = rand(4, 8);
    st.gelehrt = clamp((st.gelehrt || 0) + g);
    l.edu = clamp((l.edu ?? 50) + 2);
    msg = 'Studium im Stift: Latein, Musik und Schriften. Gelehrsamkeit +' + g + ', Bildung +2.';
  } else if (k === 'schreib') {
    st.hs = (st.hs || 0) + 1;
    advRep27(l, 2, 'Handschrift abgeschrieben');
    msg = 'In der Schreibstube hast du eine Handschrift abgeschrieben (' + st.hs + ' insgesamt).';
  } else {
    st.gueter = (st.gueter || 0) + 1;
    advRep27(l, 2, 'Güter des Stifts verwaltet');
    msg = 'Du verwaltest ein weiteres Gut des Stifts – es bringt dir jedes Jahr eine Pfründe.';
  }
  addLog(l, '⛪ ' + msg, 'Abenteuer');
  advCheck27(l);
  advModal27();
  finish(msg);
}
const abbeyChance30 = (l) => clamp(0.15 + (l.adv27.rep || 0) / 150 + (st30a(l).gelehrt || 0) / 300, 0.1, 0.9);
function abbeyElect30() {
  const l = s,
    st = st30a(l);
  if (!advLive30(l, 'aebtissin') || !st.vakanz || iRule26(l)) return;
  st.vakanz = false;
  const h = l.hist26,
    id = abbeyHome30(l),
    t = terrAt26(id, histYear26(l));
  if (!t) return;
  if (Math.random() >= abbeyChance30(l)) {
    const other = pick(HIST_NAMES26[l.gender === 'w' ? 'w' : 'm']);
    advRep27(l, -3, 'Wahl verloren');
    chronOwn28(l, '🗳️', 'Der Konvent wählt ' + other + ' statt ' + l.name + '.');
    addLog(
      l,
      '🗳️ Der Konvent hat ' + other + ' gewählt. Deine Zeit kommt vielleicht noch.',
      'Abenteuer',
      'bad',
    );
    advModal27();
    return finish('Nicht gewählt.');
  }
  h.terr = id;
  h.cl30 = { k: 'fuerst', see: id, y: histYear26(l) };
  st.wahlAge = l.age;
  becomeRuler26(l, 'Der Konvent wählt dich');
  advRep27(l, 10, 'Gewählt');
  advCheck27(l);
  advModal27();
  finish('Du regierst jetzt ' + t.n + '!');
}
function advAbbeyHTML30(l) {
  const st = st30a(l),
    used = advUsed27,
    ruling = iRule26(l),
    title = fem30(l, 'Fürstabt', 'Fürstäbtissin');
  if (ruling)
    return (
      '<p class="adv27-venture">👑 Du regierst als ' +
      title +
      ' – Haushalt, Heer und Diplomatie findest du unter Reich.</p>'
    );
  return (
    '<div class="adv27-rep"><span>📖 Gelehrsamkeit</span><div class="adv27-bar"><i style="width:' +
    (st.gelehrt || 0) +
    '%"></i></div><b>' +
    (st.gelehrt || 0) +
    '</b></div>' +
    [
      ['studium', '📖', 'Studium im Stift', 'Latein, Musik und Schriften.'],
      ['schreib', '🪶', 'Schreibstube', 'Eine Handschrift abschreiben – bringt Ansehen.'],
      ['gueter', '🌾', 'Güter verwalten', 'Ab 18. Jedes Gut bringt eine jährliche Pfründe.'],
    ]
      .map(([k, i, n, t]) =>
        advRow59(
          i,
          n,
          t,
          btn(used('ab_' + k) ? 'Erledigt' : 'Los', "abbeyAct30('" + k + "')", 'secondary', used('ab_' + k)),
        ),
      )
      .join('') +
    '<h3 class="adv27-h">🗳️ Wahl</h3>' +
    (st.vakanz
      ? advRow59(
          '🗳️',
          'Der Sitz ist frei!',
          'Der Konvent wählt eine neue Leitung. Deine Aussicht: etwa ' +
            Math.round(abbeyChance30(l) * 100) +
            ' %.',
          btn('Kandidieren', 'abbeyElect30()', 'primary'),
        )
      : '<p class="small">Wird der Sitz frei (ab deinem 25. Geburtstag möglich), kannst du kandidieren. Ansehen und Gelehrsamkeit helfen.</p>')
  );
}

// --- Vom Landsknecht zum Feldherrn ---
const MERC_RANKS30 = [
  { m: 'Landsknecht', w: 'Landsknechtin', rep: 0, cost: 0 },
  { m: 'Doppelsöldner', w: 'Doppelsöldnerin', rep: 15, cost: 3000, why: 'Eigener Harnisch' },
  { m: 'Fähnrich', w: 'Fähnrich', rep: 30, cost: 0 },
  { m: 'Hauptmann', w: 'Hauptfrau', rep: 50, cost: 40000, why: 'Ein Fähnlein anwerben' },
  { m: 'Oberst', w: 'Oberstin', rep: 75, cost: 150000, why: 'Ein Regiment anwerben' },
];
const mercRank30 = (l) => st30a(l).rang || 0;
const mercTitle30 = (l) => MERC_RANKS30[mercRank30(l)][l.gender === 'w' ? 'w' : 'm'];
function mercDrill30() {
  const l = s;
  if (!advLive30(l, 'landsknecht') || advUsed27('ls_drill')) return;
  advUse27('ls_drill');
  const st = st30a(l),
    g = rand(4, 8);
  st.skill = clamp((st.skill || 0) + g);
  addLog(l, '🗡️ Waffenübung mit Spieß und Katzbalger: Können +' + g + '.', 'Abenteuer');
  advModal27();
  finish('Können +' + g + '.');
}
function mercCampaign30() {
  const l = s;
  if (!advLive30(l, 'landsknecht') || advUsed27('ls_zug')) return;
  advUse27('ls_zug');
  const st = st30a(l),
    r = mercRank30(l),
    p = clamp(0.45 + (st.skill || 0) / 250 + r * 0.04, 0.3, 0.9);
  let msg;
  if (Math.random() < 0.12) {
    const hurt = rand(10, 25);
    l.health = clamp(l.health - hurt);
    st.wunden = (st.wunden || 0) + 1;
    msg = 'Auf dem Feldzug wirst du verwundet (−' + hurt + ' Gesundheit).';
    addLog(l, '🩹 ' + msg, 'Abenteuer', 'bad');
  } else if (Math.random() < p) {
    const loot = advMoney27(l, rand(2000, 6000) * (r + 1));
    advGet28(l, loot, 'Sold und Beute');
    advRep27(l, rand(4, 7), 'Bewährt im Feldzug');
    msg = 'Der Feldzug ist gewonnen. Sold und Beute: ' + fmt(loot) + '.';
    addLog(l, '⚔️ ' + msg, 'Abenteuer', 'good');
  } else {
    advRep27(l, 1, 'Feldzug überstanden');
    msg = 'Der Feldzug bringt wenig – aber du hast überlebt.';
    addLog(l, '⚔️ ' + msg, 'Abenteuer');
  }
  advCheck27(l);
  advModal27();
  finish(msg);
}
function mercLock30(l) {
  const r = mercRank30(l),
    x = MERC_RANKS30[r + 1];
  if (!x) return 'Höchster Rang erreicht';
  if ((l.adv27.rep || 0) < x.rep) return 'Ansehen mindestens ' + x.rep;
  if (x.cost && l.cash < advMoney27(l, x.cost)) return 'Kostet ' + advFmt27(l, x.cost);
  return '';
}
function mercPromote30() {
  const l = s;
  if (!advLive30(l, 'landsknecht') || mercLock30(l)) return;
  const st = st30a(l),
    x = MERC_RANKS30[mercRank30(l) + 1];
  if (x.cost) advPay28(l, advMoney27(l, x.cost), x.why);
  st.rang = mercRank30(l) + 1;
  const t = mercTitle30(l);
  if (st.rang >= 3) chronOwn28(l, '🚩', l.name + ' wird ' + t + '.');
  addLog(l, '🚩 Beförderung: Du bist jetzt ' + t + '.', 'Abenteuer', 'good');
  advCheck27(l);
  advModal27();
  finish('Du bist jetzt ' + t + '!');
}
function advMercHTML30(l) {
  const st = st30a(l),
    r = mercRank30(l),
    lock = mercLock30(l),
    used = advUsed27,
    next = MERC_RANKS30[r + 1];
  return (
    '<h3 class="adv27-h">Rang</h3><ol class="adv27-ladder">' +
    MERC_RANKS30.map(
      (x, i) =>
        '<li class="' +
        (i < r ? 'ok' : i === r ? 'cur' : '') +
        '"><b>' +
        x[l.gender === 'w' ? 'w' : 'm'] +
        '</b><span class="small">' +
        (x.rep ? 'Ansehen ' + x.rep : 'Anfang') +
        (x.cost ? ' · ' + advFmt27(l, x.cost) : '') +
        '</span></li>',
    ).join('') +
    '</ol><div class="adv27-rep"><span>🗡️ Können</span><div class="adv27-bar"><i style="width:' +
    (st.skill || 0) +
    '%"></i></div><b>' +
    (st.skill || 0) +
    '</b></div>' +
    advRow59(
      '🗡️',
      'Waffenübung',
      'Spieß, Schwert und Drill – einmal im Jahr.',
      btn(used('ls_drill') ? 'Erledigt' : 'Üben', 'mercDrill30()', 'secondary', used('ls_drill')),
    ) +
    advRow59(
      '⚔️',
      'Feldzug',
      'Sold, Beute und Ansehen – aber auch Gefahr.',
      btn(used('ls_zug') ? 'Erledigt' : 'Ausziehen', 'mercCampaign30()', 'secondary', used('ls_zug')),
    ) +
    (next
      ? advRow59(
          '🚩',
          'Beförderung zum ' + next[l.gender === 'w' ? 'w' : 'm'],
          (next.why ? esc(next.why) + '. ' : '') + (lock ? '<i>' + esc(lock) + '</i>' : 'Bereit!'),
          btn('Befördern lassen', 'mercPromote30()', 'primary', !!lock),
        )
      : '<p class="small">Als ' +
        mercTitle30(l) +
        ' führst du dein eigenes Regiment' +
        (st.adel ? ' – und bist für deine Verdienste geadelt.' : '. Mit Ansehen 90 adelt dich der Kaiser.') +
        '</p>')
  );
}

// --- Die Erbin ohne Land ---
const HEIR_COMP30 = 1500000;
function heirAct30(k) {
  const l = s;
  if (!advLive30(l, 'erbin') || advUsed27('er_' + k) || iRule26(l)) return;
  const st = st30a(l);
  let msg;
  if (k === 'anwalt') {
    const c = advMoney27(l, 8000);
    if (st.urteil) return;
    if (l.cash < c) return toast('Der Anwalt kostet ' + fmt(c) + '.');
    advUse27('er_' + k);
    advPay28(l, c, 'Anwalt am Reichskammergericht');
    const g = rand(7, 13);
    st.akte = clamp((st.akte || 0) + g);
    msg =
      'Dein Anwalt reicht Schriftsätze in Wetzlar ein. Der Prozess kommt voran (' + st.akte + ' von 100).';
  } else if (k === 'fuersprache') {
    advUse27('er_' + k);
    const g = rand(4, 9);
    st.gunst = clamp((st.gunst || 0) + g);
    advRep27(l, 2, 'Fürsprecher gewonnen');
    msg = 'Du gewinnst Fürsprecher bei Hof. Gunst +' + g + '.';
  } else if (k === 'hof') {
    advUse27('er_' + k);
    const v = advMoney27(l, rand(20000, 35000));
    advGet28(l, v, 'Dienst bei Hof');
    advRep27(l, 1, 'Dienst bei Hof');
    msg = 'Ein Jahr im Hofdienst bringt dir ' + fmt(v) + '.';
  } else if (k === 'bitte') {
    if (st.bitte || (l.adv27.rep || 0) < 40) return;
    advUse27('er_' + k);
    st.bitte = eraYear(l);
    st.gunst = clamp((st.gunst || 0) + 20);
    msg = 'Deine Bittschrift erreicht den Kaiser. Gunst +20.';
  } else return;
  addLog(l, '📜 ' + msg, 'Abenteuer');
  advCheck27(l);
  advModal27();
  finish(msg);
}
// Jahreswechsel: Urteil, wenn die Akte vollständig ist
function heirVerdict30(l) {
  const st = st30a(l);
  if (st.urteil || (st.akte || 0) < 100) return;
  const p = clamp(0.35 + (st.gunst || 0) / 200, 0.2, 0.9);
  if (Math.random() < p) {
    st.urteil = 'win';
    advGet28(l, advMoney27(l, HEIR_COMP30), 'Entschädigung laut Urteil');
    advRep27(l, 10, 'Prozess gewonnen');
    chronOwn28(l, '⚖️', 'Das Reichskammergericht spricht ' + l.name + ' eine hohe Entschädigung zu.');
    addLog(
      l,
      '⚖️ Urteil aus Wetzlar: Du gewinnst den Prozess und erhältst eine hohe Entschädigung. Jetzt kannst du eine Grafschaft erwerben.',
      'Abenteuer',
      'good',
    );
  } else if (!st.revision) {
    st.revision = true;
    st.akte = 40;
    addLog(
      l,
      '⚖️ Das Gericht weist deine Klage ab. Du gehst in Revision – die Akte wird neu geöffnet.',
      'Abenteuer',
      'bad',
    );
  } else {
    st.urteil = 'lost';
    advRep27(l, -5, 'Prozess verloren');
    addLog(
      l,
      '⚖️ Endgültig verloren. Jetzt bleibt nur, durch eigene Kraft eine Grafschaft zu erwerben.',
      'Abenteuer',
      'bad',
    );
  }
}
function heirBuy30(id) {
  const l = s;
  if (!advLive30(l, 'erbin') || iRule26(l)) return;
  const o = advCounties27(l).find((x) => x.t.id === id);
  if (!o) return;
  const cost = advMoney27(l, o.cost);
  if (l.cash < cost) return toast('Dafür brauchst du ' + fmt(cost) + '.');
  advPay28(l, cost, 'Kauf der ' + o.t.n);
  const h = l.hist26;
  h.terr = id;
  h.house = l.name.split(' ').slice(-1)[0];
  becomeRuler26(l, 'Du erwirbst die ' + o.t.n);
  chronOwn28(l, '🏰', l.name + ' erwirbt die ' + o.t.n + ' – die Familie herrscht wieder über ein Land.');
  advCheck27(l);
  advModal27();
  finish('Die ' + o.t.n + ' gehört dir!');
}
function advHeirHTML30(l) {
  const st = st30a(l),
    used = advUsed27;
  if (iRule26(l))
    return '<p class="adv27-venture">👑 Du herrschst wieder über ein eigenes Land – Reich und Haushalt findest du unter Reich.</p>';
  const rows = [
    [
      'anwalt',
      '⚖️',
      'Anwalt bezahlen',
      'Schriftsätze in Wetzlar (' + advFmt27(l, 8000) + '). Bei 100 fällt das Urteil.',
      !!st.urteil,
    ],
    [
      'fuersprache',
      '🤝',
      'Fürsprecher gewinnen',
      'Gunst bei Hof erhöht die Aussicht auf ein gutes Urteil.',
      false,
    ],
    ['hof', '🏰', 'Dienst bei Hof', 'Ein Jahr als Hofdame bzw. Kammerjunker – bringt Geld.', false],
    [
      'bitte',
      '✉️',
      'Bittschrift an den Kaiser',
      'Einmalig, ab Ansehen 40: Gunst +20.',
      !!st.bitte || (l.adv27.rep || 0) < 40,
    ],
  ];
  const offers = advCounties27(l);
  return (
    '<div class="adv27-rep"><span>📂 Akte</span><div class="adv27-bar"><i style="width:' +
    (st.akte || 0) +
    '%"></i></div><b>' +
    (st.akte || 0) +
    '</b></div><div class="adv27-rep"><span>🤝 Gunst</span><div class="adv27-bar"><i style="width:' +
    (st.gunst || 0) +
    '%"></i></div><b>' +
    (st.gunst || 0) +
    '</b></div>' +
    (st.urteil
      ? '<p class="small">' + (st.urteil === 'win' ? '⚖️ Prozess gewonnen.' : '⚖️ Prozess verloren.') + '</p>'
      : '') +
    rows
      .map(([k, i, n, t, off]) =>
        advRow59(
          i,
          n,
          t,
          btn(
            used('er_' + k) ? 'Erledigt' : 'Los',
            "heirAct30('" + k + "')",
            'secondary',
            off || used('er_' + k),
          ),
        ),
      )
      .join('') +
    '<h3 class="adv27-h">🏰 Grafschaft erwerben</h3>' +
    (offers.length
      ? offers
          .map((o) =>
            advRow59(
              '🏰',
              o.t.n,
              'Kaufpreis ' + advFmt27(l, o.cost),
              btn('Erwerben', "heirBuy30('" + o.t.id + "')", 'secondary', l.cash < advMoney27(l, o.cost)),
            ),
          )
          .join('')
      : '<p class="small">Im Moment ist keine Grafschaft zu haben.</p>')
  );
}

// --- Szenarien ---
ADV27.push(
  {
    id: 'kontor',
    lvl: 'mittel',
    i: '🐟',
    n: (g) => (g === 'w' ? 'Die Kauffrau der Hanse' : 'Der Kaufmann der Hanse'),
    when: '1380 · Kontor in Bergen → Hansestädte',
    who: 'Lehrjunge im Kontor, 16 Jahre',
    last: 'Brügmann',
    teaser:
      'Mit 16 kommst du als Lehrjunge ins Hansekontor in Bergen. Lerne den Handel, reise zu den Kontoren in Brügge, London und Nowgorod, werde Faktor, gründe ein eigenes Handelshaus und vertritt deine Stadt auf dem Hansetag. (Im Kontor lebten nur Männer – eine Kauffrau ist hier eine Spielregel.)',
    rep: true,
    start: (first, last, g) => ({
      hist: { birth: 1364, estate: 'burgher', terr: 'luebeck', house: '' },
      life: { name: first + ' ' + last, city: 'Bergen (Kontor)', cash: 0, age: 16, gender: g },
    }),
    setup: (l) => {
      l.cash = advMoney27(l, 5000);
      l.adv27.rep = 5;
      Object.assign(l.adv27.st, { stufe: 0, kenntnis: 5, kontore: ['bergen'] });
    },
    goals: [
      {
        id: 'haus',
        t: 'Ein eigenes Handelshaus gegründet',
        main: true,
        ok: (l) => (l.adv27.st.stufe || 0) >= 3,
      },
      { id: 'hansetag', t: 'Als Gesandte/r auf dem Hansetag', main: true, ok: (l) => !!l.adv27.st.hansetag },
      {
        id: 'kontore',
        t: 'Bonus: Alle vier Kontore bereist',
        ok: (l) => (l.adv27.st.kontore || []).length >= 4,
      },
      {
        id: 'reich',
        t: 'Bonus: Vermögen über 2 Mio. (heutiger Wert)',
        ok: (l) => l.cash >= advMoney27(l, 2e6),
      },
    ],
    limit: { age: 65 },
  },
  {
    id: 'aebtissin',
    lvl: 'mittel',
    i: '⛪',
    n: (g) => (g === 'w' ? 'Die Äbtissin' : 'Der Fürstabt'),
    when: '1470 · Reichsstift Quedlinburg bzw. Reichsabtei Corvey',
    who: 'Kind einer Adelsfamilie, 14 Jahre',
    last: 'von Lindeck',
    teaser:
      'Mit 14 trittst du in das Damenstift Quedlinburg (bzw. als Novize in die Abtei Corvey) ein. Lerne, schreibe Handschriften ab, verwalte die Güter und gewinne das Vertrauen des Konvents – bis er dich wählt und du als Fürstäbtissin (bzw. Fürstabt) ein eigenes kleines Land im Reich regierst.',
    rep: true,
    start: (first, last, g) => ({
      hist: { birth: 1456, estate: 'gentry', terr: g === 'w' ? 'quedlinburg' : 'corvey', house: '' },
      life: {
        name: first + ' ' + last,
        city: g === 'w' ? 'Quedlinburg' : 'Corvey',
        cash: 0,
        age: 14,
        gender: g,
      },
    }),
    setup: (l) => {
      l.cash = advMoney27(l, 4000);
      l.adv27.rep = 5;
      Object.assign(l.adv27.st, { gelehrt: 5, hs: 0, gueter: 0 });
      l.hist26.cl30 = { k: 'stift', y: eraYear(l) };
    },
    goals: [
      { id: 'wahl', t: 'Vom Konvent gewählt – du regierst das Stift', main: true, ok: (l) => iRule26(l) },
      { id: 'jung', t: 'Bonus: Gewählt vor dem 35. Geburtstag', ok: (l) => (l.adv27.st.wahlAge || 99) < 35 },
      { id: 'schreib', t: 'Bonus: Zehn Handschriften abgeschrieben', ok: (l) => (l.adv27.st.hs || 0) >= 10 },
    ],
    limit: { age: 60 },
  },
  {
    id: 'landsknecht',
    lvl: 'mittel',
    i: '🚩',
    n: (g) => (g === 'w' ? 'Von der Landsknechtin zur Feldherrin' : 'Vom Landsknecht zum Feldherrn'),
    when: '1515 · Herzogtum Württemberg',
    who: 'Bauernkind, 17 Jahre',
    last: 'Wanner',
    teaser:
      'Landsknechte kämpfen für Sold. Übe mit Spieß und Schwert, ziehe in Feldzüge, steige zum Hauptmann eines Fähnleins und schließlich zum Oberst eines eigenen Regiments auf. (Eine Landsknechtin ist eine Spielregel; die Feldzüge sind Spielinhalte.)',
    rep: true,
    start: (first, last, g) => ({
      hist: { birth: 1498, estate: 'peasant', terr: 'wuerttemberg', house: '' },
      life: { name: first + ' ' + last, city: 'ein Dorf bei Ulm', cash: 0, age: 17, gender: g },
    }),
    setup: (l) => {
      l.cash = advMoney27(l, 800);
      l.adv27.rep = 3;
      Object.assign(l.adv27.st, { rang: 0, skill: 10 });
    },
    goals: [
      { id: 'hauptmann', t: 'Hauptmann eines Fähnleins', main: true, ok: (l) => (l.adv27.st.rang || 0) >= 3 },
      {
        id: 'oberst',
        t: 'Oberst eines eigenen Regiments',
        main: true,
        ok: (l) => (l.adv27.st.rang || 0) >= 4,
      },
      { id: 'adel', t: 'Bonus: Für deine Verdienste geadelt', ok: (l) => !!l.adv27.st.adel },
      {
        id: 'heil',
        t: 'Bonus: Oberst mit höchstens zwei Verwundungen',
        ok: (l) => (l.adv27.st.rang || 0) >= 4 && (l.adv27.st.wunden || 0) <= 2,
      },
    ],
    limit: { age: 60 },
  },
  {
    id: 'erbin',
    lvl: 'schwer',
    i: '📜',
    n: (g) => (g === 'w' ? 'Die Erbin ohne Land' : 'Der Erbe ohne Land'),
    when: '1695 · Reichskammergericht in Wetzlar',
    who: 'Kind eines verarmten Grafenhauses, 20 Jahre',
    last: 'von Rabenau',
    teaser:
      'Deine Familie hat ihre Grafschaft verloren (die Familiengeschichte ist erfunden). Führe einen Prozess vor dem Reichskammergericht in Wetzlar, gewinne Fürsprecher, diene bei Hof und spare – bis du wieder über ein eigenes Land herrschst.',
    rep: true,
    start: (first, last, g) => ({
      hist: { birth: 1675, estate: 'gentry', terr: 'wetzlar', house: '' },
      life: { name: first + ' ' + last, city: 'Wetzlar', cash: 0, age: 20, gender: g },
    }),
    setup: (l) => {
      l.cash = advMoney27(l, 30000);
      l.adv27.rep = 10;
      Object.assign(l.adv27.st, { akte: 0, gunst: 0 });
    },
    goals: [
      { id: 'land', t: 'Wieder Herrin bzw. Herr über ein eigenes Land', main: true, ok: (l) => iRule26(l) },
      {
        id: 'urteil',
        t: 'Bonus: Prozess vor dem Reichskammergericht gewonnen',
        ok: (l) => l.adv27.st.urteil === 'win',
      },
      { id: 'jung', t: 'Bonus: Land vor dem 40. Geburtstag', ok: (l) => iRule26(l) && l.age < 40 },
    ],
    limit: { age: 65 },
  },
);

// Titel in den Abenteuern
const myTitleAdv30 = myTitle26;
myTitle26 = function (l) {
  const t = myTitleAdv30(l),
    id = l?.adv27?.id;
  if (!id || !ADV_NEW30.includes(id) || iRule26(l)) return t;
  if (id === 'kontor') return kontorTitle30(l) + (l.adv27.st.haus ? ' in ' + l.adv27.st.haus : '');
  if (id === 'landsknecht') return mercTitle30(l);
  return t;
};

// Aktionen auf der Abenteuer-Seite
const advActionsNew30 = advActionsHTML27;
advActionsHTML27 = function (l) {
  const id = l?.adv27?.id;
  const extra =
    id === 'kontor'
      ? advKontorHTML30(l)
      : id === 'aebtissin'
        ? advAbbeyHTML30(l)
        : id === 'landsknecht'
          ? advMercHTML30(l)
          : id === 'erbin'
            ? advHeirHTML30(l)
            : '';
  return extra + advActionsNew30(l);
};

// Jahreswechsel
const yearAdvanceAdv30 = yearAdvance;
yearAdvance = function (l, ...args) {
  const a = l?.adv27,
    id = a && !a.end && ADV_NEW30.includes(a.id) ? a.id : null,
    before = id ? eraYear(l) : 0;
  const r = yearAdvanceAdv30(l, ...args);
  if (!id || !l.alive || !l.adv27) return r;
  const st = l.adv27.st;
  for (let y = before + 1; y <= eraYear(l); y++) {
    if (id === 'kontor') {
      if (st.stufe === 1) advGet28(l, advMoney27(l, 12000), 'Lohn als Geselle');
      if (st.stufe === 2) advGet28(l, advMoney27(l, 35000), 'Gehalt als Faktor');
      if (st.stufe === 3) {
        advGet28(
          l,
          advMoney27(l, rand(40000, 90000) * (1 + (l.adv27.rep || 0) / 100)),
          'Gewinn des Handelshauses',
        );
        advRep27(l, 1);
      }
    }
    if (id === 'aebtissin' && !iRule26(l)) {
      if (st.gueter) advGet28(l, advMoney27(l, 5000 * st.gueter), 'Pfründe aus den Stiftsgütern');
      if (!st.vakanz && l.age >= 25 && Math.random() < 0.12) {
        st.vakanz = eraYear(l);
        addLog(
          l,
          '🔔 Die Leitung des Stifts ist gestorben. Der Konvent wählt – du kannst kandidieren!',
          'Abenteuer',
          'good',
        );
      }
    }
    if (id === 'landsknecht') {
      const rg = st.rang || 0;
      if (rg >= 3) advGet28(l, advMoney27(l, 20000 * (rg - 2)), 'Gewinn aus der Truppenwerbung');
      if (rg >= 4 && !st.adel && (l.adv27.rep || 0) >= 90) {
        st.adel = eraYear(l);
        l.hist26.estate = 'gentry';
        chronOwn28(l, '📜', 'Der Kaiser erhebt ' + l.name + ' für Verdienste im Feld in den Adelsstand.');
        addLog(l, '📜 Der Kaiser erhebt dich für deine Verdienste in den Adelsstand.', 'Abenteuer', 'good');
      }
    }
    if (id === 'erbin') heirVerdict30(l);
  }
  if (!l.adv27.end) advCheck27(l);
  return r;
};

Object.assign(INTRO_TIPS29, {
  kontor: [
    'Lerne jedes Jahr im Kontor. Ab 19 und Kenntnis 30 wirst du Geselle und darfst selbst handeln.',
    'Eine Handelsfahrt pro Jahr: Nowgorod bringt am meisten, ist aber am gefährlichsten.',
    'Als Faktor sparst du für ein eigenes Handelshaus. Mit 35 und Ansehen 60 schickt dich deine Stadt zum Hansetag.',
  ],
  aebtissin: [
    'Studium, Schreibstube und Güterverwaltung bringen Gelehrsamkeit, Ansehen und Pfründen.',
    'Ab 25 kann der Sitz frei werden. Dann wählt der Konvent – Ansehen und Gelehrsamkeit helfen.',
    'Gewählt regierst du das Stift wie jedes andere Land im Reich.',
  ],
  landsknecht: [
    'Übe jedes Jahr und ziehe in den Feldzug – das bringt Sold, Beute und Ansehen.',
    'Für Hauptmann und Oberst musst du selbst Truppen anwerben. Spare dafür.',
    'Als Oberst mit Ansehen 90 erhebt dich der Kaiser in den Adelsstand.',
  ],
  erbin: [
    'Bezahle jedes Jahr deinen Anwalt – bei 100 fällt das Urteil. Fürsprecher erhöhen die Aussicht.',
    'Der Hofdienst bringt Geld. Ab Ansehen 40 hilft eine Bittschrift an den Kaiser.',
    'Mit der Entschädigung oder Erspartem kannst du eine kleine Grafschaft erwerben.',
  ],
});
