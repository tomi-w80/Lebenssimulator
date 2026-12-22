/* Version 30 – Historische Karte der Staatenwelt.
 * Echte Grenzen aus „historical-basemaps“ (André Ourednik u. a., GPL-3.0, data/karten.json, gebaut mit
 * werkzeuge/karten-bauen.py). Für jedes Spieljahr nimmt die Karte das passende Stichjahr (das letzte davor) und
 * markiert dein Reich: mit seiner echten Grenze, wenn das Land in den Daten einzeln vorkommt, sonst als Gebiet um
 * die Hauptstadt („vereinfacht“). Die Daten liegen in der App und funktionieren offline.
 */

let maps30 = null,
  mapsLoading30 = false,
  mapZoom30 = false;
function loadMaps30() {
  if (maps30 || mapsLoading30 || typeof fetch !== 'function') return;
  mapsLoading30 = true;
  fetch('data/karten.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      maps30 = j && j.karten ? j : null;
      mapsLoading30 = false;
      // Ist die Staatenwelt gerade offen, mit Grenzen neu zeichnen
      if (maps30 && typeof $ === 'function' && $('#dialogs')?.innerHTML?.includes('class="map26"'))
        worldModal26(worldFilter26);
    })
    .catch(() => (mapsLoading30 = false));
}
function mapYear30(y) {
  const list = maps30?.jahre || [];
  let best = list[0];
  for (const j of list) if (j <= y) best = j;
  return best;
}

// Namen in den Kartendaten → Länder im Spiel
const MAP_LANDS30 = {
  Saxony: ['saxony'],
  Bavaria: ['bavaria'],
  Brandenburg: ['brandenburg'],
  Prussia: ['brandenburg'],
  'East Prussia': ['brandenburg'],
  Hanover: ['hanover'],
  Württemberg: ['wuerttemberg'],
  Baden: ['baden'],
  'Austrian Empire': ['austria'],
  Austria: ['austria'],
  'Austria Hungary': ['austria'],
  'Austro-Hungarian Empire': ['austria'],
  Anhalt: ['anhalt'],
  Brunswick: ['braunschweig'],
  'Mecklenburg-Schwerin': ['mecklenburg'],
  'Mecklenburg-Strelitz': ['mecklenburgstrelitz'],
  Oldenburg: ['oldenburg'],
  'Lippe-Detmold': ['lippe'],
  'Schaumburg-Lippe': ['schaumburglippe'],
  Waldeck: ['waldeck'],
  Hohenzollern: ['hohenzollernsig'],
  Hamburg: ['hamburg'],
  Bremen: ['bremen'],
  Lübeck: ['luebeck'],
  Holstein: ['holstein'],
  Nassau: ['nassau'],
  'Electoral Hesse': ['hessenkassel'],
  'Grand Duchy of Hesse': ['hessendarmstadt'],
  Palatinate: ['pfalz', 'bavaria'], // ab 1816 die bayerische Rheinpfalz
  'Duchy of Swabia': ['schwaben'],
  Pomerania: ['pommern'],
};
// Deutsche Namen für die großen Flächen
function mapName30(n, y) {
  const t = {
    'Holy Roman Empire': 'Heiliges Römisches Reich',
    France: 'Frankreich',
    'Kingdom of France': 'Frankreich',
    Poland: 'Polen',
    'Poland-Lithuania': 'Polen-Litauen',
    'Polish–Lithuanian Commonwealth': 'Polen-Litauen',
    Denmark: 'Dänemark',
    'Denmark-Norway': 'Dänemark-Norwegen',
    'Kalmar Union': 'Kalmarer Union',
    Sweden: 'Schweden',
    'Sweden–Norway': 'Schweden-Norwegen',
    'Swiss Confederation': 'Eidgenossenschaft',
    Switzerland: 'Schweiz',
    'Helvetic Republic': 'Helvetische Republik',
    'Dutch Republic': 'Niederlande',
    Netherlands: 'Niederlande',
    'Batavian Republic': 'Batavische Republik',
    'Austrian Netherlands': 'Österr. Niederlande',
    'Habsburg Netherlands': 'Habsburg. Niederlande',
    Belgium: 'Belgien',
    Hungary: 'Ungarn',
    'Kingdom of Hungary': 'Ungarn',
    'Imperial Hungary': 'Königl. Ungarn',
    'Austrian Empire': y < 1804 ? 'Habsburgermonarchie' : 'Kaisertum Österreich',
    Austria: 'Österreich',
    'Austria Hungary': 'Österreich-Ungarn',
    'Austro-Hungarian Empire': 'Österreich-Ungarn',
    Prussia: 'Preußen',
    'East Prussia': 'Ostpreußen',
    Saxony: 'Sachsen',
    Bavaria: 'Bayern',
    Hanover: 'Hannover',
    Brandenburg: 'Brandenburg',
    Thuringia: 'Thüringen',
    'German Empire': 'Deutsches Reich',
    'North German Confederation': 'Norddt. Bund',
    Germany: y < 1945 ? 'Deutsches Reich' : 'Deutschland',
    'Germany (USA)': 'Amerik. Zone',
    'Germany (UK)': 'Brit. Zone',
    'Germany (France)': 'Franz. Zone',
    'Germany (Soviet)': 'Sowjet. Zone',
    'West Germany': 'Bundesrepublik',
    'East Germany': 'DDR',
    Czechoslovakia: 'Tschechoslowakei',
    'Czech Republic': 'Tschechien',
    Slovakia: 'Slowakei',
    Slovenia: 'Slowenien',
    Croatia: 'Kroatien',
    Italy: 'Italien',
    'Kingdom of Italy': 'Italien',
    Venice: 'Venedig',
    'Russian Empire': 'Russland',
    'Teutonic Knights': 'Deutscher Orden',
    'Ottoman Empire': 'Osmanisches Reich',
    Luxembourg: 'Luxemburg',
    'Saar Protectorate': 'Saarland',
  };
  return t[n] || n;
}
// Diese Flächen bekommen eine Beschriftung, wenn sie groß genug sind
const MAP_LABEL30 = new Set([
  'Holy Roman Empire',
  'France',
  'Kingdom of France',
  'Poland',
  'Poland-Lithuania',
  'Polish–Lithuanian Commonwealth',
  'Denmark',
  'Denmark-Norway',
  'Sweden',
  'Swiss Confederation',
  'Switzerland',
  'Dutch Republic',
  'Netherlands',
  'Austrian Empire',
  'Austria',
  'Austria Hungary',
  'Austro-Hungarian Empire',
  'Prussia',
  'Germany',
  'German Empire',
  'West Germany',
  'East Germany',
  'Czechoslovakia',
  'Czech Republic',
  'Kingdom of Hungary',
  'Hungary',
  'Italy',
  'Belgium',
]);

// Wie viel von deinem Reich hat in den Daten eine eigene Grenze?
function myMapLands30(l, names) {
  const mine = myLands26(l),
    y = histYear26(l),
    exact = new Set(),
    hit = new Set();
  for (const n of names)
    for (const id of MAP_LANDS30[n] || []) if (mine.includes(id)) (exact.add(n), hit.add(id));
  // Deutsches Kaiserreich 1871–1918: der Kaiser regiert das Reich (Preußen trägt die Krone)
  const empMine = typeof amEmperor26 === 'function' && amEmperor26(l);
  if (empMine && y >= 1871 && y < 1918)
    for (const n of names)
      if (n === 'Germany' || n === 'German Empire' || n === 'North German Confederation') exact.add(n);
  // Als Deutscher Kaiser liegen alle eigenen Länder im markierten Reich
  const empArea = [...exact].some((n) => /Germany|German Empire|North German/.test(n));
  return { exact, hit, rest: empArea ? [] : mine.filter((id) => !hit.has(id)), empMine: !!empMine };
}
function mapLayer30(l, x, yy) {
  if (!maps30) return { svg: '', note: '' };
  const hy = histYear26(l),
    my = mapYear30(hy),
    data = maps30.karten[String(my)] || [],
    names = data.map(([n]) => n),
    me = myMapLands30(l, names),
    emp = me.empMine && hy < 1806,
    mine = myLands26(l);
  let svg = '<g class="geo30">';
  for (const [n, d] of data) {
    const cls = me.exact.has(n) ? 'mine' : n === 'Holy Roman Empire' ? 'hre' : n ? 'land' : 'sea';
    svg +=
      '<path class="geo30-' +
      cls +
      (emp && n === 'Holy Roman Empire' ? ' emp' : '') +
      '" d="' +
      d +
      '"><title>' +
      esc(mapName30(n, hy) || 'Gebiet') +
      '</title></path>';
  }
  // Ohne eigene Grenze in den Daten: Gebiet um die Hauptstadt
  const y = histYear26(l);
  let areas = '';
  for (const id of me.rest) {
    const def = HIST_DEF26[id],
      t = terrAt26(id, y);
    if (!def || !t) continue;
    const r = 9 + Math.round(t.w / 6);
    areas +=
      '<circle class="geo30-area" cx="' +
      x(def.lon).toFixed(1) +
      '" cy="' +
      yy(def.lat).toFixed(1) +
      '" r="' +
      r +
      '"><title>' +
      esc(t.n + ' (vereinfacht)') +
      '</title></circle>';
  }
  svg += '</g>';
  // Beschriftung großer Flächen (am Schwerpunkt des ersten Teils)
  // Gebiete über den Punkten zeichnen, damit sie nicht verdeckt werden
  let labels = areas;
  for (const [n, d] of data) {
    if (!MAP_LABEL30.has(n) || me.exact.has(n)) continue;
    const m = d.match(/M[^Z]*Z/);
    if (!m) continue;
    const pts = m[0]
      .slice(1, -1)
      .split('L')
      .map((p) => p.split(' ').map(Number));
    if (pts.length < 6) continue;
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length,
      cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    if (cx < 18 || cx > 302 || cy < 14 || cy > 350) continue;
    labels +=
      '<text class="geo30-label" x="' +
      cx.toFixed(0) +
      '" y="' +
      cy.toFixed(0) +
      '">' +
      esc(mapName30(n, hy)) +
      '</text>';
  }
  const own = mine.length
      ? me.rest.length && !me.exact.size
        ? 'Dein Reich ist als Gebiet um die Hauptstadt markiert (vereinfacht) – für diese Zeit enthalten die Daten es nicht als eigenes Land.'
        : me.rest.length
          ? 'Dein Reich ist golden markiert; Länder ohne eigene Grenze in den Daten als Gebiet um die Hauptstadt (vereinfacht).'
          : 'Dein Reich ist golden markiert.'
      : '',
    note =
      'Grenzen: Karte von ' +
      my +
      (my !== hy ? ' (letzter Stand vor ' + hy + ')' : '') +
      ', vereinfacht, nach historical-basemaps (GPL-3.0). ' +
      own +
      (emp ? ' Das Heilige Römische Reich, dessen Kaiser du bist, ist golden umrandet.' : '');
  return { svg, labels, note };
}

// Ausschnitt um das eigene Reich
function mapView30(l, x, yy, W, H) {
  if (!mapZoom30) return '0 0 ' + W + ' ' + H;
  const def = HIST_DEF26[l.hist26?.terr];
  if (!def) return '0 0 ' + W + ' ' + H;
  const w = 150,
    h = 170,
    cx = Math.min(Math.max(x(def.lon) - w / 2, 0), W - w),
    cy = Math.min(Math.max(yy(def.lat) - h / 2, 0), H - h);
  return cx.toFixed(0) + ' ' + cy.toFixed(0) + ' ' + w + ' ' + h;
}
function mapZoomToggle30() {
  mapZoom30 = !mapZoom30;
  worldModal26(worldFilter26);
}

const worldModalMap30 = worldModal26;
worldModal26 = function (filter) {
  const r = worldModalMap30(filter);
  if (!isHist26(s) || typeof $ !== 'function') return r;
  loadMaps30();
  const d = $('#dialogs');
  if (!d?.innerHTML?.includes('class="map26"')) return r;
  const W = 320,
    H = 360,
    x = (lon) => ((lon - 5.5) / (17 - 5.5)) * (W - 20) + 10,
    yy = (lat) => ((55.2 - lat) / (55.2 - 46.2)) * (H - 20) + 10,
    layer = mapLayer30(s, x, yy),
    view = mapView30(s, x, yy, W, H),
    own = myLands26(s).length > 0;
  let html = d.innerHTML.replace(
    /<svg class="map26" viewBox="[^"]*"([^>]*)>/,
    (m, rest) =>
      '<svg class="map26' +
      (maps30 ? ' geo30' : '') +
      (mapZoom30 ? ' zoom30' : '') +
      '" viewBox="' +
      view +
      '"' +
      rest.replace('Vereinfachte Karte der Hauptstädte', 'Historische Karte mit Grenzen und Hauptstädten') +
      '>' +
      (layer.svg || ''),
  );
  if (layer.labels) html = html.replace('</svg>', layer.labels + '</svg>');
  if (maps30)
    html = html.replace(
      /<p class="small">Vereinfachte Karte: Die Punkte zeigen die Hauptstädte, keine Grenzen\.([^<]*)<\/p>/,
      (m, rest) =>
        '<p class="small">' +
        esc(layer.note) +
        ' Die Punkte zeigen die Hauptstädte.' +
        rest +
        '</p>' +
        (own
          ? '<div class="button-row">' +
            btn(mapZoom30 ? '🗺️ Ganze Karte' : '🔍 Auf mein Reich', 'mapZoomToggle30()', 'secondary') +
            '</div>'
          : ''),
    );
  else if (mapsLoading30)
    html = html.replace(
      /<p class="small">Vereinfachte Karte:/,
      '<p class="small">Die Grenzen werden geladen … Vereinfachte Karte:',
    );
  d.innerHTML = html;
  return r;
};
