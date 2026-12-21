/* Version 28, Etappe 5 – Erbfolgestreit, Brautwerbung und Residenzstadt (historischer Modus, Normal- und Abenteuermodus).
 *
 *  - Erbfolgestreit: Nach einer Vereinigung durch Heirat (53) erhebt oft ein Verwandter des alten Hauses Anspruch.
 *    Ein bis drei Jahre später kommt es zur Entscheidung: abfinden, vor Gericht ziehen (bis 1495 Hofgericht, bis 1806
 *    Reichskammergericht) oder es auf einen Waffengang ankommen lassen (vor 1495: Fehde). Wer verliert, zahlt eine
 *    Entschädigung bzw. verliert das Land wieder. Zustand: l.hist26.dispute28 = { tid, y, n, h }.
 *  - Brautwerbung: ein Spielmoment (Rahmen aus 49) in drei Runden – Gesandter, Geschenk, Angebot. Wer die Vorliebe des
 *    anderen Hofs (Ehre, Reichtum oder Bildung) trifft, verbessert die Beziehung und die Aussicht auf ein Ja.
 *    Zustand: l.hist26.woo28 = { tid: { y, b } }.
 *  - Residenzstadt: Bauten in der Hauptstadt (Markt, Mühle, Schule …) aus der Staatskasse. Sie erhöhen die Einnahmen
 *    des Landes und damit auch das Kammergut. Zustand: Territorium.bld28 = { Bau: Jahr }.
 * Beträge der Staatskasse sind Spielwerte (wie in 42); private Beträge in der Währung der Epoche. */

const ruling60 = (l) => isHist26(l) && canGovern26(l);
const mainState60 = (l) => (isHist26(l) && l.hist26.role === 'ruler' ? l.hist26.w.t[l.hist26.terr] : null);
const advRep60 = (l, d, why) => {
  if (typeof advLive28 === 'function' && advLive28(l)) advRep27(l, d, why);
};

// --- 1. Erbfolgestreit ---
const courtName28 = (y) =>
  y < 1495 ? 'das königliche Hofgericht' : y < 1806 ? 'das Reichskammergericht' : 'ein Schiedsgericht';
const fightName28 = (y) => (y < 1495 ? 'Fehde' : 'Waffengang');
const uniteLandsDispute28 = uniteLands27;
uniteLands27 = function (l, tid, p, before) {
  const y = histYear26(l),
    house = terrAt26(tid, y)?.h || '';
  const r = uniteLandsDispute28(l, tid, p, before);
  if (myLands26(l).includes(tid) && l.hist26.united27?.length && !l.hist26.dispute28 && Math.random() < 0.6) {
    const claimant = npc26('m', eraYear(l) - rand(25, 50), house);
    l.hist26.dispute28 = { tid, y: eraYear(l) + rand(1, 3), n: claimant.n, h: house };
  }
  return r;
};
function disputeCosts28(l, d) {
  const y = histYear26(l),
    t = terrAt26(d.tid, y),
    st = l.hist26.w.t[d.tid],
    inc = t && st ? terrIncome26(st, t, eraYear(l)) : 0;
  return { inc, pay: Math.round(inc * 0.6), court: Math.round(inc * 0.15), fight: Math.round(inc * 0.25) };
}
// „das Herzogtum Bayern“, „die Grafschaft Tirol“
function accTerr28(n) {
  if (NEUT_TERR26.test(n)) return 'das ' + n;
  if (FEM_TERR26.test(n)) return 'die ' + n;
  return n;
}
// „aus dem Geschlecht der Wittelsbacher“, sonst „aus dem Haus …“
const houseOf28 = (h) => (!h ? '' : /er$/.test(h) ? ' aus dem Geschlecht der ' + h : ' aus dem Haus ' + h);
function disputeEvent28(l) {
  const d = l.hist26.dispute28,
    y = eraYear(l),
    t = terrAt26(d.tid, histYear26(l)),
    c = disputeCosts28(l, d),
    who = d.n + houseOf28(d.h);
  return {
    kind: 'dispute28',
    icon: '⚖️',
    title: 'Erbfolgestreit um ' + shortName26(t.n),
    text:
      who +
      ' erhebt Anspruch auf ' +
      accTerr28(t.n) +
      ': Das Land habe nach altem Erbrecht seiner Linie zugestanden. Er droht, sein Recht mit Gewalt durchzusetzen. Wie antwortest du?',
    opts: [
      {
        k: 'pay',
        label: 'Abfinden',
        state: c.pay,
        desc: 'Eine großzügige Abfindung aus der Staatskasse beendet den Streit sicher.',
      },
      {
        k: 'court',
        label: 'Vor Gericht ziehen',
        state: c.court,
        desc:
          'Du rufst ' +
          courtName28(y) +
          ' an. Gewinnst du, ist der Streit billig beendet – verlierst du, wird eine hohe Entschädigung fällig.',
      },
      {
        k: 'fight',
        label: 'Es auf einen ' + fightName28(y) + ' ankommen lassen',
        state: c.fight,
        desc:
          'Riskant: Siegst du, bist du den Rivalen los. Unterliegst du, verlierst du ' +
          shortName26(t.n) +
          '.',
      },
    ],
  };
}
const disputeOk28 = (l, o) => (mainState60(l)?.tr ?? 0) >= (o.state || 0);
// Das Land fällt an den Anspruchsteller (wenn es das Hauptland war, wird ein anderes eigenes Land zum Hauptland).
function loseLand28(l, d) {
  const h = l.hist26,
    st = h.w.t[d.tid],
    year = eraYear(l);
  if (h.terr === d.tid) {
    const other = (h.united27 || []).find((id) => id !== d.tid && h.w.t[id]?.r?.me);
    if (!other) return false;
    switchMain27(l, other);
  }
  h.united27 = (h.united27 || []).filter((id) => id !== d.tid);
  h.unions26 = (h.unions26 || []).filter((id) => id !== d.tid);
  st.r = { n: d.n, g: 'm', b: year - 40, h: d.h };
  st.since = year;
  st.rel = -40;
  const p = currentPartner(l);
  if (p && /von /.test(p.job || '')) p.job = unitedTitle27(l, p.gender);
  return true;
}
function applyDispute28(l, e, o) {
  const d = l.hist26.dispute28,
    main = mainState60(l),
    y = eraYear(l),
    t = terrAt26(d.tid, histYear26(l)),
    name = shortName26(t.n);
  main.tr = Math.round(main.tr - o.state);
  delete l.hist26.dispute28;
  let msg, tone;
  if (o.k === 'pay') {
    msg = d.n + ' nimmt die Abfindung an und verzichtet auf ' + name + '.';
    tone = null;
    main.sat = clamp(main.sat - 2);
  } else if (o.k === 'court') {
    const p = clamp(0.5 + (prestige26(l) - 25) / 200 + diplSkill26(l) / 400, 0.25, 0.85);
    if (Math.random() < p) {
      msg =
        'Sieg vor Gericht: ' +
        courtName28(y).replace(/^das |^ein /, '') +
        ' weist den Anspruch von ' +
        d.n +
        ' ab.';
      tone = 'good';
      advRep60(l, 4, 'Erbfolgestreit vor Gericht gewonnen');
    } else {
      const comp = Math.round(disputeCosts28(l, { tid: d.tid }).inc);
      if (main.tr >= comp) main.tr -= comp;
      else {
        main.debt = Math.round((main.debt || 0) + comp - Math.max(0, main.tr));
        main.tr = Math.min(main.tr, 0);
      }
      msg =
        'Das Gericht gibt ' +
        d.n +
        ' teilweise recht. Du behältst ' +
        name +
        ', musst aber eine Entschädigung von ' +
        money26(comp) +
        ' zahlen.';
      tone = 'bad';
    }
  } else {
    const p = clamp(0.5 + (main.sat - 50) / 200 + (main.eco - 50) / 300, 0.25, 0.8);
    main.sat = clamp(main.sat - 4);
    if (Math.random() < p) {
      msg = 'Du behältst die Oberhand: ' + d.n + ' gibt seinen Anspruch auf ' + name + ' auf.';
      tone = 'good';
      advRep60(l, 5, fightName28(y) + ' gewonnen');
    } else if (loseLand28(l, d)) {
      msg = 'Niederlage: ' + d.n + ' setzt sich durch und übernimmt ' + name + '.';
      tone = 'bad';
      advRep60(l, -6, fightName28(y) + ' verloren');
    } else {
      msg = 'Der ' + fightName28(y) + ' endet ohne Sieger; ' + d.n + ' zieht sich zurück.';
      tone = null;
    }
  }
  chronOwn28(l, '⚖️', 'Erbfolgestreit um ' + name + ': ' + msg);
  addLog(l, '⚖️ ' + msg, l.adv27 ? 'Abenteuer' : 'Herrschaft', tone);
  return msg;
}
const yearAdvanceDispute28 = yearAdvance;
yearAdvance = function (l, ...args) {
  const r = yearAdvanceDispute28(l, ...args);
  const d = l?.hist26?.dispute28;
  if (!d || !l.alive) return r;
  if (!myLands26(l).includes(d.tid) || !terrAt26(d.tid, histYear26(l))) {
    delete l.hist26.dispute28;
    return r;
  }
  if (eraYear(l) < d.y || !canGovern26(l) || args[0]?.events === false) return r;
  if ([l.event, ...(l.eventQueue || [])].some((e) => e?.kind === 'dispute28')) return r;
  const e = disputeEvent28(l),
    all = [l.event, ...(l.eventQueue || [])].filter(Boolean),
    at = all.findIndex((x) => x.kind !== 'adv28');
  all.splice(at < 0 ? all.length : at, 0, e);
  l.event = all.shift();
  l.eventQueue = all;
  return r;
};
const applyEventDispute28 = applyEvent;
applyEvent = function (l, i) {
  const e = l?.event;
  if (e?.kind !== 'dispute28') return applyEventDispute28(l, i);
  const o = e.opts?.[i];
  if (!o || !l.hist26?.dispute28 || !mainState60(l) || !disputeOk28(l, o)) return;
  e.result28 = applyDispute28(l, e, o);
  l.event = l.eventQueue?.shift() || null;
};
const resolveEventDispute28 = resolveEvent;
resolveEvent = function (i) {
  const e = s?.event;
  if (e?.kind !== 'dispute28') return resolveEventDispute28(i);
  const o = e.opts?.[i];
  if (!o) return;
  if (!s.hist26?.dispute28 || !mainState60(s)) {
    s.event = s.eventQueue?.shift() || null;
    forceClose();
    return finish('Der Streit hat sich erledigt.');
  }
  if (!disputeOk28(s, o)) return toast('Die Staatskasse reicht nicht.');
  applyEvent(s, i);
  forceClose();
  finish(e.result28 || 'Deine Entscheidung wurde festgehalten.');
};
const eventModalDispute28 = eventModal;
eventModal = function () {
  const e = s?.event;
  if (e?.kind !== 'dispute28') return eventModalDispute28();
  modal(
    e.icon + ' ' + e.title,
    '<div class="event-kicker"><span class="pill red">Erbfolgestreit · ' +
      eraYear(s) +
      '</span><span class="small">Staatskasse ' +
      money26(mainState60(s)?.tr ?? 0) +
      '</span></div><p class="event-story">' +
      esc(e.text) +
      '</p><div class="event-choices">' +
      e.opts
        .map((o, i) => {
          const ok = disputeOk28(s, o);
          return (
            '<button class="option adv28-opt" onclick="resolveEvent(' +
            i +
            ')"' +
            (ok ? '' : ' disabled') +
            '><b>' +
            esc(o.label) +
            '</b><small>' +
            esc(
              money26(o.state) + ' aus der Staatskasse · ' + (ok ? o.desc : 'Die Staatskasse reicht nicht'),
            ) +
            '</small></button>'
          );
        })
        .join('') +
      '</div>',
    { locked: true },
  );
};

// --- 2. Brautwerbung (Spielmoment) ---
const WOO_VALUES28 = ['Ehre und alten Adel', 'Reichtum und Pracht', 'Bildung und Kunst'];
const WOO_ROUNDS28 = [
  {
    q: 'Wen schickst du als Gesandten?',
    opts: [
      ['Einen Ritter aus altem Adel', 'Ein Mann von Ehre'],
      ['Deinen Hoffaktor mit reichem Gefolge', 'Prächtiger Auftritt'],
      ['Einen gelehrten Rat', 'Klug und belesen'],
    ],
  },
  {
    q: 'Welches Geschenk nimmt der Gesandte mit?',
    gift: true,
    opts: [
      ['Ein Schlachtross und Prunkwaffen', 'Ritterlich'],
      ['Juwelen und Goldschmiedearbeit', 'Kostbar'],
      ['Kostbare Handschriften und ein Gemälde', 'Gelehrt'],
    ],
  },
  {
    q: 'Was bietest du der Familie an?',
    opts: [
      ['Ein Bündnis in Ehre und Treue', 'Ein Versprechen unter Fürsten'],
      ['Eine großzügige Morgengabe', 'Kostet zusätzlich Geld'],
      ['Ein Leben an einem Hof der Künste', 'Musik, Bücher, Gelehrte'],
    ],
  },
];
const wooGift28 = (c) => m29Amt(10000 + (c.rank || 30) * 600);
const wooDower28 = (c) => m29Amt(20000 + (c.rank || 30) * 1200);
function wooCands28(l) {
  if (!isHist26(l) || !canMarry26(l)) return [];
  return matchList26(l).filter((c) => c.tid && l.hist26.w.t[c.tid]);
}
function wooList28(l) {
  return wooCands28(l).slice(0, 12);
}
function wooModal28() {
  const l = s;
  if (!isHist26(l)) return;
  if (!canMarry26(l))
    return toast('Brautwerbung ist nur ab 18 und ohne bestehende Ehe oder Partnerschaft möglich.');
  const list = wooList28(l),
    y = eraYear(l);
  modal(
    '💐 Brautwerbung',
    '<p class="small">Schicke einen Gesandten an einen anderen Hof. Jeder Hof schätzt etwas anderes: Ehre, Reichtum oder Bildung. Triffst du es, steigen Beziehung und die Aussicht auf ein Ja zu deinem Antrag (in diesem und im nächsten Jahr). Einmal im Jahr je Hof.</p>' +
      (list.length
        ? list
            .map((c) => {
              const t = terrAt26(c.tid, histYear26(l)),
                done = l.used?.['woo28_' + c.tid],
                w = l.hist26.woo28?.[c.tid];
              return (
                '<div class="dip26"><b>' +
                esc(c.n) +
                '</b><span class="small">' +
                esc((t ? shortName26(t.n) : '') + ' · ' + (y - c.b) + ' Jahre') +
                (w && y - w.y <= 1 ? ' · Werbung +' + w.b + ' %' : '') +
                '</span>' +
                btn(
                  done ? 'Erledigt' : 'Werben',
                  "wooStart28('" + c.key + "')",
                  'secondary',
                  !!done || l.cash < wooGift28(c),
                ) +
                '</div>'
              );
            })
            .join('')
        : '<p class="small">Im Moment gibt es keine passenden Kandidatinnen oder Kandidaten an anderen Höfen.</p>') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
function wooHint28(c) {
  const shown = Math.random() < 0.75 ? c.pref : Math.floor(Math.random() * 3);
  return 'Man hört, am Hof von ' + c.court + ' schätze man vor allem ' + WOO_VALUES28[shown] + '.';
}
function wooRound28(c) {
  const r = WOO_ROUNDS28[c.round - 1];
  c.prompt = (c.round === 1 ? wooHint28(c) + ' ' : '') + r.q;
  c.opts = r.opts.map(([label, desc], i) => {
    const cost = r.gift ? wooGift28(c.cand) : c.round === 3 && i === 1 ? wooDower28(c.cand) : 0;
    return {
      label,
      desc: desc + (cost ? ' · ' + fmt(cost) : ''),
      cost,
      off: cost > 0 && s.cash < cost,
    };
  });
}
function wooStart28(key) {
  const l = s;
  if (!isHist26(l) || !canMarry26(l)) return;
  const c = wooCands28(l).find((x) => x.key === key);
  if (!c || l.used?.['woo28_' + c.tid] || l.cash < wooGift28(c)) return;
  (l.used ||= {})['woo28_' + c.tid] = true;
  const t = terrAt26(c.tid, histYear26(l));
  forceClose();
  m29Start({
    k: 'woo',
    title: 'Brautwerbung',
    icon: '💐',
    logType: l.adv27 ? 'Abenteuer' : 'Herrschaft',
    sub: 'Werbung um ' + c.n + (t ? ' (' + shortName26(t.n) + ')' : '') + '. Drei Entscheidungen.',
    cand: c,
    court: t ? shortName26(t.n) : 'Hof',
    pref: Math.floor(Math.random() * 3),
    hits: 0,
    setup(x) {
      x.meter = { label: 'Eindruck', v: 0 };
      wooRound28(x);
    },
    pick(x, i) {
      const o = x.opts[i];
      if (o.cost) advPay28(s, o.cost, 'Brautwerbung: ' + o.label);
      if (i === x.pref) {
        x.hits++;
        m29Line(x, o.label + ' – das kommt am Hof sehr gut an.', 'good');
      } else m29Line(x, o.label + ' – man nimmt es höflich, aber kühl entgegen.', null);
      x.meter.v = Math.round((x.hits / 3) * 100);
      x.round++;
      if (x.round <= x.rounds) wooRound28(x);
    },
    end(x) {
      const n = x.cand.n;
      if (x.hits === 3)
        m29Done(
          x,
          '💐',
          'Glänzende Werbung! Am Hof spricht man nur noch von dir – ' + n + ' ist sehr angetan.',
          'good',
        );
      else if (x.hits === 2)
        m29Done(x, '🌹', 'Eine gelungene Werbung. ' + n + ' und die Familie sind dir gewogen.', 'good');
      else if (x.hits === 1)
        m29Done(x, '🙂', 'Die Werbung wird freundlich aufgenommen, mehr aber nicht.', null);
      else m29Done(x, '🥀', 'Die Werbung kommt schlecht an. Der Hof fühlt sich nicht verstanden.', 'bad');
    },
    book(x) {
      const h = s.hist26,
        st = h.w.t[x.cand.tid],
        b = [0, 5, 15, 25][x.hits];
      if (st) st.rel = clamp(st.rel + [-5, 3, 10, 20][x.hits], -100, 100);
      (h.woo28 ||= {})[x.cand.tid] = { y: eraYear(s), b };
      const met = (h.met26 ||= []);
      if (!met.includes(x.cand.tid)) met.push(x.cand.tid);
      if (x.hits >= 2) m29Rep(x.hits === 3 ? 4 : 2, 'Gelungene Brautwerbung');
    },
  });
}
// Gelungene Werbung erhöht die Aussicht beim Antrag (im selben und im folgenden Jahr)
const matchCheckWoo28 = matchCheck26;
matchCheck26 = function (l, c) {
  const r = matchCheckWoo28(l, c),
    w = c?.tid ? l.hist26?.woo28?.[c.tid] : null;
  if (!w || eraYear(l) - w.y > 1 || !w.b) return r;
  r.checks = [...r.checks, ['Brautwerbung', 'gelungen – Aussicht +' + w.b + ' %', 'ok']];
  if (!r.blocked) r.chance = Math.round(clamp(r.chance + w.b, 5, 95));
  return r;
};

// --- 3. Residenzstadt ---
const RES28 = [
  { k: 'markt', i: '🛒', n: () => 'Marktplatz und Kaufhaus', inc: 0.08, sat: 2, cost: 0.6, from: 0 },
  { k: 'muehle', i: '⚙️', n: () => 'Mühlen am Fluss', inc: 0.05, sat: 3, cost: 0.4, from: 0 },
  {
    k: 'schule',
    i: '🏫',
    n: (y) => (y < 1500 ? 'Domschule' : y < 1800 ? 'Lateinschule' : y < 1900 ? 'Gymnasium' : 'Schulzentrum'),
    inc: 0.03,
    sat: 4,
    cost: 0.5,
    from: 0,
  },
  {
    k: 'spital',
    i: '🏥',
    n: (y) => (y < 1800 ? 'Spital' : 'Krankenhaus'),
    inc: 0,
    sat: 6,
    cost: 0.5,
    from: 0,
  },
  { k: 'strasse', i: '🌉', n: () => 'Steinbrücke und Straßen', inc: 0.06, sat: 1, cost: 0.7, from: 0 },
  { k: 'theater', i: '🎭', n: () => 'Hoftheater', inc: 0, sat: 5, cost: 0.8, from: 1650 },
  { k: 'manufaktur', i: '🏭', n: () => 'Manufaktur', inc: 0.12, sat: 0, cost: 1.2, from: 1650 },
  { k: 'bahnhof', i: '🚂', n: () => 'Bahnhof', inc: 0.15, sat: 2, cost: 1.5, from: 1840 },
];
// Residenz (Version 29): Hof und Bauten sitzen im Land der Residenz; die Staatskasse bleibt im Hauptland.
const resTid28 = (l) => {
  const r = l?.hist26?.res29?.tid;
  return r && myLands26(l).includes(r) ? r : l?.hist26?.terr;
};
const resState28 = (l) => (mainState60(l) ? l.hist26.w.t[resTid28(l)] || mainState60(l) : null);
function resCity28(l) {
  const h = l.hist26,
    tid = resTid28(l),
    t = terrAt26(tid, histYear26(l));
  return (h.res29?.tid === tid && h.res29.c) || t?.c || '';
}
const resBonus28 = (st) => RES28.reduce((sum, b) => sum + (st?.bld28?.[b.k] ? b.inc : 0), 0);
const terrIncomeRes28 = terrIncome26;
terrIncome26 = function (st, t, year) {
  const v = terrIncomeRes28(st, t, year);
  return st?.bld28 ? Math.round(v * (1 + resBonus28(st))) : v;
};
// Baukosten nach den Einnahmen ohne Bauten (sonst würde jeder Bau den nächsten verteuern)
function resCost28(l, b) {
  const tid = resTid28(l),
    st = l.hist26.w.t[tid],
    t = terrAt26(tid, histYear26(l));
  return Math.round(terrIncomeRes28(st, t, eraYear(l)) * b.cost);
}
function resModal28() {
  const l = s;
  if (!isHist26(l) || !mainState60(l)) return toast('Du regierst derzeit keine Herrschaft.');
  const main = mainState60(l),
    st = resState28(l),
    t = terrAt26(resTid28(l), histYear26(l)),
    y = eraYear(l),
    gov = canGovern26(l);
  modal(
    '🏗️ Residenzstadt ' + esc(resCity28(l)),
    '<p class="small">Bauten in deiner Hauptstadt werden aus der Staatskasse bezahlt. Sie erhöhen die Einnahmen des Landes – und damit auch dein Kammergut – oder die Zufriedenheit.' +
      (gov ? '' : ' Bauen kannst du erst, wenn du selbst regierst.') +
      '</p>' +
      simpleMetrics([
        ['Staatskasse', money26(main.tr)],
        ['Einnahmen ' + shortName26(t?.n || '') + ' / Jahr', money26(terrIncome26(st, t, y))],
        ['Bonus durch Bauten', '+' + Math.round(resBonus28(st) * 100) + ' %'],
        ['Zufriedenheit', st.sat + ' %'],
      ]) +
      RES28.map((b) => {
        const built = st.bld28?.[b.k],
          cost = resCost28(l, b),
          early = y < b.from,
          eff = [
            b.inc ? '+' + Math.round(b.inc * 100) + ' % Einnahmen' : '',
            b.sat ? '+' + b.sat + ' Zufriedenheit' : '',
          ]
            .filter(Boolean)
            .join(', ');
        return (
          '<div class="adv27-venture"><b>' +
          b.i +
          ' ' +
          esc(b.n(y)) +
          '</b><span class="small">' +
          (built
            ? 'Gebaut ' + built + ' · ' + eff
            : early
              ? 'Erst ab etwa ' + b.from
              : money26(cost) + ' · ' + eff) +
          '</span>' +
          (built || early
            ? ''
            : btn('Bauen', "resBuild28('" + b.k + "')", 'secondary', !gov || main.tr < cost)) +
          '</div>'
        );
      }).join('') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
function resBuild28(k) {
  const l = s,
    b = RES28.find((x) => x.k === k),
    main = mainState60(l),
    st = resState28(l);
  if (!b || !st || !ruling60(l) || st.bld28?.[k] || eraYear(l) < b.from) return;
  const cost = resCost28(l, b);
  if (main.tr < cost) return toast('Die Staatskasse reicht nicht.');
  main.tr = Math.round(main.tr - cost);
  (st.bld28 ||= {})[k] = eraYear(l);
  st.sat = clamp(st.sat + b.sat);
  const name = b.n(eraYear(l));
  chronOwn28(l, b.i, 'In ' + (resCity28(l) || 'der Residenzstadt') + ' entsteht: ' + name + '.');
  addLog(l, b.i + ' Bau abgeschlossen: ' + name + '.', l.adv27 ? 'Abenteuer' : 'Herrschaft', 'good');
  advRep60(l, 2, name + ' gebaut');
  if (typeof advCheck27 === 'function' && l.adv27) advCheck27(l);
  resModal28();
  finish(name + ' ist fertig.');
}
// Spital und Theater halten die Stimmung jedes Jahr ein wenig oben
const yearAdvanceRes28 = yearAdvance;
yearAdvance = function (l, ...args) {
  const r = yearAdvanceRes28(l, ...args);
  const st = l?.alive ? resState28(l) : null;
  if (st?.bld28 && st.sat < 80)
    st.sat = clamp(st.sat + (st.bld28.spital ? 1 : 0) + (st.bld28.theater ? 1 : 0));
  return r;
};

// --- Einstieg im Reich: Hof und Dynastie ---
const dynHofItemsNew28 = dynHofItems26;
dynHofItems26 = function () {
  let html = dynHofItemsNew28();
  if (canMarry26(s))
    html += simpleItem('💐', 'Brautwerbung', 'Einen Gesandten an einen anderen Hof schicken', 'wooModal28()');
  if (mainState60(s)) {
    const st = resState28(s),
      n = Object.keys(st.bld28 || {}).length;
    html += simpleItem(
      '🏗️',
      'Residenzstadt',
      n
        ? n + ' Bauten · +' + Math.round(resBonus28(st) * 100) + ' % Einnahmen'
        : 'Markt, Mühle, Schule und mehr bauen',
      'resModal28()',
    );
  }
  if (s?.hist26?.dispute28 && myLands26(s).includes(s.hist26.dispute28.tid)) {
    const d = s.hist26.dispute28;
    html += simpleItem(
      '⚖️',
      'Erbfolgestreit droht',
      d.n + ' erhebt Anspruch auf ' + shortName26(terrName26(d.tid, histYear26(s))),
      '',
      true,
    );
  }
  return html;
};
