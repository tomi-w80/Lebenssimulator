/* Version 30, Etappe 4 – Welt und Inhalte.
 *
 *  - 4a: 47 weitere Herrschaften stehen in js/41-reich-daten.js. Hier bekommen alte Spielstände die
 *        Herrschaften nachgetragen, die es im laufenden Jahr gibt.
 *  - 4b: Theologie als Studiengang und eine geistliche Laufbahn: Pfarrer/in → Abt/Äbtissin →
 *        Wahl zum Fürstbischof bzw. zur Fürstäbtissin (bis 1803). Frauen treten in ein Damenstift ein.
 *  - 4c: Ereignisse aus Europa (England, Frankreich, Spanien, Portugal, Italien, Polen, Schweden, Russland)
 *        in der Chronik.
 *  - 4e: Weitere Berufe je Epoche (Hofmaler, Alchemist, Postmeister, Eisenbahningenieur …).
 *
 * Alle Beträge sind Spielwerte in heutigen Euro; price() rechnet sie in die Währung der Epoche um. */

// --- 4a: Neue Herrschaften in alten Spielständen ---
function worldFill30(l) {
  const w = l?.hist26?.w;
  if (!w?.t) return 0;
  const y = histYear26(l);
  let n = 0;
  for (const id of activeTerrs26(y))
    if (!w.t[id]) {
      w.t[id] = newTerrState26(l, id, y);
      n++;
    }
  return n;
}
const ensureLifeWorld30 = ensureLife;
ensureLife = function (l, ...args) {
  const r = ensureLifeWorld30(l, ...args);
  try {
    if (isHist26(l)) worldFill30(l);
  } catch (e) {
    console.error(e);
  }
  return r;
};

// --- 4c: Ereignisse aus Europa (nur Chronik; Jahreszahlen der allgemein belegten Geschichte) ---
const EU_EVENTS30 = [
  {
    y: 1066,
    i: '🇬🇧',
    t: 'England: Wilhelm der Eroberer siegt bei Hastings – die Normannen herrschen über England.',
  },
  { y: 1215, i: '🇬🇧', t: 'England: Die Magna Carta begrenzt die Macht des Königs.' },
  { y: 1309, i: '🇫🇷', t: 'Frankreich: Der Papst residiert in Avignon (bis 1377).' },
  { y: 1337, to: 1453, i: '⚔️', t: 'Frankreich und England: Der Hundertjährige Krieg beginnt.' },
  { y: 1410, i: '🇵🇱', t: 'Polen-Litauen: In der Schlacht bei Tannenberg unterliegt der Deutsche Orden.' },
  { y: 1429, i: '🇫🇷', t: 'Frankreich: Jeanne d’Arc befreit Orléans.' },
  { y: 1453, i: '🏛️', t: 'Konstantinopel fällt an die Osmanen – das Byzantinische Reich endet.' },
  {
    y: 1492,
    i: '🇪🇸',
    t: 'Spanien: Granada fällt; Kolumbus erreicht im Auftrag der Katholischen Könige Amerika.',
  },
  { y: 1498, i: '🇵🇹', t: 'Portugal: Vasco da Gama erreicht auf dem Seeweg Indien.' },
  { y: 1519, i: '🇪🇸', t: 'Spanien: Magellans Flotte bricht zur ersten Weltumsegelung auf (bis 1522).' },
  { y: 1534, i: '🇬🇧', t: 'England: Mit der Suprematsakte löst sich die englische Kirche von Rom.' },
  { y: 1569, i: '🇵🇱', t: 'Polen-Litauen: Die Union von Lublin schafft einen gemeinsamen Staat.' },
  {
    y: 1572,
    i: '🇫🇷',
    t: 'Frankreich: In der Bartholomäusnacht werden in Paris Tausende Hugenotten ermordet.',
  },
  { y: 1588, i: '🇪🇸', t: 'Spanien: Die Armada scheitert vor England.' },
  { y: 1598, i: '🇫🇷', t: 'Frankreich: Das Edikt von Nantes duldet die Hugenotten.' },
  {
    y: 1649,
    i: '🇬🇧',
    t: 'England: König Karl I. wird hingerichtet; England ist für einige Jahre eine Republik.',
  },
  {
    y: 1685,
    i: '🇫🇷',
    t: 'Frankreich: Ludwig XIV. hebt das Edikt von Nantes auf; viele Hugenotten fliehen ins Reich.',
    fx: { eco: 2 },
    at: ['hessenkassel'],
  },
  { y: 1700, to: 1721, i: '🇸🇪', t: 'Schweden: Der Große Nordische Krieg beginnt.' },
  { y: 1707, i: '🇬🇧', t: 'Großbritannien: England und Schottland vereinigen sich zu einem Königreich.' },
  { y: 1755, i: '🇵🇹', t: 'Portugal: Ein Erdbeben zerstört Lissabon.' },
  { y: 1772, i: '🇵🇱', t: 'Polen: Russland, Preußen und Österreich teilen sich erstmals polnisches Land.' },
  { y: 1795, i: '🇵🇱', t: 'Polen: Mit der dritten Teilung verschwindet Polen von der Landkarte.' },
  { y: 1804, i: '🇫🇷', t: 'Frankreich: Napoleon krönt sich zum Kaiser der Franzosen.' },
  { y: 1830, i: '🇫🇷', t: 'Frankreich: Julirevolution in Paris; Belgien löst sich von den Niederlanden.' },
  { y: 1861, i: '🇮🇹', t: 'Italien: Das Königreich Italien wird ausgerufen.' },
  { y: 1917, i: '🇷🇺', t: 'Russland: Die Revolution stürzt den Zaren.' },
  { y: 1957, i: '🇪🇺', t: 'Europa: Die Römischen Verträge gründen die Europäische Wirtschaftsgemeinschaft.' },
];
HIST_EVENTS26.push(...EU_EVENTS30);
HIST_EVENTS26.sort((a, b) => a.y - b.y);

// --- 4b/4e: Studiengang und Berufe ---
STUDIES.push({
  id: 'theology',
  name: 'Theologie',
  icon: '✝️',
  years: 5,
  desc: 'Bibel, Kirchengeschichte, Glaubenslehre und Predigt',
  min: 55,
});
ACADEMIC_TRACKS.theology = {
  name: 'Theologie',
  degree: 'Theologischer Abschluss',
  years: [
    ['Alte Sprachen (Latein, Griechisch, Hebräisch)', 'Einführung in die Bibel', 'Philosophie'],
    ['Altes Testament', 'Neues Testament', 'Kirchengeschichte'],
    ['Glaubenslehre', 'Ethik', 'Seelsorge'],
    ['Predigtlehre', 'Kirchenrecht', 'Praktikum in einer Gemeinde'],
    ['Abschlussarbeit', 'Probepredigt', 'Abschlussprüfung'],
  ],
  questions: [
    [
      'Wie bereitest du eine Predigt vor?',
      ['Den Bibeltext genau lesen und auf die Gemeinde beziehen', 'Nur Witze sammeln', 'Gar nicht'],
      0,
    ],
    [
      'Was gehört zur Seelsorge?',
      ['Niemandem zuhören', 'Menschen in schweren Zeiten begleiten', 'Nur Gebühren eintreiben'],
      1,
    ],
  ],
};
const JOBS30 = [
  ['pastor30', 'Pfarrer/in', '⛪', 32000, ['theology'], ['Vikar/in', 'Pfarrer/in', 'Dekan/in'], 1000, 2100],
  [
    'courtpainter30',
    'Hofmaler/in',
    '🎨',
    30000,
    [],
    ['Malergeselle/-gesellin', 'Hofmaler/in', 'Erste/r Hofmaler/in'],
    1400,
    1918,
  ],
  [
    'alchemist30',
    'Alchemist/in',
    '⚗️',
    22000,
    [],
    ['Laborant/in', 'Alchemist/in', 'Hofalchemist/in'],
    1400,
    1750,
  ],
  [
    'postmaster30',
    'Postmeister/in',
    '📯',
    28000,
    [],
    ['Postschreiber/in', 'Postmeister/in', 'Oberpostmeister/in'],
    1600,
    1918,
  ],
  [
    'railengineer30',
    'Eisenbahningenieur/in',
    '🛤️',
    42000,
    ['engineering'],
    ['Bauführer/in', 'Eisenbahningenieur/in', 'Oberbaurat/Oberbaurätin'],
    1835,
    1990,
  ],
  ['miner30', 'Bergmann/Bergfrau', '⛏️', 20000, [], ['Hauer/in', 'Steiger/in', 'Obersteiger/in'], 1000, 1990],
  [
    'courtmusician30',
    'Hofmusiker/in',
    '🎻',
    26000,
    [],
    ['Musikant/in', 'Hofmusiker/in', 'Hofkapellmeister/in'],
    1500,
    1918,
  ],
  [
    'bellfounder30',
    'Glockengießer/in',
    '🔔',
    24000,
    [],
    ['Geselle/Gesellin', 'Glockengießer/in', 'Glockengießermeister/in'],
    1100,
    1950,
  ],
];
HISTORIC_JOBS.push(...JOBS30);

// --- 4b: Geistliche Laufbahn ---
const CLERGY30 = {
  stift: { m: 'Mönch', w: 'Stiftsdame' },
  abt: { m: 'Abt', w: 'Äbtissin' },
  fuerst: { m: 'Fürstbischof', w: 'Fürstäbtissin' },
};
const MONASTERIES30 = ['St. Marien', 'St. Michael', 'St. Peter', 'Heilig Kreuz', 'St. Georg', 'St. Johannes'];
const ABBOT_INCOME30 = 45000;
const STIFT_FEE30 = 15000; // Einkauf in ein Damenstift
const cl30 = (l) => l?.hist26?.cl30 || null;
const clergyEra30 = (l) => isHist26(l) && histYear26(l) < 1803;
const isPriest30 = (l) => l?.job?.id === 'pastor30';
// Klöster und Fürstbistümer: vor der Reformation überall, danach nur in katholischen Ländern.
const clergyCatholic30 = (l) => {
  const c = myConf26(l);
  return !c || c === 'kath';
};
function clergyTitle30(l) {
  const c = cl30(l);
  if (!c) return '';
  const g = l.gender === 'w' ? 'w' : 'm';
  if (c.k === 'abt') return CLERGY30.abt[g] + ' von ' + c.n;
  if (c.k === 'stift') return CLERGY30.stift[g];
  return '';
}
function stiftLock30(l) {
  if (l.gender !== 'w') return 'Für Frauen';
  if (cl30(l)) return 'Du gehörst schon dem geistlichen Stand an';
  if (!clergyEra30(l)) return 'Nur bis 1803';
  if (l.married) return 'Nur unverheiratet';
  if (l.age < 16) return 'Ab 16 Jahren';
  if (!['gentry', 'heir', 'ruler'].includes(l.hist26.estate) && l.cash < price(l, STIFT_FEE30))
    return 'Ohne Adel braucht es eine Mitgift von ' + fmt(price(l, STIFT_FEE30));
  return '';
}
function abbotLock30(l) {
  const c = cl30(l);
  if (!clergyEra30(l)) return 'Nur bis 1803';
  if (!clergyCatholic30(l)) return 'In evangelischen Ländern gibt es keine Klöster mehr';
  if (c && c.k !== 'stift') return 'Schon erreicht';
  if (l.gender === 'w' ? c?.k !== 'stift' : !(isPriest30(l) && (l.job.level || 0) >= 1))
    return l.gender === 'w' ? 'Erst in ein Damenstift eintreten' : 'Erst Pfarrer werden';
  if (l.married) return 'Nur unverheiratet';
  if (l.age < 30) return 'Ab 30 Jahren';
  if ((l.edu ?? 50) < 55) return 'Bildung mindestens 55';
  if (s.used?.abbot30) return 'Der Konvent wählt erst nächstes Jahr wieder';
  return '';
}
// Wahlorte: Hochstifte (Männer) bzw. Damenstifte (Frauen), die es im Spieljahr gibt.
function seesOf30(l) {
  const y = histYear26(l),
    w = l.gender === 'w';
  return activeTerrs26(y)
    .map((id) => terrAt26(id, y))
    .filter((t) => {
      if (!t || !l.hist26.w.t[t.id] || l.hist26.w.t[t.id].r?.me) return false;
      const d = HIST_DEF26[t.id];
      if (w) return t.t === 'abbey' && !!d.o.fem;
      if (!['bishopric', 'archbishopric'].includes(t.t) && !(t.t === 'abbey' && !d.o.fem)) return false;
      const c = confOf26(l, t.id);
      return !c || c === 'kath';
    })
    .sort((a, b) => a.w - b.w);
}
function electLock30(l) {
  const c = cl30(l);
  if (!clergyEra30(l)) return 'Nur bis 1803';
  if (c?.k !== 'abt') return l.gender === 'w' ? 'Erst Äbtissin werden' : 'Erst Abt werden';
  if (iRule26(l)) return 'Du regierst schon';
  if (l.married) return 'Nur unverheiratet';
  if (s.used?.elect30) return 'Nur eine Wahl pro Jahr';
  return '';
}
const electChance30 = (l, t) =>
  clamp(
    0.18 +
      ((l.edu ?? 50) - 50) / 160 +
      (['gentry', 'heir', 'ruler'].includes(l.hist26.estate) ? 0.12 : 0) +
      ((l.hist26.cl30?.y ? histYear26(l) - l.hist26.cl30.y : 0) >= 5 ? 0.08 : 0) -
      t.w / 220,
    0.05,
    0.75,
  );
const giftCost30 = (l, t) => price(l, 20000 + t.w * 2500);

function joinStift30() {
  const l = s;
  if (stiftLock30(l)) return;
  if (!['gentry', 'heir', 'ruler'].includes(l.hist26.estate)) {
    const fee = price(l, STIFT_FEE30);
    l.cash = round2(l.cash - fee);
    (l.yearFinance ||= []).push({ label: 'Einkauf ins Damenstift', value: -fee });
  }
  l.hist26.cl30 = { k: 'stift', y: histYear26(l) };
  chron26(l, '⛪', l.name + ' tritt in ein Damenstift ein.', true);
  clergyModal30();
  finish('Du bist jetzt Stiftsdame.');
}
function becomeAbbot30() {
  const l = s;
  if (abbotLock30(l)) return;
  (s.used ||= {}).abbot30 = true;
  const p = clamp(0.35 + ((l.edu ?? 50) - 55) / 120 + (l.job?.level >= 2 ? 0.15 : 0), 0.2, 0.85);
  if (Math.random() >= p) {
    addLog(l, '⛪ Der Konvent wählt dieses Jahr jemand anderen. Versuch es nächstes Jahr wieder.', 'Beruf');
    clergyModal30();
    return finish('Nicht gewählt – nächstes Jahr wieder.');
  }
  const n = 'Kloster ' + pick(MONASTERIES30);
  l.hist26.cl30 = { k: 'abt', n, y: histYear26(l) };
  const t = CLERGY30.abt[l.gender === 'w' ? 'w' : 'm'];
  chron26(l, '⛪', l.name + ' wird ' + t + ' von ' + n + '.', true);
  clergyModal30();
  finish('Du bist jetzt ' + t + ' von ' + n + '!');
}
function standElection30(id, gift) {
  const l = s,
    t = seesOf30(l).find((x) => x.id === id);
  if (!t || electLock30(l)) return;
  (s.used ||= {}).elect30 = true;
  let p = electChance30(l, t);
  if (gift) {
    const c = giftCost30(l, t);
    if (l.cash < c) return toast('Dafür brauchst du ' + fmt(c) + '.');
    l.cash = round2(l.cash - c);
    (l.yearFinance ||= []).push({ label: 'Geschenke an das Kapitel', value: -c });
    p = clamp(p + 0.2, 0.05, 0.9);
  }
  const g = l.gender === 'w' ? 'w' : 'm',
    body = g === 'w' ? 'Der Konvent der Stiftsdamen' : 'Das Domkapitel';
  if (Math.random() >= p) {
    const other = pick(HIST_NAMES26[g]);
    chron26(l, '🗳️', body + ' von ' + shortName26(t.n) + ' wählt ' + other + ' statt ' + l.name + '.', true);
    clergyModal30();
    return finish('Nicht gewählt. Vielleicht klappt es nächstes Jahr anderswo.');
  }
  const h = l.hist26,
    old = rulerOf26(l, id);
  h.terr = id;
  h.cl30 = { ...h.cl30, k: 'fuerst', see: id, y: histYear26(l) };
  if (l.job?.id === 'pastor30') l.job = null;
  becomeRuler26(
    l,
    body + ' von ' + shortName26(t.n) + ' wählt dich' + (old ? ' als Nachfolge von ' + old.name : ''),
  );
  closeModal();
  render();
  toast('Du regierst jetzt ' + t.n + '!');
}

function clergyModal30() {
  const l = s,
    c = cl30(l),
    g = l.gender === 'w' ? 'w' : 'm',
    y = histYear26(l);
  const step = (icon, title, text, lock, action, label, done) =>
    '<div class="army30-row"><b>' +
    icon +
    ' ' +
    esc(title) +
    (done ? ' ✓' : '') +
    '</b><span class="small">' +
    text +
    (lock && !done ? ' <i>' + esc(lock) + '</i>' : '') +
    '</span>' +
    (done || !action ? '' : '<div class="button-row">' + btn(label, action, 'primary', !!lock) + '</div>') +
    '</div>';
  let html =
    '<p class="small">' +
    (clergyEra30(l)
      ? 'Bis 1803 regieren geistliche Fürsten eigene Länder im Reich. Ihr Amt ist nicht erblich – das Domkapitel oder der Konvent wählt.' +
        (y >= 1517
          ? ' Nach der Reformation gibt es Klöster und Fürstbistümer nur noch in katholischen Ländern.'
          : '')
      : 'Seit 1803 gibt es keine geistlichen Fürstentümer mehr. Die Laufbahn führt über das Pfarramt zum Dekan.') +
    '</p>';
  if (g === 'm')
    html += step(
      '⛪',
      'Pfarrer',
      'Theologie studieren, dann als Vikar beginnen und Pfarrer werden (Beruf „Pfarrer/in“).',
      isPriest30(l) ? ((l.job.level || 0) >= 1 ? '' : 'Noch Vikar') : 'Noch kein Pfarramt',
      null,
      '',
      isPriest30(l) && (l.job.level || 0) >= 1,
    );
  else
    html += step(
      '⛪',
      'Stiftsdame',
      'Unverheiratete Frauen – meist aus dem Adel – leben in einem Damenstift und lernen dort.',
      stiftLock30(l),
      'joinStift30()',
      'In ein Damenstift eintreten',
      !!c,
    );
  html += step(
    '🕯️',
    CLERGY30.abt[g],
    'Ab 30, unverheiratet, Bildung 55. Der Konvent wählt; ein Kloster bringt jedes Jahr Einkünfte von etwa ' +
      fmt(price(l, ABBOT_INCOME30)) +
      '.',
    abbotLock30(l),
    'becomeAbbot30()',
    'Zur Wahl stellen',
    c?.k === 'abt' || c?.k === 'fuerst',
  );
  if (c?.k === 'fuerst')
    html += step(
      '👑',
      CLERGY30.fuerst[g],
      'Du regierst ' + esc(terrAt26(c.see, y)?.n || '') + '.',
      '',
      null,
      '',
      true,
    );
  else {
    const lock = electLock30(l),
      sees = clergyEra30(l) ? seesOf30(l) : [];
    html +=
      '<h3>👑 ' +
      (g === 'w' ? 'Wahl zur Fürstäbtissin' : 'Wahl zum Fürstbischof') +
      '</h3><p class="small">Wird ein Sitz frei, kannst du kandidieren. Geschenke an das Kapitel erhöhen die Aussicht.' +
      (lock ? ' <i>' + esc(lock) + '</i>' : '') +
      '</p>' +
      (sees.length
        ? sees
            .slice(0, 6)
            .map(
              (t) =>
                '<div class="army30-row"><b>' +
                esc(t.n) +
                '</b><span class="small">Aussicht etwa ' +
                Math.round(electChance30(l, t) * 100) +
                ' % · mit Geschenken ' +
                Math.round(clamp(electChance30(l, t) + 0.2, 0.05, 0.9) * 100) +
                ' % (' +
                fmt(giftCost30(l, t)) +
                ')</span><div class="button-row">' +
                btn('Kandidieren', "standElection30('" + t.id + "')", 'secondary', !!lock) +
                btn('Mit Geschenken', "standElection30('" + t.id + "',true)", 'secondary', !!lock) +
                '</div></div>',
            )
            .join('')
        : '<p class="small">In diesem Jahr gibt es keinen passenden Sitz.</p>');
  }
  modal(
    '⛪ Geistlicher Stand',
    html + '<div class="button-row">' + btn('Schließen', 'closeModal()', 'secondary') + '</div>',
  );
}

// Titel: Abt/Äbtissin bzw. Stiftsdame, solange man nicht selbst regiert
const myTitleClergy30 = myTitle26;
myTitle26 = function (l) {
  const t = myTitleClergy30(l);
  if (!l?.hist26 || iRule26(l) || !cl30(l) || cl30(l).k === 'fuerst') return t;
  return clergyTitle30(l) || t;
};

// Jahreswechsel: Einkünfte des Klosters
const yearAdvanceClergy30 = yearAdvance;
yearAdvance = function (l, ...args) {
  const before = l?.hist26 ? eraYear(l) : 0;
  const r = yearAdvanceClergy30(l, ...args);
  try {
    const c = cl30(l);
    if (l?.alive && c?.k === 'abt' && clergyEra30(l))
      for (let y = before + 1; y <= eraYear(l); y++) {
        const v = round2(price(l, ABBOT_INCOME30 * (0.85 + Math.random() * 0.3)));
        l.cash = round2(l.cash + v);
        (l.yearFinance ||= []).push({ label: 'Einkünfte von ' + c.n, value: v });
      }
  } catch (e) {
    console.error(e);
  }
  return r;
};

// Im Reich: Gruppe „Geistlicher Stand“ für alle, die den Weg gehen können
const realmViewClergy30 = realmView26;
realmView26 = function () {
  const html = realmViewClergy30();
  const l = s;
  if (!isHist26(l)) return html;
  const c = cl30(l),
    show =
      c ||
      isPriest30(l) ||
      l.degrees?.some((d) => (d.id || d) === 'theology') ||
      (l.gender === 'w' && !l.married && clergyEra30(l) && l.age >= 14);
  if (!show || c?.k === 'fuerst') return html;
  const g = l.gender === 'w' ? 'w' : 'm',
    desc = c
      ? clergyTitle30(l) +
        (c.k === 'abt' && clergyEra30(l)
          ? (g === 'w' ? ' · Wahl zur ' : ' · Wahl zum ') + CLERGY30.fuerst[g] + ' möglich'
          : '')
      : isPriest30(l)
        ? 'Pfarramt → ' + CLERGY30.abt[g] + ' → ' + CLERGY30.fuerst[g]
        : g === 'w'
          ? 'Damenstift → Äbtissin → Fürstäbtissin'
          : 'Theologie → Pfarrer → Abt → Fürstbischof';
  const group = simpleGroup(
      'Geistlicher Stand',
      simpleItem('⛪', 'Geistliche Laufbahn', desc, 'clergyModal30()'),
    ),
    at = html.indexOf('<section class="simple-group"><h2>Staatenwelt');
  return at > 0 ? html.slice(0, at) + group + html.slice(at) : html + group;
};
