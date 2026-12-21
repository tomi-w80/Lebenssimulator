/* Version 29 – Statthalter und Residenz.
 *
 * Statthalter: Wer mehrere Länder regiert, bleibt selbst König (oder Herzog …) und setzt in den anderen Ländern
 * Kinder, Geschwister oder Enkel als Statthalter ein. Sie tragen dort einen eigenen Titel, z. B. „Herzog von Bayern
 * (Statthalter)“ oder „Vizekönig von Böhmen (Statthalter)“. Ein guter Statthalter bringt mehr Einnahmen und
 * zufriedenere Untertanen; dafür bekommt er jedes Jahr eine Apanage aus der Staatskasse: 3 % der Bruttoeinnahmen
 * seines Landes, der Thronfolger (Erbprinz, Kronprinz …) 5 % (Version 29.1).
 * Zustand: l.hist26.gov29 = { Territorium-ID: Personen-ID }.
 *
 * Residenz: Der Hof kann in ein anderes eigenes Land oder in eine andere Stadt umziehen (z. B. von Prag nach Wien).
 * Bauten der Residenzstadt (Modul 60) entstehen dann dort; die Staatskasse bleibt im Hauptland.
 * Zustand: l.hist26.res29 = { tid, c: Stadt, y: Jahr des Umzugs }.
 */

// Städte je Herrschaft mit dem ungefähren Jahr der Stadtgründung bzw. ersten Bedeutung (vereinfacht).
// Die Hauptstadt aus den Territoriumsdaten steht immer zuerst; diese Liste ergänzt weitere Orte.
const TOWNS29 = {
  bohemia: [
    ['Prag', 900],
    ['Eger', 1100],
    ['Königgrätz', 1225],
    ['Leitmeritz', 1230],
    ['Budweis', 1265],
    ['Pilsen', 1295],
    ['Kuttenberg', 1300],
  ],
  austria: [
    ['Wien', 900],
    ['Krems', 1000],
    ['Melk', 1000],
    ['Wiener Neustadt', 1194],
    ['Linz', 1240],
    ['Steyr', 1290],
  ],
  bavaria: [
    ['Burghausen', 1025],
    ['München', 1158],
    ['Landshut', 1204],
    ['Straubing', 1218],
    ['Ingolstadt', 1250],
  ],
  saxony: [
    ['Wittenberg', 1293],
    ['Dresden', 1206],
    ['Meißen', 1000],
    ['Leipzig', 1165],
    ['Freiberg', 1186],
    ['Torgau', 1250],
    ['Chemnitz', 1143],
    ['Zwickau', 1212],
  ],
  meissen: [
    ['Meißen', 1000],
    ['Chemnitz', 1143],
    ['Leipzig', 1165],
    ['Freiberg', 1186],
    ['Dresden', 1206],
  ],
  brandenburg: [
    ['Brandenburg an der Havel', 1000],
    ['Stendal', 1160],
    ['Spandau', 1232],
    ['Prenzlau', 1234],
    ['Berlin', 1237],
    ['Frankfurt (Oder)', 1253],
  ],
  pfalz: [
    ['Heidelberg', 1196],
    ['Neustadt an der Weinstraße', 1275],
    ['Mannheim', 1607],
  ],
  hanover: [
    ['Lüneburg', 956],
    ['Göttingen', 1230],
    ['Hannover', 1241],
    ['Uelzen', 1270],
    ['Celle', 1292],
  ],
  wuerttemberg: [
    ['Stuttgart', 1220],
    ['Tübingen', 1231],
    ['Urach', 1250],
    ['Ludwigsburg', 1718],
  ],
  tirol: [
    ['Innsbruck', 1180],
    ['Bozen', 1190],
    ['Hall', 1303],
    ['Meran', 1320],
  ],
  lothringen: [
    ['Nancy', 1100],
    ['Saint-Dié', 1100],
    ['Lunéville', 1100],
  ],
  hessenkassel: [
    ['Kassel', 1189],
    ['Marburg', 1222],
    ['Eschwege', 1236],
  ],
  baden: [
    ['Baden-Baden', 1100],
    ['Durlach', 1196],
    ['Pforzheim', 1200],
    ['Rastatt', 1700],
    ['Karlsruhe', 1715],
  ],
  mecklenburg: [
    ['Schwerin', 1160],
    ['Rostock', 1218],
    ['Güstrow', 1228],
    ['Wismar', 1229],
  ],
  pommern: [
    ['Stralsund', 1234],
    ['Stettin', 1243],
    ['Greifswald', 1250],
    ['Kolberg', 1255],
  ],
  steiermark: [
    ['Graz', 1128],
    ['Marburg an der Drau', 1210],
    ['Leoben', 1262],
  ],
  kaernten: [
    ['Sankt Veit an der Glan', 1224],
    ['Villach', 1240],
    ['Klagenfurt', 1252],
  ],
  holstein: [
    ['Plön', 1236],
    ['Itzehoe', 1238],
    ['Kiel', 1242],
    ['Rendsburg', 1253],
  ],
  anhalt: [
    ['Köthen', 1194],
    ['Zerbst', 1209],
    ['Dessau', 1213],
    ['Bernburg', 1278],
  ],
};
// Orte einer Herrschaft im Jahr: Hauptstadt zuerst, dann die übrigen bereits bestehenden Städte
function townsOf29(tid, year, hy = year) {
  const t = terrAt26(tid, hy);
  if (!t) return [];
  const more = (TOWNS29[tid] || []).filter(([, from]) => from <= year).map(([n]) => n);
  return [...new Set([t.c, ...more].filter(Boolean))];
}

// --- Statthalter ---
const GOV_ROLES29 = ['child', 'sibling', 'grandchild'];
const relWord29 = (p) =>
  ({
    child: p.gender === 'w' ? 'Tochter' : 'Sohn',
    sibling: p.gender === 'w' ? 'Schwester' : 'Bruder',
    grandchild: p.gender === 'w' ? 'Enkelin' : 'Enkel',
  })[p.role] || '';
// Länder, in denen ein Statthalter möglich ist: alle eigenen außer dem Land der Residenz
function govLands29(l) {
  if (!isHist26(l) || l.hist26.role !== 'ruler') return [];
  const res = resTid28(l);
  return myLands26(l).filter((id) => id !== res);
}
const govCands29 = (l) =>
  (l.family || []).filter((p) => p.alive && GOV_ROLES29.includes(p.role) && p.age >= 16);
function govPerson29(l, tid) {
  const pid = l?.hist26?.gov29?.[tid];
  if (pid == null) return null;
  return (
    (l.family || []).find(
      (p) => String(p.id) === String(pid) && p.alive && GOV_ROLES29.includes(p.role) && p.age >= 16,
    ) || null
  );
}
function govOf29(l, p) {
  const g = l?.hist26?.gov29;
  if (!g || !p) return null;
  const tid = Object.keys(g).find((id) => String(g[id]) === String(p.id));
  return tid && govLands29(l).includes(tid) && govPerson29(l, tid) ? tid : null;
}
// Ungültige Einträge entfernen: Person tot oder jetzt selbst Spieler, Land verloren oder jetzt Residenz
function govClean29(l) {
  const g = l?.hist26?.gov29;
  if (!g) return;
  const lands = govLands29(l);
  for (const tid of Object.keys(g)) if (!lands.includes(tid) || !govPerson29(l, tid)) delete g[tid];
}
// Fähigkeit 20–95: Alter (Erfahrung), Erziehung (Modul 57) und Verhältnis zu dir
function govComp29(p) {
  const e = p.edu28,
    edu = e?.done ? 15 : e?.id && e.id !== 'schule' ? 5 : 0;
  return clamp(
    Math.round(35 + Math.min(25, Math.max(0, p.age - 16)) + edu + ((p.relation ?? 60) - 60) / 4),
    20,
    95,
  );
}
const govBonus29 = (p) => Math.round(2 + govComp29(p) * 0.08) / 100; // 4–10 % mehr Einnahmen
const govLoyal29 = (p) => (p.relation ?? 60) >= 25;
function govTitle29(l, tid, g) {
  const y = histYear26(l),
    t = terrAt26(tid, y);
  if (!t) return '';
  const w =
    t.t === 'kingdom'
      ? g === 'w'
        ? 'Vizekönigin'
        : 'Vizekönig'
      : rulerTitle26(t, g, y).split(' von ')[0].split(' in ')[0];
  return w + ' von ' + shortName26(t.n);
}
// Apanage (Version 29.1): 3 % der Bruttoeinnahmen des Landes, für den Thronfolger 5 %
const GOV_SHARE29 = 0.03,
  GOV_SHARE_HEIR29 = 0.05;
function govIsHeir29(l, p) {
  const top = unitedLands27(l)[0] || terrAt26(l.hist26.terr, histYear26(l));
  return !!top && myHeirs26(l, top)[0]?.id === p.id;
}
const govShare29 = (l, p) => (govIsHeir29(l, p) ? GOV_SHARE_HEIR29 : GOV_SHARE29);
const govApanage29 = (l, tid, p) => {
  const st = l.hist26.w.t[tid],
    t = terrAt26(tid, histYear26(l));
  return st && t ? Math.round(terrIncome26(st, t, eraYear(l)) * govShare29(l, p)) : 0;
};
const govLabel29 = (l, tid, p) =>
  govTitle29(l, tid, p.gender) + ' (Statthalter' + (p.gender === 'w' ? 'in' : '') + ')';

// Ernennen (pid) oder abberufen (pid leer). Gibt eine Meldung zurück oder '' bei Ablehnung.
function govAppoint29(l, tid, pid) {
  if (!canGovern26(l) || !govLands29(l).includes(tid)) return '';
  const h = l.hist26,
    g = (h.gov29 ||= {}),
    t = terrAt26(tid, histYear26(l)),
    old = govPerson29(l, tid);
  if (!pid) {
    if (!old) return '';
    delete g[tid];
    old.relation = clamp((old.relation ?? 60) - 4);
    chronOwn28(
      l,
      '🧑‍⚖️',
      old.name + ' wird als Statthalter' + (old.gender === 'w' ? 'in' : '') + ' in ' + t.n + ' abberufen.',
    );
    addLog(
      l,
      '🧑‍⚖️ ' +
        old.name +
        ' ist nicht mehr Statthalter' +
        (old.gender === 'w' ? 'in' : '') +
        ' von ' +
        shortName26(t.n) +
        '.',
      'Herrschaft',
    );
    return old.name + ' wurde abberufen.';
  }
  const p = govCands29(l).find((x) => String(x.id) === String(pid));
  if (!p || (old && old.id === p.id)) return '';
  for (const id of Object.keys(g)) if (String(g[id]) === String(p.id)) delete g[id];
  g[tid] = p.id;
  p.relation = clamp((p.relation ?? 60) + 3);
  const label = govLabel29(l, tid, p);
  chronOwn28(l, '🧑‍⚖️', p.name + ' wird ' + label + ' und verwaltet ' + t.n + ' für dich.');
  addLog(l, '🧑‍⚖️ ' + p.name + ' ist jetzt ' + label + '.', 'Herrschaft', 'good');
  return p.name + ' ist jetzt ' + label + '.';
}
function govPick29(tid) {
  const pid = typeof $ === 'function' ? $('#gov29_' + tid)?.value : '';
  govSet29(tid, pid);
}
function govSet29(tid, pid) {
  const msg = govAppoint29(s, tid, pid);
  if (!msg) return toast('Das geht gerade nicht.');
  govModal29();
  finish(msg);
}
function govModal29() {
  const l = s;
  if (!isHist26(l) || !mainState60(l)) return toast('Du regierst derzeit keine Herrschaft.');
  govClean29(l);
  const lands = govLands29(l),
    cands = govCands29(l),
    gov = canGovern26(l),
    y = histYear26(l),
    year = eraYear(l),
    close = '<div class="button-row">' + btn('Schließen', 'closeModal()', 'secondary') + '</div>';
  if (!lands.length)
    return modal(
      '🧑‍⚖️ Statthalter',
      '<p class="small">Statthalter setzt du in Ländern ein, in denen du nicht selbst residierst. Dafür brauchst du mindestens zwei Länder – zum Beispiel durch eine Heirat.</p>' +
        close,
    );
  const rows = lands
    .map((tid) => {
      const t = terrAt26(tid, y),
        st = l.hist26.w.t[tid],
        p = govPerson29(l, tid),
        free = cands.filter((c) => !p || c.id !== p.id);
      const info = p
        ? esc(p.name) +
          ' · ' +
          esc(govLabel29(l, tid, p)) +
          ' · Fähigkeit ' +
          govComp29(p) +
          (govLoyal29(p)
            ? ' · +' +
              Math.round(govBonus29(p) * 100) +
              ' % Einnahmen · Apanage ' +
              Math.round(govShare29(l, p) * 100) +
              ' % = ' +
              money26(govApanage29(l, tid, p)) +
              '/Jahr'
            : ' · untreu: wirtschaftet in die eigene Tasche')
        : 'Kein Statthalter – du verwaltest das Land aus der Ferne.';
      return (
        '<div class="adv27-venture"><b>' +
        esc(t.n) +
        '</b><span class="small">' +
        info +
        ' · Einnahmen ' +
        money26(terrIncome26(st, t, year)) +
        ' · Zufriedenheit ' +
        st.sat +
        ' %</span>' +
        (gov && free.length
          ? '<select id="gov29_' +
            tid +
            '" aria-label="Statthalter für ' +
            esc(shortName26(t.n)) +
            '">' +
            free
              .map(
                (c) =>
                  '<option value="' +
                  esc(String(c.id)) +
                  '">' +
                  esc(c.name + ' (' + relWord29(c) + ', ' + c.age + ')') +
                  '</option>',
              )
              .join('') +
            '</select>' +
            btn(p ? 'Ersetzen' : 'Ernennen', "govPick29('" + tid + "')", 'secondary')
          : '') +
        (gov && p ? btn('Abberufen', "govSet29('" + tid + "','')", 'secondary') : '') +
        '</div>'
      );
    })
    .join('');
  modal(
    '🧑‍⚖️ Statthalter',
    '<p class="small">Du bleibst Herrscher über alle Länder. Ein Statthalter verwaltet ein Land für dich und trägt dort einen eigenen Titel. Je fähiger und treuer er ist, desto mehr bringt das Land ein (4–10 %); die Untertanen sind zufriedener. Als Apanage bekommt er jedes Jahr 3 % der Bruttoeinnahmen seines Landes aus der Staatskasse, dein Thronfolger 5 %. Dein eigenes Einkommen (Kammergut und Zivilliste) bleibt gleich.' +
      (cands.length
        ? ''
        : ' Statthalter können Kinder, Geschwister oder Enkel ab 16 Jahren werden – du hast gerade niemanden.') +
      (gov ? '' : ' Ernennen kannst du erst, wenn du selbst regierst.') +
      '</p>' +
      rows +
      close,
  );
}

// Mehr Einnahmen in Ländern mit treuem Statthalter
const terrIncomeGov29 = terrIncome26;
terrIncome26 = function (st, t, year) {
  const v = terrIncomeGov29(st, t, year),
    l = s;
  if (!t?.id || l?.hist26?.gov29?.[t.id] == null || l.hist26.w?.t?.[t.id] !== st || !st?.r?.me) return v;
  const p = govPerson29(l, t.id);
  return p && govLoyal29(p) ? Math.round(v * (1 + govBonus29(p))) : v;
};
// Jedes Jahr: Zufriedenheit, Apanage; Untreue schadet
function govYear29(l) {
  govClean29(l);
  const h = l.hist26,
    main = mainState60(l),
    year = eraYear(l),
    y = histYear26(l);
  for (const tid of Object.keys(h.gov29 || {})) {
    const st = h.w.t[tid],
      t = terrAt26(tid, y),
      p = govPerson29(l, tid);
    if (!st || !t || !p) continue;
    if (!govLoyal29(p)) {
      st.sat = clamp(st.sat - 1);
      continue;
    }
    if (st.sat < 85) st.sat = clamp(st.sat + 1);
    const ap = govApanage29(l, tid, p);
    if (main && ap > 0 && main.tr >= ap) {
      main.tr = Math.round(main.tr - ap);
      p.wealth = Math.round((p.wealth || 0) + price(l, ap));
    }
  }
}
const yearAdvanceGov29 = yearAdvance;
yearAdvance = function (l, ...args) {
  const r = yearAdvanceGov29(l, ...args);
  if (l?.alive && l.hist26?.gov29) govYear29(l);
  return r;
};

// Titel in der Familienliste und im Profil: „Sohn · Kronprinz von Osten · Herzog von Bayern (Statthalter)“
const roleGov29 = role;
role = function (p) {
  const base = roleGov29(p);
  if (!p || !s?.hist26?.gov29) return base;
  const tid = govOf29(s, p);
  if (!tid) return base;
  const t = govLabel29(s, tid, p);
  return base.includes(t) ? base : base + ' · ' + t;
};

// --- Residenz verlegen ---
const RES_WAIT29 = 5;
function resChoices29(l) {
  const year = eraYear(l),
    y = histYear26(l);
  return myLands26(l).flatMap((tid) => townsOf29(tid, year, y).map((c) => ({ tid, c })));
}
function resMoveCost29(l, tid) {
  const st = l.hist26.w.t[tid],
    t = terrAt26(tid, histYear26(l));
  return st && t ? Math.round(terrIncomeRes28(st, t, eraYear(l)) * 0.25) : 0;
}
const resWaitLeft29 = (l) => {
  const r = l.hist26.res29;
  return r?.y ? Math.max(0, r.y + RES_WAIT29 - eraYear(l)) : 0;
};
// Umzug des Hofes. Gibt eine Meldung zurück oder '' bei Ablehnung (Grund per toast).
function resMove29(l, tid, c) {
  if (!ruling60(l) || !mainState60(l)) return '';
  const h = l.hist26,
    main = mainState60(l),
    year = eraYear(l),
    oldTid = resTid28(l),
    oldCity = resCity28(l);
  if (!resChoices29(l).some((o) => o.tid === tid && o.c === c)) return '';
  if (tid === oldTid && c === oldCity) return '';
  if (resWaitLeft29(l)) {
    toast('Der Hof ist gerade erst umgezogen – frühestens in ' + resWaitLeft29(l) + ' Jahren wieder.');
    return '';
  }
  const cost = resMoveCost29(l, tid);
  if (main.tr < cost) {
    toast('Die Staatskasse reicht nicht für den Umzug.');
    return '';
  }
  main.tr = Math.round(main.tr - cost);
  h.res29 = { tid, c, y: year };
  const st = h.w.t[tid];
  st.sat = clamp(st.sat + 5);
  if (oldTid !== tid && h.w.t[oldTid]) h.w.t[oldTid].sat = clamp(h.w.t[oldTid].sat - 3);
  const gp = govPerson29(l, tid);
  if (gp) delete h.gov29[tid];
  const t = terrAt26(tid, histYear26(l)),
    text =
      'Der Hof zieht von ' +
      oldCity +
      ' nach ' +
      c +
      (oldTid !== tid ? ' (' + shortName26(t.n) + ')' : '') +
      '. ' +
      c +
      ' ist jetzt Residenzstadt.' +
      (gp ? ' ' + gp.name + ' gibt die Statthalterschaft ab.' : '');
  chronOwn28(l, '🏰', text);
  addLog(l, '🏰 ' + text, l.adv27 ? 'Abenteuer' : 'Herrschaft', 'good');
  advRep60(l, 2, 'Residenz verlegt');
  return 'Deine Residenz ist jetzt ' + c + '.';
}
function resMovePick29() {
  const v = typeof $ === 'function' ? $('#res29')?.value || '' : '',
    [tid, ...rest] = v.split('|');
  const msg = resMove29(s, tid, rest.join('|'));
  if (!msg) return;
  forceClose();
  finish(msg);
}
function resMoveModal29() {
  const l = s;
  if (!isHist26(l) || !mainState60(l)) return toast('Du regierst derzeit keine Herrschaft.');
  const y = histYear26(l),
    main = mainState60(l),
    cur = resCity28(l),
    curTid = resTid28(l),
    wait = resWaitLeft29(l),
    gov = canGovern26(l),
    opts = resChoices29(l).filter((o) => !(o.tid === curTid && o.c === cur));
  modal(
    '🏰 Residenz verlegen',
    '<p class="small">Deine Residenz: <b>' +
      esc(cur) +
      '</b> (' +
      esc(shortName26(terrAt26(curTid, y)?.n || '')) +
      '). Der Hof kann in eine andere Stadt deiner Länder umziehen. Das neue Land freut sich (+5 Zufriedenheit), das alte ist etwas gekränkt (−3). Neue Bauten der Residenzstadt entstehen dann dort. Den Umzug bezahlt die Staatskasse.</p>' +
      simpleMetrics([
        ['Staatskasse', money26(main.tr)],
        ['Nächster Umzug', wait ? 'in ' + wait + ' Jahren' : 'jetzt möglich'],
      ]) +
      (opts.length
        ? '<div class="field"><label for="res29">Neue Residenzstadt</label><select id="res29">' +
          opts
            .map(
              (o) =>
                '<option value="' +
                esc(o.tid + '|' + o.c) +
                '">' +
                esc(
                  o.c +
                    ' – ' +
                    shortName26(terrAt26(o.tid, y)?.n || '') +
                    ' · ' +
                    money26(resMoveCost29(l, o.tid)),
                ) +
                '</option>',
            )
            .join('') +
          '</select></div>'
        : '<p class="small">Es gibt keine andere Stadt in deinen Ländern.</p>') +
      '<div class="button-row">' +
      (opts.length ? btn('Residenz verlegen', 'resMovePick29()', 'primary', !gov || !!wait) : '') +
      btn('Schließen', 'closeModal()', 'secondary') +
      '</div>',
  );
}

// Einstieg im Reich unter „Hof und Dynastie“
const dynHofItemsGov29 = dynHofItems26;
dynHofItems26 = function () {
  let html = dynHofItemsGov29();
  const l = s;
  if (!mainState60(l)) return html;
  const lands = govLands29(l);
  if (lands.length) {
    const n = lands.filter((tid) => govPerson29(l, tid)).length;
    html += simpleItem(
      '🧑‍⚖️',
      'Statthalter',
      n + ' von ' + lands.length + ' Ländern mit Statthalter',
      'govModal29()',
    );
  }
  html += simpleItem('🏰', 'Residenz verlegen', 'Residenz: ' + resCity28(l), 'resMoveModal29()');
  return html;
};
