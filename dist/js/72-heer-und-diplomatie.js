/* Version 30, Etappe 3 – Heer und Diplomatie (historischer Modus, nur für regierende Herrscher).
 *
 * 3a Heer: Aufgebot/Landwehr, Söldner (1300–1720) und stehendes Heer (ab 1650) – jährlicher Unterhalt aus der
 *    Staatskasse. Ab 1919 haben die Länder kein eigenes Heer mehr.
 * 3b Festungen: Burgen und Festungswerke in jedem eigenen Land (Stufe 1–3), schützen und bringen Ansehen.
 * 3c Bündnisverträge: Schutzbündnis (Hilfe im Streit) und Handelsbund (+2 % Einnahmen). Verbündete können
 *    einen Vertrag kündigen, wenn die Beziehung schlecht wird.
 * 3d Grenzstreit und Krieg als Entscheidungsfolge – ohne blutige Einzelheiten: verhandeln, drohen, Verbündete
 *    rufen, nachgeben oder ins Feld ziehen; am Ende ein Friedensvertrag mit Land- oder Geldgewinn bzw. -verlust.
 * 3e Gesandte (bessern die Beziehung jedes Jahr, warnen vor Plänen) und Spione (zeigen Stärke, Kasse und Pläne).
 * 3f Reichsgericht 1495–1806: Als Kaiser sprichst du Recht und kannst die Reichsacht verhängen; wer selbst einen
 *    Krieg im Reich beginnt, riskiert die Acht. Gegen einen Angreifer kann man klagen.
 *
 * Zustand: hist26.army30 {aufgebot, soeldner, stehend}, w.t[tid].fort30 (Stufe), hist26.treaty30 {tid:{k,y}},
 * hist26.envoy30 {tid:y}, hist26.war30 {tid, agg, r, score, ally}, w.t[tid].gain30/loss30 (Grenzland),
 * hist26.bans30 [{tid,y}], hist26.wronged30 {tid,y}, w.t[tid].plan30 (Jahr eines geplanten Anspruchs).
 */

const armyEra30 = (y) => y < 1919;
const UNITS30 = [
  {
    k: 'aufgebot',
    i: '🛡️',
    n: (y) => (y < 1500 ? 'Lehnsaufgebot' : y < 1813 ? 'Landmiliz' : 'Landwehr'),
    d: 'Billig, aber wenig schlagkräftig',
    pw: 1,
    up: 0.004,
    raise: 0,
    from: 0,
  },
  {
    k: 'soeldner',
    i: '⚔️',
    n: (y) => (y < 1480 ? 'Söldnerhaufen' : y < 1620 ? 'Landsknechte' : 'Söldnerregiment'),
    d: 'Teuer, schlagkräftig – und laufen davon, wenn der Sold fehlt',
    pw: 2.5,
    up: 0.016,
    raise: 0.02,
    from: 1300,
    to: 1720,
  },
  {
    k: 'stehend',
    i: '🎖️',
    n: (y) => (y < 1871 ? 'Stehendes Heer' : 'Linienregiment'),
    d: 'Dauerhaft unter Waffen, gut ausgebildet',
    pw: 3,
    up: 0.022,
    raise: 0.04,
    from: 1650,
  },
];
const unitOpen30 = (u, y) => y >= u.from && y < (u.to ?? 99999);
const fortName30 = (y) => (y < 1500 ? 'Burg' : y < 1870 ? 'Festung' : 'Festungsring');
const FORT_COST30 = [0, 0.15, 0.3, 0.5];

function army30(l) {
  return (l.hist26.army30 ||= { aufgebot: 0, soeldner: 0, stehend: 0 });
}
function armyCap30(l) {
  const t = myTerr26(l);
  return 3 + Math.floor((t?.w || 10) / 8) + Math.max(0, myLands26(l).length - 1);
}
const units30 = (l) => Object.values(army30(l)).reduce((a, b) => a + b, 0);
function fortPower30(l) {
  return myLands26(l).reduce((a, tid) => a + (l.hist26.w.t[tid]?.fort30 || 0) * 2, 0);
}
function myPower30(l, defend) {
  const y = y30(l),
    a = army30(l),
    t = myTerr26(l);
  let p = Math.round((t?.w || 10) / 10);
  for (const u of UNITS30) p += (a[u.k] || 0) * u.pw;
  if (defend) p += fortPower30(l);
  return Math.round(p * (y < 1919 ? 1 : 0));
}
function npcPower30(l, tid) {
  const st = l.hist26.w.t[tid],
    t = terrAt26(tid, histYear26(l));
  if (!st || !t) return 0;
  return Math.round((t.w / 6) * (0.7 + (st.eco || 50) / 100) + (st.fort30 || 0) * 2 + 1);
}
function upkeep30(l) {
  const inc = decIncome30(l),
    a = army30(l);
  let sum = 0;
  for (const u of UNITS30) sum += (a[u.k] || 0) * u.up * inc;
  for (const tid of myLands26(l)) {
    const st = l.hist26.w.t[tid],
      t = terrAt26(tid, histYear26(l));
    if (st?.fort30 && t) sum += st.fort30 * 0.01 * terrIncomeBase30(st, t, y30(l));
  }
  return Math.round(sum);
}

// Nachbarn: die nächsten Länder in der Staatenwelt, die es im Spieljahr gibt
function neighbours30(l, n = 6) {
  const h = l.hist26,
    me = HIST_DEF26[h.terr],
    y = histYear26(l),
    mine = myLands26(l);
  if (!me) return [];
  return Object.keys(h.w.t)
    .filter(
      (id) => !mine.includes(id) && terrAt26(id, y) && h.w.t[id].r && !h.w.t[id].r.fam && HIST_DEF26[id],
    )
    .map((id) => ({ id, d: Math.hypot(HIST_DEF26[id].lat - me.lat, (HIST_DEF26[id].lon - me.lon) * 0.65) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((x) => x.id);
}
const tname30 = (l, tid) => terrAt26(tid, histYear26(l))?.n || tid;
const rname30 = (l, tid) => rulerOf26(l, tid)?.name || 'der Herrscher';
const treaty30 = (l) => (l.hist26.treaty30 ||= {});
const schutzAllies30 = (l) =>
  Object.entries(treaty30(l))
    .filter(([id, v]) => v.k === 'schutz' && terrAt26(id, histYear26(l)))
    .map(([id]) => id);
const reichsYears30 = (y) => y >= 1495 && y < 1806;

// --- 3a/3b: Einnahmen mit Grenzland und Handelsbund ---
const terrIncomeArmy30 = terrIncome26;
terrIncome26 = function (st, t, year) {
  let v = terrIncomeArmy30(st, t, year);
  if (!st) return v;
  const f = (st.gain30 || 0) - (st.loss30 || 0);
  if (f) v *= 1 + f;
  const l = s;
  if (l?.hist26?.treaty30 && l.hist26.w?.t && st === main30(l)) {
    const n = Object.values(l.hist26.treaty30).filter((x) => x.k === 'handel').length;
    if (n) v *= 1 + 0.02 * n;
  }
  return Math.round(v);
};

// --- Ereignisse: Grenzstreit, Feldzug, Frieden, Reichsacht, Reichsgericht ---
function borderEvent30(l, tid, agg) {
  const y = y30(l),
    n = tname30(l, tid),
    mine = myPower30(l, !agg),
    theirs = npcPower30(l, tid),
    env = l.hist26.envoy30?.[tid],
    allies = schutzAllies30(l).filter((id) => id !== tid),
    inc = decIncome30(l),
    opts = [
      {
        label: 'Verhandeln',
        desc: 'Ein Vergleich – Gesandte und Geschenke' + (env ? ' (dein Gesandter hilft)' : ''),
        state: Math.round(inc * 0.04),
        fx: { neg: 1 },
      },
      { label: 'Drohen', desc: 'Wirkt nur, wenn du stärker bist', fx: { threat: 1 } },
    ];
  if (allies.length)
    opts.push({
      label: 'Verbündete rufen',
      desc: allies.length + ' Schutzbündnis' + (allies.length > 1 ? 'se' : ''),
      fx: { allies: 1 },
    });
  opts.push(
    agg
      ? {
          label: 'Den Anspruch fallen lassen',
          desc: 'Kein Streit – etwas Ansehen geht verloren',
          fx: { drop: 1 },
        }
      : { label: 'Nachgeben', desc: 'Das Grenzamt abtreten (−3 % Einnahmen)', fx: { yield: 1 } },
    {
      label: 'Ins Feld ziehen',
      desc:
        reichsYears30(y) && agg && !amEmperor26(l)
          ? 'Krieg – im Reich droht dafür die Reichsacht'
          : 'Krieg in bis zu drei Feldzügen',
      fx: { war: 1 },
    },
  );
  return {
    kind: 'dec30',
    k: 'border',
    tid,
    agg: !!agg,
    icon: '🗺️',
    title: 'Grenzstreit mit ' + shortName26(n),
    text:
      (agg
        ? 'Du erhebst Anspruch auf ein Grenzamt von ' + n + '. ' + rname30(l, tid) + ' weist ihn zurück.'
        : n + ' erhebt Anspruch auf ein Grenzamt deines Landes. Herrscher dort: ' + rname30(l, tid) + '.') +
      (env && !agg ? ' Dein Gesandter hat dich rechtzeitig gewarnt.' : '') +
      ' Stärke: du ' +
      mine +
      ', ' +
      shortName26(n) +
      ' ' +
      theirs +
      '.',
    opts,
  };
}
function warEvent30(l) {
  const w = l.hist26.war30,
    n = tname30(l, w.tid),
    inc = decIncome30(l),
    stand =
      w.score > 0
        ? 'Du liegst vorn.'
        : w.score < 0
          ? 'Der Gegner liegt vorn.'
          : 'Noch ist nichts entschieden.';
  return {
    kind: 'dec30',
    k: 'war',
    tid: w.tid,
    chain30: true,
    icon: '⚔️',
    title: 'Feldzug gegen ' + shortName26(n) + ' (' + (w.r + 1) + ' von 3)',
    text:
      'Deine Truppen stehen im Feld. ' +
      stand +
      ' Deine Stärke: ' +
      (myPower30(l, !w.agg) + (w.ally || 0)) +
      ' · ' +
      shortName26(n) +
      ': ' +
      npcPower30(l, w.tid) +
      '. Jeder Feldzug kostet die Staatskasse.',
    opts: [
      {
        label: 'Angreifen',
        desc: 'Viel zu gewinnen, aber riskant',
        state: Math.round(inc * 0.03),
        fx: { atk: 1 },
      },
      {
        label: 'Stellung halten',
        desc: w.agg ? 'Vorsichtig vorgehen' : 'Deine Festungen helfen',
        state: Math.round(inc * 0.03),
        fx: { def: 1 },
      },
      { label: 'Frieden anbieten', desc: 'Zum Friedensvertrag mit dem jetzigen Stand', fx: { peace: 1 } },
    ],
  };
}
function peaceEvent30(l) {
  const w = l.hist26.war30,
    n = tname30(l, w.tid),
    inc = decIncome30(l),
    their = l.hist26.w.t[w.tid],
    reparation = Math.round(terrIncomeBase30(their, terrAt26(w.tid, histYear26(l)), y30(l)) * 0.1),
    win = w.score >= 2,
    lose = w.score <= -2;
  return {
    kind: 'dec30',
    k: 'peace',
    tid: w.tid,
    chain30: true,
    icon: '🕊️',
    title: 'Friedensvertrag mit ' + shortName26(n),
    text: win
      ? 'Der Krieg ist entschieden – zu deinen Gunsten. Die Gesandten verhandeln über die Bedingungen.'
      : lose
        ? 'Der Krieg ist verloren. ' + rname30(l, w.tid) + ' stellt Bedingungen.'
        : 'Keine Seite hat sich durchgesetzt. Beide sind des Kämpfens müde.',
    reparation,
    opts: win
      ? [
          {
            label: 'Grenzland fordern',
            desc: 'Ein Grenzamt fällt an dich (+3 % Einnahmen)',
            fx: { land: 1 },
          },
          {
            label: 'Entschädigung fordern',
            desc: 'Eine Kriegsentschädigung',
            gain: reparation,
            fx: { pay: 1 },
          },
          { label: 'Großmütiger Frieden', desc: 'Kein Gewinn, aber Ansehen und Einfluss', fx: { mild: 1 } },
        ]
      : lose
        ? [
            {
              label: 'Entschädigung zahlen',
              desc: 'Aus der Staatskasse',
              state: Math.round(inc * 0.1),
              fx: { payout: 1 },
            },
            {
              label: 'Grenzland abtreten',
              desc: 'Ein Grenzamt geht verloren (−3 % Einnahmen)',
              fx: { cede: 1 },
            },
          ]
        : [{ label: 'Frieden auf dem alten Stand', desc: 'Alles bleibt, wie es war', fx: { status: 1 } }],
  };
}
function banEvent30(l, tid) {
  const inc = decIncome30(l);
  return {
    kind: 'dec30',
    k: 'ban',
    tid,
    icon: '⚖️',
    title: 'Reichsacht wegen Landfriedensbruch',
    text:
      'Weil du im Reich einen Krieg begonnen hast, hat das Reichsgericht dich wegen Bruchs des Ewigen Landfriedens ' +
      'verurteilt. Der Kaiser droht mit der Reichsacht.',
    opts: [
      {
        label: 'Unterwerfen und Buße zahlen',
        desc: 'Die Acht wird aufgehoben',
        state: Math.round(inc * 0.08),
        fx: { submit: 1 },
      },
      {
        label: 'Die Acht ertragen',
        desc: 'Einfluss und Ansehen leiden, Nachbarn gehen auf Abstand',
        fx: { defy: 1 },
      },
    ],
  };
}
function courtEvent30(l) {
  const ids = neighbours30(l, 14).filter((id) => !l.hist26.w.t[id].r?.me);
  if (ids.length < 2) return null;
  const a = pick(ids),
    b = pick(ids.filter((x) => x !== a));
  return {
    kind: 'dec30',
    k: 'court',
    a,
    b,
    icon: '⚖️',
    title: 'Reichsgericht: ' + shortName26(tname30(l, a)) + ' gegen ' + shortName26(tname30(l, b)),
    text:
      shortName26(tname30(l, a)) +
      ' klagt gegen ' +
      shortName26(tname30(l, b)) +
      ' wegen Landfriedensbruchs: Ein Grenzstreit ist eskaliert. Als Kaiser sprichst du das Urteil.',
    opts: [
      { label: 'Für den Kläger', desc: shortName26(tname30(l, a)) + ' bekommt recht', fx: { forA: 1 } },
      { label: 'Für den Beklagten', desc: shortName26(tname30(l, b)) + ' bekommt recht', fx: { forB: 1 } },
      {
        label: 'Einen Vergleich vermitteln',
        desc: 'Beide geben nach – gelingt nicht immer',
        fx: { settle: 1 },
      },
      {
        label: 'Reichsacht verhängen',
        desc: 'Über ' + shortName26(tname30(l, b)) + ' – nur mit Rückhalt im Reich',
        fx: { ban: 1 },
      },
    ],
  };
}
function unshiftDec30(l, e) {
  (l.eventQueue ||= []).unshift(e);
}
function endWar30(l, text) {
  const h = l.hist26,
    w = h.war30;
  delete h.war30;
  if (w && !w.agg) h.wronged30 = { tid: w.tid, y: y30(l) };
  if (w?.agg && reichsYears30(y30(l)) && !amEmperor26(l) && Math.random() < 0.35)
    unshiftDec30(l, banEvent30(l, w.tid));
  return text;
}
function startWar30(l, tid, agg) {
  const h = l.hist26;
  h.war30 = { tid, agg: !!agg, r: 0, score: 0, ally: 0, y: y30(l) };
  for (const id of schutzAllies30(l))
    if (id !== tid && Math.random() < (h.w.t[id].rel || 0) / 100 + 0.2)
      h.war30.ally += Math.round(npcPower30(l, id) / 2);
  chron26(l, '⚔️', 'Krieg mit ' + tname30(l, tid) + '.', true);
  unshiftDec30(l, warEvent30(l));
}

const applyDecArmy30 = applyDec30;
applyDec30 = function (l, e, o) {
  if (!['border', 'war', 'peace', 'ban', 'court'].includes(e.k)) return applyDecArmy30(l, e, o);
  const h = l.hist26,
    st = main30(l),
    f = o.fx || {},
    y = y30(l);
  if (!st) return 'Die Angelegenheit erledigt sich von selbst.';
  if (o.state) st.tr = Math.round(st.tr - o.state);
  if (o.gain) st.tr = Math.round(st.tr + o.gain);
  const ts = e.tid ? h.w.t[e.tid] : null,
    n = e.tid ? shortName26(tname30(l, e.tid)) : '',
    rel = (v) => ts && (ts.rel = clamp((ts.rel || 0) + v, -100, 100));
  h.bdY30 = y;
  if (e.k === 'border') {
    const mine = myPower30(l, !e.agg),
      theirs = npcPower30(l, e.tid);
    if (f.neg) {
      const ok = Math.random() < 0.45 + diplSkill26(l) / 250 + (h.envoy30?.[e.tid] ? 0.2 : 0);
      if (ok) {
        rel(5);
        chron26(l, '🤝', 'Der Grenzstreit mit ' + n + ' wird gütlich beigelegt.', true);
        return 'Ein Vergleich: Der Streit ist beigelegt.';
      }
      rel(-5);
      unshiftDec30(l, {
        ...borderEvent30(l, e.tid, e.agg),
        opts: borderEvent30(l, e.tid, e.agg).opts.filter((x) => !x.fx.neg),
        chain30: true,
        text: 'Die Verhandlungen sind gescheitert. ' + borderEvent30(l, e.tid, e.agg).text,
      });
      return 'Die Verhandlungen scheitern.';
    }
    if (f.threat) {
      if (mine >= theirs * 1.2) {
        rel(-8);
        st.inf = clamp(st.inf + 2);
        chron26(l, '🗺️', n + ' gibt im Grenzstreit nach.', true);
        if (e.agg) st.gain30 = Math.round(((st.gain30 || 0) + 0.02) * 100) / 100;
        return n + ' weicht zurück.' + (e.agg ? ' Das Grenzamt gehört jetzt dir (+2 % Einnahmen).' : '');
      }
      rel(-10);
      st.inf = clamp(st.inf - 3);
      unshiftDec30(l, {
        ...borderEvent30(l, e.tid, e.agg),
        chain30: true,
        opts: borderEvent30(l, e.tid, e.agg).opts.filter((x) => !x.fx.threat && !x.fx.neg),
        text: n + ' lässt sich nicht einschüchtern. Was nun?',
      });
      return 'Die Drohung verfängt nicht.';
    }
    if (f.allies) {
      let help = 0;
      const came = [];
      for (const id of schutzAllies30(l))
        if (id !== e.tid && Math.random() < (h.w.t[id].rel || 0) / 100 + 0.2) {
          help += Math.round(npcPower30(l, id) / 2);
          came.push(shortName26(tname30(l, id)));
          h.w.t[id].rel = clamp((h.w.t[id].rel || 0) + 3, -100, 100);
        }
      if (came.length && mine + help >= theirs * 1.1) {
        rel(-5);
        st.inf = clamp(st.inf + 3);
        chron26(
          l,
          '🛡️',
          'Mit ' + came.join(', ') + ' an der Seite: ' + n + ' gibt im Grenzstreit nach.',
          true,
        );
        return (
          came.join(', ') + ' ' + (came.length > 1 ? 'stehen' : 'steht') + ' zu dir – ' + n + ' gibt nach.'
        );
      }
      unshiftDec30(l, {
        ...borderEvent30(l, e.tid, e.agg),
        chain30: true,
        opts: borderEvent30(l, e.tid, e.agg).opts.filter((x) => !x.fx.allies && !x.fx.neg),
        text: (came.length ? 'Die Hilfe reicht nicht.' : 'Keiner deiner Verbündeten kommt.') + ' Was nun?',
      });
      return came.length ? 'Die Verbündeten kommen, aber es reicht nicht.' : 'Die Verbündeten bleiben aus.';
    }
    if (f.yield) {
      st.loss30 = Math.round(((st.loss30 || 0) + 0.03) * 100) / 100;
      rel(5);
      chron26(l, '🗺️', 'Ein Grenzamt geht an ' + n + '.', true);
      return 'Du trittst das Grenzamt ab.';
    }
    if (f.drop) {
      l.rep = clamp((l.rep || 0) - 2);
      return 'Du lässt den Anspruch fallen.';
    }
    if (f.war) {
      startWar30(l, e.tid, e.agg);
      return 'Die Truppen ziehen ins Feld.';
    }
  }
  if (e.k === 'war') {
    const w = h.war30;
    if (!w) return 'Der Krieg ist vorbei.';
    if (f.peace) {
      unshiftDec30(l, peaceEvent30(l));
      return 'Du bietest Frieden an.';
    }
    const mine = myPower30(l, !w.agg) + (w.ally || 0),
      theirs = npcPower30(l, w.tid),
      r = () => 0.6 + Math.random() * 0.8;
    let text;
    if (f.atk) {
      const won = mine * r() > theirs * r() * 1.05;
      w.score += won ? 2 : -1;
      text = won
        ? 'Der Angriff gelingt: Deine Truppen nehmen eine wichtige Festung ein.'
        : 'Der Angriff bleibt stecken – die Truppen ziehen sich geordnet zurück.';
    } else {
      const won = (mine + (w.agg ? 0 : fortPower30(l))) * (0.8 + Math.random() * 0.4) > theirs * r();
      w.score += won ? 1 : -1;
      text = won ? 'Deine Stellungen halten, der Gegner zieht ab.' : 'Der Gegner besetzt ein Grenzamt.';
    }
    w.r++;
    if (w.r >= 3 || Math.abs(w.score) >= 4) unshiftDec30(l, peaceEvent30(l));
    else unshiftDec30(l, warEvent30(l));
    return text;
  }
  if (e.k === 'peace') {
    let text = '';
    if (f.land) {
      st.gain30 = Math.round(((st.gain30 || 0) + 0.03) * 100) / 100;
      rel(-15);
      text = 'Frieden: Ein Grenzamt von ' + n + ' fällt an dich.';
    } else if (f.pay) {
      rel(-8);
      text = 'Frieden: ' + n + ' zahlt ' + money26(e.reparation) + '.';
    } else if (f.mild) {
      rel(8);
      st.inf = clamp(st.inf + 3);
      l.rep = clamp((l.rep || 0) + 3);
      text = 'Ein großmütiger Frieden mit ' + n + '.';
    } else if (f.payout) {
      st.sat = clamp(st.sat - 3);
      text = 'Frieden: Du zahlst ' + n + ' eine Entschädigung.';
    } else if (f.cede) {
      st.loss30 = Math.round(((st.loss30 || 0) + 0.03) * 100) / 100;
      st.sat = clamp(st.sat - 3);
      text = 'Frieden: Ein Grenzamt fällt an ' + n + '.';
    } else {
      rel(3);
      text = 'Frieden mit ' + n + ' auf dem alten Stand.';
    }
    chron26(l, '🕊️', text, true);
    return endWar30(l, text);
  }
  if (e.k === 'ban') {
    if (f.submit) {
      st.inf = clamp(st.inf - 5);
      chron26(l, '⚖️', 'Du unterwirfst dich dem Reichsgericht und zahlst Buße.', true);
      return 'Die Buße ist gezahlt, die Acht abgewendet.';
    }
    st.inf = clamp(st.inf - 15);
    l.rep = clamp((l.rep || 0) - 4);
    for (const id of neighbours30(l, 6)) h.w.t[id].rel = clamp((h.w.t[id].rel || 0) - 5, -100, 100);
    (h.bans30 ||= []).push({ tid: h.terr, y, me: true });
    chron26(l, '⚖️', 'Über dich wird die Reichsacht verhängt.', true);
    return 'Du stehst unter der Reichsacht.';
  }
  if (e.k === 'court') {
    const A = h.w.t[e.a],
      B = h.w.t[e.b],
      na = shortName26(tname30(l, e.a)),
      nb = shortName26(tname30(l, e.b));
    if (!A || !B) return 'Der Fall erledigt sich.';
    const mv = (x, v) => (x.rel = clamp((x.rel || 0) + v, -100, 100));
    let text;
    if (f.forA || f.forB) {
      mv(f.forA ? A : B, 8);
      mv(f.forA ? B : A, -8);
      st.inf = clamp(st.inf + 1);
      h.just30 = (h.just30 || 0) + 1;
      text = 'Urteil: ' + (f.forA ? na : nb) + ' bekommt recht.';
    } else if (f.settle) {
      if (Math.random() < 0.5 + diplSkill26(l) / 200) {
        mv(A, 3);
        mv(B, 3);
        l.rep = clamp((l.rep || 0) + 2);
        h.just30 = (h.just30 || 0) + 1;
        text = 'Vergleich zwischen ' + na + ' und ' + nb + '.';
      } else {
        mv(A, -3);
        mv(B, -3);
        text = 'Der Vergleich scheitert.';
      }
    } else {
      if ((st.inf || 0) >= 40 && Math.random() < 0.4 + st.inf / 200) {
        mv(B, -20);
        B.inf = clamp((B.inf || 0) - 15);
        st.inf = clamp(st.inf + 3);
        (h.bans30 ||= []).push({ tid: e.b, y });
        text = 'Reichsacht über ' + nb + ' verhängt.';
      } else {
        st.inf = clamp(st.inf - 5);
        text = 'Die Reichsstände verweigern die Acht über ' + nb + '.';
      }
    }
    chron26(l, '⚖️', text, true);
    return text;
  }
  return o.label + ': entschieden.';
};
// Entscheidungsfolgen: das nächste Ereignis gleich zeigen
const resolveEventArmy30 = resolveEvent;
resolveEvent = function (i) {
  const r = resolveEventArmy30(i);
  if (s?.event?.chain30 && typeof eventModal === 'function') eventModal();
  return r;
};
const eventModalArmy30 = eventModal;
eventModal = function () {
  const r = eventModalArmy30();
  const k = s?.event?.k;
  if (
    s?.event?.kind === 'dec30' &&
    ['border', 'war', 'peace', 'ban', 'court'].includes(k) &&
    typeof $ === 'function'
  ) {
    const d = $('#dialogs');
    if (d)
      d.innerHTML = d.innerHTML.replace(
        '<span class="pill">Hof · ',
        '<span class="pill">' +
          (k === 'court' || k === 'ban' ? 'Reichsgericht' : k === 'peace' ? 'Frieden' : 'Heer') +
          ' · ',
      );
  }
  return r;
};

// --- Jährlich ---
function armyYear30(l) {
  const h = l.hist26,
    st = main30(l),
    y = y30(l);
  if (!st || h.role !== 'ruler') return;
  if (!armyEra30(y)) {
    if (units30(l)) {
      h.army30 = { aufgebot: 0, soeldner: 0, stehend: 0 };
      chron26(l, '🎖️', 'Das Heer des Landes geht im Reichsheer auf.', true);
    }
    return;
  }
  const a = army30(l);
  for (const u of UNITS30) if (!unitOpen30(u, y) && a[u.k]) a[u.k] = 0;
  st.tr = Math.round(st.tr - upkeep30(l));
  if (st.tr < 0 && a.soeldner > 0) {
    a.soeldner--;
    chron26(l, '⚔️', 'Der Sold fehlt – ein ' + UNITS30[1].n(y) + ' läuft davon.', true);
  }
  // Verträge
  const tr = treaty30(l);
  for (const [id, v] of Object.entries(tr)) {
    const ts = h.w.t[id];
    if (!ts || !terrAt26(id, histYear26(l))) {
      delete tr[id];
      continue;
    }
    ts.rel = clamp((ts.rel || 0) + 1, -100, 100);
    if (v.k === 'handel' && Math.random() < 0.3) {
      ts.eco = clamp(ts.eco + 1);
      st.eco = clamp(st.eco + 1);
    }
    if (ts.rel < 25 && Math.random() < 0.35) {
      delete tr[id];
      chron26(
        l,
        '📜',
        tname30(l, id) + ' kündigt ' + (v.k === 'schutz' ? 'das Schutzbündnis' : 'den Handelsbund') + '.',
        true,
      );
    }
  }
  // Gesandte
  const env = (h.envoy30 ||= {});
  for (const id of Object.keys(env)) {
    const ts = h.w.t[id];
    if (!ts || !terrAt26(id, histYear26(l))) {
      delete env[id];
      continue;
    }
    st.tr = Math.round(st.tr - decIncome30(l) * 0.008);
    if (ts.rel < 85) ts.rel = clamp(ts.rel + 2, -100, 85);
  }
  // Pläne der Nachbarn
  const nb = neighbours30(l, 6);
  for (const id of nb) if ((h.w.t[id].rel || 0) < 30 && Math.random() < 0.08) h.w.t[id].plan30 = y;
  // Grenzstreit
  if (!h.war30 && gov30(l) && (h.bdY30 == null || y - h.bdY30 >= 6)) {
    const planned = nb.find((id) => h.w.t[id].plan30 && y - h.w.t[id].plan30 <= 3),
      cand =
        planned ||
        nb.filter((id) => (h.w.t[id].rel || 0) < 50).sort((x, z) => h.w.t[x].rel - h.w.t[z].rel)[0];
    if (cand && Math.random() < (planned ? 0.35 : 0.03)) {
      delete h.w.t[cand].plan30;
      h.bdY30 = y;
      queueDec30(l, borderEvent30(l, cand, false));
    }
  }
  // Reichsgericht (Kaiser)
  if (
    reichsYears30(y) &&
    amEmperor26(l) &&
    gov30(l) &&
    (h.crY30 == null || y - h.crY30 >= 3) &&
    Math.random() < 0.2
  ) {
    const e = courtEvent30(l);
    if (e) {
      h.crY30 = y;
      queueDec30(l, e);
    }
  }
}
const yearAdvanceArmy30 = yearAdvance;
yearAdvance = function (l, ...rest) {
  const r = yearAdvanceArmy30(l, ...rest);
  try {
    if (l?.alive && isHist26(l) && rest[0]?.events !== false && l.hist26?.role === 'ruler') armyYear30(l);
  } catch (e) {
    console.error(e);
  }
  return r;
};

// --- Oberfläche ---
function armyModal30() {
  const l = s,
    y = y30(l),
    a = army30(l),
    st = main30(l);
  if (!st) return;
  if (!armyEra30(y))
    return modal(
      '⚔️ Heer',
      '<p>Seit 1919 haben die deutschen Länder kein eigenes Heer mehr.</p>' +
        btn('Schließen', 'closeModal()', 'secondary'),
    );
  const inc = decIncome30(l),
    nb = neighbours30(l, 6),
    strong = nb.map((id) => ({ id, p: npcPower30(l, id) })).sort((x, z) => z.p - x.p)[0],
    cap = armyCap30(l),
    used = units30(l),
    gv = gov30(l);
  let html =
    simpleMetrics([
      ['Stärke', myPower30(l) + (fortPower30(l) ? ' (+' + fortPower30(l) + ' mit Festungen)' : '')],
      ['Stärkster Nachbar', strong ? shortName26(tname30(l, strong.id)) + ' · ' + strong.p : '–'],
      ['Unterhalt', money26(upkeep30(l)) + ' im Jahr'],
      ['Kompanien', used + ' von ' + cap],
    ]) + '<h3>Truppen</h3><div class="list26">';
  for (const u of UNITS30) {
    const open = unitOpen30(u, y),
      cost = Math.round(inc * u.raise);
    html +=
      '<div class="army30-row"><b>' +
      u.i +
      ' ' +
      esc(u.n(y)) +
      ' × ' +
      (a[u.k] || 0) +
      '</b><span class="small">' +
      esc(
        open
          ? u.d +
              ' · Stärke ' +
              u.pw +
              ' · ' +
              money26(Math.round(inc * u.up)) +
              ' im Jahr' +
              (cost ? ' · Anwerbung ' + money26(cost) : '')
          : u.k === 'soeldner'
            ? 'Nur 1300–1720'
            : 'Erst ab 1650',
      ) +
      '</span><div class="button-row">' +
      btn(
        '+ Aufstellen',
        "raise30('" + u.k + "')",
        'secondary',
        !gv || !open || used >= cap || st.tr < cost,
      ) +
      btn('− Entlassen', "dismiss30('" + u.k + "')", 'secondary', !gv || !a[u.k]) +
      '</div></div>';
  }
  html += '</div><h3>' + fortName30(y) + 'en</h3><div class="list26">';
  for (const tid of myLands26(l)) {
    const ts = l.hist26.w.t[tid],
      lv = ts.fort30 || 0,
      cost =
        lv < 3 ? Math.round(terrIncomeBase30(ts, terrAt26(tid, histYear26(l)), y) * FORT_COST30[lv + 1]) : 0;
    html +=
      '<div class="army30-row"><b>🏰 ' +
      esc(shortName26(tname30(l, tid))) +
      ' · Stufe ' +
      lv +
      ' von 3</b><span class="small">' +
      esc(
        lv < 3
          ? 'Ausbau: ' + money26(cost) + ' aus der Staatskasse dieses Landes · +2 Verteidigung'
          : 'Voll ausgebaut',
      ) +
      '</span>' +
      (lv < 3
        ? '<div class="button-row">' +
          btn(
            'Ausbauen',
            "buildFort30('" + tid + "')",
            'secondary',
            !gv || ts.tr < cost || l.hist26.fortY30 === y,
          ) +
          '</div>'
        : '') +
      '</div>';
  }
  html +=
    '</div><p class="small">Festungen helfen bei der Verteidigung. Höchstens ein Ausbau pro Jahr.</p><h3>Anspruch erheben</h3><p class="small">Einen Grenzstreit mit einem Nachbarn beginnen – höchstens alle sechs Jahre.' +
    (reichsYears30(y) && !amEmperor26(l) ? ' Wer im Reich Krieg beginnt, riskiert die Reichsacht.' : '') +
    '</p>' +
    btn(
      '🗺️ Nachbarn ansehen',
      'claimModal30()',
      'secondary',
      !gv || !!l.hist26.war30 || (l.hist26.bdY30 != null && y - l.hist26.bdY30 < 6),
    ) +
    '<div class="button-row">' +
    btn('Schließen', 'closeModal()', 'secondary') +
    '</div>';
  modal('⚔️ Heer und Festungen', html);
}
function raise30(k) {
  const l = s,
    u = UNITS30.find((x) => x.k === k),
    st = main30(l),
    y = y30(l);
  if (!gov30(l) || !u || !st || !armyEra30(y) || !unitOpen30(u, y) || units30(l) >= armyCap30(l)) return;
  const cost = Math.round(decIncome30(l) * u.raise);
  if (st.tr < cost) return toast('Die Staatskasse reicht nicht.');
  st.tr -= cost;
  army30(l)[k]++;
  if (k === 'aufgebot') st.sat = clamp(st.sat - 1);
  armyModal30();
  finish(u.n(y) + ' aufgestellt.');
}
function dismiss30(k) {
  const l = s,
    a = army30(l),
    u = UNITS30.find((x) => x.k === k);
  if (!gov30(l) || !u || !a[k]) return;
  a[k]--;
  armyModal30();
  finish(u.n(y30(l)) + ' entlassen.');
}
function buildFort30(tid) {
  const l = s,
    y = y30(l),
    ts = l.hist26.w.t[tid];
  if (!gov30(l) || !ts || !myLands26(l).includes(tid) || l.hist26.fortY30 === y) return;
  const lv = ts.fort30 || 0;
  if (lv >= 3) return;
  const cost = Math.round(terrIncomeBase30(ts, terrAt26(tid, histYear26(l)), y) * FORT_COST30[lv + 1]);
  if (ts.tr < cost) return toast('Die Staatskasse reicht nicht.');
  ts.tr -= cost;
  ts.fort30 = lv + 1;
  l.hist26.fortY30 = y;
  l.rep = clamp((l.rep || 0) + 1);
  chron26(
    l,
    '🏰',
    'Die ' + fortName30(y) + ' ' + inTerr26(tname30(l, tid)) + ' wird ausgebaut (Stufe ' + ts.fort30 + ').',
    true,
  );
  armyModal30();
  finish('Ausbau begonnen – Stufe ' + ts.fort30 + '.');
}
function claimModal30() {
  const l = s,
    mine = myPower30(l);
  modal(
    '🗺️ Anspruch erheben',
    '<p class="small">Deine Stärke: ' +
      mine +
      '. Gegen einen stärkeren Nachbarn ist ein Krieg ein großes Wagnis.</p><div class="list26">' +
      neighbours30(l, 6)
        .map((id) => {
          const p = npcPower30(l, id),
            r = l.hist26.w.t[id].rel || 0;
          return (
            '<button class="secondary dip26" onclick="claim30(\'' +
            id +
            '\')"' +
            disabled(!!treaty30(l)[id]) +
            '><b>' +
            esc(tname30(l, id)) +
            '</b><span class="small">' +
            esc(
              treaty30(l)[id]
                ? 'Ihr habt einen Vertrag'
                : 'Stärke ' + p + ' · Beziehung ' + r + ' · ' + rname30(l, id),
            ) +
            '</span></button>'
          );
        })
        .join('') +
      '</div>' +
      btn('Zurück', 'armyModal30()', 'secondary'),
  );
}
function claim30(tid) {
  const l = s,
    y = y30(l);
  if (!gov30(l) || l.hist26.war30 || treaty30(l)[tid] || (l.hist26.bdY30 != null && y - l.hist26.bdY30 < 6))
    return;
  l.hist26.bdY30 = y;
  queueDec30(l, borderEvent30(l, tid, true));
  forceClose();
  if (l.event) eventModal();
}

// 3c Bündnisverträge
const TREATIES30 = {
  schutz: { i: '🛡️', n: 'Schutzbündnis', d: 'Hilfe im Grenzstreit und im Krieg', rel: 45 },
  handel: { i: '⚖️', n: 'Handelsbund', d: '+2 % Einnahmen, mehr Handel auf beiden Seiten', rel: 25 },
};
function treatyWhy30(l, tid, k) {
  const ts = l.hist26.w.t[tid];
  if (!gov30(l)) return 'Nur wer selbst regiert';
  if (treaty30(l)[tid]) return 'Es besteht schon ein Vertrag';
  if (Object.keys(treaty30(l)).length >= 4) return 'Höchstens vier Verträge';
  if (l.hist26.war30?.tid === tid) return 'Ihr führt Krieg';
  if ((ts.rel || 0) < TREATIES30[k].rel) return 'Beziehung mindestens ' + TREATIES30[k].rel;
  if (l.used?.treaty30) return 'Höchstens ein Vertrag pro Jahr';
  return '';
}
function treatyModal30() {
  const l = s,
    tr = treaty30(l),
    known = [...new Set([...neighbours30(l, 8), ...Object.keys(tr)])].filter((id) => l.hist26.w.t[id]);
  let html =
    '<p class="small">Verträge gelten, bis eine Seite sie kündigt. Sinkt die Beziehung unter 25, kann der Partner kündigen.</p>';
  html += '<div class="list26">';
  for (const id of known.sort((a, b) => (l.hist26.w.t[b].rel || 0) - (l.hist26.w.t[a].rel || 0))) {
    const v = tr[id];
    html +=
      '<div class="army30-row"><b>' +
      esc(tname30(l, id)) +
      (v ? ' · ' + TREATIES30[v.k].i + ' ' + TREATIES30[v.k].n + ' seit ' + v.y : '') +
      '</b><span class="small">Beziehung ' +
      (l.hist26.w.t[id].rel || 0) +
      ' · ' +
      esc(rname30(l, id)) +
      '</span><div class="button-row">' +
      (v
        ? btn('Kündigen', "cancelTreaty30('" + id + "')", 'secondary', !gov30(l))
        : Object.entries(TREATIES30)
            .map(([k, t]) => {
              const why = treatyWhy30(l, id, k);
              return btn(t.i + ' ' + t.n, "signTreaty30('" + id + "','" + k + "')", 'secondary', !!why);
            })
            .join('')) +
      '</div></div>';
  }
  html += '</div>' + btn('Schließen', 'closeModal()', 'secondary');
  modal('📜 Bündnisverträge', html);
}
function signTreaty30(tid, k) {
  const l = s;
  if (!TREATIES30[k] || treatyWhy30(l, tid, k)) return;
  treaty30(l)[tid] = { k, y: y30(l) };
  l.used.treaty30 = true;
  l.hist26.w.t[tid].rel = clamp((l.hist26.w.t[tid].rel || 0) + 4, -100, 100);
  chron26(l, TREATIES30[k].i, TREATIES30[k].n + ' mit ' + tname30(l, tid) + ' geschlossen.', true);
  treatyModal30();
  finish(TREATIES30[k].n + ' geschlossen.');
}
function cancelTreaty30(tid) {
  const l = s,
    v = treaty30(l)[tid];
  if (!v || !gov30(l)) return;
  delete treaty30(l)[tid];
  l.hist26.w.t[tid].rel = clamp((l.hist26.w.t[tid].rel || 0) - 10, -100, 100);
  chron26(
    l,
    '📜',
    'Du kündigst ' +
      (v.k === 'schutz' ? 'das Schutzbündnis' : 'den Handelsbund') +
      ' mit ' +
      tname30(l, tid) +
      '.',
    true,
  );
  treatyModal30();
  finish('Vertrag gekündigt.');
}

// 3e Gesandte und Spione
function envoyModal30() {
  const l = s,
    env = (l.hist26.envoy30 ||= {}),
    inc = decIncome30(l),
    known = [...new Set([...Object.keys(env), ...neighbours30(l, 8)])].filter((id) => l.hist26.w.t[id]);
  let html =
    '<p class="small">Ein ständiger Gesandter kostet ' +
    money26(Math.round(inc * 0.008)) +
    ' im Jahr, verbessert die Beziehung jedes Jahr und warnt dich vor Ansprüchen. Höchstens drei Gesandte. Ein Spion kostet ' +
    money26(Math.round(inc * 0.02)) +
    ' – und kann auffliegen.</p><div class="list26">';
  for (const id of known) {
    const has = env[id];
    html +=
      '<div class="army30-row"><b>' +
      esc(tname30(l, id)) +
      (has ? ' · 🕊️ Gesandter seit ' + has : '') +
      '</b><span class="small">Beziehung ' +
      (l.hist26.w.t[id].rel || 0) +
      '</span><div class="button-row">' +
      (has
        ? btn('Abberufen', "recallEnvoy30('" + id + "')", 'secondary', !gov30(l))
        : btn(
            '🕊️ Gesandter',
            "sendEnvoy30('" + id + "')",
            'secondary',
            !gov30(l) || Object.keys(env).length >= 3,
          )) +
      btn(
        '🕵️ Spion',
        "spy30('" + id + "')",
        'secondary',
        !gov30(l) || !!l.used?.spy30 || main30(l).tr < inc * 0.02,
      ) +
      '</div></div>';
  }
  html += '</div>' + btn('Schließen', 'closeModal()', 'secondary');
  modal('🕊️ Gesandte und Spione', html);
}
function sendEnvoy30(tid) {
  const l = s,
    env = (l.hist26.envoy30 ||= {});
  if (!gov30(l) || env[tid] || Object.keys(env).length >= 3) return;
  env[tid] = y30(l);
  chron26(l, '🕊️', 'Ein ständiger Gesandter geht nach ' + shortName26(tname30(l, tid)) + '.', true);
  envoyModal30();
  finish('Gesandter entsandt.');
}
function recallEnvoy30(tid) {
  const l = s;
  if (!gov30(l) || !l.hist26.envoy30?.[tid]) return;
  delete l.hist26.envoy30[tid];
  envoyModal30();
  finish('Gesandter abberufen.');
}
function spy30(tid) {
  const l = s,
    st = main30(l),
    ts = l.hist26.w.t[tid],
    cost = Math.round(decIncome30(l) * 0.02);
  if (!gov30(l) || !ts || l.used?.spy30 || st.tr < cost) return;
  st.tr -= cost;
  l.used.spy30 = true;
  if (Math.random() < 0.15) {
    ts.rel = clamp((ts.rel || 0) - 12, -100, 100);
    chron26(l, '🕵️', 'Ein Spion fliegt ' + inTerr26(tname30(l, tid)) + ' auf.', true);
    envoyModal30();
    return finish('Dein Spion ist aufgeflogen – die Beziehung leidet.');
  }
  const y = y30(l),
    plan = ts.plan30 && y - ts.plan30 <= 3;
  modal(
    '🕵️ Bericht aus ' + shortName26(tname30(l, tid)),
    simpleMetrics([
      ['Herrscher', rname30(l, tid)],
      ['Stärke', String(npcPower30(l, tid))],
      ['Staatskasse', money26(ts.tr || 0)],
      ['Beziehung', String(ts.rel || 0)],
      [fortName30(y), 'Stufe ' + (ts.fort30 || 0)],
    ]) +
      '<p>' +
      (plan
        ? '⚠️ Man plant, Anspruch auf ein Grenzamt deines Landes zu erheben.'
        : 'Gegen dich wird nichts geplant.') +
      '</p>' +
      btn('Zurück', 'envoyModal30()', 'secondary'),
  );
}

// 3f Reichsgericht
function courtModal30() {
  const l = s,
    y = y30(l),
    h = l.hist26,
    w = h.wronged30,
    canSue = w && y - w.y <= 10 && !h.sued30?.[w.tid] && terrAt26(w.tid, histYear26(l));
  let html = '';
  if (!reichsYears30(y))
    html = '<p>Das Reichskammergericht gibt es von 1495 bis zum Ende des Reiches 1806.</p>';
  else {
    html =
      '<p class="small">Seit dem Ewigen Landfrieden von 1495 ist die Fehde im Reich verboten. Streit gehört vor das Reichskammergericht' +
      (y >= 1498 ? ' oder den Reichshofrat' : '') +
      '. Wer Krieg beginnt, riskiert die Reichsacht.</p>';
    if (amEmperor26(l))
      html +=
        '<p>Als Kaiser sprichst du in schweren Fällen selbst das Urteil. Die Fälle kommen von Zeit zu Zeit vor dich.</p>';
    html +=
      '<h3>Klage einreichen</h3><p class="small">' +
      (canSue
        ? esc(tname30(l, w.tid)) +
          ' hat dich ' +
          w.y +
          ' angegriffen. Eine Klage kostet ' +
          fmt(price(l, 5000)) +
          '.'
        : 'Klagen kannst du gegen einen Nachbarn, der dich in den letzten zehn Jahren angegriffen hat.') +
      '</p>' +
      btn('⚖️ Klagen', 'sue30()', 'secondary', !canSue || !gov30(l) || l.cash < price(l, 5000));
    const bans = (h.bans30 || []).slice(-6).reverse();
    if (bans.length)
      html +=
        '<h3>Reichsacht</h3><ul class="chron26">' +
        bans
          .map(
            (b) =>
              '<li><b>' + b.y + '</b> ' + esc(b.me ? 'Über dich' : 'Über ' + tname30(l, b.tid)) + '</li>',
          )
          .join('') +
        '</ul>';
  }
  modal(
    '⚖️ Reichsgericht',
    html + '<div class="button-row">' + btn('Schließen', 'closeModal()', 'secondary') + '</div>',
  );
}
function sue30() {
  const l = s,
    h = l.hist26,
    w = h.wronged30,
    y = y30(l),
    st = main30(l);
  if (!w || !gov30(l) || !reichsYears30(y) || y - w.y > 10 || h.sued30?.[w.tid] || l.cash < price(l, 5000))
    return;
  spend(l, price(l, 5000), 'Klage beim Reichskammergericht');
  (h.sued30 ||= {})[w.tid] = y;
  const their = h.w.t[w.tid],
    n = tname30(l, w.tid);
  if (Math.random() < 0.5) {
    const pay = Math.round(terrIncomeBase30(their, terrAt26(w.tid, histYear26(l)), y) * 0.05);
    st.tr += pay;
    chron26(l, '⚖️', 'Das Reichsgericht gibt dir recht: ' + n + ' zahlt ' + money26(pay) + '.', true);
    courtModal30();
    return finish('Gewonnen: ' + money26(pay) + ' Entschädigung.');
  }
  chron26(l, '⚖️', 'Die Klage gegen ' + n + ' bleibt ohne Urteil.', true);
  courtModal30();
  finish('Das Gericht entscheidet nicht – der Prozess versandet.');
}

// Reich → Gruppe „Heer und Diplomatie“
const realmViewArmy30 = realmView26;
realmView26 = function () {
  const html = realmViewArmy30();
  const l = s,
    st = main30(l);
  if (!st || l.hist26.role !== 'ruler' || !myLands26(l).length) return html;
  const y = y30(l),
    tr = Object.values(treaty30(l)),
    env = Object.keys(l.hist26.envoy30 || {}).length,
    w = l.hist26.war30,
    items = [
      simpleItem(
        '⚔️',
        'Heer und Festungen',
        armyEra30(y)
          ? 'Stärke ' + myPower30(l) + ' · ' + units30(l) + ' Kompanien · Unterhalt ' + money26(upkeep30(l))
          : 'Kein eigenes Heer mehr',
        'armyModal30()',
      ),
      simpleItem(
        '📜',
        'Bündnisverträge',
        tr.length
          ? tr.filter((x) => x.k === 'schutz').length +
              ' Schutzbündnis · ' +
              tr.filter((x) => x.k === 'handel').length +
              ' Handelsbund'
          : 'Schutzbündnis und Handelsbund schließen',
        'treatyModal30()',
      ),
      simpleItem(
        '🕊️',
        'Gesandte und Spione',
        env ? env + ' Gesandte an fremden Höfen' : 'Beziehungen pflegen, Pläne erkunden',
        'envoyModal30()',
      ),
    ];
  if (reichsYears30(y))
    items.push(
      simpleItem(
        '⚖️',
        'Reichsgericht',
        amEmperor26(l) ? 'Du sprichst Recht im Reich' : 'Landfrieden, Klagen und Reichsacht',
        'courtModal30()',
      ),
    );
  if (w) items.unshift('<p class="era-note">⚔️ Krieg mit ' + esc(tname30(l, w.tid)) + '.</p>');
  if ((st.gain30 || 0) - (st.loss30 || 0))
    items.push(
      '<p class="small">Grenzland: ' +
        (st.gain30 ? '+' + Math.round(st.gain30 * 100) + ' % gewonnen' : '') +
        (st.gain30 && st.loss30 ? ' · ' : '') +
        (st.loss30 ? '−' + Math.round(st.loss30 * 100) + ' % abgetreten' : '') +
        '</p>',
    );
  const group = simpleGroup('Heer und Diplomatie', items.join('')),
    at = html.indexOf('<section class="simple-group"><h2>Staatenwelt');
  return at > 0 ? html.slice(0, at) + group + html.slice(at) : html + group;
};

// Im Länderprofil: bestehender Vertrag und Gesandter
const diploHTMLArmy30 = diploHTML26;
diploHTML26 = function (tid) {
  const html = diploHTMLArmy30(tid);
  if (!html || !s?.hist26) return html;
  const v = s.hist26.treaty30?.[tid],
    e = s.hist26.envoy30?.[tid],
    extra = (v ? TREATIES30[v.k].n + ' · ' : '') + (e ? 'Gesandter · ' : '');
  return extra ? html.replace('Diplomatisches Geschick', esc(extra) + 'Diplomatisches Geschick') : html;
};
