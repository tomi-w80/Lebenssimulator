/* Version 34, Etappe 3: Private Universität, Bauwerke als Erbe, Hofjagd, Turnier ausrichten, Ahnengalerie.
 *  - Private Universität (beide Modi): einmal bauen, jedes Jahr Lehrkräfte bezahlen. Eigene Kinder lernen dort
 *    schneller als beim Privatlehrer; erwachsene Kinder bis 25 studieren dort weiter. Bleibt über Generationen.
 *  - Bauwerke als Erbe (historisch, als Herrscher): Dom, Landesuniversität, Residenzpalast, Hofbibliothek,
 *    Steinbrücke, Denkmal – über mehrere Jahre aus der Staatskasse gebaut, mit bleibender Wirkung.
 *  - Hofjagd: Spielmoment in drei Runden mit einem Gast aus einem Nachbarhaus.
 *  - Turnier ausrichten: Herrscher laden Nachbarhöfe ein (Ritterturnier, später Karussell, dann Pferderennen).
 *  - Ahnengalerie: Die gespielten Vorfahren als gerahmte Gemälde im Stammbaum. */

const hist83 = (l) => typeof isHist26 === 'function' && isHist26(l);
const year83 = (l) => eraYear(l);

// ---------- Private Universität ----------
const ACAD_LEVELS34 = [
  null,
  { n: 'Zwei Lehrkräfte', nOld: 'Zwei Magister', pay: 30000, gain: 4 },
  { n: 'Vier Lehrkräfte und Bibliothek', nOld: 'Vier Magister und Bibliothek', pay: 60000, gain: 6 },
  { n: 'Acht Professoren und Labor', nOld: 'Acht Doktoren und Kunstkammer', pay: 110000, gain: 8 },
];
const ACAD_BUILD34 = 250000;
function acad34(l = s) {
  if (!l) return null;
  return hist83(l) ? l.hist26.acad34 || null : l.acad34 || null;
}
function setAcad34(l, a) {
  if (hist83(l)) l.hist26.acad34 = a;
  else l.acad34 = a;
}
function acadName34(l = s) {
  const y = year83(l);
  if (!hist83(l) && !(typeof isHistoric === 'function' && isHistoric(l))) return 'Private Universität';
  return y < 1400 ? 'Hofschule' : y < 1800 ? 'Hofuniversität' : 'Private Universität';
}
const acadLevel34 = (l = s) => ACAD_LEVELS34[acad34(l)?.lv || 0] || null;
const acadGain34 = (l = s) => acadLevel34(l)?.gain || 0;
const acadPay34 = (l = s) => (acadLevel34(l) ? price(l, acadLevel34(l).pay) : 0);
const acadLvName34 = (l, i) => (year83(l) < 1800 ? ACAD_LEVELS34[i].nOld : ACAD_LEVELS34[i].n);
const acadStudents34 = (l = s) =>
  kids28(l).filter((p) => (p.age < 18 && p.edu28?.id === 'akad34' && !p.edu28.done) || acadAdult34(l, p));
const acadAdult34 = (l, p) => p.age >= 18 && p.age <= 25 && !!acadLevel34(l) && (p.acad34 || 0) > 0;
function acadLock34(l = s) {
  if (!l?.alive) return 'Nicht möglich';
  if (l.age < 25) return 'Ab 25 Jahren';
  if (l.cash < price(l, ACAD_BUILD34)) return 'Baukosten: ' + fmt(price(l, ACAD_BUILD34));
  return '';
}
// Neuer Bildungsweg für die eigenen Kinder
EDU28.push({
  id: 'akad34',
  icon: '🏛️',
  name: () => (s ? acadName34(s) : 'Private Universität') + ' (eigene)',
  cost: [0, 0],
  get gain() {
    return s ? acadGain34(s) : 0;
  },
  min: 6,
  out: 'studium',
});
const eduOpenAcad34 = eduOpen28;
eduOpen28 = function (l, p, e) {
  if (e.id === 'akad34') return !!acadLevel34(l);
  return eduOpenAcad34(l, p, e);
};
OUT28.studium ||= 'gute Chancen auf ein Studium';

function acadSVG34(l = s) {
  const a = acad34(l),
    lv = a?.lv || 0,
    old = year83(l) < 1800,
    wall = old ? '#d9c7a3' : '#e8e2d6',
    roof = old ? '#8a4b36' : '#55626e';
  const cols = Array.from(
    { length: 6 },
    (_, i) =>
      '<rect x="' + (94 + i * 22) + '" y="62" width="8" height="46" fill="#f3efe6" stroke="#b9ad96"/>',
  ).join('');
  return (
    '<svg class="acad34-svg" viewBox="0 0 320 140" role="img" aria-label="' +
    esc(acadName34(l)) +
    '"><defs><linearGradient id="acad34sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd7ee"/><stop offset="1" stop-color="#eef4f8"/></linearGradient></defs>' +
    '<rect width="320" height="140" fill="url(#acad34sky)"/><rect y="112" width="320" height="28" fill="#9cb98a"/>' +
    (a
      ? '<rect x="70" y="58" width="180" height="54" fill="' +
        wall +
        '" stroke="#a8977a"/><polygon points="60,60 160,26 260,60" fill="' +
        roof +
        '"/><polygon points="96,58 160,36 224,58" fill="' +
        wall +
        '" stroke="#a8977a"/>' +
        cols +
        '<rect x="146" y="86" width="28" height="26" rx="12" fill="#5b4332"/>' +
        '<circle cx="160" cy="48" r="7" fill="#f6f1e4" stroke="#a8977a"/>' +
        (lv >= 2
          ? '<rect x="20" y="78" width="46" height="34" fill="' +
            wall +
            '" stroke="#a8977a"/><polygon points="16,80 43,64 70,80" fill="' +
            roof +
            '"/>'
          : '') +
        (lv >= 3
          ? '<rect x="254" y="70" width="46" height="42" fill="' +
            wall +
            '" stroke="#a8977a"/><circle cx="277" cy="68" r="14" fill="' +
            roof +
            '"/>'
          : '') +
        '<rect x="152" y="40" width="16" height="3" fill="#7a6a50"/>'
      : '<rect x="70" y="96" width="180" height="16" fill="#c9b994"/><text x="160" y="80" text-anchor="middle" font-size="13" fill="#4a5563">Bauplatz</text>') +
    '</svg>'
  );
}
function acadModal34() {
  const l = s;
  if (!l?.alive) return;
  const a = acad34(l),
    name = acadName34(l);
  if (!a) {
    const lock = acadLock34(l);
    return modal(
      '🏛️ ' + name + ' bauen',
      '<div class="acad34-pic">' +
        acadSVG34(l) +
        '</div><p>Eine eigene Universität nur für deine Familie: Deine Kinder lernen dort schneller als beim Privatlehrer, und erwachsene Kinder bis 25 können dort weiter studieren. Das Gebäude bleibt deiner Familie über Generationen erhalten.</p>' +
        '<p class="small"><b>Baukosten:</b> ' +
        fmt(price(l, ACAD_BUILD34)) +
        ' einmalig · danach jedes Jahr die Lehrkräfte (ab ' +
        fmt(price(l, ACAD_LEVELS34[1].pay)) +
        ').</p><div class="button-row">' +
        btn('Bauen', 'acadBuild34()', 'primary', !!lock) +
        btn('Schließen', 'closeModal()') +
        '</div>' +
        (lock ? '<p class="small muted">' + esc(lock) + '</p>' : ''),
    );
  }
  const kids = kids28(l),
    minors = kids.filter((p) => p.age >= 5 && p.age < 18),
    adults = kids.filter((p) => p.age >= 18 && p.age <= 25);
  modal(
    '🏛️ ' + (a.n || name),
    '<div class="acad34-pic">' +
      acadSVG34(l) +
      '</div><p class="small">Gegründet ' +
      a.y +
      (a.by ? ' von ' + esc(a.by) : '') +
      ' · ' +
      (a.lv
        ? esc(acadLvName34(l, a.lv)) +
          ' · Bildung +' +
          acadGain34(l) +
          ' pro Jahr · ' +
          fmt(acadPay34(l)) +
          ' Lehrkräfte pro Jahr'
        : '<b>Geschlossen</b> – keine Lehrkräfte angestellt') +
      '</p><h3>Lehrkräfte</h3><div class="acad34-levels">' +
      [1, 2, 3]
        .map(
          (i) =>
            '<button class="option' +
            (a.lv === i ? ' active' : '') +
            '" onclick="acadLevelSet34(' +
            i +
            ')"><b>' +
            esc(acadLvName34(l, i)) +
            '</b><small>' +
            fmt(price(l, ACAD_LEVELS34[i].pay)) +
            ' pro Jahr · Bildung +' +
            ACAD_LEVELS34[i].gain +
            '</small></button>',
        )
        .join('') +
      (a.lv
        ? '<button class="option" onclick="acadLevelSet34(0)"><b>Lehrkräfte entlassen</b><small>Die Universität ruht, kostet nichts</small></button>'
        : '') +
      '</div><h3>Studierende</h3>' +
      (minors.length || adults.length
        ? '<div class="list26">' +
          [...minors, ...adults]
            .map((p) => {
              const inAcad = p.age < 18 ? p.edu28?.id === 'akad34' : (p.acad34 || 0) > 0;
              return (
                '<div class="detail-card acad34-kid">' +
                portraitFor(p) +
                '<div><b>' +
                esc(p.name) +
                '</b><span class="small"> ' +
                p.age +
                ' Jahre · Bildung ' +
                (p.education23 ?? '—') +
                (p.education23 != null ? ' %' : '') +
                (inAcad ? ' · studiert hier ✓' : p.age < 18 ? ' · ' + esc(eduLabel28(l, p)) : '') +
                '</span><div class="button-row">' +
                (inAcad
                  ? btn('Abmelden', "acadEnroll34('" + p.id + "',false)", 'secondary')
                  : btn(
                      'Hier lernen lassen',
                      "acadEnroll34('" + p.id + "',true)",
                      'secondary',
                      !a.lv || p.age < 5,
                    )) +
                '</div></div></div>'
              );
            })
            .join('') +
          '</div>'
        : '<p class="small muted">Keine Kinder im passenden Alter (5 bis 25 Jahre).</p>') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function acadBuild34() {
  const l = s;
  if (acad34(l) || acadLock34(l)) return;
  spend(l, price(l, ACAD_BUILD34), 'Bau ' + acadName34(l));
  setAcad34(l, {
    y: year83(l),
    by: l.name,
    n: acadName34(l) + ' ' + (l.name.split(' ').slice(1).join(' ') || l.name),
    lv: 1,
  });
  addLog(l, '🏛️ Du gründest eine eigene ' + acadName34(l) + ' für deine Familie.', 'Familie', 'good');
  if (hist83(l) && typeof chron26 === 'function')
    chron26(l, '🏛️', l.name + ' gründet die ' + acad34(l).n + '.', true);
  // Alle Kinder im Schulalter gleich anmelden
  for (const p of kids28(l))
    if (p.age >= 5 && p.age < 18 && !p.edu28) p.edu28 = { id: 'akad34', since: year83(l) };
  acadModal34();
  finish('Die ' + acadName34(l) + ' ist gebaut.');
}
function acadLevelSet34(i) {
  const a = acad34(s);
  if (!a || i < 0 || i > 3) return;
  a.lv = i;
  if (!i) for (const p of kids28(s)) if (p.edu28?.id === 'akad34') p.edu28 = null;
  acadModal34();
}
function acadEnroll34(pid, on) {
  const l = s,
    p = kids28(l).find((x) => x.id === pid);
  if (!p || !acad34(l)) return;
  if (p.age < 18) p.edu28 = on && acadLevel34(l) ? { id: 'akad34', since: year83(l) } : null;
  else p.acad34 = on && acadLevel34(l) ? year83(l) : 0;
  acadModal34();
}
// Jahreswechsel: Lehrkräfte bezahlen, erwachsene Kinder studieren weiter
function acadYear34(l) {
  const a = acad34(l);
  if (!a || !a.lv) return;
  const pay = acadPay34(l);
  if (l.cash < pay) {
    a.lv--;
    addLog(
      l,
      '🏛️ Du kannst die Lehrkräfte nicht mehr bezahlen – die ' + acadName34(l) + ' muss sparen.',
      'Familie',
      'bad',
    );
    if (!a.lv) for (const p of kids28(l)) if (p.edu28?.id === 'akad34') p.edu28 = null;
    return;
  }
  spend(l, pay, 'Lehrkräfte ' + acadName34(l));
  for (const p of kids28(l))
    if (acadAdult34(l, p)) {
      p.education23 = Math.min(100, (p.education23 ?? 60) + Math.ceil(acadGain34(l) / 2));
      if (p.age === 25) {
        p.acad34 = 0;
        addLog(
          l,
          '🎓 ' + p.name + ' schließt das Studium an der ' + acadName34(l) + ' ab.',
          'Familie',
          'good',
        );
      }
    }
}
// Kinder, die mit der eigenen Universität 18 werden, studieren dort weiter
function acadGraduates34(l) {
  if (!acadLevel34(l)) return;
  for (const p of kids28(l))
    if (p.age === 18 && p.edu28?.id === 'akad34' && !p.acad34) {
      p.acad34 = year83(l);
      if (typeof storyAdd25 === 'function')
        storyAdd25(l, p, '🏛️', 'studiert an der ' + acadName34(l) + ' der Familie.', true);
    }
}
// Generationswechsel im normalen Modus: Universität vererben (im historischen Modus reist sie mit hist26)
const continueChildAcad34 = continueChild;
continueChild = function (...args) {
  const old = s,
    a = old && !hist83(old) ? old.acad34 : null;
  const r = continueChildAcad34(...args);
  if (a && s && s !== old && !hist83(s)) s.acad34 = JSON.parse(JSON.stringify(a));
  return r;
};
// Eintrag bei „Erziehung der Kinder“
const eduGroupAcad34 = eduGroup28;
eduGroup28 = function () {
  const base = eduGroupAcad34();
  if (!s?.alive || s.age < 25) return base;
  const a = acad34(s),
    item = simpleItem(
      '🏛️',
      a ? a.n || acadName34(s) : acadName34(s) + ' bauen',
      a
        ? acadLevel34(s)
          ? acadStudents34(s).length + ' Studierende · Bildung +' + acadGain34(s) + ' pro Jahr'
          : 'Geschlossen – Lehrkräfte einstellen'
        : 'Eigene Universität für deine Kinder · ' + fmt(price(s, ACAD_BUILD34)),
      'acadModal34()',
    );
  if (!base) return simpleGroup('Erziehung der Kinder', [item]);
  return base.replace(/<\/section>\s*$/, item + '</section>');
};

// ---------- Bauwerke als Erbe ----------
const LEGACY34 = [
  {
    k: 'dom',
    i: '⛪',
    n: (y) => (y < 1500 ? 'Dom' : 'Kathedrale'),
    yrs: 12,
    share: 0.08,
    from: 1000,
    d: 'Zufriedenheit +8, danach jedes Jahr etwas mehr; großes Ansehen',
  },
  {
    k: 'uni',
    i: '🎓',
    n: () => 'Landesuniversität',
    yrs: 8,
    share: 0.1,
    from: 1348,
    d: 'Wirtschaft +5, Einfluss +3; deine Kinder lernen jedes Jahr etwas mehr',
  },
  {
    k: 'palast',
    i: '🏰',
    n: (y) => (y < 1550 ? 'Neue Burg' : 'Residenzpalast'),
    yrs: 10,
    share: 0.12,
    from: 1000,
    d: 'Ansehen +6, Zustand des Schlosses +20',
  },
  {
    k: 'bibliothek',
    i: '📚',
    n: () => 'Hofbibliothek',
    yrs: 5,
    share: 0.05,
    from: 1100,
    d: 'Einfluss +2; deine Kinder lernen jedes Jahr etwas mehr',
  },
  {
    k: 'bruecke',
    i: '🌉',
    n: (y) => (y < 1850 ? 'Steinbrücke' : 'Eisenbrücke'),
    yrs: 6,
    share: 0.06,
    from: 1000,
    d: 'Wirtschaft +4 und mehr Handel',
  },
  {
    k: 'denkmal',
    i: '🗽',
    n: (y) => (y < 1600 ? 'Reiterstandbild' : 'Denkmal'),
    yrs: 3,
    share: 0.04,
    from: 1450,
    d: 'Ansehen +3',
  },
];
const legacyOf34 = (k) => LEGACY34.find((x) => x.k === k);
const legacies34 = (l = s) => (hist83(l) ? (l.hist26.leg34 ||= []) : []);
function legacyCost34(l, L) {
  const st = main30(l),
    t = myTerr26(l);
  return st && t ? Math.max(1, Math.round(terrIncome26(st, t, year83(l)) * L.share)) : 0;
}
function legacySVG34(k, prog = 1) {
  const p = clamp(Math.round(prog * 100)) / 100,
    shapes = {
      dom: '<rect x="30" y="40" width="60" height="34" fill="#cdbfa5"/><rect x="40" y="14" width="12" height="60" fill="#c2b399"/><rect x="68" y="14" width="12" height="60" fill="#c2b399"/><polygon points="40,14 46,2 52,14" fill="#6b5a4a"/><polygon points="68,14 74,2 80,14" fill="#6b5a4a"/><circle cx="60" cy="50" r="7" fill="#7aa0c4"/>',
      uni: '<rect x="24" y="38" width="72" height="36" fill="#e3dccc"/><polygon points="20,40 60,18 100,40" fill="#8a4b36"/><rect x="32" y="44" width="5" height="30" fill="#fff"/><rect x="47" y="44" width="5" height="30" fill="#fff"/><rect x="68" y="44" width="5" height="30" fill="#fff"/><rect x="83" y="44" width="5" height="30" fill="#fff"/>',
      palast:
        '<rect x="14" y="40" width="92" height="34" fill="#efe3c4"/><rect x="48" y="26" width="24" height="48" fill="#e7d8b2"/><polygon points="44,28 60,14 76,28" fill="#5e7189"/><rect x="18" y="48" width="8" height="10" fill="#7aa0c4"/><rect x="94" y="48" width="8" height="10" fill="#7aa0c4"/><rect x="56" y="58" width="8" height="16" fill="#5b4332"/>',
      bibliothek:
        '<rect x="28" y="34" width="64" height="40" fill="#d9c7a3"/><polygon points="24,36 60,18 96,36" fill="#6b4a36"/><rect x="36" y="44" width="10" height="14" fill="#8fb0cf"/><rect x="55" y="44" width="10" height="14" fill="#8fb0cf"/><rect x="74" y="44" width="10" height="14" fill="#8fb0cf"/>',
      bruecke:
        '<rect x="0" y="62" width="120" height="12" fill="#6c9cc4"/><path d="M6 50 H114 V58 Q96 58 90 72 Q84 58 66 58 Q60 72 54 58 Q36 58 30 72 Q24 58 6 58 Z" fill="#b7aa93"/>',
      denkmal:
        '<rect x="46" y="48" width="28" height="26" fill="#bdb2a0"/><path d="M50 48 Q52 30 60 26 Q66 22 70 30 L72 48 Z" fill="#6f7d6a"/><circle cx="60" cy="20" r="5" fill="#6f7d6a"/>',
    };
  const scaf =
    p < 1
      ? '<g stroke="#8a6a45" stroke-width="1.5" opacity=".9">' +
        [20, 40, 60, 80, 100].map((x) => '<line x1="' + x + '" y1="10" x2="' + x + '" y2="74"/>').join('') +
        [20, 36, 52, 68].map((y) => '<line x1="14" y1="' + y + '" x2="106" y2="' + y + '"/>').join('') +
        '</g>'
      : '';
  const top = Math.round(74 - 72 * p);
  return (
    '<svg class="legacy34-svg" viewBox="0 0 120 80" aria-hidden="true"><defs><clipPath id="lg34-' +
    k +
    Math.round(p * 100) +
    '"><rect x="0" y="' +
    top +
    '" width="120" height="80"/></clipPath></defs><rect width="120" height="80" fill="#dfeaf2"/><rect y="74" width="120" height="6" fill="#9cb98a"/>' +
    (p < 1 ? '<g opacity=".18">' + (shapes[k] || '') + '</g>' : '') +
    '<g clip-path="url(#lg34-' +
    k +
    Math.round(p * 100) +
    ')">' +
    (shapes[k] || '') +
    '</g>' +
    scaf +
    '</svg>'
  );
}
function legacyModal34() {
  const l = s;
  if (!hist83(l)) return toast('Bauwerke gibt es im historischen Modus.');
  const list = legacies34(l),
    y = year83(l),
    can = gov30(l) && !!main30(l),
    building = list.filter((b) => !b.done),
    st = main30(l);
  modal(
    '🏗️ Bauwerke für die Ewigkeit',
    '<p class="small">Große Bauten entstehen über Jahre aus der Staatskasse. Fertige Bauwerke bleiben deiner Familie über alle Generationen – mit ihrem Namen in der Chronik.' +
      (st ? ' Staatskasse: ' + money26(st.tr) + '.' : '') +
      '</p>' +
      (list.length
        ? '<div class="legacy34-list">' +
          list
            .map((b) => {
              const L = legacyOf34(b.k),
                prog = b.done ? 1 : b.paid / b.yrs;
              return (
                '<div class="legacy34' +
                (b.done ? ' done' : '') +
                '">' +
                legacySVG34(b.k, prog) +
                '<div><b>' +
                esc(b.n) +
                '</b><span class="small">' +
                (b.done
                  ? 'Fertig ' + b.done + ' · erbaut von ' + esc(b.by)
                  : 'Im Bau seit ' +
                    b.start +
                    ' · ' +
                    b.paid +
                    ' von ' +
                    b.yrs +
                    ' Jahren' +
                    (b.stop ? ' · <b>ruht – Kasse leer</b>' : '')) +
                '</span>' +
                (b.done
                  ? ''
                  : '<i class="legacy34-bar"><b style="width:' + Math.round(prog * 100) + '%"></b></i>') +
                '<span class="small muted">' +
                esc(L.d) +
                '</span></div></div>'
              );
            })
            .join('') +
          '</div>'
        : '<p class="empty">Noch keine Bauwerke.</p>') +
      (can
        ? '<h3>Neues Bauwerk</h3>' +
          (building.length >= 2
            ? '<p class="small muted">Höchstens zwei Baustellen gleichzeitig.</p>'
            : '<div class="legacy34-new">' +
              LEGACY34.filter((L) => y >= L.from)
                .map((L) => {
                  const has = list.some((b) => b.k === L.k),
                    c = legacyCost34(l, L);
                  return (
                    '<button class="option" onclick="legacyStart34(\'' +
                    L.k +
                    '\')"' +
                    disabled(has) +
                    '>' +
                    legacySVG34(L.k, 1) +
                    '<b>' +
                    L.i +
                    ' ' +
                    esc(L.n(y)) +
                    '</b><small>' +
                    (has ? 'Schon vorhanden' : L.yrs + ' Jahre · ' + money26(c) + ' pro Jahr · ' + esc(L.d)) +
                    '</small></button>'
                  );
                })
                .join('') +
              '</div>')
        : '<p class="small muted">Neue Bauwerke gibst du in Auftrag, wenn du selbst regierst.</p>') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function legacyStart34(k) {
  const l = s,
    L = legacyOf34(k);
  if (!L || !gov30(l) || !main30(l) || year83(l) < L.from) return;
  const list = legacies34(l);
  if (list.some((b) => b.k === k) || list.filter((b) => !b.done).length >= 2) return;
  const city = (typeof resCity28 === 'function' && resCity28(l)) || myTerr26(l)?.c || '';
  const n = L.n(year83(l)) + (city ? ' zu ' + city : '');
  list.push({ k, n, start: year83(l), yrs: L.yrs, paid: 0, done: 0, by: l.name, tid: l.hist26.terr });
  chron26(l, '🏗️', l.name + ' legt den Grundstein für ' + (L.k === 'dom' ? 'den ' : 'die ') + n + '.', true);
  legacyModal34();
  finish('Grundstein gelegt: ' + n + '.');
}
function legacyFinish34(l, b) {
  const st = main30(l);
  b.done = year83(l);
  const L = legacyOf34(b.k);
  chron26(
    l,
    L.i,
    b.n + ' ist vollendet' + (b.by && b.by !== l.name ? ' – begonnen von ' + b.by : '') + '.',
    true,
  );
  addLog(l, L.i + ' ' + b.n + ' ist vollendet!', 'Herrschaft', 'good');
  if (st) {
    if (b.k === 'dom') st.sat = clamp(st.sat + 8);
    if (b.k === 'uni') {
      st.eco = clamp(st.eco + 5);
      st.inf = clamp(st.inf + 3);
    }
    if (b.k === 'bibliothek') st.inf = clamp(st.inf + 2);
    if (b.k === 'bruecke') st.eco = clamp(st.eco + 4);
  }
  if (b.k === 'palast') {
    const r = typeof residence26 === 'function' ? residence26(l) : null;
    if (r) r.cond = clamp(r.cond + 20);
  }
  const rep = { dom: 5, palast: 6, denkmal: 3, uni: 2, bibliothek: 1, bruecke: 1 }[b.k] || 0;
  l.rep = clamp((l.rep || 0) + rep);
  if (typeof confetti34 === 'function') confetti34();
}
function legacyYear34(l) {
  if (!hist83(l)) return;
  const list = legacies34(l),
    st = main30(l);
  for (const b of list) {
    if (b.done) continue;
    if (!st || !gov30(l)) {
      b.stop = 1;
      continue;
    }
    const c = legacyCost34(l, legacyOf34(b.k));
    if (st.tr < c) {
      if (!b.stop)
        addLog(l, '🏗️ Die Bauarbeiten an ' + b.n + ' ruhen – die Staatskasse ist leer.', 'Herrschaft', 'bad');
      b.stop = 1;
      continue;
    }
    st.tr = Math.round(st.tr - c);
    b.stop = 0;
    b.paid++;
    if (b.paid >= b.yrs) legacyFinish34(l, b);
  }
  // Bleibende Wirkung fertiger Bauten
  const done = (k) => list.some((b) => b.k === k && b.done);
  if (st && done('dom') && st.sat < 70) st.sat = clamp(st.sat + 1);
  if (st && done('bruecke') && st.eco < 80) st.eco = clamp(st.eco + 1);
  const bonus = (done('uni') ? 1 : 0) + (done('bibliothek') ? 1 : 0);
  if (bonus)
    for (const p of kids28(l))
      if (p.age >= 6 && p.age <= 25) p.education23 = Math.min(100, (p.education23 ?? 55) + bonus);
}

// ---------- Hofjagd ----------
const HUNT34 = {
  game: [
    { n: 'Hirsch', hint: 'Frische Fährten führen tief in den Wald', best: 0 },
    { n: 'Wildschwein', hint: 'Die Treiber hören es im Dickicht grunzen', best: 2 },
    { n: 'Rehbock', hint: 'Am Waldrand äst Wild in der Abendsonne', best: 1 },
  ],
  r1: [
    ['Der Fährte folgen', 'Leise pirschen'],
    ['Am Hochsitz warten', 'Geduld zahlt sich aus'],
    ['Die Treiber losschicken', 'Laut, aber wirkungsvoll'],
  ],
};
const huntWeapon34 = () => (year83(s) < 1500 ? 'Armbrust' : year83(s) < 1850 ? 'Büchse' : 'Jagdgewehr');
function huntLock34() {
  if (!s?.alive || !hist83(s)) return 'Nur im historischen Modus';
  if (!(typeof noble26 === 'function' && (noble26(s) || iRule26(s)))) return 'Nur für Adelige';
  if (s.age < 14 || s.age > 72) return 'Von 14 bis 72 Jahren';
  if (s.health < 35) return 'Zu wenig Gesundheit';
  if (m29Used('jagd34')) return 'Dieses Jahr schon gejagt';
  if (s.cash < m29Amt(800)) return 'Kosten: ' + fmt(m29Amt(800));
  return '';
}
function hunt34() {
  if (huntLock34()) return;
  const cand =
      typeof foreignCandidates34 === 'function' ? foreignCandidates34(s).filter((x) => x.st.rel > -40) : [],
    guest = cand.length ? pick(cand) : null,
    g = guest ? foreignSender34(s, guest.tid) : null;
  m29Use('jagd34');
  advPay28(s, m29Amt(800), 'Hofjagd');
  m29Start({
    k: 'jagd34',
    title: 'Hofjagd',
    icon: '🦌',
    logType: 'Aktivitäten',
    sub:
      (g ? 'Dein Gast: ' + g.n + ' (' + g.role + '). ' : '') +
      'Mit ' +
      huntWeapon34() +
      ', Hunden und Treibern.',
    bag: 0,
    relGain: 0,
    guest: g,
    setup(c) {
      c.game = pick(HUNT34.game);
      c.prompt = c.game.hint + '. Wie geht ihr vor?';
      c.opts = HUNT34.r1.map(([label, desc]) => ({ label, desc }));
      c.meter = { label: 'Strecke', v: 0 };
    },
    pick(c, i) {
      if (c.round === 1) {
        const ok = Math.random() < (i === c.game.best ? 0.85 : 0.4);
        if (ok) {
          m29Line(c, 'Ein prächtiger ' + c.game.n + ' kommt in Sicht!', 'good');
          c.seen = true;
        } else m29Line(c, 'Das Wild ist gewarnt und flieht. Ihr findet nur kleineres Wild.', 'bad');
        c.prompt = c.seen
          ? 'Der ' + c.game.n + ' steht still. Wer schießt?'
          : 'Ein Hase springt auf. Wer schießt?';
        c.opts = [
          { label: 'Selbst schießen', desc: 'Die Trophäe für dich' },
          {
            label: c.guest ? 'Dem Gast den Vortritt lassen' : 'Dem Jagdmeister den Vortritt lassen',
            desc: 'Höflich – der Gast wird es schätzen',
          },
          {
            label: year83(s) < 1700 ? 'Den Falken steigen lassen' : 'Die Hunde loslassen',
            desc: 'Sicher, aber weniger Ehre',
          },
        ];
      } else if (c.round === 2) {
        const big = c.seen ? 3 : 1;
        if (i === 0) {
          if (Math.random() < clamp(0.45 + (s.health - 60) / 200, 0.2, 0.85)) {
            c.bag += big;
            m29Line(c, 'Dein Schuss mit der ' + huntWeapon34() + ' sitzt!', 'good');
          } else m29Line(c, 'Daneben – das Wild entkommt.', 'bad');
        } else if (i === 1) {
          c.bag += Math.random() < 0.6 ? big : 0;
          c.relGain += c.guest ? 4 : 0;
          m29Line(
            c,
            c.guest ? c.guest.n + ' ist geschmeichelt und legt an.' : 'Der Jagdmeister trifft sicher.',
            'good',
          );
        } else {
          c.bag += Math.max(1, big - 1);
          m29Line(c, 'Die Meute stellt das Wild.', 'good');
        }
        c.meter.v = clamp(c.bag * 20);
        c.prompt = 'Am Abend kehrt die Jagdgesellschaft zurück. Wie endet der Tag?';
        c.opts = [
          { label: 'Großes Jagdessen', desc: 'Kostet ' + fmt(m29Amt(1200)) + ', alle feiern' },
          {
            label: c.guest ? 'Dem Gast die Trophäe schenken' : 'Die Strecke dem Dorf schenken',
            desc: 'Großzügig',
          },
          { label: 'Früh zurück aufs Schloss', desc: 'Nichts Besonderes' },
        ];
      } else {
        if (i === 0) {
          if (s.cash >= m29Amt(1200)) {
            advPay28(s, m29Amt(1200), 'Jagdessen');
            c.relGain += c.guest ? 3 : 0;
            c.happy = 6;
            m29Line(c, 'Wildbret, Wein und Jagdhornklänge bis tief in die Nacht.', 'good');
          } else m29Line(c, 'Für ein Festessen reicht das Geld nicht.', 'bad');
        } else if (i === 1) {
          c.relGain += c.guest ? 6 : 0;
          c.rep = 2;
          m29Line(
            c,
            c.guest ? c.guest.n + ' nimmt das Geweih dankbar an.' : 'Die Bauern danken dir.',
            'good',
          );
        } else m29Line(c, 'Ein ruhiger Abend.', null);
      }
      c.round++;
    },
    end(c) {
      const txt =
        'Strecke: ' +
        (c.bag ? c.bag + (c.bag === 1 ? ' Stück Wild' : ' Stück Wild') : 'leer') +
        (c.guest && c.relGain ? ' · Beziehung zu ' + c.guest.n + ' +' + c.relGain : '') +
        '.';
      m29Done(c, c.bag >= 3 ? '🦌' : '🌲', txt, c.bag >= 3 || c.relGain >= 6 ? 'good' : null);
    },
    book(c) {
      if (c.guest) {
        const st = s.hist26.w.t[c.guest.tid];
        if (st) st.rel = clamp(st.rel + c.relGain, -100, 100);
      }
      changeStat('happy', (c.happy || 2) + (c.bag >= 3 ? 4 : 0));
      if (s.skills) s.skills.sport = clamp((s.skills.sport || 0) + 1);
      if (c.rep || c.bag >= 3) s.rep = clamp((s.rep || 0) + (c.rep || 0) + (c.bag >= 3 ? 1 : 0));
    },
  });
}
// Eigenes Ereignisbild für die Jagd: Wald im Morgenlicht mit Hirsch
if (typeof EVENTKINDS34 !== 'undefined') {
  const i = EVENTKINDS34.findIndex(([k]) => k === 'fest');
  EVENTKINDS34.splice(i < 0 ? EVENTKINDS34.length : i, 0, [
    'jagd',
    /hofjagd|jagdgesellschaft|fährte|jagdessen/,
  ]);
}
if (typeof eventArt34 === 'function') {
  const eventArtHunt34 = eventArt34;
  eventArt34 = function (kind) {
    if (kind !== 'jagd') return eventArtHunt34(kind);
    const tree = (x, h, c) =>
      '<polygon points="' +
      x +
      ',' +
      (108 - h) +
      ' ' +
      (x - h / 3) +
      ',108 ' +
      (x + h / 3) +
      ',108" fill="' +
      c +
      '"/>';
    return (
      '<div class="eventart34 eventart34-jagd"><svg viewBox="0 0 320 120" aria-hidden="true"><defs><linearGradient id="hunt34sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c98a"/><stop offset="1" stop-color="#dfe7d0"/></linearGradient></defs>' +
      '<rect width="320" height="120" fill="url(#hunt34sky)"/><circle cx="250" cy="34" r="16" fill="#fff1c9"/>' +
      [20, 52, 84, 236, 270, 300].map((x, i) => tree(x, 70 + (i % 3) * 12, '#2f5a3a')).join('') +
      [36, 70, 254, 288].map((x) => tree(x, 52, '#3d6e47')).join('') +
      '<rect y="104" width="320" height="16" fill="#6f8f4e"/>' +
      '<g class="deer34" fill="#6b4126"><ellipse cx="160" cy="80" rx="26" ry="11"/><rect x="140" y="84" width="4" height="22"/><rect x="150" y="86" width="4" height="20"/><rect x="168" y="86" width="4" height="20"/><rect x="178" y="84" width="4" height="22"/>' +
      '<path d="M182 76 l12 -16 l6 2 l-10 18 Z"/><ellipse cx="198" cy="58" rx="8" ry="5"/>' +
      '<path d="M196 54 l-4 -14 M196 48 l-6 -4 M200 54 l6 -14 M203 47 l6 -3" stroke="#4a2c18" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>' +
      '</svg></div>'
    );
  };
}

// ---------- Turnier ausrichten ----------
const HOSTT34 = [
  { k: 'klein', n: 'Kleines Fest', cost: 0.03, guests: 2, rel: 3, sat: 1, rep: 1 },
  { k: 'gross', n: 'Großes Turnier', cost: 0.07, guests: 4, rel: 5, sat: 2, rep: 3 },
  { k: 'pracht', n: 'Prachtturnier', cost: 0.14, guests: 7, rel: 7, sat: 4, rep: 6 },
];
const hostName34 = (l = s) =>
  year83(l) < 1600 ? 'Ritterturnier' : year83(l) < 1820 ? 'Karussell und Ringstechen' : 'Pferderennen';
function hostCost34(l, o) {
  const st = main30(l),
    t = myTerr26(l);
  return st && t ? Math.max(1, Math.round(terrIncome26(st, t, year83(l)) * o.cost)) : 0;
}
function hostLock34(l = s) {
  if (!hist83(l) || !gov30(l) || !main30(l)) return 'Nur wenn du selbst regierst';
  if (l.used?.host34) return 'Dieses Jahr schon ausgerichtet';
  return '';
}
function hostModal34() {
  const l = s,
    lock = hostLock34(l);
  if (lock) return toast(lock);
  const st = main30(l);
  modal(
    '🏇 ' + hostName34(l) + ' ausrichten',
    '<p class="small">Du lädst Nachbarhöfe ein. Das verbessert die Beziehungen, erfreut das Volk und hebt dein Ansehen. Bezahlt wird aus der Staatskasse (' +
      money26(st.tr) +
      ').</p><div class="event-choices">' +
      HOSTT34.map((o) => {
        const c = hostCost34(l, o);
        return (
          '<button class="option" onclick="hostRun34(\'' +
          o.k +
          '\')"' +
          disabled(st.tr < c) +
          '><b>' +
          esc(o.n) +
          ' · ' +
          money26(c) +
          '</b><small>' +
          o.guests +
          ' Gästehöfe · Beziehung +' +
          o.rel +
          ' · Zufriedenheit +' +
          o.sat +
          ' · Ansehen +' +
          o.rep +
          '</small></button>'
        );
      }).join('') +
      '</div><div class="button-row">' +
      btn('Abbrechen', 'closeModal()') +
      '</div>',
  );
}
function hostRun34(k) {
  const l = s,
    o = HOSTT34.find((x) => x.k === k),
    st = main30(l);
  if (!o || hostLock34(l) || !st) return;
  const c = hostCost34(l, o);
  if (st.tr < c) return toast('Die Staatskasse reicht dafür nicht.');
  st.tr = Math.round(st.tr - c);
  st.sat = clamp(st.sat + o.sat);
  l.rep = clamp((l.rep || 0) + o.rep);
  l.used.host34 = 1;
  const cand = (typeof foreignCandidates34 === 'function' ? foreignCandidates34(l) : []).sort(
      (a, b) => b.st.rel - a.st.rel,
    ),
    guests = cand.slice(0, o.guests);
  for (const g of guests) g.st.rel = clamp(g.st.rel + o.rel, -100, 100);
  const names = guests.map((g) => shortName26(terrName26(g.tid, histYear26(l))));
  chron26(
    l,
    '🏇',
    l.name +
      ' richtet ein ' +
      hostName34(l) +
      ' aus' +
      (names.length ? ' – zu Gast: ' + names.join(', ') : '') +
      '.',
    true,
  );
  addLog(
    l,
    '🏇 ' + o.n + ': ' + hostName34(l) + (names.length ? ' mit Gästen aus ' + names.join(', ') : '') + '.',
    'Herrschaft',
    'good',
  );
  const lockT = typeof tourneyLock29 === 'function' ? tourneyLock29() : 'x';
  modal(
    '🏇 ' + hostName34(l),
    (typeof eventArt34 === 'function' ? eventArt34('fest') : '') +
      '<p>Fahnen, Fanfaren und ' +
      (names.length ? 'Gäste aus ' + esc(names.join(', ')) : 'viele Zuschauer') +
      ' – das ' +
      esc(hostName34(l)) +
      ' ist ein voller Erfolg.</p><p class="small">Beziehung +' +
      o.rel +
      ' zu ' +
      guests.length +
      ' Höfen · Zufriedenheit +' +
      o.sat +
      ' · Ansehen +' +
      o.rep +
      '</p><div class="button-row">' +
      (year83(l) < 1820 && !lockT ? btn('Selbst antreten', 'forceClose();tourney29()', 'primary') : '') +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
  finish();
}

// ---------- Ahnengalerie ----------
function galleryHtml34(l = s, inModal = false) {
  const dyn = (l?.dynasty || []).filter((d) => d && d.name);
  if (!dyn.length) return '';
  const frames = dyn
    .map((d) => {
      let pic = '📜';
      try {
        pic = typeof ancestorPortrait27 === 'function' ? ancestorPortrait27(d) : '📜';
      } catch (e) {}
      const to = Number.isFinite(d.year) ? d.year : null,
        from = to != null ? to - (d.age || 0) : null;
      return (
        '<figure class="gallery34-frame' +
        (d.ruler ? ' ruler' : '') +
        '"><div class="gallery34-pic">' +
        pic +
        '</div><figcaption><b>' +
        esc(d.name + (d.ep ? ' ' + d.ep : '')) +
        '</b>' +
        (from != null ? '<span>' + from + '–' + to + '</span>' : '') +
        (d.title ? '<small>' + esc(d.title) + '</small>' : '') +
        '</figcaption></figure>'
      );
    })
    .join('');
  const me =
    '<figure class="gallery34-frame me"><div class="gallery34-pic">' +
    portraitFor(l) +
    '</div><figcaption><b>' +
    esc(l.name) +
    '</b><span>' +
    (year83(l) - l.age) +
    '–</span><small>Heute</small></figcaption></figure>';
  return (
    '<section class="card gallery34">' +
    (inModal ? '' : '<h2>🖼️ Ahnengalerie</h2>') +
    '<p class="small muted">' +
    (dyn.length + 1) +
    ' Generationen deiner Familie</p><div class="gallery34-wall">' +
    frames +
    me +
    '</div></section>'
  );
}
// Die vorhandene Ahnengalerie (Beinamen, Version 30) zeigt jetzt Gemälde
function galleryModal34() {
  const h = galleryHtml34(s, true);
  modal(
    '🖼️ Ahnengalerie',
    (typeof epithet30 === 'function' && isHist26(s)
      ? '<p class="small">Große Herrscher bekommen einen Beinamen – je nachdem, wofür man sich an sie erinnert: Land, Bauten, Frömmigkeit, Gerechtigkeit, Reichtum, Güte oder Weisheit.' +
        (epithet30(s) ? ' Man nennt dich schon jetzt <b>' + esc(s.name + ' ' + epithet30(s)) + '</b>.' : '') +
        '</p>'
      : '') +
      (h ||
        '<p class="empty">Du bist die erste Generation. Deine Nachkommen werden dein Bild hier aufhängen.</p>') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
if (typeof galleryModal30 === 'function') galleryModal30 = galleryModal34;
const familyTreeGallery34 = familyTree25;
familyTree25 = function (...args) {
  const html = familyTreeGallery34(...args),
    g = galleryHtml34(s);
  if (!g) return html;
  const m = html.match(/<div class="tabs">[\s\S]*?<\/div>/);
  return m ? html.replace(m[0], m[0] + g) : g + html;
};

// ---------- Menüs und Jahreswechsel ----------
if (typeof dynHofItems26 === 'function') {
  const dynHofItems83 = dynHofItems26;
  dynHofItems26 = function () {
    let html = dynHofItems83();
    if (!s) return html;
    const hl = huntLock34();
    if (typeof noble26 === 'function' && (noble26(s) || iRule26(s)) && s.age >= 14)
      html += simpleItem(
        '🦌',
        'Hofjagd',
        hl || 'Mit Gast aus einem Nachbarhaus · ' + fmt(m29Amt(800)),
        'hunt34()',
        !!hl,
      );
    if (gov30(s) && main30(s)) {
      const tl = hostLock34(s);
      html += simpleItem(
        '🏇',
        hostName34(s) + ' ausrichten',
        tl || 'Nachbarhöfe einladen',
        'hostModal34()',
        !!tl,
      );
    }
    const leg = legacies34(s);
    if (leg.length || (gov30(s) && main30(s)))
      html += simpleItem(
        '🏗️',
        'Bauwerke für die Ewigkeit',
        leg.length
          ? leg.filter((b) => b.done).length + ' fertig · ' + leg.filter((b) => !b.done).length + ' im Bau'
          : 'Dom, Universität, Palast …',
        'legacyModal34()',
      );
    return html;
  };
}
const yearAdvance83 = yearAdvance;
yearAdvance = function (l, ...args) {
  const r = yearAdvance83(l, ...args);
  if (!l?.alive) return r;
  try {
    acadYear34(l);
    acadGraduates34(l);
    legacyYear34(l);
  } catch (e) {
    console.warn('Version 34 Etappe 3', e);
  }
  return r;
};
