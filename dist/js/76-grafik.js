/* Version 31: Grafik
 * - Wappen und Flaggen mit echten heraldischen Figuren statt Emojis (Bilder aus js/75-wappenbilder-daten.js,
 *   aus Armoria/WappenWiki), Licht und Rand wie gemalt; Farbe der Figur nach der Wappenregel.
 * - Historischer Look: Im historischen Modus Pergament- und Goldtöne, Überschriften mit Serifen und das
 *   eigene Wappen statt des App-Logos in der Kopfzeile.
 * - Lebenschronik als Zeitleiste (CSS in style.css, Abschnitt „Version 31“).
 */

// --- Wappenbilder ---
const METAL31 = new Set(['gold', 'silber']);
// Wappenregel: Metall (Gold, Silber) auf Farbe und Farbe auf Metall
function chargeTinct31(a) {
  const one = a.div === 'plain' || !a.div;
  if (one) {
    if (METAL31.has(a.c1)) return METAL31.has(a.c2) ? 'schwarz' : a.c2;
    return METAL31.has(a.c2) ? a.c2 : 'gold';
  }
  // Geteilte Schilde: eine Farbe, die keiner der beiden Hälften gleicht
  for (const t of ['gold', 'silber', 'schwarz', 'rot', 'blau'])
    if (t !== a.c1 && t !== a.c2 && !(METAL31.has(a.c1) && METAL31.has(a.c2) && METAL31.has(t))) return t;
  return 'schwarz';
}
let svgN31 = 0;
// Figur als SVG-Gruppe, zentriert in (cx, cy) mit Kantenlänge size.
// Armoria zeichnet jede Figur in das Feld 50…150 mit der Mitte (100, 100).
const chargeBox31 = (cx, cy, size) => {
  const k = size / 100;
  return (
    'translate(' +
    (cx - 100 * k).toFixed(2) +
    ' ' +
    (cy - 100 * k).toFixed(2) +
    ') scale(' +
    k.toFixed(4) +
    ')'
  );
};
function chargeSVG31(key, tinct, cx, cy, size) {
  const c = typeof CHARGE_SVG31 !== 'undefined' ? CHARGE_SVG31[key] : null;
  if (!c) return '';
  const f = tinct29(tinct),
    third = tinct === 'rot' ? tinct29('blau') : tinct29('rot');
  return (
    '<g class="charge31" style="--secondary:' +
    f +
    ';--tertiary:' +
    third +
    ';--stroke:#000;--background:inline" fill="' +
    f +
    '" stroke="#000" transform="' +
    chargeBox31(cx, cy, size) +
    '">' +
    c.svg +
    '</g>'
  );
}
const hasCharge31 = (key) => typeof CHARGE_SVG31 !== 'undefined' && !!CHARGE_SVG31[key];

armsSVG29 = function (a, px = 56) {
  a = armsClean29(a);
  if (!a) return '';
  const n = ++svgN31,
    clip = 'armclip31_' + n,
    light = 'armlight31_' + n,
    shield = 'M4 4H96V52C96 82 50 101 50 101C50 101 4 82 4 52Z',
    ch = a.ch === 'ohne' ? '' : a.ch;
  const figure = !ch
    ? ''
    : hasCharge31(ch)
      ? chargeSVG31(ch, chargeTinct31(a), 50, 47, 70)
      : '<text x="50" y="50" font-size="42" text-anchor="middle" dominant-baseline="central">' +
        charge29(ch) +
        '</text>';
  return (
    '<svg class="arms29 arms31" viewBox="0 0 100 105" width="' +
    px +
    '" height="' +
    Math.round(px * 1.05) +
    '" role="img" aria-label="Wappen"><defs><clipPath id="' +
    clip +
    '"><path d="' +
    shield +
    '"/></clipPath><radialGradient id="' +
    light +
    '" cx="32%" cy="26%" r="85%"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient></defs><g clip-path="url(#' +
    clip +
    ')"><rect width="100" height="105" fill="' +
    tinct29(a.c1) +
    '"/>' +
    armsParts29(a, 100, 105) +
    figure +
    '<rect width="100" height="105" fill="url(#' +
    light +
    ')"/></g><path d="' +
    shield +
    '" fill="none" stroke="#2a1d0c" stroke-width="3.2"/><path d="M8 8H92V52C92 79 50 96.5 50 96.5C50 96.5 8 79 8 52Z" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.2"/></svg>'
  );
};

flagSVG29 = function (a, px = 72) {
  a = armsClean29(a);
  if (!a) return '';
  const ch = a.ch === 'ohne' ? '' : a.ch,
    figure = !ch
      ? ''
      : hasCharge31(ch)
        ? chargeSVG31(ch, chargeTinct31(a), 75, 50, 72)
        : '<text x="75" y="50" font-size="46" text-anchor="middle" dominant-baseline="central">' +
          charge29(ch) +
          '</text>';
  return (
    '<svg class="flag29" viewBox="0 0 150 100" width="' +
    px +
    '" height="' +
    Math.round((px * 2) / 3) +
    '" role="img" aria-label="Flagge"><rect width="150" height="100" fill="' +
    tinct29(a.c1) +
    '"/>' +
    armsParts29(a, 150, 100) +
    figure +
    '<rect width="150" height="100" fill="none" stroke="#3b2a12" stroke-width="2"/></svg>'
  );
};

// Flaggen-Designer: Adler, Löwe, Lilie, Burg und Krone als echte Wappenbilder in der gewählten Farbe
const flagSymBase31 = flagSym292;
const FLAGCHARGE31 = { adler: 'adler', loewe: 'loewe', lilie: 'lilie', burg: 'burg', krone: 'krone' };
flagSym292 = function (it, l) {
  const key = FLAGCHARGE31[it.k];
  if (key && hasCharge31(key)) {
    const col = FLAGCOL292.find((x) => x[0] === it.c),
      tin = TINCT29.find((x) => x[2] === col?.[2])?.[0];
    if (tin) return chargeSVG31(key, tin, 0, 0, it.z * 1.15);
    // Freie Flaggenfarbe: Figur in genau dieser Farbe
    const c = CHARGE_SVG31[key],
      f = flagCol292(it.c);
    return (
      '<g style="--secondary:' +
      f +
      ';--tertiary:#c0282d;--stroke:#000;--background:inline" fill="' +
      f +
      '" stroke="#000" transform="' +
      chargeBox31(0, 0, it.z * 1.15) +
      '">' +
      c.svg +
      '</g>'
    );
  }
  return flagSymBase31(it, l);
};

// --- Historischer Look ---
function eraClass31(l) {
  if (!isHist26(l)) return '';
  const y = histYear26(l);
  return y < 1500
    ? 'era31-mittelalter'
    : y < 1800
      ? 'era31-neuzeit'
      : y < 1918
        ? 'era31-kaiserzeit'
        : 'era31-modern';
}
function applyLook31() {
  const root = document.documentElement;
  if (!root?.classList) return;
  const hist = !!(s && isHist26(s)),
    era = hist ? eraClass31(s) : '';
  root.classList.toggle('hist31', hist);
  for (const c of ['era31-mittelalter', 'era31-neuzeit', 'era31-kaiserzeit', 'era31-modern'])
    root.classList.toggle(c, c === era);
}
const renderBase31 = render;
render = function () {
  applyLook31();
  return renderBase31.apply(this, arguments);
};

// Kopfzeile: im historischen Modus das eigene Wappen und das Haus statt des App-Logos
const headerPanelBase31 = headerPanel;
headerPanel = function () {
  const h = headerPanelBase31.apply(this, arguments);
  if (!s || !isHist26(s) || typeof myArms292 !== 'function') return h;
  const a = myArms292(s);
  if (!a) return h;
  const house = s.hist26.house ? 'Haus ' + s.hist26.house : 'Mein Haus';
  return h.replace(
    logo(),
    '<div class="logo logo31" title="Wappen deines Hauses">' +
      armsSVG29(a, 30) +
      '<span>' +
      esc(house) +
      '</span></div>',
  );
};
