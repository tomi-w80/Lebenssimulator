/* Version 29.2 – Krönung als Spielmoment, Rangliste der großen Häuser und Heiratsberater.
 *
 * Krönung: Nach gewonnener Königswahl („Krönung feiern“) und nach dem Ausrufen eines eigenen Kaiserreichs folgt
 * eine Szene in drei Runden – Gäste, Zeremonie, Fest. Jede Entscheidung kostet Geld und bringt Glanz,
 * Beziehungen oder zufriedene Untertanen. Bezahlt wird erst am Ende: die Königswahl-Krönung aus dem
 * Privatvermögen (wie bisher), das eigene Kaiserreich aus der Staatskasse.
 *
 * Rangliste: alle erblichen Häuser nach Macht (Gewicht ihrer Länder, Rang, Kurstimmen, Kaiserwürde).
 * Zustand: l.hist26.rank292 = { best, y } (bester eigener Platz und Jahr).
 *
 * Heiratsberater: schlägt für jedes ledige Kind ab 16 die besten Partien aus anderen Herrscherhäusern vor und
 * zeigt, ob die Heirat Länder vereint. Der Antrag läuft über das bestehende Heiratsbündnis der Diplomatie.
 */

// --- Krönung als Spielmoment ---
const CROWN292 = {
  guests: [
    {
      label: 'Alle Reichsfürsten und Gesandte aus ganz Europa',
      desc: 'Teuer – aber jedes Haus fühlt sich geehrt',
      cost: 120000,
      glanz: 35,
      line: 'Der Saal ist voller Fürsten, Gesandter und Bischöfe aus ganz Europa.',
      fx: (c) => (c.relAll = 4),
    },
    {
      label: 'Verbündete, Familie und die Kurfürsten',
      desc: 'Ein würdiger Kreis, nicht zu teuer',
      cost: 50000,
      glanz: 22,
      line: 'Deine Verbündeten und die Kurfürsten sind gekommen – man feiert unter Freunden.',
      fx: (c) => (c.relAllies = 8),
    },
    {
      label: 'Nur der engste Hof',
      desc: 'Sparsam, aber wenig Eindruck',
      cost: 0,
      glanz: 8,
      line: 'Nur der engste Hof ist dabei. Draußen fragt man sich, ob das eine Krönung sein soll.',
    },
  ],
  rite: {
    hrr: [
      {
        label: 'Nach altem Brauch: Salbung, Krone, Zepter und Reichsapfel',
        desc: 'Die Kurfürsten schätzen die Tradition',
        cost: 0,
        glanz: 25,
        line: 'Der Erzbischof salbt dich, die Reichskrone wird dir aufgesetzt. Die Kurfürsten nicken zufrieden.',
        fx: (c) => (c.relElectors = 6),
      },
      {
        label: 'Eine neue, prunkvolle Krone anfertigen lassen',
        desc: 'Großer Auftritt – wenn alles klappt',
        cost: 150000,
        glanz: 35,
        risky: true,
        line: 'Die neue Krone funkelt im Kerzenlicht – ein Raunen geht durch den Dom.',
        bad: 'Die neue Krone ist zu groß und rutscht dir über die Stirn. Einige Gäste verkneifen sich ein Lachen.',
      },
      {
        label: 'Schlicht und fromm, mit einer großen Messe',
        desc: 'Die Kirche ist dir dankbar',
        cost: 20000,
        glanz: 18,
        line: 'Eine feierliche Messe, Chorgesang, Weihrauch – die Bischöfe sind gerührt.',
        fx: (c) => (c.relChurch = 6),
      },
    ],
    emp: [
      {
        label: 'Du setzt dir die Krone selbst auf',
        desc: 'Ein Zeichen der Macht – die Kirche ist verstimmt',
        cost: 0,
        glanz: 30,
        line: 'Du nimmst die Krone vom Kissen und setzt sie dir selbst auf. Ein Augenblick, den keiner vergisst.',
        fx: (c) => (c.relChurch = -5),
      },
      {
        label: 'Krönung durch den Bischof deiner Residenz',
        desc: 'Würdig und nach altem Vorbild',
        cost: 20000,
        glanz: 22,
        line: 'Der Bischof salbt und krönt dich unter dem Jubel deines Hofes.',
        fx: (c) => (c.relChurch = 4),
      },
      {
        label: 'Gemeinsame Krönung mit deiner Familie',
        desc: 'Auch Gemahlin bzw. Gemahl und Thronfolger stehen im Mittelpunkt',
        cost: 40000,
        glanz: 25,
        line: 'Neben dir wird auch deine Familie geehrt – ein Bild, das die Maler festhalten.',
        fx: (c) => (c.family = 8),
      },
    ],
  },
  feast: [
    {
      label: 'Ochsen am Spieß, Wein und Brot für das Volk',
      desc: 'Die Untertanen feiern mit (+4 Zufriedenheit in deinen Ländern)',
      cost: 60000,
      glanz: 20,
      line: 'Auf dem Marktplatz drehen sich Ochsen am Spieß, aus dem Brunnen fließt Wein.',
      fx: (c) => (c.sat = 4),
    },
    {
      label: 'Gnadenerlass: ein Jahr weniger Abgaben',
      desc: 'Kostet Steuereinnahmen, bringt viel Zufriedenheit (+7)',
      tax: true,
      glanz: 15,
      line: 'Ein Herold verkündet: Ein Jahr lang werden die Abgaben gesenkt. Die Menschen jubeln.',
      fx: (c) => (c.sat = 7),
    },
    {
      label: 'Ein Turnier zu Ehren der Krönung',
      desc: 'Ritter aus dem ganzen Reich treten an',
      cost: 40000,
      glanz: 18,
      line: 'Drei Tage lang reiten die besten Ritter des Reichs in den Schranken.',
      fx: (c) => (c.rep = 3),
    },
    {
      label: 'Ein Dankgottesdienst, kein großes Fest',
      desc: 'Bescheiden und kostenlos',
      cost: 0,
      glanz: 5,
      line: 'Nach dem Dankgottesdienst geht jeder still nach Hause.',
    },
  ],
};
// Für den Gnadenerlass: 10 % der Jahreseinnahmen aller eigenen Länder
function crownTaxCost292(l) {
  const year = eraYear(l);
  return Math.round(
    myLands26(l).reduce((n, id) => {
      const t = terrAt26(id, histYear26(l)),
        st = l.hist26.w.t[id];
      return n + (t && st ? terrIncome26(st, t, year) : 0);
    }, 0) * 0.1,
  );
}
// Kosten in Grundwerten: Königswahl-Krönung privat wie bisher, eigenes Kaiserreich als Anteil der Jahreseinnahmen
// (Kosten 100 000 = 10 % der Einnahmen aller eigenen Länder)
const crownOptCost292 = (l, o, kind) =>
  o.tax
    ? crownTaxCost292(l)
    : kind === 'emp'
      ? Math.round((crownTaxCost292(l) * 10 * (o.cost || 0)) / 1e6)
      : o.cost || 0;
// Wer bezahlt: Königswahl-Krönung privat, eigenes Kaiserreich aus der Staatskasse (beides in Grundwerten)
function crownCanPay292(l, c, base, tax) {
  if (c.kind === 'hrr' && !tax) return l.cash >= price(l, c.fixed + c.spent + base);
  const main = mainState60(l);
  return !!main && main.tr >= (c.kind === 'emp' ? c.spent : 0) + c.taxSpent + base;
}
function crownRound292(c) {
  const l = s,
    list = c.round === 1 ? CROWN292.guests : c.round === 2 ? CROWN292.rite[c.kind] : CROWN292.feast,
    prompts = [
      'Wen lädst du zur Krönung ein?',
      c.kind === 'hrr' ? 'Wie soll die Zeremonie im Dom ablaufen?' : 'Wie soll die Krönung ablaufen?',
      'Und wie feiert dein Reich?',
    ];
  c.list = list;
  c.prompt = prompts[c.round - 1];
  c.opts = list.map((o) => {
    const base = crownOptCost292(l, o, c.kind),
      money = c.kind === 'hrr' && !o.tax ? fmt(price(l, base)) : money26(base);
    return {
      label: o.label,
      desc:
        o.desc + (base ? ' · ' + money + (o.tax || c.kind === 'emp' ? ' Staatskasse' : '') : ' · kostenlos'),
      off: !crownCanPay292(l, c, base, !!o.tax),
    };
  });
}
function crownScene292(kind) {
  const l = s;
  if (!isHist26(l) || typeof m29Start !== 'function') return false;
  const y = histYear26(l),
    place =
      kind === 'hrr'
        ? y < 1562
          ? 'im Dom zu Aachen'
          : 'im Dom zu Frankfurt am Main'
        : 'in ' + (typeof resCity28 === 'function' ? resCity28(l) : 'deiner Residenz');
  m29Start({
    k: 'kroenung292',
    kind,
    place,
    title: kind === 'hrr' ? 'Krönung ' + place : 'Krönung zum ' + myTitle26(l),
    icon: '👑',
    logType: 'Herrschaft',
    sub:
      kind === 'hrr'
        ? 'Gäste, Zeremonie und Fest – deine Entscheidungen bestimmen, wie sehr man sich an diesen Tag erinnert.'
        : 'Dein Kaiserreich ist ausgerufen. Jetzt folgt das Krönungsfest – bezahlt aus der Staatskasse.',
    fixed: kind === 'hrr' ? 250000 : 0,
    spent: 0,
    taxSpent: 0,
    picks: [],
    setup(c) {
      c.meter = { label: 'Glanz der Krönung', v: 10 };
      crownRound292(c);
    },
    pick(c, i) {
      const o = c.list[i];
      let g = o.glanz;
      if (o.tax) c.taxSpent += crownTaxCost292(l);
      else c.spent += crownOptCost292(l, o, c.kind);
      if (o.risky && Math.random() < 0.25) {
        g = 15;
        m29Line(c, o.bad, 'bad');
      } else m29Line(c, o.line, 'good');
      o.fx?.(c);
      c.picks.push(o.label);
      c.meter.v = clamp(c.meter.v + g);
      c.round++;
      if (c.round <= c.rounds) crownRound292(c);
    },
    end(c) {
      const v = c.meter.v,
        [icon, text, tone] =
          v >= 85
            ? ['🌟', 'Eine Krönung, über die man noch in hundert Jahren spricht!', 'good']
            : v >= 60
              ? ['👑', 'Eine prächtige Krönung – das Reich ist beeindruckt.', 'good']
              : v >= 35
                ? ['👑', 'Eine würdige Krönung.', 'good']
                : ['🕯️', 'Eine bescheidene Krönung. Man hätte mehr erwartet.', null];
      c.glanzText = text;
      m29Done(c, icon, text + ' (Glanz ' + Math.round(v) + ')', tone);
    },
    book(c) {
      crownBook292(l, c);
    },
  });
  return true;
}
function crownRel292(l, test, d) {
  const y = histYear26(l),
    mine = myLands26(l);
  for (const [id, st] of Object.entries(l.hist26.w.t)) {
    if (mine.includes(id) || !st) continue;
    const t = terrAt26(id, y);
    if (t && test(t, st)) st.rel = clamp((st.rel ?? 0) + d, -100, 100);
  }
}
function crownBook292(l, c) {
  const h = l.hist26,
    y = histYear26(l),
    v = Math.round(c.meter.v),
    main = mainState60(l);
  if (c.kind === 'hrr') {
    const e = h.w.emp;
    l.cash = round2(l.cash - price(l, c.fixed + c.spent));
    if (main && c.taxSpent) main.tr = Math.round(main.tr - c.taxSpent);
    if (e) {
      e.crowned = true;
      e.rep = clamp((e.rep ?? 50) + 4 + Math.round(v / 12));
    }
    chron26(
      l,
      '👑',
      'Krönung ' +
        c.place +
        (y < 1508 ? '; die Kaiserkrönung ist im Spiel damit zusammengefasst' : '') +
        '. Du bist ' +
        emperorTitle26(l, l.gender) +
        '. ' +
        c.glanzText,
      true,
    );
  } else {
    if (main) main.tr = Math.round(main.tr - c.spent - c.taxSpent);
    chronOwn28(l, '👑', 'Krönungsfest ' + c.place + ': ' + c.glanzText);
  }
  if (c.relAll) crownRel292(l, (t) => hereditary26(t), c.relAll);
  if (c.relAllies) crownRel292(l, (t, st) => st.rel >= 40 || isElector26(t.id, y), c.relAllies);
  if (c.relElectors) crownRel292(l, (t) => isElector26(t.id, y), c.relElectors);
  if (c.relChurch) crownRel292(l, (t) => typeOf26(t).group === 'church', c.relChurch);
  if (c.sat)
    for (const id of myLands26(l)) {
      const st = h.w.t[id];
      if (st) st.sat = clamp(st.sat + c.sat);
    }
  if (c.family)
    for (const p of l.family.filter((p) => p.alive && ['partner', 'child'].includes(p.role)))
      p.relation = clamp((p.relation ?? 50) + c.family);
  if (Number.isFinite(l.rep)) l.rep = clamp(l.rep + Math.round(v / 20) + (c.rep || 0));
  changeStat('happy', Math.round(v / 10));
  advRep60(l, Math.round(v / 15), 'Krönung');
}
// Die Szene zeigt Flagge und Wappen
const m29ShowCrown292 = m29Show;
m29Show = function () {
  const r = m29ShowCrown292();
  const c = MOMENT29.cur;
  if (c?.k !== 'kroenung292' || typeof $ !== 'function') return r;
  const d = $('#dialogs'),
    f = myFlag292(s),
    a = myArms292(s);
  if (!d?.innerHTML || (!f && !a)) return r;
  d.innerHTML = d.innerHTML.replace(
    '<span class="pill green">Spielmoment</span>',
    '<span class="pill green">Spielmoment</span><span class="crown292-flag" style="margin-left:auto;display:flex;gap:6px;align-items:center">' +
      (f ? flagSVG292(f, 42, { l: s }) : '') +
      (a ? armsSVG29(a, 32) : '') +
      '</span>',
  );
  return r;
};
// „Krönung feiern“ nach gewonnener Wahl: jetzt als Szene. coronation26(true) krönt sofort (wie bisher).
const coronationQuick292 = coronation26;
coronation26 = function (quick) {
  if (quick === true) return coronationQuick292();
  const e = s?.hist26?.w?.emp;
  if (!e || !myCrown26(s) || e.crowned) return;
  const cost = price(s, 250000);
  if (s.cash < cost) return toast('Die Krönungsfeier kostet ' + fmt(cost) + ' aus deinem Privatvermögen.');
  if (!crownScene292('hrr')) return coronationQuick292();
};
// Eigenes Kaiserreich: nach dem Ausrufen folgt das Krönungsfest
const empProclaimBase292 = empProclaim29;
empProclaim29 = function (value) {
  const before = !!s?.hist26?.emp29;
  const r = empProclaimBase292(value);
  if (!before && s?.hist26?.emp29) crownScene292('emp');
  return r;
};

// --- Rangliste der großen Häuser ---
function houseRanking292(l = s) {
  if (!isHist26(l)) return [];
  const h = l.hist26,
    y = histYear26(l),
    mine = myLands26(l),
    emp = h.w.emp,
    by = {};
  for (const [id, st] of Object.entries(h.w.t)) {
    const t = terrAt26(id, y);
    if (!t || !st || !hereditary26(t)) continue;
    const ru = rulerOf26(l, id),
      own = mine.includes(id) || ru?.me || ru?.fam,
      house = own ? h.house || l.name.split(' ').slice(-1)[0] : ru?.house;
    if (!house) continue;
    const e = (by[house] ||= {
      house,
      own: false,
      lands: [],
      w: 0,
      tr: 0,
      kings: 0,
      electors: 0,
      top: 0,
      emperor: false,
    });
    e.own ||= !!own;
    e.lands.push(id);
    e.w += t.w || 0;
    e.tr += Math.max(0, st.tr || 0);
    if (t.t === 'kingdom' || t.t === 'empire') e.kings++;
    if (isElector26(id, y)) e.electors++;
    e.top = Math.max(e.top, terrRank26(id, y));
  }
  if (emp?.h && by[emp.h]) by[emp.h].emperor = true;
  if (amEmperor26(l) && h.house && by[h.house]) by[h.house].emperor = true;
  if (h.emp29 && h.house && by[h.house]) by[h.house].empire = true;
  return Object.values(by)
    .map((e) => ({
      ...e,
      score: Math.round(
        e.w +
          e.kings * 25 +
          e.electors * 12 +
          (e.emperor ? 45 : 0) +
          (e.empire ? 20 : 0) +
          e.lands.length * 4,
      ),
    }))
    .sort((a, b) => b.score - a.score || a.house.localeCompare(b.house))
    .map((e, i) => ({ ...e, place: i + 1 }));
}
const ownRank292 = (l = s) => houseRanking292(l).find((e) => e.own) || null;
function rankDesc292(e) {
  const y = histYear26(s);
  return [
    e.lands.length === 1 ? shortName26(terrAt26(e.lands[0], y)?.n || '') : e.lands.length + ' Länder',
    e.emperor ? 'Kaiserwürde' : '',
    e.empire ? 'eigenes Kaiserreich' : '',
    e.kings ? e.kings + (e.kings === 1 ? ' Königreich' : ' Königreiche') : '',
    e.electors ? e.electors + (e.electors === 1 ? ' Kurstimme' : ' Kurstimmen') : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
function rankingModal292() {
  if (!isHist26(s)) return toast('Die Rangliste gibt es im historischen Modus.');
  const list = houseRanking292(s),
    me = list.find((e) => e.own),
    best = s.hist26.rank292,
    top = list.slice(0, 20),
    row = (e) =>
      simpleItem(
        armsSVG29(houseArms292(e.house, s), 30),
        e.place + '. ' + houseLabel26(e.house) + (e.own ? ' (dein Haus)' : ''),
        rankDesc292(e),
        "rankHouseModal292('" + String(e.house).replace(/'/g, '') + "')",
        false,
        e.score + ' P.',
      );
  modal(
    '🏆 Rangliste der großen Häuser',
    '<p class="small">Gewertet werden alle erblichen Häuser: Größe und Gewicht ihrer Länder, Königreiche, Kurstimmen und die Kaiserwürde. Punkte sind Spielwerte.</p>' +
      (me
        ? '<p><b>Dein Haus: Platz ' +
          me.place +
          ' von ' +
          list.length +
          '</b>' +
          (best?.best
            ? '<br><span class="small">Bester Platz bisher: ' + best.best + ' (' + best.y + ')</span>'
            : '') +
          '</p>'
        : '<p class="small">Dein Haus regiert derzeit kein Land und steht deshalb nicht in der Rangliste.</p>') +
      '<div class="simple-list">' +
      top.map(row).join('') +
      (me && me.place > top.length ? '<p class="small">…</p>' + row(me) : '') +
      '</div><div class="button-row">' +
      btn('Schließen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
function rankHouseModal292(house) {
  const e = houseRanking292(s).find((x) => String(x.house).replace(/'/g, '') === house);
  if (!e) return rankingModal292();
  const y = histYear26(s);
  modal(
    houseLabel26(e.house),
    '<div style="display:flex;gap:10px;align-items:center;margin-bottom:6px">' +
      armsSVG29(houseArms292(e.house, s), 56) +
      '<p class="small" style="margin:0">Platz ' +
      e.place +
      ' · ' +
      e.score +
      ' Punkte<br>' +
      esc(armsNote292(e.house)) +
      '</p></div>' +
      '<div class="simple-list">' +
      e.lands
        .map((id) => terrAt26(id, y))
        .filter(Boolean)
        .sort((a, b) => terrRank26(b.id, y) - terrRank26(a.id, y))
        .map((t) => simpleItem('🏰', t.n, typeOf26(t).label, "terrModal26('" + t.id + "')"))
        .join('') +
      '</div><div class="button-row">' +
      btn('Zur Rangliste', 'rankingModal292()', 'secondary') +
      btn('Schließen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
// Jedes Jahr: neuer bester Platz unter den ersten fünf → Meldung im Lebenslauf
function rankYear292(l) {
  const me = ownRank292(l);
  if (!me) return;
  const r = (l.hist26.rank292 ||= { best: 0, y: 0 });
  if (!r.best || me.place < r.best) {
    const first = !r.best;
    r.best = me.place;
    r.y = histYear26(l);
    if (!first && me.place <= 5) {
      const text =
        me.place === 1
          ? 'Dein Haus ist jetzt das mächtigste im ganzen Reich!'
          : 'Dein Haus steigt in der Rangliste der großen Häuser auf Platz ' + me.place + '.';
      addLog(l, '🏆 ' + text, l.adv27 ? 'Abenteuer' : 'Herrschaft', 'good');
      chronOwn28(l, '🏆', text);
    }
  }
}
const yearAdvanceRank292 = yearAdvance;
yearAdvance = function (l, ...args) {
  const r = yearAdvanceRank292(l, ...args);
  if (l?.alive && isHist26(l)) rankYear292(l);
  return r;
};

// --- Heiratsberater ---
// Gezielte Wahl für das Heiratsbündnis: { tid, cid, ki }
let matchPick292 = null;
const myMatchKidBase292 = myMatchKid26;
myMatchKid26 = function (l, tid) {
  const p = matchPick292;
  if (p && p.tid === tid) {
    const st = l.hist26.w.t[tid],
      year = eraYear(l),
      c = l.family.find((x) => x.id === p.cid),
      k = st?.r?.k?.[p.ki];
    if (
      c &&
      k &&
      (c.role === 'child' || (c.role === 'grandchild' && !(c.story25?.spouse && !c.story25.spouse.gone))) &&
      c.alive &&
      c.age >= 18 &&
      !c.married26 &&
      !c.spouse &&
      !k.d &&
      !k.mar &&
      k.g !== c.gender &&
      year - k.b >= 18 &&
      year - k.b <= 40
    )
      return { c, i: p.ki };
    return null;
  }
  return myMatchKidBase292(l, tid);
};
// V30: auch Enkel (ohne Ehe in ihrer eigenen Lebensgeschichte)
const advisorKids292 = (l) =>
  l.family.filter(
    (p) =>
      (p.role === 'child' || (p.role === 'grandchild' && !(p.story25?.spouse && !p.story25.spouse.gone))) &&
      p.alive &&
      p.age >= 16 &&
      !p.married26 &&
      !p.spouse &&
      !p.married,
  );
function advisorMatches292(l, c) {
  const h = l.hist26,
    y = histYear26(l),
    year = eraYear(l),
    mine = myLands26(l),
    out = [];
  for (const [tid, st] of Object.entries(h.w.t)) {
    if (mine.includes(tid) || !st?.r || st.r.me || st.r.fam || !Array.isArray(st.r.k)) continue;
    const t = terrAt26(tid, y);
    if (!t || !hereditary26(t)) continue;
    st.r.k.forEach((k, ki) => {
      const age = year - k.b;
      if (k.d || k.mar || k.g === c.gender || age < 16 || age > 40) return;
      const unite = typeof unionOk27 === 'function' && unionOk27(l, { key: 'k:' + tid, tid }),
        gap = Math.abs(age - c.age),
        score =
          terrRank26(tid, y) +
          (unite ? 60 : 0) +
          (isElector26(tid, y) ? 10 : 0) +
          Math.round((st.rel ?? 0) / 4) -
          gap * 3 -
          (age < 18 ? 8 : 0);
      out.push({ tid, ki, k, age, unite, score, rel: st.rel ?? 0, t });
    });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 3);
}
function advisorWhy292(l, c, m) {
  if (c.age < 18) return 'Heiraten ab 18 – in ' + (18 - c.age) + (18 - c.age === 1 ? ' Jahr' : ' Jahren');
  if (m.age < 18) return 'Die Braut bzw. der Bräutigam ist noch keine 18';
  matchPick292 = { tid: m.tid, cid: c.id, ki: m.ki };
  try {
    return diploState26(
      l,
      m.tid,
      DIPLO26.find((a) => a.k === 'marriage'),
    );
  } finally {
    matchPick292 = null;
  }
}
function advisorModal292() {
  const l = s;
  if (!isHist26(l)) return toast('Den Heiratsberater gibt es im historischen Modus.');
  const kids = advisorKids292(l),
    y = histYear26(l);
  const body = kids.length
    ? kids
        .map((c) => {
          const list = advisorMatches292(l, c);
          return (
            '<section class="advisor292"><h3>' +
            esc(c.name) +
            (c.role === 'grandchild' ? ' (Enkel' + (c.gender === 'w' ? 'in' : '') + ')' : '') +
            ' · ' +
            c.age +
            ' Jahre</h3>' +
            (list.length
              ? list
                  .map((m) => {
                    const why = advisorWhy292(l, c, m),
                      name = m.k.n + ' von ' + shortName26(m.t.n),
                      a = houseArms292(l.hist26.w.t[m.tid].r.h, l);
                    return (
                      '<div class="advisor292-match" style="display:flex;gap:10px;align-items:flex-start">' +
                      (a ? '<span style="flex:none;margin-top:2px">' + armsSVG29(a, 32) + '</span>' : '') +
                      '<div class="dip26" style="min-width:0">' +
                      '<b>' +
                      esc(name) +
                      ', ' +
                      m.age +
                      ' J.</b><span class="small">' +
                      esc(
                        m.t.n +
                          ' · Beziehung ' +
                          (m.rel > 0 ? '+' : '') +
                          m.rel +
                          (isElector26(m.tid, y) ? ' · Kurfürstentum' : ''),
                      ) +
                      '</span><span class="small">' +
                      (m.unite
                        ? '✅ Vereint ' +
                          esc(shortName26(m.t.n).replace(/^der /, 'die ')) +
                          ' mit deinem Reich'
                        : 'Bündnis und bessere Beziehungen, aber kein neues Land') +
                      '</span>' +
                      (why
                        ? '<span class="small">⏳ ' +
                          esc(
                            /Beziehung/.test(why)
                              ? why.replace(/\.$/, '') + ' – erst Staatsbesuch oder Bankett.'
                              : why,
                          ) +
                          '</span>' +
                          btn(
                            'Zum Hof von ' + shortName26(m.t.n),
                            "terrModal26('" + m.tid + "')",
                            'secondary',
                          )
                        : btn(
                            '💍 Heiratsbündnis vorschlagen',
                            "advisorMarry292('" + m.tid + "','" + c.id + "'," + m.ki + ')',
                            'primary',
                          )) +
                      '</div></div>'
                    );
                  })
                  .join('')
              : '<p class="small">Derzeit keine passende Partie in einem Herrscherhaus.</p>') +
            '</section>'
          );
        })
        .join('')
    : '<p class="small">Du hast kein lediges Kind oder Enkelkind ab 16 Jahren. Sobald sie alt genug sind, schlägt dir der Berater passende Partien vor.</p>';
  modal(
    '💡 Heiratsberater',
    '<p class="small">Die besten Partien für deine ledigen Kinder und Enkel – nach Rang, Alter, Beziehung und ob die Heirat Länder vereint. Der Antrag zählt als diplomatische Aktion (höchstens drei pro Jahr).</p>' +
      (canGovern26(l)
        ? ''
        : '<p class="small">⏳ Heiratsbündnisse schließen nur regierende Herrscher (nicht während einer Regentschaft).</p>') +
      body +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
function advisorMarry292(tid, cid, ki) {
  const l = s,
    c = l.family.find((p) => String(p.id) === String(cid));
  if (!c) return;
  matchPick292 = { tid, cid: c.id, ki: Number(ki) };
  try {
    if (
      diploState26(
        l,
        tid,
        DIPLO26.find((a) => a.k === 'marriage'),
      )
    )
      return advisorModal292();
    diplomacy26(tid, 'marriage');
  } finally {
    matchPick292 = null;
  }
}

// Reich → Hof und Dynastie
const dynHofItemsBase2922 = dynHofItems26;
dynHofItems26 = function () {
  let html = dynHofItemsBase2922();
  if (!isHist26(s)) return html;
  const me = ownRank292(s),
    kids = advisorKids292(s).length;
  html += simpleItem(
    '🏆',
    'Rangliste der großen Häuser',
    me ? 'Dein Haus steht auf Platz ' + me.place : 'Welches Haus ist das mächtigste im Reich?',
    'rankingModal292()',
  );
  html += simpleItem(
    '💡',
    'Heiratsberater',
    kids
      ? 'Passende Partien für ' + kids + (kids === 1 ? ' Kind oder Enkel' : ' Kinder und Enkel')
      : 'Schlägt Ehen für Kinder und Enkel vor',
    'advisorModal292()',
  );
  return html;
};
