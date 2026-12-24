/* Version 33: Flaggen-Designer übersichtlicher.
 * Die drei Farben stehen als antippbare Felder direkt sichtbar unter der Flagge, darunter eine Farbpalette.
 * Aufteilungen, Muster und Vorlagen erscheinen als kleine Flaggenbilder statt als Auswahlliste.
 * Jedes Farbfeld sagt, wo die Farbe auf der Flagge erscheint („oben“, „Mitte“, „Kreuz“ …). Dazu drei
 * neue Aufteilungen und ein Zufallsknopf. */

FLAGLAY292.push(['kanton', 'Obereck'], ['h5', 'Fünf Streifen'], ['scheibe', 'Scheibe in der Mitte']);
const flagFieldV33 = flagField292;
flagField292 = function (f) {
  const [a, b, c] = f.c.map(flagCol292),
    r = (x, y, w, h, col) =>
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + col + '"/>';
  switch (f.lay) {
    case 'kanton':
      return r(0, 0, 150, 100, a) + r(0, 50, 150, 50.5, b) + r(0, 0, 64, 50, c);
    case 'h5':
      return r(0, 0, 150, 100, a) + r(0, 20, 150, 20, b) + r(0, 60, 150, 20, b);
    case 'scheibe':
      return (
        r(0, 0, 150, 100, a) + r(0, 50, 150, 50.5, b) + '<circle cx="75" cy="50" r="27" fill="' + c + '"/>'
      );
  }
  return flagFieldV33(f);
};

// Wie viele Farben nutzt eine Aufteilung, und wo erscheinen sie?
const FLAGSLOTS33 = {
  plain: ['Fläche'],
  h2: ['oben', 'unten'],
  v2: ['links (am Mast)', 'rechts'],
  h3: ['oben', 'Mitte', 'unten'],
  v3: ['links (am Mast)', 'Mitte', 'rechts'],
  h3b: ['oben', 'Mitte (breit)', 'unten'],
  v3b: ['links (am Mast)', 'Mitte (breit)', 'rechts'],
  kreuz: ['Grund', 'Kreuzrand', 'Kreuz'],
  kreuzm: ['Grund', 'Kreuz'],
  kreuzr: ['Grund', 'Kreuz', 'Rand des Kreuzes'],
  andreas: ['Grund', 'Kreuz'],
  schraeg: ['oben links', 'unten rechts'],
  dreieck: ['oben', 'unten', 'Dreieck am Mast'],
  rahmen: ['Rahmen', 'Mitte'],
  viertel: ['Felder oben links und unten rechts', 'die anderen beiden Felder'],
  band: ['Grund', 'Balken', 'Rand des Balkens'],
  kanton: ['oben', 'unten', 'Obereck'],
  h5: ['Streifen 1, 3, 5', 'Streifen 2 und 4'],
  scheibe: ['oben', 'unten', 'Scheibe'],
};
const flagSlotsOf33 = (lay) => FLAGSLOTS33[lay] || ['1. Farbe', '2. Farbe', '3. Farbe'];

// Vorlagen: nur die Farben historischer Fahnen, Zeichen bleiben erhalten
const FLAGPRESETS33 = [
  ['Schwarz-Rot-Gold', { lay: 'h3', c: ['schwarz', 'rot', 'gelb'] }],
  ['Kaiserreich', { lay: 'h3', c: ['schwarz', 'weiss', 'rot'] }],
  ['Preußen', { lay: 'h2', c: ['schwarz', 'weiss', 'weiss'] }],
  ['Bayern', { lay: 'plain', c: ['weiss', 'hellblau', 'weiss'], pat: 'rauten', pc: 'hellblau' }],
  ['Sachsen', { lay: 'h2', c: ['weiss', 'gruen', 'weiss'] }],
  ['Österreich', { lay: 'h3', c: ['rot', 'weiss', 'rot'] }],
  ['Böhmen', { lay: 'h2', c: ['weiss', 'rot', 'weiss'] }],
  ['Württemberg', { lay: 'h2', c: ['schwarz', 'rot', 'weiss'] }],
  ['Mecklenburg', { lay: 'h3', c: ['blau', 'gelb', 'rot'] }],
  ['Hessen', { lay: 'h2', c: ['rot', 'weiss', 'weiss'] }],
];

let flagSlot33 = 0;
const flagUses33 = (f) => flagSlotsOf33(f.lay).length;

function flagMini33(f, px = 60) {
  return flagSVG292({ ...f, items: f.items || [] }, px, { l: s });
}
function flagBaseHTML33() {
  const f = flagDraft292;
  if (!f) return '';
  const names = flagSlotsOf33(f.lay),
    withPat = f.pat !== 'none';
  if (flagSlot33 === 'pc' && !withPat) flagSlot33 = 0;
  if (flagSlot33 !== 'pc' && flagSlot33 >= names.length) flagSlot33 = 0;
  const colOf = (k) => FLAGCOL292.find((x) => x[0] === k) || FLAGCOL292[0];
  const slot = (i, title, where, key) =>
    '<button type="button" class="flag33-slot' +
    (flagSlot33 === i ? ' active' : '') +
    '" aria-pressed="' +
    (flagSlot33 === i) +
    '" onclick="flagSlotSel33(' +
    (i === 'pc' ? "'pc'" : i) +
    ')"><i style="background:' +
    colOf(key)[2] +
    '"></i><b>' +
    title +
    '</b><small>' +
    esc(where) +
    '</small></button>';
  const slots =
    names.map((where, i) => slot(i, i + 1 + '. Farbe', where, f.c[i])).join('') +
    (withPat ? slot('pc', 'Muster', 'Farbe des Musters', f.pc) : '');
  const cur = flagSlot33 === 'pc' ? f.pc : f.c[flagSlot33];
  const palette = FLAGCOL292.map(
    ([k, name, hex]) =>
      '<button type="button" title="' +
      esc(name) +
      '" aria-label="' +
      esc(name) +
      '" class="' +
      (k === cur ? 'sel' : '') +
      '" style="background:' +
      hex +
      '" onclick="flagColor33(\'' +
      k +
      '\')"></button>',
  ).join('');
  const grid = (list, isSel, make, onclick) =>
    '<div class="flag33-grid">' +
    list
      .map(
        (x, i) =>
          '<button type="button" class="' +
          (isSel(x) ? 'sel' : '') +
          '" onclick="' +
          onclick(x, i) +
          '">' +
          make(x) +
          '<span>' +
          esc(x[1] && typeof x[1] === 'string' ? x[1] : x[0]) +
          '</span></button>',
      )
      .join('') +
    '</div>';
  const plainF = { ...f, items: [] };
  return (
    '<section class="flag33-section"><h3>🎨 Farben</h3><p class="small">Tippe auf ein Farbfeld und dann auf eine Farbe. ' +
    (names.length < 3
      ? 'Diese Aufteilung nutzt ' +
        (names.length === 1 ? 'eine Farbe' : 'zwei Farben') +
        ' – für drei Farben eine Aufteilung mit drei Feldern wählen, z. B. „Drei Streifen quer“.'
      : 'Alle drei Farben sind auf der Flagge zu sehen.') +
    '</p><div class="flag33-slots">' +
    slots +
    '</div><div class="flag33-pal">' +
    palette +
    '</div></section>' +
    '<section class="flag33-section"><h3>📐 Aufteilung</h3>' +
    grid(
      FLAGLAY292,
      (x) => x[0] === f.lay,
      (x) => flagMini33({ ...plainF, lay: x[0], pat: 'none' }, 58),
      (x) => "flagLay33('" + x[0] + "')",
    ) +
    '</section>' +
    '<section class="flag33-section"><h3>🧵 Muster</h3>' +
    grid(
      FLAGPAT292,
      (x) => x[0] === f.pat,
      (x) => flagMini33({ ...plainF, pat: x[0] }, 58),
      (x) => "flagPat33('" + x[0] + "')",
    ) +
    '</section>' +
    '<section class="flag33-section"><h3>📜 Vorlagen</h3><p class="small">Farben bekannter Landesfahnen – deine Zeichen bleiben erhalten.</p>' +
    grid(
      FLAGPRESETS33,
      () => false,
      (x) => flagMini33({ ...flagClean292({ ...x[1], items: [] }) }, 58),
      (x, i) => 'flagPreset33(' + i + ')',
    ) +
    '</section>'
  );
}
function flagBaseRender33() {
  const box = typeof $ === 'function' ? $('#flag33base') : null;
  if (box) box.innerHTML = flagBaseHTML33();
}
const flagRenderV33 = flagRender292;
flagRender292 = function (onlyFlag = false) {
  flagRenderV33(onlyFlag);
  if (!onlyFlag) flagBaseRender33();
};
function flagSlotSel33(i) {
  flagSlot33 = i === 'pc' ? 'pc' : Math.max(0, Math.min(2, Number(i) || 0));
  flagBaseRender33();
}
function flagColor33(k) {
  if (!flagDraft292 || !FLAGCOL292.some((x) => x[0] === k)) return;
  if (flagSlot33 === 'pc') flagDraft292 = flagClean292({ ...flagDraft292, pc: k });
  else {
    const c = flagDraft292.c.slice();
    c[flagSlot33] = k;
    flagDraft292 = flagClean292({ ...flagDraft292, c });
  }
  flagRender292();
}
function flagLay33(k) {
  if (!flagDraft292 || !FLAGLAY292.some((x) => x[0] === k)) return;
  flagDraft292 = flagClean292({ ...flagDraft292, lay: k });
  flagRender292();
}
function flagPat33(k) {
  if (!flagDraft292 || !FLAGPAT292.some((x) => x[0] === k)) return;
  flagDraft292 = flagClean292({ ...flagDraft292, pat: k });
  if (k !== 'none') flagSlot33 = 'pc';
  flagRender292();
}
function flagPreset33(i) {
  const p = FLAGPRESETS33[i];
  if (!p || !flagDraft292) return;
  flagDraft292 = flagClean292({ pat: 'none', pc: 'weiss', ...p[1], items: flagDraft292.items });
  flagSlot33 = 0;
  flagRender292();
}
function flagRandom33() {
  if (!flagDraft292) return;
  const cols = FLAGCOL292.map((x) => x[0]).sort(() => Math.random() - 0.5);
  // Klassische Wappenregel: helle und dunkle Farben abwechseln
  const light = new Set(['weiss', 'gelb', 'orange', 'hellblau', 'hellgruen', 'rosa']);
  const L = cols.filter((k) => light.has(k)),
    D = cols.filter((k) => !light.has(k));
  const lays = [
    'h2',
    'v2',
    'h3',
    'v3',
    'h3b',
    'v3b',
    'kreuz',
    'kreuzr',
    'dreieck',
    'band',
    'kanton',
    'scheibe',
    'h5',
  ];
  flagDraft292 = flagClean292({
    lay: lays[Math.floor(Math.random() * lays.length)],
    c: Math.random() < 0.5 ? [D[0], L[0], D[1]] : [L[0], D[0], L[1]],
    pat: 'none',
    items: flagDraft292.items,
  });
  flagSlot33 = 0;
  flagRender292();
}

flagModal292 = function (draft) {
  const l = s;
  if (!isHist26(l)) return toast('Flaggen gibt es im historischen Modus.');
  flagDraft292 = flagClean292(draft) || myFlag292(l) || flagClean292({});
  flagSel292 = -1;
  if (!draft) flagSlot33 = 0;
  const f = flagDraft292;
  modal(
    '🏳️ Flagge gestalten',
    '<div id="flag292prev" class="flag292-preview flag33-preview">' +
      flagSVG292(f, 300, { edit: -1, svgId: 'flag292svg', l }) +
      '</div>' +
      '<div class="button-row">' +
      btn('Speichern', 'flagSave292()', 'primary') +
      btn('🎲 Zufall', 'flagRandom33()', 'secondary') +
      '</div>' +
      '<div id="flag33base">' +
      flagBaseHTML33() +
      '</div>' +
      '<section class="flag33-section"><h3>⭐ Zeichen</h3><div id="flag292tools">' +
      flagToolsHTML292() +
      '</div></section>' +
      '<div class="button-row">' +
      btn('Speichern', 'flagSave292()', 'primary') +
      btn('Vom Wappen übernehmen', 'flagFromArmsDraft292()', 'secondary') +
      btn('Abbrechen', 'closeModal()', 'secondary') +
      '</div>',
  );
};
