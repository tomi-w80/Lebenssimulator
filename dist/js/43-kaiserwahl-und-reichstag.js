/*
 * Version 26 · Etappe 2 – Kaiserwahl, Kaiserhof, Reichstag und Kaiserreich 1871.
 *
 * - Königswahl in neun Schritten: Thronvakanz → Nachricht → Kandidatur → Gespräche mit den Kurfürsten →
 *   Bewertung → Abstimmung → Ergebnis → Titel → Krönung. Mehrheit: mehr als die Hälfte der Wähler
 *   (bei sieben Kurfürsten vier Stimmen); ohne Mehrheit Stichwahl der beiden Ersten.
 * - Der Kaiser wird gewählt, auch wenn sein Haus ihn unterstützt (Erbe des Stammlandes ≠ Kaiser).
 * - Kaiserhof: Reichsfinanzen, Einfluss, Ansehen, Unterstützung der Stände, Wahlkapitulation, Ämter,
 *   Rangerhöhungen, Schlichtung, Gesandtschaften.
 * - Reichstag mit Kurfürstenrat, Fürstenrat und Städtekollegium (entscheidende Stimme ab 1648),
 *   Vorlagen mit Kosten, Vor- und Nachteilen und Reichschronik.
 * - Kaiserreich 1871–1918: Kaiser = König von Preußen (keine Wahl), Reichskanzler, Bundesrat und
 *   Reichstag mit eigener Abgeordneten- und Beamtenlaufbahn.
 * Zustand: l.hist26.w.el (laufende Wahl), w.emp (fin, sup, inf, rep, prom, off, crowned, who),
 * w.rt (Reichstag mit offener Stimme), l.hist26.rt (Reichschronik), l.hist26.kr (Laufbahn ab 1871).
 */

// --- Daten (historisch belegt, vereinfacht) ---
const HIST_CHANCELLORS26 = [
  [1871, 'Otto von Bismarck'],
  [1890, 'Leo von Caprivi'],
  [1894, 'Chlodwig zu Hohenlohe-Schillingsfürst'],
  [1900, 'Bernhard von Bülow'],
  [1909, 'Theobald von Bethmann Hollweg'],
  [1917, 'Georg Michaelis, danach Georg von Hertling'],
  [1918, 'Max von Baden'],
];
// Reichstagswahlen im Kaiserreich
const HIST_RT_ELECTIONS26 = [1871, 1874, 1877, 1878, 1881, 1884, 1887, 1890, 1893, 1898, 1903, 1907, 1912];
// Gesetze des Reichstags im Kaiserreich (Jahr der Verabschiedung)
const HIST_KR_LAWS26 = [
  [1872, 'Kanzelparagraph und Schulaufsichtsgesetz (Kulturkampf)'],
  [1878, 'Sozialistengesetz'],
  [1883, 'Krankenversicherungsgesetz'],
  [1884, 'Unfallversicherungsgesetz'],
  [1889, 'Invaliditäts- und Altersversicherung'],
  [1896, 'Bürgerliches Gesetzbuch'],
  [1898, 'Erstes Flottengesetz'],
  [1902, 'Zolltarifgesetz'],
  [1906, 'Diäten für Reichstagsabgeordnete'],
  [1913, 'Wehrvorlage'],
];
// Staaten, die Gesandtschaften an den Kaiserhof schicken (Spieljahr ab)
const HIST_FOREIGN26 = [
  ['Königreich Frankreich', 1000, 1792],
  ['Königreich England', 1000, 1707],
  ['Königreich Großbritannien', 1707, 2000],
  ['Königreich Polen', 1025, 1795],
  ['Königreich Ungarn', 1000, 1918],
  ['Republik Venedig', 1000, 1797],
  ['Königreich Dänemark', 1000, 2000],
  ['Königreich Schweden', 1000, 2000],
  ['Kirchenstaat', 1000, 1870],
  ['Königreich Kastilien', 1000, 1479],
  ['Königreich Spanien', 1479, 2000],
  ['Osmanisches Reich', 1453, 1922],
  ['Russisches Kaiserreich', 1721, 1917],
  ['Französische Republik', 1792, 1804],
  ['Französisches Kaiserreich', 1804, 1815],
];
const RT_BILLS26 = [
  {
    k: 'peace',
    icon: '🕊️',
    name: (y) => (y >= 1495 ? 'Ewigen Landfrieden bekräftigen' : 'Landfrieden verkünden'),
    cost: 0,
    pro: 'Weniger Fehden: Zufriedenheit überall +3',
    con: 'Die Fürsten verlieren das Fehderecht',
    pref: { elector: 0, prince: -5, church: 15, city: 25 },
    eff: { sat: 3 },
    sup: 2,
  },
  {
    k: 'trade',
    icon: '⚖️',
    name: () => 'Handelsbedingungen verbessern (Binnenzölle senken)',
    cost: 0.1,
    pro: 'Wirtschaftskraft überall +3',
    con: 'Zolleinnahmen der Fürsten sinken',
    pref: { elector: -10, prince: -10, church: 0, city: 30 },
    eff: { eco: 3 },
    sup: 0,
  },
  {
    k: 'roads',
    icon: '🛣️',
    name: (y) => (y >= 1490 ? 'Reichsstraßen und Post ausbauen' : 'Straßen und Brücken ausbauen'),
    cost: 0.6,
    pro: 'Wirtschaftskraft +2 und Zufriedenheit +1 überall',
    con: 'Kostet die Reichsfinanzen',
    pref: { elector: 5, prince: 5, church: 0, city: 20 },
    eff: { eco: 2, sat: 1 },
    sup: 1,
  },
  {
    k: 'uni',
    icon: '🎓',
    name: () => 'Universitäten fördern',
    from: 1348,
    cost: 0.5,
    pro: 'Einfluss des Reiches +3, Wirtschaftskraft +1',
    con: 'Kostet die Reichsfinanzen',
    pref: { elector: 10, prince: 5, church: 15, city: 5 },
    eff: { eco: 1 },
    inf: 3,
    sup: 1,
  },
  {
    k: 'cities',
    icon: '🏘️',
    name: () => 'Städte stärken (Markt- und Stadtrechte)',
    cost: 0.2,
    pro: 'Reichsstädte: Wirtschaftskraft +6, Zufriedenheit +4',
    con: 'Fürsten fürchten um ihre Macht',
    pref: { elector: -15, prince: -15, church: -5, city: 40 },
    city: { eco: 6, sat: 4 },
    sup: -1,
  },
  {
    k: 'admin',
    icon: '🏛️',
    name: (y) =>
      y >= 1495
        ? 'Reichsverwaltung reformieren (Reichskammergericht, Reichskreise)'
        : 'Reichsverwaltung reformieren',
    cost: 0.4,
    pro: 'Einfluss des Kaisers +6, Zufriedenheit +2',
    con: 'Die Stände geben Rechte an das Reich ab',
    pref: { elector: -15, prince: -10, church: 5, city: 15 },
    eff: { sat: 2 },
    inf: 6,
    sup: -3,
  },
  {
    k: 'tax',
    icon: '💰',
    name: (y) =>
      'Gemeinsame Aufgaben finanzieren (' +
      (y >= 1521 ? 'Reichsmatrikel' : y >= 1495 ? 'Gemeiner Pfennig' : 'Reichssteuer') +
      ')',
    cost: 0,
    pro: 'Reichsfinanzen: einmalig das Dreifache der Jahreseinnahmen',
    con: 'Alle Stände zahlen: Zufriedenheit −2, Unterstützung −4',
    pref: { elector: -15, prince: -20, church: -10, city: -10 },
    eff: { sat: -2 },
    fin: 3,
    sup: -4,
  },
];
const KAISER_OFFICES26 = [
  ['vk', 'Reichsvizekanzler', 1000],
  ['rhr', 'Präsident des Reichshofrats', 1498],
  ['ges', 'Kaiserlicher Gesandter', 1000],
];

// --- Grundlagen ---
const kaiserreich26 = (l) => {
  const y = histYear26(l);
  return y >= 1871 && y < 1918 && !!l.hist26.w.emp;
};
// Wahlkaisertum: Heiliges Römisches Reich (im alternativen Verlauf auch nach 1806)
const elective26 = (l) => !!l.hist26.w.emp && histYear26(l) < 1871;
function personKey26(l, tid) {
  const r = l.hist26.w.t[tid]?.r;
  if (!r) return '';
  if (r.me) return 'me:' + l.name + ':' + (eraYear(l) - l.age);
  if (r.fam) return 'f:' + r.fam;
  return 'n:' + r.n + ':' + r.b;
}
const myCrown26 = (l) => String(l.hist26.w.emp?.who || '').startsWith('me');
function pseudoRel26(a, b) {
  let h = 7;
  for (const c of a + '|' + b) h = (h * 31 + c.charCodeAt(0)) | 0;
  return (Math.abs(h) % 51) - 20;
}
function voterGroup26(id, y) {
  if (isElector26(id, y)) return 'elector';
  const g = typeOf26(terrAt26(id, y)).group;
  return g === 'city' ? 'city' : g === 'church' ? 'church' : 'prince';
}
// Wer wählt? Ab 1257 die (späteren) Kurfürsten, davor die mächtigsten Fürsten.
function voters26(l) {
  const y = histYear26(l),
    w = l.hist26.w;
  const list = y >= 1257 ? electorsAt26(Math.max(y, 1356)) : [];
  const ok = list.filter((id) => w.t[id] && terrAt26(id, y));
  if (ok.length >= 5) return ok;
  return Object.keys(w.t)
    .filter((id) => ['kingdom', 'duchy', 'principality', 'church'].includes(typeOf26(terrAt26(id, y)).group))
    .sort((a, b) => (terrAt26(b, y)?.w || 0) - (terrAt26(a, y)?.w || 0))
    .slice(0, 7);
}
function canRun26(l) {
  const t = myTerr26(l);
  return (
    iRule26(l) && !underRegency26(l) && l.gender !== 'w' && l.age >= 18 && !!t && hereditary26(t) && t.w >= 20
  );
}
function npcCandidate26(l, tid) {
  const y = histYear26(l),
    r = rulerOf26(l, tid),
    t = terrAt26(tid, y);
  if (!r || r.g === 'w' || r.age < 18 || r.fam || !t || !hereditary26(t)) return null;
  return {
    id: 'c' + tid,
    tid,
    me: !!r.me,
    name: r.me ? l.name : r.name,
    house: r.house || t.h,
    inf: l.hist26.w.t[tid].inf || t.w,
  };
}

// --- Königswahl ---
function startElection26(l, year, reason) {
  const h = l.hist26,
    w = h.w;
  if (!w.emp || w.el || !elective26(l)) return;
  const y = histYear26(l),
    old = w.emp,
    data = byYear(HIST_EMPERORS26, y),
    voters = voters26(l);
  if (!voters.length) return;
  const cands = [];
  const add = (c, extra = {}) => c && !cands.some((x) => x.tid === c.tid) && cands.push({ ...c, ...extra });
  // 1. Das bisherige Kaiserhaus (Erbe des Stammlandes)
  if (old.tid && w.t[old.tid]) add(npcCandidate26(l, old.tid), { dyn: true });
  // 2. Das Haus, das historisch die Krone trägt
  if (!h.alt && data?.[2] && w.t[data[2]] && terrAt26(data[2], y)?.h === data[1])
    add(npcCandidate26(l, data[2]), { hist: true });
  for (const c of cands) if (!h.alt && data?.[1] && c.house === data[1]) c.hist = true;
  // 3. Die mächtigsten übrigen Fürsten
  const pool = [...new Set([...voters, ...Object.keys(w.t).filter((id) => (terrAt26(id, y)?.w || 0) >= 55)])]
    .map((id) => npcCandidate26(l, id))
    .filter((c) => c && !c.me)
    .sort((a, b) => b.inf - a.inf);
  for (const c of pool) if (cands.filter((x) => !x.me).length < 2) add(c);
  const mine = canRun26(l) ? cands.find((c) => c.me) : null;
  const el = {
    y: year,
    reason: reason || 'Der Thron ist frei.',
    phase: 'announce',
    voters,
    need: Math.floor(voters.length / 2) + 1,
    cands: cands.filter((c) => !c.me),
    noise: {},
    talks: {},
    reform: false,
    prom: 0,
    myVote: null,
    meCand: mine ? true : null,
    prevH: old.h,
  };
  if (mine) el.cands.unshift({ ...mine, me: true, name: l.name, house: h.house });
  for (const v of voters) {
    el.noise[v] = {};
    for (const c of el.cands) el.noise[v][c.id] = rand(-12, 12);
  }
  w.el = el;
  w.emp = { h: old.h, vac: true, since: year };
  chron26(l, '🔔', 'Thronvakanz: ' + el.reason + ' Die Wahl eines neuen Königs steht an.', false);
  const interactive = canRun26(l) || (voters.includes(h.terr) && iRule26(l) && !underRegency26(l));
  if (!interactive || !el.cands.length) return resolveElection26(l);
  chron26(
    l,
    '🗳️',
    'Königswahl ' +
      year +
      ': ' +
      (voters.includes(h.terr) ? 'Als Kurfürst bist du Wähler' : 'Du kannst kandidieren') +
      (voters.includes(h.terr) && canRun26(l) ? ' und kannst kandidieren.' : '.'),
    true,
  );
  if (typeof toast === 'function') toast('🗳️ Königswahl: Der Thron ist frei – im Bereich Reich geht es los.');
}
function electionScore26(l, el, v, c) {
  if (c.tid === v) return 200;
  const w = l.hist26.w,
    st = w.t[v],
    voter = st?.r;
  let sc = c.inf * 0.35 + (el.noise[v]?.[c.id] || 0);
  if (c.me) {
    sc += (st?.rel || 0) * 0.5;
    const talk = el.talks[v];
    sc += talk === 'envoy' ? 14 : talk === 'promise' ? 22 : talk === 'bond' ? 10 : 0;
    if (el.reform) sc += 5;
    sc += clamp((l.rep ?? 50) - 50, -20, 20) * 0.3;
    const mine = w.t[l.hist26.terr];
    sc += Math.min(10, (eraYear(l) - (mine?.since || eraYear(l))) / 2);
  } else sc += pseudoRel26(v, c.tid) * 0.5;
  if (voter?.h && voter.h === c.house) sc += 25;
  if (c.hist && !l.hist26.alt) sc += 28;
  if (c.dyn) sc += 6;
  return sc;
}
// Wen würde ein Kurfürst heute wählen?
function electionPick26(l, el, v, among) {
  if (v === l.hist26.terr && iRule26(l)) {
    const mineCand = among.find((c) => c.me);
    if (mineCand) return mineCand.id;
    if (el.myVote && among.some((c) => c.id === el.myVote)) return el.myVote;
  }
  return among.map((c) => [c.id, electionScore26(l, el, v, c)]).sort((a, b) => b[1] - a[1])[0]?.[0];
}
function resolveElection26(l) {
  const h = l.hist26,
    w = h.w,
    el = w.el;
  if (!el) return;
  const y = eraYear(l),
    active = el.cands.filter((c) => !c.me || el.meCand);
  if (!active.length) {
    delete w.el;
    return;
  }
  const count = (among) => {
    const votes = {};
    for (const v of el.voters) votes[v] = electionPick26(l, el, v, among);
    const tally = {};
    for (const c of among) tally[c.id] = 0;
    for (const v of Object.values(votes)) if (v in tally) tally[v]++;
    return { votes, tally };
  };
  let round = 1,
    res = count(active);
  const top = Object.entries(res.tally).sort((a, b) => b[1] - a[1]);
  if (top[0][1] < el.need && top.length > 1) {
    round = 2;
    res = count(active.filter((c) => c.id === top[0][0] || c.id === top[1][0]));
  }
  const win = Object.entries(res.tally).sort(
    (a, b) =>
      b[1] - a[1] || el.cands.find((c) => c.id === b[0]).inf - el.cands.find((c) => c.id === a[0]).inf,
  )[0][0];
  const c = el.cands.find((x) => x.id === win);
  Object.assign(el, { phase: 'result', votes: res.votes, tally: res.tally, round, winner: win });
  const n = res.tally[win] + ' von ' + el.voters.length + ' Stimmen';
  if (c.me) {
    const t = myTerr26(l);
    w.emp = {
      h: h.house,
      tid: h.terr,
      since: y,
      who: personKey26(l, h.terr),
      crowned: false,
      fin: reichIncome26(l) * 2,
      sup: clamp(50 + Object.values(res.votes).filter((v) => v === win).length * 3 - el.prom * 3),
      inf: clamp(35 + Math.round(t.w / 3) - el.prom * 4),
      rep: 55,
      prom: el.prom,
      off: {},
      lastRt: y,
    };
    h.elections = (h.elections || 0) + 1;
    chron26(l, '🗳️', 'Königswahl ' + y + ': Du wirst zum römisch-deutschen König gewählt (' + n + ').', true);
    if (!h.alt && el.cands.some((x) => x.hist && !x.me))
      chron26(
        l,
        '📌',
        'Abweichung von der Geschichte: Die Krone geht an dein Haus statt an das historische.',
        true,
      );
  } else {
    w.emp = { h: c.house, tid: c.tid, since: y, who: personKey26(l, c.tid), crowned: true };
    chron26(l, '🗳️', 'Königswahl ' + y + ': ' + c.name + ' wird zum König gewählt (' + n + ').', !!el.meCand);
    if (el.meCand) {
      chron26(l, '🔁', 'Du hast die Wahl verloren. Bei der nächsten Wahl kannst du erneut antreten.', true);
      h.lostElections = (h.lostElections || 0) + 1;
    }
  }
  // Wer für dich gestimmt hat, bleibt dir gewogen.
  for (const [v, pick] of Object.entries(res.votes))
    if (w.t[v]) w.t[v].rel = clamp(w.t[v].rel + (el.cands.find((x) => x.id === pick)?.me ? 6 : 0), -100, 100);
  h.lastElection = { ...el };
  delete w.el;
}
// Spieleraktionen
function electionCandidacy26(yes) {
  const el = s.hist26.w.el;
  if (!el || el.phase !== 'announce') return;
  if (yes && canRun26(s)) {
    if (!el.cands.some((c) => c.me)) {
      const t = myTerr26(s);
      el.cands.unshift({
        id: 'c' + t.id,
        tid: t.id,
        me: true,
        name: s.name,
        house: s.hist26.house,
        inf: s.hist26.w.t[t.id].inf || t.w,
      });
      for (const v of el.voters) el.noise[v]['c' + t.id] = rand(-12, 12);
    }
    el.meCand = true;
    chron26(s, '📣', 'Du erklärst deine Kandidatur für die Königswahl.', true);
  } else el.meCand = false;
  el.phase = 'campaign';
  electionModal26();
}
function electionTalk26(v, kind) {
  const el = s.hist26.w.el,
    st = s.hist26.w.t[v],
    t = terrAt26(v, histYear26(s));
  if (!el || el.phase !== 'campaign' || !el.meCand || el.talks[v] || !st) return;
  if (kind === 'envoy') {
    const cost = price(s, Math.round(15000 * (1 + t.w / 40)));
    if (s.cash < cost) return toast('Dein Privatvermögen reicht für die Gesandtschaft nicht.');
    s.cash = round2(s.cash - cost);
    st.rel = clamp(st.rel + rand(6, 14), -100, 100);
  }
  if (kind === 'promise') el.prom++;
  if (kind === 'bond') st.rel = clamp(st.rel + rand(4, 10), -100, 100);
  el.talks[v] = kind;
  electionModal26();
}
function electionReform26() {
  const el = s.hist26.w.el;
  if (!el || el.reform || !el.meCand) return;
  el.reform = true;
  chron26(s, '📜', 'Du stellst den Kurfürsten ein Reformprogramm für das Reich vor.', true);
  electionModal26();
}
function electionToVote26() {
  const el = s.hist26.w.el;
  if (!el) return;
  el.phase = 'vote';
  electionModal26();
}
function electionMyVote26(id) {
  const el = s.hist26.w.el;
  if (!el || el.phase !== 'vote') return;
  el.myVote = id;
  electionModal26();
}
function electionHold26() {
  if (!s.hist26.w.el) return;
  resolveElection26(s);
  electionModal26(true);
  render();
}
function coronation26() {
  const e = s.hist26.w.emp;
  if (!e || !myCrown26(s) || e.crowned) return;
  const y = histYear26(s),
    place = y < 1562 ? 'im Dom zu Aachen' : 'im Dom zu Frankfurt am Main',
    cost = price(s, 250000);
  if (s.cash < cost) return toast('Die Krönungsfeier kostet ' + fmt(cost) + ' aus deinem Privatvermögen.');
  s.cash = round2(s.cash - cost);
  e.crowned = true;
  e.rep = clamp(e.rep + 8);
  chron26(
    s,
    '👑',
    'Krönung ' +
      place +
      (y < 1508 ? '; die Kaiserkrönung ist im Spiel damit zusammengefasst' : '') +
      '. Du bist ' +
      emperorTitle26(s, s.gender) +
      '.',
    true,
  );
  closeModal();
  finish('👑 Krönung ' + place + '.');
}
const ELECTION_STEPS26 = [
  'Thron frei',
  'Nachricht',
  'Kandidatur',
  'Gespräche',
  'Bewertung',
  'Abstimmung',
  'Ergebnis',
  'Titel',
  'Krönung',
];
function electionModal26(showResult) {
  const h = s.hist26,
    w = h.w,
    el = w.el || (showResult ? h.lastElection : null),
    y = histYear26(s);
  if (!el) return toast('Derzeit findet keine Königswahl statt.');
  const step =
    el.phase === 'announce'
      ? 2
      : el.phase === 'campaign'
        ? 3
        : el.phase === 'vote'
          ? 5
          : myCrown26(s) && !w.emp?.crowned
            ? 7
            : 8;
  const steps =
    '<ol class="steps26">' +
    ELECTION_STEPS26.map(
      (n, i) => '<li class="' + (i < step ? 'done' : i === step ? 'on' : '') + '">' + n + '</li>',
    ).join('') +
    '</ol>';
  const candName = (id) => {
    const c = el.cands.find((x) => x.id === id);
    return c ? (c.me ? 'Du' : c.name) : '–';
  };
  const voterRow = (v) => {
    const t = terrAt26(v, y),
      r = rulerOf26(s, v),
      st = w.t[v];
    const lean =
      el.phase === 'result'
        ? candName(el.votes[v])
        : candName(
            electionPick26(
              s,
              el,
              v,
              el.cands.filter((c) => !c.me || el.meCand),
            ),
          );
    let actions = '';
    if (el.phase === 'campaign' && el.meCand && !r?.me) {
      if (el.talks[v])
        actions =
          '<small>✓ ' +
          { envoy: 'Gesandtschaft', promise: 'Zusage', bond: 'Bündnis' }[el.talks[v]] +
          '</small>';
      else
        actions =
          '<div class="button-row">' +
          btn('Gesandtschaft', "electionTalk26('" + v + "','envoy')") +
          btn('Zusage', "electionTalk26('" + v + "','promise')") +
          (st.rel >= 25 ? btn('Bündnis', "electionTalk26('" + v + "','bond')") : '') +
          '</div>';
    }
    return (
      '<div class="elector26"><b>' +
      esc(rulerTitle26(t, r?.g || 'm', y)) +
      '</b><span class="small">' +
      esc(r?.me ? 'Du' : (r?.name || '') + ' · ' + relLabel26(st?.rel || 0)) +
      ' · ' +
      (el.phase === 'result' ? 'Stimme: ' : 'Neigt zu: ') +
      esc(lean) +
      '</span>' +
      actions +
      '</div>'
    );
  };
  let body = '';
  if (el.phase === 'announce')
    body =
      '<p>' +
      esc(el.reason) +
      ' Die Wähler treten in Frankfurt zusammen. Für die Wahl braucht es ' +
      el.need +
      ' von ' +
      el.voters.length +
      ' Stimmen.</p>' +
      '<p class="small">Kandidaten: ' +
      el.cands
        .filter((c) => !c.me)
        .map((c) => esc(c.name))
        .join(', ') +
      '</p><div class="button-row">' +
      (canRun26(s)
        ? btn('Kandidatur erklären', 'electionCandidacy26(true)', 'primary') +
          btn('Nicht kandidieren', 'electionCandidacy26(false)')
        : btn('Weiter', 'electionCandidacy26(false)', 'primary')) +
      '</div>' +
      (canRun26(s)
        ? ''
        : '<p class="small">Kandidieren können regierende, volljährige Fürsten erblicher Herrschaften.</p>');
  else if (el.phase === 'campaign')
    body =
      (el.meCand
        ? '<p class="small">Gespräche: Eine <b>Gesandtschaft</b> kostet Privatvermögen und verbessert die Beziehung. Eine <b>Zusage</b> (Wahlkapitulation) gewinnt Stimmen, schränkt aber später deinen Einfluss als Kaiser ein. Ein <b>Bündnis</b> ist nur mit freundlich gesinnten Häusern möglich. Mit jedem Kurfürsten ist ein Gespräch möglich.</p>' +
          '<div class="button-row">' +
          btn(
            el.reform ? 'Reformprogramm vorgestellt ✓' : 'Reformprogramm vorstellen',
            'electionReform26()',
            'secondary',
            el.reform,
          ) +
          '</div>'
        : '<p class="small">Du kandidierst nicht. Beobachte die Gespräche und gib als Kurfürst deine Stimme ab.</p>') +
      '<h3>Wähler</h3>' +
      el.voters.map(voterRow).join('') +
      '<div class="button-row">' +
      btn('Zur Abstimmung', 'electionToVote26()', 'primary') +
      '</div>';
  else if (el.phase === 'vote') {
    const mineVoter = el.voters.includes(h.terr) && iRule26(s);
    const pool = el.cands.filter((c) => !c.me || el.meCand);
    body =
      '<h3>Bewertung der Kandidaten</h3>' +
      el.voters.map(voterRow).join('') +
      (mineVoter && !el.meCand
        ? '<h3>Deine Stimme</h3><div class="button-row">' +
          pool
            .map((c) =>
              btn(
                c.name + (el.myVote === c.id ? ' ✓' : ''),
                "electionMyVote26('" + c.id + "')",
                el.myVote === c.id ? 'primary' : 'secondary',
              ),
            )
            .join('') +
          '</div>'
        : '') +
      '<div class="button-row">' +
      btn('Abstimmung durchführen', 'electionHold26()', 'primary') +
      '</div>';
  } else {
    const winner = el.cands.find((c) => c.id === el.winner);
    body =
      '<p><b>' +
      esc(winner?.me ? 'Du bist gewählt!' : winner?.name + ' ist gewählt.') +
      '</b>' +
      (el.round === 2 ? ' (Stichwahl)' : '') +
      '</p>' +
      simpleMetrics(
        el.cands
          .filter((c) => c.id in (el.tally || {}))
          .map((c) => [
            c.me ? 'Du' : c.name,
            el.tally[c.id] + (el.tally[c.id] === 1 ? ' Stimme' : ' Stimmen'),
          ]),
      ) +
      '<h3>Stimmen</h3>' +
      el.voters.map(voterRow).join('') +
      (winner?.me && myCrown26(s) && !w.emp.crowned
        ? '<p class="small">Titel bis zur Krönung: Römisch-deutscher König. ' +
          (y < 1562 ? 'Gekrönt wird in Aachen.' : 'Seit 1562 wird in Frankfurt gekrönt.') +
          '</p><div class="button-row">' +
          btn('Krönung feiern', 'coronation26()', 'primary') +
          '</div>'
        : winner?.me
          ? ''
          : el.meCand
            ? '<p class="small">Du kannst bei der nächsten Wahl erneut antreten.</p>'
            : '');
  }
  modal(
    'Königswahl ' + el.y,
    steps + body + '<div class="button-row">' + btn('Schließen', 'closeModal()') + '</div>',
  );
}

// Thronwechsel im Kaiserhaus → Wahl (nur Wahlkaisertum, nicht 1871–1918).
emperorVacancy26 = function (l, year) {
  const w = l.hist26.w;
  if (!w.emp) return;
  if (!elective26(l)) {
    // Kaiserreich: erblich mit der preußischen Krone
    if (w.emp.tid) w.emp.who = personKey26(l, w.emp.tid);
    return;
  }
  const old = w.emp.tid ? rulerOf26(l, w.emp.tid) : null;
  startElection26(
    l,
    year,
    old ? 'Im Haus des Kaisers hat die Herrschaft gewechselt.' : 'Der Kaiser ist gestorben.',
  );
};
function empInitWho26(l) {
  const e = l?.hist26?.w?.emp;
  if (e?.tid && !e.vac && e.who === undefined) e.who = personKey26(l, e.tid);
}
function empCheck26(l, year) {
  const w = l.hist26.w,
    e = w.emp;
  if (!e || e.vac || w.el) return;
  if (e.tid) {
    const key = personKey26(l, e.tid);
    if (e.who === undefined) e.who = key;
    else if (key !== e.who) {
      if (elective26(l)) startElection26(l, year, 'Der Kaiser ist gestorben.');
      else e.who = key;
    }
  }
}

// --- Kaiserhof (Spieler als Kaiser) ---
function reichIncome26(l) {
  const y = histYear26(l),
    w = l.hist26.w;
  let sum = 0;
  for (const id of Object.keys(w.t)) {
    const t = terrAt26(id, y);
    if (t) sum += terrIncome26(w.t[id], t, eraYear(l)) * (typeOf26(t).group === 'city' ? 0.04 : 0.004);
  }
  return Math.round(sum);
}
function kaiserYear26(l, year) {
  const h = l.hist26,
    e = h.w.emp;
  if (!e || !amEmperor26(l)) return;
  e.fin ??= 0;
  e.sup ??= 50;
  e.inf ??= 50;
  e.rep ??= 50;
  e.off ||= {};
  const inc = reichIncome26(l);
  let pay = 0;
  for (const o of Object.values(e.off)) {
    pay += o.pay;
    e.inf = clamp(e.inf + (o.c - 50) / 40);
    if (o.lo < 35 && rand(1, 100) <= 15) {
      e.sup = clamp(e.sup - 3);
      chron26(l, '🗝️', o.t + ' ' + o.n + ' handelt eigenmächtig – das Ansehen des Hofes leidet.', true);
    }
  }
  e.fin = Math.round(e.fin + inc * 0.7 - pay);
  e.sup = clamp(e.sup + (e.sup < 50 ? 1 : e.sup > 50 ? -1 : 0));
  if (year - (e.lastRt || year) >= 6) e.sup = clamp(e.sup - 1);
  if (!e.dispute && rand(1, 100) <= 25) {
    const ids = Object.keys(h.w.t).filter((id) => id !== h.terr && h.w.t[id].r && !h.w.t[id].r.me);
    const a = pick(ids),
      b = pick(ids.filter((x) => x !== a));
    if (a && b) e.dispute = { a, b, y: year };
  } else if (e.dispute && year - e.dispute.y >= 2) {
    e.sup = clamp(e.sup - 4);
    chron26(
      l,
      '⚔️',
      'Der Streit zwischen ' +
        terrAt26(e.dispute.a, histYear26(l))?.n +
        ' und ' +
        terrAt26(e.dispute.b, histYear26(l))?.n +
        ' bleibt ungeschlichtet.',
      true,
    );
    delete e.dispute;
  }
}
function kaiserhofModal26() {
  const h = s.hist26,
    w = h.w,
    e = w.emp,
    y = histYear26(s);
  if (!amEmperor26(s)) return toast('Du trägst keine Krone des Reiches.');
  if (kaiserreich26(s)) return kaiserreichModal26();
  const dyn = Object.values(w.t).filter((st) => st.r?.me || (st.r?.h && st.r.h === h.house)).length;
  const duties = [
    !e.crowned ? '👑 Die Krönung steht noch aus.' : '',
    eraYear(s) - (e.lastRt || eraYear(s)) >= 5
      ? '🏛️ Ein Reichstag ist überfällig – die Stände erwarten ihn.'
      : '',
    e.dispute
      ? '⚔️ Streit zwischen ' +
        terrAt26(e.dispute.a, y)?.n +
        ' und ' +
        terrAt26(e.dispute.b, y)?.n +
        ' wartet auf Schlichtung.'
      : '',
    e.prom ? '📜 Wahlkapitulation: ' + e.prom + ' Zusage(n) an die Kurfürsten binden dich.' : '',
  ].filter(Boolean);
  modal(
    'Kaiserhof',
    '<p class="small">' +
      esc(myTitle26(s)) +
      ' · seit ' +
      e.since +
      '</p>' +
      simpleMetrics([
        ['Privatvermögen', fmt(s.cash)],
        ['Reichsfinanzen', money26(e.fin || 0)],
        ['Politischer Einfluss', Math.round(e.inf) + ' %'],
        ['Ansehen', Math.round(e.rep) + ' %'],
        ['Unterstützung der Stände', Math.round(e.sup) + ' %'],
        ['Dynastie', dyn + ' Herrschaft' + (dyn === 1 ? '' : 'en') + ' des Hauses'],
      ]) +
      '<p class="small">Der Kaiser regiert nicht allein: Steuern, Reformen und Gesetze brauchen die Zustimmung des Reichstags. Reichsfinanzen, Staatskasse und Privatvermögen sind getrennt.</p>' +
      (duties.length
        ? '<h3>Verpflichtungen</h3><ul class="duties26">' +
          duties.map((d) => '<li>' + esc(d) + '</li>').join('') +
          '</ul>'
        : '') +
      '<div class="simple-list">' +
      (!e.crowned ? simpleItem('👑', 'Krönung', 'Feierliche Krönung', 'coronation26()') : '') +
      simpleItem(
        '🏛️',
        rtName26(y) + ' einberufen',
        'Vorlagen für Handel, Wege, Bildung, Städte, Verwaltung und Finanzen',
        'reichstagModal26()',
      ) +
      simpleItem(
        '⚖️',
        'Streit schlichten',
        e.dispute ? 'Vermittlung zwischen zwei Herrschaften' : 'Derzeit kein Streit',
        'kaiserMediate26()',
        !e.dispute,
      ) +
      simpleItem(
        '🎖️',
        'Rangerhöhung verleihen',
        'Grafen in den Fürstenstand erheben (einmal pro Jahr)',
        'kaiserElevateModal26()',
        !!s.used.el26,
      ) +
      simpleItem(
        '🗝️',
        'Vertraute in Ämter berufen',
        KAISER_OFFICES26.filter((o) => y >= o[2])
          .map((o) => o[1])
          .join(', '),
        'kaiserOfficesModal26()',
      ) +
      simpleItem(
        '🤝',
        'Gesandtschaft empfangen',
        'Gäste aus anderen Staaten (einmal pro Jahr)',
        'kaiserGuests26()',
        !!s.used.gu26,
      ) +
      simpleItem('📖', 'Reichschronik', 'Wahlen, Reichstage und Beschlüsse', 'reichsChronikModal26()') +
      '</div><div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function kaiserMediate26() {
  const e = s.hist26.w.emp,
    w = s.hist26.w;
  if (!amEmperor26(s) || !e.dispute) return;
  const { a, b } = e.dispute,
    ok = rand(1, 100) <= 35 + e.inf / 2;
  const y = histYear26(s),
    names = terrAt26(a, y)?.n + ' und ' + terrAt26(b, y)?.n;
  if (ok) {
    e.sup = clamp(e.sup + 4);
    e.rep = clamp(e.rep + 3);
    for (const id of [a, b]) if (w.t[id]) w.t[id].rel = clamp(w.t[id].rel + 8, -100, 100);
    chron26(s, '⚖️', 'Der Kaiser schlichtet den Streit zwischen ' + names + '.', true);
  } else {
    e.sup = clamp(e.sup - 2);
    chron26(s, '⚖️', 'Die Vermittlung zwischen ' + names + ' scheitert.', true);
  }
  delete e.dispute;
  kaiserhofModal26();
  finish(ok ? 'Streit geschlichtet.' : 'Die Vermittlung ist gescheitert.');
}
function kaiserElevateModal26() {
  const y = histYear26(s),
    w = s.hist26.w;
  const list = Object.keys(w.t).filter(
    (id) => typeOf26(terrAt26(id, y)).group === 'county' && !w.t[id].fu && w.t[id].r && !w.t[id].r.me,
  );
  modal(
    'Rangerhöhung',
    '<p class="small">Der Kaiser konnte Grafen in den Fürstenstand erheben (gefürstete Grafen). Das bringt Gebühren in die Reichsfinanzen und Dankbarkeit des Hauses.</p><div class="simple-list">' +
      (list.length
        ? list
            .map((id) =>
              simpleItem('🎖️', terrName26(id, y), rulerName26(w.t[id].r), "kaiserElevate26('" + id + "')"),
            )
            .join('')
        : '<p class="small">Keine Grafschaft wartet auf eine Rangerhöhung.</p>') +
      '</div><div class="button-row">' +
      btn('Zurück', 'kaiserhofModal26()') +
      '</div>',
  );
}
function kaiserElevate26(id) {
  const w = s.hist26.w,
    st = w.t[id],
    e = w.emp,
    y = histYear26(s),
    t = terrAt26(id, y);
  if (!amEmperor26(s) || !st || st.fu || s.used.el26) return;
  st.fu = eraYear(s);
  st.rel = clamp(st.rel + 20, -100, 100);
  st.inf = clamp(st.inf + 5);
  e.fin = Math.round((e.fin || 0) + terrIncome26(st, t, eraYear(s)) * 0.2);
  e.sup = clamp(e.sup + 1);
  s.used.el26 = true;
  chron26(s, '🎖️', rulerName26(st.r) + ' wird vom Kaiser in den Fürstenstand erhoben (' + t.n + ').', true);
  kaiserhofModal26();
  finish('Rangerhöhung verliehen.');
}
// Gefürstete Grafen tragen den erhöhten Titel.
const rulerTitleRank26 = rulerTitle26;
rulerTitle26 = function (t, g, year) {
  const title = rulerTitleRank26(t, g, year),
    st = typeof s !== 'undefined' && s?.hist26?.w?.t?.[t?.id];
  if (st?.fu && typeOf26(t).group === 'county') return (g === 'w' ? 'Gefürstete ' : 'Gefürsteter ') + title;
  return title;
};
function kaiserOfficesModal26() {
  const e = s.hist26.w.emp,
    y = histYear26(s);
  if (!amEmperor26(s)) return;
  e.off ||= {};
  e.cand ||= {};
  if (e.candY !== eraYear(s)) {
    e.candY = eraYear(s);
    e.cand = {};
    for (const [k] of KAISER_OFFICES26)
      e.cand[k] = [0, 1, 2].map(() => ({
        n: pick(HIST_NAMES26.m) + ' von ' + pick(HIST_NOBLE_FAMILIES26),
        c: rand(30, 95),
        lo: rand(25, 95),
        pay: Math.round(reichIncome26(s) * (rand(4, 10) / 100)),
      }));
  }
  modal(
    'Ämter am Kaiserhof',
    '<p class="small">Jedes Amt kostet ein jährliches Gehalt aus den Reichsfinanzen. Kompetenz stärkt deinen Einfluss, geringe Loyalität kann Ärger bringen.</p>' +
      KAISER_OFFICES26.filter((o) => y >= o[2])
        .map(([k, name]) => {
          const cur = e.off[k];
          return (
            '<h3>' +
            esc(name) +
            '</h3><p class="small">' +
            (cur
              ? 'Im Amt: ' + esc(cur.n) + ' · Kompetenz ' + cur.c + ' · Loyalität ' + cur.lo
              : 'Unbesetzt') +
            '</p><div class="simple-list">' +
            e.cand[k]
              .map((c, i) =>
                simpleItem(
                  '🧑‍⚖️',
                  c.n,
                  'Kompetenz ' + c.c + ' · Loyalität ' + c.lo + ' · Gehalt ' + money26(c.pay) + '/Jahr',
                  "kaiserAppoint26('" + k + "'," + i + ')',
                ),
              )
              .join('') +
            '</div>'
          );
        })
        .join('') +
      '<div class="button-row">' +
      btn('Zurück', 'kaiserhofModal26()') +
      '</div>',
  );
}
function kaiserAppoint26(k, i) {
  const e = s.hist26.w.emp,
    c = e?.cand?.[k]?.[i],
    o = KAISER_OFFICES26.find((x) => x[0] === k);
  if (!amEmperor26(s) || !c || !o) return;
  e.off[k] = { ...c, t: o[1] };
  e.cand[k].splice(i, 1);
  chron26(s, '🗝️', c.n + ' wird ' + o[1] + '.', true);
  kaiserOfficesModal26();
  finish(c.n + ' ist ' + o[1] + '.');
}
function kaiserGuests26() {
  const e = s.hist26.w.emp,
    y = histYear26(s);
  if (!amEmperor26(s) || s.used.gu26) return;
  const from = pick(HIST_FOREIGN26.filter(([, a, b]) => y >= a && y < b))?.[0] || 'Königreich Frankreich',
    cost = Math.round(reichIncome26(s) * 0.15);
  e.fin = Math.round((e.fin || 0) - cost);
  e.rep = clamp(e.rep + rand(3, 7));
  s.used.gu26 = true;
  chron26(s, '🤝', 'Eine Gesandtschaft aus dem ' + from + ' wird am Kaiserhof empfangen.', true);
  kaiserhofModal26();
  finish('Gesandtschaft aus dem ' + from + ' empfangen.');
}

// --- Reichstag ---
const rtName26 = (y) => (y >= 1663 ? 'Immerwährender Reichstag' : y >= 1495 ? 'Reichstag' : 'Hoftag');
function rtMembers26(l) {
  const y = histYear26(l),
    w = l.hist26.w,
    m = { elector: [], prince: [], city: [] };
  for (const id of Object.keys(w.t)) {
    const t = terrAt26(id, y);
    if (!t || typeOf26(t).group === 'land') continue;
    const g = voterGroup26(id, y);
    if (g === 'city' && y < 1489) continue;
    m[g === 'church' ? 'prince' : g].push(id);
  }
  return m;
}
function billLean26(l, id, b, noise = true) {
  const w = l.hist26.w,
    st = w.t[id],
    y = histYear26(l),
    e = w.emp;
  let v = b.pref[voterGroup26(id, y)] || 0;
  v += (st.sat - 50) * 0.1;
  if (myCrown26(l)) v += (st.rel || 0) * 0.25 + ((e.sup ?? 50) - 50) * 0.4;
  else v += 5;
  if (b.k === 'tax' && st.tr < 0) v -= 10;
  if (noise) v += rand(-18, 18);
  return v;
}
function billCost26(l, b) {
  return Math.round(reichIncome26(l) * b.cost * 2);
}
function voteBill26(l, b, myVote) {
  const h = l.hist26,
    w = h.w,
    y = histYear26(l),
    m = rtMembers26(l),
    res = {};
  for (const [g, ids] of Object.entries(m)) {
    res[g] = [0, 0];
    for (const id of ids) {
      const yes = id === h.terr && iRule26(l) && myVote != null ? myVote : billLean26(l, id, b) > 0;
      res[g][yes ? 0 : 1]++;
    }
  }
  const pass = (g) => res[g][0] > res[g][1];
  const ok = pass('elector') && pass('prince') && (y < 1648 || !m.city.length || pass('city'));
  if (ok) {
    for (const [id, st] of Object.entries(w.t)) {
      const fx = b.city ? (typeOf26(terrAt26(id, y)).group === 'city' ? b.city : null) : b.eff;
      if (fx) for (const [k, v] of Object.entries(fx)) st[k] = clamp(st[k] + v);
    }
    if (myCrown26(l) && w.emp) {
      const e = w.emp;
      e.fin = Math.round((e.fin || 0) - billCost26(l, b) + (b.fin ? reichIncome26(l) * b.fin : 0));
      if (b.inf) e.inf = clamp(e.inf + b.inf);
    }
  }
  if (myCrown26(l) && w.emp) w.emp.sup = clamp((w.emp.sup ?? 50) + (ok ? b.sup : -2));
  const name = b.name(y);
  (h.rt ||= []).unshift({
    y: eraYear(l),
    n: name,
    i: b.icon,
    ok,
    res,
    mine: myVote ?? null,
    by: myCrown26(l),
  });
  if (h.rt.length > 80) h.rt.length = 80;
  chron26(
    l,
    '🏛️',
    rtName26(y) + ': „' + name + '“ ' + (ok ? 'beschlossen' : 'abgelehnt') + '.',
    myCrown26(l) || myVote != null,
  );
  return { ok, res, name };
}
function rtBills26(l) {
  const y = histYear26(l);
  return RT_BILLS26.filter((b) => y >= (b.from || 0));
}
function reichstagModal26() {
  const h = s.hist26,
    w = h.w,
    y = histYear26(s);
  if (!w.emp && !(h.alt && y < 1871))
    return toast('Es gibt derzeit keinen Reichstag des Heiligen Römischen Reiches.');
  if (kaiserreich26(s)) return kaiserreichModal26();
  const m = rtMembers26(s),
    pending = w.rt && RT_BILLS26.find((b) => b.k === w.rt.k),
    member = iRule26(s) && Object.values(m).some((ids) => ids.includes(h.terr));
  const colleges =
    '<p class="small">Kurfürstenrat ' +
    m.elector.length +
    ' · Fürstenrat ' +
    m.prince.length +
    ' (weltliche und geistliche Fürsten)' +
    (y >= 1489
      ? ' · Städtekollegium ' + m.city.length + (y < 1648 ? ' (beratend, entscheidend erst ab 1648)' : '')
      : '') +
    (y >= 1663 ? ' · tagt seit 1663 dauerhaft in Regensburg' : '') +
    '</p>';
  const billCard = (b, action, label) => {
    const top = Object.values(m)
      .flat()
      .sort((a, c) => (terrAt26(c, y)?.w || 0) - (terrAt26(a, y)?.w || 0))
      .slice(0, 5);
    const yes = Object.values(m)
        .flat()
        .filter((id) => billLean26(s, id, b, false) > 0).length,
      all = Object.values(m).flat().length;
    const cost = billCost26(s, b);
    return (
      '<div class="bill26"><b>' +
      b.icon +
      ' ' +
      esc(b.name(y)) +
      '</b><span class="small">✅ ' +
      esc(b.pro) +
      '</span><span class="small">⚠️ ' +
      esc(b.con) +
      '</span><span class="small">💰 Reichsfinanzen: ' +
      (b.fin ? '+' + money26(reichIncome26(s) * b.fin) : cost ? '−' + money26(cost) : '±0') +
      ' · Verhältnis Kaiser–Stände ' +
      (b.sup > 0 ? '+' : '') +
      b.sup +
      '</span><span class="small">🗳️ Erwartete Zustimmung ' +
      Math.round((yes / Math.max(1, all)) * 100) +
      ' % · ' +
      top
        .map(
          (id) => shortName26(terrName26(id, y)) + (billLean26(s, id, b, false) > 0 ? ' dafür' : ' dagegen'),
        )
        .join(', ') +
      '</span>' +
      (action ? '<div class="button-row">' + action + '</div>' : '') +
      '</div>'
    );
  };
  let body = colleges;
  if (amEmperor26(s)) {
    const used = !!s.used.rt26;
    body +=
      '<p class="small">Als Kaiser legst du dem ' +
      rtName26(y) +
      ' eine Vorlage vor (einmal pro Jahr). Kurfürsten und Fürsten müssen zustimmen' +
      (y >= 1648 ? ', ebenso die Städte' : '') +
      '.</p>' +
      rtBills26(s)
        .map((b) =>
          billCard(
            b,
            btn(
              'Vorlegen',
              "rtPropose26('" + b.k + "')",
              'primary',
              used || (w.emp.fin || 0) < billCost26(s, b),
            ),
          ),
        )
        .join('');
  } else if (pending && member)
    body +=
      '<p>Der ' +
      rtName26(y) +
      ' berät. Deine Stimme:</p>' +
      billCard(pending, btn('Dafür', 'rtMyVote26(true)', 'primary') + btn('Dagegen', 'rtMyVote26(false)'));
  else if (pending) body += '<p>Der ' + rtName26(y) + ' berät:</p>' + billCard(pending, '');
  else
    body +=
      '<p class="small">Derzeit tagt kein ' +
      rtName26(y) +
      '. Der Kaiser beruft ihn ein; als Reichsstand stimmst du dann mit ab.</p>';
  modal(
    rtName26(y),
    body +
      '<div class="button-row">' +
      btn('Reichschronik', 'reichsChronikModal26()') +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function rtPropose26(k) {
  const b = RT_BILLS26.find((x) => x.k === k),
    e = s.hist26.w.emp;
  if (!b || !amEmperor26(s) || s.used.rt26 || (e.fin || 0) < billCost26(s, b)) return;
  s.used.rt26 = true;
  e.lastRt = eraYear(s);
  const r = voteBill26(s, b, null);
  rtResultModal26(r);
  render();
}
function rtMyVote26(yes) {
  const w = s.hist26.w,
    b = w.rt && RT_BILLS26.find((x) => x.k === w.rt.k);
  if (!b) return;
  delete w.rt;
  const r = voteBill26(s, b, yes);
  rtResultModal26(r);
  render();
}
function rtResultModal26(r) {
  const y = histYear26(s),
    row = (n, g) => (r.res[g] ? n + ': ' + r.res[g][0] + ' dafür, ' + r.res[g][1] + ' dagegen' : '');
  modal(
    rtName26(y) + ': ' + (r.ok ? 'beschlossen' : 'abgelehnt'),
    '<p><b>' +
      esc(r.name) +
      '</b></p><p class="small">' +
      [row('Kurfürstenrat', 'elector'), row('Fürstenrat', 'prince'), y >= 1489 ? row('Städte', 'city') : '']
        .filter(Boolean)
        .map(esc)
        .join('<br>') +
      '</p><div class="button-row">' +
      btn('Reichschronik', 'reichsChronikModal26()') +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function reichsChronikModal26() {
  const h = s.hist26,
    list = h.rt || [],
    wahl = (h.chron || []).filter((e) => /Königswahl|Krönung|Kaiserproklamation/.test(e.t));
  modal(
    'Reichschronik',
    '<h3>Wahlen und Krönungen</h3><ul class="chron26">' +
      (wahl.length
        ? wahl
            .slice(0, 30)
            .map((e) => '<li><b>' + e.y + '</b> ' + e.i + ' ' + esc(e.t) + '</li>')
            .join('')
        : '<li>Noch keine Einträge.</li>') +
      '</ul><h3>Reichstage und Beschlüsse</h3><ul class="chron26">' +
      (list.length
        ? list
            .slice(0, 40)
            .map(
              (e) =>
                '<li><b>' +
                e.y +
                '</b> ' +
                e.i +
                ' ' +
                esc(e.n) +
                ': ' +
                (e.ok ? 'beschlossen' : 'abgelehnt') +
                (e.mine === true
                  ? ' (deine Stimme: dafür)'
                  : e.mine === false
                    ? ' (deine Stimme: dagegen)'
                    : '') +
                (e.by ? ' – deine Vorlage' : '') +
                '</li>',
            )
            .join('')
        : '<li>Noch keine Einträge.</li>') +
      '</ul><div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
// Reichstage ohne den Spieler als Kaiser
function npcReichstag26(l, year) {
  const h = l.hist26,
    w = h.w,
    y = histYear26(l);
  if (!w.emp || w.emp.vac || myCrown26(l) || y >= 1806 || w.el) return;
  if (w.rt) {
    const b = RT_BILLS26.find((x) => x.k === w.rt.k);
    delete w.rt;
    if (b) voteBill26(l, b, null);
    return;
  }
  if (rand(1, 100) > 20) return;
  const b = pick(rtBills26(l)),
    m = rtMembers26(l),
    member = iRule26(l) && Object.values(m).some((ids) => ids.includes(h.terr));
  if (member) {
    w.rt = { k: b.k, y: year };
    chron26(
      l,
      '🏛️',
      'Der Kaiser beruft den ' + rtName26(y) + ' ein: „' + b.name(y) + '“ – deine Stimme ist gefragt.',
      true,
    );
  } else voteBill26(l, b, null);
}

// --- Kaiserreich 1871–1918 ---
function chancellor26(l) {
  const w = l.hist26.w;
  if (l.hist26.kr?.chan) return 'Du';
  if (w.chan) return w.chan.n;
  return l.hist26.alt
    ? 'ein Reichskanzler deiner Wahl'
    : byYear(HIST_CHANCELLORS26, histYear26(l))?.[1] || '';
}
function krOffice26(l) {
  const kr = l.hist26.kr;
  if (!kr) return '';
  if (kr.chan) return 'Reichskanzler';
  if (kr.office) return kr.office;
  return kr.mdr ? 'Mitglied des Reichstags' : '';
}
// Stimmen im Bundesrat: Preußen 17, übrige nach Verfassung, Elsaß-Lothringen erst ab 1911 (3).
function bundesratVotes26(id, year) {
  if (id === 'elsasslothringen') return year >= 1911 ? 3 : 0;
  return HIST_BUNDESRAT26[id] || 1;
}
const bundesratTotal26 = (l) =>
  Object.keys(l.hist26.w.t).reduce((a, id) => a + bundesratVotes26(id, histYear26(l)), 0);
const nextRtElection26 = (y) => HIST_RT_ELECTIONS26.find((x) => x > y) || null;
function krYear26(l, year) {
  const h = l.hist26,
    y = histYear26(l);
  const kr = h.kr;
  if (!kr) return;
  if (!kaiserreich26(l)) {
    if (kr.mdr || kr.office || kr.chan) {
      chron26(l, '📜', 'Mit dem Ende des Kaiserreichs endet dein Amt (' + krOffice26(l) + ').', true);
      kr.mdr = kr.office = kr.chan = null;
    }
    return;
  }
  if (kr.cand && year >= kr.cand) {
    const chance = clamp(
      20 + (l.rep ?? 40) / 2 + (l.edu ?? 40) / 5 + (h.estate === 'gentry' ? 8 : 0),
      10,
      85,
    );
    const won = rand(1, 100) <= chance;
    if (won) {
      kr.mdr = true;
      kr.since ??= year;
      chron26(l, '🗳️', 'Reichstagswahl ' + year + ': Du gewinnst deinen Wahlkreis.', true);
    } else chron26(l, '🗳️', 'Reichstagswahl ' + year + ': Du verlierst knapp.', true);
    kr.cand = null;
  } else if (kr.mdr && HIST_RT_ELECTIONS26.includes(year) && kr.since !== year) {
    const keep = rand(1, 100) <= clamp(45 + (l.rep ?? 40) / 2, 20, 90);
    if (!keep) {
      kr.mdr = false;
      chron26(l, '🗳️', 'Reichstagswahl ' + year + ': Du verlierst dein Mandat.', true);
    } else chron26(l, '🗳️', 'Reichstagswahl ' + year + ': Du wirst wiedergewählt.', true);
  }
  // Diäten gibt es erst seit 1906.
  if (kr.mdr && year >= 1906) l.cash = round2(l.cash + 3000);
  if (kr.office) l.cash = round2(l.cash + (kr.chan ? 54000 : 24000));
  if (
    kr.mdr &&
    !kr.office &&
    !kr.offer &&
    year - (kr.since || year) >= 4 &&
    (l.rep ?? 0) >= 60 &&
    l.age >= 35 &&
    rand(1, 100) <= 15
  )
    kr.offer = pick([
      'Staatssekretär des Reichsamts des Innern',
      'Staatssekretär des Reichsschatzamts',
      'Staatssekretär des Auswärtigen Amts',
    ]);
  if (h.alt && kr.office && !kr.chan && (l.rep ?? 0) >= 75 && rand(1, 100) <= 12) kr.chanOffer = true;
}
function kaiserreichModal26() {
  const h = s.hist26,
    w = h.w,
    y = histYear26(s),
    kr = (h.kr ||= {});
  if (!kaiserreich26(s)) return toast('Das Deutsche Kaiserreich besteht von 1871 bis 1918.');
  const er = w.emp.tid ? rulerOf26(s, w.emp.tid) : null,
    law = HIST_KR_LAWS26.find(([ly]) => ly === eraYear(s)),
    ruler = iRule26(s),
    eligible = !ruler && s.gender !== 'w' && s.age >= 25;
  const bundesrat = bundesratTotal26(s);
  let career = '';
  if (amEmperor26(s))
    career =
      '<h3>Als Kaiser</h3><p class="small">Du ernennst und entlässt den Reichskanzler. Gesetze brauchen Bundesrat und Reichstag.</p><div class="simple-list">' +
      simpleItem('🎩', 'Reichskanzler ernennen', 'Derzeit: ' + chancellor26(s), 'krChancellorModal26()') +
      '</div>';
  else if (ruler)
    career =
      '<p class="small">Als regierender Fürst vertrittst du ' +
      esc(myTerr26(s).n) +
      ' im Bundesrat (' +
      (HIST_BUNDESRAT26[h.terr] || 1) +
      ' Stimme' +
      ((HIST_BUNDESRAT26[h.terr] || 1) > 1 ? 'n' : '') +
      ').</p>';
  else if (eligible)
    career =
      '<h3>Deine Laufbahn</h3><p class="small">' +
      (kr.chan
        ? 'Du bist Reichskanzler.'
        : kr.office
          ? 'Du bist ' + esc(kr.office) + '.'
          : kr.mdr
            ? 'Du bist Mitglied des Reichstags seit ' +
              kr.since +
              '.' +
              (y < 1906 ? ' Abgeordnete erhalten bis 1906 keine Diäten.' : ' Seit 1906 gibt es Diäten.')
            : kr.cand
              ? 'Du kandidierst bei der Reichstagswahl ' + kr.cand + '.'
              : 'Wählen und gewählt werden dürfen Männer ab 25 Jahren.') +
      '</p><div class="simple-list">' +
      (!kr.mdr && !kr.cand && nextRtElection26(eraYear(s) - 1)
        ? simpleItem(
            '🗳️',
            'Für den Reichstag kandidieren',
            'Wahl ' + nextRtElection26(eraYear(s) - 1) + ' · Wahlkampf ' + fmt(price(s, 15000)),
            'krCandidate26()',
          )
        : '') +
      (kr.mdr
        ? simpleItem(
            '🎤',
            'Rede im Reichstag',
            'Ansehen gewinnen (einmal pro Jahr)',
            'krSpeech26()',
            !!s.used.sp26,
          )
        : '') +
      (kr.mdr && law
        ? simpleItem(
            '📜',
            'Abstimmung: ' + law[1],
            'Gesetz des Jahres ' + law[0],
            'krLawModal26()',
            !!s.used.lw26,
          )
        : '') +
      (kr.offer
        ? simpleItem('🏛️', 'Angebot: ' + kr.offer, 'Der Kaiser bietet dir ein Reichsamt an', 'krAccept26()')
        : '') +
      (kr.chanOffer
        ? simpleItem('🎩', 'Angebot: Reichskanzler', 'Alternativer Verlauf', 'krAcceptChancellor26()')
        : '') +
      '</div>';
  modal(
    'Kaiserreich ' + eraYear(s),
    simpleMetrics([
      ['Kaiser', er ? (er.me ? 'Du' : er.name) : '–'],
      ['Reichskanzler', chancellor26(s)],
      ['Bundesrat', bundesrat + ' Stimmen, Preußen 17'],
      ['Reichstag', 'gewählt (Männer ab 25)'],
    ]) +
      '<p class="small">Die Kaiserwürde ist mit der preußischen Krone verbunden und wird nicht gewählt. Der Kaiser ernennt den Reichskanzler; Gesetze beschließen Bundesrat und Reichstag.' +
      (law ? ' Gesetz des Jahres: ' + esc(law[1]) + '.' : '') +
      '</p>' +
      career +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function krCandidate26() {
  const kr = (s.hist26.kr ||= {}),
    cost = price(s, 15000),
    next = nextRtElection26(eraYear(s) - 1);
  if (!kaiserreich26(s) || kr.mdr || kr.cand || !next) return;
  if (s.cash < cost) return toast('Der Wahlkampf kostet ' + fmt(cost) + '.');
  s.cash = round2(s.cash - cost);
  kr.cand = next;
  chron26(s, '📣', 'Du kandidierst bei der Reichstagswahl ' + next + '.', true);
  if (next === eraYear(s)) krYear26(s, next);
  kaiserreichModal26();
  finish('Kandidatur für die Reichstagswahl ' + next + '.');
}
function krSpeech26() {
  const kr = s.hist26.kr;
  if (!kr?.mdr || s.used.sp26) return;
  s.used.sp26 = true;
  const gain = rand(2, 6);
  s.rep = clamp((s.rep ?? 40) + gain);
  chron26(s, '🎤', 'Deine Rede im Reichstag findet Beachtung.', true);
  kaiserreichModal26();
  finish('Ansehen +' + gain + '.');
}
function krLawModal26() {
  const law = HIST_KR_LAWS26.find(([ly]) => ly === eraYear(s));
  if (!law || !s.hist26.kr?.mdr) return;
  modal(
    'Abstimmung im Reichstag',
    '<p><b>' +
      esc(law[1]) +
      '</b></p><p class="small">Historisch wurde das Gesetz ' +
      law[0] +
      ' verabschiedet. Deine Stimme ändert den Verlauf nicht, prägt aber dein Ansehen bei Wählern und Regierung.</p><div class="button-row">' +
      btn('Dafür', 'krLawVote26(true)', 'primary') +
      btn('Dagegen', 'krLawVote26(false)') +
      '</div>',
  );
}
function krLawVote26(yes) {
  const law = HIST_KR_LAWS26.find(([ly]) => ly === eraYear(s)),
    kr = s.hist26.kr;
  if (!law || !kr?.mdr || s.used.lw26) return;
  s.used.lw26 = true;
  kr.gov = clamp((kr.gov ?? 50) + (yes ? 6 : -6));
  s.rep = clamp((s.rep ?? 40) + rand(-1, 3));
  chron26(s, '📜', 'Du stimmst ' + (yes ? 'für' : 'gegen') + ' das Gesetz „' + law[1] + '“.', true);
  kaiserreichModal26();
  finish('Stimme abgegeben.');
}
function krAccept26() {
  const kr = s.hist26.kr;
  if (!kr?.offer) return;
  kr.office = kr.offer;
  kr.offer = null;
  chron26(s, '🏛️', 'Der Kaiser ernennt dich zum ' + kr.office + '.', true);
  kaiserreichModal26();
  finish('Du bist ' + kr.office + '.');
}
function krAcceptChancellor26() {
  const kr = s.hist26.kr;
  if (!kr?.chanOffer || !s.hist26.alt) return;
  kr.chan = true;
  kr.chanOffer = false;
  chron26(s, '🎩', 'Du wirst Reichskanzler (alternativer Verlauf).', true);
  kaiserreichModal26();
  finish('Du bist Reichskanzler.');
}
function krChancellorModal26() {
  if (!amEmperor26(s)) return;
  const w = s.hist26.w;
  if (w.chanY !== eraYear(s)) {
    w.chanY = eraYear(s);
    w.chanCands = [0, 1, 2].map(() => pick(HIST_NAMES26.m) + ' von ' + pick(HIST_NOBLE_FAMILIES26));
  }
  modal(
    'Reichskanzler ernennen',
    '<p class="small">Derzeit: ' +
      esc(chancellor26(s)) +
      '. Deine Wahl ist eine eigene Entscheidung im Spiel und kann von der Geschichte abweichen.</p><div class="simple-list">' +
      w.chanCands
        .map((n, i) => simpleItem('🎩', n, 'Spielfigur', 'krAppointChancellor26(' + i + ')'))
        .join('') +
      '</div><div class="button-row">' +
      btn('Zurück', 'kaiserreichModal26()') +
      '</div>',
  );
}
function krAppointChancellor26(i) {
  const w = s.hist26.w,
    n = w.chanCands?.[i];
  if (!amEmperor26(s) || !n) return;
  w.chan = { n, since: eraYear(s) };
  chron26(s, '🎩', 'Du ernennst ' + n + ' zum Reichskanzler.', true);
  kaiserreichModal26();
  finish(n + ' ist Reichskanzler.');
}

// --- Einbindung ---
const histYearAdvanceKaiser26 = histYearAdvance26;
histYearAdvance26 = function (l) {
  const h = l.hist26;
  if (!h?.w) return histYearAdvanceKaiser26(l);
  if (h.w.el) resolveElection26(l); // offene Wahl findet spätestens zum Jahreswechsel statt
  empInitWho26(l);
  const from = h.w.y;
  histYearAdvanceKaiser26(l);
  for (let year = from + 1; year <= h.w.y; year++) {
    kaiserYear26(l, year);
    npcReichstag26(l, year);
    krYear26(l, year);
  }
  empCheck26(l, h.w.y);
};
const myTitleKaiser26 = myTitle26;
myTitle26 = function (l) {
  let t = myTitleKaiser26(l);
  const e = l?.hist26?.w?.emp;
  if (t && e && amEmperor26(l) && e.crowned === false)
    t = t.replace(
      emperorTitle26(l, l.gender),
      l.gender === 'w' ? 'Römisch-deutsche Königin' : 'Römisch-deutscher König',
    );
  const office = l?.hist26 ? krOffice26(l) : '';
  if (office) t = t ? t + ', ' + office : office;
  return t;
};
// Reich-Seite: Wahl, Kaiserhof, Reichstag, Kaiserreich
const realmViewKaiser26 = realmView26;
realmView26 = function () {
  const html = realmViewKaiser26(),
    h = s.hist26,
    w = h.w,
    y = histYear26(s);
  const items = [
    w.el
      ? simpleItem(
          '🗳️',
          'Königswahl ' + w.el.y + ' läuft',
          'Kandidatur, Gespräche und Abstimmung',
          'electionModal26()',
        )
      : '',
    !w.el && h.lastElection && h.lastElection.y === eraYear(s)
      ? simpleItem('🗳️', 'Ergebnis der Königswahl', 'Stimmen der Wähler', 'electionModal26(true)')
      : '',
    amEmperor26(s) && !kaiserreich26(s)
      ? simpleItem(
          '🦅',
          'Kaiserhof',
          'Reichsfinanzen, Ämter, Rangerhöhungen, Gesandtschaften',
          'kaiserhofModal26()',
        )
      : '',
    (w.emp && y < 1806) || (h.alt && w.emp && y < 1871)
      ? simpleItem(
          '🏛️',
          rtName26(y),
          w.rt ? 'Deine Stimme ist gefragt' : 'Kurfürsten, Fürsten und Städte',
          'reichstagModal26()',
        )
      : '',
    kaiserreich26(s)
      ? simpleItem(
          '🏛️',
          'Kaiserreich: Kanzler, Bundesrat, Reichstag',
          krOffice26(s) || 'Politische Laufbahn',
          'kaiserreichModal26()',
        )
      : '',
    simpleItem('📖', 'Reichschronik', 'Wahlen, Krönungen und Reichstage', 'reichsChronikModal26()'),
  ].join('');
  const group = simpleGroup('Reich und Politik', items);
  const at = html.indexOf('<section class="simple-group"><h2>Staatenwelt');
  return (at > 0 ? html.slice(0, at) + group + html.slice(at) : html + group).replace(
    /Kaiser: unbesetzt/,
    'Thron vakant – Königswahl läuft',
  );
};
function empireExtra26() {
  const w = s.hist26.w,
    y = histYear26(s);
  return (
    '<div class="button-row">' +
    (w.el ? btn('Zur Königswahl', 'electionModal26()', 'primary') : '') +
    (amEmperor26(s) && !kaiserreich26(s) ? btn('Kaiserhof', 'kaiserhofModal26()') : '') +
    ((w.emp && y < 1806) || (s.hist26.alt && w.emp && y < 1871)
      ? btn(rtName26(y), 'reichstagModal26()')
      : '') +
    (kaiserreich26(s) ? btn('Reichstag und Bundesrat', 'kaiserreichModal26()') : '') +
    btn('Reichschronik', 'reichsChronikModal26()') +
    '</div>'
  );
}

const ensureLifeKaiser26 = ensureLife;
ensureLife = function (l) {
  const r = ensureLifeKaiser26(l);
  if (l?.hist26?.w) empInitWho26(l);
  return r;
};
