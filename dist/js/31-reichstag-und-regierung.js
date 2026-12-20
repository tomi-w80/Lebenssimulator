/* V23 | Fictional government: imperial votes, cabinets, treaties and court life. */
const REICH_LAWS23 = [
  ['🏫', 'Bildungsoffensive', 'Schulen und Ausbildungsplätze fördern', 28000000, 7],
  ['🏥', 'Gesundheitsfonds', 'Kinderkliniken und regionale Versorgung stärken', 42000000, 9],
  ['🚆', 'Verkehrsnetz', 'Bahn und Straßen zwischen Königreichen ausbauen', 55000000, 6],
  ['🌳', 'Naturschutz', 'Nationalparks und nachhaltige Energie fördern', 22000000, 6],
  ['🏘️', 'Wohnungsbau', 'Bezahlbaren Wohnraum in allen Regionen schaffen', 35000000, 8],
  ['🛟', 'Katastrophenschutz', 'Gemeinsame Hilfe bei Krisen finanzieren', 18000000, 5],
];
const CABINET23 = ['Finanzen', 'Bildung', 'Inneres', 'Außenpolitik', 'Wirtschaft', 'Gesundheit'];
const COURT23 = [
  ['👑', 'Krönungszeremonie', 2500000, 9],
  ['🍽️', 'Staatsbankett', 450000, 6],
  ['🎖️', 'Ordensverleihung', 120000, 5],
  ['🎊', 'Thronjubiläum', 600000, 7],
];
function reich23(l) {
  const w = l.royal?.imperial;
  if (!w) return null;
  return (w.reich23 ??= {
    budget: 250000000,
    annual: 120000000,
    laws: [],
    treaties: {},
    cabinet: {},
    history: [],
  });
}
function canReign23(l) {
  return !!(l?.alive && l.age >= 18 && emperor16(l));
}
function canGov23(l) {
  return !!(l?.alive && l.age >= 18 && !l.royal && l.politics?.rank >= 4 && l.politics.paid);
}
function cabinet23(l) {
  if (l.royal) return reich23(l)?.cabinet;
  if (!l.gov) return null;
  return (l.gov.cabinet23 ??= {});
}
function cabinetSkill23(l) {
  const items = Object.values(cabinet23(l) || {});
  return items.length ? items.reduce((n, x) => n + x.skill, 0) / items.length : 50;
}
function cabinetModal23() {
  if (!canReign23(s) && !canGov23(s)) return;
  const c = cabinet23(s);
  modal(
    'Regierung & Minister',
    simpleGroup(
      'Ressorts',
      CABINET23.map((n, i) =>
        simpleItem(
          '🏛️',
          n,
          c[n] ? c[n].name + ' · Kompetenz ' + c[n].skill + ' %' : 'Noch unbesetzt',
          'ministerCandidates23(' + i + ')',
          !!s.used['minister23' + i],
        ),
      ),
    ) + btn('Schließen', 'closeModal()'),
  );
}
let ministerOptions23 = [];
function ministerCandidates23(i) {
  if ((!canReign23(s) && !canGov23(s)) || !CABINET23[i] || s.used['minister23' + i]) return;
  ministerOptions23 = Array.from({ length: 3 }, () => ({
    name: makeName(s.country, pick(['m', 'w'])),
    skill: rand(48, 96),
  }));
  modal(
    'Ministeramt: ' + CABINET23[i],
    simpleGroup(
      'Kandidierende',
      ministerOptions23.map((x, j) =>
        simpleItem('👤', x.name, 'Fachkompetenz ' + x.skill + ' %', 'appointMinister23(' + i + ',' + j + ')'),
      ),
    ) + btn('Zurück', 'cabinetModal23()'),
  );
}
function appointMinister23(i, j) {
  if ((!canReign23(s) && !canGov23(s)) || !CABINET23[i] || !ministerOptions23[j] || s.used['minister23' + i])
    return;
  cabinet23(s)[CABINET23[i]] = { ...ministerOptions23[j] };
  s.used['minister23' + i] = 1;
  if (!s.royal && s.gov && Number.isFinite(s.gov.stability))
    s.gov.stability = clamp(s.gov.stability + Math.round((ministerOptions23[j].skill - 50) / 8));
  addLog(
    s,
    ministerOptions23[j].name + ' übernimmt das Ministeramt für ' + CABINET23[i] + '.',
    'Politik',
    'good',
  );
  forceClose();
  finish('Minister ernannt.');
  cabinetModal23();
}
function reichstagModal23() {
  const w = reich23(s);
  if (!w) return;
  modal(
    'Reichstag der 16 Königreiche',
    simpleMetrics([
      ['Reichsetat', fmt(w.budget)],
      ['Jährliche Zuweisung', fmt(w.annual)],
      ['Beschlossene Gesetze', w.laws.filter((x) => x.passed).length],
      ['Stimmen für Mehrheit', '9 von 16'],
    ]) +
      simpleGroup(
        'Gesetzesvorlagen',
        REICH_LAWS23.map((x, i) =>
          simpleItem(
            x[0],
            x[1],
            x[2] + ' · ' + fmt(x[3]),
            'reichLawModal23(' + i + ')',
            !canReign23(s) || !!s.used.reichLaw23 || w.budget < x[3],
          ),
        ),
      ) +
      simpleGroup(
        'Abstimmungsverlauf',
        w.laws
          .slice(0, 12)
          .map((x, i) =>
            simpleItem(
              '📜',
              x.title,
              x.year +
                ' · ' +
                x.yes +
                ' Ja / ' +
                (16 - x.yes) +
                ' Nein · ' +
                (x.passed ? 'Angenommen' : 'Abgelehnt'),
              'reichResult23(' + i + ')',
            ),
          ),
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
function reichLawModal23(i) {
  const x = REICH_LAWS23[i],
    w = reich23(s);
  if (!x || !canReign23(s) || s.used.reichLaw23 || w.budget < x[3]) return;
  modal(
    x[1],
    '<p>' +
      esc(x[2]) +
      '. Der Reichstag entscheidet mit mindestens 9 Ja-Stimmen. Bei Ablehnung bleibt der Etat unverändert.</p>' +
      simpleMetrics([
        ['Kosten', fmt(x[3])],
        ['Reichsetat danach', fmt(w.budget - x[3])],
      ]) +
      simpleGroup('Begründung', [
        simpleItem('🤝', 'Gemeinsamer Nutzen', 'Alle Länder profitieren', 'reichVote23(' + i + ',0)'),
        simpleItem(
          '📊',
          'Finanzierung & Umsetzung',
          'Sachlichen Finanzplan vorstellen',
          'reichVote23(' + i + ',1)',
        ),
        simpleItem(
          '👑',
          'Kaiserlicher Wunsch',
          'Ohne weitere Verhandlungen abstimmen',
          'reichVote23(' + i + ',2)',
        ),
      ]) +
      btn('Zurück', 'reichstagModal23()'),
  );
}
function enactReichLaw23(l, i, approach) {
  const x = REICH_LAWS23[i],
    w = reich23(l);
  if (!x || !canReign23(l) || l.used.reichLaw23 || w.budget < x[3] || ![0, 1, 2].includes(approach))
    return null;
  const imperial = l.royal.imperial,
    home = realms21(l),
    skill = cabinetSkill23(l);
  const votes = KINGDOMS16.map(([k]) => {
    const d = l.royal.diplomacy19?.[k],
      support = clamp(
        42 +
          (l.royal.respect - 50) * 0.5 +
          ((d?.relation ?? 50) - 50) * 0.5 +
          (d?.allied ? 10 : 0) +
          (skill - 50) * 0.2 +
          [13, 9, -12][approach],
        5,
        95,
      );
    return {
      state: k,
      name: imperial.rulers[k]?.name || landName16(k),
      yes: home.includes(k) || rand(1, 100) <= support,
    };
  });
  const yes = votes.filter((v) => v.yes).length,
    passed = yes >= 9,
    record = { title: x[1], year: birthYear(l), yes, passed, votes, cost: passed ? x[3] : 0 };
  w.laws.unshift(record);
  w.laws = w.laws.slice(0, 60);
  l.used.reichLaw23 = 1;
  if (passed) {
    w.budget -= x[3];
    publicChange16(l, x[1], x[4], 5, 4);
    for (const v of votes)
      if (v.yes && l.royal.diplomacy19[v.state])
        l.royal.diplomacy19[v.state].relation = clamp(l.royal.diplomacy19[v.state].relation + 3);
  } else publicChange16(l, 'Gesetz abgelehnt', -2, -3, -2);
  const msg =
    x[1] + ': ' + yes + ' von 16 Stimmen – ' + (passed ? 'Gesetz angenommen' : 'Gesetz abgelehnt') + '.';
  addLog(l, msg, 'Kaiserreich', passed ? 'good' : 'normal');
  newsAdd19(l, 'Reichstag', msg);
  return record;
}
function reichVote23(i, a) {
  if (!enactReichLaw23(s, i, a)) return;
  forceClose();
  finish();
  reichResult23(0);
}
function reichResult23(i) {
  const r = reich23(s)?.laws[i];
  if (!r) return;
  modal(
    'Reichstag: ' + r.title,
    simpleMetrics([
      ['Ja', r.yes],
      ['Nein', 16 - r.yes],
      ['Ergebnis', r.passed ? 'Angenommen' : 'Abgelehnt'],
      ['Kosten', fmt(r.cost)],
    ]) +
      simpleGroup(
        'Stimmen nach Königreich',
        r.votes.map(
          (v) =>
            '<div class="detail-card"><b>' +
            esc(landName16(v.state)) +
            '</b><p>' +
            esc(v.name) +
            ' · ' +
            (v.yes ? '✅ Ja' : '❌ Nein') +
            '</p></div>',
        ),
      ) +
      btn('Zurück', 'reichstagModal23()'),
  );
}
function treatyModal23() {
  const w = reich23(s);
  if (!w || !canReign23(s)) return;
  modal(
    'Internationale Beziehungen',
    simpleGroup(
      'Staaten',
      Object.entries(COUNTRIES)
        .filter(([k]) => k !== 'DE')
        .map(([k, c]) =>
          simpleItem(
            c.flag,
            c.name,
            w.treaties[k]
              ? 'Vertrag: ' + w.treaties[k].name + ' · ' + w.treaties[k].trust + ' %'
              : 'Kein Staatsvertrag',
            'treatyCountry23(' + JSON.stringify(k) + ')',
          ),
        ),
    ) + btn('Schließen', 'closeModal()'),
  );
}
function treatyCountry23(k) {
  const w = reich23(s);
  if (!w || !canReign23(s) || k === 'DE' || !COUNTRIES[k]) return;
  modal(
    'Staatsvertrag · ' + COUNTRIES[k].name,
    simpleGroup(
      'Vertragsarten',
      ['Kultur & Bildung', 'Handel & Forschung', 'Umwelt & Energie'].map((x, i) =>
        simpleItem(
          '🤝',
          x,
          'Einmalig ' + fmt(5000000) + ' aus dem Reichsetat',
          'signTreaty23(' + JSON.stringify(k) + ',' + i + ')',
          !!s.used['treaty23' + k] || w.budget < 5000000,
        ),
      ),
    ) + btn('Zurück', 'treatyModal23()'),
  );
}
function signTreaty23(k, i) {
  const w = reich23(s),
    name = ['Kultur & Bildung', 'Handel & Forschung', 'Umwelt & Energie'][i];
  if (
    !w ||
    !canReign23(s) ||
    k === 'DE' ||
    !COUNTRIES[k] ||
    !name ||
    s.used['treaty23' + k] ||
    w.budget < 5000000
  )
    return;
  w.budget -= 5000000;
  s.used['treaty23' + k] = 1;
  w.treaties[k] = { name, trust: clamp((w.treaties[k]?.trust || 55) + 18), year: birthYear(s) };
  publicChange16(s, 'Staatsvertrag mit ' + COUNTRIES[k].name, 3, 4, 4);
  addLog(
    s,
    'Du schließt einen Staatsvertrag mit ' + COUNTRIES[k].name + ': ' + name + '.',
    'Kaiserreich',
    'good',
  );
  forceClose();
  finish();
  treatyModal23();
}
function courtModal23() {
  if (!s.alive || !s.royal) return;
  modal(
    'Hofleben & Zeremonien',
    simpleGroup(
      'Königliche Veranstaltungen',
      COURT23.map((x, i) =>
        simpleItem(
          x[0],
          x[1],
          fmt(price(s, x[2])) + ' · Ansehen steigern',
          'courtEvent23(' + i + ')',
          s.age < 18 ||
            s.royal.rank !== 0 ||
            s.cash < price(s, x[2]) ||
            !!s.used['court23' + i] ||
            (i === 0 && !!s.royal.coronation23),
        ),
      ),
    ) +
      simpleGroup(
        'Thronstreit',
        simpleItem(
          '⚖️',
          'Thronfolge vermitteln',
          'Sprich mit Angehörigen und stärke das Vertrauen',
          'crownMediation23()',
          s.age < 18 || !!s.used.crownMediation23,
        ),
      ) +
      btn('Schließen', 'closeModal()'),
  );
}
function courtEvent23(i) {
  const x = COURT23[i],
    r = s.royal;
  if (
    !x ||
    !s.alive ||
    !r ||
    r.rank !== 0 ||
    s.age < 18 ||
    s.used['court23' + i] ||
    (i === 0 && r.coronation23) ||
    s.cash < price(s, x[2])
  )
    return;
  spend(s, price(s, x[2]), x[1]);
  s.used['court23' + i] = 1;
  if (i === 0) r.coronation23 = birthYear(s);
  publicChange16(s, x[1], x[3], 5, 5);
  s.happy = clamp(s.happy + 5);
  addLog(s, 'Du veranstaltest: ' + x[1] + '.', 'Königshaus', 'good');
  newsAdd19(s, 'Hofzeitung', royalTitle(s) + ' · ' + x[1]);
  forceClose();
  finish();
  courtModal23();
}
function crownMediation23() {
  if (!s.royal || s.age < 18 || s.used.crownMediation23) return;
  s.used.crownMediation23 = 1;
  s.family
    .filter((p) => p.alive && ['child', 'sibling'].includes(p.role))
    .forEach((p) => (p.relation = clamp(p.relation + 12)));
  publicChange16(s, 'Versöhnung im Königshaus', 3, 6, 2);
  addLog(s, 'Du führst ein Familiengespräch zur Thronfolge.', 'Königshaus', 'good');
  forceClose();
  finish();
  courtModal23();
}
const govYearBase23 = yearAdvance;
yearAdvance = function (l, opts) {
  const age = l.age;
  govYearBase23(l, opts);
  if (l.alive && l.age > age && reich23(l)) {
    const w = reich23(l);
    w.budget = Math.min(3000000000, w.budget + w.annual);
  }
};
const courtPageBase23 = royalPageV12;
royalPageV12 = function () {
  const html = courtPageBase23();
  return (
    html +
    simpleGroup('Reich & Hofleben', [
      simpleItem('👑', 'Hofleben & Zeremonien', 'Krönung, Staatsbankett und Thronjubiläum', 'courtModal23()'),
      s.royal.imperial
        ? simpleItem(
            '🏛️',
            'Reichstag',
            'Gesetze · 16 Stimmen · ' + fmt(reich23(s).budget),
            'reichstagModal23()',
          )
        : '',
      canReign23(s)
        ? simpleItem('🌍', 'Staatsverträge', 'Internationale Zusammenarbeit', 'treatyModal23()')
        : '',
      canReign23(s) ? simpleItem('👥', 'Reichsregierung', 'Minister ernennen', 'cabinetModal23()') : '',
    ])
  );
};
const govPageBase23 = politicsView;
politicsView = function () {
  return (
    govPageBase23() +
    (canGov23(s)
      ? simpleGroup(
          'Regierung',
          simpleItem('👥', 'Minister ernennen', 'Ressorts und Fachkompetenz', 'cabinetModal23()'),
        )
      : '')
  );
};
