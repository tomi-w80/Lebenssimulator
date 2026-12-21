/* Version 29 – Kaiserreich ausrufen, Wappen und Flagge.
 *
 * Kaiserreich (fiktiver Spielverlauf): Wer zwei Königreiche oder ein Königreich und mindestens zwei weitere Länder
 * vereint, kann sein Reich zum Kaiserreich erheben – z. B. „Königreich Osten“ → „Kaiserreich Osten“, Titel „Kaiser
 * von Osten“. Die Krönung bezahlt die Staatskasse (ein halbes Jahr aller Einnahmen). Das hat nichts mit dem
 * gewählten römisch-deutschen Kaiser zu tun; der nimmt die Selbsterhebung übel.
 * Zustand: l.hist26.emp29 = { y: Jahr, n: Name }, dazu l.hist26.realm28 = Name.
 *
 * Wappen und Flagge: Tinkturen, Teilung und Wappenbild frei wählbar; sie gehören dem Haus und gehen an die Erben.
 * Zustand: l.hist26.arms29 = { c1, c2, div, ch } (nur Schlüssel aus den Listen unten).
 */

// --- Kaiserreich ---
function empCheck29(l) {
  if (!isHist26(l) || !mainState60(l)) return { why: 'Du regierst derzeit kein Land.' };
  const h = l.hist26;
  if (h.emp29) return { why: 'Dein Reich ist bereits das ' + realmFull28(l) + '.', done: true };
  const lands = unitedLands27(l);
  if (!isUnited27(l) || lands.length < 2)
    return { why: 'Dafür brauchst du mehrere vereinte Länder – zum Beispiel durch Heiraten.' };
  const kings = lands.filter((t) => t.t === 'kingdom').length;
  if (!kings) return { why: 'Nur ein König kann ein Kaiserreich ausrufen – dir fehlt ein Königreich.' };
  if (kings < 2 && lands.length < 3)
    return {
      why: 'Dafür brauchst du zwei Königreiche oder ein Königreich und mindestens zwei weitere Länder.',
    };
  if (!canGovern26(l)) return { why: 'Erst wenn du selbst regierst.' };
  const year = eraYear(l),
    cost = Math.round(lands.reduce((n, t) => n + terrIncome26(h.w.t[t.id], t, year), 0) * 0.5);
  return { ok: true, cost };
}
const empWord29 = (g) => (g === 'w' ? 'Kaiserin' : 'Kaiser');
function empModal29() {
  const l = s,
    c = empCheck29(l);
  const close = btn('Schließen', 'closeModal()', 'secondary');
  if (!c.ok)
    return modal(
      '👑 Kaiserreich',
      '<p class="small">' +
        esc(c.why) +
        '</p>' +
        (c.done
          ? '<p class="small">Gekrönt ' +
            l.hist26.emp29.y +
            '. Den Namen kannst du unter „✏️ Umbenennen“ ändern.</p>'
          : '') +
        '<p class="era-note">Fiktiver Spielverlauf.</p><div class="button-row">' +
        close +
        '</div>',
    );
  const main = mainState60(l),
    name = l.hist26.realm28 || shortName26(unitedLands27(l)[0].n);
  modal(
    '👑 Kaiserreich ausrufen',
    '<p class="small">Deine Länder (' +
      esc(unitedNames27(l)) +
      ') werden ein Kaiserreich. Du wirst gekrönt, deine Untertanen feiern (+3 Zufriedenheit in allen Ländern). Der römisch-deutsche Kaiser sieht das nicht gern.</p>' +
      '<div class="field"><label for="empname29">Name des Kaiserreichs</label><input id="empname29" maxlength="' +
      REALM_MAX28 +
      '" value="' +
      esc(name) +
      '" autocomplete="off"></div>' +
      '<p class="small">Vorschau: <b id="empprev29">Kaiserreich ' +
      esc(name) +
      ' · ' +
      empWord29(l.gender) +
      ' von ' +
      esc(name) +
      '</b></p>' +
      simpleMetrics([
        ['Krönung kostet', money26(c.cost)],
        ['Staatskasse', money26(main.tr)],
      ]) +
      '<p class="era-note">Fiktiver Spielverlauf: Ein solches Kaiserreich hat es nie gegeben.</p>' +
      '<div class="button-row">' +
      btn('👑 Kaiserreich ausrufen', 'empProclaim29()', 'primary', main.tr < c.cost) +
      close +
      '</div>',
  );
  const inp = typeof document !== 'undefined' ? document.getElementById?.('empname29') : null;
  if (inp?.addEventListener)
    inp.addEventListener('input', () => {
      const pv = document.getElementById('empprev29'),
        n = cleanRealm28(inp.value) || '…';
      if (pv) pv.textContent = 'Kaiserreich ' + n + ' · ' + empWord29(l.gender) + ' von ' + n;
    });
}
// Gibt eine Meldung zurück oder '' (Grund per toast)
function empProclaimLife29(l, value) {
  const c = empCheck29(l);
  if (!c.ok) {
    toast(c.why);
    return '';
  }
  const h = l.hist26,
    main = mainState60(l),
    n = cleanRealm28(value);
  if (n.length < 2) {
    toast('Bitte einen Namen mit mindestens zwei Buchstaben eingeben.');
    return '';
  }
  if (main.tr < c.cost) {
    toast('Die Staatskasse reicht nicht für die Krönung.');
    return '';
  }
  const year = eraYear(l);
  main.tr = Math.round(main.tr - c.cost);
  h.realm28 = n;
  h.emp29 = { y: year, n };
  for (const t of unitedLands27(l)) {
    const st = h.w.t[t.id];
    if (st) st.sat = clamp(st.sat + 3);
  }
  const e = h.w.emp;
  if (e?.tid && !amEmperor26(l) && h.w.t[e.tid])
    h.w.t[e.tid].rel = Math.max(-100, (h.w.t[e.tid].rel ?? 0) - 15);
  const p = l.married && currentPartner(l);
  if (p && /von /.test(p.job || '')) p.job = unitedTitle27(l, p.gender);
  const title = unitedTitle27(l, l.gender),
    text =
      'Krönung in ' +
      resCity28(l) +
      ': ' +
      l.name +
      ' ruft das Kaiserreich ' +
      n +
      ' aus und wird ' +
      title +
      '. (Fiktiver Spielverlauf.)';
  chronOwn28(l, '👑', text);
  addLog(l, '👑 ' + text, l.adv27 ? 'Abenteuer' : 'Herrschaft', 'good');
  advRep60(l, 6, 'Kaiserreich ausgerufen');
  return 'Du bist jetzt ' + myTitle26(l) + '.';
}
function empProclaim29(value) {
  const msg = empProclaimLife29(s, value ?? (typeof $ === 'function' ? $('#empname29')?.value : ''));
  if (!msg) return;
  forceClose();
  finish(msg);
}

// --- Wappen und Flagge ---
const TINCT29 = [
  ['gold', 'Gold', '#d4a017'],
  ['silber', 'Silber', '#ececec'],
  ['rot', 'Rot', '#c0282d'],
  ['blau', 'Blau', '#1f4e9c'],
  ['gruen', 'Grün', '#2e7d32'],
  ['schwarz', 'Schwarz', '#1b1b1b'],
  ['purpur', 'Purpur', '#6a1b9a'],
];
const DIV29 = [
  ['plain', 'Ungeteilt'],
  ['spalt', 'Gespalten (links/rechts)'],
  ['teil', 'Geteilt (oben/unten)'],
  ['vier', 'Geviert'],
  ['schraeg', 'Schräg geteilt'],
];
const CHARGE29 = [
  ['loewe', '🦁', 'Löwe'],
  ['adler', '🦅', 'Adler'],
  ['baer', '🐻', 'Bär'],
  ['hirsch', '🦌', 'Hirsch'],
  ['ross', '🐎', 'Ross'],
  ['drache', '🐉', 'Drache'],
  ['lilie', '⚜️', 'Lilie'],
  ['burg', '🏰', 'Burg'],
  ['krone', '👑', 'Krone'],
  ['schluessel', '🗝️', 'Schlüssel'],
  ['stern', '⭐', 'Stern'],
  ['ohne', '', 'Ohne Wappenbild'],
];
const pickKey29 = (list, k, d) => (list.some((x) => x[0] === k) ? k : d);
// Nur bekannte Schlüssel übernehmen (Spielstände und Eingaben)
function armsClean29(a) {
  if (!a || typeof a !== 'object') return null;
  const c1 = pickKey29(TINCT29, a.c1, 'gold');
  let c2 = pickKey29(TINCT29, a.c2, 'schwarz');
  if (c2 === c1) c2 = c1 === 'schwarz' ? 'gold' : 'schwarz';
  return { c1, c2, div: pickKey29(DIV29, a.div, 'plain'), ch: pickKey29(CHARGE29, a.ch, 'loewe') };
}
const armsOf29 = (l) => (isHist26(l) ? armsClean29(l.hist26.arms29) : null);
const tinct29 = (k) => (TINCT29.find((x) => x[0] === k) || TINCT29[0])[2];
const charge29 = (k) => (CHARGE29.find((x) => x[0] === k) || CHARGE29[0])[1];
function armsParts29(a, w, h) {
  const f = tinct29(a.c2),
    r = (x, y, rw, rh) =>
      '<rect x="' + x + '" y="' + y + '" width="' + rw + '" height="' + rh + '" fill="' + f + '"/>';
  if (a.div === 'spalt') return r(w / 2, 0, w / 2, h);
  if (a.div === 'teil') return r(0, h / 2, w, h / 2);
  if (a.div === 'vier') return r(w / 2, 0, w / 2, h / 2) + r(0, h / 2, w / 2, h / 2);
  if (a.div === 'schraeg') return '<polygon points="0,0 ' + w + ',' + h + ' 0,' + h + '" fill="' + f + '"/>';
  return '';
}
let armsN29 = 0;
function armsSVG29(a, px = 56) {
  a = armsClean29(a);
  if (!a) return '';
  const id = 'armclip29_' + ++armsN29,
    shield = 'M4 4H96V52C96 82 50 101 50 101C50 101 4 82 4 52Z',
    ch = charge29(a.ch);
  return (
    '<svg class="arms29" viewBox="0 0 100 105" width="' +
    px +
    '" height="' +
    Math.round(px * 1.05) +
    '" role="img" aria-label="Wappen"><defs><clipPath id="' +
    id +
    '"><path d="' +
    shield +
    '"/></clipPath></defs><g clip-path="url(#' +
    id +
    ')"><rect width="100" height="105" fill="' +
    tinct29(a.c1) +
    '"/>' +
    armsParts29(a, 100, 105) +
    '</g><path d="' +
    shield +
    '" fill="none" stroke="#3b2a12" stroke-width="3"/>' +
    (ch
      ? '<text x="50" y="50" font-size="42" text-anchor="middle" dominant-baseline="central">' +
        ch +
        '</text>'
      : '') +
    '</svg>'
  );
}
function flagSVG29(a, px = 72) {
  a = armsClean29(a);
  if (!a) return '';
  const ch = charge29(a.ch);
  return (
    '<svg class="flag29" viewBox="0 0 150 100" width="' +
    px +
    '" height="' +
    Math.round((px * 2) / 3) +
    '" role="img" aria-label="Flagge"><rect width="150" height="100" fill="' +
    tinct29(a.c1) +
    '"/>' +
    armsParts29(a, 150, 100) +
    '<rect width="150" height="100" fill="none" stroke="#3b2a12" stroke-width="2"/>' +
    (ch
      ? '<text x="75" y="50" font-size="46" text-anchor="middle" dominant-baseline="central">' +
        ch +
        '</text>'
      : '') +
    '</svg>'
  );
}
const armsSelect29 = (id, list, cur, label, name = (x) => x[1]) =>
  '<div class="field"><label for="' +
  id +
  '">' +
  label +
  '</label><select id="' +
  id +
  '" onchange="armsPreview29()">' +
  list
    .map(
      (x) =>
        '<option value="' + x[0] + '"' + (x[0] === cur ? ' selected' : '') + '>' + esc(name(x)) + '</option>',
    )
    .join('') +
  '</select></div>';
function armsForm29() {
  const g = (id) => (typeof $ === 'function' ? $('#' + id)?.value : '');
  return armsClean29({ c1: g('arms29c1'), c2: g('arms29c2'), div: g('arms29div'), ch: g('arms29ch') });
}
function armsPreview29() {
  const box = typeof $ === 'function' ? $('#arms29prev') : null;
  if (box) box.innerHTML = armsSVG29(armsForm29(), 84) + flagSVG29(armsForm29(), 108);
}
function armsModal29() {
  const l = s;
  if (!isHist26(l)) return toast('Wappen gibt es im historischen Modus.');
  const h = l.hist26,
    a = armsOf29(l) || armsClean29({ c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'loewe' }),
    house = h.house || l.name.split(' ').slice(1).join(' ');
  modal(
    '🛡️ Wappen und Flagge',
    '<p class="small">Das Wappen gehört deinem Haus' +
      (house ? ' (' + esc(house) + ')' : '') +
      ' und geht an deine Erben. Es erscheint auf der Startseite, unter „Meine Herrschaft“ und in der Chronik. Alte Regel der Heraldik: Metall (Gold, Silber) nicht auf Metall, Farbe nicht auf Farbe – aber du entscheidest.</p>' +
      '<div id="arms29prev" class="arms29-preview" style="display:flex;gap:14px;align-items:center;justify-content:center;margin:8px 0">' +
      armsSVG29(a, 84) +
      flagSVG29(a, 108) +
      '</div>' +
      armsSelect29('arms29c1', TINCT29, a.c1, 'Grundfarbe') +
      armsSelect29('arms29c2', TINCT29, a.c2, 'Zweite Farbe') +
      armsSelect29('arms29div', DIV29, a.div, 'Teilung') +
      armsSelect29('arms29ch', CHARGE29, a.ch, 'Wappenbild', (x) => (x[1] ? x[1] + ' ' : '') + x[2]) +
      '<div class="button-row">' +
      btn('Speichern', 'armsSave29()', 'primary') +
      btn('Abbrechen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
function armsSaveLife29(l, a) {
  if (!isHist26(l)) return '';
  const clean = armsClean29(a);
  if (!clean) return '';
  const first = !l.hist26.arms29;
  l.hist26.arms29 = clean;
  const name = (TINCT29.find((x) => x[0] === clean.c1) || [])[1],
    beast = (CHARGE29.find((x) => x[0] === clean.ch) || [])[2];
  const text =
    (first ? 'Dein Haus führt nun ein eigenes Wappen: ' : 'Das Wappen deines Hauses wird erneuert: ') +
    (clean.ch === 'ohne' ? '' : beast + ' auf ') +
    name +
    '.';
  chronOwn28(l, '🛡️', text);
  addLog(l, '🛡️ ' + text, l.adv27 ? 'Abenteuer' : 'Herrschaft', 'good');
  return 'Wappen gespeichert.';
}
function armsSave29(a) {
  const msg = armsSaveLife29(s, a || armsForm29());
  if (!msg) return;
  forceClose();
  finish(msg);
}

// --- Anzeige ---
// Startseite: Wappen in der Reich-Karte
const simpleHomeArms29 = simpleHome;
simpleHome = function (...args) {
  const html = simpleHomeArms29(...args),
    a = armsOf29(s);
  if (!a) return html;
  const tag = '<section class="card hist-card hist-home">';
  return html.replace(
    tag,
    tag + '<div class="arms29-home" style="float:right;margin:0 0 6px 10px">' + armsSVG29(a, 48) + '</div>',
  );
};
// „Meine Herrschaft“: Wappen, Residenz und die neuen Knöpfe
const myRealmModalArms29 = myRealmModal26;
myRealmModal26 = function () {
  const r = myRealmModalArms29();
  const l = s;
  if (!isHist26(l) || !mainState60(l) || typeof $ !== 'function') return r;
  const d = $('#dialogs');
  if (!d?.innerHTML || !d.innerHTML.includes('Meine Herrschaft')) return r;
  const a = armsOf29(l),
    lands = govLands29(l),
    gov = lands.filter((tid) => govPerson29(l, tid)).length,
    emp = empCheck29(l);
  const block =
    '<div class="dip26 realm29">' +
    (a ? '<span style="float:right">' + armsSVG29(a, 40) + '</span>' : '') +
    '<b>Residenz: ' +
    esc(resCity28(l)) +
    '</b><span class="small">' +
    (lands.length
      ? 'Statthalter in ' + gov + ' von ' + lands.length + ' Ländern'
      : 'Ein Land – noch keine Statthalter nötig') +
    (l.hist26.emp29 ? ' · Kaiserreich seit ' + l.hist26.emp29.y : '') +
    '</span>' +
    (lands.length ? btn('🧑‍⚖️ Statthalter', 'govModal29()', 'secondary') : '') +
    btn('🏰 Residenz verlegen', 'resMoveModal29()', 'secondary') +
    (emp.ok ? btn('👑 Kaiserreich ausrufen', 'empModal29()', 'secondary') : '') +
    btn(a ? '🛡️ Wappen ändern' : '🛡️ Wappen gestalten', 'armsModal29()', 'secondary') +
    '</div>';
  const html = d.innerHTML,
    k = html.indexOf('realmNameModal28()'),
    end = k >= 0 ? html.indexOf('</div>', k) : -1,
    at = end >= 0 ? end + 6 : html.indexOf('</p>') + 4;
  if (at > 3) d.innerHTML = html.slice(0, at) + block + html.slice(at);
  return r;
};
// Reich → Hof und Dynastie
const dynHofItemsArms29 = dynHofItems26;
dynHofItems26 = function () {
  let html = dynHofItemsArms29();
  const l = s;
  if (!isHist26(l)) return html;
  const emp = empCheck29(l);
  if (emp.ok || emp.done)
    html += simpleItem(
      '👑',
      emp.done ? realmFull28(l) : 'Kaiserreich ausrufen',
      emp.done ? 'Kaiserreich seit ' + l.hist26.emp29.y : 'Dein Reich zum Kaiserreich erheben (fiktiv)',
      'empModal29()',
    );
  const a = armsOf29(l);
  html += simpleItem(
    '🛡️',
    'Wappen und Flagge',
    a ? 'Wappen deines Hauses ändern' : 'Ein Wappen für dein Haus gestalten',
    'armsModal29()',
  );
  return html;
};
